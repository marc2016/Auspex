import type { TreeNode } from '../../../src/analyzer/types';

/** Coupling degree of every file coupled to the node, by path; null if there are none. */
export function coupledDegreeByPath(node: TreeNode | null | undefined): Map<string, number> | null {
  if (!node?.temporalCoupling || node.temporalCoupling.length === 0) return null;
  return new Map(node.temporalCoupling.map((c) => [c.filePath, c.couplingDegree]));
}
