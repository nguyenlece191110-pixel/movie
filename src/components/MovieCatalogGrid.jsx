import React, { useEffect, useMemo, useRef, useState } from 'react';
import HoverPreviewCard from './HoverPreviewCard';
import NetflixHoverModal from './NetflixHoverModal';
import { GENRE_FILTERS, pickUniqueTopMovies } from '../data/catalog';

const PAGE_SIZE = 24;

function LandscapePreviewCard({
  movie,
  isCurrent,
  isTopTen = false,
  isInWatchlist = false,
  onSelectMovie,
  onQuickPlayMovie,
  onToggleWatchlistMovie,
}) {
  const cardRef = useRef(null);
  const openTimerRef = useRef(null);
  const closeTimerRef = useRef(null);
  const [hoverRect, setHoverRect] = useState(null);

  const displayTitle = movie.category === 'series' ? movie.seriesName : movie.episodeTitle;
  const thumbUrl = movie.backdropUrl || movie.posterUrl || '';

  const clearTimers = () => {
    if (openTimerRef.current) {
      clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  useEffect(() => clearTimers, []);

  useEffect(() => {
    if (!hoverRect) return;
    const handleDismiss = () => setHoverRect(null);
    window.addEventListener('scroll', handleDismiss, true);
    window.addEventListener('resize', handleDismiss);
    return () => {
      window.removeEventListener('scroll', handleDismiss, true);
      window.removeEventListener('resize', handleDismiss);
    };
  }, [hoverRect]);

  const handleMouseEnter = () => {
    if (typeof window !== 'undefined' && window.matchMedia('(hover: none)').matches) return;
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    if (hoverRect) return;
    openTimerRef.current = setTimeout(() => {
      if (cardRef.current) {
        setHoverRect(cardRef.current.getBoundingClientRect());
      }
    }, 300);
  };

  const handleMouseLeave = () => {
    if (openTimerRef.current) {
      clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }
    closeTimerRef.current = setTimeout(() => {
      setHoverRect(null);
    }, 120);
  };

  const handleKeepOpen = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  return (
    <article
      ref={cardRef}
      className="group relative shrink-0 w-[238px] sm:w-[272px] lg:w-[296px] snap-start"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <button
        type="button"
        onClick={() => onSelectMovie(movie)}
        className="w-full text-left bg-transparent border-0 p-0 cursor-pointer block"
      >
        <div
          className={`relative aspect-[16/9] rounded-[8px] overflow-hidden bg-[#18181b] border transition-colors shadow-[0_10px_28px_-12px_rgba(0,0,0,0.85)] ${
            isCurrent
              ? 'border-white/80 ring-1 ring-white/50'
              : 'border-white/8 group-hover:border-white/30'
          }`}
        >
          {thumbUrl && (
            <img
              src={thumbUrl}
              alt={displayTitle}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover object-[50%_26%]"
            />
          )}

          {/* Bottom title gradient scrim */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[62%] bg-gradient-to-t from-black/88 via-black/32 to-transparent"
          />

          {/* Tiny red TOP 10 corner badge */}
          {isTopTen && (
            <span className="absolute top-0 left-[8px] z-[2] px-[5px] py-[4px] rounded-b-[3px] bg-[#e50914] text-white text-[8.5px] font-black leading-[1.05] text-center tracking-[0.02em] shadow">
              TOP
              <br />
              10
            </span>
          )}

          {/* Overlaid crisp movie title */}
          <h3
            title={displayTitle}
            className="absolute left-[12px] right-[12px] bottom-[10px] z-[2] text-[15px] sm:text-[16px] font-extrabold tracking-[-0.015em] leading-[1.15] text-white m-0 line-clamp-2 drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)]"
          >
            {displayTitle}
          </h3>
        </div>
      </button>

      {hoverRect && (
        <NetflixHoverModal
          movie={movie}
          anchorRect={hoverRect}
          isInWatchlist={isInWatchlist}
          isTopTen={isTopTen}
          onKeepOpen={handleKeepOpen}
          onClose={handleMouseLeave}
          onPlay={(m) => {
            setHoverRect(null);
            onQuickPlayMovie(m);
          }}
          onToggleWatchlist={(m) => onToggleWatchlistMovie?.(m)}
          onMoreInfo={(m) => {
            setHoverRect(null);
            onSelectMovie(m);
          }}
        />
      )}
    </article>
  );
}

function TopTenRow({ items, onSelectMovie }) {
  const railRef = useRef(null);
  if (!items || items.length === 0) return null;

  const scroll = (dir) => {
    railRef.current?.scrollBy({
      left: dir * Math.max(360, railRef.current.clientWidth * 0.78),
      behavior: 'smooth',
    });
  };

  return (
    <div className="space-y-[10px]">
      <h3 className="text-[19px] sm:text-[21px] font-bold tracking-[-0.012em] text-white m-0">
        Top 10 Phim thịnh hành hôm nay
      </h3>

      <div className="relative group/top">
        <button
          type="button"
          onClick={() => scroll(-1)}
          aria-label="Cuộn Top 10 sang trái"
          className="flex absolute left-[2px] sm:left-[-32px] top-1/2 -translate-y-1/2 z-40 w-[26px] h-[52px] rounded-full border border-white/15 bg-black/75 hover:bg-black/95 hover:border-white/40 backdrop-blur-md text-white/85 hover:text-white items-center justify-center cursor-pointer transition-all duration-150 hover:scale-105 shadow-xl opacity-0 group-hover/top:opacity-100 focus:opacity-100"
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m15 18-6-6 6-6" />
          </svg>
        </button>

        <div
          ref={railRef}
          className="scrollbar-dark flex items-center gap-[10px] sm:gap-[16px] overflow-x-auto pl-0 pr-[16px] pt-[6px] pb-[8px] snap-x snap-mandatory"
        >
          {items.map((movie, idx) => {
            const rank = idx + 1;
            const title = movie.category === 'series' ? movie.seriesName : movie.episodeTitle;
            const showNewTag = Number(movie.year) >= 2025;
            const isDouble = rank >= 10;
            const svgViewBox = isDouble ? '0 0 184 200' : rank === 1 ? '0 0 86 200' : '0 0 124 200';
            const svgWidthClass = isDouble ? 'w-[144px] sm:w-[162px]' : rank === 1 ? 'w-[68px] sm:w-[76px]' : 'w-[98px] sm:w-[110px]';

            return (
              <button
                key={movie.id}
                type="button"
                onClick={() => onSelectMovie(movie)}
                aria-label={`Hạng ${rank}: ${title}`}
                className="group relative shrink-0 snap-start bg-transparent border-0 p-0 cursor-pointer flex items-stretch transition-transform duration-200 ease-cinema hover:scale-[1.03] hover:z-20"
              >
                {/* Sleek thin-outlined Netflix numeral locked flush to poster height */}
                <svg
                  aria-hidden="true"
                  viewBox={svgViewBox}
                  preserveAspectRatio="xMaxYMid meet"
                  className={`select-none pointer-events-none h-[172px] sm:h-[192px] ${svgWidthClass} shrink-0 mr-[-18px] sm:mr-[-22px] z-0 overflow-visible`}
                >
                  <text
                    x={isDouble ? '181' : rank === 1 ? '83' : '121'}
                    y="196"
                    textAnchor="end"
                    fill="#0b0b0e"
                    stroke="rgba(130, 130, 138, 0.62)"
                    strokeWidth="2.4"
                    strokeLinejoin="round"
                    paintOrder="stroke"
                    fontFamily='"Helvetica Neue", Arial, sans-serif'
                    fontWeight="700"
                    fontSize={isDouble ? '254' : '270'}
                    letterSpacing={isDouble ? '-16' : '-6'}
                  >
                    {rank}
                  </text>
                </svg>

                <div className="relative z-10 w-[115px] sm:w-[128px] h-[172px] sm:h-[192px] rounded-[8px] overflow-hidden bg-[#18181b] border border-white/10 group-hover:border-white/40 shadow-[0_12px_26px_rgba(0,0,0,0.85)] transition-colors">
                  <img
                    src={movie.posterUrl}
                    alt={title}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover"
                  />
                  {showNewTag && (
                    <span className="absolute bottom-0 left-1/2 -translate-x-1/2 whitespace-nowrap px-[8px] py-[2px] rounded-t-[3px] bg-[#e50914] text-white text-[9.5px] font-bold tracking-[0.01em] shadow">
                      Mới thêm
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => scroll(1)}
          aria-label="Cuộn Top 10 sang phải"
          className="flex absolute right-[2px] sm:right-[-32px] top-1/2 -translate-y-1/2 z-40 w-[26px] h-[52px] rounded-full border border-white/15 bg-black/75 hover:bg-black/95 hover:border-white/40 backdrop-blur-md text-white/85 hover:text-white items-center justify-center cursor-pointer transition-all duration-150 hover:scale-105 shadow-xl opacity-0 group-hover/top:opacity-100 focus:opacity-100"
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m9 18 6-6-6-6" />
          </svg>
        </button>
      </div>
    </div>
  );
}

function LandscapeCarouselRow({
  title,
  items,
  selectedMovieId,
  topTenIds,
  watchlistSet,
  onSelectMovie,
  onQuickPlayMovie,
  onToggleWatchlistMovie,
  onSeeAll,
}) {
  const railRef = useRef(null);
  if (!items || items.length === 0) return null;

  const scroll = (dir) => {
    railRef.current?.scrollBy({
      left: dir * Math.max(360, railRef.current.clientWidth * 0.78),
      behavior: 'smooth',
    });
  };

  return (
    <div className="space-y-[12px]">
      <div className="flex items-baseline justify-between gap-[12px]">
        <button
          type="button"
          onClick={onSeeAll}
          className="group/title bg-transparent border-0 p-0 text-left inline-flex items-baseline gap-[8px] cursor-pointer"
        >
          <h3 className="text-[19px] sm:text-[21px] font-bold tracking-[-0.012em] text-white m-0">
            {title}
          </h3>
          {onSeeAll && (
            <span className="text-[12.5px] font-semibold text-white/0 group-hover/title:text-white/75 transition-colors inline-flex items-center gap-[2px]">
              Khám phá thêm ›
            </span>
          )}
        </button>
      </div>

      <div className="relative group/row">
        <button
          type="button"
          onClick={() => scroll(-1)}
          aria-label={`Cuộn ${title} sang trái`}
          className="flex absolute left-[2px] sm:left-[-12px] top-1/2 -translate-y-1/2 z-40 w-[28px] h-[56px] rounded-full border border-white/18 bg-black/70 hover:bg-black/95 hover:border-white/45 backdrop-blur-md text-white/90 hover:text-white items-center justify-center cursor-pointer transition-all duration-150 hover:scale-105 shadow-xl"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m15 18-6-6 6-6" />
          </svg>
        </button>

        <div
          ref={railRef}
          className="scrollbar-dark flex gap-[10px] sm:gap-[12px] overflow-x-auto pt-[6px] pb-[10px] snap-x snap-mandatory"
        >
          {items.map((movie) => (
            <LandscapePreviewCard
              key={movie.id}
              movie={movie}
              isCurrent={movie.id === selectedMovieId}
              isTopTen={topTenIds.has(movie.id)}
              isInWatchlist={watchlistSet?.has(movie.id)}
              onSelectMovie={onSelectMovie}
              onQuickPlayMovie={onQuickPlayMovie}
              onToggleWatchlistMovie={onToggleWatchlistMovie}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={() => scroll(1)}
          aria-label={`Cuộn ${title} sang phải`}
          className="flex absolute right-[2px] sm:right-[-12px] top-1/2 -translate-y-1/2 z-40 w-[28px] h-[56px] rounded-full border border-white/18 bg-black/70 hover:bg-black/95 hover:border-white/45 backdrop-blur-md text-white/90 hover:text-white items-center justify-center cursor-pointer transition-all duration-150 hover:scale-105 shadow-xl"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m9 18 6-6-6-6" />
          </svg>
        </button>
      </div>
    </div>
  );
}

function SpotlightCollectionRow({
  items,
  selectedMovieId,
  topTenIds,
  watchlistSet,
  onSelectMovie,
  onQuickPlayMovie,
  onToggleWatchlistMovie,
  onExploreAll,
}) {
  const railRef = useRef(null);
  if (!items || items.length === 0) return null;

  const scroll = (dir) => {
    railRef.current?.scrollBy({
      left: dir * Math.max(320, railRef.current.clientWidth * 0.75),
      behavior: 'smooth',
    });
  };

  return (
    <div
      className="relative -mx-[14px] min-[621px]:-mx-[40px] px-[14px] min-[621px]:px-[40px] py-[44px] sm:py-[56px] overflow-hidden"
      style={{
        background:
          'radial-gradient(ellipse 65% 88% at 24% 50%, rgba(194, 124, 24, 0.34) 0%, rgba(112, 66, 14, 0.24) 38%, rgba(11, 11, 14, 0.94) 76%), linear-gradient(180deg, #0b0b0e 0%, rgba(28, 18, 8, 0.45) 18%, rgba(28, 18, 8, 0.45) 82%, #0b0b0e 100%)',
      }}
    >
      <div className="relative z-10 flex flex-col lg:flex-row lg:items-center gap-[28px] lg:gap-[36px]">
        {/* Left editorial metallic gold lockup */}
        <div className="lg:w-[270px] shrink-0 text-center flex flex-col items-center">
          <div
            className="text-[30px] sm:text-[34px] font-semibold tracking-[0.06em] uppercase leading-[1.06] select-none"
            style={{
              fontFamily: 'Georgia, "Times New Roman", serif',
              background: 'linear-gradient(180deg, #fef3c7 0%, #eab354 52%, #a16207 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            LUMIFLIX
            <br />
            SPOTLIGHT
          </div>

          <div className="w-full max-w-[220px] flex items-center gap-[8px] my-[10px]">
            <span className="h-px flex-1 bg-[#eab354]/45" />
            <span className="text-[9.5px] font-semibold tracking-[0.18em] uppercase text-[#fde68a]/90 whitespace-nowrap">
              Tuyển tập đề cử
            </span>
            <span className="h-px flex-1 bg-[#eab354]/45" />
          </div>

          <p className="text-[13px] leading-[1.5] text-white/80 m-0 mb-[18px] max-w-[250px]">
            Mùa phim đỉnh cao bắt đầu tại đây. Khám phá các bộ phim và series đột phá được yêu thích nhất.
          </p>

          <button
            type="button"
            onClick={onExploreAll}
            className="h-[40px] px-[22px] rounded-full border-0 bg-white text-[#111] text-[13px] font-bold cursor-pointer transition-all duration-150 hover:bg-white/90 active:scale-[0.98] shadow-lg"
          >
            Khám phá tất cả
          </button>
        </div>

        {/* Right horizontal 16:9 card strip */}
        <div className="relative flex-1 min-w-0">
          <button
            type="button"
            onClick={() => scroll(-1)}
            aria-label="Cuộn Spotlight sang trái"
            className="flex absolute left-[2px] sm:left-[-12px] top-1/2 -translate-y-1/2 z-40 w-[28px] h-[56px] rounded-full border border-white/18 bg-black/70 hover:bg-black/95 hover:border-white/45 backdrop-blur-md text-white/90 hover:text-white items-center justify-center cursor-pointer transition-all duration-150 hover:scale-105 shadow-xl"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m15 18-6-6 6-6" />
            </svg>
          </button>

          <div
            ref={railRef}
            className="scrollbar-dark flex gap-[12px] overflow-x-auto pt-[6px] pb-[8px] snap-x snap-mandatory"
          >
            {items.map((movie) => (
              <LandscapePreviewCard
                key={movie.id}
                movie={movie}
                isCurrent={movie.id === selectedMovieId}
                isTopTen={topTenIds.has(movie.id)}
                isInWatchlist={watchlistSet?.has(movie.id)}
                onSelectMovie={onSelectMovie}
                onQuickPlayMovie={onQuickPlayMovie}
                onToggleWatchlistMovie={onToggleWatchlistMovie}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={() => scroll(1)}
            aria-label="Cuộn Spotlight sang phải"
            className="flex absolute right-[2px] sm:right-[-12px] top-1/2 -translate-y-1/2 z-40 w-[28px] h-[56px] rounded-full border border-white/18 bg-black/70 hover:bg-black/95 hover:border-white/45 backdrop-blur-md text-white/90 hover:text-white items-center justify-center cursor-pointer transition-all duration-150 hover:scale-105 shadow-xl"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m9 18 6-6-6-6" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}

export default function MovieCatalogGrid({
  movies,
  selectedMovieId,
  activeFilter,
  watchlistIds = [],
  onFilterChange,
  onSelectMovie,
  onQuickPlayMovie,
  onToggleWatchlistMovie,
  continueWatchingSlot = null,
}) {
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const watchlistSet = useMemo(() => new Set(watchlistIds), [watchlistIds]);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [activeFilter, movies.length]);

  const topTenItems = useMemo(() => pickUniqueTopMovies(movies, 10), [movies]);

  const topTenIds = useMemo(() => new Set(topTenItems.map((m) => m.id)), [topTenItems]);

  const spotlightItems = useMemo(() => {
    return [...movies]
      .filter((m) => (m.backdropUrl || m.posterUrl) && Number(m.rating || 0) >= 7.8)
      .sort((a, b) => Number(b.year || 0) - Number(a.year || 0) || Number(b.rating || 0) - Number(a.rating || 0))
      .slice(0, 12);
  }, [movies]);

  const genreRows = useMemo(() => {
    if (activeFilter !== 'all') return [];

    const series = movies.filter((m) => m.category === 'series');
    const films = movies.filter((m) => m.category === 'films');
    const action = movies.filter((m) => m.genre === 'action');
    const thriller = movies.filter((m) => m.genre === 'thriller');
    const sciFi = movies.filter((m) => m.genre === 'sci-fi');
    const vietnam = movies.filter((m) => m.country === 'vietnam');
    const tokusatsu = movies.filter((m) => m.subgenre === 'tokusatsu');
    const counterTerror = movies.filter((m) => m.subgenre === 'counter-terror');
    const animation = movies.filter((m) => m.genre === 'animation');
    const horror = movies.filter((m) => m.genre === 'horror');
    const comedy = movies.filter((m) => m.genre === 'comedy');
    const romance = movies.filter((m) => m.genre === 'romance');
    const drama = movies.filter((m) => m.genre === 'drama');

    return [
      { id: 'series', title: 'Phim bộ Châu Á & Quốc tế', items: series.slice(0, 16), filterId: 'series' },
      { id: 'vietnam', title: 'Phim Việt Nam mới nhất', items: vietnam.slice(0, 16), filterId: 'vietnam' },
      { id: 'films', title: 'Mới trên LUMIFLIX', items: films.slice(0, 16), filterId: 'films' },
      { id: 'action', title: 'Hành động kịch tính', items: action.slice(0, 16), filterId: 'action' },
      { id: 'counter-terror', title: 'Chống khủng bố & Tội phạm', items: counterTerror.slice(0, 19), filterId: 'counter-terror' },
      { id: 'romance', title: 'Tình cảm lãng mạn', items: romance.slice(0, 16), filterId: 'romance' },
      { id: 'thriller', title: 'Tâm lý · Trinh thám', items: thriller.slice(0, 16), filterId: 'thriller' },
      { id: 'horror', title: 'Kinh dị rùng rợn', items: horror.slice(0, 16), filterId: 'horror' },
      { id: 'comedy', title: 'Hài hước giải trí', items: comedy.slice(0, 16), filterId: 'comedy' },
      { id: 'sci-fi', title: 'Viễn tưởng & Kỳ ảo', items: sciFi.slice(0, 16), filterId: 'sci-fi' },
      { id: 'animation', title: 'Hoạt hình · Anime', items: animation.slice(0, 16), filterId: 'animation' },
      { id: 'tokusatsu', title: 'Siêu nhân · Tokusatsu', items: tokusatsu.slice(0, 16), filterId: 'tokusatsu' },
      { id: 'drama', title: 'Chính kịch đặc sắc', items: drama.slice(0, 16), filterId: 'drama' },
    ].filter((row) => row.items.length > 0);
  }, [movies, activeFilter]);

  const visibleMovies = movies.slice(0, visibleCount);
  const hasMore = visibleCount < movies.length;

  return (
    <section
      id="movie-catalog"
      aria-label="Thư viện phim và series"
      className="lumiflix-ambient-bg relative z-[2] w-full px-[14px] min-[621px]:px-[40px] pt-[8px] pb-[84px] min-[621px]:pb-[96px]"
    >
      {/* Fixed drifting ambient cinema glows & subtle film grain */}
      <div aria-hidden="true" className="lumiflix-ambient-orb lumiflix-ambient-orb-crimson" />
      <div aria-hidden="true" className="lumiflix-ambient-orb lumiflix-ambient-orb-blue" />
      <div aria-hidden="true" className="lumiflix-ambient-grain" />

      <div className="relative z-[2]">
      {/* On filtered tabs, show header + filter pills at top. On Home ('all'), flow directly into Top 10 + 16:9 rows like Netflix. */}
      {activeFilter !== 'all' && (
        <div className="flex flex-wrap items-center justify-between gap-[14px] mb-[22px]">
          <h2 className="text-[20px] font-bold tracking-[-0.012em] m-0 text-white">
            Thư viện phim ({movies.length})
          </h2>

          <div
            role="tablist"
            aria-label="Lọc thể loại phim"
            className="flex flex-wrap items-center gap-[6px]"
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
                  className={`px-[13px] py-[5px] rounded-full border text-[12px] cursor-pointer transition-colors duration-150 ${
                    isSelected
                      ? 'bg-white border-white text-[#141414] font-semibold'
                      : 'bg-transparent border-white/20 text-white/75 font-medium hover:border-white/70 hover:text-white'
                  }`}
                >
                  {filter.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 2026 Netflix Home View: Top 10 pulled right up under Hero, then Tiếp tục xem & 16:9 rows */}
      {activeFilter === 'all' ? (
        <div className="space-y-[28px] sm:space-y-[32px]">
          <TopTenRow items={topTenItems} onSelectMovie={onSelectMovie} />

          {genreRows.slice(0, 2).map((row) => (
            <LandscapeCarouselRow
              key={row.id}
              title={row.title}
              items={row.items}
              selectedMovieId={selectedMovieId}
              topTenIds={topTenIds}
              watchlistSet={watchlistSet}
              onSelectMovie={onSelectMovie}
              onQuickPlayMovie={onQuickPlayMovie}
              onToggleWatchlistMovie={onToggleWatchlistMovie}
              onSeeAll={row.filterId ? () => onFilterChange(row.filterId) : undefined}
            />
          ))}

          {/* Compact left-aligned genre filter strip below first fold */}
          <div
            role="tablist"
            aria-label="Lọc thể loại phim"
            className="scrollbar-dark flex items-center gap-[6px] overflow-x-auto pt-[2px] pb-[2px]"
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
                  className={`shrink-0 px-[13px] py-[5px] rounded-full border text-[12px] cursor-pointer transition-colors duration-150 ${
                    isSelected
                      ? 'bg-white border-white text-[#141414] font-semibold'
                      : 'bg-transparent border-white/20 text-white/75 font-medium hover:border-white/70 hover:text-white'
                  }`}
                >
                  {filter.label}
                </button>
              );
            })}
          </div>

          {continueWatchingSlot}

          <SpotlightCollectionRow
            items={spotlightItems}
            selectedMovieId={selectedMovieId}
            topTenIds={topTenIds}
            watchlistSet={watchlistSet}
            onSelectMovie={onSelectMovie}
            onQuickPlayMovie={onQuickPlayMovie}
            onToggleWatchlistMovie={onToggleWatchlistMovie}
            onExploreAll={() => onFilterChange('series')}
          />

          {genreRows.slice(2).map((row) => (
            <LandscapeCarouselRow
              key={row.id}
              title={row.title}
              items={row.items}
              selectedMovieId={selectedMovieId}
              topTenIds={topTenIds}
              watchlistSet={watchlistSet}
              onSelectMovie={onSelectMovie}
              onQuickPlayMovie={onQuickPlayMovie}
              onToggleWatchlistMovie={onToggleWatchlistMovie}
              onSeeAll={row.filterId ? () => onFilterChange(row.filterId) : undefined}
            />
          ))}
        </div>
      ) : movies.length === 0 ? (
        <div className="rounded-[6px] border border-white/10 bg-[#141414] px-[24px] py-[40px] text-center">
          <p className="text-[14.5px] font-semibold text-white m-0 mb-[6px]">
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
      </div>
    </section>
  );
}
