// The riddles' pictures (3.º grado, unit 6, «Maravichu»): for each riddle, what it says, drawn word for word in a dark
// window, one drawing for each clue (a box of 100 x 100): whoever hides is round and friendly, of a colour that no skin
// has; nothing hurts; and what a line denies stands beside it with a red cross. And what it means, on a stage of
// 164 x 100 (from x -32 to 132) in three moments, one after another like the leaves of a flip book.
// Usage: tools/art/pics.js writes them into project/Riddle.dc.html, which draws them (exportJs); node tools/art/riddles.js
// OUT.html writes a sheet with all of them.
// A drawing is a list of layers, drawn in their order: [path, fill, colour of its line, width of its line, opacity].
const PATH = require('./paths.js');
const INK = '#2A1B3D', n = PATH.n;
const C = (x, y, r) => `M${n(x - r)} ${n(y)}a${n(r)} ${n(r)} 0 1 0 ${n(2 * r)} 0a${n(r)} ${n(r)} 0 1 0 ${n(-2 * r)} 0Z`;
const E = (x, y, rx, ry) => `M${n(x - rx)} ${n(y)}a${n(rx)} ${n(ry)} 0 1 0 ${n(2 * rx)} 0a${n(rx)} ${n(ry)} 0 1 0 ${n(-2 * rx)} 0Z`;
/* a star of k points: a burst of light, a small star */
const burst = (x, y, R, r, k, from = 0) => 'M' + Array.from({ length: 2 * k }, (_, i) => {
  const a = from + (Math.PI * i) / k, q = i % 2 ? r : R;
  return n(x + q * Math.cos(a)) + ' ' + n(y + q * Math.sin(a));
}).join('L') + 'Z';

/* how thick the ink is, in the units of the box: thicker in the small dark window */
let S = 1.7;
const f = (fill, d, w) => [[d, fill, INK, w || S]];
const line = (d, w, ink) => [[d, 'none', ink || INK, w || S]];
const flat = (fill, d, o) => [o ? [d, fill, 'none', 0, o] : [d, fill, 'none', 0]];
/* layers put elsewhere: scaled by k (kx, ky), turned by deg about the middle (0, 0), moved to (x, y); the ink keeps its
   width */
const put = (layers, { x = 0, y = 0, k = 1, kx, ky, deg = 0, ox = 0, oy = 0 }) => layers.map(([d, ...rest]) => {
  let p = PATH.parse(d);
  if (ox || oy) p = PATH.move(p, { s: 1, tx: -ox, ty: -oy });
  if (kx || ky || k !== 1) p = PATH.move(p, { sx: kx || k, sy: ky || k, tx: 0, ty: 0 });
  if (deg) p = PATH.turn(p, 0, 0, deg);
  return [PATH.write(PATH.move(p, { s: 1, tx: x + ox, ty: y + oy })), ...rest];
});
const all = (...parts) => [].concat(...parts);
/* a line of width w as a shape, so that one layer gives it its colour and its ink; shapes that overlap as one */
const rod = (d, w) => PATH.write(PATH.band(PATH.parse(d), w, 0.05));
const one = (...shapes) => PATH.write(PATH.union(shapes.map(PATH.parse), 0.1, 0.05));
/* white eyes with their pupils, looking (dx, dy) away from the middle */
const eyes = (xs, y, r, dx = 0, dy = 0, q = r * 0.46) => all(f('#FFF7EC', xs.map((x) => C(x, y, r)).join('')), flat(INK, xs.map((x) => C(x + dx, y + dy, q)).join('')),
  flat('#FFFFFF', xs.map((x) => C(x + dx + q * 0.4, y + dy - q * 0.4, q * 0.36)).join('')));

const SKIN = '#E2A877', NAIL = '#FCDCC4', PINK = '#FF8FAB', MOUTH = '#7A2E3B';

/* the places: a cloud in the sky; the hills with a small house, by day and by night */
const cloud = (x, y) => flat('#FFFFFF', `M${x} ${y}c1-7 12-8 14-2c7-1 9 8 2 10H${x - 1}c-6-1-5-8 1-8Z`);
const hills = (night) => all(f(night ? '#2F5F63' : '#8FCB7E', 'M-50 88C-26 64 14 64 38 78C62 62 102 62 150 86V120H-50Z'),
  line('M-22 88C-4 76 14 78 32 88M48 86C68 74 96 76 122 90', 1.8, night ? '#1E4347' : '#5A9E57'),
  f(night ? '#6B5A9E' : '#FFF0D2', 'M-20 74h18v15H-20Z'), f(night ? '#8E3B52' : '#E8463F', 'M-24.5 75L-11 64L2.5 75Z'), flat(night ? '#FFD34E' : '#8A5A3A', 'M-14.5 80h7v9h-7Z'));
const zz = (d, ink) => line(d, 2.4, ink);

/* the red «no» of the cards, on what a riddle says that somebody is not, or has not */
const no = (x, y, r = 8) => all([[C(x, y, r), '#E8463F', '#FFFFFF', 2]], line(`M${n(x - r * 0.38)} ${n(y - r * 0.38)}L${n(x + r * 0.38)} ${n(y + r * 0.38)}M${n(x + r * 0.38)} ${n(y - r * 0.38)}L${n(x - r * 0.38)} ${n(y + r * 0.38)}`, r * 0.36, '#FFFFFF'));
const PALE = '#CFC6FF';
/* (in the dark windows an arm grows out of its body: a line of ink under the body, a thinner one of colour over it) */
/* a whole cloud, about (x, y) */
const puff = (x, y, k, ink = PALE) => put(flat(ink, 'M-12 6C-18 7 -20 0 -15 -3C-15 -9 -9 -11 -6 -8C-4 -13 5 -14 7 -8C12 -10 17 -6 15 -1C20 1 18 8 12 6C10 9 3 9 1 7C-2 10 -10 10 -12 6Z'), { x, y, k });
/* the five petals of a small white flower, r from its middle to theirs */
const petals = (x, y, r = 3.4) => 'M' + [0, 1, 2, 3, 4, 5].map((i) => n(x + r * Math.sin(i * 1.2566)) + ' ' + n(y - r * Math.cos(i * 1.2566))).join(`A${n(r * 0.7)} ${n(r * 0.7)} 0 1 1 `) + 'Z';
/* an oval for what is scaled or turned: its radii a little short, so that it closes without a dent */
const oval = (x, y, rx, ry = rx) => `M${n(x - rx)} ${n(y)}a${n(rx * 0.95)} ${n(ry * 0.95)} 0 1 0 ${n(2 * rx)} 0a${n(rx * 0.95)} ${n(ry * 0.95)} 0 1 0 ${n(-2 * rx)} 0Z`;
/* a hand with its sleeve, one finger out to the left, its tip at (0, 0) */
const pointing = (x, y, k, deg = 0) => put(all(f('#FFB547', 'M44 -15H70V17H44Z'), f(SKIN, 'M2 -5.500H26C28 -13 36 -15 46 -13V15C36 18 27 15 25 9.500C21 9 20 6 21.500 5.500H2A5.500 5.500 0 0 1 2 -5.500Z'), line('M25 9.500h7M24.500 5.500h7M27 13.500h5', S * 0.6), flat(NAIL, 'M0 -2.800h5v5.200h-5q-2 -2.600 0 -5.200Z')), { x, y, k, deg });

const DRAW = {};

/* ---------- jetapa: «Ñapo'ẽramo hesápe / okaru.» The eyes that take fingers belong to a toy, a robot of tin: small
   children copy pictures, and no finger comes near a living eye here; then somebody of the same blue eats; the scissors
   with a finger in each ring, biting the paper ---------- */
