import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('vscode', () => ({
  Uri: {
    file: vi.fn((filePath: string) => ({ fsPath: filePath })),
    joinPath: vi.fn((base: any, ...segments: string[]) => ({ fsPath: [base.fsPath, ...segments].join('/') })),
    parse: vi.fn((url: string) => ({ url })),
  },
  workspace: { getConfiguration: vi.fn(() => ({ get: vi.fn((_k: string, d: any) => d) })) },
  env: { language: 'en-US', openExternal: vi.fn() },
  commands: { executeCommand: vi.fn() },
  window: {},
}));
vi.mock('../src/utils/navigation', () => ({ openFileInEditor: vi.fn() }));
vi.mock('../src/utils/gitDiff', () => ({ openCommitDiffInEditor: vi.fn() }));
vi.mock('../src/utils/authorAliases', () => ({ saveAuthorAliases: vi.fn() }));

import * as vscode from 'vscode';
import { AuspexSelectionViewProvider, isSelectionTab } from '../src/providers/SelectionViewProvider';
import { openFileInEditor } from '../src/utils/navigation';
import { openCommitDiffInEditor } from '../src/utils/gitDiff';
import { saveAuthorAliases } from '../src/utils/authorAliases';

const node: any = { name: 'extension.ts', path: 'src/extension.ts', type: 'file', codeHealth: 1 };
const snapshot: any = { totalFiles: 1, totalLoc: 10, hotspots: [], tree: { name: 'root', path: '', type: 'folder' } };

describe('AuspexSelectionViewProvider', () => {
  let view: any;
  let callbacks: any;
  let provider: AuspexSelectionViewProvider;
  const posted = () => view.webview.postMessage.mock.calls.map((c: any[]) => c[0]);

  beforeEach(() => {
    vi.clearAllMocks();
    callbacks = {
      onSelectNode: vi.fn(),
      onClearSelection: vi.fn(),
      onOpenTreemap: vi.fn(),
      onRescanRequested: vi.fn().mockResolvedValue(undefined),
    };
    provider = new AuspexSelectionViewProvider({ fsPath: '/ext' } as any, '/ws', callbacks);
    view = {
      show: vi.fn(),
      description: undefined,
      webview: {
        options: {},
        html: '',
        asWebviewUri: vi.fn((uri: any) => `vscode-webview://${uri.fsPath}`),
        postMessage: vi.fn(),
        onDidReceiveMessage: vi.fn(),
      },
    };
  });

  it('answers ready with the selection view, the selection and the snapshot', async () => {
    provider.updateSnapshot(snapshot);
    provider.setSelectedNode(node, false);
    provider.resolveWebviewView(view, {} as any, {} as any);
    expect(view.webview.options.enableScripts).toBe(true);
    expect(view.description).toBe('extension.ts · 1.0');

    await provider.handleMessage({ type: 'ready' });
    expect(posted()).toEqual([
      { type: 'init', view: 'selection', language: 'en', node },
      { type: 'snapshot:update', payload: snapshot },
    ]);
  });

  it('follows the selection in title line and webview, revealing only when asked', () => {
    provider.resolveWebviewView(view, {} as any, {} as any);
    provider.setSelectedNode(node, false);
    expect(view.description).toBe('extension.ts · 1.0');
    expect(posted()).toContainEqual({ type: 'node:set', payload: node });
    expect(view.show).not.toHaveBeenCalled();

    provider.setSelectedNode(null, true);
    expect(view.description).toBeUndefined();
    expect(view.show).toHaveBeenCalledWith(true);
  });

  it('hands clearing and picking an element to the extension', async () => {
    provider.resolveWebviewView(view, {} as any, {} as any);
    await provider.handleMessage({ type: 'clearSelection' });
    expect(callbacks.onClearSelection).toHaveBeenCalledTimes(1);
    await provider.handleMessage({ type: 'nodeSelected', node });
    expect(callbacks.onSelectNode).toHaveBeenCalledWith(node);
    await provider.handleMessage({ type: 'openTreemap' });
    expect(callbacks.onOpenTreemap).toHaveBeenCalledTimes(1);
  });

  it('clears its own selection when no callback is given', async () => {
    const plain = new AuspexSelectionViewProvider({ fsPath: '/ext' } as any, '/ws');
    plain.resolveWebviewView(view, {} as any, {} as any);
    plain.setSelectedNode(node, false);
    await plain.handleMessage({ type: 'clearSelection' });
    expect(plain.selectedNode).toBeNull();
    expect(view.description).toBeUndefined();
  });

  it('handles the messages of all four tabs', async () => {
    provider.resolveWebviewView(view, {} as any, {} as any);
    await provider.handleMessage({ type: 'openFile', filePath: 'src/a.ts', startLine: 3, endLine: 9 });
    expect(openFileInEditor).toHaveBeenCalledWith('/ws', 'src/a.ts', 3, 9);
    await provider.handleMessage({ type: 'openCommitDiff', commitHash: 'abc', filePath: 'src/a.ts', baseCommitHash: 'def' });
    expect(openCommitDiffInEditor).toHaveBeenCalledWith('/ws', 'abc', 'src/a.ts', 'def');
    await provider.handleMessage({ type: 'openCallDiagram', scopePath: 'src' });
    expect(vscode.commands.executeCommand).toHaveBeenCalledWith('auspex.openCallDiagram', 'src');
    await provider.handleMessage({ type: 'openExternal', url: 'https://example.com' });
    expect(vscode.env.openExternal).toHaveBeenCalledTimes(1);
    await provider.handleMessage({ type: 'saveAuthorAliases', target: 'settings', aliases: { A: ['a'] } });
    expect(saveAuthorAliases).toHaveBeenCalledWith('/ws', 'settings', { A: ['a'] }, callbacks.onRescanRequested);
  });

  it('reveals a requested tab, also when the webview is not ready yet', async () => {
    provider.revealTab('health');
    provider.resolveWebviewView(view, {} as any, {} as any);
    await provider.handleMessage({ type: 'ready' });
    expect(posted()).toContainEqual({ type: 'tab:set', payload: 'health' });

    view.webview.postMessage.mockClear();
    provider.revealTab('coupling');
    expect(posted()).toEqual([{ type: 'tab:set', payload: 'coupling' }]);
    expect(view.show).toHaveBeenCalledWith(true);

    view.webview.postMessage.mockClear();
    provider.revealTab();
    expect(posted()).toEqual([]);
  });

  it('recognises tab names', () => {
    expect(isSelectionTab('health')).toBe(true);
    expect(isSelectionTab('hotspots')).toBe(false);
    expect(isSelectionTab(undefined)).toBe(false);
  });
});
