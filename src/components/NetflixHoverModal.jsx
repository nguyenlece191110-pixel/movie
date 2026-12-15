import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useHlsPreview } from '../utils/useHlsPreview';

function getCardMeta(movie) {
  const isSeries = movie.category === 'series';
  const typeLabel = isSeries ? 'Phim bộ' : 'Phim lẻ';
  const rawMeta = Array.isArray(movie.meta) ? movie.meta : [];
  const ageRating = rawMeta.find((m) => /^\d+\+$|^T\d+$/i.test(String(m))) || (movie.genre === 'horror' ? 'T18' : 'T16');
  const epOrDur =
    movie.badge ||
    rawMeta.find((m) => /Tập|Phần|Full|phút|h/i.test(String(m))) ||
    (isSeries ? 'Series' : 'Full');
  const hasHd = rawMeta.some((m) => /HD|4K|FHD/i.test(String(m))) || true;

  const tags = [];
  if (movie.genreLabel) tags.push(movie.genreLabel);
  if (movie.subgenre === 'tokusatsu') tags.push('Tokusatsu');
  else if (movie.country === 'vietnam') tags.push('Việt Nam');
  else if (movie.year) tags.push(String(movie.year));
  if (movie.rating) tags.push(`IMDb ${movie.rating}`);

  return { typeLabel, ageRating, epOrDur, hasHd, tags: tags.slice(0, 3) };
}