DRAW.jetapa = {
  clues: 2,
  dark: (k) => {
    const BLUE = '#6EC6FF', TIN = '#C9CDE0', MASK = 'M-36 1C-36 -16 -22 -24 0 -24C22 -24 36 -16 36 1C36 18 22 27 0 27C-22 27 -36 18 -36 1Z';
    /* the eyes: two round holes with a white rim (the scissors have rings) */
    const holes = (x, y, r, q) => all(f('#FFF7EC', oval(-x, y, r) + oval(x, y, r)), f('#241A66', oval(-x, y, q) + oval(x, y, q), S * 0.8));
    if (k < 2) return all(f(TIN, 'M40 84H60V94H40Z'), f('#FF7A59', 'M12 106C12 93 24 90 50 90C76 90 88 93 88 106Z'),
      put(all(line('M-29 -24L-33 -37', 4), f('#FFD34E', oval(-34, -40, 5)), f(TIN, 'M-47 -8H-36V12H-47ZM36 -8H47V12H36Z'),
        f(BLUE, 'M-33 -25H33Q40 -25 40 -18V27Q40 34 33 34H-33Q-40 34 -40 27V-18Q-40 -25 -33 -25Z'), flat('#2F7FB8', [[-33.5, -18.5], [33.5, -18.5], [-33.5, 27.5], [33.5, 27.5]].map(([x, y]) => oval(x, y, 2.2)).join('')),
        holes(19, -1.5, 14, 10), f('#FFF7EC', 'M-19 19H19V28.5H-19Z', S * 0.8), line('M-9.5 19V28.5M0 19V28.5M9.5 19V28.5', S * 0.7),
        /* a hand from above, a finger in each eye */
        f(SKIN, 'M-24.3 1C-25 -13 -19 -27 -8 -35C-2 -43 8 -49 20 -49C31 -49 38 -43 38 -34C38 -25 33 -19.5 27.5 -21C24.8 -15 24.3 -8 24.3 1A5.2 5.2 0 0 1 13.9 1C13.9 -9 13 -15 9.5 -20C-2 -20 -13.9 -12 -13.9 1A5.2 5.2 0 0 1 -24.3 1Z'),
        f('#FFB547', 'M3 -46L36 -42L44 -80H-3Z')), { x: 50, y: 53, k: 0.92, deg: 2 }));
    const arms = 'M27 70Q8 74 12 81T23 85M60 68C70 71 78 86 86 84Q90 80 83 60';
    return all(f('#E9BF86', 'M-4 91H104V106H-4Z'), line(arms, 12.8), f(BLUE, 'M24 60C21 70 22 82 28 90H60C66 82 67 70 64 60Z'), line(arms, 7.2, BLUE),
      put(f(BLUE, MASK), { x: 44, y: 33, ky: 1.12, kx: 1 }), put(holes(15.5, -9, 12, 6.5), { x: 44, y: 33 }), flat('#FFFFFF', C(31, 21.5, 2.2) + C(62, 21.5, 2.2)),
      f(MOUTH, 'M25 37C32 39 56 39 63 37C64 51 56 58 44 58C32 58 24 51 25 37Z'), flat(PINK, 'M34 55C38 49 50 49 54 55C50 59 38 59 34 55Z' + E(15, 43, 4, 2.6) + E(73, 43, 4, 2.6)),
      f('#C9CDE0', 'M52 41C58 41 60 44 61 46L95 58L93 63L59 51C57 53 54 54 50 53C43 52 41 49 41 46C42 42 47 41 52 41Z'), flat('#FFD34E', 'M43 46C44 38 58 39 59 47C55 50 47 50 43 46Z'), f(BLUE, C(83, 59, 6.6)),
      f('#FFD34E', 'M28 80C30 71 38 75 44 71C51 68 57 73 61 80Z'), f('#FF7A59', 'M21 79H67C66 90 58 95 44 95C30 95 22 90 21 79Z'), f(BLUE, C(22, 82.6, 6.4)), line('M80.2 56.5l2.6 4.4M84 55.7l2.6 4.4M22.5 80.4h5M22.5 84.4h5', S * 0.6));
  },
  back: () => all(flat('#86CDBF', 'M-50 -20H150V120H-50Z'), line('M-50 -3H150M-50 97H150', 1.6, '#5FA99C')),
  /* all lies flat, seen from above: a page, and a child's scissors (round tips), their two empty rings like two eyes; a
     hand puts its thumb and a finger into them, and they open their mouth and take the page; and it is in two */
  stage: (m) => {
    const X = [74, 47, 26][m], Y = [47, 42, 42][m], open = [6, 12, 0.4][m], k = 0.92, q = (open * Math.PI) / 180;
    /* where the middle of a ring lies, seen from the screw */
    const rx = k * (38 * Math.cos(q) - 15 * Math.sin(q)), ry = k * (38 * Math.sin(q) + 15 * Math.cos(q));
    const half = (up, fill) => put(all(f('#FF5C8A', 'M-1 -6L27.2 5.8A14.2 14.2 0 1 1 23.8 14.4L-5 3Z' + C(38, 15, 8.6)), f(fill, 'M-46 1.5C-50.5 .5 -50.5 -4.5 -46.5 -6C-34 -10 -14 -11 3 -7L7 0L3 4Z')), { x: X, y: Y, kx: k, ky: up * k, deg: up * open });
    /* the hand, from the right: places seen from the thumb's ring (T), the finger's (F), the middle (W); three fingers
       are shut */
    const at = (y0) => (x, y) => `${n(X + rx + x)} ${n(Y + y0 + y)}`, T = at(-ry), F = at(ry), W = at(0);
    const hand = () => all(f(SKIN, `M${W(39, -8)}C${W(34, -22)} ${T(27, -7.5)} ${T(15, -6.5)}L${T(-4, -5.4)}A5.5 5.5 0 0 0 ${T(-4, 5.4)}L${T(10, 5)}C${T(21, 5)} ${F(21, -5)} ${F(10, -5)}L${F(-4, -5.4)}A5.5 5.5 0 0 0 ${F(-4, 5.4)}L${F(19, 6)}C${F(13.5, 6.5)} ${F(13.5, 14.5)} ${F(19.5, 14.5)}C${F(14.5, 15)} ${F(15, 22.5)} ${F(21, 22.5)}C${F(17.5, 23)} ${F(18, 29.5)} ${F(25, 29.5)}C${F(33, 29.5)} ${W(38, 38)} ${W(39, 26)}Z`),
      line(`M${F(19, 6)}h8M${F(19.5, 14.5)}h7M${F(21, 22.5)}h6`, 1.5), f('#5AB8FF', `M${W(37, -15)}H150V${n(Y + 33)}H${n(X + rx + 37)}C${W(39, 18)} ${W(39, 0)} ${W(37, -15)}Z`), line(`M${W(44, -15)}C${W(46, 0)} ${W(46, 18)} ${W(44, 33)}`, 1.5),
      /* (the far half of each ring, over the finger that has gone into it) */
      f('#FF5C8A', [T, F].map((p) => `M${p(0, -13.06)}A13.06 13.06 0 0 0 ${p(0, 13.06)}M${p(0, 7.91)}A7.91 7.91 0 0 1 ${p(0, -7.91)}`).join('')));
    const page = all(f('#FFFFFF', m < 2 ? `M-26 ${Y - 30}H17V${Y + 30}H-26Z` : 'M-25 2L18 -1L20 27L-23 30ZM-23 54L20 57L18 85L-25 82Z'),
      line(m < 2 ? `M-23 ${Y}h3m5 0h3m5 0h3m5 0h3m5 0h3` : 'M-20 26l3 -.2m5 -.35l3 -.2m5 -.35l3 -.2m5 -.35l3 -.2m5 -.35l3 -.2M-20 58l3 .2m5 .35l3 .2m5 .35l3 .2m5 .35l3 .2m5 .35l3 .2', 2.2, '#FF5C8A'));
    /* (the page is between the two blades) */
    return all(m === 1 ? half(-1, '#C9CDE0') : [], page, m === 1 ? [] : half(-1, '#C9CDE0'), half(1, '#E4E7F4'), flat(INK, C(X, Y, 2.6)), m ? hand() : []);
  },
};

/* ---------- manduvi: «Jajopy ipy'ápe / ha okapu.» A belly that is pressed, in a shirt much too tight, and the laugh
   that bursts the shirt: the buttons fly, and whoever laughs stays whole; the peanut whose belly two thumbs press, and
   that bursts open in two ---------- */
{
  /* the pod, about its middle, and the net on its skin */
  const POD = 'M0 -39C-13 -39 -20 -30 -18 -20C-16.5 -12 -14.5 -8 -17 -1C-25 14 -22 39 0 39C22 39 25 14 17 -1C14.5 -8 16.5 -12 18 -20C20 -30 13 -39 0 -39Z';
  const NET = 'M-6 -34C-11 -22 -5 -10 -8 0C-14 14 -11 28 -6 34M6 -34C11 -22 5 -10 8 0C14 14 11 28 6 34M-15 -28q4 2 7 1M-4 -30q4 1.5 8 0M8 -27q4 1 7 -1M-16 -17q4 2 8 1M-6 -19q6 2 12 0M8 -16q4 1 8 -1M-7 -7q7 2 14 0M-16 3q4 2.5 7 2M-8 7q8 2.5 16 0M10 5q4 .5 6 -2M-18.5 14.5q3 2 6.5 1.5M-11 19q11 3 22 0M12 16q3.5 .4 6.5 -1.5M-17 27q3 2 6 1.5M-8 30q8 2 16 0M11 28.5q3 .3 5.5 -1.5';
  const HUSK = '#F0CF93', pod = (at) => put(all(f(HUSK, POD), line(NET, 1.5, '#BD8D4E')), at);
  /* the same thing in two places that do not overlap, layer by layer */
  const twice = (layers, a, b) => { const B = put(layers, b); return put(layers, a).map((l, i) => [l[0] + B[i][0], ...l.slice(1)]); };
  /* one half of the pod, lying on its back like a boat: its net outside, its two hollows inside */
  const shell = () => all(f(HUSK, 'M-39 0C-39 22 -14 25 1 17C8 14.5 12 16.5 20 18C30 20 39 13 39 0C39 -7 30 -10 20 -9C12 -8 8 -7 1 -8C-14 -12 -39 -11 -39 0Z'), line('M-33 11C-24 20 -9 18 1 12.5C9 9 24 13.5 34 7M-24 11l-3 7M-12 11.5l-1 7M0 9l1 6M12 8.5l-1 6M23 9.5l2 6', 1.4, '#BD8D4E'),
    f('#FFF0CF', 'M-35 0C-35 -8 -14 -9 1 -5C8 -4 12 -5 20 -6C30 -7 35 -4.5 35 0C35 5 30 6.5 20 5.5C12 4.5 8 4 1 5.5C-14 9.5 -35 8 -35 0Z', 1.3), flat('#DDB578', E(-17, 1.5, 14, 4.6) + E(20, 1, 11, 3.6)));
  /* one of the two who lay in it, laughing */
  const seed = () => all(f('#D67A55', 'M0 -17C5 -17 12 -9 12 1C12 10 7 15 0 15C-7 15 -12 10 -12 1C-12 -9 -5 -17 0 -17Z'), line('M-7.5 -2.5q2.5 -4 5 0M2.5 -2.5q2.5 -4 5 0'), f(MOUTH, 'M-4.5 2.5h9q-.6 6.5 -4.5 6.5t-4.5 -6.5Z', 1.3), flat(PINK, E(-8, 3, 2.6, 1.7) + E(8, 3, 2.6, 1.7)));
  DRAW.manduvi = {
    clues: 2,
    dark: (k) => {
      const PLUMP = '#A6DB6B', SHIRT = '#5AB8FF', EDGE = '#D3ECFF', arms = 'M34 46C24 42 17 36 13 25M66 46C76 42 82 37 85 28', sleeves = 'M30 46L22 40.5M70 46L78 40.5';
      const who = all(line(arms, 11.8), f(PLUMP, C(13, 23.5, 6) + C(85, 26.5, 6)), line(arms, 6.2, PLUMP), line(sleeves, 15), f(PLUMP, E(38.5, 92, 10, 5.4) + E(61.5, 92, 10, 5.4)),
        f(PLUMP, 'M50 9C38 9 33 18 35 28C36 35 25 43 24 57C23 77 34 88 50 88C66 88 77 77 76 57C75 43 64 35 65 28C67 18 62 9 50 9Z', S + 0.1));
      const shorts = f('#E8605A', 'M26.5 72Q50 84 73.5 72C73 80 70 86 66 89H53L50 86L47 89H34C30 86 27 80 26.5 72Z');
      const laugh = all(line(sleeves, 9.4, SHIRT), line('M38.5 24q3.8 -5.5 7.6 0M53.9 24q3.8 -5.5 7.6 0'), f(MOUTH, 'M41.5 30Q50 33 58.5 30Q58.5 40.5 50 40.5Q41.5 40.5 41.5 30Z'), flat(PINK, E(50, 37.6, 4.6, 1.8) + E(39.2, 28.6, 2.2, 1.6) + E(60.8, 28.6, 2.2, 1.6)));
      const buttons = (at, z) => all(f('#FFF7EC', at.map(([x, y]) => C(x, y, 3.7 * z)).join(''), S * 0.8), line(at.map(([x, y]) => [-1, 1].map((a) => `M${n(x + a * z)} ${n(y - z)}h.1M${n(x + a * z)} ${n(y + z)}h.1`).join('')).join(''), 1.2 * z));
      /* the shirt is too short for the belly; then it is open, its edges and its collar apart, and no cloth is torn */
      return k < 2 ? all(who, shorts, f(SHIRT, 'M30.2 39.9C27.5 44.5 24.5 50 24 57C23.9 60 24 63 24.7 66Q50 77 75.3 66C76 63 76.1 60 76 57C75.5 50 72.5 44.5 69.8 39.9Q50 50 30.2 39.9Z'), laugh,
        f(EDGE, 'M50 45.5L39 42.5L42.5 51.5ZM50 45.5L61 42.5L57.5 51.5Z', S * 0.8), buttons([[50, 51.5], [50, 61], [50, 70.5]], 0.9), line('M61 52q4.5 7.5 0 15', S * 0.8), pointing(65, 59.5, 0.7))
        : all(flat('#FFD34E', 'M50 22L74 5L77 22L98 32L88 43L99 59L89 64L95 80L77 79L74 98L50 88L26 98L23 79L5 80L11 64L1 59L12 43L2 32L23 22L26 5Z'), who, flat('#DDF5B5', E(50, 61, 18, 16)), shorts,
          f(SHIRT, 'M37 43Q33 42 30 40C23 46 13 53 6 63C5 67 5 70 6.5 73Q15 79 24 77C26 66 31 54 37 43ZM63 43Q67 42 70 40C77 46 87 53 94 63C95 67 95 70 93.5 73Q85 79 76 77C74 66 69 54 63 43Z'), laugh,
          line('M31.8 51C27.5 59 24.2 66 22.6 74M68.2 51C72.5 59 75.8 66 77.4 74', 2.2, EDGE), f(EDGE, 'M41 43.5L30.5 39.5L31.5 50ZM59 43.5L69.5 39.5L68.5 50Z', S * 0.8), buttons([[93, 45], [6.5, 46], [88, 89]], 1.4));
    },
    back: () => all(flat('#FFEFCF', 'M-50 -20H150V120H-50Z'), f('#86CDBF', 'M-50 74H150V120H-50Z'), line('M-24 81H-12M44 96H57M108 86H122', 1.4, '#5FA99C')),
    /* the peanut lies on the table; two hands press its belly with their thumbs, as one opens it (lying: a fist round
       one that stands would be rude), and it cracks; its halves fall apart, and the two who lay in it jump out */
    stage: (m) => {
      const two = (d) => d + PATH.write(PATH.move(PATH.parse(d), { sx: -1, sy: 1, tx: 100, ty: 0 }));
      return m === 0 ? all(flat('#5FA99C', E(50, 87, 40, 5.4)), pod({ x: 50, y: 67, deg: 86, k: 1.06 }))
        : m === 1 ? all(f(SKIN, two('M-16 60C-16 42 -6 31 8 26L24 20.5C34 18 37 31 27 34L31 52H-12Z')), pod({ x: 44, y: 47, deg: 90, k: 1.02 }), line('M51.5 30.5l-3.5 6l5 5l-4.5 6l5 5.5l-4 6'), line('M50 17v-8M36 14l-4 -6M64 14l4 -6', 2.2),
          f(SKIN, two('M-27 112C-29 90 -27 70 -19 58C-13 49 -5 45.5 4 46L35.5 42.5C46.5 42 47.5 57 37.5 59L18 64.5C11 71 8 86 8 112Z')), flat(NAIL, two('M34 45.5h4.5q5.5 5 0 9H34q-2.5 -4.5 0 -9Z')), f('#5AB8FF', two('M-40 91L12 94V120H-40Z')))
          : all(f('#FFD34E', burst(52, 38, 39, 28, 13, -0.08)), twice(shell(), { x: 6.5, y: 76, deg: -13, k: 0.86 }, { x: 96, y: 76, deg: 13, k: 0.86 }), twice(seed(), { x: 36, y: 33, deg: -14, k: 1.1 }, { x: 67, y: 38, deg: 12, k: 1.1 }));
    },
  };
}

