// "Meet Sucipto" card: the real photo in a pixel polaroid, next to a little RPG pet profile.
import { existsSync, readFileSync } from 'node:fs';
import { extname, join } from 'node:path';
import { C, layoutText, pixelText, sprite, panel, svgDoc, cellsPath } from './pixel.mjs';
import { SPARK, MINI_HEART, ICONS, DECO_PAL } from './sprites.mjs';
import { shark, sharkStyle } from './shark.mjs';

const W = 1000;
const H = 400;
const PAPER = '#F4F0E6';
const MIME = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.gif': 'image/gif', '.webp': 'image/webp' };
const TAIL = ['F...', 'WF..', 'WWF.', 'WF..', 'F...']; // speech-bubble tail pointing right
const accent = (c) => (c === '♥' || c === '★' || c === '▶' ? C.pink3 : null);

/** Text at pixel size 3, or 2 if that is too wide for `maxW` px, shortened with "." if even 2 does not fit. */
function fit(text, maxW) {
  let t = String(text);
  if (layoutText(t).w * 3 <= maxW) return { t, s: 3 };
  while (t.length > 1 && layoutText(t).w * 2 > maxW) t = `${t.slice(0, -2).trimEnd()}.`;
  return { t, s: 2 };
}

/** The photo as a data: URI. GitHub only shows a picture inside an SVG when it is embedded like this. */
function photoUri(root, file) {
  if (!file) return null;
  const path = join(root, file);
  const mime = MIME[extname(path).toLowerCase()];
  if (!mime || !existsSync(path)) return null;
  return `data:${mime};base64,${readFileSync(path).toString('base64')}`;
}

/** Striped washi tape, `w`×`h` cells, with torn zigzag ends. */
function tape(x, y, w, h, s) {
  const base = [];
  const stripe = [];
  for (let row = 0; row < h; row++) {
    for (let c = row % 2; c < w - ((row + 1) % 2); c++) (row === 1 || row === h - 2 ? stripe : base).push({ x: c, y: row });
  }
  return `<g opacity=".9"><path fill="${C.pink2}" d="${cellsPath(base, s, x, y)}"/><path fill="${C.pink1}" d="${cellsPath(stripe, s, x, y)}"/></g>`;
}

