import dagre from '@dagrejs/dagre';
import type { Edge, Node } from '@xyflow/react';
import type {
  EffectiveNodeStatus,
  ImportanceLevel,
  LearningTree,
  NodeSource,
  TreeNodeData,
} from '@/types/learning-tree';
import {
  formatNodeIndex,
  getEdgeStatus,
  getEffectiveStatus,
} from '@/lib/tree-status';

export const LEVEL_DIMENSIONS = {
  0: { width: 150, height: 168 },
  1: { width: 112, height: 126 },
  2: { width: 92, height: 104 },
} as const;

const SPINE_COLUMN_GAP = 72;
const SUBTREE_NODESEP = 28;
const SUBTREE_RANKSEP = 68;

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
}

function getDimensionsForLevel(level: 0 | 1 | 2) {
  return LEVEL_DIMENSIONS[level];
}

/**
 * Translates a LearningTree into collision-free React Flow nodes & edges.
 *
 * Layout strategy:
 * - Each Level 0 spine topic runs its own Dagre top-to-bottom (`TB`) pass
 *   for its currently visible (expanded) descending root subtree.
 * - Spine roots are aligned along a single horizontal axis (`y = 0`).
 * - Spine columns are placed left-to-right using each subtree's bounding box
 *   width so parallel expanded root fans never overlap.
 */
export function layoutLearningTree(tree: LearningTree): LayoutResult {
  const nodes: LearningTreeFlowNode[] = [];
  const edges: LearningTreeFlowEdge[] = [];

  const rootCount = tree.rootNodes.length;
  let cursorX = 0;

  tree.rootNodes.forEach((rootNode, rootIdx) => {
    const graph = new dagre.graphlib.Graph();
    graph.setDefaultEdgeLabel(() => ({}));
    graph.setGraph({
      rankdir: 'TB',
      nodesep: SUBTREE_NODESEP,
      ranksep: SUBTREE_RANKSEP,
      marginx: 0,
      marginy: 0,
    });

    interface CollectedMeta {
      raw: TreeNodeData;
      level: 0 | 1 | 2;
      indexLabel: string;
      status: EffectiveNodeStatus;
      width: number;
      height: number;
    }

    const collected = new Map<string, CollectedMeta>();
    const subtreeEdges: Array<{
      parentId: string;
      childId: string;
      status: EffectiveNodeStatus;
    }> = [];

    const visit = (
      node: TreeNodeData,
      depth: number,
      path: number[],
      parentStatus?: EffectiveNodeStatus
    ): EffectiveNodeStatus => {
      const level = (Math.min(depth, 2) as 0 | 1 | 2);
      const dims = getDimensionsForLevel(level);
      const status = getEffectiveStatus(node);

      graph.setNode(node.id, { width: dims.width, height: dims.height });
      collected.set(node.id, {
        raw: node,
        level,
        indexLabel: formatNodeIndex(path),
        status,
        width: dims.width,
        height: dims.height,
      });

      if (parentStatus !== undefined) {
        // Handled by caller
      }

      if (node.expanded && node.children.length > 0 && level < 2) {
        node.children.forEach((child, childIdx) => {
          const childStatus = visit(
            child,
            level + 1,
            [...path, childIdx + 1],
            status
          );
          graph.setEdge(node.id, child.id);
          subtreeEdges.push({
            parentId: node.id,
            childId: child.id,
            status: getEdgeStatus(status, childStatus),
          });
        });
      }

      return status;
    };

    visit(rootNode, 0, [rootIdx + 1]);
    dagre.layout(graph);

    const rootPos = graph.node(rootNode.id);
    if (!rootPos) return;

    // Measure horizontal bounding box relative to root center
    let minLeft = -LEVEL_DIMENSIONS[0].width / 2;
    let maxRight = LEVEL_DIMENSIONS[0].width / 2;

    collected.forEach((meta, id) => {
      const pos = graph.node(id);
      if (!pos) return;
      const relX = pos.x - rootPos.x;
      minLeft = Math.min(minLeft, relX - meta.width / 2);
      maxRight = Math.max(maxRight, relX + meta.width / 2);
    });

    // Place this spine column immediately to the right of previous subtree
    const columnShiftX = cursorX - minLeft;
    const subtreeWidth = maxRight - minLeft;
    cursorX += subtreeWidth + SPINE_COLUMN_GAP;

    collected.forEach((meta, id) => {
      const pos = graph.node(id);
      if (!pos) return;

      const x = columnShiftX + (pos.x - rootPos.x) - meta.width / 2;
      const y = (pos.y - rootPos.y) - meta.height / 2;

      nodes.push({
        id,
        type: 'learningNode',
        position: { x, y },
        draggable: false,
        selectable: false,
        data: {
          nodeId: id,
          treeId: tree.id,
          indexLabel: meta.indexLabel,
          title: meta.raw.title,
          level: meta.level,
          importance: meta.raw.importance,
          source: meta.raw.source,
          whyHere: meta.raw.whyHere,
          status: meta.status,
          completed: meta.raw.completed,
          expanded: meta.raw.expanded,
          hasChildren: meta.raw.children.length > 0,
          childCount: meta.raw.children.length,
          width: meta.width,
          height: meta.height,
          hasIncomingSpine: meta.level === 0 && rootIdx > 0,
          hasOutgoingSpine: meta.level === 0 && rootIdx < rootCount - 1,
        },
      });
    });

    subtreeEdges.forEach((edge) => {
      edges.push({
        id: `root-${edge.parentId}-${edge.childId}`,
        source: edge.parentId,
        target: edge.childId,
        sourceHandle: 'root-bottom',
        targetHandle: 'root-top',
        type: 'smoothstep',
        animated: edge.status === 'completed',
        style: getPreliminaryEdgeStyle(edge.status, 'root'),
        data: {
          kind: 'root',
          status: edge.status,
        },
      });
    });

    // Horizontal spine link to next Level 0 node
    if (rootIdx < rootCount - 1) {
      const nextRoot = tree.rootNodes[rootIdx + 1];
      const currentStatus = getEffectiveStatus(rootNode);
      const nextStatus = getEffectiveStatus(nextRoot);
      const spineStatus = getEdgeStatus(currentStatus, nextStatus);

      edges.push({
        id: `spine-${rootNode.id}-${nextRoot.id}`,
        source: rootNode.id,
        target: nextRoot.id,
        sourceHandle: 'spine-right',
        targetHandle: 'spine-left',
        type: 'straight',
        animated: spineStatus === 'completed',
        style: getPreliminaryEdgeStyle(spineStatus, 'spine'),
        data: {
          kind: 'spine',
          status: spineStatus,
        },
      });
    }
  });

  return { nodes, edges };
}

function getPreliminaryEdgeStyle(
  status: EffectiveNodeStatus,
  kind: 'spine' | 'root'
) {
  if (status === 'completed') {
    return {
      stroke: '#22D3EE',
      strokeWidth: kind === 'spine' ? 2.5 : 2,
    };
  }
  if (status === 'in_progress') {
    return {
      stroke: '#3B82F6',
      strokeWidth: kind === 'spine' ? 2 : 1.75,
    };
  }
  return {
    stroke: '#334155',
    strokeWidth: 1.5,
    strokeDasharray: kind === 'root' ? '4 4' : undefined,
  };
}
