import React, { useEffect, useMemo } from 'react';
import { BRAND, GENRE_FILTERS, MOVIES_CATALOG, NAV_LINKS } from '../data/catalog';
import MovieAvatar from './MovieAvatar';
import LumiflixLogo from './LumiflixLogo';
import { ProfileAvatar } from './ProfileGate';
import { getPlanSpec } from '../utils/authStorage';
import { formatTime } from '../utils/playerTime';

const PROGRESS_KEY = 'kinolink.playbackProgress.v1';

function readContinueWatching() {
  try {
    const raw = window.localStorage.getItem(PROGRESS_KEY);
    if (!raw) return [];
    const map = JSON.parse(raw);
    const entries = [];

    for (const movie of MOVIES_CATALOG) {
      const urls = [movie.streamUrl, ...(movie.episodes || []).map((e) => e.streamUrl)].filter(Boolean);
      const matchedUrl = urls.find((u) => Number(map[u]) > 5);
      if (matchedUrl) {
        entries.push({
          id: movie.id,
          title: movie.seriesName || movie.episodeTitle,
          posterUrl: movie.posterUrl,
          seconds: Number(map[matchedUrl]),
          movieRef: movie,
        });
      }
      if (entries.length >= 4) break;
    }
    return entries;
  } catch {
    return [];
  }
}

