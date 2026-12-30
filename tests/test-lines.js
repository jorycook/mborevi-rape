/* What a child who does not read yet can hold on to: a picture over every line they say, pictures that speak, and
   vowels that sound. On the boards' values, for every night of every grade, on every track.
   - The say game: each line of the child's own shows a picture (the lesson's, say's pic; or, with its last word
     hidden, that word's), and a tap on it plays the line, as «Ehendu» does; one line has one picture everywhere.
   - Asking leave (1.º grado, unit 6; 2.º grado, unit 3): «Ikatúpa …?» has a picture of its own, a raised hand beside
     the thing, never the thing by itself, and where the child picks a picture the two come side by side once both have
     been met.
   - The first game, the story, the word to build and the letters: a tap on the big picture plays its word or page.
   - The vowels (1.º grado, unit 2, night 1): each letter above plays a word of the night that starts with it, unless
     the round is answered or a word of the six cannot be heard; the letters of the other nights are for looking.
   And what a child who speaks Spanish at home holds on to, the Spanish of all that is said, is right (below). After a
   change of it in the lessons that is meant, node tests/test-lines.js --write makes it on the listening page too.
   Usage: node tests/test-lines.js [--write] */
process.chdir(require('path').join(__dirname, '..')); // paths below are from the repository root
global.window = global; global.document = { addEventListener() {}, removeEventListener() {} }; global.navigator = {};
['tp-sound.js', 'tp-course.js', 'tp-grades.js', 'tp-pics.js', 'tp-sky.js'].forEach((f) => require('../project/' + f));
const fs = require('fs');
const { out } = require('./records.js'); /* whether a listener has taken a word's clip out since */
const C = window.tpCourse, S = window.tpSound;
global.DCLogic = class { constructor(p) { this.props = p || {}; this.state = {}; } setState(x) { this.state = Object.assign({}, this.state, typeof x === 'function' ? x(this.state) : x); } };
const text = (name) => fs.readFileSync('project/' + name + '.dc.html', 'utf8');
const load = (name) => new Function(/<script type="text\/x-dc" data-dc-script[^>]*>([\s\S]*?)<\/script>/.exec(text(name))[1] + '\nreturn Component;')();
const Board = { Say: load('Say'), Letters: load('Letters'), Meet: load('Meet'), Build: load('Build'), Story: load('Story'), Pick: load('Pick') };
const problems = [];
const check = (what, ok, got) => { if (!ok && problems.length < 100) problems.push(what + (got === undefined ? '' : ': ' + (typeof got === 'string' ? got : JSON.stringify(got)))); };
/* a clock of its own, and a sound on it: every clip lasts 500 ms and plays to its end */
let now = 1e12, queue = [], seq = 0, said = [], cur = null;
Date.now = () => now;
global.setTimeout = (fn, ms) => { queue.push({ fn, at: now + (ms || 0), n: ++seq }); return seq; };
global.clearTimeout = (id) => { queue = queue.filter((t) => t.n !== id); };
const run = (ms) => {
  const until = now + ms;
  for (let k = 0; k < 5000 && queue.length; k++) {
    queue.sort((a, b) => a.at - b.at || a.n - b.n);
    if (queue[0].at > until) break;
    const t = queue.shift(); now = Math.max(now, t.at); t.fn();
  }
  now = Math.max(now, until);
};
S.has = () => true; S.coming = () => false; S.ms = () => 500; S.unlock = () => true; S.halt = () => {}; S.beep = () => {};
S.play = (k) => { said.push(k); cur = now; return true; };
S.at = () => (cur === null ? -1 : Math.min(now - cur, 500));
S.over = () => (cur !== null && now - cur >= 500 ? now - cur - 500 : -1);
S.stop = () => { cur = null; };
const TRACKS = ['L1', 'L2', 'BI'];
const act = { finish() {}, go() {}, save() {}, leave: null };
const mount = (name, g, track, id, game, more) => {
  const st = Object.assign(C.sample(g, track, C.sessions(g).findIndex((s) => s.id === id)), { cur: id, game }, more || {});
  const c = new Board[name]({ app: C.view(st), act: Object.assign({}, act) });
  c.v = () => c.renderVals();
  c.v(); if (c.componentDidMount) c.componentDidMount();
  return c;
};
const nights = [];
C.ORDER().forEach((g) => C.sessions(g).forEach((s) => { if (s.ready && s.kind === 'night') nights.push(Object.assign({ g }, { s, id: s.id })); }));

