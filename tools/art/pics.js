// Word pictures for Mborevi Rape: each picture is drawn in a 100x100 box as layers; the scenes and the pictures made
// of other pictures are put together from them (compose(), with the path tools of paths.js).
// Usage: node -e "require('./tools/art/pics.js').exportJs('project/tp-pics.js')" writes the app's pictures (and their
// file's new version into index.html: tools/files.js);
// node tools/art/pics.js writes a preview sheet (pics.html) next to this file, drawn as the app draws; with
// --sizes 196,84,64,48 and some keys, those pictures at the sizes the screens use (see the end of this file).
// Layer slots (drawing order): f0..f5 = filled shapes outlined in ink; pink = cheeks/tongue (no outline);
// white = highlights (no outline); ink = solid ink shapes (eyes, noses); line = ink strokes only (mouths, details).
const PATH = require('./paths.js');
const INK = '#2A1B3D';
const n = (v) => +(+v).toFixed(1);
const C = (cx, cy, r) => `M${n(cx - r)} ${n(cy)}a${n(r)} ${n(r)} 0 1 0 ${n(2 * r)} 0a${n(r)} ${n(r)} 0 1 0 ${n(-2 * r)} 0Z`;
const E = (cx, cy, rx, ry) => `M${n(cx - rx)} ${n(cy)}a${n(rx)} ${n(ry)} 0 1 0 ${n(2 * rx)} 0a${n(rx)} ${n(ry)} 0 1 0 ${n(-2 * rx)} 0Z`;
const RR = (x, y, w, h, r) => `M${n(x + r)} ${n(y)}h${n(w - 2 * r)}a${n(r)} ${n(r)} 0 0 1 ${n(r)} ${n(r)}v${n(h - 2 * r)}a${n(r)} ${n(r)} 0 0 1 ${n(-r)} ${n(r)}h${n(-(w - 2 * r))}a${n(r)} ${n(r)} 0 0 1 ${n(-r)} ${n(-r)}v${n(-(h - 2 * r))}a${n(r)} ${n(r)} 0 0 1 ${n(r)} ${n(-r)}Z`;
const P = (pts) => 'M' + pts.map((p) => n(p[0]) + ' ' + n(p[1])).join('L') + 'Z';
function STAR(cx, cy, r, inner = 0.5) {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r * inner : r;
    pts.push([cx + rr * Math.cos(a), cy + rr * Math.sin(a)]);
  }
  return P(pts);
}
// cute face helpers (eyes + smile), returns {ink, line, pink, white}
function face(cx, cy, s = 1, o = {}) {
  const ex = 7 * s, ey = 0;
  const r = 3.2 * s;
  const ink = o.closed ? '' : C(cx - ex, cy + ey, r) + C(cx + ex, cy + ey, r);
  const white = o.closed ? '' : C(cx - ex + r * 0.35, cy - r * 0.35, r * 0.38) + C(cx + ex + r * 0.35, cy - r * 0.35, r * 0.38);
  let line = `M${n(cx - 3 * s)} ${n(cy + 5 * s)}q${n(3 * s)} ${n(3 * s)} ${n(6 * s)} 0`;
  if (o.closed) line += `M${n(cx - ex - 3 * s)} ${n(cy)}q${n(3 * s)} ${n(3 * s)} ${n(6 * s)} 0M${n(cx + ex - 3 * s)} ${n(cy)}q${n(3 * s)} ${n(3 * s)} ${n(6 * s)} 0`;
  const pink = o.noCheeks ? '' : E(cx - ex - 3.5 * s, cy + 5 * s, 3.2 * s, 2 * s) + E(cx + ex + 3.5 * s, cy + 5 * s, 3.2 * s, 2 * s);
  return { ink, white, line, pink };
}
const join = (...xs) => xs.filter(Boolean).join('');

/* outlines made of strokes: a path's subpaths (T) and back (W); a line, or each part of one, as a filled stroke w wide,
   round at its ends; and several shapes (paths, or the subpaths of one) as one outline, its corners rounded a little,
   for an arm with its hand or the strokes of a numeral */
const T = PATH.parse, W = PATH.write;
const polyline = (pts) => ({ x: pts[0][0], y: pts[0][1], closed: false, segs: pts.slice(1).map(([x, y]) => ({ t: 'L', x, y })) });
const strokes = (subs, w) => PATH.band(subs.map((s) => polyline(PATH.points(s, 0.6))), w, 0.05);
const stroke = (d, w) => strokes(T(d), w);
const inked = (d, w) => W(stroke(d, w));
function fuse(...shapes) {
  const rings = PATH.union(shapes.map((d) => (typeof d === 'string' ? T(d) : d)), 0.25, 0);
  return W(rings.map((r) => {
    let pts = [[r.x, r.y]].concat(r.segs.map((g) => [g.x, g.y]));
    for (let k = 0; k < 7; k++) {
      pts = pts.map((p, i) => {
        const a = pts[(i + pts.length - 1) % pts.length], b = pts[(i + 1) % pts.length];
        return [(a[0] + 2 * p[0] + b[0]) / 4, (a[1] + 2 * p[1] + b[1]) / 4];
      });
    }
    let far = 0, best = -1;
    pts.forEach(([x, y], k) => { const d = Math.hypot(x - pts[0][0], y - pts[0][1]); if (d > best) { best = d; far = k; } });
    const ring = PATH.simplify(pts.slice(0, far + 1), 0.07).concat(PATH.simplify(pts.slice(far).concat([pts[0]]), 0.07).slice(1, -1));
    return Object.assign(polyline(ring), { closed: true });
  }));
}
/* the same for shapes with a level or an upright edge (the foot of a shirt, a finger that points): of such an edge fuse()
   has only the two ends, and its corners are cut; here it has points all along, and only its corners are rounded */
function weld(...shapes) {
  return W(PATH.union(shapes.map((d) => (typeof d === 'string' ? T(d) : d)), 0.25, 0).map((r) => {
    const ends = [[r.x, r.y]].concat(r.segs.map((g) => [g.x, g.y]));
    let pts = [].concat(...ends.map((p, i) => {
      const q = ends[(i + 1) % ends.length], k = Math.max(1, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 0.3));
      return Array.from({ length: k }, (_, j) => [p[0] + ((q[0] - p[0]) * j) / k, p[1] + ((q[1] - p[1]) * j) / k]);
    }));
    for (let k = 0; k < 9; k++) pts = pts.map((p, i) => { const a = pts[(i + pts.length - 1) % pts.length], b = pts[(i + 1) % pts.length]; return [(a[0] + 2 * p[0] + b[0]) / 4, (a[1] + 2 * p[1] + b[1]) / 4]; });
    const half = pts.length >> 1;
    return Object.assign(polyline(PATH.simplify(pts.slice(0, half + 1), 0.07).concat(PATH.simplify(pts.slice(half).concat([pts[0]]), 0.07).slice(1, -1))), { closed: true });
  }));
}
/* a question mark in solid ink, h tall, its line w wide, centred on (x, y): thick enough to be read at 48 px */
function qmark(x, y, h, w) {
  const r = 0.58 * w, R = 0.245 * h, a = y - h / 2 + w / 2, b = y + h / 2 - 2 * r - 0.9 * w;
  return W(stroke(`M${x - R} ${a + R}C${x - R} ${a - 0.34 * R} ${x + R} ${a - 0.34 * R} ${x + R} ${a + R}C${x + R} ${a + 1.9 * R} ${x} ${a + 1.7 * R} ${x} ${b}`, w)) + C(x, y + h / 2 - r, r);
}

const PICS = {};
function pic(key, layers, det = {}) {
  PICS[key] = { f: layers.map(([fill, d]) => ({ fill, d })), pink: det.pink || '', white: det.white || '', ink: det.ink || '', line: det.line || '' };
  if (det.lineW) PICS[key].lineW = det.lineW;
}

/* ---------- sky ---------- */
{
  // kuarahy: sun with rays and a face
  let rays = '';
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const x = 50 + Math.cos(a) * 38, y = 52 + Math.sin(a) * 38;
    rays += `M${n(50 + Math.cos(a) * 28)} ${n(52 + Math.sin(a) * 28)}L${n(x)} ${n(y)}`;
  }
  const f = face(50, 52, 1.1);
  pic('kuarahy', [['#FFB547', C(50, 52, 24)]], { ...f, line: rays + f.line });
  PICS.kuarahy.lineW = 5;
}
{
  // jasy: crescent moon with a sleepy face
  const d = 'M62 14C40 16 26 34 28 56C30 76 48 90 68 88C56 82 48 68 48 52C48 36 54 22 62 14Z';
  pic('jasy', [['#FFE7A3', d]], { ink: '', line: 'M37 50q3 3 6 0M40 63q3 3 6 0', pink: E(34, 58, 3.4, 2.2), white: '' });
}
{
  const f = face(50, 54, 0.9);
  pic('mbyja', [['#FFD34E', STAR(50, 52, 40, 0.5)]], f);
}
{
  const d = 'M24 70C12 70 8 58 16 52C14 40 28 34 36 40C40 28 60 26 66 38C78 34 90 44 86 56C94 60 90 72 80 70Z';
  const f = face(50, 56, 0.85);
  pic('arai', [['#F4F1FF', d]], f);
}
{
  const cloud = 'M24 52C12 52 8 40 16 34C14 22 28 16 36 22C40 10 60 8 66 20C78 16 90 26 86 38C94 42 90 54 80 52Z';
  const drops = 'M30 64c-3 5-5 8-5 10a5 5 0 0 0 10 0c0-2-2-5-5-10ZM50 70c-3 5-5 8-5 10a5 5 0 0 0 10 0c0-2-2-5-5-10ZM70 64c-3 5-5 8-5 10a5 5 0 0 0 10 0c0-2-2-5-5-10Z';
  pic('ama', [['#C9D8F5', cloud], ['#5AB8FF', drops]], { line: 'M40 38q3 3 6 0M56 38q3 3 6 0' });
}

/* ---------- animals ---------- */
{
  // jagua (dog): head with floppy ears
  const head = 'M26 50C26 30 38 22 50 22C62 22 74 30 74 50C74 68 64 80 50 80C36 80 26 68 26 50Z';
  const earL = 'M30 30C20 28 12 40 16 56C18 64 26 64 28 56C30 48 32 40 30 30Z';
  const earR = 'M70 30C80 28 88 40 84 56C82 64 74 64 72 56C70 48 68 40 70 30Z';
  const snout = E(50, 62, 13, 10);
  pic('jagua', [['#D9A066', head], ['#8C5A3C', earL + earR], ['#F6E2C6', snout]], {
    ink: C(40, 48, 3.6) + C(60, 48, 3.6) + E(50, 57, 4.6, 3.4),
    white: C(41.2, 46.8, 1.3) + C(61.2, 46.8, 1.3),
    line: 'M50 61v4M44 66q6 5 12 0',
    pink: E(50, 72, 3.4, 3.6) + E(33, 58, 3.4, 2) + E(67, 58, 3.4, 2),
  });
}
{
  // mbarakaja (cat)
  const head = 'M24 54C24 38 34 30 50 30C66 30 76 38 76 54C76 70 64 80 50 80C36 80 24 70 24 54Z';
  const ears = 'M28 42L26 16L46 32ZM72 42L74 16L54 32Z';
  pic('mbarakaja', [['#9E9AB8', ears], ['#B8B3D1', head]], {
    pink: 'M31 34L30 22L40 31ZM69 34L70 22L60 31Z' + E(34, 62, 3.6, 2.2) + E(66, 62, 3.6, 2.2),
    ink: C(40, 52, 3.6) + C(60, 52, 3.6) + 'M47 58h6l-3 3.5Z',
    white: C(41.2, 50.8, 1.3) + C(61.2, 50.8, 1.3),
    line: 'M50 61.5v2.5M45 65q2.5 3 5 0q2.5 3 5 0M30 58l-12-2M30 63l-12 2M70 58l12-2M70 63l12 2',
  });
}
{
  // ryguasu (hen)
  const body = 'M24 58C24 42 36 32 50 34C56 24 70 22 74 32C80 36 82 46 76 52C80 64 70 80 50 80C34 80 24 72 24 58Z';
  const comb = 'M60 26C58 18 64 14 67 20C69 13 76 14 75 22C80 20 82 26 78 30Z';
  const wing = 'M34 58C34 50 44 48 50 54C54 60 50 68 42 68C38 68 34 64 34 58Z';
  const beak = 'M78 40L90 44L78 48Z';
  pic('ryguasu', [['#E8463F', comb], ['#FFF6E8', body], ['#F2DCC0', wing], ['#FFB547', beak + 'M44 80l-2 10M56 80l2 10']], {
    ink: C(68, 38, 3.2), white: C(69, 37, 1.2), pink: E(66, 46, 3, 2), line: 'M38 90h8M54 90h8',
  });
}
{
  // vaka (cow)
  const head = 'M28 46C28 30 38 24 50 24C62 24 72 30 72 46C72 56 68 60 68 62L32 62C32 60 28 56 28 46Z';
  const muzzle = RR(30, 56, 40, 26, 13);
  const horns = 'M30 30C22 26 18 18 22 12C26 18 32 20 36 24ZM70 30C78 26 82 18 78 12C74 18 68 20 64 24Z';
  const ears = E(22, 40, 9, 5) + E(78, 40, 9, 5);
  const spot = 'M52 26C60 24 68 30 66 38C62 42 54 40 52 34Z';
  pic('vaka', [['#F2E6C9', horns], ['#FFFFFF', ears], ['#FFFFFF', head], ['#3B2A4A', spot], ['#FFB3C6', muzzle]], {
    ink: C(40, 42, 3.6) + C(60, 42, 3.6) + E(42, 68, 2.4, 3.2) + E(58, 68, 2.4, 3.2),
    white: C(41.2, 40.8, 1.3) + C(61.2, 40.8, 1.3),
    line: 'M44 75q6 4 12 0',
  });
}
{
  // kavaju (horse) — side head
  const head = 'M30 70C24 56 28 34 40 24C48 18 58 18 64 24C72 32 80 48 82 60C84 70 76 78 68 76C62 74 58 68 54 68L44 84L30 84Z';
  const mane = 'M40 24C36 16 44 10 48 18C50 10 58 10 58 18C60 14 66 16 64 24C56 22 46 22 40 24ZM36 30C28 34 26 48 28 60L34 50C34 42 36 36 36 30Z';
  const ear = 'M46 22L44 8L54 18Z';
  pic('kavaju', [['#8C5A3C', mane + ear], ['#C98B5A', head]], {
    ink: C(56, 40, 3.4) + E(74, 66, 2, 2.8),
    white: C(57.2, 38.8, 1.2),
    pink: E(66, 52, 3.4, 2.2),
    line: 'M66 72q4 2 8 0',
  });
}
{
  // guyra (bird) — round little bird
  const body = 'M22 56C22 38 36 28 52 28C66 28 78 38 78 54C78 70 66 80 50 80C34 80 22 72 22 56Z';
  const wing = 'M30 56C34 46 48 46 54 56C50 66 36 68 30 56Z';
  const tail = 'M24 56L8 48L12 62Z';
  const beak = 'M76 48L90 52L76 58Z';
  pic('guyra', [['#3FA7F5', tail], ['#6EC6FF', body], ['#3FA7F5', wing], ['#FFB547', beak + 'M44 80l-2 10M56 80l2 10']], {
    ink: C(64, 46, 3.6), white: C(65.2, 44.8, 1.3), pink: E(64, 56, 3.2, 2), line: 'M38 90h8M54 90h8',
  });
}
{
  // pira (fish)
  const body = 'M20 50C30 30 62 26 78 50C62 74 30 70 20 50Z';
  const tail = 'M74 50L92 34L90 66Z';
  const fin = 'M44 34C48 24 58 26 60 34Z';
  pic('pira', [['#FF9A5B', tail + fin], ['#FFC15B', body]], {
    ink: C(34, 46, 3.6), white: C(35.2, 44.8, 1.3), pink: E(36, 56, 3, 1.8),
    line: 'M24 54q3 2 6 0M50 40q6 10 0 20M60 42q5 8 0 16',
  });
}
{
  // panambi (butterfly)
  const wings = 'M50 46C42 26 18 18 16 34C14 46 30 50 48 50C30 54 18 62 24 74C30 84 46 74 50 56C54 74 70 84 76 74C82 62 70 54 52 50C70 50 86 46 84 34C82 18 58 26 50 46Z';
  const body = RR(46, 34, 8, 38, 4);
  pic('panambi', [['#FF8FC0', wings], ['#4A3A6A', body]], {
    white: C(30, 36, 5) + C(70, 36, 5) + C(32, 66, 3.6) + C(68, 66, 3.6),
    line: 'M48 34C46 26 42 22 38 20M52 34C54 26 58 22 62 20',
    ink: C(38, 20, 2.2) + C(62, 20, 2.2),
  });
}
{
  // kururu (toad)
  const body = 'M16 70C16 50 30 40 50 40C70 40 84 50 84 70C84 78 76 82 50 82C24 82 16 78 16 70Z';
  const eyes = C(34, 40, 11) + C(66, 40, 11);
  pic('kururu', [['#7CC46A', eyes + body]], {
    white: C(34, 40, 6.5) + C(66, 40, 6.5),
    ink: C(35, 41, 3.6) + C(67, 41, 3.6),
    line: 'M34 64q16 12 32 0',
    pink: E(28, 60, 4, 2.4) + E(72, 60, 4, 2.4),
  });
}
{
  // jaguarete (jaguar)
  const ears = C(28, 32, 10) + C(72, 32, 10);
  const head = 'M20 54C20 34 34 26 50 26C66 26 80 34 80 54C80 72 66 82 50 82C34 82 20 72 20 54Z';
  const snout = E(50, 66, 13, 9);
  const spots = C(34, 44, 3) + C(66, 44, 3) + C(50, 36, 3.2) + C(30, 60, 2.6) + C(70, 60, 2.6) + C(42, 32, 2.2) + C(58, 32, 2.2);
  pic('jaguarete', [['#F2B544', ears + head], ['#FFF0D2', snout]], {
    pink: C(28, 32, 4.6) + C(72, 32, 4.6),
    ink: spots + C(41, 52, 3.4) + C(59, 52, 3.4) + 'M45 60h10l-5 5Z',
    white: C(42.2, 50.8, 1.2) + C(60.2, 50.8, 1.2),
    line: 'M50 65v3M44 70q3 3 6 0q3 3 6 0',
  });
}
{
  // tatu (armadillo) — side view
  const shell = 'M18 66C18 44 34 30 54 30C72 30 84 44 84 66Z';
  const head = 'M80 58C86 52 96 54 96 62C96 68 88 70 80 68Z';
  const ear = 'M82 54L80 44L88 52Z';
  const tail = 'M18 64L4 70L18 68Z';
  const legs = RR(26, 64, 10, 12, 4) + RR(64, 64, 10, 12, 4);
  pic('tatu', [['#B79A86', legs + tail + head + ear], ['#C9B2A0', shell]], {
    line: 'M34 34v32M46 31v35M58 31v35M70 35v31M18 52h66',
    ink: C(88, 59, 2.4),
    pink: E(87, 65, 2.4, 1.6),
  });
}
{
  // ka'i (monkey)
  const ears = C(22, 50, 10) + C(78, 50, 10);
  const head = C(50, 50, 30);
  const facePatch = 'M30 52C30 40 40 36 50 42C60 36 70 40 70 52C70 66 62 74 50 74C38 74 30 66 30 52Z';
  pic('ka\'i', [['#8C5A3C', ears + head], ['#F2D2AE', facePatch]], {
    pink: C(22, 50, 5) + C(78, 50, 5) + E(36, 62, 3.4, 2) + E(64, 62, 3.4, 2),
    ink: C(42, 52, 3.4) + C(58, 52, 3.4) + E(47, 60, 1.2, 1.2) + E(53, 60, 1.2, 1.2),
    white: C(43.2, 50.8, 1.2) + C(59.2, 50.8, 1.2),
    line: 'M42 66q8 6 16 0',
  });
}
{
  // ñandu (rhea)
  const body = 'M18 58C18 44 32 38 48 40C58 42 64 48 66 56C66 66 56 72 40 72C26 72 18 66 18 58Z';
  const neck = 'M58 48C62 36 64 24 70 16C74 10 82 12 82 18C82 24 76 26 74 32C70 42 70 52 66 56Z';
  const beak = 'M80 16L92 20L80 22Z';
  const legs = 'M36 72L32 92M50 72L54 92';
  pic('ñandu guasu', [['#B8A68E', body], ['#C9B8A0', neck], ['#FFB547', beak]], {
    ink: C(76, 16, 2.4), white: C(76.8, 15.2, 0.9),
    line: legs + 'M28 92h8M50 92h8M28 56q10-8 22 0',
  });
}
{
  // guasu (deer)
  const head = 'M32 52C32 38 40 30 50 30C60 30 68 38 68 52C68 66 60 80 50 80C40 80 32 66 32 52Z';
  const ears = 'M34 40C24 40 16 34 18 30C24 28 32 32 36 36ZM66 40C76 40 84 34 82 30C76 28 68 32 64 36Z';
  const antlers = 'M42 30C40 22 36 18 30 16M38 22L32 24M58 30C60 22 64 18 70 16M62 22L68 24';
  pic('guasu', [['#B9773F', ears], ['#D08F55', head], ['#FFF0D2', E(50, 68, 9, 8)]], {
    ink: C(42, 50, 3.4) + C(58, 50, 3.4) + E(50, 64, 3.6, 2.6),
    white: C(43.2, 48.8, 1.2) + C(59.2, 48.8, 1.2) + C(44, 40, 1.8) + C(56, 40, 1.8) + C(50, 36, 1.6),
    line: antlers + 'M46 71q4 3 8 0',
    pink: E(37, 60, 3, 1.8) + E(63, 60, 3, 1.8),
  });
  PICS.guasu.lineW = 3.4;
}

/* ---------- people ---------- */
function person(key, skin, hair, shirt, o = {}) {
  const head = o.head || C(50, 42, 20);
  const body = o.body || 'M22 92C22 72 34 64 50 64C66 64 78 72 78 92Z';
  let hairD = o.hair || 'M30 40C28 24 40 18 50 18C62 18 72 24 70 40C64 32 54 28 44 32C40 34 34 36 30 40Z';
  const f = o.glasses ? behindGlasses(o.eyes || 44) : face(50, o.eyes || 44, 0.85);
  const layers = [];
  if (o.back) layers.push([hair, o.back]);
  layers.push([shirt, body]);
  layers.push([skin, head]);
  layers.push([hair, hairD]);
  if (o.extra) layers.push(o.extra);
  pic(key, layers, { ...f, ink: f.ink + (o.moustache || ''), white: f.white + (o.white || ''), pink: o.pink || f.pink, line: (o.moustache || o.white ? '' : f.line) + (o.line || '') });
}
/* the face behind round glasses: an eye in the middle of each glass, the mouth and the cheeks under them. A line across
   the eyes was no glasses: at 84 px it was a frown, or a lid half shut */
