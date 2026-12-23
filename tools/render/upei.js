// «Upéi» as a child taps it who hears each thing out: once it is on (a word, a page or Mborevi'i's line plays to its
// end first, and «Upéi» waits for it), and a second time where the first tap only shows what the screen asks for (the
// microphone, in the speaking game). The screen's own count («Palabra 2 de 4», «Ronda 1 de 3») tells whether it went
// on. On the last page of a story a child has made it says «Ndeháma!», since the child tells it next (there it is a
// link; the microphone of the song's last round, which says so too, is not one). When that was the last one, the
// finger rests and the star is looked at: the end card, whose button is where «Upéi» was, stays while a finger goes on
// tapping there (tpCourse.hasty).
// Used by the walkers, overflow.js and site-checks.js: await upei(page, ms), ms the wait after each tap.
module.exports = async (p, ms) => {
  const up = p.locator('a:has-text("Upéi"), button:has-text("Upéi"), a:has-text("Ndeháma!")').first();
  const at = () => p.evaluate(() => [...document.querySelectorAll('[role="img"][aria-label]')].map((x) => x.getAttribute('aria-label')).filter((x) => /\d+ de \d+/.test(x)).join());
  await p.waitForFunction(() => [...document.querySelectorAll('a, button')].some((x) => (/Upéi/.test(x.textContent) || (x.tagName === 'A' && /Ndeháma!/.test(x.textContent))) && x.getAttribute('aria-disabled') !== 'true'), null, { timeout: 20000 }).catch(() => {});
  const was = await at();
  await up.click(); await p.waitForTimeout(ms || 650);
  if (was && await up.count() && (await at()) === was) { await up.click({ timeout: 2000 }).catch(() => {}); await p.waitForTimeout(ms || 650); }
  if (await p.locator('a:has-text("Seguir"), a:has-text("Al juego que sigue")').count()) await p.waitForTimeout(Math.max(0, 1300 - (ms || 650)));
};