/* ---------- chipa: «Peteĩ kuñataĩ sa'yju / oike kotýpe / ha osẽ hova pytã.» A girl of the pale yellow of dough, three
   times: she stands; she goes into her room, where her bed is; she comes out, and her whole face is red (nothing else
   there is); the chipa that goes into the clay oven and comes out baked ---------- */
{
  /* a ring of dough on its piece of banana leaf, seen from the front, with small cuts round its hole: pale, half baked,
     or baked; it gets a face, under the hole, only when it is out (nobody with a face goes into an oven) */
  const roll = (x, y, k, how) => put(all(f('#6DB36B', 'M-35 -3H35L42 22L38 26H-38L-42 22Z'), line('M-35.5 9h3M-38 17h8M35.5 9h-3M38 17h-8', 1.4, '#3F8A4A'),
    f(['#FBEBC4', '#F7D48C', '#F0A848'][how], 'M-34 0C-34 -14 -20 -21 0 -21C20 -21 34 -14 34 0C34 14 20 21 0 21C-20 21 -34 14 -34 0Z'), f(['#CDAE72', '#B9772E', '#9A5520'][how], how < 2 ? E(0, -3.5, 13.5, 5) : E(0, -5.5, 14, 5)),
    line('M-29 -4q3 -1.5 5 .5M-23 -11.5q3 1 3.5 3.5M-9 -17q1.5 2 .5 4.5M9 -17q-1.5 2 -.5 4.5M23 -11.5q-3 1 -3.5 3.5M29 -4q-3 -1.5 -5 .5' + (how < 2 ? 'M-23 9.5q2.5 -2.5 5.5 -2M-9 14.5q.5 -3 3 -4.5M9 14.5q-.5 -3 -3 -4.5M23 9.5q-2.5 -2.5 -5.5 -2' : ''), 1.8, ['#DDBE82', '#DFA24C', '#C67F2E'][how]),
    how < 2 ? [] : all(flat('#F2604D', E(-20, 8.5, 5, 3.6) + E(20, 8.5, 5, 3.6)), line('M-10.5 6.5h.1M10.5 6.5h.1', 4.8), line('M-5.5 11q5.5 5 11 0'))), { x, y, k });
  /* the oven's mouth */
  const DOOR = 'M19 62V42C19 26 33 15 50 15C67 15 81 26 81 42V62Z';
  DRAW.chipa = {
    clues: 3,
    dark: (k) => {
      /* (the yellow of raw dough: «sa'yju» is yellow as well as pale; a cream near to skin would say nothing) */
      const HAIR = '#6B4527', DOUGH = '#FFE88F', DRESS = '#8E6BE0', BLUE = '#5AB8FF';
      /* her feet at (0, 38); one foot goes before the other in 2 (we see its sole) and in 3 */
      const girl = (x, y, z) => put(all(f(DOUGH, ['M-10 14V34H-4V14ZM4 14V34H10V14Z', 'M-10 14V33H-4V14ZM4 14L5 28H11L10 14Z', 'M-10 14L-11 33H-5L-4 14ZM5 14L6.5 28H12L10.5 14Z'][k - 1]),
        f(BLUE, ['M-13.5 38C-14 32 -9 31 -7 31C-4 31 -1.5 33 -1.5 38ZM13.5 38C14 32 9 31 7 31C4 31 1.5 33 1.5 38Z', oval(-7, 35, 5.4, 4) + oval(8.5, 31.5, 4.4, 5.4), oval(-8, 35.5, 6.4, 5) + oval(9.5, 30, 5.4, 4.2)][k - 1]),
        f(DOUGH, 'M-12.2 -3.7L-20.4 6.9A4.2 4.2 0 1 0 -16 10.3L-7.8 -.3ZM12.2 -3.7L20.4 6.9A4.2 4.2 0 1 1 16 10.3L7.8 -.3Z' + (k === 2 ? 'M-6 -14H6V-3H-6Z' : '')), f(DRESS, oval(-10, -3, 5.4, 5) + oval(10, -3, 5.4, 5)), f(DRESS, 'M-8 -7Q0 -3 8 -7L11 2L17 17Q0 22 -17 17L-11 2Z', S + 0.1),
        f(HAIR, 'M-13 -21C-22 -23 -29 -17 -28 -7L-21 -7C-22 -13 -19 -15 -12 -14ZM13 -21C22 -23 29 -17 28 -7L21 -7C22 -13 19 -15 12 -14Z'),
        /* (from behind, her nape between the two halves of her hair: a head, and no brown ball) */
        k === 2 ? all(f(HAIR, 'M-16.5 -22C-18 -43 18 -43 16.5 -22C16 -15 12 -11 7.5 -12Q0 -17.5 -7.5 -12C-12 -11 -16 -15 -16.5 -22Z', S + 0.1), line('M4 -33Q10 -31.5 11.5 -26', S * 0.7, '#A5744A'), f(BLUE, 'M0 4L-8 -.5V8.5ZM0 4L8 -.5V8.5ZM0 4L-5 15H-1ZM0 4L5 15H1Z', S * 0.6))
          : all(f(k < 3 ? DOUGH : '#F2705A', oval(0, -20, 15.5, 14.5)), f(HAIR, 'M-16.5 -18C-19 -42 19 -42 16.5 -18C13 -26 8 -30 3 -31C-1 -27 -10 -26 -16.5 -18Z'), flat(INK, oval(-6, -18, 2.3, 2.8) + oval(6, -18, 2.3, 2.8)),
            k < 3 ? line('M-4.5 -12.5q4.5 4 9 0', S * 0.9) : all(flat('#DB4438', oval(-9.4, -13, 2.8, 2) + oval(9.4, -13, 2.8, 2)), f(MOUTH, 'M-5 -13.5q5 1.5 10 0q0 5.4 -5 5.4t-5 -5.4Z', S * 0.7)), flat('#FFFFFF', oval(-5.2, -19.2, 1) + oval(6.8, -19.2, 1))),
        flat('#FFFFFF', petals(k === 2 ? -11.5 : 11.5, -31.5)), flat('#FFD34E', oval(k === 2 ? -11.5 : 11.5, -31.5, 2.3)), f(BLUE, 'M-24.5 -6L-31 -9.5V-1.5ZM-24.5 -6L-18 -9.5V-1.5ZM24.5 -6L31 -9.5V-1.5ZM24.5 -6L18 -9.5V-1.5Z', S * 0.6)), { x, y, k: z });
      /* a room through its open door: a picture on the wall, a ball; when she is out, she stands before the door's knob */
      const room = () => all(flat('#6A5BB0', 'M-4 -4H104V104H-4Z'), flat('#54459A', 'M-4 88H104V104H-4Z'), f('#A9713B', 'M16 89V9H95V89ZM16 9L7.5 7V93L16 89Z'), f('#E9E2FF', 'M22 89V15H89V89Z'), flat('#EBC27E', 'M23.4 76H87.6V87.7H23.4Z'), k < 3 ? flat(INK, C(10.5, 58, 1.7)) : [],
        f('#FFFFFF', 'M66 25H83V41H66Z', S * 0.7), flat('#FFB547', C(74.5, 33, 3.6)), f('#5FC98B', C(76, 74, 7), S * 0.7));
      return k === 1 ? all(flat('#4B3C9A', C(50, 50, 46)), girl(50, 57, 1.1)) : k === 2 ? all(room(), girl(40, 54, 0.88)) : all(room(), girl(35, 56, 1.06));
    },
    /* the clay oven of the yard, warm: the embers are swept out before the chipa goes in, so none are seen */
    back: () => all(flat('#BFE6FF', 'M-40 -8H140V108H-40Z'), cloud(-22, 10), cloud(106, 20), f('#EFD09B', 'M-40 57H140V110H-40Z'), f('#C9784A', 'M-2 62C-4 24 18 -2 50 -2C82 -2 104 24 102 62Z'), line('M17 20q5 3 10 1M68 8q6 3 11 1M88 36q5 2 9 0M5 41q4 2 8 0', 1.5, '#8F4A28'),
      f('#6A2B1B', DOOR), flat('#9A4323', 'M26 61C26 46 36 36 50 36C64 36 74 46 74 61Z'), f('#A9583A', 'M-10 61H110V72H-10Z'), line('M12 61V72M36 61V72M64 61V72M88 61V72', 1.5, '#7C3A26')),
    /* the dough on the wooden shovel, its handle towards us; inside, in the glow; and out again, golden, with a face */
    stage: (m) => {
      const shovel = all(f('#C98A52', 'M22 64H78C84 64 88 67 90 72L93 81C95 86 92 90 86 90H67C63 90 61 92 61 95L62 120H38L39 95C39 92 37 90 33 90H14C8 90 5 86 7 81L10 72C12 67 16 64 22 64Z'), line('M45.5 95v14M54.5 97v12', 1.4, '#9A6234'));
      return m === 1 ? all(f('#E0662E', DOOR), flat('#FFB04F', 'M23 61C23 42 34 30 50 30C66 30 77 42 77 61Z'), roll(50, 46, 0.56, 1), line('M38 32c-3-3 3-5 0-9M50 29c-3-3 3-5 0-9M62 32c-3-3 3-5 0-9', 2, '#FFE9B8'))
        : m ? all(shovel, roll(50, 62, 0.84, 2), line('M35 36c-3-4 3-6 0-11M50 33c-3-4 3-6 0-11M65 36c-3-4 3-6 0-11', 2, '#FFFFFF')) : all(shovel, roll(50, 65, 0.74, 0));
    },
  };
}

