// Renders every board twice, with the design canvas's runtime (project/X.dc.html, which loads project/support.js; only
// present locally) and with this repo's runtime (runtime/board.html?b=X.dc.html), and writes both screenshots plus a
// pixel diff report (tools/render/parity_diff.py). Usage: node tools/render/parity.js [Board.dc.html ...]
// Then, for the boards named (all when none is), the new screens of 2.º grado's unit 6 and of 3.º grado's first unit:
// each board showing that step (window.__tpSample: tpCourse.sampleOf, with that grade's voice file), after the same
// taps on both runtimes (U6 and G3 below).
// Needs a server on 8766 at the repository root: python3 -m http.server 8766 (or BASE=http://127.0.0.1:<port>/)
// Exits with code 1 when a board throws on this repo's runtime (the report keeps each error).
const { chromium } = require('playwright');
const upei = require('./upei.js');
const fs = require('fs');
const path = require('path');
const S = path.resolve(__dirname, '..', '..');
const canvas = JSON.parse(fs.readFileSync(S + '/project/canvas.json', 'utf8'));
const only = process.argv.slice(2);
const OUT = S + '/render/parity/';
fs.mkdirSync(OUT, { recursive: true });
/* 2.º grado's unit 6 on the boards that show it: [board, the step asked for (window.__tpSample), what is done there in
   order]. A name is a screenshot (Board.name); 'next' taps «Upéi» (again where the first tap only shows the
   microphone); 'card' taps on to the text card of the night's first game, after its words; 'answer' answers the round
   or the question shown (each card in turn, until the next one comes: a board on its own deals the same on both
   runtimes); 'say' says a line into the microphone (two taps); 'hear' plays what is shown by its listen button
   («Ehendu», «Ehendu raẽ», «Ehendupaite») and waits for «Upéi»: it waits for a line with a clip (a first round's
   model, every line of a text) to have played, and a board on its own plays nothing by itself */
const U6 = [
  ['Pick.dc.html', { id: 'g2u06n1', game: 'rhyme', track: 'L2' }, ['rhyme', 'answer', 'rhyme-2']],
  ['Pick.dc.html', { id: 'g2u06n1', game: 'rhyme', track: 'BI', voice: false }, ['rhyme-off']],
  ['Say.dc.html', { id: 'g2u06n1', game: 'say', track: 'L2' }, ['hear', 'next', 'cloze', 'say', 'cloze-in']],
  ['Say.dc.html', { id: 'g2u06n2', game: 'twister', track: 'L1', voice: false }, ['twister-off', 'next', 'next', 'next', 'twister-end']],
  ['Say.dc.html', { id: 'g2u06n3', game: 'song', track: 'BI' }, ['song', 'hear', 'next', 'song-2', 'next', 'song-3', 'next', 'song-end']],
  ['Meet.dc.html', { id: 'g2u06n1', track: 'L2' }, ['card', 'poem']],
  ['Meet.dc.html', { id: 'g2u06n2', track: 'L1', voice: false }, ['card', 'twister-off']],
  ['Meet.dc.html', { id: 'g2u06n3', track: 'BI' }, ['card', 'song', 'hear', 'next', 'song-end']],
  ['Check.dc.html', { id: 'g2u06c', track: 'L2' }, ['u6-1', 'answer', 'u6-2', 'answer', 'u6-3', 'answer', 'u6-4', 'answer', 'u6-5']]
];
/* 3.º grado's first unit, in the same way: what each task needs, the house whose rooms the child sets right ('answer'
   tries each thing until one obeys), the steps of a recipe, a sentence put in order, a thing's card with its use, and
   the big star that asks what a task needs and what comes next */
