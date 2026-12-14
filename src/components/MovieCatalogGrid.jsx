import React, { useEffect, useState } from 'react';
import MovieAvatar from './MovieAvatar';
import { GENRE_FILTERS } from '../data/catalog';

const PAGE_SIZE = 24;

export default function MovieCatalogGrid({
  movies,
  selectedMovieId,
  activeFilter,
  onFilterChange,
  onSelectMovie,
  onQuickPlayMovie,
}) {
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [activeFilter, movies.length]);

  const visibleMovies = movies.slice(0, visibleCount);
  const hasMore = visibleCount < movies.length;
  return (
    <section
      id="movie-catalog"
      aria-label="Thư viện phim và series"
      className="relative z-[2] w-full px-[20px] pt-[8px] pb-[84px] min-[621px]:px-[56px] min-[621px]:pb-[96px]"
    >
      {/* Header + category/genre filter bar */}
      <div className="flex flex-wrap items-center justify-between gap-[14px] mb-[20px]">
        <div>
          <h2 className="text-[20px] font-bold tracking-[-0.012em] m-0 text-[var(--text)]">
            Thư viện phim ({movies.length})
          </h2>
          <p className="text-[12.5px] text-[var(--text-3)] m-0 mt-[3px]">
            Chọn phim để xem chi tiết trên Hero hoặc bấm nút phát để xem ngay
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Lọc thể loại phim"
          className="flex flex-wrap items-center gap-[8px]"
        >
          {GENRE_FILTERS.map((filter) => {
            const isSelected = activeFilter === filter.id;
            return (
              <button
                key={filter.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => onFilterChange(filter.id)}
                className={`px-[12px] py-[6px] rounded-[4px] border text-[12px] font-semibold tracking-[0.04em] cursor-pointer transition-all duration-300 ease-cinema ${
                  isSelected
                    ? 'border-[var(--accent)] bg-[rgba(51,191,174,0.14)] text-[var(--accent)]'
                    : 'border-[var(--hairline-soft)] bg-[var(--surface)] text-[var(--text-2)] hover:border-[var(--hairline)] hover:text-[var(--text)]'
                }`}
              >
                {filter.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Responsive 2 -> 3 -> 4 -> 6 column movie avatar grid */}
      {movies.length === 0 ? (
        <div className="rounded-[5px] border border-[var(--hairline)] bg-[var(--surface)] px-[24px] py-[40px] text-center">
          <p className="text-[14.5px] font-semibold text-[var(--text)] m-0 mb-[6px]">
            Không có phim nào trong danh mục này
          </p>
          <button
            type="button"
            onClick={() => onFilterChange('all')}
            className="mt-[8px] px-[14px] py-[8px] rounded-[4px] border border-[var(--accent)] bg-[rgba(51,191,174,0.14)] text-[12px] font-semibold uppercase tracking-[0.08em] text-[var(--accent)] cursor-pointer"
          >
            Xem tất cả phim
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 min-[621px]:grid-cols-3 min-[900px]:grid-cols-4 min-[1200px]:grid-cols-6 min-[1560px]:grid-cols-8 gap-[16px]">
          {visibleMovies.map((movie) => {
            const isCurrent = movie.id === selectedMovieId;
            return (
              <article key={movie.id} className="media-card group relative">
                {/* Main card click selects movie into Hero */}
                <button
                  type="button"
                  onClick={() => onSelectMovie(movie)}
                  className="w-full text-left bg-transparent border-0 p-0 cursor-pointer block"
                >
                  <div
                    className={`media-card-shot card-shadow relative aspect-[2/3] rounded-[5px] overflow-hidden bg-[var(--surface-2)] transition-transform duration-[450ms] ease-cinema group-hover:-translate-y-[4px] ${
                      isCurrent ? 'ring-1 ring-[var(--accent)]' : ''
                    }`}
                  >
                    <MovieAvatar
                      title={movie.category === 'series' ? movie.seriesName : movie.episodeTitle}
                      subtitle={movie.tagline}
                      posterUrl={movie.posterUrl}
                      posterTheme={movie.posterTheme}
                    />

                    {/* Top-left quality / episodes badge */}
                    <span className="absolute top-[8px] left-[8px] z-[2] px-[6px] py-[2px] rounded-[3px] bg-[rgba(6,6,8,0.82)] border border-[var(--hairline-soft)] text-[10.5px] font-semibold tracking-[0.05em] uppercase text-[var(--text)]">
                      {movie.badge}
                    </span>

                    {/* Top-right rating badge */}
                    <span className="absolute top-[8px] right-[8px] z-[2] px-[6px] py-[2px] rounded-[3px] bg-[rgba(6,6,8,0.82)] text-[10.5px] font-bold text-[var(--accent)] tabular-nums">
                      ★ {movie.rating}
                    </span>

                    {/* Currently viewing indicator */}
                    {isCurrent && (
                      <span className="absolute bottom-[8px] right-[8px] z-[2] px-[6px] py-[2px] rounded-[3px] bg-[var(--accent)] text-[#060608] text-[10px] font-extrabold tracking-[0.06em] uppercase">
                        Đang xem
                      </span>
                    )}
                  </div>

                  <h3
                    className={`text-[13.5px] font-semibold mt-[10px] mb-[2px] tracking-[-0.005em] truncate transition-colors duration-[350ms] ease-cinema ${
                      isCurrent
                        ? 'text-[var(--accent)]'
                        : 'text-[var(--text)] group-hover:text-[var(--accent)]'
                    }`}
                  >
                    {movie.category === 'series' ? movie.seriesName : movie.episodeTitle}
                  </h3>
                  <p className="text-[11.5px] text-[var(--text-3)] tracking-[0.03em] m-0 truncate">
                    {movie.year} · {movie.genreLabel}
                  </p>
                </button>

                {/* Quick play floating button on hover */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onQuickPlayMovie(movie);
                  }}
                  aria-label={`Phát ngay ${movie.seriesName}`}
                  title="Phát ngay"
                  className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-[68%] z-[3] w-[42px] h-[42px] rounded-full border border-[rgba(243,242,240,0.9)] bg-[rgba(6,6,8,0.72)] text-[var(--text)] flex items-center justify-center cursor-pointer opacity-0 pointer-events-none scale-95 transition-all duration-300 ease-cinema group-hover:opacity-100 group-hover:pointer-events-auto group-hover:scale-100 focus:opacity-100 focus:pointer-events-auto hover:bg-[rgba(51,191,174,0.24)] hover:border-[var(--accent)]"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M7 4.6 19 12 7 19.4z" />
                  </svg>
                </button>
              </article>
            );
          })}
        </div>
      )}

      {hasMore && (
        <div className="mt-[28px] flex justify-center">
          <button
            type="button"
            onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
            className="px-[20px] py-[10px] rounded-[5px] border border-[var(--hairline)] bg-[var(--surface)] text-[12.5px] font-semibold tracking-[0.08em] uppercase text-[var(--text)] cursor-pointer transition-all duration-300 ease-cinema hover:border-[var(--accent)] hover:text-[var(--accent)]"
          >
            Xem thêm phim ({movies.length - visibleCount} phim còn lại)
          </button>
        </div>
      )}
    </section>
  );
}
