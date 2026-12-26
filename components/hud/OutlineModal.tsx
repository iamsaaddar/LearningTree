'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  FileJson,
  Loader2,
  Play,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { LearningTree } from '@/types/learning-tree';
import { learningTreeSchema } from '@/lib/tree-status';
import type { ImportTreeResult } from '@/store/useLearningTreeStore';

export type OutlineModalTab = 'outline' | 'import';

const MIN_LENGTH = 12;
const MAX_LENGTH = 20000;

const SAMPLE_OUTLINE = `CS-301 Operating Systems (Fall Syllabus — Prof. Rivera)
Grading: Midterm 25%, Final 35%, Labs 40%. Office Hours: Tue/Thu 2pm.
CLO-1: Students will be able to explain OS architecture and kernel transitions.

Week 1-2: Introduction to OS & System Calls, Kernel vs User Mode, Process Concept, PCB, Context Switching.
Week 3-4: Threads & Concurrency, Race Conditions, Mutex Locks, Semaphores, Deadlocks (Prevention & Banker's Algorithm).
Week 5-6: CPU Scheduling (FCFS, SJF, Round Robin, Priority Scheduling).
Week 7-9: Memory Management, Paging, Segmentation, Virtual Memory, Page Replacement (LRU, Clock).
Week 10-12: File Systems (Inodes, Directories, Allocation), Disk Scheduling, I/O Buffering.`;

interface OutlineModalProps {
  open: boolean;
  initialTab?: OutlineModalTab;
  onClose: () => void;
  onTreeGenerated: (tree: LearningTree) => void;
  onImportJsonText: (raw: string) => ImportTreeResult;
  onLoadDemoTree: () => void;
  onPickJsonFile: () => void;
}

