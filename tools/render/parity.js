// Renders every board twice, with the design canvas's runtime (project/X.dc.html, which loads project/support.js; only
// present locally) and with this repo's runtime (runtime/board.html?b=X.dc.html), and writes both screenshots plus a
// pixel diff report (tools/render/parity_diff.py). Usage: node tools/render/parity.js [Board.dc.html ...]
// Then, for the boards named (all when none is), the new screens of 2.º grado's unit 6, of 3.º grado's units 1 to 6 and
// of the words a night opens with: each board showing that step (window.__tpSample: tpCourse.sampleOf, with that
// grade's voice file), after the same taps on both runtimes (U6, G3, G3B, G3C, G3D and G3E below).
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
/* 3.º grado's second unit: a tale told page by page and its guess, its pictures in order, the map of questions with the
   page that answers one opened, a story made, told and told again, the race said in turns, the question words' cards and
   the big star that asks about both tales; then the words from before that a night opens with. 'turn' is one tap on
   «Upéi» (on «Ndeháma!» where the story told is the child's to tell), 'choose' the first of the pictures a guess or a
   story's question offers, 'then' the wait until the next question comes, 'look' the map's «Ehecha porã». */
const G3B = [
  ['Story.dc.html', { id: 'g3u02n1', game: 'tale', track: 'L2' }, ['tale-1', 'turn', 'turn', 'tale-3', 'turn', 'guess', 'choose', 'guessed', 'turn', 'tale-4']],
  ['Story.dc.html', { id: 'g3u02n2', game: 'tale', track: 'L1', voice: false }, ['cave-off', 'turn', 'turn', 'turn', 'turn', 'cave-off-5']],
  ['Order.dc.html', { id: 'g3u02n1', game: 'order', track: 'L2' }, ['tale']],
  ['Map.dc.html', { id: 'g3u02n2', game: 'wh', track: 'L2' }, ['who', 'answer', 'where', 'look', 'where-page']],
  ['Map.dc.html', { id: 'g3u02n2', game: 'wh', track: 'BI', voice: false }, ['who-off']],
  ['Make.dc.html', { id: 'g3u02n3', game: 'make', track: 'L2' }, ['when', 'choose', 'chosen', 'then', 'who', 'choose', 'then', 'where', 'choose', 'then', 'what', 'choose', 'then',
    'told-1', 'turn', 'turn', 'told-3', 'turn', 'turn', 'mine-1']],
  ['Say.dc.html', { id: 'g3u02n3', game: 'say', track: 'L2' }, ['race', 'hear', 'next', 'race-2']],
  ['Meet.dc.html', { id: 'g3u02n2', track: 'L2' }, ['wh-1', 'next', 'next', 'wh-3']],
  ['Check.dc.html', { id: 'g3u02c', track: 'L2' }, ['tales-1', 'answer', 'tales-2', 'answer', 'tales-3', 'answer', 'tales-4', 'answer', 'tales-5']],
  ['Pick.dc.html', { id: 'g1u02n3', game: 'recall', track: 'L2' }, ['recall', 'answer', 'recall-2']]
];
/* 3.º grado's third and fourth units: a card whose letter of two is marked, the fireflies' jars (two, and three), the
   missing letter, a card that is a sentence, the morning's steps, the day game, a sentence whose tiles are narrower, a
   dialogue, and the big star that asks when something is done */
