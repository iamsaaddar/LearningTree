'use client';

import { motion } from 'motion/react';
import { GitBranch, Play, Plus, Upload } from 'lucide-react';

interface EmptyCanvasStateProps {
  onOpenNewOutline: () => void;
  onLoadDemoTree: () => void;
  onTriggerImportJson: () => void;
}

export function EmptyCanvasState({
  onOpenNewOutline,
  onLoadDemoTree,
  onTriggerImportJson,
}: EmptyCanvasStateProps) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
      className="lt-tooltip-glass relative z-10 mx-6 flex w-full max-w-md flex-col items-center rounded-xl p-8 text-center shadow-[0_24px_64px_rgba(0,0,0,0.62)]"
    >
      <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl border border-[#22D3EE]/35 bg-[#071A26] shadow-[0_0_24px_rgba(34,211,238,0.2)]">
        <GitBranch className="h-5 w-5 text-[#22D3EE]" aria-hidden="true" />
      </div>

      <h1 className="font-sans text-2xl font-semibold tracking-tight text-[#F1F5F9] [text-wrap:balance]">
        Start your study roadmap
      </h1>

      <p className="mt-2.5 max-w-xs text-sm leading-relaxed text-[#94A3B8]">
        Turn a raw subject outline into an interactive skill tree, or explore
        the built-in Algorithms example.
      </p>

      <div className="mt-6 flex w-full flex-col gap-2.5">
        <button
          type="button"
          onClick={onOpenNewOutline}
          className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#22D3EE]/70 bg-[#071A26] px-5 py-2.5 font-mono text-xs font-medium uppercase tracking-wider text-[#E0F2FE] shadow-[0_0_20px_rgba(34,211,238,0.22)] transition-all duration-150 hover:border-[#22D3EE] hover:bg-[#0B283A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22D3EE]"
        >
          <Plus className="h-3.5 w-3.5 text-[#22D3EE]" aria-hidden="true" />
          <span>New Outline</span>
        </button>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={onLoadDemoTree}
            className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[#334155] bg-[#0C1219]/90 px-3 py-2 font-mono text-[11px] uppercase tracking-wide text-[#CBD5E1] transition-colors duration-150 hover:border-[#38BDF8]/50 hover:text-[#E0F2FE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22D3EE] whitespace-nowrap"
          >
            <Play className="h-3 w-3 text-[#64748B]" aria-hidden="true" />
            <span>Load Demo</span>
          </button>

          <button
            type="button"
            onClick={onTriggerImportJson}
            className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[#334155] bg-[#0C1219]/90 px-3 py-2 font-mono text-[11px] uppercase tracking-wide text-[#CBD5E1] transition-colors duration-150 hover:border-[#38BDF8]/50 hover:text-[#E0F2FE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22D3EE] whitespace-nowrap"
          >
            <Upload className="h-3 w-3 text-[#64748B]" aria-hidden="true" />
            <span>Import JSON</span>
          </button>
        </div>
      </div>
    </motion.section>
  );
}
