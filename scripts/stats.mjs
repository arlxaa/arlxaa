// Pixel "player stats" card from your real GitHub data.
//   GITHUB_TOKEN=xxx node scripts/stats.mjs <github-login>   → generated/stats.svg
//   node scripts/stats.mjs --demo                             → sample data (+ snake placeholders)
// In GitHub Actions this runs daily with the built-in token (see .github/workflows/profile.yml).
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { C, layoutText, pixelText, panel, svgDoc, esc } from './pixel.mjs';
import { drawIcon } from './sprites.mjs';
import { shark, sharkStyle } from './shark.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const cfg = JSON.parse(readFileSync(join(root, 'profile.config.json'), 'utf8'));
const outDir = join(root, 'generated');

const QUERY = `query($login: String!) {
  user(login: $login) {
    login name followers { totalCount }
    pullRequests { totalCount } issues { totalCount }
    repositories(ownerAffiliations: OWNER, isFork: false, privacy: PUBLIC, first: 100) {
      totalCount
      nodes { stargazerCount languages(first: 10, orderBy: { field: SIZE, direction: DESC }) { edges { size node { name color } } } }
    }
    contributionsCollection {
      totalCommitContributions
      contributionCalendar { totalContributions weeks { contributionDays { contributionCount date } } }
    }
  }
}`;

async function fetchStats(login, token) {
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { Authorization: `bearer ${token}`, 'Content-Type': 'application/json', 'User-Agent': 'pixel-profile-stats' },
    body: JSON.stringify({ query: QUERY, variables: { login } }),
  });
  const json = await res.json();
  if (!res.ok || json.errors || !json.data?.user) throw new Error(JSON.stringify(json.errors ?? json));
  const u = json.data.user;
  const cc = u.contributionsCollection;
  const days = cc.contributionCalendar.weeks.flatMap((w) => w.contributionDays);
  let current = 0;
  for (let i = days.length - 1; i >= 0; i--) {
    if (days[i].contributionCount > 0) current++;
    else if (i !== days.length - 1) break; // today may still be empty
  }
  let longest = 0;
  let run = 0;
  for (const d of days) { run = d.contributionCount > 0 ? run + 1 : 0; longest = Math.max(longest, run); }
  const langs = new Map();
  const skip = new Set(cfg.stats.excludeLanguages.map((l) => l.toLowerCase()));
  for (const repo of u.repositories.nodes) {
    for (const e of repo.languages.edges) {
      if (skip.has(e.node.name.toLowerCase())) continue;
      const prev = langs.get(e.node.name) ?? { size: 0, color: e.node.color };
      langs.set(e.node.name, { size: prev.size + e.size, color: prev.color ?? '#B2A6FF' });
    }
  }
  return {
    login: u.login,
    stars: u.repositories.nodes.reduce((n, r) => n + r.stargazerCount, 0),
    repos: u.repositories.totalCount,
    commits: cc.totalCommitContributions,
    prs: u.pullRequests.totalCount,
    issues: u.issues.totalCount,
    followers: u.followers.totalCount,
    contributions: cc.contributionCalendar.totalContributions,
    current, longest,
    languages: [...langs].map(([name, v]) => ({ name, ...v })).sort((a, b) => b.size - a.size),
  };
}

const DEMO = {
  login: 'demo', stars: 42, repos: 16, commits: 512, prs: 18, issues: 9, followers: 27, contributions: 640, current: 5, longest: 21,
  languages: [
    { name: 'JavaScript', size: 38, color: '#f1e05a' }, { name: 'Python', size: 22, color: '#3572A5' },
    { name: 'HTML', size: 15, color: '#e34c26' }, { name: 'CSS', size: 12, color: '#563d7c' },
    { name: 'PHP', size: 8, color: '#4F5D95' }, { name: 'TypeScript', size: 5, color: '#3178c6' },
  ],
};

const fmt = (n) => (n >= 1000 ? `${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}k` : String(n));
/** Lighten GitHub's language colours so they glow on the dark card. */
function soften(hex, amount = 0.3) {
  const n = parseInt(hex.slice(1), 16);
  const mix = (c) => Math.round(c + (255 - c) * amount);
  return `#${[(n >> 16) & 255, (n >> 8) & 255, n & 255].map(mix).map((c) => c.toString(16).padStart(2, '0')).join('')}`;
}
const tabHtml = (tab) => panel(40, 4, layoutText(tab).w + 10, 13, 3, { fill: C.aqua2, border: C.line, rad: 1 })
  + pixelText(tab, { x: 55, y: 13, s: 3, color: C.line, colorFor: (c) => (c === '★' ? C.pink4 : null) });