/* ---------- a picture over every line the child says ---------- */
const picOf = {};
let lines = 0;
nights.forEach(({ s }) => (s.data.say || []).forEach((p) => {
  if (p.who) return;
  if (p.pic) {
    check(s.id + ' «' + p.gn + '»: its picture exists', C.pic(p.pic).has, p.pic);
    check(s.id + ' «' + p.gn + '»: one picture wherever it is said', !picOf[p.gn] || picOf[p.gn] === p.pic, picOf[p.gn] + ', ' + p.pic);
    picOf[p.gn] = p.pic;
  }
}));
/* a line that is also a word of a lesson has that word's picture (the request's own, not the thing it asks for) */
nights.forEach(({ s }) => (s.data.words || []).forEach((w) => {
  Object.keys(picOf).forEach((gn) => { if (C.fold(gn) === C.fold(w.gn)) check(s.id + ' «' + w.gn + '»: said with its word\'s picture', picOf[gn] === (w.pic || w.gn), picOf[gn] + ', the word\'s ' + (w.pic || w.gn)); });
}));
for (const { g, s, id } of nights) {
  for (const track of TRACKS) {
    if (C.gamesFor(s, track, {}).indexOf('say') < 0) continue;
    const c = mount('Say', g, track, id, 'say');
    for (let i = 0; i < 12 && !c.v().finished; i++) {
      const v = c.v(), where = id + ' ' + track + ' «' + v.item.gn + '»';
      if (v.item.mine) {
        lines++;
        check(where + ': the child\'s own line shows a picture', v.item.hasPic || v.cloze.on, v.item.es);
        check(where + ': the picture is drawn', (v.item.hasPic ? v.item.pic : v.cloze.pic).has);
        if (v.item.hasPic) {
          said = [];
          v.item.tapPic();
          const key = 'w:' + C.fold(v.item.gn);
          check(where + ': a tap on the picture says the line', !C.voicedKey(key) || said.indexOf(key) >= 0, said.join());
        }
        c.v().mic.tap(); run(1000); c.v().mic.tap();
      } else c.v().listen(); // another's line: heard to its end, then «Upéi» answers
      run(3000);
      c.v().forward({ preventDefault() {} }); run(700);
    }
    check(id + ' ' + track + ': the say game ends', c.v().finished);
  }
}

