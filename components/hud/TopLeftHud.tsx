'use client';

import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Check,
  ChevronDown,
  Download,
  GitBranch,
  Play,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useLearningTreeStore } from '@/store/useLearningTreeStore';
import { getTreeProgress } from '@/lib/tree-status';
import { DEMO_ALGORITHMS_TREE_ID } from '@/lib/demo-tree';
import { downloadTreeBackup } from '@/lib/tree-backup';

interface TopLeftHudProps {
  hydrated: boolean;
  onOpenNewOutline: () => void;
  onTriggerImportJson: () => void;
  onLoadDemoTree: () => void;
  onNotify: (message: string, tone?: 'info' | 'error') => void;
}

function TopLeftHudComponent({
  hydrated,
  onOpenNewOutline,
  onTriggerImportJson,
  onLoadDemoTree,
  onNotify,
}: TopLeftHudProps) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const activeTreeId = useLearningTreeStore((state) => state.activeTreeId);
  const activeTitle = useLearningTreeStore((state) =>
    state.activeTreeId ? state.trees[state.activeTreeId]?.subjectTitle ?? null : null
  );
  const treeCount = useLearningTreeStore(
    (state) => Object.keys(state.trees).length
  );
  const hasDemoSaved = useLearningTreeStore((state) =>
    Boolean(state.trees[DEMO_ALGORITHMS_TREE_ID])
  );
  const setActiveTree = useLearningTreeStore((state) => state.setActiveTree);
  const deleteTree = useLearningTreeStore((state) => state.deleteTree);
  const resetTreeProgress = useLearningTreeStore(
    (state) => state.resetTreeProgress
  );
  const exportTree = useLearningTreeStore((state) => state.exportTree);

  // Only subscribe to the full trees map while the menu is open
  const treesForMenu = useLearningTreeStore((state) =>
    dropdownOpen ? state.trees : null
  );

  // Only compute sorted rows + per-tree progress while the dropdown is actually open
  const savedRows = useMemo(() => {
    if (!treesForMenu) return [];
    return Object.values(treesForMenu)
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
      .map((tree) => ({
        tree,
        progress: getTreeProgress(tree),
      }));
  }, [treesForMenu]);

  useEffect(() => {
    if (!dropdownOpen) return;

    const handleOutsideClick = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setDropdownOpen(false);
        setConfirmDeleteId(null);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDropdownOpen(false);
        setConfirmDeleteId(null);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [dropdownOpen]);

  const handleSelectSubject = (treeId: string) => {
    setActiveTree(treeId);
    setDropdownOpen(false);
    setConfirmDeleteId(null);
  };

  const handleReset = (
    e: React.MouseEvent<HTMLButtonElement>,
    treeId: string,
    title: string
  ) => {
    e.stopPropagation();
    resetTreeProgress(treeId);
    onNotify(`Reset progress for ${title}`);
  };

  const handleExport = (
    e: React.MouseEvent<HTMLButtonElement>,
    treeId: string,
    title: string
  ) => {
    e.stopPropagation();
    const target = useLearningTreeStore.getState().trees[treeId];
    const serialized = exportTree(treeId);
    if (!target || !serialized) {
      onNotify(`Could not export ${title}.`, 'error');
      return;
    }
    downloadTreeBackup(target, serialized);
    onNotify(`Exported ${title} backup JSON`);
  };

  const handleDeleteClick = (
    e: React.MouseEvent<HTMLButtonElement>,
    treeId: string,
    title: string
  ) => {
    e.stopPropagation();
    if (confirmDeleteId === treeId) {
      deleteTree(treeId);
      setConfirmDeleteId(null);
      onNotify(`Deleted ${title}`);
      if (treeCount <= 1) {
        setDropdownOpen(false);
      }
    } else {
      setConfirmDeleteId(treeId);
    }
  };

  return (
    <div ref={containerRef} className="absolute top-4 left-4 sm:top-6 sm:left-6 z-30">
      <header className="lt-hud-glass flex items-center gap-2.5 sm:gap-3 rounded-lg px-2.5 py-2 sm:px-3 sm:py-2">
        <button
          type="button"
          onClick={onOpenNewOutline}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#22D3EE]/40 bg-[#082032] px-2.5 py-1.5 font-mono text-[11px] font-medium uppercase tracking-wider text-[#E0F2FE] transition-colors duration-150 hover:border-[#22D3EE] hover:bg-[#0C2F47] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22D3EE] whitespace-nowrap shrink-0"
        >
          <Plus className="h-3.5 w-3.5 text-[#22D3EE]" aria-hidden="true" />
          <span>New Outline</span>
        </button>

        <div className="hidden sm:flex items-center gap-2 pr-0.5">
          <GitBranch className="h-4 w-4 text-[#22D3EE]" aria-hidden="true" />
          <span className="font-sans text-xs font-semibold tracking-[0.08em] uppercase text-[#F1F5F9] whitespace-nowrap shrink-0">
            LearningTree
          </span>
        </div>

        {hydrated && treeCount > 0 && (
          <>
            <span aria-hidden="true" className="h-4 w-px bg-[#243244]" />
            <button
              type="button"
              onClick={() => {
                setDropdownOpen((prev) => !prev);
                setConfirmDeleteId(null);
              }}
              aria-expanded={dropdownOpen}
              aria-haspopup="menu"
              className="inline-flex max-w-[110px] sm:max-w-[200px] cursor-pointer items-center gap-1.5 rounded-md px-1.5 sm:px-2 py-1.5 font-mono text-[11px] uppercase tracking-wide text-[#CBD5E1] transition-colors duration-150 hover:bg-[#0E2233] hover:text-[#22D3EE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22D3EE]"
            >
              <span className="truncate">{activeTitle ?? 'Subjects'}</span>
              <ChevronDown
                className={cn(
                  'h-3.5 w-3.5 shrink-0 text-[#64748B] transition-transform duration-150',
                  dropdownOpen && 'rotate-180 text-[#22D3EE]'
                )}
                aria-hidden="true"
              />
            </button>
          </>
        )}
      </header>

      {/* Multi-Subject Switcher Dropdown */}
      <AnimatePresence>
        {dropdownOpen && hydrated && (
          <motion.div
            role="menu"
            aria-label="Saved subjects"
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
            className="lt-tooltip-glass mt-2 w-72 sm:w-80 overflow-hidden rounded-xl shadow-[0_20px_52px_rgba(0,0,0,0.72)]"
          >
            <div className="flex items-center justify-between border-b border-[#38BDF8]/12 px-3.5 py-2.5 font-mono text-[10px] uppercase tracking-wider text-[#94A3B8]">
              <span>Saved Subjects</span>
              <span className="tabular-nums text-[#64748B]">{savedRows.length}</span>
            </div>

            <div className="max-h-64 overflow-y-auto py-1">
              {savedRows.map(({ tree, progress }) => {
                const isActive = tree.id === activeTreeId;
                const isConfirming = confirmDeleteId === tree.id;

                return (
                  <div
                    key={tree.id}
                    className={cn(
                      'group flex items-center gap-2 px-3 py-2 transition-colors',
                      isActive ? 'bg-[#082032]/90' : 'hover:bg-[#0B1926]/80'
                    )}
                  >
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => handleSelectSubject(tree.id)}
                      className="min-w-0 flex-1 cursor-pointer rounded text-left focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#22D3EE]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={cn(
                            'truncate font-sans text-xs font-semibold uppercase tracking-wide',
                            isActive ? 'text-[#22D3EE]' : 'text-[#E2E8F0]'
                          )}
                        >
                          {tree.subjectTitle}
                        </span>
                        <span className="font-mono text-[10px] tabular-nums text-[#94A3B8] shrink-0">
                          {progress.percentage}%
                        </span>
                      </div>

                      <div className="mt-1.5 flex items-center gap-2">
                        <div className="h-1 flex-1 overflow-hidden rounded-full bg-[#1E293B]">
                          <div
                            className="h-full origin-left rounded-full bg-[#22D3EE] transition-transform duration-200"
                            style={{
                              transform: `scaleX(${progress.percentage / 100})`,
                            }}
                          />
                        </div>
                        <span className="font-mono text-[9.5px] tabular-nums text-[#64748B] shrink-0">
                          {progress.completedCount}/{progress.totalCount}
                        </span>
                      </div>
                    </button>

                    <div className="flex items-center gap-0.5 shrink-0">
                      <button
                        type="button"
                        onClick={(e) =>
                          handleExport(e, tree.id, tree.subjectTitle)
                        }
                        title={`Export ${tree.subjectTitle} as JSON`}
                        aria-label={`Export ${tree.subjectTitle} as JSON`}
                        className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-[#64748B] transition-colors hover:bg-[#132536] hover:text-[#22D3EE] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#22D3EE]"
                      >
                        <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>

                      <button
                        type="button"
                        onClick={(e) =>
                          handleReset(e, tree.id, tree.subjectTitle)
                        }
                        title={`Reset progress for ${tree.subjectTitle}`}
                        aria-label={`Reset progress for ${tree.subjectTitle}`}
                        className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-[#64748B] transition-colors hover:bg-[#132536] hover:text-[#22D3EE] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#22D3EE]"
                      >
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>

                      <button
                        type="button"
                        onClick={(e) =>
                          handleDeleteClick(e, tree.id, tree.subjectTitle)
                        }
                        title={
                          isConfirming
                            ? `Confirm delete ${tree.subjectTitle}`
                            : `Delete ${tree.subjectTitle}`
                        }
                        aria-label={
                          isConfirming
                            ? `Confirm delete ${tree.subjectTitle}`
                            : `Delete ${tree.subjectTitle}`
                        }
                        className={cn(
                          'flex h-7 w-7 cursor-pointer items-center justify-center rounded-md transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#22D3EE]',
                          isConfirming
                            ? 'bg-red-500/20 text-red-400 hover:bg-red-500/30'
                            : 'text-[#64748B] hover:bg-[#132536] hover:text-red-400'
                        )}
                      >
                        {isConfirming ? (
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex flex-col gap-0.5 border-t border-[#38BDF8]/12 p-1.5">
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setDropdownOpen(false);
                  onOpenNewOutline();
                }}
                className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 font-mono text-[11px] uppercase tracking-wide text-[#E0F2FE] transition-colors hover:bg-[#0B283A] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#22D3EE]"
              >
                <Plus className="h-3.5 w-3.5 text-[#22D3EE]" aria-hidden="true" />
                <span>New Outline</span>
              </button>

              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setDropdownOpen(false);
                  onTriggerImportJson();
                }}
                className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 font-mono text-[11px] uppercase tracking-wide text-[#CBD5E1] transition-colors hover:bg-[#0F2032] hover:text-[#F1F5F9] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#22D3EE]"
              >
                <Upload className="h-3.5 w-3.5 text-[#64748B]" aria-hidden="true" />
                <span>Import JSON</span>
              </button>

              {!hasDemoSaved && (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setDropdownOpen(false);
                    onLoadDemoTree();
                  }}
                  className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 font-mono text-[11px] uppercase tracking-wide text-[#CBD5E1] transition-colors hover:bg-[#0F2032] hover:text-[#22D3EE] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#22D3EE]"
                >
                  <Play className="h-3.5 w-3.5 text-[#64748B]" aria-hidden="true" />
                  <span>Load Demo Tree</span>
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export const TopLeftHud = memo(TopLeftHudComponent);
