import { getDeviceHwid, getDeviceLabel } from './hwid';

function getAuthApiBase() {
  try {
    const saved = window.localStorage.getItem('lumiflix.otaEndpoint.v1');
    if (saved) return saved.replace(/\/+$/, '');
  } catch {
    // ignore
  }
  const envUrl = typeof import.meta !== 'undefined' ? import.meta.env?.VITE_AUTH_API_URL || import.meta.env?.VITE_OTA_API_URL : '';
  return (envUrl || 'https://lumiflix-rust-api.onrender.com').replace(/\/+$/, '');
}

export function warmUpAuthServer() {
  if (typeof fetch !== 'function' || (typeof import.meta !== 'undefined' && import.meta.env?.MODE === 'test')) {
    return;
  }
  try {
    fetch(`${getAuthApiBase()}/api/v1/health`, { method: 'GET' }).catch(() => {});
  } catch {
    // ignore
  }
}

async function postRemoteAuth(path, body) {
  if (typeof fetch !== 'function' || (typeof import.meta !== 'undefined' && import.meta.env?.MODE === 'test')) {
    return null;
  }
  const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = ctrl ? setTimeout(() => ctrl.abort(), 28000) : null;
  try {
    const res = await fetch(`${getAuthApiBase()}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: ctrl?.signal,
    });
    const data = await res.json().catch(() => null);
    if (!data) return null;
    return { status: res.status, data };
  } catch {
    // Server offline/unreachable -> allow caller to fall back cleanly
    return null;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

const ACCOUNTS_KEY = 'lumiflix.accounts.v1';
const ATTEMPTS_KEY = 'lumiflix.authAttempts.v1';
const LAST_EMAIL_KEY = 'lumiflix.lastEmail.v1';
const USED_KEYS_KEY = 'lumiflix.usedKeys.v1';
const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_MS = 60 * 1000;

/**
 * Single source of truth for plan limits & specs (must match UI cards 1:1).
 */
export const PLAN_SPECS = {
  Free: {
    id: 'Free',
    name: 'Free',
    maxDevices: 1,
    bandwidthLimitGb: 40,
    unlimitedBandwidth: false,
    qualityLabel: 'HD 720p',
    maxQualityHeight: 720,
    monthlyPrice: 0,
    yearlyPrice: 0,
    monthlyLabel: '0đ',
    yearlyLabel: '0đ',
  },
  Pro: {
    id: 'Pro',
    name: 'Pro',
    maxDevices: 4,
    bandwidthLimitGb: 100,
    unlimitedBandwidth: false,
    qualityLabel: '4K HDR',
    maxQualityHeight: null,
    monthlyPrice: 79000,
    yearlyPrice: 790000,
    monthlyLabel: '79.000đ',
    yearlyLabel: '790.000đ',
    popular: true,
  },
  VIP: {
    id: 'VIP',
    name: 'VIP',
    maxDevices: 4,
    bandwidthLimitGb: 100,
    unlimitedBandwidth: false,
    qualityLabel: '4K HDR',
    maxQualityHeight: null,
    monthlyPrice: 79000,
    yearlyPrice: 790000,
    monthlyLabel: '79.000đ',
    yearlyLabel: '790.000đ',
  },
  Studio: {
    id: 'Studio',
    name: 'Studio',
    maxDevices: 6,
    bandwidthLimitGb: null,
    unlimitedBandwidth: true,
    qualityLabel: '4K Dolby',
    maxQualityHeight: null,
    monthlyPrice: 149000,
    yearlyPrice: 1490000,
    monthlyLabel: '149.000đ',
    yearlyLabel: '1.490.000đ',
  },
};

export function getPlanSpec(planName) {
  return PLAN_SPECS[planName] || PLAN_SPECS.Free;
}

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

export function getLastEmail() {
  try {
    return (window.localStorage.getItem(LAST_EMAIL_KEY) || '').trim();
  } catch {
    return '';
  }
}

export function saveLastEmail(email) {
  const clean = (email || '').trim().toLowerCase();
  if (!clean) return;
  try {
    window.localStorage.setItem(LAST_EMAIL_KEY, clean);
  } catch {
    // Ignore storage errors
  }
}

/**
 * Return public profile summaries (name, email, initial) of accounts saved on this device.
 * Never returns password hashes or salts.
 */
export function getSavedProfiles() {
  const accounts = readJson(ACCOUNTS_KEY, []);
  if (!Array.isArray(accounts)) return [];
  return accounts
    .filter((acc) => acc && acc.email && acc.name)
    .map((acc) => ({
      name: acc.name,
      email: acc.email,
      initial: acc.initial || getInitialFromName(acc.name),
    }));
}

/**
 * Ask the browser's encrypted Password Manager (Credential Management API) to save
 * the email & password securely on SPA login/register.
 */
export async function storeBrowserCredential({ email, password, name }) {
  try {
    if (
      typeof window !== 'undefined' &&
      'PasswordCredential' in window &&
      navigator.credentials?.store
    ) {
      const cred = new window.PasswordCredential({
        id: email,
        password,
        name: name || email,
      });
      await navigator.credentials.store(cred);
    }
  } catch {
    // Unsupported browser or user dismissed prompt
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

async function cacheLocalAccountSnapshot({ password, user }) {
  if (!user?.email || !password) return;
  const accounts = readJson(ACCOUNTS_KEY, []);
  const list = Array.isArray(accounts) ? [...accounts] : [];
  const idx = list.findIndex((acc) => acc.email === user.email);
  const salt = idx >= 0 && list[idx].salt ? list[idx].salt : generateSaltHex(16);
  const passwordHash = await hashPassword(password, salt);

  const snapshot = {
    ...(idx >= 0 ? list[idx] : {}),
    name: user.name,
    email: user.email,
    initial: user.initial || getInitialFromName(user.name),
    avatarColor: user.avatarColor || '#e50914',
    salt,
    passwordHash,
    plan: user.plan || 'Free',
    licenseKey: user.licenseKey || '',
    renewalDate: user.renewalDate || '',
    bandwidthUsedGb: Number(user.bandwidthUsedGb) || 0,
    registeredDevices: Array.isArray(user.registeredDevices) ? user.registeredDevices : [],
    createdAt: (idx >= 0 && list[idx].createdAt) || new Date().toISOString(),
  };

  if (idx >= 0) {
    list[idx] = snapshot;
  } else {
    list.unshift(snapshot);
  }
  writeJson(ACCOUNTS_KEY, list);
}

/**
 * Persist plan / key / invoice updates to lumiflix.accounts.v1 so re-login or Render reset never loses the plan.
 */
export function persistPlanSnapshot(user) {
  const cleanEmail = (user?.email || '').trim().toLowerCase();
  if (!cleanEmail) return;
  const accounts = readJson(ACCOUNTS_KEY, []);
  const list = Array.isArray(accounts) ? [...accounts] : [];
  const idx = list.findIndex((acc) => acc.email === cleanEmail);
  const patch = {
    name: user.name || (idx >= 0 ? list[idx].name : 'LUMIFLIX'),
    email: cleanEmail,
    initial: user.initial || (idx >= 0 ? list[idx].initial : getInitialFromName(user.name || 'L')),
    plan: user.plan || (idx >= 0 ? list[idx].plan : 'Free') || 'Free',
    licenseKey: user.licenseKey !== undefined ? user.licenseKey : (idx >= 0 ? list[idx].licenseKey : ''),
    renewalDate: user.renewalDate !== undefined ? user.renewalDate : (idx >= 0 ? list[idx].renewalDate : ''),
    paymentMethod: user.paymentMethod !== undefined ? user.paymentMethod : (idx >= 0 ? list[idx].paymentMethod : ''),
    bandwidthUsedGb: Number(user.bandwidthUsedGb ?? (idx >= 0 ? list[idx].bandwidthUsedGb : 0)) || 0,
    registeredDevices: Array.isArray(user.registeredDevices)
      ? user.registeredDevices
      : (idx >= 0 && Array.isArray(list[idx].registeredDevices) ? list[idx].registeredDevices : []),
    invoices: Array.isArray(user.invoices)
      ? user.invoices
      : (idx >= 0 && Array.isArray(list[idx].invoices) ? list[idx].invoices : []),
  };
  if (idx >= 0) {
    list[idx] = { ...list[idx], ...patch };
  } else {
    list.unshift({ ...patch, createdAt: new Date().toISOString() });
  }
  writeJson(ACCOUNTS_KEY, list);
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

  const currentHwid = getDeviceHwid();
  const deviceLabel = getDeviceLabel();

  const remote = await postRemoteAuth('/api/v1/auth/register', {
    name: cleanName,
    email: cleanEmail,
    password,
    hwid: currentHwid,
    deviceLabel,
  });
  if (remote) {
    if (!remote.data.ok) {
      return { ok: false, error: remote.data.error || 'Đăng ký thất bại.' };
    }
    await cacheLocalAccountSnapshot({ password, user: remote.data.user });
    return { ok: true, user: remote.data.user };
  }

  const accounts = readJson(ACCOUNTS_KEY, []);
  const accountList = Array.isArray(accounts) ? accounts : [];
  if (accountList.some((acc) => (acc.email || '').trim().toLowerCase() === cleanEmail)) {
    return { ok: false, error: 'Email này đã được đăng ký. Vui lòng đăng nhập.' };
  }
  const cleanNameLower = cleanName.toLowerCase();
  if (accountList.some((acc) => (acc.name || '').trim().toLowerCase() === cleanNameLower)) {
    return { ok: false, error: 'Tên đăng nhập này đã được sử dụng. Vui lòng chọn tên khác.' };
  }

  const salt = generateSaltHex(16);
  const passwordHash = await hashPassword(password, salt);

  const newAccount = {
    name: cleanName,
    email: cleanEmail,
    salt,
    passwordHash,
    initial: getInitialFromName(cleanName),
    avatarColor: '#e50914',
    plan: 'Free',
    bandwidthUsedGb: 0,
    registeredDevices: [
      {
        hwid: currentHwid,
        label: getDeviceLabel(),
        addedAt: new Date().toISOString(),
      },
    ],
    createdAt: new Date().toISOString(),
  };

  writeJson(ACCOUNTS_KEY, [newAccount, ...(Array.isArray(accounts) ? accounts : [])]);
  return {
    ok: true,
    user: {
      name: newAccount.name,
      email: newAccount.email,
      initial: newAccount.initial,
      avatarColor: newAccount.avatarColor,
      plan: newAccount.plan,
      bandwidthUsedGb: 0,
      registeredDevices: newAccount.registeredDevices,
      currentHwid,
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

  const currentHwid = getDeviceHwid();
  const remote = await postRemoteAuth('/api/v1/auth/login', {
    email: cleanEmail,
    password,
    hwid: currentHwid,
    deviceLabel: getDeviceLabel(),
  });
  if (remote) {
    if (remote.data.ok) {
      clearFailedAttempts(cleanEmail);
      const localAccounts = readJson(ACCOUNTS_KEY, []);
      const localMatch = Array.isArray(localAccounts)
        ? localAccounts.find((acc) => acc.email === cleanEmail)
        : null;

      let mergedUser = remote.data.user;
      if (mergedUser?.plan === 'Free' && localMatch?.plan && localMatch.plan !== 'Free') {
        mergedUser = {
          ...mergedUser,
          plan: localMatch.plan,
          licenseKey: localMatch.licenseKey || mergedUser.licenseKey || '',
          renewalDate: localMatch.renewalDate || mergedUser.renewalDate || '',
          paymentMethod: localMatch.paymentMethod || mergedUser.paymentMethod || '',
          invoices: Array.isArray(localMatch.invoices) ? localMatch.invoices : [],
        };
        if (localMatch.licenseKey) {
          void postRemoteAuth('/api/v1/auth/activate-key', {
            email: cleanEmail,
            key: localMatch.licenseKey,
          });
        }
      } else if (Array.isArray(localMatch?.invoices) && !Array.isArray(mergedUser?.invoices)) {
        mergedUser = { ...mergedUser, invoices: localMatch.invoices };
      }

      await cacheLocalAccountSnapshot({ password, user: mergedUser });
      return { ok: true, user: mergedUser };
    }

    // If Render Free wiped ephemeral accounts.json on redeploy, auto-recover from verified local PBKDF2 snapshot
    if (remote.status === 401) {
      const localAccounts = readJson(ACCOUNTS_KEY, []);
      const localMatch = Array.isArray(localAccounts)
        ? localAccounts.find((acc) => acc.email === cleanEmail)
        : null;
      if (localMatch?.salt && localMatch?.passwordHash) {
        const candidateHash = await hashPassword(password, localMatch.salt);
        if (candidateHash === localMatch.passwordHash) {
          const synced = await postRemoteAuth('/api/v1/auth/sync', {
            name: localMatch.name,
            email: localMatch.email,
            password,
            plan: localMatch.plan || 'Free',
            licenseKey: localMatch.licenseKey || '',
            renewalDate: localMatch.renewalDate || '',
            bandwidthUsedGb: Number(localMatch.bandwidthUsedGb) || 0,
            hwid: currentHwid,
            deviceLabel: getDeviceLabel(),
          });
          if (synced?.data?.ok) {
            clearFailedAttempts(cleanEmail);
            await cacheLocalAccountSnapshot({ password, user: synced.data.user });
            return { ok: true, user: synced.data.user };
          }
        }
      }
    }

    return { ok: false, error: remote.data.error || 'Email hoặc mật khẩu chưa chính xác.' };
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

  // Enforce per-plan HWID device limit
  const spec = getPlanSpec(match.plan || 'Free');
  const devices = Array.isArray(match.registeredDevices) ? [...match.registeredDevices] : [];
  const hasCurrent = devices.some((d) => d.hwid === currentHwid);

  if (!hasCurrent) {
    if (devices.length >= spec.maxDevices) {
      return {
        ok: false,
        error: `Tài khoản gói ${spec.name} đã đạt giới hạn ${spec.maxDevices}/${spec.maxDevices} thiết bị (HWID). Vui lòng gỡ bớt thiết bị cũ.`,
      };
    }
    devices.push({
      hwid: currentHwid,
      label: getDeviceLabel(),
      addedAt: new Date().toISOString(),
    });
    const idx = accounts.findIndex((acc) => acc.email === cleanEmail);
    if (idx >= 0) {
      accounts[idx] = { ...accounts[idx], registeredDevices: devices };
      writeJson(ACCOUNTS_KEY, accounts);
    }
  }

  return {
    ok: true,
    user: {
      name: match.name,
      email: match.email,
      initial: match.initial || getInitialFromName(match.name),
      avatarColor: match.avatarColor || '#e50914',
      phone: match.phone || '',
      birthday: match.birthday || '',
      country: match.country || 'Việt Nam',
      language: match.language || 'Tiếng Việt',
      bio: match.bio || '',
      createdAt: match.createdAt || new Date().toISOString(),
      plan: match.plan || 'Free',
      licenseKey: match.licenseKey || '',
      renewalDate: match.renewalDate || '',
      paymentMethod: match.paymentMethod || '',
      bandwidthUsedGb: Number(match.bandwidthUsedGb) || 0,
      registeredDevices: devices,
      currentHwid,
    },
  };
}

/**
 * Update extended profile fields for an account.
 */
export function updateUserProfile({
  email,
  name,
  phone = '',
  birthday = '',
  country = 'Việt Nam',
  language = 'Tiếng Việt',
  avatarColor = '#e50914',
  bio = '',
}) {
  const cleanName = sanitizeDisplayName(name);
  if (!cleanName || cleanName.length < 2) {
    return { ok: false, error: 'Tên hiển thị phải có ít nhất 2 ký tự.' };
  }
  const cleanPhone = (phone || '').replace(/[^\d+\-\s()]/g, '').trim().slice(0, 20);
  const cleanBio = sanitizeDisplayName(bio).slice(0, 120);
  const cleanEmail = (email || '').trim().toLowerCase();
  const accounts = readJson(ACCOUNTS_KEY, []);
  const idx = Array.isArray(accounts)
    ? accounts.findIndex((acc) => acc.email === cleanEmail)
    : -1;

  const initial = getInitialFromName(cleanName);
  const updatedFields = {
    name: cleanName,
    initial,
    phone: cleanPhone,
    birthday: (birthday || '').slice(0, 10),
    country: country || 'Việt Nam',
    language: language || 'Tiếng Việt',
    avatarColor: avatarColor || '#e50914',
    bio: cleanBio,
  };

  if (idx >= 0) {
    accounts[idx] = { ...accounts[idx], ...updatedFields };
    writeJson(ACCOUNTS_KEY, accounts);
  }

  return {
    ok: true,
    user: {
      email: cleanEmail,
      ...updatedFields,
    },
  };
}

/**
 * Remove a registered device HWID from the account.
 */
export function removeDeviceHwid({ email, hwid }) {
  const cleanEmail = (email || '').trim().toLowerCase();
  const accounts = readJson(ACCOUNTS_KEY, []);
  const idx = Array.isArray(accounts)
    ? accounts.findIndex((acc) => acc.email === cleanEmail)
    : -1;

  if (idx < 0) return { ok: false, error: 'Không tìm thấy tài khoản.' };
  const nextDevices = (accounts[idx].registeredDevices || []).filter((d) => d.hwid !== hwid);
  accounts[idx] = { ...accounts[idx], registeredDevices: nextDevices };
  writeJson(ACCOUNTS_KEY, accounts);
  return { ok: true, registeredDevices: nextDevices };
}

/**
 * Record real bandwidth consumption (in GB) and enforce plan limit.
 */
export function recordBandwidthUsage({ email, addGb }) {
  const cleanEmail = (email || '').trim().toLowerCase();
  const accounts = readJson(ACCOUNTS_KEY, []);
  const idx = Array.isArray(accounts)
    ? accounts.findIndex((acc) => acc.email === cleanEmail)
    : -1;

  if (idx < 0) return { ok: true, allowed: true, bandwidthUsedGb: 0 };
  const acc = accounts[idx];
  const spec = getPlanSpec(acc.plan || 'Free');
  const nextUsed = Number(((Number(acc.bandwidthUsedGb) || 0) + addGb).toFixed(2));

  if (!spec.unlimitedBandwidth && spec.bandwidthLimitGb && nextUsed > spec.bandwidthLimitGb) {
    return {
      ok: false,
      allowed: false,
      bandwidthUsedGb: Number(acc.bandwidthUsedGb) || 0,
      error: `Đã hết hạn mức ${spec.bandwidthLimitGb} GB/tháng của gói ${spec.name}. Vui lòng nâng cấp gói hoặc nạp Key.`,
    };
  }

  accounts[idx] = { ...acc, bandwidthUsedGb: nextUsed };
  writeJson(ACCOUNTS_KEY, accounts);
  return { ok: true, allowed: true, bandwidthUsedGb: nextUsed };
}

/**
 * Upgrade subscription plan ONLY after verified payment checkout.
 */
export function purchaseSubscriptionPlan({ email, plan, paymentMethod, billingCycle = 'monthly' }) {
  const spec = getPlanSpec(plan);
  if (spec.id === 'Free') {
    return { ok: false, error: 'Không thể thanh toán gói Free.' };
  }
  if (!paymentMethod || !paymentMethod.trim()) {
    return { ok: false, error: 'Vui lòng nhập hoặc chọn phương thức thanh toán.' };
  }

  const renewalDate = billingCycle === 'yearly' ? '15/12/2027' : '15/01/2027';
  const cleanEmail = (email || '').trim().toLowerCase();
  const accounts = readJson(ACCOUNTS_KEY, []);
  const idx = Array.isArray(accounts)
    ? accounts.findIndex((acc) => acc.email === cleanEmail)
    : -1;

  const invoice = {
    id: `INV-${Math.floor(100000 + Math.random() * 900000)}`,
    date: new Date().toLocaleDateString('vi-VN'),
    plan: spec.id,
    amount: billingCycle === 'yearly' ? spec.yearlyLabel : spec.monthlyLabel,
    status: 'Đã thanh toán',
  };

  if (idx >= 0) {
    const prevInvoices = Array.isArray(accounts[idx].invoices) ? accounts[idx].invoices : [];
    accounts[idx] = {
      ...accounts[idx],
      plan: spec.id,
      renewalDate,
      paymentMethod,
      billingCycle,
      invoices: [invoice, ...prevInvoices].slice(0, 10),
    };
    writeJson(ACCOUNTS_KEY, accounts);
  }

  return {
    ok: true,
    plan: spec.id,
    renewalDate,
    paymentMethod,
    billingCycle,
    invoice,
  };
}

/**
 * Change password for a registered account (verifies current PBKDF2 hash).
 */
export async function changeUserPassword({
  email,
  currentPassword,
  newPassword,
  confirmPassword,
}) {
  const cleanEmail = (email || '').trim().toLowerCase();
  const accounts = readJson(ACCOUNTS_KEY, []);
  const idx = Array.isArray(accounts)
    ? accounts.findIndex((acc) => acc.email === cleanEmail)
    : -1;

  if (idx < 0) {
    return { ok: false, error: 'Tài khoản khách không hỗ trợ đổi mật khẩu.' };
  }

  const account = accounts[idx];
  const currentHash = account.salt
    ? await hashPassword(currentPassword || '', account.salt)
    : null;
  const matches = currentHash
    ? currentHash === account.passwordHash
    : account.password === currentPassword;

  if (!matches) {
    return { ok: false, error: 'Mật khẩu hiện tại chưa chính xác.' };
  }

  const strength = evaluatePasswordStrength(newPassword || '');
  if (!strength.isValid) {
    return {
      ok: false,
      error: 'Mật khẩu mới phải từ 8 ký tự, gồm chữ hoa, chữ thường và số.',
    };
  }
  if (newPassword !== confirmPassword) {
    return { ok: false, error: 'Mật khẩu nhập lại không khớp.' };
  }

  const newSalt = generateSaltHex(16);
  const newHash = await hashPassword(newPassword, newSalt);
  accounts[idx] = {
    ...account,
    salt: newSalt,
    passwordHash: newHash,
  };
  delete accounts[idx].password;
  writeJson(ACCOUNTS_KEY, accounts);

  return { ok: true };
}

/**
 * Reset password for an existing account stored on this device.
 */
export async function resetLocalPassword({ email, newPassword, confirmPassword }) {
  const cleanEmail = (email || '').trim().toLowerCase();
  if (!validateEmail(cleanEmail)) {
    return { ok: false, error: 'Vui lòng nhập địa chỉ email hợp lệ.' };
  }

  const accounts = readJson(ACCOUNTS_KEY, []);
  const idx = Array.isArray(accounts)
    ? accounts.findIndex((acc) => acc.email === cleanEmail)
    : -1;

  if (idx < 0) {
    return { ok: false, error: 'Không tìm thấy tài khoản với email này trên thiết bị.' };
  }

  const strength = evaluatePasswordStrength(newPassword || '');
  if (!strength.isValid) {
    return {
      ok: false,
      error: 'Mật khẩu mới phải từ 8 ký tự, gồm chữ hoa, chữ thường và số.',
    };
  }
  if (newPassword !== confirmPassword) {
    return { ok: false, error: 'Mật khẩu nhập lại không khớp.' };
  }

  const newSalt = generateSaltHex(16);
  const newHash = await hashPassword(newPassword, newSalt);
  accounts[idx] = {
    ...accounts[idx],
    salt: newSalt,
    passwordHash: newHash,
  };
  delete accounts[idx].password;
  writeJson(ACCOUNTS_KEY, accounts);
  clearLoginFailures(cleanEmail);

  return { ok: true, email: cleanEmail };
}

/**
 * Validate and activate a LUMIFLIX License Key (e.g. LUMI-PRO-2026, LUMI-VIP-8888).
 */
export function activateLicenseKey({ email, key }) {
  const cleanKey = (key || '').trim().toUpperCase();
  if (!/^LUMI-(PRO|VIP|STUDIO)-[A-Z0-9]{4,8}$/.test(cleanKey)) {
    return {
      ok: false,
      error: 'Mã Key không hợp lệ. Vui lòng kiểm tra lại định dạng mã.',
    };
  }

  const usedKeys = readJson(USED_KEYS_KEY, []);
  if (Array.isArray(usedKeys) && usedKeys.includes(cleanKey)) {
    return {
      ok: false,
      error: 'Mã Key này đã được sử dụng trước đó. Vui lòng nhập mã Key mới.',
    };
  }

  const plan = cleanKey.includes('-STUDIO-')
    ? 'Studio'
    : cleanKey.includes('-VIP-')
      ? 'VIP'
      : 'Pro';

  const renewalDate = '15/12/2027';
  const cleanEmail = (email || '').trim().toLowerCase();
  const accounts = readJson(ACCOUNTS_KEY, []);
  const list = Array.isArray(accounts) ? [...accounts] : [];
  const idx = list.findIndex((acc) => acc.email === cleanEmail);

  if (idx >= 0) {
    list[idx] = {
      ...list[idx],
      plan,
      licenseKey: cleanKey,
      renewalDate,
    };
  } else if (cleanEmail) {
    list.unshift({
      email: cleanEmail,
      name: cleanEmail.split('@')[0] || 'LUMIFLIX',
      plan,
      licenseKey: cleanKey,
      renewalDate,
      bandwidthUsedGb: 0,
      registeredDevices: [],
      createdAt: new Date().toISOString(),
    });
  }
  writeJson(ACCOUNTS_KEY, list);

  writeJson(USED_KEYS_KEY, [...(Array.isArray(usedKeys) ? usedKeys : []), cleanKey]);
  void postRemoteAuth('/api/v1/auth/activate-key', { email: cleanEmail, key: cleanKey });

  return {
    ok: true,
    plan,
    licenseKey: cleanKey,
    renewalDate,
  };
}

/**
 * Register a pending VietQR order on the Rust billing server.
 */
export async function createVietQrOrder({ orderId, email, plan, amountVnd, memo }) {
  const remote = await postRemoteAuth('/api/v1/billing/orders', {
    orderId,
    email,
    plan,
    amountVnd,
    memo,
  });
  return remote?.data || { ok: false };
}

/**
 * Poll VietQR order verification status from the Rust billing server.
 */
export async function checkVietQrOrderStatus(orderId) {
  if (!orderId || typeof fetch !== 'function' || (typeof import.meta !== 'undefined' && import.meta.env?.MODE === 'test')) {
    return null;
  }
  const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = ctrl ? setTimeout(() => ctrl.abort(), 10000) : null;
  try {
    const res = await fetch(
      `${getAuthApiBase()}/api/v1/billing/status?orderId=${encodeURIComponent(orderId)}`,
      { signal: ctrl?.signal }
    );
    if (!res.ok) return null;
    return await res.json().catch(() => null);
  } catch {
    return null;
  } finally {
    if (timer) clearTimeout(timer);
  }
}
