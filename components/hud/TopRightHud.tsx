'use client';

import { memo } from 'react';
import type { TreeProgressStats } from '@/types/learning-tree';

interface TopRightHudProps {
  progress: TreeProgressStats;
}

function TopRightHudComponent({ progress }: TopRightHudProps) {
  return (
    <aside
      aria-label="Study progress"
      className="lt-hud-glass absolute top-4 right-4 sm:top-6 sm:right-6 z-20 flex flex-col gap-1.5 rounded-lg px-3.5 py-2 sm:px-4 sm:py-2.5"
    >
      <div className="flex items-center gap-1.5 sm:gap-2 font-mono text-[10.5px] sm:text-xs tabular-nums tracking-wide text-[#F1F5F9] whitespace-nowrap">
        <span className="hidden md:inline text-[#94A3B8]">Progress</span>
        <span aria-hidden="true" className="hidden md:inline text-[#334155]">
          ·
        </span>
        <span>
          {progress.completedCount} / {progress.totalCount}
        </span>
        <span className="hidden sm:inline text-[#64748B]">completed</span>
        <span className="text-[#22D3EE]">{progress.percentage}%</span>
      </div>

      <div
        role="progressbar"
        aria-label="Nodes completed"
        aria-valuenow={progress.percentage}
        aria-valuemin={0}
        aria-valuemax={100}
        className="h-1.5 w-28 sm:w-52 overflow-hidden rounded-full bg-[#152231]"
      >
        <div
          className="h-full origin-left rounded-full bg-gradient-to-r from-[#3B82F6] to-[#22D3EE] shadow-[0_0_10px_rgba(34,211,238,0.65)] transition-transform duration-200 ease-out"
          style={{ transform: `scaleX(${progress.percentage / 100})` }}
        />
      </div>
    </aside>
  );
}

export const TopRightHud = memo(TopRightHudComponent);
