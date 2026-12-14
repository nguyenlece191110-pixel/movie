import { beforeEach, describe, expect, it } from 'vitest';
import {
  evaluatePasswordStrength,
  loginAccount,
  registerAccount,
  sanitizeDisplayName,
} from './authStorage';

function createMemoryStorage() {
  const store = new Map();
  return {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
    clear: () => store.clear(),
  };
}

describe('authStorage security', () => {
  beforeEach(() => {
    globalThis.window = { localStorage: createMemoryStorage() };
  });

  it('registers with salted PBKDF2 hash (no plaintext password stored)', async () => {
    const res = await registerAccount({
      name: 'Minh Anh',
      email: 'minh@lumiflix.vn',
      password: 'Password123',
      confirmPassword: 'Password123',
    });
    expect(res.ok).toBe(true);
    expect(res.user.name).toBe('Minh Anh');

    const stored = JSON.parse(window.localStorage.getItem('lumiflix.accounts.v1'));
    expect(stored[0].password).toBeUndefined();
    expect(stored[0].salt).toBeTruthy();
    expect(stored[0].passwordHash).toMatch(/^(pbkdf2|fnv)\$/);
  });

  it('enforces strong password policy and evaluates strength', async () => {
    expect(evaluatePasswordStrength('weak').isValid).toBe(false);
    expect(evaluatePasswordStrength('StrongPass1').isValid).toBe(true);

    const weakRes = await registerAccount({
      name: 'Linh',
      email: 'linh@lumiflix.vn',
      password: 'password',
      confirmPassword: 'password',
    });
    expect(weakRes.ok).toBe(false);
  });

  it('locks account temporarily after 5 failed login attempts', async () => {
    await registerAccount({
      name: 'Linh',
      email: 'linh@lumiflix.vn',
      password: 'Password123',
      confirmPassword: 'Password123',
    });

    for (let i = 0; i < 4; i += 1) {
      const fail = await loginAccount({ email: 'linh@lumiflix.vn', password: 'Wrong1234' });
      expect(fail.ok).toBe(false);
    }

    const fifth = await loginAccount({ email: 'linh@lumiflix.vn', password: 'Wrong1234' });
    expect(fifth.ok).toBe(false);
    expect(fifth.error).toContain('60 giây');

    const locked = await loginAccount({ email: 'linh@lumiflix.vn', password: 'Password123' });
    expect(locked.ok).toBe(false);
    expect(locked.error).toContain('tạm khóa');
  });

  it('sanitizes HTML characters from display names', () => {
    expect(sanitizeDisplayName('  <b>Minh</b>  ')).toBe('bMinh/b');
  });
});
