import * as vscode from 'vscode';
import path from 'path';
import type { TreeNode } from '../analyzer/types';
import { findFileNode } from '../utils/treeLookup';
import type { CallCounts } from '../analyzer/calls/types';
import { resolveLanguage, EXT_STRINGS } from '../i18n';

/** Caller/callee counts of the known function at a file and line range, if any. */
export type CallCountLookup = (relPath: string, startLine: number, endLine: number) => CallCounts | undefined;

export class HealthCodeLensProvider implements vscode.CodeLensProvider, vscode.Disposable {
  private _onDidChangeCodeLenses = new vscode.EventEmitter<void>();
  public readonly onDidChangeCodeLenses: vscode.Event<void> = this._onDidChangeCodeLenses.event;
  private _workspacePath: string;
  private _currentTree: TreeNode | null = null;
  private _fileNodes = new Map<string, TreeNode>();

  constructor(
    workspacePath: string,
    private readonly _callCounts?: CallCountLookup
  ) {
    this._workspacePath = workspacePath;
  }

  public setFileNode(relPath: string, node: TreeNode): void {
    const norm = relPath.replace(/\\/g, '/').replace(/^\/+/, '');
    this._fileNodes.set(norm, node);
  }

  public updateTree(tree: TreeNode | null): void {
    this._currentTree = tree;
    this._fileNodes.clear();
    this._onDidChangeCodeLenses.fire();
  }

  public provideCodeLenses(
    document: vscode.TextDocument,
    _token: vscode.CancellationToken
  ): vscode.CodeLens[] {
    if (document.uri.scheme !== 'file') {
      return [];
    }

    const config = vscode.workspace.getConfiguration('auspex');
    const enabled = config.get<boolean>('codeLens.enabled', true);
    if (!enabled) {
      return [];
    }

    const fsPath = document.uri.fsPath;
    const relPath = path.relative(this._workspacePath, fsPath).replace(/\\/g, '/');
    if (!relPath || relPath.startsWith('..') || path.isAbsolute(relPath)) {
      return [];
    }

    const normPath = relPath.replace(/\\/g, '/').replace(/^\/+/, '');
    const fileNode = this._fileNodes.get(normPath) || (this._currentTree ? findFileNode(this._currentTree, relPath) : null);
    if (!fileNode) {
      return [];
    }

    const lenses: vscode.CodeLens[] = [];
    const seenLines = new Set<number>();

    const collectMethods = (node: TreeNode): TreeNode[] => {
      const result: TreeNode[] = [];
      if ((node.type === 'method' || node.type === 'class') && node.startLine !== undefined) {
        result.push(node);
      }
      if (node.children) {
        for (const child of node.children) {
          result.push(...collectMethods(child));
        }
      }
      return result;
    };

    const methods = collectMethods(fileNode);

    for (const m of methods) {
      const startLine = m.startLine;
      if (!startLine || startLine < 1 || startLine > document.lineCount || seenLines.has(startLine)) {
        continue;
      }
      seenLines.add(startLine);

      const score = typeof m.codeHealth === 'number' ? m.codeHealth : 10.0;
      const biomarkers = m.biomarkers || [];

      const icon = score >= 9.0 ? '$(heart)' : score >= 6.0 ? '$(warning)' : '$(error)';
      const bioInfo = biomarkers.length > 0 ? `\u00A0\u00A0(${biomarkers.length} Biomarker)` : '';
      const title = `${icon}\u00A0\u00A0Health:\u00A0${score.toFixed(1)}/10${bioInfo}`;

      const range = new vscode.Range(startLine - 1, 0, startLine - 1, 0);
      lenses.push(
        new vscode.CodeLens(range, {
          title,
          command: 'auspex.focusDetailsView',
          arguments: ['health'],
          tooltip: 'Auspex Details öffnen',
        })
      );

      if (m.type === 'method' && this._callCounts) {
        const counts = this._callCounts(normPath, startLine, m.endLine ?? startLine);
        if (counts) {
          const t = EXT_STRINGS[resolveLanguage()];
          lenses.push(
            new vscode.CodeLens(range, {
              title: t.callCountLens(counts.callers, counts.callees),
              command: 'auspex.showCalls',
              arguments: [normPath, startLine],
              tooltip: t.viewTitles.calls,
            })
          );
          lenses.push(
            new vscode.CodeLens(range, {
              title: t.inDiagramLens,
              command: 'auspex.openCallDiagram',
              arguments: [{ focus: { file: normPath, startLine } }],
              tooltip: t.callDiagramTitle,
            })
          );
        }
      }
    }

    return lenses;
  }

  public refresh(): void {
    this._onDidChangeCodeLenses.fire();
  }

  public dispose(): void {
    this._onDidChangeCodeLenses.dispose();
  }
}
