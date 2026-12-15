import { beforeEach, describe, expect, it, vi } from 'vitest';
import { checkForOtaUpdate, getOtaStatus, isTauriRuntime } from './otaClient';

describe('otaClient', () => {
  beforeEach(() => {
    const store = new Map();
    vi.stubGlobal('window', {
      localStorage: {
        getItem: (k) => (store.has(k) ? store.get(k) : null),
        setItem: (k, v) => store.set(k, String(v)),
      },
      location: { reload: vi.fn() },
    });
  });

  it('detects non-Tauri browser runtime cleanly', async () => {
    expect(isTauriRuntime()).toBe(false);
    const status = await getOtaStatus();
    expect(status.isTauri).toBe(false);
    expect(status.currentVersion).toBe('1.0.0');
  });

  it('queries OTA update API and returns parsed changelog', async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        updateAvailable: true,
        currentVersion: '1.0.0',
        latestVersion: '1.1.0',
        changelog: ['Thêm 50 phim mới', 'Sửa giao diện player'],
        bundleUrl: 'http://127.0.0.1:8787/api/v1/updates/bundle/lumiflix-web-v1.1.0.zip',
        sha256: 'abc123',
      }),
    });
    vi.stubGlobal('fetch', mockFetch);

    const res = await checkForOtaUpdate('http://127.0.0.1:8787');
    expect(res.updateAvailable).toBe(true);
    expect(res.latestVersion).toBe('1.1.0');
    expect(res.changelog).toHaveLength(2);
    expect(mockFetch).toHaveBeenCalledWith(
      'http://127.0.0.1:8787/api/v1/updates/check?version=1.0.0',
      expect.any(Object)
    );
  });
});
