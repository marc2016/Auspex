import { describe, it, expect } from 'vitest';
import { churnLevel, renderFiguresHtml, renderHotspotListHtml } from '../src/providers/workspaceHtml';
import { selectionDescription, workspaceDescription } from '../src/providers/viewDescriptions';

const t = {
  codeHealth: 'Code Health',
  healthy: 'Healthy',
  problematic: 'Warning',
  unhealthy: 'Critical',
  files: 'Files',
  commits: 'Commits',
  contributors: 'Contributors',
  hotspots: 'Hotspots',
  churn: 'Churn',
  changes: 'Changes',
  hotspotFile: 'File',
  noHotspots: 'No hotspots detected',
};

function snapshot(hotspots: any[] = []): any {
  return {
    totalFiles: 237,
    totalLoc: 43583,
    hotspots,
    tree: { name: 'root', path: '', type: 'folder', codeHealth: 6.6, commitCount: 552, contributors: [{}, {}] },
  };
}

describe('workspace HTML fragments', () => {
  it('uses the alarm level only from 50 % churn', () => {
    expect(churnLevel(0.07)).toBe('low');
    expect(churnLevel(0.2)).toBe('medium');
    expect(churnLevel(0.49)).toBe('medium');
    expect(churnLevel(0.5)).toBe('high');
  });

  it('renders the score and each total once', () => {
    const html = renderFiguresHtml(snapshot(), 'en', t);
    expect(html).toContain('6.6');
    expect(html).toContain('Warning');
    expect(html.match(/43,583/g)).toHaveLength(1);
    expect(html.match(/<b>237<\/b>Files/g)).toHaveLength(1);
    expect(html).toContain('<b>552</b>Commits');
    expect(html).toContain('<b>2</b>Contributors');
  });

  it('labels commits as changes in worktree scope and formats German numbers', () => {
    const html = renderFiguresHtml(snapshot(), 'de', t, 'worktree');
    expect(html).toContain('<b>552</b>Changes');
    expect(html).toContain('43.583');
  });

  it('renders one row per hotspot with rank, churn level and health', () => {
    const html = renderHotspotListHtml(
      snapshot([
        { filePath: 'src/extension.ts', name: 'extension.ts', loc: 884, commitCount: 18, churnScore: 0.64, codeHealth: 1 },
        { filePath: 'package.json', name: 'package.json', loc: 467, commitCount: 28, churnScore: 1 },
        { filePath: 'src/analyzer/scopeFilter.ts', name: 'scopeFilter.ts', loc: 817, commitCount: 2, churnScore: 0.07, codeHealth: 9.1 },
      ]),
      '/src/extension.ts',
      t
    );
    expect(html.match(/class="hotspot-row/g)).toHaveLength(3);
    expect(html).toMatch(/hotspot-row selected" data-path="src\/extension\.ts"/);
    expect(html).toContain('<span class="hotspot-rank">3</span>');
    expect(html).toContain('<span class="hotspot-dir">src/analyzer</span>');
    expect(html).toContain('>1.0</span>');
    expect(html).toContain('<span class="hotspot-health none">–</span>');
    const lowRow = html.slice(html.indexOf('scopeFilter.ts'));
    expect(lowRow).toContain('churn-low');
    expect(lowRow).not.toContain('churn-high');
  });

  it('escapes file names and states when there are no hotspots', () => {
    const html = renderHotspotListHtml(
      snapshot([{ filePath: 'a/<b>.ts', name: '<b>.ts', loc: 1, commitCount: 1, churnScore: 0.3 }]),
      undefined,
      t
    );
    expect(html).not.toContain('<b>.ts');
    expect(html).toContain('&lt;b&gt;.ts');
    expect(renderHotspotListHtml(snapshot(), undefined, t)).toContain('No hotspots detected');
  });
});

describe('view descriptions', () => {
  it('names the selection and its health', () => {
    expect(selectionDescription({ name: 'extension.ts', codeHealth: 1 })).toBe('extension.ts · 1.0');
    expect(selectionDescription({ name: 'package.json' })).toBe('package.json');
    expect(selectionDescription(null)).toBeUndefined();
  });

  it('states the workspace totals', () => {
    expect(workspaceDescription(snapshot(), 'de', 'Dateien')).toBe('43.583 LOC · 237 Dateien');
    expect(workspaceDescription(null, 'en', 'Files')).toBeUndefined();
  });
});
