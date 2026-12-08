/* Episode 3: "Amelia Earhart and the Very Big Ocean" — the story, scene by scene.
 * Lines are referred to by the ids in script.json. Pictures come from art.js and props.js. */
(function () {
  'use strict';
  var A = ART, P = PROPS, INK = A.INK, o = A.o;
  var OVER = 'cubic-bezier(.3,1.5,.5,1)';   // a little overshoot, for things that pop

  /* ---------------------------------------------------------- helpers (as in episodes 1 and 2) */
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
  /* A hop for an actor whose resting y is not 0 (after it has been moved). `extra` props ride along on the way up,
   * so only one tween at a time touches the element. */
  function hopAt(k, target, restY, h, ms, extra) {
    var up = { y: restY - (h || 30) }; for (var p in (extra || {})) up[p] = extra[p];
    return mv(k, target, up, (ms || 360) / 2, 'ease-out').then(function () { return mv(k, target, { y: restY }, (ms || 360) / 2, 'ease-in'); });
  }
  function wiggle(k, target, deg) {
    return k.to(target, { r: deg || 5 }, 120).then(function () { return k.to(target, { r: -(deg || 5) }, 160); }).then(function () { return k.to(target, { r: 0 }, 140); });
  }
  function draw(k, el, ms, delay) {   // "ink in" a path that has pathLength=100
    var a = el.animate([{ strokeDashoffset: 100 }, { strokeDashoffset: 0 }], { duration: ms, delay: delay || 0, fill: 'forwards', easing: 'ease-in-out' });
    a.playbackRate = k.debug.rate; return a;
  }
  /* Recorded sound if the build has it, otherwise a synthesized stand-in (or silence). */
  var STANDIN = { hen_cluck: 'tink', cow_moo: 'boing', sheep_baa: 'boing', plane_start: 'whoosh', plane_loop: null, crowd_cheer: 'sparkle',
    sea_loop: null, ship_horn: 'thud', canary_tweet: 'tink', wood_crash: 'thud', radio_static: 'whoosh', gulls_loop: null, wind_loop: null };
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
  function ground(y, c) { return '<path d="M0 ' + y + 'Q400 ' + (y - 30) + ' 800 ' + (y - 6) + 'T1600 ' + (y - 14) + 'V900H0Z" fill="' + (c || '#7fb06a') + '"/>'; }
  /* A plane with Amelia's head and scarf showing in the cockpit. `id` names her so a scene can wave or talk with her. Plane faces right. */
  function canaryWithAmelia(id, Y, D) {
    return '<clipPath id="cp-' + id + '"><rect x="-300" y="-420" width="600" height="268"/></clipPath>' +
      P.planeCanary(Y, D) +
      '<g clip-path="url(#cp-' + id + ')">' + A.put(id, -30, -62, 0.3, A.amelia(), true) + '</g>' +
      '<ellipse cx="-30" cy="-152" rx="56" ry="13" fill="#6b4a33"' + o(4) + '/>';
  }

  /* ------------------------------------------------------------ title */
  function titleArt() {
    return P.sky('g-day') + P.sun(1380, 140, 58) + P.cloud(130, 1, '') + P.cloud(250, 0.7, 'd2') + P.cloud(60, 0.8, 'd3') +
      '<rect x="0" y="740" width="1600" height="160" fill="url(#g-water)"/>' + P.wavesWide(770, 880, 4) +
      '<g id="titletext">' + label(800, 170, 120, 'Amelia Earhart') + label(800, 285, 78, 'and the Very Big Ocean') +
      '<g transform="translate(800,360) rotate(-3)"><rect x="-236" y="-38" width="472" height="68" rx="34" fill="#c8452f"' + o() + '/>' +
      '<text x="0" y="13" text-anchor="middle" font-size="40" font-weight="800" fill="#fff8ea">A mostly true story</text></g></g>' +
      '<g transform="translate(1040,640) scale(.82)"><g id="titleplane"><g class="fly-wobble">' + canaryWithAmelia('amT') + '</g></g></g>' +
      '<g transform="translate(380,610)"><g id="startBtn"><g class="pulse"><circle r="104" fill="#ffd23c"' + o(9) + '/><path d="M-30-52L54 0-30 52Z" fill="' + INK + '" stroke="' + INK + '" stroke-width="10" stroke-linejoin="round"/></g></g></g>' +
      '<g id="starthint">' + label(380, 770, 46, 'Tap to start') + '</g>';
  }
  var title = { id: 'title', run: async function (k) {
    await k.scene(titleArt());
    k.toy('#titleplane', function () { fx(k, 'plane_start'); k.cls(part(k, '#titleplane', '.prop'), 'spin', true); return wiggle(k, '#titleplane', 3); });
    if (!k.started()) await k.start('#startBtn');
    mv(k, '#startBtn', { s: 0, o: 0 }, 450); mv(k, '#starthint', { o: 0 }, 300);
    k.music('intro', { fadeIn: 200 });
    k.cls(part(k, '#titleplane', '.prop'), 'spin', true);
    await k.wait(1500);
    await k.say('t1');
    await k.wait(400);
  } };

  /* ------------------------------------------------------------ 1. Kansas, age seven */
  var RAMP = { x0: 814, y0: 430, x1: 1250, y1: 690 };
  var RAMP_ANG = Math.atan2(RAMP.y1 - RAMP.y0, RAMP.x1 - RAMP.x0) * 180 / Math.PI;
  function homeArt() {
    return P.sky('g-day') + P.sun(1400, 130, 56) + P.cloud(110, 1, '') + P.cloud(200, 0.7, 'd2') +
      '<path d="M0 560Q300 470 640 520T1100 540T1600 520V900H0Z" fill="#a9d68f"/>' +
      '<g transform="translate(1545,650) scale(.8)">' + P.windmill('mill') + '</g>' +
      '<g transform="translate(20,630) scale(.72)">' + P.farmhouse() + '</g>' +
      P.tree(1120, 650, 0.8, 'round') +
      ground(650, '#8cbf6a') +
      '<g transform="translate(420,700)"><g id="shed">' + P.shed() + '</g></g>' +
      P.ramp(RAMP.x0, RAMP.y0, RAMP.x1, RAMP.y1) +
      P.grass(380, 730, 1.1) + P.grass(1300, 740, 1) + P.flower(250, 745, '#fff') + P.flower(1180, 750, '#ffd23c') + P.flower(1350, 735, '#fff') +
      A.put('ch1', 130, 716, 0.8, A.chicken(0)) + A.put('ch2', 250, 700, 0.62, A.chicken(1)) + A.put('ch3', 1090, 716, 0.74, A.chicken(1)) +
      A.put('cat', 350, 716, 0.8, A.cat({ sleep: true })) +
      A.put('dog', 690, 716, 0.52, A.hound()) +
      A.put('pidge', 940, 716, 0.9, A.ameliaKid(13)) +
      '<g transform="translate(760,430)"><g id="rideB">' + P.crateBack() + '</g></g>' +
      A.put('amy', 760, 424, 0.8, A.ameliaKid(9)) +
      '<g transform="translate(760,430)"><g id="rideF">' + P.crateFront() + '</g></g>' +
      [1, 2, 3].map(function (i) { return '<g transform="translate(1380,690)"><g id="deb' + i + '" pointer-events="none" style="opacity:0"><rect x="-34" y="-8" width="68" height="14" rx="4" fill="#c9965e"' + o(3.5) + '/></g></g>'; }).join('') +
      '<g id="bubble" pointer-events="none" style="opacity:0"><circle cx="1270" cy="420" r="12" fill="#fff"' + o(4) + '/><circle cx="1330" cy="470" r="18" fill="#fff"' + o(4) + '/>' +
      '<ellipse cx="1130" cy="250" rx="215" ry="130" fill="#fff"' + o(5) + '/>' +
      '<g transform="translate(1130,300) scale(.55)"><g id="fairplane">' + P.planeFair() + '</g></g></g>';
  }
  var home = { id: 'home', run: async function (k) {
    await k.scene(homeArt());
    k.cls('#dog', 'wag', true);
    k.toy('#ch1', function (e) { fx(k, 'hen_cluck'); return hop(k, e, 30, 420); });
    k.toy('#ch2', function (e) { fx(k, 'hen_cluck'); return hop(k, e, 24, 380); });
    k.toy('#ch3', function (e) { fx(k, 'hen_cluck'); return hop(k, e, 30, 420); });
    k.toy('#cat', function (e) { return hop(k, e, 22, 500); });
    k.toy('#dog', function (e) { fx(k, 'dog_bark'); return hop(k, e, 26, 360); });
    k.toy('#mill', function () { k.cls('#mill', 'fast', true); return k.wait(2200).then(function () { k.cls('#mill', 'fast', false); }); });
    k.toy('#fairplane', function () { fx(k, 'wood_crash'); mv(k, '#fairwheel', { x: 260, y: 10, r: 540 }, 1400, 'ease-in'); return wiggle(k, '#fairplane', 4); });
    await k.wait(500);
    await k.say('h1', { cues: [
      ['seven', function () { hop(k, '#amy', 20, 400); }],
      ['chickens', function () { hop(k, '#ch1', 26, 400); hop(k, '#ch2', 22, 400); fx(k, 'hen_cluck'); }],
      ['pidge', function () { hop(k, '#pidge', 22, 400); arm(k, '#pidge', 'r', -150, 300); }]] });
    arm(k, '#pidge', 'r', 0, 400);
    await k.say('h2', { cues: [
      ['roller', function () { k.sfx('sparkle'); }],
      ['ramp', function () { wiggle(k, '#rideB', 2); wiggle(k, '#rideF', 2); }],
      ['crate', function () { hop(k, '#amy', 18, 360); }]] });

    /* the ride: slide down in onHit (the instant of the tap); the flight and the crash happen in turn with the speech */
    var slide = null;
    function rideMove(props, ms, ease) { return k.together(mv(k, '#rideB', props, ms, ease), mv(k, '#amy', props, ms, ease), mv(k, '#rideF', props, ms, ease)); }
    var dx = RAMP.x1 - 760, dy = RAMP.y1 - 430;
    await k.ask({ targets: ['#shed'], prompt: 'h3', nudge: 'nudge',
      onHit: function () {
        fx(k, 'whoosh'); arm(k, '#pidge', 'l', 150, 300); arm(k, '#pidge', 'r', -150, 300);
        slide = (async function () {
          await rideMove({ x: RAMP.x0 - 760 + 8 }, 500, 'ease-in');
          fx(k, 'whoosh');
          await rideMove({ x: dx - 40, y: dy - 6, r: RAMP_ANG }, 1300, 'ease-in');
        })();
      },
      onTap: async function () {
        await slide;
        arm(k, '#amy', 'l', 150, 300); arm(k, '#amy', 'r', -150, 300);
        var flight = (async function () {
          await rideMove({ x: dx + 90, y: dy - 120, r: 8 }, 1000, 'ease-out');
          await rideMove({ x: dx + 150, y: dy, r: -6 }, 1000, 'ease-in');
        })();
        await k.together(flight, (async function () { await k.say('h4a', { actor: '#amy' }); await k.say('h4b', { actor: '#amy' }); })());
      } });
    await k.say('h5', { cues: [
      ['crashed', function () {
        fx(k, 'wood_crash');
        k.burst(1380, 660);
        mv(k, '#rideB', { r: 98, y: dy - 56, x: dx + 190 }, 420, 'ease-in'); mv(k, '#rideF', { r: 98, y: dy - 56, x: dx + 190 }, 420, 'ease-in');
        hopAt(k, '#amy', dy, 70, 560, { r: 0, x: dx + 120 });
        [1, 2, 3].forEach(function (i) {
          k.set('#deb' + i, { x: -60, o: 1, r: i * 30 });
          mv(k, '#deb' + i, { x: -60 + (i - 2) * 120, y: -90 - i * 20, r: i * 220, o: 0 }, 900, 'ease-out');
        });
        hop(k, '#pidge', 30, 400);
      }],
      ['again', function () {
        arm(k, '#amy', 'l', 150, 300); arm(k, '#amy', 'r', -150, 300);
        hopAt(k, '#amy', dy, 30, 380).then(function () { return hopAt(k, '#amy', dy, 30, 380); });
      }]] });
    arm(k, '#amy', 'l', 0, 400); arm(k, '#amy', 'r', 0, 400);
    await k.say('h6', { cues: [
      ['airplane', function () { k.sfx('pop'); mv(k, '#bubble', { o: 1 }, 600); }],
      ['rusty', function () { wiggle(k, '#fairplane', 3); }],
      ['interesting', function () { arm(k, '#amy', 'r', -60, 400); brows(k, '#amy', 4, -10); }]] });
    await k.say('h7', { cues: [
      ['mind', function () { k.sfx('sparkle'); mv(k, '#fairplane', { x: 900, y: -420, o: 0 }, 1100, 'ease-in'); mv(k, '#bubble', { o: 0 }, 900); arm(k, '#amy', 'r', 0, 300); hopAt(k, '#amy', dy, 30, 400); }]] });
  } };

  /* ------------------------------------------------------------ 2. the airfield */
  function truckArt() {   // a gravel truck facing right, wheels on y = 0, Amelia at the wheel
    var pebbles = '';
    [[-110, -170], [-60, -184], [-10, -182], [40, -176], [80, -160], [-130, -156], [10, -162]].forEach(function (p) { pebbles += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="9" fill="#c9c4b8"' + o(3) + '/>'; });
    return '<clipPath id="cp-truck"><rect x="146" y="-166" width="72" height="48"/></clipPath>' +
      '<path d="M-170-60L-150-150H100V-60Z" fill="#e4573d"' + o() + '/>' +
      '<path d="M-150-150C-120-198 20-208 100-150Z" fill="#9aa3a8"' + o(4) + '/>' + pebbles +
      '<path d="M110-60V-176H196L236-110V-60Z" fill="#f2b632"' + o() + '/>' +
      '<path d="M146-166H190L218-118H146Z" fill="#bfe3ee"' + o(3.5) + '/>' +
      '<g clip-path="url(#cp-truck)">' + A.put('amTruck', 172, -68, 0.17, A.amelia(), true) + '</g>' +
      '<rect x="-176" y="-66" width="420" height="16" rx="6" fill="#4a4954"' + o(4) + '/>' + P.wheel(-100, 34) + P.wheel(30, 34) + P.wheel(176, 34);
  }
  function letterArt() {   // the flying school's reply to Neta
    return '<rect x="-110" y="-76" width="220" height="152" rx="6" fill="#fbf5ea"' + o(5) + '/><path d="M-84-44h168M-84-22h168M-84 0h110" stroke="#9a9db0" stroke-width="7" stroke-linecap="round"/>' +
      '<g transform="translate(14,34) rotate(-12)"><rect x="-84" y="-30" width="168" height="62" rx="6" fill="none" stroke="#c8352b" stroke-width="5"/>' +
      '<text x="0" y="-6" text-anchor="middle" font-size="20" font-weight="900" fill="#c8352b">NO FEMALES</text><text x="0" y="22" text-anchor="middle" font-size="22" font-weight="900" fill="#c8352b">ALLOWED</text></g>';
  }
  function learnArt() {
    return P.sky('g-day') + P.sun(1400, 130, 56) + P.cloud(120, 1, '') + P.cloud(210, 0.7, 'd2') +
      '<path d="M0 600Q300 540 700 580T1300 570T1600 590V900H0Z" fill="#a9d68f"/>' +
      P.tree(700, 640, 0.5, 'round') + P.tree(820, 636, 0.42, 'pine') + P.tree(1000, 640, 0.46, 'round') +
      ground(660, '#9ccc7a') + '<path d="M0 700H1600V790H0Z" fill="#dcc592"/>' +
      '<g transform="translate(20,690) scale(.82)">' + P.hangar() + '</g>' +
      '<g transform="translate(1470,716)">' + P.windsock('ws') + '</g>' +
      A.put('deer', 130, 716, 0.55, A.deer('doe')) + A.put('cat', 330, 716, 0.7, A.cat({ sleep: true })) +
      '<g transform="translate(580,716)"><g id="standG" style="opacity:0"><path d="M-60 0V-324H0M-80 0h60" stroke="#7d5233" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" fill="none"/>' +
      '<g transform="translate(0,-320) scale(1.25)">' + P.jacket('jacket') + '</g></g></g>' +
      '<g transform="translate(1250,716) scale(.66)"><g id="pl1">' + canaryWithAmelia('amP1', '#5b9bd5', '#3f78ad') + '</g></g>' +
      '<g transform="translate(1250,716) scale(.66)"><g id="pl2">' + canaryWithAmelia('amP2') + '<circle id="hub2" cx="214" cy="-112" r="46" fill="#fff" opacity="0"/></g></g>' +
      A.put('neta', 780, 716, 0.7, A.neta()) +
      A.put('am', 940, 716, 0.72, A.amelia({ jacketLater: true })) +
      '<g transform="translate(-300,716) scale(.72)"><g id="truck">' + truckArt() + '</g></g>' +
      '<g transform="translate(860,215)"><g id="letter" pointer-events="none">' + letterArt() + '</g></g>' +
      '<g id="night" pointer-events="none" style="opacity:0"><rect x="0" y="0" width="1600" height="900" fill="#1f2a4a" opacity=".74"/>' + P.stars(26, 330) + P.moon(1250, 210, 54) + '</g>' +
      '<g id="scuffA" pointer-events="none" style="opacity:0" fill="#4f3220" stroke="#4f3220" stroke-linecap="round"><ellipse cx="922" cy="505" rx="12" ry="8" opacity=".5" stroke="none"/><ellipse cx="962" cy="496" rx="10" ry="7" opacity=".45" stroke="none"/><ellipse cx="946" cy="546" rx="14" ry="8" opacity=".4" stroke="none"/><ellipse cx="914" cy="552" rx="9" ry="6" opacity=".4" stroke="none"/><path d="M928 480l8 8M958 522l9 5M934 535l7 6M952 480l6 7" stroke-width="3" fill="none" opacity=".6"/></g>' +
      '<g transform="translate(960,330)"><g id="zzzA" pointer-events="none" style="opacity:0"><g class="zzz" fill="#5c6b78" font-size="44" font-weight="900"><text>z</text><text x="14">z</text><text x="28">z</text></g></g></g>';
  }
  var learn = { id: 'learn', run: async function (k) {
    await k.scene(learnArt());
    place(k, '#amP1', { o: 0 }); place(k, '#amP2', { o: 0 }); place(k, '#pl2', { o: 0 });
    place(k, '#neta', { x: -1000 }); place(k, '#truck', { x: -100 }); place(k, '#letter', { s: 0.3, o: 0 }); place(k, '#standG', { s: 0.5, o: 0 });
    k.toy('#deer', function (e) { return hop(k, e, 24, 480); });
    k.toy('#cat', function (e) { return hop(k, e, 20, 460); });
    k.toy('#ws', function (e) { return wiggle(k, e, 14); });
    k.toy('#hub2', function () { fx(k, 'canary_tweet'); var pr = part(k, '#pl2', '.prop'); k.cls(pr, 'spin', true); return k.wait(1800).then(function () { k.cls(pr, 'spin', false); }); });
    var pr1 = part(k, '#pl1', '.prop');
    await k.wait(500);

    /* a1-a3: a short ride in a blue plane */
    var fly = null;
    await k.say('a1', { cues: [
      ['paid', function () { arm(k, '#am', 'r', -120, 400); }],
      ['ride', function () {
        arm(k, '#am', 'r', 0, 400);
        fly = (async function () {
          await walk(k, '#am', { x: 270 }, 1700);
          await k.to('#am', { o: 0 }, 250); k.to('#amP1', { o: 1 }, 250);
        })();
      }],
      ['short', function () {
        fx(k, 'plane_start'); k.cls(pr1, 'spin', true);
        fly = fly.then(function () { return mv(k, '#pl1', { x: 760, y: -330, r: -10 }, 2400, 'ease-in'); })
          .then(function () { place(k, '#pl1', { x: -1750, y: -420, r: 0 }); return mv(k, '#pl1', { x: 760, y: -450, r: 2 }, 5200, 'linear'); });
      }]] });
    await k.say('a2', { actor: '#amP1' });
    var land = (async function () {
      await fly;
      await mv(k, '#pl1', { x: 1400, y: -300 }, 1100, 'ease-in');
      place(k, '#pl1', { x: -1500, y: -240, r: 0 });
      await mv(k, '#pl1', { x: 0, y: 0, r: 0 }, 2400, 'ease-out');
      k.cls(pr1, 'spin', false);
      place(k, '#am', { x: 270 }); k.to('#amP1', { o: 0 }, 200); k.to('#am', { o: 1 }, 200);
    })();
    var cheered = null;
    await k.say('a3', { cues: [['right', function () { cheered = land.then(function () { arm(k, '#am', 'l', 150, 300); arm(k, '#am', 'r', -150, 300); return hop(k, '#am', 34, 420); }); }]] });
    await land;
    if (cheered) await cheered;
    arm(k, '#am', 'l', 0, 400); arm(k, '#am', 'r', 0, 400);
    await walk(k, '#am', { x: 0 }, 1400);

    /* a4: the gravel truck */
    var drive = null;
    await k.say('a4', { cues: [
      ['dollar', function () { k.sfx('ding'); }],
      ['gravel', function () {
        k.to('#am', { o: 0 }, 300);
        drive = mv(k, '#truck', { x: 2500 }, 4200, 'linear');
      }],
      ['pay', function () { drive.then(function () { k.to('#am', { o: 1 }, 400); }); }]] });
    await drive; k.to('#am', { o: 1 }, 100);

    /* a5: Neta, and the letter */
    var enter = walk(k, '#neta', { x: 0 }, 2200);
    await k.say('a5', { cues: [
      ['teacher', function () { k.sfx('sparkle'); mv(k, '#standG', { s: 1, o: 1 }, 700, OVER); }],   // the jacket arrives with her
      ['females', function () { k.sfx('whoosh'); mv(k, '#letter', { s: 1, o: 1 }, 500, OVER); arm(k, '#neta', 'r', -130, 400); }],
      ['anyway', function () { arm(k, '#neta', 'l', 150, 300); arm(k, '#neta', 'r', -150, 300); hop(k, '#neta', 30, 400); }]] });
    await enter;
    mv(k, '#letter', { s: 0.4, o: 0, y: -240 }, 900, 'ease-in');
    arm(k, '#neta', 'l', 0, 400); arm(k, '#neta', 'r', 0, 400);

    /* a6-a7: the jacket. She puts it on, sleeps in it, and wakes up looking like she has done this before. */
    var dress = null;
    await k.ask({ targets: ['#jacket'], prompt: 'a6', nudge: 'nudge',
      onHit: function () {
        k.sfx('whoosh');
        k.to(part(k, '#jacket', '.tag'), { y: 220, r: 50, o: 0 }, 900, 'ease-in');
        dress = (async function () {
          var head = part(k, '#am', '.head');
          await mv(k, '#jacket', { x: 360, y: 40, s: 0.55, o: 0 }, 1000, 'ease-in');   // the jacket goes to her
          k.to('#standG', { o: 0 }, 600);                                                  // and the empty stand goes away
          k.sfx('sparkle'); parts(k, '#am', '.jk').forEach(function (e) { k.to(e, { o: 1 }, 600); });
          await k.wait(900);
          k.to('#night', { o: 1 }, 900); k.to('#zzzA', { o: 1 }, 600); k.to(head, { r: 10 }, 700); k.to('#scuffA', { o: 1 }, 2200);   // she sleeps in it
          await k.wait(2600);
          k.to('#night', { o: 0 }, 900); k.to('#zzzA', { o: 0 }, 400); k.to(head, { r: 0 }, 500);                                   // and wakes
          await k.wait(900);
        })();
      },
      onTap: async function () {
        await dress;
        await k.say('a7', { cues: [['pilot', function () { arm(k, '#am', 'r', -150, 400); hop(k, '#am', 26, 380); }]] });
      } });
    arm(k, '#am', 'r', 0, 500);

    /* a8: her own plane */
    await k.say('a8', { cues: [
      ['plane', function () { k.sfx('pop'); hop(k, '#am', 22, 380); }],
      ['yellow', function () { k.sfx('sparkle'); k.to('#pl1', { o: 0 }, 700); k.to('#pl2', { o: 1 }, 700); }],
      ['canary', function () { fx(k, 'canary_tweet'); var pr2 = part(k, '#pl2', '.prop'); k.cls(pr2, 'spin', true); setTimeout(function () { k.cls(pr2, 'spin', false); }, 1600); }]] });
    await k.wait(300);
  } };

  /* ------------------------------------------------------------ 3. Newfoundland, 1928 */
  var LOGBOOK = '<g transform="translate(16,150) rotate(-12)"><rect x="-30" y="-22" width="60" height="44" rx="5" fill="#c8452f"' + o(3.5) + '/><path d="M-18-8h36M-18 4h30" stroke="#fff8ea" stroke-width="4" stroke-linecap="round"/></g>';
  function waitArt() {
    return P.sky('g-day') + P.cloud(130, 0.9, '') + P.cloud(240, 0.7, 'd3') +
      '<path d="M0 484Q120 424 270 468T560 484Z" fill="#7d8f86"/>' +
      '<rect x="0" y="480" width="1600" height="420" fill="url(#g-water)"/>' + P.wavesWide(520, 640, 3) + P.wavesWide(700, 860, 4) +
      '<g transform="translate(1500,540) scale(.7)"><g id="berg">' + P.iceberg() + '</g></g>' +
      '<g transform="translate(360,572) scale(.55)"><g id="whale">' + P.whale() + '</g></g>' +
      P.gull('gl1', 560, 250, 0.8) + P.gull('gl2', 1230, 200, 0.6) +
      '<g transform="translate(0,650)">' + P.pier(940) + '</g>' +
      '<g transform="translate(1120,692) scale(.7)"><g id="fr"><g class="float">' + P.planeFriendship() + '</g></g></g>' +
      '<path id="foam" d="M820 692q40-14 80 0t80 0t80 0t80 0t80 0t80 0t80 0" fill="none" stroke="#e8f7f1" stroke-width="8" stroke-linecap="round" opacity=".9"/>' +
      '<path d="M0 760L40 706Q120 670 220 706L300 760Z" fill="#7d8f94"' + o(4.5) + '/>' +
      A.put('pf1', 110, 730, 0.6, A.puffin()) + A.put('pf2', 215, 724, 0.5, A.puffin(), true) +
      A.put('amN', 540, 650, 0.56, A.amelia({ rightHand: LOGBOOK })) +
      A.put('stultz', 690, 650, 0.56, A.stultz()) + A.put('gordon', 800, 650, 0.56, A.gordon()) +
      '<g transform="translate(540,650) scale(.85)"><g id="sack">' + P.sack() + '</g></g>' +
      [0, 1, 2].map(function (i) { return '<g transform="translate(' + (516 + i * 26) + ',548)"><g id="pt' + (i + 1) + '" pointer-events="none" style="opacity:0">' + P.potato() + '</g></g>'; }).join('') +
      '<rect id="gloom" x="0" y="0" width="1600" height="900" fill="#9fb0bb" style="opacity:.4" pointer-events="none"/>' +
      '<g transform="translate(330,250) scale(1)"><g id="fog1">' + P.fogBank() + '</g></g>' +
      '<g transform="translate(860,205) scale(1.25)"><g id="fog2">' + P.fogBank() + '</g></g>' +
      '<g transform="translate(1330,265) scale(1.05)"><g id="fog3">' + P.fogBank() + '</g></g>';
  }
  var wait = { id: 'wait', run: async function (k) {
    await k.scene(waitArt());
    place(k, '#amN', { x: -700 });
    k.toy('#pf1', function (e) { fx(k, 'canary_tweet'); return hop(k, e, 26, 400); });
    k.toy('#pf2', function (e) { fx(k, 'canary_tweet'); return hop(k, e, 22, 380); });
    k.toy('#whale', function (e) { fx(k, 'splash_big'); return hop(k, e, 40, 700); });
    k.toy('#berg', function (e) { return wiggle(k, e, 3); });
    k.toy('#gl1', function (e) { return hop(k, e, 50, 600); });
    k.toy('#gl2', function (e) { return hop(k, e, 50, 600); });
    k.toy('#sack', function (e) { return wiggle(k, e, 6); });
    k.ambient('sea_loop', 0.18);
    await k.wait(500);
    await k.say('n1', { cues: [
      ['publisher', function () { hop(k, '#stultz', 16, 360); }],
      ['found', function () { walk(k, '#amN', { x: 0 }, 2200); }]] });
    await k.say('n2', { cues: [
      ['pilot', function () { brows(k, '#amN', -4, 8); }],
      ['men', function () { arm(k, '#stultz', 'r', -140, 300); arm(k, '#gordon', 'l', 140, 300); hop(k, '#gordon', 16, 360); }],
      ['log', function () { arm(k, '#amN', 'r', -70, 400); k.sfx('pop'); }]] });
    arm(k, '#stultz', 'r', 0, 400); arm(k, '#gordon', 'l', 0, 400); brows(k, '#amN', 0);
    await k.say('n3', { actor: '#amN', cues: [
      ['baggage', function () { wiggle(k, '#sack', 7); fx(k, 'boing'); }],
      ['potatoes', function () {
        [1, 2, 3].forEach(function (i) {
          k.sfx('pop'); k.wait(i * 160).then(function () { k.to('#pt' + i, { o: 1, y: -64 }, 300, OVER); });
        });
        hop(k, '#stultz', 18, 380); hop(k, '#gordon', 18, 380);
      }]] });
    arm(k, '#amN', 'r', 0, 400);
    var cleared = 0;
    await k.ask({ targets: ['#fog1', '#fog2', '#fog3'], prompt: 'n4', nudge: 'nudge',
      onHit: function (e) {
        cleared++; fx(k, 'whoosh');
        mv(k, e, { x: (cleared % 2 ? -1 : 1) * 1000, o: 0 }, 1600, 'ease-in');
        k.to('#gloom', { o: 0.4 - cleared * 0.14 }, 1200);
      } });
    await k.wait(600);
    ['#pt1', '#pt2', '#pt3'].forEach(function (p) { k.to(p, { o: 0, y: 0 }, 300); });
    var takeoff = null;
    await k.say('n5', { cues: [
      ['last', function () {
        ['#amN', '#stultz', '#gordon'].forEach(function (a, i) { k.wait(i * 200).then(function () { mv(k, a, { y: -36, s: 0.55, o: 0 }, 520, 'ease-in'); }); });
        parts(k, '#fr', '.prop').forEach(function (p) { k.cls(p, 'spin', true); });
        fx(k, 'plane_start');
      }],
      ['up', function () { takeoff = mv(k, '#fr', { x: 1300, y: -320, r: -8 }, 3400, 'ease-in'); k.to('#foam', { o: 0 }, 900); }]] });
    if (takeoff) await takeoff;
  } };

  /* ------------------------------------------------------------ 4. Wales */
  function dragonFlag() {   // the red dragon of Wales on a pole, about 300 tall
    return '<path d="M0 0V-300" stroke="#8a8f94" stroke-width="9" stroke-linecap="round"/><g transform="translate(4,-298)"><g id="dflag" class="sway" style="transform-origin:left center">' +
      '<rect x="0" y="0" width="160" height="52" fill="#fff"/><rect x="0" y="52" width="160" height="52" fill="#00a651"/>' +
      '<path d="M36 76C44 44 66 34 86 44C102 30 128 44 124 62C138 66 136 80 116 80C118 90 94 94 84 82C64 96 44 92 36 76Z" fill="#d02f2f"' + o(3) + '/>' +
      '<rect x="0" y="0" width="160" height="104" fill="none"' + o(4) + '/></g></g>';
  }
  function walesArt() {
    var back = '', front = '';
    for (var i = 0; i < 16; i += 2) back += A.put('cr' + i, 1190 + i * 23, 690, 0.4, A.grownup(i));
    for (var j = 1; j < 16; j += 2) front += A.put('cr' + j, 1200 + j * 23, 716, 0.46, A.grownup(j));
    return P.sky('g-day') + P.sun(1400, 130, 56) + P.cloud(140, 0.9, '') + P.cloud(230, 0.7, 'd2') +
      '<path d="M0 520Q200 400 440 470T820 500T1180 450T1600 500V620H0Z" fill="#a9d68f"/>' +
      '<g fill="#fff8ea"' + o(3.5) + '><rect x="780" y="466" width="40" height="30"/><rect x="850" y="470" width="36" height="28"/><rect x="930" y="462" width="44" height="32"/></g>' +
      '<g fill="#c8452f"' + o(3.5) + '><path d="M774 468l26-24 26 24z"/><path d="M844 472l24-22 24 22z"/><path d="M924 464l28-26 28 26z"/></g>' +
      '<rect x="0" y="520" width="1600" height="380" fill="url(#g-water)"/>' + P.wavesWide(560, 700, 3) +
      '<path d="M1090 600Q1300 560 1600 590V900H1090Z" fill="#e9d9a8"/><path d="M1130 640Q1350 610 1600 640V720H1130Z" fill="#8cbf6a"/>' +
      '<path d="M0 640C120 470 360 440 560 560L660 640Z" fill="#7fb06a"/>' +
      A.put('sh1', 190, 560, 0.6, A.sheep()) + A.put('sh2', 340, 585, 0.5, A.sheep(), true) + A.put('sh3', 90, 610, 0.55, A.sheep()) +
      P.gull('gl1', 640, 250, 0.8) + P.gull('gl2', 1000, 200, 0.6) +
      '<g transform="translate(1110,716)">' + dragonFlag() + '</g>' +
      '<g transform="translate(760,640) scale(.7)"><g id="frW"><g class="float">' + P.planeFriendship() + '</g></g></g>' +
      '<path d="M430 640q40-14 80 0t80 0t80 0t80 0t80 0t80 0t80 0t80 0" fill="none" stroke="#e8f7f1" stroke-width="8" stroke-linecap="round" opacity=".9"/>' +
      A.put('stW', 650, 610, 0.5, A.stultz()) + A.put('amW', 760, 610, 0.5, A.amelia()) + A.put('goW', 870, 610, 0.5, A.gordon()) +
      back + front;
  }
  var wales = { id: 'wales', run: async function (k) {
    await k.scene(walesArt());
    place(k, '#frW', { x: -1500, y: -330, r: 6 });
    ['#stW', '#amW', '#goW'].forEach(function (a) { place(k, a, { o: 0 }); });
    function cheer() {
      fx(k, 'crowd_cheer');
      for (var i = 0; i < 16; i++) (function (i) { k.wait(i * 70).then(function () { hop(k, '#cr' + i, 26, 420); }); })(i);
    }
    for (var c = 0; c < 16; c++) (function (c) { k.toy('#cr' + c, function (e) { fx(k, 'crowd_cheer'); return hop(k, e, 30, 420); }); })(c);
    ['#sh1', '#sh2', '#sh3'].forEach(function (sh) { k.toy(sh, function (e) { fx(k, 'sheep_baa'); return hop(k, e, 22, 420); }); });
    k.toy('#dflag', function (e) { return wiggle(k, e, 12); });
    k.toy('#gl1', function (e) { return hop(k, e, 50, 600); });
    k.toy('#gl2', function (e) { return hop(k, e, 50, 600); });
    k.ambient('sea_loop', 0.15);
    await k.wait(300);
    var land = null;
    await k.say('w1', { cues: [
      ['twenty', function () {
        parts(k, '#frW', '.prop').forEach(function (p) { k.cls(p, 'spin', true); });
        fx(k, 'plane_start');
        land = (async function () {
          await mv(k, '#frW', { x: -130, y: -30, r: 2 }, 3600, 'ease-out');
          fx(k, 'splash_big');
          await mv(k, '#frW', { x: 0, y: 0, r: 0 }, 900, 'ease-out');
          parts(k, '#frW', '.prop').forEach(function (p) { k.cls(p, 'spin', false); });
        })();
      }],
      ['landed', function () { land.then(function () { ['#stW', '#amW', '#goW'].forEach(function (a) { k.to(a, { o: 1 }, 400); }); }); }],
      ['minded', function () { for (var i = 0; i < 6; i++) (function (i) { k.wait(i * 90).then(function () { hop(k, '#cr' + (i * 2 + 1), 20, 380); }); })(i); }],
      ['cheer', function () {
        cheer();
        ['#stW', '#amW', '#goW'].forEach(function (a) { arm(k, a, 'l', 150, 300); arm(k, a, 'r', -150, 300); });
      }]] });
    await k.wait(600);
  } };

  /* ------------------------------------------------------------ 5. the parade in New York */
  function confetti(k, n, x0, x1) {   // paper bits fall from the top; they remove themselves
    var layer = k.el('#confetti'); if (!layer) return;
    var cols = ['#e4573d', '#ffd23c', '#2f8f8a', '#5b7bd5', '#d8669a', '#6aa84f', '#fff'];
    for (var i = 0; i < n; i++) {
      var r = document.createElementNS('http://www.w3.org/2000/svg', 'rect'), w = 10 + Math.random() * 10, x = x0 + Math.random() * (x1 - x0);
      r.setAttribute('width', w); r.setAttribute('height', w * 0.55); r.setAttribute('fill', cols[i % cols.length]);
      layer.appendChild(r);
      var a = r.animate([{ transform: 'translate(' + x + 'px,-40px) rotate(0deg)' }, { transform: 'translate(' + (x + (Math.random() - 0.5) * 240) + 'px,960px) rotate(' + (360 + Math.random() * 720) + 'deg)' }],
        { duration: 2600 + Math.random() * 2200, delay: Math.random() * 900, easing: 'cubic-bezier(.3,.1,.6,1)', fill: 'both' });
      a.playbackRate = k.debug.rate;
      a.onfinish = (function (r) { return function () { r.remove(); }; })(r);
    }
  }
  function paradeCar() {   // an open touring car facing right, wheels on y = 0, three passengers
    return '<clipPath id="cp-car"><rect x="-300" y="-520" width="640" height="396"/></clipPath>' +
      '<g clip-path="url(#cp-car)">' + A.put('stP', -170, -92, 0.3, A.stultz()) + A.put('goP', 72, -92, 0.3, A.gordon()) + A.put('amP', -50, -84, 0.34, A.amelia()) + '</g>' +
      '<path d="M-250-58V-120C-250-134-236-140-222-140H-90C-80-170-70-176-50-176H20L40-140H250C290-140 316-114 316-70V-58Z" fill="#c8452f"' + o() + '/>' +
      '<path d="M40-140L62-206H78L56-140Z" fill="#bfe3ee"' + o(3.5) + '/><path d="M-250-96H316" stroke="#fff8ea" stroke-width="7"/>' +
      '<rect x="-150" y="-132" width="170" height="34" rx="6" fill="#fff8ea"' + o(3.5) + '/><text x="-65" y="-107" text-anchor="middle" font-size="24" font-weight="900" fill="#c8452f">HOORAY!</text>' +
      '<path d="M-196-60C-196-112-76-112-76-60Z" fill="#a8361f"' + o(4) + '/><path d="M110-60C110-112 260-112 260-60Z" fill="#a8361f"' + o(4) + '/>' +
      '<circle cx="306" cy="-100" r="14" fill="#ffd66b"' + o(3.5) + '/>' + P.wheel(-135, 46) + P.wheel(185, 46);
  }
  function paradeArt() {
    var left = '', right = '', i;
    for (i = 0; i < 7; i++) { left += A.put('cl' + i, 50 + i * 44, 704, 0.5, A.grownup(i * 3 + 1)); right += A.put('cr' + i, 1270 + i * 44, 704, 0.5, A.grownup(i * 3 + 2)); }
    var bunting = '', cols = ['#e4573d', '#fff', '#5b7bd5'], seg, j;   // four swags; each flag hangs from the curve itself
    for (seg = 0; seg < 4; seg++) {
      var x0 = seg * 400, x1 = x0 + 400, y0 = 250, cx = x0 + 200, cy = y0 + 150;
      bunting += '<path d="M' + x0 + ' ' + y0 + 'Q' + cx + ' ' + cy + ' ' + x1 + ' ' + y0 + '" fill="none" stroke="' + INK + '" stroke-width="3"/>';
      for (j = 0; j < 6; j++) {
        var t = (j + 0.5) / 6, px = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cx + t * t * x1, py = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * cy + t * t * y0;
        var ang = Math.atan2(2 * (1 - t) * (cy - y0) + 2 * t * (y0 - cy), 2 * (1 - t) * (cx - x0) + 2 * t * (x1 - cx)) * 180 / Math.PI;
        bunting += '<path transform="translate(' + px.toFixed(1) + ',' + py.toFixed(1) + ') rotate(' + ang.toFixed(1) + ')" d="M-17 0H17L0 40Z" fill="' + cols[(seg * 6 + j) % 3] + '"' + o(3) + '/>';
      }
    }
    return P.sky('g-day') + P.cloud(130, 0.9, '') +
      P.building(40, 220, 190, '#c9a98c', { shop: '#e4573d' }) + P.building(290, 260, 110, '#b57b5c') + P.building(590, 200, 240, '#9aa7b5', { shop: '#2f8f8a' }) +
      P.building(830, 280, 140, '#c7b299') + P.building(1140, 240, 210, '#a88f7a', { shop: '#e4573d' }) + P.building(1410, 220, 170, '#8ea0a8') +
      '<rect x="0" y="664" width="1600" height="236" fill="#6d6f7a"/><rect x="0" y="664" width="1600" height="44" fill="#cfc4b4"/><path d="M0 664H1600" stroke="' + INK + '" stroke-width="5"/>' +
      '<path d="M0 800H1600" stroke="#fff8ea" stroke-width="7" stroke-dasharray="70 60" opacity=".7"/>' + bunting +
      '<g id="crowdL"><rect x="30" y="540" width="340" height="180" fill="#000" opacity="0"/>' + left + '</g><g id="crowdR"><rect x="1250" y="540" width="340" height="180" fill="#000" opacity="0"/>' + right + '</g>' +
      '<g transform="translate(800,716) scale(.85)"><g id="car">' + paradeCar() + '</g></g>' +
      '<g id="confetti" pointer-events="none"></g>';
  }
  var parade = { id: 'parade', run: async function (k) {
    await k.scene(paradeArt());
    place(k, '#car', { x: -1200 });
    function cheerCrowd() {
      fx(k, 'crowd_cheer');
      for (var i = 0; i < 7; i++) (function (i) { k.wait(i * 80).then(function () { hop(k, '#cl' + i, 26, 420); hop(k, '#cr' + i, 26, 420); }); })(i);
    }
    var drive = mv(k, '#car', { x: 0 }, 3800, 'ease-out');
    await k.wait(1100);   // the rings must not appear while the picture is still fading in
    await k.ask({ targets: ['#crowdL', '#crowdR'], any: true, prompt: 'p1', nudge: 'nudge',
      onHit: function () { confetti(k, 90, 0, 1600); cheerCrowd(); arm(k, '#amP', 'l', 150, 300); arm(k, '#amP', 'r', -150, 300); } });
    await drive;
    await k.say('p2', { cues: [
      ['cheered', function () { cheerCrowd(); confetti(k, 50, 300, 1300); }],
      ['flying', function () { arm(k, '#amP', 'l', 0, 500); arm(k, '#amP', 'r', 0, 500); brows(k, '#amP', 4, -8); look(k, '#amP', 4, 2); }]] });
    await k.say('p3', { actor: '#amP' });
    await k.wait(300);
  } };

  /* ------------------------------------------------------------ 6. the proposal, the letter and the cage */
  /* A letter held in a hand (goes in an actor's leftHand/rightHand). The wrapper sits at the paper's centre so it can be
   * counter-rotated to stay upright while the arm swings. Starts hidden. */
  function letterHand(id) {
    return '<g transform="translate(0,168)"><g id="' + id + '" pointer-events="none" style="opacity:0"><rect x="-36" y="-26" width="72" height="52" rx="4" fill="#fbf5ea"' + o(4) + '/>' +
      '<path d="M-24-10h48M-24 2h48M-24 14h30" stroke="#9a9db0" stroke-width="5" stroke-linecap="round"/></g></g>';
  }
  function cageArt() {
    return P.room('#e9d3a8', '#8a5a3a', '#9a6a44', 716) +
      '<g transform="translate(1280,300)"><rect x="-130" y="-120" width="260" height="230" rx="10" fill="#bfe3ee"' + o(6) + '/><path d="M0-120V110M-130-4H130" stroke="' + INK + '" stroke-width="6"/>' +
      '<path d="M-150-130C-120-60-130 40-150 120M150-130C120-60 130 40 150 120" fill="none" stroke="#c8452f" stroke-width="22" stroke-linecap="round"/></g>' +
      '<g transform="translate(1100,716)"><ellipse cx="0" cy="-4" rx="70" ry="12" fill="#6b4228"/><rect x="-10" y="-160" width="20" height="156" fill="#8a5a36"' + o(4) + '/><ellipse cx="0" cy="-170" rx="110" ry="22" fill="#b07a4a"' + o(4.5) + '/></g>' +
      A.put('cny', 1100, 560, 0.8, A.canaryBird(), true) +
      '<g transform="translate(1100,548)">' + P.birdcage('cage') + '</g>' +
      A.put('putnam', 430, 716, 0.72, A.putnam({ rightHand: letterHand('lhP') })) + A.put('amC', 740, 716, 0.72, A.amelia({ noHat: true, leftHand: letterHand('lhA') })) +
      '<g id="ringB" pointer-events="none" style="opacity:0"><circle cx="470" cy="270" r="14" fill="#fff"' + o(4) + '/><circle cx="500" cy="228" r="20" fill="#fff"' + o(4) + '/>' +
      '<ellipse cx="560" cy="150" rx="100" ry="76" fill="#fff"' + o(5) + '/><circle cx="560" cy="170" r="30" fill="none" stroke="#e2b93b" stroke-width="12"/><path d="M544 134L560 110 576 134 560 150Z" fill="#bfe3ee"' + o(3.5) + '/></g>';
  }
  var cage = { id: 'cage', run: async function (k) {
    await k.scene(cageArt());
    place(k, '#putnam', { x: -900 });
    var amHead = part(k, '#amC', '.head');
    await k.wait(400);
    await k.say('p4', { cues: [
      ['putnam', function () { walk(k, '#putnam', { x: 0 }, 2300); }],
      ['marry', function () { k.sfx('sparkle'); mv(k, '#ringB', { o: 1 }, 500, OVER); }],
      ['no', function () { k.to(amHead, { r: -12 }, 160).then(function () { return k.to(amHead, { r: 12 }, 220); }).then(function () { return k.to(amHead, { r: 0 }, 160); }); mv(k, '#ringB', { o: 0, y: 40 }, 500); }],
      ['again', function () { mv(k, '#ringB', { o: 1, y: 0 }, 500, OVER); hop(k, '#putnam', 18, 360); }],
      ['publishers', function () { arm(k, '#putnam', 'r', -70, 400); mv(k, '#ringB', { o: 0 }, 600); }]] });
    arm(k, '#putnam', 'r', 0, 400);
    var flight = null;
    await k.ask({ targets: ['#cage'], prompt: 'p5', nudge: 'nudge',
      promptOpts: { cues: [
        ['yes', function () { k.sfx('sparkle'); arm(k, '#amC', 'r', -150, 400); hop(k, '#amC', 26, 400); }],
        ['handed', function () {   // she holds the letter out to him, kept upright by turning it against the arm
          k.to('#lhA', { o: 1, r: -80 }, 500); arm(k, '#amC', 'l', 80, 500); arm(k, '#amC', 'r', 0, 400);
        }],
        ['letter', function () {   // he reaches, takes it from her hand, and brings it in to read
          arm(k, '#putnam', 'r', -80, 500);
          k.wait(650).then(function () {
            k.set('#lhP', { r: 80 }); k.to('#lhA', { o: 0 }, 120); k.to('#lhP', { o: 1 }, 120);
            arm(k, '#amC', 'l', 0, 600);
            arm(k, '#putnam', 'r', -55, 800); k.to('#lhP', { r: 55 }, 800);
            brows(k, '#putnam', -6);
          });
        }]] },
      onHit: function () {
        fx(k, 'canary_tweet');
        k.to('#cageDoor', { r: -85 }, 500);
        var bw = k.el('#cny').parentNode; bw.parentNode.appendChild(bw);   // bring the bird in front of the bars
        flight = (async function () {
          await mv(k, '#cny', { x: 60, y: -110 }, 500, 'ease-out');
          await mv(k, '#cny', { x: 640, y: -380 }, 2200, 'ease-in');
        })();
      },
      onTap: async function () {
        await k.say('p6', { cues: [['flew', function () { k.sfx('sparkle'); look(k, '#amC', 6, -4); look(k, '#putnam', 6, -4); }]] });
      } });
    await flight;
    await k.wait(300);
  } };

  /* ------------------------------------------------------------ 7. Ireland, 1932 */
  function stoneWall(y, x0, x1) {
    var s = '<rect x="' + x0 + '" y="' + y + '" width="' + (x1 - x0) + '" height="44" fill="#8a8f94"/>', row, x;
    for (row = 0; row < 2; row++) for (x = x0 - 20 * row; x < x1; x += 46) s += '<rect x="' + (x + 2) + '" y="' + (y + row * 22 + 2) + '" width="42" height="18" rx="7" fill="' + (((x / 46 + row) | 0) % 2 ? '#a9aeb2' : '#979ca0') + '"' + o(2.5) + '/>';
    return s + '<path d="M' + x0 + ' ' + y + 'H' + x1 + '" stroke="' + INK + '" stroke-width="4"/>';
  }
  function cottage() {   // a little white Irish cottage with a dark thatch, about 260 wide
    return '<rect x="0" y="-110" width="240" height="110" fill="#fbf5ea"' + o(4.5) + '/><path d="M-20-104C0-160 40-180 120-182C200-180 240-160 260-104Z" fill="#6b5a3f"' + o(4.5) + '/>' +
      '<rect x="96" y="-72" width="48" height="72" rx="5" fill="#2f6b8f"' + o(4) + '/><rect x="26" y="-84" width="44" height="40" rx="4" fill="#bfe3ee"' + o(3.5) + '/><rect x="170" y="-84" width="44" height="40" rx="4" fill="#bfe3ee"' + o(3.5) + '/>' +
      '<rect x="196" y="-190" width="30" height="50" fill="#a8694c"' + o(4) + '/>';
  }
  function soloArt() {
    var vega = '<clipPath id="cp-vega"><rect x="18" y="-176" width="104" height="36"/></clipPath>' + P.planeVega() +
      '<g clip-path="url(#cp-vega)">' + A.put('amV', 70, -70, 0.17, A.amelia(), true) + '</g>' +
      '<g id="leak" pointer-events="none" style="opacity:0" fill="#f2b632"' + o(2.5) + '><path class="drip" d="M40-60q-9 14 0 21q9-7 0-21z"/><path class="drip d2" d="M70-56q-9 14 0 21q9-7 0-21z"/><path class="drip" style="animation-delay:-.4s" d="M100-60q-9 14 0 21q9-7 0-21z"/></g>';
    return P.sky('g-day') + P.cloud(120, 1, '') + P.cloud(210, 0.7, 'd2') + P.cloud(70, 0.8, 'd3') +
      '<path d="M0 560Q300 440 700 520T1200 480T1600 520V900H0Z" fill="#8fc17a"/>' +
      '<g transform="translate(160,540) scale(.6)">' + cottage() + '</g>' +
      '<path d="M0 600Q400 540 900 590T1600 570V900H0Z" fill="#7fb06a"/>' +
      A.put('deer', 1180, 612, 0.5, A.deer('doe')) + stoneWall(596, 0, 1600) +
      '<path d="M0 660Q500 630 1000 656T1600 640V900H0Z" fill="#6fa25b"/>' +
      A.put('cw1', 190, 706, 0.55, A.cow()) + A.put('cw2', 1300, 700, 0.5, A.cow(), true) + A.put('cw3', 1490, 716, 0.6, A.cow()) +
      P.grass(480, 730, 1.1) + P.grass(1020, 740, 1) + P.flower(360, 745, '#fff') + P.flower(1300, 735, '#ffd23c') +
      '<g transform="translate(600,716) scale(.74)"><g id="vega">' + vega + '</g></g>' +
      A.put('amS', 880, 716, 0.7, A.amelia()) + A.put('farm', 1070, 716, 0.7, A.farmhand());
  }
  var solo = { id: 'solo', run: async function (k) {
    await k.scene(soloArt());
    place(k, '#vega', { x: -1500, y: -360, r: 6 }); place(k, '#amS', { o: 0 }); place(k, '#farm', { x: 1000 });
    ['#cw1', '#cw2', '#cw3'].forEach(function (c) { k.cls(c, 'swish', true); k.toy(c, function (e) { fx(k, 'cow_moo'); return hop(k, e, 14, 520); }); });
    k.toy('#deer', function (e) { return hop(k, e, 24, 480); });
    var pr = part(k, '#vega', '.prop'), land = null, glide = Promise.resolve();   // every move of the plane is chained onto `glide`
    await k.wait(300);
    await k.say('s1', { cues: [
      ['later', function () { k.cls(pr, 'spin', true); fx(k, 'plane_start'); glide = mv(k, '#vega', { x: -520, y: -330, r: 3 }, 4200, 'linear'); }],
      ['alone', function () { hop(k, '#cw1', 10, 300); }]] });
    await k.say('s2', { cues: [
      ['leak', function () { k.to('#leak', { o: 1 }, 300); k.sfx('uhoh'); glide = glide.then(function () { return mv(k, '#vega', { x: -240, y: -250, r: -3 }, 2000, 'linear'); }); }],
      ['down', function () {
        land = glide.then(function () { return mv(k, '#vega', { x: 0, y: 0, r: 0 }, 2000, 'ease-out'); })
          .then(function () { fx(k, 'thud'); k.cls(pr, 'spin', false); k.to('#leak', { o: 0 }, 400); });
      }]] });
    await land;
    k.to('#amV', { o: 0 }, 300); k.to('#amS', { o: 1 }, 400);
    await k.say('s3', { cues: [['ran', function () { walk(k, '#farm', { x: 0 }, 1800); }]] });
    arm(k, '#farm', 'r', -40, 400);
    await k.say('s4', { actor: '#farm', cues: [['far', function () { brows(k, '#farm', -6); }]] });
    await k.say('s5', { actor: '#amS' });
    await k.say('s6', { cues: [['chewing', function () { fx(k, 'cow_moo'); hop(k, '#cw3', 12, 400); }]] });
    await k.wait(400);
  } };

  /* ------------------------------------------------------------ 8. the last flight, 1937 */
  function cutter() {   // the Coast Guard ship Itasca, about 330 wide, waterline y = 0, black smoke from the funnel
    return '<path d="M-160-34H170L140 0H-136Z" fill="#fff8ea"' + o() + '/><path d="M-150-16H150" stroke="#2f3f5f" stroke-width="8"/>' +
      '<rect x="-70" y="-90" width="120" height="58" rx="5" fill="#fff8ea"' + o(4) + '/><rect x="-52" y="-76" width="28" height="22" rx="3" fill="#bfe3ee"' + o(3) + '/><rect x="-10" y="-76" width="28" height="22" rx="3" fill="#bfe3ee"' + o(3) + '/>' +
      '<rect x="26" y="-146" width="40" height="60" fill="#2b2a33"' + o(4) + '/><rect x="26" y="-124" width="40" height="12" fill="#c8452f"/>' +
      '<path d="M-110-34V-120M-110-120L-40-92" stroke="' + INK + '" stroke-width="6" stroke-linecap="round"/>' +
      '<g transform="translate(46,-150)"><g class="note" fill="#3a3a42" opacity=".9"><ellipse rx="22" ry="16"/></g><g class="note n2" fill="#4a4a52"><ellipse cx="6" rx="26" ry="18"/></g><g class="note n3" fill="#3a3a42"><ellipse cx="-4" rx="20" ry="14"/></g></g>';
  }
  function turtle() {   // a sea turtle swimming left, about 200 wide, waterline y = 0
    return '<path d="M30-6L74-34 96-12 62 4Z" fill="#7fb06a"' + o(3.5) + '/><path d="M-70-4L-100-30-78-44-46-12Z" fill="#7fb06a"' + o(3.5) + '/>' +
      '<path d="M-84 0C-84-76 80-76 84 0Z" fill="#5a8f5a"' + o() + '/><path d="M-44-46l30 4 30-6 24 22M-30-12l-8-30M0-8V-42M34-14l8-26" fill="none" stroke="#3f6f3f" stroke-width="4" stroke-linecap="round"/>' +
      '<g class="head"><circle cx="-104" cy="-34" r="24" fill="#7fb06a"' + o(4) + '/><circle cx="-112" cy="-40" r="5" fill="' + INK + '"/><path d="M-120-26q8 6 16 0" fill="none"' + o(3) + '/></g>';
  }
  function bigwave() {   // a big curling wave, about 240 wide, waterline y = 0
    return '<path d="M-120 0C-110-50-60-86 0-80C50-76 90-50 100-10C70-30 40-26 20-8C0-34-40-30-60-8C-80-2-100-4-120 0Z" fill="#7cc7e0"' + o() + '/>' +
      '<path d="M-40-70C-14-84 30-84 62-54C34-60 8-52-4-40C-12-56-26-64-40-70Z" fill="#fff"' + o(3.5) + '/><path d="M-104-16q18-8 32 2M20-30q14-10 30-4" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>';
  }
  function gauge() {   // a fuel gauge, 160 wide, centre of the dial at (0,0). #needle swings from F to E.
    return '<path d="M-80 0A80 80 0 0 1 80 0Z" fill="#fff8ea"' + o(5) + '/><path d="M-68 0A68 68 0 0 1-44-52" fill="none" stroke="#c8352b" stroke-width="12" stroke-linecap="round"/>' +
      '<text x="-56" y="-14" text-anchor="middle" font-size="22" font-weight="900" fill="#c8352b">E</text><text x="56" y="-14" text-anchor="middle" font-size="22" font-weight="900" fill="' + INK + '">F</text>' +
      '<g id="needle"><path d="M0 0L0-62" stroke="' + INK + '" stroke-width="6" stroke-linecap="round"/></g><circle r="9" fill="' + INK + '"/>';
  }
  function lastArt() {
    return P.sky('g-day') + P.sun(1420, 150, 52) + P.cloud(120, 0.9, '') + P.cloud(230, 0.7, 'd2') +
      '<rect x="0" y="470" width="1600" height="430" fill="url(#g-water)"/>' + P.wavesWide(510, 650, 4) + P.wavesWide(690, 860, 4) +
      '<g id="islandG" transform="translate(1390,480)"><g id="island"><ellipse cx="0" cy="0" rx="62" ry="10" fill="#e9d9a8"' + o(3.5) + '/></g>' + P.palm(-14, 2, 0.22, 10) + P.palm(18, 2, 0.18, -12) + '</g>' +
      '<g transform="translate(1390,430)"><g id="islandLabel" pointer-events="none" style="opacity:0">' + label(0, 0, 36, 'Howland Island') + '<path d="M-10 20l10 14 10-14z" fill="' + INK + '"/></g></g>' +
      '<g transform="translate(1200,505) scale(.42)"><g id="ship" style="opacity:0">' + cutter() + '</g></g>' +
      '<g transform="translate(700,640) scale(.9)"><g id="sign" style="opacity:0"><path d="M0 0V-190" stroke="#8a5a36" stroke-width="12" stroke-linecap="round"/>' +
      '<g transform="translate(0,-176)"><path d="M-80-24H70L100 0 70 24H-80Z" fill="#fff8ea"' + o(4) + '/><text x="-6" y="10" text-anchor="middle" font-size="30" font-weight="900" fill="' + INK + '">?</text></g>' +
      '<g transform="translate(0,-130)"><path d="M80-24H-70L-100 0-70 24H80Z" fill="#fff8ea"' + o(4) + '/><text x="6" y="10" text-anchor="middle" font-size="30" font-weight="900" fill="' + INK + '">?</text></g></g></g>' +
      '<g transform="translate(450,640)"><g id="turtle" style="opacity:0">' + turtle() + '</g></g>' +
      '<g transform="translate(930,610) scale(.5)"><g id="whaleS" style="opacity:0"><rect x="-200" y="-150" width="420" height="160" fill="#000" opacity="0"/>' + P.whale() + '</g></g>' +
      '<g transform="translate(1240,650)"><g id="bigwave" style="opacity:0">' + bigwave() + '</g></g>' +
      '<g id="radio" pointer-events="none" style="opacity:0" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"><g class="shimmer"><path d="M760 360q28 28 0 56M786 340q48 48 0 96M812 320q68 68 0 136"/></g><g class="shimmer" style="animation-delay:-1.2s" transform="translate(1100,0)"><path d="M0 560q-28-28 0-56M-26 580q-48-48 0-96"/></g></g>' +
      '<rect id="gloom" x="0" y="0" width="1600" height="900" fill="#7c8a96" style="opacity:0" pointer-events="none"/>' +
      '<g transform="translate(1180,420) scale(1.2)"><g id="fogI" style="opacity:0">' + P.fogBank() + '</g></g>' +
      '<g transform="translate(900,310) scale(.62)"><g id="el"><g class="fly-wobble">' + P.planeElectra() + '</g></g></g>' +
      '<g transform="translate(880,150)"><g id="prog" pointer-events="none" style="opacity:0"><rect x="-420" y="-24" width="840" height="48" rx="24" fill="#fff8ea"' + o(5) + '/>' +
      '<g transform="translate(-420,0)"><g id="fill"><rect x="0" y="-24" width="639" height="48" rx="24" fill="#2f8f8a"' + o(5) + '/></g></g>' +
      '<text x="-360" y="10" font-size="30" font-weight="900" fill="#fff8ea">22,000 miles</text><text x="314" y="10" text-anchor="middle" font-size="30" font-weight="900" fill="' + INK + '">7,000 to go</text></g></g>' +
      '<g id="cock" pointer-events="none" style="opacity:0"><clipPath id="cp-cock"><rect x="30" y="30" width="380" height="250" rx="26"/></clipPath>' +
      '<g clip-path="url(#cp-cock)"><rect x="30" y="30" width="380" height="250" fill="#bfe3ee"/><path d="M30 120Q220 90 410 130V280H30Z" fill="#7cc7e0"/>' +
      A.put('amL', 150, 330, 0.44, A.amelia()) + A.put('noL', 300, 330, 0.44, A.noonan()) +
      '<rect x="30" y="222" width="380" height="58" fill="#4a4954"/><circle cx="90" cy="252" r="16" fill="#e8e0cc"' + o(3) + '/><circle cx="150" cy="252" r="16" fill="#e8e0cc"' + o(3) + '/><circle cx="210" cy="252" r="16" fill="#e8e0cc"' + o(3) + '/><circle cx="270" cy="252" r="16" fill="#e8e0cc"' + o(3) + '/></g>' +
      '<rect x="30" y="30" width="380" height="250" rx="26" fill="none"' + o(7) + '/></g>' +
      '<g transform="translate(1000,380)"><g id="gaugeG" pointer-events="none" style="opacity:0">' + gauge() + '</g></g>';
  }
  var last = { id: 'last', run: async function (k) {
    await k.scene(lastArt());
    place(k, '#el', { x: -1500 }); place(k, '#fill', { sx: 0.001 }); k.set('#needle', { r: 62 });
    k.toy('#ship', function () { fx(k, 'ship_horn'); return wiggle(k, '#ship', 2); });
    k.toy('#sign', function (e) { return wiggle(k, e, 8); });
    var prs = function () { return parts(k, '#el', '.prop'); };
    await k.wait(300);
    prs().forEach(function (p) { k.cls(p, 'spin', true); }); fx(k, 'plane_start');
    mv(k, '#el', { x: 0 }, 5600, 'ease-out');   // the plane is already flying before anyone is shown inside it
    await k.say('o1', { cues: [
      ['navigator', function () { mv(k, '#cock', { o: 1 }, 700); }]] });
    await k.say('o2', { cues: [
      ['flown', function () { k.sfx('pop'); mv(k, '#prog', { o: 1 }, 400); mv(k, '#fill', { sx: 1 }, 1800, 'ease-out'); }],
      ['seven', function () { k.sfx('tick'); wiggle(k, '#prog', 2); }]] });
    await k.say('o3', { cues: [
      ['howland', function () { mv(k, '#prog', { o: 0 }, 500); mv(k, '#islandLabel', { o: 1 }, 500, OVER); k.sfx('pop'); }],
      ['biggest', function () { k.to('#islandLabel', { o: 0 }, 600); }],
      ['nobody', function () { k.sfx('boing'); mv(k, '#sign', { o: 1 }, 500, OVER); }],
      ['directions', function () { wiggle(k, '#sign', 9); brows(k, '#amL', -6, 6); }]] });
    k.to('#sign', { o: 0 }, 700);
    await k.say('o4', { cues: [
      ['ship', function () { fx(k, 'ship_horn'); mv(k, '#ship', { o: 1 }, 700); }],
      ['hear', function () { k.to('#radio', { o: 1 }, 600); }]] });
    await k.say('o5', { actor: '#amL', cues: [
      ['cannot', function () { fx(k, 'radio_static'); k.to('#fogI', { o: 0.97 }, 1600); k.to('#gloom', { o: 0.22 }, 2200); k.to('#radio', { o: 0 }, 600); }],
      ['gas', function () { k.sfx('uhoh'); mv(k, '#gaugeG', { o: 1 }, 400, OVER); k.to('#needle', { r: -78 }, 1600, 'ease-in'); }]] });
    k.to('#gaugeG', { o: 0 }, 900);
    /* the search: three things that are not the island */
    ['#turtle', '#whaleS', '#bigwave'].forEach(function (h) { k.to(h, { o: 1 }, 700); });
    var LINES = { turtle: 'o7a', whaleS: 'o7b', bigwave: 'o7c' };
    await k.ask({ targets: ['#turtle', '#whaleS', '#bigwave'], prompt: 'o6', nudge: 'nudge',
      onHit: function (e) {
        if (e.id === 'turtle') { fx(k, 'splash'); hop(k, e, 40, 600); }
        else if (e.id === 'whaleS') { fx(k, 'splash_big'); hop(k, e, 50, 700); }
        else { fx(k, 'splash'); wiggle(k, e, 6); }
      },
      onTap: function (e) { return k.say(LINES[e.id]); } });
    await k.say('o8', { cues: [
      ['never', function () { prs().forEach(function (p) { k.cls(p, 'spin', true); }); mv(k, '#el', { x: 1500, y: -60, s: 0.5, o: 0 }, 7000, 'ease-in'); k.to('#cock', { o: 0 }, 1500); }],
      ['small', function () { k.to('#gloom', { o: 0.3 }, 2000); }]] });
    await k.say('o9');
    await k.wait(500);
  } };

  /* ------------------------------------------------------------ 9. sunset: Icarus, the note, and the paper planes */
  function icarus() {   // a boy in a tunic with feather wings. Each wing pivots at its own shoulder.
    function wing(side) {
      var f = '';
      for (var i = 0; i < 6; i++) f += '<path d="M0 0C' + (side * 20) + '-14 ' + (side * (60 + i * 16)) + '-' + (30 + i * 14) + ' ' + (side * (100 + i * 22)) + '-' + (20 + i * 22) + 'C' + (side * (70 + i * 14)) + '-' + (4 + i * 8) + ' ' + (side * 30) + ' 12 0 14Z" fill="' + (i % 2 ? '#e9dcc0' : '#fbf5ea') + '"' + o(3) + '/>';
      return '<g transform="translate(' + (side * 28) + ',-108)"><g class="' + (side < 0 ? 'wing-l' : 'wing-r') + '">' + f + '</g></g>';
    }
    return wing(-1) + wing(1) + ART.kid(6, { shirt: '#d9c9a8' }).replace('class="kid"', 'class="kid smile"');
  }
  function sunsetArt() {
    var kids = '', cols = ['#e4573d', '#ffd23c', '#2f8f8a', '#d8669a'], i;
    for (i = 0; i < 4; i++) kids += A.put('gK' + (i + 1), 250 + i * 150, 716, 1.0, A.kid(i * 2 + 1).replace('class="kid"', 'class="kid smile"'));
    var planes = '';
    for (i = 0; i < 4; i++) planes += '<g transform="translate(' + (250 + i * 150 + 34) + ',560)"><g id="pp' + (i + 1) + '" style="opacity:0"><g transform="scale(.8) rotate(-24)">' + P.paperPlane(cols[i]) + '</g></g></g>';
    var feathers = '';
    for (i = 1; i <= 6; i++) feathers += '<g transform="translate(300,300)"><g id="fth' + i + '" pointer-events="none" style="opacity:0"><path d="M0 0C10-8 30-8 40 0C30 8 10 8 0 0Z" fill="#fbf5ea"' + o(3) + '/></g></g>';
    return P.sky('g-set') + P.sun(1000, 540, 90, '#ffe27a') + P.cloud(130, 1, '') + P.cloud(230, 0.7, 'd2') +
      '<rect x="0" y="560" width="1600" height="340" fill="url(#g-water-set)"/>' + P.wavesWide(590, 700, 3, '#ffd9b0') +
      P.gull('gl1', 1330, 330, 0.7) +
      '<path d="M0 760Q200 640 520 660T900 706T1600 704V900H0Z" fill="#6fa25b"/>' +
      A.put('deer', 1180, 726, 0.7, A.deer('doe')) +
      '<g transform="translate(300,300)"><g id="ica" pointer-events="none" style="opacity:0"><g class="fly-wobble">' + A.put('icaBoy', 0, 0, 0.62, icarus()) + '</g></g></g>' + feathers +
      '<g transform="translate(460,330) scale(.42)"><g id="elS" pointer-events="none" style="opacity:0">' + P.planeElectra() + '</g></g>' +
      '<g transform="translate(800,300)"><g id="note" pointer-events="none" style="opacity:0"><g transform="rotate(-4)"><rect x="-150" y="-86" width="300" height="172" rx="8" fill="#fbf5ea"' + o(5) + '/>' +
      '<path d="M-110-34h220M-110-2h220M-110 30h140" stroke="#5c6b78" stroke-width="7" stroke-linecap="round" opacity=".6"/></g></g></g>' +
      kids + planes +
      '<g transform="translate(560,330)"><g id="gaugeG" pointer-events="none" style="opacity:0">' + gauge() + '</g></g>';
  }
  var sunset = { id: 'sunset', run: async function (k) {
    await k.scene(sunsetArt());
    for (var g0 = 1; g0 <= 4; g0++) place(k, '#gK' + g0, { o: 0, y: 40 });   // the girls are not here until the note is
    k.set('#needle', { r: 62 });
    k.toy('#deer', function (e) { return hop(k, e, 24, 480); });
    k.toy('#gl1', function (e) { return hop(k, e, 50, 600); });
    function girlsIn() {   // they arrive with the note, one after another
      for (var g = 1; g <= 4; g++) (function (g) {
        k.wait(g * 260).then(function () {
          k.sfx('pop'); mv(k, '#gK' + g, { o: 1, y: 0 }, 480, OVER); k.to('#pp' + g, { o: 1 }, 480);
          k.toy('#gK' + g, function (e) { return hop(k, e, 28, 420); });
        });
      })(g);
    }
    await k.wait(500);
    /* Icarus: the old story */
    await k.say('i1', { cues: [
      ['boy', function () { k.to('#ica', { o: 1 }, 700); }],
      ['feathers', function () { mv(k, '#ica', { x: 260, y: -170 }, 2000, 'ease-in-out'); }],
      ['melted', function () {
        fx(k, 'uhoh');
        for (var i = 1; i <= 6; i++) (function (i) { k.set('#fth' + i, { x: 260, y: -170, o: 1 }); k.wait(i * 120).then(function () { mv(k, '#fth' + i, { x: 260 + (i - 3.5) * 70, y: 380 + i * 20, r: i * 120, o: 0 }, 2600, 'ease-in'); }); })(i);
        mv(k, '#ica', { x: 330, y: 400, o: 0 }, 2200, 'ease-in').then(function () { fx(k, 'splash'); });
      }]] });
    /* Amelia flew a little too far */
    await k.say('i2', { cues: [
      ['amelia', function () { k.to('#elS', { o: 1 }, 600); parts(k, '#elS', '.prop').forEach(function (p) { k.cls(p, 'spin', true); }); }],
      ['far', function () { mv(k, '#elS', { x: 520, y: 70, s: 0.4, o: 0 }, 5200, 'ease-in'); }]] });
    /* the note, and with it the girls it inspired */
    await k.say('i3', { cues: [['note', function () { k.sfx('pop'); mv(k, '#note', { o: 1, y: -20 }, 700, OVER); girlsIn(); }]] });
    await k.say('i4');
    k.to('#note', { o: 0, y: -80 }, 900);
    var launched = 0;
    await k.ask({ targets: ['#pp1', '#pp2', '#pp3', '#pp4'], prompt: 'i5', nudge: 'nudge',
      onHit: function (e) {
        launched++; fx(k, 'whoosh');
        var n = e.id.slice(2);
        arm(k, '#gK' + n, 'r', -150, 250);
        mv(k, e, { x: 380 + launched * 90, y: -330 - launched * 20, r: -18, o: 0 }, 3600, 'ease-in');
        wiggle(k, '#gK' + n, 4);
      } });
    await k.say('i6', { cues: [
      ['gas', function () { k.sfx('pop'); mv(k, '#gaugeG', { o: 1 }, 400, OVER); k.to('#needle', { r: -70 }, 1800, 'ease-in-out'); }]] });
    k.to('#gaugeG', { o: 0 }, 900);
    await k.wait(300);
  } };

  /* ------------------------------------------------------------ the end card (more scenes go before it) */
  var end = { id: 'end', run: async function (k) {
    await k.scene(P.sky('g-set') + P.sun(1380, 520, 90, '#ffe27a') + '<rect x="0" y="600" width="1600" height="300" fill="url(#g-water-set)"/>' + P.wavesWide(640, 860, 5, '#ffd9b0') +
      '<g transform="translate(960,610) scale(.5)"><g class="fly-wobble">' + P.planeCanary() + '</g></g>' +
      '<g id="endcard" style="opacity:0">' + label(800, 230, 170, 'The End') + '</g>' +
      P.endButtons(360));
    k.music('outro', { fadeIn: 2000 });
    await k.to('#endcard', { o: 1 }, 900);
    await k.say('z1');
    ['#againBtn', '#homeBtn', '#grownBtn'].forEach(function (b) { k.set(b, { s: 0.4 }); k.to(b, { s: 1, o: 1 }, 400, OVER); });
    k.el('#againBtn').addEventListener('pointerdown', function () { k.sfx('ding'); k.restart(); });
    k.el('#homeBtn').addEventListener('pointerdown', function () { k.sfx('pop'); k.home(); });
    k.el('#grownBtn').addEventListener('pointerdown', function () { k.sfx('pop'); k.notes(); });
    document.documentElement.dataset.kbDone = '1';   // tells tools/check.mjs the episode finished
  } };

  KB.episode({
    title: 'Amelia Earhart and the Very Big Ocean',
    defs: P.DEFS,
    cast: {
      narrator: { name: '', color: '#5c6b78' },
      amelia: { name: 'Amelia', color: '#2f6b8f' },
      amelia_kid: { name: 'Amelia', color: '#2f6b8f' },
      farmhand: { name: 'Farmhand', color: '#6b7a3a' }
    },
    scenes: [title, home, learn, wait, wales, parade, cage, solo, last, sunset, end],
    notes: window.EP_NOTES || ''
  });
})();