function behindGlasses(y) {
  return { ink: C(43, y, 2.6) + C(57, y, 2.6), white: '', pink: E(37.6, y + 9.6, 2.4, 1.7) + E(62.4, y + 9.6, 2.4, 1.7), line: C(42.4, y, 6.6) + C(57.6, y, 6.6) + `M46 ${n(y + 10.4)}q4 3.4 8 0`, lineW: 2.4 };
}
/* sy and ru: at 48 px a grown woman and a grown man, not a sister and a brother. She has long hair down her back and
   earrings; he a broad jaw, a moustache thicker than his eyes, over the mouth, and shoulders as wide as the picture.
   The grandparents are old at first sight: white hair, and on him eyebrows and a moustache as white, on her a bun and
   round glasses. The teacher has her blackboard (mbo'ehára, with the school) */
person('sy', '#E0A47A', '#3B2A4A', '#FF8FAB', {
  back: 'M50 21C35 21 27.6 30 26 43C24.2 58 21 69.4 14.4 78C10.6 84.4 14.8 90 22 90H78C85.2 90 89.4 84.4 85.6 78C79 69.4 75.8 58 74 43C72.4 30 65 21 50 21Z',
  hair: 'M29.4 46C25 29 35 17.6 50 17.6C65 17.6 75 29 70.6 46C67.6 43.6 66.4 40 66 36.4C59 35.4 53.6 32.4 50 28.4C46.4 32.4 41 35.4 34 36.4C33.6 40 32.4 43.6 29.4 46Z',
  extra: ['#FFD34E', C(27, 56.4, 4.6) + C(73, 56.4, 4.6)],
});
person('ru', '#C98B5A', '#2A1B3D', '#6EC6FF', {
  head: 'M29.6 40C29.6 27 38 21 50 21C62 21 70.4 27 70.4 40V47C70.4 57.6 62 63.8 50 63.8C38 63.8 29.6 57.6 29.6 47Z',
  body: 'M5 92C5 74.8 23 65.4 50 65.4C77 65.4 95 74.8 95 92Z',
  hair: 'M28.6 41C26 25.6 36 17.4 50 17.4C64 17.4 74 25.6 71.4 41C69 39 67.6 35 66.8 31C58 28.2 42 28.2 33.2 31C32.4 35 31 39 28.6 41Z',
  eyes: 40.6, moustache: 'M50 50C46.6 46.8 41.6 47.2 40 51.8C39.4 53.4 38.8 53.8 38 54C40.8 57.8 47.4 57.2 50 53.8C52.6 57.2 59.2 57.8 62 54C61.2 53.8 60.6 53.4 60 51.8C58.4 47.2 53.4 46.8 50 50Z',
  line: 'M40.6 66.6L50 76L59.4 66.6', pink: E(35.8, 47.4, 2.8, 1.9) + E(64.2, 47.4, 2.8, 1.9),
});
person('jarýi', '#E0A47A', '#E8E4F2', '#B48CFF', {
  back: 'M50 24C42 24 38.4 18 38.4 13C38.4 6.6 43.6 2.6 50 2.6C56.4 2.6 61.6 6.6 61.6 13C61.6 18 58 24 50 24ZM50 21C35 21 28 30 27.6 42C27.4 54 28 60 34 62H66C72 60 72.6 54 72.4 42C72 30 65 21 50 21Z',
  hair: 'M28.6 45C25 28 34 17.6 50 17.6C66 17.6 75 28 71.4 45C68 42 66.6 37 66 33.6C58.6 33.4 53 31 50 27.4C47 31 41.4 33.4 34 33.6C33.4 37 32 42 28.6 45Z',
  glasses: true,
});
person('ramói', '#C98B5A', '#E8E4F2', '#7CC46A', {
  hair: 'M29.2 46C25.4 41 25.6 31 31.6 25C36.4 20.2 43 17.4 50 17.4C57 17.4 63.6 20.2 68.4 25C74.4 31 74.6 41 70.8 46C69.4 41.6 68.6 37 65.6 32.6C56 29.4 44 29.4 34.4 32.6C31.4 37 30.6 41.6 29.2 46Z',
  white: 'M50 52.2C46.4 48.2 40.6 48.8 38 54.8C41.6 58.2 47.2 58.2 50 55.6C52.8 58.2 58.4 58.2 62 54.8C59.4 48.8 53.6 48.2 50 52.2Z' + inked('M39 37.6Q43 34.8 46.8 37M61 37.6Q57 34.8 53.2 37', 3.6),
  pink: E(36.2, 48.8, 2.6, 1.8) + E(63.8, 48.8, 2.6, 1.8),
});
/* The child of mitã, and of the other pictures that show one (greeting, thanking, asked its name, six years old, in
   first grade, eating, walking): a round head big for its shoulders, a mop of hair combed to one side that is neither a
   girl's nor a boy's, a wide smile, a yellow shirt. Each head of hair is drawn for a head of radius 20 centred on
   (50, 42), as the grown-ups' are, and put on another head by hairOn(); flip combs it the other way */
const HAIR = {
  mop: 'M28.5 49C24.5 38 26.5 25 36 19.5C44 14.5 58 14.5 65 20.5C74 27 75.5 38 71.5 49C68.5 46 67 41 66.5 36C62.5 35.5 59 33.5 56.5 30.5C50.5 36.5 42 39 33.5 38.5C33 42.5 31.5 46.5 28.5 49Z',
  /* straight, down to the jaw (another child) */
  long: 'M28 60C22 46 23 26 36 19C44 14.5 56 14.5 64 19C77 26 78 46 72 60C67 58 66 47 66 37C58 36 52 34 48 30C45 35 40 37.5 34 38C34 47 33 58 28 60Z',
  /* gathered in a low bun on top (a grown-up) */
  bun: 'M29 45C25.6 27 36 17.4 44.4 17.2C42.6 9.4 57.4 9.4 55.6 17.2C64 17.4 74.4 27 71 45C68.6 41.6 67 38 66.2 34.4C59 33.6 53.4 31.6 50 28C46.6 31.6 41 33.6 33.8 34.4C33 38 31.4 41.6 29 45Z',
  /* the mop on a head seen half from behind, looking back over its left shoulder */
  back: 'M30.6 41C27 30 30.5 21 39 17.2C47 13.6 60 14.4 67.4 20.4C76.6 28 78.4 41 74.6 51C72.2 57.4 67 61 60.6 61.6C62.4 56.6 62.8 51.4 61.8 46.8C63.4 42.6 62.8 38 60.6 34.2C52 38 41 38.6 30.6 41Z',
};
function hairOn(kind, cx, cy, r, flip) {
  const s = r / 20, sx = flip ? -s : s;
  return W(PATH.move(T(HAIR[kind]), { sx, sy: s, tx: cx - 50 * sx, ty: cy - 42 * s }));
}
/* its face, for a head of radius r: the eyes, the cheeks and the smile, larger for the head than face()'s so that they
   hold at 48 px; dx turns it to a side, dy lowers it, m is half the smile's width (all for a head of radius 13). A
   cheek stays inside the head's outline, and between long hair (side: how far from the middle the hair begins, in
   radii), for it is drawn over both. The radii have one decimal, as the paths do: a circle's two halves must meet */
function kidFace(cx, cy, r, o = {}) {
  const k = r / 13, x = cx + (o.dx || 0) * k, y = cy + (o.dy === undefined ? 1.8 : o.dy) * k, m = (o.m || 3) * k;
  const e = 4.7 * k, er = n(Math.max(1.7, 2.05 * k)), cy2 = y + 3.7 * k, most = Math.min(Math.sqrt(r * r - (cy2 - cy) * (cy2 - cy)), (o.side || 1) * r) - 2.2 * k - 1.6;
  const cheek = (to) => E(cx + Math.max(-most, Math.min(most, x + to - cx)), cy2, n(2.2 * k), n(1.4 * k));
  return {
    ink: C(x - e, y, er) + C(x + e, y, er),
    pink: cheek(-e - 2.6 * k) + cheek(e + 2.6 * k),
    line: `M${n(x - m)} ${n(y + 4.4 * k)}q${n(m)} ${n(2.6 * k)} ${n(2 * m)} 0`,
  };
}
/* a mouth open in a laugh, in ink, instead of the smile: w to each side of cx, h deep. For who says something out loud */
const laugh = (cx, cy, w, h) => `M${n(cx - w)} ${n(cy)}Q${n(cx)} ${n(cy + 1.2)} ${n(cx + w)} ${n(cy)}C${n(cx + w)} ${n(cy + h * 1.25)} ${n(cx - w)} ${n(cy + h * 1.25)} ${n(cx - w)} ${n(cy)}Z`;
/* its shoulders, when the rest of it is out of the picture: w to each side of x, from top down to foot */
const bust = (x, top, w, foot) => {
  const y = top + (foot - top) * 0.4;
  return `M${n(x - w)} ${n(foot)}C${n(x - w)} ${n(y)} ${n(x - 0.66 * w)} ${n(top)} ${n(x)} ${n(top)}C${n(x + 0.66 * w)} ${n(top)} ${n(x + w)} ${n(y)} ${n(x + w)} ${n(foot)}Z`;
};
/* all of it, standing, h tall, on foot, centred on cx: a picture of four fills (its skin is one, under its clothes), so
   that a scene has two left. Its smile is ink, which grows and shrinks with it: a picture's lines are all as thick as
   its lineW */
function wholeKid(cx, foot, h) {
  const s = h / 76, m = { s, tx: cx - 50 * s, ty: foot - 96 * s }, put = (d) => W(PATH.move(typeof d === 'string' ? T(d) : d, m));
  const limb = (d, w) => put(stroke(d, w)), shoe = (x) => E(x * s + m.tx, 93.2 * s + m.ty, n(5.4 * s), n(3 * s));
  const hy = 39.2 * s + m.ty, r = 14 * s, f = kidFace(cx, hy, r, { m: 3.3, dy: 2 });
  return {
    f: [
      { fill: '#E0A47A', d: C(cx, hy, r) + limb('M62 58L70 71.4', 6.6) + limb('M38 58L30 71.4', 6.6) + limb('M44.2 77L43.6 91', 7) + limb('M55.8 77L56.4 91', 7) },
      { fill: '#3FA7F5', d: put('M39 70.4H61L62 82H51.8L50 77.6L48.2 82H38Z') },
      { fill: '#FFD34E', d: put('M43 51.3A14 14 0 0 0 57 51.3C62 51.9 65 53 66.6 56.4L70.4 63.8L63 67.4L60.4 62.8L61 72.4H39L39.6 62.8L37 67.4L29.6 63.8L33.4 56.4C35 53 38 51.9 43 51.3Z') },
      { fill: '#3B2A4A', d: hairOn('mop', cx, hy, r) },
    ],
    pink: f.pink, white: '', ink: f.ink + shoe(42.6) + shoe(57.4) + inked(f.line, Math.min(2.5, 3.1 * s)), line: '',
  };
}
{
  /* mitã: a child of five or six, whole and on its feet. sy and ru, always dealt beside it, are head and shoulders: what
     says «child» is a body that all fits, its head two thirds of theirs. Smaller, or with short legs, it is a baby */
  const k = wholeKid(50, 96.6, 69);
  pic('mitã', k.f.map((l) => [l.fill, l.d]), k);
}

/* ---------- food ---------- */
{
  // chipa: ring bread
  const ring = 'M14 54C14 36 32 26 50 26C68 26 86 36 86 54C86 72 68 80 50 80C32 80 14 72 14 54ZM34 54C34 60 42 64 50 64C58 64 66 60 66 54C66 48 58 44 50 44C42 44 34 48 34 54Z';
  pic('chipa', [['#F2C27A', ring]], {
    white: E(30, 40, 6, 3) + E(64, 36, 5, 2.4),
    line: 'M22 62q4 2 8 0M70 66q4 2 8 0M44 72q4 2 8 0',
  });
  PICS.chipa.evenodd = true;
}
{
  // mandi'o (cassava root)
  const root = 'M14 64C10 56 18 46 30 42C50 36 70 30 84 34C92 36 92 46 84 50C70 58 50 66 30 70C22 72 16 70 14 64Z';
  const cut = E(16, 60, 6, 8);
  pic('mandi\'o', [['#9C6A45', root], ['#FFF6E2', cut]], { line: 'M40 44l4 20M58 38l3 20M74 34l2 16', white: '' });
}
{
  // avati (corn)
  const husk = 'M50 92C36 80 28 62 32 44C38 56 44 66 50 72C56 66 62 56 68 44C72 62 64 80 50 92Z';
  const cob = 'M50 76C38 70 34 50 38 30C40 18 46 10 50 10C54 10 60 18 62 30C66 50 62 70 50 76Z';
  let kern = '';
  for (let y = 22; y < 70; y += 9) for (let x = 42; x <= 58; x += 8) kern += `M${x} ${y}h0.1`;
  pic('avati', [['#FFD34E', cob], ['#7CC46A', husk]], { line: kern + 'M44 26v40M50 18v52M56 26v40' });
  PICS.avati.lineW = 2;
}
{
  // y (water): a drop with a face
  const drop = 'M50 10C40 30 24 46 24 62C24 78 36 88 50 88C64 88 76 78 76 62C76 46 60 30 50 10Z';
  const f = face(50, 62, 0.9);
  pic('y', [['#5AB8FF', drop]], { ...f, white: f.white + E(36, 56, 3, 6) });
}
{
  // kamby (milk): glass of milk
  const glass = 'M28 18L72 18L66 88L34 88Z';
  const milk = 'M31 40L69 40L66 88L34 88Z';
  pic('kamby', [['#E6F3FF', glass], ['#FFFFFF', milk]], { line: 'M31 40q10 5 19 0q10-5 19 0', white: RR(36, 46, 5, 30, 2.5) });
}
{
  // mbujape (bread loaf)
  const loaf = 'M14 70C10 52 22 36 50 36C78 36 90 52 86 70C84 76 78 78 50 78C22 78 16 76 14 70Z';
  pic('mbujape', [['#E5A15A', loaf]], { line: 'M32 48l8 12M46 44l8 14M60 46l8 12', white: E(30, 46, 6, 3) });
}
{
  // narã (orange)
  const fruit = C(50, 56, 30);
  const leaf = 'M52 26C56 14 70 12 74 16C70 26 60 28 52 26Z';
  pic('narã', [['#7CC46A', leaf], ['#FF9A3D', fruit]], { white: E(38, 44, 6, 4), line: 'M50 26v-6', ink: C(46, 60, 1.2) + C(58, 66, 1.2) + C(60, 50, 1.2) });
}
{
  // pakova (banana)
  const b = 'M16 40C24 70 56 84 82 66C88 62 86 56 80 58C58 68 34 60 24 38C22 34 14 34 16 40Z';
  pic('pakova', [['#FFD34E', b]], { line: 'M20 40C28 60 50 70 76 62', ink: 'M80 58L88 54L86 62Z' });
}
{
  // mbeju (round flat cake)
  const cake = E(50, 58, 38, 18);
  const top = E(50, 52, 38, 18);
  pic('mbeju', [['#E5C08A', cake], ['#F7DFB0', top]], { ink: C(36, 50, 1.4) + C(52, 46, 1.4) + C(64, 54, 1.4) + C(44, 58, 1.4), line: 'M28 46q6-6 12-4' });
}

/* ---------- nature ---------- */
{
  const petals = C(50, 26, 12) + C(70, 40, 12) + C(64, 62, 12) + C(36, 62, 12) + C(30, 40, 12);
  const stem = 'M48 70h4v24h-4Z';
  const leaf = 'M52 84C60 74 72 74 76 78C70 86 60 88 52 84Z';
  const f = face(50, 46, 0.6);
  pic('yvoty', [['#7CC46A', stem + leaf], ['#FF8FC0', petals], ['#FFD34E', C(50, 46, 12)]], f);
}
{
  const trunk = 'M44 60h12v32H44Z';
  const crown = 'M50 8C66 8 76 20 74 32C86 36 88 54 76 60C72 70 58 72 50 66C42 72 28 70 24 60C12 54 14 36 26 32C24 20 34 8 50 8Z';
  pic('yvyra', [['#9C6A45', trunk], ['#5CB85C', crown]], { white: E(36, 26, 5, 3) + E(60, 22, 4, 2.4), ink: C(36, 44, 2.6) + C(62, 40, 2.6) + C(48, 54, 2.6) });
}
{
  // óga (house)
  const wall = 'M22 46h56v44H22Z';
  const roof = 'M14 50L50 14L86 50Z';
  const door = RR(42, 62, 16, 28, 6);
  const win = RR(28, 56, 10, 10, 2) + RR(62, 56, 10, 10, 2);
  pic('óga', [['#FFF0D2', wall], ['#E8463F', roof], ['#9C6A45', door], ['#9FD8FF', win]], { ink: C(54, 77, 1.6) });
}
/* The school a child of the countryside walks to: long and low, of one floor, a wide roof, two classroom doors and a
   window between them, all in a row, and in front, on its pole, the flag. With a tower it is a church or a castle, with
   one door under a gable a house (óga), and with lines down its roof the awning of a shop. In mbo'ehao it is the whole
   picture; in jaha, small and without the window, where the two are going. The flag's white is a band laid over the red
   and the blue, from the pole to the outline (a picture's outlines do not grow with it) */
const SCHOOL = {
  RED: '#E8463F', BLUE: '#3F6FD0', WALL: '#FFF0D2',
  wall: 'M20.6 63H93V95.6H20.6Z', roof: 'M15.4 64L27 44.6H86.4L98 64Z', doors: (...xs) => xs.map((x) => RR(x, 71, 13, 24.6, 1.8)).join(''), window: RR(50.6, 71.6, 12.4, 12.4, 1.8),
  red: 'M7.6 4H55V19H7.6Z', blue: 'M7.6 19H55V34H7.6Z', white: (from, to) => `M${n(from)} 14H${n(to)}V24H${n(from)}Z`, ring: C(31.8, 19, 3.4),
  pole: (w) => inked(`M7.5 ${n(1.8 + w / 2)}V${n(97.6 - w / 2)}`, w),
};
/* The door of a house, in its wall, with its frame and its step: shut in okẽ, knocked at in ikatu-ike, pulled open in
   eipe'a; in tereguahẽ, in the same colours, somebody stands in it. The wall comes down to the ground at both its
   sides. Moved by dx, the door is at the right end of the wall, whose corner is then the frame's, and leaves the left
   to who comes */
const DOOR = {
  WALL: '#9ED9C4', FRAME: '#FFF6E6', WOOD: '#B9773F', PANEL: '#DE9E5C', GOLD: '#FFD34E', LIGHT: '#FFE58A', dx: 16.4,
  wall: 'M3 92V20A17 17 0 0 1 20 3H80A17 17 0 0 1 97 20V92A5 5 0 0 1 92 97H8A5 5 0 0 1 3 92Z',
  frame: (dx) => `M${n(20 + dx)} 89V17A6 6 0 0 1 ${n(26 + dx)} 11H${dx ? '94.4A17 17 0 0 1 97 20V89' : '74A6 6 0 0 1 80 17V89'}ZM${n(14 + dx)} 97V89H${dx ? '97V92A5 5 0 0 1 92 97' : '86V97'}Z`,
  leaf: (dx) => `M${n(27.6 + dx)} 89V19.6H${n(72.4 + dx)}V89Z`,
  panels: (dx) => RR(36 + dx, 27.8, 28, 16.2, 2.6) + RR(36 + dx, 64.6, 28, 16.2, 2.6),
  handle: (dx) => C(62.8 + dx, 54.2, 5.4),
};
pic("mbo'ehao", [[SCHOOL.WALL, SCHOOL.wall], [SCHOOL.RED, SCHOOL.roof + SCHOOL.red], [SCHOOL.BLUE, SCHOOL.blue], ['#9C6A45', SCHOOL.doors(28, 72.6)], ['#9FD8FF', SCHOOL.window]],
  { white: SCHOOL.white(9.6, 53.7), ink: SCHOOL.pole(4.8), line: SCHOOL.ring, lineW: 2.6 });
{
  // kuatiañe'ẽ (book)
  const left = 'M12 26C24 22 38 22 50 30V84C38 76 24 76 12 80Z';
  const right = 'M88 26C76 22 62 22 50 30V84C62 76 76 76 88 80Z';
  pic('aranduka', [['#FFFFFF', left + right], ['#6EC6FF', 'M8 82C24 78 38 80 50 88C62 80 76 78 92 82V88C76 84 62 86 50 94C38 86 24 84 8 88Z']], {
    line: 'M20 38c8-2 16-1 22 3M20 48c8-2 16-1 22 3M20 58c8-2 16-1 22 3M58 41c6-4 14-5 22-3M58 51c6-4 14-5 22-3M58 61c6-4 14-5 22-3',
  });
}
{
  // haiha (pencil), diagonal
  const body = 'M22 70L66 26L78 38L34 82Z';
  const tip = 'M22 70L34 82L14 88Z';
  const eraser = 'M66 26L72 20C76 16 82 22 84 24C86 28 82 32 78 38Z';
  pic('haiha', [['#FFD34E', body], ['#F2C27A', tip], ['#FF8FAB', eraser]], { ink: 'M14 88L18 78L24 84Z', line: 'M28 76L72 32' });
}
{
  // apyka (chair)
  const seat = RR(24, 50, 52, 10, 3);
  const back = RR(24, 14, 10, 40, 3);
  const legs = RR(26, 58, 8, 32, 2) + RR(66, 58, 8, 32, 2);
  pic('apyka', [['#B9773F', legs + back], ['#D08F55', seat]], { line: 'M30 22v20' });
}
{
  // pelota
  const ball = C(50, 52, 34);
  pic('pelota', [['#FFFFFF', ball]], {
    ink: 'M50 38L61 46L57 59L43 59L39 46Z',
    line: 'M50 38V18M61 46L80 40M57 59L68 76M43 59L32 76M39 46L20 40',
  });
}

