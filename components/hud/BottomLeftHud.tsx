'use client';

import { Maximize2, Move } from 'lucide-react';

interface BottomLeftHudProps {
  zoomPercent: number;
  isPanning: boolean;
  onFitToCanvas: () => void;
}

export function BottomLeftHud({
  zoomPercent,
  isPanning,
  onFitToCanvas,
}: BottomLeftHudProps) {
  return (
    <div
      aria-label="Canvas controls"
      className="lt-hud-glass absolute bottom-5 left-5 sm:bottom-6 sm:left-6 z-20 flex flex-wrap items-center gap-2.5 sm:gap-3 rounded-lg px-3 py-2 sm:px-3.5 font-mono text-[11px] sm:text-xs tabular-nums text-[#94A3B8] shadow-[0_8px_24px_rgba(0,0,0,0.45)]"
    >
      <span className="whitespace-nowrap shrink-0">
        [ ZOOM: <span className="text-[#F1F5F9]">{zoomPercent}%</span> ]
      </span>
      <span aria-hidden="true" className="hidden sm:inline text-[#334155]">
        ·
      </span>
      <span className="hidden sm:inline-flex items-center gap-1.5 whitespace-nowrap shrink-0">
        <Move
          className={`h-3 w-3 ${isPanning ? 'text-[#22D3EE]' : 'text-[#64748B]'}`}
          aria-hidden="true"
        />
        <span className={isPanning ? 'text-[#22D3EE]' : 'text-[#94A3B8]'}>
          [ {isPanning ? 'PANNING' : 'PAN ACTIVE'} ]
        </span>
      </span>
      <span aria-hidden="true" className="text-[#334155]">
        ·
      </span>
      <button
        type="button"
        onClick={onFitToCanvas}
        className="inline-flex cursor-pointer items-center gap-1.5 text-[#E2E8F0] transition-colors hover:text-[#22D3EE] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#22D3EE] whitespace-nowrap shrink-0 rounded"
      >
        <Maximize2 className="h-3 w-3" aria-hidden="true" />
        <span>[ FIT TO CANVAS ]</span>
      </button>
    </div>
  );
}
