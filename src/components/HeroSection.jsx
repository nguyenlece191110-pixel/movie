import React, { useEffect, useRef, useState } from 'react';
import ArtworkPoster from './ArtworkPoster';
import LumiflixLogo from './LumiflixLogo';
import { BRAND } from '../data/catalog';
import { useHlsPreview } from '../utils/useHlsPreview';

const HERO_PREVIEW_DELAY_MS = 350;

export default function HeroSection({
  show,
  inWatchlist,
  onPlay,
  onToggleWatchlist,
  onSelectMoreEpisodes,
  onPlayTrailer,
  activeRailTab,
}) {
  const heroImg = show.backdropUrl || show.posterUrl || '';
  const streamUrl = show.streamUrl || show.episodes?.[0]?.streamUrl || '';
  const [imgFailed, setImgFailed] = useState(false);
  const [videoActive, setVideoActive] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const videoRef = useRef(null);

  useEffect(() => {
    setImgFailed(false);
  }, [heroImg]);

  // Brief settle before auto-playing hero background trailer preview
  useEffect(() => {
    setVideoActive(false);
    if (!streamUrl) return;
    const timer = setTimeout(() => {
      setVideoActive(true);
    }, HERO_PREVIEW_DELAY_MS);
    return () => clearTimeout(timer);
  }, [show.id, streamUrl]);

  const { isPlaying: isVideoPlaying, failed: videoFailed, remainingSeconds } = useHlsPreview({
    videoRef,
    streamUrl,
    active: videoActive,
    isMuted,
    seekOffsetSeconds: 45,
    preferLowQuality: false,
    maxDurationSeconds: 30,
  });

  return (
    <section
      id="top"
      className="relative min-h-[min(92vh,900px)] flex items-end overflow-hidden"
    >
      {/* Hero media backdrop + auto-playing trailer video */}
      <div className="absolute inset-0 bg-[#0a0a0d]">
        {heroImg && !imgFailed ? (
          <img
            src={heroImg}
            alt={show.seriesName}
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover object-[50%_28%]"
          />
        ) : (
          <ArtworkPoster variant={show.artworkVariant || 'hero-observatory'} isHero />
        )}

        {videoActive && !videoFailed && (
          <video
            ref={videoRef}
            muted={isMuted}
            playsInline
            aria-hidden="true"
            className={`absolute inset-0 w-full h-full object-cover object-[50%_28%] transition-opacity duration-700 ${
              isVideoPlaying ? 'opacity-100' : 'opacity-0'
            }`}
          />
        )}
      </div>

      {/* Dual-directional reference scrim */}
      <div className="hero-scrim absolute inset-0 pointer-events-none" />

      {/* Bottom-right Netflix-style mute/unmute & live trailer badge */}
      {isVideoPlaying && (
        <div className="absolute right-[20px] min-[621px]:right-[56px] bottom-[36px] min-[621px]:bottom-[52px] z-[4] flex items-center gap-[10px]">
          <span className="hidden sm:inline-flex items-center gap-[6px] px-[10px] py-[5px] rounded-full bg-black/55 backdrop-blur-sm border border-white/15 text-[11px] font-semibold tracking-[0.06em] uppercase text-white/90 tabular-nums">
            <span className="w-[6px] h-[6px] rounded-full bg-[#e50914] animate-pulse" />
            Trailer · {remainingSeconds}s
          </span>
          <button
            type="button"
            onClick={() => setIsMuted((m) => !m)}
            aria-label={isMuted ? 'Bật tiếng trailer' : 'Tắt tiếng trailer'}
            title={isMuted ? 'Bật tiếng' : 'Tắt tiếng'}
            className="w-[40px] h-[40px] rounded-full border border-white/55 bg-black/45 backdrop-blur-sm text-white flex items-center justify-center cursor-pointer transition-all duration-150 hover:border-white hover:bg-black/70 hover:scale-105"
          >
            {isMuted ? (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M11 5L6 9H2v6h4l5 4V5z" />
                <path d="M22 9l-6 6M16 9l6 6" />
              </svg>
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M11 5L6 9H2v6h4l5 4V5z" />
                <path d="M15.5 8.5a5 5 0 0 1 0 7" />
                <path d="M19 5a9 9 0 0 1 0 14" />
              </svg>
            )}
          </button>
        </div>
      )}

      {/* Hero foreground content */}
      <div className="hero-text-shadow relative z-[3] w-full pt-[96px] px-[20px] pb-[36px] min-[621px]:px-[56px] min-[621px]:pb-[52px]">
        {/* Origin lockup */}
        <div className="flex flex-col gap-[4px] mb-[14px]">
          <LumiflixLogo size="sm" />
          <span className="text-[9.5px] font-bold tracking-[0.24em] text-[var(--text-2)] uppercase pl-[32px]">
            {BRAND.subLabel}
          </span>
        </div>

        {/* Series name */}
        <p className="text-[13px] font-bold tracking-[0.13em] uppercase text-[var(--text)] m-0 mb-[8px]">
          {show.seriesName}
        </p>

        {/* Episode title */}
        <h1 className="text-[26px] min-[621px]:text-[30px] min-[1001px]:text-[38px] font-bold tracking-[-0.022em] leading-[1.12] m-0 max-w-[26ch] [text-wrap:balance] text-[var(--text)]">
          {show.episodeTitle}
        </h1>

        {/* Metadata row */}
        <div className="flex flex-wrap items-center gap-[14px] min-[621px]:gap-[22px] mt-[16px] text-[13.5px] tracking-[0.06em] text-[var(--text-2)] uppercase tabular-nums">
          {show.meta.map((item, idx) => (
            <span key={`${item}-${idx}`}>{item}</span>
          ))}
        </div>

        {/* Play + Watchlist controls */}
        <div className="flex flex-wrap items-center gap-[18px] min-[621px]:gap-[28px] mt-[32px] mb-[30px]">
          <button
            type="button"
            onClick={onPlay}
            aria-label="Play episode"
            className="w-[60px] h-[60px] rounded-full border-[1.5px] border-[rgba(243,242,240,0.9)] bg-[rgba(10,10,12,0.28)] flex items-center justify-center text-[var(--text)] cursor-pointer transition-all duration-[400ms] ease-cinema hover:scale-[1.06] hover:bg-[rgba(51,191,174,0.16)] hover:border-[var(--accent)] active:scale-[0.98]"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M7 4.6 19 12 7 19.4z" />
            </svg>
          </button>

          <button
            type="button"
            onClick={onToggleWatchlist}
            aria-label={inWatchlist ? 'Remove from watchlist' : 'Add to watchlist'}
            aria-pressed={inWatchlist}
            title={inWatchlist ? 'Đã lưu vào Watchlist' : 'Thêm vào Watchlist'}
            className={`bg-transparent border-0 cursor-pointer p-[6px] flex transition-all duration-[400ms] ease-cinema ${
              inWatchlist
                ? 'text-[var(--accent)]'
                : 'text-[var(--text)] hover:rotate-90 hover:text-[var(--accent)]'
            }`}
          >
            {inWatchlist ? (
              <svg
                width="26"
                height="26"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                aria-hidden="true"
              >
                <path d="M5 13l4 4L19 7" />
              </svg>
            ) : (
              <svg
                width="26"
                height="26"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                aria-hidden="true"
              >
                <path d="M12 5v14M5 12h14" />
              </svg>
            )}
          </button>
        </div>

        {/* Synopsis */}
        <p className="synopsis-text-shadow text-[16px] leading-[1.62] text-[var(--text)] m-0 max-w-[58ch]">
          {show.synopsis}
        </p>

        {/* Quicklinks */}
        <div className="flex flex-wrap items-center gap-[24px] min-[621px]:gap-[34px] mt-[26px]">
          <button
            type="button"
            onClick={onSelectMoreEpisodes}
            className={`group bg-transparent border-0 p-0 flex items-center gap-[10px] text-[12.5px] font-semibold tracking-[0.13em] uppercase cursor-pointer transition-colors duration-[350ms] ease-cinema ${
              activeRailTab === 'episodes'
                ? 'text-[var(--text)]'
                : 'text-[var(--text-2)] hover:text-[var(--text)]'
            }`}
          >
            <svg
              width="17"
              height="17"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              className={`transition-colors duration-[350ms] ease-cinema ${
                activeRailTab === 'episodes'
                  ? 'text-[var(--accent)]'
                  : 'text-[var(--text-3)] group-hover:text-[var(--accent)]'
              }`}
              aria-hidden="true"
            >
              <rect x="3" y="7" width="13" height="12" rx="2" />
              <path d="M7 4h11a2 2 0 0 1 2 2v10" />
            </svg>
            More Episodes
          </button>

          <button
            type="button"
            onClick={onPlayTrailer}
            className="group bg-transparent border-0 p-0 flex items-center gap-[10px] text-[12.5px] font-semibold tracking-[0.13em] uppercase text-[var(--text-2)] cursor-pointer transition-colors duration-[350ms] ease-cinema hover:text-[var(--text)]"
          >
            <svg
              width="17"
              height="17"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              className="text-[var(--text-3)] transition-colors duration-[350ms] ease-cinema group-hover:text-[var(--accent)]"
              aria-hidden="true"
            >
              <rect x="2.5" y="5.5" width="19" height="13" rx="2" />
              <path d="M9.5 9.5 14 12l-4.5 2.5z" fill="currentColor" stroke="none" />
            </svg>
            Trailer
          </button>
        </div>
      </div>
    </section>
  );
}
