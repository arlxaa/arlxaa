// Rebuilds every SVG in assets/ from profile.config.json.
// Usage: node scripts/build-assets.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildHeader } from './header.mjs';
import { buildAbout } from './about.mjs';
import { buildFooter, buildRibbon } from './extras.mjs';
import { buildSucipto } from './sucipto.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const cfg = JSON.parse(readFileSync(join(root, 'profile.config.json'), 'utf8'));
const out = join(root, 'assets');
mkdirSync(out, { recursive: true });

const files = {
  'header.svg': buildHeader(cfg),
  'about.svg': buildAbout(cfg),
  'footer.svg': buildFooter(cfg),
  'sucipto.svg': buildSucipto(cfg, root),
};
// ribbon colour per section (pink, cyan, aqua, yellow, lavender), so adding a section doesn't recolour the others
const RIBBON = { about: 0, stack: 1, stats: 2, snake: 3, sucipto: 4 };
Object.entries(cfg.sections).forEach(([key, text], i) => { files[`title-${key}.svg`] = buildRibbon(text, RIBBON[key] ?? i); });

for (const [name, svg] of Object.entries(files)) {
  writeFileSync(join(out, name), svg);
  console.log(`✓ assets/${name}  (${(svg.length / 1024).toFixed(1)} KB)`);
}
