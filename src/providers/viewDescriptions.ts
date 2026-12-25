import type { AnalysisSnapshot } from '../analyzer/types';

/** Title-line description of a view that shows the selection: `<name> · <health>`. */
export function selectionDescription(
  node: { name?: string; codeHealth?: number } | null | undefined
): string | undefined {
  if (!node?.name) return undefined;
  return typeof node.codeHealth === 'number' ? `${node.name} · ${node.codeHealth.toFixed(1)}` : node.name;
}

/** Title-line description of a workspace-level view: `<LOC> LOC · <files> <label>`. */
export function workspaceDescription(
  snapshot: AnalysisSnapshot | null | undefined,
  lang: 'de' | 'en',
  filesLabel: string
): string | undefined {
  if (!snapshot) return undefined;
  const fmt = (n: number) => n.toLocaleString(lang === 'de' ? 'de-DE' : 'en-US');
  return `${fmt(snapshot.totalLoc)} LOC · ${fmt(snapshot.totalFiles)} ${filesLabel}`;
}
