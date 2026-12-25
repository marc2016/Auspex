import React from 'react';
import { describe, it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { KnowledgePanel } from '../webview/src/components/KnowledgePanel';
import { CouplingPanel } from '../webview/src/components/CouplingPanel';
import { TreemapDetailsPanel } from '../webview/src/components/TreemapDetailsPanel';
import { FileHeader } from '../webview/src/components/FileHeader';
import { App } from '../webview/src/App';
import { SelectionView, tabBadge } from '../webview/src/components/SelectionView';
import type { TreeNode, AnalysisSnapshot } from '../src/analyzer/types';
import { makeSnapshot, treeNode } from './fixtures';

const mockFileNode = treeNode({
  name: 'auth.ts',
  path: 'src/auth.ts',
  type: 'file',
  value: 120,
  loc: 120,
  commitCount: 5,
  churnScore: 0.4,
  fixCount: 1,
  featCount: 2,
  refactorCount: 1,
  linesAdded: 80,
  linesDeleted: 20,
  defectRatio: 0.2,
  contributors: [{ name: 'Alice', commits: 5, linesAdded: 80, linesDeleted: 20, percentage: 100 }],
  temporalCoupling: [{ filePath: 'src/user.ts', coChanges: 4, couplingDegree: 0.8, totalCommits: 5 }],
  primaryAuthor: 'Alice',
  primaryAuthorPercentage: 100,
  codeHealth: 8.5,
  biomarkers: [{ type: 'brain_method', severity: 'medium', details: 'High cyclomatic complexity', functionName: 'login' }],
});

const mockSnapshot = makeSnapshot({
  workspacePath: '/workspace',
  totalLoc: 5000,
  totalFiles: 25,
  tree: {
    name: 'root',
    path: '',
    type: 'folder',
    value: 5000,
    loc: 5000,
    commitCount: 150,
    churnScore: 0.5,
    fixCount: 10,
    featCount: 20,
    refactorCount: 5,
    linesAdded: 3000,
    linesDeleted: 1000,
    codeHealth: 8.8,
  },
  projectCouplings: [
    { fileA: 'src/a.ts', fileB: 'src/b.ts', coChanges: 10, degreeA: 0.8, degreeB: 0.8, symmetricDegree: 0.8 },
  ],
  knowledgeSummary: {
    truckFactor: 1,
    monopolyFileCount: 10,
    monopolyPercentage: 40,
    totalAuthors: 3,
    topAuthors: [
      { name: 'Alice', totalCommits: 80, linesAdded: 2000, linesDeleted: 500, fileCount: 15, percentageOfCodebase: 60, monopolyFileCount: 8 },
    ],
    highestRiskFiles: [
      { filePath: 'src/core.ts', name: 'core.ts', primaryAuthor: 'Alice', ownershipPercentage: 90, loc: 500, commitCount: 30, churnScore: 0.8, riskLevel: 'high' },
    ],
  },
});

const noop = () => {};

describe('Panels Render Testing', () => {
  it('renders KnowledgePanel in File Mode and Project Mode without error', () => {
    expect(() => renderToStaticMarkup(React.createElement(KnowledgePanel, { node: mockFileNode, snapshot: mockSnapshot, language: 'de' }))).not.toThrow();
    expect(() => renderToStaticMarkup(React.createElement(KnowledgePanel, { node: mockFileNode, snapshot: mockSnapshot, language: 'en' }))).not.toThrow();
    expect(() => renderToStaticMarkup(React.createElement(KnowledgePanel, { node: null, snapshot: mockSnapshot, language: 'de' }))).not.toThrow();
    expect(() => renderToStaticMarkup(React.createElement(KnowledgePanel, { node: null, snapshot: null, language: 'de' }))).not.toThrow();
  });

  it('renders CouplingPanel in File Mode and Project Mode without error', () => {
    expect(() => renderToStaticMarkup(React.createElement(CouplingPanel, { node: mockFileNode, snapshot: mockSnapshot, language: 'de' }))).not.toThrow();
    expect(() => renderToStaticMarkup(React.createElement(CouplingPanel, { node: mockFileNode, snapshot: mockSnapshot, language: 'en' }))).not.toThrow();
    expect(() => renderToStaticMarkup(React.createElement(CouplingPanel, { node: null, snapshot: mockSnapshot, language: 'de' }))).not.toThrow();
    expect(() => renderToStaticMarkup(React.createElement(CouplingPanel, { node: null, snapshot: null, language: 'de' }))).not.toThrow();
  });

  it('renders TreemapDetailsPanel in Details, Health, and All modes without error', () => {
    expect(() => renderToStaticMarkup(React.createElement(TreemapDetailsPanel, { node: mockFileNode, language: 'de', mode: 'details', onClose: noop, onOpenFile: noop }))).not.toThrow();
    expect(() => renderToStaticMarkup(React.createElement(TreemapDetailsPanel, { node: mockFileNode, language: 'en', mode: 'details', onClose: noop, onOpenFile: noop }))).not.toThrow();
    expect(() => renderToStaticMarkup(React.createElement(TreemapDetailsPanel, { node: mockFileNode, language: 'de', mode: 'health', onClose: noop, onOpenFile: noop }))).not.toThrow();
    expect(() => renderToStaticMarkup(React.createElement(TreemapDetailsPanel, { node: mockFileNode, language: 'en', mode: 'health', onClose: noop, onOpenFile: noop }))).not.toThrow();
    expect(() => renderToStaticMarkup(React.createElement(TreemapDetailsPanel, { node: mockFileNode, language: 'de', mode: 'all', onClose: noop, onOpenFile: noop }))).not.toThrow();
    expect(() => renderToStaticMarkup(React.createElement(TreemapDetailsPanel, { node: mockFileNode, language: 'en', mode: 'all', onClose: noop, onOpenFile: noop }))).not.toThrow();
  });

  const selectionProps = {
    language: 'en' as const,
    onOpenFile: () => {},
    onOpenCommitDiff: () => {},
    onOpenExternal: () => {},
    onOpenCallDiagram: () => {},
    onSelectNode: () => {},
    onClearSelection: () => {},
    onShowInTreemap: () => {},
    onSaveAuthorAliases: () => {},
  };
  const count = (html: string, needle: string) => html.split(needle).length - 1;

  it('renders the App in selection mode with four tabs and no element header', () => {
    (globalThis as any).window = { __AUSPEX_VIEW__: 'selection', location: { search: '' } };
    const html = renderToStaticMarkup(React.createElement(App));
    delete (globalThis as any).window;
    expect(count(html, 'role="tab"')).toBe(4);
    expect(count(html, 'class="empty-hint"')).toBe(1);
  });

  it('shows the selected element once on every tab of the Selection view', () => {
    for (const tab of ['details', 'health', 'coupling', 'knowledge'] as const) {
      const html = renderToStaticMarkup(
        React.createElement(SelectionView, { ...selectionProps, node: mockFileNode, snapshot: mockSnapshot, initialTab: tab })
      );
      expect(count(html, 'title="auth.ts (src/auth.ts)"'), tab).toBe(1);
      expect(count(html, 'aria-selected="true"'), tab).toBe(1);
    }
  });

  it('leaves Code Health to its own tab', () => {
    const render = (tab: 'details' | 'health') =>
      renderToStaticMarkup(
        React.createElement(SelectionView, { ...selectionProps, node: mockFileNode, snapshot: mockSnapshot, initialTab: tab })
      );
    expect(render('health')).toContain('High cyclomatic complexity');
    expect(render('details')).not.toContain('High cyclomatic complexity');
  });

  it('shows workspace-wide content or one hint without a selection', () => {
    const render = (tab: 'details' | 'health' | 'coupling' | 'knowledge') =>
      renderToStaticMarkup(
        React.createElement(SelectionView, { ...selectionProps, node: null, snapshot: mockSnapshot, initialTab: tab })
      );
    for (const tab of ['details', 'health'] as const) {
      const html = render(tab);
      expect(count(html, 'class="empty-hint"'), tab).toBe(1);
      expect(html).not.toContain('Workspace Code Health');
    }
    expect(render('coupling')).not.toContain('class="empty-hint"');
    expect(render('knowledge')).not.toContain('class="empty-hint"');
    expect(render('coupling')).not.toContain('title="auth.ts');
  });

  it('puts the key figure of each aspect on its tab', () => {
    expect(tabBadge('health', mockFileNode, mockSnapshot)?.text).toBe('8.5');
    expect(tabBadge('coupling', mockFileNode, mockSnapshot)?.text).toBe('1');
    expect(tabBadge('knowledge', mockFileNode, mockSnapshot)?.text).toBe('100%');
    expect(tabBadge('details', mockFileNode, mockSnapshot)).toBeNull();
    expect(tabBadge('knowledge', null, mockSnapshot)).toBeNull();
  });

  it('keeps the element header in the panels unless told to hide it', () => {
    const withHeader = renderToStaticMarkup(React.createElement(CouplingPanel, { node: mockFileNode, snapshot: mockSnapshot, language: 'en' }));
    const without = renderToStaticMarkup(React.createElement(CouplingPanel, { node: mockFileNode, snapshot: mockSnapshot, language: 'en', hideHeader: true }));
    expect(count(withHeader, 'title="auth.ts (src/auth.ts)"')).toBe(1);
    expect(count(without, 'title="auth.ts (src/auth.ts)"')).toBe(0);
  });

  it('renders reusable FileHeader component in all variants without error', () => {
    // Normal file
    const html1 = renderToStaticMarkup(React.createElement(FileHeader, {
      node: mockFileNode,
      language: 'de',
      onOpenFile: () => {},
      onClearSelection: () => {},
    }));
    expect(html1).toContain('auth.ts');
    expect(html1).toContain('src/auth.ts');

    // With custom subtitle
    const html2 = renderToStaticMarkup(React.createElement(FileHeader, {
      node: mockFileNode,
      language: 'en',
      subtitle: 'Custom Subtitle 120 LOC',
      onOpenFile: () => {},
      onClearSelection: () => {},
    }));
    expect(html2).toContain('Custom Subtitle 120 LOC');

    // Null node
    const html3 = renderToStaticMarkup(React.createElement(FileHeader, {
      node: null,
      language: 'de',
    }));
    expect(html3).toBe('');
  });
});
