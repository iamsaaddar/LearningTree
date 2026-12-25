'use client';

import { memo, useEffect, useRef, useState } from 'react';
import type { EdgeProps } from '@xyflow/react';
import type { LearningTreeFlowEdge } from '@/lib/tree-layout';

/**
 * Generates an organic descending Bezier root curve flaring from the parent's
 * bottom vertex down into the child's top vertex.
 */
function buildRootPath(
  sourceX: number,
  sourceY: number,
  targetX: number,
  targetY: number
): string {
  const dy = targetY - sourceY;
  const c1y = sourceY + dy * 0.56;
  const c2y = targetY - dy * 0.42;
  return `M ${sourceX} ${sourceY} C ${sourceX} ${c1y}, ${targetX} ${c2y}, ${targetX} ${targetY}`;
}

function buildSpinePath(
  sourceX: number,
  sourceY: number,
  targetX: number,
  targetY: number
): string {
  return `M ${sourceX} ${sourceY} L ${targetX - 7} ${targetY}`;
}

function ElectricEdgeComponent({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  data,
}: EdgeProps<LearningTreeFlowEdge>) {
  const kind = data?.kind ?? 'root';
  const status = data?.status ?? 'unstarted';

  const safeId = id.replace(/[^a-zA-Z0-9_-]/g, '');
  const gradId = `lt-edge-grad-${safeId}`;

  const [surging, setSurging] = useState(false);
  const prevStatusRef = useRef(status);

  useEffect(() => {
    const prev = prevStatusRef.current;
    prevStatusRef.current = status;

    if (prev !== 'completed' && status === 'completed') {
      const onTimer = window.setTimeout(() => setSurging(true), 0);
      const offTimer = window.setTimeout(() => setSurging(false), 400);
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
        ? '#3B82F6'
        : '#334155';

  // Spine arrow head positioned cleanly right at target left facet
  const arrowPoints = `${targetX - 8},${targetY - 4.5} ${targetX},${targetY} ${targetX - 8},${targetY + 4.5}`;

  return (
    <g className="react-flow__edge-custom pointer-events-none">
      <defs>
        <linearGradient
          id={gradId}
          gradientUnits="userSpaceOnUse"
          x1={sourceX}
          y1={sourceY}
          x2={targetX}
          y2={targetY}
        >
          {status === 'completed' ? (
            <>
              <stop offset="0%" stopColor="#22D3EE" />
              <stop offset="50%" stopColor="#3B82F6" />
              <stop offset="100%" stopColor="#22D3EE" />
            </>
          ) : (
            <>
              <stop offset="0%" stopColor="#22D3EE" />
              <stop offset="100%" stopColor="#3B82F6" />
            </>
          )}
        </linearGradient>
      </defs>

      {status === 'unstarted' && (
        <path
          d={edgePath}
          fill="none"
          stroke="#334155"
          strokeWidth={1.5}
          strokeDasharray={kind === 'root' ? '4 4' : undefined}
          strokeLinecap="round"
        />
      )}

      {status === 'in_progress' && (
        <>
          {/* Soft Ambient Blue Glow */}
          <path
            d={edgePath}
            fill="none"
            stroke="#3B82F6"
            strokeWidth={6}
            strokeLinecap="round"
            opacity={0.18}
          />
          {/* Solid Conduit Line */}
          <path
            d={edgePath}
            fill="none"
            stroke={`url(#${gradId})`}
            strokeWidth={2}
            strokeLinecap="round"
            opacity={0.85}
          />
          {/* Slow Traveling Energy Pulse */}
          <path
            d={edgePath}
            fill="none"
            stroke="#7DD3FC"
            strokeWidth={1.75}
            strokeLinecap="round"
            className="lt-edge-pulse-flow"
            opacity={0.75}
          />
        </>
      )}

      {status === 'completed' && (
        <>
          {/* Layer 1: Soft Wide Outer Bloom */}
          <path
            d={edgePath}
            fill="none"
            stroke={`url(#${gradId})`}
            strokeWidth={kind === 'spine' ? 12 : 10}
            strokeLinecap="round"
            opacity={0.14}
          />
          <path
            d={edgePath}
            fill="none"
            stroke="#22D3EE"
            strokeWidth={kind === 'spine' ? 6.5 : 5.5}
            strokeLinecap="round"
            opacity={0.28}
          />

          {/* Layer 2: Crisp Energized Conduit */}
          <path
            d={edgePath}
            fill="none"
            stroke={`url(#${gradId})`}
            strokeWidth={kind === 'spine' ? 2.6 : 2.4}
            strokeLinecap="round"
          />

          {/* Layer 3: Animated Inner Electric Filament */}
          <path
            d={edgePath}
            fill="none"
            stroke="#E0F2FE"
            strokeWidth={1.35}
            strokeLinecap="round"
            className="lt-electric-filament"
            opacity={0.92}
          />

          {/* Secondary subtle cyan crackle offset */}
          <path
            d={edgePath}
            fill="none"
            stroke="#67E8F9"
            strokeWidth={1}
            strokeLinecap="round"
            className="lt-electric-filament-alt"
            opacity={0.5}
          />

          {/* Power-Up Surge Burst on freshly completed pathway */}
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
