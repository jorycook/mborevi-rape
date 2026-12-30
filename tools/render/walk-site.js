// Drives the App board like a child would (SITE=1: through the site's start page, index.html) and screenshots the states the standalone boards never show.
// Through the site it then plays 2.º grado's unit 6 too: from 2.º grado with units 1 to 5 lit (kept on the device),
// tonight's night, the poem's: the first game with its text card after the words, the rhyme game, the poem said with
// its hidden word. And 3.º grado's second night: its first game, the house where the child does what Mborevi'i says
// (every instruction carried out), the evening's talk. Then two nights of its unit of tales: the monkey and the jaguar
// told page by page with the guess before the end, and the map of who, where, when and what; the race told in turns, a
// tale of the child's own made, told and told again, and the unit's big star. PART=1 to 5 (with SITE=1) walks one of
// these five alone, so that they can run at once.
const { chromium } = require('playwright');
const upei = require('./upei.js');
const recall = require('./recall.js');
const url = require('./url.js');
const OUT = require('path').resolve(__dirname, '..', '..') + (process.env.SITE ? '/render/site-' : '/render/walk-');
const part = (n) => !process.env.SITE || !process.env.PART || process.env.PART.split(',').indexOf(String(n)) >= 0;
// It exits with code 1 when the walk stopped (or could not start) or the page threw an error, so that a script or a CI
// can tell. Through the site it stops too when a night is not heard, or not drawn in the app's own letters
// (runtime/fonts): neither changes anything that it taps.

/* put into the page before its own scripts: counts the clips that start with a sound in them and joined to the
   loudspeaker */
