import { beforeEach, describe, expect, it } from 'vitest';
import { loginAccount, registerAccount } from './authStorage';

function createMemoryStorage() {
  const store = new Map();
  return {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
    clear: () => store.clear(),
  };
}

describe('authStorage', () => {
  beforeEach(() => {
    globalThis.window = { localStorage: createMemoryStorage() };
  });

  it('registers a new account and prevents duplicate email', () => {
    const res1 = registerAccount({
      name: 'Minh Anh',
      email: 'minh@lumiflix.vn',
      password: 'secret123',
      confirmPassword: 'secret123',
    });
    expect(res1.ok).toBe(true);
    expect(res1.user.name).toBe('Minh Anh');
    expect(res1.user.initial).toBe('M');

    const res2 = registerAccount({
      name: 'Minh Anh 2',
      email: 'minh@lumiflix.vn',
      password: 'secret123',
      confirmPassword: 'secret123',
    });
    expect(res2.ok).toBe(false);
  });

  it('validates password mismatch and short passwords', () => {
    const mismatch = registerAccount({
      name: 'Linh',
      email: 'linh@lumiflix.vn',
      password: 'password1',
      confirmPassword: 'password2',
    });
    expect(mismatch.ok).toBe(false);

    const shortPw = registerAccount({
      name: 'Linh',
      email: 'linh@lumiflix.vn',
      password: '123',
      confirmPassword: '123',
    });
    expect(shortPw.ok).toBe(false);
  });

  it('logs in registered user and rejects wrong password', () => {
    registerAccount({
      name: 'Linh',
      email: 'linh@lumiflix.vn',
      password: 'password123',
      confirmPassword: 'password123',
    });

    const bad = loginAccount({ email: 'linh@lumiflix.vn', password: 'wrongpassword' });
    expect(bad.ok).toBe(false);

    const ok = loginAccount({ email: 'linh@lumiflix.vn', password: 'password123' });
    expect(ok.ok).toBe(true);
    expect(ok.user.name).toBe('Linh');
  });
});
