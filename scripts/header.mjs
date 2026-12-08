// Animated banner: night-time ocean, light rays, bubbles, fish, wavy candy title, typing subtitle, Sucipto the shark.
import { C, layoutText, cellsPath, outlineCells, shift, pixelText, sprite, steppedRect, svgDoc } from './pixel.mjs';
import { BUBBLE, BUBBLE_SM, SPARK, FISH, WEED_A, WEED_B, CORAL, STAR, DECO_PAL } from './sprites.mjs';
import { shark, sharkStyle, caption } from './shark.mjs';

const W = 1000;
const H = 300;
const u = 5;
const COLS = W / u;
const ROWS = H / u;
export const CANDY = [[C.pink1, C.pink3], [C.cyan1, C.cyan2], [C.aqua1, C.aqua2], [C.yel1, C.yel2], [C.lav1, C.lav2]];
const SHARK = { x: 728, y: 70, s: 5 };

function sea() {
  const bands = [C.sea1, C.sea2, C.sea3, C.sea4];
  const cuts = [0, 14, 28, 42, ROWS];
  let defs = '';
  let body = '';
  bands.forEach((col, i) => {
    body += `<rect y="${cuts[i] * u}" width="${W}" height="${(cuts[i + 1] - cuts[i]) * u}" fill="${col}"/>`;
    if (i === bands.length - 1) return;
    const next = bands[i + 1];
    defs += `<pattern id="dither${i}" width="${2 * u}" height="${2 * u}" patternUnits="userSpaceOnUse">`
      + `<rect width="${2 * u}" height="${2 * u}" fill="${col}"/><rect width="${u}" height="${u}" fill="${next}"/>`
      + `<rect x="${u}" y="${u}" width="${u}" height="${u}" fill="${next}"/></pattern>`;
    body += `<rect y="${(cuts[i + 1] - 2) * u}" width="${W}" height="${2 * u}" fill="url(#dither${i})"/>`;
  });
  return { defs, body };
}

/** Slanted light rays from the surface, built from cells so they stay pixel-crisp. */
function rays() {
  return [[18, 12], [62, 8], [104, 14], [150, 9]].map(([x0, w], i) => {
    const cells = [];
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < w; x++) cells.push({ x: x0 + Math.floor(y * 0.6) + x, y });
    return `<path class="ray y${i}" fill="${C.cyan1}" opacity=".06" d="${cellsPath(cells, u)}"/>`;
  }).join('');
}

function surface() {
  const cells = [];
  for (let c = -8; c < COLS + 8; c++) cells.push({ x: c, y: c % 8 < 4 ? 2 : 3 });
  return `<g class="wave"><path fill="${C.cyan2}" opacity=".35" d="${cellsPath(cells, u)}"/></g>`;
}

function bubbles() {
  const list = [[40, 9, 0], [112, 12, 1], [300, 10, 0], [470, 8, 1], [560, 11, 0], [640, 13, 1], [692, 9, 0], [975, 10, 1]];
  let css = '';
  const body = list.map(([x, dur, big], i) => {
    css += `.bub${i} { animation: bub ${dur}s steps(${dur * 6}, end) infinite -${((i * 2.3) % dur).toFixed(1)}s; }\n`;
    // opacity="0": hidden unless animated (reduced motion, or apps that show SVGs without CSS animation)
    return `<g class="bub bub${i}" opacity="0">${sprite(big ? BUBBLE : BUBBLE_SM, DECO_PAL, { x, y: 262, s: big ? 3 : 4 })}</g>`;
  }).join('');
  css += '@keyframes bub { 0% { transform: translateY(0); opacity: 0; } 8% { opacity: .9; } 85% { opacity: .9; } 100% { transform: translateY(-262px); opacity: 0; } }';
  return { css, body };
}

function fishes() {
  const list = [{ y: 34, s: 3, dur: 38, delay: -9, col: C.yel2 }, { y: 178, s: 3, dur: 52, delay: -33, col: C.pink2 }];
  let css = '';
  let body = '';
  list.forEach((f, i) => {
    const dist = W + 7 * f.s + 30;
    const steps = Math.round(dist / u);
    css += `.fish${i} { animation: swim${i} ${f.dur}s steps(${steps}) infinite ${f.delay}s; }\n`
      + `@keyframes swim${i} { from { transform: translateX(0); } to { transform: translateX(-${steps * u}px); } }\n`;
    body += `<g class="fish${i}">${sprite(FISH, { ...DECO_PAL, F: f.col }, { x: W + 10, y: f.y, s: f.s })}</g>`;
  });
  return { css, body };
}

const sandTop = (c) => 52 + Math.round(1.4 * Math.sin(c / 9 + 0.5) + 0.8 * Math.sin(c / 4.1));

