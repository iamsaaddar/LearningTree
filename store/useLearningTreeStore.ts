'use client';

import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { LearningTree, PersistedTreeState } from '@/types/learning-tree';
import {
  learningTreeSchema,
  resetAllCompletion,
  sanitizeLearningTree,
  setAllNodesExpanded,
  toggleNodeCompletion,
  toggleNodeExpanded,
} from '@/lib/tree-status';

export const LEARNING_TREE_STORAGE_KEY = 'learning-tree-storage';

export interface ImportTreeResult {
  ok: boolean;
  treeId?: string;
  error?: string;
}

interface LearningTreeStoreActions {
  createTreeFromOutline: (tree: LearningTree) => void;
  setActiveTree: (treeId: string) => void;
  deleteTree: (treeId: string) => void;
  toggleExpand: (treeId: string, nodeId: string) => void;
  expandAllNodes: (treeId: string) => void;
  collapseAllNodes: (treeId: string) => void;
  toggleComplete: (treeId: string, nodeId: string) => void;
  resetTreeProgress: (treeId: string) => void;
  importTree: (json: unknown) => ImportTreeResult;
  exportTree: (treeId: string) => string | null;
}

export type LearningTreeStore = PersistedTreeState & LearningTreeStoreActions;

export const useLearningTreeStore = create<LearningTreeStore>()(
  persist(
    (set, get) => ({
      version: 1,
      activeTreeId: null,
      trees: {},

      createTreeFromOutline: (tree) =>
        set((state) => ({
          trees: {
            ...state.trees,
            [tree.id]: tree,
          },
          activeTreeId: tree.id,
        })),

      setActiveTree: (treeId) =>
        set((state) => {
          if (!state.trees[treeId] || state.activeTreeId === treeId) return state;
          return { activeTreeId: treeId };
        }),

      deleteTree: (treeId) =>
        set((state) => {
          if (!state.trees[treeId]) return state;
          const nextTrees = { ...state.trees };
          delete nextTrees[treeId];

          const nextActiveId =
            state.activeTreeId === treeId
              ? Object.keys(nextTrees)[0] ?? null
              : state.activeTreeId;

          return {
            trees: nextTrees,
            activeTreeId: nextActiveId,
          };
        }),

      toggleExpand: (treeId, nodeId) =>
        set((state) => {
          const target = state.trees[treeId];
          if (!target) return state;

          const nextRootNodes = toggleNodeExpanded(target.rootNodes, nodeId);
          if (nextRootNodes === target.rootNodes) return state;

          return {
            trees: {
              ...state.trees,
              [treeId]: {
                ...target,
                updatedAt: new Date().toISOString(),
                rootNodes: nextRootNodes,
              },
            },
          };
        }),

      expandAllNodes: (treeId) =>
        set((state) => {
          const target = state.trees[treeId];
          if (!target) return state;

          const nextRootNodes = setAllNodesExpanded(target.rootNodes, true);
          if (nextRootNodes === target.rootNodes) return state;

          return {
            trees: {
              ...state.trees,
              [treeId]: {
                ...target,
                updatedAt: new Date().toISOString(),
                rootNodes: nextRootNodes,
              },
            },
          };
        }),

      collapseAllNodes: (treeId) =>
        set((state) => {
          const target = state.trees[treeId];
          if (!target) return state;

          const nextRootNodes = setAllNodesExpanded(target.rootNodes, false);
          if (nextRootNodes === target.rootNodes) return state;

          return {
            trees: {
              ...state.trees,
              [treeId]: {
                ...target,
                updatedAt: new Date().toISOString(),
                rootNodes: nextRootNodes,
              },
            },
          };
        }),

      toggleComplete: (treeId, nodeId) =>
        set((state) => {
          const target = state.trees[treeId];
          if (!target) return state;

          const nextRootNodes = toggleNodeCompletion(target.rootNodes, nodeId);
          if (nextRootNodes === target.rootNodes) return state;

          return {
            trees: {
              ...state.trees,
              [treeId]: {
                ...target,
                updatedAt: new Date().toISOString(),
                rootNodes: nextRootNodes,
              },
            },
          };
        }),

      resetTreeProgress: (treeId) =>
        set((state) => {
          const target = state.trees[treeId];
          if (!target) return state;

          const nextRootNodes = resetAllCompletion(target.rootNodes);
          if (nextRootNodes === target.rootNodes) return state;

          return {
            trees: {
              ...state.trees,
              [treeId]: {
                ...target,
                updatedAt: new Date().toISOString(),
                rootNodes: nextRootNodes,
              },
            },
          };
        }),

      importTree: (json) => {
        let candidate: unknown = json;
        if (typeof json === 'string') {
          try {
            candidate = JSON.parse(json);
          } catch {
            return {
              ok: false,
              error: 'The imported file is not valid JSON.',
            };
          }
        }

        const parsed = learningTreeSchema.safeParse(candidate);
        if (!parsed.success) {
          return {
            ok: false,
            error: 'The JSON does not match the LearningTree format.',
          };
        }

        const existingTrees = get().trees;
        const hasIdCollision = Boolean(existingTrees[parsed.data.id]);
        const sanitized = sanitizeLearningTree(parsed.data, {
          regenerateIds: hasIdCollision,
        });

        set((state) => ({
          trees: {
            ...state.trees,
            [sanitized.id]: sanitized,
          },
          activeTreeId: sanitized.id,
        }));

        return { ok: true, treeId: sanitized.id };
      },

      exportTree: (treeId) => {
        const tree = get().trees[treeId];
        if (!tree) return null;
        return JSON.stringify(tree, null, 2);
      },
    }),
    {
      name: LEARNING_TREE_STORAGE_KEY,
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        version: state.version,
        activeTreeId: state.activeTreeId,
        trees: state.trees,
      }),
    }
  )
);
