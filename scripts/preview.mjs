// Writes preview.html: README.md inside a GitHub-like profile page (light + dark), to check before pushing.
// Usage: node scripts/preview.mjs   then open preview.html in your browser.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const cfg = JSON.parse(readFileSync(join(root, 'profile.config.json'), 'utf8'));
const readme = readFileSync(join(root, 'README.md'), 'utf8').replace(/<!--[\s\S]*?-->/g, '');

const page = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Profile preview · ${cfg.name}</title>
<style>
  :root { --bg: #ffffff; --fg: #1f2328; --muted: #59636e; --border: #d1d9e0; --btn: #f6f8fa; color-scheme: light; }
  @media (prefers-color-scheme: dark) { :root { --bg: #0d1117; --fg: #f0f6fc; --muted: #9198a1; --border: #3d444d; --btn: #212830; color-scheme: dark; } }
  * { box-sizing: border-box; }
  body { margin: 0; background: var(--bg); color: var(--fg); font: 14px/1.5 -apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans", Helvetica, Arial, sans-serif; }
  .top { height: 64px; border-bottom: 1px solid var(--border); }
  .wrap { max-width: 1280px; margin: 0 auto; padding: 24px 32px; display: flex; gap: 24px; }
  aside { width: 296px; flex: none; }
  .avatar { width: 296px; height: 296px; border-radius: 50%; border: 1px solid var(--border); display: grid; place-items: center;
    background: linear-gradient(160deg, #17427f, #0b1f45); font: 700 120px/1 system-ui; color: #7de6ff; }
  h1 { margin: 16px 0 0; font-size: 24px; line-height: 1.25; }
  .login { color: var(--muted); font-size: 20px; font-weight: 300; margin: 0 0 16px; }
  .btn { width: 100%; padding: 5px 16px; border: 1px solid var(--border); border-radius: 6px; background: var(--btn); color: var(--fg); font-weight: 500; }
  main { flex: 1; min-width: 0; }
  .readme { border: 1px solid var(--border); border-radius: 6px; padding: 24px; }
  .readme-head { font-size: 12px; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; margin-bottom: 16px; }
  .readme-head span { color: var(--muted); }
  .markdown-body img { max-width: 100%; box-sizing: content-box; vertical-align: middle; }
  @media (max-width: 1011px) { .wrap { flex-direction: column; } aside { width: auto; } .avatar { width: 120px; height: 120px; font-size: 56px; } }
</style></head>
<body><div class="top"></div>
<div class="wrap">
  <aside><div class="avatar">${cfg.name[0]}</div><h1>${cfg.name}</h1><p class="login">your-username</p><button class="btn">Edit profile</button></aside>
  <main><div class="readme"><div class="readme-head">your-username / README<span>.md</span></div>
    <div class="markdown-body">${readme}</div></div></main>
</div></body></html>
`;
writeFileSync(join(root, 'preview.html'), page);
console.log('✓ preview.html written — open it in your browser');
