import { useEffect, useRef, useState } from 'react';
import Hls from 'hls.js';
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
  maxDurationSeconds = 30,
}) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const [remainingSeconds, setRemainingSeconds] = useState(maxDurationSeconds);
  const hlsRef = useRef(null);
  const startTimeRef = useRef(0);

  // Sync mute state without re-attaching stream
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.muted = isMuted;
    }
  }, [videoRef, isMuted]);

  useEffect(() => {
    setIsPlaying(false);
    setFailed(false);
    setRemainingSeconds(maxDurationSeconds || 30);

    if (!active || !streamUrl || !videoRef.current) return;

    const video = videoRef.current;
    const parsed = parseStreamUrl(streamUrl);
    if (!parsed?.ok || parsed.kind === 'youtube' || parsed.kind === 'vimeo' || parsed.kind === 'embed') {
      setFailed(true);
      return;
    }

    let cancelled = false;
    video.muted = isMuted;
    startTimeRef.current = 0;

    const trySeekAndPlay = () => {
      if (cancelled) return;
      try {
        if (video.duration && Number.isFinite(video.duration) && video.duration > 45) {
          const offset = Math.min(seekOffsetSeconds, video.duration * 0.08);
          video.currentTime = offset;
          startTimeRef.current = offset;
        } else {
          startTimeRef.current = video.currentTime || 0;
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

    const handleTimeUpdate = () => {
      if (cancelled || !maxDurationSeconds) return;
      const elapsed = Math.max(0, (video.currentTime || 0) - startTimeRef.current);
      const rem = Math.max(0, Math.ceil(maxDurationSeconds - elapsed));
      setRemainingSeconds(rem);
      if (elapsed >= maxDurationSeconds) {
        try {
          video.pause();
        } catch {
          // Ignore pause errors
        }
        setIsPlaying(false);
        setFailed(true); // Fade cleanly back to poster backdrop after 30s
      }
    };

    const handleError = () => {
      if (!cancelled) setFailed(true);
    };

    video.addEventListener('playing', handlePlaying);
    video.addEventListener('timeupdate', handleTimeUpdate);
    video.addEventListener('error', handleError);

    if (parsed.kind === 'hls') {
      if (Hls.isSupported()) {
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
      } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
        video.src = parsed.url;
        video.addEventListener('loadedmetadata', trySeekAndPlay, { once: true });
      } else {
        setFailed(true);
      }
    } else {
      video.src = parsed.url;
      video.addEventListener('loadedmetadata', trySeekAndPlay, { once: true });
    }

    return () => {
      cancelled = true;
      video.removeEventListener('playing', handlePlaying);
      video.removeEventListener('timeupdate', handleTimeUpdate);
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
  }, [videoRef, streamUrl, active, seekOffsetSeconds, preferLowQuality, maxDurationSeconds]);

  return { isPlaying, failed, remainingSeconds };
}
