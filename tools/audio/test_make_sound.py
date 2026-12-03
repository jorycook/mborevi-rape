# Tests the clip check of make_sound.py (judge, keep_trying) and its takes (schedule), the report recheck.py --pick
# writes for the takes it chooses, and the list recheck.py --retake writes for a re-take run, with plain Python: no
# model, no venv. The transcripts are the ones the recognizer gave
# for the app's clips (docs: the review of the voice check), and what each must give; those of the check of a poem
# line's last word (End) are made up, on phrases the app has. It also runs unit_keys.js and inventory.js (with Node)
# on lessons that have texts: a copy of the project whose 2.º grado unit 6 is made, as the tests run, of say lines the
# app has in other grades.
# Usage: python3 tools/audio/test_make_sound.py
import contextlib, io, json, os, re, shutil, subprocess, sys, tempfile, unicodedata, unittest

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import make_sound as ms  # noqa: E402  (only the check is loaded: the models load in main())
import recheck as rc  # noqa: E402  (likewise: the recognizer loads in Ear())


class Judge(unittest.TestCase):
    def passes(self, text, heard):
        v = ms.judge(text, heard)
        self.assertTrue(v['ok'], f'{text!r} heard {heard!r} should pass: {v}')
        return v

    def fails(self, text, heard):
        v = ms.judge(text, heard)
        self.assertFalse(v['ok'], f'{text!r} heard {heard!r} should fail: {v}')
        return v

    # the cases of the review
    def test_a_nasal_vowel_heard_oral_fails_a_short_word(self):
        v = self.fails('Pytũ', 'pytu')
        self.assertTrue(v['lost_nasal'])
        self.fails('Pytã', 'pyta')

    def test_a_nasal_vowel_heard_oral_fails_a_word_of_up_to_six_letters(self):
        # tapỹi has 5 letters: one wrong would be within its limit, but it is the nasal the nasal night asks for
        for text, heard in (('Tapỹi', 'tapýi'), ('Mokõi', 'mokoi'), ('Ovetã', 'oveta')):
            v = self.fails(text, heard)
            self.assertTrue(v['lost_nasal'])
            self.assertEqual(v['bad'], [])
        v = self.fails('Eipe\'amína ovetã', "eipe'amína oveta")
        self.assertTrue(v['lost_nasal'])

    def test_a_nasal_vowel_heard_oral_in_a_longer_word_is_one_letter_wrong_and_more_takes_are_made(self):
        # a word of 13 letters may have one wrong, its nasal too; takes 4 to 6 are still made for the nasal
        v = ms.judge("Mbo'ehára, chepytyvõmína.", "mbo'ehára chepytyvomína")
        self.assertTrue(v['ok'] and v['lost_nasal'])
        self.assertTrue(ms.keep_trying(3, 22, v))
        self.assertFalse(ms.done(22, v))

    def test_a_word_heard_without_its_nasal_on_every_take_ends_excluded(self):
        # six takes of tapỹi, each heard «tapýi»: the best of them still fails, so the clip is held (not in the app)
        best, n = None, 0
        while best is None or ms.keep_trying(n, ms.size('Tapỹi'), best):
            v = ms.judge('Tapỹi', 'tapýi')
            n += 1
            if ms.better(v, best):
                best = v
        self.assertEqual(n, 6)
        self.assertFalse(best['ok'])

    def test_a_puso_the_recognizer_adds_between_vowels_does_not_count(self):
        self.passes('Héẽ', "he'ẽ")
        self.passes('Poapy', "po'apy")
        self.passes('Héẽ, ikatu.', "he'ẽ ikatu")

    def test_a_short_word_inside_a_phrase_is_judged_as_a_word(self):
        v = self.fails('Che akã', 'cheaha')
        self.assertEqual(v['bad'], [1])
        self.assertTrue(v['lost_nasal'])

    def test_a_short_word_must_keep_its_first_letter(self):
        v = self.fails('Kamby', 'hamby')
        self.assertTrue(v['lost_first'])
        self.fails('Jagua', 'ragua')

    # the rest of the rules
    def test_exact_transcripts_pass_whatever_the_case_accent_and_punctuation(self):
        self.passes("Mba'éichapa?", "mba'éichapa")
        self.passes("Mba'éichapa?", "mba'eichapa")
        self.passes('Pytũ', 'pytũ')
        self.passes('Tereg̃uahẽ porãite', 'tereg̃uahẽ porãite')

    def test_the_puso_of_the_text_must_be_heard(self):
        v = self.fails("Ñe'ẽ", 'ñeẽ')
        self.assertTrue(v['lost_puso'])
        self.fails("Mborevi'i", 'mborevii')

    def test_the_recognizer_spacing_does_not_count(self):
        self.passes('Jasy ombohesape tape', 'jasy ombohesa pe tape')
        # a break it hears where the text has a puso stands for the puso
        self.passes("Jaha, Mborevi'i! Jaguata yvága rupi.", 'jaha mborevi i jaguata yvára rupi')

    def test_the_glottal_onset_and_the_spanish_c_are_the_recognizer_s_spelling(self):
        self.passes('ama', 'ʼama')
        self.passes('kuatia', 'cuatía')
        self.fails('Che juru', 'che duru')

    def test_one_vowel_for_the_same_vowel_ending_a_word_and_starting_the_next(self):
        self.passes('Ikatúpa aguapy?', 'ikatúpa guapy')
        self.passes('Héẽ, eike. Eguapy.', "he'ẽ ike guapy")
        self.fails('Ikatúpa aguapy?', 'ikatúpa uapy')

    def test_a_story_page_fails_on_its_first_word(self):
        v = self.fails('Jasy ombohesape tape, ha umi yvyra rogue piru omimbi.', 'hasy ombohesa pe tape ha umi yvyra rogue piru omimbi')
        self.assertTrue(v['lost_first'])
        self.assertEqual(v['bad'], [0])

    def test_a_longer_word_may_have_one_letter_wrong(self):
        self.passes('Jaguarete', 'jaguarate')
        self.fails('Jaguarete', 'jagurate')

    def test_a_word_of_up_to_six_letters_must_keep_its_first_letter_a_longer_one_need_not(self):
        v = self.fails('Mbeju', 'beju')
        self.assertTrue(v['lost_first'])
        self.fails('Pakova', 'takova')
        v = self.passes('Jaguarete', 'raguarete')
        self.assertFalse(v['lost_first'])
        v = self.passes("Urukure'a", "hurukure'a")
        self.assertFalse(v['lost_first'])

    def test_n_with_tilde_is_a_letter_not_a_nasal_vowel(self):
        v = self.fails('Ñandu', 'nandu')
        self.assertFalse(v['lost_nasal'])

    def test_the_score_is_the_share_of_letters_wrong(self):
        self.assertEqual(ms.judge('Kamby', 'kamby')['score'], 0)
        self.assertEqual(ms.judge('Kamby', 'hamby')['score'], 0.2)
        self.assertEqual(ms.judge('Poapy', "po'apy")['score'], 0)


