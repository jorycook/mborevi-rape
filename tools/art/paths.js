// Path tools for the word pictures (tools/art/pics.js): an SVG path read into absolute segments, moved and scaled,
// written back, flattened into points, and asked whether a point is inside its fill. The scenes use them to put two
// pictures in one: each part moved and scaled into its place, and the details of a part (eyes, cheeks, lines) hidden
// where a part drawn in front of it covers them, since the app draws every detail above every fill.
const n = (v) => +(+v).toFixed(1);

/* a path as subpaths of absolute segments: { x, y (the start), segs: [{ t: 'L'|'C'|'Q'|'A', ... , x, y }], closed } */
function parse(d) {
  const toks = String(d || '').match(/[a-zA-Z]|[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/g) || [];
  const subs = [];
  let i = 0, cmd = '', cx = 0, cy = 0, sx = 0, sy = 0, cur = null, lastC = null, lastQ = null;
  const num = () => { const v = +toks[i++]; if (!isFinite(v)) throw new Error('path: a number is missing in ' + d.slice(0, 80)); return v; };
  const open = () => { if (!cur) { cur = { x: cx, y: cy, segs: [], closed: false }; subs.push(cur); sx = cx; sy = cy; } };
  while (i < toks.length) {
    if (/[a-zA-Z]/.test(toks[i])) cmd = toks[i++];
    else if (!cmd) throw new Error('path: no command in ' + d.slice(0, 80));
    const rel = cmd === cmd.toLowerCase();
    const C = cmd.toUpperCase();
    if (C === 'Z') { if (cur) { cur.closed = true; cx = sx; cy = sy; } cur = null; lastC = lastQ = null; cmd = ''; continue; }
    if (C === 'M') {
      const x = num() + (rel ? cx : 0), y = num() + (rel ? cy : 0);
      cx = x; cy = y; cur = null; open();
      cmd = rel ? 'l' : 'L'; lastC = lastQ = null;
      continue;
    }
    open();
    if (C === 'L') { const x = num() + (rel ? cx : 0), y = num() + (rel ? cy : 0); cur.segs.push({ t: 'L', x, y }); cx = x; cy = y; lastC = lastQ = null; }
    else if (C === 'H') { const x = num() + (rel ? cx : 0); cur.segs.push({ t: 'L', x, y: cy }); cx = x; lastC = lastQ = null; }
    else if (C === 'V') { const y = num() + (rel ? cy : 0); cur.segs.push({ t: 'L', x: cx, y }); cy = y; lastC = lastQ = null; }
    else if (C === 'C' || C === 'S') {
      let x1, y1;
      if (C === 'S') { x1 = lastC ? 2 * cx - lastC[0] : cx; y1 = lastC ? 2 * cy - lastC[1] : cy; }
      else { x1 = num() + (rel ? cx : 0); y1 = num() + (rel ? cy : 0); }
      const x2 = num() + (rel ? cx : 0), y2 = num() + (rel ? cy : 0), x = num() + (rel ? cx : 0), y = num() + (rel ? cy : 0);
      cur.segs.push({ t: 'C', x1, y1, x2, y2, x, y }); lastC = [x2, y2]; lastQ = null; cx = x; cy = y;
    } else if (C === 'Q' || C === 'T') {
      let x1, y1;
      if (C === 'T') { x1 = lastQ ? 2 * cx - lastQ[0] : cx; y1 = lastQ ? 2 * cy - lastQ[1] : cy; }
      else { x1 = num() + (rel ? cx : 0); y1 = num() + (rel ? cy : 0); }
      const x = num() + (rel ? cx : 0), y = num() + (rel ? cy : 0);
      cur.segs.push({ t: 'Q', x1, y1, x, y }); lastQ = [x1, y1]; lastC = null; cx = x; cy = y;
    } else if (C === 'A') {
      const rx = num(), ry = num(), rot = num(), large = num(), sweep = num();
      const x = num() + (rel ? cx : 0), y = num() + (rel ? cy : 0);
      cur.segs.push({ t: 'A', rx: Math.abs(rx), ry: Math.abs(ry), rot, large: large ? 1 : 0, sweep: sweep ? 1 : 0, x, y }); cx = x; cy = y; lastC = lastQ = null;
    } else throw new Error('path: unknown command ' + cmd);
  }
  return subs;
}

/* subpaths back into a path */
function write(subs) {
  return subs.map((s) => 'M' + n(s.x) + ' ' + n(s.y) + s.segs.map((g) => {
    if (g.t === 'L') return 'L' + n(g.x) + ' ' + n(g.y);
    if (g.t === 'C') return 'C' + [g.x1, g.y1, g.x2, g.y2, g.x, g.y].map(n).join(' ');
    if (g.t === 'Q') return 'Q' + [g.x1, g.y1, g.x, g.y].map(n).join(' ');
    return 'A' + n(g.rx) + ' ' + n(g.ry) + ' ' + n(g.rot) + ' ' + g.large + ' ' + g.sweep + ' ' + n(g.x) + ' ' + n(g.y);
  }).join('') + (s.closed ? 'Z' : '')).join('');
}

/* a move: scale (s for both axes, or sx and sy; a negative one mirrors) about the origin, then shift by (tx, ty). An
   arc's radii follow the scale, and a mirror in one axis turns its sweep around; an arc turned by an angle cannot be
   scaled unevenly */
function move(subs, m) {
  const s = m.s === undefined ? 1 : m.s;
  const sx = m.sx === undefined ? s : m.sx, sy = m.sy === undefined ? s : m.sy, tx = m.tx || 0, ty = m.ty || 0;
  const P = (x, y) => [x * sx + tx, y * sy + ty];
  return subs.map((s) => {
    const [x, y] = P(s.x, s.y);
    return { x, y, closed: s.closed, segs: s.segs.map((g) => {
      const [X, Y] = P(g.x, g.y);
      if (g.t === 'L') return { t: 'L', x: X, y: Y };
      if (g.t === 'C') { const [a, b] = P(g.x1, g.y1), [c, d] = P(g.x2, g.y2); return { t: 'C', x1: a, y1: b, x2: c, y2: d, x: X, y: Y }; }
      if (g.t === 'Q') { const [a, b] = P(g.x1, g.y1); return { t: 'Q', x1: a, y1: b, x: X, y: Y }; }
      if (g.rot % 180 && Math.abs(sx) !== Math.abs(sy)) throw new Error('path: a turned arc scaled unevenly');
      return { t: 'A', rx: g.rx * Math.abs(sx), ry: g.ry * Math.abs(sy), rot: g.rot, large: g.large, sweep: sx * sy < 0 ? 1 - g.sweep : g.sweep, x: X, y: Y };
    }) };
  });
}

/* a turn by deg degrees about (cx, cy), clockwise as the screen shows it (a leg swung back or forward) */
function turn(subs, cx, cy, deg) {
  const a = (deg * Math.PI) / 180, co = Math.cos(a), si = Math.sin(a);
  const P = (x, y) => [cx + (x - cx) * co - (y - cy) * si, cy + (x - cx) * si + (y - cy) * co];
  return subs.map((s) => {
    const [x, y] = P(s.x, s.y);
    return { x, y, closed: s.closed, segs: s.segs.map((g) => {
      const [X, Y] = P(g.x, g.y);
      const o = Object.assign({}, g, { x: X, y: Y });
      if ('x1' in g) { const [a1, b1] = P(g.x1, g.y1); o.x1 = a1; o.y1 = b1; }
      if ('x2' in g) { const [a2, b2] = P(g.x2, g.y2); o.x2 = a2; o.y2 = b2; }
      if (g.t === 'A') o.rot = g.rot + deg;
      return o;
    }) };
  });
}

/* every point below y0 goes down by dy (legs made longer); a segment must not cross y0 with only one of its ends */
function lengthen(subs, y0, dy) {
  const f = (y) => (y > y0 ? y + dy : y);
  return subs.map((s) => ({ x: s.x, y: f(s.y), closed: s.closed, segs: s.segs.map((g) => {
    const o = Object.assign({}, g, { y: f(g.y) });
    if ('y1' in g) o.y1 = f(g.y1);
    if ('y2' in g) o.y2 = f(g.y2);
    return o;
  }) }));
}

/* an arc as its centre and angles (SVG 1.1, F.6.5) */
function arcCentre(x1, y1, g) {
  let rx = g.rx, ry = g.ry;
  const phi = (g.rot * Math.PI) / 180, co = Math.cos(phi), si = Math.sin(phi);
  const dx = (x1 - g.x) / 2, dy = (y1 - g.y) / 2;
  const x1p = co * dx + si * dy, y1p = -si * dx + co * dy;
  const lam = (x1p * x1p) / (rx * rx) + (y1p * y1p) / (ry * ry);
  if (lam > 1) { rx *= Math.sqrt(lam); ry *= Math.sqrt(lam); }
  let k = Math.sqrt(Math.max(0, (rx * rx * ry * ry - rx * rx * y1p * y1p - ry * ry * x1p * x1p) / (rx * rx * y1p * y1p + ry * ry * x1p * x1p)));
  if (g.large === g.sweep) k = -k;
  const cxp = (k * rx * y1p) / ry, cyp = (-k * ry * x1p) / rx;
  const cx = co * cxp - si * cyp + (x1 + g.x) / 2, cy = si * cxp + co * cyp + (y1 + g.y) / 2;
  const ang = (ux, uy, vx, vy) => { const a = Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy); return a; };
  const t1 = ang(1, 0, (x1p - cxp) / rx, (y1p - cyp) / ry);
  let dt = ang((x1p - cxp) / rx, (y1p - cyp) / ry, (-x1p - cxp) / rx, (-y1p - cyp) / ry);
  if (!g.sweep && dt > 0) dt -= 2 * Math.PI;
  if (g.sweep && dt < 0) dt += 2 * Math.PI;
  return { cx, cy, rx, ry, co, si, t1, dt };
}

