'use client';

import { memo } from 'react';

/**
 * Single shared SVG <defs> registry mounted once inside the canvas workspace.
 * Replaces dozens of duplicate per-node and per-edge gradient definitions so
 * panning and zooming remain smooth at 60fps.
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
          <stop offset="0%" stopColor="#E0F2FE" />
          <stop offset="32%" stopColor="#22D3EE" />
          <stop offset="100%" stopColor="#0EA5E9" />
        </linearGradient>

        <linearGradient id="lt-hex-stroke-in_progress" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="55%" stopColor="#3B82F6" />
          <stop offset="100%" stopColor="#1D4ED8" />
        </linearGradient>

        <linearGradient id="lt-hex-stroke-unstarted" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#475569" />
          <stop offset="100%" stopColor="#243040" />
        </linearGradient>

        <linearGradient id="lt-hex-stroke-unstarted-hover" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#64748B" />
          <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.65" />
        </linearGradient>

        {/* Hexagon interior fill gradients */}
        <radialGradient id="lt-hex-fill-completed" cx="50%" cy="28%" r="78%">
          <stop offset="0%" stopColor="#103B54" />
          <stop offset="55%" stopColor="#082030" />
          <stop offset="100%" stopColor="#05131E" />
        </radialGradient>

        <radialGradient id="lt-hex-fill-in_progress" cx="50%" cy="28%" r="78%">
          <stop offset="0%" stopColor="#0E2C47" />
          <stop offset="58%" stopColor="#081B2C" />
          <stop offset="100%" stopColor="#05111C" />
        </radialGradient>

        <radialGradient id="lt-hex-fill-unstarted" cx="50%" cy="28%" r="78%">
          <stop offset="0%" stopColor="#121B26" />
          <stop offset="100%" stopColor="#0A1018" />
        </radialGradient>

        {/* Edge gradients using objectBoundingBox so one definition serves every edge */}
        <linearGradient id="lt-edge-grad-completed" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#22D3EE" />
          <stop offset="50%" stopColor="#38BDF8" />
          <stop offset="100%" stopColor="#22D3EE" />
        </linearGradient>

        <linearGradient id="lt-edge-grad-in_progress" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="100%" stopColor="#3B82F6" />
        </linearGradient>

        {/* Sleek top-facet glass sheen */}
        <linearGradient id="lt-hex-specular" x1="50%" y1="0%" x2="50%" y2="42%">
          <stop offset="0%" stopColor="#E0F2FE" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#E0F2FE" stopOpacity="0" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export const SharedSvgDefs = memo(SharedSvgDefsComponent);