class End(unittest.TestCase):
    """a poem's line (an item with end: its last word, the rhyme) must end with that word, said whole"""

    def test_a_line_that_ends_with_its_word_passes(self):
        v = ms.judge('Ejapyhy ko mbujape.', 'ejapyhy ko mbujape', {'end': 'mbujape'})
        self.assertTrue(v['ok'])
        self.assertIs(v['lost_end'], False)

    def test_a_last_syllable_cut_short_fails_though_the_word_is_within_its_limit(self):
        # one letter of seven lost: within mbujape's limit, so the line passes without its end
        self.assertTrue(ms.judge('Ejapyhy ko mbujape.', 'ejapyhy ko mbujap')['ok'])
        v = ms.judge('Ejapyhy ko mbujape.', 'ejapyhy ko mbujap', {'end': 'mbujape'})
        self.assertFalse(v['ok'])
        self.assertTrue(v['lost_end'])
        self.assertEqual(ms.reasons(v), ['lost_end'])
        self.assertEqual(rc.why(v), ['lost_end'])

    def test_a_nasal_vowel_of_the_last_word_heard_oral_fails_also_in_a_long_word(self):
        # thirteen letters may have one wrong, its nasal too: not the word that ends a poem's line
        self.assertTrue(ms.judge("Mbo'ehára, chepytyvõmína.", "mbo'ehára chepytyvomína")['ok'])
        v = ms.judge("Mbo'ehára, chepytyvõmína.", "mbo'ehára chepytyvomína", {'end': 'chepytyvõmína'})
        self.assertFalse(v['ok'])
        self.assertTrue(v['lost_end'])

    def test_the_puso_of_the_last_word_must_be_heard(self):
        self.assertTrue(ms.judge("Aguyje, mbo'ehára.", "aguyje mbo'ehára", {'end': "mbo'ehára"})['ok'])
        v = ms.judge("Aguyje, mbo'ehára.", 'aguyje mboehára', {'end': "mbo'ehára"})
        self.assertTrue(v['lost_end'] and v['lost_puso'])

    def test_nothing_may_follow_the_last_word(self):
        v = ms.judge('Che nambi', 'che nambi a', {'end': 'nambi'})
        self.assertFalse(v['ok'])
        self.assertTrue(v['lost_end'])
        self.assertTrue(ms.judge('Che nambi', '', {'end': 'nambi'})['lost_end'])

    def test_the_recognizer_s_spelling_is_forgiven_at_the_end_too(self):
        # its spacing, the acute accent, c for k, and the puso it writes for a vowel's glottal onset
        for text, heard, end in (('Che nambi', 'chenambi', 'nambi'),
                                 ('Ejapyhy ko mbujape.', 'ejapyhy ko mbuja pe', 'mbujape'),
                                 ('Ejapyhy ko mbujape.', 'ejapyhy ko mbujapé', 'mbujape'),
                                 ("Eme'ẽmína chéve kuatia", "eme'ẽmína chéve cuatía", 'kuatia'),
                                 ('Emoĩ ne aranduka apyka ári.', "emoĩ ne aranduka apyka 'ari", 'ári'),
                                 ('Ikatúpa aike?', "ikatúpa a'ike", 'aike')):
            v = ms.judge(text, heard, {'end': end})
            self.assertTrue(v['ok'] and not v['lost_end'], f'{text!r} heard {heard!r}: {v}')

    def test_without_an_end_the_verdict_is_the_one_of_before(self):
        for text, heard in (('Pytũ', 'pytu'), ('Kamby', 'hamby'), ("Mba'éichapa?", "mba'eichapa"),
                            ('Ikatúpa aguapy?', 'ikatúpa guapy'), ("Mbo'ehára, chepytyvõmína.", "mbo'ehára chepytyvomína")):
            before = ms.judge(text, heard)
            self.assertNotIn('lost_end', before)
            for item in (None, {}, {'end': ''}, {'grade': 'g1', 'key': 'w:x', 'text': text, 'kind': 'phrase'}):
                self.assertEqual(ms.judge(text, heard, item), before)
            self.assertEqual(ms.reasons(before), [m for m in ('lost_nasal', 'lost_first', 'lost_puso') if before[m]])

    def test_a_line_whose_best_take_lost_its_end_gets_six_takes(self):
        lost = {'ok': False, 'bad': [], 'score': 0.05, 'lost_nasal': False, 'lost_first': False, 'lost_puso': False,
                'lost_end': True}
        self.assertTrue(ms.keep_trying(3, 20, lost))
        self.assertTrue(ms.keep_trying(5, 20, lost))
        self.assertFalse(ms.keep_trying(6, 20, lost))
        self.assertFalse(ms.done(20, lost))
        # and one that kept it ends at three
        self.assertFalse(ms.keep_trying(3, 20, dict(lost, ok=True, lost_end=False)))


