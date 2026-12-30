/* Mborevi Rape: the grades and their lessons.
 * The levels are the grades of Paraguayan schooling in which the MEC teaches Guarani: Preescolar (Educación Inicial)
 * and the nine grades of the Educación Escolar Básica in three cycles. Each grade is a figure of the Guarani sky and
 * has as many units as the figure has stars. A unit whose nights have words can be played; one whose nights have none
 * yet (soon, below) shows its title while they are being written (as Epu'ã shows A2 to C2).
 * What the MEC asks for, checked against the MEC's own documents (Ley 1264/98; Programa de estudio 2.º grado;
 * Priorización curricular 2021; Guía para la planificación de clases, 1.er ciclo, 2021):
 * - Programa de estudio, the three bilingual proposals: in the mother tongue (L1) a child reads and writes from 1.º
 *   grado; in the second language (L2) 1.º grado works all four abilities, but reading and writing "no inciden en la
 *   promoción" there, and the oral abilities do; from 2.º grado reading and writing count too. The app plays 1.º grado
 *   L2 by ear, with the vowels' letter game as its one written part. On every track 1.º grado's first unit is played
 *   by ear and the vowels come second, so a child who reads at home starts reading after the vowels (the planning
 *   guide has the oral vowels in its week 4). 3.º grado consolidates both and interprets instructions (game rules,
 *   recipes).
 * - Priorización curricular 2021: its 1.er ciclo «Comunicación Castellano» table is the mother-tongue table (it also
 *   names «el caso del guaraní»), and «Comunicación Guaraní» is the L2 table («propias del proceso de aprendizaje de
 *   la L2»). The L2 table, 1.º grado: greetings and introducing oneself,
 *   personal data (name, age, grade), the words of the immediate context (my body, my family, my home, my school and my
 *   country), short dialogues, the activities of the day (morning, afternoon, night).
 * - Cycle competencies (Programas 2008): 1.er ciclo L2, short oral and written texts with basic communicative functions
 *   for immediate contexts; 2.º ciclo (Priorización 2021, its Guarani table, written in Guarani): oral and written
 *   texts with everyday, then harder words, to tell needs, feelings and thoughts (no «formal» texts there); 3.er ciclo, the subject
 *   "Guarani Ñe'ẽ ha Iñe'ẽporãhaipyre".
 * The units of 3.º to 9.º grado are this app's proposal from those competencies and from Paraguayan textbooks; they are
 * to be checked against the MEC's Programas de Estudio of each grade. */
window.__tpMeta = [
  { code: 'pre', label: 'Preescolar', gn: '', cycle: 'Educación Inicial', cycleShort: 'Inicial', age: '5 años', sky: 'jasy',
    can: 'Escucha y dice saludos y palabras de todos los días, todo de oído.',
    mec: 'La ley pide enseñar desde el comienzo en la lengua materna de la niña o del niño, y también desde el inicio la otra lengua oficial, como segunda lengua (Ley 1264/98, art. 31). En Preescolar o al empezar 1.º grado, la escuela puede aplicar el Test de Competencia Lingüística, oral, para saber qué lengua domina mejor cada niña o niño.' },
  { code: 'g1', label: '1.º grado', gn: "Mbo'esyry peteĩha", cycle: '1.er ciclo', cycleShort: '1.er ciclo', age: '6 años', sky: 'eichu',
    can: 'Saluda, dice su nombre, su edad y su grado, nombra su cuerpo, su familia, su casa y su escuela, pide ayuda y permiso, cuenta hasta 10 y conoce las vocales. Si el guaraní es su lengua materna, empieza a leer y escribir.',
    mec: '1.er ciclo. Como lengua materna, el guaraní se empieza a leer y escribir. Como segunda lengua, sobre todo se escucha y se habla, y se empiezan a escribir textos cortos; para pasar de grado cuenta lo oral. Temas: saludos, datos personales (nombre, edad, grado), su cuerpo, su familia, su casa, su escuela y su país, las actividades del día, las vocales y las consonantes, pedir ayuda o permiso.' },
  /* canBy: the can text unit by unit ([units, what the child does, what is coming]): the screens say what the written
     units do and «Pronto:» the others, so that a unit moves over by itself once its nights are written */
  { code: 'g2', label: '2.º grado', gn: "Mbo'esyry mokõiha", cycle: '1.er ciclo', cycleShort: '1.er ciclo', age: '7 años', sky: 'nandupysa',
    can: 'Lee y escribe palabras de animales y comida, pide lo que necesita, aprende las letras k, ch, s, j y h, la tilde y la marca nasal, sigue instrucciones para ubicar cosas e ir a un lugar, y aprende canciones, rimas y trabalenguas.',
    canBy: [[[1, 2], 'lee y escribe palabras de animales y comida', 'palabras de animales y comida'],
      [[3], 'pide lo que necesita', 'pedir lo que necesita'],
      [[4], 'aprende las letras k, ch, s, j y h, la tilde y la marca nasal', 'las letras k, ch, s, j y h, la tilde y la marca nasal'],
      [[5], 'sigue instrucciones para ubicar cosas e ir a un lugar', 'instrucciones para ubicar cosas e ir a un lugar'],
      [[6], 'aprende canciones, rimas y trabalenguas', 'canciones, rimas y trabalenguas']],
    mec: '1.er ciclo. Como segunda lengua, el guaraní ya se usa en forma oral y escrita: se leen y se escriben textos cortos, como tarjetas, adivinanzas y poemas. Como lengua materna, se sigue desarrollando la lectoescritura. Temas: presentarse y presentar a otros, pedir lo que necesita (ir al baño, tomar agua, comida, permiso), seguir instrucciones, el abecedario.' },
  { code: 'g3', label: '3.º grado', gn: "Mbo'esyry mbohapyha", cycle: '1.er ciclo', cycleShort: '1.er ciclo', age: '8 años', sky: 'nanduguasu',
    can: 'Sigue instrucciones para usar las cosas de la casa y cocinar un mbejú, escucha cuentos y cuenta el suyo, aprende las letras dobles y la g̃, cuenta su día, lee leyendas, y lee poesías, adivinanzas y descripciones, y arma las suyas eligiendo frases.',
    canBy: [[[1], 'sigue instrucciones para usar las cosas de la casa y cocinar un mbejú', 'instrucciones para usar las cosas de la casa'],
      [[2], 'escucha cuentos y cuenta el suyo', 'cuentos y fábulas'],
      [[3], 'aprende las letras dobles y la g̃', 'las letras dobles y la g̃'],
      [[4], 'cuenta su día', 'contar su día'],
      [[5], 'lee leyendas', 'leyendas'],
      [[6], 'lee poesías, adivinanzas y descripciones, y arma las suyas eligiendo frases', 'poesías, adivinanzas y descripciones']],
    mec: '1.er ciclo. Como lengua materna, al terminar 3.º grado se logra la competencia del ciclo: tema e idea principal, orden de los hechos, instrucciones como reglas de juegos y recetas. Como segunda lengua, se lee y se escribe en guaraní: orden de los hechos; personajes, acciones, lugar y tiempo de un cuento; instrucciones breves. Todavía puede haber errores propios de quien aprende una segunda lengua.' },
  { code: 'g4', label: '4.º grado', gn: "Mbo'esyry irundyha", cycle: '2.º ciclo', cycleShort: '2.º ciclo', age: '9 años', sky: 'guasu',
    can: 'Escribe cartas y esquelas, describe, y sigue instrucciones orales y escritas.',
    mec: '2.º ciclo: entiende textos escritos y escuchados, ni muy largos ni muy cortos, con palabras de todos los días; cuenta, hablando y escribiendo, lo que necesita y lo que pasa en su comunidad.' },
  { code: 'g5', label: '5.º grado', gn: "Mbo'esyry poha", cycle: '2.º ciclo', cycleShort: '2.º ciclo', age: '10 años', sky: 'mborevi',
    can: 'Lee mitos, leyendas y poesías, cuenta historias y cuida los acentos.',
    mec: '2.º ciclo: empieza a leer con soltura y entiende textos orales y escritos con palabras un poco más difíciles; cuenta, hablando y escribiendo, lo que necesita, lo que siente y lo que pasa a su alrededor.' },
  { code: 'g6', label: '6.º grado', gn: "Mbo'esyry poteĩha", cycle: '2.º ciclo', cycleShort: '2.º ciclo', age: '11 años', sky: 'tuyai',
    can: 'Escucha y lee noticias, describe personajes y deduce lo que un texto no dice.',
    mec: '2.º ciclo, último grado: ya lee con buena soltura textos con palabras más difíciles y cuenta lo que necesita, siente y piensa; todavía puede tener pequeños errores.' },
  { code: 'g7', label: '7.º grado', gn: "Mbo'esyry pokõiha", cycle: '3.er ciclo', cycleShort: '3.er ciclo', age: '12 años', sky: 'rokai',
    can: 'Lee y escribe relatos, poesía y noticias en guaraní.',
    mec: "3.er ciclo: la materia se llama Guarani Ñe'ẽ ha Iñe'ẽporãhaipyre, la lengua y su literatura." },
  { code: 'g8', label: '8.º grado', gn: "Mbo'esyry poapyha", cycle: '3.er ciclo', cycleShort: '3.er ciclo', age: '13 años', sky: 'koe',
    can: 'Escribe cuentos y ensayos breves, debate y traduce.',
    mec: "3.er ciclo: Guarani Ñe'ẽ ha Iñe'ẽporãhaipyre." },
  { code: 'g9', label: '9.º grado', gn: "Mbo'esyry porundyha", cycle: '3.er ciclo', cycleShort: '3.er ciclo', age: '14 años', sky: 'kuarahy',
    can: 'Lee la literatura en guaraní y argumenta por escrito.',
    mec: "3.er ciclo: Guarani Ñe'ẽ ha Iñe'ẽporãhaipyre. Cierra la Educación Escolar Básica." }
];

/* Lessons renamed, or moved to another grade, once the site is public: the progress a device keeps under the old name
   is found under the new one (tp-course.js keeps each step by its grade and its name, not its number). The names are
   'grade:unit' for a unit and its big star (its nights follow it) and 'grade:unit / night' for one night, old → new;
   null for one taken out on purpose. tests/test-names.js fails when a name the site has used disappears without an
   entry here; a unit put in between the others needs none. */
window.__tpRenamed = {
  /* 2026-12: the night teaches the good night that is said in Guarani */
  'pre:Maitei / Pyhare porã': 'pre:Maitei / Tandepyhare porãite'
};

/* The picture a word had before one of its own was drawn ('': a line of a talk that had none). A phone can have kept
   the pictures' file from before these lessons (sw.js), and then the word goes back to it (tpCourse.fitPics). */
window.__tpHad = {
  'ikatu-ike': 'okẽ', 'ikatu-guapy': 'apyka', 'ikatu-hecha': 'resa', 'ikatu-nembosarai': 'pelota', 'ikatu-haiha': 'haiha',
  'tereguahẽ': 'óga', 'poteĩ-ary': 'n6', "mbo'esyry-1": "mbo'ehao", "neko'ẽ": "ko'ẽ", "ndeka'aru": "ka'aru",
  'tandepyhare': 'pyhare', 'ary': ''
};

