// Drives the App board like a child would (SITE=1: through the site's start page, index.html) and screenshots the states the standalone boards never show.
// Through the site it then plays 2.º grado's unit 6 too: from 2.º grado with units 1 to 5 lit (kept on the device),
// tonight's night, the poem's: the first game with its text card after the words, the rhyme game, the poem said with
// its hidden word. And 3.º grado's second night: its first game, the house where the child does what Mborevi'i says
// (every instruction carried out), the evening's talk. PART=1, 2 or 3 (with SITE=1) walks one of these three alone, so
// that they can run at once.
const { chromium } = require('playwright');
const upei = require('./upei.js');
const recall = require('./recall.js');
const OUT = require('path').resolve(__dirname, '..', '..') + (process.env.SITE ? '/render/site-' : '/render/walk-');
const part = (n) => !process.env.SITE || !process.env.PART || process.env.PART.split(',').indexOf(String(n)) >= 0;
// It exits with code 1 when the walk stopped (or could not start) or the page threw an error, so that a script or a CI
// can tell.
(async () => {
  const log = [];
  let b = null, p = null;
  const wait = (ms) => p.waitForTimeout(ms);
  const shot = async (name) => { await p.screenshot({ path: OUT + name + '.png' }); log.push('shot ' + name); };
  const click = async (role, name, opts) => { const el = p.getByRole(role, { name }).first(); await el.click(opts); await wait(650); };
  const visible = async (role, name) => (await p.getByRole(role, { name }).count()) > 0 && p.getByRole(role, { name }).first().isVisible();
  /* a game of pictures (Pick, its rhyme game) answered round by round, each picture in turn until the right one (a
     screenshot of the second round's first answer, when named) */
  const pickAll = async (opts, feedback) => {
    for (let round = 0; round < 12 && !(await visible('link', /Seguir/)); round++) {
      /* a round answered right (the first try may have been) gives way to the next one, or to the end card, after
         «Iporãite!» or the word itself: wait for a picture that can be tapped again */
      await p.waitForFunction(() => [...document.querySelectorAll('button')].some((x) => /^Dibujo:/.test(x.getAttribute('aria-label') || '') && x.getAttribute('aria-disabled') !== 'true')
        || [...document.querySelectorAll('a')].some((x) => /Seguir/.test(x.textContent)), null, { timeout: 8000 }).catch(() => {});
      const n = await opts.count();
      for (let k = 0; k < n; k++) {
        if (await visible('link', /Seguir/)) break;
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
      if (await visible('link', /Seguir/)) break;
      if (seen) await seen(i);
      if (named(i, 'in')) await shot(named(i, 'in'));
      if (await visible('button', /Empezar a decirlo|Decirlo otra vez/)) await click('button', /Empezar a decirlo/);
      if (await visible('button', /Terminé de decirlo/)) await click('button', /Terminé de decirlo/);
      if (named(i, 'said')) await shot(named(i, 'said'));
      await upei(p);
    }
  };
  try {
    b = await chromium.launch();
    p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
    p.on('pageerror', (e) => log.push('pageerror: ' + String(e).slice(0, 200)));
    await p.goto(process.env.SITE ? require('./url.js').BASE + 'index.html' : require('./url.js')('App.dc.html'), { waitUntil: 'networkidle' });
    await wait(1200);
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
      for (let i = 0; i < 12 && !(await visible('link', /Al juego que sigue/)); i++) await upei(p);
      await shot('03-meet-done');
      await click('link', /Al juego que sigue/);
      await shot('04-tonight-one-done');
      await click('link', /^Jaha!/);
      // Pick: a first try (may be wrong), then answer every round
      const opts = p.getByRole('button', { name: /^Dibujo:/ });
      await opts.nth(0).click(); await wait(250);
      await shot('05-pick-first-try');
      await pickAll(opts, '06-pick-feedback');
      await shot('07-pick-done');
      await click('link', /Seguir/);
      await click('link', /^Jaha!/);
      await shot('08-third-game');
      // Say: say each phrase, then go on
      await sayAll((i, when) => (i === 0 && when === 'said' ? '09-say-heard' : ''));
      await shot('10-say-done');
      await click('link', /Seguir/);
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
    }
    if (process.env.SITE && part(2)) {
      // 2.º grado's unit 6, its first night (the poem's), from the path with units 1 to 5 lit, kept on the device
      await p.evaluate(() => { localStorage.clear(); const C = window.tpCourse; const st = C.sample('g2', 'L2', C.sessions('g2').findIndex((s) => s.unit === 6)); st.home = 'g2'; C.store(st); });
      await p.reload({ waitUntil: 'networkidle' }); await wait(1200);
      await shot('13-unit6-path');
      await click('link', /¡Vamos!/);
      await click('link', /^Jaha!/);
      // the words from before, then Meet: the words, then the text card (the whole poem), then its end
      if (!(await recall(p))) throw new Error('the night did not open on the words from before');
      for (let i = 0; i < 16 && !(await p.locator('#frame button[aria-labelledby]').count()) && !(await visible('link', /Al juego que sigue/)); i++) await upei(p);
      if (!(await p.locator('#frame button[aria-labelledby]').count())) throw new Error('the text card did not come after the words');
      await shot('14-unit6-text-card');
      for (let i = 0; i < 4 && !(await visible('link', /Al juego que sigue/)); i++) await upei(p);
      await click('link', /Al juego que sigue/);
      // the rhyme game: every round answered
      await click('link', /^Jaha!/);
      if (!(await p.locator('#frame [role="img"][aria-label^="Palabra:"]').count())) throw new Error('the rhyme game did not open');
      await shot('15-unit6-rhyme');
      await pickAll(p.getByRole('button', { name: /^Dibujo:/ }), '16-unit6-rhyme-right');
      await shot('17-unit6-rhyme-done');
      await click('link', /Seguir/);
      // the poem said in turns, the child's lines with their last word hidden, then written in
      await click('link', /^Jaha!/);
      await sayAll((i, when) => (i === 1 ? (when === 'in' ? '18-unit6-hidden-word' : '19-unit6-written-in') : ''), async (i) => {
        if (i === 1 && !(await p.getByText(/espacio en blanco/).count())) throw new Error('the child\'s line of the poem came with no hidden word');
      });
      await shot('20-unit6-say-done');
      await click('link', /Seguir/);
      await wait(1800);
      await shot('21-unit6-night-done');
    }
    if (process.env.SITE && part(3)) {
      // 3.º grado's second night, from its path with the first night done, kept on the device
      await p.evaluate(() => { localStorage.clear(); const C = window.tpCourse; const st = C.sample('g3', 'L2', 1); st.home = 'g3'; C.store(st); });
      await p.reload({ waitUntil: 'networkidle' }); await wait(1200);
      await shot('22-grade3-path');
      await click('link', /¡Vamos!/);
      await click('link', /^Jaha!/);
      if (!(await recall(p))) throw new Error('the night did not open on the words from before');
      for (let i = 0; i < 16 && !(await visible('link', /Al juego que sigue/)); i++) await upei(p);
      await click('link', /Al juego que sigue/);
      await click('link', /^Jaha!/);
      const things = p.locator('#frame button[aria-label^="Luz de la "], #frame button[aria-label^="Televisor de la "]');
      if (!(await things.count())) throw new Error('the house did not open');
      await shot('23-grade3-house');
      /* each instruction: every lamp and set in turn until one does what was said; they answer again once the next
         instruction comes (or the end card does) */
      const ready = () => p.waitForFunction(() => [...document.querySelectorAll('#frame a')].some((x) => /Seguir/.test(x.textContent)) || ![...document.querySelectorAll('#frame button')].some((x) => /^(Luz|Televisor) de la /.test(x.getAttribute('aria-label')) && x.getAttribute('aria-disabled') === 'true'), null, { timeout: 8000 });
      for (let round = 0; round < 9; round++) {
        await ready();
        if (await visible('link', /Seguir/)) break;
        if (round === 2) { await wait(700); await shot('24-grade3-second-house'); }
        for (let k = 0; k < await things.count(); k++) { await things.nth(k).click(); await wait(350); if (await p.getByText(/Iporãite!/).count()) break; }
      }
      if (!(await visible('link', /Seguir/))) throw new Error('the house did not end');
      await wait(700);
      await shot('25-grade3-house-done');
      await click('link', /Seguir/);
      await click('link', /^Jaha!/);
      await sayAll((i, when) => (i === 1 && when === 'said' ? '26-grade3-say' : ''));
      await click('link', /Seguir/);
      await wait(1800);
      await shot('27-grade3-night-done');
    }
  } catch (e) {
    log.push('stopped: ' + String(e).split('\n')[0].slice(0, 300));
    if (p) await shot('zz-stopped').catch(() => {});
  }
  console.log(log.join('\n'));
  if (b) await b.close().catch(() => {});
  process.exitCode = log.some((l) => /^(stopped|pageerror)/.test(l)) ? 1 : 0;
})();