/* ---------- greetings and ideas ---------- */
function hand(cx, cy, s, fill) {
  // an open hand, palm facing us, fingers up
  const d = `M${cx - 16 * s} ${cy + 20 * s}C${cx - 22 * s} ${cy + 6 * s} ${cx - 26 * s} ${cy - 4 * s} ${cx - 22 * s} ${cy - 8 * s}C${cx - 18 * s} ${cy - 12 * s} ${cx - 14 * s} ${cy - 6 * s} ${cx - 12 * s} ${cy - 2 * s}` +
    `L${cx - 12 * s} ${cy - 22 * s}C${cx - 12 * s} ${cy - 28 * s} ${cx - 4 * s} ${cy - 28 * s} ${cx - 4 * s} ${cy - 22 * s}L${cx - 4 * s} ${cy - 26 * s}C${cx - 4 * s} ${cy - 32 * s} ${cx + 4 * s} ${cy - 32 * s} ${cx + 4 * s} ${cy - 26 * s}` +
    `L${cx + 4 * s} ${cy - 23 * s}C${cx + 4 * s} ${cy - 29 * s} ${cx + 12 * s} ${cy - 29 * s} ${cx + 12 * s} ${cy - 23 * s}L${cx + 12 * s} ${cy - 16 * s}C${cx + 12 * s} ${cy - 21 * s} ${cx + 19 * s} ${cy - 21 * s} ${cx + 19 * s} ${cy - 16 * s}` +
    `L${cx + 19 * s} ${cy + 4 * s}C${cx + 19 * s} ${cy + 18 * s} ${cx + 10 * s} ${cy + 26 * s} ${cx} ${cy + 26 * s}C${cx - 8 * s} ${cy + 26 * s} ${cx - 13 * s} ${cy + 24 * s} ${cx - 16 * s} ${cy + 20 * s}Z`;
  return d;
}
{
  /* maitei: «¡hola!»: a child, near us, laughs and waves one big hand. Head and shoulders, and nothing behind it: who
     greets under the low sun is ndeka'aru, who goes off is jajotopáta. Another child than theirs, the long-haired one */
  const x = 30.6, y = 55, r = 19, f = kidFace(x, y, r, { dx: 0.8, dy: 1.4, side: 0.74 });
  const body = weld('M6 97.6C6.4 82 16 75.6 30.6 75.6C40 75.6 45 79 48 85V97.6Z', stroke('M44 91.4C61 91.6 71.4 75 73.4 48', 12.4));
  pic('maitei', [['#3FA7F5', body], ['#E0A47A', C(x, y, r) + fuse(...openHand(73.6, 33.6, 1.9, 8, -1))], ['#3B2A4A', hairOn('long', x, y, r)]],
    { ink: f.ink + laugh(x + 1.2, y + 7.6, 6.4, 7.4), pink: f.pink, line: 'M55.6 5.4Q50.6 9.6 49.2 16.6M94.2 9Q98 15.4 97 23', lineW: 4.4 });
}
{
  // iporã: thumbs up
  const d = 'M30 48h12l10-22c2-6 12-4 12 4l-2 14h16c6 0 10 6 8 12l-6 22c-2 5-6 8-11 8H42c-2 0-4-1-5-2H30Z';
  pic('iporã', [['#F2C08F', d], ['#6EC6FF', RR(16, 46, 18, 44, 5)]], { line: 'M62 60h18M60 72h16', white: '' });
}
{
  /* aguyje: «gracias»: a child hugs the present it was given, its eyes shut with joy, and says a heart. In its arms, for
     two hands that hold a present out are giving it; and the present as well as the heart, which alone says «te quiero» */
  const x = 32.6, y = 38, f = kidFace(x, y, 15.6, { dx: 1.2, m: 3.4 }), glad = (ex) => `M${n(ex - 2.6)} ${n(y + 3.2)}q2.6 -3.9 5.2 0`;
  const bow = 'M32.6 67C25.2 67 17.2 63 18.8 57.6C20.6 53 29 56 32.6 67C36.2 56 44.6 53 46.4 57.6C48 63 40 67 32.6 67Z';
  const heart = PATH.move(T('M50 86C30 72 12 58 12 38C12 24 22 16 32 16C40 16 46 20 50 28C54 20 60 16 68 16C78 16 88 24 88 38C88 58 70 72 50 86Z'), { s: 0.38, tx: 58, ty: 4.4 });
  const bub = 'M68 2.6H86.4C93.4 2.6 97.4 6.6 97.4 13.6V31.4C97.4 38.4 93.4 42.4 86.4 42.4H73L58.4 52.4L61 41C58.4 39 56.6 35.6 56.6 31.4V13.6C56.6 6.6 61 2.6 68 2.6Z';
  pic('aguyje', [['#FFD34E', bust(x, 56, 27, 98)], ['#3FA7F5', RR(14.2, 67, 37, 28, 3)], ['#FFFFFF', bub], ['#FF6F91', 'M28.6 67H36.6V95H28.6Z' + bow + W(heart)],
    ['#E0A47A', C(x, y, 15.6) + inked('M7.6 77C8.6 85 13.6 87.4 24 85.4', 8.8) + inked('M57.6 77C56.6 85 51.6 87.4 41.2 85.4', 8.8)], ['#3B2A4A', hairOn('mop', x, y, 15.6)]],
  { pink: f.pink, line: f.line + glad(x - 4.4) + glad(x + 7.4), white: E(71.8, 18, 3, 2) });
}
/* an open hand, its fingers spread, as subpaths for fuse(): (x, y) the middle of the palm, k its size, deg where the
   middle finger points (0 is up, clockwise), and the thumb's side (-1 left, 1 right). hand() has them together: the hand
   that asks leave, that gives, that is po */
function openHand(x, y, k, deg, side) {
  const finger = (t, l, w) => {
    const a = ((deg + t) * Math.PI) / 180;
    return stroke(`M${x} ${y}L${x + l * k * Math.sin(a)} ${y - l * k * Math.cos(a)}`, w * k);
  };
  return [C(x, y, 5.8 * k), finger(-27, 10.9, 5), finger(0, 11.5, 5), finger(27, 10.9, 5), finger(78 * side, 9.6, 4.8)];
}
{
  /* jajotopáta: «¡nos vemos!»: a child walks off to the right, its bag on its back, and looks round to wave. Seen from
     the side: from behind, at 48 px, the bag was on its tummy and it was arriving. One alone, for whoever looks at it
     is the one who stays: with both in the picture nobody saw that one was leaving */
  const x = 57, y = 27, r = 14.6, f = kidFace(x, y, r, { dx: -3.4, dy: 2, m: 2.8 });
  const shirt = weld('M47.4 73C46.4 60 47.4 48 51 42H62.6C67 48 68.4 60 67.6 73Z', stroke('M53 50C42 49.6 31 44 25.4 32', 9), stroke('M62 52L74 61', 8));
  const legs = weld(stroke('M55 71L45 86', 9.4), stroke('M60 71L70.4 85', 9.4), 'M47.6 66H67.6V75H47.6Z');
  pic('jajotopáta', [['#8FD07A', 'M3 87.4C24 83.6 66 83.6 97 88V93.4A4 4 0 0 1 93 97.4H7A4 4 0 0 1 3 93.4Z'], ['#E8463F', RR(29, 49, 22, 25, 7)], ['#3FA7F5', legs], ['#FFD34E', shirt],
    ['#E0A47A', C(x, y, r) + fuse(...openHand(22.6, 21, 1.34, -14, 1)) + C(77.6, 63.4, 4.8)], ['#3B2A4A', hairOn('back', x, y, r)]],
  { ink: f.ink + E(42, 90.2, 6.6, 3.4) + E(74, 89.2, 6.6, 3.4), pink: f.pink, line: f.line });
}
{
  /* tereguahẽ: «¡bienvenidos!»: the door is open, its leaf turned in to the left, full of light, and a grown-up stands
     in it, her arms wide and low for a hug, and the child who comes, seen from behind, runs to her with its own arms
     out. It is a step to the right of her, for she must be seen down to the ground. Alone in the picture she shrugged,
     or let nobody pass. She is not sy: her hair is up */
  const x = 46.6, y = 33, r = 12.4, f = kidFace(x, y, r, { dx: 0.8, dy: 1.2 });
  const dress = weld('M33.2 97.6C33.2 87.4 35 73.4 37.4 58.4L40 42.4H53.2L55.8 58.4C58.2 73.4 60 87.4 60 97.6Z', stroke('M40.6 51.4C35.6 54.4 36.6 55.6 30.6 60.6', 9.4), stroke('M52.6 51.4C57.6 54.4 60 51.4 66 57', 9.4));
  const cx = 61, kid = weld(bust(cx, 87.2, 14, 98), stroke('M53 94L44.6 83', 7.4), stroke('M69 94L77.4 83', 7.4));
  /* its hair, cut short over the neck */
  const nape = 'M50.2 75A10.8 10.8 0 0 1 71.8 75C71.8 81.5 68.6 83.9 61 83.9C53.4 83.9 50.2 81.5 50.2 75Z';
  pic('tereguahẽ', [[DOOR.WALL, 'M2.6 97.6V16A13.4 13.4 0 0 1 16 2.6H84A13.4 13.4 0 0 1 97.4 16V97.6Z'], [DOOR.LIGHT, 'M10 97.6V8.6H91.4V97.6Z'], [DOOR.WOOD, 'M10 8.6L17 13.8V92.6L10 97.6Z'], ['#FF7A59', dress],
    ['#E0A47A', C(x, y, r) + fuse(...openHand(26, 58.2, 1, -62, 1)) + fuse(...openHand(70.4, 54.2, 1, 58, -1)) + C(cx - 18.6, 78.4, 4.8) + C(cx + 18.6, 78.4, 4.8) + RR(cx - 4.4, 80.4, 8.8, 10.8, 1)], ['#3FA7F5', kid]],
  { ink: f.ink + laugh(x + 0.8, y + 5.4, 4.6, 5.2) + hairOn('bun', x, y, r) + nape, pink: f.pink });
}
{
  // ko'ẽ (dawn): sun rising behind a hill
  const sun = C(50, 62, 22);
  const hill = 'M2 70C24 56 42 60 52 66C64 58 84 56 98 66V98H2Z';
  let rays = '';
  for (let i = 0; i < 5; i++) { const a = Math.PI + (i + 0.5) * Math.PI / 5; rays += `M${n(50 + Math.cos(a) * 28)} ${n(62 + Math.sin(a) * 28)}L${n(50 + Math.cos(a) * 38)} ${n(62 + Math.sin(a) * 38)}`; }
  pic("ko'ẽ", [['#FFD34E', sun], ['#7CC46A', hill]], { line: rays, ink: C(43, 54, 2.6) + C(57, 54, 2.6), pink: '' });
  PICS["ko'ẽ"].lineW = 4;
}
{
  // ka'aru (afternoon): orange sun low, over water
  const sun = C(50, 56, 22);
  const sea = 'M2 66h96v32H2Z';
  pic("ka'aru", [['#FF9A3D', sun], ['#7FB2F0', sea]], { line: 'M14 76h20M44 80h26M66 88h18M22 90h16', ink: '', white: '' });
}
{
  // pyhare (night): moon and stars on a dark round sky
  const sky = C(50, 50, 42);
  const moon = 'M60 22C46 24 36 36 38 52C40 66 52 76 66 74C58 70 52 60 52 48C52 38 56 28 60 22Z';
  pic('pyhare', [['#2E2272', sky], ['#FFE7A3', moon], ['#FFD34E', STAR(72, 34, 7) + STAR(30, 66, 5) + STAR(74, 64, 4)]], {});
}
/* ---------- greetings of the day («Mba'éichapa neko'ẽ?», «Mba'éichapa ndeka'aru?», «Tandepyhare porãite») ----------
   What people say to each other, dealt together: a child who wakes, one who greets, one who sleeps, and each has its own
   sky, light blue, orange or dark, which is what is seen first at 48 px. Not the times of day (ko'ẽ, ka'aru, pyhare),
   where there is a sky and nobody. The bed is one and the same */
{
  const DAWN = '#BFE6FF', DUSK = '#FFCF9A', NIGHT = '#33277F', SKIN = '#E0A47A', DARK = '#3B2A4A', BLUE = '#3FA7F5', WOOD = '#B9773F';
  /* the room's sky, as wide as the bed, which hides its lower edge */
  const sky = 'M3 88V23C3 10 11 3 24 3H76C89 3 97 10 97 23V88Z';
  const bed = 'M2.6 49.4A4.4 4.4 0 0 1 7 45H9.2A4.4 4.4 0 0 1 13.6 49.4V80H86.4V64.4A4.4 4.4 0 0 1 90.8 60H93A4.4 4.4 0 0 1 97.4 64.4V94A3.4 3.4 0 0 1 94 97.4H89.8A3.4 3.4 0 0 1 86.4 94V91.4H13.6V94A3.4 3.4 0 0 1 10.2 97.4H6A3.4 3.4 0 0 1 2.6 94Z';
  {
    /* neko'ẽ: it sits up in bed and stretches, and the sun is up in the window's sky. An arm is a sleeve, a bare
       forearm and a fist, away from the head: two fists on it were a bear's ears. The sun is up where tandepyhare has
       the moon: at the foot of the bed it was a ball on the blanket */
    const x = 35, y = 43, r = 13.2, f = kidFace(x, y, r, { dx: 0.4, dy: 1.2 }), sun = [78.4, 29.6];
    const ray = (deg) => { const a = (deg * Math.PI) / 180, at = (d) => n(sun[0] + d * Math.cos(a)) + ' ' + n(sun[1] + d * Math.sin(a)); return inked(`M${at(15.8)}L${at(18.4)}`, 4); };
    const arm = (s) => {
      const [ex, ey, hx, hy] = [x + s * 18.4, y + 12.6, x + s * 21.6, y - 18.4], ax = ex + 0.16 * (hx - ex), ay = ey + 0.16 * (hy - ey), d = Math.hypot(hx - ax, hy - ay), px = (3.5 * (hy - ay)) / d, py = (3.5 * (hx - ax)) / d;
      return { sleeve: stroke(`M${x + s * 7} ${y + 20}L${ex} ${ey}L${ax} ${ay}`, 9), bare: weld(P([[ax + px, ay - py], [hx + px, hy - py], [hx - px, hy + py], [ax - px, ay + py]]), C(hx, hy, 6)) };
    };
    const left = arm(-1), right = arm(1), torso = fuse('M24 78C23.4 67 25 60 30 54H40C45 60 46.6 67 46 78Z', left.sleeve, right.sleeve);
    pic("neko'ẽ", [[DAWN, sky], ['#FFD34E', torso + C(...sun, 11.4)], [SKIN, C(x, y, r) + left.bare + right.bare], [DARK, hairOn('mop', x, y, r)],
      [BLUE, 'M12 86V73C12 70 14 68.4 17 68.4H52C60 68.4 63 64.6 71 64.6C79 64.6 88 66.4 88 74V86Z'], [WOOD, bed]],
    { ink: f.ink + laugh(x + 0.5, y + 5.6, 4.6, 5.6) + [45, 90, 135, 225, 270, 315].map(ray).join(''), pink: f.pink });
  }
  {
    /* ndeka'aru: out in the field with a hand up, and beside it the sun, big, orange and half gone down: the afternoon,
       in which one says it. Arm and hand are on the plain sky, away from the sun, or they are lost in it */
    const x = 44.6, y = 38.4, r = 13.8, f = kidFace(x, y, r, { dx: 0.6 });
    const shirt = weld('M33 77.6C32.4 66.6 34.2 57 39.2 51H50C55 57 56.8 66.6 56.2 77.6Z', stroke('M38.6 58L24.6 54.6L20.4 37', 9.2));
    pic("ndeka'aru", [[DUSK, RR(3, 3, 94, 94, 18)], ['#FF7A3D', C(73.4, 65.4, 20)], ['#8FBF5A', 'M3 78C22 73 60 72.4 97 77V79A18 18 0 0 1 79 97H21A18 18 0 0 1 3 79Z'],
      [SKIN, C(x, y, r) + fuse(...openHand(20, 25.4, 1.08, -10, 1)) + inked('M38.6 82.6V90.6', 7.2) + inked('M50.6 82.6V90.6', 7.2)], [BLUE, 'M33 75.6H56.2L57 86.2H46.2L44.6 82.2L43 86.2H32.2Z'], ['#FFD34E', shirt]],
    { ink: hairOn('mop', x, y, r) + f.ink + laugh(x + 0.6, y + 5.8, 4.6, 5.8) + E(37.6, 92.6, 5.4, 2.8) + E(51.6, 92.6, 5.4, 2.8), pink: f.pink });
  }
  {
    /* tandepyhare: asleep in the same bed, the blanket up to its chin, the moon and a star over it: said on going to bed */
    const x = 37.4, y = 59.4, r = 16, tilt = -24, lay = (d) => W(PATH.turn(typeof d === 'string' ? T(d) : d, x, y, tilt));
    const cheek = (dx, dy) => { const a = (tilt * Math.PI) / 180; return E(x + dx * Math.cos(a) - dy * Math.sin(a), y + dx * Math.sin(a) + dy * Math.cos(a), 2.8, 1.8); };
    const pillow = 'M13.4 50C12.6 39 18.6 34 27 34.4C38 35 51 36.4 58 41C65 45.6 63 57 60.6 66C58 76 53 86 42 86H22C16 86 13.4 82 13.4 74Z';
    const moon = 'M76 8.4C64.4 9 55.6 17.2 55.6 27C55.6 34.8 60.4 40.2 66.6 42C77 44.8 86.4 38.8 88.8 29.4C83.8 33 77.2 32 73.6 26.8C69.8 21.4 70.8 13 76 8.4Z';
    pic('tandepyhare', [[NIGHT, sky], ['#FFE7A3', pillow + moon + STAR(32, 18.6, 10.8, 0.48)], [SKIN, C(x, y, r)], [DARK, lay(hairOn('mop', x, y, r))],
      [BLUE, 'M20 86C20 78.6 31 79 41 77C49.6 75 52.6 67.4 58 64C64.6 60 81 60.4 90 66V86Z'], [WOOD, bed]],
    { line: lay(`M${n(x - 9.6)} ${n(y + 1.8)}q3.6 4.2 7.2 0M${n(x + 3.2)} ${n(y + 1.8)}q3.6 4.2 7.2 0M${n(x - 2.6)} ${n(y + 8.8)}q3 2.6 6 0`), pink: cheek(-7.8, 5.6) + cheek(8, 5.6), lineW: 3.2 });
  }
}
{
  /* porandu: «Mba'éichapa?», «¿cómo estás?»: two children meet, and one asks the other: glad, or sad? With a space
     between them, so that they are not irũ, the two friends side by side */
  const y = 67.2, r = 15, a = kidFace(21.6, y, r, { dx: 2 }), b = kidFace(78.4, y, r, { dx: -1.8, side: 0.74 });
  const bub = 'M24 2.6H76C85 2.6 90.4 7.4 90.4 15.6V25.4C90.4 33.6 85 38.4 76 38.4H55.4L41.6 50.4L43.6 38.4H24C15 38.4 9.6 33.6 9.6 25.4V15.6C9.6 7.4 15 2.6 24 2.6Z';
  const eyes = (x) => E(x - 5, 18, 2.1, 2.8) + E(x + 5, 18, 2.1, 2.8);
  pic('porandu', [['#B8F0E0', bub], ['#FFD34E', C(32, 20.5, 13.2) + bust(21.6, 84.4, 18, 98)], ['#6EC6FF', C(68, 20.5, 13.2)], ['#7CC46A', bust(78.4, 84.4, 18, 98)],
    ['#E0A47A', C(21.6, y, r) + C(78.4, y, r)], ['#3B2A4A', hairOn('mop', 21.6, y, r) + hairOn('long', 78.4, y, r)]],
  { ink: a.ink + b.ink + eyes(32) + eyes(68), pink: a.pink + b.pink, line: a.line + b.line + 'M25.8 23.6q6.2 7 12.4 0M62.6 28q5.4 -6 10.8 0' });
}
{
  // ñe'ẽ (word, language): speech bubble with little lines
  const bub = 'M20 18h60c8 0 12 4 12 12v32c0 8-4 12-12 12H44L28 88l2-14h-10c-8 0-12-4-12-12V30c0-8 4-12 12-12Z';
  pic("ñe'ẽ", [['#FFF0D2', bub]], { line: 'M26 36h48M26 48h40M26 60h28' });
}

/* ---------- body ---------- */
{
  // akã (head): a child's head
  const head = C(50, 52, 30);
  const hair = 'M22 48C20 26 36 16 50 16C64 16 80 26 78 48C72 36 60 30 50 34C40 30 28 36 22 48Z';
  const f = face(50, 56, 1);
  pic('akã', [['#E0A47A', C(20, 56, 6) + C(80, 56, 6)], ['#E0A47A', head], ['#3B2A4A', hair]], f);
}
{
  // resa (eye)
  const white = 'M8 50C24 24 76 24 92 50C76 76 24 76 8 50Z';
  pic('resa', [['#FFFFFF', white], ['#6B4A2E', C(50, 50, 18)]], { ink: C(50, 50, 9), white: C(56, 44, 5), line: 'M20 30l-6-8M34 22l-3-9M50 20v-10M66 22l3-9M80 30l6-8' });
}
{
  // tĩ (nose)
  const nose = 'M44 14C46 30 40 50 30 62C24 70 28 80 38 80C42 80 46 78 50 76C54 78 58 80 62 80C72 80 76 70 70 62C62 54 56 40 56 14Z';
  pic('tĩ', [['#E8AE84', nose]], { ink: E(40, 72, 4, 3) + E(60, 72, 4, 3), white: E(50, 30, 2.4, 6) });
}
{
  // juru (mouth): smiling mouth with teeth and tongue
  const lips = 'M10 40C30 52 70 52 90 40C84 70 68 84 50 84C32 84 16 70 10 40Z';
  pic('juru', [['#E8505B', lips], ['#7A2E3B', 'M20 48C36 56 64 56 80 48C74 68 64 76 50 76C36 76 26 68 20 48Z'], ['#FFFFFF', 'M24 50C38 56 62 56 76 50L74 58C60 62 40 62 26 58Z'], ['#FF8FAB', E(50, 70, 12, 6)]], {});
}
{
  // nambi (ear)
  const ear = 'M40 14C62 10 80 26 78 48C76 62 66 66 62 76C58 86 46 90 38 84C32 80 36 72 42 68C48 64 50 58 46 54C42 50 40 44 44 38C30 40 26 30 40 14Z';
  pic('nambi', [['#E8AE84', ear]], { line: 'M50 28C62 28 68 38 64 50C62 56 56 58 56 64' });
}
pic('po', [['#E8AE84', hand(50, 52, 1.3)]], { line: 'M38 62q12 8 24 0' });
{
  // py (foot): a little foot from below, with toes
  const sole = 'M30 40C28 24 40 18 52 20C66 22 72 34 70 50C68 66 66 80 54 86C42 92 32 84 32 72C32 60 32 52 30 40Z';
  const toes = C(36, 18, 6) + C(48, 13, 5.4) + C(59, 14, 4.8) + C(68, 19, 4.2) + C(74, 27, 3.8);
  pic('py', [['#E8AE84', toes], ['#E8AE84', sole]], { pink: E(52, 60, 9, 12) });
}

