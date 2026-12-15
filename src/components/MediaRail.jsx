import React, { useRef } from 'react';
import MovieAvatar from './MovieAvatar';
import { formatTime } from '../utils/playerTime';

export default function MediaRail({
  historyItems = [],
  onResumeItem,
  onRemoveItem,
}) {
  const railRef = useRef(null);

  const scroll = (dir) => {
    if (!railRef.current) return;
    railRef.current.scrollBy({
      left: dir * Math.max(360, railRef.current.clientWidth * 0.78),
      behavior: 'smooth',
    });
  };

  return (
    <section
      id="media-rail"
      aria-label="Tiếp tục xem"
      className="relative z-[2] w-full bg-[#0b0b0e] px-[14px] min-[621px]:px-[40px] pt-[12px] pb-[28px]"
    >
      <div className="flex items-baseline justify-between gap-[16px] mb-[12px]">
        <h2 className="text-[19px] sm:text-[21px] font-bold tracking-[-0.012em] m-0 text-white">
          Tiếp tục xem
        </h2>
      </div>

      {historyItems.length === 0 ? (
        <div className="rounded-[10px] border border-white/10 bg-[#141414]/80 px-[20px] py-[22px] text-[13.5px] text-white/55">
          Chưa có phim đã xem. Bấm phát một bộ phim để tự động lưu vị trí xem dở tại đây.
        </div>
      ) : (
        <div className="relative group/cw">
          <button
            type="button"
            onClick={() => scroll(-1)}
            aria-label="Cuộn sang trái"
            className="flex absolute left-[2px] sm:left-[-12px] top-[34%] -translate-y-1/2 z-30 w-[28px] h-[56px] rounded-full border border-white/18 bg-black/70 hover:bg-black/95 hover:border-white/45 backdrop-blur-md text-white/90 hover:text-white items-center justify-center cursor-pointer transition-all duration-150 hover:scale-105 shadow-xl"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m15 18-6-6 6-6" />
            </svg>
          </button>

          <div
            ref={railRef}
            className="scrollbar-dark flex gap-[12px] sm:gap-[14px] overflow-x-auto pt-[6px] pb-[12px] snap-x snap-mandatory"
          >
            {historyItems.map((entry) => {
              const key = entry.movieId || entry.streamUrl;
              const pct = Math.min(100, Math.max(entry.currentTime > 0 ? 4 : 0, entry.percent || 0));
              const timeLabel =
                entry.duration > 0
                  ? `${formatTime(entry.currentTime)} / ${formatTime(entry.duration)}`
                  : entry.currentTime > 0
                    ? `Đã xem ${formatTime(entry.currentTime)}`
                    : 'Mới bắt đầu';

              return (
                <article
                  key={key}
                  className="group relative shrink-0 w-[238px] sm:w-[272px] lg:w-[296px] snap-start"
                >
                  <button
                    type="button"
                    onClick={() => onResumeItem(entry)}
                    className="w-full text-left bg-transparent border-0 p-0 cursor-pointer block"
                  >
                    {/* Pure 16:9 Netflix thumbnail */}
                    <div className="relative aspect-[16/9] rounded-[10px] overflow-hidden bg-[#18181b] border border-white/8 group-hover:border-white/28 transition-all duration-200 ease-cinema group-hover:scale-[1.03] group-hover:shadow-[0_14px_30px_rgba(0,0,0,0.85)]">
                      <MovieAvatar
                        title={entry.seriesName}
                        posterUrl={entry.backdropUrl || entry.posterUrl}
                        compact
                      />

                      {/* Hover play icon */}
                      <div className="absolute inset-0 z-[1] flex items-center justify-center bg-black/30 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                        <span className="w-[44px] h-[44px] rounded-full border-2 border-white bg-black/45 flex items-center justify-center text-white">
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                            <path d="M7 4.6 19 12 7 19.4z" />
                          </svg>
                        </span>
                      </div>
                    </div>

                    {/* Signature Netflix red progress bar centered under thumbnail */}
                    <div className="w-[82%] mx-auto h-[3px] mt-[10px] rounded-full bg-white/25 overflow-hidden">
                      <div
                        style={{ width: `${pct}%` }}
                        className="h-full bg-[#e50914] rounded-full"
                      />
                    </div>

                    {/* Clean Netflix metadata below progress bar */}
                    <div className="pt-[8px] px-[2px] flex items-baseline justify-between gap-[8px]">
                      <h3 className="text-[13.5px] font-semibold m-0 text-white/92 group-hover:text-white truncate">
                        {entry.seriesName}
                      </h3>
                      {entry.episodeTitle && (
                        <span className="text-[11.5px] text-white/45 shrink-0">
                          {entry.episodeTitle}
                        </span>
                      )}
                    </div>
                    <p className="text-[11.5px] text-white/48 m-0 mt-[2px] px-[2px] tabular-nums truncate">
                      {timeLabel}
                    </p>
                  </button>

                  {/* Remove button on hover */}
                  {onRemoveItem && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onRemoveItem(entry);
                      }}
                      aria-label={`Xóa ${entry.seriesName} khỏi Tiếp tục xem`}
                      title="Xóa khỏi Tiếp tục xem"
                      className="absolute top-[6px] right-[6px] z-[4] w-[26px] h-[26px] rounded-full bg-black/75 border border-white/25 text-white/85 flex items-center justify-center cursor-pointer opacity-0 group-hover:opacity-100 hover:bg-[#e50914] hover:border-[#e50914] hover:text-white transition-all"
                    >
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M18 6 6 18M6 6l12 12" />
                      </svg>
                    </button>
                  )}
                </article>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => scroll(1)}
            aria-label="Cuộn sang phải"
            className="flex absolute right-[2px] sm:right-[-12px] top-[34%] -translate-y-1/2 z-30 w-[28px] h-[56px] rounded-full border border-white/18 bg-black/70 hover:bg-black/95 hover:border-white/45 backdrop-blur-md text-white/90 hover:text-white items-center justify-center cursor-pointer transition-all duration-150 hover:scale-105 shadow-xl"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m9 18 6-6-6-6" />
            </svg>
          </button>
        </div>
      )}
    </section>
  );
}
