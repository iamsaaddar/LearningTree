'use client';

import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Check,
  ChevronDown,
  Download,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useLearningTreeStore } from '@/store/useLearningTreeStore';
import { getTreeProgress } from '@/lib/tree-status';
import { downloadTreeBackup } from '@/lib/tree-backup';

interface TopLeftHudProps {
  hydrated: boolean;
  onOpenNewOutline: () => void;
  onNotify: (message: string, tone?: 'info' | 'error') => void;
}

function TopLeftHudComponent({
  hydrated,
  onOpenNewOutline,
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
  const setActiveTree = useLearningTreeStore((state) => state.setActiveTree);
  const deleteTree = useLearningTreeStore((state) => state.deleteTree);
  const resetTreeProgress = useLearningTreeStore(
    (state) => state.resetTreeProgress
  );
  const exportTree = useLearningTreeStore((state) => state.exportTree);

  const treesForMenu = useLearningTreeStore((state) =>
    dropdownOpen ? state.trees : null
  );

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
    onNotify(`Exported ${title} JSON`);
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
      <header className="lt-panel flex items-center gap-2.5 sm:gap-3 rounded-lg px-2.5 py-2 sm:px-3">
        <button
          type="button"
          onClick={onOpenNewOutline}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-[#FAFAFA] px-3 py-1.5 font-sans text-xs font-medium text-[#0A0A0A] transition-colors duration-150 hover:bg-[#E5E5E5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FAFAFA] focus-visible:ring-offset-2 focus-visible:ring-offset-[#121212] whitespace-nowrap shrink-0"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>New Outline</span>
        </button>

        <span className="hidden sm:inline font-sans text-sm font-semibold tracking-tight text-[#FAFAFA] whitespace-nowrap shrink-0">
          LearningTree
        </span>

        {hydrated && treeCount > 0 && (
          <>
            <span aria-hidden="true" className="h-4 w-px bg-[#262626]" />
            <button
              type="button"
              onClick={() => {
                setDropdownOpen((prev) => !prev);
                setConfirmDeleteId(null);
              }}
              aria-expanded={dropdownOpen}
              aria-haspopup="menu"
              className="inline-flex max-w-[120px] sm:max-w-[200px] cursor-pointer items-center gap-1.5 rounded-md px-2 py-1.5 font-sans text-xs font-medium text-[#A3A3A3] transition-colors duration-150 hover:bg-[#1C1C1C] hover:text-[#FAFAFA] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#FAFAFA]"
            >
              <span className="truncate">{activeTitle ?? 'Subjects'}</span>
              <ChevronDown
                className={cn(
                  'h-3.5 w-3.5 shrink-0 text-[#737373] transition-transform duration-150',
                  dropdownOpen && 'rotate-180 text-[#FAFAFA]'
                )}
                aria-hidden="true"
              />
            </button>
          </>
        )}
      </header>

      <AnimatePresence>
        {dropdownOpen && hydrated && (
          <motion.div
            role="menu"
            aria-label="Saved subjects"
            initial={{ opacity: 0, y: -6, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.985 }}
            transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
            className="lt-elevated mt-2 w-72 sm:w-80 overflow-hidden rounded-xl"
          >
            <div className="flex items-center justify-between border-b border-[#262626] px-3.5 py-2.5 text-xs text-[#737373]">
              <span>Subjects</span>
              <span className="font-mono tabular-nums">{savedRows.length}</span>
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
                      isActive ? 'bg-[#1C1C1C]' : 'hover:bg-[#171717]'
                    )}
                  >
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => handleSelectSubject(tree.id)}
                      className="min-w-0 flex-1 cursor-pointer rounded text-left focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#FAFAFA]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={cn(
                            'truncate font-sans text-xs font-medium',
                            isActive ? 'text-[#FAFAFA]' : 'text-[#A3A3A3]'
                          )}
                        >
                          {tree.subjectTitle}
                        </span>
                        <span className="font-mono text-[10.5px] tabular-nums text-[#737373] shrink-0">
                          {progress.percentage}%
                        </span>
                      </div>

                      <div className="mt-1.5 flex items-center gap-2">
                        <div className="h-1 flex-1 overflow-hidden rounded-full bg-[#262626]">
                          <div
                            className="h-full origin-left rounded-full bg-[#FAFAFA] transition-transform duration-200"
                            style={{
                              transform: `scaleX(${progress.percentage / 100})`,
                            }}
                          />
                        </div>
                        <span className="font-mono text-[10px] tabular-nums text-[#737373] shrink-0">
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
                        className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-[#737373] transition-colors hover:bg-[#262626] hover:text-[#FAFAFA] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#FAFAFA]"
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
                        className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-[#737373] transition-colors hover:bg-[#262626] hover:text-[#FAFAFA] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#FAFAFA]"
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
                          'flex h-7 w-7 cursor-pointer items-center justify-center rounded-md transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#FAFAFA]',
                          isConfirming
                            ? 'bg-[#FAFAFA] text-[#0A0A0A] hover:bg-[#E5E5E5]'
                            : 'text-[#737373] hover:bg-[#262626] hover:text-[#FAFAFA]'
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

            <div className="border-t border-[#262626] p-1.5">
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setDropdownOpen(false);
                  onOpenNewOutline();
                }}
                className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 font-sans text-xs font-medium text-[#E5E5E5] transition-colors hover:bg-[#1C1C1C] hover:text-[#FAFAFA] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#FAFAFA]"
              >
                <Plus className="h-3.5 w-3.5 text-[#A3A3A3]" aria-hidden="true" />
                <span>New outline</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export const TopLeftHud = memo(TopLeftHudComponent);
