// Sucipto the shark: a chubby great white on a 44 x 22 pixel grid, facing left.
// The body is built from edge profiles + fin shapes, outlined automatically, then the face is painted on.
import { C, cellsPath, outlineCells, layoutText } from './pixel.mjs';

const TOP = [11, 10, 9, 8, 8, 7, 7, 7, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 7, 7, 7, 8, 8, 8, 9, 9, 9, 10, 10, 10, 10, 10, 10];
const BOT = [13, 14, 15, 15, 16, 16, 16, 17, 17, 17, 17, 17, 17, 17, 17, 17, 17, 17, 17, 16, 16, 16, 16, 15, 15, 15, 14, 14, 14, 13, 13, 13, 13, 13, 13, 12, 12];
export const SHARK_W = 44;
export const SHARK_H = 22;

const PAL = {
  D: '#56648C', G: '#7F8EB3', L: '#AAB8D6', W: '#EEF3FF', O: C.line, E: C.line, H: C.white,
  M: '#C93E74', T: C.white, K: '#46527A', P: C.pink2,
};

function mask(wag) {
  const cells = new Map();
  const add = (x, y, part) => { if (!cells.has(`${x},${y}`)) cells.set(`${x},${y}`, { x, y, part }); };
  TOP.forEach((t, x) => { for (let y = t; y <= BOT[x]; y++) add(x, y, 'body'); });
  for (let y = 0; y <= 6; y++) for (let x = 15 + (6 - y); x <= 21 + Math.floor(y / 3); x++) add(x, y, 'fin'); // dorsal
  [[30, 8], [31, 8], [31, 7], [25, 16], [26, 16], [26, 17], [27, 17]].forEach(([x, y]) => add(x, y, 'fin')); // small fins
  for (let y = 18; y <= 21; y++) for (let x = 11 + (y - 17) * 2; x <= Math.round(17 + (y - 17) * 0.75); x++) add(x, y, 'pec');
  for (let x = 35; x <= 43; x++) { // crescent tail; `wag` swings it down a little
    const k = x - 34;
    const dy = wag ? Math.round(k / 4) : 0;
    const hw = x >= 40 ? (x - 39) * 1.8 : 0;
    const mid = 11.5 + (wag ? k / 4 : 0);
    for (let y = 10 - Math.round(k * 1.15) + dy; y <= 13 + Math.round(k * 0.8) + dy; y++) {
      if (!hw || Math.abs(y - mid) >= hw) add(x, y, 'tail');
    }
  }
  return [...cells.values()];
}

function colour({ x, y, part }) {
  if (part === 'body') {
    const belly = (x <= 10 ? 14 : x <= 24 ? 13 : 12) - (x > 10 && x % 3 === 0 ? 1 : 0);
    if (y >= belly) return 'W';
    if (y <= TOP[x] + 1) return 'D';
    return y === belly - 1 ? 'L' : 'G';
  }
  if (part === 'pec') return y >= 20 ? 'D' : 'G';
  if (part === 'fin') return y <= 2 ? 'D' : 'G';
  return y <= 3 || y >= 18 ? 'D' : 'G';
}

const FACE = [
  [6, 9, 'H'], [7, 9, 'E'], [6, 10, 'E'], [7, 10, 'E'], // eye + shine
  [8, 12, 'P'], [9, 12, 'P'], // blush
  ...[3, 4, 5, 6, 7, 8, 9, 10].map((x) => [x, 14, 'O']), // upper lip
  [4, 15, 'T'], [5, 15, 'M'], [6, 15, 'T'], [7, 15, 'M'], [8, 15, 'T'], [9, 15, 'M'], // teeth
  ...[5, 6, 7, 8, 9].map((x) => [x, 16, 'O']), // lower lip
  ...[12, 14, 16].flatMap((x) => [[x, 10, 'K'], [x, 11, 'K'], [x, 12, 'K']]), // gills
];

function frame(wag) {
  const cells = mask(wag);
  const painted = new Map(cells.map((c) => [`${c.x},${c.y}`, { x: c.x, y: c.y, col: colour(c) }]));
  for (const [x, y, col] of FACE) if (painted.has(`${x},${y}`)) painted.get(`${x},${y}`).col = col;
  return [...painted.values(), ...outlineCells(cells, false).map((c) => ({ ...c, col: 'O' }))];
}

function paths(cells, x, y, s) {
  const groups = new Map();
  for (const c of cells) {
    if (!groups.has(c.col)) groups.set(c.col, []);
    groups.get(c.col).push(c);
  }
  return [...groups].map(([col, cs]) => `<path fill="${PAL[col]}" d="${cellsPath(cs, s, x, y)}"/>`).join('');
}

const FRAMES = [frame(false), frame(true)];
const LID = [{ x: 6, y: 9, col: 'G' }, { x: 7, y: 9, col: 'G' }, { x: 6, y: 10, col: 'E' }, { x: 7, y: 10, col: 'E' }];

/** eyes: 'blink' (default) | 'sleep' | 'open'. Origin (x, y) is the top-left of the 44 x 22 grid. */
export function shark({ x, y, s, eyes = 'blink' }) {
  const lid = paths(LID, x, y, s);
  // frame B and the blinking lid carry opacity="0" too, so viewers without CSS animation show one clean frame
  const lids = eyes === 'sleep' ? lid : eyes === 'blink' ? `<g class="sk-lid" opacity="0">${lid}</g>` : '';
  return `<g class="sk-bob"><g class="sk-a">${paths(FRAMES[0], x, y, s)}</g><g class="sk-b" opacity="0">${paths(FRAMES[1], x, y, s)}</g>${lids}</g>`;
}

export const sharkStyle = (s) => `
.sk-bob { animation: skbob 2.4s steps(1, end) infinite; }
.sk-a { animation: ska .9s steps(1, end) infinite; }
.sk-b { opacity: 0; animation: skb .9s steps(1, end) infinite; }
.sk-lid { opacity: 0; animation: sklid 4.5s steps(1, end) infinite; }
@keyframes skbob { 0% { transform: translateY(0); } 50% { transform: translateY(${s}px); } }
@keyframes ska { 0% { opacity: 1; } 50% { opacity: 0; } }
@keyframes skb { 0% { opacity: 0; } 50% { opacity: 1; } }
@keyframes sklid { 0% { opacity: 0; } 92% { opacity: 1; } 97% { opacity: 0; } }`;

/** Meme-style caption: white pixel text with a dark outline, centred on cx. */
export function caption(text, cx, y, s) {
  const L = layoutText(text);
  const x = Math.round(cx - (L.w * s) / 2);
  return `<path fill="${C.line}" d="${cellsPath(outlineCells(L.cells), s, x, y)}"/><path fill="${C.text}" d="${cellsPath(L.cells, s, x, y)}"/>`;
}
