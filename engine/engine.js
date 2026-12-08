/* Kid Biographies player engine.
 *
 * An episode calls KB.episode({ title, cast, scenes, notes }) and each scene is an async
 * function that receives the API built by makeApi() below:
 *
 *   await k.scene(svgMarkup)                 crossfade to a new picture (returns at once; set start positions right after)
 *   await k.say('line_id', { actor })        play a voice line, caption it, flap the actor's mouth
 *   await k.to('#thing', { x, y, r, s, o }, ms)   slow tween (offsets from where it was drawn)
 *   await k.ask({ targets, prompt, onHit, onTap })  Dora-style: ask, wait for taps, hint, then carry on anyway
 *                                            (onHit fires the instant of the tap; onTap runs in turn, after the prompt)
 *   k.toy('#deer', fn)                       free-play hotspot that reacts whenever it is tapped
 *   k.sfx('splash')  k.music('intro')  k.ambient('waves')   recorded sounds, with synthesized stand-ins
 *
 * Everything runs on one pausable clock, so pause, skip and restart work mid-sentence.
 * Debug URL switches: ?scene=ID  ?rate=4  ?auto (taps for you)  ?mute  ?nocc
 */
(function () {
  'use strict';
  var SVGNS = 'http://www.w3.org/2000/svg';
  var W = 1600, H = 900;
  var qs = new URLSearchParams(location.search);
  var DEBUG = {
    rate: Math.max(0.25, parseFloat(qs.get('rate')) || 1),
    scene: qs.get('scene'),
    auto: qs.has('auto'),
    mute: qs.has('mute'),
    stop: qs.get('stop') // stop after this scene id (for testing)
  };
  var CANCEL = { cancelled: true };
  var DATA = window.KB_DATA || { lines: {}, audio: {} };
  var HOME = 'index.html';   // the home page, which sits next to every episode in dist/

  /* ------------------------------------------------------------------ DOM */
  var frameEl = document.getElementById('frame');
  frameEl.innerHTML =
    '<div id="stage">' +
    '<svg id="svg" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMid meet" role="img">' +
    '<defs id="defs"></defs><g id="world"></g><g id="fx"></g></svg>' +
    '<div id="caption" aria-live="polite"></div>' +
    '<div id="controls">' +
    '<button id="btnHome" title="All stories" aria-label="All stories"><svg viewBox="0 0 24 24"><path d="M12 2.5L1.5 12H5v9h5.5v-6h3v6H19v-9h3.5z" fill="currentColor"/></svg></button>' +
    '<button id="btnCC" title="Words on or off (C)" aria-label="Words on or off">CC</button>' +
    '<button id="btnBack" title="Start over" aria-label="Start over"><svg viewBox="0 0 24 24"><path d="M12 5V1L6 6l6 5V7a6 6 0 1 1-6 6H4a8 8 0 1 0 8-8z" fill="currentColor"/></svg></button>' +
    '<button id="btnNext" title="Next part (right arrow)" aria-label="Next part"><svg viewBox="0 0 24 24"><path d="M5 4l10 8-10 8zM17 4h3v16h-3z" fill="currentColor"/></svg></button>' +
    '<button id="btnPause" title="Pause (space)" aria-label="Pause"><svg viewBox="0 0 24 24"><path d="M6 4h4v16H6zM14 4h4v16h-4z" fill="currentColor"/></svg></button>' +
    '</div>' +
    '<div id="veil"><div><svg viewBox="0 0 24 24"><path d="M5 3l16 9-16 9z" fill="#2b2a33"/></svg></div></div>' +
    '<div id="notes"><div class="card"><button class="close" aria-label="Close">✕</button><div class="body"></div></div></div>' +
    '</div>';
  var stage = document.getElementById('stage');
  var svg = document.getElementById('svg');
  var defs = document.getElementById('defs');
  var world = document.getElementById('world');
  var fx = document.getElementById('fx');
  var capEl = document.getElementById('caption');
  var controls = document.getElementById('controls');
  var veil = document.getElementById('veil');
  var notesEl = document.getElementById('notes');

  function fit() { stage.style.setProperty('--u', (stage.clientWidth / 100) + 'px'); }
  window.addEventListener('resize', fit); fit();

  function svgEl(markup) {
    var g = document.createElementNS(SVGNS, 'g');
    g.innerHTML = markup;
    return g;
  }
  function stagePoint(clientX, clientY) {
    var r = stage.getBoundingClientRect();
    return { x: (clientX - r.left) / r.width * W, y: (clientY - r.top) / r.height * H };
  }
  function stageBox(e) {
    var b = e.getBoundingClientRect(), r = stage.getBoundingClientRect(), k = W / r.width;
    return { x: (b.left - r.left) * k, y: (b.top - r.top) * k, w: b.width * k, h: b.height * k,
             cx: (b.left + b.width / 2 - r.left) * k, cy: (b.top + b.height / 2 - r.top) * k };
  }

  /* ---------------------------------------------------------------- clock */
  var clock = 0, paused = false, lastT = 0, runId = 0;
  var waiters = new Set(), tickers = new Set(), cancels = new Set();
  function frame(t) {
    var dt = Math.min(250, t - (lastT || t)); lastT = t;
    if (!paused) {
      clock += dt * DEBUG.rate;
      waiters.forEach(function (w) { if (clock >= w.t) { waiters.delete(w); w.res(); } });
      tickers.forEach(function (f) { f(clock); });
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  function rawWait(ms) {
    return new Promise(function (res, rej) { waiters.add({ t: clock + ms, res: res, rej: rej }); });
  }
  /* A promise that rejects with CANCEL if the scene is skipped while it is pending. */
  function guarded(executor, onCancel) {
    return new Promise(function (res, rej) {
      var c = function () { cancels.delete(c); try { onCancel && onCancel(); } catch (e) {} rej(CANCEL); };
      cancels.add(c);
      executor(function (v) { cancels.delete(c); res(v); });
    });
  }
  function cancelAll() {
    runId++;
    waiters.forEach(function (w) { w.rej(CANCEL); }); waiters.clear();
    Array.from(cancels).forEach(function (c) { c(); }); cancels.clear();
    tickers.clear();
    tickers.add(capTicker);
    fx.innerHTML = '';
    caption.hide(true);
    talking = 0; if (ctx) { stopSounds(false); setDuck(false); }
  }
  window.addEventListener('unhandledrejection', function (ev) { if (ev.reason === CANCEL) ev.preventDefault(); });

  /* ---------------------------------------------------------------- audio */
  var ctx = null, master = null, buffers = {}, samples = {}, decoded = false;
  var sfxBus = null, musicBus = null, duck = null, live = new Set(), musicNow = null, ambientNow = null, talking = 0;
  var MIX = { sfx: 0.55, music: 0.5, ducked: 0.28 };
  function unlock() {
    if (ctx || DEBUG.mute) return;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
      master = ctx.createGain(); master.gain.value = 1; master.connect(ctx.destination);
      sfxBus = ctx.createGain(); sfxBus.gain.value = MIX.sfx; sfxBus.connect(master);
      duck = ctx.createGain(); duck.gain.value = 1; duck.connect(master);
      musicBus = ctx.createGain(); musicBus.gain.value = MIX.music; musicBus.connect(duck);
      // On iPhone and iPad this keeps the voices audible when the ring switch is on silent.
      if (navigator.audioSession) { try { navigator.audioSession.type = 'playback'; } catch (e) {} }
      var b = ctx.createBuffer(1, 1, 22050), s = ctx.createBufferSource();
      s.buffer = b; s.connect(ctx.destination); s.start(0);
      if (ctx.state === 'suspended') ctx.resume();
    } catch (e) { ctx = null; }
  }
  window.addEventListener('pointerdown', unlock, true);
  window.addEventListener('keydown', unlock, true);

  function decodeB64(b64) {
    var bin = atob(b64), u8 = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    return new Promise(function (res, rej) {
      var p = ctx.decodeAudioData(u8.buffer, res, rej);
      if (p && p.catch) p.catch(rej);
    });
  }
  function loadAudio() {
    if (decoded || !ctx) return Promise.resolve();
    decoded = true;
    var ids = Object.keys(DATA.audio || {}), fx = Object.keys(DATA.sfx || {});
    return Promise.all(ids.map(function (id) {
      return decodeB64(DATA.audio[id]).then(function (buf) { buffers[id] = buf; },
        function () { console.warn('Could not decode voice line', id); });
    }).concat(fx.map(function (id) {
      return decodeB64(DATA.sfx[id]).then(function (buf) { samples[id] = buf; },
        function () { console.warn('Could not decode sound', id); });
    })));
  }
  /* Play a recorded sound. Returns a handle with stop(fadeMs). */
  function playSample(name, o, bus) {
    o = o || {};
    var src = ctx.createBufferSource(), g = ctx.createGain(), t = ctx.currentTime, vol = o.gain == null ? 1 : o.gain;
    src.buffer = samples[name]; src.loop = !!o.loop; src.playbackRate.value = (o.rate || 1) * DEBUG.rate;
    if (o.fadeIn) { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + o.fadeIn / 1000); } else g.gain.value = vol;
    src.connect(g); g.connect(bus || sfxBus);
    var h = { name: name, loop: !!o.loop, stop: function (fade) {
      live.delete(h);
      try {
        var now = ctx.currentTime, f = (fade || 60) / 1000;
        g.gain.cancelScheduledValues(now); g.gain.setValueAtTime(Math.max(0.0001, g.gain.value), now);
        g.gain.linearRampToValueAtTime(0.0001, now + f); src.stop(now + f + 0.05);
      } catch (e) {}
    } };
    src.onended = function () { live.delete(h); };
    live.add(h);
    src.start(t + (o.delay || 0) / 1000, o.offset || 0);
    if (o.dur) h._t = setTimeout(function () { h.stop(o.fadeOut || 250); }, o.dur / DEBUG.rate + (o.delay || 0));
    return h;
  }
  function setDuck(on) {
    if (!duck) return;
    var now = ctx.currentTime;
    duck.gain.cancelScheduledValues(now); duck.gain.setValueAtTime(duck.gain.value, now);
    duck.gain.linearRampToValueAtTime(on ? MIX.ducked : 1, now + (on ? 0.25 : 0.7));
  }
  function stopSounds(keepMusic) {
    live.forEach(function (h) { if (!(keepMusic && h === musicNow)) { clearTimeout(h._t); h.stop(80); } });
    if (!keepMusic) musicNow = null;
    ambientNow = null;
  }
  function tone(type, f0, f1, t0, dur, gain) {
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t0);
    if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + dur + 0.02);
  }
  function noise(t0, dur, gain, fStart, fEnd, q) {
    var n = Math.floor(ctx.sampleRate * dur), buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
    for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    var s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = buf; f.type = 'bandpass'; f.Q.value = q || 0.9;
    f.frequency.setValueAtTime(fStart, t0); f.frequency.exponentialRampToValueAtTime(fEnd, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain, t0 + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    s.connect(f); f.connect(g); g.connect(master); s.start(t0);
  }
  /* Small synthesized sound effects, kept quiet so they sit under the voices. */
  function sfx(name, o) {
    if (!ctx || ctx.state !== 'running') return null;
    if (samples[name]) return playSample(name, o);
    var t = ctx.currentTime + 0.01 + ((o && o.delay) || 0) / 1000;
    if (name === 'pop') tone('sine', 420, 760, t, 0.09, 0.10);
    else if (name === 'ding') { tone('sine', 1047, 1047, t, 0.22, 0.08); tone('sine', 1319, 1319, t + 0.11, 0.22, 0.08); tone('sine', 1568, 1568, t + 0.22, 0.34, 0.08); }
    else if (name === 'splash') noise(t, 0.45, 0.10, 1500, 380, 0.7);
    else if (name === 'whoosh') noise(t, 0.5, 0.045, 300, 1800, 1.2);
    else if (name === 'boing') tone('triangle', 180, 420, t, 0.22, 0.09);
    else if (name === 'tick') tone('square', 900, 900, t, 0.03, 0.03);
    else if (name === 'thud') { tone('sine', 150, 46, t, 0.2, 0.3); noise(t, 0.07, 0.12, 900, 200, 0.8); }
    else if (name === 'knock') { tone('triangle', 420, 190, t, 0.08, 0.2); noise(t, 0.04, 0.1, 2400, 900, 1.5); }
    else if (name === 'tink') { tone('sine', 2400, 2300, t, 0.3, 0.07); tone('sine', 3620, 3500, t, 0.2, 0.04); }
    else if (name === 'sparkle') { tone('sine', 1568, 1568, t, 0.14, 0.06); tone('sine', 2093, 2093, t + 0.07, 0.14, 0.06); tone('sine', 2637, 2637, t + 0.14, 0.14, 0.06); tone('sine', 3136, 3136, t + 0.21, 0.3, 0.06); }
    else if (name === 'idea') { tone('sine', 1319, 1319, t, 0.5, 0.09); tone('sine', 1976, 1976, t + 0.02, 0.6, 0.06); }
    else if (name === 'uhoh') { tone('triangle', 392, 392, t, 0.16, 0.09); tone('triangle', 294, 294, t + 0.18, 0.3, 0.09); }
    return null;
  }

  /* -------------------------------------------------------------- caption */
  var capOn = !qs.has('nocc'), capIdleSince = 0, capActive = false;
  var caption = {
    line: null, spans: [],
    show: function (line, who) {
      this.line = line; this.spans = [];
      capEl.innerHTML = '';
      capEl.style.setProperty('--who', (who && who.color) || '#5c6b78');
      if (who && who.name) {
        var tag = document.createElement('span'); tag.className = 'who'; tag.textContent = who.name;
        capEl.appendChild(tag);
      }
      var self = this;
      (line.words || []).forEach(function (w, i) {
        var sp = document.createElement('span'); sp.className = 'w'; sp.textContent = w[0];
        capEl.appendChild(sp); self.spans.push(sp);
        if (i < line.words.length - 1) capEl.appendChild(document.createTextNode(' '));
      });
      capActive = true;
      capEl.classList.toggle('hidden', !capOn);
      capEl.classList.add('on');
    },
    mark: function (t) {
      var ws = this.line ? this.line.words : [];
      for (var i = 0; i < this.spans.length; i++) {
        var c = this.spans[i].classList;
        c.toggle('now', t >= ws[i][1] && t < ws[i][2]);
        c.toggle('said', t >= ws[i][2]);
      }
    },
    finish: function () {
      this.spans.forEach(function (s) { s.classList.remove('now'); s.classList.add('said'); });
      capActive = false; capIdleSince = clock;
    },
    hide: function (now) { capEl.classList.remove('on'); if (now) { capActive = false; } }
  };
  function capTicker() { if (!capActive && capEl.classList.contains('on') && clock - capIdleSince > 1400) caption.hide(); }
  tickers.add(capTicker);

  function envAt(line, t) {
    var env = line.env; if (!env) return 0;
    var f = t * 30, i = Math.floor(f);
    if (i < 0 || i >= env.length) return 0;
    var a = +env[i], b = +(env[i + 1] || 0), v = (a + (b - a) * (f - i)) / 9;
    return v < 0.08 ? 0 : 0.25 + 0.75 * v;
  }

  /* ------------------------------------------------------------ transforms */
  var tf = new WeakMap();
  function getT(e) {
    var t = tf.get(e);
    if (!t) { t = { x: 0, y: 0, r: 0, s: 1, sx: 1, sy: 1, o: e.style.opacity === '' ? 1 : +e.style.opacity }; tf.set(e, t); }
    return t;
  }
  function tstr(t) {
    return 'translate(' + t.x + 'px,' + t.y + 'px) rotate(' + t.r + 'deg) scale(' + (t.s * t.sx) + ',' + (t.s * t.sy) + ')';
  }

  /* ------------------------------------------------------------ episode */
  var EP = null, sceneIndex = 0, curScene = null;

  function makeApi(run) {
    function alive() { if (run !== runId) throw CANCEL; }
    function el(target) {
      if (!target) return null;
      if (typeof target !== 'string') return target;
      return (curScene && curScene.querySelector(target)) || svg.querySelector(target);
    }
    function all(sel) { return Array.from((curScene || svg).querySelectorAll(sel)); }

    var k = {
      W: W, H: H, debug: DEBUG, el: el, all: all, sfx: sfx, stageBox: stageBox,

      wait: function (ms) { alive(); return rawWait(ms); },

      /* Crossfade to a new picture. */
      scene: function (markup, ms) {
        alive();
        var g = svgEl(markup); g.setAttribute('class', 'scene');
        var old = curScene;
        ambientNow = null;
        live.forEach(function (h) { if (h.loop && h !== musicNow) h.stop(900); });
        world.appendChild(g); curScene = g;
        if (!old) return Promise.resolve();
        var a = g.animate([{ opacity: 0 }, { opacity: 1 }], { duration: ms || 900, easing: 'ease-in-out' });
        a.playbackRate = DEBUG.rate;
        a.onfinish = a.oncancel = function () { old.remove(); };
        return Promise.resolve();   // do not wait: whatever the scene sets up next happens before the first visible frame
      },

      set: function (target, props) {
        var e = el(target); if (!e) return e;
        var t = getT(e);
        for (var p in props) t[p] = props[p];
        e.style.transform = tstr(t);
        if ('o' in props) e.style.opacity = t.o;
        return e;
      },

      /* Tween position (x, y), rotation (r), scale (s, sx, sy) and opacity (o). */
      to: function (target, props, ms, ease) {
        alive();
        var e = el(target);
        if (!e) { console.warn('to(): nothing matches', target); return Promise.resolve(); }
        var t = getT(e), from = { transform: tstr(t), opacity: t.o };
        for (var p in props) t[p] = props[p];
        var end = { transform: tstr(t), opacity: t.o };
        var a = e.animate([from, end], { duration: ms || 900, easing: ease || 'ease-in-out', fill: 'both' });
        a.playbackRate = DEBUG.rate;
        var commit = function () { e.style.transform = end.transform; e.style.opacity = end.opacity; a.cancel(); };
        return guarded(function (res) { a.onfinish = function () { commit(); res(); }; }, commit);
      },

      cls: function (target, name, on) { var e = el(target); if (e) e.classList.toggle(name, on !== false); return e; },

      /* Speak a line: audio, caption with word-by-word highlight, and mouth flap on `actor`. */
      say: function (id, opts) {
        alive();
        opts = opts || {};
        var line = DATA.lines[id];
        if (!line) { console.error('No such line:', id); return Promise.resolve(); }
        var who = (EP.cast && EP.cast[line.who]) || {};
        var actor = opts.actor ? el(opts.actor) : null;
        var mouth = actor ? actor.querySelector('.mouth-open') : null;
        var smile = actor ? actor.querySelector('.mouth-closed') : null;
        var src = null, t0ctx = 0, t0clock = clock;
        /* cues: [[word, fn], ...] fire as each word is reached, matched in order through the line */
        var cues = [], from = 0;
        (opts.cues || []).forEach(function (c) {
          var want = String(c[0]).toLowerCase();
          for (var i = from; i < line.words.length; i++) {
            if (line.words[i][0].toLowerCase().replace(/[^a-z0-9']/g, '') === want) { cues.push({ t: line.words[i][1], fn: c[1] }); from = i + 1; return; }
          }
          console.warn('cue word not found in', id, ':', c[0]); cues.push({ t: line.dur * 0.5, fn: c[1] });
        });
        caption.show(line, who);
        if (++talking === 1) setDuck(true);
        if (actor) actor.classList.add('talking');
        var tick = function () {
          var pos = src ? (ctx.currentTime - t0ctx) * DEBUG.rate : (clock - t0clock) / 1000;
          caption.mark(pos);
          while (cues.length && pos >= cues[0].t) { try { cues.shift().fn(); } catch (e) { if (e !== CANCEL) console.error(e); } }
          if (mouth) {
            var v = envAt(line, pos);
            mouth.style.transform = 'scaleY(' + v.toFixed(3) + ')';
            if (smile) smile.style.opacity = v > 0.1 ? 0 : 1;
          }
        };
        var done = function () {
          tickers.delete(tick);
          if (mouth) mouth.style.transform = 'scaleY(0)';
          if (smile) smile.style.opacity = 1;
          if (actor) actor.classList.remove('talking');
          caption.finish();
          if (--talking <= 0) { talking = 0; setDuck(false); }
        };
        tickers.add(tick);
        var playing;
        if (ctx && buffers[id]) {
          src = ctx.createBufferSource(); src.buffer = buffers[id];
          src.playbackRate.value = DEBUG.rate; src.connect(master);
          t0ctx = ctx.currentTime; src.start();
          playing = guarded(function (res) { src.onended = function () { res(); }; },
            function () { try { src.onended = null; src.stop(); } catch (e) {} });
        } else {
          playing = rawWait(line.dur * 1000);
        }
        var pause = opts.pause != null ? opts.pause : (line.pause != null ? line.pause : 380);
        return playing.then(function () { done(); alive(); return rawWait(pause); },
          function (e) { done(); throw e; });
      },

      hush: function () { caption.hide(true); },

      /* Background music. Ducks under speech by itself. */
      music: function (name, o) {
        if (!ctx || !samples[name]) return;
        if (musicNow) musicNow.stop(600);
        musicNow = playSample(name, o || { fadeIn: 300 }, musicBus);
      },
      musicStop: function (fade) { if (musicNow) { musicNow.stop(fade || 1500); musicNow = null; } },
      /* A quiet looping bed (waves, crowd). Replaced by the next ambient() and stopped on scene change. */
      ambient: function (name, gain) {
        if (ambientNow) { ambientNow.stop(900); ambientNow = null; }
        if (!ctx || !name || !samples[name]) return;
        ambientNow = playSample(name, { loop: true, gain: gain == null ? 0.25 : gain, fadeIn: 900 });
      },

      /* Ask the viewer to tap something. Carries on by itself if nobody does. */
      ask: function (o) {
        alive();
        var els = [].concat(o.targets).map(el).filter(Boolean);
        var remaining = els.slice(), queue = [], count = 0;
        var hintAfter = o.hintAfter || 4500, nudgeAfter = o.nudgeAfter || 9000, autoAfter = o.autoAfter || 15000;
        var rings = svgEl(''); rings.setAttribute('class', 'kb-rings'); fx.appendChild(rings);
        var hand = null;
        var ringFor = new Map();
        els.forEach(function (e) {
          e.classList.add('tappable', 'glow');
          var r = document.createElementNS(SVGNS, 'ellipse');
          r.setAttribute('fill', 'none'); r.setAttribute('stroke', '#ffd23c'); r.setAttribute('stroke-width', '7');
          r.setAttribute('stroke-dasharray', '4 16'); r.setAttribute('stroke-linecap', 'round');
          r.setAttribute('pointer-events', 'none');
          rings.appendChild(r); ringFor.set(e, r);
        });
        var layout = function (now) {
          ringFor.forEach(function (r, e) {
            var b = stageBox(e), pulse = 1 + 0.05 * Math.sin(now / 260);
            r.setAttribute('cx', b.cx); r.setAttribute('cy', b.cy);
            r.setAttribute('rx', (b.w / 2 + 20) * pulse); r.setAttribute('ry', (b.h / 2 + 20) * pulse);
            r.setAttribute('stroke-dashoffset', (now / 40) % 20);
          });
          if (hand && remaining.length) {
            var hb = stageBox(remaining[0]);
            hand.setAttribute('transform', 'translate(' + (hb.cx + hb.w * 0.2) + ',' + (hb.cy + hb.h * 0.15) + ')');
          }
        };
        tickers.add(layout);
        var hit = function (e) {
          var i = remaining.indexOf(e); if (i < 0) return;
          remaining.splice(i, 1);
          e.classList.remove('glow');
          var r = ringFor.get(e); if (r) { r.remove(); ringFor.delete(e); }
          var b = stageBox(e); burst(b.cx, b.cy);
          sfx(remaining.length && !o.any ? 'pop' : 'ding');
          if (hand) { hand.remove(); hand = null; }
          if (o.onHit) { try { o.onHit(e); } catch (err) { if (err !== CANCEL) console.error(err); } }
          queue.push(e);
        };
        var handlers = els.map(function (e) {
          var h = function (ev) { ev.preventDefault(); ev.stopPropagation(); hit(e); };
          e.addEventListener('pointerdown', h); return h;
        });
        var cleanup = function () {
          tickers.delete(layout); rings.remove(); if (hand) hand.remove();
          els.forEach(function (e, i) { e.removeEventListener('pointerdown', handlers[i]); e.classList.remove('tappable', 'glow'); });
        };
        var waitForTap = function () {
          var t0 = clock, nudged = false, tick;
          return guarded(function (res) {
            tick = function () {
              if (queue.length) { tickers.delete(tick); res('tap'); return; }
              var idle = clock - t0;
              if (!hand && idle > hintAfter && remaining.length) {
                hand = svgEl(HAND); hand.setAttribute('class', 'kb-hand on'); fx.appendChild(hand);
              }
              if (o.nudge && !nudged && !o._nudged && idle > nudgeAfter) { o._nudged = nudged = true; tickers.delete(tick); res('nudge'); return; }
              if (idle > autoAfter || (DEBUG.auto && idle > 450)) hit(remaining[0]);
            };
            tickers.add(tick);
          }, function () { tickers.delete(tick); });
        };
        var loop = function () {
          if (count >= (o.any ? 1 : els.length)) return Promise.resolve();
          var next = queue.length ? Promise.resolve('tap') : waitForTap();
          return next.then(function (why) {
            alive();
            if (why === 'nudge') return k.say(o.nudge, { actor: o.nudgeActor }).then(loop);
            var e = queue.shift(); count++;
            var p = o.onTap ? o.onTap(e, count, els.length) : null;
            return Promise.resolve(p).then(loop);
          });
        };
        var start = o.prompt ? k.say(o.prompt, o.promptOpts) : Promise.resolve();
        return start.then(loop).then(function () { cleanup(); }, function (e) { cleanup(); throw e; });
      },

      /* A hotspot that reacts every time it is tapped. Does not hold up the story. */
      toy: function (target, fn) {
        var e = el(target); if (!e) return;
        var busy = false;
        e.classList.add('tappable');
        e.addEventListener('pointerdown', function () {
          if (busy || run !== runId || e.classList.contains('glow')) return;
          busy = true; sfx('pop');
          Promise.resolve().then(function () { return fn(e); }).then(function () { busy = false; }, function () { busy = false; });
        });
      },

      /* Title card: wait (forever) for the first tap, which also unlocks sound. */
      start: function (target) {
        alive();
        var e = el(target);
        e.classList.add('tappable');
        return guarded(function (res) {
          var go = function () { e.removeEventListener('pointerdown', go); unlock(); sfx('ding'); res(); };
          e.addEventListener('pointerdown', go);
          if (DEBUG.auto) { unlock(); rawWait(300).then(function () { e.removeEventListener('pointerdown', go); res(); }, function () {}); }
        }).then(function () { return loadAudio(); }).then(function () { controls.classList.add('on'); });
      },

      together: function () { return Promise.all(Array.prototype.slice.call(arguments)); },
      burst: burst,
      notes: openNotes,
      restart: function () { jump(0); },
      home: goHome,
      started: function () { return decoded; },
      ended: function () { controls.classList.remove('on'); }
    };
    return k;
  }

  var HAND = '<g class="bounce"><path d="M0 0c-9-28-13-52-12-64 1-12 17-13 20-1l9 38 6-3c8-3 13 0 15 6 9-4 16 0 17 7 9-2 15 4 15 13l-2 34c-1 18-12 30-30 30H24c-12 0-20-6-27-17l-22-35c-7-12 6-22 15-13z" fill="#fff8ea" stroke="#2b2a33" stroke-width="6" stroke-linejoin="round"/></g>';

  function burst(x, y) {
    var g = svgEl('<path d="M0-58v-30M41-41l21-21M58 0h30M41 41l21 21M0 58v30M-41 41l-21 21M-58 0h-30M-41-41l-21-21" stroke="#ffd23c" stroke-width="9" stroke-linecap="round" fill="none"/>');
    g.setAttribute('class', 'kb-burst'); g.setAttribute('transform', 'translate(' + x + ',' + y + ')');
    fx.appendChild(g);
    setTimeout(function () { g.remove(); }, 800);
  }

  /* --------------------------------------------------------- run control */
  function firstPlayable() { return EP.scenes.length > 1 ? 1 : 0; }
  function play(i) {
    var my = runId, k = makeApi(my);
    var step = function () {
      if (my !== runId || i >= EP.scenes.length) return;
      sceneIndex = i;
      var s = EP.scenes[i];
      return Promise.resolve().then(function () { return s.run(k); }).then(function () {
        if (DEBUG.stop && s.id === DEBUG.stop) { document.documentElement.dataset.kbStopped = s.id; return; }
        i++; return step();
      });
    };
    Promise.resolve().then(step).catch(function (e) { if (e !== CANCEL) console.error(e); });
  }
  function jump(i) {
    i = Math.max(0, Math.min(EP.scenes.length - 1, i));
    cancelAll();
    if (paused) setPaused(false);
    document.documentElement.dataset.kbScene = EP.scenes[i].id;
    play(i);
  }
  function setPaused(p) {
    if (p === paused) return;
    paused = p;
    stage.classList.toggle('paused', p);
    veil.classList.toggle('on', p && !notesEl.classList.contains('on'));
    if (ctx) { if (p) ctx.suspend(); else ctx.resume(); }
    document.getAnimations().forEach(function (a) {
      if (p) { if (a.playState === 'running') { a.pause(); a._kbPaused = true; } }
      else if (a._kbPaused) { a._kbPaused = false; a.play(); }
    });
  }
  function openNotes() {
    notesEl.querySelector('.body').innerHTML = EP.notes || '';
    notesEl.classList.add('on');
    setPaused(true); veil.classList.remove('on');
  }
  function closeNotes() { notesEl.classList.remove('on'); setPaused(false); }
  /* Back to the home page. The short wait lets a tap sound start before the page goes. */
  function goHome() { setTimeout(function () { location.href = HOME; }, 160); }

  document.getElementById('btnPause').addEventListener('click', function () { setPaused(true); });
  veil.addEventListener('click', function () { setPaused(false); });
  document.getElementById('btnNext').addEventListener('click', function () { jump(sceneIndex + 1); });
  document.getElementById('btnBack').addEventListener('click', function () { jump(0); });
  document.getElementById('btnHome').addEventListener('click', goHome);
  document.getElementById('btnCC').addEventListener('click', function () {
    capOn = !capOn; this.classList.toggle('off', !capOn); capEl.classList.toggle('hidden', !capOn);
  });
  notesEl.querySelector('.close').addEventListener('click', closeNotes);
  notesEl.addEventListener('click', function (ev) { if (ev.target === notesEl) closeNotes(); });
  document.addEventListener('visibilitychange', function () { if (document.hidden && sceneIndex > 0) setPaused(true); });
  window.addEventListener('keydown', function (ev) {
    if (notesEl.classList.contains('on')) { if (ev.key === 'Escape') closeNotes(); return; }
    if (ev.key === ' ') { ev.preventDefault(); if (sceneIndex > 0) setPaused(!paused); }
    else if (ev.key === 'ArrowRight') jump(sceneIndex + 1);
    else if (ev.key === 'ArrowLeft') jump(Math.max(firstPlayable(), sceneIndex - 1));
    else if (ev.key === 'c' || ev.key === 'C') document.getElementById('btnCC').click();
  });
  /* A soft ripple wherever a finger lands, so little kids can see their taps register. */
  stage.addEventListener('pointerdown', function (ev) {
    if (ev.target.closest('#controls, #notes, #veil')) return;
    var p = stagePoint(ev.clientX, ev.clientY);
    var g = svgEl('<circle r="26" fill="none" stroke="#fff" stroke-width="6" opacity=".9"/>');
    g.setAttribute('transform', 'translate(' + p.x + ',' + p.y + ')'); g.setAttribute('pointer-events', 'none');
    fx.appendChild(g);
    var a = g.firstChild.animate([{ r: 10, opacity: .9 }, { r: 70, opacity: 0 }], { duration: 500, easing: 'ease-out' });
    a.onfinish = function () { g.remove(); };
  });

  window.KB = {
    episode: function (ep) {
      EP = ep;
      document.title = ep.title || document.title;
      if (ep.defs) defs.innerHTML = ep.defs;
      var i = 0;
      if (DEBUG.scene) {
        var j = ep.scenes.findIndex(function (s) { return s.id === DEBUG.scene; });
        if (j >= 0) i = j;
      }
      if (i > 0) {
        // Jumping straight into the middle (testing): sound still needs one tap unless ?auto or ?mute.
        if (DEBUG.auto) unlock();
        (ctx ? loadAudio() : Promise.resolve()).then(function () { controls.classList.add('on'); jump(i); });
      } else jump(0);
    },
    state: function () { return { scene: EP && EP.scenes[sceneIndex].id, index: sceneIndex, clock: clock, paused: paused, audio: !!ctx, clips: Object.keys(buffers).length }; },
    jump: jump, pause: setPaused
  };
})();
