'use client';

import { memo } from 'react';
import { useViewport } from '@xyflow/react';
import { ChevronsDownUp, ChevronsUpDown, Maximize2 } from 'lucide-react';

interface BottomLeftHudProps {
  hasAnyExpandable: boolean;
  allExpanded: boolean;
  anyExpanded: boolean;
  onExpandAll: () => void;
  onCollapseAll: () => void;
  onFitToCanvas: () => void;
}

function ZoomReadout() {
  const { zoom } = useViewport();
  return (
    <span className="whitespace-nowrap shrink-0 text-[#737373]">
      Zoom{' '}
      <span className="font-mono text-[#E5E5E5]">{Math.round(zoom * 100)}%</span>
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
      className="lt-panel absolute bottom-4 left-4 sm:bottom-6 sm:left-6 z-20 flex items-center gap-2 sm:gap-2.5 rounded-lg px-3 py-2 text-xs tabular-nums"
    >
      <ZoomReadout />

      {hasAnyExpandable && (
        <>
          <span aria-hidden="true" className="h-3.5 w-px bg-[#262626]" />

          <button
            type="button"
            onClick={onExpandAll}
            disabled={allExpanded}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded px-1.5 py-0.5 text-[#A3A3A3] transition-colors duration-150 hover:bg-[#1C1C1C] hover:text-[#FAFAFA] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#FAFAFA] whitespace-nowrap shrink-0 disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent disabled:hover:text-[#A3A3A3]"
          >
            <ChevronsUpDown className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Expand all</span>
            <span className="sm:hidden">Expand</span>
          </button>

          <button
            type="button"
            onClick={onCollapseAll}
            disabled={!anyExpanded}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded px-1.5 py-0.5 text-[#A3A3A3] transition-colors duration-150 hover:bg-[#1C1C1C] hover:text-[#FAFAFA] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#FAFAFA] whitespace-nowrap shrink-0 disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent disabled:hover:text-[#A3A3A3]"
          >
            <ChevronsDownUp className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Collapse all</span>
            <span className="sm:hidden">Collapse</span>
          </button>
        </>
      )}

      <span aria-hidden="true" className="h-3.5 w-px bg-[#262626]" />

      <button
        type="button"
        onClick={onFitToCanvas}
        className="inline-flex cursor-pointer items-center gap-1.5 rounded px-1.5 py-0.5 text-[#E5E5E5] transition-colors duration-150 hover:bg-[#1C1C1C] hover:text-[#FAFAFA] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#FAFAFA] whitespace-nowrap shrink-0"
      >
        <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="hidden sm:inline">Fit view</span>
        <span className="sm:hidden">Fit</span>
      </button>
    </nav>
  );
}

export const BottomLeftHud = memo(BottomLeftHudComponent);
