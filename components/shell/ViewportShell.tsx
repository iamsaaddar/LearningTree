'use client';

import { useSyncExternalStore } from 'react';
import { motion } from 'motion/react';
import { GitBranch, Play } from 'lucide-react';
import { useLearningTreeStore } from '@/store/useLearningTreeStore';
import { getTreeProgress } from '@/lib/tree-status';
import { createDemoAlgorithmsTree } from '@/lib/demo-tree';
import { LearningTreeCanvas } from '@/components/canvas/LearningTreeCanvas';

const emptySubscribe = () => () => {};

export function ViewportShell() {
  const hydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const activeTreeId = useLearningTreeStore((state) => state.activeTreeId);
  const trees = useLearningTreeStore((state) => state.trees);
  const createTreeFromOutline = useLearningTreeStore(
    (state) => state.createTreeFromOutline
  );

  const activeTree = activeTreeId ? trees[activeTreeId] ?? null : null;
  const progress = getTreeProgress(activeTree);

  const handleLoadDemo = () => {
    createTreeFromOutline(createDemoAlgorithmsTree());
  };

  return (
    <main className="relative flex h-dvh w-full flex-col items-center justify-center overflow-hidden lt-blueprint-grid">
      {/* Subtle sci-fi viewport corner L-brackets */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-4 left-4 z-30 h-5 w-5 border-t border-l border-[#38BDF8]/30"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-4 right-4 z-30 h-5 w-5 border-t border-r border-[#38BDF8]/30"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-4 left-4 z-30 h-5 w-5 border-b border-l border-[#38BDF8]/30"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-4 right-4 z-30 h-5 w-5 border-b border-r border-[#38BDF8]/30"
      />

      {/* Top-left floating brand frame */}
      <header className="lt-hud-glass absolute top-6 left-6 z-20 flex items-center gap-3 rounded-lg px-4 py-2.5">
        <GitBranch className="h-4 w-4 text-[#22D3EE]" aria-hidden="true" />
        <span className="font-sans text-sm font-semibold tracking-[0.06em] uppercase text-[#F1F5F9] whitespace-nowrap shrink-0">
          LearningTree
        </span>
        {hydrated && activeTree && (
          <>
            <span aria-hidden="true" className="text-[#334155]">
              /
            </span>
            <span className="font-mono text-xs tracking-wide uppercase text-[#94A3B8] whitespace-nowrap shrink-0">
              {activeTree.subjectTitle}
            </span>
          </>
        )}
      </header>

      {/* Top-right live progress frame */}
      {hydrated && (
        <div className="lt-hud-glass absolute top-6 right-6 z-20 hidden sm:flex flex-col gap-1.5 rounded-lg px-4 py-2.5">
          <div className="flex items-center gap-2 font-mono text-xs tabular-nums tracking-wide text-[#F1F5F9]">
            <span className="text-[#64748B]">Progress</span>
            <span>
              {progress.completedCount} / {progress.totalCount}
            </span>
            <span className="text-[#22D3EE]">[{progress.percentage}%]</span>
          </div>
          <div className="h-1 w-44 overflow-hidden rounded-full bg-[#1E293B]">
            <div
              className="h-full origin-left rounded-full bg-[#22D3EE] transition-transform duration-200"
              style={{ transform: `scaleX(${progress.percentage / 100})` }}
            />
          </div>
        </div>
      )}

      {/* Full-viewport interactive canvas or centered empty state */}
      {hydrated && activeTree ? (
        <div className="absolute inset-0">
          <LearningTreeCanvas tree={activeTree} />
        </div>
      ) : (
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="lt-hud-glass relative z-10 mx-6 flex w-full max-w-md flex-col items-center rounded-xl p-8 text-center"
        >
          <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl border border-[#22D3EE]/35 bg-[#071A26] shadow-[0_0_24px_rgba(34,211,238,0.18)]">
            <GitBranch className="h-5 w-5 text-[#22D3EE]" aria-hidden="true" />
          </div>

          <h1 className="font-sans text-2xl font-semibold tracking-tight text-[#F1F5F9] [text-wrap:balance]">
            Start your study roadmap
          </h1>

          <p className="mt-2.5 max-w-xs text-sm leading-relaxed text-[#94A3B8]">
            Explore the interactive Algorithms skill tree to test expanding
            branches, roll-up lighting, and canvas navigation.
          </p>

          <button
            type="button"
            onClick={handleLoadDemo}
            className="mt-6 inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#22D3EE]/60 bg-[#071A26] px-5 py-2.5 font-mono text-xs font-medium uppercase tracking-wider text-[#E0F2FE] shadow-[0_0_18px_rgba(34,211,238,0.2)] transition-all duration-150 hover:border-[#22D3EE] hover:bg-[#0B283A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22D3EE]"
          >
            <Play className="h-3.5 w-3.5 text-[#22D3EE]" aria-hidden="true" />
            <span>Load Demo Tree</span>
          </button>
        </motion.section>
      )}
    </main>
  );
}
