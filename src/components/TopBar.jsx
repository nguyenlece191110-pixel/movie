import React from 'react';
import { BRAND, NAV_LINKS } from '../data/catalog';
import LumiflixLogo from './LumiflixLogo';
import { ProfileAvatar } from './ProfileGate';

export default function TopBar({
  activeNav,
  onSelectNav,
  onGoHome,
  onOpenDrawer,
  onOpenSearch,
  userProfile,
}) {
  const displayName = userProfile?.name || BRAND.profileName;
  const displayInitial = userProfile?.initial || BRAND.profileInitial;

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

      {/* Right actions: Search pill, Notifications, Profile */}
      <div className="ml-auto flex items-center gap-[12px] min-[621px]:gap-[16px]">
        {/* Desktop Netflix 2026 rounded pill search bar */}
        <button
          type="button"
          onClick={onOpenSearch}
          aria-label="Tìm kiếm phim, diễn viên, thể loại"
          title="Tìm kiếm"
          className="hidden sm:flex items-center gap-[10px] w-[196px] lg:w-[250px] h-[36px] px-[14px] rounded-full bg-[#1b1b1e]/95 border border-white/35 hover:border-white/65 text-left cursor-pointer transition-colors"
        >
          <svg
            width="16"
            height="16"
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
          <span className="text-[13px] text-white/45 truncate">
            Tên phim, diễn viên, thể loại
          </span>
        </button>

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

        <button
          type="button"
          onClick={onOpenDrawer}
          aria-label="Thông báo"
          title="Thông báo & Tài khoản"
          className="relative hidden sm:flex bg-transparent border-0 text-white/85 hover:text-white cursor-pointer p-[4px] transition-transform duration-150 hover:scale-110"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
            <path d="M13.73 21a2 2 0 0 1-3.46 0" />
          </svg>
          <span className="absolute top-[3px] right-[3px] w-[7px] h-[7px] rounded-full bg-[#e50914] ring-2 ring-[#0b0b0e]" />
        </button>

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
