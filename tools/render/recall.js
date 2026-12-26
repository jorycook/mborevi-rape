// The words from before («Nemandu'ápa?», tpCourse.RECALL), which a night not begun yet opens on, played as a child
// would: in each round, after a rest (a question takes no tap in its first moment: tpCourse.hasty), the pictures tapped
// one after another until one is right, then «¡Vamos!» (after a rest too), on to the night's first game. Nothing on any
// other screen. Used by the walkers and site-checks.js after the tap that opens a night's first game: await
// recall(page), how many rounds it played.
module.exports = async (p) => {
  const title = () => p.evaluate(() => (document.querySelector('h1') || {}).textContent || '');
  const name = await p.evaluate(() => (window.tpCourse && window.tpCourse.RECALL ? window.tpCourse.RECALL.gn : ''));
  if (!name || (await title()) !== name) return 0;
  const round = () => p.evaluate(() => { const d = document.querySelector('[role="img"][aria-label^="Ronda "]'); return d && [...document.querySelectorAll('button[aria-disabled]')].length ? d.getAttribute('aria-label') : ''; });
  const cards = p.locator('button[aria-disabled]');
  let rounds = 0;
  for (; rounds < 9; rounds++) {
    const was = await round();
    if (!was) break;
    await p.waitForTimeout(700);
    for (let k = 0; k < (await cards.count()); k++) {
      await cards.nth(k).click(); await p.waitForTimeout(150);
      if (await cards.evaluateAll((l) => l.every((x) => x.getAttribute('aria-disabled') === 'true'))) break;
    }
    await p.waitForFunction((was) => { const d = document.querySelector('[role="img"][aria-label^="Ronda "]'); return !document.querySelector('button[aria-disabled]') || (d && d.getAttribute('aria-label') !== was); }, was, { timeout: 8000 });
  }
  await p.waitForTimeout(700);
  await p.getByRole('link', { name: /¡Vamos!/ }).first().click();
  await p.waitForTimeout(650);
  return rounds;
};
