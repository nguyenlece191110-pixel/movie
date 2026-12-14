import React, { useEffect, useState } from 'react';
import HoverPreviewCard from './HoverPreviewCard';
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

        <div className="relative">
          {/* Subtle ambient light behind glass dock so refraction & translucency pop */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-x-[14px] -inset-y-[8px] rounded-full blur-lg opacity-75"
            style={{
              background:
                'radial-gradient(ellipse at 20% 50%, rgba(229, 9, 20, 0.34), transparent 52%), radial-gradient(ellipse at 55% 50%, rgba(56, 189, 248, 0.22), transparent 52%), radial-gradient(ellipse at 85% 50%, rgba(255, 255, 255, 0.16), transparent 50%)',
            }}
          />
          <div
            role="tablist"
            aria-label="Lọc thể loại phim"
            className="liquid-glass-dock relative inline-flex flex-wrap items-center gap-[4px] p-[4px] rounded-[20px] min-[621px]:rounded-full"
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
                className={`px-[15px] py-[7px] rounded-full text-[12.5px] tracking-[0.01em] cursor-pointer transition-all duration-300 ease-cinema ${
                  isSelected
                    ? 'liquid-glass-pill-active font-semibold'
                    : 'border border-transparent bg-transparent font-medium text-[rgba(243,242,240,0.72)] hover:text-[#ffffff] hover:bg-[rgba(255,255,255,0.08)]'
                }`}
              >
                {filter.label}
              </button>
            );
          })}
          </div>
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
        <div className="grid grid-cols-2 min-[621px]:grid-cols-3 min-[900px]:grid-cols-4 min-[1200px]:grid-cols-5 min-[1560px]:grid-cols-6 gap-x-[18px] gap-y-[28px]">
          {visibleMovies.map((movie) => (
            <HoverPreviewCard
              key={movie.id}
              movie={movie}
              isCurrent={movie.id === selectedMovieId}
              onSelectMovie={onSelectMovie}
              onQuickPlayMovie={onQuickPlayMovie}
            />
          ))}
        </div>
      )}

      {hasMore && (
        <div className="mt-[28px] flex justify-center">
          <button
            type="button"
            onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
            className="liquid-glass-btn px-[22px] py-[10px] rounded-full text-[12.5px] font-semibold tracking-[0.06em] uppercase text-[#ffffff] cursor-pointer transition-all duration-300 ease-cinema"
          >
            Xem thêm phim ({movies.length - visibleCount} phim còn lại)
          </button>
        </div>
      )}
    </section>
  );
}
