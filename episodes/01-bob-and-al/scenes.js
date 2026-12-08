/* Episode 1: "Bob and Al Make a Park" — the story, scene by scene.
 * Lines are referred to by the ids in script.json. Pictures come from art.js and props.js. */
(function () {
  'use strict';
  var A = ART, P = PROPS, INK = A.INK, o = A.o;
  var OVER = 'cubic-bezier(.3,1.5,.5,1)';   // a little overshoot, for things that pop

  /* ---------------------------------------------------------- helpers */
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
    return k.to(id, props, ms, 'cubic-bezier(.3,.3,.6,1)').then(function () { k.cls(id, cls || 'walking', false); });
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
  var STANDIN = { water_spray: 'splash', kids_cheer: 'ding', dog_bark: 'boing', horse_whinny: 'boing', paper_rustle: 'whoosh', gavel: 'knock',
    hammer_wood: 'knock', gate_creak: 'whoosh', car_ahooga: 'boing', cash_register: 'ding', glass_clink: 'tink',
    seagull: null, horse_trot: null, snore: null, pen_scratch: null, car_putter: null, aye1: null, aye2: null, aye3: null, gasp: 'uhoh', blah: null };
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

  /* ------------------------------------------------------------ title */
  function titleArt() {
    return P.sky('g-day') + P.sun(1380, 150, 64) + P.cloud(130, 1.1, '') + P.cloud(250, 0.8, 'd2') +
      '<path d="M0 520Q260 480 520 506T1040 496T1600 510V600H0Z" fill="#8fc49a"/>' +
      '<rect y="560" width="1600" height="340" fill="url(#g-water)"/>' + P.waves(592, 690, 4) +
      '<path d="M0 724Q400 664 800 704T1600 684V900H0Z" fill="#8cbf6a"/>' +
      P.grass(110, 770, 1.3) + P.grass(1490, 748, 1.3) + P.flower(430, 806, '#fff') + P.flower(1170, 792, '#ffd23c') + P.flower(1000, 838, '#fff') + P.flower(560, 846, '#ffd23c') +
      '<g id="titletext">' + label(800, 200, 156, 'Bob &amp; Al') + label(800, 322, 106, 'Make a Park') +
      '<g transform="translate(800,396) rotate(-3)"><rect x="-236" y="-38" width="472" height="68" rx="34" fill="#c8452f"' + o() + '/>' +
      '<text x="0" y="13" text-anchor="middle" font-size="40" font-weight="800" fill="#fff8ea">A mostly true story</text></g></g>' +
      A.put('bob', 236, 812, 0.8, A.bob()) + A.put('al', 1372, 812, 0.8, A.al()) +
      '<g transform="translate(800,600)"><g id="startBtn"><g class="pulse"><circle r="104" fill="#ffd23c"' + o(9) + '/><path d="M-30-52L54 0-30 52Z" fill="' + INK + '" stroke="' + INK + '" stroke-width="10" stroke-linejoin="round"/></g></g></g>' +
      '<g id="starthint">' + label(800, 772, 46, 'Tap to start') + '</g>';
  }
  var title = { id: 'title', run: async function (k) {
    await k.scene(titleArt());
    if (!k.started()) await k.start('#startBtn');
    k.to('#startBtn', { s: 0, o: 0 }, 450); k.to('#starthint', { o: 0 }, 300);
    k.music('intro', { fadeIn: 200 });
    arm(k, '#bob', 'r', -150, 500); arm(k, '#al', 'l', 150, 500);
    await k.wait(1500);
    await k.say('t1');
    arm(k, '#bob', 'r', 0, 500); arm(k, '#al', 'l', 0, 500);
    await k.wait(500);
  } };

  /* ------------------------------------------------------------- city */
  function cityArt() {
    var s = P.sky('g-hot') + P.sun(1196, 150, 74, '#ffb22e') +
      '<g stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none"><path class="heat" d="M1010 300q16-12 32 0t32 0t32 0"/><path class="heat" style="animation-delay:-1.4s" d="M1400 250q16-12 32 0t32 0"/><path class="heat" style="animation-delay:-2.2s" d="M1040 420q16-12 32 0t32 0t32 0"/></g>' +
      /* the East River and the big bridge Al grew up beside */
      '<path d="M960 664V520h70v-40h90v60h130v-70h100v50h110v-30h140v174z" fill="#f3cfa2" opacity=".75"/>' +
      '<rect x="960" y="590" width="640" height="80" fill="#9ccbd6"/>' +
      '<g transform="translate(900,150) scale(.82)">' + P.bridge() + '</g>' +
      '<rect x="960" y="636" width="640" height="30" fill="#cfc4b4"' + o(4) + '/>';
    for (var x = 990; x < 1600; x += 70) s += '<rect x="' + x + '" y="606" width="14" height="36" fill="#cfc4b4"' + o(3.5) + '/>';
    s += '<rect x="960" y="598" width="640" height="14" rx="6" fill="#bfb3a1"' + o(3.5) + '/>' +
      P.building(-20, 250, 250, '#c9694b', { escape: true }) + P.building(240, 220, 336, '#d9a35b', { shop: '#2f8f8a' }) +
      P.building(470, 270, 210, '#b9605a', { escape: true }) + P.building(750, 226, 300, '#cf9a72', { shop: '#e4573d' }) +
      P.laundry(232, 472, 300) +
      '<rect y="664" width="1600" height="54" fill="#e6dccb"/><path d="M0 664H1600" stroke="' + INK + '" stroke-width="4"/>' +
      '<rect y="718" width="1600" height="182" fill="#a09a93"/><path d="M0 718H1600" stroke="' + INK + '" stroke-width="5"/>' +
      '<g stroke="' + INK + '" stroke-width="3" opacity=".18"><path d="M0 770H1600M0 830H1600M180 718v52M520 718v52M860 718v52M1200 718v52M1540 718v52M350 770v60M690 770v60M1030 770v60M1370 770v60"/></g>' +
      '<ellipse id="puddle" cx="700" cy="752" rx="300" ry="22" fill="#7fd0ea" style="opacity:0"/>' +
      '<g transform="translate(398,724) scale(.9)"><g id="dog">' + A.hound() + '<path d="M-104-84q-4 22 8 24q10-4 6-24z" fill="#e8736a"' + o(3) + '/></g></g>' +
      A.put('k1', 548, 716, 1, A.kid(0)) + A.put('k2', 690, 728, 1, A.kid(1)) + A.put('k3', 834, 716, 1, A.kid(2)) +
      '<g id="sweat" fill="#7fd0ea"' + o(3) + '><path class="drip" d="M596 538q-9 14 0 20q9-6 0-20z"/><path class="drip d2" d="M738 552q-9 14 0 20q9-6 0-20z"/><path class="drip" style="animation-delay:-.5s" d="M786 540q-9 14 0 20q9-6 0-20z"/><path class="drip d2" d="M500 542q-9 14 0 20q9-6 0-20z"/></g>' +
      '<g transform="translate(1016,716)">' + P.spray() + P.hydrant() + '</g>' +
      A.put('al', 1296, 720, 0.78, A.al()) +
      A.put('bob', 196, 722, 0.78, A.bob({ rightHand: P.MAPROLL })) +
      '<g transform="translate(766,372) scale(.84)">' + P.map() + '</g>';
    return s;
  }
  var city = { id: 'city', run: async function (k) {
    await k.scene(cityArt());
    k.set('#al', { x: 520 }); k.set('#bob', { x: -520 }); k.set('#map', { s: 0.1, o: 0 }); k.set('#route', { o: 0 }); k.set('#mapstar', { o: 0 });
    k.toy('#dog', function (e) { fx(k, 'dog_bark'); return hop(k, e, 26); });
    await k.wait(700);
    await k.say('c1', { cues: [['splash', function () { k.all('.kid').forEach(function (e) { wiggle(k, e, 3); }); }]] });
    await k.ask({ targets: ['#hydrant'], prompt: 'c2', nudge: 'nudge', onHit: function () {
      fx(k, 'water_spray'); fx(k, 'kids_cheer', { delay: 500 });
      k.to('#spray', { o: 1 }, 350); k.to('#puddle', { o: 0.85 }, 1600); k.to('#sweat', { o: 0 }, 300);
      k.all('.kid').forEach(function (e, i) { e.classList.add('happy', 'hop'); if (i === 1) e.classList.add('h2'); if (i === 2) e.classList.add('h3'); });
      k.cls('#dog', 'wag', true);
    }, onTap: function () { return k.wait(900); } });
    await k.say('c3');
    k.to('#spray', { o: 0.5 }, 1200);
    await k.together(walk(k, '#al', { x: 0 }, 3200),
      k.say('a1', { cues: [['governor', function () { hop(k, part(k, '#al', '.hat'), 26, 500); }]] }));
    k.all('.kid').forEach(function (e) { e.classList.remove('hop'); });
    look(k, '#al', -5); arm(k, '#al', 'l', 62, 700);
    await k.say('a2');
    arm(k, '#al', 'l', 0, 500); arm(k, '#al', 'r', -150, 400); brows(k, '#al', -5);
    await k.say('a3', { actor: '#al' });
    arm(k, '#al', 'r', 0, 600); brows(k, '#al', 0);
    await k.together(walk(k, '#bob', { x: 0 }, 2800), k.say('b1'));
    await k.say('b2', { cues: [
      ['swimming', function () { arm(k, '#bob', 'l', 170, 380).then(function () { return arm(k, '#bob', 'l', 0, 380); }); }],
      ['way', function () { brows(k, '#bob', -7); hop(k, '#bob', 16, 300); }]] });
    await k.say('b3', { cues: [
      ['once', function () { brows(k, '#bob', 0); look(k, '#bob', 5); }],
      ['slowed', function () { k.to('#bob', { x: 46 }, 900); }]] });
    arm(k, '#bob', 'r', -120, 450); look(k, '#al', -6); brows(k, '#al', -6);
    await k.say('b4', { actor: '#bob', cues: [['long', function () {
      fx(k, 'paper_rustle'); k.to(part(k, '#bob', '.maproll'), { o: 0 }, 250);
      k.to('#map', { s: 1, o: 1 }, 800, OVER).then(function () { k.to('#route', { o: 1 }, 900); return k.wait(700); })
        .then(function () { k.sfx('sparkle'); k.set('#mapstar', { s: 0.2 }); return k.to('#mapstar', { s: 1, o: 1 }, 500, OVER); });
    }]] });
    await k.wait(2600);
    k.musicStop(2500);
  } };

  /* ----------------------------------------------------------- estate */
  function hidingDeer(n, kind, bx, by) {
    var s = kind === 'fawn' ? 0.76 : 0.95, lift = kind === 'fawn' ? 198 : 223;
    return '<clipPath id="cd' + n + '"><rect x="' + (bx - 260) + '" y="0" width="520" height="' + (by - 14) + '"/></clipPath>' +
      '<g clip-path="url(#cd' + n + ')"><g transform="translate(' + (bx + 80 * s) + ',' + (by - lift + 252 * s) + ') scale(' + s + ')"><g id="deer' + n + '">' + A.deerHead(kind) + '</g></g></g>' +
      P.bush('bush' + n, bx, by, 1);
  }
  function estateArt() {
    return P.sky('g-day') + P.sun(170, 130, 58) + P.cloud(110, 1, '') + P.cloud(200, 0.7, 'd2') + P.cloud(70, 0.6, 'd3') +
      '<path d="M0 452Q260 428 520 446T1000 438L1600 418V482H0Z" fill="#8fc49a"/>' +
      '<rect y="468" width="1600" height="432" fill="url(#g-water)"/>' + P.waves(500, 868, 7) +
      '<path d="M540 900C590 764 684 640 826 560C930 504 1040 480 1180 462L1600 440V900Z" fill="#f3dfa8"/>' +
      '<path d="M650 900C690 774 770 664 896 588C984 536 1082 510 1200 494L1600 472V900Z" fill="#8cbf6a"/>' +
      /* the old empty farmhouse */
      '<g transform="translate(1296,486)"><rect x="-96" y="-112" width="192" height="112" fill="#efe2c4"' + o() + '/><path d="M-118-112L0-196 118-112Z" fill="#7a5a52"' + o() + '/>' +
      '<rect x="-70" y="-84" width="38" height="46" fill="#5c6b78"' + o(4) + '/><rect x="32" y="-84" width="38" height="46" fill="#5c6b78"' + o(4) + '/><path d="M-70-62h38M32-62h38" stroke="#efe2c4" stroke-width="5"/>' +
      '<rect x="-18" y="-66" width="36" height="66" fill="#5a3b28"' + o(4) + '/><rect x="52" y="-232" width="24" height="56" fill="#b4553b"' + o(4) + '/></g>' +
      P.tree(1090, 540, 0.8, 'pine') + P.tree(1186, 520, 0.66, 'round') + P.tree(1420, 520, 0.72, 'pine') + P.tree(1530, 560, 0.95, 'round') + P.tree(950, 606, 0.66, 'round') +
      P.grass(800, 720, 1) + P.grass(1120, 800, 1.2) + P.grass(1560, 760, 1.2) + P.flower(900, 790, '#fff') + P.flower(1330, 770, '#ffd23c') + P.flower(1080, 690, '#fff') +
      hidingDeer(1, 'buck', 1010, 740) + hidingDeer(2, 'doe', 1240, 664) + hidingDeer(3, 'fawn', 1462, 752) +
      P.gull('gull', 620, 250, 1) + P.crab('crab', 664, 778, 0.66) +
      '<g transform="translate(452,704)"><g id="boat"><g class="float">' + P.boatBack() + A.put('bobBoat', -10, 20, 0.62, A.bob()) + P.boatFront() + '</g></g></g>' +
      A.put('bob', 726, 800, 0.7, A.bob());
  }
  var estate = { id: 'estate', run: async function (k) {
    await k.scene(estateArt());
    k.set('#boat', { x: -760 }); k.set('#bob', { o: 0 });
    ['#deer1', '#deer2', '#deer3'].forEach(function (d) { k.set(d, { y: 236 }); });
    k.ambient('waves_loop', 0.3);
    k.toy('#gull', function (e) { fx(k, 'seagull'); return hop(k, e, 40, 600); });
    k.toy('#crab', function (e) { return wiggle(k, e, 14); });
    k.cls('#boat', 'rowing', true);
    await k.together(k.to('#boat', { x: 0 }, 5600, 'cubic-bezier(.2,.4,.4,1)'), k.say('e1'));
    k.cls('#boat', 'rowing', false);
    k.to('#bobBoat', { o: 0 }, 300); k.set('#bob', { y: -50, x: -90 });
    await k.to('#bob', { o: 1, y: 0, x: 0 }, 550, 'ease-in');
    look(k, '#bob', 5);
    await k.say('e2', { cues: [['almost', function () {
      ['#deer1', '#deer2', '#deer3'].forEach(function (d, i) { k.wait(i * 160).then(function () { k.to(d, { y: 118 }, 500); wiggle(k, '#bush' + (i + 1), 3); }); });
    }]] });
    var counts = ['e4', 'e5', 'e6'], n = 0;
    await k.ask({ targets: ['#bush1', '#bush2', '#bush3'], prompt: 'e3', nudge: 'nudge', onHit: function (e) {
      k.sfx('boing'); wiggle(k, e, 4);
      k.to('#' + e.id.replace('bush', 'deer'), { y: 0 }, 650, OVER);
    }, onTap: function () { return k.say(counts[n++]); } });
    arm(k, '#bob', 'l', 120, 500); arm(k, '#bob', 'r', -120, 500);
    await k.say('e7', { actor: '#bob' });
    arm(k, '#bob', 'l', 0, 600); arm(k, '#bob', 'r', 0, 600);
    k.to('#deer1', { r: 5 }, 500); k.to('#deer2', { r: -5 }, 500);
    await k.say('e8');
    k.to('#deer1', { r: 0 }, 400); k.to('#deer2', { r: 0 }, 400);
    await k.wait(300);
  } };

  /* -------------------------------------------------------- neighbors */
  function neighborsArt() {
    return P.sky('g-eve') + P.cloud(120, 0.9, 'd2') + P.cloud(210, 0.7, 'd3') +
      '<path d="M0 560Q400 520 800 548T1600 530V660H0Z" fill="#7fb685"/>' +
      P.tree(1240, 640, 0.85, 'pine') + P.tree(1510, 660, 1.1, 'round') + P.tree(860, 640, 0.7, 'round') +
      '<rect y="640" width="1600" height="260" fill="#8cbf6a"/>' +
      '<path d="M1600 716C1300 690 1040 720 820 900H1600Z" fill="#eadfc4"/>' +
      '<g id="mansion">' + P.mansion() + '</g>' +
      '<g transform="translate(236,474) scale(.92)"><g id="peek1">' + P.baron('tall') + '</g></g>' +
      '<g transform="translate(420,486) scale(.92)"><g id="peek2">' + P.baron('round') + '</g></g>' +
      '<g id="hedge">' + P.hedge() + '</g>' +
      P.grass(780, 760, 1.1) + P.flower(760, 820, '#fff') + P.flower(1560, 800, '#ffd23c') +
      A.put('rider', 1076, 716, 0.8, A.rider()) +
      A.put('hound1', 1340, 726, 0.9, A.hound()) + A.put('hound2', 1486, 738, 0.95, A.hound('#3a2a22'));
  }
  var neighbors = { id: 'neighbors', run: async function (k) {
    await k.scene(neighborsArt());
    k.set('#rider', { x: 900 }); k.set('#hound1', { x: 900 }); k.set('#hound2', { x: 900 });
    k.ambient('waltz', 0.16);
    k.toy('#rider', function (e) { fx(k, 'horse_whinny'); return wiggle(k, e, 4); });
    k.toy('#hound1', function (e) { fx(k, 'dog_bark'); return hop(k, e, 30); });
    k.toy('#hound2', function (e) { fx(k, 'dog_bark', { rate: 0.85 }); return hop(k, e, 30); });
    fx(k, 'horse_trot', { dur: 4300, gain: 0.8 });
    var enter = k.together(walk(k, '#rider', { x: 0 }, 4400, 'trot'), walk(k, '#hound1', { x: 0 }, 4800), walk(k, '#hound2', { x: 0 }, 5200));
    await k.wait(600);
    await k.say('n1');
    await enter;
    k.cls('#hound1', 'wag', true); k.cls('#hound2', 'wag', true);
    await k.say('n2', { cues: [
      ['hedges', function () { hop(k, '#hedge', 14, 400); }],
      ['horses', function () { fx(k, 'horse_whinny'); wiggle(k, '#rider', 4); }],
      ['balls', function () { hop(k, '#mansion', 16, 450); }]] });
    arm(k, '#rider', 'r', -128, 600);
    await k.say('n3', { actor: '#rider', cues: [
      ['come', function () { hop(k, '#peek1', 16); hop(k, '#peek2', 16); }],
      ['sandwiches', function () { fx(k, 'dog_bark'); hop(k, '#hound1', 26); hop(k, '#hound2', 26); }]] });
    arm(k, '#rider', 'r', 0, 600);
    await k.say('n4', { cues: [['no', function () {
      k.to('#peek1', { y: 150 }, 500); k.to('#peek2', { y: 150 }, 600); k.to(part(k, '#rider', '.head'), { r: -9 }, 400);
    }]] });
    await k.wait(300);
  } };

  /* -------------------------------------------------------------- law */
  var PENHAND = '<g transform="translate(0,152) rotate(-150)"><path d="M0 0L-6-78q6-13 12 0z" fill="#2f6b8f"' + o(4) + '/><path d="M-4-12h8l-4 14z" fill="#e2b93b"' + o(3) + '/></g>';
  function lawArt() {
    return P.room('#efe2c4', '#c79a68', '#b9895a', 716) + P.windowNight(84, 150, 230, 330) +
      A.put('bob', 392, 736, 0.8, A.bob({ rightHand: PENHAND })) +
      P.scroll() +
      '<g transform="translate(1196,556)"><g id="law1">' + P.lawmaker(0) + '</g></g><g transform="translate(1344,556)"><g id="law2">' + P.lawmaker(1) + '</g></g><g transform="translate(1492,556)"><g id="law3">' + P.lawmaker(2) + '</g></g>' +
      '<rect x="1096" y="556" width="520" height="170" fill="#8a5a3a"' + o() + '/><rect x="1076" y="538" width="560" height="28" rx="8" fill="#a9703f"' + o() + '/>' +
      '<rect x="1130" y="590" width="440" height="100" rx="8" fill="none" stroke="' + INK + '" stroke-width="4" opacity=".3"/>' +
      P.aye('aye1', 1196, 330) + P.aye('aye2', 1344, 290) + P.aye('aye3', 1492, 330) +
      '<g transform="translate(800,430)">' + P.lens() + '</g>';
  }
  var law = { id: 'law', run: async function (k) {
    await k.scene(lawArt());
    var lines = k.all('.lawline');
    lines.forEach(function (l) { l.setAttribute('pathLength', '100'); l.style.strokeDasharray = '100'; l.style.strokeDashoffset = '100'; });
    k.set('#lens', { s: 0, o: 0 }); k.set('#tiny', { o: 0 }); k.set('#windeer', { y: 170 });
    k.toy('#windeer', function (e) { return hop(k, e, 20); });
    await k.wait(500);
    await k.say('w1', { cues: [['wrote', function () {
      k.cls('#bob', 'writing', true); fx(k, 'pen_scratch', { dur: 2600 });
      for (var i = 0; i < 4; i++) draw(k, lines[i], 520, i * 430);
    }]] });
    await k.say('w2', { cues: [
      ['long', function () { for (var i = 4; i < lines.length; i++) draw(k, lines[i], 330, (i - 4) * 210); fx(k, 'pen_scratch', { dur: 2000 }); }],
      ['tiny', function () { k.to('#tiny', { o: 1 }, 500); k.sfx('tink'); }]] });
    k.cls('#bob', 'writing', false); arm(k, '#bob', 'r', -24, 400); look(k, '#bob', 5);
    await k.say('w3', { cues: [
      ['yes', function () {
        [1, 2, 3].forEach(function (i) { k.wait((i - 1) * 260).then(function () {
          arm(k, '#law' + i, 'r', -168, 350); fx(k, 'aye' + i); k.set('#aye' + i, { s: 0.3 }); k.to('#aye' + i, { s: 1, o: 1 }, 300, OVER);
        }); });
      }],
      ['read', function () { k.to('#windeer', { y: 0 }, 900); }],
      ['not', function () { [1, 2, 3].forEach(function (i) { k.to('#aye' + i, { o: 0 }, 500); arm(k, '#law' + i, 'r', 0, 700); }); fx(k, 'snore'); }]] });
    await k.ask({ targets: ['#tiny'], prompt: 'w4', nudge: 'nudge', onHit: function () {
      k.sfx('sparkle'); k.to('#lens', { s: 1, o: 1 }, 800, OVER);
    }, onTap: function () { return k.wait(500); } });
    await k.say('w5');
    await k.say('w6', { cues: [
      ['boss', function () { look(k, '#bob', 0); brows(k, '#bob', -8); }],
      ['bob', function () { arm(k, '#bob', 'l', 150, 350); arm(k, '#bob', 'r', -150, 350); hop(k, '#bob', 20, 320); k.sfx('ding'); }]] });
    arm(k, '#bob', 'l', 0, 600); arm(k, '#bob', 'r', -24, 600);
    await k.say('w7', { cues: [['put', function () {
      var eye = parts(k, '#bob', '.eye')[1];
      k.to(eye, { sy: 0.1 }, 140).then(function () { return k.wait(260); }).then(function () { return k.to(eye, { sy: 1 }, 160); });
    }]] });
    await k.wait(300);
  } };

  /* ----------------------------------------------------------- rabble */
  function officeArt() {
    var mini = '<g transform="translate(-6,-10) scale(.2)">' + P.bridge() + '</g>';
    return P.room('#e9d3a8', '#9a6a44', '#7a5236', 716) +
      '<g transform="translate(130,116)"><rect width="320" height="300" rx="10" fill="url(#g-day)"' + o(9) + '/>' +
      '<g fill="#fff" opacity=".9"><ellipse cx="90" cy="80" rx="60" ry="22"/><ellipse cx="120" cy="64" rx="36" ry="24"/></g>' +
      '<path d="M40 300v-70h60v-34q0-40 60-48q60 8 60 48v34h60v70z" fill="#cfc4b4"/><path d="M152 148v-34h16v34" fill="#cfc4b4"/>' +
      '<path d="M160 0V300M0 150H320" stroke="' + INK + '" stroke-width="7"/><rect x="-18" y="296" width="356" height="24" rx="6" fill="#c79a68"' + o() + '/>' +
      '<path d="M-10-6h340v36q-60 22-80-36zM330-6v36q-190 8-250-36z" fill="none"/></g>' +
      P.frame(1196, 120, 240, 150, '<rect width="240" height="150" fill="#bfe3ee"/>' + mini + '<rect y="118" width="240" height="32" fill="#9ccbd6"/>') +
      A.put('bar', 452, 736, 0.8, A.baroness()) +
      '<g transform="translate(250,470) scale(.9)"><g id="baron1">' + P.baron('tall', true) + '</g></g>' +
      '<g transform="translate(112,520) scale(.9)"><g id="baron2">' + P.baron('round', true) + '</g></g>' +
      A.put('al', 1060, 650, 0.8, A.al()) +
      '<g id="desk">' + P.desk() + '<g transform="translate(1190,506)">' + P.pen() + '</g></g>' +
      A.put('jeff', 1492, 742, 1.3, A.hound('#c9a66b')) +
      '<g transform="translate(800,372)">' + P.paper() + '</g>';
  }
  var rabble = { id: 'rabble', run: async function (k) {
    await k.scene(officeArt());
    k.set('#bar', { x: -760 }); k.set('#baron1', { x: -760 }); k.set('#baron2', { x: -760 });
    var enter = k.together(walk(k, '#bar', { x: 0 }, 2700), walk(k, '#baron1', { x: 0 }, 3000), walk(k, '#baron2', { x: 0 }, 3300));
    k.toy('#jeff', function (e) { fx(k, 'dog_bark', { rate: 0.8 }); return hop(k, e, 24); });
    look(k, '#al', -5);
    await k.say('r1');
    await enter;
    arm(k, '#bar', 'r', -132, 500);
    await k.say('r2', { actor: '#bar', cues: [['rabble', function () { arm(k, '#bar', 'l', 96, 300); hop(k, '#baron1', 14); hop(k, '#baron2', 14); }]] });
    arm(k, '#bar', 'l', 0, 500);
    await k.say('r3', { cues: [['rude', function () { brows(k, '#al', 6, 12); }]] });
    k.sfx('thud'); hop(k, '#al', 34, 300); hop(k, '#desk', 8, 200); hop(k, part(k, '#al', '.hat'), 40, 520);
    hop(k, '#jeff', 26, 320); k.cls('#jeff', 'wag', true);
    arm(k, '#al', 'r', -160, 250);
    await k.say('r4', { actor: '#al' });
    arm(k, '#al', 'r', 0, 500); brows(k, '#al', 0, 0);
    await k.ask({ targets: ['#pen'], prompt: 'r5', nudge: 'nudge', onTap: async function () {
      k.to('#pen', { o: 0 }, 250);
      k.set('#doc', { s: 0.3 }); fx(k, 'paper_rustle');
      await k.to('#doc', { s: 1, o: 1 }, 600, OVER);
      k.set('#docpen', { o: 1 }); fx(k, 'pen_scratch', { dur: 1700 });
      draw(k, k.el('#sig'), 1700);
      await k.to('#docpen', { x: 470, y: -16 }, 1700, 'ease-in-out');
      k.to('#docpen', { o: 0 }, 250);
      k.set('#stamp', { s: 2.6 }); k.sfx('thud');
      await k.to('#stamp', { s: 1, o: 1 }, 200, 'ease-in');
      await k.wait(700);
      await k.to('#doc', { s: 0.46, x: -30, y: -196 }, 700);
    } });
    await k.say('r6', { cues: [['signed', function () {
      fx(k, 'gasp'); arm(k, '#bar', 'r', 0, 250);
      var lg = part(k, '#bar', '.lorgnette');
      k.to(lg, { y: 150, r: 80 }, 600, 'ease-in').then(function () { fx(k, 'glass_clink'); });
      k.to(part(k, '#bar', '.hat'), { r: 14 }, 400);
      hop(k, '#baron1', 30, 420); hop(k, '#baron2', 30, 420);
      brows(k, '#al', -6); arm(k, '#al', 'l', 150, 400);
    }]] });
    await k.wait(400);
  } };

  /* ------------------------------------------------------- judges + gate */
  function family(id, n) {
    return '<g transform="translate(1210,722)"><g id="' + id + '" class="fam"><g class="bobber">' +
      '<g transform="translate(-58,0) scale(.6)">' + A.grownup(n) + '</g><g transform="translate(6,0) scale(.6)">' + A.grownup(n + 1) + '</g>' +
      '<g transform="translate(62,0) scale(.56)">' + A.kid(n + 2).replace('class="kid"', 'class="kid smile"') + '</g>' +
      '<g transform="translate(-26,-34)"><rect x="-17" y="-20" width="34" height="24" rx="5" fill="#e0c08a"' + o(3.5) + '/><path d="M-14-20q14-24 28 0" fill="none"' + o(4) + '/></g></g></g></g>';
  }
  function gateArt() {
    return P.sky('g-day') + P.sun(716, 118, 52) + P.cloud(110, 0.9, '') + P.cloud(190, 0.7, 'd2') +
      '<rect y="452" width="1600" height="110" fill="url(#g-water)"/>' + P.waves(476, 540, 3) +
      '<path d="M580 560Q900 520 1220 540T1600 536V620H580Z" fill="#7fb685"/>' +
      P.tree(700, 610, 0.72, 'round') + P.tree(1466, 600, 0.8, 'pine') + P.tree(1570, 620, 0.8, 'round') + P.tree(1168, 570, 0.4, 'pine') + P.tree(1100, 574, 0.36, 'round') +
      '<rect y="600" width="1600" height="300" fill="#8cbf6a"/>' +
      '<path d="M1080 716L1130 590H1190L1240 716Z" fill="#eadfc4"/><path d="M1030 716H1290L1800 900H800Z" fill="#eadfc4"/>' +
      P.courthouse() +
      '<g transform="translate(1530,690) scale(.8)"><g id="gdeer">' + A.deerHead('buck') + '</g></g>' +
      '<g transform="translate(100,0)">' + P.gate() + '</g>' +
      '<g transform="translate(872,722)">' + P.stake() + '</g>' +
      A.put('bar', 604, 746, 0.7, A.baroness()) +
      '<g transform="translate(290,540)">' + [0, 1, 2, 3, 4, 5].map(function () {
        return '<g class="penny" style="opacity:0"><circle r="13" fill="#c9793f"' + o(4) + '/><text y="7" text-anchor="middle" font-size="18" font-weight="900" fill="#fff8ea">1</text></g>';
      }).join('') + '</g>' +
      A.put('bob', 770, 736, 0.72, A.bob({ rightHand: P.MALLET })) +
      family('fam1', 0) + family('fam2', 1) + family('fam3', 3) +
      '<g transform="translate(1486,772) scale(.8)">' + P.car('car') + '</g>' +
      A.put('heck', 1212, 742, 0.78, P.heckscher());
  }
  var gate = { id: 'gate', run: async function (k) {
    await k.scene(gateArt());
    k.set('#bar', { x: 1500 }); k.set('#stake', { y: -52 }); k.set('#car', { x: 760 }); k.set('#heck', { x: 640 });
    k.set('#fam1', { x: 700 }); k.set('#fam2', { x: 880 }); k.set('#fam3', { x: 1060 }); k.set('#gdeer', { y: 40 });
    k.toy('#gdeer', function (e) { return hop(k, e, 24); });
    k.toy('#car', function (e) { fx(k, 'car_ahooga'); return hop(k, e, 12, 260); });
    var blah = fx(k, 'blah', { loop: true, gain: 0.3 });
    var run = walk(k, '#bar', { x: 0 }, 3000);
    await k.say('j1');
    await run;
    arm(k, '#bar', 'r', -128, 400);
    await k.say('j2', { cues: [['for', function () {
      var year = k.el('#year');
      [1926, 1927, 1928, 1929].forEach(function (y, i) { k.wait(i * 420).then(function () { year.textContent = y; k.sfx('tick'); hop(k, year, 8, 160); }); });
    }]] });
    arm(k, '#bob', 'r', -170, 400);
    await k.say('j3', { cues: [['stake', function () {
      [0, 1, 2].forEach(function (i) { k.wait(i * 520).then(function () {
        return arm(k, '#bob', 'r', -84, 150);
      }).then(function () { fx(k, 'hammer_wood'); k.to('#stake', { y: -52 + (i + 1) * 17 }, 90); return arm(k, '#bob', 'r', -170, 280); }); });
    }]] });
    arm(k, '#bob', 'r', -10, 500);
    await k.ask({ targets: ['#doors'], prompt: 'j4', nudge: 'nudge', onHit: function () {
      fx(k, 'gate_creak');
      k.to('#doorL', { sx: 0.1 }, 1300, 'ease-in-out'); k.to('#doorR', { sx: 0.1 }, 1300, 'ease-in-out');
    }, onTap: function () { return k.wait(900); } });
    fx(k, 'crowd_happy', { gain: 0.5, dur: 9000, fadeIn: 800, fadeOut: 1500 });
    ['#fam1', '#fam2', '#fam3'].forEach(function (f, i) {
      k.wait(i * 1000).then(function () { return walk(k, f, { x: 40 }, 2200 + i * 250); })
        .then(function () { return k.to(f, { x: -62, y: -118, s: 0.42, o: 0 }, 1500, 'ease-in'); });
    });
    await k.say('j5');
    fx(k, 'car_putter', { dur: 2600, gain: 0.7 });
    k.all('.wheel').forEach(function (w) { w.style.animationPlayState = 'running'; });
    k.to('#car', { x: 0 }, 2600, 'ease-out').then(function () {
      k.all('.wheel').forEach(function (w) { w.style.animationPlayState = 'paused'; }); fx(k, 'car_ahooga'); hop(k, '#car', 10, 240);
    });
    await k.say('j6', { cues: [
      ['never', function () { look(k, '#bob', 5); brows(k, '#bob', -6); }],
      ['telling', function () { arm(k, '#bob', 'l', 110, 300).then(function () { return arm(k, '#bob', 'l', 60, 300); }).then(function () { return arm(k, '#bob', 'l', 110, 300); }).then(function () { return arm(k, '#bob', 'l', 0, 500); }); }]] });
    await k.say('j7', { cues: [
      ['stopped', function () { if (blah) blah.stop(500); k.all('.jaw').forEach(function (j) { j.style.animation = 'none'; }); k.to('#blahs', { o: 0 }, 400); }],
      ['late', function () { fx(k, 'gavel'); arm(k, '#bar', 'r', 0, 400); }],
      ['six', function () {
        k.all('.penny').forEach(function (c, i) { k.wait(i * 130).then(function () {
          k.sfx('tink'); k.set(c, { o: 1 });
          return k.to(c, { x: 160 + i * 13, y: -150 }, 260, 'ease-out');
        }).then(function () { return k.to(c, { x: 262 + i * 20, y: 196 - (i % 2) * 14 }, 330, 'ease-in'); }); });
        k.wait(900).then(function () { k.to(part(k, '#bar', '.hat'), { r: 14 }, 400); });
      }],
      ['picnic', function () { k.to('#gdeer', { y: 0 }, 600); }]] });
    await k.together(walk(k, '#heck', { x: 0 }, 2600), k.say('h1'));
    fx(k, 'cash_register'); arm(k, '#heck', 'r', -70, 450); look(k, '#bob', 6);
    await k.say('h2', { cues: [['name', function () {
      k.sfx('sparkle'); k.to('#signold', { o: 0 }, 400); k.to('#signname', { o: 1 }, 700); hop(k, '#parksign', 12, 320);
      k.wait(700).then(function () { k.to('#gdeer', { r: -10 }, 400); });
    }]] });
    await k.wait(400);
  } };

  /* -------------------------------------------------------------- park */
  function parkArt() {
    return P.sky('g-day') + P.sun(1292, 262, 44) + P.cloud(90, 0.9, '') + P.cloud(170, 0.7, 'd3') +
      '<path d="M0 322Q400 306 800 318T1600 312V344H0Z" fill="#f3dfa8"/>' +
      '<rect y="336" width="1600" height="290" fill="url(#g-water)"/>' + P.waves(366, 560, 6) +
      '<path d="M0 596Q400 566 800 586T1600 576V900H0Z" fill="#f3dfa8"/>' +
      '<path d="M0 560Q170 548 262 632Q316 770 250 900H0Z" fill="#8cbf6a"/><path d="M1600 548Q1440 540 1362 622Q1310 760 1372 900H1600Z" fill="#8cbf6a"/>' +
      P.tree(84, 650, 1.15, 'round') + P.tree(1530, 640, 1.1, 'round') +
      P.banner() + '<g transform="translate(800,150)"><rect x="-340" y="-46" width="680" height="92" rx="18" fill="#2f6b49"' + o() + '/>' +
      '<text x="0" y="17" text-anchor="middle" font-size="46" font-weight="900" fill="#fff8ea" letter-spacing="3">HECKSCHER STATE PARK</text></g>' +
      P.swimmer('swim1', 470, 430, 0) + P.swimmer('swim2', 760, 500, 1) + P.swimmer('swim3', 1030, 420, 2) + P.swimmer('swim4', 1250, 500, 3) +
      P.gull('gull', 1120, 250, 0.9) +
      P.umbrella(1150, 742, '#e4573d', '#fff8ea', 0.95) + P.blanket(1120, 770, '#5b7bd5', 0.9) +
      '<g transform="translate(1010,770) scale(.62)">' + A.grownup(0) + '</g><g transform="translate(1262,776) scale(.6)">' + A.kid(3).replace('class="kid"', 'class="kid smile"') + '</g>' +
      '<g transform="translate(1330,700)"><g id="ball"><circle r="34" fill="#fff8ea"' + o() + '/><path d="M0-34q22 34 0 68M0-34q-22 34 0 68" fill="none" stroke="#e4573d" stroke-width="7"/><path d="M-34 0h68" stroke="#2f8f8a" stroke-width="7"/></g></g>' +
      A.put('pdeer', 240, 790, 0.72, A.deer('doe') + '<g transform="translate(-140,-232) rotate(-14)">' + P.SANDWICH + '</g>', true) +
      A.put('al', 520, 780, 0.78, A.al()) + A.put('bob', 716, 782, 0.78, A.bob()) +
      A.put('bar', 1560, 790, 0.66, A.baroness()) +
      '<g transform="translate(716,318)"><g id="herostar" style="opacity:0"><path class="twinkle" d="M0-48l14 31 34 4-25 23 7 34-30-17-30 17 7-34-25-23 34-4z" fill="#ffd23c"' + o() + '/></g></g>' +
      P.choice('chBoth', 800, 296, '#f6b8cf', 'A bit of both', P.ICON_BOTH, 0.8) + P.choice('chHero', 486, 296, '#ffd23c', 'A hero!', P.ICON_STAR, 0.8) + P.choice('chFair', 1114, 296, '#9fd8cf', 'Not fair!', P.ICON_HMM, 0.8);
  }
  var park = { id: 'park', run: async function (k) {
    await k.scene(parkArt());
    k.set('#bar', { x: 300 });
    k.ambient('crowd_happy', 0.2);
    ['#swim1', '#swim2', '#swim3', '#swim4'].forEach(function (s) {
      k.toy(s, function (e) { fx(k, 'splash'); e.classList.add('splashing'); return k.wait(900).then(function () { e.classList.remove('splashing'); }); });
    });
    k.toy('#gull', function (e) { fx(k, 'seagull'); return hop(k, e, 40, 600); });
    k.toy('#pdeer', function (e) { return hop(k, e, 26); });
    k.toy('#ball', function (e) { k.sfx('boing'); return hop(k, e, 90, 700); });
    await k.wait(900);
    await k.say('p1');
    look(k, '#al', 5); look(k, '#bob', -5); arm(k, '#al', 'r', -44, 400);
    await k.say('p2', { actor: '#al' });
    arm(k, '#al', 'r', 0, 500);
    await k.say('p3', { actor: '#bob', cues: [['governor', function () { wiggle(k, part(k, '#bob', '.head'), 6); }]] });
    look(k, '#al', 0); look(k, '#bob', 0);
    await k.say('p4', { cues: [
      ['hero', function () { k.sfx('sparkle'); k.to('#herostar', { o: 1 }, 300); arm(k, '#bob', 'l', 150, 350); arm(k, '#bob', 'r', -150, 350); }],
      ['fair', function () { k.to('#herostar', { o: 0 }, 400); arm(k, '#bob', 'l', 0, 500); arm(k, '#bob', 'r', 0, 500); walk(k, '#bar', { x: 0 }, 1300).then(function () { arm(k, '#bar', 'r', -128, 400); }); }]] });
    ['#chHero', '#chBoth', '#chFair'].forEach(function (c, i) { k.wait(i * 160).then(function () { k.set(c, { s: 0.4 }); k.sfx('pop'); k.to(c, { s: 1, o: 1 }, 380, OVER); }); });
    await k.ask({ targets: ['#chBoth', '#chHero', '#chFair'], any: true, prompt: 'p5', nudge: 'nudge', hintAfter: 99999, autoAfter: 20000, onTap: function (e) {
      ['#chHero', '#chBoth', '#chFair'].forEach(function (c) { if (k.el(c) !== e) k.to(c, { o: 0, s: 0.8 }, 400); });
      return k.to(e, { s: 1.14 }, 300, OVER).then(function () { return k.wait(400); });
    } });
    await k.say('p6');
    ['#chHero', '#chBoth', '#chFair'].forEach(function (c) { k.to(c, { o: 0 }, 500); });
    await k.wait(500);
  } };

  /* --------------------------------------------------------------- end */
  function endArt() {
    return P.sky('g-set') +
      '<g fill="#ffd9b8" opacity=".55"><ellipse cx="330" cy="150" rx="150" ry="26"/><ellipse cx="420" cy="128" rx="90" ry="24"/><ellipse cx="1250" cy="230" rx="170" ry="24"/><ellipse cx="1340" cy="208" rx="80" ry="22"/></g>' +
      '<circle cx="1090" cy="474" r="124" fill="#ffe27a"/><circle cx="1090" cy="474" r="160" fill="#ffe27a" opacity=".25"/>' +
      '<rect y="474" width="1600" height="426" fill="url(#g-water-set)"/>' +
      '<g class="shimmer" fill="#ffe27a"><rect x="1010" y="490" width="160" height="9" rx="4"/><rect x="1040" y="520" width="120" height="9" rx="4"/><rect x="1000" y="556" width="190" height="9" rx="4"/><rect x="1060" y="596" width="100" height="9" rx="4"/><rect x="1020" y="640" width="150" height="9" rx="4"/></g>' +
      P.waves(520, 860, 6, '#ffd9b8') +
      /* the long empty strip of sand */
      '<path d="M700 478q230-30 520-18t420-6v24H700z" fill="#f6dc9c"/><path d="M700 478q230-30 520-18t420-6" fill="none" stroke="' + INK + '" stroke-width="3" opacity=".35"/>' +
      P.grass(900, 462, 0.4) + P.grass(1300, 458, 0.4) + P.grass(1480, 456, 0.4) +
      P.gull('gull', 520, 230, 0.8) +
      '<path d="M0 640Q190 596 340 684Q430 790 384 900H0Z" fill="#5e9b50"/>' + P.grass(60, 700, 1.2) + P.grass(300, 760, 1.1) +
      A.put('edeer', 170, 818, 0.8, A.deer('buck'), true) +
      '<g transform="translate(378,836)"><g id="book"><path d="M-64-116v-30h20v30" fill="#ffd23c"' + o(3.5) + '/>' +
      '<rect x="-84" y="-118" width="168" height="118" rx="9" fill="#b3261e"' + o() + '/><rect x="-76" y="-24" width="152" height="16" rx="3" fill="#fff8ea"' + o(3) + '/>' +
      '<path d="M-76-16h152" stroke="#9a9db0" stroke-width="2.5"/><rect x="-84" y="-118" width="22" height="118" rx="9" fill="#8f1d18"' + o(4) + '/>' +
      '<text x="10" y="-62" text-anchor="middle" font-size="44" font-weight="900" fill="#ffd66b">BOB</text>' +
      '<text x="10" y="-38" text-anchor="middle" font-size="13" font-weight="800" fill="#ffd66b" letter-spacing="1">A VERY LONG BOOK</text></g></g>' +
      '<g transform="translate(600,668)"><g id="boat"><g class="float">' + P.boatBack() + A.put('bobBoat', -10, 20, 0.62, A.bob()) + P.boatFront() + '</g></g></g>' +
      '<g transform="translate(884,300) scale(.9)">' + P.idea() + '</g>' +
      '<g id="endcard" style="opacity:0">' + label(800, 210, 170, 'The End') + '</g>' +
      P.endButtons(340);
  }
  var end = { id: 'end', run: async function (k) {
    await k.scene(endArt());
    k.set('#boat', { x: -460 }); k.set('#idea', { s: 0 }); k.set('#book', { y: -700, o: 0 });
    k.music('outro', { fadeIn: 2500 });
    k.ambient('waves_loop', 0.22);
    k.toy('#gull', function (e) { fx(k, 'seagull'); return hop(k, e, 40, 600); });
    k.toy('#edeer', function (e) { return hop(k, e, 26); });
    k.cls('#boat', 'rowing', true);
    await k.together(k.to('#boat', { x: 0 }, 4600, 'ease-out'), k.say('z1'));
    k.cls('#boat', 'rowing', false);
    look(k, '#bobBoat', 6); brows(k, '#bobBoat', -6);
    await k.say('z2', { actor: '#bobBoat', cues: [['idea', function () { k.sfx('idea'); k.to('#idea', { s: 1, o: 1 }, 600, OVER); }]] });
    await k.say('z3');
    k.to('#idea', { o: 0 }, 900);
    k.cls('#boat', 'rowing', true);
    k.to('#boat', { x: 520, y: -150, s: 0.36 }, 16000, 'ease-in-out');
    await k.say('z4', { cues: [
      ['book', function () { k.set('#book', { o: 1 }); k.to('#book', { y: -330 }, 700, 'ease-out'); look(k, '#edeer', 3, -5); }],
      ['finished', function () { wiggle(k, '#book', 5); }]] });
    await k.to('#endcard', { o: 1 }, 900);
    await k.say('z5');
    ['#againBtn', '#homeBtn', '#grownBtn'].forEach(function (b, i) { k.wait(i * 200).then(function () { k.set(b, { s: 0.4 }); k.to(b, { s: 1, o: 1 }, 400, OVER); }); });
    k.el('#againBtn').addEventListener('pointerdown', function () { k.sfx('ding'); k.restart(); });
    k.el('#homeBtn').addEventListener('pointerdown', function () { k.sfx('pop'); k.home(); });
    k.el('#grownBtn').addEventListener('pointerdown', function () { k.sfx('pop'); k.notes(); });
    document.documentElement.dataset.kbDone = '1';
    await k.wait(1500);            // the words are gone now: let the very long book land
    k.hush();
    await k.to('#book', { y: 0 }, 420, 'ease-in');
    k.sfx('thud'); hop(k, '#edeer', 24, 320); look(k, '#edeer', 0, 4);
  } };

  /* --------------------------------------------------- notes for grown-ups */
  var NOTES = '<h2>For grown-ups</h2><p>Notes on what is true in this story are being checked and will appear here.</p>';

  KB.episode({
    title: 'Bob and Al Make a Park',
    defs: P.DEFS,
    cast: {
      narrator: { name: '', color: '#5c6b78' },
      bob: { name: 'Bob', color: '#c8452f' },
      al: { name: 'Al', color: '#7b4a2b' },
      baroness: { name: 'Baroness', color: '#6b2d5c' }
    },
    scenes: [title, city, estate, neighbors, law, rabble, gate, park, end],
    notes: (window.EP_NOTES || NOTES)
  });
})();