# the fixture: a copy of the project whose 2.º grado unit 6 has a poem, a tongue twister (with an alternate) and a song,
# each made of say lines the app has in other grades; the poem's last line is also a say phrase of an earlier 2.º grado
# night, the twister's alternate repeats one of its lines and has questions of its own (one new, one the twister's own
# question, one with no Guarani yet), and the song's question has no Guarani yet (only its Spanish, as a question still
# to be written). The lines 2.º grado has are taken from its other units, since unit 6, whatever the lessons hold for
# it, is replaced
FIXTURE = r'''
(function () {
  var C = window.tpCourse, G = window.__tpGrades;
  var key = function (t) { return 'w:' + C.fold(t); };
  var inG2 = {}, fresh = [], known = [], taken = {};
  G.g2.units.forEach(function (u) { if (u.n === 6) return; (u.nights || []).forEach(function (n) {
    (n.words || []).concat(n.say || []).forEach(function (x) { inG2[key(x.gn)] = 1; }); }); });
  ['pre', 'g1'].forEach(function (g) { G[g].units.forEach(function (u) { (u.nights || []).forEach(function (n) {
    (n.say || []).forEach(function (l) {
      var k = key(l.gn);
      if (taken[k] || l.gn.indexOf('…') >= 0) return;
      taken[k] = 1;
      (inG2[k] ? known : fresh).push({ gn: l.gn, es: l.es });
    }); }); }); });
  var words = G.g2.units[0].nights[0].words;
  var night = function (n, text) { return { gn: 'test ' + n, es: '', words: words, say: text.lines, text: text }; };
  G.g2.units.filter(function (u) { return u.n === 6; })[0].nights = [
    night(1, { kind: 'poem', lines: [fresh[0], fresh[1], known[0]], asks: [fresh[2]] }),
    night(2, { kind: 'twister', lines: [fresh[3], fresh[4]], alt: [fresh[5], fresh[3]], asks: [fresh[6]],
      altAsks: [fresh[10], fresh[6], { gn: '', es: '¿Qué cocinan?' }] }),
    night(3, { kind: 'song', lines: [fresh[7], fresh[8], fresh[9], fresh[8]], asks: [{ gn: '', es: '¿A quién saluda?' }] })
  ];
  window.__fixtureLines = fresh.length;
})();
'''
DUMP = r'''
global.window = global; global.document = { addEventListener() {} }; global.navigator = {};
const P = process.argv[2];
['tp-sound.js', 'tp-course.js', 'tp-grades.js'].forEach((f) => require(require('path').resolve(P, f)));
const C = window.tpCourse;
const it = (l) => ({ gn: l.gn, key: 'w:' + C.fold(l.gn) });
const u = window.__tpGrades.g2.units.find((x) => x.n === 6);
process.stdout.write(JSON.stringify({ fresh: window.__fixtureLines, nights: u.nights.map((n) => ({ kind: n.text.kind,
  words: n.words.map(it), lines: n.text.lines.map(it), alt: (n.text.alt || []).map(it),
  asks: (n.text.asks || []).filter((a) => a.gn).map(it), unwritten: (n.text.asks || []).filter((a) => !a.gn).length,
  altAsks: (n.text.altAsks || []).filter((a) => a.gn).map(it), altUnwritten: (n.text.altAsks || []).filter((a) => !a.gn).length })) }));
'''