/* ---------- karréta: «Inambi rehe oguatáva.» Somebody in the field who walks on their ears; the ox cart that comes, a
   wheel at each side as a face has its ears, and then goes by on them ---------- */
{
  DRAW['karréta'] = {
    clues: 1,
    dark: () => {
      /* a rabbit whose two long ears bend down to the grass and walk there, a shoe on each, one step up; the rest of it
         hangs between them and rides along, its feet off the ground */
      const FUR = '#D8CBFF', paws = 'M43 65L33.5 60.5M57 65L66.5 60.5M45.5 72L44 77M54.5 72L56 77', ears = 'M47 26C46 14 38 5 27 6C12 7 7 22 7 40C7 56 10 68 13 80H23C25 70 27 56 26 42C25.5 32 27 22 32 22C36 22 38 26 40 31ZM53 26C54 14 62 5 73 6C88 7 93 22 93 38C93 50 90 60 87 69H77C75 61 73 52 74 42C74.5 32 73 22 68 22C64 22 62 26 60 31Z';
      return all(flat('#3E7F63', 'M-4 91Q24 88 50 90T104 89V104H-4Z'), flat('#2E6450', E(50, 94.5, 14, 2)), line('M40 100.5l-2 -4.5M43 100.5l1 -5.5M66 99l-2 -4.5M69 99l1 -5.5M83 95l-2 -4M86 95l1 -4.5', 2, '#8FCB7E'), f(FUR, ears), flat('#FF8FB4', 'M37 14C26 9 14 18 14 38C14 52 16 64 18 74C20 64 21 54 20 41C19 27 26 17 37 14ZM63 14C74 9 86 18 86 37C86 48 84 57 82 64C80 56 79 50 80 41C81 27 74 17 63 14Z'),
        f('#E8463F', 'M11 77H25V84C31 84 35 87 35 91H11ZM75 66H89V73C95 73 98 76 98 80H75Z'), line(paws, 8.6), f(FUR, E(41.8, 79, 5.4, 3.8) + E(58.2, 79, 5.4, 3.8)), f(FUR, E(50, 67, 11.5, 10), S + 0.1), line(paws, 3.4, FUR), flat('#FFFFFF', E(50, 68, 6.4, 6)),
        f(FUR, 'M50 21C63 21 71 28 71 40C71 52 62 59 50 59C38 59 29 52 29 40C29 28 37 21 50 21Z', S + 0.1), flat(INK, C(41, 37, 3.4) + C(59, 37, 3.4)), flat('#FFFFFF', C(42.2, 35.7, 1.2) + C(60.2, 35.7, 1.2) + E(50, 49, 10, 6)), f('#FFFFFF', 'M47 51H53V55H47ZM50 51V55', S * 0.5), f('#FF6C9A', 'M46.5 42.5H53.5L50 46.5Z', S * 0.6),
        line('M50 46.5V49M43.5 50q3.5 2.5 6.5 -1q3 3.5 6.5 1', S * 0.8), flat(PINK, E(35.5, 45, 3.2, 2.2) + E(64.5, 45, 3.2, 2.2)), line('M71 71h-3.5M71 77h-3.5', 2.4, PALE));
    },
    back: () => all(flat('#BFE6FF', 'M-40 -8H140V108H-40Z'), flat('#8FCB7E', 'M-33 58C-12 46 12 50 34 56C62 44 96 46 133 60V101H-33Z'), f('#E3B27C', 'M-40 76H140V110H-40Z'), line('M-24 95H-4M30 97H54M88 95H112', 1.6, '#B9824A')),
    /* the cart from the front: a face, a wheel for each ear, a load of sugar cane; then it goes by behind its yoke of
       two oxen, a palm before it, and the palm behind it: it has come a long way */
    stage: (m) => {
      const RIM = '#A8683A', WOOD = '#E9BE7C', POST = '#B9773F', LEAF = '#6DB04E', CANE = '#CBE07A';
      /* the canes, lying: [height, left end, right end, half their width]; a joint here and there, a pale cut end */
      const canes = (at) => f(CANE, at.map(([y, a, b, r]) => `M${a} ${n(y - r)}H${b}a${r} ${r} 0 0 1 0 ${2 * r}H${a}a${r} ${r} 0 0 1 0 ${-2 * r}Z`).join(''));
      if (!m) {
        const both = (d) => d(11) + d(89);
        return all(f(RIM, both((x) => E(x, 60, 13.5, 28)) + 'M14 57H86V64H14Z'), f(WOOD, both((x) => E(x, 60, 8.5, 21))), line(both((x) => `M${x} 39V81M${x - 7} 48L${x + 7} 72M${x + 7} 48L${x - 7} 72`)), flat(INK, both((x) => E(x, 60, 3, 5))),
          f(LEAF, 'M-1 26C-13 19 -19 26 -22 38C-16 31 -10 30 -2 33ZM1 12C-10 4 -19 8 -24 19C-17 14 -9 14 0 19Z'), canes([[29.6, 1, 101, 3.4], [22.4, 6, 105, 3.4], [15.2, 2, 99, 3.4], [8, 9, 96, 3.4]]), line('M16 26.6v6M60 26.6v6M89 26.6v6M44 19.4v6M80 19.4v6M15 12.2v6M57 12.200v6M88 12.2v6M42 5v6M80 5v6'), flat('#FBFFE4', [[101.6, 29.6], [105.6, 22.4], [99.6, 15.2], [96.6, 8]].map(([x, y]) => E(x, y, 1.4, 2)).join('')),
          f(POST, 'M26 0h5v36h-5ZM69 0h5v36h-5Z'), f(WOOD, 'M20 35H80V68Q80 71 77 71H23Q20 71 20 68Z'), eyes([39.5, 60.5], 48, 6.4, 0, 0.6, 3), f(MOUTH, 'M40.5 58h19q-1 8.5 -9.5 8.5t-9.5 -8.5Z'), flat(PINK, E(30, 59, 4.2, 2.8) + E(70, 59, 4.2, 2.8)));
      }
      const X = m === 1 ? 8 : 25, Q = m === 1 ? 119 : -19, at = (d) => PATH.write(PATH.move(PATH.parse(d), { s: 1, tx: X, ty: 0 })), sp = m === 1 ? 10 : 34;
      const spoke = [0, 60, 120].map((a) => { const q = ((a + sp) * Math.PI) / 180, c = 13.5 * Math.cos(q), d = 13.5 * Math.sin(q); return `M${n(-c)} ${n(69 - d)}L${n(c)} ${n(69 + d)}`; }).join('');
      /* an ox, the near one or the far one; its legs in step: near fore, near hind, far fore, far hind */
      const ox = (d, far) => PATH.write(PATH.move(PATH.parse(d), { s: 0.7, tx: X + (far ? 61 : 47), ty: far ? 64.5 : 69 })), [nf, nh, ff, fh] = m === 1 ? [26, -29, 13, -13] : [16, -19, 26, -30];
      const body = (a, b) => `M-23 -12C-14 -15 -2 -14 8 -14C16 -14 21 -15 26 -17C30 -22 38 -21 41 -14C44 -10 48 -6 48 -1C48 4 43 6 38 4C35 3 33 2 31 1C30 8 27 12 22 13L${a} 27H${a - 9}L11 14C3 16 -6 16 -12 14L${b + 9} 27H${b}L-23 10C-28 2 -28 -8 -23 -12Z`;
      const HORNS = 'M33 -18C24 -18 20 -26 25 -34C26 -29 30 -25 35 -24ZM38 -18C47 -18 51 -26 46 -34C45 -29 41 -25 36 -24Z', DOTS = C(36, -11, 2.2) + C(44, -2.6, 1.6);
      return all(f(LEAF, put([['M1 -24C-5 -32 -11 -30 -14 -23C-8 -26 -4 -25 1 -24C-4 -22 -8 -17 -7 -11C-4 -17 -1 -21 1 -24C3 -20 6 -16 10 -13C10 -19 6 -23 1 -24C6 -26 12 -26 16 -22C13 -30 6 -32 1 -24Z']], { x: Q, y: 66, k: 0.75 })[0][0] + at('M-24 3C-31 -2 -35 2 -37 11C-32 7 -29 6 -24 10ZM-24 14C-32 11 -36 17 -37 27C-33 20 -29 19 -24 21Z')),
        canes([[6.5, X - 28, X + 23, 3], [13, X - 30, X + 25, 3], [19.5, X - 28, X + 23, 3]]), f(WOOD, at('M-23 25H23V50Q23 52 21 52H-21Q-23 52 -23 50Z')), f('#B98458', ox(body(nf - 2, nh + 3), 1)),
        f(POST, at('M-19 -1h4.5v27h-4.5ZM-2.2 -1h4.5v27h-4.5ZM14.5 -1h4.5v27h-4.5Z' + rod('M19 48L66 54', 4)) + `M${Q - 1} 76C${Q} 62 ${Q} 56 ${Q} 49h2.500c-.5 7 .5 13 1.500 27Z`), f('#FFFFFF', ox(HORNS, 1)),
        f('#CDB592', ox(`M-17 6L${fh} 27H${fh + 8}L-6 6ZM10 6L${ff - 8} 27H${ff}L20 6Z`)), f('#F3E0BF', ox(body(nf, nh))), f(POST, at(rod('M61 60L79 51', 5))), f('#FFFFFF', ox(HORNS)),
        f(RIM, at(C(0, 69, 19))), f(WOOD, at(C(0, 69, 13.6))), line(at(spoke + 'M-9 3.5v6M8 10v6M-10 16.5v6') + ox('M-26 -6q-6 6 -4 17')), eyes([X - 9, X + 9], 34.5, 5.4, 0.4, 0.4, 2.6), flat('#FFFFFF', E(X + 23, 6.5, 1.2, 1.7) + E(X + 25, 13, 1.2, 1.7) + E(X + 23, 19.5, 1.2, 1.7) + cloud(90, 13)[0][0]),
        flat(INK, C(X, 69, 3.4) + ox(DOTS) + ox(DOTS, 1)), f(MOUTH, at('M-6 41.5h12q-.6 5.5 -6 5.5t-6 -5.5Z'), 1.3), flat(PINK, E(X - 16.5, 42, 3.4, 2.3) + E(X + 16.5, 42, 3.4, 2.3)));
    },
  };
}

