'use client';

import { memo } from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';
import { Check, ChevronDown, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { LearningTreeFlowNode } from '@/lib/tree-layout';
import { useLearningTreeStore } from '@/store/useLearningTreeStore';

/**
 * Phase 1 topic node providing clean level sizing, separate body-expand and
 * badge-complete handlers, and subtle collapsed-branch indicators.
 * (Upgraded to double-bordered pointy-top SVG hexagons in Phase 2.)
 */
function BasicTopicNodeComponent({ data }: NodeProps<LearningTreeFlowNode>) {
  const toggleExpand = useLearningTreeStore((state) => state.toggleExpand);
  const toggleComplete = useLearningTreeStore((state) => state.toggleComplete);

  const isCompleted = data.status === 'completed';
  const isInProgress = data.status === 'in_progress';
  const isLeaf = !data.hasChildren;

  const handleBodyClick = () => {
    if (!isLeaf) {
      toggleExpand(data.treeId, data.nodeId);
    }
  };

  const handleToggleComplete = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    toggleComplete(data.treeId, data.nodeId);
  };

  return (
    <div
      className="relative select-none"
      style={{ width: data.width, height: data.height }}
    >
      {/* Connection Handles aligned with spine & root axes */}
      {data.hasIncomingSpine && (
        <Handle
          id="spine-left"
          type="target"
          position={Position.Left}
          className="!h-1.5 !w-1.5 !border-0 !bg-transparent"
        />
      )}
      {data.hasOutgoingSpine && (
        <Handle
          id="spine-right"
          type="source"
          position={Position.Right}
          className="!h-1.5 !w-1.5 !border-0 !bg-transparent"
        />
      )}
      {data.level > 0 && (
        <Handle
          id="root-top"
          type="target"
          position={Position.Top}
          className="!h-1.5 !w-1.5 !border-0 !bg-transparent"
        />
      )}
      {data.hasChildren && (
        <Handle
          id="root-bottom"
          type="source"
          position={Position.Bottom}
          className="!h-1.5 !w-1.5 !border-0 !bg-transparent"
        />
      )}

      {/* Interactive Node Body */}
      <button
        type="button"
        onClick={handleBodyClick}
        aria-expanded={data.hasChildren ? data.expanded : undefined}
        aria-label={
          data.hasChildren
            ? `${data.expanded ? 'Collapse' : 'Expand'} ${data.title}`
            : data.title
        }
        className={cn(
          'group flex h-full w-full flex-col items-center justify-center rounded-xl border px-3 py-2.5 text-center transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22D3EE]/70',
          data.hasChildren ? 'cursor-pointer' : 'cursor-default',
          isCompleted &&
            'border-[#22D3EE] bg-[#071A26] text-[#F1F5F9] shadow-[0_0_18px_rgba(34,211,238,0.28)]',
          isInProgress &&
            'border-[#3B82F6] bg-[#071A26] text-[#F1F5F9] shadow-[0_0_14px_rgba(59,130,246,0.22)]',
          !isCompleted &&
            !isInProgress &&
            'border-[#334155] bg-[#0C1219] text-[#94A3B8] hover:border-[#475569] hover:text-[#E2E8F0]'
        )}
      >
        <span
          className={cn(
            'font-mono tracking-wide tabular-nums',
            data.level === 0 && 'text-[11px]',
            data.level === 1 && 'text-[10px]',
            data.level === 2 && 'text-[9px]',
            isCompleted && 'text-[#22D3EE]',
            isInProgress && 'text-[#60A5FA]',
            !isCompleted && !isInProgress && 'text-[#64748B]'
          )}
        >
          {data.indexLabel}
        </span>

        <span
          className={cn(
            'mt-1.5 font-sans font-semibold uppercase tracking-[0.04em] leading-tight [text-wrap:balance]',
            data.level === 0 && 'text-xs',
            data.level === 1 && 'text-[11px]',
            data.level === 2 && 'text-[10px]'
          )}
        >
          {data.title}
        </span>

        {data.hasChildren && (
          <span
            className={cn(
              'mt-2 inline-flex items-center gap-0.5 font-mono text-[10px] tabular-nums',
              isCompleted
                ? 'text-[#22D3EE]/80'
                : isInProgress
                  ? 'text-[#60A5FA]/80'
                  : 'text-[#64748B]'
            )}
          >
            {data.expanded ? (
              <ChevronDown className="h-3 w-3" aria-hidden="true" />
            ) : (
              <ChevronRight className="h-3 w-3" aria-hidden="true" />
            )}
            <span>{data.childCount}</span>
          </span>
        )}
      </button>

      {/* Dedicated Top-Right Completion Toggle Badge */}
      <button
        type="button"
        onClick={handleToggleComplete}
        aria-pressed={isCompleted}
        aria-label={
          isCompleted
            ? `Mark ${data.title} incomplete`
            : `Mark ${data.title} complete`
        }
        className={cn(
          'absolute -top-2 -right-2 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22D3EE]',
          isCompleted
            ? 'border-[#E0F2FE] bg-[#22D3EE] text-[#05090F] shadow-[0_0_10px_rgba(34,211,238,0.6)]'
            : isInProgress
              ? 'border-[#3B82F6] bg-[#071A26] text-[#60A5FA] hover:border-[#22D3EE] hover:text-[#22D3EE]'
              : 'border-[#334155] bg-[#0C1219] text-[#64748B] hover:border-[#22D3EE] hover:text-[#22D3EE]'
        )}
      >
        <Check className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />
      </button>

      {/* Subtle dashed root stub indicator when children are collapsed */}
      {data.hasChildren && !data.expanded && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-7 left-1/2 flex -translate-x-1/2 flex-col items-center gap-1"
        >
          <div className="h-4 w-px border-l border-dashed border-[#475569]" />
          <div className="flex items-center gap-1.5">
            {Array.from({ length: Math.min(data.childCount, 4) }).map((_, i) => (
              <span
                key={i}
                className="h-1.5 w-1.5 rounded-full border border-[#475569] bg-[#0C1219]"
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export const BasicTopicNode = memo(BasicTopicNodeComponent);
