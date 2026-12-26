import type { Edge, Node } from '@xyflow/react';
import type {
  EffectiveNodeStatus,
  ImportanceLevel,
  LearningTree,
  NodeSource,
  TreeNodeData,
} from '@/types/learning-tree';
import {
  buildTreeSnapshot,
  formatNodeIndex,
  getEdgeStatus,
  type TreeSnapshot,
} from '@/lib/tree-status';

/**
 * Balanced pointy-top hexagon proportions tuned so titles, indices,
 * and the top-right completion badge never crowd or clip.
 */
export const LEVEL_DIMENSIONS = {
  0: { width: 162, height: 180 },
  1: { width: 124, height: 138 },
  2: { width: 108, height: 118 },
} as const;

const SPINE_COLUMN_GAP = 72;
const LEVEL1_SIBLING_GAP = 28;
const LEVEL2_SIBLING_GAP = 20;
const LEVEL0_TO_1_GAP = 84;
const LEVEL1_TO_2_GAP = 72;

export type LearningTreeFlowNodeData = {
  nodeId: string;
  treeId: string;
  indexLabel: string;
  title: string;
  level: 0 | 1 | 2;
  importance: ImportanceLevel;
  source: NodeSource;
  whyHere?: string;
  status: EffectiveNodeStatus;
  completed: boolean;
  expanded: boolean;
  hasChildren: boolean;
  childCount: number;
  width: number;
  height: number;
  hasIncomingSpine: boolean;
  hasOutgoingSpine: boolean;
  [key: string]: unknown;
};

export type LearningTreeFlowEdgeData = {
  kind: 'spine' | 'root';
  status: EffectiveNodeStatus;
  [key: string]: unknown;
};

export type LearningTreeFlowNode = Node<LearningTreeFlowNodeData, 'learningNode'>;
export type LearningTreeFlowEdge = Edge<LearningTreeFlowEdgeData>;

export interface LayoutResult {
  nodes: LearningTreeFlowNode[];
  edges: LearningTreeFlowEdge[];
  snapshot: TreeSnapshot;
}

function getDimensionsForLevel(level: 0 | 1 | 2) {
  return LEVEL_DIMENSIONS[level];
}

function getSiblingGap(childLevel: 1 | 2): number {
  return childLevel === 1 ? LEVEL1_SIBLING_GAP : LEVEL2_SIBLING_GAP;
}

function getRowGap(parentLevel: 0 | 1): number {
  return parentLevel === 0 ? LEVEL0_TO_1_GAP : LEVEL1_TO_2_GAP;
}

interface MeasuredSubtree {
  node: TreeNodeData;
  level: 0 | 1 | 2;
  indexLabel: string;
  status: EffectiveNodeStatus;
  width: number;
  height: number;
  subtreeWidth: number;
  children: MeasuredSubtree[];
}

/**
 * Pure, deterministic, O(N) symmetric tree layout engine.
 *
 * Replaces Dagre for crisp, zero-dependency, sub-millisecond layouts:
 * - Level 0 spine topics align cleanly along y = 0.
 * - Each expanded parent sits mathematically centered directly above its
 *   fanned descendant subtree.
 * - Adjacent spine columns pack cleanly left-to-right with zero overlap.
 */
