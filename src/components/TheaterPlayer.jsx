import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Hls from 'hls.js';
import { parseStreamUrl } from '../utils/streamParser';
import { clampSeekTime, formatTime } from '../utils/playerTime';

const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 2];
const PROGRESS_KEY = 'kinolink.playbackProgress.v1';
const MASK_BANNER_KEY = 'lumiflix.maskBannerMode.v1';
const MASK_MODES = ['auto', 'top', 'bottom', 'both', 'off'];
const MASK_LABELS = {
  auto: 'Che banner QC: Tự động',
  top: 'Che banner QC: Luôn che trên',
  bottom: 'Che banner QC: Luôn che dưới',
  both: 'Che banner QC: Cả trên & dưới',
  off: 'Che banner QC: Tắt',
};

function detectTopBannerText(video, canvas) {
  const vw = video.videoWidth;
  const vh = video.videoHeight;
  if (!vw || !vh || video.readyState < 2) return false;
  const cw = 180;
  const ch = 36;
  if (canvas.width !== cw) canvas.width = cw;
  if (canvas.height !== ch) canvas.height = ch;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return false;

  // Sample top 22% band where 2-line sponsor text appears
  ctx.drawImage(video, 0, 0, vw, Math.round(vh * 0.22), 0, 0, cw, ch);
  const { data } = ctx.getImageData(0, 0, cw, ch);

  const xStart = Math.floor(cw * 0.06);
  const xEnd = Math.floor(cw * 0.94);
  let textLikeRows = 0;
  let strongRowFound = false;

  for (let y = 3; y < ch - 2; y += 2) {
    let transitions = 0;
    let brightPixels = 0;
    let darkPixels = 0;
    let prevLum = 0;
    for (let x = xStart; x < xEnd; x++) {
      const idx = (y * cw + x) * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const lum = r * 0.299 + g * 0.587 + b * 0.114;
      if (lum > 185) brightPixels++;
      else if (lum < 75) darkPixels++;
      if (x > xStart && Math.abs(lum - prevLum) >= 58) {
        transitions++;
      }
      prevLum = lum;
    }
    const span = xEnd - xStart;
    const hasContrastMix = brightPixels >= 6 && darkPixels >= span * 0.15;
    if (hasContrastMix && transitions >= 14) {
      textLikeRows++;
      if (transitions >= 22) strongRowFound = true;
    }
  }

  return strongRowFound || textLikeRows >= 3;
}

function readProgress(url) {
  try {
    const raw = window.localStorage.getItem(PROGRESS_KEY);
    if (!raw) return 0;
    const map = JSON.parse(raw);
    return Number(map[url]) || 0;
  } catch {
    return 0;
  }
}

function saveProgress(url, time, duration) {
  if (!url || !Number.isFinite(time) || !Number.isFinite(duration) || duration <= 0) return;
  try {
    const raw = window.localStorage.getItem(PROGRESS_KEY);
    const map = raw ? JSON.parse(raw) : {};
    if (time < 5 || time / duration > 0.96) {
      delete map[url];
    } else {
      map[url] = Math.floor(time);
    }
    window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors
  }
}

