import React, { useEffect } from 'react';
import { BRAND, NAV_LINKS } from '../data/catalog';
import MovieAvatar from './MovieAvatar';
import LumiflixLogo from './LumiflixLogo';

export default function NavDrawer({
  isOpen,
  onClose,
  activeNav,
  onSelectNav,
  watchlistItems,
  onPlayItem,
  onSignOut,
  userProfile,
}) {
  const displayName = userProfile?.name || BRAND.profileName;
  const displayInitial = userProfile?.initial || displayName[0]?.toUpperCase() || BRAND.profileInitial;
  const displaySubtitle = userProfile?.email || 'Tài khoản đang dùng';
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

          {/* Profile summary */}
          <div className="flex items-center gap-[12px] py-[16px] border-b border-white/10">
            <span className="w-[36px] h-[36px] rounded-[4px] flex items-center justify-center text-[15px] font-extrabold text-white bg-gradient-to-br from-[#e50914] to-[#b20710] shrink-0">
              {displayInitial}
            </span>
            <div className="min-w-0">
              <div className="text-[14px] font-semibold text-white truncate">{displayName}</div>
              <div className="text-[12px] text-white/50 truncate">{displaySubtitle}</div>
            </div>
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