/* a subpath as points, about every `step` units along it (its start first; a closed one does not repeat it) */
function points(s, step = 1) {
  const out = [[s.x, s.y]];
  let x = s.x, y = s.y;
  s.segs.forEach((g) => {
    let f;
    if (g.t === 'L') f = (t) => [x + (g.x - x) * t, y + (g.y - y) * t];
    else if (g.t === 'C') {
      const x0 = x, y0 = y;
      f = (t) => { const u = 1 - t; return [u * u * u * x0 + 3 * u * u * t * g.x1 + 3 * u * t * t * g.x2 + t * t * t * g.x, u * u * u * y0 + 3 * u * u * t * g.y1 + 3 * u * t * t * g.y2 + t * t * t * g.y]; };
    } else if (g.t === 'Q') {
      const x0 = x, y0 = y;
      f = (t) => { const u = 1 - t; return [u * u * x0 + 2 * u * t * g.x1 + t * t * g.x, u * u * y0 + 2 * u * t * g.y1 + t * t * g.y]; };
    } else {
      if (!g.rx || !g.ry || (g.x === x && g.y === y)) f = (t) => [x + (g.x - x) * t, y + (g.y - y) * t];
      else {
        const a = arcCentre(x, y, g);
        f = (t) => { const th = a.t1 + a.dt * t, px = a.rx * Math.cos(th), py = a.ry * Math.sin(th); return [a.co * px - a.si * py + a.cx, a.si * px + a.co * py + a.cy]; };
      }
    }
    /* about as many steps as the segment is long, measured roughly on 8 chords */
    let len = 0, p = [x, y];
    for (let k = 1; k <= 8; k++) { const q = f(k / 8); len += Math.hypot(q[0] - p[0], q[1] - p[1]); p = q; }
    const steps = Math.max(1, Math.ceil(len / step));
    for (let k = 1; k <= steps; k++) out.push(f(k / steps));
    x = g.x; y = g.y;
  });
  if (s.closed && out.length > 1) {
    const a = out[0], b = out[out.length - 1];
    if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 1e-6) out.pop();
  }
  return out;
}

