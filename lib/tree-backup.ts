import type { LearningTree } from '@/types/learning-tree';

/**
 * Generates a filesystem-safe slug for exported JSON backup filenames.
 */
export function buildBackupFilename(subjectTitle: string): string {
  const slug = subjectTitle
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);

  return `${slug || 'learning-tree'}-backup.json`;
}

/**
 * Triggers a clean browser JSON file download for a saved LearningTree.
 */
export function downloadTreeBackup(tree: LearningTree, serializedJson: string): void {
  const blob = new Blob([serializedJson], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = buildBackupFilename(tree.subjectTitle);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
