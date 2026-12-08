/* Episode 4: "The Three Little Pigs and the Big Bad Wolf" — the story, scene by scene.
 * Lines are referred to by the ids in script.json. Pictures come from art.js and props.js.
 * The kid picks one of three endings. The engine plays scenes in order, so the "choose" scene stores the pick in
 * `choice` and each ending scene returns at once unless it is the one picked. "Choose again" on the end card jumps
 * back to the choose scene. */
(function () {
  'use strict';
  var A = ART, P = PROPS, INK = A.INK, o = A.o;
  var OVER = 'cubic-bezier(.3,1.5,.5,1)';   // a little overshoot, for things that pop
  var choice = null;                         // 'party' | 'away' | 'job'

  /* ---------------------------------------------------------- helpers (as in episodes 1 to 3) */
  /* Moves are given in stage pixels. Actors sit inside a placed wrapper, which may be scaled and flipped (ART.put with
   * flip, as the wolf is when he faces right), so x and y are divided by that wrapper's signed scale. */
  function sc(k, id) {
    var e = k.el(id), t = e && e.parentNode && e.parentNode.getAttribute && e.parentNode.getAttribute('transform') || '';
    var m = /scale\(([-\d.]+)(?:[ ,]+([-\d.]+))?\)/.exec(t);
    if (!m) return { x: 1, y: 1 };
    return { x: +m[1] || 1, y: m[2] != null ? (+m[2] || 1) : Math.abs(+m[1]) || 1 };
  }
  function scr(k, id, props) { var s = sc(k, id), q = {}; for (var p in props) q[p] = p === 'x' ? props[p] / s.x : p === 'y' ? props[p] / s.y : props[p]; return q; }
  function mv(k, id, props, ms, ease) { return k.to(id, scr(k, id, props), ms, ease); }
  function place(k, id, props) { return k.set(id, scr(k, id, props)); }
  function part(k, actor, sel) { var e = k.el(actor); return e ? e.querySelector(sel) : null; }
  function parts(k, actor, sel) { var e = k.el(actor); return e ? Array.from(e.querySelectorAll(sel)) : []; }
  function arm(k, actor, side, r, ms) { return k.to(part(k, actor, '.arm-' + side), { r: r }, ms || 600); }
  function look(k, actor, x, y) { parts(k, actor, '.pupil, .wpupil').forEach(function (p) { k.to(p, { x: x, y: y || 0 }, 350); }); }
  function walk(k, id, props, ms) {
    k.cls(id, 'walking', true);
    return mv(k, id, props, ms, 'cubic-bezier(.3,.3,.6,1)').then(function () { k.cls(id, 'walking', false); });
  }
  function hop(k, target, h, ms) {
    return k.to(target, { y: -(h || 30) }, (ms || 360) / 2, 'ease-out').then(function () { return k.to(target, { y: 0 }, (ms || 360) / 2, 'ease-in'); });
  }
  function hopAt(k, target, restY, h, ms, extra) {
    var up = { y: restY - (h || 30) }; for (var p in (extra || {})) up[p] = extra[p];
    return mv(k, target, up, (ms || 360) / 2, 'ease-out').then(function () { return mv(k, target, { y: restY }, (ms || 360) / 2, 'ease-in'); });
  }
  function wiggle(k, target, deg) {
    return k.to(target, { r: deg || 5 }, 120).then(function () { return k.to(target, { r: -(deg || 5) }, 160); }).then(function () { return k.to(target, { r: 0 }, 140); });
  }
  function shiver(k, target, n) {
    var p = Promise.resolve();
    for (var i = 0; i < (n || 4); i++) p = p.then(function () { return k.to(target, { r: 2 }, 60); }).then(function () { return k.to(target, { r: -2 }, 60); });
    return p.then(function () { return k.to(target, { r: 0 }, 60); });
  }
  /* Run an async job that must not hold up the story; a scene change just stops it. */
  function bg(fn) { Promise.resolve().then(fn).catch(function () {}); }
  /* Recorded sound if the build has it, otherwise a synthesized stand-in (or silence). */
  var STANDIN = { hen_cluck: 'tink', cow_moo: 'boing', sheep_baa: 'boing', crowd_cheer: 'sparkle', canary_tweet: 'tink', splash_big: 'splash', wind_loop: 'whoosh' };
  function fx(k, name, opts) {
    var d = window.KB_DATA || {};
    if (d.sfx && d.sfx[name]) return k.sfx(name, opts);
    var s = STANDIN[name]; if (s === undefined) s = name;
    if (s) k.sfx(s);
    return null;
  }
  function label(x, y, size, text, fill) {
    return '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-size="' + size + '" font-weight="900" fill="' + (fill || INK) + '" stroke="#fff8ea" stroke-width="' + (size * 0.14) + '" stroke-linejoin="round" paint-order="stroke">' + text + '</text>';
  }
  function ground(y, c) { return '<path d="M0 ' + y + 'Q400 ' + (y - 30) + ' 800 ' + (y - 6) + 'T1600 ' + (y - 14) + 'V900H0Z" fill="' + (c || '#8cbf6a') + '"/>'; }
  /* A path that narrows from w0 wide at the first point to w1 at the last, through pts. */
  function trail(pts, w0, w1, color) {
    var L = [], R = [];
    for (var i = 0; i < pts.length; i++) {
      var p = pts[i], a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
      var dx = b[0] - a[0], dy = b[1] - a[1], d = Math.sqrt(dx * dx + dy * dy) || 1, w = (w0 + (w1 - w0) * i / (pts.length - 1)) / 2;
      L.push([p[0] - dy / d * w, p[1] + dx / d * w]); R.unshift([p[0] + dy / d * w, p[1] - dx / d * w]);
    }
    return '<path d="M' + L.concat(R).map(function (q) { return q[0].toFixed(1) + ' ' + q[1].toFixed(1); }).join('L') + 'Z" fill="' + color + '" stroke="' + color + '" stroke-width="6" stroke-linejoin="round"/>';
  }
  function hills(c) { return '<path d="M0 560Q260 470 560 530T1100 520T1600 500V900H0Z" fill="' + (c || '#a9d68f') + '"/>'; }
  function at(x, y, s, inner) { return '<g transform="translate(' + x + ',' + y + ')' + (s && s !== 1 ? ' scale(' + s + ')' : '') + '">' + inner + '</g>'; }
  /* A thing that `k.to` can move: `id` is a group with no transform of its own, inside a placed group.
   * hidden: true = invisible and never tappable (flying bits); 'later' = invisible until shown, then tappable. */
  function thing(id, x, y, s, inner, hidden) {
    return at(x, y, s, '<g id="' + id + '"' + (hidden === true ? ' style="opacity:0" pointer-events="none"' : hidden ? ' style="opacity:0"' : '') + '>' + inner + '</g>');
  }
  function heart() { return '<path d="M0 14C-30-6-28-30-12-30C-4-30 0-22 0-18C0-22 4-30 12-30C28-30 30-6 0 14Z" fill="#e4573d"' + o(3.5) + '/>'; }
  var PLAN = '<g transform="translate(0,64) rotate(64)"><rect x="-9" y="-44" width="18" height="88" rx="8" fill="#cfe3f5"' + o(4) + '/><path d="M-9-24h18M-9 24h18" stroke="#3f7fb5" stroke-width="4"/></g>';
  var BRUSH = '<g transform="translate(0,66) rotate(-30)"><rect x="-6" y="-30" width="12" height="44" rx="5" fill="#b5673a"' + o(3.5) + '/><rect x="-18" y="10" width="36" height="16" rx="5" fill="#e2b93b"' + o(3.5) + '/><path d="M-14 28v8M-6 28v8M2 28v8M10 28v8" stroke="' + INK + '" stroke-width="3"/></g>';

  /* The pigs. Scale .6 makes them about 190 tall. */
  var PS = 0.6;
  function pig(id, n, x, y, s, opts) { return A.put(id, x, y, s || PS, A.pig(n, opts)); }
  /* Something that dances later: the class goes on this wrapper, never on the actor that scripts move. */
  function dz(id, inner) { return '<g id="dz-' + id + '">' + inner + '</g>'; }
  function dance(k, ids, on) { ids.forEach(function (id, i) { var e = k.el('#dz-' + id); if (e) { e.classList.toggle('dance', on !== false); e.classList.toggle('d2', i % 2 === 1); } }); }

  /* The wolf's huff: cheeks swell, then the gust. Returns when the gust has passed. */
  var cheekQ = Promise.resolve();   // huffs take turns, so two tweens never run on the cheek at once
  function huff(k, wolf, gust, big) {
    var cheek = part(k, wolf, '.cheek'), g = gust ? k.el(gust) : null;
    cheekQ = cheekQ.catch(function () {}).then(function () { return huffNow(k, cheek, g, big); });
    return cheekQ;
  }
  function huffNow(k, cheek, gust, big) {
    return k.to(cheek, { s: big || 1.8 }, 420, 'ease-out').then(function () {
      fx(k, 'wind_loop', { gain: 0.9, fadeIn: 120, dur: 1600, fadeOut: 600 }); k.sfx('whoosh');
      if (gust) { k.set(gust, { x: -60, o: 0 }); k.to(gust, { x: 60, o: 1 }, 300); }
      return k.to(cheek, { s: 1 }, 700, 'ease-in');
    }).then(function () { if (gust) return k.to(gust, { x: 160, o: 0 }, 500); });
  }
  function puffUp(k, wolf, s) { return k.to(part(k, wolf, '.cheek'), { s: s }, 300, 'ease-out'); }

  /* Straw bits that fly about (a pool of hidden pieces at x, y). */
  function strawBits(prefix, x, y, n) {
    var s = '';
    for (var i = 0; i < n; i++) s += thing(prefix + i, x, y, 1, '<path d="M-16 0L16-5M-10 6L12 2" stroke="#e8c35a" stroke-width="6" stroke-linecap="round"/>', true);
    return s;
  }
  function flyBits(k, prefix, n, dx, dy, spread, ms) {
    var all = [];
    for (var i = 0; i < n; i++) {
      var id = '#' + prefix + i;
      k.set(id, { x: 0, y: 0, r: 0, o: 1 });
      all.push(k.to(id, { x: dx + (i - n / 2) * spread, y: dy - (i % 3) * spread, r: 180 + i * 70, o: 0 }, ms + i * 60, 'ease-out'));
    }
    return Promise.all(all);
  }
  /* Soap bubbles: a pool that can be blown from (x, y) and popped. Popping is done by a k.ask on
     '#<prefix>0'..., not by toys, so a bubble cannot be popped before the ask that counts it. */
  function bubblePool(prefix, x, y, n) {
    var s = '';
    for (var i = 0; i < n; i++) {
      s += at(x, y, 1, '<g id="' + prefix + i + '" style="opacity:0" pointer-events="none"><g class="float' + (i % 2 ? ' b2' : '') + '"><g id="' + prefix + 'i' + i + '">' + P.bubble(46 + i * 8) + '</g></g></g>');
    }
    return s;
  }
  function makeBubbles(k, prefix, n, flight) {
    var free = [], next = 0;
    for (var i = 0; i < n; i++) free.push(true);
    function pop(i, quiet) {   // quiet: the ask that was tapped already made the burst and the sound
      if (free[i]) return;
      if (!quiet) { var b = k.stageBox(k.el('#' + prefix + i)); k.burst(b.cx, b.cy); k.sfx('pop'); }
      k.set('#' + prefix + 'i' + i, { o: 0 }); free[i] = true;
      k.el('#' + prefix + i).style.pointerEvents = 'none';
    }
    return {
      blow: function () {
        for (var t = 0; t < n; t++) {
          var i = (next + t) % n;
          if (!free[i]) continue;
          next = i + 1; free[i] = false;
          var f = flight(i);
          k.set('#' + prefix + 'i' + i, { o: 1 });
          k.el('#' + prefix + i).style.pointerEvents = 'auto';
          k.set('#' + prefix + i, { x: 0, y: 0, s: 0.3, o: 1 });
          k.to('#' + prefix + i, { x: f.x, y: f.y, s: 1 }, f.ms || 2600, 'cubic-bezier(.2,.7,.4,1)');
          return;
        }
      },
      pop: pop,
      popAll: function () { for (var i = 0; i < n; i++) pop(i); }
    };
  }
  /* A sneeze or gust bubble that just floats up and fades (no tap). */
  function floatAway(k, id, dx, dy) {
    k.set(id, { x: 0, y: 0, s: 0.3, o: 1 });
    return k.to(id, { x: dx, y: dy, s: 1.2, o: 0 }, 2600, 'ease-out');
  }

  /* Toys that most outdoor scenes have. */
  function henToy(k, id) { k.toy(id, function (e) { fx(k, 'hen_cluck'); return hop(k, e, 30, 420); }); }
  function pigToy(k, id) { k.toy(id, function (e) { k.sfx('boing'); return hop(k, e, 30, 420); }); }

  /* ------------------------------------------------------------ title */
  function titleArt() {
    return P.sky('g-day') + P.sun(260, 150, 56) + P.cloud(120, 1, '') + P.cloud(230, 0.7, 'd2') + P.cloud(70, 0.8, 'd3') +
      hills() + ground(690) +
      at(1430, 640, 0.32, P.brickHouse('tbh')) + at(1060, 650, 0.3, P.stickHouse('tkh')) + at(850, 650, 0.3, P.strawHouse('tsh')) +
      '<g id="titletext">' + label(800, 165, 112, 'The Three Little Pigs') + label(800, 262, 72, 'and the Big Bad Wolf') +
      '<g transform="translate(800,340) rotate(-3)"><rect x="-290" y="-38" width="580" height="68" rx="34" fill="#c8452f"' + o() + '/>' +
      '<text x="0" y="13" text-anchor="middle" font-size="38" font-weight="800" fill="#fff8ea">A not-even-slightly true story</text></g></g>' +
      pig('tf', 0, 190, 712, 0.55, { held: 'ball' }) + pig('tm', 1, 320, 712, 0.55, { held: 'none' }) + pig('tc', 2, 450, 712, 0.55, { held: PLAN }) +
      A.put('tw', 1270, 712, 0.55, A.wolf()) + P.bush('tbush', 1270, 716, 1.15) +
      '<g transform="translate(800,555)"><g id="startBtn"><g class="pulse"><circle r="104" fill="#ffd23c"' + o(9) + '/><path d="M-30-52L54 0-30 52Z" fill="' + INK + '" stroke="' + INK + '" stroke-width="10" stroke-linejoin="round"/></g></g></g>' +
      '<g id="starthint">' + label(800, 700, 46, 'Tap to start') + '</g>';
  }
  var title = { id: 'title', run: async function (k) {
    choice = null;
    await k.scene(titleArt());
    place(k, '#tw', { y: 150 });
    k.toy('#tw', function (e) { return mv(k, e, { y: 40 }, 300, 'ease-out').then(function () { return k.wait(500); }).then(function () { return mv(k, e, { y: 150 }, 400); }); });
    ['#tf', '#tm', '#tc'].forEach(function (id) { pigToy(k, id); });
    bg(async function () { await k.wait(1500); await mv(k, '#tw', { y: 40 }, 500, 'ease-out'); await k.wait(900); await mv(k, '#tw', { y: 150 }, 500); });
    if (!k.started()) await k.start('#startBtn');
    mv(k, '#startBtn', { s: 0, o: 0 }, 450); mv(k, '#starthint', { o: 0 }, 300);
    k.music('intro', { fadeIn: 200 });
    await k.wait(1300);
    await k.say('t1', { cues: [
      ['pigs', function () { hop(k, '#tf', 26, 380); hop(k, '#tm', 26, 420); hop(k, '#tc', 26, 460); }],
      ['wolf', function () { mv(k, '#tw', { y: 30 }, 400, 'ease-out'); }],
      ['true', function () { mv(k, '#tw', { y: 150 }, 500); }]] });
    await k.wait(300);
  } };

  /* ------------------------------------------------------------ 1. Grandma's farm */
  function meetArt() {
    return P.sky('g-day') + P.sun(1010, 150, 54) + P.cloud(110, 1, '') + P.cloud(210, 0.7, 'd2') +
      hills() + at(10, 660, 0.7, P.farmhouse()) + P.tree(1290, 650, 0.75, 'round') + ground(680) +
      thing('mud', 1250, 708, 1, P.puddle(230)) +
      P.grass(560, 730, 1) + P.grass(1450, 735, 1.1) + P.flower(470, 735, '#fff') + P.flower(1000, 740, '#ffd23c') + P.flower(1530, 728, '#fff') +
      A.put('cow', 1470, 700, 0.5, A.cow()) +
      A.put('hen1', 520, 716, 0.55, A.chicken(0)) + A.put('hen2', 1180, 712, 0.5, A.chicken(1)) +
      A.put('gma', 360, 708, 0.62, A.grandmaPig()) +
      pig('fred', 0, 650, 712, PS, { held: 'ball' }) + pig('mat', 1, 850, 712, PS, { held: 'none' }) + pig('clara', 2, 1050, 712, PS, { held: PLAN }) +
      thing('bfly', 930, 330, 1, '<g class="float">' + P.butterfly('bflyi') + '</g>') +
      thing('h1', 400, 480, 1, heart(), true) + thing('h2', 400, 480, 1, heart(), true) + thing('h3', 400, 480, 1, heart(), true) +
      thing('mn1', 880, 540, 1, musicNote('#4a7a3c'), true) + thing('mn2', 900, 560, 0.8, musicNote('#4a7a3c'), true);
  }
  /* A music note, about 40 tall, for Matteo who likes fun songs. */
  function musicNote(c) {
    return '<ellipse cx="-8" cy="8" rx="12" ry="9" transform="rotate(-20 -8 8)" fill="' + c + '"/>' +
      '<path d="M3 5V-30q12 6 15 18" fill="none" stroke="' + c + '" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>';
  }
  var meet = { id: 'meet', run: async function (k) {
    await k.scene(meetArt());
    henToy(k, '#hen1'); henToy(k, '#hen2');
    k.toy('#cow', function (e) { fx(k, 'cow_moo'); return wiggle(k, e, 3); });
    k.toy('#mud', function (e) { fx(k, 'splash_big', { gain: 0.5 }); return wiggle(k, e, 4); });
    k.toy('#bfly', function (e) { return mv(k, e, { x: -260, y: 90 }, 1100).then(function () { return mv(k, e, { x: 0, y: 0 }, 1100); }); });
    k.toy('#gma', function (e) { floatAway(k, '#h1', 80, -160); return hop(k, e, 24, 400); });
    await k.wait(1100);
    var said = { fred: 'm2', mat: 'm3', clara: 'm4' };
    await k.ask({ targets: ['#fred', '#mat', '#clara'], prompt: 'm1', nudge: 'nudge',
      onHit: function (e) { hop(k, e, 34, 420); },
      onTap: function (e) {
        var id = '#' + e.id;
        if (e.id === 'fred') return k.say('m2', { actor: id, cues: [['ball', function () { hop(k, part(k, id, '.ball'), 60, 500); }]] });
        if (e.id === 'mat') return k.say('m3', { actor: id, cues: [['songs', function () {
          arm(k, id, 'r', 150, 400).then(function () { return arm(k, id, 'r', 0, 500); });
          floatAway(k, '#mn1', 70, -150); k.wait(250).then(function () { floatAway(k, '#mn2', 130, -110); }, function () {});
        }]] });
        return k.say(said[e.id], { actor: id, cues: [['plan', function () { arm(k, id, 'r', -110, 400).then(function () { return arm(k, id, 'r', 0, 500); }); }]] });
      } });
    await k.say('m5', { cues: [
      ['grandma', function () { hop(k, '#gma', 26, 420); arm(k, '#gma', 'l', 140, 400).then(function () { return arm(k, '#gma', 'l', 0, 500); }); }],
      ['big', function () { ['#fred', '#mat', '#clara'].forEach(function (id) { k.to(id, { s: 1.1 }, 400, OVER); }); }],
      ['while', function () { ['#fred', '#mat', '#clara'].forEach(function (id) { k.to(id, { s: 1 }, 400); }); look(k, '#gma', 5, 0); }]] });
    look(k, '#gma', 0, 0);
    await k.say('m6', { cues: [
      ['kiss', function () {
        k.sfx('sparkle');
        ['#h1', '#h2', '#h3'].forEach(function (h, i) { k.set(h, { x: 0, y: 0, s: 0.4, o: 1 }); k.to(h, { x: 290 + i * 200, y: -40, s: 1, o: 0 }, 1500 + i * 200, 'ease-out'); });
      }],
      ['strong', function () { hop(k, '#clara', 22, 360); }],
      ['wolf', function () { k.sfx('uhoh'); ['#fred', '#mat', '#clara'].forEach(function (id) { shiver(k, id, 4); }); }]] });
    await k.wait(300);
    k.cls('#bfly', 'flutter', true);
    await k.together(walk(k, '#fred', { x: 1100 }, 2600), walk(k, '#mat', { x: 1000 }, 2600), walk(k, '#clara', { x: 900 }, 2600),
      arm(k, '#gma', 'l', 140, 500));
  } };

  /* ------------------------------------------------------------ 2. Freddie's straw house */
  var SH = { x: 1080, y: 712, s: 0.8 };
  function strawArt() {
    return P.sky('g-day') + P.sun(220, 140, 54) + P.cloud(110, 1, '') + P.cloud(250, 0.7, 'd2') +
      hills() + P.tree(1500, 640, 0.7, 'pine') + P.tree(120, 640, 0.6, 'pine') + ground(690) +
      P.grass(300, 735, 1) + P.grass(860, 730, 1) + P.flower(560, 735, '#fff') + P.flower(1300, 732, '#ffd23c') +
      at(400, 712, 1.05, P.haystack('hay')) +
      at(SH.x, SH.y, SH.s, '<g id="shouse">' + P.strawHouse('sh') + '</g>') +
      A.put('cat', 1290, 712, 0.65, A.cat({ sleep: true })) +
      A.put('sheep', 1440, 712, 0.75, A.sheep()) + A.put('hen', 190, 716, 0.58, A.chicken(1)) +
      thing('gball', 780, 690, 1, P.ball('gballi')) +
      pig('fred', 0, 630, 712, PS) +
      strawBits('sb', 400, 600, 9) + strawBits('tf', SH.x, SH.y - 300, 3);
  }
  var straw = { id: 'straw', run: async function (k) {
    await k.scene(strawArt());
    k.set('#sh-back', { o: 0 }); k.set('#sh-wall', { sy: 0.02, o: 0 }); k.set('#sh-roof', { y: -260, o: 0 }); k.set('#sh-door', { s: 0.2, o: 0 });
    k.toy('#sheep', function (e) { fx(k, 'sheep_baa'); return hop(k, e, 24, 420); });
    henToy(k, '#hen');
    k.toy('#cat', function (e) { return hop(k, e, 16, 400); });
    k.toy('#gball', function (e) { k.sfx('boing'); return hop(k, e, 90, 700); });
    await k.wait(400);
    await k.say('s1', { cues: [['straw', function () { wiggle(k, '#hay', 3); }], ['fluffy', function () { hop(k, '#hay', 14, 360); }]] });
    var build = null;
    await k.ask({ targets: ['#hay'], prompt: 's2', nudge: 'nudge',
      onHit: function () {
        build = (async function () {
          k.sfx('whoosh');
          k.to('#hay', { sy: 0.4 }, 900, 'ease-in');
          await flyBits(k, 'sb', 9, SH.x - 400, -40, 26, 700);
          k.sfx('thud');
          k.to('#sh-back', { o: 1 }, 300);
          await k.to('#sh-wall', { sy: 1, o: 1 }, 600, OVER);
          k.sfx('pop'); await k.to('#sh-door', { s: 1, o: 1 }, 400, OVER);
          await k.to('#sh-roof', { y: 0, o: 1 }, 500, 'ease-in');
          k.sfx('thud'); k.sfx('sparkle'); k.burst(SH.x, SH.y - 200);
        })();
      },
      onTap: async function () {
        await build;
        await k.say('s3', { actor: '#fred', cues: [['done', function () { hop(k, '#fred', 30, 400); arm(k, '#fred', 'r', -140, 300); }]] });
        arm(k, '#fred', 'r', 0, 400);
      } });
    k.toy('#shouse', function (e) { flyBits(k, 'tf', 3, 160, -120, 30, 1200); return wiggle(k, e, 1.5); });
    await k.say('s4', { cues: [['everyone', function () { look(k, '#fred', 4, 0); arm(k, '#fred', 'l', 80, 400); hop(k, '#sheep', 16, 360); }],
      ['easy', function () { arm(k, '#fred', 'l', 0, 400); look(k, '#fred', 0, 0); }]] });
    await k.say('s5', { actor: '#fred', cues: [['ball', function () { k.sfx('boing'); hop(k, '#gball', 90, 700); }]] });
  } };

  /* ------------------------------------------------------------ 3. Matteo's stick house */
  var KH = { x: 1080, y: 712, s: 0.8 };
  function woods(extra) {
    return P.sky('g-day') + P.cloud(130, 0.9, '') + P.cloud(240, 0.6, 'd2') +
      hills('#9cc985') + P.tree(140, 650, 0.95, 'pine') + P.tree(760, 640, 0.8, 'pine') + P.tree(1300, 650, 0.9, 'pine') + P.tree(1520, 655, 1, 'pine') +
      ground(690, '#7fb06a') + (extra || '') +
      P.grass(640, 735, 1) + P.grass(1420, 732, 1.1) +
      thing('mu1', 170, 716, 1, P.mushroom('mu1i')) + thing('mu2', 810, 722, 0.8, P.mushroom('mu2i', '#c8452f')) + thing('mu3', 1300, 716, 0.9, P.mushroom('mu3i', '#e2b93b'));
  }
  function deer() { return A.put('doe', 1470, 690, 0.48, A.deer('doe')) + A.put('fawn', 1360, 696, 0.34, A.deer('fawn')); }
  function woodsToys(k) {
    ['#mu1', '#mu2', '#mu3'].forEach(function (id) { k.toy(id, function (e) { k.sfx('boing'); return k.to(e, { s: 1.35 }, 200, OVER).then(function () { return k.to(e, { s: 1 }, 300); }); }); });
    k.toy('#doe', function (e) { return hop(k, e, 26, 440); });
    k.toy('#fawn', function (e) { return hop(k, e, 30, 400); });
  }
  function sticksArt() {
    var falling = '';
    [[260, 380], [330, 350], [400, 400], [290, 450], [370, 470], [440, 430]].forEach(function (p, i) { falling += thing('fs' + i, p[0], p[1], 1, P.stick(-34, 4, 34, -4), true); });
    return woods(deer()) +
      at(330, 712, 1, '<g id="bigtree">' + P.tree(0, 0, 1.15, 'round') + '</g>') +
      A.put('bird', 300, 482, 0.9, A.canaryBird()) +
      at(KH.x, KH.y, KH.s, '<g id="khouse">' + P.stickHouse('kh') + '</g>') +
      pig('mat', 1, 640, 712, PS, { held: 'none' }) + falling;
  }
  var sticks = { id: 'sticks', run: async function (k) {
    await k.scene(sticksArt());
    k.set('#kh-sticks', { sy: 0.02, o: 0 }); k.set('#kh-door', { s: 0.3, o: 0 });
    woodsToys(k);
    var birdBusy = null;
    function birdFlight(path) {
      if (birdBusy) return birdBusy;
      birdBusy = (async function () { fx(k, 'canary_tweet', { gain: 0.6, dur: 1400 }); for (var i = 0; i < path.length; i++) await mv(k, '#bird', path[i], 700, 'ease-in-out'); })();
      return birdBusy.then(function () { birdBusy = null; });
    }
    k.toy('#bird', function () { return birdFlight([{ x: 220, y: -120 }, { x: 480, y: -40 }, { x: 0, y: 0 }]); });
    await k.wait(300);
    await k.say('k1', { cues: [['woods', function () { look(k, '#mat', -4, -2); }], ['sticks', function () { look(k, '#mat', -5, -4); }]] });
    var drop = null;
    await k.ask({ targets: ['#bigtree'], prompt: 'k2', nudge: 'nudge',
      onHit: function () {
        k.sfx('whoosh');
        drop = (async function () {
          wiggle(k, '#bigtree', 4);
          await Promise.all([0, 1, 2, 3, 4, 5].map(function (i) {
            k.set('#fs' + i, { o: 1 });
            return k.to('#fs' + i, { y: 250 - (i % 3) * 40, r: 30 + i * 40 }, 600 + i * 80, 'ease-in');
          }));
          k.sfx('thud');
        })();
      },
      onTap: async function () {
        await drop;
        look(k, '#mat', 0, 0);
        k.sfx('whoosh');
        await Promise.all([0, 1, 2, 3, 4, 5].map(function (i) { return k.to('#fs' + i, { x: KH.x - 330 - i * 30, y: 140, r: 360, o: 0 }, 700 + i * 60, 'ease-in-out'); }));
        k.sfx('knock');
        await k.to('#kh-sticks', { sy: 1, o: 1 }, 700, OVER);
        k.sfx('knock'); await k.to('#kh-door', { s: 1, o: 1 }, 400, OVER);
        k.burst(KH.x, KH.y - 220); k.sfx('sparkle');
        k.toy('#khouse', function (e) { k.sfx('knock'); return wiggle(k, e, 1.2); });
        k.toy('#kh-panel', function (e) { k.sfx('tick'); return k.to(e, { sx: 0.2 }, 300).then(function () { return k.wait(600); }).then(function () { return k.to(e, { sx: 1 }, 300); }); });
        await k.say('k3', { actor: '#mat', cues: [
          ['tada', function () { arm(k, '#mat', 'l', 150, 300); arm(k, '#mat', 'r', -150, 300); }],
          ['rustic', function () { arm(k, '#mat', 'l', 0, 500); arm(k, '#mat', 'r', 150, 400); }]] });
        arm(k, '#mat', 'r', 0, 500);
      } });
    await k.say('k4', { cues: [['holes', function () {
      birdFlight([{ x: 500, y: -60 }, { x: 840, y: 150 }, { x: 1150, y: -80 }, { x: 0, y: 0 }]);
    }]] });
    await birdBusy;
  } };

  /* ------------------------------------------------------------ 4. Clara's brick house */
  var BH = { x: 1030, y: 712, s: 0.66 };
  function bricksArt() {
    return P.sky('g-day') + '<rect id="dusk" x="-2" y="-2" width="1604" height="904" fill="url(#g-set)" style="opacity:0" pointer-events="none"/>' +
      at(250, 170, 1, '<g id="bsun">' + P.sun(0, 0, 54) + '</g>') + P.cloud(120, 0.9, '') + P.cloud(230, 0.6, 'd2') +
      hills() + A.put('cow', 760, 628, 0.3, A.cow()) + ground(690) +
      P.grass(700, 735, 1) + P.flower(900, 738, '#fff') + P.flower(1350, 735, '#ffd23c') +
      at(BH.x, BH.y, BH.s, '<g id="bhouse">' + P.brickHouse('bh') + '</g>') +
      at(130, 716, 0.85, P.brickPile('pile1')) + at(290, 716, 0.85, P.brickPile('pile2')) + at(450, 716, 0.85, P.brickPile('pile3')) +
      at(770, 716, 0.6, P.wheelbarrow('barrow')) +
      thing('permit', 1290, 712, 1, '<rect x="-6" y="-120" width="12" height="120" fill="#8a5a36"' + o(4) + '/><rect x="-68" y="-176" width="136" height="70" rx="8" fill="#fbf5ea"' + o(4.5) + '/>' +
        '<text x="0" y="-146" text-anchor="middle" font-size="24" font-weight="900" fill="' + INK + '">Permit</text><text x="0" y="-118" text-anchor="middle" font-size="22" font-weight="700" fill="#c8452f">pending</text>', 'later') +
      A.put('hen', 1248, 716, 0.45, A.chicken(0)) + A.put('cat', 590, 716, 0.55, A.cat()) +
      pig('clara', 2, 620, 712, PS, { held: 'brick' }) +
      pig('fred', 0, 1425, 712, PS, { held: 'ball' }) + pig('mat', 1, 1525, 712, PS, { held: 'none' });
  }
  var bricks = { id: 'bricks', run: async function (k) {
    await k.scene(bricksArt());
    k.set('#bh-walls', { sy: 0.02, o: 0 }); k.set('#bh-door', { sy: 0.02, o: 0 }); k.set('#bh-roof', { y: -220, o: 0 }); k.set('#bh-chimney', { y: 160, o: 0 });
    place(k, '#fred', { x: 420 }); place(k, '#mat', { x: 420 });
    k.toy('#cow', function (e) { fx(k, 'cow_moo'); return wiggle(k, e, 3); });
    henToy(k, '#hen');
    k.toy('#cat', function (e) { return hop(k, e, 30, 420); });
    k.toy('#barrow', function (e) { k.sfx('tick'); return k.to(e, { x: 50 }, 500).then(function () { return k.to(e, { x: 0 }, 500); }); });
    await k.wait(300);
    await k.say('b1', { cues: [['bricks', function () { ['#pile1', '#pile2', '#pile3'].forEach(function (p) { wiggle(k, p, 3); }); }],
      ['heavy', function () { arm(k, '#clara', 'r', 20, 300); }], ['strong', function () { arm(k, '#clara', 'r', -120, 400); hop(k, '#clara', 20, 400); }]] });
    arm(k, '#clara', 'r', 0, 400);
    await k.say('b2', { actor: '#clara', cues: [['measure', function () { look(k, '#clara', 4, 0); }], ['stack', function () { look(k, '#clara', 0, 0); }]] });
    var n = 0, step = Promise.resolve();
    await k.ask({ targets: ['#pile1', '#pile2', '#pile3'], prompt: 'b3', nudge: 'nudge',
      onHit: function (e) {
        var i = ++n;
        k.sfx('knock'); k.to(e, { sy: 0.35 }, 400, 'ease-in');
        hop(k, '#clara', 20, 360);
        mv(k, '#bsun', { x: 350 * i, y: 50 * i }, 1500);
        k.to('#dusk', { o: 0.22 * i }, 1500);
        step = step.then(async function () {
          if (i === 1) { k.sfx('thud'); k.to('#bh-door', { sy: 1, o: 1 }, 700, OVER); await k.to('#bh-walls', { sy: 1, o: 1 }, 800, OVER); }
          if (i === 2) { await k.to('#bh-roof', { y: 0, o: 1 }, 600, 'ease-in'); k.sfx('thud'); }
          if (i === 3) { k.sfx('knock'); await k.to('#bh-chimney', { y: 0, o: 1 }, 700, OVER); k.sfx('sparkle'); k.burst(BH.x, BH.y - 260); }
        });
      },
      onTap: function () { return step; } });
    await walk(k, '#fred', { x: 0 }, 1800);
    k.together(walk(k, '#mat', { x: 0 }, 1200));
    await k.say('b4', { actor: '#fred', cues: [['play', function () { hop(k, part(k, '#fred', '.ball'), 60, 500); }]] });
    await k.say('b5', { actor: '#clara', cues: [['chimney', function () { arm(k, '#clara', 'r', -90, 400); }]] });
    arm(k, '#clara', 'r', 0, 400);
    await k.say('b6', { cues: [['permit', function () { k.set('#permit', { s: 0.3 }); k.sfx('pop'); k.to('#permit', { s: 1, o: 1 }, 500, OVER); }],
      ['processed', function () { wiggle(k, '#permit', 3); }]] });
    k.toy('#permit', function (e) { k.sfx('tick'); return wiggle(k, e, 4); });
    k.toy('#bhouse', function () { k.sfx('knock'); return k.wait(300); });
    await k.say('b7', { cues: [['sunset', function () { k.to('#dusk', { o: 1 }, 2200); mv(k, '#bsun', { x: 1250, y: 470 }, 2600); }],
      ['strongest', function () { k.burst(BH.x, BH.y - 300); k.sfx('sparkle'); hop(k, '#clara', 26, 420); }]] });
  } };

  /* ------------------------------------------------------------ 5. The wolf at the straw house */
  var WS = 0.6;   // the wolf's size outdoors: about 336 tall
  function gustAt(id, x, y) { return thing(id, x, y, 1, P.gust(380), true); }
  function wolf1Art() {
    return P.sky('g-day') + P.sun(1040, 160, 54) + P.cloud(120, 1, '') + P.cloud(230, 0.6, 'd2') +
      hills() + P.tree(120, 650, 0.7, 'pine') + ground(690) +
      P.grass(300, 732, 1) + P.flower(860, 736, '#fff') + P.flower(1480, 732, '#ffd23c') +
      A.put('sheep', 1490, 712, 0.65, A.sheep()) +
      at(SH.x, SH.y, 0.85, P.strawHouse('sh', A.put('fred', 85, 0, 0.7, A.pig(0, { held: 'ball' })))) +
      A.put('hen1', 860, 716, 0.5, A.chicken(0)) + A.put('hen2', 1330, 716, 0.52, A.chicken(1)) +
      A.put('wolf', 500, 712, WS, A.wolf(), true) + gustAt('gust', 640, 440) +
      strawBits('sb', SH.x, SH.y - 180, 9);
  }
  var wolf1 = { id: 'wolf1', run: async function (k) {
    await k.scene(wolf1Art());
    place(k, '#wolf', { x: -760 });
    henToy(k, '#hen1'); henToy(k, '#hen2');
    k.toy('#sheep', function (e) { fx(k, 'sheep_baa'); return hop(k, e, 24, 420); });
    k.cls('#wolf', 'wag', true);
    await k.together(walk(k, '#wolf', { x: 0 }, 3000), k.say('w1', { cues: [
      ['wolf', function () { k.sfx('uhoh'); }],
      ['sniffed', function () { k.sfx('tick'); k.to(part(k, '#wolf', '.head'), { r: -10 }, 300); }],
      ['pig', function () { k.to(part(k, '#wolf', '.head'), { r: 0 }, 300); k.to(part(k, '#wolf', '.wbrow'), { y: 6 }, 300); }]] }));
    await k.say('w2', { actor: '#wolf' });
    await k.say('w3', { actor: '#fred' });
    await k.say('w4', { actor: '#wolf', cues: [['huff', function () { puffUp(k, '#wolf', 1.25); }], ['puff', function () { puffUp(k, '#wolf', 1.45); }], ['blow', function () { puffUp(k, '#wolf', 1); }]] });
    var blown = null;
    await k.ask({ targets: ['#wolf'], prompt: 'w5', nudge: 'nudge',
      onHit: function () {
        blown = (async function () {
          var h = huff(k, '#wolf', '#gust', 1.7);
          await k.wait(420);
          hop(k, '#hen1', 50, 500); hop(k, '#hen2', 50, 500); fx(k, 'hen_cluck');
          flyBits(k, 'sb', 9, 700, -360, 30, 1300);
          k.to('#sh-back', { o: 0 }, 500);
          k.to('#sh-door', { x: 520, y: -380, r: -120, o: 0 }, 1300, 'ease-in');
          k.to('#sh-wall', { x: 760, y: -160, r: 40, o: 0 }, 1400, 'ease-in');
          await k.to('#sh-roof', { x: 700, y: -560, r: 80, o: 0 }, 1500, 'ease-in');
          await h;
        })();
      },
      onTap: async function () {
        await blown;
        await k.say('w6', { actor: '#fred', cues: [['hey', function () { hop(k, '#fred', 30, 400); }],
          ['where', function () { look(k, '#fred', -5, 0); }], ['house', function () { look(k, '#fred', 5, 0); }]] });
      } });
    look(k, '#fred', 0, 0);
    k.cls('#wolf', 'wag', false);
    await k.say('w7', { cues: [['ran', function () { k.sfx('whoosh'); walk(k, '#fred', { x: 640 }, 1400); }], ['matteo\'s', function () { look(k, '#wolf', 6, 0); }]] });
  } };

  /* ------------------------------------------------------------ 6. The stick house */
  function wolf2Art() {
    return woods(deer()) +
      A.put('bird', 1250, 380, 0.8, A.canaryBird()) +
      at(KH.x, KH.y, 0.85, P.stickHouse('kh', A.put('mat', -96, 0, 0.7, A.pig(1, { held: 'none' })) + A.put('fred', 110, -4, 0.66, A.pig(0, { held: 'ball' })))) +
      A.put('wolf', 500, 712, WS, A.wolf(), true) + gustAt('gust', 640, 440);
  }
  var wolf2 = { id: 'wolf2', run: async function (k) {
    await k.scene(wolf2Art());
    place(k, '#wolf', { x: -760 });
    woodsToys(k);
    k.toy('#bird', function (e) { fx(k, 'canary_tweet', { gain: 0.6, dur: 1200 }); return hop(k, e, 40, 500); });
    k.toy('#kh-panel', function (e) { k.sfx('tick'); return k.to(e, { sx: 0.2 }, 300).then(function () { return k.wait(600); }).then(function () { return k.to(e, { sx: 1 }, 300); }); });
    k.cls('#wolf', 'wag', true);
    await walk(k, '#wolf', { x: 0 }, 2400);
    await k.say('x1', { actor: '#wolf' });
    await k.say('x2', { actor: '#mat' });
    await k.say('x3', { actor: '#fred', cues: [['said', function () { hop(k, '#fred', 20, 360); }]] });
    await k.say('x4', { actor: '#wolf', cues: [['huff', function () { puffUp(k, '#wolf', 1.25); }], ['puff', function () { puffUp(k, '#wolf', 1.45); }], ['blow', function () { puffUp(k, '#wolf', 1); }]] });
    var blown = null;
    await k.ask({ targets: ['#wolf'], prompt: 'x5', nudge: 'nudge',
      onHit: function () {
        blown = (async function () {
          var h = huff(k, '#wolf', '#gust', 1.7);
          await k.wait(420);
          k.sfx('knock'); hop(k, '#doe', 30, 400); hop(k, '#fawn', 30, 400);
          await k.to('#kh-sticks', { x: 700, y: -420, r: 60, o: 0 }, 1500, 'ease-in');
          await h;
        })();
      },
      onTap: async function () {
        await blown;
        await k.wait(400);
        await k.say('x6', { actor: '#mat', cues: [['door', function () { k.sfx('tick'); k.to('#kh-panel', { sx: 0.2 }, 400); }]] });
      } });
    k.cls('#wolf', 'wag', false);
    await k.say('x7', { cues: [['run', function () { k.sfx('whoosh'); walk(k, '#fred', { x: 640 }, 1300); walk(k, '#mat', { x: 760 }, 1500); }]] });
  } };

  /* ------------------------------------------------------------ 7. The brick house */
  var BH3 = { x: 1090, y: 712, s: 0.72 };
  function wolf3Inside() {
    return A.put('clara', -150, -48, 0.62, A.pig(2, { held: 'none' })) + A.put('fred', 122, -48, 0.56, A.pig(0, { held: 'none' })) + A.put('mat', 182, -52, 0.56, A.pig(1, { held: 'none' }));
  }
  function wolf3Art() {
    return P.sky('g-day') + P.sun(260, 140, 54) + P.cloud(110, 1, '') + P.cloud(220, 0.6, 'd2') +
      hills() + ground(690) +
      '<path d="M40 712V650Q40 640 50 640H290Q300 640 300 650V712Z" fill="#a29a8e"' + o() + '/><path d="M60 676h70M150 660h60M210 690h70" stroke="#857d72" stroke-width="5" stroke-linecap="round"/>' +
      A.put('cat', 180, 642, 0.55, A.cat()) +
      at(BH3.x, BH3.y, BH3.s, '<g id="bhouse">' + P.brickHouse('bh', wolf3Inside()) + '</g>') +
      P.grass(700, 732, 1) + P.flower(760, 736, '#fff') +
      A.put('hen1', 1480, 716, 0.52, A.chicken(1)) + A.put('hen2', 620, 716, 0.48, A.chicken(0)) +
      A.put('wolf', 440, 712, WS, A.wolf(), true) + gustAt('gust', 580, 440);
  }
  var wolf3 = { id: 'wolf3', run: async function (k) {
    await k.scene(wolf3Art());
    place(k, '#wolf', { x: -700 });
    henToy(k, '#hen1'); henToy(k, '#hen2');
    k.toy('#cat', function (e) { return hop(k, e, 26, 420); });
    k.toy('#bh-daisy', function (e) { k.sfx('tink'); return wiggle(k, e, 14); });
    ['#clara', '#fred', '#mat'].forEach(function (id) { k.toy(id, function (e) { k.sfx('boing'); return hop(k, e, 14, 360); }); });
    k.cls('#wolf', 'wag', true);
    await walk(k, '#wolf', { x: 0 }, 2200);
    await k.say('y1', { actor: '#wolf' });
    await k.say('y2', { actor: '#clara', cues: [['chins', function () { hop(k, '#fred', 10, 300); hop(k, '#mat', 10, 340); }]] });
    await k.say('y3', { actor: '#wolf', cues: [['huff', function () { puffUp(k, '#wolf', 1.25); }], ['puff', function () { puffUp(k, '#wolf', 1.45); }], ['blow', function () { puffUp(k, '#wolf', 1); }]] });
    var daisyBusy = Promise.resolve();
    function bendDaisy() { daisyBusy = daisyBusy.then(function () { return k.to('#bh-daisy', { r: 40 }, 300, 'ease-out'); }).then(function () { return k.to('#bh-daisy', { r: 0 }, 600, OVER); }); }
    var red = part(k, '#wolf', '.redface');
    await k.ask({ targets: ['#wolf'], prompt: 'y4', nudge: 'nudge',
      onHit: function () {
        k.to(red, { o: 0.4 }, 400);
        huff(k, '#wolf', '#gust', 1.75);
        k.wait(450).then(bendDaisy, function () {});
      },
      onTap: function () { return k.wait(900); } });
    var big = 1.55;
    function oneHuff() { big += 0.1; k.to(red, { o: Math.min(0.6, big - 1.2) }, 300); huff(k, '#wolf', '#gust', big); k.wait(450).then(bendDaisy, function () {}); }
    await k.say('y5', { cues: [['huffed', oneHuff], ['puffed', function () {}], ['huffed', oneHuff], ['puffed', oneHuff],
      ['move', function () { look(k, '#clara', 3, 0); }], ['bit', function () { k.to(red, { o: 0 }, 900); k.to(part(k, '#wolf', '.head'), { r: 10 }, 600); }]] });
    k.cls('#wolf', 'wag', false);
    k.to(part(k, '#wolf', '.head'), { r: 0 }, 400);
    await k.say('y6', { cues: [['sneaky', function () { k.to(part(k, '#wolf', '.wbrow'), { y: 8, r: -8 }, 300); }],
      ['climbed', function () {
        k.sfx('whoosh');
        mv(k, '#wolf', { x: 560, y: -340, s: 0.7 }, 900, 'cubic-bezier(.3,0,.4,1)').then(function () { k.sfx('thud'); });
      }]] });
    var w = k.el('#wolf'), dive = null;
    await k.say('y7', { actor: '#clara', cues: [['chimney', function () {
      ['#clara', '#fred', '#mat'].forEach(function (id) { shiver(k, id, 4); });
      dive = (async function () { await mv(k, w, { x: 735, y: -400, s: 0.55 }, 500); k.sfx('whoosh'); await mv(k, w, { x: 735, y: -240, s: 0.55, o: 0 }, 400, 'ease-in'); })();
    }]] });
    await dive;
    await k.wait(300);
  } };

  /* ------------------------------------------------------------ 8. The bathtub */
  var TUB = { x: 1130, to: 520 };
  function bathArt() {
    var splash = '';
    for (var i = 0; i < 8; i++) splash += thing('sp' + i, TUB.to, 520, 1, P.bubble(18 + (i * 7) % 20), true);
    return P.room('#f3e3c8', '#e6cfa8', '#b98a5a', 700) +
      '<rect x="1230" y="150" width="240" height="220" rx="10" fill="#bfe3ee"' + o() + '/><path d="M1350 150V370M1230 260H1470" stroke="' + INK + '" stroke-width="5"/>' +
      '<path d="M1200 140Q1240 260 1226 380H1206ZM1500 140Q1460 260 1474 380H1494Z" fill="#e4573d"' + o(4) + '/>' +
      P.fireplace(TUB.to) + at(1000, 250, 1, P.wallClock('clock')) +
      '<ellipse cx="860" cy="712" rx="230" ry="26" fill="#c8452f" opacity=".55"/>' +
      A.put('mat', 200, 712, 0.62, A.pig(1, { held: 'none' })) +
      A.put('cat', 760, 712, 0.6, A.cat({ sleep: true })) +
      A.put('clara', 880, 712, 0.62, A.pig(2, { held: 'none' })) +
      A.put('wolf', TUB.to, 600, 0.5, A.wolf({ wet: true }), true) +
      at(TUB.x, 700, 1, '<g id="tubm">' + P.bathtub('tub') + at(-120, -176, 1, '<g id="duck">' + A.rubberDuck() + '</g>') + '</g>') +
      A.put('fred', 1420, 712, 0.62, A.pig(0, { held: BRUSH, muddy: true })) + splash;
  }
  var bath = { id: 'bath', run: async function (k) {
    await k.scene(bathArt());
    place(k, '#wolf', { y: -900 });
    k.toy('#duck', function (e) { k.sfx('tink'); return hop(k, e, 30, 360); });
    k.toy('#clock', function (e) { k.sfx('tick'); return wiggle(k, e, 6); });
    k.toy('#cat', function (e) { return hop(k, e, 16, 400); });
    ['#mat', '#clara', '#fred'].forEach(function (id) { pigToy(k, id); });
    await k.wait(300);
    await k.say('z1', { cues: [['cold', function () { wiggle(k, '#tubm', 2); }], ['freddie', function () { hop(k, '#fred', 24, 400); }]] });
    var slide = null;
    await k.ask({ targets: ['#tub'], prompt: 'z2', nudge: 'nudge',
      onHit: function () { k.sfx('whoosh'); slide = k.to('#tubm', { x: TUB.to - TUB.x }, 1200, 'ease-in-out'); arm(k, '#clara', 'r', -60, 400); },
      onTap: async function () {
        await slide;
        arm(k, '#clara', 'r', 0, 400);
        await k.wait(300);
        k.sfx('whoosh');
        await mv(k, '#wolf', { y: 0 }, 500, 'ease-in');
        fx(k, 'splash_big'); k.burst(TUB.to, 520);
        for (var i = 0; i < 8; i++) floatAway(k, '#sp' + i, (i - 3.5) * 70, -120 - (i % 3) * 60);
        ['#mat', '#clara', '#fred'].forEach(function (id) { hop(k, id, 30, 400); });
      } });
    await k.say('z3', { actor: '#wolf', cues: [['cold', function () { shiver(k, '#wolf', 4); }], ['so', function () { shiver(k, '#wolf', 6); }]] });
    await k.say('z4', { cues: [['up', function () {
      k.sfx('whoosh'); fx(k, 'splash_big', { gain: 0.6 });
      mv(k, '#wolf', { y: -1000 }, 500, 'ease-in'); k.to('#duck', { y: -600, o: 0 }, 600, 'ease-in');
    }], ['rocket', function () { for (var i = 0; i < 8; i++) floatAway(k, '#sp' + i, (i - 3.5) * 40, -300); }]] });
  } };

  /* ------------------------------------------------------------ 9. Sorry, and 10. you choose */
  var W9 = { x: 470, y: 712 };
  function sorryArt(cards) {
    return P.sky('g-day') + (cards ? '' : P.sun(240, 140, 54)) + P.cloud(110, 1, '') + P.cloud(240, 0.6, 'd2') +
      hills() + ground(690) +
      at(1330, 712, 0.6, P.brickHouse('bh')) +
      P.grass(760, 732, 1) + P.flower(240, 736, '#fff') + P.flower(1530, 734, '#ffd23c') +
      A.put('hen1', 150, 716, 0.5, A.chicken(0)) + A.put('hen2', 1500, 716, 0.48, A.chicken(1)) +
      A.put('wolf', W9.x, W9.y, WS, A.wolf({ wet: true, duck: true }), true) +
      at(W9.x, 708, 1, P.puddle(330)) +
      pig('fred', 0, 860, 712, PS, { held: 'ball', muddy: true }) + pig('mat', 1, 990, 712, PS, { held: 'none' }) + pig('clara', 2, 1120, 712, PS, { held: 'none' }) +
      [0, 1, 2, 3].map(function (i) { return thing('nb' + i, W9.x + 150 * WS + 20, W9.y - 446 * WS, 1, P.bubble(20 + i * 6), true); }).join('') +
      (cards || '');
  }
  function sorryToys(k) {
    henToy(k, '#hen1'); henToy(k, '#hen2');
    ['#fred', '#mat', '#clara'].forEach(function (id) { pigToy(k, id); });
    var nb = 0;
    k.toy('#wolf', function () {
      k.sfx('whoosh');
      floatAway(k, '#nb' + (nb++ % 4), 120, -260);
      return k.to(part(k, '#wolf', '.head'), { r: -12 }, 150).then(function () { return k.to(part(k, '#wolf', '.head'), { r: 0 }, 400); });
    });
  }
  var sorry = { id: 'sorry', run: async function (k) {
    await k.scene(sorryArt());
    sorryToys(k);
    await k.wait(600);
    k.sfx('whoosh'); floatAway(k, '#nb0', 120, -260);
    await k.wait(900);
    await k.say('q1', { actor: '#wolf', cues: [['sorry', function () { k.to(part(k, '#wolf', '.head'), { r: 8 }, 500); }],
      ['hungry', function () { arm(k, '#wolf', 'l', -30, 500); }]] });
    arm(k, '#wolf', 'l', 0, 500);
    await k.say('q2', { actor: '#wolf', cues: [['anything', function () { k.sfx('tink'); }]] });
    k.to(part(k, '#wolf', '.head'), { r: 0 }, 400);
    await k.say('q3', { actor: '#mat', cues: [['why', function () { look(k, '#fred', 4, 0); look(k, '#clara', -4, 0); }]] });
    look(k, '#fred', 0, 0); look(k, '#clara', 0, 0);
  } };

  /* The three choice cards. */
  var ICON_PARTY = '<g transform="translate(0,-26)"><path d="M-30 40C-40 10-20-10-30-30" fill="none" stroke="' + INK + '" stroke-width="3"/>' +
    '<path d="M-30-30C-76-40-74-110-30-112C14-110 16-40-30-30Z" fill="#e4573d"' + o(4) + '/><path d="M30 40C40 14 20-6 30-24" fill="none" stroke="' + INK + '" stroke-width="3"/>' +
    '<path d="M30-24C-10-32-10-96 30-98C70-96 70-32 30-24Z" fill="#ffd23c"' + o(4) + '/></g>';
  var ICON_AWAY = '<g transform="translate(14,-40)"><path d="M-8-26v-10q0-8 8-8h16q8 0 8 8v10" fill="none" stroke="' + INK + '" stroke-width="6"/>' +
    '<rect x="-34" y="-26" width="84" height="62" rx="9" fill="#b5673a"' + o(4.5) + '/><path d="M-34-4H50" stroke="#8a4a26" stroke-width="4"/>' +
    '<path d="M-60-16h-40M-64 4h-56M-60 24h-36" stroke="#fff8ea" stroke-width="8" stroke-linecap="round"/></g>';
  var ICON_BUBBLES = '<g transform="translate(0,-36)">' + at(-34, 0, 1, P.bubble(34)) + at(30, -26, 1, P.bubble(24)) + at(34, 26, 1, P.bubble(18)) + '</g>';
  function cardsArt() {
    return P.choice('chParty', 360, 250, '#ffd23c', 'Party!', ICON_PARTY, 0.8) +
      P.choice('chAway', 800, 250, '#c6e6a8', 'Go away!', ICON_AWAY, 0.8) +
      P.choice('chJob', 1240, 250, '#bfe3ee', 'Bubble job!', ICON_BUBBLES, 0.8);
  }
  var CHOICES = { chParty: 'party', chAway: 'away', chJob: 'job' };
  var choose = { id: 'choose', run: async function (k) {
    choice = null;
    await k.scene(sorryArt(cardsArt()), 400);
    sorryToys(k);
    function popIn(id) { k.set(id, { s: 0.4 }); k.sfx('pop'); k.to(id, { s: 1, o: 1 }, 450, OVER); }
    await k.say('p1', { cues: [['party', function () { popIn('#chParty'); }], ['away', function () { popIn('#chAway'); }], ['bubbles', function () { popIn('#chJob'); }]] });
    ['#chParty', '#chAway', '#chJob'].forEach(function (id) { k.set(id, { s: 1, o: 1 }); });
    await k.ask({ targets: ['#chParty', '#chAway', '#chJob'], any: true, prompt: 'p2', nudge: 'nudge', hintAfter: 99999, autoAfter: 20000,
      onHit: function (e) {
        choice = CHOICES[e.id]; k.sfx('sparkle');
        k.to(e, { s: 1.15 }, 300, OVER);
        ['chParty', 'chAway', 'chJob'].forEach(function (id) { if (id !== e.id) k.to('#' + id, { o: 0, s: 0.8 }, 400); });
        ['#fred', '#mat', '#clara'].forEach(function (id, i) { hop(k, id, 30, 380 + i * 40); });
      } });
    await k.wait(900);
  } };
  /* An ending runs only if it was picked. Jumping straight to one (?scene=endB) picks it; skipping the choice picks the party. */
  var ENDS = { endA: 'party', endB: 'away', endC: 'job' };
  function mine(k, which) {
    if (!choice) choice = (k.debug.scene && ENDS[k.debug.scene]) || 'party';
    return choice === which;
  }

  /* ------------------------------------------------------------ ending A: the party */
  /* Confetti that drifts down: each piece starts at its own height and moment, sways from side to side
     at a steady speed, turns slowly, and fades only once it reaches the grass. (Calvin: the old fall,
     a fast spinning drop that faded on the way, looked glitchy.) One tween at a time per piece. */
  var NCF = 30;
  function confettiFall(k) {
    for (var i = 0; i < NCF; i++) (function (i) {
      var id = '#cf' + i, r0 = (i * 47) % 180, top = -((i * 71) % 170), land = 700 + (i % 6) * 6, legs = 4, sway = 26 + (i % 3) * 8, side = i % 2 ? 1 : -1;
      var drift = ((i * 53) % 140) - 70, ms = 950 + (i % 4) * 120;
      bg(async function () {
        await k.wait((i * 137) % 1100);
        k.set(id, { x: 0, y: top, r: r0, o: 1 });
        for (var j = 1; j <= legs; j++) {
          await k.to(id, { x: drift * j / legs + (j % 2 ? sway : -sway) * side, y: top + (land - top) * j / legs, r: r0 + j * 55 * side }, ms, 'linear');
        }
        await k.wait(500);
        await k.to(id, { o: 0 }, 500);
      });
    })(i);
  }
  function partyArt() {
    var confetti = '', cols = ['#e4573d', '#ffd23c', '#3f7fb5', '#5f8f4e', '#f6b8cf'];
    for (var i = 0; i < NCF; i++) confetti += thing('cf' + i, 60 + (i * 263) % 1120, -20, 1, '<rect x="-8" y="-5" width="16" height="10" rx="2" fill="' + cols[i % 5] + '"/>', true);
    return P.sky('g-day') + P.sun(1290, 250, 50) + P.cloud(240, 0.6, 'd2') +
      hills() + ground(690) +
      at(1360, 712, 0.55, P.brickHouse('bh')) +
      dz('doe', A.put('doe', 500, 660, 0.4, A.deer('doe'))) +
      '<path d="M40 712V150M1170 712V150" stroke="#8a5a36" stroke-width="12"/>' + P.bunting(40, 1170, 160, 13) +
      at(860, 712, 1, '<rect x="-130" y="-118" width="260" height="20" rx="6" fill="#e9dcc0"' + o(4.5) + '/><path d="M-110-98V0M110-98V0" stroke="#8a5a36" stroke-width="12"/>') +
      at(860, 600, 1, P.brownies('brw')) +
      at(140, 712, 1, P.balloon('bal1', '#e4573d')) + at(270, 712, 1, P.balloon('bal2', '#ffd23c')) + at(400, 712, 1, P.balloon('bal3', '#3f7fb5')) +
      A.put('wolf', 640, 712, 0.58, A.wolf()) +
      dz('hen', A.put('hen', 1000, 716, 0.48, A.chicken(0))) +
      dz('fred', pig('fred', 0, 1110, 712, 0.56, { held: 'ball' })) + dz('mat', pig('mat', 1, 1230, 712, 0.56, { held: 'none' })) + dz('clara', pig('clara', 2, 1350, 712, 0.56, { held: 'none' })) +
      dz('sheep', A.put('sheep', 1500, 712, 0.6, A.sheep())) + confetti;
  }
  var endA = { id: 'endA', run: async function (k) {
    if (!mine(k, 'party')) return;
    await k.scene(partyArt());
    ['#bal1-b', '#bal2-b', '#bal3-b'].forEach(function (b) { k.set(b, { s: 0.22, r: 170 }); });
    k.music('intro', { fadeIn: 1500 });
    var eaten = 0;
    function eat() {
      if (eaten >= 4) return Promise.resolve();
      var b = '#brw-' + (++eaten);
      k.sfx('pop');
      return k.to(b, { x: -260 + (eaten % 2) * 20, y: -110, o: 0 }, 700, 'ease-in').then(function () { k.sfx('tick'); return wiggle(k, '#wolf', 3); });
    }
    k.toy('#brw', function () { return eat(); });
    henToy(k, '#hen');
    k.toy('#sheep', function (e) { fx(k, 'sheep_baa'); return hop(k, e, 24, 420); });
    k.toy('#doe', function (e) { return hop(k, e, 26, 440); });
    ['#fred', '#mat', '#clara'].forEach(function (id) { pigToy(k, id); });
    await k.wait(500);
    await k.say('a1', { cues: [['forgave', function () { k.to(part(k, '#wolf', '.wbrow'), { y: -6 }, 300); hop(k, '#wolf', 20, 400); }],
      ['party', function () { fx(k, 'crowd_cheer', { gain: 0.5, dur: 1600 }); ['#fred', '#mat', '#clara'].forEach(function (id, i) { hop(k, id, 30, 380 + i * 40); }); }]] });
    await k.say('a2', { actor: '#clara' });
    await k.say('a3', { actor: '#wolf', cues: [['watch', function () { arm(k, '#wolf', 'r', -150, 400).then(function () { return arm(k, '#wolf', 'r', 0, 500); }); }]] });
    var n = 0;
    await k.ask({ targets: ['#bal1', '#bal2', '#bal3'], prompt: 'a4', nudge: 'nudge',
      onHit: function (e) {
        n++;
        huff(k, '#wolf', null, 1.7);
        k.sfx('whoosh');
        k.to('#' + e.id + '-b', { s: 1, r: 0 }, 900, OVER);
      },
      onTap: async function () {
        await k.wait(700);
        if (n < 3) return;
        fx(k, 'crowd_cheer', { gain: 0.6, dur: 2400 }); k.sfx('sparkle');
        confettiFall(k);
        k.burst(300, 300); k.burst(800, 250); k.burst(1100, 320);
      } });
    ['#bal1', '#bal2', '#bal3'].forEach(function (id) {
      k.toy(id, function (e) { k.sfx('whoosh'); return k.to(e, { y: -900 }, 2200, 'ease-in').then(function () { k.set(e, { y: 0 }); }); });
    });
    await k.say('a5', { cues: [
      ['dancing', function () { dance(k, ['fred', 'mat', 'clara', 'sheep', 'hen', 'doe']); }],
      ['brownies', function () { hop(k, '#brw', 14, 360); }],
      ['pigs', function () { look(k, '#wolf', 4, 0); dance(k, ['fred', 'mat', 'clara'], false); }],
      ['offered', function () { look(k, '#wolf', 0, 0); eat(); dance(k, ['fred', 'mat', 'clara']); }]] });
    await k.say('a6', { actor: '#wolf' });
    await k.say('a7', { actor: '#fred', cues: [['only', function () { arm(k, '#fred', 'l', 60, 300); arm(k, '#fred', 'r', -60, 300); }]] });
    arm(k, '#fred', 'l', 0, 400); arm(k, '#fred', 'r', 0, 400);
    await k.wait(400);
  } };

  /* ------------------------------------------------------------ ending B: go away */
  function awayArt() {
    var held = '<g id="wsuit" style="opacity:0">' + A.WOLF_HELD.suitcase + '</g>';
    return P.sky('g-eve') + P.sun(1180, 330, 50, '#ffb347') + P.cloud(110, 0.9, '') +
      '<path d="M-20 620Q160 450 420 520T900 600T1620 560V900H-20Z" fill="#a9d68f"/>' +
      // The path narrows into the distance and stops just under the hilltop (Calvin: it went up into the sky).
      trail([[740, 716], [600, 706], [490, 688], [430, 655], [390, 620], [340, 570], [298, 524]], 52, 8, '#e9d8a8') +
      at(250, 560, 0.6, '<g id="sign">' + P.signpost('Another story') + '</g>') +
      dz('doe', A.put('doe', 520, 600, 0.36, A.deer('doe'))) +
      ground(690) +
      at(1330, 712, 0.6, P.brickHouse('bh', thing('dishes', 150, -124, 1,
        '<ellipse cx="0" cy="-6" rx="44" ry="10" fill="#fbf5ea"' + o(3.5) + '/><ellipse cx="0" cy="-22" rx="44" ry="10" fill="#fbf5ea"' + o(3.5) + '/><ellipse cx="0" cy="-38" rx="44" ry="10" fill="#fbf5ea"' + o(3.5) + '/>' +
        at(-30, -60, 1, P.bubble(14)) + at(20, -70, 1, P.bubble(10)), true))) +
      A.put('hen', 300, 716, 0.5, A.chicken(1)) +
      thing('gsuit', 600, 712, 0.58, '<g transform="translate(0,-236)">' + A.WOLF_HELD.suitcase + '</g>') +
      A.put('wolf', 720, 712, 0.58, A.wolf({ rightHand: held }), true) +
      pig('fred', 0, 960, 712, PS, { held: 'ball' }) + pig('mat', 1, 1080, 712, PS, { held: 'none' }) + pig('clara', 2, 1200, 712, PS, { held: 'none' });
  }
  var endB = { id: 'endB', run: async function (k) {
    if (!mine(k, 'away')) return;
    await k.scene(awayArt());
    henToy(k, '#hen');
    k.toy('#sign', function (e) { k.sfx('knock'); return wiggle(k, e, 4); });
    k.toy('#doe', function (e) { return hop(k, e, 26, 440); });
    ['#fred', '#mat', '#clara'].forEach(function (id) { pigToy(k, id); });
    await k.wait(1100);
    await k.ask({ targets: ['#wolf'], prompt: 'v1', nudge: 'nudge',
      onHit: function () { k.sfx('uhoh'); mv(k, '#wolf', { x: -50 }, 500); k.to(part(k, '#wolf', '.head'), { r: 10 }, 500); },
      onTap: function () { return k.say('v2', { actor: '#clara', cues: [['away', function () { arm(k, '#clara', 'l', 100, 400); }]] }); } });
    arm(k, '#clara', 'l', 0, 500);
    await k.say('v3', { actor: '#wolf', cues: [['fine', function () { k.to(part(k, '#wolf', '.head'), { r: 14 }, 500); }]] });
    k.to(part(k, '#wolf', '.head'), { r: 0 }, 400);
    var going = null;
    await k.say('v4', { actor: '#wolf', cues: [
      ['visit', function () { k.to('#gsuit', { o: 0 }, 200); k.to('#wsuit', { o: 1 }, 200); k.sfx('tick'); }],
      ['hood', function () { k.to(part(k, '#wolf', '.wbrow'), { y: 6, r: -8 }, 300); }],
      ['friendly', function () {
        going = (async function () {
          await mv(k, '#wolf', { x: -50, sx: -1 }, 300);
          k.cls('#wolf', 'walking', true);
          await mv(k, '#wolf', { x: -230, sx: -1 }, 1500, 'linear');
          await mv(k, '#wolf', { x: -330, y: -92, sx: -1, s: 0.6 }, 1700, 'linear');
          await mv(k, '#wolf', { x: -422, y: -188, sx: -1, s: 0.32, o: 0 }, 2200, 'linear');
          k.cls('#wolf', 'walking', false);
        })();
      }]] });
    await k.say('v5', { cues: [['off', function () { look(k, '#clara', -4, 0); }],
      ['karate', function () { k.sfx('thud'); k.burst(160, 450); hop(k, '#doe', 30, 400); }]] });
    await going;
    look(k, '#clara', 0, 0);
    await k.say('v6', { cues: [['moved', function () { walk(k, '#fred', { x: 280 }, 1400); walk(k, '#mat', { x: 200 }, 1400); }],
      ['dishes', function () { k.sfx('tink'); k.set('#dishes', { s: 0.4 }); k.to('#dishes', { s: 1, o: 1 }, 500, OVER); }]] });
    await k.wait(300);
  } };

  /* ------------------------------------------------------------ ending C: the bubble job */
  var W12 = { x: 360, y: 712 }, HOOP = { x: 360 + 200 * 0.6, y: 712 - 440 * 0.6 };
  function jobArt() {
    return P.sky('g-day') + P.sun(1310, 230, 50) + P.cloud(110, 1, '') + P.cloud(240, 0.6, 'd2') +
      hills() + at(1460, 640, 0.36, P.brickHouse('bh')) + ground(690) +
      P.grass(600, 732, 1) + P.flower(700, 736, '#fff') + P.flower(1500, 732, '#ffd23c') +
      A.put('hen', 160, 716, 0.5, A.chicken(0)) + A.put('sheep', 1500, 712, 0.6, A.sheep()) +
      A.put('wolf', W12.x, W12.y, 0.6, A.wolf(), true) +
      '<g id="wand" style="opacity:0"><path d="M' + (W12.x + 52) + ' ' + (W12.y - 128) + 'L' + (HOOP.x - 4) + ' ' + (HOOP.y + 40) + '" stroke="' + INK + '" stroke-width="16" stroke-linecap="round"/>' +
        '<path d="M' + (W12.x + 52) + ' ' + (W12.y - 128) + 'L' + (HOOP.x - 4) + ' ' + (HOOP.y + 40) + '" stroke="#e4573d" stroke-width="9" stroke-linecap="round"/>' +
        '<circle cx="' + HOOP.x + '" cy="' + HOOP.y + '" r="40" fill="#dff3f7" fill-opacity=".45"' + o(7) + '/><circle cx="' + HOOP.x + '" cy="' + HOOP.y + '" r="30" fill="none" stroke="#fff" stroke-width="3" opacity=".7"/></g>' +
      pig('clara', 2, 700, 712, PS, { held: 'none' }) +
      at(860, 712, 1, '<g id="fredfloat">' + A.put('fred', 0, 0, 0.55, A.pig(0, { held: 'ball' })) +
        '<g id="fbub" style="opacity:0" pointer-events="none">' + at(0, -92, 1, P.bubble(118)) + '</g></g>') +
      pig('mat', 1, 1010, 712, PS, { held: 'none' }) +
      at(1250, 712, 1, P.haystack('hay')) + strawBits('hb', 1250, 640, 8) +
      bubblePool('bb', HOOP.x + 30, HOOP.y, 3) +
      thing('bigbub', HOOP.x + 30, HOOP.y, 1, P.bubble(118), true);
  }
  var endC = { id: 'endC', run: async function (k) {
    if (!mine(k, 'job')) return;
    await k.scene(jobArt());
    henToy(k, '#hen');
    k.toy('#sheep', function (e) { fx(k, 'sheep_baa'); return hop(k, e, 24, 420); });
    k.toy('#hay', function (e) { return wiggle(k, e, 3); });
    ['#clara', '#mat'].forEach(function (id) { pigToy(k, id); });
    var BUB = [[170, -110], [360, -230], [540, -120]];   // where the three bubbles float to, from the wand
    var bubbles = makeBubbles(k, 'bb', 3, function (i) { return { x: BUB[i][0], y: BUB[i][1], ms: 2200 + i * 300 }; });
    await k.wait(400);
    await k.say('u1', { cues: [['job', function () { hop(k, '#wolf', 20, 400); }], ['waste', function () { puffUp(k, '#wolf', 1.4).then(function () { return puffUp(k, '#wolf', 1); }); }]] });
    await k.say('u2', { actor: '#clara', cues: [['wand', function () { k.sfx('sparkle'); k.to('#wand', { o: 1 }, 400); }], ['blow', function () { hop(k, '#clara', 20, 360); }]] });
    function blowSome(nb) {
      huff(k, '#wolf', null, 1.6);
      bg(async function () { await k.wait(400); for (var i = 0; i < nb; i++) { bubbles.blow(); await k.wait(220); } });
    }
    await k.ask({ targets: ['#wand'], prompt: 'u3', nudge: 'nudge',
      onHit: function () { blowSome(3); },
      onTap: function () { return k.wait(1600); } });
    // Exactly three bubbles to pop, then Freddie floats off (Calvin: popping a stream of ten was too hard).
    await k.ask({ targets: ['#bb0', '#bb1', '#bb2'], prompt: 'u4', nudge: 'nudge',
      onHit: function (e) { bubbles.pop(+e.id.slice(2), true); },
      onTap: function () { return k.wait(300); } });
    // One more puff makes one very big bubble, which drifts over and scoops Freddie up
    // (Calvin: the wolf should be the one who blows it).
    await k.wait(300);
    await puffUp(k, '#wolf', 1.5);
    huff(k, '#wolf', null, 1.9);
    await k.wait(420);
    k.set('#bigbub', { x: 0, y: 0, s: 0.15, o: 1 });
    await k.to('#bigbub', { x: 860 - (HOOP.x + 30), y: 620 - HOOP.y, s: 1 }, 1500, 'cubic-bezier(.3,.6,.4,1)');
    k.set('#fbub', { s: 1, o: 1 }); k.set('#bigbub', { o: 0 });
    k.el('#fbub').removeAttribute('pointer-events');   // the bubble itself is what the kid taps
    k.sfx('sparkle');
    var rise = k.to('#fredfloat', { x: 40, y: -320 }, 1800, 'ease-in-out');
    var fall = null;
    await k.ask({ targets: ['#fredfloat'], prompt: 'u5', nudge: 'nudge',
      onHit: function () {
        k.set('#fbub', { o: 0 }); k.el('#fbub').setAttribute('pointer-events', 'none'); k.sfx('pop');
        fall = rise.then(async function () {
          k.sfx('whoosh');
          await k.to('#fredfloat', { x: 390, y: -70 }, 900, 'ease-in');
          k.sfx('thud'); wiggle(k, '#hay', 4);
        });
      },
      onTap: async function () {
        await fall;
        await k.say('u6', { actor: '#fred', cues: [['again', function () { hopAt(k, '#fredfloat', -70, 40, 400); }]] });
      } });
    bubbles.popAll();
    await k.say('u7', { cues: [['best', function () { fx(k, 'crowd_cheer', { gain: 0.5, dur: 1800 }); k.to(part(k, '#wolf', '.head'), { r: 12 }, 400).then(function () { return k.to(part(k, '#wolf', '.head'), { r: 0 }, 400); }); }]] });
    await k.say('u8', { actor: '#wolf' });
    await k.say('u9', { cues: [['well', function () { look(k, '#wolf', 6, 0); }], ['hardly', function () {
      // He blows Freddie's haystack away (another house, of sorts), and Freddie drops to the ground.
      k.el('#hay').style.pointerEvents = 'none';
      huff(k, '#wolf', null, 1.8);
      bg(async function () {
        await k.wait(450);
        flyBits(k, 'hb', 8, 380, -180, 34, 1100);
        k.to(part(k, '#fred', '.hat'), { x: 120, y: -160, r: 140, o: 0 }, 900, 'ease-out'); hop(k, '#hen', 40, 400);
        k.to('#hay', { x: 560, y: -160, r: 55, o: 0 }, 1300, 'ease-in');
        await k.wait(500);
        await k.to('#fredfloat', { x: 390, y: 0 }, 380, 'ease-in');
        k.sfx('thud');
      });
    }]] });
    await k.wait(900);
    await k.wait(400);
  } };

  /* ------------------------------------------------------------ the end card */
  var end = { id: 'end', run: async function (k) {
    if (!choice) choice = 'party';
    await k.scene(P.sky('g-set') + P.sun(1300, 560, 60, '#ffb347') + hills('#9cc985') + at(1330, 660, 0.36, P.brickHouse('bh')) + ground(690, '#7fb06a') +
      '<g id="endcard" style="opacity:0">' + label(800, 220, 160, 'The End') + '</g>' +
      P.endButtons(360) + P.button('chooseBtn', 800, 488, 420, '#f6b8cf', 'Choose again') +
      pig('fred', 0, 560, 712, 0.45, { held: 'ball' }) + pig('mat', 1, 680, 712, 0.45, { held: 'none' }) + pig('clara', 2, 800, 712, 0.45, { held: 'none' }) +
      (choice === 'away' ? '' : A.put('wolf', 1080, 712, 0.4, A.wolf(), true)));
    k.music('outro', { fadeIn: 2000 });
    ['#fred', '#mat', '#clara', '#wolf'].forEach(function (id) { if (k.el(id)) pigToy(k, id); });
    await k.to('#endcard', { o: 1 }, 900);
    await k.say('e1');
    ['#againBtn', '#homeBtn', '#grownBtn', '#chooseBtn'].forEach(function (b) { k.set(b, { s: 0.4 }); k.to(b, { s: 1, o: 1 }, 400, OVER); });
    k.el('#againBtn').addEventListener('pointerdown', function () { k.sfx('ding'); k.restart(); });
    k.el('#homeBtn').addEventListener('pointerdown', function () { k.sfx('pop'); k.home(); });
    k.el('#grownBtn').addEventListener('pointerdown', function () { k.sfx('pop'); k.notes(); });
    k.el('#chooseBtn').addEventListener('pointerdown', function () { k.sfx('ding'); KB.jump(SCENES.indexOf(choose)); });
    document.documentElement.dataset.kbDone = '1';   // tells tools/check.mjs the episode finished
  } };

  var SCENES = [title, meet, straw, sticks, bricks, wolf1, wolf2, wolf3, bath, sorry, choose, endA, endB, endC, end];
  KB.episode({
    title: 'The Three Little Pigs and the Big Bad Wolf',
    defs: P.DEFS,
    cast: {   // caption name tags, from library/cast.json
      narrator: { name: '', color: '#5c6b78' },
      freddie: { name: 'Freddie', color: '#b8862e' },
      matteo: { name: 'Matteo', color: '#4a7a3c' },
      clara: { name: 'Clara', color: '#2f6a9c' },
      wolf: { name: 'Wolf', color: '#5c6270' }
    },
    scenes: SCENES,
    notes: window.EP_NOTES || ''
  });
})();
