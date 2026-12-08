// Tiny pixel-art toolkit: a 5x7 bitmap font + helpers that turn cells into compact SVG paths.
// No dependencies — runs on plain Node 18+.

// Dark "deep ocean" theme with neon-pastel accents.
export const C = {
  // surfaces + lines
  panel: '#131B3D', panel2: '#0C1330', frame: '#6E7FE0', frameSoft: '#2C3878', shadow: '#04071A',
  line: '#070B1E', text: '#EAF2FF', textSoft: '#9DAAD9', textDim: '#5F6CA0', white: '#FFFFFF',
  // accents
  pink1: '#FFC6E0', pink2: '#FF9FCB', pink3: '#FF79B6', pink4: '#FF4F9E',
  cyan1: '#BDF5FF', cyan2: '#7DE6FF', cyan3: '#3CCBF4',
  aqua1: '#A8F3DD', aqua2: '#5FE0BE', aqua3: '#2DBE94',
  yel1: '#FFF0B5', yel2: '#FFD66B', yel3: '#FFB547',
  lav1: '#DAD3FF', lav2: '#B2A6FF', lav3: '#8B7CFF',
  // ocean
  sea1: '#17427F', sea2: '#12366B', sea3: '#0F2A57', sea4: '#0B1F45',
  sand1: '#232661', sand2: '#363B86', sand3: '#4B51A6',
};

