import * as vscode from 'vscode';
import type { AnalysisSnapshot, AuspexScope } from '../analyzer/types';
import { resolveLanguage, EXT_STRINGS } from '../i18n';
import { renderFiguresHtml, renderHotspotListHtml, HOTSPOT_LIST_SCRIPT, WORKSPACE_FRAGMENT_CSS } from './workspaceHtml';
import { openFileInEditor } from '../utils/navigation';
import { workspaceDescription } from './viewDescriptions';

const MDI_REFRESH = 'M17.65,6.35C16.2,4.9 14.21,4 12,4A8,8 0 0,0 4,12A8,8 0 0,0 12,20C15.73,20 18.84,17.45 19.73,14H17.65C16.83,16.33 14.61,18 12,18A6,6 0 0,1 6,12A6,6 0 0,1 12,6C13.66,6 15.14,6.69 16.22,7.78L13,11H20V4L17.65,6.35Z';
const MDI_FILTER = 'M14,12V19.88C14.04,20.18 13.94,20.5 13.71,20.71C13.32,21.1 12.69,21.1 12.3,20.71L10.29,18.7C10.06,18.47 9.96,18.16 10,17.87V12H9.97L4.21,4.62C3.87,4.19 3.95,3.56 4.38,3.22C4.57,3.08 4.78,3 5,3V3H19V3C19.22,3 19.43,3.08 19.62,3.22C20.05,3.56 20.13,4.19 19.79,4.62L14.03,12H14Z';

function renderMdiSvg(pathData: string, size = 16, color = 'currentColor'): string {
  return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" style="vertical-align: middle; fill: ${color}; display: inline-block;"><path d="${pathData}"/></svg>`;
}

/** Sidebar view "Workspace": analysis scope, key figures and the hotspot list. */
export class AuspexWorkspaceViewProvider implements vscode.WebviewViewProvider {
  public static readonly viewType = 'auspex.workspaceView';

  private _view?: vscode.WebviewView;
  private _currentSnapshot: AnalysisSnapshot | null = null;
  private _currentScope: AuspexScope = { mode: 'all' };
  private _selectedPath: string | undefined;
  private readonly _workspacePath: string;
  private _onOpenTreemap: () => void;
  private _onRescan: () => Promise<void>;
  private _onOpenHelp?: () => void;
  private _onScopeChange?: (scope: AuspexScope) => Promise<void>;

  constructor(
    workspacePath: string,
    onOpenTreemap: () => void,
    onRescan: () => Promise<void>,
    onOpenHelp?: () => void,
    onScopeChange?: (scope: AuspexScope) => Promise<void>
  ) {
    this._workspacePath = workspacePath;
    this._onOpenTreemap = onOpenTreemap;
    this._onRescan = onRescan;
    this._onOpenHelp = onOpenHelp;
    this._onScopeChange = onScopeChange;
  }

  public get currentScope(): AuspexScope {
    return this._currentScope;
  }

  public updateSnapshot(snapshot: AnalysisSnapshot, scope?: AuspexScope): void {
    this._currentSnapshot = snapshot;
    if (scope) {
      this._currentScope = scope;
    } else if (snapshot.scope) {
      this._currentScope = snapshot.scope;
    }
    if (this._view) {
      this._view.webview.html = this._getHtmlForWebview();
    }
  }

  /** Marks the hotspot row of the selected element (or none). */
  public setSelectedNode(node: { path?: string } | null): void {
    const next = node?.path;
    if (next === this._selectedPath) return;
    this._selectedPath = next;
    if (this._view) {
      this._view.webview.html = this._getHtmlForWebview();
    }
  }

  public setScope(scope: AuspexScope): void {
    this._currentScope = scope;
    if (this._view) {
      this._view.webview.html = this._getHtmlForWebview();
    }
  }

  public resolveWebviewView(
    webviewView: vscode.WebviewView,
    _context: vscode.WebviewViewResolveContext,
    _token: vscode.CancellationToken
  ): void {
    this._view = webviewView;

    webviewView.webview.options = {
      enableScripts: true,
    };

    webviewView.webview.html = this._getHtmlForWebview();

    webviewView.webview.onDidReceiveMessage(async (data) => {
      switch (data.type) {
        case 'openTreemap':
          this._onOpenTreemap();
          break;
        case 'rescan':
          await this._onRescan();
          break;
        case 'openHelp':
          this._onOpenHelp?.();
          break;
        case 'openFile':
          if (data.filePath) {
            await openFileInEditor(this._workspacePath, data.filePath);
          }
          break;
        case 'setScope':
          this._currentScope = data.scope;
          if (this._onScopeChange) {
            await this._onScopeChange(data.scope);
          }
          break;
      }
    });
  }

