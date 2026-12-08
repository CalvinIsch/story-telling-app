/* Shared scenery, props and motion styles. Everything returns SVG markup for a 1600 x 900 stage.
 * Generic pieces (sky, sun, trees, water, rooms, boats) sit beside episode-specific ones (the map, the court). */
var PROPS = (function () {
  'use strict';
  var INK = ART.INK, o = ART.o;

  /* ------------------------------------------------ shared gradients + motion */
  var DEFS =
    '<linearGradient id="g-day" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fd8ee"/><stop offset="1" stop-color="#e8f7f1"/></linearGradient>' +
    '<linearGradient id="g-hot" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffbe5c"/><stop offset="1" stop-color="#fff0c9"/></linearGradient>' +
    '<linearGradient id="g-eve" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b9a8de"/><stop offset=".55" stop-color="#ffcfae"/><stop offset="1" stop-color="#ffe9c9"/></linearGradient>' +
    '<linearGradient id="g-set" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4f7fae"/><stop offset=".5" stop-color="#ff9f6e"/><stop offset="1" stop-color="#ffd98a"/></linearGradient>' +
    '<linearGradient id="g-night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#27365c"/><stop offset="1" stop-color="#52609a"/></linearGradient>' +
    '<linearGradient id="g-water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#63bcd4"/><stop offset="1" stop-color="#2f86a6"/></linearGradient>' +
    '<linearGradient id="g-water-set" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7a877"/><stop offset=".35" stop-color="#7c93b8"/><stop offset="1" stop-color="#2f5f8a"/></linearGradient>';

  var CSS =
    '.spin-slow{animation:ep-spin 80s linear infinite;transform-box:fill-box;transform-origin:center}' +
    '@keyframes ep-spin{to{transform:rotate(360deg)}}' +
    '.drift{animation:ep-drift 120s linear infinite}.drift.d2{animation-duration:170s;animation-delay:-60s}.drift.d3{animation-duration:140s;animation-delay:-100s}' +
    '@keyframes ep-drift{from{transform:translateX(-360px)}to{transform:translateX(1960px)}}' +
    '.float{animation:ep-float 4.5s ease-in-out infinite}' +
    '@keyframes ep-float{0%,100%{transform:translateY(0) rotate(-1.2deg)}50%{transform:translateY(9px) rotate(1.2deg)}}' +
    '.wave{animation:ep-wave 7s ease-in-out infinite alternate}.wave.w2{animation-duration:9s;animation-direction:alternate-reverse}' +
    '@keyframes ep-wave{from{transform:translateX(-40px)}to{transform:translateX(40px)}}' +
    '.sway{animation:ep-sway 5s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:center bottom}.sway.s2{animation-duration:6.5s;animation-delay:-2s}' +
    '@keyframes ep-sway{from{transform:rotate(-2.2deg)}to{transform:rotate(2.2deg)}}' +
    '.wing-l{animation:ep-flapl 1.1s ease-in-out infinite alternate}.wing-r{animation:ep-flapr 1.1s ease-in-out infinite alternate}' +
    '@keyframes ep-flapl{from{transform:rotate(18deg)}to{transform:rotate(-22deg)}}@keyframes ep-flapr{from{transform:rotate(-18deg)}to{transform:rotate(22deg)}}' +
    '.wag .tail{animation:ep-wag .38s ease-in-out infinite alternate}@keyframes ep-wag{from{transform:rotate(-16deg)}to{transform:rotate(16deg)}}' +
    '.walking .leg-a{animation:ep-step .6s ease-in-out infinite alternate}.walking .leg-b{animation:ep-step .6s ease-in-out infinite alternate-reverse}' +
    '@keyframes ep-step{from{transform:rotate(-10deg)}to{transform:rotate(10deg)}}' +
    '.walking>.bobber{animation:ep-walkbob .6s ease-in-out infinite}@keyframes ep-walkbob{0%,100%{transform:translateY(0)}50%{transform:translateY(-9px)}}' +
    '.trot .hleg-a{animation:ep-hstep .7s ease-in-out infinite alternate}.trot .hleg-b{animation:ep-hstep .7s ease-in-out infinite alternate-reverse}' +
    '@keyframes ep-hstep{from{transform:rotate(-13deg)}to{transform:rotate(13deg)}}' +
    '.trot>.bobber{animation:ep-walkbob .7s ease-in-out infinite}' +
    '.hneck{animation:ep-nod 3.4s ease-in-out infinite;transform-origin:-70px -260px}@keyframes ep-nod{0%,100%{transform:rotate(0)}50%{transform:rotate(-4deg)}}' +
    '.feather{animation:ep-sway 2.6s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:left bottom}' +
    '.kid .grin{display:none}.kid.happy .grin,.kid.smile .grin{display:inline}.kid.happy .frown,.kid.smile .frown{display:none}' +
    '.hop{animation:ep-hop .8s ease-in-out infinite}.hop.h2{animation-delay:-.27s}.hop.h3{animation-delay:-.53s}' +
    '@keyframes ep-hop{0%,100%{transform:translateY(0)}45%{transform:translateY(-26px)}}' +
    '.heat{animation:ep-heat 3.2s ease-in-out infinite alternate}@keyframes ep-heat{from{transform:translateX(-10px);opacity:.25}to{transform:translateX(10px);opacity:.6}}' +
    '.drip{animation:ep-drip 1.8s ease-in infinite}.drip.d2{animation-delay:-.9s}@keyframes ep-drip{0%{transform:translateY(0);opacity:0}20%{opacity:1}100%{transform:translateY(46px);opacity:0}}' +
    '.zzz text{animation:ep-zzz 3s ease-in-out infinite}.zzz text:nth-child(2){animation-delay:-1s}.zzz text:nth-child(3){animation-delay:-2s}' +
    '@keyframes ep-zzz{0%{transform:translate(0,0);opacity:0}25%{opacity:1}100%{transform:translate(26px,-60px);opacity:0}}' +
    '.dance{animation:ep-dance 1.7s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:center bottom}.dance.d2{animation-delay:-.85s}' +
    '@keyframes ep-dance{from{transform:rotate(-9deg) translateX(-7px)}to{transform:rotate(9deg) translateX(7px)}}' +
    '.note{animation:ep-note 5s linear infinite}.note.n2{animation-delay:-1.7s}.note.n3{animation-delay:-3.3s}' +
    '@keyframes ep-note{0%{transform:translate(0,0);opacity:0}15%{opacity:1}100%{transform:translate(40px,-150px);opacity:0}}' +
    '.spray path{stroke-dasharray:16 20;animation:ep-spray .7s linear infinite}@keyframes ep-spray{to{stroke-dashoffset:-36}}' +
    '.twinkle{animation:ep-twinkle 1.1s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:center}' +
    '@keyframes ep-twinkle{from{transform:scale(.6);opacity:.5}to{transform:scale(1.15);opacity:1}}' +
    '.pulse{animation:ep-pulse 1.6s ease-in-out infinite;transform-box:fill-box;transform-origin:center}@keyframes ep-pulse{0%,100%{transform:scale(1)}50%{transform:scale(1.07)}}' +
    '.blah{animation:ep-blah 1.5s steps(1) infinite}.blah.b2{animation-delay:-.5s}.blah.b3{animation-delay:-1s}' +
    '@keyframes ep-blah{0%,45%{opacity:1}46%,100%{opacity:0}}' +
    '.jaw{animation:ep-jaw .32s ease-in-out infinite alternate}@keyframes ep-jaw{from{transform:scaleY(.25)}to{transform:scaleY(1)}}.jaw{transform-box:fill-box;transform-origin:center top}' +
    '.scuttle{animation:ep-scuttle 5s ease-in-out infinite alternate}@keyframes ep-scuttle{from{transform:translateX(-36px)}to{transform:translateX(36px)}}' +
    '.shimmer{animation:ep-shimmer 3s ease-in-out infinite alternate}@keyframes ep-shimmer{from{opacity:.35}to{opacity:.9}}' +
    '.choice{cursor:pointer}' +
    '.brow{transform-box:fill-box;transform-origin:center}.hat,.head{transform-box:fill-box;transform-origin:center bottom}' +
    '.kid .arm{transition:transform .4s}.kid.happy .arm-l{transform:rotate(150deg)}.kid.happy .arm-r{transform:rotate(-150deg)}' +
    '.rowing .oar{animation:ep-row 1.9s ease-in-out infinite}@keyframes ep-row{0%,100%{transform:rotate(-10deg)}50%{transform:rotate(18deg)}}' +
    '.writing .arm-r{animation:ep-write .45s ease-in-out infinite alternate}@keyframes ep-write{from{transform:rotate(-72deg)}to{transform:rotate(-86deg)}}' +
    '.scribble{animation:ep-scribble .16s ease-in-out infinite alternate}@keyframes ep-scribble{from{transform:translateY(-7px)}to{transform:translateY(5px)}}' +
    '.splashing .arm-l{animation:ep-flapl .3s ease-in-out infinite alternate}.splashing .arm-r{animation:ep-flapr .3s ease-in-out infinite alternate}' +
    '.swimmer .arm{transform-origin:0 0}';
  var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);

  /* ------------------------------------------------------------- nature */
  function sky(id) { return '<rect x="-2" y="-2" width="1604" height="904" fill="url(#' + id + ')"/>'; }
  function sun(x, y, r, color) {
    var rays = '';
    for (var i = 0; i < 12; i++) rays += '<path d="M0 ' + (-r - 22) + 'L' + (r * 0.16) + ' ' + (-r - 70) + 'L' + (-r * 0.16) + ' ' + (-r - 70) + 'Z" transform="rotate(' + (i * 30) + ')"/>';
    return '<g transform="translate(' + x + ',' + y + ')"><g class="spin-slow" fill="' + (color || '#ffd23c') + '" opacity=".75">' + rays + '<circle r="' + (r + 74) + '" fill="none"/></g>' +
      '<circle r="' + r + '" fill="' + (color || '#ffd23c') + '"/><circle r="' + (r * 0.8) + '" fill="#ffe27a" opacity=".7"/></g>';
  }
  function cloud(y, s, cls) {
    return '<g class="drift ' + (cls || '') + '"><g transform="translate(0,' + y + ') scale(' + s + ')" fill="#fff" opacity=".92">' +
      '<ellipse cx="0" cy="0" rx="90" ry="34"/><ellipse cx="-50" cy="-22" rx="48" ry="34"/><ellipse cx="14" cy="-38" rx="58" ry="42"/><ellipse cx="66" cy="-16" rx="44" ry="30"/></g></g>';
  }
  function waves(y0, y1, n, color) {
    var s = '';
    for (var i = 0; i < n; i++) {
      var y = y0 + (y1 - y0) * i / Math.max(1, n - 1), x = -80 + (i * 137) % 260, d = 'M' + x + ' ' + y;
      for (var j = 0; j < 9; j++) d += 'q30-14 60 0t60 0';
      s += '<path class="wave ' + (i % 2 ? 'w2' : '') + '" d="' + d + '" fill="none" stroke="' + (color || '#c9eef6') + '" stroke-width="5" stroke-linecap="round" stroke-dasharray="120 ' + (150 + i * 37) + '" opacity=".75"/>';
    }
    return s;
  }
  function tree(x, y, s, kind) {
    var g = '<g transform="translate(' + x + ',' + y + ') scale(' + s + ')">';
    if (kind === 'pine') {
      return g + '<rect x="-12" y="-60" width="24" height="64" fill="#7a5a3c"/><g class="sway s2">' +
        '<path d="M0-330L-78-190h156z" fill="#2f6b49"/><path d="M0-260L-100-110h200z" fill="#357a52"/><path d="M0-180L-120-34h240z" fill="#3f8a5c"/></g></g>';
    }
    return g + '<path d="M-16 4L-12-120h24l4 124z" fill="#7a5a3c"/><g class="sway">' +
      '<circle cx="-62" cy="-170" r="72" fill="#3f8a5c"/><circle cx="62" cy="-176" r="78" fill="#3f8a5c"/><circle cx="0" cy="-236" r="92" fill="#4c9a66"/>' +
      '<circle cx="-28" cy="-262" r="26" fill="#62ad79" opacity=".8"/><circle cx="40" cy="-214" r="20" fill="#62ad79" opacity=".8"/></g></g>';
  }
  function bush(id, x, y, s) {
    return '<g transform="translate(' + x + ',' + y + ') scale(' + (s || 1) + ')"><g id="' + id + '" class="bush">' +
      '<rect x="-120" y="-150" width="240" height="160" fill="#000" opacity="0"/>' +
      '<circle cx="-70" cy="-48" r="58" fill="#3f8a5c"/><circle cx="70" cy="-48" r="62" fill="#3f8a5c"/><circle cx="0" cy="-78" r="80" fill="#4c9a66"/>' +
      '<circle cx="-34" cy="-34" r="50" fill="#4c9a66"/><circle cx="40" cy="-30" r="52" fill="#4c9a66"/>' +
      '<circle cx="-22" cy="-104" r="20" fill="#62ad79" opacity=".8"/><circle cx="34" cy="-70" r="16" fill="#62ad79" opacity=".8"/>' +
      '<circle cx="-70" cy="-60" r="7" fill="#e4573d"/><circle cx="52" cy="-86" r="7" fill="#e4573d"/><circle cx="10" cy="-36" r="7" fill="#e4573d"/>' +
      '</g></g>';
  }
  function grass(x, y, s) {
    return '<path transform="translate(' + x + ',' + y + ') scale(' + (s || 1) + ')" d="M-30 0q4-34-8-52q20 14 20 52zM-6 0q0-48 12-66q6 30 4 66zM16 0q8-30 26-40q-8 22-10 40z" fill="#5e9b50"/>';
  }
  function flower(x, y, c) {
    return '<g transform="translate(' + x + ',' + y + ')"><path d="M0 0v-26" stroke="#5e9b50" stroke-width="4"/><circle cy="-32" r="9" fill="' + (c || '#fff') + '"/><circle cy="-32" r="4" fill="#f2b632"/></g>';
  }
  function gull(id, x, y, s) {
    return '<g transform="translate(' + x + ',' + y + ') scale(' + (s || 1) + ')"><g id="' + id + '" class="gull"><rect x="-70" y="-50" width="140" height="90" fill="#000" opacity="0"/>' +
      '<g class="wing-l"><path d="M-4 0C-30-34-62-36-88-16C-62-18-40-8-10 12Z" fill="#fff"' + o(4) + '/></g>' +
      '<g class="wing-r"><path d="M4 0C30-34 62-36 88-16C62-18 40-8 10 12Z" fill="#fff"' + o(4) + '/></g>' +
      '<ellipse cx="0" cy="8" rx="20" ry="13" fill="#fff"' + o(4) + '/><circle cx="-18" cy="0" r="11" fill="#fff"' + o(4) + '/>' +
      '<path d="M-28 0l-16 4 15 5z" fill="#f2b632"' + o(3) + '/><circle cx="-21" cy="-3" r="2.6" fill="' + INK + '"/></g></g>';
  }
  function crab(id, x, y, s) {
    return '<g transform="translate(' + x + ',' + y + ') scale(' + (s || 1) + ')"><g class="scuttle"><g id="' + id + '" class="crab"><rect x="-70" y="-60" width="140" height="80" fill="#000" opacity="0"/>' +
      '<path d="M-34-4l-22 14M-36 6l-20 18M34-4l22 14M36 6l20 18" stroke="' + INK + '" stroke-width="6" stroke-linecap="round"/>' +
      '<path d="M-30-18q-22-10-26-30M30-18q22-10 26-30" fill="none" stroke="#e4573d" stroke-width="9" stroke-linecap="round"/>' +
      '<g class="claw-l"><path d="M-56-48a15 15 0 1 1-8-22l-8 12z" fill="#e4573d"' + o(4) + '/></g><g class="claw-r"><path d="M56-48a15 15 0 1 0 8-22l8 12z" fill="#e4573d"' + o(4) + '/></g>' +
      '<ellipse cx="0" cy="0" rx="44" ry="26" fill="#e4573d"' + o() + '/>' +
      '<path d="M-12-24v-14M12-24v-14" stroke="' + INK + '" stroke-width="5"/><circle cx="-12" cy="-42" r="8" fill="#fff"' + o(3.5) + '/><circle cx="12" cy="-42" r="8" fill="#fff"' + o(3.5) + '/>' +
      '<circle cx="-11" cy="-42" r="3.4" fill="' + INK + '"/><circle cx="13" cy="-42" r="3.4" fill="' + INK + '"/>' +
      '<path d="M-12 4q12 9 24 0" fill="none"' + o(3.5) + '/></g></g></g>';
  }
  /* A little wooden rowboat, waterline at y=0. Bob is drawn separately so he can step out. */
  function boatBack() { return '<path d="M-170-34C-150-60 150-60 170-34Z" fill="#8a5a3a"' + o() + '/>'; }
  function boatFront() {
    return '<path d="M-176-36H176C170 16 120 34 0 34C-120 34-170 16-176-36Z" fill="#b9793f"' + o() + '/>' +
      '<path d="M-166-14H166" stroke="#8a5a3a" stroke-width="6" stroke-linecap="round"/>' +
      '<g transform="translate(40,-30)"><g class="oar"><path d="M0 0L-130 78" stroke="' + INK + '" stroke-width="13" stroke-linecap="round"/><path d="M0 0L-130 78" stroke="#e0c08a" stroke-width="6" stroke-linecap="round"/>' +
      '<ellipse cx="-142" cy="86" rx="26" ry="11" transform="rotate(-31 -142 86)" fill="#e0c08a"' + o(4) + '/></g></g>';
  }

  /* --------------------------------------------------------------- city */
  function building(x, w, top, color, opts) {
    opts = opts || {};
    var base = 664, h = base - top, s = '<rect x="' + x + '" y="' + top + '" width="' + w + '" height="' + h + '" fill="' + color + '"/>';
    s += '<rect x="' + (x - 8) + '" y="' + (top - 16) + '" width="' + (w + 16) + '" height="22" fill="' + (opts.trim || '#f2e3c6') + '"' + o(4) + '/>';
    var cols = Math.max(2, Math.floor((w - 30) / 78)), gap = (w - cols * 46) / (cols + 1);
    for (var y = top + 34; y < base - 150; y += 96) {
      for (var c = 0; c < cols; c++) {
        var wx = x + gap + c * (46 + gap), lit = (c + Math.round(y / 96)) % 4 === 0;
        s += '<rect x="' + wx + '" y="' + y + '" width="46" height="62" rx="4" fill="' + (lit ? '#f7e9a6' : '#3c5266') + '" stroke="#f2e3c6" stroke-width="6"/>' +
          '<path d="M' + wx + ' ' + (y + 30) + 'h46" stroke="#f2e3c6" stroke-width="4"/>';
      }
      if (opts.escape) s += '<path d="M' + (x + gap - 12) + ' ' + (y + 74) + 'h' + (w - 2 * gap + 24) + 'M' + (x + gap - 12) + ' ' + (y + 74) + 'v-22M' + (x + w - gap + 12) + ' ' + (y + 74) + 'v-22M' + (x + gap - 12) + ' ' + (y + 52) + 'h' + (w - 2 * gap + 24) + 'M' + (x + w / 2 - 30) + ' ' + (y + 74) + 'l44 96" fill="none" stroke="' + INK + '" stroke-width="4" opacity=".65"/>';
    }
    s += '<rect x="' + (x + w / 2 - 28) + '" y="' + (base - 104) + '" width="56" height="104" rx="6" fill="#5a3b28"' + o(4) + '/><circle cx="' + (x + w / 2 + 14) + '" cy="' + (base - 50) + '" r="4" fill="#e2b93b"/>' +
      '<rect x="' + (x + w / 2 - 48) + '" y="' + (base - 14) + '" width="96" height="14" fill="#cfc4b4"' + o(3) + '/>';
    if (opts.shop) s += '<path d="M' + (x + 14) + ' ' + (base - 132) + 'h' + (w / 2 - 54) + 'l-10 34h' + (-(w / 2 - 54) + 20) + 'z" fill="' + opts.shop + '"' + o(4) + '/>';
    return s;
  }
  function bridge() {
    function tower(x) {
      return '<path d="M' + x + ' 610V250h110v360h-26V430q-29-70-58 0v180z" fill="#e7b98c"/>' +
        '<path d="M' + (x + 26) + ' 400V330q29-52 58 0v70z" fill="#f6d8ae"/><rect x="' + (x - 8) + '" y="238" width="126" height="16" fill="#e7b98c"/>';
    }
    return '<g opacity=".85"><path d="M-40 470Q160 250 255 250M365 250Q560 520 720 250M830 250Q1000 470 1180 470" fill="none" stroke="#e7b98c" stroke-width="6"/>' +
      '<path d="M-40 520H1180" stroke="#e7b98c" stroke-width="16"/>' + tower(200) + tower(720) +
      '<path d="M0 520V430M60 520V398M120 520V352M440 520V352M500 520V398M560 520V414M620 520V378M900 520V330M960 520V386M1020 520V430M1080 520V456" stroke="#e7b98c" stroke-width="3"/></g>';
  }
  function laundry(x0, x1, y) {
    var mid = (x0 + x1) / 2, sag = 46, s = '<path d="M' + x0 + ' ' + y + 'Q' + mid + ' ' + (y + sag * 2) + ' ' + x1 + ' ' + y + '" fill="none" stroke="' + INK + '" stroke-width="3"/>';
    var items = [['#fff', 'M0 0h44l8 16-12 6v40h-36v-40l-12-6z'], ['#5b7bd5', 'M0 0h40v60h-14l-6-36-6 36h-14z'], ['#f2b632', 'M0 0h30v54h-30z'], ['#fff', 'M0 0h16v40q0 12-12 10l-4-8z'], ['#e4573d', 'M0 0h44l8 16-12 6v40h-36v-40l-12-6z']];
    items.forEach(function (it, i) {
      var t = (i + 1) / (items.length + 1), px = x0 + (x1 - x0) * t, py = y + sag * 4 * t * (1 - t);
      s += '<g transform="translate(' + (px - 20) + ',' + (py + 2) + ')"><g class="sway ' + (i % 2 ? 's2' : '') + '" style="transform-origin:center top"><path d="' + it[1] + '" fill="' + it[0] + '"' + o(3.5) + '/></g></g>';
    });
    return s;
  }
  function hydrant() {
    return '<g id="hydrant"><rect x="-70" y="-150" width="140" height="160" fill="#000" opacity="0"/>' +
      '<rect x="-40" y="-14" width="80" height="16" rx="5" fill="#b3261e"' + o() + '/>' +
      '<rect x="-28" y="-100" width="56" height="90" fill="#d93a2b"' + o() + '/>' +
      '<rect x="-56" y="-78" width="32" height="26" rx="6" fill="#d93a2b"' + o() + '/><rect x="24" y="-78" width="26" height="26" rx="6" fill="#d93a2b"' + o() + '/>' +
      '<circle cx="0" cy="-58" r="12" fill="#b3261e"' + o(4) + '/>' +
      '<path d="M-34-100q0-34 34-34q34 0 34 34z" fill="#d93a2b"' + o() + '/><rect x="-10" y="-146" width="20" height="14" rx="4" fill="#b3261e"' + o(4) + '/></g>';
  }
  function spray() {
    return '<g id="spray" style="opacity:0" fill="none" stroke-linecap="round">' +
      '<g opacity=".5"><path d="M-56-66Q-250-330-500-90" stroke="#bfeaf6" stroke-width="34"/><path d="M-56-66Q-300-390-640-70" stroke="#bfeaf6" stroke-width="22"/></g><g class="spray">' +
      '<path d="M-56-66Q-250-330-500-90" stroke="#7fd0ea" stroke-width="22"/><path d="M-56-66Q-230-270-420-70" stroke="#bfeaf6" stroke-width="16"/>' +
      '<path d="M-56-66Q-290-380-600-80" stroke="#bfeaf6" stroke-width="12"/><path d="M-56-66Q-200-220-330-50" stroke="#7fd0ea" stroke-width="12"/>' +
      '<path d="M-56-66Q-320-420-690-60" stroke="#7fd0ea" stroke-width="9"/></g></g>';
  }
  /* Parchment map of Long Island, drawn around (0,0). */
  function map() {
    return '<g id="map"><g transform="rotate(-2)">' +
      '<rect x="-470" y="-262" width="940" height="524" rx="20" fill="#f6e7c1"' + o(6) + '/>' +
      '<rect x="-440" y="-196" width="880" height="428" rx="10" fill="#bfe3ee"/>' +
      '<text x="0" y="-212" text-anchor="middle" font-size="46" font-weight="900" fill="' + INK + '" letter-spacing="6">LONG ISLAND</text>' +
      /* the mainland and the city */
      '<path d="M-440-196H-250Q-270-150-330-120Q-372-70-390-10Q-420 40-440 60Z" fill="#dcd2b4"/>' +
      '<g transform="translate(-396,-40)"><rect x="-22" y="-40" width="14" height="46" fill="#8f8a86"/><rect x="-6" y="-62" width="16" height="68" fill="#a39d98"/><rect x="12" y="-30" width="13" height="36" fill="#8f8a86"/></g>' +
      '<text x="-398" y="34" text-anchor="middle" font-size="22" font-weight="800" fill="' + INK + '">the city</text>' +
      /* the island: a long fish with a forked tail */
      '<path d="M-352 16C-360-20-330-52-286-58C-250-76-214-56-176-70C-130-84-92-62-40-72C20-82 70-70 124-80C190-92 262-118 348-152C372-160 388-150 366-136C306-104 262-84 226-58C262-56 318-66 396-92C424-100 428-82 402-70C330-36 232 2 110 24C-10 44-130 56-246 56C-300 56-344 46-352 16Z" fill="#9ccf7e"' + o(5) + '/>' +
      '<path d="M-250 84Q-60 92 150 44" fill="none" stroke="#f3dfa8" stroke-width="10" stroke-linecap="round" stroke-dasharray="120 16"/>' +
      '<text x="150" y="150" text-anchor="middle" font-size="24" font-style="italic" font-weight="700" fill="#2f86a6">Atlantic Ocean</text>' +
      '<path id="route" d="M-372-30C-300-10-190 30-36 40" fill="none" stroke="#c8452f" stroke-width="7" stroke-linecap="round" stroke-dasharray="4 16"/>' +
      '<g transform="translate(-22,40)"><g id="mapstar"><path class="twinkle" d="M0-34l10 22 24 3-18 16 5 24-21-12-21 12 5-24-18-16 24-3z" fill="#ffd23c"' + o(4) + '/></g></g>' +
      '<text x="-22" y="118" text-anchor="middle" font-size="22" font-weight="800" fill="' + INK + '">the place!</text>' +
      '</g></g>';
  }

  /* ----------------------------------------------------------- neighbors */
  function mansion() {
    var s = '<rect x="60" y="210" width="600" height="300" fill="#f2e3c6"' + o() + '/>' +
      '<path d="M40 214L110 96h500l70 118z" fill="#5c6b78"' + o() + '/>' +
      '<rect x="150" y="60" width="44" height="80" fill="#b4553b"' + o() + '/><rect x="520" y="60" width="44" height="80" fill="#b4553b"' + o() + '/>';
    [200, 360, 520].forEach(function (x) { s += '<path d="M' + (x - 34) + ' 196v-50q34-34 68 0v50z" fill="#f2e3c6"' + o(4) + '/><rect x="' + (x - 18) + '" y="150" width="36" height="40" fill="#ffd66b"' + o(3) + '/>'; });
    var n = 0;
    [250, 380].forEach(function (y) {
      [110, 220, 330, 440, 550].forEach(function (x) {
        if (y === 380 && x === 330) return;
        s += '<rect x="' + x + '" y="' + y + '" width="72" height="96" rx="6" fill="#ffd66b"' + o(4) + '/>';
        var couple = '<g transform="translate(' + (x + 36) + ',' + (y + 92) + ')"><g class="dance ' + (n++ % 2 ? 'd2' : '') + '">' +
          '<circle cx="-11" cy="-54" r="9" fill="' + INK + '"/><path d="M-11-46L-27 0H5Z" fill="' + INK + '"/>' +
          '<circle cx="13" cy="-60" r="9" fill="' + INK + '"/><rect x="6" y="-52" width="14" height="52" rx="5" fill="' + INK + '"/>' +
          '<path d="M-7-38L11-42" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/></g></g>';
        s += couple + '<path d=""M' + (x + 36) + ' ' + y + 'v96M' + x + ' ' + (y + 46) + 'h72" stroke="#f2e3c6" stroke-width="5"/>';
      });
    });
    s += '<path d="M318 510v-128q48-44 96 0v128z" fill="#5a3b28"' + o() + '/><rect x="290" y="372" width="18" height="138" fill="#fff"' + o(4) + '/><rect x="424" y="372" width="18" height="138" fill="#fff"' + o(4) + '/>';
    [[250, 70, ''], [390, 40, 'n2'], [520, 90, 'n3']].forEach(function (p) {
      s += '<g transform="translate(' + p[0] + ',' + p[1] + ')"><g class="note ' + p[2] + '"><path d="M0 0v-40l22-6v38" fill="none" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/><ellipse cx="-7" cy="1" rx="9" ry="7" fill="' + INK + '"/><ellipse cx="15" cy="-7" rx="9" ry="7" fill="' + INK + '"/></g></g>';
    });
    return s;
  }
  function hedge() {
    var s = '<path d="M-20 720V452', x;
    for (x = -20; x < 720; x += 74) s += 'q37-54 74 0';
    s += 'V720Z" fill="#2f6b49"' + o() + '/>';
    for (x = 20; x < 700; x += 62) s += '<path d="M' + x + ' ' + (520 + (x * 7) % 130) + 'q10-14 20 0M' + (x + 24) + ' ' + (600 + (x * 3) % 90) + 'q10-14 20 0" fill="none" stroke="#4c9a66" stroke-width="6" stroke-linecap="round"/>';
    s += '<g transform="translate(560,560) rotate(-3)"><rect x="-96" y="-58" width="192" height="116" rx="10" fill="#fff8ea"' + o() + '/>' +
      '<text x="0" y="-8" text-anchor="middle" font-size="40" font-weight="900" fill="#b3261e">PRIVATE</text>' +
      '<text x="0" y="34" text-anchor="middle" font-size="28" font-weight="800" fill="' + INK + '">KEEP OUT</text></g>';
    return s;
  }
  /* A baron's head and shoulders, for peeking over hedges and standing in doorways. */
  function baron(kind, full) {
    var skin = kind === 'tall' ? '#f1cdb4' : '#f3c3a2';
    var hat = kind === 'tall'
      ? '<rect x="-34" y="-196" width="68" height="84" rx="6" fill="' + INK + '"/><rect x="-34" y="-128" width="68" height="12" fill="#b3261e"/><ellipse cx="0" cy="-112" rx="56" ry="10" fill="' + INK + '"/>'
      : '<path d="M-40-106q0-52 40-52q40 0 40 52z" fill="#5c6b78"' + o(4) + '/><ellipse cx="0" cy="-106" rx="58" ry="9" fill="#5c6b78"' + o(4) + '/>';
    var face = kind === 'tall'
      ? '<ellipse cx="0" cy="-70" rx="34" ry="46" fill="' + skin + '"' + o() + '/><circle cx="-13" cy="-80" r="4.5" fill="' + INK + '"/><circle cx="13" cy="-80" r="4.5" fill="' + INK + '"/>' +
        '<circle cx="13" cy="-80" r="13" fill="none" stroke="#e2b93b" stroke-width="3.5"/><path d="M26-78q14 30 4 64" fill="none" stroke="#e2b93b" stroke-width="2.5"/>' +
        '<path d="M-30-50q14-16 30-4q16-12 30 4q-16 6-30-2q-14 8-30 2z" fill="#fff"' + o(3.5) + '/><path d="M-3-74q-6 14 3 16" fill="none"' + o(3.5) + '/>'
      : '<ellipse cx="0" cy="-64" rx="44" ry="42" fill="' + skin + '"' + o() + '/><circle cx="-15" cy="-74" r="4.5" fill="' + INK + '"/><circle cx="15" cy="-74" r="4.5" fill="' + INK + '"/>' +
        '<path d="M-44-70q-16 26 4 44l8-30zM44-70q16 26-4 44l-8-30z" fill="#d8d2cc"' + o(3.5) + '/><ellipse cx="0" cy="-58" rx="9" ry="10" fill="#eba98a"' + o(3.5) + '/><path d="M-12-40q12-8 24 0" fill="none"' + o(3.5) + '/>';
    var body = kind === 'tall'
      ? '<path d="M-46-26q46-22 92 0l8 ' + (full ? 240 : 70) + 'h-108z" fill="#4a5a78"' + o() + '/><path d="M-10-30l10 30 10-30z" fill="#fff"' + o(3.5) + '/>'
      : '<path d="M-60-20q60-26 120 0l10 ' + (full ? 200 : 70) + 'h-140z" fill="#74685c"' + o() + '/><path d="M-10-28l10 26 10-26z" fill="#fff"' + o(3.5) + '/>';
    var legs = full ? (kind === 'tall'
      ? '<rect x="-34" y="200" width="26" height="110" rx="10" fill="#3a4660"' + o() + '/><rect x="8" y="200" width="26" height="110" rx="10" fill="#3a4660"' + o() + '/>'
      : '<rect x="-40" y="170" width="30" height="80" rx="10" fill="#5a5148"' + o() + '/><rect x="10" y="170" width="30" height="80" rx="10" fill="#5a5148"' + o() + '/>') : '';
    return legs + body + face + hat;
  }

  /* ----------------------------------------------------------- interiors */
  function room(wall, panel, floor, floorY) {
    floorY = floorY || 700;
    var s = '<rect width="1600" height="900" fill="' + wall + '"/><rect y="' + (floorY - 190) + '" width="1600" height="190" fill="' + panel + '"/>' +
      '<rect y="' + (floorY - 198) + '" width="1600" height="14" fill="' + INK + '" opacity=".25"/>';
    for (var x = 60; x < 1600; x += 190) s += '<rect x="' + x + '" y="' + (floorY - 160) + '" width="130" height="120" rx="6" fill="none" stroke="' + INK + '" stroke-width="4" opacity=".18"/>';
    s += '<rect y="' + floorY + '" width="1600" height="' + (900 - floorY) + '" fill="' + floor + '"/><path d="M0 ' + floorY + 'H1600" stroke="' + INK + '" stroke-width="5"/>';
    for (var y = floorY + 50; y < 900; y += 54) s += '<path d="M0 ' + y + 'H1600" stroke="' + INK + '" stroke-width="3" opacity=".14"/>';
    return s;
  }
  function scroll() {
    var s = '<g id="scroll">' +
      '<path d="M584 120H1016V742C1016 790 960 800 900 800H640C600 800 584 780 584 742Z" fill="#fff8ea"' + o(6) + '/>' +
      '<path d="M640 800C690 800 700 760 660 752C640 750 628 764 640 776" fill="#f1e2bd"' + o(5) + '/>' +
      '<rect x="560" y="84" width="480" height="44" rx="22" fill="#e9d3a3"' + o(6) + '/><circle cx="560" cy="106" r="20" fill="#b9793f"' + o(5) + '/><circle cx="1040" cy="106" r="20" fill="#b9793f"' + o(5) + '/>' +
      '<text x="800" y="196" text-anchor="middle" font-size="48" font-weight="900" fill="' + INK + '" letter-spacing="3">THE PARK LAW</text>' +
      '<g id="lawlines" fill="none" stroke="#9a9db0" stroke-width="6" stroke-linecap="round">';
    var ys = [240, 278, 316, 354, 440, 478, 516, 554, 592, 630, 668, 706];
    ys.forEach(function (y, i) {
      var x0 = 624, x1 = 976 - (i % 3 === 2 ? 90 : 0), d = 'M' + x0 + ' ' + y;
      for (var x = x0; x < x1; x += 32) d += 'q8-9 16 0t16 0';
      s += '<path class="lawline" d="' + d + '"/>';
    });
    s += '</g>' +
      '<g id="tiny"><rect x="700" y="372" width="200" height="50" fill="#000" opacity="0"/>' +
      '<text x="800" y="400" text-anchor="middle" font-size="7.5" font-weight="700" fill="#6a6d80">the park boss may take any land he needs</text>' +
      '<path class="twinkle" d="M888 384l4 9 9 4-9 4-4 9-4-9-9-4 9-4z" fill="#ffd23c"/></g></g>';
    return s;
  }
  function lens() {
    return '<g id="lens"><path d="M150 150L290 290" stroke="' + INK + '" stroke-width="54" stroke-linecap="round"/><path d="M150 150L290 290" stroke="#b9793f" stroke-width="38" stroke-linecap="round"/>' +
      '<circle r="222" fill="#fffdf4" stroke="' + INK + '" stroke-width="30"/><circle r="222" fill="none" stroke="#e2b93b" stroke-width="16"/>' +
      '<path d="M-150-130q60-60 150-66" fill="none" stroke="#bfe3ee" stroke-width="12" stroke-linecap="round" opacity=".9"/>' +
      '<g text-anchor="middle" font-weight="900" fill="' + INK + '" font-size="50"><text y="-52">The park boss</text><text y="12">may take</text><text y="76">any land</text><text y="140">he needs.</text></g></g>';
  }
  function lawmaker(n) {
    var skins = ['#f3c3a2', '#e3ab7d', '#f6d9c8'], suits = ['#4a5a78', '#5c5148', '#3f5f55'], skin = skins[n % 3];
    var hair = n === 1 ? '<path d="M-40-150q40-44 80 0q-40-18-80 0z" fill="#b9b2a8"' + o(4) + '/>' : n === 2 ? '<path d="M-42-140q-6-40 16-48q-4 26 6 34q4-34 30-36q26 6 30 46q-40-22-82 4z" fill="#6b3f22"' + o(4) + '/>' : '<path d="M-44-128q-10-20 2-34l10 26zM44-128q10-20-2-34l-10 26z" fill="#2a1f1a"' + o(4) + '/>';
    return '<g class="lawmaker">' +
      ART.arm(54, -64, -6, 'arm-r', '<rect x="-15" y="-8" width="30" height="96" rx="14" fill="' + suits[n % 3] + '"' + o() + '/><circle cx="0" cy="98" r="15" fill="' + skin + '"' + o() + '/>') +
      '<path d="M-66 0V-52q0-26 30-30h72q30 4 30 30V0Z" fill="' + suits[n % 3] + '"' + o() + '/><path d="M-14-82l14 34 14-34z" fill="#fff"' + o(4) + '/><path d="M-5-72h10l4 26-9 8-9-8z" fill="#b3261e"' + o(3) + '/>' +
      '<circle cx="0" cy="-124" r="44" fill="' + skin + '"' + o() + '/>' + hair +
      '<path d="M-26-126q9 9 18 0M8-126q9 9 18 0" fill="none"' + o(4) + '/>' +
      '<ellipse cx="0" cy="-102" rx="9" ry="7" fill="#6e1f24"' + o(3) + '/>' +
      (n === 1 ? '<path d="M-24-100q24 26 48 0" fill="none" stroke="#b9b2a8" stroke-width="9" stroke-linecap="round"/>' : '') +
      '<g class="zzz" font-weight="900" fill="#5b7bd5" font-size="34"><text x="34" y="-160">z</text><text x="34" y="-160">z</text><text x="34" y="-160">Z</text></g></g>';
  }
  function aye(id, x, y) {
    return '<g transform="translate(' + x + ',' + y + ')"><g id="' + id + '" style="opacity:0"><path d="M-70-50h140q20 0 20 20v44q0 20-20 20h-70l-26 30v-30h-44q-20 0-20-20v-44q0-20 20-20z" fill="#fff"' + o() + '/>' +
      '<text x="0" y="12" text-anchor="middle" font-size="48" font-weight="900" fill="' + INK + '">Aye!</text></g></g>';
  }
  function windowNight(x, y, w, h) {
    return '<g transform="translate(' + x + ',' + y + ')"><path d="M0 ' + h + 'V' + (w / 2) + 'a' + (w / 2) + ' ' + (w / 2) + ' 0 0 1 ' + w + ' 0V' + h + 'Z" fill="url(#g-night)"' + o(8) + '/>' +
      '<circle cx="' + (w * 0.66) + '" cy="' + (h * 0.26) + '" r="30" fill="#fff5c9"/><circle cx="' + (w * 0.66 + 12) + '" cy="' + (h * 0.26 - 8) + '" r="26" fill="#3a4a7c"/>' +
      '<g fill="#fff5c9"><circle cx="' + (w * 0.2) + '" cy="' + (h * 0.3) + '" r="3.5" class="twinkle"/><circle cx="' + (w * 0.4) + '" cy="' + (h * 0.16) + '" r="3"/><circle cx="' + (w * 0.3) + '" cy="' + (h * 0.5) + '" r="3" class="twinkle"/><circle cx="' + (w * 0.8) + '" cy="' + (h * 0.52) + '" r="3.5"/></g>' +
      '<clipPath id="winclip"><path d="M0 ' + h + 'V' + (w / 2) + 'a' + (w / 2) + ' ' + (w / 2) + ' 0 0 1 ' + w + ' 0V' + h + 'Z"/></clipPath>' +
      '<g clip-path="url(#winclip)"><rect width="' + w + '" height="' + h + '" fill="none"/><g transform="translate(' + (w * 0.5 + 76) + ',' + (h + 132) + ') scale(.78)"><g id="windeer">' + ART.deerHead('doe') + '</g></g></g>' +
      '<path d="M' + (w / 2) + ' 0V' + h + 'M0 ' + (h * 0.55) + 'H' + w + '" stroke="' + INK + '" stroke-width="6"/>' +
      '<rect x="-16" y="' + (h - 4) + '" width="' + (w + 32) + '" height="22" rx="6" fill="#e9d3a3"' + o() + '/></g>';
  }
  function desk() {
    return '<rect x="760" y="538" width="600" height="190" fill="#8a5a3a"' + o() + '/><rect x="790" y="566" width="540" height="130" rx="8" fill="none" stroke="' + INK + '" stroke-width="4" opacity=".3"/>' +
      '<rect x="736" y="506" width="648" height="38" rx="10" fill="#a9703f"' + o() + '/>' +
      '<rect x="960" y="604" width="200" height="54" rx="8" fill="#e2b93b"' + o(4) + '/><text x="1060" y="641" text-anchor="middle" font-size="30" font-weight="900" fill="' + INK + '">GOV. AL</text>' +
      '<g transform="translate(1316,506)"><rect x="-22" y="-12" width="44" height="12" rx="4" fill="#e2b93b"' + o(4) + '/><path d="M0-12v-52" stroke="#e2b93b" stroke-width="8"/><path d="M-50-64q50-46 100 0z" fill="#2f8f8a"' + o() + '/></g>' +
      '<path d="M836 506l22-34h118l-14 34z" fill="#fff8ea"' + o(4) + '/><path d="M868 492h82M874 482h70" stroke="#9a9db0" stroke-width="4" stroke-linecap="round"/>';
  }
  function pen() {
    return '<g id="pen"><rect x="-44" y="-124" width="88" height="130" fill="#000" opacity="0"/>' +
      '<path d="M-30 0h60l-8-22h-44z" fill="#33261f"' + o(4) + '/>' +
      '<g class="quill" transform="rotate(16)"><path d="M0-10L-6-104q6-16 12 0z" fill="#2f6b8f"' + o(4) + '/><path d="M-5-22h10l-5 18z" fill="#e2b93b"' + o(3) + '/></g></g>';
  }
  /* The paper Al signs. Drawn around (0,0). */
  function paper() {
    return '<g id="doc" style="opacity:0"><g transform="rotate(-3)">' +
      '<rect x="-360" y="-230" width="720" height="460" rx="14" fill="#fff8ea"' + o(6) + '/>' +
      '<text x="0" y="-140" text-anchor="middle" font-size="62" font-weight="900" fill="' + INK + '">YES to the PARK</text>' +
      '<path d="M-280-84h560M-280-44h560M-280-4h400" stroke="#9a9db0" stroke-width="7" stroke-linecap="round"/>' +
      '<path d="M-250 150h500" stroke="' + INK + '" stroke-width="5"/><text x="-250" y="190" font-size="26" font-weight="800" fill="#7b7f8a">The Governor signs here</text>' +
      '<path id="sig" d="M-214 132c10-62 34-98 48-98c16 0 0 96 8 98c10 2 20-56 34-56c14 0 4 54 14 56c12 2 18-102 32-102c12 0-10 98 2 102c14 4 20-44 46-44c-22 0-34 42-14 44c22 2 30-44 30-44c0 0 2 44 12 44c12 0 14-44 30-44c16 0 6 44 16 44c12 0 20-108 36-108c14 0-12 104 0 108c14 4 24-30 34-30c16 0 4 30 28 30c26 0 46-16 76-18" fill="none" stroke="#27365c" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"/>' +
      '<g transform="translate(210,-20) rotate(12)"><g id="stamp" style="opacity:0"><rect x="-120" y="-46" width="240" height="92" rx="12" fill="#fff8ea" fill-opacity=".6" stroke="#b3261e" stroke-width="9"/><text x="0" y="17" text-anchor="middle" font-size="50" font-weight="900" fill="#b3261e" letter-spacing="3">PARK!</text></g></g>' +
      '<g transform="translate(-214,132)"><g id="docpen" style="opacity:0"><g class="scribble"><path d="M0 0L18-92q9-13 15 1L9 5z" fill="#2f6b8f"' + o(4) + '/><path d="M0 0l3-14 7 3z" fill="#e2b93b"' + o(3) + '/></g></g></g>' +
      '</g></g>';
  }
  function frame(x, y, w, h, inner) {
    return '<g transform="translate(' + x + ',' + y + ')"><rect width="' + w + '" height="' + h + '" rx="6" fill="#fff8ea" stroke="#b9793f" stroke-width="14"/><rect width="' + w + '" height="' + h + '" rx="6" fill="none"' + o(4) + '/>' + inner + '</g>';
  }

  /* -------------------------------------------------------- court + gate */
  function judge(n) {
    var skin = ['#f3c3a2', '#c68a5e', '#f6d9c8'][n % 3];
    return '<g class="judge"><path d="M-70 0V-56q0-30 34-36h72q34 6 34 36V0Z" fill="' + INK + '"/>' +
      '<path d="M-14-92h28l-4 40h-20z" fill="#fff"' + o(3.5) + '/>' +
      '<circle cx="0" cy="-134" r="44" fill="' + skin + '"' + o() + '/>' +
      '<path d="M-46-134q-12-52 46-56q58 4 46 56q-10-28-46-30q-36 2-46 30z" fill="#e9e4dc"' + o(4) + '/>' +
      '<path d="M-28-150l20 8M28-150l-20 8" stroke="' + INK + '" stroke-width="6" stroke-linecap="round"/>' +
      '<circle cx="-16" cy="-134" r="4.5" fill="' + INK + '"/><circle cx="16" cy="-134" r="4.5" fill="' + INK + '"/>' +
      '<circle cx="-16" cy="-134" r="13" fill="none"' + o(3) + '/><circle cx="16" cy="-134" r="13" fill="none"' + o(3) + '/><path d="M-3-134h6" stroke="' + INK + '" stroke-width="3"/>' +
      '<g transform="translate(0,-112)"><ellipse class="jaw" cx="0" cy="6" rx="10" ry="9" fill="#6e1f24"' + o(3) + '/></g></g>';
  }
  function blah(x, y, cls) {
    return '<g transform="translate(' + x + ',' + y + ')"><g class="blah ' + cls + '"><path d="M-60-44h120q16 0 16 16v36q0 16-16 16h-56l-22 24v-24h-42q-16 0-16-16v-36q0-16 16-16z" fill="#fff"' + o(4) + '/>' +
      '<path d="M-44-20q8-8 16 0t16 0t16 0t16 0t16 0M-44 2q8-8 16 0t16 0t16 0t16 0" fill="none" stroke="#9a9db0" stroke-width="5" stroke-linecap="round"/></g></g>';
  }
  function courthouse() {
    var s = '<rect x="40" y="250" width="500" height="420" fill="#efe6d6"' + o() + '/><path d="M16 254L290 120l274 134z" fill="#e2d6c0"' + o() + '/>' +
      '<text x="290" y="226" text-anchor="middle" font-size="40" font-weight="900" fill="' + INK + '" letter-spacing="4">COURT</text>' +
      '<rect x="20" y="660" width="540" height="24" fill="#d6cbb8"' + o(4) + '/><rect x="0" y="684" width="580" height="26" fill="#cbbfa9"' + o(4) + '/>';
    [70, 190, 350, 470].forEach(function (x) { s += '<rect x="' + x + '" y="270" width="40" height="390" fill="#fbf5ea"' + o(4) + '/><rect x="' + (x - 8) + '" y="258" width="56" height="18" fill="#fbf5ea"' + o(4) + '/>'; });
    s += '<g transform="translate(290,330)"><rect x="-74" y="-40" width="148" height="80" rx="10" fill="#fff8ea"' + o() + '/><rect x="-74" y="-40" width="148" height="22" rx="8" fill="#b3261e"' + o(4) + '/>' +
      '<text id="year" x="0" y="26" text-anchor="middle" font-size="46" font-weight="900" fill="' + INK + '">1925</text></g>';
    s += '<g transform="translate(160,560)">' + judge(0) + '</g><g transform="translate(290,560)">' + judge(1) + '</g><g transform="translate(420,560)">' + judge(2) + '</g>';
    s += '<g id="blahs">' + blah(150, 392, '') + blah(300, 380, 'b2') + blah(440, 392, 'b3') + '</g>';
    s += '<rect x="76" y="556" width="428" height="110" rx="8" fill="#8a5a3a"' + o() + '/><rect x="60" y="540" width="460" height="26" rx="8" fill="#a9703f"' + o() + '/>' +
      '<g transform="translate(480,540) rotate(-24)"><rect x="-8" y="-50" width="16" height="50" fill="#e0c08a"' + o(4) + '/><rect x="-28" y="-70" width="56" height="26" rx="6" fill="#b9793f"' + o(4) + '/></g>';
    return s;
  }
  function gate() {
    function fence(x0, x1) {
      var f = '<path d="M' + x0 + ' 610H' + x1 + 'M' + x0 + ' 656H' + x1 + '" stroke="#b9793f" stroke-width="14"/>';
      for (var x = x0 + 20; x < x1; x += 70) f += '<rect x="' + (x - 9) + '" y="584" width="18" height="120" rx="5" fill="#b9793f"' + o(4) + '/>';
      return f;
    }
    function pillar(x) {
      return '<rect x="' + (x - 40) + '" y="392" width="80" height="312" fill="#cfc4b4"' + o() + '/><rect x="' + (x - 50) + '" y="376" width="100" height="24" rx="6" fill="#bfb3a1"' + o() + '/>' +
        '<path d="M' + (x - 40) + ' 470h80M' + (x - 40) + ' 548h80M' + (x - 40) + ' 626h80M' + x + ' 392v78M' + (x - 14) + ' 470v78M' + (x + 14) + ' 548v78" stroke="' + INK + '" stroke-width="3" opacity=".3"/>';
    }
    function door(id, hx, dir) {
      var d = '<g transform="translate(' + hx + ',0)"><g id="' + id + '">';
      d += '<rect x="' + (dir > 0 ? 0 : -150) + '" y="452" width="150" height="250" fill="#b9793f"' + o() + '/>';
      for (var i = 0; i < 4; i++) d += '<path d="M' + (dir * (22 + i * 36)) + ' 452v250" stroke="' + INK + '" stroke-width="3" opacity=".35"/>';
      d += '<path d="M' + (dir * 6) + ' 500H' + (dir * 144) + 'M' + (dir * 6) + ' 660H' + (dir * 144) + '" stroke="#8a5a3a" stroke-width="12"/><circle cx="' + (dir * 132) + '" cy="580" r="8" fill="#e2b93b"' + o(3) + '/></g></g>';
      return d;
    }
    return fence(600, 860) + fence(1240, 1640) +
      '<g id="doors"><rect x="880" y="430" width="340" height="280" fill="#000" opacity="0"/>' + door('doorL', 900, 1) + door('doorR', 1200, -1) + '</g>' +
      pillar(860) + pillar(1240) +
      '<g id="parksign"><path d="M820 376V300q0-24 24-24h412q24 0 24 24v76z" fill="#2f6b49"' + o() + '/>' +
      '<text id="signold" x="1050" y="314" text-anchor="middle" font-size="28" font-weight="900" fill="#ffd66b" letter-spacing="4">DEER RANGE</text>' +
      '<text id="signname" x="1050" y="314" text-anchor="middle" font-size="28" font-weight="900" fill="#ffd66b" letter-spacing="4" style="opacity:0">HECKSCHER</text>' +
      '<text id="signmain" x="1050" y="360" text-anchor="middle" font-size="42" font-weight="900" fill="#fff8ea" letter-spacing="4">STATE PARK</text></g>';
  }
  function car(id) {
    return '<g id="' + id + '"><rect x="-150" y="-170" width="300" height="180" fill="#000" opacity="0"/>' +
      '<path d="M-136-40V-84h60l14-64h136v64h56v44z" fill="#2b2a33"' + o() + '/>' +
      '<path d="M-52-92l10-44h54v44zM24-92v-44h42v44z" fill="#bfe3ee"' + o(4) + '/>' +
      '<circle cx="-8" cy="-112" r="15" fill="#f3c3a2"' + o(3.5) + '/><circle cx="44" cy="-108" r="12" fill="#c68a5e"' + o(3.5) + '/>' +
      '<rect x="-150" y="-58" width="290" height="16" rx="6" fill="#4a4954"' + o(4) + '/>' +
      '<circle cx="-126" cy="-78" r="10" fill="#ffd66b"' + o(3.5) + '/>' +
      '<g transform="translate(-84,-22)"><g class="wheel spin-slow" style="animation-duration:3s;animation-play-state:paused"><circle r="34" fill="#4a4954"' + o() + '/><circle r="16" fill="#cfc4b4"' + o(4) + '/><path d="M-30 0h60M0-30v60" stroke="' + INK + '" stroke-width="4"/></g></g>' +
      '<g transform="translate(84,-22)"><g class="wheel spin-slow" style="animation-duration:3s;animation-play-state:paused"><circle r="34" fill="#4a4954"' + o() + '/><circle r="16" fill="#cfc4b4"' + o(4) + '/><path d="M-30 0h60M0-30v60" stroke="' + INK + '" stroke-width="4"/></g></g></g>';
  }
  function stake() {
    return '<g id="stake"><path d="M-9-150h18v150l-9 22-9-22z" fill="#e0c08a"' + o() + '/>' +
      '<path d="M9-142l38 11-38 13z" fill="#e4573d"' + o(4) + '/></g>';
  }
  var MALLET = '<g class="mallet" transform="translate(0,152) rotate(-90)"><rect x="-7" y="-96" width="14" height="100" rx="5" fill="#e0c08a"' + o(4) + '/><rect x="-34" y="-128" width="68" height="40" rx="9" fill="#8a5a3a"' + o() + '/></g>';
  var MAPROLL = '<g class="maproll"><g transform="translate(0,150) rotate(70)"><rect x="-13" y="-70" width="26" height="140" rx="12" fill="#f6e7c1"' + o() + '/><path d="M-13-40h26M-13 40h26" stroke="#c8452f" stroke-width="5"/></g></g>';

  /* Mr. Heckscher: a small, kind old millionaire. Feet at (0,0). */
  function heckscher() {
    var skin = '#f6d9c8';
    return ART.arm(-44, -196, 8, 'arm-l', '<rect x="-13" y="-6" width="26" height="92" rx="12" fill="#4a4954"' + o() + '/><circle cx="0" cy="94" r="13" fill="' + skin + '"' + o() + '/>') +
      '<rect x="-30" y="-92" width="26" height="90" rx="10" fill="#33323c"' + o() + '/><rect x="4" y="-92" width="26" height="90" rx="10" fill="#33323c"' + o() + '/>' +
      '<ellipse cx="-22" cy="-5" rx="22" ry="10" fill="' + INK + '"/><ellipse cx="22" cy="-5" rx="22" ry="10" fill="' + INK + '"/>' +
      '<path d="M-48-210q48-16 96 0l6 126h-108z" fill="#4a4954"' + o() + '/><path d="M-12-214l12 40 12-40z" fill="#fff"' + o(4) + '/><path d="M-5-206h10l3 22-8 8-8-8z" fill="#2f8f8a"' + o(3) + '/>' +
      ART.arm(44, -196, -8, 'arm-r', '<rect x="-13" y="-6" width="26" height="92" rx="12" fill="#4a4954"' + o() + '/><circle cx="0" cy="94" r="13" fill="' + skin + '"' + o() + '/>' +
        '<g id="moneybag" transform="translate(4,128)"><path d="M-44 44q-20-52 22-78h44q42 26 22 78q-44 20-88 0z" fill="#6aa84f"' + o() + '/><path d="M-26-34q26-22 52 0l-10-24h-32z" fill="#6aa84f"' + o(4) + '/><path d="M-24-34h48" stroke="#e2b93b" stroke-width="7" stroke-linecap="round"/>' +
        '<text x="0" y="30" text-anchor="middle" font-size="52" font-weight="900" fill="#fff8ea">$</text></g>') +
      '<g class="head"><circle cx="0" cy="-262" r="48" fill="' + skin + '"' + o() + '/>' +
      '<path d="M-48-268q-10-22 4-36l10 30zM48-268q10-22-4-36l-10 30z" fill="#fff"' + o(4) + '/>' +
      '<circle cx="-18" cy="-270" r="14" fill="#fff"' + o(3.5) + '/><circle cx="18" cy="-270" r="14" fill="#fff"' + o(3.5) + '/><path d="M-4-270h8" stroke="' + INK + '" stroke-width="3.5"/>' +
      '<g transform="translate(-18,-270)"><g class="eye b3"><circle r="4.5" fill="' + INK + '"/></g></g><g transform="translate(18,-270)"><g class="eye b3"><circle r="4.5" fill="' + INK + '"/></g></g>' +
      '<path d="M-28-246q14-12 28-2q14-10 28 2q-14 8-28 0q-14 8-28 0z" fill="#fff"' + o(3.5) + '/>' +
      '<path d="M-14-232q14 38 28 0q-14 10-28 0z" fill="#fff"' + o(3.5) + '/>' +
      '<rect x="-34" y="-388" width="68" height="84" rx="6" fill="' + INK + '"/><rect x="-34" y="-324" width="68" height="12" fill="#2f8f8a"/><ellipse cx="0" cy="-306" rx="58" ry="10" fill="' + INK + '"/></g>';
  }

  /* --------------------------------------------------------------- park */
  function swimmer(id, x, y, n) {
    var skin = ['#f3c3a2', '#c68a5e', '#8a5a3c', '#e3ab7d'][n % 4], cap = ['#e4573d', '#f2b632', '#fff', '#d8669a'][n % 4];
    return '<g transform="translate(' + x + ',' + y + ')"><g id="' + id + '" class="swimmer"><rect x="-70" y="-90" width="140" height="120" fill="#000" opacity="0"/><g class="float">' +
      '<g transform="translate(-26,-10)"><g class="arm arm-l"><path d="M0 0L-30-46" stroke="' + INK + '" stroke-width="20" stroke-linecap="round"/><path d="M0 0L-30-46" stroke="' + skin + '" stroke-width="11" stroke-linecap="round"/></g></g>' +
      '<g transform="translate(26,-10)"><g class="arm arm-r"><path d="M0 0L30-46" stroke="' + INK + '" stroke-width="20" stroke-linecap="round"/><path d="M0 0L30-46" stroke="' + skin + '" stroke-width="11" stroke-linecap="round"/></g></g>' +
      '<circle cx="0" cy="-30" r="30" fill="' + skin + '"' + o(4.5) + '/><path d="M-30-34q4-30 30-30q26 0 30 30z" fill="' + cap + '"' + o(4) + '/>' +
      '<circle cx="-10" cy="-26" r="4" fill="' + INK + '"/><circle cx="10" cy="-26" r="4" fill="' + INK + '"/><path d="M-10-12q10 10 20 0z" fill="#6e1f24"' + o(3) + '/></g>' +
      '<ellipse cx="0" cy="6" rx="58" ry="12" fill="none" stroke="#e6f7fb" stroke-width="6"/><ellipse cx="0" cy="10" rx="84" ry="17" fill="none" stroke="#e6f7fb" stroke-width="4" opacity=".6"/></g></g>';
  }
  function umbrella(x, y, c1, c2, s) {
    return '<g transform="translate(' + x + ',' + y + ') scale(' + (s || 1) + ')"><path d="M0 0v-190" stroke="' + INK + '" stroke-width="8" stroke-linecap="round"/>' +
      '<path d="M-130-170q130-120 260 0z" fill="' + c1 + '"' + o() + '/><path d="M-66-170q30-70 66-92q36 22 66 92z" fill="' + c2 + '"' + o(4) + '/></g>';
  }
  function blanket(x, y, c, s) {
    var g = '<g transform="translate(' + x + ',' + y + ') scale(' + (s || 1) + ')"><path d="M-150 0l50-56h220l30 56z" fill="' + c + '"' + o() + '/>';
    for (var i = 0; i < 5; i++) g += '<path d="M' + (-96 + i * 50) + '-52l' + (-34 + i * 4) + ' 50" stroke="#fff8ea" stroke-width="7" opacity=".7"/>';
    return g + '<g transform="translate(86,-30)"><rect x="-30" y="-34" width="60" height="38" rx="6" fill="#e0c08a"' + o(4) + '/><path d="M-26-34q26-44 52 0" fill="none"' + o(5) + '/><path d="M-30-18h60" stroke="#b9793f" stroke-width="4"/></g></g>';
  }
  var SANDWICH = '<g class="sandwich"><path d="M-30 6L0-22 30 6z" fill="#f6e2ae"' + o(3.5) + '/><path d="M-28 6h56" stroke="#6aa84f" stroke-width="7" stroke-linecap="round"/><path d="M-30 14h60l-4 8h-52z" fill="#f6e2ae"' + o(3.5) + '/></g>';
  function banner(text) {
    var s = '<path d="M200 96Q800 190 1400 96" fill="none" stroke="' + INK + '" stroke-width="5"/>';
    var cols = ['#e4573d', '#ffd23c', '#2f8f8a', '#5b7bd5', '#d8669a'];
    for (var i = 0; i < 16; i++) {
      var t = (i + 0.5) / 16, x = 200 + 1200 * t, y = 96 + 188 * t * (1 - t);
      s += '<path d="M' + (x - 24) + ' ' + y + 'h48l-24 52z" fill="' + cols[i % 5] + '"' + o(3.5) + '/>';
    }
    return s + '<rect x="180" y="40" width="16" height="140" fill="#b9793f"' + o(4) + '/><rect x="1404" y="40" width="16" height="140" fill="#b9793f"' + o(4) + '/>';
  }
  /* ===================================================== jungle and river (episode 2) */
  DEFS +=
    '<linearGradient id="g-river" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5fa89c"/><stop offset="1" stop-color="#2f6b6a"/></linearGradient>' +
    '<linearGradient id="g-humid" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a9dccf"/><stop offset="1" stop-color="#f1f6dc"/></linearGradient>';
  var css2 = '.flicker{animation:ep-flicker .5s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:center bottom}.flicker.f2{animation-duration:.37s}' +
    '@keyframes ep-flicker{from{transform:scale(1,1) rotate(-3deg)}to{transform:scale(.9,1.12) rotate(3deg)}}' +
    '.foam{stroke-dasharray:40 30;animation:ep-foam 1.2s linear infinite}.foam.f2{animation-duration:.9s}@keyframes ep-foam{to{stroke-dashoffset:-70}}' +
    '.bob{animation:ep-bob 2.4s ease-in-out infinite}.bob.b2{animation-delay:-1.1s}@keyframes ep-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(7px)}}' +
    '.shake{animation:ep-shake .14s linear infinite alternate;transform-box:fill-box;transform-origin:center bottom}@keyframes ep-shake{from{transform:rotate(-7deg)}to{transform:rotate(7deg)}}' +
    '.flap{animation:ep-flapsole .5s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:right top}@keyframes ep-flapsole{from{transform:rotate(0)}to{transform:rotate(16deg)}}';
  var st2 = document.createElement('style'); st2.textContent = css2; document.head.appendChild(st2);

  function palm(x, y, s, lean) {
    var l = lean || 0, fr = '';
    [[-150, -26], [-110, -60], [-40, -84], [30, -80], [100, -52], [150, -20]].forEach(function (p, i) {
      fr += '<path d="M0 0Q' + (p[0] * 0.5) + ' ' + (p[1] - 40) + ' ' + p[0] + ' ' + (p[1] + 40) + 'Q' + (p[0] * 0.45) + ' ' + (p[1] - 6) + ' 0 0Z" fill="' + (i % 2 ? '#3f8a5c' : '#4c9a66') + '"' + o(4) + '/>';
    });
    return '<g transform="translate(' + x + ',' + y + ') scale(' + s + ')">' +
      '<path d="M-14 0Q' + (l * 0.5 - 16) + ' -160 ' + l + ' -300L' + (l + 18) + ' -296Q' + (l * 0.5 + 12) + ' -160 14 0Z" fill="#9a7b4f"' + o(4) + '/>' +
      '<g stroke="#7a5a3c" stroke-width="4" opacity=".6"><path d="M-12-60h24M' + (l * 0.2 - 12) + ' -120h24M' + (l * 0.45 - 10) + ' -180h22M' + (l * 0.7 - 6) + ' -240h20"/></g>' +
      '<g transform="translate(' + (l + 9) + ',-298)"><g class="sway s2">' + fr + '<circle cx="-8" cy="6" r="9" fill="#7a5a3c"/><circle cx="8" cy="8" r="9" fill="#7a5a3c"/></g></g></g>';
  }
  /* A thick wall of jungle across the stage with its foot at y. seed changes the pattern. */
  function jungle(y, seed, dark) {
    var s = '', g = dark ? ['#2a5a3e', '#2f6647', '#356f4e'] : ['#3f8a5c', '#357a52', '#4c9a66'];
    for (var i = 0; i < 22; i++) {
      var x = -40 + i * 78 + ((i * 37 + (seed || 0) * 53) % 40), r = 70 + ((i * 29 + (seed || 0) * 17) % 60);
      s += '<circle cx="' + x + '" cy="' + (y - r * 0.55) + '" r="' + r + '" fill="' + g[i % 3] + '"/>';
    }
    s += '<rect x="-10" y="' + (y - 40) + '" width="1620" height="60" fill="' + g[1] + '"/>';
    for (var j = 0; j < 9; j++) {
      var vx = 60 + j * 180 + ((j * 41 + (seed || 0) * 7) % 60);
      s += '<path d="M' + vx + ' ' + (y - 170) + 'q-14 50 6 90t-4 70" fill="none" stroke="#2a5a3e" stroke-width="5" stroke-linecap="round" opacity=".7"/>';
    }
    return s;
  }
  /* A river band between y0 and y1 with moving ripples. */
  function river(y0, y1, n) {
    return '<rect x="-10" y="' + y0 + '" width="1620" height="' + (y1 - y0) + '" fill="url(#g-river)"/>' + waves(y0 + 24, y1 - 24, n || 4, '#a8ddd2');
  }
  /* A dugout canoe, waterline at y=0, drawn in two halves so people sit between them. len is half its length. */
  function canoeBack(len) { len = len || 220; return '<path d="M' + (-len) + '-26C' + (-len * 0.8) + '-44 ' + (len * 0.8) + '-44 ' + len + '-26Z" fill="#6b3f22"' + o() + '/>'; }
  function canoeFront(len) {
    len = len || 220;
    return '<path d="M' + (-len - 14) + '-32C' + (-len * 0.6) + '-24 ' + (len * 0.6) + '-24 ' + (len + 14) + '-32C' + (len * 0.86) + ' 10 ' + (len * 0.5) + ' 22 0 22C' + (-len * 0.5) + ' 22 ' + (-len * 0.86) + ' 10 ' + (-len - 14) + '-32Z" fill="#9a6236"' + o() + '/>' +
      '<path d="M' + (-len * 0.8) + '-8C' + (-len * 0.3) + ' 0 ' + (len * 0.3) + ' 0 ' + (len * 0.8) + '-8" fill="none" stroke="#6b3f22" stroke-width="5" stroke-linecap="round" opacity=".7"/>';
  }
  /* A paddler sitting in a canoe (only the top half shows). n picks the shirt and skin. */
  function paddler(n, id) {
    var skins = ['#a8703f', '#8a5a3c', '#c68a5e'], shirts = ['#f2e6d0', '#5b7bd5', '#e4573d'];
    var sk = skins[n % 3], sh = shirts[n % 3];
    return '<g' + (id ? ' id="' + id + '"' : '') + ' class="paddler">' +
      '<g transform="translate(-6,-92)"><g class="oar"><path d="M0 0L-56 112" stroke="' + INK + '" stroke-width="12" stroke-linecap="round"/><path d="M0 0L-56 112" stroke="#c9a66b" stroke-width="5" stroke-linecap="round"/>' +
      '<ellipse cx="-62" cy="124" rx="12" ry="26" transform="rotate(26 -62 124)" fill="#c9a66b"' + o(4) + '/></g></g>' +
      '<path d="M-30 0V-92Q-30-112 0-112Q30-112 30-92V0Z" fill="' + sh + '"' + o(4.5) + '/>' +
      '<circle cx="0" cy="-138" r="28" fill="' + sk + '"' + o(4.5) + '/>' +
      '<circle cx="-9" cy="-140" r="3.8" fill="' + INK + '"/><circle cx="9" cy="-140" r="3.8" fill="' + INK + '"/><path d="M-8-126q8 6 16 0" fill="none"' + o(3) + '/>' +
      '<path d="M-46-158Q0-150 46-158Q36-166 26-166Q20-196 0-196Q-20-196-26-166Q-36-166-46-158Z" fill="#e9cf8a"' + o(4) + '/></g>';
  }
  /* Kermit's surveying pole: red and white stripes with a disk on top. Base at (0,0). */
  function pole(id) {
    var s = '<g id="' + id + '"><rect x="-45" y="-310" width="90" height="320" fill="#000" opacity="0"/>' +   // a finger-sized tap area
      '<rect x="-8" y="-250" width="16" height="250" fill="#fff8ea"' + o(4) + '/>';
    for (var y = -250; y < 0; y += 50) s += '<rect x="-8" y="' + y + '" width="16" height="25" fill="#e4573d"/>';
    return s + '<rect x="-8" y="-250" width="16" height="250" fill="none"' + o(4) + '/>' +
      '<circle cx="0" cy="-272" r="26" fill="#fff8ea"' + o(4) + '/><path d="M0-298A26 26 0 0 1 0-246Z" fill="#e4573d"/><circle cx="0" cy="-272" r="26" fill="none"' + o(4) + '/></g>';
  }
  /* Rondon's surveying compass on a tripod. Feet at (0,0). */
  function tripod(id) {
    return '<g id="' + id + '"><path d="M0-150L-46 0M0-150L46 0M0-150L6 0" stroke="#7a5a3c" stroke-width="9" stroke-linecap="round"/>' +
      '<rect x="-30" y="-182" width="60" height="34" rx="6" fill="#c9a66b"' + o(4) + '/><circle cx="0" cy="-165" r="11" fill="#dff3f7"' + o(3) + '/>' +
      '<rect x="22" y="-178" width="26" height="14" rx="4" fill="#2b2a33"/></g>';
  }
  function rock(x, y, s, c) {
    return '<path transform="translate(' + x + ',' + y + ') scale(' + (s || 1) + ')" d="M-60 0Q-64-40-30-54Q0-70 34-52Q64-36 60 0Z" fill="' + (c || '#8f8a85') + '"' + o(4.5) + '/>';
  }
  function campfire(id) {
    return '<g id="' + id + '"><path d="M-60 0L50-26M-50-26L60 0" stroke="' + INK + '" stroke-width="20" stroke-linecap="round"/><path d="M-60 0L50-26M-50-26L60 0" stroke="#7a4a2a" stroke-width="12" stroke-linecap="round"/>' +
      '<g class="flicker"><path d="M0-14C-40-24-44-70-14-104C-12-80 0-76 6-92C30-66 40-30 0-14Z" fill="#f2833a"' + o(4) + '/></g>' +
      '<g class="flicker f2"><path d="M0-18C-20-24-22-50-6-66C-2-52 6-52 10-60C20-46 20-26 0-18Z" fill="#ffd23c"/></g></g>';
  }
  function tent(x, y, s) {
    return '<g transform="translate(' + x + ',' + y + ') scale(' + (s || 1) + ')"><path d="M-150 0L0-190 150 0Z" fill="#e9dcbc"' + o() + '/>' +
      '<path d="M-40 0L0-190 40 0Z" fill="#6b5a44"' + o(4) + '/><path d="M0-190L0-214" stroke="' + INK + '" stroke-width="6"/></g>';
  }
  function stars(n, maxY) {
    var s = '<g fill="#fff8ea">';
    for (var i = 0; i < n; i++) {
      var x = (i * 167 + 40) % 1600, y = 30 + (i * 89) % (maxY || 320), r = 2.5 + (i % 3) * 1.5;
      s += '<circle class="' + (i % 4 ? '' : 'twinkle') + '" cx="' + x + '" cy="' + y + '" r="' + r + '"/>';
    }
    return s + '</g>';
  }
  function moon(x, y, r) {
    return '<g transform="translate(' + x + ',' + y + ')"><circle r="' + (r * 1.6) + '" fill="#fff8ea" opacity=".12"/><circle r="' + r + '" fill="#fff3c4"/><circle cx="' + (r * 0.4) + '" cy="' + (-r * 0.3) + '" r="' + (r * 0.85) + '" fill="#2f3d68"/></g>';
  }
  /* Sagamore Hill: the Roosevelts' big shingled house on its hill. Base centre at (0,0). */
  function sagamore() {
    return '<rect x="-230" y="-200" width="460" height="200" fill="#b98a5e"' + o() + '/>' +
      '<rect x="-230" y="-90" width="460" height="90" fill="#a8693f"' + o() + '/>' +
      '<path d="M-260-200L-140-320L-20-200Z" fill="#6b4a3a"' + o() + '/><path d="M-40-200L90-330L250-200Z" fill="#6b4a3a"' + o() + '/>' +
      '<path d="M-200-200L-140-260L-80-200Z" fill="#b98a5e"' + o(4) + '/><path d="M40-200L90-250L150-200Z" fill="#b98a5e"' + o(4) + '/>' +
      '<rect x="150" y="-370" width="28" height="70" fill="#a8693f"' + o(4) + '/><rect x="-170" y="-330" width="26" height="60" fill="#a8693f"' + o(4) + '/>' +
      [-180, -100, 20, 100, 170].map(function (x) { return '<rect x="' + (x - 16) + '" y="-176" width="32" height="40" fill="#fff8ea"' + o(3.5) + '/><path d="M' + x + '-176v40M' + (x - 16) + '-156h32" stroke="' + INK + '" stroke-width="2.5"/>'; }).join('') +
      '<path d="M-250-96H250L236-116H-236Z" fill="#fff8ea"' + o(4) + '/>' +
      [-220, -130, -40, 50, 140, 220].map(function (x) { return '<rect x="' + (x - 6) + '" y="-96" width="12" height="96" fill="#fff8ea"' + o(3) + '/>'; }).join('') +
      '<rect x="-22" y="-70" width="44" height="70" fill="#5a3b28"' + o(4) + '/>';
  }
  function haystack(id) {
    return '<g id="' + id + '"><path d="M-130 0C-140-90-90-170 0-176C90-170 140-90 130 0Z" fill="#e8c35a"' + o() + '/>' +
      '<path d="M-90-40q20-30 10-70M-40-20q10-50 0-110M20-30q10-40-6-100M70-40q16-30 6-70M-110-80q30-10 40-40M60-140q20 10 40 40" fill="none" stroke="#c99a2e" stroke-width="5" stroke-linecap="round"/></g>';
  }
  function fence(id, w) {
    w = w || 220;
    return '<g id="' + id + '"><rect x="' + (-w / 2) + '" y="-110" width="' + w + '" height="18" rx="5" fill="#e9dcc0"' + o(4) + '/><rect x="' + (-w / 2) + '" y="-60" width="' + w + '" height="18" rx="5" fill="#e9dcc0"' + o(4) + '/>' +
      '<rect x="' + (-w / 2) + '" y="-140" width="22" height="144" rx="5" fill="#e9dcc0"' + o(4) + '/><rect x="' + (w / 2 - 22) + '" y="-140" width="22" height="144" rx="5" fill="#e9dcc0"' + o(4) + '/>' +
      '<rect x="-11" y="-140" width="22" height="144" rx="5" fill="#e9dcc0"' + o(4) + '/></g>';
  }
  function newspaper(id, head) {
    var s = '<g id="' + id + '" style="opacity:0"><rect x="-220" y="-150" width="440" height="300" rx="6" fill="#fbf5ea"' + o(6) + '/>' +
      '<text x="0" y="-104" text-anchor="middle" font-size="24" font-weight="800" fill="' + INK + '" letter-spacing="4">THE DAILY NEWS</text>' +
      '<path d="M-200-90H200" stroke="' + INK + '" stroke-width="4"/>' +
      '<text x="0" y="-34" text-anchor="middle" font-size="56" font-weight="900" fill="#b3261e">' + head + '</text>';
    for (var r = 0; r < 6; r++) s += '<path d="M-196 ' + (r * 22 + 10) + 'H-20M20 ' + (r * 22 + 10) + 'H196" stroke="#9a9db0" stroke-width="7" stroke-linecap="round"/>';
    return s + '</g>';
  }
  /* A parchment map of Brazil with the unmapped river. Children ids: #mapriver (dotted, pathLength 100), #mapq, #maplabel. */
  function brazilMap(id) {
    return '<g id="' + id + '"><rect x="-300" y="-220" width="600" height="440" rx="14" fill="#f3e3bf"' + o(7) + '/>' +
      '<path d="M-200-150C-120-200 20-190 120-150C220-110 250-40 210 40C180 110 100 130 60 190C10 180-40 160-80 110C-130 60-220 40-240-30C-260-90-250-120-200-150Z" fill="#9fcf8a"' + o(5) + '/>' +
      '<path d="M-200-60C-120-80-40-70 40-90C100-100 160-80 200-60" fill="none" stroke="#3d8fb0" stroke-width="9" stroke-linecap="round"/>' +
      '<path id="mapriver" d="M-60 120C-70 60-40 10-50-40C-56-70-40-80-36-88" fill="none" stroke="#3d8fb0" stroke-width="8" stroke-linecap="round" stroke-dasharray="4 16"/>' +
      '<text id="mapq" x="10" y="40" font-size="70" font-weight="900" fill="#b3261e">?</text>' +
      '<g id="maplabel" style="opacity:0"><rect x="-10" y="40" width="250" height="52" rx="10" fill="#fff8ea"' + o(4) + '/>' +
      '<text x="115" y="76" text-anchor="middle" font-size="30" font-weight="900" fill="' + INK + '">Rio Roosevelt</text></g>' +
      '<text x="0" y="-180" text-anchor="middle" font-size="34" font-weight="900" fill="#6b4a3a" letter-spacing="3">BRAZIL</text></g>';
  }
  /* A floating box of supplies. */
  function crate(id) {
    return '<g id="' + id + '"><rect x="-40" y="-56" width="80" height="56" rx="4" fill="#c9a66b"' + o(4.5) + '/><path d="M-40-28h80M-12-56v56" stroke="#8a5a3a" stroke-width="4"/></g>';
  }
  /* A worn-out boot with its sole flapping. */
  function oldBoot(id) {
    return '<g id="' + id + '"><path d="M-30-90H12V-30L50-24Q62-20 60 0H-30Z" fill="#5a3b28"' + o(4.5) + '/>' +
      '<g class="flap"><path d="M-32 0H60Q60 14 40 16H-30Z" fill="#33261f"' + o(4) + '/></g>' +
      '<circle cx="-6" cy="-50" r="7" fill="#efc4a0"' + o(3) + '/><path d="M-26-80h34" stroke="#c9a66b" stroke-width="4"/></g>';
  }
  /* A clothesline pole pair with Teddy's long underpants. Leg ids: #undiesL, #undiesR. */
  function undies(x, y) {
    return '<g transform="translate(' + x + ',' + y + ')"><path d="M-120 0V-220M120 0V-220" stroke="#7a5a3c" stroke-width="10" stroke-linecap="round"/>' +
      '<path d="M-120-210Q0-190 120-210" fill="none" stroke="#e9dcc0" stroke-width="4"/>' +
      '<g transform="translate(0,-200)"><path d="M-44 0H44L40 46H-40Z" fill="#f2e6d0"' + o(4) + '/>' +
      '<g id="undiesL"><path d="M-40 40L-6 46L-12 150H-40Z" fill="#f2e6d0"' + o(4) + '/></g>' +
      '<g id="undiesR"><path d="M40 40L6 46L12 150H40Z" fill="#f2e6d0"' + o(4) + '/></g>' +
      '<path d="M-30 0v-6M30 0v-6" stroke="#c9a66b" stroke-width="8" stroke-linecap="round"/></g></g>';
  }
  var ICON_WAIT = '<g transform="translate(0,-30)"><path d="M-120 30H120" stroke="#3d8fb0" stroke-width="10" stroke-linecap="round"/><path d="M-130 30Q-140-30-100-40H-60" fill="#6aa84f"' + o(4) + '/>' +
    '<path d="M-70 20H70C66 36 40 44 0 44C-40 44-66 36-70 20Z" fill="#9a6236"' + o(4) + '/><path d="M-70 20Q-90 0-120-10" fill="none" stroke="' + INK + '" stroke-width="4"/>' +
    '<path d="M60-70h-20v40h20zM20-70v40" fill="#fff8ea"' + o(4) + '/><path d="M50-60v30M40-60v30" stroke="' + INK + '" stroke-width="0"/>' +
    '<g transform="translate(70,-46)"><path d="M-16 24V-6q0-10 8-10t8 10v-14q0-10 8-10t8 10v14q0-8 8-8t8 8v26q0 18-24 18h-8q-16 0-16-18z" fill="#fff8ea"' + o(4) + '/></g></g>';
  var ICON_GO = '<g transform="translate(0,-30)"><path d="M-130 0H20" stroke="#3d8fb0" stroke-width="14" stroke-linecap="round"/><path d="M20 0Q40 0 40 30V60" stroke="#a8ddd2" stroke-width="18" stroke-linecap="round" fill="none"/>' +
    '<g transform="translate(0,-10) rotate(30)"><path d="M-70 0H70C66 16 40 24 0 24C-40 24-66 16-70 0Z" fill="#9a6236"' + o(4) + '/></g>' +
    '<g fill="#fff8ea"' + o(3) + '><circle cx="50" cy="56" r="12"/><circle cx="74" cy="44" r="9"/><circle cx="28" cy="50" r="8"/></g></g>';

  function choice(id, x, y, color, label, icon, s) {
    return '<g transform="translate(' + x + ',' + y + ') scale(' + (s || 1) + ')"><g id="' + id + '" class="choice" style="opacity:0"><g class="pulse">' +
      '<rect x="-170" y="-96" width="340" height="192" rx="40" fill="' + color + '"' + o(8) + '/>' + icon +
      '<text x="0" y="68" text-anchor="middle" font-size="44" font-weight="900" fill="' + INK + '">' + label + '</text></g></g></g>';
  }
  var ICON_STAR = '<path d="M0-78l15 32 35 5-26 24 7 35-31-17-31 17 7-35-26-24 35-5z" fill="#fff8ea"' + o() + '/>';
  var ICON_HMM = '<circle cy="-34" r="42" fill="#fff8ea"' + o() + '/><path d="M-26-50l18 6M8-52h20" stroke="' + INK + '" stroke-width="6" stroke-linecap="round"/><circle cx="-16" cy="-36" r="5" fill="' + INK + '"/><circle cx="18" cy="-36" r="5" fill="' + INK + '"/><path d="M-14-14q16-8 30 2" fill="none"' + o(5) + '/>';
  var ICON_BOTH = '<path d="M-44-74l10 22 24 3-18 16 5 24-21-12-21 12 5-24-18-16 24-3z" fill="#fff8ea"' + o(4) + '/><circle cx="40" cy="-36" r="30" fill="#fff8ea"' + o(4) + '/><path d="M22-48l12 4M46-50h14" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/><circle cx="30" cy="-38" r="4" fill="' + INK + '"/><circle cx="52" cy="-38" r="4" fill="' + INK + '"/><path d="M30-22q10-6 20 2" fill="none"' + o(4) + '/><text x="-2" y="-28" text-anchor="middle" font-size="40" font-weight="900" fill="' + INK + '">+</text>';

  function button(id, x, y, w, color, label) {
    return '<g transform="translate(' + x + ',' + y + ')"><g id="' + id + '" class="choice" style="opacity:0"><rect x="' + (-w / 2) + '" y="-46" width="' + w + '" height="92" rx="46" fill="' + color + '"' + o(7) + '/>' +
      '<text x="0" y="15" text-anchor="middle" font-size="42" font-weight="900" fill="' + INK + '">' + label + '</text></g></g>';
  }
  /* The three buttons every end card has, in one row centred at height y. They start hidden; the end scene pops
   * them in and wires them: #againBtn → k.restart(), #homeBtn → k.home(), #grownBtn → k.notes(). See the template. */
  function endButtons(y) {
    return button('againBtn', 380, y, 330, '#ffd23c', 'Play again') +
      button('homeBtn', 760, y, 370, '#c6e6a8', 'More stories') +
      button('grownBtn', 1180, y, 410, '#bfe3ee', 'For grown-ups');
  }
  /* Bob's big idea: a beach with a tall tower. */
  function idea() {
    return '<g id="idea" style="opacity:0"><circle cx="-150" cy="150" r="14" fill="#fff"' + o(4) + '/><circle cx="-116" cy="112" r="22" fill="#fff"' + o(4) + '/>' +
      '<path d="M-150 40q-70-10-56-76q-30-70 44-96q30-70 108-40q62-52 122 4q78-12 86 62q52 40 8 96q-10 62-78 50q-50 44-108 10q-70 34-126-10z" fill="#fff"' + o() + '/>' +
      '<path d="M-150 20q160 26 290-6l-6 28q-140 30-280 2z" fill="#f3dfa8"/><path d="M-160 8q170 24 300-10" fill="none" stroke="#63bcd4" stroke-width="12" stroke-linecap="round"/>' +
      '<path d="M-14 24V-130l20-36 20 36V24z" fill="#e9c9a6"' + o(4) + '/><path d="M-14-96h40M-14-40h40" stroke="' + INK + '" stroke-width="3"/><path d="M-6-166h24l-12-30z" fill="#2f8f8a"' + o(3) + '/>' +
      '<g transform="translate(-90,22) scale(.34)">' + '<path d="M0 0v-190" stroke="' + INK + '" stroke-width="12"/><path d="M-130-170q130-120 260 0z" fill="#e4573d"' + o(9) + '/></g>' +
      '<g transform="translate(86,14) scale(.34)">' + '<path d="M0 0v-190" stroke="' + INK + '" stroke-width="12"/><path d="M-130-170q130-120 260 0z" fill="#ffd23c"' + o(9) + '/></g></g>';
  }

  /* ================================================================ Episode 3: aircraft ==========
   * All planes face RIGHT, wheels or floats rest on y = 0. A propeller is <g class="prop">; add class "spin" to it
   * (k.cls(el, 'spin')) and it blurs. Flip a plane with the last argument of ART.put(). */
  var st3 = document.createElement('style');
  st3.textContent =
    '.prop{transform-box:fill-box;transform-origin:center}.prop.spin{animation:ep-prop .09s linear infinite alternate}' +
    '@keyframes ep-prop{from{transform:scaleX(1)}to{transform:scaleX(.14)}}' +
    '.scarf{animation:ep-scarf 1.3s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:left center}' +
    '@keyframes ep-scarf{from{transform:rotate(-5deg)}to{transform:rotate(8deg)}}' +
    '.turn{animation:ep-turn 7s linear infinite;transform-box:fill-box;transform-origin:center}.turn.fast{animation-duration:.9s}' +
    '@keyframes ep-turn{to{transform:rotate(360deg)}}' +
    '.swish .tail{animation:ep-swish 2.2s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:top center}' +
    '@keyframes ep-swish{from{transform:rotate(-12deg)}to{transform:rotate(14deg)}}' +
    '.fly-wobble{animation:ep-fly 2.8s ease-in-out infinite alternate}@keyframes ep-fly{from{transform:translateY(-8px) rotate(-1.5deg)}to{transform:translateY(8px) rotate(1.5deg)}}' +
    '.peck .beakbob{animation:ep-peck .9s ease-in-out infinite;transform-box:fill-box;transform-origin:center bottom}' +
    '@keyframes ep-peck{0%,60%,100%{transform:rotate(0)}75%{transform:rotate(26deg)}}' +
    '.spout{animation:ep-spout 3.4s ease-out infinite;transform-box:fill-box;transform-origin:center bottom}' +
    '@keyframes ep-spout{0%{transform:scale(.2);opacity:0}15%{opacity:.95}45%{transform:scale(1);opacity:.9}100%{transform:scale(1.1);opacity:0}}';
  document.head.appendChild(st3);

  function wheel(x, r) {
    return '<g transform="translate(' + x + ',' + (-r) + ')"><circle r="' + r + '" fill="#2b2a33"/><circle r="' + (r * 0.55) + '" fill="#c9c4b8"' + o(3) + '/><circle r="' + (r * 0.14) + '" fill="#2b2a33"/></g>';
  }
  function propeller(x, y, len, color) {
    return '<g transform="translate(' + x + ',' + y + ')"><g class="prop"><path d="M-9-' + len + 'Q0-' + (len + 14) + ' 9-' + len + 'L11 ' + len + 'Q0 ' + (len + 14) + '-11 ' + len + 'Z" fill="' + (color || '#6b4a33') + '"' + o(3.5) + '/></g>' +
      '<circle r="13" fill="#c9c4b8"' + o(3.5) + '/></g>';
  }
  /* The Canary: Amelia's yellow Kinner Airster, an open-cockpit biplane. About 600 wide. */
  function planeCanary(Y, D) {
    Y = Y || '#f5c82e'; D = D || '#d9a31c';   // body and nose colours; the ride plane at the air show is blue
    return '<g class="plane">' +
      '<path d="M60-72L36-30M6-72L36-30" stroke="' + INK + '" stroke-width="9" fill="none" stroke-linecap="round"/>' + wheel(36, 34) +
      '<path d="M-252-104L-266-74" stroke="' + INK + '" stroke-width="7" stroke-linecap="round"/>' +
      '<path d="M-250-120L-286-200-212-194-196-130Z" fill="' + Y + '"' + o() + '/><rect x="-304" y="-120" width="76" height="15" rx="7" fill="' + Y + '"' + o(4) + '/>' +
      '<path d="M-90-222V-90M150-222V-90" stroke="' + INK + '" stroke-width="8" stroke-linecap="round"/><path d="M-90-222L150-92M150-222L-90-92" stroke="' + INK + '" stroke-width="3" opacity=".55"/>' +
      '<path d="M196-110C204-148 168-164 112-164L-110-146L-262-122L-262-102L-110-82L112-70C170-68 196-84 196-110Z" fill="' + Y + '"' + o() + '/>' +
      '<rect x="-120" y="-92" width="310" height="22" rx="11" fill="' + Y + '"' + o() + '/>' +
      '<path d="M150-160Q208-150 208-112Q208-76 150-70Z" fill="' + D + '"' + o() + '/>' +
      '<ellipse id="cockpit" cx="-30" cy="-152" rx="56" ry="13" fill="#6b4a33"' + o(4) + '/>' +
      '<rect x="-132" y="-252" width="334" height="30" rx="15" fill="' + Y + '"' + o() + '/>' +
      propeller(214, -112, 92) + '</g>';
  }
  /* The Friendship: the orange Fokker three-engine floatplane of 1928. About 900 wide. */
  function planeFriendship() {
    var B = '#f08a2c', M = '#9aa3a8', win = '';
    for (var i = 0; i < 6; i++) win += '<circle cx="' + (-250 + i * 62) + '" cy="-190" r="14" fill="#bfe3ee"' + o(3.5) + '/>';
    return '<g class="plane">' +
      '<path d="M-120-62L-96-124M120-62L96-124M-10-56L0-120" stroke="' + INK + '" stroke-width="9" fill="none" stroke-linecap="round"/>' +
      '<path d="M-260-40C-170-62 170-62 260-40C264-8 244 0 208 0H-208C-244 0-264-8-260-40Z" fill="#d8d3c8"' + o() + '/>' +
      '<path d="M-420-190L-470-306-370-240Z" fill="' + B + '"' + o() + '/><rect x="-436" y="-192" width="96" height="18" rx="8" fill="' + B + '"' + o(4) + '/>' +
      '<path d="M334-166C338-216 274-246 198-248L-180-244C-300-240-380-212-432-188L-432-168C-380-156-300-126-180-124L198-118C284-114 330-122 334-166Z" fill="' + B + '"' + o() + '/>' +
      win + '<path d="M244-234h62l20 40h-82z" fill="#bfe3ee"' + o(3.5) + '/>' +
      '<text x="-90" y="-132" font-size="44" font-weight="900" fill="#fff8ea" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round" paint-order="stroke">Friendship</text>' +
      '<path d="M-150-256V-244M170-256V-244" stroke="' + INK + '" stroke-width="10"/>' +
      '<rect x="-250" y="-296" width="540" height="42" rx="20" fill="' + B + '"' + o() + '/>' +
      '<rect x="60" y="-318" width="120" height="62" rx="28" fill="' + M + '"' + o() + '/>' + propeller(188, -287, 78, '#4f3220') +
      '<path d="M300-212Q356-204 356-166Q356-128 300-120Z" fill="' + M + '"' + o() + '/>' + propeller(366, -166, 104, '#4f3220') + '</g>';
  }
  /* The Vega: Amelia's red single-engine plane for the 1932 solo flight ("Little Red Bus"). About 520 wide. */
  function planeVega() {
    var R = '#c8352b', G = '#e8b830';
    return '<g class="plane">' +
      '<path d="M46-84L30-34M-8-84L30-34" stroke="' + INK + '" stroke-width="9" fill="none" stroke-linecap="round"/>' + wheel(30, 32) +
      '<path d="M-262-124L-294-204-226-198-208-138Z" fill="' + R + '"' + o() + '/><rect x="-300" y="-124" width="76" height="15" rx="7" fill="' + R + '"' + o(4) + '/>' +
      '<path d="M212-112C220-152 192-180 132-182C40-184-120-170-262-130L-262-110C-120-82 40-62 132-68C192-72 216-86 212-112Z" fill="' + R + '"' + o() + '/>' +
      '<path d="M204-116C150-108 40-100-250-114" fill="none" stroke="' + G + '" stroke-width="10" stroke-linecap="round"/>' +
      '<path d="M150-178Q230-168 230-112Q230-60 150-62Z" fill="#b8c0c6"' + o() + '/>' +
      '<path d="M30-176h76l14 34H18z" fill="#bfe3ee"' + o(3.5) + '/>' +
      '<path d="M-60-196V-176M110-196V-176" stroke="' + INK + '" stroke-width="10"/>' +
      '<rect x="-130" y="-228" width="320" height="38" rx="19" fill="' + R + '"' + o() + '/><path d="M-120-209H180" stroke="' + G + '" stroke-width="7" stroke-linecap="round"/>' +
      propeller(240, -112, 86) + '</g>';
  }
  /* The Electra: the silver twin-engine plane of the 1937 world flight. About 760 wide. Wheels only if gear is true. */
  function planeElectra(gear) {
    var S = '#d7dde0', Sd = '#aeb8be', win = '';
    for (var i = 0; i < 5; i++) win += '<rect x="' + (-120 + i * 64) + '" y="-146" width="36" height="28" rx="9" fill="#bfe3ee"' + o(3.5) + '/>';
    return '<g class="plane">' +
      (gear ? '<path d="M100-58L100-34" stroke="' + INK + '" stroke-width="10"/>' + wheel(100, 34) : '') +
      '<path d="M-440-100L-470-210-376-166Z" fill="' + S + '"' + o() + '/><path d="M-420-100L-452-196-400-168Z" fill="' + Sd + '"/><rect x="-448" y="-108" width="110" height="16" rx="8" fill="' + S + '"' + o(4) + '/>' +
      '<path d="M300-100C310-150 250-178 170-178L-200-170C-300-166-380-136-440-102L-440-88C-380-70-300-56-200-54L170-52C250-50 296-60 300-100Z" fill="' + S + '"' + o() + '/>' +
      '<path d="M-440-96C-300-84 0-76 300-92" fill="none" stroke="#2f6b8f" stroke-width="8"/>' +
      win + '<path d="M214-172h72l22 40h-94z" fill="#bfe3ee"' + o(3.5) + '/>' +
      '<rect x="-150" y="-92" width="320" height="30" rx="15" fill="#c1cad0"' + o() + '/>' +
      '<rect x="36" y="-128" width="176" height="66" rx="30" fill="' + Sd + '"' + o() + '/>' + propeller(222, -96, 96) + '</g>';
  }
  /* The rusty airplane Amelia saw at a fair at ten. About 420 wide. #fairwheel can roll away. */
  function planeFair() {
    var W = '#a8693c', R = '#8f4a2a';
    return '<g class="plane">' +
      '<path d="M-110-70V-170M70-70V-170" stroke="' + R + '" stroke-width="9" stroke-linecap="round"/><path d="M-110-170L70-72M70-170L-110-72" stroke="' + INK + '" stroke-width="2.5" opacity=".6"/>' +
      '<rect x="-190" y="-86" width="330" height="20" rx="9" fill="' + W + '"' + o(4) + '/>' +
      '<rect x="-200" y="-190" width="350" height="22" rx="10" fill="' + W + '"' + o(4) + '/>' +
      '<path d="M-188-176H-250L-262-150M-190-100L-270-110" fill="none" stroke="' + R + '" stroke-width="7" stroke-linecap="round"/><rect x="-282" y="-132" width="36" height="16" rx="6" fill="' + W + '"' + o(3.5) + '/>' +
      '<path d="M-250-120C-170-132 60-150 150-134C160-126 160-108 150-100C60-90-170-96-250-112Z" fill="#b87b4a"' + o(4) + '/>' +
      '<path d="M-60-146h40v22h-40z" fill="#5a3b28"/>' +
      '<g class="prop"><path d="M156-170Q166-182 176-170L174-92Q166-82 158-92Z" fill="#6b4a33"' + o(3) + '/></g>' +
      '<g transform="translate(-6,-24)"><g id="fairwheel"><circle r="24" fill="#4a3428"' + o(3.5) + '/><circle r="9" fill="#a8693c"/><path d="M-24 0h48M0-24v48" stroke="#a8693c" stroke-width="3"/></g></g>' +
      '<path d="M-20-84L-14-48M-8-84L-14-48" stroke="' + R + '" stroke-width="7"/>' +
      '<path d="M-150-66l12 8M30-190l8 10M100-86l-10 10" stroke="#5a3b28" stroke-width="5" stroke-linecap="round"/></g>';
  }
  /* A folded paper plane, about 120 wide, nose to the right. */
  function paperPlane(c) {
    return '<path d="M0 0L122-26 30 14Z" fill="' + (c || '#fff8ea') + '"' + o(4) + '/><path d="M30 14L122-26 50 30Z" fill="#e6dcc4"' + o(4) + '/><path d="M30 14L40-4" stroke="' + INK + '" stroke-width="3"/>';
  }

  /* ================================================================ Episode 3: Kansas ============ */
  /* The grandparents' house in Atchison: white, steep green roof, porch. About 440 wide, bottom-left at (0,0). */
  function farmhouse() {
    return '<rect x="40" y="-250" width="360" height="250" fill="#fbf5ea"' + o() + '/>' +
      '<path d="M10-246L220-400 430-246Z" fill="#4d8a6a"' + o() + '/><rect x="300" y="-420" width="40" height="80" fill="#a8694c"' + o(4) + '/><rect x="294" y="-430" width="52" height="16" rx="4" fill="#8a5238"' + o(4) + '/>' +
      '<circle cx="220" cy="-290" r="22" fill="#dff3f7"' + o(4) + '/><path d="M198-290h44M220-312v44" stroke="' + INK + '" stroke-width="3"/>' +
      '<rect x="78" y="-210" width="70" height="96" rx="6" fill="#dff3f7"' + o(4.5) + '/><path d="M113-210v96M78-162h70" stroke="' + INK + '" stroke-width="3.5"/>' +
      '<rect x="292" y="-210" width="70" height="96" rx="6" fill="#dff3f7"' + o(4.5) + '/><path d="M327-210v96M292-162h70" stroke="' + INK + '" stroke-width="3.5"/>' +
      '<rect x="62" y="-216" width="16" height="108" rx="4" fill="#4d8a6a"' + o(3.5) + '/><rect x="148" y="-216" width="16" height="108" rx="4" fill="#4d8a6a"' + o(3.5) + '/>' +
      '<rect x="274" y="-216" width="16" height="108" rx="4" fill="#4d8a6a"' + o(3.5) + '/><rect x="362" y="-216" width="16" height="108" rx="4" fill="#4d8a6a"' + o(3.5) + '/>' +
      '<rect x="176" y="-130" width="88" height="130" rx="8" fill="#8a5238"' + o() + '/><circle cx="248" cy="-64" r="6" fill="#e2b93b"/>' +
      '<rect x="20" y="-18" width="400" height="18" fill="#e6dcc4"' + o(4) + '/>';
  }
  /* A tool shed, about 380 wide and 250 tall, bottom-left at (0,0). The roof edge on the right is at (390,-256). */
  function shed() {
    var planks = '';
    for (var i = 1; i < 9; i++) planks += '<path d="M' + (i * 42) + '-246V0" stroke="#6b4228" stroke-width="3" opacity=".55"/>';
    return '<rect x="4" y="-246" width="376" height="246" fill="#b07a4a"' + o() + '/>' + planks +
      '<rect x="-10" y="-270" width="404" height="26" rx="6" fill="#7d5233"' + o() + '/>' +
      '<rect x="140" y="-170" width="110" height="170" rx="6" fill="#8a5a36"' + o(4.5) + '/><path d="M140-170L250 0M250-170L140 0" stroke="#5a3b28" stroke-width="5"/><circle cx="232" cy="-84" r="6" fill="#e2b93b"/>' +
      '<rect x="288" y="-196" width="60" height="50" rx="4" fill="#dff3f7"' + o(4) + '/><path d="M318-196v50" stroke="' + INK + '" stroke-width="3"/>';
  }
  /* A plank ramp from (x0,y0) down to (x1,y1), with props under it. */
  function ramp(x0, y0, x1, y1) {
    var dx = x1 - x0, dy = y1 - y0, L = Math.sqrt(dx * dx + dy * dy), a = Math.atan2(dy, dx) * 180 / Math.PI, s = '';
    for (var t = 0.18; t < 1; t += 0.3) {
      var px = x0 + dx * t, py = y0 + dy * t;
      s += '<path d="M' + px + ' ' + (py + 10) + 'V' + (y1 + 20) + '" stroke="#7d5233" stroke-width="14" stroke-linecap="round"/><path d="M' + px + ' ' + (py + 10) + 'V' + (y1 + 20) + '" stroke="' + INK + '" stroke-width="2" opacity=".4"/>';
    }
    return s + '<g transform="translate(' + x0 + ',' + y0 + ') rotate(' + a.toFixed(2) + ')"><rect x="0" y="0" width="' + L.toFixed(1) + '" height="20" fill="#c9965e"' + o(4.5) + '/>' +
      '<path d="M60 3h30M200 4h40M350 3h26M470 4h36" stroke="#8a5a36" stroke-width="3" stroke-linecap="round" opacity=".7"/></g>';
  }
  /* An empty wooden crate, about 150 wide and 110 tall, bottom centre at (0,0), in two layers so a child can sit inside:
   * crateBack() goes behind the child, crateFront() in front. */
  function crateBack() { return '<rect x="-76" y="-112" width="152" height="112" rx="6" fill="#8a5a36"' + o(4.5) + '/>'; }
  function crateFront() {
    return '<path d="M-76-62H76V-4a6 6 0 0 1-6 6H-70a6 6 0 0 1-6-6Z" fill="#c9965e"' + o(4.5) + '/>' +
      '<path d="M-76-34H76M-26-62V2M26-62V2" stroke="#8a5a36" stroke-width="4"/><rect x="-82" y="-70" width="164" height="14" rx="5" fill="#d9a870"' + o(4) + '/>';
  }
  /* A farm windmill, 330 tall, base centre at (0,0). Wheel group #id has class "turn". */
  function windmill(id) {
    var blades = '';
    for (var i = 0; i < 12; i++) blades += '<path transform="rotate(' + (i * 30) + ')" d="M0-14L-9-96 9-96Z" fill="#f4efe3"' + o(3) + '/>';
    return '<path d="M-60 0L-12-262M60 0L12-262M-44-70H44M-30-150H30" stroke="#8a8f94" stroke-width="9" stroke-linecap="round"/><path d="M-60 0L12-262M60 0L-12-262" stroke="#8a8f94" stroke-width="4"/>' +
      '<g transform="translate(0,-290)"><path d="M0 0L96 16-6 34Z" fill="#c8452f"' + o(3.5) + '/><g id="' + id + '" class="turn">' + blades + '<circle r="14" fill="#8a8f94"' + o(3.5) + '/></g></g>';
  }

  /* ================================================================ Episode 3: the airfield ============ */
  /* A curved-roof hangar, 520 wide and about 330 tall, bottom-left at (0,0). */
  function hangar() {
    var ribs = '';
    for (var i = 1; i < 10; i++) ribs += '<path d="M' + (i * 52) + '-250V0" stroke="#7a8c97" stroke-width="3" opacity=".55"/>';
    return '<path d="M0 0V-250C0-390 520-390 520-250V0Z" fill="#b8c7cf"' + o() + '/>' + ribs +
      '<path d="M80 0V-186C80-232 124-254 168-254H352C396-254 440-232 440-186V0Z" fill="#3a3f4a"' + o() + '/>' +
      '<path d="M96 0V-180C96-214 130-236 170-236H350C390-236 424-214 424-180V0Z" fill="#555c68"/>' +
      '<rect x="150" y="-318" width="220" height="44" rx="8" fill="#fff8ea"' + o(4.5) + '/>' +
      '<text x="260" y="-286" text-anchor="middle" font-size="30" font-weight="900" fill="' + INK + '" letter-spacing="3">AIRFIELD</text>';
  }
  /* A windsock on a pole, 320 tall. */
  function windsock(id) {
    return '<path d="M0 0V-310" stroke="#8a8f94" stroke-width="10" stroke-linecap="round"/>' +
      '<g transform="translate(0,-298)"><g id="' + id + '" class="sway" style="transform-origin:left center"><path d="M0-24L126-12V12L0 24Z" fill="#f2761f"' + o(4) + '/>' +
      '<path d="M34-22v44M70-18v36M104-14v28" stroke="#fff" stroke-width="12"/><path d="M0-24L126-12V12L0 24Z" fill="none"' + o(4) + '/></g></g>';
  }
  /* A brand new brown leather flying jacket on a hanger, 180 tall, hook at (0,0). Parts: .shine (new gloss), .scuff (worn marks,
   * start hidden), .tag (price tag). Tap it and the scene fades the gloss out and the scuffs in. */
  function jacket(id) {
    var L = '#9a6339', Dk = '#5a3320';
    return '<g id="' + id + '"><path d="M0 0V-18" stroke="' + INK + '" stroke-width="6" stroke-linecap="round"/>' +
      '<path d="M-48 40L0 10 48 40" fill="none" stroke="#8a5a36" stroke-width="8" stroke-linecap="round"/>' +
      '<path d="M-54 30L-98 62-112 170-84 174-70 94Z" fill="' + L + '"' + o() + '/><path d="M54 30L98 62 112 170 84 174 70 94Z" fill="' + L + '"' + o() + '/>' +
      '<rect x="-114" y="154" width="32" height="22" rx="7" fill="#c9b78f"' + o(4) + '/><rect x="82" y="154" width="32" height="22" rx="7" fill="#c9b78f"' + o(4) + '/>' +
      '<path d="M-54 30L-30 14 0 34 30 14 54 30 64 162 54 170H-54L-64 162Z" fill="' + L + '"' + o() + '/>' +
      '<rect x="-58" y="146" width="116" height="26" rx="9" fill="#c9b78f"' + o(4) + '/>' +
      '<path d="M0 36V146" stroke="' + Dk + '" stroke-width="5"/>' +
      '<rect x="-46" y="82" width="30" height="26" rx="5" fill="none" stroke="' + Dk + '" stroke-width="4"/><rect x="16" y="82" width="30" height="26" rx="5" fill="none" stroke="' + Dk + '" stroke-width="4"/>' +
      '<path d="M-38 16C-38-10-14-10 0 4C14-10 38-10 38 16C24 32 12 26 0 38C-12 26-24 32-38 16Z" fill="#efe3c8"' + o(4) + '/>' +
      '<g class="scuff" style="opacity:0" fill="' + Dk + '" stroke="' + Dk + '" stroke-linecap="round">' +
      '<ellipse cx="-86" cy="104" rx="14" ry="22" opacity=".45" stroke="none"/><ellipse cx="86" cy="104" rx="14" ry="22" opacity=".45" stroke="none"/>' +
      '<ellipse cx="-30" cy="130" rx="20" ry="12" opacity=".35" stroke="none"/><ellipse cx="34" cy="60" rx="16" ry="10" opacity=".35" stroke="none"/>' +
      '<path d="M-40 70l14 10M22 118l16 6M-70 60l10 16M60 86l12 8M-22 44l8 10" stroke-width="4" fill="none" opacity=".6"/></g>' +
      '<g class="shine" fill="none" stroke="#fff" stroke-linecap="round" opacity=".6"><path d="M-36 60l18 70" stroke-width="9"/><path d="M-90 80l-8 56" stroke-width="7"/><path d="M92 76l8 50" stroke-width="7"/></g>' +
      '<g class="tag"><path d="M10 40L34 96" stroke="' + INK + '" stroke-width="2.5"/><rect x="14" y="92" width="52" height="28" rx="5" fill="#fff8ea"' + o(3.5) + '/>' +
      '<text x="40" y="112" text-anchor="middle" font-size="17" font-weight="900" fill="#b3261e">NEW</text></g></g>';
  }

  /* ================================================================ Episode 3: Newfoundland ============ */
  /* A wooden pier, deck top at y = 0, running from x = 0 to x = len, with legs down into the water. */
  function pier(len) {
    var legs = '';
    for (var x = 40; x < len; x += 130) legs += '<rect x="' + (x - 11) + '" y="10" width="22" height="130" rx="4" fill="#6b4a33"' + o(3.5) + '/>';
    return legs + '<rect x="0" y="0" width="' + len + '" height="26" rx="5" fill="#b07a4a"' + o(4.5) + '/><path d="M' + (len * 0.2) + ' 4v18M' + (len * 0.4) + ' 4v18M' + (len * 0.6) + ' 4v18M' + (len * 0.8) + ' 4v18" stroke="#6b4228" stroke-width="3" opacity=".6"/>';
  }
  /* An iceberg, about 280 wide and 230 tall, waterline at y = 0. */
  function iceberg() {
    return '<path d="M-140 0L-100-70-60-50-14-160 40-92 78-120 140 0Z" fill="#eaf6fb"' + o() + '/>' +
      '<path d="M-14-160L40-92-6-74-34-110Z" fill="#cfe6f0"/><path d="M-100-70L-60-50-70 0-130 0Z" fill="#cfe6f0"/><path d="M78-120L140 0 96 0 66-60Z" fill="#d9ecf4"/>' +
      '<path d="M-130 4Q0 30 140 4" fill="none" stroke="#9fd8ee" stroke-width="6" stroke-linecap="round" opacity=".7"/>';
  }
  /* A whale showing its back, about 420 wide, waterline at y = 0. #spout is the water spout (class "spout"). */
  function whale() {
    return '<path d="M-190 0C-190-70-110-100-20-96C80-92 150-70 190-30C204-14 214 0 214 0Z" fill="#5d7a96"' + o() + '/>' +
      '<path d="M190-30C220-60 250-70 262-102C266-76 292-60 312-76C302-40 262-20 214 0Z" fill="#5d7a96"' + o() + '/>' +
      '<path d="M-160-8C-110-30-40-34 30-24" fill="none" stroke="#8fb0c8" stroke-width="10" stroke-linecap="round" opacity=".7"/>' +
      '<circle cx="-136" cy="-46" r="7" fill="' + INK + '"/><path d="M-176-24q18 12 42 4" fill="none"' + o(3.5) + '/>' +
      '<g class="spout"><path d="M-80-96C-100-140-70-170-82-208M-80-96C-58-140-92-170-76-208M-80-96C-80-130-80-160-80-200" fill="none" stroke="#dff3f7" stroke-width="9" stroke-linecap="round"/>' +
      '<circle cx="-112" cy="-180" r="9" fill="#dff3f7"/><circle cx="-46" cy="-186" r="8" fill="#dff3f7"/><circle cx="-80" cy="-216" r="9" fill="#dff3f7"/></g>';
  }
  /* A bank of fog, about 420 wide and 160 tall, drawn around (0,0). */
  function fogBank() {
    return '<g fill="#eef2f4" opacity=".94"><ellipse cx="0" cy="0" rx="200" ry="60"/><ellipse cx="-110" cy="-26" rx="104" ry="58"/><ellipse cx="60" cy="-46" rx="120" ry="66"/><ellipse cx="150" cy="-10" rx="90" ry="50"/>' +
      '<ellipse cx="-30" cy="30" rx="180" ry="40"/></g><g fill="#dde5ea" opacity=".8"><ellipse cx="-40" cy="36" rx="150" ry="24"/><ellipse cx="110" cy="22" rx="100" ry="20"/></g>';
  }
  /* A burlap sack with a BAGGAGE tag, about 150 tall, bottom centre at (0,0). Parts: #sack tag has class .tag. */
  function sack() {
    return '<path d="M-52 0C-66-50-50-100-32-122L-20-136H20L32-122C50-100 66-50 52 0Z" fill="#c9a874"' + o() + '/>' +
      '<path d="M-24-128Q0-112 24-128" fill="none" stroke="#8a6a3a" stroke-width="7" stroke-linecap="round"/>' +
      '<path d="M-36-80l8 8M-8-52l8 8M24-76l8 8M-24-26l8 8" stroke="#8a6a3a" stroke-width="3.5" stroke-linecap="round"/>' +
      '<g class="tag"><path d="M-10-120L30-70" stroke="' + INK + '" stroke-width="2.5"/><rect x="2" y="-76" width="96" height="30" rx="5" fill="#fff8ea"' + o(3.5) + '/>' +
      '<text x="50" y="-56" text-anchor="middle" font-size="16" font-weight="900" fill="#b3261e">BAGGAGE</text></g>';
  }
  /* A potato with a face (potatoes have eyes), about 56 across, centre at (0,0). */
  function potato() {
    return '<ellipse rx="30" ry="24" fill="#c9a06a"' + o(3.5) + '/><circle cx="-8" cy="-12" r="3" fill="#8a6a3a"/><circle cx="14" cy="8" r="3" fill="#8a6a3a"/>' +
      '<circle cx="-10" cy="-3" r="6.5" fill="#fff"' + o(2.5) + '/><circle cx="10" cy="-3" r="6.5" fill="#fff"' + o(2.5) + '/><circle cx="-9" cy="-2" r="3" fill="' + INK + '"/><circle cx="11" cy="-2" r="3" fill="' + INK + '"/>' +
      '<path d="M-7 10q7 6 14 0" fill="none"' + o(2.5) + '/>';
  }

  /* ================================================================ Episode 3: New York ============ */
  /* An attractive birdcage, about 170 wide and 260 tall, bottom centre at (0,0). #id is the whole cage; the front door is
   * #id + 'Door' (hinged at its left edge, rotate it to open); put a bird behind it. */
  function birdcage(id) {
    var bars = '';
    for (var i = -3; i <= 3; i++) bars += '<path d="M' + (i * 22) + ' -20V-' + (150 - Math.abs(i) * 6) + '" stroke="#c9a24a" stroke-width="5" stroke-linecap="round"/>';
    return '<g id="' + id + '"><ellipse cx="0" cy="-6" rx="92" ry="16" fill="#8a5a36"' + o(4) + '/>' +
      '<path d="M-80-14C-92-110-62-190 0-196C62-190 92-110 80-14Z" fill="#fff" fill-opacity=".18" stroke="#c9a24a" stroke-width="6"/>' + bars +
      '<path d="M-84-60Q0-48 84-60" fill="none" stroke="#c9a24a" stroke-width="5"/>' +
      '<path d="M-70-90L70-90" stroke="#8a5a36" stroke-width="7" stroke-linecap="round"/>' +
      '<g transform="translate(-34,-24)"><g id="' + id + 'Door"><path d="M0 0V-62H68V0Z" fill="#fff" fill-opacity=".2" stroke="#c9a24a" stroke-width="5" stroke-linejoin="round"/><path d="M22 0V-62M44 0V-62" stroke="#c9a24a" stroke-width="3.5"/></g></g>' +
      '<path d="M0-196V-224" stroke="#c9a24a" stroke-width="6" stroke-linecap="round"/><circle cy="-236" r="14" fill="none" stroke="#c9a24a" stroke-width="6"/></g>';
  }

  /* Like waves(), but every row runs past both edges of the 1600-wide stage (and still has room to drift). */
  function wavesWide(y0, y1, n, color) {
    var s = '';
    for (var i = 0; i < n; i++) {
      var y = y0 + (y1 - y0) * i / Math.max(1, n - 1), x = -220 + (i * 137) % 260, reps = Math.ceil((1900 - x) / 120), d = 'M' + x + ' ' + y;
      for (var j = 0; j < reps; j++) d += 'q30-14 60 0t60 0';
      s += '<path class="wave ' + (i % 2 ? 'w2' : '') + '" d="' + d + '" fill="none" stroke="' + (color || '#c9eef6') + '" stroke-width="5" stroke-linecap="round" stroke-dasharray="120 ' + (150 + i * 37) + '" opacity=".75"/>';
    }
    return s;
  }

  /* ------------------------------------------------------- the three little pigs (episode 4) */
  var css4 = '.smoke circle{animation:ep-smoke 3.2s ease-out infinite;transform-box:fill-box;transform-origin:center}.smoke circle:nth-child(2){animation-delay:-1.1s}.smoke circle:nth-child(3){animation-delay:-2.2s}' +
    '@keyframes ep-smoke{0%{transform:translate(0,0) scale(.5);opacity:0}20%{opacity:.8}100%{transform:translate(30px,-130px) scale(1.5);opacity:0}}' +
    '.flutter .wing-l{animation:ep-flapl .25s ease-in-out infinite alternate}.flutter .wing-r{animation:ep-flapr .25s ease-in-out infinite alternate}' +
    '.pendulum{animation:ep-pend 1s ease-in-out infinite alternate;transform-origin:0 0}@keyframes ep-pend{from{transform:rotate(-14deg)}to{transform:rotate(14deg)}}' +
    '.wind path{stroke-dasharray:60 40;animation:ep-wind .5s linear infinite}@keyframes ep-wind{to{stroke-dashoffset:-100}}';
  var st4 = document.createElement('style'); st4.textContent = css4; document.head.appendChild(st4);

  /* The straw house, about 380 wide and 370 tall, bottom centre at (0,0). `inside` is drawn behind the walls and shows
   * through the window (put a pig there). Parts that scenes move: #<id>-back (the dark inside), #<id>-wall, #<id>-roof, #<id>-door. */
  function strawHouse(id, inside) {
    var lines = '';
    for (var x = -140; x <= 140; x += 22) lines += 'M' + x + ' -8q-6-50 2-100t-2-96';
    var fringe = '';
    for (var f = -186; f <= 180; f += 24) fringe += 'M' + f + ' -206l6 30';
    return '<rect id="' + id + '-back" x="-150" y="-212" width="300" height="212" fill="#5a3f26"/>' + (inside || '') +
      '<g id="' + id + '-wall"><path fill-rule="evenodd" d="M-160 0V-214H160V0ZM42-168H124V-92H42Z" fill="#e8c35a"' + o() + '/>' +
      '<path d="' + lines + '" fill="none" stroke="#c99a2e" stroke-width="4" stroke-linecap="round" opacity=".7"/>' +
      '<rect x="36" y="-174" width="94" height="88" rx="6" fill="none" stroke="#b07a2a" stroke-width="9"/><rect x="36" y="-174" width="94" height="88" rx="6" fill="none"' + o(4) + '/>' +
      '<path d="M-170-2H170" stroke="#c99a2e" stroke-width="10" stroke-linecap="round"/></g>' +
      '<g id="' + id + '-door"><rect x="-110" y="-150" width="86" height="150" rx="40" fill="#b8862e"' + o() + '/><path d="M-96-120V-6M-82-134V-6M-68-138V-6M-54-134V-6M-40-120V-6" stroke="#93691f" stroke-width="4"/><circle cx="-38" cy="-70" r="7" fill="#5a3f26"/></g>' +
      '<g id="' + id + '-roof"><path d="M-200-196C-170-260-80-360 0-372C80-360 170-260 200-196C120-180-120-180-200-196Z" fill="#f2cf62"' + o() + '/>' +
      '<path d="M-150-240q60-30 70-110M-90-220q30-60 40-140M-20-212q10-80 10-150M50-214q-6-70-24-150M120-230q-30-50-60-120M170-210q-40-30-70-90" fill="none" stroke="#d9b24a" stroke-width="5" stroke-linecap="round"/>' +
      '<path d="' + fringe + '" stroke="#c99a2e" stroke-width="6" stroke-linecap="round"/>' +
      '<path d="M-8-372q8-30 26-36M8-370q-4-26-20-34" stroke="#e8c35a" stroke-width="6" stroke-linecap="round"/></g>';
  }

  /* The stick house, about 400 wide and 380 tall, bottom centre at (0,0). Gaps everywhere ("natural light"): `inside`
   * shows through them. Parts: #<id>-sticks (walls and roof), #<id>-door (frame and door, which stays standing),
   * #<id>-panel (the door itself, scale sx to swing it). */
  function stickHouse(id, inside) {
    var s = '', h = [196, 210, 188, 214, 200, 192, 216, 204, 186, 0, 0, 0, 0, 198, 212, 190, 206, 214];
    for (var i = 0; i < 18; i++) {
      var x = -170 + i * 20, top = -h[i], lean = ((i * 7) % 5) - 2;
      if (!h[i]) continue;                                   // the door goes here
      if (i >= 13 && i <= 15) { s += stick(x, 0, x + lean, -60) + stick(x + lean, -150, x, top); continue; }   // the window
      s += stick(x, 0, x + lean, top);
    }
    s += stick(-186, -70, 186, -78) + stick(-186, -170, 186, -160);
    var roof = '';
    for (var r = 0; r < 9; r++) roof += stick(-210 + r * 12, -190 - r * 4, 0 + r * 2, -380 + r * 10) + stick(210 - r * 12, -190 - r * 4, 0 - r * 2, -380 + r * 10);
    roof += stick(-150, -250, 150, -256) + stick(-90, -310, 96, -306);
    return (inside || '') +
      '<g id="' + id + '-sticks">' + s + roof + '<path d="M-6-384l14-30M10-382l-4-28" stroke="#7a5a3c" stroke-width="6" stroke-linecap="round"/></g>' +
      '<g id="' + id + '-door">' + stick(-60, 0, -60, -186) + stick(56, 0, 56, -186) + stick(-72, -184, 70, -186) +
      '<g transform="translate(-52,0)"><g id="' + id + '-panel"><rect x="0" y="-176" width="100" height="176" rx="6" fill="#a07a50"' + o(4.5) + '/>' +
      '<path d="M16-170V-6M34-170V-6M52-170V-6M70-170V-6M86-170V-6" stroke="#7a5a3c" stroke-width="4"/><path d="M6-140L94-40" stroke="#7a5a3c" stroke-width="8" stroke-linecap="round"/><circle cx="84" cy="-88" r="7" fill="#e2b93b"' + o(3) + '/></g></g></g>';
  }
  function stick(x0, y0, x1, y1) {
    var d = 'M' + x0 + ' ' + y0 + 'L' + x1 + ' ' + y1;
    return '<path d="' + d + '" stroke="' + INK + '" stroke-width="15" stroke-linecap="round"/><path d="' + d + '" stroke="#9a7650" stroke-width="8" stroke-linecap="round"/>';
  }

  /* The brick house, about 620 wide and 540 tall, bottom centre at (0,0). `inside` shows through the two windows.
   * Parts: #<id>-walls, #<id>-roof, #<id>-chimney (with #<id>-smoke), #<id>-daisy, #<id>-door. The chimney top is at (170,-540). */
  function brickHouse(id, inside) {
    var wall = 'M-260 0V-300H260V0ZM-210-236H-90V-124H-210ZM90-236H210V-124H90Z', rows = '';
    for (var y = -270, k = 0; y < 0; y += 30, k++) {
      rows += 'M-260 ' + y + 'H260';
      for (var x = -260 + (k % 2 ? 30 : 0); x < 260; x += 60) rows += 'M' + x + ' ' + y + 'v30';
    }
    var tiles = '';
    for (var t = 0; t < 6; t++) { var yy = -320 - t * 32, ww = Math.round(300 * (yy + 500) / 204) - 14; tiles += 'M' + (-ww) + ' ' + yy + 'H' + ww; }
    return '<rect x="-250" y="-296" width="500" height="296" fill="#4a3528"/>' + (inside || '') +
      '<g id="' + id + '-chimney"><rect x="140" y="-540" width="64" height="170" fill="#b44a36"' + o() + '/><rect x="130" y="-556" width="84" height="24" rx="4" fill="#9a3c2c"' + o() + '/>' +
      '<g id="' + id + '-smoke" class="smoke" fill="#eef1f4" opacity=".85" pointer-events="none"><circle cx="172" cy="-576" r="20"/><circle cx="172" cy="-576" r="20"/><circle cx="172" cy="-576" r="20"/></g></g>' +
      '<g id="' + id + '-walls"><clipPath id="' + id + '-cp"><path clip-rule="evenodd" d="' + wall + '"/></clipPath>' +
      '<path fill-rule="evenodd" d="' + wall + '" fill="#c8553f"/>' +
      '<path clip-path="url(#' + id + '-cp)" d="' + rows + '" stroke="#e8a08f" stroke-width="4"/>' +
      '<path fill-rule="evenodd" d="' + wall + '" fill="none"' + o() + '/>' +
      '<rect x="-216" y="-242" width="132" height="124" rx="4" fill="none" stroke="#fbf5ea" stroke-width="10"/><rect x="84" y="-242" width="132" height="124" rx="4" fill="none" stroke="#fbf5ea" stroke-width="10"/>' +
      '<rect x="-226" y="-124" width="152" height="18" rx="4" fill="#fbf5ea"' + o(4) + '/><rect x="74" y="-124" width="152" height="18" rx="4" fill="#fbf5ea"' + o(4) + '/>' +
      '<rect x="78" y="-108" width="144" height="34" rx="4" fill="#8a5a36"' + o(4) + '/>' +
      '<g transform="translate(198,-106)"><g id="' + id + '-daisy"><path d="M0 0V-22" stroke="#5e9b50" stroke-width="5"/>' +
      '<g transform="translate(0,-30) scale(.85)"><circle cx="0" cy="-12" r="9" fill="#fff"' + o(2.5) + '/><circle cx="12" cy="0" r="9" fill="#fff"' + o(2.5) + '/><circle cx="0" cy="12" r="9" fill="#fff"' + o(2.5) + '/><circle cx="-12" cy="0" r="9" fill="#fff"' + o(2.5) + '/><circle r="8" fill="#f2b632"' + o(2.5) + '/></g></g></g>' +
      '<circle cx="104" cy="-112" r="8" fill="#e4573d"/><circle cx="150" cy="-114" r="8" fill="#ffd23c"/></g>' +
      '<g id="' + id + '-door"><rect x="-50" y="-176" width="100" height="176" rx="46" fill="#3f7fb5"' + o() + '/><circle cx="30" cy="-84" r="7" fill="#e2b93b"' + o(3) + '/><rect x="-20" y="-140" width="40" height="40" rx="20" fill="#dff3f7"' + o(3.5) + '/></g>' +
      '<g id="' + id + '-roof"><path d="M-310-296L0-500 310-296Z" fill="#7a3b30"' + o() + '/><path d="' + tiles + '" stroke="#5e2c24" stroke-width="5"/>' +
      '<path d="M-326-292H326" stroke="' + INK + '" stroke-width="16" stroke-linecap="round"/><path d="M-326-292H326" stroke="#5e2c24" stroke-width="8" stroke-linecap="round"/></g>';
  }
  /* A pallet stacked with bricks, about 170 wide and 110 tall. */
  function brickPile(id) {
    var b = '';
    [[-70, -36], [-14, -36], [42, -36], [-42, -64], [14, -64], [-14, -92]].forEach(function (p) { b += '<rect x="' + p[0] + '" y="' + p[1] + '" width="54" height="26" rx="3" fill="#c8553f"' + o(4) + '/>'; });
    return '<g id="' + id + '"><rect x="-90" y="-12" width="180" height="12" rx="3" fill="#b88a58"' + o(4) + '/>' + b + '</g>';
  }
  /* The ball, about 54 across, centred at (0,0). */
  function ball(id) { return '<g id="' + id + '"><g class="ball"><circle r="27" fill="#e4573d"' + o(4.5) + '/><path d="M-27 0Q0 14 27 0M0-27Q-12 0 0 27" fill="none" stroke="#fff8ea" stroke-width="5"/></g></g>'; }
  /* A mud puddle, about 300 wide, centred at (0,0). */
  function puddle(w) { w = w || 300; return '<ellipse rx="' + (w / 2) + '" ry="' + (w / 9) + '" fill="#8a6440"' + o(4) + '/><ellipse cx="' + (-w / 8) + '" cy="-4" rx="' + (w / 6) + '" ry="' + (w / 30) + '" fill="#a88058" opacity=".7"/>'; }
  /* A toadstool, about 60 tall. */
  function mushroom(id, c) {
    return '<g id="' + id + '"><rect x="-10" y="-34" width="20" height="34" rx="8" fill="#f4ecdb"' + o(4) + '/><path d="M-36-30C-36-64 36-64 36-30Z" fill="' + (c || '#e4573d') + '"' + o(4) + '/>' +
      '<circle cx="-14" cy="-44" r="6" fill="#fff"/><circle cx="10" cy="-50" r="5" fill="#fff"/><circle cx="22" cy="-38" r="4" fill="#fff"/></g>';
  }
  /* A wheelbarrow, about 230 wide, wheel at the left. */
  function wheelbarrow(id) {
    return '<g id="' + id + '"><path d="M100-20L150 0" stroke="' + INK + '" stroke-width="12" stroke-linecap="round"/><path d="M60-20L70 0" stroke="' + INK + '" stroke-width="10" stroke-linecap="round"/>' +
      '<path d="M-80-90H100L70-20H-50Z" fill="#5f8f4e"' + o() + '/><path d="M100-70L170-58" stroke="#8a5a36" stroke-width="12" stroke-linecap="round"/>' +
      '<g transform="translate(-60,-26)"><g class="wheel"><circle r="26" fill="#3a3340"' + o(4) + '/><circle r="8" fill="#9aa3a8"/></g></g></g>';
  }
  /* A butterfly, about 60 across. Its wings flap; give the parent class "flutter" to flap faster. */
  function butterfly(id, c) {
    return '<g id="' + id + '"><rect x="-40" y="-40" width="80" height="80" fill="#000" opacity="0"/>' +
      '<g class="wing-l"><path d="M0 0C-30-40-44-10-30 4C-40 20-16 30 0 4Z" fill="' + (c || '#f2a03a') + '"' + o(3) + '/></g>' +
      '<g class="wing-r"><path d="M0 0C30-40 44-10 30 4C40 20 16 30 0 4Z" fill="' + (c || '#f2a03a') + '"' + o(3) + '/></g>' +
      '<ellipse rx="4" ry="16" fill="' + INK + '"/><path d="M-2-14l-8-12M2-14l8-12" stroke="' + INK + '" stroke-width="2.5" stroke-linecap="round"/></g>';
  }
  /* Inside Clara's house: a wall, a stone fireplace with no fire (its opening is centred at x, from y-300 to the floor at
   * 700) and its chimney running up out of the picture. */
  function fireplace(x) {
    // Stones are clipped to the chimney's outline, so none can stick out past the grey.
    var stones = '', cp = 'fpclip' + Math.round(x);
    [[-95, -345], [10, -372], [105, -338], [-50, -395], [-125, -250], [125, -205], [-125, -120], [125, -60],
     [-55, -480], [50, -525], [-30, -585], [60, -640], [-62, -690], [20, -735]].forEach(function (p) {
      stones += '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="34" ry="18" fill="#a29a8e"' + o(3) + '/>';
    });
    return '<g transform="translate(' + x + ',700)">' +
      '<clipPath id="' + cp + '"><path d="M-150 0V-420H-110V-760H110V-420H150V0Z"/></clipPath>' +
      '<path d="M-150 0V-420H150V0Z" fill="#8d857a"' + o() + '/><path d="M-110-420V-760H110V-420Z" fill="#8d857a"' + o() + '/>' +
      '<g clip-path="url(#' + cp + ')">' + stones + '</g>' +
      '<path d="M-150 0V-420H-110V-760H110V-420H150V0Z" fill="none"' + o() + '/>' +
      '<path d="M-100 0V-240Q-100-300-40-300H40Q100-300 100-240V0Z" fill="#2a2420"' + o() + '/>' +
      '<path d="M-60-30l20-20 16 16 22-24 18 18 24-14" fill="none" stroke="#5a4c40" stroke-width="7" stroke-linecap="round"/>' +
      '<rect x="-180" y="-436" width="360" height="28" rx="6" fill="#7a4e2e"' + o() + '/></g>';
  }
  /* A clawfoot bathtub full of cold water and bubbles, about 380 wide and 190 tall, bottom centre at (0,0). */
  function bathtub(id) {
    var foam = '';
    [[-140, -176, 26], [-100, -188, 30], [-56, -182, 24], [-14, -194, 32], [34, -184, 26], [80, -192, 30], [126, -180, 24], [150, -170, 18]].forEach(function (b) {
      foam += '<circle cx="' + b[0] + '" cy="' + b[1] + '" r="' + b[2] + '" fill="#fff"' + o(3.5) + '/>';
    });
    return '<g id="' + id + '"><path d="M-150 0l-14 14M150 0l14 14M-110 0l-8 14M110 0l8 14" stroke="#e2b93b" stroke-width="12" stroke-linecap="round"/>' +
      '<path d="M-190-170H190C190-60 150 0 90 0H-90C-150 0-190-60-190-170Z" fill="#fbf5ea"' + o() + '/>' +
      '<path d="M-176-164H176" stroke="#7fc4e0" stroke-width="10" stroke-linecap="round"/>' +
      '<g class="foam">' + foam + '</g>' +
      '<rect x="-204" y="-180" width="408" height="22" rx="11" fill="#fbf5ea"' + o() + '/>' +
      '<path d="M160-180v-46q0-14-14-14h-10" fill="none" stroke="#9aa3a8" stroke-width="10" stroke-linecap="round"/></g>';
  }
  /* A wall clock with a swinging pendulum, about 90 wide and 200 tall, centred on its face at (0,0). */
  function wallClock(id) {
    return '<g id="' + id + '"><rect x="-44" y="-50" width="88" height="200" rx="10" fill="#8a5a36"' + o() + '/>' +
      '<g transform="translate(0,40)"><g class="pendulum"><path d="M0 0V70" stroke="#e2b93b" stroke-width="5"/><circle cy="80" r="14" fill="#e2b93b"' + o(3.5) + '/></g></g>' +
      '<circle r="36" fill="#fbf5ea"' + o(4.5) + '/><path d="M0 0V-24M0 0L16 8" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/></g>';
  }
  /* A balloon on a string, about 110 wide and 360 tall, the end of the string at (0,0). The balloon itself is #<id>-b
   * (scale it from about .2 to 1 to blow it up; it grows from its knot). */
  function balloon(id, c) {
    return '<g id="' + id + '"><rect x="-70" y="-370" width="140" height="370" fill="#fff" fill-opacity="0"/><path d="M0 0C-16-60 16-120 0-200" fill="none" stroke="' + INK + '" stroke-width="3"/>' +
      '<g transform="translate(0,-200)"><g id="' + id + '-b"><path d="M-6 8L0-4 6 8Z" fill="' + c + '"' + o(3) + '/>' +
      '<path d="M0-4C-70-20-66-160 0-164C66-160 70-20 0-4Z" fill="' + c + '"' + o(4.5) + '/><path d="M-28-120q8-20 26-24" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".6"/></g></g></g>';
  }
  /* A plate of four brownies, about 200 wide. Each brownie is #<id>-1 to -4. */
  function brownies(id) {
    var b = '';
    [[-60, -40], [-4, -40], [-32, -74], [24, -70]].forEach(function (p, i) {
      b += '<g id="' + id + '-' + (i + 1) + '"><rect x="' + p[0] + '" y="' + p[1] + '" width="52" height="34" rx="5" fill="#6b3f22"' + o(4) + '/><path d="M' + (p[0] + 6) + ' ' + (p[1] + 8) + 'h40" stroke="#8a5a36" stroke-width="5" stroke-linecap="round"/></g>';
    });
    return '<g id="' + id + '"><ellipse cx="0" cy="-8" rx="100" ry="22" fill="#fbf5ea"' + o(4.5) + '/>' + b + '</g>';
  }
  /* A soap bubble, radius r, centred at (0,0). */
  function bubble(r) {
    return '<circle r="' + r + '" fill="#dff3f7" fill-opacity=".35" stroke="#7fb8d4" stroke-width="4"/>' +
      '<path d="M' + (-r * 0.55) + ' ' + (-r * 0.2) + 'A' + (r * 0.6) + ' ' + (r * 0.6) + ' 0 0 1 ' + (-r * 0.15) + ' ' + (-r * 0.6) + '" fill="none" stroke="#fff" stroke-width="' + Math.max(3, r * 0.12) + '" stroke-linecap="round"/>' +
      '<circle cx="' + (r * 0.4) + '" cy="' + (r * 0.45) + '" r="' + (r * 0.08) + '" fill="#fff" opacity=".8"/>';
  }
  /* A wooden signpost with an arrow pointing left, post foot at (0,0). */
  function signpost(text) {
    return '<rect x="-236" y="-230" width="356" height="230" fill="#fff" fill-opacity="0"/><rect x="-10" y="-230" width="20" height="230" rx="5" fill="#8a5a36"' + o(4.5) + '/>' +
      '<path d="M-200-230H120V-160H-200L-236-195Z" fill="#e9dcc0"' + o(5) + '/>' +
      '<text x="-50" y="-182" text-anchor="middle" font-size="34" font-weight="900" fill="' + INK + '">' + text + '</text>';
  }
  /* A row of party flags on a string from (x0,y0) to (x1,y0), sagging in the middle. */
  function bunting(x0, x1, y0, n) {
    var cols = ['#e4573d', '#ffd23c', '#3f7fb5', '#5f8f4e', '#f6b8cf'], s = '', mid = (x0 + x1) / 2;
    s += '<path d="M' + x0 + ' ' + y0 + 'Q' + mid + ' ' + (y0 + 70) + ' ' + x1 + ' ' + y0 + '" fill="none" stroke="' + INK + '" stroke-width="4"/>';
    for (var i = 1; i < n; i++) {
      var t = i / n, x = x0 + (x1 - x0) * t, y = y0 + 140 * t * (1 - t) * 1.0;
      s += '<path d="M' + (x - 20) + ' ' + y + 'L' + (x + 20) + ' ' + y + 'L' + x + ' ' + (y + 44) + 'Z" fill="' + cols[i % 5] + '"' + o(3.5) + '/>';
    }
    return s;
  }
  /* Gusts of wind blowing to the right from (0,0). Add the class "wind" to animate. */
  function gust(len) {
    len = len || 300;
    return '<g class="wind" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".9">' +
      '<path d="M0-40C' + (len * 0.3) + '-60 ' + (len * 0.6) + '-20 ' + len + '-50"/><path d="M20 10C' + (len * 0.35) + '-10 ' + (len * 0.7) + ' 30 ' + (len * 1.1) + ' 0"/><path d="M0 60C' + (len * 0.3) + ' 40 ' + (len * 0.6) + ' 80 ' + len + ' 50"/></g>';
  }

  return { DEFS: DEFS, sky: sky, sun: sun, cloud: cloud, wavesWide: wavesWide, waves: waves, tree: tree, bush: bush, grass: grass, flower: flower, gull: gull, crab: crab,
    boatBack: boatBack, boatFront: boatFront, building: building, bridge: bridge, laundry: laundry, hydrant: hydrant, spray: spray, map: map,
    mansion: mansion, hedge: hedge, baron: baron, room: room, scroll: scroll, lens: lens, lawmaker: lawmaker, aye: aye, windowNight: windowNight,
    desk: desk, pen: pen, paper: paper, frame: frame, courthouse: courthouse, gate: gate, car: car, stake: stake, MALLET: MALLET, MAPROLL: MAPROLL,
    heckscher: heckscher, swimmer: swimmer, umbrella: umbrella, blanket: blanket, SANDWICH: SANDWICH, banner: banner,
    choice: choice, ICON_STAR: ICON_STAR, ICON_HMM: ICON_HMM, ICON_BOTH: ICON_BOTH, button: button, endButtons: endButtons, idea: idea,
    palm: palm, jungle: jungle, river: river, canoeBack: canoeBack, canoeFront: canoeFront, paddler: paddler, pole: pole, tripod: tripod,
    rock: rock, campfire: campfire, tent: tent, stars: stars, moon: moon, sagamore: sagamore, haystack: haystack, fence: fence,
    newspaper: newspaper, brazilMap: brazilMap, crate: crate, oldBoot: oldBoot, undies: undies, ICON_WAIT: ICON_WAIT, ICON_GO: ICON_GO,
    birdcage: birdcage,
    pier: pier, iceberg: iceberg, whale: whale, fogBank: fogBank, sack: sack, potato: potato,
    hangar: hangar, windsock: windsock, jacket: jacket,
    farmhouse: farmhouse, shed: shed, ramp: ramp, crateBack: crateBack, crateFront: crateFront, windmill: windmill,
    wheel: wheel, propeller: propeller, planeCanary: planeCanary, planeFriendship: planeFriendship, planeVega: planeVega, planeElectra: planeElectra, planeFair: planeFair, paperPlane: paperPlane,
    strawHouse: strawHouse, stickHouse: stickHouse, stick: stick, brickHouse: brickHouse, brickPile: brickPile, ball: ball, puddle: puddle, mushroom: mushroom,
    wheelbarrow: wheelbarrow, butterfly: butterfly, fireplace: fireplace, bathtub: bathtub, wallClock: wallClock, balloon: balloon, brownies: brownies,
    bubble: bubble, signpost: signpost, bunting: bunting, gust: gust };
})();
