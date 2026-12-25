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
import type { LearningTree } from '@/types/learning-tree';
import { layoutLearningTree } from '@/lib/tree-layout';
import { HexagonNode } from '@/components/canvas/HexagonNode';
import { ElectricEdge } from '@/components/canvas/ElectricEdge';
import { BottomLeftHud } from '@/components/hud/BottomLeftHud';
import { useLearningTreeStore } from '@/store/useLearningTreeStore';
import type { LearningTreeFlowNode } from '@/lib/tree-layout';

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
  const toggleExpand = useLearningTreeStore((state) => state.toggleExpand);

  const { nodes, edges } = useMemo(() => layoutLearningTree(tree), [tree]);

  const handleNodeClick = useCallback(
    (_event: React.MouseEvent, node: LearningTreeFlowNode) => {
      if (node.data.hasChildren) {
        toggleExpand(node.data.treeId, node.data.nodeId);
      }
    },
    [toggleExpand]
  );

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
        onNodeClick={handleNodeClick}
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
        paneDragThreshold={6}
        onMoveStart={() => setIsPanning(true)}
        onMoveEnd={() => setIsPanning(false)}
        proOptions={{ hideAttribution: true }}
        className="!bg-transparent"
      />

      <BottomLeftHud
        zoomPercent={zoomPercent}
        isPanning={isPanning}
        onFitToCanvas={handleFitToCanvas}
      />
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