export function OutlineModal({
  open,
  initialTab = 'outline',
  onClose,
  onTreeGenerated,
  onImportJsonText,
  onLoadDemoTree,
  onPickJsonFile,
}: OutlineModalProps) {
  const [activeTab, setActiveTab] = useState<OutlineModalTab>(initialTab);
  const [subjectTitle, setSubjectTitle] = useState('');
  const [outline, setOutline] = useState('');
  const [jsonInput, setJsonInput] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const jsonTextareaRef = useRef<HTMLTextAreaElement>(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (open && !wasOpenRef.current) {
      const syncTimer = window.setTimeout(() => {
        setActiveTab(initialTab);
        setError(null);
      }, 0);
      wasOpenRef.current = true;
      return () => window.clearTimeout(syncTimer);
    }
    if (!open && wasOpenRef.current) {
      wasOpenRef.current = false;
    }
  }, [open, initialTab]);

  useEffect(() => {
    if (!open) return;

    const focusTimer = window.setTimeout(() => {
      if (activeTab === 'outline') {
        textareaRef.current?.focus();
      } else {
        jsonTextareaRef.current?.focus();
      }
    }, 60);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isGenerating) {
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, activeTab, isGenerating, onClose]);

  const trimmedLength = outline.trim().length;
  const isTooShort = trimmedLength > 0 && trimmedLength < MIN_LENGTH;
  const isTooLong = trimmedLength > MAX_LENGTH;

  const handleGenerate = async () => {
    if (isGenerating) return;

    const trimmed = outline.trim();
    if (trimmed.length < MIN_LENGTH) {
      setError(
        `Please paste at least ${MIN_LENGTH} characters of subject topics or syllabus text.`
      );
      return;
    }
    if (trimmed.length > MAX_LENGTH) {
      setError(
        `Outline exceeds ${MAX_LENGTH.toLocaleString()} characters. Please trim to a single syllabus or topic section.`
      );
      return;
    }

    setError(null);
    setIsGenerating(true);

    try {
      const response = await fetch('/api/generate-tree', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          outline: trimmed,
          subjectTitle: subjectTitle.trim() || undefined,
        }),
      });

      const payload = (await response.json().catch(() => ({}))) as {
        tree?: unknown;
        error?: string;
      };

      if (!response.ok) {
        setError(
          payload.error ||
            'Could not generate your learning tree. Please try again.'
        );
        return;
      }

      const validated = learningTreeSchema.safeParse(payload.tree);
      if (!validated.success) {
        setError(
          'Received an invalid tree structure from the server. Please retry.'
        );
        return;
      }

      setSubjectTitle('');
      setOutline('');
      setError(null);
      onTreeGenerated(validated.data);
      onClose();
    } catch {
      setError(
        'Network error while connecting to the server. Please check your connection and try again.'
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleImportPaste = () => {
    const trimmed = jsonInput.trim();
    if (!trimmed) {
      setError('Paste a LearningTree JSON backup or choose a file below.');
      return;
    }
    const result = onImportJsonText(trimmed);
    if (!result.ok) {
      setError(result.error ?? 'Could not import the pasted JSON.');
      return;
    }
    setJsonInput('');
    setError(null);
    onClose();
  };

  const handleOutlineSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void handleGenerate();
  };

  const handleImportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleImportPaste();
  };

  const handleSwitchTab = (next: OutlineModalTab) => {
    if (isGenerating) return;
    setActiveTab(next);
    setError(null);
  };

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
            onClick={() => {
              if (!isGenerating) onClose();
            }}
            className="absolute inset-0 bg-[#05090F]/80 backdrop-blur-sm"
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="outline-modal-title"
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="lt-tooltip-glass relative z-10 w-full max-w-xl rounded-xl p-5 sm:p-6 shadow-[0_28px_72px_rgba(0,0,0,0.82)]"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2
                  id="outline-modal-title"
                  className="font-sans text-lg font-semibold tracking-tight text-[#F1F5F9]"
                >
                  {activeTab === 'outline'
                    ? 'New Subject Outline'
                    : 'Import Tree Backup'}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[#94A3B8]">
                  {activeTab === 'outline'
                    ? 'Paste a raw syllabus or topic list. Course codes, CLOs, and fluff are stripped automatically into a sequenced skill tree.'
                    : 'Restore a saved LearningTree from a JSON file or pasted backup. Conflicting IDs are safely assigned fresh identifiers.'}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                disabled={isGenerating}
                aria-label="Close modal"
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-[#64748B] transition-colors hover:bg-[#132536] hover:text-[#F1F5F9] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#22D3EE] disabled:cursor-not-allowed disabled:opacity-40 shrink-0"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Segmented Mode Tabs */}
            <div
              role="tablist"
              aria-label="Add subject method"
              className="mt-4 grid grid-cols-2 gap-1 rounded-lg border border-[#38BDF8]/14 bg-[#060C14]/85 p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'outline'}
                disabled={isGenerating}
                onClick={() => handleSwitchTab('outline')}
                className={cn(
                  'inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-md px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#22D3EE] disabled:cursor-not-allowed',
                  activeTab === 'outline'
                    ? 'bg-[#0B283A] text-[#E0F2FE] shadow-sm'
                    : 'text-[#64748B] hover:text-[#CBD5E1]'
                )}
              >
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                <span>Paste Outline</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'import'}
                disabled={isGenerating}
                onClick={() => handleSwitchTab('import')}
                className={cn(
                  'inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-md px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#22D3EE] disabled:cursor-not-allowed',
                  activeTab === 'import'
                    ? 'bg-[#0B283A] text-[#E0F2FE] shadow-sm'
                    : 'text-[#64748B] hover:text-[#CBD5E1]'
                )}
              >
                <FileJson className="h-3 w-3" aria-hidden="true" />
                <span>Import JSON</span>
              </button>
            </div>

            {activeTab === 'outline' ? (
              <form
                onSubmit={handleOutlineSubmit}
                className="mt-4 flex flex-col gap-3.5"
              >
                <div>
                  <label
                    htmlFor="subject-title-input"
                    className="mb-1.5 flex items-center justify-between font-mono text-[10.5px] uppercase tracking-wider text-[#94A3B8]"
                  >
                    <span>Subject Title</span>
                    <span className="text-[#64748B]">Optional</span>
                  </label>
                  <input
                    id="subject-title-input"
                    type="text"
                    value={subjectTitle}
                    onChange={(e) => setSubjectTitle(e.target.value)}
                    disabled={isGenerating}
                    maxLength={120}
                    placeholder="Auto-detected if left blank (e.g., Operating Systems)"
                    className="w-full rounded-lg border border-[#334155] bg-[#080F17] px-3 py-2 text-sm text-[#F1F5F9] placeholder:text-[#475569] transition-colors focus:border-[#22D3EE] focus:outline-none focus:ring-1 focus:ring-[#22D3EE]/60 disabled:opacity-60"
                  />
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label
                      htmlFor="outline-textarea"
                      className="font-mono text-[10.5px] uppercase tracking-wider text-[#94A3B8]"
                    >
                      Raw Outline or Syllabus
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setOutline(SAMPLE_OUTLINE);
                        setError(null);
                      }}
                      disabled={isGenerating}
                      className="cursor-pointer font-mono text-[10.5px] text-[#38BDF8] transition-colors hover:text-[#22D3EE] focus-visible:outline-none focus-visible:underline disabled:opacity-40"
                    >
                      Insert sample syllabus
                    </button>
                  </div>
                  <textarea
                    ref={textareaRef}
                    id="outline-textarea"
                    value={outline}
                    onChange={(e) => {
                      setOutline(e.target.value);
                      if (error) setError(null);
                    }}
                    onKeyDown={(e) => {
                      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                        e.preventDefault();
                        void handleGenerate();
                      }
                    }}
                    disabled={isGenerating}
                    rows={7}
                    placeholder="Paste weeks, chapters, bullet points, or a messy syllabus..."
                    className="w-full resize-none rounded-lg border border-[#334155] bg-[#080F17] px-3 py-2.5 font-mono text-xs leading-relaxed text-[#E2E8F0] placeholder:text-[#475569] transition-colors focus:border-[#22D3EE] focus:outline-none focus:ring-1 focus:ring-[#22D3EE]/60 disabled:opacity-60"
                  />
                  <div className="mt-1.5 flex items-center justify-between font-mono text-[10px] tabular-nums">
                    <span className="text-[#64748B]">
                      Tip: press Ctrl/⌘ + Enter to generate
                    </span>
                    <span
                      className={
                        isTooLong
                          ? 'text-red-400'
                          : isTooShort
                            ? 'text-amber-400'
                            : 'text-[#64748B]'
                      }
                    >
                      {trimmedLength.toLocaleString()} /{' '}
                      {MAX_LENGTH.toLocaleString()} chars
                    </span>
                  </div>
                </div>

                {error && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-lg border border-red-500/35 bg-red-950/35 px-3 py-2.5 text-xs leading-relaxed text-red-200"
                  >
                    <AlertCircle
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-400"
                      aria-hidden="true"
                    />
                    <span>{error}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isGenerating || trimmedLength === 0 || isTooLong}
                  className="mt-1 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#22D3EE]/70 bg-[#071A26] px-5 py-2.5 font-mono text-xs font-medium uppercase tracking-wider text-[#E0F2FE] shadow-[0_0_22px_rgba(34,211,238,0.22)] transition-all duration-150 hover:border-[#22D3EE] hover:bg-[#0B283A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22D3EE] disabled:cursor-not-allowed disabled:opacity-55"
                >
                  {isGenerating ? (
                    <>
                      <Loader2
                        className="h-3.5 w-3.5 animate-spin text-[#22D3EE]"
                        aria-hidden="true"
                      />
                      <span>Analyzing &amp; Building Tree...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles
                        className="h-3.5 w-3.5 text-[#22D3EE]"
                        aria-hidden="true"
                      />
                      <span>Generate Learning Tree</span>
                    </>
                  )}
                </button>
              </form>
            ) : (
              <form
                onSubmit={handleImportSubmit}
                className="mt-4 flex flex-col gap-3.5"
              >
                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label
                      htmlFor="json-import-textarea"
                      className="font-mono text-[10.5px] uppercase tracking-wider text-[#94A3B8]"
                    >
                      Paste Backup JSON
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onPickJsonFile();
                      }}
                      className="inline-flex cursor-pointer items-center gap-1 font-mono text-[10.5px] text-[#38BDF8] transition-colors hover:text-[#22D3EE] focus-visible:outline-none focus-visible:underline"
                    >
                      <Upload className="h-3 w-3" aria-hidden="true" />
                      <span>Choose .json file</span>
                    </button>
                  </div>
                  <textarea
                    ref={jsonTextareaRef}
                    id="json-import-textarea"
                    value={jsonInput}
                    onChange={(e) => {
                      setJsonInput(e.target.value);
                      if (error) setError(null);
                    }}
                    onKeyDown={(e) => {
                      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                        e.preventDefault();
                        handleImportPaste();
                      }
                    }}
                    rows={8}
                    placeholder='{"id": "...", "subjectTitle": "...", "rootNodes": [...]}'
                    className="w-full resize-none rounded-lg border border-[#334155] bg-[#080F17] px-3 py-2.5 font-mono text-xs leading-relaxed text-[#E2E8F0] placeholder:text-[#475569] transition-colors focus:border-[#22D3EE] focus:outline-none focus:ring-1 focus:ring-[#22D3EE]/60"
                  />
                </div>

                {error && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-lg border border-red-500/35 bg-red-950/35 px-3 py-2.5 text-xs leading-relaxed text-red-200"
                  >
                    <AlertCircle
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-400"
                      aria-hidden="true"
                    />
                    <span>{error}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={jsonInput.trim().length === 0}
                  className="mt-1 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#22D3EE]/70 bg-[#071A26] px-5 py-2.5 font-mono text-xs font-medium uppercase tracking-wider text-[#E0F2FE] shadow-[0_0_22px_rgba(34,211,238,0.22)] transition-all duration-150 hover:border-[#22D3EE] hover:bg-[#0B283A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22D3EE] disabled:cursor-not-allowed disabled:opacity-55"
                >
                  <FileJson className="h-3.5 w-3.5 text-[#22D3EE]" aria-hidden="true" />
                  <span>Import Learning Tree</span>
                </button>
              </form>
            )}

            {/* Secondary Shortcut */}
            <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#38BDF8]/12 pt-3.5">
              <span className="font-mono text-[10px] uppercase tracking-wider text-[#64748B]">
                Or explore sample
              </span>
              <button
                type="button"
                disabled={isGenerating}
                onClick={() => {
                  onClose();
                  onLoadDemoTree();
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#334155] bg-[#0C1219]/90 px-2.5 py-1.5 font-mono text-[10.5px] uppercase tracking-wide text-[#CBD5E1] transition-colors hover:border-[#38BDF8]/50 hover:text-[#F1F5F9] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#22D3EE] disabled:opacity-40"
              >
                <Play className="h-3 w-3 text-[#64748B]" aria-hidden="true" />
                <span>Load Algorithms Demo</span>
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
