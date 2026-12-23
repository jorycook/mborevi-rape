// Drives the App board like a child would and screenshots the states the standalone boards never show.
const { chromium } = require('playwright');
const upei = require('./upei.js');
const OUT = require('path').resolve(__dirname, '..', '..') + '/render/walk-';
// It exits with code 1 when the walk stopped (or could not start) or the page threw an error, so that a script or a CI
// can tell.
(async () => {
  const log = [];
  let b = null, p = null;
  const wait = (ms) => p.waitForTimeout(ms);
  const shot = async (name) => { await p.screenshot({ path: OUT + name + '.png' }); log.push('shot ' + name); };
  /* (a star's card takes no tap in its first moment, as a question does: tpCourse.hasty) */
  const click = async (role, name, opts) => { const el = p.getByRole(role, { name }).first(); if (/Seguir|juego que sigue/.test(String(name))) { await el.waitFor(); await wait(700); } await el.click(opts); await wait(650); };
  const visible = async (role, name) => (await p.getByRole(role, { name }).count()) > 0 && p.getByRole(role, { name }).first().isVisible();
  try {
    b = await chromium.launch();
    p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
    p.on('pageerror', (e) => log.push('pageerror: ' + String(e).slice(0, 200)));
    await p.goto(require('./url.js')('App.dc.html'), { waitUntil: 'networkidle' });
    await wait(1200);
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
    // Pick: a first try (may be wrong), then answer every round (a question takes no tap in its first moment:
    // tpCourse.hasty)
    const opts = p.getByRole('button', { name: /^Dibujo:/ });
    await wait(700);
    await opts.nth(0).click(); await wait(250);
    await shot('05-pick-first-try');
    for (let round = 0; round < 12 && !(await visible('link', /Seguir/)); round++) {
      /* a round answered right (the first try may have been) gives way to the next one, or to the end card, after
         «Iporãite!» or the word itself: wait for a picture that can be tapped again */
      await p.waitForFunction(() => [...document.querySelectorAll('button')].some((x) => /^Dibujo:/.test(x.getAttribute('aria-label') || '') && x.getAttribute('aria-disabled') !== 'true')
        || [...document.querySelectorAll('a')].some((x) => /Seguir/.test(x.textContent)), null, { timeout: 8000 }).catch(() => {});
      await wait(700);
      const n = await opts.count();
      for (let k = 0; k < n; k++) {
        if (await visible('link', /Seguir/)) break;
        const o = opts.nth(k);
        if ((await o.getAttribute('aria-disabled')) === 'true') continue;
        await o.click(); await wait(300);
        if (round === 1 && k === 0) await shot('06-pick-feedback');
        if ((await p.getByText(/Iporãite!/).count()) > 0) { await wait(1300); break; }
      }
    }
    await shot('07-pick-done');
    await click('link', /Seguir/);
    await click('link', /^Jaha!/);
    await shot('08-third-game');
    // Say: say each phrase, then go on
    for (let i = 0; i < 10; i++) {
      if (await visible('link', /Seguir/)) break;
      if (await visible('button', /Empezar a decirlo|Decirlo otra vez/)) await click('button', /Empezar a decirlo/);
      if (await visible('button', /Terminé de decirlo/)) await click('button', /Terminé de decirlo/);
      if (i === 0) await shot('09-say-heard');
      await upei(p);
    }
    await shot('10-say-done');
    await click('link', /Seguir/);
    await wait(1800);
    await shot('11-main-walked');
    /* the grown-ups' icon opens on a press-and-hold (its ring fills; letting go once it is full opens their screen) */
    const icon = await p.locator('a[aria-label^="Para grandes"]').first().boundingBox();
    await p.mouse.move(icon.x + icon.width / 2, icon.y + icon.height / 2); await p.mouse.down(); await wait(1700); await p.mouse.up(); await wait(650);
    await wait(500);
    await p.evaluate(() => { document.querySelectorAll('*').forEach((el) => { const s = getComputedStyle(el); if (s.overflowY === 'auto' && el.scrollHeight > el.clientHeight) el.scrollTop = el.scrollHeight; }); });
    await wait(400);
    await shot('12-grownups-voice');
  } catch (e) {
    log.push('stopped: ' + String(e).split('\n')[0].slice(0, 300));
    if (p) await shot('zz-stopped').catch(() => {});
  }
  console.log(log.join('\n'));
  if (b) await b.close().catch(() => {});
  process.exitCode = log.some((l) => /^(stopped|pageerror)/.test(l)) ? 1 : 0;
})();
