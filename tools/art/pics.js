// Word pictures for Mborevi Rape: each picture is drawn in a 100x100 box as layers; the scenes and the pictures made
// of other pictures are put together from them (compose(), with the path tools of paths.js).
// Usage: node -e "require('./tools/art/pics.js').exportJs('project/tp-pics.js')" writes the app's pictures (those that
// only the scenes draw into project/Scene.dc.html; and the files' new versions into index.html: tools/files.js);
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
  // kururu (toad): brown, warty, broad and low, a wide mouth over a pale throat; smooth and green it was a frog (ju'i).
  // Drawn to the edges of its box, then made as large as the other animals one can play as (k)
  const both = (d) => d + W(PATH.move(T(d), { sx: -1, sy: 1, tx: 100, ty: 0 }));
  const k = (d) => W(PATH.move(T(d), { s: 0.88, tx: 6, ty: 6.4 }));
  const hind = 'M15 42C5 44 1.8 54 3 64C3.6 69 5 73 4 77C3.2 80.6 5 83.4 9 83.4H22L26 69Z';
  const body = 'M50 28C45.6 28 43.6 25 41.6 21C37.4 12.4 22.4 12.4 18.6 23C17.2 27 17.6 31 14.6 35C8 44 7 55 10.6 64C12.8 69.2 15.4 72.4 18.4 74.7L20 80H80L81.6 74.7C84.6 72.4 87.2 69.2 89.4 64C93 55 92 44 85.4 35C82.4 31 82.8 27 81.4 23C77.6 12.4 62.6 12.4 58.4 21C56.4 25 54.4 28 50 28Z';
  /* the mouth is the upper edge of the throat, whose sides are the inner edges of the forelegs */
  const throat = 'M17.6 46C26 55.4 38 58.4 50 58.4C62 58.4 74 55.4 82.4 46C82 55 74 59.6 67.6 63.6C62.6 67 62.4 73 62.6 80H37.4C37.6 73 37.4 67 32.4 63.6C26 59.6 18 55 17.6 46Z';
  const foot = 'M18.4 74.7C14.6 73.4 10.4 75.6 10.6 79.2C10.8 82.4 14 83.6 17.4 82.6C18 85.8 23.4 86.8 25.8 84C28.4 86.8 33.8 86.2 34.6 83C38 84.4 41.8 82.6 41.8 79.2C41.8 76.4 39.6 74.6 37.2 73.4C37.2 71.9 36.9 70.3 36.4 68.8';
  /* few and large: nine small ones were little boxes at 48 px */
  const warts = C(38.4, 39.8, 3.6) + C(24.8, 40.6, 4.4) + C(27.6, 69, 3.6);
  /* an eye's spark is a hole in its ink, over a white dot */
  const eye = (x) => C(x, 24.6, 5) + `M${n(x + 0.1)} 22.8a1.7 1.7 0 0 1 3.4 0a1.7 1.7 0 0 1 -3.4 0Z`;
  pic('kururu', [['#7F6837', k(both(hind))], ['#A8874A', k(body)], ['#F0E2AE', k(throat)], ['#A8874A', k(both(foot))], ['#CBB06C', k(both(warts))], ['#FFD34E', k(both(C(30.2, 24.6, 8.7)))]], {
    ink: k(eye(30.2) + eye(69.8) + both(E(46.4, 47.6, 1.1, 1.5))), white: k(C(32, 22.8, 2) + C(71.6, 22.8, 2)), line: k(both('M17.6 64.6C19.4 68 19.8 71.6 18.4 74.7')),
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
  /* mandi'o (cassava): a whole root, and one cut and half peeled, thick and white inside; with rings it was a log */
  const whole = 'M3.4 38.6C2.8 35.4 4.6 32.4 7.6 31.8C9.8 31.4 10.8 30.6 12.2 28.4C18.4 19.4 27 14.8 38 13.4C48 12.2 56 13.4 65 10.4C75 7 83 3.4 96.8 2.8C92.4 9.8 85 14.6 78 18.4C69 23.4 64.6 31 54 35C44 38.8 36 37.8 27 42C20.6 45 15 46.6 9.6 44.4C6.4 43.2 4 41.6 3.4 38.6Z';
  const flesh = 'M26 54.8C34 53 43 49.8 51 46.2L54.4 82.4C45 87.6 37 91.8 27.4 95.4L22 88V62Z';
  const bark = 'M46 47.4C57 41.4 68 41.4 77 43.4C84 45 90 43.6 97.4 40.6C95.4 49 91.6 56.6 85 62.4C76 70.2 65.4 77.8 53.4 84.6C54.8 79.6 50 77.8 51.6 72C53 66.4 46.4 64 48 57.6C49 53.4 46.6 51.4 46 47.4Z';
  pic('mandi\'o', [['#9C6A45', whole], ['#FFF3D8', flesh], ['#9C6A45', bark], ['#FFFFFF', E(22, 75.4, 17.6, 21.6)]],
    { line: 'M26 21.4q3 3.4 2.2 8M43 24q2.8 3 1.6 7.4M60 17.4q2.6 3 1.4 7M66 48.6q3.4 4 2.2 9.4M59.6 68.4q3 .4 5.4 -2.6M81 49q2.4 3 .6 7.2', ink: E(22, 75.4, 1.8, 2.4) });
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
  /* so'o (meat): a thick cut of raw beef, red, with an edge of white fat and an uneven bone: a round one was an eye */
  const cut = 'M4 44C4 23 18 6 42 4C68 2 96 16 96 39C96 54 84 60 73 65C60 71 47 82 28 79C11 76 4 61 4 44Z', side = 'M4 44V57C4 74 11 89 28 92C47 95 60 84 73 78C84 73 96 67 96 52V39Z';
  const meat = 'M12 43.6C12 26.6 24 13.4 43 11.6C64 10 88.4 21 88.4 38.6C88.4 49.4 79 53 69 58C55 64.6 45 74 30 71.6C17 69 12 57.6 12 43.6Z';
  pic("so'o", [['#DBA88F', side], ['#FFF3DF', cut], ['#E8505B', meat], ['#FFF3DF', 'M22.6 37C22 29.6 28.4 25 35.6 25.6C43.4 26.2 48.6 31.4 47.8 39C47 46.6 41 51.6 33.6 51C26.6 50.4 23.2 44.6 22.6 37Z'],
    ['#F6B79C', 'M29 38.6C29 33.6 33 31.4 37 32.4C41.4 33.4 43 37.6 41 41.4C39 45.2 34 46.6 31 44.2C29.6 43 29 41 29 38.6Z']],
    { white: inked('M57 24.6C65 25.2 71 28.6 74.6 34.2', 3.4) + inked('M55 37C60 38 63.6 40.6 66 44', 3.4) + inked('M40 60C45 59 49 56.6 52 53', 3.4) });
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
  /* mborevi rape (the Milky Way): a band full of stars above night hills; with fewer stars it was a river or smoke */
  const band = 'M3 55C6 50.6 11.4 50.4 15.4 52.4C17.6 46.4 24.4 43.4 30.6 45.4C32 38.8 38.4 34.4 45 35.8C45.6 28.6 51.4 23.6 58 23.6C58.6 16.6 63.4 9.6 70 3H79A18 18 0 0 1 97 21V25.6C94.6 28.4 91.4 29.8 88 30C88.2 38 82.6 43.6 75.6 44C74.6 51.4 68 56 61 55C58.6 62.4 51.6 66.4 44.6 65C41 71.6 33.6 74.6 26.6 72.6C21.6 79 11.6 81.6 3 78Z';
  const hills = 'M3 87.6C14 83.6 27 82.6 40 86C52 89.2 62 88.6 72 85C81 81.8 90 82 97 84A18 18 0 0 1 79 97H21A18 18 0 0 1 3 87.6Z';
  /* on a sky as dark as the outline, the band seems to have none. The stars by size, then the few outside the band */
  const stars = { 2.4: [[31.5, 45], [75.7, 30.5], [43.9, 57.6], [63.8, 45.4], [15.3, 68.9]],
    1.8: [[67.7, 22.4], [90.1, 24.3], [17.9, 55.2], [78.1, 15.7], [46, 31], [52.8, 40.4], [70.7, 10.6], [58.6, 21.4], [54.6, 52.8], [33.2, 66], [42.1, 46.6], [74, 41.9], [85.3, 8.2]],
    1.3: [[25.8, 66.1], [8.5, 56], [8.8, 68.2], [53, 29.5], [46, 41.1], [37.4, 54.7], [10.3, 75.9], [19.4, 75.1], [29.4, 72.4], [70, 28.2], [63.6, 14.1], [49.9, 63.3], [24.7, 50.9], [70.3, 37.2], [85, 29.3], [35, 50.6]],
    0.9: [[72.2, 17.7], [37.6, 59.7], [21.7, 61], [50.3, 36.2], [75.4, 12.7], [62.9, 52], [91, 17.9], [28.8, 63.4], [79.7, 11], [78.3, 37], [68.5, 49.5], [88, 27.5], [86.5, 14.6], [22.4, 56.6], [57.7, 43.2]],
    1.6: [[38, 10], [41, 24], [10, 12], [93, 44], [90, 76], [66, 66], [49, 77]], 1.4: [[9, 34], [51, 14], [60, 9], [62, 74], [92, 58], [76, 79], [8, 45], [24, 40.6], [37, 32.4], [54, 65.6], [84, 47], [36, 78]] };
  /* a star that twinkles, with four points */
  const glint = ([x, y, r]) => `M${x} ${n(y - r)}Q${x} ${y} ${n(x + r)} ${y}Q${x} ${y} ${x} ${n(y + r)}Q${x} ${y} ${n(x - r)} ${y}Q${x} ${y} ${x} ${n(y - r)}Z`;
  pic('mborevirape', [['#2A1B5D', RR(3, 3, 94, 94, 18)], ['#8F7BE8', band], ['#3F5C96', hills], ['#FFD34E', STAR(23, 24, 10.6, 0.5) + STAR(79, 65, 9, 0.5)]],
    { white: Object.keys(stars).map((r) => stars[r].map(([x, y]) => C(x, y, +r)).join('')).join('') + [[30, 57, 6.4], [62, 34, 7.4], [83, 21, 6], [48, 50, 5.4], [13, 62, 5]].map(glint).join('') });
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
  /* (open rings: the hole goes round the other way) */
  const hole = (x, y, r) => `M${n(x - r)} ${n(y)}a${n(r)} ${n(r)} 0 1 1 ${n(2 * r)} 0a${n(r)} ${n(r)} 0 1 1 ${n(-2 * r)} 0Z`;
  const rings = C(28, 81, 15) + hole(28, 81, 8) + C(72, 81, 15) + hole(72, 81, 8);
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
  /* …and frightened: its eye wide, its beak open, a drop of sweat */
  const drop = W(PATH.move(T('M0-7C-3-2-4.4 0-4.4 2.6A4.4 4.4 0 0 0 4.4 2.6C4.4 0 3-2 0-7Z'), { s: 0.9, tx: 66, ty: 10 }));
  const flee = (key, legs) => pic(key, [['#B8A68E', body], ['#C9B8A0', 'M55 38C63 35 70 28 75 19C78 10.4 90 10 92.4 18.4C94 26 87.4 30 82.6 34C77 42 71 49 62 53Z'], ['#D8C9B2', wing], ['#FFB547', 'M91.4 14.4L99.4 15.4L92.6 19.6ZM92.6 21.4L98.4 26.6L89.4 26Z']], {
    ink: C(85.6, 19, 2.1), white: C(84.8, 18.8, 4.6) + drop, line: legs + C(84.8, 18.8, 4.6) + drop + 'M78.4 8.4q3.4-2.8 7-1.6', pink: E(79.6, 27.6, 2.4, 1.5), lineW: 3,
  });
  flee('ñandu guasu-okyhyje', 'M46 59L62 68L60 86H69M34 59L22 70L8 74L6 81');
  flee('ñandu guasu-okyhyje~2', 'M44 60L50 73L41 88H50M36 60L34 72L48 82L55 79');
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
  const shorts = 'M41.5 61H62L74.5 65.2L70.4 78.4L53.5 73L42.4 81.9L32.2 71.6Z';
  const legs = 'M61.3 63.9L81.8 70.4A4.3 4.3 0 0 1 84.7 75.3L81.7 90.8A4.3 4.3 0 0 1 73.3 89.2L75.6 77.4L58.7 72.1ZM48.9 71.2L35.9 83.2A4.3 4.3 0 0 1 33.8 84.2L15.8 87.7A4.3 4.3 0 0 1 14.2 79.3L31 76L43.1 64.8Z';
  const arms = 'M65.5 42.3L74.2 50.2L81.7 44.6A5.8 5.8 0 1 1 86.6 50.2L76.2 58A3.7 3.7 0 0 1 71.5 57.7L60.5 47.7ZM48.7 48.3L34.5 55.4L29.5 62.2A5.8 5.8 0 1 1 23.1 58.3L29 50.3A3.7 3.7 0 0 1 30.3 49.2L45.3 41.7Z';
  const shoes = 'M77.5 86.9C80 86.9 81.5 88 82 88.5H90A4 4 0 0 1 90 96.5H77.5C74.5 96.5 72.9 94.2 72.9 91.5C72.9 88.9 75 86.9 77.5 86.9ZM17.3 84.6L11.6 94.8A4 4 0 0 1 4.4 91.2L8.6 82.2A4.6 4.6 0 1 1 17.3 84.6Z';
  const f = kidFace(56, 24, 14.5, { dx: 3, dy: 1.8 });
  pic('oñani', [['#E0A47A', legs + arms], ['#E8463F', shoes], ['#3FA7F5', shorts], ['#FFD34E', shirt], ['#E0A47A', head], ['#3B2A4A', hair]], {
    ink: f.ink + laugh(59.5, 30.4, 3.8, 4.6), pink: f.pink, line: 'M4 40H20M2 54H16M8 26H26',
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

/* ---------- the letters of two («Pundiekõi ha g̃», 3.º grado, unit 3): foods, a palm, a snake, a bone ---------- */
{
  /* a shape drawn about (0, 0), put at (x, y), k its size, turned by deg */
  const put = (d, x, y, deg = 0, k = 1) => W(PATH.turn(PATH.move(T(d), { s: k, tx: x, ty: y }), x, y, deg));
  /* a smooth line through points; and a closed shape of several, a corner where one ends and the next begins */
  const smooth = (q) => q.slice(1).map((p, i) => {
    const a = q[i], o = q[i - 1] || a, b = q[i + 2] || p;
    return 'C' + [a[0] + (p[0] - o[0]) / 6, a[1] + (p[1] - o[1]) / 6, p[0] - (b[0] - a[0]) / 6, p[1] - (b[1] - a[1]) / 6, p[0], p[1]].map(n).join(' ');
  }).join('');
  const shape = (...sides) => sides.map((q, i) => (i ? 'L' : 'M') + n(q[0][0]) + ' ' + n(q[0][1]) + smooth(q)).join('') + 'Z';
  /* along a line d: at(t, o) is the point t of the way (0 to 1), o to the right of the line, and its turn there */
  const along = (d) => {
    const pts = PATH.points(T(d)[0], 0.25), N = pts.length - 1;
    return (t, o = 0) => {
      const i = Math.max(0, Math.min(N, Math.round(t * N))), a = pts[Math.max(0, i - 3)], b = pts[Math.min(N, i + 3)], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
      return [pts[i][0] - (dy / L) * o, pts[i][1] + (dx / L) * o, (Math.atan2(dy, dx) * 180) / Math.PI];
    };
  };
  {
    // kumanda (beans): an open pod with dark red beans in it, two more before it: kidney-shaped, or they were peas
    const at = along('M8 91C10.4 80 17 66 28.4 51.4C42 33.4 60.4 20.4 82.6 14.4C87.6 13 90.6 11 92 7'), grown = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
    const wide = (t) => 2 + 13.4 * Math.pow(Math.sin(Math.PI * grown(t, 0.04, 0.925)), 0.68);
    /* the upper edge of the pod's front, which closes over both its ends */
    const lip = (t) => 3.6 - (3.6 + wide(t)) * (1 - grown(t, 0.05, 0.17) * (1 - grown(t, 0.8, 0.92)));
    const side = (f) => [0, 0.04, 0.08, 0.12, 0.17, 0.25, 0.37, 0.5, 0.63, 0.74, 0.8, 0.84, 0.88, 0.92, 0.96, 1].map((t) => at(t, f(t))), front = side(wide).reverse();
    /* a bean 2a long and 2b high; dent: how far down its middle comes, 1 if it has none (deeper, it was a letter c) */
    const bean = (a, b, dent) => W(PATH.move(T(`M-1 .1C-1 -.75 -.6 -1 0 -1C.6 -1 1 -.75 1 .1C1 .8 .78 1 .5 1C.28 1 .25 ${dent} 0 ${dent}C-.25 ${dent} -.28 1 -.5 1C-.78 1 -1 .8 -1 .1Z`), { sx: a, sy: b }));
    const inside = [0.235, 0.402, 0.57, 0.735], loose = [[57.6, 82.6, -12], [82, 57.6, 42]];
    pic('kumanda', [['#CDEBA6', shape(side((t) => -wide(t)), front)], ['#A8323E', inside.map((t) => put(bean(10.5, 8.4, 0.95), ...at(t, -2))).join('')],
      ['#6DBB5A', shape(side(lip), front)], ['#A8323E', loose.map((q) => put(bean(16.4, 12.2, 0.69), ...q)).join('')]],
    { white: inside.map((t) => put(E(-2.4, 0, 2.8, 1.4), ...at(t, -5.8))).join('') + loose.map((q) => put(E(-7, -5.8, 3.8, 1.9), ...q)).join('') });
  }
  {
    // andai (the long-necked squash): the whole of it, leaning; before it a thick cut of it, its seeds in the middle
    const squash = 'M62.8 13.9C69.1 17.6 72.5 24.7 69.2 32.1C64.6 41.1 58.6 47.5 54.5 55.2C50 62.6 53.1 71.4 44.4 81.4C35.7 90 22.8 89.5 12.9 82.1C3 74.6 1.3 64.1 10 55.5C18.7 45.4 28.3 46.2 33.9 39.6C39.3 32.9 42.3 24.3 47.2 15.5C50.8 8.3 57.2 8.6 62.8 13.9Z';
    const stalk = 'M55.8 12.3C59.3 11.3 61 8.2 61.7 3.3C64.5 3.3 68.2 5.7 70.2 8.7C67.9 12.4 67.2 16.3 68.4 20.5C63.7 20.2 58 16.3 55.8 12.3Z';
    /* the cut has the squash's own skin on its side: a round slice alone was an orange, or a pizza */
    const x = 67, y = 76.6, side = `M${x} ${y - 20}L${x + 12} ${n(y - 21.4)}A16.6 20 0 0 1 ${x + 12} ${n(y + 18.6)}L${x} ${y + 20}Z`;
    const seed = 'M0 4.4C-1.6 2.2 -2.4 0.6 -2.4 -1A2.4 2.4 0 0 1 2.4 -1C2.4 0.6 1.6 2.2 0 4.4Z', seeds = [[-3.4, -5.6, 28], [3, -6.2, -14], [-1.2, 0.2, 14], [4.6, 1, -24], [-3.8, 4.8, 12], [2, 6.2, -6]];
    pic('andai', [['#EBB36E', squash], ['#6DB35A', stalk], ['#EBB36E', side], ['#FFA53D', E(x, y, 16.6, 20)], ['#E07F2A', E(x, y, 10.4, 12.6)]],
      { white: seeds.map(([dx, dy, a]) => put(seed, x + dx, y + dy, a, 0.92)).join('') + inked('M51.1 20.2C46.5 27.6 43.5 36 38.5 42', 3.4) + C(32.4, 46.6, 1.7) });
  }
  {
    // manduvi (peanuts): two in the shell, with its marks; one open like a little boat, its two reddish seeds in it
    const back = 'M-32 0C-32 -10 -25 -15.8 -15.4 -15.8C-8.4 -15.8 -5 -11.2 0.6 -11.2C6 -11.2 8.6 -14.6 15.6 -14.6C25 -14.6 32 -9 32 0', nut = back + 'C32 9 25 14.6 15.6 14.6C8.6 14.6 6 11.2 0.6 11.2C-5 11.2 -8.4 15.8 -15.4 15.8C-25 15.8 -32 10 -32 0Z';
    /* short strokes, laid like bricks: a whole net of lines was a smudge at 48 px */
    const marks = 'M-23 -7.6H-17M-11 -6H-6M6 -5.4H11M17 -7H23M-26.6 0H-21.6M-14.8 0.4H-9M-2.6 0H2.8M9.6 0H15M21 0H25.6M-22 8H-16.4M-9.6 6.4H-5M5 5.6H10.4M16.6 7.4H22.4';
    const inside = back + 'C31 6 23.6 8.6 15.6 8.4C8.6 8.2 6 5.4 0.6 5.4C-5 5.4 -8.4 9.4 -15.4 9.4C-24 9.4 -31 7 -32 0Z';
    /* the seeds fill it and meet in the middle: small and apart, they were a pair of eyes */
    const seeds = 'M-24.6 -2.4C-24.6 -8.4 -20 -11.4 -14 -11.4C-7.6 -11.4 -1.8 -9.6 -1.4 -4.4C-1.2 0.4 -5.6 4.8 -13.4 4.8C-20 4.8 -24.6 2.4 -24.6 -2.4ZM24.6 -2.4C24.6 -7.6 20.4 -10.4 14.4 -10.4C8 -10.4 2.2 -8.6 1.8 -3.8C1.6 0.4 6 4.2 13.6 4.2C20 4.2 24.6 2 24.6 -2.4Z';
    const a = [18.4, 32.4, -80, 0.86], b = [68, 20.4, -14, 0.86], open = [56, 71.6, -17, 1.22];
    pic('manduvi', [['#E2B676', put(nut, ...a) + put(nut, ...b) + put(nut, ...open)], ['#FBE8C6', put(inside, ...open)], ['#D9815E', put(seeds, ...open)]],
      { line: put(marks, ...a) + put(marks, ...b), lineW: 2.4, white: put(E(-15.4, -7.6, 3.4, 1.4) + E(12, -6.8, 3.2, 1.4), ...open) });
  }
  {
    // mbokaja (Paraguay's coco palm): a trunk with rings and thorns, a round crown, a big bunch of small fruit
    const X = 43.6, both = (q) => q.map(([x, y]) => [2 * X - x, y]).reverse(), line = (q) => q.map((p) => n(p[0]) + ' ' + n(p[1])).join('L');
    /* a frond to the right, its back smooth and arched, its leaflets hanging, and its mirror image to the left: a pair,
       turned by deg, k its size. The pairs lie one over the other, in two greens by turns */
    const pair = (deg, k) => {
      const a = (deg * Math.PI) / 180, go = (q) => q.map(([x, y]) => [X + k * (x * Math.cos(a) - y * Math.sin(a)), 38 + k * (x * Math.sin(a) + y * Math.cos(a))]);
      const leaves = go([[31, 1], [31.6, 13], [18, 0.4], [16, 14], [6, 2]]).concat([[X, 38 + 3 * k]]);
      let back = go([[0, -3], [9, -10], [25, -10], [42, 4]]);
      /* the two meet in the middle, where the back comes over it */
      const i = back.findIndex((p) => p[0] >= X), [p, q] = [back[i - 1], back[i]];
      if (i) back = [[X, p[1] + ((q[1] - p[1]) * (X - p[0])) / (q[0] - p[0])]].concat(back.slice(i));
      return 'M' + line([back[0]]) + smooth(back) + 'L' + line(leaves.concat(both(leaves), [both(back)[0]])) + smooth(both(back)) + 'Z';
    };
    const top = [[0, 8], [6, 3], [6.4, 10], [13, 8.6], [10, 16], [8, 24], [0, 33]].map(([x, y]) => [X + x, y]);
    /* the bunch is broad below, as it hangs on this palm: in rows that narrow downwards it was a bunch of grapes */
    const fruit = (r, d) => [2, 3, 4, 3].map((m, j) => Array.from({ length: m }, (_, i) => C(77 - d + 8.8 * (i - (m - 1) / 2), 60 - d + 7.6 * j, r)).join('')).join('');
    pic('mbokaja', [['#4FAF5A', P(top.concat(both(top)))], ['#C4A27E', `M${X - 5} 38H${X + 5}L${X + 5.4} 91C${X + 6} 94.6 ${X + 8} 96 ${X + 10} 97H${X - 10}C${X - 8} 96 ${X - 6} 94.6 ${X - 5.4} 91Z`],
      ['#E9D94E', inked('M50 38C66 37 77 44 77 56', 4.2) + fruit(4.7, 0)], ['#7CCB6A', pair(-50, 0.9)], ['#4FAF5A', pair(-20, 0.92)], ['#7CCB6A', pair(12, 0.9)]], {
      line: [65.6, 77.2, 88].map((y) => `M${X - 5} ${y}q5 2.4 10 0`).join(''), lineW: 2.6, white: fruit(1, 0.8),
      ink: [60, 71.4, 83].map((y) => [-1, 1].map((s) => 'M' + line([[X + 5 * s, y - 2.8], [X + 13.6 * s, y - 5], [X + 5 * s, y + 2.6]]) + 'Z').join('')).join(''),
    });
  }
  {
    // mbói (a snake): a loose S, green with yellow bands; its head up, to us, a forked tongue out of its smile
    const at = along('M69 24C57 33 44 26.4 30 26C11 25.4 4.6 45 20 53C35 60.6 56 57.6 72 63.6C94.6 72 92 88.6 71 88.6C54 88.6 36 81 20 86.6C14 88.8 9 88.2 4.6 82');
    const wide = (t) => 9 - (t > 0.6 ? 8.8 * Math.pow((t - 0.6) / 0.4, 1.25) : 0), side = (f) => Array.from({ length: 27 }, (_, i) => at(i / 26, f(i / 26)));
    /* a band across it at t, its two edges bowed as round a body */
    const band = (t) => { const edge = (s) => [-1, 0, 1].map((v) => { const u = t + s * 0.017 + 0.011 * (1 - v * v); return at(u, 0.95 * v * wide(u)); }); return shape(edge(-1), edge(1).reverse()); };
    const x = 68, y = 20, on = (d) => put(d, x, y);
    const head = 'M0 -18C13 -18 22 -12 21.4 -2.4C21 5 14.6 8.6 11.6 12.6C8.6 16.4 4 17.4 0 17.4C-4 17.4 -8.6 16.4 -11.6 12.6C-14.6 8.6 -21 5 -21.4 -2.4C-22 -12 -13 -18 0 -18Z';
    /* the tongue flicks to the right, over the empty card: hanging down, it ran into the body */
    const tongue = fuse(inked('M1.4 13.4C2.6 18 6.6 20.8 13 21.4', 6), inked('M13 21.4L20 17.4', 4.2), inked('M13 21.4L19.6 26.6', 4.2));
    /* an eye's spark is a hole in its ink, over a white dot */
    const eye = (dx) => C(x + dx, y - 5, 5.2) + `M${n(x + dx + 0.1)} ${n(y - 6.9)}a1.8 1.8 0 0 1 3.6 0a1.8 1.8 0 0 1 -3.6 0Z`;
    pic('mbói', [['#6DBB5A', shape(side((t) => -wide(t)), side(wide).reverse())], ['#FFD34E', [0.165, 0.27, 0.375, 0.48, 0.585, 0.69, 0.79, 0.88].map(band).join('')], ['#6DBB5A', on(head)], ['#E8463F', on(tongue)]], {
      ink: eye(-9.6) + eye(9.6) + on(E(-3, 2.4, 1.1, 1.4) + E(3, 2.4, 1.1, 1.4)), white: C(x - 7.7, y - 6.9, 2.1) + C(x + 11.5, y - 6.9, 2.1),
      line: on('M-10 5.6C-6.6 12 6.6 12 10 5.6'), pink: on(E(-14.6, 2.4, 2.8, 1.9) + E(14.6, 2.4, 2.8, 1.9)),
    });
  }
  {
    // kangue (a bone): aslant, as long as the box, two knobs at each end; white, a soft shade on its far side
    const lay = (d) => put(d, 49.6, 50.8, -38, 0.89), light = [[42.2, -14.1, 9.6], [42.2, 10.5, 9.6], [-42.2, -13.3, 9.1], [-42.2, 9.8, 9.1]];
    const bone = 'M-29.6 -9.4C-14 -7.6 14 -7.6 29 -9.8A13.4 13.4 0 1 1 47.4 0A13.4 13.4 0 1 1 29 9.8C14 7.6 -14 7.6 -29.6 9.4A12.8 12.8 0 1 1 -47.8 0A12.8 12.8 0 1 1 -29.6 -9.4Z';
    pic('kangue', [['#DDD6EC', lay(bone)]], { white: lay(light.map((q) => C(...q)).join('') + 'M-40 -7.6V3.6C-14 1 14 1 40 3.6V-7.6C14 -5.4 -14 -5.4 -40 -7.6Z') });
  }
  {
    // arro (rice): a red bowl heaped high with long white grains; a few lie before it
    const grain = (x, y, deg, k = 1) => put('M-7.2 0.6C-6.8 -4.2 5.6 -4.6 7.2 -0.3C6.8 4.2 -6.4 4.4 -7.2 0.6Z', x, y, deg, k);
    /* the grains lie close, parted by a soft shade alone: each with its own outline, they were noodles at 48 px */
    const grains = [[54.7, 9.8, 9], [44.8, 12.7, 37], [68.1, 15, 34], [28.8, 17.3, -40], [58.1, 17.4, 17], [41.4, 18.2, 37], [37.5, 23.5, 36], [53.2, 25, 55], [65.2, 25, 0], [75.6, 25.7, -85], [24.6, 27.6, 42], [44.8, 31.1, -24],
      [65, 31.4, 0], [33.5, 33.1, -75], [83.1, 34.1, 69], [16.8, 34.2, -68], [49.7, 36, -26], [62.7, 37.9, 0], [25.7, 38.5, 55], [74.2, 39, -50], [36.8, 41.7, -43], [47.3, 43.9, -3], [82.1, 44.2, 0], [61.7, 44.2, 0], [17.9, 44.2, 0]];
    /* the heap's edge: points on a dome, joined by low bumps */
    const heap = Array.from({ length: 10 }, (_, i) => [50 - 41.4 * Math.cos((Math.PI * i) / 9), 52 - 47.6 * Math.sin((Math.PI * i) / 9)]).map(([x, y], i) => (i ? 'A16 16 0 0 1 ' : 'M') + n(x) + ' ' + n(y)).join('') + 'Z';
    /* the bowl stands on a foot: without it the loose grains were its feet */
    pic('arro', [['#B5AAD4', heap], ['#E8564A', 'M8 54H92C92 68.6 80 80.4 61.6 83L63 90H37L38.4 83C20 80.4 8 68.6 8 54Z'], ['#FF8A73', RR(3, 49.2, 94, 9.6, 4.8)], ['#FFFFFF', grain(14.6, 89.4, -28, 1.12) + grain(76.4, 93.2, 4, 1.12) + grain(92.2, 84.8, -52, 1.12)]],
      { white: grains.map((q) => grain(...q, 0.96)).join('') + E(20, 67, 2.8, 4.8) });
  }
}

/* ---------- «Pundiekõi ha g̃» (3.º grado, unit 3): the mouse's kitchen, the ox cart, San Juan ---------- */
{
  /* anguja (mouse): it sits up, from the side, so that big ears, whiskers and the long curled tail all show at once */
  const head = 'M55 25.8C71 26 84 36.6 90.6 47.4C93.6 53 92.4 61 87 63.6C78 67.4 66 69.4 55 69.4Z';
  const body = fuse(E(42, 76.4, 22.4, 20.4), C(55, 47, 21.6), head, stroke('M46 50L43 76', 31), 'M58 60H64.4V78H58Z');
  const tail = inked('M38 90.6C15 95.6 6.6 87 6.4 74C6.2 62 7.6 55 13 49C18.6 43 27 45.6 26.2 52C25.4 57.4 18.6 56.8 19 52', 5.8);
  const arm = fuse(stroke('M46 79C52 83.4 58 83 65 79.2', 8.4)), pink = C(41, 23, 11.4) + C(72.4, 19, 7.4) + C(90.4, 52.4, 4.6) + E(53, 94, 13, 3.6) + C(68, 76.4, 4.4);
  const whiskers = inked('M85 58.6C89 59.6 93 61.4 96.6 64.4M82.6 60.6C86.6 63.4 90 67 92.4 71.6M79 62C81.6 66 83.4 70.6 84.2 75.6', 2.2);
  pic('anguja', [['#F79DB1', tail], ['#A2A7B8', C(71, 21, 14)], ['#B4B8C6', body], ['#B4B8C6', C(41, 23, 18.8) + arm], ['#FFB3C6', pink]],
    { ink: C(68, 44.6, 4.6) + whiskers, pink: E(59, 54.4, 4.2, 2.8), line: 'M69.6 56.6q3.8 3.8 8.4 1.8' });
}
{
  /* angu'a (the yard's mortar): cut from a trunk, narrow at the waist, a long pestle in it; the maize says what for */
  const body = 'M19.4 41C19.4 55 26 64 32 70.6C34 73 34 76 32.2 78.4C28 83.4 25 87.4 24 91.8C24 95.4 34 97.2 45 97.2C56 97.2 66 95.4 66 91.8C65 87.4 62 83.4 57.8 78.4C56 76 56 73 58 70.6C64 64 70.6 55 70.6 41Z';
  const pestle = 'M48 9C50.1 1.3 64 5 61.9 12.8L60 19.9C58.7 24.7 55.7 26 54.4 30.8L50 47.2A17.6 5.4 0 0 1 40.5 47.2L45.5 28.5C46.8 23.6 44.8 21 46.1 16.2Z';
  const corn = T('M0 -5C4.4 -5 5.4 -1.4 4 2C3 4.6 1.4 5.6 0 5.6C-1.4 5.6 -3 4.6 -4 2C-5.4 -1.4 -4.4 -5 0 -5Z');
  const grains = [[9, 90.4, -70], [16.4, 79, 24], [76, 91.6, 64], [84, 80.6, -30], [91.8, 91, 80]].map(([tx, ty, a]) => W(PATH.move(PATH.turn(corn, 0, 0, a), { tx, ty }))).join('');
  pic("angu'a", [['#B9773F', body], ['#EFC48A', E(45, 41, 25.6, 9.4)], ['#6B3F24', E(45, 42, 17.6, 5.4)], ['#D99A5B', pestle], ['#FFD34E', grains]],
    { line: 'M29.6 56C31.6 61.6 34.6 65 38 68.6M41 57.6V66M52.6 61C51.8 66 50.6 68.6 50 72M38.6 82C36.4 85 35 87.4 34.4 91M51.4 84.6C53 87 53.8 88.6 54.4 91', lineW: 2.8 });
}
{
  /* pehẽngue (a piece): the whole cheese is pale and lacks what lies before it, larger and bright: the piece itself */
  const k = 0.56, rad = Math.PI / 180, at = (o, r, deg, h) => n(o[0] + r * Math.cos(deg * rad)) + ' ' + n(o[1] + r * k * Math.sin(deg * rad) + (h || 0));
  const arc = (r, big, sw) => `A${r} ${n(r * k)} 0 ${big} ${sw} `;
  /* the whole: centre, radius, height, and the gap from a to b (degrees, clockwise from the right) */
  const o = [36, 22], R = 33, H = 11, a = -26, b = 40;
  const top = `M${o.join(' ')}L${at(o, R, b)}${arc(R, 1, 1)}${at(o, R, a)}Z`, rind = `M${at(o, R, 180)}${arc(R, 0, 0)}${at(o, R, b)}L${at(o, R, b, H)}${arc(R, 0, 1)}${at(o, R, 180, H)}Z`;
  const cut = `M${o.join(' ')}L${at(o, R, a)}L${at(o, R, a, H)}L${o[0]} ${n(o[1] + H)}Z`;
  /* the piece: its point, radius, height, from c to d */
  const p = [30.4, 58.6], L = 66, F = 17, c = -14, d = 34;
  const pTop = `M${p.join(' ')}L${at(p, L, c)}${arc(L, 0, 1)}${at(p, L, d)}Z`, pRind = `M${at(p, L, 0)}${arc(L, 0, 1)}${at(p, L, d)}L${at(p, L, d, F)}${arc(L, 0, 0)}${at(p, L, 0, F)}Z`;
  const pCut = `M${p.join(' ')}L${at(p, L, d)}L${at(p, L, d, F)}L${p[0]} ${n(p[1] + F)}Z`;
  const holes = E(67.6, 57.6, 6, 3.3) + E(82, 65, 4.2, 2.4) + E(43, 71.4, 3.2, 4) + E(58.8, 77, 4.2, 4.6) + E(74.4, 83, 2.6, 3);
  pic('pehẽngue', [['#E3C184', rind], ['#F7E7BE', top + cut], ['#F0A034', pRind], ['#FFC93C', pTop], ['#FFE48C', pCut], ['#E39A2C', holes]], {});
}
{
  /* peteĩnte (just one): one finger up, and beside it one single chipa (a basket with one left in it was taken for a
     stove). It is the first finger, at the edge of the hand, with the thumb laid across the three that are folded */
  const up = (d) => W(PATH.move(typeof d === 'string' ? T(d) : d, { s: 1.3, tx: 38.4, ty: 4.4 }));
  const hand = up(fuse(stroke('M0 4.9V36', 9.8), stroke('M-8.8 23V34', 8.6), stroke('M-16.6 24V34', 8.4), stroke('M-23.6 26.4V34', 7.8), RR(-27.5, 27, 32.4, 21, 8), stroke('M-11 44V52', 17)));
  const thumb = up(inked('M-0.4 43L-14.4 37', 9)), x = 74, y = 57.4;
  const ring = `M${n(x - 23.4)} ${y}A23.4 20 0 0 1 ${n(x + 23.4)} ${y}A23.4 20 0 0 1 ${n(x - 23.4)} ${y}ZM${n(x - 8.8)} ${n(y - 0.6)}A8.8 7.2 0 0 0 ${n(x + 8.8)} ${n(y - 0.6)}A8.8 7.2 0 0 0 ${n(x - 8.8)} ${n(y - 0.6)}Z`;
  pic('peteĩnte', [['#E0A47A', hand], ['#E0A47A', thumb], ['#FFD34E', 'M10.6 74.6H37.4C39.6 74.6 40.6 75.6 40.8 77.6L42.6 97.4H5.4L7.2 77.6C7.4 75.6 8.4 74.6 10.6 74.6Z'], ['#F6BE68', ring]],
    { white: E(x - 9.8, y - 12.8, 5, 2.5) + E(x + 8.6, y - 14.6, 3.4, 1.8), line: up('M-4.6 22.6V31.4M-12.6 22.8V31.4M-20.2 24.8V32') + `M${x - 17.4} ${n(y + 6.2)}l4.4 3.6M${x - 3.6} ${n(y + 13.6)}l5.6 .4M${n(x + 13)} ${n(y + 9.4)}l4.2-3.6` });
}
{
  /* karréta (ox cart): a long low box on two tall wheels, a yoke at the pole's end; with cane in it, it is no cannon */
  const x = 37, y = 67.6, r = 22.8, rad = Math.PI / 180;
  const spokes = [30, 90, 150].map((a) => { const c = r * Math.cos(a * rad), s = r * Math.sin(a * rad); return stroke(`M${n(x - c)} ${n(y - s)}L${n(x + c)} ${n(y + s)}`, 6); });
  const wheel = fuse(PATH.band(T(C(x, y, r)), 8, 0.05), C(x, y, 7), ...spokes);
  /* of the wheel behind, what shows beside the one in front: a piece of its rim */
  const at = (a) => n(49.6 + r * Math.cos(a)) + ' ' + n(64.4 + r * Math.sin(a)), far = W(PATH.band(T(`M${at(-1.1)}A${r} ${r} 0 0 1 ${at(1.35)}`), 8, 0.05));
  const cane = inked('M8.4 13.6H78', 8.6) + inked('M7 21.6H75.6', 8.6) + inked('M8.8 29.2H79', 8.6), stakes = [11, 37.8, 64.6].map((a) => `M${a} 5.4V34`).join('');
  pic('karréta', [['#7A4A2E', far], ['#BFDC6E', cane], ['#B9773F', inked(stakes, 5.4) + inked('M68 42L91 53.2', 5.6) + inked('M93.8 40.8Q89.4 52.6 89 66.4', 6.6)], ['#E5B878', RR(2.6, 32, 70.4, 15.6, 2.4)], ['#A8683A', wheel], ['#5C6480', C(x, y, 4.4)]],
    { line: 'M7.4 39.8H16M59.6 39.8H68.2M24 10.8V15.8M51 19V24M26 27V30', lineW: 2.6 });
}
{
  /* karréra vosa (San Juan's sack race): a child leaps, both legs in the sack, clear of the grass, so it is no stump */
  const x = 50, y = 20.6, r = 13.6, s = 0.9, f = kidFace(x, y, r, { dx: 2 });
  const lay = (d) => W(PATH.move(PATH.turn(typeof d === 'string' ? T(d) : d, 50, 50, 12), { s, tx: 50 - 50 * s, ty: 3.4 - 2.8 * s }));
  /* a side (q: -1 our left, 1 our right), its points told from the child's middle; an arm leaves its sleeve at a hem */
  const side = (q) => (pts) => P(pts.map(([dx, dy]) => [x + q * dx, dy]));
  const sleeve = (q) => side(q)([[3, 35], [8, 34.8], [20.6, 39], [17, 49.2], [6, 46]]);
  const arm = (q) => { const at = (dx, dy) => n(x + q * dx) + ' ' + dy; return fuse(side(q)([[20, 40.6], [28.4, 43.6], [27, 50.4], [17.6, 47.4]]), stroke(`M${at(27, 47)}L${at(21.4, 53.6)}`, 6.8), C(x + q * 20.6, 53.8, 5.2)); };
  /* the sack stands open round the child, narrows to the feet and ends in two corners */
  const sack = 'M29.6 50.4A20.4 6.6 0 0 0 70.4 50.4C70.4 60 68 69 66 76C67.4 78.2 69.4 80 72.4 81.2C72.6 85.6 68 87 63.6 85C55 86.6 45 86.6 36.4 85C32 87 27.4 85.6 27.6 81.2C30.6 80 32.6 78.2 34 76C32 69 29.6 60 29.6 50.4Z';
  pic('karréra vosa', [['#8FD07A', 'M3 92.4C24 90.4 76 90.4 97 92.4V93.8A3.6 3.6 0 0 1 93.4 97.4H6.6A3.6 3.6 0 0 1 3 93.8Z'], ['#7A4A2E', lay(E(50, 50.4, 20.4, 6.6))],
    ['#FFD34E', lay(weld('M39.6 58C39.6 47 40.6 40 44 34.6H56C59.4 40 60.4 47 60.4 58Z', sleeve(-1), sleeve(1)))], ['#D9BC86', lay(sack)], ['#E0A47A', lay(C(x, y, r)) + lay(arm(-1)) + lay(arm(1))], ['#3B2A4A', lay(hairOn('mop', x, y, r))]],
    { ink: lay(f.ink) + lay(laugh(x + 2.2, y + 5.4, 5, 6.2)), pink: lay(f.pink), line: lay('M38.6 64C39 68 39.8 71.4 41.2 75M61.4 64C61 68 60.2 71.4 58.8 75') + 'M27 81L22.6 86.4M42.6 84.6L40 88', lineW: 2.8 });
}
{
  /* karameg̃ua (grandmother's chest): round lid, bands, a big lock; it is open, light in it, and a star comes out */
  const D = 34, H = 18, th = (42 * Math.PI) / 180, y0 = 56, h0 = 39, X0 = 3, X1 = 70.4;
  /* a point of the lid's round end at x0: t goes from its front edge (0) over the top to the hinge (180) */
  const p = (x0, t) => {
    const a = (t * Math.PI) / 180, z = -D / 2 - (D / 2) * Math.cos(a), h = H * Math.sin(a), deep = D + z * Math.cos(th) + h * Math.sin(th);
    return [x0 + 0.68 * deep, y0 - 0.27 * deep + z * Math.sin(th) - h * Math.cos(th)];
  };
  const run = (x0, a, b) => Array.from({ length: Math.abs(b - a) / 10 + 1 }, (_, i) => p(x0, a + 10 * i * Math.sign(b - a)));
  const top = run(0, 0, 180).reduce((m, q, i, all) => (q[1] < all[m][1] ? i : m), 0) * 10, over = (a, b) => P(run(a, 0, top).concat(run(b, top, 0)));
  const hinge = p(X1, 180), front = (a, b) => P([[a, y0], [b, y0], [b, y0 + h0], [a, y0 + h0]]), side = P([[X1, y0], hinge, [hinge[0], hinge[1] + h0 - 3], [X1, y0 + h0]]);
  pic('karameg̃ua', [['#4E2A1C', P([[X0, y0], [X1, y0], hinge, p(X1, 0), p(X0, 0)])], ['#FFE58A', P([[X0, y0], [X1, y0], hinge, p(X0, 180)])], ['#B4683C', front(X0, X1) + over(X0, X1)], ['#86431F', side + P(run(X1, 0, 180))],
    ['#6B7290', over(8.4, 16) + over(57.4, 65) + front(8.4, 16) + front(57.4, 65)], ['#FFD34E', RR(27.2, 63, 19, 19, 3.4) + STAR(43.6, 38.4, 13, 0.52)]],
    { ink: C(36.7, 70, 2.8) + 'M35.5 70L33.9 77.4H39.5L37.9 70Z' });
}
{
  /* ko'ág̃a (now!): the clock rings, a finger points at it, a mark cries out; araka'e (when?) is calm, blue and asks */
  const cx = 33.4, cy = 45, R = 25, turn = (d, a) => W(PATH.turn(typeof d === 'string' ? T(d) : d, cx, cy, a));
  const bell = (s) => turn(`M${cx - 12.7} ${cy - 28.2}A12.7 11.8 0 0 1 ${cx + 12.7} ${cy - 28.2}Z`, 39 * s), foot = (s) => turn(stroke(`M${cx} ${cy + 23}V${cy + 31.6}`, 7), 33 * s);
  /* the hand is drawn pointing up, the tip of its finger at (0, 0), and then turned to the clock */
  const put = (d) => W(PATH.move(PATH.turn(typeof d === 'string' ? T(d) : d, 0, 0, -56), { s: 0.84, tx: 60, ty: 63.8 }));
  const hand = put(fuse(stroke('M0 4.6V26', 9.2), RR(-20, 22, 25.4, 20, 8), stroke('M-8 22.6V29', 8.2), stroke('M-15.6 25V31', 8), stroke('M2 34C5 31 6.8 28.6 7.4 24.6', 7.6), stroke('M-7.4 40V46', 14)));
  const mark = 'M75 3.4H87.8Q89.4 3.4 89.2 5.2L85.9 33.4Q85.5 35.2 83.7 35.2H79.1Q77.3 35.2 76.9 33.4L73.6 5.2Q73.4 3.4 75 3.4Z' + C(81.4, 46, 6.4);
  pic("ko'ág̃a", [['#FFB547', bell(-1) + bell(1) + foot(1) + foot(-1) + RR(cx - 3.2, 8, 6.4, 14.6, 2.4)], ['#E8463F', C(cx, cy, R) + mark], ['#FFFFFF', C(cx, cy, 17.5)], ['#E0A47A', hand], ['#FFD34E', 'M90.6 78.4L97.4 82.6V92.6A4.8 4.8 0 0 1 92.6 97.4H79.6L78.4 95.4Z']],
    { line: `M${cx} ${cy}V${cy - 10.8}M${cx} ${cy}L${cx + 7.8} ${cy - 4.2}` + put('M-4.2 25V32.4M-11.8 25.4V32.8') + 'M3.6 34.6C2 41 2 49 3.6 55.4M63.4 36C64.8 41.4 64.8 48.6 63.4 54',
      ink: C(cx, cy, 2.8) + [[0, -13.4], [13.4, 0], [0, 13.4], [-13.4, 0]].map(([a, b]) => C(cx + a, cy + b, 1.5)).join('') });
}

/* ---------- my day («Ára ha ára», 3.º grado, unit 4): waking, getting up, washing, bathing, brushing, sleeping -----
   One child, in a yellow shirt and blue shorts, and one bed's linen: a red blanket with the white sheet turned down
   over it. It is red, for it is blue in the two pictures these must not be taken for: neko'ẽ (sits up, both arms high)
   and tandepyhare (the wish, with a whole bed) */
{
  const DAWN = '#BFE6FF', NIGHT = '#33277F', SKIN = '#E0A47A', DARK = '#3B2A4A', BLUE = '#3FA7F5', GOLD = '#FFD34E';
  const WOOD = '#B9773F', RED = '#F0615A', WHITE = '#FFFFFF', WATER = '#8FD3FF';
  const room = RR(3, 3, 94, 94, 18);
  const tilted = (cx, cy, deg) => (d) => W(PATH.turn(typeof d === 'string' ? T(d) : d, cx, cy, deg));
  /* a path turned over about the upright line at x: the other arm; a star so turned runs the other way round, a hole */
  const flip = (d, x) => W(PATH.move(T(d), { sx: -1, sy: 1, tx: 2 * x, ty: 0 }));
  const spot = (cx, cy, d, deg) => { const a = (deg * Math.PI) / 180; return n(cx + d * Math.cos(a)) + ' ' + n(cy + d * Math.sin(a)); };
  const rays = (cx, cy, from, to, degs, w) => degs.map((a) => inked(`M${spot(cx, cy, from, a)}L${spot(cx, cy, to, a)}`, w)).join('');
  /* a drop of water, k its size, its point turned by deg (0: up) */
  const drop = (x, y, k, deg) => W(PATH.turn(PATH.move(T('M0 -8.4C-3 -3.4 -5 -0.4 -5 2.4A5 5 0 0 0 5 2.4C5 -0.4 3 -3.4 0 -8.4Z'), { s: k, tx: x, ty: y }), x, y, deg));
  /* two locks that stand up on the mop's crown, as hair does on waking */
  const locks = (cx, cy, r) => W(PATH.move(T('M43.6 20C42.8 13 47 8.4 55.8 8C52.2 11 51.4 14 53.4 18.4L50 24ZM39 22C38.4 17.6 36.2 14.8 32 13.8C37.4 11.6 44 13.4 48 18.6L46 24Z'), { s: r / 20, tx: cx - 2.5 * r, ty: cy - 2.1 * r }));
  {
    /* apáy: the alarm clock rings and the sun is up: its head still on the pillow, it has just opened its eyes. No
       hand at the eye and no yawn: at 48 px that was a child who cries */
    const x = 32.4, y = 47.6, r = 20, lay = tilted(x, y, -9), f = kidFace(x, y, r, { dx: 1.2, dy: 1.9, m: 3.3 }), cx = 79, cy = 53.8;
    const bell = (deg) => tilted(cx, cy, deg)(`M${cx - 6.4} ${cy - 14}A6.4 6 0 0 1 ${cx + 6.4} ${cy - 14}Z`);
    const pillow = 'M3 21C5.6 16.4 12 14 21 15.6C31 17.4 41 17.6 49 16.2C56.6 15 60.8 20.4 60 29C58.8 41.6 59.4 53 61.2 64C62 70 61.8 74 60.4 77C52 77.8 44 77 35 75.4C24 73.4 14 73.4 3 76.4Z';
    const sheet = 'M3 76.4C14 73.4 24 73.6 35 75.4C50 77.8 62 76.4 74 74.8C83 73.6 90 73.8 97 74.8V79L96.6 82.8C90 81.8 83 81.6 74 82.8C62 84.4 50 85.8 35 83.4C24 81.6 14 81.4 3.8 84.2L3 79Z';
    const shirt = 'M12.4 74.2C15 66.4 24 63 33.4 63C43 63 52.6 66.4 56 77.2C48 77.4 42 76.6 35 75.4C27 74 20 73.4 12.4 74.2Z';
    pic('apáy', [[DAWN, room], [RED, C(cx, cy, 12.6) + 'M3 79H97A18 18 0 0 1 79 97H21A18 18 0 0 1 3 79Z'], [WHITE, pillow + sheet], [GOLD, C(79, 20.4, 7.6) + bell(-37) + bell(37) + shirt],
      [SKIN, C(x, y, r) + 'M60.8 69.2H97V74.8C90 73.8 83 73.6 74 74.8C69.6 75.4 65.4 76 60.8 76.4Z'], [DARK, lay(fuse(hairOn('mop', x, y, r), locks(x, y, r)))]],
    { ink: lay(f.ink) + rays(79, 20.4, 11.4, 12.2, [0, 45, 135, 180, 225, 270, 315], 3.4) + rays(cx, cy, 13.4, 15.4, [50, 130], 4) + inked(`M${cx} ${cy - 13}V${cy - 16.4}`, 3), pink: lay(f.pink),
      white: C(cx, cy, 9), line: lay(f.line) + `M${cx + 3.8} ${cy - 3}L${cx} ${cy}V${cy + 4}` });
  }
  {
    /* apu'ã: out of the bed: one foot on the floor, the other leg still on the sheet, a hand on the blanket it has
       thrown over the bed's foot, in the morning sun. The bed is whole, behind it: with half a bed it got up from a
       bench */
    const x = 61, y = 28.8, r = 14, f = kidFace(x, y, r, { dx: 2 });
    const sky = 'M3 84V21A18 18 0 0 1 21 3H79A18 18 0 0 1 97 21V84Z';
    const bed = 'M2.6 47.4A4.4 4.4 0 0 1 7 43H9.2A4.4 4.4 0 0 1 13.6 47.4V74H86.4V62.4A4.4 4.4 0 0 1 90.8 58H93A4.4 4.4 0 0 1 97.4 62.4V94A3.4 3.4 0 0 1 94 97.4H89.8A3.4 3.4 0 0 1 86.4 94V86.4H13.6V94A3.4 3.4 0 0 1 10.2 97.4H6A3.4 3.4 0 0 1 2.6 94Z';
    const blanket = 'M68 72C66 62 69 57.2 76 55.8C80 55 84 52.8 90 52.6C95 52.6 97.8 55.4 97.8 60.4V82.4C95 84.6 91.6 84.6 89 83C86.2 81.4 83.2 81.4 80.6 83.2C77.6 85 74.4 84.8 72 83Z';
    const limbs = fuse(stroke('M65.6 71L70.6 83L71.4 93.4', 7.8), stroke('M71.6 94.6L78.4 94.6', 5.6)) + fuse(stroke('M54 72.6L48.4 74.8L32.6 72.4', 7.6), stroke('M32.2 72.2L28.6 67', 6)) +
      weld(stroke('M47.6 54.6L42.6 62', 7), C(41.6, 63.6, 5)) + weld(stroke('M75.4 54.6L81.6 54.4', 7), C(84, 53.2, 5));
    const shorts = weld('M51.4 64H70V71.6H51.4Z', stroke('M64.6 70L68.2 78.4', 11.8), stroke('M57 70L51.4 74.6', 11.8));
    const shirt = weld('M50.8 68.4C50.8 58.6 52 49.4 56.4 42.2H66.8C71.2 49.4 71.8 58.8 70.6 68.4Z', stroke('M56.2 49L48.2 54.8', 9.4), stroke('M66.8 49L75.4 54.2', 9.4));
    const pillow = 'M15.4 59C14 51.4 16.8 48 22.6 49C27.6 49.8 30.4 48.6 33.4 48.4C36.8 48.4 37.4 51.8 36.6 55.4C35.6 60 34.6 62.8 30.8 63.2C26.2 63.8 21.4 64 18 63.2C16.2 62.8 15.6 61.2 15.4 59Z';
    pic("apu'ã", [[DAWN, sky], [WOOD, bed], [RED, blanket], [SKIN, C(x, y, r) + limbs], [BLUE, shorts], [GOLD, shirt + C(24.6, 23.4, 9.2)]],
    { ink: hairOn('mop', x, y, r) + locks(x, y, r) + f.ink + laugh(x + 2.4, y + 6, 4.6, 5.4) + rays(24.6, 23.4, 13.4, 15.2, [0, 45, 90, 135, 180, 225, 270, 315], 3.8), pink: f.pink,
      white: 'M14.9 63H25.4L26.2 68.6L28 73H14.9Z' + pillow + 'M74.8 76.4C78 77 81 74.6 85 75.2C89 75.8 91.4 78 96.6 76.4V82C94 83.2 91.6 82.9 89 81.7C86.2 80.2 83.2 80.2 80.6 81.9C78.4 83.3 76.4 83.8 74.8 83.4Z',
      line: pillow + 'M74.8 76.4C78 77 81 74.6 85 75.2C89 75.8 91.4 78 96.6 76.4', lineW: 2.6 });
  }
  {
    /* ajovahéi: over a basin, both hands on its wet cheeks, its eyes shut, and the drops fly from the hands: at the
       height of its eyes they were tears. The face is the largest thing; the forearms stand in the basin */
    const x = 50, y = 34.6, r = 23.8, k = 0.55, hx = 25, hy = 54.4, rim = 75.6;
    const arm = weld(PATH.turn(T(flip(hand(hx, hy, k), hx)), hx, hy, 8), stroke(`M${hx - 1} ${hy + 12 * k}L23 82`, 10));
    const flying = drop(9.4, 44.6, 0.88, 114) + drop(8, 60.4, 0.72, 72);
    pic('ajovahéi', [[GOLD, bust(x, 56, 26, 84)], [SKIN, C(x, y, r)], [DARK, hairOn('mop', x, y, r)],
      [WATER, E(x, rim, 41, 8) + flying + flip(flying, x) + drop(42, 63.4, 0.6, 0) + drop(57.4, 64.2, 0.5, 0)], [SKIN, arm + flip(arm, x)],
      ['#FF7A59', `M9 ${rim}C9.4 90 17.6 97.4 30 97.4H70C82.4 97.4 90.6 90 91 ${rim}A41 8 0 0 1 9 ${rim}Z`]],
    { line: 'M36.8 40q4.8 -5.6 9.6 0M53.6 40q4.8 -5.6 9.6 0M44.8 48.8q5.2 4.8 10.4 0', white: E(20.8, 88, 2.6, 3.8) + E(44, 77.8, 7, 1.4) });
  }
  {
    /* ajahu: in the tub, foam to its shoulders, both hands in its soapy hair under the shower. The window has a frame
       and a wall round it, and stars: by itself it was a button, and this is what one does in the evening */
    const x = 50, y = 53, r = 15.6, f = kidFace(x, y, r, { dx: 0 });
    const arm = fuse(stroke('M29 78L14.6 62.4L28.2 46', 7.8), C(30, 42, 6.2));
    const lather = 'M38.8 39.6A4.9 4.9 0 0 1 38.2 31A5.8 5.8 0 0 1 45 26A6.4 6.4 0 0 1 55.4 26.2A5.8 5.8 0 0 1 62 31.2A4.9 4.9 0 0 1 61.2 39.8A4.6 4.6 0 0 1 54 40.8A4.8 4.8 0 0 1 46 40.8A4.6 4.6 0 0 1 38.8 39.6Z';
    const foam = 'M7 82A6 6 0 0 1 14.6 69.4A7.4 7.4 0 0 1 28 68.8A7 7 0 0 1 39.4 69.2A7 7 0 0 1 50 70.4A7 7 0 0 1 60.6 69.2A7 7 0 0 1 72 68.8A7.4 7.4 0 0 1 85.4 69.4A6 6 0 0 1 93 82Z';
    const rose = 'M46.8 3H53.2V6.2C60 6.8 64.6 9 65.2 13.8H34.8C35.4 9 40 6.8 46.8 6.2Z';
    const panes = 'M12.4 14.6H18.6V20.9H12.4ZM20.8 14.6H27V20.9H20.8ZM12.4 23.1H18.6V29.4H12.4ZM20.8 23.1H27V29.4H20.8Z' + flip(STAR(15.5, 18, 2.9), 15.5) + flip(STAR(23.9, 26.4, 2.2), 23.9);
    pic('ajahu', [['#CFC6F6', 'M4.6 80V21A18 18 0 0 1 22.6 3H77.4A18 18 0 0 1 95.4 21V80Z'], [WATER, 'M38.4 13.4H61.6L67 41H33Z' + C(86.6, 40.6, 4.8) + C(79.8, 22.4, 6.4)],
      [SKIN, C(x, y, r) + arm + flip(arm, x)], [DARK, hairOn('mop', x, y, r)], [WHITE, lather + foam + rose + RR(9.4, 11.6, 20.6, 20.8, 1.6)],
      ['#4FC3B0', 'M2.6 79.4A2.6 2.6 0 0 1 5.2 76.8H94.8A2.6 2.6 0 0 1 97.4 79.4A2.6 2.6 0 0 1 94.8 82H92.6C90.4 92 83 97.4 72 97.4H28C17 97.4 9.6 92 7.4 82H5.2A2.6 2.6 0 0 1 2.6 79.4Z']],
    { ink: f.ink + panes + inked('M27.4 38.4L26.4 41.8M30.8 37.6L30.4 40.8M72.6 38.4L73.6 41.8M69.2 37.6L69.6 40.8', 1.6), pink: f.pink, line: f.line,
      white: inked('M44 17.4L42.8 23M50 17V22M56 17.4L57.2 23', 2.2) + E(85.2, 39, 1.6, 1.1) + E(78, 20.2, 2, 1.4) + E(18.4, 88, 1.8, 3.2) });
  }
  {
    /* ajohéi-tãi: near us, for the teeth are what one must see: a wide smile, the brush across it, a drip of foam,
       two bubbles. The smile is left whole and has two short lines: with every tooth drawn it was bared */
    const x = 43, y = 42.6, r = 28.4, f = kidFace(x, y, r, { dx: 0, dy: -0.6 }), at = tilted(52, 60.8, 22);
    const foam = 'M46.4 68.8A3.8 3.8 0 0 0 50.6 74.8A4.9 4.9 0 0 0 59.6 77.4A4 4 0 0 0 65.4 73.8L52 64Z';
    const mouth = 'M23 49.6C22.6 48.2 23.8 48 25 49C29.2 52.4 35 53.6 42.6 53.6C50.2 53.6 56 52.4 60.2 49C61.4 48 62.6 48.2 62.2 49.6C62.2 59.6 54.2 65 42.6 65C31 65 23 59.6 23 49.6Z';
    /* the brush is in two parts, cut where the fist, which lies under it, holds it */
    const brush = 'M75.8 60.6H72C68 60.8 67.4 61 63.4 61H45.4A3.1 3.1 0 0 0 45.4 67.2H63.4C67.4 67.2 68 67.6 72 67.6H77.4M93.2 60.6H95.2A3.5 3.5 0 0 1 95.2 67.6H91.4';
    const bristles = 'M44.8 61V55.4A1.8 1.8 0 0 1 46.6 53.6H55.4A1.8 1.8 0 0 1 57.2 55.4V61Z';
    pic('ajohéi-tãi', [[GOLD, weld(bust(x, 71, 38.6, 97.6), 'M62 86L74 80L90 82C93 86 93.4 92 92.6 97.6H58Z')], [SKIN, C(x, y, r) + C(81.6, 74.2, 8.8)], [DARK, hairOn('mop', x, y - 1.6, r)],
      [WHITE, mouth + foam], [WATER, at(bristles) + C(89.6, 28, 6.4) + C(86.4, 46.6, 4.6)], [BLUE, at(brush)]],
    { ink: f.ink + inked('M29.8 53.8V58.4M36 55.2V60.2', 1.5) + inked('M77.8 70.8L79.8 74.2M82.2 69.4L83.2 73', 1.6),
      pink: E(20.8, 46, 2.8, 2.1) + E(64.8, 46, 2.8, 2.1), white: E(87.6, 25.6, 2.2, 1.6) + E(85.2, 45.2, 1.4, 1) });
  }
  {
    // ake: asleep at night, an arm round its teddy: nearer than tandepyhare, the face large, on its side, no bed seen
    const x = 35.4, y = 50.2, r = 21, k = r / 16, lay = tilted(x, y, -46);
    const shut = (ex, ey, w, h) => `M${n(x + k * (ex - w))} ${n(y + k * ey)}q${n(k * w)} ${n(k * h)} ${n(2 * k * w)} 0`;
    const moon = 'M81.6 9.6C73 10.1 66.5 16.1 66.5 23.4C66.5 29.2 70.1 33.1 74.7 34.5C82.4 36.6 89.3 32.1 91.1 25.2C87.4 27.8 82.5 27.1 79.9 23.2C77.1 19.2 77.8 13 81.6 9.6Z';
    const pillow = 'M9.6 36C7 25.6 13 20.4 22.6 22.4C36 25.2 47 24.8 56 27.6C64 30.2 63.4 40 62.6 50C62 60 62.4 70 64 80V88H8.6C5.4 78 12 56 9.6 36Z';
    const bear = 'M71.6 62C66.6 67 65 74 66 88H92C93 74 91.4 67 87 62' + fuse(C(79.4, 55.4, 10.8), C(70.6, 47.2, 4.5), C(88.2, 47.2, 4.5));
    pic('ake', [[NIGHT, room], ['#FFE7A3', pillow + moon], [WOOD, bear], [SKIN, C(x, y, r) + fuse(stroke('M58 86C70 83 79 79.4 86.6 74', 8.6), C(87.6, 73, 5.8))], [DARK, lay(hairOn('mop', x, y, r))],
      [RED, 'M3.9 84.4C12 80 21 82.6 31 81.2C42 79.6 50 77 60 77.8C74 79 86 80.6 97 73.6V79A18 18 0 0 1 79 97H21A18 18 0 0 1 3.9 84.4Z']],
    { ink: C(75.6, 54.4, 1.7) + C(83.2, 54.4, 1.7) + E(79.4, 57.8, 1.9, 1.4), line: lay(shut(-6, 1.8, 3.8, 4.4) + shut(6.8, 1.8, 3.8, 4.4) + shut(0.4, 8.6, 2.8, 2.6)) + 'M6.6 89.2C12 86.2 21 88.6 31 87.2C42 85.6 50 83 60 83.8C74 85 86 86.6 95.6 80.2',
      pink: lay(C(x - 9.6 * k, y + 7.2 * k, 3) + C(x + 9.8 * k, y + 7.2 * k, 3)),
      white: E(79.4, 60, 4.4, 3.4) + STAR(50, 14, 4.4) + 'M5.2 85.1C12 81.2 21 83.7 31 82.3C42 80.7 50 78.1 60 78.9C74 80.1 86 81.7 95.7 75.6V80.2C86 86.6 74 85 60 83.8C50 83 42 85.6 31 87.2C21 88.6 12 86.2 6.6 89.2Z' });
  }
}

/* ---------- a child's day (3.º grado, unit 4): breakfast, school, homework, play, help at home, dinner ---------- */
{
  const DAY = '#BFE6FF', NIGHT = '#33277F', DUSK = '#FFCF9A', SKIN = '#E0A47A', GOLD = '#FFD34E', BLUE = '#3FA7F5', WOOD = '#B9773F';
  const room = 'M3 88V23C3 10 11 3 24 3H76C89 3 97 10 97 23V88Z', table = RR(2.6, 75, 94.8, 22.4, 4);
  /* a bare arm or leg, w wide: cut straight where the sleeve ends (x0, y0), round at its other end (x1, y1) */
  const bare = (x0, y0, x1, y1, w) => {
    const L = Math.hypot(x1 - x0, y1 - y0), px = (w * (y1 - y0)) / L / 2, py = (w * (x1 - x0)) / L / 2;
    return `M${n(x0 - px)} ${n(y0 + py)}L${n(x1 - px)} ${n(y1 + py)}A${n(w / 2)} ${n(w / 2)} 0 1 0 ${n(x1 + px)} ${n(y1 - py)}L${n(x0 + px)} ${n(y0 - py)}Z`;
  };
  {
    /* arambosa: a roll in one hand, a steaming cup in the other, the morning sun behind: karu has the bowl and spoon */
    const x = 53, y = 38, r = 16.6, f = kidFace(x, y, r, { dx: -0.4, m: 3.4 }), sun = [20.6, 20.6];
    const ray = (deg) => { const a = (deg * Math.PI) / 180, at = (d) => n(sun[0] + d * Math.cos(a)) + ' ' + n(sun[1] + d * Math.sin(a)); return inked(`M${at(12.6)}L${at(13.8)}`, 3.2); };
    const shirt = 'M53 53.2C46.6 53.2 42.4 55.4 39.6 60C36.6 65 33.4 71.6 29 72.4C25.6 73 23 70.4 21.8 66.6L13 69.4C14.8 76.4 19.8 82.2 27.4 82C33.4 81.8 37 78.6 39.6 75H69.4L68.4 66C67.6 58.4 62.4 53.2 53 53.2Z';
    const cup = 'M68.4 55H88.6L88 63.4C95.4 60.4 96 79.2 86.8 78.6L86.4 84.4C86.2 86.6 85 87.6 83 87.6H74C72 87.6 70.8 86.6 70.6 84.4Z';
    const bun = 'M8.8 57.6C8.8 50.2 14.8 45 22.6 45C25.4 45 28 45.6 30 46.8C28.6 50.2 31.2 53.4 34.6 52.4C34.2 55.2 35 57 36.6 57.6C36.4 64.8 30.6 69 22.6 69C14.4 69 8.8 65 8.8 57.6Z';
    const holds = fuse(C(16, 69.4, 6), stroke('M18 67L24.4 61.6', 5.4));
    pic('arambosa', [[DAY, room], [WOOD, table], [GOLD, shirt + C(...sun, 9)], ['#E8463F', cup], ['#FBD694', bun], [SKIN, C(x, y, r) + holds + RR(61, 68, 15.4, 12.8, 6.2)]],
      { ink: hairOn('mop', x, y, r) + f.ink + [0, 45, 90, 135, 180, 225, 270, 315].map(ray).join('') + inked('M89.6 68.6V73.2', 2.4), pink: f.pink, white: E(78.5, 55, 10.1, 3.2) + inked('M82.2 65V73', 2.8) + E(18, 51, 3.6, 2),
        line: f.line + E(78.5, 55, 10.1, 3.2) + 'M78.4 46q-3.6-4.6 0-9q3.6-4.4 0-9M87.4 46q-3.6-4.6 0-9q3.6-4.4 0-9M3 91.6H97' });
  }
  {
    /* akaru-pyhare: arambosa's table by night: a fork, a chicken leg on a plate, the moon and a star at the window */
    const x = 57, y = 37.6, r = 15.6, f = kidFace(x, y, r, { dx: -0.4, m: 3.4 });
    const shirt = 'M57 52C50.6 52 46.4 54.2 43.8 58.4C40 65 34 70.6 24.6 72.2L26.4 81C34 79.8 40 77.4 43.6 75H70.8C74 79.6 78 82.2 82 82C87.6 81.6 90.6 77 90.4 70.6L82 69.6C81.8 71.6 81.4 72.6 80 72.4C76.6 71.6 73.4 64 70.2 58.4C67.6 54.2 63.4 52 57 52Z';
    const moon = W(PATH.move(T('M76 8.4C64.4 9 55.6 17.2 55.6 27C55.6 34.8 60.4 40.2 66.6 42C77 44.8 86.4 38.8 88.8 29.4C83.8 33 77.2 32 73.6 26.8C69.8 21.4 70.8 13 76 8.4Z'), { s: 0.66, tx: -28.6, ty: 13.4 }));
    const fork = 'M79 31H92.6V39.4C92.6 43.4 90.6 45.6 88.2 46.4V63H83.4V46.4C81 45.6 79 43.4 79 39.4Z';
    const leg = 'M26.4 85.6C25.4 79 31.6 76.2 39 76.8C47 77.6 50 81.4 56 83C58.4 83.8 58 87.8 55.6 88C48 88.6 44.6 91.4 37 91.2C30.4 91 27 89.6 26.4 85.6Z', bone = 'M56.6 83.2L62.4 83.6C63.2 80.6 67.8 81.2 67 84.6C68.8 87.2 64.4 90 62.2 87.6L56.2 87.8Z';
    pic('akaru-pyhare', [['#B9AEEE', room], [NIGHT, 'M3 46V23C3 10 11 3 24 3H34.6V46Z'], [WOOD, table + RR(2.6, 45, 36.2, 5.8, 2.2)], [GOLD, shirt + moon], ['#D2602C', leg], [SKIN, C(x, y, r) + C(86, 66.6, 6.2) + C(20.6, 77, 5.6)]],
      { ink: hairOn('mop', x, y, r) + f.ink, pink: f.pink, white: E(47, 84, 26.6, 9.4) + leg + fork + STAR(13, 13.6, 5, 0.5), line: f.line + E(47, 84, 26.6, 9.4) + leg + fork + bone + 'M83.5 31V38M88.1 31V38' });
  }
  {
    /* aha-mbo'ehaópe: alone, bag on its back, on the path to the school and its flag: with Mborevi'i it is jaha */
    const x = 27, y = 27.8, r = 14, f = kidFace(x, y, r, { dx: 2.8, m: 2.8 });
    const shirt = weld('M17.2 69C16.6 58 17 49 20.6 41.6H33.4C37 49 37.6 58 37 69Z', stroke('M32.6 50.4L43 60', 8));
    const shorts = 'M17.2 67.6H37L43.4 74.6L35.4 81.4L27.2 74.6L19.2 81.6L10.8 75.6Z';
    const legs = 'M13.8 77.4L19.8 81.6L17.2 88.4H10.2Z' + 'M42 76L36 81L39.8 88.4H48.2Z';
    const path = 'M12.6 94.8C17 90.6 22 89.8 29 89.4C37 89 44 87.4 48.6 84C56 79 56.6 70 56.2 64C56 61 56 58.4 56 55.4H64C64.4 60 69 64 70 71.4C72 83.4 64 91.6 52 97H21C17.8 97 15 96.2 12.6 94.8Z';
    const pole = 64.6, flag = (a, b) => `M${pole} ${a}H87.8V${b}H${pole}Z`;
    pic("aha-mbo'ehaópe", [[DAY, RR(3, 3, 94, 94, 18)], ['#8FD07A', 'M3 56C22 53 60 53 97 55V79A18 18 0 0 1 79 97H21A18 18 0 0 1 3 79Z'], [BLUE, flag(15.4, 23.6) + shorts], [GOLD, shirt],
      [SCHOOL.RED, 'M48 40.6L54 29H87.4L93.4 40.6Z' + flag(7.4, 15.4) + 'M17.8 45C16.6 52 16.8 60 17.2 67.6H11.8C8.2 67.6 5.8 65 5.8 61.4V51.4C5.8 47.6 8.2 45 11.8 45Z'], [SKIN, path + legs + C(x, y, r) + C(45.4, 62.2, 4.8)]],
    { ink: hairOn('mop', x, y, r) + f.ink + inked(`M${pole} 7.4V28.4`, 3.4) + RR(56, 45.2, 8, 11, 1) + RR(67, 45.2, 7.6, 6.4, 1) + RR(78, 45.2, 8, 11, 1) + E(15.8, 90, 6.4, 3.2) + E(46, 90.2, 6.8, 3.4), pink: f.pink,
      white: `M51 40.6H90.4V55.4H51ZM${pole + 1.6} 12.8H86.4V18.2H${pole + 1.6}Z`, line: f.line + 'M51 40.6V55.4H90.4V40.6' });
  }
  {
    /* añembosarái: it kicks the ball to a friend and both laugh, under the orange sky of an afternoon after school */
    const ax = 23.6, ay = 30, bx = 76, by = 30, r = 13.4, a = kidFace(ax, ay, r, { dx: 1.8, m: 3 }), b = kidFace(bx, by, r, { dx: -1.8, m: 3, side: 0.76 });
    const shirtA = weld('M14.4 63.4C14 55 16 48 20.4 43.4H28.4C32.4 48 32.8 55 32.4 63.4Z', stroke('M18.4 50L11.4 57', 7.8), stroke('M28.4 49.6L36 52.4', 7.8));
    const shirtB = weld('M67.2 63C66.8 54.6 68.8 47.6 72.2 43H80.2C84.2 47.6 85.6 54.6 85.2 63Z', stroke('M72.4 49.6L64.8 52', 7.8), stroke('M81.2 49.6L88.2 56', 7.8));
    const limbs = bare(11.4, 57, 9.4, 64.6, 6.8) + bare(36, 52.4, 44, 50.4, 6.8) + bare(64.8, 52, 57.4, 48.4, 6.8) + bare(88.2, 56, 90.4, 63.4, 6.8) +
      bare(18.4, 72, 17.4, 89, 7.2) + bare(32, 70, 42.6, 73, 7.2) + bare(72.6, 73, 70.6, 87.6, 7.2) + bare(81.4, 73, 85, 87, 7.2);
    const shorts = 'M14.2 63.4H32.4L38 67.4L35.8 76.6L25 73.6L23.4 78.8L12.8 78Z' + 'M67 63H85.4L88.4 77.4L78.6 79.6L76.2 73.6L76 79.6L66.6 78Z';
    const ball = [56, 73.4, 11], pt = (t, k) => [ball[0] + k * Math.cos((t * Math.PI) / 180), ball[1] + k * Math.sin((t * Math.PI) / 180)], five = [-90, -18, 54, 126, 198];
    const spoke = (t) => `M${pt(t, 4.8).map(n).join(' ')}L${pt(t, 8.8).map(n).join(' ')}`, patch = (t) => P([pt(t - 20, 11), pt(t - 11, 8), pt(t + 11, 8), pt(t + 20, 11), pt(t, 11.6)]);
    pic('añembosarái', [[DUSK, RR(3, 3, 94, 94, 18)], ['#7CC46A', 'M3 63C22 60 60 59.4 97 62V79A18 18 0 0 1 79 97H21A18 18 0 0 1 3 79Z' + shirtB], [GOLD, shirtA], [SKIN, limbs + C(ax, ay, r) + C(bx, by, r)], [BLUE, shorts], ['#8C4A2F', hairOn('long', bx, by, r)]],
      { ink: hairOn('mop', ax, ay, r) + a.ink + b.ink + laugh(ax + 1.6, ay + 5.6, 4.6, 5.4) + laugh(bx - 1.6, by + 5.6, 4.6, 5.4) + P(five.map((t) => pt(t, 5))) + five.map(patch).join('') + E(18, 91.4, 6.2, 3.3) + W(PATH.turn(T(E(43.8, 71.4, 3.4, 6)), 43.8, 71.4, 14)) + E(69, 90.2, 6.2, 3.3) + E(86.4, 89.6, 5.6, 3.2),
        pink: a.pink + b.pink, white: C(...ball), line: C(...ball) + five.map(spoke).join(''), lineW: 2.6 });
  }
  {
    /* ajapo-tembiaporã: it writes, glad, bent over its open notebook: in ajapova'erã it looks away, at a ball */
    const x = 51, y = 27, r = 18.4, a = (9 * Math.PI) / 180, lay = (d) => W(PATH.turn(T(d), x, y, 9)), on = (dx, dy) => [x + dx * Math.cos(a) - dy * Math.sin(a), y + dx * Math.sin(a) + dy * Math.cos(a)];
    const shirt = 'M51 44C43 44 36 46.2 31 51.2L10.6 71.4C7 75.4 8.6 81.4 14.2 81.6C17 81.6 18.6 80.4 20.2 78.6L30 66H72L81.8 78.6C83.4 80.4 85 81.6 87.8 81.6C93.4 81.4 95 75.4 91.4 71.4L71 51.2C66 46.2 59 44 51 44Z';
    const pages = 'M50 68.6C42.6 64.8 35 64.6 27.6 66L22.6 84.6C32.6 83.2 42 83.8 50 87.2C58 83.8 67.4 83.2 77.4 84.6L72.4 66C65 64.6 57.4 64.8 50 68.6Z';
    const pencil = (d) => W(PATH.turn(T(d), 41.6, 80.6, -24));
    pic('ajapo-tembiaporã', [[WOOD, RR(2.6, 64, 94.8, 33.4, 4)], [GOLD, shirt], [BLUE, 'M24 62.6H76L83 88.6H17Z'], ['#FFFFFF', pages], [GOLD, pencil('M37.6 38.6C37.6 36.4 38.8 35.4 41.6 35.4C44.4 35.4 45.6 36.4 45.6 38.6V71L41.6 80.6L37.6 71Z')],
      [SKIN, C(x, y, r) + weld(stroke('M15 77.6L25.6 67.4', 8), C(28, 63.8, 6.4), stroke('M29 66.6L35.6 64.8', 5.6)) + fuse(stroke('M86 77.6L74.4 73.4', 8), C(71.8, 72.6, 6))]],
      { ink: lay(hairOn('mop', x, y + 0.6, r)) + C(...on(-7.8, 6), 2.9) + C(...on(5.4, 6), 2.9) + pencil('M40 76.6H43.2L41.6 80.6Z'), pink: E(...on(-9.4, 11.2), 3, 1.9) + E(...on(9.2, 11.2), 3, 1.9) + pencil(RR(37.8, 35.6, 7.6, 5, 2)),
        white: pencil('M38.4 71.4H44.8L42.6 76.8H40.6Z'), line: lay(`M${x - 4.6} ${y + 12.2}q3.4 3.7 6.8 0`) + 'M50 69V87M57 78.6H64M29.4 79.6H35.4M3 92.4H97' + pencil('M38.4 41.4H44.8M38.4 71H44.8') });
  }
  {
    /* aipytyvõ-sýpe: mum and child carry the wash to the line, a hand each on the basket: a chore done by two */
    const mx = 23, my = 32.4, mr = 14.6, cx = 78.4, cy = 54.6, cr = 14.2, m = kidFace(mx, my, mr, { dx: 2, m: 3.4 }), c = kidFace(cx, cy, cr, { dx: -2, dy: 1.2, m: 3.4 });
    const sy = (d) => W(PATH.move(T(d), { s: mr / 20, tx: mx - 50 * mr / 20, ty: my - 42 * mr / 20 }));
    const back = 'M23 16.2C11.6 16.2 6.6 23.4 6 32.8C5.6 42.8 5.6 48.8 4.8 53.8C4 59.8 6.4 63.6 11.2 63.6H35C39.4 63.6 41.6 59.8 41 53.8C40.4 48.8 40.4 42.8 40 32.8C39.4 23.4 34.4 16.2 23 16.2Z';
    const fringe = sy('M29.4 46C25 29 35 17.6 50 17.6C65 17.6 75 29 70.6 46C67.6 43.6 66.4 40 66 36.4C59 35.4 53.6 32.4 50 28.4C46.4 32.4 41 35.4 34 36.4C33.6 40 32.4 43.6 29.4 46Z');
    const dress = 'M4.6 97.4C4.6 80 6.6 65 12.4 53.8C15 48.8 18.4 47 23 47C29.4 47 33.6 49.4 35.8 54.4C38.2 60 39.6 68 39.6 78V97.4Z';
    const tee = 'M50.8 9.2H56C57.4 13.2 65 13.2 66.4 9.2H71.6L81 16.2L76.2 23.4L72.4 20.6V31.6H50V20.6L46.2 23.4L41.4 16.2Z';
    const kid = 'M63 97.4L64.4 80C65.8 72.4 70.6 68.6 78.4 68.6C86.4 68.6 91.4 72.4 93 80L94.6 97.4Z';
    const sheet = 'M40.6 77C39.4 69.8 45.4 65.8 49.6 69.8C51.8 68.2 54.8 69.8 55 73L55.2 77Z';
    pic('aipytyvõ-sýpe', [[INK, back], [GOLD, kid + C(mx - 15.2, my + 11.2, 3.9) + C(mx + 15.2, my + 11.2, 3.9)], ['#FF8FAB', dress], [BLUE, tee + 'M52 77C51.4 69.6 57.6 65.4 61.4 69.8C65 68.6 67.6 72.6 66.6 77Z'],
      ['#E5C08A', 'M31 77H73.4L69.6 93C69 96 67.4 97.4 64.6 97.4H39.8C37 97.4 35.4 96 34.8 93Z'],
      [SKIN, C(mx, my, mr) + C(cx, cy, cr) + C(34, 77.4, 5.2) + C(71, 77.4, 5.2) + RR(52, 3.8, 4.8, 9.4, 1.8) + RR(65.6, 3.8, 4.8, 9.4, 1.8) + RR(13, 2.6, 4.8, 22, 2) + RR(86, 2.6, 4.8, 44, 2)]],
    { ink: fringe + hairOn('mop', cx, cy, cr) + m.ink + c.ink, pink: m.pink + c.pink, white: sheet, line: m.line + c.line + 'M17.8 7.4Q52 9.6 86 7.4M30.4 63.6Q31.4 67.4 31.4 71M40 86.4H64.4' + sheet, lineW: 2.8 });
  }
}

/* ---------- 3.º grado, unit 4: what a child wants, what it needs, what it has to do ---------- */
{
  const SKIN = '#E0A47A', DARK = '#3B2A4A', GOLD = '#FFD34E', BLUE = '#3FA7F5', WOOD = '#B9773F', WHITE = '#FFFFFF', RED = '#E8463F', PINK = '#FF8FAB', WALL = '#9ED9C4';
  /* the app's ball (pelota) at (x, y), of radius r, in the white, ink and line layers: it takes none of the fills */
  const ballAt = (x, y, r) => {
    const put = (d) => PATH.move(T(d), { s: r / 34, tx: x - (50 * r) / 34, ty: y - (52 * r) / 34 });
    return { white: C(x, y, r), line: C(x, y, r), ink: W(put('M50 37L38 45.8L42.6 60L57.4 60L62 45.8Z')) + ['M50 38V18', 'M61 46L80 40', 'M57 59L68 76', 'M43 59L32 76', 'M39 46L20 40'].map((d) => W(PATH.band(put(d), 0.13 * r, 0.05))).join('') };
  };
  /* a hand that points to deg: its fist at (x, y), of size k, on a wrist l long; and the lines of its folded fingers */
  const pointing = (x, y, k, deg, l) => {
    const a = (deg * Math.PI) / 180, at = (u, v) => n(x + k * (u * Math.cos(a) - v * Math.sin(a))) + ' ' + n(y + k * (u * Math.sin(a) + v * Math.cos(a)));
    return { skin: fuse(stroke(`M${at(-2, -2.4)}L${at(4, -2.4)}`, 11 * k), stroke(`M${at(-2, 2.6)}L${at(2.6, 2.6)}`, 10 * k), stroke(`M${at(0, -4.4)}L${at(18, -4.4)}`, 6.2 * k), stroke(`M${at(-2, 0)}L${at(-l, 0)}`, 9.6 * k)),
      ink: inked(`M${at(1.4, 1)}L${at(6.6, 1)}`, 1.8) + inked(`M${at(0.6, 4.6)}L${at(5.2, 4.6)}`, 1.8) };
  };
  {
    /* chevare'a: «I am hungry»: hands on its tummy, it licks its lips and thinks of chipa (a sad mouth was an ache) */
    const x = 26.4, y = 30, r = 16.6, f = kidFace(x, y, r, { dx: 3, dy: -0.4 });
    const shirt = weld('M16.4 47.6H36.4C43.4 51.6 46.8 63.6 47.4 75.6C47.8 83.6 47.2 87.6 46.4 90.6H6.4C5.6 87.6 5 83.6 5.4 75.6C6 63.6 9.4 51.6 16.4 47.6Z', stroke('M13.4 55.6L7.2 71.6', 10.4), stroke('M39.4 55.6L47.2 72.6', 10.4));
    /* a hand laid flat, its palm at (px, py), four fingers together that point to deg, and the lines between them */
    const flat = (px, py, deg, arm) => {
      const a = (deg * Math.PI) / 180, at = (d, o) => n(px + d * Math.cos(a) - o * Math.sin(a)) + ' ' + n(py + d * Math.sin(a) + o * Math.cos(a));
      return { skin: fuse(stroke(arm, 8), ...[[-4.8, 10.6], [-1.6, 13], [1.6, 12.6], [4.8, 10]].map(([o, l]) => stroke(`M${at(0, o * 0.8)}L${at(l, o)}`, 4.6))), ink: [-3.2, 0, 3.2].map((o) => inked(`M${at(7.4, o)}L${at(11.4, o)}`, 1.7)).join('') };
    };
    const one = flat(18.8, 67, 5, 'M7.8 72.6L17.8 67.4'), two = flat(35.2, 81.2, 174, 'M46.8 74L35.8 80.6'), tongue = 'M27 38.6C25.9 45.6 34.7 45.4 33.4 35.8Q30.8 38.4 27 38.6Z';
    /* a cloud (a round bubble looked like a pan) and a bite out of the chipa (a whole ring, so small, was an eye) */
    const cloud = 'M60.6 49.8C50.2 50 46.6 38.4 53.4 32C48.6 21.8 56 12.4 64.8 14.4C68.8 2 84.4 .8 89.4 11.2C97 12 100.2 21 95.8 28.6C100.4 37.6 96 49.8 86.6 49.8Z' + C(58.6, 58.6, 4) + C(50.8, 53.4, 2.5);
    const chipa = 'M90.1 24.6A16.9 14.7 -24 1 1 74.2 15.9A6.6 6.6 0 0 0 84 20.7A5.6 5.6 0 0 0 90.1 24.6ZM68.4 33.4A6.6 5.1 -24 1 0 80.4 28.2A6.6 5.1 -24 1 0 68.4 33.4Z';
    pic("chevare'a", [['#E0D6FF', cloud], [BLUE, 'M6.4 87.6H46.4V97.4H29.4L26.4 92.4L23.4 97.4H6.4Z'], [GOLD, shirt], [SKIN, C(x, y, r) + one.skin + two.skin], [DARK, hairOn('mop', x, y, r)], ['#F2C27A', chipa]],
      { ink: f.ink + one.ink + two.ink, pink: f.pink + tongue, white: inked('M61 32.4C61 28.2 63.4 24.4 67 22', 2.8), line: 'M21.2 35.8q6 5.6 12.4 -.4' + tongue, lineW: 2.6 });
  }
  {
    /* aipota-vakapipopo: «I want that ball»: outside a shop, it points with a glad face at the ball in the window */
    const x = 21.4, y = 58.4, r = 16.6, f = kidFace(x, y, r, { dx: 3.6, dy: -1.4 }), b = ballAt(74.6, 45.2, 14.2), hand = pointing(45.6, 71, 0.86, -43, 14);
    const shirt = weld(bust(x, 73.8, 18.8, 97.4), stroke('M30 82L36.4 84.4', 11.6));
    /* the awning, six stripes wide; a white stripe has no outline of its own and stays inside the red one's */
    const scallops = [0, 1, 2, 3, 4, 5].map((i) => `A5.4 5.4 0 0 1 ${n(86.7 - i * 10.7)} 16`).join(''), stripe = (i) => `M${n(38 + i * 9.2)} 4H${n(47.2 + i * 9.2)}L${n(43.9 + i * 10.7)} 16A5.4 4 0 0 1 ${n(33.2 + i * 10.7)} 16Z`;
    pic('aipota-vakapipopo', [[WALL, 'M38.6 12H94.8V97.4H38.6Z'], ['#BFE6FF', RR(44.6, 14, 48.6, 46.9, 2)], [RED, 'M38 2.6H93.2L97.4 16' + scallops + 'Z'], [GOLD, shirt], [SKIN, C(x, y, r) + hand.skin], [DARK, hairOn('mop', x, y, r)]],
      { white: b.white + [1, 3, 5].map(stripe).join(''), ink: f.ink + laugh(x + 4, y + 4.6, 6.2, 7.4) + b.ink + hand.ink, pink: f.pink, line: b.line });
  }
  {
    /* ndaipotái: «I don't want it»: the same ball is held out to it; arms folded, face turned away, eyes shut */
    const x = 73, y = 29.6, r = 17, f = kidFace(x, y, r, { dx: 4.2, dy: 0.8 }), lay = (d) => W(PATH.turn(T(d), x, y, 8)), shut = (ex, w) => `M${n(ex - w)} ${y + 1}q${w} ${n(w * 1.05)} ${2 * w} 0`;
    const shirt = weld('M56.6 97.4C55.6 84 56 66 61.6 57C64.6 51.4 68.6 47.4 73 47.4C77.4 47.4 81.4 51.4 84.4 57C90 66 91.4 84 90.4 97.4Z', stroke('M61.6 60L54.6 75', 10.4), stroke('M84.4 60L91.4 75', 10.4));
    const arms = fuse(stroke('M91 80.6L62.6 72', 8.8), stroke('M55 80.6L84 71.4', 8.8), stroke('M61 73.4L57.4 71', 5.4), stroke('M62 69.6L58.6 67.4', 5.4), stroke('M85.4 73L89.2 70.6', 5.4), stroke('M84 69.4L87.6 67', 5.4));
    /* somebody else's arm, from the edge of the card: at 48 px a hand alone looked like a pot under the ball */
    const b = ballAt(25, 58.4, 17), gives = fuse(stroke('M8 89.4L19 86', 10.4), W(PATH.turn(T(E(25, 82, 15, 7)), 25, 82, -8)), stroke('M33 80L41.8 74.6', 5.8), stroke('M32 83.4L42.2 79.6', 5.8), stroke('M12 81.6L6 73', 6));
    pic('ndaipotái', [['#C98B5A', gives], ['#7CC46A', 'M2.6 85L11.6 82.2L15.4 95.2L2.6 97.4Z'], [WHITE, b.white], [GOLD, shirt], [SKIN, C(x, y, r) + arms], [DARK, lay(hairOn('mop', x, y, r, true))]],
      { ink: b.ink, pink: f.pink, line: lay(shut(x - 0.2, 3.6) + shut(x + 10.8, 2.5) + `M${x + 2} ${y + 10}q3.6 -3.4 7.4 0`) + 'M66.6 68.8L77.4 72M68.8 78.4L79.6 81.6M59.4 72.4L62.4 74M87 71.6L84 73.2', lineW: 2.8 });
  }
  {
    /* kuatia-haiha: «I need a pencil and paper»: it says so and holds out an empty hand; both hands up looked scared */
    const x = 20.7, y = 51.4, r = 16.4, f = kidFace(x, y, r, { dx: 3.4, dy: -0.6 }), pen = (d) => W(PATH.turn(T(d), 81.2, 25.4, 27));
    const bub = 'M53 2.6H88C93.8 2.6 97.4 6.2 97.4 12V38C97.4 43.8 93.8 47.4 88 47.4H61.6L44.6 58.4L50.4 47.2C46.4 46.2 43.8 43 43.8 38V12C43.8 6.2 47.2 2.6 53 2.6Z';
    const shirt = weld(bust(x, 67, 17.8, 97.4), stroke('M30 78C37 84.6 44 86 54 83.4', 11)), palm = fuse(...openHand(76, 76.4, 1.52, 72, -1), stroke('M55 83L74 77', 8.6));
    pic('kuatia-haiha', [['#B8F0E0', bub], [WHITE, 'M49.2 10H60.8L67.4 16.6V40H49.2Z'], [GOLD, shirt + pen('M76.5 13H85.9V35H76.5Z')], [SKIN, C(x, y, r) + palm + pen('M76.5 35H85.9L81.2 43.8Z')], [DARK, hairOn('mop', x, y, r)], [PINK, pen('M76.5 13V10.4A2.4 2.4 0 0 1 78.9 8H83.5A2.4 2.4 0 0 1 85.9 10.4V13Z')]],
      { ink: f.ink + E(x + 4.4, y + 7.8, 4.4, 4) + pen('M79 39.4L81.2 43.8L83.4 39.4Z'), pink: f.pink, line: 'M60.8 10.8V16.6H66.6M53.6 26.6H63M53.6 33.2H63', lineW: 2.6 });
  }
  {
    /* ndaikatúi-aha: «I can't go»: it pours outside; its bag on its back, sad, it stays in the room and turns to us */
    const x = 28.8, y = 38, r = 17.6, f = kidFace(x, y, r, { dx: 0.6, dy: 1.2 });
    /* the door's frame and its open leaf are one fill; the cloud is white with its outline drawn, to save another */
    const door = 'M34 97.4V2.6H81.2V8.4L97.4 2.6V97.4Z', cloud = 'M55.4 28.2C49.6 28.2 49 20.8 54.2 19.8C54 14.4 60 13 62.6 16.2C65.2 12.6 71.4 13.4 72.2 18C77.2 17.8 78 28.2 72.4 28.2Z';
    const rain = [[57, 34.4, 8], [65.4, 35, 11], [74.2, 34, 11], [52, 47.6, 6], [76.8, 74, 11], [67.4, 80, 8], [57, 85.4, 4.4]].map(([a, b, l]) => inked(`M${a} ${b}L${n(a - l * 0.32)} ${n(b + l)}`, 3.6)).join('') + E(56, 93.4, 4.6, 1.3) + E(71, 93.4, 4.6, 1.3);
    const shirt = weld('M12.4 97.4C11.2 82 11.4 67 16.4 60.4C19.8 56.4 24.4 55.4 28.8 55.4C33.4 55.4 37.8 56.4 41.2 60.4C46.6 67 46.2 82 45.6 97.4Z', stroke('M40.2 66L48.4 80.4L55 77', 9.8));
    const bag = 'M14.8 60C11.8 66 11.2 80 12 91.4H8.6C5 91.4 2.6 89 2.6 85.4V66C2.6 62.4 5 60 8.6 60Z' + inked('M20.8 59.4C23.8 65 23.4 72 19.2 78.6', 4.4);
    pic('ndaikatúi-aha', [[WOOD, door], ['#7E93C4', 'M39.9 97.4V8.5H79.9V97.4Z'], [GOLD, shirt + C(91.2, 53, 2.6)], [RED, bag], [SKIN, C(x, y, r) + fuse(...openHand(61.6, 69.4, 1.24, 34, -1), stroke('M55.6 77.6L60.6 71', 7.8))], [DARK, hairOn('mop', x, y, r)]],
      { ink: f.ink, pink: f.pink, white: cloud + rain, line: cloud + `M${n(x - 5)} ${n(y + 11.6)}q5.6 -5 11.2 0M79.9 8.5V97` });
  }
  {
    /* ajapova'erã: «I have to do my homework»: its cheeks on its fists, a grown-up's hand points at the page, and the
       ball has to wait */
    const x = 32, y = 26, r = 17, f = kidFace(x, y, r, { dx: 3.6, dy: 2 }), b = ballAt(84.2, 84.2, 12), hand = pointing(78.6, 31.4, 1.16, 124, 13);
    const shirt = weld(bust(x, 43, 24, 80), stroke('M48 57L54 70', 10), stroke('M16 57L10 70', 10));
    const pencil = W(PATH.turn(T('M37 83L33.2 75.2V56.4A3.8 3.8 0 0 1 40.8 56.4V75.2Z'), 37, 83, 76));
    const arms = fuse(stroke('M10.4 66.4L18.4 47', 8.4), C(19.6, 43.4, 6.8)) + fuse(stroke('M53.6 66.4L45.6 47', 8.4), C(44.4, 43.4, 6.8));
    pic("ajapova'erã", [[GOLD, shirt], [WOOD, 'M2.6 67C2.6 64.8 4.4 63 6.6 63H62C64.2 63 66 64.8 66 67V97.4H2.6Z'], [WHITE, 'M34.2 69C26.8 65.3 19.5 65.1 12.1 66.6L5.7 87.2C15.8 85.7 26.8 86.2 34.2 89.9C41.6 86.2 52.6 85.7 62.7 87.2L56.3 66.6C48.9 65.1 41.6 65.3 34.2 69Z'],
      [PINK, pencil + 'M79.4 14.4L93.4 23.8L97.4 17.8V2.6H87.4Z'], [SKIN, C(x, y, r) + arms + hand.skin], [DARK, hairOn('mop', x, y, r)]],
    { ink: f.ink + b.ink + hand.ink, pink: f.pink, white: b.white, line: `M${n(x + 1.4)} ${n(y + 11.4)}q3.4 -2.4 7 -.4M34.2 71.2V88.1M13.4 74.5H25.9M12.1 80.2H25.9` + b.line, lineW: 2.6 });
  }
}

/* ---------- the parts of the rhea's body (3.º grado, unit 5, «Ñandu Guasu»): the whole bird pale, and the part named in
   colour; the bird is the one of the star game (Stars), drawn round its six real stars ---------- */
{
  const R = {
    tail: 'M25.6 45.4C19.4 46.4 13.6 50 10.6 56.4C12.8 56.2 14.4 56.6 15.6 57.6C11.8 59.8 9.4 63.4 9.2 68.2C11.8 66.8 14 66.4 16 66.8C14.6 69.6 14.6 73 16.4 76.6C22.8 74.6 29 69.8 33 63.2Q25.6 56 25.6 45.4Z',
    /* (thicker than in the sky, to be seen small) */
    leg: W(stroke('M45 60C44.6 66 42.4 70.4 39.4 74.4L38.8 82', 6.6)) + W(stroke('M54 59C56.6 63 58.8 66 58.4 70L56 82', 6.6)),
    foot: 'M37 77.6C31.6 78.8 27.6 82 26 87C30.6 88.2 34 87.6 36.8 85.8C38 89 40.4 91 44.2 91.8C45 88.8 44.6 86.4 43.2 84.4C46.4 84.4 49.2 83.4 51.4 81C47.6 78.6 43 77.2 37 77.6ZM55 78.4C50.8 79.6 47.4 82.4 45.8 87.2C49.8 88.4 52.8 88 55.4 86.2C56.6 89.4 59 91.4 62.8 92.2C63.6 89.2 63.2 86.8 61.8 84.8C65 84.8 67.8 83.8 70 81.4C66.2 79 61 77.8 55 78.4Z',
    body: 'M22 55C21.6 45 30 37.4 41.6 36.6C50.4 36 58.6 38.4 64 43.6C67 47.6 66.6 54.6 62 59.4C60.8 62 57.8 63.4 55 62.4C53 65.2 49.2 66.2 46.2 64.4C43.4 67 38.8 67 36.2 64.4C33.2 66 29.4 65.2 27.6 62.4C24 61.4 22.2 58.6 22 55Z',
    neck: 'M53.4 41.6C59.4 41 63 37.2 65 31.6C67.2 25 70.8 18.8 77.4 13.8L84.4 20C78.6 24.2 75.4 29.4 73.2 35.8C70.6 44.2 66 50.4 58.6 53.2Q53.4 48.6 53.4 41.6Z',
    beak: 'M88 12.2C91.6 13 94.6 14.8 96.8 17.6C93.8 19.4 90.4 20.2 86.6 19.8Z',
    head: 'M75.6 15C75.6 9.8 79.4 6.8 83.6 7.2C88.2 7.6 91 11.2 90.4 15.4C89.8 19.6 86 22.2 81.8 21.6C78 21 75.6 18.6 75.6 15Z',
    wing: 'M55.6 44C49.4 39.4 38 39 29.4 44.6C31.4 45.8 31.8 47.4 31 49.4C33.4 49.8 34.6 51.2 34.2 53.6C36.6 53 38.6 54.2 38.8 56.8C45.6 59.4 54.6 56 57.6 50.4C58.4 48 57.6 45.6 55.6 44Z',
  };
  /* drawn a little lower and to the left than in the sky: in the middle of its box */
  const at = (d) => W(PATH.move(T(d), { s: 1, tx: -3, ty: 2 }));
  /* the part that is named is drawn a little larger than it is, k times about (x, y): one sees it, small as the card
     may be */
  const more = (d, k, x, y, deg = 0) => at(W(PATH.move(PATH.turn(T(d), x, y, deg), { s: k, tx: x * (1 - k), ty: y * (1 - k) })));
  const outline = (parts) => {
    const ring = PATH.union(parts.map((k) => T(R[k])), 0.3, 0);
    return at(ring.map((r) => {
      const p = [[r.x, r.y]].concat(r.segs.map((g) => [g.x, g.y])), h = p.length >> 1;
      return 'M' + PATH.simplify(p.slice(0, h + 1), 0.35).concat(PATH.simplify(p.slice(h).concat([p[0]]), 0.35).slice(1, -1)).map((q) => q.map(n).join(' ')).join('L') + 'Z';
    }).join(''));
  };
  const all = outline(['tail', 'leg', 'foot', 'body', 'neck', 'beak', 'head']);
  /* (the part stands out by how dark it is, three to one, and not by its colour alone: on a screen turned grey for the
     night, and to somebody who tells no colours apart, six pale birds with a yellow part were one bird) */
  const PALE = '#F6F3FF', eye = C(82.2, 15, 1.9), NAMED = '#E4620A', wing = at('M56 44.6C50 40 39 39.6 31 44.8M57.4 50.4C54.6 55.6 46 58.4 39.6 56.6');
  const show = (key, parts, det = {}) => pic(key, [[PALE, det.all || all]].concat(parts), { ink: det.eye || eye, white: '', pink: '', line: det.line === undefined ? wing : det.line, lineW: 2 });
  show('iñakã', [['#FFC93A', more(R.beak, 1.36, 87, 19)], [NAMED, more(R.head, 1.36, 87, 19)]], { eye: C(80.4, 15.6, 2.4) });
  show('ijajúra', [[NAMED, more(R.neck, 1.12, 68, 32)]]);
  show('ipepo', [[NAMED, more(R.wing, 1.46, 50, 48, 16)]], { line: at(W(PATH.move(PATH.turn(T('M36 48C41 46.6 46 47.4 50 49.6M41 54C45 52.6 49 52.8 52 54'), 50, 48, 16), { s: 1.46, tx: 50 * -0.46, ty: 48 * -0.46 }))) });
  show('huguái', [[NAMED, more(R.tail, 1.22, 26, 56)]]);
  const legs = W(stroke('M45 60C44.6 66 42.4 70.4 39.4 74.4L38.8 82', 8.6)) + W(stroke('M54 59C56.6 63 58.8 66 58.4 70L56.6 82', 8.6));
  show('hetyma', [[NAMED, at(legs)]]);
  show('ipy', [[NAMED, more(R.foot.split('Z')[0] + 'Z', 1.16, 56, 80) + more(R.foot.split('Z')[1] + 'Z', 1.16, 38, 80)]]);
}

/* ---------- two more question words (3.º grado, unit 5): why (a flower that hangs its head), and how someone feels (a
   face half sad and half glad); each on a coloured card with a small question mark, as unit 2's four ---------- */
{
  const mark = (x, y, s) => ({ line: `M${n(x - 6 * s)} ${n(y - 5 * s)}c0 ${n(-9 * s)} ${n(13 * s)} ${n(-9 * s)} ${n(13 * s)} 0c0 ${n(6 * s)} ${n(-6.6 * s)} ${n(5.4 * s)} ${n(-6.6 * s)} ${n(10.6 * s)}`, ink: C(x + 0.4 * s, y + 12.6 * s, 2.4 * s) });
  const m = mark(76, 25, 0.8), tag = ['#FFFFFF', C(77, 26, 17)], room = (c) => [c, RR(6, 12, 80, 80, 22)];
  /* why: a flower that hangs its head in its pot */
  const petals = [0, 72, 144, 216, 288].map((a) => { const t = ((a + 20) * Math.PI) / 180; return C(24.6 + 7.4 * Math.cos(t), 50 + 7.4 * Math.sin(t), 5.6); }).join('');
  pic("mba'érepa", [room('#FFD9A8'), ['#6FA35A', W(stroke('M50 70C51 52 48 34 37 33C29 32.4 25.6 37 24.6 44', 5)) + W(PATH.move(PATH.turn(T('M0 0C-5 -3 -7 -9 0 -18C7 -9 5 -3 0 0Z'), 0, 0, 140), { s: 0.86, tx: 51, ty: 56 }))], ['#FF8FC0', weld(petals)], ['#FFD34E', C(24.6, 50, 4.6)], ['#C8693A', 'M36 68H64L60.6 88H39.4Z'], tag],
    { line: m.line, ink: m.ink, lineW: 4 });
  pic("mba'éicha", [room('#FFC2D4'), ['#FFD34E', C(44, 54, 25)], ['#8FA6D9', 'M44 29A25 25 0 0 0 44 79Z'], tag],
    { line: m.line + 'M44 29V79M50 62q7 5 11 -2M27 65q5 -6 11 -2', ink: m.ink + C(35, 49, 3) + C(53, 49, 3), lineW: 4 });
}

/* ---------- 3.º grado's legends (unit 5): how someone is, one child with a face for each ---------- */
{
  const SKIN = '#E0A47A', DARK = '#3B2A4A', GOLD = '#FFD34E', TEAR = '#8FD6FF';
  const x = 50, y = 45, r = 25, k = r / 13, e = 4.9 * k, ey = y + 2.2 * k, er = 2.15 * k;
  const back = RR(4, 4, 92, 92, 22), shirt = weld(bust(x, 66, 32, 96));
  const cheeks = (dy = 0) => E(x - e - 2.4 * k, ey + (3.6 + dy) * k, 2.3 * k, 1.5 * k) + E(x + e + 2.4 * k, ey + (3.6 + dy) * k, 2.3 * k, 1.5 * k);
  const eyes = C(x - e, ey, er) + C(x + e, ey, er), glint = C(x - e + 1.4, ey - 1.5, 1.5) + C(x + e + 1.4, ey - 1.5, 1.5);
  const at = (d) => W(PATH.move(T(d), { s: k, tx: x, ty: ey }));
  const two = (d) => at(d) + W(PATH.move(T(d), { sx: -k, sy: k, tx: x, ty: ey }));
  const feel = (key, ground, det, more = [], sh = shirt) => pic(key, [[ground, back], [GOLD, sh], [SKIN, C(x, y, r)], [DARK, hairOn('mop', x, y, r)], ...more], det);
  /* afraid: the hands on the cheeks, the eyes wide open, the mouth a wavy line */
  const arm = (s) => fuse(stroke(`M${x + s * 21} 88L${n(x + s * 23)} 69`, 8.6), C(x + s * 21.4, ey + 9.8, 6.4));
  feel('okyhyje', '#8A6FC9', { ink: C(x - e, ey - 0.4, 2.6) + C(x + e, ey - 0.4, 2.6), pink: '', white: C(x - e, ey - 0.4, 5.8) + C(x + e, ey - 0.4, 5.8), line: two('M-7.1-5.2q1.6-1.8 4-1.8') + `M${x - 7.4} ${n(ey + 13.6)}q2.5-3.6 4.9 0t4.9 0t4.9 0` + 'M10 32l5.4 3M8.6 45h6.2M90 32l-5.4 3M91.4 45h-6.2', lineW: 3.2 },
    [[SKIN, arm(-1) + arm(1)]]);
  /* hungry: a spoon in its hand, it thinks of a bowl of hot food */
  {
    const x = 42, y = 47, r = 24, k = r / 13, e = 4.9 * k, ey = y + 2 * k, er = 2.1 * k;
    pic("ivare'a", [['#F2C36B', RR(4, 4, 92, 92, 22)], ['#E0A47A', C(x, y, r)], ['#3B2A4A', hairOn('mop', x, y, r)], ['#FFFFFF', C(74.6, 24.6, 20) + weld(E(13.6, 57, 5.6, 7.6), stroke('M13.6 62V88', 4.2))],
      ['#FFD34E', weld(bust(x, 70, 30, 96)) + 'M61 24.6C61 17.6 67 15.4 70 17.6C72 13.4 78 13.4 79.6 17.4C84 15.4 88.6 18.6 88.2 24.6Z'], ['#3FA7F5', 'M58.6 24.4H90.6C90.6 32 86.4 36.4 81 38.4V41H68.2V38.4C62.8 36.4 58.6 32 58.6 24.4Z']],
      { ink: C(x - e + 1.4, ey - 1, er) + C(x + e + 1.4, ey - 1, er), pink: E(x - e - 2 * k, ey + 3.8 * k, 2.2 * k, 1.4 * k) + E(x + e + 2 * k, ey + 3.8 * k, 2.2 * k, 1.4 * k), white: C(x - e + 3, ey - 2.6, 1.5) + C(x + e + 3, ey - 2.6, 1.5),
        line: `M${n(x - 6)} ${n(ey + 12.4)}q6-4 12 0`, lineW: 3 });
  }
  /* tired: the lids down, a long yawn, a drop of sweat */
  feel("ikane'õ", '#B9B3E6', { ink: E(x + 0.8, ey + 12.4, 5.6, 7), pink: cheeks(0) + E(x + 0.8, ey + 15.6, 3.5, 2.6), white: '', line: at('M-7.3 0q2.4 2 4.8 0M2.5 0q2.4 2 4.8 0') + two('M-6.9-4.4q2-1.4 4-.6'), lineW: 3.4 },
    [[TEAR, W(PATH.move(T('M0-7C-3-2-4.4 0-4.4 2.6A4.4 4.4 0 0 0 4.4 2.6C4.4 0 3-2 0-7Z'), { s: 1, tx: 82, ty: 34 }))]]);
  /* sad: the brows up in the middle, the mouth down, no tear */
  feel('oñembyasy', '#8FA6D9', { ink: eyes, pink: cheeks(0.6), white: glint, line: two('M-7-2.8L-2.7-4.8') + at('M-3.4 7.2q3.4-3.6 6.8 0'), lineW: 3.4 });
  /* angry: the brows down in the middle, the mouth down, the face red, a puff on each side */
  feel('ipochy', '#EE7F68', { ink: eyes, pink: cheeks(0.2), white: glint, line: two('M-7.6-5.6L-1.8-2.7') + at('M-3.8 8q3.8-3.8 7.6 0') + 'M13 22q5 3.5 1 8t2 8M87 22q-5 3.5-1 8t-2 8', lineW: 3.6 });
  /* glad: the eyes closed by the laugh, the mouth open */
  feel("ovy'a", '#FFC97A', { ink: laugh(x, ey + 6.9, 9.6, 10.4), pink: cheeks(-0.4) + E(x, ey + 14.2, 5, 2.5), white: '', line: two('M-7.2 .8q2.3-3 4.6 0'), lineW: 3.4 });
}

/* ---------- the people of the yerba mate's legend, whole, for its scenes: the old man who walks, and those who open
   their house ---------- */
{
  const SKIN = '#D79A6C', CLOTH = '#6B5A8E', RED = '#C8553D', BEARD = '#F7F4FF', STRAW = '#F2CF7A', WOOD = '#B9773F';
  const FACE = C(50, 27, 11.5), EYES = C(45.2, 26.2, 2) + C(54.8, 26.2, 2);
  const hat = 'M26 17.6C30 13 36 12.4 38 12.2C38.4 5.4 43 2 50 2C57 2 61.6 5.4 62 12.2C64 12.4 70 13 74 17.6C67 21.6 33 21.6 26 17.6Z', band = 'M38.4 13.2Q50 17 61.6 13.2';
  const beard = 'M38.4 26C37 38 40.6 47.6 50 52.6C59.4 47.6 63 38 61.6 26C60.4 30.4 57.6 32.8 54.4 32.6C52.6 32.6 51 31.8 50 30.8C49 31.8 47.4 32.6 45.6 32.6C42.4 32.8 39.6 30.4 38.4 26Z';
  const poncho = 'M50 38C37 39 28.6 47 24.4 65C32 69.6 41 71.4 50 71.4C59 71.4 68 69.6 75.6 65C71.4 47 63 39 50 38Z', stripe = 'M31.4 58.6Q50 66.4 68.6 58.6';
  const legs = 'M39 66H61L62 88.6H52.6L50 75L47.4 88.6H38Z', step = 'M40 66H60L71 86L62.4 89.8L50 75.6L37.6 89.8L29 86Z';
  const feet = (a, b) => E(a, 90.6, 6, 3) + E(b, 90.6, 6, 3), smile = 'M46.8 37q3.2 2.4 6.4 0';
  const drop = (x, y, s) => W(PATH.move(T('M0-7C-3-2-4.4 0-4.4 2.6A4.4 4.4 0 0 0 4.4 2.6C4.4 0 3-2 0-7Z'), { s, tx: x, ty: y }));
  /* he walks with his stick: a long step (which is also how he looks in a picture that does not move), and the feet
     together, as he stands */
  const walks = (key, trousers, shoes, stick, hx, hy) => pic(key, [[WOOD, W(stroke(stick, 5.4))], [CLOTH, trousers], [SKIN, FACE + C(hx, hy, 4.4)], [RED, poncho], [BEARD, beard], [STRAW, hat]],
    { ink: EYES + shoes, white: '', pink: '', line: band + stripe + smile, lineW: 2.6 });
  walks('tujami', step, feet(32.6, 68), 'M78 40L86 93', 80.6, 57);
  walks('tujami~2', legs, feet(41.6, 58.4), 'M82 40L79 93', 80.6, 58);
  /* tired: his head bows over the stick that both hands hold, and he sweats */
  const bow = (d) => W(PATH.move(PATH.turn(T(d), 50, 40, 13), { s: 1, tx: 3, ty: 2.4 }));
  const sweat = drop(30, 32, 1) + drop(84, 34, 0.9);
  pic("tujami-ikane'õ", [[WOOD, W(stroke('M77 48L76 93', 5.4))], [CLOTH, legs], [RED, 'M51 40C38 41 29.6 48.6 25.4 65.6C33 70 41 71.6 50 71.6C59 71.6 67 70 73.6 65.6C71 49 64 41 51 40Z'],
    [SKIN, bow(FACE) + C(76.6, 52, 4.4) + C(77, 59, 4.4)], [BEARD, bow(beard)], [STRAW, bow(hat)]],
    { ink: feet(41.6, 58.4) + bow(E(50, 38, 2.6, 2.2)), white: sweat, pink: '', line: bow(band + 'M42.6 26.4q2.6 2 5.2 0M52.2 26.4q2.6 2 5.2 0') + 'M32.4 59.4Q50 67 68 59.4' + sweat, lineW: 2.6 });
  /* he goes his way, seen from behind: his white hair on his poncho */
  const goes = (key, trousers, shoes, stick) => pic(key, [[WOOD, W(stroke(stick, 5.4))], [CLOTH, trousers], [SKIN, C(78.6, 57, 4.4)], [RED, poncho], [BEARD, 'M38.4 16L37 33C36.6 38 39.6 41.6 42.4 38.6C44 42.6 48.4 42.6 50 39.4C51.6 42.6 56 42.6 57.6 38.6C60.4 41.6 63.4 38 63 33L61.6 16Z'], [STRAW, hat]],
    { ink: shoes, white: '', pink: '', line: band + stripe, lineW: 2.6 });
  goes('tujami-oho', 'M40 66H60L66 84L57 88.6L50 75.6L43 88.6L34 84Z', feet(38, 62), 'M77 40L83 93');
  goes('tujami-oho~2', legs, feet(41.6, 58.4), 'M80 40L77 93');
  const aside = (d) => W(PATH.move(T(d), { s: 1, tx: -10, ty: 0 }));
  /* he claps his hands at a gate, as one calls at a house here: both hands come together beside him, and part. Nobody
     opens: the corners of his mouth are down, his brows drawn up */
  const claps = (key, gap, sound) => pic(key, [[CLOTH, aside(legs)], [RED, weld(T(aside(poncho)), stroke('M57 47L68.6 61', 11))], [SKIN, aside(C(50, 27, 11.5)) + fuse(stroke(`M46 63L${n(68 - gap)} 54.6`, 6.4), stroke(`M${n(68 - gap)} 54.6L${n(74.4 - 2 * gap)} 36`, 8.8))],
    [BEARD, aside(beard)], [SKIN, fuse(stroke(`M69 64L${n(84 + 0.6 * gap)} 57`, 6.6), stroke(`M${n(84 + 0.6 * gap)} 57L${n(83.4 + 1.5 * gap)} 37`, 8.8), stroke(`M${n(85 + gap)} 51L${n(79 + gap)} 45.6`, 4.6))], [STRAW, aside(hat)]],
    { ink: aside(C(45.2, 26.2, 2) + C(54.8, 26.2, 2) + E(41.6, 90.6, 6, 3) + E(58.4, 90.6, 6, 3)), white: '', pink: '', line: aside(band + 'M46.6 38.6q3.4-3 6.8 0M41.2 24.2L46.6 22.2M58.8 24.2L53.4 22.2') + sound, lineW: 2.6 });
  claps('tujami-ojepopete', 0, 'M79 27V18.6M69.6 28.6L65 21.6M88.4 28.6L93 21.6');
  claps('tujami-ojepopete~2', 5, '');
  /* his hat, off his head, on a peg in the wall */
  const hung = (d) => W(PATH.turn(T(d), 50, 8, -14));
  pic('tujami-akãnguaha', [[WOOD, C(50, 1.6, 4)], [STRAW, hung(hat)]], { line: hung(band), lineW: 2.6 });
  /* he holds his hand out over his gift */
  pic("tujami-ome'ẽ", [[CLOTH, legs], [SKIN, FACE + fuse(stroke('M70 53L84 56', 6.6), stroke('M83 55.6L92 57.4', 7.4), stroke('M85 55L88.4 50.4', 4.4)) + C(27.6, 64.6, 4.4)], [RED, weld(T(poncho), stroke('M60 48L71 53.4', 11))], [BEARD, beard], [STRAW, hat]],
    { ink: EYES + feet(41.6, 58.4), white: '', pink: '', line: band + 'M46.6 36.4q3.4 3 6.8 0M31.4 58.6Q48 66 64 61', lineW: 2.6 });
  /* seated on a chair of wood and leather, with a bowl of hot food */
  const low = (d) => W(PATH.move(T(d), { s: 1, tx: 0, ty: 2 }));
  const chair = RR(23, 33, 6.4, 59, 2.6) + RR(70.6, 33, 6.4, 59, 2.6) + RR(26, 38, 48, 9, 2) + RR(26, 68, 48, 7, 2);
  const lap = 'M34 62H66C70 62 71 66 70 70L68.6 88H58L57 73H43L42 88H31.4L30 70C29 66 30 62 34 62Z', cape = low('M50 38C38 39 31 46 29 62C35 66 42 67.4 50 67.4C58 67.4 65 66 71 62C69 46 62 39 50 38Z');
  const crown = 'M38.4 24.6C36.8 17 42 13.6 50 13.6C58 13.6 63.2 17 61.6 24.6C60 21.6 57 19.8 50 19.8C43 19.8 40 21.6 38.4 24.6Z';
  const spoon = 'M66.4 50.4L55.4 38.6';
  pic('tujami-okaru', [[WOOD, chair], [CLOTH, lap], [RED, weld(T(cape), stroke('M62 50L70.6 60', 9))], [SKIN, low(FACE) + C(34.6, 64, 4.4) + fuse(stroke('M70.6 60L67 52.4', 6.6), C(66.4, 51.4, 4.2))],
    [BEARD, low(beard + crown)], ['#FF8FAB', 'M36 60.6H64C64 68.4 59 73 50 73C41 73 36 68.4 36 60.6Z']],
    { ink: EYES.replace(/26\.2/g, '28.2') + feet(37.4, 62.6), white: E(50, 60, 11.6, 3.4), pink: '', line: 'M38.4 60.4Q41 56.6 44.6 57.6Q48 54.4 51.6 57.2Q56 55 58 58Q61 57.8 61.6 60.4' + spoon + 'M53 36.8q2.2-1.2 3.4.8', lineW: 2.6 });
}
{
  /* the man of the house: a white shirt and a red sash */
  const SKIN = '#D79A6C', body = 'M50 37.6C41 37.6 35.6 41 34.6 47L36.4 66H63.6L65.4 47C64.4 41 59 37.6 50 37.6Z', beside = 'M64.4 45C69 47.6 71.4 51 72.4 54.6', down = 'M71.4 54L73 63.4';
  const man = (key, sleeve, fore, det = {}) => pic(key, [
    ['#8A6A48', 'M37 64H63L63.6 88.6H53L50 74L47 88.6H36.4Z'], [SKIN, C(50, 26, 12) + fore], ['#FFFFFF', weld(stroke(sleeve + (det.other || beside), 8.4), T(body))], ['#E8463F', 'M35.6 60.4H64.4L64.8 67H35.2Z'],
    ['#3B2A4A', 'M37.6 27C35.6 18 39 12.4 44.4 11.4C48 9.6 54 9.8 56.6 11.4C62 12.6 64.4 18 62.4 27C61 24 60.6 21 59.4 18.4C54 16.6 46 16.6 40.6 18.4C39.4 21 39 24 37.6 27Z'], ...(det.more || [])],
    { ink: C(45.2, 26, 1.9) + C(54.8, 26, 1.9) + E(41.6, 90.6, 6, 3) + E(58.4, 90.6, 6, 3) + 'M50 30.4C47.6 28.4 43.8 29 42.4 32.6C45 34.6 48.4 34.2 50 32.8C51.6 34.2 55 34.6 57.6 32.6C56.2 29 52.4 28.4 50 30.4Z',
      pink: E(41, 29.4, 2.1, 1.4) + E(59, 29.4, 2.1, 1.4), white: '', line: (det.mouth || 'M47 35.4q3 2 6 0') + 'M50 42v13' + (det.line || ''), lineW: 2.4 });
  man('karai', 'M35.6 45C31 47.6 28.6 51 27.6 54.6', W(stroke('M28.6 54L27 63.4' + down, 7)));
  /* «come in»: his arm shows the way, the palm up */
  man('karai-eike', 'M35.6 45C31 46.4 27 49 23.4 52.4', fuse(stroke('M23.6 52L14 56.6', 6.6), stroke('M15 56.2L5.4 58.6', 6.4), stroke('M13.4 55.4L11 50.8', 4.2)) + W(stroke(down, 7)), { mouth: 'M46.4 35q3.6 4.4 7.2 0' });
  /* with a mate in his hand, its straw at his lips (his skin over his shirt here: the hand is round the mate) */
  const MAN = PICS.karai, ink = MAN.ink;
  pic("karai-ka'ay", [[MAN.f[0].fill, MAN.f[0].d], ['#FFFFFF', weld(stroke('M35.6 45C30.6 48.6 29 54 31.4 58' + beside, 8.4), T(body))], [MAN.f[3].fill, MAN.f[3].d], ['#9C6A45', 'M37.8 42.4H49C51.6 48.4 50 56.4 43.4 56.4C36.8 56.4 35.2 48.4 37.8 42.4Z'],
    [SKIN, C(50, 26, 12) + W(stroke('M72.2 56.4L73 63.4', 7)) + fuse(stroke('M31.6 58.4L36.4 54.6', 6.4), stroke('M36.4 54.4L42.4 52.6', 6))], [MAN.f[4].fill, MAN.f[4].d]],
  { ink, white: '', pink: MAN.pink, line: 'M44.4 42L48.8 35.4M54.6 42v13', lineW: 2.4 });
  /* his daughter: a long plait, a white blouse, a red skirt; and glad: one hand up, the other shows what has come up */
  const girl = (key, sleeve, fore, more, line, look = 0) => pic(key, [
    ['#2A1B3D', 'M50 12C38 12 35 21 36 30C36.6 36 40 38 44 38H60C64.6 37 65 31 64.4 26C64 16 60 12 50 12Z'], ['#C98B5A', C(50, 26, 12) + fore + RR(43.4, 80, 5.4, 11, 2.4) + RR(51.4, 80, 5.4, 11, 2.4)],
    ['#FFFFFF', weld(stroke(sleeve, 8), T('M50 38C42 38 37.4 41 36.4 47L38 62H62L63.6 47C62.6 41 58 38 50 38Z'))], ['#E8463F', 'M38.4 57H61.6C64 66 67 76 69.4 84C57 88 43 88 30.6 84C33 76 36 66 38.4 57Z'],
    ['#2A1B3D', 'M37.4 27C34.4 17 40 10.6 50 10.6C60 10.6 65.6 17 62.6 27C61 24.6 60 22.4 59.4 20C55.6 19.6 52.4 18.4 50 16C47.6 18.4 44.4 19.6 40.6 20C40 22.4 39 24.6 37.4 27ZM61 30C66 33 67.4 39 65.6 45C64.6 50 65.6 54 63.4 60C60.6 60 59.4 56 60 51C60.6 45 61.6 40 58.6 36Z'], ['#FFD34E', C(62.6, 60.6, 3)]],
    { ink: C(45.4 + look, 27, 1.9) + C(54.6 + look, 27, 1.9) + more + E(45.6, 91, 4.6, 2.6) + E(54.6, 91, 4.6, 2.6), pink: E(41.6 + look * 0.4, 31, 2.1, 1.4) + E(58.4 + look, 31, 2.1, 1.4), white: '', line, lineW: 2.4 });
  girl('itajýra', 'M37 45.4C33 47.6 31 50.4 30 53.6M63 45.4C67 47.6 69 50.4 70 53.6', W(stroke('M31 53L29.6 61.6M69 53L70.4 61.6', 6.4)), '', 'M46.8 31.8q3.2 2.8 6.4 0');
  girl("itajýra-ovy'a", 'M37 46C32 47.4 28 50 24.6 53.4M63 46C68 45 72 42 74.4 37.6', W(stroke('M74 38L77.4 28.6', 6.4)) + fuse(stroke('M25 53L17.4 59.4', 6.4), stroke('M17.8 59L9.8 65.4', 4.6), stroke('M18.4 58L15.4 54.6', 4)), 'M44.6 30.8H52.6C52.6 34.6 50.8 36 48.6 36C46.4 36 44.6 34.6 44.6 30.8Z', 'M41 21.6q2.6-1.8 5-.4M50.8 21.2q2.6-1.4 5 .4', -1.6);
  /* she gives a glass of water, held out in both hands' reach */
  girl("itajýra-ome'ẽ", 'M37 46C32 48 28.4 50.4 25 52M63 45.4C67 47.6 69 50.4 70 53.6', fuse(stroke('M25.4 52L16.4 53.4', 6.4), C(14.6, 53, 4.4)) + W(stroke('M69 53L70.4 61.6', 6.4)), '', 'M46.8 31.8q3.2 2.8 6.4 0', -1.6);
  PICS["itajýra-ome'ẽ"].f[5] = { fill: '#8FD3FF', d: 'M4.6 32H21L18.8 50.6C18.6 52 17.8 52.6 16.6 52.6H9C7.8 52.6 7 52 6.8 50.6Z' + C(62.6, 60.6, 3) };
}
{
  /* the gate of their yard */
  pic('tranquera', [['#B9773F', RR(14, 38, 9, 55, 3) + RR(77, 38, 9, 55, 3)], ['#D9A066', RR(22, 46, 56, 8, 3) + RR(22, 61, 56, 8, 3) + RR(22, 76, 56, 8, 3)], ['#B9773F', 'M27 83L70 45.6L74 50.2L31 87.6Z']], { ink: '', white: '', pink: '', line: '' });
  /* the plant of the legend, in the grass before the door: as it comes up in the morning, and grown */
  const LEAF = 'M0 0C-5.6 -2.6 -8 -8 -7 -14C-6 -19.4 -3 -23.4 0 -26C3 -23.4 6 -19.4 7 -14C8 -8 5.6 -2.6 0 0Z';
  const GRASS = P([[19, 93], [20, 83], [26.6, 89], [29.4, 78.6], [35.4, 87.4], [40.6, 80], [45.4, 88.4], [54.6, 88.4], [59.4, 80], [64.6, 87.4], [70.6, 78.6], [73.4, 89], [80, 83], [81, 93]]);
  const put = (d, x, y, s, deg) => W(PATH.move(PATH.turn(T(d), 0, 0, deg), { s, tx: x, ty: y })), leaves = (l) => l.map((q) => put(LEAF, ...q)).join(''), ribs = (l) => l.map((q) => put('M0 -3L0 -18', ...q)).join('');
  const young = [[50, 63, 1.36, -48], [50, 63, 1.36, 48]];
  pic("ka'a-heñói", [['#4FA85A', W(stroke('M50 88V62', 5))], ['#A6DE7E', leaves(young)], ['#5DB360', GRASS]], { ink: '', white: '', pink: '', line: ribs(young), lineW: 2.8 });
  const low = [[50, 72, 1.02, -78], [50, 72, 1.02, 78], [50, 57, 1.06, -66], [50, 57, 1.06, 66]], high = [[50, 42, 1, -48], [50, 42, 1, 48], [50, 37, 1.04, 0]];
  pic("ka'a", [['#9C6A45', W(stroke('M50 88V38', 5))], ['#4FA85A', leaves(low)], ['#A6DE7E', leaves(high)], ['#5DB360', GRASS]], { ink: '', white: '', pink: '', line: ribs(low.concat(high)), lineW: 2.4 });
  /* a flower of the field, with no face: it is eaten */
  const petals = C(50, 26, 12) + C(70, 40, 12) + C(64, 62, 12) + C(36, 62, 12) + C(30, 40, 12);
  pic('yvoty-ñu', [['#7CC46A', 'M48 70h4v24h-4Z' + 'M52 84C60 74 72 74 76 78C70 86 60 88 52 84Z'], ['#FF8FC0', petals], ['#FFD34E', C(50, 46, 12)]], { line: '', lineW: 3 });
  /* a bundle of firewood, tied with a rope: it was heavy to carry */
  pic("jepe'a", [['#B9773F', RR(18, 50, 66, 14, 6) + RR(12, 63, 72, 14, 6) + RR(16, 76, 68, 15, 6)], ['#EBC48E', C(22, 57, 7) + C(17, 70, 7) + C(21, 83.4, 7.4)], ['#F6E3B4', RR(43, 46.4, 5.6, 47, 2.8) + RR(62, 46.4, 5.6, 47, 2.8) + W(stroke('M53 44C49 36 55 32 58 40C62 32 67 37 61 44', 4))]], { line: C(22, 57, 2.4) + C(17, 70, 2.4) + C(21, 83.4, 2.4) + 'M32 57h7M29 70h9M33 84h6M72 57h7M71 70h9M72 84h8M52 57h6M52 84h6', lineW: 2.2 });
}

/* ---------- the why game: a cat and a jaguar that walk by, whole, from the side ---------- */
{
  /* four legs under a long back: a, b the two pairs' swing (degrees) */
  const beast = (key, c, a, b) => {
    const leg = (x, deg, y = 62) => PATH.turn(T(RR(x - 4, y, 8, 30, 4)), x, y, deg);
    const paws = (near) => weld(leg(near ? 30 : 38, near ? a : b), leg(near ? 64 : 72, near ? b : a));
    pic(key, [
      [c.far, paws(false)],
      [c.coat, W(stroke(c.tail, c.tailW))],
      [c.coat, weld(T('M26 48C34 42 58 42 70 46C78 49 80 60 76 68C70 74 34 74 27 69C20 64 20 53 26 48Z'), leg(30, a), leg(64, b))],
      [c.coat, c.head],
    ], { ink: c.ink, white: c.white || '', pink: c.pink, line: c.line, lineW: 2.2 });
  };
  /* both look where they go, to the right, and are out to hunt: the brow low, the teeth to be seen */
  const cat = {
    coat: '#B4A9D6', far: '#9386BD', tail: 'M25 54C12 52 8 40 12 28C13.6 23 19 22 19.6 27', tailW: 6.4,
    head: 'M60 40C60 32 63 27 67 24L64.6 11L76 19C78 18.6 80 18.6 82 19.2L90 10.4L90.6 23C93 26 94 29 94.4 32C97.4 33.4 98.8 36.4 98 39.6C96.6 45 90 50.6 80 51.4C69 52 60.6 48 60 40Z',
    ink: C(82, 32.4, 2.6) + 'M95 33.6C98 33.6 99.4 35.6 98.6 37.6C96.8 38 95 36.6 95 33.6Z' + 'M97 40.6C93 42 88 42.4 84 42C86 46.6 93.4 46.8 97 40.6Z', white: C(82.9, 31.4, 0.9) + 'M92.4 41.6L91 45L89.4 42Z', pink: 'M68.6 16.6L73.6 20.6L69.8 23.4Z' + E(75, 39, 3, 2),
    line: 'M76.6 26.4L86.4 29.6M80.6 39L70 37.6M80.6 41.6L70.6 44M36 45v7M44 43.6v8M52 43.6v7',
  };
  beast('mbarakaja-oguata', cat, 13, -13);
  beast('mbarakaja-oguata~2', cat, -13, 13);
  const jag = {
    coat: '#F2B23E', far: '#D6942B', tail: 'M25 54C14 56 8 48 8 38C8 32 13 29 16 32.6', tailW: 7,
    head: 'M58 38C57.6 29 62 23.6 68 21.4C65.6 13.6 74 10 77.6 17.4C81 17 84.4 18 87 20.4C90.4 23.4 92 27 92.6 30.6C97 31.6 99.2 34.8 98.6 39.2C97.6 45.4 90.6 51.4 80 52C68 52.6 58.6 48 58 38Z',
    ink: C(82.6, 32, 2.7) + 'M94.4 32.4C98 32 100 34.2 99 36.6C96.8 37.2 94.6 35.8 94.4 32.4Z' + 'M97.4 40.6C93 42.4 87.6 43 83 42.4C85.4 48 94 47.8 97.4 40.6Z' + C(35, 52, 2.6) + C(45, 49.6, 2.6) + C(54, 53, 2.6) + C(40, 60, 2.6) + C(50, 62, 2.6) + C(62, 60, 2.4) + C(30, 61, 2.2) + C(30.6, 74, 2) + C(64, 74, 2) + C(70, 28, 1.8) + C(66, 36, 1.8) + C(76, 23.6, 1.6), white: C(83.5, 31, 0.9) + 'M93.6 42L92.4 46L90 42.6ZM88.4 42.8L87 45.6L85.6 42.8Z', pink: C(71.4, 17.6, 2.2) + E(75, 40, 3.2, 2.1),
    line: 'M77 25.6L87.4 29',
  };
  beast('jaguarete-oguata', jag, 13, -13);
  beast('jaguarete-oguata~2', jag, -13, 13);
}
{
  /* the mouse in a bush: only its ears and its eyes, wide open */
  const BUSH = 'M9 94C-1 90 0 75 11 73C9 62 22 56 30 62C35 53 48 53 53 61C60 53 74 55 77 64C88 61 97 70 91 79C100 83 99 93 91 94Z';
  pic('anguja-okañy', [['#AEB6C6', C(27, 27, 16) + C(73, 27, 16)], ['#FFB3C7', C(27, 27, 9) + C(73, 27, 9)], ['#AEB6C6', 'M50 26C68 26 79 37 79 54C79 72 66 82 50 82C34 82 21 72 21 54C21 37 32 26 50 26Z'], ['#6CBF6A', BUSH]],
    { white: C(39, 48, 7.8) + C(61, 48, 7.8), ink: C(40, 48.6, 3.6) + C(62, 48.6, 3.6), pink: '', line: C(39, 48, 7.8) + C(61, 48, 7.8) + 'M30.6 36.6q4-3 8.4-2.4M69.4 36.6q-4-3-8.4-2.4M22 76q5-4 9 0M44 74q5-4 9 0M66 77q5-4 9 0M32 86q5-4 9 0M56 86q5-4 9 0', lineW: 2.6 });
  /* what is left of a banana: its skin, lying open */
  pic('pakova-pire', [['#E9B52C', 'M47 60C36 56 22 60 10 76C7 82 12 87 18 84C30 76 40 74 49 72Z'], ['#F6C945', 'M53 60C64 56 78 60 90 76C93 82 88 87 82 84C70 76 60 74 51 72Z'], ['#FFD95A', 'M44 60C44 52 46 46 47 36C47.6 32 53 32 53.4 36C54 46 56 52 57 60C60 70 60 80 57 90C54 95 47 95 44 90C41 80 41 70 44 60Z']], { ink: 'M46.6 38C47.4 32 53 32 53.8 38Z', line: 'M50 62V84', lineW: 2.2 });
  /* an ear of maize, bitten: it is held across, and eaten from one end */
  pic('avati-pehẽ', [['#7CC46A', 'M96 60C88 72 72 74 60 68L58 40C72 36 90 42 96 60Z'], ['#FFD34E', 'M66 40C76 42 80 50 79 56C78 64 72 69 64 69.6C48 71 34 70 24 66C28.6 62.6 27.6 59.6 23.6 58C28 55 27 51.6 22 50C24.6 47.6 25.6 45.6 25 43C38 38.6 52 38.4 66 40Z']], { line: 'M34 50H68M34 59H68M42 42V67M52 41V68M62 41V68', lineW: 2.2 });
  /* the great rhea sits in the grass, its legs under it, worn out: its lids down, its beak open, a drop of sweat */
  const sweat = W(PATH.move(T('M0-7C-3-2-4.4 0-4.4 2.6A4.4 4.4 0 0 0 4.4 2.6C4.4 0 3-2 0-7Z'), { s: 1, tx: 95, ty: 13 }));
  pic('ñandu guasu-opytu\'u', [['#B8A68E', 'M12 76C10 60 24 50 42 50C60 50 72 58 74 72C75 84 64 91 44 91C24 91 13 86 12 76Z'], ['#C9B8A0', 'M58 62C66 54 66 44 65 36C64 27 70 20 78 21C86 22 89 29 86 35C83 40 78 40 77 46C76 58 74 70 66 76Z'], ['#FFB547', 'M86 24.6L97 26L87.4 30.6ZM87.4 32L94.6 38.6L84.6 37Z']],
    { ink: '', pink: E(75.6, 34.6, 2.8, 1.8), white: sweat, line: 'M75 28.4q3 2.6 6 0M24 70q12-10 26 0M30 80q10-7 20 0' + sweat, lineW: 2.8 });
}
{
  /* a child who sits on the ground and listens, seen from behind, its legs crossed */
  const HAIR = '#3B2A4A', SKIN = '#E0A47A';
  pic('mitã-ohendu', [['#3FA7F5', weld(E(29, 84, 17, 9), E(71, 84, 17, 9), E(50, 87, 28, 8.4))], [SKIN, C(29.6, 34.6, 4.4) + C(70.4, 34.6, 4.4) + RR(43.6, 46, 12.8, 14, 4)],
    ['#FFD34E', 'M50 53C36 53 31 60 29.6 70L28.6 86C40 90 60 90 71.4 86L70.4 70C69 60 64 53 50 53Z'], [HAIR, 'M50 11C36 11 29 21 29 34C29 46 37 53.6 50 53.6C63 53.6 71 46 71 34C71 21 64 11 50 11Z']],
    { line: 'M47 16q-6 4-7 11M54 15q7 4 8.6 11', lineW: 2.6 });
}
{
  /* the grandmother who tells (jarýi, whole): on a low chair, a mate in her hand; and the fire before her */
  const G = '#E8E4F2', SKIN = '#E0A47A', small = (d) => W(PATH.move(T(d), { s: 0.62, tx: 19, ty: 1.4 }));
  const back = 'M50 24C42 24 38.4 18 38.4 13C38.4 6.6 43.6 2.6 50 2.6C56.4 2.6 61.6 6.6 61.6 13C61.6 18 58 24 50 24ZM50 21C35 21 28 30 27.6 42C27.4 54 28 60 34 62H66C72 60 72.6 54 72.4 42C72 30 65 21 50 21Z';
  const hair = 'M28.6 45C25 28 34 17.6 50 17.6C66 17.6 75 28 71.4 45C68 42 66.6 37 66 33.6C58.6 33.4 53 31 50 27.4C47 31 41.4 33.4 34 33.6C33.4 37 32 42 28.6 45Z';
  const chair = RR(22, 42, 6.4, 50, 2.6) + RR(71.6, 42, 6.4, 50, 2.6) + RR(25, 46, 50, 8, 2);
  const dress = weld(T('M50 39.6C40 39.6 34 44 32.6 53L31 66H69L67.4 53C66 44 60 39.6 50 39.6Z'), T('M32 60H68C75 63 78 74 78.6 87C70 91 30 91 21.4 87C22 74 25 63 32 60Z'), stroke('M64 47C69 50 71 54 69.6 58', 8.4));
  const cup = 'M57 52C57 48.4 69 48.4 69 52C70.6 58 67.6 63 63 63C58.4 63 55.4 58 57 52Z';
  pic('jarýi-oguapy', [['#B9773F', chair], [G, small(back)], ['#B48CFF', dress], [SKIN, small(C(50, 42, 20)) + C(37.6, 66, 4.6) + C(68.6, 60, 4.6)], [G, small(hair)], ['#7A4B2E', cup]],
    { ink: C(44, 28.2, 1.7) + C(56, 28.2, 1.7) + E(41, 91, 6, 2.8) + E(59, 91, 6, 2.8) + laugh(50, 33.8, 3.6, 5), white: '', pink: E(41, 33, 2.1, 1.4) + E(59, 33, 2.1, 1.4), line: C(44, 28.2, 4.4) + C(56, 28.2, 4.4) + 'M48.4 28h3.2M64 50L71.6 37.6M30 82q20 4 40 0', lineW: 2.2 });
  pic('tata', [['#8A5A36', W(stroke('M22 90L74 76', 9)) + W(stroke('M78 90L26 76', 9))], ['#FF7A3D', 'M52 12C54 26 73 36 73 58C73 73 63 82 50 82C37 82 27 73 27 58C27 47 35 42 38 30C43 35 44 40 44.6 45C50 37 53 26 52 12Z'], ['#FFC93A', 'M51 44C53 53 62 57 62 67C62 75.6 57 80 50 80C43 80 38 75.6 38 67C38 59 46 56 51 44Z']], { line: '', lineW: 2.4 });
}
{
  /* the mouse sleeps: curled up on its side, its chin on its paws, its tail round it */
  pic('anguja-oke', [['#F79DB1', W(stroke('M88 78C97 82 97 92 86 93.6C70 95.6 54 95 40 94', 6))], ['#A2A7B8', C(27, 51, 10)], ['#B4B8C6', weld(E(60, 72, 33, 22), 'M46 54C36 48 24 52 16 64C8 73 3.6 80 5 86C7 91.6 16 93 28 93C40 93 52 91 56 84Z')], ['#B4B8C6', C(44, 50, 15.6) + weld(E(27, 91.4, 9, 4.6), E(41, 91.4, 8, 4.4))], ['#FFB3C6', C(43.4, 50.4, 9.2) + C(6.4, 81, 4.4)]],
    { ink: '', pink: E(26, 80.6, 4, 2.6), white: '', line: 'M17.4 71.6q4.6 4 9.2 .6M9 87.6q3.6 1.6 7 0M58 60q17-3 24 10', lineW: 2.8 });
}
{
  /* the monkey sits down, worn out: its hands on its knees, its eyes nearly shut, its mouth open, a drop of sweat */
  const x = 48, y = 34, H = '#8C5A3C', SKIN = '#F2D2AE';
  const tail = W(stroke('M66 84C82 88 94 80 92 68C90.4 60 80 60 80.6 67C81 71.4 85.6 71 86 67.6', 6.6));
  const legs = weld(stroke('M40 80C31 76 26 76 23.6 80L25 88', 9.6), stroke('M58 80C67 76 72 76 74.4 80L73 88', 9.6), E(22.6, 90.4, 9, 4), E(75.4, 90.4, 9, 4));
  pic("ka'i-oguapy", [['#7A4E34', tail + legs], [H, E(49, 70, 17.6, 21)], [SKIN, E(49, 73, 9.6, 13)], [H, C(x - 19, y + 1, 6.6) + C(x + 19, y + 1, 6.6) + C(x, y, 19)],
    [SKIN, `M${x - 13.4} ${y + 2}C${x - 13.4} ${y - 7} ${x - 5} ${y - 9} ${x} ${y - 4.6}C${x + 5} ${y - 9} ${x + 13.4} ${y - 7} ${x + 13.4} ${y + 2}C${x + 13.4} ${y + 11} ${x + 8} ${y + 16} ${x} ${y + 16}C${x - 8} ${y + 16} ${x - 13.4} ${y + 11} ${x - 13.4} ${y + 2}Z`],
    [H, W(stroke('M35 60C28 65 25.6 70 26.4 75', 7.8)) + W(stroke('M63 60C70 65 72.4 70 71.6 75', 7.8))]],
  { ink: C(x - 1.8, y + 5.4, 0.9) + C(x + 1.8, y + 5.4, 0.9) + E(x, y + 11, 3, 3.4), white: 'M76 13C72 19 70.4 21.6 70.4 24.4A5.6 5.6 0 0 0 81.6 24.4C81.6 21.6 80 19 76 13Z', pink: C(x - 19, y + 1, 3) + C(x + 19, y + 1, 3) + E(x - 9, y + 7.6, 2.2, 1.4) + E(x + 9, y + 7.6, 2.2, 1.4),
    line: `M${x - 9.4} ${y + 1.4}q3.4 2.6 6.8 0M${x + 2.6} ${y + 1.4}q3.4 2.6 6.8 0M76 13C72 19 70.4 21.6 70.4 24.4A5.6 5.6 0 0 0 81.6 24.4C81.6 21.6 80 19 76 13Z`, lineW: 2.6 });
}
{
  /* the great rhea eats: its long neck bent down to what grows in the grass */
  const body = 'M8 50C8 36 22 30 38 32C48 34 54 40 56 48C56 58 46 64 30 64C16 64 8 58 8 50Z';
  const neck = 'M46 38C54 30 66 28 74 34C81 39.6 83 48 83.6 57C90 59 93 65 90.6 71C88.4 77 80 78.6 75.6 74C71.6 69.6 72.6 62 72.6 56C72.4 49 71 44 66.6 42.6C62 41.4 58.6 46 54 53Z';
  pic("ñandu guasu-ho'u", [['#B8A68E', body], ['#C9B8A0', neck], ['#FFB547', 'M90.4 71C93 76 95.6 81 96.6 86.4C90.6 85.6 81.6 82.6 77 75.6Z']],
    { ink: C(83.6, 65.6, 2.4), white: C(84.4, 64.8, 0.9), pink: E(77.6, 68.4, 2.4, 1.6), line: 'M26 64L22 92M40 64L44 92M18 92h8M40 92h8M18 48q10-8 22 0M20 55q9-5 17 0' });
}
{
  /* what is left of a flower: its stalk and its leaf, bitten off at the top; one petal on the ground */
  pic('yvoty-rakã', [['#7CC46A', 'M46 58L50 54.6L52.6 58.6L55 55V93H46ZM54 85C62 75 74 75 78 79C72 87 62 89 54 85ZM47 80C40 70 29 69.6 24 73.4C29 81.6 39 84 47 80Z'], ['#FF8FC0', W(PATH.turn(T('M74 88C78 83 87 84 90 89C87 94.6 78 95 74 88Z'), 82, 89, 8))]], { ink: '', line: '', lineW: 3 });
}
{
  /* memby (a mother's child): hand in hand with her, and it is the child who stands out, in a yellow edge */
  const HAIR = '#3B2A4A', SKIN = '#E0A47A', kid = wholeKid(70, 95.6, 62);
  const edge = 'M70 31C80.5 31 88.5 39.5 88.5 49.5C88.5 54 87 57.6 85 60C90 64 95 70 95.5 76C95.8 81.5 89.5 84.500 85.5 81.5L82 79V93C82 97.5 79.5 99 76 99H64C60.5 99 58 97.5 58 93V79L54.5 81.5C50.5 84.5 44.2 81.5 44.5 76C45 70 50 64 55 60C53 57.6 51.5 54 51.5 49.5C51.5 39.5 59.5 31 70 31Z';
  const long = 'M27 7C16 7 11 15 11 25C11 33 9.6 38 8.6 42.6C13 46 41 46 45.4 42.6C44.4 38 43 33 43 25C43 15 38 7 27 7Z';
  const dress = weld('M27 41C17.4 41 13 46 12.2 53L8.6 75.6H45.4L41.8 53C41 46 36.6 41 27 41Z', stroke('M38 47.6L43 58', 7.4), stroke('M16 47.6L11.6 58', 7.4));
  pic('memby', [['#FFE14A', edge], [HAIR, long], ['#B48CFF', dress],
    [SKIN, C(27, 25.6, 13.4) + W(stroke('M43 58L53.8 74', 6)) + W(stroke('M11.6 58L10 66', 6)) + W(stroke('M20.4 75V90M33.6 75V90', 6.6)) + kid.f[0].d], ['#E8463F', kid.f[2].d],
    [HAIR, 'M13 28C11 17 17 9.6 27 9.6C37 9.6 43 17 41 28C39 26 37.8 23.4 37.2 21C33 20.8 29.4 19.4 27 16.4C24.6 19.4 21 20.8 16.8 21C16.2 23.4 15 26 13 28Z' + kid.f[3].d]],
    { ink: C(22, 27.4, 2) + C(32, 27.4, 2) + E(19.8, 91.4, 4.8, 2.6) + E(34.2, 91.4, 4.8, 2.6) + kid.ink, pink: E(18.4, 31.8, 2.2, 1.5) + E(35.6, 31.8, 2.2, 1.5) + kid.pink, white: '', line: 'M23.8 32.4q3.2 2.6 6.4 0', lineW: 2.6 });
}
{
  /* ohayhu (loves): a child who holds a heart in both arms */
  const x = 50, y = 28, r = 19, f = kidFace(x, y, r, { dx: 0, dy: 1.4 });
  const heart = 'M50 92C36 80 22 71 22 56C22 46 30 41 38 43C44 44.4 48 48.6 50 53C52 48.6 56 44.4 62 43C70 41 78 46 78 56C78 71 64 80 50 92Z';
  const shut = (e) => `M${n(e - 3.6)} ${y + 3.4}q3.6-3.8 7.2 0`;
  pic('ohayhu', [['#FFD34E', weld(bust(x, 42, 33, 97))], ['#E0A47A', C(x, y, r)], ['#3B2A4A', hairOn('mop', x, y, r)], ['#FF4F6D', heart], ['#FFD34E', W(stroke('M20 62C18 72 20 78 26 80', 9)) + W(stroke('M80 62C82 72 80 78 74 80', 9))], ['#E0A47A', fuse(stroke('M26 80L36 78', 7), C(37.4, 77, 4.6)) + fuse(stroke('M74 80L64 78', 7), C(62.6, 77, 4.6))]],
    { ink: '', pink: f.pink, white: E(32.6, 52, 3, 4), line: f.line + shut(43.2) + shut(56.8), lineW: 3 });
}
{
  /* a star that shines: long rays of light behind it */
  const f = face(50, 53.4, 0.66), pts = [];
  for (let i = 0; i < 20; i++) { const a = ((i * 18 - 90) * Math.PI) / 180, r = i % 2 ? 26 : i % 4 ? 47 : 40; pts.push([50 + r * Math.cos(a), 51.6 + r * Math.sin(a)]); }
  pic('mbyja-omimbi', [['#FFF6C9', P(pts)], ['#FFD34E', STAR(50, 52, 29, 0.52)]], f);
}
{
  /* fast: three lines behind who goes by */
  pic("pya'e", [['#FFFFFF', W(stroke('M14 32H70M4 52H78M22 72H64', 9.4))]], { white: '', ink: '', pink: '', line: '' });
}
{
  /* jasy listens: her eye open, her brow up, her mouth a small round one */
  const d = 'M62 14C40 16 26 34 28 56C30 76 48 90 68 88C56 82 48 68 48 52C48 36 54 22 62 14Z';
  pic('jasy-ohendu', [['#FFE7A3', d]], { ink: C(38.4, 50, 3.7) + E(41.8, 64.4, 2.1, 2.4), white: C(39.7, 48.5, 1.35), pink: E(33.6, 59.6, 3.6, 2.3), line: 'M34.4 41.4q4-2.6 7.6-.6', lineW: 2.6 });
  /* …and is glad: she laughs */
  pic("jasy-ovy'a", [['#FFE7A3', d]], { ink: laugh(42, 60.6, 5, 7.4), white: '', pink: E(33, 58.6, 3.4, 2.2) + E(42, 65, 2.3, 1.3), line: 'M35 50.6q4-5 8 0', lineW: 2.8 });
}
{
  /* a heart, for a scene where somebody is loved */
  pic('korasõ', [['#FF4F6D', 'M50 86C34 70 12 58 12 36C12 22 24 14 35 17C43 19 47.6 25 50 31C52.4 25 57 19 65 17C76 14 88 22 88 36C88 58 66 70 50 86Z']], { white: E(29, 34, 5, 7), lineW: 5 });
}
{
  /* the rhea of the sky, a star on it, for what is told of it: shown with a finger; thirsty, its beak in the water; and
     held, seen from near: the four stars of the Southern Cross against its head, one on each side */
  const NIGHT = '#2C1F6B', BIRD = '#C9BDF7', GOLD = '#FFD34E', tile = RR(3.6, 3.6, 92.8, 92.8, 24);
  const star = (l) => l.map((q) => STAR(q[0], q[1], q[2], 0.5)).join('');
  const sil = (m) => W(PATH.move(T(weld(E(40, 53, 25, 16.4), stroke('M54 50C62 44 60 30 70 22', 9), C(72.6, 20.4, 7.6), 'M76 15.6L91 22L77 26Z', stroke('M33 66L30 88M30 88H22M46 66L49 88M49 88H41', 5.6), 'M20 46L5.6 56L15 58L9 68L26 64Z')), m));
  const m = { s: 0.76, tx: 24, ty: -2 };
  pic('mbyja-ñandu', [[NIGHT, tile], [BIRD, sil(m)], [GOLD, 'M3.6 77A24 20 0 0 0 16 95L30 86.4L17 70Z' + star([[53.6, 38.6, 8.8]])], ['#E0A47A', fuse(stroke('M20 83L26 78', 12), C(27, 77.6, 9.2), stroke('M30 75L38.6 67.6', 7), stroke('M23.6 71L22.6 65.4', 6))]],
    { ink: C(80.5, 12.4, 1.8), pink: '', white: star([[18, 18, 5], [13, 46, 3.4], [84, 74, 4.4], [60, 85, 3.6]]), line: '', lineW: 2.6 });
  const water = 'M3.6 74C14 70 24 77 36 74C48 71 58 77 70 74C80 71.5 88 76 96.4 73V72.4A24 24 0 0 1 72.4 96.4H27.6A24 24 0 0 1 3.6 72.4Z';
  const low = weld(E(36, 43, 22, 14.4), stroke('M50 40C62 36 73 42 75 57', 9), C(75.6, 61, 7.4), 'M71 66L80.6 65L78 80Z', stroke('M29 54L26.6 74M42 54L44 74', 5.6), 'M18 36L5.6 45L14 47.6L9 57L24 53Z');
  pic("hoy'use", [[NIGHT, tile], [BIRD, low], ['#3E8FD6', water]],
    { ink: C(77.4, 58.6, 1.9), pink: '', white: '', line: 'M62 88q5-3 10 0M22 86q5-3 10 0M84 82q3-2 6 0', lineW: 2.8 });
  PICS["hoy'use"].f.push({ fill: GOLD, d: star([[36, 42.6, 8]]) }); PICS["hoy'use"].white = star([[84, 20, 5], [56, 16, 3.6], [22, 17, 4.2]]);
  const held = weld('M9 95C22 88 31 76 36 60L55 64C54 78 49 89 41 96.4H27.6C20 96.4 14 96.4 9 95Z', C(51, 47, 18), 'M64 38L86.6 53L66 60Z');
  pic('ojoko', [[NIGHT, tile], ['#8FD3FF', W(stroke('M47 15L64 78', 3)) + W(stroke('M22 48L83.4 34', 3))], [BIRD, held], ['#D6EEFF', star([[47, 15, 11], [83.4, 34, 11], [64, 78, 11], [22, 48, 11]])]],
    { ink: C(56, 44, 3.4), pink: E(50, 53, 3.6, 2.4), white: C(57.2, 42.8, 1.2) + star([[86, 84, 4], [84, 14, 3.4], [16, 20, 4]]), line: '', lineW: 2.8 });
}
{
  /* Mborevi'i himself, his stripes and the little star at his ear, who tells of the stars */
  const m = { s: 0.47, tx: -7, ty: 28.4 }, his = (d) => W(PATH.move(T(d), m)), BROWN = '#A0704E';
  const leg = (x, y) => RR(x, y, 20, 34, 10);
  const head = 'M120 104C111 90 114 66 134 56C150 48 168 52 176 62C186 65 197 74 198 86C199 94 193 99 187 97C183 95 182 91 178 91C176 100 167 110 153 112C138 114 125 111 120 104Z';
  const body = 'M34 98C34 68 64 56 96 60C122 63 136 78 134 98C132 118 110 126 84 126C56 126 34 120 34 98Z';
  pic("mborevi'i", [['#7F5236', his(leg(62, 108) + leg(122, 108))], [BROWN, weld(T(his(body)), T(his(leg(44, 110))), T(his(leg(104, 110))))], [BROWN, his(E(130, 47, 12, 16))], [BROWN, his(head)],
    ['#FFFFFF', 'M55 3.6H88C93 3.6 96.4 7 96.4 12V26C96.4 31 93 34.4 88 34.4H78L81 43L68 34.4H55C50 34.4 46.6 31 46.6 26V12C46.6 7 50 3.6 55 3.6Z'], ['#FFD34E', STAR(71.6, 19.6, 11, 0.5) + STAR(48.6, 46, 6.6, 0.5)]],
    { ink: his(E(158, 78, 7.4, 8.6) + E(193.5, 90, 2.4, 3)) + his(laugh(164, 99, 6, 8)), white: his(E(160.6, 74, 2.8, 2.8) + W(stroke('M44 86C58 76 76 90 96 82M42 103C56 95 78 107 104 99M50 117C66 111 86 121 100 116', 5.4)) + C(62, 71, 3.4) + C(84, 68, 3.6)), pink: his(E(150, 93, 7.4, 4.8)), line: '', lineW: 2.4 });
}

/* ---------- the games of a night: a sign for each (first group) ---------- */
{
  const YELLOW = '#FFD34E', MINT = '#B8F0E0', BLUE = '#8EC5FF', VIOLET = '#6B4FD8', RED = '#E4572E', LEAF = '#7CC46A', SUNNY = '#FF9A3D';
  const SKIN = '#E0A47A', PAPER = '#FFFFFF';
  const put = (d, m) => W(PATH.move(T(d), m)), tilt = (d, x, y, deg) => W(PATH.turn(T(d), x, y, deg)), flip = (d) => put(d, { sx: -1, sy: 1, tx: 100 });
  /* the app's little star, its tips rounded, and its face: two eyes shut with joy and a smile */
  const puffy = (cx, cy, r, deg = 0) => {
    const pt = (i) => { const a = ((deg - 90 + 36 * i) * Math.PI) / 180, q = i % 2 ? r * 0.55 : r; return [cx + q * Math.cos(a), cy + q * Math.sin(a)]; };
    const to = (a, b, t) => n(a[0] + (b[0] - a[0]) * t) + ' ' + n(a[1] + (b[1] - a[1]) * t);
    return [0, 2, 4, 6, 8].map((j) => {
      const p = pt(j), a = pt((j + 9) % 10), b = pt(j + 1);
      return (j ? 'L' : 'M') + to(a, a, 0) + 'L' + to(p, a, 0.12) + 'Q' + to(p, p, 0) + ' ' + to(p, b, 0.12);
    }).join('') + 'Z';
  };
  const glad = (cx, cy, r) => {
    const k = r / 19, eye = (x) => `M${n(cx + x * k)} ${n(cy - k)}q${n(2.6 * k)} ${n(-3.6 * k)} ${n(5.2 * k)} 0`;
    return eye(-7.7) + eye(2.5) + `M${n(cx - 3 * k)} ${n(cy + 4.4 * k)}q${n(3 * k)} ${n(3.2 * k)} ${n(6 * k)} 0`;
  };
  /* a hand that taps: (x, y) the tip of its finger, k its size, turned by deg about that tip */
  const tap = (x, y, k, deg) => {
    const at = (d) => tilt(put(d, { s: k, tx: x, ty: y }), x, y, deg);
    return {
      hand: fuse(at(inked('M0 6.6V36', 13.6)), at(RR(-6.8, 27, 38, 32, 12)), at(inked('M-2 48L-11 36', 11)), at(RR(-1, 50, 27, 12, 3))),
      folds: at('M8.2 30V40M19.6 30V39'), cuff: at(RR(-4, 57, 33, 13, 4)),
    };
  };
  const apple = (cx, cy, k) => put('M0 -7C5 -12 15 -10 15 1C15 9 8 15 3.6 14.4C1.6 14 -1.6 14 -3.6 14.4C-8 15 -15 9 -15 1C-15 -10 -5 -12 0 -7Z', { s: k, tx: cx, ty: cy });

  {
    /* g:meet: what the board itself shows, a picture on its card and the loudspeaker that says its word: the words are
       new, and here one only looks and listens. (Two big eyes by themselves stared, and did not say at what) */
    const wings = put('M50 46C42 26 18 18 16 34C14 46 30 50 48 50C30 54 18 62 24 74C30 84 46 74 50 56C54 74 70 84 76 74C82 62 70 54 52 50C70 50 86 46 84 34C82 18 58 26 50 46Z', { s: 0.94, tx: -8.6, ty: -5.8 });
    const at = (d) => put(d, { s: 1.42, tx: 60.4, ty: 57.4 });
    pic('g:meet', [[BLUE, RR(3, 4, 71, 80, 13)], ['#FF8FC0', wings], ['#4A3A6A', RR(35.2, 27.6, 6.4, 34, 3.2)], [YELLOW, C(76, 74.6, 21.6)]], {
      ink: at('M4 9V15H8L13 19V5L8 9Z'), line: at('M4 9V15H8L13 19V5L8 9ZM16.6 8.4A5 5 0 0 1 16.6 15.6') + 'M36.8 28C35 23.4 32 20.6 28 19.8M40 28C41.8 23.4 44.8 20.6 48.8 19.8', white: C(23, 30.6, 3.4) + C(53.8, 30.6, 3.4) + C(28.6, 56.6, 2.6) + C(48.2, 56.6, 2.6),
    });
  }

  {
    /* g:pick: an ear, and a finger on one of two picture cards: one hears the word, then taps its picture */
    const ear = (d) => put(d, { s: 0.87, tx: -34.8, ty: 6.4 }), hand = tap(73.8, 67, 0.47, -20);
    pic('g:pick', [
      [SKIN, ear('M47.4 34C47.4 15 58 3.6 73 3.6C88 3.6 96.4 16 96.4 33C96.4 53 87.4 63 82.6 74C77.6 86 72.6 96.4 60 96.4C49 96.4 43.6 88 45.4 79C46.6 73 51.4 70 51.4 63C51.4 55 47.4 48 47.4 34Z')],
      [LEAF, RR(54.8, 5.6, 39.4, 37, 8) + RR(54.8, 46.6, 39.4, 37, 8)], [SUNNY, put('M15 0C9 -10 -3 -11 -9 -2.6L-17 -9V9L-9 2.6C-3 11 9 10 15 0Z', { s: 0.82, tx: 75, ty: 24 })],
      [RED, apple(73, 61.6, 0.78)], [SKIN, hand.hand],
    ], {
      line: ear('M61 35C61 24 66.4 18.4 73 18.4C80 18.4 83.6 25 82.6 34C81.4 43.4 75.6 46.4 73.4 53.6C71.6 60 72.6 65 67.6 70.6M61.6 46.4C66 45.4 69.4 48 68.6 53') + hand.folds + 'M73 55.4V51.8',
      ink: C(81.2, 22.2, 1.8), lineW: 4,
    });
  }

  {
    /* g:read: an open book, lines on one page and on the other the picture they name: read, then tap it */
    const hand = tap(67, 54, 0.58, -20);
    pic('g:read', [
      [SUNNY, 'M3.4 21C3.4 18 5 16.6 8 16.6H92C95 16.6 96.6 18 96.6 21V83C96.6 87 94.6 88.6 90.6 88C77 86 63 87.4 54 93.4C51 95.4 49 95.4 46 93.4C37 87.4 23 86 9.4 88C5.4 88.6 3.4 87 3.4 83Z'],
      [PAPER, 'M50 17C40 9 25 7 10 11V74C26 70 40 72 50 80C60 72 74 70 90 74V11C75 7 60 9 50 17Z'], [RED, apple(70, 35.6, 1)], [YELLOW, hand.cuff], [SKIN, hand.hand],
    ], { ink: inked('M19 27.4Q31 25 40 29.6M19 42.4Q31 40 40 44.6M19 57.4Q31 55 40 59.6', 6), line: 'M50 17V80M70 27.4Q70 22 74 19.6' + hand.folds, lineW: 3.6 });
  }

  {
    /* g:say: a child, its mouth wide open, a microphone in its hand: now it is the child who says the word */
    const x = 43.4, y = 47.6, r = 31.6, at = (d) => put(d, { s: r / 29, tx: x, ty: y }), mic = (d) => tilt(put(d, { s: 1.06, tx: 80.4, ty: 56 }), 80.4, 56, 12);
    pic('g:say', [
      [BLUE, 'M13 95.4C9 95.4 7 93.4 7.8 90C10.4 82 24 77 44 77C67 77 84 82 87.4 90C88.4 93.4 86.4 95.4 82.6 95.4Z'], ['#4B3F66', mic('M-6 6H6L5 26H-5Z')],
      [SKIN, C(x, y, r) + C(77, 81, 9.6)], ['#3B2A4A', hairOn('mop', x, y, r)], ['#7A2E3B', at('M-10.8 7.2C-4.4 10.6 7.6 10.6 14 7.2C16.4 19.8 10.4 24.6 1.6 24.6C-7.2 24.6 -13.2 19.8 -10.8 7.2Z')], ['#C9CDE0', mic(C(0, 0, 12.8))],
    ], {
      pink: at(E(1.6, 20.6, 6.6, 3.2) + E(-20.8, 10.4, 4.6, 3.2)), white: at('M-8.4 8.8C-2.4 11.2 5.6 11.2 11.6 8.8L11.2 13C4.6 14.8 -1.4 14.8 -8 13Z'), ink: at(C(-8.8, -0.2, 3.7) + C(11.8, -0.2, 3.7)),
      line: mic('M-12.6 2.6H12.6M-10.8 -5.4H10.8') + 'M69.4 78.8H76M69.8 84H76', lineW: 2.8,
    });
  }

  {
    /* g:catch: the app's star comes down between two open hands, strokes over it for the fall: catch it */
    const finger = (deg, l, w) => { const a = (deg * Math.PI) / 180; return stroke(`M21.6 71.6L${n(21.6 + l * Math.sin(a))} ${n(71.6 - l * Math.cos(a))}`, w); };
    const hand = fuse(C(21.6, 71.6, 9.4), finger(-37, 21.4, 7), finger(-17, 24.2, 7), finger(3, 23.4, 7), finger(23, 20, 6.8), finger(67, 16.6, 6.8), stroke('M21.6 71.6L20.6 87.4', 13));
    const cuff = tilt(RR(8.3, 81.4, 24.6, 13.4, 4), 20.6, 87.4, 5);
    pic('g:catch', [[YELLOW, puffy(50, 40, 32)], [SKIN, hand + flip(hand)], [RED, cuff + flip(cuff)]], { line: glad(50, 41, 32) + 'M31.6 5V17M68.4 5V17M19.6 14V25M80.4 14V25', lineW: 5 });
  }

  {
    /* g:pairs: two of the game's cards, apart, the same star on both: find the two that go together */
    const both = (one) => tilt(one(26.6, 46.8), 26.6, 46.8, -6) + tilt(one(73.4, 53.2), 73.4, 53.2, -6);
    pic('g:pairs', [[VIOLET, both((x, y) => RR(x - 20.4, y - 37, 40.8, 74, 8))], [YELLOW, both((x, y) => puffy(x, y, 17))]]);
  }

  /* g:yesno: a green button with a tick and a red one with a cross: is it that, yes or no? */
  pic('g:yesno', [['#4E9A55', C(28.6, 33.4, 24.6)], [LEAF, C(28.6, 28.6, 24.6)], ['#A93A1C', C(71.4, 71.4, 24.6)], [RED, C(71.4, 66.6, 24.6)]], {
    white: inked('M17.4 29.6L25.6 38L41 19.6', 8.6) + inked('M62 57.2L80.8 76M80.8 57.2L62 76', 8.6),
  });

  /* g:letters: one big key with the letter a on it: here it is a letter that one looks for */
  pic('g:letters', [['#4E9A55', RR(4, 14, 92, 82, 24)], [LEAF, RR(4, 4, 92, 80, 24)]], { line: E(44.6, 44, 15, 17.6) + 'M62 26.6V54.4Q62 61.6 69 61.2', lineW: 10 });

  {
    /* g:build: two toy bricks side by side, a third coming down on them: a word is put together from its parts */
    const brick = (x, y) => weld(RR(x, y, 43, 32.4, 4.4), RR(x + 6, y - 7.2, 12, 14, 2.6), RR(x + 25, y - 7.2, 12, 14, 2.6));
    pic('g:build', [[VIOLET, brick(5.6, 60.6)], [RED, brick(51.4, 60.6)], [YELLOW, tilt(brick(28.4, 13.8), 50.4, 28.8, -5)]]);
  }

  {
    /* g:sentence: a speech bubble in three puzzle pieces, the last one on its way in: what one says, put together */
    const KNOB = 'V34.8A7.6 7.6 0 1 1', SLOT = 'V45.2A7.6 7.6 0 1 0';
    pic('g:sentence', [
      [LEAF, `M16 12H30${KNOB} 30 45.2V68H29L13 92L17 68H16A12 12 0 0 1 4 56V24A12 12 0 0 1 16 12Z`], [YELLOW, `M30 12H52${KNOB} 52 45.2V68H30${SLOT} 30 34.8Z`],
      [RED, tilt(`M69.4 12H82A12 12 0 0 1 94 24V56A12 12 0 0 1 82 68H69.4${SLOT} 69.4 34.8Z`, 81.7, 40, 8)],
    ]);
  }

  /* g:place: the star looks out from behind a box: where is it? */
  pic('g:place', [[YELLOW, puffy(62.6, 36.4, 32, 8)], [RED, RR(6, 45.4, 61, 49, 6)], ['#FFB98A', RR(28.4, 45.4, 16, 20, 1)]], { ink: C(52.6, 36.4, 4.8) + C(71.6, 37.8, 4.8) });

  {
    /* g:rhyme: a duck, a bread, a note: ype and mbujape end alike, the night's own rhyme (gato and pato would not) */
    const card = (x, deg) => tilt(RR(x - 20.6, 7, 41.2, 62, 7), x, 40, deg), duck = (d) => put(d, { s: 0.37, tx: 6.6, ty: 21 }), bread = (d) => put(d, { s: 0.37, tx: 55.6, ty: 20 });
    pic('g:rhyme', [
      [MINT, card(26, -4) + card(74, 4)], [PAPER, duck('M10 60C6 44 18 40 28 46C36 50 44 46 43 38C36 30 38 10 58 8C78 6 86 24 80 38C76 46 74 48 78 56C84 72 70 90 46 90C24 90 13 76 10 60Z')],
      [SUNNY, duck('M80 22C90 19 99 23 97 28C95 34 86 35 79 34C76 32 76 24 80 22Z')], ['#E5A15A', bread('M8 66C4 44 20 26 50 26C80 26 96 44 92 66C90 76 84 80 50 80C16 80 10 76 8 66Z')], [VIOLET, C(50, 75.6, 20)],
    ], {
      white: weld(tilt(E(45.8, 85, 6.6, 5), 45.8, 85, -18), RR(49, 62, 4, 23, 1), 'M49 62H52.6C54.6 67 63.4 68 61 78C59.4 72.6 56 71.4 51 70.6Z'),
      ink: duck(C(64, 25, 4.4)), line: bread('M30 40L39 55M47 36L56 52M64 38L72 52'), lineW: 3.2,
    });
  }
}

/* ---------- the games of a night: a sign for each (second group) ---------- */
{
  const YELLOW = '#FFD34E', MINT = '#B8F0E0', BLUE = '#8EC5FF', VIOLET = '#6B4FD8', RED = '#E4572E';
  const FUR = '#8C5A3C', NIGHT = '#33277F', PAPER = '#FFFFFF', PINK = '#FF8FAB', SUNNY = '#FF9A3D', MOON = '#FFE7A3', LEAF = '#7CC46A', WOOD = '#B9773F', PALE = '#DCEEFF';
  const put = (d, m) => W(PATH.move(T(d), m)), tilt = (d, x, y, deg) => W(PATH.turn(T(d), x, y, deg));
  /* the app's little star, its tips rounded, and its face: two eyes shut with joy and a smile */
  const puffy = (cx, cy, r, inner = 0.55, deg = 0) => {
    const pt = (i) => { const a = ((deg - 90 + 36 * i) * Math.PI) / 180, q = i % 2 ? r * inner : r; return [cx + q * Math.cos(a), cy + q * Math.sin(a)]; };
    const to = (a, b, t) => n(a[0] + (b[0] - a[0]) * t) + ' ' + n(a[1] + (b[1] - a[1]) * t);
    return [0, 2, 4, 6, 8].map((j) => {
      const p = pt(j), a = pt((j + 9) % 10), b = pt(j + 1);
      return (j ? 'L' : 'M') + to(a, a, 0) + 'L' + to(p, a, 0.12) + 'Q' + to(p, p, 0) + ' ' + to(p, b, 0.12);
    }).join('') + 'Z';
  };
  const glad = (cx, cy, r) => {
    const k = r / 19, eye = (x) => `M${n(cx + x * k)} ${n(cy - k)}q${n(2.6 * k)} ${n(-3.6 * k)} ${n(5.2 * k)} 0`;
    return eye(-7.7) + eye(2.5) + `M${n(cx - 3 * k)} ${n(cy + 4.4 * k)}q${n(3 * k)} ${n(3.2 * k)} ${n(6 * k)} 0`;
  };
  /* a crescent: the disc (cx, cy, R) without the disc r round (cx + dx, cy + dy) */
  const crescent = (cx, cy, R, dx, dy, r) => {
    const d = Math.hypot(dx, dy), a = (R * R - r * r + d * d) / (2 * d), h = Math.sqrt(R * R - a * a);
    const x = cx + (a * dx) / d, y = cy + (a * dy) / d, u = (h * dx) / d, v = (h * dy) / d;
    return `M${n(x - v)} ${n(y + u)}A${R} ${R} 0 1 1 ${n(x + v)} ${n(y - u)}A${r} ${r} 0 ${d > a ? 1 : 0} 0 ${n(x - v)} ${n(y + u)}Z`;
  };
  /* the open book of story, tale and make, across the foot of the box: its cover, its pages, the fold between them */
  const COVER = 'M3.6 60C3.6 58 5 57 7 57H14L50 66L86 57H93C95 57 96.4 58 96.4 60V82C96.4 87.6 93.6 90 88.4 89.5C76.6 88.4 62.8 89.8 54 95.6C51.6 97.2 48.4 97.2 46 95.6C37.2 89.8 23.4 88.4 11.6 89.5C6.4 90 3.6 87.6 3.6 82Z';
  const PAGES = 'M50 62C40 53 22 50 8.5 54V84C22 80 40 83 50 91C60 83 78 80 91.5 84V54C78 50 60 53 50 62Z', FOLD = 'M50 62V91';

  /* g:story: an open book, and the night sky with its moon and a star that rises from it: a tale of the sky */
  pic('g:story', [
    [VIOLET, 'M8.6 72V38A34.4 34.4 0 0 1 43 3.6H57A34.4 34.4 0 0 1 91.4 38V72Z'], [YELLOW, crescent(36, 31.6, 19.6, 9.8, -6.2, 15.6) + puffy(71, 31, 15.4)], [BLUE, COVER], [PAPER, PAGES],
  ], { line: FOLD, white: C(55, 12.6, 2.2) + C(83.6, 48.4, 2.2) + C(16.4, 48.4, 2.2) });

  {
    /* g:tale: the same book and a monkey that looks over it, its paws on the pages: a tale again, now of animals */
    const paw = (x) => RR(x, 47.6, 18.4, 14.4, 7.2);
    pic('g:tale', [
      [FUR, 'M23.5 22.8A28 28 0 0 1 76.5 22.8A10.6 10.6 0 1 1 75.8 42.9C72.4 56 62 66 50 66C38 66 27.6 56 24.2 42.9A10.6 10.6 0 1 1 23.5 22.8Z'],
      ['#F2D2AE', 'M29.6 33C29.6 20.8 39.8 16.7 50 22.8C60.2 16.7 70.4 20.8 70.4 33C70.4 47.3 62.2 55.5 50 55.5C37.8 55.5 29.6 47.3 29.6 33Z'],
      [RED, COVER], [PAPER, PAGES], [FUR, paw(11.6) + paw(70)],
    ], {
      ink: C(41.4, 32.4, 4) + C(58.6, 32.4, 4) + E(47.4, 40, 1.5, 1.3) + E(52.6, 40, 1.5, 1.3), white: C(42.7, 31, 1.4) + C(59.9, 31, 1.4),
      pink: C(20, 33, 5) + C(80, 33, 5) + E(36.2, 40.6, 3.8, 2.6) + E(63.8, 40.6, 3.8, 2.6), line: FOLD + 'M42.6 45q7.4 6 14.8 0M17.8 55.4V61M23.8 55.4V61M76.2 55.4V61M82.2 55.4V61', lineW: 3.4,
    });
  }

  {
    /* g:order: a sprout, a bud, a flower, along an arrow: which came first? (animals looked like one more tale) */
    const bloom = (cx, cy, d, r) => {
      const u = d * Math.cos(Math.PI / 5) + Math.sqrt(r * r - (d * Math.sin(Math.PI / 5)) ** 2), at = (i) => { const a = ((72 * i - 126) * Math.PI) / 180; return n(cx + u * Math.cos(a)) + ' ' + n(cy + u * Math.sin(a)); };
      return 'M' + at(0) + [1, 2, 3, 4, 5].map((i) => `A${r} ${r} 0 0 1 ${at(i)}`).join('') + 'Z';
    };
    pic('g:order', [
      [LEAF, 'M14.4 84V72.4C7 71.6 3 64.4 3.8 53.4C12.4 53.6 17.4 57.8 17.6 64.4C17.8 57.8 22.8 53.6 31.4 53.4C32.2 64.4 28.2 71.6 20.8 72.4V84ZM40.4 84V44H46.8V68C49 61.4 54.8 58 62.8 58.6C62.8 69.4 56.6 76 46.8 76.4V84ZM71.4 84V30H77.8V84Z'],
      [PINK, 'M43.6 21.6C50.8 28.8 54 35 54 41.4C54 48 50 51.8 43.6 51.8C37.2 51.8 33.2 48 33.2 41.4C33.2 35 36.4 28.8 43.6 21.6Z' + bloom(74.6, 24.4, 12, 9)], [YELLOW, C(74.6, 24.4, 10.4)],
      [YELLOW, 'M11.8 79H80.4V73.4C80.4 70.6 82.8 69.6 84.8 71.4L95.4 83.6C96.8 85.2 96.8 86.8 95.4 88.4L84.8 96C82.8 97.4 80.4 96.4 80.4 93.6V93H11.8A7 7 0 0 1 11.8 79Z'],
    ], { ink: C(70.8, 23.2, 2.1) + C(78.4, 23.2, 2.1), line: 'M71.2 27.8q3.4 3 6.8 0', lineW: 3 });
  }

  {
    /* g:steps: a sock, an arrow, a shoe: every child knows which of the two goes on first */
    const sock = (d) => put(d, { tx: 5, ty: 7.4 }), shoe = (d) => put(d, { tx: 34, ty: 53.6 }), lace = (x, y) => shoe(tilt(RR(x - 4.8, y - 1.7, 9.6, 3.4, 1.7), x, y, -40));
    pic('g:steps', [
      [PINK, sock('M7 6V24C7 29.6 4.6 32.4 2.8 37C-0.6 46.6 6 53.6 15.6 53.6H36C43.6 53.6 49.4 49.6 50 43C50.4 36.6 46 32.6 39.4 31C33.4 29.6 31 27.4 31 22V6Z')], [PAPER, sock(RR(3, -3, 32, 12.6, 6))],
      [VIOLET, shoe('M3 10C2.4 3.6 3.8 0 7.6 0H18.6C22 0 24 1.8 25.6 5C29 12 35.4 15 43 16.4C52 18 56.4 22 56.4 29V33H3Z')], [PAPER, shoe(RR(-1.4, 29, 61, 11, 5.4))],
      [YELLOW, 'M54.4 9.7C73 5.6 88.2 14 88.2 31H96L83.2 48.6L70.4 31H78.2C78.2 20.4 69 16.4 56.6 19.5A5 5 0 0 1 54.4 9.7Z'],
    ], { white: sock('M8.5 14H29.5V17.8H8.5ZM8.5 21.6H29.5V25.4H8.5Z') + lace(22, 10.4) + lace(28.4, 16.6) });
  }

  {
    /* g:house: the house of the game, open: one room with its lamp lit, the other dark, its lamp out */
    const shade = (x) => `M${n(x - 8)} 53H${n(x + 8)}L${n(x + 17)} 69H${n(x - 17)}Z`;
    pic('g:house', [
      [WOOD, RR(72, 5, 14, 26, 3)], ['#FFE27A', 'M7 38H50V96.4H17A10 10 0 0 1 7 86.4Z'], [NIGHT, 'M50 38H93V86.4A10 10 0 0 1 83 96.4H50Z'],
      [RED, 'M43.4 5.6Q50 1.6 56.6 5.6L94.4 33.6Q98.6 38 93.4 40H6.6Q1.4 38 5.6 33.6Z' + shade(28.6)], ['#A99AE8', shade(71.4)], [PAPER, 'M21 69H36.2A7.6 7.6 0 0 1 21 69Z'],
    ], { line: 'M28.6 41V51M71.4 41V51M28.6 83.6V89.6M17 79L12.8 83.8M40.2 79L44.4 83.8', lineW: 4.4 });
  }

  {
    /* g:use: a tool box, a hammer and a pair of scissors in it, their points down: which of them is needed? */
    const ring = (x) => C(x, 17, 12) + `M${n(x - 5.2)} 17a5.2 5.2 0 1 1 10.4 0a5.2 5.2 0 1 1 -10.4 0Z`;
    pic('g:use', [
      [WOOD, RR(12.2, 14, 11, 50, 3)], ['#C9CDE0', 'M55.6 26.4L65.6 23L79.4 66H67.8ZM87 26.4L77 23L63.2 66H74.8ZM7 13C7 8.8 9.4 6.2 13.6 6.2H24.8C32 6.2 37.4 10 40.6 17.8C35.2 16.6 31 17.8 28 22.2C26.8 23.8 25.6 24.6 24 24.6H12.4C9 24.6 7 22.6 7 19.2Z'],
      ['#FF5C8A', ring(58.8) + ring(83.8)], [LEAF, 'M7 58H93V86.4A10 10 0 0 1 83 96.4H17A10 10 0 0 1 7 86.4Z'], [LEAF, RR(3.6, 52, 92.8, 14, 5.4)], [YELLOW, RR(40.6, 72, 18.8, 14, 4)],
    ]);
  }

  /* g:wh: one big question mark in a speech bubble: somebody asks */
  pic('g:wh', [
    [MINT, 'M22 4H78C90 4 96.4 11 96.4 23V56C96.4 68 90 75 78 75H53L31 95.6L33.6 75H22C10 75 3.6 68 3.6 56V23C3.6 11 10 4 22 4Z'],
    [VIOLET, 'M30.6 29.4A19.4 19.4 0 0 1 69.4 29.4C69.4 41 55.6 40.6 55.6 47.6A5.6 5.6 0 0 1 44.4 47.6C44.4 35.4 58.2 36 58.2 29.4A8.2 8.2 0 0 0 41.8 29.4A5.6 5.6 0 0 1 30.6 29.4Z' + C(50, 63.4, 6.2)],
  ]);

  {
    /* g:make: the book once more, still blank: the point of a big pencil draws the star in it: one's own tale */
    const at = (d) => tilt(put(d, { tx: 60, ty: 57 }), 60, 57, 29);
    pic('g:make', [
      [LEAF, COVER], [PAPER, PAGES], [YELLOW, puffy(34, 35, 30.4, 0.55, -14)], [RED, at('M-10 -20.6H10V-45H-10Z')], ['#F2D2AE', at('M0 0L-10 -20.6H10Z')], [BLUE, at('M-10 -45H10V-50A6 6 0 0 0 4 -56H-4A6 6 0 0 0 -10 -50Z')],
    ], { ink: at('M0 0L-4.4 -9H4.4Z'), line: glad(34, 36.2, 29.4) + FOLD, lineW: 3.8 });
  }

  /* g:song: two joined notes with faces, one sings while the other waits: the song is said in turns */
  pic('g:song', [[PINK, 'M42.4 76.1A19.4 16.4 -14 1 1 31.8 62V22.6Q31.8 16.4 37.8 15.3L84.4 6.6Q94.4 4.8 94.4 14.8V68.1A19.4 16.4 -14 1 1 83.8 54V25L42.4 32.6Z']], {
    ink: C(15.4, 72.4, 3.5) + C(29.6, 69, 3.5) + tilt(laugh(24, 77.2, 7.6, 8.6), 23, 77, -14) + C(67.4, 64.4, 3.5) + C(81.6, 61, 3.5), line: 'M70.4 72Q77.4 76.4 82 69.4', lineW: 4,
  });

  {
    /* g:twister: a speech bubble that laughs, and runs so fast that it leaves lines behind: say it, and say it fast */
    const lean = (d) => tilt(d, 56, 36, 7);
    pic('g:twister', [
      [PINK, lean('M36 5H78C89.4 5 95 11 95 22V44C95 55 89.4 61 78 61H52L28 71.6L34 60.6C24 59.6 19 54 19 44V22C19 11 24.6 5 36 5Z')],
      ['#7A2E3B', lean('M40 30C52 33.4 65 33.4 77 30C79 29.4 80.2 30.6 79.8 32.8C77.4 46.4 69.4 53.6 58.5 53.6C47.6 53.6 39.6 46.4 37.2 32.8C36.8 30.6 38 29.4 40 30Z')],
    ], {
      ink: tilt(E(29, 79.6, 5.2, 8.6), 29, 79.6, 24) + E(82.4, 91, 9.4, 5) + lean(C(47, 18.6, 4.2) + C(70, 18.6, 4.2)), white: lean('M43 33.6C53 35.8 64 35.8 74 33.6L72.6 38.8C63.6 40.6 53.4 40.6 44.4 38.8Z'),
      line: 'M50 64C48 72 42 76 33 77.4M70 65C74 72 79 77 78 88M4.4 22H12.4M4.4 37H11.2M4.4 52H9.4M42 92.4H61M13 92.4H30', lineW: 5.8,
    });
  }

  {
    /* g:jars: one of the game's jars with a firefly alight in it */
    const ray = (deg) => tilt(RR(73, 70.6, 11, 5, 2.5), 50, 73, deg), wing = (x, deg) => tilt(E(x, 53.6, 14.6, 9.6), n(50 + (x - 50) * 0.46), 58, deg);
    pic('g:jars', [
      [VIOLET, 'M24 18H76V24C87 28 92.4 35 92.4 45V84C92.4 92 86.4 96.4 78.4 96.4H21.6C13.6 96.4 7.6 92 7.6 84V45C7.6 35 13 28 24 24Z'], [BLUE, RR(17, 3.6, 66, 17, 5.4)],
      [PALE, wing(30.6, 18) + wing(69.4, -18)], [YELLOW, E(50, 73, 15.6, 16)], ['#FF9A5B', C(50, 48.4, 12.6)],
    ], { ink: C(45, 46.8, 2.6) + C(55, 46.8, 2.6) + C(40, 31.4, 3) + C(60, 31.4, 3), line: 'M46 52.4q4 3.6 8 0M43.9 37.4L40.6 32.2M56.1 37.4L59.4 32.2', white: [188, 150, -8, 30].map(ray).join('') + E(44.6, 69, 2.6, 4.4), lineW: 3.2 });
  }

  {
    /* g:day: one disc, half of it the day with its sun, half the night with its moon: from the morning to the night */
    const ray = (_, i) => { const a = ((90 + 22.5 * i) * Math.PI) / 180, r = i % 2 ? 40.4 : 26; return [50 + r * Math.cos(a), 50 + r * Math.sin(a)]; };
    pic('g:day', [
      ['#BFE6FF', 'M50 3.6A46.4 46.4 0 0 0 50 96.4Z'], [NIGHT, 'M50 3.6A46.4 46.4 0 0 1 50 96.4Z'], [SUNNY, P(Array.from({ length: 9 }, ray))], [YELLOW, 'M50 28.6A21.4 21.4 0 0 0 50 71.4Z'],
      [MOON, crescent(72.6, 49.4, 17.6, -8.2, -5.4, 14)],
    ], { white: puffy(66.8, 80, 8.6, 0.5) + puffy(65.8, 19.4, 8.6, 0.5) });
  }

  {
    /* g:stars: a rhea in the night sky, whole, with a star at each of its ends: the bird made of stars */
    const sil = weld(E(40, 53, 25, 16.4), stroke('M54 50C62 44 60 30 70 22', 9), C(72.6, 20.4, 7.6), 'M76 15.6L91 22L77 26Z', stroke('M33 66L30 88M30 88H22M46 66L49 88M49 88H41', 5.6), 'M20 46L5.6 56L15 58L9 68L26 64Z');
    pic('g:stars', [[NIGHT, RR(3.6, 3.6, 92.8, 92.8, 24)], ['#C9BDF7', sil], [YELLOW, STAR(39, 53, 13, 0.52) + [[72, 20.6, 9], [59.4, 40, 7.6], [15.6, 57.4, 7.6], [30, 85, 7.6], [49.4, 85, 7.6]].map((q) => STAR(q[0], q[1], q[2], 0.5)).join('')]], { ink: '', white: STAR(24, 22, 5, 0.5) + STAR(44, 14, 3.4, 0.5) + STAR(84, 56, 4.6, 0.5) + STAR(76, 80, 3.4, 0.5), pink: '', line: '', lineW: 2.6 });
  }

  {
    /* g:why: the flower that hangs its head, as on the card of «mba'érepa», and a large question */
    const petals = [0, 72, 144, 216, 288].map((a) => { const t = ((a + 20) * Math.PI) / 180; return C(20.6 + 9 * Math.cos(t), 57 + 9 * Math.sin(t), 7); }).join('');
    pic('g:why', [['#FFFFFF', 'M55 5H84C91 5 96 10 96 17V44C96 51 91 56 84 56H76L64 68L65.4 56H55C48 56 43 51 43 44V17C43 10 48 5 55 5Z'], ['#6FA35A', W(stroke('M37 76C39 60 36 39 26 37.6C19.6 37 17.4 42 19.4 48', 5.4)) + W(PATH.move(PATH.turn(T('M0 0C-5 -3 -7 -9 0 -18C7 -9 5 -3 0 0Z'), 0, 0, 62), { s: 1, tx: 38, ty: 66 }))],
      ['#FF8FC0', weld(petals)], [YELLOW, C(20.6, 57, 5.4)], ['#C8693A', 'M22 72H54L50 96H26Z']],
      { ink: qmark(69.6, 30.4, 38, 7.6), white: '', pink: '', line: '', lineW: 3 });
  }
}

/* ---------- poems, riddles and how somebody is (3.º grado, unit 6): what the riddles tell of, the moon awake, the legs
   that are long and those that are short, and the signs of the unit's games ---------- */
{
  /* pandórga: a kite of four papers that leans on the wind, and its tail, a wave that dies away */
  const a = (-55 * Math.PI) / 180, u = [Math.cos(a), Math.sin(a)], v = [-u[1], u[0]];
  const at = (x, y) => [59 + x * v[0] + y * u[0], 35 + x * v[1] + y * u[1]];
  const top = at(0, 34), left = at(-28, 7), right = at(28, 7), low = at(0, -34), mid = at(0, 7), q = [low, [36, 76], [30, 78], [7, 92]];
  const on = (t) => [0, 1].map((i) => (1 - t) ** 3 * q[0][i] + 3 * (1 - t) ** 2 * t * q[1][i] + 3 * (1 - t) * t * t * q[2][i] + t ** 3 * q[3][i]);
  const tail = 'M' + Array.from({ length: 41 }, (_, k) => {
    const t = k / 40, m = on(t), g = on(Math.min(1, t + 0.01)), h = on(Math.max(0, t - 0.01)), dx = g[0] - h[0], dy = g[1] - h[1], l = Math.hypot(dx, dy);
    const s = Math.sin(t * Math.PI * 3) * 5 * Math.min(1, t * 4);
    return n(m[0] - (dy / l) * s) + ' ' + n(m[1] + (dx / l) * s);
  }).join('L');
  pic('pandórga', [['#FF8FC0', inked(tail, 5)], ['#FF5C5C', P([top, mid, left])], ['#FFD34E', P([top, right, mid])], ['#5AB8FF', P([mid, right, low])], ['#7CC765', P([left, mid, low])]]);
}
{
  /* lembu, the beetle, from above: the hard wings that meet, the head with its horns, six legs */
  const legs = inked('M34 46L16 36L11 26', 5.4) + inked('M66 46L84 36L89 26', 5.4) + inked('M31 60L12 61L5 70', 5.4) + inked('M69 60L88 61L95 70', 5.4) + inked('M36 76L22 85L20 95', 5.4) + inked('M64 76L78 85L80 95', 5.4);
  pic('lembu', [['#3A2A5C', legs], ['#7A5AA8', 'M50 10C60 10 66 17 66 25C61 30 56 32 50 32C44 32 39 30 34 25C34 17 40 10 50 10Z'],
    ['#5B4390', 'M50 38C70 38 78 52 77 66C76 82 65 93 50 93C35 93 24 82 23 66C22 52 30 38 50 38Z'], ['#7A5AA8', 'M50 26C64 26 73 33 74 44C67 49 59 51 50 51C41 51 33 49 26 44C27 33 36 26 50 26Z']],
    { line: 'M50 52V92M41 11C38 5 33 4 29 7M59 11C62 5 67 4 71 7', white: C(43, 20.6, 4.2) + C(57, 20.6, 4.2) + 'M31 62C32 56 35 53 40 52C36 57 34.6 63 34.6 70C32 69 30.6 66 31 62Z', ink: C(43, 21, 2.5) + C(57, 21, 2.5), lineW: 3 });
}
/* the moon awake (the word's own is asleep, and a riddle says that she gets up at night) */
pic('jasy-opay', [['#FFE7A3', 'M62 14C40 16 26 34 28 56C30 76 48 90 68 88C56 82 48 68 48 52C48 36 54 22 62 14Z']],
  { ink: C(38.2, 50, 3.8), white: C(39.5, 48.4, 1.4), pink: E(33.8, 59.4, 3.6, 2.3), line: 'M37.4 62.6q3.8 4 7.6 .8', lineW: 2.8 });
{
  /* hetyma puku, hetyma mbyky, its legs are long, are short: a heron and a sausage dog, pale, their legs in colour and
     beside them an arrow as long as they are (none of the six of «who is it?»: these are its signs too) */
  const PALE = '#F6F3FF', NAMED = '#E4620A';
  const span = (x, a, b) => ['#FFD34E', `M${x} ${a}l8.4 9.8h-5.4V${n(b - 9.8)}h5.4L${x} ${b}l-8.4 -9.8h5.4V${n(a + 9.8)}h-5.4Z`];
  /* (a leg of the heron's, with its knee and three toes; one of the dog's, with its paw; one on its far side) */
  const long = (x) => `M${n(x - 3.4)} 42h6.8v20.5q2.4 3.5 0 7v12.6l6.5 7.3a3.1 3.1 0 0 1 -4.6 4.2l-2.2 -2.5v2.4a3.1 3.1 0 0 1 -6.2 0v-2.4l-2.2 2.5a3.1 3.1 0 0 1 -4.6 -4.2l6.5 -7.3v-12.6q-2.4 -3.5 0 -7Z`;
  pic('hetyma puku', [[NAMED, long(25) + long(53)], [PALE, 'M4 41C14 28 28 19.5 42 19.5C48 19.5 53 20.5 56 22.5C52.5 17 53.5 9.5 58 6.5C61.5 3.5 67 3.5 70 6.5L95.5 13L70.5 17.5C67.5 19 64.5 19.5 62.5 19C62.5 24 66.5 27 66.5 34C66.5 44 52 51 36 49.5C22 48.5 12 45.5 4 41Z'], span(86, 46, 97)],
    { ink: C(65.5, 10.5, 2.2), line: 'M20 35q12 9 27 -3', lineW: 3 });
  const short = (x) => `M${n(x - 5.7)} 60h11.4v18.2q3 1 3 3.9q0 3.5 -3.6 3.5h-9.8q-3.6 0 -3.6 -3.5q0 -2.9 2.6 -3.9Z`, far = (x) => `M${n(x - 4.2)} 60h8.4v17.6a3 3 0 0 1 -3 3h-2.4a3 3 0 0 1 -3 -3Z`;
  pic('hetyma mbyky', [['#BC4A08', far(33.6) + far(48.8)], [NAMED, short(16.8) + short(66)],
    [PALE, 'M14.5 41.2C11 37 8.6 31.5 8.2 26A3.2 3.2 0 0 0 1.8 26.2C2 33 4.6 40 9.8 45.6C6.6 56 10 69 22 69H61C66 69 70 66.8 72.6 63.2C77.6 56.8 81 49 83 41.8L90.5 42.4C95.5 42.6 97.6 38.5 96.9 35.5C96 31 91 30.5 85.5 29.8C85 22 79.5 16.6 73 16.6C65.5 16.6 60.6 22 60.6 29C59.5 33.5 56 37.5 51.5 39.5H22C19.5 39.5 17 40.2 14.5 41.2Z'],
    ['#D9D0F0', 'M65 20C72 20 74 28 72 37C70 46 65 52 60 50C55 47 56 37 59 28.5C60 23 62 20 65 20Z'], span(89.6, 61, 87)],
    { ink: C(80.5, 27.5, 2.6) + E(95, 32.5, 3.6, 3), line: 'M91 36.8q-3.5 2.6 -7 .4M26 63.4C28.4 57.6 25.8 52 19.8 50.8M15 85.4v-3M19 85.4v-3M64.2 85.4v-3M68.2 85.4v-3', lineW: 2.8 });
}
{
  /* What a clue speaks of (3.º grado, unit 6: «Mávapa?» and the child's own riddle): a pale animal, and in colour only
     the part that is meant, as on the cards ipepo, huguái and ipy. None of the game's six is here, for it would give
     itself away. The lower right corner is for the red «no» (the legs, long or short, are above) */
  const PALE = '#F6F3FF', NAMED = '#E4620A';
  {
    /* a wing, alone, for a bird with it would be one of the six: a row of long feathers, over it one of short ones, the
       bend of the shoulder at the upper left. A row is its feathers' tips and the notches between them */
    const row = (from, tips, notches, to) => from + tips.map((t, i) => {
      const a = notches[i - 1], b = notches[i], up = a ? `C${n((a[0] + t[0]) / 2)} ${n(a[1] - 1)} ${n(t[0] - 5)} ${n(t[1] - 3)} ${t[0]} ${t[1]}` : '';
      return up + (b ? `C${n(t[0] - 5)} ${n(t[1] + 8)} ${n(b[0] + 9)} ${n(b[1] - 1)} ${b[0]} ${b[1]}` : '');
    }).join('') + to;
    pic('clue:wing', [
      ['#FA9040', row('M17 93C6 78 -1 46 9 24C16 8 34 4 52 4C68 4 84 6 97 10', [[97, 10], [96, 29], [89, 47], [78, 62], [64, 75], [47, 85]], [[81, 24], [77, 41], [68, 56], [56, 69], [41, 79]], 'C38 90 28 96 17 93Z')],
      [NAMED, row('M9.7 79C3.6 62.6 1.5 40.5 9 24C16 8 34 4 52 4C59 5 64 9 68 15', [[68, 15], [66, 30], [58, 44], [48, 56], [35, 67]], [[52, 25], [49, 38], [40, 50], [29, 60]], 'C29 75 19 80 9.7 79Z')]],
      { line: 'M81 24C75 25 70 25 65 23M77 41C71 41 66 39 62 37M68 56C62 55 57 52 54 49M56 69C50 67 46 64 43 61M41 79C37 77 34 75 31 73M52 25C44 26 38 24 33 20M49 38C42 38 36 35 31 31M40 50C34 49 29 45 25 41M29 60C25 58 21 55 18 51', lineW: 2.8 });
  }
  const cloud = (x, y, k) => `M${n(x)} ${n(y)}c${n(-9 * k)} 0 ${n(-9 * k)} ${n(-11 * k)} ${n(-k)} ${n(-11 * k)}c${n(k)} ${n(-9 * k)} ${n(15 * k)} ${n(-9 * k)} ${n(17 * k)} ${n(-k)}c${n(9 * k)} ${n(-k)} ${n(10 * k)} ${n(12 * k)} ${n(k)} ${n(12 * k)}Z`;
  /* it flies: a bird from below over the clouds, and its wings beat */
  pic('clue:fly', [['#FFFFFF', cloud(15, 95, 1.36) + cloud(66, 95.6, 1.24)], [NAMED, 'M50 3.2C54.8 7 55.8 12.8 55.8 18.6C69.2 11.8 84.6 14.7 95.1 28.2C80.7 27.2 68.2 30.1 58.6 37.8L56.7 48.3L63.4 61.8L50 54.1L36.6 61.8L43.3 48.3L41.4 37.8C31.8 30.1 19.3 27.2 4.9 28.2C15.4 14.7 30.8 11.8 44.2 18.6C44.2 12.8 45.2 7 50 3.2Z']],
    { line: 'M10 38q0 7 5 11M90 38q0 7 -5 11M21.4 37.4q1 5 5 8M78.6 37.4q-1 5 -5 8', lineW: 3.4 });
  /* four feet: a cow from the front, so that its four legs with their hooves stand side by side */
  const leg = (x, y, w, foot, t) => `M${n(x - w / 2)} ${y}h${w}V${n(foot - t)}l1.8 ${t}h${n(-w - 3.6)}l1.8 ${-t}Z`;
  pic('clue:four', [[NAMED, leg(38.4, 48, 12, 84, 8.6) + leg(61.6, 48, 12, 84, 8.6) + leg(17, 44, 16, 96, 11) + leg(83, 44, 16, 96, 11)],
    [PALE, 'M7 42C7 22 24 5 50 5C76 5 93 22 93 42C93 52.6 90 58 83.4 58C77 58 73.6 54.4 72.4 50C63 54 37 54 27.6 50C26.4 54.4 23 58 16.6 58C10 58 7 52.6 7 42Z'],
    [PALE, 'M38 19C33 17.4 24.6 18.6 20.6 25.6C25.6 31 31.4 31.4 35.4 28.4C35 34 34.6 38 34.6 43C34.6 51.8 41 57 50 57C59 57 65.4 51.8 65.4 43C65.4 38 65 34 64.6 28.4C68.6 31.4 74.4 31 79.4 25.6C75.4 18.6 67 17.4 62 19C58 15.4 42 15.4 38 19Z']],
    { ink: C(43.4, 32, 2.9) + C(56.6, 32, 2.9) + E(45.8, 46.4, 1.6, 2.1) + E(54.2, 46.4, 1.6, 2.1), line: 'M34.8 42.4C39.6 38.4 60.4 38.4 65.2 42.4M9 85h16M75 85h16M32.4 75.4h12M55.6 75.4h12', lineW: 2.8 });
  /* two feet: a hen from the front, who shows both of them with all their toes */
  const foot = (x) => `M${n(x - 4.4)} 51h8.8v23.6l10.6 8.8a4.3 4.3 0 0 1 -5.6 6.6l-5 -4.4v7.8a4.4 4.4 0 0 1 -8.8 0v-7.8l-5 4.4a4.3 4.3 0 0 1 -5.6 -6.6l10.6 -8.8Z`;
  pic('clue:foot', [[NAMED, foot(23.4) + foot(61.6)],
    [PALE, 'M42.5 13C57.5 13 68 23 69.5 36.5C76 39.5 79.5 46.5 78 54C73.5 54 70 52.6 67.5 50.6C63 59 54 64 42.5 64C31 64 22 59 17.5 50.6C15 52.6 11.5 54 7 54C5.5 46.5 9 39.5 15.5 36.5C17 23 27.5 13 42.5 13Z'],
    [PALE, 'M31 15.6C26.5 8 33.5 3.4 37.5 8C38.1 1.6 46.9 1.6 47.5 8C51.5 3.4 58.5 8 54 15.6C47.5 12.2 37.5 12.2 31 15.6ZM42.5 41C47 41 50 43 50 45.6C50 49 45 53.8 42.5 55C40 53.8 35 49 35 45.6C35 43 38 41 42.5 41Z']],
    { ink: E(31.5, 38, 3, 3.7) + E(53.5, 38, 3, 3.7), pink: E(25.6, 45.6, 3.4, 2.3) + E(59.4, 45.6, 3.4, 2.3), lineW: 2.8 });
  /* (the land tortoise with the four feet that the clue counts: her own picture, from the side, shows two) */
  {
    const T = PICS.karumbe, own = T.f.map((x) => [x.fill, x.d]), foot4 = (x, w, h) => RR(x, 70, w, h, 5.6);
    pic('karumbe-walk', [['#6F5A44', foot4(36, 12, 17) + foot4(73, 11, 16)], ['#8A6F55', foot4(18, 13, 19) + foot4(55, 13, 19) + 'M16 70L5 76L18 78Z']].concat(own.slice(1)), { ink: T.ink, white: T.white, pink: T.pink, line: T.line });
  }
  /* a tail: a fox looks round at its own, bushy, as large as itself, and light at the tip */
  pic('clue:tail', [[PALE, 'M70 36C83 40 94 57 94 76C94 88 87 94 75 94H56C45 94 41 87 42 78C44 58 55 42 70 36Z'],
    [PALE, 'M50.5 8L61 16.4C65 14.8 71 14.8 75.4 16.4L87 8C89.4 15.6 89 24 86 30C84 41 76 47.4 67.6 47.4C64 47.4 60.6 45.8 58 43.6L47.6 39C45.2 37.8 45.2 34.4 47.4 33.4L52 31C48.6 24.6 48 16 50.5 8Z'],
    [NAMED, 'M63 92C47 97 24 95.6 12 81C0 67 1 45 13 28C18.5 21 21.5 14.5 21 5.6C33 12 40 24 39 37C38.5 48 34 54 37.5 62C41 70 53 71 62 72C72 73 73 88 63 92Z'], ['#FFFFFF', 'M13 28C18.5 21 21.5 14.5 21 5.6C30.6 10.7 37 19.4 38.7 29.4L30.4 33.4L24.4 27.6L18.4 34.4Z']],
    { ink: C(61.4, 30, 2.8) + C(76, 30, 2.8) + E(48, 36.2, 3.1, 2.7), pink: E(66.6, 38, 3.2, 2.3), line: 'M54 41.4q4.2 2.4 7.6 -.2', lineW: 2.8 });
}
{
  /* tuicha, michĩ: the same elephant and the same mouse, in colour the one that is meant, and an arrow to it. Big: the
     whole elephant, on its four legs. Small: the mouse from near, and an elephant that the picture is too small for
     (neither is one of the game's six: these are its signs too) */
  const PALE = '#F6F3FF', NAMED = '#E4620A';
  const arrow = (x, y, w, h) => ['#FFD34E', `M${n(x - w * 0.42)} ${n(y - h)}H${n(x + w * 0.42)}V${n(y - w)}H${n(x + w)}L${x} ${y}L${n(x - w)} ${n(y - w)}H${n(x - w * 0.42)}Z`];
  /* the mouse from the side, its snout at the left, s times 45 long, its feet on y: its shape, its face, its tail */
  const mouse = (x, y, s) => { const at = (d) => W(PATH.move(T(d), { s, tx: x, ty: y })), r = (v) => n(v * s);
    return { shape: at('M1.4 -11.6C5 -16.6 8.6 -19 12.2 -19.8C9.8 -27 15 -32.4 20.4 -31.4C26 -30.4 27.6 -24 24.4 -20.2C31.6 -18.6 37 -11.4 36.4 -5C36 -1.6 34 0 31 0H10C7.6 0 7 -2 8.8 -3.2L10.6 -4.6C7 -5.2 3.4 -7 1.2 -9.2A1.7 1.7 0 0 1 1.4 -11.6ZM6.4 -17.2C1 -20.4 1.4 -28.6 7.6 -29.4C10 -29.6 12 -28.6 12.8 -27C11.6 -24.8 11.4 -22.4 12.2 -19.8C10 -19.2 8.2 -18.4 6.4 -17.2Z'),
      ink: C(x + 10.8 * s, y - 13 * s, n(1.75 * Math.sqrt(s))) + E(x + 1.6 * s, y - 10.6 * s, r(2), r(1.9)), pink: C(x + 19 * s, y - 25.2 * s, r(3.4)) + E(x + 14.8 * s, y - 8.6 * s, r(2.2), r(1.5)), tail: at('M35.8 -2.4C43 -1.4 46.6 -8 42.8 -12.6') }; };
  {
    const m = mouse(72.6, 96, 0.58);
    pic('tuicha', [['#BC4A08', 'M20.6 76h9.4v16.6h-9.4ZM36.4 76h9.4v16.6h-9.4Z'],
      [NAMED, 'M4.4 92V60C2.6 43 14 35.2 30 35C34 30.5 41 27.5 49.5 27.5C57 27.5 62.5 31.5 64.3 37.5C64.3 29.5 62 21.5 55.5 20.2A4.5 4.5 0 0 1 57.6 11.5C67.5 13 71.5 23 73 34C74.5 46.5 69.5 55.5 61.5 56L58.8 58.5V92Q58.8 96 54.8 96H47.6Q43.6 96 43.6 92V81C37 83 27 83 19.6 81V92Q19.6 96 15.6 96H8.4Q4.4 96 4.4 92Z'],
      [NAMED, 'M44.5 31C34 25 22 31 22 44C22 56 31 64 38.5 59C44.5 55 46.5 44 44.5 31Z'], [PALE, m.shape], arrow(26, 25.4, 11.6, 25)],
      { ink: C(56, 42, 2.6) + m.ink, pink: m.pink + E(61, 48.6, 2.8, 2), line: 'M51 57q3 3 6.5 1.5M4.6 49C.6 52 -.2 58.4 1 64' + m.tail, lineW: 2.8 });
  }
  {
    const m = mouse(52.4, 89, 0.88);
    pic('michĩ', [['#BFE6FF', RR(4, 4, 92, 92, 10)], ['#BFE3A0', 'M4 63H96V86A10 10 0 0 1 86 96H14A10 10 0 0 1 4 86Z'],
      [PALE, 'M4 23C10 18 18 15 26 15C32 8 42 6 49 10C54 13 56.6 18 57 24C60.6 23.6 62 19.6 60 16C57.6 11.6 63.6 8 66.6 12C71.6 19.6 67 33 57 33.4C57 41 53 46.4 45 47.4V84Q45 88 41 88H31Q27 88 27 84V71C19 74 11 74 4 71Z'],
      [PALE, 'M31 15.6C21 10.4 8.6 17 8.4 31C8.2 44 18 53 26 47.4C32 43.4 33.6 31 31 15.6Z'], [NAMED, m.shape], arrow(79, 55, 11, 30)],
      { ink: C(43.4, 25, 2.8) + m.ink, pink: m.pink + E(49, 34.6, 3.2, 2.2), line: 'M38.4 40.6q4 3.4 8.4 1.6' + m.tail, lineW: 2.6 });
  }
}
{
  /* what somebody does: oveve, a bird over the clouds; ndovevéi, the same bird with the red «no» of the cards */
  const cloud = (x, y, k) => `M${n(x)} ${n(y)}c${n(-9 * k)} 0 ${n(-9 * k)} ${n(-11 * k)} ${n(-k)} ${n(-11 * k)}c${n(k)} ${n(-9 * k)} ${n(15 * k)} ${n(-9 * k)} ${n(17 * k)} ${n(-k)}c${n(9 * k)} ${n(-k)} ${n(10 * k)} ${n(12 * k)} ${n(k)} ${n(12 * k)}Z`;
  const inside = (d) => W(PATH.move(T(d), { s: 0.9, tx: 1.6, ty: 1 }));
  const bird = [['#BFE6FF', RR(4, 4, 92, 92, 10)], ['#3FA7F5', inside('M52 46C44 34 44 20 54 12C58 24 66 32 70 44ZM36 47L13.4 45.6C14.8 49.6 16.4 52.6 18.8 55.2L11.4 62C18 65.6 26 67.2 34 66.6Z')],
    ['#6EC6FF', inside('M26 58C26 46 40 40 54 42C64 34 80 38 82 50C82 64 66 70 50 70C36 70 26 66 26 58Z')],
    ['#3FA7F5', inside('M40 52C32 42 28 30 34 18C44 26 54 36 60 50C54 58 46 58 40 52Z')], ['#FFB547', inside('M82 46L94 50L82 55Z')]];
  const flies = (clouds, badge, white) => [bird.concat(badge), { ink: C(66.4, 44.2, 2.8), white: clouds + white, pink: E(62, 50.5, 2.8, 1.8), line: 'M13 24h9M10.5 33h9' + clouds, lineW: 2.8 }];
  pic('oveve', ...flies(cloud(20, 89, 1.15) + cloud(64, 90, 0.95), [], ''));
  pic('ndovevéi', ...flies(cloud(20, 89, 1.15), [['#E8463F', C(76.6, 77, 15)]], inked('M70.6 71L82.6 83M82.6 71L70.6 83', 5.2)));
}
/* a question mark to be outlined, h tall, its line w wide, its top at (x, top): whole where it bends, its dot apart */
const ask = (x, top, h, w, gap = 5.6) => {
  const c = w / 2, r = n(0.62 * w), R = (h - 2 * r - gap - w) / 2.45, y = top + c + R, end = n(y + 1.45 * R), cap = (to) => `A${n(c)} ${n(c)} 0 0 1 ${n(to)} `;
  return `M${n(x - R - c)} ${n(y)}A${n(R + c)} ${n(R + c)} 0 0 1 ${n(x + R + c)} ${n(y)}C${n(x + R + c)} ${n(y + 0.95 * R)} ${n(x + c)} ${n(y + 0.7 * R)} ${n(x + c)} ${end}${cap(x - c)}${end}`
    + `C${n(x - c)} ${n(y + 0.35 * R)} ${n(x + R - c)} ${n(y + 0.7 * R)} ${n(x + R - c)} ${n(y)}A${n(R - c)} ${n(R - c)} 0 0 0 ${n(x - R + c)} ${n(y)}${cap(x - R - c)}${n(y)}Z` + C(x, top + h - r, r);
};
/* a dark eye with a light in it: the ring of its light runs the other way, so that what lies below shows through */
const spark = (x, y, r) => { const q = n(r / 3); return C(x, y, r) + `M${n(x + r * 0.36 - q)} ${n(y - r * 0.4)}a${q} ${q} 0 1 1 ${n(2 * q)} 0a${q} ${q} 0 1 1 ${n(-2 * q)} 0Z`; };
/* somebody friendly who looks over a rim: a cub with round ears and the given coat, the middle of its face at (x, y),
   k times as large, the rim at height rim: [its body, its two paws on the rim], its face */
const cub = (coat, x, y, k, rim) => {
  const at = (d) => W(PATH.move(T(d), { s: k, tx: x, ty: y })), h = (rim - y) / k, both = (f) => f(-1) + f(1), r = (v) => n(v * k);
  const paw = (a) => `M${n(a - 7)} ${n(h - 0.6)}C${n(a - 7)} ${n(h - 8.4)} ${n(a + 7)} ${n(h - 8.4)} ${n(a + 7)} ${n(h - 0.6)}C${n(a + 7.6)} ${n(h + 4.4)} ${n(a + 3.4)} ${n(h + 5.8)} ${n(a + 2.2)} ${n(h + 4.6)}Q${n(a)} ${n(h + 7)} ${n(a - 2.2)} ${n(h + 4.6)}C${n(a - 3.4)} ${n(h + 5.8)} ${n(a - 7.6)} ${n(h + 4.4)} ${n(a - 7)} ${n(h - 0.6)}Z`;
  return [[[coat, at(`M-17 ${n(h)}V20C-23 14 -24 4 -20.4 -5C-27 -8.6 -26 -22 -15.6 -21.6C-11.6 -21.4 -9 -18.8 -8.2 -16C-3 -17.6 3 -17.6 8.2 -16C9 -18.8 11.6 -21.4 15.6 -21.6C26 -22 27 -8.6 20.4 -5C24 4 23 14 17 20V${n(h)}Z`)], [coat, at(both((q) => paw(14 * q)))]],
    { ink: both((q) => spark(x + 9 * k * q, y - 0.6 * k, r(4.2))) + E(x, y + 5.2 * k, r(2.7), r(2)), pink: both((q) => E(x + 15.4 * k * q, y + 7.8 * k, r(3.4), r(2.4)) + C(x + 15.8 * k * q, y - 13.4 * k, r(4))), line: at('M-4.8 9.4Q0 14 4.8 9.4') }];
};
/* a flower with five round petals, its middle at (x, y), s times as large */
const blossom = (x, y, s) => {
  const at = (a) => `${n(x + 5 * s * Math.sin((a * Math.PI) / 180))} ${n(y - 5 * s * Math.cos((a * Math.PI) / 180))}`;
  return 'M' + at(-36) + [36, 108, 180, 252, 324].map((a) => `A${n(3.1 * s)} ${n(3.1 * s)} 0 0 1 ` + at(a)).join('') + 'Z';
};
{
  /* ndaha'éi, it is not: three birds and a butterfly, and the butterfly has the red «no»: it is not one of them (as the
     riddle says of the beetle: it flies, and is no bird). The birds look away, so that none of them pecks at it */
  {
    const put = (d, tx, ty, s = 1, sx = 1) => W(PATH.move(T(d), { sx: s * sx, sy: s, tx, ty })), birds = [[26.4, 24.6], [75.6, 24.6], [26.4, 74]], all = (d) => birds.map(([x, y]) => put(d, x, y, 0.9)).join('');
    const x = 71.6, y = 72, wing = 'M0 -4C2 -15 15 -20 19.6 -13.6C22.6 -8 15 -1 4 0C13 0 18.6 6 15.6 12C12.4 18 4 14.6 0 5Z';
    pic("ndaha'éi", [['#6EC6FF', all('M20 -5L9.5 -1.5C6 -4 4 -6 2.6 -8.6C0 -14.4 -5 -16.4 -9.6 -15.4C-15 -14.2 -17.6 -9.4 -16.6 -4.4C-18.4 4.6 -12.4 12.6 -2.4 12.6C5.6 12.6 11 9.6 13.4 4.6L21 4Z')],
      ['#FFB547', all('M-16.4 -11.4L-24.6 -7.4L-16.4 -3.6Z')], ['#FF8FC0', put(wing, x, y) + put(wing, x, y, 1, -1)],
      ['#8E6BE0', put('M-2.6 -8.4A5.2 5.2 0 1 1 2.6 -8.4C4 -4 3.6 8 0 12.4C-3.6 8 -4 -4 -2.6 -8.4Z', x, y)], ['#E8463F', C(88.4, 87.4, 11.6)]],
      { ink: birds.map(([a, b]) => C(a - 8.6, b - 7.8, 1.9)).join('') + C(x - 1.9, y - 13.2, 1.2) + C(x + 1.9, y - 13.2, 1.2), white: C(x - 12, y - 9.6, 2.5) + C(x + 12, y - 9.6, 2.5) + C(x - 10, y + 8.4, 2) + inked('M83.7 82.7L93.1 92.1M93.1 82.7L83.7 92.1', 4),
        line: all('M6.6 .6C4.6 7.6 -5.4 7.6 -8 .4M.6 13V17.6M-5 12.6V17.6') + `M${n(x - 1.6)} ${n(y - 18)}q-1.4 -4 -4.6 -4.6M${n(x + 1.6)} ${n(y - 18)}q1.4 -4 4.6 -4.6`, lineW: 2.4 });
  }
  /* ndaipepói, it has no wings: a pale bird lifts its wing, the one in colour (that of the signs), as on ipepo, and the
     red «no» of the cards. (A wing alone would be one cut off from somebody.) And the answers to a guess, no and yes
     (the two buttons of g:yesno) */
  const wing = PICS['clue:wing'], up = (d) => W(PATH.move(PATH.turn(T(d), 50, 50, -6), { s: 0.72, tx: 26.4, ty: -1.6 }));
  const foot = (x, y) => `M${x} ${y}V90.6M${n(x - 7)} 95.4L${x} 90.6L${n(x + 5)} 95.4M${n(x - 1.2)} 96L${x} 90.6`;
  pic('ndaipepói', [['#F6F3FF', 'M18 26C26.4 25 32.6 30.4 33 38C33.4 45 34 49.6 38.4 54C49 59.6 67 58.6 83 53.2L93.4 50.4C94 57.4 91.6 62.4 88 66.6C82 79 68 84.6 51.6 84.6C32 84.6 18 74.2 17 58.2C16.6 51 15 47.4 11.4 44.4L2.4 41.4L9.4 35.8C9.6 30.4 13 26.6 18 26Z'],
    ...wing.f.map((l) => [l.fill, up(l.d)]), ['#E8463F', C(82.4, 81, 15)]], { ink: C(17.6, 36, 2.8), pink: E(22, 43.2, 2.7, 1.9), line: up(wing.line) + foot(38, 84) + foot(57, 85), white: inked('M76.4 75L88.4 87M88.4 75L76.4 87', 5.2) });
  pic('nahániri', [['#A93A1C', C(50, 55, 40)], ['#E8463F', C(50, 47, 40)]], { white: inked('M35 32L65 62M65 32L35 62', 12.6) });
  pic('héẽ', [['#3B7A44', C(50, 55, 40)], ['#7CC765', C(50, 47, 40)]], { white: inked('M31 48.6L44.6 62.6L70 32', 12.6) });
  /* maravichu, a riddle: what somebody tells, dark as the night it is told in, and out of it looks somebody friendly,
     with the question */
  const [hidden, face] = cub('#A794F2', 33.4, 47.4, 1, 78);
  pic('maravichu', [['#2E2170', 'M74 4H26C13 4 4 13 4 26V56C4 69 13 78 26 78H55L78 96L75 77C88 76 96 69 96 56V26C96 13 87 4 74 4Z'], ...hidden, ['#FFD34E', ask(77, 13, 50, 9)]],
    { ...face, white: STAR(34, 14.6, 4, 0.5) + STAR(62, 66, 3.4, 0.5) + STAR(12.6, 16.6, 3, 0.5) });
}
/* yvytu, the wind: a cloud, its cheek round with air, purses its lips and blows, and two leaves fly in what comes out.
   (One cheek, from the side: a mouth between two of them is a snout) */
pic('yvytu', [['#DCEBFF', 'M18 78C7 79 1.5 68 7 60C0 52 5 41 15 41.5C14 29 27 21 38 27.5C46 19 60 23.4 62 35C67 38 69.6 43 69.4 48.6C74.4 47 78.6 49.6 77.8 53.2C77.4 55.4 75.6 56.6 73.6 56.7C75.6 57 77.4 58.4 77 60.8C76.2 64 72.6 64.4 69.4 63.4C70.6 72.4 60 80 48 77.4C39 80.4 27 80.5 18 78Z'],
  ['#7CC765', 'M74.1 22.8C74 11.8 84.8 5.5 92.4 10.1C92.5 21 83.6 27.6 74.1 22.8ZM68.1 91.5C73.3 83.6 85.3 84.3 90.4 91.1C84.1 99.8 72.9 100.2 68.1 91.5Z']],
  { ink: spark(45, 42.6, 3.9) + spark(60, 42.6, 3.9), pink: E(51.4, 58.8, 9.2, 7.6), line: 'M83 49.8C86 47.2 93 47.2 95.5 41.8C98 35.2 91.5 30.8 87.5 35.2M84.4 56.8H97.5M83 63.8C86 65.8 91.5 66.4 94 71.8C96 77.8 89.5 81.4 86 77.4M71.8 26L78.4 20.2M64.4 92.8L73 91.7', lineW: 3 });
{
  /* the signs of the unit's games */
  const NIGHT = '#33247A', YELLOW = '#FFD34E';
  /* who is it? a house at night: its windows are dark, and from the one that is lit somebody friendly looks out */
  {
    const dark = [[61, 37.6, 28, 31], [11, 76, 20, 13], [69, 76, 20, 13]], [[body], face] = cub('#B06A3A', 32.6, 56, 0.6, 68.6);
    pic('g:who', [[NIGHT, RR(4, 4, 92, 92, 12)], ['#8FC7B8', 'M4 31H96V84A12 12 0 0 1 84 96H16A12 12 0 0 1 4 84Z'], ['#C4513F', 'M47 8.4Q50 6.4 53 8.4L95.6 31H4.4ZM41 96V80Q41 75.4 45.6 75.4H54.4Q59 75.4 59 80V96Z'],
      ['#4A3F94', dark.map(([x, y, w, h]) => RR(x, y, w, h, 1.6)).join('')], ['#FFE97A', RR(11, 37.6, 43, 31, 1.6)], body],
      { ...face, ink: face.ink + C(54.8, 86.4, 1.5), white: STAR(14, 14, 4.2, 0.5) + STAR(86, 13.6, 4.2, 0.5) + STAR(28, 10.4, 2.4, 0.5), line: face.line + dark.map(([x, y, w, h]) => `M${n(x + w / 2)} ${y}v${h}M${x} ${n(y + h / 2)}h${w}`).join(''), lineW: 2.2 });
  }
  /* a riddle: the cub of maravichu looks out of its window at night, and the question */
  {
    const [hidden, face] = cub('#A794F2', 34.4, 58, 1.04, 96);
    pic('g:riddle', [[NIGHT, RR(4, 4, 92, 92, 22)], ...hidden, [YELLOW, ask(76.6, 14, 53, 9.4, 6.4)]], { ...face, white: STAR(20, 21, 4.6, 0.5) + STAR(46, 18, 4, 0.5) + STAR(76, 82, 3.8, 0.5), lineW: 3 });
  }
  /* a riddle of the child's own: a cub plays peek-a-boo, by day, behind a hedge in flower, and asks */
  {
    const [[body, paws], face] = cub('#E9A960', 32.8, 39.4, 1, 65.4), at = [[16.6, 84.4], [47, 81.6], [75.4, 83.6]];
    pic('g:mine', [['#B8F0E0', RR(4, 4, 92, 92, 18)], body, ['#5FAE5A', 'M4 73C5 64 14 61 20 65C24 57 38 57 42 63.4C47 57.6 59 59 62 66C67 60.6 78 62 80.6 69C86 65.4 94 67 96 73V78A18 18 0 0 1 78 96H22A18 18 0 0 1 4 78Z'],
      ['#FF8FC0', at.map(([x, y]) => blossom(x, y, 1)).join('')], paws, ['#FFFFFF', 'M71 10H82.6C88.2 10 90.6 12.6 90.6 18V36.6C90.6 42.2 88.2 44.6 82.6 44.6H75L61.6 52.4L65.6 43.6C63.4 42.6 62.4 40.2 62.4 36.6V18C62.4 12.6 65.4 10 71 10Z']],
      { ...face, ink: face.ink + ask(76.5, 15, 24.6, 4.8, 2.6), white: at.map(([x, y]) => C(x, y, 2.1)).join(''), line: face.line + 'M29 77.6l4.4 3M33 87l-4.4 2.4M61 75l-3.4 3.6M62 87.4l-4.6 1.6M88 76l-3.6 2.4' });
  }
  /* a poem of the child's own (ñe'ẽpoty, the flower of words): it recites, a hand on its heart and an arm out, and its
     two verses end in the same flower, as they end in the same sound */
  {
    const x = 28.4, y = 42.6, r = 14.4, f = kidFace(x, y, r, { dx: 1.6, dy: 0.2, m: 3 }), ends = [[78.4, 21.8], [78.4, 40.8]];
    pic('g:verse', [['#8E6BE0', RR(4, 4, 92, 92, 18)], ['#FFF7EC', 'M60 10.6H81C86.6 10.6 89.4 13.4 89.4 19V43.4C89.4 49 86.6 51.8 81 51.8H66L51.4 58L53.8 47.8C52 46.6 51.2 45.2 51.2 43V19C51.2 13.4 54.4 10.6 60 10.6Z'], ['#FF6FA8', ends.map(([a, b]) => blossom(a, b, 1.18)).join('')],
      [YELLOW, 'M28.4 57.8C34.4 57.8 39.6 59.6 42.6 63.6L53.8 76L62.8 71.2A4.8 4.8 0 0 1 67.4 79.6L55.8 86A4.8 4.8 0 0 1 50 85L45.4 80C46 85.6 46.2 90.4 46.2 96H18.4L17.8 88C13 89.8 9.4 86.6 10.2 82.2L13 68.6C14.6 61.6 20.8 57.8 28.4 57.8Z'],
      ['#E0A47A', C(x, y, r) + 'M29 74.6L32.6 73C32.2 70 36 68.4 37.4 71.2C42.2 70.2 44.4 74.8 41.4 78C39.2 80.8 35.8 82.2 32.2 83.2ZM71.5 66.6C69.6 65.6 69.1 61.7 66.4 62.2C61.6 62.9 66.4 67.5 66.4 69.5C66.4 71.6 65.4 73.2 65.8 75.6C66.6 80.7 73.1 82.6 76.6 79C77.7 77.9 77.8 76.2 78.7 75C80.9 74.3 89.2 72.6 85.4 68.8C84.8 68.2 83.8 68.2 83.1 67.9C85.3 63.6 83.3 62.2 79.1 63.4C78.9 62.3 78.7 60.5 77.3 60.3C72.8 59.2 73.9 64.7 71.5 66.6Z'], ['#3B2A4A', hairOn('mop', x, y, r)]],
      { ink: f.ink + laugh(x + 1.8, y + 5, 4.2, 5.4), pink: f.pink, white: ends.map(([a, b]) => C(a, b, 2.5)).join(''), line: 'M57.6 18.8H65.6M57.6 25H62.4M57.6 37.8H65.6M57.6 44H62.4M21.6 69L18.8 79L29 75.2M17.8 88L32.2 83.2', lineW: 2.8 });
  }
}

module.exports = { PICS, INK, C, E, RR, P, STAR, SCENE_RELS, compose, geom };
/* The pictures that nothing but the scenes of the tales draws: they are written into the scenes' own board
   (project/Scene.dc.html), which comes once the app is there, and not into project/tp-pics.js, for which the first
   screen waits. A picture that a lesson, the engine or another board names has to leave this list; of those that only
   the scenes draw, the ones older than the list (3.º grado's unit 5) stay with the words' pictures, where a phone's
   older copy of that board looks for them. tests/test-pics.js holds both. (A second frame, k~2, goes with its first.) */
const STAGE = [
  'ñandu guasu-okyhyje', "tujami-ikane'õ", 'tujami-oho', 'tujami-ojepopete', 'tujami-akãnguaha', "tujami-ome'ẽ",
  'tujami-okaru', 'karai', 'karai-eike', "karai-ka'ay", 'itajýra', "itajýra-ovy'a", "itajýra-ome'ẽ", 'tranquera',
  'yvoty-ñu', "jepe'a", 'mbarakaja-oguata', 'jaguarete-oguata', 'anguja-okañy', 'pakova-pire', 'avati-pehẽ',
  "ñandu guasu-opytu'u", 'mitã-ohendu', 'jarýi-oguapy', 'tata', 'anguja-oke', "ka'i-oguapy", "ñandu guasu-ho'u",
  'yvoty-rakã', "pya'e", 'jasy-ohendu', "jasy-ovy'a", 'korasõ'];
/* what project/tp-pics.js holds: the pictures, and the relations each scene's ref allows (the place game shows them);
   and apart, as `stage`, the pictures that the scenes' board holds */
function exportData() {
  const out = {}, stage = {};
  STAGE.forEach((k) => { if (!PICS[k]) throw new Error(k + ': no such picture (STAGE)'); });
  Object.keys(PICS).forEach((k) => {
    const p = PICS[k];
    if (p.f.length > 6) throw new Error(k + ': ' + p.f.length + ' outlined fills; the app draws six');
    const o = { f: p.f.map((l) => ({ fill: l.fill, d: l.d })) };
    ['pink', 'white', 'ink', 'line'].forEach((x) => { if (p[x]) o[x] = p[x]; });
    if (p.lineW) o.lineW = p.lineW;
    if (p.evenodd) o.evenodd = true;
    (STAGE.indexOf(k.split('~')[0]) >= 0 ? stage : out)[k] = o;
  });
  return { pics: out, stage, scenes: SCENE_RELS };
}
function exportJs(file) {
  const d = exportData();
  require('fs').writeFileSync(file, '/* Mborevi Rape word pictures: made by tools/art/pics.js, drawn in a 100x100 box as ten layers (see tpCourse.pic) */\nwindow.__tpPics = ' + JSON.stringify(d.pics) + ';\n' +
    '/* the relations each scene\'s ref allows: a scene obj@rel@ref is drawn for each, and the place game shows them */\nwindow.__tpScenes = ' + JSON.stringify(d.scenes) + ';\n');
  const path = require('path'), fs = require('fs'), project = path.resolve(__dirname, '../../project');
  if (path.resolve(file) !== path.join(project, 'tp-pics.js')) return;
  const board = path.join(project, 'Scene.dc.html'), was = fs.readFileSync(board, 'utf8'), line = /^const OWN = .*;$/m;
  if (!line.test(was)) throw new Error('project/Scene.dc.html has no line «const OWN = …;» for its own pictures');
  fs.writeFileSync(board, was.replace(line, () => 'const OWN = ' + JSON.stringify(d.stage) + ';'));
  /* the riddles' drawings (tools/art/riddles.js), in the board that alone draws them */
  const riddles = path.join(project, 'Riddle.dc.html'), told = fs.readFileSync(riddles, 'utf8'), looks = /^const LOOKS = .*;$/m;
  if (!looks.test(told)) throw new Error('project/Riddle.dc.html has no line «const LOOKS = …;» for its drawings');
  fs.writeFileSync(riddles, told.replace(looks, () => 'const LOOKS = ' + JSON.stringify(require('./riddles.js').riddles(PICS)) + ';'));
  require('../files.js').write();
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
  { const d = exportData(); sb.__tpPics = Object.assign({}, d.pics, d.stage); }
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