/* ---------- lembu: «Oveve, ha ndaha'éi guyra. / Omburea, ha ndaha'éi tóro. / Oyvyjo'o, ha ndaha'éi tatu.» Somebody
   round and merry who flies, who roars for joy, who digs; and below, small, whom it is not, with the red «no»: a bird,
   a bull, an armadillo; the beetle that flies, that hums, that digs ---------- */
{
  const HARD = '#6A4FA6', LIGHT = '#8F72C2', LEG = '#A58AD6', WING = '#E4F4FF';
  /* the beetle from the side, its feet at (0, 0), looking to the right: it roars, or it digs with its two front legs.
     Its shell is high and round, with the seam where it opens: a flat dark one would be a cockroach */
  const legs = (d) => all(line(d, 5.6), line(d, 2.6, LEG));
  const DOME = 'M-33 -9C-38 -28 -24 -45 -7 -45C9 -45 19 -34 19 -20V-8C3 -4 -20 -4 -33 -9Z', SEAM = 'M15 -36C2 -42 -24 -36 -33 -13', GLOSS = 'M-22 -20C-18 -26 -12 -29 -6 -30C-11 -26 -15 -22 -17 -16C-20 -16 -22 -17 -22 -20Z';
  const front = (how) => all(f(LIGHT, 'M11 -40C23 -42 32 -33 33 -21C33 -13 31 -9 27 -8L15 -8C19 -18 18 -30 11 -40Z'), put(all(line('M32 -31C31 -38 35 -42 41 -41M39 -32C41 -38 46 -40 51 -37', 2.4), f(LIGHT, C(36, -20, 13)),
    how === 'roar' ? all(line('M28 -23q3 -5 6 0M38 -23q3 -5 6 0', 2), f(MOUTH, 'M30 -17C35 -20 43 -20 47.5 -17C48 -10 43 -7 38.5 -7C34 -7 30 -11 30 -17Z'), flat(PINK, 'M34 -10C36 -13 42 -13 44.5 -10C42 -7.6 36 -7.6 34 -10Z' + E(27.5, -16.5, 2.8, 1.9)))
      : all(eyes([31.4, 42.2], -23, 5, 1.1, how === 'dig' ? 1.2 : 0.2, 2.5), f(MOUTH, 'M33 -15.5h9q-.5 5 -4.5 5t-4.5 -5Z', 1.3), flat(PINK, E(27.5, -16.5, 2.8, 1.9) + E(46.2, -16.5, 2.2, 1.8)))), { ox: 26, oy: -16, deg: how === 'roar' ? -14 : 0 }));
  const bug = (at, how) => put(all(legs('M8 -8L12 -3L11 0M-10 -8L-8 -3L-11 0' + (how === 'dig' ? 'M27 -9L44 -2L57 -12l6 -2M57 -12l1 -6' : 'M25 -9L30 -4L30 0')), f(HARD, DOME), line(SEAM, 2), flat('#A58AD6', GLOSS), front(how),
    legs('M-1 -8L1 -2L-3 1M-20 -8L-21 -2L-26 1' + (how === 'dig' ? 'M21 -8L34 3L48 0l6 -4M48 0l7 1' : 'M17 -8L22 -3L21 1'))), at);
  /* in flight its shell stands open like a lid, one half behind the other, and the thin wings come out under it */
  const lid = (d, deg) => PATH.write(PATH.turn(PATH.parse(d), 14, -32, deg));
  const fly = (at) => put(all(f(WING, 'M8 -30C-6 -58 -34 -76 -46 -66C-52 -54 -28 -32 4 -26Z'), f('#7B5FB5', lid(DOME, 62)),
    f(LIGHT, 'M-31 -10C-32 -22 -14 -27 10 -29L18 -8C4 -2 -26 -2 -31 -10Z'), f(WING, 'M10 -27C-10 -46 -52 -50 -61 -34C-63 -20 -28 -14 6 -20Z'), line('M-6 -28C-20 -34 -36 -37 -50 -33M-10 -22C-22 -26 -34 -26 -46 -24', 1.3, '#9CC4E8'),
    f(HARD, lid(DOME, 40)), line(lid(SEAM, 40), 2), flat('#A58AD6', lid(GLOSS, 40)), front(''), legs('M22 -9L29 -2L25 4M6 -7L8 2L2 6M-13 -6L-15 3L-22 5')), at);
  /* clods of earth, each round (x, y), about r wide to every side */
  const clods = (at) => f('#C98A4E', at.map(([x, y, r], i) => put([[i % 2 ? 'M-4 0C-4 -3 -1 -5 2 -4C5 -3 5 1 3 3C1 5 -4 4 -4 0Z' : 'M-4 -2C-2 -5 3 -4 4 -1C5 2 2 4 -1 4C-5 4 -6 0 -4 -2Z']], { x, y, k: r / 4 })[0][0]).join(''), 1.4);
  /* whom it is not, about the middle of a box of 36, in the colours one knows them by: a bird on the wing, a bull that
     roars, an armadillo in its bands */
  const NOT = [
    () => all(f('#3FA7F5', 'M12 -1L21 -7L20 5L12 4ZM-1 -5C-3 -12 -7 -16 -13 -18C-13 -11 -10 -6 -6 -3Z', 2), f('#FFB547', 'M-12 -4L-23 2L-11 6.5Z', 2), f('#6EC6FF', oval(0, 1, 15, 9.5), 2), f('#3FA7F5', 'M-3 2C-5 -8 2 -18 14 -22C15 -16 14 -12 12 -8C12 -4 10 0 6 4C2 6 -2 5 -3 2Z', 2), flat(INK, oval(-9, -1.5, 1.9))),
    () => all(f('#F2E6C9', 'M-6 -9C-14 -8 -18 -13 -16 -20C-12 -15 -8 -14 -2 -13.5H2C8 -14 12 -15 16 -20C18 -13 14 -8 6 -9Z', 2), f('#A9683A', 'M-8 -6C-12 -9 -17 -8 -19 -4C-15 -1 -11 -1 -8 -2ZM8 -6C12 -9 17 -8 19 -4C15 -1 11 -1 8 -2Z', 2), f('#A9683A', 'M-9 -7C-9 -13 9 -13 9 -7C9 -2 8 2 10 7C10 14 6 18 0 18C-6 18 -10 14 -10 7C-8 2 -9 -2 -9 -7Z', 2),
      f(MOUTH, 'M-6.5 7H6.5C6.5 13 4 16 0 16C-4 16 -6.5 13 -6.5 7Z', 1.6), flat(PINK, oval(0, 13.6, 3.4, 1.7)), f('#FBE0C6', oval(0, 4.2, 9.8, 4.4), 2), line('M-5.6 2.6l1.4 1.6M5.6 2.6l-1.4 1.6', 2), flat('#FFFFFF', oval(-4.4, -4.6, 2.8, 3) + oval(4.4, -4.6, 2.8, 3)), flat(INK, oval(-3.8, -4.2, 1.8, 2) + oval(3.8, -4.2, 1.8, 2))),
    () => all(f('#E0B79C', 'M-7 5V12H-1V5ZM9 5V12H15V5ZM17 2L29 9L16 8.5ZM-9 -4C-16 -4 -20 1 -25 5C-25 9 -17 9 -9 9Z', 2), f('#E0B79C', 'M-10 -3C-14 -7 -14 -12 -11 -13C-7 -12 -6 -7 -7 -3Z', 2), f('#B9A39A', 'M-10 8.5C-10 -6 -4 -14 5 -14C14 -14 20 -6 20 8.5Z', 2), line('M-9 3H19M-3 -8.5V8M2.5 -13V8M8 -13V8M13.5 -9.5V8', 1.7, '#5B4032'), flat(INK, oval(-17, 2.4, 1.6)))
  ];
  const not = (i, x, y, k, dx, dy) => all(put(NOT[i](), { x, y, k }), no(x + dx, y + dy, 7.5));
  DRAW.lembu = {
    clues: 3,
    dark: (k) => {
      /* in the air, the wings on its back; its fists at its hips, so loud that one sees it; its spade in a hole, the
         earth beside it (whom it is not keeps apart: in the ground, the armadillo would be dug out) */
      const SOME = '#A992F0', BODY = 'M0 -23C11 -23 18 -14 18 -2C18 12 11 21 0 21C-11 21 -18 12 -18 -2C-18 -14 -11 -23 0 -23Z';
      const some = (x, y, limbs, feet, side) => all(line(limbs, 9.4), f(SOME, feet), put(f(SOME, BODY), { x, y }), line(limbs, 3.8, SOME), flat('#CDBFFA', E(x + side, y + 11, 9.5, 7.5)));
      return k === 1 ? all(puff(16, 89.5, 0.8), puff(84, 9.5, 0.54), f('#E4F4FF', 'M36 50C22 50 4 42 3 25C2 11 18 8 26 19C32 28 35 40 36 50ZM56 50C70 50 88 42 89 25C90 11 74 8 66 19C60 28 57 40 56 50Z'), line('M31 43C26 34 20 26 13 21M61 43C66 34 72 26 79 21', S * 0.6, '#9CC4E8'),
        some(46, 37, 'M41 54L39 65M51 54L53 65M31 46L23 53M61 46L69 53', E(37.5, 67, 5.4, 4) + E(54.5, 67, 5.4, 4) + C(22.5, 53.5, 4.4) + C(69.5, 53.5, 4.4), 0), eyes([38.8, 53.2], 30, 6.8, 0.6, 1, 3.1), f(MOUTH, 'M40 40q6 2 12 0q0 7 -6 7t-6 -7Z', S * 0.8), flat(PINK, E(33.5, 40, 2.8, 1.9) + E(58.5, 40, 2.8, 1.9)),
        line('M8 61q3 6 9 8M84 61q-3 6 -9 8', 2.6, PALE), not(0, 55, 88, 0.86, 30.5, -0.5))
        : k === 2 ? all(some(28, 38, 'M22 56V70M34 56V70M14 43Q0 49 13 57M42 43Q56 49 43 57', E(20, 73, 6, 4) + E(36, 73, 6, 4), 3), f(SOME, C(15, 56, 4.4) + C(41, 56, 4.4)), line('M15 27q4 -5 8 0M29 26.5q4 -5 8 0'), f(MOUTH, E(33, 40, 9.5, 8.6)), flat(PINK, E(34, 44.8, 5.2, 2.5) + E(16, 36, 3, 2)),
          line('M54 28q4 7 0 14M63 21q7 14 0 28M72 14q10 21 0 42', 3.8, '#FFD34E'), not(1, 66, 78, 1.06, 21, 8))
          : all(f('#C98A4E', 'M1 60C1 53 14 51 34 51H64C84 51 95 54 95 60C95 68 78 71 48 71C16 71 1 68 1 60Z'), line('M9 66l-1.5 -5M12 67l1 -6M38 69l-1.5 -5M41 69l1 -6', 2, '#4F9A54'), f('#5A3018', oval(58, 60, 12, 4.6)), f('#E0A25E', 'M69 59C70 51 74 49 77 45C80 41 84 43 85 47C90 50 92 55 93 59ZM70 34l5 -2.5l3.5 4l-2.5 4.5l-5.5 -.5ZM83 32l4.5 -1.5l2.5 3.5l-2 4l-4.5 -.8Z', S * 0.8),
            some(24, 29, 'M17 47V55M31 47V55M39 33L49 20M39 41L52 37', E(15.5, 58, 6, 4) + E(32.5, 58, 6, 4), 2.5), eyes([18.4, 32.4], 22, 6.8, 1.6, 1.8, 3.1), f(MOUTH, 'M20 32q6 2 12 0q0 7 -6 7t-6 -7Z', S * 0.8), flat(PINK, E(12.8, 32, 2.8, 1.9)),
            f('#F2C27A', 'M45 9L57 7L58 12L54.5 12.5L59.5 46L54 47L49 13.5L46 14Z', S * 0.8), f('#C9CDE0', 'M50 47L65 45L67 62Q59 66.5 52 63.5Z'), f(SOME, C(51, 20, 5) + C(54, 36.5, 5)), not(2, 53, 87, 0.9, 34, 0));
    },
    back: () => all(flat('#BFE6FF', 'M-40 -8H140V108H-40Z'), cloud(-23, 11), flat('#8FCB7E', 'M-33 66C-10 60 20 62 50 66C80 70 110 64 133 62V101H-33Z'), f('#C98A4E', 'M-40 80H140V110H-40Z'), line('M-22 90h5M4 96h5M84 92h5M112 88h5', 2, '#A06A38')),
    /* it flies; it roars, for joy, and one sees the sound leave its mouth; it digs a pit, seen as if cut open, and the
       earth flies up from its front legs (from behind it, or in a heap on the grass, it would be dung) */
    stage: (m) => {
      const waves = 'M95 55.5A20 20 0 0 1 100 71M103 48A31 31 0 0 1 111 72M111 40.5A42 42 0 0 1 122 73';
      return m === 0 ? all(flat('#A06A38', E(55, 90, 25, 3.4)), fly({ x: 60, y: 65, deg: -10 }), line('M-22 60q9 1 16 -4M-18 71q10 1 18 -5', 2, '#6E9CCB'))
        : m === 1 ? all(flat('#A06A38', E(33, 90, 42, 3.6)), bug({ x: 30, y: 88, k: 1.2 }, 'roar'), line(waves, 5.4), line(waves, 2.4, '#FFD34E'))
        : all(flat('#C98A4E', 'M-46 50H146V110H-46Z'), flat('#8FCB7E', 'M-46 48C-20 44 20 46 50 47C90 48 120 45 146 46V55C120 54 90 57 50 56C20 55 -20 53 -46 57Z'), f('#8A5A32', 'M0 51C6 58 10 66 20 71C38 78 56 84 70 92C80 96 92 97 101 93L100 88L107 83L104 76L111 70L108 62L115 57L114 51'),
          bug({ x: 40, y: 75, deg: 16 }, 'dig'), clods([[108, 40, 4.6], [120, 28, 3.4], [98, 25, 4.2], [110, 14, 5], [124, 10, 2.8], [94, 8, 3]]));
    },
  };
}