def read_json(path):
    with open(path, encoding='utf-8') as f:
        return json.load(f)


def write(path, text):
    with open(path, 'w', encoding='utf-8') as f:
        f.write(text)


def last_word(gn):
    """a line's last word, lower case, its puso kept (what end must be)"""
    return re.findall(r"[\w']+", unicodedata.normalize('NFC', gn).lower())[-1]


class Keys(unittest.TestCase):
    """unit_keys.js and inventory.js on lessons with texts"""

    @classmethod
    def setUpClass(cls):
        cls.tmp = tempfile.mkdtemp()
        project, src = os.path.join(cls.tmp, 'project'), os.path.join(HERE, '..', '..', 'project')
        os.makedirs(project)
        for f in ('tp-sound.js', 'tp-course.js', 'tp-grades.js', 'tp-pics.js', 'tp-sky.js'):
            shutil.copy(os.path.join(src, f), project)
        with open(os.path.join(project, 'tp-grades.js'), 'a', encoding='utf-8') as out:
            out.write(FIXTURE)
        # inventory.js reads the project next to its own folder
        os.makedirs(os.path.join(cls.tmp, 'tools', 'audio'))
        shutil.copy(os.path.join(HERE, 'inventory.js'), os.path.join(cls.tmp, 'tools', 'audio'))
        dump = os.path.join(cls.tmp, 'dump.js')
        write(dump, DUMP)
        node = lambda *a: subprocess.run(['node', *a], capture_output=True, check=True, text=True).stdout
        cls.fixture = json.loads(node(dump, project))
        cls.out = os.path.join(cls.tmp, 'unit.json')
        cls.printed = node(os.path.join(HERE, 'unit_keys.js'), project, 'g2', '6', cls.out)
        cls.items = read_json(cls.out)
        cls.alts = read_json(os.path.join(cls.tmp, 'unit-alt.json'))
        cls.inventory = [x for x in json.loads(node(os.path.join(cls.tmp, 'tools', 'audio', 'inventory.js')))
                         if x['grade'] == 'g2']
        cls.node = staticmethod(node)
        cls.project = project

    @classmethod
    def tearDownClass(cls):
        shutil.rmtree(cls.tmp)

    def nights(self, kind):
        return [n for n in self.fixture['nights'] if n['kind'] == kind]

    def test_the_fixture_has_enough_lines(self):
        self.assertGreaterEqual(self.fixture['fresh'], 11)

    def test_unit_keys_lists_each_key_once(self):
        keys = [x['key'] for x in self.items + self.alts]
        self.assertEqual(len(keys), len(set(keys)))

    def test_unit_keys_lists_the_lines_of_a_text_as_lines_a_poem_s_with_its_last_word(self):
        by = {x['key']: x for x in self.items}
        for n in self.fixture['nights']:
            for line in n['lines']:
                x = by[line['key']]
                self.assertEqual(x['kind'], 'line', x)
                if n['kind'] == 'poem':
                    self.assertEqual(x['end'], last_word(line['gn']), x)
                else:
                    self.assertNotIn('end', x)
        # the song's refrain once
        song = self.nights('song')[0]
        self.assertEqual(sum(1 for x in self.items if x['key'] == song['lines'][1]['key']), 1)

    def test_unit_keys_lists_the_words_and_the_asks(self):
        by = {x['key']: x for x in self.items}
        for n in self.fixture['nights']:
            for w in n['words']:
                self.assertEqual(by[w['key']]['kind'], 'word')
            for a in n['asks']:
                self.assertEqual(by[a['key']]['kind'], 'phrase')

    def test_a_question_with_no_guarani_yet_is_not_a_clip_to_make(self):
        # the song's question and one of the twister's alternate's have only their Spanish: no list asks for a clip of
        # an empty text
        self.assertEqual(self.nights('song')[0]['unwritten'], 1)
        self.assertEqual(self.nights('twister')[0]['altUnwritten'], 1)
        for x in self.items + self.alts + self.inventory:
            self.assertTrue(x['text'] and x['key'] != 'w:', x)

    def test_unit_keys_lists_the_alternate_lines_apart(self):
        twister = self.nights('twister')[0]
        active = {x['key'] for x in self.items}
        # the alternate line that is not an active one: in unit-alt.json only, as a line; the one that is: active only
        self.assertEqual([x['key'] for x in self.alts if x['kind'] == 'line'], [twister['alt'][0]['key']])
        self.assertEqual(self.alts[0]['kind'], 'line')
        self.assertNotIn('end', self.alts[0])
        self.assertNotIn(twister['alt'][0]['key'], active)
        self.assertIn(twister['alt'][1]['key'], active)
        self.assertIn('1 alternate lines and 1 of their questions in', self.printed)

    def test_unit_keys_lists_the_alternate_s_questions_apart_after_its_lines(self):
        twister = self.nights('twister')[0]
        active = {x['key'] for x in self.items}
        own, shared = twister['altAsks']
        # the alternate's own question: in unit-alt.json only, as a phrase with its Spanish, after the alternate lines,
        # so that a swap has every clip it needs; one the twister's questions have already: in the main list only
        self.assertEqual([x['key'] for x in self.alts], [twister['alt'][0]['key'], own['key']])
        self.assertEqual(self.alts[1]['kind'], 'phrase')
        self.assertTrue(self.alts[1]['es'])
        self.assertNotIn('end', self.alts[1])
        self.assertNotIn(own['key'], active)
        self.assertIn(shared['key'], active)
        self.assertEqual(shared['key'], twister['asks'][0]['key'])

    def test_unit_keys_leaves_no_alternate_list_for_a_unit_without_one(self):
        out = os.path.join(self.tmp, 'other.json')
        alt = os.path.join(self.tmp, 'other-alt.json')
        write(alt, '[]')
        printed = self.node(os.path.join(HERE, 'unit_keys.js'), self.project, 'g2', '5', out)
        self.assertFalse(os.path.exists(alt))
        self.assertNotIn('alternate', printed)
        self.assertTrue(all(x['kind'] in ('word', 'phrase') and 'end' not in x for x in read_json(out)))

    def test_the_inventory_asks_for_the_lines_and_the_asks_not_the_alternates(self):
        by = {x['key']: x for x in self.inventory}
        for n in self.fixture['nights']:
            for line in n['lines']:
                x = by[line['key']]
                if n['kind'] == 'poem':
                    # the poem's last line was a say phrase of an earlier night: listed there, with its end
                    self.assertEqual(x['end'], last_word(line['gn']), x)
                else:
                    self.assertEqual(x['kind'], 'line', x)
                    self.assertNotIn('end', x)
            for a in n['asks']:
                self.assertIn(a['key'], by)
        poem = self.nights('poem')[0]
        self.assertEqual([by[x['key']]['kind'] for x in poem['lines'][:2]], ['line', 'line'])
        self.assertNotEqual(by[poem['lines'][2]['key']]['kind'], 'line')
        self.assertNotIn(self.nights('twister')[0]['alt'][0]['key'], by)
        self.assertNotIn(self.nights('twister')[0]['altAsks'][0]['key'], by)


