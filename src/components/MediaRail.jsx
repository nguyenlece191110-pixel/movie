import React from 'react';
import MovieAvatar from './MovieAvatar';
import { formatTime } from '../utils/playerTime';

export default function MediaRail({
  historyItems = [],
  onResumeItem,
  onRemoveItem,
}) {
  return (
    <section
      id="media-rail"
      aria-label="Tiếp tục xem"
      className="relative z-[2] w-full px-[20px] pt-[8px] pb-[36px] min-[621px]:px-[56px] min-[621px]:pt-[12px] min-[621px]:pb-[48px]"
    >
      <div className="flex items-baseline justify-between gap-[16px] mb-[16px]">
        <h2 className="text-[20px] font-bold tracking-[-0.012em] m-0 text-white">
          Tiếp tục xem
          {historyItems.length > 0 && (
            <span className="ml-[8px] text-[13.5px] font-medium text-white/45 tabular-nums">
              {historyItems.length}
            </span>
          )}
        </h2>
      </div>

      {historyItems.length === 0 ? (
        <div className="rounded-[6px] border border-white/10 bg-[#141414]/80 px-[24px] py-[28px] text-center">
          <p className="text-[14px] text-white/60 m-0">
            Chưa có phim đã xem. Bấm phát một bộ phim để tự động lưu vị trí xem dở tại đây.
          </p>
        </div>
      ) : (
        <div className="scrollbar-dark flex gap-[14px] overflow-x-auto pb-[12px] snap-x snap-mandatory">
          {historyItems.map((entry) => {
            const key = entry.movieId || entry.streamUrl;
            const pct = Math.min(100, Math.max(entry.currentTime > 0 ? 4 : 0, entry.percent || 0));
            const timeLabel =
              entry.duration > 0
                ? `${formatTime(entry.currentTime)} / ${formatTime(entry.duration)}`
                : entry.currentTime > 0
                  ? formatTime(entry.currentTime)
                  : 'Mới bắt đầu';

            return (
              <article
                key={key}
                className="group relative shrink-0 w-[240px] sm:w-[272px] lg:w-[292px] snap-start"
              >
                <button
                  type="button"
                  onClick={() => onResumeItem(entry)}
                  className="w-full text-left bg-transparent border-0 p-0 cursor-pointer block"
                >
                  <div className="relative aspect-[16/9] rounded-[6px] overflow-hidden bg-[#141414] border border-white/10 transition-all duration-300 ease-cinema group-hover:scale-[1.03] group-hover:border-white/30 group-hover:shadow-[0_18px_36px_-12px_rgba(0,0,0,0.85)]">
                    <MovieAvatar
                      title={entry.seriesName}
                      posterUrl={entry.backdropUrl || entry.posterUrl}
                      compact
                    />

                    {/* Bottom scrim for legibility */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-[55%] bg-gradient-to-t from-black/88 via-black/30 to-transparent"
                    />

                    {/* Center play-to-resume button on hover */}
                    <div className="absolute inset-0 z-[1] flex items-center justify-center bg-black/25 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                      <span className="w-[44px] h-[44px] rounded-full border border-white/85 bg-black/55 backdrop-blur-sm flex items-center justify-center text-white transition-transform duration-200 group-hover:scale-105 group-hover:bg-[#e50914] group-hover:border-[#e50914]">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                          <path d="M7 4.6 19 12 7 19.4z" />
                        </svg>
                      </span>
                    </div>

                    {/* Exact timestamp badge */}
                    <span className="absolute left-[10px] bottom-[10px] z-[2] px-[7px] py-[2px] rounded-[3px] bg-black/78 backdrop-blur-sm text-[11px] font-medium text-white/95 tabular-nums">
                      {timeLabel}
                    </span>

                    {/* Percentage badge */}
                    {entry.duration > 0 && (
                      <span className="absolute right-[10px] bottom-[10px] z-[2] text-[10.5px] font-bold text-white/85 tabular-nums">
                        {pct}%
                      </span>
                    )}

                    {/* Signature Netflix red progress bar */}
                    <div
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-[3px] bg-white/25 z-[3]"
                    >
                      <div
                        style={{ width: `${pct}%` }}
                        className="h-full bg-[#e50914]"
                      />
                    </div>
                  </div>

                  <div className="pt-[9px] px-[2px]">
                    <h3 className="text-[14px] font-semibold m-0 text-white/92 group-hover:text-white truncate transition-colors duration-200">
                      {entry.seriesName}
                    </h3>
                    <p className="text-[12px] text-white/50 m-0 mt-[2px] truncate">
                      {entry.episodeTitle ? `${entry.episodeTitle} · ` : ''}
                      {entry.duration > 0 ? `Đã xem ${pct}%` : 'Tiếp tục xem'}
                    </p>
                  </div>
                </button>

                {/* Remove from history button on hover */}
                {onRemoveItem && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onRemoveItem(entry);
                    }}
                    aria-label={`Xóa ${entry.seriesName} khỏi lịch sử xem`}
                    title="Xóa khỏi Tiếp tục xem"
                    className="absolute top-[8px] right-[8px] z-[4] w-[28px] h-[28px] rounded-full bg-black/72 border border-white/25 text-white/80 flex items-center justify-center cursor-pointer opacity-0 group-hover:opacity-100 hover:bg-[#e50914] hover:border-[#e50914] hover:text-white transition-all"
                  >
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M18 6 6 18M6 6l12 12" />
                    </svg>
                  </button>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