  private _getHtmlForWebview(): string {
    const s = this._currentSnapshot;
    if (this._view) {
      const l = resolveLanguage();
      this._view.description = workspaceDescription(s, l, EXT_STRINGS[l].files);
    }
    const scope = this._currentScope;
    const mode = scope.mode || 'all';
    const preset = scope.timeframePreset || '30d';
    const startDate = scope.startDate || '';
    const endDate = scope.endDate || '';

    const lang = resolveLanguage();
    const t = EXT_STRINGS[lang];

    let scopeBadgeLabel = t.scopeAll;
    if (mode === 'worktree') {
      scopeBadgeLabel = t.scopeWorktree;
    } else if (mode === 'timeframe') {
      if (preset === 'custom') {
        scopeBadgeLabel = startDate || endDate ? `${startDate || '…'} – ${endDate || '…'}` : t.scopeTimeframe;
      } else {
        scopeBadgeLabel = t.timeframePresets[preset] || t.scopeTimeframe;
      }
    }

    const scopeControlHtml = `
      <!-- Scope Selection Card -->
      <div class="card scope-card">
        <div class="scope-header">
          <div style="display: flex; align-items: center; gap: 6px;">
            ${renderMdiSvg(MDI_FILTER, 13, 'var(--vscode-descriptionForeground)')}
            <span style="font-weight: 600; font-size: 11px;">${t.scope}</span>
          </div>
          <span class="scope-badge badge-${mode}" title="${scopeBadgeLabel}">
            ${scopeBadgeLabel}
          </span>
        </div>

        <div class="scope-tabs">
          <button type="button" class="scope-tab ${mode === 'all' ? 'active' : ''}" onclick="selectMode('all')">
            ${t.scopeAll}
          </button>
          <button type="button" class="scope-tab ${mode === 'worktree' ? 'active' : ''}" onclick="selectMode('worktree')">
            ${t.scopeWorktree}
          </button>
          <button type="button" class="scope-tab ${mode === 'timeframe' ? 'active' : ''}" onclick="selectMode('timeframe')">
            ${t.scopeTimeframe}
          </button>
        </div>

        ${
          mode === 'timeframe'
            ? `
          <div class="scope-subpanel">
            <select id="presetSelect" class="scope-select" onchange="onPresetChange(this.value)">
              <option value="7d" ${preset === '7d' ? 'selected' : ''}>${t.timeframePresets['7d']}</option>
              <option value="14d" ${preset === '14d' ? 'selected' : ''}>${t.timeframePresets['14d']}</option>
              <option value="30d" ${preset === '30d' ? 'selected' : ''}>${t.timeframePresets['30d']}</option>
              <option value="90d" ${preset === '90d' ? 'selected' : ''}>${t.timeframePresets['90d']}</option>
              <option value="180d" ${preset === '180d' ? 'selected' : ''}>${t.timeframePresets['180d']}</option>
              <option value="1y" ${preset === '1y' ? 'selected' : ''}>${t.timeframePresets['1y']}</option>
              <option value="custom" ${preset === 'custom' ? 'selected' : ''}>${t.timeframePresets['custom']}</option>
            </select>

            <div id="customDatesContainer" class="custom-dates-row" style="display: ${preset === 'custom' ? 'flex' : 'none'};">
              <div class="date-col">
                <label for="startDate">${t.from}</label>
                <input type="date" id="startDate" class="date-input" value="${startDate}" />
              </div>
              <div class="date-col">
                <label for="endDate">${t.to}</label>
                <input type="date" id="endDate" class="date-input" value="${endDate}" />
              </div>
              <button type="button" class="apply-btn" onclick="applyCustomDates()">${t.apply}</button>
            </div>
          </div>
        `
            : ''
        }

        ${
          mode === 'worktree' && s?.scopeSummary
            ? `<div class="worktree-info-text">${s.scopeSummary}</div>`
            : ''
        }
      </div>
    `;

    const isWorktreeEmpty = mode === 'worktree' && s && s.totalFiles === 0;

    const statsContentHtml = isWorktreeEmpty
      ? `
        <div class="card empty-worktree-card">
          <div style="font-weight: 600; font-size: 12px; margin-bottom: 4px; color: var(--vscode-foreground);">
            ${t.noWorktreeChanges}
          </div>
          <div style="font-size: 11px; color: var(--vscode-descriptionForeground); line-height: 1.4;">
            ${lang === 'de' ? 'Aktuell gibt es keine ungespeicherten oder gestageten Änderungen im Git Working Tree.' : 'There are currently no unstaged or staged changes in the Git working tree.'}
          </div>
        </div>
      `
      : `
        ${s ? renderFiguresHtml(s, lang, t, mode) : ''}
      `;

    const contentHtml = s
      ? `
        ${scopeControlHtml}
        ${statsContentHtml}
        ${isWorktreeEmpty ? '' : renderHotspotListHtml(s, this._selectedPath, t)}
      `
      : `
        <div class="actions">
          <button onclick="vscode.postMessage({ type: 'rescan' })">
            ${renderMdiSvg(MDI_REFRESH, 14)}
            <span>${t.rescan}</span>
          </button>
        </div>
        <p class="empty-msg">${t.noData}</p>
      `;

    return `<!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <style>
          body {
            font-family: var(--vscode-font-family);
            font-size: var(--vscode-font-size);
            color: var(--vscode-foreground);
            background-color: var(--vscode-sideBar-background);
            padding: 10px;
            margin: 0;
            box-sizing: border-box;
          }
          .actions {
            display: flex;
            flex-direction: column;
            gap: 6px;
            margin-bottom: 12px;
          }
          button {
            background-color: var(--vscode-button-background);
            color: var(--vscode-button-foreground);
            border: none;
            padding: 7px 10px;
            border-radius: 4px;
            cursor: pointer;
            font-size: 12px;
            font-weight: 500;
            width: 100%;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 6px;
          }
          button:hover {
            background-color: var(--vscode-button-hoverBackground);
          }
          button.secondary {
            background-color: var(--vscode-button-secondaryBackground);
            color: var(--vscode-button-secondaryForeground);
          }
          button.secondary:hover {
            background-color: var(--vscode-button-secondaryHoverBackground);
          }
          .card {
            background-color: var(--vscode-editor-background);
            border: 1px solid var(--vscode-widget-border, rgba(255, 255, 255, 0.1));
            border-radius: 6px;
            padding: 10px;
            margin-bottom: 10px;
          }
          .card-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
          }
          .health-badge {
            font-size: 9px;
            font-weight: 700;
            padding: 1px 6px;
            border-radius: 3px;
          }
          .progress-track {
            height: 5px;
            border-radius: 3px;
            background-color: var(--vscode-sideBar-background);
            overflow: hidden;
            border: 1px solid rgba(255, 255, 255, 0.05);
          }
          .progress-fill {
            height: 100%;
            border-radius: 3px;
            transition: width 0.3s ease;
          }
          .stats-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 6px;
            margin-bottom: 12px;
          }
          .stat-card {
            background-color: var(--vscode-editor-background);
            border: 1px solid var(--vscode-widget-border, rgba(255, 255, 255, 0.1));
            border-radius: 4px;
            padding: 8px 6px;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            text-align: center;
          }
          .stat-num {
            font-size: 15px;
            font-weight: 700;
            color: var(--vscode-foreground);
          }
          .stat-label {
            font-size: 10px;
            color: var(--vscode-descriptionForeground);
            text-transform: uppercase;
            letter-spacing: 0.5px;
            margin-top: 2px;
          }
          .empty-msg {
            font-size: 12px;
            color: var(--vscode-descriptionForeground);
            text-align: center;
            margin-top: 16px;
          }

          /* Scope Selection Styles */
          .scope-card {
            padding: 9px 10px;
          }
          .scope-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 8px;
          }
          .scope-badge {
            font-size: 9px;
            font-weight: 700;
            padding: 1px 6px;
            border-radius: 3px;
            background-color: var(--vscode-badge-background);
            color: var(--vscode-badge-foreground);
            max-width: 140px;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
          }
          .badge-worktree {
            background-color: rgba(245, 158, 11, 0.18);
            color: #f59e0b;
            border: 1px solid rgba(245, 158, 11, 0.35);
          }
          .badge-timeframe {
            background-color: rgba(59, 130, 246, 0.18);
            color: #3b82f6;
            border: 1px solid rgba(59, 130, 246, 0.35);
          }
          .scope-tabs {
            display: flex;
            gap: 3px;
            background-color: var(--vscode-sideBar-background);
            padding: 3px;
            border-radius: 4px;
          }
          .scope-tab {
            flex: 1;
            background: transparent;
            color: var(--vscode-descriptionForeground);
            border: none;
            padding: 5px 4px;
            border-radius: 3px;
            cursor: pointer;
            font-size: 11px;
            font-weight: 600;
            text-align: center;
            transition: all 0.15s ease;
          }
          .scope-tab:hover {
            color: var(--vscode-foreground);
            background-color: rgba(255, 255, 255, 0.05);
          }
          .scope-tab.active {
            background-color: var(--vscode-button-background);
            color: var(--vscode-button-foreground);
          }
          .scope-subpanel {
            margin-top: 8px;
            display: flex;
            flex-direction: column;
            gap: 6px;
          }
          .scope-select {
            width: 100%;
            background-color: var(--vscode-dropdown-background, var(--vscode-input-background));
            color: var(--vscode-dropdown-foreground, var(--vscode-input-foreground));
            border: 1px solid var(--vscode-dropdown-border, var(--vscode-input-border, rgba(255, 255, 255, 0.15)));
            padding: 4px 6px;
            border-radius: 3px;
            font-size: 11px;
            outline: none;
          }
          .custom-dates-row {
            display: flex;
            align-items: flex-end;
            gap: 4px;
            margin-top: 2px;
          }
          .date-col {
            flex: 1;
            display: flex;
            flex-direction: column;
            gap: 2px;
          }
          .date-col label {
            font-size: 10px;
            color: var(--vscode-descriptionForeground);
          }
          .date-input {
            width: 100%;
            background-color: var(--vscode-input-background);
            color: var(--vscode-input-foreground);
            border: 1px solid var(--vscode-input-border, rgba(255, 255, 255, 0.15));
            padding: 3px 4px;
            border-radius: 3px;
            font-size: 10px;
            box-sizing: border-box;
            outline: none;
          }
          .apply-btn {
            background-color: var(--vscode-button-background);
            color: var(--vscode-button-foreground);
            border: none;
            padding: 4px 8px;
            border-radius: 3px;
            font-size: 11px;
            font-weight: 500;
            cursor: pointer;
            height: 23px;
            width: auto;
            align-self: flex-end;
          }
          .worktree-info-text {
            margin-top: 6px;
            font-size: 10.5px;
            color: var(--vscode-descriptionForeground);
            text-align: center;
          }
          .empty-worktree-card {
            text-align: center;
            padding: 16px 12px;
            border-style: dashed;
          }
          ${WORKSPACE_FRAGMENT_CSS}
        </style>
      </head>
      <body>
        ${contentHtml}
        <script>
          const vscode = acquireVsCodeApi();
          ${HOTSPOT_LIST_SCRIPT}

          function selectMode(targetMode) {
            if (targetMode === 'all') {
              vscode.postMessage({ type: 'setScope', scope: { mode: 'all' } });
            } else if (targetMode === 'worktree') {
              vscode.postMessage({ type: 'setScope', scope: { mode: 'worktree' } });
            } else if (targetMode === 'timeframe') {
              const sel = document.getElementById('presetSelect');
              const chosenPreset = sel ? sel.value : '30d';
              if (chosenPreset === 'custom') {
                applyCustomDates();
              } else {
                vscode.postMessage({
                  type: 'setScope',
                  scope: { mode: 'timeframe', timeframePreset: chosenPreset }
                });
              }
            }
          }

          function onPresetChange(newPreset) {
            const customContainer = document.getElementById('customDatesContainer');
            if (newPreset === 'custom') {
              if (customContainer) customContainer.style.display = 'flex';
            } else {
              if (customContainer) customContainer.style.display = 'none';
              vscode.postMessage({
                type: 'setScope',
                scope: { mode: 'timeframe', timeframePreset: newPreset }
              });
            }
          }

          function applyCustomDates() {
            const start = document.getElementById('startDate')?.value || '';
            const end = document.getElementById('endDate')?.value || '';
            vscode.postMessage({
              type: 'setScope',
              scope: {
                mode: 'timeframe',
                timeframePreset: 'custom',
                startDate: start,
                endDate: end
              }
            });
          }
        </script>
      </body>
      </html>`;
  }
}

