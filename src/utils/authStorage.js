const ACCOUNTS_KEY = 'lumiflix.accounts.v1';

function readAccounts() {
  try {
    const raw = window.localStorage.getItem(ACCOUNTS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeAccounts(accounts) {
  try {
    window.localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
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

/**
 * Register a new LUMIFLIX account in localStorage.
 */
export function registerAccount({ name, email, password, confirmPassword }) {
  const cleanName = (name || '').trim();
  const cleanEmail = (email || '').trim().toLowerCase();

  if (!cleanName || cleanName.length < 2) {
    return { ok: false, error: 'Vui lòng nhập tên hiển thị (tối thiểu 2 ký tự).' };
  }
  if (!validateEmail(cleanEmail)) {
    return { ok: false, error: 'Địa chỉ email không hợp lệ.' };
  }
  if (!password || password.length < 6) {
    return { ok: false, error: 'Mật khẩu phải có ít nhất 6 ký tự.' };
  }
  if (confirmPassword !== undefined && password !== confirmPassword) {
    return { ok: false, error: 'Mật khẩu nhập lại không khớp.' };
  }

  const accounts = readAccounts();
  if (accounts.some((acc) => acc.email === cleanEmail)) {
    return { ok: false, error: 'Email này đã được đăng ký. Vui lòng đăng nhập.' };
  }

  const newAccount = {
    name: cleanName,
    email: cleanEmail,
    password,
    initial: getInitialFromName(cleanName),
    createdAt: new Date().toISOString(),
  };

  writeAccounts([newAccount, ...accounts]);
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
 * Sign in an existing LUMIFLIX account.
 */
export function loginAccount({ email, password }) {
  const cleanEmail = (email || '').trim().toLowerCase();

  if (!validateEmail(cleanEmail)) {
    return { ok: false, error: 'Vui lòng nhập địa chỉ email hợp lệ.' };
  }
  if (!password || password.length < 6) {
    return { ok: false, error: 'Mật khẩu phải có ít nhất 6 ký tự.' };
  }

  const accounts = readAccounts();
  const match = accounts.find((acc) => acc.email === cleanEmail);
  if (!match) {
    return {
      ok: false,
      error: 'Chưa tìm thấy tài khoản với email này. Hãy chuyển sang Đăng ký.',
    };
  }
  if (match.password !== password) {
    return { ok: false, error: 'Mật khẩu chưa chính xác. Vui lòng thử lại.' };
  }

  return {
    ok: true,
    user: {
      name: match.name,
      email: match.email,
      initial: match.initial || getInitialFromName(match.name),
    },
  };
}
