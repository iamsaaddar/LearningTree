'use client';

import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Play, Upload, X } from 'lucide-react';

interface NewOutlineModalProps {
  open: boolean;
  onClose: () => void;
  onLoadDemoTree: () => void;
  onTriggerImportJson: () => void;
}

/**
 * Clean glass modal shell for Phase 3.
 * Upgraded to the full Gemini outline-to-tree generator in Phase 4.
 */
export function NewOutlineModal({
  open,
  onClose,
  onLoadDemoTree,
  onTriggerImportJson,
}: NewOutlineModalProps) {
  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#05090F]/75 backdrop-blur-sm"
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="new-outline-title"
            initial={{ opacity: 0, y: 10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="lt-hud-glass relative z-10 w-full max-w-md rounded-xl p-6 shadow-[0_28px_72px_rgba(0,0,0,0.75)]"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2
                  id="new-outline-title"
                  className="font-sans text-lg font-semibold tracking-tight text-[#F1F5F9]"
                >
                  New Subject Outline
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[#94A3B8]">
                  Automatic syllabus parsing connects in Phase 4. Meanwhile, you
                  can import a saved JSON tree or load the Algorithms example.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-[#64748B] transition-colors hover:bg-[#132536] hover:text-[#F1F5F9] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#22D3EE] shrink-0"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-5 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onTriggerImportJson();
                }}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#22D3EE]/55 bg-[#071A26] px-4 py-2.5 font-mono text-xs uppercase tracking-wider text-[#E0F2FE] transition-colors hover:border-[#22D3EE] hover:bg-[#0B283A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22D3EE]"
              >
                <Upload className="h-3.5 w-3.5 text-[#22D3EE]" aria-hidden="true" />
                <span>Import JSON File</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onLoadDemoTree();
                }}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#334155] bg-[#0C1219]/90 px-4 py-2.5 font-mono text-xs uppercase tracking-wider text-[#CBD5E1] transition-colors hover:border-[#38BDF8]/50 hover:text-[#F1F5F9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22D3EE]"
              >
                <Play className="h-3.5 w-3.5 text-[#64748B]" aria-hidden="true" />
                <span>Load Algorithms Demo</span>
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
