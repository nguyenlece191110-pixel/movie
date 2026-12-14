import { useEffect, useRef, useState } from 'react';
import { parseStreamUrl } from './streamParser';

/**
 * Lazily attaches and auto-plays a muted HLS / direct video preview.
 * Cleans up the Hls instance and <video> element immediately when inactive.
 */
export function useHlsPreview({
  videoRef,
  streamUrl,
  active,
  isMuted = true,
  seekOffsetSeconds = 20,
  preferLowQuality = false,
}) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const hlsRef = useRef(null);

  // Sync mute state without re-attaching stream
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.muted = isMuted;
    }
  }, [videoRef, isMuted]);

  useEffect(() => {
    setIsPlaying(false);
    setFailed(false);

    if (!active || !streamUrl || !videoRef.current) return;

    const video = videoRef.current;
    const parsed = parseStreamUrl(streamUrl);
    const isIframe =
      parsed.kind === 'youtube' || parsed.kind === 'vimeo' || parsed.kind === 'embed';
    if (!parsed?.ok || isIframe) {
      setFailed(true);
      return;
    }

    let cancelled = false;
    video.muted = isMuted;

    const trySeekAndPlay = () => {
      if (cancelled) return;
      try {
        if (video.duration && Number.isFinite(video.duration) && video.duration > 45) {
          video.currentTime = Math.min(seekOffsetSeconds, video.duration * 0.08);
        }
      } catch {
        // Ignore seek errors on live/unbuffered streams
      }
      const p = video.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {
          if (!cancelled) setFailed(true);
        });
      }
    };

    const handlePlaying = () => {
      if (!cancelled) setIsPlaying(true);
    };

    const handleError = () => {
      if (!cancelled) setFailed(true);
    };

    video.addEventListener('playing', handlePlaying);
    video.addEventListener('error', handleError);

    if (parsed.kind === 'hls') {
      if (video.canPlayType('application/vnd.apple.mpegurl')) {
        video.src = parsed.url;
        video.addEventListener('loadedmetadata', trySeekAndPlay, { once: true });
      } else {
        import('hls.js')
          .then(({ default: Hls }) => {
            if (cancelled || !videoRef.current) return;
            if (!Hls.isSupported()) {
              setFailed(true);
              return;
            }
            const hls = new Hls({
              enableWorker: true,
              lowLatencyMode: false,
              maxBufferLength: preferLowQuality ? 10 : 18,
              maxMaxBufferLength: preferLowQuality ? 20 : 36,
            });
            hlsRef.current = hls;
            hls.loadSource(parsed.url);
            hls.attachMedia(video);
            hls.on(Hls.Events.MANIFEST_PARSED, () => {
              if (preferLowQuality && hls.levels?.length > 1) {
                hls.currentLevel = 0;
              }
              trySeekAndPlay();
            });
            hls.on(Hls.Events.ERROR, (_event, data) => {
              if (data?.fatal && !cancelled) {
                setFailed(true);
              }
            });
          })
          .catch(() => {
            if (!cancelled) setFailed(true);
          });
      }
    } else {
      video.src = parsed.url;
      video.addEventListener('loadedmetadata', trySeekAndPlay, { once: true });
    }

    return () => {
      cancelled = true;
      video.removeEventListener('playing', handlePlaying);
      video.removeEventListener('error', handleError);
      if (hlsRef.current) {
        try {
          hlsRef.current.destroy();
        } catch {
          // Ignore destroy errors
        }
        hlsRef.current = null;
      }
      try {
        video.pause();
        video.removeAttribute('src');
        video.load();
      } catch {
        // Ignore cleanup errors
      }
    };
  }, [videoRef, streamUrl, active, seekOffsetSeconds, preferLowQuality]);

  return { isPlaying, failed };
}
