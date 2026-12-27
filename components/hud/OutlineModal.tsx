'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AlertCircle, ArrowRight, ChevronDown, Loader2, X } from 'lucide-react';
import type { LearningTree } from '@/types/learning-tree';
import { learningTreeSchema } from '@/lib/tree-status';
import { TreeBuildingLoader } from '@/components/hud/TreeBuildingLoader';

const MIN_LENGTH = 12;
const MAX_LENGTH = 20000;
const MAX_PAST_PAPERS_LENGTH = 20000;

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
  variant?: 'modal' | 'page';
  onClose: () => void;
  onTreeGenerated: (tree: LearningTree) => void;
}

export function OutlineModal({
  open,
  variant = 'modal',
  onClose,
  onTreeGenerated,
}: OutlineModalProps) {
  const isPage = variant === 'page';
  const [subjectTitle, setSubjectTitle] = useState('');
  const [outline, setOutline] = useState('');
  const [pastPapersText, setPastPapersText] = useState('');
  const [showPastPapers, setShowPastPapers] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const pastPapersRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!open) return;

    const focusTimer = window.setTimeout(() => {
      textareaRef.current?.focus();
    }, 60);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isGenerating && !isPage) {
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, isGenerating, isPage, onClose]);

  const trimmedLength = outline.trim().length;
  const trimmedPastPapersLength = pastPapersText.trim().length;
  const isTooShort = trimmedLength > 0 && trimmedLength < MIN_LENGTH;
  const isTooLong = trimmedLength > MAX_LENGTH;
  const isPastPapersTooLong = trimmedPastPapersLength > MAX_PAST_PAPERS_LENGTH;

  const handleTogglePastPapers = () => {
    setShowPastPapers((prev) => {
      const next = !prev;
      if (next) {
        window.setTimeout(() => pastPapersRef.current?.focus(), 60);
      }
      return next;
    });
  };

  const handleGenerate = async () => {
    if (isGenerating) return;

    const trimmed = outline.trim();
    const trimmedPastPapers = pastPapersText.trim();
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
    if (trimmedPastPapers.length > MAX_PAST_PAPERS_LENGTH) {
      setError(
        `Past papers / priority text exceeds ${MAX_PAST_PAPERS_LENGTH.toLocaleString()} characters. Please trim it slightly.`
      );
      return;
    }

    setError(null);
    setIsGenerating(true);

    const controller = new AbortController();
    const abortTimer = window.setTimeout(() => controller.abort(), 40000);

    try {
      const response = await fetch('/api/generate-tree', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          outline: trimmed,
          subjectTitle: subjectTitle.trim() || undefined,
          pastPapersText: trimmedPastPapers || undefined,
        }),
        signal: controller.signal,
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
      setPastPapersText('');
      setShowPastPapers(false);
      setError(null);
      onTreeGenerated(validated.data);
      onClose();
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        setError(
          'Request timed out while organizing your outline. Please try again.'
        );
      } else {
        setError(
          'Network error while connecting to the server. Please check your connection and try again.'
        );
      }
    } finally {
      window.clearTimeout(abortTimer);
      setIsGenerating(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void handleGenerate();
  };

  const cardContent = (
    <motion.div
      role={isPage ? 'region' : 'dialog'}
      aria-modal={isPage ? undefined : true}
      aria-labelledby="outline-modal-title"
      initial={{ opacity: 0, y: 12, scale: 0.99 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 6, scale: 0.99 }}
      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
      className="lt-elevated relative z-10 max-h-[calc(100dvh-2rem)] w-full max-w-xl overflow-y-auto rounded-xl p-6 sm:p-8"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          {isPage && (
            <p className="mb-3 font-sans text-xs font-medium tracking-wide text-[#737373]">
              LearningTree
            </p>
          )}
          <h1
            id="outline-modal-title"
            className="font-sans text-2xl sm:text-[28px] font-semibold tracking-tight text-[#FAFAFA] [text-wrap:balance]"
          >
            {isPage ? 'Build your learning tree' : 'New subject outline'}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#A3A3A3]">
            Paste a syllabus or topic list. It will be organized into an ordered
            skill tree you can expand and track.
          </p>
        </div>

        {!isPage && (
          <button
            type="button"
            onClick={onClose}
            disabled={isGenerating}
            aria-label="Close modal"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-[#737373] transition-colors hover:bg-[#222222] hover:text-[#FAFAFA] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#FAFAFA] disabled:cursor-not-allowed disabled:opacity-40 shrink-0"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
        <div>
          <label
            htmlFor="subject-title-input"
            className="mb-1.5 flex items-center justify-between text-xs font-medium text-[#D4D4D4]"
          >
            <span>Subject title</span>
            <span className="font-normal text-[#737373]">Optional</span>
          </label>
          <input
            id="subject-title-input"
            type="text"
            value={subjectTitle}
            onChange={(e) => setSubjectTitle(e.target.value)}
            disabled={isGenerating}
            maxLength={120}
            placeholder="Operating Systems"
            className="w-full rounded-lg border border-[#2E2E2E] bg-[#0C0C0C] px-3.5 py-2.5 text-sm text-[#FAFAFA] placeholder:text-[#525252] transition-colors focus:border-[#FAFAFA] focus:outline-none disabled:opacity-60"
          />
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label
              htmlFor="outline-textarea"
              className="text-xs font-medium text-[#D4D4D4]"
            >
              Outline or syllabus
            </label>
            <button
              type="button"
              onClick={() => {
                setOutline(SAMPLE_OUTLINE);
                setError(null);
              }}
              disabled={isGenerating}
              className="cursor-pointer text-xs text-[#A3A3A3] underline decoration-[#404040] underline-offset-4 transition-colors hover:text-[#FAFAFA] hover:decoration-[#FAFAFA] focus-visible:outline-none focus-visible:text-[#FAFAFA] disabled:opacity-40"
            >
              Use sample syllabus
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
            rows={8}
            placeholder="Paste weeks, chapters, bullet points, or a full syllabus..."
            className="w-full resize-none rounded-lg border border-[#2E2E2E] bg-[#0C0C0C] px-3.5 py-3 font-mono text-xs leading-relaxed text-[#E5E5E5] placeholder:text-[#525252] transition-colors focus:border-[#FAFAFA] focus:outline-none disabled:opacity-60"
          />
          <div className="mt-2 flex items-center justify-between text-[11px] tabular-nums">
            <span className="text-[#737373]">Press Ctrl/⌘ + Enter to submit</span>
            <span
              className={
                isTooLong
                  ? 'font-mono text-[#FAFAFA]'
                  : isTooShort
                    ? 'font-mono text-[#A3A3A3]'
                    : 'font-mono text-[#737373]'
              }
            >
              {trimmedLength.toLocaleString()} / {MAX_LENGTH.toLocaleString()}
            </span>
          </div>
        </div>

        <div className="border-t border-[#222222] pt-3">
          <button
            type="button"
            onClick={handleTogglePastPapers}
            disabled={isGenerating}
            aria-expanded={showPastPapers}
            aria-controls="past-papers-panel"
            className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-md py-1 text-left text-xs transition-colors hover:text-[#FAFAFA] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#FAFAFA] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span className="inline-flex items-center gap-1.5 font-medium text-[#D4D4D4]">
              <ChevronDown
                className={`h-3.5 w-3.5 text-[#737373] transition-transform duration-150 ${showPastPapers ? 'rotate-180' : ''}`}
                aria-hidden="true"
              />
              <span>Add past papers or priority topics</span>
            </span>
            <span className="shrink-0 font-mono text-[11px] tabular-nums text-[#737373]">
              {!showPastPapers && trimmedPastPapersLength > 0
                ? `${trimmedPastPapersLength.toLocaleString()} chars`
                : 'Optional'}
            </span>
          </button>

          <AnimatePresence initial={false}>
            {showPastPapers && (
              <motion.div
                id="past-papers-panel"
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                className="mt-2.5"
              >
                <textarea
                  ref={pastPapersRef}
                  id="past-papers-textarea"
                  aria-label="Past papers or priority topics"
                  value={pastPapersText}
                  onChange={(e) => {
                    setPastPapersText(e.target.value);
                    if (error) setError(null);
                  }}
                  onKeyDown={(e) => {
                    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                      e.preventDefault();
                      void handleGenerate();
                    }
                  }}
                  disabled={isGenerating}
                  rows={4}
                  placeholder="Paste past paper questions, repeated exam topics, or areas you know matter most. Used only to weight and order topics from your outline..."
                  className="w-full resize-none rounded-lg border border-[#2E2E2E] bg-[#0C0C0C] px-3.5 py-2.5 font-mono text-xs leading-relaxed text-[#E5E5E5] placeholder:text-[#525252] transition-colors focus:border-[#FAFAFA] focus:outline-none disabled:opacity-60"
                />
                <div className="mt-1.5 flex items-center justify-between gap-3 text-[11px] tabular-nums">
                  <span className="text-[#737373]">
                    Weights matching outline topics only
                  </span>
                  <span
                    className={
                      isPastPapersTooLong
                        ? 'font-mono text-[#FAFAFA]'
                        : 'font-mono text-[#737373]'
                    }
                  >
                    {trimmedPastPapersLength.toLocaleString()} /{' '}
                    {MAX_PAST_PAPERS_LENGTH.toLocaleString()}
                  </span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-lg border border-[#404040] bg-[#1A1A1A] px-3.5 py-2.5 text-xs leading-relaxed text-[#FAFAFA]"
          >
            <AlertCircle
              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#A3A3A3]"
              aria-hidden="true"
            />
            <span>{error}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={
            isGenerating ||
            trimmedLength === 0 ||
            isTooLong ||
            isPastPapersTooLong
          }
          className="mt-1 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#FAFAFA] px-5 py-2.5 font-sans text-sm font-medium text-[#0A0A0A] transition-colors duration-150 hover:bg-[#E5E5E5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FAFAFA] focus-visible:ring-offset-2 focus-visible:ring-offset-[#141414] disabled:cursor-not-allowed disabled:bg-[#262626] disabled:text-[#737373]"
        >
          {isGenerating ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Building tree...</span>
            </>
          ) : (
            <>
              <span>Generate learning tree</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </>
          )}
        </button>
      </form>
    </motion.div>
  );

  const loaderOverlay = (
    <AnimatePresence>
      {isGenerating && (
        <TreeBuildingLoader subjectHint={subjectTitle.trim() || undefined} />
      )}
    </AnimatePresence>
  );

  if (isPage) {
    if (!open) return null;
    return (
      <>
        <section className="relative z-10 flex w-full items-center justify-center px-4 py-8 sm:px-6">
          {cardContent}
        </section>
        {loaderOverlay}
      </>
    );
  }

  return (
    <>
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
              className="absolute inset-0 bg-black/75 backdrop-blur-xs"
            />
            {cardContent}
          </div>
        )}
      </AnimatePresence>
      {loaderOverlay}
    </>
  );
}