export function renderStats(st, { demo = false } = {}) {
  const rows = [
    ['star', 'STARS EARNED', fmt(st.stars)],
    ['gem', 'COMMITS (PAST YEAR)', fmt(st.commits)],
    ['pr', 'PULL REQUESTS', fmt(st.prs)],
    ['bug', 'ISSUES', fmt(st.issues)],
    ['heart', 'FOLLOWERS', fmt(st.followers)],
    ['flame', 'CURRENT STREAK', `${st.current} ${st.current === 1 ? 'DAY' : 'DAYS'}`],
    ['cal', 'CONTRIBUTIONS', fmt(st.contributions)],
  ];
  let left = '';
  rows.forEach(([icon, label, value], k) => {
    const y = 66 + k * 38;
    left += drawIcon(icon, { x: 40, y: y - 2, s: 3 })
      + pixelText(label, { x: 76, y, s: 3, color: C.textSoft })
      + pixelText(value, { x: 470 - layoutText(value).w * 3, y, s: 3, color: C.text });
    if (k < rows.length - 1) left += `<rect x="40" y="${y + 28}" width="430" height="2" fill="${C.frameSoft}" opacity=".6"/>`;
  });

  const total = st.languages.reduce((n, l) => n + l.size, 0) || 1;
  const top = st.languages.slice(0, Math.min(6, cfg.stats.maxLanguages ?? 6)); // the card has room for 3 rows of 2
  const lx = 530;
  const barW = 420;
  let right = pixelText('TOP LANGUAGES', { x: lx, y: 66, s: 3, color: C.text })
    + `<rect x="${lx}" y="104" width="${barW}" height="27" fill="${C.frameSoft}"/><rect x="${lx + 3}" y="107" width="${barW - 6}" height="21" fill="${C.panel2}"/>`;
  let cx = lx + 3;
  top.forEach((l, i) => {
    const share = l.size / total;
    const end = lx + barW - 3;
    const coversAll = top.reduce((n, t) => n + t.size, 0) === total;
    const w = i === top.length - 1 && coversAll ? end - cx : Math.min(end - cx, Math.max(3, Math.round(((barW - 6) * share) / 3) * 3));
    const col = soften(l.color ?? '#B2A6FF');
    right += `<rect x="${cx}" y="107" width="${w}" height="21" fill="${col}"/><rect x="${cx}" y="107" width="${w}" height="3" fill="#fff" opacity=".35"/>`;
    cx += w;
    const x = lx + (i % 2) * 214;
    const y = 146 + Math.floor(i / 2) * 50; // leaves room for descenders (y, p, g) above the percentage
    const pct = `${(share * 100).toFixed(share < 0.1 ? 1 : 0)}%`;
    let name = l.name;
    const ns = layoutText(name).w * 3 <= 180 ? 3 : 2;
    while (layoutText(name).w * ns > 180) name = `${name.slice(0, -2)}.`;
    right += `<rect x="${x}" y="${y}" width="18" height="18" fill="${C.line}"/><rect x="${x + 3}" y="${y + 3}" width="12" height="12" fill="${col}"/>`
      + pixelText(name, { x: x + 28, y: y - 3 + (ns === 2 ? 4 : 0), s: ns, color: C.text })
      + pixelText(pct, { x: x + 28, y: y + 27, s: 2, color: C.textSoft });
  });
  if (!top.length) right += pixelText('no public code yet ~', { x: lx, y: 160, s: 3, color: C.textSoft });

  const dot = (c) => (c === '·' ? C.pink3 : null);
  right += pixelText(`· BEST STREAK: ${st.longest} DAYS`, { x: lx, y: 298, s: 2, color: C.textSoft, colorFor: dot })
    + pixelText(`· PUBLIC REPOS: ${st.repos}`, { x: lx, y: 320, s: 2, color: C.textSoft, colorFor: dot });
  const demoTag = demo ? pixelText('PREVIEW DATA ~ UPDATES AFTER FIRST RUN', { x: 40, y: 334, s: 2, color: C.pink3 }) : '';
  const body = panel(8, 20, 245, 85, 4)
    + tabHtml('★ PLAYER STATS ★')
    + `<rect x="498" y="60" width="3" height="250" fill="${C.frameSoft}"/>`
    + left + right
    + shark({ x: 870, y: 290, s: 2 })
    + demoTag;
  return svgDoc({
    w: 1000, h: 372, body, style: sharkStyle(2),
    title: demo ? 'GitHub stats (preview data)' : `GitHub stats for ${st.login}`,
    desc: rows.map(([, l, v]) => `${l}: ${v}`).join(', ') + `. Top languages: ${top.map((l) => l.name).join(', ')}`,
  });
}

