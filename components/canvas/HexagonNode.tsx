'use client';

import { memo, useState } from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';
import { Check, ChevronDown, ChevronUp } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { LearningTreeFlowNode } from '@/lib/tree-layout';
import { useTreeNodeActions } from '@/components/canvas/TreeNodeContext';

function buildHexPoints(w: number, h: number, inset: number): string {
  const cx = w / 2;
  const topY = inset;
  const upperY = h * 0.25 + inset * 0.44;
  const lowerY = h * 0.75 - inset * 0.44;
  const bottomY = h - inset;
  const leftX = inset;
  const rightX = w - inset;

  return `${cx},${topY} ${rightX},${upperY} ${rightX},${lowerY} ${cx},${bottomY} ${leftX},${lowerY} ${leftX},${upperY}`;
}

function buildMiniHexPoints(cx: number, cy: number, rx: number, ry: number): string {
  return `${cx},${cy - ry} ${cx + rx},${cy - ry * 0.48} ${cx + rx},${cy + ry * 0.48} ${cx},${cy + ry} ${cx - rx},${cy + ry * 0.48} ${cx - rx},${cy - ry * 0.48}`;
}

function CollapsedRootStub({
  count,
  width,
  onExpand,
  title,
}: {
  count: number;
  width: number;
  onExpand: (e: React.MouseEvent<HTMLButtonElement>) => void;
  title: string;
}) {
  const stubCount = Math.min(Math.max(count, 1), 4);
  const svgWidth = Math.max(width + 20, stubCount * 40);
  const cx = svgWidth / 2;
  const svgHeight = 58;
  const spacing =
    stubCount > 1 ? Math.min(34, (svgWidth - 36) / (stubCount - 1)) : 0;
  const startX = cx - (spacing * (stubCount - 1)) / 2;

  return (
    <button
      type="button"
      onClick={onExpand}
      onPointerDown={(e) => e.stopPropagation()}
      aria-label={`Expand ${count} sub-topics under ${title}`}
      className="nodrag nopan group/stub absolute top-full left-1/2 -translate-x-1/2 cursor-pointer rounded-md border-0 bg-transparent p-0 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#FAFAFA]"
      style={{ width: svgWidth, height: svgHeight }}
    >
      <svg
        width={svgWidth}
        height={svgHeight}
        viewBox={`0 0 ${svgWidth} ${svgHeight}`}
        className="overflow-visible"
        aria-hidden="true"
      >
        {Array.from({ length: stubCount }).map((_, idx) => {
          const tx = startX + idx * spacing;
          const d = `M ${cx} 2 C ${cx} 19, ${tx} 15, ${tx} 31`;
          return (
            <g key={idx}>
              <path
                d={d}
                fill="none"
                stroke="#3A3A3A"
                strokeWidth="1.2"
                strokeDasharray="3.5 3.5"
                strokeLinecap="round"
                className="transition-colors duration-150 group-hover/stub:stroke-[#FAFAFA]"
              />
              <polygon
                points={buildMiniHexPoints(tx, 43, 10, 11.5)}
                fill="#111111"
                stroke="#303030"
                strokeWidth="1.1"
                className="transition-colors duration-150 group-hover/stub:stroke-[#FAFAFA]"
              />
            </g>
          );
        })}
      </svg>
    </button>
  );
}

