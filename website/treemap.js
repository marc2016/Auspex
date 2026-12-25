// Draws the treemap in the page header from the measured files in data.js.
(() => {
  const GAP = 3;
  const map = document.getElementById('map');
  const readout = document.getElementById('readout');
  const modes = document.getElementById('modes');

  const files = window.AUSPEX_FILES.map(([path, loc, commits, health, churn]) => {
    const unhealth = (11 - health) / 10;
    return {
      path, loc, commits, health,
      name: path.split('/').pop(),
      // `hot` ranks files the way the hotspot list of the extension does.
      raw: { health: unhealth, churn, hot: churn * 0.5 + unhealth * 0.3 + Math.min(loc, 1000) / 1000 * 0.2 },
    };
  });
  const commitText = ({ commits }) => `${commits} ${commits === 1 ? 'commit' : 'commits'}`;
  const range = (mode) => {
    const values = files.map((f) => f.raw[mode]);
    return [Math.min(...values), Math.max(...values)];
  };

  const STOPS = [[0, [227, 243, 250]], [0.3, [181, 222, 240]], [0.45, [250, 238, 190]], [0.65, [255, 197, 61]], [1, [244, 81, 44]]];
  function color(t) {
    const i = Math.max(1, STOPS.findIndex(([at]) => t <= at));
    const [a, from] = STOPS[i - 1];
    const [b, to] = STOPS[i];
    const k = (t - a) / (b - a);
    return `rgb(${from.map((c, j) => Math.round(c + (to[j] - c) * k)).join()})`;
  }

  /** Squarified layout: fills rows along the shorter side while the boxes get more square. */
  function layout(items, x, y, w, h) {
    const boxes = [];
    let rest = items.reduce((sum, f) => sum + f.loc, 0);
    let start = 0;
    while (start < items.length) {
      const side = Math.min(w, h);
      const scale = (w * h) / rest;
      const worst = (sum, max, min) => Math.max((side ** 2 * max * scale) / (sum * scale) ** 2, (sum * scale) ** 2 / (side ** 2 * min * scale));
      let end = start + 1;
      let sum = items[start].loc;
      while (end < items.length) {
        const next = sum + items[end].loc;
        if (worst(next, items[start].loc, items[end].loc) > worst(sum, items[start].loc, items[end - 1].loc)) break;
        sum = next;
        end++;
      }
      const depth = (sum * scale) / side;
      let offset = 0;
      for (let i = start; i < end; i++) {
        const length = (items[i].loc / sum) * side;
        boxes.push(w >= h ? [x, y + offset, depth, length] : [x + offset, y, length, depth]);
        offset += length;
      }
      if (w >= h) { x += depth; w -= depth; } else { y += depth; h -= depth; }
      rest -= sum;
      start = end;
    }
    return boxes;
  }

  const tiles = files.map((file) => {
    const el = document.createElement('div');
    const name = document.createElement('b');
    name.textContent = file.name;
    const detail = document.createElement('span');
    el.append(name, detail);
    const show = () => {
      readout.textContent = `${file.path}: ${file.loc} lines, ${commitText(file)}, Code Health ${file.health.toFixed(1)}`;
    };
    el.addEventListener('pointerenter', show);
    el.addEventListener('click', show);
    map.append(el);
    return { file, el, name, detail };
  });

  function paint() {
    const mode = modes.querySelector('input:checked').value;
    const [min, max] = range(mode);
    for (const { file, el, detail } of tiles) {
      el.style.backgroundColor = color((file.raw[mode] - min) / (max - min));
      detail.textContent = mode === 'health' ? `Health ${file.health.toFixed(1)}` : commitText(file);
    }
  }

  function place() {
    const width = map.clientWidth;
    const height = map.clientHeight;
    // Phones show fewer files, so that the boxes stay readable.
    const count = width < 500 ? 24 : files.length;
    const boxes = layout(files.slice(0, count), 0, 0, width + GAP, height + GAP);
    tiles.forEach(({ el, name, detail }, i) => {
      el.hidden = i >= count;
      if (el.hidden) return;
      const [x, y, w, h] = boxes[i];
      Object.assign(el.style, { left: `${x}px`, top: `${y}px`, width: `${w - GAP}px`, height: `${h - GAP}px` });
      name.hidden = w < 64 || h < 34;
      detail.hidden = w < 100 || h < 56;
    });
  }

  modes.addEventListener('change', paint);
  new ResizeObserver(place).observe(map);
  paint();
  place();
})();