/** Shown instead of sample numbers if the very first fetch fails. */
function renderPending() {
  const msg = 'stats are on their way ~ check the Actions tab';
  const mw = layoutText(msg).w * 3;
  const body = panel(8, 20, 245, 85, 4) + tabHtml('★ PLAYER STATS ★')
    + shark({ x: 412, y: 104, s: 4, eyes: 'sleep' })
    + pixelText(msg, { x: 500 - mw / 2, y: 240, s: 3, color: C.textSoft });
  return svgDoc({ w: 1000, h: 372, body, style: sharkStyle(4), title: 'GitHub stats (pending)', desc: msg });
}

/** Stand-in for the contribution snake until the workflow has run once. */
function snakePlaceholder(dark) {
  const levels = dark ? ['#121A3A', '#1D3A70', '#2A6FB0', '#3CCBF4', '#7DE6FF'] : ['#E4EAF7', '#BDF5FF', '#7DE6FF', '#3CCBF4', '#2A86D1'];
  let seed = 7;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  let cells = '';
  for (let wk = 0; wk < 53; wk++) for (let d = 0; d < 7; d++) {
    const v = rand();
    const lvl = v < 0.45 ? 0 : v < 0.7 ? 1 : v < 0.85 ? 2 : v < 0.95 ? 3 : 4;
    cells += `<rect x="${16 + wk * 16}" y="${16 + d * 16}" width="12" height="12" rx="2" fill="${levels[lvl]}"/>`;
  }
  const msg = 'sucipto hatches the snake after the first workflow run ♥';
  const mw = layoutText(msg).w * 2;
  const label = `<rect x="${440 - mw / 2 - 12}" y="62" width="${mw + 24}" height="32" fill="${dark ? C.panel2 : '#ffffff'}" stroke="${C.cyan3}" stroke-width="3"/>`
    + pixelText(msg, { x: 440 - mw / 2, y: 71, s: 2, color: dark ? C.text : '#1B2347', colorFor: (c) => (c === '♥' ? C.pink4 : null) });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="880" height="144" viewBox="0 0 880 144" shape-rendering="crispEdges"><title>Contribution snake (placeholder)</title>${cells}${label}</svg>\n`;
}

async function main() {
  mkdirSync(outDir, { recursive: true });
  const arg = process.argv[2];
  if (arg === '--demo') {
    writeFileSync(join(outDir, 'stats.svg'), renderStats(DEMO, { demo: true }));
    for (const dark of [false, true]) {
      const f = join(outDir, dark ? 'snake-dark.svg' : 'snake.svg');
      if (!existsSync(f) || readFileSync(f, 'utf8').includes('placeholder')) writeFileSync(f, snakePlaceholder(dark));
    }
    console.log('✓ generated/ demo files written');
    return;
  }
  const login = arg || process.env.GH_LOGIN;
  const token = process.env.GITHUB_TOKEN;
  if (!login || !token) throw new Error('usage: GITHUB_TOKEN=... node scripts/stats.mjs <login>');
  try {
    const st = await fetchStats(login, token);
    writeFileSync(join(outDir, 'stats.svg'), renderStats(st));
    console.log(`✓ generated/stats.svg for ${esc(st.login)}: ${st.contributions} contributions, ${st.languages.length} languages`);
  } catch (err) {
    // Keep the last real card; never leave the sample numbers up.
    const f = join(outDir, 'stats.svg');
    if (!existsSync(f) || /preview data|pending/.test(readFileSync(f, 'utf8'))) writeFileSync(f, renderPending());
    // Shown as an error note on the Actions run; the step itself still passes so the snake + save steps run.
    console.error(`::error::stats not updated — ${err.message}`);
  }
}

main().catch((e) => { console.error(e.message); process.exit(1); });
