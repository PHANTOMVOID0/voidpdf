import React from 'react';

/**
 * Cosmic void logo: a black hole whose accretion disk spins forever.
 * Pure SVG + CSS (see .void-logo-* in globals.css) so it is server-renderable and cheap.
 */
export function VoidLogo({ size = 36, className = '' }: { size?: number; className?: string }) {
  const id = React.useId().replace(/:/g, '');
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      role="img"
      aria-label="voidpdf"
      className={`void-logo ${className}`}
    >
      <defs>
        <radialGradient id={`g-${id}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#000" />
          <stop offset="46%" stopColor="#000" />
          <stop offset="62%" stopColor="#6d28d9" stopOpacity=".85" />
          <stop offset="100%" stopColor="#6d28d9" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`a-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#a78bfa" />
          <stop offset="50%" stopColor="#f472b6" />
          <stop offset="100%" stopColor="#22d3ee" />
        </linearGradient>
      </defs>
      {/* soft halo */}
      <circle cx="32" cy="32" r="30" fill={`url(#g-${id})`} className="void-logo-pulse" />
      {/* outer spiral arms - spin clockwise */}
      <g className="void-logo-spin" style={{ transformOrigin: '32px 32px' }}>
        <path d="M32 4 C50 6 60 22 56 36 C52 50 36 58 24 54" fill="none" stroke={`url(#a-${id})`} strokeWidth="3" strokeLinecap="round" opacity=".95" />
        <path d="M32 60 C14 58 4 42 8 28 C12 14 28 6 40 10" fill="none" stroke={`url(#a-${id})`} strokeWidth="3" strokeLinecap="round" opacity=".7" />
      </g>
      {/* inner ring - spins the other way, faster */}
      <g className="void-logo-spin-rev" style={{ transformOrigin: '32px 32px' }}>
        <circle cx="32" cy="32" r="15" fill="none" stroke="#c4b5fd" strokeWidth="2" strokeDasharray="20 12 6 12" strokeLinecap="round" />
      </g>
      {/* event horizon */}
      <circle cx="32" cy="32" r="10" fill="#000" stroke="#ddd6fe" strokeOpacity=".55" strokeWidth="1" />
    </svg>
  );
}

export default VoidLogo;
