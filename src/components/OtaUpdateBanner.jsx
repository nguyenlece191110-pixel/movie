import React, { useEffect, useState } from 'react';
import {
  applyOtaUpdate,
  checkForOtaUpdate,
  isTauriRuntime,
  listenOtaProgress,
} from '../utils/otaClient';

export default function OtaUpdateBanner() {
  const [updateInfo, setUpdateInfo] = useState(null);
  const [dismissed, setDismissed] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [progress, setProgress] = useState({ percent: 0, message: '' });
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    let retryTimer = null;

    const runCheck = async (allowRetry) => {
      try {
        const res = await checkForOtaUpdate();
        if (active && res?.updateAvailable) {
          setUpdateInfo(res);
        }
      } catch {
        if (active && allowRetry) {
          retryTimer = setTimeout(() => runCheck(false), 3000);
        }
      }
    };

    runCheck(true);

    return () => {
      active = false;
      if (retryTimer) clearTimeout(retryTimer);
    };
  }, []);

  useEffect(() => {
    let unlisten = () => {};
    listenOtaProgress((payload) => {
      setProgress({
        percent: Number(payload.percent) || 0,
        message: payload.message || '',
      });
    }).then((fn) => {
      unlisten = fn;
    });
    return () => unlisten();
  }, []);

  if (!updateInfo?.updateAvailable || dismissed) return null;

  const handleUpdateClick = async () => {
    setError('');
    setUpdating(true);
    setProgress({ percent: 15, message: `Đang kết nối bản v${updateInfo.latestVersion}...` });
    try {
      await applyOtaUpdate({
        bundleUrl: updateInfo.bundleUrl,
        latestVersion: updateInfo.latestVersion,
        sha256: updateInfo.sha256,
      });
    } catch (err) {
      setUpdating(false);
      setError(typeof err === 'string' ? err : err?.message || 'Cập nhật thất bại.');
    }
  };

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-[18px] left-1/2 -translate-x-1/2 z-[90] w-[380px] max-w-[calc(100vw-32px)] rounded-[14px] border border-white/25 bg-[rgba(14,15,20,0.92)] backdrop-blur-2xl p-[14px] shadow-[0_20px_56px_rgba(0,0,0,0.82),inset_0_1px_0_rgba(255,255,255,0.24)] text-white"
    >
      <div className="flex items-start justify-between gap-[10px]">
        <div className="flex items-center gap-[9px]">
          <span className="w-[9px] h-[9px] rounded-full bg-[#e50914] shadow-[0_0_12px_#e50914] animate-pulse shrink-0" />
          <div>
            <div className="text-[13.5px] font-bold tracking-[-0.01em]">
              Cần cập nhật · v{updateInfo.latestVersion}
            </div>
            <div className="text-[11px] text-white/60">
              {isTauriRuntime() ? 'Cập nhật nóng Rust OTA (không cần cài lại)' : 'Phiên bản mới đã sẵn sàng'}
            </div>
          </div>
        </div>
        {!updateInfo.mandatory && !updating && (
          <button
            type="button"
            onClick={() => setDismissed(true)}
            aria-label="Đóng thông báo cập nhật"
            className="w-[24px] h-[24px] rounded-full bg-white/5 hover:bg-white/15 border-0 text-white/60 hover:text-white cursor-pointer flex items-center justify-center text-[13px]"
          >
            ×
          </button>
        )}
      </div>

      {Array.isArray(updateInfo.changelog) && updateInfo.changelog.length > 0 && (
        <ul className="mt-[9px] mb-0 pl-[16px] space-y-[3px] text-[11.5px] text-white/85 leading-[1.45]">
          {updateInfo.changelog.slice(0, 4).map((line, i) => (
            <li key={i}>{line}</li>
          ))}
        </ul>
      )}

      {updating && (
        <div className="mt-[10px] space-y-[5px]">
          <div className="text-[11px] text-white/75">{progress.message}</div>
          <div className="w-full h-[5px] rounded-full bg-white/10 overflow-hidden">
            <div
              style={{ width: `${progress.percent}%` }}
              className="h-full rounded-full bg-[linear-gradient(90deg,#e50914,#ff5a36)] transition-all duration-300"
            />
          </div>
        </div>
      )}

      {error && (
        <div className="mt-[8px] text-[11.5px] text-[#ff7b82]">{error}</div>
      )}

      <div className="mt-[11px] flex items-center gap-[8px]">
        <button
          type="button"
          disabled={updating}
          onClick={handleUpdateClick}
          className="flex-1 py-[8px] px-[12px] rounded-[8px] border-0 bg-[#e50914] hover:bg-[#f40612] disabled:opacity-60 text-[12.5px] font-semibold text-white cursor-pointer transition-colors"
        >
          {updating ? 'Đang cập nhật...' : 'Cập nhật ngay'}
        </button>
      </div>
    </div>
  );
}
