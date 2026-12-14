import React, { useState } from 'react';

function MotifLayer({ motif, accent, secondary }) {
  switch (motif) {
    case 'orbit':
      return (
        <g fill="none" strokeWidth="1.4">
          <circle cx="200" cy="215" r="78" stroke={accent} strokeOpacity="0.45" />
          <ellipse cx="200" cy="215" rx="135" ry="42" transform="rotate(-24 200 215)" stroke={secondary} strokeOpacity="0.55" />
          <circle cx="200" cy="215" r="34" fill={accent} fillOpacity="0.22" stroke={accent} strokeOpacity="0.8" />
          <circle cx="298" cy="170" r="7" fill={secondary} />
        </g>
      );
    case 'harbor':
      return (
        <g>
          <path d="M0 365 Q100 345 200 365 T400 365 L400 600 L0 600 Z" fill="#07070b" fillOpacity="0.72" />
          <rect x="64" y="210" width="46" height="155" fill="#0b0b11" stroke={accent} strokeOpacity="0.35" />
          <rect x="122" y="160" width="58" height="205" fill="#0b0b11" stroke={secondary} strokeOpacity="0.35" />
          <line x1="150" y1="160" x2="295" y2="110" stroke={accent} strokeWidth="2" strokeOpacity="0.7" />
          <circle cx="295" cy="110" r="5" fill={secondary} />
        </g>
      );
    case 'storm':
      return (
        <g>
          <path d="M230 70 L170 210 L215 210 L155 360" fill="none" stroke={accent} strokeWidth="3" strokeOpacity="0.85" />
          <g stroke={secondary} strokeOpacity="0.25" strokeWidth="1.2">
            <line x1="40" y1="90" x2="110" y2="230" />
            <line x1="110" y1="60" x2="180" y2="200" />
            <line x1="270" y1="80" x2="340" y2="220" />
            <line x1="210" y1="140" x2="280" y2="280" />
          </g>
        </g>
      );
    case 'lantern':
      return (
        <g>
          <circle cx="200" cy="210" r="64" fill={secondary} fillOpacity="0.18" />
          <rect x="166" y="152" width="68" height="96" rx="22" fill={secondary} fillOpacity="0.3" stroke={secondary} strokeOpacity="0.8" />
          <line x1="200" y1="90" x2="200" y2="152" stroke={accent} strokeOpacity="0.6" />
          <circle cx="110" cy="130" r="14" fill={accent} fillOpacity="0.35" />
          <circle cx="292" cy="168" r="11" fill={secondary} fillOpacity="0.45" />
          <circle cx="268" cy="290" r="8" fill={accent} fillOpacity="0.4" />
        </g>
      );
    case 'grid':
      return (
        <g stroke={accent} strokeOpacity="0.32" fill="none">
          <line x1="200" y1="40" x2="200" y2="410" strokeWidth="1.5" strokeOpacity="0.7" />
          <circle cx="200" cy="210" r="52" />
          <circle cx="200" cy="210" r="98" strokeDasharray="6 6" />
          <circle cx="200" cy="210" r="142" strokeOpacity="0.18" />
          <line x1="40" y1="210" x2="360" y2="210" strokeOpacity="0.35" />
        </g>
      );
    case 'reel':
      return (
        <g fill="none" stroke={accent}>
          <circle cx="200" cy="210" r="86" strokeWidth="2" strokeOpacity="0.6" />
          <circle cx="200" cy="210" r="24" strokeWidth="2" strokeOpacity="0.85" />
          <circle cx="200" cy="152" r="16" strokeOpacity="0.45" />
          <circle cx="200" cy="268" r="16" strokeOpacity="0.45" />
          <circle cx="142" cy="210" r="16" strokeOpacity="0.45" />
          <circle cx="258" cy="210" r="16" strokeOpacity="0.45" />
        </g>
      );
    case 'track':
      return (
        <g fill="none">
          <path d="M120 420 L184 150 M280 420 L216 150" stroke={accent} strokeWidth="2.2" strokeOpacity="0.75" />
          <line x1="142" y1="340" x2="258" y2="340" stroke={secondary} strokeOpacity="0.45" />
          <line x1="156" y1="280" x2="244" y2="280" stroke={secondary} strokeOpacity="0.45" />
          <line x1="170" y1="220" x2="230" y2="220" stroke={secondary} strokeOpacity="0.45" />
          <circle cx="200" cy="145" r="18" fill={accent} fillOpacity="0.35" />
        </g>
      );
    case 'gear':
      return (
        <g fill="none" stroke={accent}>
          <circle cx="200" cy="215" r="72" strokeWidth="3" strokeDasharray="14 10" strokeOpacity="0.7" />
          <circle cx="200" cy="215" r="44" strokeWidth="1.5" strokeOpacity="0.6" />
          <circle cx="272" cy="138" r="34" stroke={secondary} strokeWidth="2.5" strokeDasharray="9 7" strokeOpacity="0.6" />
        </g>
      );
    case 'sonar':
      return (
        <g fill="none" stroke={accent}>
          <circle cx="200" cy="230" r="36" strokeOpacity="0.85" />
          <circle cx="200" cy="230" r="76" strokeOpacity="0.5" />
          <circle cx="200" cy="230" r="118" strokeOpacity="0.28" />
          <line x1="200" y1="230" x2="296" y2="150" stroke={secondary} strokeWidth="2" strokeOpacity="0.8" />
        </g>
      );
    case 'neon':
      return (
        <g fill="none">
          <rect x="76" y="106" width="248" height="218" rx="4" stroke={accent} strokeWidth="1.8" strokeOpacity="0.65" />
          <rect x="104" y="134" width="192" height="162" rx="2" stroke={secondary} strokeWidth="1.4" strokeOpacity="0.5" />
          <line x1="50" y1="215" x2="350" y2="215" stroke={accent} strokeWidth="2" strokeOpacity="0.75" />
        </g>
      );
    case 'arch':
      return (
        <g fill="none" stroke={accent}>
          <path d="M110 380 L110 210 A90 90 0 0 1 290 210 L290 380" strokeWidth="1.8" strokeOpacity="0.6" />
          <path d="M142 380 L142 215 A58 58 0 0 1 258 215 L258 380" stroke={secondary} strokeWidth="1.4" strokeOpacity="0.55" />
          <line x1="200" y1="120" x2="200" y2="380" strokeOpacity="0.25" />
        </g>
      );
    case 'tower':
    default:
      return (
        <g fill="none">
          <path d="M155 390 L194 125 L206 125 L245 390" stroke={accent} strokeWidth="1.8" strokeOpacity="0.7" />
          <circle cx="200" cy="122" r="9" fill={secondary} fillOpacity="0.9" />
          <circle cx="200" cy="122" r="28" stroke={accent} strokeOpacity="0.5" />
          <circle cx="200" cy="122" r="56" stroke={accent} strokeOpacity="0.25" />
          <line x1="170" y1="270" x2="230" y2="270" stroke={secondary} strokeOpacity="0.4" />
        </g>
      );
  }
}

