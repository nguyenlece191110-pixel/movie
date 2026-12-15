import React, { useEffect, useMemo, useRef, useState } from 'react';
import HoverPreviewCard from './HoverPreviewCard';
import { GENRE_FILTERS } from '../data/catalog';
import { useHlsPreview } from '../utils/useHlsPreview';

const PAGE_SIZE = 24;

function LandscapePreviewCard({
  movie,
  isCurrent,
  isTopTen = false,
  onSelectMovie,
  onQuickPlayMovie,
}) {
  const [isHovered, setIsHovered] = useState(false);
  const [previewActive, setPreviewActive] = useState(false);
  const hoverTimerRef = useRef(null);
  const videoRef = useRef(null);

  const displayTitle = movie.category === 'series' ? movie.seriesName : movie.episodeTitle;
  const thumbUrl = movie.backdropUrl || movie.posterUrl || '';
  const streamUrl = movie.streamUrl || movie.episodes?.[0]?.streamUrl || '';

  useEffect(() => {
    if (!isHovered) {
      if (hoverTimerRef.current) {
        clearTimeout(hoverTimerRef.current);
        hoverTimerRef.current = null;
      }
      setPreviewActive(false);
      return;
    }
    if (!streamUrl) return;
    hoverTimerRef.current = setTimeout(() => setPreviewActive(true), 280);
    return () => {
      if (hoverTimerRef.current) {
        clearTimeout(hoverTimerRef.current);
        hoverTimerRef.current = null;
      }
    };
  }, [isHovered, streamUrl]);

  const { isPlaying, failed } = useHlsPreview({
    videoRef,
    streamUrl,
    active: previewActive,
    isMuted: true,
    seekOffsetSeconds: 28,
    preferLowQuality: true,
    maxDurationSeconds: 20,
  });

  return (
    <article
      className="group relative shrink-0 w-[238px] sm:w-[272px] lg:w-[296px] snap-start transition-transform duration-200 ease-cinema hover:scale-[1.04] hover:z-30"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <button
        type="button"
        onClick={() => onSelectMovie(movie)}
        className="w-full text-left bg-transparent border-0 p-0 cursor-pointer block"
      >
        <div
          className={`relative aspect-[16/9] rounded-[10px] overflow-hidden bg-[#18181b] border transition-colors shadow-[0_10px_28px_-12px_rgba(0,0,0,0.85)] ${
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

          {previewActive && !failed && (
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

          {/* Bottom title gradient scrim */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[62%] bg-gradient-to-t from-black/88 via-black/32 to-transparent"
          />

          {/* Iconic tiny red TOP 10 corner badge (matches screenshot) */}
          {isTopTen && (
            <span className="absolute top-[0px] left-[8px] z-[2] px-[5px] py-[4px] rounded-b-[3px] bg-[#e50914] text-white text-[8.5px] font-black leading-[1.05] text-center tracking-[0.02em] shadow">
              TOP
              <br />
              10
            </span>
          )}

          {/* Overlaid crisp movie title */}
          <h3
            title={displayTitle}
            className="absolute left-[12px] right-[44px] bottom-[10px] z-[2] text-[15px] sm:text-[16px] font-extrabold tracking-[-0.015em] leading-[1.15] text-white m-0 line-clamp-2 drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)]"
          >
            {displayTitle}
          </h3>

          {/* Compact hover quick-play button */}
          <span
            role="button"
            tabIndex={-1}
            aria-label={`Phát ngay ${displayTitle}`}
            onClick={(e) => {
              e.stopPropagation();
              onQuickPlayMovie(movie);
            }}
            className="absolute right-[10px] bottom-[10px] z-[3] w-[30px] h-[30px] rounded-full bg-white text-[#111] flex items-center justify-center opacity-0 scale-90 group-hover:opacity-100 group-hover:scale-100 transition-all duration-150 shadow-lg hover:bg-[#e50914] hover:text-white"
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M7 4.6 19 12 7 19.4z" />
            </svg>
          </span>
        </div>
      </button>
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
          className="flex absolute left-[2px] sm:left-[-12px] top-1/2 -translate-y-1/2 z-40 w-[28px] h-[56px] rounded-full border border-white/18 bg-black/70 hover:bg-black/95 hover:border-white/45 backdrop-blur-md text-white/90 hover:text-white items-center justify-center cursor-pointer transition-all duration-150 hover:scale-105 shadow-xl"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m15 18-6-6 6-6" />
          </svg>
        </button>

        <div
          ref={railRef}
          className="scrollbar-dark flex items-center gap-[18px] sm:gap-[26px] overflow-x-auto pl-[34px] sm:pl-[30px] pr-[20px] pt-[10px] pb-[14px] snap-x snap-mandatory"
        >
          {items.map((movie, idx) => {
            const rank = idx + 1;
            const title = movie.category === 'series' ? movie.seriesName : movie.episodeTitle;
            const showNewTag = Number(movie.year) >= 2025;
            const isDouble = rank >= 10;
            const svgViewBox = isDouble ? '0 0 185 200' : rank === 1 ? '0 0 92 200' : '0 0 128 200';
            const svgWidthClass = isDouble ? 'w-[168px] sm:w-[196px]' : rank === 1 ? 'w-[84px] sm:w-[98px]' : 'w-[118px] sm:w-[136px]';

            return (
              <button
                key={movie.id}
                type="button"
                onClick={() => onSelectMovie(movie)}
                aria-label={`Hạng ${rank}: ${title}`}
                className="group relative shrink-0 snap-start bg-transparent border-0 p-0 cursor-pointer flex items-stretch transition-transform duration-200 ease-cinema hover:scale-[1.04] hover:z-20"
              >
                {/* Tall outlined Netflix numeral locked to exact poster height (top-to-bottom flush) */}
                <svg
                  aria-hidden="true"
                  viewBox={svgViewBox}
                  preserveAspectRatio="xMaxYMid meet"
                  className={`select-none pointer-events-none h-[186px] sm:h-[216px] ${svgWidthClass} shrink-0 mr-[-18px] sm:mr-[-22px] z-0 overflow-visible`}
                >
                  <text
                    x={isDouble ? '181' : rank === 1 ? '88' : '124'}
                    y="195"
                    textAnchor="end"
                    fill="#0b0b0e"
                    stroke="rgba(145, 145, 152, 0.78)"
                    strokeWidth="5"
                    strokeLinejoin="round"
                    fontFamily='"Arial Black", "Helvetica Neue", Arial, sans-serif'
                    fontWeight="900"
                    fontSize={isDouble ? '252' : '266'}
                    letterSpacing={isDouble ? '-18' : '-6'}
                  >
                    {rank}
                  </text>
                </svg>

                <div className="relative z-10 w-[124px] sm:w-[144px] h-[186px] sm:h-[216px] rounded-[10px] overflow-hidden bg-[#18181b] border border-white/12 group-hover:border-white/40 shadow-[0_14px_30px_rgba(0,0,0,0.85)] transition-colors">
                  <img
                    src={movie.posterUrl}
                    alt={title}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover"
                  />
                  {showNewTag && (
                    <span className="absolute bottom-[6px] left-1/2 -translate-x-1/2 whitespace-nowrap px-[7px] py-[2px] rounded-[2px] bg-[#e50914] text-white text-[9.5px] font-bold tracking-[0.02em] shadow">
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

function LandscapeCarouselRow({
  title,
  items,
  selectedMovieId,
  topTenIds,
  onSelectMovie,
  onQuickPlayMovie,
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
              onSelectMovie={onSelectMovie}
              onQuickPlayMovie={onQuickPlayMovie}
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
  onSelectMovie,
  onQuickPlayMovie,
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
                onSelectMovie={onSelectMovie}
                onQuickPlayMovie={onQuickPlayMovie}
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
  onFilterChange,
  onSelectMovie,
  onQuickPlayMovie,
}) {
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [activeFilter, movies.length]);

  const topTenItems = useMemo(() => {
    return [...movies]
      .filter((m) => m.posterUrl)
      .sort((a, b) => Number(b.rating || 0) - Number(a.rating || 0))
      .slice(0, 10);
  }, [movies]);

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
      className="relative z-[2] w-full bg-[#0b0b0e] px-[14px] min-[621px]:px-[40px] pt-[8px] pb-[84px] min-[621px]:pb-[96px]"
    >
      {/* Compact Netflix filter chips (shown cleanly above rows/grid) */}
      <div className="flex flex-wrap items-center justify-between gap-[14px] mb-[26px]">
        {activeFilter !== 'all' ? (
          <h2 className="text-[20px] font-bold tracking-[-0.012em] m-0 text-white">
            Thư viện phim ({movies.length})
          </h2>
        ) : (
          <div />
        )}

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
                className={`px-[14px] py-[6px] rounded-full border text-[12.5px] cursor-pointer transition-colors duration-150 ${
                  isSelected
                    ? 'bg-white border-white text-[#141414] font-semibold'
                    : 'bg-transparent border-white/22 text-white/75 font-medium hover:border-white/70 hover:text-white'
                }`}
              >
                {filter.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 2026 Netflix Home View: Top 10 big outlined numbers + 16:9 landscape rows */}
      {activeFilter === 'all' ? (
        <div className="space-y-[34px]">
          <TopTenRow items={topTenItems} onSelectMovie={onSelectMovie} />

          <SpotlightCollectionRow
            items={spotlightItems}
            selectedMovieId={selectedMovieId}
            topTenIds={topTenIds}
            onSelectMovie={onSelectMovie}
            onQuickPlayMovie={onQuickPlayMovie}
            onExploreAll={() => onFilterChange('series')}
          />

          {genreRows.map((row) => (
            <LandscapeCarouselRow
              key={row.id}
              title={row.title}
              items={row.items}
              selectedMovieId={selectedMovieId}
              topTenIds={topTenIds}
              onSelectMovie={onSelectMovie}
              onQuickPlayMovie={onQuickPlayMovie}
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
    </section>
  );
}
