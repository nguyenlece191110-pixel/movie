import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BRAND, MOVIES_CATALOG, NAV_LINKS } from '../data/catalog';
import LumiflixLogo from './LumiflixLogo';
import { ProfileAvatar } from './ProfileGate';

export default function TopBar({
  activeNav,
  onSelectNav,
  onGoHome,
  onOpenDrawer,
  onOpenSearch,
  searchQuery = '',
  onSearchQueryChange,
  searchResults = [],
  searchHistory = [],
  onSaveSearchHistory,
  onRemoveSearchHistory,
  onClearSearchHistory,
  onSelectSearchItem,
  onSelectMovie,
  userProfile,
}) {
  const displayName = userProfile?.name || BRAND.profileName;
  const displayInitial = userProfile?.initial || BRAND.profileInitial;
  const [searchExpanded, setSearchExpanded] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [hasUnread, setHasUnread] = useState(true);
  const searchWrapRef = useRef(null);
  const searchInputRef = useRef(null);
  const notifWrapRef = useRef(null);

  const notifications = useMemo(() => {
    const candidates = MOVIES_CATALOG.filter((m) => m.backdropUrl || m.posterUrl);
    const newest = [...candidates].sort((a, b) => Number(b.year || 0) - Number(a.year || 0));
    const topAction = candidates.find((m) => m.genre === 'action') || newest[4];
    const picks = [
      { movie: newest[0], title: 'Gợi ý phim đáng xem', desc: 'Khám phá tuyển chọn dành cho bạn.', time: '2 ngày trước', stacked: true },
      { movie: newest[1], title: 'Xem lại khoảnh khắc yêu thích', desc: 'Xem tiếp những gì bạn đã thích.', time: '4 ngày trước', stacked: true },
      { movie: newest[2], title: 'Phim mới ra mắt', desc: newest[2]?.seriesName || newest[2]?.episodeTitle || '', time: '6 ngày trước' },
      { movie: newest[3], title: 'Đừng bỏ lỡ', desc: `Trải nghiệm thêm ${newest[3]?.seriesName || newest[3]?.episodeTitle || ''}`, time: '1 tuần trước' },
      { movie: topAction, title: 'Phim hành động chọn lọc cho bạn', desc: `Xem ngay ${topAction?.seriesName || topAction?.episodeTitle || ''}`, time: '1 tuần trước' },
      { movie: newest[5], title: 'Phim mới ra mắt', desc: newest[5]?.seriesName || newest[5]?.episodeTitle || '', time: '1 tuần trước' },
    ];
    return picks.filter((n) => n.movie);
  }, []);

  useEffect(() => {
    if (!notifOpen) return;
    const onPointerDown = (e) => {
      if (notifWrapRef.current && !notifWrapRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setNotifOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [notifOpen]);

  useEffect(() => {
    if (!searchExpanded) return;
    const t = setTimeout(() => searchInputRef.current?.focus(), 60);
    const onPointerDown = (e) => {
      if (searchWrapRef.current && !searchWrapRef.current.contains(e.target)) {
        if (!searchQuery.trim()) setSearchExpanded(false);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        onSearchQueryChange?.('');
        setSearchExpanded(false);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      clearTimeout(t);
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [searchExpanded, searchQuery, onSearchQueryChange]);

  const showDropdown = searchExpanded && searchQuery.trim().length > 0;

  return (
    <header className="sticky top-0 left-0 right-0 z-30 bg-[#0b0b0e]/95 backdrop-blur-md flex items-center gap-[16px] min-[621px]:gap-[28px] px-[14px] py-[12px] min-[621px]:px-[40px] min-[621px]:py-[14px]">
      {/* Mobile burger button */}
      <button
        type="button"
        onClick={onOpenDrawer}
        aria-label="Open navigation menu"
        className="group min-[621px]:hidden flex flex-col gap-[5px] cursor-pointer py-[4px] px-[2px] bg-transparent border-0"
      >
        <span className="block w-[22px] h-[1.5px] bg-white rounded-[2px]" />
        <span className="block w-[22px] h-[1.5px] bg-white rounded-[2px]" />
        <span className="block w-[22px] h-[1.5px] bg-white rounded-[2px]" />
      </button>

      {/* Left-aligned LUMIFLIX brandmark (clicks to go Home) */}
      <a
        href="#top"
        aria-label="Về trang chủ LUMIFLIX"
        title="Trang chủ"
        onClick={(e) => {
          e.preventDefault();
          if (onGoHome) {
            onGoHome();
          } else {
            onSelectNav('all');
          }
        }}
        className="shrink-0 flex items-center cursor-pointer"
      >
        <LumiflixLogo size="md" />
      </a>

      {/* 2026 Netflix pill nav links */}
      <nav aria-label="Primary" className="hidden min-[621px]:block">
        <ul className="flex items-center gap-[6px] list-none m-0 p-0 text-[14px]">
          {NAV_LINKS.map((link) => {
            const isActive = activeNav === link.id;
            return (
              <li key={link.id}>
                <button
                  type="button"
                  onClick={() => onSelectNav(link.id)}
                  className={`px-[16px] py-[6px] rounded-full border-0 text-[13.5px] cursor-pointer transition-all duration-150 ${
                    isActive
                      ? 'bg-white/18 text-white font-semibold'
                      : 'bg-transparent text-white/72 font-medium hover:text-white hover:bg-white/8'
                  }`}
                >
                  {link.label}
                </button>
              </li>
            );
          })}
          <li>
            <button
              type="button"
              onClick={onOpenDrawer}
              className="px-[16px] py-[6px] rounded-full border-0 bg-transparent text-[13.5px] text-white/72 font-medium hover:text-white hover:bg-white/8 cursor-pointer transition-all duration-150"
            >
              My LUMIFLIX
            </button>
          </li>
        </ul>
      </nav>

      {/* Right actions: Expanding search pill, Notifications, Profile */}
      <div className="ml-auto flex items-center gap-[12px] min-[621px]:gap-[16px]">
        {/* Desktop: icon at rest (Image 1), smoothly expands to rounded pill input when clicked (Image 2) */}
        <div ref={searchWrapRef} className="relative hidden sm:block">
          {!searchExpanded ? (
            <button
              type="button"
              onClick={() => setSearchExpanded(true)}
              aria-label="Tìm kiếm"
              title="Tìm kiếm"
              className="bg-transparent border-0 text-white/95 hover:text-white cursor-pointer flex p-[4px] transition-transform duration-150 hover:scale-110"
            >
              <svg
                width="21"
                height="21"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="M16.4 16.4 21 21" />
              </svg>
            </button>
          ) : (
            <div className="flex items-center gap-[10px] w-[250px] lg:w-[290px] h-[38px] px-[14px] rounded-full bg-[#1b1b1e]/95 border border-white/35 focus-within:border-white/65 transition-all duration-200 shadow-lg">
              <svg
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.3"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="text-white/95 shrink-0"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="M16.4 16.4 21 21" />
              </svg>
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchQueryChange?.(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && searchQuery.trim()) {
                    onSaveSearchHistory?.(searchQuery.trim());
                  }
                }}
                placeholder="Tên phim, diễn viên, thể loại"
                aria-label="Tìm kiếm phim, diễn viên hoặc thể loại"
                className="flex-1 min-w-0 bg-transparent border-0 text-[13.5px] text-white caret-white placeholder:text-white/45 focus:outline-none"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => {
                    onSearchQueryChange?.('');
                    searchInputRef.current?.focus();
                  }}
                  aria-label="Xóa từ khóa"
                  className="bg-transparent border-0 p-[2px] text-white/65 hover:text-white cursor-pointer flex shrink-0"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                    <path d="M18 6 6 18M6 6l12 12" />
                  </svg>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setSearchExpanded(false)}
                  aria-label="Đóng thanh tìm kiếm"
                  className="bg-transparent border-0 p-[2px] text-white/55 hover:text-white cursor-pointer flex shrink-0"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                    <path d="M18 6 6 18M6 6l12 12" />
                  </svg>
                </button>
              )}
            </div>
          )}

          {/* Recent search history dropdown when expanded and input is empty */}
          {searchExpanded && !searchQuery.trim() && searchHistory.length > 0 && (
            <div className="scrollbar-dark absolute right-0 top-[calc(100%+10px)] w-[320px] max-h-[340px] overflow-y-auto rounded-[12px] bg-[#141417]/98 border border-white/15 shadow-[0_20px_50px_rgba(0,0,0,0.85)] backdrop-blur-lg p-[8px] z-50">
              <div className="flex items-center justify-between px-[8px] pt-[4px] pb-[6px]">
                <span className="text-[11.5px] font-semibold uppercase tracking-[0.04em] text-white/50">
                  Tìm kiếm gần đây
                </span>
                <button
                  type="button"
                  onClick={() => onClearSearchHistory?.()}
                  className="bg-transparent border-0 p-0 text-[11.5px] text-white/50 hover:text-white cursor-pointer"
                >
                  Xóa tất cả
                </button>
              </div>
              {searchHistory.map((term) => (
                <div
                  key={term}
                  className="group flex items-center gap-[6px] rounded-[8px] hover:bg-white/10 transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => {
                      onSearchQueryChange?.(term);
                      onSaveSearchHistory?.(term);
                      searchInputRef.current?.focus();
                    }}
                    className="flex-1 min-w-0 flex items-center gap-[10px] px-[8px] py-[8px] bg-transparent border-0 text-left cursor-pointer text-[13.5px] text-white/90 hover:text-white"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-white/45 shrink-0" aria-hidden="true">
                      <circle cx="12" cy="12" r="9" />
                      <path d="M12 7v5l3 2" />
                    </svg>
                    <span className="truncate">{term}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemoveSearchHistory?.(term)}
                    aria-label={`Xóa "${term}"`}
                    className="bg-transparent border-0 p-[8px] text-white/40 hover:text-white cursor-pointer opacity-70 group-hover:opacity-100 shrink-0"
                  >
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                      <path d="M18 6 6 18M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Live dropdown results under expanded pill */}
          {showDropdown && (
            <div className="scrollbar-dark absolute right-0 top-[calc(100%+10px)] w-[360px] max-h-[420px] overflow-y-auto rounded-[12px] bg-[#141417]/98 border border-white/15 shadow-[0_20px_50px_rgba(0,0,0,0.85)] backdrop-blur-lg p-[8px] z-50">
              {searchResults.length === 0 ? (
                <p className="text-[13px] text-white/50 text-center py-[24px] m-0">
                  Không tìm thấy phim khớp với &ldquo;{searchQuery}&rdquo;
                </p>
              ) : (
                searchResults.slice(0, 12).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onSaveSearchHistory?.(searchQuery.trim() || item.title);
                      onSelectSearchItem?.(item);
                      onSearchQueryChange?.('');
                      setSearchExpanded(false);
                    }}
                    className="w-full flex items-center gap-[12px] p-[8px] rounded-[8px] bg-transparent border-0 text-left cursor-pointer hover:bg-white/10 transition-colors"
                  >
                    <img
                      src={item.posterUrl}
                      alt={item.title}
                      className="w-[42px] h-[58px] rounded-[5px] object-cover bg-[#18181b] shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="text-[13.5px] font-semibold text-white truncate">
                        {item.title}
                      </div>
                      <div className="text-[11.5px] text-white/50 truncate mt-[2px]">
                        {item.kind} {item.duration ? `• ${item.duration}` : ''}
                      </div>
                    </div>
                  </button>
                ))
              )}
            </div>
          )}
        </div>

        {/* Mobile search icon */}
        <button
          type="button"
          onClick={onOpenSearch}
          aria-label="Search"
          title="Tìm kiếm"
          className="sm:hidden bg-transparent border-0 text-white/90 hover:text-white cursor-pointer flex p-[4px] transition-transform duration-150 hover:scale-110"
        >
          <svg
            width="21"
            height="21"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="M16.4 16.4 21 21" />
          </svg>
        </button>

        <div ref={notifWrapRef} className="relative hidden sm:block">
          <button
            type="button"
            onClick={() => {
              setNotifOpen((v) => !v);
              setHasUnread(false);
            }}
            aria-label="Thông báo"
            aria-expanded={notifOpen}
            title="Thông báo"
            className="relative flex bg-transparent border-0 text-white/90 hover:text-white cursor-pointer p-[4px] transition-transform duration-150 hover:scale-110"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
              <path d="M13.73 21a2 2 0 0 1-3.46 0" />
            </svg>
            {hasUnread && (
              <span className="absolute top-[2px] right-[2px] w-[8px] h-[8px] rounded-full bg-[#e50914] ring-2 ring-[#0b0b0e]" />
            )}
          </button>

          {notifOpen && (
            <div
              role="menu"
              aria-label="Danh sách thông báo"
              className="scrollbar-dark absolute right-[-10px] top-[calc(100%+12px)] w-[372px] max-h-[520px] overflow-y-auto rounded-[12px] bg-[#1f1f22]/96 border border-white/10 shadow-[0_24px_60px_rgba(0,0,0,0.88)] backdrop-blur-xl py-[8px] z-50"
            >
              {notifications.map((item, idx) => {
                const thumb = item.movie.backdropUrl || item.movie.posterUrl;
                return (
                  <button
                    key={`${item.movie.id}-${idx}`}
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setNotifOpen(false);
                      onSelectMovie?.(item.movie);
                    }}
                    className="w-full flex items-center gap-[14px] px-[16px] py-[12px] bg-transparent border-0 text-left cursor-pointer hover:bg-white/8 transition-colors"
                  >
                    <div className="relative shrink-0 w-[112px] h-[64px]">
                      {item.stacked && (
                        <span
                          aria-hidden="true"
                          className="absolute inset-0 translate-x-[4px] translate-y-[4px] rounded-[6px] bg-white/18 border border-white/10"
                        />
                      )}
                      <img
                        src={thumb}
                        alt={item.movie.seriesName || item.movie.episodeTitle}
                        loading="lazy"
                        className="relative z-10 w-full h-full rounded-[6px] object-cover bg-[#141417] shadow-md"
                      />
                    </div>

                    <div className="min-w-0 flex-1 space-y-[2px]">
                      <div className="text-[14.5px] font-bold leading-[1.25] text-white line-clamp-2">
                        {item.title}
                      </div>
                      <div className="text-[12.5px] text-white/75 line-clamp-2 leading-[1.3]">
                        {item.desc}
                      </div>
                      <div className="text-[11.5px] text-white/45 pt-[1px]">
                        {item.time}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={onOpenDrawer}
          aria-label={`Tài khoản ${displayName}`}
          title={displayName}
          className="group flex items-center gap-[8px] bg-transparent border-0 p-0 cursor-pointer text-[14px] font-medium text-white/90 hover:text-white transition-colors"
        >
          <ProfileAvatar
            initial={displayInitial}
            gradient={userProfile?.gradient}
            avatar={userProfile?.avatar || 'initial'}
            customImage={userProfile?.customImage || ''}
            sizeClass="w-[32px] h-[32px] text-[14px]"
            radiusClass="rounded-[5px]"
            className="shadow-sm"
          />
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
            className="hidden min-[621px]:block text-white/75 transition-transform duration-200 group-hover:rotate-180"
          >
            <path d="M7 10l5 5 5-5z" />
          </svg>
        </button>
      </div>
    </header>
  );
}
