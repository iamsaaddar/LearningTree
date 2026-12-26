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
      className="lt-panel absolute top-4 right-4 sm:top-6 sm:right-6 z-20 flex flex-col gap-2 rounded-lg px-3.5 py-2.5 sm:px-4"
    >
      <div className="flex items-center gap-1.5 sm:gap-2 font-mono text-[11px] sm:text-xs tabular-nums text-[#E5E5E5] whitespace-nowrap">
        <span className="hidden md:inline font-sans text-[#737373]">Progress</span>
        <span aria-hidden="true" className="hidden md:inline text-[#333333]">
          ·
        </span>
        <span>
          {progress.completedCount} / {progress.totalCount}
        </span>
        <span className="hidden sm:inline font-sans text-[#737373]">
          completed
        </span>
        <span className="text-[#FAFAFA] font-medium">{progress.percentage}%</span>
      </div>

      <div
        role="progressbar"
        aria-label="Nodes completed"
        aria-valuenow={progress.percentage}
        aria-valuemin={0}
        aria-valuemax={100}
        className="h-1 w-28 sm:w-48 overflow-hidden rounded-full bg-[#262626]"
      >
        <div
          className="h-full origin-left rounded-full bg-[#FAFAFA] transition-transform duration-200 ease-out"
          style={{ transform: `scaleX(${progress.percentage / 100})` }}
        />
      </div>
    </aside>
  );
}

export const TopRightHud = memo(TopRightHudComponent);