const G3C = [
  ['Meet.dc.html', { id: 'g3u03n1', track: 'L2' }, ['two-1', 'next', 'two-2']],
  ['Jars.dc.html', { id: 'g3u03n1', game: 'jars', track: 'L2' }, ['jars-1', 'answer', 'jars-2']],
  ['Jars.dc.html', { id: 'g3u03n3', game: 'jars', track: 'L1', voice: false }, ['three-off', 'answer', 'three-off-2']],
  ['Letters.dc.html', { id: 'g3u03n2', game: 'letters', track: 'L2' }, ['two', 'answer', 'two-2']],
  ['Meet.dc.html', { id: 'g3u04n2', track: 'BI', voice: false }, ['day-off']],
  ['Order.dc.html', { id: 'g3u04n1', game: 'steps', track: 'L2' }, ['day']],
  ['Day.dc.html', { id: 'g3u04n2', game: 'day', track: 'L2' }, ['day-1', 'answer', 'day-2']],
  ['Day.dc.html', { id: 'g3u04n2', game: 'day', track: 'BI', voice: false }, ['off']],
  ['Build.dc.html', { id: 'g3u04n3', game: 'sentence', track: 'L2' }, ['day']],
  ['Say.dc.html', { id: 'g3u03n3', game: 'say', track: 'L2' }, ['two', 'hear', 'next', 'two-2']],
  ['Check.dc.html', { id: 'g3u04c', track: 'L2' }, ['day-1', 'answer', 'day-2', 'answer', 'day-3', 'answer', 'day-4', 'answer', 'day-5']]
];
/* 3.º grado's fifth unit: a legend told, its guess, why somebody does something, the map with why and how someone feels,
   the parts of the rhea and its stars, and the big star that asks why */
const G3D = [
  ['Story.dc.html', { id: 'g3u05n1', game: 'tale', track: 'L2' }, ['legend-1', 'turn', 'turn', 'turn', 'legend-4', 'turn', 'turn', 'legend-guess', 'choose', 'turn', 'legend-6']],
  ['Why.dc.html', { id: 'g3u05n1', game: 'why', track: 'L2' }, ['why-1', 'answer', 'why-2', 'answer', 'why-3']],
  ['Why.dc.html', { id: 'g3u05n1', game: 'why', track: 'L1', voice: false }, ['why-off']],
  ['Map.dc.html', { id: 'g3u05n2', game: 'wh', track: 'L2' }, ['legend-1', 'answer', 'legend-2', 'answer', 'legend-3', 'answer', 'legend-4']],
  ['Meet.dc.html', { id: 'g3u05n3', track: 'L2' }, ['parts-1', 'next', 'parts-2']],
  ['Stars.dc.html', { id: 'g3u05n3', game: 'stars', track: 'L2' }, ['stars-1', 'answer', 'stars-2']],
  ['Stars.dc.html', { id: 'g3u05n3', game: 'stars', track: 'BI', voice: false }, ['stars-off']],
  ['Check.dc.html', { id: 'g3u05c', track: 'L2' }, ['legends-1', 'answer', 'legends-2', 'answer', 'legends-3', 'answer', 'legends-4', 'answer', 'legends-5']]
];
/* 3.º grado's sixth unit: the poem's card and its dark window, who lives at each window, a riddle guessed, a riddle and a
   poem of the child's own, and the big star. (What a step is told by the name a board gives what is tapped,
   data-tap, or by a button's place, is written with a # before it) */
const G3E = [
  ['Meet.dc.html', { id: 'g3u06n1', track: 'L2' }, ['wings-1', 'next', 'wings-2']],
  ['Meet.dc.html', { id: 'g3u06n3', track: 'L2' }, ['card', 'verses', 'hear', '#button[aria-label$="Abrir la ventana"]', 'verses-who']],
  ['Who.dc.html', { id: 'g3u06n1', game: 'who', track: 'L2' }, ['who-1', '#[data-tap="guasu"]', '#[data-tap="karumbe"]', 'who-2']],
  ['Who.dc.html', { id: 'g3u06n1', game: 'who', track: 'L1', voice: false }, ['who-off']],
  ['Riddle.dc.html', { id: 'g3u06n2', game: 'riddle', track: 'L2' }, ['riddle-1', '#[data-tap="more"]', 'riddle-2', '#[data-tap="jasy"]', 'riddle-3']],
  ['Riddle.dc.html', { id: 'g3u06n2', game: 'riddle', track: 'BI', voice: false }, ['riddle-off']],
  ['Mine.dc.html', { id: 'g3u06n2', game: 'mine', track: 'L2' }, ['mine-1', '#button[aria-label^="karumbe: "]', 'mine-2']],
  ['Verse.dc.html', { id: 'g3u06n3', game: 'verse', track: 'L2' }, ['verse-1', 'choose', 'verse-2', 'choose', 'verse-3', 'choose', 'verse-4']],
  ['Verse.dc.html', { id: 'g3u06n3', game: 'verse', track: 'L1', voice: false }, ['verse-off']],
  ['Check.dc.html', { id: 'g3u06c', track: 'L2' }, ['riddles-1', 'answer', 'riddles-2', 'answer', 'riddles-3', 'answer', 'riddles-4', 'answer', 'riddles-5']]
];
/* where a round or a question is: the label of the dots in the header («Ronda 2 de 4», «Pregunta 3 de 5», «Cuento 1 de
   2, pregunta 2 de 4», «Parte 1 de 3: inventar, pregunta 2 de 4», «Luciérnaga 2 de 8», «Oración 2 de 6», «Palabra 2 de
   8») */