/* ---------- kuarahy: «Ko'ẽvo opu'ã / ha pyhare oke.» Somebody who gets up, and who sleeps, with the hour in the window;
   the sun behind the hills ---------- */
{
  /* a sky, wider than the stage; and the other colours that it has further down, each from its height on */
  const sky = (top, ...low) => all(flat(top, 'M-50 -20H150V120H-50Z'), ...low.map(([ink, y]) => flat(ink, `M-50 ${y}H150V120H-50Z`)));
  /* a bed, and a window with the first light of the day in it, or the night; whoever lies there gets up, or sleeps (the
     morning's wall is light: with a dark one, both would be night at a glance) */
  const room = (dawn) => {
    const PYJAMA = '#5AB8FF', arms = 'M22 68C14 62 9 51 9 38M42 68C50 62 55 52 56 40';
    const head = (x, y, deg) => put(all(f('#F0B98D', C(0, 0, 15)), dawn ? all(flat(INK, C(-5, -1, 2.2) + C(6, -1, 2.2)), f(MOUTH, 'M-4.5 4h10q-.6 6.5 -5 6.5t-5 -6.5Z')) : line('M-9 0q3 3 6 0M3 0q3 3 6 0M-3 7q3 2 6 0'),
      flat(PINK, E(-9, 5, 2.6, 1.7) + E(10, 5, 2.6, 1.7)), f('#8E7BE0', dawn ? 'M-15 -5C-16 -19 -5 -27 6 -26C11 -25.5 14 -22 14 -17L12 -14C14 -11 15 -8 15 -5C6 -9 -6 -9 -15 -5Z' : 'M-15 -5C-14 -18 8 -22 15 -5C6 -9 -6 -9 -15 -5ZM12 -13C20 -14 24 -8 23 -2'), f('#FFF7EC', dawn ? C(12.5, -18, 3.4) : C(23, 1, 3.2))), { x, y, deg });
    return all(dawn ? all(flat('#FFE3B0', 'M-4 -4H104V90H-4Z'), flat('#D99A5B', 'M-4 88H104V104H-4Z')) : [], f(dawn ? '#FFFFFF' : '#CDBBF7', 'M67 10H95V40H67Z'), flat(dawn ? '#FFA98A' : '#1E1460', 'M70.5 13.5H91.5V36.5H70.5Z'), dawn ? all(flat('#FFE08A', 'M70.5 23H91.5V36.5H70.5Z'), flat('#6E9E7A', 'M70.5 32Q76 28 81 31T91.5 30V36.5H70.5Z')) : flat('#FFE7A3', burst(75.5, 21, 3.4, 1.5, 5) + burst(86, 29, 3.4, 1.5, 5) + burst(87, 19, 2.4, 1, 5)), line('M81 13.5V36.5', 2, dawn ? '#FFFFFF' : '#CDBBF7'),
      f('#8A5A3A', 'M4 50H11V91H4ZM89 66H96V91H89Z'),
      dawn ? all(line(arms, 12), f(PYJAMA, 'M18 84C18 67 23 61 32 61C41 61 46 67 46 84Z'), line(arms, 6.4, PYJAMA), f('#F0B98D', C(9, 34, 5.6) + C(56.5, 36, 5.6)), head(32, 45, 0)) : all(f('#FFFFFF', 'M12 78V62C11 52 14 47 20 48C28 46 40 46 46 49C53 48 54 56 52 64V78Z'), head(28, 60, -8), zz('M46 32h7l-7 7h7M57 22h5l-5 5h5', '#FFF7EC')),
      f('#E8605A', dawn ? 'M11 78C30 72 60 74 89 76V88H11Z' : 'M11 77C32 71 62 68 89 73V88H11Z'), line(dawn ? 'M12 84C36 80 64 82 88 84' : 'M12 83.5C36 78.5 64 78 88 81', 2.2, '#FFC2B8'));
  };
  /* the sun with its rays (rays: where they point), all of them inside the picture; asleep they are shorter, but they
     stay: a round face without rays, at night, would be the moon */
  const sun = (x, y, rays, asleep) => put(all(line(rays.map((a) => { const q = (a * Math.PI) / 180, [r, R] = asleep ? [25, 30] : [26, 33]; return `M${n(r * Math.cos(q))} ${n(r * Math.sin(q))}L${n(R * Math.cos(q))} ${n(R * Math.sin(q))}`; }).join(''), 5.4, '#FF9A2E'), f('#FFB547', C(0, 0, 20)),
    asleep ? line('M-11 -1q3.5 3.5 7 0M4 -1q3.5 3.5 7 0M-3.5 6q3.5 2.5 7 0') : all(flat(INK, C(-7, -3, 2.8) + C(7, -3, 2.8)), f(MOUTH, 'M-5.5 3.5h11q-1 6.5 -5.5 6.5t-5.5 -6.5Z')), flat(PINK, E(-13, 4, 3.2, 2) + E(13, 4, 3.2, 2))), { x, y });
  DRAW.kuarahy = {
    clues: 2, dark: (k) => room(k === 1),
    back: () => all(sky('#BFE6FF'), cloud(-14, 20), cloud(100, 34), hills(false)),
    /* it gets up behind a hill, in the red of the morning; it is high, over the day of the background; and at night it
       sleeps behind the other hill, in the last light of the evening */
    stage: (m) => (m === 0 ? all(sky('#FFB39C', ['#FFC8A0', 26], ['#FFDFA8', 50]), sun(24, 52, [180, 225, 270, 315, 0]), hills(false)) : m === 1 ? sun(50, 32, [0, 45, 90, 135, 180, 225, 270, 315])
      : all(sky('#2A1E68', ['#4B2F78', 24], ['#84427E', 43], ['#C9617A', 59]), flat('#FFE7A3', [[-20, 12, 5], [6, 5, 4], [66, 3, 3.6], [122, 10, 4.6]].map(([x, y, r]) => burst(x, y, r, r * 0.43, 5, -Math.PI / 2)).join('')), sun(88, 53, [180, 212, 244, 270, 296, 328, 0], true), hills(true), zz('M34 34h9l-9 9h9M22 17h7l-7 7h7', '#FFF7EC'))),
  };
  /* jasy: «Ñu hovy mbytépe, / kesu pehẽngue.» (3.º grado's unit 3 told it): a blue field, and in its middle a piece of
     cheese; then the field is the sky at night, a star for each flower, and the cheese is the moon in the same place */
  const tufts = (at, ink, w) => line(at.map(([x, y]) => `M${x - 2} ${y}l-3 -7M${x} ${y}v-9M${x + 2} ${y}l3 -7`).join(''), w, ink);
  const cheese = (x, y, k) => put(all(f('#FFC93C', 'M-28 1H28V20H-28Z'), f('#FFE48C', 'M-28 1L12 -19C21 -15 27 -8 28 1Z'), flat('#E39A2C', E(-13, 10, 4.2, 3.6) + E(5, 13, 5, 4.2) + E(19, 7, 3.2, 2.8) + E(11, -7.4, 4.2, 2.2))), { x, y, k });
  /* a palm of the open country (mbokaja), its foot at (x, y) */
  const palm = (x, y, k, ink = '#2F57B8') => put(all(line('M0 4C1 -8 -1 -16 1 -24', 5.6), line('M0 4C1 -8 -1 -16 1 -24', 2.2, ink), f(ink, 'M1 -24C-5 -32 -11 -30 -14 -23C-8 -26 -4 -25 1 -24C-4 -22 -8 -17 -7 -11C-4 -17 -1 -21 1 -24C3 -20 6 -16 10 -13C10 -19 6 -23 1 -24C6 -26 12 -26 16 -22C13 -30 6 -32 1 -24Z')), { x, y, k });
  /* where the flowers of the field stand, and in their place the stars (none near the roof of the third moment) */
  const FLOWERS = [[-20, 25], [6, 11], [-21, 60], [1, 47], [92, 13], [118, 24], [96, 49], [121, 53], [10, 85], [73, 87], [109, 87]];
  DRAW.jasy = {
    clues: 1,
    /* the field of that unit, but blue: round hills, a leafy tree, a fence, blades of grass all over (smooth blue, with
       a wavy edge and a palm, would be the sea); the cheese lies in its middle, with grass before its foot */
    dark: () => {
      const clump = (x, y) => put(f(INK, 'M-7 0C-7 -4 -9 -7 -12 -9C-7 -10 -4 -7 -3 -4C-4 -9 -3 -13 0 -16C3 -13 4 -9 3 -4C4 -7 7 -10 12 -9C9 -7 7 -4 7 0Z'), { x, y, k: 0.9 })[0][0];
      const blades = (at) => at.map(([x, y]) => `M${x - 1.5} ${y}l-2 -5M${x + 1.5} ${y}l2 -5`).join(''), WOOD = '#E9C79A';
      return all(flat('#FFE9CF', 'M-4 -4H104V70H-4Z'), puff(26, 15, 0.86, '#FFFFFF'), f('#9C6A45', 'M77 26H83V44H77Z', S * 0.8), f('#5DB35F', 'M66 23C61 16 66 8 73 9C76 2 88 3 89 10C97 11 98 21 92 25C86 31 73 31 66 23Z', S * 0.8),
        f('#9DBEFA', 'M30 62C44 38 78 32 108 48V80H30Z'), f('#7FA9F5', 'M-8 62C2 36 38 32 62 60V80H-8Z'), f(WOOD, 'M-6 57H106V60.5H-6Z', S * 0.6), f(WOOD, [8, 26, 44, 62, 80, 97].map((x) => `M${x - 2.2} 68v-15l2.2 -2.4l2.2 2.4v15Z`).join(''), S * 0.6 + 0.1),
        f('#4C84EA', 'M-6 70C20 60 80 60 106 70V108H-6Z'), line(blades([[17, 49], [34, 49.5], [71, 48], [90, 49.5], [7, 81], [18, 77], [82, 76], [93, 81], [11, 91], [89.5, 91], [50, 100]]), 2.2, '#1F4FB0'), cheese(50, 73, 0.86), f('#2F62C9', clump(28, 97) + clump(72, 97), 1.8));
    },
    /* the night, a star in the place of each flower of the field */
    back: () => all(flat('#2A2C84', 'M-50 -20H150V120H-50Z'), flat('#FFE7A3', FLOWERS.map(([x, y], i) => `M${x} ${y - 7}` + (i % 3 ? 'l1.7 4.8 5.1 .1-4.1 3.1 1.5 4.9-4.2-2.9-4.2 2.9 1.5-4.9-4.1-3.1 5.1-.1Z' : 'l2 5.7 6.1 .1-4.9 3.7 1.8 5.9-5-3.5-5 3.5 1.8-5.9-4.9-3.7 6.1-.1Z')).join(''))),
    /* the field, seen from above, half a cheese in its middle; then the field has become the night, and the cheese the
       half moon in the same place, its holes too; then the moon looks down on a house */
    stage: (m) => {
      const X = 51, Y = 47, R = 30, tx = 0.866 * R, ty = 0.5 * R, H = 14, D = `M${n(X - tx)} ${n(Y + ty)}A${R} ${R} 0 0 1 ${n(X + tx)} ${n(Y - ty)}Z`;
      const holes = (at) => at.map(([x, y, r]) => E(X + x, Y + y, r, r * 0.86)).join('');
      if (!m) {
        /* tufts of grass, dark ones and light ones, all over the field (rows of blades would be waves, or ice) */
        const grass = (at) => at.map(([x, y]) => `M${x - 5} ${y}q-1-5-7-7q7 0 8 4q0-6-3-10q6 3 6 8q0-6 3-11q2 6 0 11q2-5 7-7q-4 5-4 8q3-3 8-3q-6 2-7 7q-6 2-11 0Z`).join('');
        const side = `v${H}A${R} ${R} 0 0 0 ${n(X - tx)} ${n(Y + ty + H)}L${n(X + tx)} ${n(Y - ty + H)}V${n(Y - ty)}Z`;
        return all(flat('#6F9BEA', 'M-50 -20H150V120H-50Z'), flat('#4A78D2', grass([[-7, 5], [70, 1], [120, 7], [-26, 42], [15, 32], [102, 38], [-8, 74], [91, 71], [36, 98], [127, 78]]) + 'M25 76L34 80L86 49V34L77 32Z'),
          flat('#A3C6FF', grass([[-28, 8], [34, 6], [104, 6], [-9, 38], [126, 40], [11, 65], [110, 71], [-20, 84], [53, 93], [91, 93]])),
          f('#F2A93B', `M${n(X - R)} ${Y}${side}`), f('#FFC93C', `M${n(X - tx)} ${n(Y + ty)}v${H}L${n(X + tx)} ${n(Y - ty + H)}v${-H}Z`), f('#FFE48C', D), flat('#E3A12F', holes([[-17, -5, 5.2], [-6, -19, 4.4], [2, -7, 3.8], [15, -15, 3.2], [-12, 15.5, 4.2], [6, 5, 3.4], [18, -2.5, 2.6]])),
          flat('#FFFFFF', FLOWERS.map(([x, y]) => `M${x - 2} ${n(y - 2.8)}a3.5 3.5 0 1 1 4 0a3.5 3.5 0 1 1 1.3 3.9a3.5 3.5 0 1 1-3.3 2.4a3.5 3.5 0 1 1-3.3-2.4a3.5 3.5 0 1 1 1.3-3.9Z`).join('')), line(FLOWERS.map(([x, y]) => `M${x} ${y}h.1`).join(''), 5.4, '#FFC93C'));
      }
      const moon = all(flat('#3D41A3', C(49, 39, 37)), f('#FFE9A8', D), flat('#EBC76B', holes(m < 2 ? [[-17, -5, 5.2], [-6, -19, 4.4], [2, -7, 3.8], [15, -15, 3.2]] : [[-5, -22, 3.6], [15, -15, 3], [-23, 1, 2.8]])));
      return m < 2 ? moon : all(moon, flat(INK, C(35.5, 38, 2.9) + C(50, 32.5, 2.9)), line('M40 44q6.5 2.5 8.5 -3.5', 2), flat(PINK, E(33, 45.5, 3.4, 2.4) + E(56, 37, 3.4, 2.4)),
        f('#2F5F63', 'M-50 90C-24 73 20 71 50 82C80 72 118 72 150 88V120H-50Z'), f('#6B5A9E', 'M97 70.5h20v16H97Z'), f('#8E3B52', 'M92 71.5L107 59L122 71.5Z'), f('#FFD34E', 'M103 75h8v7h-8Z'));
    },
  };
}

