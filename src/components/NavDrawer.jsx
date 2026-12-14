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
          posterTheme: movie.posterTheme,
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

function NavIcon({ id }) {
  switch (id) {
    case 'home':
      return (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />
        </svg>
      );
    case 'films':
      return (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="2" y="4" width="20" height="16" rx="2" />
          <path d="M7 4v16M17 4v16M2 12h20" />
        </svg>
      );
    case 'series':
      return (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="3" y="6" width="18" height="14" rx="2" />
          <path d="M8 3h8" />
        </svg>
      );
    default:
      return (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <polygon points="10 8 16 12 10 16 10 8" fill="currentColor" />
        </svg>
      );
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
    ? Math.min(100, Math.max(6, Math.round((bandwidthUsed / 200) * 100)))
    : Math.min(100, Math.max(bandwidthUsed > 0 ? 4 : 0, Math.round((bandwidthUsed / spec.bandwidthLimitGb) * 100)));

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

  const planBadgeClass =
    plan === 'Studio'
      ? 'bg-amber-400/15 border-amber-300/40 text-amber-200'
      : plan === 'Pro'
        ? 'bg-[#e50914]/20 border-[#e50914]/45 text-[#ff7b82]'
        : 'bg-white/10 border-white/20 text-white/80';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Menu điều hướng"
      className="fixed inset-0 z-50 flex bg-black/65 backdrop-blur-md"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside className="drawer-slide-in relative w-[340px] max-w-[90vw] h-full bg-[linear-gradient(165deg,rgba(20,22,30,0.88)_0%,rgba(9,10,14,0.95)_100%)] backdrop-blur-2xl backdrop-saturate-150 border-r border-white/15 shadow-[24px_0_64px_rgba(0,0,0,0.8),inset_1px_0_0_rgba(255,255,255,0.1)] flex flex-col justify-between overflow-y-auto scrollbar-dark">
        {/* Subtle ambient crimson glow at top */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-[60px] -left-[40px] w-[260px] h-[180px] rounded-full bg-[#e50914]/15 blur-[65px]"
        />

        <div className="relative p-[18px] space-y-[16px]">
          {/* Header */}
          <div className="flex items-center justify-between pb-[12px] border-b border-white/10">
            <LumiflixLogo size="sm" />
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng menu"
              className="w-[32px] h-[32px] rounded-full bg-white/[0.06] border border-white/12 text-white/75 cursor-pointer flex items-center justify-center hover:text-white hover:bg-white/15 hover:border-white/25 transition-all"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Glass Profile & Plan Quota Card */}
          <div className="rounded-[14px] border border-white/12 bg-[linear-gradient(180deg,rgba(255,255,255,0.06)_0%,rgba(255,255,255,0.02)_100%)] p-[13px] shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_10px_28px_-12px_rgba(0,0,0,0.65)] space-y-[11px]">
            <div className="flex items-center gap-[10px]">
              <ProfileAvatar
                initial={displayInitial}
                gradient={userProfile?.gradient}
                avatar={userProfile?.avatar || 'initial'}
                customImage={userProfile?.customImage || ''}
                sizeClass="w-[40px] h-[40px] text-[15px] ring-1 ring-white/20"
                radiusClass="rounded-[8px]"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-[6px]">
                  <span className="text-[14px] font-semibold text-white truncate">{displayName}</span>
                  <span className={`px-[6px] py-[1px] rounded-full border text-[10px] font-bold tracking-[0.03em] ${planBadgeClass}`}>
                    {plan}
                  </span>
                </div>
                <div className="text-[11px] text-white/50 truncate mt-[1px]">
                  {accountInfo?.email || 'Tài khoản đang dùng'}
                </div>
              </div>
              {onSwitchProfile && (
                <button
                  type="button"
                  onClick={onSwitchProfile}
                  className="bg-white/[0.06] hover:bg-white/[0.14] border border-white/15 hover:border-white/35 px-[9px] py-[5px] rounded-[7px] text-[11px] font-medium text-white/80 hover:text-white cursor-pointer shrink-0 transition-all"
                >
                  Đổi hồ sơ
                </button>
              )}
            </div>

            {/* HWID & Bandwidth mini-meters */}
            <div className="rounded-[10px] border border-white/10 bg-black/35 px-[10px] py-[8px] space-y-[6px]">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-white/65 flex items-center gap-[5px]">
                  <span className="w-[6px] h-[6px] rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.75)]" />
                  HWID: <strong className="text-white font-semibold">{deviceCount}/{spec.maxDevices}</strong>
                </span>
                <span className="text-white/75 font-medium tabular-nums">
                  {spec.unlimitedBandwidth
                    ? `${bandwidthUsed} GB / ∞`
                    : `${bandwidthUsed}/${spec.bandwidthLimitGb} GB`}
                </span>
              </div>
              <div className="w-full h-[5px] rounded-full bg-white/10 overflow-hidden">
                <div
                  style={{ width: `${usagePct}%` }}
                  className="h-full rounded-full bg-[linear-gradient(90deg,#e50914,#ff5a36)] transition-all duration-300"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenAccountSettings();
              }}
              className="liquid-glass-btn w-full py-[8px] px-[12px] rounded-[9px] text-[12.5px] font-semibold text-white cursor-pointer flex items-center justify-center gap-[7px]"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <circle cx="12" cy="12" r="3" />
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.604.852.997 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
              </svg>
              Cài đặt tài khoản &amp; Key
            </button>
          </div>

          {/* Quick Utility Tiles */}
          <div className="grid grid-cols-2 gap-[8px]">
            <button
              type="button"
              onClick={() => {
                onClose();
                if (onOpenSearch) onOpenSearch();
              }}
              className="group py-[9px] px-[10px] rounded-[10px] border border-white/12 bg-white/[0.04] text-[12px] font-medium text-white/90 cursor-pointer flex items-center justify-center gap-[6px] hover:bg-white/[0.1] hover:border-white/25 transition-all"
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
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
              className="group py-[9px] px-[10px] rounded-[10px] border border-[#e50914]/40 bg-[linear-gradient(135deg,rgba(229,9,20,0.22),rgba(229,9,20,0.08))] text-[12px] font-semibold text-[#ff868c] cursor-pointer flex items-center justify-center gap-[6px] hover:border-[#e50914]/70 hover:text-white hover:shadow-[0_0_16px_rgba(229,9,20,0.28)] transition-all"
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <polygon points="5 3 19 12 5 21 5 3" fill="currentColor" />
              </svg>
              Phim ngẫu nhiên
            </button>
          </div>

          {/* Primary Nav */}
          <div>
            <h3 className="text-[10.5px] font-semibold tracking-[0.1em] uppercase text-white/40 m-0 mb-[7px] px-[2px]">
              Khám phá
            </h3>
            <ul className="list-none m-0 p-0 space-y-[4px]">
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
                      className={`w-full text-left px-[11px] py-[9px] rounded-[10px] border text-[13.5px] cursor-pointer flex items-center justify-between transition-all ${
                        isActive
                          ? 'bg-[linear-gradient(90deg,rgba(229,9,20,0.22)_0%,rgba(255,255,255,0.06)_100%)] border-[#e50914]/45 text-white font-semibold shadow-[inset_0_1px_0_rgba(255,255,255,0.15)]'
                          : 'bg-transparent border-transparent text-white/65 font-normal hover:text-white hover:bg-white/[0.06]'
                      }`}
                    >
                      <span className="flex items-center gap-[9px]">
                        <span className={isActive ? 'text-[#ff5c64]' : 'text-white/45'}>
                          <NavIcon id={link.id} />
                        </span>
                        {link.label}
                      </span>
                      {isActive && (
                        <span className="w-[6px] h-[6px] rounded-full bg-[#e50914] shadow-[0_0_8px_#e50914]" />
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Genre Quick Chips */}
          {onSelectGenre && (
            <div>
              <h3 className="text-[10.5px] font-semibold tracking-[0.1em] uppercase text-white/40 m-0 mb-[8px] px-[2px]">
                Thể loại nhanh
              </h3>
              <div className="flex flex-wrap gap-[6px]">
                {GENRE_FILTERS.filter((g) => !['all', 'films', 'series'].includes(g.id)).map((g) => {
                  const selected = activeGenre === g.id;
                  return (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => {
                        onSelectGenre(g.id);
                        onClose();
                      }}
                      className={`px-[10px] py-[5px] rounded-full border text-[11.5px] cursor-pointer transition-all ${
                        selected
                          ? 'border-[#e50914]/70 bg-[#e50914]/22 text-white font-semibold shadow-[0_0_14px_rgba(229,9,20,0.3)]'
                          : 'border-white/12 bg-white/[0.04] text-white/70 hover:text-white hover:bg-white/[0.1] hover:border-white/30'
                      }`}
                    >
                      {g.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Continue Watching */}
          {continueItems.length > 0 && (
            <div className="pt-[12px] border-t border-white/10">
              <h3 className="text-[10.5px] font-semibold tracking-[0.1em] uppercase text-white/40 m-0 mb-[8px] px-[2px]">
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
                      className="group w-full text-left flex items-center gap-[10px] p-[7px] rounded-[10px] border border-white/10 bg-white/[0.04] text-white/90 cursor-pointer hover:bg-white/[0.1] hover:border-white/25 transition-all"
                    >
                      <div className="relative w-[30px] h-[42px] rounded-[5px] overflow-hidden shrink-0 border border-white/15">
                        <MovieAvatar
                          title={entry.title}
                          posterUrl={entry.posterUrl}
                          posterTheme={entry.posterTheme}
                          compact
                        />
                        <div className="absolute inset-x-0 bottom-0 h-[3px] bg-black/60">
                          <div className="h-full w-2/3 bg-[#e50914]" />
                        </div>
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-[12.5px] font-medium truncate group-hover:text-white">
                          {entry.title}
                        </div>
                        <div className="text-[10.5px] font-mono text-[#ff7b82] mt-[2px]">
                          Đang xem · {formatTime(entry.seconds)}
                        </div>
                      </div>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" className="text-white/40 group-hover:text-white shrink-0" aria-hidden="true">
                        <polygon points="6 4 20 12 6 20 6 4" />
                      </svg>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Watchlist */}
          <div className="pt-[12px] border-t border-white/10">
            <div className="flex items-center justify-between mb-[8px] px-[2px]">
              <h3 className="text-[10.5px] font-semibold tracking-[0.1em] uppercase text-white/40 m-0">
                Watchlist ({watchlistItems.length})
              </h3>
            </div>
            {watchlistItems.length === 0 ? (
              <div className="rounded-[10px] border border-dashed border-white/12 bg-white/[0.02] px-[12px] py-[11px] text-[12px] text-white/50 leading-[1.5]">
                Watchlist đang trống. Bấm dấu <strong className="text-white/80">+</strong> ở trang chi tiết để lưu phim xem sau.
              </div>
            ) : (
              <ul className="list-none m-0 p-0 space-y-[6px] max-h-[210px] overflow-y-auto scrollbar-dark pr-[2px]">
                {watchlistItems.map((item) => (
                  <li key={item.id} className="group flex items-center gap-[6px]">
                    <button
                      type="button"
                      onClick={() => {
                        onPlayItem(item);
                        onClose();
                      }}
                      className="flex-1 min-w-0 text-left flex items-center gap-[10px] p-[7px] rounded-[10px] border border-white/10 bg-white/[0.04] text-[12.5px] text-white/90 cursor-pointer hover:bg-white/[0.1] hover:border-white/25 hover:text-white transition-all"
                    >
                      <div className="w-[28px] h-[40px] rounded-[5px] overflow-hidden shrink-0 border border-white/15">
                        <MovieAvatar
                          title={item.title}
                          posterUrl={item.posterUrl}
                          posterTheme={item.posterTheme}
                          compact
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="truncate font-medium">{item.title}</div>
                        {item.subtitle && (
                          <div className="text-[10.5px] text-white/45 truncate mt-[1px]">{item.subtitle}</div>
                        )}
                      </div>
                    </button>
                    {onRemoveWatchlist && (
                      <button
                        type="button"
                        onClick={() => onRemoveWatchlist(item.id)}
                        aria-label={`Xóa ${item.title} khỏi Watchlist`}
                        className="w-[28px] h-[28px] rounded-[8px] border border-white/10 bg-white/[0.03] text-white/45 hover:text-[#ff6b6b] hover:border-[#e50914]/45 hover:bg-[#e50914]/12 cursor-pointer flex items-center justify-center shrink-0 transition-all"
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
        <div className="relative px-[18px] py-[14px] border-t border-white/10 bg-black/30 flex items-center justify-between">
          <span className="text-[11px] font-medium tracking-[0.04em] text-white/40">LUMIFLIX · Cinema</span>
          <button
            type="button"
            onClick={() => {
              onClose();
              onSignOut();
            }}
            className="inline-flex items-center gap-[6px] bg-white/[0.05] hover:bg-[#e50914]/15 border border-white/12 hover:border-[#e50914]/45 px-[10px] py-[5px] rounded-[8px] text-[12px] font-medium text-[#ff6b6b] hover:text-white cursor-pointer transition-all"
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
            Đăng xuất
          </button>
        </div>
      </aside>
    </div>
  );
}
