/* Shared character art for every episode. Each character is a function that returns SVG markup,
 * drawn with its feet at (0,0) and placed with ART.put(). New characters are added here (and listed in
 * library/cast.json) so later episodes can reuse them. */
var ART = (function () {
  'use strict';
  var INK = '#2b2a33';
  function o(w) { return ' stroke="' + INK + '" stroke-width="' + (w || 5) + '" stroke-linejoin="round" stroke-linecap="round"'; }

  /* Place a character: wrapper sets position/scale, the inner group (id) is what scenes move. */
  function put(id, x, y, s, inner, flip) {
    return '<g transform="translate(' + x + ',' + y + ') scale(' + (flip ? -s : s) + ',' + s + ')">' +
      '<g id="' + id + '" class="actor"><g class="bobber">' + inner + '</g></g></g>';
  }

  function eye(x, y, rx, ry, pr, cls, lid) {
    return '<g transform="translate(' + x + ',' + y + ')"><g class="eye ' + (cls || '') + '">' +
      '<ellipse rx="' + rx + '" ry="' + ry + '" fill="#fff"' + o(4) + '/>' +
      '<g class="pupil"><circle cx="1.5" cy="1" r="' + pr + '" fill="' + INK + '"/><circle cx="' + (pr * 0.45 + 1.5) + '" cy="' + (-pr * 0.4) + '" r="' + (pr * 0.34) + '" fill="#fff"/></g>' +
      (lid || '') + '</g></g>';
  }
  function mouth(x, y, w, curve, lip) {
    var h = w / 2, mw = w * 0.74;
    return '<g transform="translate(' + x + ',' + y + ')">' +
      '<path class="mouth-closed" d="M' + (-h) + ' 0q' + h + ' ' + (curve == null ? 15 : curve) + ' ' + w + ' 0" fill="none" stroke="' + (lip || INK) + '" stroke-width="' + (lip ? 7 : 5) + '" stroke-linecap="round"/>' +
      '<g class="mouth-open"><path d="M' + (-mw / 2) + ' 0h' + mw + 'q0 ' + (mw * 0.72) + ' ' + (-mw / 2) + ' ' + (mw * 0.72) + 'q' + (-mw / 2) + ' 0 ' + (-mw / 2) + ' ' + (-mw * 0.72) + 'z" fill="#6e1f24" stroke="' + (lip || INK) + '" stroke-width="4" stroke-linejoin="round"/>' +
      '<ellipse cx="0" cy="' + (mw * 0.55) + '" rx="' + (mw * 0.24) + '" ry="' + (mw * 0.12) + '" fill="#e8736a"/></g></g>';
  }
  /* An arm hangs straight down from its shoulder pivot; `rest` tilts it, scenes rotate `.arm`. */
  function arm(x, y, rest, cls, parts) {
    return '<g transform="translate(' + x + ',' + y + ') rotate(' + rest + ')"><g class="arm ' + cls + '">' + parts + '</g></g>';
  }
  function leg(x, y, cls, w, h, fill, shoe) {
    return '<g transform="translate(' + x + ',' + y + ')"><g class="' + cls + '">' +
      '<ellipse cx="' + (cls.indexOf('leg-a') >= 0 ? -6 : 6) + '" cy="' + (h - 6) + '" rx="' + (w * 0.8) + '" ry="13" fill="' + shoe + '"' + o() + '/>' +
      '<rect x="' + (-w / 2) + '" y="0" width="' + w + '" height="' + (h - 8) + '" rx="12" fill="' + fill + '"' + o() + '/></g></g>';
  }

  /* ------------------------------------------------------------------ Bob */
  function bob(opts) {
    opts = opts || {};
    var skin = '#e3ab7d', hair = '#2a1f1a';
    var sleeve = '<rect x="-12" y="70" width="24" height="76" rx="12" fill="' + skin + '"' + o() + '/>' +
      '<circle cx="0" cy="152" r="17" fill="' + skin + '"' + o() + '/>' +
      '<rect x="-17" y="-10" width="34" height="86" rx="15" fill="#fff"' + o() + '/>' +
      '<rect x="-19" y="62" width="38" height="15" rx="7" fill="#fff"' + o(4) + '/>';
    return '' +
      arm(-66, -338, 9, 'arm-l', sleeve + (opts.leftHand || '')) +
      leg(-25, -200, 'leg leg-a', 38, 200, '#3d4a63', '#4a3020') +
      leg(25, -200, 'leg leg-b', 38, 200, '#3d4a63', '#4a3020') +
      '<rect x="-17" y="-380" width="34" height="36" fill="' + skin + '"' + o() + '/>' +
      '<path d="M-62-352C-74-352-74-336-72-322L-58-196C-57-186-50-182-42-182H42C50-182 57-186 58-196L72-322C74-336 74-352 62-352Z" fill="#fff"' + o() + '/>' +
      '<rect x="-58" y="-206" width="116" height="19" rx="6" fill="#5a3b28"' + o(4) + '/>' +
      '<rect x="-11" y="-205" width="22" height="17" rx="3" fill="#e2b93b"' + o(3) + '/>' +
      '<path d="M-6-328h12l9 64-15 17-15-17z" fill="#c8452f"' + o(4) + '/>' +
      '<path d="M-10-344h20l-4 18h-12z" fill="#c8452f"' + o(4) + '/>' +
      '<path d="M-28-356L-2-340-10-318-34-338Z" fill="#fff"' + o(4) + '/><path d="M28-356L2-340 10-318 34-338Z" fill="#fff"' + o(4) + '/>' +
      arm(66, -338, -9, 'arm-r', sleeve + (opts.rightHand || '')) +
      '<g class="head">' +
      '<ellipse cx="-68" cy="-438" rx="12" ry="17" fill="' + skin + '"' + o() + '/><ellipse cx="68" cy="-438" rx="12" ry="17" fill="' + skin + '"' + o() + '/>' +
      '<path d="M-68-452C-68-528 68-528 68-452L64-414C60-374 32-356 0-356C-32-356-60-374-64-414Z" fill="' + skin + '"' + o() + '/>' +
      '<path d="M-73-442C-84-502-58-534-14-530C0-544 44-542 58-516C78-500 80-470 72-440C66-468 54-484 30-488C8-478-24-480-44-492C-58-480-67-464-73-442Z" fill="' + hair + '"' + o() + '/>' +
      '<path d="M-34-512q24-14 52-3" fill="none" stroke="#5a463a" stroke-width="5" stroke-linecap="round"/>' +
      '<g class="brows"><path class="brow brow-l" d="M-46-470q18-12 36-3" fill="none" stroke="' + hair + '" stroke-width="8" stroke-linecap="round"/>' +
      '<path class="brow brow-r" d="M10-473q18-9 36 3" fill="none" stroke="' + hair + '" stroke-width="8" stroke-linecap="round"/></g>' +
      eye(-26, -444, 12, 15, 6.5, '') + eye(26, -444, 12, 15, 6.5, '') +
      '<path d="M-3-436q-10 24 6 27" fill="none"' + o(4.5) + '/>' +
      mouth(0, -392, 46, 15) +
      '</g>';
  }

  /* ------------------------------------------------------------------- Al */
  function al(opts) {
    opts = opts || {};
    var skin = '#f3c3a2', suit = '#8a5a3a';
    var sleeve = '<circle cx="0" cy="146" r="18" fill="' + skin + '"' + o() + '/>' +
      '<rect x="-16" y="116" width="32" height="16" rx="5" fill="#fff"' + o(4) + '/>' +
      '<rect x="-19" y="-10" width="38" height="134" rx="17" fill="' + suit + '"' + o() + '/>';
    return '' +
      leg(-27, -130, 'leg leg-a', 44, 130, '#6b4a33', '#33261f') +
      leg(27, -130, 'leg leg-b', 44, 130, '#6b4a33', '#33261f') +
      '<g transform="translate(0,30)">' +
      arm(-84, -296, 8, 'arm-l', sleeve + (opts.leftHand || '')) +
      '<path d="M-80-312C-94-312-96-296-94-282L-86-150C-85-140-78-136-70-136H70C78-136 85-140 86-150L94-282C96-296 94-312 80-312Z" fill="' + suit + '"' + o() + '/>' +
      '<path d="M-36-310H36L34-140H-34Z" fill="#c9a66b"' + o(4) + '/>' +
      '<path d="M-24-312L0-268 24-312Z" fill="#fff"' + o(4) + '/>' +
      '<path d="M-8-312h16l5 36-13 13-13-13z" fill="#2f6b8f"' + o(4) + '/>' +
      '<path d="M-40-314L-22-314-34-232-66-268Z" fill="#74492e"' + o(4) + '/><path d="M40-314L22-314 34-232 66-268Z" fill="#74492e"' + o(4) + '/>' +
      '<circle cx="0" cy="-232" r="4.5" fill="' + INK + '"/><circle cx="0" cy="-202" r="4.5" fill="' + INK + '"/><circle cx="0" cy="-172" r="4.5" fill="' + INK + '"/>' +
      '<path d="M-30-196q30 26 60 0" fill="none" stroke="#e2b93b" stroke-width="5" stroke-linecap="round"/>' +
      arm(84, -296, -8, 'arm-r', sleeve + (opts.rightHand || '')) +
      '<g class="head">' +
      '<ellipse cx="-80" cy="-382" rx="13" ry="18" fill="' + skin + '"' + o() + '/><ellipse cx="80" cy="-382" rx="13" ry="18" fill="' + skin + '"' + o() + '/>' +
      '<path d="M-84-400q-10-20 4-34l10 30z" fill="#b9b2a8"' + o(4) + '/><path d="M84-400q10-20-4-34l-10 30z" fill="#b9b2a8"' + o(4) + '/>' +
      '<path d="M-78-392C-78-464 78-464 78-392C82-338 50-302 0-302C-50-302-82-338-78-392Z" fill="' + skin + '"' + o() + '/>' +
      '<circle cx="-48" cy="-350" r="17" fill="#ee9c84" opacity=".65"/><circle cx="48" cy="-350" r="17" fill="#ee9c84" opacity=".65"/>' +
      '<g class="brows"><path class="brow brow-l" d="M-48-418q16-11 31-2" fill="none" stroke="#7a6654" stroke-width="7" stroke-linecap="round"/>' +
      '<path class="brow brow-r" d="M17-420q15-9 31 2" fill="none" stroke="#7a6654" stroke-width="7" stroke-linecap="round"/></g>' +
      eye(-30, -396, 10, 12, 5.5, 'b2') + eye(30, -396, 10, 12, 5.5, 'b2') +
      mouth(0, -334, 58, 17) +
      '<ellipse cx="0" cy="-364" rx="18" ry="22" fill="#eba98a"' + o(4.5) + '/>' +
      '<g class="hat"><g transform="translate(0,-20) rotate(-6 0 -432)">' +
      '<path d="M-70-432C-72-514 72-514 70-432Z" fill="#7b4a2b"' + o() + '/>' +
      '<path d="M-70-448Q0-438 70-448L70-431Q0-421-70-431Z" fill="#4f2e1a"/>' +
      '<path d="M-104-436C-106-418-60-419 0-419C60-419 106-418 104-436C97-445 60-431 0-431C-60-431-97-445-104-436Z" fill="#7b4a2b"' + o() + '/>' +
      '</g></g></g></g>';
  }

  /* ------------------------------------------------------------- Baroness */
  function pearls() {
    var s = '', pts = [[-24, -316], [-21, -300], [-16, -285], [-9, -272], [0, -267], [9, -272], [16, -285], [21, -300], [24, -316]];
    pts.forEach(function (p) { s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="6" fill="#fffdf6"' + o(2.5) + '/>'; });
    return s;
  }
  function baronessTop(opts) {
    opts = opts || {};
    var skin = '#f6d9c8', coat = '#6b2d5c', fur = '#f2e6d0';
    var sleeve = '<circle cx="0" cy="136" r="14" fill="#fff"' + o() + '/>' +
      '<rect x="-15" y="-8" width="30" height="122" rx="14" fill="' + coat + '"' + o() + '/>' +
      '<rect x="-19" y="102" width="38" height="20" rx="9" fill="' + fur + '"' + o(4) + '/>';
    var lid = '<path d="M-11.5-2A11.5 12.5 0 0 1 11.5-2Z" fill="#c9a3c4"' + o(3.5) + '/>';
    return '' +
      arm(-58, -310, 7, 'arm-l', sleeve + (opts.leftHand || '')) +
      '<rect x="-13" y="-374" width="26" height="34" fill="' + skin + '"' + o() + '/>' +
      '<path d="M-50-330C-64-330-68-316-66-300L-64-198H64L66-300C68-316 64-330 50-330Z" fill="' + coat + '"' + o() + '/>' +
      '<path d="M0-300V-200" stroke="#4d1f42" stroke-width="4"/>' +
      '<circle cx="0" cy="-236" r="6" fill="#e2b93b"' + o(2.5) + '/><circle cx="0" cy="-212" r="6" fill="#e2b93b"' + o(2.5) + '/>' +
      '<path d="M-66-322C-72-358-30-368 0-350C30-368 72-358 66-322C52-296 22-290 0-306C-22-290-52-296-66-322Z" fill="' + fur + '"' + o() + '/>' +
      '<path d="M-48-336l-5-9M-32-344l-3-10M32-344l3-10M48-336l5-9M-40-312l-6 8M40-312l6 8" stroke="#c9b894" stroke-width="3.5" stroke-linecap="round"/>' +
      pearls() +
      arm(58, -310, -7, 'arm-r', sleeve + (opts.rightHand || '')) +
      '<g class="head">' +
      '<circle cx="-50" cy="-416" r="8" fill="' + skin + '"' + o(4) + '/><circle cx="50" cy="-416" r="8" fill="' + skin + '"' + o(4) + '/>' +
      '<circle cx="-51" cy="-398" r="6.5" fill="#fffdf6"' + o(2.5) + '/><circle cx="51" cy="-398" r="6.5" fill="#fffdf6"' + o(2.5) + '/>' +
      '<ellipse cx="0" cy="-420" rx="50" ry="62" fill="' + skin + '"' + o() + '/>' +
      '<path d="M-53-426C-60-474-30-494 0-492C30-494 60-474 53-426C45-452 30-462 0-462C-30-462-45-452-53-426Z" fill="#d8d2cc"' + o() + '/>' +
      '<g class="brows"><path class="brow brow-l" d="M-34-448q12-13 24-4" fill="none" stroke="#8a7f78" stroke-width="4.5" stroke-linecap="round"/>' +
      '<path class="brow brow-r" d="M10-452q12-9 24 4" fill="none" stroke="#8a7f78" stroke-width="4.5" stroke-linecap="round"/></g>' +
      eye(-20, -427, 10.5, 11.5, 5, 'b3', lid) + eye(20, -427, 10.5, 11.5, 5, 'b3', lid) +
      '<path d="M2-422q9 30-5 32l-5-3" fill="none"' + o(4) + '/>' +
      mouth(0, -376, 26, 5, '#c0392b') +
      '<g class="hat"><g transform="rotate(-8 0 -474)">' +
      '<path class="feather" d="M26-500C50-566 118-590 152-546C122-552 96-536 62-498Z" fill="#2f8f8a"' + o() + '/>' +
      '<path d="M50-512q44-34 84-30" fill="none" stroke="#1d5f5c" stroke-width="3.5" stroke-linecap="round"/>' +
      '<path d="M-46-476C-48-532 48-532 46-476Z" fill="' + coat + '"' + o() + '/>' +
      '<path d="M-46-490Q0-482 46-490L46-476Q0-468-46-476Z" fill="#2f8f8a"/>' +
      '<ellipse cx="0" cy="-474" rx="94" ry="19" fill="' + coat + '"' + o() + '/>' +
      '<path d="M-46-478Q0-466 46-478" fill="none" stroke="#4d1f42" stroke-width="4"/>' +
      '</g></g></g>';
  }
  var LORGNETTE = '<g transform="translate(0,136)"><g class="lorgnette"><path d="M0 0L-10-58" stroke="#e2b93b" stroke-width="5" stroke-linecap="round"/>' +
    '<circle cx="-22" cy="-70" r="13" fill="#dff3f7" fill-opacity=".7" stroke="#e2b93b" stroke-width="4.5"/><circle cx="6" cy="-70" r="13" fill="#dff3f7" fill-opacity=".7" stroke="#e2b93b" stroke-width="4.5"/></g></g>';
  function baroness(opts) {
    opts = opts || {};
    return '<ellipse cx="-24" cy="-9" rx="21" ry="11" fill="' + INK + '"/><ellipse cx="24" cy="-9" rx="21" ry="11" fill="' + INK + '"/>' +
      '<path d="M-64-204L-76-42C-76-30-68-24-58-24H58C68-24 76-30 76-42L64-204Z" fill="#6b2d5c"' + o() + '/>' +
      '<path d="M-75-62L-76-42C-76-30-68-24-58-24H58C68-24 76-30 76-42L75-62Z" fill="#8e4a7b"' + o(4) + '/>' +
      '<path d="M0-204V-64" stroke="#4d1f42" stroke-width="4"/>' +
      baronessTop({ rightHand: opts.noLorgnette ? '' : LORGNETTE });
  }

  /* --------------------------------------------------------------- horse */
  function horse() {
    var body = '#9b5b33', dark = '#7d4627', hair = '#4a2c1a';
    function hleg(x, cls, fill, sock) {
      return '<g transform="translate(' + x + ',-150)"><g class="' + cls + '">' +
        '<rect x="-14" y="0" width="28" height="148" rx="11" fill="' + fill + '"' + o() + '/>' +
        (sock ? '<rect x="-14" y="104" width="28" height="28" fill="#f2e6d0"' + o(4) + '/>' : '') +
        '<rect x="-15" y="128" width="30" height="20" rx="6" fill="#33261f"' + o(4) + '/></g></g>';
    }
    return hleg(-84, 'hleg-b', dark, false) + hleg(86, 'hleg-a', dark, false) +
      '<g class="tail"><path d="M142-236C192-226 200-140 178-84C172-130 160-172 132-196Z" fill="' + hair + '"' + o() + '/></g>' +
      '<ellipse cx="0" cy="-200" rx="152" ry="80" fill="' + body + '"' + o() + '/>' +
      hleg(-114, 'hleg-a', body, true) + hleg(112, 'hleg-b', body, true) +
      '<g class="hneck">' +
      '<path d="M-92-256C-118-300-150-344-172-374L-110-398C-96-344-68-296-34-266Z" fill="' + body + '"' + o() + '/>' +
      '<path d="M-106-402C-84-362-62-312-34-268L-64-258C-88-300-108-350-128-396Z" fill="' + hair + '"' + o() + '/>' +
      '<path d="M-122-414l8-34 20 28z" fill="' + body + '"' + o() + '/>' +
      '<path d="M-188-402C-172-426-118-424-104-394C-98-372-120-354-146-348L-212-314C-232-306-246-324-238-342Z" fill="' + body + '"' + o() + '/>' +
      '<path d="M-212-314C-232-306-246-324-238-342L-226-356C-208-350-198-332-200-320Z" fill="#d6a47f"' + o(4) + '/>' +
      '<path d="M-176-396L-222-344" stroke="#f2e6d0" stroke-width="11" stroke-linecap="round"/>' +
      '<circle cx="-231" cy="-332" r="4" fill="' + INK + '"/>' +
      '<g transform="translate(-150,-384)"><g class="eye b2"><ellipse rx="7.5" ry="8.5" fill="' + INK + '"/><circle cx="2.5" cy="-3" r="2.6" fill="#fff"/></g></g>' +
      '<path d="M-200-322q10 6 22 0" fill="none"' + o(3.5) + '/>' +
      '</g>';
  }
  /* The Baroness riding side-saddle. Feet of the horse at (0,0). */
  function rider() {
    return '<g class="horse">' + horse() + '</g>' +
      '<path d="M-52-272h118l16 62h-150z" fill="#2f6b8f"' + o() + '/><path d="M-62-222h142" stroke="#e2b93b" stroke-width="6"/>' +
      '<g class="rider" transform="translate(26,-74)">' +
      '<path d="M-60-204C-70-170-84-120-72-74C-40-62 30-62 70-80C76-120 70-170 62-204Z" fill="#6b2d5c"' + o() + '/>' +
      '<path d="M-74-92C-40-80 30-80 71-96L70-80C30-62-40-62-72-74Z" fill="#8e4a7b"' + o(4) + '/>' +
      '<ellipse cx="-58" cy="-64" rx="22" ry="11" fill="' + INK + '"/>' +
      baronessTop({ rightHand: LORGNETTE }) + '</g>';
  }

  /* --------------------------------------------------------------- hound */
  /* body (optional) recolours the coat: ART.hound('#8a5a32', '#c9a066') is Trigueiro, Kermit's dog. */
  function hound(patch, body) {
    patch = patch || '#b8713d';
    var coat = body || '#fbf5ea';
    function dleg(x) { return '<rect x="' + x + '" y="-46" width="17" height="46" rx="8" fill="' + coat + '"' + o(4.5) + '/>'; }
    return '<g transform="translate(54,-74)"><g class="tail"><path d="M0 0q30-22 22-56" fill="none" stroke="' + INK + '" stroke-width="19" stroke-linecap="round"/><path d="M0 0q30-22 22-56" fill="none" stroke="' + coat + '" stroke-width="10" stroke-linecap="round"/></g></g>' +
      dleg(-48) + dleg(40) +
      '<rect x="-60" y="-88" width="124" height="50" rx="25" fill="' + coat + '"' + o() + '/>' +
      '<path d="M-4-88h44q10 20-6 34q-34 6-42-20z" fill="' + patch + '"/>' +
      dleg(-26) + dleg(18) +
      '<g class="dhead">' +
      '<rect x="-122" y="-104" width="58" height="27" rx="13" fill="' + coat + '"' + o() + '/>' +
      '<circle cx="-70" cy="-100" r="30" fill="' + coat + '"' + o() + '/>' +
      '<rect x="-112" y="-101" width="50" height="21" rx="10" fill="' + coat + '"/>' +
      '<circle cx="-118" cy="-96" r="8" fill="' + INK + '"/>' +
      '<path d="M-110-80q12 8 26 0" fill="none"' + o(3.5) + '/>' +
      '<g transform="translate(-82,-108)"><g class="eye b3"><circle r="5.5" fill="' + INK + '"/></g></g>' +
      '<path class="ear" d="M-68-126q26-2 24 48q-26 6-30-20z" fill="' + patch + '"' + o() + '/>' +
      '</g>';
  }

  /* ---------------------------------------------------------------- deer */
  function deerHead(kind) {
    var c = '#c98d5b';
    return '<path d="M-52-140C-70-180-78-212-80-240L-46-244C-44-206-34-174-14-146Z" fill="' + c + '"' + o() + '/>' +
      '<path d="M-62-268l-16-36 30 22z" fill="' + c + '"' + o(4.5) + '/>' +
      (kind === 'buck' ? '<path d="M-74-272q-10-36 6-62M-74-300l-22-14M-68-322l20-12M-56-272q4-30 26-44M-46-298l22-2" fill="none" stroke="#7a5a3c" stroke-width="7" stroke-linecap="round"/>' : '') +
      '<ellipse cx="-106" cy="-240" rx="22" ry="15" transform="rotate(-8 -106 -240)" fill="#e9c9a6"' + o() + '/>' +
      '<ellipse cx="-80" cy="-252" rx="32" ry="26" fill="' + c + '"' + o() + '/>' +
      '<ellipse cx="-104" cy="-240" rx="20" ry="13" transform="rotate(-8 -104 -240)" fill="#e9c9a6"/>' +
      '<circle cx="-124" cy="-243" r="7" fill="' + INK + '"/>' +
      '<g transform="translate(-84,-258)"><g class="eye b2"><circle r="7.5" fill="' + INK + '"/><circle cx="2.5" cy="-2.5" r="2.6" fill="#fff"/></g></g>' +
      '<path class="ear" d="M-58-266l30-26-2 38z" fill="' + c + '"' + o(4.5) + '/><path d="M-50-268l16-13-1 19z" fill="#f1cdbb"/>';
  }
  function deer(kind) {
    var c = '#c98d5b', d = '#a8703f';
    function l(x, fill) { return '<rect x="' + x + '" y="-96" width="13" height="96" rx="6" fill="' + fill + '"' + o(4.5) + '/><rect x="' + x + '" y="-14" width="13" height="14" rx="4" fill="#33261f"/>'; }
    return l(-50, d) + l(46, d) +
      '<path class="dtail" d="M72-146q24-12 20-38q-22 4-28 30z" fill="#fffdf6"' + o(4.5) + '/>' +
      '<ellipse cx="0" cy="-122" rx="80" ry="44" fill="' + c + '"' + o() + '/>' +
      '<path d="M-58-98q58 34 118 0q-60 22-118 0z" fill="#f3dcc0"/>' +
      (kind === 'fawn' ? '<g fill="#fffdf6"><circle cx="-20" cy="-140" r="6"/><circle cx="6" cy="-150" r="5"/><circle cx="30" cy="-138" r="6"/><circle cx="-2" cy="-126" r="5"/><circle cx="48" cy="-122" r="5"/></g>' : '') +
      l(-30, c) + l(26, c) +
      '<g class="dneck">' + deerHead(kind) + '</g>' +
      '<ellipse cx="-32" cy="-138" rx="27" ry="15" transform="rotate(-18 -32 -138)" fill="' + c + '"/>';
  }

  /* A trouser leg that ends in a tall boot (explorers). */
  function bootLeg(x, y, cls, w, h, pant, boot) {
    return '<g transform="translate(' + x + ',' + y + ')"><g class="' + cls + '">' +
      '<ellipse cx="' + (cls.indexOf('leg-a') >= 0 ? -6 : 6) + '" cy="' + (h - 6) + '" rx="' + (w * 0.82) + '" ry="13" fill="' + boot + '"' + o() + '/>' +
      '<rect x="' + (-w / 2) + '" y="0" width="' + w + '" height="' + (h * 0.6) + '" rx="12" fill="' + pant + '"' + o() + '/>' +
      '<rect x="' + (-w / 2 - 3) + '" y="' + (h * 0.48) + '" width="' + (w + 6) + '" height="' + (h * 0.52 - 8) + '" rx="9" fill="' + boot + '"' + o() + '/>' +
      '<path d="M' + (-w / 2) + ' ' + (h * 0.56) + 'h' + w + '" stroke="#2b2a33" stroke-width="3" opacity=".35"/></g></g>';
  }

  /* --------------------------------------------------------------- Teddy */
  /* Theodore Roosevelt at 55. opts.home: brown suit, no helmet (the Sagamore Hill scenes).
   * Otherwise khaki and a pith helmet for the jungle. opts.noHat drops the helmet. */
  function teddy(opts) {
    opts = opts || {};
    var skin = '#f1c6a0', hair = '#7a5236', must = '#8a5e3c';
    var cloth = opts.home ? '#6b5440' : '#c9b27a', dark = opts.home ? '#55402f' : '#a8925c';
    var pant = opts.home ? '#55402f' : '#a08a58', boot = opts.home ? '#33261f' : '#5a3b28';
    var sleeve = opts.home
      ? '<circle cx="0" cy="146" r="18" fill="' + skin + '"' + o() + '/><rect x="-15" y="118" width="30" height="14" rx="5" fill="#fff"' + o(4) + '/>' +
        '<rect x="-18" y="-10" width="36" height="134" rx="16" fill="' + cloth + '"' + o() + '/>'
      : '<rect x="-12" y="70" width="24" height="70" rx="12" fill="' + skin + '"' + o() + '/><circle cx="0" cy="146" r="18" fill="' + skin + '"' + o() + '/>' +
        '<rect x="-18" y="-10" width="36" height="88" rx="16" fill="' + cloth + '"' + o() + '/><rect x="-20" y="64" width="40" height="16" rx="7" fill="' + dark + '"' + o(4) + '/>';
    var legs = opts.home
      ? leg(-30, -196, 'leg leg-a', 44, 196, pant, boot) + leg(30, -196, 'leg leg-b', 44, 196, pant, boot)
      : bootLeg(-30, -196, 'leg leg-a', 44, 196, pant, boot) + bootLeg(30, -196, 'leg leg-b', 44, 196, pant, boot);
    var body = '<path d="M-80-340C-94-340-98-324-96-308L-86-200C-85-190-78-186-70-186H70C78-186 85-190 86-200L96-308C98-324 94-340 80-340Z" fill="' + cloth + '"' + o() + '/>' +
      (opts.home
        ? '<path d="M-34-338H34L30-210H-30Z" fill="#c9a66b"' + o(4) + '/><path d="M-22-340L0-300 22-340Z" fill="#fff"' + o(4) + '/>' +
          '<path d="M-10-336h20l-10 22z" fill="#2b2a33"/>' +
          '<path d="M-42-342L-22-342-32-250-70-292Z" fill="' + dark + '"' + o(4) + '/><path d="M42-342L22-342 32-250 70-292Z" fill="' + dark + '"' + o(4) + '/>' +
          '<circle cx="0" cy="-270" r="4.5" fill="' + INK + '"/><circle cx="0" cy="-244" r="4.5" fill="' + INK + '"/><circle cx="0" cy="-218" r="4.5" fill="' + INK + '"/>' +
          '<path d="M-26-236q26 20 52 0" fill="none" stroke="#e2b93b" stroke-width="5" stroke-linecap="round"/>'
        : '<path d="M0-336V-210" stroke="' + dark + '" stroke-width="5"/>' +
          '<rect x="-62" y="-306" width="38" height="34" rx="6" fill="' + dark + '"' + o(4) + '/><rect x="24" y="-306" width="38" height="34" rx="6" fill="' + dark + '"' + o(4) + '/>' +
          '<path d="M-30-342L0-310 30-342" fill="none" stroke="' + dark + '" stroke-width="6" stroke-linejoin="round"/>' +
          '<rect x="-88" y="-216" width="176" height="20" rx="6" fill="#5a3b28"' + o(4) + '/><rect x="-12" y="-215" width="24" height="18" rx="3" fill="#e2b93b"' + o(3) + '/>');
    var helmet = (opts.home || opts.noHat) ? '' :
      '<g class="hat"><path d="M-70-462C-72-544 72-544 70-462Z" fill="#ece1c4"' + o() + '/>' +
      '<path d="M-71-478Q0-468 71-478L71-462Q0-452-71-462Z" fill="#b39a5f"/>' +
      '<path d="M-108-462C-110-444-60-446 0-446C60-446 110-444 108-462C100-472 60-458 0-458C-60-458-100-472-108-462Z" fill="#ece1c4"' + o() + '/>' +
      '<circle cx="0" cy="-524" r="7" fill="#ece1c4"' + o(4) + '/></g>';
    return legs +
      arm(-86, -324, 10, 'arm-l', sleeve + (opts.leftHand || '')) +
      '<rect x="-18" y="-360" width="36" height="28" fill="' + skin + '"' + o() + '/>' +
      body +
      arm(86, -324, -10, 'arm-r', sleeve + (opts.rightHand || '')) +
      '<g class="head">' +
      '<ellipse cx="-66" cy="-414" rx="12" ry="17" fill="' + skin + '"' + o() + '/><ellipse cx="66" cy="-414" rx="12" ry="17" fill="' + skin + '"' + o() + '/>' +
      '<path d="M-66-420C-66-492 66-492 66-420L62-386C56-348 30-334 0-334C-30-334-56-348-62-386Z" fill="' + skin + '"' + o() + '/>' +
      (helmet ? '' : '<path d="M-70-420C-78-470-46-494 0-492C46-494 78-470 70-420C64-446 48-464 0-462C-44-464-64-446-70-420Z" fill="' + hair + '"' + o() + '/>') +
      '<circle cx="-44" cy="-382" r="13" fill="#ee9c84" opacity=".55"/><circle cx="44" cy="-382" r="13" fill="#ee9c84" opacity=".55"/>' +
      '<g class="brows"><path class="brow brow-l" d="M-48-448q16-10 33-2" fill="none" stroke="' + hair + '" stroke-width="8" stroke-linecap="round"/>' +
      '<path class="brow brow-r" d="M15-450q17-8 33 2" fill="none" stroke="' + hair + '" stroke-width="8" stroke-linecap="round"/></g>' +
      eye(-28, -424, 9, 10, 5, '') + eye(28, -424, 9, 10, 5, '') +
      '<g fill="#dff3f7" fill-opacity=".22" stroke="' + INK + '" stroke-width="4.5"><circle cx="-28" cy="-424" r="19"/><circle cx="28" cy="-424" r="19"/></g>' +
      '<path d="M-9-428q9-7 18 0M-47-428L-64-420M47-428L64-420" fill="none" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"/>' +
      '<ellipse cx="0" cy="-394" rx="13" ry="11" fill="#e8a982"' + o(4) + '/>' +
      '<g transform="translate(0,-362)"><g class="mouth-closed"><rect x="-22" y="-5" width="44" height="15" rx="6" fill="#fff"' + o(4) + '/><path d="M-8-4v13M8-4v13" stroke="' + INK + '" stroke-width="2.5"/></g>' +
      '<g class="mouth-open"><path d="M-19 0h38q0 28-19 28q-19 0-19-28z" fill="#6e1f24"' + o(4) + '/><rect x="-16" y="1" width="32" height="7" rx="2" fill="#fff"/></g></g>' +
      '<path d="M-52-372C-44-398-14-396 0-386C14-396 44-398 52-372C42-362 28-366 20-372C10-362-10-362-20-372C-28-366-42-362-52-372Z" fill="' + must + '"' + o(4) + '/>' +
      helmet +
      '</g>';
  }

  /* -------------------------------------------------------------- Kermit */
  /* Kermit Roosevelt at 24: tall and thin, khaki with rolled sleeves, red neckerchief, soft felt hat.
   * opts.noHat drops the hat; opts.wet flattens his hair and adds drips (after the rapids). */
  function kermit(opts) {
    opts = opts || {};
    var skin = '#efc4a0', shirt = opts.wet ? '#bfae7f' : '#d6c493', dark = '#b8a46f', pant = '#8f7b52', boot = '#4a3020', hair = '#3a2a1f';
    var sleeve = '<rect x="-11" y="56" width="22" height="84" rx="11" fill="' + skin + '"' + o() + '/><circle cx="0" cy="146" r="16" fill="' + skin + '"' + o() + '/>' +
      '<rect x="-16" y="-10" width="32" height="70" rx="14" fill="' + shirt + '"' + o() + '/><rect x="-18" y="50" width="36" height="16" rx="7" fill="' + dark + '"' + o(4) + '/>';
    var hat = (opts.noHat || opts.wet) ? '' :
      '<g class="hat"><path d="M-48-506C-54-566 54-566 48-506Z" fill="#7a5a3c"' + o() + '/>' +
      '<path d="M-20-540q20 10 40 0" fill="none" stroke="#5a4028" stroke-width="5" stroke-linecap="round"/>' +
      '<path d="M-49-520Q0-512 49-520L49-506Q0-498-49-506Z" fill="#4a3020"/>' +
      '<path d="M-98-500C-102-484-50-490 0-490C50-490 102-484 98-500C90-512 50-502 0-502C-50-502-90-512-98-500Z" fill="#7a5a3c"' + o() + '/></g>';
    var hairTop = opts.wet
      ? '<path d="M-54-462C-60-520-28-534 0-532C30-534 60-520 54-462C46-470 40-484 30-478C22-490 10-480 0-488C-10-478-22-490-30-478C-40-486-46-470-54-462Z" fill="' + hair + '"' + o() + '/>'
      : '<path d="M-56-462C-64-514-30-534 0-532C34-534 64-512 56-462C50-488 30-502 6-500C-20-502-44-490-56-462Z" fill="' + hair + '"' + o() + '/>';
    var drips = opts.wet ? '<g fill="#7fd0ea"' + o(2.5) + '><path class="drip" d="M-44-430q-8 13 0 19q8-6 0-19z"/><path class="drip d2" d="M48-440q-8 13 0 19q8-6 0-19z"/>' +
      '<path class="drip" style="animation-delay:-.4s" d="M-70-300q-8 13 0 19q8-6 0-19z"/><path class="drip d2" style="animation-delay:-1.2s" d="M70-260q-8 13 0 19q8-6 0-19z"/>' +
      '<path class="drip" style="animation-delay:-.8s" d="M-24-40q-8 13 0 19q8-6 0-19z"/></g>' : '';
    return bootLeg(-22, -214, 'leg leg-a', 36, 214, pant, boot) + bootLeg(22, -214, 'leg leg-b', 36, 214, pant, boot) +
      arm(-62, -362, 8, 'arm-l', sleeve + (opts.leftHand || '')) +
      '<rect x="-15" y="-402" width="30" height="32" fill="' + skin + '"' + o() + '/>' +
      '<path d="M-58-376C-70-376-72-360-70-346L-60-214C-59-204-52-200-44-200H44C52-200 59-204 60-214L70-346C72-360 70-376 58-376Z" fill="' + shirt + '"' + o() + '/>' +
      '<path d="M0-350V-226" stroke="' + dark + '" stroke-width="4"/>' +
      '<rect x="-46" y="-336" width="30" height="28" rx="5" fill="' + dark + '"' + o(3.5) + '/><rect x="16" y="-336" width="30" height="28" rx="5" fill="' + dark + '"' + o(3.5) + '/>' +
      '<rect x="-64" y="-232" width="128" height="16" rx="5" fill="#4a3020"' + o(3.5) + '/>' +
      '<path d="M-32-380L0-338 32-380Z" fill="#c8452f"' + o(4) + '/><circle cx="0" cy="-378" r="9" fill="#a8361f"' + o(3) + '/>' +
      arm(62, -362, -8, 'arm-r', sleeve + (opts.rightHand || '')) +
      '<g class="head">' +
      '<ellipse cx="-52" cy="-458" rx="10" ry="15" fill="' + skin + '"' + o() + '/><ellipse cx="52" cy="-458" rx="10" ry="15" fill="' + skin + '"' + o() + '/>' +
      '<path d="M-52-468C-52-532 52-532 52-468L50-440C46-406 26-392 0-392C-26-392-46-406-50-440Z" fill="' + skin + '"' + o() + '/>' +
      hairTop +
      '<g class="brows"><path class="brow brow-l" d="M-38-484q14-8 28-2" fill="none" stroke="' + hair + '" stroke-width="7" stroke-linecap="round"/>' +
      '<path class="brow brow-r" d="M10-486q14-6 28 2" fill="none" stroke="' + hair + '" stroke-width="7" stroke-linecap="round"/></g>' +
      eye(-21, -462, 10, 12, 5.5, 'b2') + eye(21, -462, 10, 12, 5.5, 'b2') +
      '<path d="M-2-454q-9 20 5 23" fill="none"' + o(4) + '/>' +
      mouth(0, -414, 36, 10) +
      (opts.bandage ? '<g transform="translate(30,-478) rotate(-20)"><rect x="-22" y="-8" width="44" height="16" rx="6" fill="#f4dcb8"' + o(3) + '/><rect x="-8" y="-22" width="16" height="44" rx="6" fill="#f4dcb8"' + o(3) + '/></g>' : '') +
      hat + '</g>' + drips;
  }
  /* Kermit as a boy at Sagamore Hill: a kid with his khaki shirt and red neckerchief. */
  function kermitKid() {
    return kid(20, { shirt: '#d6c493' }).replace('class="kid"', 'class="kid smile"') +
      '<path d="M-20-126L0-100 20-126Z" fill="#c8452f"' + o(3.5) + '/>';
  }

  /* -------------------------------------------------------------- Rondon */
  /* Colonel Candido Rondon at 48: shorter and very upright, olive uniform with gold buttons, kepi, neat mustache. */
  function rondon(opts) {
    opts = opts || {};
    var skin = '#b98258', tunic = '#8e8f62', dark = '#6f7048', pant = '#7d7e55', boot = '#2b2420', hair = '#1b1b22', gold = '#e2b93b';
    var sleeve = '<circle cx="0" cy="134" r="16" fill="' + skin + '"' + o() + '/><rect x="-16" y="106" width="32" height="14" rx="5" fill="' + dark + '"' + o(4) + '/>' +
      '<rect x="-17" y="-10" width="34" height="122" rx="15" fill="' + tunic + '"' + o() + '/>';
    return bootLeg(-24, -172, 'leg leg-a', 38, 172, pant, boot) + bootLeg(24, -172, 'leg leg-b', 38, 172, pant, boot) +
      '<path d="M-42-172V-60M42-172V-60" stroke="#c8452f" stroke-width="5" opacity=".0"/>' +
      arm(-68, -300, 6, 'arm-l', sleeve + (opts.leftHand || '')) +
      '<rect x="-15" y="-336" width="30" height="26" fill="' + skin + '"' + o() + '/>' +
      '<path d="M-62-312C-74-312-76-298-74-284L-66-180C-65-170-58-166-50-166H50C58-166 65-170 66-180L74-284C76-298 74-312 62-312Z" fill="' + tunic + '"' + o() + '/>' +
      '<rect x="-22" y="-326" width="44" height="18" rx="4" fill="' + dark + '"' + o(4) + '/>' +
      '<rect x="-76" y="-316" width="32" height="11" rx="4" fill="' + gold + '"' + o(3) + '/><rect x="44" y="-316" width="32" height="11" rx="4" fill="' + gold + '"' + o(3) + '/>' +
      '<rect x="-52" y="-290" width="32" height="28" rx="5" fill="' + dark + '"' + o(3.5) + '/><rect x="20" y="-290" width="32" height="28" rx="5" fill="' + dark + '"' + o(3.5) + '/>' +
      [-292, -262, -232, -206].map(function (y) { return '<circle cx="0" cy="' + y + '" r="5" fill="' + gold + '"' + o(2.5) + '/>'; }).join('') +
      '<rect x="-68" y="-198" width="136" height="18" rx="5" fill="#4a3020"' + o(3.5) + '/><rect x="-11" y="-197" width="22" height="16" rx="3" fill="' + gold + '"' + o(3) + '/>' +
      arm(68, -300, -6, 'arm-r', sleeve + (opts.rightHand || '')) +
      '<g class="head">' +
      '<ellipse cx="-54" cy="-388" rx="10" ry="15" fill="' + skin + '"' + o() + '/><ellipse cx="54" cy="-388" rx="10" ry="15" fill="' + skin + '"' + o() + '/>' +
      '<path d="M-54-392C-54-452 54-452 54-392L50-366C46-336 26-324 0-324C-26-324-46-336-50-366Z" fill="' + skin + '"' + o() + '/>' +
      '<path d="M-55-400q2 22 6 30l6-30zM55-400q-2 22-6 30l-6-30z" fill="' + hair + '"/>' +
      '<g class="brows"><path class="brow brow-l" d="M-38-410q14-5 28 0" fill="none" stroke="' + hair + '" stroke-width="7" stroke-linecap="round"/>' +
      '<path class="brow brow-r" d="M10-410q14-5 28 0" fill="none" stroke="' + hair + '" stroke-width="7" stroke-linecap="round"/></g>' +
      eye(-20, -390, 9, 10, 5, 'b3') + eye(20, -390, 9, 10, 5, 'b3') +
      '<path d="M-2-384q-10 18 6 20" fill="none"' + o(4) + '/>' +
      mouth(0, -340, 26, 4) +
      '<path d="M-30-352C-20-366-6-364 0-357C6-364 20-366 30-352C20-347 8-349 0-352C-8-349-20-347-30-352Z" fill="' + hair + '"' + o(3) + '/>' +
      '<g class="hat"><path d="M-50-418L-44-474Q0-484 44-474L50-418Z" fill="' + pant + '"' + o() + '/>' +
      '<ellipse cx="0" cy="-476" rx="44" ry="8" fill="' + dark + '"' + o(4) + '/>' +
      '<rect x="-50" y="-434" width="100" height="11" fill="' + gold + '"' + o(3) + '/>' +
      '<path d="M-54-420Q0-396 54-420Q0-410-54-420Z" fill="#2b2420"' + o(4) + '/>' +
      '<circle cx="0" cy="-454" r="8" fill="' + gold + '"' + o(3) + '/></g>' +
      '</g>';
  }

  /* -------------------------------------------------------- jungle animals */
  /* A South American tapir, facing left, feet at (0,0). About 190 tall, 330 long. */
  function tapir() {
    var c = '#5a4a44', d = '#43363a';
    function tl(x) { return '<rect x="' + x + '" y="-60" width="26" height="60" rx="10" fill="' + d + '"' + o(4.5) + '/>'; }
    return tl(-70) + tl(70) +
      '<ellipse cx="10" cy="-96" rx="128" ry="66" fill="' + c + '"' + o() + '/>' +
      tl(-96) + tl(40) +
      '<g class="dhead">' +
      '<path d="M-88-150q-20 20-10 56" fill="none" stroke="' + d + '" stroke-width="14" stroke-linecap="round"/>' +
      '<ellipse cx="-128" cy="-112" rx="52" ry="40" fill="' + c + '"' + o() + '/>' +
      '<path d="M-170-118C-196-114-206-94-200-70C-196-62-186-64-186-74C-188-88-180-96-164-98Z" fill="' + c + '"' + o() + '/>' +
      '<path class="ear" d="M-106-148q-6-30 14-34q12 12-2 38z" fill="' + c + '"' + o(4) + '/><path d="M-98-176q8 4 6 14" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>' +
      '<g transform="translate(-140,-122)"><g class="eye b2"><circle r="5.5" fill="' + INK + '"/><circle cx="1.8" cy="-1.8" r="1.8" fill="#fff"/></g></g>' +
      '<path d="M-176-92q8 6 18 2" fill="none"' + o(3) + '/>' +
      '</g>';
  }
  /* A small brown monkey sitting, about 150 tall. Feet at (0,0). Tail curls to the right. */
  function monkey(n) {
    var c = n ? '#6b4a33' : '#8a5a3a', face = '#e9c9a6';
    return '<g transform="translate(30,-40)"><g class="tail"><path d="M0 0q70 10 60 80q-6 40-40 34q-22-8-8-26" fill="none" stroke="' + INK + '" stroke-width="15" stroke-linecap="round"/>' +
      '<path d="M0 0q70 10 60 80q-6 40-40 34q-22-8-8-26" fill="none" stroke="' + c + '" stroke-width="8" stroke-linecap="round"/></g></g>' +
      '<ellipse cx="0" cy="-52" rx="40" ry="50" fill="' + c + '"' + o() + '/>' +
      '<ellipse cx="-22" cy="-10" rx="20" ry="12" fill="' + c + '"' + o(4) + '/><ellipse cx="22" cy="-10" rx="20" ry="12" fill="' + c + '"' + o(4) + '/>' +
      arm(-34, -80, 30, 'arm-l', '<rect x="-8" y="-4" width="16" height="60" rx="8" fill="' + c + '"' + o(4) + '/>') +
      arm(34, -80, -30, 'arm-r', '<rect x="-8" y="-4" width="16" height="60" rx="8" fill="' + c + '"' + o(4) + '/>') +
      '<g class="head"><circle cx="-36" cy="-128" r="14" fill="' + face + '"' + o(4) + '/><circle cx="36" cy="-128" r="14" fill="' + face + '"' + o(4) + '/>' +
      '<circle cx="0" cy="-128" r="38" fill="' + c + '"' + o() + '/>' +
      '<path d="M-26-130q0-22 26-18q26-4 26 18q4 30-26 32q-30-2-26-32z" fill="' + face + '"' + o(3.5) + '/>' +
      '<g transform="translate(-11,-132)"><g class="eye"><circle r="5" fill="' + INK + '"/></g></g><g transform="translate(11,-132)"><g class="eye"><circle r="5" fill="' + INK + '"/></g></g>' +
      '<path d="M-6-116h12" stroke="' + INK + '" stroke-width="3" stroke-linecap="round"/><path d="M-10-108q10 8 20 0" fill="none"' + o(3) + '/></g>';
  }
  /* A scarlet macaw perched, facing left, about 200 tall from its feet at (0,0). */
  function macaw() {
    return '<path d="M8-30L40 110L58 106L30-34Z" fill="#2f6bd5"' + o(4) + '/><path d="M2-30L18 120L34 118L22-34Z" fill="#e23b2e"' + o(4) + '/>' +
      '<ellipse cx="0" cy="-70" rx="34" ry="52" fill="#e23b2e"' + o() + '/>' +
      '<g class="wing-r"><path d="M8-100C46-96 56-40 34-10C22-30 10-60 8-100Z" fill="#f2b632"' + o(4) + '/><path d="M30-46C44-30 42-10 34-6C26-18 24-32 30-46Z" fill="#2f6bd5"' + o(3.5) + '/></g>' +
      '<g class="head"><circle cx="-10" cy="-134" r="30" fill="#e23b2e"' + o() + '/>' +
      '<path d="M-30-150q-10 12 0 24q12-2 14-12q-4-12-14-12z" fill="#fff8ea"' + o(3) + '/>' +
      '<path d="M-36-138C-60-142-62-112-48-102C-46-114-40-118-30-118Z" fill="#fff8ea"' + o(4) + '/><path d="M-48-102q-6-6-4-14" fill="none" stroke="' + INK + '" stroke-width="3"/>' +
      '<g transform="translate(-20,-140)"><g class="eye b3"><circle r="4.5" fill="' + INK + '"/></g></g></g>' +
      '<path d="M-14-18q-4 18 4 18M10-18q-4 18 4 18" fill="none" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/>';
  }
  /* One small ant, facing left. */
  function ant(c) {
    c = c || '#5a2a1f';
    return '<g class="ant"><path d="M-6 2l-6 10M2 2l0 12M10 2l6 10M-14-6l-8-10M-14-6l-12-2" stroke="' + INK + '" stroke-width="2.6" stroke-linecap="round" fill="none"/>' +
      '<circle cx="-16" cy="-2" r="7" fill="' + c + '"' + o(2.5) + '/><ellipse cx="0" cy="0" rx="7" ry="6" fill="' + c + '"' + o(2.5) + '/><ellipse cx="18" cy="-2" rx="12" ry="9" fill="' + c + '"' + o(2.5) + '/></g>';
  }

  /* --------------------------------------------------------- small folks */
  var SKINS = ['#f3c3a2', '#c68a5e', '#8a5a3c', '#e3ab7d', '#f6d9c8'];
  var SHIRTS = ['#e4573d', '#2f8f8a', '#f2b632', '#5b7bd5', '#d8669a', '#6aa84f'];
  var HAIRS = ['#2a1f1a', '#6b3f22', '#c98d3b', '#1b1b22', '#8a2f1d'];
  /* A simple child, about 190 tall. n picks the colour mix. */
  function kid(n, opts) {
    opts = opts || {};
    var skin = SKINS[n % SKINS.length], shirt = opts.shirt || SHIRTS[n % SHIRTS.length], hair = HAIRS[(n * 2 + 1) % HAIRS.length];
    var girl = n % 2 === 1;
    var a = '<rect x="-9" y="-4" width="18" height="58" rx="9" fill="' + skin + '"' + o(4) + '/>';
    return '<g class="kid">' +
      '<rect x="-22" y="-62" width="16" height="60" rx="8" fill="' + skin + '"' + o(4) + '/><rect x="6" y="-62" width="16" height="60" rx="8" fill="' + skin + '"' + o(4) + '/>' +
      arm(-30, -116, 14, 'arm-l', a) + arm(30, -116, -14, 'arm-r', a) +
      (girl ? '<path d="M-30-124h60l12 74h-84z" fill="' + shirt + '"' + o(4.5) + '/>'
            : '<rect x="-30" y="-124" width="60" height="50" rx="12" fill="' + shirt + '"' + o(4.5) + '/><rect x="-28" y="-80" width="56" height="30" rx="8" fill="#4a5a78"' + o(4.5) + '/>') +
      '<g class="head">' +
      (girl ? '<path d="M-42-150q-16 30 2 56M42-150q16 30-2 56" fill="none" stroke="' + hair + '" stroke-width="16" stroke-linecap="round"/>' : '') +
      '<circle cx="0" cy="-156" r="40" fill="' + skin + '"' + o(4.5) + '/>' +
      '<path d="M-40-160q-2-44 40-42q42-2 40 42q-18-26-40-24q-22-2-40 24z" fill="' + hair + '"' + o(4) + '/>' +
      '<g transform="translate(-14,-154)"><g class="eye"><circle r="5" fill="' + INK + '"/></g></g><g transform="translate(14,-154)"><g class="eye"><circle r="5" fill="' + INK + '"/></g></g>' +
      '<path class="frown" d="M-12-134q12-9 24 0" fill="none"' + o(4) + '/>' +
      '<path class="grin" d="M-14-140q14 16 28 0z" fill="#6e1f24"' + o(3.5) + '/>' +
      '</g></g>';
  }
  /* A grown-up seen from a distance (families in the park). */
  function grownup(n) {
    var skin = SKINS[(n + 2) % SKINS.length], top = SHIRTS[(n + 3) % SHIRTS.length], hair = HAIRS[n % HAIRS.length], lady = n % 2 === 0;
    return '<rect x="-20" y="-110" width="16" height="108" rx="8" fill="' + (lady ? skin : '#4a5a78') + '"' + o(4) + '/><rect x="4" y="-110" width="16" height="108" rx="8" fill="' + (lady ? skin : '#4a5a78') + '"' + o(4) + '/>' +
      (lady ? '<path d="M-30-212h60l16 130h-92z" fill="' + top + '"' + o(4.5) + '/>' : '<rect x="-32" y="-212" width="64" height="104" rx="14" fill="' + top + '"' + o(4.5) + '/>') +
      (lady ? '<path d="M-42-250q-2-46 42-46q44 0 42 46q4 34-8 52h-68q-12-18-8-52z" fill="' + hair + '"' + o(4) + '/>' : '') +
      '<circle cx="0" cy="-244" r="36" fill="' + skin + '"' + o(4.5) + '/>' +
      (lady ? '<path d="M-36-250q4-34 36-32q32-2 36 32q-18-18-36-16q-18-2-36 16z" fill="' + hair + '"' + o(4) + '/>'
            : '<path d="M-40-256q40-22 80 0l-4-12q-36-30-72 0z" fill="#f2e6d0"' + o(4) + '/><path d="M-30-266q30-30 60 0z" fill="#f2e6d0"' + o(4) + '/>') +
      '<circle cx="-12" cy="-242" r="4.5" fill="' + INK + '"/><circle cx="12" cy="-242" r="4.5" fill="' + INK + '"/>' +
      '<path d="M-12-226q12 12 24 0" fill="none"' + o(3.5) + '/>';
  }

  /* ========================================================== Episode 3: Amelia's world ==========
   * Same rules as above: feet at (0,0); classes .head .arm-l .arm-r .leg-a .leg-b .brow-l .brow-r
   * .mouth-open .mouth-closed so scenes can pose and talk with them. */

  /* Leather flying helmet with goggles pushed up on the forehead. Drawn in head coordinates (face top near -470). */
  function helmet(leather, strap) {
    leather = leather || '#7a4a2e'; strap = strap || '#4f3220';
    function lens(x) {
      return '<circle cx="' + x + '" cy="-4" r="19" fill="#c9a24a"' + o(4) + '/><circle cx="' + x + '" cy="-4" r="12" fill="#bfe3ee" stroke="' + INK + '" stroke-width="2.5"/>' +
        '<path d="M' + (x - 6) + '-9q4-4 9-2" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>';
    }
    return '<g class="hat">' +
      '<path d="M-58-462C-68-440-66-412-54-394L-38-410C-44-426-44-444-46-462Z" fill="' + leather + '"' + o(4.5) + '/>' +
      '<path d="M58-462C68-440 66-412 54-394L38-410C44-426 44-444 46-462Z" fill="' + leather + '"' + o(4.5) + '/>' +
      '<path d="M-60-462C-66-552 66-552 60-462C42-486-42-486-60-462Z" fill="' + leather + '"' + o() + '/>' +
      '<path d="M-59-488Q0-470 59-488" fill="none" stroke="' + strap + '" stroke-width="12" stroke-linecap="round"/>' +
      '<path d="M0-534V-484" stroke="' + strap + '" stroke-width="5" opacity=".55"/>' +
      '<g transform="translate(0,-506)"><path d="M-64 2Q0 14 64 2" fill="none" stroke="' + INK + '" stroke-width="7" stroke-linecap="round"/>' + lens(-27) + lens(27) +
      '<path d="M-9-4h18" stroke="#c9a24a" stroke-width="7"/></g></g>';
  }

  /* One woman pilot, two palettes: amelia() and neta(). opts: noHat, noJacket, jacketLater (blouse now, a .jk layer
   * of jacket fades in later), scarf (default true), leftHand/rightHand. */
  function pilotWoman(pal, opts) {
    opts = opts || {};
    var skin = pal.skin, hair = pal.hair, jk = pal.jacket, knit = pal.knit, blouse = '#f4efe3';
    var later = !!opts.jacketLater, bare = !!opts.noJacket || later, vis = later ? ' style="opacity:0"' : '';
    var base = '<circle cx="0" cy="142" r="15" fill="' + skin + '"' + o() + '/>';
    var jkSleeve = '<rect x="-15" y="-12" width="30" height="132" rx="13" fill="' + jk + '"' + o() + '/><rect x="-17" y="102" width="34" height="18" rx="7" fill="' + knit + '"' + o(4) + '/>';
    var sleeve = bare
      ? base + '<rect x="-13" y="-10" width="26" height="122" rx="12" fill="' + blouse + '"' + o() + '/><rect x="-15" y="98" width="30" height="14" rx="6" fill="' + blouse + '"' + o(4) + '/>' +
        (later ? '<g class="jk"' + vis + '>' + jkSleeve + '</g>' : '')
      : base + jkSleeve;
    var shirt = bare ? '<path d="M-48-352C-60-352-62-338-60-324L-52-210C-51-200-44-196-36-196H36C44-196 51-200 52-210L60-324C62-338 60-352 48-352Z" fill="' + blouse + '"' + o() + '/>' +
      '<path d="M-20-352L0-322 20-352" fill="none" stroke="#d8cfba" stroke-width="5" stroke-linecap="round"/>' : '';
    var coat = '<path d="M-50-352C-62-352-64-338-62-324L-54-206C-53-196-46-192-38-192H38C46-192 53-196 54-206L62-324C64-338 62-352 50-352Z" fill="' + jk + '"' + o() + '/>' +
      '<rect x="-55" y="-218" width="110" height="24" rx="9" fill="' + knit + '"' + o(4) + '/>' +
      '<path d="M0-322V-218" stroke="#4f3220" stroke-width="5"/>' +
      '<rect x="-44" y="-296" width="28" height="24" rx="5" fill="none" stroke="#4f3220" stroke-width="4"/><rect x="16" y="-296" width="28" height="24" rx="5" fill="none" stroke="#4f3220" stroke-width="4"/>' +
      '<path d="M-42-356C-42-380-18-380 0-366C18-380 42-380 42-356C28-340 14-346 0-334C-14-346-28-340-42-356Z" fill="#efe3c8"' + o(4) + '/>';
    var scarf = opts.scarf === false ? '' :
      '<path d="M-30-362C-14-346 14-346 30-362L34-346C16-326-16-326-34-346Z" fill="#fffdf6"' + o(4) + '/>' +
      '<path d="M-6-340L-24-262-4-274 10-256 14-338Z" fill="#fffdf6"' + o(4) + '/>' +
      '<g transform="translate(26,-350)"><g class="scarf"><path d="M0 0C34-14 84-8 132 20C100 24 62 22 22 16Z" fill="#fffdf6"' + o(4) + '/><path d="M40 4C70 6 96 14 118 22" fill="none" stroke="#e8dfcb" stroke-width="3"/></g></g>';
    var hairBit = '<path d="M-52-446C-66-440-62-420-50-418L-46-440Z" fill="' + hair + '"' + o(3.5) + '/><path d="M52-446C66-440 62-420 50-418L46-440Z" fill="' + hair + '"' + o(3.5) + '/>';
    var hairTop = '<path d="M-56-452C-66-522-30-542 4-540C42-542 68-514 56-452C54-436 58-422 50-406C44-426 42-440 38-450C16-478-14-480-38-452C-42-436-44-424-50-406C-58-422-54-436-56-452Z" fill="' + hair + '"' + o() + '/>' +
      '<path d="M-6-536Q-34-500-54-466" fill="none" stroke="#8a6030" stroke-width="4.5" stroke-linecap="round"/>' +
      '<path d="M-30-514q22-14 46-4" fill="none" stroke="#d8b078" stroke-width="5" stroke-linecap="round" opacity=".7"/>' +
      '<path d="M-58-418q-12 4-8 16q10 0 10-12zM58-418q12 4 8 16q-10 0-10-12z" fill="' + hair + '"' + o(3.5) + '/>';
    var fr = ''; [[-30, -436], [-22, -430], [-36, -428]].forEach(function (p) { fr += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="2.6"/><circle cx="' + (-p[0]) + '" cy="' + p[1] + '" r="2.6"/>'; });
    return bootLeg(-20, -204, 'leg leg-a', 34, 204, pal.pant, pal.boot) + bootLeg(20, -204, 'leg leg-b', 34, 204, pal.pant, pal.boot) +
      arm(-56, -336, 8, 'arm-l', sleeve + (opts.leftHand || '')) +
      '<rect x="-13" y="-392" width="26" height="42" fill="' + skin + '"' + o() + '/>' +
      shirt +
      (later ? '<g class="jk"' + vis + '>' + coat + '</g>' : (bare ? '' : coat)) +
      scarf +
      arm(56, -336, -8, 'arm-r', sleeve + (opts.rightHand || '')) +
      '<g class="head">' +
      '<ellipse cx="-48" cy="-446" rx="9" ry="13" fill="' + skin + '"' + o() + '/><ellipse cx="48" cy="-446" rx="9" ry="13" fill="' + skin + '"' + o() + '/>' +
      '<path d="M-48-468C-48-530 48-530 48-468L46-442C42-408 24-394 0-394C-24-394-42-408-46-442Z" fill="' + skin + '"' + o() + '/>' +
      (opts.noHat ? hairTop : hairBit) +
      '<circle cx="-34" cy="-424" r="12" fill="#ee9c84" opacity=".4"/><circle cx="34" cy="-424" r="12" fill="#ee9c84" opacity=".4"/>' +
      '<g fill="' + (pal.fleck || '#c98d68') + '">' + fr + '</g>' +
      '<g class="brows"><path class="brow brow-l" d="M-36-486q14-8 28-2" fill="none" stroke="' + hair + '" stroke-width="6" stroke-linecap="round"/>' +
      '<path class="brow brow-r" d="M8-488q14-6 28 2" fill="none" stroke="' + hair + '" stroke-width="6" stroke-linecap="round"/></g>' +
      eye(-21, -462, 10, 12, 5.5, 'b2') + eye(21, -462, 10, 12, 5.5, 'b2') +
      '<path d="M-33-471q11-9 23-2M10-473q12-7 23 2" fill="none" stroke="' + INK + '" stroke-width="3.5" stroke-linecap="round"/>' +
      '<path d="M-2-452q-8 18 4 21" fill="none"' + o(4) + '/>' +
      mouth(0, -414, 34, 13, '#c0524a') +
      (opts.noHat ? '' : helmet(pal.leather, pal.strap)) +
      '</g>';
  }
  var AMELIA = { skin: '#f7dcc6', hair: '#b98a52', jacket: '#8a5a3a', knit: '#c9b78f', pant: '#a8895a', boot: '#4a3020', leather: '#7a4a2e', strap: '#4f3220' };
  var NETA = { skin: '#f3d2b8', hair: '#3a2a1f', jacket: '#6d8190', knit: '#4f6370', pant: '#4f6370', boot: '#3a2a1f', leather: '#5a4636', strap: '#3a2a1f', fleck: '#d9ad90' };
  /* Amelia Earhart at 23 to 39: honey-brown hair, freckles, leather flying helmet with goggles up, brown jacket, white silk scarf. */
  function amelia(opts) { return pilotWoman(AMELIA, opts); }
  /* Neta Snook, her flying teacher (silent): bare dark hair, blue-grey coveralls, no scarf. */
  function neta(opts) { opts = opts || {}; if (opts.scarf == null) opts.scarf = false; if (opts.noHat == null) opts.noHat = true; return pilotWoman(NETA, opts); }
  /* Amelia at seven (and her sister Pidge, ameliaKid(3)): a simple kid with a bow. */
  function ameliaKid(n) {
    n = n == null ? 9 : n;   // 9 = Amelia, 13 = Pidge
    var k = kid(n, { shirt: n === 9 ? '#d9a441' : '#7aa7d8' }).replace('class="kid"', 'class="kid smile"');
    k = n === 9 ? k.replace(/#8a2f1d/g, '#b98a52') : k.replace(/#e3ab7d/g, '#f7dcc6').replace(/#c98d3b/g, '#8a5a35');
    var bow = n === 9 ? '#c8452f' : '#3f6fb5';
    return k + '<path d="M-24-194l-18-12 4 24zM-24-194l14-14 0 26z" fill="' + bow + '"' + o(3) + '/><circle cx="-26" cy="-193" r="5" fill="#26324a"/>';
  }

  /* One body for the men: kind is 'suit', 'flight', 'coverall', 'farm' or 'navy'. */
  function man(p, opts) {
    opts = opts || {};
    var skin = p.skin || '#f1c6a0', hair = p.hair || '#3a2a1f', shirt = p.shirt || '#f4efe3', pant = p.pant || '#55402f', shoe = p.shoe || '#33261f';
    var kind = p.kind || 'suit', coat = p.coat || '#2f3f5f', dk = p.dk || '#26324a';
    var longSleeve = kind !== 'farm' && kind !== 'navy';
    var hand = '<circle cx="0" cy="146" r="16" fill="' + skin + '"' + o() + '/>';
    var sleeve = longSleeve
      ? hand + '<rect x="-16" y="-10" width="32" height="132" rx="14" fill="' + coat + '"' + o() + '/>' +
        (kind === 'suit' ? '<rect x="-17" y="108" width="34" height="14" rx="6" fill="#fff"' + o(3.5) + '/>' : kind === 'flight' ? '<rect x="-18" y="104" width="36" height="18" rx="7" fill="' + (p.knit || '#c9b78f') + '"' + o(4) + '/>' : '')
      : '<rect x="-11" y="56" width="22" height="84" rx="11" fill="' + skin + '"' + o() + '/>' + hand +
        '<rect x="-16" y="-10" width="32" height="70" rx="14" fill="' + shirt + '"' + o() + '/><rect x="-18" y="50" width="36" height="16" rx="7" fill="' + shirt + '"' + o(4) + '/>';
    var T = 'M-58-376C-70-376-72-360-70-346L-60-214C-59-204-52-200-44-200H44C52-200 59-204 60-214L70-346C72-360 70-376 58-376Z';
    var body;
    if (kind === 'suit') {
      body = '<path d="' + T + '" fill="' + coat + '"' + o() + '/>' +
        '<path d="M-30-376L0-322 30-376Z" fill="' + shirt + '"' + o(4) + '/>' +
        '<path d="M-7-362h14l8 84-15 16-15-16z" fill="' + (p.tie || '#c8452f') + '"' + o(4) + '/>' +
        '<path d="M-44-376L-28-376-2-318-26-286-56-340Z" fill="' + dk + '"' + o(4) + '/><path d="M44-376L28-376 2-318 26-286 56-340Z" fill="' + dk + '"' + o(4) + '/>' +
        '<circle cx="0" cy="-262" r="4.5" fill="' + INK + '"/><circle cx="0" cy="-232" r="4.5" fill="' + INK + '"/>' +
        '<rect x="30" y="-306" width="22" height="14" rx="3" fill="#fff"' + o(3) + '/>';
    } else if (kind === 'flight') {
      body = '<path d="' + T + '" fill="' + coat + '"' + o() + '/><rect x="-62" y="-224" width="124" height="24" rx="9" fill="' + (p.knit || '#c9b78f') + '"' + o(4) + '/>' +
        '<path d="M0-340V-224" stroke="#4f3220" stroke-width="5"/>' +
        '<rect x="-48" y="-306" width="32" height="28" rx="5" fill="none" stroke="#4f3220" stroke-width="4"/><rect x="16" y="-306" width="32" height="28" rx="5" fill="none" stroke="#4f3220" stroke-width="4"/>' +
        '<path d="M-46-378C-46-398-20-396 0-382C20-396 46-398 46-378C32-360 16-366 0-352C-16-366-32-360-46-378Z" fill="#efe3c8"' + o(4) + '/>';
    } else if (kind === 'coverall') {
      body = '<path d="' + T + '" fill="' + coat + '"' + o() + '/><path d="M0-340V-210" stroke="' + dk + '" stroke-width="5"/>' +
        '<rect x="-50" y="-320" width="34" height="30" rx="5" fill="' + dk + '" opacity=".55"/><rect x="18" y="-320" width="34" height="30" rx="5" fill="' + dk + '" opacity=".55"/>' +
        '<path d="M-26-376L0-340 26-376" fill="none" stroke="' + dk + '" stroke-width="7" stroke-linejoin="round"/><circle cx="-24" cy="-262" r="9" fill="#2b2a33" opacity=".3"/>';
    } else if (kind === 'farm') {
      body = '<path d="' + T + '" fill="' + shirt + '"' + o() + '/>' +
        '<path d="M-48-374L-40-214H40L48-374L22-374 0-330-22-374Z" fill="' + (p.vest || '#6b5a3f') + '"' + o(4) + '/>' +
        '<path d="M-30-374L-34-216M30-374L34-216" stroke="' + INK + '" stroke-width="5" opacity=".5"/>' +
        '<circle cx="0" cy="-300" r="4.5" fill="' + INK + '"/><circle cx="0" cy="-262" r="4.5" fill="' + INK + '"/><circle cx="0" cy="-226" r="4.5" fill="' + INK + '"/>' +
        '<path d="M-60-216h120" stroke="#5a3b28" stroke-width="12"/>';
    } else {   // navy: shirtsleeves, dark tie
      body = '<path d="' + T + '" fill="' + shirt + '"' + o() + '/><path d="M-28-376L0-340 28-376" fill="none" stroke="#d8cfba" stroke-width="6" stroke-linejoin="round"/>' +
        '<path d="M-7-358h14l7 80-14 14-14-14z" fill="' + (p.tie || '#1f2a44') + '"' + o(4) + '/>' +
        '<rect x="-64" y="-230" width="128" height="18" rx="5" fill="#4a3020"' + o(3.5) + '/>';
    }
    var legs = p.boots
      ? bootLeg(-22, -214, 'leg leg-a', 36, 214, pant, shoe) + bootLeg(22, -214, 'leg leg-b', 36, 214, pant, shoe)
      : leg(-22, -214, 'leg leg-a', 38, 214, pant, shoe) + leg(22, -214, 'leg leg-b', 38, 214, pant, shoe);
    var hairTop = p.hairStyle === 'bald' ? '<path d="M-54-458C-60-486-52-496-46-498L-48-466Z M54-458C60-486 52-496 46-498L48-466Z" fill="' + hair + '"' + o(3.5) + '/>'
      : p.hairStyle === 'slick'
        ? '<path d="M-54-462C-58-516-20-536 8-532C40-530 60-506 54-462C48-486 28-498 4-496C-22-494-44-482-54-462Z" fill="' + hair + '"' + o() + '/><path d="M-30-510q26-14 56-2" fill="none" stroke="#fff" stroke-width="4" opacity=".25" stroke-linecap="round"/>'
        : '<path d="M-56-462C-64-514-30-534 0-532C34-534 64-512 56-462C50-488 30-502 6-500C-20-502-44-490-56-462Z" fill="' + hair + '"' + o() + '/>';
    var hatC = p.hatC || '#7d7466', hat = '';
    if (p.hat === 'flat') hat = '<g class="hat"><path d="M-60-470C-62-522 46-536 66-486C52-476 26-482 0-480C-26-478-42-472-60-470Z" fill="' + hatC + '"' + o() + '/>' +
      '<path d="M-6-484C28-472 62-476 88-486C84-498 54-500 40-498Z" fill="' + hatC + '"' + o() + '/><path d="M-30-506q14 8 34 4M0-516q16 8 40 8" fill="none" stroke="#fff" stroke-width="3" opacity=".25"/></g>';
    else if (p.hat === 'peaked') hat = '<g class="hat"><path d="M-58-488C-62-552 62-552 58-488Z" fill="' + hatC + '"' + o() + '/><rect x="-59" y="-504" width="118" height="18" rx="4" fill="#2b2a33"/>' +
      '<circle cx="0" cy="-496" r="8" fill="#e2b93b"' + o(2.5) + '/><path d="M-64-486Q0-470 64-486L78-478Q0-458-78-478Z" fill="#2b2a33"' + o(3.5) + '/></g>';
    else if (p.hat === 'helmet') hat = helmet(p.leather, p.strap);
    var glasses = p.glasses ? '<g fill="#dff3f7" fill-opacity=".22" stroke="' + INK + '" stroke-width="4.5"><circle cx="-21" cy="-462" r="18"/><circle cx="21" cy="-462" r="18"/></g><path d="M-3-464q3-5 6 0M-39-464L-52-458M39-464L52-458" fill="none" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"/>' : '';
    var must = p.mustache ? '<path d="M-26-426C-18-438-4-436 0-428C4-436 18-438 26-426C16-418 6-422 0-422C-6-422-16-418-26-426Z" fill="' + hair + '"' + o(3.5) + '/>' : '';
    var stub = p.stubble ? '<path d="M-46-440C-38-406-16-396 0-396C16-396 38-406 46-440C34-424 16-416 0-416C-16-416-34-424-46-440Z" fill="' + hair + '" opacity=".28"/>' : '';
    return legs +
      arm(-62, -362, 8, 'arm-l', sleeve + (opts.leftHand || '')) +
      '<rect x="-15" y="-402" width="30" height="34" fill="' + skin + '"' + o() + '/>' +
      body +
      arm(62, -362, -8, 'arm-r', sleeve + (opts.rightHand || '')) +
      '<g class="head">' +
      '<ellipse cx="-52" cy="-458" rx="10" ry="15" fill="' + skin + '"' + o() + '/><ellipse cx="52" cy="-458" rx="10" ry="15" fill="' + skin + '"' + o() + '/>' +
      '<path d="M-52-468C-52-532 52-532 52-468L50-440C46-406 26-392 0-392C-26-392-46-406-50-440Z" fill="' + skin + '"' + o() + '/>' +
      stub + (p.hat === 'helmet' ? '' : hairTop) +
      '<circle cx="-36" cy="-430" r="12" fill="#ee9c84" opacity=".4"/><circle cx="36" cy="-430" r="12" fill="#ee9c84" opacity=".4"/>' +
      '<g class="brows"><path class="brow brow-l" d="M-38-484q14-8 28-2" fill="none" stroke="' + hair + '" stroke-width="7" stroke-linecap="round"/>' +
      '<path class="brow brow-r" d="M10-486q14-6 28 2" fill="none" stroke="' + hair + '" stroke-width="7" stroke-linecap="round"/></g>' +
      eye(-21, -462, 10, 12, 5.5, 'b2') + eye(21, -462, 10, 12, 5.5, 'b2') + glasses +
      '<path d="M-2-454q-9 20 5 23" fill="none"' + o(4) + '/>' + must +
      mouth(0, -410, 36, 10) + hat + '</g>';
  }
  /* George Putnam, the publisher: navy suit, round glasses, slicked hair. Silent. */
  function putnam(opts) { return man({ kind: 'suit', coat: '#2f3f5f', dk: '#26324a', tie: '#c8452f', hair: '#5b4a3c', hairStyle: 'slick', glasses: true, pant: '#2f3f5f', shoe: '#1f1a18' }, opts); }
  /* Wilmer Stultz, the pilot of the Friendship: brown flying jacket, helmet. Silent. */
  function stultz(opts) { return man({ kind: 'flight', coat: '#7a4a2e', hat: 'helmet', leather: '#5a4636', strap: '#3a2a1f', hair: '#6b4a33', pant: '#8a7a58', boots: true, shoe: '#3a2a1f', skin: '#efc4a0' }, opts); }
  /* Louis "Slim" Gordon, the mechanic: grey-blue coveralls, flat cap. Silent. */
  function gordon(opts) { return man({ kind: 'coverall', coat: '#6d7f8a', dk: '#4f6370', pant: '#6d7f8a', hat: 'flat', hatC: '#4f6370', hair: '#8a5a3a', shoe: '#2b231c', skin: '#f1c6a0', mustache: true }, opts); }
  /* Fred Noonan, the navigator: white shirt, dark tie, peaked cap. Silent. */
  function noonan(opts) { return man({ kind: 'navy', shirt: '#f4efe3', tie: '#1f2a44', hat: 'peaked', hatC: '#1f2a44', pant: '#3d4a63', hair: '#2a1f1a', shoe: '#2b231c', skin: '#efc4a0' }, opts); }
  /* The farmhand in the Irish field: tweed cap, waistcoat, rolled sleeves, boots. */
  function farmhand(opts) { return man({ kind: 'farm', shirt: '#efe6cf', vest: '#6b5a3f', pant: '#6b5c45', hat: 'flat', hatC: '#8a8070', hair: '#a8552f', boots: true, shoe: '#2b231c', stubble: true, skin: '#f0bf9a' }, opts); }

  /* ---------------------------------------------------------------- farm animals (episode 3) */
  /* A hen, about 130 tall, facing left. n picks white or brown. Add class "peck" to the parent to make her peck. */
  function chicken(n) {
    var c = n % 2 ? '#c8873f' : '#fbf5ea', d = n % 2 ? '#a8692a' : '#e3d8bf';
    return '<path d="M-10-50L-12-6M12-50L14-6" stroke="#e29a3a" stroke-width="7" stroke-linecap="round"/><path d="M-26-4H-2M-2-4H26" stroke="#e29a3a" stroke-width="7" stroke-linecap="round"/>' +
      '<path d="M40-96C74-134 90-100 78-66C64-72 50-80 40-96Z" fill="' + d + '"' + o(4) + '/><path d="M44-84C70-100 84-84 72-62" fill="none" stroke="' + INK + '" stroke-width="3" opacity=".4"/>' +
      '<ellipse cx="0" cy="-86" rx="50" ry="40" fill="' + c + '"' + o(4.5) + '/>' +
      '<path d="M-4-100C18-108 42-96 40-78C22-62-6-70-4-100Z" fill="' + d + '"' + o(4) + '/>' +
      '<g class="beakbob"><path d="M-44-104L-52-120" stroke="' + c + '" stroke-width="22" stroke-linecap="round"/>' +
      '<circle cx="-50" cy="-130" r="20" fill="' + c + '"' + o(4.5) + '/>' +
      '<circle cx="-58" cy="-152" r="7" fill="#d9372b"' + o(3) + '/><circle cx="-48" cy="-156" r="8" fill="#d9372b"' + o(3) + '/><circle cx="-38" cy="-151" r="7" fill="#d9372b"' + o(3) + '/>' +
      '<path d="M-68-132L-90-125-68-118Z" fill="#f2b632"' + o(3) + '/><path d="M-62-114q-3 12 4 14q6-4 2-14z" fill="#d9372b"' + o(2.5) + '/>' +
      '<circle cx="-56" cy="-134" r="4" fill="' + INK + '"/></g>';
  }
  /* A tabby cat, about 110 tall, facing left. opts.sleep: curled up asleep (about 60 tall). The tail has class "tail". */
  function cat(opts) {
    opts = opts || {};
    var c = '#e8964a', d = '#c27432';
    if (opts.sleep) {
      return '<g class="tail"><path d="M30-4C70 4 78-34 52-36" fill="none" stroke="' + INK + '" stroke-width="19" stroke-linecap="round"/><path d="M30-4C70 4 78-34 52-36" fill="none" stroke="' + c + '" stroke-width="11" stroke-linecap="round"/></g>' +
        '<ellipse cx="0" cy="-26" rx="58" ry="28" fill="' + c + '"' + o() + '/><path d="M-20-48l4 14M0-52l2 16M20-50l0 14" stroke="' + d + '" stroke-width="5" stroke-linecap="round"/>' +
        '<g class="head"><circle cx="-44" cy="-30" r="24" fill="' + c + '"' + o() + '/><path d="M-62-48l-4-22 20 10zM-34-54l8-20 10 22z" fill="' + c + '"' + o(4) + '/>' +
        '<path d="M-56-32q6 5 12 0M-40-32q6 5 12 0" fill="none" stroke="' + INK + '" stroke-width="3.5" stroke-linecap="round"/><path d="M-50-22l4 4 4-4" fill="none" stroke="' + INK + '" stroke-width="3" stroke-linecap="round"/></g>' +
        '<g class="zzz" fill="#5c6b78" font-size="26" font-weight="900" transform="translate(-30,-70)"><text>z</text><text x="8">z</text><text x="16">z</text></g>';
    }
    return '<g class="tail"><path d="M44-14C104-6 104-74 76-92" fill="none" stroke="' + INK + '" stroke-width="20" stroke-linecap="round"/><path d="M44-14C104-6 104-74 76-92" fill="none" stroke="' + c + '" stroke-width="11" stroke-linecap="round"/></g>' +
      '<path d="M-46-4C-52-68-14-96 26-82C58-70 58-10 46-4Z" fill="' + c + '"' + o() + '/><path d="M-12-70l6 20M10-72l2 22M30-62l-4 20" stroke="' + d + '" stroke-width="5" stroke-linecap="round"/>' +
      '<ellipse cx="-30" cy="-6" rx="22" ry="9" fill="' + c + '"' + o(4) + '/><ellipse cx="26" cy="-6" rx="22" ry="9" fill="' + c + '"' + o(4) + '/>' +
      '<g class="head"><circle cx="-34" cy="-96" r="30" fill="' + c + '"' + o() + '/><path d="M-58-112l-6-30 28 14zM-12-120l10-28 14 28z" fill="' + c + '"' + o(4) + '/>' +
      '<g transform="translate(-46,-98)"><g class="eye b2"><ellipse rx="6" ry="8" fill="#9bd36a"' + o(3) + '/><ellipse rx="2" ry="6.5" fill="' + INK + '"/></g></g><g transform="translate(-22,-98)"><g class="eye b2"><ellipse rx="6" ry="8" fill="#9bd36a"' + o(3) + '/><ellipse rx="2" ry="6.5" fill="' + INK + '"/></g></g>' +
      '<path d="M-38-86l4 4 4-4" fill="#e88a8a" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/><path d="M-62-90h-16M-62-84l-16 6M-6-90h16M-6-84l16 6" stroke="' + INK + '" stroke-width="2.5" stroke-linecap="round"/></g>';
  }

  /* A puffin, about 120 tall, facing left. */
  function puffin() {
    return '<path d="M-16-2l-10 8h22zM12-2l-10 8h22z" fill="#f2761f"' + o(3) + '/>' +
      '<ellipse cx="0" cy="-50" rx="32" ry="48" fill="#2b2a33"' + o(4) + '/><ellipse cx="-8" cy="-42" rx="20" ry="36" fill="#fbf5ea"/>' +
      '<g class="head"><circle cx="-6" cy="-108" r="28" fill="#2b2a33"' + o(4) + '/><ellipse cx="-14" cy="-104" rx="19" ry="20" fill="#fbf5ea"/>' +
      '<g transform="translate(-20,-112)"><g class="eye b2"><circle r="6" fill="#fff"/><circle cx="-1" r="3.4" fill="' + INK + '"/></g></g><path d="M-30-120l12 6" stroke="#9aa3a8" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M-32-110L-74-100-34-82Z" fill="#f2761f"' + o(3.5) + '/><path d="M-32-110L-50-106-40-90-34-82Z" fill="#f2b632"' + o(3) + '/><path d="M-46-104l8 16" stroke="' + INK + '" stroke-width="2.5"/></g>';
  }

  /* A sheep, about 120 tall, facing left. Legs and face are dark, the wool is a cloud of circles. */
  function sheep() {
    var w = '#fbf5ea', wool = '';
    [[-44, -66, 28], [-16, -94, 30], [20, -96, 30], [48, -70, 28], [40, -42, 28], [-30, -40, 28], [4, -62, 34]].forEach(function (c) { wool += '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="' + c[2] + '" fill="' + w + '"' + o(4) + '/>'; });
    return '<rect x="-32" y="-44" width="13" height="44" rx="6" fill="#3a3340"' + o(3.5) + '/><rect x="-8" y="-44" width="13" height="44" rx="6" fill="#3a3340"' + o(3.5) + '/><rect x="16" y="-44" width="13" height="44" rx="6" fill="#3a3340"' + o(3.5) + '/><rect x="38" y="-44" width="13" height="44" rx="6" fill="#3a3340"' + o(3.5) + '/>' +
      wool + '<g class="head"><path d="M-64-96l-24 8 8 14z" fill="#3a3340"' + o(3) + '/><ellipse cx="-70" cy="-74" rx="22" ry="25" fill="#3a3340"' + o(4) + '/>' +
      '<circle cx="-78" cy="-80" r="5" fill="#fff"/><circle cx="-79" cy="-80" r="2.4" fill="' + INK + '"/><path d="M-86-62q8 6 16 0" fill="none" stroke="#fbf5ea" stroke-width="3" stroke-linecap="round"/>' +
      '<circle cx="-56" cy="-96" r="14" fill="' + w + '"' + o(3.5) + '/></g>';
  }
  /* A Holstein cow, about 250 tall and 380 wide, facing left. The mouth is .jaw so she can chew; the tail is .tail (use class "swish" on the parent). */
  function cow() {
    var wh = '#fbf5ea', bl = '#33303a';
    function lg(x) { return '<rect x="' + x + '" y="-96" width="26" height="96" rx="9" fill="' + wh + '"' + o(4.5) + '/><rect x="' + x + '" y="-18" width="26" height="18" rx="6" fill="#33261f"/>'; }
    return lg(-120) + lg(70) +
      '<g class="tail"><path d="M150-170C190-160 196-96 184-50" fill="none" stroke="' + INK + '" stroke-width="14" stroke-linecap="round"/><path d="M150-170C190-160 196-96 184-50" fill="none" stroke="' + wh + '" stroke-width="7" stroke-linecap="round"/><ellipse cx="184" cy="-40" rx="10" ry="18" fill="' + bl + '"' + o(3) + '/></g>' +
      '<ellipse cx="10" cy="-150" rx="168" ry="86" fill="' + wh + '"' + o() + '/>' +
      '<path d="M-60-200C-20-230 30-216 24-180C0-150-50-160-60-200Z" fill="' + bl + '"/><path d="M80-206C130-222 160-190 140-150C110-146 74-170 80-206Z" fill="' + bl + '"/><path d="M-30-120C0-140 40-120 28-96C0-86-30-96-30-120Z" fill="' + bl + '"/>' +
      '<ellipse cx="-4" cy="-76" rx="34" ry="18" fill="#f2a3a0"' + o(4) + '/>' + lg(-82) + lg(112) +
      '<g class="head"><path d="M-164-190l-12-44 30 22zM-126-196l8-40 20 34z" fill="#e9dcc0"' + o(3.5) + '/>' +
      '<ellipse cx="-96" cy="-176" rx="24" ry="12" transform="rotate(-24 -96 -176)" fill="' + wh + '"' + o(4) + '/>' +
      '<ellipse cx="-142" cy="-148" rx="50" ry="54" fill="' + wh + '"' + o() + '/>' +
      '<path d="M-152-196C-124-206-100-186-110-160C-130-156-150-168-152-196Z" fill="' + bl + '"/>' +
      '<g class="jaw"><ellipse cx="-170" cy="-112" rx="30" ry="22" fill="#f2a3a0"' + o(4) + '/><circle cx="-180" cy="-114" r="4.5" fill="' + INK + '"/><circle cx="-162" cy="-112" r="4.5" fill="' + INK + '"/></g>' +
      '<g transform="translate(-152,-158)"><g class="eye b2"><circle r="8.5" fill="#fff"/><circle cx="-1.5" r="4.6" fill="' + INK + '"/></g></g></g>';
  }

  /* A canary, about 70 across, facing left. The wing is class "wing-r" (it flaps when the parent has it animated). */
  function canaryBird() {
    return '<path d="M26-34l30-12-8 22 22 6-30 10z" fill="#f2b632"' + o(3.5) + '/>' +
      '<ellipse cx="0" cy="-30" rx="34" ry="28" fill="#ffd23c"' + o(4) + '/>' +
      '<g class="wing-r"><path d="M-2-40C20-52 38-30 22-12C6-14-8-24-2-40Z" fill="#f2b632"' + o(3.5) + '/></g>' +
      '<circle cx="-24" cy="-50" r="20" fill="#ffd23c"' + o(4) + '/><path d="M-42-52L-60-46-42-40Z" fill="#f2761f"' + o(3) + '/>' +
      '<circle cx="-30" cy="-54" r="4.5" fill="' + INK + '"/><path d="M-8-4v8M8-4v8" stroke="#f2761f" stroke-width="4" stroke-linecap="round"/>';
  }

  /* ------------------------------------------------- the three little pigs and the wolf (episode 4) */
  /* Things a pig can hold in its right hand (screen right). */
  var PIG_HELD = {
    straw: '<g transform="translate(0,66)"><path d="M-14-6L-20 40M-6-6L-8 44M2-6L4 46M10-6L16 42M-10-4L-30 34M6-4L24 36" stroke="#e8c45a" stroke-width="5" stroke-linecap="round"/><rect x="-14" y="-4" width="28" height="9" rx="4" fill="#c8452f"/></g>',
    sticks: '<g transform="translate(0,66)"><path d="M-12-20L-18 46M0-22L0 48M12-20L18 46" stroke="#7a5a3c" stroke-width="7" stroke-linecap="round"/><path d="M-12-20L-18 46M0-22L0 48M12-20L18 46" stroke="#9a7650" stroke-width="3" stroke-linecap="round"/></g>',
    brick: '<g transform="translate(0,72)"><rect x="-26" y="-14" width="52" height="28" rx="3" fill="#c8553f"' + o(4) + '/><path d="M-26 0H26M0-14V0" stroke="#e8a08f" stroke-width="3"/></g>',
    ball: '<g transform="translate(0,78)"><g class="ball"><circle r="27" fill="#e4573d"' + o(4.5) + '/><path d="M-27 0Q0 14 27 0M0-27Q-12 0 0 27" fill="none" stroke="#fff8ea" stroke-width="5"/></g></g>'
  };
  /* One of the three little pigs, about 310 tall with the hat, feet at (0,0), facing the viewer.
   * n = 0 Freddie (straw hat, yellow), 1 Matteo (green cap), 2 Clara (yellow hard hat, blue), 3 Grandma (white bun, glasses, lavender, apron).
   * opts.held: 'straw' | 'sticks' | 'brick' | 'ball' | 'none' | any markup (default: what that pig builds with; Grandma holds nothing).
   * opts.noHat; opts.muddy (mud spots, for the bath). Parts: .arm-l .arm-r .leg-a .leg-b .head .hat .mouth-open .pupil */
  function pig(n, opts) {
    opts = opts || {};
    var sk = '#f7b9bd', sn = '#f29aa4', hoof = '#8a5058';
    var cloth = ['#e2b93b', '#5f8f4e', '#3f7fb5', '#a58cc9'][n], clothDk = ['#c49a2a', '#4a7a3c', '#2f6a9c', '#8a72b0'][n];
    var heldKey = opts.held || ['straw', 'sticks', 'brick', 'none'][n];
    var held = heldKey === 'none' ? '' : (PIG_HELD[heldKey] || heldKey);
    var hat = opts.noHat ? '' : [
      '<g class="hat"><ellipse cx="0" cy="-262" rx="84" ry="17" fill="#f2cf62"' + o(4.5) + '/>' +
        '<path d="M-44-266C-44-308 44-308 44-266Z" fill="#f2cf62"' + o(4.5) + '/><path d="M-44-272Q0-262 44-272" fill="none" stroke="#c8452f" stroke-width="9"/>' +
        '<path d="M-84-262l-14 6M-80-256l-10 12M84-262l14 6M80-256l10 12" stroke="#d9b24a" stroke-width="4" stroke-linecap="round"/></g>',
      '<g class="hat"><path d="M-56-258C-60-306 54-310 58-262Z" fill="' + cloth + '"' + o(4.5) + '/>' +
        '<path d="M-58-262C-40-252 20-250 86-262C82-246 30-240-56-248Z" fill="' + clothDk + '"' + o(4) + '/><circle cx="0" cy="-298" r="7" fill="' + clothDk + '"' + o(3.5) + '/></g>',
      '<g class="hat"><path d="M-54-258C-54-316 54-316 54-258Z" fill="#ffd23c"' + o() + '/>' +
        '<rect x="-66" y="-264" width="132" height="15" rx="7" fill="#ffd23c"' + o(4.5) + '/><path d="M0-310V-262" stroke="#e0a81a" stroke-width="9" stroke-linecap="round"/></g>',
      '<g class="hat"><circle cx="0" cy="-282" r="24" fill="#f4f1ea"' + o(4.5) + '/><path d="M-40-262C-40-290 40-290 40-262Z" fill="#f4f1ea"' + o(4.5) + '/>' +
        '<path d="M-12-300q12-10 24 0" fill="none" stroke="#c9c2b4" stroke-width="4" stroke-linecap="round"/></g>'
    ][n];
    var limb = '<rect x="-11" y="-6" width="22" height="62" rx="11" fill="' + sk + '"' + o(4.5) + '/><ellipse cx="0" cy="58" rx="13" ry="11" fill="' + hoof + '"' + o(4) + '/>';
    var legPart = '<rect x="-14" y="0" width="28" height="62" rx="12" fill="' + sk + '"' + o(4.5) + '/><rect x="-14" y="48" width="28" height="14" rx="6" fill="' + hoof + '"/>';
    var mud = opts.muddy ? '<g fill="#7a5638" opacity=".85"><ellipse cx="-30" cy="-90" rx="14" ry="10"/><ellipse cx="22" cy="-70" rx="18" ry="11"/><ellipse cx="34" cy="-226" rx="12" ry="9"/><ellipse cx="-20" cy="-30" rx="10" ry="8"/><ellipse cx="-44" cy="-250" rx="9" ry="7"/></g>' : '';
    var specs = n === 3 ? '<g fill="none" stroke="' + INK + '" stroke-width="4"><circle cx="-24" cy="-226" r="17" fill="#fff" fill-opacity=".25"/><circle cx="24" cy="-226" r="17" fill="#fff" fill-opacity=".25"/><path d="M-7-228q7-6 14 0M-41-230l-16-6M41-230l16-6"/></g>' : '';
    var apron = n === 3 ? '<path d="M-34-120H34L40-62Q0-50-40-62Z" fill="#fbf5ea"' + o(4) + '/><path d="M-30-104h60" stroke="#e8a0b4" stroke-width="5"/>' : '';
    var lashes = n === 2 ? '<path d="M-36-238l-8-6M-30-242l-4-8M36-238l8-6M30-242l4-8" stroke="' + INK + '" stroke-width="3.5" stroke-linecap="round"/>' : '';
    var cls = n === 1 ? 'b2' : n === 2 ? 'b3' : '';
    return '' +
      '<path d="M50-104q30-8 26 14q-8 14-18 2q-6-10 12-14" fill="none" stroke="' + INK + '" stroke-width="11" stroke-linecap="round"/>' +
      '<path d="M50-104q30-8 26 14q-8 14-18 2q-6-10 12-14" fill="none" stroke="' + sk + '" stroke-width="5" stroke-linecap="round"/>' +
      '<g transform="translate(-22,-62)"><g class="leg leg-a">' + legPart + '</g></g>' +
      '<g transform="translate(22,-62)"><g class="leg leg-b">' + legPart + '</g></g>' +
      '<ellipse cx="0" cy="-112" rx="62" ry="62" fill="' + sk + '"' + o() + '/>' +
      '<path d="M-58-124H58C62-80 36-52 0-52C-36-52-62-80-58-124Z" fill="' + cloth + '"' + o(4.5) + '/>' +
      '<rect x="-28" y="-156" width="56" height="38" rx="6" fill="' + cloth + '"' + o(4) + '/>' +
      '<path d="M-24-156L-40-168M24-156L40-168" stroke="' + clothDk + '" stroke-width="8" stroke-linecap="round"/>' +
      '<circle cx="-16" cy="-144" r="4" fill="' + clothDk + '"/><circle cx="16" cy="-144" r="4" fill="' + clothDk + '"/>' + apron + mud +
      (n === 1 ? '<g transform="translate(0,-136)"><path d="M0 0L-28-16V16ZM0 0L28-16V16Z" fill="#c8452f"' + o(4) + '/><circle r="8" fill="#a8352a"' + o(3.5) + '/></g>' : '') +
      arm(-56, -146, 16, 'arm-l', limb) +
      arm(56, -146, -16, 'arm-r', limb + held) +
      '<g class="head">' +
      '<path d="M-50-232L-66-290-14-258Z" fill="' + sk + '"' + o(4.5) + '/><path d="M-46-246L-54-274-28-256Z" fill="' + sn + '"/>' +
      '<path d="M50-232L66-290 14-258Z" fill="' + sk + '"' + o(4.5) + '/><path d="M46-246L54-274 28-256Z" fill="' + sn + '"/>' +
      '<circle cx="0" cy="-208" r="62" fill="' + sk + '"' + o() + '/>' +
      '<circle cx="-40" cy="-186" r="12" fill="#ee8e96" opacity=".55"/><circle cx="40" cy="-186" r="12" fill="#ee8e96" opacity=".55"/>' +
      eye(-24, -226, 9, 11, 5, cls) + eye(24, -226, 9, 11, 5, cls) + lashes + specs +
      '<ellipse cx="0" cy="-194" rx="27" ry="19" fill="' + sn + '"' + o(4.5) + '/>' +
      '<ellipse cx="-9" cy="-194" rx="4.5" ry="7" fill="#b5606b"/><ellipse cx="9" cy="-194" rx="4.5" ry="7" fill="#b5606b"/>' +
      mouth(0, -168, 34, 12) +
      (opts.muddy ? '<ellipse cx="34" cy="-226" rx="12" ry="9" fill="#7a5638" opacity=".85"/>' : '') +
      hat +
      '</g>';
  }
  function grandmaPig(opts) { return pig(3, opts); }

  /* Things the wolf can hold (in opts.rightHand, the arm in front). */
  var WOLF_HELD = {
    suitcase: '<g transform="translate(0,150)"><path d="M-22 0v-12q0-10 10-10h24q10 0 10 10V0" fill="none" stroke="' + INK + '" stroke-width="7"/><rect x="-62" y="0" width="124" height="86" rx="10" fill="#b5673a"' + o() + '/><path d="M-62 30H62" stroke="#8a4a26" stroke-width="5"/><rect x="-46" y="20" width="18" height="20" rx="3" fill="#e2b93b"' + o(3) + '/><rect x="28" y="20" width="18" height="20" rx="3" fill="#e2b93b"' + o(3) + '/></g>',
  };
  /* The Big Bad Wolf, about 560 tall, standing, facing left (flip him with ART.put(..., true) to face right).
   * Parts: .cheek (scale it up to huff), .tail, .arm-l (behind) / .arm-r (in front), .leg-a / .leg-b, .head, .wbrow, .wpupil, .mouth-open.
   * opts.wet: dripping and droopy; opts.duck: a rubber duck on his head (class "duckhat"); opts.rightHand: 'suitcase' | markup. */
  function wolf(opts) {
    opts = opts || {};
    var fur = '#8d93a1', dk = '#6c7280', lt = '#dfe1e6';
    var limb = '<rect x="-15" y="-8" width="30" height="128" rx="14" fill="' + fur + '"' + o() + '/>' +
      '<path d="M-16 114C-20 138 20 140 16 114Z" fill="' + fur + '"' + o(4.5) + '/><path d="M-6 128v8M4 128v8" stroke="' + INK + '" stroke-width="3" stroke-linecap="round"/>';
    var held = opts.rightHand ? (WOLF_HELD[opts.rightHand] || opts.rightHand) : '';
    var legL = '<rect x="-18" y="0" width="36" height="186" rx="16" fill="' + fur + '"' + o() + '/><ellipse cx="-16" cy="182" rx="40" ry="16" fill="' + dk + '"' + o(4.5) + '/>';
    var legR = '<rect x="-18" y="0" width="36" height="186" rx="16" fill="' + fur + '"' + o() + '/><ellipse cx="-6" cy="182" rx="40" ry="16" fill="' + dk + '"' + o(4.5) + '/>';
    var wet = opts.wet ? '<g fill="#7fc4e0"' + o(2.5) + '><path class="drip" d="M-60-210q6 12 0 18q-6-6 0-18z"/><path class="drip d2" d="M40-250q6 12 0 18q-6-6 0-18z"/>' +
      '<path class="drip" d="M-100-392q6 12 0 18q-6-6 0-18z"/><path class="drip d2" d="M70-440q6 12 0 18q-6-6 0-18z"/></g>' : '';
    var ears = opts.wet ?
      '<path d="M10-478L-36-520 46-494Z" fill="' + fur + '"' + o() + '/><path d="M44-474L84-520 96-466Z" fill="' + dk + '"' + o() + '/>' :
      '<path d="M8-478L18-560 58-486Z" fill="' + fur + '"' + o() + '/><path d="M18-492L24-534 44-494Z" fill="#e7b6b8"/><path d="M44-474L82-546 94-466Z" fill="' + dk + '"' + o() + '/>';
    var duck = opts.duck ? '<g transform="translate(14,-490)"><g class="duckhat">' + rubberDuck() + '</g></g>' : '';
    return '' +
      '<g transform="translate(56,-190)"><g class="tail"><path d="M0 0C80 6 130-50 116-130C104-80 74-54 26-44C66-60 84-96 76-128C60-74 30-48 0-40Z" fill="' + fur + '"' + o() + '/>' +
      '<path d="M116-130C126-110 124-88 114-70C108-92 108-112 116-130Z" fill="' + lt + '"/></g></g>' +
      '<g transform="translate(-28,-196)"><g class="leg leg-a">' + legL + '</g></g>' +
      '<g transform="translate(28,-196)"><g class="leg leg-b">' + legR + '</g></g>' +
      arm(-62, -346, 12, 'arm-l', limb) +
      '<ellipse cx="0" cy="-286" rx="76" ry="118" fill="' + fur + '"' + o() + '/>' +
      '<ellipse cx="-8" cy="-268" rx="46" ry="88" fill="' + lt + '"/>' +
      '<path d="M-44-372l14 22 10-22 12 22 10-22 12 22 12-20" fill="' + lt + '" stroke="' + lt + '" stroke-width="2"/>' +
      arm(62, -346, -12, 'arm-r', limb + held) +
      '<g class="head">' + ears +
      '<path d="M66-436l32 10-22 12 26 14-34 4" fill="' + fur + '"' + o(4.5) + '/>' +
      '<ellipse cx="26" cy="-436" rx="68" ry="62" fill="' + fur + '"' + o() + '/>' +
      '<path d="M-22-470C-80-474-130-462-142-438C-140-416-104-404-24-408Z" fill="' + fur + '"' + o() + '/>' +
      '<path d="M-24-414C-70-412-112-414-136-426C-122-396-70-386-20-392Z" fill="' + lt + '"' + o(4.5) + '/>' +
      '<g transform="translate(-80,-414)"><g class="mouth-open"><path d="M-50-4Q0 12 52 0L48 16Q0 34-40 12Z" fill="#6e1f24"' + o(4) + '/><ellipse cx="4" cy="16" rx="16" ry="6" fill="#e8736a"/></g></g>' +
      '<path d="M-126-418L-120-404-112-418M-96-414L-90-400-84-414M-66-412L-60-398-54-412" fill="#fff" stroke="' + INK + '" stroke-width="2.5" stroke-linejoin="round"/>' +
      '<path class="mouth-closed" d="M-132-420Q-80-404-24-414" fill="none" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/>' +
      '<ellipse cx="-140" cy="-446" rx="15" ry="12" fill="' + INK + '"/><ellipse cx="-144" cy="-450" rx="5" ry="3.5" fill="#fff" opacity=".6"/>' +
      '<g transform="translate(-34,-414)"><g class="cheek"><circle r="34" fill="' + fur + '"' + o(4.5) + '/><circle class="redface" r="34" fill="#e0606a"' + o(4.5) + ' style="opacity:0"/><circle cx="-4" cy="6" r="12" fill="#ee8e96" opacity=".5"/></g></g>' +
      '<ellipse cx="-14" cy="-456" rx="14" ry="13" fill="#fff6c9"' + o(4) + '/><circle class="wpupil" cx="-18" cy="-455" r="6.5" fill="' + INK + '"/>' +
      '<path class="wbrow" d="' + (opts.wet ? 'M-36-478Q-14-490 6-486' : 'M-36-484Q-14-486 6-470') + '" fill="none" stroke="' + INK + '" stroke-width="8" stroke-linecap="round"/>' +
      duck + '</g>' + wet;
  }
  /* A yellow rubber duck, about 70 wide and 60 tall, feet at (0,0), facing left. */
  function rubberDuck() {
    return '<path d="M-30-4C-34-34 4-40 30-26C44-18 40-2 28 0H-22C-28 0-30-2-30-4Z" fill="#ffd23c"' + o(4) + '/>' +
      '<path d="M24-24q18-10 16 6" fill="#ffd23c"' + o(3.5) + '/>' +
      '<circle cx="-14" cy="-44" r="18" fill="#ffd23c"' + o(4) + '/><path d="M-30-44L-46-40-30-34Z" fill="#f2761f"' + o(3) + '/>' +
      '<circle cx="-18" cy="-48" r="3.5" fill="' + INK + '"/><path d="M0-18q10 6 18-2" fill="none" stroke="#e0a81a" stroke-width="4" stroke-linecap="round"/>';
  }

  return { INK: INK, o: o, put: put, eye: eye, mouth: mouth, arm: arm, chicken: chicken, cat: cat, puffin: puffin, sheep: sheep, cow: cow, canaryBird: canaryBird,
    amelia: amelia, neta: neta, ameliaKid: ameliaKid, man: man, helmet: helmet, putnam: putnam, stultz: stultz, gordon: gordon, noonan: noonan, farmhand: farmhand,
    bob: bob, al: al, baroness: baroness, baronessTop: baronessTop, LORGNETTE: LORGNETTE,
    horse: horse, rider: rider, hound: hound, deer: deer, deerHead: deerHead, kid: kid, grownup: grownup,
    bootLeg: bootLeg, teddy: teddy, kermit: kermit, kermitKid: kermitKid, rondon: rondon,
    tapir: tapir, monkey: monkey, macaw: macaw, ant: ant,
    pig: pig, grandmaPig: grandmaPig, wolf: wolf, rubberDuck: rubberDuck, PIG_HELD: PIG_HELD, WOLF_HELD: WOLF_HELD };
})();
