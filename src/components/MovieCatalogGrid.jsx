import React, { useEffect, useMemo, useRef, useState } from 'react';
import HoverPreviewCard from './HoverPreviewCard';
import { GENRE_FILTERS } from '../data/catalog';

const PAGE_SIZE = 24;

function GenreCarouselRow({
  title,
  items,
  selectedMovieId,
  onSelectMovie,
  onQuickPlayMovie,
  onSeeAll,
}) {
  const railRef = useRef(null);

  if (!items || items.length === 0) return null;

  const scroll = (dir) => {
    if (!railRef.current) return;
    railRef.current.scrollBy({
      left: dir * Math.max(360, railRef.current.clientWidth * 0.78),
      behavior: 'smooth',
    });
  };

  return (
    <div className="space-y-[14px]">
      <div className="flex items-baseline justify-between gap-[12px]">
        <div className="flex items-baseline gap-[10px] min-w-0">
          <h3 className="text-[19px] sm:text-[21px] font-bold tracking-[-0.012em] text-white m-0 truncate">
            {title}
          </h3>
          <span className="text-[12.5px] text-white/40 tabular-nums shrink-0">
            {items.length}
          </span>
        </div>

        {onSeeAll && (
          <button
            type="button"
            onClick={onSeeAll}
            className="bg-transparent border-0 p-0 text-[12.5px] font-semibold text-white/60 hover:text-white cursor-pointer inline-flex items-center gap-[3px] shrink-0 transition-colors"
          >
            <span>Xem tất cả</span>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m9 18 6-6-6-6" />
            </svg>
          </button>
        )}
      </div>

      <div className="relative group/row">
        <button
          type="button"
          onClick={() => scroll(-1)}
          aria-label={`Cuộn ${title} sang trái`}
          className="hidden sm:flex absolute left-[-16px] top-[38%] -translate-y-1/2 z-40 w-[34px] h-[96px] rounded-[6px] border-0 bg-black/75 hover:bg-black/92 text-white/85 hover:text-white items-center justify-center cursor-pointer opacity-0 group-hover/row:opacity-100 transition-opacity shadow-xl"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m15 18-6-6 6-6" />
          </svg>
        </button>

        <div
          ref={railRef}
          className="scrollbar-dark flex gap-[16px] overflow-x-auto pt-[8px] pb-[14px] snap-x snap-mandatory"
        >
          {items.map((movie) => (
            <div
              key={movie.id}
              className="shrink-0 w-[166px] sm:w-[190px] lg:w-[206px] snap-start"
            >
              <HoverPreviewCard
                movie={movie}
                isCurrent={movie.id === selectedMovieId}
                onSelectMovie={onSelectMovie}
                onQuickPlayMovie={onQuickPlayMovie}
              />
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={() => scroll(1)}
          aria-label={`Cuộn ${title} sang phải`}
          className="hidden sm:flex absolute right-[-16px] top-[38%] -translate-y-1/2 z-40 w-[34px] h-[96px] rounded-[6px] border-0 bg-black/75 hover:bg-black/92 text-white/85 hover:text-white items-center justify-center cursor-pointer opacity-0 group-hover/row:opacity-100 transition-opacity shadow-xl"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m9 18 6-6-6-6" />
          </svg>
        </button>
      </div>
    </div>
  );
}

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

  const genreRows = useMemo(() => {
    if (activeFilter !== 'all') return [];

    const byRating = [...movies].sort((a, b) => Number(b.rating || 0) - Number(a.rating || 0));
    const series = movies.filter((m) => m.category === 'series');
    const films = movies.filter((m) => m.category === 'films');
    const action = movies.filter(
      (m) => m.genre === 'action' || /hành động/i.test(m.genreLabel || '')
    );
    const thriller = movies.filter((m) => m.genre === 'thriller');
    const sciFi = movies.filter(
      (m) => m.genre === 'sci-fi' || /viễn tưởng/i.test(m.genreLabel || '')
    );
    const vietnam = movies.filter((m) => m.country === 'vietnam');
    const tokusatsu = movies.filter((m) => m.subgenre === 'tokusatsu');
    const animation = movies.filter((m) => m.genre === 'animation');
    const horror = movies.filter((m) => m.genre === 'horror');
    const comedy = movies.filter((m) => m.genre === 'comedy');
    const romance = movies.filter((m) => m.genre === 'romance');
    const drama = movies.filter((m) => m.genre === 'drama');

    return [
      { id: 'trending', title: 'Thịnh hành nhất', items: byRating.slice(0, 14) },
      { id: 'vietnam', title: 'Phim Việt Nam mới nhất', items: vietnam.slice(0, 18), filterId: 'vietnam' },
      { id: 'action', title: 'Hành động', items: action.slice(0, 18), filterId: 'action' },
      { id: 'thriller', title: 'Tâm lý · Trinh thám', items: thriller.slice(0, 18), filterId: 'thriller' },
      { id: 'horror', title: 'Kinh dị', items: horror.slice(0, 18), filterId: 'horror' },
      { id: 'comedy', title: 'Hài hước', items: comedy.slice(0, 18), filterId: 'comedy' },
      { id: 'romance', title: 'Tình cảm', items: romance.slice(0, 18), filterId: 'romance' },
      { id: 'sci-fi', title: 'Viễn tưởng', items: sciFi.slice(0, 18), filterId: 'sci-fi' },
      { id: 'animation', title: 'Hoạt hình · Anime', items: animation.slice(0, 18), filterId: 'animation' },
      { id: 'tokusatsu', title: 'Siêu nhân · Tokusatsu', items: tokusatsu.slice(0, 18), filterId: 'tokusatsu' },
      { id: 'series', title: 'Phim bộ nổi bật', items: series.slice(0, 18), filterId: 'series' },
      { id: 'films', title: 'Phim lẻ đáng xem', items: films.slice(0, 18), filterId: 'films' },
      { id: 'drama', title: 'Chính kịch', items: drama.slice(0, 18), filterId: 'drama' },
    ].filter((row) => row.items.length > 0);
  }, [movies, activeFilter]);

  const visibleMovies = movies.slice(0, visibleCount);
  const hasMore = visibleCount < movies.length;

  return (
    <section
      id="movie-catalog"
      aria-label="Thư viện phim và series"
      className="relative z-[2] w-full px-[20px] pt-[8px] pb-[84px] min-[621px]:px-[56px] min-[621px]:pb-[96px]"
    >
      {/* Header + Netflix category/genre filter pills */}
      <div className="flex flex-wrap items-center justify-between gap-[14px] mb-[26px]">
        <div>
          <h2 className="text-[20px] font-bold tracking-[-0.012em] m-0 text-[var(--text)]">
            {activeFilter === 'all' ? 'Khám phá theo thể loại' : `Thư viện phim (${movies.length})`}
          </h2>
          <p className="text-[12.5px] text-[var(--text-3)] m-0 mt-[3px]">
            {activeFilter === 'all'
              ? 'Cuộn ngang từng hàng thể loại hoặc chọn bộ lọc để xem toàn bộ'
              : 'Chọn phim để xem chi tiết trên Hero hoặc bấm nút phát để xem ngay'}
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

      {/* Netflix-style Genre Rows on Home ("all") view */}
      {activeFilter === 'all' ? (
        <div className="space-y-[36px]">
          {genreRows.map((row) => (
            <GenreCarouselRow
              key={row.id}
              title={row.title}
              items={row.items}
              selectedMovieId={selectedMovieId}
              onSelectMovie={onSelectMovie}
              onQuickPlayMovie={onQuickPlayMovie}
              onSeeAll={row.filterId ? () => onFilterChange(row.filterId) : undefined}
            />
          ))}
        </div>
      ) : movies.length === 0 ? (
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
        <>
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
        </>
      )}
    </section>
  );
}
