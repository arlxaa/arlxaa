// Section ribbons + the ocean-floor footer with Sucipto swimming by.
import { C, layoutText, cellsPath, outlineCells, pixelText, sprite, steppedRect, svgDoc } from './pixel.mjs';
import { BUBBLE_SM, SPARK, WEED_A, WEED_B, STAR, DECO_PAL } from './sprites.mjs';
import { shark, sharkStyle } from './shark.mjs';
import { CANDY } from './header.mjs';

const accent = (c) => (c === '♥' || c === '★' ? C.pink4 : null);

/** A little pixel ribbon with the section name, e.g. "★ ABOUT ME ★". */
export function buildRibbon(text, colorIndex = 0) {
  const u = 4;
  const tw = layoutText(text).w;
  const pw = tw + 14;
  const tail = 8;
  const wCells = pw + 2 * tail;
  const hCells = 17;
  const [light, main] = CANDY[colorIndex % CANDY.length];
  const tailCells = [];
  for (let y = 0; y < 9; y++) {
    const notch = Math.max(0, 3 - Math.abs(y - 4));
    for (let x = notch; x < tail + 2; x++) tailCells.push({ x, y: y + 6 });
  }
  const mirror = tailCells.map((c) => ({ x: wCells - 1 - c.x, y: c.y }));
  const tails = [tailCells, mirror].map((cs) => `<path fill="${C.line}" d="${cellsPath(outlineCells(cs), u)}"/><path fill="${main}" d="${cellsPath(cs, u)}"/>`).join('');
  const px = tail * u;
  const body = tails
    + `<path fill="${C.line}" d="${steppedRect(px, 0, pw, 14, u, 2)}"/>`
    + `<path fill="${light}" d="${steppedRect(px + u, u, pw - 2, 12, u, 1)}"/>`
    + `<rect x="${px + u}" y="${11 * u}" width="${(pw - 2) * u}" height="${u}" fill="${main}" opacity=".6"/>`
    + `<rect x="${px + 2 * u}" y="${2 * u}" width="${2 * u}" height="${u}" fill="${C.white}"/>`
    + pixelText(text, { x: px + 7 * u, y: 3 * u + 2, s: u, color: C.line, colorFor: accent });
  return svgDoc({ w: wCells * u, h: hCells * u, body, title: text.replace(/[★♥]/g, '').trim(), desc: 'Section title' });
}

/** Footer: deep-sea floor, a thank-you note and Sucipto swimming across. */
export function buildFooter(cfg) {
  const W = 1000;
  const H = 180;
  const u = 5;
  const cols = W / u;
  const rows = H / u;
  const top = (c) => 31 + Math.round(1.2 * Math.sin(c / 8 + 1) + 0.8 * Math.sin(c / 3.7));
  const fill = [];
  const edge = [];
  for (let c = 0; c < cols; c++) {
    const t = top(c);
    const lo = Math.max(t, top(c - 1) - 1, top(c + 1) - 1);
    for (let y = t; y <= lo; y++) edge.push({ x: c, y });
    for (let y = lo + 1; y < rows; y++) fill.push({ x: c, y });
  }
  const weed = (x, col, k) => {
    const y = (top(Math.round(x / u)) - 11) * u;
    return `<g class="sw-a${k}">${sprite(WEED_A, { G: col }, { x, y, s: u })}</g><g class="sw-b${k}" opacity="0">${sprite(WEED_B, { G: col }, { x, y, s: u })}</g>`;
  };
  const s = 2;
  const dist = W + 120;
  const restX = 700; // where Sucipto sits if the viewer doesn't animate SVGs
  const swimmer = `<g class="swim"><g transform="translate(${restX} 0)">`
    + `<g class="trail">${sprite(BUBBLE_SM, DECO_PAL, { x: -10, y: 114, s: 3 })}${sprite(BUBBLE_SM, DECO_PAL, { x: -22, y: 104, s: 2 })}</g>`
    + shark({ x: 0, y: 98, s, eyes: 'blink' }) + '</g></g>';
  const css = `${sharkStyle(s)}
.swim { animation: swim 20s steps(${dist / 4}) infinite -6s; }
@keyframes swim { from { transform: translateX(${W + 10 - restX}px); } to { transform: translateX(${W + 10 - restX - dist}px); } }
.trail { animation: trail 1.6s steps(8, end) infinite; }
@keyframes trail { 0% { transform: translateY(0); opacity: 1; } 100% { transform: translateY(-24px); opacity: 0; } }
.sw-a0, .sw-a1 { animation: fa 1.6s steps(1, end) infinite; }
.sw-b0, .sw-b1 { opacity: 0; animation: fb 1.6s steps(1, end) infinite; }
.sw-a1, .sw-b1 { animation-delay: -.8s; }
@keyframes fa { 0% { opacity: 1; } 50% { opacity: 0; } }
@keyframes fb { 0% { opacity: 0; } 50% { opacity: 1; } }
.tw { animation: tw 2.4s steps(1, end) infinite; } .t1 { animation-delay: -1.2s; }
@keyframes tw { 0% { opacity: 1; } 50% { opacity: .2; } }`;
  const body = `<path fill="${C.frame}" d="${steppedRect(0, 0, cols, rows, u, 3)}"/>
<g clip-path="url(#fcard)">
<rect width="${W}" height="${H}" fill="${C.sea3}"/><rect y="${18 * u}" width="${W}" height="${H}" fill="${C.sea4}"/>
<rect y="${16 * u}" width="${W}" height="${2 * u}" fill="url(#fdither)"/>
<g class="tw">${sprite(SPARK, DECO_PAL, { x: 640, y: 30, s: 3 })}</g>
<g class="tw t1">${sprite(SPARK, DECO_PAL, { x: 930, y: 46, s: 3 })}</g>
<g class="tw">${sprite(SPARK, DECO_PAL, { x: 820, y: 20, s: 3 })}</g>
${weed(16, C.aqua3, 0)}${weed(900, C.aqua2, 1)}${weed(936, C.aqua3, 0)}
<path fill="${C.sand1}" d="${cellsPath(fill, u)}"/><path fill="${C.sand2}" d="${cellsPath(edge, u)}"/>
${sprite(STAR, DECO_PAL, { x: 520, y: top(104) * u - 4, s: 4 })}
${pixelText(cfg.footer.title, { x: 60, y: 30, s: 4, color: C.text, colorFor: (c) => (c === '♥' ? C.pink3 : null) })}
${pixelText(cfg.footer.subtitle, { x: 62, y: 72, s: 3, color: C.textSoft, colorFor: (c) => (c === '♥' ? C.pink3 : null) })}
${swimmer}
</g>`;
  return svgDoc({
    w: W, h: H, body, style: css,
    defs: `<clipPath id="fcard"><path d="${steppedRect(u, u, cols - 2, rows - 2, u, 2)}"/></clipPath>`
      + `<pattern id="fdither" width="${2 * u}" height="${2 * u}" patternUnits="userSpaceOnUse"><rect width="${2 * u}" height="${2 * u}" fill="${C.sea3}"/>`
      + `<rect width="${u}" height="${u}" fill="${C.sea4}"/><rect x="${u}" y="${u}" width="${u}" height="${u}" fill="${C.sea4}"/></pattern>`,
    title: cfg.footer.title,
    desc: cfg.footer.subtitle,
  });
}
