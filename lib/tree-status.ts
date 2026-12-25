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
 * Generates a collision-safe ID across browser and server runtimes.
 */
function createSafeId(prefix = 'node'): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

/**
 * Dynamically derives visual lighting status from a node and its subtree
 * so rendered glow never drifts out of sync with stored completion flags.
 */
export function getEffectiveStatus(node: TreeNodeData): EffectiveNodeStatus {
  if (node.children.length === 0) {
    return node.completed ? 'completed' : 'unstarted';
  }

  const childStatuses = node.children.map(getEffectiveStatus);
  const completedCount = childStatuses.filter((status) => status === 'completed').length;

  if (completedCount === node.children.length && node.completed) {
    return 'completed';
  }

  if (
    completedCount > 0 ||
    node.completed ||
    childStatuses.some((status) => status === 'in_progress')
  ) {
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
 * Counts completed and total nodes across the entire tree (including root spine).
 */
export function getTreeProgress(tree: LearningTree | null): TreeProgressStats {
  if (!tree) {
    return { completedCount: 0, totalCount: 0, percentage: 0 };
  }

  let completedCount = 0;
  let totalCount = 0;

  const visit = (nodes: TreeNodeData[]) => {
    for (const node of nodes) {
      totalCount += 1;
      if (getEffectiveStatus(node) === 'completed') {
        completedCount += 1;
      }
      if (node.children.length > 0) {
        visit(node.children);
      }
    }
  };

  visit(tree.rootNodes);

  const percentage =
    totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);

  return { completedCount, totalCount, percentage };
}

/**
 * Formats hierarchical node index labels (e.g., "01", "1.1", "1.1.2").
 */
export function formatNodeIndex(path: number[]): string {
  if (path.length === 1) {
    return String(path[0]).padStart(2, '0');
  }
  return path.join('.');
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
  return {
    ...node,
    completed,
    children: node.children.map((child) => setSubtreeCompleted(child, completed)),
  };
}

/**
 * Toggles `completed` on targetId, cascading down to descendants and
 * recomputing ancestor completion states (bottom-up roll-up).
 */
export function toggleNodeCompletion(
  nodes: TreeNodeData[],
  targetId: string
): TreeNodeData[] {
  let targetNextState: boolean | null = null;
  const existing = findNodeById(nodes, targetId);
  if (!existing) return nodes;

  targetNextState = !(getEffectiveStatus(existing) === 'completed');

  const update = (list: TreeNodeData[]): TreeNodeData[] =>
    list.map((node) => {
      if (node.id === targetId) {
        return setSubtreeCompleted(node, targetNextState as boolean);
      }

      if (node.children.length === 0) {
        return node;
      }

      const nextChildren = update(node.children);
      if (nextChildren === node.children) {
        return node;
      }

      const allChildrenCompleted = nextChildren.every((child) => child.completed);
      return {
        ...node,
        completed: allChildrenCompleted,
        children: nextChildren,
      };
    });

  return update(nodes);
}

/**
 * Toggles `expanded` on the matching node without affecting sibling or ancestor branches.
 */
export function toggleNodeExpanded(
  nodes: TreeNodeData[],
  targetId: string
): TreeNodeData[] {
  return nodes.map((node) => {
    if (node.id === targetId) {
      if (node.children.length === 0) return node;
      return { ...node, expanded: !node.expanded };
    }
    if (node.children.length === 0) {
      return node;
    }
    return {
      ...node,
      children: toggleNodeExpanded(node.children, targetId),
    };
  });
}

/**
 * Resets completion flags recursively while preserving expanded structure.
 */
export function resetAllCompletion(nodes: TreeNodeData[]): TreeNodeData[] {
  return nodes.map((node) => ({
    ...node,
    completed: false,
    children: resetAllCompletion(node.children),
  }));
}

/**
 * Normalizes a tree's depth (<= 3 levels), sibling count (<= 5), ordering, and IDs.
 * Useful both for AI-generated outputs and safely importing external JSON backups.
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
