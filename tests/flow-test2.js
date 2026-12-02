process.chdir(require('path').join(__dirname, '..')); // paths below are from the repository root
global.window = global; global.document = { addEventListener() {} }; global.navigator = {};
window.__tpSalt = ''; /* the same game at every play */
['tp-sound.js', 'tp-course.js', 'tp-grades.js', 'tp-pics.js', 'tp-sky.js'].forEach((f) => require('../project/' + f));
const fs = require('fs'); const C = window.tpCourse;
global.DCLogic = class { constructor(p) { this.props = p || {}; this.state = {}; } setState(x) { this.state = Object.assign({}, this.state, typeof x === 'function' ? x(this.state) : x); } };
const timers = []; global.setTimeout = (fn) => { timers.push(fn); return 1; }; global.clearTimeout = () => {};
const flush = () => { while (timers.length) timers.shift()(); };
const load = (name) => { const s = fs.readFileSync('project/' + name + '.dc.html', 'utf8'); const js = /<script type="text\/x-dc" data-dc-script[^>]*>([\s\S]*?)<\/script>/.exec(s)[1]; return new Function(js + '\nreturn Component;')(); };
const E = { preventDefault() {} };
let finished = [];
/* a game that does not reach its end is a problem: they are listed at the end, and the run then fails (exit code 1) */
const problems = [];
process.on('exit', () => {
  console.log(problems.length ? 'PROBLEMS:\n  ' + problems.join('\n  ') : 'no problems');
  if (problems.length) process.exitCode = 1;
});
const act = Object.assign({}, C.handlers(() => ({}), () => {}), { finish: (k) => finished.push(k), checked: (a, b) => finished.push('checked ' + a + '/' + b), go: () => {}, open: () => {} });
let now = 1e12; Date.now = () => now;
function play(track, grade, id, game, check) {
  const st = Object.assign(C.sample(grade, track, C.sessions(grade).findIndex((s) => s.id === id)), { cur: id, game });
  const app = C.view(st);
  const scr = game ? C.GAMES[game].screen : 'Check';
  const c = new (load(scr))({ app, act });
  let v = c.renderVals();
  if (check) check(v, c);
  /* to the end: the story to its end card when it has one (finished), else to its last page */
  for (let i = 0; i < 80 && !v.finished && !(v.last && !('finished' in v)); i++) {
    now += 1000;
    if (scr === 'Meet') v.next();
    else if (scr === 'Pick' || scr === 'Check') v.options.forEach((o) => o.pick());
    else if (scr === 'Build' || scr === 'Letters') v.keys.forEach((k) => k.tap());
    else if (scr === 'Say') { v.mic.tap(); v = c.renderVals(); v.mic.tap(); v = c.renderVals(); v.forward(E); }
    else if (scr === 'Story') v.forward(E);
    else if (scr === 'YesNo') v.answers.forEach((o) => o.pick());
    else if (scr === 'Catch') v.stars.forEach((o) => o.pick());
    else if (scr === 'Pairs') { const n = v.cards.length; for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) { v = c.renderVals(); v.cards[a].flip(); v = c.renderVals(); v.cards[b].flip(); flush(); } }
    flush(); v = c.renderVals();
  }
  (v.done || v.forward)(E);
  const end = v.finished === undefined ? '' : (v.finished ? 'finished' : (v.last ? 'last page' : 'NOT FINISHED'));
  if (end === 'NOT FINISHED') problems.push(track + ' ' + id + ' ' + scr + ' NOT FINISHED');
  console.log(track, id, scr, '->', finished[finished.length - 1], end, v.announce ? '| ' + v.announce : '');
}
const oralPairs = (v) => {
  const kinds = [...new Set(v.cards.map((c) => c.kind || (c.showWord ? 'word' : 'pic')))].sort().join(' + ');
  console.log('   pairs deck: ' + ({ 'pic + sound': 'sound + picture (by ear)', pic: 'picture + picture', 'pic + word': 'picture + word (reading)' }[kinds] || kinds));
};
/* 1.º grado: its first unit is played by ear on every track, the alphabet unit is unit 2, and a child with Guarani
   at home reads and builds from unit 3 (the family) */
play('L1', 'g1', 'g1u01n1', 'pick');
play('L1', 'g1', 'g1u03n1', 'read');
play('L1', 'g1', 'g1u03n3', 'build');
play('L1', 'g1', 'g1u02n1', 'letters');
play('L1', 'g1', 'g1u02n2', 'letters');
play('BI', 'g1', 'g1u02n3', 'letters');
play('L1', 'g1', 'g1u04n3', 'build');
play('BI', 'g1', 'g1u06n2', 'build');
play('L2', 'g1', 'g1u01n1', 'say');
play('L2', 'g1', 'g1u03n1', 'say');
/* by ear, a night with no word heard: the unit's words with the night's pictures */
play('L2', 'g1', 'g1u04n1', 'say');
play('L2', 'g1', 'g1u08n3', 'story');
/* the puso night by ear has one word heard: the same picture twice; read, a picture and its word */
play('L2', 'g1', 'g1u02n3', 'pairs', oralPairs);
play('L1', 'g1', 'g1u02n3', 'pairs', oralPairs);
play('L2', 'g2', 'g2u01n1', 'pick');
play('L2', 'pre', 'preu01n1', 'pick');
play('L2', 'pre', 'preu02n2', 'pairs', oralPairs);
play('L2', 'pre', 'preu06n3', 'story');
play('L1', 'g1', 'g1u05c', null, (v) => console.log('   big star mode: ' + (v.readMode ? 'read' : 'listen')));
play('L2', 'g1', 'g1u05c', null, (v) => console.log('   big star mode: ' + (v.readMode ? 'read' : 'listen')));
play('L1', 'g1', 'g1u01c', null, (v) => console.log('   big star mode: ' + (v.readMode ? 'read' : 'listen') + ' (unit 1 is played by ear)'));
play('L2', 'pre', 'preu05c', null);
/* the new games: by ear and, for the catch, reading */
play('L2', 'pre', 'preu01n3', 'yesno');
play('L1', 'pre', 'preu03n3', 'yesno');
play('L2', 'g1', 'g1u06n3', 'yesno');
play('L2', 'g1', 'g1u03n2', 'catch');
play('L1', 'g1', 'g1u03n2', 'catch');
/* 2.º grado unit 5 («Moõpa?»), every step before it done (C.sample), whether or not the path reaches it yet: the place
   game on each night (night 2's card with no voice is read), its scene cards met, a dialogue */
play('L2', 'g2', 'g2u05n1', 'place');
play('BI', 'g2', 'g2u05n2', 'place');
play('L1', 'g2', 'g2u05n3', 'place');
play('L2', 'g2', 'g2u05n2', 'meet');
play('L1', 'g2', 'g2u05n1', 'say');
play('BI', 'g2', 'g2u05c', null);