class Takes(unittest.TestCase):
    ok = {'ok': True, 'bad': [], 'score': 0.1, 'lost_nasal': False, 'lost_first': False, 'lost_puso': False}
    nasal = {'ok': True, 'bad': [], 'score': 0.1, 'lost_nasal': True, 'lost_first': False, 'lost_puso': False}
    wrong = {'ok': False, 'bad': [0], 'score': 0.4, 'lost_nasal': False, 'lost_first': False, 'lost_puso': False}
    first = {'ok': False, 'bad': [0], 'score': 0.2, 'lost_nasal': False, 'lost_first': True, 'lost_puso': False}

    def test_three_takes_at_least(self):
        self.assertTrue(ms.keep_trying(1, 9, self.ok))
        self.assertTrue(ms.keep_trying(2, 9, self.wrong))

    def test_a_take_that_passes_ends_it_after_three(self):
        self.assertFalse(ms.keep_trying(3, 4, self.ok))
        self.assertFalse(ms.keep_trying(3, 20, self.ok))

    def test_a_short_word_gets_six_takes_while_it_fails(self):
        self.assertTrue(ms.keep_trying(3, 5, self.wrong))
        self.assertTrue(ms.keep_trying(5, 5, self.wrong))
        self.assertFalse(ms.keep_trying(6, 5, self.wrong))

    def test_a_longer_text_stops_at_three_unless_it_lost_a_nasal_or_a_first_letter(self):
        self.assertFalse(ms.keep_trying(3, 20, self.wrong))
        self.assertTrue(ms.keep_trying(3, 20, self.nasal))
        self.assertTrue(ms.keep_trying(3, 20, self.first))
        self.assertFalse(ms.keep_trying(6, 20, self.nasal))

    def test_done_only_without_a_lost_nasal(self):
        self.assertTrue(ms.done(5, ms.judge('Kamby', 'kamby')))
        self.assertFalse(ms.done(20, dict(self.nasal, score=0)))

    def test_a_retake_run_goes_on_to_its_most_while_the_best_take_fails_or_lost_a_nasal(self):
        self.assertTrue(ms.keep_trying(6, 5, self.wrong, 12))
        self.assertTrue(ms.keep_trying(11, 5, self.wrong, 12))
        self.assertFalse(ms.keep_trying(12, 5, self.wrong, 12))
        # a longer text that fails: three takes in a default run, up to the most in a re-take run
        self.assertFalse(ms.keep_trying(3, 20, self.wrong))
        self.assertTrue(ms.keep_trying(3, 20, self.wrong, 12))
        self.assertTrue(ms.keep_trying(8, 20, self.nasal, 12))
        self.assertFalse(ms.keep_trying(3, 20, self.ok, 12))


