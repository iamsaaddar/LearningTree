export type NodeSource = 'outline' | 'suggested';

export type ImportanceLevel = 'critical' | 'high' | 'medium' | 'low';

export type EffectiveNodeStatus = 'unstarted' | 'in_progress' | 'completed';

export interface TreeNodeData {
  id: string;
  title: string;
  order: number;
  importance: ImportanceLevel;
  source: NodeSource;
  whyHere?: string;
  completed: boolean;
  expanded: boolean;
  children: TreeNodeData[];
}

export interface LearningTree {
  id: string;
  subjectTitle: string;
  createdAt: string;
  updatedAt: string;
  rootNodes: TreeNodeData[];
}

export interface PersistedTreeState {
  version: 1;
  activeTreeId: string | null;
  trees: Record<string, LearningTree>;
}

export interface TreeProgressStats {
  completedCount: number;
  totalCount: number;
  percentage: number;
}
