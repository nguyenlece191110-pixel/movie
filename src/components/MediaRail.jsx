import React from 'react';
import MovieAvatar from './MovieAvatar';

export default function MediaRail({
  items,
  fallbackPoster = '',
  onPlayItem,
}) {
  return (
    <section
      id="media-rail"
      aria-label="Tập phim"
      className="relative z-[2] w-full px-[20px] pt-[8px] pb-[44px] min-[621px]:px-[56px] min-[621px]:pt-[12px] min-[621px]:pb-[60px]"
    >
      <div className="flex items-baseline justify-between gap-[16px] mb-[16px]">
        <h2 className="text-[20px] font-bold tracking-[-0.012em] m-0 text-white">
          Tập phim
          <span className="ml-[8px] text-[14px] font-medium text-white/45 tabular-nums">
            {items.length}
          </span>
        </h2>
      </div>

      {items.length === 0 ? (
        <div className="rounded-[6px] border border-white/10 bg-[#141414] px-[24px] py-[36px] text-center">
          <p className="text-[14px] text-white/60 m-0">
            Đang cập nhật danh sách tập phim...
          </p>
        </div>
      ) : (
        <div className="scrollbar-dark flex gap-[14px] overflow-x-auto pb-[12px] snap-x snap-mandatory">
          {items.map((item, idx) => {
            const epNum = String(idx + 1).padStart(2, '0');
            const showDuration =
              item.duration && !/^(m3u8|hls|mp4|stream)$/i.test(String(item.duration).trim());

            return (
              <article
                key={item.id}
                className="group relative shrink-0 w-[230px] sm:w-[258px] lg:w-[276px] snap-start"
              >
                <button
                  type="button"
                  onClick={() => onPlayItem(item)}
                  className="w-full text-left bg-transparent border-0 p-0 cursor-pointer block"
                >
                  <div className="relative aspect-[16/9] rounded-[6px] overflow-hidden bg-[#141414] border border-white/10 transition-all duration-300 ease-cinema group-hover:scale-[1.03] group-hover:border-white/30 group-hover:shadow-[0_18px_36px_-12px_rgba(0,0,0,0.85)]">
                    <MovieAvatar
                      title={item.title}
                      posterUrl={item.posterUrl || fallbackPoster}
                      compact
                    />

                    {/* Bottom gradient scrim for episode number legibility */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-[55%] bg-gradient-to-t from-black/85 via-black/30 to-transparent"
                    />

                    {/* Hover play button */}
                    <div className="absolute inset-0 z-[1] flex items-center justify-center bg-black/25 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                      <span className="w-[44px] h-[44px] rounded-full border border-white/85 bg-black/55 backdrop-blur-sm flex items-center justify-center text-white transition-transform duration-200 group-hover:scale-105 group-hover:bg-[#e50914] group-hover:border-[#e50914]">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                          <path d="M7 4.6 19 12 7 19.4z" />
                        </svg>
                      </span>
                    </div>

                    {/* Episode number badge */}
                    <span className="absolute left-[10px] bottom-[8px] z-[2] text-[18px] font-black leading-none text-white/95 drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)] tabular-nums">
                      {epNum}
                    </span>

                    {/* Show duration only when meaningful (hide technical M3U8 tag) */}
                    {showDuration && (
                      <span className="absolute right-[8px] bottom-[8px] z-[2] bg-black/75 backdrop-blur-sm rounded-[4px] px-[6px] py-[2px] text-[11px] font-medium text-white/90 tabular-nums">
                        {item.duration}
                      </span>
                    )}

                    {/* Subtle red progress hover accent line */}
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-[2px] bg-[#e50914] scale-x-0 origin-left transition-transform duration-300 group-hover:scale-x-100"
                    />
                  </div>

                  <div className="pt-[9px] px-[2px] flex items-center justify-between gap-[8px]">
                    <h3 className="text-[14px] font-semibold m-0 text-white/88 group-hover:text-white truncate transition-colors duration-200">
                      {item.title}
                    </h3>
                  </div>
                </button>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