/**
 * Renders a movie poster / avatar.
 * Supports custom external image URL (with graceful fallback) or bespoke cinematic SVG poster art.
 */
export default function MovieAvatar({
  title = 'Untitled',
  subtitle = '',
  posterUrl = '',
  posterTheme,
  compact = false,
  className = '',
}) {
  const [imgFailed, setImgFailed] = useState(false);

  const theme = posterTheme || {
    palette: ['#102526', '#11141c', '#07080b'],
    accent: '#33bfae',
    secondary: '#b4efe6',
    motif: 'orbit',
  };

  if (posterUrl && !imgFailed) {
    return (
      <img
        src={posterUrl}
        alt={`Avatar phim ${title}`}
        onError={() => setImgFailed(true)}
        className={`w-full h-full object-cover ${className}`}
      />
    );
  }

  return (
    <div
      className={`relative w-full h-full overflow-hidden select-none ${className}`}
      style={{
        background: `linear-gradient(155deg, ${theme.palette[0]} 0%, ${theme.palette[1]} 54%, ${theme.palette[2]} 100%)`,
      }}
      aria-label={`Poster phim ${title}`}
    >
      {/* Ambient studio glow */}
      <div
        className="absolute -top-[10%] -right-[14%] w-[85%] h-[65%] rounded-full blur-2xl opacity-55"
        style={{
          background: `radial-gradient(circle, ${theme.accent}55 0%, transparent 72%)`,
        }}
      />
      <div
        className="absolute bottom-[12%] -left-[12%] w-[70%] h-[50%] rounded-full blur-2xl opacity-40"
        style={{
          background: `radial-gradient(circle, ${theme.secondary}44 0%, transparent 72%)`,
        }}
      />

      {/* Bespoke geometric/cinematic poster motif */}
      <svg
        viewBox="0 0 400 600"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 w-full h-full"
        aria-hidden="true"
      >
        <MotifLayer motif={theme.motif} accent={theme.accent} secondary={theme.secondary} />
      </svg>

      {/* Bottom editorial vignette + title lockup on full posters */}
      {!compact && (
        <div
          className="absolute inset-x-0 bottom-0 p-[14px] pt-[46px] flex flex-col justify-end"
          style={{
            background:
              'linear-gradient(180deg, rgba(6,6,8,0) 0%, rgba(6,6,8,0.72) 48%, rgba(6,6,8,0.95) 100%)',
          }}
        >
          {subtitle && (
            <span className="text-[9.5px] font-bold tracking-[0.2em] uppercase text-[var(--text-2)] truncate mb-[3px]">
              {subtitle}
            </span>
          )}
          <span className="text-[15px] font-bold tracking-[-0.015em] leading-[1.18] text-[var(--text)] line-clamp-2">
            {title}
          </span>
        </div>
      )}
    </div>
  );
}
