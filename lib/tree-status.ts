import { z } from 'zod';
import type {
  EffectiveNodeStatus,
  LearningTree,
  TreeNodeData,
  TreeProgressStats,
} from '@/types/learning-tree';

export const MAX_TREE_DEPTH = 2; // Levels 0, 1, 2 (3 total levels)
export const MAX_CHILDREN_PER_NODE = 5;

const treeNodeSchemaBase = z.object({
  id: z.string().min(1),
  title: z.string().min(1).max(80),
  order: z.number().int().positive(),
  importance: z.enum(['critical', 'high', 'medium']),
  source: z.enum(['outline', 'suggested']),
  whyHere: z.string().max(300).optional(),
  completed: z.boolean(),
  expanded: z.boolean(),
});

export const treeNodeSchema: z.ZodType<TreeNodeData> = treeNodeSchemaBase.extend({
  children: z.lazy(() => z.array(treeNodeSchema)),
});

export const learningTreeSchema = z.object({
  id: z.string().min(1),
  subjectTitle: z.string().min(1).max(120),
  createdAt: z.string().min(1),
  updatedAt: z.string().min(1),
  rootNodes: z.array(treeNodeSchema),
});

/**
 * Single-pass derived snapshot of a LearningTree so status roll-ups,
 * edge states, expandable counts, and progress are computed in O(N) once
 * per tree mutation instead of repeated recursive scans across components.
 */
export interface TreeSnapshot {
  statusById: Map<string, EffectiveNodeStatus>;
  progress: TreeProgressStats;
  hasAnyExpandable: boolean;
  allExpanded: boolean;
  anyExpanded: boolean;
}

/**
 * Generates a collision-safe ID across browser and server runtimes.
 */
function createSafeId(prefix = 'node'): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

/**
 * Computes effective statuses, overall progress, and expansion flags in one O(N) DFS pass.
 */
export function buildTreeSnapshot(tree: LearningTree | null): TreeSnapshot {
  const statusById = new Map<string, EffectiveNodeStatus>();
  if (!tree) {
    return {
      statusById,
      progress: { completedCount: 0, totalCount: 0, percentage: 0 },
      hasAnyExpandable: false,
      allExpanded: false,
      anyExpanded: false,
    };
  }

  let completedCount = 0;
  let totalCount = 0;
  let expandableCount = 0;
  let expandedCount = 0;

  const visit = (node: TreeNodeData, depth: number): EffectiveNodeStatus => {
    totalCount += 1;

    const canExpand = node.children.length > 0 && depth < MAX_TREE_DEPTH;
    if (canExpand) {
      expandableCount += 1;
      if (node.expanded) {
        expandedCount += 1;
      }
    }

    let status: EffectiveNodeStatus;
    if (node.children.length === 0) {
      status = node.completed ? 'completed' : 'unstarted';
    } else {
      let childCompleted = 0;
      let childInProgress = false;

      for (const child of node.children) {
        const childStatus = visit(child, depth + 1);
        if (childStatus === 'completed') {
          childCompleted += 1;
        } else if (childStatus === 'in_progress') {
          childInProgress = true;
        }
      }

      if (childCompleted === node.children.length && node.completed) {
        status = 'completed';
      } else if (childCompleted > 0 || node.completed || childInProgress) {
        status = 'in_progress';
      } else {
        status = 'unstarted';
      }
    }

    if (status === 'completed') {
      completedCount += 1;
    }

    statusById.set(node.id, status);
    return status;
  };

  for (const root of tree.rootNodes) {
    visit(root, 0);
  }

  const percentage =
    totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);

  return {
    statusById,
    progress: { completedCount, totalCount, percentage },
    hasAnyExpandable: expandableCount > 0,
    allExpanded: expandableCount > 0 && expandedCount === expandableCount,
    anyExpanded: expandedCount > 0,
  };
}

/**
 * Dynamically derives visual lighting status from a node and its subtree.
 */
export function getEffectiveStatus(node: TreeNodeData): EffectiveNodeStatus {
  if (node.children.length === 0) {
    return node.completed ? 'completed' : 'unstarted';
  }

  let completedCount = 0;
  let anyInProgress = false;

  for (const child of node.children) {
    const status = getEffectiveStatus(child);
    if (status === 'completed') {
      completedCount += 1;
    } else if (status === 'in_progress') {
      anyInProgress = true;
    }
  }

  if (completedCount === node.children.length && node.completed) {
    return 'completed';
  }

  if (completedCount > 0 || node.completed || anyInProgress) {
    return 'in_progress';
  }

  return 'unstarted';
}

/**
 * Computes pathway lighting status between a parent/source and child/target node.
 */
export function getEdgeStatus(
  sourceStatus: EffectiveNodeStatus,
  targetStatus: EffectiveNodeStatus
): EffectiveNodeStatus {
  if (sourceStatus === 'completed' && targetStatus === 'completed') {
    return 'completed';
  }
  if (sourceStatus !== 'unstarted' || targetStatus !== 'unstarted') {
    return 'in_progress';
  }
  return 'unstarted';
}

/**
 * Counts completed and total nodes across the entire tree (O(N) single pass).
 */
export function getTreeProgress(tree: LearningTree | null): TreeProgressStats {
  return buildTreeSnapshot(tree).progress;
}

/**
 * Formats hierarchical node index labels (e.g., "01", "1.1").
 * Level 2 leaf nodes intentionally omit numeric prefixes to avoid cramped labels.
 */
export function formatNodeIndex(path: number[]): string {
  if (path.length === 1) {
    return String(path[0]).padStart(2, '0');
  }
  if (path.length === 2) {
    return `${path[0]}.${path[1]}`;
  }
  return '';
}

/**
 * Finds a node anywhere in a recursive tree.
 */