/* ---------- more animals ---------- */
{
  // ype (duck)
  const body = 'M14 60C14 46 28 42 44 46C50 34 64 26 76 32C86 38 84 52 76 56C80 66 72 82 48 82C26 82 14 74 14 60Z';
  const wing = 'M30 60C36 52 50 54 54 62C48 70 36 70 30 60Z';
  const bill = 'M80 42C90 40 98 44 96 48C92 52 86 50 80 50Z';
  pic('ype', [['#FFFFFF', body], ['#E8E4F2', wing], ['#FFB547', bill]], { ink: C(70, 40, 3.4), white: C(71.2, 38.8, 1.2), pink: E(68, 50, 3, 1.8), line: 'M30 88q18 6 36 0' });
}
{
  // urukure'a (owl)
  const body = 'M22 50C22 26 36 14 50 14C64 14 78 26 78 50C78 74 66 88 50 88C34 88 22 74 22 50Z';
  const tufts = 'M26 26L22 8L38 18ZM74 26L78 8L62 18Z';
  const belly = E(50, 66, 18, 18);
  pic("urukure'a", [['#9C6A45', tufts], ['#B9895C', body], ['#F2DCC0', belly], ['#FFFFFF', C(38, 40, 11) + C(62, 40, 11)]], {
    ink: C(38, 41, 5.4) + C(62, 41, 5.4), white: C(40, 39, 1.8) + C(64, 39, 1.8),
    line: 'M44 60l4 4 4-4 4 4M42 72l4 4 4-4 4 4 4-4', pink: '',
  });
  PICS["urukure'a"].f.push(['#FFB547', 'M46 48L54 48L50 56Z']);
  PICS["urukure'a"].f[4] = { fill: '#FFB547', d: 'M46 48L54 48L50 56Z' };
}
{
  // tapi'i: the mascot's own head, moved into the 100 box (absolute M/C/Z paths only)
  const tx = (x, y) => [(x - 104) * 1.0, (y - 34) * 1.0];
  const move = (d) => d.replace(/([MC])([^MCZ]+)/g, (m, cmd, nums) => {
    const v = nums.trim().split(/[\s,]+/).map(Number);
    const out = [];
    for (let i = 0; i < v.length; i += 2) { const q = tx(v[i], v[i + 1]); out.push(n(q[0]) + ' ' + n(q[1])); }
    return cmd + out.join(' ');
  });
  const HEAD = 'M120 104C111 90 114 66 134 56C150 48 168 52 176 62C186 65 197 74 198 86C199 94 193 99 187 97C183 95 182 91 178 91C176 100 167 110 153 112C138 114 125 111 120 104Z';
  const [ex, ey] = tx(132, 50);
  const ear = `M${n(ex - 11)} ${n(ey)}a11 15 0 1 0 22 0a11 15 0 1 0 -22 0Z`;
  const [ix, iy] = tx(158, 78);
  const [cx2, cy2] = tx(153, 92);
  const [nx2, ny2] = tx(193.5, 90);
  const [mx, my] = tx(158, 98.5);
  pic("mborevi", [['#A0704E', ear], ['#A0704E', move(HEAD)]], {
    pink: E(ex, ey + 1.5, 6, 9.5) + E(cx2, cy2, 7.2, 4.4),
    ink: E(ix, iy, 7, 8.2) + E(nx2, ny2, 1.7, 2.4),
    white: C(ix + 2.6, iy - 3.6, 2.8) + C(ix - 2.4, iy + 3.6, 1.4) + C(30, 40, 2.6) + C(24, 56, 2.2) + C(38, 28, 2),
    line: `M${n(mx)} ${n(my)}q5 5 10 0M${n(78)} ${n(46)}C${n(82)} ${n(47)} ${n(85)} ${n(50)} ${n(86)} ${n(54)}`,
  });
}

/* ---------- colours: a paint blob with a face ---------- */
{
  const blob = 'M50 14C64 12 72 22 80 28C90 34 92 48 86 58C82 66 88 76 80 84C72 92 60 86 50 88C38 90 26 92 18 82C10 72 16 62 14 52C12 40 14 28 26 20C34 14 42 15 50 14Z';
  const cols = { 'pytã': '#F0504F', "sa'yju": '#FFD34E', 'hovy': '#3F8CF0', 'morotĩ': '#FFFFFF', 'hũ': '#2B2338' };
  Object.keys(cols).forEach((k) => {
    const dark = k === 'hũ';
    const f = face(50, 54, 1.05);
    pic('c-' + k, [[cols[k], blob]], dark ? { ink: '', white: C(43, 54, 3.4) + C(57, 54, 3.4), line: '', pink: f.pink } : { ...f, white: f.white + E(32, 30, 6, 3.4) });
    if (dark) { PICS['c-' + k].ink = C(43.6, 54.6, 1.6) + C(57.6, 54.6, 1.6); PICS['c-' + k].lineDark = 'M46 60q4 3 8 0'; }
  });
}

/* ---------- numbers: the numeral, and as many to count ----------
   A round numeral as tall as the box allows, since four numbers are dealt together, and the ones that float in Catch's
   stars go by at 64 px and at 48, where no one counts; and beside it as many stars, or dots on dice, to be counted at
   84 and at 196 px. A numeral is given by the middle line of its strokes, in a box 74 tall and w wide */
const DIGIT = {
  0: { w: 40, d: 'M20 0C6 0 0 16 0 37C0 58 6 74 20 74C34 74 40 58 40 37C40 16 34 0 20 0Z' },
  1: { w: 18, d: 'M0 15L18 0V74' },
  2: { w: 42, d: 'M1 18C2 6 10 0 21 0C33 0 41 7 41 19C41 34 20 48 1 74H42' },
  3: { w: 40, d: 'M2 9C6 3 13 0 20 0C31 0 38 7 38 17C38 28 29 34 17 34C31 34 40 42 40 54C40 66 31 74 19 74C11 74 4 71 0 64' },
  4: { w: 46, d: 'M33 74V0L0 54H46' },
  5: { w: 40, d: 'M36 0H6L3 33C8 28 14 26 20 26C32 26 40 36 40 49C40 64 31 74 18 74C10 74 4 71 0 65' },
  6: { w: 42, d: 'M35 0C15 9 0 29 0 52C0 65 9 74 21 74C33 74 42 65 42 53C42 41 33 32 21 32C12 32 5 37 1.5 44' },
  7: { w: 42, d: 'M0 0H42L16 74' },
  8: { w: 42, d: 'M21 34C10 34 3 27 3 17C3 7 10 0 21 0C32 0 39 7 39 17C39 27 32 34 21 34C9 34 0 42 0 54C0 66 9 74 21 74C33 74 42 66 42 54C42 42 33 34 21 34' },
  9: { w: 42, d: 'M7 74C27 65 42 45 42 22C42 9 33 0 21 0C9 0 0 9 0 21C0 33 9 42 21 42C30 42 37 37 40.5 30' },
};
/* the numeral of num inside the box [x, y, w, h], its strokes t thick */
function numeral(num, [bx, by, bw, bh], t) {
  const ds = String(num).split(''), gap = 0.54 * t, wide = ds.reduce((a, q) => a + DIGIT[q].w, 0);
  const sy = (bh - t) / 74, sx = Math.min(sy, (bw - t * ds.length - gap * (ds.length - 1)) / wide);
  let x = bx + (bw - (wide * sx + t * ds.length + gap * (ds.length - 1))) / 2;
  return ds.map((q) => {
    /* stroke by stroke, so that a corner (the 4's, the 7's) is round and not cut across */
    const parts = [];
    PATH.move(T(DIGIT[q].d), { sx, sy, tx: x + t / 2, ty: by + t / 2 }).forEach((s) => {
      let from = s;
      s.segs.forEach((g) => { parts.push(strokes([{ x: from.x, y: from.y, segs: [g] }], t)); from = g; });
    });
    x += DIGIT[q].w * sx + t + gap;
    return fuse(...parts);
  }).join('');
}
{
  const BLUE = '#3FA7F5', GOLD = '#FFD34E', PINK = '#FF8FAB';
  const star = ([x, y, r]) => STAR(x, y + 0.09 * r, r, 0.56);
  /* one to five: as large as there is room for, set out as on a die */
  const LAY = {
    1: [[75, 50, 21]],
    2: [[75, 28, 16], [75, 73, 16]],
    3: [[75, 20, 13.5], [75, 50.5, 13.5], [75, 81, 13.5]],
    4: [[63, 31, 10], [87.4, 31, 10], [63, 69, 10], [87.4, 69, 10]],
    5: [[63.4, 23, 10], [87.6, 23, 10], [75.5, 50, 10], [63.4, 77, 10], [87.6, 77, 10]],
  };
  Object.keys(LAY).forEach((k) => pic('n' + k, [[BLUE, k === '4' ? numeral(k, [1.6, 12, 45, 76], 12.6) : numeral(k, [2, 12, 47, 76], 14.4)], [GOLD, LAY[k].map(star).join('')]]));
  /* six to ten: two dice, a gold one that always says five, a hand's worth, and one in Mborevi'i's pink with the rest, as
     the words are built (poteĩ, pokõi, poapy, porundy: five and one, two, three, four). Dice, for ten small stars run
     together at 48 px, and how many dots a die has is seen without counting */
  const DOTS = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]] };
  const die = (y) => RR(61.6, y, 36, 36, 8.4), dots = (k, y) => DOTS[k].map(([a, b]) => C(79.6 + 9.8 * a, y + 18 + 9.8 * b, 4.5)).join('');
  for (let k = 6; k <= 10; k++) {
    pic('n' + k, [[BLUE, k === 10 ? numeral(k, [2.2, 17, 54, 66], 9.6) : numeral(k, [2.4, 12, 51, 76], 14.4)], [GOLD, die(10.2)], [PINK, die(53.8)]], { ink: dots(5, 10.2) + dots(k - 5, 53.8) });
  }
}

/* ---------- school ---------- */
{
  /* mbo'ehára: «maestra»: she shows a letter on her blackboard. By her face alone nobody could tell who she was. Hair
     cut at the chin, unlike sy's, and a green blouse, whose sleeve is in pytyvõ */
  const x = 72, y = 30, r = 17, m = { s: r / 20, tx: x - 50 * r / 20, ty: y - 42 * r / 20 }, put = (d) => W(PATH.move(T(d), m)), f = face(x, y + 2, 0.72);
  const hair = put('M28.6 45C25 28 34 17.6 50 17.6C66 17.6 75 28 71.4 45C68.6 42 67 38 66.6 34.6C58 35 50 32.6 45.6 28.6C43 33 38.6 35.6 33.4 36C32.8 39.6 31.4 42.6 28.6 45Z'), back = put('M29 40C26.4 54 27.6 62 33 64.4H67C72.4 62 73.6 54 71 40Z');
  const blouse = weld('M50 98C49 70 53 47.4 72 47.4C90 47.4 95 70 94.6 98Z', stroke('M60 66C53 72 48 70 47.4 63', 10));
  pic("mbo'ehára", [['#B9773F', RR(2.6, 6.4, 66, 64, 4)], ['#4A9E7C', RR(9, 12.8, 53.2, 51.2, 2)], ['#3B2A4A', back + hair], ['#7CC46A', blouse], ['#E0A47A', C(x, y, r) + fuse(C(46.6, 55.6, 6.6), stroke('M46 55L37.4 45.4', 6))], ['#3B2A4A', hair]],
    { ...f, white: fuse(stroke('M13.8 50L22.8 22.6', 5.4), stroke('M22.8 22.6L31.8 50', 5.4), stroke('M17 40.6H28.6', 5.4)), lineW: 2.6 });
}
{
  /* irũ: «amigo, amiga»: two children, an arm of each round the other: one passes in front, under the friend's chin,
     and of the other, which comes round from behind, the fingers show on the far arm. Of a size, so that neither is the
     big brother, and in none of sy's and ru's colours: in pink and blue they were a mother and a father */
  const y = 33.6, r = 15.4, a = kidFace(28, y, r, { dx: 1.4, m: 3.6 }), b = kidFace(72, y, r, { dx: -1.4, m: 3.6, side: 0.74 });
  const left = weld('M5 97.4C5 74 10 53 28 51.4C40 51 49 60 49 74V97.4Z', stroke('M35 60C49 62.6 66 62 80 59', 10)), right = 'M95 97.4C95 74 90 53 72 51.4C60 51 49 57 49 68V97.4Z';
  const behind = fuse(C(7.4, 65.8, 4.6), ...[[8, 61.6, 15], [7.4, 66, 16.4], [8, 70.4, 15]].map(([x, h, to]) => stroke(`M${x} ${h}H${to}`, 4.6)));
  const over = fuse(C(83, 58.6, 5.6), ...['M83 55.6L91.6 55.4', 'M83 59L92.6 60', 'M83 62L91 64.4'].map((d) => stroke(d, 4.8)));
  pic('irũ', [['#7CC46A', right], ['#FFD34E', left], ['#C98B5A', C(72, y, r) + behind], ['#E0A47A', C(28, y, r) + over],
    ['#3B2A4A', hairOn('mop', 28, y, r)], ['#8C4A2F', hairOn('long', 72, y, r)]], { ink: a.ink + b.ink, pink: a.pink + b.pink, line: a.line + b.line });
}
{
  /* mbo'esyry-1: «estoy en primer grado»: a pupil in the white smock, the bag on the back, holding a 1 as tall as the box.
     No blackboard, before which stands the teacher, and no building, which is the school (mbo'ehao) */
  const f = kidFace(66, 32.4, 14.8, { dx: -0.8, m: 3.4 });
  const smock = fuse('M58.6 47.4C62 49.6 70 49.6 73.4 47.4C79 47.8 82 52 83.4 60L87 84.6H45L48.6 60C50 52 53 47.8 58.6 47.4Z', stroke('M54.6 55.6L45.6 61.6', 9));
  pic("mbo'esyry-1", [['#E8463F', RR(70, 47, 27, 34, 10)], ['#FFFFFF', smock], ['#3FA7F5', numeral(1, [2.6, 7.6, 37, 88.8], 17.4)],
    ['#E0A47A', C(66, 32.4, 14.8) + fuse(C(42.4, 65, 5), stroke('M42 62.4L35.4 62.4', 5.6), stroke('M42 67.6L36.4 67.6', 5.6)) + inked('M57.6 88.4V92', 7.6) + inked('M74.4 88.4V92', 7.6)], ['#3B2A4A', hairOn('mop', 66, 32.4, 14.8)]],
  { ...f, ink: f.ink + E(56, 94, 6.2, 3) + E(76, 94, 6.2, 3), line: f.line + 'M66 51.4V83.4' });
}
pic('kuatia', [['#FFFFFF', 'M22 10h40l18 18v62H22Z'], ['#E8E4F2', 'M62 10v18h18Z']], { line: 'M32 40h36M32 52h36M32 64h30M32 76h20' });

/* ---------- letters: words that show a sound ---------- */
{
  // eichu: the Pleiades, a little cluster of seven stars
  const pts = [[30, 40, 9], [50, 30, 8], [68, 40, 9], [44, 54, 7], [62, 60, 8], [36, 72, 7], [56, 78, 6]];
  pic('eichu', [['#2E2272', C(50, 54, 44)], ['#FFE7A3', pts.map(([x, y, r]) => STAR(x, y, r)).join('')]], {});
}
{
  const stone = 'M14 70C10 56 22 40 40 36C58 32 80 40 86 56C90 68 82 78 64 80C44 82 18 82 14 70Z';
  const f = face(50, 60, 0.8);
  pic('ita', [['#B7B3C9', stone]], { ...f, white: f.white + E(34, 48, 6, 3) });
}
{
  // tapỹi: a little thatched hut
  const wall = 'M24 52h52v38H24Z';
  const roof = 'M8 56C24 40 36 24 50 14C64 24 76 40 92 56Z';
  pic('tapỹi', [['#E5C08A', wall], ['#C9A04E', roof], ['#9C6A45', RR(42, 64, 16, 26, 6)]], { line: 'M30 44l-6 8M42 32l-6 12M58 32l6 12M70 44l6 8' });
}
{
  // pytũ (dark): a dark sky with a sleepy star
  pic('pytũ', [['#1B1452', C(50, 50, 42)], ['#FFE7A3', STAR(50, 50, 18)]], { line: 'M44 50q3 3 6 0M52 50q3 3 6 0', ink: '' });
}
{
  // so'o (meat): a piece of meat on the bone
  const meat = 'M30 30C46 18 70 24 76 40C82 56 70 70 54 72C40 74 26 66 22 52C20 44 24 36 30 30Z';
  const bone = 'M64 66L80 82C84 78 90 80 90 86C90 90 86 92 84 90C86 94 82 98 78 96C74 94 74 90 76 86L60 70Z';
  pic("so'o", [['#FFF6E2', bone], ['#C0673E', meat]], { white: E(40, 38, 8, 4), line: 'M36 54q10 6 22 0' });
}
{
  // ára (day): a sunny day — sun over a cloud in a blue sky
  pic('ára', [['#9FD8FF', C(50, 50, 42)], ['#FFD34E', C(60, 40, 16)], ['#FFFFFF', 'M20 70C12 70 10 62 16 58C16 50 26 48 30 52C34 44 46 44 50 52C58 50 64 56 60 62C66 66 62 72 56 70Z']], {});
}

/* ---------- school things and the sky's names ---------- */
/* okẽ: a door, shut, in the wall of a house, with its frame, its step and a big yellow handle: the leaf by itself is a
   wardrobe */
pic('okẽ', [[DOOR.WALL, DOOR.wall], [DOOR.FRAME, DOOR.frame(0)], [DOOR.WOOD, DOOR.leaf(0)], [DOOR.PANEL, DOOR.panels(0)], [DOOR.GOLD, DOOR.handle(0)]]);
pic('ovetã', [['#9FD8FF', RR(14, 14, 72, 72, 6)], ['#FFFFFF', 'M14 50h72v4H14ZM48 14h4v72h-4Z'], ['#FF8FAB', 'M8 10h18v80H8ZM74 10h18v80H74Z']], { white: 'M22 22l12 12M26 20l6 6', line: '' });
{
  // mborevi rape: the Milky Way across a round night sky
  const sky = C(50, 50, 42);
  const band = 'M14 74C30 60 40 64 52 50C62 38 74 34 88 24L90 34C78 42 70 48 60 60C48 74 36 74 18 84Z';
  let dots = '';
  [[24, 72], [34, 66], [44, 60], [52, 52], [60, 44], [70, 38], [80, 32], [40, 70], [64, 50]].forEach(([x, y]) => { dots += C(x, y, 1.6); });
  pic('mborevirape', [['#2E2272', sky], ['#E8DDFF', band]], { white: dots, ink: '' });
  PICS.mborevirape.f[1].fill = '#CBBCFF';
}
{
  // ñandu pysã: the Southern Cross as the rhea's footprint
  const sky = C(50, 50, 42);
  const st = (x, y, r) => STAR(x, y, r, 0.5);
  pic('nandupysa', [['#2E2272', sky], ['#FFD34E', st(50, 20, 8) + st(50, 80, 8) + st(26, 48, 7) + st(74, 46, 7) + st(64, 62, 4.5)]], { line: '' });
}
/* ---------- the country and the house ---------- */
{
  // poyvi: the flag of Paraguay (red, white, blue) on a pole, with its round emblem
  const pole = RR(12, 8, 6, 86, 3);
  const red = 'M18 16h66v18H18Z', white = 'M18 34h66v18H18Z', blue = 'M18 52h66v18H18Z';
  pic('poyvi', [['#B9773F', pole], ['#E8463F', red], ['#FFFFFF', white], ['#3F6FD0', blue]], { line: C(51, 43, 6.5), ink: '', white: '' });
  PICS.poyvi.lineW = 2.2;
}
{
  // tupa: a bed with a pillow and a blanket
  const frame = RR(8, 44, 84, 30, 6) + RR(8, 30, 12, 56, 4) + RR(80, 40, 12, 46, 4);
  const blanket = 'M24 52C40 46 70 46 80 50V72H24Z';
  const pillow = 'M22 42C22 36 40 34 44 40C46 46 26 48 22 42Z';
  pic('tupa', [['#B9773F', frame], ['#FFFFFF', pillow], ['#8EC5FF', blanket]], { line: 'M32 60h40M30 66h44', ink: '' });
}
/* ---------- body (shown on a child's face) ---------- */
// these reuse the child; the lesson highlights a part with a glow ring defined per word
/* ---------- asking for help (1.º grado, «Ikatúpa?», unit 6) ---------- */
// turns a path made only of absolute M/L/C/Z pairs (like hand()) about a point, by deg degrees
function turn(d, cx, cy, deg) {
  const a = (deg * Math.PI) / 180, co = Math.cos(a), si = Math.sin(a);
  return d.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (m, x, y) => {
    const X = +x - cx, Y = +y - cy;
    return n(cx + X * co - Y * si) + ' ' + n(cy + X * si + Y * co);
  });
}
{
  // pytyvõ: «ayudame»: a big hand reaches down to a small one reaching up
  // the big hand wears the green of the teacher's top (mbo'ehára): it is the teacher who helps
  const hx = 66, hy = 34, hs = 0.86;
  const big = turn(hand(hx, hy, hs), hx, hy, 222);
  const sleeve = turn(P([[hx - 18 * hs, hy + 20 * hs], [hx + 21 * hs, hy + 20 * hs], [hx + 21 * hs, hy + 32 * hs], [hx - 18 * hs, hy + 32 * hs]]), hx, hy, 222);
  const small = turn(hand(30, 72, 0.7), 30, 72, 42);
  pic('pytyvõ', [['#E8AE84', big], ['#7CC46A', sleeve], ['#F2C08F', small]], { line: 'M40 36l-4 -6M48 32l-1 -7M30 46l-6 -3' });
}
/* ---------- basic needs (2.º grado, unit 3) ---------- */
{
  // baño: a friendly toilet, seen from the side: tank, seat, bowl and foot
  const f = face(48, 60, 0.7);
  pic('baño', [['#BFE6FF', RR(58, 12, 26, 34, 5)], ['#FFFFFF', 'M18 44h70c0 20-14 32-34 32h-6c-17 0-30-12-30-32Z'], ['#FFFFFF', 'M38 74h26l-4 16H42Z'], ['#9AD3FF', RR(14, 38, 76, 8, 4)]],
    { ...f, ink: f.ink + RR(64, 18, 9, 4, 2), white: f.white + E(30, 52, 4, 2.5) });
}
{
  // ejapyhy: «tomá»: a hand from the right holds out a blue notebook to an open hand waiting below
  const give = turn(hand(80, 36, 0.72), 80, 36, 268);
  const take = turn(hand(34, 78, 0.7), 34, 78, 10);
  const pages = 'M20 20L62 20L62 52L20 52Z', cover = 'M16 18L58 18L58 50L16 50Z', label = 'M24 26L48 26L48 34L24 34Z';
  pic('ejapyhy', [['#F2C08F', take], ['#FFFFFF', pages], ['#6EC6FF', cover], ['#FFFFFF', label], ['#E8AE84', give]],
    { line: 'M18 56l-3 6M27 58l-1 6M36 57l1 6' });
}
{
  // karu: «comer»: the child of mitã brings the spoon to its open mouth, a bowl full of food before it
  const x = 42, y = 29.6, r = 18.4;
  const body = fuse('M10 97.4C10 72 20 50 42 50C64 50 74 72 74 97.4Z', stroke('M64 80C76 82 84 74 86 63', 12));
  const bowl = 'M12 75H68C68 90 56 97.4 40 97.4C24 97.4 12 90 12 75Z', food = 'M17 75C17 66 25 64.4 29 66.4C33 61 43 61 47 65.6C53 63.6 62 66 63 75Z';
  const spoon = fuse(PATH.turn(T(E(62, 41.2, 8, 5.6)), 62, 41.2, 24), stroke('M65 42.6L86 52', 5));
  pic('karu', [['#FFD34E', body], ['#E0A47A', C(x, y, r) + C(87, 54.4, 7.6)], ['#3B2A4A', hairOn('mop', x, y, r)], ['#D9D6E8', spoon], ['#FFF0D2', food], ['#FF8FAB', bowl]],
    { ink: C(x - 4.4, y + 1.6, 2.8) + C(x + 8, y + 1.6, 2.8) + E(x + 4, y + 10.2, 4.8, 4.2), pink: E(x - 9.6, y + 6.4, 3, 1.9), white: E(22, 83.6, 4, 2.2) });
}
{
  // mbogueha: an eraser, a little worn at one corner, with crumbs
  const er = turn(P([[24, 40], [76, 40], [80, 46], [80, 62], [28, 62], [24, 56]]), 52, 51, -16);
  const band = turn(P([[24, 40], [42, 40], [42, 62], [28, 62], [24, 56]]), 52, 51, -16);
  const f = face(62, 50, 0.6);
  pic('mbogueha', [['#FF8FAB', er], ['#6EC6FF', band]],
    { ...f, white: f.white + E(52, 42, 5, 2), pink: E(80, 76, 2.6, 1.7) + E(87, 71, 2, 1.4) + E(73, 80, 1.8, 1.2) });
}
/* ---------- pictures made of other pictures ----------
   compose() puts parts together, back to front, each one a picture (or a part of one) moved and scaled into its
   place. The app draws a picture as at most six outlined fills and then every detail (cheeks, highlights, ink, lines)
   above them all, so a part's details are hidden here where a part in front of it covers them: a filled detail whole
   or not at all, a line cut where it goes under (the blanket's lines under the dog, the path under the walkers). Fills
   of one colour are taken into one layer when nothing they overlap comes between them; a picture that still needs
   more than six is an error, since the app would drop the seventh without a word. */
