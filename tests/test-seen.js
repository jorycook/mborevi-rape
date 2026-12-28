/* What a child sees is true, beside what is right and wrong: what stands where, and which colour a thing has.
   - What is written in pieces, so that one can be marked or left out: on every board the pieces stand in their order, and
     none is missing (a, b and c of a word; its head and its tail; a rule, its word and the rest of it).
   - Every button and every link of a board answers a tap (but the links that go out of the app).
   - Tonight's games, on every night and track: each has the picture of its own game, and no two are alike.
   - The letters of two (3.º grado, unit 3) keep their colour: on the word of the first game, on the lid of the letter's
     jar, and under the word once it is found. A firefly goes into the jar of its word; sent to another, to that one's
     lid; and each light is inside the glass of its word's jar.
   - The star catching: no star lies over another, nor over the title or what is under them; the one caught ends in his
     jar, however high the window is.
   tests/test-day.js holds the sky of the day; tests/test-lines.js, the pictures that speak.
   Usage: node tests/test-seen.js */
process.chdir(require('path').join(__dirname, '..')); // paths below are from the repository root
const fs = require('fs');
const K = require('./child.js');
const { C, TRACKS, open, pass, hand } = K;
const { PLAYERS } = require('./answers.js');
const problems = [];
const check = (what, ok, got) => { if (!ok && problems.length < 100) problems.push(what + (got === undefined ? '' : ': ' + (typeof got === 'string' ? got : JSON.stringify(got)))); return !!ok; };
const steps = K.steps(), nights = steps.filter((s) => s.kind === 'night');

/* ---------- the boards as they are written ---------- */
const boards = fs.readdirSync('project').filter((f) => /\.dc\.html$/.test(f));
const ORDERS = { a: ['a b c', 'a gn b'], head: ['head tail'], before: ['before word post after'] };
let pieces = 0, taps = 0;
boards.forEach((f) => {
  const src = fs.readFileSync('project/' + f, 'utf8');
  const body = src.slice(src.indexOf('</helmet>'), src.indexOf('<script type="text/x-dc"'));
  const parts = {};
  for (const m of body.replace(/<[^>]*>/g, ' ').matchAll(/\{\{ (\w+)\.(\w+) \}\}/g)) (parts[m[1]] = parts[m[1]] || []).push(m[2]);
  Object.keys(parts).forEach((name) => Object.keys(ORDERS).forEach((first) => {
    if (parts[name].indexOf(first) < 0) return;
    const any = new Set(ORDERS[first].join(' ').split(' ')), got = parts[name].filter((p) => any.has(p)).join(' ');
    pieces++;
    /* (a word can stand on a board twice, and be written whole beside its pieces) */
    check(f + ': the pieces of «' + name + '» stand in their order', ORDERS[first].some((o) => new RegExp('^(' + o + '( |$))+(gn)?$').test(got)), got);
  }));
  for (const m of body.matchAll(/<(button|a)\b[^>]*>/g)) {
    if (/ target="_blank"/.test(m[0])) continue;
    taps++;
    check(f + ': every button and link answers a tap', / onClick="\{\{ [\w.]+ \}\}"/.test(m[0]), m[0].slice(0, 120));
  }
});
check('the boards were read', boards.length > 30 && pieces > 10 && taps > 80, [boards.length, pieces, taps]);

/* ---------- tonight's games ---------- */
let rows = 0;
nights.forEach((s) => TRACKS.forEach((t) => {
  const b = open('Tonight', s, t, {}), v = b.draw(), keys = K.games(s, t), where = 'tonight at ' + s.id + ' ' + t;
  check(where + ': its games', v.games.length === keys.length, [v.games.length, keys]);
  v.games.forEach((g, i) => {
    rows++;
    /* the night of orders has the name of the house's game, and is heard and tapped on pictures: Pick's. A game with a
       name of the night's own (the map of 3.º grado's legends) keeps its picture */
    const G = C.GAMES[keys[i]], named = (s.data.names || {})[keys[i]], own = g.gn === (named || G).gn ? G.pic : 'g:pick';
    if (own === 'g:pick' && keys[i] !== 'pick') check(where + ', «' + g.gn + '»: the only other name is the one of the house\'s game', keys[i] === 'place' && g.gn === C.GAMES.house.gn, keys[i]);
    check(where + ', «' + g.gn + '»: the picture of its own game', g.has && JSON.stringify(g.pic) === JSON.stringify(C.pic(own)), own);
  });
  check(where + ': no two pictures alike', new Set(v.games.map((g) => JSON.stringify(g.pic))).size === v.games.length, keys);
  b.close();
}));

