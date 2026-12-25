import React, { useEffect, useState } from 'react';
import { FileHeader } from './FileHeader';
import { EmptyHint } from './EmptyHint';
import { TreemapDetailsPanel } from './TreemapDetailsPanel';
import { CouplingPanel } from './CouplingPanel';
import { KnowledgePanel } from './KnowledgePanel';
import { WEBVIEW_STRINGS, type Language } from '../i18n';
import type { AnalysisSnapshot, TreeNode } from '../../../src/analyzer/types';

export type SelectionTab = 'details' | 'health' | 'coupling' | 'knowledge';
export const SELECTION_TABS: SelectionTab[] = ['details', 'health', 'coupling', 'knowledge'];

export function isSelectionTab(value: unknown): value is SelectionTab {
  return typeof value === 'string' && (SELECTION_TABS as string[]).includes(value);
}

interface TabBadge {
  text: string;
  color?: string;
}

/** Key figure shown next to a tab label: the selection's value, or the workspace's without a selection. */
export function tabBadge(tab: SelectionTab, node: TreeNode | null, snapshot: AnalysisSnapshot | null): TabBadge | null {
  if (tab === 'health') {
    const score = node ? node.codeHealth : snapshot?.tree?.codeHealth;
    if (typeof score !== 'number') return null;
    return { text: score.toFixed(1), color: score >= 9 ? '#10b981' : score >= 6 ? '#f59e0b' : '#ef4444' };
  }
  if (tab === 'coupling') {
    const count = node ? node.temporalCoupling?.length ?? 0 : snapshot?.projectCouplings?.length ?? 0;
    return count > 0 ? { text: String(count) } : null;
  }
  if (tab === 'knowledge') {
    const share = node?.primaryAuthorPercentage;
    return typeof share === 'number' ? { text: `${Math.round(share)}%` } : null;
  }
  return null;
}

interface Props {
  node: TreeNode | null;
  snapshot: AnalysisSnapshot | null;
  language: Language;
  initialTab?: SelectionTab;
  onTabChange?: (tab: SelectionTab) => void;
  onOpenFile: (filePath: string, startLine?: number, endLine?: number) => void;
  onOpenCommitDiff: (commitHash: string, filePath?: string, baseCommitHash?: string) => void;
  onOpenExternal: (url: string) => void;
  onOpenCallDiagram: (scopePath: string) => void;
  onSelectNode: (nodePath: string) => void;
  onClearSelection: () => void;
  onShowInTreemap: () => void;
  onSaveAuthorAliases: (target: 'settings' | 'mailmap', aliases: Record<string, string[]>) => void;
}

/**
 * Sidebar view "Selection": the selected element once at the top, then one tab per aspect.
 * Without a selection the tabs show their workspace-wide content.
 */
export const SelectionView: React.FC<Props> = ({
  node,
  snapshot,
  language,
  initialTab = 'details',
  onTabChange,
  onOpenFile,
  onOpenCommitDiff,
  onOpenExternal,
  onOpenCallDiagram,
  onSelectNode,
  onClearSelection,
  onShowInTreemap,
  onSaveAuthorAliases,
}) => {
  const t = WEBVIEW_STRINGS[language];
  const [tab, setTab] = useState<SelectionTab>(initialTab);

  // The extension host can ask for a tab (e.g. the Code Health CodeLens asks for "health").
  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      const msg = event.data;
      if (msg?.type === 'tab:set' && isSelectionTab(msg.payload)) {
        setTab(msg.payload);
        onTabChange?.(msg.payload);
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [onTabChange]);

  const selectTab = (next: SelectionTab) => {
    setTab(next);
    onTabChange?.(next);
  };

  const targetFilePath = node?.path ? (node.path.split('#')[0] || '').replace(/^\//, '') : '';

  const renderContent = () => {
    if (tab === 'coupling') {
      return (
        <CouplingPanel
          node={node}
          snapshot={snapshot}
          language={language}
          onOpenFile={onOpenFile}
          onSelectNode={onSelectNode}
          onClearSelection={onClearSelection}
          onShowInGraph={onShowInTreemap}
          hideHeader
        />
      );
    }
    if (tab === 'knowledge') {
      return (
        <KnowledgePanel
          node={node}
          snapshot={snapshot}
          language={language}
          onOpenFile={onOpenFile}
          onSelectNode={onSelectNode}
          onClearSelection={onClearSelection}
          onShowInTreemap={onShowInTreemap}
          onSaveAuthorAliases={onSaveAuthorAliases}
          hideHeader
        />
      );
    }
    if (!node) {
      return <EmptyHint text={tab === 'health' ? t.codeHealth.noNodeSelectedHealthDesc : t.noNodeSelectedDesc} />;
    }
    return (
      <TreemapDetailsPanel
        key={tab}
        node={node}
        totalLoc={snapshot?.totalLoc ?? snapshot?.tree?.loc}
        onClose={onClearSelection}
        onOpenFile={onOpenFile}
        onOpenCommitDiff={onOpenCommitDiff}
        onOpenExternal={onOpenExternal}
        onOpenCallDiagram={onOpenCallDiagram}
        language={language}
        isSidebarView
        initialTab={tab === 'health' ? 'health' : 'details'}
        mode={tab === 'health' ? 'health' : 'details'}
        hideHeader
        detailsWithoutHealth
      />
    );
  };

  return (
    <div
      className="selection-view"
      style={{ display: 'flex', flexDirection: 'column', height: '100%', width: '100%', backgroundColor: 'var(--bg-secondary)' }}
    >
      {node && (
        <FileHeader
          node={node}
          filePath={targetFilePath}
          onOpenFile={onOpenFile}
          onClearSelection={onClearSelection}
          language={language}
          style={{ padding: '8px 10px 4px 10px', flexShrink: 0 }}
        />
      )}
      <div
        role="tablist"
        className="selection-tabs"
        style={{ display: 'flex', gap: 14, padding: '0 10px', borderBottom: '1px solid var(--border-color)', flexShrink: 0 }}
      >
        {SELECTION_TABS.map((name) => {
          const active = name === tab;
          const badge = tabBadge(name, node, snapshot);
          return (
            <button
              key={name}
              role="tab"
              aria-selected={active}
              className={active ? 'selection-tab active' : 'selection-tab'}
              onClick={() => selectTab(name)}
              style={{
                background: 'none',
                border: 'none',
                borderBottom: active ? '2px solid var(--vscode-focusBorder, var(--accent-color))' : '2px solid transparent',
                padding: '6px 0 5px 0',
                cursor: 'pointer',
                fontSize: 12,
                fontFamily: 'inherit',
                fontWeight: active ? 600 : 400,
                color: active ? 'var(--text-primary)' : 'var(--text-secondary)',
                display: 'inline-flex',
                alignItems: 'baseline',
                gap: 5,
                whiteSpace: 'nowrap',
              }}
            >
              {t.selectionTabs[name]}
              {badge && (
                <span className="selection-tab-badge" style={{ fontSize: 10, fontWeight: 600, color: badge.color ?? 'var(--text-secondary)' }}>
                  {badge.text}
                </span>
              )}
            </button>
          );
        })}
      </div>
      <div role="tabpanel" style={{ flex: 1, minHeight: 0, overflow: 'hidden' }}>
        {renderContent()}
      </div>
    </div>
  );
};