/* ---------- pandórga: «Ndaipepói ha oveve, / huguái ha ndaha'éi mymba.» Somebody round who flies above the clouds as
   heroes do, and has no wings; then it shows its own long tail, and is no animal (a dog, its tail up); the kite on its
   string, higher at every pull ---------- */
{
  DRAW['pandórga'] = {
    clues: 2,
    dark: (k) => {
      /* a tail as a cat has it, ringed, from the small of its back (thick and pointed, it would be a leaf or a horn) */
      const SOME = '#6FD6C5', DARK = '#36A392', TAIL = 'M46 42C38 57 12 61 10 44C9 32 23 32 21 18', limbs = k === 1 ? 'M67 25L80 12M73 41L88 32M42 51L31 59M50 56L41 67' : 'M54 50V57M70 50V57M79 38L88 32M47 23L40 16';
      const who = (x, y, feet, look) => all(line(limbs, 9.6), f(SOME, feet), f(SOME, C(x, y, 21)), line(limbs, 4, SOME), eyes([x - 7, x + 9], y - 5, 7.2, look, 1.4, 3.3), f(MOUTH, `M${x - 7} ${y + 6}q8 2.5 16 0q0 9 -8 9t-8 -9Z`, S * 0.8), flat(PINK, E(x - 14.5, y + 5, 3, 2) + E(x + 16, y + 5, 2.6, 2)));
      return k === 1 ? all(puff(20, 88, 0.84), puff(19, 17, 0.62), line('M3 71C11 77 22 74 21 66C20 59 10 60 12 68C14 73 21 74 28 71', 2.6, PALE), who(54, 37.5, C(81.5, 10.5, 5.4) + C(90, 30.8, 5.4) + 'M24 61C22.6 57 24.4 53.8 27.2 53.9C30.2 54 33 59 33.2 62.5C33.2 65.5 31.5 66.7 29.5 66.2C27 65.6 25 64 24 61ZM34 70C32.6 66 34.4 62.8 37.2 62.9C40.2 63 43 68 43.2 71.5C43.2 74.5 41.5 75.7 39.5 75.2C37 74.6 35 73 34 70Z', 1.6),
          put(all(f('#FFFFFF', 'M-1.5 6C-1 -4 -7 -11 -20 -13C-23 -9 -22 -5 -18 -3C-21 0 -19 4 -15 4C-16 8 -12 10 -9 8.5C-7 11 -3 10 -1.5 6ZM1.5 6C1 -4 7 -11 20 -13C23 -9 22 -5 18 -3C21 0 19 4 15 4C16 8 12 10 9 8.5C7 11 3 10 1.5 6Z', 2), line('M-18 -3C-14 -3 -11 -4 -9 -6M-15 4C-11 4 -8 2 -6 0M18 -3C14 -3 11 -4 9 -6M15 4C11 4 8 2 6 0', 1.6)), { x: 61.5, y: 87, k: 0.82 }), no(87, 87.5, 7.5))
        : all(line(TAIL, 13.6), line(TAIL, 8, SOME), line('M37.1 53.9L34.8 49.7M25 57.5L24.7 52.7M13.7 54.7L16.3 50.8M7.8 40.3L12.5 41.1M13.2 31.1L16.7 34.4', 4, DARK), line('M21.5 21.5L21 18', 8, DARK), who(62, 30, E(52, 59, 5.4, 4) + E(72, 59, 5.4, 4) + C(90, 30, 5) + C(38.5, 14.5, 5), -2.4),
          put(all(f('#D9A066', 'M-22 -6C-22 -9 -19 -10 -17 -10C-16 -14 -11 -16 -7 -14C-4 -12 -4 -8 -3 -6C2 -7 8 -7 12 -5C15 -7 14 -12 17 -16C21 -21 28 -20 28 -14C28 -10 24 -10 22.5 -13C21 -9 21 -4 17 1C17 4 17 8 17.5 14H12L11 6H-1L-2 14H-7.5L-8 3C-10 2 -11 0 -12 -2C-16 -1 -22 -1 -22 -6Z', 2), f('#8C5A3C', 'M-9 -14C-4 -15 -1 -9 -4 -3C-8 -3 -9 -8 -9 -14Z', 2), flat(INK, C(-14, -8.5, 1.4) + C(-21, -7, 1.9))), { x: 50, y: 86 }), no(87, 87, 7.5));
    },
    back: () => all(flat('#BFE6FF', 'M-40 -8H140V108H-40Z'), cloud(108, 12), flat('#8FCB7E', 'M-33 78C-10 68 22 70 50 76C80 82 108 74 133 70V101H-33Z'), line('M-27 92q4 -5 8 0M37 91q4 -5 8 0M66 94q4 -5 8 0', 1.6, '#5A9E57')),
    /* the word's own kite: low over the grass, its tail still on the ground; then in the air; then high, far and small.
       Its tail is a string with three bows (a thick band would be a worm, and it is no animal's). The child looks up at
       it, one hand before the other on its string */
    stage: (m) => {
      const [x, y, deg, k] = [[34, 48, 8, 0.8], [22, 28, -6, 0.72], [5, 16, -13, 0.6]][m];
      /* the kite about the place where its sticks cross: there the string is tied; its tail hangs from the lower tip */
      const part = (layers) => put(layers, { x, y, k, deg }), bow = ([bx, by, turn]) => put([['M0 0L-7 -4.8Q-8.5 0 -7 4.8ZM0 0L7 -4.8Q8.5 0 7 4.8Z']], { x: bx, y: by, deg: turn })[0][0];
      const [tail, bows] = m ? ['M-23.5 33.5C-26 43 -36 46 -36 56C-36 66 -28 68 -29 78C-29.5 84 -32 87 -35 90', [[-33.3, 47.8, 35], [-32.7, 66.1, -32], [-30.5, 84, 24]]]
        : ['M-23.5 33.5C-31 41 -40 34 -49 39C-57 43 -62 47 -72 41', [[-36.1, 37.2, -87], [-52.1, 40.6, 76], [-67.4, 43.2, -80]]];
      /* the two hands; a sleeve runs from shoulder to elbow to hand (the near one begins inside the shirt) */
      const A = [[86, 62], [85, 54], [84, 44]][m], B = [[93, 69], [93, 62], [93, 54]][m];
      const far = `M104 67Q${['96 68', '95 64', '94 58'][m]} ${A.join(' ')}`, near = `Q${['103 80', '102 77', '101 71'][m]} ${B.join(' ')}`;
      return all(part(all(line(tail, 1.8, '#5C4E86'), f('#FF7FA3', bows.map(bow).join(''), 1.3), f('#E8463F', 'M15.5 -22L0 0L-23 -16Z'), f('#FFD34E', 'M15.5 -22L23 16L0 0Z'), f('#5AB8FF', 'M0 0L23 16L-23.5 33.5Z'), f('#6DB36B', 'M-23 -16L0 0L-23.5 33.5Z'))),
        line(`M${x} ${y}Q${n((x + A[0]) / 2 + 2)} ${n((y + A[1]) / 2 + (m ? 7 : 12))} ${A.join(' ')}L${B.join(' ')}`, 1.6, '#5C4E86'), line(far, 9), line(far, 5.6, '#FF7A59'),
        f('#5F5A78', 'M100 78H118L123 93H113L109 86L105 93H95Z'), f('#E8463F', 'M94 91.5h12v6h-16q-.5 -6 4 -6ZM112 91.5h12v6h-16q-.5 -6 4 -6Z'), f('#FF7A59', 'M101 66C102 60 117 60 118 67L120 82H99Z'),
        put(all(f(SKIN, C(0, 0, 11)), line('M-6.5 -1.5h.1M.5 -1.5h.1', 3.6), f(MOUTH, 'M-6.5 3h6.5q-.5 4.5 -3.4 4.5t-3.1 -4.5Z', 1.3), flat(PINK, E(3.5, 3.5, 2.4, 1.8)), f('#4A2F27', 'M-7 -8.5C-4 -16 15 -16 12.5 3C12 8 9 10 7 9C9 3 6 -2 1.5 -4.5C-2 -5 -5 -6.5 -7 -8.5Z')), { x: 107, y: 50, deg: [14, 26, 34][m] }),
        line('M110.5 71' + near, 9), line('M113.6 69' + near, 5.6, '#FF7A59'), f(SKIN, C(...A, 4.4) + C(...B, 4.4)));
    },
  };
}