/* is a point inside a filled path (its subpaths closed as a fill closes them; nonzero, or evenodd)? polys: the
   subpaths as points (points() of each) */
function inside(polys, x, y, evenodd) {
  let wind = 0, cross = 0;
  polys.forEach((pts) => {
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      if (a[1] <= y) { if (b[1] > y && (b[0] - a[0]) * (y - a[1]) - (x - a[0]) * (b[1] - a[1]) > 0) { wind++; cross++; } }
      else if (b[1] <= y && (b[0] - a[0]) * (y - a[1]) - (x - a[0]) * (b[1] - a[1]) < 0) { wind--; cross++; }
    }
  });
  return evenodd ? cross % 2 === 1 : wind !== 0;
}

/* the box of a path's points: [x0, y0, x1, y1] */
function box(subs) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  subs.forEach((s) => points(s, 2).forEach(([x, y]) => { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }));
  return [x0, y0, x1, y1];
}

/* a polyline with fewer points, none of them dropped further than tol from where it was (Ramer-Douglas-Peucker) */
function simplify(pts, tol) {
  if (pts.length < 3) return pts.slice();
  const keep = new Array(pts.length).fill(false);
  keep[0] = keep[pts.length - 1] = true;
  const stack = [[0, pts.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop();
    const [x1, y1] = pts[a], [x2, y2] = pts[b];
    const L = Math.hypot(x2 - x1, y2 - y1) || 1e-9;
    let worst = -1, at = -1;
    for (let i = a + 1; i < b; i++) {
      const d = Math.abs((x2 - x1) * (y1 - pts[i][1]) - (x1 - pts[i][0]) * (y2 - y1)) / L;
      if (d > worst) { worst = d; at = i; }
    }
    if (worst > tol) { keep[at] = true; stack.push([a, at], [at, b]); }
  }
  return pts.filter((p, i) => keep[i]);
}

/* the outline of several filled shapes taken as one (their union), traced on a grid of `step` units (marching
   squares) and simplified: one silhouette with no outline inside it, where the shapes drawn one over the other would
   show each one's outline. shapes: paths (as subpaths); returns subpaths of straight segments */
function union(shapes, step = 0.25, tol = 0.12) {
  const polys = shapes.map((subs) => subs.map((s) => points(s, 0.5)));
  const [x0, y0, x1, y1] = shapes.map(box).reduce((a, b) => [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])]);
  const X0 = x0 - 2 * step, Y0 = y0 - 2 * step;
  const W = Math.ceil((x1 - X0) / step) + 3, H = Math.ceil((y1 - Y0) / step) + 3;
  const grid = new Uint8Array(W * H);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const x = X0 + i * step, y = Y0 + j * step;
    grid[j * W + i] = polys.some((p) => inside(p, x, y)) ? 1 : 0;
  }
  const at = (i, j) => (i < 0 || j < 0 || i >= W || j >= H ? 0 : grid[j * W + i]);
  /* each cell's edges cut by the outline, as segments between edge midpoints, each with the inside on its left, so
     that they link up into loops (a hole goes round the other way, and stays a hole when filled). A midpoint is named
     by whole numbers (twice its place on the grid), so that the two cells beside it name it alike */
  const segs = new Map();
  const add = (a, b) => { segs.set(a[0] + ',' + a[1], { a, b }); };
  for (let j = -1; j < H; j++) for (let i = -1; i < W; i++) {
    const tl = at(i, j), tr = at(i + 1, j), br = at(i + 1, j + 1), bl = at(i, j + 1);
    const c = tl * 8 + tr * 4 + br * 2 + bl;
    if (c === 0 || c === 15) continue;
    const T = [2 * i + 1, 2 * j], R = [2 * i + 2, 2 * j + 1], B = [2 * i + 1, 2 * j + 2], L = [2 * i, 2 * j + 1];
    switch (c) {
      case 1: add(B, L); break;
      case 2: add(R, B); break;
      case 3: add(R, L); break;
      case 4: add(T, R); break;
      case 5: add(T, L); add(B, R); break;
      case 6: add(T, B); break;
      case 7: add(T, L); break;
      case 8: add(L, T); break;
      case 9: add(B, T); break;
      case 10: add(L, B); add(R, T); break;
      case 11: add(R, T); break;
      case 12: add(L, R); break;
      case 13: add(B, R); break;
      case 14: add(L, B); break;
    }
  }
  const loops = [];
  while (segs.size) {
    const first = segs.keys().next().value;
    let s = segs.get(first);
    segs.delete(first);
    const loop = [s.a];
    for (let guard = 0; guard < 1e7; guard++) {
      const k = s.b[0] + ',' + s.b[1];
      if (k === first) break;
      loop.push(s.b);
      s = segs.get(k);
      if (!s) break;
      segs.delete(k);
    }
    if (loop.length > 3) loops.push(loop.map(([u, v]) => [X0 + (u * step) / 2, Y0 + (v * step) / 2]));
  }
  return loops.map((ring0) => {
    /* the grid's steps smoothed away (each point moved towards its neighbours, twice) */
    let pts = ring0;
    for (let pass = 0; pass < 2; pass++) {
      pts = pts.map((p, k) => {
        const a = pts[(k + pts.length - 1) % pts.length], b = pts[(k + 1) % pts.length];
        return [(a[0] + 2 * p[0] + b[0]) / 4, (a[1] + 2 * p[1] + b[1]) / 4];
      });
    }
    /* a ring simplified in two halves, cut at its point furthest from its start, so that both ends are kept */
    let far = 0, best = -1;
    pts.forEach(([x, y], k) => { const d = Math.hypot(x - pts[0][0], y - pts[0][1]); if (d > best) { best = d; far = k; } });
    const ring = simplify(pts.slice(0, far + 1), tol).concat(simplify(pts.slice(far).concat([pts[0]]), tol).slice(1, -1));
    return { x: ring[0][0], y: ring[0][1], segs: ring.slice(1).map(([x, y]) => ({ t: 'L', x, y })), closed: true };
  });
}

