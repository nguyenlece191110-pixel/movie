import React from 'react';

const PALETTES = {
  'hero-observatory': {
    bg: 'linear-gradient(120deg, #2a1a2c 0%, #12161c 55%, #0a0a0d 100%)',
    glowA: 'rgba(222, 165, 108, 0.34)',
    glowB: 'rgba(51, 191, 174, 0.24)',
    accent: '#33bfae',
    warm: '#e5b27a',
  },
  'card-amber-stage': {
    bg: 'linear-gradient(135deg, #281b18 0%, #141218 58%, #09090d 100%)',
    glowA: 'rgba(235, 168, 96, 0.34)',
    glowB: 'rgba(51, 191, 174, 0.16)',
    accent: '#eab073',
    warm: '#f3d1a4',
  },
  'card-teal-hall': {
    bg: 'linear-gradient(135deg, #102428 0%, #121720 58%, #08090c 100%)',
    glowA: 'rgba(51, 191, 174, 0.32)',
    glowB: 'rgba(130, 160, 210, 0.18)',
    accent: '#33bfae',
    warm: '#9ed8d0',
  },
  'card-indigo-console': {
    bg: 'linear-gradient(135deg, #1a1830 0%, #11131b 60%, #09090d 100%)',
    glowA: 'rgba(128, 134, 232, 0.3)',
    glowB: 'rgba(51, 191, 174, 0.2)',
    accent: '#8f96e8',
    warm: '#33bfae',
  },
  'card-crimson-harbor': {
    bg: 'linear-gradient(135deg, #2a1420 0%, #14121a 56%, #08080c 100%)',
    glowA: 'rgba(218, 106, 128, 0.3)',
    glowB: 'rgba(51, 191, 174, 0.2)',
    accent: '#dc7a8e',
    warm: '#33bfae',
  },
  'card-custom-link': {
    bg: 'linear-gradient(135deg, #0f2524 0%, #12151c 56%, #08090c 100%)',
    glowA: 'rgba(51, 191, 174, 0.36)',
    glowB: 'rgba(31, 127, 118, 0.24)',
    accent: '#33bfae',
    warm: '#b4efe6',
  },
};

/**
 * Procedural dark-cinema placeholder artwork.
 * Replaces external copyrighted imagery while preserving moody studio lighting and depth.
 */
export default function ArtworkPoster({ variant = 'hero-observatory', className = '', isHero = false }) {
  const palette = PALETTES[variant] || PALETTES['card-custom-link'];

  return (
    <div
      className={`relative w-full h-full overflow-hidden select-none ${className}`}
      style={{ background: palette.bg }}
      aria-hidden="true"
    >
      {/* Atmospheric key light */}
      <div
        className="absolute rounded-full blur-3xl"
        style={{
          width: isHero ? '58%' : '70%',
          height: isHero ? '72%' : '82%',
          right: isHero ? '10%' : '-6%',
          top: isHero ? '6%' : '-12%',
          background: `radial-gradient(circle, ${palette.glowA} 0%, transparent 70%)`,
        }}
      />
      {/* Secondary rim light */}
      <div
        className="absolute rounded-full blur-3xl"
        style={{
          width: isHero ? '44%' : '56%',
          height: isHero ? '54%' : '62%',
          left: isHero ? '34%' : '6%',
          bottom: isHero ? '12%' : '-18%',
          background: `radial-gradient(circle, ${palette.glowB} 0%, transparent 72%)`,
        }}
      />

      {/* Architectural cinematic framing & anamorphic light motifs */}
      <svg
        viewBox="0 0 1200 675"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 w-full h-full opacity-70"
      >
        <defs>
          <linearGradient id={`beam-${variant}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={palette.warm} stopOpacity="0.22" />
            <stop offset="100%" stopColor={palette.accent} stopOpacity="0" />
          </linearGradient>
          <linearGradient id={`pane-${variant}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#f3f2f0" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#f3f2f0" stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {/* Subtle volumetric light shaft */}
        <polygon points="560,0 1120,0 890,675 380,675" fill={`url(#beam-${variant})`} />

        {/* Architectural mullions / studio mirror framing */}
        <g stroke="rgba(243,242,240,0.09)" strokeWidth="1.2" fill="none">
          <rect x="640" y="96" width="210" height="390" rx="2" fill={`url(#pane-${variant})`} />
          <rect x="876" y="128" width="180" height="358" rx="2" fill={`url(#pane-${variant})`} />
          <line x1="0" y1="486" x2="1200" y2="486" strokeOpacity="0.12" />
          <line x1="640" y1="291" x2="850" y2="291" strokeOpacity="0.14" />
        </g>

        {/* Warm practical bulb accents */}
        <g fill={palette.warm} opacity="0.65">
          <circle cx="672" cy="126" r="3" />
          <circle cx="745" cy="126" r="3" />
          <circle cx="818" cy="126" r="3" />
          <circle cx="912" cy="158" r="2.5" />
          <circle cx="998" cy="158" r="2.5" />
        </g>

        {/* Anamorphic horizontal flare */}
        <rect
          x="520"
          y="240"
          width="540"
          height="1.5"
          fill={palette.accent}
          opacity="0.32"
        />

        {/* Subtle foreground silhouette */}
        <path
          d="M735 675 C735 545 772 470 818 470 C864 470 902 545 902 675 Z"
          fill="#07070a"
          opacity="0.72"
        />
        <circle cx="818" cy="418" r="36" fill="#07070a" opacity="0.74" />
      </svg>
    </div>
  );
}