/* neighbours of one kind drawn as one layer; the numbers short */
function pack(layers) {
  const out = [];
  layers.forEach(([d, fill, ink, w, o]) => {
    const kind = [fill, ink, n(w), o || 1].join(), last = out[out.length - 1];
    if (last && last.kind === kind) last.d += d; else out.push({ kind, d, fill, ink, w: n(w), o: o || 1 });
  });
  return out.map((x) => (x.o === 1 ? [x.d, x.fill, x.ink, x.w] : [x.d, x.fill, x.ink, x.w, x.o]));
}
/* all of them as the board draws them: { key: { dark: [a drawing for each clue], back, stage: [three] } } */
function riddles(PICS) {
  const out = {};
  Object.keys(DRAW).forEach((key) => {
    const r = DRAW[key];
    S = 2.8;
    const dark = Array.from({ length: r.clues }, (_, k) => pack(r.dark(k + 1)));
    S = 1.7;
    out[key] = { dark, back: pack(r.back ? r.back() : []), stage: [0, 1, 2].map((m) => pack(r.stage(m, PICS))) };
  });
  return out;
}
module.exports = { riddles };

/* the sheet: every riddle's dark window clue by clue, and its stage in the three moments */
if (require.main === module) {
  const { PICS } = require('./pics.js'), all = riddles(PICS), out = process.argv[2];
  if (!out) throw new Error('node tools/art/riddles.js OUT.html');
  const layer = ([d, fill, ink, w, o]) => `<path d="${d}" fill="${fill}" stroke="${ink}" stroke-width="${w}" opacity="${o || 1}"/>`;
  const box = (view, w, h, layers) => `<svg viewBox="${view}" width="${w}" height="${h}" stroke-linejoin="round" stroke-linecap="round" style="border:3px solid #3B2418;border-radius:28px;background:#241A66">${layers.map(layer).join('')}</svg>`;
  require('fs').writeFileSync(out, '<!doctype html><meta charset="utf-8"><title>Maravichu</title><body style="margin:12px;background:#ddd;font:700 14px sans-serif">' + Object.keys(all).map((k) =>
    `<p>${k}</p><div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center">` + all[k].dark.map((l) => box('0 0 100 100', 116, 116, l)).join('') + all[k].stage.map((l) => box('-32.2 0 164.4 100', 352, 214, all[k].back.concat(l))).join('') + '</div>').join('') + '</body>');
}
