'use client';

import { useEffect, useId, useState } from 'react';
import { motion } from 'motion/react';

const STATUS_STAGES = [
  { threshold: 0, label: 'Reading outline' },
  { threshold: 22, label: 'Filtering core topics' },
  { threshold: 45, label: 'Ordering by importance' },
  { threshold: 68, label: 'Organizing sub-topics' },
  { threshold: 84, label: 'Building tree layout' },
] as const;

function hexPoints(cx: number, cy: number, rx: number, ry: number): string {
  return [
    `${cx},${cy - ry}`,
    `${cx + rx},${cy - ry * 0.48}`,
    `${cx + rx},${cy + ry * 0.48}`,
    `${cx},${cy + ry}`,
    `${cx - rx},${cy + ry * 0.48}`,
    `${cx - rx},${cy - ry * 0.48}`,
  ].join(' ');
}

/**
 * Pure visual skeleton mirroring LearningTree's horizontal spine + descending branches.
 * Rendered twice inside the SVG: once as a quiet matte wireframe, and once filled in
 * stark white/grey behind a rising clip mask driven by real elapsed wait time.
 */
function TreeSilhouette({ filled }: { filled: boolean }) {
  const stroke = filled ? '#FAFAFA' : '#262626';
  const nodeFill = filled ? '#FAFAFA' : '#101010';
  const innerStroke = filled ? '#0A0A0A' : '#1E1E1E';
  const edgeWidth = filled ? 2.4 : 1.5;
  const edgeDash = filled ? undefined : '4 4';

  const spineNodes = [
    { cx: 68, cy: 48, rx: 22, ry: 25 },
    { cx: 160, cy: 48, rx: 24, ry: 27 },
    { cx: 252, cy: 48, rx: 22, ry: 25 },
  ];

  const level1Nodes = [
    { cx: 44, cy: 122, rx: 15, ry: 17 },
    { cx: 92, cy: 122, rx: 15, ry: 17 },
    { cx: 160, cy: 124, rx: 16, ry: 18 },
    { cx: 228, cy: 122, rx: 15, ry: 17 },
    { cx: 276, cy: 122, rx: 15, ry: 17 },
  ];

  const level2Nodes = [
    { cx: 128, cy: 186, rx: 12, ry: 13.5 },
    { cx: 160, cy: 186, rx: 12, ry: 13.5 },
    { cx: 192, cy: 186, rx: 12, ry: 13.5 },
    { cx: 68, cy: 186, rx: 11.5, ry: 13 },
  ];

  const branchPaths = [
    // Spine links
    'M 90 48 L 136 48',
    'M 184 48 L 230 48',
    // Level 0 -> Level 1 curves
    'M 68 73 C 68 92, 44 88, 44 105',
    'M 68 73 C 68 92, 92 88, 92 105',
    'M 160 75 L 160 106',
    'M 252 73 C 252 92, 228 88, 228 105',
    'M 252 73 C 252 92, 276 88, 276 105',
    // Level 1 -> Level 2 curves
    'M 160 142 C 160 158, 128 156, 128 172',
    'M 160 142 L 160 172',
    'M 160 142 C 160 158, 192 156, 192 172',
    'M 44 139 C 44 156, 68 154, 68 173',
    'M 92 139 C 92 156, 68 154, 68 173',
  ];

  const allNodes = [...spineNodes, ...level1Nodes, ...level2Nodes];

  return (
    <g>
      {branchPaths.map((d, i) => (
        <path
          key={i}
          d={d}
          fill="none"
          stroke={stroke}
          strokeWidth={edgeWidth}
          strokeDasharray={edgeDash}
          strokeLinecap="round"
        />
      ))}

      {allNodes.map((n, i) => (
        <g key={i}>
          <polygon
            points={hexPoints(n.cx, n.cy, n.rx, n.ry)}
            fill={nodeFill}
            stroke={stroke}
            strokeWidth={filled ? 1.5 : 1.3}
            strokeLinejoin="round"
          />
          <polygon
            points={hexPoints(n.cx, n.cy, n.rx * 0.62, n.ry * 0.62)}
            fill="none"
            stroke={innerStroke}
            strokeWidth={filled ? 1 : 0.9}
            strokeLinejoin="round"
            opacity={filled ? 0.25 : 0.9}
          />
        </g>
      ))}
    </g>
  );
}

interface TreeBuildingLoaderProps {
  subjectHint?: string;
}

/**
 * Minimalist full-screen loading overlay showing a monochrome hexagon tree
 * smoothly filling with white as the AI analyzes the outline.
 *
 * Unmounts the instant the API request resolves—zero artificial stretching.
 */
export function TreeBuildingLoader({ subjectHint }: TreeBuildingLoaderProps) {
  const rawId = useId();
  const clipId = `lt-tree-fill-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const startedAt = performance.now();
    let frameId = 0;

    // Asymptotic curve approaches ~92% naturally while waiting, never stalls or fakes 100%
    const tick = (now: number) => {
      const elapsed = Math.max(0, now - startedAt);
      const next = Math.min(92, 92 * (1 - Math.exp(-elapsed / 2600)));
      setProgress(next);
      frameId = window.requestAnimationFrame(tick);
    };

    frameId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frameId);
  }, []);

  const displayPercent = Math.round(progress);
  const stageLabel =
    [...STATUS_STAGES]
      .reverse()
      .find((stage) => progress >= stage.threshold)?.label ??
    STATUS_STAGES[0].label;

  const svgHeight = 224;
  // Fill smoothly rises from bottom (leaves) up through the spine
  const fillHeight = (progress / 100) * svgHeight;
  const fillY = svgHeight - fillHeight;

  return (
    <motion.div
      role="status"
      aria-live="polite"
      aria-label="Organizing your learning tree"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
      className="fixed inset-0 z-[60] flex flex-col items-center justify-center px-6 lt-mono-grid"
    >
      <div className="flex flex-col items-center">
        <div className="relative flex items-center justify-center">
          <svg
            width="320"
            height={svgHeight}
            viewBox={`0 0 320 ${svgHeight}`}
            className="h-auto w-[280px] sm:w-[320px] overflow-visible"
            aria-hidden="true"
          >
            <defs>
              <clipPath id={clipId}>
                <rect x="0" y={fillY} width="320" height={fillHeight + 4} />
              </clipPath>
            </defs>

            {/* Unfilled matte wireframe tree */}
            <TreeSilhouette filled={false} />

            {/* Crisp white filled tree revealed upward as progress rises */}
            <g clipPath={`url(#${clipId})`}>
              <TreeSilhouette filled />
            </g>

            {/* Subtle horizontal leading fill line */}
            {progress > 2 && progress < 92 && (
              <line
                x1="28"
                x2="292"
                y1={fillY}
                y2={fillY}
                stroke="#FAFAFA"
                strokeWidth="1"
                strokeOpacity="0.18"
                strokeDasharray="2 5"
              />
            )}
          </svg>
        </div>

        <div className="mt-6 flex flex-col items-center gap-2 text-center">
          <div className="flex items-center gap-2.5 text-sm font-medium text-[#FAFAFA]">
            <span>{stageLabel}</span>
            <span className="font-mono text-xs tabular-nums text-[#737373]">
              {displayPercent}%
            </span>
          </div>

          {subjectHint && (
            <p className="max-w-xs truncate text-xs text-[#737373]">
              {subjectHint}
            </p>
          )}
        </div>
      </div>
    </motion.div>
  );
}
