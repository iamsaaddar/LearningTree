'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { useLearningTreeStore } from '@/store/useLearningTreeStore';
import { buildTreeSnapshot } from '@/lib/tree-status';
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

  // Scoped selectors prevent unrelated tree mutations from re-rendering the shell
  const activeTree = useLearningTreeStore((state) =>
    state.activeTreeId ? state.trees[state.activeTreeId] ?? null : null
  );
  const hasDemoSaved = useLearningTreeStore((state) =>
    Boolean(state.trees[DEMO_ALGORITHMS_TREE_ID])
  );
  const createTreeFromOutline = useLearningTreeStore(
    (state) => state.createTreeFromOutline
  );
  const setActiveTree = useLearningTreeStore((state) => state.setActiveTree);
  const importTree = useLearningTreeStore((state) => state.importTree);

  // Single O(N) derivation shared between TopRightHud and LearningTreeCanvas
  const snapshot = useMemo(() => buildTreeSnapshot(activeTree), [activeTree]);

  const notify = useCallback(
    (message: string, tone: 'info' | 'error' = 'info') => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      setToast({ id: Date.now(), message, tone });
      toastTimerRef.current = window.setTimeout(() => {
        setToast(null);
        toastTimerRef.current = null;
      }, 3200);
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

  const handleCloseModal = useCallback(() => {
    setOutlineModalOpen(false);
  }, []);

  const handleOpenNewOutline = useCallback(() => {
    openModalWithTab('outline');
  }, [openModalWithTab]);

  const handleOpenImportJson = useCallback(() => {
    openModalWithTab('import');
  }, [openModalWithTab]);

  const handleLoadDemoTree = useCallback(() => {
    if (hasDemoSaved) {
      setActiveTree(DEMO_ALGORITHMS_TREE_ID);
      notify('Switched to Algorithms demo tree');
      return;
    }
    const demo = createDemoAlgorithmsTree();
    createTreeFromOutline(demo);
    notify('Loaded Algorithms demo tree');
  }, [hasDemoSaved, setActiveTree, createTreeFromOutline, notify]);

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

  const handleTreeGenerated = useCallback(
    (tree: Parameters<typeof createTreeFromOutline>[0]) => {
      createTreeFromOutline(tree);
      notify(`Created ${tree.subjectTitle} — click any topic to expand`);
    },
    [createTreeFromOutline, notify]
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

        {/* Crisp blueprint viewport corner brackets */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-3 left-3 z-30 h-4 w-4 border-t border-l border-[#38BDF8]/30"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-3 right-3 z-30 h-4 w-4 border-t border-r border-[#38BDF8]/30"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-3 left-3 z-30 h-4 w-4 border-b border-l border-[#38BDF8]/30"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-3 right-3 z-30 h-4 w-4 border-b border-r border-[#38BDF8]/30"
        />

        {/* Top-Left HUD */}
        <TopLeftHud
          hydrated={hydrated}
          onOpenNewOutline={handleOpenNewOutline}
          onTriggerImportJson={handleOpenImportJson}
          onLoadDemoTree={handleLoadDemoTree}
          onNotify={notify}
        />

        {/* Top-Right Progress HUD */}
        {hydrated && activeTree && <TopRightHud progress={snapshot.progress} />}

        {/* Main Canvas or First-Visit Empty State */}
        {hydrated && activeTree ? (
          <div className="absolute inset-0">
            <LearningTreeCanvas
              tree={activeTree}
              snapshot={snapshot}
              onNotify={notify}
            />
          </div>
        ) : (
          <EmptyCanvasState
            onOpenNewOutline={handleOpenNewOutline}
            onLoadDemoTree={handleLoadDemoTree}
            onTriggerImportJson={handleOpenImportJson}
          />
        )}

        {/* Outline Generation & JSON Backup Import Modal */}
        <OutlineModal
          open={outlineModalOpen}
          initialTab={outlineModalTab}
          onClose={handleCloseModal}
          onTreeGenerated={handleTreeGenerated}
          onImportJsonText={handleImportJsonText}
          onLoadDemoTree={handleLoadDemoTree}
          onPickJsonFile={handlePickJsonFile}
        />

        {/* Ephemeral Toast Notification */}
        <AnimatePresence>
          {toast && (
            <motion.div
              key={toast.id}
              role="status"
              aria-live="polite"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className={`lt-tooltip-glass fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 flex items-center gap-2 rounded-lg px-3.5 py-2.5 font-mono text-xs shadow-[0_12px_32px_rgba(0,0,0,0.62)] ${
                toast.tone === 'error'
                  ? 'border-red-500/40 text-red-200'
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
