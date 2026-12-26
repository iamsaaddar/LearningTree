'use client';

import { memo } from 'react';
import { useViewport } from '@xyflow/react';
import { ChevronsDownUp, ChevronsUpDown, Maximize2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface BottomLeftHudProps {
  hasAnyExpandable: boolean;
  allExpanded: boolean;
  anyExpanded: boolean;
  onExpandAll: () => void;
  onCollapseAll: () => void;
  onFitToCanvas: () => void;
}

/**
 * Isolated viewport leaf component: owns `useViewport()` so 60fps pan/zoom
 * updates only re-render the numeric zoom label—never the canvas or nodes.
 */
function ZoomReadout() {
  const { zoom } = useViewport();
  return (
    <span className="whitespace-nowrap shrink-0 text-[#94A3B8]">
      Zoom <span className="text-[#F1F5F9]">{Math.round(zoom * 100)}%</span>
    </span>
  );
}

function BottomLeftHudComponent({
  hasAnyExpandable,
  allExpanded,
  anyExpanded,
  onExpandAll,
  onCollapseAll,
  onFitToCanvas,
}: BottomLeftHudProps) {
  return (
    <nav
      aria-label="Canvas controls"
      className="lt-hud-glass absolute bottom-4 left-4 sm:bottom-6 sm:left-6 z-20 flex items-center gap-2 sm:gap-2.5 rounded-lg px-3 py-2 font-mono text-[11px] sm:text-xs tabular-nums"
    >
      <ZoomReadout />

      {hasAnyExpandable && (
        <>
          <span aria-hidden="true" className="h-3.5 w-px bg-[#243244]" />

          <button
            type="button"
            onClick={onExpandAll}
            disabled={allExpanded}
            className={cn(
              'inline-flex cursor-pointer items-center gap-1.5 rounded px-1.5 py-0.5 text-[#CBD5E1] transition-colors duration-150 hover:bg-[#0E2233] hover:text-[#22D3EE] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#22D3EE] whitespace-nowrap shrink-0 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-[#CBD5E1]'
            )}
          >
            <ChevronsUpDown className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Expand All</span>
            <span className="sm:hidden">Expand</span>
          </button>

          <button
            type="button"
            onClick={onCollapseAll}
            disabled={!anyExpanded}
            className={cn(
              'inline-flex cursor-pointer items-center gap-1.5 rounded px-1.5 py-0.5 text-[#CBD5E1] transition-colors duration-150 hover:bg-[#0E2233] hover:text-[#22D3EE] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#22D3EE] whitespace-nowrap shrink-0 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-[#CBD5E1]'
            )}
          >
            <ChevronsDownUp className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Collapse All</span>
            <span className="sm:hidden">Collapse</span>
          </button>
        </>
      )}

      <span aria-hidden="true" className="h-3.5 w-px bg-[#243244]" />

      <button
        type="button"
        onClick={onFitToCanvas}
        className="inline-flex cursor-pointer items-center gap-1.5 rounded px-1.5 py-0.5 text-[#E2E8F0] transition-colors duration-150 hover:bg-[#0E2233] hover:text-[#22D3EE] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#22D3EE] whitespace-nowrap shrink-0"
      >
        <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="hidden sm:inline">Fit View</span>
        <span className="sm:hidden">Fit</span>
      </button>
    </nav>
  );
}

export const BottomLeftHud = memo(BottomLeftHudComponent);
