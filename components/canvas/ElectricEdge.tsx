'use client';

import { memo, useEffect, useRef, useState } from 'react';
import type { EdgeProps } from '@xyflow/react';
import type { LearningTreeFlowEdge } from '@/lib/tree-layout';

/**
 * Generates an organic descending Bezier root curve flaring from the parent's
 * bottom vertex cleanly down into the child's top vertex.
 */
function buildRootPath(
  sourceX: number,
  sourceY: number,
  targetX: number,
  targetY: number
): string {
  const dy = targetY - sourceY;
  const c1y = sourceY + dy * 0.58;
  const c2y = targetY - dy * 0.44;
  return `M ${sourceX} ${sourceY} C ${sourceX} ${c1y}, ${targetX} ${c2y}, ${targetX} ${targetY}`;
}

function buildSpinePath(
  sourceX: number,
  sourceY: number,
  targetX: number,
  targetY: number
): string {
  return `M ${sourceX} ${sourceY} L ${targetX - 8} ${targetY}`;
}

/**
 * Streamlined GPU-friendly electric pathway edge.
 * Uses shared SVG gradients (zero per-edge <defs>) and minimal layered paths
 * so panning/zooming stays smooth even on fully expanded trees.
 */
function ElectricEdgeComponent({
  sourceX,
  sourceY,
  targetX,
  targetY,
  data,
}: EdgeProps<LearningTreeFlowEdge>) {
  const kind = data?.kind ?? 'root';
  const status = data?.status ?? 'unstarted';

  const [surging, setSurging] = useState(false);
  const prevStatusRef = useRef(status);

  useEffect(() => {
    const prev = prevStatusRef.current;
    prevStatusRef.current = status;

    if (prev !== 'completed' && status === 'completed') {
      const onTimer = window.setTimeout(() => setSurging(true), 0);
      const offTimer = window.setTimeout(() => setSurging(false), 420);
      return () => {
        window.clearTimeout(onTimer);
        window.clearTimeout(offTimer);
      };
    }
  }, [status]);

  const edgePath =
    kind === 'spine'
      ? buildSpinePath(sourceX, sourceY, targetX, targetY)
      : buildRootPath(sourceX, sourceY, targetX, targetY);

  const arrowColor =
    status === 'completed'
      ? '#22D3EE'
      : status === 'in_progress'
        ? '#38BDF8'
        : '#334155';

  const arrowPoints = `${targetX - 9},${targetY - 4.5} ${targetX},${targetY} ${targetX - 9},${targetY + 4.5}`;

  return (
    <g className="react-flow__edge-custom pointer-events-none">
      {status === 'unstarted' && (
        <path
          d={edgePath}
          fill="none"
          stroke="#334155"
          strokeWidth={kind === 'spine' ? 1.5 : 1.35}
          strokeDasharray={kind === 'root' ? '4 4' : undefined}
          strokeLinecap="round"
          opacity={0.85}
        />
      )}

      {status === 'in_progress' && (
        <>
          <path
            d={edgePath}
            fill="none"
            stroke="#3B82F6"
            strokeWidth={kind === 'spine' ? 6.5 : 5.5}
            strokeLinecap="round"
            opacity={0.16}
          />
          <path
            d={edgePath}
            fill="none"
            stroke="url(#lt-edge-grad-in_progress)"
            strokeWidth={kind === 'spine' ? 2.2 : 1.9}
            strokeLinecap="round"
            opacity={0.9}
          />
          <path
            d={edgePath}
            fill="none"
            stroke="#93C5FD"
            strokeWidth={1.3}
            strokeLinecap="round"
            className="lt-edge-pulse-flow"
            opacity={0.78}
          />
        </>
      )}

      {status === 'completed' && (
        <>
          {/* Wide soft ambient halo without expensive CSS blur/filter */}
          <path
            d={edgePath}
            fill="none"
            stroke="#22D3EE"
            strokeWidth={kind === 'spine' ? 10 : 8.5}
            strokeLinecap="round"
            opacity={0.16}
          />
          {/* Crisp luminous conduit */}
          <path
            d={edgePath}
            fill="none"
            stroke="url(#lt-edge-grad-completed)"
            strokeWidth={kind === 'spine' ? 2.8 : 2.4}
            strokeLinecap="round"
          />
          {/* Single smooth inner electric current */}
          <path
            d={edgePath}
            fill="none"
            stroke="#E0F2FE"
            strokeWidth={1.35}
            strokeLinecap="round"
            className="lt-electric-filament"
            opacity={0.9}
          />
          {/* One-shot power surge when freshly completed */}
          {surging && (
            <path
              d={edgePath}
              fill="none"
              stroke="#FFFFFF"
              strokeWidth={3.5}
              strokeLinecap="round"
              pathLength={100}
              className="lt-surge-burst"
            />
          )}
        </>
      )}

      {/* Horizontal Spine Directional Arrowhead */}
      {kind === 'spine' && (
        <polygon
          points={arrowPoints}
          fill={arrowColor}
          opacity={status === 'unstarted' ? 0.85 : 1}
        />
      )}
    </g>
  );
}

export const ElectricEdge = memo(ElectricEdgeComponent);
