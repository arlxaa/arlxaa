// RPG-style "player status" window for the About Me section (dark theme).
import { C, layoutText, pixelText, sprite, panel, svgDoc } from './pixel.mjs';
import { BUBBLE, BUBBLE_SM, SPARK, DECO_PAL } from './sprites.mjs';
import { shark, sharkStyle } from './shark.mjs';

const W = 1000;
const H = 440;
export const BAR_COLORS = {
  pink: [C.pink1, C.pink3], yellow: [C.yel1, C.yel2], lavender: [C.lav1, C.lav2],
  mint: [C.aqua1, C.aqua2], aqua: [C.aqua1, C.aqua2], cyan: [C.cyan1, C.cyan2], blue: [C.cyan1, C.cyan2],
  matcha: ['#DCF2C2', '#A8D672'], green: ['#DCF2C2', '#A8D672'],
};
const accent = (c) => (c === '♥' || c === '★' || c === '▶' ? C.pink3 : null);

/** Pixel progress bar with a grow-in animation (the static width is the final value). */
export function bar({ x, y, w, h = 21, pct, color = 'pink', delay = 0 }) {
  const [light, main] = BAR_COLORS[color] ?? BAR_COLORS.pink;
  const b = 3;
  const inner = w - 2 * b;
  const fillW = Math.round((inner * Math.max(0, Math.min(100, pct))) / 100 / b) * b;
  const grow = (to) => `<animate attributeName="width" dur="${(1.2 + delay).toFixed(2)}s" fill="freeze" values="0;0;${to}" keyTimes="0;${(delay / (1.2 + delay)).toFixed(3)};1"/>`;
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${C.frameSoft}"/>`
    + `<rect x="${x + b}" y="${y + b}" width="${inner}" height="${h - 2 * b}" fill="${C.panel2}"/>`
    + `<rect x="${x + b}" y="${y + b}" width="${fillW}" height="${h - 2 * b}" fill="${main}">${grow(fillW)}</rect>`
    + `<rect x="${x + b}" y="${y + b}" width="${fillW}" height="${b}" fill="${light}">${grow(fillW)}</rect>`;
}

/** Typewriter for one line that loops: type → hold → clear. */
function typeLoop(text, x, y, s, id) {
  const L = layoutText(text);
  const n = [...text].length;
  const tChar = 0.06;
  const T = n * tChar + 7;
  const keys = [0];
  const vals = [0];
  for (let j = 1; j <= n; j++) { keys.push((0.4 + j * tChar) / T); vals.push(L.advances[j] * s); }
  keys.push((T - 0.3) / T, 1);
  vals.push(0, 0);
  const clip = `<clipPath id="${id}"><rect x="${x}" y="${y - s}" width="${L.advances[n] * s}" height="${11 * s}">`
    + `<animate attributeName="width" dur="${T.toFixed(2)}s" repeatCount="indefinite" calcMode="discrete" keyTimes="${keys.map((k) => k.toFixed(4)).join(';')}" values="${vals.join(';')}"/></rect></clipPath>`;
  return { clip, body: `<g clip-path="url(#${id})">${pixelText(text, { x, y, s, color: C.text, colorFor: accent })}</g>` };
}

