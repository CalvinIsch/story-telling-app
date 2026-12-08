/* Episode 2: "Teddy and the River of Doubt" — the story, scene by scene.
 * Lines are referred to by the ids in script.json. Pictures come from art.js and props.js. */
(function () {
  'use strict';
  var A = ART, P = PROPS, INK = A.INK, o = A.o;
  var OVER = 'cubic-bezier(.3,1.5,.5,1)';   // a little overshoot, for things that pop

  /* ---------------------------------------------------------- helpers (as in episode 1) */
  /* Moves are given in stage pixels. Actors sit inside a scaled wrapper, so x and y are divided by that scale. */
  function sc(k, id) {
    var e = k.el(id), t = e && e.parentNode && e.parentNode.getAttribute && e.parentNode.getAttribute('transform') || '';
    var m = /scale\(([-\d.]+)/.exec(t); return m ? Math.abs(+m[1]) || 1 : 1;
  }
  function scr(k, id, props) { var s = sc(k, id), q = {}; for (var p in props) q[p] = (p === 'x' || p === 'y') ? props[p] / s : props[p]; return q; }
  function mv(k, id, props, ms, ease) { return k.to(id, scr(k, id, props), ms, ease); }
  function place(k, id, props) { return k.set(id, scr(k, id, props)); }

  function part(k, actor, sel) { var e = k.el(actor); return e ? e.querySelector(sel) : null; }
  function parts(k, actor, sel) { var e = k.el(actor); return e ? Array.from(e.querySelectorAll(sel)) : []; }
  function arm(k, actor, side, r, ms) { return k.to(part(k, actor, '.arm-' + side), { r: r }, ms || 600); }
  function look(k, actor, x, y) { parts(k, actor, '.pupil').forEach(function (p) { k.to(p, { x: x, y: y || 0 }, 350); }); }
  function brows(k, actor, y, tilt) {
    var l = part(k, actor, '.brow-l'), r = part(k, actor, '.brow-r');
    if (l) k.to(l, { y: y, r: tilt || 0 }, 250);
    if (r) k.to(r, { y: y, r: -(tilt || 0) }, 250);
  }
  function walk(k, id, props, ms, cls) {
    k.cls(id, cls || 'walking', true);
    return mv(k, id, props, ms, 'cubic-bezier(.3,.3,.6,1)').then(function () { k.cls(id, cls || 'walking', false); });
  }
  function hop(k, target, h, ms) {
    return k.to(target, { y: -(h || 30) }, (ms || 360) / 2, 'ease-out').then(function () { return k.to(target, { y: 0 }, (ms || 360) / 2, 'ease-in'); });
  }
  function wiggle(k, target, deg) {
    return k.to(target, { r: deg || 5 }, 120).then(function () { return k.to(target, { r: -(deg || 5) }, 160); }).then(function () { return k.to(target, { r: 0 }, 140); });
  }
  function draw(k, el, ms, delay) {   // "ink in" a path that has pathLength=100
    var a = el.animate([{ strokeDashoffset: 100 }, { strokeDashoffset: 0 }], { duration: ms, delay: delay || 0, fill: 'forwards', easing: 'ease-in-out' });
    a.playbackRate = k.debug.rate; return a;
  }
  /* Recorded sound if the build has it, otherwise a synthesized stand-in (or silence). */
  var STANDIN = { splash_big: 'splash', dog_bark: 'boing', paddle: null, kids_whee: 'ding', monkey: 'boing', macaw: 'tink', crash: 'thud' };
  function fx(k, name, opts) {
    var d = window.KB_DATA || {};
    if (d.sfx && d.sfx[name]) return k.sfx(name, opts);
    var s = STANDIN[name]; if (s === undefined) s = name;
    if (s) k.sfx(s, opts);
    return null;
  }
  function label(x, y, size, text, fill) {
    return '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-size="' + size + '" font-weight="900" fill="' + (fill || INK) + '" stroke="#fff8ea" stroke-width="' + (size * 0.14) + '" stroke-linejoin="round" paint-order="stroke">' + text + '</text>';
  }
  /* A dugout canoe with people in it. Everything below the waterline is clipped away. */
  function canoe(id, x, y, s, len, inner) {
    return '<g transform="translate(' + x + ',' + y + ') scale(' + s + ')"><g id="' + id + '"><g class="float">' +
      '<clipPath id="cl-' + id + '"><rect x="-900" y="-900" width="1800" height="910"/></clipPath>' +
      P.canoeBack(len) + '<g clip-path="url(#cl-' + id + ')">' + inner + '</g>' + P.canoeFront(len) + '</g></g></g>';
  }
  function paddlerAt(x, n, id) { return '<g transform="translate(' + x + ',0) scale(.55)">' + P.paddler(n, id) + '</g>'; }
  var TRIG = function () { return A.hound('#8a5a32', '#c9a066'); };   // Trigueiro, Kermit's dog
  function ground(y, c) { return '<path d="M0 ' + y + 'Q400 ' + (y - 30) + ' 800 ' + (y - 6) + 'T1600 ' + (y - 14) + 'V900H0Z" fill="' + (c || '#7fb06a') + '"/>'; }
  function animals(k) {   // the toys that appear in several jungle scenes
    k.toy('#monkey', function (e) { fx(k, 'monkey'); return hop(k, e, 40, 500); });
    k.toy('#macaw', function (e) { fx(k, 'macaw'); return wiggle(k, e, 10); });
    k.toy('#tapir', function (e) { return hop(k, e, 22, 420); });
    k.toy('#trig', function (e) { fx(k, 'dog_bark'); return hop(k, e, 26); });
  }
  function monkeyAt(x, y, s) { return A.put('monkey', x, y, s || 0.6, A.monkey()); }
  function macawAt(x, y, s) { return A.put('macaw', x, y, s || 0.55, A.macaw()); }

  /* ------------------------------------------------------------ title */
  function titleArt() {
    return P.sky('g-humid') + P.cloud(110, 0.9, '') + P.cloud(200, 0.7, 'd2') +
      P.jungle(470, 0) + P.river(460, 900, 5) +
      P.palm(120, 560, 1.1, 40) + P.palm(1500, 540, 1.05, -50) + macawAt(1440, 330, 0.5) +
      '<g id="titletext">' + label(800, 170, 96, 'Teddy and the') + label(800, 300, 132, 'River of Doubt') +
      '<g transform="translate(800,376) rotate(-3)"><rect x="-236" y="-38" width="472" height="68" rx="34" fill="#2f8f8a"' + o() + '/>' +
      '<text x="0" y="13" text-anchor="middle" font-size="40" font-weight="800" fill="#fff8ea">A mostly true story</text></g></g>' +
      canoe('boat', 1060, 650, 0.95, 260,
        A.put('teddyT', -90, 84, 0.45, A.teddy()) + A.put('kermitT', 60, 96, 0.45, A.kermit()) + A.put('trig', 190, 6, 0.4, TRIG())) +
      '<g transform="translate(400,640)"><g id="startBtn"><g class="pulse"><circle r="104" fill="#ffd23c"' + o(9) + '/><path d="M-30-52L54 0-30 52Z" fill="' + INK + '" stroke="' + INK + '" stroke-width="10" stroke-linejoin="round"/></g></g></g>' +
      '<g id="starthint">' + label(400, 812, 46, 'Tap to start') + '</g>';
  }
  var title = { id: 'title', run: async function (k) {
    await k.scene(titleArt());
    if (!k.started()) await k.start('#startBtn');
    mv(k, '#startBtn', { s: 0, o: 0 }, 450); mv(k, '#starthint', { o: 0 }, 300);
    k.music('intro', { fadeIn: 200 });
    animals(k);
    arm(k, '#teddyT', 'r', -150, 500); arm(k, '#kermitT', 'l', 150, 500);
    await k.wait(1500);
    await k.say('t1');
    arm(k, '#teddyT', 'r', 0, 500); arm(k, '#kermitT', 'l', 0, 500);
    await k.wait(500);
  } };

  /* ------------------------------------------------------ Sagamore Hill */
  var KIDS = [   // [id, start x, final x, scale, art]
    ['kidK', 560, 0, 0.62, function () { return A.kermitKid(); }],
    ['kid1', 500, 1360, 0.64, function () { return A.kid(0).replace('class="kid"', 'class="kid smile"'); }],
    ['kid2', 442, 1412, 0.6, function () { return A.kid(5).replace('class="kid"', 'class="kid smile"'); }],
    ['kid3', 388, 1462, 0.56, function () { return A.kid(10, { shirt: '#5b7bd5' }).replace('class="kid"', 'class="kid smile"'); }],
    ['kid4', 338, 1512, 0.5, function () { return A.kid(30, { shirt: '#2f8f8a' }).replace('class="kid"', 'class="kid smile"'); }],
    ['kid5', 278, 1562, 0.74, function () { return A.kid(15, { shirt: '#d8669a' }).replace('class="kid"', 'class="kid smile"'); }]
  ];
  function homeArt() {
    return P.sky('g-day') + P.sun(1400, 130, 56) + P.cloud(100, 1, '') + P.cloud(180, 0.7, 'd2') +
      '<path d="M0 560Q300 430 620 470T1100 520T1600 500V900H0Z" fill="#9ccf86"/>' +
      '<g transform="translate(560,470) scale(.62)">' + P.sagamore() + '</g>' +
      P.tree(220, 520, 0.7, 'round') + P.tree(930, 520, 0.6, 'pine') + P.tree(1480, 540, 0.8, 'round') +
      ground(640, '#8cbf6a') +
      '<g transform="translate(700,716) scale(.8)">' + P.haystack('hay') + '</g>' +
      '<ellipse cx="960" cy="712" rx="126" ry="26" fill="#63bcd4"' + o(4) + '/><path d="M880 708q20-8 40 0M990 716q20-8 40 0" stroke="#c9eef6" stroke-width="4" fill="none" stroke-linecap="round"/>' +
      '<g transform="translate(1230,716) scale(.9)">' + P.fence('fence') + '</g>' +
      P.grass(470, 760, 1.1) + P.grass(1100, 780, 1) + P.flower(620, 790, '#fff') + P.flower(1360, 800, '#ffd23c') +
      KIDS.map(function (c) { return A.put(c[0], c[1], 716, c[3], c[4]()); }).join('') +
      A.put('teddy', 150, 716, 0.62, A.teddy({ home: true })) +
      A.put('trig', 1080, 716, 0.5, TRIG()) +
      '<g id="bubble" style="opacity:0"><circle cx="250" cy="360" r="12" fill="#fff"' + o(4) + '/><circle cx="282" cy="320" r="18" fill="#fff"' + o(4) + '/>' +
      '<ellipse cx="390" cy="230" rx="120" ry="100" fill="#fff"' + o(5) + '/>' +
      '<g transform="translate(390,318) scale(.66)"><g id="littleT"><g class="kid">' + A.kid(0, { shirt: '#c9b27a' }).replace('<g class="kid">', '<g>') + '</g></g></g></g>';
  }
  async function parade(k, c, delay) {
    var id = '#' + c[0], sx = c[1], X = function (x) { return x - sx; };
    await k.wait(delay);
    k.cls(id, 'happy', true); var kd = part(k, id, '.kid'); if (kd) kd.classList.add('happy');
    await mv(k, id, { x: X(580) }, 420, 'linear');
    k.sfx('boing');
    await mv(k, id, { x: X(700), y: -210 }, 380, 'ease-out');
    await mv(k, id, { x: X(830), y: 0 }, 380, 'ease-in');
    await mv(k, id, { x: X(850) }, 140, 'linear');
    fx(k, 'splash');
    await mv(k, id, { x: X(1060), y: 18 }, 650, 'linear');
    await mv(k, id, { x: X(1112), y: 0 }, 260);
    if (!c[2]) { k.sfx('boing'); await mv(k, id, { x: X(1230), y: -126 }, 460, OVER); return; }
    await mv(k, id, { x: X(1350), sy: 0.6 }, 620, 'linear');
    await mv(k, id, { x: X(c[2]), sy: 1 }, 460);
    if (kd) kd.classList.remove('happy');
  }
  var home = { id: 'home', run: async function (k) {
    await k.scene(homeArt());
    KIDS.forEach(function (c) { place(k, '#' + c[0], { o: 0, y: 30 }); });
    place(k, '#trig', { x: -1300 });
    k.toy('#teddy', function (e) { return hop(k, e, 20); });
    await k.wait(600);
    await k.say('h1', { cues: [
      ['little', function () { mv(k, '#bubble', { o: 1 }, 500); }],
      ['skinny', function () { mv(k, '#littleT', { sx: 0.7 }, 500); }],
      ['scared', function () { k.cls('#littleT', 'shake', true); }]] });
    await k.say('h2', { cues: [
      ['brave', function () { k.cls('#littleT', 'shake', false); mv(k, '#littleT', { sx: 1.15 }, 500, OVER); hop(k, '#teddy', 20); }],
      ['six', function () {
        mv(k, '#bubble', { o: 0 }, 500);
        KIDS.forEach(function (c, i) { k.wait(i * 180).then(function () { k.sfx('pop'); return mv(k, '#' + c[0], { o: 1, y: 0 }, 400, OVER); }); });
      }],
      ['too', function () { arm(k, '#teddy', 'l', 60, 500); }]] });
    arm(k, '#teddy', 'l', 0, 400); arm(k, '#teddy', 'r', -150, 500);
    await k.say('h3', { actor: '#teddy', cues: [
      ['over', function () { arm(k, '#teddy', 'r', -110, 300); }],
      ['through', function () { arm(k, '#teddy', 'r', -150, 300); }],
      ['never', function () { brows(k, '#teddy', -6); }]] });
    arm(k, '#teddy', 'r', -60, 600); brows(k, '#teddy', 0);
    var run = null;
    await k.ask({ targets: ['#hay'], prompt: 'h4', nudge: 'nudge', onHit: function () {
      fx(k, 'kids_whee'); hop(k, '#hay', 12, 300);
      run = Promise.all(KIDS.map(function (c, i) { return parade(k, c, i * 330); }));
    }, onTap: function () { return k.together(run, k.say('h5')); } });
    arm(k, '#teddy', 'r', 0, 600);
    await k.say('h6', { cues: [
      ['kermit', function () { k.sfx('sparkle'); hop(k, '#kidK', 24, 400); }],
      ['bravest', function () { arm(k, '#kidK', 'l', 150, 300); arm(k, '#kidK', 'r', -150, 300); }],
      ['too', function () { fx(k, 'uhoh'); wiggle(k, '#kidK', 9).then(function () { return wiggle(k, '#kidK', 7); }); brows(k, '#teddy', -8); }]] });
    arm(k, '#kidK', 'l', 0, 400); arm(k, '#kidK', 'r', 0, 400); brows(k, '#teddy', 0);
    k.cls('#trig', 'wag', true);
    await k.together(mv(k, '#trig', { x: 0 }, 2600, 'ease-out'), k.say('h7', { cues: [
      ['everywhere', function () { fx(k, 'dog_bark'); }],
      ['dangerous', function () { wiggle(k, '#kidK', 8); hop(k, '#trig', 20); }]] }));
    await k.wait(300);
  } };

  /* ------------------------------------------------------------- study */
  function moose() {   // the Bull Moose party poster
    return '<g transform="translate(270,250)"><rect x="-130" y="-150" width="260" height="300" rx="8" fill="#fff8ea"' + o(6) + '/>' +
      '<path d="M-38-64C-90-80-110-130-96-140C-86-120-72-122-74-140C-62-120-52-120-56-140C-40-112-34-96-30-84Z" fill="#c9a66b"' + o(4) + '/>' +
      '<path d="M38-64C90-80 110-130 96-140C86-120 72-122 74-140C62-120 52-120 56-140C40-112 34-96 30-84Z" fill="#c9a66b"' + o(4) + '/>' +
      '<path d="M-40-80C-44-30-30 40 0 50C30 40 44-30 40-80C30-96-30-96-40-80Z" fill="#7a4a2a"' + o() + '/>' +
      '<ellipse cx="0" cy="38" rx="26" ry="18" fill="#9a6236"' + o(4) + '/><circle cx="-9" cy="36" r="4" fill="' + INK + '"/><circle cx="9" cy="36" r="4" fill="' + INK + '"/>' +
      '<circle cx="-18" cy="-40" r="6" fill="' + INK + '"/><circle cx="18" cy="-40" r="6" fill="' + INK + '"/>' +
      '<text x="0" y="104" text-anchor="middle" font-size="34" font-weight="900" fill="#b3261e">VOTE TEDDY</text></g>';
  }
  function studyArt() {
    return P.room('#e9d3a8', '#8a5a3a', '#9a6a44', 716) +
      '<g id="poster">' + moose() + '</g>' +
      '<g transform="translate(1020,330) scale(.78)"><g id="map">' + P.brazilMap('bmap') + '</g></g>' +
      '<g transform="translate(760,716)"><rect x="-90" y="-120" width="180" height="120" rx="10" fill="#6b4a3a"' + o() + '/><rect x="-110" y="-150" width="220" height="40" rx="14" fill="#8a5a3a"' + o() + '/></g>' +
      A.put('trig', 800, 734, 0.5, TRIG()) +
      '<g transform="translate(800,620)"><g class="zzz" fill="#5c6b78" font-size="34" font-weight="900"><text>z</text><text x="10">z</text><text x="20">z</text></g></g>' +
      A.put('teddy', 500, 716, 0.78, A.teddy({ home: true })) +
      '<g id="presstar" style="opacity:0" transform="translate(500,250)"><path class="twinkle" d="M0-48l14 31 34 4-25 23 7 34-30-17-30 17 7-34-25-23 34-4z" fill="#ffd23c"' + o() + '/></g>' +
      '<g transform="translate(800,400)">' + P.newspaper('paper', 'TEDDY LOSES!') + '</g>';
  }
  var study = { id: 'study', run: async function (k) {
    await k.scene(studyArt());
    place(k, '#map', { s: 0.3, o: 0 });
    var rl = k.el('#mapriver'); rl.setAttribute('pathLength', '100'); rl.style.strokeDasharray = '100'; rl.style.strokeDashoffset = '100';
    k.toy('#trig', function (e) { fx(k, 'dog_bark'); return hop(k, e, 20); });
    k.toy('#poster', function (e) { return wiggle(k, e, 4); });
    await k.wait(500);
    await k.say('b1', { cues: [
      ['president', function () { k.sfx('sparkle'); place(k, '#presstar', { s: 0.3 }); mv(k, '#presstar', { o: 1, s: 1 }, 500, OVER); arm(k, '#teddy', 'r', -150, 400); }],
      ['again', function () { mv(k, '#presstar', { o: 0 }, 400); hop(k, '#poster', 14, 400); }],
      ['lost', function () {
        arm(k, '#teddy', 'r', 0, 500); brows(k, '#teddy', 4, -10);
        place(k, '#paper', { s: 0.3 }); k.sfx('whoosh'); mv(k, '#paper', { s: 1, o: 1 }, 600, OVER);
        mv(k, '#poster', { r: 12, y: 30 }, 900, 'ease-in');
      }]] });
    await k.say('b2', { cues: [
      ['sulk', function () { look(k, '#teddy', -4, 4); }],
      ['teddy', function () { brows(k, '#teddy', -6); look(k, '#teddy', 5); k.sfx('whoosh'); mv(k, '#paper', { x: -900, r: -60, o: 0 }, 900, 'ease-in'); }],
      ['map', function () { k.sfx('pop'); mv(k, '#map', { s: 1, o: 1 }, 700, OVER); arm(k, '#teddy', 'r', -110, 500); }]] });
    await k.say('b3', { cues: [
      ['river', function () { draw(k, rl, 1800); }],
      ['doubt', function () { k.sfx('uhoh'); wiggle(k, '#mapq', 12); }]] });
    arm(k, '#teddy', 'l', 150, 300); arm(k, '#teddy', 'r', -150, 300);
    k.sfx('ding'); hop(k, '#teddy', 34, 420);
    await k.say('b4', { actor: '#teddy' });
    arm(k, '#teddy', 'l', 0, 500); arm(k, '#teddy', 'r', -110, 500);
    await k.say('b4b', { actor: '#teddy' });
    arm(k, '#teddy', 'r', 0, 500);
    await k.wait(300);
  } };

  /* -------------------------------------------------------- meet Rondon */
  function meetArt() {
    return P.sky('g-humid') + P.cloud(120, 0.8, 'd2') +
      P.jungle(470, 1) + P.river(462, 600, 3) +
      canoe('moored', 1240, 590, 0.7, 240, '') +
      ground(620, '#8fb86a') +
      P.palm(80, 650, 1.05, 30) + P.palm(1530, 660, 1.1, -40) + monkeyAt(140, 370, 0.5) + macawAt(1470, 360, 0.5) +
      P.grass(560, 760, 1) + P.grass(1050, 770, 1.1) +
      A.put('teddy', 360, 716, 0.64, A.teddy()) +
      A.put('kermit', 720, 716, 0.64, A.kermit({ bandage: true })) +
      A.put('trig', 880, 716, 0.48, TRIG()) +
      A.put('rondon', 1130, 716, 0.66, A.rondon());
  }
  var meet = { id: 'meet', run: async function (k) {
    await k.scene(meetArt());
    place(k, '#kermit', { x: 1100 }); place(k, '#trig', { x: 1000 }); place(k, '#rondon', { x: 700 });
    animals(k);
    look(k, '#teddy', 5);
    var enter = k.together(walk(k, '#kermit', { x: 0 }, 3000), walk(k, '#trig', { x: 0 }, 3200));
    k.cls('#trig', 'wag', true);
    await k.say('b5', { cues: [
      ['fallen', function () { arm(k, '#kermit', 'r', -165, 400); }],
      ['fine', function () { arm(k, '#kermit', 'r', 0, 400); hop(k, '#kermit', 16); }]] });
    await enter;
    await k.say('b6', { cues: [
      ['look', function () { look(k, '#kermit', -6); brows(k, '#kermit', -4); }],
      ['father', function () { look(k, '#teddy', 6); brows(k, '#teddy', -5); }],
      ['kermit', function () { arm(k, '#teddy', 'r', -60, 500); }]] });
    arm(k, '#teddy', 'r', 0, 500); brows(k, '#kermit', 0); brows(k, '#teddy', 0);
    var rin = walk(k, '#rondon', { x: 0 }, 2600);
    await k.say('b7', { cues: [
      ['jungle', function () { look(k, '#teddy', 6); look(k, '#kermit', 6); }],
      ['commander', function () { hop(k, '#rondon', 12, 300); k.sfx('ding'); }],
      ['orders', function () { arm(k, '#rondon', 'r', -150, 400); }]] });
    await rin;
    arm(k, '#rondon', 'r', 0, 400);
    await k.say('b8', { actor: '#rondon', cues: [['orders', function () { arm(k, '#rondon', 'r', -136, 400); }]] });
    arm(k, '#rondon', 'r', 0, 500);
    arm(k, '#teddy', 'r', -150, 400); arm(k, '#kermit', 'r', -150, 400);
    await k.wait(900);
    arm(k, '#teddy', 'r', 0, 400); arm(k, '#kermit', 'r', 0, 400);
    await k.wait(400);
  } };

  /* ------------------------------------------------------- down the river */
  function riverArt() {
    var ants = '';
    for (var i = 0; i < 7; i++) ants += '<g transform="translate(' + (i * 38) + ',' + ((i % 2) * 6) + ') scale(.9)">' + A.ant() + '</g>';
    return P.sky('g-humid') + P.cloud(110, 0.8, '') +
      P.jungle(410, 2) + A.put('tapir', 1170, 420, 0.42, A.tapir()) + P.river(400, 660, 4) +
      monkeyAt(250, 290, 0.55) +
      canoe('canoeA', 560, 600, 0.9, 260, paddlerAt(-170, 0) + A.put('teddyA', 0, 84, 0.42, A.teddy()) + paddlerAt(170, 1)) +
      canoe('canoeK', 1040, 560, 0.8, 170, paddlerAt(-90, 2) + A.put('kermitK', 10, 92, 0.42, A.kermit()) + A.put('trigK', 120, 6, 0.36, TRIG())) +
      P.rock(1330, 630, 0.9) + '<g transform="translate(1330,600)"><g id="poleWrap">' + P.pole('pole') + '</g></g>' +
      ground(680, '#8fb86a') + P.palm(1500, 700, 1.05, -40) + macawAt(1450, 410, 0.5) +
      '<g transform="translate(330,716) scale(.85)">' + P.tripod('tripod') + '</g>' +
      A.put('rondon', 190, 716, 0.56, A.rondon()) +
      '<g id="tick" style="opacity:0">' + label(330, 520, 60, '&#10003;', '#2f8f8a') + '</g>' +
      '<rect id="night" x="-10" y="-10" width="1620" height="920" fill="#1c2747" style="opacity:0" pointer-events="none"/>' +
      '<g id="nightsky" style="opacity:0" pointer-events="none">' + P.stars(26, 300) + P.moon(1180, 110, 42) + '</g>' +
      '<g id="line" style="opacity:0">' + P.undies(980, 716) + '</g>' +
      '<g transform="translate(1640,712)"><g id="ants">' + ants + '</g></g>';
  }
  var river = { id: 'river', run: async function (k) {
    await k.scene(riverArt());
    place(k, '#canoeA', { x: -1000 }); place(k, '#canoeK', { x: -1400 }); place(k, '#pole', { r: -90 });
    animals(k);
    k.ambient('jungle_loop', 0.25);
    k.cls('#canoeA', 'rowing', true); k.cls('#canoeK', 'rowing', true);
    var enter = k.together(mv(k, '#canoeA', { x: 0 }, 5200, 'cubic-bezier(.2,.4,.4,1)'), mv(k, '#canoeK', { x: 0 }, 5600, 'cubic-bezier(.2,.4,.4,1)'));
    await k.wait(400);
    await k.say('r1', { cues: [['canoes', function () { fx(k, 'paddle'); }]] });
    await enter;
    k.cls('#canoeA', 'rowing', false); k.cls('#canoeK', 'rowing', false);
    look(k, '#rondon', 6);
    await k.say('r2', { cues: [['measure', function () { arm(k, '#rondon', 'r', -60, 500); }], ['map', function () { hop(k, '#tripod', 8, 300); }]] });
    await k.ask({ targets: ['#pole'], prompt: 'r3', nudge: 'nudge', onHit: function () {
      mv(k, '#pole', { r: 0 }, 700, OVER);
    }, onTap: async function () {
      await k.wait(500);
      look(k, '#rondon', 8, -2); k.sfx('tick'); mv(k, '#tick', { o: 1 }, 200);
      await k.wait(700); mv(k, '#tick', { o: 0 }, 300);
    } });
    var step = 0;
    var again = function () {
      step += 40;
      mv(k, '#pole', { r: -90 }, 250);
      mv(k, '#canoeK', { x: step }, 400);
      k.wait(300).then(function () { k.sfx('tick'); return mv(k, '#pole', { r: 0 }, 400, OVER); });
      place(k, '#tick', { o: 1 }); k.wait(500).then(function () { place(k, '#tick', { o: 0 }); });
    };
    await k.say('r4', { cues: [['again', again], ['again', function () { again(); brows(k, '#teddyA', 5, -8); }], ['again', again]] });
    arm(k, '#teddyA', 'l', 150, 350); arm(k, '#teddyA', 'r', -150, 350);
    await k.say('r5', { actor: '#teddyA', cues: [['next', function () { brows(k, '#teddyA', -8); }]] });
    arm(k, '#teddyA', 'l', 0, 500); arm(k, '#teddyA', 'r', 0, 500); brows(k, '#teddyA', 0);
    arm(k, '#rondon', 'r', -110, 400);
    await k.say('r6', { actor: '#rondon' });
    arm(k, '#rondon', 'r', 0, 500);
    await k.say('r7', { cues: [
      ['fast', function () { hop(k, '#canoeA', 16, 360); }],
      ['carefully', function () { look(k, '#rondon', 8, -2); hop(k, '#tripod', 8, 300); }],
      ['first', function () { k.cls('#canoeK', 'rowing', true); mv(k, '#canoeK', { x: 230 }, 1300, 'ease-out').then(function () { k.cls('#canoeK', 'rowing', false); }); }]] });
    look(k, '#teddyA', 6);
    await k.say('r8', { actor: '#teddyA', cues: [['wonder', function () { brows(k, '#teddyA', -6, 8); }]] });
    brows(k, '#teddyA', 0);
    await k.say('r9', { cues: [
      ['night', function () { mv(k, '#night', { o: 0.6 }, 1500); mv(k, '#nightsky', { o: 1 }, 1500); mv(k, '#line', { o: 1 }, 1200); k.ambient('night_loop', 0.25); }],
      ['ants', function () { mv(k, '#ants', { x: -560 }, 2600, 'linear'); }],
      ['leg', function () {
        mv(k, '#ants', { x: -560 }, 10);
        mv(k, '#undiesR', { x: 200, y: 160, r: 30 }, 1600, 'ease-in');
        mv(k, '#ants', { x: 200 }, 1600, 'linear');
      }]] });
    await k.wait(600);
  } };

  /* ------------------------------------------------------------- the falls */
  function fallsArt() {
    var foam = '';
    [[470, 0], [500, 1], [540, 0], [580, 1], [610, 0]].forEach(function (f) {
      foam += '<path class="foam ' + (f[1] ? 'f2' : '') + '" d="M760 ' + f[0] + 'q60-10 120 0t120 0t120 0t60 0" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".85"/>';
    });
    var drop = '';
    for (var i = 0; i < 6; i++) drop += '<path class="foam ' + (i % 2 ? 'f2' : '') + '" d="M' + (1156 + i * 18) + ' 400Q' + (1166 + i * 20) + ' 520 ' + (1170 + i * 22) + ' 660" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".9"/>';
    return P.sky('g-humid') + P.cloud(110, 0.8, 'd3') +
      P.jungle(400, 3) +
      '<rect x="-10" y="390" width="1180" height="380" fill="url(#g-river)"/>' + P.waves(420, 620, 4, '#a8ddd2') + foam +
      '<path d="M1150 380H1610V660H1150Z" fill="#7f7a74"/><path d="M1150 380H1610V420H1150Z" fill="#5e9b50"/>' +
      P.tree(1440, 430, 0.55, 'round') + P.tree(1560, 440, 0.6, 'round') +
      '<path d="M1140 396H1262L1290 664H1140Z" fill="#cfeef0"/>' + drop +
      '<rect x="1100" y="640" width="520" height="280" fill="url(#g-river)"/>' + P.waves(680, 880, 4, '#a8ddd2') +
      '<g fill="#fff" opacity=".85"><circle class="pulse" cx="1190" cy="660" r="36"/><circle class="pulse" cx="1250" cy="672" r="30"/><circle cx="1150" cy="676" r="24"/></g>' +
      /* the island at the top of the rapids */
      '<path d="M790 470Q820 420 900 418Q980 420 1010 470Z" fill="#c9b27a"' + o(4) + '/>' + P.palm(870, 452, 0.42, 10) + P.palm(950, 456, 0.36, -20) +
      P.rock(1060, 560, 0.5) + P.rock(1110, 470, 0.4) + P.rock(1450, 660, 0.9) +
      /* the near bank, bottom left */
      '<path d="M-10 640Q300 620 600 660T1100 730V910H-10Z" fill="#8fb86a"/>' + P.grass(420, 760, 1) +
      canoe('canoeA', 300, 610, 0.8, 240, paddlerAt(-150, 0) + A.put('teddyA', 0, 84, 0.42, A.teddy()) + paddlerAt(150, 1)) +
      A.put('rondon', 110, 716, 0.55, A.rondon()) +
      canoe('canoeK', 560, 560, 0.75, 170, paddlerAt(-100, 2, 'joaoK') + A.put('kermitK', 0, 92, 0.42, A.kermit()) + A.put('trigK', 60, 6, 0.36, TRIG()) + paddlerAt(130, 0, 'simK')) +
      /* the overturned canoe that drifts off */
      '<g transform="translate(1330,712) scale(.6)"><g id="hull" style="opacity:0">' + '<path d="M-190 6C-150-40 150-40 190 6Z" fill="#7a4a2a"' + o() + '/><path d="M-150-6C-80-26 80-26 150-6" fill="none" stroke="#5a3520" stroke-width="6" stroke-linecap="round"/>' + '</g></g>' +
      /* João, who swam ashore */
      '<g transform="translate(1040,712) scale(.42)"><g id="joao" style="opacity:0">' + P.paddler(2) + '</g></g>' +
      /* the tree and the branch that saved him */
      '<path d="M1590 640V420" stroke="#7a5a3c" stroke-width="34" stroke-linecap="round"/>' +
      '<g transform="translate(1585,500)"><g id="branch"><path d="M0 0Q-120 10-230 50" fill="none" stroke="' + INK + '" stroke-width="22" stroke-linecap="round"/><path d="M0 0Q-120 10-230 50" fill="none" stroke="#9a7b4f" stroke-width="13" stroke-linecap="round"/>' +
      '<g fill="#4c9a66"' + o(3) + '><ellipse cx="-120" cy="-6" rx="34" ry="18"/><ellipse cx="-60" cy="-12" rx="26" ry="14"/></g>' +
      '<rect x="-260" y="-40" width="270" height="120" fill="#000" opacity="0"/></g></g>' +
      /* swimming Kermit and Trigueiro, cut off at the water */
      '<clipPath id="pool"><rect x="1100" y="0" width="520" height="702"/></clipPath>' +
      '<g clip-path="url(#pool)" pointer-events="none">' +
      '<g class="bob">' + A.put('kswim', 1340, 900, 0.5, A.kermit({ wet: true })) + '</g>' +
      '<g class="bob b2">' + A.put('dswim', 1440, 744, 0.5, TRIG()) + '</g>' +
      A.put('khang', 1400, 800, 0.5, A.kermit({ wet: true })) + '</g>' +
      P.palm(1540, 400, 0.6, -20) + macawAt(1500, 250, 0.42);
  }
  var falls = { id: 'falls', run: async function (k) {
    await k.scene(fallsArt());
    place(k, '#kswim', { y: 150 }); place(k, '#dswim', { y: 80 }); place(k, '#khang', { o: 0, y: 60 });
    place(k, part(k, '#khang', '.arm-l'), { r: 165 }); place(k, part(k, '#khang', '.arm-r'), { r: -165 });
    place(k, '#canoeA', { x: -700 });
    animals(k);
    k.ambient('river_rapids_loop', 0.35);
    k.cls('#canoeA', 'rowing', true);
    mv(k, '#canoeA', { x: 0 }, 4000, 'ease-out').then(function () { k.cls('#canoeA', 'rowing', false); });
    await k.say('w1', { cues: [
      ['roar', function () { fx(k, 'crash'); }],
      ['island', function () { k.sfx('sparkle'); look(k, '#kermitK', 6, -3); }]] });
    arm(k, '#rondon', 'r', -120, 400); look(k, '#rondon', 6);
    await k.say('w2', { actor: '#rondon', cues: [['bank', function () { arm(k, '#rondon', 'r', -60, 400); }]] });
    arm(k, '#rondon', 'r', 0, 400);
    walk(k, '#rondon', { x: -360 }, 3200);   // off to scout a way around
    await k.say('w3', { cues: [['island', function () { look(k, '#kermitK', 7, -4); brows(k, '#kermitK', -5); }]] });
    await k.say('w4', { actor: '#kermitK' });
    k.cls('#canoeK', 'rowing', true);
    await k.say('w5', { cues: [['pull', function () { mv(k, '#canoeK', { x: 120, y: -40 }, 1800); }]] });
    look(k, '#teddyA', 6); brows(k, '#teddyA', -6, 8);
    await k.say('w6', { cues: [
      ['island', function () { mv(k, '#canoeK', { x: 300, y: -86, s: 0.9 }, 1800); }],
      ['grabbed', function () { k.cls('#canoeK', 'rowing', false); fx(k, 'uhoh'); mv(k, '#canoeK', { x: 560, y: -80, r: 12 }, 1400, 'ease-in'); }]] });
    await k.say('w7', { cues: [
      ['whoosh', function () { fx(k, 'whoosh'); mv(k, '#canoeK', { x: 650, y: 110, r: 38 }, 650, 'ease-in').then(function () { fx(k, 'splash_big'); }); }],
      ['another', function () { fx(k, 'whoosh'); mv(k, '#canoeK', { x: 760, y: 150, r: -16 }, 700); }],
      ['flipped', function () {
        fx(k, 'splash_big');
        mv(k, '#canoeK', { o: 0, r: 160 }, 500);
        place(k, '#hull', { o: 1, x: 0 }); mv(k, '#hull', { x: 420 }, 5000, 'ease-in');
        mv(k, '#kswim', { y: 0 }, 700, 'ease-out'); mv(k, '#dswim', { y: 0 }, 900, 'ease-out');
        k.wait(1200).then(function () { return mv(k, '#joao', { o: 1 }, 800); });
      }]] });
    await k.ask({ targets: ['#branch'], prompt: 'w8', nudge: 'nudge', onHit: function () {
      mv(k, '#branch', { r: -8 }, 300);
      mv(k, '#kswim', { o: 0 }, 200);
      place(k, '#khang', { o: 1, y: 60 }); mv(k, '#khang', { y: 0 }, 400, OVER);
    }, onTap: function () { return k.wait(500); } });
    await k.say('w9', { cues: [['pulled', function () {
      mv(k, '#branch', { r: 0 }, 900);
      mv(k, '#khang', { x: 130, y: -150 }, 1400, 'ease-in-out').then(function () { arm(k, '#khang', 'l', 0, 500); arm(k, '#khang', 'r', 0, 500); });
    }]] });
    k.cls('#dswim', 'wag', true);
    await k.say('w10', { cues: [['trigueiro', function () { mv(k, '#dswim', { x: 80, y: -30 }, 900); fx(k, 'dog_bark'); }]] });
    await k.wait(300);
  } };

  /* ------------------------------------------------------------ the lesson */
  function lessonArt() {
    return P.sky('g-humid') + P.jungle(440, 4) +
      '<path d="M120 300H170L178 460H112Z" fill="#cfeef0"/><g fill="#fff" opacity=".8"><circle class="pulse" cx="146" cy="462" r="20"/></g>' +
      P.river(440, 640, 4) +
      '<g transform="translate(300,570) scale(.55)"><g id="hull">' + '<path d="M-190 6C-150-40 150-40 190 6Z" fill="#7a4a2a"' + o() + '/><path d="M-150-6C-80-26 80-26 150-6" fill="none" stroke="#5a3520" stroke-width="6" stroke-linecap="round"/>' + '</g></g>' +
      '<g transform="translate(520,600)"><g class="bob"><g id="crate">' + P.crate('box') + '</g></g></g>' +
      ground(660, '#8fb86a') + P.palm(1520, 680, 1, -40) + monkeyAt(1440, 380, 0.5) +
      A.put('rondon', 420, 716, 0.62, A.rondon()) +
      A.put('teddy', 180, 716, 0.64, A.teddy()) +
      A.put('kermit', 800, 716, 0.64, A.kermit({ wet: true })) +
      A.put('trig', 990, 716, 0.5, TRIG()) +
      '<g id="puddle" style="opacity:0"><ellipse cx="800" cy="724" rx="90" ry="14" fill="#7fd0ea"/></g>';
  }
  var lesson = { id: 'lesson', run: async function (k) {
    await k.scene(lessonArt());
    place(k, '#rondon', { x: -700 }); place(k, '#teddy', { x: -700 });
    animals(k);
    k.ambient('jungle_loop', 0.2);
    k.cls('#trig', 'shake', true);
    mv(k, '#hull', { x: 1500 }, 9000, 'linear'); mv(k, '#crate', { x: 1300 }, 11000, 'linear');
    await k.wait(400);
    k.cls('#trig', 'shake', false); k.cls('#trig', 'wag', true);
    await k.say('l1', { cues: [
      ['canoe', function () { look(k, '#kermit', 6, -2); }],
      ['soaked', function () { mv(k, '#puddle', { o: 1 }, 1200); wiggle(k, '#kermit', 4); }]] });
    look(k, '#kermit', -6);
    await walk(k, '#rondon', { x: 0 }, 2200);
    await k.say('l2', { actor: '#rondon', cues: [['splendid', function () { brows(k, '#rondon', -4, 8); }]] });
    brows(k, '#rondon', 4, -8); arm(k, '#rondon', 'r', -100, 400);
    await k.say('l3', { actor: '#rondon' });
    arm(k, '#rondon', 'r', 0, 400); brows(k, '#rondon', 0);
    look(k, '#kermit', -4, 5); brows(k, '#kermit', 5, -8);
    mv(k, part(k, '#kermit', '.head'), { r: -6 }, 400);
    await k.say('l4', { actor: '#kermit' });
    mv(k, part(k, '#kermit', '.head'), { r: 0 }, 400);
    walk(k, '#teddy', { x: 470 }, 1500);
    await k.wait(900);
    brows(k, '#teddy', -6, 10);
    await k.say('l5', { actor: '#teddy', cues: [['never', function () { arm(k, '#teddy', 'r', -95, 400); }], ['mother', function () { arm(k, '#teddy', 'r', -40, 400); brows(k, '#teddy', 3, -6); }]] });
    arm(k, '#teddy', 'r', 0, 500); brows(k, '#teddy', 0); brows(k, '#kermit', 0);
    await k.say('l6', { cues: [['brave', function () { k.sfx('sparkle'); hop(k, '#kermit', 14); }], ['listening', function () { look(k, '#kermit', -6); hop(k, '#rondon', 10); }]] });
    await k.say('l7', { cues: [['waterfall', function () { look(k, '#kermit', -8, -3); look(k, '#teddy', -8, -3); look(k, '#rondon', -8, -3); }]] });
    await k.wait(300);
  } };

  /* -------------------------------------------------------------- the camp */
  function campArt() {
    return P.sky('g-night') + P.stars(30, 380) + P.moon(1300, 120, 46) +
      '<rect id="dawn" x="-10" y="-10" width="1620" height="920" fill="#ffb98a" style="opacity:0" pointer-events="none"/>' +
      P.jungle(520, 5, true) + '<rect x="-10" y="500" width="1620" height="60" fill="#2f5f6a"/>' +
      ground(560, '#3d6a47') +
      '<g id="dayset" style="opacity:0" pointer-events="none">' + P.sky('g-day') + P.sun(1300, 130, 50) + P.cloud(120, 0.8, '') +
        P.jungle(520, 5) + '<rect x="-10" y="500" width="1620" height="60" fill="#5fa89c"/>' + ground(560, '#8cbf6a') + '</g>' +
      P.tent(250, 700, 0.9) +
      '<rect x="440" y="644" width="350" height="26" rx="8" fill="#9a7b4f"' + o(4) + '/><path d="M460 670v40M770 670v40" stroke="#7a5a3c" stroke-width="10" stroke-linecap="round"/>' +
      '<ellipse cx="500" cy="636" rx="52" ry="18" fill="#f2e6d0"' + o(4) + '/>' +
      '<g transform="translate(780,634) rotate(-90)">' + A.put('teddyBed', 0, 0, 0.55, A.teddy({ noHat: true })) + '</g>' +
      '<path d="M592 584Q680 570 790 588L794 656H588Z" fill="#c8452f"' + o(4.5) + '/><path d="M606 608h180M610 632h180" stroke="#e8736a" stroke-width="5" opacity=".7"/>' +
      '<g transform="translate(1040,716)">' + P.campfire('fire') + '</g>' +
      A.put('kermit', 880, 716, 0.6, A.kermit({ noHat: true })) +
      A.put('trig', 1250, 716, 0.48, TRIG()) +
      '<g transform="translate(1260,630)"><g class="zzz" fill="#fff8ea" font-size="30" font-weight="900"><text>z</text><text x="10">z</text><text x="20">z</text></g></g>' +
      '<g transform="translate(1160,716) scale(.6)"><g id="oldboot" style="opacity:0">' + P.oldBoot('ob') + '</g></g>' +
      '<g id="fireflies" fill="#ffe27a"><circle class="twinkle" cx="620" cy="450" r="5"/><circle class="twinkle" cx="980" cy="420" r="4"/><circle class="twinkle" cx="1420" cy="470" r="5"/><circle class="twinkle" cx="360" cy="430" r="4"/></g>';
  }
  var camp = { id: 'camp', run: async function (k) {
    await k.scene(campArt());
    k.ambient('night_loop', 0.3);
    k.toy('#fire', function (e) { k.sfx('sparkle'); return hop(k, e, 10, 300); });
    k.toy('#trig', function (e) { fx(k, 'dog_bark'); return hop(k, e, 20); });
    look(k, '#kermit', -6, 2);
    await k.wait(500);
    await k.say('k1', { cues: [['sick', function () { brows(k, '#teddyBed', 6, -10); brows(k, '#kermit', -4, 8); }]] });
    await k.say('k2', { actor: '#teddyBed' });
    await k.say('k3', { cues: [
      ['paddled', function () { hop(k, '#kermit', 14); mv(k, '#dayset', { o: 1 }, 1400); }],
      ['carried', function () { hop(k, '#kermit', 14); }],
      ['night', function () { mv(k, '#dayset', { o: 0 }, 1800); }]] });
    await k.wait(1400);
    await k.say('k4', { cues: [
      ['apart', function () { place(k, '#oldboot', { s: 0.4 }); mv(k, '#oldboot', { o: 1, s: 1 }, 500, OVER); look(k, '#kermit', 4, 6); }],
      ["father's", function () { k.sfx('sparkle'); parts(k, '#kermit', '.leg').forEach(function (l) { hop(k, l, 10, 300); }); }]] });
    mv(k, '#oldboot', { o: 0 }, 600);
    await k.say('k5', { cues: [
      ['teddy', function () { look(k, '#kermit', -6); }],
      ['together', function () { mv(k, '#dawn', { o: 0.55 }, 2500); brows(k, '#teddyBed', 0); brows(k, '#kermit', 0); }]] });
    await k.wait(400);
  } };

  /* ------------------------------------------------------------ the map */
  function mapArt() {
    return P.sky('g-day') + P.sun(1420, 120, 50) + P.cloud(110, 0.9, '') + P.cloud(200, 0.6, 'd3') +
      ground(600, '#8cbf6a') +
      '<path d="M800 200L800 700" stroke="' + INK + '" stroke-width="20" stroke-linecap="round"/><path d="M800 200L800 700" stroke="#6b4a2e" stroke-width="11" stroke-linecap="round"/>' +
      '<g stroke-linecap="round"><path d="M640 712L730 170M960 712L870 170" stroke="' + INK + '" stroke-width="22"/><path d="M640 712L730 170M960 712L870 170" stroke="#9a7b4f" stroke-width="13"/></g>' +
      '<g transform="translate(800,330) scale(.82)"><g id="map">' + P.brazilMap('bmap') + '</g></g>' +
      '<rect x="560" y="506" width="480" height="20" rx="6" fill="#9a7b4f"' + o(4.5) + '/>' +
      '<g id="mapstar" style="opacity:0" transform="translate(800,170)"><path class="twinkle" d="M0-48l14 31 34 4-25 23 7 34-30-17-30 17 7-34-25-23 34-4z" fill="#ffd23c"' + o() + '/></g>' +
      A.put('teddy', 190, 716, 0.6, A.teddy()) + A.put('kermit', 360, 716, 0.6, A.kermit()) + A.put('trig', 500, 716, 0.46, TRIG()) +
      A.put('rondon', 1460, 716, 0.62, A.rondon()) +
      '<g transform="translate(1090,436) scale(.72)"><g id="baron1">' + P.baron('tall', true) + '</g></g>' +
      '<g transform="translate(1250,536) scale(.72)"><g id="baron2">' + P.baron('round', true) + '</g></g>' +
      '<g id="doubts" style="opacity:0">' + label(1090, 330, 70, '?', '#b3261e') + label(1250, 410, 70, '?', '#b3261e') + '</g>';
  }
  var map = { id: 'map', run: async function (k) {
    await k.scene(mapArt());
    place(k, '#baron1', { x: 900 }); place(k, '#baron2', { x: 900 });
    var rl = k.el('#mapriver'); rl.setAttribute('pathLength', '100'); rl.style.strokeDasharray = '100'; rl.style.strokeDashoffset = '100';
    k.toy('#trig', function (e) { fx(k, 'dog_bark'); return hop(k, e, 22); });
    await k.wait(400);
    await k.say('m1', { cues: [
      ['map', function () { draw(k, rl, 1600); arm(k, '#rondon', 'r', -100, 500); }],
      ['name', function () { mv(k, '#mapq', { o: 0 }, 300); }],
      ['roosevelt', function () { k.sfx('sparkle'); place(k, '#maplabel', { s: 0.4 }); mv(k, '#maplabel', { o: 1, s: 1 }, 600, OVER); hop(k, '#teddy', 20); }]] });
    arm(k, '#rondon', 'r', 0, 500);
    arm(k, '#teddy', 'r', -120, 400);
    await k.say('m2', { actor: '#teddy' });
    arm(k, '#teddy', 'r', 0, 500);
    await k.say('m3', { cues: [['listen', function () { look(k, '#rondon', -6); brows(k, '#rondon', -6, 10); }]] });
    await k.say('m4', { actor: '#rondon' });
    brows(k, '#rondon', 0);
    var men = k.together(walk(k, '#baron1', { x: 0 }, 2200), walk(k, '#baron2', { x: 0 }, 2500));
    await k.say('m5', { cues: [
      ['up', function () { look(k, '#teddy', 6); brows(k, '#teddy', 6, -10); }],
      ['doubts', function () { k.sfx('uhoh'); mv(k, '#doubts', { o: 1 }, 400); }]] });
    await men;
    await k.say('m6', { cues: [
      ['map', function () { k.sfx('sparkle'); place(k, '#mapstar', { s: 0.3 }); mv(k, '#mapstar', { o: 1, s: 1 }, 500, OVER); mv(k, '#doubts', { o: 0 }, 400); brows(k, '#teddy', 0); }],
      ['find', function () { hop(k, '#baron1', 26, 400); hop(k, '#baron2', 26, 400); hop(k, '#map', 10, 300); }]] });
    await k.wait(400);
  } };

  /* ------------------------------------------------------------- the quiz */
  function quizArt() {
    return P.sky('g-humid') + P.jungle(470, 6) + P.river(460, 640, 3) + ground(650, '#8fb86a') +
      monkeyAt(1460, 380, 0.5) +
      A.put('teddy', 170, 716, 0.56, A.teddy()) + A.put('rondon', 330, 716, 0.56, A.rondon()) +
      A.put('kermit', 1300, 716, 0.56, A.kermit()) + A.put('trig', 1450, 716, 0.44, TRIG()) +
      P.choice('chWait', 590, 380, '#9fd8cf', 'Wait', P.ICON_WAIT, 0.95) + P.choice('chGo', 1010, 380, '#f6b8cf', 'Go!', P.ICON_GO, 0.95);
  }
  var quiz = { id: 'quiz', run: async function (k) {
    await k.scene(quizArt());
    animals(k);
    ['#chWait', '#chGo'].forEach(function (c, i) { k.wait(300 + i * 200).then(function () { place(k, c, { s: 0.4 }); k.sfx('pop'); mv(k, c, { s: 1, o: 1 }, 380, OVER); }); });
    await k.wait(800);
    var right = false;
    await k.ask({ targets: ['#chWait', '#chGo'], any: true, prompt: 'q1', nudge: 'nudge', hintAfter: 99999, autoAfter: 20000,
      onHit: function (e) {
        if (e.id === 'chWait') { right = true; k.sfx('sparkle'); mv(k, e, { s: 1.14 }, 300, OVER); }
        else { fx(k, 'splash_big'); wiggle(k, e, 8); }
      },
      onTap: async function (e) {
        if (right) return k.wait(500);
        await k.say('q2');
        await k.ask({ targets: ['#chWait'], nudge: 'nudge', onHit: function (w) { k.sfx('sparkle'); mv(k, w, { s: 1.14 }, 300, OVER); }, onTap: function () { return k.wait(500); } });
      } });
    mv(k, '#chGo', { o: 0 }, 400);
    await k.say('q3', { cues: [['brave', function () { hop(k, '#kermit', 16); hop(k, '#teddy', 16); hop(k, '#rondon', 12); }]] });
    mv(k, '#chWait', { o: 0 }, 500);
    await k.wait(400);
  } };

  /* --------------------------------------------------------------- end */
  function endArt() {
    return P.sky('g-set') +
      '<circle cx="1090" cy="400" r="110" fill="#ffe27a"/><circle cx="1090" cy="400" r="150" fill="#ffe27a" opacity=".25"/>' +
      P.jungle(500, 7, true) +
      '<rect y="480" width="1600" height="420" fill="url(#g-water-set)"/>' +
      '<g class="shimmer" fill="#ffe27a"><rect x="1010" y="500" width="160" height="9" rx="4"/><rect x="1040" y="530" width="120" height="9" rx="4"/><rect x="1000" y="566" width="190" height="9" rx="4"/><rect x="1060" y="606" width="100" height="9" rx="4"/></g>' +
      P.waves(530, 860, 5, '#ffd9b8') +
      canoe('boat', 760, 575, 0.62, 280, paddlerAt(-210, 0) + A.put('teddyE', -80, 84, 0.42, A.teddy()) + A.put('kermitE', 60, 92, 0.42, A.kermit()) + A.put('trig', 170, 6, 0.36, TRIG()) + paddlerAt(240, 1)) +
      '<ellipse cx="110" cy="716" rx="170" ry="36" fill="#e3c98a"' + o(4.5) + '/><path d="M-40 712Q100 662 250 704Q110 724-40 712Z" fill="#6aa84f"' + o(4) + '/>' +
      P.grass(30, 708, 0.8) + P.grass(200, 706, 0.7) +
      P.palm(90, 700, 1.1, 40) + macawAt(130, 420, 0.45) +
      '<g id="endcard" style="opacity:0">' + label(800, 210, 170, 'The End') + '</g>' +
      P.endButtons(340);
  }
  var end = { id: 'end', run: async function (k) {
    await k.scene(endArt());
    place(k, '#boat', { x: -180 });
    k.music('outro', { fadeIn: 2500 });
    k.toy('#trig', function (e) { fx(k, 'dog_bark'); return hop(k, e, 20); });
    k.toy('#macaw', function (e) { fx(k, 'macaw'); return wiggle(k, e, 10); });
    k.cls('#boat', 'rowing', true);
    mv(k, '#boat', { x: 560, y: -40, s: 0.6 }, 16000, 'ease-in-out');
    await k.wait(1500);
    await mv(k, '#endcard', { o: 1 }, 900);
    await k.say('z1');
    ['#againBtn', '#homeBtn', '#grownBtn'].forEach(function (b, i) { k.wait(i * 200).then(function () { place(k, b, { s: 0.4 }); mv(k, b, { s: 1, o: 1 }, 400, OVER); }); });
    k.el('#againBtn').addEventListener('pointerdown', function () { k.sfx('ding'); k.restart(); });
    k.el('#homeBtn').addEventListener('pointerdown', function () { k.sfx('pop'); k.home(); });
    k.el('#grownBtn').addEventListener('pointerdown', function () { k.sfx('pop'); k.notes(); });
    document.documentElement.dataset.kbDone = '1';   // tells tools/check.mjs the episode finished
  } };

  KB.episode({
    title: 'Teddy and the River of Doubt',
    defs: P.DEFS,
    cast: {
      narrator: { name: '', color: '#5c6b78' },
      teddy: { name: 'Teddy', color: '#8a5e3c' },
      kermit: { name: 'Kermit', color: '#c8452f' },
      rondon: { name: 'Colonel Rondon', color: '#5f6b3a' }
    },
    scenes: [title, home, study, meet, river, falls, lesson, camp, map, quiz, end],
    notes: window.EP_NOTES || ''
  });
})();
