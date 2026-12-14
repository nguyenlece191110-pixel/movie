const HWID_STORAGE_KEY = 'lumiflix.deviceHwid.v1';

function hashStringHex(str) {
  let h1 = 0xdeadbeef ^ str.length;
  let h2 = 0x41c6ce57 ^ str.length;
  for (let i = 0; i < str.length; i += 1) {
    const ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  const part1 = (h1 >>> 0).toString(16).toUpperCase().padStart(8, '0');
  const part2 = (h2 >>> 0).toString(16).toUpperCase().padStart(8, '0');
  return `${part1.slice(0, 4)}-${part2.slice(0, 4)}-${part1.slice(4, 8)}`;
}

/**
 * Generate or retrieve a stable Hardware/Browser ID (HWID) for this device
 * to enforce per-plan concurrent device limits.
 */
export function getDeviceHwid() {
  try {
    const cached = window.localStorage.getItem(HWID_STORAGE_KEY);
    if (cached && /^HW-[A-F0-9]{4}-[A-F0-9]{4}-[A-F0-9]{4}$/.test(cached)) {
      return cached;
    }
  } catch {
    // Ignore storage errors
  }

  const nav = typeof navigator !== 'undefined' ? navigator : {};
  const scr = typeof screen !== 'undefined' ? screen : {};
  const tz =
    typeof Intl !== 'undefined'
      ? Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
      : 'UTC';

  const rawFingerprint = [
    nav.userAgent || 'unknown-ua',
    nav.platform || 'unknown-os',
    nav.language || 'vi',
    nav.hardwareConcurrency || 4,
    `${scr.width || 1920}x${scr.height || 1080}`,
    tz,
  ].join('|');

  const hwid = `HW-${hashStringHex(rawFingerprint)}`;
  try {
    window.localStorage.setItem(HWID_STORAGE_KEY, hwid);
  } catch {
    // Ignore storage errors
  }
  return hwid;
}

export function getDeviceLabel() {
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
  if (/iPhone|iPad/i.test(ua)) return 'iOS · Safari';
  if (/Android/i.test(ua)) return 'Android · Mobile';
  if (/Mac/i.test(ua)) return 'macOS · Desktop';
  if (/Linux/i.test(ua)) return 'Linux · Desktop';
  return 'Windows · Trình duyệt';
}
