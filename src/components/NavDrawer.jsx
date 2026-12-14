import React, { useEffect } from 'react';
import { BRAND, NAV_LINKS } from '../data/catalog';
import MovieAvatar from './MovieAvatar';

export default function NavDrawer({
  isOpen,
  onClose,
  activeNav,
  onSelectNav,
  onOpenPasteModal,
  watchlistItems,
  onPlayItem,
  onSignOut,
}) {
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
      className="fixed inset-0 z-50 flex bg-[rgba(6,6,8,0.72)] backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-[300px] max-w-[85vw] h-full bg-[var(--surface)] border-r border-[var(--hairline)] p-[24px] flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between pb-[20px] border-b border-[var(--hairline-soft)]">
            <span className="text-[18px] font-extrabold tracking-[0.16em] uppercase text-[var(--text)]">
              {BRAND.name}
              <span className="text-[var(--accent)]">.</span>
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng menu"
              className="bg-transparent border-0 text-[var(--text-2)] cursor-pointer p-[4px] hover:text-[var(--text)]"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>
          </div>

          <ul className="list-none m-0 p-0 py-[18px] space-y-[6px]">
            {NAV_LINKS.map((link) => (
              <li key={link.id}>
                <button
                  type="button"
                  onClick={() => {
                    onSelectNav(link.id);
                    onClose();
                  }}
                  className={`w-full text-left px-[10px] py-[9px] rounded-[5px] bg-transparent border-0 text-[15px] font-medium cursor-pointer transition-colors ${
                    activeNav === link.id
                      ? 'text-[var(--accent)] bg-[rgba(51,191,174,0.08)]'
                      : 'text-[var(--text)] hover:text-[var(--accent)]'
                  }`}
                >
                  {link.label}
                </button>
              </li>
            ))}
            <li>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenPasteModal();
                }}
                className="w-full text-left px-[10px] py-[9px] rounded-[5px] bg-transparent border-0 text-[15px] font-medium text-[var(--accent)] cursor-pointer hover:bg-[rgba(51,191,174,0.1)]"
              >
                + Dán link phim (KFilms Pro)
              </button>
            </li>
          </ul>

          <div className="pt-[16px] border-t border-[var(--hairline-soft)]">
            <h3 className="text-[11.5px] font-bold tracking-[0.14em] uppercase text-[var(--text-3)] m-0 mb-[10px]">
              Watchlist ({watchlistItems.length})
            </h3>
            {watchlistItems.length === 0 ? (
              <p className="text-[12.5px] text-[var(--text-3)] m-0 leading-[1.5]">
                Watchlist đang trống. Bấm dấu + ở trang chi tiết để lưu phim xem sau.
              </p>
            ) : (
              <ul className="list-none m-0 p-0 space-y-[6px]">
                {watchlistItems.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => {
                        onPlayItem(item);
                        onClose();
                      }}
                      className="w-full text-left flex items-center gap-[10px] px-[8px] py-[7px] rounded-[5px] border border-[var(--hairline-soft)] bg-[var(--surface-2)] text-[13px] text-[var(--text)] cursor-pointer hover:border-[rgba(51,191,174,0.5)] hover:text-[var(--accent)]"
                    >
                      <div className="w-[28px] h-[40px] rounded-[3px] overflow-hidden shrink-0 border border-[var(--hairline-soft)]">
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

        <div className="pt-[14px] border-t border-[var(--hairline-soft)] flex items-center justify-between gap-[8px]">
          <p className="text-[11.5px] text-[var(--text-3)] m-0">
            {BRAND.name} · KFilms Pro
          </p>
          {onSignOut && (
            <button
              type="button"
              onClick={onSignOut}
              className="text-[11.5px] font-semibold text-[#e50914] bg-transparent border-0 p-0 cursor-pointer hover:underline"
            >
              Đăng xuất
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