/* ---------- asking leave is not the thing asked beside ---------- */
const asks = [];
let beside = 0;
nights.forEach(({ g, s }) => (s.data.words || []).forEach((w) => { if (/^Ikatúpa /.test(w.gn)) asks.push({ g, s, w }); }));
check('there are requests to check', asks.length >= 8, asks.length);
asks.forEach(({ g, s, w }) => {
  const plain = C.CONTRAST[w.pic];
  if (w.pic === 'baño') return; // «¿Puedo salir un ratito?»: the bathroom is only ever asked for
  check(s.id + ' «' + w.gn + '»: a picture of its own, set against the thing', !!plain && C.pic(w.pic).has && C.pic(plain).has && w.pic !== plain, w.pic);
  const other = [];
  nights.forEach((n) => (n.s.data.words || []).forEach((x) => { if (x.pic === w.pic && C.fold(x.gn) !== C.fold(w.gn)) other.push(n.id + ' ' + x.gn); }));
  check(s.id + ' «' + w.gn + '»: no other word has its picture', !other.length, other.join());
  /* where a picture is picked: the thing beside it, when the child has met a word with its picture by then, other than
     one the request itself says («haiha» in «Ikatúpa aiporu nde haiha?») */
  const says = C.fold(w.gn).split(/[^\p{L}'\u0303]+/u);
  const met = C.sessions(g).filter((x) => x.kind === 'night' && x.ready && (x.unit < s.unit || (x.unit === s.unit && x.night <= s.night))).some((x) => (x.data.words || []).some((y) => y.pic === plain && says.indexOf(C.fold(y.gn)) < 0));
  if (!met) return;
  beside++;
  const c = mount('Pick', g, 'L2', s.id, 'pick');
  let seen = 0;
  for (let i = 0; i < 9 && !c.v().finished; i++) {
    const v = c.v(), right = v.options.findIndex((o) => JSON.stringify(o.pic) === JSON.stringify(C.pic(w.pic)));
    said = []; v.listen();
    if (said.indexOf('w:' + C.fold(w.gn)) >= 0) { seen++; check(s.id + ' «' + w.gn + '»: picked beside «' + plain + '»', right >= 0 && v.options.some((o) => JSON.stringify(o.pic) === JSON.stringify(C.pic(plain)))); }
    for (let k = 0; k < v.options.length && !c.state.right && !c.state.finished; k++) { c.v().options[k].pick(); run(50); }
    run(4000);
  }
  if (!out(w)) check(s.id + ' «' + w.gn + '»: asked in the picking game', seen > 0);
});

check('some requests are picked beside the thing', beside >= 6, beside);

/* ---------- the big pictures speak ---------- */
const drawn = (name, size, to) => new RegExp('<svg viewBox="0 0 100 100"[^>]*onClick="\\{\\{ ' + to + ' \\}\\}"[^>]*style="width: \\{\\{ ' + size + ' \\}\\}; height: \\{\\{ ' + size + ' \\}\\}').test(text(name));
check('the first game\'s picture', drawn('Meet', 'card.side', 'listen'));
check('the picture of the word to build', drawn('Build', 'picSize', 'listen'));
check('the letters\' picture', drawn('Letters', 'picSize', 'tapPic'));
check('a line\'s picture', drawn('Say', 'item.picSize', 'item.tapPic'));
check('the story\'s picture', /<div data-tap="" onClick="\{\{ tapScene \}\}"[^>]*width: 358px; height: 300px/.test(text('Story')));
{
  const m = mount('Meet', 'g1', 'L2', 'g1u03n1', 'meet'); said = []; m.v().listen();
  check('…says its word', said.join() === 'w:che sy', said.join());
  const b = mount('Build', 'g1', 'L1', 'g1u03n3', 'build'); said = []; b.v().listen();
  const word = b.v().word.gn;
  check('…says the word to build', /^(óga|tupa|apyka)$/.test(word) && said.join() === (out(word) ? '' : 'w:' + C.fold(word)), [word, said.join()]);
  const st = nights.find(({ s }) => s.data.story), t = mount('Story', st.g, 'L2', st.id, 'story'); said = []; t.v().tapScene();
  check('…reads its page', said.join() === 's:' + st.s.data.story + ':1', said.join());
}

/* ---------- the vowels sound ---------- */
for (const track of TRACKS) {
  const c = mount('Letters', 'g1', track, 'g1u02n1', 'letters');
  let v = c.v();
  /* (a listener has taken the clip of one of their words out: they are then for looking, as on the other nights) */
  if (C.session('g1u02n1').data.words.some(out)) { check(track + ': with a vowel nobody hears, the six above are no keys', !v.keyStrip && v.plainStrip, [v.keyStrip, v.plainStrip].join()); continue; }
  check(track + ': the six vowels above are keys', v.keyStrip && !v.plainStrip && v.strip.map((x) => x.t).join('') === 'aeiouy', v.strip.map((x) => x.t).join(''));
  check(track + ': the line under them says so', /Tocá una/.test(v.rule.a), v.rule.a);
  const BASE = { á: 'a', é: 'e', í: 'i', ó: 'o', ú: 'u', ý: 'y' };
  v.strip.forEach((x, k) => {
    said = [];
    x.hear();
    const w = (said[0] || '').slice(2), f = w[0];
    check(track + ' «' + x.t + '»: plays a word that starts with it', said.length === 1 && (BASE[f] || f) === x.t && C.sessions('g1').find((s) => s.id === 'g1u02n1').data.words.some((q) => C.fold(q.gn) === w), said.join());
    check(track + ' «' + x.t + '»: its label does not name the word', x.aria.toLowerCase().indexOf(w) < 0 || w.length === 1, x.aria);
    const now2 = c.v();
    check(track + ' «' + x.t + '»: it alone is lit while its word plays, not the round\'s speaker', now2.strip.filter((y) => y.bg === '#FFD34E').map((y) => y.t).join() === x.t && now2.wave.bars === 0 && now2.talk, now2.strip.map((y) => y.bg).join());
  });
  said = [];
  c.v().listen();
  check(track + ': «Ehendu» then lights its own speaker again', c.v().wave.bars === 1 && c.v().strip.every((y) => y.bg !== '#FFD34E'));
  /* after a miss, a vowel tapped is not cut by the round's word coming back */
  v = c.v();
  const word = said[0];
  const right = v.keys.find((k) => { const f = word.slice(2)[0]; return k.t === (BASE[f] || f); });
  const wrong = v.keys.find((k) => k.t !== right.t);
  wrong.tap(); run(600); said = [];
  c.v().strip[0].hear(); run(1500);
  check(track + ': a vowel tapped after a miss is heard out', said.length === 1, said.join());
  c.v().keys.find((k) => k.t === right.t).tap(); said = [];
  c.v().strip[1].hear();
  check(track + ': once the round is answered the vowels rest', said.length === 0, said.join());
  const quiet = mount('Letters', 'g1', track, 'g1u02n1', 'letters', { voice: false }).v();
  check(track + ': with the voice off they are for looking', !quiet.keyStrip && quiet.plainStrip && !/Tocá/.test(quiet.rule.a), quiet.rule.a);
}
nights.filter(({ s }) => s.data.letters && s.data.letters !== 'first').forEach(({ g, id }) => {
  const v = mount('Letters', g, 'L1', id, 'letters').v();
  check(id + ': its letters above are for looking', !v.keyStrip && v.plainStrip && v.strip.length > 0);
});
{
  const has = window.__tpVoiced, one = Object.assign({}, has);
  delete one['w:ita'];
  window.__tpVoiced = one;
  const v = mount('Letters', 'g1', 'L1', 'g1u02n1', 'letters').v();
  check('a vowel whose word cannot be heard: all six are for looking', !v.keyStrip && v.plainStrip);
  window.__tpVoiced = has;
}

/* ---------- the Spanish of what is said ----------
   Each word, line, answer and card of the nights has the Spanish that the listening page (voces/clips.json) gives its
   clip, where whoever listens reads it beside the voice. Capitals, marks, what stands before a noun («el ñandú», «en el
   campo») and the movement that a poem's line is said with, in brackets before its comma, make no difference. These
   say it otherwise on purpose: what is said, its Spanish in the lessons and there, and why */
const OTHERWISE = [
  ["Mba'éichapa?", '¿Cómo estás?', '¡Hola! ¿Cómo estás?', 'it greets and it asks: here it is the question'],
  ['Che réra…', 'Me llamo…', 'Me llamo… (decí tu nombre)', 'what the child does then is told once, with its line'],
  ['po', 'cinco', 'mano', 'one word, and one clip, for the hand and for five'],
  ['Che po', 'Mi mano (¡tiene cinco dedos!)', 'Mi mano', 'why five is called as the hand'],
  ["ñe'ẽ", 'palabra, idioma', 'palabra, lengua', '«lengua» is the tongue too, which has another word'],
  ['Tesa', 'Ojos', 'ojo', 'a child points at both, and Guarani needs no plural'],
  ['pypore', 'huellas', 'huella', 'the monkey sees many'],
  ['Akaru pyhare.', 'Ceno a la noche.', 'Ceno', 'the day asks when, and the sentence says it'],
  ["ka'a", 'la yerba mate', 'yerba mate (la planta)', 'the card of the legend\'s question is short: its picture is the plant'],
  ['Okyhyjégui.', 'Porque tienen miedo.', 'Porque tiene miedo.', 'the stars are many, and Guarani says it with the same word'],
  ["Ikane'õgui.", 'Porque están cansadas.', 'Porque está cansado.', 'the stars again'],
  ["Vare'águi.", 'Porque tienen hambre.', 'Porque tiene hambre.', 'the stars again'],
  ["ovy'a", 'está contenta', 'está contento', 'of the Moon'],
  ['ipochy', 'está enojada', 'está enojado', 'of the Moon'],
  ['Ipepo', 'tiene alas', 'su ala', 'a clue names a part alone, and says so that somebody has it'],
  ['Ipepo.', 'Tiene alas.', 'su ala', 'a clue again'],
  ['Huguái.', 'Tiene cola.', 'su cola', 'a clue again'],
  ['Tuicha.', 'Es grande.', 'grande', 'a clue is said of somebody, and Guarani needs no «es»'],
  ['Michĩ.', 'Es chico.', 'chico', 'a clue again'],
  ['Mávapa?', '¿Quién es?', '¿Quién?', 'the game asks who is meant, and Guarani needs no «es»']
];
{
  const PAGE = 'voces/clips.json', there = {}, met = new Set();
  let page = fs.readFileSync(PAGE, 'utf8'), beside = 0;
  const clips = JSON.parse(page);
  clips.forEach((c) => {
    if (c.status !== 'alt') there[c.key] = String(c.es).split(' · ')[0]; /* (a note on the clip comes after the dot) */
  });
  const bare = (es) => es.replace(/ \([^()]*\)(?=[,;.]$)/, '').toLowerCase().replace(/[.,;!?¡¿]/g, '').replace(/^(en |al? )?((el|la|los|las|un|una) )?/, '');
  /* what the nights say otherwise than the page, OTHERWISE apart */
  const others = () => {
    const found = [];
    const look = (x, id) => {
      if (!x || typeof x !== 'object') return;
      [[x.gn, x.es], [x.full, x.fullEs]].forEach(([gn, es]) => {
        const key = gn && es && 'w:' + C.fold(gn), was = there[key];
        if (!was) return;
        beside++;
        if (bare(es) === bare(was)) return;
        const why = OTHERWISE.find((o) => C.fold(o[0]) === C.fold(gn) && o[1] === es && o[2] === was);
        if (why) met.add(why); else found.push({ id, gn, es, key, was });
      });
      Object.values(x).forEach((y) => look(y, id));
    };
    nights.forEach(({ s }) => Object.values(s.data).forEach((x) => look(x, s.id)));
    return found;
  };
  if (process.argv.includes('--write')) {
    /* the page takes the lessons' Spanish, for every take of the clip (key#…), each keeping its note, and no more */
    others().forEach(({ gn, es, key, was }) => {
      if (there[key] !== was) return;
      there[key] = es;
      clips.filter((c) => c.key.split('#')[0] === key).forEach((c) => {
        const entry = '"key": ' + JSON.stringify(c.key) + ', "text": ' + JSON.stringify(c.text) + ', "es": ';
        const now = [es].concat(c.es.split(' · ').slice(1)).join(' · ');
        page = page.replace(entry + JSON.stringify(c.es), () => entry + JSON.stringify(now));
      });
      console.log(PAGE + ': «' + gn + '» is «' + es + '», and was «' + was + '»');
    });
    fs.writeFileSync(PAGE, page);
  }
  others().forEach(({ id, gn, es, was }) => check(id + ' «' + gn + '»: its Spanish is not the listening page\'s', false,
    '«' + es + '», not «' + was + '» (if it is meant: node tests/test-lines.js --write writes it in ' + PAGE +
    ' too, or tell why in OTHERWISE)'));
  check('too few texts were found on the listening page', beside > 500, beside);
  OTHERWISE.forEach((o) => check('no lesson says «' + o[0] + '» as OTHERWISE has it any more', met.has(o), o[1]));

  /* …and each line of his own (C.VOICE) has one Spanish, on whichever board it stands: what is written with it there
     (gn: '…', es: …) or under it begins as the page has it, or by quoting the word asked («…») */
  let his = 0;
  const boards = fs.readdirSync('project').filter((f) => /\.dc\.html$|^tp-course\.js$/.test(f));
  Object.values(C.VOICE).forEach((gn) => boards.forEach((f) => {
    const was = (there['u:' + C.fold(gn)] || '').replace(/[.!?]$/, '');
    fs.readFileSync('project/' + f, 'utf8').split(gn).slice(1).forEach((rest) => {
      const code = /^["'], es: ([^}]*)/.exec(rest), under = /^<\/\w+>\s*<\w+[^>]*>([^<]+)/.exec(rest);
      const sentences = code && code[1].split(/, \w+: /)[0].matchAll(/(["'])([«¡¿A-ZÁÉÍÓÚÑ].*?)\1/g);
      const texts = code ? [...sentences].map((m) => m[2]) : under ? [under[1]] : [];
      texts.forEach((es) => {
        his++;
        check(f + ' «' + gn + '»: its Spanish is not the other boards\'', es.startsWith(was) || es.startsWith('«'),
          '«' + es + '», not «' + was + '», as in ' + PAGE);
      });
    });
  }));
  check('too few of his own lines were found on the boards', his > 20, his);
}

console.log(lines + ' lines of the child\'s own said; ' + asks.length + ' requests');
console.log(problems.length ? 'PROBLEMS:\n  ' + problems.join('\n  ') : 'no problems');
process.exitCode = problems.length ? 1 : 0;
