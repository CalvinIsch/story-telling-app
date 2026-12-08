/* STARTER EPISODE. Copy this whole folder to episodes/NN-short-name/, change "slug" and "title" in
 * script.json, then replace the lines and scenes. It builds and plays as it is. See README.md. */
(function () {
  'use strict';
  var A = ART, P = PROPS, INK = A.INK, o = A.o;
  var OVER = 'cubic-bezier(.3,1.5,.5,1)';   // a little overshoot, for things that pop

  /* ---- helpers (the same ones episode 1 uses) ---- */
  function part(k, actor, sel) { var e = k.el(actor); return e ? e.querySelector(sel) : null; }
  function arm(k, actor, side, r, ms) { return k.to(part(k, actor, '.arm-' + side), { r: r }, ms || 600); }   // side: 'l' or 'r'; negative r swings to screen right
  function walk(k, id, props, ms) { k.cls(id, 'walking', true); return k.to(id, props, ms, 'cubic-bezier(.3,.3,.6,1)').then(function () { k.cls(id, 'walking', false); }); }
  function hop(k, target, h, ms) { return k.to(target, { y: -(h || 30) }, (ms || 360) / 2, 'ease-out').then(function () { return k.to(target, { y: 0 }, (ms || 360) / 2, 'ease-in'); }); }
  function label(x, y, size, text) {
    return '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-size="' + size + '" font-weight="900" fill="' + INK + '" stroke="#fff8ea" stroke-width="' + (size * 0.14) + '" stroke-linejoin="round" paint-order="stroke">' + text + '</text>';
  }
  var GROUND = '<path d="M0 640Q400 600 800 630T1600 610V900H0Z" fill="#8cbf6a"/>';

  /* ---- 1. title card: waits for the first tap, which also switches sound on ---- */
  var title = { id: 'title', run: async function (k) {
    await k.scene(P.sky('g-day') + P.sun(1380, 150, 64) + P.cloud(130, 1.1, '') + GROUND +
      label(800, 240, 130, 'Template Episode') +
      A.put('bob', 260, 800, 0.8, A.bob()) +
      '<g transform="translate(800,560)"><g id="startBtn"><g class="pulse"><circle r="104" fill="#ffd23c"' + o(9) + '/><path d="M-30-52L54 0-30 52Z" fill="' + INK + '"/></g></g></g>' +
      '<g id="starthint">' + label(800, 740, 46, 'Tap to start') + '</g>');
    if (!k.started()) await k.start('#startBtn');
    k.to('#startBtn', { s: 0, o: 0 }, 450); k.to('#starthint', { o: 0 }, 300);
    k.music('intro', { fadeIn: 200 });
    await k.wait(1200);
    await k.say('t1');
  } };

  /* ---- 2. an ordinary scene: enter, speak, ask for a tap ---- */
  var meet = { id: 'meet', run: async function (k) {
    await k.scene(P.sky('g-day') + P.cloud(120, 1, 'd2') + GROUND + P.tree(1380, 660, 1, 'round') +
      A.put('bob', 520, 716, 0.78, A.bob()) +
      A.put('deer', 1120, 716, 0.8, A.deer('doe')));
    k.set('#bob', { x: -760 });          // START POSITIONS GO HERE, straight after k.scene and before any await
    await k.together(walk(k, '#bob', { x: 0 }, 2800), k.say('m1'));
    await k.say('m2', { actor: '#bob', cues: [['hello', function () { arm(k, '#bob', 'r', -150, 400); }]] });
    arm(k, '#bob', 'r', 0, 500);
    await k.ask({ targets: ['#deer'], prompt: 'm3', nudge: 'nudge',
      onHit: function (e) { k.sfx('boing'); hop(k, e, 30); },      // instant: pictures and sounds
      onTap: function () { return k.say('m4'); } });               // in turn: speech
    k.musicStop(2000);
  } };

  /* ---- 3. the end card ---- */
  var end = { id: 'end', run: async function (k) {
    await k.scene(P.sky('g-set') + GROUND + '<g id="endcard" style="opacity:0">' + label(800, 230, 170, 'The End') + '</g>' +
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
    title: 'Template Episode',
    defs: P.DEFS,
    cast: { narrator: { name: '', color: '#5c6b78' }, bob: { name: 'Bob', color: '#c8452f' } },   // caption name tags, from library/cast.json
    scenes: [title, meet, end],
    notes: window.EP_NOTES || ''
  });
})();