/* ---------- the letters of two: one colour each ---------- */
let coloured = 0, flown = 0;
nights.filter((s) => s.data.jars).forEach((s) => TRACKS.forEach((t) => {
  if (K.games(s, t).indexOf('jars') < 0) return;
  const where = s.id + ' ' + t, b = open('Jars', s, t, { game: 'jars', salt: 'seen' }), P = PLAYERS.jars(s), asks = b.c.plan().asks;
  const px = (x) => parseFloat(x);
  hand(300);
  let v = pass(b, 2600);
  const tint = {};
  v.jars.forEach((j) => { tint[j.t] = j.tint; });
  check(where + ': each jar has a colour of its own', new Set(Object.values(tint)).size === v.jars.length, tint);
  /* the firefly hangs in the middle; where it is across once it has flown, and the jar that is there */
  const over = () => { const x = 195 + px(/translateX\((-?[\d.]+)px\)/.exec(v.fly.x)[1]); return v.jars.findIndex((j) => Math.abs(px(j.x) + px(j.w) / 2 - x) < 8); };
  asks.forEach((a, i) => {
    if (i % 2 === 0) {
      const w = P.wrong(v, b), at = P.at(v, w);
      hand(700); w(); v = b.draw();
      check(where + ', «' + a.word.gn + '»: sent to another jar, the firefly goes to that one', over() === at, [over(), at]);
      v = pass(b, 4000);
    }
    hand(700); P.right(v, b)[0](); v = b.draw(); flown++;
    check(where + ', «' + a.word.gn + '»: the firefly goes into its jar', v.jars[over()].t === a.b && over() === a.jar, [over(), a.jar]);
    check(where + ', «' + a.word.gn + '»: its letter has the colour of its jar', v.word.b === a.b && v.word.bg === tint[a.b], [v.word.b, v.word.bg]);
    v.lights.forEach((l, k) => {
      const [x, y] = /translate\((-?\d+)px,(-?\d+)px\)/.exec(l.at).slice(1).map(Number), j = v.jars[asks[k].jar];
      check(where + ': the light of «' + asks[k].word.gn + '» is inside its jar', x > px(j.x) + 14 && x < px(j.x) + px(j.w) - 14 && y > 440 && y < 640, [x, y, j.x, j.w]);
    });
    v = pass(b, 3000);
  });
  b.close();
  /* the first game's words of these nights, and of the other nights with these letters */
  const m = open('Meet', s, t, { game: 'meet', salt: 'seen' });
  for (let i = 0; i < 12; i++) {
    const c = m.draw().card;
    if (m.draw().finished) break;
    if (c.cut) { coloured++; check(where + ', the first game, «' + c.a + c.b + c.c + '»: the letter has its jar\'s colour', c.tint === tint[c.b], [c.tint, tint]); }
    hand(700); m.draw().next(K.E); pass(m, 1200);
  }
  m.close();
}));
check('letters of two were seen in their colours', coloured >= 40 && flown >= 40, [coloured, flown]);

/* ---------- the star catching ---------- */
const SIZE = 132; // a star as it is drawn, before it is made larger
let skies = 0;
nights.forEach((s) => TRACKS.forEach((t) => {
  if (K.games(s, t).indexOf('catch') < 0) return;
  const where = 'the star catching at ' + s.id + ' ' + t, b = open('Catch', s, t, { game: 'catch', salt: 'seen' }), P = PLAYERS.catch(s);
  hand(300);
  let v = pass(b, 2600);
  const box = (x) => { const big = SIZE * parseFloat(/scale\(([\d.]+)\)/.exec(x.big)[1]), cx = parseFloat(x.x) + SIZE / 2, cy = parseFloat(x.y) + SIZE / 2; return { l: cx - big / 2, r: cx + big / 2, t: cy - big / 2, b: cy + big / 2, cx, cy }; };
  const all = v.stars.map(box);
  skies++;
  all.forEach((a, i) => {
    check(where + ': each star is on the screen, under the title and over what is written below', a.l >= 0 && a.r <= 390 && a.t >= 100 && a.b <= 640, a);
    all.slice(i + 1).forEach((o) => check(where + ': no star lies over another', a.r <= o.l || o.r <= a.l || a.b <= o.t || o.b <= a.t, [a, o]));
  });
  const r = P.right(v, b)[0], z = P.at(v, r);
  hand(700); r(); v = pass(b, 300);
  const way = /translate\((-?[\d.]+)px, calc\(var\(--list-h, 844px\) - (-?[\d.]+)px\)\) scale\(([\d.]+)\)/.exec(v.stars[z].fly);
  if (check(where + ': the star caught flies', !!way, v.stars[z].fly)) {
    /* the jar, 78 by 92, stands 16 px from the right and 40 from the bottom: its glass begins under the lid */
    [720, 770, 844].forEach((h) => {
      const x = all[z].cx + Number(way[1]), y = all[z].cy + h - Number(way[2]), half = (all[z].r - all[z].l) / 2 * Number(way[3]) * (SIZE / (all[z].r - all[z].l));
      check(where + ': in a window of ' + h + ' it ends in the jar', x - half > 390 - 16 - 78 && x + half < 390 - 16 && y - half > h - 40 - 92 && y + half < h - 40, [x, y, half]);
    });
  }
  b.close();
}));
check('stars were caught', skies > 20, skies);

console.log(boards.length + ' boards read; ' + rows + ' games of tonight with their pictures; ' + coloured + ' letters of two in their colour, ' + flown + ' fireflies in their jars; ' + skies + ' skies of stars');
console.log(problems.length ? 'PROBLEMS:\n  ' + problems.join('\n  ') : 'no problems');
process.exitCode = problems.length ? 1 : 0;
