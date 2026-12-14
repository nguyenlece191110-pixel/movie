const ACCOUNTS_KEY = 'lumiflix.accounts.v1';
const ATTEMPTS_KEY = 'lumiflix.authAttempts.v1';
const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_MS = 60 * 1000;

function readJson(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

export function getInitialFromName(nameOrEmail) {
  const clean = (nameOrEmail || '').trim();
  if (!clean) return 'L';
  return clean[0].toUpperCase();
}

export function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test((email || '').trim());
}

export function validateGmail(email) {
  return /^[a-zA-Z0-9._%+-]+@gmail\.com$/i.test((email || '').trim());
}

export function isAccountRegistered(email) {
  const cleanEmail = (email || '').trim().toLowerCase();
  const accounts = readJson(ACCOUNTS_KEY, []);
  return Array.isArray(accounts) && accounts.some((acc) => acc.email === cleanEmail);
}

export async function sendRegistrationOtp({ name, email }) {
  try {
    const res = await fetch('/api/send-otp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.ok) {
      return {
        ok: false,
        needsSetup: Boolean(data.needsSetup),
        cooldownSec: data.cooldownSec || 0,
        error: data.error || 'Không thể gửi mã xác minh về Gmail.',
      };
    }
    return {
      ok: true,
      cooldownSec: data.cooldownSec || 60,
      expiresInSec: data.expiresInSec || 300,
    };
  } catch {
    return {
      ok: false,
      error: 'Không kết nối được máy chủ gửi mã OTP.',
    };
  }
}

export async function verifyRegistrationOtp({ email, code }) {
  try {
    const res = await fetch('/api/verify-otp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, code }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.ok) {
      return {
        ok: false,
        error: data.error || 'Mã xác minh chưa chính xác.',
      };
    }
    return { ok: true };
  } catch {
    return {
      ok: false,
      error: 'Không kết nối được máy chủ xác minh OTP.',
    };
  }
}

export function sanitizeDisplayName(name) {
  return (name || '').replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 40);
}

/**
 * Evaluate password strength against security policy:
 * - >= 8 chars, uppercase, lowercase, digit
 */
export function evaluatePasswordStrength(password = '') {
  const checks = {
    minLength: password.length >= 8,
    hasUpper: /[A-Z]/.test(password),
    hasLower: /[a-z]/.test(password),
    hasNumber: /\d/.test(password),
    hasSpecial: /[^A-Za-z0-9]/.test(password),
  };

  const score = [
    checks.minLength,
    checks.hasUpper,
    checks.hasLower,
    checks.hasNumber,
    checks.hasSpecial,
  ].filter(Boolean).length;

  const isValid = checks.minLength && checks.hasUpper && checks.hasLower && checks.hasNumber;
  const label =
    score <= 2 ? 'Yếu' : score === 3 ? 'Trung bình' : score === 4 ? 'Mạnh' : 'Rất mạnh';

  return { checks, score, isValid, label };
}

function generateSaltHex(bytes = 16) {
  const arr = new Uint8Array(bytes);
  if (globalThis.crypto?.getRandomValues) {
    globalThis.crypto.getRandomValues(arr);
  } else {
    for (let i = 0; i < bytes; i += 1) {
      arr[i] = Math.floor(Math.random() * 256);
    }
  }
  return Array.from(arr, (b) => b.toString(16).padStart(2, '0')).join('');
}

