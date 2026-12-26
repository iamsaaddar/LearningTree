'use client';

import { memo, useEffect, useRef, useState } from 'react';
import type { EdgeProps } from '@xyflow/react';
import type { LearningTreeFlowEdge } from '@/lib/tree-layout';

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
 * Minimalist monochrome pathway edges (black, white, and grey).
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
      ? '#FAFAFA'
      : status === 'in_progress'
        ? '#8C8C8C'
        : '#333333';

  const arrowPoints = `${targetX - 9},${targetY - 4.2} ${targetX},${targetY} ${targetX - 9},${targetY + 4.2}`;

  return (
    <g className="react-flow__edge-custom pointer-events-none">
      {status === 'unstarted' && (
        <path
          d={edgePath}
          fill="none"
          stroke="#2E2E2E"
          strokeWidth={kind === 'spine' ? 1.25 : 1.15}
          strokeDasharray={kind === 'root' ? '4 4' : undefined}
          strokeLinecap="round"
        />
      )}

      {status === 'in_progress' && (
        <>
          <path
            d={edgePath}
            fill="none"
            stroke="#5C5C5C"
            strokeWidth={kind === 'spine' ? 1.6 : 1.4}
            strokeLinecap="round"
          />
          <path
            d={edgePath}
            fill="none"
            stroke="#D4D4D4"
            strokeWidth={1.15}
            strokeLinecap="round"
            className="lt-line-flow-progress"
            opacity={0.75}
          />
        </>
      )}

      {status === 'completed' && (
        <>
          <path
            d={edgePath}
            fill="none"
            stroke="#FFFFFF"
            strokeWidth={kind === 'spine' ? 6 : 5}
            strokeLinecap="round"
            opacity={0.07}
          />
          <path
            d={edgePath}
            fill="none"
            stroke="#E5E5E5"
            strokeWidth={kind === 'spine' ? 2 : 1.75}
            strokeLinecap="round"
          />
          <path
            d={edgePath}
            fill="none"
            stroke="#FFFFFF"
            strokeWidth={1.25}
            strokeLinecap="round"
            className="lt-line-flow-active"
            opacity={0.85}
          />
          {surging && (
            <path
              d={edgePath}
              fill="none"
              stroke="#FFFFFF"
              strokeWidth={3}
              strokeLinecap="round"
              pathLength={100}
              className="lt-surge-burst"
            />
          )}
        </>
      )}

      {kind === 'spine' && <polygon points={arrowPoints} fill={arrowColor} />}
    </g>
  );
}

export const ElectricEdge = memo(ElectricEdgeComponent);
