import React from 'react';

const SIZES = {
  sm: {
    box: 'w-[24px] h-[24px] rounded-[6px]',
    svg: 14,
    text: 'text-[16px]',
    gap: 'gap-[8px]',
  },
  md: {
    box: 'w-[28px] h-[28px] rounded-[7px]',
    svg: 16,
    text: 'text-[20px] min-[621px]:text-[22px]',
    gap: 'gap-[9px]',
  },
  lg: {
    box: 'w-[34px] h-[34px] rounded-[8px]',
    svg: 19,
    text: 'text-[24px] min-[621px]:text-[27px]',
    gap: 'gap-[11px]',
  },
};

/**
 * Animated LUMIFLIX brand mark:
 * - Crimson glass prism badge with cinema play-L emblem & diagonal light sheen
 * - Metallic white + crimson gradient wordmark with subtle shimmer sweep
 */
export default function LumiflixLogo({ size = 'md', iconOnly = false, className = '' }) {
  const s = SIZES[size] || SIZES.md;

  return (
    <span className={`lumiflix-logo group inline-flex items-center ${iconOnly ? '' : s.gap} select-none ${className}`}>
      {/* Animated Prism Badge */}
      <span
        className={`lumiflix-badge relative inline-flex items-center justify-center shrink-0 overflow-hidden transition-transform duration-300 ease-cinema group-hover:scale-105 ${s.box}`}
      >
        {/* Ambient pulse glow */}
        <span
          aria-hidden="true"
          className="lumiflix-badge-glow pointer-events-none absolute inset-0"
        />
        {/* Diagonal light sheen sweep */}
        <span
          aria-hidden="true"
          className="lumiflix-sheen pointer-events-none absolute inset-y-0 -left-full w-[70%]"
        />
        {/* Bespoke L + Play Aperture SVG */}
        <svg
          width={s.svg}
          height={s.svg}
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className="relative z-10 drop-shadow-[0_1px_4px_rgba(0,0,0,0.45)]"
        >
          {/* Stylized L beam */}
          <path
            d="M5.5 4.5v13.2c0 1 .8 1.8 1.8 1.8h10.2"
            stroke="#ffffff"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Integrated cinema play prism */}
          <path
            d="M11.5 6.2L19 10.6l-7.5 4.4V6.2z"
            fill="#ffffff"
            fillOpacity="0.92"
          />
        </svg>
      </span>

      {/* Animated Wordmark */}
      {!iconOnly && (
        <span
          className={`inline-flex items-baseline font-black tracking-[0.11em] uppercase leading-none ${s.text}`}
        >
          <span className="lumiflix-word-lumi">LUMI</span>
          <span className="lumiflix-word-flix">FLIX</span>
        </span>
      )}
    </span>
  );
}