export function buildAbout(cfg) {
  const a = cfg.about;
  const name = cfg.name.toUpperCase();
  const tab = '♥ PLAYER STATUS ♥';
  const tabW = layoutText(tab).w + 8;

  // portrait: Sucipto in a little aquarium
  const px = 40;
  const py = 64;
  const portrait = panel(px, py, 50, 50, 4, { fill: C.sea3 })
    + `<rect x="${px + 8}" y="${py + 8}" width="184" height="184" fill="url(#dots)"/>`
    + `<g class="tw">${sprite(SPARK, DECO_PAL, { x: px + 20, y: py + 20, s: 3 })}</g>`
    + `<g class="tw t2">${sprite(SPARK, DECO_PAL, { x: px + 168, y: py + 30, s: 3 })}</g>`
    + `<g class="float">${sprite(BUBBLE, DECO_PAL, { x: px + 26, y: py + 152, s: 3 })}${sprite(BUBBLE_SM, DECO_PAL, { x: px + 46, y: py + 166, s: 3 })}</g>`
    + shark({ x: px + 12, y: py + 58, s: 4 });
  const nameS = layoutText(name).w * 4 <= 200 ? 4 : 3;
  const nameX = px + Math.round((200 - layoutText(name).w * nameS) / 2);
  const lv = `LV.${String(a.level).padStart(2, '0')}`;
  const lvW = layoutText(lv).w * 3;
  const nameplate = pixelText(name, { x: nameX, y: py + 216, s: nameS, color: C.text })
    + pixelText(lv, { x: px, y: py + 254, s: 3, color: C.pink3 })
    + bar({ x: px + lvW + 12, y: py + 252, w: 200 - lvW - 12, h: 18, pct: a.exp, color: 'pink', delay: 0.2 });

  // info rows
  const ix = 290;
  const vx = 470;
  let info = '';
  a.info.forEach(([label, value], k) => {
    const y = 66 + k * 38;
    const vs = layoutText(value).w * 3 <= 960 - vx ? 3 : 2;
    info += pixelText('▶', { x: ix, y, s: 3, color: C.pink3 })
      + pixelText(label.toUpperCase(), { x: ix + 20, y, s: 3, color: C.textSoft })
      + pixelText(':', { x: vx - 22, y, s: 3, color: C.pink3 })
      + pixelText(value, { x: vx, y: y + (vs === 2 ? 4 : 0), s: vs, color: C.text, colorFor: accent });
  });
  const divider = Array.from({ length: 56 }, (_, i) => `<rect x="${ix + i * 12}" y="219" width="6" height="3" fill="${C.frameSoft}"/>`).join('');

  // stat bars
  let bars = '';
  a.bars.forEach(([label, pct, color], k) => {
    const y = 236 + k * 30;
    bars += pixelText(label.toUpperCase(), { x: ix, y, s: 3, color: C.textSoft })
      + bar({ x: vx, y: y - 2, w: 384, pct, color, delay: 0.3 + k * 0.15 })
      + pixelText(`${pct}%`, { x: vx + 400, y, s: 3, color: C.text });
  });

  // dialog box
  const msg = typeLoop(a.message, 56, 375, 3, 'msg');
  const dialog = panel(32, 356, 234, 14, 4, { fill: C.panel2, rad: 1 })
    + msg.body + `<g class="blink">${pixelText('▶', { x: 940, y: 375, s: 3, color: C.pink3 })}</g>`;

  const style = `
${sharkStyle(4)}
.tw { animation: tw 2.4s steps(1, end) infinite; } .t2 { animation-delay: -1.2s; }
@keyframes tw { 0% { opacity: 1; } 50% { opacity: .2; } }
.blink { animation: blink 1s steps(1, end) infinite; }
@keyframes blink { 0% { opacity: 1; } 50% { opacity: 0; } }
.float { animation: float 2s steps(1, end) infinite; }
@keyframes float { 0% { transform: translateY(0); } 50% { transform: translateY(-6px); } }`;
  const defs = `<pattern id="dots" width="24" height="24" patternUnits="userSpaceOnUse"><rect width="3" height="3" fill="${C.cyan3}" opacity=".22"/><rect x="12" y="12" width="3" height="3" fill="${C.cyan3}" opacity=".22"/></pattern>${msg.clip}`;
  const body = panel(8, 20, 245, 102, 4)
    + panel(40, 4, tabW + 2, 13, 3, { fill: C.pink2, border: C.line, rad: 1 })
    + pixelText(tab, { x: 40 + 15, y: 13, s: 3, color: C.line, colorFor: (c) => (c === '♥' ? C.pink4 : null) })
    + portrait + nameplate + info + divider + bars + dialog;
  return svgDoc({
    w: W, h: H, style, defs, body,
    title: `About ${cfg.name}`,
    desc: [...a.info.map(([l, v]) => `${l}: ${v}`), ...a.bars.map(([l, p]) => `${l} ${p}%`), a.message].join('. '),
  });
}