/* do two filled paths share any of their inside? (looked for on a grid of `step` units where their boxes meet) */
function overlap(a, b, step = 0.5) {
  const ba = box(a), bb = box(b);
  const x0 = Math.max(ba[0], bb[0]), y0 = Math.max(ba[1], bb[1]), x1 = Math.min(ba[2], bb[2]), y1 = Math.min(ba[3], bb[3]);
  if (x0 > x1 || y0 > y1) return false;
  const pa = a.map((s) => points(s, 0.5)), pb = b.map((s) => points(s, 0.5));
  for (let y = y0; y <= y1; y += step) for (let x = x0; x <= x1; x += step) if (inside(pa, x, y) && inside(pb, x, y)) return true;
  return false;
}

/* a line as a thin filled band, w units wide, round at its ends (a stripe drawn in a fill-only slot); its sides keep
   no point closer than tol to the straight line through its neighbours */
function band(subs, w, tol = w / 20) {
  const out = [];
  subs.forEach((s) => {
    const pts = points(s, w / 4);
    if (pts.length < 2) return;
    let left = [], right = [];
    pts.forEach((p, k) => {
      const a = pts[Math.max(0, k - 1)], b = pts[Math.min(pts.length - 1, k + 1)];
      const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
      const nx = (-dy / L) * (w / 2), ny = (dx / L) * (w / 2);
      left.push([p[0] + nx, p[1] + ny]); right.push([p[0] - nx, p[1] - ny]);
    });
    left = simplify(left, tol); right = simplify(right, tol);
    /* one side, a half circle round the end, the other side back, a half circle round the start */
    const r = w / 2;
    const ring = left.concat(right.reverse());
    const cap = (x, y) => ({ t: 'A', rx: r, ry: r, rot: 0, large: 0, sweep: 0, x, y });
    out.push({ x: ring[0][0], y: ring[0][1], closed: true, segs: ring.slice(1).map(([x, y], k) => (k === left.length - 1 ? cap(x, y) : { t: 'L', x, y }))
      .concat([cap(ring[0][0], ring[0][1])]) });
  });
  return out;
}

module.exports = { parse, write, move, turn, lengthen, points, inside, box, overlap, simplify, union, band, n };