const FONT = {
  A: '.###.|#...#|#...#|#####|#...#|#...#|#...#', B: '####.|#...#|#...#|####.|#...#|#...#|####.',
  C: '.###.|#...#|#....|#....|#....|#...#|.###.', D: '####.|#...#|#...#|#...#|#...#|#...#|####.',
  E: '#####|#....|#....|####.|#....|#....|#####', F: '#####|#....|#....|####.|#....|#....|#....',
  G: '.###.|#...#|#....|#.###|#...#|#...#|.####', H: '#...#|#...#|#...#|#####|#...#|#...#|#...#',
  I: '###|.#.|.#.|.#.|.#.|.#.|###', J: '..###|...#.|...#.|...#.|...#.|#..#.|.##..',
  K: '#...#|#..#.|#.#..|##...|#.#..|#..#.|#...#', L: '#....|#....|#....|#....|#....|#....|#####',
  M: '#...#|##.##|#.#.#|#.#.#|#...#|#...#|#...#', N: '#...#|#...#|##..#|#.#.#|#..##|#...#|#...#',
  O: '.###.|#...#|#...#|#...#|#...#|#...#|.###.', P: '####.|#...#|#...#|####.|#....|#....|#....',
  Q: '.###.|#...#|#...#|#...#|#.#.#|#..#.|.##.#', R: '####.|#...#|#...#|####.|#.#..|#..#.|#...#',
  S: '.####|#....|#....|.###.|....#|....#|####.', T: '#####|..#..|..#..|..#..|..#..|..#..|..#..',
  U: '#...#|#...#|#...#|#...#|#...#|#...#|.###.', V: '#...#|#...#|#...#|#...#|#...#|.#.#.|..#..',
  W: '#...#|#...#|#...#|#.#.#|#.#.#|#.#.#|.#.#.', X: '#...#|#...#|.#.#.|..#..|.#.#.|#...#|#...#',
  Y: '#...#|#...#|.#.#.|..#..|..#..|..#..|..#..', Z: '#####|....#|...#.|..#..|.#...|#....|#####',
  0: '.###.|#...#|#..##|#.#.#|##..#|#...#|.###.', 1: '..#..|.##..|..#..|..#..|..#..|..#..|.###.',
  2: '.###.|#...#|....#|...#.|..#..|.#...|#####', 3: '####.|....#|....#|.###.|....#|....#|####.',
  4: '...#.|..##.|.#.#.|#..#.|#####|...#.|...#.', 5: '#####|#....|####.|....#|....#|#...#|.###.',
  6: '.###.|#....|#....|####.|#...#|#...#|.###.', 7: '#####|....#|...#.|..#..|.#...|.#...|.#...',
  8: '.###.|#...#|#...#|.###.|#...#|#...#|.###.', 9: '.###.|#...#|#...#|.####|....#|....#|.###.',
  a: '.....|.....|.###.|....#|.####|#...#|.####', b: '#....|#....|#.##.|##..#|#...#|#...#|####.',
  c: '.....|.....|.###.|#....|#....|#...#|.###.', d: '....#|....#|.##.#|#..##|#...#|#...#|.####',
  e: '.....|.....|.###.|#...#|#####|#....|.###.', f: '..##|.#..|####|.#..|.#..|.#..|.#..',
  g: '.....|.....|.####|#...#|#...#|#...#|.####|....#|.###.', h: '#....|#....|#.##.|##..#|#...#|#...#|#...#',
  i: '#|.|#|#|#|#|#', j: '..#|...|..#|..#|..#|..#|..#|#.#|.#.',
  k: '#...|#...|#..#|#.#.|##..|#.#.|#..#', l: '#.|#.|#.|#.|#.|#.|.#',
  m: '.....|.....|##.#.|#.#.#|#.#.#|#.#.#|#.#.#', n: '.....|.....|#.##.|##..#|#...#|#...#|#...#',
  o: '.....|.....|.###.|#...#|#...#|#...#|.###.', p: '.....|.....|####.|#...#|#...#|#...#|####.|#....|#....',
  q: '.....|.....|.####|#...#|#...#|#...#|.####|....#|....#', r: '.....|.....|#.##.|##..#|#....|#....|#....',
  s: '.....|.....|.####|#....|.###.|....#|####.', t: '.#..|.#..|####|.#..|.#..|.#..|..##',
  u: '.....|.....|#...#|#...#|#...#|#..##|.##.#', v: '.....|.....|#...#|#...#|#...#|.#.#.|..#..',
  w: '.....|.....|#...#|#...#|#.#.#|#.#.#|.#.#.', x: '.....|.....|#...#|.#.#.|..#..|.#.#.|#...#',
  y: '.....|.....|#...#|#...#|#...#|#...#|.####|....#|.###.', z: '.....|.....|#####|...#.|..#..|.#...|#####',
  ' ': '...|...|...|...|...|...|...', '!': '#|#|#|#|#|.|#', '?': '.###.|#...#|....#|...#.|..#..|.....|..#..',
  '.': '.|.|.|.|.|.|#', ',': '..|..|..|..|..|..|.#|#.', ':': '.|.|#|.|.|#|.', ';': '..|..|.#|..|..|.#|#.',
  "'": '#|#|.|.|.|.|.', '"': '#.#|#.#|...|...|...|...|...', '-': '....|....|....|####|....|....|....',
  _: '.....|.....|.....|.....|.....|.....|#####', '+': '.....|..#..|..#..|#####|..#..|..#..|.....',
  '=': '....|....|####|....|####|....|....', '/': '....#|....#|...#.|..#..|.#...|#....|#....',
  '(': '..#|.#.|#..|#..|#..|.#.|..#', ')': '#..|.#.|..#|..#|..#|.#.|#..',
  '<': '....|...#|..#.|.#..|..#.|...#|....', '>': '....|#...|.#..|..#.|.#..|#...|....',
  '@': '.###.|#...#|#.###|#.#.#|#.###|#....|.####', '#': '.#.#.|.#.#.|#####|.#.#.|#####|.#.#.|.#.#.',
  '&': '.##..|#..#.|#.#..|.#...|#.#.#|#..#.|.##.#', '*': '.....|#.#.#|.###.|#####|.###.|#.#.#|.....',
  '~': '.....|.....|.#...|#.#.#|...#.|.....|.....', '%': '##..#|##..#|...#.|..#..|.#...|#..##|#..##',
  '[': '###|#..|#..|#..|#..|#..|###', ']': '###|..#|..#|..#|..#|..#|###',
  '{': '..##|.#..|.#..|#...|.#..|.#..|..##', '}': '##..|..#.|..#.|...#|..#.|..#.|##..',
  '|': '#|#|#|#|#|#|#', '^': '..#..|.#.#.|#...#|.....|.....|.....|.....',
  '♥': '.##.##.|#######|#######|.#####.|..###..|...#...|.......',
  '★': '...#...|..###..|#######|.#####.|..###..|.##.##.|##...##',
  '▶': '#...|##..|###.|####|###.|##..|#...', '·': '.|.|.|#|.|.|.', '°': '.#.|#.#|.#.|...|...|...|...',
  // emoji-style glyphs: letters other than '#' are colours from GLYPH_PAL
  '🦈': '......D......|.....DG....DD|..GGGGGGG.GD.|.GEGGGGGGGG..|GGGGGGGGGGG..|.WWWWWGGG.GD.|....GD.....DD',
};

// Colours of the emoji-style glyphs, kept whatever colour the text around them is.
const GLYPH_PAL = {
  '🦈': { D: '#56648C', G: '#7F8EB3', W: '#EEF3FF', E: C.line }, // mini Sucipto, same colours as shark.mjs
};

const glyphCache = new Map();
function glyph(ch) {
  if (!glyphCache.has(ch)) {
    const src = FONT[ch] ?? FONT[ch.toUpperCase()] ?? FONT['?'];
    const rows = src.split('|');
    glyphCache.set(ch, { w: rows[0].length, rows });
  }
  return glyphCache.get(ch);
}

export const r = (n) => +n.toFixed(2);
export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Lay text out on a cell grid. Returns {w, h, cells:[{x,y,ch,i,v}], advances:[x of each char]} */
export function layoutText(str, spacing = 1) {
  const cells = [];
  const advances = [];
  let cx = 0;
  [...String(str)].forEach((ch, i) => {
    const g = glyph(ch);
    advances.push(cx);
    g.rows.forEach((row, y) => [...row].forEach((v, x) => { if (v !== '.') cells.push({ x: cx + x, y, ch, i, v }); }));
    cx += g.w + spacing;
  });
  advances.push(cx);
  return { w: Math.max(0, cx - spacing), h: 7, cells, advances };
}