/* a picture as geometry: its fills and its details, each as subpaths */
function geom(p) {
  const sp = (d) => PATH.parse(d || '');
  return { f: p.f.map((l) => ({ fill: l.fill, subs: sp(l.d) })), pink: sp(p.pink), white: sp(p.white), ink: sp(p.ink), line: sp(p.line), lineW: p.lineW || 3 };
}
/* the same geometry moved (m: { s or sx, sy, tx, ty }) and, first, its legs made longer (longer: [y0, dy]) */
function moved(g, m, longer) {
  const go = (subs) => { let s = subs; if (longer) s = PATH.lengthen(s, longer[0], longer[1]); return m ? PATH.move(s, m) : s; };
  return { f: g.f.map((l) => ({ fill: l.fill, subs: go(l.subs) })), pink: go(g.pink), white: go(g.white), ink: go(g.ink), line: go(g.line), lineW: g.lineW };
}
/* the box a geometry's fills take, with half their outline */
function fillBox(g) {
  const b = PATH.box([].concat(...g.f.map((l) => l.subs)));
  return [b[0] - 1.5, b[1] - 1.5, b[2] + 1.5, b[3] + 1.5];
}
function compose(key, parts, opts = {}) {
  const ps = parts.map(([g, m]) => moved(g, m));
  let layers = [];
  ps.forEach((q, i) => q.f.forEach((l) => layers.push({ fill: l.fill, subs: l.subs, at: i, polys: l.subs.map((s) => PATH.points(s, 0.5)) })));
  const covered = (i, x, y) => layers.some((l) => l.at > i && PATH.inside(l.polys, x, y));
  const det = { pink: [], white: [], ink: [], line: [] };
  ps.forEach((q, i) => {
    ['pink', 'white', 'ink'].forEach((slot) => q[slot].forEach((s) => {
      if (PATH.points(s, 0.5).every(([x, y]) => !covered(i, x, y))) det[slot].push(s);
    }));
    q.line.forEach((s) => {
      let pts = PATH.points(s, 0.4);
      let vis = pts.map(([x, y]) => !covered(i, x, y));
      if (vis.every(Boolean)) { det.line.push(s); return; }
      /* a closed line starts again where it is hidden, so that a run going round its start stays one */
      if (s.closed) { const h = vis.indexOf(false); pts = pts.slice(h).concat(pts.slice(0, h)); vis = vis.slice(h).concat(vis.slice(0, h)); }
      let run = [];
      const flush = () => {
        if (run.length > 1) { const r = PATH.simplify(run, 0.12); det.line.push({ x: r[0][0], y: r[0][1], closed: false, segs: r.slice(1).map(([x, y]) => ({ t: 'L', x, y })) }); }
        run = [];
      };
      pts.forEach((p, k) => { if (vis[k]) run.push(p); else flush(); });
      flush();
    });
  });
  /* one colour, one layer, where that changes nothing that shows: two layers of a colour that do not overlap each
     other, when nothing between them overlaps the one that moves */
  const clear = (a, b) => !PATH.overlap(a.subs, b.subs);
  for (let guard = 0; layers.length > 6 && guard < 20; guard++) {
    let done = false;
    for (let a = 0; a < layers.length && !done; a++) for (let b = a + 1; b < layers.length && !done; b++) {
      const A = layers[a], B = layers[b];
      if (A.fill !== B.fill || !clear(A, B)) continue;
      const mid = layers.slice(a + 1, b);
      if (mid.every((x) => clear(x, A))) { B.subs = A.subs.concat(B.subs); layers.splice(a, 1); done = true; }
      else if (mid.every((x) => clear(x, B))) { A.subs = A.subs.concat(B.subs); layers.splice(b, 1); done = true; }
    }
    if (!done) break;
  }
  if (layers.length > 6) throw new Error(key + ': ' + layers.length + ' outlined fills; the app draws six');
  const w = (subs) => PATH.write(subs);
  pic(key, layers.map((l) => [l.fill, w(l.subs)]), { pink: w(det.pink), white: w(det.white), ink: w(det.ink), line: w(det.line) });
  const lw = opts.lineW || Math.max(...ps.map((q) => q.lineW));
  if (lw !== 3) PICS[key].lineW = lw;
  return PICS[key];
}

/* ---------- asking for permission (2.º grado, unit 3, night 2) ----------
   «Ikatúpa hay'u?» and «Ikatúpa akaru?» ask leave: a child's hand raised in class, with the glass of water or the plate.
   So the thing itself (y, the water), the wish (Hay'use, Akaruse: the drop of water, the child eating) and asking
   leave each have a picture of their own. */
function raised() {
  /* the child's hand up, the yellow sleeve of mitã's shirt coming from below */
  return { sleeve: 'M18 60L41 60L45 100L15 100Z', hand: hand(29, 40, 0.86) };
}
{
  const r = raised();
  const glass = 'M57 42L91 42L86.5 94L61.5 94Z', water = 'M58.4 58L89.6 58L86.5 94L61.5 94Z';
  pic('ikatu-y', [['#FFD34E', r.sleeve], ['#F2C08F', r.hand], ['#E6F3FF', glass], ['#5AB8FF', water]], { white: RR(64, 63, 5, 24, 2.5) });
}
{
  const r = raised();
  const plate = E(73, 84, 25, 9), food = 'M57 82C57 69 64 62 73 62C82 62 89 69 89 82C83 86 63 86 57 82Z';
  pic('ikatu-karu', [['#FFD34E', r.sleeve], ['#F2C08F', r.hand], ['#FFFFFF', plate], ['#E5A15A', food]], {
    line: 'M65 56q-3-4 0-8q3-4 0-8M75 54q-3-4 0-8q3-4 0-8M84 57q-3-4 0-8', white: E(67, 69, 4, 2.4),
  });
}
/* The same hand for 1.º grado's «Ikatúpa…?» (unit 6): asked beside the chair, the eye, the ball or the pencil. Leave to
   come in is asked at the door itself: the hand beside it said «hola», or «alto» */
{
  const r = raised();
  const arm = geom({ f: [{ fill: '#FFD34E', d: r.sleeve }, { fill: '#F2C08F', d: r.hand }] });
  const ask = (key, of, s, tx, ty) => compose(key, [[arm, null], [geom(PICS[of]), { s, tx, ty }]]);
  ask('ikatu-guapy', 'apyka', 0.64, 40, 37);
  ask('ikatu-hecha', 'resa', 0.6, 42.5, 38);
  ask('ikatu-nembosarai', 'pelota', 0.66, 41.5, 41.5);
  ask('ikatu-haiha', 'haiha', 0.62, 46, 39.5);
}
{
  /* ikatu-ike: «¿puedo entrar?»: the child knocks at okẽ's door, which is shut, and calls; three marks at its knuckles.
     The whole child is there, so that this is not okẽ, the door by itself, nor eipe'a, where it opens and there is only
     a hand. Its trousers are of the door's wood, for want of a seventh colour */
  const x = 22, y = 42.8, r = 14, f = kidFace(x, y, r, { dx: 2.6, m: 2.8 });
  const shirt = weld('M10.6 79C9.8 69 10.8 61.4 16 56.6H27.4C32.6 61.4 33.4 69 32.6 79Z', stroke('M27 62.4C37 64.8 46 60.8 51 52.6', 8.8)), fist = fuse(C(55, 46.2, 6.8), stroke('M52.6 41.4L58.4 40.6', 5.4));
  const knock = [-66, -14, 38].map((deg) => { const a = (deg * Math.PI) / 180, at = (d) => n(56 + d * Math.cos(a)) + ' ' + n(45 + d * Math.sin(a)); return inked(`M${at(11.4)}L${at(18.6)}`, 3.6); }).join('');
  pic('ikatu-ike', [[DOOR.WALL, DOOR.wall], [DOOR.FRAME, DOOR.frame(DOOR.dx)], [DOOR.WOOD, DOOR.leaf(DOOR.dx) + inked('M17.4 79L16.8 89.2', 7.6) + inked('M26 79L26.6 89.2', 7.6)], [DOOR.PANEL, DOOR.panels(DOOR.dx)],
    [DOOR.GOLD, DOOR.handle(DOOR.dx) + shirt], ['#E0A47A', C(x, y, r) + fist]],
  { ink: f.ink + hairOn('mop', x, y, r) + E(16.6, 92, 5.8, 2.9) + E(28.4, 92, 5.8, 2.9) + laugh(x + 2.9, y + 5.6, 4.2, 5.2), pink: f.pink, white: knock });
}

/* ---------- the names («Che réra…», «Mba'éichapa nde réra?»: Preescolar, unit 1) ----------
   The two are dealt side by side: who says his own name has his hand on his chest, who asks another's points at the
   other. Over it, in a speech bubble, who is named: his own face, or one not known yet. No name tag: to who cannot read
   it is a paper. */
{
  /* réra: Mborevi'i says who he is: «Che réra Mborevi'i». He is in no other of these pictures. His chest is pale, as
     the mascot's, or the brown hand on it is not seen */
  const FUR = '#A0704E', head = geom(PICS.mborevi);
  const body = geom({ f: [{ fill: FUR, d: 'M6 98C4 80 13 62 35 62C57 62 69 78 69 98Z' }, { fill: '#F6DDBE', d: 'M19 98C17 80 27 70 41 70C55 70 61 84 61 98Z' }] });
  const bub = geom({ f: [{ fill: '#FFFFFF', d: 'M70 2.6H86C93.4 2.6 97.4 7 97.4 14.6V30.6C97.4 38.2 93.4 42.6 86 42.6H79L66.6 54L68.6 42.6C61.6 42 57.4 37.8 57.4 30.6V14.6C57.4 7 62.6 2.6 70 2.6Z' }] });
  /* his face again, small: one outline, and only what still shows at 48 px */
  const s = 0.385, tx = 57.4, ty = 6;
  const face2 = geom({ f: [{ fill: FUR, d: fuse(...head.f.map((l) => PATH.move(l.subs, { s, tx, ty }))) }],
    pink: E(28 * s + tx, 17.6 * s + ty, 6 * s, 9.4 * s) + E(47 * s + tx, 58.6 * s + ty, 7.4 * s, 4.8 * s), ink: E(54.4 * s + tx, 43.7 * s + ty, 7.4 * s, 8.8 * s) + inked(`M${n(49.6 * s + tx)} ${n(61 * s + ty)}q${n(5.4 * s)} ${n(5.4 * s)} ${n(11 * s)} 0`, 2.2) });
  const arm = geom({ f: [{ fill: FUR, d: weld(stroke('M65 92C63 84 55 80.4 43 80.4', 12), C(37.4, 80.4, 8.4)) }], line: 'M29.4 77.6H36M29.6 83.2H36' });
  compose('réra', [[body, null], [head, { s: 0.66, tx: -5.8, ty: 13.4 }], [bub, null], [face2, null], [arm, null]]);
}
{
  /* nde-réra: one child asks another its name: she points at it, and over her, in what she says, there is somebody
     without a face, and a question. She is all in the picture: with only her hand nobody knew who was asking. Apart,
     the head and the question mark are each as large as they must be at 48 px; one inside the other was an eye */
  const y = 68.4, r = 14, a = kidFace(20.4, y, r, { dx: 2.4, side: 0.76, m: 2.6 }), b = kidFace(81, y, r, { dx: -2.2 });
  const bub = 'M16 2.6H70C78 2.6 82.4 7 82.4 15V31C82.4 39 78 43.4 70 43.4H60.4L43.6 56.4L49 43.4H16C8 43.4 3.6 39 3.6 31V15C3.6 7 8 2.6 16 2.6Z';
  const who = fuse(C(30, 20, 12.4), RR(24.7, 27, 10.6, 10, 2), 'M14.6 43.4C14.6 35 20.8 32 30 32C39.2 32 45.4 35 45.4 43.4Z');
  const asks = weld(bust(20.4, 84, 16.2, 98), stroke('M26 89H41', 8)), points = weld(RR(40, 83.4, 11.2, 11.2, 4.4), stroke('M46 86.8H58.6', 6), stroke('M44 85.8L48.4 80', 5));
  pic('nde-réra', [['#FFFFFF', bub], ['#D9D0F0', who], ['#FFD34E', bust(81, 84, 16.2, 98)], ['#3FA7F5', asks], ['#E0A47A', C(20.4, y, r) + C(81, y, r) + points], ['#3B2A4A', hairOn('long', 20.4, y, r) + hairOn('mop', 81, y, r, true)]],
    { ink: a.ink + b.ink + qmark(63, 23, 29, 6.2), pink: a.pink + b.pink, line: a.line + b.line });
}

/* ---------- «Tengo … años» (the child's own line, 1.º grado) ----------
   a birthday cake whose candle is a question mark: it asks for the child's own age and shows no number (n6, or
   poteĩ-ary, would tell a child of seven to say «six») */
{
  const plate = E(50, 89, 43, 7), cake = 'M17 62L83 62L83 80C83 87 68 90 50 90C32 90 17 87 17 80Z';
  const icing = 'M17 58C17 50 24 48 32 48L68 48C76 48 83 50 83 58L83 68C80 74 73 74 71 68C68 74 59 75 56 69C53 76 43 76 41 69C38 75 29 74 27 68C25 73 19 72 17 68Z';
  const candle = 'M37 28C36 15 64 14 64 28C64 37 55 36 55 43L45 43C45 32 54 34 54 28C54 24 47 24 47 28Z' + RR(45, 45, 10, 7, 2);
  const flame = 'M50.5 2C55 7 57 10 55 13.5C53 16.5 47.5 16.5 46 13.5C44.5 10 47 7 50.5 2Z';
  pic('ary', [['#FFFFFF', plate], ['#E5A15A', cake], ['#FF8FAB', icing], ['#8EC5FF', candle], ['#FFD34E', flame]], {
    white: E(28, 55, 4, 2.2), line: 'M27 81v.1M41 84v.1M59 84v.1M73 81v.1',
  });
}
{
  /* poteĩ-ary: «tengo seis años»: a child behind its cake, the candles three at each side of it, apart enough to be
     counted, and a 6. The child, for it is who is six: a cake alone says «cumpleaños» */
  const xs = [8.2, 19.6, 31, 69, 80.4, 91.8], f = kidFace(50, 20.6, 14, { m: 3.6 });
  const cake = 'M4 60H96V86C96 93.6 90 97.4 80 97.4H20C10 97.4 4 93.6 4 86Z';
  const icing = 'M4 60C4 55 8 53 14 53H86C92 53 96 55 96 60V62.6C93.8 68.6 82.8 68.6 80.6 62.6C78.4 68.6 67.4 68.6 65.2 62.6C63 68.6 52.2 68.6 50 62.6C47.8 68.6 37 68.6 34.8 62.6C32.6 68.6 21.6 68.6 19.4 62.6C17.2 68.6 6.2 68.6 4 62.6Z';
  const flame = (x) => W(PATH.move(T('M0 0C3.4 5.2 4.4 8 3.5 11.2C2.4 14.4 -2.4 14.4 -3.5 11.2C-4.4 8 -3.4 5.2 0 0Z'), { tx: x, ty: 28.6 }));
  pic('poteĩ-ary', [['#FFD34E', bust(50, 36.2, 12.8, 61) + xs.map(flame).join('')], ['#E0A47A', C(50, 20.6, 14)], ['#3B2A4A', hairOn('mop', 50, 20.6, 14)],
    ['#6EC6FF', xs.map((x) => RR(x - 3.2, 42.6, 6.4, 14, 2)).join('')], ['#9C6A45', cake], ['#FF8FAB', icing]],
  { ...f, white: numeral(6, [36, 69, 28, 26.4], 7.2) });
}

/* ---------- moving and placing («Moõpa?», 2.º grado, unit 5) ---------- */
{
  /* eipe'a: «abrí»: okẽ's door pulled open toward us on its hinge, and light where the leaf was; the hand that opens it
     holds its edge, for an open door by itself says «pasá». Brown in the middle is shut, yellow in the middle is open,
     and that is seen first. Only the hand: with a whole child at the door it would be ikatu-ike */
  const hand = fuse(C(19.6, 55.6, 7.6), stroke('M17 49.4H26', 5), stroke('M18 55.4H27.4', 5), stroke('M17 61.2H26', 5));
  pic("eipe'a", [[DOOR.WALL, DOOR.wall], [DOOR.FRAME, DOOR.frame(DOOR.dx) + 'M13.4 47.6V64L3 70.4V53Z'], [DOOR.LIGHT, DOOR.leaf(DOOR.dx)], [DOOR.WOOD, 'M46 20.2L25 9.8C22.8 8.8 21.4 9.6 21.4 11.8V93.4C21.4 95.6 22.8 96.4 25 95.4L46 88Z'],
    [DOOR.PANEL, 'M41 28.6L27.8 22.8V44L41 46.2ZM41 64.4L27.8 66.8V85.6L41 80.2Z'], ['#E0A47A', hand]]);
}
/* ajaka: a low round woven basket, open, no handle, seen a little from above: its inside (the opening) and its body,
   whose front rim hides the lower part of a thing put in it. The scenes take the two apart (the inside behind the
   thing, the body in front); turned upside down (ajakaDown, scenes only) its base is a top a thing can sit on whole */
const AJAKA = {
  inside: E(50, 44, 40, 12),
  body: 'M10 44C10 70 26 88 50 88C74 88 90 70 90 44A40 12 0 0 1 10 44Z',
  weave: 'M11.5 58C24 71 76 71 88.5 58M17 73C30 84 70 84 83 73M28 62.5V73.5M50 65.5V78.5M72 62.5V73.5M39 77V83.5M61 77V83.5',
};
pic('ajaka', [['#C9A04E', AJAKA.inside], ['#E5C08A', AJAKA.body]], { line: AJAKA.weave });
const AJAKA_DOWN = {
  body: 'M10 84C10 62 24 46 50 46C76 46 90 62 90 84A40 12 0 0 1 10 84Z',
  weave: 'M17 61C30 52 70 52 83 61M11.5 75C25 65 75 65 88.5 75M32 50.5V56M68 50.5V56M24 61V70M41 57.5V67M59 57.5V67M76 61V70M31 71.5V84M50 69.5V86M69 71.5V84',
};
{
  /* jaha: «¡vamos!»: the child and Mborevi'i set off for school, and the child points at it. The two are as large as
     they can be, the school small, at the end, and there is nothing else: with a path, lines of motion and both of them
     small, nobody saw at 48 px what animal it was. He is the walking mascot of project/Mborevi.dc.html (the mborevi
     picture is only his head), caught in mid-stride, since its legs swing only by animation. Six fills: he and the
     school's doors are one brown, and the bag is of the roof's red */
  /* the mascot's shapes in its own 210 by 170 box: the head and the ear grown by 1.12 about (150, 86) as it draws them,
     the ear tilted as when he walks, each leg swung about its hip */
  const big = (subs) => PATH.move(PATH.move(subs, { tx: -150, ty: -86 }), { s: 1.12, tx: 150, ty: 86 });
  const oval = (cx, cy, rx, ry) => T(E(cx, cy, rx, ry));
  const legAt = (x, y, w, h, deg) => PATH.turn(T(RR(x, y, w, h, 10)), x + w / 2, y + 4, deg);
  const body = T('M34 98C34 68 64 56 96 60C122 63 136 78 134 98C132 118 110 126 84 126C56 126 34 120 34 98Z');
  const tail = T('M37 88C28 85 24 94 29 98C32 100 35 99 37 97Z');
  const head = big(T('M120 104C111 90 114 66 134 56C150 48 168 52 176 62C186 65 197 74 198 86C199 94 193 99 187 97C183 95 182 91 178 91C176 100 167 110 153 112C138 114 125 111 120 104Z'));
  const ear = big(PATH.turn(oval(132, 50, 11, 15), 132, 54, -24));
  const inEar = big(PATH.turn(oval(132, 51.5, 6, 9.5), 132, 54, -24));
  const legs = [legAt(44, 108, 22, 38, 20), legAt(108, 106, 22, 40, -20), legAt(64, 108, 22, 36, -18), legAt(124, 106, 22, 38, 18)];
  /* his silhouette: body, tail, ear, head and legs as one outline; the head's own outline where it lies over his
     body and ear (his neck, the base of his ear) drawn as a line, as the mascot shows it */
  const sil = PATH.union([body, tail, ear, head].concat(legs), 0.5, 0.35);
  const headPts = head.map((s) => PATH.points(s, 0.4))[0];
  const under = [body, ear].map((g) => g.map((s) => PATH.points(s, 0.5)));
  const neck = [];
  let run = [];
  headPts.concat([headPts[0]]).forEach((p) => {
    if (under.some((polys) => PATH.inside(polys, p[0], p[1]))) run.push(p);
    else { if (run.length > 2) neck.push(run); run = []; }
  });
  if (run.length > 2) neck.push(run);
  const neckD = neck.map((r) => PATH.simplify(r, 0.35)).map((r) => 'M' + r.map(([x, y]) => PATH.n(x) + ' ' + PATH.n(y)).join('L')).join('');
  /* of his cream stripes and spots (white here), as many as hold at 48 px, where the child does not cover him */
  const tapir = {
    f: [{ fill: '#A0704E', subs: sil }],
    pink: [].concat(inEar, big(oval(153, 94, 8.4, 5.2))),
    white: [].concat(stroke('M66 79C76 76.6 88 80 98 77.4', 7.4), stroke('M67 98C73 96.6 77 97.4 82 98.6', 7.4), T(C(97, 97, 4.2))),
    ink: [].concat(big(oval(157, 77, 7.6, 8.8)), big(oval(192, 88, 2.4, 3))),
    line: [].concat(T(neckD), big(T('M154 101q6 5 12 0'))),
    lineW: 3,
  };
  /* the child, drawn in the 100 box: mitã's head, hair and face, its bag on its back, an arm out to the school, its
     legs in stride (ink, as dark trousers) */
  const x = 21, y = 36.6, r = 12.6, f = kidFace(x, y, r, { dx: 3, m: 2.8 });
  const child = {
    f: [
      { fill: SCHOOL.RED, subs: T(RR(2.6, 50.6, 14, 22, 5)) },
      { fill: '#FFD34E', subs: T(weld('M10 78.6C9 66.6 11 54.6 16 49.6H25C31 54.6 32 66.6 31 78.6Z', stroke('M25 57.6L38 51.6', 8.6))) },
      { fill: '#E0A47A', subs: T(C(x, y, r) + fuse(C(42, 49.6, 5), stroke('M42 49L52.4 45', 5))) },
    ],
    pink: T(f.pink), white: [], line: T(f.line), lineW: 3,
    ink: [].concat(T(hairOn('mop', x, y, r)), T(f.ink), stroke('M15.6 78.6L11.4 91.6', 7.6), stroke('M25.6 78.6L30.4 91.6', 7.6), T(E(12.4, 94, 5.6, 2.9) + E(33, 94, 5.6, 2.9))),
  };
  /* the school of mbo'ehao, small, at the top right, without its window */
  const sch = (d) => PATH.move(T(d), { s: 0.41, tx: 56.6, ty: 1.6 });
  const school = {
    f: [{ fill: SCHOOL.WALL, subs: sch(SCHOOL.wall) }, { fill: SCHOOL.RED, subs: sch(SCHOOL.roof + SCHOOL.red) }, { fill: SCHOOL.BLUE, subs: sch(SCHOOL.blue) }, { fill: '#A0704E', subs: sch(SCHOOL.doors(33, 67.6)) }],
    pink: [], white: sch(SCHOOL.white(11, 51.8)), ink: sch(SCHOOL.pole(7.6)), line: [], lineW: 3,
  };
  compose('jaha', [[school, null], [tapir, { s: 0.42, tx: 11.4, ty: 35.1 }], [child, null]], { lineW: 2.6 });
}

