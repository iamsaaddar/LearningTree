'use client';

import { createContext, useContext } from 'react';

export interface TreeNodeActions {
  onExpand: (nodeId: string) => void;
  onToggleComplete: (nodeId: string) => void;
}

const TreeNodeActionsContext = createContext<TreeNodeActions | null>(null);

export const TreeNodeActionsProvider = TreeNodeActionsContext.Provider;

export function useTreeNodeActions(): TreeNodeActions {
  const ctx = useContext(TreeNodeActionsContext);
  if (!ctx) {
    throw new Error('useTreeNodeActions must be used inside TreeNodeActionsProvider');
  }
  return ctx;
}
