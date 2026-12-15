use crate::auth::AuthState;
use axum::{
    extract::{Query, State},
    http::StatusCode,
    response::IntoResponse,
};
use serde::Deserialize;
use sha2::{Digest, Sha256};
use std::{fs, path::Path};

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PlaylistQuery {
    pub email: Option<String>,
    pub token: Option<String>,
    pub admin_token: Option<String>,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
struct CatalogEpisode {
    title: Option<String>,
    stream_url: Option<String>,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
struct CatalogMovie {
    category: Option<String>,
    genre_label: Option<String>,
    country: Option<String>,
    series_name: Option<String>,
    episode_title: Option<String>,
    poster_url: Option<String>,
    stream_url: Option<String>,
    episodes: Option<Vec<CatalogEpisode>>,
}

pub fn compute_playlist_token(email: &str, salt: &str) -> String {
    let mut hasher = Sha256::new();
    hasher.update(format!("lumiflix-m3u:{}:{}", email.trim().to_lowercase(), salt).as_bytes());
    hex::encode(hasher.finalize())[..20].to_string()
}

fn fold_vi_char(c: char) -> char {
    match c {
        'à' | 'á' | 'ả' | 'ã' | 'ạ' | 'ă' | 'ằ' | 'ắ' | 'ẳ' | 'ẵ' | 'ặ' | 'â' | 'ầ' | 'ấ' | 'ẩ' | 'ẫ' | 'ậ' => 'a',
        'đ' => 'd',
        'è' | 'é' | 'ẻ' | 'ẽ' | 'ẹ' | 'ê' | 'ề' | 'ế' | 'ể' | 'ễ' | 'ệ' => 'e',
        'ì' | 'í' | 'ỉ' | 'ĩ' | 'ị' => 'i',
        'ò' | 'ó' | 'ỏ' | 'õ' | 'ọ' | 'ô' | 'ồ' | 'ố' | 'ổ' | 'ỗ' | 'ộ' | 'ơ' | 'ờ' | 'ớ' | 'ở' | 'ỡ' | 'ợ' => 'o',
        'ù' | 'ú' | 'ủ' | 'ũ' | 'ụ' | 'ư' | 'ừ' | 'ứ' | 'ử' | 'ữ' | 'ự' => 'u',
        'ỳ' | 'ý' | 'ỷ' | 'ỹ' | 'ỵ' => 'y',
        other => other,
    }
}

fn normalize_vi(s: &str) -> String {
    s.trim()
        .to_lowercase()
        .chars()
        .map(fold_vi_char)
        .collect()
}

fn movie_sort_key(title: &str) -> (String, u32, String) {
    let norm = normalize_vi(title);
    for marker in ["(phan ", "phan ", "season ", "part "] {
        if let Some(idx) = norm.rfind(marker) {
            let after = &norm[idx + marker.len()..];
            let digits: String = after.chars().take_while(|c| c.is_ascii_digit()).collect();
            if let Ok(num) = digits.parse::<u32>() {
                let base = norm[..idx].trim_end_matches(|c: char| matches!(c, ' ' | '-' | ':' | '(')).to_string();
                return (base, num, norm);
            }
        }
    }
    // Check trailing number (e.g. "Doraemon 2" or "John Wick 4")
    let trimmed = norm.trim_end();
    if let Some(last_space) = trimmed.rfind(' ') {
        if let Ok(num) = trimmed[last_space + 1..].parse::<u32>() {
            if num <= 50 {
                return (trimmed[..last_space].trim().to_string(), num, norm);
            }
        }
    }
    (norm.clone(), 0, norm)
}

pub fn render_m3u_from_json(raw_json: &str) -> Result<String, String> {
    let mut movies: Vec<CatalogMovie> =
        serde_json::from_str(raw_json).map_err(|e| format!("Invalid catalog JSON: {}", e))?;

    movies.sort_by(|a, b| {
        let ta = a
            .series_name
            .as_deref()
            .filter(|s| !s.is_empty())
            .or(a.episode_title.as_deref())
            .unwrap_or("");
        let tb = b
            .series_name
            .as_deref()
            .filter(|s| !s.is_empty())
            .or(b.episode_title.as_deref())
            .unwrap_or("");
        movie_sort_key(ta).cmp(&movie_sort_key(tb))
    });

    let mut out = String::from("#EXTM3U\n");
    for m in movies {
        let base_title = m
            .series_name
            .as_deref()
            .filter(|s| !s.is_empty())
            .or(m.episode_title.as_deref())
            .unwrap_or("LUMIFLIX")
            .replace(',', " ");
        let logo = m.poster_url.unwrap_or_default().replace('"', "");
        let group = if m.country.as_deref() == Some("vietnam") {
            "Phim Việt Nam".to_string()
        } else {
            m.genre_label.unwrap_or_else(|| "LUMIFLIX".to_string())
        }
        .replace('"', "");

        let eps = m.episodes.unwrap_or_default();
        if eps.is_empty() || m.category.as_deref() == Some("films") {
            if let Some(url) = m.stream_url.filter(|u| !u.is_empty()) {
                out.push_str(&format!(
                    "#EXTINF:-1 tvg-logo=\"{}\" group-title=\"{}\",{}\n{}\n",
                    logo, group, base_title, url
                ));
            }
        } else {
            for ep in eps {
                let Some(url) = ep.stream_url.filter(|u| !u.is_empty()) else {
                    continue;
                };
                let ep_name = ep.title.unwrap_or_else(|| "Tập".to_string()).replace(',', " ").replace(" - ", " · ");
                out.push_str(&format!(
                    "#EXTINF:-1 tvg-logo=\"{}\" group-title=\"{}\",{} · {}\n{}\n",
                    logo, group, base_title, ep_name, url
                ));
            }
        }
    }
    Ok(out)
}

pub async fn get_playlist_m3u(
    State(auth): State<AuthState>,
    Query(query): Query<PlaylistQuery>,
    admin_token: String,
    data_dir: std::path::PathBuf,
) -> impl IntoResponse {
    let authorized = if let Some(adm) = query.admin_token.as_deref() {
        !admin_token.is_empty() && adm.trim() == admin_token
    } else if let (Some(email), Some(token)) = (query.email.as_deref(), query.token.as_deref()) {
        let clean_email = email.trim().to_lowercase();
        let store = auth.data.read().await;
        store
            .accounts
            .iter()
            .find(|a| a.email == clean_email)
            .map(|a| compute_playlist_token(&a.email, &a.salt) == token.trim())
            .unwrap_or(false)
    } else {
        false
    };

    if !authorized {
        return (
            StatusCode::UNAUTHORIZED,
            "Unauthorized: missing or invalid email/token for LUMIFLIX playlist.",
        )
            .into_response();
    }

    let catalog_path = data_dir.join("catalog.json");
    let fallback_path = Path::new("../src/data/kfilmsCatalog.json");
    let raw = fs::read_to_string(&catalog_path)
        .or_else(|_| fs::read_to_string(fallback_path));

    let Ok(raw_json) = raw else {
        return (StatusCode::NOT_FOUND, "Catalog not found").into_response();
    };

    match render_m3u_from_json(&raw_json) {
        Ok(m3u) => (
            StatusCode::OK,
            [
                ("content-type", "audio/x-mpegurl; charset=utf-8"),
                ("content-disposition", "inline; filename=\"lumiflix.m3u\""),
                ("cache-control", "no-store"),
            ],
            m3u,
        )
            .into_response(),
        Err(err) => (StatusCode::INTERNAL_SERVER_ERROR, err).into_response(),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn renders_valid_extm3u_with_poster_and_stream() {
        let sample = r#"[
          {
            "category": "films",
            "genreLabel": "Hành động",
            "country": "vietnam",
            "seriesName": "Mưa Đỏ",
            "posterUrl": "https://img.example/1.jpg",
            "streamUrl": "https://stream.example/1.m3u8"
          },
          {
            "category": "series",
            "genreLabel": "Hoạt hình",
            "seriesName": "Conan",
            "posterUrl": "https://img.example/2.jpg",
            "episodes": [
              { "title": "Tập 15", "streamUrl": "https://stream.example/ep15.m3u8" }
            ]
          }
        ]"#;
        let m3u = render_m3u_from_json(sample).expect("render m3u");
        assert!(m3u.starts_with("#EXTM3U\n"));
        assert!(m3u.contains("group-title=\"Phim Việt Nam\""));
        assert!(m3u.contains("tvg-logo=\"https://img.example/1.jpg\""));
        assert!(m3u.contains(",Conan · Tập 15\n"));
    }

    #[test]
    fn sorts_alphabetically_with_vietnamese_and_groups_parts_in_order() {
        let sample = r#"[
          { "category": "films", "seriesName": "Trò Chơi Con Mực (Phần 2)", "streamUrl": "https://s/2.m3u8" },
          { "category": "films", "seriesName": "Đất Rừng Phương Nam", "streamUrl": "https://s/d.m3u8" },
          { "category": "films", "seriesName": "Anh Hùng", "streamUrl": "https://s/a.m3u8" },
          { "category": "films", "seriesName": "Trò Chơi Con Mực (Phần 10)", "streamUrl": "https://s/10.m3u8" },
          { "category": "films", "seriesName": "Trò Chơi Con Mực (Phần 1)", "streamUrl": "https://s/1.m3u8" }
        ]"#;
        let m3u = render_m3u_from_json(sample).expect("render m3u");
        let idx_a = m3u.find("Anh Hùng").unwrap();
        let idx_d = m3u.find("Đất Rừng Phương Nam").unwrap();
        let idx_1 = m3u.find("Phần 1)").unwrap();
        let idx_2 = m3u.find("Phần 2)").unwrap();
        let idx_10 = m3u.find("Phần 10)").unwrap();
        assert!(idx_a < idx_d && idx_d < idx_1 && idx_1 < idx_2 && idx_2 < idx_10);
    }
}