export function layoutLearningTree(
  tree: LearningTree,
  existingSnapshot?: TreeSnapshot
): LayoutResult {
  const snapshot = existingSnapshot ?? buildTreeSnapshot(tree);
  const nodes: LearningTreeFlowNode[] = [];
  const edges: LearningTreeFlowEdge[] = [];

  const measure = (
    node: TreeNodeData,
    level: 0 | 1 | 2,
    path: number[]
  ): MeasuredSubtree => {
    const dims = getDimensionsForLevel(level);
    const status = snapshot.statusById.get(node.id) ?? 'unstarted';
    const visibleChildren =
      node.expanded && node.children.length > 0 && level < 2
        ? node.children.map((child, idx) =>
            measure(child, (level + 1) as 1 | 2, [...path, idx + 1])
          )
        : [];

    let childrenSpan = 0;
    if (visibleChildren.length > 0) {
      const gap = getSiblingGap((level + 1) as 1 | 2);
      for (let i = 0; i < visibleChildren.length; i += 1) {
        childrenSpan += visibleChildren[i].subtreeWidth;
        if (i > 0) childrenSpan += gap;
      }
    }

    return {
      node,
      level,
      indexLabel: formatNodeIndex(path),
      status,
      width: dims.width,
      height: dims.height,
      subtreeWidth: Math.max(dims.width, childrenSpan),
      children: visibleChildren,
    };
  };

  const rootCount = tree.rootNodes.length;
  const measuredRoots = tree.rootNodes.map((root, idx) =>
    measure(root, 0, [idx + 1])
  );

  // Align all Level 0 vertical centers on the same horizontal spine axis
  const spineCenterY = LEVEL_DIMENSIONS[0].height / 2;

  const place = (
    measured: MeasuredSubtree,
    centerX: number,
    topY: number,
    rootIdx: number
  ) => {
    const { node, level, width, height, status } = measured;

    nodes.push({
      id: node.id,
      type: 'learningNode',
      position: {
        x: Math.round(centerX - width / 2),
        y: Math.round(topY),
      },
      draggable: false,
      selectable: false,
      style: { pointerEvents: 'all' },
      data: {
        nodeId: node.id,
        treeId: tree.id,
        indexLabel: measured.indexLabel,
        title: node.title,
        level,
        importance: node.importance,
        source: node.source,
        whyHere: node.whyHere,
        status,
        completed: node.completed,
        expanded: node.expanded,
        hasChildren: node.children.length > 0,
        childCount: node.children.length,
        width,
        height,
        hasIncomingSpine: level === 0 && rootIdx > 0,
        hasOutgoingSpine: level === 0 && rootIdx < rootCount - 1,
      },
    });

    if (measured.children.length === 0) return;

    const childLevel = (level + 1) as 1 | 2;
    const siblingGap = getSiblingGap(childLevel);
    const childTopY = topY + height + getRowGap(level as 0 | 1);

    let totalSpan = 0;
    for (let i = 0; i < measured.children.length; i += 1) {
      totalSpan += measured.children[i].subtreeWidth;
      if (i > 0) totalSpan += siblingGap;
    }

    let childCursorX = centerX - totalSpan / 2;
    for (const child of measured.children) {
      const childCenterX = childCursorX + child.subtreeWidth / 2;
      place(child, childCenterX, childTopY, rootIdx);

      edges.push({
        id: `root-${node.id}-${child.node.id}`,
        source: node.id,
        target: child.node.id,
        sourceHandle: 'root-bottom',
        targetHandle: 'root-top',
        type: 'electric',
        data: {
          kind: 'root',
          status: getEdgeStatus(status, child.status),
        },
      });

      childCursorX += child.subtreeWidth + siblingGap;
    }
  };

  let cursorX = 0;
  for (let i = 0; i < measuredRoots.length; i += 1) {
    const measuredRoot = measuredRoots[i];
    const rootCenterX = cursorX + measuredRoot.subtreeWidth / 2;
    const rootTopY = spineCenterY - measuredRoot.height / 2;

    place(measuredRoot, rootCenterX, rootTopY, i);

    if (i < rootCount - 1) {
      const nextRoot = measuredRoots[i + 1];
      edges.push({
        id: `spine-${measuredRoot.node.id}-${nextRoot.node.id}`,
        source: measuredRoot.node.id,
        target: nextRoot.node.id,
        sourceHandle: 'spine-right',
        targetHandle: 'spine-left',
        type: 'electric',
        data: {
          kind: 'spine',
          status: getEdgeStatus(measuredRoot.status, nextRoot.status),
        },
      });
    }

    cursorX += measuredRoot.subtreeWidth + SPINE_COLUMN_GAP;
  }

  return { nodes, edges, snapshot };
}
