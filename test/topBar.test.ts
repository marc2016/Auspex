import { describe, it, expect } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { TopBar } from '../webview/src/components/TopBar';

const noop = () => {};

function render(language: 'de' | 'en', chartType: 'treemap' | 'systemMap' | 'couplingGraph'): string {
  return renderToStaticMarkup(
    createElement(TopBar, {
      chartType,
      onChartTypeChange: noop,
      viewMode: 'files',
      onViewModeChange: noop,
      sizeMetric: 'loc',
      onSizeMetricChange: noop,
      colorMetric: 'health',
      onColorMetricChange: noop,
      timeframe: 'all',
      onTimeframeChange: noop,
      maxItems: 100,
      onMaxItemsChange: noop,
      minCouplingThreshold: 0.3,
      onMinCouplingThresholdChange: noop,
      sourceCodeOnly: false,
      onSourceCodeOnlyChange: noop,
      onRescan: noop,
      totalLoc: 1000,
      totalFiles: 10,
      language,
    })
  );
}

describe('TopBar', () => {
  for (const language of ['de', 'en'] as const) {
    for (const chartType of ['treemap', 'systemMap', 'couplingGraph'] as const) {
      it(`renders the ${chartType} controls in ${language}`, () => {
        expect(render(language, chartType)).not.toContain('undefined');
      });
    }

    it(`labels every coupling threshold in ${language}`, () => {
      const html = render(language, 'couplingGraph');
      for (const label of ['≥ 20%', '≥ 30%', '≥ 50%', '≥ 70%']) {
        expect(html).toContain(label);
      }
    });
  }

  it('shows the logo next to the name', () => {
    expect(render('en', 'treemap')).toMatch(/class="auspex-logo"[^>]*><svg[^]*<\/svg>\s*<\/span><span class="topbar-title">Auspex/);
  });
});
