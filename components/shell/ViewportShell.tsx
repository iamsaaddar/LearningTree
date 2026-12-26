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
import { LearningTreeCanvas } from '@/components/canvas/LearningTreeCanvas';
import { TopLeftHud } from '@/components/hud/TopLeftHud';
import { TopRightHud } from '@/components/hud/TopRightHud';
import { OutlineModal } from '@/components/hud/OutlineModal';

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
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  // Show active stored tree, falling back to any saved tree if activeTreeId is missing/stale
  const activeTree = useLearningTreeStore((state) => {
    if (state.activeTreeId && state.trees[state.activeTreeId]) {
      return state.trees[state.activeTreeId];
    }
    const keys = Object.keys(state.trees);
    return keys.length > 0 ? state.trees[keys[0]] : null;
  });

  const createTreeFromOutline = useLearningTreeStore(
    (state) => state.createTreeFromOutline
  );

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

  const handleOpenNewOutline = useCallback(() => {
    setOutlineModalOpen(true);
  }, []);

  const handleCloseModal = useCallback(() => {
    setOutlineModalOpen(false);
  }, []);

  const handleTreeGenerated = useCallback(
    (tree: Parameters<typeof createTreeFromOutline>[0]) => {
      createTreeFromOutline(tree);
      notify(`Created ${tree.subjectTitle} — click any topic to expand`);
    },
    [createTreeFromOutline, notify]
  );

  const hasStoredTree = hydrated && Boolean(activeTree);

  return (
    <MotionConfig reducedMotion="user">
      <main className="relative flex h-dvh w-full flex-col items-center justify-center overflow-hidden lt-blueprint-grid">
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

        {/* Show workspace HUD and canvas only when the user has stored data */}
        {hasStoredTree && activeTree && (
          <>
            <TopLeftHud
              hydrated={hydrated}
              onOpenNewOutline={handleOpenNewOutline}
              onNotify={notify}
            />

            <TopRightHud progress={snapshot.progress} />

            <div className="absolute inset-0">
              <LearningTreeCanvas
                tree={activeTree}
                snapshot={snapshot}
                onNotify={notify}
              />
            </div>

            <OutlineModal
              open={outlineModalOpen}
              variant="modal"
              onClose={handleCloseModal}
              onTreeGenerated={handleTreeGenerated}
            />
          </>
        )}

        {/* First-time users (no saved data) land directly on the outline prompt */}
        {hydrated && !activeTree && (
          <OutlineModal
            open
            variant="page"
            onClose={handleCloseModal}
            onTreeGenerated={handleTreeGenerated}
          />
        )}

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