export const textWidth = (str, spacing = 1) => layoutText(str, spacing).w;

/** Merge cells into horizontal runs → one compact path `d`. */
export function cellsPath(cells, s, ox = 0, oy = 0) {
  const rows = new Map();
  for (const c of cells) {
    if (!rows.has(c.y)) rows.set(c.y, new Set());
    rows.get(c.y).add(c.x);
  }
  let d = '';
  for (const [y, set] of rows) {
    const xs = [...set].sort((a, b) => a - b);
    let start = xs[0];
    let prev = xs[0];
    const flush = () => {
      const w = (prev - start + 1) * s;
      d += `M${r(ox + start * s)} ${r(oy + y * s)}h${r(w)}v${r(s)}h${r(-w)}z`;
    };
    for (let k = 1; k < xs.length; k++) {
      if (xs[k] === prev + 1) prev = xs[k];
      else { flush(); start = prev = xs[k]; }
    }
    if (xs.length) flush();
  }
  return d;
}

/** Ring of cells around a shape (8-neighbourhood by default). */
export function outlineCells(cells, diagonal = true) {
  const key = (x, y) => `${x},${y}`;
  const has = new Set(cells.map((c) => key(c.x, c.y)));
  const out = new Map();
  for (const c of cells) {
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!diagonal && dx && dy) continue;
      const k = key(c.x + dx, c.y + dy);
      if (!has.has(k) && !out.has(k)) out.set(k, { x: c.x + dx, y: c.y + dy });
    }
  }
  return [...out.values()];
}

export const shift = (cells, dx, dy) => cells.map((c) => ({ ...c, x: c.x + dx, y: c.y + dy }));

/** Simple pixel text as a single path. `colorFor(ch)` lets single glyphs (♥, ★) get their own colour; 🦈 always keeps its own. */
export function pixelText(str, { x = 0, y = 0, s = 4, color = C.text, colorFor, attrs = '', spacing = 1 } = {}) {
  const { cells } = layoutText(str, spacing);
  const groups = new Map();
  for (const c of cells) {
    const col = GLYPH_PAL[c.ch]?.[c.v] ?? ((colorFor && colorFor(c.ch)) || color);
    if (!groups.has(col)) groups.set(col, []);
    groups.get(col).push(c);
  }
  return [...groups].map(([col, cs]) => `<path fill="${col}" ${attrs} d="${cellsPath(cs, s, x, y)}"/>`).join('');
}

/** Paint a char-map sprite. `pal` maps chars to colours; '.' (or any unmapped char) is transparent. */
export function sprite(rows, pal, { x = 0, y = 0, s = 4, attrs = '' } = {}) {
  const groups = new Map();
  rows.forEach((row, yy) => [...row].forEach((ch, xx) => {
    if (!pal[ch]) return;
    if (!groups.has(ch)) groups.set(ch, []);
    groups.get(ch).push({ x: xx, y: yy });
  }));
  return [...groups].map(([ch, cs]) => `<path fill="${pal[ch]}" ${attrs} d="${cellsPath(cs, s, x, y)}"/>`).join('');
}

/** Rect (in cells) with staircase corners of radius `rad`, as path `d`. */
export function steppedRect(x, y, w, h, s, rad = 2) {
  const corner = [];
  for (let i = 0; i < rad; i++) corner.push([i, rad - i], [i + 1, rad - i], [i + 1, rad - i - 1]);
  if (!rad) corner.push([0, 0]);
  const tl = corner;
  const tr = [...corner].reverse().map(([a, b]) => [w - a, b]);
  const br = corner.map(([a, b]) => [w - a, h - b]);
  const bl = [...corner].reverse().map(([a, b]) => [a, h - b]);
  const pts = [...tl, ...tr, ...br, ...bl].filter((p, i, arr) => i === 0 || p[0] !== arr[i - 1][0] || p[1] !== arr[i - 1][1]);
  return 'M' + pts.map(([a, b]) => `${r(x + a * s)} ${r(y + b * s)}`).join('L') + 'Z';
}

/** Pixel window: drop shadow + dark border + fill. Sizes in cells of size s, origin in px. */
export function panel(x, y, w, h, s, { fill = C.panel, border = C.frame, shadow = C.shadow, rad = 2 } = {}) {
  return `<path fill="${shadow}" d="${steppedRect(x + s, y + s, w, h, s, rad)}"/>`
    + `<path fill="${border}" d="${steppedRect(x, y, w, h, s, rad)}"/>`
    + `<path fill="${fill}" d="${steppedRect(x + s, y + s, w - 2, h - 2, s, Math.max(0, rad - 1))}"/>`;
}

/** Wrap a body into a standalone, GitHub-safe SVG document (no scripts, no external assets). */
export function svgDoc({ w, h, title, desc = '', style = '', defs = '', body }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-labelledby="title desc" shape-rendering="crispEdges">
<title id="title">${esc(title)}</title>
<desc id="desc">${esc(desc)}</desc>
<style>
${style}
@media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
</style>
${defs ? `<defs>${defs}</defs>\n` : ''}${body}
</svg>
`;
}
