import * as vscode from 'vscode';
import path from 'path';
import fs from 'fs';
import type { TreeNode, AnalysisSnapshot } from '../analyzer/types';
import { openFileInEditor } from '../utils/navigation';
import { openCommitDiffInEditor } from '../utils/gitDiff';
import { resolveLanguage, EXT_STRINGS } from '../i18n';
import { selectionDescription } from './viewDescriptions';
import { saveAuthorAliases } from '../utils/authorAliases';

export type SelectionTab = 'details' | 'health' | 'coupling' | 'knowledge';

const SELECTION_TABS: readonly string[] = ['details', 'health', 'coupling', 'knowledge'];

export function isSelectionTab(value: unknown): value is SelectionTab {
  return typeof value === 'string' && SELECTION_TABS.includes(value);
}

export interface SelectionViewCallbacks {
  /** The user picked another element inside the view (e.g. a coupled file). */
  onSelectNode?: (node: TreeNode) => void;
  /** The user cleared the selection in the view's header. */
  onClearSelection?: () => void;
  onOpenTreemap?: () => void;
  /** Author aliases were saved and the analysis has to run again. */
  onRescanRequested?: () => Promise<void>;
}

/**
 * Sidebar view "Selection": the selected element with the tabs Details, Health, Coupling and
 * Knowledge. Without a selection the tabs show their workspace-wide content.
 */
export class AuspexSelectionViewProvider implements vscode.WebviewViewProvider {
  public static readonly viewType = 'auspex.selectionView';

  private _view?: vscode.WebviewView;
  private _selectedNode: TreeNode | null = null;
  private _currentSnapshot: AnalysisSnapshot | null = null;
  /** Tab requested before the webview was ready. */
  private _pendingTab: SelectionTab | undefined;

  constructor(
    private readonly _extensionUri: vscode.Uri,
    private readonly _workspacePath: string,
    private readonly _callbacks: SelectionViewCallbacks = {}
  ) {}

  public get selectedNode(): TreeNode | null {
    return this._selectedNode;
  }

  public updateSnapshot(snapshot: AnalysisSnapshot): void {
    this._currentSnapshot = snapshot;
    this._view?.webview.postMessage({ type: 'snapshot:update', payload: snapshot });
  }

  public setSelectedNode(node: TreeNode | null, reveal = true): void {
    this._selectedNode = node;
    if (!this._view) return;
    this._view.description = selectionDescription(node);
    this._view.webview.postMessage({ type: 'node:set', payload: node });
    if (reveal) {
      this._view.show?.(true);
    }
  }

  /** Reveals the view with the given tab; without a tab the active one is kept. */
  public revealTab(tab?: SelectionTab): void {
    if (tab) {
      this._pendingTab = tab;
      this._view?.webview.postMessage({ type: 'tab:set', payload: tab });
    }
    this._view?.show?.(true);
  }

  public resolveWebviewView(
    webviewView: vscode.WebviewView,
    _context: vscode.WebviewViewResolveContext,
    _token: vscode.CancellationToken
  ): void {
    this._view = webviewView;
    webviewView.description = selectionDescription(this._selectedNode);
    webviewView.webview.options = {
      enableScripts: true,
      localResourceRoots: [
        vscode.Uri.joinPath(this._extensionUri, 'dist', 'webview'),
        vscode.Uri.joinPath(this._extensionUri, 'webview'),
      ],
    };
    webviewView.webview.html = this._getHtmlForWebview(webviewView.webview);
    webviewView.webview.onDidReceiveMessage((message) => this.handleMessage(message));
  }

  /** Handles messages from the webview (exposed for tests). */
  public async handleMessage(message: any): Promise<void> {
    const webview = this._view?.webview;
    switch (message?.type) {
      case 'ready':
        webview?.postMessage({
          type: 'init',
          view: 'selection',
          language: resolveLanguage(),
          node: this._selectedNode,
        });
        if (this._currentSnapshot) {
          webview?.postMessage({ type: 'snapshot:update', payload: this._currentSnapshot });
        }
        if (this._pendingTab) {
          webview?.postMessage({ type: 'tab:set', payload: this._pendingTab });
          this._pendingTab = undefined;
        }
        break;
      case 'openFile':
        await openFileInEditor(this._workspacePath, message.filePath, message.startLine, message.endLine);
        break;
      case 'openCommitDiff':
        await openCommitDiffInEditor(
          this._workspacePath,
          message.commitHash,
          message.filePath,
          message.baseCommitHash
        );
        break;
      case 'nodeSelected':
        if (message.node) {
          if (this._callbacks.onSelectNode) {
            this._callbacks.onSelectNode(message.node);
          } else {
            this.setSelectedNode(message.node, false);
          }
        }
        break;
      case 'clearSelection':
        if (this._callbacks.onClearSelection) {
          this._callbacks.onClearSelection();
        } else {
          this.setSelectedNode(null, false);
        }
        break;
      case 'openTreemap':
        this._callbacks.onOpenTreemap?.();
        break;
      case 'openCallDiagram':
        await vscode.commands.executeCommand('auspex.openCallDiagram', message.scopePath ?? '');
        break;
      case 'openExternal':
        if (message.url) {
          try {
            vscode.env.openExternal(vscode.Uri.parse(message.url));
          } catch {
            /* ignore */
          }
        }
        break;
      case 'saveAuthorAliases':
        await saveAuthorAliases(
          this._workspacePath,
          message.target,
          message.aliases,
          this._callbacks.onRescanRequested
        );
        break;
    }
  }

  private _getHtmlForWebview(webview: vscode.Webview): string {
    const indexPath = path.join(this._extensionUri.fsPath, 'dist', 'webview', 'index.html');
    const lang = resolveLanguage();
    if (fs.existsSync(indexPath)) {
      let html = fs.readFileSync(indexPath, 'utf-8');
      html = html.replace(/(href|src)="\.\/assets\/([^"]+)"/g, (_match, attr, file) => {
        const fileUri = webview.asWebviewUri(
          vscode.Uri.joinPath(this._extensionUri, 'dist', 'webview', 'assets', file)
        );
        return `${attr}="${fileUri}"`;
      });
      html = html.replace('<head>', '<head><script>window.__AUSPEX_VIEW__ = "selection";</script>');
      return html.replace(/<html(\s+[^>]*)?>/i, `<html lang="${lang}">`);
    }
    const t = EXT_STRINGS[lang];
    const title = t.viewTitles.selection;
    return `<!DOCTYPE html><html lang="${lang}"><head><meta charset="UTF-8"><title>${title}</title></head>
      <body style="font-family: sans-serif; padding: 16px;"><h3>${title}</h3><p>${t.fallbackBuildNotice}</p></body></html>`;
  }
}
