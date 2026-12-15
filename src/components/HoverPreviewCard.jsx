import React, { useEffect, useRef, useState } from 'react';
import MovieAvatar from './MovieAvatar';
import { useHlsPreview } from '../utils/useHlsPreview';

const HOVER_DELAY_MS = 220;

export default function HoverPreviewCard({
  movie,
  isCurrent,
  onSelectMovie,
  onQuickPlayMovie,
}) {
  const [isHovered, setIsHovered] = useState(false);
  const [previewActive, setPreviewActive] = useState(false);
  const [isMuted, setIsMuted] = useState(true);

  const hoverTimerRef = useRef(null);
  const videoRef = useRef(null);

  const displayTitle = movie.category === 'series' ? movie.seriesName : movie.episodeTitle;
  const streamUrl = movie.streamUrl || movie.episodes?.[0]?.streamUrl || '';

  useEffect(() => {
    if (!isHovered) {
      if (hoverTimerRef.current) {
        clearTimeout(hoverTimerRef.current);
        hoverTimerRef.current = null;
      }
      setPreviewActive(false);
      return;
    }

    if (!streamUrl) return;

    hoverTimerRef.current = setTimeout(() => {
      setPreviewActive(true);
    }, HOVER_DELAY_MS);

    return () => {
      if (hoverTimerRef.current) {
        clearTimeout(hoverTimerRef.current);
        hoverTimerRef.current = null;
      }
    };
  }, [isHovered, streamUrl]);

  const { isPlaying, failed: previewFailed } = useHlsPreview({
    videoRef,
    streamUrl,
    active: previewActive,
    isMuted,
    seekOffsetSeconds: 25,
    preferLowQuality: true,
  });

  return (
    <article
      className="media-card group relative transition-transform duration-300 ease-cinema hover:-translate-y-[6px] hover:scale-[1.03] hover:z-30 focus-within:z-30"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <button
        type="button"
        onClick={() => onSelectMovie(movie)}
        className="w-full text-left bg-transparent border-0 p-0 cursor-pointer block"
      >
        <div
          className={`relative aspect-[2/3] rounded-[10px] overflow-hidden bg-[#141414] border transition-all duration-300 ease-cinema shadow-[0_10px_28px_-12px_rgba(0,0,0,0.8)] group-hover:shadow-[0_24px_50px_-14px_rgba(0,0,0,0.92)] ${
            isCurrent
              ? 'border-[#e50914]/90 ring-1 ring-[#e50914]/70'
              : 'border-white/8 group-hover:border-white/25'
          }`}
        >
          {/* Base poster artwork */}
          <MovieAvatar
            title={displayTitle}
            subtitle={movie.tagline}
            posterUrl={movie.posterUrl}
            posterTheme={movie.posterTheme}
          />

          {/* Auto-playing muted trailer preview on hover */}
          {previewActive && !previewFailed && (
            <video
              ref={videoRef}
              muted={isMuted}
              playsInline
              loop
              aria-hidden="true"
              className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ${
                isPlaying ? 'opacity-100' : 'opacity-0'
              }`}
            />
          )}

          {/* Subtle bottom gradient for preview legibility */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[44%] bg-gradient-to-t from-black/85 via-black/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          />

          {/* Top-left quality / episodes badge */}
          <span className="absolute top-[8px] left-[8px] z-[2] px-[7px] py-[2px] rounded-[4px] bg-black/72 backdrop-blur-sm border border-white/10 text-[10.5px] font-semibold tracking-[0.04em] uppercase text-white/95">
            {movie.badge}
          </span>

          {/* Top-right rating badge */}
          <span className="absolute top-[8px] right-[8px] z-[2] px-[6px] py-[2px] rounded-[4px] bg-black/72 backdrop-blur-sm text-[10.5px] font-bold text-white tabular-nums inline-flex items-center gap-[3px]">
            <span className="text-[#f5c518]" aria-hidden="true">★</span>
            <span>{movie.rating}</span>
          </span>

          {/* Currently viewing indicator */}
          {isCurrent && !isPlaying && (
            <span className="absolute bottom-[8px] left-[8px] z-[2] px-[7px] py-[2px] rounded-[3px] bg-[#e50914] text-white text-[10px] font-bold tracking-[0.06em] uppercase shadow">
              Đang xem
            </span>
          )}

          {/* Loading trailer indicator */}
          {previewActive && !isPlaying && !previewFailed && (
            <span className="absolute bottom-[8px] right-[8px] z-[2] px-[7px] py-[2px] rounded-[3px] bg-black/75 backdrop-blur-sm border border-white/15 text-[10px] font-medium text-white/90 flex items-center gap-[5px]">
              <span className="w-[6px] h-[6px] rounded-full bg-[#e50914] animate-pulse" />
              Đang phát...
            </span>
          )}

          {/* Live indicator when video is actively playing */}
          {isPlaying && (
            <span className="absolute bottom-[8px] left-[8px] z-[2] px-[6px] py-[2px] rounded-[3px] bg-black/75 backdrop-blur-sm border border-white/15 text-[9.5px] font-semibold tracking-[0.05em] uppercase text-white/95 flex items-center gap-[4px]">
              <span className="w-[5px] h-[5px] rounded-full bg-[#e50914]" />
              Trailer
            </span>
          )}
        </div>

        {/* Clean metadata block — scales together with poster so it never clips */}
        <div className="pt-[10px] px-[2px]">
          <h3
            title={displayTitle}
            className={`text-[14px] font-semibold leading-[1.3] m-0 mb-[3px] truncate transition-colors duration-200 ${
              isCurrent
                ? 'text-white'
                : 'text-white/92 group-hover:text-white'
            }`}
          >
            {displayTitle}
          </h3>
          <p className="text-[12px] text-white/50 tracking-[0.01em] m-0 truncate tabular-nums">
            {movie.year} · {movie.genreLabel}
          </p>
        </div>
      </button>

      {/* Center Play Button (shown before preview video starts) */}
      {!isPlaying && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onQuickPlayMovie(movie);
          }}
          aria-label={`Phát ngay ${movie.seriesName}`}
          title="Phát ngay"
          className="absolute top-[39%] left-1/2 -translate-x-1/2 -translate-y-1/2 z-[4] w-[46px] h-[46px] rounded-full border border-white/85 bg-black/65 backdrop-blur-sm text-white flex items-center justify-center cursor-pointer opacity-0 pointer-events-none scale-90 transition-all duration-200 group-hover:opacity-100 group-hover:pointer-events-auto group-hover:scale-100 focus:opacity-100 focus:pointer-events-auto hover:bg-[#e50914] hover:border-[#e50914]"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M7 4.6 19 12 7 19.4z" />
          </svg>
        </button>
      )}

      {/* Preview action buttons (Mute / Full Play) while trailer is playing */}
      {isPlaying && (
        <div className="absolute bottom-[58px] right-[8px] z-[4] flex items-center gap-[6px]">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setIsMuted((m) => !m);
            }}
            aria-label={isMuted ? 'Bật tiếng xem thử' : 'Tắt tiếng xem thử'}
            title={isMuted ? 'Bật tiếng' : 'Tắt tiếng'}
            className="w-[30px] h-[30px] rounded-full border border-white/30 bg-black/75 backdrop-blur-sm text-white flex items-center justify-center cursor-pointer hover:bg-white/20 transition-colors"
          >
            {isMuted ? (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M11 5L6 9H2v6h4l5 4V5z" />
                <path d="M22 9l-6 6M16 9l6 6" />
              </svg>
            ) : (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M11 5L6 9H2v6h4l5 4V5z" />
                <path d="M15.5 8.5a5 5 0 0 1 0 7" />
              </svg>
            )}
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onQuickPlayMovie(movie);
            }}
            aria-label={`Phát toàn màn hình ${movie.seriesName}`}
            title="Phát ngay"
            className="w-[30px] h-[30px] rounded-full border-0 bg-[#e50914] text-white flex items-center justify-center cursor-pointer hover:bg-[#ff1f2d] transition-colors shadow"
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M7 4.6 19 12 7 19.4z" />
            </svg>
          </button>
        </div>
      )}
    </article>
  );
}
