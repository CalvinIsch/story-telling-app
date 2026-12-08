// Record an episode to an MP4, playing it in real time in a hidden browser with sound.
//
//   node tools/record.mjs 04-three-little-pigs                  picks the first choice wherever there is one
//   node tools/record.mjs 04-three-little-pigs chAway           tap #chAway whenever it is one of the choices
//   node tools/record.mjs 01-bob-and-al "" "videos/x.mp4"       choose where the file goes
//
// It plays like a video for a kid who only watches, Dora style: each tap prompt is spoken, there is a
// short pause, the pointing hand appears, and then the thing is tapped for real (ripple, burst, sound).
// The top-right buttons are hidden. Sound is taken from the page's own Web Audio mix, so it does not
// depend on the computer's speakers. Default output: videos/tell me about/<N> - <Title>.mp4
// Needs ffmpeg on the PATH. Takes as long as the episode plus a few seconds.
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const [ep, picks = '', outArg] = process.argv.slice(2);
if (!ep) { console.log('usage: node tools/record.mjs <episode-folder> [choiceId,choiceId] [out.mp4]'); process.exit(1); }
const script = JSON.parse(fs.readFileSync(path.join(ROOT, 'episodes', ep, 'script.json'), 'utf8'));
const file = path.join(ROOT, 'dist', script.slug + '.html');
const num = parseInt(ep, 10);
const out = path.resolve(outArg || path.join(ROOT, 'videos', 'tell me about', `${isNaN(num) ? '' : num + ' - '}${script.title}.mp4`));
fs.mkdirSync(path.dirname(out), { recursive: true });
const raw = out.replace(/\.mp4$/, '') + '.raw.mp4';

const W = 1920, H = 1080;
const TIMING = { hand: 1200, tap: 2400, tail: 4000 };   // ms after a prompt ends; ms kept after the end card

const browser = await chromium.launch({ channel: 'chrome', headless: true,
  args: ['--autoplay-policy=no-user-gesture-required', '--auto-accept-this-tab-capture', '--mute-audio'] });
const page = await browser.newPage({ viewport: { width: W, height: H } });
const errs = [];
page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
page.on('pageerror', e => errs.push('PAGEERROR ' + e.message));

const sink = fs.createWriteStream(raw);
await page.exposeFunction('__recChunk', b64 => new Promise(res => sink.write(Buffer.from(b64, 'base64'), res)));
await page.exposeFunction('__recLog', s => console.log('  ' + s));

await page.addInitScript(({ picks, TIMING }) => {
  /* One AudioContext made up front. The engine's `new AudioContext()` gets this one, and everything it
     sends to the speakers is also sent to a stream that the recorder takes as its sound track. */
  const Real = window.AudioContext;
  const ctx = new Real({ latencyHint: 'playback', sampleRate: 48000 });
  const dest = ctx.createMediaStreamDestination();
  const connect = AudioNode.prototype.connect;
  AudioNode.prototype.connect = function (t, ...r) { if (t === ctx.destination) connect.call(this, dest); return connect.call(this, t, ...r); };
  window.AudioContext = window.webkitAudioContext = function () { return ctx; };

  window.__recStart = async () => {
    const s = await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: 30 }, audio: false, preferCurrentTab: true });
    const mime = ['video/mp4;codecs=avc1.640028,mp4a.40.2', 'video/webm;codecs=vp9,opus'].find(m => MediaRecorder.isTypeSupported(m));
    const mr = new MediaRecorder(new MediaStream([s.getVideoTracks()[0], dest.stream.getAudioTracks()[0]]),
      { mimeType: mime, videoBitsPerSecond: 16e6, audioBitsPerSecond: 256000 });
    let q = Promise.resolve();
    mr.ondataavailable = e => { q = q.then(async () => {
      const b = new Uint8Array(await e.data.arrayBuffer()); let str = '';
      for (let i = 0; i < b.length; i += 0x8000) str += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000));
      await window.__recChunk(btoa(str));
    }); };
    window.__recStop = () => new Promise(res => { mr.onstop = () => q.then(res); mr.stop(); });
    mr.start(1000);
    return mime;
  };

  /* The watcher: when something is waiting for a tap and nobody is talking, pause, show the hand, tap it. */
  const HAND = '<g class="bounce"><path d="M0 0c-9-28-13-52-12-64 1-12 17-13 20-1l9 38 6-3c8-3 13 0 15 6 9-4 16 0 17 7 9-2 15 4 15 13l-2 34c-1 18-12 30-30 30H24c-12 0-20-6-27-17l-22-35c-7-12 6-22 15-13z" fill="#fff8ea" stroke="#2b2a33" stroke-width="6" stroke-linejoin="round"/></g>';
  let since = null, key = '', hand = null;
  function box(e) {
    const st = document.getElementById('stage').getBoundingClientRect(), b = e.getBoundingClientRect(), k = 1600 / st.width;
    return { cx: (b.left + b.width / 2 - st.left) * k, cy: (b.top + b.height / 2 - st.top) * k, w: b.width * k, h: b.height * k,
             x: b.left + b.width / 2, y: b.top + b.height / 2 };
  }
  function dropHand() { if (hand) { hand.remove(); hand = null; } }
  setInterval(() => {
    if (!window.KB || !document.getElementById('stage')) return;
    const st = window.KB.state();
    if (st.paused) return;
    const started = document.getElementById('controls').classList.contains('on');
    let targets = started ? [...document.querySelectorAll('#world .scene .glow')]
                          : [...document.querySelectorAll('#world .scene #startBtn')];
    const busy = document.querySelector('#caption .w:not(.said)');
    if (!targets.length || busy) { since = null; dropHand(); return; }
    targets.sort((a, b) => (picks.includes(b.id) ? 1 : 0) - (picks.includes(a.id) ? 1 : 0));
    const t = targets[0], k = targets.map(e => e.id).join(',');
    if (k !== key) { since = null; key = k; dropHand(); }
    if (since == null) since = performance.now();
    const idle = performance.now() - since;
    if (idle > TIMING.hand && !hand) {
      const b = box(t);
      hand = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      hand.setAttribute('class', 'kb-hand on'); hand.innerHTML = HAND;
      hand.setAttribute('transform', `translate(${b.cx + b.w * 0.2},${b.cy + b.h * 0.15})`);
      document.getElementById('fx').appendChild(hand);
    }
    if (idle > TIMING.tap) {
      const b = box(t);
      dropHand(); since = null; key = '';
      window.__recLog(`${(st.clock / 1000).toFixed(1).padStart(6)}s  ${st.scene}: tap #${t.id || t.tagName}`);
      const o = { bubbles: true, cancelable: true, clientX: b.x, clientY: b.y, pointerId: 1, pointerType: 'mouse', isPrimary: true };
      t.dispatchEvent(new PointerEvent('pointerdown', o));
      t.dispatchEvent(new PointerEvent('pointerup', o));
    }
  }, 50);

  const css = document.createElement('style');
  css.textContent = '#controls{display:none!important} *{cursor:none!important}';
  document.addEventListener('DOMContentLoaded', () => document.head.appendChild(css));
}, { picks: picks.split(',').filter(Boolean), TIMING });

