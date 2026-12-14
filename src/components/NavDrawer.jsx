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
  onOpenSearch,
  onSurpriseMe,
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
      className="fixed inset-0 z-50 flex bg-black/70 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-[320px] max-w-[88vw] h-full bg-[#141414] border-r border-white/10 p-[20px] flex flex-col justify-between shadow-2xl overflow-y-auto">
        <div className="space-y-[16px]">
          {/* Header */}
          <div className="flex items-center justify-between pb-[14px] border-b border-white/10">
            <LumiflixLogo size="sm" />
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng menu"
              className="w-[32px] h-[32px] rounded-full bg-transparent border-0 text-white/65 cursor-pointer flex items-center justify-center hover:text-white hover:bg-white/10 transition-colors"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Profile summary + Plan/HWID/Bandwidth Mini-Card */}
          <div className="pb-[14px] border-b border-white/10 space-y-[10px]">
            <div className="flex items-center gap-[10px]">
              <ProfileAvatar
                initial={displayInitial}
                gradient={userProfile?.gradient}
                avatar={userProfile?.avatar || 'initial'}
                customImage={userProfile?.customImage || ''}
                sizeClass="w-[38px] h-[38px] text-[15px]"
                radiusClass="rounded-[4px]"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-[6px]">
                  <span className="text-[14px] font-semibold text-white truncate">{displayName}</span>
                  <span className="px-[5px] py-[1px] rounded-[3px] bg-[#e50914]/20 border border-[#e50914]/40 text-[10px] font-bold text-[#ff6b6b]">
                    {plan}
                  </span>
                </div>
                <div className="text-[11.5px] text-white/50 truncate">
                  {accountInfo?.email || 'Tài khoản đang dùng'}
                </div>
              </div>
              {onSwitchProfile && (
                <button
                  type="button"
                  onClick={onSwitchProfile}
                  className="bg-transparent border border-white/15 hover:border-white/40 px-[8px] py-[4px] rounded-[4px] text-[11px] font-medium text-white/75 hover:text-white cursor-pointer shrink-0 transition-colors"
                >
                  Đổi hồ sơ
                </button>
              )}
            </div>

            {/* Compact Quota & HWID Status */}
            <div className="rounded-[6px] border border-white/10 bg-[#1b1c22] p-[10px] space-y-[6px]">
              <div className="flex items-center justify-between text-[11.5px] text-white/75">
                <span>Thiết bị HWID: <strong className="text-white">{deviceCount}/{spec.maxDevices}</strong></span>
                <span>
                  {spec.unlimitedBandwidth
                    ? `${bandwidthUsed} GB / ∞`
                    : `${bandwidthUsed}/${spec.bandwidthLimitGb} GB`}
                </span>
              </div>
              <div className="w-full h-[4px] rounded-full bg-white/10 overflow-hidden">
                <div
                  style={{ width: `${usagePct}%` }}
                  className="h-full rounded-full bg-[#e50914]"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenAccountSettings();
              }}
              className="liquid-glass-btn w-full py-[8px] px-[12px] rounded-[6px] text-[12.5px] font-semibold text-white cursor-pointer flex items-center justify-center gap-[8px]"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <circle cx="12" cy="12" r="3" />
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.604.852.997 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
              </svg>
              Cài đặt tài khoản &amp; Key
            </button>
          </div>

          {/* Quick Utility Row: Search & Surprise Me */}
          <div className="grid grid-cols-2 gap-[8px]">
            <button
              type="button"
              onClick={() => {
                onClose();
                if (onOpenSearch) onOpenSearch();
              }}
              className="py-[8px] px-[10px] rounded-[6px] border border-white/12 bg-white/5 text-[12px] font-medium text-white/90 cursor-pointer flex items-center justify-center gap-[6px] hover:bg-white/10"
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="M16.4 16.4 21 21" />
              </svg>
              Tìm kiếm
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                if (onSurpriseMe) onSurpriseMe();
              }}
              className="py-[8px] px-[10px] rounded-[6px] border border-[#e50914]/45 bg-[#e50914]/15 text-[12px] font-semibold text-[#ff6b6b] cursor-pointer flex items-center justify-center gap-[6px] hover:bg-[#e50914]/25"
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <polygon points="5 3 19 12 5 21 5 3" fill="currentColor" />
              </svg>
              Phim ngẫu nhiên
            </button>
          </div>

          {/* Primary Nav */}
          <div>
            <h3 className="text-[11px] font-semibold tracking-[0.08em] uppercase text-white/40 m-0 mb-[6px]">
              Khám phá
            </h3>
            <ul className="list-none m-0 p-0 space-y-[3px]">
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
                      className={`w-full text-left px-[10px] py-[8px] rounded-[4px] bg-transparent border-0 border-l-[3px] text-[14px] cursor-pointer transition-colors ${
                        isActive
                          ? 'border-l-[#e50914] text-white font-semibold bg-white/8'
                          : 'border-l-transparent text-white/65 font-normal hover:text-white hover:bg-white/5'
                      }`}
                    >
                      {link.label}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Genre Quick Chips */}
          {onSelectGenre && (
            <div>
              <h3 className="text-[11px] font-semibold tracking-[0.08em] uppercase text-white/40 m-0 mb-[8px]">
                Thể loại nhanh
              </h3>
              <div className="flex flex-wrap gap-[6px]">
                {GENRE_FILTERS.filter((g) => !['all', 'films', 'series'].includes(g.id)).map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => {
                      onSelectGenre(g.id);
                      onClose();
                    }}
                    className={`px-[9px] py-[4px] rounded-full border text-[11.5px] cursor-pointer transition-colors ${
                      activeGenre === g.id
                        ? 'border-white bg-white/15 text-white font-semibold'
                        : 'border-white/15 bg-white/4 text-white/70 hover:text-white hover:border-white/35'
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Continue Watching */}
          {continueItems.length > 0 && (
            <div className="pt-[12px] border-t border-white/10">
              <h3 className="text-[11px] font-semibold tracking-[0.08em] uppercase text-white/40 m-0 mb-[8px]">
                Tiếp tục xem ({continueItems.length})
              </h3>
              <ul className="list-none m-0 p-0 space-y-[6px]">
                {continueItems.map((entry) => (
                  <li key={entry.id}>
                    <button
                      type="button"
                      onClick={() => {
                        onPlayItem(entry);
                        onClose();
                      }}
                      className="w-full text-left flex items-center justify-between gap-[8px] px-[8px] py-[6px] rounded-[5px] border border-white/8 bg-white/4 text-[12.5px] text-white/90 cursor-pointer hover:bg-white/10"
                    >
                      <span className="truncate">{entry.title}</span>
                      <span className="text-[11px] font-mono text-[#ff6b6b] shrink-0">
                        {formatTime(entry.seconds)}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Watchlist */}
          <div className="pt-[12px] border-t border-white/10">
            <h3 className="text-[11px] font-semibold tracking-[0.08em] uppercase text-white/40 m-0 mb-[8px]">
              Watchlist ({watchlistItems.length})
            </h3>
            {watchlistItems.length === 0 ? (
              <p className="text-[12px] text-white/45 m-0 leading-[1.5]">
                Watchlist đang trống. Bấm dấu + ở trang chi tiết để lưu phim xem sau.
              </p>
            ) : (
              <ul className="list-none m-0 p-0 space-y-[6px] max-h-[200px] overflow-y-auto">
                {watchlistItems.map((item) => (
                  <li key={item.id} className="flex items-center gap-[6px]">
                    <button
                      type="button"
                      onClick={() => {
                        onPlayItem(item);
                        onClose();
                      }}
                      className="flex-1 min-w-0 text-left flex items-center gap-[10px] px-[8px] py-[6px] rounded-[4px] border border-white/8 bg-white/4 text-[12.5px] text-white/90 cursor-pointer hover:bg-white/10 hover:text-white transition-colors"
                    >
                      <div className="w-[26px] h-[36px] rounded-[3px] overflow-hidden shrink-0 border border-white/10">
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
                        className="w-[26px] h-[26px] rounded-[4px] border border-white/10 bg-transparent text-white/50 hover:text-[#ff6b6b] hover:border-[#e50914]/50 cursor-pointer flex items-center justify-center shrink-0"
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

        {/* Footer */}
        <div className="pt-[14px] mt-[16px] border-t border-white/10 flex items-center justify-between gap-[8px]">
          <p className="text-[11.5px] text-white/40 m-0">
            {BRAND.name} · Cinema
          </p>
          {onSignOut && (
            <button
              type="button"
              onClick={onSignOut}
              className="text-[12px] font-semibold text-[#e50914] bg-transparent border-0 p-0 cursor-pointer hover:underline"
            >
              Đăng xuất
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
