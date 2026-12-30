// Draws the two pictures README.md shows of the app, from the app itself: docs/screens/app.png (five screens: the first
// one, the path, a game, a tale, the sky) and docs/screens/games.png (ten of the games). Each screen is the real one,
// opened with a record of its own and played with taps to where it is worth seeing; the sheets have no background, so
// that they sit well on GitHub's light pages and on its dark ones. The games are dealt the same at every run. Run it
// again when the screens change.
// Needs a server on the repository; BASE=http://127.0.0.1:8766/ by default.
// Usage: node tools/render/readme-screens.js     (then: python3 tools/render/site_icons.py --screens, which makes the
//        files small)
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const { boards } = require('./url.js');
const ROOT = path.resolve(__dirname, '..', '..');
const BASE = process.env.BASE || 'http://127.0.0.1:8766/';
const OUT = path.join(ROOT, 'render', 'screens');
const PHONE = { width: 390, height: 844 }, GAP = 22, WIDE = 312;

/* the app on the page (its act does what the buttons do) */
const APP = `(() => { const el = document.getElementById('frame'), k = Object.keys(el).find((x) => x.startsWith('__reactContainer'));
  const stack = k ? [el[k].stateNode.current] : [], seen = new Set();
  while (stack.length) { const n = stack.pop(); if (!n || seen.has(n)) continue; seen.add(n);
    const s = n.stateNode; if (s && s.act && s.state && typeof s.state.screen === 'string') return s;
    if (n.child) stack.push(n.child); if (n.sibling) stack.push(n.sibling); }
  return null; })()`;
/* the star game's board: which question it is at (q), and whether the bird is awake */
const STARS = APP.replace("s.act && s.state && typeof s.state.screen === 'string'", "s.state && 'waking' in s.state");

/* The screens. at: the night opened (all before it played) and its game; or a screen of the app. then: what is done on
   it: «next» (Upéi, once it answers), «lit» (the same, only waited for: it bounces then for a moment), a tap on a
   button by its name, «found» (in the star game: the next part of the bird, tapped on its star once it is asked for),
   «woken» (the bird awake, and its first question there), or a wait in ms (longer where a phrase would end just as the
   picture is taken) */
