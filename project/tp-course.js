/* Mborevi Rape course engine: the kids' sibling of the Epu'ã engine (gn-course.js), for Guarani taught in Spanish.
 * The levels are the grades of the Paraguayan school system as the MEC organises Guarani teaching (Educación Inicial,
 * then the grades of the Educación Escolar Básica), not CEFR levels. The lessons are data (tp-grades.js); the pictures
 * are data (tp-pics.js); the sky (one Guarani constellation per grade) is data (tp-sky.js). This file is what every screen
 * uses to read them: the grades, the nights of each unit, the child's progress, the Milky Way path the tapir walks,
 * the games of a night, and the Guarani text helpers. It works the same on the design canvas and in the prototype. */
(function () {
  var C = window.tpCourse = window.tpCourse || {};

  /* ---------- grades ----------
     One level per school grade, in school order. Each grade is a constellation of the Guarani sky; each unit of the
     grade is one of its stars; each night (lesson) is a small star on the Milky Way between them. */
  var ORDER = [];
  var META = {};
  /* the grades come from tp-grades.js (window.__tpMeta), read when first asked for, whatever order the files load in */
  function load() {
    if (ORDER.length) return;
    (window.__tpMeta || []).forEach(function (g) { ORDER.push(g.code); META[g.code] = g; });
  }
  C.ORDER = function () { load(); return ORDER.slice(); };
  C.meta = function (g) { load(); return META[g] || META[ORDER[0]] || {}; };
  function all() { return window.__tpGrades || {}; }
  function dataOf(g) { return all()[g] || { units: [] }; }
  C.grades = function () {
    load();
    return ORDER.map(function (g) {
      var d = dataOf(g);
      var nights = 0, ready = 0;
      (d.units || []).forEach(function (u) { (u.nights || []).forEach(function (n) { nights++; if (n.words && n.words.length) ready++; }); });
      return Object.assign({}, META[g], { ready: ready > 0, written: ready, nights: nights, units: (d.units || []).length });
    });
  };
  /* can a grade be played (some of its nights are written)? A screen offers to go on to a grade only then: the last
     star of a grade never promises a next one whose nights are all still being written */
  C.gradeReady = function (code) {
    var list = C.grades();
    for (var i = 0; i < list.length; i++) if (list[i].code === code) return !!list[i].ready;
    return false;
  };
  C.gradeOf = function (id) { load(); var m = /^(pre|g\d)/.exec(id || ''); return m ? m[1] : ORDER[0]; };
  C.nextGrade = function (g) { load(); var i = ORDER.indexOf(g); return i >= 0 && i < ORDER.length - 1 ? ORDER[i + 1] : null; };

  /* ---------- Guarani text ----------
     One puso everywhere (U+0027); a vowel with the nasal mark is a letter of its own (a and ã differ); g̃ is g + U+0303,
     so text is counted by graphemes. */
  var PUSO = /[’‘ʼ´`ʹʻ]/g;
  C.norm = function (s) { var t = String(s == null ? '' : s); if (t.normalize) t = t.normalize('NFC'); return t.replace(PUSO, "'"); };
  C.fold = function (s) { return C.norm(s).toLowerCase().replace(/\s+/g, ' ').replace(/^[\s¿¡"«]+|[\s.,;:!?"»]+$/g, ''); };
  /* (one divider for all the words: to make it takes much longer than to divide) */
  var DIVIDER = null;
  C.chars = function (s) {
    var t = C.norm(s);
    if (typeof Intl !== 'undefined' && Intl.Segmenter) {
      try {
        DIVIDER = DIVIDER || new Intl.Segmenter('gn', { granularity: 'grapheme' });
        return Array.from(DIVIDER.segment(t), function (x) { return x.segment; });
      } catch (e) {}
    }
    return t.match(/[\s\S][̀-ͯ]*/g) || [];
  };
  /* A word's size in a box so many px wide: as given, but on a phone with larger letters (--letters: how many times
     larger, index.html) no larger than its longest word has room for, one letter with another .58 as wide as high */
  C.sized = function (px, room, gn) {
    var most = Math.max.apply(null, C.norm(gn).split(/\s+/).map(function (x) { return C.chars(x).length; }));
    return 'min(' + px + 'px, calc(' + Math.max(px, Math.round(10 * room / (0.58 * (most || 1))) / 10) + 'px / var(--letters, 1)))';
  };
  /* the letters of the achegety as a reader sees them: ch mb nd ng nt rr g̃ are one letter each */
  var DIGRAPHS = ['ch', 'mb', 'nd', 'ng', 'nt', 'rr'];
  C.letters = function (word) {
    var cs = C.chars(word), out = [];
    for (var i = 0; i < cs.length; i++) {
      var two = (cs[i] + (cs[i + 1] || '')).toLowerCase();
      if (DIGRAPHS.indexOf(two) >= 0) { out.push(cs[i] + cs[i + 1]); i++; } else out.push(cs[i]);
    }
    return out;
  };
  /* a stable shuffle: the same order every time for the same seed, so cards never jump between renders */
  C.shuffle = function (list, seed) {
    var out = list.slice();
    var r = C.rng(String(seed || ''));
    for (var k = out.length - 1; k > 0; k--) { var j = Math.floor(r() * (k + 1)); var t = out[k]; out[k] = out[j]; out[j] = t; }
    return out;
  };

  /* ---------- geometry: the Milky Way and the stars ---------- */
  C.rng = function (seed) {
    var h = 2166136261;
    var s = String(seed);
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    return function () {
      h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0;
      h = Math.imul(h ^ (h >>> 13), 3266489909) >>> 0;
      h ^= h >>> 16;
      return (h >>> 0) / 4294967296;
    };
  };
  function f1(v) { return Math.round(v * 10) / 10; }
  function cubic(p0, p1, p2, p3, t) {
    var u = 1 - t;
    return [u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
      u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]];
  }
  /* a chain of cubic curves, measured by length: at(0..1) is a point on it, d its SVG path */
  C.chain = function (segs) {
    var pts = [];
    segs.forEach(function (s, i) { for (var k = i === 0 ? 0 : 1; k <= 48; k++) pts.push(cubic(s[0], s[1], s[2], s[3], k / 48)); });
    var acc = [0];
    for (var i = 1; i < pts.length; i++) acc.push(acc[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    var total = acc[acc.length - 1];
    function at(f) {
      var L = Math.max(0, Math.min(1, f)) * total;
      var j = 1;
      while (j < acc.length - 1 && acc[j] < L) j++;
      var a = acc[j - 1], b = acc[j];
      var t = b > a ? (L - a) / (b - a) : 0;
      return [pts[j - 1][0] + (pts[j][0] - pts[j - 1][0]) * t, pts[j - 1][1] + (pts[j][1] - pts[j - 1][1]) * t];
    }
    var d = 'M' + f1(segs[0][0][0]) + ' ' + f1(segs[0][0][1]) + segs.map(function (s) {
      return 'C' + [s[1], s[2], s[3]].map(function (p) { return f1(p[0]) + ' ' + f1(p[1]); }).join(' ');
    }).join('');
    return { at: at, d: d, total: total };
  };
  /* a smooth curve through points (Catmull-Rom), as segments for chain() */
  C.smooth = function (P) {
    var segs = [];
    for (var i = 0; i < P.length - 1; i++) {
      var p0 = P[i - 1] || P[i], p1 = P[i], p2 = P[i + 1], p3 = P[i + 2] || P[i + 1];
      segs.push([p1, [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6], p2]);
    }
    return segs;
  };
  /* a five-point star; puffy rounds its tips (the stars on the path), plain keeps them sharp (small decorations) */
  C.starD = function (cx, cy, r, inner) {
    var k = inner || 0.5, out = [];
    for (var i = 0; i < 10; i++) {
      var a = -Math.PI / 2 + (i * Math.PI) / 5;
      var rr = i % 2 ? r * k : r;
      out.push(f1(cx + rr * Math.cos(a)) + ' ' + f1(cy + rr * Math.sin(a)));
    }
    return 'M' + out.join('L') + 'Z';
  };
  C.puffyD = function (cx, cy, r, inner) {
    var k = inner || 0.55, P = [];
    for (var i = 0; i < 10; i++) {
      var a = -Math.PI / 2 + (i * Math.PI) / 5;
      var rr = i % 2 ? r * k : r;
      P.push([cx + rr * Math.cos(a), cy + rr * Math.sin(a)]);
    }
    function mid(a, b) { return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; }
    function p(q) { return f1(q[0]) + ' ' + f1(q[1]); }
    var d = '';
    for (var j = 0; j < 10; j += 2) {
      var tip = P[j], prev = P[(j + 9) % 10], next = P[(j + 1) % 10];
      var m1 = mid(prev, tip), m2 = mid(tip, next);
      var a1 = [tip[0] + (m1[0] - tip[0]) * 0.24, tip[1] + (m1[1] - tip[1]) * 0.24];
      var a2 = [tip[0] + (m2[0] - tip[0]) * 0.24, tip[1] + (m2[1] - tip[1]) * 0.24];
      d += (j === 0 ? 'M' : 'L') + p(prev) + 'L' + p(a1) + 'Q' + p(tip) + ' ' + p(a2);
    }
    return d + 'Z';
  };
  C.sparkleD = function (cx, cy, r) {
    var k = r * 0.22;
    return 'M' + f1(cx) + ' ' + f1(cy - r) + 'Q' + f1(cx + k) + ' ' + f1(cy - k) + ' ' + f1(cx + r) + ' ' + f1(cy) +
      'Q' + f1(cx + k) + ' ' + f1(cy + k) + ' ' + f1(cx) + ' ' + f1(cy + r) + 'Q' + f1(cx - k) + ' ' + f1(cy + k) + ' ' + f1(cx - r) + ' ' + f1(cy) +
      'Q' + f1(cx - k) + ' ' + f1(cy - k) + ' ' + f1(cx) + ' ' + f1(cy - r) + 'Z';
  };
  C.circleD = function (cx, cy, r) {
    return 'M' + f1(cx - r) + ' ' + f1(cy) + 'a' + f1(r) + ' ' + f1(r) + ' 0 1 0 ' + f1(2 * r) + ' 0a' + f1(r) + ' ' + f1(r) + ' 0 1 0 ' + f1(-2 * r) + ' 0Z';
  };
  /* a field of twinkling stars that never moves between renders: one path of dots, one of sparkles */
  /* avoid: optional boxes [x0, y0, x1, y1] kept clear of stars (a title over the sky) */
  C.starfield = function (seed, w, top, h, count, avoid) {
    var r = C.rng(seed), dots = '', sparks = '', dim = '';
    for (var i = 0; i < count; i++) {
      var x = r() * w, y = top + r() * h, s = 0.7 + r() * 1.6;
      if (avoid && avoid.some(function (b) { return x > b[0] - 6 && x < b[2] + 6 && y > b[1] - 6 && y < b[3] + 6; })) continue;
      if (i % 7 === 0) sparks += C.sparkleD(x, y, s * 2.7);
      else if (i % 3 === 0) dim += C.circleD(x, y, s);
      else dots += C.circleD(x, y, s);
    }
    return { dots: dots || 'M0 0', sparks: sparks || 'M0 0', dim: dim || 'M0 0' };
  };
  /* the boxes every game screen keeps clear of stars (390 × 844): its header (a dot by a letter would read as one more
     mark, a dot beside the dots of its rounds as one more round), and what Mborevi'i says beside him at the bottom (a
     word or a page, then up to three lines of Spanish), wherever that stands: a short window makes the drawing shorter,
     by up to 124 px (data-need, index.html), and the bottom comes up with it */
  C.SKY_CLEAR = [[0, 46, 390, 92], [118, 576, 390, 806]];
  /* dust inside the Milky Way band: tiny dots scattered along the curve */
  C.dust = function (band, seed, count, spread) {
    var r = C.rng(seed), a = '', b = '';
    for (var i = 0; i < count; i++) {
      var p = band.at(r());
      var off = (r() - 0.5) * (spread || 70), tilt = (r() - 0.5) * 2;
      var d = C.circleD(p[0] + off * 0.7, p[1] + off * 0.7 * tilt, 0.5 + r() * 1.2);
      if (i % 2) a += d; else b += d;
    }
    return { a: a || 'M0 0', b: b || 'M0 0' };
  };

  /* ---------- the course ---------- */
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  C.units = function (g) { return dataOf(g).units || []; };
  C.unit = function (g, n) { var us = C.units(g); for (var i = 0; i < us.length; i++) if (us[i].n === n) return us[i]; return null; };
  C.nightId = function (g, u, k) { return g + 'u' + pad(u) + 'n' + k; };
  C.checkId = function (g, u) { return g + 'u' + pad(u) + 'c'; };
  /* every step of a grade in order: for each unit its nights, then its big star (the unit check); ear: the unit is
     played by ear on every track (its ear: true in tp-grades.js) */
  C.sessions = function (g) {
    var list = [];
    C.units(g).forEach(function (u) {
      var ear = !!u.ear;
      (u.nights || []).forEach(function (n, k) {
        list.push({ id: C.nightId(g, u.n, k + 1), grade: g, unit: u.n, night: k + 1, kind: 'night', ready: !!(n.words && n.words.length), gn: n.gn || '', es: n.es || '', ear: ear, data: n });
      });
      var nw = (u.nights || []).some(function (n) { return n.words && n.words.length; });
      list.push({ id: C.checkId(g, u.n), grade: g, unit: u.n, night: 0, kind: 'check', ready: nw, gn: 'Mbyja guasu', es: 'La estrella grande', ear: ear, data: u });
    });
    return list;
  };
  C.session = function (id) {
    var list = C.sessions(C.gradeOf(id));
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  };
  /* where the tapir walks once a step is done (state: with that step done): the next step after it that is not done
     yet, so that he passes by steps already done (progress kept from before a unit moved up, as the alphabet unit
     did); with none after it, the grade's next step (C.next), if any */
  C.onward = function (state, id) {
    var list = C.sessions(C.gradeOf(id));
    for (var i = 0; i < list.length; i++) {
      if (list[i].id !== id) continue;
      for (var j = i + 1; j < list.length; j++) if (!C.complete(state, list[j])) return list[j];
      break;
    }
    return C.next(state, C.gradeOf(id));
  };
  /* the words met so far in a unit, up to and including a night (the big star asks about all of them) */
  C.unitWords = function (g, n) {
    var u = C.unit(g, n);
    var out = [];
    if (u) (u.nights || []).forEach(function (x) { (x.words || []).forEach(function (w) { out.push(w); }); });
    return out;
  };
  /* The big star brings words back: C.REVIEW(n) of its questions (one in a grade's second unit, two from its third
     on) are about words of the grade's earlier units whose big star is lit, so that a word met in one unit is asked
     again later. C.reviewWords: those words (each with the unit it comes from, unitN), by ear (oral) only the ones that
     can be heard; never a word, or a picture, that this unit teaches too (the alphabet unit borrows a few words of
     later units early: they are this unit's own here, not brought back). */
  C.REVIEW = function (unitN) { return unitN >= 3 ? 2 : unitN === 2 ? 1 : 0; };
  C.reviewWords = function (state, g, unitN, oral) {
    var lit = (state && state.checks) || {};
    var mine = {};
    C.unitWords(g, unitN).forEach(function (w) { mine['w:' + bare(w.gn)] = 1; mine['p:' + (w.pic || w.gn)] = 1; });
    var out = [];
    C.units(g).forEach(function (u) {
      if (u.n >= unitN || !lit[C.checkId(g, u.n)]) return;
      (u.nights || []).forEach(function (x) {
        (x.words || []).forEach(function (w) {
          if ((oral && !C.voiced(w)) || mine['w:' + bare(w.gn)] || mine['p:' + (w.pic || w.gn)]) return;
          out.push(Object.assign(C.word(w), { unitN: u.n }));
        });
      });
    });
    return out;
  };

  /* The words to go over again: those a child picked wrong at the first try in a picking game (Pick: heard, read or
     placed) or in the big star, kept by grade, folded as the clips' keys are, the latest last (C.MISSED of them in a
     grade at most: the oldest give way). A word goes once it is picked right at the first try. The big star asks them
     first (Check: where a night has its turn, and among the words brought back), and the grown-ups' screen names
     them. C.tried: the kept words after one more try (the same object when nothing changes) */
  C.MISSED = 24;
  C.missedOf = function (state, g) {
    var out = {}, list = ((state && state.missed) || {})[g];
    (Array.isArray(list) ? list : []).forEach(function (w) { out[w] = 1; });
    return out;
  };
  C.tried = function (missed, g, gn, ok) {
    var w = C.fold(gn || ''), was = (missed || {})[g] || [], at = was.indexOf(w);
    if (!w || !g || (ok ? at < 0 : at >= 0 && at === was.length - 1)) return missed;
    var list = was.filter(function (x) { return x !== w; });
    if (!ok) list.push(w);
    var out = Object.assign({}, missed || {});
    if (list.length) out[g] = list.slice(-C.MISSED); else delete out[g];
    return out;
  };
  /* the words to go over in a grade, as screens use them (each with its unit, unitN), the latest missed first; one the
     lessons no longer have is left out */
  C.missedWords = function (state, g) {
    var by = {}, list = ((state && state.missed) || {})[g];
    if (!Array.isArray(list)) return [];
    C.units(g).forEach(function (u) {
      (u.nights || []).forEach(function (x) {
        (x.words || []).forEach(function (w) { var k = C.fold(w.gn); if (!has(by, k)) by[k] = Object.assign(C.word(w), { unitN: u.n }); });
      });
    });
    return list.slice().reverse().filter(function (k) { return has(by, k); }).map(function (k) { return by[k]; });
  };
  /* those of a list that are to go over, first, each part in the order given */
  C.missedFirst = function (list, missed) {
    var is = function (w) { return !!missed[C.fold(w.gn)]; };
    return list.filter(is).concat(list.filter(function (w) { return !is(w); }));
  };

  /* Words that come back. A night not begun yet opens with a few of the grade's words from nights played before
     («Nemandu'ápa?», ¿te acordás?): three of them, and from 3.º grado on, whose nights teach five or six words, five
     (C.recallMost: with three, one word in five would never be asked again), one after another in Pick (the game
     recall, which is none of the night's three: it gives no star, and its end is the night's first game; closed, it
     does not come again for that night on this visit). C.recallWords picks them: C.RECALL.missed of the words to go
     over (the latest missed first), then those of a night at least C.RECALL.after nights back that have not come back
     since (asked again too soon, a word is only repeated), then the rest, always the one asked longest ago first. By
     ear only words that can be heard; never one that the night teaches too, nor its picture, which come next anyway;
     one word for each picture; no picture of where a thing is (the place game's: it is told only beside the same things
     placed otherwise); none at all with fewer than C.RECALL.least.
     A grade's last words would never come back, with no nights left after them: so the next grade's warm-ups begin with
     one of them each (left, below: the words of the last two units of the grade before, if they were played and have
     not come back since, or were missed), the first nights' with as many as the new grade is short of. Such a word (of:
     its grade) is read, for its clip is in the other grade's voice file; by ear it is asked only while that file is
     here. It is kept in its own grade's record (act.tried's third).
     And a grade played through, with no grade after it to go on to, keeps its door open (C.repaso, act.repaso: the
     path's yellow button): its words come back every evening, five or three at a time, on its last night, whose own
     words are among them then, and none is too recent.
     state.asked keeps by grade the words asked, folded as the clips' keys are, in the order they were last asked (the
     latest last), each with how many times it has come back since its own night: in the recall, the big star or a night
     played again (act.tried). A night's own words go in as it ends, with none. A word not in it is from before it was
     kept: asked longer ago than any that is, the earliest night's first.
     C.asked: the record after these words (back: they came back); C.longAgo: a grade's words, the one asked longest ago
     first */
  C.RECALL = { gn: "Nemandu'ápa?", es: '¿Te acordás?', screen: 'Pick', most: 3, many: 5, least: 2, missed: 2, after: 6 };
  C.recallMost = function (g) { return ORDER.indexOf(g) >= ORDER.indexOf('g3') ? C.RECALL.many : C.RECALL.most; };
  C.ASKED = 400;
  C.asked = function (asked, g, words, back) {
    var was = (asked || {})[g] || {}, now = {}, add = [];
    (words || []).forEach(function (w) { var k = C.fold(w || ''); if (k && k !== '__proto__' && !now[k]) { now[k] = 1; add.push(k); } });
    var keys = Object.keys(was);
    if (!g || !add.length || (!back && keys.slice(-add.length).join('\n') === add.join('\n'))) return asked;
    var out = Object.assign({}, asked || {});
    out[g] = {};
    keys.filter(function (k) { return !now[k]; }).slice(add.length - C.ASKED).forEach(function (k) { out[g][k] = was[k]; });
    add.forEach(function (k) { out[g][k] = Math.min(99, (was[k] || 0) + (back ? 1 : 0)); });
    return out;
  };
  function askedOf(state, g) { var m = ((state && state.asked) || {})[g]; return m && typeof m === 'object' ? m : {}; }
  function longAgo(list, state, g) {
    var at = {};
    Object.keys(askedOf(state, g)).forEach(function (k, i) { at[k] = i + 1; });
    return list.map(function (w, i) { return { w: w, i: i, at: at[C.fold(w.gn)] || 0 }; })
      .sort(function (a, b) { return a.at - b.at || a.i - b.i; }).map(function (x) { return x.w; });
  }
  function left(state, s, oral, mine) {
    load();
    var p = ORDER[ORDER.indexOf(s.grade) - 1], S = window.tpSound, by = {}, out = [];
    if (!p) return out;
    var last = C.units(p).filter(function (u) { return (u.nights || []).some(function (x) { return x.words && x.words.length; }); })
      .slice(-2).map(function (u) { return u.n; });
    var was = askedOf(state, p), here = askedOf(state, s.grade), missed = ((state.missed || {})[p] || []);
    C.units(s.grade).forEach(function (u) { (u.nights || []).forEach(function (x) { (x.words || []).forEach(function (w) { by[C.fold(w.gn)] = 1; }); }); });
    C.sessions(p).forEach(function (x) {
      if (x.kind !== 'night' || last.indexOf(x.unit) < 0 || !(state.done || {})[x.id]) return;
      (x.data.words || []).forEach(function (w) {
        var k = C.fold(w.gn), again = missed.indexOf(k) >= 0;
        if (by[k] || mine['w:' + bare(w.gn)] || mine['p:' + (w.pic || w.gn)] || C.sceneOf(w.pic || w.gn)) return;
        if (!again && (was[k] || here[k])) return;
        if (oral && !(C.voiced(w) && S && S.has && S.has('w:' + k))) return;
        by[k] = 1;
        out.push(Object.assign(C.word(w), { unitN: x.unit, nightN: x.night, of: p, again: again }));
      });
    });
    return out.filter(function (w) { return w.again; }).concat(out.filter(function (w) { return !w.again; }));
  }
  function recallWords(state, s) {
    if (!s || s.kind !== 'night' || !state) return [];
    var g = s.grade, oral = C.isOral(s, state.track || 'L2'), mine = {}, pool = [];
    /* (a night played already opens no warm-up of its own: it is asked about when its grade is over, C.repaso) */
    var over = C.complete(state, s);
    if (!over) ((s.data && s.data.words) || []).forEach(function (w) { mine['w:' + bare(w.gn)] = 1; mine['p:' + (w.pic || w.gn)] = 1; });
    var nights = C.sessions(g).filter(function (x) { return x.kind === 'night' && (over || x.id !== s.id) && !!(state.done || {})[x.id]; });
    /* (a word two nights teach is of the later one) */
    nights.forEach(function (x, i) {
      (x.data.words || []).forEach(function (w) {
        var k = bare(w.gn);
        if (mine['w:' + k] || mine['p:' + (w.pic || w.gn)] || C.sceneOf(w.pic || w.gn) || (oral && !C.voiced(w))) return;
        pool = pool.filter(function (y) { return bare(y.gn) !== k; });
        pool.push(Object.assign(C.word(w), { unitN: x.unit, nightN: x.night, ago: nights.length - i }));
      });
    });
    var asked = askedOf(state, g), lately = {};
    ((state.missed || {})[g] || []).forEach(function (k, i) { lately[k] = i + 1; });
    var at = function (w) { return lately[C.fold(w.gn)] || 0; };
    var due = function (w) { return (over || w.ago >= C.RECALL.after) && !asked[C.fold(w.gn)]; };
    var rest = longAgo(pool, state, g), out = [], shown = {};
    /* (a grade played through has no later night to bring its last words back: of those that never came back, the latest
       night's first) */
    if (over) {
      var never = rest.filter(function (w) { return !asked[C.fold(w.gn)]; });
      rest = never.map(function (w, i) { return { w: w, i: i }; }).sort(function (a, b) { return a.w.ago - b.w.ago || a.i - b.i; }).map(function (x) { return x.w; })
        .concat(rest.filter(function (w) { return never.indexOf(w) < 0; }));
    }
    var take = function (list, most) {
      list.forEach(function (w) { if (out.length < most && out.indexOf(w) < 0 && !shown[w.picKey]) { shown[w.picKey] = 1; out.push(w); } });
    };
    var before = left(state, s, oral, mine), most = C.recallMost(g);
    take(before, 1);
    take(pool.filter(at).sort(function (a, b) { return at(b) - at(a); }), out.length + C.RECALL.missed);
    take(rest.filter(due), most);
    take(rest, most);
    take(before, most);
    return out.length < C.RECALL.least ? [] : out;
  }
  C.longAgo = longAgo;
  C.recallWords = recallWords;
  /* the night on which the words of a grade played through come back (its last one); null while it is not, or with too
     few words to ask */
  C.repaso = function (state, g) {
    if (!C.progress(state, g).shines || C.next(state, g)) return null;
    var s = C.sessions(g).filter(function (x) { return x.kind === 'night' && x.ready; }).pop();
    return s && recallWords(state, s).length ? s : null;
  };
  /* Does this night's first game open on the words from before, tapped now? (a night not begun yet, once a visit). On
     the site the phone can answer Pick alone with its copy from before it knew them (sw.js), which would ask tonight's
     own words in their place, not taught yet, and promise a star: a Pick that knows them says so as it loads
     (window.__tpRecall), and without its word none are asked. One still on its way (the site's games come once its
     first screen is there) is taken to know them, and the tap waits for it: or a child who is quick would lose them. */
  function recalls(state, s) {
    var site = window.__tpSite;
    if (site && !window.__tpRecall && !(site.coming && site.coming(C.RECALL.screen))) return false;
    return !!(s && state && state.warmed !== s.id && !(state.done || {})[s.id] && recallWords(state, s).length);
  }
  C.recalls = recalls;

  /* ---------- the games of a night ----------
     The MEC way (Programa de estudio, 2.º grado, the three bilingual proposals): with Guarani as the mother tongue
     (L1) a child reads and writes it from 1.º grado; with Guarani as the second language (L2) 1.º grado works the four
     abilities, but reading and writing "no inciden en la promoción" there, so the app plays 1.º grado L2 by ear, with
     the vowels' letter game as the one written part (the vowels are a 1.º grado topic of the 2021 planning guide); from
     2.º grado reading and writing count. Bilingual children (BI, the third proposal, both languages as L1) read and
     write from 1.º grado. On every track 1.º grado's first unit is played by ear and its second is the vowels, so that
     reading starts after them. Every night has three games: meet the words, then two to practise them. */
  var GAMES = {
    meet: { gn: 'Ehecha ha ehendu', es: 'Mirá y escuchá', screen: 'Meet', skill: 'ahendu', pic: 'g:meet' },
    pick: { gn: 'Ehendu ha eiporavo', es: 'Escuchá y elegí', screen: 'Pick', skill: 'ahendu', pic: 'g:pick' },
    read: { gn: "Emoñe'ẽ ha eiporavo", es: 'Leé y elegí', screen: 'Pick', skill: "amoñe'ẽ", pic: 'g:read' },
    pairs: { gn: 'Mbyja joja', es: 'Estrellas iguales', screen: 'Pairs', skill: "amoñe'ẽ", pic: 'g:pairs' },
    build: { gn: "Ejapo ñe'ẽ", es: 'Armá la palabra', screen: 'Build', skill: 'ahai', pic: 'g:build' },
    say: { gn: "Ere Mborevi'i ndive", es: "Decilo con Mborevi'i", screen: 'Say', skill: "añe'ẽ", pic: 'g:say' },
    letters: { gn: 'Achegety', es: 'Las letras', screen: 'Letters', skill: 'ahai', pic: 'g:letters' },
    story: { gn: "Yvága mombe'u", es: 'Cuento del cielo', screen: 'Story', skill: "amoñe'ẽ", pic: 'g:story' },
    /* the story's pictures put in order (the MEC's «secuencia de los hechos»), after the story on the nights that have
       one */
    order: { gn: "Mba'épa ojehu raẽ?", es: '¿Qué pasó primero?', screen: 'Order', skill: 'ahendu', pic: 'g:order' },
    yesno: { gn: 'Ehendu porã', es: 'Escuchá bien: ¿sí o no?', screen: 'YesNo', skill: 'ahendu', pic: 'g:yesno' },
    catch: { gn: 'Ejapyhy mbyja', es: 'Atrapá la estrella', screen: 'Catch', skill: 'ahendu', pic: 'g:catch' },
    /* where something is: a card heard (or read, with no voice yet), and its scene tapped among the scenes of the same
       things placed otherwise (the book on, under or beside the chair): Pick's place mode */
    place: { gn: 'Moõpa oĩ?', es: '¿Dónde está?', screen: 'Pick', skill: 'ahendu', pic: 'g:place' },
    /* 2.º grado's songs, rhymes and tongue twisters (unit 6; the three Guarani titles are settled with the unit:
       docs/g2-unit6-check.json). The rhyme game, a mode of Pick: a word heard, and the picture whose word ends the
       same tapped among words that begin like it (the MEC's «rimas»: the ear goes to the end of the word). The tongue
       twister, a mode of Say: said on a beat, from slow to faster than the voice. The song, a mode of Say: a chant in
       turns with Mborevi'i, on a beat (the voice speaks, it does not sing) */
    rhyme: { gn: "Ñe'ẽ opáva peteĩcha", es: 'Palabras que riman', screen: 'Pick', skill: 'ahendu', pic: 'g:rhyme' },
    twister: { gn: "Ere pya'e", es: 'Decilo rápido', screen: 'Say', skill: "añe'ẽ", pic: 'g:twister' },
    song: { gn: 'Ñande purahéi', es: 'Nuestra canción', screen: 'Say', skill: "añe'ẽ", pic: 'g:song' },
    /* 3.º grado's instructions (unit 1, «Mba'éichapa ojeporu?»; the MEC's «Sigue instrucciones breves» and «recetas de
       cocina»; the Guarani is settled with the unit: docs/g3-unit1-check.json). use, a mode of Pick: a task heard
       («Eikytĩ kuatia») and the thing it needs tapped; house, a board of its own: Mborevi'i says what to do with the
       lamps and televisions of a house at night, and the child does it by touching them; steps, a mode of Order: the
       night's cards are the steps of a recipe, put in order; sentence, a mode of Build: one of the night's sentences
       put together from its words, the first with its capital letter and the last with its full stop */
    use: { gn: "Mba'épa reikotevẽ?", es: '¿Qué necesitás?', screen: 'Pick', skill: 'ahendu', pic: 'g:use' },
    house: { gn: "Mborevi'i he'i", es: "Mborevi'i dice", screen: 'House', skill: 'ahendu', pic: 'g:house' },
    steps: { gn: "Mba'épa jajapo raẽ?", es: '¿Qué hacemos primero?', screen: 'Order', skill: 'ahendu', pic: 'g:steps' },
    sentence: { gn: "Ejapo ñe'ẽjoaju", es: 'Armá la oración', screen: 'Build', skill: 'ahai', pic: 'g:sentence' },
    /* 3.º grado's tales (unit 2, «Mombe'u»; the MEC's «cuentos, fábulas», read and heard, their pictures foretelling
       them, and «personajes, acciones, lugar y tiempo»; the Guarani is settled with the unit:
       docs/g3-unit2-check.json). tale, a mode of Story: the night's own tale read page by page, with a guess half way;
       its pages are then put in order (order); wh, a board of its own: who, where, when and what, asked about the
       night's tale and the unit's earlier one; make, a board of its own: the child chooses when, who, where and what is
       found, and the app shows and tells that story */
    tale: { gn: "Mombe'u", es: 'Cuento', screen: 'Story', skill: "amoñe'ẽ", pic: 'g:tale' },
    wh: { gn: "Mávapa, moõpa, araka'épa?", es: '¿Quién, dónde, cuándo?', screen: 'Map', skill: 'ahendu', pic: 'g:wh' },
    make: { gn: "Ejapo peteĩ mombe'u", es: 'Hacé un cuento', screen: 'Make', skill: "añe'ẽ", pic: 'g:make' },
    /* 3.º grado's double letters (unit 3, «Pundiekõi ha g̃»; the MEC's «Digramas» and «Digramas nasales»; the Guarani
       is settled with the unit: docs/g3-unit3-check.json). jars, a board of its own: fireflies come with a picture
       each, its word is heard, and each goes into the jar of the letter its word has */
    jars: { gn: 'Embyaty muã', es: 'Juntá luciérnagas', screen: 'Jars', skill: 'ahendu', pic: 'g:jars' },
    /* 3.º grado's day (unit 4, «Ára ha ára»; the MEC's «actividades que realiza durante el día: a la mañana, a la tarde
       y a la noche»; docs/g3-unit4-check.json). day, a board of its own: a sentence says what is done and when, and the
       sun crosses the sky to the hour the child sends it to */
    day: { gn: "Ko'ẽ guive pyhare peve", es: 'De la mañana a la noche', screen: 'Day', skill: 'ahendu', pic: 'g:day' },
    /* 3.º grado's legends (unit 5, «Mombe'upy»; the MEC's «leyendas»; docs/g3-unit5-check.json). stars, a board of
       its own: where is its wing, its foot? The child finds the star of each part of the rhea of the Guarani sky, until
       the bird is awake. why, another: somebody does something (the mouse hides), and the child says why: tired, hungry
       or afraid (the MEC's «relaciones de causa y efecto») */
    why: { gn: "Mba'érepa?", es: '¿Por qué?', screen: 'Why', skill: 'ahendu', pic: 'g:why' },
    stars: { gn: 'Ñandu Guasu', es: 'El ñandú de estrellas', screen: 'Stars', skill: 'ahendu', pic: 'g:stars' },
    /* 3.º grado's descriptions, riddles and poems (unit 6, «Ñe'ẽpoty ha maravichu»; the MEC's «descripciones»,
       «adivinanzas» and «poesías», understood and made; docs/g3-unit6-check.json). Four boards of their own. who: what
       is said of one of six animals («Oveve.») puts out the lights of those it cannot be, until one is left. riddle:
       riddles as they are told, clue after clue, solved among six pictures. mine: the child hides an animal and gives
       the clues, and Mborevi'i guesses. verse: a poem of the child's own, its lines chosen among some */
    who: { gn: 'Mávapa?', es: '¿Quién es?', screen: 'Who', skill: 'ahendu', pic: 'g:who' },
    riddle: { gn: 'Maravichu', es: 'Adivinanzas', screen: 'Riddle', skill: 'ahendu', pic: 'g:riddle' },
    mine: { gn: 'Ejapo peteĩ maravichu', es: 'Hacé una adivinanza', screen: 'Mine', skill: "añe'ẽ", pic: 'g:mine' },
    verse: { gn: "Ejapo peteĩ ñe'ẽpoty", es: 'Hacé una poesía', screen: 'Verse', skill: "añe'ẽ", pic: 'g:verse' }
  };
  /* the four abilities of the MEC programs, said the way a child says them */
  C.SKILLS = {
    ahendu: { gn: 'Ahendu', es: 'Escucho', mec: 'comprensión oral' },
    "añe'ẽ": { gn: "Añe'ẽ", es: 'Hablo', mec: 'expresión oral' },
    "amoñe'ẽ": { gn: "Amoñe'ẽ", es: 'Leo', mec: 'comprensión escrita' },
    ahai: { gn: 'Ahai', es: 'Escribo', mec: 'expresión escrita' }
  };
  /* the three tracks, each the MEC's bilingual model it is closest to (model: Programa 2.º grado, pp. 28-31) */
  C.TRACKS = {
    L1: { gn: 'Guarani', es: 'Más guaraní', short: 'Guaraní, lengua materna (L1)', model: 'Propuesta A', note: 'En casa se habla más guaraní: lee y escribe en guaraní desde 1.º grado.' },
    L2: { gn: "Karaiñe'ẽ", es: 'Más castellano', short: 'Guaraní como segunda lengua (L2)', model: 'Propuesta B', note: 'En casa se habla más castellano: en 1.º grado el guaraní es sobre todo oral. En la app, escribir se empieza en 1.º, con las vocales, y leer, en 2.º. Para pasar de grado, leer y escribir cuentan desde 2.º.' },
    BI: { gn: 'Mokõivéva', es: 'Las dos por igual', short: 'Las dos lenguas maternas', model: 'Propuesta C', note: 'En casa se hablan las dos: escucha, habla, lee y escribe en guaraní desde 1.º grado.' }
  };
  C.GAMES = GAMES;
  /* what is said as a game's last scene ends, after the star's own line, where that scene has one: the fireflies' sky,
     the house as the day is over, the rhea who bends down to the water (first) and whose head the Southern Cross holds,
     Mborevi'i who is tired too (Jars, Day, Stars, Why; their clips are in the voice of the grade that plays them) */
  C.GAME_END = {
    jars: { gn: 'Yvága henyhẽ muãgui!', es: '¡El cielo se llenó de luciérnagas!' },
    day: { gn: 'Tandepyhare porãite!', es: '¡Que tengas buenas noches!' },
    stars: { gn: 'Irundy mbyja ojoko iñakã!', es: '¡Cuatro estrellas le sostienen la cabeza!',
      first: { gn: "Hoy'use! Hoy'upase opaite y!", es: '¡Tiene sed! ¡Quiere tomarse toda el agua!' } },
    why: { gn: "Che avei chekane'õma!", es: '¡Yo también ya estoy cansado!' },
    who: { gn: 'Ipepo ha ndovevéi.', es: 'El ñandú tiene alas y no vuela… ¿Y el del cielo?' }
  };
  /* a game's name on a night: the one the night has for it (names: the map of the legends asks why and how somebody
     feels, not where nor when), else its own. The place game, on the night that is all orders («Epu'ã, eguapy»), is
     «Mborevi'i he'i» as the house game is, whose orders it gives, and not «Moõpa?», where is it? */
  C.nameOf = function (k, s) {
    var n = (s && s.data) || {}, own = n.names && n.names[k];
    return own ? Object.assign({}, GAMES[k], own) : GAMES[k === 'place' && n.orders ? 'house' : k];
  };
  /* is a night played by ear only? Preescolar always; a unit marked to be played by ear on every track (1.º grado's
     first: reading starts after the vowels, its second unit); 1.º grado too for a child with Guarani as second
     language (the alphabet unit still gives that child the vowels' letter game: see its nights' games) */
  C.isOral = function (s, track) {
    if (!s) return true;
    return s.grade === 'pre' || !!s.ear || (s.grade === 'g1' && (track || 'L2') === 'L2');
  };
  /* does a grade play otherwise with one language of home than with another? Not Preescolar, by ear on every track with
     the same games: its families are not asked until a later grade is picked */
  function asksHome(g) { return !C.isOral({ grade: g }, 'L1'); }
  /* the ability a game trains: the story, a tale, the pairs and the catch are heard when the night was played by ear,
     read otherwise; the others train their own: the place game listens, as Pick does, also when a card with no voice
     yet is read, and the order game is heard on every track (its cards are pictures, each page heard from its card),
     as its GAMES entry says. had, the night's record (optional): how it was played (ear, eye: handlers.finish) decides,
     so that a change of home language does not count games already played again; a record without it (or with
     both) goes by the track given */
  C.skillOf = function (key, s, track, had) {
    if (key === 'story' || key === 'tale' || key === 'pairs' || key === 'catch') {
      var h = had || {};
      var ear = h.ear && !h.eye ? true : h.eye && !h.ear ? false : C.isOral(s, track);
      if (ear) return 'ahendu';
    }
    if (key === 'catch') return "amoñe'ẽ";
    return (GAMES[key] || {}).skill || 'ahendu';
  };
  /* Can a word be heard? window.__tpVoiced is the index of the voice clips (tools/audio/voiced.js writes it into
     tp-sound.js); a page without the sound engine takes every word as heard. The voice switch does not count here: a
     night's games never depend on a setting, the switch only decides whether a clip plays. */
  C.voiced = function (w) {
    var v = window.__tpVoiced;
    if (!v || typeof v !== 'object') return true;
    return !!(w && w.gn && v['w:' + C.fold(w.gn)]);
  };
  /* the same for any clip by its key, such as a story page's ('s:rape:3'): the order game shows a page's speaker only
     when the page has a clip */
  C.voicedKey = function (key) {
    var v = window.__tpVoiced;
    if (!v || typeof v !== 'object') return true;
    return !!v[key];
  };
  /* Is a clip not to be heard, with the voice on, since its grade's voice file failed (tpSound.lost: no connection and
     no copy on the phone, or a copy from before the clip was made)? The boards then show the word as with the voice
     off: written, its speaker crossed out, until the file comes. Only what plays asks this: a night's games are dealt
     by the index above, whatever is on the phone.
     app: what the board is given (its night's grade, the voice switch); no key: is a word of that night's so, or of the
     grade's where no night is given? (the path tells the grown-ups: an older copy still plays the units it knows) */
  C.lost = function (app, key) {
    var S = window.tpSound, a = app || {}, s = a.step, g = (s && s.grade) || a.grade;
    if (!g || a.voice === false || !S || !S.lost || !S.lost(g)) return false;
    var mute = function (k) { return C.voicedKey(k) && !S.has(k); };
    if (key) return mute(key);
    var words = s && s.kind === 'night' ? s.data.words || [] : [].concat.apply([], C.units(g).map(function (u) { return s && s.unit && s.unit !== u.n ? [] : C.unitWords(g, u.n); }));
    return words.some(function (w) { return mute('w:' + C.fold(w.gn)); });
  };
  /* how many different pictures there are among the words that can be heard (a scene card's picture is its own
     scene, obj@rel@ref, so two cards placing the same thing differently count as two) */
  C.heard = function (words) {
    var seen = {}, n = 0;
    (words || []).forEach(function (w) {
      if (!C.voiced(w)) return;
      var k = w.pic || w.gn;
      if (!seen[k]) { seen[k] = 1; n++; }
    });
    return n;
  };
  /* A new game at every play, the same during it: each game board mixes this into its seeds when it is made. '' for a
     board shown on its own (no act: the canvas, the screenshots), and what a test sets in window.__tpSalt. */
  C.salt = function (props) {
    if (typeof window.__tpSalt === 'string') return window.__tpSalt;
    if (!props || !props.act) return '';
    return Math.random().toString(36).slice(2, 8);
  };
  /* fn now; or, while the page is hidden (a call, the lock screen, another app), a moment after it is back */
  var inSight = function (board, fn) {
    if (typeof document === 'undefined' || !document.addEventListener || document.visibilityState !== 'hidden') return fn();
    var back = function () {
      if (document.visibilityState === 'hidden') return;
      document.removeEventListener('visibilitychange', back);
      (board.timers = board.timers || []).push(setTimeout(function () { if (!board.gone) inSight(board, fn); }, 450));
    };
    document.addEventListener('visibilitychange', back);
  };
  /* A word heard now (a listen button, or a word that plays as its card opens): the sound wakes; the board shows that
     it is playing (said; voiced when a clip plays) until the clip has ended, or for a moment when there is none, while
     the written stand-in shows. A word whose clip is still on its way (its grade's voice file is coming) shows written
     meanwhile, for as long as the file is coming (however slow the line: the voice's own loader gives a stalled file up
     after a minute), and plays once the file is in and somebody is there to hear it (inSight), if the board still says
     it then: the board is still there (its timers run), no other word was asked for since, no wrong answer was given
     (the board lets go of dueWord then, and says the word again after «Eha'ã jey»), and it has not moved on (said: each
     board turns it off when it goes to its next round or card). stay: a word that cannot be heard (the voice off, say)
     stays written until the board moves on, not a moment: in a round asked by ear it is all the child has to go by. The
     timers go in board.timers, which every game board clears when it goes. */
  C.listen = function (board, key, stay) {
    var S = window.tpSound;
    if (S && S.unlock) S.unlock();
    var played = !!(S && S.has && S.has(key) && S.play(key));
    var coming = !played && !!(S && S.coming && S.coming(key));
    var timers = board.timers = board.timers || [];
    board.setState({ said: true, voiced: played });
    clearTimeout(board.saidT);
    board.saidT = 0;
    if (!coming && (played || !stay)) {
      board.saidT = setTimeout(function () { board.setState({ said: false }); }, played && S.ms ? Math.max(900, S.ms(key) + 300) : 1800);
      timers.push(board.saidT);
    }
    var due = board.dueWord = coming ? { key: key } : null;
    if (!due) return played;
    var poll = function () {
      if (board.dueWord !== due || board.gone) return;
      if (S.has(key)) {
        inSight(board, function () {
          if (board.dueWord !== due || board.gone) return;
          board.dueWord = null;
          if (board.state && board.state.said && !board.state.voiced) C.listen(board, key, stay);
        });
        return;
      }
      if (S.coming(key)) { (board.timers = board.timers || []).push(setTimeout(poll, 200)); return; }
      /* the file did not come (it failed): the written word stays a moment longer, as without a voice */
      board.dueWord = null;
      if (stay) return;
      clearTimeout(board.saidT);
      board.saidT = setTimeout(function () { board.setState({ said: false }); }, 1800);
      (board.timers = board.timers || []).push(board.saidT);
    };
    timers.push(setTimeout(poll, 200));
    return played;
  };
  /* A word a board plays by itself (as a round opens, or again after a miss) comes due: now; or, while the page is
     hidden, a moment after it is back (inSight), so that a word nobody heard is not counted as heard; or, while the
     grade's voice file is still coming (with the voice on), once the file is in, or WAIT after the first word that had
     to wait for it (waited: when that is), when the word shows written as without a voice and plays if the file comes
     while the board still says it (C.listen). Whatever question the child is at by then, no word waits longer for that
     file (the help that comes by itself, C.idle, puts a word sooner than that), nor does any for a file that has failed
     (C.lost), nor one whose clip is on the phone already (key, where the board gives it: Mborevi'i's own lines have a
     file of their own). fn checks again, when it runs, that its round is still open. */
  var WAIT = 9000, waited = {};
  /* the grade whose voice file a board's words are in */
  var fileOf = function (board) { var app = board && board.props && board.props.app; return (app && app.step && app.step.grade) || ''; };
  /* A tap that no finger, pen or mouse made: the keyboard's, or what a screen reader, a switch or a voice sends. Such
     a click counts no taps (detail 0) and names no pointer; TalkBack's names a mouse whose button is still down as it
     clicks, and one through Firefox an unknown source. */
  C.unpointed = function (e) {
    if (!e) return false;
    return (!e.detail && !e.pointerType) || (e.type === 'click' && e.buttons === 1) || (e.mozInputSource === 0 && !!e.isTrusted);
  };
  /* When the page was last touched, wherever it was (a page the child comes back to counts as touched), and whether a
     hand did it (C.shown and C.idle ask) */
  var touched = 0, hand = true;
  /* The places tapped of late, each with the run of taps that goes on there; here: the last one's (C.hasty asks). A
     place is the button tapped, or the point where a tap fell on none; a tap with no pointer behind it is in the middle
     of its button. A small finger slips off its card: a tap on nothing belongs to the place it is NEAR, in px, and one
     on another button to the place whose last tap it is as NEAR (whoever means the button beside it taps farther off);
     and a place takes in each button its finger finds there, since a new question's cards come in from below, a little
     smaller. A run goes on until its finger rests: a pause twice as long as the longest of its last three, HASTE ms at
     the least and REST at the most (REST until its third tap: nobody knows its rhythm yet, and a double tap has none).
     A finger goes down and comes up: one tap, however long it stays. n: the run's number, one more for each */
  var HASTE = 600, REST = 1200, DRUM = 800, LONG = 4000, SEEN = 1500, NEAR = 44, runs = 0, places = [], here = null;
  function longest(p) { return p.pauses.length > 1 ? Math.max.apply(null, p.pauses) : Infinity; }
  function tap(e) {
    var now = touched = Date.now(), up = e.type === 'click', x = e.clientX || 0, y = e.clientY || 0;
    var el = e.target && e.target.closest ? e.target.closest('a[href], button') : null;
    var box = el ? el.getBoundingClientRect() : null;
    if (box && !x && !y) { x = (box.left + box.right) / 2; y = (box.top + box.bottom) / 2; }
    /* (a touch beside a button, which the browser gives to that button, is on its edge) */
    if (box) { x = Math.max(box.left, Math.min(box.right, x)); y = Math.max(box.top, Math.min(box.bottom, y)); }
    var point = { left: x, right: x, top: y, bottom: y };
    var by = function (b, m) { return x >= b.left - m && x <= b.right + m && y >= b.top - m && y <= b.bottom + m; };
    places = places.filter(function (p) {
      return (up && p.down) || Math.abs(now - p.at) <= Math.min(REST, Math.max(HASTE, 2 * longest(p)));
    });
    var on = places.filter(function (p) { return by(p.box, 0); })[0];
    here = on || places.filter(function (p) { return by(el ? p.last : p.box, NEAR); })[0];
    if (!here) here = { n: ++runs, pauses: [], box: box || point };
    else if (!(up && here.down)) here.pauses = [Math.abs(now - here.at)].concat(here.pauses).slice(0, 3);
    here.at = now;
    here.down = !up;
    /* (a place on no button yet takes in the first one its finger finds) */
    if (on || !here.key) {
      var was = here.box, b = box || point;
      here.box = { left: Math.min(was.left, b.left), right: Math.max(was.right, b.right), top: Math.min(was.top, b.top), bottom: Math.max(was.bottom, b.bottom) };
      here.last = point;
      here.key = here.key || !!box;
    }
    places = [here].concat(places.filter(function (p) { return p !== here; }));
  }
  if (typeof document !== 'undefined' && document.addEventListener) {
    document.addEventListener('pointerdown', tap, true);
    document.addEventListener('keydown', function () { touched = Date.now(); }, true);
    document.addEventListener('click', function (e) { tap(e); hand = !C.unpointed(e); }, true);
    document.addEventListener('visibilitychange', function () { touched = Date.now(); });
  }
  /* A tap that is no answer yet. A small child goes on tapping the card that was right, for joy, and the next question
     comes under the same finger: it would be answered before it was heard. So no tap counts in a question's first
     moment (HASTE ms: its cards are still coming in), nor where a finger goes on from before it came (tap, above).
     Once that finger has rested every tap counts, close together or not; one on another card always did, whatever a
     second finger does meanwhile; and a question LONG ms old takes them all, so that no hand, however restless, is
     left before a question that answers nothing. An end card, and the star just lit (board.end), have nothing to answer
     wrong, and their button lies where the last «Upéi» was: a child who has seen them goes on at the first tap, and
     only a finger that drums (three taps or more, less than DRUM ms apart) has them before it for SEEN ms. The question
     is the one the board last told C.idle of. A board asks as one of its cards is tapped, and such a tap does nothing.
     (With no tap seen at all, no page behind the board, every answer counts) */
  C.hasty = function (board) {
    if (!here || !board.idleFor) return false;
    var age = Math.abs(Date.now() - board.askedAt);
    if (age < HASTE || here.n > board.askedIn) return age < HASTE;
    return board.end ? age < SEEN && longest(here) < DRUM : age < LONG;
  };
  /* what to ask C.hasty with of a whole screen that has just come by itself, in the place of «Ya viene…» (index.html)
     */
  C.cameLate = function () { return { idleFor: 'late', askedAt: Date.now(), askedIn: runs }; };
  /* how much longer a word that plays by itself waits after a tap with no pointer behind it: a screen reader is still
     reading out what the tap did (C.told, a few words), and would cover the word */
  var READER = 1500;
  C.shown = function (board, fn, key) {
    var S = window.tpSound, g = fileOf(board);
    var again = function (ms) { (board.timers = board.timers || []).push(setTimeout(function () { if (!board.gone) C.shown(board, fn, key); }, ms)); };
    var coming = !!(S && S.pending && S.pending(g) && (!S.synthetic || S.synthetic()) && !(S.lost && S.lost(g)));
    if (!coming) delete waited[g];
    /* (no more than WAIT from now, though the clock was put back) */
    else if (!(key && S.has && S.has(key)) && Date.now() < (waited[g] = Math.min(waited[g] || Infinity, Date.now() + WAIT))) return again(200);
    /* (each reading waits once: two that come one after the other within that time do not send each other back) */
    if (!hand && !fn.rested) {
      fn.rested = true;
      return again(READER);
    }
    inSight(board, fn);
  };
  /* What a game's status line says: nobody sees it, and a screen reader reads it out each time it changes. The answer
     (right: that it is right, and Mborevi'i's line in Spanish; his voice says the Guarani); a miss (misses: how many so
     far; why: what the tap was instead; glows: whether the right answer glows now, as it does after two, and its label
     says «brilla» too); and, as a question comes, where it is (at, of) and what the eye sees and the ear needs (more:
     the picture to judge, what to do with a word to read, a card's meaning). What his line on the screen says at every
     question («Escuchá: ¿qué dice…?») is not told each time: it would cover the word. The same words twice running
     would not be read, so every second miss ends in a space; and what a page holds as it opens is not read either, so
     the first question's line comes a moment later. */
  C.told = function (board, o) {
    if (o.right) return o.right;
    if (o.misses) return (o.why ? o.why + ' ' : '') + 'Probá otra vez' + (o.glows ? ': la respuesta brilla.' : '.') + (o.misses % 2 ? '' : '\u00a0');
    if (!board.props || !board.props.act) return '';
    if (!board.since) {
      board.since = Date.now();
      (board.timers = board.timers || []).push(setTimeout(function () { if (!board.gone) board.setState({}); }, 400));
    }
    if (Math.abs(Date.now() - board.since) < 350) return '';
    return ((o.at ? o.at + 1 + ' de ' + o.of + '. ' : '') + (o.more || '')).trim();
  };
  /* What a game's end card says of the answers: how many were right at the first try; and to a child who needed a
     second one every time, that they all came out, never a nought. */
  C.firstTry = function (first, of) {
    return first ? first + ' de ' + of + ' a la primera.' : 'Te salieron las ' + of + '.';
  };
  /* Help that comes by itself, in the app only: a child who has touched nothing for IDLE ms on a question (id) gets it
     again, and what there is to touch bounces (fn(n) does both, the board's own way; n: which time it is); once more
     after as long again, and no more, so that a phone left on a table falls silent. Any touch anywhere, a clip that
     plays and a page put aside start the wait anew. None after a tap with no pointer behind it: whoever uses a screen
     reader or the keyboard may be reading the screen all that while, with no touch to show for it. A board calls this
     each time it is drawn; a new id starts anew, '' ends it, and its timer is among the board's. (A new id is a new
     question to C.hasty too.) */
  var IDLE = 8000;
  C.idle = function (board, id, fn) {
    if (!board.props || !board.props.act || board.idleFor === id) return;
    board.idleFor = id;
    if (!id) return;
    var n = 0, from = Date.now();
    board.askedAt = from;
    board.askedIn = runs;
    var later = function (ms) { (board.timers = board.timers || []).push(setTimeout(look, ms)); };
    var look = function () {
      if (board.gone || board.idleFor !== id) return;
      var S = window.tpSound, now = Date.now();
      /* (a clip still playing, or since when it is over) */
      if (S && S.at && S.over && S.at() >= 0) from = Math.max(from, now - Math.max(0, S.over()));
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') from = now;
      /* (a clock put back meanwhile: what it says is still to come was a moment ago) */
      from = Math.min(from, now);
      touched = Math.min(touched, now);
      var rest = IDLE - (now - Math.max(from, touched));
      if (rest > 0) { later(Math.max(200, rest)); return; }
      if (!hand) return;
      from = now;
      fn(++n);
      if (n < 2) later(IDLE);
    };
    later(IDLE);
  };
  /* A list heard one after another: a text line by line (the lámina), the rhyme game's cards named, a question and then
     its answer. Each item ({ key, gn }) plays its clip to its end, as the sound's own clock tells it (S.at() while it
     plays, S.over() once it has ended by itself), then, after gap (250 ms unless said), the next. An item that cannot
     play (no clip, or the voice off) is shown written instead, for as long as a grown-up takes to read it with the
     child: max(1200 ms, 70 ms a letter), or what opts.readMs(item) gives, in ms, for a call whose items a grown-up
     reads aloud on their own (the song's lines of Mborevi'i). One whose clip is on its way (the grade's voice file is
     coming) is waited for, as C.listen waits for one, but 2.5 s at most, since the list goes on, and no longer than any
     word waits for that file (C.shown: waited), then shown written, and said after all if it comes while it stands
     there; one asked for that never starts (sound held back) is shown written after 2.5 s. opts.onItem(i, how, item)
     says what item i does: 'playing', 'waiting', 'written', then 'end'; opts.onEnd(true) comes once the last item is
     over, opts.onEnd(false) when the sound took the list away (the page put aside, the voice turned off, another clip
     asked for). A new list for the same board, the board gone (Back, another screen) and the handle's stop() end it
     with no word; stop() also silences its clip. A list never picks up again in the middle. Its timers go in
     board.timers, which each board clears as it goes. */
  C.listenSeq = function (board, items, opts) {
    var o = opts || {}, S = window.tpSound;
    var gap = typeof o.gap === 'number' ? o.gap : 250;
    if (board.seq && typeof board.seq.stop === 'function') board.seq.stop();
    var list = items || [], at = -1, live = true, sounding = false;
    var handle = {
      stop: function () {
        if (!live) return;
        live = false;
        if (board.seq === handle) board.seq = null;
        if (sounding && S && S.stop) S.stop();
        sounding = false;
      }
    };
    board.seq = handle;
    var hidden = function () { return typeof document !== 'undefined' && document.visibilityState === 'hidden'; };
    var tell = function (how) { if (o.onItem) o.onItem(at, how, list[at]); };
    var close = function (done) {
      live = false;
      sounding = false;
      if (board.seq === handle) board.seq = null;
      if (o.onEnd) o.onEnd(done);
    };
    /* the next step, ms later, while the list is still on: not once it was stopped or replaced, nor once the board has
       gone; a page put aside ends it (its sound has been stopped) */
    var later = function (fn, ms) {
      (board.timers = board.timers || []).push(setTimeout(function () {
        if (!live) return;
        if (board.gone) { live = false; if (board.seq === handle) board.seq = null; return; }
        if (hidden()) { close(false); return; }
        fn();
      }, ms));
    };
    var next = function () {
      at++;
      if (at >= list.length) { close(true); return; }
      var key = (list[at] || {}).key || '', now = Date.now(), until = Math.min(now + 2500, waited[fileOf(board)] || Infinity);
      if (S && S.has && S.has(key)) play(key);
      else if (S && S.coming && S.coming(key) && now < until) wait(key, until);
      else written();
    };
    var over = function () {
      sounding = false;
      tell('end');
      if (at + 1 >= list.length) close(true);
      else later(next, gap);
    };
    var written = function () {
      var x = list[at] || {}, key = x.key || '';
      var ms = typeof o.readMs === 'function' ? +o.readMs(x) : 0;
      var due = !!(S && S.coming && S.coming(key));
      sounding = false;
      tell('written');
      /* (counted in steps, not by the clock: a phone that puts its own right would leave the line there) */
      var look = function (left) {
        var step = due ? Math.min(100, left) : left;
        if (due && S.has(key)) play(key);
        else if (left <= 0) over();
        else later(function () { look(left - step); }, step);
      };
      look(ms > 0 ? ms : Math.max(1200, 70 * C.chars(x.gn || '').length));
    };
    var wait = function (key, until) {
      tell('waiting');
      var poll = function () {
        if (S.has(key)) play(key);
        else if (S.coming(key) && Date.now() < until) later(poll, 100);
        else written();
      };
      later(poll, 100);
    };
    var play = function (key) {
      if (S.unlock) S.unlock();
      if (!S.play(key)) { written(); return; }
      sounding = true;
      tell('playing');
      var asked = Date.now(), began = 0, ms = (S.ms && S.ms(key)) || 0;
      var poll = function () {
        var end = S.over ? S.over() : -1, pos = S.at ? S.at() : -1;
        if (end >= 0) { over(); return; }
        if (pos >= 0) {
          if (!began) began = Date.now();
          /* a clock that stands still (an iPhone whose output was held back): on after the clip's length and a margin */
          if (Date.now() - began > ms + 3000) { over(); return; }
        } else if (began) {
          /* it was playing and is no more: stopped (the page put aside, the voice off), or another clip asked for */
          close(false);
          return;
        } else if (Date.now() - asked > 2500) {
          /* it never started: it is not let start late, over what comes next */
          if (S.stop) S.stop();
          written();
          return;
        }
        later(poll, 100);
      };
      later(poll, 100);
    };
    next();
    return handle;
  };
  /* The words the alphabet game (Letters) asks on a letter night, in the night's mode (data.letters): 'first', 'nasal'
     and 'puso' in 1.º grado's alphabet unit, 'start' and 'marks' in 2.º grado's «Pundie», 'double' in 3.º grado's
     «Pundiekõi ha g̃». 'first' asks only the words that start with a vowel, 'start' only those whose first letter (ch is
     one) is one of the night's keys, 'marks', on the tilde and the nasal mark, only those written beside a wrong
     spelling (data.words[].wrong), and 'double' only those that have one of the night's keys, a letter of two or g̃,
     once. Words met before come back with them (data.more): on the spelling nights, words whose right form has no mark
     (avati, kururu), so that «the one with the little sign» is not always right; on the nasal night, such words asked
     for their last vowel; on the night of the letter of two, enough that every key is right for one. By ear (oral) only
     the words that can be heard, since a word with no voice would be a guess there. */
  var VOWELS = ['a', 'e', 'i', 'o', 'u', 'y'];
  var PLAIN = { 'á': 'a', 'é': 'e', 'í': 'i', 'ó': 'o', 'ú': 'u', 'ý': 'y' };
  C.letterWords = function (s, oral) {
    var n = (s && s.data) || {};
    var mode = n.letters || 'first';
    var keys = n.keys || [];
    return (n.words || []).concat(n.more || []).map(C.word).filter(function (w) {
      var l = (C.letters(w.gn)[0] || '').toLowerCase();
      if (mode === 'first' && VOWELS.indexOf(PLAIN[l] || l) < 0) return false;
      if (mode === 'start' && keys.indexOf(PLAIN[l] || l) < 0) return false;
      if (mode === 'marks' && !(w.wrong && w.wrong !== w.gn)) return false;
      if (mode === 'double' && !jarOf(w, keys)) return false;
      return !oral || C.voiced(w);
    });
  };
  /* A letter in the big star (Check): a unit with letter nights (1.º grado's alphabet, 2.º grado's «Pundie», 3.º
     grado's «Pundiekõi ha g̃») asks about letters there too. For one such night (track: only where the child plays its
     letter game; seed: this attempt; shown: the pictures and words already in it, as 'p:' and 't:' keys), one of its
     words that can be heard, with the letter the night asks for missing, and three keys to choose from (the night's
     own, or vowels); or, where the night asks which one is well written, the word and its wrong spelling: { night,
     word, a, b, c (the word before the space, the letter as it writes it, and after; all empty with two spellings),
     keys: [{ t, aria }], right (its t), ask { gn, es }, hide (its meaning waits for the answer: «sol» would give the k
     of kuarahy away as an s) }, or null */
  var NASALS = ['ã', 'ẽ', 'ĩ', 'õ', 'ũ', 'ỹ'];
  /* the three keys of a word with a vowel missing on the nasal night: the vowel, its twin (nasal or plain), and another
     nasal one */
  C.nasalKeys = function (v) {
    var i = NASALS.indexOf(v), k = i >= 0 ? i : Math.max(0, VOWELS.indexOf(v));
    return [v, i >= 0 ? VOWELS[k] : NASALS[k], NASALS[(k + 3) % 6]];
  };
  C.LETTER_ASK = { starts: { gn: "Mba'éichapa oñepyrũ?", es: '¿Cómo empieza?' }, written: { gn: "Mba'éichapa ojehai?", es: '¿Cómo se escribe?' } };
  /* a letter as a voice reads it out: a nasal one by its name (its sign alone is hardly said), one of two sign by sign */
  C.letterName = function (l) {
    var i = NASALS.indexOf(l);
    return i >= 0 ? VOWELS[i] + ' nasal' : /^g\u0303/i.test(l) ? 'g nasal' : C.chars(l).join(' ');
  };
  function letterSaid(l) { return 'Letra ' + C.letterName(l); }
  function spellingSaid(t, other) {
    var marks = [['con puso', 'sin puso', /'/], ['con tilde', 'sin tilde', /[áéíóúýÁÉÍÓÚÝ]/], ['con marca nasal', 'sin marca nasal', /[ãẽĩõũỹÃẼĨÕŨỸ\u0303]/]];
    var said = marks.filter(function (m) { return m[2].test(t) !== m[2].test(other); }).map(function (m) { return m[2].test(t) ? m[0] : m[1]; });
    return 'Se escribe ' + t + (said.length ? ', ' + said.join(' y ') : '');
  }
  C.letterQuestion = function (s, track, seed, shown) {
    var d = (s && s.data) || {}, games = C.gamesFor(s, track), had = shown || {};
    var mode = games.indexOf('letters') >= 0 ? d.letters || 'first' : games.indexOf('jars') >= 0 && d.jars ? 'jars' : '';
    if (!mode) return null;
    var keys = (mode === 'jars' ? d.jars.keys : d.keys) || [], spelt = mode === 'puso' || mode === 'marks';
    var list = (mode === 'jars' ? (d.words || []).map(C.word).filter(function (w) { return C.voiced(w); }) : C.letterWords(s, true)).map(function (w) {
      var l = C.letters(w.gn), low = l.map(function (x) { return x.toLowerCase(); }), at = [];
      var other = mode === 'puso' ? w.wrong || w.gn.replace(/'/g, '') : mode === 'marks' ? w.wrong || w.gn : '';
      if (spelt) return other === w.gn ? null : { word: w, other: other };
      if (mode === 'first' || mode === 'start') at = [0];
      else low.forEach(function (x, i) { if ((mode === 'nasal' ? NASALS : keys).indexOf(x) >= 0) at.push(i); });
      if (mode === 'nasal' && !at.length) at = [low.length - 1];
      if (!at.length || (at.length > 1 && mode !== 'nasal')) return null;
      var want = low[at[0]];
      return { word: w, want: NASALS.indexOf(want) >= 0 ? want : PLAIN[want] || want, a: l.slice(0, at[0]).join(''), b: l[at[0]], c: l.slice(at[0] + 1).join('') };
    }).filter(function (x) { return x && !had['p:' + x.word.picKey] && !had['t:' + C.fold(x.word.gn)]; });
    var q = C.shuffle(list, seed + 'letter')[0], from, three;
    if (!q) return null;
    if (spelt) three = C.shuffle([q.word.gn, q.other], seed + 'keys').map(function (t, i, both) { return { t: t, aria: spellingSaid(t, both[1 - i]) }; });
    else {
      from = mode === 'nasal' ? C.nasalKeys(q.want) : mode === 'first' ? VOWELS : keys;
      three = [q.want].concat(C.shuffle(from.filter(function (k) { return k !== q.want; }), seed + 'keys').slice(0, 2));
      three = (mode === 'nasal' ? C.shuffle(three, seed + 'order') : from.filter(function (k) { return three.indexOf(k) >= 0; })).map(function (t) { return { t: t, aria: letterSaid(t) }; });
    }
    return { night: s.night, word: q.word, a: q.a || '', b: q.b || '', c: q.c || '', keys: three, right: spelt ? q.word.gn : q.want,
      ask: mode === 'first' || mode === 'start' ? C.LETTER_ASK.starts : C.LETTER_ASK.written, hide: mode === 'first' || mode === 'start' };
  };
  /* A night's three games: meet the words, then two that change with the night's place in its unit (k), so that most
     nights differ from the one before (the nights of a unit made round one game keep it: the vowels, «Pundie»,
     «Moõpa?») and every track trains the four abilities (L1 speaks on the nights with dialogues). A listening game
     (pick, place, yesno; catch by ear) needs two words that can be heard (else pairs, or read on readers' nights);
     build needs two words to build (else pairs); the alphabet game by ear needs two words of its question that can be
     heard (else pick, or pairs with fewer than two heard); the order game puts the night's story or tale in order, so a
     night with neither plays pairs instead; a tale, the questions on tales and a story of one's own need theirs in the
     lesson (n.tale, n.make); the rhyme game names its cards aloud on every track, so it needs two rhyming pairs whose
     words can both be heard (else Pick, with two words heard, or the pairs by ear, or the read game); the tongue
     twister and the song by ear need every line of their text heard, since a child who does not read yet follows the
     voice (else the night's lines are said in Say); the instruction games need what they are made of, three things with
     a use (use), the two cards of two things that turn on and off (house), three steps (steps) or two sentences of
     three words or more (sentence), and otherwise the night plays Pick, its pairs or its words to build; the second and
     third are never the same. had, the night's record: a game already played there (under an earlier rotation, or on
     another track) keeps a place, so that a night half played is finished with one more game and never asks again for
     one already played. It takes the order game's place first: a story night half played before the order game came
     keeps its story. */
  C.gamesFor = function (s, track, had) {
    if (!s || s.kind !== 'night') return [];
    var n = s.data || {};
    var t = track || 'L2';
    var oral = C.isOral(s, t);
    var list;
    if (n.games) list = (n.games[t] || n.games.all || []).slice();
    else {
      var k = (s.night - 1) % 3;
      var hasSay = !!(n.say && n.say.length);
      var second, third;
      if (oral) { second = ['pick', 'catch', 'yesno'][k]; third = hasSay ? 'say' : ['say', 'pairs', 'say'][k]; }
      else if (t === 'L1') { second = k === 1 ? 'catch' : 'read'; third = hasSay ? 'say' : ['build', 'pairs', 'build'][k]; }
      /* L2 and BI: with both languages at home the child builds words as often as with Guarani as a second language */
      else { second = ['pick', 'read', 'catch'][k]; third = hasSay ? 'say' : ['build', 'say', 'build'][k]; }
      list = ['meet', second, third];
    }
    var words = n.words || [];
    var heard = C.heard(words);
    var buildable = words.filter(function (w) { return w.syl && w.syl.length > 1; }).length;
    for (var i = 1; i < list.length; i++) {
      var g = list[i];
      var listening = g === 'pick' || g === 'place' || g === 'yesno' || (g === 'catch' && oral);
      if (g === 'rhyme' && C.rhymePairs(s, true).length < 2) list[i] = heard >= 2 ? 'pick' : oral ? 'pairs' : 'read';
      else if ((g === 'twister' || g === 'song') && oral && !C.textHeard(s)) list[i] = 'say';
      else if (listening && heard < 2) list[i] = oral ? 'pairs' : 'read';
      else if (g === 'build' && buildable < 2) list[i] = 'pairs';
      else if (g === 'letters' && oral && C.letterWords(s, true).length < 2) list[i] = heard >= 2 ? 'pick' : 'pairs';
      else if (g === 'order' && !n.story && !taleOf(s)) list[i] = 'pairs';
      else if ((g === 'tale' && !taleOf(s)) || (g === 'wh' && !talesOf(s).length)) list[i] = heard >= 2 ? 'pick' : oral ? 'pairs' : 'read';
      else if (g === 'make' && !makeOf(s)) list[i] = 'say';
      else if ((g === 'use' && usesOf(s, oral).length < 3) || (g === 'house' && turnsOf(s, oral).length < 2)) list[i] = heard >= 2 ? 'pick' : oral ? 'pairs' : 'read';
      else if ((g === 'jars' && jarsPlan(s, '').asks.length < 4) || (g === 'day' && dayPlan(s, '').asks.length < 4) || (g === 'stars' && starsPlan(s, '').wake < 5) || (g === 'why' && whysPlan(s, '').asks.length < 4)) list[i] = heard >= 2 ? 'pick' : oral ? 'pairs' : 'read';
      else if ((g === 'who' && whoPlan(s, '').asks.length < C.WHO) || (g === 'riddle' && riddlesOf(s).length < C.RIDDLES)) list[i] = heard >= 2 ? 'pick' : oral ? 'pairs' : 'read';
      else if ((g === 'mine' && !mineOf(s)) || (g === 'verse' && !verseOf(s))) list[i] = 'say';
      else if (g === 'steps' && stepsOf(s).length < 3) list[i] = 'pairs';
      else if (g === 'sentence' && sentencesOf(s).length < 2) list[i] = buildable >= 2 ? 'build' : 'pairs';
    }
    if (list.length > 2 && list[2] === list[1]) list[2] = list[1] === 'say' ? 'pairs' : 'say';
    if (had) {
      Object.keys(had).forEach(function (g) {
        if (!had[g] || g === 'meet' || g === 'ok' || !has(GAMES, g) || list.indexOf(g) >= 0) return;
        var at = list.indexOf('order');
        if (at > 0 && !had.order) { list[at] = g; return; }
        for (var j = 1; j < list.length; j++) if (!had[list[j]]) { list[j] = g; return; }
      });
    }
    return list;
  };
  /* The screen a game opens on: its own, or, beside an App that does not have it, Pick's (Pairs', on a night with fewer
     than two words that can be heard), which every App has. The App tells its screens as it starts (C.screens). A phone
     whose request for a new App fails keeps the one it has beside this engine, and a game with a screen of its own that
     is new since then would open there as an empty page. On the site an App that has told nothing is from before the
     telling, and lacks those that came since (SINCE); with no App at all (a board on its own, the canvas's frames, the
     tests) every screen is there. The night's game stays the same: its star is kept under its own name (finish), and it
     is there to play again once the new App has come. */
  var SINCE = ['House', 'Map', 'Make', 'Jars', 'Day', 'Stars', 'Why', 'Who', 'Riddle', 'Mine', 'Verse'];
  C.screenOf = function (g, s) {
    var to = (GAMES[g] || {}).screen || 'Tonight';
    if (C.screens ? C.screens.indexOf(to) >= 0 : SINCE.indexOf(to) < 0 || !window.__tpSite) return to;
    return C.heard((s && s.data && s.data.words) || []) >= 2 ? 'Pick' : 'Pairs';
  };
  /* Does the board of a screen know all that the night on it asks for? A phone whose visit to a new version was cut
     short has that version's lessons and, of the boards that come once the app is there, its copies of the one before:
     a new legend would be told over the pictures of another tale. So the boards that draw or ask what the lessons name
     say what they know as they are read (knows: Scene its scenes, Map its kinds of question), and while a copy of
     another version has a part in a screen that lacks something, the page says that the screen has not come yet, and
     asks for it again (DC.configure({ fits }), index.html). Those from before unit 5 of 3.º grado say nothing, and know
     the two tales of its unit 2. view: what the screen is drawn from (C.view) */
  C.knows = {};
  C.fits = function (name, view) {
    var s = view && view.step, d = (s && s.data) || {}, scenes = [], kinds = [];
    var tales = !s ? [] : name === 'Map' ? C.talesOf(s) : name === 'Story' || name === 'Order' ? [C.taleOf(s)] : [];
    tales.forEach(function (tale) {
      ((tale && tale.pages) || []).forEach(function (p) { if (typeof p.scene === 'string') scenes.push(p.scene); });
      if (name === 'Map') kinds = kinds.concat(C.kindsOf(tale));
    });
    if (name === 'Why') (d.whys || []).forEach(function (x) { [1, 2, 3].forEach(function (n) { scenes.push(x.scene + ':' + n); }); });
    var drawn = C.knows.Scene, asked = C.knows.Map || ['who', 'where', 'when', 'what'];
    return scenes.every(function (x) { return drawn ? drawn.indexOf(x) >= 0 : /^(race|cave):/.test(x); })
      && kinds.every(function (k) { return asked.indexOf(k) >= 0; });
  };

  /* ---------- progress ---------- */
  C.complete = function (state, s) {
    if (!s) return false;
    if (s.kind === 'check') return !!(state.checks && state.checks[s.id]);
    var had = (state.done || {})[s.id] || {};
    /* once all of a night's games were played it stays done, whatever track is chosen afterwards */
    if (had.ok) return true;
    var gs = C.gamesFor(s, state.track || 'L2', had);
    return gs.length > 0 && gs.every(function (k) { return had[k]; });
  };
  C.progress = function (state, g) {
    var list = C.sessions(g);
    var units = C.units(g).map(function (u) {
      var mine = list.filter(function (s) { return s.unit === u.n; });
      var check = mine.filter(function (s) { return s.kind === 'check'; })[0];
      return { n: u.n, gn: u.gn, es: u.es, lit: C.complete(state, check), nights: mine.filter(function (s) { return s.kind === 'night'; }).length };
    });
    var done = list.filter(function (s) { return C.complete(state, s); }).length;
    var lit = units.filter(function (u) { return u.lit; }).length;
    return { units: units, lit: lit, total: units.length, steps: list.length, done: done, shines: units.length > 0 && lit === units.length };
  };
  /* stars earned: one per game played, plus the big stars' 1 to 3 */
  C.stars = function (state) {
    var n = 0;
    Object.keys(state.done || {}).forEach(function (id) { var had = state.done[id] || {}; Object.keys(had).forEach(function (k) { if (had[k] && GAMES[k]) n++; }); });
    Object.keys(state.checks || {}).forEach(function (id) { n += (state.checks[id] && state.checks[id].stars) || 0; });
    return n;
  };
  /* the next step to play in a grade: the first one not complete that is written */
  C.next = function (state, g) {
    var list = C.sessions(g);
    for (var i = 0; i < list.length; i++) if (!C.complete(state, list[i])) return list[i].ready ? list[i] : null;
    return null;
  };
  /* words learned: every word of every night completed (of one grade, when it is given) */
  C.learned = function (state, g) {
    var out = [];
    Object.keys(state.done || {}).forEach(function (id) {
      if (g && C.gradeOf(id) !== g) return;
      var s = C.session(id);
      if (s && C.complete(state, s)) (s.data.words || []).forEach(function (w) { if (out.indexOf(w.gn) < 0) out.push(w.gn); });
    });
    return out;
  };

  /* ---------- pictures ----------
     A picture is up to six outlined fills, then cheeks (pink), shine (white), solid ink and ink lines: always the same
     ten slots, so every screen draws any picture with the same markup. */
  var NONE = 'M0 0';
  C.pic = function (key) {
    var all = window.__tpPics || {}, p = has(all, key) ? all[key] : null;
    var out = { has: !!p, pink: NONE, white: NONE, ink: NONE, line: NONE, lineW: 3, rule: 'nonzero' };
    for (var i = 0; i < 6; i++) out['f' + i] = { d: NONE, fill: 'none' };
    if (!p) return out;
    (p.f || []).forEach(function (l, i) { if (i < 6) out['f' + i] = { d: l.d, fill: l.fill }; });
    out.pink = p.pink || NONE; out.white = p.white || NONE; out.ink = p.ink || NONE; out.line = p.line || NONE;
    out.lineW = p.lineW || 3;
    out.rule = p.evenodd ? 'evenodd' : 'nonzero';
    return out;
  };
  /* a word as screens use it: its picture, its letters, its syllables */
  C.word = function (w) {
    if (!w) return null;
    return Object.assign({}, w, { gn: C.norm(w.gn), picKey: w.pic || w.gn, pic: C.pic(w.pic || w.gn), syl: w.syl || [C.norm(w.gn)] });
  };

  /* other words to choose from: first the unit's, then the grade's; never one with the same picture or the same word,
     nor one that holds the target or is held in it (po «cinco» and che po «mi mano» would both be right) */
  function bare(s) { return C.fold(s).replace(/[.,;:!?¿¡…"«»]/g, ' ').replace(/\s+/g, ' ').trim(); }
  function within(a, b) { return (' ' + a + ' ').indexOf(' ' + b + ' ') >= 0; }
  C.holds = function (a, b) { a = bare(a); b = bare(b); return within(a, b) || within(b, a); };
  /* Pictures that look alike, or that one word could name both of (by picture key): never two of one group side by
     side. jaha shows Mborevi'i walking to the school, so it is kept from the tapir and the school; the water asked
     leave for (ikatu-y) is a glass, kept from the glass of milk; the school has the flag in front, kept from the flag
     (poyvi); a child who greets, asks, thanks, sleeps, knocks or tells its age is kept from the child alone (mitã),
     which is there too, and one with a school bag (jajotopáta, mbo'esyry-1, jaha) from another. The greetings of the
     day have the sky of their hour, kept from that hour, and two of them the bed, kept from the bed; from each other
     they are not, for that is what their night teaches. The drop of water is as blue as the splash that is «hovy», and
     the splash could be water. A contrast a lesson teaches is never one group: the open and the closed door (eipe'a,
     okẽ), the water and the water asked leave for (y, ikatu-y), eating and eating asked leave for (karu, ikatu-karu),
     one thing placed two ways (the scenes of one card). */
  C.LOOKALIKE = [['maitei', 'jajotopáta'], ['jasy', 'pyhare'], ['pyhare', 'pytũ', 'eichu', 'nandupysa', 'mborevirape'],
    ['kuarahy', "ko'ẽ", "ka'aru"], ['sy', "mbo'ehára"], ['ru', 'ramói'], ['jaha', 'mborevi'], ['jaha', "mbo'ehao"], ['ikatu-y', 'kamby'],
    ['yvyra', "ka'aguy"], ['mitã', 'porandu'], ['mitã', 'tereguahẽ'], ['mitã', 'aguyje'], ['mitã', 'jajotopáta'],
    ['mitã', 'poteĩ-ary'], ['mitã', "mbo'esyry-1"], ["mbo'ehao", "mbo'esyry-1"], ['n6', 'poteĩ-ary'],
    ['mitã', 'maitei'], ['mitã', "neko'ẽ"], ['mitã', "ndeka'aru"], ['mitã', 'tandepyhare'], ['mitã', 'ikatu-ike'], ['mitã', 'irũ'],
    ["neko'ẽ", "ko'ẽ", 'kuarahy'], ["ndeka'aru", "ka'aru", 'kuarahy'], ['tandepyhare', 'pyhare', 'jasy'], ["neko'ẽ", 'tupa'], ['tandepyhare', 'tupa'],
    ["ndeka'aru", 'maitei'], ["ndeka'aru", 'jajotopáta'], ['jajotopáta', "mbo'esyry-1"], ['jajotopáta', 'jaha'], ["mbo'esyry-1", 'jaha'],
    ['porandu', 'nde-réra'], ['porandu', 'jajotopáta'], ['irũ', 'tereguahẽ'], ["mbo'ehao", 'poyvi'],
    ['óga', 'tapỹi'], ['c-hovy', 'y'], ['apáy', "neko'ẽ"], ['apáy', "araka'e", "ko'ág̃a"], ['ake', 'tandepyhare'],
    ['ajapo-tembiaporã', "ajapova'erã"], ["chevare'a", "ivare'a"], ["ikane'õ", 'ake'], ['ñandu guasu', 'iñakã'], ['ñandu guasu', 'ijajúra'],
    ['ñandu guasu', 'ipepo'], ['ñandu guasu', 'huguái'], ['ñandu guasu', 'hetyma'], ['ñandu guasu', 'ipy']];
  /* What else shows the thing asked: beside a word (by its picture's key) none of these is dealt as a wrong picture,
     for the word would be right there too. One way only: the night's picture has stars in it, but a star is a fair
     wrong picture for «pyhare»; rain falls from a cloud, a school is a house, the thumb up is a hand, the tapir also
     says its name. A hen is a bird too, the Milky Way is made of stars, there is bread on the plate one asks leave to
     eat from, and the girl who waves may well be saying «Mba'éichapa?», as the two who ask it are greeting each other.
     «Oĩ ko'ápe» and «oĩ amo» tell where from the one who speaks (Mborevi'i, in their pictures): a dog beside a bed,
     with nobody there to say it, may be here or there; and a dog that has come near was told «Eju ko'ápe» as well. The
     hill of the goal and the banks of the stream are open grass, as «ñu» is. A colour's picture is a splash of it, and
     what is mostly of that colour shows it too, the moon «sa'yju», the cloud «morotĩ» (tests/test-engine.js measures
     the pictures): green is «hovy» as well («ka'aguy hovy»), and so is the night; the sun, the chipa and the orange
     pass for «sa'yju». The squash lies there with a piece of it cut off, and there is a bone in the meat. Whoever
     smiles «ovy'a» (all day long, in 3.º grado's fourth unit), who must do the homework may well be tired, sad or
     cross, and a mother with her child by the hand loves it */
  C.SHOWS = {
    mbyja: ['pyhare', 'pytũ', 'eichu', 'nandupysa', 'mborevirape', 'tandepyhare', 'ake', 'akaru-pyhare', 'n1', 'n2', 'n3', 'n4', 'n5'],
    maitei: ['porandu'], porandu: ['maitei'], guyra: ['ryguasu', 'ype', "urukure'a", 'ñandu guasu'],
    mbujape: ['ikatu-karu'], 'ñu': ['og̃uahẽ', 'ysyry'], 'mitã@near@mborevi': ['jagua@near@mborevi'],
    'jagua@near@mborevi': ['jagua@beside@tupa'], 'jagua@far@mborevi': ['jagua@beside@tupa'],
    arai: ['ama'], 'óga': ["mbo'ehao"], po: ['iporã'], 'mitã': ['akã'], 'irũ': ['porandu'], mborevi: ['réra'],
    sy: ['tereguahẽ'], 'okẽ': ['tereguahẽ'], 'havõ': ['jepohei', 'ajahu'], "ñe'ẽ": ['porandu', 'réra', 'aguyje'],
    'c-pytã': ['juru', "so'o"],
    "c-sa'yju": ['jasy', 'mbyja', 'kuarahy', 'pakova', 'haiha', 'avati', 'chipa', 'narã', 'pira', 'jaguarete'],
    'c-hovy': ['guyra', 'pyhare', 'mborevirape', 'n1', 'n2', 'n3', 'n4', 'n5', "neko'ẽ", "mbo'ehára"],
    'c-morotĩ': ['arai', 'kamby', 'ype', 'ryguasu', 'vaka', 'resa', 'baño', 'aranduka@on@apyka'],
    'pehẽngue': ['andai'], chipa: ['peteĩnte'], mbokaja: ['ñu'], kangue: ["so'o"],
    "ovy'a": ['ohayhu', 'memby', 'apáy', "apu'ã", 'ajovahéi', 'arambosa', "aha-mbo'ehaópe", 'añembosarái', 'ajapo-tembiaporã',
      'aipytyvõ-sýpe', 'ajahu', 'akaru-pyhare', 'aipota-vakapipopo', 'jakaru', 'oñani', 'karréra vosa'],
    'oñembyasy': ["ivare'a", 'ndaikatúi-aha', 'ndaipotái', "ajapova'erã"], ipochy: ['ndaipotái', "ajapova'erã"], "ikane'õ": ["ajapova'erã"],
    "ivare'a": ['arambosa', 'akaru-pyhare'], "chevare'a": ['arambosa', 'akaru-pyhare'], ohayhu: ['memby', 'aipytyvõ-sýpe'], memby: ['aipytyvõ-sýpe']
  };
  /* …and what a picture shows only while nothing lies beside it. Beside an eye, the face is a fair wrong picture for
     «Che resa»; alone on the screen («Ehendu porã»: is it what was said?) it has two eyes, a mouth, ears, and a place
     for the nose, and «héẽ» is no mistake */
  C.ALONE = { resa: ['akã'], juru: ['akã'], nambi: ['akã'], 'tĩ': ['akã'] };
  /* a scene's key, obj@rel@ref, as its parts (null for a picture that is not a scene) */
  C.sceneOf = function (key) {
    var m = /^(.+)@([a-z]+)@(.+)$/.exec(key || '');
    return m ? { obj: m[1], rel: m[2], ref: m[3] } : null;
  };
  function alike(a, b) {
    if (a === b) return true;
    /* a scene looks like each of the two pictures it is made of (the dog beside the bed, the dog, the bed) */
    var sa = C.sceneOf(a), sb = C.sceneOf(b);
    if ((sa && (sa.obj === b || sa.ref === b)) || (sb && (sb.obj === a || sb.ref === a))) return true;
    for (var i = 0; i < C.LOOKALIKE.length; i++) if (C.LOOKALIKE[i].indexOf(a) >= 0 && C.LOOKALIKE[i].indexOf(b) >= 0) return true;
    return false;
  }
  C.alike = alike;
  /* A request for permission and the same thing wished, which the lessons teach apart (2.º grado's «Aikotevẽ»: night 1
     says what one wants, «Hay'use», a drop of water; night 2 asks leave, «Ikatúpa hay'u?», a raised hand and a glass):
     a round that asks the request shows the wish beside it, so that a child who catches only «y'u» or «karu» does not
     find the answer, and must hear «Ikatúpa». Never the other way round: beside «Hay'use», the raised hand with a glass
     could be read as «quiero agua» too, and is dealt there not even by chance (C.shows; by picture key: the request's,
     then the wish's). A thing turned on and the same thing turned off (3.º grado's «Emyendy, embogue»), both ways
     round: a child who catches only «tesape» finds two lamps, and must hear what to do with it. Both ways round, too,
     two feelings, two parts of the rhea that are next to each other, and the two question words that begin alike (3.º
     grado's legends): the only face, or the only bird, among the pictures would be found without knowing which */
  C.CONTRAST = { 'ikatu-y': 'y', 'ikatu-karu': 'karu', 'ikatu-ike': 'okẽ', 'ikatu-guapy': 'apyka', 'ikatu-hecha': 'resa',
    'ikatu-nembosarai': 'pelota', 'ikatu-haiha': 'haiha', 'tesape-on': 'tesape-off', 'tesape-off': 'tesape-on',
    "ta'ãngambyry-on": "ta'ãngambyry-off", "ta'ãngambyry-off": "ta'ãngambyry-on",
    "ikane'õ": "ivare'a", "ivare'a": "ikane'õ", okyhyje: 'oñembyasy', 'oñembyasy': 'okyhyje', "ovy'a": 'ipochy', ipochy: "ovy'a",
    'iñakã': 'ijajúra', 'ijajúra': 'iñakã', ipepo: 'huguái', 'huguái': 'ipepo', hetyma: 'ipy', ipy: 'hetyma',
    "mba'érepa": "mba'éicha", "mba'éicha": "mba'érepa" };
  /* does this picture (p, its key) show what is asked (asked, the key of its own) as well? The thing asked leave for
     shows the thing wished; what turns on and off is asked about with both. alone: p is the only picture there */
  C.shows = function (asked, p, alone) {
    return (C.SHOWS[asked] || []).indexOf(p) >= 0 || (!!alone && (C.ALONE[asked] || []).indexOf(p) >= 0)
      || (C.CONTRAST[p] === asked && C.CONTRAST[asked] !== p);
  };
  /* Taken in bands, each shuffled with the seed: the words met tonight (night: its number in the unit), then the
     unit's earlier nights, then the grade's earlier units, and only if still short the nights and units to come, so
     that a child is mostly asked to tell apart words already met. opts.voiced keeps only words that can be heard.
     opts.contrast (the games where the child picks a picture for what is said: Pick, the big star, the catch game)
     puts first the word a lesson contrasts with this one (C.CONTRAST), when the child has met it. The bands: 0
     tonight's, 1 the unit's earlier nights (all its nights, with no night given), 2 the grade's earlier units, 3 the
     nights and units to come (the rhyme game's wrong cards are taken from the same bands). A picture that shows what
     is asked too is no wrong one (C.shows); with opts.said it is this word's picture that is shown, by itself, and the
     other word that is said of it («Ehendu porã»: is it a star?). opts.old (Pick: every round from 1.º grado on, a word
     asked the second time in Preescolar) takes one of them from an earlier night, where there is one: among tonight's
     pictures alone, keeping off those that were right before would find most of the words left. opts.met (the warm-up:
     the pictures of the nights that this child has played) takes those first, band by band, and the others only if
     still short */
  function bandsOf(g, unitN, night) {
    var bands = [[], [], [], []];
    C.units(g).forEach(function (u) {
      (u.nights || []).forEach(function (nt, k) {
        var b = u.n === unitN ? (!night ? 1 : k + 1 === night ? 0 : k + 1 < night ? 1 : 3) : u.n < unitN ? 2 : 3;
        (nt.words || []).forEach(function (w) { bands[b].push(w); });
      });
    });
    return bands;
  }
  C.distractors = function (word, g, unitN, n, seed, night, opts) {
    opts = opts || {};
    var bands = bandsOf(g, unitN, night);
    var seen = {}, out = [];
    var target = bare(word.gn), tpic = word.picKey || (typeof word.pic === 'string' ? word.pic : '') || word.gn;
    seen['p:' + tpic] = 1;
    seen['w:' + target] = 1;
    var pair = opts.contrast && C.CONTRAST[tpic];
    if (pair) {
      /* the first word met with that picture: tonight's, then the unit's earlier nights', then the earlier units' */
      bands[0].concat(bands[1], bands[2]).some(function (w) {
        var t = bare(w.gn);
        if ((w.pic || w.gn) !== pair || seen['w:' + t] || within(t, target) || within(target, t) || alike(pair, tpic)) return false;
        if (opts.voiced && !C.voiced(w) || opts.met && !opts.met[pair]) return false;
        seen['p:' + pair] = 1; seen['w:' + t] = 1;
        out.push(w);
        return true;
      });
    }
    var fill = function (band, key, most, met) {
      var cands = [];
      band.forEach(function (w) {
        var k = 'p:' + (w.pic || w.gn), t = bare(w.gn);
        if (met[k] || met['w:' + t] || within(t, target) || within(target, t)) return;
        if (opts.voiced && !C.voiced(w)) return;
        if (opts.said ? C.shows(w.pic || w.gn, tpic, true) : C.shows(tpic, w.pic || w.gn)) return;
        met[k] = 1; met['w:' + t] = 1;
        cands.push(w);
      });
      C.shuffle(cands, seed + key).forEach(function (w) {
        if (out.length >= most) return;
        var p = w.pic || w.gn;
        if (alike(p, tpic) || out.some(function (o) { return alike(p, o.pic || o.gn); })) return;
        seen['p:' + p] = 1; seen['w:' + bare(w.gn)] = 1;
        out.push(w);
      });
    };
    if (opts.old) {
      /* (not one that is tonight's as well: a word met before and practised again) */
      var tonight = Object.assign({}, seen);
      bands[0].forEach(function (w) { tonight['p:' + (w.pic || w.gn)] = 1; tonight['w:' + bare(w.gn)] = 1; });
      fill(bands[1].concat(bands[2]), 'o', Math.min(n, out.length + 1), tonight);
    }
    if (opts.met) bands.forEach(function (band, bi) { fill(band.filter(function (w) { return opts.met[w.pic || w.gn]; }), 'm' + bi, n, seen); });
    bands.forEach(function (band, bi) { fill(band, bi ? 'b' + bi : 'n', n, seen); });
    return out.slice(0, n).map(C.word);
  };

  /* A game that asks its words twice (Pick, the star catching): the words in the order given, then once more in another
     order, which does not begin with the word just asked; six rounds, or one for each word where there are more. Asked
     only once each, half of them could be found by keeping off the pictures that were right before */
  C.twice = function (list, seed, most) {
    if (list.length < 2) return list.slice();
    var more = C.shuffle(list, seed + 'again');
    if (more[0] === list[list.length - 1]) more.push(more.shift());
    return list.concat(more).slice(0, Math.max(most || 6, list.length));
  };

  /* ---------- scenes: where something is («Moõpa?», 2.º grado unit 5) ----------
     A scene card's picture shows a thing (obj) put somewhere by a relation (rel) to another thing (ref): its scene
     { obj, rel, ref }, drawn as the picture obj@rel@ref. Each ref allows only the relations that read clearly with it
     (window.__tpScenes, written with the pictures by tools/art/pics.js: on, under and beside the chair; in, on and
     beside the basket; beside, on and under the bed; near and far from Mborevi'i, who stands for the one who speaks),
     and the place game shows a card's scene among those of every relation its ref allows. */
  C.sceneRels = function (ref) { var s = window.__tpScenes; return (s && s[ref]) || []; };
  C.sceneKey = function (sc) { return sc.obj + '@' + sc.rel + '@' + sc.ref; };
  /* a scene in Spanish, for a screen reader and under a picture once tapped: «el libro sobre la silla», or only where,
     «sobre la silla» (short) */
  var REL_ES = { on: 'sobre', under: 'debajo de', 'in': 'dentro de', beside: 'al lado de', near: 'cerca de', far: 'lejos de' };
  var THING_ES = { 'mitã': 'una niña o un niño', aranduka: 'el libro', mbarakaja: 'el gato', 'narã': 'la naranja', jagua: 'el perro',
    apyka: 'la silla', ajaka: 'la canasta', tupa: 'la cama', mborevi: "Mborevi'i" };
  C.sceneEs = function (sc, short) {
    var where = (REL_ES[sc.rel] || sc.rel) + ' ' + (THING_ES[sc.ref] || sc.ref);
    return short ? where : (THING_ES[sc.obj] || sc.obj) + ' ' + where;
  };
  /* The pictures of a round of the place game (Pick), in a new order for each seed. A scene card: its scene among the
     scenes of every relation its ref allows (two with Mborevi'i, three otherwise), the same things placed otherwise.
     Another card: the night's other pictures as in Pick, those that are not scenes first, so that the open door always
     comes with the closed one (the pair night 1 is about). Each: what the board draws and says (picKey, pic; es, what
     it shows in Spanish; place, only where, for a scene) and right, whether it is the card's own. */
  C.placeOptions = function (target, s, seed) {
    /* the card as a word (a board passes one already made: its picture is drawn, its key is picKey) */
    var w = target.picKey ? target : C.word(target), sc = target.scene;
    if (sc) {
      var rels = C.sceneRels(sc.ref);
      if (rels.indexOf(sc.rel) < 0) rels = rels.concat([sc.rel]);
      return C.shuffle(rels.map(function (rel) {
        var x = { obj: sc.obj, rel: rel, ref: sc.ref }, key = C.sceneKey(x);
        return { picKey: key, pic: C.pic(key), es: C.sceneEs(x), place: C.sceneEs(x, true), scene: x, right: rel === sc.rel };
      }), seed);
    }
    var mine = ((s && s.data && s.data.words) || []).map(function (x) { return x.pic || x.gn; });
    var all = C.distractors(w, s.grade, s.unit, 99, seed, s.night);
    var first = all.filter(function (x) { return mine.indexOf(x.picKey) >= 0 && !x.scene; });
    var rest = all.filter(function (x) { return first.indexOf(x) < 0; });
    return C.shuffle([w].concat(first.concat(rest).slice(0, 2)), seed + 'o').map(function (x) {
      return { picKey: x.picKey, pic: x.pic, es: x.es, place: x.es, scene: x.scene || null, right: x === w };
    });
  };

  /* ---------- instructions (3.º grado unit 1, «Mba'éichapa ojeporu?») ----------
     What the lessons say of an instruction, and the games make of it:
     - a thing with a use (a word's use: { gn, es, full, fullEs }): the task without the thing («Eikytĩ kuatia»), and
       whole, with the thing in its place («Eikytĩ kuatia jetapápe»). Meet says the whole one after the word, the use
       game asks the task and wants the thing, and answers with the whole;
     - a thing that turns on and off (a word's turn: { thing, on }): the card that lights it and the one that puts it
       out, a pair for each thing of the house;
     - steps (the night's steps: true): its cards, in the order they are done;
     - sentences: the night's cards of three words or more, cut into words as they are written, the last one closed with
       its full stop. */
  function cards(s) { var n = s && (s.data || s); return (n && n.words) || []; }
  C.usesOf = usesOf;
  function usesOf(s, heard) {
    return cards(s).filter(function (w) { return w.use && (!heard || C.voicedKey('w:' + C.fold(w.use.gn))); }).map(C.word);
  }
  /* a task whole, in two parts, for the screens to mark the ending that joins the thing to it: «Eikytĩ kuatia jetapá»
     and «pe» (with), «Ejepohéi havõ» and «me»: its last two letters */
  C.endingOf = function (t) {
    var cs = C.chars(C.norm(t));
    return { head: cs.slice(0, -2).join(''), tail: cs.slice(-2).join('') };
  };
  /* each thing that has both its cards: { thing, on, off }, the cards as words; heard: only when both can be heard */
  C.turnsOf = turnsOf;
  function turnsOf(s, heard) {
    var by = {}, out = [];
    cards(s).forEach(function (w) {
      if (!w.turn || (heard && !C.voiced(w))) return;
      var x = by[w.turn.thing];
      if (!x) { x = by[w.turn.thing] = { thing: w.turn.thing, on: null, off: null }; out.push(x); }
      x[w.turn.on ? 'on' : 'off'] = C.word(w);
    });
    return out.filter(function (x) { return x.on && x.off; });
  }
  C.stepsOf = stepsOf;
  function stepsOf(s) { var n = s && (s.data || s); return n && n.steps ? cards(s).map(C.word) : []; }
  C.sentencesOf = sentencesOf;
  function sentencesOf(s) {
    var n = s && (s.data || s);
    return cards(s).concat((n && n.sentences) || []).map(function (w) {
      var t = C.norm(w.gn).trim(), parts = t.split(/\s+/);
      if (parts.length < 3) return null;
      if (!/[.!?…]$/.test(t)) parts[parts.length - 1] += '.';
      return Object.assign(C.word(w), { tiles: parts });
    }).filter(Boolean);
  }
  /* The house game's play: three houses of two rooms, each room with one of every thing (the first two of the night:
     a lamp and a television), and in each house one instruction for each thing. A thing asked for is always the other
     way in the other room (the lamp to put out is lit in one room and dark in the other), so that both words of the
     instruction are needed and one thing only is right. The first two houses ask each card once, the second house the
     opposite of the first; the last asks to turn everything off, so that it ends dark, under the stars. A new deal for
     each seed. Each house: { rooms: [{ thing: on }, …], asks: [{ thing, on, room, word }, …] } */
  C.HOUSES = 3;
  C.housePlan = function (s, seed) {
    var things = turnsOf(s).slice(0, 2), out = [];
    if (things.length < 2) return out;
    var rnd = C.rng(String(seed) + 'house'), flip = rnd() < 0.5;
    for (var h = 0; h < C.HOUSES; h++) {
      var rooms = [{}, {}], asks = [];
      things.forEach(function (x, i) {
        var on = h === C.HOUSES - 1 ? false : (i + h + (flip ? 1 : 0)) % 2 === 0;
        var room = rnd() < 0.5 ? 0 : 1;
        rooms[room][x.thing] = !on;
        rooms[1 - room][x.thing] = on;
        asks.push({ thing: x.thing, on: on, room: room, word: on ? x.on : x.off });
      });
      out.push({ rooms: rooms, asks: C.shuffle(asks, String(seed) + 'ask' + h) });
    }
    return out;
  };
  /* The jars' colours, in the order of a night's keys: a jar's lid, and the letter on that ground wherever its word is
     shown whole (Jars, Meet) */
  C.JARS = ['#8EC5FF', '#FF9DB8', '#B8F0E0'];
  /* A word cut where its letter of two is, or its g̃ (keys: those the night teaches): { word, jar, a, b, c }, the key's
     place among the keys, the letter as the word writes it (b), and what stands before and after it; null for a word
     with none of them, or with more than one, which could go in two jars */
  function jarOf(word, keys) {
    var w = C.word(word), l = C.letters(w.gn), at = [];
    l.forEach(function (x, i) { if (keys.indexOf(x.toLowerCase()) >= 0) at.push(i); });
    if (at.length !== 1) return null;
    return { word: w, jar: keys.indexOf(l[at[0]].toLowerCase()), a: l.slice(0, at[0]).join(''), b: l[at[0]], c: l.slice(at[0] + 1).join('') };
  }
  C.jarOf = jarOf;
  /* The fireflies' game: the night's jars (data.jars.keys) and the words that go in them, in a new order for each seed:
     those of the night, and those met before that it brings back (data.jars.more), once each. Any order will do, also
     three running for one jar: in one kept well mixed, whoever only changed jars each time was right three times in
     four without listening */
  function jarsPlan(s, seed) {
    var j = s && s.data && s.data.jars, keys = (j && j.keys) || [], had = {};
    var list = ((s && s.data && s.data.words) || []).concat((j && j.more) || []).filter(function (w) {
      var k = C.fold(w.gn), was = had[k];
      had[k] = true;
      return !was;
    }).map(function (w) { return jarOf(w, keys); }).filter(Boolean);
    return { keys: keys, asks: C.shuffle(list, String(seed) + 'jars') };
  }
  C.jarsPlan = jarsPlan;
  /* The day game: the parts of a day, in their order, and what the night says is done in them (data.day: { gn, es, pic,
     when }, in the order of a day). Six in a play, in a new order for each seed: three for one part, two for another
     and one for the third, never the same way for long (with two for each, the last could be told by what was missing);
     never two with one picture (the school, which some have in the morning and some in the afternoon: now one, now the
     other), and always the last of the list, which ends the day. Each: { word, when, at, a, b, c }: its place in the
     day, and the sentence cut where it tells the hour (b), which is marked once it is found */
  var DAY = C.DAY = ['pyhareve', "ka'aru", 'pyhare'];
  function dayOf(s) { var n = s && (s.data || s); return ((n && n.day) || []).filter(function (x) { return DAY.indexOf(x.when) >= 0; }); }
  function dayPlan(s, seed) {
    var all = dayOf(s), had = {}, asks = [], most = {};
    C.shuffle(DAY, String(seed) + 'most').forEach(function (t, i) { most[t] = 3 - i; });
    var mixed = C.shuffle(all.slice(0, -1), String(seed) + 'day');
    (all.length ? [all[all.length - 1]].concat(mixed) : []).forEach(function (x) {
      if (had[x.pic] || asks.filter(function (a) { return a.when === x.when; }).length >= most[x.when]) return;
      had[x.pic] = true;
      var t = C.norm(x.gn), m = /pyhareve|ka'aru|pyhare/i.exec(t), i = m ? m.index : t.length, b = m ? m[0] : '';
      asks.push({ word: C.word(x), when: x.when, at: all.indexOf(x), a: t.slice(0, i), b: b, c: t.slice(i + b.length) });
    });
    return { times: DAY.slice(), asks: C.shuffle(asks, String(seed) + 'hour') };
  }
  C.dayPlan = dayPlan;
  /* The star game: the rhea of the Guarani sky, whose stars are parts of its body (data.stars: { part, word, gn, es },
     the star, the night's word for it and the question that asks where it is). All but one are asked first, in a new
     order for each seed: each lights its star, and the last star lights by itself (wake: how many that takes). Then the
     bird is awake, and four more are asked, any part each time: the one not asked yet among them, and never one twice
     running (each lights a star of the Southern Cross, which has four). So whoever keeps off the stars already lit is
     not right much more often than by chance. credit: who tells its legend, for the end (data.credit) */
  function starsOf(s) {
    var n = s && (s.data || s), words = (n && n.words) || [];
    return ((n && n.stars) || []).map(function (x) {
      var w = words.filter(function (y) { return y.gn === x.word; })[0];
      return { part: x.part, word: C.word(w || { gn: x.word, es: '', pic: '' }), ask: said(x) };
    });
  }
  function starsPlan(s, seed) {
    var all = C.shuffle(starsOf(s), String(seed) + 'stars'), rnd = C.rng(String(seed) + 'again');
    var first = all.slice(0, -1), last = all[all.length - 1], asks = first.slice(), more = last ? 4 : 0, at = Math.floor(rnd() * more);
    for (var i = 0; i < more; i++) {
      var was = asks[asks.length - 1], can = all.filter(function (x) { return x !== was && !(x === last && i !== at) && !(i === at - 1 && x === last); });
      asks.push(i === at ? last : can[Math.floor(rnd() * can.length)]);
    }
    return { asks: asks, wake: first.length, last: last ? last.part : '', credit: (s && (s.data || s).credit) || '' };
  }
  C.starsPlan = starsPlan;
  /* The why game: what somebody does, and the three reasons a night has for it (data.whys: { who, by, gn, es, deed,
     word, said, scene }: whose picture it is and how Spanish calls it, the deed with its question («Anguja okañy.
     Mba'érepa?») and the word in it for what is done, the night's word for how that one is («okyhyje»), the reason as
     it is said («Okyhyjégui.»), and the scene that shows it in three steps (Scene.dc.html: scene + ':1' to ':3')).
     The reasons stand in the night's order. Whoever does something does one thing for each reason, and is seen alone at
     first, in one same picture: so that only what is done tells, and that is heard. Six deeds in a play, in a new order
     for each seed: three for one reason, two for another and one for the third, never the same way for long, as in the
     day game; and whoever does something comes as often as the others, not twice running. Each: { who, by, scene, word,
     ask, said, does, whole, a, b, c }: the deed without its question (does), deed and reason in one Spanish sentence
     (whole), and the deed cut where it says what is done (b), which is marked after a miss */
  function whysOf(s) {
    var n = s && (s.data || s), words = (n && n.words) || [];
    return ((n && n.whys) || []).map(function (x) {
      var w = words.filter(function (y) { return y.gn === x.word; })[0], t = C.norm(x.gn), i = x.deed ? t.indexOf(C.norm(x.deed)) : -1;
      var does = { gn: t.replace(/ [^ ]+\?$/, ''), es: x.es.replace(/ ¿[^¿]+\?$/, '') }, why = x.said.es;
      return { who: x.who, by: x.by || '', scene: x.scene, word: C.word(w || { gn: x.word, es: '', pic: '' }), ask: said(x), said: said(x.said),
        does: does, whole: does.es.replace(/\.$/, '') + ' ' + why.charAt(0).toLowerCase() + why.slice(1),
        a: i < 0 ? t : t.slice(0, i), b: i < 0 ? '' : t.slice(i, i + x.deed.length), c: i < 0 ? '' : t.slice(i + x.deed.length) };
    });
  }
  function whysPlan(s, seed) {
    var all = whysOf(s), n = s && (s.data || s), asks = [], order = [];
    var words = ((n && n.words) || []).filter(function (w) { return all.some(function (x) { return x.word.gn === C.word(w).gn; }); }).map(function (w) { return C.word(w); });
    var often = function (x) { return asks.filter(function (a) { return a.who === x.who; }).length; };
    C.shuffle(words, String(seed) + 'most').forEach(function (w, i) {
      var can = C.shuffle(all.filter(function (x) { return x.word.gn === w.gn; }), String(seed) + 'deeds' + i);
      for (var k = 0; k < 3 - i && can.length; k++) {
        var least = Math.min.apply(null, can.map(often)), x = can.filter(function (y) { return often(y) === least; })[0];
        asks.push(x); can.splice(can.indexOf(x), 1);
      }
    });
    for (var t = 0; t < 40; t++) {
      order = C.shuffle(asks, String(seed) + 'why' + (t || ''));
      if (!order.some(function (x, i) { return i && x.who === order[i - 1].who; })) break;
    }
    return { words: words, asks: order };
  }
  C.whysPlan = whysPlan;

  /* ---------- who is it, riddles, and a poem of the child's own (3.º grado unit 6) ----------
     The game «Mávapa?» (data.who): six animals at the lit windows of a house, and one of them is meant. What is said of
     it («Oveve.») puts out the lights of those of whom it is not true, until one is left.
     - list: the animals (words); first: the three of the first evening with their sentences ({ who, says });
     - says: the sentences, { gn, es, pair, pic, not, bare, own, word, yes, no, or }: pair, the same for those that speak
       of one matter (it flies, it does not fly; two feet, four, none); pic, the part or the deed it speaks of, crossed
       out where the sentence says no (not); word, the word of the lessons a miss brings back; yes and no, the animals of
       whom it is true, and of whom it is not. Of one in neither list people may disagree (has the rhea a tail?): such a
       sentence is never said while that one's light is on. or: the pair that answers for an animal of whom no sentence of
       this one is true (a snake has no short legs: it has none). bare: a part named alone, which by itself is «its wing»
       and only beside another sentence «it has wings»: never the first to be said. own: of words that come a night
       later: only the child's own riddle uses it (C.mineOf).
     C.whoOf gives it with its clips and pictures, the animals by their names folded; null for a night with none. */
  function whoOf(s) {
    var n = s && (s.data || s), d = n && n.who;
    if (!d || !(d.list || []).length) return null;
    return { list: d.list.map(shown), first: d.first || [],
      says: d.says.map(function (x) {
        return Object.assign(said(x), { pair: x.pair, or: x.or || '', word: x.word || '', not: !!x.not, bare: !!x.bare, own: !!x.own, pic: C.pic(x.pic), yes: x.yes.map(C.fold), no: x.no.map(C.fold) });
      }) };
  }
  C.whoOf = whoOf;
  /* What these games say that is no line of a lesson, by game and by what it is for, each with its clip's key (w:…, in
     the voice of the grade that plays them). who: the question, and what Mborevi'i says as he puts out a light; riddle:
     how every riddle begins, the key that asks for its next clue, a guess that may still be right, and the key of who
     gives up; mine: how the child's riddle begins, Mborevi'i who gives up, and who was hidden, coming out */
  C.LINES = {
    who: { ask: said({ gn: 'Mávapa?', es: '¿Quién es?' }), out: said({ gn: 'Embogue tesape', es: 'Apagá la luz' }) },
    riddle: { open: said({ gn: "Maravichu, maravichu, mba'émotepa?", es: 'Adivina, adivinador, ¿qué será?' }), more: said({ gn: 'Ha upéi?', es: 'Otra pista' }),
      may: said({ gn: 'Jahecháta!', es: '¡Ya vamos a ver!' }), lost: said({ gn: 'Ndaikuaái.', es: 'No sé.' }) },
    mine: { open: said({ gn: "Maravichu, maravichu, mba'émotepa?", es: 'Adivina, adivinador, ¿qué será?' }), lost: said({ gn: 'Ndaikuaái.', es: 'No sé.' }), here: said({ gn: "Ko'ápe aime!", es: '¡Acá estoy!' }) }
  };
  function isIn(list, x) { return list.indexOf(x) >= 0; }
  /* what is true of an animal in the matter a sentence speaks of: the sentence itself, or its contrary; null where
     people may disagree */
  C.whoSays = function (w, name, x) {
    var of = function (pair) { return w.says.filter(function (y) { return y.pair === pair && isIn(y.yes, name); })[0]; };
    return isIn(x.yes, name) ? x : of(x.pair) || (x.or && of(x.or)) || null;
  };
  /* every way to tell an animal from the other five in two or three sentences: each true of it, each certain of all
     whose lights are still on, and each puts out one light at least: [[{ say, lit, out }, …], …] */
  function whoChains(w, name) {
    var out = [];
    (function go(lit, chain) {
      if (lit.length === 1) { out.push(chain); return; }
      if (chain.length > 2) return;
      w.says.forEach(function (x) {
        if (!isIn(x.yes, name) || x.own || (x.bare && !chain.length) || chain.some(function (c) { return c.say.pair === x.pair; })) return;
        if (!lit.every(function (a) { return isIn(x.yes, a) || isIn(x.no, a); })) return;
        var gone = lit.filter(function (a) { return isIn(x.no, a); });
        if (gone.length) go(lit.filter(function (a) { return !isIn(gone, a); }), chain.concat([{ say: x, lit: lit, out: gone }]));
      });
    })(w.list.map(function (a) { return C.fold(a.gn); }), []);
    return out;
  }
  C.whoChains = whoChains;
  /* A play: three animals, each with one of its ways by lot; on the first evening those of the lesson, whose sentences
     are the night's cards. Later some secret begins with a yes and some with a no, and one at most takes three sentences
     (the lot is drawn again until it is so). The windows are dealt anew each time. { who (C.whoOf), cards, asks: [{ who,
     clues }] } */
  C.WHO = 3;
  function whoPlan(s, seed, first) {
    var w = whoOf(s), by = {}, asks = [];
    if (!w) return { who: null, cards: [], asks: [] };
    w.list.forEach(function (a) { by[C.fold(a.gn)] = a; });
    var led = first ? w.first : [], names = led.length ? led.map(function (x) { return C.fold(x.who); }) : [];
    for (var lot = 0; lot < 20; lot++) {
      var of = String(seed) + (lot || ''), them = led.length ? names : C.shuffle(Object.keys(by), of + 'who').slice(0, C.WHO);
      asks = them.map(function (name, i) {
        var all = whoChains(w, name), says = led[i] ? led[i].says.map(C.fold).join('|') : '';
        var own = says && all.filter(function (c) { return c.map(function (x) { return C.fold(x.say.gn); }).join('|') === says; })[0];
        return { who: by[name], clues: own || C.shuffle(all, of + 'way' + i)[0] || [] };
      }).filter(function (a) { return a.clues.length; });
      var no = asks.filter(function (a) { return a.clues[0].say.not; }).length;
      if (led.length || (no > 0 && no < asks.length && asks.filter(function (a) { return a.clues.length > 2; }).length < 2)) break;
    }
    return { who: w, cards: C.shuffle(w.list, String(seed) + 'windows'), asks: asks };
  }
  C.whoPlan = whoPlan;

  /* The game «Maravichu» (data.riddles, data.things): riddles as they are told, one clue after another, and six pictures.
     - riddles: { word, lines, beside, home }: the answer; the riddle's clues, { gn, es, say } (say: what the voice says
       where that is more than the line written, a word too short to be said by itself); the pictures that may stand
       beside the answer, each with the clue from which it can no longer be meant (1 to 3): those of other riddles of
       the night, and things (data.things: words met before that are no riddle's answer). They stand in the order of the
       first evening where Guarani is a second language; home: its place where it is spoken at home (1 to 5);
     - alive: which of them all are animals (an animal alone among things would be found without listening: guessed);
     - riddleAsks: what the big star asks of them ({ gn, es, right, foils }: a riddle, or a clue, in one breath).
     What a riddle says and what it means are drawn by the board (tools/art/riddles.js), by the answer's name.
     C.riddlesOf gives them with clips and pictures. */
  function riddlesOf(s) {
    var n = s && (s.data || s);
    return ((n && n.riddles) || []).map(function (x) {
      return { name: C.fold(x.word.gn), word: shown(x.word), beside: x.beside, home: x.home || 0,
        lines: x.lines.map(function (l) { return l.say ? Object.assign(said(l), { key: 'w:' + C.fold(l.say) }) : said(l); }) };
    });
  }
  C.riddlesOf = riddlesOf;
  /* How well a child does who hears nothing and touches by a habit: a picture seen before in this play that was not right
     yet; the one seen most; one never seen; one that is the answer of some riddle; an animal (alive: their names). At
     each place the answer is one of so many that the habit leaves: the best habit at its best place (after the first,
     where nothing was seen yet), and the best one over the whole play, added */
  function guessed(asks, alive) {
    var seen = {}, was = {}, top = 0, over = [0, 0, 0, 0, 0];
    asks.forEach(function (r, i) {
      var left = r.cards.filter(function (c) { return !was[c.name]; });
      var most = Math.max.apply(null, left.map(function (c) { return seen[c.name] || 0; }));
      [left.filter(function (c) { return seen[c.name]; }), left.filter(function (c) { return (seen[c.name] || 0) === most; }),
        left.filter(function (c) { return !seen[c.name]; }), left.filter(function (c) { return c.answer; }),
        left.filter(function (c) { return isIn(alive, c.name); })].forEach(function (some, k) {
        var of = some.length ? some : r.cards, p = of.some(function (c) { return !c.out; }) ? 1 / of.length : 0;
        over[k] += p / asks.length;
        if (i && p > top) top = p;
      });
      r.cards.forEach(function (c) { seen[c.name] = (seen[c.name] || 0) + 1; });
      was[r.name] = 1;
    });
    return top + Math.max.apply(null, over);
  }
  /* A play: five riddles; on the first evening the lesson's five in their order, later by lot, two at least of those the
     first evening did not ask. Six pictures each: the answer and five that may stand beside it, never one that was an
     answer before in this play; one or two of them possible after the first clue, where the riddle has such, the others
     of the riddles still to be asked first, and one or two things that are no answer. The whole play is dealt twenty
     times, and that deal is kept in which no habit finds the answers (guessed). asks: { …riddle, cards: [{ …word, name,
     answer, out }] }, out: the clue from which it is wrong (0: the answer) */
  C.RIDDLES = 5;
  function riddlePlan(s, seed, opts) {
    var o = opts || {}, all = riddlesOf(s), n = s && (s.data || s), by = {}, best = null, least = 0;
    all.forEach(function (r) { by[r.name] = Object.assign({ name: r.name, answer: true }, r.word); });
    ((n && n.things) || []).forEach(function (w) { var k = C.fold(w.gn); if (!by[k]) by[k] = Object.assign({ name: k, answer: false }, shown(w)); });
    var home = all.filter(function (r) { return r.home; }).sort(function (a, b) { return a.home - b.home; });
    var led = (o.track === 'L1' && home.length >= C.RIDDLES ? home : all).slice(0, C.RIDDLES), picked = led;
    if (!o.first) {
      var other = C.shuffle(all.filter(function (r) { return led.indexOf(r) < 0; }), String(seed) + 'other').slice(0, 2);
      picked = C.shuffle(other.concat(C.shuffle(all.filter(function (r) { return other.indexOf(r) < 0; }), String(seed) + 'riddles')).slice(0, C.RIDDLES), String(seed) + 'turn');
    }
    var deal = function (lot) {
      var was = {};
      return picked.map(function (r, i) {
        var at = {}, of = String(seed) + lot, rnd = C.rng(of + 'cards' + i), out = [];
        Object.keys(r.beside).forEach(function (x) { at[C.fold(x)] = r.beside[x]; });
        var can = Object.keys(at).filter(function (k) { return by[k] && !was[k] && k !== r.name; });
        var late = C.shuffle(can.filter(function (k) { return at[k] > 1; }), of + 'late' + i);
        var soon = C.shuffle(can.filter(function (k) { return at[k] < 2; }), of + 'soon' + i);
        var take = function (list) { var k = list.filter(function (x) { return !isIn(out, x); })[0]; if (k) out.push(k); return !!k; };
        out = late.slice(0, rnd() < 0.6 ? 2 : 1);
        var strange = rnd() < 0.5 ? 2 : 1, ours = function (k) { return by[k].answer; }, theirs = function (k) { return !by[k].answer; };
        while (out.length < 5) {
          var some = out.filter(theirs).length < strange;
          if (!(some ? take(soon.filter(theirs)) || take(soon) : take(soon.filter(ours)) || take(soon)) && !take(late)) break;
        }
        was[r.name] = 1;
        return Object.assign({}, r, { cards: C.shuffle([r.name].concat(out), of + 'deal' + i).map(function (k) { return Object.assign({}, by[k], { out: k === r.name ? 0 : at[k] }); }) });
      });
    };
    for (var lot = 0; all.length && lot < 20; lot++) {
      var asks = deal(lot), much = guessed(asks, ((n && n.alive) || []).map(C.fold));
      if (!best || much < least) { best = asks; least = much; }
    }
    return { asks: best || [] };
  }
  C.riddlePlan = riddlePlan;

  /* A riddle of the child's own («Ejapo peteĩ maravichu»): the child chooses who hides, one of the six of «Mávapa?», and
     what is said of it, with the sentences of that game (C.mineOf: the night's, or those of the unit's night that has
     them); Mborevi'i does not see who hides, and guesses. */
  function mineOf(s) {
    var own = whoOf(s);
    if (own || !s || s.kind !== 'night') return own;
    var u = C.unit(s.grade, s.unit), found = null;
    ((u && u.nights) || []).forEach(function (x) { found = found || whoOf(x); });
    return found;
  }
  C.mineOf = mineOf;
  /* what Mborevi'i asks as he guesses: «Karumbe piko?», is it the tortoise? */
  C.mineAsk = function (a) { return said({ gn: a.gn.charAt(0).toUpperCase() + a.gn.slice(1) + ' piko?', es: '¿Es ' + a.es + '?' }); };
  /* whom the sentences said so far still fit, by name: none of them is false of it */
  C.mineLeft = function (w, given) {
    return w.list.map(function (a) { return C.fold(a.gn); }).filter(function (a) { return !given.some(function (x) { return isIn(x.no, a); }); });
  };
  /* The sentences to choose the next clue from: three of what has not been spoken of yet, two true and one false (one
     true and one false where there is no more). None of them is in doubt for whoever may still be meant, and each can be
     heard, as can what is true instead of the false one («Michĩ.» has no clip yet, so nobody small is spoken of by
     size), but where none of them has a clip: there they are all written; the first true one puts somebody out,
     wherever there is such a one. [{ say, ok }] */
  function heard(w, x) {
    var clip = function (y) { return C.voicedKey('w:' + C.fold(y.gn)); };
    return clip(x) || !w.says.some(clip);
  }
  C.mineRows = function (w, name, given, seed) {
    var left = C.mineLeft(w, given), of = function (pair, yes) { return w.says.filter(function (y) { return y.pair === pair && isIn(yes ? y.yes : y.no, name) && heard(w, y); })[0]; };
    var sure = function (x) { return !!x && left.every(function (a) { return isIn(x.yes, a) || isIn(x.no, a); }); };
    var tells = function (pair) { return left.filter(function (a) { return isIn(of(pair, true).no, a); }).length; };
    var pairs = [];
    w.says.forEach(function (x) {
      if (!isIn(pairs, x.pair) && !given.some(function (y) { return y.pair === x.pair; }) && sure(of(x.pair, true))) pairs.push(x.pair);
    });
    pairs = C.shuffle(pairs, String(seed) + 'rows').sort(function (a, b) { return (tells(b) ? 1 : 0) - (tells(a) ? 1 : 0); });
    var rows = pairs.slice(0, 1).map(function (p) { return of(p, true); });
    /* the false one of another matter, where one is left, or of the same */
    var lie = pairs.slice(1).filter(function (p) { return of(p, false); }).pop() || pairs.filter(function (p) { return of(p, false); })[0];
    var other = pairs.slice(1).filter(function (p) { return p !== lie; })[0];
    if (other) rows.push(of(other, true));
    if (lie) rows.push(of(lie, false));
    return C.shuffle(rows, String(seed) + 'order').map(function (x) { return { say: x, ok: isIn(x.yes, name) }; });
  };
  /* Whom Mborevi'i guesses, by name: one the clues still fit and whom he has not named, another than the one that hides
     while there is such a one, since a riddle found at once would be no riddle; the right one when it alone is left. ''
     with more than one left after his last clue (C.MINE), and one time in two after the one before it: he does not know,
     and the child has won. (Two clues leave one animal alone in most riddles: were he to go on every time, a child would
     hardly ever see him give up) */
  C.MINE = 3;
  C.mineGuess = function (w, name, given, named, seed) {
    var left = C.mineLeft(w, given).filter(function (a) { return !isIn(named, a); });
    if (left.length > 1 && (given.length >= C.MINE || (given.length === C.MINE - 1 && C.rng(String(seed) + 'lost')() < 0.5))) return '';
    return C.shuffle(left.filter(function (a) { return a !== name || left.length < 2; }), String(seed) + 'guess')[0] || name;
  };
  /* the sentence that, said last, leaves the one that hides alone; null when it is alone already, or no one sentence
     does (what it says of itself as it comes out, so that the riddle has one answer when it is told at home) */
  C.mineLast = function (w, name, given) {
    var left = C.mineLeft(w, given), best = null, most = 0;
    if (left.length < 2) return null;
    w.says.forEach(function (x) {
      if (!isIn(x.yes, name) || !heard(w, x) || given.some(function (y) { return y.pair === x.pair; })) return;
      if (!left.every(function (a) { return isIn(x.yes, a) || isIn(x.no, a); })) return;
      var out = left.filter(function (a) { return isIn(x.no, a); }).length;
      if (out > most) { most = out; best = x; }
    });
    return best;
  };

  /* A poem of the child's own (data.verse): who it is about, two lines chosen among three each, and the two that end it,
     each a thing somebody does as somebody else does it («yvytúicha oñani», runs like the wind). who: words with the id
     of the hero the board draws; a, b: { id, gn, es, pic, short }; end: { id, gn, es, pic } twice. C.verseOf gives it with
     clips and pictures; C.madeVerse the four lines of a choice, the first with its capital and each with its stop */
  function verseOf(s) {
    var n = s && (s.data || s), v = n && n.verse;
    if (!v) return null;
    var line = function (x) { return Object.assign(said(x), { id: x.id, pic: C.pic(x.pic), short: x.short || '' }); };
    return { ask: { who: said(v.ask.who), a: said(v.ask.a), b: said(v.ask.b) }, who: v.who.map(function (x) { return Object.assign(shown(x), { id: x.id }); }), a: v.a.map(line), b: v.b.map(line), end: v.end.map(line) };
  }
  C.verseOf = verseOf;
  C.madeVerse = function (v, pick) {
    var of = function (k) { return v[k].filter(function (x) { return x.id === pick[k]; })[0]; };
    var a = of('a'), b = of('b');
    if (!a || !b || !of('who')) return [];
    var up = function (t) { return t.charAt(0).toUpperCase() + t.slice(1); };
    return [Object.assign({}, a, { gn: up(a.gn) + ',', es: up(a.es) + ',' }), Object.assign({}, b, { gn: b.gn + ';', es: b.es + ';' }),
      Object.assign({}, v.end[0], { gn: v.end[0].gn + ',', es: v.end[0].es + ',' }), Object.assign({}, v.end[1], { gn: v.end[1].gn + '.', es: v.end[1].es + '.' })];
  };

  /* what the big star asks after a line (C.asksOf): what a task needs, what comes next, when it is done, or why */
  C.ASK_UI = {
    need: { gn: "Mba'épa reikotevẽ?", es: '¿Qué necesitás?' },
    next: { gn: 'Ha upéi?', es: '¿Y después?' },
    when: { gn: "Araka'épa?", es: '¿Cuándo?' },
    why: { gn: "Mba'érepa?", es: '¿Por qué?' },
    who: { gn: 'Mávapa?', es: '¿Quién es?' },
    thing: { gn: "Mba'épa?", es: '¿Qué es?' }
  };
  /* the parts of a day as the answers of that question, each with its picture */
  var HOURS = [{ gn: 'pyhareve', es: 'a la mañana', pic: 'ára-pyhareve' }, { gn: "ka'aru", es: 'a la tarde', pic: "ára-ka'aru" },
    { gn: 'pyhare', es: 'a la noche', pic: 'ára-pyhare' }];
  /* The lines of a night the big star can ask about, and the question on each ({ line, gn, es, right, foils, said },
     the words by how they are written; said: what is said once it is answered, when that is not the line again): those
     of a text; a thing's use, its task heard and the thing to find among the night's others; a step, and the one after
     it to find beside steps already done (so from the third on); what is done in a day, and when; a tale's page, and
     one of its questions (C.KINDS), whose answers bring their own pictures; what somebody does, and why (why: such a
     question; told: the line asks it itself, «Anguja okañy. Mba'érepa?»; does: the line without it). text: whether they
     are a text's. two: a night with a tale and with reasons, asked about now the one, now the other. null for a night
     with none */
  C.asksOf = asksOf;
  function asksOf(s) {
    var n = s && (s.data || s), t = C.textOf(s);
    if (t) return { text: true, lines: t.lines || [], asks: t.asks || [] };
    if (!n) return null;
    var gnOf = function (w) { return w.gn; };
    var uses = cards(s).filter(function (w) { return w.use; });
    if (uses.length > 2) {
      return { text: false, lines: uses.map(function (w) { return w.use; }), asks: uses.map(function (w, i) {
        return { line: i, gn: C.ASK_UI.need.gn, es: C.ASK_UI.need.es, right: w.gn, foils: uses.filter(function (x) { return x !== w; }).map(gnOf),
          said: { gn: w.use.full, es: w.use.fullEs } };
      }) };
    }
    var steps = n.steps ? cards(s) : [];
    if (steps.length > 3) {
      return { text: false, lines: steps, asks: steps.slice(0, -1).map(function (w, i) {
        /* the wrong pictures are steps already done: of one still to come «¿Y después?» would be true too, as it would
           of the step whose own words begin with «Upéi» (después), and of washing the hands, which is done again by
           whoever has had one in the dough or is about to eat. Beside a step left alone goes a thing that no recipe
           needs (the night's foils, now one, now the other). Nor is washing the face one of them: many do it after
           their breakfast */
        var foils = steps.filter(function (x, k) { return k < i && !/^upéi/i.test(C.norm(x.gn)) && ['jepohei', 'ajovahéi'].indexOf(x.pic) < 0; }).map(gnOf);
        if (foils.length === 1 && n.foils) foils.push(n.foils[i % n.foils.length]);
        return { line: i, gn: C.ASK_UI.next.gn, es: C.ASK_UI.next.es, right: steps[i + 1].gn, foils: foils,
          said: { gn: steps[i + 1].gn, es: steps[i + 1].es } };
      }).filter(function (a) { return a.foils.length > 1; }) };
    }
    var day = dayOf(s);
    if (day.length > 2) {
      return { text: false, lines: day, asks: day.map(function (x, i) {
        var h = HOURS.map(shown);
        return { line: i, gn: C.ASK_UI.when.gn, es: C.ASK_UI.when.es, right: h[DAY.indexOf(x.when)], foils: h.filter(function (o, k) { return k !== DAY.indexOf(x.when); }) };
      }) };
    }
    /* who it is, of one of the six animals of «Mávapa?»; what it is, of a riddle or a clue in one breath: the pictures by
       the names they have in the game */
    var of = whoOf(s), who = of && n.who.asks || [], what = n.riddleAsks || [], named = {};
    if (who.length || what.length) {
      ((of && of.list) || []).concat(riddlesOf(s).map(function (r) { return r.word; }), (n.things || []).map(shown)).forEach(function (w) { named[C.fold(w.gn)] = w; });
      return { text: false, lines: who.concat(what), asks: who.concat(what).map(function (x, i) {
        var ask = i < who.length ? C.ASK_UI.who : C.ASK_UI.thing;
        return { line: i, gn: ask.gn, es: ask.es, right: named[C.fold(x.right)], foils: x.foils.map(function (gn) { return named[C.fold(gn)]; }) };
      }) };
    }
    var tale = taleOf(s), pages = tale && tale.asks.length ? tale.pages : [], why = whysOf(s);
    var reasons = whysPlan(s, '').words.map(function (w) { return Object.assign({ key: 'w:' + C.fold(w.gn) }, w); });
    if (reasons.length < 3) why = [];
    if (!pages.length && !why.length) return null;
    return { text: false, two: pages.length > 0 && why.length > 0, lines: pages.concat(why.map(function (x) { return x.ask; })),
      asks: (pages.length ? tale.asks : []).map(function (a) {
        return { line: a.page - 1, gn: a.gn, es: a.es, right: a.right, foils: a.foils, said: a.said };
      }).concat(why.map(function (x, i) {
        return { line: pages.length + i, why: true, told: true, does: x.does, gn: C.ASK_UI.why.gn, es: C.ASK_UI.why.es, said: { gn: x.said.gn, es: x.whole },
          right: reasons.filter(function (w) { return w.gn === x.word.gn; })[0], foils: reasons.filter(function (w) { return w.gn !== x.word.gn; }) };
      })) };
  }

  /* ---------- tales (3.º grado unit 2, «Mombe'u») ----------
     A night may carry a tale (data.tale):
     - id, gn and es (its title), credit (who gathered it, where it is from), home (what to do with it at home, for its end
       card, if anything), pages ({ gn, es, scene }: the scene that Scene.dc.html draws for the page, by its name);
     - guess: what the child is asked to foretell after a page (after: its number): the question and two pictures; there
       is no wrong answer (was marks what happens in the end), and see is what Mborevi'i says to it;
     - asks: its questions, each with wh (one of C.KINDS: who, where, when, what, why, feel), the page that tells it, the
       right answer and its foils (each { gn, es, pic }), and said, the whole answer;
     - alike: pages whose scenes look alike on a small card (their numbers), never two in a round of the order game.
     C.taleOf gives it with each text's clip ('s:' + id + ':' + page for a page, 'w:' + the folded text for the rest)
     and each picture ready to draw, made once; null for a night with none. C.talesOf: the tales the questions game asks
     about on a night: its own, then those of the unit's earlier nights, the nearest first. */
  function said(x) { return x ? { gn: C.norm(x.gn), es: x.es || '', key: 'w:' + C.fold(x.gn) } : null; }
  function shown(x) { return Object.assign(C.word(x), { key: 'w:' + C.fold(x.gn) }); }
  var TALES = {};
  C.taleOf = taleOf;
  function taleOf(s) {
    var n = s && (s.data || s), t = n && n.tale;
    if (!t || !t.id || !(t.pages || []).length) return null;
    /* made once the pictures are there (a board on the canvas may ask before) */
    if (has(TALES, t.id) && TALES[t.id].from === t) return TALES[t.id].tale;
    var g = t.guess;
    var tale = { id: t.id, gn: C.norm(t.gn || n.gn || ''), es: t.es || n.es || '', credit: t.credit || '', home: t.home || '', alike: t.alike || [],
      pages: t.pages.map(function (p, i) { return { gn: C.norm(p.gn), es: p.es, scene: p.scene, key: 's:' + t.id + ':' + (i + 1) }; }),
      guess: g ? Object.assign(said(g), { after: g.after, see: said(g.see), options: g.options.map(function (o) { return Object.assign(shown(o), { was: !!o.was }); }) }) : null,
      asks: (t.asks || []).map(function (a) {
        return Object.assign(said(a), { wh: a.wh, page: a.page, said: said(a.said), right: shown(a.right), foils: a.foils.map(shown) });
      }) };
    if (window.__tpPics) TALES[t.id] = { from: t, tale: tale };
    return tale;
  }
  C.talesOf = talesOf;
  function talesOf(s) {
    if (!s || s.kind !== 'night') return [];
    var u = C.unit(s.grade, s.unit), nights = (u && u.nights) || [], out = [];
    for (var k = Math.min(s.night, nights.length) - 1; k >= 0; k--) {
      var t = taleOf(nights[k]);
      if (t && t.asks.length > 2) out.push(t);
    }
    return out;
  }
  /* The kinds of question asked about a tale, in the order its map (Map) shows them: who, where, when, what (3.º grado's
     unit 2), why, and how someone feels (its unit 5; the MEC's «relaciones de causa y efecto» and «personajes y su
     actitud emocional»). A tale asks three or four of them: C.kindsOf. C.whOf: the word that asks each, by its picture,
     from the unit's nights or the nearest earlier unit of the grade that teaches it; the map's windows are named with
     it. */
  C.KINDS = ['who', 'where', 'when', 'what', 'why', 'feel'];
  C.kindsOf = function (tale) { return C.KINDS.filter(function (k) { return ((tale && tale.asks) || []).some(function (a) { return a.wh === k; }); }).slice(0, 4); };
  C.WH = { who: 'máva', where: 'moõ', when: "araka'e", what: "mba'e", why: "mba'érepa", feel: "mba'éicha" };
  C.whOf = function (s, wh) {
    var found = null;
    for (var n = s ? s.unit : 0; n > 0 && !found; n--) {
      var u = C.unit(s.grade, n);
      ((u && u.nights) || []).forEach(function (x) { (x.words || []).forEach(function (w) { if (!found && w.pic === C.WH[wh]) found = w; }); });
    }
    return C.word(found || { gn: '', es: '', pic: C.WH[wh] });
  };
  /* A story of the child's own (data.make): four questions, each with its pictures to choose from (when, who, where,
     what is found), and the lines the story is told with: one for each time (when), for each hero going to each place
     (go: 'hero.place'), for each thing found (what), then how it ends (end) and the closing words (fin). C.makeOf gives
     them with their clips and pictures. C.madeTale: the story of four choices (their ids), as pages, each one line or
     two said one after the other: { lines: [{ gn, es, key }], at: 'go' | 'find' | 'end' | 'fin' }. */
  C.MAKE = ['when', 'who', 'where', 'what'];
  C.makeOf = makeOf;
  function makeOf(s) {
    var n = s && (s.data || s), m = n && n.make;
    if (!m) return null;
    var out = { ask: {}, go: {}, end: said(m.end), fin: said(m.fin), tell: said(m.tell) };
    C.MAKE.forEach(function (k) {
      out.ask[k] = said(m.ask[k]);
      out[k] = m[k].map(function (o) { return Object.assign(shown(o), { id: o.id, line: said(o.line) }); });
    });
    Object.keys(m.go).forEach(function (k) { out.go[k] = said(m.go[k]); });
    return out;
  }
  C.madeTale = function (make, pick) {
    var of = function (k) { return make[k].filter(function (o) { return o.id === pick[k]; })[0]; };
    var when = of('when'), what = of('what'), go = make.go[pick.who + '.' + pick.where];
    if (!when || !what || !go) return [];
    return [{ at: 'go', lines: [when.line, go] }, { at: 'find', lines: [what.line] }, { at: 'end', lines: [make.end] }, { at: 'fin', lines: [make.fin] }];
  };

  /* ---------- texts: a poem, a tongue twister, a song (2.º grado unit 6) ----------
     A night may carry a text (data.text: its kind, 'poem', 'twister' or 'song', and its lines; for the big star its
     rhymes and its asks). Meet shows it whole after the night's words (the lámina, as the planning guide presents a
     poem), and the night's games rhyme it, say it on a beat or chant it in turns. Each line is written once, as gn (case
     and punctuation as written) and sy (its syllables: words split by spaces, syllables by '·', all lowercase but each
     stressed syllable, in capitals; a short word such as ha or che is unstressed), and everything else is made from the
     two. */
  C.textOf = function (s) { var n = s && (s.data || s); return (n && n.text) || null; };
  /* the text's lines; distinct: each line once (the song's refrain counts once) */
  C.textLines = function (s, distinct) {
    var t = C.textOf(s), seen = {};
    return ((t && t.lines) || []).filter(function (l) {
      if (!distinct) return true;
      var k = C.fold(l.gn);
      if (seen[k]) return false;
      seen[k] = 1;
      return true;
    });
  };
  /* can the text be heard? Every different line has a clip (its key, as a say line's, 'w:' + the folded line) */
  C.textHeard = function (s) {
    var ls = C.textLines(s, true);
    return ls.length > 0 && ls.every(function (l) { return C.voicedKey('w:' + C.fold(l.gn)); });
  };
  /* a letter of a word as the chips cut it (a vowel with its marks, the puso, ñ, g̃), not the punctuation around it */
  function letter(ch) {
    var b = ch.normalize ? ch.normalize('NFD').replace(/[̀-ͯ]/g, '') : ch;
    return b === "'" || b.toLowerCase() !== b.toUpperCase();
  }
  function vowel(ch) {
    var b = (ch.normalize ? ch.normalize('NFD') : ch).charAt(0).toLowerCase();
    return 'aeiouy'.indexOf(b) >= 0;
  }
  /* A line as the screens show it and the beat says it, from its gn and sy:
     - words: each word's chips (its syllables), cut from gn by sy's letter counts, so they keep gn's case (Mbo·re·vi),
       with the punctuation before and after the word (pre, post) left out of the chips; each chip { t, k (its
       syllable's place in the line), stress, g (its stress group) };
     - syl: the chips' text, in order; stress: the places of the stressed syllables;
     - groups: the stress groups, each a stressed syllable with the unstressed ones before it (its pickups, n of them,
       from 'from' to the stressed one 'at'; the line's last group also keeps what follows its stress, tail): one beat
       each, two (b) for a group of more than three pickups, so that the beat falls on the stress and never on every
       syllable;
     - ok: false when sy does not spell gn (the chips are then gn's words, one each, every one stressed).
     Made once for each line (callers do not change it). */
  var PARTS = {};
  C.textParts = function (line) {
    var gn = C.norm((line && line.gn) || '').trim(), sy = C.norm((line && line.sy) || '').trim();
    var key = gn + '\n' + sy;
    if (has(PARTS, key)) return PARTS[key];
    var toks = gn ? gn.split(/\s+/) : [];
    var sws = sy ? sy.split(/\s+/) : [];
    var ok = !!sy && toks.length === sws.length;
    var cut = toks.map(function (tok, i) {
      var cs = C.chars(tok), a = 0, b = cs.length;
      while (a < b && !letter(cs[a])) a++;
      while (b > a && !letter(cs[b - 1])) b--;
      var core = cs.slice(a, b), parts = ok ? sws[i].split('·') : [];
      if (ok) {
        var lens = parts.map(function (p) { return C.chars(p).length; });
        if (lens.reduce(function (x, y) { return x + y; }, 0) !== core.length || core.join('').toLowerCase() !== parts.join('').toLowerCase()) ok = false;
      }
      return { pre: cs.slice(0, a).join(''), core: core, post: cs.slice(b).join(''), parts: parts };
    });
    var words = [], syl = [], stress = [];
    cut.forEach(function (c) {
      var chips = [], from = 0;
      (ok ? c.parts : [c.core.join('')]).forEach(function (p) {
        var n = ok ? C.chars(p).length : c.core.length;
        var chip = { t: c.core.slice(from, from + n).join(''), k: syl.length, stress: ok ? p !== p.toLowerCase() : true, g: -1 };
        from += n;
        if (chip.stress) stress.push(chip.k);
        syl.push(chip.t);
        chips.push(chip);
      });
      words.push({ pre: c.pre, text: c.core.join(''), post: c.post, chips: chips });
    });
    var groups = [], start = 0;
    stress.forEach(function (k) {
      groups.push({ from: start, at: k, to: k, n: k - start, b: k - start > 3 ? 2 : 1, tail: 0 });
      start = k + 1;
    });
    if (groups.length && start < syl.length) { var last = groups[groups.length - 1]; last.to = syl.length - 1; last.tail = syl.length - start; }
    words.forEach(function (w) {
      w.chips.forEach(function (chip) { groups.forEach(function (g, i) { if (chip.k >= g.from && chip.k <= g.to) chip.g = i; }); });
    });
    return (PARTS[key] = { ok: ok, words: words, syl: syl, stress: stress, groups: groups });
  };

  /* The words the screens of a text night show around it, in one place, settled with the unit's Guarani
     (docs/g2-unit6-check.json): the kicker of each kind of text (on the lámina and the game's card; written in mixed
     case, which the boards set in capitals with every mark kept, ÑE'ẼPOTY) with how a screen reader names it in
     Spanish; the button that plays the whole text; the child's chip in the song, beside Mborevi'i's face (Nde, «vos»,
     with no punctuation, since «Nde!» is also an interjection; its Spanish is the app's name for the child's part,
     which the song's screen reader says too); the tongue twister's three tempos; the rhyme game's question */
  C.TEXT_UI = {
    poem: { gn: "Ñe'ẽpoty", es: 'Poesía', the: 'la poesía' },
    twister: { gn: 'Kũjererã', es: 'Trabalenguas', the: 'el trabalenguas' },
    song: { gn: 'Purahéi', es: 'Canción', the: 'la canción' },
    all: { gn: 'Ehendupaite', es: 'Escuchá todo' },
    you: { gn: 'Nde', es: 'Tu parte' },
    tempo: [{ gn: 'Mbeguekatu', es: 'Despacio' }, { gn: "Pya'e", es: 'Rápido' }, { gn: "Pya'eve", es: 'Más rápido' }],
    rhymeAsk: { gn: 'Mávapa opa peteĩcha?', es: '¿Cuál termina igual?' }
  };

  /* ---------- rhymes: two words that end the same (the poem's night) ----------
     A pair rhymes when both are stressed on their last syllable (no written accent before it) and that syllable is the
     same, its consonant and its vowel, nasality included: y·pe and mbu·ja·pe, pa·na·mbi and na·mbi. The rhyme game asks
     the poem's pairs first, then pairs of words met before (data.rhymeBank), and its wrong cards send the ear to the
     end of the word: they begin like the right one (mb- beside mbujape) and never end in the cue's vowel. */
  C.RHYME_ROUNDS = 4;
  /* the last syllable, folded (its puso kept): 'pe' for ype and mbujape */
  C.rhymeTail = function (w) {
    var syl = w && w.syl && w.syl.length ? w.syl : [(w && w.gn) || ''];
    return C.fold(syl[syl.length - 1]);
  };
  /* the word's last vowel, its nasal mark or tilde set aside (ã counts as a): 'e' for ype */
  C.lastVowel = function (w) {
    var cs = C.chars(C.fold(typeof w === 'string' ? w : (w && w.gn) || ''));
    for (var i = cs.length - 1; i >= 0; i--) if (vowel(cs[i])) return (cs[i].normalize ? cs[i].normalize('NFD') : cs[i]).charAt(0).toLowerCase();
    return '';
  };
  /* how the word begins: the consonants up to its first vowel ('mb' for mbujape, 'h' for haiha), or for a word that
     begins with a vowel, that vowel, its tilde or nasal mark set aside ('a' for apyka and aranduka, 'y' for ype, 'o'
     for óga), so that the wrong cards beside aranduka begin with a- as those beside mbujape begin with mb- */
  C.onset = function (w) {
    var first = w && w.syl && w.syl.length ? w.syl[0] : (w && w.gn) || '';
    var cs = C.chars(C.fold(first)), out = '';
    for (var i = 0; i < cs.length && !vowel(cs[i]); i++) out += cs[i];
    if (!out && cs.length) return (cs[0].normalize ? cs[0].normalize('NFD') : cs[0]).charAt(0).toLowerCase();
    return out;
  };
  /* a word as screens use it, once (a word already made keeps its picture key) */
  function asWord(w) { return w && w.picKey ? w : C.word(w); }
  /* The rhyming pairs of a night: its text's (data.text.rhymes, tonight's words by how they are written: taught), then
     its bank of pairs met before (data.rhymeBank: not taught). heardOnly: only the pairs whose two words can be heard,
     since the rhyme game names them aloud. Each { a, b, taught }, a and b as screens use words. */
  C.rhymePairs = function (s, heardOnly) {
    var n = (s && (s.data || s)) || {}, t = n.text || {}, mine = {}, out = [];
    (n.words || []).forEach(function (w) { var k = C.fold(w.gn); if (!mine[k]) mine[k] = w; });
    (t.rhymes || []).forEach(function (p) {
      var a = mine[C.fold(p[0])], b = mine[C.fold(p[1])];
      if (a && b) out.push({ a: C.word(a), b: C.word(b), taught: true });
    });
    (n.rhymeBank || []).forEach(function (p) { if (p && p[0] && p[1]) out.push({ a: C.word(p[0]), b: C.word(p[1]), taught: false }); });
    return heardOnly ? out.filter(function (p) { return C.voiced(p.a) && C.voiced(p.b); }) : out;
  };
  /* the picture keys a caller has shown already: a list, a Set or an object of keys */
  function keySet(x) {
    var out = {};
    if (!x) return out;
    if (Array.isArray(x) || (typeof x.forEach === 'function' && typeof x.has === 'function')) x.forEach(function (k) { out[k] = 1; });
    else Object.keys(x).forEach(function (k) { if (x[k]) out[k] = 1; });
    return out;
  }
  /* The wrong cards of a rhyme (n of them) beside right, the word that rhymes with cue, in a new order for each seed:
     words of one word (a phrase or a scene is no word to rhyme), with a picture and a clip (each card is named aloud),
     never the cue's or the right word's text or picture, nor a picture in exclude (already shown), nor a word that ends
     in the cue's vowel (a nasal vowel counts as its plain one: no near rhyme), nor one that holds either word or is
     held in it, nor a look-alike of the cue, of the right word or of another card chosen, and never a picture twice.
     First the words met that begin like the right one (its onset: mb- beside mbujape, a- beside aranduka), so that the
     start of a word tells nothing; then tonight's words; then the grade's earlier ones (the bands of C.distractors);
     the nights to come only if still short. s: the night (the session) the rhyme is asked on. before: words of the
     lessons of which one is dealt ahead of all these, set aside or not (the rhyme game's rounds of the poem). */
  C.rhymeFoils = function (cue, right, s, n, seed, exclude, before) {
    if (!s) return [];
    var cw = asWord(cue), rw = asWord(right), ex = keySet(exclude), pics = window.__tpPics;
    var end = C.lastVowel(cw), onset = C.onset(rw), tc = bare(cw.gn), tr = bare(rw.gn);
    var own = keySet((before || []).map(function (w) { return w.picKey || w.pic || w.gn; }));
    var tiers = [[], [], [], [], []], seen = {};
    bandsOf(s.grade, s.unit, s.night).forEach(function (band, bi) {
      band.forEach(function (w) {
        var k = w.pic || w.gn, t = bare(w.gn);
        if (k === cw.picKey || k === rw.picKey || t === tc || t === tr || (ex[k] && !own[k]) || w.scene || !t || t.indexOf(' ') >= 0) return;
        if (!C.voiced(w) || (pics && !pics[k]) || C.lastVowel(w) === end) return;
        if (within(t, tc) || within(tc, t) || within(t, tr) || within(tr, t)) return;
        /* a word met in two units is one candidate, in its first band */
        if (seen[t + '|' + k]) return;
        seen[t + '|' + k] = 1;
        tiers[own[k] ? 0 : bi === 3 ? 4 : C.onset(w) === onset ? 1 : bi === 0 ? 2 : 3].push(w);
      });
    });
    /* one card per picture and per word, the first tier first (a picture two words share goes to the one that begins
       like the right word: «Hay'use» before «y») */
    var out = [], took = {};
    tiers.forEach(function (list, ti) {
      C.shuffle(list, String(seed) + 'r' + ti).forEach(function (w) {
        var k = w.pic || w.gn, t = bare(w.gn);
        if (out.length >= (ti ? n : Math.min(n, 1)) || took['p:' + k] || took['w:' + t]) return;
        if (alike(k, cw.picKey) || alike(k, rw.picKey) || out.some(function (o) { return alike(k, o.pic || o.gn); })) return;
        took['p:' + k] = 1; took['w:' + t] = 1;
        out.push(w);
      });
    });
    return out.map(C.word);
  };
  /* The rounds of the rhyme game (Pick's rhyme mode), C.RHYME_ROUNDS of them, a new deal for each salt and the same
     on every track (it is heard on all of them): first the poem's pairs, then pairs of the bank chosen by the seed;
     with fewer pairs that can be heard than rounds, the pairs come back with their other word as the cue. Round 1 has
     one wrong card beside the right one, the others two. In the poem's rounds one of them is a word of its other pair:
     with words met before alone, tonight's picture would be the answer every time. For the rest, a later round sets
     aside the cue and the right word of every earlier round (a word heard as the cue, or found as its rhyme, does not
     come back as a wrong card), and a picture that two words of the grade name once a round has shown it (so one
     picture never shows under two names in a play: the glass is «y» or «Hay'use», never both); any other wrong card
     may come back, so that words that begin like the right one are still there to deal in the later rounds (an a- word
     beside apyka and aranduka, an mb- one beside mbogueha), and the first letter never finds the answer alone. Each
     round { cue, right, options, taught }: cue, the word heard (and written: every 2.º grado track reads); right, its
     partner; options, the right word and the wrong cards in a new order, each with right true or false; taught, a pair
     of the poem. Only pairs whose words can be heard. */
  C.rhymeRounds = function (s, track, salt) {
    if (!s || !s.data) return [];
    var pairs = C.rhymePairs(s, true);
    if (!pairs.length) return [];
    var seed = s.id + 'rhyme' + (salt || '');
    var r = C.rng(seed + 'c');
    var plan = C.shuffle(pairs.filter(function (p) { return p.taught; }), seed + 't')
      .concat(C.shuffle(pairs.filter(function (p) { return !p.taught; }), seed + 'b'));
    var flips = [], rounds = [], shown = {}, names = {};
    /* the pictures two words of the grade name, as words to deal (one word each): the glass, «y» and «Hay'use» */
    bandsOf(s.grade, s.unit, s.night).forEach(function (band) {
      band.forEach(function (w) { var t = bare(w.gn); if (t && t.indexOf(' ') < 0) { var pk = w.pic || w.gn; (names[pk] = names[pk] || {})[t] = 1; } });
    });
    var twoNames = function (pk) { return Object.keys(names[pk] || {}).length > 1; };
    for (var k = 0; k < C.RHYME_ROUNDS; k++) {
      var again = k >= plan.length;
      var p = again ? plan[(k - plan.length) % plan.length] : plan[k];
      var flip = again ? !flips[k - plan.length] : r() < 0.5;
      flips.push(flip);
      var cue = flip ? p.b : p.a, right = flip ? p.a : p.b;
      var poem = p.taught ? plan.reduce(function (l, q) { return q.taught && q !== p ? l.concat(q.a, q.b) : l; }, []) : [];
      var foils = C.rhymeFoils(cue, right, s, k === 0 ? 1 : 2, seed + 'f' + k, shown, poem);
      var options = C.shuffle([right].concat(foils), seed + 'o' + k).map(function (x) { return Object.assign({}, x, { right: x === right }); });
      rounds.push({ cue: cue, right: right, options: options, taught: p.taught });
      shown[cue.picKey] = 1;
      shown[right.picKey] = 1;
      foils.forEach(function (x) { if (twoNames(x.picKey)) shown[x.picKey] = 1; });
    }
    return rounds;
  };

  /* ---------- the big star of a text unit: a rhyme, and questions about a line ----------
     Both are made like the big star's other questions (a word to find among pictures: gn, es, its picture and its key,
     as C.word gives them; the right card's), with what the board needs to ask them (kind and its own field), and shows:
     every picture the question shows, which the board adds to the pictures already in the attempt, so that none comes
     twice. */
  /* a word of the lessons by how it is written: the grade's own first (its gloss as that grade teaches it), then the
     other grades' in school order */
  function wordOf(gn, g) {
    var t = C.fold(gn || ''), found = null;
    var look = function (code) {
      C.units(code).some(function (u) {
        return (u.nights || []).some(function (nt) {
          return (nt.words || []).some(function (w) { if (C.fold(w.gn) === t) { found = w; return true; } return false; });
        });
      });
    };
    if (g) look(g);
    load();
    for (var i = 0; i < ORDER.length && !found; i++) if (ORDER[i] !== g) look(ORDER[i]);
    return found ? C.word(found) : null;
  }
  /* The rhyme question of a unit's big star: a word of the poem's pairs heard (the cue, written too), and its partner
     to find among two other cards chosen by the rhyme game's rule for wrong cards (C.rhymeFoils). Its four words must
     have clips, on every track (the question is about hearing that two words end the same): null when no pair allows
     it, or every one is in exclude (the pictures already in the attempt), and the night then gives an ordinary word
     question. { ...the right word, kind: 'rhyme', night, rhyme: { cue, right, others }, shows } */
  C.rhymeQuestion = function (g, unitN, oral, seed, exclude) {
    var ex = keySet(exclude);
    var nights = C.sessions(g).filter(function (s) { var t = C.textOf(s); return s.unit === unitN && s.kind === 'night' && s.ready && t && (t.rhymes || []).length; });
    for (var i = 0; i < nights.length; i++) {
      var s = nights[i], ways = [];
      C.rhymePairs(s, true).forEach(function (p) {
        if (!p.taught || ex[p.a.picKey] || ex[p.b.picKey]) return;
        ways.push([p.a, p.b], [p.b, p.a]);
      });
      ways = C.shuffle(ways, String(seed) + 'q' + s.night);
      for (var j = 0; j < ways.length; j++) {
        var cue = ways[j][0], right = ways[j][1];
        var others = C.rhymeFoils(cue, right, s, 2, String(seed) + 'f' + j, ex);
        if (others.length < 2) continue;
        return Object.assign({}, right, { kind: 'rhyme', night: s.night, text: true, rhyme: { cue: cue, right: right, others: others },
          shows: [cue.picKey, right.picKey].concat(others.map(function (o) { return o.picKey; })) });
      }
    }
    return null;
  };
  /* A question about a line of a night (C.asksOf: a text's lines, a thing's use, a recipe's step, a moment of the day,
     a tale's page, what somebody does and why: the line it asks about, the question, gn and es, the word that answers
     it and the words to choose among): the line heard or read, then the question, and the answer's picture among two of
     the others not already in the attempt (exclude), never two that look alike. line: which line it asks about (the ask
     whose line it is; when none is given, a text's first, and of the others one by the seed). By ear (oral) only a line
     that has a clip. night: the night (a session, or its data). null when it cannot be asked: no such ask, a line by
     ear with no clip, the answer's picture already shown, fewer than two others left.
     { ...the right word, kind: 'line', night, text, line: { key, gn, es, ask: { gn, es, key }, right, foils, said }, shows } */
  C.lineQuestion = function (night, line, oral, seed, exclude) {
    var from = asksOf(night);
    if (!from) return null;
    var asks = line != null ? from.asks.filter(function (a) { return a.line === line; }).slice(0, 1)
      : C.shuffle(from.asks, String(seed) + 'k');
    if (from.two && line == null) {
      var why = C.rng(String(seed) + 'two')() < 0.5, like = function (is) { return asks.filter(function (a) { return !!a.why === is; }); };
      asks = like(why).concat(like(!why));
    }
    for (var i = 0; i < asks.length; i++) {
      var q = askOne(night, from, asks[i], oral, seed, exclude);
      if (q) return q;
    }
    return null;
  };
  function askOne(night, from, ask, oral, seed, exclude) {
    var s = night && night.data ? night : null;
    var ln = (from.lines || [])[ask.line];
    if (!ln) return null;
    var key = ln.key || 'w:' + C.fold(ln.gn);
    if (oral && !C.voicedKey(key)) return null;
    var g = s ? s.grade : null, ex = keySet(exclude), pics = window.__tpPics;
    /* an answer is a word of the lessons, by how it is written, or one the question brings with its picture */
    var find = function (x) { return typeof x === 'string' ? wordOf(x, g) : x; };
    var right = find(ask.right);
    if (!right || ex[right.picKey]) return null;
    var foils = [];
    C.shuffle(ask.foils || [], String(seed) + 'l').forEach(function (x) {
      var w = find(x);
      if (!w || foils.length >= 2 || ex[w.picKey] || (pics && !pics[w.picKey]) || alike(w.picKey, right.picKey)) return;
      if (foils.some(function (o) { return alike(o.picKey, w.picKey); })) return;
      foils.push(w);
    });
    if (foils.length < 2) return null;
    var said = ask.said ? { key: 'w:' + C.fold(ask.said.gn), gn: C.norm(ask.said.gn), es: ask.said.es } : null;
    return Object.assign({}, right, { kind: 'line', night: s ? s.night : 0, text: from.text,
      line: { key: key, gn: C.norm(ln.gn), es: ln.es, ask: { gn: C.norm(ask.gn || ''), es: ask.es || '', key: ask.gn && !ask.told ? 'w:' + C.fold(ask.gn) : '' }, does: ask.does || null, right: right, foils: foils, said: said },
      shows: [right.picKey].concat(foils.map(function (o) { return o.picKey; })) });
  }

  /* ---------- the beat: the tongue twister and the song said on a beat ----------
     The voice never sings and never keeps a beat: it says a line at its own pace, and the beat is ticks. One beat per
     stress group, the stressed syllable on the beat and its pickups just before it, so that the beat falls where the
     language puts its stress, never on every syllable (and a greeting is never chanted: the song's calls are said).
     C.TEMPO: the tongue twister's three tempos are the voice's own pace (the length of its clips) times a factor, slow
     to fast: faster than the voice at the end with Guarani at home, as fast as the voice with Guarani as a second
     language; never under 330 ms a beat and 110 ms a pickup; 210 ms a syllable for a line with no clip. The song's beat
     is a steady 600 ms (690 with Guarani as a second language). count: ticks to count in (turnCount: before the child's
     answer in turns); hold: beats a line's last group is held; rest: beats between two lines. */
  C.TEMPO = {
    twister: { L1: [1.5, 1.15, 0.9], BI: [1.5, 1.15, 0.9], L2: [1.8, 1.35, 1.0], floorP: 330, floorS: 110, fallback: 210, count: 3, hold: 1, rest: 1 },
    song: { P: { L1: 600, BI: 600, L2: 690 }, S: { L1: 230, BI: 230, L2: 260 }, count: 4, turnCount: 2, hold: 1, rest: 0 }
  };
  /* the beat of each stress group of the lines (parts: C.textParts of each), counted from the first stressed syllable
     (0): b beats after the group before it; a line's first, after the line before's last stress, its hold and its rest */
  function layout(parts, hold, rest) {
    var K = 0, first = true;
    return parts.map(function (p) {
      return p.groups.map(function (g, gi) {
        if (first) first = false;
        else K += (gi === 0 ? hold + rest : 0) + g.b;
        return K;
      });
    });
  }
  function lastBeat(ks) { var k = 0; ks.forEach(function (line) { if (line.length) k = line[line.length - 1]; }); return k; }
  /* The tempo of a run: { P, S, count, hold, rest }, P the beat and S the longest pickup, in ms. The song's comes from
     C.TEMPO.song (by track). The tongue twister's, at step 0, 1 or 2 (Mbeguekatu, Pya'e, Pya'eve): M, the length of the
     model (the text's clips, said one after the other; 210 ms a syllable for a line with no clip, or with the voice
     off), and B, the beats from the first stress to the last, plus one: P = f × M / B and S = f × M / syllables, f the
     track's factor for the step, each kept over its floor; with M, B and f, so that a test can tell how fast it is. s:
     the night (its text's lines). */
  C.tempo = function (kind, track, s, step) {
    var t = track === 'L1' || track === 'BI' ? track : 'L2';
    if (kind === 'song') {
      var c = C.TEMPO.song;
      return { P: c.P[t], S: c.S[t], count: c.count, hold: c.hold, rest: c.rest };
    }
    var T = C.TEMPO.twister, snd = window.tpSound;
    var lines = C.textLines(s, true), parts = lines.map(C.textParts);
    var syl = parts.reduce(function (n, p) { return n + p.syl.length; }, 0);
    var M = lines.reduce(function (m, l, i) {
      var ms = snd && snd.ms ? snd.ms('w:' + C.fold(l.gn)) : 0;
      return m + (ms > 0 ? ms : T.fallback * parts[i].syl.length);
    }, 0);
    var B = lastBeat(layout(parts, T.hold, T.rest)) + 1;
    var fs = T[t], f = fs[Math.max(0, Math.min(fs.length - 1, step | 0))];
    return { P: syl ? Math.max(T.floorP, (f * M) / B) : T.floorP, S: syl ? Math.max(T.floorS, (f * M) / syl) : T.floorS,
      count: T.count, hold: T.hold, rest: T.rest, M: M, B: B, f: f };
  };
  /* the ticks: a count-in, a stressed beat (a second partial an octave up), and a soft one (a held beat, a rest, or a
     beat inside a group of two): [Hz, ms, gain, Hz, gain] */
  var TICKS = { count: [1047, 60, 0.05, 0, 0], stress: [784, 70, 0.09, 1568, 0.03], soft: [784, 50, 0.04, 0, 0] };
  /* A run of lines on the beat (opts: P, S, count, hold, rest, as C.tempo gives them; the lines, text lines with gn and
     sy), all in ms from the run's start:
     - ticks [{ at, f, dur, gain, f2, g2, kind }]: count ticks first (kind 'count', n: 3, 2, 1… as the microphone
       counts), then one on every beat, accented on a stressed one ('stress'), soft on a held beat ('hold'), a rest
       between lines ('rest') or a beat inside a group of two ('inner'); f2 and g2, a second partial (0: none). No
       syllable has a tick of its own;
     - lights [{ at, end, line, group }]: each stress group lit from its first pickup until the next group starts (the
       last until the run ends), in order, one after the other;
     - onsets [{ at, line, k, stress }]: when each syllable is said: a stressed one on its beat, its pickups just
       before it (s each, the shorter of S and three quarters of the group's beats shared among them, so that none
       starts on a beat), what follows the line's last stress after it;
     - total: the run's length (the last line's held beats included).
     The same lines and tempo always give the same run. */
  C.beats = function (lines, opts) {
    var o = opts || {}, P = +o.P > 0 ? +o.P : 600, Smax = +o.S > 0 ? +o.S : P / 2;
    var count = Math.max(0, o.count | 0), hold = Math.max(0, o.hold | 0), rest = Math.max(0, o.rest | 0);
    var parts = (lines || []).map(C.textParts);
    var ks = layout(parts, hold, rest);
    /* a group's pickups: s each, never starting on a beat (a group of two beats could put one there) */
    var pick = function (g) {
      if (!g.n) return 0;
      var s = Math.min(Smax, (0.75 * P * g.b) / g.n);
      for (var m = 1; m <= g.n; m++) {
        var j = Math.round((m * s) / P);
        if (j >= 1 && Math.abs(m * s - j * P) < 25) s = (j * P - 25) / m;
      }
      return s;
    };
    var ticks = [], lights = [], onsets = [];
    var firstLine = -1, lastLine = -1;
    parts.forEach(function (p, li) { if (p.groups.length) { if (firstLine < 0) firstLine = li; lastLine = li; } });
    if (firstLine < 0) return { ticks: ticks, lights: lights, onsets: onsets, total: 0 };
    var g0 = parts[firstLine].groups[0];
    /* the first stress: after the count-in (a group of two beats starts a beat later), or after its pickups */
    var T1 = Math.max((count + g0.b - 1) * P, g0.n * pick(g0));
    var beat = function (K) { return T1 + K * P; };
    var tick = function (K, kind, extra) {
      var x = TICKS[kind === 'count' || kind === 'stress' ? kind : 'soft'];
      ticks.push(Object.assign({ at: Math.round(beat(K)), f: x[0], dur: x[1], gain: x[2], f2: x[3], g2: x[4], kind: kind }, extra || {}));
    };
    for (var c = 0; c < count; c++) tick(c - count - (g0.b - 1), 'count', { n: count - c });
    var lastK = 0;
    parts.forEach(function (p, li) {
      if (!p.groups.length) return;
      var lineKs = ks[li];
      p.groups.forEach(function (g, gi) {
        var K = lineKs[gi], s = pick(g), at = beat(K);
        for (var inner = 1; inner < g.b; inner++) tick(K - inner, 'inner');
        tick(K, 'stress');
        for (var j = 0; j < g.n; j++) onsets.push({ at: Math.round(at - (g.n - j) * s), line: li, k: g.from + j, stress: false });
        onsets.push({ at: Math.round(at), line: li, k: g.at, stress: true });
        /* what follows a line's last stress shares its held beat; with none held, the first fifth of the next beat,
           before the next line's pickups (three quarters of a beat early at most) */
        var room = hold || li === lastLine ? P : 0.2 * P;
        for (var tl = 1; tl <= g.tail; tl++) onsets.push({ at: Math.round(at + tl * Math.min(Smax, room / (g.tail + 1))), line: li, k: g.at + tl, stress: false });
        lights.push({ at: Math.round(g.n ? at - g.n * s : at), end: 0, line: li, group: gi });
      });
      lastK = lineKs[lineKs.length - 1];
      for (var h = 1; h <= hold; h++) tick(lastK + h, 'hold');
      var more = parts.slice(li + 1).some(function (q) { return q.groups.length; });
      if (more) for (var r = 1; r <= rest; r++) tick(lastK + hold + r, 'rest');
    });
    var total = Math.round(beat(lastK + hold + 1));
    lights.forEach(function (l, i) { l.end = i + 1 < lights.length ? lights[i + 1].at : total; });
    ticks.sort(function (a, b) { return a.at - b.at; });
    return { ticks: ticks, lights: lights, onsets: onsets, total: total };
  };

  /* ---------- the Milky Way path of the grade screen (Main) ----------
     Six places along the band: where the tapir comes from (the last big star, or the moon at the start of a grade),
     the unit's nights, its big star, and the first night after it. The tapir stands on the step being played. */
  C.MAIN_BAND = [
    [[-50, 690], [-28.7, 670.3], [32.7, 601.2], [78, 572]],
    [[78, 572], [123.3, 542.8], [185, 539.5], [222, 515]],
    [[222, 515], [259, 490.5], [309, 452.2], [300, 425]],
    [[300, 425], [291, 397.8], [194.7, 378.2], [168, 352]],
    [[168, 352], [141.3, 325.8], [122.2, 293.3], [140, 268]],
    [[140, 268], [157.8, 242.7], [226.7, 226.3], [275, 200]],
    [[275, 200], [323.3, 173.7], [404.2, 125], [430, 110]]
  ];
  /* the six places, as fractions of the band's length: (78,572) (222,515) (300,425) (168,352) (140,268) (275,200),
     clear of the header above and of tonight's card below */
  C.MAIN_STOPS = [0.1685, 0.3185, 0.439, 0.587, 0.68, 0.827];
  /* the unit the path shows instead of tonight's: one reopened to play its nights again (state.view: a lit unit of the
     grade on screen, other than tonight's unless it is of another grade than the one in play, viewFrom), or one a
     grown-up opened (state.opened, from «Para grandes»: any unit with its nights written, lit or not); 0 when the path
     shows tonight's unit. A walk goes back to tonight's path, except inside a unit a grown-up opened, which stays */
  C.viewOf = function (state, g) {
    var n = state && state.view;
    if (!n || (state.walk && !state.opened)) return 0;
    var list = C.sessions(g), check = list.filter(function (s) { return s.unit === n && s.kind === 'check'; })[0];
    return check && (C.complete(state, check) || (state.opened && check.ready)) ? n : 0;
  };
  /* the first step not done yet of the unit a grown-up opened; null when none is open, or all of it is done */
  C.openedStep = function (state, g) {
    var n = state && state.opened ? C.viewOf(state, g) : 0;
    return (n && C.sessions(g).filter(function (s) { return s.unit === n && !C.complete(state, s); })[0]) || null;
  };
  /* the step the path offers to play: in a unit a grown-up opened its first one not done, else the grade's next */
  C.tonight = function (state, g) { return C.openedStep(state, g) || C.next(state, g); };
  C.path = function (state, g) {
    var list = C.sessions(g);
    var cur = C.tonight(state, g);
    var curIx = cur ? list.indexOf(list.filter(function (s) { return s.id === cur.id; })[0]) : -1;
    /* the unit on screen: the one of the step being played, else (all done) the last one; a unit reopened to play
       again, or opened by a grown-up; or, while the tapir walks, the unit he walks to */
    var open = list.filter(function (s) { return !C.complete(state, s); })[0] || null;
    var unitN = cur ? cur.unit : open ? open.unit : (list.length ? list[list.length - 1].unit : 1);
    var seen = C.viewOf(state, g);
    if (seen) unitN = seen;
    if (state.walk && state.walk.to) { var w = C.session(state.walk.to); if (w && C.gradeOf(w.id) === g) unitN = w.unit; }
    var mine = list.filter(function (s) { return s.unit === unitN; });
    var before = list.filter(function (s) { return s.unit === unitN - 1 && s.kind === 'check'; })[0] || null;
    var after = list.filter(function (s) { return s.unit === unitN + 1; })[0] || null;
    var stops = [before ? { s: before, role: 'from' } : { s: null, role: 'start' }];
    mine.forEach(function (s) { stops.push({ s: s, role: s.kind }); });
    stops.push(after ? { s: after, role: 'ahead' } : { s: null, role: 'gate' });
    /* opened: the unit is one a grown-up opened and not all done: each of its steps can be played, in any order */
    return { unit: C.unit(g, unitN), stops: stops.slice(0, 6), cur: cur, curIx: curIx, view: seen, opened: !!C.openedStep(state, g) };
  };

  /* ---------- the sky figure of a grade ----------
     Drawn in a 100 box: the lit stars (one per unit finished), the stars still dark, the lines between lit stars,
     the other lines, and the figure's drawing, which shows in full once every star is lit. */
  C.sky = function (key) { return (window.__tpSky || {})[key] || null; };
  C.figure = function (key, lit) {
    var f = C.sky(key);
    var out = { on: NONE, off: NONE, lines: NONE, linesOn: NONE, outline: NONE, all: false, count: 0, gn: '', es: '', outlineO: 0.3, fillO: 0 };
    if (!f) return out;
    var on = '', off = '', lines = '', linesOn = '';
    f.stars.forEach(function (p, i) { var d = C.starD(p[0], p[1], i < lit ? 7.5 : 5.5, 0.5); if (i < lit) on += d; else off += d; });
    f.lines.forEach(function (l) {
      var a = f.stars[l[0]], b = f.stars[l[1]];
      var seg = 'M' + a[0] + ' ' + a[1] + 'L' + b[0] + ' ' + b[1];
      if (l[0] < lit && l[1] < lit) linesOn += seg; else lines += seg;
    });
    var all = lit >= f.stars.length;
    return { on: on || NONE, off: off || NONE, lines: lines || NONE, linesOn: linesOn || NONE, outline: f.figure, all: all, count: f.stars.length,
      gn: f.gn, es: f.es, outlineO: all ? 1 : 0.35, fillO: all ? 0.18 : 0, when: f.when, who: f.who, note: f.note };
  };
  /* a state with everything before the n-th step of a grade done: what each artboard shows on its own */
  C.sample = function (g, track, upto, extra) {
    var st = { screen: 'Main', started: true, grade: g, track: track || 'L2', done: {}, checks: {}, cur: null, game: null, walk: null };
    C.sessions(g).slice(0, upto).forEach(function (s) {
      if (s.kind === 'check') st.checks[s.id] = { score: 5, of: 5, stars: 3 };
      else { var had = { ok: 1 }; C.gamesFor(s, st.track).forEach(function (k) { had[k] = 1; }); st.done[s.id] = had; }
    });
    return Object.assign(st, extra || {});
  };
  /* The step a test or a screenshot asks a board to show (window.__tpSample = { id, game, track, voice }: a written
     step, the game opened there, the language of home, and voice false for the voice turned off), as C.view gives it,
     with every step before it done (C.sample): each board shows it before its own sample, so that the tools can open
     any game in any mode (the rhyme game, the tongue twister) on both runtimes. null when none is asked for, or the
     step is not one of the app's, or the game is not one the night plays on that track (C.gamesFor: a game is opened
     on a night only; recall, the words from before, on a night that has some), so that a board never shows another
     mode in its place unnoticed. */
  var sampled = { key: '', view: null };
  C.sampleOf = function () {
    var want = window.__tpSample;
    if (!plain(want) || typeof want.id !== 'string') return null;
    var key = JSON.stringify(want);
    if (sampled.key === key) return sampled.view;
    var s = C.session(want.id);
    var track = want.track === 'L1' || want.track === 'BI' ? want.track : 'L2';
    if (!s || s.id !== want.id || !s.ready) return null;
    var recall = want.game === 'recall';
    if (want.game && !recall && (s.kind !== 'night' || !has(GAMES, want.game) || C.gamesFor(s, track).indexOf(want.game) < 0)) return null;
    var list = C.sessions(s.grade), at = 0;
    while (at < list.length && list[at].id !== s.id) at++;
    var st = C.sample(s.grade, track, at);
    if (recall && !recallWords(st, s).length) return null;
    st.cur = s.id;
    st.home = s.grade;
    st.game = s.kind === 'night' ? want.game || null : null;
    st.screen = s.kind === 'check' ? 'Check' : recall ? C.RECALL.screen : st.game ? GAMES[st.game].screen : 'Tonight';
    if (want.voice === false) st.voice = false;
    sampled = { key: key, view: C.view(st) };
    return sampled.view;
  };

  /* the written grade nearest below a grade, else the first written one */
  C.nearestReady = function (g) {
    var list = C.grades();
    var i = ORDER.indexOf(g);
    for (var k = i - 1; k >= 0; k--) if (list[k].ready) return list[k];
    for (var j = 0; j < list.length; j++) if (list[j].ready && list[j].code !== g) return list[j];
    return null;
  };
  /* The grade to play in while a grade's nights are being written (its path offers «Mientras tanto»): the child's
     own grade (state.home) when it still has nights to play, else the nearest written grade below it that has
     (closest to the child's age: a 2.º grado child goes to 1.º grado before Preescolar), else the lowest written grade
     that has; never one with nothing left to play, so that the path's big button cannot send a child round in a
     circle. null when every written night is played. */
  C.meanwhile = function (state, g) {
    load();
    var list = C.grades();
    var left = function (x) { return x.code !== g && x.ready && !!C.next(state, x.code); };
    var at = ORDER.indexOf(state && state.home), home = at >= 0 ? list[at] : null;
    if (home && left(home)) return home;
    for (var k = at - 1; k >= 0; k--) if (left(list[k])) return list[k];
    for (var i = 0; i < list.length; i++) if (left(list[i])) return list[i];
    return null;
  };
  /* A grade above the one in play whose nights are news: the child's own, or the next one past those that shine (they
     played it through, and have been going over a lower one since); of a child whose own grade is not written yet, the
     nearest one below it. Only for a child who went to the grade in play while nothing was left to play up there
     (state.sent; a record that does not say is taken to be of such a one): to the others those nights are no news. null
     when there is none */
  C.ahead = function (state, g) {
    var list = C.grades(), here = ORDER.indexOf(g), at = ORDER.indexOf(state && state.home), k = at;
    if (at < 0 || !(state.sent === undefined || state.sent === g)) return null;
    var left = function (x) { return !!x && x.ready && !!C.next(state, x.code); };
    while (k < list.length && !left(list[k]) && C.progress(state, list[k].code).shines) k++;
    if (!left(list[k]) && !list[at].ready) for (k = at - 1; k > here && !left(list[k]); k--);
    return k > here && left(list[k]) ? list[k] : null;
  };
  /* the units of a grade that are written (their nights can be played) and those still being written, by number */
  C.writtenUnits = function (g) {
    var now = [], soon = [];
    C.units(g).forEach(function (u) {
      ((u.nights || []).some(function (n) { return n.words && n.words.length; }) ? now : soon).push(u.n);
    });
    return { now: now, soon: soon };
  };
  /* unit numbers as said: «la unidad 4», «las unidades 1 a 3», «las unidades 1, 2 y 5» */
  function unitsSaid(ns) {
    if (ns.length === 1) return 'la unidad ' + ns[0];
    var run = ns.every(function (n, i) { return !i || n === ns[i - 1] + 1; });
    if (run && ns.length > 2) return 'las unidades ' + ns[0] + ' a ' + ns[ns.length - 1];
    return 'las unidades ' + ns.slice(0, -1).join(', ') + ' y ' + ns[ns.length - 1];
  }
  /* what the grown-ups read of how much of a grade can be played, from its units' nights (so it changes by itself as
     units are written): '' when all of it can */
  C.writtenLine = function (g) {
    var w = C.writtenUnits(g);
    if (!w.soon.length) return '';
    if (!w.now.length) return 'Este grado todavía se está escribiendo: esto es lo que va a tener.';
    return 'Ya se ' + (w.now.length > 1 ? 'juegan ' : 'juega ') + unitsSaid(w.now) + '; ' + unitsSaid(w.soon) +
      (w.soon.length > 1 ? ' se están escribiendo.' : ' se está escribiendo.');
  };
  /* what the app does in a grade («En la app»): the grade's can text, or, for a grade written in part, what its
     written units do and «Pronto:» what the others will (meta.canBy: [units, what it does, what is coming], so that a
     unit moves from one to the other by itself when its nights are written) */
  C.canOf = function (g) {
    var m = C.meta(g), by = m.canBy;
    if (!by || !by.length) return m.can || '';
    var ready = C.writtenUnits(g).now;
    var now = [], soon = [];
    by.forEach(function (x) { (x[0].every(function (n) { return ready.indexOf(n) >= 0; }) ? now : soon).push(x); });
    var list = function (xs, k) {
      var t = xs.map(function (x) { return x[k]; });
      return t.length > 1 ? t.slice(0, -1).join(', ') + ', y ' + t[t.length - 1] : t[0];
    };
    var head = now.length ? list(now, 1) : '';
    var out = head ? head.charAt(0).toUpperCase() + head.slice(1) + '.' : '';
    if (soon.length) out += (out ? ' ' : '') + 'Pronto: ' + list(soon, 2) + '.';
    return out;
  };

  /* ---------- who plays ----------
     Sisters, brothers and cousins share a phone, and each can have a path of their own (Players, the board that asks
     who plays; how each is kept: C.store, below). A child is an animal picked for them: no name, nothing to type or to
     read. Here: the two lines the board asks with (the first of them is said, C.VOICE), how many children a phone can
     have, and the animals: pictures the app has had from its first version on (a phone's copy of an older pictures'
     file has them too), told apart at a glance, small as they are on the path (none is in C.LOOKALIKE), each with its
     name in Spanish for who does not see it. */
  C.PLAYERS = { gn: 'Mávapa oñembosaráita?', es: '¿Quién va a jugar?', most: 6,
    pics: [['jagua', 'el perro'], ['mbarakaja', 'el gato'], ['guyra', 'el pájaro'], ['kururu', 'el sapo'], ['panambi', 'la mariposa'],
      ['pira', 'el pez'], ['vaka', 'la vaca'], ["ka'i", 'el mono'], ['ryguasu', 'la gallina']] };

  /* ---------- state ---------- */
  C.now = function () { return window.__tpNow || Date.now(); };
  /* home: the child's own grade (chosen while starting, and moved on when a grade that shines is left for a later one);
     view: a unit the path shows instead of tonight's, lit, to play again, or (opened: true) opened by a grown-up from
     «Para grandes», lit or not (C.viewOf); viewFrom: when that unit is of another grade than the one in play
     (reopened from the sky), the grade in play, which the path comes back to (grade is then the unit's, for the
     screens; the record keeps the grade in play); held: the unit a grown-up opened, by the name its big star is kept
     under, until it is put away or all done (heldOf): the path opens on it the next time too; sent: in a grade below
     the child's own, that grade when the app sent them there, or they went while nothing was left to play above it
     (act.grade; the path tells them of new nights up there: C.ahead), false when they went there from nights left to
     play; from: the screen that opened
     this one, when its back button goes there instead (the grade or the home language changed from the grown-ups'
     screen, the home language asked for a later grade, the first steps of a child added to the phone); wants: a grade
     picked by a child with no language of home yet (one who started in Preescolar), which waits for it, and is put in
     play once it is chosen (own: from the grown-ups' screen, as the child's own grade); words: the unit whose words a
     grown-up opened (act.words); sheet: the grade whose sheet of units the sky opens on (act.go); warmed: the night
     whose words from before have been opened (C.RECALL); who: the child of this phone whose state this is (0: nobody's
     yet); adding: a child being added, on the board that asks who plays (first: the animal picked for the child who was
     alone until now; of: nobody new, another animal for the child who has this one; cannot: it could not be kept);
     spot: where the grown-ups' screen was when a button of its own led to another one, for the way back ({ at: which
     button, top: how far down }: the board's own, see moveTo), or the part a sign of the path opens it at ({ at }:
     act.go) */
  C.fresh = function () {
    return { screen: 'Welcome', started: false, grade: null, track: null, home: null, done: {}, checks: {}, missed: {}, asked: {}, cur: null, game: null, warmed: null, walk: null, earned: null, view: null, viewFrom: null, opened: null, held: null, sent: null, from: null, sheet: null, wants: null, words: null, who: who, adding: null, spot: null };
  };
  /* Where each screen's own back button goes; the phone's Back does the same on the site. The path (Main), the first
     screen and the board that asks who plays (Players) have none: there Back leaves. */
  C.UP = { Grade: 'Welcome', Home: 'Grade', Ready: 'Home', Tonight: 'Main', Sky: 'Main', Grownups: 'Main', Words: 'Grownups',
    Check: 'Main', Shine: 'Main', Meet: 'Tonight', Pick: 'Tonight', Pairs: 'Tonight', Build: 'Tonight', Say: 'Tonight',
    Letters: 'Tonight', Story: 'Tonight', Order: 'Tonight', YesNo: 'Tonight', Catch: 'Tonight', House: 'Tonight', Jars: 'Tonight',
    Day: 'Tonight', Stars: 'Tonight', Why: 'Tonight', Who: 'Tonight', Riddle: 'Tonight', Mine: 'Tonight', Verse: 'Tonight',
    Map: 'Tonight', Make: 'Tonight' };
  /* Does the path show a unit reopened to play again (or one a grown-up opened, once all of it is done)? Back puts it
     down. A unit a grown-up opened that is not all done is the path itself, today and the next time the app opens: Back
     leaves there, as on any path, and only its card's «Volver al camino» puts it away (a child who leaves the app with
     the phone's Back would undo it every night) */
  function viewing(st) {
    load();
    var g = (st && st.grade) || ORDER[0];
    return !!(st && st.view && C.viewOf(st, g) && !C.openedStep(st, g));
  }
  /* the unit a grown-up opened (state.held), while something of it is left to play: its big star's step; else null */
  function heldOf(st) {
    var s = st && st.held ? C.keptStep(st.held, 'check') : null;
    return s && C.sessions(s.grade).some(function (x) { return x.unit === s.unit && !C.complete(st, x); }) ? s : null;
  }
  /* the path as it opens: on the unit a grown-up opened, in its grade, else on tonight's, in the grade in play */
  function onPath(st) {
    var at = st.viewFrom || st.grade || null, s = heldOf(st);
    return { grade: s ? s.grade : at, view: s ? s.unit : null, viewFrom: s && s.grade !== at ? at : null, opened: s ? true : null };
  }
  /* The step back from a state: the screen it leads to, with what it was opened from (C.fresh: from, adding); null
     where Back leaves. As C.UP, except: the grade and the home language opened from the grown-ups' screen go back
     there; the home language asked for a later grade (wants) goes back to where that grade was picked; the figure of a
     grade goes back to the grades when the home language was not asked before it (Preescolar; a child added to a phone
     that has one); the first steps of a child added to the phone go back to the board that asks who plays; there, a
     child being added goes back one animal, then to the grown-ups' screen, as another animal for a child does; the words
     of a grade played through (C.repaso) go back to the path; on the path, a unit reopened goes back to tonight's, in
     the grade in play */
  function before(st) {
    var to = function (screen, from, adding) { return { screen: screen, from: from || null, adding: adding || null }; };
    if (!st) return null;
    if (st.screen === 'Main') return viewing(st) ? to('Main') : null;
    if (st.screen === 'Players') return !st.adding ? null : st.adding.first ? to('Players', null, {}) : to('Grownups');
    if (st.from === 'Grownups' && (st.screen === 'Home' || st.screen === 'Grade')) return to('Grownups');
    if (st.screen === 'Home' && (st.from === 'Sky' || st.from === 'Main')) return to(st.from);
    if (st.from === 'Players' && st.screen === 'Grade') return to('Players');
    if (st.from === 'Players' && (st.screen === 'Home' || st.screen === 'Ready')) return to('Grade', 'Players');
    if (st.from === 'Home' && st.screen === 'Ready') return to('Home', 'Players');
    if (st.screen === 'Ready' && st.grade && !asksHome(st.grade)) return to('Grade');
    if (st.game === 'recall' && st.cur && C.complete(st, C.session(st.cur))) return to('Main');
    return C.UP[st.screen] ? to(C.UP[st.screen]) : null;
  }
  C.up = function (st) { return (before(st) || { screen: null }).screen; };
  /* how many steps back a state has before the path or the first screen (each is a history entry on the site); the
     big star has one more, so that Back on its end lights it and stops on Shine, as its close button does */
  C.depth = function (st) {
    var n = 0, s = st;
    for (var k = 0; k < 9; k++) {
      var to = s.screen === 'Main' ? null : before(s);
      if (!to) break;
      n++;
      s = to;
    }
    if (s.screen === 'Main' && viewing(st)) n++;
    return st.screen === 'Check' ? n + 1 : n;
  };
  /* The child's progress kept on this device, when the page asks for it (the site sets window.__tpSite.key; the canvas
     does not): the grade, the child's own grade, the language of home, the nights and big stars done, the words to go
     over and how often each word asked came back, the voice switch, the unit a grown-up opened. Never the screen in
     play: a child who comes back starts on the path. Nothing leaves the device.
     - Each step is kept under its grade and its name (its unit's name, and the night's), never its number, so a unit
       put in between, taken out or replaced later does not move the stars onto other lessons. A unit or a night
       renamed, or moved to another grade, is written in window.__tpRenamed (tp-grades.js), old name → new;
       tests/test-names.js fails when a name the site has used disappears without that.
     - A step this copy of the app does not have stays in the record as it is, for a copy that has it (an older or a
       newer version of the app open at the same time, in another tab or on the home screen).
     - Progress is only ever added: what another copy kept in the meantime is kept too. The grade, the child's own
       grade, the language of home, the voice, the unit opened, the grade a child was sent to and the two lists of words
       (a word leaves the first once it is got right) are written by the copy that last changed them, so a copy left
       open does not put its own back.
     - «Abrir sin lo jugado» (the page offers it when the path keeps breaking on what was kept) sets the record aside,
       and every copy open at the time starts over with it. The record comes back the first time the app opens after it
       has changed (a new version, which may mend what broke); with the same app it stays aside. Where it cannot be set
       aside, nothing of it is touched: this page alone goes on without it (C.forget).
     - A browser can refuse to keep anything (site data blocked, a full phone, a web view without storage): the page
       finds out once, by writing a test entry and taking it away, and again whenever a write of the record fails.
     Several children on one phone (C.PLAYERS) have a record each, and all of the above holds for each by itself:
     - The first child's is under the page's key, where the only child's always was, so that an older copy of the app
       reads and writes it; the others' are under that key with «-2», «-3»… Who they are is a list of its own (that key
       with «-players»: its version, and each child's number and picture), which is there only while they are two or
       more. With one child nothing else is written, and the record is, letter for letter, what it was before.
     - The first of the list is always number 1: when that child is taken away, the next one comes to its place, with a
       new count of wipes, and the one they had (was): a copy open on them, told or not, goes on with them there.
     - The language of home and the voice switch are the phone's: a new child gets the last ones chosen, in whichever
       copy, as does one whose record tells of none, and the board that asks who plays; a change of either is written in
       every child's record.
     - A copy left open on a child who was taken away, or started over, in another copy writes nothing back, nor wipes
       or sets aside what is there now: it asks who plays (by the list, and by the count of wipes in the record, which
       no two children have the same, whatever the phone's clock says: newCount, renewed).
     - A list a newer version wrote is left alone: the first child plays, as in a copy from before the list.
     - Storage that cannot be read for a moment is not «one child»: this copy stays with the child it has. Where that
       is so as the app opens, it plays on with nobody's record until it can be read (unread); then who plays is asked,
       and what was played goes along to the one who does (or to the only child). */
  var KEEP = 2, LIST = 1, kept = '', base = null, wipes = 0;
  var FRESH = { grade: null, track: null, voice: true, home: null, held: null, sent: null };
  /* who: the child this copy plays, by its number (0: nobody yet); face: its picture ('' for the only one); drawn: this
     page has opened the app before; owed: a language of home, or a voice switch, chosen here (to) that could not be
     written in every child's record (a full phone), for whoever plays next; from: what was kept then */
  var who = 1, face = '', drawn = false, owed = {};
  /* moved: the number the child who plays had until they came to the first place (follow), which the App's state may
     still have; unread: the phone's storage could not be read as the app opened, nor since (found); loose: the steps
     played until it could, for whoever plays next */
  var moved = null, unread = false, loose = null;
  function siteKey() { var site = window.__tpSite; return site && typeof site.key === 'string' && site.key ? site.key : ''; }
  function keyOf(n) { var key = siteKey(); return key && n > 1 ? key + '-' + n : key; }
  function listKey() { return siteKey() + '-players'; }
  /* can this browser keep the record? null until the first time it is asked (a test entry written and taken away);
     false too once a write of the record failed, true again once one works (asked again, when nothing it did not keep
     is left to write) */
  var writes = null;
  function writable() {
    var key = siteKey();
    if (!key) return false;
    if (writes === null) {
      try {
        var ls = window.localStorage;
        ls.setItem(key + '-probe', '1');
        ls.removeItem(key + '-probe');
        writes = true;
      } catch (e) { writes = false; }
    }
    return writes;
  }
  /* does this page keep the progress? (the grown-ups' screen says where and how). Not over a record that a newer
     version of the app wrote (newer: this copy came from the phone's own keeping, say), which is left as it is */
  C.keeps = function () { return writable() && !C.newerKept(); };
  var lastRead = null, lastNewer = false; // (asked at every drawing: the text is read again only once it changes)
  C.newerKept = function () {
    try {
      if (!writable()) return false;
      var text = get(keyOf(who));
      if (text !== lastRead) { lastRead = text; lastNewer = recordOf(text) === 'newer'; }
      return lastNewer;
    } catch (e) { return false; }
  };
  /* does the page want to keep the progress, but this browser cannot? (the grown-ups' screen then says so, and what to
     do about it) */
  C.cannotKeep = function () { return !!siteKey() && !writable(); };
  function plain(x) { return !!x && typeof x === 'object' && !Array.isArray(x); }
  function has(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
  function get(k) { return window.localStorage.getItem(k); }
  /* what a step is, in words that stay when the steps are numbered again */
  function what(s) {
    if (!s) return '';
    var u = C.unit(s.grade, s.unit);
    var un = u && u.gn ? u.gn : '';
    if (!un) return '';
    return s.kind === 'check' ? un : s.gn ? un + ' / ' + s.gn : '';
  }
  /* the name a step is kept under: 'g1:Maitei' (a unit's big star), 'g1:Maitei / Che réra' (a night) */
  C.keptName = function (s) { var w = what(s); return w ? s.grade + ':' + w : ''; };
  /* one step of the renames: the new name, null for a step taken out on purpose, undefined when there is no entry (a
     unit's entry renames its nights too) */
  function renameOf(k) {
    var renamed = plain(window.__tpRenamed) ? window.__tpRenamed : {};
    if (has(renamed, k)) return typeof renamed[k] === 'string' ? renamed[k] : null;
    var cut = k.indexOf(' / ');
    if (cut > 0 && has(renamed, k.slice(0, cut))) {
      var to = renamed[k.slice(0, cut)];
      return typeof to === 'string' ? to + k.slice(cut) : null;
    }
    return undefined;
  }
  /* the step of this copy's lessons a kept name stands for, through the renames: null when it was taken out on
     purpose, undefined when this copy does not have it */
  C.keptStep = function (name, kind) {
    var k = String(name || '');
    for (var n = 0; n < 9; n++) {
      var to = renameOf(k);
      if (to === undefined) break;
      if (to === null) return null;
      k = to;
    }
    load();
    var at = k.indexOf(':'), g = k.slice(0, at);
    if (at < 1 || ORDER.indexOf(g) < 0) return undefined;
    var list = C.sessions(g);
    for (var i = 0; i < list.length; i++) if (list[i].kind === kind && C.keptName(list[i]) === k) return list[i];
    return undefined;
  };
  function better(a, b) { return !a ? b : !b ? a : b.stars > a.stars || (b.stars === a.stars && b.score > a.score) ? b : a; }
  function games(a, b) { return Object.assign({}, a || {}, b || {}); }
  /* a night's games as kept (a game this copy does not know is kept too, for the copy that does) */
  function flagsOf(x) {
    var out = {}, any = false;
    if (plain(x)) Object.keys(x).forEach(function (k) { if (x[k] && k !== '__proto__' && k.length <= 40) { out[k] = 1; any = true; } });
    return any ? out : null;
  }
  function resultOf(c) {
    if (!plain(c)) return null;
    var n = function (x) { return typeof x === 'number' && isFinite(x) && x >= 0 ? x : 0; };
    return { score: n(c.score), of: n(c.of), stars: Math.min(3, Math.max(1, Math.round(n(c.stars)) || 1)) };
  }
  function put(map, g, name, val, join) {
    if (!val || !name || name === '__proto__' || name.length > 200) return;
    var m = has(map, g) ? map[g] : (map[g] = {});
    m[name] = join(has(m, name) ? m[name] : null, val);
  }
  /* the words to go over, as kept: folded words by grade (C.tried) */
  function missedIn(x) {
    var out = {};
    if (plain(x)) Object.keys(x).forEach(function (g) {
      if (!/^[a-z0-9]{1,12}$/.test(g) || !Array.isArray(x[g])) return;
      var list = x[g].filter(function (w, i) { return typeof w === 'string' && !!w && w.length <= 80 && x[g].indexOf(w) === i; }).slice(-C.MISSED);
      if (list.length) out[g] = list;
    });
    return out;
  }
  /* the words asked, as kept: by grade, each folded word and how many times it has come back, in the order they were
     last asked (C.asked) */
  function askedIn(x) {
    var out = {};
    if (plain(x)) Object.keys(x).forEach(function (g) {
      if (!/^[a-z0-9]{1,12}$/.test(g) || !plain(x[g])) return;
      var m = {};
      Object.keys(x[g]).slice(-C.ASKED).forEach(function (w) {
        var n = x[g][w];
        if (w && w !== '__proto__' && w.length <= 80 && typeof n === 'number' && isFinite(n) && n >= 0) m[w] = Math.min(99, Math.floor(n));
      });
      if (Object.keys(m).length) out[g] = m;
    });
    return out;
  }
  /* what is kept by grade beside the steps, each whole in one copy's writing: the order in it means something */
  var WORDS = ['missed', 'asked'];
  /* a kept record, as this version writes it: { v, started, grade, home, sent, held, track, voice, wipes, missed:
     { grade: [word] }, asked: { grade: { word: times it came back } }, done: { grade: { name: games } }, checks:
     { grade: { name: result } } } (home, the child's own grade, sent, whether they were sent to a lower one, held, the
     unit a grown-up opened, missed, the words to go over, and asked, the words in the order they were last asked, came
     later: a record without them is read as before, and a copy that does not know them leaves them out; sent and held
     are there only while they say something, and was, the count of wipes from before, for a child who has come to the
     first place). The first version (steps by number, their names beside them) is read too.
     null when nothing usable is there; 'newer' for a record a newer version of the app wrote, left as it is */
  function recordOf(text) {
    var o;
    try { o = JSON.parse(text || 'null'); } catch (e) { return null; }
    if (!plain(o)) return null;
    if (typeof o.v === 'number' && o.v > KEEP) return 'newer';
    if (o.v !== 1 && o.v !== KEEP) return null;
    load();
    var r = { v: KEEP, done: {}, checks: {} };
    if (o.started === true) r.started = true;
    if (typeof o.grade === 'string' && ORDER.indexOf(o.grade) >= 0) r.grade = o.grade;
    if (typeof o.home === 'string' && ORDER.indexOf(o.home) >= 0) r.home = o.home;
    if (o.sent === false || (typeof o.sent === 'string' && ORDER.indexOf(o.sent) >= 0)) r.sent = o.sent;
    if (typeof o.held === 'string' && o.held && o.held.length <= 200) r.held = o.held;
    if (o.track === 'L1' || o.track === 'L2' || o.track === 'BI') r.track = o.track;
    if (o.voice === false) r.voice = false;
    ['wipes', 'was'].forEach(function (f) { if (typeof o[f] === 'number' && isFinite(o[f]) && o[f] >= 1) r[f] = Math.floor(o[f]); });
    r.missed = missedIn(o.missed);
    r.asked = askedIn(o.asked);
    [['done', 'night', flagsOf, games], ['checks', 'check', resultOf, better]].forEach(function (p) {
      var src = o[p[0]];
      if (!plain(src)) return;
      if (o.v === 1) {
        var names = plain(o.what) ? o.what : {};
        Object.keys(src).forEach(function (id) {
          var s = C.session(id);
          var name = has(names, id) && typeof names[id] === 'string' && names[id] ? names[id] : s && s.kind === p[1] ? what(s) : '';
          put(r[p[0]], C.gradeOf(id), name, p[2](src[id]), p[3]);
        });
      } else {
        Object.keys(src).forEach(function (g) {
          if (!/^[a-z0-9]{1,12}$/.test(g) || !plain(src[g])) return;
          Object.keys(src[g]).forEach(function (name) { put(r[p[0]], g, name, p[2](src[g][name]), p[3]); });
        });
      }
    });
    return r;
  }
  /* a record as text, always in the same order (the same record is the same text) */
  function textOf(r) {
    var o = { v: KEEP };
    if (r.started) o.started = true;
    if (r.grade) o.grade = r.grade;
    if (r.home) o.home = r.home;
    if (r.sent || r.sent === false) o.sent = r.sent;
    if (r.held) o.held = r.held;
    if (r.track) o.track = r.track;
    if (r.voice === false) o.voice = false;
    if (r.wipes) o.wipes = r.wipes;
    if (r.was) o.was = r.was;
    if (r.made) o.made = r.made;
    WORDS.forEach(function (f) {
      var gs = Object.keys(r[f] || {}).sort();
      if (gs.length) { o[f] = {}; gs.forEach(function (g) { o[f][g] = r[f][g]; }); }
    });
    ['done', 'checks'].forEach(function (k) {
      var by = {};
      Object.keys(r[k] || {}).sort().forEach(function (g) {
        var names = Object.keys(r[k][g]).sort(), m = {};
        names.forEach(function (n) { m[n] = r[k][g][n]; });
        if (names.length) by[g] = m;
      });
      o[k] = by;
    });
    return JSON.stringify(o);
  }
  /* the steps of one record added to another; the grade (with the unit a grown-up opened, and whether the child was
     sent there), the child's own grade, the language of home, the voice, the words to go over and the order they were
     asked in stay the first one's unless it has none */
  function merge(into, from) {
    ['done', 'checks'].forEach(function (k) {
      Object.keys(from[k]).forEach(function (g) {
        Object.keys(from[k][g]).forEach(function (n) { put(into[k], g, n, from[k][g][n], k === 'done' ? games : better); });
      });
    });
    if (from.started) into.started = true;
    if (!into.grade && from.grade) { into.grade = from.grade; into.sent = from.sent; into.held = from.held; }
    if (!into.home && from.home) into.home = from.home;
    if (!into.track && from.track) into.track = from.track;
    WORDS.forEach(function (f) { if (!Object.keys(into[f] || {}).length) into[f] = from[f] || {}; });
    if ((from.wipes || 0) > (into.wipes || 0)) into.wipes = from.wipes;
    return into;
  }
  /* a renamed step's old name gives way to its new one, and a step taken out on purpose goes (by this copy's renames:
     a copy that does not know them leaves the names as they are) */
  function tidy(r) {
    [['done', 'night', games], ['checks', 'check', better]].forEach(function (p) {
      var map = r[p[0]];
      Object.keys(map).forEach(function (g) {
        Object.keys(map[g]).forEach(function (n) {
          var s = C.keptStep(g + ':' + n, p[1]);
          if (s === undefined || (s && C.keptName(s) === g + ':' + n)) return;
          var val = map[g][n];
          delete map[g][n];
          if (s) put(map, s.grade, what(s), val, p[2]);
        });
        if (map[g] && !Object.keys(map[g]).length) delete map[g];
      });
    });
    /* (the unit a grown-up opened, by its big star's name, is renamed as its steps are) */
    var s = r.held ? C.keptStep(r.held, 'check') : undefined;
    if (s !== undefined) r.held = s ? C.keptName(s) : null;
  }
  /* what a record means for this copy: the steps it has, by number (the others stay out of play), each night with its
     games played and how it was played (ear, eye) */
  function read(key) { return readOf(get(key)); }
  function readOf(text) {
    var r = recordOf(text);
    if (!r || r === 'newer') return null;
    var out = { started: !!r.started, grade: r.grade || null, home: r.home || null, track: r.track || null, done: {}, checks: {},
      voice: r.voice !== false, wipes: r.wipes || 0, was: r.was || 0, missed: r.missed || {}, asked: r.asked || {}, sent: r.sent === undefined ? null : r.sent, held: null };
    /* (the unit a grown-up opened, when this copy has it and can play it: beside an older pictures' file it may not,
       and leaves it in the record for the next visit) */
    var big = r.held ? C.keptStep(r.held, 'check') : null;
    if (big && big.ready) out.held = C.keptName(big);
    Object.keys(r.done).forEach(function (g) {
      Object.keys(r.done[g]).forEach(function (n) {
        var s = C.keptStep(g + ':' + n, 'night');
        if (!s) return;
        var flags = {};
        Object.keys(r.done[g][n]).forEach(function (k) { if (k === 'ok' || k === 'ear' || k === 'eye' || has(GAMES, k)) flags[k] = 1; });
        if (Object.keys(flags).length) out.done[s.id] = games(out.done[s.id], flags);
      });
    });
    Object.keys(r.checks).forEach(function (g) {
      Object.keys(r.checks[g]).forEach(function (n) {
        var s = C.keptStep(g + ':' + n, 'check');
        if (s) out.checks[s.id] = better(out.checks[s.id], r.checks[g][n]);
      });
    });
    return out;
  }
  /* two records of progress as one: every night and game of both, the better result of each big star */
  function union(a, b) {
    var done = {}, checks = {};
    [a.done || {}, b.done || {}].forEach(function (d) {
      Object.keys(d).forEach(function (id) { done[id] = Object.assign({}, done[id] || {}, d[id]); });
    });
    [a.checks || {}, b.checks || {}].forEach(function (c) {
      Object.keys(c).forEach(function (id) { checks[id] = better(checks[id], c[id]); });
    });
    return { done: done, checks: checks };
  }
  /* which version of the app this is (the site makes it from the files it loaded): '' when the page cannot tell */
  function build() {
    var site = window.__tpSite;
    try { return site && typeof site.build === 'function' ? String(site.build() || '') : ''; } catch (e) { return ''; }
  }
  /* a record set aside by the error screen's «Abrir sin lo jugado» (C.forget) comes back once the app has changed
     since; with the same app it stays aside, so that it does not break the path again. When the page cannot tell which
     version it is (a download that did not come through), nothing moves; a record set aside on such a visit takes the
     version of the next visit that can tell, and stays aside */
  function bringBack(key) {
    var text = get(key + '-aside');
    if (text == null) return;
    var made = build(), at = '', o = null;
    try { o = JSON.parse(text); at = String((o && o.made) || ''); } catch (e) {}
    if (!made || made === at) return;
    if (!at) {
      if (plain(o) && !(typeof o.v === 'number' && o.v > KEEP)) { o.made = made; window.localStorage.setItem(key + '-aside', JSON.stringify(o)); }
      return;
    }
    var aside = recordOf(text), now = recordOf(get(key));
    if (aside === 'newer' || now === 'newer') return;
    if (aside) window.localStorage.setItem(key, textOf(merge(now || { v: KEEP, done: {}, checks: {} }, aside)));
    window.localStorage.removeItem(key + '-aside');
  }
  /* ---------- the phone's children ---------- */
  /* their list as it is kept: null (one child), 'newer' (a newer version of the app wrote it), else [{ n, pic }]. In
     one that is damaged, whoever has a record is still somebody: a child whom no good line names (one still whole in a
     list cut short is) gets an animal that nobody has (mended). */
  function listOf(text) {
    var o = null, out = [];
    if (text == null) return null;
    try { o = JSON.parse(text); } catch (e) {}
    if (plain(o) && typeof o.v === 'number' && o.v > LIST) return 'newer';
    var lines = plain(o) && Array.isArray(o.list) ? o.list : [];
    if (!o) text.replace(/\{"n":(\d+),"pic":"([^"\\]+)"\}/g, function (all, n, pic) { lines.push({ n: +n, pic: pic }); });
    lines.forEach(function (p) {
      if (!plain(p) || !(p.n >= 1 && p.n <= 99) || Math.floor(p.n) !== p.n || typeof p.pic !== 'string' || !p.pic || p.pic.length > 40) return;
      if (!out.some(function (x) { return x.n === p.n || x.pic === p.pic; })) out.push({ n: p.n, pic: p.pic });
    });
    if (o && o.v === LIST && out.length > 1 && out.length === lines.length && out.some(function (p) { return p.n === 1; })) return out;
    mended(out);
    return out.length > 1 ? out : null;
  }
  function mended(list) {
    var is = function (k, x) { return list.some(function (p) { return p[k] === x; }); };
    for (var n = 1; n < 100; n++) {
      var free = C.PLAYERS.pics.filter(function (x) { return !is('pic', x[0]); })[0];
      if (free && !is('n', n) && recordOf(get(keyOf(n)))) list.push({ n: n, pic: free[0] });
    }
    list.sort(function (a, b) { return a.n - b.n; });
  }
  function listAs(list) { return JSON.stringify({ v: LIST, list: list.map(function (p) { return { n: p.n, pic: p.pic }; }) }); }
  /* …as it is now, read again only once its text changes (a browser that lets nothing be read throws here: whoever asks
     minds it, so that «cannot be read» is never taken for «one child») */
  var listText = null, listRead = null;
  function listNow() {
    var text = get(listKey());
    if (text !== listText) { listRead = listOf(text); listText = text; }
    return listRead;
  }
  /* …and as this copy can play them: null too beside an App that has no board to choose on (a phone's copy of that one
     file, for a visit): the first child plays then, as in a copy from before the list */
  function canAsk() { return !!siteKey() && !!C.screens && C.screens.indexOf('Players') >= 0; }
  function players() { var list = canAsk() ? listNow() : null; return Array.isArray(list) ? list : null; }
  function orNull(ask) { try { return ask(); } catch (e) { return null; } }
  /* The count of wipes in the record under a number; -1 where there is none that this version reads. No two children
     have the same (newCount), so with this copy's own count (wipes) it is the child this copy plays. */
  function countOf(n) {
    var r = recordOf(get(keyOf(n)));
    return !r || r === 'newer' ? -1 : r.wipes || 0;
  }
  /* The first child taken away, the next one is under the first number since: a copy that plays them (this one, or one
     that was not told) goes on with them there. (Their record can still be where it was when a page was closed in the
     middle of it: the list then says where they are.) */
  function follow(list) {
    var here = who < 2 || (countOf(who) === wipes && Array.isArray(list) && list.some(function (p) { return p.n === who; }));
    var r = here ? null : recordOf(get(siteKey()));
    if (!r || !r.was || r.was !== wipes) return;
    moved = who;
    who = 1;
    wipes = r.wipes;
  }
  /* Is the child this copy plays gone from where it was loaded (taken away in another copy)? The list says so, by
     number and picture; beside one that a newer version wrote, the record does: every child but the first has one from
     the day it is added. (A child of the list with no record, which only damage leaves, is still there, and what this
     copy holds of them is written again; and when all of it was erased, whoever plays here is the only one there is,
     and goes on as such.) The first child learns its picture here, when another copy has added a second one, and any
     child another one than it had. */
  function strayed() {
    var list = listNow();
    if (unread) return true;
    follow(list);
    if (list === 'newer') return who > 1 && get(keyOf(who)) == null;
    if (!list && who > 1 && get(siteKey()) == null) {
      moved = who;
      who = 1;
      wipes = newCount();
    }
    if (!list) { face = ''; return who > 1; }
    var p = list.filter(function (x) { return x.n === who; })[0];
    if (p && p.pic !== face && (!face || countOf(who) === wipes)) face = p.pic;
    return !p || p.pic !== face;
  }
  /* …or started over there? What this copy holds of the child is then from before that. (C.store asks the same of the
     record it is about to write over; this is for what is done with nothing of the child's to write: a child added or
     taken away, or this one started over, by a copy that was not told.) */
  function stale() {
    if (strayed()) return true;
    var r = recordOf(get(keyOf(who)));
    return !!r && r !== 'newer' && renewed(r.wipes);
  }
  /* is this count of wipes, in the record under this copy's number, from after a start that this copy has not seen? Of
     the only child a higher one is; of one of several any other: a child added there since has a count of their own,
     lower where the phone's clock was put back */
  function renewed(count) { return face ? (count || 0) !== wipes : (count || 0) > wipes; }
  /* The phone's storage could not be read as the app opened (unread), and now it can be (this throws while it cannot):
     who plays is not known (strayed), and the steps played since go along to whoever is said to (childOf), or to the
     only child. With nothing kept this is the phone's first visit, and it goes on as it is. */
  function found(state) {
    if (!unread) return;
    if (players() || read(siteKey())) loose = { done: state.done, checks: state.checks }; else unread = false;
  }
  /* what is kept of a child beside the steps, one of each (ONE; the phone's, not this child's: PHONES) or whole
     (WORDS): what this copy last wrote of it, or read (base), so that each is written again only once it changes here
     (C.store) */
  var ONE = ['grade', 'home', 'track', 'voice', 'held', 'sent'], PHONES = ['track', 'voice'];
  function baseOf(o) {
    var b = {};
    ONE.forEach(function (f) { b[f] = (o || FRESH)[f]; });
    WORDS.forEach(function (f) { b[f] = JSON.stringify((o || FRESH)[f] || {}); });
    return b;
  }
  /* What this copy could not write of a child (a full phone), as long as the page is open, by the count of wipes they
     had, which is theirs alone: laid over what is kept of them, as C.store would have written it, when they play again
     after another child, or are shown (once they are taken away, or started over, nobody has that count; the one who
     has come to the first place had it: was). mine: what this copy had of them; base: what it had last written, or
     read; seen: what was kept of them as it could not be written. What there is one of, or is whole, and another copy
     has changed since, is the later one, and stays (baseFor: the base for it, beside what is kept now). */
  var unkept = {};
  function unkeptOf(o) { return (o && (unkept[o.wipes || 0] || (o.was && unkept[o.was]))) || null; }
  function baseFor(u, now) {
    var b = Object.assign({}, u.base), mine = baseOf(u.mine);
    Object.keys(now).forEach(function (f) { if (now[f] !== u.seen[f]) b[f] = mine[f]; });
    return b;
  }
  /* …and two of them, of one child: the steps of both, the rest as it was changed last */
  function onTop(u, later) {
    var b = baseFor(u, later.seen), is = baseOf(later.mine);
    var out = { mine: Object.assign({}, later.mine, union(u.mine, later.mine)), base: Object.assign({}, later.base), seen: later.seen };
    Object.keys(is).forEach(function (f) { if (is[f] === later.base[f]) { out.mine[f] = u.mine[f]; out.base[f] = b[f]; } });
    return out;
  }
  function laid(o, now) {
    var u = unkeptOf(o);
    if (!u) return o;
    var both = union(u.mine, o), b = baseFor(u, now);
    o.done = both.done;
    o.checks = both.checks;
    ONE.forEach(function (f) { if (u.mine[f] !== b[f]) o[f] = u.mine[f]; });
    WORDS.forEach(function (f) { if (JSON.stringify(u.mine[f]) !== (b[f] || '{}')) o[f] = u.mine[f]; });
    return o;
  }
  /* Was a child in a grade below their own sent there (act.grade)? For a record from before that was kept, as far as it
     tells: they were when they had played all their own grade had, so that what is left of it now starts with a unit,
     and nothing after that is played. */
  function sentAs(st) {
    if (!st.grade || ORDER.indexOf(st.grade) >= ORDER.indexOf(st.home)) return null;
    var list = C.sessions(st.home).filter(function (s) { return s.ready; }), at = 0;
    while (at < list.length && C.complete(st, list[at])) at++;
    var whole = !at || at >= list.length || list[at].unit !== list[at - 1].unit;
    return whole && !list.slice(at).some(function (s) { return C.complete(st, s); }) ? st.grade : false;
  }
  /* The phone's language of home and voice: the last ones chosen, here or in another copy that this one was not told
     of, so as they are kept: with the child who plays, else (nobody does, or theirs tells of none) with the first of
     the others whose record does; where nothing is kept, as this copy has them (state). */
  function phones(state) {
    var is = function (o) { return !!o; }, mine = who ? read(keyOf(who)) : null;
    var others = (players() || []).map(function (p) { return p.n === who ? null : read(keyOf(p.n)); }).filter(is);
    var tracks = [mine, state].concat(others).filter(is).map(function (o) { return o.track; });
    return { track: tracks.filter(is)[0] || null,
      voice: mine ? mine.voice : state ? state.voice !== false : !others.length || others[0].voice };
  }
  /* …for a child to play with, or for the board that asks who does: a change made here that a full phone did not keep
     for every child (owed) is the last one, unless another copy has made another one since (what is kept is then not
     what it was): it is owed no more */
  function chosen() {
    var its = orNull(phones) || { track: null, voice: true };
    PHONES.forEach(function (f) {
      var o = owed[f];
      if (!o || its[f] === o.to) return;
      if (its[f] === null || its[f] === o.from) its[f] = o.to; else delete owed[f];
    });
    return its;
  }
  /* What broke this page and could not be set aside (C.forget): the child's number and count of wipes, the record's
     text and what of theirs was not kept (more). While that text is what is kept of them, this page alone goes on
     without it, and with what they have played since; what was not kept goes into their record with the next thing of
     theirs that does. */
  var broke = null;
  function older(r, now) {
    var u = broke && broke.more;
    if (!u || (r ? [r.wipes || 0, r.was].indexOf(broke.wipes) < 0 : broke.text != null)) return r;
    return added(r, u.mine, theirs(u, now));
  }
  /* …nothing of a record but what is the phone's (several) */
  function blank(o, several) {
    return Object.assign(o, { started: false, grade: null, home: null, track: several ? o.track : null, done: {}, checks: {}, missed: {}, asked: {}, held: null, sent: null });
  }
  /* this copy goes on to a child (0: nobody), with nothing read of them, or written, yet */
  function onTo(n, pic) {
    who = n;
    face = pic || '';
    kept = '';
    base = n ? FRESH : null;
    wipes = 0;
    moved = null;
    unread = false;
  }
  /* A child as it is kept, for this copy to play: the state to go on from, on the path. One of several children who has
     not started opens on the grades (Back from there asks who plays); null for the only child, with nothing usable
     kept, and where nothing can be read now (this copy then stays with who it has). pic: its picture, with several
     children. */
  var lacked = {}; // (the counts of wipes given to those of whom nothing is kept, while the page is open)
  function childOf(n, pic) {
    var text;
    try { text = get(keyOf(n)); } catch (e) { return null; }
    onTo(n, pic);
    var o = orNull(function () {
      if (n === 1 || recordOf(text)) return readOf(text);
      /* (nothing kept of a child of the list, or nothing that can be read: a record as on the day they were added, with
         a count of wipes that is theirs alone) */
      return readOf(textOf(Object.assign(chosen(), { wipes: lacked[n + pic] || (lacked[n + pic] = newCount()) })));
    });
    /* (nothing kept of the first child, on a phone that was full from the start: what this page holds of them) */
    if (!o && n === 1 && unkept[0]) o = readOf(textOf({}));
    if (!o && !pic) return null;
    var st = C.fresh(), its;
    if (o) {
      var without = !!broke && broke.n === n && broke.text === text, now = baseOf(o);
      if (without) blank(o, !!pic);
      wipes = o.wipes;
      base = baseOf(o);
      if (!without || unkeptOf(o) !== broke.more) laid(o, now);
      st.grade = o.grade;
      /* a record kept before the child's own grade was: the grade it was on, when that grade is written */
      st.home = o.home || (o.grade && C.grades().some(function (x) { return x.code === o.grade && x.ready; }) ? o.grade : null);
      st.done = o.done;
      st.checks = o.checks;
      st.missed = o.missed;
      st.asked = o.asked;
      st.held = o.held;
      st.sent = o.sent;
      if (o.sent === null) base.sent = st.sent = sentAs(st);
      st.started = o.started || !!st.grade;
    }
    /* (with several, what is the phone's is not this child's to bring back: it is owed, or was chosen anew since) */
    its = pic ? chosen() : o;
    st.voice = its.voice;
    st.track = its.track;
    if (loose) { Object.assign(st, union(loose, st)); loose = null; }
    /* (a grade that asks for no language of home is on its path with none) */
    if (st.grade && (st.track || !asksHome(st.grade))) return Object.assign(st, { screen: 'Main' }, onPath(st));
    if (pic) { st.screen = 'Grade'; st.from = 'Players'; }
    return st;
  }
  /* the board that asks who plays: nobody does yet. (It asks aloud: the voice is the phone's.) */
  function board() {
    onTo(0);
    return Object.assign(C.fresh(), { screen: 'Players', voice: chosen().voice });
  }
  /* what the app opens on: the board that asks who plays, or the only child; null (nothing changes) where that cannot
     be read now */
  function opening() {
    var list;
    try { list = players(); } catch (e) { return null; }
    return list ? board() : childOf(1, '') || Object.assign(C.fresh(), { voice: true });
  }
  /* The language of home and the voice switch are the phone's: a change of either made here (was: before it; kept: what
     was kept until now) goes into each of the other children's records as it is kept now. What a full phone has no room
     for goes with whoever plays next here (owed). */
  function share(mine, was, kept) {
    var list = players(), changed = PHONES.filter(function (f) { return mine[f] !== was[f]; });
    if (!list || !changed.length) return;
    changed.forEach(function (f) { delete owed[f]; });
    list.forEach(function (p) {
      if (p.n === who) return;
      var text = get(keyOf(p.n)), r = recordOf(text);
      if (!r || r === 'newer') return;
      changed.forEach(function (f) { r[f] = mine[f]; });
      if (textOf(r) === text) return;
      try { window.localStorage.setItem(keyOf(p.n), textOf(r)); } catch (e) {
        changed.forEach(function (f) { owed[f] = { to: mine[f], from: kept[f] }; });
      }
    });
  }
  /* What this copy holds of a child (mine), put into what is kept of them (r; null: nothing yet): its steps are added;
     the grade, the child's own grade, the language of home, the voice, the unit opened, the grade sent to, the words to
     go over and the order they were asked in are this copy's when it changed them since it last wrote (b), or when
     nothing was kept, else what is kept */
  function added(r, mine, b) {
    var had = !!r;
    if (!had) r = { v: KEEP, done: {}, checks: {} };
    tidy(r);
    Object.keys(mine.done).forEach(function (id) {
      var s = C.session(id);
      if (s && s.kind === 'night') put(r.done, s.grade, what(s), flagsOf(mine.done[id]), games);
    });
    Object.keys(mine.checks).forEach(function (id) {
      var s = C.session(id);
      if (s && s.kind === 'check') put(r.checks, s.grade, what(s), resultOf(mine.checks[id]), better);
    });
    if (mine.started) r.started = true;
    ONE.forEach(function (f) { if (!had || mine[f] !== b[f]) r[f] = mine[f]; });
    WORDS.forEach(function (f) { if (!had || JSON.stringify(mine[f]) !== (b[f] || '{}')) r[f] = mine[f]; });
    return r;
  }
  /* What a full phone did not keep of the children who do not play now, tried again as soon as something can be
     written: the page may be closed before they play again. The phone's own (the voice, the language of home) stays
     as it is kept with them (theirs). */
  function theirs(u, now) {
    var b = baseFor(u, now);
    PHONES.forEach(function (f) { b[f] = u.mine[f]; });
    return b;
  }
  /* …and once a record of theirs is written, all of it is in: nothing is left to write (nor of what broke: put in again
     by each later write, the grade and the words of then would take the place of what they have played since) */
  function allIn(r) {
    delete unkept[r.wipes || 0];
    delete unkept[r.was];
    if (broke && [r.wipes || 0, r.was].indexOf(broke.wipes) >= 0) broke.more = null;
  }
  function rest() {
    if (!Object.keys(unkept).length) return;
    (players() || []).forEach(function (p) {
      var text = p.n === who ? null : get(keyOf(p.n)), r = recordOf(text), u = r && r !== 'newer' ? unkeptOf(r) : null;
      if (!u) return;
      var now = baseOf(readOf(text));
      try { window.localStorage.setItem(keyOf(p.n), textOf(added(older(r, now), u.mine, theirs(u, now)))); } catch (e) { writes = false; return; }
      allIn(r);
    });
  }
  /* Several entries of the phone's storage changed as one (a text of null: the entry goes), in the order given: all of
     them (true), or, when one cannot be written, none: what was there is put back (twice over: an entry may need the
     room that one after it gives back). A browser that has come to write nothing at all could not put it back: it is
     asked first, with what needs no room, each entry written as it is. */
  function together(list) {
    var ls = window.localStorage, was = list.map(function (x) { return [x[0], get(x[0])]; });
    function put(x) { if (x[1] == null) ls.removeItem(x[0]); else ls.setItem(x[0], x[1]); }
    try {
      if (list.some(function (x) { return x[1] != null; })) was.forEach(function (x) { if (x[1] != null) put(x); });
    } catch (e) { return false; }
    try { list.forEach(put); return true; } catch (e) {
      was.concat(was).forEach(function (x) { try { if (get(x[0]) !== x[1]) put(x); } catch (e2) {} });
      return false;
    }
  }
  /* Kept, as it changes. true when the child this copy plays is not there to be written any more: taken away, or
     started over, in another copy since this one read it (what this one holds is from before that). Nothing is written
     then, and the App asks what to show in its place (C.withKept), as it does when a 'storage' event tells it. true too
     when that child has come to the first place: what they play is kept there, and the App goes on with them. (Asked
     for as the app goes out of sight too, and with nothing changed: what could not be written may have room by now,
     of whoever it is.) */
  C.store = function (state) {
    var at = state && state.who;
    if (!siteKey() || !state) return;
    /* (nobody plays yet; or the state is of another child than the one this copy has gone on to) */
    if (!who) { orNull(rest); return; }
    if (typeof at === 'number' && at !== who && at !== moved) return;
    /* the grade in play: not the grade of a unit reopened from the sky, which a visit to come does not open on; the
       unit a grown-up opened, until all of it is done */
    var big = heldOf(state);
    var mine = { started: !!state.started, grade: state.viewFrom || state.grade || null, home: state.home || null, track: state.track || null,
      done: state.done || {}, checks: state.checks || {}, voice: state.voice !== false, missed: state.missed || {}, asked: state.asked || {},
      held: big ? C.keptName(big) : null, sent: state.sent === undefined ? null : state.sent };
    /* (owed is what whoever plays here has now: a switch put back since is not owed as it was) */
    var due = owed;
    owed = {};
    PHONES.forEach(function (f) { if (due[f]) owed[f] = { to: mine[f], from: due[f].from }; });
    try {
      /* (a star that could not be written is in no state of the App's while its end card is up: it is tried again with
         whatever is kept meanwhile. What this page goes on without is put in below: older) */
      var left = unkept[wipes];
      if (left && !(broke && broke.more === left)) Object.assign(mine, union(mine, left.mine));
      var text = JSON.stringify(mine);
      if (text === kept) {
        /* (what could not be written was changed back since: nothing of it is left to write, here or for who plays
           next, and whether this browser can keep anything is asked again) */
        delete unkept[wipes];
        if (writes === false) writes = null;
        rest();
        return;
      }
      found(mine);
      if (strayed()) return true;
      var key = keyOf(who), was = get(key), r = recordOf(was);
      /* a record a newer version of the app wrote is left as it is */
      if (r === 'newer') return;
      if (r && renewed(r.wipes)) return true;
      var b = Object.assign({}, base || FRESH), said = { track: (r && r.track) || null, voice: !r || r.voice !== false };
      /* (a change of the phone's that could not be written is not made now over another one that another copy has made
         since) */
      PHONES.forEach(function (f) {
        var d = due[f];
        if (!d || [null, d.from, d.to].indexOf(said[f]) >= 0) return;
        b[f] = mine[f];
        delete owed[f];
      });
      /* (…nor anything else that could not be written, once or more, and is as it was then: also before that child came
         to the first place) */
      var now = baseOf(readOf(was)), u = unkept[wipes] || unkeptOf(r), is = baseOf(mine), had = u && baseOf(u.mine), then = u && baseFor(u, now);
      if (u) Object.keys(now).forEach(function (f) { if (is[f] === had[f]) b[f] = then[f]; });
      r = added(older(r, now), mine, b);
      if (wipes > (r.wipes || 0)) r.wipes = wipes;
      var out = textOf(r);
      if (out !== was) {
        /* the phone is full, or keeping is blocked: the game goes on, unkept, and the next change tries again */
        try { window.localStorage.setItem(key, out); } catch (e) {
          writes = false;
          unkept[wipes] = { mine: mine, base: b, seen: now };
          PHONES.forEach(function (f) { if (mine[f] !== b[f]) owed[f] = { to: mine[f], from: said[f] }; });
          return;
        }
        writes = true;
      } else if (writes === false) writes = null; // (another copy has kept the same: nothing was written now)
      allIn(r);
      kept = text;
      base = baseOf(mine);
      share(mine, b, said);
      rest();
      if (moved && at === moved) return true;
    } catch (e) {
      /* the record cannot even be read (keeping blocked, or no storage at all): the game goes on, unkept; whether
         this browser can keep anything is asked again */
      writes = null;
      writable();
    }
  };
  /* The pictures' file can be from before the lessons: a phone's copy of the site answers a dropped request with the
     file it kept (sw.js). For that visit a word, or a line of a talk, drawn since then with a picture of its own goes
     back to the one it had (window.__tpHad, in tp-grades.js; C.CONTRAST: the thing alone, for what is asked leave for,
     beside lessons from before that list), and a line with none goes
     without; a unit with a word left with no picture shows as being written, as it does beside an engine that cannot
     play it (tp-grades.js): a card with nothing on it could only be guessed. Asked once, as the app starts. */
  C.fitPics = function () {
    var P = window.__tpPics, HAD = window.__tpHad || {};
    if (!P) return;
    var had = function (key) { return P[key] ? key : P[HAD[key]] ? HAD[key] : P[C.CONTRAST[key]] ? C.CONTRAST[key] : ''; };
    ORDER.forEach(function (g) {
      C.units(g).forEach(function (u) {
        var bare = false;
        (u.nights || []).forEach(function (n) {
          (n.words || []).forEach(function (w) {
            var key = w.pic || w.gn, to = had(key);
            if (!to) bare = true; else if (to !== key) w.pic = to;
          });
          (n.say || []).forEach(function (p) { if (p.pic) p.pic = had(p.pic); });
          /* (what else a game cannot do without: the animals, the answers and the things beside them, a poem's choices) */
          var v = n.verse || {};
          [].concat((n.who || {}).list || [], (n.riddles || []).map(function (r) { return r.word; }), n.things || [], v.who || [], v.a || [], v.b || [], v.end || []).forEach(function (w) {
            if (!had(w.pic || w.gn)) bare = true;
          });
        });
        if (bare) u.nights = u.nights.map(function () { return {}; });
      });
    });
  };
  /* What was kept, as the state to start from: the path, or, with several children, the board that asks who plays; null
     when nothing usable was kept. A page that draws the app anew (a screen broke) goes on with the child who was
     playing: a path that breaks again on what is kept can then be set aside (C.forget). Where nobody was, that board
     may be what broke: the path of the first child who has one, or the first one's grades. What could not be written is
     tried again then, for the page may be closed with nothing more played; not of a path that this page goes on
     without (broke): it would open whole again. */
  C.restore = function () {
    load();
    C.fitPics();
    var again = drawn, st;
    drawn = true;
    if (!siteKey()) return null;
    st = openedOn(again);
    if (again && !broke && Object.keys(unkept).length) orNull(function () { C.store(st); });
    return st;
  };
  function openedOn(again) {
    writes = null;
    writable();
    var list, st = null;
    try { list = players(); } catch (e) {
      onTo(1);
      unread = true;
      return null;
    }
    (list || [{ n: 1 }]).forEach(function (p) { try { bringBack(keyOf(p.n)); } catch (e) {} });
    if (!list) return childOf(1, '');
    if (!again || (who && orNull(strayed) !== false)) return board();
    var was = who, on = list.some(function (p) {
      st = !was || p.n === was ? childOf(p.n, p.pic) : null;
      return !!st && st.screen === 'Main';
    });
    return on ? st : was ? board() : childOf(list[0].n, list[0].pic);
  };
  /* does this key (of a 'storage' event) hold a child's record, or the list of the phone's children? */
  C.hears = function (key) {
    var own = siteKey(), rest = String(key).slice(own.length);
    return !!own && String(key).indexOf(own) === 0 && (!rest || rest === '-players' || /^-[1-9]\d?$/.test(rest));
  };
  /* what another copy of the app has kept since (a 'storage' event), added to this one's progress (its words to go
     over, and the order they were asked in, in the place of this one's: it wrote them last): the change to make, or
     null when there is nothing new. When the child was started over there («Empezar de cero», or the error screen's
     «Abrir sin lo jugado»), this one starts over too, rather than put back what has gone. With several children, one
     who started over, or was taken away, there: who plays is asked again (or the one who is left goes on); else at
     least the screen is drawn again, since it may show who there is */
  C.withKept = function (state) {
    if (!siteKey() || !state) return null;
    var o, list, had = !!face;
    try {
      list = players();
      found(state);
      if (!who) return list ? { who: 0, voice: chosen().voice } : opening();
      if (strayed()) return opening();
      o = read(keyOf(who));
    } catch (e) { return null; }
    if (o && renewed(o.wipes)) return opening();
    if (o) laid(o, baseOf(o)); // (what this one could not write is still its own)
    had = had || !!list || (typeof state.who === 'number' && state.who !== who);
    if (!o) return had ? { who: who } : null;
    var both = union(state, o);
    var same = JSON.stringify(both.done) === JSON.stringify(state.done || {}) && JSON.stringify(both.checks) === JSON.stringify(state.checks || {}) &&
      WORDS.every(function (f) { return JSON.stringify(o[f]) === JSON.stringify(state[f] || {}); });
    return !same ? { done: both.done, checks: both.checks, missed: o.missed, asked: o.asked, who: who } : had ? { who: who } : null;
  };
  /* The count of wipes a child's record starts from: one that no other child has, or had while this page is open,
     higher than all that are kept now (an older copy of the app, on the first child, looks for a higher one), and by
     the moment it is, so that a child who is gone had another, whichever page had added them. (Where the phone's clock
     was put back, the ones kept can be later than the moment: a step of chance past them.) */
  var seen = 0;
  function newCount() {
    var from = Math.max(seen, Math.floor(C.now()));
    seen = [{ n: 1 }].concat(players() || []).reduce(function (m, p) { return Math.max(m, countOf(p.n)); }, from);
    return (seen += 1 + Math.floor(Math.random() * 9999));
  }
  /* A child added to the phone, by the animal picked for it (first: the one picked for the child who was alone until
     now, when nobody has one yet), under a number that nothing is kept under. Its record first, with nothing but the
     phone's language of home and voice, then the list: with only one of the two written the phone has the children it
     had, and what was written is taken back. The new child's state, or null when it cannot be kept (the child who plays
     is kept as before: another try, once there is room, may do). That there is a place, and that nobody has that
     animal, was asked just before (act.pick). */
  function addChild(state, first, pic) {
    return orNull(function () {
      var ls = window.localStorage, list = listNow() || (first ? [{ n: 1, pic: first }] : null), n = 2;
      if (!list || list === 'newer' || !writable() || C.newerKept()) return null;
      while (list.some(function (p) { return p.n === n; }) || get(keyOf(n)) != null || get(keyOf(n) + '-aside') != null) n++;
      try {
        ls.setItem(keyOf(n), textOf(Object.assign(phones(state), { wipes: newCount() })));
        ls.setItem(listKey(), listAs(list.concat({ n: n, pic: pic })));
      } catch (e) {
        ls.removeItem(keyOf(n));
        return null;
      }
      return childOf(n, pic);
    });
  }
  /* Another animal for a child: the list alone says it. false: it could not be written, and nothing has changed. */
  function repaint(of, pic) {
    return !!orNull(function () {
      window.localStorage.setItem(listKey(), listAs(players().map(function (p) { return p.pic === of ? { n: p.n, pic: pic } : p; })));
      if (face === of) face = pic;
      return true;
    });
  }
  /* What a newer version of the app keeps is not taken away, nor started over: a child whose record is that version's,
     or who has one of its set aside (bound); nor is the first one while it keeps the next, whose record would have to
     change (see removeChild). holds: whose record that is, of the list; null when the child can be taken away. */
  function bound(n) { return peek(n) === 'newer' || peek(n, '-aside') === 'newer'; }
  function nextOf(p, list) {
    var left = list.filter(function (x) { return x !== p; });
    return left.some(function (x) { return x.n === 1; }) ? null : left[0];
  }
  function holds(p, list) {
    var next = nextOf(p, list);
    return bound(p.n) ? p : next && peek(next.n) === 'newer' ? next : null;
  }
  /* A child taken away with all they played. When it is the first, the next one comes to its place: the record goes
     under the page's own key, which an older copy of the app reads, with a new count of wipes, so that a copy left open
     on the child who is gone writes nothing into it, and with the count it had, by which one open on this child knows
     them there (follow). Down to one child the list goes, and the app is as it was with one. true when it is done;
     false: nothing has changed (together). */
  function removeChild(pic) {
    return !!orNull(function () {
      var list = players() || [], gone = list.filter(function (p) { return p.pic === pic; })[0];
      if (!gone || holds(gone, list)) return false;
      var next = nextOf(gone, list), left = list.filter(function (p) { return p !== gone; }), to = [];
      if (next) {
        var from = keyOf(next.n), r = recordOf(get(from)) || {};
        r.was = r.wipes;
        r.wipes = newCount();
        to.push([siteKey(), textOf(r)], [siteKey() + '-aside', get(from + '-aside')]);
      }
      left = left.map(function (p) { return p === next ? { n: 1, pic: p.pic } : p; });
      to.push([listKey(), left.length > 1 ? listAs(left) : null]);
      [gone, next].forEach(function (p) {
        if (!p || left.some(function (x) { return x.n === p.n; })) return;
        to.push([keyOf(p.n), null], [keyOf(p.n) + '-aside', null]);
      });
      if (!together(to)) return false;
      /* (this copy goes on with the child it plays, where that one is now) */
      if (gone.n === who) { who = 0; face = ''; } else strayed();
      return true;
    });
  }
  /* «Empezar de cero» from the grown-ups' screen: all that the child who plays has played goes, for good (nothing is
     set aside, unlike below: nothing broke), and the count of wipes starts every other copy over. What was set aside
     of theirs before goes first: closed in the middle of it, the page leaves nothing that would come back to a child
     started over. false: it could not be done, and nothing has changed (together). */
  function wipeOut(state) {
    return !!orNull(function () {
      var key = keyOf(who);
      if (!who || bound(who)) return false;
      return together([[key + '-aside', null], [key, textOf(Object.assign(phones(state), { wipes: newCount() }))]]);
    });
  }
  /* «Abrir sin lo jugado» (the page offers it when a screen keeps breaking on what was kept): the kept progress is set
     aside (see above), and a mark in its place says so, so that every copy of the app starts over. With several
     children, the progress of the one who plays: with no path of theirs to go on with, the app asks who does
     (C.restore). It is done whole or not at all: on a phone with no room for both, the record goes aside in the room it
     leaves, with what the full phone did not keep of it or, where that is too much, without; and without the order its
     words were asked in (and what its grade says already). Where it cannot be (no room even so, nothing can be written,
     or a newer version's record is in one of the two places), what is kept stays as it is, and this page alone goes on
     without it (broke): what is played then is added to it. */
  C.forget = function () {
    kept = '';
    /* (nobody was playing: there is nobody's to set aside. Started over in another copy since this one read it, or
       another child is there now: what is kept there is not what broke here, and the app drawn anew reads it) */
    if (!siteKey() || !who || orNull(stale)) return;
    var key = keyOf(who), several = !!orNull(players);
    orNull(function () {
      /* (what could not be written of a record that broke here before, this child's or another one's, still waits) */
      var left = broke && broke.more, later = left && unkept[broke.wipes];
      if (left) unkept[broke.wipes] = later && later !== left ? onTop(left, later) : left;
      broke = { n: who, wipes: wipes, text: get(key), more: null };
      var is = recordOf(broke.text), was = get(key + '-aside'), u = broke.more = unkept[wipes] || unkeptOf(is);
      if (is === 'newer' || recordOf(was) === 'newer') return;
      var all = u ? added(recordOf(broke.text), u.mine, baseFor(u, baseOf(readOf(broke.text)))) : is, ways = [], played = false;
      var mark = { v: KEEP, done: {}, checks: {}, wipes: several ? newCount() : Math.max(wipes, (is && is.wipes) || 0) + 1 };
      if (all && all.voice === false) mark.voice = false;
      if (all && several) mark.track = all.track; // (the phone's, not this child's)
      var over = [key, textOf(mark)];
      (all === is ? [is] : [all, is]).forEach(function (r) {
        played = !!r && !!(Object.keys(r.done).length || Object.keys(r.checks).length);
        if (!played && !(r && r.grade)) return;
        r.made = build();
        if (recordOf(was)) merge(r, recordOf(was));
        /* (first with the record still in its place) */
        if (!ways.length) ways.push([[key + '-aside', textOf(r)], over]);
        ways.push([over, [key + '-aside', textOf(r)]]);
        if (r.home === r.grade) r.home = null;
        ways.push([over, [key + '-aside', textOf(Object.assign(r, { asked: {}, started: false }))]]);
      });
      /* (nothing played: at most a grade is lost) */
      if (!played) ways.push([over]);
      if (!ways.some(function (w) { return together(w); })) return;
      broke = null;
      wipes = mark.wipes;
      base = Object.assign({}, FRESH, { track: mark.track || null, voice: mark.voice !== false });
    });
  };
  /* what every screen reads: the grade, the step in play, its games, the stars */
  /* Mborevi'i's own lines, spoken as well as written: the clips are in the shared sound file (tp-sound-ui.js, keyed
     'u:' + the folded line), and say() plays one when it is there (false when it is not: the written line stays) */
  C.VOICE = {
    hello: "Maitei! Che réra Mborevi'i.",
    good: 'Iporãite!',
    again: "Eha'ã jey",
    star: 'Rehupyty peteĩ mbyja.',
    big: 'Mbyja guasu omimbi!',
    joy: "Vy'apavẽ!",
    /* the order game's question, as it opens: a story's, and a recipe's */
    first: "Mba'épa ojehu raẽ?",
    steps: "Mba'épa jajapo raẽ?",
    /* the child's turn, as the song's turns swap */
    turn: 'Ndeháma!',
    /* the two answers of the yes-or-no game, each as it is tapped */
    yes: 'Héẽ',
    no: 'Nahániri',
    /* the words from before, as they open (C.RECALL) */
    recall: C.RECALL.gn,
    /* the board that asks who plays (C.PLAYERS) */
    who: C.PLAYERS.gn
  };
  C.say = function (line) {
    var S = window.tpSound;
    if (!S) return false;
    /* the tap wakes the sound even when the line's clip has not arrived yet, so the next line can play */
    S.unlock();
    var k = 'u:' + C.fold(line || '');
    if (!S.has(k)) return false;
    return S.play(k);
  };
  /* Mborevi'i's lines are asked for as soon as this file and the sound have both run (whichever runs second asks: the
     sound does the same), not when the first screen draws: on a slow phone they are then there for the first tap */
  if (window.tpSound && typeof window.tpSound.need === 'function') window.tpSound.need('ui');
  /* a child's record as it is now ('newer': kept by a newer version), or the one set aside of them (aside: '-aside'),
     read again only once it changes; as it was last read where it cannot be */
  var peeked = {};
  function peek(n, aside) {
    var key = keyOf(n) + (aside || ''), had = peeked[key], text;
    try { text = get(key); } catch (e) { return had ? had.is : null; }
    if (!had || had.text !== text || (!aside && had.more !== unkeptOf(had.is))) {
      var is = recordOf(text) === 'newer' ? 'newer' : readOf(text);
      if (!aside && is !== 'newer') laid(is, baseOf(is));
      had = peeked[key] = { text: text, is: is, more: unkeptOf(is) };
    }
    return had.is;
  }
  /* A child as the screens show it: its picture and what that is, the grade in play ('' before one is chosen), the
     stars, whether it is the one who plays (as it is now, kept or not), whether a newer version keeps it; aside: the
     grade and the stars of what «Abrir sin lo jugado» set aside of theirs (or that a newer version keeps it), null
     when there is none; stays: whose path, by what its picture is, keeps this child from being taken away, as a newer
     version's (holds), '' when nobody's does. A picture that this version does not know shows as a star. */
  function nameOf(pic) {
    var known = C.PLAYERS.pics.filter(function (x) { return x[0] === pic; })[0];
    return known ? known[1] : pic ? 'este dibujo' : '';
  }
  function kidOf(p, state) {
    var on = p.n === who, o = on ? state : peek(p.n), newer = o === 'newer' || (on && C.newerKept());
    var apart = peek(p.n, '-aside'), by = orNull(function () { return holds(p, players() || [p]); });
    var label = function (g) { return g ? C.meta(g).label : ''; };
    if (!o || o === 'newer') o = {};
    var g = (on && state.viewFrom) || o.grade || '', art = C.pic(p.pic);
    return { pic: p.pic, es: nameOf(p.pic), art: art.has || !p.pic ? art : C.pic('mbyja'), grade: g, label: label(g), stars: C.stars(o), on: on, newer: newer,
      aside: apart && { newer: apart === 'newer', label: label(apart.grade), stars: apart === 'newer' ? 0 : C.stars(apart) }, stays: by ? nameOf(by.pic) : '' };
  }
  /* the phone's children, for the screens: list (empty with one), me: the one who plays, also with one (null: nobody
     does), full: no more can be added, newer: the list is a newer version's, left alone; null where there can be no
     more than one (the canvas, which keeps nothing, or an App with no board to choose on) */
  var onScreen = null; // the list, as the screens last showed it
  function childrenOf(state) {
    if (!canAsk()) return null;
    var list = listRead; // (as it was last read, where it cannot be)
    try { list = listNow(); } catch (e) {}
    var newer = list === 'newer';
    onScreen = listText;
    list = Array.isArray(list) ? list : [];
    var kids = list.map(function (p) { return kidOf(p, state); }), on = kids.filter(function (k) { return k.on; })[0];
    return { list: kids, me: on || (who && !kids.length ? kidOf({ n: who, pic: '' }, state) : null), full: list.length >= C.PLAYERS.most, newer: newer };
  }
  /* are the phone's children not the ones the screen shows: did another copy take one away, add one or start one over
     (another list, or another count of wipes) and this one was not told? */
  function behind() {
    if (get(listKey()) !== onScreen || stale()) return true;
    return (players() || []).some(function (p) {
      var had = p.n !== who && peeked[keyOf(p.n)], r = had && recordOf(get(keyOf(p.n)));
      return !!had && ((r && r.wipes) || 0) !== ((had.is && had.is.wipes) || 0);
    });
  }
  /* a child being added: whose animal is asked for (mine: the one who was alone until now; other: another one for a
     child of the phone; of: that child's grade and stars), the animals nobody has, and whether it could not be kept */
  function addingOf(state, kids) {
    var ask = state.adding;
    if (!ask || !kids) return null;
    var taken = kids.list.map(function (p) { return p.pic; }).concat(ask.first || []), other = kids.list.filter(function (p) { return p.pic === ask.of; })[0];
    return { mine: !kids.list.length && !ask.first, other: !!other, of: other || kidOf({ n: who }, state), cannot: !!ask.cannot,
      pics: C.PLAYERS.pics.filter(function (x) { return taken.indexOf(x[0]) < 0; }).map(function (x) { return { pic: x[0], es: x[1], art: C.pic(x[0]) }; }) };
  }
  C.view = function (state) {
    load();
    var g = state.grade || ORDER[0], kids = childrenOf(state);
    /* the grade's sound file comes the first time the grade is in use; the voice switch of the grown-ups' screen
       (state.voice false: the synthetic voice is off) applies to every clip of a voice model */
    var snd = window.tpSound;
    if (snd) {
      if (typeof snd.need === 'function') { snd.need('ui'); if (state.grade) snd.need(state.grade); }
      if (typeof snd.synthetic === 'function') snd.synthetic(state.voice !== false);
    }
    var cur = (state.cur && C.session(state.cur)) || C.tonight(state, g);
    var had = (cur && (state.done || {})[cur.id]) || {};
    var games = cur ? C.gamesFor(cur, state.track || 'L2', had) : [];
    return Object.assign({}, state, {
      grade: g,
      gradeSet: !!state.grade,
      meta: C.meta(g),
      step: cur,
      games: games.map(function (k) { return Object.assign({ key: k, done: !!had[k] }, GAMES[k]); }),
      game: state.game || (games.filter(function (k) { return !had[k]; })[0] || null),
      stars: C.stars(state),
      progress: C.progress(state, g),
      path: C.path(state, g),
      players: kids,
      asking: addingOf(state, kids)
    });
  };
  /* is a step one of the unit a grown-up opened (state.opened)? */
  function ofOpened(st, s) {
    return !!(s && st.opened && s.unit === st.view && s.grade === (st.grade || ORDER[0]));
  }
  C.handlers = function (get, setState) {
    /* While nobody plays (the board that asks who does), only that board leads anywhere: what the screen that was in
       its place still calls for (the child it played was gone, and it went on to the path) is let go */
    function set(fn) { if (who) setState(fn); }
    /* a second tap within a moment of a screen change is the same tap: the next screen keeps its button in the same
       place, and a double tap would otherwise answer it too. (Within a moment either way, here and in the boards: a
       phone whose clock is put back while the app is open would have every button dead until the clock caught up) */
    var last = 0, free = false;
    function guard() { if (free) return true; var t = Date.now(); if (Math.abs(t - last) < 400) return false; last = t; return true; }
    /* (the screens that the grown-ups' one leads to and comes back from: a move from any other forgets where it was) */
    var OFF = ['Grownups', 'Words', 'Grade', 'Home', 'Players'];
    function moveTo(st, to) {
      var out = { screen: to, started: st.started || to !== 'Welcome', earned: null, from: null, sheet: null, wants: null, words: null, adding: null };
      out.spot = (OFF.indexOf(st.screen) >= 0 && st.spot) || null;
      if (to === 'Main') { out.cur = null; out.game = null; } else out.walk = null;
      /* the words from before, closed: the night's games, the first one next */
      if (st.game === 'recall') out.game = null;
      return out;
    }
    /* A grade put in play: its own path comes back, kept per grade (a unit reopened is put down; the one a grown-up
       opened, in this grade, is still open). own: the child's own grade, whatever it was (the first steps, the
       grown-ups' screen); a unit a grown-up opened is put away then. Else a child who leaves a grade that shines for a
       later written one, later than their own too, has moved on: that is their own grade now (a grade played
       meanwhile, below their own, does not move it back). sent: was the child sent to it by the app (act.grade)? */
    function into(st, g, own, sent) {
      var out = { grade: g, cur: null, game: null, walk: null, view: null, viewFrom: null, opened: null };
      if (own) return Object.assign(out, { home: g, held: null, sent: null });
      var at = st.viewFrom || st.grade, written = C.grades().some(function (x) { return x.code === g && x.ready; });
      if (at && written && ORDER.indexOf(g) > ORDER.indexOf(at) && ORDER.indexOf(g) > ORDER.indexOf(st.home) && C.progress(st, at).shines) out.home = g;
      out.sent = ORDER.indexOf(g) < ORDER.indexOf(st.home) ? (sent === true ? g : false) : null;
      var big = heldOf(st);
      if (big && big.grade === g) { out.view = big.unit; out.opened = true; }
      return out;
    }
    /* A child who started in Preescolar was not asked for the language of home: a later grade asks for it first, and
       only then is put in play (act.track). Until it is chosen nothing changes: Back, or a page closed there, finds the
       path as it was, never the first screen */
    function asks(st, g) { return !st.track && asksHome(g); }
    /* each tap that moves on wakes the sound (iPhones let a page start it only inside a tap) */
    function wake() { var S = window.tpSound; if (S && S.unlock) { try { S.unlock(); } catch (e) {} } }
    /* a game or a big star left halfway (its close button, the phone's Back) is not heard on the screen after it: the
       word or the story's page it was saying stops. One that is over keeps its «Iporãite!» (act.finish, act.checked) */
    function still() {
      var st = get(), S = window.tpSound;
      if (st && (C.UP[st.screen] === 'Tonight' || st.screen === 'Check') && S && S.stop) { try { S.stop(); } catch (e) {} }
    }
    /* the step played now: the one opened, or tonight's */
    function played(st) { return st.cur || (C.tonight(st, st.grade || ORDER[0]) || {}).id; }
    /* What a game that is over adds to the record: its star; how the night is played, by ear or reading (it stays with
       its record, so that the grown-ups' count of the four abilities does not change with a later change of home
       language: C.skillOf); and with the night's last game (rest: those left) its end, and its words asked now. was:
       the night had been played before; fresh: the star is new */
    function starred(st, s, kind) {
      var was = C.complete(st, s), done = Object.assign({}, st.done || {}), had = Object.assign({}, done[s.id] || {});
      var fresh = !had[kind];
      had[kind] = 1;
      had[C.isOral(s, st.track || 'L2') ? 'ear' : 'eye'] = 1;
      var rest = C.gamesFor(s, st.track || 'L2', had).filter(function (k) { return !had[k]; });
      if (!rest.length || was) had.ok = 1;
      done[s.id] = had;
      var asked = rest.length ? st.asked : C.asked(st.asked, s.grade, (s.data.words || []).map(function (w) { return w.gn; }));
      return { was: was, fresh: fresh, rest: rest, done: done, asked: asked };
    }
    /* what a big star that is over adds: one to three stars by the score, never fewer than it had. had: it was lit */
    function scored(st, id, score, of) {
      var checks = Object.assign({}, st.checks || {}), had = checks[id];
      var stars = of ? (score / of >= 0.9 ? 3 : score / of >= 0.6 ? 2 : 1) : 1;
      if (!had || had.stars <= stars) checks[id] = { score: score, of: of, stars: stars };
      return { checks: checks, had: !!had };
    }
    /* the end card that is up, and what its star was when it came (won, below); up: the card itself, as C.hasty knows a
       question. It comes where the last thing tapped was, with its own button there, and one tap too many would take
       the star away before anybody saw it */
    var card = null, up = null;
    /* the words missed in the play under way (tried) */
    var slips = {};
    function early() { return !free && !!up && C.hasty(up); }
    function cardOf(id, kind) { return card && card.id === id && card.kind === kind ? card : null; }
    /* another child's state, or nobody's, in the place of this one's (worked out before it is set: C.store then keeps
       each state under its own child) */
    function change(to) { card = up = null; slips = {}; setState(function () { return to; }); }
    /* the board that asks who plays: the child who was playing is put down, kept as they are */
    function toBoard() { C.store(get()); change(opening()); }
    /* the child who plays, kept as they are now; true when another copy has taken them away, or started them over, and
       this one was not told: what this one holds of them goes no further, and nobody plays here */
    function gone() {
      C.store(get());
      if (!orNull(stale)) return false;
      who = 0;
      return true;
    }
    var api = {
      /* to the path: the step opened there is put down (a night played again is not tonight's); a walk only lives on
         the path. from: the screen that opens this one, when this one's back button is to go back there (the grade or
         the home language opened from the grown-ups' screen); a screen's own back button, which goes where Back does,
         leaves there what Back leaves (the first steps of a child added to the phone lead back to who plays).
         more.sheet: to the sky, a grade whose sheet of units it opens on («Jugar otra vez», from a path where nothing
         is left to play anywhere); any other move closes it */
      go: function (to, from, more) {
        if (!guard()) return;
        wake();
        still();
        if (to === 'Players') { toBoard(); return; }
        set(function (st) {
          var out = moveTo(st, to), up = before(st);
          if (typeof from === 'string') out.from = from;
          else if (up && up.screen === to) out.from = up.from;
          if (to === 'Sky' && more && typeof more.sheet === 'string') out.sheet = more.sheet;
          if (to === 'Grownups' && more && typeof more.at === 'string') out.spot = { at: more.at };
          return out;
        });
      },
      /* the phone's Back (on the site): what the screen's own close button does, when the screen says so (act.leave,
         set by a game or the big star while it is open: one that is over keeps its star), else one screen back, where
         the screen's own back button goes (C.up); on the path, from a unit reopened to tonight's, else nothing. It
         always moves: the double-tap guard does not apply */
      leave: null,
      back: function () {
        var own = api.leave;
        api.leave = null;
        if (typeof own === 'function') {
          free = true;
          try { own(); } finally { free = false; }
          return;
        }
        still();
        var to = before(get());
        if (to && to.screen === 'Players' && !to.adding) { toBoard(); return; }
        set(function (st) {
          var up = before(st);
          if (!up) return null;
          return st.screen === 'Main' ? onPath(st) : Object.assign(moveTo(st, up.screen), { from: up.from, adding: up.adding });
        });
      },
      save: function (patch) { set(function () { return patch; }); },
      /* The phone's children (C.PLAYERS), each named by its picture, which the list has once: a board drawn before
         another copy changed the list still means the right one.
         play: a child tapped on the board that asks who plays: their path, or the grades for one who has not started */
      play: function (pic) {
        if (!guard()) return;
        wake();
        var p = (orNull(players) || []).filter(function (x) { return x.pic === pic; })[0];
        change(p ? childOf(p.n, p.pic) : opening());
      },
      /* «Agregar otra niña u otro niño»: the same board asks which animal is theirs; first which is the one of the
         child who plays, when nobody has one yet. pick: an animal tapped there (mine: it was asked for the child who
         plays; when another copy has given that child one meanwhile, or somebody the animal tapped, the new child's is
         asked for, again; when one there has left that child alone, both are). animal: the same board, for another
         animal in the place of this one's; one picked, or the child taken away meanwhile, it is back on the grown-ups'
         screen */
      animal: function (pic) {
        if (!guard()) return;
        wake();
        set(function (st) { return Object.assign(moveTo(st, 'Players'), { adding: { of: pic } }); });
      },
      add: function () {
        if (!guard()) return;
        wake();
        set(function (st) { return Object.assign(moveTo(st, 'Players'), { adding: {} }); });
      },
      pick: function (pic, mine) {
        if (!guard()) return;
        wake();
        if (gone()) { change(opening()); return; }
        var st = get(), first = (st.adding || {}).first, of = (st.adding || {}).of, list = orNull(listNow), all = Array.isArray(list) ? list : [];
        if (of) {
          var has = function (x) { return all.some(function (p) { return p.pic === x; }); }, free = !has(pic);
          var back = !has(of) || (free && repaint(of, pic));
          set(function () { return back ? moveTo(st, 'Grownups') : { adding: { of: of, cannot: free } }; });
          return;
        }
        /* (the last place taken meanwhile: the grown-ups' screen says how many can play) */
        if (all.length >= C.PLAYERS.most) { set(function () { return moveTo(st, 'Grownups'); }); return; }
        var taken = all.some(function (p) { return p.pic === pic; }) || (!list && pic === first);
        if (mine || taken || (!list && !first)) { set(function () { return { adding: list ? {} : mine ? { first: pic } : first ? { first: first } : {} }; }); return; }
        change(addChild(st, first, pic) || { adding: { first: first, cannot: true } });
      },
      /* a tap a screen answers in its own place (the question before «Quitar», and its answers: what is below moves):
         false for the second one of a double tap, which then answers nothing else either; and when the children are not
         the ones the screen shows (behind), who are then drawn again: the «Sí» was for a child who may be gone, not for
         the one who has that animal now */
      tap: function () {
        if (!guard()) return false;
        if (!orNull(behind)) return true;
        if (gone()) change(opening()); else set(function () { return { who: who }; });
        return false;
      },
      /* «Quitar»: a child taken away. false when it cannot be done. The one who was playing: who plays now is asked,
         or, with one child left, the grown-ups' screen stays, on that child */
      remove: function (pic) {
        var was = gone(), done = removeChild(pic);
        if (!done && !was) return false;
        var to = who ? { who: who } : opening();
        if (to.screen === 'Main') to.screen = 'Grownups';
        change(to);
        return true;
      },
      /* «Empezar de cero», from the grown-ups' screen: the child who plays starts again, from the grades. false when it
         cannot be done */
      startOver: function () {
        if (gone()) { change(opening()); return true; }
        if (!wipeOut(get())) return false;
        change(childOf(who, face));
        return true;
      },
      /* a grade picked on the sky, or on the path's card: its own path (into). sent: the child goes to this grade, below
         their own, while nothing is left to play above it (the path's «Mientras tanto», the grade the sky picks at
         first, or one they pick there then); one they pick on the sky with nights left up there is not: a little sister
         may have. (One that asks for the language of home first is never below their own: whoever has none is in
         Preescolar) */
      grade: function (g, sent) {
        if (!guard()) return;
        set(function (st) {
          if (asks(st, g)) return { screen: 'Home', from: st.screen === 'Sky' ? 'Sky' : 'Main', wants: { grade: g }, walk: null, earned: null, sheet: null };
          return Object.assign(into(st, g, false, sent), { screen: 'Main' });
        });
      },
      /* a grade picked while starting: the child's own; then the language of home (not for Preescolar, the same with
         any, nor for a child added to a phone that has one: the figure of the grade, at once). Or picked again from
         the grown-ups' screen, which it goes back to: the child's own grade and the one in play, whatever they were (a
         wrong one put right, a new school year); what was played in every grade stays, and a unit a grown-up opened is
         put away */
      startGrade: function (g) {
        if (!guard()) return;
        set(function (st) {
          if (st.from === 'Grownups') return asks(st, g) ? { screen: 'Home', wants: { grade: g, own: true } } : Object.assign(into(st, g, true), { screen: 'Grownups', from: null });
          var added = st.from === 'Players';
          return Object.assign(into(st, g, true), { screen: asksHome(g) && !(added && st.track) ? 'Home' : 'Ready', from: added ? 'Players' : null });
        });
      },
      /* the language of home: then the figure of the grade, or back to the grown-ups' screen that opened it. With a
         grade waiting for it (wants), that grade is put in play: its path, or back to the grown-ups' screen. A child
         added to a phone that had no language of home yet comes back here from the figure, as the first child does
         (from) */
      track: function (t) {
        if (!guard()) return;
        set(function (st) {
          var w = st.wants, to = st.from === 'Grownups' ? 'Grownups' : w ? 'Main' : 'Ready';
          return Object.assign(w ? into(st, w.grade, w.own) : {}, { track: t, screen: to, from: st.from === 'Players' ? 'Home' : null, wants: null });
        });
      },
      /* the words of a unit of the grade on screen, played or not, for a grown-up («Para grandes»): st.words, until any
         other move. One not written yet has none to show */
      words: function (n) {
        if (!guard()) return;
        wake();
        set(function (st) {
          var its = C.viewOf(Object.assign({}, st, { view: n, opened: true, walk: null }), st.grade || ORDER[0]);
          return its ? Object.assign(moveTo(st, 'Words'), { words: n }) : null;
        });
      },
      /* a lit unit's nights shown on the path to play again (in grade g, when given: from the sky), or tonight's again
         (null); nothing is added to the grade's steps. A unit of another grade than the one in play is shown in its
         grade, and the path comes back to the grade in play when it is put down (viewFrom); tonight's own unit, or a
         unit not lit, is no unit to reopen: the path of the grade in play, as it is (of a grade played through the last
         unit is reopened as the others are). The unit a grown-up opened is that
         path until null puts it away while it shows («Volver al camino»): from a lit unit, null leads back to it */
      view: function (n, g) {
        if (!guard()) return;
        wake();
        set(function (st) {
          var home = st.viewFrom || st.grade || ORDER[0];
          var out = { screen: 'Main', cur: null, game: null, walk: null, earned: null, from: null, view: null, viewFrom: null, opened: null };
          if (!n && st.opened) out.held = null;
          var big = 'held' in out ? null : heldOf(st);
          if (big && (!n || (big.unit === n && big.grade === (g || st.grade)))) return Object.assign(out, onPath(st));
          var grade = home;
          if (n) {
            var at = g || st.grade || ORDER[0];
            var probe = Object.assign({}, st, out, { grade: at, view: n });
            var tonight = (C.path(Object.assign({}, probe, { view: null }), at).unit || {}).n;
            if (C.viewOf(probe, at) && (at !== home || tonight !== n || !C.next(st, at))) {
              grade = at;
              out.view = n;
              if (at !== home) out.viewFrom = home;
            }
          }
          if (grade !== st.grade) out.grade = grade;
          return out;
        });
      },
      /* a unit of the grade on screen opened by a grown-up («Para grandes»: the one the class is on, say), lit or not:
         the path shows it with every one of its nights, and its big star, open in any order, and stays on it, night
         after night, the next time the app opens too (held), until all of it is done or its card's «Volver al camino»
         puts it away. What is played there counts as always; the rest of the path waits where it was. Once all of it is
         done the child's own path is one tap away, and is what the app opens on the next time: the unit after it is not
         opened by itself (the class may not be there yet), and a child alone is never left without a night to play. A
         unit all played is only gone over, as from the sky: it puts away none that is open, and leads back to it */
      openUnit: function (n) {
        if (!guard()) return;
        wake();
        set(function (st) {
          var big = C.sessions(st.grade || ORDER[0]).filter(function (s) { return s.unit === n && s.kind === 'check'; })[0];
          var out = { screen: 'Main', cur: null, game: null, walk: null, earned: null, from: null, view: n, opened: true, held: (big && C.keptName(big)) || null };
          if (big && C.sessions(big.grade).every(function (s) { return s.unit !== n || C.complete(st, s); })) { out.opened = null; out.held = st.held; }
          return C.viewOf(Object.assign({}, st, out), st.grade || ORDER[0]) ? out : null;
        });
      },
      /* a step opened: a night or big star played again keeps the unit reopened (Back from it comes back there), and
         so does any step of a unit a grown-up opened; tonight's step puts it down, and the grade it is in is the one
         in play then. The first game of a night not begun yet opens on the words from before (C.RECALL), when the grade
         has some, once a visit */
      open: function (id, game) {
        if (!guard()) return;
        wake();
        card = up = null;
        slips = {};
        set(function (st) {
          var s = C.session(id);
          var screen = s && s.kind === 'check' ? 'Check' : game ? C.screenOf(game, s) : 'Tonight';
          var out = { cur: id, game: game || null, screen: screen, walk: null, earned: null };
          if (!C.complete(st, s) && !ofOpened(st, s)) { out.view = null; out.viewFrom = null; out.opened = null; }
          if (game === 'meet' && recalls(st, s)) {
            out.game = 'recall';
            out.screen = C.RECALL.screen;
            out.warmed = id;
          }
          return out;
        });
      },
      /* the words of a grade played through, a few of them (C.repaso): the warm-up alone, back to the path after it */
      repaso: function (g) {
        if (!guard()) return;
        wake();
        card = up = null;
        slips = {};
        set(function (st) {
          var s = C.repaso(st, g);
          return s ? { cur: s.id, game: 'recall', screen: C.RECALL.screen, walk: null, earned: null, view: null, viewFrom: null, opened: null } : null;
        });
      },
      /* The end card of the game open now is up (of a big star: score, of). What leaving it will write is kept on the
         phone at once, so that a page closed there, or loaded again, has its star. What the app remembers, and so every
         screen, changes only as the card is left (finish, checked), which finds the star as new as it was, even when
         what is kept has come back to this copy meanwhile (from another copy of the app: C.withKept) */
      won: function (score, of) {
        up = { idleFor: 'end', askedAt: Date.now(), askedIn: runs, end: true };
        var st = get(), id = st && played(st), s = id ? C.session(id) : null, x;
        if (!s) return;
        if (s.kind === 'check') {
          x = scored(st, id, score, of);
          card = cardOf(id, 'check') || { id: id, kind: 'check', had: x.had };
          C.store(Object.assign({}, st, { checks: x.checks }));
        } else if (st.game && st.game !== 'recall') {
          x = starred(st, s, st.game);
          card = cardOf(id, st.game) || { id: id, kind: st.game, was: x.was, fresh: x.fresh };
          C.store(Object.assign({}, st, { done: x.done, asked: x.asked }));
          /* (the app still has the words in the order they were asked in before: drawn again with the card up, as when
             its voice file fails, it writes that order back over the new one only if it changed it itself) */
          if (base && !unkept[wipes]) base.asked = JSON.stringify(st.asked || {});
        }
      },
      /* a game finished: its star; when it was the night's last game, back to the path and the tapir walks on. The
         next screen keeps its button where this one's was: the second tap of a double tap does not answer it too
         (the guard is set, though the star itself is never held back by it). Its end card stays while the finger that
         brought it goes on (early, above); its star is kept already */
      finish: function (kind) {
        if (early()) return;
        up = null;
        slips = {};
        if (!free) last = Date.now();
        wake();
        set(function (st) {
          var id = played(st);
          if (!id) return { screen: 'Main', cur: null, game: null, earned: null };
          /* the star is for the game the night opened, whatever its screen calls it: a screen of the version before (a
             phone's copy of that one file) knows only the game it had then, and Pick plays in the place of a game the
             App has no screen for (C.screenOf). Kept under that other name, the night would play it in the new one's
             place for good (C.gamesFor, had) */
          if (st.game && st.screen !== 'Tonight') kind = st.game;
          var s = C.session(id);
          /* the words from before: no star; the night's first game comes, or, when the grade is over, its path */
          if (kind === 'recall') return C.complete(st, s) ? { screen: 'Main', cur: null, game: null, earned: null } : { game: 'meet', screen: C.screenOf('meet', s), earned: null };
          var x = starred(st, s, kind), own = cardOf(id, kind) || x;
          var was = own.was, done = x.done, asked = x.asked, rest = x.rest;
          card = null;
          /* the star just earned lands on tonight's list (earned: never kept on the device); a game played again had
             its star already, and nothing lands */
          var earned = own.fresh ? { kind: kind, at: C.now() } : null;
          /* a night played again: back to its games; there is nowhere new to walk */
          if (was) return { done: done, asked: asked, game: null, screen: 'Tonight', earned: earned };
          if (rest.length) return { done: done, game: rest[0], screen: 'Tonight', earned: earned };
          var then = Object.assign({}, st, { done: done });
          /* in a unit a grown-up opened he walks to its first step not done (none left: nowhere to walk) */
          if (ofOpened(st, s)) {
            var left = C.openedStep(then, s.grade);
            return { done: done, asked: asked, game: null, cur: null, screen: 'Main', earned: null, walk: left ? { from: id, to: left.id, at: C.now() } : null };
          }
          var nx = C.onward(then, id);
          return { done: done, asked: asked, game: null, cur: null, screen: 'Main', earned: null, view: null, viewFrom: null, opened: null, walk: { from: id, to: nx ? nx.id : null, at: C.now() } };
        });
      },
      /* a word picked at the first try, right or not, in a picking game or the big star: one missed is kept to go over
         again, one known goes (C.tried); either way it has been asked now, and has come back unless its own night is
         being played for the first time (C.asked). A game may ask a word twice (C.twice): one missed in this play is
         still to go over when it is right the second time, a minute after its answer was told. And a right answer in
         «¿Sí o no?» may be a coin's: a word missed before stays to go over. of: the word's own grade, where it is not
         the night's (a warm-up's word from the grade before). The screen stays as it is */
      tried: function (gn, ok, of) {
        var k = C.fold(gn || '');
        if (!ok) slips[k] = true; else if (slips[k]) ok = false;
        set(function (st) {
          var s = st.cur ? C.session(st.cur) : C.tonight(st, st.grade || ORDER[0]);
          var g = of || (s ? s.grade : st.grade || ORDER[0]);
          var own = !!s && s.kind === 'night' && !C.complete(st, s) && (s.data.words || []).some(function (w) { return C.fold(w.gn) === C.fold(gn); });
          var to = ok && st.game === 'yesno' ? st.missed : C.tried(st.missed, g, gn, ok), asked = C.asked(st.asked, g, [gn], !own);
          return to === st.missed && asked === st.asked ? null : { missed: to, asked: asked };
        });
      },
      /* the big star: one to three stars by the score; it always lights, a star is never taken away (the guard is
         set as for a game, and its end card stays as a game's does) */
      checked: function (score, of) {
        if (early()) return;
        up = null;
        if (!free) last = Date.now();
        wake();
        set(function (st) {
          var id = played(st);
          var x = scored(st, id, score, of), checks = x.checks, had = (cardOf(id, 'check') || x).had;
          card = null;
          /* a big star played again was already lit: nothing new lights, back to the path */
          if (had) return { checks: checks, cur: null, game: null, screen: 'Main', walk: null };
          /* in a unit a grown-up opened: the path then shows it with its big star lit, and its card leads back to
             tonight's (or, its big star played first, on to its nights) */
          if (ofOpened(st, C.session(id))) return { checks: checks, cur: null, game: null, screen: 'Shine', walk: null };
          var nx = C.onward(Object.assign({}, st, { checks: checks }), id);
          return { checks: checks, cur: null, game: null, screen: 'Shine', view: null, viewFrom: null, opened: null, walk: { from: id, to: nx ? nx.id : null, at: C.now() } };
        });
      },
      walked: function () { set(function () { return { walk: null }; }); }
    };
    return api;
  };
})();