export default function TheaterPlayer({
  item,
  playlist = [],
  onSelectItem,
  onClose,
  onProgressUpdate,
  maxQualityHeight = null,
  planName = 'Free',
}) {
  const onProgressUpdateRef = useRef(onProgressUpdate);
  onProgressUpdateRef.current = onProgressUpdate;
  const lastReportedRef = useRef(0);
  const containerRef = useRef(null);
  const videoRef = useRef(null);
  const hlsRef = useRef(null);
  const seekBarRef = useRef(null);
  const hideTimerRef = useRef(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [bufferedEnd, setBufferedEnd] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);

  const [levels, setLevels] = useState([]);
  const [selectedLevel, setSelectedLevel] = useState(-1); // -1 = Auto
  const [activeAutoHeight, setActiveAutoHeight] = useState(null);

  const [status, setStatus] = useState('loading'); // 'loading' | 'ready' | 'error'
  const [errorMessage, setErrorMessage] = useState('');
  const [hudVisible, setHudVisible] = useState(true);
  const [openMenu, setOpenMenu] = useState(null); // null | 'quality' | 'speed' | 'episodes'
  const [skipBadge, setSkipBadge] = useState(null); // null | { dir: 'back' | 'fwd', key: number }
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [trailerEnded, setTrailerEnded] = useState(false);
  const [introSkipped, setIntroSkipped] = useState(false);
  const [maskMode, setMaskMode] = useState(() => {
    try {
      const saved = window.localStorage.getItem(MASK_BANNER_KEY);
      return MASK_MODES.includes(saved) ? saved : 'auto';
    } catch {
      return 'auto';
    }
  });
  const [autoBannerActive, setAutoBannerActive] = useState(false);

  const cycleMaskMode = () => {
    setMaskMode((curr) => {
      const next = MASK_MODES[(MASK_MODES.indexOf(curr) + 1) % MASK_MODES.length];
      try {
        window.localStorage.setItem(MASK_BANNER_KEY, next);
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const trailerCap = item?.maxDurationSeconds || (item?.isTrailer ? 30 : 0);

  // Seek bar hover preview state
  const [hoverTime, setHoverTime] = useState(null);
  const [hoverPct, setHoverPct] = useState(0);

  const parsed = item ? parseStreamUrl(item.streamUrl || '') : null;
  const isIframe =
    parsed?.kind === 'youtube' || parsed?.kind === 'vimeo' || parsed?.kind === 'embed';

  const introStartSeconds = Number(item?.introStartSeconds) || 3;
  const introEndSeconds = Number(item?.introEndSeconds) || 85;
  const showSkipIntro =
    !isIframe &&
    !item?.isTrailer &&
    !trailerCap &&
    !introSkipped &&
    status === 'ready' &&
    duration >= Math.max(180, introEndSeconds + 30) &&
    currentTime >= introStartSeconds &&
    currentTime < introEndSeconds;

  useEffect(() => {
    setIntroSkipped(false);
  }, [item?.id, item?.streamUrl]);

  const effectiveTopMask = maskMode === 'top' || maskMode === 'both' || (maskMode === 'auto' && autoBannerActive);
  const effectiveBottomMask = maskMode === 'bottom' || maskMode === 'both';

  // Auto-detect burned-in sponsor banner text in top 18% of video frame
  useEffect(() => {
    if (maskMode !== 'auto' || isIframe || status !== 'ready') {
      setAutoBannerActive(false);
      return;
    }
    const canvas = document.createElement('canvas');
    let misses = 0;
    let tainted = false;

    const runCheck = () => {
      const video = videoRef.current;
      if (!video || video.paused || tainted) return;
      try {
        const detected = detectTopBannerText(video, canvas);
        if (detected) {
          misses = 0;
          setAutoBannerActive(true);
        } else {
          misses++;
          if (misses >= 2) setAutoBannerActive(false);
        }
      } catch {
        // Canvas tainted by non-CORS source; stop polling cleanly
        tainted = true;
      }
    };

    runCheck();
    const timer = window.setInterval(runCheck, 140);
    const videoEl = videoRef.current;
    videoEl?.addEventListener('seeked', runCheck);
    videoEl?.addEventListener('playing', runCheck);

    return () => {
      window.clearInterval(timer);
      videoEl?.removeEventListener('seeked', runCheck);
      videoEl?.removeEventListener('playing', runCheck);
    };
  }, [maskMode, isIframe, status, item?.id, item?.streamUrl]);

  const handleSkipIntro = (e) => {
    e?.stopPropagation?.();
    const video = videoRef.current;
    if (!video) return;
    const target = clampSeekTime(introEndSeconds, duration || introEndSeconds);
    video.currentTime = target;
    setCurrentTime(target);
    setIntroSkipped(true);
    if (video.paused) {
      video.play().catch(() => {});
    }
  };

  const currentIndex = useMemo(
    () => playlist.findIndex((p) => p.id === item?.id),
    [playlist, item?.id]
  );
  const nextEpisode =
    currentIndex >= 0 && currentIndex < playlist.length - 1
      ? playlist[currentIndex + 1]
      : null;

  const bumpHud = useCallback(() => {
    setHudVisible(true);
    window.clearTimeout(hideTimerRef.current);
    hideTimerRef.current = window.setTimeout(() => {
      if (videoRef.current && !videoRef.current.paused && !openMenu) {
        setHudVisible(false);
      }
    }, 2800);
  }, [openMenu]);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  // Load video / HLS source
  useEffect(() => {
    if (!item || !parsed?.ok) return;

    setStatus('loading');
    setErrorMessage('');
    setLevels([]);
    setSelectedLevel(-1);
    setActiveAutoHeight(null);
    setCurrentTime(0);
    setDuration(0);
    setBufferedEnd(0);
    setOpenMenu(null);
    setHudVisible(true);
    setTrailerEnded(false);

    if (isIframe) {
      setStatus('ready');
      return;
    }

    const video = videoRef.current;
    if (!video) return;

    if (hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }

    const resumeAt = trailerCap > 0 ? 0 : readProgress(parsed.url);

    if (parsed.kind === 'hls') {
      if (Hls.isSupported()) {
        const hls = new Hls({ enableWorker: true });
        hlsRef.current = hls;
        hls.loadSource(parsed.url);
        hls.attachMedia(video);

        hls.on(Hls.Events.MANIFEST_PARSED, (_, data) => {
          const parsedLevels = data.levels || [];
          setLevels(parsedLevels);
          if (maxQualityHeight && parsedLevels.length > 0) {
            let capIdx = -1;
            parsedLevels.forEach((lvl, idx) => {
              if ((lvl.height || 0) <= maxQualityHeight) {
                if (capIdx === -1 || (lvl.height || 0) >= (parsedLevels[capIdx]?.height || 0)) {
                  capIdx = idx;
                }
              }
            });
            if (capIdx === -1) {
              // Fallback to lowest available level if stream has no <=720p variant
              capIdx = parsedLevels.reduce(
                (minIdx, lvl, idx) =>
                  (lvl.height || Infinity) < (parsedLevels[minIdx]?.height || Infinity) ? idx : minIdx,
                0
              );
            }
            hls.autoLevelCapping = capIdx;
            hls.currentLevel = -1;
            setSelectedLevel(-1);
          }
          setStatus('ready');
          if (resumeAt > 5) {
            video.currentTime = resumeAt;
          }
          video.play().catch(() => {});
        });

        hls.on(Hls.Events.LEVEL_SWITCHED, (_, data) => {
          const lvl = hls.levels?.[data.level];
          if (lvl?.height) {
            setActiveAutoHeight(lvl.height);
          }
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
        if (resumeAt > 5) video.currentTime = resumeAt;
        video.play().catch(() => {});
      } else {
        setStatus('error');
        setErrorMessage('Trình duyệt hiện tại không hỗ trợ phát luồng HLS (.m3u8).');
      }
    } else {
      video.src = parsed.url;
      video.load();
      if (resumeAt > 5) video.currentTime = resumeAt;
      video.play().catch(() => {});
    }

    const flushProgress = () => {
      if (video && parsed?.url) {
        saveProgress(parsed.url, video.currentTime, video.duration);
        if (video.currentTime > 1) {
          onProgressUpdateRef.current?.({
            item,
            currentTime: video.currentTime,
            duration: video.duration,
          });
        }
      }
    };

    const onVisibility = () => {
      if (document.hidden) flushProgress();
    };

    video.addEventListener('pause', flushProgress);
    window.addEventListener('pagehide', flushProgress);
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      video.removeEventListener('pause', flushProgress);
      window.removeEventListener('pagehide', flushProgress);
      document.removeEventListener('visibilitychange', onVisibility);
      flushProgress();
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

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.volume = volume;
      videoRef.current.muted = isMuted;
    }
  }, [volume, isMuted]);

  const togglePlay = useCallback(() => {
    const video = videoRef.current;
    if (!video || isIframe) return;
    if (video.paused) {
      video.play().catch(() => {});
    } else {
      video.pause();
    }
    bumpHud();
  }, [isIframe, bumpHud]);

  const skipBy = useCallback(
    (delta) => {
      const video = videoRef.current;
      if (!video || isIframe) return;
      const target = clampSeekTime(video.currentTime + delta, video.duration || duration);
      video.currentTime = target;
      setCurrentTime(target);
      setSkipBadge({ dir: delta < 0 ? 'back' : 'fwd', key: Date.now() });
      window.setTimeout(() => setSkipBadge(null), 650);
      bumpHud();
    },
    [duration, isIframe, bumpHud]
  );

  const toggleFullscreen = useCallback(async () => {
    const el = containerRef.current;
    if (!el) return;
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await el.requestFullscreen();
      }
    } catch {
      // Ignore fullscreen permission error
    }
  }, []);

  const togglePiP = async () => {
    const video = videoRef.current;
    if (!video || !document.pictureInPictureEnabled) return;
    try {
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
      } else {
        await video.requestPictureInPicture();
      }
    } catch {
      // Ignore PiP error
    }
  };

  // Netflix keyboard shortcuts
  useEffect(() => {
    if (!item) return;
    const onKeyDown = (e) => {
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (e.key === 'Escape') {
        if (openMenu) {
          setOpenMenu(null);
        } else if (document.fullscreenElement) {
          document.exitFullscreen().catch(() => {});
        } else {
          onClose();
        }
        return;
      }

      if (isIframe) return;

      if (e.key === ' ' || e.key.toLowerCase() === 'k') {
        e.preventDefault();
        togglePlay();
      } else if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'j') {
        e.preventDefault();
        skipBy(-10);
      } else if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'l') {
        e.preventDefault();
        skipBy(10);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setIsMuted(false);
        setVolume((v) => Math.min(1, Number((v + 0.1).toFixed(2))));
        bumpHud();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setVolume((v) => Math.max(0, Number((v - 0.1).toFixed(2))));
        bumpHud();
      } else if (e.key.toLowerCase() === 'm') {
        e.preventDefault();
        setIsMuted((m) => !m);
        bumpHud();
      } else if (e.key.toLowerCase() === 'f') {
        e.preventDefault();
        toggleFullscreen();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [item, isIframe, openMenu, onClose, togglePlay, skipBy, toggleFullscreen, bumpHud]);

  if (!item) return null;

  const handleSeekFromPointer = (clientX) => {
    const bar = seekBarRef.current;
    const video = videoRef.current;
    if (!bar || !video || !duration) return;
    const rect = bar.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const target = ratio * duration;
    video.currentTime = target;
    setCurrentTime(target);
  };

  const handleSeekBarMove = (e) => {
    const bar = seekBarRef.current;
    if (!bar || !duration) return;
    const rect = bar.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    setHoverPct(ratio * 100);
    setHoverTime(ratio * duration);
  };

  const handleQualitySelect = (levelIdx) => {
    if (levelIdx !== -1 && maxQualityHeight && (levels[levelIdx]?.height || 0) > maxQualityHeight) {
      return;
    }
    setSelectedLevel(levelIdx);
    if (hlsRef.current) {
      hlsRef.current.currentLevel = levelIdx;
    }
    setOpenMenu(null);
  };

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(item.streamUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard may be restricted
    }
  };

  const playedPct = duration > 0 ? (currentTime / duration) * 100 : 0;
  const bufferedPct = duration > 0 ? (bufferedEnd / duration) * 100 : 0;

  const cappedAutoHeight =
    maxQualityHeight && activeAutoHeight
      ? Math.min(activeAutoHeight, maxQualityHeight)
      : activeAutoHeight;

  const activeQualityLabel =
    selectedLevel === -1
      ? cappedAutoHeight
        ? `Auto (${cappedAutoHeight}p)`
        : 'Auto'
      : levels[selectedLevel]?.height
        ? `${levels[selectedLevel].height}p`
        : `Mức ${selectedLevel + 1}`;

  return (
    <div
      ref={containerRef}
      role="dialog"
      aria-modal="true"
      aria-label={`Đang phát: ${item.title}`}
      onMouseMove={bumpHud}
      onClick={() => {
        if (openMenu) setOpenMenu(null);
      }}
      className="fixed inset-0 z-50 bg-[#000] select-none overflow-hidden flex flex-col"
    >
      {/* Top Overlay Header (auto-hides with HUD) */}
      <div
        className={`absolute top-0 left-0 right-0 z-30 flex items-center justify-between gap-[16px] px-[20px] min-[621px]:px-[36px] pt-[20px] pb-[44px] transition-opacity duration-300 ${
          hudVisible || isIframe ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        style={{
          background: 'linear-gradient(180deg, rgba(0,0,0,0.84) 0%, rgba(0,0,0,0.38) 55%, rgba(0,0,0,0) 100%)',
        }}
      >
        <div className="flex items-center gap-[14px] min-w-0">
          <button
            type="button"
            onClick={onClose}
            aria-label="Quay lại"
            title="Quay lại (Esc)"
            className="w-[42px] h-[42px] rounded-full bg-transparent border-0 text-white/95 flex items-center justify-center cursor-pointer transition-all duration-150 hover:text-white hover:scale-110 active:scale-95 shrink-0"
          >
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M19 12H5" />
              <path d="m12 19-7-7 7-7" />
            </svg>
          </button>
          <h2
            title={parsed?.ok ? parsed.label : undefined}
            className="text-[17px] min-[621px]:text-[20px] font-semibold tracking-[-0.01em] text-white/95 m-0 truncate drop-shadow-[0_2px_10px_rgba(0,0,0,0.75)]"
          >
            {item.title}
          </h2>
        </div>

        <div className="flex items-center gap-[6px] min-[621px]:gap-[10px] shrink-0">
          <button
            type="button"
            onClick={handleCopyUrl}
            aria-label={copied ? 'Đã sao chép liên kết' : 'Sao chép liên kết'}
            title={copied ? 'Đã copy link' : 'Copy link'}
            className="w-[40px] h-[40px] rounded-full bg-transparent border-0 text-white/90 flex items-center justify-center cursor-pointer transition-all duration-150 hover:text-white hover:scale-110 active:scale-95"
          >
            {copied ? (
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M20 6 9 17l-5-5" />
              </svg>
            ) : (
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
              </svg>
            )}
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng trình phát"
            title="Đóng (Esc)"
            className="w-[40px] h-[40px] rounded-full bg-transparent border-0 text-white/90 flex items-center justify-center cursor-pointer transition-all duration-150 hover:text-white hover:scale-110 active:scale-95"
          >
            <svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>

      {/* Main Video Canvas */}
      <div className="relative flex-1 flex items-center justify-center bg-[#000] min-h-0">
        {!parsed?.ok || status === 'error' ? (
          <div className="relative z-20 max-w-[460px] text-center p-[24px] rounded-[6px] border border-[var(--hairline)] bg-[var(--surface)] mx-[16px]">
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
            className="w-full h-full pt-[68px] border-0 bg-[#000]"
          />
        ) : (
          <>
            <video
              ref={videoRef}
              crossOrigin="anonymous"
              playsInline
              onClick={togglePlay}
              onDoubleClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const isLeft = e.clientX - rect.left < rect.width / 2;
                skipBy(isLeft ? -10 : 10);
              }}
              onPlay={() => {
                setIsPlaying(true);
                bumpHud();
              }}
              onPause={() => {
                setIsPlaying(false);
                setHudVisible(true);
              }}
              onTimeUpdate={(e) => {
                const v = e.currentTarget;
                const t = v.currentTime || 0;
                if (trailerCap > 0 && t >= trailerCap) {
                  v.pause();
                  v.currentTime = trailerCap;
                  setCurrentTime(trailerCap);
                  setTrailerEnded(true);
                  setHudVisible(true);
                  return;
                }
                setCurrentTime(t);
                if (v.buffered && v.buffered.length > 0) {
                  setBufferedEnd(v.buffered.end(v.buffered.length - 1));
                }
                const now = Date.now();
                if (now - lastReportedRef.current > 4000 && v.currentTime > 1 && v.duration > 0) {
                  lastReportedRef.current = now;
                  onProgressUpdateRef.current?.({
                    item,
                    currentTime: v.currentTime,
                    duration: v.duration,
                  });
                }
              }}
              onLoadedMetadata={(e) => {
                const rawDur = e.currentTarget.duration || 0;
                setDuration(trailerCap > 0 ? Math.min(rawDur, trailerCap) : rawDur);
                setStatus('ready');
              }}
              onCanPlay={() => setStatus('ready')}
              onEnded={() => {
                if (parsed?.url) saveProgress(parsed.url, 0, duration);
                if (nextEpisode) onSelectItem(nextEpisode);
              }}
              onError={() => {
                setStatus('error');
                setErrorMessage(
                  'Trình duyệt không thể giải mã hoặc tải video từ link này. Thử server khác hoặc kiểm tra CORS.'
                );
              }}
              className="w-full h-full object-contain cursor-pointer"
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

            {/* 30s Trailer Ended Overlay */}
            {trailerEnded && (
              <div className="absolute inset-0 z-25 flex items-center justify-center bg-[rgba(6,6,8,0.78)] backdrop-blur-md">
                <div className="text-center p-[28px] rounded-[8px] border border-white/15 bg-[rgba(16,16,20,0.88)] max-w-[380px] mx-[16px]">
                  <p className="text-[11px] font-bold tracking-[0.16em] uppercase text-[#e50914] m-0 mb-[6px]">
                    Hết 30 giây xem trước
                  </p>
                  <h3 className="text-[18px] font-bold text-white m-0 mb-[16px]">
                    {item.title}
                  </h3>
                  <div className="flex items-center justify-center gap-[10px]">
                    <button
                      type="button"
                      onClick={() => {
                        const v = videoRef.current;
                        if (v) {
                          v.currentTime = 0;
                          v.play().catch(() => {});
                        }
                        setTrailerEnded(false);
                      }}
                      className="liquid-glass-btn px-[16px] py-[9px] rounded-full text-[13px] font-semibold text-white cursor-pointer"
                    >
                      Xem lại 30s
                    </button>
                    <button
                      type="button"
                      onClick={onClose}
                      className="px-[18px] py-[9px] rounded-full bg-[#e50914] border-0 text-[13px] font-bold text-white cursor-pointer hover:bg-[#c11119]"
                    >
                      Đóng
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Loading spinner */}
            {status === 'loading' && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <div className="w-[46px] h-[46px] rounded-full border-2 border-[rgba(243,242,240,0.2)] border-t-[var(--accent)] animate-spin" />
              </div>
            )}

            {/* Netflix double-tap / skip ±10s ripple badge */}
            {skipBadge && (
              <div
                key={skipBadge.key}
                className={`pointer-events-none absolute top-1/2 -translate-y-1/2 px-[18px] py-[12px] rounded-full bg-[rgba(6,6,8,0.72)] border border-[var(--hairline)] text-[14px] font-bold text-[var(--text)] ${
                  skipBadge.dir === 'back' ? 'left-[14%]' : 'right-[14%]'
                }`}
              >
                {skipBadge.dir === 'back' ? '↺ -10 giây' : '+10 giây ↻'}
              </div>
            )}
          </>
        )}
      </div>

      {/* Netflix-style Bottom Controls HUD (for HTML5 / HLS video) */}
      {/* Full-coverage pure Gaussian blur mask (no solid black bar) */}
      {!isIframe && effectiveTopMask && (
        <div
          aria-hidden="true"
          style={{
            background: 'rgba(0, 0, 0, 0.12)',
            backdropFilter: 'blur(26px) saturate(1.15)',
            WebkitBackdropFilter: 'blur(26px) saturate(1.15)',
            maskImage: 'linear-gradient(180deg, #000 0%, #000 84%, transparent 100%)',
            WebkitMaskImage: 'linear-gradient(180deg, #000 0%, #000 84%, transparent 100%)',
          }}
          className="pointer-events-none absolute inset-x-0 top-0 h-[22.5%] z-[8] transition-opacity duration-100"
        />
      )}
      {!isIframe && effectiveBottomMask && (
        <div
          aria-hidden="true"
          style={{
            background: 'rgba(0, 0, 0, 0.12)',
            backdropFilter: 'blur(26px) saturate(1.15)',
            WebkitBackdropFilter: 'blur(26px) saturate(1.15)',
            maskImage: 'linear-gradient(0deg, #000 0%, #000 84%, transparent 100%)',
            WebkitMaskImage: 'linear-gradient(0deg, #000 0%, #000 84%, transparent 100%)',
          }}
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[22.5%] z-[8] transition-opacity duration-100"
        />
      )}

      {/* Netflix-style floating "Bỏ qua giới thiệu" button */}
      {showSkipIntro && (
        <button
          type="button"
          onClick={handleSkipIntro}
          aria-label="Bỏ qua phần giới thiệu"
          className="absolute right-[18px] min-[621px]:right-[36px] bottom-[106px] min-[621px]:bottom-[118px] z-40 inline-flex items-center gap-[8px] px-[20px] py-[10px] rounded-[6px] border border-white/80 bg-white/92 hover:bg-white text-[#111] text-[14px] min-[621px]:text-[15px] font-bold tracking-[0.01em] cursor-pointer shadow-[0_10px_28px_rgba(0,0,0,0.65)] transition-all duration-150 hover:scale-[1.03] active:scale-[0.98]"
        >
          <span>Bỏ qua giới thiệu</span>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M5 4l10 8-10 8V4zm12 0h2v16h-2V4z" />
          </svg>
        </button>
      )}

      {!isIframe && status !== 'error' && (
        <div
          onClick={(e) => e.stopPropagation()}
          className={`absolute bottom-0 left-0 right-0 z-30 px-[16px] min-[621px]:px-[36px] pb-[18px] pt-[48px] transition-opacity duration-300 ${
            hudVisible ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
          style={{
            background: 'linear-gradient(0deg, rgba(6,6,8,0.92) 0%, rgba(6,6,8,0.52) 55%, rgba(6,6,8,0) 100%)',
          }}
        >
          {/* Interactive Seek / Scrub Timeline */}
          <div className="relative mb-[14px]">
            {hoverTime !== null && (
              <div
                style={{ left: `${hoverPct}%` }}
                className="pointer-events-none absolute -top-[34px] -translate-x-1/2 px-[8px] py-[3px] rounded-[4px] bg-[var(--surface)] border border-[var(--hairline)] text-[11.5px] font-semibold text-[var(--text)] tabular-nums shadow-lg"
              >
                {formatTime(hoverTime)}
              </div>
            )}

            <div
              ref={seekBarRef}
              role="slider"
              aria-label="Thanh tua thời gian phim"
              aria-valuemin={0}
              aria-valuemax={Math.floor(duration)}
              aria-valuenow={Math.floor(currentTime)}
              tabIndex={0}
              onMouseMove={handleSeekBarMove}
              onMouseLeave={() => setHoverTime(null)}
              onMouseDown={(e) => {
                handleSeekFromPointer(e.clientX);
                const onMove = (moveEvent) => handleSeekFromPointer(moveEvent.clientX);
                const onUp = () => {
                  window.removeEventListener('mousemove', onMove);
                  window.removeEventListener('mouseup', onUp);
                };
                window.addEventListener('mousemove', onMove);
                window.addEventListener('mouseup', onUp);
              }}
              className="group relative h-[18px] flex items-center cursor-pointer"
            >
              <div className="w-full h-[4px] group-hover:h-[6px] rounded-full bg-[rgba(243,242,240,0.22)] relative overflow-hidden transition-all duration-150">
                {/* Buffered */}
                <div
                  style={{ width: `${Math.min(100, bufferedPct)}%` }}
                  className="absolute inset-y-0 left-0 bg-[rgba(243,242,240,0.34)]"
                />
                {/* Played */}
                <div
                  style={{ width: `${Math.min(100, playedPct)}%` }}
                  className="absolute inset-y-0 left-0 bg-[var(--accent)]"
                />
              </div>
              {/* Thumb */}
              <div
                style={{ left: `${Math.min(100, playedPct)}%` }}
                className="absolute -translate-x-1/2 w-[13px] h-[13px] rounded-full bg-[var(--accent)] shadow-[0_0_12px_rgba(51,191,174,0.8)] scale-0 group-hover:scale-100 transition-transform duration-150"
              />
            </div>
          </div>

          {/* Control Buttons Row */}
          <div className="flex items-center justify-between gap-[12px]">
            {/* Left controls: Play/Pause, -10s, +10s, Volume, Time */}
            <div className="flex items-center gap-[4px] min-[621px]:gap-[12px]">
              <button
                type="button"
                onClick={togglePlay}
                aria-label={isPlaying ? 'Tạm dừng' : 'Phát'}
                title={isPlaying ? 'Tạm dừng (Space)' : 'Phát (Space)'}
                className="w-[42px] h-[42px] rounded-full bg-transparent border-0 text-white/95 flex items-center justify-center cursor-pointer hover:text-white hover:scale-110 active:scale-95 transition-all duration-150"
              >
                {isPlaying ? (
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <rect x="6" y="4" width="4" height="16" rx="1" />
                    <rect x="14" y="4" width="4" height="16" rx="1" />
                  </svg>
                ) : (
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M6.5 4.2 19.5 12l-13 7.8z" />
                  </svg>
                )}
              </button>

              <button
                type="button"
                onClick={() => skipBy(-10)}
                aria-label="Tua lùi 10 giây"
                title="Tua lùi 10 giây (J / ←)"
                className="w-[42px] h-[42px] rounded-full bg-transparent border-0 text-white/95 flex items-center justify-center cursor-pointer hover:text-white hover:scale-110 active:scale-95 transition-all duration-150"
              >
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
                  <path d="M3 3v5h5" />
                  <text
                    x="12"
                    y="15.3"
                    textAnchor="middle"
                    fill="currentColor"
                    stroke="none"
                    fontSize="8.2"
                    fontWeight="700"
                    fontFamily="system-ui, -apple-system, sans-serif"
                  >
                    10
                  </text>
                </svg>
              </button>

              <button
                type="button"
                onClick={() => skipBy(10)}
                aria-label="Tua tới 10 giây"
                title="Tua tới 10 giây (L / →)"
                className="w-[42px] h-[42px] rounded-full bg-transparent border-0 text-white/95 flex items-center justify-center cursor-pointer hover:text-white hover:scale-110 active:scale-95 transition-all duration-150"
              >
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M21 12a9 9 0 1 1-3-6.7L21 8" />
                  <path d="M21 3v5h-5" />
                  <text
                    x="12"
                    y="15.3"
                    textAnchor="middle"
                    fill="currentColor"
                    stroke="none"
                    fontSize="8.2"
                    fontWeight="700"
                    fontFamily="system-ui, -apple-system, sans-serif"
                  >
                    10
                  </text>
                </svg>
              </button>

              {/* Volume */}
              <div className="hidden sm:flex items-center gap-[8px] group/vol">
                <button
                  type="button"
                  onClick={() => setIsMuted((m) => !m)}
                  aria-label={isMuted || volume === 0 ? 'Bật tiếng' : 'Tắt tiếng'}
                  title={isMuted || volume === 0 ? 'Bật tiếng (M)' : 'Tắt tiếng (M)'}
                  className="w-[40px] h-[40px] rounded-full bg-transparent border-0 text-white/95 flex items-center justify-center cursor-pointer hover:text-white hover:scale-110 active:scale-95 transition-all duration-150"
                >
                  {isMuted || volume === 0 ? (
                    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M11 5L6 9H2v6h4l5 4V5z" />
                      <path d="M22 9l-6 6M16 9l6 6" />
                    </svg>
                  ) : volume < 0.5 ? (
                    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M11 5L6 9H2v6h4l5 4V5z" />
                      <path d="M15.5 8.5a5 5 0 0 1 0 7" />
                    </svg>
                  ) : (
                    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M11 5L6 9H2v6h4l5 4V5z" />
                      <path d="M15.5 8.5a5 5 0 0 1 0 7" />
                      <path d="M19 5a9 9 0 0 1 0 14" />
                    </svg>
                  )}
                </button>
                <div className="relative flex items-center w-[76px] h-[20px]">
                  <div className="w-full h-[3px] group-hover/vol:h-[4px] rounded-full bg-white/30 overflow-hidden transition-all duration-150 pointer-events-none">
                    <div
                      style={{ width: `${(isMuted ? 0 : volume) * 100}%` }}
                      className="h-full bg-white rounded-full"
                    />
                  </div>
                  <div
                    style={{ left: `${(isMuted ? 0 : volume) * 100}%` }}
                    className="absolute -translate-x-1/2 w-[11px] h-[11px] rounded-full bg-white shadow pointer-events-none opacity-0 group-hover/vol:opacity-100 transition-opacity duration-150"
                  />
                  <input
                    type="range"
                    aria-label="Âm lượng"
                    min={0}
                    max={1}
                    step={0.05}
                    value={isMuted ? 0 : volume}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setVolume(val);
                      setIsMuted(val === 0);
                    }}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                </div>
              </div>

              {/* Elapsed / Duration */}
              <span className="ml-[4px] text-[13px] font-medium text-white/90 tabular-nums select-none">
                {formatTime(currentTime)} <span className="text-white/45">/</span> {formatTime(duration)}
              </span>
            </div>

            {/* Right controls: Next Ep, Episodes, Speed, Quality, PiP, Fullscreen */}
            <div className="relative flex items-center gap-[2px] min-[621px]:gap-[8px]">
              {nextEpisode && (
                <button
                  type="button"
                  onClick={() => onSelectItem(nextEpisode)}
                  aria-label="Tập tiếp theo"
                  title="Tập tiếp theo"
                  className="hidden md:flex w-[40px] h-[40px] rounded-full bg-transparent border-0 text-white/90 items-center justify-center cursor-pointer hover:text-white hover:scale-110 active:scale-95 transition-all duration-150"
                >
                  <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M5 5.2v13.6L15.2 12 5 5.2zM17 5h2v14h-2V5z" />
                  </svg>
                </button>
              )}

              {playlist.length > 1 && (
                <button
                  type="button"
                  onClick={() => setOpenMenu((m) => (m === 'episodes' ? null : 'episodes'))}
                  aria-label={`Danh sách tập (${playlist.length})`}
                  title={`Danh sách tập (${playlist.length})`}
                  className={`w-[40px] h-[40px] rounded-full bg-transparent border-0 flex items-center justify-center cursor-pointer hover:scale-110 active:scale-95 transition-all duration-150 ${
                    openMenu === 'episodes' ? 'text-white scale-110' : 'text-white/90 hover:text-white'
                  }`}
                >
                  <svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect x="3" y="8" width="14" height="11" rx="2" />
                    <path d="M7 5h12a2 2 0 0 1 2 2v8" />
                  </svg>
                </button>
              )}

              {/* Banner mask toggle (hide hardcoded sponsor text at top/bottom edge) */}
              <button
                type="button"
                onClick={cycleMaskMode}
                aria-label={MASK_LABELS[maskMode]}
                title={MASK_LABELS[maskMode]}
                className={`h-[40px] min-w-[40px] px-[6px] rounded-full bg-transparent border-0 flex items-center justify-center gap-[4px] cursor-pointer hover:scale-110 active:scale-95 transition-all duration-150 ${
                  maskMode !== 'off' ? 'text-[#46d369]' : 'text-white/90 hover:text-white'
                }`}
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect x="3" y="5" width="18" height="14" rx="2" />
                  <path d="M3 14.5h18" />
                  {maskMode !== 'off' && <path d="M7 17h10" />}
                </svg>
                {maskMode !== 'off' && (
                  <span className="hidden md:inline text-[11px] font-semibold whitespace-nowrap">
                    {maskMode === 'auto'
                      ? autoBannerActive
                        ? 'Tự động (Bật)'
                        : 'Tự động'
                      : maskMode === 'bottom'
                        ? 'Dưới'
                        : maskMode === 'top'
                          ? 'Trên'
                          : 'T+D'}
                  </span>
                )}
              </button>

              {/* Speed selector */}
              <button
                type="button"
                onClick={() => setOpenMenu((m) => (m === 'speed' ? null : 'speed'))}
                aria-label="Chọn tốc độ phát"
                title={`Tốc độ phát (${playbackRate}x)`}
                className={`h-[40px] min-w-[40px] px-[6px] rounded-full bg-transparent border-0 flex items-center justify-center gap-[4px] cursor-pointer hover:scale-110 active:scale-95 transition-all duration-150 ${
                  openMenu === 'speed' ? 'text-white scale-110' : 'text-white/90 hover:text-white'
                }`}
              >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M12 14l4-4" />
                  <path d="M3.34 19a10 10 0 1 1 17.32 0" />
                </svg>
                {playbackRate !== 1 && (
                  <span className="text-[12px] font-semibold tabular-nums">{playbackRate}x</span>
                )}
              </button>

              {/* Quality selector */}
              <button
                type="button"
                onClick={() => setOpenMenu((m) => (m === 'quality' ? null : 'quality'))}
                aria-label="Chọn chất lượng phim"
                title={`Chất lượng: ${levels.length > 0 ? activeQualityLabel : 'HD'}`}
                className={`w-[40px] h-[40px] rounded-full bg-transparent border-0 flex items-center justify-center cursor-pointer hover:scale-110 active:scale-95 transition-all duration-150 ${
                  openMenu === 'quality' ? 'text-white scale-110' : 'text-white/90 hover:text-white'
                }`}
              >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="12" cy="12" r="3" />
                  <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.604.852.997 1.51 1H21a2 2 0 1 1 0 4h-.09c-.658.003-1.25.396-1.51 1z" />
                </svg>
              </button>

              {/* PiP */}
              <button
                type="button"
                onClick={togglePiP}
                aria-label="Hình trong hình"
                title="Thu nhỏ góc màn hình (PiP)"
                className="hidden sm:flex w-[40px] h-[40px] rounded-full bg-transparent border-0 text-white/90 items-center justify-center cursor-pointer hover:text-white hover:scale-110 active:scale-95 transition-all duration-150"
              >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect x="2.5" y="4.5" width="19" height="15" rx="2" />
                  <rect x="12" y="11" width="7" height="5.5" rx="1" fill="currentColor" stroke="none" />
                </svg>
              </button>

              {/* Fullscreen */}
              <button
                type="button"
                onClick={toggleFullscreen}
                aria-label={isFullscreen ? 'Thoát toàn màn hình' : 'Toàn màn hình'}
                title="Toàn màn hình (F)"
                className="w-[40px] h-[40px] rounded-full bg-transparent border-0 text-white/90 flex items-center justify-center cursor-pointer hover:text-white hover:scale-110 active:scale-95 transition-all duration-150"
              >
                {isFullscreen ? (
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3" />
                  </svg>
                ) : (
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
                  </svg>
                )}
              </button>

              {/* Popover: Quality */}
              {openMenu === 'quality' && (
                <div className="absolute right-0 bottom-[52px] w-[240px] rounded-[6px] border border-white/12 bg-[rgba(20,20,20,0.95)] backdrop-blur-md p-[8px] card-shadow z-40">
                  <div className="px-[10px] py-[6px] flex items-center justify-between text-[11px] font-bold tracking-[0.08em] uppercase text-white/50">
                    <span>Chất lượng phim</span>
                    <span className="normal-case tracking-normal text-white/80 font-medium">
                      {levels.length > 0 ? activeQualityLabel : maxQualityHeight ? `${maxQualityHeight}p` : 'HD'}
                    </span>
                  </div>
                  {maxQualityHeight && (
                    <div className="mx-[6px] mb-[6px] px-[8px] py-[5px] rounded-[4px] bg-white/[0.06] border border-white/10 text-[11px] text-white/75 flex items-center justify-between">
                      <span>Gói {planName}</span>
                      <span className="font-semibold text-[#ff7b82]">Tối đa {maxQualityHeight}p</span>
                    </div>
                  )}
                  {levels.length === 0 ? (
                    <div className="px-[10px] py-[8px] text-[12.5px] text-white/75">
                      {maxQualityHeight
                        ? `Giới hạn tối đa ${maxQualityHeight}p (Gói ${planName})`
                        : 'Nguồn phát trực tiếp (1 độ phân giải gốc)'}
                    </div>
                  ) : (
                    <div className="space-y-[2px]">
                      <button
                        type="button"
                        onClick={() => handleQualitySelect(-1)}
                        className={`w-full text-left px-[10px] py-[8px] rounded-[4px] border-0 text-[13px] cursor-pointer flex items-center justify-between transition-colors ${
                          selectedLevel === -1
                            ? 'bg-white/12 text-white font-semibold'
                            : 'bg-transparent text-white/80 hover:bg-white/8 hover:text-white'
                        }`}
                      >
                        <span>Tự động (Auto)</span>
                        {activeAutoHeight && (
                          <span className="text-[11px] text-white/55">
                            {maxQualityHeight && activeAutoHeight > maxQualityHeight
                              ? `${maxQualityHeight}p`
                              : `${activeAutoHeight}p`}
                          </span>
                        )}
                      </button>
                      {[...levels]
                        .map((lvl, idx) => ({ lvl, idx }))
                        .sort((a, b) => (b.lvl.height || 0) - (a.lvl.height || 0))
                        .map(({ lvl, idx }) => {
                          const isLocked = Boolean(maxQualityHeight && (lvl.height || 0) > maxQualityHeight);
                          return (
                            <button
                              key={idx}
                              type="button"
                              disabled={isLocked}
                              onClick={() => handleQualitySelect(idx)}
                              title={isLocked ? `Nâng cấp lên gói Pro để xem ${lvl.height}p` : undefined}
                              className={`w-full text-left px-[10px] py-[8px] rounded-[4px] border-0 text-[13px] flex items-center justify-between tabular-nums transition-colors ${
                                isLocked
                                  ? 'bg-transparent text-white/35 cursor-not-allowed'
                                  : selectedLevel === idx
                                    ? 'bg-white/12 text-white font-semibold cursor-pointer'
                                    : 'bg-transparent text-white/80 hover:bg-white/8 hover:text-white cursor-pointer'
                              }`}
                            >
                              <span>{lvl.height ? `${lvl.height}p` : `Level ${idx + 1}`}</span>
                              {isLocked ? (
                                <span className="text-[10px] font-bold px-[5px] py-[1px] rounded-[3px] bg-[#e50914]/25 border border-[#e50914]/40 text-[#ff868c]">
                                  Pro
                                </span>
                              ) : (
                                lvl.height >= 1080 && (
                                  <span className="text-[10px] font-bold px-[5px] py-[1px] rounded-[3px] bg-white/12 text-white">
                                    FHD
                                  </span>
                                )
                              )}
                            </button>
                          );
                        })}
                    </div>
                  )}
                </div>
              )}

              {/* Popover: Speed */}
              {openMenu === 'speed' && (
                <div className="absolute right-[44px] bottom-[52px] w-[160px] rounded-[6px] border border-white/12 bg-[rgba(20,20,20,0.95)] backdrop-blur-md p-[8px] card-shadow z-40">
                  <div className="px-[10px] py-[6px] text-[11px] font-bold tracking-[0.08em] uppercase text-white/50">
                    Tốc độ phát
                  </div>
                  <div className="space-y-[2px]">
                    {SPEEDS.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => {
                          setPlaybackRate(s);
                          setOpenMenu(null);
                        }}
                        className={`w-full text-left px-[10px] py-[8px] rounded-[4px] border-0 text-[13px] cursor-pointer tabular-nums flex items-center justify-between transition-colors ${
                          playbackRate === s
                            ? 'bg-white/12 text-white font-semibold'
                            : 'bg-transparent text-white/80 hover:bg-white/8 hover:text-white'
                        }`}
                      >
                        <span>{s === 1 ? '1x (Chuẩn)' : `${s}x`}</span>
                        {playbackRate === s && (
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M20 6 9 17l-5-5" />
                          </svg>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Popover: Episodes */}
              {openMenu === 'episodes' && playlist.length > 1 && (
                <div className="absolute right-0 bottom-[52px] w-[300px] max-h-[340px] overflow-y-auto rounded-[6px] border border-white/12 bg-[rgba(20,20,20,0.95)] backdrop-blur-md p-[10px] card-shadow z-40">
                  <div className="px-[8px] py-[6px] text-[11px] font-bold tracking-[0.08em] uppercase text-white/50">
                    Danh sách tập ({playlist.length})
                  </div>
                  <div className="space-y-[4px] mt-[4px]">
                    {playlist.map((entry) => {
                      const isCurrent = entry.id === item.id;
                      return (
                        <button
                          key={entry.id}
                          type="button"
                          onClick={() => {
                            onSelectItem(entry);
                            setOpenMenu(null);
                          }}
                          className={`w-full text-left px-[10px] py-[9px] rounded-[4px] border-0 text-[13px] cursor-pointer transition-colors ${
                            isCurrent
                              ? 'bg-white/14 text-white font-semibold'
                              : 'bg-transparent text-white/80 hover:bg-white/8 hover:text-white'
                          }`}
                        >
                          <div className="truncate">{entry.title}</div>
                          <div className="text-[11px] text-white/45">{entry.kind}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