const AT = "[...document.querySelectorAll('[role=img][aria-label]')].map((e) => e.getAttribute('aria-label')).filter((x) => /^(Ronda|Pregunta|Cuento|Parte|Luciérnaga|Oración|Palabra) \\d/.test(x)).join('|')";
/* the steps that do something (any other name is a screenshot) */
const ACTS = ['next', 'turn', 'card', 'say', 'answer', 'hear', 'obey', 'choose', 'then', 'look'], TAPS = /^#/;
async function act(p, step, errors) {
  /* what can be tapped: not a button turned off (aria-disabled) */
  const enabled = (sel) => p.locator(sel.split(', ').map((x) => x + ':not([aria-disabled="true"])').join(', '));
  const tap = async (sel) => { await enabled(sel).first().click({ timeout: 3000 }); await p.waitForTimeout(700); };
  try {
    if (TAPS.test(step)) { await tap(step.slice(1)); await p.waitForTimeout(900); }
    else if (step === 'next') await upei(p, 700);
    else if (step === 'turn') await tap('a:has-text("Upéi"), button:has-text("Upéi"), a:has-text("Ndeháma!")');
    else if (step === 'choose') await tap('button[aria-pressed]');
    else if (step === 'then') {
      /* a story's question once chosen goes on by itself */
      const was = await p.evaluate(AT);
      await p.waitForFunction(AT + ' !== ' + JSON.stringify(was), null, { timeout: 6000 }).catch(() => {});
      await p.waitForTimeout(700);
    }
    else if (step === 'look') await tap('button:has-text("Ehecha porã")');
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
      /* the pictures to choose among: «Dibujo: …», the fireflies' jars, the parts of the day (their comma written
         \2c, since enabled() parts a list at its commas), the letters' keys, or (the tale's map) each with its words,
         «itakuápe: en la cueva» */
      const kinds = ['button[aria-label^="Dibujo:"]', 'button[aria-label^="Frasco"]', 'button[aria-disabled][aria-label*="\\2c  a la "]', 'button[aria-disabled][aria-label^="Letra "]'];
      let card = 'button[aria-disabled][aria-label*=": "]';
      for (const k of kinds) if (await p.locator(k).count()) { card = k; break; }
      for (let k = 0; k < 6; k++) {
        await enabled(card).first().click({ timeout: 3000 });
        await p.waitForTimeout(400);
        const left = await enabled(card).count();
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
        if (ACTS.includes(step) || TAPS.test(step)) { await act(p, step, errors); continue; }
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
  for (const [name, sample, steps] of U6.concat(G3, G3B, G3C, G3D, G3E)) {
    if (only.length && !only.includes(name)) continue;
    await both(name, canvas.boards[name], sample, steps);
  }
  fs.writeFileSync(OUT + 'report.json', JSON.stringify(report, null, 1));
  await b.close();
  const broken = report.filter((r) => r.ours.errors.length || r.ours.error);
  console.log(report.length + ' screens rendered both ways' + (broken.length ? '; errors on our runtime: ' + broken.map((r) => r.name).join(', ') : ''));
  process.exitCode = broken.length ? 1 : 0;
})();
