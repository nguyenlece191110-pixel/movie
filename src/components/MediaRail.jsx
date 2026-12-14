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
      className="relative z-[2] w-full px-[20px] pt-[6px] pb-[56px] min-[621px]:px-[56px] min-[621px]:pt-[10px] min-[621px]:pb-[80px]"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-[16px] mb-[16px]">
        <h2 className="text-[20px] font-bold tracking-[-0.012em] m-0 text-[var(--text)]">
          Tập phim ({items.length})
        </h2>
      </div>

      {items.length === 0 ? (
        <div className="rounded-[5px] border border-[var(--hairline)] bg-[var(--surface)] px-[24px] py-[36px] text-center">
          <p className="text-[14px] text-[var(--text-2)] m-0">
            Đang cập nhật danh sách tập phim...
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 min-[621px]:grid-cols-2 min-[1001px]:grid-cols-4 gap-[16px]">
          {items.map((item) => (
            <article key={item.id} className="media-card group relative">
              <button
                type="button"
                onClick={() => onPlayItem(item)}
                className="w-full text-left bg-transparent border-0 p-0 cursor-pointer block"
              >
                <div className="media-card-shot card-shadow relative aspect-[16/9] rounded-[5px] overflow-hidden bg-[var(--surface-2)] transition-transform duration-[450ms] ease-cinema group-hover:-translate-y-[4px]">
                  <MovieAvatar
                    title={item.title}
                    posterUrl={item.posterUrl || fallbackPoster}
                    compact
                  />

                  <div className="absolute inset-0 z-[1] flex items-center justify-center bg-[rgba(6,6,8,0.18)] opacity-0 transition-opacity duration-300 ease-cinema group-hover:opacity-100">
                    <span className="w-[38px] h-[38px] rounded-full border border-[rgba(243,242,240,0.85)] bg-[rgba(6,6,8,0.6)] flex items-center justify-center text-[var(--text)]">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                        <path d="M7 4.6 19 12 7 19.4z" />
                      </svg>
                    </span>
                  </div>

                  <span className="absolute right-[8px] bottom-[8px] z-[2] bg-[rgba(6,6,8,0.78)] rounded-[3px] px-[6px] py-[2px] text-[11px] tracking-[0.04em] text-[var(--text)] tabular-nums">
                    {item.duration}
                  </span>
                </div>

                <h3 className="text-[13.5px] font-semibold mt-[11px] mb-[3px] tracking-[-0.005em] text-[var(--text)] transition-colors duration-[350ms] ease-cinema group-hover:text-[var(--accent)] truncate">
                  {item.title}
                </h3>
                <p className="text-[12px] text-[var(--text-3)] tracking-[0.04em] uppercase m-0 truncate">
                  {item.kind}
                </p>
              </button>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