const G3 = [
  ['Pick.dc.html', { id: 'g3u01n1', game: 'use', track: 'L2' }, ['use', 'answer', 'use-2']],
  ['Pick.dc.html', { id: 'g3u01n1', game: 'use', track: 'L1', voice: false }, ['use-off']],
  ['House.dc.html', { id: 'g3u01n2', game: 'house', track: 'L2' }, ['house', 'obey', 'house-2']],
  ['House.dc.html', { id: 'g3u01n2', game: 'house', track: 'BI', voice: false }, ['house-off']],
  ['Order.dc.html', { id: 'g3u01n3', game: 'steps', track: 'L2' }, ['steps']],
  ['Build.dc.html', { id: 'g3u01n3', game: 'sentence', track: 'L2' }, ['sentence']],
  ['Meet.dc.html', { id: 'g3u01n1', track: 'L2' }, ['use', 'next', 'use-2']],
  ['Meet.dc.html', { id: 'g3u01n3', track: 'BI', voice: false }, ['steps-off']],
  ['Say.dc.html', { id: 'g3u01n2', game: 'say', track: 'L2' }, ['hear', 'next', 'child']],
  ['Check.dc.html', { id: 'g3u01c', track: 'L2' }, ['g3-1', 'answer', 'g3-2', 'answer', 'g3-3', 'answer', 'g3-4', 'answer', 'g3-5']]
];
/* where a round or a question is: the label of the dots in the header («Ronda 2 de 4», «Pregunta 3 de 5») */
const AT = "[...document.querySelectorAll('[role=img][aria-label^=\"Ronda \"], [role=img][aria-label^=\"Pregunta \"]')].map((e) => e.getAttribute('aria-label')).join('|')";
async function act(p, step, errors) {
  /* what can be tapped: not a button turned off (aria-disabled) */
  const enabled = (sel) => p.locator(sel.split(', ').map((x) => x + ':not([aria-disabled="true"])').join(', '));
  const tap = async (sel) => { await enabled(sel).first().click({ timeout: 3000 }); await p.waitForTimeout(700); };
  try {
    if (step === 'next') await upei(p, 700);
    else if (step === 'card') {
      for (let k = 0; k < 9 && !(await p.locator('button[aria-labelledby]').count()); k++) await upei(p, 700);
    } else if (step === 'say') { await tap('button[aria-label="Empezar a decirlo"]'); await tap('button[aria-label="Terminé de decirlo"]'); }
    else if (step === 'hear') {
      await tap('button[aria-label^="Ehendu"], button[aria-label^="Escuchar "]');
      await enabled('a:has-text("Upéi"), button:has-text("Upéi")').first().waitFor({ timeout: 20000 });
    } else if (step === 'answer') {
      /* each card in turn: a wrong one turns off and the others stay; the right one turns them all off until the next
         round or question comes */
      const was = await p.evaluate(AT);
      for (let k = 0; k < 4; k++) {
        await enabled('button[aria-label^="Dibujo:"]').first().click({ timeout: 3000 });
        await p.waitForTimeout(400);
        const left = await enabled('button[aria-label^="Dibujo:"]').count();
        if (await p.waitForFunction(AT + ' !== ' + JSON.stringify(was), null, { timeout: left ? 300 : 6000 }).then(() => true, () => false)) break;
      }
      await p.waitForTimeout(700);
    } else if (step === 'obey') {
      /* each lamp and set of the house in turn, until the one the instruction names has done it and the next comes */
      const now = "(document.querySelector('[role=img][aria-label^=\"Instrucción \"]') || { getAttribute() {} }).getAttribute('aria-label')";
      const was = await p.evaluate(now);
      const things = p.locator('button[aria-label^="Luz de la "], button[aria-label^="Televisor de la "]');
      for (let k = 0; k < await things.count(); k++) {
        await things.nth(k).click({ timeout: 3000 });
        if (await p.waitForFunction(now + ' !== ' + JSON.stringify(was), null, { timeout: 6000 }).then(() => true, () => false)) break;
      }
      await p.waitForTimeout(700);
    }
  } catch (e) { errors.push(step + ': ' + String(e).split('\n')[0].slice(0, 160)); }
}
(async () => {
  const b = await chromium.launch();
  const report = [];
  /* a board rendered on both runtimes: steps (screenshot names, or what is done before them; a plain board has one
     screenshot, its own sample) */
  const both = async (name, fr, sample, steps) => {
    const shots = {};
    for (const [kind, url] of [['canvas', 'project/' + name], ['ours', 'runtime/board.html?b=' + name]]) {
      const p = await b.newPage({ viewport: { width: fr.w, height: fr.h }, deviceScaleFactor: 1 });
      await p.emulateMedia({ reducedMotion: 'reduce' });
      const errors = [];
      p.on('pageerror', (e) => errors.push(String(e).slice(0, 200)));
      p.on('console', (m) => { if (m.type() === 'error' && !/Expected (moveto|number)|attribute d:|attribute (viewBox|width|height|transform|cx|cy|r|opacity)/.test(m.text())) errors.push(m.text().slice(0, 200)); });
      if (sample) await p.addInitScript((s) => { window.__tpSample = JSON.parse(s); }, JSON.stringify(sample));
      await p.goto(require('./url.js').BASE + url, { waitUntil: 'networkidle' });
      await p.evaluate(() => document.fonts.ready);
      await p.waitForTimeout(1600);
      for (const step of steps || ['']) {
        if (['next', 'card', 'say', 'answer', 'hear', 'obey'].includes(step)) { await act(p, step, errors); continue; }
        const file = OUT + name.replace('.dc.html', '') + (step ? '.' + step : '') + '.' + kind + '.png';
        await p.screenshot({ path: file });
        (shots[step] = shots[step] || {})[kind] = { file, errors };
      }
      const error = await p.evaluate(() => document.body.getAttribute('data-error'));
      Object.values(shots).forEach((x) => { if (x[kind]) x[kind].error = error; });
      await p.close();
    }
    Object.entries(shots).forEach(([step, x]) => report.push({ name: name + (step ? ' ' + step : ''), w: fr.w, h: fr.h, canvas: x.canvas, ours: x.ours }));
  };
  for (const name of canvas.order) {
    if (only.length && !only.includes(name)) continue;
    await both(name, canvas.boards[name]);
  }
  for (const [name, sample, steps] of U6.concat(G3)) {
    if (only.length && !only.includes(name)) continue;
    await both(name, canvas.boards[name], sample, steps);
  }
  fs.writeFileSync(OUT + 'report.json', JSON.stringify(report, null, 1));
  await b.close();
  const broken = report.filter((r) => r.ours.errors.length || r.ours.error);
  console.log(report.length + ' screens rendered both ways' + (broken.length ? '; errors on our runtime: ' + broken.map((r) => r.name).join(', ') : ''));
  process.exitCode = broken.length ? 1 : 0;
})();
