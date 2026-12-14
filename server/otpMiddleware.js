import crypto from 'node:crypto';
import nodemailer from 'nodemailer';

const OTP_TTL_MS = 5 * 60 * 1000; // 5 minutes
const RESEND_COOLDOWN_MS = 60 * 1000; // 60 seconds
const MAX_VERIFY_ATTEMPTS = 5;

const otpStore = new Map();

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 16_384) {
        req.destroy();
        reject(new Error('Body quá lớn.'));
      }
    });
    req.on('end', () => {
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('JSON không hợp lệ.'));
      }
    });
    req.on('error', reject);
  });
}

function sendJson(res, status, payload) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

function isValidGmail(email) {
  return /^[a-zA-Z0-9._%+-]+@gmail\.com$/i.test((email || '').trim());
}

function safeEqualCode(a, b) {
  const bufA = Buffer.from(String(a || ''), 'utf8');
  const bufB = Buffer.from(String(b || ''), 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function createOtpMiddleware(env = {}) {
  const gmailUser = (env.GMAIL_USER || process.env.GMAIL_USER || '').trim();
  const gmailPass = (env.GMAIL_APP_PASSWORD || process.env.GMAIL_APP_PASSWORD || '')
    .replace(/\s+/g, '')
    .trim();

  let transporter = null;
  if (gmailUser && gmailPass) {
    transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: gmailUser,
        pass: gmailPass,
      },
    });
  }

  return async (req, res, next) => {
    const urlPath = (req.url || '').split('?')[0];
    if (urlPath !== '/api/send-otp' && urlPath !== '/api/verify-otp') {
      return next();
    }

    if (req.method !== 'POST') {
      return sendJson(res, 405, { ok: false, error: 'Method Not Allowed' });
    }

    let body;
    try {
      body = await readJsonBody(req);
    } catch (err) {
      return sendJson(res, 400, { ok: false, error: err.message });
    }

    const cleanEmail = String(body.email || '').trim().toLowerCase();

    if (urlPath === '/api/send-otp') {
      if (!isValidGmail(cleanEmail)) {
        return sendJson(res, 400, {
          ok: false,
          error: 'Vui lòng nhập địa chỉ Gmail chính chủ hợp lệ (đuôi @gmail.com).',
        });
      }

      if (!transporter) {
        return sendJson(res, 503, {
          ok: false,
          needsSetup: true,
          error:
            'Chưa cấu hình Gmail gửi mã OTP. Hãy thêm GMAIL_USER và GMAIL_APP_PASSWORD vào file .env rồi khởi động lại server.',
        });
      }

      const existing = otpStore.get(cleanEmail);
      const now = Date.now();
      if (existing && now < existing.resendAt) {
        const waitSec = Math.ceil((existing.resendAt - now) / 1000);
        return sendJson(res, 429, {
          ok: false,
          cooldownSec: waitSec,
          error: `Vui lòng đợi ${waitSec} giây trước khi gửi lại mã.`,
        });
      }

      const code = String(crypto.randomInt(100000, 1000000));
      const cleanName = String(body.name || '').replace(/[<>]/g, '').trim().slice(0, 40) || 'bạn';

      otpStore.set(cleanEmail, {
        code,
        expiresAt: now + OTP_TTL_MS,
        resendAt: now + RESEND_COOLDOWN_MS,
        attempts: 0,
      });

      try {
        await transporter.sendMail({
          from: `"LUMIFLIX" <${gmailUser}>`,
          to: cleanEmail,
          subject: `${code} là mã xác minh đăng ký LUMIFLIX`,
          text: `Xin chào ${cleanName},\n\nMã xác minh đăng ký tài khoản LUMIFLIX của bạn là: ${code}\nMã có hiệu lực trong 5 phút. Không chia sẻ mã này cho bất kỳ ai.\n`,
          html: `
            <div style="font-family:-apple-system,Segoe UI,Roboto,Arial,sans-serif;max-width:460px;margin:0 auto;padding:28px;background:#101014;color:#f3f2f0;border-radius:10px;border:1px solid #2a2a32;">
              <div style="font-size:22px;font-weight:900;letter-spacing:0.08em;color:#e50914;margin-bottom:18px;">LUMIFLIX</div>
              <p style="font-size:15px;margin:0 0 12px;">Xin chào <strong>${cleanName}</strong>,</p>
              <p style="font-size:14px;color:#c7c5c0;margin:0 0 20px;">Đây là mã xác minh đăng ký tài khoản của bạn. Mã có hiệu lực trong <strong>5 phút</strong>:</p>
              <div style="font-size:32px;font-weight:800;letter-spacing:0.28em;text-align:center;padding:16px;border-radius:8px;background:#191920;color:#ffffff;border:1px solid #3a3a45;">${code}</div>
              <p style="font-size:12px;color:#8e8c88;margin:18px 0 0;">Nếu bạn không yêu cầu mã này, vui lòng bỏ qua email. Không chia sẻ mã cho bất kỳ ai.</p>
            </div>
          `,
        });

        return sendJson(res, 200, {
          ok: true,
          cooldownSec: Math.ceil(RESEND_COOLDOWN_MS / 1000),
          expiresInSec: Math.ceil(OTP_TTL_MS / 1000),
        });
      } catch (err) {
        otpStore.delete(cleanEmail);
        console.error('[LUMIFLIX OTP] Gmail send error:', err?.message || err);
        return sendJson(res, 502, {
          ok: false,
          error:
            'Không thể gửi mã về Gmail. Kiểm tra lại GMAIL_USER / GMAIL_APP_PASSWORD trong file .env.',
        });
      }
    }

    // POST /api/verify-otp
    const submittedCode = String(body.code || '').replace(/\D/g, '').trim();
    if (submittedCode.length !== 6) {
      return sendJson(res, 400, {
        ok: false,
        error: 'Mã xác minh phải gồm đúng 6 chữ số.',
      });
    }

    const record = otpStore.get(cleanEmail);
    if (!record) {
      return sendJson(res, 400, {
        ok: false,
        error: 'Chưa có mã xác minh cho email này hoặc mã đã được sử dụng. Hãy gửi lại mã.',
      });
    }

    if (Date.now() > record.expiresAt) {
      otpStore.delete(cleanEmail);
      return sendJson(res, 400, {
        ok: false,
        error: 'Mã xác minh đã hết hạn. Vui lòng bấm gửi lại mã mới.',
      });
    }

    if (!safeEqualCode(submittedCode, record.code)) {
      record.attempts += 1;
      const remaining = MAX_VERIFY_ATTEMPTS - record.attempts;
      if (remaining <= 0) {
        otpStore.delete(cleanEmail);
        return sendJson(res, 400, {
          ok: false,
          error: 'Bạn đã nhập sai mã quá 5 lần. Vui lòng gửi lại mã mới.',
        });
      }
      return sendJson(res, 400, {
        ok: false,
        error: `Mã xác minh chưa chính xác (còn ${remaining} lần thử).`,
      });
    }

    otpStore.delete(cleanEmail);
    return sendJson(res, 200, { ok: true });
  };
}
