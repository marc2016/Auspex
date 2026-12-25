import type { AnalysisSnapshot, HotspotItem } from '../analyzer/types';

/** Strings the workspace fragments need (a subset of EXT_STRINGS). */
export interface WorkspaceHtmlStrings {
  codeHealth: string;
  healthy: string;
  problematic: string;
  unhealthy: string;
  files: string;
  commits: string;
  contributors: string;
  hotspots: string;
  churn: string;
  changes: string;
  hotspotFile: string;
  noHotspots: string;
}

export type ChurnLevel = 'high' | 'medium' | 'low';

/** Alarm colour only from 50 % churn, warning from 20 %; below that the bar stays neutral. */
export function churnLevel(churnScore: number): ChurnLevel {
  if (churnScore >= 0.5) return 'high';
  if (churnScore >= 0.2) return 'medium';
  return 'low';
}

export function healthColor(score: number): string {
  if (score >= 9.0) return '#10b981';
  if (score >= 6.0) return '#f59e0b';
  return '#ef4444';
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function locale(lang: 'de' | 'en'): string {
  return lang === 'de' ? 'de-DE' : 'en-US';
}

/** Overall Code Health and the four totals as one compact block. */
export function renderFiguresHtml(
  s: AnalysisSnapshot,
  lang: 'de' | 'en',
  t: WorkspaceHtmlStrings,
  scopeMode: string = 'all'
): string {
  const fmt = (n: number) => n.toLocaleString(locale(lang));
  const raw = s.tree?.codeHealth;
  const score = typeof raw === 'number' ? raw : 10.0;
  const color = healthColor(score);
  const label = score >= 9.0 ? t.healthy : score >= 6.0 ? t.problematic : t.unhealthy;
  const percent = Math.min(100, Math.max(10, Math.round((score / 10.0) * 100)));
  const commits = s.tree?.commitCount;
  const authors = s.tree?.contributors ? s.tree.contributors.length : 0;
  const figure = (value: string, name: string) =>
    `<span class="figure"><b>${value}</b>${name}</span>`;

  return `
    <div class="figures">
      <div class="health-line">
        <span class="health-score" style="color: ${color};">${score.toFixed(1)}</span>
        <span class="health-caption">${t.codeHealth}<br>${label}</span>
        <span class="bar-track"><span class="bar-fill" style="width: ${percent}%; background-color: ${color};"></span></span>
      </div>
      <div class="figure-line">
        ${figure(fmt(s.totalLoc), 'LOC')}
        ${figure(fmt(s.totalFiles), t.files)}
        ${figure(commits !== undefined ? fmt(commits) : '-', scopeMode === 'worktree' ? t.changes : t.commits)}
        ${figure(fmt(authors), t.contributors)}
      </div>
    </div>`;
}

/** Hotspots as one-line rows: rank, name, churn bar, Code Health value. */
export function renderHotspotListHtml(
  s: AnalysisSnapshot,
  selectedPath: string | undefined,
  t: WorkspaceHtmlStrings
): string {
  if (s.hotspots.length === 0) {
    return `<p class="empty-msg">${t.noHotspots}</p>`;
  }
  const selected = (selectedPath || '').split('#')[0].replace(/^\//, '');
  const rows = s.hotspots
    .map((h: HotspotItem, index: number) => {
      const churnPct = Math.round(h.churnScore * 100);
      const dir = h.filePath.includes('/') ? h.filePath.slice(0, h.filePath.lastIndexOf('/')) : '';
      const hasHealth = typeof h.codeHealth === 'number';
      const health = hasHealth
        ? `<span class="hotspot-health" style="color: ${healthColor(h.codeHealth as number)};">${(h.codeHealth as number).toFixed(1)}</span>`
        : `<span class="hotspot-health none">–</span>`;
      const isSelected = selected !== '' && selected === h.filePath.replace(/^\//, '');
      const tooltip = `${h.filePath} · ${h.loc} LOC · ${h.commitCount} ${t.commits} · ${churnPct}% ${t.churn}`;
      return `
        <div class="hotspot-row${isSelected ? ' selected' : ''}" data-path="${escapeHtml(h.filePath)}" title="${escapeHtml(tooltip)}">
          <span class="hotspot-rank">${index + 1}</span>
          <span class="hotspot-name">${escapeHtml(h.name)}<span class="hotspot-dir">${escapeHtml(dir)}</span></span>
          <span class="bar-track"><span class="bar-fill churn-${churnLevel(h.churnScore)}" style="width: ${Math.max(4, churnPct)}%;"></span></span>
          ${health}
        </div>`;
    })
    .join('');

  return `
    <div class="list-head"><span>${t.hotspotFile}</span><span>${t.churn} · Health</span></div>
    <div class="hotspot-list">${rows}</div>`;
}

/** Script part that opens a hotspot row's file; expects `vscode` to be defined. */
export const HOTSPOT_LIST_SCRIPT = `
  document.querySelectorAll('.hotspot-row').forEach((row) => {
    row.addEventListener('click', () => {
      vscode.postMessage({ type: 'openFile', filePath: row.getAttribute('data-path') });
    });
  });`;

export const WORKSPACE_FRAGMENT_CSS = `
  .figures { display: flex; flex-direction: column; gap: 6px; margin-bottom: 10px; }
  .health-line { display: flex; align-items: center; gap: 8px; }
  .health-score { font-size: 22px; font-weight: 800; line-height: 1; }
  .health-caption { font-size: 11px; line-height: 1.25; color: var(--vscode-descriptionForeground); white-space: nowrap; }
  .bar-track { flex: 1; height: 4px; border-radius: 2px; background-color: rgba(128, 128, 128, 0.25); overflow: hidden; display: block; }
  .bar-fill { display: block; height: 100%; border-radius: 2px; }
  .figure-line { display: flex; flex-wrap: wrap; gap: 4px 14px; font-size: 11px; color: var(--vscode-descriptionForeground); }
  .figure b { color: var(--vscode-foreground); font-size: 13px; font-weight: 600; margin-right: 3px; }
  .list-head { display: flex; justify-content: space-between; font-size: 10px; text-transform: uppercase; letter-spacing: 0.5px; font-weight: 600; color: var(--vscode-descriptionForeground); margin: 4px 0; }
  .list-head span:last-child { text-transform: none; letter-spacing: 0; font-weight: 400; }
  .hotspot-list { display: flex; flex-direction: column; gap: 1px; margin: 0 -6px; }
  .hotspot-row { display: grid; grid-template-columns: 18px minmax(0, 1fr) 54px 28px; gap: 8px; align-items: center; height: 24px; padding: 0 6px; border-radius: 3px; font-size: 12px; cursor: pointer; }
  .hotspot-row:hover { background-color: var(--vscode-list-hoverBackground); }
  .hotspot-row.selected { background-color: var(--vscode-list-inactiveSelectionBackground); }
  .hotspot-rank { font-size: 10px; text-align: right; color: var(--vscode-descriptionForeground); }
  .hotspot-name { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; color: var(--vscode-foreground); }
  .hotspot-dir { margin-left: 6px; font-size: 11px; color: var(--vscode-descriptionForeground); }
  .hotspot-health { text-align: right; font-weight: 600; font-size: 11px; }
  .hotspot-health.none { color: var(--vscode-descriptionForeground); font-weight: 400; }
  .churn-high { background-color: #ef4444; }
  .churn-medium { background-color: #f59e0b; }
  .churn-low { background-color: var(--vscode-descriptionForeground); }
  .empty-msg { font-size: 12px; color: var(--vscode-descriptionForeground); line-height: 1.4; }
`;