/* ---------- songs, rhymes and tongue twisters (2.º grado, unit 6) ---------- */
{
  /* purahéi: «canción»: two eighth notes joined by a beam, the sign of music a child knows before reading, and nothing
     written. Round heads tilted up to the right, straight stems and the beam in a dark plum, like printed notes; the
     left head smiles, with the face these pictures give a dark fill (white eyes with ink pupils, as the black paint
     blob's, a white smile, pink cheeks), and the right one has a shine; a soft disc in the palette's mint behind them,
     and two short curved sound lines at the top right, beside the beam. No star and no yellow, so that it is not taken
     for mbyja or kuarahy, which night 3 deals beside it; no bubble, so that it is not taken for a word said (ñe'ẽ) or a
     question (porandu). Three outlined fills: the disc, the heads with their stems, the beam */
  const RX = 12, RY = 9.2, TILT = -20, STEM = 7.4, BEAM = 11;
  const t = (TILT * Math.PI) / 180, co = Math.cos(t), si = Math.sin(t);
  /* a head's half width: its right tip is that far right of its centre */
  const half = Math.hypot(RX * co, RY * si);
  /* where the upright line at x meets the head centred on (cx, cy): the higher of its two points, on the head's top */
  const meet = (cx, cy, x) => {
    const phi = Math.atan2(-RY * si, RX * co), k = Math.acos((x - cx) / half);
    return Math.min(...[phi + k, phi - k].map((u) => cy + RX * Math.cos(u) * si + RY * Math.sin(u) * co));
  };
  /* a note's stem rises from its head, its right side just inside the head's right tip: one outline, down the stem's
     left side, round the head and up its right side, so that no line crosses where they join */
  const stemLeft = (cx) => cx + half - 0.4 - STEM;
  const note = (cx, cy, top) => {
    const xa = stemLeft(cx), xb = xa + STEM;
    return `M${n(xa)} ${n(top)}L${n(xa)} ${n(meet(cx, cy, xa))}A${RX} ${RY} ${TILT} 1 0 ${n(xb)} ${n(meet(cx, cy, xb))}L${n(xb)} ${n(top)}Z`;
  };
  const heads = [[31.5, 67.5], [58, 60]];
  /* the beam rises from the left stem's left side to the right stem's right side; each stem ends inside it, 2 below
     its top edge, so that the beam covers the stem's end */
  const x0 = stemLeft(heads[0][0]), x1 = stemLeft(heads[1][0]) + STEM, y0 = 37, y1 = 30;
  const yAt = (x) => y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
  const notes = heads.map(([cx, cy]) => note(cx, cy, yAt(stemLeft(cx)) + 2)).join('');
  const beam = P([[x0, y0], [x1, y1], [x1, y1 + BEAM], [x0, y0 + BEAM]]);
  /* a point of the left head's face, (dx, dy) from its centre before the head's tilt */
  const [fx, fy] = heads[0];
  const at = (dx, dy) => [fx + dx * co - dy * si, fy + dx * si + dy * co];
  const dot = (dx, dy, r) => { const [x, y] = at(dx, dy); return C(x, y, r); };
  /* the face: two white eyes with an ink pupil each, a white smile (a thin crescent, since an ink line would not show
     on the plum) and pink cheeks, all turned with the head */
  const eyes = dot(-4.4, -1.6, 2.4) + dot(4.4, -1.6, 2.4);
  const pupils = dot(-4.1, -1.3, 1.25) + dot(4.7, -1.3, 1.25);
  const [sa, sb, sc, sd] = [at(-2.8, 2.6), at(2.8, 2.6), at(0, 5.6), at(0, 4.2)];
  const smile = `M${n(sa[0])} ${n(sa[1])}Q${n(sc[0])} ${n(sc[1])} ${n(sb[0])} ${n(sb[1])}Q${n(sd[0])} ${n(sd[1])} ${n(sa[0])} ${n(sa[1])}Z`;
  const cheek = (dx) => { const [x, y] = at(dx, 3.2); return E(x, y, 1.9, 1.2); };
  /* the shine, a small oval tilted as the head is, up on its left */
  const shine = ([cx, cy]) => {
    const rx = RX * 0.36, ry = RY * 0.26, x = cx - RX * 0.32, y = cy - RY * 0.3, dx = rx * co, dy = rx * si;
    return `M${n(x - dx)} ${n(y - dy)}a${n(rx)} ${n(ry)} ${TILT} 1 0 ${n(2 * dx)} ${n(2 * dy)}a${n(rx)} ${n(ry)} ${TILT} 1 0 ${n(-2 * dx)} ${n(-2 * dy)}Z`;
  };
  /* the sound lines: two short arcs round the beam's right end, opening away from it */
  const ox = x1, oy = y1 + BEAM / 2;
  const arc = (r, a0, a1) => {
    const p = (a) => [ox + r * Math.cos((a * Math.PI) / 180), oy + r * Math.sin((a * Math.PI) / 180)];
    const [ax, ay] = p(a0), [bx, by] = p(a1);
    return `M${n(ax)} ${n(ay)}A${r} ${r} 0 0 1 ${n(bx)} ${n(by)}`;
  };
  pic('purahéi', [['#B8F0E0', C(50, 50, 42)], ['#4A3A6A', notes], ['#4A3A6A', beam]],
    { white: eyes + smile + shine(heads[1]), ink: pupils, pink: cheek(-7.6) + cheek(7.6), line: arc(7.5, -42, 38) + arc(13, -42, 38) });
  /* the sound lines heavier than a picture's own, as maitei's motion lines are, so that they hold at 48 px */
  PICS['purahéi'].lineW = 3.4;
}

/* ---------- scenes: a thing put somewhere («Moõpa?», 2.º grado, unit 5) ----------
   A scene shows a thing (obj) placed by a relation to another (ref): on, under, in, beside, near, far, as one picture
   of the two, keyed obj@rel@ref («aranduka@on@apyka», the book on the chair). The relations each ref allows are those
   that read clearly with it (the check of the unit's Guarani): on, under and beside the chair; in, on and beside the
   basket (on the basket turned upside down, so that the thing sits plainly on top and never on the rim, where it would
   read as in); beside, on and under the bed, the thing small and wholly under its frame, between its legs (made longer
   for that); and near and far from Mborevi'i, who stands for the one who speaks (far: small and away at the top right).
   Every relation its ref allows is drawn for every scene a lesson uses, since the place game (Pick) shows them side by
   side. */
const SCENE_RELS = { apyka: ['on', 'under', 'beside'], ajaka: ['in', 'on', 'beside'], tupa: ['beside', 'on', 'under'], mborevi: ['near', 'far'] };
const REF = {
  apyka: geom(PICS.apyka),
  tupa: moved(geom(PICS.tupa), null, [78, 16]),
  mborevi: geom(PICS.mborevi),
  ajaka: geom(PICS.ajaka),
  ajakaBack: geom({ f: [{ fill: '#C9A04E', d: AJAKA.inside }] }),
  ajakaFront: geom({ f: [{ fill: '#E5C08A', d: AJAKA.body }], line: AJAKA.weave }),
  ajakaDown: geom({ f: [{ fill: '#E5C08A', d: AJAKA_DOWN.body }], line: AJAKA_DOWN.weave }),
};
/* the scale that fits a geometry's fills into w by h; a move that puts them at a scale, centred on cx, standing on
   `bottom` (or hanging from `top`) */