export function buildSucipto(cfg, root) {
  const m = cfg.mascot ?? {};
  const pet = m.caption ?? 'Sucipto';
  const tabText = '★ PET PROFILE ★';
  const tabW = layoutText(tabText).w + 8;

  // polaroid with the real photo (photo box 268×216, fitted without cropping)
  const x = 48;
  const y = 68;
  const bx = x + 16;
  const by = y + 16;
  const bw = 268;
  const bh = 216;
  const uri = photoUri(root, m.photo ?? 'assets/sucipto.jpg');
  if (!uri) console.warn(`! no photo found at ${m.photo ?? 'assets/sucipto.jpg'}, drawing the pixel ${pet} instead`);
  const cap = fit(m.photoCaption ?? 'the real one ♥', 276);
  const capW = layoutText(cap.t).w * cap.s;
  const polaroid = panel(x, y, 75, 71, 4, { fill: PAPER, border: C.line, rad: 1 })
    + `<rect x="${bx - 2}" y="${by - 2}" width="${bw + 4}" height="${bh + 4}" fill="#D9D2C1"/>`
    + `<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" fill="#FFFFFF"/>`
    + (uri
      ? `<image href="${uri}" x="${bx}" y="${by}" width="${bw}" height="${bh}" preserveAspectRatio="xMidYMid meet"/>`
      : `<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" fill="${C.cyan1}"/>${shark({ x: bx + 24, y: by + 53, s: 5, eyes: 'open' })}`)
    + pixelText(cap.t, { x: x + Math.round((300 - capW) / 2), y: by + bh + (cap.s === 3 ? 14 : 18), s: cap.s, color: C.line, colorFor: (c) => (c === '♥' ? C.pink3 : null) })
    + tape(x + 106, y - 12, 22, 6, 4);
  const deco = `<g class="tw">${sprite(SPARK, DECO_PAL, { x: 364, y: 70, s: 3 })}</g>`
    + `<g class="tw t2">${sprite(SPARK, DECO_PAL, { x: 360, y: 330, s: 3 })}</g>`
    + sprite(MINI_HEART, DECO_PAL, { x: 24, y: 96, s: 3 });

  // name, level and info rows
  const ix = 392;
  const vx = 580;
  const name = pet.toUpperCase();
  const nw = layoutText(name).w;
  const ns = nw * 5 <= 380 ? 5 : nw * 4 <= 380 ? 4 : 3;
  const lv = `LV.${m.level ?? 99}`;
  const lvX = ix + nw * ns + 20;
  let info = pixelText(name, { x: ix, y: 72, s: ns, color: C.text })
    + (lvX + layoutText(lv).w * 3 <= 960 ? pixelText(lv, { x: lvX, y: 72 + 7 * ns - 21, s: 3, color: C.pink3 }) : '')
    + Array.from({ length: 48 }, (_, i) => `<rect x="${ix + i * 12}" y="124" width="6" height="3" fill="${C.frameSoft}"/>`).join('');
  (m.info ?? []).slice(0, 4).forEach(([label, value], k) => {
    const yy = 142 + k * 34;
    const l = fit(String(label).toUpperCase(), vx - 30 - (ix + 20));
    const v = fit(value, 960 - vx);
    info += pixelText('▶', { x: ix, y: yy, s: 3, color: C.pink3 })
      + pixelText(l.t, { x: ix + 20, y: yy + (l.s === 2 ? 4 : 0), s: l.s, color: C.textSoft })
      + pixelText(':', { x: vx - 22, y: yy, s: 3, color: C.pink3 })
      + pixelText(v.t, { x: vx, y: yy + (v.s === 2 ? 4 : 0), s: v.s, color: C.text, colorFor: accent });
  });

  // friendship hearts
  const bond = Math.max(0, Math.min(5, Math.round(m.friendship ?? 5)));
  info += pixelText('FRIENDSHIP', { x: ix, y: 290, s: 3, color: C.textSoft });
  for (let i = 0; i < 5; i++) info += sprite(ICONS.heart, { K: i < bond ? C.pink3 : C.frameSoft }, { x: vx + i * 27, y: 292, s: 3 });
  if (bond === 5) info += pixelText('MAX', { x: vx + 5 * 27 + 6, y: 290, s: 3, color: C.pink3 });

  // pixel Sucipto pointing at his photo: "itu aku!" (that's me!)
  const says = fit(m.says ?? 'itu aku! ♥', 260);
  const bubW = Math.ceil((layoutText(says.t).w * says.s + 24) / 4) + 2;
  const bubX = 804 - bubW * 4;
  const bubble = `<g class="float">${panel(bubX, 320, bubW, 10, 4, { fill: C.text, border: C.frame, rad: 1 })}`
    + sprite(TAIL, { F: C.frame, W: C.text }, { x: 800, y: 332, s: 4 })
    + pixelText(says.t, { x: bubX + 16, y: 330 + (says.s === 2 ? 4 : 0), s: says.s, color: C.line, colorFor: (c) => (c === '♥' ? C.pink4 : null) })
    + '</g>';

  const style = `
${sharkStyle(3)}
.tw { animation: tw 2.4s steps(1, end) infinite; } .t2 { animation-delay: -1.2s; }
@keyframes tw { 0% { opacity: 1; } 50% { opacity: .2; } }
.float { animation: float 2s steps(1, end) infinite; }
@keyframes float { 0% { transform: translateY(0); } 50% { transform: translateY(-4px); } }`;
  const body = panel(8, 20, 245, 92, 4)
    + panel(40, 4, tabW + 2, 13, 3, { fill: C.lav2, border: C.line, rad: 1 })
    + pixelText(tabText, { x: 55, y: 13, s: 3, color: C.line, colorFor: (c) => (c === '★' ? C.pink4 : null) })
    + polaroid + deco + info + bubble
    + shark({ x: 822, y: 302, s: 3 });
  return svgDoc({
    w: W, h: H, style, body,
    title: `Meet ${pet}`,
    desc: [`A photo of the real ${pet} (${cap.t}) next to a pixel version saying "${says.t}"`,
      ...(m.info ?? []).map(([l, v]) => `${l}: ${v}`), `Friendship ${bond}/5`].join('. '),
  });
}