class Schedule(unittest.TestCase):
    word = {'key': 'w:pytũ', 'kind': 'word'}
    page = {'key': 's:rape:5', 'kind': 'story'}

    def test_the_first_six_takes_are_those_of_before(self):
        # the rate, seed and pause of takes 0-5 as make_sound.py made them before --takes: a default run makes the same clips
        self.assertEqual([ms.schedule(self.word, n) for n in range(6)], [
            (0.85, 2778398780, ''), (0.7905, 3533451434, ''), (0.901, 1268080912, ''),
            (0.85, 1016222086, '— '), (0.7905, 2734081061, '— '), (0.901, 3589403827, '— ')])
        self.assertEqual([ms.schedule(self.page, n) for n in range(6)], [
            (0.92, 4192813202, ''), (0.8556, 2397990916, ''), (0.9752000000000001, 401023422, ''),
            (0.92, 1625297192, '— '), (0.8556, 4270097547, '— '), (0.9752000000000001, 2307109917, '— ')])

    def test_takes_beyond_six_cycle_the_rates_with_new_seeds(self):
        takes = [ms.schedule(self.word, n) for n in range(12)]
        self.assertEqual([t[0] for t in takes[6:]], [t[0] for t in takes[:6]])
        self.assertEqual(len({t[1] for t in takes}), 12)
        self.assertEqual([t[2] for t in takes[6:]], ['', '', '', '— ', '— ', '— '])


