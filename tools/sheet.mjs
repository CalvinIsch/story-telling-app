// Render a piece of artwork to a PNG so a new character or prop can be looked at before it goes in a scene.
//
//   node tools/sheet.mjs "ART.put('x', 400, 800, 1, ART.bob()) + ART.put('y', 900, 800, 1, ART.al())" .qa/sheet.png
//   node tools/sheet.mjs "PROPS.sky('g-day') + PROPS.tree(800, 700, 1.2, 'round')" .qa/tree.png "#ffffff"
//
// The expression is JavaScript that returns SVG markup for the 1600 x 900 stage. ART and PROPS are loaded.
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const [expr, out = '.qa/sheet.png', bg = '#dff1f5'] = process.argv.slice(2);
if (!expr) { console.log('usage: node tools/sheet.mjs "<expression returning SVG markup>" [out.png] [background]'); process.exit(1); }
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const html = `<!doctype html><meta charset="utf-8"><style>${read('engine/engine.css')} html,body{background:${bg}}</style>
<div id="frame"><div id="stage" style="background:${bg}"><svg id="svg" viewBox="0 0 1600 900"><defs id="defs"></defs><g id="art"></g></svg></div></div>
<script>${read('library/art.js')}</script><script>${read('library/props.js')}</script>
<script>document.getElementById('defs').innerHTML = PROPS.DEFS; document.getElementById('art').innerHTML = (function () { return ${expr}; })();</script>`;
const outPath = path.resolve(ROOT, out);
fs.mkdirSync(path.dirname(outPath), { recursive: true });
const tmp = path.join(path.dirname(outPath), '_sheet.html');
fs.writeFileSync(tmp, html);
const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio'] });
const page = await browser.newPage({ viewport: { width: 1600, height: 900 } });
const errs = [];
page.on('pageerror', e => errs.push(e.message));
await page.goto('file://' + tmp);
await page.waitForTimeout(300);
await page.screenshot({ path: outPath });
await browser.close();
fs.unlinkSync(tmp);
console.log(errs.length ? 'errors: ' + errs.join('; ') : 'wrote ' + path.relative(ROOT, outPath));
