'use client';

import { useCallback, useEffect, useMemo, useRef } from 'react';
import {
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
  type EdgeTypes,
  type FitViewOptions,
  type NodeTypes,
  type ProOptions,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import type { LearningTree } from '@/types/learning-tree';
import type { TreeSnapshot } from '@/lib/tree-status';
import {
  layoutLearningTree,
  type LearningTreeFlowNode,
} from '@/lib/tree-layout';
import { HexagonNode } from '@/components/canvas/HexagonNode';
import { ElectricEdge } from '@/components/canvas/ElectricEdge';
import { SharedSvgDefs } from '@/components/canvas/SharedSvgDefs';
import { TreeNodeActionsProvider } from '@/components/canvas/TreeNodeContext';
import { BottomLeftHud } from '@/components/hud/BottomLeftHud';
import { useLearningTreeStore } from '@/store/useLearningTreeStore';

const NODE_TYPES: NodeTypes = {
  learningNode: HexagonNode,
};

const EDGE_TYPES: EdgeTypes = {
  electric: ElectricEdge,
};

const FIT_VIEW_OPTIONS: FitViewOptions = {
  padding: 0.16,
  maxZoom: 1.15,
  minZoom: 0.22,
};

const PRO_OPTIONS: ProOptions = {
  hideAttribution: true,
};

interface LearningTreeCanvasInnerProps {
  tree: LearningTree;
  snapshot: TreeSnapshot;
  onNotify: (message: string, tone?: 'info' | 'error') => void;
}

function LearningTreeCanvasInner({
  tree,
  snapshot,
  onNotify,
}: LearningTreeCanvasInnerProps) {
  const { fitView } = useReactFlow();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const fittedTreeIdRef = useRef<string | null>(null);
  const fitTimerRef = useRef<number | null>(null);

  const toggleExpand = useLearningTreeStore((state) => state.toggleExpand);
  const toggleComplete = useLearningTreeStore((state) => state.toggleComplete);
  const expandAllNodes = useLearningTreeStore((state) => state.expandAllNodes);
  const collapseAllNodes = useLearningTreeStore((state) => state.collapseAllNodes);

  const treeId = tree.id;

  const { nodes, edges } = useMemo(
    () => layoutLearningTree(tree, snapshot),
    [tree, snapshot]
  );

  const scheduleFitView = useCallback(
    (duration = 280) => {
      if (fitTimerRef.current !== null) {
        window.clearTimeout(fitTimerRef.current);
      }
      fitTimerRef.current = window.setTimeout(() => {
        fitTimerRef.current = null;
        void fitView({
          padding: 0.16,
          duration,
          maxZoom: 1.15,
          minZoom: 0.22,
        });
      }, 48);
    },
    [fitView]
  );

  useEffect(() => {
    return () => {
      if (fitTimerRef.current !== null) {
        window.clearTimeout(fitTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (fittedTreeIdRef.current === treeId) return;
    fittedTreeIdRef.current = treeId;
    scheduleFitView(0);
  }, [treeId, scheduleFitView]);

  const handleExpand = useCallback(
    (nodeId: string) => {
      toggleExpand(treeId, nodeId);
    },
    [toggleExpand, treeId]
  );

  const handleToggleComplete = useCallback(
    (nodeId: string) => {
      toggleComplete(treeId, nodeId);
    },
    [toggleComplete, treeId]
  );

  const nodeActions = useMemo(
    () => ({
      onExpand: handleExpand,
      onToggleComplete: handleToggleComplete,
    }),
    [handleExpand, handleToggleComplete]
  );

  // Kept wired to React Flow so v13 sets inline pointerEvents: 'all' on every node
  const handleNodeClick = useCallback(
    (_event: React.MouseEvent, node: LearningTreeFlowNode) => {
      if (node.data.hasChildren) {
        toggleExpand(treeId, node.data.nodeId);
      }
    },
    [toggleExpand, treeId]
  );

  const handleExpandAll = useCallback(() => {
    expandAllNodes(treeId);
    onNotify('Expanded all branches');
    scheduleFitView(320);
  }, [expandAllNodes, treeId, onNotify, scheduleFitView]);

  const handleCollapseAll = useCallback(() => {
    collapseAllNodes(treeId);
    onNotify('Collapsed all branches');
    scheduleFitView(320);
  }, [collapseAllNodes, treeId, onNotify, scheduleFitView]);

  const handleFitToCanvas = useCallback(() => {
    void fitView({
      padding: 0.16,
      duration: 300,
      maxZoom: 1.2,
      minZoom: 0.22,
    });
  }, [fitView]);

  const handleMoveStart = useCallback(() => {
    wrapperRef.current?.classList.add('lt-is-panning');
  }, []);

  const handleMoveEnd = useCallback(() => {
    wrapperRef.current?.classList.remove('lt-is-panning');
  }, []);

  return (
    <div ref={wrapperRef} className="relative h-full w-full">
      <SharedSvgDefs />

      <TreeNodeActionsProvider value={nodeActions}>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={NODE_TYPES}
          edgeTypes={EDGE_TYPES}
          onNodeClick={handleNodeClick}
          fitView
          fitViewOptions={FIT_VIEW_OPTIONS}
          minZoom={0.2}
          maxZoom={2}
          nodesDraggable={false}
          nodesConnectable={false}
          elementsSelectable={false}
          panOnScroll={false}
          zoomOnScroll
          panOnDrag
          paneDragThreshold={6}
          onlyRenderVisibleElements
          onMoveStart={handleMoveStart}
          onMoveEnd={handleMoveEnd}
          proOptions={PRO_OPTIONS}
          className="!bg-transparent"
        />
      </TreeNodeActionsProvider>

      <BottomLeftHud
        hasAnyExpandable={snapshot.hasAnyExpandable}
        allExpanded={snapshot.allExpanded}
        anyExpanded={snapshot.anyExpanded}
        onExpandAll={handleExpandAll}
        onCollapseAll={handleCollapseAll}
        onFitToCanvas={handleFitToCanvas}
      />
    </div>
  );
}

interface LearningTreeCanvasProps {
  tree: LearningTree;
  snapshot: TreeSnapshot;
  onNotify: (message: string, tone?: 'info' | 'error') => void;
}

export function LearningTreeCanvas({
  tree,
  snapshot,
  onNotify,
}: LearningTreeCanvasProps) {
  return (
    <ReactFlowProvider>
      <LearningTreeCanvasInner
        tree={tree}
        snapshot={snapshot}
        onNotify={onNotify}
      />
    </ReactFlowProvider>
  );
}
