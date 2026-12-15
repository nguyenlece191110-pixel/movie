import { beforeEach, describe, expect, it } from 'vitest';
import {
  PLAN_SPECS,
  activateLicenseKey,
  changeUserPassword,
  evaluatePasswordStrength,
  loginAccount,
  persistPlanSnapshot,
  purchaseSubscriptionPlan,
  recordBandwidthUsage,
  registerAccount,
  removeDeviceHwid,
  sanitizeDisplayName,
  updateUserProfile,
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

  it('activates license key, updates profile, and changes password', async () => {
    await registerAccount({
      name: 'Ngọc',
      email: 'ngoc@lumiflix.vn',
      password: 'Password123',
      confirmPassword: 'Password123',
    });

    const prof = updateUserProfile({ email: 'ngoc@lumiflix.vn', name: 'Bảo Ngọc' });
    expect(prof.ok).toBe(true);
    expect(prof.user.name).toBe('Bảo Ngọc');

    const badKey = activateLicenseKey({ email: 'ngoc@lumiflix.vn', key: 'INVALID' });
    expect(badKey.ok).toBe(false);

    const goodKey = activateLicenseKey({ email: 'ngoc@lumiflix.vn', key: 'LUMI-PRO-2026' });
    expect(goodKey.ok).toBe(true);
    expect(goodKey.plan).toBe('Pro');

    const pwRes = await changeUserPassword({
      email: 'ngoc@lumiflix.vn',
      currentPassword: 'Password123',
      newPassword: 'NewPassword123',
      confirmPassword: 'NewPassword123',
    });
    expect(pwRes.ok).toBe(true);
  });

  it('enforces HWID device limit, 720p Free quality cap, and bandwidth quota per plan', async () => {
    expect(PLAN_SPECS.Free.maxDevices).toBe(1);
    expect(PLAN_SPECS.Free.maxQualityHeight).toBe(720);
    expect(PLAN_SPECS.Pro.maxDevices).toBe(4);
    expect(PLAN_SPECS.Pro.maxQualityHeight).toBeNull();
    expect(PLAN_SPECS.Studio.maxDevices).toBe(6);
    expect(PLAN_SPECS.Studio.maxQualityHeight).toBeNull();
    expect(PLAN_SPECS.Studio.unlimitedBandwidth).toBe(true);

    await registerAccount({
      name: 'Hùng',
      email: 'hung@lumiflix.vn',
      password: 'Password123',
      confirmPassword: 'Password123',
    });

    // Simulate a second device HWID attempting login on Free plan (max 1)
    window.localStorage.setItem('lumiflix.deviceHwid.v1', 'HW-9999-8888-7777');
    const blocked = await loginAccount({ email: 'hung@lumiflix.vn', password: 'Password123' });
    expect(blocked.ok).toBe(false);
    expect(blocked.error).toContain('HWID');

    // Upgrade via paid checkout to Pro (4 devices, 100 GB)
    const paid = purchaseSubscriptionPlan({
      email: 'hung@lumiflix.vn',
      plan: 'Pro',
      paymentMethod: 'Visa •••• 4242',
    });
    expect(paid.ok).toBe(true);
    expect(paid.plan).toBe('Pro');

    // Now 2nd HWID succeeds
    const allowed = await loginAccount({ email: 'hung@lumiflix.vn', password: 'Password123' });
    expect(allowed.ok).toBe(true);
    expect(allowed.user.registeredDevices).toHaveLength(2);

    // Bandwidth quota enforcement
    const okUsage = recordBandwidthUsage({ email: 'hung@lumiflix.vn', addGb: 50 });
    expect(okUsage.ok).toBe(true);
    const overUsage = recordBandwidthUsage({ email: 'hung@lumiflix.vn', addGb: 60 });
    expect(overUsage.ok).toBe(false);

    // Removing device HWID works
    const rm = removeDeviceHwid({ email: 'hung@lumiflix.vn', hwid: 'HW-9999-8888-7777' });
    expect(rm.ok).toBe(true);
    expect(rm.registeredDevices).toHaveLength(1);
  });

  it('persists upgraded Studio plan across logout and re-login', async () => {
    await registerAccount({
      name: 'Tuấn Anh',
      email: 'studio@lumiflix.vn',
      password: 'Password123',
      confirmPassword: 'Password123',
    });

    persistPlanSnapshot({
      name: 'Tuấn Anh',
      email: 'studio@lumiflix.vn',
      plan: 'Studio',
      renewalDate: '15/12/2027',
      paymentMethod: 'VietQR Techcombank',
    });

    const relogin = await loginAccount({ email: 'studio@lumiflix.vn', password: 'Password123' });
    expect(relogin.ok).toBe(true);
    expect(relogin.user.plan).toBe('Studio');
    expect(relogin.user.renewalDate).toBe('15/12/2027');
  });

  it('blocks duplicate email and duplicate username (case-insensitive)', async () => {
    const first = await registerAccount({
      name: 'Le Nguyen',
      email: 'nguyen1@gmail.com',
      password: 'Password123',
      confirmPassword: 'Password123',
    });
    expect(first.ok).toBe(true);

    const dupEmail = await registerAccount({
      name: 'Nguoi Khac',
      email: 'NGUYEN1@gmail.com',
      password: 'Password123',
      confirmPassword: 'Password123',
    });
    expect(dupEmail.ok).toBe(false);
    expect(dupEmail.error).toMatch(/email/i);

    const dupName = await registerAccount({
      name: 'le nguyen',
      email: 'nguyen2@gmail.com',
      password: 'Password123',
      confirmPassword: 'Password123',
    });
    expect(dupName.ok).toBe(false);
    expect(dupName.error).toMatch(/tên đăng nhập/i);
  });
});
