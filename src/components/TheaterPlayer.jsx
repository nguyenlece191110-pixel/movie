import React, { useEffect, useRef, useState } from 'react';
import Hls from 'hls.js';
import { parseStreamUrl } from '../utils/streamParser';

const SPEEDS = [0.75, 1, 1.25, 1.5, 2];

export default function TheaterPlayer({ item, playlist = [], onSelectItem, onClose }) {
  const videoRef = useRef(null);
  const hlsRef = useRef(null);

  const [playbackRate, setPlaybackRate] = useState(1);
  const [levels, setLevels] = useState([]);
  const [currentLevel, setCurrentLevel] = useState(-1);
  const [status, setStatus] = useState('loading'); // 'loading' | 'ready' | 'error'
  const [errorMessage, setErrorMessage] = useState('');
  const [copied, setCopied] = useState(false);

  const parsed = item ? parseStreamUrl(item.streamUrl || '') : null;

  useEffect(() => {
    if (!item) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [item, onClose]);

  useEffect(() => {
    if (!item || !parsed?.ok) return;

    setStatus('loading');
    setErrorMessage('');
    setLevels([]);
    setCurrentLevel(-1);

    if (parsed.kind === 'youtube' || parsed.kind === 'vimeo' || parsed.kind === 'embed') {
      setStatus('ready');
      return;
    }

    const video = videoRef.current;
    if (!video) return;

    if (hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }

    if (parsed.kind === 'hls') {
      if (Hls.isSupported()) {
        const hls = new Hls({ enableWorker: true });
        hlsRef.current = hls;
        hls.loadSource(parsed.url);
        hls.attachMedia(video);

        hls.on(Hls.Events.MANIFEST_PARSED, (_, data) => {
          setLevels(data.levels || []);
          setStatus('ready');
          video.play().catch(() => {});
        });

        hls.on(Hls.Events.ERROR, (_, data) => {
          if (data.fatal) {
            setStatus('error');
            setErrorMessage(
              'Không thể tải luồng HLS (.m3u8). Kiểm tra lại đường dẫn hoặc CORS từ máy chủ phát.'
            );
          }
        });
      } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
        video.src = parsed.url;
        video.play().catch(() => {});
      } else {
        setStatus('error');
        setErrorMessage('Trình duyệt hiện tại không hỗ trợ phát luồng HLS (.m3u8).');
      }
    } else {
      video.src = parsed.url;
      video.load();
      video.play().catch(() => {});
    }

    return () => {
      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }
    };
  }, [item?.id, item?.streamUrl]);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate]);

  if (!item) return null;

  const isIframe =
    parsed?.kind === 'youtube' || parsed?.kind === 'vimeo' || parsed?.kind === 'embed';

  const handleQualityChange = (levelIndex) => {
    setCurrentLevel(levelIndex);
    if (hlsRef.current) {
      hlsRef.current.currentLevel = levelIndex;
    }
  };

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(item.streamUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard may be restricted in non-HTTPS contexts
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Đang phát: ${item.title}`}
      className="fixed inset-0 z-50 flex flex-col bg-[rgba(6,6,8,0.96)] backdrop-blur-md"
    >
      {/* Top control bar */}
      <div className="flex flex-wrap items-center justify-between gap-[12px] px-[20px] min-[621px]:px-[36px] py-[14px] border-b border-[var(--hairline-soft)] bg-[var(--surface)]">
        <div className="flex items-center gap-[12px] min-w-0">
          <span className="px-[7px] py-[2px] rounded-[3px] bg-[rgba(51,191,174,0.16)] text-[11px] font-bold tracking-[0.06em] uppercase text-[var(--accent)] shrink-0">
            {parsed?.ok ? parsed.label : 'Stream'}
          </span>
          <h2 className="text-[15px] font-semibold text-[var(--text)] m-0 truncate">
            {item.title}
          </h2>
        </div>

        <div className="flex items-center gap-[10px]">
          {!isIframe && (
            <>
              {/* Speed selector */}
              <select
                aria-label="Tốc độ phát"
                value={playbackRate}
                onChange={(e) => setPlaybackRate(Number(e.target.value))}
                className="px-[8px] py-[5px] rounded-[4px] border border-[var(--hairline)] bg-[var(--surface-2)] text-[12px] text-[var(--text)] cursor-pointer tabular-nums"
              >
                {SPEEDS.map((s) => (
                  <option key={s} value={s}>
                    {s}x
                  </option>
                ))}
              </select>

              {/* HLS Quality selector */}
              {levels.length > 1 && (
                <select
                  aria-label="Chất lượng video"
                  value={currentLevel}
                  onChange={(e) => handleQualityChange(Number(e.target.value))}
                  className="px-[8px] py-[5px] rounded-[4px] border border-[var(--hairline)] bg-[var(--surface-2)] text-[12px] text-[var(--text)] cursor-pointer tabular-nums"
                >
                  <option value={-1}>Auto</option>
                  {levels.map((lvl, i) => (
                    <option key={i} value={i}>
                      {lvl.height ? `${lvl.height}p` : `Level ${i + 1}`}
                    </option>
                  ))}
                </select>
              )}
            </>
          )}

          <button
            type="button"
            onClick={handleCopyUrl}
            className="px-[10px] py-[6px] rounded-[4px] border border-[var(--hairline)] bg-transparent text-[12px] text-[var(--text-2)] cursor-pointer transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
          >
            {copied ? 'Đã copy link' : 'Copy link'}
          </button>

          {isIframe && parsed?.url && (
            <a
              href={parsed.url}
              target="_blank"
              rel="noopener noreferrer"
              className="px-[10px] py-[6px] rounded-[4px] border border-[var(--hairline)] bg-transparent text-[12px] text-[var(--text-2)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              Mở tab mới
            </a>
          )}

          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng trình phát"
            className="w-[34px] h-[34px] rounded-[4px] border border-[var(--hairline)] bg-[var(--surface-2)] text-[var(--text)] flex items-center justify-center cursor-pointer transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>

      {/* Main player canvas */}
      <div className="flex-1 flex flex-col lg:flex-row min-h-0">
        <div className="flex-1 relative flex items-center justify-center bg-[#000] p-[12px] min-[621px]:p-[24px] min-h-0">
          {!parsed?.ok || status === 'error' ? (
            <div className="max-w-[460px] text-center p-[24px] rounded-[6px] border border-[var(--hairline)] bg-[var(--surface)]">
              <p className="text-[15px] font-semibold text-[var(--text)] m-0 mb-[8px]">
                Không thể phát đường dẫn này
              </p>
              <p className="text-[13px] text-[var(--text-2)] m-0 mb-[18px] leading-[1.55]">
                {errorMessage || parsed?.error || 'Đường dẫn không khả dụng hoặc bị chặn CORS.'}
              </p>
              {parsed?.url && (
                <a
                  href={parsed.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block px-[14px] py-[8px] rounded-[4px] border border-[var(--accent)] bg-[rgba(51,191,174,0.14)] text-[12.5px] font-semibold text-[var(--accent)]"
                >
                  Thử mở trực tiếp trong tab mới
                </a>
              )}
            </div>
          ) : isIframe ? (
            <iframe
              src={parsed.embedUrl}
              title={item.title}
              allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
              allowFullScreen
              referrerPolicy="no-referrer"
              className="w-full h-full max-w-[1280px] aspect-video rounded-[5px] border border-[var(--hairline-soft)] bg-[#000]"
            />
          ) : (
            <video
              ref={videoRef}
              controls
              playsInline
              onCanPlay={() => setStatus('ready')}
              onError={() => {
                setStatus('error');
                setErrorMessage(
                  'Trình duyệt không thể giải mã hoặc tải video từ link này. Thử định dạng .mp4/.m3u8 khác hoặc kiểm tra CORS.'
                );
              }}
              className="w-full h-full max-w-[1280px] max-h-[78vh] rounded-[5px] bg-[#000] border border-[var(--hairline-soft)]"
            >
              {item.subtitleUrl && (
                <track
                  kind="subtitles"
                  src={item.subtitleUrl}
                  srcLang="vi"
                  label="Phụ đề"
                  default
                />
              )}
            </video>
          )}
        </div>

        {/* Episode / Queue sidebar when playlist has multiple items */}
        {playlist.length > 1 && (
          <aside className="w-full lg:w-[300px] border-t lg:border-t-0 lg:border-l border-[var(--hairline-soft)] bg-[var(--surface)] overflow-y-auto p-[16px]">
            <h3 className="text-[12px] font-bold tracking-[0.12em] uppercase text-[var(--text-3)] m-0 mb-[12px]">
              Danh sách phát ({playlist.length})
            </h3>
            <div className="space-y-[8px]">
              {playlist.map((entry) => {
                const isCurrent = entry.id === item.id;
                return (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => onSelectItem(entry)}
                    className={`w-full text-left px-[12px] py-[10px] rounded-[5px] border cursor-pointer transition-colors duration-200 ${
                      isCurrent
                        ? 'border-[rgba(51,191,174,0.6)] bg-[rgba(51,191,174,0.1)] text-[var(--accent)]'
                        : 'border-[var(--hairline-soft)] bg-[var(--surface-2)] text-[var(--text)] hover:border-[var(--hairline)]'
                    }`}
                  >
                    <div className="text-[13px] font-semibold truncate">{entry.title}</div>
                    <div className="text-[11px] uppercase tracking-[0.06em] text-[var(--text-3)] mt-[2px]">
                      {entry.kind} · {entry.duration}
                    </div>
                  </button>
                );
              })}
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
