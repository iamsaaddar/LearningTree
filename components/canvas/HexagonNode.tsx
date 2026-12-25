'use client';

import { memo, useEffect, useId, useRef, useState } from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';
import { motion } from 'motion/react';
import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { LearningTreeFlowNode } from '@/lib/tree-layout';
import { useLearningTreeStore } from '@/store/useLearningTreeStore';

function buildHexPoints(w: number, h: number, inset: number): string {
  const cx = w / 2;
  const topY = inset;
  const upperY = h * 0.25 + inset * 0.45;
  const lowerY = h * 0.75 - inset * 0.45;
  const bottomY = h - inset;
  const leftX = inset;
  const rightX = w - inset;

  return [
    `${cx},${topY}`,
    `${rightX},${upperY}`,
    `${rightX},${lowerY}`,
    `${cx},${bottomY}`,
    `${leftX},${lowerY}`,
    `${leftX},${upperY}`,
  ].join(' ');
}

function buildMiniHexPoints(cx: number, cy: number, rx: number, ry: number): string {
  return [
    `${cx},${cy - ry}`,
    `${cx + rx},${cy - ry * 0.48}`,
    `${cx + rx},${cy + ry * 0.48}`,
    `${cx},${cy + ry}`,
    `${cx - rx},${cy + ry * 0.48}`,
    `${cx - rx},${cy - ry * 0.48}`,
  ].join(' ');
}

function CollapsedRootStub({
  count,
  width,
  onExpand,
  title,
}: {
  count: number;
  width: number;
  onExpand: () => void;
  title: string;
}) {
  const stubCount = Math.min(Math.max(count, 1), 4);
  const svgWidth = Math.max(width + 44, stubCount * 42);
  const cx = svgWidth / 2;
  const svgHeight = 56;
  const spacing = stubCount > 1 ? Math.min(38, (svgWidth - 34) / (stubCount - 1)) : 0;
  const startX = cx - (spacing * (stubCount - 1)) / 2;

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onExpand();
      }}
      onPointerDown={(e) => e.stopPropagation()}
      aria-label={`Expand ${count} sub-topics under ${title}`}
      className="nodrag nopan group/stub absolute top-full left-1/2 -translate-x-1/2 cursor-pointer border-0 bg-transparent p-0 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#22D3EE] rounded-md"
      style={{ width: svgWidth, height: svgHeight }}
    >
      <svg
        width={svgWidth}
        height={svgHeight}
        viewBox={`0 0 ${svgWidth} ${svgHeight}`}
        className="overflow-visible"
      >
        {Array.from({ length: stubCount }).map((_, idx) => {
          const tx = startX + idx * spacing;
          const d = `M ${cx} 2 C ${cx} 18, ${tx} 14, ${tx} 31`;
          return (
            <g key={idx}>
              <path
                d={d}
                fill="none"
                stroke="#475569"
                strokeWidth="1.25"
                strokeDasharray="3.5 3.5"
                strokeLinecap="round"
                className="transition-colors duration-150 group-hover/stub:stroke-[#22D3EE]"
                opacity="0.78"
              />
              <polygon
                points={buildMiniHexPoints(tx, 42, 10, 11.5)}
                fill="#0C1219"
                stroke="#334155"
                strokeWidth="1.15"
                className="transition-colors duration-150 group-hover/stub:stroke-[#22D3EE]/80"
              />
            </g>
          );
        })}
      </svg>
    </button>
  );
}