(function () {
  /* a word: gn as written, es as said in Spanish, the picture, its syllables (for armar la palabra), and on a night
     that asks how a word is written, the wrong spelling set beside it. A night's say lines are what the child practises aloud; in a dialogue, who says each line that is not the child's own:
     'mborevi' (Mborevi'i), "mbo'ehára" (the teacher), 'irũ' (a friend) */
  function w(gn, es, pic, syl, wrong) { var o = { gn: gn, es: es, pic: pic || gn }; if (syl) o.syl = syl; if (wrong) o.wrong = wrong; return o; }
  /* a card whose picture is a scene: a thing (obj) put somewhere by a relation (rel) to another (ref), as on, under,
     in, beside, near or far; its picture is the scene obj@rel@ref (tools/art/pics.js draws one for every relation the
     ref allows, and the place game shows them side by side) */
  function scene(gn, es, obj, rel, ref, syl) { var o = w(gn, es, obj + '@' + rel + '@' + ref, syl); o.scene = { obj: obj, rel: rel, ref: ref }; return o; }
  /* a thing and what it is for (3.º grado's instructions): its use, the task without the thing (gn, es) and whole, with
     the thing in its place (full, fullEs): Meet says the whole one, and the use game asks the task */
  function tool(gn, es, pic, syl, use, useEs, full, fullEs) {
    var o = w(gn, es, pic, syl);
    o.use = { gn: use, es: useEs, full: full, fullEs: fullEs };
    return o;
  }
  /* a card that turns a thing of the house on or off; its picture is the thing lit or dark, thing-on or thing-off */
  function turn(gn, es, thing, on) { var o = w(gn, es, thing + (on ? '-on' : '-off')); o.turn = { thing: thing, on: on }; return o; }
  /* a line of a text (a poem, a tongue twister, a song): gn as written; sy, its syllables, for the chips and the beat
     (words split by spaces, syllables by '·', all lowercase but the stressed syllable of each word, in capitals; a word
     that is a card keeps the card's syllables, peteĩ is pe·TEĨ; a short word such as ha or che has none); es as said in
     Spanish, with the gesture that goes with it in brackets; who says it, in turns: 'mborevi' (Mborevi'i) or 'nde' (the
     child; a tongue twister has none). more.cloze: on the child's line, the word shown as its picture and a blank
     until the child has said it (its place in the line, from 0) */
  function line(gn, sy, es, who, more) {
    var o = { gn: gn, sy: sy, es: es };
    if (more && more.pic) o.pic = more.pic;
    if (who) o.who = who;
    if (more && typeof more.cloze === 'number') o.cloze = more.cloze;
    return o;
  }
  /* a night's text: its kind ('poem', 'twister' or 'song'), its lines, and more: rhymes, the poem's rhyming pairs (each
     two of tonight's words); asks, the big star's questions about a line ({ line, gn, es, right, foils }: the line
     asked about, the question, the word that answers it and words to choose among, all words with pictures); marks, the
     syllables of a tongue twister that are coloured (those in mb if it names none); alt, its alternate lines, should a
     line's clip be held, and altAsks, the questions that go with them, written as asks, which take the place of asks if
     alt is swapped in (the engine never reads alt nor altAsks; tools/audio/unit_keys.js lists both apart, so that a
     swap has every clip it needs) */
  function text(kind, lines, more) { return Object.assign({ kind: kind, lines: lines }, more || {}); }
  /* a night with a text says its lines in the say game: each line once as the night's say lines (Mborevi'i's as his,
     with the cloze of the child's), so that Say, and Say by ear, work with a text as with a dialogue */
  function lyric(night) {
    night.say = night.text.lines.map(function (l) {
      var o = { gn: l.gn, es: l.es };
      if (l.who === 'mborevi') o.who = 'mborevi';
      if (typeof l.cloze === 'number') o.cloze = l.cloze;
      if (l.pic) o.pic = l.pic;
      return o;
    });
    return night;
  }
  /* what is said of an animal in the game «Mávapa?» (3.º grado's unit 6; tp-course.js, C.whoOf): the sentence, pair (it
     and its contrary have the same), the word of the lessons and the picture it speaks of, of whom it is true and of
     whom not; more: not (its picture is crossed out), bare (a part named alone, never said first), or (the pair that
     answers where neither is true) */
  function tells(gn, es, pair, word, pic, yes, no, more) { return Object.assign({ gn: gn, es: es, pair: pair, word: word, pic: pic, yes: yes, no: no }, more || {}); }
  /* a clue of a riddle: as it stands written, and what is said where that is more (a word too short to be said by itself
     is said with the clue before it) */
  function clue(gn, es, say) { var o = { gn: gn, es: es }; if (say) o.say = say; return o; }
  /* a tale and its questions (3.º grado's «Mombe'u»; tp-course.js says what the engine makes of each part): page, one
     of its pages with the scene drawn for it (project/Scene.dc.html, by its name); pick, one thing to choose, by its
     picture (was: it is what happens); guess, what the child foretells after a page, and what Mborevi'i says to it;
     ask, a question (wh: who, where, when, what, why, or feel, how somebody feels; three or four of them, each of
     another kind), the page that tells it, the whole answer, the right one and its foils. A night whose map asks other
     questions than the game's name says gives it a name of its own (names: { wh: { gn, es } }; tpCourse.nameOf) */
  function page(gn, es, scene) { return { gn: gn, es: es, scene: scene }; }
  function pick(gn, es, pic, was) { var o = { gn: gn, es: es, pic: pic }; if (was) o.was = true; return o; }
  function guess(after, gn, es, see, options) { return { after: after, gn: gn, es: es, see: see, options: options }; }
  function ask(wh, page, gn, es, said, right, foils) { return { wh: wh, page: page, gn: gn, es: es, said: said, right: right, foils: foils }; }
  /* a unit not written yet: its title and as many empty nights as it will have. (A unit with ear: true is played by
     ear on every track: C.isOral in tp-course.js) */
  function soon(n, gn, es) { return { n: n, gn: gn, es: es, nights: [{}, {}, {}] }; }

  window.__tpGrades = {
    /* ---------- Preescolar · Jasy: six units, all oral (look, listen, say) ---------- */
    pre: { units: [
      { n: 1, gn: 'Maitei', es: '¡Hola!', nights: [
        { gn: "Mba'éichapa?", es: '¡Hola! ¿Cómo estás?', words: [
          w("Mba'éichapa?", '¡Hola! ¿Cómo estás?', 'porandu'), w('Iporã', 'Bien', 'iporã'), w('Aguyje', 'Gracias', 'aguyje'), w('Jajotopáta', '¡Nos vemos!', 'jajotopáta')],
          say: [{ gn: "Mba'éichapa?", es: '¿Cómo estás?', who: 'mborevi', pic: 'porandu' }, { gn: 'Iporã, ha nde?', es: 'Bien, ¿y vos?', pic: 'iporã' }] },
        { gn: 'Che réra', es: 'Me llamo…', words: [
          w("Che réra Mborevi'i", "Me llamo Mborevi'i", 'réra'), w("Mba'éichapa nde réra?", '¿Cómo te llamás?', 'nde-réra'), w('Tereg̃uahẽ porãite', '¡Bienvenida! ¡Bienvenido!', 'tereguahẽ')],
          say: [{ gn: 'Che réra…', es: 'Me llamo… (decí tu nombre)', pic: 'réra' }, { gn: "Mba'éichapa nde réra?", es: '¿Cómo te llamás?', pic: 'nde-réra' }] },
        /* the greetings of each part of the day as they are said in Guarani: a question about how the night or the day
           went, and a wish («Pyhare porã» and its like copy the Spanish greeting); docs/greetings-check.json */
        { gn: 'Tandepyhare porãite', es: 'Buenas noches', words: [
          w("Mba'éichapa neko'ẽ?", '¡Buen día! ¿Cómo amaneciste?', "neko'ẽ"), w("Mba'éichapa ndeka'aru?", '¡Buenas tardes! ¿Cómo estás?', "ndeka'aru"),
          w('Tandepyhare porãite', '¡Que tengas buenas noches!', 'tandepyhare')],
          say: [{ gn: "Mba'éichapa ndepyhare?", es: '¡Buenas noches! ¿Cómo estás?', who: 'mborevi', pic: 'pyhare' }, { gn: 'Iporã, ha nde?', es: 'Bien, ¿y vos?', pic: 'iporã' },
            { gn: 'Iporã avei.', es: 'Bien también.', who: 'mborevi', pic: 'iporã' }, { gn: 'Tandepyhare porãite!', es: '¡Que tengas buenas noches!', who: 'mborevi', pic: 'tandepyhare' },
            { gn: 'Tandepyhare porãite!', es: '¡Que tengas buenas noches!', pic: 'tandepyhare' }] }
      ] },
      { n: 2, gn: 'Che rete', es: 'Mi cuerpo', nights: [
        { gn: 'Che akã', es: 'Mi cabeza', words: [w('Che akã', 'Mi cabeza', 'akã'), w('Che resa', 'Mis ojos', 'resa'), w('Che tĩ', 'Mi nariz', 'tĩ')] },
        { gn: 'Che po', es: 'Mis manos', words: [w('Che juru', 'Mi boca', 'juru'), w('Che nambi', 'Mi oreja', 'nambi'), w('Che po', 'Mi mano', 'po'), w('Che py', 'Mi pie', 'py')] },
        { gn: 'Japurahéi', es: 'Cantemos', words: [w('Che akã', 'Mi cabeza', 'akã'), w('Che resa', 'Mis ojos', 'resa'), w('Che juru', 'Mi boca', 'juru'), w('Che po', 'Mi mano', 'po')],
          say: [{ gn: 'Akã, tesa, tĩ, juru!', es: '¡Cabeza, ojos, nariz, boca! (tocalos mientras cantás)', pic: 'akã' }] }
      ] },
      { n: 3, gn: 'Mymba', es: 'Los animales', nights: [
        { gn: 'Jagua ha mbarakaja', es: 'El perro y el gato', words: [w('jagua', 'perro'), w('mbarakaja', 'gato'), w('ryguasu', 'gallina')] },
        { gn: 'Kavaju ha vaka', es: 'El caballo y la vaca', words: [w('vaka', 'vaca'), w('kavaju', 'caballo'), w('guyra', 'pájaro')] },
        { gn: 'Pira ha panambi', es: 'El pez y la mariposa', words: [w('pira', 'pez'), w('panambi', 'mariposa'), w('kururu', 'sapo'), w('mborevi', 'tapir')] }
      ] },
      { n: 4, gn: "Sa'y", es: 'Los colores', nights: [
        { gn: "Pytã, sa'yju, hovy", es: 'Rojo, amarillo, azul', words: [w('pytã', 'rojo', 'c-pytã'), w("sa'yju", 'amarillo', "c-sa'yju"), w('hovy', 'azul', 'c-hovy')] },
        { gn: 'Morotĩ ha hũ', es: 'Blanco y negro', words: [w('morotĩ', 'blanco', 'c-morotĩ'), w('hũ', 'negro', 'c-hũ'), w("mbyja sa'yju", 'estrella amarilla', 'mbyja')] },
        { gn: "Sa'ykuéra", es: 'Todos los colores', words: [w('pytã', 'rojo', 'c-pytã'), w("sa'yju", 'amarillo', "c-sa'yju"), w('hovy', 'azul', 'c-hovy'), w('morotĩ', 'blanco', 'c-morotĩ'), w('hũ', 'negro', 'c-hũ')] }
      ] },
      { n: 5, gn: 'Papapy', es: 'Los números', nights: [
        { gn: 'Peteĩ, mokõi, mbohapy', es: 'Uno, dos, tres', words: [w('peteĩ', 'uno', 'n1'), w('mokõi', 'dos', 'n2'), w('mbohapy', 'tres', 'n3')] },
        { gn: 'Irundy ha po', es: 'Cuatro y cinco', words: [w('irundy', 'cuatro', 'n4'), w('po', 'cinco', 'n5'), w('Che po', 'Mi mano (¡tiene cinco dedos!)', 'po')] },
        { gn: "Mboýpa?", es: '¿Cuántos hay?', words: [w('mokõi', 'dos', 'n2'), w('mbohapy', 'tres', 'n3'), w('irundy', 'cuatro', 'n4'), w('po', 'cinco', 'n5')] }
      ] },
      { n: 6, gn: 'Jasy ha mbyja', es: 'La luna y las estrellas', nights: [
        { gn: 'Kuarahy ha jasy', es: 'El sol y la luna', words: [w('kuarahy', 'sol'), w('jasy', 'luna'), w('mbyja', 'estrella')] },
        { gn: 'Arai ha ama', es: 'Las nubes y la lluvia', words: [w('arai', 'nube'), w('ama', 'lluvia'), w('pyhare', 'noche')] },
        { gn: 'Mborevi Rape', es: 'El camino del tapir', story: 'rape', words: [w('Mborevi Rape', 'la Vía Láctea', 'mborevirape'), w('mborevi', 'tapir'), w('jasy', 'luna')],
          games: { all: ['meet', 'story', 'order'] } }
      ] }
    ] },

    /* ---------- 1.º grado · Eichu: eight units, the MEC's first-grade contexts. The first is played by ear on every
       track and the second is the vowels («Achegety»): reading and writing start after them for L1 and BI ---------- */
    g1: { units: [
      { n: 1, gn: 'Maitei', es: 'Saludar, presentarse y despedirse', ear: true, nights: [
        { gn: 'Maitei', es: 'Saludar', words: [w('Maitei', '¡Hola! (un saludo)', 'maitei', ['Mai', 'tei']), w("Mba'éichapa?", '¿Cómo estás?', 'porandu', ['Mba', "'éi", 'cha', 'pa']), w('Iporã', 'Bien', 'iporã', ['I', 'po', 'rã']), w('Tereg̃uahẽ porãite', '¡Bienvenida! ¡Bienvenido!', 'tereguahẽ')],
          say: [{ gn: "Maitei! Mba'éichapa?", es: '¡Hola! ¿Cómo estás?', who: 'mborevi', pic: 'maitei' }, { gn: 'Iporã, ha nde?', es: 'Bien, ¿y vos?', pic: 'iporã' }] },
        { gn: 'Che réra', es: 'Mi nombre', words: [w('Che réra…', 'Me llamo…', 'réra'), w('Aguereko poteĩ ary', 'Tengo seis años', 'poteĩ-ary'), w("Aime mbo'esyry peteĩhápe", 'Estoy en primer grado', "mbo'esyry-1"), w('Che paraguaigua', 'Soy de Paraguay', 'poyvi')],
          say: [{ gn: 'Che réra…', es: 'Me llamo… (decí tu nombre)', pic: 'réra' }, { gn: 'Mboy arýpa reguereko?', es: '¿Cuántos años tenés?', who: 'mborevi', pic: 'ary' }, { gn: 'Aguereko … ary.', es: 'Tengo … años. (decí tu edad)', pic: 'ary' },
            { gn: "Mba'e mbo'esyrýpepa reime?", es: '¿En qué grado estás?', who: 'mborevi', pic: "mbo'esyry-1" }, { gn: "Aime mbo'esyry peteĩhápe.", es: 'Estoy en primer grado.', pic: "mbo'esyry-1" }] },
        { gn: 'Jajotopáta', es: 'Despedirse', words: [w('Aguyje', 'Gracias', 'aguyje', ['A', 'guy', 'je']), w('Jajotopáta', '¡Nos vemos!', 'jajotopáta', ['Ja', 'jo', 'to', 'pá', 'ta']), w('Tandepyhare porãite', '¡Que tengas buenas noches!', 'tandepyhare')],
          say: [{ gn: "Mba'éichapa?", es: '¿Cómo estás?', pic: 'porandu' }, { gn: 'Iporã, ha nde?', es: 'Bien, ¿y vos?', who: 'mborevi', pic: 'iporã' }, { gn: 'Iporã avei, aguyje.', es: 'Bien también, gracias.', pic: 'aguyje' },
            { gn: 'Jajotopáta!', es: '¡Nos vemos!', who: 'mborevi', pic: 'jajotopáta' }, { gn: 'Jajotopáta!', es: '¡Nos vemos!', pic: 'jajotopáta' }, { gn: 'Tandepyhare porãite!', es: '¡Que tengas buenas noches!', pic: 'tandepyhare' }] }
      ] },
      { n: 2, gn: 'Achegety', es: 'El alfabeto: las vocales y el puso',
        mec: 'guía de planificación 2021, 1.º grado, semanas 4 y 12 (pp. 52 y 54); el puso, 2.º grado, semana 19 (p. 62)',
        nights: [
        { gn: 'A, e, i, o, u, y', es: 'Las vocales orales', letters: 'first', words: [w('avati', 'maíz', 'avati', ['a', 'va', 'ti']), w('Eichu', 'las Cabrillas (Pléyades)', 'eichu', ['Ei', 'chu']), w('ita', 'piedra', 'ita', ['i', 'ta']), w('óga', 'casa', 'óga', ['ó', 'ga']), w("urukure'a", 'lechuza', "urukure'a", ['u', 'ru', 'ku', 're', "'a"]), w('y', 'agua', 'y')],
          games: { L1: ['meet', 'letters', 'build'], L2: ['meet', 'letters', 'say'], BI: ['meet', 'letters', 'build'] } },
        { gn: 'Ã, ẽ, ĩ, õ, ũ, ỹ', es: 'Las vocales nasales', letters: 'nasal', words: [w('pytã', 'rojo', 'c-pytã', ['py', 'tã']), w("ñe'ẽ", 'palabra, idioma', "ñe'ẽ", ['ñe', "'ẽ"]), w('tĩ', 'nariz', 'tĩ'), w('mokõi', 'dos', 'n2', ['mo', 'kõi']), w('pytũ', 'oscuro', 'pytũ', ['py', 'tũ']), w('tapỹi', 'rancho', 'tapỹi', ['ta', 'pỹi'])],
          more: [w('avati', 'maíz', 'avati'), w('ita', 'piedra', 'ita')],
          games: { L1: ['meet', 'letters', 'build'], L2: ['meet', 'letters', 'say'], BI: ['meet', 'letters', 'build'] } },
        { gn: 'Puso', es: "El puso ( ' )", letters: 'puso', words: [w("ka'i", 'mono', "ka'i", ['ka', "'i"]), w("so'o", 'carne', "so'o", ['so', "'o"]), w("mandi'o", 'mandioca', "mandi'o", ['ma', 'ndi', "'o"])],
          more: [w('jagua', 'perro', 'jagua', [], "jagu'a"), w('Eichu', 'las Cabrillas (Pléyades)', 'eichu', [], "E'ichu")],
          games: { L1: ['meet', 'letters', 'build'], L2: ['meet', 'pick', 'say'], BI: ['meet', 'letters', 'build'] } }
      ] },
      { n: 3, gn: 'Che rogaygua', es: 'Mi familia y mi casa', nights: [
        { gn: 'Che sy ha che ru', es: 'Mi mamá y mi papá', words: [w('Che sy', 'Mi mamá', 'sy'), w('Che ru', 'Mi papá', 'ru'), w('mitã', 'niña, niño', 'mitã', ['mi', 'tã'])],
          say: [{ gn: "Kóva ha'e che sy.", es: 'Esta es mi mamá.', pic: 'sy' }, { gn: "Kóva ha'e che ru.", es: 'Este es mi papá.', pic: 'ru' }] },
        { gn: 'Che jarýi ha che ramói', es: 'Mi abuela y mi abuelo', words: [w('Che jarýi', 'Mi abuela', 'jarýi'), w('Che ramói', 'Mi abuelo', 'ramói'), w('Che sy', 'Mi mamá', 'sy')] },
        { gn: 'Che róga', es: 'Mi casa', words: [w('óga', 'casa', 'óga', ['ó', 'ga']), w('tupa', 'cama', 'tupa', ['tu', 'pa']), w('apyka', 'silla', 'apyka', ['a', 'py', 'ka'])] }
      ] },
      { n: 4, gn: 'Che rete', es: 'Mi cuerpo', nights: [
        { gn: 'Akã ha tesa', es: 'La cabeza y los ojos', words: [w('akã', 'cabeza', 'akã', ['a', 'kã']), w('tesa', 'ojo', 'resa', ['te', 'sa']), w('tĩ', 'nariz', 'tĩ'), w('juru', 'boca', 'juru', ['ju', 'ru'])] },
        { gn: 'Nambi, po ha py', es: 'La oreja, las manos y los pies', words: [w('nambi', 'oreja', 'nambi', ['na', 'mbi']), w('po', 'mano', 'po'), w('py', 'pie', 'py')] },
        { gn: 'Che resa', es: 'Mis ojos: tesa con che', words: [w('Che akã', 'Mi cabeza', 'akã'), w('Che resa', 'Mis ojos', 'resa'), w('Che po', 'Mi mano', 'po')],
          say: [{ gn: 'Akã', es: 'Cabeza', who: 'mborevi', pic: 'akã' }, { gn: 'Che akã', es: 'Mi cabeza', pic: 'akã' }, { gn: 'Tesa', es: 'Ojos', who: 'mborevi', pic: 'resa' }, { gn: 'Che resa', es: 'Mis ojos', pic: 'resa' }, { gn: 'Po', es: 'Mano', who: 'mborevi', pic: 'po' }, { gn: 'Che po', es: 'Mi mano', pic: 'po' }],
          games: { L1: ['meet', 'read', 'pairs'], L2: ['meet', 'yesno', 'say'], BI: ['meet', 'catch', 'pairs'] } }
      ] },
      { n: 5, gn: "Che mbo'ehao", es: 'Mi escuela', nights: [
        { gn: "Mbo'ehao", es: 'La escuela', words: [w("mbo'ehao", 'escuela', "mbo'ehao", ['mbo', "'e", 'ha', 'o']), w("mbo'ehára", 'maestra, maestro', "mbo'ehára", ['mbo', "'e", 'há', 'ra']), w('irũ', 'amiga, amigo', 'irũ', ['i', 'rũ'])] },
        { gn: 'Aranduka ha haiha', es: 'El libro y el lápiz', words: [w('aranduka', 'libro', 'aranduka', ['a', 'ra', 'ndu', 'ka']), w('haiha', 'lápiz', 'haiha', ['hai', 'ha']), w('kuatia', 'hoja de papel', 'kuatia')] },
        { gn: 'Okẽ ha ovetã', es: 'La puerta y la ventana', words: [w('okẽ', 'puerta', 'okẽ', ['o', 'kẽ']), w('ovetã', 'ventana', 'ovetã', ['o', 've', 'tã']), w('Ñañembosarái!', '¡Juguemos!', 'pelota')] }
      ] },
      { n: 6, gn: 'Ikatúpa?', es: 'Pedir con cortesía y agradecer',
        mec: 'Priorización 2021, guaraní, puntos 16 y 18 (p. 28); guía de planificación, semanas D y 15 (pp. 51 y 54)',
        nights: [
        { gn: 'Chepytyvõmína', es: 'Pedir ayuda y favores', words: [w("mbo'ehára", 'maestra, maestro', "mbo'ehára", ['mbo', "'e", 'há', 'ra']), w('Chepytyvõ', 'Ayudame', 'pytyvõ', ['Che', 'py', 'ty', 'võ']), w("Eipe'amína ovetã", 'Abrí la ventana, por favor', 'ovetã'), w('Aguyje', 'Gracias', 'aguyje', ['A', 'guy', 'je'])],
          say: [{ gn: "Mbo'ehára, chepytyvõmína.", es: 'Maestra, ayudame, por favor.', pic: 'pytyvõ' }, { gn: 'Héẽ, roipytyvõta.', es: 'Sí, te ayudo.', who: "mbo'ehára" }, { gn: 'Aguyje!', es: '¡Gracias!', pic: 'aguyje' }] },
        { gn: 'Ikatúpa aike?', es: 'Pedir permiso', words: [w('Ikatúpa aike?', '¿Puedo pasar?', 'ikatu-ike'), w('Ikatúpa aguapy?', '¿Puedo sentarme?', 'ikatu-guapy'), w('Ikatúpa ahecha?', '¿Puedo ver?', 'ikatu-hecha'), w('Ikatúpa añembosarái?', '¿Puedo jugar?', 'ikatu-nembosarai')],
          say: [{ gn: 'Ikatúpa aike?', es: '¿Puedo pasar?', pic: 'ikatu-ike' }, { gn: 'Héẽ, eike. Eguapy.', es: 'Sí, pasá. Sentate.', who: "mbo'ehára" }, { gn: "Aguyje, mbo'ehára.", es: 'Gracias, maestra.', pic: 'aguyje' }] },
        { gn: 'Aguyjevete', es: 'Pedir prestado y dar las gracias', words: [w('irũ', 'amiga, amigo', 'irũ', ['i', 'rũ']), w('Ikatúpa aiporu nde haiha?', '¿Puedo usar tu lápiz?', 'ikatu-haiha'), w("Eme'ẽmína chéve kuatia", 'Dame una hoja, por favor', 'kuatia'), w('Aguyjevete', 'Muchas gracias', 'aguyje', ['A', 'guy', 'je', 've', 'te'])],
          say: [{ gn: 'Ikatúpa aiporu nde haiha?', es: '¿Puedo usar tu lápiz?', pic: 'ikatu-haiha' }, { gn: 'Héẽ, ejapyhy.', es: 'Sí, tomá.', who: 'irũ' }, { gn: 'Aguyjevete, che irũ!', es: '¡Muchas gracias, amiga!', pic: 'aguyje' }] }
      ] },
      { n: 7, gn: 'Papapy', es: 'Los números del 1 al 10', nights: [
        { gn: '1 – 5', es: 'Del uno al cinco', words: [w('peteĩ', 'uno', 'n1', ['pe', 'teĩ']), w('mokõi', 'dos', 'n2', ['mo', 'kõi']), w('mbohapy', 'tres', 'n3', ['mbo', 'ha', 'py']), w('irundy', 'cuatro', 'n4', ['i', 'ru', 'ndy']), w('po', 'cinco', 'n5')] },
        { gn: '6 – 10', es: 'Del seis al diez', words: [w('poteĩ', 'seis', 'n6', ['po', 'teĩ']), w('pokõi', 'siete', 'n7', ['po', 'kõi']), w('poapy', 'ocho', 'n8', ['po', 'a', 'py']), w('porundy', 'nueve', 'n9', ['po', 'ru', 'ndy']), w('pa', 'diez', 'n10')] },
        { gn: 'Mboy arýpa?', es: '¿Cuántos años?', words: [w('mbohapy', 'tres', 'n3', ['mbo', 'ha', 'py']), w('poteĩ', 'seis', 'n6', ['po', 'teĩ']), w('poapy', 'ocho', 'n8', ['po', 'a', 'py']), w('pa', 'diez', 'n10')],
          say: [{ gn: 'Mboy arýpa reguereko?', es: '¿Cuántos años tenés?', who: 'mborevi', pic: 'ary' }, { gn: 'Aguereko … ary.', es: 'Tengo … años. (decí tu edad)', pic: 'ary' }] }
      ] },
      { n: 8, gn: 'Ñande yvága', es: 'Nuestro cielo, de la mañana a la noche', nights: [
        { gn: 'Kuarahy ha jasy', es: 'El sol y la luna', words: [w('kuarahy', 'sol', 'kuarahy', ['kua', 'ra', 'hy']), w('jasy', 'luna', 'jasy', ['ja', 'sy']), w('mbyja', 'estrella', 'mbyja', ['mby', 'ja'])] },
        { gn: 'Pyhareve, ka\'aru, pyhare', es: 'La mañana, la tarde y la noche', words: [w('pyhareve', 'la mañana', "ko'ẽ", ['py', 'ha', 're', 've']), w("ka'aru", 'la tarde', "ka'aru", ['ka', "'a", 'ru']), w('pyhare', 'la noche', 'pyhare', ['py', 'ha', 're'])] },
        { gn: 'Mborevi Rape', es: 'El camino del tapir', story: 'rape', words: [w('Mborevi Rape', 'la Vía Láctea', 'mborevirape'), w('Eichu', 'las Cabrillas (Pléyades)', 'eichu', ['Ei', 'chu']), w('Ñandu Pysã', 'la Cruz del Sur', 'nandupysa')],
          games: { all: ['meet', 'story', 'order'] } }
      ] }
    ] },

    /* ---------- 2.º grado · Ñandu Pysã: animals, food, needs, the letters (k, ch, s, j, h, the tilde and the nasal
       mark), instructions and places (unit 5, whose cards show where things are as scenes), and songs, rhymes and
       tongue twisters (unit 6); for L2, reading and writing count from here ---------- */
    g2: { units: [
      { n: 1, gn: 'Mymbakuéra', es: 'Los animales', nights: [
        { gn: 'Mymba ógape', es: 'Animales en la casa', words: [w('jagua', 'perro', 'jagua', ['ja', 'gua']), w('mbarakaja', 'gato', 'mbarakaja', ['mba', 'ra', 'ka', 'ja']), w('ryguasu', 'gallina', 'ryguasu', ['ry', 'gua', 'su']), w('ype', 'pato', 'ype', ['y', 'pe'])] },
        { gn: "Mymba ka'aguýpe", es: 'Animales en el monte', words: [w("ka'i", 'mono', "ka'i", ['ka', "'i"]), w('tatu', 'tatú', 'tatu', ['ta', 'tu']), w('jaguarete', 'yaguareté', 'jaguarete', ['ja', 'gua', 're', 'te']), w('kururu', 'sapo', 'kururu', ['ku', 'ru', 'ru'])] },
        { gn: 'Mymba yvágape', es: 'Animales que están en el cielo', words: [w('ñandu guasu', 'ñandú', 'ñandu guasu'), w('guasu', 'venado', 'guasu', ['gua', 'su']), w('mborevi', 'tapir', 'mborevi', ['mbo', 're', 'vi'])] }
      ] },
      { n: 2, gn: "Tembi'u", es: 'La comida', nights: [
        { gn: "Chipa ha mandi'o", es: 'Chipa y mandioca', words: [w('chipa', 'chipa', 'chipa', ['chi', 'pa']), w("mandi'o", 'mandioca', "mandi'o", ['ma', 'ndi', "'o"]), w('avati', 'maíz', 'avati', ['a', 'va', 'ti'])] },
        { gn: 'Y ha kamby', es: 'Agua y leche', words: [w('y', 'agua', 'y'), w('kamby', 'leche', 'kamby', ['ka', 'mby']), w('mbujape', 'pan', 'mbujape', ['mbu', 'ja', 'pe'])] },
        { gn: 'Yva ha mbeju', es: 'Frutas y mbejú', words: [w('narã', 'naranja', 'narã', ['na', 'rã']), w('pakova', 'banana', 'pakova', ['pa', 'ko', 'va']), w('mbeju', 'mbejú', 'mbeju', ['mbe', 'ju'])] }
      ] },
      { n: 3, gn: 'Aikotevẽ', es: 'Pedir lo que necesito',
        mec: 'Priorización 2021, guaraní, punto 16 (p. 28); guía de planificación, semana 4 (p. 59)',
        nights: [
        { gn: "Hay'use, akaruse", es: 'Pedir agua y comida', words: [w("Hay'use", 'Quiero tomar agua', 'y', ['Ha', 'y', "'u", 'se']), w('Akaruse', 'Quiero comer', 'karu', ['A', 'ka', 'ru', 'se']), w("Eme'ẽmína chéve mbujape", 'Dame pan, por favor', 'mbujape')],
          say: [{ gn: "Mbo'ehára, akaruse.", es: 'Maestra, quiero comer.', pic: 'karu' }, { gn: 'Ejapyhy ko mbujape.', es: 'Tomá este pan.', who: "mbo'ehára" }, { gn: 'Aguyje!', es: '¡Gracias!', pic: 'aguyje' }] },
        { gn: 'Ikatúpa asẽ?', es: 'Ir al baño y pedir permiso', words: [w("Ikatúpa asẽ sapy'aite?", '¿Puedo salir un ratito? (al baño)', 'baño'), w("Ikatúpa hay'u?", '¿Puedo tomar agua?', 'ikatu-y'), w('Ikatúpa akaru?', '¿Puedo comer?', 'ikatu-karu')],
          say: [{ gn: "Ikatúpa asẽ sapy'aite?", es: '¿Puedo salir un ratito? (al baño)', pic: 'baño' }, { gn: 'Héẽ, ikatu.', es: 'Sí, podés.', who: "mbo'ehára" }, { gn: "Aguyje, mbo'ehára.", es: 'Gracias, maestra.', pic: 'aguyje' }] },
        { gn: 'Ejapyhy', es: 'Prestar algo', words: [w('mbogueha', 'borrador', 'mbogueha', ['mbo', 'gue', 'ha']), w('Ejapyhy', 'Tomá', 'ejapyhy', ['E', 'ja', 'py', 'hy']), w('Eiporu che haiha', 'Usá mi lápiz', 'haiha')],
          say: [{ gn: 'Aikotevẽ mbogueha.', es: 'Necesito un borrador.', pic: 'mbogueha' }, { gn: 'Ejapyhy che mbogueha.', es: 'Tomá mi borrador.', who: 'irũ' }, { gn: 'Aguyjevete, che irũ!', es: '¡Muchas gracias, amiga!', pic: 'aguyje' }] }
      ] },
      /* the consonants a reader of Spanish writes or says otherwise, in the planning guide's 2.º grado weeks: k, ch
         and s (week 16), j and h (week 19), then the tilde and the nasal mark (week 20). The letter game asks how
         a word begins («¿Cómo empieza?») on the first two nights and how it is written («¿Cómo se escribe?») on the
         third, with each night's keys and rule (its ask is for an engine from before 3.º grado's unit 3: see
         Letters.dc.html); the double letters (mb, nd, ng, nt, rr) and the g̃ are 3.º grado's («Pundiekõi ha g̃») */
      { n: 4, gn: 'Pundie', es: 'Consonantes, tilde y marca nasal',
        mec: 'guía de planificación 2021, semanas 16, 19 y 20 (pp. 62 y 63); Priorización 2021, guaraní, puntos 19 y 20 (p. 28)',
        nights: [
        { gn: 'K, ch ha s', es: 'Las letras k, ch y s', letters: 'start', keys: ['k', 'ch', 's'],
          rule: { a: 'La ch suena casi «shhh», no como en castellano; la s, «sss»; y la k, como la c de «casa»: ', gn: 'kururu', b: ', «sapo».' }, ask: '¿Con qué letra empieza?',
          words: [w('kuarahy', 'sol', 'kuarahy', ['kua', 'ra', 'hy']), w('kavaju', 'caballo', 'kavaju', ['ka', 'va', 'ju']), w('Chepytyvõ', 'Ayudame', 'pytyvõ', ['Che', 'py', 'ty', 'võ']), w('chipa', 'chipa', 'chipa', ['chi', 'pa']), w("sa'yju", 'amarillo', "c-sa'yju", ['sa', "'y", 'ju']), w("so'o", 'carne', "so'o", ['so', "'o"])],
          say: [{ gn: "Kóva ha'e che sy.", es: 'Esta es mi mamá.', pic: 'sy' }, { gn: "Kóva ha'e che ru.", es: 'Este es mi papá.', pic: 'ru' }],
          games: { all: ['meet', 'letters', 'say'] } },
        { gn: 'J ha h', es: 'Las letras j y h', letters: 'start', keys: ['j', 'h', 'y'],
          rule: { a: 'La h no es muda: suena como una j suave. La j, casi como la y de «yo». La y es vocal: ', gn: 'pyhare', b: ', «noche».' }, ask: '¿Con qué letra empieza?',
          words: [w('jaguarete', 'yaguareté', 'jaguarete', ['ja', 'gua', 're', 'te']), w('jasy', 'luna', 'jasy', ['ja', 'sy']), w('hovy', 'azul', 'c-hovy', ['ho', 'vy']), w('haiha', 'lápiz', 'haiha', ['hai', 'ha']), w('ype', 'pato', 'ype', ['y', 'pe']), w('y', 'agua', 'y')],
          say: [{ gn: "Hay'use.", es: 'Quiero tomar agua.', pic: 'y' }, { gn: 'Héẽ, ejapyhy.', es: 'Sí, tomá.', who: 'irũ' }, { gn: 'Aguyje!', es: '¡Gracias!', pic: 'aguyje' }],
          games: { all: ['meet', 'letters', 'say'] } },
        { gn: 'Á ha ã', es: 'La tilde y la marca nasal', letters: 'marks', keys: ['´', '~'],
          rule: { a: '´ va en la vocal donde carga la voz, si no es la última: ', gn: 'Ikatúpa', b: '.', two: { a: 'La vocal con ~ suena por la nariz y no lleva ´: ', gn: 'akã', b: '.' } }, ask: '¿Cuál está bien escrita?',
          more: [w('avati', 'maíz', 'avati', [], 'avatí'), w('kururu', 'sapo', 'kururu', [], 'kururú')],
          words: [w('óga', 'casa', 'óga', ['ó', 'ga'], 'oga'), w("mbo'ehára", 'maestra, maestro', "mbo'ehára", ['mbo', "'e", 'há', 'ra'], "mbo'ehara"), w('Jajotopáta', '¡Nos vemos!', 'jajotopáta', ['Ja', 'jo', 'to', 'pá', 'ta'], 'Jajotopata'), w('mokõi', 'dos', 'n2', ['mo', 'kõi'], 'mokoi'), w('morotĩ', 'blanco', 'c-morotĩ', ['mo', 'ro', 'tĩ'], 'moroti'), w('Iporã', 'Bien', 'iporã', ['I', 'po', 'rã'], 'Iporá')],
          say: [{ gn: "Mba'éichapa?", es: '¿Cómo estás?', who: 'mborevi' }, { gn: 'Iporã, ha nde?', es: 'Bien, ¿y vos?', pic: 'iporã' }],
          games: { all: ['meet', 'letters', 'say'] } }
      ] },
      { n: 5, gn: 'Moõpa?', es: 'Instrucciones y lugares',
        mec: 'programa de 2.º grado (pp. 56 y 57); Priorización 2021, guaraní, punto 3 (p. 26); guía de planificación, semanas 7 y 22 (pp. 59 y 63)',
        nights: [
        { gn: "Epu'ã, eguapy", es: 'Seguir instrucciones en la clase', orders: true, words: [
          scene('Eguapy', 'Sentate', 'mitã', 'on', 'apyka', ['E', 'gua', 'py']), scene("Eju ko'ápe", 'Vení acá', 'mitã', 'near', 'mborevi'),
          w("Eipe'a okẽ", 'Abrí la puerta', "eipe'a"), w('Emboty okẽ', 'Cerrá la puerta', 'okẽ')],
          say: [{ gn: "Epu'ã ha egueru nde kuatia.", es: 'Levantate y traé tu hoja.', who: "mbo'ehára" }, { gn: "Héẽ, mbo'ehára.", es: 'Sí, maestra.', pic: 'iporã' }, { gn: 'Aguyje. Eguapy.', es: 'Gracias. Sentate.', who: "mbo'ehára" }],
          games: { all: ['meet', 'place', 'say'] } },
        { gn: 'Ári ha guýpe', es: 'Sobre y debajo', words: [
          scene('Aranduka oĩ apyka ári', 'El libro está sobre la silla', 'aranduka', 'on', 'apyka'), scene('Mbarakaja oĩ apyka guýpe', 'El gato está debajo de la silla', 'mbarakaja', 'under', 'apyka'),
          scene('Narã oĩ ajaka ryepýpe', 'La naranja está dentro de la canasta', 'narã', 'in', 'ajaka'), scene('Jagua oĩ tupa ykére', 'El perro está al lado de la cama', 'jagua', 'beside', 'tupa')],
          say: [{ gn: 'Emoĩ ne aranduka apyka ári.', es: 'Poné tu libro sobre la silla.', who: "mbo'ehára" }, { gn: "Oĩma, mbo'ehára.", es: 'Ya está, maestra.', pic: 'aranduka@on@apyka' }, { gn: 'Iporã!', es: '¡Bien!', who: "mbo'ehára" }],
          games: { all: ['meet', 'place', 'say'] } },
        { gn: "Ko'ápe ha amo", es: 'Acá y allá', words: [
          scene("Jagua oĩ ko'ápe", 'El perro está acá', 'jagua', 'near', 'mborevi'), scene('Jagua oĩ amo', 'El perro está allá', 'jagua', 'far', 'mborevi'),
          w("Jaha mbo'ehaópe!", '¡Vamos a la escuela!', 'jaha')],
          say: [{ gn: 'Moõpa oĩ che haiha?', es: '¿Dónde está mi lápiz?', pic: 'haiha' }, { gn: 'Oĩ pépe, nde ykére.', es: 'Está ahí, a tu lado.', who: 'irũ' }, { gn: 'Aguyjevete, che irũ!', es: '¡Muchas gracias, amiga!', pic: 'aguyje' }],
          games: { all: ['meet', 'place', 'say'] } }
      ] },
      /* Songs, rhymes and tongue twisters (the MEC's «trabalenguas, rimas, poesías, canciones»): a short poem with two
         rhymes, a tongue twister in mb, a greeting song to the star in turns with Mborevi'i. Every Guarani string of
         this unit (the nights' titles, the lines and their syllables, the questions, the rhyme bank) was written and
         checked string by string by a drafting and checking process (two drafts, a merge, four checks, re-checks),
         recorded in docs/g2-unit6-check.json; that is not a Guarani speaker's approval, and what is still open for a
         Guarani teacher is in MEC.md. The words are cards the app already teaches, with their glosses as taught
         (panambi with its first syllables, pa·na·mbi), but for purahéi, new: pu·ra·héi, its stressed é keeping the i
         after it in its syllable (Galeano Olivera's vowel groups). Night 2's text has an alternate tongue twister
         (alt) with its own question (altAsks), should a line's clip be held. Night 3's question has four animals to
         choose among, of which the big star deals two not yet shown in the attempt: its rhyme question, made before
         the line questions, often shows ype, panambi or mbarakaja; ka'i, which is not in the poem, keeps two to deal. */
      { n: 6, gn: 'Purahéi ha kũjererã', es: 'Canciones, rimas y trabalenguas',
        mec: 'programa de 2.º grado (pp. 53, 56, 57, 63 y 64); Priorización 2021, guaraní, puntos 7, 8 y 12 (p. 27); guía de planificación, semanas C, D y 7 (pp. 57 a 59)',
        nights: [
        lyric({ gn: 'Ype ha panambi', es: 'El pato y la mariposa',
          words: [w('ype', 'pato', 'ype', ['y', 'pe']), w('mbujape', 'pan', 'mbujape', ['mbu', 'ja', 'pe']), w('panambi', 'mariposa', 'panambi', ['pa', 'na', 'mbi']), w('nambi', 'oreja', 'nambi', ['na', 'mbi'])],
          text: text('poem', [
            line('Oĩ peteĩ ype,', 'o·Ĩ pe·TEĨ y·PE', 'Hay un pato (hacé un pico con la mano)', 'mborevi'),
            line("Ho'u che mbujape!", "ho·'U che mbu·ja·PE", '¡Se come mi pan! (picoteá con la mano)', 'nde', { cloze: 2 }),
            line('Oĩ peteĩ panambi,', 'o·Ĩ pe·TEĨ pa·na·MBI', 'Hay una mariposa (mové las manos como alas)', 'mborevi'),
            line('Opoko che nambi!', 'o·po·KO che na·MBI', '¡Me toca la oreja! (tocate la oreja)', 'nde', { cloze: 2 })
          ], { rhymes: [['ype', 'mbujape'], ['panambi', 'nambi']] }),
          /* the rhyme game's third and fourth rounds: words met before, as their units teach them */
          rhymeBank: [[w('mbyja', 'estrella', 'mbyja', ['mby', 'ja']), w('mbarakaja', 'gato', 'mbarakaja', ['mba', 'ra', 'ka', 'ja'])],
            [w('haiha', 'lápiz', 'haiha', ['hai', 'ha']), w('mbogueha', 'borrador', 'mbogueha', ['mbo', 'gue', 'ha'])],
            [w("sa'yju", 'amarillo', "c-sa'yju", ['sa', "'y", 'ju']), w('mbeju', 'mbejú', 'mbeju', ['mbe', 'ju'])],
            [w('apyka', 'silla', 'apyka', ['a', 'py', 'ka']), w('aranduka', 'libro', 'aranduka', ['a', 'ra', 'ndu', 'ka'])]],
          games: { all: ['meet', 'rhyme', 'say'] } }),
        lyric({ gn: 'Kũjererã', es: 'Un trabalenguas',
          words: [w('mborevi', 'tapir', 'mborevi', ['mbo', 're', 'vi']), w('mbarakaja', 'gato', 'mbarakaja', ['mba', 'ra', 'ka', 'ja']), w('mbeju', 'mbejú', 'mbeju', ['mbe', 'ju'])],
          text: text('twister', [
            line("Mborevi ha mbarakaja ho'u mbeju.", "mbo·re·VI ha mba·ra·ka·JA ho·'U mbe·JU", 'El tapir y el gato comen mbejú.'),
            line("Mbarakaja ha mborevi ho'u mbeju.", "mba·ra·ka·JA ha mbo·re·VI ho·'U mbe·JU", 'El gato y el tapir comen mbejú.')
          ], { alt: [
            line('Mborevi ha mbarakaja ombojy mbeju.', 'mbo·re·VI ha mba·ra·ka·JA o·mbo·JY mbe·JU', 'El tapir y el gato cocinan mbejú.'),
            line('Mbarakaja ha mborevi ombojy mbeju.', 'mba·ra·ka·JA ha mbo·re·VI o·mbo·JY mbe·JU', 'El gato y el tapir cocinan mbejú.')
          ], asks: [{ line: 0, gn: "Mba'épa ho'u?", es: '¿Qué comen?', right: 'mbeju', foils: ["mandi'o", 'avati', 'pakova'] }],
          altAsks: [{ line: 0, gn: "Mba'épa ombojy?", es: '¿Qué cocinan?', right: 'mbeju', foils: ["mandi'o", 'avati', 'pakova'] }] }),
          games: { all: ['meet', 'build', 'twister'] } }),
        lyric({ gn: 'Mbyja purahéi', es: 'La canción de la estrella',
          words: [w('Maitei', '¡Hola! (un saludo)', 'maitei', ['Mai', 'tei']), w('mbyja', 'estrella', 'mbyja', ['mby', 'ja']), w('Tandepyhare porãite', '¡Que tengas buenas noches!', 'tandepyhare'), w('purahéi', 'canción', 'purahéi', ['pu', 'ra', 'héi'])],
          text: text('song', [
            line("Maitei, mbyja sa'yju!", "mai·TEI mby·JA sa·'y·JU", '¡Hola, estrella amarilla! (saludá con la mano)', 'mborevi'),
            line('Mbyja, mbyja, emimbi!', 'mby·JA mby·JA e·mi·MBI', '¡Estrella, estrella, brillá! (abrí y cerrá las manos)', 'nde'),
            line('Tandepyhare porãite, mbyja!', 'ta·nde·py·ha·RE po·rãi·TE mby·JA', '¡Que tengas buenas noches, estrella! (apoyá la cara en las manos)', 'mborevi'),
            line('Mbyja, mbyja, emimbi!', 'mby·JA mby·JA e·mi·MBI', '¡Estrella, estrella, brillá! (abrí y cerrá las manos)', 'nde')
          ], { asks: [{ line: 0, gn: 'Mávapepa omomaitei?', es: '¿A quién saluda?', right: 'mbyja', foils: ['ype', 'mbarakaja', 'panambi', "ka'i"] }] }),
          games: { L1: ['meet', 'pairs', 'song'], L2: ['meet', 'catch', 'song'], BI: ['meet', 'catch', 'song'] } })
      ] }
    ] },

    /* ---------- 3.º grado ----------
       Its units follow its planning guide: instructions for objects and appliances (week E), stories: who, where,
       when and what happened (weeks 6 and 11), the double letters and the g̃ («Digramas», «Digramas nasales»: weeks
       12 and 19), the day (weeks 4 and 13 to 16), legends, then poems, riddles and descriptions (weeks 7, 17 and
       22). */
    g3: { units: [
      /* «Nombre de electrodomésticos. Instrucciones de manipulaciones» (planning guide, week E, p. 64) and «Sigue
         instrucciones breves para realizar determinadas acciones como manipular objetos y electrodomésticos»
         (Priorización 2021, p. 26); the mother-tongue table adds «reglas de juegos, recetas de cocina, cómo usar
         electrodomésticos» (p. 24). Night 1: four things and what each is for, whose sentence teaches the ending -pe or
         -me, «con» and «en» (jetapa, jetapápe; havõ, havõme). Night 2: a lamp and a television turned on and off, first
         told by Mborevi'i in a house at night, then asked nicely (the -mína of 2.º grado's requests). Night 3: a mbejú
         in six steps, the hands washed first (foils: what the big star shows beside a step, when only one is done).
         What goes on the fire is never told to a child alone: it is said as «we», inclusive (ñambojy, «cocinemos»),
         and care tells the grown-ups' screen what to do with the child, not alone. docs/g3-unit1-check.json says who
         checked each string and with what */
      { n: 1, gn: "Mba'éichapa ojeporu?", es: 'Instrucciones: usar objetos y aparatos',
        mec: 'Priorización 2021, guaraní, puntos 3, 7, 17 y 20 (pp. 26 a 28); guía de planificación, semana E (p. 64)',
        care: 'La tijera y el fuego, siempre con una persona grande.', nights: [
        { gn: 'Typycha ha jetapa', es: 'Las cosas de la casa y para qué se usan',
          words: [
            tool('typycha', 'escoba', 'typycha', ['ty', 'py', 'cha'], 'Eitypei óga', 'Barré la casa', 'Eitypei óga typychápe', 'Barré la casa con la escoba'),
            tool('jetapa', 'tijera', 'jetapa', ['je', 'ta', 'pa'], 'Eikytĩ kuatia', 'Cortá el papel', 'Eikytĩ kuatia jetapápe', 'Cortá el papel con la tijera'),
            tool('havõ', 'jabón', 'havõ', ['ha', 'võ'], 'Ejepohéi', 'Lavate las manos', 'Ejepohéi havõme', 'Lavate las manos con jabón'),
            tool('japepo', 'olla', 'japepo', ['ja', 'pe', 'po'], "Ñambojy mandi'o", 'Cocinemos la mandioca', "Ñambojy mandi'o japepópe", 'Cocinemos la mandioca en la olla')],
          games: { all: ['meet', 'use', 'build'] } },
        { gn: 'Emyendy, embogue', es: 'Prender y apagar',
          words: [turn('Emyendy tesape', 'Prendé la luz', 'tesape', true), turn('Embogue tesape', 'Apagá la luz', 'tesape', false),
            turn("Emyendy ta'ãngambyry", 'Prendé el televisor', "ta'ãngambyry", true), turn("Embogue ta'ãngambyry", 'Apagá el televisor', "ta'ãngambyry", false)],
          say: [{ gn: 'Pytũma. Emyendymína tesape.', es: 'Ya está oscuro. Prendé la luz, por favor.', who: 'mborevi' }, { gn: "Oĩma, Mborevi'i.", es: "Ya está, Mborevi'i.", pic: 'tesape-on' },
            { gn: "Jaha jake. Emboguemína ta'ãngambyry.", es: 'Vamos a dormir. Apagá el televisor, por favor.', who: 'mborevi' },
            { gn: 'Néi. Tandepyhare porãite!', es: '¡Bueno! ¡Que tengas buenas noches!', pic: 'tandepyhare' }],
          games: { all: ['meet', 'house', 'say'] } },
        { gn: 'Jajapo mbeju', es: 'Un mbejú, paso a paso', steps: true, foils: ['typycha', 'jetapa'],
          ordered: 'Pusiste en orden todos los pasos. Para cocinar de verdad, llamá a una persona grande.',
          words: [w('Ejepohéi havõme', 'Lavate las manos con jabón', 'jepohei'), w('Emoĩ aramirõ, ñandy ha kesu', 'Poné almidón, grasa y queso', 'mbeju-1'),
            w('Upéi emoĩ juky ha kamby', 'Después poné sal y leche', 'mbeju-2'), w("Embojehe'a nde pópe", 'Mezclá con la mano', 'mbeju-3'),
            w('Ñambojy mbeju páilape', 'Cocinemos el mbejú en la sartén', 'mbeju-4'), w('Jakaru oñondive!', '¡Comamos juntos!', 'jakaru')],
          games: { all: ['meet', 'steps', 'sentence'] } }
      ] },
      /* «Comprende la información contenida en textos breves escuchados o leídos: … cuentos, descripciones, fábulas,
         leyendas…», «Anticipa posibles informaciones contenidas en un texto antes de escucharlo o leerlo, a partir de
         imágenes…», «Secuencia los hechos ocurridos en textos leídos», «Analiza un texto narrativo considerando
         personajes, acciones, lugar y tiempo», «Sostiene diálogos breves sobre temas cotidianos» and «Redacta …
         narraciones breves» (Priorización 2021, 3.º grado, items 7, 1, 6, 11, 13 and 17, pp. 26 to 28). Two tales told
         in Paraguay, each in seven short pages of our own words: the ñandú's race with the tortoise, whose friends hide
         along the way, and the monkey who reads the footprints at the jaguar's cave. Night 1: the race, a guess of who
         gets there first, and its pictures in order. Night 2: the monkey's tale, a guess, and who, where, when and
         what, asked about both. Night 3: the race as a dialogue, then a story the child makes. The tale lets the trick
         win and says nothing of it: care asks the grown-ups to. docs/g3-unit2-check.json says who checked each string
         and with what */
      { n: 2, gn: "Mombe'u", es: 'Cuentos y fábulas: quién, dónde, cuándo y qué pasó',
        mec: 'Priorización 2021, guaraní, puntos 1, 2, 6, 7, 9, 11, 13 y 17 (pp. 26 a 28); guía de planificación, semanas 6 y 11 (pp. 66 y 67)',
        care: 'En la carrera, la tortuga gana con una trampa: conversen si les parece justo.', nights: [
        { gn: 'Ñandu guasu ha karumbe', es: 'El ñandú y la tortuga',
          words: [w('ñandu guasu', 'ñandú', 'ñandu guasu', ['ña', 'ndu', 'gua', 'su']), w('karumbe', 'tortuga', 'karumbe', ['ka', 'ru', 'mbe']), w('ñu', 'campo', 'ñu', ['ñu']),
            w('oñani', 'corre', 'oñani', ['o', 'ña', 'ni']), w('og̃uahẽ', 'llega', 'og̃uahẽ', ['o', 'g̃ua', 'hẽ'])],
          tale: { id: 'karrera', credit: 'Un cuento popular del Paraguay, que recogió Domingo Aguilera Jiménez. Acá, con palabras nuestras.',
            pages: [
              page('Peteĩ pyhareve ndaje ñandu guasu ha karumbe ojotopa ñúme.', 'Dicen que una mañana el ñandú y la tortuga se encontraron en el campo.', 'race:1'),
              page("«Che añani pya'e! Nde reguata mbegue», he'i ñandu guasu.", '«¡Yo corro rápido! Vos caminás despacio», dice el ñandú.', 'race:2'),
              page("«Jaha ñañani!», he'i karumbe.", '«¡Vamos a correr!», dice la tortuga.', 'race:3'),
              page('Karumbe ohenói iñirũnguérape. Heta karumbe okañy tape ykére.', 'La tortuga llama a sus amigas. Muchas tortugas se esconden al lado del camino.', 'race:4'),
              page('Ñandu guasu oñani ha oporandu: «Moõpa reime, karumbe?»', 'El ñandú corre y pregunta: «¿Dónde estás, tortuga?»', 'race:5'),
              page("«Ko'ápe aime!», he'i peteĩ karumbe henondépe.", '«¡Acá estoy!», dice una tortuga delante de él.', 'race:6'),
              page('Karumbe raẽ og̃uahẽ!', '¡La tortuga llegó primero!', 'race:7')],
            alike: [[1, 3], [2, 3], [5, 6]],
            guess: guess(3, 'Máva raẽpa og̃uahẽta?', '¿Quién va a llegar primero?', { gn: 'Jahecháta!', es: '¡Ya vamos a ver!' },
              [pick('ñandu guasu', 'el ñandú', 'ñandu guasu'), pick('karumbe', 'la tortuga', 'karumbe', true)]),
            asks: [
              ask('who', 7, 'Máva raẽpa og̃uahẽ?', '¿Quién llegó primero?',
                { gn: 'Karumbe raẽ og̃uahẽ.', es: 'La tortuga llegó primero.' },
                pick('karumbe', 'la tortuga', 'karumbe'), [pick('ñandu guasu', 'el ñandú', 'ñandu guasu'), pick("ka'i", 'el mono', "ka'i")]),
              ask('where', 1, 'Moõpa ojotopa hikuái?', '¿Dónde se encontraron?',
                { gn: 'Ojotopa hikuái ñúme.', es: 'Se encontraron en el campo.' },
                pick('ñúme', 'en el campo', 'ñu'), [pick('ysyrýpe', 'en el arroyo', 'ysyry'), pick("ka'aguýpe", 'en el monte', "ka'aguy")]),
              ask('when', 1, "Araka'épa ojotopa hikuái?", '¿Cuándo se encontraron?',
                { gn: 'Ojotopa hikuái pyhareve.', es: 'Se encontraron a la mañana.' },
                pick('pyhareve', 'a la mañana', 'ára-pyhareve'), [pick("ka'aru", 'a la tarde', "ára-ka'aru"), pick('pyhare', 'a la noche', 'ára-pyhare')]),
              ask('what', 4, "Mba'épa ojapo karumbe?", '¿Qué hace la tortuga?',
                { gn: 'Ohenói iñirũnguérape.', es: 'Llama a sus amigas.' },
                pick('Ohenói iñirũnguérape.', 'Llama a sus amigas.', 'karumbe-ohenói'), [pick('Oke.', 'Duerme.', 'karumbe-oke'), pick('Oho ysyrýpe.', 'Va al arroyo.', 'karumbe-ysyry')])] },
          games: { all: ['meet', 'tale', 'order'] } },
        { gn: "Ka'i ha jaguarete", es: 'El mono y el yaguareté',
          words: [w('pypore', 'huella', 'pypore', ['py', 'po', 're']), w('itakua', 'cueva', 'itakua', ['i', 'ta', 'kua']), w('Mávapa?', '¿Quién?', 'máva', ['Má', 'va', 'pa']),
            w('Moõpa?', '¿Dónde?', 'moõ', ['Mo', 'õ', 'pa']), w("Araka'épa?", '¿Cuándo?', "araka'e", ['A', 'ra', 'ka', "'é", 'pa']), w("Mba'épa?", '¿Qué?', "mba'e", ['Mba', "'é", 'pa'])],
          tale: { id: 'itakua', credit: 'Un cuento popular del Paraguay, de los que recogieron Feliciano Acosta y Domingo Aguilera en «Ka\'i rembihasakue». Acá, con palabras nuestras.',
            pages: [
              page("Jaguarete ndaje oĩ itakuápe. «Cherasy», he'i.", 'Dicen que el yaguareté está en la cueva. «Estoy enfermo», dice.', 'cave:1'),
              page('Mymbakuéra oho ohecha chupe.', 'Los animales van a verlo.', 'cave:2'),
              page("Peteĩ ka'aru oho avei ka'i.", 'Una tarde, también va el mono.', 'cave:3'),
              page("Ka'i ohecha pypore itakua renondépe.", 'El mono ve huellas delante de la cueva.', 'cave:4'),
              page('Opaite pypore oike itakuápe. Ndaipóri osẽva!', 'Todas las huellas entran en la cueva. ¡Ninguna sale!', 'cave:5'),
              page("«Eike, ka'i!», he'i jaguarete.", '«¡Entrá, mono!», dice el yaguareté.', 'cave:6'),
              page("«Nahániri!», he'i ka'i, ha oñani oho hógape.", '«¡No!», dice el mono, y se va corriendo a su casa.', 'cave:7')],
            alike: [[3, 4, 6]],
            guess: guess(6, "Oikétapa ka'i?", '¿Va a entrar el mono?', { gn: 'Jahecháta!', es: '¡Ya vamos a ver!' },
              [pick('Oikéta.', 'Va a entrar.', 'itakua'), pick('Ohóta hógape.', 'Se va a ir a su casa.', 'óga', true)]),
            asks: [
              ask('who', 1, 'Mávapa oĩ itakuápe?', '¿Quién está en la cueva?',
                { gn: 'Jaguarete oĩ itakuápe.', es: 'El yaguareté está en la cueva.' },
                pick('jaguarete', 'el yaguareté', 'jaguarete'), [pick("ka'i", 'el mono', "ka'i"), pick('karumbe', 'la tortuga', 'karumbe')]),
              ask('where', 5, 'Moõpa oike umi pypore?', '¿Dónde entran esas huellas?',
                { gn: 'Oike itakuápe.', es: 'Entran en la cueva.' },
                pick('itakuápe', 'en la cueva', 'itakua'), [pick('ógape', 'en la casa', 'óga'), pick("ka'aguýpe", 'en el monte', "ka'aguy")]),
              ask('when', 3, "Araka'épa oho ka'i?", '¿Cuándo va el mono?',
                { gn: "Ka'i oho ka'aru.", es: 'El mono va a la tarde.' },
                pick("ka'aru", 'a la tarde', "ára-ka'aru"), [pick('pyhareve', 'a la mañana', 'ára-pyhareve'), pick('pyhare', 'a la noche', 'ára-pyhare')]),
              ask('what', 4, "Mba'épa ohecha ka'i?", '¿Qué ve el mono?',
                { gn: "Ka'i ohecha pypore.", es: 'El mono ve huellas.' },
                pick('pypore', 'huellas', 'pypore'), [pick('aranduka', 'un libro', 'aranduka'), pick('vakapipopo', 'una pelota', 'pelota')])] },
          games: { all: ['meet', 'tale', 'wh'] } },
        { gn: "Che amombe'u", es: 'Lo cuento yo',
          words: [w('ysyry', 'arroyo', 'ysyry', ['y', 'sy', 'ry']), w("ka'aguy", 'monte', "ka'aguy", ['ka', "'a", 'guy']), w('yvoty', 'flor', 'yvoty', ['y', 'vo', 'ty']),
            w('ojuhu', 'encuentra', 'ojuhu', ['o', 'ju', 'hu'])],
          say: [{ gn: 'Karumbe, moõpa reime?', es: 'Tortuga, ¿dónde estás?', who: 'mborevi' },
            { gn: "Ko'ápe aime!", es: '¡Acá estoy!', pic: 'karumbe' },
            { gn: "Ha ko'ág̃a, moõpa reime?", es: '¿Y ahora dónde estás?', who: 'mborevi' },
            { gn: "Ko'ápe, ne renondépe!", es: '¡Acá, delante de vos!', pic: 'karumbe' },
            { gn: "Chekane'õma!", es: '¡Ya estoy cansado!', who: 'mborevi' },
            { gn: 'Che raẽ ag̃uahẽ!', es: '¡Yo llegué primero!', pic: 'og̃uahẽ' }],
          make: {
            ask: { when: { gn: "Araka'épa?", es: '¿Cuándo?' }, who: { gn: 'Mávapa?', es: '¿Quién?' },
              where: { gn: 'Moõpa oho?', es: '¿Adónde va?' }, what: { gn: "Mba'épa ojuhu?", es: '¿Qué encuentra?' } },
            when: [{ id: 'pyhareve', gn: 'pyhareve', es: 'a la mañana', pic: 'ára-pyhareve', line: { gn: 'Peteĩ pyhareve ndaje…', es: 'Una mañana, dicen que…' } },
              { id: 'kaaru', gn: "ka'aru", es: 'a la tarde', pic: "ára-ka'aru", line: { gn: "Peteĩ ka'aru ndaje…", es: 'Una tarde, dicen que…' } },
              { id: 'pyhare', gn: 'pyhare', es: 'a la noche', pic: 'ára-pyhare', line: { gn: 'Peteĩ pyhare ndaje…', es: 'Una noche, dicen que…' } }],
            who: [{ id: 'mborevii', gn: "Mborevi'i", es: "Mborevi'i", pic: 'mborevi' },
              { id: 'karumbe', gn: 'karumbe', es: 'la tortuga', pic: 'karumbe' },
              { id: 'kai', gn: "ka'i", es: 'el mono', pic: "ka'i" },
              { id: 'nandu', gn: 'ñandu guasu', es: 'el ñandú', pic: 'ñandu guasu' }],
            where: [{ id: 'ysyry', gn: 'ysyrýpe', es: 'al arroyo', pic: 'ysyry' }, { id: 'kaaguy', gn: "ka'aguýpe", es: 'al monte', pic: "ka'aguy" }, { id: 'nu', gn: 'ñúme', es: 'al campo', pic: 'ñu' }],
            what: [{ id: 'mbyja', gn: 'mbyja', es: 'una estrella', pic: 'mbyja', line: { gn: 'Upépe ojuhu peteĩ mbyja.', es: 'Ahí encuentra una estrella.' } },
              { id: 'yvoty', gn: 'yvoty', es: 'una flor', pic: 'yvoty', line: { gn: 'Upépe ojuhu peteĩ yvoty.', es: 'Ahí encuentra una flor.' } },
              { id: 'pelota', gn: 'vakapipopo', es: 'una pelota', pic: 'pelota', line: { gn: 'Upépe ojuhu peteĩ vakapipopo.', es: 'Ahí encuentra una pelota.' } },
              { id: 'aranduka', gn: 'aranduka', es: 'un libro', pic: 'aranduka', line: { gn: 'Upépe ojuhu peteĩ aranduka.', es: 'Ahí encuentra un libro.' } }],
            go: {
              'mborevii.ysyry': { gn: "Mborevi'i oho ysyrýpe.", es: "Mborevi'i va al arroyo." }, 'mborevii.kaaguy': { gn: "Mborevi'i oho ka'aguýpe.", es: "Mborevi'i va al monte." },
              'mborevii.nu': { gn: "Mborevi'i oho ñúme.", es: "Mborevi'i va al campo." },
              'karumbe.ysyry': { gn: 'karumbe oho ysyrýpe.', es: 'la tortuga va al arroyo.' }, 'karumbe.kaaguy': { gn: "karumbe oho ka'aguýpe.", es: 'la tortuga va al monte.' },
              'karumbe.nu': { gn: 'karumbe oho ñúme.', es: 'la tortuga va al campo.' },
              'kai.ysyry': { gn: "ka'i oho ysyrýpe.", es: 'el mono va al arroyo.' }, 'kai.kaaguy': { gn: "ka'i oho ka'aguýpe.", es: 'el mono va al monte.' },
              'kai.nu': { gn: "ka'i oho ñúme.", es: 'el mono va al campo.' },
              'nandu.ysyry': { gn: 'ñandu guasu oho ysyrýpe.', es: 'el ñandú va al arroyo.' }, 'nandu.kaaguy': { gn: "ñandu guasu oho ka'aguýpe.", es: 'el ñandú va al monte.' },
              'nandu.nu': { gn: 'ñandu guasu oho ñúme.', es: 'el ñandú va al campo.' } },
            end: { gn: "Ovy'aiterei ha ogueraha hógape.", es: 'Se alegra mucho y lleva a su casa lo que encontró.' },
            fin: { gn: "Ha upépe opa ko mombe'u.", es: 'Y ahí termina este cuento.' }, tell: { gn: "Ko'ág̃a nde emombe'u!", es: '¡Ahora contalo vos!' } },
          games: { all: ['meet', 'say', 'make'] } }
      ] },
      /* «Digramas» and «Digramas nasales» (the planning guide's weeks 12 and 19: pictures whose names have them, saying
         them well, hunting for words that have them in newspapers and magazines, and short texts; the letters mb, nd,
         ng, nt and rr are written with two signs, and ch, which 2.º grado has taught, is the sixth) and the g̃, which
         is one letter. A letter of two is never parted: a·ngu·ja, ka·mby. Nights 1 and 3: the fireflies (jars: the
         letters of the jars, and the words met before that come back, more). Night 2: the missing letter (letters:
         'double'; its keys ng, nt and nd, never a g, which would make the Spanish «aguja» of a__uja). Few Guarani nouns
         begin with these letters, but for mb: most have them inside, where the ear finds them best. nt is nearly always
         the ending -nte, «nomás»; rr is only in words from Spanish. The mouse who takes the moon for cheese says the
         old riddle of the moon, «ñu hovy mbytépe kesu pehẽngue». docs/g3-unit3-check.json says who checked each string
         and with what */
      { n: 3, gn: 'Pundiekõi ha g̃', es: 'Las letras mb, nd, ng, nt, rr y g̃',
        mec: 'guía de planificación 2021, semanas 12 y 19 (pp. 67 y 69); Priorización 2021, guaraní, puntos 19 y 20 (p. 28)',
        care: 'En casa: busquen palabras en guaraní con mb, nd, ng, nt, rr o g̃ en diarios, revistas y carteles.', nights: [
        { gn: 'Mb ha nd', es: 'Las letras mb y nd',
          words: [w('kumanda', 'poroto', 'kumanda', ['ku', 'ma', 'nda']), w('andai', 'andaí (calabaza)', 'andai'),
            w('manduvi', 'maní', 'manduvi', ['ma', 'ndu', 'vi']), w('mbokaja', 'cocotero', 'mbokaja', ['mbo', 'ka', 'ja']),
            w('mbói', 'víbora', 'mbói')],
          jars: { keys: ['mb', 'nd'],
            more: [w('kamby', 'leche', 'kamby'), w('karumbe', 'tortuga', 'karumbe'), w("mandi'o", 'mandioca', "mandi'o")] },
          say: [{ gn: "Mba'épa oĩ kokuépe?", es: '¿Qué hay en la chacra?', who: 'mborevi' }, { gn: "Oĩ kumanda, andai ha mandi'o.", es: 'Hay poroto, andaí y mandioca.', pic: 'kumanda' },
            { gn: 'Ha mbokaja guýpe?', es: '¿Y debajo del cocotero?', who: 'mborevi' }, { gn: 'Cháke mbói! Ani repoko hese!', es: '¡Cuidado, una víbora! ¡No la toques!', pic: 'mbói' },
            { gn: "Jaha mombyry ko'águi!", es: '¡Vámonos lejos de acá!', who: 'mborevi' }],
          games: { all: ['meet', 'jars', 'say'] } },
        { gn: 'Ng ha nt', es: 'Las letras ng y nt',
          words: [w('anguja', 'ratón', 'anguja', ['a', 'ngu', 'ja']), w("angu'a", 'mortero', "angu'a", ['a', 'ngu', "'a"]),
            w('kangue', 'hueso', 'kangue', ['ka', 'ngue']), w('pehẽngue', 'pedazo', 'pehẽngue', ['pe', 'hẽ', 'ngue']),
            w('peteĩnte', 'uno nomás', 'peteĩnte', ['pe', 'teĩ', 'nte']), w('iporãnte', 'bien nomás', 'iporã', ['i', 'po', 'rã', 'nte'])],
          letters: 'double', keys: ['ng', 'nt', 'nd'], more: [w("mandi'o", 'mandioca', "mandi'o"), w('kumanda', 'poroto', 'kumanda')],
          rule: { a: 'La ng y la nt son una sola letra cada una: sus dos partes no se separan. Y -nte quiere decir «nomás»: ', gn: 'mokõinte', b: ', «dos nomás».' },
          ask: '¿Qué letra falta?',
          say: [{ gn: "Anguja ojupi angu'a ári.", es: 'El ratón se sube al mortero.', who: 'mborevi' }, { gn: 'Ñu hovy mbytépe, kesu pehẽngue!', es: '¡En medio de un campo azul, un pedazo de queso!', pic: 'jasy' },
            { gn: 'Nahániri, anguja! Amóva jasy!', es: '¡No, ratón! ¡Aquella es la luna!', who: 'mborevi' }, { gn: "Eme'ẽmína chéve peteĩnte pehẽngue!", es: '¡Dame un pedazo nomás, por favor!', pic: 'anguja' },
            { gn: 'Néi, ejapyhy ko kesu pehẽngue.', es: 'Bueno, tomá este pedazo de queso.', who: 'mborevi' }, { gn: 'Aguyjevete!', es: '¡Muchas gracias!', pic: 'aguyje' }],
          games: { all: ['meet', 'letters', 'say'] } },
        { gn: 'Rr ha g̃', es: 'Las letras rr y g̃',
          words: [w('karréta', 'carreta', 'karréta', ['ka', 'rré', 'ta']), w('arro', 'arroz', 'arro', ['a', 'rro']), w('karréra vosa', 'carrera de bolsas', 'karréra vosa'),
            w('karameg̃ua', 'baúl', 'karameg̃ua', ['ka', 'ra', 'me', 'g̃ua']), w("ko'ág̃a", 'ahora', "ko'ág̃a", ['ko', "'á", 'g̃a'])],
          jars: { keys: ['mb', 'rr', 'g̃'], more: [w('og̃uahẽ', 'llega', 'og̃uahẽ'), w('panambi', 'mariposa', 'panambi'), w('mbeju', 'mbejú', 'mbeju')] },
          say: [{ gn: 'Ag̃uahẽma! Aju karrétape.', es: '¡Ya llegué! Vine en carreta.', who: 'mborevi' }, { gn: "Tereg̃uahẽ porãite, Mborevi'i!", es: "¡Bienvenido, Mborevi'i!", pic: 'tereguahẽ' },
            { gn: 'Aru ndéve arro ha peteĩ karameg̃ua.', es: 'Te traigo arroz y un baúl.', who: 'mborevi' }, { gn: 'Chéve g̃uarãpa?', es: '¿Para mí?', pic: 'karameg̃ua' },
            { gn: "Mba'épa oĩ ipype?", es: '¿Qué hay adentro?', pic: 'karameg̃ua' },
            { gn: "Henyhẽ mbyjágui! Eipe'a ko'ág̃a!", es: '¡Está lleno de estrellas! ¡Abrilo ahora!', who: 'mborevi' }, { gn: "Aguyjevete, Mborevi'i!", es: "¡Muchas gracias, Mborevi'i!", pic: 'aguyje' }],
          games: { all: ['meet', 'jars', 'say'] } }
      ] },
      /* «Reproduce las actividades que realiza durante el día: a la mañana, a la tarde y a la noche», «Sostiene
         diálogos breves sobre temas cotidianos», «Expresa sus ideas, acuerdos/desacuerdos, gustos/disgustos sobre
         situaciones habituales» and «Comunica sus deseos y necesidades en situaciones sociales cotidianas»
         (Priorización 2021, 3.º grado, items 14, 13, 15 and 16, pp. 27 and 28; the planning guide's weeks 4 and 13 to
         16). A child tells its own day, in the first person. Night 1: the morning, its steps in their order. Night 2:
         the afternoon and the night, then the whole day (day: what is done in each part of it, in the order of a day;
         school is in both of the shifts it has in Paraguay, and a play asks one of them), and four sentences to build
         (sentences: those that are no card). Night 3: wanting, needing, not wanting, not being able to and having to;
         a talk that says no once, politely, with its reason. docs/g3-unit4-check.json says who checked each string
         and with what */
      { n: 4, gn: 'Ára ha ára', es: 'Cada día: lo que hago y lo que quiero',
        mec: 'Priorización 2021, guaraní, puntos 13 a 16 (pp. 27 y 28); guía de planificación, semanas 4 y 13 a 16 (pp. 65 y 68)',
        care: 'También se dice ahuga (añembosarái), taréa (tembiaporã) y asena (akaru pyhare): usen las dos formas.', nights: [
        { gn: 'Pyhareve', es: 'La mañana', steps: true, foils: ['Ake', 'Akaru pyhare'], ordered: 'Pusiste en orden los pasos de la mañana.',
          words: [w('Apáy', 'Me despierto', 'apáy', ['A', 'páy']), w("Apu'ã", 'Me levanto', "apu'ã", ['A', 'pu', "'ã"]),
            w('Ajovahéi', 'Me lavo la cara', 'ajovahéi', ['A', 'jo', 'va', 'héi']), w('Arambosa', 'Desayuno', 'arambosa', ['A', 'ra', 'mbo', 'sa']),
            w("Aha mbo'ehaópe", 'Voy a la escuela', "aha-mbo'ehaópe")],
          say: [{ gn: "Mba'éichapa neko'ẽ?", es: '¡Buen día! ¿Cómo amaneciste?', who: 'mborevi' }, { gn: "Cheko'ẽ porã, ha nde?", es: 'Amanecí bien, ¿y vos?', pic: "neko'ẽ" },
            { gn: "Cheko'ẽ porã avei. Mba'épa rejapo pyhareve?", es: 'Yo también amanecí bien. ¿Qué hacés a la mañana?', who: 'mborevi' },
            { gn: "Arambosa ha aha mbo'ehaópe.", es: 'Desayuno y voy a la escuela.', pic: 'arambosa' },
            { gn: "Jaha mbo'ehaópe!", es: '¡Vamos a la escuela!', who: 'mborevi' }, { gn: 'Néi, jaha!', es: '¡Bueno, vamos!', pic: 'jaha' }],
          games: { all: ['meet', 'steps', 'say'] } },
        { gn: "Ka'aru ha pyhare", es: 'La tarde y la noche',
          words: [w('Añembosarái', 'Juego', 'añembosarái', ['A', 'ñe', 'mbo', 'sa', 'rái']), w('Ajapo che rembiaporã', 'Hago mi tarea', 'ajapo-tembiaporã'),
            w('Aipytyvõ che sýpe', 'Ayudo a mi mamá', 'aipytyvõ-sýpe'), w('Ajahu', 'Me baño', 'ajahu', ['A', 'ja', 'hu']),
            w('Akaru pyhare', 'Ceno', 'akaru-pyhare'), w('Ake', 'Duermo', 'ake', ['A', 'ke'])],
          day: [
            { gn: "Pyhareve apu'ã.", es: 'A la mañana me levanto.', pic: "apu'ã", when: 'pyhareve' },
            { gn: 'Pyhareve ajovahéi.', es: 'A la mañana me lavo la cara.', pic: 'ajovahéi', when: 'pyhareve' },
            { gn: 'Pyhareve arambosa.', es: 'A la mañana desayuno.', pic: 'arambosa', when: 'pyhareve' },
            { gn: "Pyhareve aha mbo'ehaópe.", es: 'A la mañana voy a la escuela.', pic: "aha-mbo'ehaópe", when: 'pyhareve' },
            { gn: "Ka'aru aha mbo'ehaópe.", es: 'A la tarde voy a la escuela.', pic: "aha-mbo'ehaópe", when: "ka'aru" },
            { gn: "Ka'aru ajapo che rembiaporã.", es: 'A la tarde hago mi tarea.', pic: 'ajapo-tembiaporã', when: "ka'aru" },
            { gn: "Ka'aru añembosarái.", es: 'A la tarde juego.', pic: 'añembosarái', when: "ka'aru" },
            { gn: "Ka'aru aipytyvõ che sýpe.", es: 'A la tarde ayudo a mi mamá.', pic: 'aipytyvõ-sýpe', when: "ka'aru" },
            { gn: 'Pyhare ajahu.', es: 'A la noche me baño.', pic: 'ajahu', when: 'pyhare' },
            { gn: 'Akaru pyhare.', es: 'Ceno a la noche.', pic: 'akaru-pyhare', when: 'pyhare' },
            { gn: 'Pyhare ajohéi che rãi.', es: 'A la noche me lavo los dientes.', pic: 'ajohéi-tãi', when: 'pyhare' },
            { gn: 'Pyhare ake.', es: 'A la noche duermo.', pic: 'ake', when: 'pyhare' }],
          sentences: [w("Ka'aru añembosarái che irũ ndive.", 'A la tarde juego con mi amiga.', 'añembosarái'), w('Pyhare ake che rupápe.', 'A la noche duermo en mi cama.', 'ake')],
          games: { all: ['meet', 'day', 'sentence'] } },
        { gn: 'Aipota, aikotevẽ', es: 'Quiero y necesito',
          words: [w("Chevare'a", 'Tengo hambre', "chevare'a", ['Che', 'va', 're', "'a"]), w('Aipota pe vakapipopo', 'Quiero esa pelota', 'aipota-vakapipopo'),
            w('Ndaipotái', 'No quiero', 'ndaipotái', ['Ndai', 'po', 'tái']), w('Aikotevẽ haiha ha kuatia', 'Necesito un lápiz y una hoja', 'kuatia-haiha'),
            w('Ndaikatúi aha', 'No puedo ir', 'ndaikatúi-aha'), w("Ajapova'erã che rembiaporã", 'Tengo que hacer mi tarea', "ajapova'erã")],
          sentences: [w("Ndaikatúi aha mbo'ehaópe.", 'No puedo ir a la escuela.', 'ndaikatúi-aha'), w("Ha'use chipa ha kamby.", 'Quiero comer chipa y tomar leche.', "chevare'a")],
          say: [{ gn: "Mba'épa reipota?", es: '¿Qué querés?', who: 'mborevi' }, { gn: "Chevare'a. Ha'use chipa.", es: 'Tengo hambre. Quiero comer chipa.', pic: "chevare'a" },
            { gn: 'Ejapyhy. Ñañembosarái!', es: 'Tomá. ¡Juguemos!', who: 'mborevi' },
            { gn: 'Aguyje! Ndaikatúi.', es: '¡Gracias! No puedo.', pic: "ajapova'erã" }, { gn: "Ajapova'erã che rembiaporã.", es: 'Tengo que hacer mi tarea.', pic: "ajapova'erã" },
            { gn: 'Roipytyvõta. Ha upéi ñañembosarái!', es: 'Te voy a ayudar. ¡Y después jugamos!', who: 'mborevi' }, { gn: 'Néi, aguyje!', es: '¡Bueno, gracias!', pic: 'aguyje' }],
          games: { all: ['meet', 'sentence', 'say'] } }
      ] },
      /* Legends: «Comprende la información contenida en textos breves escuchados o leídos: … cuentos, descripciones,
         fábulas, leyendas, …» (Priorización 2021, 3.º grado, item 7, p. 27); and, of a story's characters, why they do
         what they do («Establece relaciones de causa y efecto.», the grade's program, p. 54) and how they feel
         («personajes y su actitud emocional», p. 52; «Identificación de actitud de los personajes en el texto», the
         planning guide's week 9). Night 1: how somebody is, said of another (unit 4 says it of oneself: chevare'a), and
         why (whys: what an animal does, and its reason among three; tpCourse.whysPlan), then how the yerba mate came to
         be. Night 2: how the stars got their name, then the map of both legends, which asks why and how somebody feels
         (names: so the game has another name that night). Night 3: the parts of the great rhea's body, found in the
         rhea of the sky (stars: tpCourse.starsPlan), and a talk about it. A legend ends with who told it, and under its
         last page, or on the rhea's end card, stands who wrote it down (credit). docs/g3-unit5-check.json says who
         checked each string and with what */
      { n: 5, gn: "Mombe'upy", es: 'Leyendas, también las del cielo guaraní',
        mec: 'programa de 3.º grado (pp. 52, 54 y 56); Priorización 2021, guaraní, puntos 7, 9 y 11 (p. 27); guía de planificación, semana 9 (p. 66)',
        care: 'Si alguien golpea las manos, abre siempre una persona grande. Y conversen: ¿cuál leyenda les gustó más, y por qué?', nights: [
        { gn: 'Jopói', es: 'El regalo',
          words: [w('tujami', 'viejito', 'tujami', ['tu', 'ja', 'mi']), w("ikane'õ", 'está cansado', "ikane'õ", ['i', 'ka', 'ne', "'õ"]),
            w("ivare'a", 'tiene hambre', "ivare'a", ['i', 'va', 're', "'a"]), w('okyhyje', 'tiene miedo', 'okyhyje', ['o', 'ky', 'hy', 'je']),
            w('oñembyasy', 'está triste', 'oñembyasy', ['o', 'ñe', 'mbya', 'sy']), w("Mba'érepa?", '¿Por qué?', "mba'érepa", ['Mba', "'é", 're', 'pa'])],
          whys: [
            { who: 'anguja', by: 'el ratón', gn: "Anguja okañy. Mba'érepa?", es: 'El ratón se esconde. ¿Por qué?', deed: 'okañy', word: 'okyhyje', said: { gn: 'Okyhyjégui.', es: 'Porque tiene miedo.' }, scene: 'hide' },
            { who: "ka'i-walk", by: 'el mono', gn: "Ka'i ndoikéi itakuápe. Mba'érepa?", es: 'El mono no entra en la cueva. ¿Por qué?', deed: 'ndoikéi', word: 'okyhyje', said: { gn: 'Okyhyjégui.', es: 'Porque tiene miedo.' }, scene: 'stay' },
            { who: 'ñandu guasu', by: 'el ñandú', gn: "Ñandu guasu oñani. Mba'érepa?", es: 'El ñandú corre. ¿Por qué?', deed: 'oñani', word: 'okyhyje', said: { gn: 'Okyhyjégui.', es: 'Porque tiene miedo.' }, scene: 'flee' },
            { who: 'anguja', by: 'el ratón', gn: "Anguja ho'u avati. Mba'érepa?", es: 'El ratón come maíz. ¿Por qué?', deed: "ho'u", word: "ivare'a", said: { gn: "Vare'águi.", es: 'Porque tiene hambre.' }, scene: 'corn' },
            { who: "ka'i-walk", by: 'el mono', gn: "Ka'i ho'u pakova. Mba'érepa?", es: 'El mono come una banana. ¿Por qué?', deed: "ho'u", word: "ivare'a", said: { gn: "Vare'águi.", es: 'Porque tiene hambre.' }, scene: 'fruit' },
            { who: 'ñandu guasu', by: 'el ñandú', gn: "Ñandu guasu ho'u yvoty. Mba'érepa?", es: 'El ñandú come flores. ¿Por qué?', deed: "ho'u", word: "ivare'a", said: { gn: "Vare'águi.", es: 'Porque tiene hambre.' }, scene: 'bloom' },
            { who: 'anguja', by: 'el ratón', gn: "Anguja oke. Mba'érepa?", es: 'El ratón duerme. ¿Por qué?', deed: 'oke', word: "ikane'õ", said: { gn: "Ikane'õgui.", es: 'Porque está cansado.' }, scene: 'nap' },
            { who: "ka'i-walk", by: 'el mono', gn: "Ka'i oguapy. Mba'érepa?", es: 'El mono se sienta. ¿Por qué?', deed: 'oguapy', word: "ikane'õ", said: { gn: "Ikane'õgui.", es: 'Porque está cansado.' }, scene: 'perch' },
            { who: 'ñandu guasu', by: 'el ñandú', gn: "Ñandu guasu oguapy. Mba'érepa?", es: 'El ñandú se sienta. ¿Por qué?', deed: 'oguapy', word: "ikane'õ", said: { gn: "Ikane'õgui.", es: 'Porque está cansado.' }, scene: 'rest' }],
          tale: { id: 'guest', credit: 'Una leyenda que cuenta David Galeano Olivera. Acá, con palabras nuestras.', home: 'Cuando veas un mate, contá esta leyenda.',
            pages: [
              page("Peteĩ ka'aru ndaje ou peteĩ tujami.", 'Dicen que una tarde venía un viejito.', 'guest:1'),
              page("Tujami ikane'õ. Ikane'õgui oheka peteĩ óga.", 'El viejito está cansado. Como está cansado, busca una casa.', 'guest:2'),
              page("Ojepopete, ojepopete… Avave ndoipe'ái okẽ. Tujami oñembyasy.", 'Golpea las manos, golpea las manos… Nadie abre la puerta. El viejito está triste.', 'guest:3'),
              page("Ojepopete jey. Peteĩ karai oipe'a okẽ: «Eike, eguapy!»", 'Golpea las manos otra vez. Un señor abre la puerta: «¡Pasá, sentate!»', 'guest:4'),
              page("Karai rajy ome'ẽ tujamíme y ha tembi'u.", 'La hija del señor le da agua y comida al viejito.', 'guest:5'),
              page("Pyhareve tujami ohóma. Okẽ renondépe heñói ka'a!", 'A la mañana, el viejito ya se fue. ¡Delante de la puerta brota la yerba!', 'guest:6'),
              page("Upe tujami ndaje Ñande Ru. Ome'ẽ ñandéve ka'a.", 'Dicen que ese viejito era Ñande Ru, Nuestro Padre. Nos dio la yerba.', 'guest:7'),
              page("Péicha omombe'u chéve che jarýi.", 'Así me lo contó mi abuela.', 'fire:1')],
            guess: guess(5, "Ha tujami, mba'épa ome'ẽta?", 'Y el viejito, ¿qué va a dar?', { gn: 'Jahecháta!', es: '¡Ya vamos a ver!' },
              [pick("Peteĩ ka'avo.", 'Una planta.', "ka'a-heñói", true), pick('Peteĩ panambi.', 'Una mariposa.', 'panambi')]),
            asks: [
              ask('what', 6, "Mba'épa heñói pyhareve?", '¿Qué brota a la mañana?',
                { gn: "Okẽ renondépe heñói ka'a.", es: 'Delante de la puerta brota la yerba.' },
                pick("ka'a", 'la yerba mate', "ka'a"), [pick('avati', 'el maíz', 'avati'), pick('yvoty', 'una flor', 'yvoty')]),
              ask('why', 2, "Mba'érepa tujami oheka peteĩ óga?", '¿Por qué busca una casa el viejito?',
                { gn: "Ikane'õgui.", es: 'Porque está cansado.' },
                pick("Ikane'õgui.", 'Porque está cansado.', "ikane'õ"), [pick('Okyhyjégui.', 'Porque tiene miedo.', 'okyhyje'), pick("Ovy'águi.", 'Porque está contento.', "ovy'a"), pick('Ipochýgui.', 'Porque está enojado.', 'ipochy')]),
              ask('feel', 3, "Avave ndoipe'ái okẽ. Mba'éichapa oñeñandu tujami?", 'Nadie abre la puerta. ¿Cómo se siente el viejito?',
                { gn: 'Tujami oñembyasy.', es: 'El viejito está triste.' },
                pick('oñembyasy', 'está triste', 'oñembyasy'), [pick('okyhyje', 'tiene miedo', 'okyhyje'), pick('ipochy', 'está enojado', 'ipochy'), pick("ovy'a", 'está contento', "ovy'a")])] },
          games: { all: ['meet', 'why', 'tale'] } },
        { gn: 'Jasy memby', es: 'Los hijos de la Luna', names: { wh: { gn: "Mávapa, mba'érepa, mba'éichapa?", es: '¿Quién, por qué, cómo?' } },
          words: [w("ka'a", 'yerba mate (la planta)', "ka'a", ['ka', "'a"]), w('memby', 'hijo, hija (de una mamá)', 'memby', ['me', 'mby']),
            w('ohayhu', 'quiere mucho', 'ohayhu', ['o', 'hay', 'hu']), w("ovy'a", 'está contento', "ovy'a", ['o', 'vy', "'a"]),
            w('ipochy', 'está enojado', 'ipochy', ['i', 'po', 'chy']), w("Mba'éichapa oñeñandu?", '¿Cómo se siente?', "mba'éicha")],
          tale: { id: 'moon', credit: 'Una leyenda que David Galeano Olivera escuchó de su papá. Acá, con palabras nuestras.', home: 'Probá vos: decí «memby jasy» cada vez más rápido.',
            pages: [
              page('Jasy ndaje imemby heta.', 'Dicen que la Luna tiene muchos hijos.', 'moon:1'),
              page('Pyhare omimbi hikuái yvágape.', 'De noche brillan en el cielo.', 'moon:2'),
              page('Ohayhu hikuái isýpe.', 'Quieren mucho a su mamá.', 'moon:3'),
              page("Ohayhúgui isýpe, he'i ha he'i: «Jasy memby, memby jasy…»", 'Como quieren mucho a su mamá, dicen y dicen: «Hijos de la Luna, de la Luna, hijos…»', 'moon:4'),
              page("Pya'e, pya'eve: «Memby jasy, memby jasy…»", 'Rápido, más rápido: «De la Luna, hijos, de la Luna, hijos…»', 'moon:5'),
              page("Ha opyta peteĩ ñe'ẽnte: «Mbyja!»", 'Y queda una sola palabra: «¡Mbyja!» (¡Estrella!)', 'moon:6'),
              page("Jasy ohendu ha ovy'a. «Che memby!», he'i.", 'La Luna escucha y está contenta. «¡Hijos míos!», dice.', 'moon:7'),
              page("Péicha omombe'u chéve che jarýi.", 'Así me lo contó mi abuela.', 'fire:2')],
            guess: guess(5, "Mba'e ñe'ẽpa osẽta?", '¿Qué palabra va a salir?', { gn: 'Jahecháta!', es: '¡Ya vamos a ver!' },
              [pick('Mbyja!', '¡Estrella!', 'mbyja', true), pick('Mbeju!', '¡Mbejú!', 'mbeju')]),
            asks: [
              ask('who', 1, 'Mávapa imemby heta?', '¿Quién tiene muchos hijos?',
                { gn: 'Jasy imemby heta.', es: 'La Luna tiene muchos hijos.' },
                pick('jasy', 'la Luna', 'jasy'), [pick('arai', 'la nube', 'arai'), pick('ysyry', 'el arroyo', 'ysyry')]),
              ask('why', 4, "Mba'érepa umi mbyja he'i «memby jasy»?", '¿Por qué las estrellas dicen «memby jasy»?',
                { gn: 'Ohayhúgui isýpe.', es: 'Porque quieren mucho a su mamá.' },
                pick('Ohayhúgui isýpe.', 'Porque quieren mucho a su mamá.', 'ohayhu'), [pick('Okyhyjégui.', 'Porque tienen miedo.', 'okyhyje'), pick("Ikane'õgui.", 'Porque están cansadas.', "ikane'õ"), pick("Vare'águi.", 'Porque tienen hambre.', "ivare'a")]),
              ask('feel', 7, "Mba'éichapa oñeñandu jasy?", '¿Cómo se siente la Luna?',
                { gn: "Jasy ovy'a.", es: 'La Luna está contenta.' },
                pick("ovy'a", 'está contenta', "ovy'a"), [pick('oñembyasy', 'está triste', 'oñembyasy'), pick('ipochy', 'está enojada', 'ipochy'), pick("ivare'a", 'tiene hambre', "ivare'a")])] },
          games: { all: ['meet', 'tale', 'wh'] } },
        { gn: 'Ñandu Guasu', es: 'El ñandú de estrellas', credit: 'Lo cuentan los guaraní del Brasil. Lo escribió Germano Bruno Afonso.',
          words: [w('iñakã', 'su cabeza', 'iñakã', ['i', 'ña', 'kã']), w('ijajúra', 'su cuello', 'ijajúra', ['i', 'ja', 'jú', 'ra']), w('ipepo', 'su ala', 'ipepo', ['i', 'pe', 'po']),
            w('huguái', 'su cola', 'huguái', ['hu', 'guái']), w('hetyma', 'su pierna (la pata)', 'hetyma', ['he', 'ty', 'ma']), w('ipy', 'su pie', 'ipy', ['i', 'py'])],
          stars: [{ part: 'head', word: 'iñakã', gn: 'Moõpa oĩ iñakã?', es: '¿Dónde está su cabeza?' }, { part: 'neck', word: 'ijajúra', gn: 'Moõpa oĩ ijajúra?', es: '¿Dónde está su cuello?' },
            { part: 'wing', word: 'ipepo', gn: 'Moõpa oĩ ipepo?', es: '¿Dónde está su ala?' }, { part: 'tail', word: 'huguái', gn: 'Moõpa oĩ huguái?', es: '¿Dónde está su cola?' },
            { part: 'leg', word: 'hetyma', gn: 'Moõpa oĩ hetyma?', es: '¿Dónde está su pierna?' }, { part: 'foot', word: 'ipy', gn: 'Moõpa oĩ ipy?', es: '¿Dónde está su pie?' }],
          say: [{ gn: 'Ahecha heta mbyja!', es: '¡Veo muchas estrellas!', who: 'irũ' },
            { gn: 'Amóva ndaje ñandu guasu.', es: 'Dicen que aquello es un ñandú.', pic: 'mbyja-ñandu' },
            { gn: "Ha mba'épa oipota?", es: '¿Y qué quiere?', who: 'irũ' },
            { gn: "Hoy'use! Hoy'upase opaite y!", es: '¡Tiene sed! ¡Quiere tomarse toda el agua!', pic: "hoy'use" },
            { gn: "Ha mba'érepa ndoy'úi?", es: '¿Y por qué no la toma?', who: 'irũ' },
            { gn: 'Irundy mbyja ojoko iñakã!', es: '¡Cuatro estrellas le sostienen la cabeza!', pic: 'ojoko' },
            { gn: "Péicha omombe'u chéve Mborevi'i.", es: "Así me lo contó Mborevi'i.", pic: "mborevi'i" }],
          games: { all: ['meet', 'stars', 'say'] } }
      ] },
      { n: 6, gn: "Ñe'ẽpoty ha maravichu", es: 'Poesías y adivinanzas: quién es y cómo es',
        mec: 'programa de 3.º grado (pp. 52 a 58); Priorización 2021, guaraní, puntos 7, 8, 10, 17 y 18 (pp. 27 y 28); guía de planificación, semanas 7, 17 y 18 (pp. 66, 68 y 69)',
        care: 'Tirá una adivinanza en la mesa: quien adivina tira la que sigue. Las de antes las saben los abuelos: pregúntenles. También se dice «hetyma mbuku»: está bien.',
        home: 'Y en casa: decile una adivinanza, y que después te diga una.',
        old: { gn: "Che luséro Aguai'y", by: 'Juan Manuel Ávalos', year: 1870,
          lines: [{ gn: 'Neporã ha nepotĩ,', es: 'Sos linda y sos limpia,' }, { gn: 'rehesape ha remimbi;', es: 'alumbrás y brillás;' },
            { gn: 'opa ojeroky roky,', es: 'todo baila y baila,' }, { gn: "che luséro Aguai'y.", es: "mi lucero de Aguai'y." }] }, nights: [
        { gn: 'Mávapa?', es: '¿Quién es?',
          words: [w('Oveve', 'vuela', 'oveve', ['O', 've', 've']), w('Ndovevéi', 'no vuela', 'ndovevéi', ['Ndo', 've', 'véi']), w('Ipepo', 'tiene alas', 'ipepo', ['I', 'pe', 'po']),
            w('Ndaipepói', 'no tiene alas', 'ndaipepói', ['Ndai', 'pe', 'pói']), w('Hetyma puku', 'tiene las patas largas', 'hetyma puku'), w('Hetyma mbyky', 'tiene las patas cortas', 'hetyma mbyky')],
          who: {
            list: [w('ñandu guasu', 'el ñandú', 'ñandu guasu'), w("guyra'i", 'el pajarito', 'guyra'), w('panambi', 'la mariposa', 'panambi'), w('karumbe', 'la tortuga', 'karumbe-walk'), w('mbói', 'la víbora', 'mbói'), w('guasu', 'el venado', 'guasu-walk')],
            says: [
              tells('Oveve.', 'Vuela.', 'fly', 'Oveve', 'clue:fly', ["guyra'i", 'panambi'], ['ñandu guasu', 'karumbe', 'mbói', 'guasu']),
              tells('Ndovevéi.', 'No vuela.', 'fly', 'Ndovevéi', 'clue:fly', ['ñandu guasu', 'karumbe', 'mbói', 'guasu'], ["guyra'i", 'panambi'], { not: true }),
              tells('Ipepo.', 'Tiene alas.', 'wing', 'Ipepo', 'clue:wing', ['ñandu guasu', "guyra'i", 'panambi'], ['karumbe', 'mbói', 'guasu'], { bare: true }),
              tells('Ndaipepói.', 'No tiene alas.', 'wing', 'Ndaipepói', 'clue:wing', ['karumbe', 'mbói', 'guasu'], ['ñandu guasu', "guyra'i", 'panambi'], { not: true }),
              tells('Hetyma puku.', 'Tiene las patas largas.', 'leg', 'Hetyma puku', 'hetyma puku', ['ñandu guasu', 'guasu'], ['karumbe', 'mbói'], { or: 'foot' }),
              tells('Hetyma mbyky.', 'Tiene las patas cortas.', 'leg', 'Hetyma mbyky', 'hetyma mbyky', ['karumbe'], ['ñandu guasu', 'guasu', 'mbói'], { or: 'foot' }),
              tells('Ipy irundy.', 'Tiene cuatro patas.', 'foot', 'ipy', 'clue:four', ['karumbe', 'guasu'], ['ñandu guasu', "guyra'i", 'mbói']),
              tells('Ipy mokõi.', 'Tiene dos patas.', 'foot', 'ipy', 'clue:foot', ['ñandu guasu', "guyra'i"], ['karumbe', 'guasu', 'panambi', 'mbói']),
              tells('Ndaipýi.', 'No tiene patas.', 'foot', 'ipy', 'clue:foot', ['mbói'], ['ñandu guasu', "guyra'i", 'karumbe', 'guasu'], { not: true }),
              tells('Huguái.', 'Tiene cola.', 'tail', 'huguái', 'clue:tail', ["guyra'i", 'karumbe', 'guasu'], ['panambi'], { bare: true }),
              tells('Ndahuguáiri.', 'No tiene cola.', 'tail', 'huguái', 'clue:tail', ['panambi'], ["guyra'i", 'karumbe', 'guasu'], { not: true }),
              tells('Tuicha.', 'Es grande.', 'size', 'Tuicha', 'tuicha', ['ñandu guasu', 'guasu'], ["guyra'i", 'panambi'], { own: true }),
              tells('Michĩ.', 'Es chico.', 'size', 'Michĩ', 'michĩ', ["guyra'i", 'panambi'], ['ñandu guasu', 'guasu'], { own: true })],
            first: [{ who: "guyra'i", says: ['Oveve.', 'Huguái.'] }, { who: 'karumbe', says: ['Ndaipepói.', 'Hetyma mbyky.'] }, { who: 'ñandu guasu', says: ['Ndovevéi.', 'Ipepo.'] }],
            asks: [{ gn: 'Ipepo ha ndovevéi.', es: 'Tiene alas y no vuela.', right: 'ñandu guasu', foils: ["guyra'i", 'karumbe'] }, { gn: 'Hetyma mbyky.', es: 'Tiene las patas cortas.', right: 'karumbe', foils: ['guasu', 'ñandu guasu'] },
              { gn: 'Ndaipýi.', es: 'No tiene patas.', right: 'mbói', foils: ['guasu', 'karumbe'] }] },
          sentences: [w('Ipepo ha ndovevéi.', 'Tiene alas y no vuela.', 'ñandu guasu'), w('Ipepo ha oveve.', 'Tiene alas y vuela.', 'guyra'), w('Ndaipepói ha ndovevéi.', 'No tiene alas y no vuela.', 'karumbe')],
          say: [{ gn: 'Mávapa?', es: '¿Quién es?', who: 'irũ' }, { gn: 'Hetyma puku.', es: 'Tiene las patas largas.', pic: 'hetyma puku' }, { gn: 'Guasu piko?', es: '¿Es el venado?', who: 'irũ', pic: 'guasu-walk' },
            { gn: 'Ipepo ha ndovevéi.', es: 'Tiene alas y no vuela.', pic: 'ndovevéi' }, { gn: 'Ñandu guasu piko?', es: '¿Es el ñandú?', who: 'irũ', pic: 'ñandu guasu' }, { gn: 'Héẽ!', es: '¡Sí!', pic: 'héẽ' }],
          games: { L1: ['meet', 'who', 'sentence'], L2: ['meet', 'who', 'say'], BI: ['meet', 'who', 'sentence'] } },
        { gn: 'Maravichu', es: 'Adivinanzas',
          words: [w('maravichu', 'adivinanza', 'maravichu', ['ma', 'ra', 'vi', 'chu']), w("ndaha'éi", 'no es', "ndaha'éi", ['nda', 'ha', "'éi"]), w('hesa', 'su ojo', 'resa', ['he', 'sa']), w('okaru', 'come', 'karu', ['o', 'ka', 'ru']),
            w('tuicha', 'grande', 'tuicha', ['tui', 'cha']), w('michĩ', 'chico', 'michĩ', ['mi', 'chĩ'])],
          riddles: [
            { word: w('jasy', 'la luna', 'jasy'), home: 1, lines: [clue('Ñu hovy mbytépe, kesu pehẽngue.', 'En medio de un campo azul, un pedazo de queso.')],
              beside: { lembu: 1, jetapa: 1, manduvi: 1, 'karréta': 1, typycha: 1, haiha: 1, "so'o": 1, "guyra'i": 1, yvoty: 1, 'japepo': 1 } },
            { word: w('lembu', 'el escarabajo', 'lembu'), home: 3, lines: [clue("Oveve, ha ndaha'éi guyra.", 'Vuela, y no es pájaro.'), clue("Omburea, ha ndaha'éi tóro.", 'Brama, y no es toro.'), clue("Oyvyjo'o, ha ndaha'éi tatu.", 'Cava la tierra, y no es tatú.')],
              beside: { "guyra'i": 1, jetapa: 1, manduvi: 1, chipa: 1, 'karréta': 1, typycha: 1, haiha: 1, avati: 1, japepo: 1, yvoty: 1, panambi: 2, 'pandórga': 3 } },
            { word: w('pandórga', 'la pandorga', 'pandórga'), lines: [clue('Ndaipepói ha oveve,', 'No tiene alas y vuela,'), clue("huguái ha ndaha'éi mymba.", 'tiene cola y no es un animal.')],
              beside: { "guyra'i": 1, panambi: 1, jetapa: 1, manduvi: 1, chipa: 1, 'karréta': 1, lembu: 1, haiha: 1, japepo: 1, arai: 2, kuarahy: 2 } },
            { word: w('jetapa', 'la tijera', 'jetapa'), home: 2, lines: [clue("Ñapo'ẽramo hesápe", 'Si le metemos los dedos en los ojos,'), clue('okaru.', 'come.', "Ñapo'ẽramo hesápe okaru.")],
              beside: { haiha: 1, typycha: 1, avati: 1, pakova: 1, yvoty: 1, 'pandórga': 1, manduvi: 2, chipa: 2, 'karréta': 2, kuarahy: 2 } },
            { word: w('chipa', 'la chipa', 'chipa'), home: 4, lines: [clue("Peteĩ kuñataĩ sa'yju", 'Una señorita pálida'), clue('oike kotýpe', 'entra en la pieza'), clue('ha osẽ hova pytã.', 'y sale con la cara colorada.')],
              beside: { "so'o": 1, lembu: 1, jetapa: 1, 'karréta': 1, japepo: 1, ama: 1, 'narã': 3, "mandi'o": 3, 'pandórga': 3 } },
            { word: w('manduvi', 'el maní', 'manduvi'), lines: [clue("Jajopy ipy'ápe", 'Le apretamos la panza'), clue('ha okapu.', 'y revienta.', "Jajopy ipy'ápe ha okapu.")],
              beside: { 'karréta': 1, jetapa: 1, kuarahy: 1, jasy: 1, typycha: 1, haiha: 1, yvoty: 1, 'narã': 2, ita: 2, chipa: 2 } },
            { word: w('karréta', 'la carreta', 'karréta'), home: 5, lines: [clue('Inambi rehe oguatáva.', 'Camina con las orejas.')],
              beside: { yvoty: 1, typycha: 1, jetapa: 1, manduvi: 1, chipa: 1, haiha: 1, japepo: 1, 'pandórga': 1, kavaju: 1, lembu: 1, ama: 1 } },
            { word: w('kuarahy', 'el sol', 'kuarahy'), lines: [clue("Ko'ẽvo opu'ã", 'Al amanecer se levanta'), clue('ha pyhare oke.', 'y a la noche duerme.')],
              beside: { jetapa: 1, manduvi: 1, chipa: 1, 'karréta': 1, typycha: 1, haiha: 1, japepo: 1, pakova: 1, avati: 1, arai: 2 } }],
          things: [w("guyra'i", 'el pajarito', 'guyra'), w('panambi', 'la mariposa', 'panambi'), w('arai', 'la nube', 'arai'), w('ama', 'la lluvia', 'ama'), w('haiha', 'el lápiz', 'haiha'), w('typycha', 'la escoba', 'typycha'), w('japepo', 'la olla', 'japepo'),
            w('yvoty', 'la flor', 'yvoty'), w('avati', 'el maíz', 'avati'), w('pakova', 'la banana', 'pakova'), w('narã', 'la naranja', 'narã'), w("mandi'o", 'la mandioca', "mandi'o"), w("so'o", 'la carne', "so'o"), w('ita', 'la piedra', 'ita'),
            w('kavaju', 'el caballo', 'kavaju'), w('tatu', 'el tatú', 'tatu')],
          alive: ['lembu', "guyra'i", 'panambi', 'kavaju', 'tatu'],
          riddleAsks: [{ gn: 'Ñu hovy mbytépe, kesu pehẽngue.', es: 'En medio de un campo azul, un pedazo de queso.', right: 'jasy', foils: ['manduvi', 'jetapa'] },
            { gn: "Ñapo'ẽramo hesápe okaru.", es: 'Si le metemos los dedos en los ojos, come.', right: 'jetapa', foils: ['manduvi', 'karréta'] },
            { gn: "Oyvyjo'o, ha ndaha'éi tatu.", es: 'Cava la tierra, y no es tatú.', right: 'lembu', foils: ['tatu', 'jetapa'] }],
          games: { all: ['meet', 'riddle', 'mine'] } },
        lyric({ gn: "Ñe'ẽpoty", es: 'Una poesía',
          words: [w('yvytu', 'viento', 'yvytu', ['y', 'vy', 'tu']), w('oñani', 'corre', 'oñani', ['o', 'ña', 'ni']), w('omimbi', 'brilla', 'mbyja-omimbi', ['o', 'mi', 'mbi']), w('oke', 'duerme', 'ake', ['o', 'ke']), w('oveve', 'vuela', 'oveve', ['o', 've', 've'])],
          text: text('poem', [
            line('Yvytúicha oñani,', 'y·vy·TÚI·cha o·ña·NI', 'Corre como el viento (mové rápido las manos),', 'mborevi', { pic: 'yvytu' }),
            line('mbyjáicha omimbi;', 'mby·JÁI·cha o·mi·MBI', 'brilla como una estrella (abrí y cerrá las manos);', 'nde', { cloze: 1, pic: 'mbyja' }),
            line('mitãicha oke,', 'mi·TÃI·cha o·KE', 'duerme como un niño (apoyá la cara en las manos),', 'mborevi', { pic: 'mitã' }),
            line('guyráicha oveve.', 'guy·RÁI·cha o·ve·VE', 'vuela como un pájaro (mové los brazos como alas).', 'nde', { cloze: 1, pic: 'guyra' })
          ], { who: { gn: 'Mávapa?', es: '¿Quién es?', name: 'Ñandu Guasu yvagapegua!', nameEs: '¡El gran ñandú del cielo!', pic: 'mbyja-ñandu' },
            asks: [{ line: 0, gn: 'Ha upéi?', es: '¿Y después?', right: 'omimbi', foils: ['oveve', 'oke'], said: { gn: 'mbyjáicha omimbi;', es: 'brilla como una estrella;' } },
              { line: 2, gn: "Mba'éichapa oke?", es: '¿Cómo duerme?', right: 'mitã', foils: ['mbyja', 'guyra'] },
              { line: 2, gn: 'Ha upéi?', es: '¿Y después?', right: 'oveve', foils: ['oñani', 'omimbi'], said: { gn: 'guyráicha oveve.', es: 'vuela como un pájaro.' } }] }),
          verse: { ask: { who: { gn: 'Mávapa?', es: '¿Quién?' }, a: { gn: "Mba'épa ojapo?", es: '¿Qué hace?' }, b: { gn: 'Ha upéi?', es: '¿Y después?' } },
            who: [{ id: 'karumbe', gn: 'karumbe', es: 'la tortuga', pic: 'karumbe' }, { id: 'anguja', gn: 'anguja', es: 'el ratón', pic: 'anguja' }, { id: 'mborevii', gn: "mborevi'i", es: "Mborevi'i", pic: "mborevi'i" }],
            a: [{ id: 'wind', gn: 'yvytúicha oñani', es: 'corre como el viento', short: 'corre', pic: 'yvytu' }, { id: 'rhea', gn: 'ñandu guasúicha oguata', es: 'camina como el ñandú', short: 'camina', pic: 'ñandu guasu' }, { id: 'monkey', gn: "ka'ícha opopo", es: 'salta como el mono', short: 'salta', pic: "ka'i-walk" }],
            b: [{ id: 'star', gn: 'mbyjáicha omimbi', es: 'brilla como una estrella', short: 'brilla', pic: 'mbyja' }, { id: 'toad', gn: 'kururúicha ovu', es: 'se infla como el sapo', short: 'se infla', pic: 'kururu' }, { id: 'stone', gn: 'itáicha okirirĩ', es: 'se calla como una piedra', short: 'se calla', pic: 'ita' }],
            end: [{ id: 'child', gn: 'mitãicha oke', es: 'duerme como un niño', pic: 'mitã' }, { id: 'bird', gn: 'guyráicha oveve', es: 'vuela como un pájaro', pic: 'guyra' }] },
          games: { all: ['meet', 'say', 'verse'] } })
      ] }
    ] },
    g4: { units: [
      soon(1, "Kuatiañe'ẽ", 'Cartas y esquelas'),
      soon(2, '', 'Describir'),
      soon(3, '', 'Instrucciones orales y escritas'),
      soon(4, "Mba'e porã ha mba'e vai", 'Lo bueno y lo malo'),
      soon(5, '', 'Juegos de antes y de ahora'),
      soon(6, "Ñe'ẽjoaju ha ñe'ẽtéva", 'La oración y el verbo')
    ] },
    g5: { units: [
      soon(1, 'Mborevi Rape', 'El camino del tapir: leyendas del cielo guaraní'),
      soon(2, "Mombe'ugua'u", 'Mitos y leyendas'),
      soon(3, "Ñe'ẽpoty", 'Poesía'),
      soon(4, '', 'Sentimientos y palabras contrarias'),
      soon(5, '', 'Dónde va el acento'),
      soon(6, '', 'Mío, tuyo, nuestro: los posesivos')
    ] },
    g6: { units: [
      soon(1, 'Marandu', 'Noticias de la radio y la tele'),
      soon(2, '', 'Los personajes de un cuento'),
      soon(3, '', 'Leer entre líneas'),
      soon(4, '', 'Los pronombres'),
      soon(5, "Ñe'ẽtéva", 'Conjugar el verbo'),
      soon(6, '', 'Lo que cuentan los abuelos')
    ] },
    g7: { units: [
      soon(1, '', 'Relatos y leyendas'), soon(2, '', 'Poesía guaraní'), soon(3, '', 'La noticia'),
      soon(4, '', 'El verbo y sus tiempos'), soon(5, '', 'La entrevista'), soon(6, '', 'Teatro')
    ] },
    g8: { units: [
      soon(1, '', 'El cuento'), soon(2, '', 'El ensayo breve'), soon(3, '', 'Debatir'),
      soon(4, '', 'Traducir entre guaraní y castellano'), soon(5, '', 'Escritores en guaraní')
    ] },
    g9: { units: [
      soon(1, '', 'Literatura paraguaya en guaraní'), soon(2, '', 'Argumentar por escrito'), soon(3, '', 'Los medios en guaraní'),
      soon(4, '', 'El alfabeto y la Academia'), soon(5, '', 'La escritura formal'), soon(6, '', 'Proyecto final')
    ] }
  };

  /* A unit the engine that runs beside these lessons cannot play shows as being written (soon: its title and Spanish,
     no night written), as it did before that engine learned what it needs, instead of breaking the screens: a phone's
     copy of the site can answer a dropped request with an older tp-course.js (sw.js), and every page runs tp-course.js
     before this file. Such a unit has a night with a game the engine does not know (tpCourse.GAMES), a text or a tale
     where the engine has no tpCourse.textOf or taleOf, or a tale that asks why or how someone feels where it has no
     kindsOf. Without an engine to ask (a tool that reads the lessons alone), nothing changes. */
  var C = window.tpCourse;
  if (!C || !C.GAMES) return;
  var unknown = function (games) {
    var lists = Array.isArray(games) ? [games] : Object.keys(games || {}).map(function (t) { return games[t]; });
    return lists.some(function (l) { return (l || []).some(function (k) { return !C.GAMES[k]; }); });
  };
  var asksWhy = function (tale) { return ((tale && tale.asks) || []).some(function (a) { return a.wh === 'why' || a.wh === 'feel'; }); };
  var had = window.__tpHad;
  var asBefore = function (nt) {
    (nt.words || []).forEach(function (w) { var k = w.pic || w.gn; if (had[k]) w.pic = had[k]; });
    (nt.say || []).forEach(function (p) { if (p.pic in had) p.pic = had[p.pic]; });
  };
  Object.keys(window.__tpGrades).forEach(function (g) {
    var units = window.__tpGrades[g].units || [];
    units.forEach(function (u, i) {
      if ((u.nights || []).some(function (nt) { return unknown(nt.games) || (nt.text && typeof C.textOf !== 'function') || (nt.tale && typeof C.taleOf !== 'function') || (asksWhy(nt.tale) && typeof C.kindsOf !== 'function'); })) units[i] = soon(u.n, u.gn, u.es);
      else if (!C.fitPics) (u.nights || []).forEach(asBefore);
    });
  });
  /* The pictures beside an older engine may be from before these lessons too. This engine finds the one a word had
     (window.__tpHad); the last one before it looks among the things asked leave for alone, so it is told there; those
     before that look for none, so the word has it from the start (asBefore) */
  if (C.fitPics && !C.shows) Object.keys(had).forEach(function (k) { if (!C.CONTRAST[k]) C.CONTRAST[k] = had[k]; });
})();
