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

function buildSpecularPoints(w: number, h: number, inset: number): string {
  const cx = w / 2;
  const topY = inset;
  const upperY = h * 0.25 + inset * 0.44;
  const midY = h * 0.44;
  const leftX = inset;
  const rightX = w - inset;

  return `${cx},${topY} ${rightX},${upperY} ${rightX},${midY} ${leftX},${midY} ${leftX},${upperY}`;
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
      className="nodrag nopan group/stub absolute top-full left-1/2 -translate-x-1/2 cursor-pointer border-0 bg-transparent p-0 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#22D3EE] rounded-md"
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
                stroke="#475569"
                strokeWidth="1.25"
                strokeDasharray="3.5 3.5"
                strokeLinecap="round"
                className="transition-colors duration-150 group-hover/stub:stroke-[#22D3EE]"
                opacity="0.82"
              />
              <polygon
                points={buildMiniHexPoints(tx, 43, 10, 11.5)}
                fill="#0B131D"
                stroke="#334155"
                strokeWidth="1.15"
                className="transition-colors duration-150 group-hover/stub:stroke-[#22D3EE]"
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
  const [focused, setFocused] = useState(false);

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
  const specularPoints = buildSpecularPoints(data.width, data.height, 5.5);

  const handleBodyClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (!isLeaf) {
      onExpand(data.nodeId);
    }
  };

  const handleToggleComplete = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    onToggleComplete(data.nodeId);
  };

  const showTooltip =
    (hovered || focused) && Boolean(data.whyHere || data.source === 'suggested');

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

  // Position top-right completion badge cleanly on the upper-right facet edge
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
        'lt-hex-node relative select-none transition-transform duration-150 ease-out',
        hovered && 'scale-[1.03]'
      )}
      style={{ width: data.width, height: data.height }}
    >
      {/* Zero-cost GPU radial glow halo (replaces expensive CSS SVG drop-shadow filters) */}
      {(isCompleted || isInProgress) && (
        <div
          aria-hidden="true"
          className={cn(
            'pointer-events-none absolute -inset-5 rounded-full transition-opacity duration-300',
            isCompleted ? 'lt-hex-halo-completed' : 'lt-hex-halo-in-progress'
          )}
        />
      )}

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

      {/* Crisp Double-Bordered Pointy-Top Hexagon SVG */}
      <svg
        width={data.width}
        height={data.height}
        viewBox={`0 0 ${data.width} ${data.height}`}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-visible"
      >
        {/* Outer body fill + luminous stroke */}
        <polygon
          points={outerPoints}
          fill={fillUrl}
          stroke={strokeUrl}
          strokeWidth={isCompleted ? 2.2 : isInProgress ? 2 : 1.5}
          strokeLinejoin="round"
        />

        {/* Upper glass facet specular highlight */}
        <polygon
          points={specularPoints}
          fill="url(#lt-hex-specular)"
          opacity={isCompleted ? 0.9 : isInProgress ? 0.65 : 0.25}
        />

        {/* Secondary inset HUD ring */}
        <polygon
          points={innerPoints}
          fill="none"
          stroke={
            isCompleted
              ? '#E0F2FE'
              : isInProgress
                ? '#7DD3FC'
                : hovered
                  ? '#64748B'
                  : '#334155'
          }
          strokeWidth={data.level === 0 ? 1.1 : 0.9}
          strokeLinejoin="round"
          opacity={isCompleted ? 0.34 : isInProgress ? 0.28 : 0.22}
        />

        {/* Bottom vertex glowing anchor on active expanded nodes */}
        {data.hasChildren && data.expanded && (isInProgress || isCompleted) && (
          <circle
            cx={data.width / 2}
            cy={data.height - 4}
            r={isCompleted ? 3 : 2.5}
            fill={isCompleted ? '#E0F2FE' : '#38BDF8'}
          />
        )}
      </svg>

      {/* Interactive Hexagon Body (Expands / Collapses sub-tree) */}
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
          clipPath: 'polygon(50% 3%, 97% 26%, 97% 74%, 50% 97%, 3% 74%, 3% 26%)',
        }}
        className={cn(
          'nodrag nopan relative z-10 flex h-full w-full flex-col items-center justify-center px-3.5 text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#22D3EE]/85',
          data.hasChildren ? 'cursor-pointer' : 'cursor-default'
        )}
      >
        {showIndex && (
          <span
            className={cn(
              'mb-1 font-mono font-medium tracking-[0.12em] tabular-nums leading-none',
              data.level === 0 ? 'text-[11px]' : 'text-[9.5px]',
              isCompleted && 'text-[#7DD3FC]',
              isInProgress && 'text-[#60A5FA]',
              !isCompleted &&
                !isInProgress &&
                (hovered ? 'text-[#94A3B8]' : 'text-[#64748B]')
            )}
          >
            {data.indexLabel}
          </span>
        )}

        <span
          className={cn(
            'font-sans font-semibold uppercase tracking-[0.04em] leading-[1.18] [text-wrap:balance]',
            data.level === 0 && 'max-w-[126px] text-[12px]',
            data.level === 1 && 'max-w-[94px] text-[10px]',
            data.level === 2 && 'max-w-[82px] text-[10px]',
            isCompleted && 'text-[#F8FAFC]',
            isInProgress && 'text-[#E2E8F0]',
            !isCompleted &&
              !isInProgress &&
              (hovered ? 'text-[#E2E8F0]' : 'text-[#94A3B8]')
          )}
        >
          {data.title}
        </span>

        {data.hasChildren && (
          <span
            className={cn(
              'mt-1.5 inline-flex items-center gap-0.5 font-mono text-[9.5px] tabular-nums leading-none transition-colors duration-150',
              isCompleted
                ? 'text-[#22D3EE]'
                : isInProgress
                  ? 'text-[#7DD3FC]'
                  : hovered
                    ? 'text-[#22D3EE]'
                    : 'text-[#64748B]'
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
            'border-[#38BDF8] bg-[#082032] text-[#7DD3FC] opacity-100 hover:border-[#22D3EE] hover:text-[#E0F2FE]',
          !isCompleted &&
            !isInProgress &&
            cn(
              'border-[#3E4C5E] bg-[#0A111A] text-[#64748B] hover:border-[#22D3EE] hover:text-[#22D3EE]',
              hovered || focused ? 'opacity-100 scale-100' : 'opacity-55 scale-90'
            )
        )}
      >
        <Check className={cn(checkSize, 'stroke-[2.75]')} aria-hidden="true" />
      </button>

      {/* Interactive Collapsed Dashed Root Preview Stub */}
      {isCollapsedBranch && (
        <CollapsedRootStub
          count={data.childCount}
          width={data.width}
          onExpand={handleBodyClick}
          title={data.title}
        />
      )}

      {/* Floating Glass Hover Tooltip */}
      {showTooltip && (
        <div
          role="tooltip"
          className={cn(
            'lt-tooltip-glass pointer-events-none absolute left-1/2 z-50 w-60 -translate-x-1/2 rounded-lg px-3.5 py-2.5 text-left shadow-[0_14px_36px_rgba(0,0,0,0.72)]',
            isCollapsedBranch ? 'top-[calc(100%+64px)]' : 'top-[calc(100%+12px)]'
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
              <span className="text-[#7DD3FC]">Suggested</span>
            )}
          </div>

          {data.whyHere && (
            <p className="mt-1.5 font-sans text-xs leading-relaxed text-[#E2E8F0]">
              {data.whyHere}
            </p>
          )}

          <div className="mt-2 font-mono text-[10px] text-[#94A3B8]">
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