const LISTEN = () => {
  const { connect } = AudioNode.prototype, { start } = AudioBufferSourceNode.prototype, to = new WeakMap();
  const joined = (node) => node instanceof AudioDestinationNode || (to.get(node) || []).some(joined);
  window.__heard = 0;
  AudioNode.prototype.connect = function (next) {
    to.set(this, (to.get(this) || []).concat(next));
    return connect.apply(this, arguments);
  };
  AudioBufferSourceNode.prototype.start = function () {
    if (joined(this) && this.buffer && this.buffer.duration) window.__heard++;
    return start.apply(this, arguments);
  };
};
(async () => {
  const log = [];
  let b = null, p = null;
  const wait = (ms) => p.waitForTimeout(ms);
  const shot = async (name) => { await p.screenshot({ path: OUT + name + '.png' }); log.push('shot ' + name); };
  /* (a star's card takes no tap in its first moment, as a question does: tpCourse.hasty) */
  const click = async (role, name, opts) => { const el = p.getByRole(role, { name }).first(); if (/¡Vamos!/.test(String(name))) { await el.waitFor(); await wait(700); } await el.click(opts); await wait(650); };
  const visible = async (role, name) => (await p.getByRole(role, { name }).count()) > 0 && p.getByRole(role, { name }).first().isVisible();
  /* a game of pictures (Pick, its rhyme game) answered round by round, each picture in turn until the right one (a
     screenshot of the second round's first answer, when named). A question takes no tap in its first moment
     (tpCourse.hasty): the finger rests before each */
  const DRAWN = 'button[aria-label^="Dibujo:"]';
  const pickAll = async (opts, feedback, cards = DRAWN) => {
    for (let round = 0; round < 12 && !(await visible('link', /¡Vamos!/)); round++) {
      /* a round answered right (the first try may have been) gives way to the next one, or to the end card, after
         «Iporãite!» or the word itself: wait for a picture that can be tapped again */
      await p.waitForFunction((cards) => [...document.querySelectorAll(cards)].some((x) => x.getAttribute('aria-disabled') !== 'true')
        || [...document.querySelectorAll('a')].some((x) => /¡Vamos!/.test(x.textContent)), cards, { timeout: 8000 }).catch(() => {});
      await wait(700);
      const n = await opts.count();
      for (let k = 0; k < n; k++) {
        if (await visible('link', /¡Vamos!/)) break;
        const o = opts.nth(k);
        if ((await o.getAttribute('aria-disabled')) === 'true') continue;
        await o.click(); await wait(300);
        if (round === 1 && k === 0 && feedback) await shot(feedback);
        if ((await p.getByText(/Iporãite!/).count()) > 0) { await wait(1300); break; }
      }
    }
  };
  /* the speaking game line by line: the microphone where the child says one (a tap, then «Terminé»), then «Upéi»
     (named(i, when): a screenshot of line i as it comes in, 'in', or once said, 'said'; seen(i): what line i must show
     as it comes in) */
  const sayAll = async (named, seen) => {
    for (let i = 0; i < 10; i++) {
      if (await visible('link', /¡Vamos!/)) break;
      if (seen) await seen(i);
      if (named(i, 'in')) await shot(named(i, 'in'));
      if (await visible('button', /Empezar a decirlo|Decirlo otra vez/)) await click('button', /Empezar a decirlo/);
      if (await visible('button', /Terminé de decirlo/)) await click('button', /Terminé de decirlo/);
      if (named(i, 'said')) await shot(named(i, 'said'));
      await upei(p);
    }
  };
  /* the families of the app's own letters, and whether any file of each has come */
  const letters = () => p.evaluate(() => {
    const come = {};
    document.fonts.forEach((f) => { come[f.family] = come[f.family] || f.status === 'loaded'; });
    return Object.entries(come);
  });
  /* a night walked to its end was heard, and drawn in every family */
  const walked = async (n) => {
    if (!process.env.SITE) return;
    const clips = await p.evaluate(() => window.__heard), missing = (await letters()).filter((x) => !x[1]);
    if (!clips) throw new Error('nothing was heard in night ' + n + ': no clip with a sound in it started, joined to ' +
      'the loudspeaker');
    if (missing.length) throw new Error('night ' + n + ': none of the letters ' + missing.map((x) => x[0]) + ' came');
    log.push('night ' + n + ': ' + clips + ' clips heard');
  };
  try {
    b = await chromium.launch();
    p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
    await p.addInitScript(LISTEN);
    p.on('pageerror', (e) => log.push('pageerror: ' + String(e).slice(0, 200)));
    await p.goto(process.env.SITE ? url.BASE + 'index.html' : url('App.dc.html'), { waitUntil: 'networkidle' });
    if (process.env.SITE) await url.boards(p);
    await wait(1200);
    if (process.env.SITE && !(await letters()).some((x) => x[1])) {
      throw new Error('none of the app\'s own letters came: all words, g̃ too, are drawn with those the phone has');
    }
    if (part(1)) {
      await click('link', /Epáy/); await wait(900);
      await shot('01-welcome-awake');
      await click('link', /Jaha, vamos/);
      await click('button', /^1\.º grado/);
      await click('link', /Elegir 1\.º grado/);
      await click('button', /^Más castellano/);
      await click('link', /¡Vamos!/);
      await click('link', /A caminar/);
      await shot('02-main-start');
      await click('link', /¡Vamos!/);
      await click('link', /^Jaha!/);
      // Meet: next card until the end panel
      for (let i = 0; i < 12 && !(await visible('link', /¡Vamos!/)); i++) await upei(p);
      await shot('03-meet-done');
      await click('link', /¡Vamos!/);
      await shot('04-tonight-one-done');
      await click('link', /^Jaha!/);
      // Pick: a first try (may be wrong), then answer every round
      const opts = p.getByRole('button', { name: /^Dibujo:/ });
      await wait(700);
      await opts.nth(0).click(); await wait(250);
      await shot('05-pick-first-try');
      await pickAll(opts, '06-pick-feedback');
      await shot('07-pick-done');
      await click('link', /¡Vamos!/);
      await click('link', /^Jaha!/);
      await shot('08-third-game');
      // Say: say each phrase, then go on
      await sayAll((i, when) => (i === 0 && when === 'said' ? '09-say-heard' : ''));
      await shot('10-say-done');
      await click('link', /¡Vamos!/);
      await wait(1800);
      await shot('11-main-walked');
      /* the grown-ups' icon opens on a press-and-hold (its ring fills; letting go once it is full opens their
         screen) */
      const icon = await p.locator('a[aria-label^="Para grandes"]').first().boundingBox();
      await p.mouse.move(icon.x + icon.width / 2, icon.y + icon.height / 2); await p.mouse.down(); await wait(1700); await p.mouse.up(); await wait(650);
      await wait(500);
      await p.evaluate(() => { document.querySelectorAll('*').forEach((el) => { const s = getComputedStyle(el); if (s.overflowY === 'auto' && el.scrollHeight > el.clientHeight) el.scrollTop = el.scrollHeight; }); });
      await wait(400);
      await shot('12-grownups-voice');
      await walked(1);
    }
    if (process.env.SITE && part(2)) {
      // 2.º grado's unit 6, its first night (the poem's), from the path with units 1 to 5 lit, kept on the device
      await p.evaluate(() => { localStorage.clear(); const C = window.tpCourse; const st = C.sample('g2', 'L2', C.sessions('g2').findIndex((s) => s.unit === 6)); st.home = 'g2'; C.store(st); });
      await p.reload({ waitUntil: 'networkidle' }); await url.boards(p); await wait(1200);
      await shot('13-unit6-path');
      await click('link', /¡Vamos!/);
      await click('link', /^Jaha!/);
      // the words from before, then Meet: the words, then the text card (the whole poem), then its end
      if (!(await recall(p))) throw new Error('the night did not open on the words from before');
      for (let i = 0; i < 16 && !(await p.locator('#frame button[aria-labelledby]').count()) && !(await visible('link', /¡Vamos!/)); i++) await upei(p);
      if (!(await p.locator('#frame button[aria-labelledby]').count())) throw new Error('the text card did not come after the words');
      await shot('14-unit6-text-card');
      for (let i = 0; i < 4 && !(await visible('link', /¡Vamos!/)); i++) await upei(p);
      await click('link', /¡Vamos!/);
      // the rhyme game: every round answered
      await click('link', /^Jaha!/);
      if (!(await p.locator('#frame [role="img"][aria-label^="Palabra:"]').count())) throw new Error('the rhyme game did not open');
      await shot('15-unit6-rhyme');
      await pickAll(p.getByRole('button', { name: /^Dibujo:/ }), '16-unit6-rhyme-right');
      await shot('17-unit6-rhyme-done');
      await click('link', /¡Vamos!/);
      // the poem said in turns, the child's lines with their last word hidden, then written in
      await click('link', /^Jaha!/);
      await sayAll((i, when) => (i === 1 ? (when === 'in' ? '18-unit6-hidden-word' : '19-unit6-written-in') : ''), async (i) => {
        if (i === 1 && !(await p.getByText(/espacio en blanco/).count())) throw new Error('the child\'s line of the poem came with no hidden word');
      });
      await shot('20-unit6-say-done');
      await click('link', /¡Vamos!/);
      await wait(1800);
      await shot('21-unit6-night-done');
      await walked(2);
    }
    if (process.env.SITE && part(3)) {
      // 3.º grado's second night, from its path with the first night done, kept on the device
      await p.evaluate(() => { localStorage.clear(); const C = window.tpCourse; const st = C.sample('g3', 'L2', 1); st.home = 'g3'; C.store(st); });
      await p.reload({ waitUntil: 'networkidle' }); await url.boards(p); await wait(1200);
      await shot('22-grade3-path');
      await click('link', /¡Vamos!/);
      await click('link', /^Jaha!/);
      if (!(await recall(p))) throw new Error('the night did not open on the words from before');
      for (let i = 0; i < 16 && !(await visible('link', /¡Vamos!/)); i++) await upei(p);
      await click('link', /¡Vamos!/);
      await click('link', /^Jaha!/);
      const things = p.locator('#frame button[aria-label^="Luz de la "], #frame button[aria-label^="Televisor de la "]');
      if (!(await things.count())) throw new Error('the house did not open');
      await shot('23-grade3-house');
      /* each instruction: every lamp and set in turn until one does what was said; they answer again once the next
         instruction comes (or the end card does) */
      const ready = () => p.waitForFunction(() => [...document.querySelectorAll('#frame a')].some((x) => /¡Vamos!/.test(x.textContent)) || ![...document.querySelectorAll('#frame button')].some((x) => /^(Luz|Televisor) de la /.test(x.getAttribute('aria-label')) && x.getAttribute('aria-disabled') === 'true'), null, { timeout: 8000 });
      for (let round = 0; round < 9; round++) {
        await ready();
        if (await visible('link', /¡Vamos!/)) break;
        await wait(700);
        if (round === 2) await shot('24-grade3-second-house');
        for (let k = 0; k < await things.count(); k++) { await things.nth(k).click(); await wait(350); if (await p.getByText(/Iporãite!/).count()) break; }
      }
      if (!(await visible('link', /¡Vamos!/))) throw new Error('the house did not end');
      await wait(700);
      await shot('25-grade3-house-done');
      await click('link', /¡Vamos!/);
      await click('link', /^Jaha!/);
      await sayAll((i, when) => (i === 1 && when === 'said' ? '26-grade3-say' : ''));
      await click('link', /¡Vamos!/);
      await wait(1800);
      await shot('27-grade3-night-done');
      await walked(3);
    }
    /* a night of 3.º grado's second unit, from the path with what comes before it done, kept on the device, as far as
       its first game's end: the words from before, then the words */
    const night = async (id, path) => {
      await p.evaluate((id) => { localStorage.clear(); const C = window.tpCourse; const st = C.sample('g3', 'L2', C.sessions('g3').findIndex((s) => s.id === id)); st.home = 'g3'; C.store(st); }, id);
      await p.reload({ waitUntil: 'networkidle' }); await url.boards(p); await wait(1200);
      if (path) await shot(path);
      await click('link', /¡Vamos!/);
      await click('link', /^Jaha!/);
      if (!(await recall(p))) throw new Error('the night did not open on the words from before');
      for (let i = 0; i < 16 && !(await visible('link', /¡Vamos!/)); i++) await upei(p);
      await click('link', /¡Vamos!/);
      await click('link', /^Jaha!/);
    };
    /* where a tale is: its dots («Página 3 de 7», «Pregunta, después de la página 4 de 7», «Parte 2 de 3: …») */
    const dots = () => p.evaluate(() => ([...document.querySelectorAll('#frame [role="img"][aria-label]')].map((x) => x.getAttribute('aria-label')).filter((x) => /^(Página|Pregunta|Parte|Cuento)\b/.test(x))[0] || ''));
    const chosen = () => p.locator('#frame button[aria-pressed="true"]').count();
    if (process.env.SITE && part(4)) {
      await night('g3u02n2', '28-tales-path');
      // the tale: every page heard, the guess before its end (a picture chosen, then «Upéi»), then its end card
      const seen = [];
      for (let i = 0; i < 24 && !(await visible('link', /¡Vamos!/)); i++) {
        const at = await dots();
        if (seen[seen.length - 1] === at) throw new Error('the tale stays on «' + at + '»');
        seen.push(at);
        if (/^Pregunta/.test(at)) {
          await shot('29-tale-guess');
          await p.locator('#frame button[aria-pressed]').first().click(); await wait(900);
          if (!(await chosen())) throw new Error('the guess took no picture');
        } else if (seen.length === 2) await shot('30-tale-page-2');
        /* the last page's button is «Opa!» */
        if (await visible('link', /Opa!/)) {
          await p.waitForFunction(() => [...document.querySelectorAll('#frame a')].some((x) => /Opa!/.test(x.textContent) && x.getAttribute('aria-disabled') !== 'true'), null, { timeout: 20000 }).catch(() => {});
          await click('link', /Opa!/);
        } else await upei(p);
      }
      if (seen.length !== 8 || seen.filter((x) => /^Pregunta/.test(x)).length !== 1) throw new Error('the tale was not seven pages and a guess: ' + seen.join(', '));
      await wait(700);
      await shot('31-tale-end');
      await click('link', /¡Vamos!/);
      // the map: who, where, when and what of both tales, each picture in turn until the right one
      await click('link', /^Jaha!/);
      if (!/^Cuento 1 de 2/.test(await dots())) throw new Error('the map of questions did not open: ' + (await dots()));
      await shot('32-tales-map');
      const answers = '#frame button[aria-disabled][aria-label*=": "]';
      await pickAll(p.locator(answers), '33-tales-map-answered', answers);
      if (!(await visible('link', /¡Vamos!/))) throw new Error('the map of questions did not end: ' + (await dots()));
      await shot('34-tales-map-done');
      await click('link', /¡Vamos!/);
      await wait(1800);
      await shot('35-tales-night-done');
      await walked(4);
    }
    if (process.env.SITE && part(5)) {
      await night('g3u02n3');
      // the race told in turns
      await sayAll((i, when) => (i === 1 ? (when === 'in' ? '36-race-turn' : '37-race-told') : ''));
      await click('link', /¡Vamos!/);
      // a tale of the child's own: when, who, where and what (a choice goes on by itself), told in four pages, then
      // told by the child
      await click('link', /^Jaha!/);
      if (!/^Parte 1 de 3/.test(await dots())) throw new Error('the making of a tale did not open: ' + (await dots()));
      const parts = {};
      for (let i = 0; i < 24 && !(await visible('link', /¡Vamos!/)); i++) {
        const at = await dots();
        if (parts[at]) throw new Error('the making of a tale stays on «' + at + '»');
        parts[at] = 1;
        if (/^Parte 1/.test(at)) {
          if (Object.keys(parts).length === 3) await shot('38-made-question');
          await p.locator('#frame button[aria-pressed]').nth(1).click();
          await p.waitForFunction((was) => ![...document.querySelectorAll('#frame [role="img"][aria-label]')].some((x) => x.getAttribute('aria-label') === was), at, { timeout: 9000 }).catch(() => {});
          await wait(700);
          continue;
        }
        if (/^Parte 2/.test(at) && !parts.told) { parts.told = 1; await shot('39-made-told'); }
        if (/^Parte 3/.test(at) && !parts.mine) { parts.mine = 1; await shot('40-made-mine'); }
        /* (the child tells each of these pages: a finger that goes on tapping turns none, tpCourse.hasty) */
        if (/^Parte 3/.test(at)) await wait(1300);
        if (await visible('link', /Opa!/)) await click('link', /Opa!/); else await upei(p);
      }
      if (!parts.told || !parts.mine || !(await visible('link', /¡Vamos!/))) throw new Error('the made tale was not told, or did not end: ' + Object.keys(parts).join(', '));
      await wait(700);
      await shot('41-made-end');
      await click('link', /¡Vamos!/);
      await wait(1800);
      await shot('42-tales-unit-path');
      // the unit's big star: its questions about both tales
      await click('link', /¡Vamos!/);
      await wait(700);
      await shot('43-tales-big-star');
      await walked(5);
    }
  } catch (e) {
    log.push('stopped: ' + String(e).split('\n')[0].slice(0, 300));
    if (p) await shot('zz-stopped').catch(() => {});
  }
  console.log(log.join('\n'));
  if (b) await b.close().catch(() => {});
  process.exitCode = log.some((l) => /^(stopped|pageerror)/.test(l)) ? 1 : 0;
})();
