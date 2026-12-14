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
    <header className="topbar-gradient absolute top-0 left-0 right-0 z-20 flex items-center gap-[20px] min-[621px]:gap-[36px] px-[20px] py-[16px] min-[621px]:px-[48px] min-[621px]:py-[18px]">
      {/* Mobile burger button (desktop uses inline Netflix nav) */}
      <button
        type="button"
        onClick={onOpenDrawer}
        aria-label="Open navigation menu"
        className="group min-[621px]:hidden flex flex-col gap-[5px] cursor-pointer py-[4px] px-[2px] bg-transparent border-0"
      >
        <span className="block w-[22px] h-[1.5px] bg-white rounded-[2px] transition-transform duration-[350ms] ease-cinema group-hover:translate-x-[2px]" />
        <span className="block w-[22px] h-[1.5px] bg-white rounded-[2px] transition-transform duration-[350ms] ease-cinema" />
        <span className="block w-[22px] h-[1.5px] bg-white rounded-[2px] transition-transform duration-[350ms] ease-cinema" />
      </button>

      {/* Left-aligned animated LUMIFLIX brandmark (clicks to go Home) */}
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

      {/* Primary nav links beside logo (hidden <= 620px) */}
      <nav aria-label="Primary" className="hidden min-[621px]:block">
        <ul className="flex items-center gap-[22px] list-none m-0 p-0 text-[14px]">
          {NAV_LINKS.map((link) => {
            const isActive = activeNav === link.id;
            return (
              <li key={link.id}>
                <button
                  type="button"
                  onClick={() => onSelectNav(link.id)}
                  className={`bg-transparent border-0 p-0 text-[14px] cursor-pointer transition-colors duration-200 ${
                    isActive
                      ? 'text-white font-semibold'
                      : 'text-[#e5e5e5]/80 font-normal hover:text-[#b3b3b3]'
                  }`}
                >
                  {link.label}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Right actions */}
      <div className="ml-auto flex items-center gap-[18px] min-[621px]:gap-[22px]">
        {/* Search icon button */}
        <button
          type="button"
          onClick={onOpenSearch}
          aria-label="Search"
          title="Tìm kiếm"
          className="bg-transparent border-0 text-white cursor-pointer flex p-[4px] transition-transform duration-150 hover:scale-110"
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

        {/* Netflix-style rounded square profile avatar */}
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
            radiusClass="rounded-[4px]"
            className="shadow-sm"
          />
          <span className="hidden min-[621px]:inline">{displayName}</span>
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
            className="hidden min-[621px]:block text-white/80 transition-transform duration-200 group-hover:rotate-180"
          >
            <path d="M7 10l5 5 5-5z" />
          </svg>
        </button>
      </div>
    </header>
  );
}