function seabed() {
  const fill = [];
  const edge = [];
  const dots = [];
  for (let c = 0; c < COLS; c++) {
    const t = sandTop(c);
    const lo = Math.max(t, sandTop(c - 1) - 1, sandTop(c + 1) - 1);
    for (let y = t; y <= lo; y++) edge.push({ x: c, y });
    for (let y = lo + 1; y < ROWS; y++) fill.push({ x: c, y });
    if (c % 7 === 3) dots.push({ x: c, y: lo + 2 + (c % 3) });
  }
  const weed = (x, col, delay) => {
    const y = (sandTop(Math.round(x / u)) - 11) * u;
    const pal = { G: col };
    return `<g class="sway-a${delay}">${sprite(WEED_A, pal, { x, y, s: u })}</g><g class="sway-b${delay}" opacity="0">${sprite(WEED_B, pal, { x, y, s: u })}</g>`;
  };
  // coral sits on the sand under its stem (columns 2–3 of the sprite)
  const coral = (x, pal) => sprite(CORAL, pal, { x, y: (sandTop(Math.round(x / u) + 2) - 6) * u, s: u });
  return weed(12, C.aqua3, 0) + weed(34, C.aqua2, 1) + weed(686, C.aqua3, 1) + weed(966, C.aqua2, 0)
    + `<path fill="${C.sand1}" d="${cellsPath(fill, u)}"/><path fill="${C.sand2}" d="${cellsPath(edge, u)}"/><path fill="${C.sand3}" d="${cellsPath(dots, u)}"/>`
    + coral(712, DECO_PAL)
    + coral(928, { ...DECO_PAL, K: C.lav2, k: C.lav1 })
    + sprite(STAR, DECO_PAL, { x: 424, y: sandTop(85) * u - 4, s: 4 })
    + sprite(STAR, { ...DECO_PAL, Y: C.pink3 }, { x: 604, y: sandTop(121) * u - 2, s: 3 });
}

function plankton() {
  return [[470, 22], [668, 58], [610, 150], [716, 22], [962, 26], [600, 40], [26, 20]]
    .map(([x, y], i) => `<g class="tw t${i % 4}">${sprite(SPARK, DECO_PAL, { x, y, s: 3 })}</g>`).join('');
}

/** Big wavy title, each letter a different candy colour with an outline + drop shadow. */
function title(str, x, y, s) {
  const L = layoutText(str);
  let shadows = '';
  let outlines = '';
  let fills = '';
  [...str].forEach((ch, i) => {
    const cells = L.cells.filter((c) => c.i === i);
    if (!cells.length) return;
    const ring = outlineCells(cells);
    const [light, main] = CANDY[i % CANDY.length];
    const shine = [...cells].sort((a, b) => a.y - b.y || a.x - b.x)[0];
    const cls = `bob d${i}`;
    shadows += `<g class="${cls}"><path fill="#241D63" d="${cellsPath(shift([...cells, ...ring], 0, 1), s, x, y)}"/></g>`;
    outlines += `<g class="${cls}"><path fill="${C.line}" d="${cellsPath(ring, s, x, y)}"/></g>`;
    fills += `<g class="${cls}"><path fill="${light}" d="${cellsPath(cells.filter((c) => c.y <= 2), s, x, y)}"/>`
      + `<path fill="${main}" d="${cellsPath(cells.filter((c) => c.y > 2), s, x, y)}"/>`
      + `<path fill="${C.white}" d="${cellsPath([shine], s, x, y)}"/></g>`;
  });
  const css = [...str].map((_, i) => `.d${i} { animation-delay: ${(i * 0.12).toFixed(2)}s; }`).join('\n');
  return { body: shadows + outlines + fills, css };
}

/** Typewriter that cycles through phrases (SMIL, discrete steps). */
function typing(phrases, x, y, s) {
  const tChar = 0.075;
  const hold = 1.9;
  const eChar = 0.03;
  const gap = 0.35;
  let t = 0.2;
  const timelines = [];
  const cursor = [{ t: 0, x }];
  phrases.forEach((ph) => {
    const L = layoutText(ph);
    const n = [...ph].length;
    const ev = [{ t: 0, w: 0 }];
    for (let j = 1; j <= n; j++) ev.push({ t: t + j * tChar, w: L.advances[j] * s });
    const erase = t + n * tChar + hold;
    for (let j = n - 1; j >= 0; j--) ev.push({ t: erase + (n - j) * eChar, w: L.advances[j] * s });
    ev.forEach((e) => { if (e.t > 0) cursor.push({ t: e.t, x: x + e.w }); });
    t = erase + n * eChar + gap;
    timelines.push({ ph, ev });
  });
  const T = t;
  const kt = (list) => [...list.map((e) => (e.t / T).toFixed(4)), '1'].join(';');
  // Static fallback (no animation support): first phrase fully visible, cursor right after it.
  const firstW = Math.max(...timelines[0].ev.map((e) => e.w));
  let defs = '';
  let body = '';
  timelines.forEach(({ ph, ev }, k) => {
    defs += `<clipPath id="type${k}"><rect x="${x}" y="${y - s}" width="${k === 0 ? firstW : 0}" height="${11 * s}">`
      + `<animate attributeName="width" dur="${T.toFixed(2)}s" repeatCount="indefinite" calcMode="discrete" keyTimes="${kt(ev)}" values="${[...ev.map((e) => e.w), 0].join(';')}"/>`
      + '</rect></clipPath>';
    body += `<g clip-path="url(#type${k})">${pixelText(ph, { x, y, s, color: C.text, colorFor: (c) => (c === '>' ? C.cyan2 : c === '♥' ? C.pink3 : null) })}</g>`;
  });
  body += `<rect class="cursor" x="${x + firstW}" y="${y}" width="${s}" height="${7 * s}" fill="${C.cyan2}">`
    + `<animate attributeName="x" dur="${T.toFixed(2)}s" repeatCount="indefinite" calcMode="discrete" keyTimes="${kt(cursor)}" values="${[...cursor.map((e) => e.x), x].join(';')}"/></rect>`;
  return { defs, body };
}

