import React, { useEffect } from 'react';
import { BRAND, NAV_LINKS } from '../data/catalog';
import MovieAvatar from './MovieAvatar';
import LumiflixLogo from './LumiflixLogo';
import { ProfileAvatar } from './ProfileGate';

export default function NavDrawer({
  isOpen,
  onClose,
  activeNav,
  onSelectNav,
  watchlistItems,
  onPlayItem,
  onSignOut,
  onSwitchProfile,
  userProfile,
  onOpenAccountSettings,
}) {
  const displayName = userProfile?.name || BRAND.profileName;
  const displayInitial = userProfile?.initial || BRAND.profileInitial;
  const plan = userProfile?.plan || 'Free';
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
      <div className="w-[300px] max-w-[85vw] h-full bg-[#141414] border-r border-white/10 p-[24px] flex flex-col justify-between shadow-2xl">
        <div>
          <div className="flex items-center justify-between pb-[18px] border-b border-white/10">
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

          {/* Profile summary + Account & Key button */}
          <div className="py-[16px] border-b border-white/10 space-y-[12px]">
            <div className="flex items-center gap-[12px]">
              <ProfileAvatar
                initial={displayInitial}
                gradient={userProfile?.gradient}
                avatar={userProfile?.avatar || 'initial'}
                customImage={userProfile?.customImage || ''}
                sizeClass="w-[36px] h-[36px] text-[15px]"
                radiusClass="rounded-[4px]"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-[6px]">
                  <span className="text-[14px] font-semibold text-white truncate">{displayName}</span>
                  <span className="px-[5px] py-[1px] rounded-[3px] bg-white/10 text-[10px] font-bold text-white/80">
                    {plan}
                  </span>
                </div>
                <div className="text-[12px] text-white/50 truncate">
                  {userProfile?.email || 'Tài khoản đang dùng'}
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

          <ul className="list-none m-0 p-0 py-[16px] space-y-[4px]">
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
                    className={`w-full text-left px-[12px] py-[10px] rounded-[4px] bg-transparent border-0 border-l-[3px] text-[15px] cursor-pointer transition-colors ${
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

          <div className="pt-[16px] border-t border-white/10">
            <h3 className="text-[12px] font-semibold tracking-[0.06em] uppercase text-white/50 m-0 mb-[10px]">
              Watchlist ({watchlistItems.length})
            </h3>
            {watchlistItems.length === 0 ? (
              <p className="text-[12.5px] text-white/45 m-0 leading-[1.55]">
                Watchlist đang trống. Bấm dấu + ở trang chi tiết để lưu phim xem sau.
              </p>
            ) : (
              <ul className="list-none m-0 p-0 space-y-[6px] max-h-[300px] overflow-y-auto">
                {watchlistItems.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => {
                        onPlayItem(item);
                        onClose();
                      }}
                      className="w-full text-left flex items-center gap-[10px] px-[8px] py-[7px] rounded-[4px] border border-white/8 bg-white/4 text-[13px] text-white/90 cursor-pointer hover:bg-white/10 hover:text-white transition-colors"
                    >
                      <div className="w-[28px] h-[40px] rounded-[3px] overflow-hidden shrink-0 border border-white/10">
                        <MovieAvatar
                          title={item.title}
                          posterUrl={item.posterUrl}
                          posterTheme={item.posterTheme}
                          compact
                        />
                      </div>
                      <span className="truncate">{item.title}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="pt-[14px] border-t border-white/10 flex items-center justify-between gap-[8px]">
          <p className="text-[12px] text-white/40 m-0">
            {BRAND.name} · Cinema
          </p>
          {onSignOut && (
            <button
              type="button"
              onClick={onSignOut}
              className="text-[12.5px] font-semibold text-[#e50914] bg-transparent border-0 p-0 cursor-pointer hover:text-[#ff2a36] hover:underline transition-colors"
            >
              Đăng xuất
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