export function findNodeById(
  nodes: TreeNodeData[],
  targetId: string
): TreeNodeData | null {
  for (const node of nodes) {
    if (node.id === targetId) return node;
    if (node.children.length > 0) {
      const found = findNodeById(node.children, targetId);
      if (found) return found;
    }
  }
  return null;
}

/**
 * Sets `completed` recursively on a node and all descendants (top-down cascade).
 */
export function setSubtreeCompleted(
  node: TreeNodeData,
  completed: boolean
): TreeNodeData {
  if (node.children.length === 0) {
    return node.completed === completed ? node : { ...node, completed };
  }

  let changed = node.completed !== completed;
  const nextChildren = node.children.map((child) => {
    const updated = setSubtreeCompleted(child, completed);
    if (updated !== child) changed = true;
    return updated;
  });

  if (!changed) return node;
  return { ...node, completed, children: nextChildren };
}

/**
 * Toggles `completed` on targetId, cascading down to descendants and
 * recomputing ancestor completion states (bottom-up roll-up).
 */
export function toggleNodeCompletion(
  nodes: TreeNodeData[],
  targetId: string
): TreeNodeData[] {
  const existing = findNodeById(nodes, targetId);
  if (!existing) return nodes;

  const targetNextState = getEffectiveStatus(existing) !== 'completed';

  const update = (list: TreeNodeData[]): TreeNodeData[] => {
    let listChanged = false;
    const nextList = list.map((node) => {
      if (node.id === targetId) {
        const updated = setSubtreeCompleted(node, targetNextState);
        if (updated !== node) listChanged = true;
        return updated;
      }

      if (node.children.length === 0) {
        return node;
      }

      const nextChildren = update(node.children);
      if (nextChildren === node.children) {
        return node;
      }

      listChanged = true;
      const allChildrenCompleted = nextChildren.every((child) => child.completed);
      return {
        ...node,
        completed: allChildrenCompleted,
        children: nextChildren,
      };
    });

    return listChanged ? nextList : list;
  };

  return update(nodes);
}

/**
 * Toggles `expanded` on the matching node without touching siblings or ancestors.
 */
export function toggleNodeExpanded(
  nodes: TreeNodeData[],
  targetId: string
): TreeNodeData[] {
  let listChanged = false;

  const next = nodes.map((node) => {
    if (node.id === targetId) {
      if (node.children.length === 0) return node;
      listChanged = true;
      return { ...node, expanded: !node.expanded };
    }
    if (node.children.length === 0) {
      return node;
    }
    const nextChildren = toggleNodeExpanded(node.children, targetId);
    if (nextChildren === node.children) {
      return node;
    }
    listChanged = true;
    return { ...node, children: nextChildren };
  });

  return listChanged ? next : nodes;
}

/**
 * Sets `expanded` uniformly on every expandable node across the tree.
 */
export function setAllNodesExpanded(
  nodes: TreeNodeData[],
  expanded: boolean,
  depth = 0
): TreeNodeData[] {
  let listChanged = false;

  const next = nodes.map((node) => {
    const canHaveChildren = node.children.length > 0 && depth < MAX_TREE_DEPTH;
    const desiredExpanded = canHaveChildren ? expanded : false;
    const nextChildren =
      depth >= MAX_TREE_DEPTH || node.children.length === 0
        ? node.children
        : setAllNodesExpanded(node.children, expanded, depth + 1);

    if (
      node.expanded === desiredExpanded &&
      nextChildren === node.children
    ) {
      return node;
    }

    listChanged = true;
    return {
      ...node,
      expanded: desiredExpanded,
      children: nextChildren,
    };
  });

  return listChanged ? next : nodes;
}

/**
 * Resets completion flags recursively while preserving expanded structure.
 */
export function resetAllCompletion(nodes: TreeNodeData[]): TreeNodeData[] {
  let listChanged = false;

  const next = nodes.map((node) => {
    const nextChildren =
      node.children.length === 0
        ? node.children
        : resetAllCompletion(node.children);

    if (!node.completed && nextChildren === node.children) {
      return node;
    }

    listChanged = true;
    return {
      ...node,
      completed: false,
      children: nextChildren,
    };
  });

  return listChanged ? next : nodes;
}

/**
 * Normalizes a tree's depth (<= 3 levels), sibling count (<= 5), ordering, and IDs.
 */
export function sanitizeNodes(
  nodes: TreeNodeData[],
  depth = 0,
  options?: { resetState?: boolean; regenerateIds?: boolean }
): TreeNodeData[] {
  if (depth > MAX_TREE_DEPTH) return [];

  const capped = depth === 0 ? nodes : nodes.slice(0, MAX_CHILDREN_PER_NODE);

  return capped.map((node, index) => ({
    id: options?.regenerateIds ? createSafeId('node') : node.id,
    title: node.title.trim(),
    order: index + 1,
    importance: node.importance,
    source: node.source,
    whyHere: node.whyHere?.trim() || undefined,
    completed: options?.resetState ? false : Boolean(node.completed),
    expanded:
      options?.resetState || depth >= MAX_TREE_DEPTH
        ? false
        : Boolean(node.expanded),
    children:
      depth >= MAX_TREE_DEPTH
        ? []
        : sanitizeNodes(node.children, depth + 1, options),
  }));
}

export function sanitizeLearningTree(
  raw: LearningTree,
  options?: { resetState?: boolean; regenerateIds?: boolean }
): LearningTree {
  const now = new Date().toISOString();
  return {
    id: options?.regenerateIds ? createSafeId('tree') : raw.id,
    subjectTitle: raw.subjectTitle.trim(),
    createdAt: options?.regenerateIds ? now : raw.createdAt,
    updatedAt: now,
    rootNodes: sanitizeNodes(raw.rootNodes, 0, options),
  };
}