/** Bubbles puffing out of Sucipto's mouth. */
function puffs() {
  const { x, y, s } = SHARK;
  return [0, 1, 2].map((i) => `<g class="puff p${i}" opacity="0">${sprite(i === 1 ? BUBBLE : BUBBLE_SM, DECO_PAL, { x: x - 8 - i * 6, y: y + 12 * s, s: 3 })}</g>`).join('');
}

export function buildHeader(cfg) {
  const s = sea();
  const bu = bubbles();
  const fi = fishes();
  const name = cfg.name.toUpperCase();
  const tw = layoutText(name).w + 2;
  const ts = Math.max(5, Math.min(10, Math.floor(560 / tw)));
  const ti = title(name, 60 + ts, 106, ts);
  const ty = typing(cfg.typing, 60, 218, 4);
  const greet = pixelText(cfg.greeting, { x: 62, y: 40, s: 4, color: C.textSoft, colorFor: (c) => (c === '♥' ? C.pink3 : null) });
  const mascot = cfg.mascot?.caption ?? 'Sucipto';

  const style = `
${sharkStyle(SHARK.s)}
${bu.css}
${fi.css}
.ray { opacity: .05; animation: ray 6s ease-in-out infinite alternate; }
.y1 { animation-delay: -1.5s; } .y2 { animation-delay: -3s; } .y3 { animation-delay: -4.5s; }
@keyframes ray { from { opacity: .03; } to { opacity: .1; } }
.wave { animation: wave 2.4s steps(8) infinite; }
@keyframes wave { from { transform: translateX(0); } to { transform: translateX(-${8 * u}px); } }
.sway-a0, .sway-a1 { animation: fa 1.6s steps(1, end) infinite; }
.sway-b0, .sway-b1 { opacity: 0; animation: fb 1.6s steps(1, end) infinite; }
.sway-a1, .sway-b1 { animation-delay: -.8s; }
@keyframes fa { 0% { opacity: 1; } 50% { opacity: 0; } }
@keyframes fb { 0% { opacity: 0; } 50% { opacity: 1; } }
.bob { animation: bob 3s steps(1, end) infinite; }
@keyframes bob { 0% { transform: translateY(0); } 8% { transform: translateY(-${ts}px); } 16% { transform: translateY(0); } }
${ti.css}
.tw { animation: tw 2.4s steps(1, end) infinite; }
.t1 { animation-delay: -.6s; } .t2 { animation-delay: -1.2s; } .t3 { animation-delay: -1.8s; }
@keyframes tw { 0% { opacity: 1; } 50% { opacity: .2; } }
.cursor { animation: blink 1s steps(1, end) infinite; }
@keyframes blink { 0% { opacity: 1; } 50% { opacity: 0; } }
.puff { opacity: 0; animation: puff 3s steps(14, end) infinite; }
.p1 { animation-delay: 1s; } .p2 { animation-delay: 2s; }
@keyframes puff { 0% { transform: translate(0, 0); opacity: 0; } 15% { opacity: 1; } 80% { opacity: 1; } 100% { transform: translate(-14px, -70px); opacity: 0; } }`;

  const defs = `${s.defs}<clipPath id="card"><path d="${steppedRect(u, u, COLS - 2, ROWS - 2, u, 2)}"/></clipPath>${ty.defs}`;
  const body = `<path fill="${C.frame}" d="${steppedRect(0, 0, COLS, ROWS, u, 3)}"/>
<g clip-path="url(#card)">
${s.body}
${rays()}
${surface()}
${plankton()}
${fi.body}
${bu.body}
${seabed()}
${greet}
${ti.body}
${ty.body}
${puffs()}
${shark(SHARK)}
${caption(mascot, SHARK.x + 22 * SHARK.s, 208, 4)}
</g>`;
  return svgDoc({
    w: W, h: H, style, defs, body,
    title: `${cfg.greeting} ${cfg.name}`,
    desc: `Animated pixel-art banner with ${mascot} the shark: ${cfg.typing.join(' / ')}`,
  });
}
