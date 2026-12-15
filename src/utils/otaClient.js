import { invoke } from '@tauri-apps/api/core';
import { listen } from '@tauri-apps/api/event';

const LOCAL_VERSION_KEY = 'lumiflix.otaVersion.v1';
const LOCAL_ENDPOINT_KEY = 'lumiflix.otaEndpoint.v1';

export function getDefaultOtaEndpoint() {
  try {
    const saved = window.localStorage.getItem(LOCAL_ENDPOINT_KEY);
    if (saved) return saved;
  } catch {
    // ignore storage access issues
  }
  return import.meta.env.VITE_OTA_API_URL || 'https://lumiflix-rust-api.onrender.com';
}

export function isTauriRuntime() {
  return typeof window !== 'undefined' && Boolean(window.__TAURI_INTERNALS__);
}

export function getLocalWebVersion() {
  try {
    return window.localStorage.getItem(LOCAL_VERSION_KEY) || '1.0.0';
  } catch {
    return '1.0.0';
  }
}

export async function getOtaStatus() {
  if (isTauriRuntime()) {
    return invoke('get_ota_status');
  }
  return {
    isTauri: false,
    currentVersion: getLocalWebVersion(),
    appVersion: '1.0.0',
    otaEndpoint: getDefaultOtaEndpoint(),
    hasActiveOta: false,
  };
}

export async function checkForOtaUpdate(endpointOverride) {
  const endpoint = (endpointOverride || getDefaultOtaEndpoint()).trim().replace(/\/+$/, '');
  if (!endpoint) return { updateAvailable: false };

  if (isTauriRuntime()) {
    return invoke('check_for_update', { endpoint });
  }

  const currentVersion = getLocalWebVersion();
  const res = await fetch(
    `${endpoint}/api/v1/updates/check?version=${encodeURIComponent(currentVersion)}`,
    { headers: { Accept: 'application/json' } }
  );
  if (!res.ok) {
    throw new Error(`OTA API HTTP ${res.status}`);
  }
  return res.json();
}

export async function applyOtaUpdate({ bundleUrl, latestVersion, sha256 }) {
  if (isTauriRuntime()) {
    return invoke('apply_ota_update', {
      bundleUrl,
      latestVersion,
      expectedSha256: sha256 || null,
    });
  }
  // Web browser fallback: persist version & hard reload
  try {
    window.localStorage.setItem(LOCAL_VERSION_KEY, latestVersion);
  } catch {
    // ignore
  }
  window.location.reload();
  return latestVersion;
}

export async function listenOtaProgress(onProgress) {
  if (!isTauriRuntime()) {
    return () => {};
  }
  return listen('ota-progress', (event) => {
    if (event?.payload && typeof onProgress === 'function') {
      onProgress(event.payload);
    }
  });
}
