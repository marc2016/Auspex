import type { AnalysisSnapshot, TreeNode } from '../src/analyzer/types';

/** A tree node of which a test only spells out what it is about. */
export type TreeNodeInput = Partial<Omit<TreeNode, 'children'>> &
  Pick<TreeNode, 'name' | 'path' | 'type'> & { children?: TreeNodeInput[] };

export type SnapshotInput = Partial<Omit<AnalysisSnapshot, 'tree'>> & { tree?: TreeNodeInput };

/** Completes a node and its children with zeros for the metrics left out. */
export function treeNode(input: TreeNodeInput): TreeNode {
  const { children, ...rest } = input;
  return {
    value: 0,
    loc: 0,
    commitCount: 0,
    churnScore: 0,
    fixCount: 0,
    featCount: 0,
    refactorCount: 0,
    linesAdded: 0,
    linesDeleted: 0,
    ...rest,
    ...(children ? { children: children.map(treeNode) } : {}),
  };
}

/** Completes a snapshot with empty values for everything left out. */
export function makeSnapshot({ tree, ...rest }: SnapshotInput): AnalysisSnapshot {
  return {
    id: 'test-snapshot',
    workspacePath: '/test/workspace',
    headCommitSha: 'abc1234',
    totalFiles: 0,
    totalLoc: 0,
    durationMs: 0,
    scannedAt: '2026-01-01T00:00:00.000Z',
    hotspots: [],
    ...rest,
    tree: treeNode(tree ?? { name: 'root', path: '', type: 'folder' }),
  };
}
