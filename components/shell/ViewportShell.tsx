'use client';

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { useLearningTreeStore } from '@/store/useLearningTreeStore';
import { getTreeProgress } from '@/lib/tree-status';
import {
  createDemoAlgorithmsTree,
  DEMO_ALGORITHMS_TREE_ID,
} from '@/lib/demo-tree';
import { LearningTreeCanvas } from '@/components/canvas/LearningTreeCanvas';
import { TopLeftHud } from '@/components/hud/TopLeftHud';
import { TopRightHud } from '@/components/hud/TopRightHud';
import { EmptyCanvasState } from '@/components/hud/EmptyCanvasState';
import {
  OutlineModal,
  type OutlineModalTab,
} from '@/components/hud/OutlineModal';

const emptySubscribe = () => () => {};

interface ToastState {
  id: number;
  message: string;
  tone: 'info' | 'error';
}

export function ViewportShell() {
  const hydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const [outlineModalOpen, setOutlineModalOpen] = useState(false);
  const [outlineModalTab, setOutlineModalTab] =
    useState<OutlineModalTab>('outline');
  const [toast, setToast] = useState<ToastState | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const toastTimerRef = useRef<number | null>(null);

  const activeTreeId = useLearningTreeStore((state) => state.activeTreeId);
  const trees = useLearningTreeStore((state) => state.trees);
  const createTreeFromOutline = useLearningTreeStore(
    (state) => state.createTreeFromOutline
  );
  const setActiveTree = useLearningTreeStore((state) => state.setActiveTree);
  const importTree = useLearningTreeStore((state) => state.importTree);

  const activeTree = activeTreeId ? trees[activeTreeId] ?? null : null;
  const progress = getTreeProgress(activeTree);

  const notify = useCallback(
    (message: string, tone: 'info' | 'error' = 'info') => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      setToast({ id: Date.now(), message, tone });
      toastTimerRef.current = window.setTimeout(() => {
        setToast(null);
        toastTimerRef.current = null;
      }, 3400);
    },
    []
  );

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const openModalWithTab = useCallback((tab: OutlineModalTab) => {
    setOutlineModalTab(tab);
    setOutlineModalOpen(true);
  }, []);

  const handleLoadDemoTree = useCallback(() => {
    if (trees[DEMO_ALGORITHMS_TREE_ID]) {
      setActiveTree(DEMO_ALGORITHMS_TREE_ID);
      notify('Switched to Algorithms demo tree');
      return;
    }
    const demo = createDemoAlgorithmsTree();
    createTreeFromOutline(demo);
    notify('Loaded Algorithms demo tree');
  }, [trees, setActiveTree, createTreeFromOutline, notify]);

  const handlePickJsonFile = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleImportJsonText = useCallback(
    (raw: string) => {
      const result = importTree(raw);
      if (result.ok) {
        const imported = result.treeId
          ? useLearningTreeStore.getState().trees[result.treeId]
          : null;
        notify(
          imported ? `Imported ${imported.subjectTitle}` : 'Imported subject tree'
        );
      }
      return result;
    },
    [importTree, notify]
  );

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    try {
      const text = await file.text();
      const result = handleImportJsonText(text);
      if (!result.ok) {
        notify(result.error ?? 'Failed to import JSON tree.', 'error');
      }
    } catch {
      notify('Could not read the selected file.', 'error');
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <main className="relative flex h-dvh w-full flex-col items-center justify-center overflow-hidden lt-blueprint-grid">
        {/* Hidden JSON File Picker */}
        <input
          ref={fileInputRef}
          type="file"
          accept="application/json,.json"
          onChange={handleFileChange}
          className="hidden"
          aria-hidden="true"
          tabIndex={-1}
        />

        {/* Subtle sci-fi viewport corner L-brackets */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-3.5 left-3.5 z-30 h-5 w-5 border-t border-l border-[#38BDF8]/30"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-3.5 right-3.5 z-30 h-5 w-5 border-t border-r border-[#38BDF8]/30"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-3.5 left-3.5 z-30 h-5 w-5 border-b border-l border-[#38BDF8]/30"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-3.5 right-3.5 z-30 h-5 w-5 border-b border-r border-[#38BDF8]/30"
        />

        {/* Top-Left HUD: + New Outline, Brand, Multi-Subject Switcher */}
        <TopLeftHud
          hydrated={hydrated}
          onOpenNewOutline={() => openModalWithTab('outline')}
          onTriggerImportJson={() => openModalWithTab('import')}
          onLoadDemoTree={handleLoadDemoTree}
          onNotify={notify}
        />

        {/* Top-Right HUD: Progress Readout & Energy Bar */}
        {hydrated && <TopRightHud progress={progress} />}

        {/* Main Canvas or First-Visit Empty State */}
        {hydrated && activeTree ? (
          <div className="absolute inset-0">
            <LearningTreeCanvas tree={activeTree} />
          </div>
        ) : (
          <EmptyCanvasState
            onOpenNewOutline={() => openModalWithTab('outline')}
            onLoadDemoTree={handleLoadDemoTree}
            onTriggerImportJson={() => openModalWithTab('import')}
          />
        )}

        {/* Outline Generation & JSON Backup Import Modal */}
        <OutlineModal
          open={outlineModalOpen}
          initialTab={outlineModalTab}
          onClose={() => setOutlineModalOpen(false)}
          onTreeGenerated={(tree) => {
            createTreeFromOutline(tree);
            notify(`Generated ${tree.subjectTitle} — click any topic to expand`);
          }}
          onImportJsonText={handleImportJsonText}
          onLoadDemoTree={handleLoadDemoTree}
          onPickJsonFile={handlePickJsonFile}
        />

        {/* Ephemeral Glass Toast Notification */}
        <AnimatePresence>
          {toast && (
            <motion.div
              key={toast.id}
              role="status"
              aria-live="polite"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className={`lt-hud-glass fixed bottom-5 right-5 sm:bottom-6 sm:right-6 z-40 flex items-center gap-2 rounded-lg px-3.5 py-2.5 font-mono text-xs shadow-[0_12px_32px_rgba(0,0,0,0.6)] ${
                toast.tone === 'error'
                  ? 'border-red-500/40 text-red-300'
                  : 'border-[#22D3EE]/35 text-[#E0F2FE]'
              }`}
            >
              {toast.tone === 'error' ? (
                <AlertCircle
                  className="h-3.5 w-3.5 shrink-0 text-red-400"
                  aria-hidden="true"
                />
              ) : (
                <CheckCircle2
                  className="h-3.5 w-3.5 shrink-0 text-[#22D3EE]"
                  aria-hidden="true"
                />
              )}
              <span>{toast.message}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </MotionConfig>
  );
}
