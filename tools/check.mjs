// Play an episode (or one scene of it) in a hidden browser, fast-forwarded, tapping everything
// automatically, and save screenshots so the pictures can be reviewed without watching in real time.
//
//   node tools/check.mjs 01-bob-and-al              whole episode at 4x, a frame every 2.5 s
//   node tools/check.mjs 01-bob-and-al gate 3 2000  one scene at 3x, a frame every 2 s
//   node tools/check.mjs 01-bob-and-al all 1 0 sound   real speed, sound decoded, no frames (timing run)
//
// Frames land in .qa/<episode>/. It prints the scene changes, the running time and any browser errors.
// First use: (cd tools && npm install). It drives the Google Chrome that is already installed.
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const [ep, scene = 'all', rate = '4', every = '2500', sound = 'mute'] = process.argv.slice(2);
if (!ep) { console.log('usage: node tools/check.mjs <episode-folder> [scene|all] [rate] [frameEveryMs] [sound|mute]'); process.exit(1); }
const script = JSON.parse(fs.readFileSync(path.join(ROOT, 'episodes', ep, 'script.json'), 'utf8'));
const file = path.join(ROOT, 'dist', script.slug + '.html');
const outDir = path.join(ROOT, '.qa', ep);
fs.mkdirSync(outDir, { recursive: true });
for (const f of fs.readdirSync(outDir)) if (f.startsWith(scene + '-')) fs.unlinkSync(path.join(outDir, f));

const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required'] });
const page = await browser.newPage({ viewport: { width: 1600, height: 900 } });
const errs = [];
page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); });
page.on('pageerror', e => errs.push('PAGEERROR ' + e.message + '\n' + (e.stack || '').split('\n').slice(0, 4).join('\n')));
const q = (scene === 'all' ? '' : `scene=${scene}&stop=${scene}&`) + `auto&rate=${rate}` + (sound === 'sound' ? '' : '&mute');
const t0 = Date.now();
await page.goto('file://' + file + '?' + q);
const step = +every > 0 ? +every : 1000;
let n = 0, done = false, last = '';
while (!done && Date.now() - t0 < 600000) {
  await page.waitForTimeout(step);
  const st = await page.evaluate(() => ({ stopped: document.documentElement.dataset.kbStopped || '', done: document.documentElement.dataset.kbDone || '', s: window.KB.state() }));
  if (st.s.scene !== last) { console.log(`  ${(st.s.clock / 1000).toFixed(1).padStart(6)}s  ${st.s.scene}`); last = st.s.scene; }
  if (+every > 0) { n++; await page.screenshot({ path: path.join(outDir, `${scene}-${String(n).padStart(2, '0')}.png`) }); }
  done = scene === 'all' || scene === script.lastScene ? !!st.done : st.stopped === scene;
}
const st = await page.evaluate(() => window.KB.state());
console.log(`  finished: ${done}   story clock: ${(st.clock / 1000).toFixed(1)}s (${(st.clock / 60000).toFixed(2)} min)   sound: ${st.audio ? st.clips + ' voice clips decoded' : 'off'}   frames: ${n} in .qa/${ep}/`);
console.log(errs.length ? '  BROWSER MESSAGES:\n' + [...new Set(errs)].join('\n') : '  no browser errors');
await browser.close();
process.exit(done && !errs.some(e => e.startsWith('PAGEERROR') || e.startsWith('error')) ? 0 : 1);