function HexagonNodeComponent({ data }: NodeProps<LearningTreeFlowNode>) {
  const toggleExpand = useLearningTreeStore((state) => state.toggleExpand);
  const toggleComplete = useLearningTreeStore((state) => state.toggleComplete);

  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9_-]/g, '');

  const isCompleted = data.status === 'completed';
  const isInProgress = data.status === 'in_progress';
  const isLeaf = !data.hasChildren;

  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [surging, setSurging] = useState(false);
  const prevStatusRef = useRef(data.status);

  useEffect(() => {
    const prev = prevStatusRef.current;
    prevStatusRef.current = data.status;

    if (prev !== 'completed' && data.status === 'completed') {
      const onTimer = window.setTimeout(() => setSurging(true), 0);
      const offTimer = window.setTimeout(() => setSurging(false), 380);
      return () => {
        window.clearTimeout(onTimer);
        window.clearTimeout(offTimer);
      };
    }
  }, [data.status]);

  const outerPoints = buildHexPoints(data.width, data.height, 4);
  const innerPoints = buildHexPoints(
    data.width,
    data.height,
    data.level === 0 ? 11 : data.level === 1 ? 9 : 7.5
  );

  const handleBodyClick = (e?: React.MouseEvent<HTMLButtonElement>) => {
    e?.stopPropagation();
    if (!isLeaf) {
      toggleExpand(data.treeId, data.nodeId);
    }
  };

  const handleToggleComplete = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    toggleComplete(data.treeId, data.nodeId);
  };

  const showTooltip = (hovered || focused) && Boolean(data.whyHere || data.source === 'suggested');

  const gradientId = `hex-stroke-${uid}`;
  const fillGradId = `hex-fill-${uid}`;

  // Position top-right completion badge directly on upper-right facet
  const badgeSize = data.level === 0 ? 'h-6 w-6' : data.level === 1 ? 'h-5 w-5' : 'h-4.5 w-4.5';
  const checkSize = data.level === 0 ? 'h-3.5 w-3.5' : 'h-3 w-3';
  const badgeTop = data.level === 0 ? '14%' : data.level === 1 ? '12%' : '11%';
  const badgeRight = data.level === 0 ? '1%' : data.level === 1 ? '0%' : '-2%';

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{
        opacity: 1,
        scale: surging ? [1, 1.06, 1] : 1,
      }}
      transition={{
        opacity: { duration: 0.2, ease: [0.16, 1, 0.3, 1] },
        scale: surging
          ? { duration: 0.36, ease: [0.16, 1, 0.3, 1] }
          : { duration: 0.2, ease: [0.16, 1, 0.3, 1] },
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="relative select-none"
      style={{ width: data.width, height: data.height }}
    >
      {/* Connection Handles aligned precisely with hexagon facets & vertices */}
      {data.hasIncomingSpine && (
        <Handle
          id="spine-left"
          type="target"
          position={Position.Left}
          className="!left-[4px] !h-1 !w-1 !border-0 !bg-transparent"
        />
      )}
      {data.hasOutgoingSpine && (
        <Handle
          id="spine-right"
          type="source"
          position={Position.Right}
          className="!right-[4px] !h-1 !w-1 !border-0 !bg-transparent"
        />
      )}
      {data.level > 0 && (
        <Handle
          id="root-top"
          type="target"
          position={Position.Top}
          className="!top-[4px] !h-1 !w-1 !border-0 !bg-transparent"
        />
      )}
      {data.hasChildren && (
        <Handle
          id="root-bottom"
          type="source"
          position={Position.Bottom}
          className="!bottom-[4px] !h-1 !w-1 !border-0 !bg-transparent"
        />
      )}

      {/* Double-lined Pointy-Top Hexagon SVG */}
      <svg
        width={data.width}
        height={data.height}
        viewBox={`0 0 ${data.width} ${data.height}`}
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute inset-0 overflow-visible transition-all duration-200',
          isCompleted &&
            'drop-shadow-[0_0_12px_rgba(34,211,238,0.5)] drop-shadow-[0_0_26px_rgba(34,211,238,0.22)]',
          isInProgress &&
            'drop-shadow-[0_0_10px_rgba(59,130,246,0.4)] drop-shadow-[0_0_20px_rgba(34,211,238,0.14)]',
          hovered && !isCompleted && !isInProgress && 'drop-shadow-[0_0_8px_rgba(148,163,184,0.16)]'
        )}
      >
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
            {isCompleted ? (
              <>
                <stop offset="0%" stopColor="#E0F2FE" />
                <stop offset="35%" stopColor="#22D3EE" />
                <stop offset="100%" stopColor="#38BDF8" />
              </>
            ) : isInProgress ? (
              <>
                <stop offset="0%" stopColor="#22D3EE" />
                <stop offset="100%" stopColor="#3B82F6" />
              </>
            ) : (
              <>
                <stop offset="0%" stopColor={hovered ? '#64748B' : '#3E4C5E'} />
                <stop offset="100%" stopColor={hovered ? '#475569' : '#283341'} />
              </>
            )}
          </linearGradient>

          <radialGradient id={fillGradId} cx="50%" cy="35%" r="72%">
            {isCompleted ? (
              <>
                <stop offset="0%" stopColor="#0E344A" />
                <stop offset="100%" stopColor="#071A26" />
              </>
            ) : isInProgress ? (
              <>
                <stop offset="0%" stopColor="#0B253B" />
                <stop offset="100%" stopColor="#071723" />
              </>
            ) : (
              <>
                <stop offset="0%" stopColor="#101822" />
                <stop offset="100%" stopColor="#0C1219" />
              </>
            )}
          </radialGradient>
        </defs>

        {/* Outer Hexagon Fill + Crisp Stroke */}
        <polygon
          points={outerPoints}
          fill={`url(#${fillGradId})`}
          stroke={`url(#${gradientId})`}
          strokeWidth={isCompleted ? 2.2 : isInProgress ? 2 : 1.5}
          strokeLinejoin="round"
        />

        {/* Secondary Inset HUD Ring */}
        <polygon
          points={innerPoints}
          fill="none"
          stroke={
            isCompleted
              ? '#E0F2FE'
              : isInProgress
                ? '#38BDF8'
                : hovered
                  ? '#64748B'
                  : '#334155'
          }
          strokeWidth={data.level === 0 ? 1.15 : 0.9}
          strokeLinejoin="round"
          opacity={isCompleted ? 0.36 : isInProgress ? 0.3 : 0.22}
        />

        {/* Bottom Vertex Subtle Pulse Anchor for Active Expandable Nodes */}
        {data.hasChildren && data.expanded && (isInProgress || isCompleted) && (
          <circle
            cx={data.width / 2}
            cy={data.height - 4}
            r={isCompleted ? 2.8 : 2.5}
            fill={isCompleted ? '#E0F2FE' : '#38BDF8'}
            className={isInProgress ? 'lt-anchor-pulse' : undefined}
          />
        )}
      </svg>

      {/* Interactive Hexagon Body (Expands / Collapses Children) */}
      <button
        type="button"
        onClick={handleBodyClick}
        onPointerDown={(e) => e.stopPropagation()}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        aria-expanded={data.hasChildren ? data.expanded : undefined}
        aria-label={
          data.hasChildren
            ? `${data.expanded ? 'Collapse' : 'Expand'} ${data.title} (${data.status.replace('_', ' ')})`
            : `${data.title} (${data.status.replace('_', ' ')})`
        }
        style={{
          clipPath:
            'polygon(50% 3%, 97% 26%, 97% 74%, 50% 97%, 3% 74%, 3% 26%)',
        }}
        className={cn(
          'nodrag nopan relative z-10 flex h-full w-full flex-col items-center justify-center px-3 text-center transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#22D3EE]/80',
          data.hasChildren ? 'cursor-pointer' : 'cursor-default'
        )}
      >
        <span
          className={cn(
            'font-mono font-medium tracking-[0.06em] tabular-nums leading-none',
            data.level === 0 && 'text-[11px]',
            data.level === 1 && 'text-[9.5px]',
            data.level === 2 && 'text-[8.5px]',
            isCompleted && 'text-[#E0F2FE]',
            isInProgress && 'text-[#7DD3FC]',
            !isCompleted && !isInProgress && (hovered ? 'text-[#94A3B8]' : 'text-[#64748B]')
          )}
        >
          {data.indexLabel} <span aria-hidden="true">{'//'}</span>
        </span>

        <span
          className={cn(
            'mt-1.5 font-sans font-semibold uppercase tracking-[0.04em] leading-[1.15] [text-wrap:balance]',
            data.level === 0 && 'max-w-[116px] text-[11.5px]',
            data.level === 1 && 'max-w-[84px] text-[9.5px]',
            data.level === 2 && 'max-w-[70px] text-[8.5px]',
            isCompleted && 'text-[#F1F5F9]',
            isInProgress && 'text-[#E2E8F0]',
            !isCompleted && !isInProgress && (hovered ? 'text-[#CBD5E1]' : 'text-[#64748B]')
          )}
        >
          {data.title}
        </span>

        {data.hasChildren && !data.expanded && (
          <span
            className={cn(
              'mt-1.5 font-mono text-[9.5px] tabular-nums tracking-wide transition-colors duration-150',
              isCompleted
                ? 'text-[#22D3EE]/85'
                : isInProgress
                  ? 'text-[#7DD3FC]/85'
                  : hovered
                    ? 'text-[#22D3EE]'
                    : 'text-[#64748B]'
            )}
          >
            +{data.childCount}
          </span>
        )}
      </button>

      {/* Top-Right Completion Checkmark Badge */}
      <button
        type="button"
        onClick={handleToggleComplete}
        onPointerDown={(e) => e.stopPropagation()}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        aria-pressed={isCompleted}
        aria-label={
          isCompleted
            ? `Mark ${data.title} incomplete`
            : `Mark ${data.title} complete`
        }
        style={{ top: badgeTop, right: badgeRight }}
        className={cn(
          'nodrag nopan absolute z-20 flex cursor-pointer items-center justify-center rounded-full border transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22D3EE]',
          badgeSize,
          isCompleted &&
            'border-[#E0F2FE]/90 bg-[#22D3EE] text-[#05090F] shadow-[0_0_12px_rgba(34,211,238,0.85)] opacity-100',
          isInProgress &&
            'border-[#3B82F6] bg-[#071A26] text-[#7DD3FC] shadow-[0_0_8px_rgba(59,130,246,0.45)] opacity-100 hover:border-[#22D3EE] hover:text-[#E0F2FE]',
          !isCompleted &&
            !isInProgress &&
            cn(
              'border-[#334155] bg-[#0C1219]/95 text-[#64748B] hover:border-[#22D3EE] hover:text-[#22D3EE]',
              hovered || focused ? 'opacity-100 scale-100' : 'opacity-45 scale-90'
            )
        )}
      >
        <Check className={cn(checkSize, 'stroke-[2.75]')} aria-hidden="true" />
      </button>

      {/* Collapsed Dashed Root Preview Stub */}
      {data.hasChildren && !data.expanded && (
        <CollapsedRootStub
          count={data.childCount}
          width={data.width}
          onExpand={handleBodyClick}
          title={data.title}
        />
      )}

      {/* Floating Glass Hover Tooltip (`whyHere` + `Suggested` indicator) */}
      {showTooltip && (
        <div
          role="tooltip"
          className={cn(
            'lt-hud-glass pointer-events-none absolute left-1/2 z-50 w-56 -translate-x-1/2 rounded-lg px-3 py-2.5 text-left shadow-[0_12px_32px_rgba(0,0,0,0.65)]',
            data.hasChildren && !data.expanded
              ? 'top-[calc(100%+62px)]'
              : 'top-[calc(100%+12px)]'
          )}
        >
          <div className="flex items-center justify-between gap-2 font-mono text-[10px] tracking-wider uppercase">
            <span
              className={cn(
                data.importance === 'critical'
                  ? 'text-[#22D3EE]'
                  : data.importance === 'high'
                    ? 'text-[#60A5FA]'
                    : 'text-[#94A3B8]'
              )}
            >
              {data.importance}
            </span>
            {data.source === 'suggested' && (
              <span className="text-[#7DD3FC]/85">Suggested</span>
            )}
          </div>
          {data.whyHere && (
            <p className="mt-1.5 font-sans text-xs leading-relaxed text-[#E2E8F0]">
              {data.whyHere}
            </p>
          )}
          <div className="mt-1.5 font-mono text-[9.5px] text-[#64748B]">
            {data.hasChildren
              ? data.expanded
                ? 'Click hex to collapse'
                : `Click hex to expand (${data.childCount})`
              : 'Click check to toggle'}
          </div>
        </div>
      )}
    </motion.div>
  );
}

export const HexagonNode = memo(HexagonNodeComponent);
