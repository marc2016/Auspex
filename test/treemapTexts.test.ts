import { describe, it, expect, vi, afterEach } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import type { TreeNode } from '../src/analyzer/types';
import { TreemapViewer, renderTooltipHtml } from '../webview/src/components/TreemapViewer';

function file(overrides: Partial<TreeNode> = {}): TreeNode {
  return {
    name: 'a.ts',
    path: 'src/a.ts',
    type: 'file',
    value: 100,
    loc: 100,
    commitCount: 10,
    churnScore: 0.5,
    fixCount: 1,
    featCount: 0,
    refactorCount: 0,
    linesAdded: 0,
    linesDeleted: 0,
    codeHealth: 7,
    ...overrides,
  };
}

const partner = (filePath: string) => ({ filePath, coChanges: 5, couplingDegree: 0.5, totalCommits: 10 });

describe('Treemap texts', () => {
  afterEach(() => vi.unstubAllGlobals());

  it.each([
    ['de', ['Ungesund (&lt;6)', 'Problematisch (6-8.9)', 'Gesund (9-10)']],
    ['en', ['Unhealthy (&lt;6)', 'Problematic (6-8.9)', 'Healthy (9-10)']],
  ] as const)('names every Code Health range in the legend as it is colored (%s)', (language, names) => {
    // The treemap reads the VS Code theme from the body classes.
    vi.stubGlobal('document', { body: { classList: { contains: () => false } } });
    const html = renderToStaticMarkup(
      createElement(TreemapViewer, { tree: file(), colorMetric: 'health', language })
    );
    for (const name of names) expect(html).toContain(`<span>${name}</span>`);
  });

  it.each([
    ['de', '1 Partner)', '2 Partner)'],
    ['en', '1 Partner)', '2 Partners)'],
  ] as const)('shows the number of coupling partners in the tooltip (%s)', (language, one, two) => {
    const single = renderTooltipHtml(file({ temporalCoupling: [partner('b.ts')] }), false, language);
    const several = renderTooltipHtml(file({ temporalCoupling: [partner('b.ts'), partner('c.ts')] }), false, language);
    expect(single).toContain(one);
    expect(several).toContain(two);
    expect(several).not.toContain('undefined');
  });
});
