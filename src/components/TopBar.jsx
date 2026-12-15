import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BRAND, MOVIES_CATALOG, NAV_LINKS } from '../data/catalog';
import { getPlanSpec } from '../utils/authStorage';
import LumiflixLogo from './LumiflixLogo';
import { ProfileAvatar } from './ProfileGate';

const NOTIF_SEEN_KEY = 'lumiflix.seenNotifSig.v1';

function buildNotifications(accountInfo) {
  const items = [];
  const planName = accountInfo?.plan || 'Free';
  const spec = getPlanSpec(planName);

  // 1. Plan expiry alert (when expiresAt / planExpiresAt is set)
  const rawExpiry = accountInfo?.planExpiresAt || accountInfo?.expiresAt;
  if (rawExpiry) {
    const expiryMs = new Date(rawExpiry).getTime();
    if (!Number.isNaN(expiryMs)) {
      const daysLeft = Math.ceil((expiryMs - Date.now()) / (24 * 60 * 60 * 1000));
      if (daysLeft <= 0) {
        items.push({
          id: `plan-expired-${planName}-${rawExpiry}`,
          kind: 'alert',
          tone: 'red',
          title: `Gói ${planName} đã hết hạn`,
          desc: 'Gia hạn ngay để tiếp tục xem chất lượng cao không gián đoạn.',
          time: 'Cần gia hạn',
        });
      } else if (daysLeft <= 7) {
        items.push({
          id: `plan-expiring-${planName}-${daysLeft}`,
          kind: 'alert',
          tone: 'amber',
          title: `Gói ${planName} sắp hết hạn`,
          desc: `Còn ${daysLeft} ngày sử dụng. Bấm để gia hạn hoặc đổi gói.`,
          time: `Còn ${daysLeft} ngày`,
        });
      }
    }
  }

  // 2. Bandwidth quota alert
  const usedGb = Number(accountInfo?.bandwidthUsedGb || 0);
  if (!spec.unlimitedBandwidth && spec.bandwidthLimitGb > 0) {
    const pct = Math.round((usedGb / spec.bandwidthLimitGb) * 100);
    if (usedGb >= spec.bandwidthLimitGb) {
      items.push({
        id: `quota-full-${planName}-${Math.floor(usedGb)}`,
        kind: 'alert',
        tone: 'red',
        title: 'Đã hết dung lượng xem tháng này',
        desc: `Bạn đã dùng ${usedGb.toFixed(1)} / ${spec.bandwidthLimitGb} GB gói ${planName}. Nâng cấp để xem tiếp.`,
        time: 'Giới hạn gói',
      });
    } else if (pct >= 80) {
      items.push({
        id: `quota-warn-${planName}-${Math.floor(pct / 10)}`,
        kind: 'alert',
        tone: 'amber',
        title: 'Dung lượng gói sắp hết',
        desc: `Đã dùng ${pct}% (${usedGb.toFixed(1)} / ${spec.bandwidthLimitGb} GB) gói ${planName}.`,
        time: 'Cảnh báo',
      });
    }
  }

  // 3. Newly added movies (from tail of MOVIES_CATALOG so every update shows automatically)
  const withImg = MOVIES_CATALOG.filter((m) => m.backdropUrl || m.posterUrl);
  const latestAdded = withImg.slice(-6).reverse();
  latestAdded.forEach((movie, idx) => {
    const title = movie.seriesName || movie.episodeTitle || 'Phim mới';
    items.push({
      id: `movie-${movie.id}`,
      kind: 'movie',
      movie,
      stacked: idx === 0,
      title: idx < 2 ? 'Phim mới cập nhật' : 'Mới thêm vào LUMIFLIX',
      desc: `${title}${movie.year ? ` (${movie.year})` : ''}`,
      time: idx === 0 ? 'Vừa cập nhật' : idx < 3 ? 'Hôm nay' : 'Mới đây',
    });
  });

  return items;
}

export default function TopBar({
  activeNav,
  onSelectNav,
  onGoHome,
  onOpenDrawer,
  onOpenSearch,
  onOpenAccountSettings,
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
  accountInfo,
}) {
  const displayName = userProfile?.name || BRAND.profileName;
  const displayInitial = userProfile?.initial || BRAND.profileInitial;
  const [searchExpanded, setSearchExpanded] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [seenSig, setSeenSig] = useState(() => {
    try {
      return window.localStorage.getItem(NOTIF_SEEN_KEY) || '';
    } catch {
      return '';
    }
  });
  const searchWrapRef = useRef(null);
  const searchInputRef = useRef(null);
  const notifWrapRef = useRef(null);

  const notifications = useMemo(() => buildNotifications(accountInfo), [accountInfo]);
  const notifSig = useMemo(() => notifications.map((n) => n.id).join('|'), [notifications]);
  const hasUnread = notifications.length > 0 && seenSig !== notifSig;

  const markNotificationsRead = () => {
    setSeenSig(notifSig);
    try {
      window.localStorage.setItem(NOTIF_SEEN_KEY, notifSig);
    } catch {
      // ignore storage errors
    }
  };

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
              const nextOpen = !notifOpen;
              setNotifOpen(nextOpen);
              if (nextOpen) markNotificationsRead();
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
              {notifications.map((item) => {
                if (item.kind === 'alert') {
                  const isRed = item.tone === 'red';
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setNotifOpen(false);
                        onOpenAccountSettings?.();
                      }}
                      className="w-full flex items-center gap-[14px] px-[16px] py-[12px] bg-transparent border-0 border-b border-white/8 text-left cursor-pointer hover:bg-white/8 transition-colors"
                    >
                      <div
                        className={`shrink-0 w-[112px] h-[64px] rounded-[6px] flex flex-col items-center justify-center gap-[4px] border ${
                          isRed
                            ? 'bg-[#e50914]/15 border-[#e50914]/45 text-[#ff6b6b]'
                            : 'bg-amber-500/15 border-amber-400/40 text-amber-300'
                        }`}
                      >
                        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
                          <path d="M12 9v4M12 17h.01" />
                        </svg>
                        <span className="text-[10px] font-bold uppercase tracking-[0.04em]">
                          {isRed ? 'Hết hạn' : 'Lưu ý'}
                        </span>
                      </div>

                      <div className="min-w-0 flex-1 space-y-[2px]">
                        <div className={`text-[14px] font-bold leading-[1.25] line-clamp-2 ${isRed ? 'text-[#ff8585]' : 'text-amber-200'}`}>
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
                }

                const thumb = item.movie.backdropUrl || item.movie.posterUrl;
                return (
                  <button
                    key={item.id}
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