const fitIn = (g, w, h) => { const b = fillBox(g); return Math.min(w / (b[2] - b[0]), h / (b[3] - b[1])); };
const at = (g, s, cx, bottom) => { const b = fillBox(g); return { s, tx: cx - (s * (b[0] + b[2])) / 2, ty: bottom - s * b[3] }; };
const atTop = (g, s, cx, top) => { const b = fillBox(g); return { s, tx: cx - (s * (b[0] + b[2])) / 2, ty: top - s * b[1] }; };
const yOf = (m, y) => y * m.s + m.ty;
/* each relation as parts, back to front ([geometry, move]); o: the thing's geometry */
const LAYOUT = {
  apyka: {
    on(o) { const r = REF.apyka, m = at(r, 0.92, 46, 97); return [[r, m], [o, at(o, fitIn(o, 46, 50), 51, yOf(m, 50) + 1.5)]]; },
    /* behind the chair, under its seat, between its legs */
    under(o) { const r = REF.apyka, m = at(r, 1, 50, 96); return [[o, at(o, fitIn(o, 40, 29), 50, 96)], [r, m]]; },
    beside(o) { const r = REF.apyka; return [[r, at(r, 0.72, 25, 96)], [o, at(o, fitIn(o, 44, 54), 72, 96)]]; },
  },
  ajaka: {
    /* the thing behind the basket's front: only its top shows above the rim */
    in(o) {
      const m = at(REF.ajaka, 0.95, 50, 97), s = fitIn(o, 50, 60), h = s * (fillBox(o)[3] - fillBox(o)[1]);
      return [[REF.ajakaBack, m], [o, at(o, s, 50, yOf(m, 56) + 0.42 * h)], [REF.ajakaFront, m]];
    },
    on(o) { const r = REF.ajakaDown, m = at(r, 0.95, 50, 97); return [[r, m], [o, at(o, fitIn(o, 40, 46), 50, yOf(m, 46) + 2.5)]]; },
    beside(o) { const r = REF.ajaka; return [[r, at(r, 0.6, 28, 95)], [o, at(o, fitIn(o, 40, 46), 73, 95)]]; },
  },
  tupa: {
    on(o) { const r = REF.tupa, m = at(r, 0.94, 50, 97); return [[r, m], [o, at(o, fitIn(o, 44, 40), 60, yOf(m, 48) + 6)]]; },
    /* small and wholly under the frame, between the legs: it cannot be taken for beside */
    under(o) {
      const r = REF.tupa, m = at(r, 0.94, 50, 97), top = yOf(m, 74) + 3, floor = yOf(m, 102) + 1.5;
      return [[o, at(o, fitIn(o, 44, floor - top), 50, floor)], [r, m]];
    },
    beside(o) { const r = REF.tupa; return [[r, at(r, 0.66, 30, 96)], [o, at(o, fitIn(o, 38, 36), 77, 96)]]; },
  },
  mborevi: {
    near(o) { const r = REF.mborevi; return [[r, at(r, 0.6, 30, 90)], [o, at(o, fitIn(o, 40, 48), 76, 92)]]; },
    far(o) { const r = REF.mborevi; return [[r, at(r, 0.6, 30, 90)], [o, atTop(o, fitIn(o, 30, 30), 81, 4)]]; },
  },
};
/* ---------- using the things of the house («Mba'éichapa ojeporu?», 3.º grado, unit 1) ----------
   Night 1: the four things a task needs. */
{
  // typycha: a straw broom, leaning
  const t = (d) => turn(d, 50, 50, 24);
  const straw = 'M39 54L61 54C62 65 67 76 75 86C59 91 41 91 25 86C33 76 38 65 39 54Z';
  pic('typycha', [['#B9773F', t('M46.5 5C46.5 1 53.5 1 53.5 5L53.5 52L46.5 52Z')], ['#F2CF6B', t(straw)], ['#E8463F', t('M38 48L62 48L63 58L37 58Z')]],
    { line: t('M43 64L38 83') + t('M50 64L50 85') + t('M57 64L62 83') });
}
{
  // jetapa: open scissors, the blades up, a screw where they cross
  const pv = [50, 54];
  const half = (s) => turn(`M${50 - 6 * s} 58L${50 - 6 * s} 20C${50 - 5 * s} 10 ${50 + 1 * s} 6 ${50 + 4 * s} 4L${50 + 5 * s} 58L${50 + 9 * s} 72L${50 + 1 * s} 72Z`, pv[0], pv[1], -17 * s);
  const rings = C(29, 81, 14) + C(29, 81, 7.5) + C(71, 81, 14) + C(71, 81, 7.5);
  pic('jetapa', [['#FF5C8A', rings], ['#C9CDE0', half(-1)], ['#E4E7F4', half(1)]], { ink: C(50, 53, 3) });
}
{
  // havõ: a bar of soap in its suds, three bubbles
  const bar = 'M16 56C16 46 24 42 34 42L68 42C78 42 86 46 86 56L86 64C86 74 78 78 68 78L34 78C24 78 16 74 16 64Z';
  const top = 'M16 54C16 45 24 41 34 41L68 41C78 41 86 45 86 54C86 63 78 67 68 67L34 67C24 67 16 63 16 54Z';
  const suds = 'M12 84C6 76 16 68 23 73C28 65 40 67 42 75C50 69 60 72 61 79C68 74 80 76 79 85C78 92 70 93 64 92L22 92C16 92 13 89 12 84Z';
  const bubbles = C(72, 22, 11) + C(50, 28, 6.5) + C(90, 34, 5);
  pic('havõ', [['#F58CB0', bar], ['#FFC2D6', top], ['#D6EEFF', bubbles], ['#FFFFFF', suds]],
    { white: E(68, 18, 3.4, 2.4) + E(48, 26, 2, 1.4) + E(34, 49, 9, 3), line: 'M40 55q11 5 22 0' });
}
{
  // japepo: a cooking pot with two handles, steam over it
  const body = 'M18 44L82 44L80 72C79 84 68 90 50 90C32 90 21 84 20 72Z';
  const ears = 'M20 52C8 50 4 56 6 62C8 68 14 69 21 68L21 62C16 63 12 62 12 59C12 57 15 57 20 58ZM80 52C92 50 96 56 94 62C92 68 86 69 79 68L79 62C84 63 88 62 88 59C88 57 85 57 80 58Z';
  pic('japepo', [['#5C6480', ears], ['#7C87A8', body], ['#A9B2CC', RR(13, 36, 74, 11, 5.5)]],
    { white: 'M29 54C28 64 29 72 33 79C29 76 26 70 26 60C26 57 27 54 29 54Z', line: 'M36 28q-5-6 0-11q5-5 0-11M50 28q-5-6 0-11q5-5 0-11M64 28q-5-6 0-11q5-5 0-11' });
}
/* Night 2: the lamp and the television, lit and dark: the same drawing on a bright and on a night ground, so that the
   pair differs in one thing only, which is what «emyendy» and «embogue» say. */
{
  const shade = 'M34 34L66 34L80 58L20 58Z', cord = 'M47.5 8L52.5 8L52.5 34L47.5 34Z', bulb = 'M38 58L62 58C62 68 57 74 50 74C43 74 38 68 38 58Z';
  const room = RR(6, 6, 88, 88, 14);
  pic('tesape-on', [['#FFE27A', room], ['#7A5230', cord], ['#FFFFFF', bulb], ['#E8463F', shade]],
    { white: 'M38 38L46 38L38 53L30 53Z', line: 'M50 80v7M34 76l-5 6M66 76l5 6M22 67l-7 3M78 67l7 3' });
  pic('tesape-off', [['#2E2272', room], ['#8E86B8', cord], ['#6A6390', bulb], ['#A9455A', shade]], { white: '' });
}
{
  const room = RR(6, 6, 88, 88, 14);
  const set = RR(16, 32, 68, 48, 8), glass = RR(22, 38, 46, 36, 6), legs = 'M28 80L36 80L32 88L26 88ZM64 80L72 80L74 88L68 88Z';
  const ears = 'M48 32L34 16L37 13L51 29L64 12L67.5 15L54 32Z';
  const knobs = C(76, 46, 2.6) + C(76, 56, 2.6);
  const f = face(45, 54, 0.85);
  pic("ta'ãngambyry-on", [['#FFE27A', room], ['#8A5A3C', legs + ears], ['#C97B4A', set], ['#8FE3FF', glass]],
    { ...f, ink: f.ink + knobs, line: f.line });
  pic("ta'ãngambyry-off", [['#2E2272', room], ['#6B5A6E', legs + ears], ['#8D6470', set], ['#3B3558', glass]],
    { ink: knobs, white: 'M27 58L38 43L43 43L30 61Z' });
}
/* Night 3: a mbejú made in six steps: the hands washed, then the same bowl, seen a little from above, from step to
   step, the pan and the table. */
{
  // step 1: two hands washed under the tap, in suds
  const left = turn(hand(35, 62, 0.86), 35, 62, 24), right = turn(hand(65, 62, 0.86), 65, 62, -24);
  const tap = 'M34 4L58 4C66 4 68 8 68 14L68 20L56 20L56 15L34 15Z', water = 'M57.5 20L66.5 20L68 58L56 58Z';
  const suds = 'M20 88C14 80 24 71 32 76C36 67 48 68 51 76C57 67 69 69 70 77C79 72 87 81 80 89C78 94 70 95 64 94L34 94C28 95 22 93 20 88Z';
  const bubbles = C(18, 38, 6.5) + C(84, 36, 8) + C(26, 24, 4.4);
  pic('jepohei', [['#A9B2CC', tap], ['#8FD3FF', water], ['#E8AE84', left], ['#F2C08F', right], ['#D6EEFF', bubbles], ['#FFFFFF', suds]],
    { white: E(81.5, 33, 2.6, 1.8) + E(16, 36, 2, 1.4) + E(40, 9, 5, 1.6), line: 'M29 85q4-5 9-1M59 82q5-5 9 1' });
}
{
  const bowl = 'M14 58C24 70 76 70 86 58C86 80 72 93 50 93C28 93 14 80 14 58Z';
  const mouth = E(50, 58, 36, 11), shine = E(25, 74, 3.6, 6);
  // step 2: starch heaped in the bowl, a piece of cheese and a spoon of fat falling in
  const heap = 'M20 60C24 46 36 38 50 38C64 38 76 46 80 60C66 68 34 68 20 60Z';
  const cheese = turn('M13 11L41 11L41 27L13 27Z', 27, 19, -14);
  const spoon = 'M60 22C58 16 64 10 71 11C76 12 78 15 78.5 17L95 10L97 15L79.5 23C76 31 63 31 60 22Z';
  const fat = 'M61 18C60 9 68 3 74 7C80 8 80 15 78 19C74 23 64 23 61 18Z';
  pic('mbeju-1', [['#4AA8E0', mouth], ['#FFFFFF', heap], ['#6EC6FF', bowl], ['#FFD84D', cheese], ['#A9B2CC', spoon], ['#FFF3DC', fat]],
    { ink: C(21, 20.5, 1.7) + C(29, 15.5, 1.7) + C(33, 21.5, 1.7), white: shine, line: 'M27 31v4M70 32v4' });
  // step 3: salt shaken in, and milk poured from its glass (kamby's)
  const glass = (d) => turn(d, 50, 50, 118).replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (m, x, y) => n(70 + (x - 50) * 0.56) + ' ' + n(23 + (y - 50) * 0.56));
  const stream = 'M51 28C46 31 44 37 44 45L44 58C46 61 52 61 54 58L54 45C54 40 55 37 59 35Z';
  const shaker = (d) => turn(d, 18, 20, 148);
  pic('mbeju-2', [['#4AA8E0', mouth], ['#FFF0C2', E(50, 60, 32, 8.6)], ['#6EC6FF', bowl], ['#FFFFFF', stream],
    ['#D6EBFF', glass('M26 14L74 14L67 90L33 90Z') + shaker('M10 16L26 16L28 36L8 36Z')], ['#FFFFFF', glass('M50 26L72.5 30L67 90L33 90L30.5 62Z') + shaker('M10 16C10 4 26 4 26 16Z')]],
    { white: shine, ink: C(27, 41, 1.3) + C(32, 45, 1.3) + C(27, 49, 1.3) + C(34, 38, 1.3), line: shaker('M15 11L15 12M21 11L21 12M18 9L18 10') });
  // step 4: a hand mixing it
  const hd = turn(hand(50, 34, 0.84), 50, 34, 184);
  pic('mbeju-3', [['#4AA8E0', mouth], ['#FFF0C2', E(50, 60, 32, 8.6)], ['#6EC6FF', bowl], ['#E8AE84', hd], ['#FFD34E', 'M33 5L68 5L68 18L33 18Z']],
    { white: shine, line: 'M24 60q3 5 10 6M76 60q-3 5 -10 6' });
}
{
  // step 5: the mbejú in the pan, on the fire
  const flames = 'M18 94C12 84 20 78 22 70C28 74 30 78 30 82C34 78 36 72 36 66C44 72 46 78 46 82C50 78 52 72 52 66C60 72 62 78 62 82C66 78 68 74 68 70C76 78 78 86 72 94Z';
  const inner = 'M28 94C26 88 30 86 32 82C36 86 38 88 40 90C42 87 43 84 45 81C50 86 52 88 53 90C55 87 57 85 59 82C63 86 64 90 62 94Z';
  const pan = 'M8 46A37 13 0 0 1 82 46C82 58 74 68 62 68L28 68C16 68 8 58 8 46Z';
  pic('mbeju-4', [['#FF9A3D', flames], ['#FFD34E', inner], ['#4A4F68', pan + 'M80 42L97 37L99 44L81 50Z'], ['#6B7290', E(45, 46, 37, 12)], ['#F7DFB0', E(45, 45, 28, 8)]],
    { ink: C(34, 44, 1.4) + C(47, 41, 1.4) + C(56, 46, 1.4) + C(42, 48, 1.4), line: 'M32 28q-4-5 0-9q4-4 0-9M46 26q-4-5 0-9q4-4 0-9M60 28q-4-5 0-9q4-4 0-9' });
}
{
  // step 6: eating together: two children and the mbejú on its plate between them
  const kid = (x, skin, hair, shirt, long) => ({
    body: [shirt, `M${x - 21} 94C${x - 21} 70 ${x - 13} 58 ${x} 58C${x + 13} 58 ${x + 21} 70 ${x + 21} 94Z`],
    head: [skin, C(x, 42, 17)],
  });
  const a = kid(27, '#E0A47A', 0, '#FFD34E'), b = kid(73, '#E0A47A', 0, '#7CC46A');
  const hair = 'M11 41C9 27 18 21 27 23C34 19 44 26 43 41C39 33 33 30 27 33C22 30 14 33 11 41ZM57 44C54 28 62 21 73 22C84 21 92 28 89 44C91 50 91 56 88 60C85 56 86 46 84 38C78 32 68 32 62 38C60 46 61 56 58 60C55 56 55 50 57 44Z';
  const f1 = face(27, 43, 0.66), f2 = face(73, 43, 0.66);
  pic('jakaru', [[a.body[0], a.body[1]], [b.body[0], b.body[1]], ['#E0A47A', a.head[1] + b.head[1]], ['#3B2A4A', hair], ['#FFFFFF', E(50, 84, 30, 10)], ['#F7DFB0', E(50, 81, 22, 7)]],
    { ink: f1.ink + f2.ink + C(42, 80, 1.3) + C(52, 78, 1.3) + C(58, 82, 1.3), white: f1.white + f2.white, pink: f1.pink + f2.pink + E(31, 49.4, 2.6, 1.8) + E(69, 49.4, 2.6, 1.8), line: f1.line + f2.line });
}
/* ---------- 3.º grado's tales («Mombe'u», unit 2): the animals ----------
   Whole, from the side, facing right, standing on the bottom of the box: the tales' scenes (project/Scene.dc.html) put
   them in a place, turn them round and move them. A picture «x~2» is the second frame of x's walk or run. */
{
  /* karumbe: the red-footed tortoise of Paraguay: a dark high shell with a yellow patch on each plate, orange scales on
     its head and feet */
  const shell = 'M13 66C12 42 28 27 47 27C66 27 79 41 80 64C80 69 77 71 73 71L20 71C15 71 13 70 13 66Z';
  const rim = 'M12 66C24 71 68 71 81 63C85 65 85 72 80 74C62 79 28 79 14 74C9 72 9 67 12 66Z';
  const plates = 'M47 35L57 42L55 54L39 54L37 42ZM30 38L33 43L35 55L22 57C22 49 25 42 30 38ZM64 38C70 42 73 48 74 55L60 55L61 43Z';
  const tail = 'M16 70L5 76L18 78Z';
  const head = 'M72 66C77 62 78 56 79 50C80 42 86 38 91 39C97 40 99 45 98 50C97 56 92 58 89 61C86 68 82 73 76 74Z';
  const karumbe = (key, front, back) => pic(key, [
    ['#8A6F55', back + front + tail], ['#C08A54', head], ['#6E5138', shell], ['#F5C95B', plates], ['#8A6A48', rim],
  ], {
    ink: C(90, 47, 2.6), white: C(90.9, 46.1, 1), pink: E(86, 54, 2.8, 1.8),
    line: 'M92 54q2.5 1.5 4.5-.6',
  });
  karumbe('karumbe', RR(60, 70, 13, 19, 6), RR(22, 70, 13, 19, 6));
  karumbe('karumbe~2', 'M62 72L74 70L80 86C80 91 70 92 68 88Z', 'M24 71L36 72L30 88C27 92 18 91 17 87Z');
}
{
  /* ñandu guasu running: the neck stretched forward, the wings lifted, long strides */
  const body = 'M14 44C16 32 32 27 48 31C60 34 67 41 66 49C64 58 52 62 38 60C24 60 13 55 14 44Z';
  const wing = 'M22 38C12 32 7 24 6 15C12 18 16 18 20 21C22 16 24 14 28 12C30 22 38 26 47 36C42 46 28 46 22 38Z';
  const neck = 'M55 38C63 35 70 28 76 19C80 12 89 12 91 19C92 26 86 29 82 33C77 42 71 49 62 53Z';
  const beak = 'M89.4 15.6L97 20.6L89 24Z';
  const run = (key, legs) => pic(key, [['#B8A68E', body], ['#C9B8A0', neck], ['#D8C9B2', wing], ['#FFB547', beak]], {
    ink: C(84, 18.5, 2.4), white: C(84.8, 17.7, 0.9), line: legs, pink: E(80.6, 25, 2.4, 1.5), lineW: 3.6,
  });
  run('ñandu guasu-run', 'M46 59L62 68L60 86H69M34 59L22 70L8 74L6 81');
  run('ñandu guasu-run~2', 'M44 60L50 73L41 88H50M36 60L34 72L48 82L55 79');
}
{
  /* ñandu guasu worn out: the head low, the tongue out, a drop of sweat */
  const body = 'M18 58C18 44 32 38 48 40C58 42 64 48 66 56C66 66 56 72 40 72C26 72 18 66 18 58Z';
  const neck = 'M56 46C62 41 68 39 73 43C78 39 86 42 86 49C86 56 79 59 73 56C68 52 66 55 62 60Z';
  const beak = 'M85 46.6L95.4 51.4L84.4 55Z';
  const drop = 'M70 22C66 28 64 31 64 34A6 6 0 0 0 76 34C76 31 74 28 70 22Z';
  pic('ñandu guasu-tired', [['#B8A68E', body], ['#C9B8A0', neck], ['#FFB547', beak], ['#8FD3FF', drop]], {
    line: 'M36 72L32 92M50 72L54 92M28 92h8M50 92h8M28 56q10-8 22 0M75 47.6q2.6 2.6 5.2 0', pink: 'M86.4 55.4L91.6 53.6L91.8 60C91.4 63.6 87 63.6 86.8 60Z' + E(73.4, 52, 2, 1.3),
  });
}
{
  /* ka'i whole: the monkey of the ka'i pictures on its feet, its tail curled up behind */
  const tail = 'M34 72C20 78 7 68 8 54C9 45 20 43 22 51C23 57 16 57 17 62C19 69 28 69 35 63Z';
  const headOf = (x, y) => ({
    head: C(x - 17, y + 2, 6.4) + C(x, y, 18.5) + C(x + 17, y + 2, 6.4),
    face: `M${x - 9} ${y + 1}C${x - 9} ${y - 7} ${x - 2} ${y - 9} ${x + 4} ${y - 5}C${x + 10} ${y - 9} ${x + 16} ${y - 6} ${x + 16} ${y + 1}C${x + 16} ${y + 10} ${x + 11} ${y + 15} ${x + 4} ${y + 15}C${x - 4} ${y + 15} ${x - 9} ${y + 10} ${x - 9} ${y + 1}Z`,
  });
  const kai = (key, legs, arms, o = {}) => {
    const x = 50, y = 28, h = headOf(x, y);
    const eye = o.up ? -1 : 0;
    pic(key, [
      ['#7A4E34', legs + tail], ['#8C5A3C', 'M36 60C36 48 42 43 50 43C60 43 66 50 66 62C66 74 60 80 51 80C41 80 36 73 36 60Z'], ['#F2D2AE', E(54, 64, 8.4, 11)],
      ['#8C5A3C', h.head], ['#F2D2AE', h.face], ['#8C5A3C', arms],
    ], {
      ink: C(x + 0.5, y + eye + 1, 2.4) + C(x + 9.5, y + eye + 1, 2.4) + C(x + 4, y + 6, 0.9) + C(x + 7.4, y + 6, 0.9),
      white: C(x + 1.4, y + eye, 0.9) + C(x + 10.4, y + eye, 0.9),
      pink: C(x - 17, y + 2, 3) + E(x - 4, y + 7, 2.4, 1.5) + E(x + 13, y + 7, 2.2, 1.4),
      line: o.mouth || `M${x + 1.6} ${y + 10}q4 3.4 8 0`,
    });
  };
  kai("ka'i-walk", 'M40 74L51 77L46 92L35 92C33 89 36 87 38 87ZM53 77L64 72L70 87C73 87 75 89 74 92L63 92Z', 'M60 52C66 53 71 58 74 65C75 69 70 71 68 68C65 63 61 61 57 60Z');
  kai("ka'i-walk~2", 'M43 75L53 77L51 92L41 92C40 89 42 88 43 87ZM52 77L61 75L60 87C62 88 64 89 63 92L52 92Z', 'M59 53C64 56 66 62 66 69C66 73 61 73 60 69C60 64 58 62 54 60Z');
  kai("ka'i-run", 'M40 72L50 78L36 90L22 90C21 86 24 85 28 85ZM54 77L63 70L80 80C84 80 85 84 83 87L76 88Z', 'M60 52C68 50 75 46 80 40C84 38 87 42 85 45C80 54 70 61 58 61Z');
  kai("ka'i-run~2", 'M44 76L56 77L50 92L40 92C39 89 41 88 42 87ZM50 77L60 74L64 84C68 84 70 87 68 90L58 92Z', 'M58 52C66 54 72 54 79 52C83 52 84 56 81 58C73 62 64 63 55 60Z');
  kai("ka'i-look", 'M40 74L51 77L48 92L37 92C35 89 38 87 40 87ZM53 77L64 73L66 87C69 87 71 89 70 92L59 92Z', 'M60 52C66 48 70 42 70 36C71 32 77 33 76 38C75 48 68 58 58 60Z', { mouth: `M54.4 38.6a2 2 0 1 0 .1 0` });
}
{
  /* jaguarete lying down, a wet cloth on his forehead: ill, or so he says; and the same with one eye open */
  const body = 'M34 90C30 66 48 52 68 52C88 52 97 68 97 90Z';
  const head = 'M8 62C8 46 20 39 34 39C48 39 60 46 60 62C60 77 49 85 34 85C19 85 8 77 8 62Z';
  const ears = C(14, 44, 8.4) + C(54, 44, 8.4);
  const snout = E(34, 72, 11, 7.6);
  const cloth = 'M15 45C20 36 48 36 53 45C55 50 52 53 49 52C40 48 28 48 19 52C16 53 13 50 15 45Z';
  const paws = RR(4, 80, 24, 13, 6.5) + RR(40, 80, 24, 13, 6.5);
  const spots = E(72, 62, 4, 3) + E(84, 70, 4, 3) + E(72, 76, 4, 3) + E(88, 82, 3, 2.4) + C(17, 68, 2) + C(51, 68, 2) + C(14, 58, 1.8) + C(54, 58, 1.8);
  const lie = (key, eyes, mouth, white) => pic(key, [['#F2B544', body + ears], ['#F2B544', head], ['#FFF0D2', snout], ['#BFE6FF', cloth], ['#F2B544', paws]], {
    ink: spots + eyes + 'M30 67h8l-4 4Z', white, pink: C(14, 44, 3.8) + C(54, 44, 3.8) + E(20, 70, 3, 1.8) + E(48, 70, 3, 1.8),
    line: mouth,
  });
  lie('jaguarete-hasy', '', 'M21 60q4.5 3.6 9 0M38 60q4.5 3.6 9 0M34 71v2.4M29 77q2.5-2.6 5-2.6q2.5 0 5 2.6M11 86v5M18 86v5M47 86v5M54 86v5', '');
  lie('jaguarete-hasy~eye', C(42.5, 60, 3), 'M21 60q4.5 3.6 9 0M34 71v2.4M29 75.4q2.5 2.6 5 0q2.5 2.6 5 0M11 86v5M18 86v5M47 86v5M54 86v5', C(43.6, 58.9, 1.1));
}
{
  /* the jaguar's head alone, both eyes wide: what he hoped for did not come */
  const ears = C(28, 32, 10) + C(72, 32, 10);
  const head = 'M20 54C20 34 34 26 50 26C66 26 80 34 80 54C80 72 66 82 50 82C34 82 20 72 20 54Z';
  const snout = E(50, 67, 13, 9);
  const spots = C(34, 41, 2.6) + C(66, 41, 2.6) + C(50, 35, 3) + C(28, 60, 2.4) + C(72, 60, 2.4) + C(42, 31, 2) + C(58, 31, 2);
  pic('jaguarete-oops', [['#F2B544', ears], ['#F2B544', head], ['#FFF0D2', snout], ['#FFFFFF', C(39.5, 51, 6.4) + C(60.5, 51, 6.4)]], {
    pink: C(26, 29, 4.2) + C(74, 29, 4.2), ink: spots + C(38.4, 52, 3) + C(59.4, 52, 3) + 'M45 61h10l-5 5Z', line: 'M50 66v2M45.5 74a4.5 3.4 0 1 0 9 0a4.5 3.4 0 1 0 -9 0',
  });
}
{
  /* guasu whole, walking: the deer of the guasu picture */
  const body = 'M20 50C21 41 36 38 52 40C64 41 70 46 70 54C70 63 62 66 50 66L34 66C24 66 19 60 20 50Z';
  const neck = 'M58 44C61 36 62 29 66 24C71 17 83 18 88 23C93 27 97 31 96 34C94 38 88 38 82 37C78 37 77 41 76 47C74 55 69 60 62 60Z';
  const ear = 'M68 24C60 24 54 20 54 16C60 13 67 15 71 20Z';
  const far = 'M30 62L38 62L33 91L27 91ZM56 62L64 62L62 91L56 91Z';
  const near = 'M23 60L33 62L30 91L23.5 91ZM58 62L68 60L73 90L66.5 91Z';
  const near2 = 'M24 60L34 62L38 91L31.5 91ZM57 62L67 60L62 91L55.5 91Z';
  const far2 = 'M30 62L38 62L26 90L20 88ZM56 62L64 62L76 88L70 91Z';
  const deer = (key, f, nr) => pic(key, [['#A5672F', f], ['#D08F55', body + 'M21 46L11 42L19 53Z'], ['#D08F55', nr], ['#D08F55', neck], ['#B9773F', ear]], {
    ink: C(79, 26, 2.5) + E(94.4, 32.6, 2, 1.6), white: C(79.9, 25.1, 0.9) + C(30, 47, 1.8) + C(39, 45, 1.8) + C(48, 47, 1.8) + C(35, 53, 1.7) + C(45, 54, 1.7),
    pink: E(80, 32, 2.8, 1.7), line: 'M73 19C71 12 74 6 78 3M73 11L68 7',
  });
  deer('guasu-walk', far, near);
  deer('guasu-walk~2', far2, near2);
}
/* ---------- 3.º grado's tales: the words ---------- */
{
  /* ñu: the open field: grass to the horizon, one mbokaja palm far off, tall grass near */
  const sky = RR(8, 14, 84, 74, 18);
  const hill = 'M8 58C24 48 44 50 58 55C70 59 82 56 92 52V72C92 82 84 88 74 88H26C16 88 8 82 8 72Z';
  const near = 'M8 74C22 66 40 68 54 72C68 76 80 74 92 69V72C92 82 84 88 74 88H26C16 88 8 82 8 72Z';
  const trunk = 'M69 34L73 34L74 57L68 57Z';
  const fronds = 'M71 34C64 26 58 26 53 30C58 31 60 33 62 38C64 35 67 34 71 34ZM71 34C78 26 84 26 89 30C84 31 82 33 80 38C78 35 75 34 71 34ZM71 34C68 26 70 20 75 17C75 22 76 26 78 29C75 30 73 31 71 34ZM71 34C66 36 63 40 64 46C67 43 69 42 71 42C73 42 76 43 78 46C79 40 76 36 71 34Z';
  pic('ñu', [['#BFE6FF', sky], ['#A8DB8B', hill], ['#9C6A45', trunk], ['#4FA653', fronds], ['#7CC46A', near]], {
    line: 'M20 78l-3-10M22 78v-12M24 78l3-10M44 84l-3-9M46 84v-11M48 84l3-9M76 80l-3-9M78 80v-11M80 80l3-9', white: 'M22 32C18 32 17 27 21 26C22 21 30 21 31 25C35 24 37 31 32 32Z',
  });
}
{
  /* ka'aguy: the forest: trees close together, one behind the other */
  const back = C(30, 38, 17) + C(70, 36, 17);
  const trunks = RR(26, 50, 8, 36, 3) + RR(66, 50, 8, 36, 3);
  const midTrunk = RR(45, 54, 10, 36, 3);
  const crown = 'M50 10C62 10 70 18 70 28C80 32 81 48 70 52C66 61 55 62 50 57C45 62 34 61 30 52C19 48 20 32 30 28C30 18 38 10 50 10Z';
  const bush = 'M8 90C8 80 16 76 22 79C26 72 36 73 38 80C42 82 43 86 42 90ZM58 90C57 84 60 81 64 80C67 73 77 72 80 79C87 77 93 82 92 90Z';
  pic("ka'aguy", [['#9C6A45', trunks], ['#3E9A4F', back], ['#9C6A45', midTrunk], ['#5CB85C', crown], ['#7CC46A', bush]], {
    white: E(40, 22, 5, 2.8), ink: '', line: 'M42 36q4 4 8 0M54 44q4 4 8 0M38 48q3 3 6 0M4 90H96',
  });
}
{
  /* ysyry: the stream, coming from far off between its green banks, with a stone and a little fish's splash */
  const land = RR(8, 14, 84, 74, 18);
  const water = 'M52 26C64 32 62 38 50 43C34 50 30 58 44 66C56 73 56 80 46 88L74 88A18 18 0 0 0 92 70C90 65 78 62 70 57C60 51 64 46 72 41C80 35 74 29 62 25Z';
  const stones = E(26, 62, 7, 4.6) + E(80, 50, 6, 4);
  pic('ysyry', [['#8FD07A', land], ['#5AB8FF', water], ['#B7B3C9', stones]], {
    line: 'M58 33q4 2.6 8 0M44 52q5 3 10 0M56 62q5 3 10 0M60 76q6 3.4 12 0M20 78l-3-8M22 78v-9M24 78l3-8M84 30l-2-7M86 30v-8M88 30l2-6', white: E(24, 60, 2.4, 1.2), lineW: 2.8,
  });
}
{
  /* itakua: a cave in a mound of rock, its mouth dark */
  const rock = 'M6 88C4 66 14 50 26 44C30 26 46 16 60 20C76 22 84 36 86 48C94 58 97 74 95 88Z';
  const mouth = 'M30 88C28 64 38 50 52 50C66 50 74 64 73 88Z';
  const inside = 'M38 88C37 70 43 60 52 60C61 60 66 70 66 88Z';
  const grass = 'M2 90C4 81 13 79 18 84C22 79 29 83 29 90ZM73 90C73 83 80 79 85 84C90 79 97 81 98 90Z';
  pic('itakua', [['#B7B3C9', rock], ['#4A3A6A', mouth], ['#2A1B3D', inside], ['#7CC46A', grass]], {
    line: 'M22 58q6-1 8-6M66 32q6 2 7 9M80 62q5 2 6 8M42 32q4-4 9-3', white: E(44, 26, 5, 2.4),
  });
}
{
  /* pypore: a trail of paw prints: three, one after the other, climbing to the right */
  const paw = (x, y, s, deg) => {
    const a = (deg * Math.PI) / 180, co = Math.cos(a), si = Math.sin(a);
    const at = (dx, dy) => [x + s * (dx * co - dy * si), y + s * (dx * si + dy * co)];
    const pad = [[-9, 3], [-8, -5], [0, -8], [8, -5], [9, 3], [5, 9], [0, 7.4], [-5, 9]].map(([dx, dy]) => at(dx, dy));
    let d = `M${n((pad[0][0] + pad[7][0]) / 2)} ${n((pad[0][1] + pad[7][1]) / 2)}`;
    pad.forEach((p, i) => { const q = pad[(i + 1) % 8]; d += `Q${n(p[0])} ${n(p[1])} ${n((p[0] + q[0]) / 2)} ${n((p[1] + q[1]) / 2)}`; });
    d += 'Z';
    [[-11, -9, 3.6], [-4.4, -14.6, 4], [4.4, -14.6, 4], [11, -9, 3.6]].forEach(([dx, dy, r]) => { const [px, py] = at(dx, dy); d += C(px, py, r * s); });
    return d;
  };
  pic('pypore', [['#E9CF9B', RR(6, 8, 88, 84, 22)], ['#7A5230', paw(27, 72, 1.08, 38) + paw(63, 62, 1.08, 38) + paw(45, 32, 1.08, 38)]]);
}
{
  /* oñani: a child running: long strides, arms bent, lines behind */
  const head = C(56, 24, 14.5);
  const hair = 'M42 24C40 12 49 6 57 8C63 4 72 11 71 23C68 17 62 15 57 17C52 15 45 17 42 24Z';
  const shirt = 'M46 38L62 38C66 40 68 44 67 48L62 65L41 65L43 48C43 43 43 40 46 38Z';
  const shorts = 'M41 62L62 62L74 72L68 80L53 72L38 82L31 75Z';
  const legs = 'M74 70L80 73L78 90L88 90C90 93 88 95 86 95L72 95L73 78L67 80ZM31 74L38 82L22 88L14 97C11 98 9 95 10 93L17 82Z';
  const arms = 'M62 42L68 40L76 52L87 46C90 45 92 49 90 51L76 60C73 61 72 60 71 58ZM45 41L50 46L36 54L30 65C28 68 24 66 25 63L31 50Z';
  const f = face(60, 26, 0.6);
  pic('oñani', [['#E0A47A', legs + arms], ['#3FA7F5', shorts], ['#FFD34E', shirt], ['#E0A47A', head], ['#3B2A4A', hair]], {
    ink: f.ink, white: f.white, pink: f.pink, line: 'M57.4 30.4q3.4 3.4 6.8 0M4 40H20M2 54H16M8 26H26',
  });
}
{
  /* og̃uahẽ: arriving: a road that ends at the flag of the goal, on a hill */
  const hill = 'M4 92C10 66 34 54 60 54C82 54 94 66 96 92Z';
  const road = 'M14 92C16 80 30 78 42 75C54 72 46 65 54 58L68 58C64 66 76 74 62 80C52 84 44 86 44 92Z';
  const pole = RR(58, 8, 6, 54, 3);
  const flag = 'M64 12C72 7 80 17 92 11V37C80 43 72 33 64 38Z';
  const checks = 'M64 12C68.6 9.2 73 11 77.6 12.9V25.6C73 23.6 68.6 22 64 25ZM77.6 25.6C82.4 27.4 87 28.4 92 25.6V37C87 39.6 82.4 38.8 77.6 37Z';
  pic('og̃uahẽ', [['#7CC46A', hill], ['#E9CF9B', road], ['#9C6A45', pole], ['#FFFFFF', flag], ['#E8463F', checks]], {
    line: 'M22 60l-3-8M24 60v-9M26 60l3-8M82 84l-3-8M84 84v-9M86 84l3-8',
  });
}
{
  /* ojuhu: finding: a magnifying glass, and in it the star that was looked for */
  const handle = 'M64 68L72 60L94 82C97 86 90 93 86 90Z';
  const ring = C(42, 40, 33), glass = C(42, 40, 25);
  const f = face(42, 42, 0.62);
  pic('ojuhu', [['#B9773F', handle], ['#FFB547', ring], ['#D6EEFF', glass], ['#FFD34E', STAR(42, 41, 19)]], { ...f, white: f.white + E(28, 26, 5, 3), line: f.line + 'M80 18l5-6M86 28l8-2M70 10l2-8' });
}
/* the four question words: each its own colour, what it asks for, and a question mark */
{
  const mark = (x, y, s) => ({ line: `M${n(x - 6 * s)} ${n(y - 5 * s)}c0-${n(9 * s)} ${n(13 * s)}-${n(9 * s)} ${n(13 * s)} 0c0 ${n(6 * s)}-${n(6.6 * s)} ${n(5.4 * s)}-${n(6.6 * s)} ${n(10.6 * s)}`, ink: C(x + 0.4 * s, y + 12.6 * s, 2.4 * s) });
  const tag = (x, y) => C(x, y, 17);
  /* who: someone, not said who: a head and shoulders */
  const m1 = mark(76, 25, 0.8);
  pic('máva', [['#FFC2D4', RR(6, 12, 80, 80, 22)], ['#6A4C93', 'M20 92C20 72 32 64 46 64C60 64 72 72 72 92Z' + C(46, 46, 17)], ['#FFFFFF', tag(77, 26)]], { line: m1.line, ink: m1.ink, lineW: 4 });
  /* where: the pin that marks a place on a map */
  const m2 = mark(76, 25, 0.8);
  pic('moõ', [['#B8F0E0', RR(6, 12, 80, 80, 22)], ['#8FD07A', E(44, 82, 24, 6)], ['#E8463F', 'M44 82C30 64 22 54 22 43C22 30 32 22 44 22C56 22 66 30 66 43C66 54 58 64 44 82Z'], ['#FFFFFF', C(44, 43, 9)], ['#FFFFFF', tag(77, 26)]], { line: m2.line, ink: m2.ink, lineW: 4 });
  /* when: a clock */
  const m3 = mark(76, 25, 0.8);
  pic("araka'e", [['#CFE6FF', RR(6, 12, 80, 80, 22)], ['#FFD34E', C(44, 54, 29)], ['#FFFFFF', C(44, 54, 22)], ['#FFFFFF', tag(77, 26)]], { line: 'M44 54V40M44 54L54 60' + m3.line, ink: C(44, 54, 2.6) + C(44, 36, 1.6) + C(62, 54, 1.6) + C(44, 72, 1.6) + C(26, 54, 1.6) + m3.ink, lineW: 4 });
  /* what: a box still shut */
  const m4 = mark(76, 25, 0.8);
  pic("mba'e", [['#FFE7A3', RR(6, 12, 80, 80, 22)], ['#B48CFF', RR(18, 52, 52, 34, 4)], ['#C9A8FF', RR(14, 42, 60, 14, 4)], ['#FFD34E', 'M40 42H48V86H40Z' + 'M44 42C36 42 28 38 30 32C32 27 40 30 44 42C48 30 56 27 58 32C60 38 52 42 44 42Z'], ['#FFFFFF', tag(77, 26)]], { line: m4.line, ink: m4.ink, lineW: 4 });
}
/* ---------- 3.º grado's tales: the answers ----------
   When it happened: the same field and tree under three skies, as in the tales' scenes (project/Scene.dc.html): the sun
   coming up on the left over a blue sky, going down big and orange on the right, the moon and the stars. The word
   cards ko'ẽ, ka'aru and kuarahy look alike side by side (tpCourse.LOOKALIKE); these three do not. */
{
  const sky = RR(8, 12, 84, 76, 18);
  const hill = 'M8 66C26 56 48 56 66 62C76 65 84 65 92 62V70A18 18 0 0 1 74 88H26A18 18 0 0 1 8 70Z';
  const time = (key, skyFill, disc, discFill, ground, det, more) => pic(key, [[skyFill, sky], [discFill, disc], [ground, hill]].concat(more || []), det);
  time('ára-pyhareve', '#BFE6FF', C(34, 56, 15), '#FFD34E', '#8FD07A', {
    line: 'M34 34V26M50 41L56 35M18 41L13 36M56 54H64M20 76l-3-7M22 76v-8M24 76l3-7M68 78l-3-7M70 78v-8M72 78l3-7',
    white: 'M66 36C60 36 59 28 65 27C66 20 77 20 78 26C84 25 87 35 79 36Z', lineW: 3,
  });
  time("ára-ka'aru", '#FFB98A', C(64, 58, 20), '#FF7A3D', '#B9B456', {
    line: 'M20 32q4-4 7 0q3-4 7 0M36 24q3-3 5.4 0q2.4-3 5.4 0M20 76l-3-7M22 76v-8M24 76l3-7M44 80l-3-7M46 80v-8M48 80l3-7', white: '', lineW: 3,
  });
  const moon = 'M66 20C50 21 40 32 40 45C40 58 51 67 66 66C58 61 54 53 54 43C54 33 58 25 66 20Z';
  time('ára-pyhare', '#33277F', moon, '#FFE7A3', '#3F5C96', {
    line: '', white: STAR(24, 30, 4.6, 0.45) + STAR(78, 32, 5.4, 0.45) + STAR(70, 50, 3.4, 0.45) + STAR(24, 52, 3, 0.45), lineW: 3,
  });
}
{
  /* what the tortoise of the race does, and what she does not: she calls her relatives, sleeps, goes to the stream */
  const g = geom(PICS.karumbe), small = (s, tx, ty, flip) => [g, { sx: flip ? -s : s, sy: s, tx: flip ? tx + 100 * s : tx, ty }];
  compose('karumbe-ohenói', [small(0.38, 60, 4, true), small(0.38, 60, 59, true), small(0.58, -1, 27)], { lineW: 2.8 });
  PICS['karumbe-ohenói'].line += 'M59 45q4.6 4.6 0 10M66 41q8 9 0 18M73 37q11.4 13 0 26';
  const legs = E(24, 86, 9, 5) + E(62, 86, 9, 5);
  const shell = 'M9 80C8 56 24 41 43 41C62 41 75 55 76 78C76 83 73 85 69 85L16 85C11 85 9 84 9 80Z';
  const rim = 'M8 80C20 85 64 85 77 77C81 79 81 86 76 88C58 93 24 93 10 88C5 86 5 81 8 80Z';
  const plates = 'M43 49L53 56L51 68L35 68L33 56ZM26 52L29 57L31 69L18 71C18 63 21 56 26 52ZM60 52C66 56 69 62 70 69L56 69L57 57Z';
  const head = 'M70 80C74 71 83 69 90 72C97 75 99 83 95 88C90 93 78 93 72 90Z';
  pic('karumbe-oke', [['#8A6F55', legs], ['#C08A54', head], ['#6E5138', shell], ['#F5C95B', plates], ['#8A6A48', rim]], {
    line: 'M82 79q3.4 3 6.8 0M86 86q3 1.6 5.6-.4M78 44h9l-9 11h9M66 22h12l-12 14h12M2 93H98', pink: E(84, 84.4, 2.4, 1.5),
  });
  const land = 'M4 64C20 58 40 58 52 62C60 66 62 78 68 90H16C8 90 4 86 4 80Z';
  const water = 'M51 62C62 57 82 57 96 61V78C96 86 92 90 84 90H67C62 76 60 66 51 62Z';
  const bank = geom({ f: [{ fill: '#8FD07A', d: land }, { fill: '#5AB8FF', d: water }] });
  /* with the two of the bank, one fill too many: the shell's rim is left out */
  const bare = geom(Object.assign({}, PICS.karumbe, { f: PICS.karumbe.f.slice(0, 4) }));
  compose('karumbe-ysyry', [[bank, null], [bare, { s: 0.62, tx: 1, ty: 15.6 }]]);
  PICS['karumbe-ysyry'].line += 'M66 70q3.2-3 6.4 0q3.2 3 6.4 0M76 81q3.2-3 6.4 0q3.2 3 6.4 0M16 86l-3-7M18 86v-8M20 86l3-7';
}
/* A thing is put on a chair, under it, near or far as it is; the child does something there: it sits («Eguapy», «sentate»,
   shows this scene), it is under the chair on all fours, or it comes running to Mborevi'i, who calls it («Eju ko'ápe»,
   «vení acá»). Each is drawn in place, as the parts LAYOUT gives. Beside the chair the child stands: the picture of mitã */
