'use client';

import { memo } from 'react';

/**
 * Single shared SVG <defs> registry mounted once inside the canvas workspace.
 * Pure minimalist monochrome palette (black, white, and neutral greys).
 */
function SharedSvgDefsComponent() {
  return (
    <svg
      width="0"
      height="0"
      aria-hidden="true"
      focusable="false"
      className="pointer-events-none absolute h-0 w-0 overflow-hidden"
    >
      <defs>
        {/* Hexagon outer stroke gradients */}
        <linearGradient id="lt-hex-stroke-completed" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#D4D4D4" />
        </linearGradient>

        <linearGradient id="lt-hex-stroke-in_progress" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#A3A3A3" />
          <stop offset="100%" stopColor="#525252" />
        </linearGradient>

        <linearGradient id="lt-hex-stroke-unstarted" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#333333" />
          <stop offset="100%" stopColor="#242424" />
        </linearGradient>

        <linearGradient id="lt-hex-stroke-unstarted-hover" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#737373" />
          <stop offset="100%" stopColor="#404040" />
        </linearGradient>

        {/* Hexagon interior matte fills */}
        <linearGradient id="lt-hex-fill-completed" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#212121" />
          <stop offset="100%" stopColor="#141414" />
        </linearGradient>

        <linearGradient id="lt-hex-fill-in_progress" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#181818" />
          <stop offset="100%" stopColor="#101010" />
        </linearGradient>

        <linearGradient id="lt-hex-fill-unstarted" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#121212" />
          <stop offset="100%" stopColor="#0D0D0D" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export const SharedSvgDefs = memo(SharedSvgDefsComponent);
