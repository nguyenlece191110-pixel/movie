use crate::auth::AuthState;
use axum::{
    extract::{Query, State},
    http::{HeaderMap, StatusCode},
    response::IntoResponse,
    Json,
};
use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct BillingOrder {
    pub order_id: String,
    pub email: String,
    pub plan: String,
    pub amount_vnd: u64,
    pub memo: String,
    pub status: String, // "pending" | "paid"
    pub created_at: String,
    pub paid_at: String,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CreateOrderPayload {
    pub order_id: String,
    pub email: String,
    pub plan: String,
    pub amount_vnd: u64,
    pub memo: Option<String>,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct OrderStatusQuery {
    pub order_id: String,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct AdminApprovePayload {
    pub order_id: String,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct WebhookPayload {
    // SePay format
    pub content: Option<String>,
    pub transfer_amount: Option<u64>,
    pub transfer_type: Option<String>,
    // Casso format
    pub data: Option<Vec<CassoTx>>,
}

#[derive(Debug, Deserialize)]
pub struct CassoTx {
    pub description: Option<String>,
    pub amount: Option<u64>,
}

fn extract_order_id(text: &str) -> Option<String> {
    let upper = text.to_uppercase();
    let bytes = upper.as_bytes();
    let mut i = 0;
    while i + 2 < bytes.len() {
        if bytes[i] == b'L' && bytes[i + 1] == b'F' {
            let mut j = i + 2;
            while j < bytes.len() && bytes[j].is_ascii_digit() {
                j += 1;
            }
            if j - (i + 2) >= 4 {
                return Some(upper[i..j].to_string());
            }
        }
        i += 1;
    }
    None
}

fn mark_order_paid(store: &mut crate::auth::AuthStoreData, order_id: &str, paid_amount: Option<u64>) -> Result<(String, String), String> {
    let clean_id = order_id.trim().to_uppercase();
    let Some(order) = store.billing_orders.iter_mut().find(|o| o.order_id == clean_id) else {
        return Err("Không tìm thấy mã đơn hàng.".to_string());
    };
    if let Some(amt) = paid_amount {
        if amt < order.amount_vnd {
            return Err(format!("Số tiền chuyển ({}) nhỏ hơn giá gói ({}).", amt, order.amount_vnd));
        }
    }

    order.status = "paid".to_string();
    order.paid_at = chrono::Utc::now().to_rfc3339();
    let email = order.email.clone();
    let plan = order.plan.clone();

    if let Some(acc) = store.accounts.iter_mut().find(|a| a.email == email) {
        acc.plan = plan.clone();
        acc.renewal_date = "15/12/2027".to_string();
    }

    Ok((email, plan))
}

pub async fn create_order(
    State(auth): State<AuthState>,
    Json(payload): Json<CreateOrderPayload>,
) -> impl IntoResponse {
    let clean_id = payload.order_id.trim().to_uppercase();
    let clean_email = payload.email.trim().to_lowercase();
    if !clean_id.starts_with("LF") || clean_email.is_empty() || payload.amount_vnd == 0 {
        return (
            StatusCode::BAD_REQUEST,
            Json(serde_json::json!({ "ok": false, "error": "Thông tin đơn VietQR không hợp lệ." })),
        );
    }

    let order = BillingOrder {
        order_id: clean_id.clone(),
        email: clean_email,
        plan: payload.plan,
        amount_vnd: payload.amount_vnd,
        memo: payload.memo.unwrap_or_else(|| format!("LUMIFLIX {}", clean_id)),
        status: "pending".to_string(),
        created_at: chrono::Utc::now().to_rfc3339(),
        paid_at: String::new(),
    };

    let mut store = auth.data.write().await;
    if let Some(existing) = store.billing_orders.iter_mut().find(|o| o.order_id == clean_id) {
        if existing.status != "paid" {
            *existing = order.clone();
        }
    } else {
        store.billing_orders.insert(0, order.clone());
        if store.billing_orders.len() > 500 {
            store.billing_orders.truncate(500);
        }
    }
    let _ = auth.persist(&store);

    (
        StatusCode::OK,
        Json(serde_json::json!({ "ok": true, "order": order })),
    )
}

pub async fn get_order_status(
    State(auth): State<AuthState>,
    Query(query): Query<OrderStatusQuery>,
) -> impl IntoResponse {
    let clean_id = query.order_id.trim().to_uppercase();
    let store = auth.data.read().await;
    let Some(order) = store.billing_orders.iter().find(|o| o.order_id == clean_id) else {
        return (
            StatusCode::NOT_FOUND,
            Json(serde_json::json!({ "ok": false, "error": "Không tìm thấy đơn hàng." })),
        );
    };

    (
        StatusCode::OK,
        Json(serde_json::json!({
            "ok": true,
            "orderId": order.order_id,
            "status": order.status,
            "plan": order.plan,
            "amountVnd": order.amount_vnd,
            "renewalDate": if order.status == "paid" { "15/12/2027" } else { "" },
            "paidAt": order.paid_at,
        })),
    )
}

pub async fn bank_webhook(
    State(auth): State<AuthState>,
    headers: HeaderMap,
    Json(payload): Json<WebhookPayload>,
) -> impl IntoResponse {
    if let Ok(expected_secret) = std::env::var("SEPAY_WEBHOOK_TOKEN") {
        let trimmed = expected_secret.trim();
        if !trimmed.is_empty() {
            let auth_hdr = headers
                .get("authorization")
                .and_then(|v| v.to_str().ok())
                .unwrap_or("");
            let valid = auth_hdr == format!("Apikey {}", trimmed)
                || auth_hdr == format!("Bearer {}", trimmed)
                || headers
                    .get("x-webhook-secret")
                    .and_then(|v| v.to_str().ok())
                    .map(|v| v == trimmed)
                    .unwrap_or(false);
            if !valid {
                return (
                    StatusCode::UNAUTHORIZED,
                    Json(serde_json::json!({ "ok": false, "error": "Invalid webhook secret" })),
                );
            }
        }
    }

    let mut txs: Vec<(String, u64)> = Vec::new();
    if let Some(content) = payload.content {
        let is_in = payload
            .transfer_type
            .as_deref()
            .map(|t| t.eq_ignore_ascii_case("in"))
            .unwrap_or(true);
        if is_in {
            txs.push((content, payload.transfer_amount.unwrap_or(0)));
        }
    }
    if let Some(list) = payload.data {
        for item in list {
            if let Some(desc) = item.description {
                txs.push((desc, item.amount.unwrap_or(0)));
            }
        }
    }

    let mut approved = Vec::new();
    let mut store = auth.data.write().await;
    for (desc, amt) in txs {
        if let Some(order_id) = extract_order_id(&desc) {
            if let Ok((email, plan)) = mark_order_paid(&mut store, &order_id, Some(amt)) {
                approved.push(serde_json::json!({ "orderId": order_id, "email": email, "plan": plan }));
            }
        }
    }
    if !approved.is_empty() {
        let _ = auth.persist(&store);
    }

    (
        StatusCode::OK,
        Json(serde_json::json!({ "ok": true, "approved": approved })),
    )
}

pub async fn admin_approve_order(
    State(auth): State<AuthState>,
    headers: HeaderMap,
    admin_token: String,
    Json(payload): Json<AdminApprovePayload>,
) -> impl IntoResponse {
    let provided = headers
        .get("authorization")
        .and_then(|v| v.to_str().ok())
        .unwrap_or("");
    if admin_token.is_empty() || provided != format!("Bearer {}", admin_token) {
        return (
            StatusCode::UNAUTHORIZED,
            Json(serde_json::json!({ "ok": false, "error": "Unauthorized" })),
        );
    }

    let mut store = auth.data.write().await;
    match mark_order_paid(&mut store, &payload.order_id, None) {
        Ok((email, plan)) => {
            let _ = auth.persist(&store);
            (
                StatusCode::OK,
                Json(serde_json::json!({
                    "ok": true,
                    "orderId": payload.order_id.trim().to_uppercase(),
                    "email": email,
                    "plan": plan,
                    "status": "paid"
                })),
            )
        }
        Err(err) => (
            StatusCode::BAD_REQUEST,
            Json(serde_json::json!({ "ok": false, "error": err })),
        ),
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::auth::{register, RegisterPayload};
    use std::fs;

    #[tokio::test]
    async fn sepay_webhook_verifies_amount_and_upgrades_user_plan() {
        let tmp = std::env::temp_dir().join(format!(
            "lumiflix_billing_test_{}",
            chrono::Utc::now().timestamp_nanos_opt().unwrap_or(1)
        ));
        let _ = fs::create_dir_all(&tmp);
        let state = AuthState::load(&tmp);

        let _ = register(
            State(state.clone()),
            Json(RegisterPayload {
                name: "Tuấn Anh".into(),
                email: "vip@lumiflix.vn".into(),
                password: "Password123".into(),
                hwid: Some("HW-1".into()),
                device_label: Some("Win".into()),
            }),
        )
        .await;

        let _ = create_order(
            State(state.clone()),
            Json(CreateOrderPayload {
                order_id: "LF253184".into(),
                email: "vip@lumiflix.vn".into(),
                plan: "Studio".into(),
                amount_vnd: 149000,
                memo: Some("LUMIFLIX STUDIO LF253184".into()),
            }),
        )
        .await;

        // Underpayment must NOT activate
        let _ = bank_webhook(
            State(state.clone()),
            HeaderMap::new(),
            Json(WebhookPayload {
                content: Some("LUMIFLIX STUDIO LF253184".into()),
                transfer_amount: Some(50000),
                transfer_type: Some("in".into()),
                data: None,
            }),
        )
        .await;
        {
            let guard = state.data.read().await;
            assert_eq!(guard.billing_orders[0].status, "pending");
            assert_eq!(guard.accounts[0].plan, "Free");
        }

        // Exact amount activates Studio immediately
        let _ = bank_webhook(
            State(state.clone()),
            HeaderMap::new(),
            Json(WebhookPayload {
                content: Some("MBVCB.1234.LUMIFLIX STUDIO LF253184".into()),
                transfer_amount: Some(149000),
                transfer_type: Some("in".into()),
                data: None,
            }),
        )
        .await;
        {
            let guard = state.data.read().await;
            assert_eq!(guard.billing_orders[0].status, "paid");
            assert_eq!(guard.accounts[0].plan, "Studio");
        }

        let _ = fs::remove_dir_all(&tmp);
    }
}
