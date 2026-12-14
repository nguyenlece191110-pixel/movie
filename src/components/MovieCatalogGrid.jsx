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
                className={`px-[15px] py-[6px] rounded-full border text-[13px] cursor-pointer transition-colors duration-150 ${
                  isSelected
                    ? 'bg-white border-white text-[#141414] font-semibold'
                    : 'bg-transparent border-white/25 text-white/75 font-medium hover:border-white/70 hover:text-white'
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
            className="mt-[8px] px-[16px] py-[8px] rounded-[4px] border border-white/35 bg-transparent text-[13px] font-medium text-white cursor-pointer hover:border-white hover:bg-white/10 transition-colors"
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
            className="px-[26px] py-[10px] rounded-[4px] border border-white/35 bg-transparent text-[13.5px] font-medium text-white/90 cursor-pointer hover:border-white hover:bg-white/10 hover:text-white transition-colors"
          >
            Xem thêm phim ({movies.length - visibleCount} phim còn lại)
          </button>
        </div>
      )}
    </section>
  );
}
