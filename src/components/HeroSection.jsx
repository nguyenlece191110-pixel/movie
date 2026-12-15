import React, { useEffect, useRef, useState } from 'react';
import ArtworkPoster from './ArtworkPoster';
import LumiflixLogo from './LumiflixLogo';
import { useHlsPreview } from '../utils/useHlsPreview';

const HERO_PREVIEW_DELAY_MS = 350;

export default function HeroSection({
  show,
  inWatchlist,
  onPlay,
  onToggleWatchlist,
  onSelectMoreEpisodes,
  onPlayTrailer,
  autoPlayEnabled = true,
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

  useEffect(() => {
    setVideoActive(false);
    if (!streamUrl || !autoPlayEnabled) return undefined;
    const timer = setTimeout(() => {
      setVideoActive(true);
    }, HERO_PREVIEW_DELAY_MS);
    return () => clearTimeout(timer);
  }, [show.id, streamUrl, autoPlayEnabled]);

  const { isPlaying: isVideoPlaying, failed: videoFailed } = useHlsPreview({
    videoRef,
    streamUrl,
    active: videoActive,
    isMuted,
    seekOffsetSeconds: 45,
    preferLowQuality: false,
    maxDurationSeconds: 30,
  });

  const displayTitle = show.seriesName || show.episodeTitle;
  const metaParts = [
    show.category === 'series' ? 'Show' : 'Movie',
    show.genreLabel,
    show.year,
    show.badge,
    show.meta?.[1],
  ].filter(Boolean);

  return (
    <section
      id="top"
      className="w-full px-[14px] min-[621px]:px-[40px] pt-[6px] pb-[18px] bg-[#0b0b0e]"
    >
      {/* 2026 Netflix-style large rounded hero cinema card */}
      <div className="relative w-full min-h-[min(78vh,660px)] rounded-[18px] overflow-hidden border border-white/10 bg-[#101014] shadow-[0_28px_80px_-16px_rgba(0,0,0,0.9)] flex items-end">
        {/* Hero media backdrop + auto-playing trailer video */}
        <div className="absolute inset-0 bg-[#0a0a0d]">
          {heroImg && !imgFailed ? (
            <img
              src={heroImg}
              alt={displayTitle}
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover object-[50%_24%]"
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
              className={`absolute inset-0 w-full h-full object-cover object-[50%_24%] transition-opacity duration-700 ${
                isVideoPlaying ? 'opacity-100' : 'opacity-0'
              }`}
            />
          )}
        </div>

        {/* Rich cinematic scrim for razor-sharp white typography */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(90deg, rgba(0,0,0,0.82) 0%, rgba(0,0,0,0.46) 42%, rgba(0,0,0,0.08) 72%, rgba(0,0,0,0.18) 100%), linear-gradient(0deg, rgba(0,0,0,0.86) 0%, rgba(0,0,0,0.28) 38%, rgba(0,0,0,0.06) 72%, rgba(0,0,0,0.34) 100%)',
          }}
        />

        {/* Top-left LUMIFLIX logo badge inside rounded hero card */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-[20px] left-[24px] z-[3] drop-shadow-[0_4px_14px_rgba(0,0,0,0.7)]"
        >
          <LumiflixLogo size="md" iconOnly />
        </div>

        {/* Top-right mute/unmute circular button (matches 2026 Netflix hero card) */}
        {isVideoPlaying && (
          <button
            type="button"
            onClick={() => setIsMuted((m) => !m)}
            aria-label={isMuted ? 'Bật tiếng' : 'Tắt tiếng'}
            title={isMuted ? 'Bật tiếng' : 'Tắt tiếng'}
            className="absolute top-[20px] right-[24px] z-[4] w-[40px] h-[40px] rounded-full border border-white/30 bg-black/50 backdrop-blur-md text-white flex items-center justify-center cursor-pointer transition-all duration-150 hover:border-white hover:bg-black/75 hover:scale-105"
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
        )}

        {/* Bottom-left hero title, single-line metadata & rounded pill actions */}
        <div className="relative z-[3] w-full flex flex-col sm:flex-row sm:items-end justify-between gap-[20px] px-[24px] min-[621px]:px-[44px] pb-[28px] min-[621px]:pb-[40px] pt-[120px]">
          <div className="max-w-[680px] min-w-0">
            <h1 className="text-[36px] sm:text-[52px] lg:text-[66px] font-black tracking-[-0.03em] leading-[1.03] text-white m-0 mb-[14px] drop-shadow-[0_6px_28px_rgba(0,0,0,0.85)] [text-wrap:balance]">
              {displayTitle}
            </h1>

            {/* Single-line dot-separated metadata */}
            <div className="flex flex-wrap items-center gap-x-[8px] gap-y-[4px] text-[13.5px] sm:text-[14.5px] font-medium text-white/90 mb-[22px] drop-shadow-[0_2px_10px_rgba(0,0,0,0.75)] tabular-nums">
              {metaParts.map((part, idx) => (
                <React.Fragment key={`${part}-${idx}`}>
                  {idx > 0 && <span className="text-white/45" aria-hidden="true">•</span>}
                  <span>{part}</span>
                </React.Fragment>
              ))}
            </div>

            {/* Iconic 2026 Netflix pill CTA buttons */}
            <div className="flex flex-wrap items-center gap-[12px]">
              <button
                type="button"
                onClick={onPlay}
                className="h-[46px] px-[26px] rounded-full border-0 bg-white text-[#111] text-[15.5px] font-bold inline-flex items-center gap-[9px] cursor-pointer transition-all duration-150 hover:bg-white/88 active:scale-[0.98] shadow-lg"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M6.5 4.2 19.5 12l-13 7.8z" />
                </svg>
                <span>Play</span>
              </button>

              <button
                type="button"
                onClick={onToggleWatchlist}
                aria-pressed={inWatchlist}
                className="h-[46px] px-[22px] rounded-full border border-white/18 bg-white/16 backdrop-blur-md text-white text-[15px] font-semibold inline-flex items-center gap-[8px] cursor-pointer transition-all duration-150 hover:bg-white/26 active:scale-[0.98]"
              >
                {inWatchlist ? (
                  <>
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M5 13l4 4L19 7" />
                    </svg>
                    <span>Đã lưu</span>
                  </>
                ) : (
                  <>
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M12 5v14M5 12h14" />
                    </svg>
                    <span>More Info</span>
                  </>
                )}
              </button>

              {onPlayTrailer && (
                <button
                  type="button"
                  onClick={onPlayTrailer}
                  title="Xem Trailer 30s"
                  className="hidden sm:inline-flex h-[46px] px-[18px] rounded-full border border-white/14 bg-black/35 backdrop-blur-md text-white/85 text-[14px] font-medium items-center gap-[7px] cursor-pointer transition-all duration-150 hover:bg-black/60 hover:text-white"
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <rect x="2.5" y="5.5" width="19" height="13" rx="2" />
                    <path d="M9.5 9.5 14 12l-4.5 2.5z" fill="currentColor" stroke="none" />
                  </svg>
                  <span>Trailer</span>
                </button>
              )}
            </div>
          </div>

          {/* Bottom-right status & rating pills (matches 2026 Netflix corner badges) */}
          <div className="flex flex-wrap items-center gap-[8px] shrink-0">
            {onSelectMoreEpisodes && show.category === 'series' && (
              <button
                type="button"
                onClick={onSelectMoreEpisodes}
                className="px-[12px] py-[7px] rounded-full border border-white/15 bg-black/55 backdrop-blur-md text-[12px] font-semibold text-white/92 inline-flex items-center gap-[7px] cursor-pointer hover:bg-black/78 transition-colors"
              >
                <span className="w-[7px] h-[7px] rounded-full bg-[#e50914]" />
                <span>{show.badge || 'Series mới'}</span>
              </button>
            )}
            <span className="px-[12px] py-[7px] rounded-full border border-white/15 bg-black/55 backdrop-blur-md text-[12px] font-bold text-white inline-flex items-center gap-[6px] tabular-nums">
              <span className="px-[4px] py-[1px] rounded-[3px] bg-gradient-to-br from-[#e50914] to-[#ec4899] text-[9px] font-black leading-none text-white">
                TOP 10
              </span>
              <span className="text-[#f5c518]" aria-hidden="true">★</span>
              <span>{show.rating}</span>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
