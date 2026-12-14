import React from 'react';
import { BRAND, NAV_LINKS } from '../data/catalog';

export default function TopBar({
  activeNav,
  onSelectNav,
  onOpenDrawer,
  onOpenSearch,
  onOpenPasteModal,
  savedCount,
}) {
  return (
    <header className="topbar-gradient absolute top-0 left-0 right-0 z-10 flex items-center gap-[24px] min-[621px]:gap-[32px] px-[20px] py-[18px] min-[621px]:px-[56px] min-[621px]:py-[22px]">
      {/* Burger button */}
      <button
        type="button"
        onClick={onOpenDrawer}
        aria-label="Open navigation menu"
        className="group flex flex-col gap-[5px] cursor-pointer py-[4px] px-[2px] bg-transparent border-0"
      >
        <span className="block w-[22px] h-[1.5px] bg-[var(--text)] rounded-[2px] transition-transform duration-[350ms] ease-cinema group-hover:translate-x-[2px]" />
        <span className="block w-[22px] h-[1.5px] bg-[var(--text)] rounded-[2px] transition-transform duration-[350ms] ease-cinema" />
        <span className="block w-[22px] h-[1.5px] bg-[var(--text)] rounded-[2px] transition-transform duration-[350ms] ease-cinema" />
      </button>

      {/* Primary nav links (hidden <= 620px per reference) */}
      <nav aria-label="Primary" className="hidden min-[621px]:block">
        <ul className="flex items-center gap-[26px] list-none m-0 p-0 text-[16px] text-[var(--text)]">
          {NAV_LINKS.map((link) => {
            const isActive = activeNav === link.id;
            return (
              <li key={link.id}>
                <button
                  type="button"
                  onClick={() => onSelectNav(link.id)}
                  className={`bg-transparent border-0 p-0 text-[16px] cursor-pointer transition-all duration-300 ease-cinema ${
                    isActive
                      ? 'opacity-100 text-[var(--accent)]'
                      : 'opacity-95 text-[var(--text)] hover:opacity-100 hover:text-[var(--accent)]'
                  }`}
                >
                  {link.label}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Centered brandmark */}
      <a
        href="#top"
        onClick={(e) => {
          e.preventDefault();
          onSelectNav('series');
        }}
        className="absolute left-1/2 top-[18px] min-[621px]:top-[22px] -translate-x-1/2 flex items-baseline gap-[2px] text-[18px] min-[621px]:text-[22px] font-extrabold tracking-[0.16em] uppercase text-[var(--text)]"
      >
        {BRAND.name}
        <span className="text-[var(--accent)]">.</span>
      </a>

      {/* Right actions */}
      <div className="ml-auto flex items-center gap-[16px] min-[621px]:gap-[24px]">
        {/* KFilms Pro style quick Paste Link button */}
        <button
          type="button"
          onClick={onOpenPasteModal}
          aria-label="Dán link phim để xem ngay"
          className="inline-flex items-center gap-[7px] px-[11px] py-[6px] rounded-[4px] border border-[var(--hairline)] bg-[rgba(16,16,20,0.62)] text-[12px] font-semibold tracking-[0.08em] uppercase text-[var(--text)] cursor-pointer transition-all duration-300 ease-cinema hover:border-[var(--accent)] hover:text-[var(--accent)] hover:bg-[rgba(51,191,174,0.1)]"
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            aria-hidden="true"
          >
            <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
            <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
          </svg>
          <span className="hidden sm:inline">Dán link</span>
          {savedCount > 0 && (
            <span className="inline-flex items-center justify-center min-w-[17px] h-[17px] px-[4px] rounded-[3px] bg-[rgba(51,191,174,0.2)] text-[10px] font-bold text-[var(--accent)] tabular-nums">
              {savedCount}
            </span>
          )}
        </button>

        {/* Search icon button */}
        <button
          type="button"
          onClick={onOpenSearch}
          aria-label="Search"
          className="bg-transparent border-0 text-[var(--text)] cursor-pointer flex p-[2px] transition-opacity duration-300 ease-cinema hover:opacity-70"
        >
          <svg
            width="21"
            height="21"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="M16.4 16.4 21 21" />
          </svg>
        </button>

        {/* Profile */}
        <span className="flex items-center gap-[11px] text-[15px] font-semibold text-[var(--text)]">
          <span className="w-[34px] h-[34px] rounded-full flex items-center justify-center text-[14px] font-bold text-[var(--text)] bg-[var(--profile-bg)] border-[1.5px] border-[var(--accent)]">
            {BRAND.profileInitial}
          </span>
          <span className="hidden min-[621px]:inline">{BRAND.profileName}</span>
        </span>
      </div>
    </header>
  );
}
