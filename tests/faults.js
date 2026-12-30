/* Are the tests awake? Small faults, each of a kind a slip of the hand could make, are put into a copy of the app one at
   a time, and the test named beside each must fail. A test that says «no problems» with its fault in place does not hold
   what it says it holds. (Two hundred green lights tell nothing of a light that cannot turn red.)
   - The copy is made in the computer's folder for temporary files, one for each of four at once, and taken away at the
     end: the project itself is never touched.
   - A fault whose text is no longer in its file, or is there twice, is told too: the code has changed, and the fault is
     to be written again beside it.
   - Most of those of index.html, some of the runtime's, a night whole and what lies over what on a screen are seen only
     in a browser (Playwright: docs/preview.md): with --site, by the parts of tools/render/site-checks.js named beside
     them, or by fits.js and walk-site.js.
   To run before a release, and after a change to a test or to what it holds. Ten minutes; with --site, more than an
   hour more.
   Usage: node tests/faults.js [--site] [--list] [--share=1/3] [WORD…]   (with words: the faults whose line has one of
   them; --share: the first, second or third of three parts of them, for as many computers at work at the same time) */
const fs = require('fs'), os = require('os'), path = require('path');
const { spawn, execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..');
const B = (name) => 'project/' + name + '.dc.html', C = 'project/tp-course.js', G = 'project/tp-grades.js', SOUND = 'project/tp-sound.js', SITE = 'index.html';
const SKY = 'project/tp-sky.js', DC = 'runtime/dc.js';

/* what a child would meet · the file · what is there · what is put in its place · the test that must tell */
const FAULTS = [
  /* the engine: what is asked, and beside what */
  ['the word just asked is asked again at once', C, "    if (more[0] === list[list.length - 1]) more.push(more.shift());\n", '', 'test-engine.js'],
  ['every wrong picture is of an earlier night: tonight\'s only one is the answer', C, "Math.min(n, out.length + 1), tonight);", 'n, tonight);', 'test-engine.js'],
  ['a wrong picture is of a night to come', C, "fill(bands[1].concat(bands[2]), 'o'", "fill(bands[3].concat(bands[1], bands[2]), 'o'", 'test-engine.js'],
  ['meat, which is red, is a wrong picture of red', C, "'c-pytã': ['juru', \"so'o\"],", "'c-pytã': ['juru'],", 'test-engine.js'],
  ['the child asleep under the stars is a wrong picture of the star', C, "'tandepyhare', 'ake', 'akaru-pyhare', 'n1'", "'tandepyhare', 'n1'", 'test-engine.js'],
  ['the bone in the meat is a wrong picture of the bone', C, ", kangue: [\"so'o\"]", '', 'test-engine.js'],
  ['a screen reader reads a spelling with a mark as the one without', C, 'return m[2].test(t) ? m[0] : m[1]; });', 'return m[2].test(t) ? m[1] : m[0]; });', 'test-engine.js'],
  ['three words from before in 3.º grado too', C, 'most: 3, many: 5,', 'most: 3, many: 3,', 'test-recall.js'],
  ['the words from before are all of the grade before, every night', C, 'take(before, 1);', 'take(before, most);', 'test-recall.js'],
  ['every night of «¿Dónde está?» has the name of the night of orders', C, "k === 'place' && n.orders ? 'house' : k", "k === 'place' ? 'house' : k", 'test-engine.js'],
  ['the fireflies and the day have each other\'s picture', C, "screen: 'Jars', skill: 'ahendu', pic: 'g:jars'", "screen: 'Jars', skill: 'ahendu', pic: 'g:day'", 'test-pics.js'],
  ['the end of the day wishes no good night', C, "es: '¡Que tengas buenas noches!'", "es: '¡El cielo se llenó de luciérnagas!'", 'test-g3-unit4.js'],
  ['the big star shows the morning where the afternoon is said', C, "{ gn: 'pyhareve', es: 'a la mañana', pic: 'ára-pyhareve' }, { gn: \"ka'aru\", es: 'a la tarde', pic: \"ára-ka'aru\" }", "{ gn: 'pyhareve', es: 'a la mañana', pic: \"ára-ka'aru\" }, { gn: \"ka'aru\", es: 'a la tarde', pic: 'ára-pyhareve' }", 'test-bigstar.js'],
  ['the big star tells the meaning of a word whose first letter it asks', C, "hide: mode === 'first' || mode === 'start' };", 'hide: false };', 'test-engine.js'],
  ['a right guess in «¿Sí o no?» takes a word missed off those to go over', C, "ok && st.game === 'yesno' ? st.missed : ", '', 'test-engine.js'],
  /* the engine: what was played, kept and counted */
  ['a night played whole is to be played again once its games are others', C, '    if (had.ok) return true;\n', '',
    'test-engine.js'],
  ['from the night just played he walks back to one left behind, not on to the next', C,
    'for (var j = i + 1; j < list.length; j++) if (', 'for (var j = 0; j < list.length; j++) if (', 'test-engine.js'],
  ['a night over, he walks to the first one left of the grade, not on from where he is', C,
    'var nx = C.onward(then, id);', 'var nx = C.next(then, C.gradeOf(id));', 'test-engine.js'],
  ['a big star lit, he walks to the first night left of the grade, not on from where he is', C,
    'var nx = C.onward(Object.assign({}, st, { checks: checks }), id);',
    'var nx = C.next(Object.assign({}, st, { checks: checks }), C.gradeOf(id));', 'test-engine.js'],
  ['a child with nights left in their own grade is sent to a lower one meanwhile', C,
    '    if (home && left(home)) return home;\n', '', 'test-engine.js'],
  ['of the two results of a big star, in two copies of the app, the worse one stays', C,
    'b.stars > a.stars || (b.stars === a.stars && b.score > a.score) ? b : a; }',
    'b.stars < a.stars || (b.stars === a.stars && b.score < a.score) ? b : a; }', 'test-engine.js'],
  ['the words learnt in every grade are counted in each', C,
    '      if (g && C.gradeOf(id) !== g) return;\n      var s = C.session(id);', '      var s = C.session(id);',
    'test-engine.js'],
  /* the player */
  ['no word sounds on any phone: its clip is not joined to the loudspeaker', SOUND,
    '        node.connect(ctx.destination);\n', '', 'test-tune.js'],
  ['no word starts on any phone', SOUND, '        else node.start();\n', '', 'test-tune.js'],
  ['every word plays, and is silent: its clip has no sound in it', SOUND, '        node.buffer = buffer;\n', '',
    'test-tune.js'],
  ['after a call no word sounds: the phone\'s output is left asleep', SOUND,
    "if (ctx.state !== 'running' && ctx.state !== 'closed') {", "if (ctx.state === 'running') {", 'test-tune.js'],
  ['on an iPhone with its silent switch on no word sounds', SOUND, '      if (api.any()) media(ctx);\n', '',
    'test-tune.js'],
  ['a right answer and a mistake make no sound', SOUND,
    '        g.connect(c.destination);\n        o.start(at);', '        o.start(at);', 'test-tune.js'],
  ['a right answer and a mistake sound so softly that nobody hears them', SOUND,
    '        g.gain.linearRampToValueAtTime(peak, at + 0.01);\n', '', 'test-tune.js'],
  ['a right answer and a mistake stop sounding as they start', SOUND, 'o.stop(at + 0.15);', 'o.stop(at);',
    'test-tune.js'],
  ["Mborevi'i never says a word: the file of his lines is not in the player's list", SOUND,
    '"tp-sound-pre.js", "tp-sound-ui.js"];', '"tp-sound-pre.js"];', 'test-engine.js'],
  /* the site round the app, which GitHub serves from a folder (index.html's too is seen here without a browser) */
  ['on GitHub the app never opens without a connection: its worker is asked for at the root of the server', SITE,
    "sw.register('sw.js')", "sw.register('/sw.js')", 'test-boards.js'],
  ['on GitHub the app never opens without a connection: its worker is to serve the whole server, which GitHub refuses',
    SITE, "sw.register('sw.js')", "sw.register('sw.js', { scope: '/' })", 'test-boards.js'],
  ['on GitHub the app never opens without a connection: its worker is asked for one folder above the site', SITE,
    "sw.register('sw.js')", "sw.register('../sw.js')", 'test-boards.js'],
  ["the app's icon on a phone opens a page that is not there", 'manifest.webmanifest',
    '"start_url": "./"', '"start_url": "/"', 'test-boards.js'],
  ["the app's icon on a phone opens the folder above the site", 'manifest.webmanifest',
    '"start_url": "./"', '"start_url": "../"', 'test-boards.js'],
  /* what draws the boards on the site */
  ["the app's own letters are not taken: g̃ is drawn with those that the phone has", DC,
    'if (href.indexOf(k) === 0) return', 'if (href.indexOf(k) === 1) return', 'test-boards.js'],
  ['where a board has nothing to say the screen says «false»', DC,
    'if (v == null || v === false || v === true)', 'if (v == null)', 'test-boards.js'],
  ['a screen that cannot be had leaves the page empty, with no way back', DC,
    'whole: size[0] >= 390 &&', 'whole: size[0] > 390 &&', 'test-boards.js'],
  /* listen and choose */
  ['after a mistake he says the word asked, not what the picture tapped is called', B('Pick'), "const own = 'w:' + C.fold(o.gn || '')", "const own = 'w:' + C.fold(target.gn || '')", 'test-games.js pick'],
  ['the card named after a mistake is not lit', B('Pick'), 'this.setState({ naming: k }); C.listen(this, own);', 'C.listen(this, own);', 'test-games.js pick'],
  ['the picture tapped is kept to go over, not the word missed', B('Pick'), 'act.tried(target.gn, isT, target.of);', 'act.tried(o.gn, isT, target.of);', 'test-recall.js'],
  ['a right answer sounds as a mistake', B('Pick'), "if (isT) {\nthis.beep('right');\n/* the word once more", "if (isT) {\nthis.beep('wrong');\n/* the word once more", 'test-games.js pick'],
  ['the card tapped no longer shows its word', B('Pick'), "wordOn: tapped, head: tapped ? o.gn : ''", "wordOn: false, head: tapped ? o.gn : ''", 'test-games.js pick'],
  ['three pictures, not four, from 1.º grado on', B('Pick'), 'const many = four ? 3 : 2;', 'const many = 2;', 'test-games.js pick'],
  ['the next round cuts off a long word that has just been praised', B('Pick'), 'const wait = Math.max(task ? 1600 : 1100, word && S.ms ? S.ms(after) + (task ? 700 : 400) : 0);\nthis.setState({ right: true, oops: false, naming: -1,', 'const wait = task ? 1600 : 1100;\nthis.setState({ right: true, oops: false, naming: -1,', 'test-heard.js'],
  ['a screen reader is not told which answer glows after two misses', B('Pick'), "(hint && isT ? ', brilla' : '')", "''", 'test-games.js pick'],
  ["the cards of the picking game show one another's pictures", B('Pick'), "pic: o.pic, key: o.picKey,\nat: k === 2 && opts.length === 3 ?", "pic: opts[(k + 1) % opts.length].pic, key: o.picKey,\nat: k === 2 && opts.length === 3 ?", 'test-shown.js cards'],
  /* the star catching */
  ['a star to catch shows the picture of another', B('Catch'), "pic: w ? w.pic : C.pic(''),", "pic: w ? (P.rounds[r].stars.filter((x) => x && x !== w)[0] || w).pic : C.pic(''),", 'test-shown.js cards'],
  ['a star missed is not kept to go over', B('Catch'), 'if (this.props.act && this.props.act.tried && !st.wrong.length) this.props.act.tried(P.rounds[r].target.gn, false);', '', 'test-recall.js'],
  ['after a mistake he names another star', B('Catch'), "'w:' + C.fold((P.rounds[r].stars[z] || {}).gn || '');", "'w:' + C.fold((P.rounds[r].stars[0] || {}).gn || '');", 'test-games.js catch'],
  ['the star caught flies away from the jar', B('Catch'), '(844 - JAR[1] + c[1])', '(844 + JAR[1] + c[1])', 'test-seen.js'],
  ['the stars lie over one another', B('Catch'), 'const BIG = { 3: 180, 4: 172 };', 'const BIG = { 3: 250, 4: 250 };', 'test-seen.js'],
  /* the fireflies */
  ['the right jar sounds as a mistake', B('Jars'), "this.missed = null;\nthis.beep('right');", "this.missed = null;\nthis.beep('wrong');", 'test-games.js jars'],
  ['the word found is written with its letters out of place', B('Jars'), '{{ word.b }}</span>{{ word.c }}</span>', '{{ word.c }}</span>{{ word.b }}</span>', 'test-seen.js'],
  ['a tap on the firefly\'s picture says nothing', B('Jars'), '<button type="button" onClick="{{ listen }}" aria-label="{{ listenAria }}"', '<button type="button" aria-label="{{ listenAria }}"', 'test-seen.js'],
  ['the next firefly comes before a long word is over', B('Jars'), 'const wait = Math.max(1900, said && S.ms ? S.ms(key) + 900 : 0);', 'const wait = 1900;', 'test-heard.js'],
  ['the lids are of other colours than the letters', B('Jars'), 'tint: TINT[j % TINT.length]', 'tint: TINT[(j + 1) % TINT.length]', 'test-seen.js'],
  /* the day */
  ['the small sky of the night has the sun, and those of the day the moon', B('Day'), "sun: t === 'pyhare' ? 0 : 1, moon: t === 'pyhare' ? 1 : 0,", "sun: t === 'pyhare' ? 1 : 0, moon: t === 'pyhare' ? 0 : 1,", 'test-day.js'],
  ['the morning is called «la tarde» after a mistake', B('Day'), "ground: '#7CC47A', es: 'la mañana'", "ground: '#7CC47A', es: 'la tarde'", 'test-day.js'],
  ['no moon comes up at night', B('Day'), 'pyhare: { turn: 164,', 'pyhare: { turn: 84,', 'test-day.js'],
  ['the sun goes down in the east', B('Day'), "\"ka'aru\": { turn: 38,", "\"ka'aru\": { turn: 322,", 'test-day.js'],
  ['the hour is written at the wrong end of the sentence', B('Day'), '{{ order.b }}</span>{{ order.c }}</div>', '{{ order.c }}</span>{{ order.b }}</div>', 'test-seen.js'],
  /* why: the deed and its reason */
  ['a phone with older copies of the scenes tells the legends over the pictures of another tale', C, ': /^(race|cave):/.test(x); })', ': true; })', 'test-tales.js'],
  ['a phone with an older copy of the map is asked why by a map that does not know it', C, '&& kinds.every(function (k) { return asked.indexOf(k) >= 0; });', '&& kinds.every(function (k) { return asked.indexOf(k) >= -1; });', 'test-tales.js'],
  ['a night that asks why is told by scenes from before it', C, "scenes.push(x.scene + ':' + n);", "scenes.push('race:' + n);", 'test-tales.js'],
  ['the scenes do not say what they draw', B('Scene'), 'window.tpCourse.knows.Scene = Object.keys(SCENES);', 'window.tpCourse.knows.Scene = undefined;', 'test-tales.js'],
  ['the question map does not say what it asks', B('Map'), 'window.tpCourse.knows.Map = Object.keys(OTHER);', 'window.tpCourse.knows.Map = undefined;', 'test-tales.js'],
  ['the reason rings after the first mistake', B('Why'), 'const hint = wrong.length >= 2 && open;', 'const hint = wrong.length >= 1 && open;', 'test-why.js'],
  ['a finger that taps a reason twice makes two mistakes', B('Why'), 'Math.abs(Date.now() - this.missed.t) < 450) return;', 'Math.abs(Date.now() - this.missed.t) < 4) return;', 'test-why.js'],
  ['the stage shows why before the answer', B('Why'), "(st.right ? ':3' : wrong.length ? ':2' : ':1')", "(st.right || wrong.length ? ':3' : ':1')", 'test-why.js'],
  ['the stage does not show what is done after a mistake', B('Why'), "(st.right ? ':3' : wrong.length ? ':2' : ':1')", "(st.right ? ':3' : ':1')", 'test-why.js'],
  ['the reasons tell from the start how many each will have', B('Why'), 'const found = P.asks.slice(0, finished ? n : st.right ? q + 1 : q);', 'const found = P.asks;', 'test-why.js'],
  ['a deed is asked with the praise of an answer', B('Why'), ": { gn: \"Mba'érepa?\", es: '¿Por qué lo hace? ¿Cómo está?', ink: '#FFF7EC' }", ": { gn: \"Mba'érepa?\", es: '¡Muy bien!', ink: '#FFF7EC' }", 'test-why.js'],
  ['the stage stands still when the reason is found', B('Why'), 'still: finished ? !st.home : !(st.right || wrong.length),', 'still: finished ? !st.home : true,', 'test-why.js'],
  ['a screen reader is not told on the stage what is done, nor why', B('Why'), ': st.right ? ask.whole : wrong.length ? deed.es : ask.by', ': ask.by', 'test-why.js'],
  ["Mborevi'i says that he is tired before he is in his room", B('Why'), 'this.later(3000, () => {', 'this.later(100, () => {', 'test-why.js'],
  ["Mborevi'i's last line is only written", B('Why'), 'const said = !!(this.props.act && this.lastKey && S && S.has && S.has(this.lastKey) && C.listen(this, this.lastKey));', 'const said = false;', 'test-why.js'],
  ['the reason found is not said', B('Why'), 'if (said) { this.heardIn = id; C.listen(this, reason); }', 'if (said) { this.heardIn = id; C.listen(this, key); }', 'test-why.js'],
  ['the Spanish of a reason does not tell what was done', B('Why'), "es: ask.whole, size: '24px'", "es: ask.said.es, size: '24px'", 'test-why.js'],
  ['what is done is not marked after a mistake', B('Why'), "b: marked ? ask.b : '',", "b: marked ? '' : '',", 'test-why.js'],
  ["Mborevi'i does not lie down at the end", B('Why'), 'this.later(said && S.ms ? Math.max(1500, S.ms(this.lastKey) + 200) : 1500, () => this.setState({ home: 3 }));', '', 'test-why.js'],
  ['a wrong card of the map is the answer to a question still to come', B('Map'), 'asks.slice(0, q).filter((a) => a.wh === k', 'asks.filter((a) => a.wh === k', 'test-guess.js'],
  ['each window of the map shows the question of the next one', B('Map'), 'w = C.whOf ? C.whOf(s, k) : blank;', 'w = C.whOf ? C.whOf(s, KINDS[(i + 1) % KINDS.length]) : blank;', 'test-shown.js cards'],
  ["the cards of the map show one another's pictures", B('Map'), 'pic: o.pic, key: o.picKey, gn: o.gn', 'pic: cards[(k + 1) % cards.length].pic, key: o.picKey, gn: o.gn', 'test-shown.js cards'],
  ['the windows of the map stand in four columns where a tale asks three questions', B('Map'), 'many: windows.length,', 'many: 4,', 'test-tales.js'],
  ['a night has a name of its own for a game, and the game does not take it', C, 'return own ? Object.assign({}, GAMES[k], own) :', 'return', 'test-engine.js'],
  ['a feeling is a wrong card where a reason is asked, and may be right too', B('Map'), "why: ['who', 'where', 'when', 'what']", "why: ['feel', 'who', 'where', 'when', 'what']", 'test-tales.js'],
  ['the big star does not write what is done after a mistake', B('Check'), 'missed = !!does && wrong.length > 0;', 'missed = false;', 'test-why.js'],
  ['the big star writes what is done with its question twice', B('Check'), "line: { gn: does ? does.gn : ln ? ln.gn : '' },", "line: { gn: ln ? ln.gn : '' },", 'test-why.js'],
  ['the big star answers with the reason alone', C, 'said: { gn: x.said.gn, es: x.whole },', 'said: x.said,', 'test-why.js'],
  ['the ending that says «because» is not marked', B('Why'), 'gui = /gui\\.$/.test(because) ? because.length - 4 : because.length;', 'gui = because.length;', 'test-why.js'],
  ['every reason is asked twice', C, 'k < 3 - i && can.length', 'k < 2 && can.length', 'test-why.js'],
  ['the same reason is always asked most', C, "C.shuffle(words, String(seed) + 'most').forEach(function (w, i) {", 'words.forEach(function (w, i) {', 'test-why.js'],
  ['one of the three animals comes more often than the others', C, 'return often(y) === least;', 'return true;', 'test-why.js'],
  ['the same animal comes twice running', C, 'if (!order.some(function (x, i) { return i && x.who === order[i - 1].who; })) break;', 'break;', 'test-why.js'],
  ['the mouse that hides is asleep', B('Scene'), "hide: does(MOUSE, { who: { pic: 'anguja-okañy'", "hide: does(MOUSE, { who: { pic: 'anguja-oke'", 'test-why.js'],
  ['a reason keeps another animal than the one it was found for', B('Why'), "pic: C.pic(a ? a.who : '')", "pic: C.pic(a ? P.asks[0].who : '')", 'test-shown.js cards'],
  ['a reason has the face of another', B('Why'), 'gn: w.gn, face: w.pic,', 'gn: w.gn, face: P.words[(k + 1) % P.words.length].pic,', 'test-shown.js cards'],
  ['a screen reader hears that he sleeps, and he lies awake', B('Why'), "(awake ? ': se acuesta, todavía despierto' : ': duerme')", "(awake ? ': duerme' : ': se acuesta, todavía despierto')", 'test-why.js'],
  ['the first picture tells what is done, before it is heard', B('Scene'), "cast: [none, one, no], says:", "cast: [none, now, no], says:", 'test-why.js'],
  ['the mouse hides, and no cat walks by', B('Scene'), "{ cause: { x: 96, act: 'walk', flip: true, here: true } }", '{ cause: { x: 96, o: 0 } }', 'test-why.js'],
  ["Mborevi'i sleeps before the night's tale is told", B('Why'), 'const awake = !!(s && s.data && s.data.tale) && !((app.done || {})[s.id] || {}).tale;', 'const awake = false;', 'test-why.js'],
  /* a night with a legend */
  ['the end of a legend does not say what to do with it at home', B('Story'), 'homeOn: !!(tale && tale.home)', 'homeOn: false', 'test-tales.js'],
  ['the end card of a legend is too tall for a short window', B('Story'), "end: tale && tale.home ? { pad: '12px 18px 14px'", "end: tale && !tale.home ? { pad: '12px 18px 14px'", 'test-tales.js'],
  /* the rhea of stars */
  ['every star of the rhea answers for its leg', B('Stars'), '<button type="button" onClick="{{ t.pick }}"', '<button type="button" onClick="{{ tap.leg }}"', 'test-stars.js'],
  ['the leg drawn in front answers for the foot', B('Stars'), '<path data-tap="" data-part="leg" onClick="{{ tap.leg }}"', '<path data-tap="" data-part="leg" onClick="{{ tap.foot }}"', 'test-stars.js'],
  ['the leg and the foot of the rhea change their words', G, "{ part: 'leg', word: 'hetyma',", "{ part: 'leg', word: 'ipy',", 'test-stars.js'],
  ['the star game says another number of stars than the Cross is missing', B('Stars'), "['dos', 'tres', 'cuatro'][left - 2]", "['tres', 'cuatro', 'cinco'][left - 2]", 'test-stars.js'],
  ['the wing of the rhea moves like its tail', B('Stars'), "wing: 'tp-lift', tail: 'tp-wag'", "wing: 'tp-wag', tail: 'tp-lift'", 'test-stars.js'],
  ['the star that lights by itself does not jump', B('Stars'), '(waking && k === P.last && !st.awake)', '(false)', 'test-stars.js'],
  ['a screen reader hears of one star more than shine', B('Stars'), "found.length + ' de sus seis estrellas encendidas'", "(found.length + 1) + ' de sus seis estrellas encendidas'", 'test-stars.js'],
  ['the wing of the rhea is drawn as its tail', B('Stars'), 'part: PART, lit,', 'part: Object.assign({}, PART, { wing: PART.tail }), lit,', 'test-stars.js'],
  ['the body of the rhea shines before it wakes', B('Stars'), 'lit.body = shape(awake);', 'lit.body = shape(true);', 'test-stars.js'],
  ['the star that rings does so after the first mistake', B('Stars'), 'const hint = wrong.length >= 2 && open;', 'const hint = wrong.length >= 1 && open;', 'test-stars.js'],
  ['a mistake is told as if the wing and the tail had changed places', B('Stars'), 'wing: [39, 43], tail: [19, 61]', 'wing: [19, 61], tail: [39, 43]', 'test-stars.js'],
  ['a line between two stars alight is missing', B('Stars'), "['wing', 'tail'], ['wing', 'foot']", "['wing', 'foot']", 'test-stars.js'],
  ['a finger that taps a star twice makes two mistakes', B('Stars'), 'Math.abs(Date.now() - this.missed.t) < 450) return;', 'Math.abs(Date.now() - this.missed.t) < 4) return;', 'test-stars.js'],
  ['the Southern Cross shines before anything is found', B('Stars'), ': st.awake && !waking ? Math.max(0, q - P.wake) + (st.right ? 1 : 0) : 0,', ': 4,', 'test-stars.js'],
  ['the last star does not light by itself', B('Stars'), 'const found = awake || waking ? Object.keys(AT)', 'const found = awake ? Object.keys(AT)', 'test-stars.js'],
  ['the rhea moves another part than the one found', B('Stars'), 'move[k] = awake && st.right && ask.part === k ?', 'move[k] = awake && st.right && ask.part !== k ?', 'test-stars.js'],
  ['the word is told to a screen reader before its star is found', B('Stars'), 'readGn: bye ? bye.gn : finished ||', 'readGn: bye ? bye.gn : !finished ? ask.word.gn : finished ||', 'test-stars.js'],
  ['the rhea of stars does not say when it can be seen', B('Stars'), "(whole ? ' ' + P.credit + ' ' + look : '')", "(whole ? ' ' + P.credit : '')", 'test-stars.js'],
  ['the legend of the stars leaves out its first line', B('Stars'), 'this.lastLines = END ? [END.first, END]', 'this.lastLines = END ? [END]', 'test-stars.js'],
  ['the star game knows who tells its legend and does not show it', B('Stars'), '>{{ bye.credit }}<', '><', 'test-boards.js'],
  ['a tale\'s last page does not show who gathered it', B('Story'), '>{{ credit }}<', '><', 'test-boards.js'],
  ['the word of a star just found is put on the star', B('Stars'), "up: low ? 'none' : 'translateY(-100%)'", "up: 'none'", 'test-stars.js'],
  ['the word beside a star of the rhea grows twice with larger letters', B('Stars'), 'font-size: min(20px, calc(30px / var(--letters, 1)))', 'font-size: min(20px * var(--letters, 1), 30px)', 'test-boards.js'],
  ['the rhea runs out of the race backwards', B('Scene'), "{ x: OUT, pic: 'ñandu guasu-run', flip: true }", "{ x: OUT, pic: 'ñandu guasu-run' }", 'test-pics.js'],
  ['the warm-up shows again the pictures that were right before in it', B('Pick'), 'map((o) => (got(o) && spare.shift()) || o)', 'map((o) => o)', 'test-guess.js'],
  ['beside an older copy of the voice the list of words that all play says that it is not there', B('Words'), 'x.items.some((it) => C.lost({ grade: g }, it.key))', 'C.lost({ grade: g })', 'test-lost.js'],
  ['a voice that only its older copy answers for is asked for without end from the second minute on', SOUND, 'older[f] = peeks[f] = copy ? Date.now() : 0;',
    'peeks[f] = copy ? Date.now() : 0; older[f] = copy ? older[f] || Date.now() : 0;', 'test-lost.js'],
  ['the path says that the voice is missing on a night whose words are all there', C, "var words = s && s.kind === 'night' ? s.data.words || [] :", "var words = s && s.kind === 'none' ? [] :", 'test-lost.js'],
  ['what a task needs is asked once of each thing, and the last is found by keeping off the others', B('Pick'), 'C.twice(uses.slice(0, -1), s.id + mode + salt, 5).concat(uses.slice(-1))', 'uses', 'test-guess.js'],
  ['beside what a task needs stand things that others have needed', B('Pick'), 'others = [0, 1, 2].flatMap((k) => others.filter((o) => at(o) === k)).slice(0, many);', 'others = others.slice(0, many);', 'test-guess.js'],
  ["the poem's rhymes stand among words of other nights alone", C, "own[k] ? 0 : bi === 3 ? 4 :", 'bi === 3 ? 4 :', 'test-guess.js'],
  ['the warm-up shows a picture of a night not played, nor any before it', B('Pick'), 'met: recall ? met : null }', 'met: null }', 'test-guess.js'],
  ['the warm-up takes every night before this one for played', B('Pick'), 'x.data && (app.done || {})[x.id])', 'x.data && (x.unit < s.unit || (x.unit === s.unit && x.night < s.night)))', 'test-guess.js'],
  ['the wish stands beside its request in a warm-up, though its night was not played', C, 'opts.met && !opts.met[pair]', 'false', 'test-guess.js'],
  ['the warm-up asks for the lamp turned off with no other lamp', B('Pick'), 'got = (o) => o.picKey !== pair && ', 'got = (o) => ', 'test-guess.js'],
  ['a word that comes back has its pictures from its own night alone', B('Pick'), 'recall ? 0 : s.night, {', 'recall ? target.nightN : s.night, {', 'test-guess.js'],
  ['«Chevare\'a» is asked beside somebody having dinner', C, '"chevare\'a": [\'arambosa\', \'akaru-pyhare\'], ', '', 'test-engine.js'],
  ['the star game does not say who tells its legend', C, "credit: (s && (s.data || s).credit) || ''", "credit: ''", 'test-stars.js'],
  ['the same part is asked twice running', C, 'can = all.filter(function (x) { return x !== was && !(x === last', 'can = all.filter(function (x) { return !(x === last', 'test-stars.js'],
  ['a star of the rhea is not where the sky has it', SKY, '"stars":[[81,15],[68,34]', '"stars":[[81,17],[68,34]', 'test-stars.js'],
  /* the end of a grade */
  ['a grade played through asks none of its words again', C, "    if (!C.progress(state, g).shines || C.next(state, g)) return null;\n    var s =", "    return null;\n    var s =", 'test-recall.js'],
  ["the last night's words never come back once the grade is over", C, "(over || x.id !== s.id) && !!(state.done", "x.id !== s.id && !!(state.done", 'test-recall.js'],
  ["the words of a grade played through begin its last night over", C, "return C.complete(st, s) ? { screen: 'Main', cur: null, game: null, earned: null } : { game: 'meet',", "return { game: 'meet',", 'test-recall.js'],
  ["closed, the words of a grade played through leave the child in its last night's list", B('Pick'), "act.go(recall && C.complete(app, s) ? 'Main' : 'Tonight')", "act.go('Tonight')", 'test-recall.js'],
  ["Back from the words of a grade played through leads to its last night's list", C, "if (st.game === 'recall' && st.cur && C.complete(st, C.session(st.cur))) return to('Main');", '', 'test-recall.js'],
  ['a grade played through asks for its words, and no longer says where to play meanwhile', B('Main'), 'also: { on: true, back: false, other: true,', 'also: { on: false, back: false, other: true,', 'flow-test2.js'],
  ['while its voice is missing a grade played through asks for its words', B('Main'), 'if (!onward && !silent && C.repaso && C.repaso(app, g)) {', 'if (!onward && C.repaso && C.repaso(app, g)) {', 'flow-test2.js'],
  ['from a grade played through the sky leads to a lower one', B('Sky'), '!left(here) && !(shines && C.repaso)) {', '!left(here)) {', 'flow-test2.js'],
  ['the nights of a later grade are news to a child who left them for a lower one', C, 'if (at < 0 || !(state.sent === undefined || state.sent === g)) return null;', 'if (at < 0) return null;', 'flow-test2.js'],
  ['a child of a grade still being written is not told of new nights below it', C, 'if (!left(list[k]) && !list[at].ready) for (k = at - 1;', 'if (false) for (k = at - 1;', 'flow-test2.js'],
  ['a child who picks a lower grade with nothing left above it is never told of what comes there', B('Sky'), 'i < mine && (i === first || none(i))', 'i < mine && i === first', 'flow-test2.js'],
  ["a grade's last unit cannot be played again", C, '(at !== home || tonight !== n || !C.next(st, at))', '(at !== home || tonight !== n)', 'test-path.js'],
  ['the rhea wakes before its last star has landed', B('Shine'), 'const wake = landed && all &&', 'const wake = all &&', 'test-shine.js'],
  ['the rhea wakes with stars still unlit', B('Shine'), 'const wake = landed && all &&', 'const wake = landed &&', 'test-shine.js'],
  ["the rhea's neck on the last star's screen is another than in the star game", B('Shine'), 'M53.4 41.6C59.4 41 63 37.2 65 31.6', 'M53.4 41.6C59.4 41 63 37.2 65 33.6', 'test-shine.js'],
  ['the last star of a grade promises the next one, whose nights are not written', B('Shine'), 'const onward = !!nm && (C.gradeReady ?', 'const onward = !!nm || (C.gradeReady ?', 'test-shine.js'],
  ['«Ya jugó todo» with a night left to play', B('Grownups'), 'const over = !prog.shines || next || !last ?', 'const over = !prog.shines || !last ?', 'test-shine.js'],
  ['a grade played through: the grown-ups are led to the words of its first unit', B('Grownups'), 'const last = units.filter((u) => u.can).pop(),', 'const last = units.filter((u) => u.can).shift(),', 'test-shine.js'],
  /* the letters */
  ['it asks how a word begins where a letter inside it is missing', B('Letters'), '(hideGloss ? C.LETTER_ASK.starts : C.LETTER_ASK.written)', '(hideGloss ? C.LETTER_ASK.written : C.LETTER_ASK.starts)', 'flow-test2.js'],
  ['«look well» is said where the answer is in the ear', B('Letters'), 'const ear = voiced && !spelt;', 'const ear = !voiced && !spelt;', 'test-games.js letters'],
  ['the second half of a night\'s rule is not shown', B('Letters'), 'rule2: Object.assign({ on: !!R.rule.two,', 'rule2: Object.assign({ on: false,', 'flow-test2.js'],
  /* the big star */
  ['the letter found does not land in its space', B('Check'), "b: lt && st.right ? lt.b : ''", "b: ''", 'test-games.js check'],
  ["the cards of the big star show one another's pictures", B('Check'), 'pic: o.pic, key: o.picKey, label,', 'pic: opts[(k + 1) % opts.length].pic, key: o.picKey, label,', 'test-shown.js cards'],
  ['after a mistake it names the right picture', B('Check'), "const his = 'w:' + C.fold(o.gn || '')", "const his = 'w:' + C.fold(target.gn || '')", 'test-games.js check'],
  ['a word missed there is not kept to go over', B('Check'), "if (kind === 'word' && !now.wrong.length && act && act.tried) act.tried(target.gn, isT);", "if (kind === 'word' && !now.wrong.length && act && act.tried && isT) act.tried(target.gn, isT);", 'test-bigstar.js'],
  ['the card named after a mistake stays lit', B('Check'), 'if (names) this.setState({ naming: -1 });\nreplay();', 'replay();', 'test-games.js check'],
  /* tonight, the first game, the speaking game */
  ['each of tonight\'s games has the picture of the next', B('Tonight'), "const pic = C.pic(G.screen !== C.GAMES[k].screen ? 'g:pick' : G.pic || '');", "const pic = C.pic((C.GAMES[keys[(i + 1) % keys.length]] || G).pic || '');", 'test-seen.js'],
  ['a letter is on another jar\'s colour in the first game', B('Meet'), 'tint: cut ? C.JARS[cut.jar % C.JARS.length]', 'tint: cut ? C.JARS[(cut.jar + 1) % C.JARS.length]', 'test-seen.js'],
  ['the letter marked is not the letter', B('Meet'), '{{ card.b }}</span>{{ card.c }}</div></sc-if>', '{{ card.c }}</span>{{ card.b }}</div></sc-if>', 'test-seen.js'],
  ['«Ndeháma!» is said each time the microphone bounces', B('Say'), 'if (!this.called) { this.called = true;', 'if (true) { this.called = true;', 'test-help.js'],
  /* the lessons */
  ['the beans have the picture of the peanuts', G, "w('kumanda', 'poroto', 'kumanda', ['ku', 'ma', 'nda'])", "w('kumanda', 'poroto', 'manduvi', ['ku', 'ma', 'nda'])", 'test-pics.js'],
  ['the big star takes for a mistake what may come first in the morning too', G, "steps: true, foils: ['Ake', 'Akaru pyhare'],", 'steps: true,', 'test-bigstar.js'],
  ['«Aguereko poteĩ ary», seis años, is «Tengo siete años»', G,
    "'Aguereko poteĩ ary', 'Tengo seis años',", "'Aguereko poteĩ ary', 'Tengo siete años',", 'test-lines.js'],
  ['the ñandú and the tortoise met in the morning, and the right card shows the afternoon', G,
    "es: 'Se encontraron a la mañana.' },\n                pick('pyhareve', 'a la mañana', 'ára-pyhareve'), " +
      "[pick(\"ka'aru\", 'a la tarde', \"ára-ka'aru\")",
    "es: 'Se encontraron a la mañana.' },\n                pick('pyhareve', 'a la mañana', \"ára-ka'aru\"), " +
      "[pick(\"ka'aru\", 'a la tarde', 'ára-pyhareve')", 'test-tales.js'],
  ["what comes next in the monkey's tale: «Va a entrar» shows his house, and «Se va a ir a su casa» the cave", G,
    "'Va a entrar.', 'itakua'), pick('Ohóta hógape.', 'Se va a ir a su casa.', 'óga', true)",
    "'Va a entrar.', 'óga'), pick('Ohóta hógape.', 'Se va a ir a su casa.', 'itakua', true)", 'test-lessons.js'],
  ['the night «Mymba ógape», the animals of the house, is «Animales en el monte»', G,
    "gn: 'Mymba ógape', es: 'Animales en la casa'", "gn: 'Mymba ógape', es: 'Animales en el monte'", 'test-lessons.js'],
  ['the rule of the h says that it is mute', G, 'La h no es muda: suena', 'La h es muda: no suena', 'test-lessons.js'],
  ["«Eha'ã jey» («Probá otra vez») is «¡Muy bien!» among the falling stars", B('Catch'),
    "gn: \"Eha'ã jey\", es: 'Probá otra vez.'", "gn: \"Eha'ã jey\", es: '¡Muy bien!'", 'test-lines.js'],
  /* the sky */
  ["a star of 1.º grado's figure is drawn out of its card", SKY,
    '[[34,30],[52,24],', '[[34,30],[52,124],', 'test-sky.js'],
  ['the lines of the tapir of the north join other stars', SKY,
    '"lines":[[0,1],[1,2],[2,3],[3,4],[2,5],[1,5]]', '"lines":[[0,1],[1,3],[3,2],[2,4],[3,5],[1,5]]', 'test-sky.js'],
  ['no line joins the stars of a figure: each ends where it begins', C,
    'var a = f.stars[l[0]], b = f.stars[l[1]];', 'var a = f.stars[l[1]], b = f.stars[l[1]];', 'test-sky.js'],
  ['the Pleiades come back in July, not in June', SKY,
    'vuelve a verse en junio, antes', 'vuelve a verse en julio, antes', 'test-sky.js'],
  ['where the tapir goes to drink, the picture has no stream', SKY,
    '"scene":"stream"', '"scene":"night"', 'test-sky.js'],
  /* what a screen shows and says, beside right and wrong */
  ['the syllables tapped are written in the boxes from the end', B('Build'), "t: i < got.length ? got[i] : '',", "t: i < got.length ? got[got.length - 1 - i] : '',", 'test-shown.js build'],
  ['he walks backwards across the story', B('Story'), 'flip: dx < 0 ? true : dx > 0 ? false : this.state.flip', 'flip: dx < 0 ? false : dx > 0 ? true : this.state.flip', 'test-shown.js story'],
  ['the numbers on the ordered cards are not their order', B('Order'), 'const badges = placed.map((k, j) => ({ x: px(slotX(j) - 8), n: String(j + 1) }));', 'const badges = placed.map((k, j) => ({ x: px(slotX(j) - 8), n: String(k + 1) }));', 'test-shown.js order'],
  ["in the made story the afternoon is «pyhare» and the night «ka'aru»", B('Make'), 'const HOURS = { pyhareve: \'pyhareve\', kaaru: "ka\'aru", pyhare: \'pyhare\' };', 'const HOURS = { pyhareve: \'pyhareve\', kaaru: \'pyhare\', pyhare: "ka\'aru" };', 'test-shown.js make'],
  ['two cards that are no pair turn back before they can be looked at', B('Pairs'), 'this.setState(hushed({ open: [], apart: [a, k], busy: false, turns: t2 }));\n}, 1000));', 'this.setState(hushed({ open: [], apart: [a, k], busy: false, turns: t2 }));\n}, 100));', 'test-shown.js pairs'],
  ['the Héẽ button has the cross', B('YesNo'), "size: '24px', icon: CHECK, bg: '#B8F0E0' },", "size: '24px', icon: CROSS, bg: '#B8F0E0' },", 'test-shown.js yesno'],
  ["the grown-ups' button opens at a touch", B('Main'), 'const HOLD_MS = 1500;', 'const HOLD_MS = 150;', 'test-shown.js main'],
  ['the sky says «tu grado» of the grade looked at', B('Sky'), 'mine: i === mine,\naria:', 'mine: i === here,\naria:', 'test-shown.js sky'],
  ["Mborevi'i does not say hello at the first tap", B('Welcome'), 'C.say(C.VOICE.hello);', '', 'test-shown.js welcome'],
  ["in the words of a unit the child's lines of a talk are Mborevi'i's, and his the child's", B('Words'), 'child: !his(l) }));', 'child: his(l) }));', 'test-shown.js words'],
  ['the written grades say «en preparación», the unwritten ones do not', B('Grade'), "(written ? '' : ', en preparación'),", "(written ? ', en preparación' : ''),", 'test-shown.js grade'],
  ['a game comes in from the side that is the way back', B('App'), "else if (this.enterDepth > deep) this.enterAnim = 'tp-enter-fwd' + ease;", "else if (this.enterDepth > deep) this.enterAnim = 'tp-enter-back' + ease;", 'test-shown.js app'],
  ['the big star that lights is the next one of the figure', B('Shine'), 'const p = sky.stars[Math.max(0, lit - 1)] || [50, 50];', 'const p = sky.stars[lit] || [50, 50];', 'test-shown.js shine'],
  ["the line of the teacher is said to be the friend's, and hers the teacher's", B('Say'), 'label: \'La maestra dice:\', pic: "mbo\'ehára" },\n\'irũ\': { label: \'Tu amiga dice:\', pic: \'irũ\' }', 'label: \'Tu amiga dice:\', pic: "mbo\'ehára" },\n\'irũ\': { label: \'La maestra dice:\', pic: \'irũ\' }', 'test-shown.js say'],
  ['the card tapped flies to another place than its own', B('Order'), "'translate(' + px(slotX(j) - at.x)", "'translate(' + px(slotX(k) - at.x)", 'test-shown.js order'],
  ["in the made story the arroyo is «ka'aguy» and the monte «ysyry»", B('Make'), 'const PLACES = { ysyry: \'ysyry\', kaaguy: "ka\'aguy", nu: \'ñu\' };', 'const PLACES = { ysyry: "ka\'aguy", kaaguy: \'ysyry\', nu: \'ñu\' };', 'test-shown.js make'],
  /* the tale a child makes, and the rhymes: a voice that comes late or breaks off, a finger that goes on */
  ['a line of the tale being made whose voice came late is cut by the next question', B('Make'), 'if (this.sounds) { this.timers.push(setTimeout(on, 200)); return; }\n', '', 'test-tales.js'],
  ['a line of the tale being made whose voice has not come yet is said under the next question', B('Make'), 'this.hush();\nconst open = KEYS', 'const open = KEYS', 'test-tales.js'],
  ['a page of the tale made that something breaks off every time holds the child for good', B('Make'), 'if (done && (over || this.cut === id)) done();', 'if (done && over) done();', 'test-tales.js'],
  ['a finger that goes on over «Upéi» turns the pages of the tale made unseen', B('Make'), 'if (C.hasty && C.hasty(this)) return;\nif (!last)', 'if (!last)', 'test-tales.js'],
  ['the pages the child tells are not new to a finger that goes on', B('Make'), 'if (C.idle) C.idle(this, id, (n) => {', "if (C.idle) C.idle(this, part === 'mine' ? '' : id, (n) => {", 'test-tales.js'],
  ['to a screen reader the place just filled of the tale says «Cambiarlo»', B('Make'), "(now ? '. La pregunta de ahora' : '. Cambiarlo')", "'. Cambiarlo'", 'test-tales.js'],
  ['a pair of rhymes whose voice came late is cut by the next round', B('Pick'), 'if (this.sounds) { this.timers.push(setTimeout(on, 200)); return; }\n', '', 'test-games.js rhyme'],
  ['each window of the map shows the picture of the question asked now', B('Map'), 'pic: full && a ? a.right.pic : w.pic,', 'pic: full && a ? ask.right.pic : w.pic,', 'test-shown.js map'],
  ['the sound card that has found its picture does not show it', B('Pairs'), "showPic: up && (c.kind === 'pic' || (got && c.kind === 'sound')),", "showPic: up && c.kind === 'pic',", 'test-shown.js pairs'],
  ['of a lamp that is on already he says that it is off', B('House'), '(ask.on ? T.lit : T.dark)', '(ask.on ? T.dark : T.lit)', 'test-shown.js house'],
  ['after a slip he says the picture is what he had said wrongly', B('YesNo'), "'¡Uy! Era «' + word.gn + '»: '", "'¡Uy! Era «' + round.said.gn + '»: '", 'test-shown.js yesno'],
  ['the tapir walks the path backwards', B('Main'), 'flip: p1[0] < p0[0] - 0.5', 'flip: p1[0] > p0[0] + 0.5', 'test-shown.js main'],
  ['after flying to a grade the one before is named', B('Sky'), 'enter(to);\n}, end + 900));', 'enter(at);\n}, end + 900));', 'test-shown.js sky'],
  ['the first screen says that the app ends a grade before it does', B('Welcome'), "now[now.length - 1] + '.'", "now[now.length - 2] + '.'", 'test-shown.js welcome'],
  ['the day the page was put out is told a month late', B('Grownups'), 'MONTHS[d.getMonth()]', 'MONTHS[(d.getMonth() + 1) % 12]', 'test-shown.js grownups'],
  ['the units still to light have the yellow of those that are lit', B('Ready'), "i < lit ? '#FFD34E' : '#FFE7A3',", "i >= lit ? '#FFD34E' : '#FFE7A3',", 'test-shown.js ready'],
  ['the grades that can be played are drawn as those that cannot', B('Grade'), "written ? '#FFF7EC' : '#2F2569',", "written ? '#2F2569' : '#FFF7EC',", 'test-shown.js grade'],
  ['a new screen opens scrolled down as the last one was', B('App'), 'if (window.__tpSite) { try { window.scrollTo(0, 0); } catch (e) {} }', '', 'test-shown.js app'],
  ['the star is already in the sky before it flies there', B('Shine'), 'const before = C.figure(meta.sky, Math.max(0, lit - 1));', 'const before = C.figure(meta.sky, lit);', 'test-shown.js shine'],
  ['the word game says «palabra por palabra» and the sentence game «sílaba por sílaba»', B('Build'), "sentence ? 'Armá la oración, palabra por palabra' : 'Armá la palabra, sílaba por sílaba'", "sentence ? 'Armá la palabra, sílaba por sílaba' : 'Armá la oración, palabra por palabra'", 'test-shown.js build'],
  ['the end of a story does not say who tells it', B('Story'), 'credit: story.credit,', "credit: '',", 'test-shown.js story'],
  ['he walks backwards on the cards put in order', B('Order'), 'flips.push(at < was ? true : at > was ? false :', 'flips.push(at < was ? false : at > was ? true :', 'test-shown.js order'],
  ['a card face down tells a screen reader what it hides', B('Pairs'), "'Carta ' + (k + 1) + ', boca abajo'", "'Carta ' + (k + 1) + ', boca abajo: ' + c.w.es", 'test-shown.js pairs'],
  ['the television that is on is drawn dark', B('House'), 'face: tv ? 1 : 0,', 'face: tv ? 0 : 1,', 'test-shown.js house'],
  ['on a slow line the word he writes comes to lie on «Héẽ», and a tap there does nothing', B('YesNo'), "silent = quiet || !(S && S.has && S.has('w:' + C.fold(now.gn)));", 'silent = quiet;', 'test-yesno.js'],
  ['under Héẽ it says «No»', B('YesNo'), "{ gn: 'Héẽ', es: 'Sí',", "{ gn: 'Héẽ', es: 'No',", 'test-shown.js yesno'],
  ["the path's stars have the unit's number, not the night's", B('Main'), 'num = String(s.night);', 'num = String(s.unit);', 'test-shown.js main'],
  ["a word's speaker in «Palabras para practicar» says another word", B('Words'),
    'C.listen(this, it.key); }', "C.listen(this, 'w:' + it.id.slice(1)); }", 'test-grownups.js'],
  ['of the words to go over, each speaker says the first', B('Words'), 'items: again.map((it) => row(it.g)(it))',
    'items: again.map((it) => row(it.g)(Object.assign({}, it, { key: again[0].key })))', 'test-grownups.js'],
  ['the words of the other grades played cannot be heard: their voice is never asked for', B('Words'),
    'this.lists(this.view()).grades.forEach((g) => S.need(g));', "S.need('ui');", 'test-grownups.js'],
  ['the card of a grade counts the words learnt in every grade', B('Grownups'),
    'const learned = C.learned(app, g).length;', 'const learned = C.learned(app).length;', 'test-grownups.js'],
  ['the switch of the voice does nothing', B('Grownups'),
    'act.save({ voice: !voiceOn });', 'act.save({ voice: voiceOn });', 'test-grownups.js'],
  ['a unit opened from the sky of another grade opens in the grade in play', B('Sky'), 'act.view(u.n, g.code)', 'act.view(u.n)', 'test-shown.js sky'],
  ['the voice switch says «no» while it is on', B('Grownups'), "label: voiceOn ? 'sí' : 'no',", "label: voiceOn ? 'no' : 'sí',", 'test-shown.js grownups'],
  ['a big star of one small star shows two, one of three none', B('Grownups'), '[0, 1, 2].filter((i) => i < got)', '[0, 1, 2].filter((i) => i >= got)', 'test-shown.js grownups'],
  ['whoever listens to the screen stays where the last one was', B('App'), 'if (!on || on === el || !el.contains(on)) {', 'if (false) {', 'test-shown.js app'],
  ["after the child speaks Mborevi'i does not say «Iporãite!»", B('Say'), "praise() { this.beep('right'); window.tpCourse.say(window.tpCourse.VOICE.good); }", "praise() { this.beep('right'); }", 'test-shown.js say'],
  ["Mborevi'i says nothing as the big star lights", B('Shine'), 'if (act) C.say(C.VOICE.joy);', '', 'test-shown.js shine'],
  ['the dog is «gato» in Spanish', G, "w('jagua', 'perro', 'jagua', ['ja', 'gua'])", "w('jagua', 'gato', 'jagua', ['ja', 'gua'])", 'test-shown.js lessons'],
  ['the words of a night half played count as learnt', C, 'if (s && C.complete(state, s)) (s.data.words || [])', 'if (s) (s.data.words || [])', 'test-shown.js lessons'],
  ['right sounds low, and wrong bright', SOUND, "right: [[660, 0], [990, 80]],\n    wrong: [[196, 0, 'triangle', 0.06]],", "wrong: [[660, 0], [990, 80]],\n    right: [[196, 0, 'triangle', 0.06]],", 'test-shown.js sound'],
  ['«kavaju» is cut in two, not in its three syllables', G, "w('kavaju', 'caballo', 'kavaju', ['ka', 'va', 'ju'])", "w('kavaju', 'caballo', 'kavaju', ['ka', 'vaju'])", 'test-shown.js lessons'],
  ["a grade's voice file is not in the player's list, and its nights stay silent", SOUND, '"tp-sound-g2.js", "tp-sound-g3.js", "tp-sound-pre.js"', '"tp-sound-g2.js", "tp-sound-pre.js"', 'test-shown.js sound'],
  ['a page of the sky story says the words of the page after it', 'project/tp-sky.js', '"gn":"Mborevi oguata pyhare."', '"gn":"Opa pyhare oho ysyrýpe hoy\'u hag̃ua."', 'test-shown.js lessons'],
  /* a tap that comes before the word, on a slow line */
  ['an older copy of the voice passes for the voice: a new unit asks with no sound and no word written', SOUND, 'setLost(f, copy);', 'setLost(f, false);', 'test-lost.js'],
  ['the voice is not asked for again beside its older copy, however long the child plays', SOUND, '< waits[f]) return peek(f);', '< Infinity) return peek(f);', 'test-lost.js'],
  ['the voice is asked of the site once more while the worker is still bringing it', SOUND, 'load.silent || tries[f] > 1', 'tries[f] > 1', 'test-lost.js'],
  ['…or two minutes after each older copy', SOUND, '(load.silent || tries[f] > 1)', 'load.silent', 'test-lost.js'],
  ['the voice that the worker has brought since is not looked for', SOUND, '< waits[f]) return peek(f);', '< waits[f]) return;', 'test-lost.js'],
  ['the phone is looked through for the voice at every drawing', SOUND, ' || Math.abs(Date.now() - peeks[f]) < PEEK) return;', ') return;', 'test-lost.js'],
  ['a voice that is found and is not the one is asked for without end', SOUND, 'found[f] = true;', '', 'test-lost.js'],
  ['a word that the older copy of the voice has waits while the voice comes', SOUND, '!load.copy && !older[f]) setLost(f, false);', '!load.copy) setLost(f, false);', 'test-lost.js'],
  ['…nor as the phone is back online', SOUND, 'anew(f); if (!asked[f])', 'if (!asked[f])', 'test-lost.js'],
  ['beside an older copy of the voice the path says that it is missing on the nights it knows too', C, 'if (key) return mute(key);', 'return !key || mute(key);', 'test-lost.js'],
  ['a picture tapped before its word has come counts as a mistake', B('Pick'), 'if (act && !read && this.heardIn !== id) { listen(); return; }', '', 'test-lost.js late'],
  ['the big star judges a tap made before its question is heard', B('Check'), 'if (act && !lt && this.roundHeard && this.heardIn !== id) { listen(); return; }', '', 'test-lost.js late'],
  ['the house judges a tap made before the order is heard', B('House'), 'if (act && !read && this.heardIn !== id) { listen(); return; }', '', 'test-lost.js late'],
  ['the day judges a tap made before its sentence is heard', B('Day'), 'if (act && !read && this.heardIn !== id) { listen(); return; }', '', 'test-lost.js late'],
  ['a new word is passed by unheard while its voice is on its way', B('Meet'), 'this.over !== id && (due || !!(S && S.has && S.has(key)));', 'this.over !== id && !!(S && S.has && S.has(key));', 'test-lost.js late'],
  ["a story's page is passed by unheard while its voice is on its way", B('Story'), '!this.heardOut[id] && (due || !!(S && S.has && S.has(key)));', '!this.heardOut[id] && !!(S && S.has && S.has(key));', 'test-lost.js late'],
  ['a word whose voice never comes keeps the child waiting', B('Meet'), 'S.coming(key)) && this.heardIn !== id;', 'S.coming(key));', 'test-lost.js late'],
  ['after a wrong letter the word is said twice, where the voice comes just then', B('Letters'), '!st.right && !st.finished && !st.tried.length) listen();', '!st.right && !st.finished && st.bad === null) listen();', 'test-lost.js late'],
  ['a star tapped before its word has come counts as a mistake', B('Catch'), "if (this.props.act && listen && this.heardIn !== P.id + ':' + r) { this.listenNow(); return; }", '', 'test-lost.js late'],
  ['a star tapped before its word has come: the word is said twice', B('Catch'), 'if (this.heardIn !== id && this.state.r === r', 'if (this.state.r === r', 'test-lost.js late'],
  ['the voice fails with a game open, and the page keeps the room it had given the screen', B('App'), 'this.setState({}, () => this.tell(this.state.screen));', 'this.setState({});', 'test-shown.js app'],
  /* a night played through the start page: seen in a browser */
  ['a whole night is played, and nothing of it is heard', SOUND, '        node.connect(ctx.destination);\n', '', 'walk-site.js 1', 'site'],
  ['a whole night is drawn with the letters that the phone has', DC, 'if (href.indexOf(k) === 0) return', 'if (href.indexOf(k) === 1) return', 'walk-site.js 1', 'site'],
  /* what lies over what: seen in a browser */
  ['with the voice off his bubble lies on «Héẽ», and a tap there does nothing', B('YesNo'), 'need: silent && !finished ? 810 : 720,', 'need: 720,', 'fits.js g1:L2:off yesno', 'site'],
  ['with no voice the last word of a long sentence is written past the edge of the screen', B('Build'), 'width: max-content; max-width: 288px; text-wrap: balance;', 'white-space: nowrap;', 'fits.js g3:L1:off sentence', 'site'],
  ['in a short window the button at the end of the pairs game is below the edge, and nothing scrolls', B('Pairs'),
    "(finished ? 'clamp('", "(finished && !1 ? 'clamp('", 'fits.js g1:L2 pairs', 'site'],
  ['with the voice off his bubble lies on «Nadie te graba»', B('Say'), "show: quiet ? 'none' : 'flex' },\nwave", "show: 'flex' },\nwave", 'fits.js g1:L2:off say', 'site'],
  /* the page round the boards, and the runtime that draws them: seen in a browser */
  ['on GitHub the app never opens without a connection: the address of its worker is put together from the server\'s',
    SITE, "sw.register('sw.js')", "sw.register(new URL('sw.js', location.origin))", '72', 'site'],
  ['a screen that has not come to the phone leaves the page empty, with no way back', DC,
    'if (!p.whole) return null;', 'if (p.whole) return null;', '65', 'site'],
  ['a screen that has not come to the phone is taken for a piece of one, and nothing is said', DC,
    'child.late ? { whole: n.whole, props: props } : props', 'child.late ? { props: props } : props', '65', 'site'],
  ['a screen that says how short it can be is not drawn so', SITE, 'if (is !== list || n !== need) {', 'if (is !== list) {', '67', 'site'],
  ['a screen left does not give back its height', SITE, "n = (el && +el.getAttribute('data-need')) || 844;", "n = (el && +el.getAttribute('data-need')) || need;", '67', 'site'],
  ['the empty strip is taken off at the wrong end, and the foot of the screen is cut', SITE, "'translateY(' + -top * s + 'px) '", "'translateY(' + top * s + 'px) '", '67', 'site'],
  ['on a phone with larger letters the button that goes on is cut off a long card', SITE, 'larger ? reach() :', 'larger ? 844 :', '67', 'site'],
  ['on a large phone held sideways the note to turn it comes and goes from game to game', SITE, 'h * zoom < 450 && side >= 120', 's < 0.6 && side >= 120', '68', 'site'],
  ['in a tablet\'s window the band of the sky ends in a straight edge', SITE, "side > 1 ? '0' : '1'", "'1'", '88', 'site'],
  ['the ground beside a drawing whose top is cut is not where the drawing\'s is', SITE, "document.body.style.setProperty('--ground',", "document.body.style.setProperty('--grounds',", '88', 'site'],
  ['a straight edge beside a big star', B('Check'), 'radial-gradient(ellipse 194px 330px at 50% 18%, rgba(107, 79, 216, 0.85) 0%', 'radial-gradient(circle 560px at 50% 18%, rgba(107, 79, 216, 0.85) 0%', '88', 'site'],
  ['a straight edge beside the star that lights up', B('Shine'), 'radial-gradient(ellipse 194px 330px at 50% 36%, #4A2A8F 0%', 'radial-gradient(circle 560px at 50% 36%, #4A2A8F 0%', '88', 'site'],
  ['a straight edge beside the sky of the grades', B('Sky'), 'stroke="url(#tp-sky-way)"', 'stroke="#A996FF"', '88', 'site'],
  ['a straight edge beside the strip of the vowels', B('Letters'), "calc(' + o + ' * var(--edge, 1))", "calc(' + o + ' * 1)", '88', 'site'],
  ['the fireflies\' hills end in a step beside the drawing', SITE, '#241C66 calc(625 * var(--px, 1px))', '#241C66 calc(590 * var(--px, 1px))', '88', 'site'],
  ['letters made larger with a game open: the page never measures it again', SITE, 'if (window.ResizeObserver) new ResizeObserver(', 'if (window.NoObserver) new ResizeObserver(', '87', 'site'],
  ['with larger letters a game is drawn small, and its words come out no larger', SITE, 'low = Math.min(need, 844), end = 0;', 'low = 844, end = 0;', '87', 'site'],
  ['with larger letters the last line of a game is cut', SITE, "low = Math.max(low, from + Math.max(tall, el.scrollHeight || 0) + foot + Math.max(0, 10 - (from - end)));", '', '87', 'site'],
  ['with larger letters the pictures take the height that the words need', SITE, 'var words = larger && !list ? Math.max(0, asked - low) : 0;', 'var words = 0;', '87', 'site'],
  ['with larger letters the picture of a card shrinks to a dot as the card gets its words', B('Pick'),
    'width: 100%; flex: 1 1 0; min-height: 60px', 'width: 100%; flex: 1 1 0; min-height: 0', '87', 'site'],
  ['with larger letters the pictures of the big star shrink to dots as their cards get their words', B('Check'),
    'width: 100%; flex: 1 1 0; min-height: 56px', 'width: 100%; flex: 1 1 0; min-height: 0', '87', 'site'],
  ["with larger letters the sentences of tonight's list lose their pictures", B('Tonight'), 'const chipH = most > 8 ?', 'const chipH = most > 99 ?', '87', 'site'],
  ['with larger letters the pictures of the answers at the question map shrink to dots', B('Map'),
    'height: calc(150px + max(0px, (var(--letters, 1) - {{ o.from }}) * 200px))', 'height: 116px', '87', 'site'],
  ['with larger letters a sentence put together runs past its card, and off the screen', B('Build'), 'fs: fit(16, 4, 4, 344)', "fs: '16px'", '87', 'site'],
  ['with larger letters the third answer to what is spoken at home is out of sight', SITE, 'edges = !larger || says || list;', 'edges = !larger || says;', '87', 'site'],
  ['in a short window a screen\'s title lies under the status bar of a phone with a notch', SITE, 'var above = edges ? Math.max(0, 36 - bar) : 0', 'var above = edges ? 36 : 0', '87', 'site'],
  ['with larger letters a sentence written with the voice off lies over the pictures to choose from', B('Pick'),
    'line-height: max(1.2, calc(1.62 - (var(--letters, 1) - 1) * 1.4))', 'line-height: 1.62', '87', 'site'],
  ['with larger letters what a card says after a miss runs out of it', B('Pick'), 'grid-auto-rows: minmax(min-content, 1fr)', 'grid-auto-rows: minmax(0, 1fr); min-height: 0', '87', 'site'],
  ['with larger letters what a card of the big star says after a miss runs out of it', B('Check'), 'grid-auto-rows: minmax(min-content, 1fr)', 'grid-auto-rows: minmax(0, 1fr); min-height: 0', '87', 'site'],
  ["with very large letters the third speed of the tongue twister is cut", B('Say'), 'display: flex; flex-wrap: wrap; gap: 6px; flex-shrink: 0', 'display: flex; gap: 6px; flex-shrink: 0', '87', 'site'],
  ['a calm child waits nearly nine seconds at every word, not once, for a voice that does not come', C,
    'Date.now() < (waited[g] = Math.min(waited[g] || Infinity, Date.now() + WAIT))',
    'Date.now() < (fn.until = Math.min(fn.until || Infinity, waited[g] || Infinity, Date.now() + WAIT)) || !(waited[g] = 1)', 'test-lost.js late'],
  ['a word whose voice comes while the phone is put away is said to nobody', C, '        inSight(board, function () {', '        (function (b, f) { f(); })(board, function () {', 'test-lost.js late'],
  ['a tap on a card of the big star counts while its line is neither said nor written yet', B('Check'), "(how !== 'playing' && !!x.line)", "(how === 'written' && !!x.line)", 'test-lost.js late'],
  ['each line of a poem waits two seconds and a half more for a voice that does not come', C, 'until = Math.min(now + 2500, waited[fileOf(board)] || Infinity)', 'until = now + 2500', 'test-lost.js late'],
  ['the first word of a rhyme, or of a card with its use, is not said when its voice comes just after it was written', C, 'if (due && S.has(key)) play(key);', 'if (false) play(key);', 'test-lost.js late'],
  ['a word whose voice comes just after a mistake is said over «Eha\'ã jey», and again after it', B('Pick'), "this.dueWord = null;\nC.say(C.VOICE.again);", 'C.say(C.VOICE.again);', 'test-lost.js late'],
  ['…in the catching game too', B('Catch'), "this.dueWord = null;\nC.say(C.VOICE.again);", 'C.say(C.VOICE.again);', 'test-lost.js late'],
  ['…and in the big star', B('Check'), "this.dueWord = null;\nC.say(C.VOICE.again);", 'C.say(C.VOICE.again);', 'test-lost.js late'],
  ['…with «Héẽ» and «Nahániri» over the answer itself', B('YesNo'), "if (S && S.stop) S.stop();\nthis.dueWord = null;", 'if (S && S.stop) S.stop();', 'test-lost.js late'],
  ['a question of the why game, answered, is asked again as its voice comes', B('Why'), "what is said from here on is the answer) */\nthis.dueWord = null;", 'what is said from here on is the answer) */', 'test-lost.js late'],
  ['…and one of the rhea of stars', B('Stars'), "what is said from here on is the answer) */\nthis.dueWord = null;", 'what is said from here on is the answer) */', 'test-lost.js late'],
  ['a finger that goes on tapping «Upéi» at a tale\'s guess never hears the question whole', B('Story'), 'if (!this.state.said || !this.state.voiced) listen(); return; }', 'listen(); return; }', 'test-tales.js'],
  ['in the building game a word whose voice comes just after a wrong key is said twice', B('Build'), 'this.heardIn = id;\nthis.dueWord = null;', 'this.dueWord = null;', 'test-lost.js late'],
  ["on a slow line Mborevi'i asks what comes first after eight seconds of silence, and then again", B('Order'), "}, 'u:' + C.fold(this.line())), 450));", '}), 450));', 'test-lost.js late'],
  ['with much larger letters the syllables sink out of their stars', B('Build'), 'line-height: calc(78px / var(--letters, 1))', 'line-height: 78px', '91', 'site'],
  ['…the numbers of the units out of their discs, in the figure to come', B('Ready'), 'line-height: calc(16px / var(--letters, 1))', 'line-height: 16px', '91', 'site'],
  ["…in the sheet of a grade's stars", B('Sky'), 'line-height: calc(22px / var(--letters, 1)); color: #3B2418', 'line-height: 22px; color: #3B2418', '91', 'site'],
  ["…and on the grown-ups' screen", B('Grownups'), 'line-height: calc(18px / var(--letters, 1)); color: #3B2418', 'line-height: 18px; color: #3B2418', '91', 'site'],
  ["of a grade that has no nights yet the grown-ups' screen counts nights", B('Grownups'), 'if (C.gradeReady && !C.gradeReady(h)) return', 'if (false) return', 'test-grownups.js'],
  ['with much larger letters the button after a big star runs off the screen', B('Shine'), 'min(22px, calc(30.5px / var(--letters, 1)))', '22px', '91', 'site'],
  ['with much larger letters «¿En qué grado estás?» is cut', B('Grade'), 'min(26px, calc(34px / var(--letters, 1)))', '26px', '91', 'site'],
  ['…and «Mávapa oñembosaráita?»', B('Players'), 'min(32px, calc(48px / var(--letters, 1)))', '32px', '91', 'site'],
  ["with much larger letters the header of the grades' sky lies over 9.º grado", B('Sky'), 'min(22px, calc(29.7px / var(--letters, 1)))', '22px', '91', 'site'],
  ["…its names lie over one another", B('Sky'), 'min(13px, calc(17.3px / var(--letters, 1)))', '13px', '91', 'site'],
  ['…and its card is cut where it says which grade is picked', B('Sky'), 'overflow: hidden; font-size: min(12px, calc(17px / var(--letters, 1)));', 'overflow: hidden; max-height: 1.36em; font-size: 12px;', '91', 'site'],
  ['…and its card lies over Preescolar\'s figure, which no tap finds', B('Sky'), 'calc(74px - 1.8 * min(19px * var(--letters, 1), 25px))', 'calc(74px - 1.8em)', '91', 'site'],
  ['with much larger letters the button of Preescolar is too small for its words', B('Grade'), 'min(13px, calc(15.2px / var(--letters, 1)))', '13px', '91', 'site'],
  ['with larger letters and several children the third answer to what is spoken at home is cut', B('Home'),
    "(every ? 'Vale para todos los caminos; se puede cambiar.' : 'Después se puede cambiar.')", "'Después se puede cambiar.' + every", '91', 'site'],
  ['with much larger letters the path\'s header comes down onto the big star', B('Main'), 'font-size: min(14px, calc(18.2px / var(--letters, 1)))', 'font-size: 14px', '91', 'site'],
  ['with larger letters the feet of the word in the map\'s window stand on its edge', B('Map'), 'aria-hidden="true" style="width: {{ w.side }}; height: {{ w.side }}">', 'aria-hidden="true">', '91', 'site'],
  ['with larger letters the drawing gets smaller from one question to the next', SITE,
    'larger ? Math.max(asked, Math.min(844, low + 300 * (times - 1))) : low', 'asked', '87', 'site'],
  ['the visit that brings the app a new worker brings the whole voice again, before the games', SITE, 'if (is[0] && is[1]) return true;', 'if (is[0]) return true;', '89', 'site'],
  ['the voice that a phone has comes down again before the new worker is in charge', SITE, 'return is[0] ? first.then(today) : first;', 'return first;', '89', 'site'],
  ['the voice that the phone has under another address waits for every board', SITE, 'return c.keys(at, { ignoreSearch: true, ignoreVary: true });', 'return c.keys(at, { ignoreVary: true });', '89', 'site'],
  ['where the copies never answer the page, no word is ever heard', SITE, '}), new Promise(function (ok) { setTimeout(ok, 30000); })]);', '}), new Promise(function () {})]);', '89', 'site'],
  ['with larger letters what the stars say runs out of its row in the bubble', B('Scene'), 'font-size: calc(26px / var(--letters, 1)); line-height: calc(31px / var(--letters, 1))', 'font-size: 26px; line-height: 31px', '87', 'site'],
  ['with larger letters a long word runs out of its card', SITE, "if (larger) frame.style.setProperty('--letters', times.toFixed(2));", 'if (!frame) return;', '87', 'site'],
  ["with larger letters the end of a sentence in Mborevi'i's bubble is off the screen", B('Meet'), 'width: max-content; max-width: 300px; text-wrap: balance', 'white-space: nowrap', '87', 'site'],
  ["with larger letters Mborevi'i's bubble lies over what he says", B('Pick'), 'bottom: calc(70px + (var(--letters, 1) - 1) * 90px)', 'bottom: 70px', '87', 'site'],
  ["with larger letters the day game's sentence, once found, runs over its card", B('Day'), 'min-height: calc(108px + (var(--letters, 1) - 1) * 80px)', 'height: 108px', '87', 'site'],
  ['with larger letters the slow speed of the tongue twister runs out of its place', B('Say'), 'flex: 1 1 0; min-width: min-content; min-height: 40px', 'flex: 1 1 0; min-width: 0; min-height: 40px', '87', 'site'],
  ['the word of a star just found lies over it', B('Stars'), "up: low ? 'none' : 'translateY(-100%)'", "up: 'none'", '87', 'site'],
  ['with larger letters the page of the tale at the question map is cut', B('Map'), 'min-height: 176px; box-sizing', 'height: 176px; box-sizing', '87', 'site'],
  ['«Ya viene…» is written in white on the cream paper of a tale', 'runtime/dc.js', 'self.setState({ ink: inkOn(self.place()) }); }, 0)', '}, 0)', '90', 'site'],
  ['while the sky is on its way a column of another colour stands in the middle', 'project/App.dc.html', "typeof site.shows === 'function' ? 'transparent' :", "typeof site.shows === 'function' && !at.Sky ? 'transparent' :", '90', 'site'],
  ['on a phone held sideways the way back from «Ya viene…» is cut', 'runtime/dc.js', 'calc(var(--list-h, 844px) * .355) 28px 0', '300px 28px 0', '90', 'site'],
  ['nobody opens the door, on the page that tells that a man does', B('Scene'), "{ pic: 'karai-eike', x: 184, y: 278, w: 136, flip: true, o: 1 }", "{ pic: 'karai-eike', x: 184, y: 278, w: 136, flip: true, o: 0 }", 'test-pics.js'],
  ['no yerba mate grows before the door, on the page that tells of it', B('Scene'), `[{ pic: "ka'a-heñói", x: 230, y: 290, w: 100, thing: true }]`, `[{ pic: "ka'a-heñói", x: 230, y: 290, w: 100, thing: true, o: 0 }]`, 'test-pics.js'],
  ['the word that the Moon\'s children make is «jamby»', B('Scene'), "rows: [[['mby', true], ['ja', true]]]", "rows: [[['ja', true], ['mby', true]]]", 'test-pics.js'],
  ['the cat comes for the mouse walking backwards', B('Scene'), "{ cause: { x: 96, act: 'walk', flip: true, here: true } }", "{ cause: { x: 96, act: 'walk', flip: true } }", 'test-pics.js'],
  ['the great rhea bends to drink where there is no water', B('Stars'), 'water: { h: 60,', 'water: { h: 0,', 'test-stars.js'],
  ['the scenes draw their own pictures as empty boxes', B('Scene'), 'join();\nconst C = window.tpCourse;', 'const C = window.tpCourse;', 'test-pics.js'],
  ['an older copy of a board is drawn though it lacks what the night asks of it', DC, "copies(url).length > 0 && !options.fits(", "copies(url).length > 99 && !options.fits(", '92', 'site'],
  ['the runtime does not notice that a copy is of another version', DC, 'if (right) delete aged[url]; else aged[url] = true;', 'delete aged[url];', '92', 'site'],
  ['the right board does not come in the place of an older copy when the line is back', DC, 'Object.keys(late).forEach(function (u) { late[u].online(); });', '', '92', 'site'],
  ['an older copy of the scenes is drawn for a new legend as soon as the right file has come, before its board', DC, '(aged[u] || boards[u].was)', 'aged[u]', 'test-boards.js'],
  ['while an older copy of a board is asked for again it is drawn nowhere', DC, '(b && (b.Component || (b.was && b.was.Component)))', '(b && b.Component)', '93', 'site'],
  ['a tale that the older boards know waits for the right ones', DC, 'ready() { return !!asIs(url) &&', 'ready() { return had(url) &&', '92', 'site'],
  ['the right board that comes at last begins the child\'s tale again', DC, 'h(this.as = this.as || asIs(url), p.props)', 'h(asIs(url), p.props)', '92', 'site'],
  ['the page does not say which voices the phone has', SITE, 'turn: voiceTurn, kept: kept };', 'turn: voiceTurn };', '93', 'site'],
  ['a game that comes at last waits for a tap where its scenes are an older copy', DC, 'if (fresh && !x.ready()) x.ask(); else x.setState({ asking: false });', 'x.setState({ asking: false });', '93', 'site'],
  ['on a new connection the older copies are taken at once, as on the dead one before', DC, 'line.down = options.down = 0;', '', '92', 'site'],
  ['the page does not say whether an older copy fits what the night asks for', SITE, 'return !C || !C.fits || C.fits(name, props && props.app);', 'return true;', '92', 'site'],
  ['the note to turn the phone is written in white on a cream screen', SITE, "turn.style.color = light ? '#2A1B3D' : '';", '', '68', 'site'],
  ['the browser\'s offer to install the app is not kept', SITE, "window.addEventListener('beforeinstallprompt', function (e) { offer = e;", "window.addEventListener('beforeinstallprompt', function (e) { offer = null;", '69', 'site'],
  ['on paper the list is cut at the height of the window', SITE, '#frame [style*="--list-h"], #frame [style*="overflow-y"] { display: block', '#frame [style*="--long"] { display: block', '69', 'site']
];

const args = process.argv.slice(2), words = args.filter((a) => !/^--/.test(a)).map((w) => w.toLowerCase()), has = (o) => args.indexOf(o) >= 0;
const odd = args.filter((a) => /^-/.test(a) && !/^--(site|list|share=.*)$/.test(a));
if (odd.length) { console.error('no such option: ' + odd.join(' ')); process.exit(2); }
const mine = FAULTS.filter((f) => !words.length || words.some((w) => (f[0] + ' ' + f[1] + ' ' + f[4]).toLowerCase().indexOf(w) >= 0));
if (!mine.length) { console.error('no fault has ' + words.join(' or ') + ' in its name (--list tells them)'); process.exit(2); }
const [, part, parts] = (args.map((a) => /^--share=(.*)$/.exec(a)).filter(Boolean).map((m) => m[1].match(/^(\d+)\/(\d+)$/) || [0, 0, 0])[0] || [0, 1, 1]).map(Number);
if (!(part >= 1 && part <= parts)) { console.error('--share=1/3 is the first of three parts: ' + args.join(' ')); process.exit(2); }
const chosen = mine.filter((f) => f[5] !== 'site' || has('--site')).filter((f, k) => k % parts === part - 1);
if (has('--list')) { (parts > 1 ? chosen : mine).forEach((f) => console.log(f[1] + ' · ' + f[0] + ' · ' + (/^\d/.test(f[4]) ? 'site-checks.js ' : '') + f[4])); process.exit(0); }

const problems = [];
/* each fault fits its file as it is today */
const fits = chosen.filter(([name, file, from]) => {
  const n = fs.readFileSync(path.join(ROOT, file), 'utf8').split(from).length - 1;
  if (n !== 1) problems.push('«' + name + '» no longer fits ' + file + ': its text is there ' + n + ' times');
  return n === 1;
});
/* the copies: what git keeps, and what is new and not ignored */
const home = fs.mkdtempSync(path.join(os.tmpdir(), 'faults-'));
const files = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], { cwd: ROOT, maxBuffer: 1e8 }).toString().split('\0').filter((f) => f && !/^docs\/.*\.(png|jpg|webp)$/.test(f) && fs.existsSync(path.join(ROOT, f)));
const copy = (k) => {
  const at = path.join(home, String(k));
  files.forEach((f) => { fs.mkdirSync(path.dirname(path.join(at, f)), { recursive: true }); fs.copyFileSync(path.join(ROOT, f), path.join(at, f)); });
  return at;
};
const run = (cmd, params, at, env) => new Promise((done) => {
  const p = spawn(cmd, params, { cwd: at, env: Object.assign({}, process.env, env), stdio: ['ignore', 'pipe', 'pipe'] });
  let out = '';
  p.stdout.on('data', (d) => { out += d; }); p.stderr.on('data', (d) => { out += d; });
  p.on('close', (code) => done({ code, out }));
});
/* the site as it is in a copy, on a port of its own (0: any that is free) */
const TYPES = { html: 'text/html', js: 'text/javascript', json: 'application/json', css: 'text/css', svg: 'image/svg+xml', png: 'image/png', woff2: 'font/woff2', webmanifest: 'application/manifest+json' };
const serve = (at) => new Promise((ready) => {
  const s = require('http').createServer((req, res) => {
    const f = path.join(at, decodeURIComponent(req.url.split('?')[0]).replace(/\/$/, '/index.html'));
    if (f.indexOf(at) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'content-type': TYPES[f.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
  }).listen(0, '127.0.0.1', () => ready(s));
});
const tell = (out) => { const l = out.split('\n').map((x) => x.trim()).filter(Boolean), k = l.findIndex((x) => /^PROBLEMS|^FAIL|Error:/.test(x)); return (l[/^PROBLEMS/.test(l[k] || '') ? k + 1 : k] || l[l.length - 1] || '').slice(0, 150); };
let seen = 0;
const one = async (at, [name, file, from, to, test, where]) => {
  const f = path.join(at, file), was = fs.readFileSync(f, 'utf8'), began = Date.now();
  fs.writeFileSync(f, was.replace(from, () => to));
  let r;
  try {
    if (where === 'site') {
      const s = await serve(at);
      /* (Playwright may be in the project's own node_modules, which a copy has not) */
      const mods = [process.env.NODE_PATH, path.join(ROOT, 'node_modules')].filter(Boolean).join(path.delimiter);
      const [tool, ...more] = /^\d/.test(test) ? ['site-checks.js'] : test.split(' '), env = { BASE: 'http://127.0.0.1:' + s.address().port + '/', NODE_PATH: mods };
      r = await run('node', ['tools/render/' + tool, ...more], at, Object.assign(env, tool === 'site-checks.js' ? { ONLY: test } : tool === 'walk-site.js' ? { SITE: '1', PART: more[0] } : { DEALS: '1' }));
      s.closeAllConnections(); s.close();
    } else r = await run('node', ['tests/' + test.split(' ')[0]].concat(test.split(' ').slice(1)), at);
  } finally { fs.writeFileSync(f, was); }
  /* a test that stops with an error of its own (not of the fault's file) has seen nothing */
  const broken = /SyntaxError|Cannot find module|ENOENT/.test(r.out);
  if (r.code && !broken) seen++;
  else problems.push('«' + name + '» (' + file + '): ' + test + (broken ? ' did not run: ' + tell(r.out) : ' does not see it'));
  console.log((r.code && !broken ? 'seen  ' : 'NOT   ') + name + ' · ' + test + ' (' + Math.round((Date.now() - began) / 1000) + ' s)' + (r.code ? ': ' + tell(r.out) : ''));
};
(async () => {
  /* (the longest first; in a browser, one at a time: two at once would slow each other's waits) */
  const slow = (t) => (/test-help|check$/.test(t) ? 3 : /test-recall|pick|bigstar/.test(t) ? 2 : 1);
  const queue = fits.filter((f) => f[5] !== 'site').sort((a, b) => slow(b[4]) - slow(a[4])), last = fits.filter((f) => f[5] === 'site');
  try {
    await Promise.all(Array.from({ length: Math.min(4, os.cpus().length, queue.length) }, async (x, k) => { const at = copy(k); while (queue.length) await one(at, queue.shift()); }));
    if (last.length) { const at = copy('site'); for (const f of last) await one(at, f); }
  } finally { fs.rmSync(home, { recursive: true, force: true }); }
  const more = has('--site') ? 0 : mine.filter((f) => f[5] === 'site').length;
  console.log(seen + ' of ' + chosen.length + ' faults seen' + (parts > 1 ? ', part ' + part + ' of ' + parts : '') + (more ? ' (' + more + ' more need a browser: --site)' : ''));
  console.log(problems.length ? 'PROBLEMS:\n  ' + problems.join('\n  ') : 'no problems');
  process.exitCode = problems.length ? 1 : 0;
})();
