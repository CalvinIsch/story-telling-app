// Build the home page, dist/index.html: the app name at the top and one card per finished episode below it.
//
//   node tools/home.mjs
//
// Every episodes/NN-*/ folder whose dist/<slug>.html exists gets a card, in folder order. The thumbnail is a
// screenshot of that episode's title screen, taken in a hidden browser and inlined, so index.html stays one
// file that works by double-clicking it. The cards link to the episode files sitting next to it in dist/.
// Run it again after adding or rebuilding an episode.
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const APP_NAME = 'Tell me about...';
const TAGLINE = 'A mostly true story';   // shown under the name

const eps = fs.readdirSync(path.join(ROOT, 'episodes'))
  .filter(d => /^\d+-/.test(d)).sort()
  .map(d => {
    const script = JSON.parse(fs.readFileSync(path.join(ROOT, 'episodes', d, 'script.json'), 'utf8'));
    return { dir: d, slug: script.slug, title: script.title, file: path.join(ROOT, 'dist', script.slug + '.html') };
  })
  .filter(e => fs.existsSync(e.file));

// Rough running time: spoken lines plus their pauses, plus a little for taps and music.
for (const e of eps) {
  const p = path.join(ROOT, 'episodes', e.dir, 'build', 'data.json');
  if (!fs.existsSync(p)) continue;
  const lines = Object.values(JSON.parse(fs.readFileSync(p, 'utf8')).lines);
  const min = lines.reduce((t, l) => t + l.dur + (l.pause || 0) / 1000, 0) / 60 * 1.15;
  e.minutes = Math.max(1, Math.round(min));
}

const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio'] });
const page = await browser.newPage({ viewport: { width: 800, height: 450 } });
for (const e of eps) {
  await page.goto('file://' + e.file + '?scene=title&stop=title&mute');
  await page.waitForTimeout(1800);   // let the title scene fade in
  // Hide the player's own buttons so the thumbnail is just the picture.
  await page.addStyleTag({ content: '#stage > :not(#svg) { display: none !important; }' });
  const shot = await page.locator('#stage').screenshot({ type: 'jpeg', quality: 82 });
  e.thumb = 'data:image/jpeg;base64,' + shot.toString('base64');
  console.log('  thumbnail: ' + e.title);
}
await browser.close();

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
// A stack of three books, with a green ribbon bookmark hanging out of the middle one.
const ICON = `<svg viewBox="0 0 120 120" aria-hidden="true"><g stroke="#2b2a33" stroke-width="6" stroke-linejoin="round" stroke-linecap="round">
  <rect x="14" y="72" width="92" height="26" rx="5" fill="#c8452f"/><path d="M94 77V93" fill="none" stroke="#fffdf6" stroke-width="5"/>
  <path d="M96 54H109Q117 54 117 62V113L111 106.5 105 113V67Q105 63 101 63H96Z" fill="#2f8a6e" stroke-width="4.5"/>
  <rect x="22" y="46" width="80" height="26" rx="5" fill="#3f7fb5"/><path d="M90 51V67" fill="none" stroke="#fffdf6" stroke-width="5"/>
  <rect x="18" y="20" width="84" height="26" rx="5" fill="#ffd23c"/><path d="M90 25V41" fill="none" stroke="#fffdf6" stroke-width="5"/>
</g></svg>`;

const cards = eps.map(e => `
    <a class="card" href="${esc(e.slug)}.html">
      <div class="thumb"><img src="${e.thumb}" alt="">${e.minutes ? `<span class="len">${e.minutes} min</span>` : ''}</div>
      <div class="title">${esc(e.title)}</div>
    </a>`).join('');

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="apple-mobile-web-app-capable" content="yes">
<title>${esc(APP_NAME)}</title>
<style>
  :root { --ink: #2b2a33; --paper: #fff8ea; --sun: #ffd23c; }
  * { box-sizing: border-box; }
  body {
    margin: 0; min-height: 100vh; background: var(--paper); color: var(--ink);
    font-family: ui-rounded, "SF Pro Rounded", "Arial Rounded MT Bold", "Nunito", "Trebuchet MS", system-ui, sans-serif;
    -webkit-tap-highlight-color: transparent;
  }
  header { display: flex; align-items: center; gap: 18px; padding: 36px 40px 8px; }
  header svg { width: 72px; height: 72px; flex: none; }
  h1 { margin: 0; font-size: clamp(36px, 6vw, 60px); font-weight: 800; letter-spacing: -0.01em; line-height: 1.05; }
  .tagline { margin: 6px 0 0 3px; font-size: clamp(17px, 2.4vw, 24px); font-weight: 700; font-style: italic; color: #6b6878; }
  main {
    display: grid; gap: 32px 24px; padding: 28px 40px 60px;
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  }
  .card { color: inherit; text-decoration: none; display: block; }
  .thumb {
    position: relative; aspect-ratio: 16 / 9; overflow: hidden;
    border-radius: 18px; border: 4px solid var(--ink); background: #dff1f5;
    box-shadow: 0 6px 0 rgba(43, 42, 51, .22);
    transition: transform .2s ease, box-shadow .2s ease;
  }
  .thumb img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .len {
    position: absolute; right: 10px; bottom: 10px; padding: 3px 9px; border-radius: 8px;
    background: rgba(43, 42, 51, .85); color: #fff; font-size: 15px; font-weight: 700;
  }
  .card:hover .thumb, .card:focus-visible .thumb { transform: translateY(-4px); box-shadow: 0 10px 0 rgba(43, 42, 51, .22); }
  .card:active .thumb { transform: translateY(2px); box-shadow: 0 2px 0 rgba(43, 42, 51, .22); }
  .card:focus-visible { outline: none; }
  .card:focus-visible .thumb { outline: 4px solid var(--sun); outline-offset: 4px; }
  .title { margin: 12px 4px 0; font-size: 21px; font-weight: 800; line-height: 1.25; }
  @media (max-width: 600px) {
    header { padding: 24px 20px 4px; gap: 12px; }
    header svg { width: 52px; height: 52px; }
    main { padding: 20px 20px 40px; }
  }
</style>
</head>
<body>
<header>${ICON}<div><h1>${esc(APP_NAME)}</h1><p class="tagline">${esc(TAGLINE)}</p></div></header>
<main>${cards}
</main>
</body>
</html>
`;
fs.writeFileSync(path.join(ROOT, 'dist', 'index.html'), html);
console.log(`wrote dist/index.html with ${eps.length} episode${eps.length === 1 ? '' : 's'}`);