class Pick(unittest.TestCase):
    """recheck.py --pick on a run made without --mp3, whose own verdicts (from the voice's samples) differ from the
    re-check's (from each take's MP3): the report it writes for merge_review.py agrees with the clips and held.json"""

    @staticmethod
    def take(key, n, heard, score, **kw):
        t = {'key': key, 'take': n, 'heard': heard, 'ok': score == 0, 'score': score, 'bad': [] if score == 0 else [0],
             'why': [] if score == 0 else ['letters'], 'lost_nasal': False, 'nasal_min': None, 'ms': 500, 'b64': f'{key}#{n}'}
        t.update(kw)
        return t

    def test_the_report_says_what_the_recheck_found(self):
        report = [
            # held by the run, but its second take passes from its MP3
            {'grade': 'g1', 'key': 'w:po', 'text': 'po', 'heard': 'ko', 'cer': 0.5, 'takes': 1, 'excluded': True,
             'why': ['lost_first'], 'ms': 500, 'b64': 'w:po#0', 'tries': []},
            # kept by the run, but no take passes from its MP3
            {'grade': 'g1', 'key': 'w:py', 'text': 'py', 'heard': 'py', 'cer': 0.0, 'takes': 1, 'why': [], 'ms': 500,
             'bytes': 3, 'b64': 'w:py#0', 'tries': []},
        ]
        rows = [self.take('w:po', 0, 'ko', 0.5, why=['lost_first']), self.take('w:po', 1, 'po', 0),
                self.take('w:py', 0, 'u', 1.0), self.take('w:py', 1, 'pu', 0.5)]
        with tempfile.TemporaryDirectory() as out, contextlib.redirect_stdout(io.StringIO()):
            rc.pick(report, rows, out)
            chosen = {e['key']: e for e in json.load(open(os.path.join(out, 'report.json'), encoding='utf-8'))}
            held = json.load(open(os.path.join(out, 'held.json'), encoding='utf-8'))
            clips = open(os.path.join(out, 'tp-sound-g1.js'), encoding='utf-8').read()
        self.assertEqual(held, ['w:py'])
        # the take that passes is installed, and the page is told so (not «excluded»: «En la app»)
        self.assertIn('c["w:po"] = { b: "w:po#1", ms: 500, kind: "synthetic" };', clips)
        self.assertNotIn('excluded', chosen['w:po'])
        self.assertEqual((chosen['w:po']['heard'], chosen['w:po']['b64'], chosen['w:po']['why']), ('po', 'w:po#1', []))
        # the clip with no passing take is held, and the page is told so, with its closest take as the re-check heard it
        self.assertNotIn('"w:py"', clips)
        self.assertIs(chosen['w:py']['excluded'], True)
        self.assertEqual((chosen['w:py']['heard'], chosen['w:py']['b64'], chosen['w:py']['why']), ('pu', 'w:py#1', ['letters']))
        self.assertNotIn('bytes', chosen['w:py'])
        self.assertNotIn('tries', chosen['w:po'])

    def test_a_take_whose_nasal_both_signals_find_oral_is_not_installed(self):
        # ovetã: five letters, so «oveta» is within the judge's limit; but the nasal is lost and its ratio is below 0
        oral = dict(lost_nasal=True, nasal_min=-7.2, why=['lost_nasal'])
        report = [{'grade': 'g1', 'key': k, 'text': 'ovetã', 'heard': 'oveta', 'cer': 0.2, 'takes': 1, 'why': ['lost_nasal'],
                   'ms': 500, 'b64': k + '#0', 'tries': []} for k in ('w:ovetã', 'w:ovetã 2')]
        rows = [self.take('w:ovetã', 0, 'oveta', 0.2, bad=[], ok=True, **oral),
                self.take('w:ovetã', 1, "o'ovepa", 0.6, why=['lost_nasal', 'lost_first'], lost_nasal=True, nasal_min=-1.1),
                # the same, with one more take: it kept the nasal (a weak one), so it is the one installed
                self.take('w:ovetã 2', 0, 'oveta', 0.2, bad=[], ok=True, **oral),
                self.take('w:ovetã 2', 1, 'oveã', 0.2, bad=[], ok=True, nasal_min=0.34)]
        with tempfile.TemporaryDirectory() as out, contextlib.redirect_stdout(io.StringIO()):
            rc.pick(report, rows, out)
            chosen = {e['key']: e for e in json.load(open(os.path.join(out, 'report.json'), encoding='utf-8'))}
            held = json.load(open(os.path.join(out, 'held.json'), encoding='utf-8'))
            clips = open(os.path.join(out, 'tp-sound-g1.js'), encoding='utf-8').read()
        self.assertEqual(held, ['w:ovetã'])
        self.assertNotIn('"w:ovetã"', clips)
        self.assertIs(chosen['w:ovetã']['excluded'], True)
        self.assertEqual((chosen['w:ovetã']['heard'], chosen['w:ovetã']['why']), ('oveta', ['lost_nasal']))
        self.assertIn('c["w:ovetã 2"] = { b: "w:ovetã 2#1"', clips)


