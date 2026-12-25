'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
  useViewport,
  type EdgeTypes,
  type NodeTypes,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { Maximize2, Move } from 'lucide-react';
import type { LearningTree } from '@/types/learning-tree';
import { layoutLearningTree } from '@/lib/tree-layout';
import { HexagonNode } from '@/components/canvas/HexagonNode';
import { ElectricEdge } from '@/components/canvas/ElectricEdge';

const nodeTypes: NodeTypes = {
  learningNode: HexagonNode,
};

const edgeTypes: EdgeTypes = {
  electric: ElectricEdge,
};

interface LearningTreeCanvasInnerProps {
  tree: LearningTree;
}

function LearningTreeCanvasInner({ tree }: LearningTreeCanvasInnerProps) {
  const { fitView } = useReactFlow();
  const { zoom } = useViewport();
  const hasFittedInitialRef = useRef<string | null>(null);
  const [isPanning, setIsPanning] = useState(false);

  const { nodes, edges } = useMemo(() => layoutLearningTree(tree), [tree]);

  const handleFitToCanvas = useCallback(() => {
    void fitView({
      padding: 0.16,
      duration: 320,
      maxZoom: 1.25,
      minZoom: 0.25,
    });
  }, [fitView]);

  useEffect(() => {
    if (hasFittedInitialRef.current === tree.id) return;
    hasFittedInitialRef.current = tree.id;

    const timer = window.setTimeout(() => {
      handleFitToCanvas();
    }, 60);

    return () => window.clearTimeout(timer);
  }, [tree.id, handleFitToCanvas]);

  const zoomPercent = Math.round(zoom * 100);

  return (
    <div className="relative h-full w-full">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        fitView
        fitViewOptions={{ padding: 0.16, maxZoom: 1.15, minZoom: 0.25 }}
        minZoom={0.2}
        maxZoom={2}
        nodesDraggable={false}
        nodesConnectable={false}
        elementsSelectable={false}
        panOnScroll={false}
        zoomOnScroll
        panOnDrag
        onMoveStart={() => setIsPanning(true)}
        onMoveEnd={() => setIsPanning(false)}
        proOptions={{ hideAttribution: true }}
        className="!bg-transparent"
      />

      {/* Minimal Bottom-Left Canvas Controls */}
      <div className="lt-hud-glass absolute bottom-6 left-6 z-20 flex flex-wrap items-center gap-3 rounded-lg px-3.5 py-2 font-mono text-xs tabular-nums text-[#94A3B8]">
        <span className="whitespace-nowrap shrink-0">
          ZOOM: <span className="text-[#F1F5F9]">{zoomPercent}%</span>
        </span>
        <span aria-hidden="true" className="text-[#334155]">
          ·
        </span>
        <span className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0">
          <Move
            className={`h-3 w-3 ${isPanning ? 'text-[#22D3EE]' : 'text-[#64748B]'}`}
            aria-hidden="true"
          />
          <span className={isPanning ? 'text-[#22D3EE]' : 'text-[#94A3B8]'}>
            {isPanning ? 'PANNING' : 'PAN READY'}
          </span>
        </span>
        <span aria-hidden="true" className="text-[#334155]">
          ·
        </span>
        <button
          type="button"
          onClick={handleFitToCanvas}
          className="inline-flex cursor-pointer items-center gap-1.5 text-[#E2E8F0] transition-colors hover:text-[#22D3EE] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#22D3EE] whitespace-nowrap shrink-0"
        >
          <Maximize2 className="h-3 w-3" aria-hidden="true" />
          <span>FIT TO CANVAS</span>
        </button>
      </div>
    </div>
  );
}

interface LearningTreeCanvasProps {
  tree: LearningTree;
}

export function LearningTreeCanvas({ tree }: LearningTreeCanvasProps) {
  return (
    <ReactFlowProvider>
      <LearningTreeCanvasInner tree={tree} />
    </ReactFlowProvider>
  );
}