function bytesToHex(buffer) {
  return Array.from(new Uint8Array(buffer), (b) => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Hash password with PBKDF2-HMAC-SHA256 (100,000 iterations) via Web Crypto API.
 */
export async function hashPassword(password, saltHex) {
  const subtle = globalThis.crypto?.subtle;
  if (subtle) {
    const enc = new TextEncoder();
    const keyMaterial = await subtle.importKey(
      'raw',
      enc.encode(password),
      { name: 'PBKDF2' },
      false,
      ['deriveBits']
    );
    const derivedBits = await subtle.deriveBits(
      {
        name: 'PBKDF2',
        salt: enc.encode(saltHex),
        iterations: 100000,
        hash: 'SHA-256',
      },
      keyMaterial,
      256
    );
    return `pbkdf2$${bytesToHex(derivedBits)}`;
  }

  // Fallback for environments without Web Crypto subtle
  let hash = 2166136261;
  const input = `${saltHex}:${password}`;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `fnv$${(hash >>> 0).toString(16)}`;
}

function getLockoutState(email) {
  const attemptsMap = readJson(ATTEMPTS_KEY, {});
  const entry = attemptsMap[email];
  if (!entry) return { locked: false, remainingSec: 0, count: 0 };

  const now = Date.now();
  if (entry.lockedUntil && entry.lockedUntil > now) {
    return {
      locked: true,
      remainingSec: Math.ceil((entry.lockedUntil - now) / 1000),
      count: entry.count || MAX_FAILED_ATTEMPTS,
    };
  }
  return { locked: false, remainingSec: 0, count: entry.count || 0 };
}

function recordFailedAttempt(email) {
  const attemptsMap = readJson(ATTEMPTS_KEY, {});
  const prev = attemptsMap[email] || { count: 0, lockedUntil: 0 };
  const now = Date.now();
  const baseCount = prev.lockedUntil && prev.lockedUntil <= now ? 0 : prev.count;
  const nextCount = baseCount + 1;

  if (nextCount >= MAX_FAILED_ATTEMPTS) {
    attemptsMap[email] = { count: nextCount, lockedUntil: now + LOCKOUT_MS };
    writeJson(ATTEMPTS_KEY, attemptsMap);
    return { locked: true, remainingSec: Math.ceil(LOCKOUT_MS / 1000), remainingTries: 0 };
  }

  attemptsMap[email] = { count: nextCount, lockedUntil: 0 };
  writeJson(ATTEMPTS_KEY, attemptsMap);
  return { locked: false, remainingSec: 0, remainingTries: MAX_FAILED_ATTEMPTS - nextCount };
}

function clearFailedAttempts(email) {
  const attemptsMap = readJson(ATTEMPTS_KEY, {});
  if (attemptsMap[email]) {
    delete attemptsMap[email];
    writeJson(ATTEMPTS_KEY, attemptsMap);
  }
}

/**
 * Register a new LUMIFLIX account with salted PBKDF2 password hash.
 */
export async function registerAccount({ name, email, password, confirmPassword }) {
  const cleanName = sanitizeDisplayName(name);
  const cleanEmail = (email || '').trim().toLowerCase();

  if (!cleanName || cleanName.length < 2) {
    return { ok: false, error: 'Vui lòng nhập tên hiển thị (tối thiểu 2 ký tự).' };
  }
  if (!validateEmail(cleanEmail)) {
    return { ok: false, error: 'Địa chỉ email không hợp lệ.' };
  }

  const strength = evaluatePasswordStrength(password || '');
  if (!strength.isValid) {
    return {
      ok: false,
      error: 'Mật khẩu phải từ 8 ký tự trở lên, gồm chữ hoa, chữ thường và số.',
    };
  }
  if (confirmPassword !== undefined && password !== confirmPassword) {
    return { ok: false, error: 'Mật khẩu nhập lại không khớp.' };
  }

  const accounts = readJson(ACCOUNTS_KEY, []);
  if (Array.isArray(accounts) && accounts.some((acc) => acc.email === cleanEmail)) {
    return { ok: false, error: 'Email này đã được đăng ký. Vui lòng đăng nhập.' };
  }

  const salt = generateSaltHex(16);
  const passwordHash = await hashPassword(password, salt);

  const newAccount = {
    name: cleanName,
    email: cleanEmail,
    salt,
    passwordHash,
    initial: getInitialFromName(cleanName),
    createdAt: new Date().toISOString(),
  };

  writeJson(ACCOUNTS_KEY, [newAccount, ...(Array.isArray(accounts) ? accounts : [])]);
  return {
    ok: true,
    user: {
      name: newAccount.name,
      email: newAccount.email,
      initial: newAccount.initial,
    },
  };
}

/**
 * Sign in an existing LUMIFLIX account with PBKDF2 verification and rate-limit lockout.
 */
export async function loginAccount({ email, password }) {
  const cleanEmail = (email || '').trim().toLowerCase();

  if (!validateEmail(cleanEmail)) {
    return { ok: false, error: 'Vui lòng nhập địa chỉ email hợp lệ.' };
  }

  const lock = getLockoutState(cleanEmail);
  if (lock.locked) {
    return {
      ok: false,
      error: `Tài khoản tạm khóa do nhập sai nhiều lần. Thử lại sau ${lock.remainingSec} giây.`,
    };
  }

  if (!password) {
    return { ok: false, error: 'Vui lòng nhập mật khẩu.' };
  }

  const accounts = readJson(ACCOUNTS_KEY, []);
  const match = Array.isArray(accounts)
    ? accounts.find((acc) => acc.email === cleanEmail)
    : null;

  if (!match) {
    recordFailedAttempt(cleanEmail);
    return {
      ok: false,
      error: 'Email hoặc mật khẩu chưa chính xác.',
    };
  }

  const candidateHash = match.salt ? await hashPassword(password, match.salt) : null;
  const isMatch = candidateHash
    ? candidateHash === match.passwordHash
    : match.password === password;

  if (!isMatch) {
    const attemptResult = recordFailedAttempt(cleanEmail);
    if (attemptResult.locked) {
      return {
        ok: false,
        error: `Nhập sai quá ${MAX_FAILED_ATTEMPTS} lần. Vui lòng thử lại sau ${attemptResult.remainingSec} giây.`,
      };
    }
    return {
      ok: false,
      error: `Email hoặc mật khẩu chưa chính xác (còn ${attemptResult.remainingTries} lần thử).`,
    };
  }

  clearFailedAttempts(cleanEmail);
  return {
    ok: true,
    user: {
      name: match.name,
      email: match.email,
      initial: match.initial || getInitialFromName(match.name),
    },
  };
}