class Retake(unittest.TestCase):
    """recheck.py --retake: the items a re-take run makes again, from the re-check of the clips installed"""

    def test_the_clips_that_fail_are_held_or_missing_and_nothing_else(self):
        asked = {k: {'grade': 'g1', 'key': k, 'text': k[2:], 'kind': 'word'} for k in ('w:a', 'w:b', 'w:c', 'w:d', 'w:e', 'w:f')}
        rows = [
            {'key': 'w:a', 'file': 'tp-sound-g1.js', 'ok': True, 'lost_nasal': False, 'nasal_min': None},  # passes: kept
            {'key': 'w:b', 'file': 'tp-sound-g1.js', 'ok': False, 'lost_nasal': False, 'nasal_min': None},  # fails
            # passes, but its nasal vowel both signals find oral (ovetã heard «oveta», -7): held until a listener says
            {'key': 'w:c', 'file': 'tp-sound-g1.js', 'ok': True, 'lost_nasal': True, 'nasal_min': -7.0},
            # passes, the nasal lost by the transcript but heard by the ratio: kept
            {'key': 'w:d', 'file': 'tp-sound-g1.js', 'ok': True, 'lost_nasal': True, 'nasal_min': 0.4},
            # in two files, failing in one of them
            {'key': 'w:f', 'file': 'tp-sound-pre.js', 'ok': True, 'lost_nasal': False, 'nasal_min': None},
            {'key': 'w:f', 'file': 'tp-sound-g1.js', 'ok': False, 'lost_nasal': False, 'nasal_min': None},
            # a clip no lesson asks for any more: reported, not made again
            {'key': 'w:z', 'file': 'tp-sound-g1.js', 'unused': True, 'text': None},
        ]
        # w:e has no clip in any sound file: it is made too
        got = rc.retake(rows, asked)
        self.assertEqual([x['key'] for x in got], ['w:b', 'w:c', 'w:e', 'w:f'])
        self.assertEqual(got[0], asked['w:b'])


if __name__ == '__main__':
    unittest.main(verbosity=1)