await page.goto('file://' + file);
await page.waitForTimeout(600);
console.log(`recording ${ep} -> ${path.relative(ROOT, out)}  (${await page.evaluate(() => window.__recStart())})`);
const t0 = Date.now();
let doneAt = 0, last = '';
while (Date.now() - t0 < 15 * 60000) {
  await page.waitForTimeout(250);
  const st = await page.evaluate(() => ({ done: document.documentElement.dataset.kbDone || '', s: window.KB.state() }));
  if (st.s.scene !== last) { console.log(`  ${(st.s.clock / 1000).toFixed(1).padStart(6)}s  scene ${st.s.scene}`); last = st.s.scene; }
  if (st.done && !doneAt) doneAt = Date.now();
  if (doneAt && Date.now() - doneAt > TIMING.tail) break;
}
await page.evaluate(() => window.__recStop());
await new Promise(r => sink.end(r));
await browser.close();
if (!doneAt) errs.push('the episode did not reach its end card');

/* Re-encode at a steady 30 fps, with a short fade at each end. The whole mix is raised to -16 LUFS
   (the page plays at about -22, quieter than other videos) with a limiter catching the odd peak. */
const dur = parseFloat(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', raw]).toString());
const meter = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', raw, '-vn', '-af', 'ebur128', '-f', 'null', '-'], { encoding: 'utf8' }).stderr || '';
const lufs = parseFloat((/Integrated loudness:\s+I:\s+(-?[\d.]+) LUFS/.exec(meter) || [])[1]);
const gain = isFinite(lufs) ? Math.max(0, Math.min(12, -16 - lufs)) : 0;
const fade = `fade=t=in:st=0:d=0.4,fade=t=out:st=${(dur - 1.2).toFixed(2)}:d=1.2`;
const afade = `volume=${gain.toFixed(1)}dB,alimiter=limit=0.84:level=false,afade=t=in:st=0:d=0.3,afade=t=out:st=${(dur - 1.5).toFixed(2)}:d=1.5`;
execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', raw, '-vf', `fps=30,${fade}`, '-af', afade,
  '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k',
  '-movflags', '+faststart', out], { stdio: 'inherit' });
fs.unlinkSync(raw);
console.log(`  wrote ${path.relative(ROOT, out)}  ${(dur / 60).toFixed(2)} min, sound ${lufs} LUFS raised ${gain.toFixed(1)} dB`);
console.log(errs.length ? '  BROWSER MESSAGES:\n  ' + [...new Set(errs)].join('\n  ') : '  no browser errors');
process.exit(errs.length ? 1 : 0);