/* Mborevi'i sitting up, a paw raised, calling: one outline, his neck and the crook of his arm drawn as lines, and his two
   long stripes and his spots, as the mascot has them */
const CALLING = (() => {
  const m = { s: 0.575, tx: -4, ty: 3 }, head = moved(REF.mborevi, m), body = T('M9.4 95.4C1.6 84 1.6 62 14 50C24 42 38 45 42 57C45 67 45 80 44 95.4Z');
  /* what is round in the head, at its size here (PATH.move() would leave a small circle's halves apart) */
  const spot = ([x, y, rx, ry]) => E(n(x * m.s + m.tx), n(y * m.s + m.ty), n(rx * m.s), n((ry || rx) * m.s));
  const neck = PATH.points(head.f[1].subs[0], 0.4).filter(([x, y]) => PATH.inside([PATH.points(body[0], 0.5)], x, y));
  return {
    f: [{ fill: '#A0704E', subs: T(fuse(body, E(34, 90.8, 15, 5.8), stroke('M33 62C40 68.4 48.4 66 52 51.6', 11), ...head.f.map((l) => l.subs))) }],
    pink: T(spot([28, 17.5, 6, 9.5]) + spot([49, 58, 7.2, 4.4])), ink: T(spot([54, 44, 7, 8.2]) + spot([89.5, 56, 1.7, 2.4])),
    white: T([[56.6, 40.4, 2.8], [51.6, 47.6, 1.4], [30, 40, 2.6], [24, 56, 2.4], [38, 28, 2]].map(spot).join('') + C(27, 71, 2.2) + C(26, 81, 2.2)).concat(stroke('M13 58C9 65 7.6 74 9 83', 3.8), stroke('M21.6 60C17.4 68 16.4 78 17.8 88', 3.8)),
    line: head.line.concat([polyline(PATH.simplify(neck, 0.1))], T('M31.6 57.6C36.6 63.4 43 62.6 46.4 54.6M24 90.2C26 86 32 84.4 37 85.2')), lineW: 3,
  };
})();
const POSE = {
  'mitã@on@apyka'() {
    const f = kidFace(48, 24.4, 13, { dx: 1, m: 3.2 });
    const child = geom({ f: [{ fill: '#3FA7F5', d: 'M36.4 49H63.4C70 49 74.6 52.6 74.6 59.4V66.4H64.2V63C64.2 61 63.4 60 61.4 60H43C38.8 60 36.4 57.4 36.4 54Z' },
      { fill: '#FFD34E', d: 'M43.4 37.6C45.4 39 51 39 53 37.6C57.8 38 60 41 60.6 45L61.4 50.4C54 52.4 44 52.4 36.4 50.8L37.4 44C38 40 39.4 37.8 43.4 37.6Z' },
      { fill: '#E0A47A', d: C(48, 24.4, 13) + inked('M56 44.4L66.6 50.8', 7) + 'M65.2 66.9H73.6V78H65.2Z' }, { fill: '#3B2A4A', d: hairOn('mop', 48, 24.4, 13) }],
    ink: f.ink + E(71.8, 80, 6.4, 2.9) + inked(f.line, 2.6), pink: f.pink });
    return [[REF.apyka, at(REF.apyka, 0.92, 46, 97)], [child, null]];
  },
  /* a chair as large as the box, so that all of the child fits under it */
  'mitã@under@apyka'() {
    const f = kidFace(57.6, 72.6, 12.8, { dx: 0.8, m: 3.4 });
    const chair = geom({ f: [{ fill: '#B9773F', d: RR(11.6, 2.4, 10.4, 95.2, 3) + RR(77, 44, 10.4, 53.6, 3) }, { fill: '#D08F55', d: RR(8.4, 40, 83, 10.6, 3.6) }], line: 'M16.8 11v19' });
    const child = geom({ f: [{ fill: '#3FA7F5', d: 'M37 65.4C29.6 64.6 25.4 69 25.4 76C25.4 82.6 28.6 87 34 87.6L42 87V65.4Z' },
      { fill: '#FFD34E', d: 'M36.4 65.2C40 64.8 43 65 46.1 66.9A12.8 12.8 0 0 0 52.3 84.2C51 87 48 87.4 45 87.2C42 87 39 86.6 36.4 86.4C38 79 38 72 36.4 65.2Z' },
      { fill: '#E0A47A', d: C(57.6, 72.6, 12.8) + inked('M43.6 85.6L45.6 91.6', 7.4) + inked('M31.4 84.6L32 91.2L25.6 92', 7.4) }, { fill: '#3B2A4A', d: hairOn('mop', 57.6, 72.6, 12.8) }],
    ink: f.ink + E(48, 94, 5.4, 2.6) + inked(f.line, 2.6), pink: f.pink });
    return [[child, null], [chair, null]];
  },
  'mitã@near@mborevi'() {
    const f = kidFace(78, 47.6, 12.4, { dx: -2.6, m: 3.2 });
    const child = geom({ f: [{ fill: '#E0A47A', d: C(78, 47.6, 12.4) + inked('M72 66L62.8 60.6', 7) + inked('M88 65.6L92.4 58.8', 7) + inked('M74.6 80L67.6 86.2L66 91.6', 7.4) + inked('M83.6 80L88.4 85.6L92 87', 7.4) },
      { fill: '#3FA7F5', d: 'M70.6 75.4H90L90.8 83.8L82.8 86.4L80.2 82L75.4 86L68.8 82.4Z' },
      { fill: '#FFD34E', d: 'M72.2 59.2C75.2 61 80.8 61 83.8 59.2C88.2 59.6 90.6 61.6 91 65.4L91.2 77.6H70.2L70.6 71.2L66.8 69.2L69.8 61.2Z' }, { fill: '#3B2A4A', d: hairOn('mop', 78, 47.6, 12.4, true) }],
    ink: f.ink + E(64.2, 93.6, 5, 2.9) + E(93.4, 90, 3.2, 4.4) + inked(f.line, 2.6), pink: f.pink });
    return [[CALLING, null], [child, null]];
  },
  /* far off it is small, and drawn for that size: arms and legs as wide as their outlines need, a face of three marks */
  'mitã@far@mborevi'() {
    const child = geom({ f: [{ fill: '#E0A47A', d: C(81, 14.2, 8.6) + inked('M75 25.2L70.6 31.6', 4.8) + inked('M87 25.2L91.4 31.6', 4.8) + inked('M77.4 34.6V41', 5.2) + inked('M84.6 34.6V41', 5.2) },
      { fill: '#3FA7F5', d: 'M74 30.6H88L88.4 37H73.6Z' },
      { fill: '#FFD34E', d: 'M76 21.8H86C88.6 21.8 89.6 23.6 91 26L87.6 28V32.2H74.4V28L71 26C72.4 23.6 73.4 21.8 76 21.8Z' }, { fill: '#3B2A4A', d: hairOn('mop', 81, 14.2, 8.6) }],
    ink: C(77.7, 15.4, 1.5) + C(84.3, 15.4, 1.5) + inked('M78.5 18.2q2.5 2 5 0', 2) });
    return [[CALLING, null], [child, null]];
  },
};
/* the scenes the lessons use (project/tp-grades.js: a card's scene { obj, rel, ref }), each with every relation its
   ref allows */
function lessonScenes() {
  const sb = {};
  sb.window = sb;
  require('vm').runInNewContext(require('fs').readFileSync(require('path').join(__dirname, '..', '..', 'project', 'tp-grades.js'), 'utf8'), sb);
  const out = {};
  Object.keys(sb.__tpGrades || {}).forEach((g) => (sb.__tpGrades[g].units || []).forEach((u) => (u.nights || []).forEach((nt) => (nt.words || []).forEach((w) => {
    const sc = w.scene;
    if (!sc) return;
    if (!SCENE_RELS[sc.ref] || SCENE_RELS[sc.ref].indexOf(sc.rel) < 0) throw new Error('scene «' + w.gn + '»: ' + sc.ref + ' allows ' + (SCENE_RELS[sc.ref] || []).join(', ') + ', not ' + sc.rel);
    if (w.pic !== sc.obj + '@' + sc.rel + '@' + sc.ref) throw new Error('scene «' + w.gn + '»: its picture is ' + w.pic + ', not ' + sc.obj + '@' + sc.rel + '@' + sc.ref);
    out[sc.obj + '@' + sc.ref] = { obj: sc.obj, ref: sc.ref };
  }))));
  return Object.keys(out).map((k) => out[k]);
}
function drawScene(obj, rel, ref) {
  const key = obj + '@' + rel + '@' + ref;
  if (!PICS[obj]) throw new Error('scene ' + key + ': no picture ' + obj);
  return compose(key, POSE[key] ? POSE[key]() : LAYOUT[ref][rel](geom(PICS[obj])));
}
lessonScenes().forEach((sc) => SCENE_RELS[sc.ref].forEach((rel) => drawScene(sc.obj, rel, sc.ref)));

module.exports = { PICS, INK, C, E, RR, P, STAR, SCENE_RELS, compose, geom };
/* what project/tp-pics.js holds: the pictures, and the relations each scene's ref allows (the place game shows them) */
function exportData() {
  const out = {};
  Object.keys(PICS).forEach((k) => {
    const p = PICS[k];
    if (p.f.length > 6) throw new Error(k + ': ' + p.f.length + ' outlined fills; the app draws six');
    const o = { f: p.f.map((l) => ({ fill: l.fill, d: l.d })) };
    ['pink', 'white', 'ink', 'line'].forEach((x) => { if (p[x]) o[x] = p[x]; });
    if (p.lineW) o.lineW = p.lineW;
    if (p.evenodd) o.evenodd = true;
    out[k] = o;
  });
  return { pics: out, scenes: SCENE_RELS };
}
function exportJs(file) {
  const d = exportData();
  require('fs').writeFileSync(file, '/* Mborevi Rape word pictures: made by tools/art/pics.js, drawn in a 100x100 box as ten layers (see tpCourse.pic) */\nwindow.__tpPics = ' + JSON.stringify(d.pics) + ';\n' +
    '/* the relations each scene\'s ref allows: a scene obj@rel@ref is drawn for each, and the place game shows them */\nwindow.__tpScenes = ' + JSON.stringify(d.scenes) + ';\n');
  const path = require('path');
  if (path.resolve(file) === path.resolve(__dirname, '../../project/tp-pics.js')) require('../files.js').write();
}
module.exports.exportJs = exportJs;
module.exports.exportData = exportData;

/* The preview sheet (pics.html, next to this file) draws what the app draws: each picture through the engine's own
   tpCourse.pic (project/tp-course.js), which keeps six outlined fills and the even-odd rule on the first only, with
   the outline each board gives it at that size (Meet 2.6 at 196 px, Pick 3 at 84, Catch 3.4 at 64, Tonight 3 at 48).
   node tools/art/pics.js                              every picture at 120 px
   node tools/art/pics.js --sizes 196,84,64,48 [key…]  the pictures named (a key, or the start of one: "jagua@") at
                                                     each size */
if (require.main === module) {
  const args = process.argv.slice(2);
  const si = args.indexOf('--sizes');
  const sizes = si >= 0 ? args[si + 1].split(',').map(Number) : [120];
  const names = args.filter((a, i) => a !== '--sizes' && i !== si + 1);
  const STROKE = { 196: 2.6, 84: 3, 64: 3.4, 48: 3 };
  const sb = { Intl, Date, Math };
  sb.window = sb;
  require('vm').runInNewContext(require('fs').readFileSync(require('path').join(__dirname, '..', '..', 'project', 'tp-course.js'), 'utf8'), sb);
  sb.__tpPics = exportData().pics;
  const keys = Object.keys(PICS).filter((k) => !names.length || names.some((x) => k === x || k.indexOf(x) === 0));
  const svg = (k, size) => {
    const p = sb.tpCourse.pic(k), sw = STROKE[size] || 3;
    return `<svg viewBox="0 0 100 100" width="${size}" height="${size}">` +
      [0, 1, 2, 3, 4, 5].map((i) => `<path d="${p['f' + i].d}" fill="${p['f' + i].fill}" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round"${i ? '' : ` fill-rule="${p.rule}"`}/>`).join('') +
      `<path d="${p.pink}" fill="#FF8FAB" opacity="0.75"/><path d="${p.white}" fill="#FFFFFF"/><path d="${p.ink}" fill="${INK}"/>` +
      `<path d="${p.line}" fill="none" stroke="${INK}" stroke-width="${p.lineW}" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  };
  const one = sizes.length === 1;
  const css = one
    ? 'body{margin:0;background:#FFF7EC;display:grid;grid-template-columns:repeat(8,1fr);gap:8px;padding:12px;font-family:sans-serif;width:1100px}div{background:#fff;border:2px solid #eee;border-radius:16px;text-align:center;font-size:13px;padding:4px}'
    : 'body{margin:0;background:#FFF7EC;display:flex;flex-wrap:wrap;gap:10px;padding:12px;font-family:sans-serif;width:1380px}div{background:#FFF7EC;border:2px solid #e4dccd;border-radius:14px;padding:6px 8px;font-size:13px;display:flex;flex-direction:column;align-items:center;gap:2px}span{display:flex;align-items:flex-end;gap:8px}svg{background:#FFF7EC}';
  const html = `<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body>` +
    keys.map((k) => `<div><span>${sizes.map((s) => svg(k, s)).join('')}</span>${k}</div>`).join('') + `</body></html>`;
  require('fs').writeFileSync(__dirname + '/pics.html', html);
  console.log(keys.length + ' pictures');
}