export default function NavDrawer({
  isOpen,
  onClose,
  activeNav,
  activeGenre = 'all',
  onSelectNav,
  onSelectGenre,
  watchlistItems,
  onPlayItem,
  onRemoveWatchlist,
  onSignOut,
  onSwitchProfile,
  userProfile,
  accountInfo,
  onOpenAccountSettings,
}) {
  const displayName = userProfile?.name || accountInfo?.name || BRAND.profileName;
  const displayInitial = userProfile?.initial || accountInfo?.initial || BRAND.profileInitial;
  const plan = accountInfo?.plan || userProfile?.plan || 'Free';
  const spec = getPlanSpec(plan);
  const bandwidthUsed = Number(accountInfo?.bandwidthUsedGb) || 0;
  const deviceCount = Array.isArray(accountInfo?.registeredDevices)
    ? accountInfo.registeredDevices.length
    : 1;
  const usagePct = spec.unlimitedBandwidth
    ? Math.min(100, Math.max(4, Math.round((bandwidthUsed / 200) * 100)))
    : Math.min(100, Math.round((bandwidthUsed / spec.bandwidthLimitGb) * 100));

  const continueItems = useMemo(() => (isOpen ? readContinueWatching() : []), [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Menu điều hướng"
      className="fixed inset-0 z-50 flex bg-black/72 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="scrollbar-dark w-[300px] max-w-[86vw] h-full bg-[#141414] border-r border-white/10 flex flex-col justify-between shadow-2xl overflow-y-auto">
        <div>
          {/* Top Brand Header */}
          <div className="flex items-center justify-between px-[20px] py-[18px] border-b border-white/8">
            <LumiflixLogo size="sm" />
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng menu"
              className="w-[32px] h-[32px] rounded-full bg-transparent border-0 text-white/60 cursor-pointer flex items-center justify-center hover:text-white hover:bg-white/10 transition-colors"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Clean Profile Header */}
          <div className="px-[20px] py-[18px] border-b border-white/8">
            <div className="flex items-center gap-[12px]">
              <ProfileAvatar
                initial={displayInitial}
                gradient={userProfile?.gradient}
                avatar={userProfile?.avatar || 'initial'}
                customImage={userProfile?.customImage || ''}
                sizeClass="w-[40px] h-[40px] text-[16px]"
                radiusClass="rounded-[4px]"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-[6px]">
                  <span className="text-[15px] font-semibold text-white truncate">{displayName}</span>
                  <span className="text-[10.5px] font-bold uppercase tracking-[0.04em] text-[#e50914]">
                    {plan}
                  </span>
                </div>
                <div className="text-[12px] text-white/45 truncate">
                  {accountInfo?.email || 'Tài khoản đang dùng'}
                </div>
              </div>
            </div>

            {/* Subtle flat quota line (no bulky box) */}
            <div className="mt-[14px]">
              <div className="flex items-center justify-between text-[11px] text-white/45 mb-[5px] tabular-nums">
                <span>Thiết bị {deviceCount}/{spec.maxDevices}</span>
                <span>
                  {spec.unlimitedBandwidth
                    ? `${bandwidthUsed} GB / ∞`
                    : `${bandwidthUsed}/${spec.bandwidthLimitGb} GB`}
                </span>
              </div>
              <div className="w-full h-[2px] bg-white/12 overflow-hidden rounded-full">
                <div style={{ width: `${usagePct}%` }} className="h-full bg-[#e50914]" />
              </div>
            </div>

            {/* Clean borderless profile actions */}
            <div className="mt-[12px] space-y-[2px]">
              {onSwitchProfile && (
                <button
                  type="button"
                  onClick={onSwitchProfile}
                  className="w-full text-left px-[2px] py-[7px] bg-transparent border-0 text-[13.5px] text-white/75 hover:text-white cursor-pointer flex items-center justify-between transition-colors"
                >
                  <span className="inline-flex items-center gap-[10px]">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                      <circle cx="9" cy="7" r="4" />
                      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                    </svg>
                    Chuyển hồ sơ
                  </span>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-white/30" aria-hidden="true">
                    <path d="m9 18 6-6-6-6" />
                  </svg>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenAccountSettings();
                }}
                className="w-full text-left px-[2px] py-[7px] bg-transparent border-0 text-[13.5px] text-white/75 hover:text-white cursor-pointer flex items-center justify-between transition-colors"
              >
                <span className="inline-flex items-center gap-[10px]">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <circle cx="12" cy="12" r="3" />
                    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.604.852.997 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
                  </svg>
                  Tài khoản &amp; Key
                </span>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-white/30" aria-hidden="true">
                  <path d="m9 18 6-6-6-6" />
                </svg>
              </button>
            </div>
          </div>

          {/* Primary Navigation (Netflix flat border-left red active) */}
          <ul className="list-none m-0 p-0 py-[10px] border-b border-white/8">
            {NAV_LINKS.map((link) => {
              const isActive = activeNav === link.id;
              return (
                <li key={link.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectNav(link.id);
                      onClose();
                    }}
                    className={`w-full text-left px-[20px] py-[10px] bg-transparent border-0 border-l-[3px] text-[15px] cursor-pointer transition-colors ${
                      isActive
                        ? 'border-l-[#e50914] text-white font-semibold'
                        : 'border-l-transparent text-white/60 font-normal hover:text-white'
                    }`}
                  >
                    {link.label}
                  </button>
                </li>
              );
            })}
          </ul>

          {/* Clean Genre Links */}
          {onSelectGenre && (
            <div className="px-[20px] py-[14px] border-b border-white/8">
              <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-white/35 mb-[8px]">
                Thể loại
              </div>
              <div className="flex flex-wrap gap-x-[14px] gap-y-[6px]">
                {GENRE_FILTERS.filter((g) => !['all', 'films', 'series'].includes(g.id)).map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => {
                      onSelectGenre(g.id);
                      onClose();
                    }}
                    className={`bg-transparent border-0 p-0 text-[13px] cursor-pointer transition-colors ${
                      activeGenre === g.id
                        ? 'text-white font-semibold'
                        : 'text-white/55 hover:text-white'
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Continue Watching (flat borderless rows) */}
          {continueItems.length > 0 && (
            <div className="px-[20px] py-[14px] border-b border-white/8">
              <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-white/35 mb-[6px]">
                Tiếp tục xem
              </div>
              <ul className="list-none m-0 p-0 space-y-[2px]">
                {continueItems.map((entry) => (
                  <li key={entry.id}>
                    <button
                      type="button"
                      onClick={() => {
                        onPlayItem(entry);
                        onClose();
                      }}
                      className="w-full text-left flex items-center justify-between gap-[10px] px-[4px] py-[6px] rounded-[4px] bg-transparent border-0 text-[13.5px] text-white/75 hover:text-white hover:bg-white/6 cursor-pointer transition-colors"
                    >
                      <span className="truncate">{entry.title}</span>
                      <span className="text-[11.5px] text-white/45 tabular-nums shrink-0">
                        {formatTime(entry.seconds)}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Watchlist (clean flat rows) */}
          <div className="px-[20px] py-[14px]">
            <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-white/35 mb-[6px]">
              Watchlist ({watchlistItems.length})
            </div>
            {watchlistItems.length === 0 ? (
              <p className="text-[12.5px] text-white/40 m-0 leading-[1.5]">
                Chưa có phim nào được lưu.
              </p>
            ) : (
              <ul className="list-none m-0 p-0 space-y-[4px]">
                {watchlistItems.map((item) => (
                  <li key={item.id} className="flex items-center gap-[6px]">
                    <button
                      type="button"
                      onClick={() => {
                        onPlayItem(item);
                        onClose();
                      }}
                      className="flex-1 min-w-0 text-left flex items-center gap-[10px] px-[4px] py-[5px] rounded-[4px] bg-transparent border-0 text-[13.5px] text-white/80 hover:text-white hover:bg-white/6 cursor-pointer transition-colors"
                    >
                      <div className="w-[26px] h-[36px] rounded-[3px] overflow-hidden shrink-0">
                        <MovieAvatar
                          title={item.title}
                          posterUrl={item.posterUrl}
                          posterTheme={item.posterTheme}
                          compact
                        />
                      </div>
                      <span className="truncate">{item.title}</span>
                    </button>
                    {onRemoveWatchlist && (
                      <button
                        type="button"
                        onClick={() => onRemoveWatchlist(item.id)}
                        aria-label={`Xóa ${item.title} khỏi Watchlist`}
                        className="w-[26px] h-[26px] rounded-full border-0 bg-transparent text-white/40 hover:text-white hover:bg-white/10 cursor-pointer flex items-center justify-center shrink-0 transition-colors"
                      >
                        ×
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Minimal Footer */}
        <div className="px-[20px] py-[16px] border-t border-white/8 flex items-center justify-between gap-[8px]">
          <span className="text-[12px] text-white/35">{BRAND.name}</span>
          {onSignOut && (
            <button
              type="button"
              onClick={onSignOut}
              className="text-[13px] font-medium text-white/70 hover:text-[#e50914] bg-transparent border-0 p-0 cursor-pointer transition-colors"
            >
              Đăng xuất khỏi {BRAND.name}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