export default function NetflixHoverModal({
  movie,
  anchorRect,
  isInWatchlist = false,
  isTopTen = false,
  onKeepOpen,
  onClose,
  onPlay,
  onToggleWatchlist,
  onMoreInfo,
}) {
  const [liked, setLiked] = useState(false);
  const [visible, setVisible] = useState(false);
  const videoRef = useRef(null);

  const displayTitle = movie.category === 'series' ? movie.seriesName : movie.episodeTitle;
  const thumbUrl = movie.backdropUrl || movie.posterUrl || '';
  const streamUrl = movie.streamUrl || movie.episodes?.[0]?.streamUrl || '';
  const { typeLabel, ageRating, epOrDur, hasHd, tags } = getCardMeta(movie);

  useEffect(() => {
    const raf = requestAnimationFrame(() => setVisible(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  const { isPlaying, failed } = useHlsPreview({
    videoRef,
    streamUrl,
    active: visible && Boolean(streamUrl),
    isMuted: true,
    seekOffsetSeconds: 28,
    preferLowQuality: true,
    maxDurationSeconds: 24,
  });

  if (!anchorRect || typeof document === 'undefined') return null;

  const viewportW = window.innerWidth;
  const viewportH = window.innerHeight;
  const cardW = Math.min(340, Math.max(296, anchorRect.width * 1.18));
  const estCardH = Math.round(cardW * (9 / 16)) + 126;

  // Center over anchor card, clamped safely inside viewport edges
  const rawLeft = anchorRect.left + anchorRect.width / 2 - cardW / 2;
  const left = Math.max(12, Math.min(viewportW - cardW - 12, rawLeft));
  const rawTop = anchorRect.top + anchorRect.height / 2 - estCardH / 2;
  const top = Math.max(72, Math.min(viewportH - estCardH - 12, rawTop));

  return createPortal(
    <div
      role="dialog"
      aria-label={`Xem nhanh ${displayTitle}`}
      onMouseEnter={onKeepOpen}
      onMouseLeave={onClose}
      style={{
        position: 'fixed',
        top: `${top}px`,
        left: `${left}px`,
        width: `${cardW}px`,
        zIndex: 80,
      }}
      className={`rounded-[10px] overflow-hidden bg-[#141414] border border-white/12 shadow-[0_24px_60px_rgba(0,0,0,0.92)] transition-all duration-180 ease-out origin-center ${
        visible ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
      }`}
    >
      {/* Top 16:9 thumbnail + live muted HLS preview */}
      <div
        onClick={() => onMoreInfo(movie)}
        className="relative aspect-[16/9] w-full bg-[#18181b] overflow-hidden cursor-pointer"
      >
        {thumbUrl && (
          <img
            src={thumbUrl}
            alt={displayTitle}
            className="w-full h-full object-cover object-[50%_26%]"
          />
        )}

        {visible && !failed && (
          <video
            ref={videoRef}
            muted
            playsInline
            aria-hidden="true"
            className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ${
              isPlaying ? 'opacity-100' : 'opacity-0'
            }`}
          />
        )}

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[60%] bg-gradient-to-t from-[#141414] via-black/35 to-transparent"
        />

        {isTopTen && (
          <span className="absolute top-0 left-[10px] z-[2] px-[6px] py-[4px] rounded-b-[3px] bg-[#e50914] text-white text-[9px] font-black leading-[1.05] text-center tracking-[0.02em] shadow">
            TOP
            <br />
            10
          </span>
        )}

        <h4 className="absolute left-[14px] right-[14px] bottom-[10px] z-[2] text-[19px] font-extrabold tracking-[-0.02em] leading-[1.12] text-white m-0 line-clamp-2 drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)]">
          {displayTitle}
        </h4>
      </div>

      {/* Bottom Netflix controls & metadata panel */}
      <div className="px-[15px] pt-[12px] pb-[15px] bg-[#141414] space-y-[10px]">
        {/* Circular action row */}
        <div className="flex items-center justify-between gap-[8px]">
          <div className="flex items-center gap-[8px]">
            {/* White filled Play */}
            <button
              type="button"
              onClick={() => onPlay(movie)}
              aria-label={`Phát ${displayTitle}`}
              title="Phát phim"
              className="w-[34px] h-[34px] rounded-full bg-white hover:bg-white/85 text-[#141414] border-0 flex items-center justify-center cursor-pointer transition-colors"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M7 4.6 19 12 7 19.4z" />
              </svg>
            </button>

            {/* Outlined + Watchlist */}
            <button
              type="button"
              onClick={() => onToggleWatchlist?.(movie)}
              aria-label={isInWatchlist ? 'Xóa khỏi danh sách' : 'Thêm vào danh sách'}
              title={isInWatchlist ? 'Đã có trong danh sách' : 'Thêm vào danh sách'}
              className={`w-[34px] h-[34px] rounded-full border flex items-center justify-center cursor-pointer transition-colors ${
                isInWatchlist
                  ? 'bg-white/15 border-white text-white'
                  : 'bg-[#202024]/70 border-white/45 text-white hover:border-white'
              }`}
            >
              {isInWatchlist ? (
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="m5 12 5 5L20 7" />
                </svg>
              ) : (
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                  <path d="M12 5v14M5 12h14" />
                </svg>
              )}
            </button>

            {/* Outlined Thumbs Up */}
            <button
              type="button"
              onClick={() => setLiked((v) => !v)}
              aria-label={liked ? 'Bỏ thích' : 'Thích phim này'}
              title={liked ? 'Đã thích' : 'Thích phim này'}
              className={`w-[34px] h-[34px] rounded-full border flex items-center justify-center cursor-pointer transition-colors ${
                liked
                  ? 'bg-white border-white text-[#141414]'
                  : 'bg-[#202024]/70 border-white/45 text-white hover:border-white'
              }`}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill={liked ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M7 10v12M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z" />
              </svg>
            </button>
          </div>

          {/* Right-aligned chevron More Info */}
          <button
            type="button"
            onClick={() => onMoreInfo(movie)}
            aria-label={`Thông tin chi tiết ${displayTitle}`}
            title="Thông tin phim"
            className="w-[34px] h-[34px] rounded-full bg-[#202024]/70 border border-white/45 text-white hover:border-white flex items-center justify-center cursor-pointer transition-colors"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>
        </div>

        {/* Metadata line: Phim bộ [T16] 7 Tập [HD] */}
        <div className="flex flex-wrap items-center gap-[8px] text-[12.5px] font-medium text-white/75">
          <span>{typeLabel}</span>
          <span className="px-[5px] py-[1px] rounded-[2px] border border-white/45 text-[10.5px] font-semibold text-white/90 leading-[1.3]">
            {ageRating}
          </span>
          <span>{epOrDur}</span>
          {hasHd && (
            <span className="px-[4px] py-[1px] rounded-[2px] border border-white/40 text-[9.5px] font-bold text-white/85 leading-[1.2] tracking-[0.04em]">
              HD
            </span>
          )}
        </div>

        {/* Bullet-separated genre tags */}
        {tags.length > 0 && (
          <div className="flex flex-wrap items-center gap-[6px] text-[12.5px] font-semibold text-white/95">
            {tags.map((tag, idx) => (
              <React.Fragment key={`${tag}-${idx}`}>
                {idx > 0 && (
                  <span aria-hidden="true" className="text-white/35 text-[10px]">
                    •
                  </span>
                )}
                <span>{tag}</span>
              </React.Fragment>
            ))}
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}