const next = 'next', lit = 'lit', found = 'found', woken = 'woken';
const UPEI = '#frame :is(a, button):has-text("Upéi"):not([aria-disabled="true"])';
const SHEETS = {
  app: [
    { name: 'first' },
    { name: 'path', at: 'g1u03n1', screen: 'Main', then: [1500] },
    { name: 'pick', at: 'preu02n1', game: 'pick', then: [900] },
    { name: 'tale', at: 'g3u02n1', game: 'tale', then: [next, next, lit, 1500] },
    { name: 'sky', at: 'g2u03n1', screen: 'Sky', then: [1200] }
  ],
  games: [
    { name: 'catch', at: 'g1u05n2', game: 'catch', then: [900] },
    { name: 'build', at: 'g2u02n1', game: 'build', then: [900] },
    { name: 'song', at: 'g2u06n3', game: 'song', then: [900] },
    { name: 'house', at: 'g3u01n2', game: 'house', then: [1500] },
    { name: 'make', at: 'g3u02n3', game: 'make', then: [1500] },
    { name: 'jars', at: 'g3u03n1', game: 'jars', then: [1500] },
    { name: 'day', at: 'g3u04n2', game: 'day', then: [1500] },
    { name: 'stars', at: 'g3u05n3', game: 'stars', then: [900, found, found, found, found, found, woken, 2600] },
    { name: 'who', at: 'g3u06n1', game: 'who', then: [6500] },
    { name: 'riddle', at: 'g3u06n2', game: 'riddle', then: [/^la luna/, 6500] }
  ]
};

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch({ args: ['--font-render-hinting=none', '--disable-lcd-text', '--force-color-profile=srgb'] });
  const failed = [];
  const shot = async (s) => {
    /* (motion asked to rest: else a picture would hold the moment its stars and its Mborevi'i were at) */
    const ctx = await b.newContext({ viewport: PHONE, serviceWorkers: 'block', reducedMotion: 'reduce' }), p = await ctx.newPage();
    p.setDefaultTimeout(20000);
    /* (one deal, the engine's own for a board shown alone) */
    await p.addInitScript(() => { window.__tpSalt = ''; });
    try {
      await p.goto(BASE, { waitUntil: 'load' });
      await p.waitForSelector('#frame h1');
      await boards(p);
      if (s.at) {
        /* (a tap first, as every child begins: after one, the headings that take the focus show no keyboard's frame) */
        await p.locator('#frame :is(a, button):has-text("Epáy")').first().click();
        await p.waitForTimeout(700);
        await p.evaluate(`((app) => { const C = window.tpCourse, id = ${JSON.stringify(s.at)}, g = C.session(id).grade, list = C.sessions(g);
          const st = C.sample(g, 'L2', list.findIndex((x) => x.id === id));
          app.act.save({ started: true, grade: g, home: g, track: 'L2', voice: true, done: st.done, checks: st.checks, warmed: id, screen: 'Main', cur: null, game: null }); })(${APP})`);
        await p.waitForTimeout(700);
        await p.evaluate(`((app) => app.act.${s.game ? `open(${JSON.stringify(s.at)}, ${JSON.stringify(s.game)})` : `go(${JSON.stringify(s.screen)})`})(${APP})`);
      }
      await p.waitForTimeout(700);
      let parts = 0;
      for (const what of s.then || []) {
        if (typeof what === 'number') await p.waitForTimeout(what);
        else if (what === lit) await p.locator(UPEI).first().waitFor();
        else if (what === next) { await p.locator(UPEI).first().click(); await p.waitForTimeout(700); }
        else if (what === found) {
          const part = await p.evaluate(([id, k]) => window.tpCourse.starsPlan(window.tpCourse.session(id), id + 'stars').asks[k].word.es, [s.at, parts]);
          await p.waitForFunction(`((s) => s && s.state.q === ${parts++} && !s.state.right)(${STARS})`);
          await p.waitForTimeout(900); /* (a tap in a question's first moment is no answer: tpCourse.hasty) */
          await p.locator(`#frame button[aria-label^="Estrella: ${part}"]`).click();
        }
        else if (what === woken) await p.waitForFunction(`((s) => s && s.state.awake && s.state.q === ${parts} && !s.state.right)(${STARS})`);
        else {
          /* (the pictures of a riddle lie face down at first, and a tap in a question's first moment is no answer) */
          const key = p.getByRole('button', { name: what }).first();
          await key.waitFor(); await p.waitForTimeout(900); await key.click();
        }
      }
      return (await p.screenshot()).toString('base64');
    } catch (e) {
      failed.push(s.name + ': ' + String(e.message || e).split('\n')[0]);
      return '';
    } finally { await ctx.close(); }
  };
  for (const [sheet, list] of Object.entries(SHEETS)) {
    const shots = [];
    for (const s of list) shots.push(await shot(s));
    if (failed.length) break;
    const wide = 5 * WIDE + 4 * GAP, tall = Math.round(WIDE * PHONE.height / PHONE.width), rows = Math.ceil(list.length / 5);
    const p = await b.newPage({ viewport: { width: wide, height: rows * tall + (rows - 1) * GAP } });
    await p.setContent(`<style>body { margin: 0; display: grid; grid-template-columns: repeat(5, ${WIDE}px); gap: ${GAP}px; }
      img { display: block; width: ${WIDE}px; height: ${tall}px; border-radius: 30px; }</style>` + shots.map((x) => `<img src="data:image/png;base64,${x}">`).join(''));
    await p.waitForFunction(() => [...document.images].every((i) => i.complete && i.naturalWidth));
    await p.screenshot({ path: path.join(OUT, sheet + '.png'), omitBackground: true });
    await p.close();
    console.log(path.relative(ROOT, path.join(OUT, sheet + '.png')) + ': ' + list.map((s) => s.name).join(', '));
  }
  await b.close();
  if (failed.length) { console.log(failed.join('\n')); process.exit(1); }
})().catch((e) => { console.error(e); process.exit(1); });
