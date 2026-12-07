// Renders the 1200x630 social preview images into public/og/: default.png for the site and <id>.png per case study.
// Run `npm run og` after adding a case study or changing a title, then commit the PNGs.
// Uses your installed Chrome through playwright-core; set CHROME_PATH if it lives elsewhere.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.join(root, 'public', 'og');
const { site } = await import('../src/data/site.ts');
const host = 'muhammad-hassan-ubaid.vercel.app';

const font = (pkg, file) => `data:font/woff2;base64,${fs.readFileSync(path.join(root, 'node_modules', pkg, 'files', file)).toString('base64')}`;
const fonts = `
@font-face { font-family: Geist; src: url(${font('@fontsource-variable/geist', 'geist-latin-wght-normal.woff2')}); font-weight: 100 900; }
@font-face { font-family: 'Geist Mono'; src: url(${font('@fontsource/geist-mono', 'geist-mono-latin-400-normal.woff2')}); }
@font-face { font-family: Gulzar; src: url(${font('@fontsource/gulzar', 'gulzar-arabic-400-normal.woff2')}); }`;

// Same {8/3} star as StarPoster.astro
function star(R, n = 8, q = 3, rot = -Math.PI / 2) {
  const r = (R * Math.cos((Math.PI * q) / n)) / Math.cos((Math.PI * (q - 1)) / n);
  return Array.from({ length: 2 * n }, (_, i) => {
    const a = rot + (i * Math.PI) / n, rad = i % 2 ? r : R;
    return `${(200 + rad * Math.cos(a)).toFixed(1)},${(200 + rad * Math.sin(a)).toFixed(1)}`;
  }).join(' ');
}
const starSvg = (size) => `<svg width="${size}" height="${size}" viewBox="0 0 400 400">
  <defs><linearGradient id="sg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F2B65A"/><stop offset="1" stop-color="#D98F1F"/></linearGradient></defs>
  <circle cx="200" cy="200" r="178" fill="none" stroke="#0B0B0C" stroke-opacity=".12"/>
  <polygon points="${star(170)}" fill="url(#sg)" stroke="#0B0B0C" stroke-width="1.5" stroke-linejoin="round"/>
  <polygon points="${star(104, 8, 3, -Math.PI / 2 + Math.PI / 8)}" fill="#1F3A93" stroke="#0B0B0C" stroke-width="1.5" stroke-linejoin="round"/>
  <polygon points="${star(40)}" fill="#FAFAF7" stroke="#0B0B0C" stroke-width="1.5"/></svg>`;
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

const page = (body) => `<!doctype html><html><head><meta charset="utf-8"><style>${fonts}
* { margin: 0; box-sizing: border-box; }
body { width: 1200px; height: 630px; overflow: hidden; background: #FAFAF7; color: #0B0B0C; font-family: Geist; position: relative;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='80' viewBox='0 0 80 80'%3E%3Cg fill='none' stroke='%230B0B0C' stroke-opacity='.06' stroke-width='1'%3E%3Cpath d='M40 0 80 40 40 80 0 40Z'/%3E%3Ccircle cx='40' cy='40' r='18'/%3E%3Cpath d='M0 0 40 40 80 0M0 80 40 40 80 80'/%3E%3C/g%3E%3C/svg%3E"); }
body::after { content: ''; position: absolute; inset: auto 0 0 0; height: 10px; background: #E8A33D; }
.mono { font-family: 'Geist Mono'; text-transform: uppercase; letter-spacing: .2em; font-size: 22px; }
.urdu { font-family: Gulzar; line-height: 2.2; }
</style></head><body>${body}</body></html>`;

const home = page(`
  <div style="position:absolute;left:80px;top:96px;width:640px">
    <p class="mono" style="color:#B87A1E">Product · Growth · Data</p>
    <h1 style="margin-top:28px;font-size:100px;font-weight:600;line-height:1;letter-spacing:-0.035em">Muhammad<br>Hassan</h1>
    <p class="urdu" lang="ur" dir="rtl" style="margin-top:6px;font-size:58px;text-align:left;direction:rtl;width:max-content">${site.urduName}</p>
  </div>
  <p class="mono" style="position:absolute;left:80px;bottom:56px;font-size:20px;color:#5C5C5C;letter-spacing:.12em;text-transform:none">${host}</p>
  <div style="position:absolute;right:70px;top:95px">${starSvg(440)}</div>`);

const caseStudy = (kicker, title) => page(`
  <div style="position:absolute;left:80px;top:80px;width:840px">
    <p class="mono" style="color:#B87A1E">${esc(kicker)}</p>
    <h1 style="margin-top:26px;font-size:${title.length > 48 ? 64 : 72}px;font-weight:600;line-height:1.06;letter-spacing:-0.03em">${esc(title)}</h1>
  </div>
  <div style="position:absolute;left:80px;bottom:52px;display:flex;align-items:center;gap:18px">
    ${starSvg(56)}
    <div><p style="font-size:26px;font-weight:600;letter-spacing:-0.01em">Muhammad Hassan <span style="font-weight:400;color:#5C5C5C">· Case study</span></p>
    <p class="mono" style="margin-top:4px;font-size:17px;color:#5C5C5C;letter-spacing:.12em;text-transform:none">${host}</p></div>
  </div>
  <div style="position:absolute;right:-120px;top:-120px;opacity:.9">${starSvg(400)}</div>`);

// Published case studies, read from frontmatter (same source as the site)
const dir = path.join(root, 'src', 'content', 'projects');
const cases = fs.readdirSync(dir).filter((f) => f.endsWith('.mdx')).map((f) => {
  const fm = fs.readFileSync(path.join(dir, f), 'utf8').replace(/\r\n/g, '\n').match(/^---\n([\s\S]*?)\n---/)?.[1] ?? '';
  const get = (k) => JSON.parse(fm.match(new RegExp(`^${k}:\\s*(".*")\\s*$`, 'm'))?.[1] ?? 'null');
  return { id: f.replace(/\.mdx$/, ''), title: get('title'), kicker: get('kicker'), draft: /^draft:\s*true/m.test(fm) };
}).filter((c) => !c.draft);
for (const c of cases) if (!c.title || !c.kicker) throw new Error(`${c.id}: title or kicker not found in frontmatter`);

fs.mkdirSync(outDir, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
const tab = await browser.newPage({ viewport: { width: 1200, height: 630 } });
for (const [name, html] of [['default', home], ...cases.map((c) => [c.id, caseStudy(c.kicker, c.title)])]) {
  await tab.setContent(html);
  await tab.evaluate(() => document.fonts.ready);
  const overflow = await tab.evaluate(() => [...document.querySelectorAll('h1')].some((h) => h.getBoundingClientRect().bottom > 470));
  if (overflow) throw new Error(`${name}: title runs into the footer; shorten it or lower the font size`);
  await tab.screenshot({ path: path.join(outDir, `${name}.png`) });
  console.log(`og: ${name}.png`);
}
await browser.close();