function HexagonNodeComponent({ data }: NodeProps<LearningTreeFlowNode>) {
  const { onExpand, onToggleComplete } = useTreeNodeActions();
  const [hovered, setHovered] = useState(false);
  const [keyboardFocused, setKeyboardFocused] = useState(false);

  const isCompleted = data.status === 'completed';
  const isInProgress = data.status === 'in_progress';
  const isLeaf = !data.hasChildren;
  const showIndex = data.indexLabel.length > 0;
  const isCollapsedBranch = data.hasChildren && !data.expanded;

  const outerPoints = buildHexPoints(data.width, data.height, 4);
  const innerPoints = buildHexPoints(
    data.width,
    data.height,
    data.level === 0 ? 11.5 : data.level === 1 ? 9.5 : 8
  );

  const handleBodyClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    setKeyboardFocused(false);
    if (!isLeaf) {
      onExpand(data.nodeId);
    }
  };

  const handleToggleComplete = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    setKeyboardFocused(false);
    onToggleComplete(data.nodeId);
  };

  const handleFocus = (e: React.FocusEvent<HTMLButtonElement>) => {
    if (e.currentTarget.matches(':focus-visible')) {
      setKeyboardFocused(true);
    }
  };

  const showTooltip =
    (hovered || keyboardFocused) &&
    Boolean(data.whyHere || data.source === 'suggested');

  const strokeUrl = isCompleted
    ? 'url(#lt-hex-stroke-completed)'
    : isInProgress
      ? 'url(#lt-hex-stroke-in_progress)'
      : hovered
        ? 'url(#lt-hex-stroke-unstarted-hover)'
        : 'url(#lt-hex-stroke-unstarted)';

  const fillUrl = isCompleted
    ? 'url(#lt-hex-fill-completed)'
    : isInProgress
      ? 'url(#lt-hex-fill-in_progress)'
      : 'url(#lt-hex-fill-unstarted)';

  const badgeSize =
    data.level === 0 ? 'h-6 w-6' : data.level === 1 ? 'h-5.5 w-5.5' : 'h-5 w-5';
  const checkSize = data.level === 0 ? 'h-3.5 w-3.5' : 'h-3 w-3';
  const badgeTop = data.level === 0 ? '13%' : data.level === 1 ? '11%' : '10%';
  const badgeRight = data.level === 0 ? '1%' : data.level === 1 ? '0%' : '-1%';

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={cn(
        'relative select-none transition-transform duration-150 ease-out',
        hovered && 'scale-[1.025]'
      )}
      style={{ width: data.width, height: data.height }}
    >
      {/* Connection Handles aligned with hexagon facets & vertices */}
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

      {/* Minimalist Double-Bordered Pointy-Top Hexagon */}
      <svg
        width={data.width}
        height={data.height}
        viewBox={`0 0 ${data.width} ${data.height}`}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-visible"
      >
        <polygon
          points={outerPoints}
          fill={fillUrl}
          stroke={strokeUrl}
          strokeWidth={isCompleted ? 1.85 : isInProgress ? 1.5 : 1.25}
          strokeLinejoin="round"
        />

        <polygon
          points={innerPoints}
          fill="none"
          stroke={
            isCompleted
              ? '#FAFAFA'
              : isInProgress
                ? '#A3A3A3'
                : hovered
                  ? '#525252'
                  : '#262626'
          }
          strokeWidth={0.85}
          strokeLinejoin="round"
          opacity={isCompleted ? 0.22 : isInProgress ? 0.18 : 0.7}
        />

        {/* Minimal anchor dot on expanded active parent */}
        {data.hasChildren && data.expanded && (isInProgress || isCompleted) && (
          <circle
            cx={data.width / 2}
            cy={data.height - 4}
            r={2.5}
            fill={isCompleted ? '#FAFAFA' : '#A3A3A3'}
          />
        )}
      </svg>

      {/* Interactive Hexagon Body (Expands / Collapses sub-tree) */}
      <button
        type="button"
        onClick={handleBodyClick}
        onPointerDown={(e) => e.stopPropagation()}
        onFocus={handleFocus}
        onBlur={() => setKeyboardFocused(false)}
        aria-expanded={data.hasChildren ? data.expanded : undefined}
        aria-label={
          data.hasChildren
            ? `${data.expanded ? 'Collapse' : 'Expand'} ${data.title} (${data.status.replace('_', ' ')})`
            : `${data.title} (${data.status.replace('_', ' ')})`
        }
        style={{
          clipPath: 'polygon(50% 3%, 97% 26%, 97% 74%, 50% 97%, 3% 74%, 3% 26%)',
        }}
        className={cn(
          'nodrag nopan relative z-10 flex h-full w-full flex-col items-center justify-center px-3.5 text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#FAFAFA]',
          data.hasChildren ? 'cursor-pointer' : 'cursor-default'
        )}
      >
        {showIndex && (
          <span
            className={cn(
              'mb-1 font-mono font-medium tracking-[0.08em] tabular-nums leading-none',
              data.level === 0 ? 'text-[10.5px]' : 'text-[9.5px]',
              isCompleted && 'text-[#A3A3A3]',
              isInProgress && 'text-[#8C8C8C]',
              !isCompleted &&
                !isInProgress &&
                (hovered ? 'text-[#8C8C8C]' : 'text-[#525252]')
            )}
          >
            {data.indexLabel}
          </span>
        )}

        <span
          className={cn(
            'font-sans font-medium tracking-[0.01em] leading-[1.2] [text-wrap:balance]',
            data.level === 0 && 'max-w-[128px] text-[13px] font-semibold',
            data.level === 1 && 'max-w-[96px] text-[11px]',
            data.level === 2 && 'max-w-[84px] text-[10.5px]',
            isCompleted && 'text-[#FAFAFA]',
            isInProgress && 'text-[#E5E5E5]',
            !isCompleted &&
              !isInProgress &&
              (hovered ? 'text-[#E5E5E5]' : 'text-[#8C8C8C]')
          )}
        >
          {data.title}
        </span>

        {data.hasChildren && (
          <span
            className={cn(
              'mt-1.5 inline-flex items-center gap-0.5 font-mono text-[9.5px] tabular-nums leading-none transition-colors duration-150',
              isCompleted
                ? 'text-[#D4D4D4]'
                : isInProgress
                  ? 'text-[#A3A3A3]'
                  : hovered
                    ? 'text-[#FAFAFA]'
                    : 'text-[#525252]'
            )}
          >
            {isCollapsedBranch ? (
              <>
                <span>+{data.childCount}</span>
                <ChevronDown className="h-2.5 w-2.5" aria-hidden="true" />
              </>
            ) : (
              <ChevronUp className="h-2.5 w-2.5 opacity-60" aria-hidden="true" />
            )}
          </span>
        )}
      </button>

      {/* Top-Right Completion Checkmark Badge */}
      <button
        type="button"
        onClick={handleToggleComplete}
        onPointerDown={(e) => e.stopPropagation()}
        onFocus={handleFocus}
        onBlur={() => setKeyboardFocused(false)}
        aria-pressed={isCompleted}
        aria-label={
          isCompleted
            ? `Mark ${data.title} incomplete`
            : `Mark ${data.title} complete`
        }
        style={{ top: badgeTop, right: badgeRight }}
        className={cn(
          'nodrag nopan absolute z-20 flex cursor-pointer items-center justify-center rounded-full border transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FAFAFA]',
          badgeSize,
          isCompleted &&
            'border-[#FAFAFA] bg-[#FAFAFA] text-[#0A0A0A] opacity-100 hover:bg-[#E5E5E5]',
          isInProgress &&
            'border-[#A3A3A3] bg-[#141414] text-[#FAFAFA] opacity-100 hover:border-[#FAFAFA]',
          !isCompleted &&
            !isInProgress &&
            cn(
              'border-[#333333] bg-[#0F0F0F] text-[#737373] hover:border-[#FAFAFA] hover:text-[#FAFAFA]',
              hovered || keyboardFocused
                ? 'opacity-100 scale-100'
                : 'opacity-50 scale-90'
            )
        )}
      >
        <Check className={cn(checkSize, 'stroke-[2.75]')} aria-hidden="true" />
      </button>

      {/* Minimalist Collapsed Dashed Root Preview Stub */}
      {isCollapsedBranch && (
        <CollapsedRootStub
          count={data.childCount}
          width={data.width}
          onExpand={handleBodyClick}
          title={data.title}
        />
      )}

      {/* Minimalist Hover Tooltip */}
      {showTooltip && (
        <div
          role="tooltip"
          className={cn(
            'lt-elevated pointer-events-none absolute left-1/2 z-50 w-60 -translate-x-1/2 rounded-lg px-3.5 py-2.5 text-left',
            isCollapsedBranch ? 'top-[calc(100%+64px)]' : 'top-[calc(100%+12px)]'
          )}
        >
          <div className="flex items-center justify-between gap-2 font-mono text-[10px] tracking-wide capitalize">
            <span
              className={cn(
                'font-medium',
                data.importance === 'critical'
                  ? 'text-red-400'
                  : data.importance === 'high'
                    ? 'text-amber-400'
                    : data.importance === 'medium'
                      ? 'text-emerald-400'
                      : 'text-blue-400'
              )}
            >
              {data.importance}
            </span>
            {data.source === 'suggested' && (
              <span className="text-[#A3A3A3]">Suggested</span>
            )}
          </div>

          {data.whyHere && (
            <p className="mt-1.5 font-sans text-xs leading-relaxed text-[#D4D4D4]">
              {data.whyHere}
            </p>
          )}

          <div className="mt-2 font-mono text-[10px] text-[#737373]">
            {data.hasChildren
              ? data.expanded
                ? 'Click hex to collapse · Check to complete'
                : `Click hex to expand (${data.childCount}) · Check to complete`
              : 'Click check badge to toggle complete'}
          </div>
        </div>
      )}
    </div>
  );
}

export const HexagonNode = memo(HexagonNodeComponent);
