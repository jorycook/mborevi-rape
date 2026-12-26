# Tests the clip check of make_sound.py (judge, keep_trying) and its takes (schedule, and the takes of --exact: takes,
# done, kept, options), a g with its mark heard as g, which passes only when it sounds nasal (NasalG), the report
# recheck.py --pick writes for the takes it chooses (a run made with --exact too), the list recheck.py --retake writes
# for a re-take run, and the text recheck.py judges a key against (index: the end any grade gives it), with plain
# Python: no model, no venv. The transcripts are the ones the recognizer gave for the app's
# clips (docs: the review of the voice check), and what each must give; those of the check of a poem line's last word
# (End) are made up, on phrases the app has. It also runs unit_keys.js and inventory.js (with Node) on lessons that have
# texts and a rhyme bank: a copy of the project whose 2.º grado unit 6 is made, as the tests run, of say lines and words
# the app has in other grades; and merge_review.py, with and without --alt, on a listening page of its own. It also
# deals the project's rhyme games and checks that every wrong card they can deal has its end in every grade, a held word
# the game would deal once voiced included (WrongCards); that a page entry's id names its audio, so a mark stays with
# the take it was made on, that the page names each clip the app had before, and that it keeps a new clip's note when it
# is built again or the same audio comes back (Ids, Review, Build); that marks.py lets a held clip a listener approved
# into the app and holds a clip of the app marked «Suena mal», reads one file of marks, and takes a mark on a take whose
# key was renamed for that alternate's (Marks); and that recheck.py reports a clip a listener approved apart and never
# re-takes it (Approved). And the re-take rule's tools, takes.py and cut.py, in every part that needs no model: take t
# on make_sound.py's own schedule, the rival spellings like for like, the measures with a stand-in recognizer, the rule
# and its bar, the chosen take through recheck.py's pick, the survey of the installed clips, a key with no clip listed
# apart (TakeNumbers, Rivals, Measure, Rule, AsRun, Survey); firmness, with a stand-in that hears each of the four small
# changes as set (heard exactly under every one, the least of their margins), the candidate with the largest smallest
# margin, never the first over the bar, and what the check reads as the text never its rival (Firm); the folders a
# search writes into made when they are not there (Folders); a clip measured over rival texts given on the command line,
# from its MP3 and under the four changes, an installed clip or a listening page entry (Against); a held key (no sound
# file has its clip) with no end in the inventory made and measured with its text's last word as its end, by takes.py,
# whose chosen take's report has that end, and by cut.py, a key with no end that a sound file has a clip of still
# refused, and --pick's bar of +2 with no installed clip to beat (Held); with numpy, the four small changes and a take's
# own steps on sample arrays, and cut.py's alignment, quietest point and fades (Changes, Cut); with ffmpeg's LAME and
# scipy too, the MP3 step (Mp3). Each of those is skipped, and says so, where its library is missing.
# Usage: python3 tools/audio/test_make_sound.py
import argparse, base64, contextlib, io, json, os, re, shutil, subprocess, sys, tempfile, unicodedata, unittest
from unittest import mock

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import make_sound as ms  # noqa: E402  (only the check is loaded: the models load in main())
import recheck as rc  # noqa: E402  (likewise: the recognizer loads in Ear())
import review  # noqa: E402  (the listening page's ids)
import takes  # noqa: E402  (the re-take rule: the models load only in its main())
import cut  # noqa: E402  (cutting a word out of a phrase: likewise)
try:
    import numpy as np
except ImportError:   # a Python without numpy: the tests of waves are skipped
    np = None


def lame():
    """can this machine make an MP3 as make_sound.py makes it: numpy, scipy, and ffmpeg with LAME?"""
    try:
        import numpy, scipy.io.wavfile  # noqa: F401
    except ImportError:
        return False
    if not shutil.which('ffmpeg'):
        return False
    return 'libmp3lame' in subprocess.run(['ffmpeg', '-hide_banner', '-encoders'], capture_output=True, text=True).stdout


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
# to be written). The poem's night has rhymes (two of its words) and a bank of pairs met before (rhymeBank): a word
# 1.º grado teaches and 2.º grado does not, beside a word of an earlier 2.º grado unit. The lines 2.º grado has are
# taken from its other units, since unit 6, whatever the lessons hold for it, is replaced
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
  var mine = function (w) { return words.some(function (x) { return key(x.gn) === key(w.gn); }); };
  var oneWord = function (w) { return !w.scene && w.gn.indexOf(' ') < 0; };
  var g1only = null;
  G.g1.units.some(function (u) { return (u.nights || []).some(function (n) { return (n.words || []).some(function (w) {
    if (oneWord(w) && !inG2[key(w.gn)] && !mine(w)) { g1only = w; return true; }
    return false; }); }); });
  var earlier = G.g2.units[1].nights[0].words.filter(function (w) { return oneWord(w) && !mine(w); })[0];
  var night = function (n, text) { return { gn: 'test ' + n, es: '', words: words, say: text.lines, text: text }; };
  G.g2.units.filter(function (u) { return u.n === 6; })[0].nights = [
    night(1, { kind: 'poem', lines: [fresh[0], fresh[1], known[0]], asks: [fresh[2]], rhymes: [[words[0].gn, words[3].gn]] }),
    night(2, { kind: 'twister', lines: [fresh[3], fresh[4]], alt: [fresh[5], fresh[3]], asks: [fresh[6]],
      altAsks: [fresh[10], fresh[6], { gn: '', es: '¿Qué cocinan?' }] }),
    night(3, { kind: 'song', lines: [fresh[7], fresh[8], fresh[9], fresh[8]], asks: [{ gn: '', es: '¿A quién saluda?' }] })
  ];
  G.g2.units.filter(function (u) { return u.n === 6; })[0].nights[0].rhymeBank = [[g1only, earlier]];
  window.__fixtureLines = fresh.length;
})();
'''
DUMP = r'''
global.window = global; global.document = { addEventListener() {} }; global.navigator = {};
const P = process.argv[2];
['tp-sound.js', 'tp-course.js', 'tp-grades.js'].forEach((f) => require(require('path').resolve(P, f)));
const C = window.tpCourse;
const it = (l) => ({ gn: l.gn, key: 'w:' + C.fold(l.gn), es: l.es });
const u = window.__tpGrades.g2.units.find((x) => x.n === 6);
const inG2 = (k, n) => window.__tpGrades.g2.units.some((v) => v.n < n && (v.nights || []).some((t) => (t.words || []).some((w) => 'w:' + C.fold(w.gn) === k)));
process.stdout.write(JSON.stringify({ fresh: window.__fixtureLines, nights: u.nights.map((n) => ({ kind: n.text.kind,
  words: n.words.map(it), lines: n.text.lines.map(it), alt: (n.text.alt || []).map(it),
  asks: (n.text.asks || []).filter((a) => a.gn).map(it), unwritten: (n.text.asks || []).filter((a) => !a.gn).length,
  altAsks: (n.text.altAsks || []).filter((a) => a.gn).map(it), altUnwritten: (n.text.altAsks || []).filter((a) => !a.gn).length,
  rhymes: (n.text.rhymes || []).map((p) => p.map((gn) => it({ gn }))),
  bank: (n.rhymeBank || []).map((p) => p.map((w) => Object.assign(it(w), { earlierInG2: inG2('w:' + C.fold(w.gn), 6) }))) })) }));
'''


def read_json(path):
    with open(path, encoding='utf-8') as f:
        return json.load(f)


def read(path):
    with open(path, encoding='utf-8') as f:
        return f.read()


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
        # removed however setUpClass ends: tearDownClass does not run when it fails
        cls.addClassCleanup(shutil.rmtree, cls.tmp, True)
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

    def rhyme_words(self):
        poem = self.nights('poem')[0]
        rhymes = [w for p in poem['rhymes'] for w in p]
        bank = [w for p in poem['bank'] for w in p]
        self.assertEqual((len(rhymes), len(bank)), (2, 2))
        return poem, rhymes, bank

    def test_the_fixture_s_bank_has_a_word_new_to_the_grade_and_one_met_before(self):
        poem, rhymes, bank = self.rhyme_words()
        words = {w['key'] for w in poem['words']}
        self.assertEqual([w['earlierInG2'] for w in bank], [False, True])
        self.assertTrue(all(w['key'] not in words for w in bank))
        self.assertTrue(all(w['key'] in words for w in rhymes))

    def test_every_rhyme_word_must_end_whole_in_its_clip(self):
        # the rhyme game names them aloud: a clip whose last syllable is heard otherwise (apyka heard «apyha») teaches a
        # rhyme that does not rhyme, so each is listed with itself as its end, as a poem's line with its last word
        poem, rhymes, bank = self.rhyme_words()
        for listed in (self.inventory, self.items):
            by = {x['key']: x for x in listed}
            for w in rhymes + bank:
                x = by[w['key']]
                self.assertEqual(x['kind'], 'word', x)
                self.assertEqual(x['end'], last_word(w['gn']), x)
                self.assertEqual(sum(1 for y in listed if y['key'] == w['key']), 1)
            # the night's other words have no end in the unit's list; in the inventory, one the rhyme game can deal as a
            # wrong card beside these pairs (once every word has a clip: the deal looks ahead) has itself as its end
            for w in poem['words']:
                if w['key'] not in {r['key'] for r in rhymes}:
                    if listed is self.items:
                        self.assertNotIn('end', by[w['key']], by[w['key']])
                    else:
                        self.assertIn(by[w['key']].get('end'), (None, last_word(w['gn'])), by[w['key']])

    def test_the_bank_s_words_are_listed_for_the_grade_with_their_gloss(self):
        # a word 1.º grado teaches is in 2.º grado's sound file once the bank names it: the inventory lists it for
        # 2.º grado, so that a grade's file made from the inventory keeps it, and unit_keys.js lists it for the unit
        poem, rhymes, bank = self.rhyme_words()
        for listed in (self.inventory, self.items):
            by = {x['key']: x for x in listed}
            for w in bank:
                self.assertEqual((by[w['key']]['grade'], by[w['key']]['es']), ('g2', w['es']))

    def test_a_bank_word_met_before_keeps_its_place_and_gains_its_end(self):
        # the word of an earlier unit is listed there, once, before unit 6's own lines, and the bank gives it its end
        poem, rhymes, bank = self.rhyme_words()
        earlier = bank[1]
        keys = [x['key'] for x in self.inventory]
        self.assertLess(keys.index(earlier['key']), keys.index(poem['lines'][0]['key']))
        self.assertEqual(self.inventory[keys.index(earlier['key'])]['end'], last_word(earlier['gn']))


class Units(unittest.TestCase):
    """unit_keys.js on the app's own lessons: what each unit says, tales, stories and all"""

    def test_the_lists_of_a_grade_s_units_are_together_the_grade_s_inventory(self):
        node = lambda *a: subprocess.run(['node', *a], capture_output=True, check=True, text=True).stdout
        project = os.path.join(HERE, '..', '..', 'project')
        whole = {}
        for x in json.loads(node(os.path.join(HERE, 'inventory.js'))):
            whole.setdefault(x['grade'], {})[x['key']] = (x['text'], x['kind'], x['es'])
        # the units that are written: those with words in their nights
        units = json.loads(node('-e', '''
            global.window = global; global.document = { addEventListener() {} }; global.navigator = {};
            ['tp-sound.js', 'tp-course.js', 'tp-grades.js'].forEach((f) => require(process.argv[1] + '/' + f));
            console.log(JSON.stringify(Object.keys(window.__tpGrades).flatMap((g) => window.__tpGrades[g].units
              .filter((u) => (u.nights || []).some((n) => n.words && n.words.length)).map((u) => [g, u.n]))));
            ''', os.path.abspath(project)))
        self.assertGreaterEqual(len(units), 22)
        got = {}
        with tempfile.TemporaryDirectory() as tmp:
            for g, n in units:
                out = os.path.join(tmp, f'{g}-{n}.json')
                node(os.path.join(HERE, 'unit_keys.js'), project, g, str(n), out)
                for x in read_json(out):
                    self.assertEqual(x['grade'], g)
                    got.setdefault(g, {}).setdefault(x['key'], (x['text'], x['kind'], x['es']))
        for g in got:
            self.assertEqual(got[g], whole[g], g)
        # a tale's pages, a story of the sky's and the child's own story's lines are among them
        self.assertIn('s:karrera:7', got['g3'])
        self.assertIn('s:rape:7', got['pre'])
        self.assertIn("w:mborevi'i oho ysyrýpe", got['g3'])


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


class Exact(unittest.TestCase):
    """make_sound.py --exact (with --mp3), for a rhyme word or a tongue twister's line: a take is kept only when its MP3
    is heard exactly as its text and judge passes with its end; the takes stop at the first that is, up to --takes, and
    a clip none of whose takes is goes held. The transcripts are those the recognizer gave from the app's MP3s"""
    apyka = {'grade': 'g1', 'key': 'w:apyka', 'text': 'apyka', 'kind': 'word', 'es': 'silla', 'end': 'apyka'}
    twister = {'grade': 'g2', 'key': "w:mborevi ha mbarakaja ho'u mbeju", 'text': "Mborevi ha mbarakaja ho'u mbeju.",
               'kind': 'line', 'es': 'El tapir y el gato comen mbejú.'}

    @staticmethod
    def run_takes(item, heard, most, exact):
        """the takes of an item as a run makes them, each heard as the list says (the last one for the rest)"""
        return ms.takes(item, lambda n: heard[min(n, len(heard) - 1)], most, exact)

    def test_exact_judges_each_take_by_its_mp3(self):
        with contextlib.redirect_stderr(io.StringIO()), self.assertRaises(SystemExit):
            ms.options(['inventory.json', 'out', '--exact'])
        a = ms.options(['inventory.json', 'out', '--exact', '--mp3', '--takes', '24'])
        self.assertEqual((a.exact, a.mp3, a.takes), (True, True, 24))
        a = ms.options(['inventory.json', 'out'])
        self.assertEqual((a.exact, a.mp3, a.takes), (False, False, 6))

    def test_only_a_take_heard_exactly_with_its_end_is_kept(self):
        # the twister's line one letter off (its drilled mb heard m): within a long text's limit, so a default run keeps
        # it and is done; an --exact run is neither
        line, letters = self.twister['text'], ms.size(self.twister['text'])
        v = ms.judge(line, "mborevi ha marakaja ho'u mbeju", self.twister)
        self.assertTrue(v['ok'] and ms.done(letters, v) and ms.kept(v))
        self.assertFalse(ms.done(letters, v, exact=True) or ms.kept(v, exact=True))
        v = ms.judge(line, "mborevi ha mbarakaja ho'u mbeju", self.twister)
        self.assertTrue(ms.done(letters, v, exact=True) and ms.kept(v, exact=True))
        # the recognizer's own spelling is no fault: c for k, the acute, its spacing, a vowel's glottal onset
        for heard in ('apyka', 'ʼapyka', 'apyká', 'apyca'):
            v = ms.judge('apyka', heard, self.apyka)
            self.assertTrue(ms.done(5, v, exact=True) and ms.kept(v, exact=True), heard)
        # a last syllable heard otherwise is the fault --exact is for
        v = ms.judge('apyka', 'apyha', self.apyka)
        self.assertTrue(v['lost_end'])
        self.assertFalse(ms.kept(v, exact=True))

    def test_the_takes_stop_at_the_first_heard_exactly(self):
        verdicts, best = self.run_takes(self.apyka, ['apyha', 'apyha', 'hapyka', 'apyka', 'apyka'], 24, True)
        self.assertEqual((len(verdicts), best), (4, 3))
        self.assertTrue(ms.kept(verdicts[best], exact=True))

    def test_they_go_on_past_six_up_to_the_most(self):
        heard = ['avaʼi'] * 9 + ['avati']
        verdicts, best = self.run_takes({**self.apyka, 'key': 'w:avati', 'text': 'avati', 'end': 'avati'}, heard, 24, True)
        self.assertEqual((len(verdicts), best), (10, 9))

    def test_a_clip_with_no_take_heard_exactly_is_held_after_its_most(self):
        item = {**self.apyka, 'key': 'w:avati', 'text': 'avati', 'end': 'avati'}
        verdicts, best = self.run_takes(item, ['avaʼi'], 12, True)
        self.assertEqual(len(verdicts), 12)
        self.assertFalse(ms.kept(verdicts[best], exact=True))
        # without --exact and without its end, «ava'i» passes (one letter in five) and a run is done after three takes
        plain = {k: v for k, v in item.items() if k != 'end'}
        verdicts, best = self.run_takes(plain, ['avaʼi'], 12, False)
        self.assertEqual(len(verdicts), 3)
        self.assertTrue(ms.kept(verdicts[best]))

    def test_a_long_text_takes_until_it_is_heard_exactly(self):
        heard = ["mborevi ha marakaja ho'u mbeju", "mborevi ha marakaja ho'u meju", "mborevi ha marakaja ho'u mbeju",
                 "mborevi ha mbarakaja ho'u mbeju"]
        verdicts, best = self.run_takes(self.twister, heard, 12, True)
        self.assertEqual((len(verdicts), best), (4, 3))
        # a default run stops at the first, one letter off
        verdicts, best = self.run_takes(self.twister, heard, 6, False)
        self.assertEqual((len(verdicts), best), (1, 0))

    def test_without_exact_the_takes_are_those_of_before(self):
        # the verdicts keep_trying and done gave before --exact, through the same loop
        for text, heard, n in (('Kamby', ['hamby'], 6), ('Kamby', ['kamby'], 1), ('Tapỹi', ['tapýi'], 6),
                               ("Mbo'ehára, chepytyvõmína.", ["mbo'ehára chepytyvomína"], 6),
                               ('Jasy ombohesape tape, ha umi yvyra rogue piru omimbi.', ['jasy ombohesape tape ha umi yvyra rogue piru omimbí'], 1)):
            verdicts, best = self.run_takes({'key': 'w:x', 'text': text, 'kind': 'word'}, heard, 6, False)
            self.assertEqual(len(verdicts), n, text)


class Schedule(unittest.TestCase):
    word = {'key': 'w:pytũ', 'kind': 'word'}
    page = {'key': 's:rape:5', 'kind': 'story'}

    def test_the_first_six_takes_are_those_of_before(self):
        # the rate, seed and pause of takes 0-5 as make_sound.py made them before --takes: a default run makes the same
        # clips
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
            chosen = {e['key']: e for e in read_json(os.path.join(out, 'report.json'))}
            held = read_json(os.path.join(out, 'held.json'))
            clips = read(os.path.join(out, 'tp-sound-g1.js'))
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
            chosen = {e['key']: e for e in read_json(os.path.join(out, 'report.json'))}
            held = read_json(os.path.join(out, 'held.json'))
            clips = read(os.path.join(out, 'tp-sound-g1.js'))
        self.assertEqual(held, ['w:ovetã'])
        self.assertNotIn('"w:ovetã"', clips)
        self.assertIs(chosen['w:ovetã']['excluded'], True)
        self.assertEqual((chosen['w:ovetã']['heard'], chosen['w:ovetã']['why']), ('oveta', ['lost_nasal']))
        self.assertIn('c["w:ovetã 2"] = { b: "w:ovetã 2#1"', clips)

    def test_a_run_made_with_exact_installs_only_a_take_heard_exactly(self):
        # its report says so (exact), and the re-check holds its takes to it: a take one letter off, which the judge
        # passes, is not installed; the clip is held unless a take is heard exactly
        line = "Mborevi ha mbarakaja ho'u mbeju."
        def report(key, exact):
            r = {'grade': 'g2', 'key': key, 'text': line, 'heard': '', 'cer': 0.0, 'takes': 1, 'why': [], 'ms': 500,
                 'b64': key + '#0', 'tries': []}
            return dict(r, exact=True) if exact else r
        rows = [self.take('w:a', 0, "mborevi ha marakaja ho'u mbeju", 0.04, bad=[], ok=True, why=[]),
                self.take('w:b', 0, "mborevi ha marakaja ho'u mbeju", 0.04, bad=[], ok=True, why=[]),
                self.take('w:b', 1, "mborevi ha mbarakaja ho'u mbeju", 0),
                self.take('w:c', 0, "mborevi ha marakaja ho'u mbeju", 0.04, bad=[], ok=True, why=[])]
        with tempfile.TemporaryDirectory() as out, contextlib.redirect_stdout(io.StringIO()):
            rc.pick([report('w:a', True), report('w:b', True), report('w:c', False)], rows, out)
            chosen = {e['key']: e for e in read_json(os.path.join(out, 'report.json'))}
            held = read_json(os.path.join(out, 'held.json'))
            clips = read(os.path.join(out, 'tp-sound-g2.js'))
        self.assertEqual(held, ['w:a'])
        self.assertIs(chosen['w:a']['excluded'], True)
        self.assertIn('c["w:b"] = { b: "w:b#1"', clips)
        # a run made without it keeps the judge's own bar
        self.assertIn('c["w:c"] = { b: "w:c#0"', clips)
        self.assertTrue(chosen['w:b']['exact'])


class NasalG(unittest.TestCase):
    """a g with its mark (g̃): the recognizer mostly writes it g, so how nasal it sounds (make_sound.g_nasal) says whether
    that g is the letter heard. The numbers are those of the app's clips and of the takes made for them"""

    def test_a_g_is_that_letter_heard_only_when_it_sounds_nasal(self):
        for text, heard in (('Og̃uahẽ', 'oguahẽ'), ('Tereg̃uahẽ porãite', 'tereguahẽ porãite')):
            at = ms.judge(text, heard, None, ms.G_BAR)
            self.assertTrue(at['ok'] and at['score'] == 0 and not at['lost_nasal'], at)
            # a plain g: a letter wrong and its nasal lost, as when nothing measured it
            for g in (ms.G_BAR - 0.01, None):
                v = ms.judge(text, heard, None, g)
                self.assertTrue(v['lost_nasal'] and v['score'] > 0, v)
        # a word of six letters fails without it, whatever its other letters
        self.assertFalse(ms.judge('Og̃uahẽ', 'oguahẽ', None, -9.0)['ok'])
        self.assertFalse(ms.judge("Ko'ág̃a", "ko'ága")['ok'])

    def test_its_mark_heard_on_the_vowels_after_it_is_its_syllable_s(self):
        # heard «ko'ágã» with the g nasal: the mark is the syllable's, wherever the recognizer writes it
        self.assertEqual(ms.judge("Ko'ág̃a nde emombe'u!", "ko'ágã nde mombe'u", None, 1.08)['score'], 0)
        self.assertEqual(ms.judge('hag̃ua', 'haguã', None, 2.27)['score'], 0)
        self.assertEqual(ms.judge('hag̃ua', 'hag̃uã', None, 2.27)['score'], 0)
        # but not of any other vowel, nor of a word with no such letter, nor when the g sounds plain
        self.assertGreater(ms.judge("Ko'ág̃a", "kõ'ága", None, 1.08)['score'], 0)
        self.assertGreater(ms.judge("Ko'ág̃a ágape", "ko'ágã ágãpe", None, 1.08)['score'], 0)
        self.assertGreater(ms.judge('hag̃ua', 'haguã', None, -9.0)['score'], 0)
        # two vowels at most: a third is the next syllable's (hag̃uáicha)
        self.assertEqual(ms.judge('hag̃uáicha', 'hagũãicha', None, 2.0)['score'], 0)
        self.assertGreater(ms.judge('hag̃uáicha', 'haguaĩcha', None, 2.0)['score'], 0)

    def test_another_nasal_is_still_asked_for(self):
        v = ms.judge('Og̃uahẽ', 'oguahe', None, 0.0)
        self.assertTrue(v['lost_nasal'])
        self.assertFalse(v['ok'])

    def test_a_line_that_ends_with_it_ends_whole(self):
        end = {'end': "ko'ág̃a"}
        for heard in ("jaha ko'ága", "jaha ko'ágã", "jaha ko'ág̃a"):
            self.assertFalse(ms.judge("Jaha ko'ág̃a", heard, end, 0.5)['lost_end'], heard)
        self.assertTrue(ms.judge("Jaha ko'ág̃a", "jaha ko'ága", end, -9.0)['lost_end'])
        self.assertTrue(ms.judge("Jaha ko'ág̃a", "jaha ko'á", end, 0.5)['lost_end'])

    def test_the_texts_compared(self):
        self.assertEqual(ms.g_texts('Og̃uahẽ.'), [('og̃uahẽ', 'oguahẽ', [
            'og̃uahẽ', 'oguãhẽ', 'og̃uãhẽ', 'ogũahẽ', 'og̃ũahẽ', 'ogũãhẽ', 'og̃ũãhẽ'])])
        # one vowel after it, and two such letters in one text: each is measured with the other one plain
        two = ms.g_texts("Ha ko'ág̃a, hag̃ua")
        self.assertEqual([w for w, plain, ways in two], ["ko'ág̃a", 'hag̃ua'])
        self.assertEqual([plain for w, plain, ways in two], ["ha ko'ága hagua"] * 2)
        self.assertEqual(two[0][2], ["ha ko'ág̃a hagua", "ha ko'ágã hagua", "ha ko'ág̃ã hagua"])
        for text in ('Jagua', 'Ñandu guasu', 'Pytã', ''):
            self.assertEqual(ms.g_texts(text), [], text)

    def test_how_nasal_is_how_much_better_the_text_explains_the_sound_with_it_nasal(self):
        said = {'oguahẽ': -10.0, 'og̃uahẽ': -16.5, 'oguãhẽ': -12.36}
        got = ms.g_nasal(lambda t: said.get(t, -40.0), 'Og̃uahẽ')
        self.assertEqual(got, [{'letter': 'g̃', 'word': 'og̃uahẽ', 'llr': -2.36}])
        self.assertEqual(ms.least(got), -2.36)
        # of two, the least; none in a text without one, nor in a clip too short to say it
        self.assertEqual(ms.least([{'llr': 1.0}, {'llr': None}, {'llr': -7.0}]), -7.0)
        self.assertIsNone(ms.least(ms.g_nasal(lambda t: -1.0, 'Jagua')))
        self.assertEqual(ms.g_nasal(lambda t: float('-inf'), 'Og̃uahẽ')[0]['llr'], None)

    def test_the_takes_of_a_run_go_on_until_it_sounds_nasal(self):
        item = {'grade': 'g3', 'key': 'w:og̃uahẽ', 'text': 'og̃uahẽ', 'kind': 'word'}
        said = [('oguahẽ', -9.4), ('oguahẽ', -7.2), ('oguahẽ', -1.64), ('oguahẽ', 3.0)]
        verdicts, best = ms.takes(item, lambda n: said[n])
        self.assertEqual((len(verdicts), best), (3, 2))
        self.assertEqual([v['lost_nasal'] for v in verdicts], [True, True, False])
        # a run whose recognizer says only what it heard is judged as before: no take of these passes
        verdicts, best = ms.takes(item, lambda n: 'oguahẽ')
        self.assertEqual([v['ok'] for v in verdicts], [False] * 6)

    def test_a_take_whose_g_sounds_plain_is_not_installed(self):
        # a long text, so a letter wrong is within the judge's limit: máva raẽpa og̃uahẽta, −8.92, was let in without it
        plain = dict(lost_nasal=True, bad=[], ok=True, why=['lost_nasal'], g_min=-8.92)
        text = 'Máva raẽpa og̃uahẽta?'
        report = [{'grade': 'g3', 'key': k, 'text': text, 'heard': 'máva raẽpa oguahẽta', 'cer': 0.06, 'takes': 1,
                   'why': ['lost_nasal'], 'ms': 500, 'b64': k + '#0', 'tries': []} for k in ('w:a', 'w:b')]
        rows = [Pick.take('w:a', 0, 'máva raẽpa oguahẽta', 0.06, nasal_min=6.0, **plain),
                Pick.take('w:b', 0, 'máva raẽpa oguahẽta', 0.06, nasal_min=6.0, **plain),
                # heard right on two takes: the one whose g is the more nasal is installed, the earlier or not
                Pick.take('w:b', 1, 'máva raẽpa oguahẽta', 0, nasal_min=9.0, g_min=-5.9),
                Pick.take('w:b', 2, 'máva raẽpa oguahẽta', 0, nasal_min=6.0, g_min=-4.7),
                Pick.take('w:b', 3, 'máva raẽpa oguahẽta', 0, nasal_min=8.0, g_min=-5.0)]
        with tempfile.TemporaryDirectory() as out, contextlib.redirect_stdout(io.StringIO()):
            rc.pick(report, rows, out)
            chosen = {e['key']: e for e in read_json(os.path.join(out, 'report.json'))}
            held = read_json(os.path.join(out, 'held.json'))
            clips = read(os.path.join(out, 'tp-sound-g3.js'))
        self.assertEqual(held, ['w:a'])
        self.assertIn('c["w:b"] = { b: "w:b#2"', clips)
        self.assertEqual((chosen['w:a']['g'], chosen['w:b']['g']), (-8.92, -4.7))
        self.assertIs(chosen['w:a']['excluded'], True)

    def test_the_clip_check_measures_it_apart_from_the_nasal_vowels(self):
        # recheck.py's Ear on a clip whose transcript has a g: its verdict takes the measure, and the row says it
        class Said(rc.Ear):
            def __init__(self, scores):
                self.sr, self.scores = 16000, scores

            def decode(self, b64):
                return [0.0] * 8000

            def listen(self, w):
                return 'oguahẽ', None

            def likelihood(self, logp, text):
                return self.scores.get(text, -40.0)
        nasal = {'oguahẽ': -10.0, 'oguãhẽ': -11.64, 'og̃uahẽ': -14.0, 'og̃uahe': -30.0}
        r = Said(nasal).check('', 'og̃uahẽ')
        self.assertTrue(r['ok'] and r['score'] == 0 and not r['lost_nasal'])
        self.assertEqual((r['g_min'], r['nasal_min']), (-1.64, 16.0))
        self.assertEqual([x['letter'] for x in r['nasal']], ['ẽ'])
        r = Said(dict(nasal, **{'oguãhẽ': -19.0, 'og̃uahẽ': -18.0})).check('', 'og̃uahẽ')
        self.assertFalse(r['ok'])
        self.assertEqual((r['g_min'], r['why']), (-8.0, ['lost_nasal']))
        self.assertTrue(rc.oral(dict(r, ok=True)))
        # a text with none has no such measure
        self.assertNotIn('g_min', Said({}).check('', 'jagua'))

    def test_the_re_take_rule_s_measures_take_it_too(self):
        # takes.py, on a take and on a clip held against other texts: heard exactly when that g sounds nasal, and only then
        item = {'grade': 'g3', 'key': 'w:og̃uahẽ', 'text': 'og̃uahẽ', 'kind': 'word'}
        for least, right in ((-1.64, True), (-8.0, False)):
            said = {'oguahẽ': -10.0, 'oguãhẽ': -10.0 + least, 'og̃uahẽ': -20.0, 'oguahe': -26.0}
            r = takes.measure(FakeEar('oguahẽ', 'o', said), b'mp3', item)
            self.assertEqual((r['g'], r['exact'], r['passes']), (least, right, right))
            with changes_stood_in():
                r = takes.against(ChangingEar('oguahẽ', 'o', said), b'mp3', item, ['oguahe'])
            self.assertEqual((r['exact'], [c['exact'] for c in r['changes']]), (right, [right] * 4))
        self.assertNotIn('g', takes.measure(FakeEar("ka'i", 'k', {"ka'i": -10.0}), b'mp3', Measure.item))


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


class Asked(unittest.TestCase):
    """the text recheck.py judges each clip against: one item per key, the inventory's first, with the end any grade
    gives that key (one key, one text and one clip in every file that has it: apyka is a word of 1.º grado's house
    and the rhyme word of 2.º grado's bank, and its clip must end whole in both files)"""

    def test_an_end_given_in_any_grade_is_kept(self):
        items = [{'grade': 'g1', 'key': 'w:apyka', 'text': 'apyka', 'kind': 'word', 'es': 'silla'},
                 {'grade': 'g1', 'key': 'w:óga', 'text': 'óga', 'kind': 'word', 'es': 'casa'},
                 {'grade': 'g2', 'key': 'w:apyka', 'text': 'apyka', 'kind': 'word', 'es': 'silla', 'end': 'apyka'},
                 {'grade': 'g2', 'key': 'w:óga', 'text': 'óga', 'kind': 'word', 'es': 'casa'}]
        got = rc.index(items)
        self.assertEqual(list(got), ['w:apyka', 'w:óga'])
        self.assertEqual(got['w:apyka'], dict(items[0], end='apyka'))
        self.assertEqual(got['w:óga'], items[1])
        self.assertNotIn('end', items[0])
        # and recheck.py judges the clip of the first grade with it: «apyha» passes without its end, fails with it
        self.assertTrue(ms.judge('apyka', 'apyha')['ok'])
        self.assertFalse(ms.judge('apyka', 'apyha', got['w:apyka'])['ok'])


# the words the rhyme game deals as wrong cards on the project as it is, on every night with rhyme pairs: its rounds on
# every track (whatever its rounds set aside), the big star's rhyme question, and rhymeFoils itself for each ordered
# pair, one card or two, with pictures set aside at random (a deal can only set pictures aside: those shown before)
# inventory.js with some keys taken out of the voice index, as if they had no clip: node -e UNVOICED inventory.js KEYS
# (the voice index loaded first, so that inventory.js finds it loaded, without them)
UNVOICED = r'''
global.window = global; global.document = { addEventListener() {} }; global.navigator = {};
const inv = process.argv[1];
require(require('path').resolve(inv, '..', '..', '..', 'project', 'tp-sound.js'));
JSON.parse(process.argv[2]).forEach((k) => { if (!window.__tpVoiced[k]) throw new Error(k + ': not voiced'); delete window.__tpVoiced[k]; });
require(inv);
'''

DEAL = r'''
global.window = global; global.document = { addEventListener() {} }; global.navigator = {};
const STORE = {};
window.localStorage = { getItem: (k) => (k in STORE ? STORE[k] : null), setItem: (k, v) => { STORE[k] = String(v); },
  removeItem: (k) => { delete STORE[k]; } };
const P = process.argv[2];
['tp-sound.js', 'tp-course.js', 'tp-grades.js', 'tp-pics.js', 'tp-sky.js'].forEach((f) => require(require('path').resolve(P, f)));
const C = window.tpCourse;
const key = (w) => 'w:' + C.fold(w.gn);
const pics = [];
C.grades().forEach((g) => C.units(g.code).forEach((u) => (u.nights || []).forEach((n) => (n.words || []).forEach((w) => pics.push(w.pic || w.gn)))));
const out = {};
C.grades().forEach((g) => C.sessions(g.code).forEach((s) => {
  if (s.kind !== 'night' || !s.ready) return;
  const pairs = C.rhymePairs(s, true);
  if (!pairs.length) return;
  const rhyme = {}, dealt = {};
  pairs.forEach((p) => { rhyme[key(p.a)] = 1; rhyme[key(p.b)] = 1; });
  const add = (w) => { dealt[key(w)] = 1; };
  for (const track of ['L1', 'L2', 'BI']) {
    for (let i = 0; i < 200; i++) C.rhymeRounds(s, track, 'test' + i).forEach((r) => r.options.forEach((o) => { if (!o.right) add(o); }));
  }
  for (let i = 0; i < 300; i++) {
    const r = C.rng('test' + i);
    const q = C.rhymeQuestion(s.grade, s.unit, i % 2 === 0, 'test' + i, pics.filter(() => r() < 0.3));
    if (q && q.night === s.night) q.rhyme.others.forEach(add);
    pairs.forEach((p, j) => [[p.a, p.b], [p.b, p.a]].forEach(([cue, right], k) => {
      C.rhymeFoils(cue, right, s, 1 + (i % 2), 'test' + i + '-' + j + k, pics.filter(() => r() < 0.25)).forEach(add);
    }));
  }
  out[s.id] = { rhyme: Object.keys(rhyme).sort(), dealt: Object.keys(dealt).sort() };
}));
process.stdout.write(JSON.stringify(out));
'''


class WrongCards(unittest.TestCase):
    """The rhyme game names its wrong cards aloud, as it names its rhyme words: inventory.js gives every word it can deal
    as a wrong card (C.rhymeFoils, on any night or big star) itself as its end, in every grade that lists its key (one
    key, one clip in every sound file), so that recheck.py and a re-take run hold its clip to the whole word, its last
    syllable heard (avati heard «ava'i» passes without an end, fails with it)"""
    # the words 2.º grado's unit 6 can deal beside its rhyme pairs that are not rhyme words themselves: 32, two of them
    # (maitei, purahéi) only when a deal has set most pictures aside, and ten held on 2026-12-13, which the held clips
    # round gave clips made and judged with the end the deal's look-ahead had given them: nine at its first install
    # (chipa to tatu), and narã at its fifth pass, cut from 2.º grado unit 5's place card «Narã oĩ ajaka ryepýpe»
    UNIT6 = ['w:akaruse', 'w:avati', 'w:chepytyvõ', 'w:ejapyhy', "w:hay'use", 'w:hovy', 'w:iporã', 'w:jaguarete',
             'w:jajotopáta', "w:ka'i", 'w:kuarahy', 'w:maitei', "w:mandi'o", "w:mbo'ehára", 'w:mborevi', 'w:mokõi',
             'w:morotĩ', 'w:pakova', 'w:purahéi', 'w:ryguasu', 'w:y', 'w:óga',
             'w:chipa', 'w:guasu', 'w:jagua', 'w:jasy', 'w:kamby', 'w:kavaju', 'w:kururu', "w:so'o", 'w:tatu', 'w:narã']
    # the held words (no clip in any sound file) the game would deal as wrong cards on unit 6's first night once they
    # had a clip: the deal looks ahead, so each has its end already (in every grade that lists it), and its re-take is
    # made and judged with it (ten until 2026-12-13, narã alone until the held clips round's fifth pass, none since)
    LOOKAHEAD = []
    # the last word the deal looked ahead to: taken out of the voice index (no clip, as until the fifth pass), it keeps
    # its end, since the deal looks ahead (the inventory is the same, whichever keys have a clip), and recheck.py
    # --retake makes it again with that end
    LOOKED_AHEAD = ['w:narã']

    @classmethod
    def setUpClass(cls):
        node = lambda *a: subprocess.run(['node', *a], capture_output=True, check=True, text=True).stdout
        cls.inventory = json.loads(node(os.path.join(HERE, 'inventory.js')))
        cls.held = json.loads(node('-e', UNVOICED, os.path.join(HERE, 'inventory.js'), json.dumps(cls.LOOKED_AHEAD)))
        with tempfile.TemporaryDirectory() as d:
            write(os.path.join(d, 'deal.js'), DEAL)
            cls.nights = json.loads(node(os.path.join(d, 'deal.js'), os.path.join(HERE, '..', '..', 'project')))

    def test_every_word_dealt_as_a_wrong_card_has_its_end_in_every_grade(self):
        self.assertIn('g2u06n1', self.nights)
        for night, x in self.nights.items():
            self.assertTrue(x['dealt'], night)
            for k in x['dealt']:
                items = [y for y in self.inventory if y['key'] == k]
                self.assertTrue(items, k)
                for y in items:
                    self.assertEqual(y.get('end'), last_word(y['text']), (night, y))

    def test_unit6_s_wrong_cards_are_pinned(self):
        dealt = self.nights['g2u06n1']
        wrong = [k for k in dealt['dealt'] if k not in dealt['rhyme']]
        # the deal reaches 30 of them, narã among them since it has a clip; every one it reaches is one of the 32
        self.assertLessEqual(set(wrong), set(self.UNIT6))
        self.assertGreaterEqual(len(wrong), 30)
        self.assertIn('w:narã', wrong)
        rhyme = set(dealt['rhyme'])
        ended = sorted({y['key'] for y in self.inventory if y['grade'] == 'g2' and y.get('end') and y['kind'] == 'word'} - rhyme)
        self.assertEqual(ended, sorted(self.UNIT6 + self.LOOKAHEAD))
        # and in 1.º grado's and Preescolar's lists too (avati is 1.º grado's maize, Jajotopáta every grade's goodbye)
        for grade, k in (('g1', 'w:avati'), ('g1', "w:ka'i"), ('g1', 'w:óga'), ('pre', 'w:jajotopáta'), ('pre', 'w:hovy')):
            self.assertEqual([y.get('end') for y in self.inventory if (y['grade'], y['key']) == (grade, k)], [last_word(k[2:])], k)

    def test_a_rhyme_word_has_its_end_in_every_grade_too(self):
        # apyka is 1.º grado's chair and 2.º grado's rhyme word: one clip, held to its end in both lists
        for grade, k in (('g1', 'w:apyka'), ('g1', 'w:aranduka'), ('pre', "w:sa'yju"), ('pre', 'w:mbarakaja')):
            self.assertEqual([y.get('end') for y in self.inventory if (y['grade'], y['key']) == (grade, k)], [last_word(k[2:])], k)

    def test_the_other_words_have_no_end(self):
        # a key no rhyme game names aloud is judged as before (pira heard «ira» fails on its first letter alone, as long
        # as no deal can name it): a phrase (che akã), and words no night with rhymes deals, even with a clip (pira,
        # Preescolar's fish, and tesa, 1.º grado's eye, held until 2026-12-13, when the held clips round measured their
        # new clips with their text's last word as their end, which the inventory still does not give them)
        for grade, k in (('g1', 'w:che akã'), ('pre', 'w:pira'), ('g1', 'w:tesa')):
            items = [y for y in self.inventory if (y['grade'], y['key']) == (grade, k)]
            self.assertEqual(len(items), 1, k)
            self.assertNotIn('end', items[0])

    def test_a_held_word_the_game_would_deal_once_voiced_has_its_end_already(self):
        installed = {k for f, k, b64, n in rc.installed()}
        self.assertFalse(installed & set(self.LOOKAHEAD))
        ended = sorted({y['key'] for y in self.inventory if y.get('end') and y['kind'] == 'word' and y['key'] not in installed})
        self.assertEqual(ended, self.LOOKAHEAD)
        for k in self.LOOKAHEAD:
            items = [y for y in self.inventory if y['key'] == k]
            self.assertTrue(items, k)
            for y in items:
                self.assertEqual(y.get('end'), last_word(y['text']), y)
        # recheck.py --retake makes each again (no sound file has it) with its end: the inventory's item, as it lists it
        rows = [{'key': k, 'file': f, 'ok': True, 'lost_nasal': False, 'nasal_min': None} for f, k, b64, n in rc.installed()]
        items = {x['key']: x for x in rc.retake(rows, rc.index(self.inventory))}
        for k in self.LOOKAHEAD:
            self.assertEqual(items[k].get('end'), last_word(items[k]['text']), k)
        # the word the deal looked ahead to last has its clip now; taken out of the voice index, as if it had none, it
        # keeps its end in every grade that lists it (the deal looks ahead: the inventory is the same), and taken out of
        # the sound files too, it is held, and recheck.py --retake makes it again with that end
        self.assertLessEqual(set(self.LOOKED_AHEAD), installed)
        for k in self.LOOKED_AHEAD:
            items = [y for y in self.held if y['key'] == k]
            self.assertTrue(items, k)
            for y in items:
                self.assertEqual(y.get('end'), last_word(y['text']), y)
        self.assertEqual(self.held, self.inventory)
        rows = [r for r in rows if r['key'] not in self.LOOKED_AHEAD]
        items = {x['key']: x for x in rc.retake(rows, rc.index(self.held))}
        for k in self.LOOKED_AHEAD:
            self.assertEqual(items[k].get('end'), last_word(items[k]['text']), k)
        self.assertEqual(sorted({y['key'] for y in self.held if y.get('end') and y['kind'] == 'word'} - {r['key'] for r in rows}),
                         sorted(self.LOOKAHEAD + self.LOOKED_AHEAD))


MERGE = os.path.join(HERE, 'merge_review.py')
BUILD = os.path.join(HERE, 'build_review.py')


def entry(key, status, b64, es='', kind='word', text=None, grade='g1', **kw):
    """a page entry as the tools write it, with its key's id (a key's first clip)"""
    return dict({'id': review.key_id(key), 'grade': grade, 'kind': kind, 'key': key, 'text': text or key[2:].split('#')[0],
                 'es': es, 'heard': key[2:], 'cer': 0.0, 'status': status, 'why': [], 'ms': 700, 'b64': b64}, **kw)


class Ids(unittest.TestCase):
    """review.py: an id names one audio (a mark made on a take stays with that take)"""

    def test_a_key_s_first_clip_has_its_key_s_id_as_every_id_before(self):
        self.assertEqual(review.key_id("w:sa'yju"), 'c3ff85ea8')
        self.assertEqual(review.key_id('w:che tĩ'), 'c9abbb0c1')

    def test_a_replacing_clip_s_id_names_its_audio(self):
        import hashlib, zlib
        b64 = 'SUQzBAAAAAAA'
        self.assertEqual(review.audio_id('w:avati', b64), 'c' + format(zlib.crc32(
            ('w:avati#' + hashlib.sha1(b64.encode()).hexdigest()[:10]).encode()), '08x'))
        self.assertNotEqual(review.audio_id('w:avati', b64), review.audio_id('w:avati', b64 + 'A'))
        self.assertNotEqual(review.audio_id('w:avati', b64), review.key_id('w:avati'))

    def test_a_replaced_clip_takes_the_first_free_antes(self):
        page = [entry('w:avati', 'app', 'A'), entry('w:avati#antes', 'alt', 'B'), entry('w:óga', 'app', 'C')]
        self.assertEqual(review.spare(page, 'w:avati'), 'w:avati#antes2')
        self.assertEqual(review.spare(page, 'w:óga'), 'w:óga#antes')

    def test_a_key_s_id_goes_to_a_clip_only_if_no_page_gave_it_another_audio(self):
        # the held clips round's rebuilt page: tĩ's alternate, take 22 on the pages before, take 160 now; the page it
        # is rebuilt from has no w:tĩ#nueva, and the ledger (the ids the page has had) names the key's id with take 22
        key, ledger = 'w:tĩ#nueva', {review.key_id('w:tĩ#nueva'): review.audio('T22')}
        self.assertFalse(review.free(key, 'T160', set(), ledger))
        self.assertTrue(review.free(key, 'T22', set(), ledger))          # the same take back: its id again
        self.assertTrue(review.free(key, 'T160', set(), {}))             # a key no page has had
        self.assertFalse(review.free(key, 'T22', {review.key_id(key)}, ledger))   # an entry of the page has it
        clips = [entry('w:tĩ', 'held', 'H', 'nariz')]
        self.assertEqual(review.place(clips, dict(entry(key, 'alt', 'T160', 'nariz'), id=None), ledger), 'added')
        self.assertEqual(clips[1]['id'], review.audio_id(key, 'T160'))
        clips = [entry('w:tĩ', 'held', 'H', 'nariz')]
        review.place(clips, dict(entry(key, 'alt', 'T22', 'nariz'), id=None), ledger)
        self.assertEqual(clips[1]['id'], review.key_id(key))
        # without a ledger, as before it: the key's id whatever its audio
        clips = [entry('w:tĩ', 'held', 'H', 'nariz')]
        review.place(clips, dict(entry(key, 'alt', 'T160', 'nariz'), id=None))
        self.assertEqual(clips[1]['id'], review.key_id(key))
        # the take that had the key's id, back in the place of another take of its key: its id again, and the take it
        # replaces keeps its own; a take the ledger does not name with the key's id gets its audio's
        clips = [dict(entry(key, 'alt', 'T160', 'nariz'), id=review.audio_id(key, 'T160'))]
        self.assertEqual(review.place(clips, dict(entry(key, 'alt', 'T22', 'nariz'), id=None), ledger), 'replaced')
        self.assertEqual([(c['key'], c['id']) for c in clips], [(key, review.key_id(key)),
                                                                (key + '#antes', review.audio_id(key, 'T160'))])
        clips = [dict(entry(key, 'alt', 'T160', 'nariz'), id=review.audio_id(key, 'T160'))]
        review.place(clips, dict(entry(key, 'alt', 'T7', 'nariz'), id=None), ledger)
        self.assertEqual(clips[0]['id'], review.audio_id(key, 'T7'))
        # free is not enough for a take that replaces another: the key's id goes back only to the take the ledger names
        # with it, never to one no page gave it (with no ledger, or one that does not name it)
        for none in ({}, None):
            clips = [dict(entry(key, 'alt', 'T160', 'nariz'), id=review.audio_id(key, 'T160'))]
            self.assertTrue(review.free(key, 'T7', {c['id'] for c in clips}, none))
            self.assertFalse(review.again(key, 'T7', {c['id'] for c in clips}, none))
            self.assertEqual(review.place(clips, dict(entry(key, 'alt', 'T7', 'nariz'), id=None), none), 'replaced')
            self.assertEqual([c['id'] for c in clips], [review.audio_id(key, 'T7'), review.audio_id(key, 'T160')])

    def test_the_ledger_keeps_the_first_audio_of_each_id_one_id_a_line(self):
        ledger = {'c00000002': review.audio('B')}
        page = [entry('w:apyka', 'app', 'A'), dict(entry('w:óga', 'app', 'O'), id='c00000002')]
        self.assertEqual(review.keep_ids(ledger, page), [page[1]])           # it gives c00000002 another audio
        self.assertEqual(ledger, {'c00000002': review.audio('B'), review.key_id('w:apyka'): review.audio('A')})
        self.assertIn('c00000002 (w:óga) holds the audio ' + review.audio('O'), review.broken({'c00000002': review.audio('B')},
                                                                                              page, 'clips.json'))
        self.assertEqual(review.broken({}, page[:1], 'clips.json'), '')
        # two entries of one page with one id and two audios break it too
        self.assertTrue(review.broken({}, [page[0], dict(page[0], b64='A2')], 'clips.json'))
        tmp = tempfile.mkdtemp()
        try:
            at = os.path.join(tmp, 'clips.json')
            self.assertEqual(review.read_ledger(at), {})
            review.write_ledger(at, ledger)
            with open(os.path.join(tmp, 'ids.json'), encoding='utf-8') as fh:
                text = fh.read()
            self.assertEqual(text, '{\n' + ',\n'.join(f'"{k}": "{v}"' for k, v in sorted(ledger.items())) + '\n}\n')
            self.assertEqual(review.read_ledger(at), ledger)
        finally:
            shutil.rmtree(tmp)


class Review(unittest.TestCase):
    """merge_review.py: a run's clips on the listening page (voces/clips.json), each id naming one audio; with --alt, as
    alternates («Otra toma: no está en la app»), never in the place of the app's clip"""

    def setUp(self):
        self.tmp = tempfile.mkdtemp()
        self.addCleanup(shutil.rmtree, self.tmp, True)
        self.inv = os.path.join(self.tmp, 'inventory.json')
        write(self.inv, json.dumps([
            {'grade': 'g1', 'key': 'w:apyka', 'text': 'apyka', 'kind': 'word', 'es': 'silla'},
            {'grade': 'g1', 'key': 'w:avati', 'text': 'avati', 'kind': 'word', 'es': 'maíz'},
            {'grade': 'g1', 'key': 'w:kamby', 'text': 'kamby', 'kind': 'word', 'es': 'leche'},
            {'grade': 'g1', 'key': 'w:ñandu', 'text': 'ñandu', 'kind': 'word', 'es': 'ñandú'},
            {'grade': 'g2', 'key': 'w:mborevi ha mbarakaja ombojy mbeju', 'text': 'Mborevi ha mbarakaja ombojy mbeju.',
             'kind': 'line', 'es': 'El tapir y el gato cocinan mbejú.'}]))
        self.page = os.path.join(self.tmp, 'clips.json')
        self.before = [entry('w:kamby', 'held', 'K0', 'leche'), entry('w:apyka', 'app', 'OLD', 'silla'),
                       entry('w:avati', 'app', 'AV', 'maíz'), entry('w:avati#3', 'alt', 'T3', 'maíz'),
                       entry('w:mborevi ha mbarakaja ombojy mbeju', 'alt', 'ALT0', 'El tapir y el gato cocinan mbejú.', 'line',
                             'Mborevi ha mbarakaja ombojy mbeju.', grade='g2'),
                       entry('w:óga', 'app', 'OGA', 'casa')]
        write(self.page, json.dumps(self.before, ensure_ascii=False))
        self.ledger = self.put(self.before)

    def put(self, page):
        """a page of the test's, with the ids it has had beside it, as the repository keeps them: each id of the page
        with its audio (returned)"""
        write(self.page, json.dumps(page, ensure_ascii=False))
        ledger = {c['id']: review.audio(c['b64']) for c in page}
        write(review.ledger_of(self.page), json.dumps(ledger))
        return ledger

    def tearDown(self):
        shutil.rmtree(self.tmp)

    def merge(self, report, *args):
        rp = os.path.join(self.tmp, 'report.json')
        write(rp, json.dumps(report, ensure_ascii=False))
        out = subprocess.run([sys.executable, MERGE, rp, self.inv, self.page, *args], capture_output=True, text=True)
        page = read_json(self.page) if out.returncode == 0 else None
        return out, page

    @staticmethod
    def run_entry(key, b64, takes=1, text=None, heard=None, **kw):
        return dict({'grade': 'g1', 'key': key, 'text': text or key[2:], 'heard': heard or key[2:], 'cer': 0.0,
                     'takes': takes, 'why': [], 'ms': 650, 'b64': b64}, **kw)

    def test_a_new_clip_gets_an_id_of_its_own_and_the_one_it_replaces_keeps_its_id_beside_it(self):
        out, page = self.merge([self.run_entry('w:apyka', 'NEW', heard='apyka')])
        self.assertEqual(out.returncode, 0, out.stderr)
        keys = [c['key'] for c in page]
        new, old = page[keys.index('w:apyka')], page[keys.index('w:apyka#antes')]
        # a «Suena bien» on the old take does not approve the new one: the new clip has an id of its own
        self.assertEqual((new['b64'], new['status'], new['id']), ('NEW', 'app', review.audio_id('w:apyka', 'NEW')))
        # and the old take keeps its id, and so its marks, right after it
        self.assertEqual(keys.index('w:apyka#antes'), keys.index('w:apyka') + 1)
        self.assertEqual(old, dict(self.before[1], key='w:apyka#antes', status='alt', es='silla · la toma que la app tenía antes'))
        self.assertEqual(len(page), len(self.before) + 1)
        self.assertEqual(keys[:3], ['w:kamby', 'w:apyka', 'w:apyka#antes'])
        # made again, the next takes the next free key, with the id it had, right under the clip that replaced it (the
        # older ones below it); the note it had («toma nueva») gives way, and the two the app had are named by age
        out, page = self.merge([self.run_entry('w:apyka', 'NEWER', heard='apyka')], '--note', 'toma nueva')
        keys = [c['key'] for c in page]
        self.assertEqual(keys[:4], ['w:kamby', 'w:apyka', 'w:apyka#antes2', 'w:apyka#antes'])
        self.assertEqual([(c['b64'], c['id']) for c in page[1:4]], [
            ('NEWER', review.audio_id('w:apyka', 'NEWER')), ('NEW', review.audio_id('w:apyka', 'NEW')), ('OLD', review.key_id('w:apyka'))])
        self.assertEqual(len({c['id'] for c in page}), len(page))
        self.assertEqual([c['es'] for c in page[1:4]], ['silla · toma nueva', 'silla · la segunda toma que tuvo la app',
                                                         'silla · la primera toma que tuvo la app'])
        out, page = self.merge([self.run_entry('w:apyka', 'NEWEST', heard='apyka')])
        self.assertEqual([c['es'] for c in page[2:5]], ['silla · la tercera toma que tuvo la app',
                                                        'silla · la segunda toma que tuvo la app',
                                                        'silla · la primera toma que tuvo la app'])
        self.assertEqual([c['key'] for c in page[2:5]], ['w:apyka#antes3', 'w:apyka#antes2', 'w:apyka#antes'])

    def test_the_clips_the_app_had_are_named_by_age_up_to_the_tenth_then_by_number(self):
        clips = [entry('w:avati', 'app', 'T0', 'maíz')]
        self.assertEqual(review.place(clips, entry('w:avati', 'app', 'T1', 'maíz')), 'replaced')
        self.assertEqual([c['es'] for c in clips], ['maíz', 'maíz · la toma que la app tenía antes'])
        for n in range(2, 13):
            review.place(clips, entry('w:avati', 'app', f'T{n}', 'maíz'))
        # the newest right under the app's clip, the oldest at the bottom; each one's words follow its age
        words = [c['es'].split(' · ')[1] for c in clips[1:]]
        self.assertEqual(words[::-1], ['la primera toma que tuvo la app', 'la segunda toma que tuvo la app',
                                       'la tercera toma que tuvo la app', 'la cuarta toma que tuvo la app',
                                       'la quinta toma que tuvo la app', 'la sexta toma que tuvo la app',
                                       'la séptima toma que tuvo la app', 'la octava toma que tuvo la app',
                                       'la novena toma que tuvo la app', 'la décima toma que tuvo la app',
                                       'la toma 11.ª que tuvo la app', 'la toma 12.ª que tuvo la app'])
        self.assertEqual([c['b64'] for c in clips[1:]][::-1], [f'T{n}' for n in range(12)])
        self.assertEqual([c['key'] for c in clips[-2:]], ['w:avati#antes2', 'w:avati#antes'])

    def test_avati_s_two_old_clips_are_the_first_and_the_second(self):
        # the page as it was: both said «la toma que la app tenía antes»; a merge (here of nothing) names them by age,
        # and leaves alone a take that the app never had (#6, «otra toma nueva») and every other entry
        page = [entry('w:avati', 'app', 'CUT', 'maíz · toma nueva, recortada de la frase «avati ha kumanda» (las de antes están debajo)'),
                entry('w:avati#antes2', 'alt', 'CUT1', 'maíz · la toma que la app tenía antes'),
                entry('w:avati#antes', 'alt', 'FIRST', 'maíz · la toma que la app tenía antes'),
                entry('w:avati#6', 'alt', 'T6', 'maíz · otra toma nueva, entera: a veces se oye algo antes de la a'),
                entry('w:ka\'i', 'app', 'K1', 'mono · toma nueva (la de antes está debajo)'),
                entry('w:ka\'i#antes', 'alt', 'K0', 'mono · la toma que la app tenía antes')]
        self.put(page)
        out, got = self.merge([])
        self.assertEqual(out.returncode, 0, out.stderr)
        self.assertEqual([c['es'] for c in got], [page[0]['es'], 'maíz · la segunda toma que tuvo la app',
                                                  'maíz · la primera toma que tuvo la app', page[3]['es'], page[4]['es'], page[5]['es']])
        self.assertEqual([{k: v for k, v in c.items() if k != 'es'} for c in got], [{k: v for k, v in c.items() if k != 'es'} for c in page])

    def test_a_new_clip_stays_in_the_grade_the_page_lists_its_key_in(self):
        # a re-take's run lists mbyja under the first grade of the inventory (Preescolar); the page lists it under 1.º
        # grado: the new clip stays there, so that the clip it replaced is right under it in the same grade's list
        clips = [entry('w:mbyja', 'app', 'OLD', 'estrella', grade='g1')]
        review.place(clips, entry('w:mbyja', 'app', 'NEW', 'estrella', grade='pre'))
        self.assertEqual([(c['key'], c['grade'], c['b64']) for c in clips], [('w:mbyja', 'g1', 'NEW'), ('w:mbyja#antes', 'g1', 'OLD')])
        # a key new to the page keeps the run's grade
        review.place(clips, entry('w:jasy', 'app', 'J', 'luna', grade='pre'))
        self.assertEqual(clips[-1]['grade'], 'pre')

    def test_a_take_listed_to_compare_that_the_app_had_says_so_after_its_own_words(self):
        # sa'yju's take 3 was the app's clip when a new clip replaced it: it is not listed twice; it keeps its place and
        # its words, says after them that the app had it, and holds the id the clip had in the app (its marks there)
        es3 = "amarillo · toma 3 de 12 para el juego de rimas (sa'yju / mbeju)"
        clips = [entry("w:sa'yju", 'app', 'T3', 'amarillo'),
                 entry("w:sa'yju#1", 'alt', 'T1', "amarillo · toma 1 de 12 para el juego de rimas (sa'yju / mbeju)"),
                 entry("w:sa'yju#3", 'alt', 'T3', es3)]
        self.assertEqual(review.place(clips, entry("w:sa'yju", 'app', 'CUT', 'amarillo · toma recortada')), 'replaced')
        self.assertEqual([(c['key'], c['b64']) for c in clips], [("w:sa'yju", 'CUT'), ("w:sa'yju#1", 'T1'), ("w:sa'yju#3", 'T3')])
        self.assertEqual(clips[2]['es'], es3 + ' · la toma que la app tenía antes')
        self.assertEqual(clips[2]['id'], review.key_id("w:sa'yju"))
        self.assertEqual(clips[0]['id'], review.audio_id("w:sa'yju", 'CUT'))
        # replaced again, the cut goes right under the new clip, and the two the app had are named by age
        review.place(clips, entry("w:sa'yju", 'app', 'CUT2', 'amarillo'))
        self.assertEqual([c['key'] for c in clips], ["w:sa'yju", "w:sa'yju#antes", "w:sa'yju#1", "w:sa'yju#3"])
        self.assertEqual(clips[1]['es'], 'amarillo · la segunda toma que tuvo la app')
        self.assertEqual(clips[3]['es'], es3 + ' · la primera toma que tuvo la app')
        self.assertEqual(clips[2]['es'], "amarillo · toma 1 de 12 para el juego de rimas (sa'yju / mbeju)")

    def test_the_same_audio_keeps_its_entry(self):
        out, page = self.merge([self.run_entry('w:apyka', 'OLD', heard='apyka')])
        self.assertEqual(out.returncode, 0, out.stderr)
        self.assertEqual(len(page), len(self.before))
        self.assertEqual(page[[c['key'] for c in page].index('w:apyka')]['id'], review.key_id('w:apyka'))

    def test_a_note_after_the_gloss_stays_when_a_run_brings_the_same_audio_without_one(self):
        # a new clip's note («toma nueva, recortada de la frase …»): a run that brings the same audio again with no
        # --note keeps it; one with a --note puts that note in its place
        note = "gato · toma nueva, recortada de la frase «Ko'ã mbarakaja» (la de antes está debajo)"
        page = [entry('w:mbarakaja', 'app', 'NEW', note, grade='pre'), entry('w:mbarakaja#antes', 'alt', 'OLD',
                                                                            'gato · la toma que la app tenía antes', grade='pre')]
        self.put(page)
        write(self.inv, json.dumps([{'grade': 'pre', 'key': 'w:mbarakaja', 'text': 'mbarakaja', 'kind': 'word', 'es': 'gato'}]))
        out, got = self.merge([self.run_entry('w:mbarakaja', 'NEW', heard='mbarakaja', grade='pre', ms=700)])
        self.assertEqual(out.returncode, 0, out.stderr)
        self.assertEqual(got, page)
        out, got = self.merge([self.run_entry('w:mbarakaja', 'NEW', heard='mbarakaja', grade='pre', ms=700)], '--note', 'otra nota')
        self.assertEqual([c['es'] for c in got], ['gato · otra nota', page[1]['es']])

    def test_the_listening_page_built_again_keeps_every_entry_and_note(self):
        # the repository's own page: merge_review.py with nothing to merge (it names the old clips anew) gives it back
        # byte for byte, every note after a gloss included; and so does a run that brings each new clip of the app
        # again, the same audio with no --note
        real = os.path.join(HERE, '..', '..', 'voces', 'clips.json')
        with open(real, encoding='utf-8') as f:
            text = f.read()
        write(self.page, text)
        # with the ids the page has had beside it, which name every id of the page with its audio: it is given back
        # byte for byte too
        with open(review.ledger_of(real), encoding='utf-8') as f:
            ids = f.read()
        write(review.ledger_of(self.page), ids)
        out, got = self.merge([])
        self.assertEqual(out.returncode, 0, out.stderr)
        with open(self.page, encoding='utf-8') as f:
            self.assertEqual(f.read(), text)
        with open(review.ledger_of(self.page), encoding='utf-8') as f:
            self.assertEqual(f.read(), ids)
        noted = [c for c in json.loads(text) if c['status'] == 'app' and ' · ' in c['es']]
        self.assertGreaterEqual(len(noted), 10)
        write(self.inv, json.dumps([{'grade': c['grade'], 'key': c['key'], 'text': c['text'], 'kind': c['kind'],
                                     'es': c['es'].split(' · ')[0]} for c in noted], ensure_ascii=False))
        out, got = self.merge([self.run_entry(c['key'], c['b64'], text=c['text'], heard=c['heard'], grade=c['grade'],
                                              cer=c['cer'], why=c.get('why', []), ms=c['ms']) for c in noted])
        self.assertEqual(out.returncode, 0, out.stderr)
        by_id = {c['id']: c for c in got}
        self.assertEqual([by_id[c['id']]['es'] for c in noted], [c['es'] for c in noted])
        self.assertEqual(len(got), len(json.loads(text)))

    def test_a_key_new_to_the_page_has_its_key_s_id(self):
        out, page = self.merge([self.run_entry('w:ñandu', 'N0', heard='ñandu')])
        self.assertEqual(out.returncode, 0, out.stderr)
        got = [c for c in page if c['key'] == 'w:ñandu']
        self.assertEqual([(c['id'], c['status']) for c in got], [(review.key_id('w:ñandu'), 'app')])

    def test_a_held_clip_made_again_keeps_its_old_take_and_marks_beside_it(self):
        # a «Suena mal» on the held take must not condemn the new one, held or not
        out, page = self.merge([self.run_entry('w:kamby', 'K1', heard='hamby', excluded=True, why=['lost_first'])])
        keys = [c['key'] for c in page]
        self.assertEqual(keys[:2], ['w:kamby', 'w:kamby#antes'])
        self.assertEqual([(c['status'], c['id']) for c in page[:2]], [('held', review.audio_id('w:kamby', 'K1')),
                                                                       ('alt', review.key_id('w:kamby'))])
        self.assertEqual(page[1]['es'], 'leche · la toma retenida de antes')

    def test_an_alternate_chosen_for_the_app_brings_its_id(self):
        # take 3 was on the page to compare; a re-take installs it: its entry, and any mark on it, becomes the app's
        out, page = self.merge([self.run_entry('w:avati', 'T3', heard='avati')])
        self.assertEqual(out.returncode, 0, out.stderr)
        keys = [c['key'] for c in page]
        self.assertNotIn('w:avati#3', keys)
        app, old = page[keys.index('w:avati')], page[keys.index('w:avati#antes')]
        self.assertEqual((app['b64'], app['id'], app['status']), ('T3', review.key_id('w:avati#3'), 'app'))
        self.assertEqual((old['b64'], old['id'], old['status']), ('AV', review.key_id('w:avati'), 'alt'))
        self.assertEqual(len(page), len(self.before))

    def test_alt_puts_a_clip_beside_the_app_s_own_without_touching_it(self):
        out, page = self.merge([self.run_entry('w:apyka', 'T6', takes=6, heard='apyha', cer=0.2, why=['lost_end'])],
                               '--alt', '--note', 'otra toma')
        self.assertEqual(out.returncode, 0, out.stderr)
        keys = [c['key'] for c in page]
        self.assertEqual(len(page), len(self.before) + 1)
        alt = page[keys.index('w:apyka#6')]
        self.assertEqual(keys.index('w:apyka#6'), keys.index('w:apyka') + 1)
        self.assertEqual((alt['status'], alt['b64'], alt['heard'], alt['text'], alt['kind']), ('alt', 'T6', 'apyha', 'apyka', 'word'))
        self.assertEqual((alt['es'], alt['id']), ('silla · otra toma', review.key_id('w:apyka#6')))
        self.assertEqual(page[keys.index('w:apyka')], self.before[1])

    def test_alt_names_each_take_by_its_number_or_its_tag(self):
        out, page = self.merge([self.run_entry('w:avati', 'T5', takes=5, heard='avati'),
                                self.run_entry('w:avati', 'T7', takes=7, heard='avati')], '--alt')
        self.assertEqual(out.returncode, 0, out.stderr)
        keys = [c['key'] for c in page]
        self.assertEqual(keys[keys.index('w:avati'):keys.index('w:avati') + 4], ['w:avati', 'w:avati#3', 'w:avati#5', 'w:avati#7'])
        self.assertEqual([page[keys.index(k)]['status'] for k in ('w:avati', 'w:avati#5', 'w:avati#7')], ['app', 'alt', 'alt'])
        self.assertEqual(page[keys.index('w:avati#5')]['es'], 'maíz')
        out, page = self.merge([self.run_entry('w:avati', 'CUT', heard='avati')], '--alt', '--tag', 'corte')
        self.assertIn('w:avati#corte', [c['key'] for c in page])

    def test_an_alternate_line_made_again_stays_an_alternate(self):
        # its key is not in the app: it keeps it, in the place of the alternate it replaces, which stays beside it with
        # its id (without --alt it would be put in the app)
        key = 'w:mborevi ha mbarakaja ombojy mbeju'
        out, page = self.merge([self.run_entry(key, 'ALT1', text='Mborevi ha mbarakaja ombojy mbeju.')], '--alt')
        self.assertEqual(out.returncode, 0, out.stderr)
        alt = [c for c in page if c['key'].startswith(key)]
        self.assertEqual([(c['key'], c['status'], c['b64'], c['id']) for c in alt], [
            (key, 'alt', 'ALT1', review.audio_id(key, 'ALT1')), (key + '#antes', 'alt', 'ALT0', review.key_id(key))])
        self.assertEqual(len(page), len(self.before) + 1)

    def test_a_held_take_merged_as_an_alternate_is_an_alternate(self):
        out, page = self.merge([self.run_entry('w:avati', 'H', takes=12, heard="ava'i", excluded=True)], '--alt')
        self.assertEqual([c['status'] for c in page if c['key'] == 'w:avati#12'], ['alt'])

    def test_a_tag_needs_alt(self):
        out, page = self.merge([self.run_entry('w:apyka', 'NEW')], '--tag', 'antes')
        self.assertNotEqual(out.returncode, 0)
        self.assertEqual(read_json(self.page), self.before)

    def test_the_ledger_gets_the_ids_of_the_page_written(self):
        out, page = self.merge([self.run_entry('w:apyka', 'NEW', heard='apyka')])
        self.assertEqual(out.returncode, 0, out.stderr)
        self.assertEqual(read_json(review.ledger_of(self.page)), {c['id']: review.audio(c['b64']) for c in page})
        # a page made again from an older one keeps them all: the ledger only grows
        write(self.page, json.dumps(self.before, ensure_ascii=False))
        out, page = self.merge([])
        self.assertEqual(out.returncode, 0, out.stderr)
        self.assertIn(review.audio_id('w:apyka', 'NEW'), read_json(review.ledger_of(self.page)))

    def test_an_alternate_whose_take_changed_gets_its_audio_s_id(self):
        # the held clips round's case: each pass rebuilt the page from the round's base, with the alternates of the
        # held keys put on it again; tĩ's went from one take to another, and must not keep the id of the one before
        ledger = dict(self.ledger, **{review.key_id('w:kamby#nueva'): review.audio('T22')})
        write(review.ledger_of(self.page), json.dumps(ledger))
        out, page = self.merge([self.run_entry('w:kamby', 'T160', heard='kamby')], '--alt', '--tag', 'nueva')
        self.assertEqual(out.returncode, 0, out.stderr)
        alt = [c for c in page if c['key'] == 'w:kamby#nueva']
        self.assertEqual([(c['b64'], c['id']) for c in alt], [('T160', review.audio_id('w:kamby#nueva', 'T160'))])
        ledger = read_json(review.ledger_of(self.page))
        self.assertEqual(ledger[review.key_id('w:kamby#nueva')], review.audio('T22'))
        self.assertEqual(ledger[review.audio_id('w:kamby#nueva', 'T160')], review.audio('T160'))

    def test_a_page_that_gives_an_id_another_audio_is_not_written(self):
        # the ledger says apyka's id named another take before: the page that gives it to «OLD» breaks the rule, and
        # neither the page nor the ledger is written
        ledger = json.dumps(dict(self.ledger, **{review.key_id('w:apyka'): review.audio('EARLIER')}))
        write(review.ledger_of(self.page), ledger)
        out, page = self.merge([self.run_entry('w:ñandu', 'N0', heard='ñandu')])
        self.assertNotEqual(out.returncode, 0)
        self.assertIn(review.key_id('w:apyka') + ' (w:apyka) holds the audio ' + review.audio('OLD'), out.stderr)
        self.assertEqual(read_json(self.page), self.before)
        with open(review.ledger_of(self.page), encoding='utf-8') as f:
            self.assertEqual(f.read(), ledger)

    def test_a_merged_page_that_would_give_an_id_another_audio_is_not_written(self):
        # the page that is there is the ledger's, but the page merged would give an id it names with another audio (a
        # ledger that names the id of NEW's audio with another: it cannot be, but the merge must still refuse it)
        ledger = json.dumps(dict(self.ledger, **{review.audio_id('w:apyka', 'NEW'): review.audio('OTHER')}))
        write(review.ledger_of(self.page), ledger)
        out, page = self.merge([self.run_entry('w:apyka', 'NEW', heard='apyka')])
        self.assertNotEqual(out.returncode, 0)
        self.assertIn(review.audio_id('w:apyka', 'NEW') + ' (w:apyka) holds the audio ' + review.audio('NEW'),
                      out.stderr)
        self.assertEqual(read_json(self.page), self.before)
        with open(review.ledger_of(self.page), encoding='utf-8') as f:
            self.assertEqual(f.read(), ledger)

    def test_a_page_whose_ids_the_ledger_lacks_is_not_changed_unless_they_are_taken_in(self):
        # no ledger beside the page (lost, or never made): one started from the page alone would not know the ids the
        # pages before it gave, so nothing is written, and no ledger made, unless --record-page takes the page's in
        os.remove(review.ledger_of(self.page))
        out, page = self.merge([self.run_entry('w:ñandu', 'N0', heard='ñandu')])
        self.assertNotEqual(out.returncode, 0)
        self.assertIn('there is no ids.json beside it', out.stderr)
        self.assertEqual(read_json(self.page), self.before)
        self.assertFalse(os.path.exists(review.ledger_of(self.page)))
        # an empty page with no ledger is refused too: its first clip would get its key's id whatever a page before
        # gave that id
        write(self.page, '[]')
        out, page = self.merge([self.run_entry('w:ñandu', 'N0', heard='ñandu')])
        self.assertNotEqual(out.returncode, 0)
        self.assertIn('there is no ids.json beside it', out.stderr)
        self.assertEqual(read_json(self.page), [])
        self.assertFalse(os.path.exists(review.ledger_of(self.page)))
        out, page = self.merge([self.run_entry('w:ñandu', 'N0', heard='ñandu')], '--record-page')
        self.assertEqual(out.returncode, 0, out.stderr)
        self.assertEqual(read_json(review.ledger_of(self.page)), {c['id']: review.audio(c['b64']) for c in page})
        write(self.page, json.dumps(self.before, ensure_ascii=False))
        os.remove(review.ledger_of(self.page))
        # a ledger that lacks one id of the page is not the page's either
        lacking = dict(self.ledger)
        del lacking[review.key_id('w:óga')]
        write(review.ledger_of(self.page), json.dumps(lacking))
        out, page = self.merge([self.run_entry('w:ñandu', 'N0', heard='ñandu')])
        self.assertNotEqual(out.returncode, 0)
        self.assertIn(f"1 of its {len(self.before)} ids are not in ids.json beside it ({review.key_id('w:óga')})",
                      out.stderr)
        self.assertEqual(read_json(self.page), self.before)
        self.assertEqual(read_json(review.ledger_of(self.page)), lacking)
        # taken in, as the page gives them
        out, page = self.merge([self.run_entry('w:ñandu', 'N0', heard='ñandu')], '--record-page')
        self.assertEqual(out.returncode, 0, out.stderr)
        self.assertEqual(read_json(review.ledger_of(self.page)), {c['id']: review.audio(c['b64']) for c in page})
        os.remove(review.ledger_of(self.page))
        out, page = self.merge([], '--record-page')
        self.assertEqual(out.returncode, 0, out.stderr)
        self.assertEqual(read_json(review.ledger_of(self.page)), {c['id']: review.audio(c['b64']) for c in page})

    def test_no_page_yet_with_no_ledger_is_refused_unless_it_is_started(self):
        # no page and no ledger: the first clip would get its key's id whatever a page before gave that id, so nothing
        # is written (and the tool says why, not a traceback) unless --record-page starts the page and its ledger
        os.remove(self.page)
        os.remove(review.ledger_of(self.page))
        out, page = self.merge([self.run_entry('w:ñandu', 'N0', heard='ñandu')])
        self.assertNotEqual(out.returncode, 0)
        self.assertIn('there is no ids.json beside it', out.stderr)
        self.assertNotIn('Traceback', out.stderr)
        self.assertFalse(os.path.exists(self.page))
        self.assertFalse(os.path.exists(review.ledger_of(self.page)))
        out, page = self.merge([self.run_entry('w:ñandu', 'N0', heard='ñandu')], '--record-page')
        self.assertEqual(out.returncode, 0, out.stderr)
        self.assertEqual([c['key'] for c in page], ['w:ñandu'])
        self.assertEqual(read_json(review.ledger_of(self.page)), {c['id']: review.audio(c['b64']) for c in page})

    def test_a_lost_page_beside_its_ledger_is_not_started_again(self):
        # the page gone, the ledger with its ids still beside it: the page is lost (git gives it back), and one started
        # again would hold only this run's clips, so nothing is written, with --record-page or without
        os.remove(self.page)
        for more in ([], ['--record-page']):
            out, page = self.merge([self.run_entry('w:ñandu', 'N0', heard='ñandu')], *more)
            self.assertNotEqual(out.returncode, 0)
            self.assertIn(f'not there, and {len(self.ledger)} ids are in the ledger beside it: the page is lost', out.stderr)
            self.assertNotIn('Traceback', out.stderr)
            self.assertFalse(os.path.exists(self.page))
            self.assertEqual(read_json(review.ledger_of(self.page)), self.ledger)

    def test_an_emptied_page_beside_its_ledger_is_not_started_again(self):
        # the page emptied ([]), its ledger's ids still beside it: lost as much as one that is not there; a ledger of
        # one id says so in the singular
        write(self.page, '[]')
        for more in ([], ['--record-page']):
            out, page = self.merge([self.run_entry('w:ñandu', 'N0', heard='ñandu')], *more)
            self.assertNotEqual(out.returncode, 0)
            self.assertIn(f'empty, and {len(self.ledger)} ids are in the ledger beside it: the page is lost', out.stderr)
            self.assertNotIn('Traceback', out.stderr)
            self.assertEqual(read_json(self.page), [])
            self.assertEqual(read_json(review.ledger_of(self.page)), self.ledger)
        one = dict(list(self.ledger.items())[:1])
        write(review.ledger_of(self.page), json.dumps(one))
        out, page = self.merge([self.run_entry('w:ñandu', 'N0', heard='ñandu')])
        self.assertIn('empty, and 1 id is in the ledger beside it', out.stderr)
        self.assertEqual(read_json(review.ledger_of(self.page)), one)

    def test_a_page_or_a_ledger_that_is_not_one_is_refused(self):
        # a page that is not JSON, not a list, or with an entry that is not one (its key, id, audio and status), and a
        # ledger that is not JSON or not a map of ids to audios: refused by name, with --record-page or without, by
        # merge_review.py and build_review.py alike, nothing written (no traceback)
        ledger = read_json(review.ledger_of(self.page))
        rp = os.path.join(self.tmp, 'report.json')
        write(rp, json.dumps([self.run_entry('w:apyka', 'NEW', heard='apyka')], ensure_ascii=False))
        good = {'key': 'w:apyka', 'id': 'c1', 'b64': 'A', 'status': 'app'}
        entries = [json.dumps([{k: v for k, v in good.items() if k != gone}]) for gone in good]
        entries += [json.dumps([dict(good, **{k: 1})]) for k in good] + [json.dumps([good, None])]
        for page, said in ([('null', 'not a list of entries (its JSON is null)'), ('{}', 'not a list of entries (its JSON is an object)'),
                            ('"x"', 'not a list of entries (its JSON is a string)'), ('[1]', 'its entry 0 is not an entry of the page'),
                            ('not json', 'not JSON that can be read ('), ('', 'not JSON that can be read ('),
                            ('[' * 100000 + ']' * 100000, 'not JSON that can be read (')]
                           + [(e, 'is not an entry of the page') for e in entries]):
            for tool in (MERGE, BUILD):
                for more in ([], ['--record-page']):
                    write(self.page, page)
                    out = subprocess.run([sys.executable, tool, rp, self.inv, self.page, *more], capture_output=True, text=True)
                    self.assertNotEqual(out.returncode, 0, (page, tool))
                    self.assertIn(said, out.stderr)
                    self.assertIn('nothing written', out.stderr)
                    self.assertNotIn('Traceback', out.stderr)
                    with open(self.page, encoding='utf-8') as fh:
                        self.assertEqual(fh.read(), page)
                    self.assertEqual(read_json(review.ledger_of(self.page)), ledger)
        write(self.page, json.dumps(self.before, ensure_ascii=False))
        for bad_ledger, said in (('not json', 'not JSON that can be read ('), ('[]', 'not a ledger'), ('{"c1": 1}', 'not a ledger'),
                                 ('{"c1": {"a": 1}}', 'not a ledger'), ('{"a":' * 100000 + '1' + '}' * 100000, 'not JSON that can be read (')):
            write(review.ledger_of(self.page), bad_ledger)
            for tool in (MERGE, BUILD):
                for more in ([], ['--record-page']):
                    out = subprocess.run([sys.executable, tool, rp, self.inv, self.page, *more], capture_output=True, text=True)
                    self.assertNotEqual(out.returncode, 0, (bad_ledger[:20], tool))
                    self.assertIn(said, out.stderr)
                    self.assertNotIn('Traceback', out.stderr)
                    self.assertEqual(read_json(self.page), self.before)
                    with open(review.ledger_of(self.page), encoding='utf-8') as fh:
                        self.assertEqual(fh.read(), bad_ledger)


class Build(unittest.TestCase):
    """build_review.py: a page built from a run's report; built again over the page that is there, its ids still name
    one audio each"""

    def setUp(self):
        self.tmp = tempfile.mkdtemp()
        self.addCleanup(shutil.rmtree, self.tmp, True)
        self.inv = os.path.join(self.tmp, 'inventory.json')
        write(self.inv, json.dumps([{'grade': 'g1', 'key': k, 'text': k[2:], 'kind': 'word', 'es': es}
                                    for k, es in (('w:apyka', 'silla'), ('w:avati', 'maíz'), ('w:kamby', 'leche'))]))
        self.page = os.path.join(self.tmp, 'clips.json')
        self.rp = os.path.join(self.tmp, 'report.json')
        # the ledger beside a page not built yet: no ids (the repository keeps one beside its page)
        write(review.ledger_of(self.page), '{}')

    def tearDown(self):
        shutil.rmtree(self.tmp)

    def built(self, report, *args):
        write(self.rp, json.dumps(report, ensure_ascii=False))
        return subprocess.run([sys.executable, BUILD, self.rp, self.inv, self.page, *args], capture_output=True,
                              text=True)

    def build(self, report, *args):
        out = self.built(report, *args)
        self.assertEqual(out.returncode, 0, out.stderr)
        return read_json(self.page)

    def files(self):
        """the page and the ledger beside it, as bytes (None for one that is not there)"""
        def read(p):
            if not os.path.exists(p):
                return None
            with open(p, 'rb') as fh:
                return fh.read()
        return read(self.page), read(review.ledger_of(self.page))

    @staticmethod
    def run_entry(key, b64, **kw):
        return dict({'grade': 'g1', 'key': key, 'text': key[2:], 'heard': key[2:], 'cer': 0.0, 'takes': 1, 'why': [], 'ms': 650,
                     'b64': b64}, **kw)

    def test_a_first_page_gives_each_entry_its_key_s_id_the_held_first(self):
        page = self.build([self.run_entry('w:apyka', 'A'), self.run_entry('w:kamby', 'K', excluded=True, heard='hamby')])
        self.assertEqual([(c['key'], c['status'], c['id']) for c in page], [
            ('w:kamby', 'held', review.key_id('w:kamby')), ('w:apyka', 'app', review.key_id('w:apyka'))])

    def test_the_clips_of_every_grade_in_the_lessons_order(self):
        # a grade written later (3.º grado, and on to 9.º) is built like the ones before it, in the lessons' order
        page = self.build([self.run_entry(f'w:{g}', g, grade=g) for g in ('ui', 'g9', 'g3', 'pre', 'g2')])
        self.assertEqual([c['grade'] for c in page], ['pre', 'g2', 'g3', 'g9', 'ui'])

    def test_built_again_the_same_audio_keeps_its_id_and_a_replaced_clip_stays_with_its_id(self):
        self.build([self.run_entry('w:apyka', 'A'), self.run_entry('w:avati', 'V')])
        page = self.build([self.run_entry('w:apyka', 'A'), self.run_entry('w:avati', 'V2')])
        self.assertEqual([(c['key'], c['status'], c['b64'], c['id']) for c in page], [
            ('w:apyka', 'app', 'A', review.key_id('w:apyka')),
            ('w:avati', 'app', 'V2', review.audio_id('w:avati', 'V2')),
            ('w:avati#antes', 'alt', 'V', review.key_id('w:avati'))])
        self.assertEqual(page[2]['es'], 'maíz · la toma que la app tenía antes')

    def test_built_again_a_key_whose_id_named_another_audio_gets_its_audio_s_id(self):
        # kamby left the page, and comes back with another take: its key's id named the take before it
        self.build([self.run_entry('w:apyka', 'A'), self.run_entry('w:kamby', 'K0')])
        self.build([self.run_entry('w:apyka', 'A')])
        page = self.build([self.run_entry('w:apyka', 'A'), self.run_entry('w:kamby', 'K1')])
        self.assertEqual([(c['key'], c['id']) for c in page], [('w:apyka', review.key_id('w:apyka')),
                                                               ('w:kamby', review.audio_id('w:kamby', 'K1'))])
        # the take that had the key's id, back: it has it again (and so its marks), the one it replaces beside it
        page = self.build([self.run_entry('w:apyka', 'A'), self.run_entry('w:kamby', 'K0')])
        self.assertEqual([(c['key'], c['b64'], c['id']) for c in page[1:]], [
            ('w:kamby', 'K0', review.key_id('w:kamby')), ('w:kamby#antes', 'K1', review.audio_id('w:kamby', 'K1'))])
        self.assertEqual(read_json(review.ledger_of(self.page)), {
            review.key_id('w:apyka'): review.audio('A'), review.key_id('w:kamby'): review.audio('K0'),
            review.audio_id('w:kamby', 'K1'): review.audio('K1')})

    def test_built_over_a_page_whose_ids_the_ledger_lacks_nothing_is_written_unless_they_are_taken_in(self):
        # the ledger is gone: a build that leaves kamby out would lose its id, which named K0, and a later build would
        # give it to K1; so nothing is written unless --record-page takes the page's ids in, kamby's with them
        self.build([self.run_entry('w:apyka', 'A'), self.run_entry('w:kamby', 'K0')])
        os.remove(review.ledger_of(self.page))
        before = self.files()
        out = self.built([self.run_entry('w:apyka', 'A')])
        self.assertNotEqual(out.returncode, 0)
        self.assertIn('there is no ids.json beside it', out.stderr)
        self.assertEqual(self.files(), before)
        # a ledger that lacks kamby's id is not the page's either
        write(review.ledger_of(self.page), json.dumps({review.key_id('w:apyka'): review.audio('A')}))
        before = self.files()
        out = self.built([self.run_entry('w:apyka', 'A')])
        self.assertNotEqual(out.returncode, 0)
        self.assertIn(f"1 of its 2 ids are not in ids.json beside it ({review.key_id('w:kamby')})", out.stderr)
        self.assertEqual(self.files(), before)
        self.build([self.run_entry('w:apyka', 'A')], '--record-page')
        self.assertEqual(read_json(review.ledger_of(self.page)), {review.key_id('w:apyka'): review.audio('A'),
                                                                  review.key_id('w:kamby'): review.audio('K0')})
        page = self.build([self.run_entry('w:apyka', 'A'), self.run_entry('w:kamby', 'K1')])
        self.assertEqual([(c['key'], c['id']) for c in page], [('w:apyka', review.key_id('w:apyka')),
                                                               ('w:kamby', review.audio_id('w:kamby', 'K1'))])

    def test_built_over_a_page_the_ledger_gives_another_audio_nothing_is_written(self):
        self.build([self.run_entry('w:apyka', 'A')])
        write(review.ledger_of(self.page), json.dumps({review.key_id('w:apyka'): review.audio('EARLIER')}))
        before = self.files()
        out = self.built([self.run_entry('w:apyka', 'A'), self.run_entry('w:kamby', 'K')])
        self.assertNotEqual(out.returncode, 0)
        self.assertIn(review.key_id('w:apyka') + ' (w:apyka) holds the audio ' + review.audio('A'), out.stderr)
        self.assertEqual(self.files(), before)
        # --record-page takes in only the ids the ledger lacks: it never gives one another audio
        out = self.built([self.run_entry('w:apyka', 'A')], '--record-page')
        self.assertNotEqual(out.returncode, 0)
        self.assertEqual(self.files(), before)

    def test_a_first_build_with_no_ledger_is_refused_unless_it_is_started(self):
        # no page and no ledger: a first build would give every key its key's id whatever a page before gave it
        os.remove(review.ledger_of(self.page))
        out = self.built([self.run_entry('w:apyka', 'A')])
        self.assertNotEqual(out.returncode, 0)
        self.assertIn('there is no ids.json beside it', out.stderr)
        self.assertEqual(self.files(), (None, None))
        page = self.build([self.run_entry('w:apyka', 'A')], '--record-page')
        self.assertEqual(read_json(review.ledger_of(self.page)), {c['id']: review.audio(c['b64']) for c in page})

    def test_built_over_a_page_the_ledger_contradicts_where_the_build_leaves_the_entry_out_nothing_is_written(self):
        # kamby's entry, which the ledger names with another audio, is not in the report: the build would leave it out,
        # and so write a page the ledger does not contradict; the page that is there does, so nothing is written
        self.build([self.run_entry('w:apyka', 'A'), self.run_entry('w:kamby', 'K0')])
        write(review.ledger_of(self.page), json.dumps({review.key_id('w:apyka'): review.audio('A'),
                                                       review.key_id('w:kamby'): review.audio('EARLIER')}))
        before = self.files()
        for args in ((), ('--record-page',)):
            out = self.built([self.run_entry('w:apyka', 'A')], *args)
            self.assertNotEqual(out.returncode, 0)
            self.assertIn(review.key_id('w:kamby') + ' (w:kamby) holds the audio ' + review.audio('K0'), out.stderr)
            self.assertEqual(self.files(), before)

    def test_a_built_page_that_would_give_an_id_another_audio_is_not_written(self):
        # the page that is there is the ledger's, but the page built would give an id it names with another audio (a
        # ledger that names the id of K1's audio with another: it cannot be, but the build must still refuse it)
        self.build([self.run_entry('w:apyka', 'A')])
        write(review.ledger_of(self.page), json.dumps({
            review.key_id('w:apyka'): review.audio('A'), review.key_id('w:kamby'): review.audio('K0'),
            review.audio_id('w:kamby', 'K1'): review.audio('OTHER')}))
        before = self.files()
        out = self.built([self.run_entry('w:apyka', 'A'), self.run_entry('w:kamby', 'K1')])
        self.assertNotEqual(out.returncode, 0)
        self.assertIn(review.audio_id('w:kamby', 'K1') + ' (w:kamby) holds the audio ' + review.audio('K1'), out.stderr)
        self.assertEqual(self.files(), before)


MARKS = os.path.join(HERE, 'marks.py')


class Marks(unittest.TestCase):
    """marks.py: the listening page's marks applied to the app, on a project of its own (two grades' sound files, the
    voice index, a page): a held clip marked «Suena bien» enters the app in every grade that asks for its key, a clip of
    the app marked «Suena mal» is held, an alternate marked «Suena bien» is only reported, and so is a mark with no
    entry; dry unless --apply"""
    HEAD = ('/* Mborevi Rape: the sound of one grade ({g}), {n} clips. synthetic */\n(function () {{\n'
            '  var c = window.__tpClips = window.__tpClips || {{}};\n')

    def setUp(self):
        self.tmp = tempfile.mkdtemp()
        self.addCleanup(shutil.rmtree, self.tmp, True)
        tools = os.path.join(self.tmp, 'tools', 'audio')
        os.makedirs(tools)
        # the tools work on the project next to their own folder: copies of them, on a project of this test's own
        for f in ('marks.py', 'review.py', 'merge_clips.py', 'swap_clips.py', 'voiced.js'):
            shutil.copy(os.path.join(HERE, f), tools)
        self.project = os.path.join(self.tmp, 'project')
        os.makedirs(self.project)
        self.clips = {'pre': {'w:pira': 'UElSQQ==', 'w:kururu': 'S1VSVQ=='}, 'g1': {'w:pira': 'UElSQQ==', 'w:tesa': 'VEVTQQ=='}}
        for g, cs in self.clips.items():
            write(self.sound(g), self.HEAD.format(g=g, n=len(cs)) + ''.join(
                f'  c[{json.dumps(k, ensure_ascii=False)}] = {{ b: "{b}", ms: 600, kind: "synthetic" }};\n' for k, b in cs.items())
                + '})();\n')
        write(os.path.join(self.project, 'tp-sound.js'), 'window.__tpSoundFiles = window.__tpSoundFiles || [];\n'
              'window.__tpSoundVoices = window.__tpSoundVoices || {};\n')
        subprocess.run(['node', os.path.join(tools, 'voiced.js')], check=True, capture_output=True)
        self.inv = os.path.join(self.tmp, 'inventory.json')
        write(self.inv, json.dumps([
            {'grade': 'pre', 'key': 'w:che tĩ', 'text': 'Che tĩ', 'kind': 'word', 'es': 'Mi nariz'},
            {'grade': 'g1', 'key': 'w:che tĩ', 'text': 'Che tĩ', 'kind': 'word', 'es': 'Mi nariz'},
            {'grade': 'pre', 'key': 'w:pira', 'text': 'pira', 'kind': 'word', 'es': 'pez'},
            {'grade': 'g1', 'key': 'w:pira', 'text': 'pira', 'kind': 'word', 'es': 'pez'},
            {'grade': 'pre', 'key': 'w:kururu', 'text': 'kururu', 'kind': 'word', 'es': 'sapo'},
            {'grade': 'g1', 'key': 'w:tesa', 'text': 'tesa', 'kind': 'word', 'es': 'ojo'},
            {'grade': 'pre', 'key': 'w:jasy', 'text': 'jasy', 'kind': 'word', 'es': 'luna'}], ensure_ascii=False))
        self.page = os.path.join(self.tmp, 'voces', 'clips.json')
        os.makedirs(os.path.dirname(self.page))
        self.before = [entry('w:che tĩ', 'held', 'Q0hFVEk=', 'Mi nariz', grade='pre', heard='chete', why=['lost_nasal']),
                       entry('w:jasy', 'held', 'SkFTWQ==', 'luna', grade='pre', heard='hasy', why=['lost_first']),
                       entry('w:pira', 'app', 'UElSQQ==', 'pez', grade='pre'),
                       entry('w:kururu', 'app', 'S1VSVQ==', 'sapo', grade='pre'),
                       entry('w:tesa', 'app', 'VEVTQQ==', 'ojo'),
                       entry('w:tesa#antes', 'alt', 'T0xE', 'ojo · la toma que la app tenía antes')]
        write(self.page, json.dumps(self.before, ensure_ascii=False))
        self.marks = os.path.join(self.tmp, 'marks')
        os.makedirs(self.marks)
        self.voiced0 = self.voiced()

    def tearDown(self):
        shutil.rmtree(self.tmp)

    def sound(self, g):
        return os.path.join(self.project, f'tp-sound-{g}.js')

    def voiced(self):
        src = read(os.path.join(self.project, 'tp-sound.js'))
        return json.loads(re.search(r'^window\.__tpVoiced = window\.__tpVoiced \|\| (.*);$', src, re.M).group(1))

    def files(self):
        out = {}
        for g in self.clips:
            src = read(self.sound(g))
            out[g] = dict(re.findall(r'^  c\[(".*?")\] = \{ b: "(.*)", ms: \d+', src, re.M))
            out[g] = {json.loads(k): v for k, v in out[g].items()}
            out[g + ' header'] = re.search(r'\((\w+)\), (\d+) clips', src).group(2)
        return out

    def mark(self, key, verdict, note='', listed=False):
        """a mark as the page saves it, exported as the database lists it (listed) or as its data in a file named by its id"""
        c = next(x for x in self.before if x['key'] == key)
        data = {'verdict': verdict, 'note': note, 'grade': c['grade'], 'key': key, 'text': c['text'], 'at': '2026-12-03T15:57:18.549Z'}
        doc = {'id': c['id'], 'data': data, 'version': 1, 'updatedAt': '2026-12-03T15:57:18.549Z'} if listed else data
        write(os.path.join(self.marks, c['id'] + '.json'), json.dumps(doc, ensure_ascii=False))

    def marks_py(self, *args, code=0, source=None):
        out = subprocess.run([sys.executable, os.path.join(self.tmp, 'tools', 'audio', 'marks.py'), source or self.marks, '--page',
                              self.page, '--inventory', self.inv, *args], capture_output=True, text=True)
        self.assertEqual(out.returncode, code, out.stdout + out.stderr)
        return out.stdout

    def test_a_page_that_is_not_one_or_not_there_is_refused(self):
        # dry or --apply, marks.py writes nothing over a page that is not one (review.read_page) or none at all: the
        # sound files, the index and the page stay as they were
        self.mark('w:che tĩ', 'ok')
        files = self.files()
        for page in ('null', '{}', '[1]', 'not json', json.dumps([{'key': 'w:che tĩ', 'id': 'c1', 'status': 'held'}]),
                     json.dumps([dict(self.before[0], id=None)] + self.before[1:])):
            for more in ([], ['--apply']):
                write(self.page, page)
                out = subprocess.run([sys.executable, os.path.join(self.tmp, 'tools', 'audio', 'marks.py'), self.marks, '--page', self.page,
                                      '--inventory', self.inv, *more], capture_output=True, text=True)
                self.assertNotEqual(out.returncode, 0, page[:40])
                self.assertIn('nothing written', out.stderr)
                self.assertNotIn('Traceback', out.stderr)
                self.assertEqual(read(self.page), page)
                self.assertEqual(self.files(), files)
                self.assertEqual(self.voiced(), self.voiced0)
        os.remove(self.page)
        for more in ([], ['--check'], ['--apply']):
            out = subprocess.run([sys.executable, os.path.join(self.tmp, 'tools', 'audio', 'marks.py'), self.marks, '--page', self.page,
                                  '--inventory', self.inv, *more], capture_output=True, text=True)
            self.assertNotEqual(out.returncode, 0, more)
            self.assertIn('not there; nothing written', out.stderr)
            self.assertFalse(os.path.exists(self.page))

    def test_one_file_holding_every_mark_as_the_page_exports_them(self):
        # a JSON array of the documents as the database lists them ({id, data: {verdict, note, grade, key, text, at}})
        docs = []
        for key, verdict in (('w:che tĩ', 'ok'), ('w:pira', 'bad'), ('w:jasy', 'bad')):
            c = next(x for x in self.before if x['key'] == key)
            docs.append({'id': c['id'], 'data': {'verdict': verdict, 'note': '', 'grade': c['grade'], 'key': key,
                                                 'text': c['text'], 'at': '2026-12-03T15:57:18.549Z'}})
        export = os.path.join(self.tmp, 'marcas.json')
        write(export, json.dumps(docs, ensure_ascii=False))
        said = self.marks_py(source=export)
        self.assertIn('3 marks (1 «Suena bien», 2 «Suena mal»)', said)
        self.assertIn('enters the app: w:che tĩ (' + review.key_id('w:che tĩ') + ', held, «Suena bien»)', said)
        self.assertIn('held: w:pira (' + review.key_id('w:pira') + ', in the app, «Suena mal»)', said)
        self.assertIn('no change (held, «Suena mal»): 1: w:jasy', said)
        # the same marks as a folder of one file each say the same
        for d in docs:
            write(os.path.join(self.marks, d['id'] + '.json'), json.dumps(d, ensure_ascii=False))
        self.assertEqual(self.marks_py(), said)

    def test_a_mark_on_a_take_a_re_take_replaced_is_that_alternate_s(self):
        # the mark was made while the take was the app's clip (its key then: w:tesa); a re-take replaced it, and its
        # entry, the same take under the same id, is the alternate w:tesa#antes now: the mark is that alternate's
        page = [dict(c) for c in self.before]
        page[4] = dict(page[4], id=review.audio_id('w:tesa', page[4]['b64']))
        page[5] = dict(page[5], id=review.key_id('w:tesa'))
        write(self.page, json.dumps(page, ensure_ascii=False))
        mark = {'verdict': 'ok', 'note': '', 'grade': 'g1', 'key': 'w:tesa', 'text': 'tesa', 'at': '2026-12-03T15:57:18.549Z'}
        write(os.path.join(self.marks, review.key_id('w:tesa') + '.json'), json.dumps(mark))
        before = self.files()
        said = self.marks_py('--apply')
        self.assertIn('an alternate marked «Suena bien», not installed (a re-take chooses the app\'s take): w:tesa#antes ('
                      + review.key_id('w:tesa') + ') (marked as w:tesa, the key it had then)', said)
        self.assertNotIn('not found', said)
        self.assertEqual(self.files(), before)
        self.assertEqual(read_json(self.page), page)
        # «Suena mal» on it holds nothing: it is not the app's clip
        write(os.path.join(self.marks, review.key_id('w:tesa') + '.json'), json.dumps(dict(mark, verdict='bad')))
        said = self.marks_py('--apply')
        self.assertIn('no change (alt, «Suena mal»): 1: w:tesa#antes (marked as w:tesa, the key it had then)', said)
        self.assertEqual(self.files(), before)
        self.assertEqual(read_json(self.page), page)

    def test_a_held_clip_marked_ok_enters_every_grade_that_asks_for_it(self):
        self.mark('w:che tĩ', 'ok')
        before = self.files()
        said = self.marks_py()
        self.assertIn('enters the app: w:che tĩ (' + review.key_id('w:che tĩ') + ', held, «Suena bien»): into tp-sound-g1.js, tp-sound-pre.js', said)
        self.assertIn('dry run', said)
        self.assertEqual(self.files(), before)
        self.assertEqual(read_json(self.page), self.before)
        self.assertIn('1 marks still to apply: w:che tĩ', self.marks_py('--check', code=1))
        said = self.marks_py('--apply')
        self.assertIn('0 marks still to apply', self.marks_py('--check'))
        after = self.files()
        for g in ('pre', 'g1'):
            self.assertEqual(after[g]['w:che tĩ'], 'Q0hFVEk=')
            self.assertEqual(int(after[g + ' header']), len(self.clips[g]) + 1)
            self.assertEqual({k: v for k, v in after[g].items() if k != 'w:che tĩ'}, before[g])
        # the boards can count on it: the index has it, and so it gets a speaker
        self.assertEqual(self.voiced(), dict(self.voiced0, **{'w:che tĩ': 1}))
        page = read_json(self.page)
        got = [c for c in page if c['key'] == 'w:che tĩ']
        self.assertEqual([(c['status'], c['id'], c['b64']) for c in got], [('app', review.key_id('w:che tĩ'), 'Q0hFVEk=')])
        # and approved, when the listener marked it: recheck.py will not make it again, whatever the recognizer says
        self.assertEqual(got[0]['approved'], '2026-12-03T15:57:18.549Z')
        self.assertEqual(rc.approvals(self.page), {('w:che tĩ', 'Q0hFVEk='): '2026-12-03T15:57:18.549Z'})
        # held first, then the rest in the order they had
        self.assertEqual([c['key'] for c in page], ['w:jasy', 'w:che tĩ', 'w:pira', 'w:kururu', 'w:tesa', 'w:tesa#antes'])
        # applied twice, nothing more happens
        self.marks_py('--apply')
        self.assertEqual(self.files(), after)

    def test_an_app_clip_marked_bad_is_held_in_every_file(self):
        self.mark('w:pira', 'bad', note='suena «bira»', listed=True)
        said = self.marks_py('--apply')
        self.assertIn('held: w:pira', said)
        self.assertIn('(note: «suena «bira»»)', said)
        after = self.files()
        self.assertNotIn('w:pira', after['pre'])
        self.assertNotIn('w:pira', after['g1'])
        self.assertEqual((after['pre header'], after['g1 header']), ('1', '1'))
        self.assertNotIn('w:pira', self.voiced())
        c = next(x for x in read_json(self.page) if x['key'] == 'w:pira')
        self.assertEqual((c['status'], c['why'], c['id']), ('held', ['marked_bad'], review.key_id('w:pira')))
        self.assertNotIn('approved', c)

    def test_a_mark_is_taken_back_by_the_other_one(self):
        # «Suena mal», applied, then «Suena bien»: the clip is again in every file it was in, the index has it, and its
        # entry is where it was, over its other take, with nothing left of the first mark but for approved
        before = self.files()
        self.mark('w:tesa', 'bad')
        self.marks_py('--apply')
        self.assertEqual([c['key'] for c in read_json(self.page)], ['w:che tĩ', 'w:jasy', 'w:tesa', 'w:pira', 'w:kururu', 'w:tesa#antes'])
        self.assertNotIn('w:tesa', self.voiced())
        self.mark('w:tesa', 'ok')
        self.assertIn('enters the app: w:tesa', self.marks_py('--apply'))
        self.assertEqual(self.files(), before)
        self.assertEqual(self.voiced(), self.voiced0)
        at = '2026-12-03T15:57:18.549Z'
        self.assertEqual(read_json(self.page), [dict(c, approved=at) if c['key'] == 'w:tesa' else c for c in self.before])
        # the other way round: let in, then marked «Suena mal», it is held again, and the app is as it was
        self.mark('w:che tĩ', 'ok')
        self.marks_py('--apply')
        self.assertIn('w:che tĩ', self.files()['g1'])
        self.mark('w:che tĩ', 'bad')
        self.marks_py('--apply')
        self.assertEqual(self.files(), before)
        c = next(x for x in read_json(self.page) if x['key'] == 'w:che tĩ')
        self.assertEqual((c['status'], c['why'], c.get('approved')), ('held', ['lost_nasal', 'marked_bad'], None))

    def test_an_alternate_marked_ok_is_only_reported(self):
        self.mark('w:tesa#antes', 'ok', listed=True)
        before = self.files()
        said = self.marks_py('--apply')
        self.assertIn('an alternate marked «Suena bien», not installed', said)
        self.assertEqual(self.files(), before)
        self.assertEqual(read_json(self.page), self.before)

    def test_a_mark_whose_entry_is_gone_or_another_is_reported(self):
        write(os.path.join(self.marks, 'c00000000.json'), json.dumps({'verdict': 'ok', 'key': 'w:mbeju', 'text': 'mbeju'}))
        write(os.path.join(self.marks, 'x.json'), json.dumps({'id': review.key_id('w:jasy'), 'data': {'verdict': 'ok', 'key': 'w:jasy#3'}}))
        said = self.marks_py('--apply')
        self.assertIn('not found: c00000000 (w:mbeju, ok): no entry of the listening page has this id', said)
        self.assertIn('the entry with this id is w:jasy, the mark says w:jasy#3', said)
        self.assertEqual(read_json(self.page), self.before)

    def test_the_other_marks_change_no_sound_file(self):
        # a held clip marked bad stays held (today's eleven «Suena mal»), a mark taken back counts as none; an app clip
        # marked ok stays, approved on the page (once)
        self.mark('w:jasy', 'bad')
        self.mark('w:kururu', 'ok')
        self.mark('w:tesa', '')
        before = self.files()
        said = self.marks_py('--apply')
        self.assertIn('no change (held, «Suena mal»): 1: w:jasy', said)
        self.assertIn('approved: w:kururu (' + review.key_id('w:kururu') + ', in the app, «Suena bien»): stays in the app', said)
        self.assertIn('no change (app, no verdict): 1: w:tesa', said)
        self.assertEqual(self.files(), before)
        page = read_json(self.page)
        self.assertEqual(page, [dict(c, approved='2026-12-03T15:57:18.549Z') if c['key'] == 'w:kururu' else c for c in self.before])
        self.assertIn('no change (app, «Suena bien»): 1: w:kururu', self.marks_py('--apply'))
        self.assertEqual(read_json(self.page), page)


class Copied(unittest.TestCase):
    """copy_clips.py: a grade's missing clips taken from the other grades' sound files, in the order of the keys asked
    for; one its file has already is left as it is there, and one found nowhere is said"""
    def test_says_what_is_copied_there_already_and_nowhere(self):
        tmp = tempfile.mkdtemp()
        self.addCleanup(shutil.rmtree, tmp, True)
        project, out = os.path.join(tmp, 'project'), os.path.join(tmp, 'out')
        os.makedirs(project)
        line = '  c[{}] = {{ b: "{}", ms: 600, kind: "synthetic" }};\n'
        clips = {'pre': {'w:pira': 'UElSQQ==', 'w:jagua': 'SkFHVUE='}, 'g1': {'w:tesa': 'VEVTQQ=='}, 'g3': {'w:pira': 'T1RSTw=='}}
        for g, cs in clips.items():
            write(os.path.join(project, f'tp-sound-{g}.js'), ''.join(line.format(json.dumps(k), b) for k, b in cs.items()))
        keys = os.path.join(tmp, 'keys.json')
        write(keys, json.dumps(['w:tesa', 'w:pira', 'w:havõ', 'w:jagua']))
        said = subprocess.run([sys.executable, os.path.join(HERE, 'copy_clips.py'), project, 'g3', keys, out],
                              capture_output=True, text=True, check=True).stdout.splitlines()
        self.assertEqual(said, ['2 copied: w:tesa, w:jagua', 'in tp-sound-g3.js already: w:pira', 'in no file: w:havõ'])
        with open(os.path.join(out, 'tp-sound-g3.js'), encoding='utf-8') as fh:
            got = [l for l in fh.read().splitlines() if l.startswith('  c[')]
        self.assertEqual(got, [line.format('"w:tesa"', 'VEVTQQ==').rstrip('\n'), line.format('"w:jagua"', 'SkFHVUE=').rstrip('\n')])


class Approved(unittest.TestCase):
    """a clip a listener let into the app (marks.py: approved on its listening page entry) is judged, reported apart when
    it fails, and never made again; merge_review.py keeps the approval while the audio is the same"""

    def test_an_approved_clip_is_not_made_again(self):
        asked = {k: {'grade': 'pre', 'key': k, 'text': k[2:], 'kind': 'word'} for k in ('w:che tĩ', 'w:jasy')}
        rows = [{'key': 'w:che tĩ', 'file': 'tp-sound-pre.js', 'ok': False, 'lost_nasal': True, 'nasal_min': -3.4,
                 'approved': '2026-12-03T15:57:18.549Z'},
                {'key': 'w:jasy', 'file': 'tp-sound-pre.js', 'ok': False, 'lost_nasal': False, 'nasal_min': None}]
        self.assertEqual([x['key'] for x in rc.retake(rows, asked)], ['w:jasy'])
        rows[0].pop('approved')
        self.assertEqual([x['key'] for x in rc.retake(rows, asked)], ['w:che tĩ', 'w:jasy'])

    def test_the_approval_goes_with_the_audio(self):
        with tempfile.TemporaryDirectory() as d:
            page = os.path.join(d, 'clips.json')
            write(page, json.dumps([entry('w:che tĩ', 'app', 'A', approved='2026-12-03T15:57:18.549Z'),
                                    entry('w:jasy', 'app', 'J', approved='2026-12-03T15:58:06.765Z'),
                                    entry('w:kururu', 'held', 'K', approved='2026-12-03T15:57:48.165Z')], ensure_ascii=False))
            # only a clip in the app counts
            self.assertEqual(rc.approvals(page), {('w:che tĩ', 'A'): '2026-12-03T15:57:18.549Z', ('w:jasy', 'J'): '2026-12-03T15:58:06.765Z'})
            self.assertEqual(rc.approvals(os.path.join(d, 'none.json')), {})
            # the same audio put again keeps it; another audio does not have it, and the approved one keeps it beside it
            clips = read_json(page)
            self.assertEqual(review.place(clips, dict(entry('w:che tĩ', 'app', 'A'), heard='chete')), 'same')
            self.assertEqual(clips[0]['approved'], '2026-12-03T15:57:18.549Z')
            self.assertEqual(review.place(clips, entry('w:jasy', 'app', 'J2')), 'replaced')
            by = {c['key']: c for c in clips}
            self.assertNotIn('approved', by['w:jasy'])
            self.assertEqual((by['w:jasy#antes']['approved'], by['w:jasy#antes']['status']), ('2026-12-03T15:58:06.765Z', 'alt'))


class TakeNumbers(unittest.TestCase):
    """takes.py and cut.py count takes from 1, as make_sound.py's report and the record do: take t is make_sound.py's own
    schedule(item, t - 1), its rate, seed and pause; neither tool has a take, an MP3 or a check of its own"""

    def test_take_t_is_make_sound_s_schedule_t_minus_one(self):
        for item in ({'key': "w:ka'i", 'kind': 'word'}, cut.phrase_item('avati ha kumanda'), {'key': 's:rape:5', 'kind': 'story'}):
            for t in range(1, 97):
                rate, seed, lead = ms.schedule(item, t - 1)
                self.assertEqual(takes.planned(item, t), {'take': t, 'rate': round(rate, 4), 'seed': seed, 'pause': bool(lead)})

    def test_the_takes_the_record_names(self):
        # ka'i's clip is take 7, Jajotopáta's first new clip its take 7, apyka's its take 11 (the pause first); avati's
        # is cut from take 14 of «avati ha kumanda», a phrase's take (its rate 0.92 × 0.93)
        self.assertEqual(takes.planned({'key': "w:ka'i", 'kind': 'word'}, 7), {'take': 7, 'rate': 0.85, 'seed': 37067080, 'pause': False})
        self.assertEqual(takes.planned({'key': 'w:jajotopáta', 'kind': 'word'}, 7)['seed'], 1747917789)
        self.assertEqual(takes.planned({'key': 'w:apyka', 'kind': 'word'}, 11), {'take': 11, 'rate': 0.7905, 'seed': 670271809, 'pause': True})
        self.assertEqual(cut.phrase_item('avati ha kumanda'), {'key': 'w:avati ha kumanda', 'text': 'avati ha kumanda', 'kind': 'phrase'})
        self.assertEqual(takes.planned(cut.phrase_item('avati ha kumanda'), 14),
                         {'take': 14, 'rate': 0.8556, 'seed': 3666904401, 'pause': False})

    def test_from_to(self):
        self.assertEqual(list(takes.span('1-48')), list(range(1, 49)))
        self.assertEqual(list(takes.span('7')), [7])
        for bad in ('0-3', '5-4'):
            with self.assertRaises(Exception):
                takes.span(bad)

    def test_neither_tool_copies_make_sound_s_or_recheck_s_logic(self):
        for f in ('takes.py', 'cut.py'):
            with open(os.path.join(HERE, f), encoding='utf-8') as fh:
                src = fh.read()
            for name in ('speak', 'trim', 'finish', 'mp3', 'decode_mp3', 'schedule', 'judge', 'take', 'listen', 'likelihood'):
                self.assertNotRegex(src, r'\ndef ' + name + r'\(', (f, name))
            for model in ('VitsModel', 'Wav2Vec2', 'ffmpeg', 'manual_seed'):
                self.assertNotIn(model, src, (f, model))


class Rivals(unittest.TestCase):
    """takes.py measures a last syllable like for like: the text and each rival spelled alike, with the text's marks
    (accent, nasal, puso) on both sides; and nothing before it"""

    def test_the_last_syllable_s_consonant_changed_dropped_or_made_a_puso(self):
        r = takes.rivals("ka'i")
        self.assertEqual((r['kai'], r['kahi'], r['kaki']), ("'>-", "'>h", "'>k"))
        self.assertNotIn("ka'i", r)
        self.assertEqual(len(r), len(takes.CONS) - 1)
        self.assertEqual(takes.rivals('avati')["ava'i"], "t>'")
        self.assertEqual(takes.rivals('mbyja')['mbyka'], 'j>k')

    def test_the_marks_stay_on_both_sides(self):
        # óga against «óva», never «ova» (the first measure set «óga» against «ova» and gave −1.31; like for like +2.28)
        self.assertIn('óva', takes.rivals('óga'))
        self.assertNotIn('ova', takes.rivals('óga'))
        self.assertIn('jajotopáa', takes.rivals('Jajotopáta'))
        self.assertNotIn('jajotopaa', takes.rivals('Jajotopáta'))
        self.assertIn('chepytyhõ', takes.rivals('Chepytyvõ'))
        self.assertIn("mbo'eháa", takes.rivals("Mbo'ehára"))

    def test_a_line_changes_only_its_last_word(self):
        r = takes.rivals('Oĩ peteĩ ype,')
        self.assertIn('oĩ peteĩ ye', r)
        self.assertTrue(all(x.startswith('oĩ peteĩ y') and x.endswith('e') for x in r), r)

    def test_nothing_before_and_the_first_sign(self):
        self.assertIn("hka'i", takes.befores("ka'i"))
        self.assertNotIn("kka'i", takes.befores("ka'i"))
        self.assertIn('iavati', takes.befores('avati'))
        self.assertNotIn('aavati', takes.befores('avati'))
        self.assertIn('hoĩ peteĩ ype', takes.befores('Oĩ peteĩ ype,'))
        # the recognizer's Spanish c for k is its own spelling
        self.assertTrue(takes.first_right('k', "ka'i") and takes.first_right('c', "ka'i") and takes.first_right('c', 'Chepytyvõ'))
        self.assertFalse(takes.first_right('h', "ka'i") or takes.first_right('ʼ', 'avati') or takes.first_right(None, 'avati'))


class FakeLogp:
    """the frames' best signs, as recheck.Ear.listen's log-probabilities give them to takes.first_sign"""

    def __init__(self, signs):
        self.signs = signs

    def argmax(self, axis):
        return self

    def tolist(self):
        return self.signs


class FakeEar:
    """the part of recheck.Ear that takes.measure uses, without a model: it hears a set transcript, its first sign set,
    and explains each text with a set log-likelihood (every other text far worse)"""
    sr = 16000

    def __init__(self, heard, first, scores, default=-40.0):
        self.vocab = {'<pad>': 0, '|': 1, '<s>': 2}
        for ch in "abcdefghijklmnopqrstuvwxyzʼ'":
            self.vocab.setdefault(ch, len(self.vocab))
        self.heard, self.scores, self.default = heard, scores, default
        self.signs = [0, 2, 1, self.vocab[first], 0]

    def decode(self, b64):
        return [0.0] * 11520

    def listen(self, w):
        return self.heard, FakeLogp(self.signs)

    def likelihood(self, logp, text):
        return self.scores.get(text, self.default)


class Measure(unittest.TestCase):
    """takes.measure with a stand-in recognizer: what it heard, exact, passes with the end, the first sign, the margins"""
    item = {'grade': 'g1', 'key': "w:ka'i", 'text': "ka'i", 'kind': 'word', 'end': "ka'i"}

    def test_the_smallest_margins_over_the_last_syllable_s_rivals_and_nothing_before(self):
        # ka'i's clip as takes.py measured it from its MP3: +4.77 over «kai», +6.09 over «hka'i»
        ear = FakeEar("ka'i", 'k', {"ka'i": -10.0, 'kai': -14.77, 'kahi': -17.88, "hka'i": -16.09, "ika'i": -20.0})
        r = takes.measure(ear, b'mp3', self.item)
        self.assertEqual((r['heard'], r['exact'], r['passes'], r['first'], r['first_ok']), ("ka'i", True, True, 'k', True))
        self.assertEqual((r['last'], r['last_alt'], r['pre'], r['pre_alt'], r['least']), (4.77, 'kai', 6.09, "hka'i", 4.77))
        self.assertEqual((r['margins']['kahi'], r['decoded_ms']), (7.88, 720))
        self.assertTrue(takes.heard_right(r))

    def test_c_for_k_is_heard_exactly_with_its_first_sign_right(self):
        r = takes.measure(FakeEar('caʼi', 'c', {"ka'i": -10.0, 'kai': -13.42}), b'mp3', self.item)
        self.assertTrue(r['exact'] and r['passes'] and r['first_ok'])
        self.assertEqual(r['last'], 3.42)

    def test_a_take_heard_otherwise_has_that_as_a_rival_and_is_not_firm(self):
        ear = FakeEar("ha'i", 'h', {"ka'i": -18.53, "ha'i": -10.0})
        r = takes.measure(ear, b'mp3', self.item)
        self.assertFalse(r['exact'] or r['passes'] or r['first_ok'])
        self.assertEqual((r['last'], r['last_alt']), (-8.53, "ha'i"))
        # not heard right: it is not changed four ways, and is no candidate
        self.assertFalse(takes.firm(ear, b'mp3', self.item, r)['firm'])
        self.assertNotIn('changes', r)
        self.assertFalse(takes.candidate(r))


class Rule(unittest.TestCase):
    """takes.py's rule: a candidate is heard exactly from its MP3, passes with its end, has its first sign right and is
    firm; the one with the largest smallest margin is installed when that margin is at least +2 and beats a firm
    installed clip's by at least +1; when the installed clip is not firm, firmness is the gain, and +2 is enough. The
    rows are ka'i's takes as takes.py measured them (its run of takes 1 to 48, and round 2's, agree)"""

    @staticmethod
    def row(take, least, heard="ka'i", exact=True, passes=True, first_ok=True, firm=True):
        return {'take': take, 'least': least, 'heard': heard, 'exact': exact, 'passes': passes, 'first_ok': first_ok,
                'firm': firm, 'rate': 0.85, 'seed': 1, 'pause': False}

    def kai(self):
        return [self.row(1, 1.59), self.row(2, -29.82, 'ha hei', False, False, False, False), self.row(7, 4.77),
                self.row(9, 3.42, 'caʼi', firm=False), self.row(13, -8.18, "ka'éi", False, False), self.row(19, 2.92),
                self.row(43, 4.47)]

    def test_the_bar(self):
        self.assertEqual(takes.bar(None), 2.0)
        self.assertEqual(takes.bar({'firm': True, 'least': 1.59}), 2.59)
        self.assertEqual(takes.bar({'firm': True, 'least': 0.4}), 2.0)
        self.assertEqual(takes.bar({'firm': True, 'least': 4.77}), 5.77)

    def test_an_installed_clip_that_is_not_firm_waives_the_plus_one(self):
        # Jajotopáta's clip: +8.63, not firm (with 30 ms more silence before it, heard «jajotopãta»)
        self.assertEqual(takes.bar({'firm': False, 'least': 8.63}), 2.0)
        self.assertEqual(takes.choose([self.row(26, 2.5)], {'firm': False, 'least': 8.63})['take'], 26)
        self.assertIsNone(takes.choose([self.row(26, 2.5)], {'firm': True, 'least': 8.63}))

    def test_ka_i_s_take_7_replaces_the_clip_it_replaced_and_nothing_beats_it_now(self):
        self.assertEqual(takes.choose(self.kai(), {'firm': True, 'least': 1.59})['take'], 7)
        self.assertIsNone(takes.choose(self.kai(), {'firm': True, 'least': 4.77}))

    def test_only_a_firm_take_heard_exactly_with_its_end_and_first_sign_is_a_candidate(self):
        self.assertTrue(takes.candidate(self.row(7, 4.77)))
        for bad in (dict(firm=False), dict(exact=False), dict(passes=False), dict(first_ok=False)):
            self.assertFalse(takes.candidate(self.row(7, 4.77, **bad)), bad)
        rows = self.kai() + [self.row(50, 9.0, firm=False), self.row(51, 9.5, first_ok=False)]
        self.assertEqual(takes.choose(rows, {'firm': True, 'least': 1.59})['take'], 7)

    def test_the_first_of_two_alike_and_two_exactly(self):
        self.assertEqual(takes.choose([self.row(3, 4.0), self.row(4, 4.0)], None)['take'], 3)
        self.assertIsNone(takes.choose([self.row(3, 1.99)], None))
        self.assertEqual(takes.choose([self.row(3, 2.0)], None)['take'], 3)


class AsRun(unittest.TestCase):
    """the take takes.py --pick chooses goes through the repository's chain: as a run's report entry (its takes from 1,
    its tries from 0, exact, its end), recheck.py --run --pick installs it (the re-check's rows made up: no model)"""

    def test_the_chosen_take_is_installed_by_recheck_s_pick(self):
        item = {'grade': 'g1', 'key': "w:ka'i", 'text': "ka'i", 'kind': 'word', 'es': 'mono', 'end': "ka'i"}
        row = {'take': 7, 'rate': 0.85, 'seed': 37067080, 'pause': False, 'heard': "ka'i", 'score': 0.0, 'passes': True,
               'why': [], 'ms': 658, 'b64': 'S0FJ'}
        entry = takes.as_run(item, row)
        self.assertEqual((entry['takes'], entry['tries'][0]['take'], entry['exact'], entry['end']), (7, 6, True, "ka'i"))
        self.assertEqual(entry['made'], "take 7 of make_sound.py's schedule (rate 0.85, seed 37067080)")
        rows = [{'key': "w:ka'i", 'take': 6, 'heard': "ka'i", 'ok': True, 'score': 0.0, 'bad': [], 'why': [],
                 'lost_nasal': False, 'nasal_min': None, 'ms': 658, 'b64': 'S0FJ'}]
        with tempfile.TemporaryDirectory() as out, contextlib.redirect_stdout(io.StringIO()):
            rc.pick([entry], rows, out)
            clips = read(os.path.join(out, 'tp-sound-g1.js'))
            chosen = read_json(os.path.join(out, 'report.json'))[0]
        self.assertIn('c["w:ka\'i"] = { b: "S0FJ", ms: 658, kind: "synthetic" };', clips)
        self.assertEqual((chosen['takes'], chosen['made'], chosen['exact']), (7, entry['made'], True))

    def test_a_cut_says_where_it_comes_from(self):
        row = {'take': 14, 'rate': 0.8556, 'seed': 3666904401, 'pause': False, 'phrase': 'avati ha kumanda',
               'cut_from_ms': 0.0, 'cut_to_ms': 649.0, 'take_ms': 1653}
        self.assertEqual(takes.source(row), 'cut from take 14 of «avati ha kumanda» (rate 0.8556, seed 3666904401), to 649.0 ms')
        # a cut from the word's own take, where a sound the voice said before it was left out
        row = {'take': 137, 'rate': 0.7905, 'seed': 4197392865, 'pause': True, 'phrase': 'Che akã', 'own': True,
               'cut_from_ms': 198.0, 'cut_to_ms': 1063.6, 'take_ms': 1064}
        self.assertEqual(takes.source(row), 'cut from its own take 137 (rate 0.7905, seed 4197392865, the pause first), '
                                            'from 198.0 ms')


class Survey(unittest.TestCase):
    """takes.py --installed, with stand-ins for the recognizer and its measures: the installed clip of every key with an
    end, one clip however many sound files hold it; a clip a listener approved is listed, not measured; a held word
    that has its end already (the deal looks ahead) has no clip in any sound file, and is listed apart, not counted as
    a clip"""
    asked = {k: {'grade': 'g2', 'key': k, 'text': k[2:], 'kind': 'word', 'end': k[2:]}
             for k in ("w:ka'i", 'w:nambi', 'w:che tĩ', 'w:jagua', 'w:tatu')}
    asked['w:pira'] = {'grade': 'g1', 'key': 'w:pira', 'text': 'pira', 'kind': 'word'}   # no end: not measured
    files = [('tp-sound-g1.js', "w:ka'i", 'S0FJ', 658), ('tp-sound-g2.js', "w:ka'i", 'S0FJ', 658),
             ('tp-sound-g2.js', 'w:nambi', 'TkFN', 700), ('tp-sound-g2.js', 'w:che tĩ', 'Q0hF', 900),
             ('tp-sound-g1.js', 'w:pira', 'UElS', 600)]
    measured = {"ka'i": (4.77, True), 'nambi': (2.90, False)}   # the smallest margin, firm

    def survey(self, *keys):
        def measure(ear, data, item):
            least = self.measured[item['text']][0]
            return {'heard': item['text'], 'exact': True, 'passes': True, 'first': item['text'][0], 'first_ok': True,
                    'last': least, 'last_alt': 'x', 'pre': least + 1, 'pre_alt': 'h', 'least': least}

        def firm(ear, data, item, row):
            return dict(row, firm=self.measured[item['text']][1])

        with tempfile.TemporaryDirectory() as tmp, \
                mock.patch.object(takes.recheck, 'inventory', return_value=self.asked), \
                mock.patch.object(takes.recheck, 'approvals', return_value={('w:che tĩ', 'Q0hF'): '2026-11-30'}), \
                mock.patch.object(takes.recheck, 'Ear', return_value=None), \
                mock.patch.object(takes.recheck, 'installed', return_value=self.files), \
                mock.patch.object(takes, 'measure', measure), mock.patch.object(takes, 'firm', firm), \
                contextlib.redirect_stdout(io.StringIO()) as said:
            out = os.path.join(tmp, 'installed.json')
            takes.survey(argparse.Namespace(key=list(keys), project='project', installed=out))
            return said.getvalue().splitlines(), read_json(out)

    def test_a_held_word_with_no_clip_is_listed_apart_not_counted_as_a_clip(self):
        lines, rows = self.survey()
        self.assertEqual([(r['key'], r['files']) for r in rows],
                         [('w:che tĩ', ['tp-sound-g2.js']), ('w:jagua', []), ("w:ka'i", ['tp-sound-g1.js', 'tp-sound-g2.js']),
                          ('w:nambi', ['tp-sound-g2.js']), ('w:tatu', [])])
        self.assertEqual((rows[0]['approved'], rows[1]['note'], rows[2]['rule'], rows[3]['rule']),
                         ('2026-11-30', 'no sound file has a clip', 'firm, +2 or more', 'to make again: not firm'))
        self.assertEqual(lines[-1], '3 clips of 5 keys (2 with no clip in any sound file: w:jagua, w:tatu); firm with a '
                                    'smallest margin of +2 or more: 1; to make again: 1: w:nambi')

    def test_a_key_asked_for_that_is_not_in_the_inventory(self):
        lines, rows = self.survey("w:ka'i", 'w:zz')
        self.assertEqual(rows[1], {'key': 'w:zz', 'files': [], 'note': 'not in the inventory'})
        self.assertEqual(lines[-1], '1 clip of 2 keys (1 not in the inventory: w:zz); firm with a smallest margin of +2 '
                                    'or more: 1; to make again: 0')


class ChangingEar(FakeEar):
    """FakeEar that also hears each of a clip's four small changes as set, with no numpy and no MP3 (changes_stood_in):
    a clip's MP3 decodes to its own bytes, a change's MP3 is the change's name, and the ear hears that as under[name]
    gives it: (heard, {text: log-likelihood}); anything else as FakeEar hears it"""

    def __init__(self, heard, first, scores, under=None, default=-40.0):
        super().__init__(heard, first, scores, default)
        self.under, self.now = under or {}, scores

    def decode(self, b64):
        import base64
        return base64.b64decode(b64)

    def listen(self, w):
        heard, self.now = self.under.get(bytes(w).decode('utf-8', 'replace'), (self.heard, self.scores))
        return heard, FakeLogp(self.signs)

    def likelihood(self, logp, text):
        return self.now.get(text, self.default)


@contextlib.contextmanager
def changes_stood_in():
    """takes.changed and make_sound.mp3 stood in for: each of the four small changes of a clip is its name's bytes, at
    the kbps takes.changed gives it, and an MP3 of them the same bytes (so ChangingEar knows which it hears)"""
    with mock.patch.object(takes, 'changed', lambda w, sr: [(c, c.encode('utf-8'), 64 if c == takes.CHANGES[3] else 32)
                                                           for c in takes.CHANGES]), \
            mock.patch.object(takes.ms, 'mp3', lambda w, sr, kbps=32: bytes(w)):
        yield


class Firm(unittest.TestCase):
    """takes.firm with a stand-in recognizer that hears each of the four small changes as set: a clip is firm only when
    it is heard exactly under every one of them, and its smallest margin under them is the least of theirs; the rule
    (takes.choose) installs the firm candidate with the largest smallest margin, not the first over the bar; and what
    the check reads as the text (the recognizer's own spelling) is never a rival of it"""
    item = {'grade': 'g1', 'key': 'w:jajotopáta', 'text': 'Jajotopáta', 'kind': 'word', 'end': 'jajotopáta'}
    # Jajotopáta's first fix round's clip, as takes.py measured it from its MP3: +8.63 over «jajotopáa», +8.64 over
    # «ajajotopáta»
    scores = {'jajotopáta': -10.0, 'jajotopáa': -18.63, 'ajajotopáta': -18.64}

    def firm(self, under):
        ear = ChangingEar('jajotopáta', 'j', self.scores, under)
        with changes_stood_in():
            return takes.firm(ear, b'mp3', self.item, takes.measure(ear, b'mp3', self.item))

    def test_a_clip_heard_otherwise_under_any_one_change_is_not_firm(self):
        # that clip: with 30 ms more silence before it, heard «jajotopãta»; so with each other change in its place
        for bad in takes.CHANGES:
            row = self.firm({bad: ('jajotopãta', {'jajotopáta': -12.0, 'jajotopãta': -10.0})})
            self.assertEqual((row['heard'], row['exact'], row['least']), ('jajotopáta', True, 8.63))
            self.assertEqual([c['change'] for c in row['changes']], list(takes.CHANGES))
            self.assertEqual([c['ok'] for c in row['changes']], [c != bad for c in takes.CHANGES], bad)
            self.assertEqual([c['heard'] for c in row['changes'] if not c['ok']], ['jajotopãta'])
            self.assertFalse(row['firm'], bad)
            self.assertFalse(takes.candidate(row), bad)

    def test_a_clip_heard_exactly_under_every_change_is_firm_its_least_the_smallest_under_them(self):
        # its new clip: under the changes, its last syllable +8.35, +8.62, +8.52 and +8.96 over «jajotopáa»
        under = {c: ('jajotopáta', dict(self.scores, jajotopáa=-18.63 + d)) for c, d in zip(takes.CHANGES, (0.28, 0.01, 0.11, -0.33))}
        row = self.firm(under)
        self.assertTrue(row['firm'])
        self.assertTrue(takes.candidate(row))
        self.assertEqual([c['least'] for c in row['changes']], [8.35, 8.62, 8.52, 8.64])
        self.assertEqual(row['firm_least'], 8.35)
        # the same, but one change heard with the recognizer's c for a k that is not the first letter (still exactly):
        # firm; heard with another sound first: not
        self.assertTrue(self.firm(dict(under, **{takes.CHANGES[2]: ('jajotopáta', self.scores)}))['firm'])
        self.assertFalse(self.firm(dict(under, **{takes.CHANGES[1]: ('ñajotopáta', {'jajotopáta': -19.87, 'ñajotopáta': -10.0})}))['firm'])

    def test_the_rule_installs_the_largest_smallest_margin_not_the_first_over_the_bar(self):
        # ka'i's three firm candidates over the bar, in the order of their takes: take 7 has the largest margin
        rows = [Rule.row(19, 2.92), Rule.row(43, 4.47), Rule.row(7, 4.77), Rule.row(50, 9.0, firm=False)]
        for installed in ({'firm': True, 'least': 1.59}, {'firm': False, 'least': 8.63}, None):
            self.assertEqual(takes.choose(rows, installed)['take'], 7, installed)
        self.assertEqual(takes.choose(rows[:2], None)['take'], 43)
        self.assertIsNone(takes.choose(rows, {'firm': True, 'least': 3.78}))

    def test_what_the_check_reads_as_the_text_is_no_rival_of_it(self):
        # óga heard «oga»: the check forgives the acute accent, so «oga» is the text as the recognizer spells it, not
        # a rival: the last syllable's margin is over «óva», like for like (+2.28), never over «oga» (−3.59)
        oga = {'grade': 'g1', 'key': 'w:óga', 'text': 'óga', 'kind': 'word', 'end': 'óga'}
        r = takes.measure(FakeEar('oga', 'o', {'óga': -10.0, 'oga': -6.41, 'óva': -12.28, 'hóga': -16.0}), b'mp3', oga)
        self.assertTrue(r['exact'] and r['passes'] and r['first_ok'])
        self.assertNotIn('oga', r['margins'])
        self.assertEqual((r['last'], r['last_alt'], r['least']), (2.28, 'óva', 2.28))
        # ka'i heard «caʼi», the recognizer's c for k: no rival either
        r = takes.measure(FakeEar('caʼi', 'c', {"ka'i": -10.0, "ca'i": -9.0, 'kai': -13.42, "hka'i": -16.0}), b'mp3', Measure.item)
        self.assertNotIn("ca'i", r['margins'])
        self.assertEqual((r['last'], r['last_alt']), (3.42, 'kai'))
        # what the check counts wrong is one: mbarakaja heard «mbaracaya» (its y for j is not the recognizer's
        # spelling: it is a sound of its own)
        mk = {'grade': 'g2', 'key': 'w:mbarakaja', 'text': 'mbarakaja', 'kind': 'word', 'end': 'mbarakaja'}
        r = takes.measure(FakeEar('mbaracaya', 'm', {'mbarakaja': -12.0, 'mbaracaya': -10.0}), b'mp3', mk)
        self.assertFalse(r['exact'])
        self.assertEqual((r['last'], r['last_alt']), (-2.0, 'mbaracaya'))
        # and so is what the judge passes with a letter counted wrong: «Oĩ peteĩ ype,» heard «oĩ pateĩ ype» (it passes,
        # its score above 0, so not exactly) has it as a rival, by its score, not by the judge's verdict
        line = {'grade': 'g2', 'key': 'w:oĩ peteĩ ype', 'text': 'Oĩ peteĩ ype,', 'kind': 'line', 'end': 'ype'}
        r = takes.measure(FakeEar('oĩ pateĩ ype', 'o', {'oĩ peteĩ ype': -12.0, 'oĩ pateĩ ype': -10.0}), b'mp3', line)
        self.assertEqual((r['exact'], r['passes']), (False, True))
        self.assertEqual((r['last'], r['last_alt']), (-2.0, 'oĩ pateĩ ype'))
        # however long its text: «Mborevi ha mbarakaja ombojy mbeju.» heard with one letter wrong (score 0.034)
        tw = {'grade': 'g2', 'key': 'w:mborevi ha mbarakaja ombojy mbeju', 'text': 'Mborevi ha mbarakaja ombojy mbeju.',
              'kind': 'line', 'end': 'mbeju'}
        heard = 'mborevi ha mbarakaja ombojo mbeju'
        r = takes.measure(FakeEar(heard, 'm', {'mborevi ha mbarakaja ombojy mbeju': -12.0, heard: -10.0}), b'mp3', tw)
        self.assertEqual((r['exact'], r['passes'], r['score']), (False, True, 0.034))
        self.assertEqual((r['last'], r['last_alt']), (-2.0, heard))


class Folders(unittest.TestCase):
    """takes.py --out and cut.py's rows (and its --out) make their folder when it is not there yet, as --pick and
    --installed make theirs: a key's search needs no folder made before it (with a stand-in recognizer and voice)"""
    item = {'grade': 'g1', 'key': "w:ka'i", 'text': "ka'i", 'kind': 'word', 'es': 'mono', 'end': "ka'i"}

    def setUp(self):
        self.tmp = tempfile.mkdtemp()
        self.addCleanup(shutil.rmtree, self.tmp, True)

    def tearDown(self):
        shutil.rmtree(self.tmp)

    def main(self, tool, *argv):
        voice = mock.Mock(sr=16000)
        voice.take.return_value = [0.0] * 11520
        with mock.patch.object(takes.recheck, 'inventory', return_value={"w:ka'i": self.item}), \
                mock.patch.object(takes.recheck, 'Ear', return_value=FakeEar("ha'i", 'h', {"ka'i": -18.53, "ha'i": -10.0})), \
                mock.patch.object(takes.ms, 'Voice', return_value=voice), \
                mock.patch.object(takes.ms, 'mp3', return_value=b'mp3'), \
                mock.patch.object(sys, 'argv', [tool.__file__, *argv]), \
                contextlib.redirect_stdout(io.StringIO()) as said:
            tool.main()
        return said.getvalue()

    def lines(self, path):
        with open(path, encoding='utf-8') as f:
            return [json.loads(x) for x in f]

    def test_takes_out_in_a_folder_not_there_yet(self):
        out = os.path.join(self.tmp, 'out-takes', 'kai', "ka'i.jsonl")
        self.main(takes, "w:ka'i", '--takes', '1-2', '--out', out)
        self.assertEqual([(r['take'], r['heard']) for r in self.lines(out)], [(1, "ha'i"), (2, "ha'i")])
        # and it goes on where it stopped: more takes are added
        self.main(takes, "w:ka'i", '--takes', '3', '--out', out)
        self.assertEqual([r['take'] for r in self.lines(out)], [1, 2, 3])

    def test_cut_rows_in_a_folder_not_there_yet(self):
        phrases = os.path.join(self.tmp, 'phrases.json')
        write(phrases, json.dumps([{'text': "ka'i ha mbarakaja", 'kind': 'phrase'}]))
        rows = os.path.join(self.tmp, 'out-takes', 'cuts', "ka'i-cuts.jsonl")
        made = lambda voice, ear, item, ph, t, fade_ms=cut.FADE, listed=False: dict(
            takes.planned(ph, t), key=item['key'], phrase=ph['text'], cut=False, heard_take='kahi', why='«ka\'i» not heard')
        with mock.patch.object(cut, 'cut_take', made):
            self.main(cut, "ka'i", phrases, '1-2', rows)
        self.assertEqual([(r['take'], r['cut']) for r in self.lines(rows)], [(1, False), (2, False)])
        # one cut made again from its recorded point, added to a file in another new folder
        out = os.path.join(self.tmp, 'out-takes', 'again', 'kai-cut.jsonl')
        measured = {'heard': "ka'i", 'exact': True, 'passes': True, 'first': 'k', 'first_ok': True, 'last': 4.0, 'last_alt': 'kai',
                    'pre': 5.0, 'pre_alt': "hka'i", 'least': 4.0}
        again = lambda voice, ear, item, w0, cut_from, cut_to, fade_ms, base: dict(base, key=item['key'], cut=True, cut_from_ms=0.0,
                                                                                   cut_to_ms=cut_to / 16, take_ms=720, ms=650,
                                                                                   b64='S0FJ', **measured)
        with mock.patch.object(cut, 'finish_cut', again), mock.patch.object(takes, 'clips_of', return_value={}):
            self.main(cut, "ka'i", '--phrase', "ka'i ha mbarakaja", '--take', '2', '--to', '400', '--out', out)
        self.assertEqual([(r['take'], r['phrase'], r['cut_to_ms']) for r in self.lines(out)], [(2, "ka'i ha mbarakaja", 400.0)])


class Against(unittest.TestCase):
    """takes.py KEY --against TEXT …: a clip, installed or a listening page entry (KEY#antes…), measured from its MP3
    over rival texts given on the command line, each spelled as the check reads a text (like for like: the user gives
    them with the text's marks), and under each of the four small changes, with a stand-in recognizer"""
    item = {'grade': 'g2', 'key': 'w:oĩ peteĩ ype', 'text': 'Oĩ peteĩ ype,', 'kind': 'line', 'end': 'ype'}
    base = {'oĩ peteĩ ype': -10.0, 'oĩ peteĩ hype': -15.62, 'oĩ peteĩ vype': -14.23}

    def under(self, *shifts):
        return {c: ('oĩ peteĩ ype', {'oĩ peteĩ ype': -10.0, 'oĩ peteĩ hype': -15.62 + d, 'oĩ peteĩ vype': -14.23 - d})
                for c, d in zip(takes.CHANGES, shifts)}

    def test_over_rival_texts_from_its_mp3_and_under_the_four_changes(self):
        ear = ChangingEar('oĩ peteĩ ype', 'o', self.base, self.under(0.5, -0.25, 0.0, 1.0))
        with changes_stood_in():
            r = takes.against(ear, b'mp3', self.item, ['Oĩ peteĩ hype,', 'oĩ peteĩ vype'])
        self.assertEqual((r['heard'], r['exact']), ('oĩ peteĩ ype', True))
        self.assertEqual(r['margins'], {'oĩ peteĩ hype': 5.62, 'oĩ peteĩ vype': 4.23})
        self.assertEqual([(c['change'], c['exact']) for c in r['changes']], [(c, True) for c in takes.CHANGES])
        self.assertEqual([c['margins']['oĩ peteĩ hype'] for c in r['changes']], [5.12, 5.87, 5.62, 4.62])
        self.assertEqual(r['least'], {'oĩ peteĩ hype': [4.62, takes.CHANGES[3]], 'oĩ peteĩ vype': [3.98, takes.CHANGES[1]]})

    def test_a_change_heard_otherwise_says_so(self):
        under = dict(self.under(0, 0, 0, 0), **{takes.CHANGES[0]: ('oĩ peteĩ hype', {'oĩ peteĩ ype': -12.0, 'oĩ peteĩ hype': -10.0})})
        ear = ChangingEar('oĩ peteĩ ype', 'o', self.base, under)
        with changes_stood_in():
            r = takes.against(ear, b'mp3', self.item, ['oĩ peteĩ hype'])
        self.assertEqual([(c['heard'], c['exact']) for c in r['changes']][0], ('oĩ peteĩ hype', False))
        self.assertEqual(r['least'], {'oĩ peteĩ hype': [-2.0, takes.CHANGES[0]]})

    def test_a_change_the_judge_passes_with_a_letter_wrong_is_not_heard_exactly(self):
        # heard «oĩ pateĩ ype» with its peak at 0.7: the judge passes it (its end right), but a letter came back wrong
        under = dict(self.under(0, 0, 0, 0), **{takes.CHANGES[1]: ('oĩ pateĩ ype', {'oĩ peteĩ ype': -10.0, 'oĩ peteĩ hype': -15.62})})
        ear = ChangingEar('oĩ peteĩ ype', 'o', self.base, under)
        with changes_stood_in():
            r = takes.against(ear, b'mp3', self.item, ['oĩ peteĩ hype'])
        self.assertEqual((r['heard'], r['exact']), ('oĩ peteĩ ype', True))
        self.assertEqual([(c['heard'], c['exact']) for c in r['changes']][1], ('oĩ pateĩ ype', False))
        # however long its text: «Mborevi ha mbarakaja ombojy mbeju.» heard with one letter wrong (score 0.034)
        tw = {'grade': 'g2', 'key': 'w:mborevi ha mbarakaja ombojy mbeju', 'text': 'Mborevi ha mbarakaja ombojy mbeju.',
              'kind': 'line', 'end': 'mbeju'}
        said = 'mborevi ha mbarakaja ombojy mbeju'
        wrong = ('mborevi ha mbarakaja ombojo mbeju', {said: -10.0})
        ear = ChangingEar(said, 'm', {said: -10.0}, {takes.CHANGES[1]: wrong})
        with changes_stood_in():
            r = takes.against(ear, b'mp3', tw, ['mborevi ha mbarakaja ombojy mbeu'])
        self.assertEqual([c['exact'] for c in r['changes']], [True, False, True, True])

    def test_the_command_reads_an_installed_clip_or_a_page_entry(self):
        files = [('tp-sound-g2.js', 'w:oĩ peteĩ ype', 'TkVX', 1226), ('tp-sound-g2.js', 'w:ype', 'WVBF', 833)]
        with tempfile.TemporaryDirectory() as tmp:
            page = os.path.join(tmp, 'clips.json')
            write(page, json.dumps([entry('w:oĩ peteĩ ype', 'app', 'TkVX', text='Oĩ peteĩ ype,'),
                                    dict(entry('w:oĩ peteĩ ype#antes', 'alt', 'T0xE', text='Oĩ peteĩ ype,'), id='c0eca348b')], ensure_ascii=False))
            out = os.path.join(tmp, 'new', 'ype.jsonl')

            def run(key, *more):
                ear = ChangingEar('oĩ peteĩ ype', 'o', self.base, self.under(0, 0, 0, 0))
                with mock.patch.object(takes.recheck, 'inventory', return_value={'w:oĩ peteĩ ype': self.item}), \
                        mock.patch.object(takes.recheck, 'Ear', return_value=ear), \
                        mock.patch.object(takes.recheck, 'installed', return_value=files), changes_stood_in(), \
                        mock.patch.object(sys, 'argv', ['takes.py', key, '--against', 'oĩ peteĩ hype', 'oĩ peteĩ vype',
                                                        '--page', page, '--out', out, *more]), \
                        contextlib.redirect_stdout(io.StringIO()) as said:
                    takes.main()
                return said.getvalue().splitlines()

            said = run('w:oĩ peteĩ ype')
            self.assertEqual(said[0], "w:oĩ peteĩ ype (tp-sound-g2.js, sha1 " + __import__('hashlib').sha1(b'TkVX').hexdigest()[:10]
                             + "): heard 'oĩ peteĩ ype' exactly from its MP3: over «oĩ peteĩ hype» +5.62, over «oĩ peteĩ vype» +4.23")
            self.assertEqual(said[-1], '  the least under the four changes: over «oĩ peteĩ hype» +5.62 (30 ms more silence before), '
                                       'over «oĩ peteĩ vype» +4.23 (30 ms more silence before)')
            self.assertEqual(len(said), 6)
            said = run('w:oĩ peteĩ ype#antes')
            self.assertTrue(said[0].startswith("w:oĩ peteĩ ype#antes (the listening page's entry c0eca348b, sha1 "), said[0])
            with open(out, encoding='utf-8') as f:
                rows = [json.loads(x) for x in f]
            self.assertEqual([(r['key'], r['sha1'], r['margins']['oĩ peteĩ hype']) for r in rows],
                             [('w:oĩ peteĩ ype', __import__('hashlib').sha1(b'TkVX').hexdigest()[:10], 5.62),
                              ('w:oĩ peteĩ ype#antes', __import__('hashlib').sha1(b'T0xE').hexdigest()[:10], 5.62)])
            with self.assertRaises(SystemExit):
                with contextlib.redirect_stderr(io.StringIO()):
                    run('w:oĩ peteĩ ype', '--takes', '1-2')


class CutEar(ChangingEar):
    """ChangingEar as cut.py uses it too: a text as the recognizer's letters (ids: one sign a letter, «|» a word break),
    the frames of what it heard as an array (cut.align, stood in, reads them), and as its first sign the first letter
    of what it heard"""

    def ids(self, text):
        return [self.vocab['|'] if ch == ' ' else self.vocab[ch] for ch in ms.clean(text)]

    def listen(self, w):
        heard, logp = super().listen(w)
        logp.signs = [0, 2, 1, self.vocab[heard[0]], 0]
        logp.numpy = lambda: logp
        return heard, logp


class Held(unittest.TestCase):
    """takes.py and cut.py on a held key (one no sound file has a clip of), through their main(), with stand-ins for the
    voice, the recognizer, the four small changes and the MP3 (as Folders and Against stand in for them): a held key
    with no end in the inventory is made and measured with its text's last word as its end (takes.item_end), and --pick
    writes the chosen take's report with that end; a key with no end that a sound file has a clip of is still refused;
    with no installed clip to beat, --pick's bar is +2; cut.py measures a cut of a held word with the word as its end;
    it cuts a held phrase out of its own takes where the voice said something before it («yche juru»); and a word out of
    another item's own takes, by that item's key ({"item": KEY}, --item KEY)"""
    # held (heard «jagua oĩ tupã ykére»), no end in the inventory: its end is its text's last word, ykére
    line = {'grade': 'g2', 'key': 'w:jagua oĩ tupa ykére', 'text': 'Jagua oĩ tupa ykére', 'kind': 'word',
            'es': 'El perro está al lado de la cama'}
    # held (heard «esa»), no end in the inventory: its end is the word
    tesa = {'grade': 'g1', 'key': 'w:tesa', 'text': 'tesa', 'kind': 'word', 'es': 'ojo'}
    REFUSED = ('w:tesa: no end in the inventory (the rule is for the words the rhyme game names aloud, and for a held '
               'key, which no sound file has a clip of)')

    def setUp(self):
        self.tmp = tempfile.mkdtemp()
        self.addCleanup(shutil.rmtree, self.tmp, True)
        self.project = os.path.join(self.tmp, 'project')
        os.makedirs(self.project)
        self.sound('w:avati')

    def tearDown(self):
        shutil.rmtree(self.tmp)

    def sound(self, *keys):
        """1.º grado's sound file of the project the tools read (--project), with a clip of each key"""
        clips = ''.join(f'  c[{json.dumps(k, ensure_ascii=False)}] = {{ b: "QVZB", ms: 600, kind: "synthetic" }};\n'
                        for k in keys)
        write(os.path.join(self.project, 'tp-sound-g1.js'),
              '(function () {\n  var c = window.__tpClips = window.__tpClips || {};\n' + clips + '})();\n')

    def main(self, tool, item, ear, *argv, take=None, more=()):
        """tool.main() on argv and --project (the sound file above), the inventory holding item (and the items more),
        the recognizer ear, take n of a text the bytes «TEXT #n» (the voice stood in; or take(item, n)), the four
        changes and the MP3 stood in: what it printed"""
        self.voice = mock.Mock(sr=16000)
        self.voice.take.side_effect = take or (lambda x, n: f"{x['text']} #{n + 1}".encode('utf-8'))
        with mock.patch.object(takes.recheck, 'inventory', return_value={i['key']: i for i in (item, *more)}), \
                mock.patch.object(takes.recheck, 'Ear', return_value=ear) as self.Ear, \
                mock.patch.object(takes.ms, 'Voice', return_value=self.voice) as self.Voice, changes_stood_in(), \
                mock.patch.object(sys, 'argv', [tool.__file__, *argv, '--project', self.project]), \
                contextlib.redirect_stdout(io.StringIO()) as said:
            tool.main()
        return said.getvalue().splitlines()

    def lines(self, path):
        with open(path, encoding='utf-8') as f:
            return [json.loads(x) for x in f]

    def row(self, take, least, **kw):
        """a take of tesa as takes.py writes it: heard exactly, firm, its smallest margin least"""
        return dict(takes.planned(self.tesa, take), key='w:tesa', text='tesa', ms=640, heard='tesa', score=0.0,
                    exact=True, passes=True, why=[], first='t', first_ok=True, last=least, last_alt='tea',
                    pre=least + 1, pre_alt='htesa', least=least, firm=True, firm_least=least - 0.25,
                    b64=f'VEVTQSM{take}', **kw)

    def test_a_held_key_with_no_end_is_made_and_measured_with_its_text_s_last_word_as_its_end(self):
        text = 'jagua oĩ tupa ykére'
        # take 1 heard as the held clip was («… tupã …»), take 2 with its last syllable cut short («… ykér», which the
        # judge alone passes: one letter of five), take 3 exactly, and so under each of the four changes
        right = {text: -10.0, 'jagua oĩ tupa ykée': -13.25, 'hjagua oĩ tupa ykére': -14.5}
        under = {'Jagua oĩ tupa ykére #1': ('jagua oĩ tupã ykére', {text: -12.0, 'jagua oĩ tupã ykére': -10.0}),
                 'Jagua oĩ tupa ykére #2': ('jagua oĩ tupa ykér', {text: -11.0, 'jagua oĩ tupa ykér': -10.0}),
                 'Jagua oĩ tupa ykére #3': (text, right)}
        under.update({c: (text, dict(right, **{'jagua oĩ tupa ykée': -13.0})) for c in takes.CHANGES})
        out, pick = os.path.join(self.tmp, 'takes', 'jagua.jsonl'), os.path.join(self.tmp, 'pick')
        said = self.main(takes, self.line, ChangingEar(text, 'j', right, under), 'w:jagua oĩ tupa ykére',
                         '--takes', '1-3', '--out', out, '--pick', pick)
        rows = self.lines(out)
        self.assertEqual([(r['take'], r['rate'], r['seed'], r['pause'], r['key'], r['text']) for r in rows],
                         [(*takes.planned(self.line, t).values(), self.line['key'], self.line['text'])
                          for t in (1, 2, 3)])
        # measured with ykére as its end: take 1 ends with it whole (a letter of tupa alone is wrong), take 2 lost it
        self.assertEqual([(r['heard'], r['exact'], r['passes'], r['why'], r['first_ok']) for r in rows],
                         [('jagua oĩ tupã ykére', False, False, [], True),
                          ('jagua oĩ tupa ykér', False, False, ['lost_end'], True), (text, True, True, [], True)])
        self.assertTrue(ms.judge('Jagua oĩ tupa ykére', 'jagua oĩ tupa ykér')['ok'])
        self.assertEqual([(r['last'], r['last_alt'], r['least'], r['firm']) for r in rows],
                         [(-2.0, 'jagua oĩ tupã ykére', -2.0, False), (-1.0, 'jagua oĩ tupa ykér', -1.0, False),
                          (3.25, 'jagua oĩ tupa ykée', 3.25, True)])
        self.assertEqual((rows[2]['pre'], rows[2]['pre_alt'], rows[2]['firm_least']),
                         (4.5, 'hjagua oĩ tupa ykére', 3.0))
        self.assertEqual([x.endswith('CANDIDATE') for x in said[:3]], [False, False, True])
        # --pick: no sound file has its clip, so the bar is +2; take 3 is written as a run's report, with its end, which
        # recheck.py --run --pick judges it with when it hears it again
        self.assertIn('w:jagua oĩ tupa ykére: no sound file has a clip: the bar is +2.00', said)
        report = read_json(os.path.join(pick, 'report.json'))
        self.assertEqual([(e['key'], e['text'], e['end'], e['exact'], e['takes'], e['tries'][0]['take'], e['heard'],
                           e['b64'], e['made']) for e in report],
                         [(self.line['key'], self.line['text'], 'ykére', True, 3, 2, text, rows[2]['b64'],
                           takes.source(rows[2]))])
        self.assertFalse(ms.judge(report[0]['text'], 'jagua oĩ tupa ykér', report[0])['ok'])

    def test_a_key_with_no_end_that_a_sound_file_has_a_clip_of_is_still_refused(self):
        # tesa again, its clip now in 1.º grado's sound file: refused, before the voice or the recognizer is loaded
        self.sound('w:avati', 'w:tesa')
        out, pick, rows = (os.path.join(self.tmp, *p) for p in (('takes', 'tesa.jsonl'), ('pick',), ('rows.jsonl',)))
        write(rows, json.dumps(self.row(8, 2.5)) + '\n')
        for argv in (('--takes', '1-2', '--out', out), ('--pick', pick, '--rows', rows)):
            with self.assertRaises(SystemExit) as stop:
                self.main(takes, self.tesa, ChangingEar('tesa', 't', {'tesa': -10.0}), 'w:tesa', *argv)
            self.assertEqual(stop.exception.code, self.REFUSED)
            self.Voice.assert_not_called()
            self.Ear.assert_not_called()
        self.assertFalse(os.path.exists(out) or os.path.exists(pick))

    def test_pick_on_a_held_key_has_the_bar_of_plus_2(self):
        rows, more, pick = (os.path.join(self.tmp, p) for p in ('tesa.jsonl', 'tesa-more.jsonl', 'pick'))
        write(rows, json.dumps(self.row(5, 1.9)) + '\n')
        said = self.main(takes, self.tesa, None, 'w:tesa', '--pick', pick, '--rows', rows)
        self.assertIn('w:tesa: no sound file has a clip: the bar is +2.00', said)
        self.assertEqual(said[-1], 'install nothing: no firm candidate reaches the bar')
        self.assertFalse(os.path.exists(os.path.join(pick, 'report.json')))
        # a candidate at +2.00 reaches it, and is written as a run's report, with tesa as its end
        write(more, json.dumps(self.row(8, 2.0)) + '\n')
        said = self.main(takes, self.tesa, None, 'w:tesa', '--pick', pick, '--rows', rows, more)
        reach = [(x.strip().split(':')[0], x.endswith('<- reaches the bar')) for x in said if x.startswith('  take ')]
        self.assertEqual(reach, [(takes.source(self.row(8, 2.0)), True), (takes.source(self.row(5, 1.9)), False)])
        self.assertEqual(said[-1], f"install: {takes.source(self.row(8, 2.0))}, least +2.00 -> "
                                   f"{os.path.join(pick, 'report.json')}")
        report = read_json(os.path.join(pick, 'report.json'))
        self.assertEqual([(e['key'], e['end'], e['takes'], e['tries'][0]['take'], e['b64']) for e in report],
                         [('w:tesa', 'tesa', 8, 7, 'VEVTQSM8')])

    def test_cut_measures_a_cut_of_a_held_word_with_the_word_as_its_end(self):
        # cut.py tesa on takes 1 and 2 of «Che tesa»: each sign of what is heard is one frame, one byte of the take (the
        # alignment, the cut, its fades, trim and finish stood in), so the cut is the take from tesa's first letter to
        # its end; the first cut is heard «tesa» exactly, the second «esa», as the held clip was
        phrases, out = os.path.join(self.tmp, 'phrases.json'), os.path.join(self.tmp, 'cuts', 'tesa-cuts.jsonl')
        write(phrases, json.dumps([{'text': 'Che tesa', 'kind': 'phrase'}]))
        right = {'tesa': -10.0, 'tea': -13.5, 'htesa': -15.0}
        under = {'Che tesa #1': ('che tesa', {}), 'Che tesa #2': ('che tesa', {}), 'tesa #1': ('tesa', right),
                 'tesa #2': ('esa', {'tesa': -12.0, 'esa': -10.0})}
        under.update({c: ('tesa', right) for c in takes.CHANGES})
        where = lambda w, frames, start, end, sr: (frames[start][0],
                                                   len(w) if end == len(frames) - 1 else frames[end][1] + 1)
        with mock.patch.object(cut, 'align', lambda logp, ids, blank: [(k, k) for k in range(len(ids))]), \
                mock.patch.object(cut, 'where', where), \
                mock.patch.object(cut, 'fade', lambda w, a, b, sr, ms_=cut.FADE: w[a:b]), \
                mock.patch.object(cut.ms, 'trim', lambda w, sr: w), \
                mock.patch.object(cut.ms, 'finish', lambda w, sr: w):
            said = self.main(cut, self.tesa, CutEar('che tesa', 'c', {}, under), 'tesa', phrases, '1-2', out)
        rows = self.lines(out)
        self.assertEqual([(r['phrase'], r['take'], r['heard_take'], r['cut'], r['key'], r['text']) for r in rows],
                         [('Che tesa', t, 'che tesa', True, 'w:tesa', 'tesa') for t in (1, 2)])
        # measured with tesa as its end: «esa» lost its end too (without an end, only its first letter)
        self.assertEqual([(r['heard'], r['exact'], r['passes'], r['why'], r['first'], r['first_ok']) for r in rows],
                         [('tesa', True, True, [], 't', True),
                          ('esa', False, False, ['lost_first', 'lost_end'], 'e', False)])
        self.assertEqual(ms.reasons(ms.judge('tesa', 'esa')), ['lost_first'])
        self.assertEqual([(r['last'], r['last_alt'], r['pre'], r['least'], r['firm']) for r in rows],
                         [(3.5, 'tea', 5.0, 3.5, True), (-2.0, 'esa', 28.0, -2.0, False)])
        self.assertEqual([takes.candidate(r) for r in rows], [True, False])
        self.assertEqual([x.endswith('CANDIDATE') for x in said], [True, False])

    def test_cut_cuts_a_held_phrase_out_of_its_own_takes_where_the_voice_said_something_before_it(self):
        # cut.py «w:che juru» on its own takes 1-4 ({"own": true}), each take the bytes of what is heard in it, each
        # sign of that one frame, one byte (stood in as above): take 1 heard «yche juru» (as 30 of its 192 takes were),
        # cut where its c starts; take 2 «pe che juru», cut the same; take 3 «che juru», the phrase alone (a take, not
        # a cut); take 4 «yche jura», not heard
        juru = {'grade': 'pre', 'key': 'w:che juru', 'text': 'Che juru', 'kind': 'word', 'es': 'mi boca'}
        phrases, out = os.path.join(self.tmp, 'own.json'), os.path.join(self.tmp, 'cuts', 'che-juru-own.jsonl')
        write(phrases, json.dumps([{'own': True}]))
        text = 'che juru'
        heard = {1: 'yche juru', 2: 'pe che juru', 3: text, 4: 'yche jura'}
        right = {text: -10.0, 'che juvu': -13.0, 'yche juru': -14.25}
        under = {f'{h} #{n}': (h, {}) for n, h in heard.items()}
        under.update({'che juru #1': (text, right), 'che juru #2': (text, dict(right, **{'che juvu': -11.0}))})
        under.update({c: (text, right) for c in takes.CHANGES})
        where = lambda w, frames, start, end, sr: (frames[start][0],
                                                   len(w) if end == len(frames) - 1 else frames[end][1] + 1)
        with mock.patch.object(cut, 'align', lambda logp, ids, blank: [(k, k) for k in range(len(ids))]), \
                mock.patch.object(cut, 'where', where), \
                mock.patch.object(cut, 'fade', lambda w, a, b, sr, ms_=cut.FADE: w[a:b]), \
                mock.patch.object(cut.ms, 'trim', lambda w, sr: w), \
                mock.patch.object(cut.ms, 'finish', lambda w, sr: w):
            said = self.main(cut, juru, CutEar(text, 'c', {}, under), 'w:che juru', phrases, '1-4', out,
                             take=lambda x, n: f'{heard[n + 1]} #{n + 1}'.encode('utf-8'))
        # each take is the key's own (its schedule: the takes takes.py measured)
        self.assertEqual([self.voice.take.call_args_list[k].args for k in range(4)], [(juru, n) for n in range(4)])
        rows = self.lines(out)
        self.assertEqual([(r['take'], r['rate'], r['seed'], r['pause']) for r in rows],
                         [tuple(takes.planned(juru, t).values()) for t in (1, 2, 3, 4)])
        self.assertEqual([(r['phrase'], r['own'], r['heard_take'], r['cut'], r['key']) for r in rows],
                         [('Che juru', True, heard[t], t < 3, 'w:che juru') for t in (1, 2, 3, 4)])
        self.assertEqual([r['why'] for r in rows[2:]], ['heard as «che juru» alone: a take, not a cut', '«che juru» not heard'])
        # the cuts start where its c does: take 1's second byte (y, then c), take 2's fourth (p, e, a word break, then
        # c: the break is no letter's frame), so each is heard «che juru»
        self.assertEqual([(r['heard'], r['exact'], r['passes'], r['why'], r['first'], r['first_ok']) for r in rows[:2]],
                         [(text, True, True, [], 'c', True)] * 2)
        self.assertEqual([(r['last'], r['last_alt'], r['pre'], r['pre_alt'], r['least'], r['firm']) for r in rows[:2]],
                         [(3.0, 'che juvu', 4.25, 'yche juru', 3.0, True), (1.0, 'che juvu', 4.25, 'yche juru', 1.0, True)])
        self.assertEqual([takes.candidate(r) for r in rows[:2]], [True, True])
        self.assertEqual([bool(r.get('b64')) for r in rows], [True, True, False, False])     # --pick reads the cuts
        self.assertEqual(takes.source(rows[0]), f"cut from its own take 1 (rate {rows[0]['rate']}, seed {rows[0]['seed']})"
                                                f", from {rows[0]['cut_from_ms']} ms")
        self.assertEqual([x.endswith('CANDIDATE') for x in said], [True, True, False, False])
        self.assertEqual(said[2], "«Che juru» take 3: heard 'che juru': heard as «che juru» alone: a take, not a cut, no cut")


    def test_cut_finds_a_word_heard_joined_to_the_word_before_it_or_with_the_acute(self):
        # cut.py pira on takes 1-5 of «ko pira» (each take the bytes of what is heard in it, each sign one frame, one
        # byte: stood in as above): take 1 heard «ko píra», cut where its p starts; take 2 «kopira» (ko and pira said as
        # one word, as 15 of the round's 72 takes of it were), cut the same; take 3 «pira», the carrier's ko not heard:
        # nothing to cut it out of; take 4 «ko pira pira», heard twice; take 5 «ko pyra», not heard
        pira = {'grade': 'g1', 'key': 'w:pira', 'text': 'pira', 'kind': 'word', 'es': 'pez'}
        phrases, out = os.path.join(self.tmp, 'phrases.json'), os.path.join(self.tmp, 'cuts', 'pira-cuts.jsonl')
        write(phrases, json.dumps([{'text': 'ko pira', 'kind': 'phrase'}]))
        heard = {1: 'ko píra', 2: 'kopira', 3: 'pira', 4: 'ko pira pira', 5: 'ko pyra'}
        right = {'pira': -10.0, 'pia': -13.5, 'hpira': -15.0}
        under = {f'{h} #{n}': (h, {}) for n, h in heard.items()}
        under.update({'píra #1': ('pira', right), 'pira #2': ('pira', right)})
        under.update({c: ('pira', right) for c in takes.CHANGES})
        ear = CutEar('ko pira', 'k', {}, under)
        ear.vocab.setdefault('í', len(ear.vocab))
        where = lambda w, frames, start, end, sr: (frames[start][0],
                                                   len(w) if end == len(frames) - 1 else frames[end][1] + 1)
        with mock.patch.object(cut, 'align', lambda logp, ids, blank: [(k, k) for k in range(len(ids))]), \
                mock.patch.object(cut, 'where', where), \
                mock.patch.object(cut, 'fade', lambda w, a, b, sr, ms_=cut.FADE: w[a:b]), \
                mock.patch.object(cut.ms, 'trim', lambda w, sr: w), \
                mock.patch.object(cut.ms, 'finish', lambda w, sr: w):
            said = self.main(cut, pira, ear, 'pira', phrases, '1-5', out,
                             take=lambda x, n: f'{heard[n + 1]} #{n + 1}'.encode('utf-8'))
        # each take is the carrier's (its own key's schedule), not the word's
        self.assertEqual([self.voice.take.call_args_list[k].args for k in range(5)],
                         [(cut.phrase_item('ko pira'), n) for n in range(5)])
        rows = self.lines(out)
        self.assertEqual([(r['take'], r['phrase'], r['heard_take'], r['cut'], 'own' in r) for r in rows],
                         [(t, 'ko pira', heard[t], t < 3, False) for t in (1, 2, 3, 4, 5)])
        # the cuts start where its p does: take 1's fourth byte (k, o, a word break, then p), take 2's third
        self.assertEqual([base64.b64decode(r['b64']).decode('utf-8') for r in rows[:2]], ['píra #1', 'pira #2'])
        self.assertEqual([(r['heard'], r['exact'], r['first_ok'], r['least'], r['firm']) for r in rows[:2]],
                         [('pira', True, True, 3.5, True)] * 2)
        self.assertEqual([r['why'] for r in rows[2:]], ['heard as «pira» alone: nothing to cut it out of',
                                                        '«pira» heard 2 times', '«pira» not heard'])
        self.assertEqual([x.endswith('CANDIDATE') for x in said], [True, True, False, False, False])
        self.assertEqual(takes.source(rows[1]), f"cut from take 2 of «ko pira» (rate {rows[1]['rate']}, seed "
                                                f"{rows[1]['seed']}), from {rows[1]['cut_from_ms']} ms")

    def test_cut_makes_a_cut_of_a_word_s_own_take_again_from_where_it_was_cut(self):
        # cut.py "w:che akã" --own --take 137 --from 198, as the record gave «Che akã»'s clip at the round's second pass
        # (the third gave it a cut from «Kóva che akã»): the word's own take 137 (its schedule's take 136, counted from
        # 0), cut from 198 ms to its end, measured, compared byte for byte with the clip the sound files hold (here a
        # stand-in with the same bytes), and added to --out
        aka = {'grade': 'g1', 'key': 'w:che akã', 'text': 'Che akã', 'kind': 'word', 'es': 'Mi cabeza'}
        clip = base64.b64encode('che akã'.encode('utf-8')).decode()
        write(os.path.join(self.project, 'tp-sound-g1.js'),
              '(function () {\n  var c = window.__tpClips = window.__tpClips || {};\n'
              f'  c["w:che akã"] = {{ b: "{clip}", ms: 916, kind: "synthetic" }};\n}})();\n')
        right = {'che akã': -10.0, 'che aã': -14.0, 'peche akã': -15.5}
        under = {'che akã': ('che akã', right)}
        under.update({c: ('che akã', right) for c in takes.CHANGES})
        ear = CutEar('che akã', 'c', {}, under)
        ear.vocab.setdefault('ã', len(ear.vocab))
        out = os.path.join(self.tmp, 'again', 'che-aka.jsonl')
        before = ('p' * 3168).encode('utf-8')         # 198 ms at 16 kHz, one byte a sample: «pe…» before the word
        with mock.patch.object(cut, 'fade', lambda w, a, b, sr, ms_=cut.FADE: w[a:b]), \
                mock.patch.object(cut.ms, 'trim', lambda w, sr: w), \
                mock.patch.object(cut.ms, 'finish', lambda w, sr: w):
            said = self.main(cut, aka, ear, 'w:che akã', '--own', '--take', '137', '--from', '198', '--out', out,
                             take=lambda x, n: before + 'che akã'.encode('utf-8'))
        # the take is the word's own: its inventory item, take 137 of its schedule
        self.assertEqual(self.voice.take.call_args_list, [mock.call(aka, 136)])
        rows = self.lines(out)
        self.assertEqual([(r['key'], r['phrase'], r['own'], r['take'], r['cut_from_ms'], r['heard'], r['firm'])
                          for r in rows], [('w:che akã', 'Che akã', True, 137, 198.0, 'che akã', True)])
        self.assertEqual((rows[0]['rate'], rows[0]['seed'], rows[0]['pause']), tuple(takes.planned(aka, 137).values())[1:])
        self.assertEqual(takes.source(rows[0]), f"cut from its own take 137 (rate {rows[0]['rate']}, seed "
                                                f"{rows[0]['seed']}, the pause first), from 198.0 ms")
        self.assertEqual(said[-1], "  tp-sound-g1.js's w:che akã: 8 bytes, 916 ms: the same bytes")
        # --phrase and --own together are refused before the voice or the recognizer is loaded
        for argv in (('--own', '--phrase', 'Che akã', '--take', '137'), ('--own',)):
            with self.assertRaises(SystemExit), contextlib.redirect_stderr(io.StringIO()):
                self.main(cut, aka, ear, 'w:che akã', *argv)
            self.Voice.assert_not_called()
            self.Ear.assert_not_called()

    def test_cut_cuts_a_word_out_of_another_item_s_own_takes_by_its_key(self):
        # cut.py tĩ on takes 1-3 of Preescolar's Say line by its key ({"item": "w:akã, tesa, tĩ, juru"}): the line's own
        # takes (its key keeps its commas, so its seeds are not those of its text as a phrase, w:akã tesa tĩ juru),
        # each the bytes of what is heard in it, each sign one frame, one byte (stood in as above): take 1 heard «aka
        # tesa tĩ», cut where its t starts; take 2 «aka tesa ti», not heard; take 3 «tĩ», nothing to cut it out of
        ti = {'grade': 'g1', 'key': 'w:tĩ', 'text': 'tĩ', 'kind': 'word', 'es': 'nariz'}
        line = {'grade': 'pre', 'key': 'w:akã, tesa, tĩ, juru', 'text': 'Akã, tesa, tĩ, juru!', 'kind': 'phrase',
                'es': '¡Cabeza, ojos, nariz, boca!'}
        phrases, out = os.path.join(self.tmp, 'line.json'), os.path.join(self.tmp, 'cuts', 'ti-line.jsonl')
        write(phrases, json.dumps([{'item': line['key']}]))
        heard = {1: 'aka tesa tĩ', 2: 'aka tesa ti', 3: 'tĩ'}
        right = {'tĩ': -10.0, 'ti': -13.0, 'htĩ': -14.5}
        under = {f'{h} #{n}': (h, {}) for n, h in heard.items()}
        under.update({'tĩ #1': ('tĩ', right)})
        under.update({c: ('tĩ', right) for c in takes.CHANGES})
        ear = CutEar('aka tesa tĩ', 'a', {}, under)
        ear.vocab.setdefault('ĩ', len(ear.vocab))
        take = lambda x, n: f'{heard[n + 1]} #{n + 1}'.encode('utf-8')
        where = lambda w, frames, start, end, sr: (frames[start][0],
                                                   len(w) if end == len(frames) - 1 else frames[end][1] + 1)
        with mock.patch.object(cut, 'align', lambda logp, ids, blank: [(k, k) for k in range(len(ids))]), \
                mock.patch.object(cut, 'where', where), \
                mock.patch.object(cut, 'fade', lambda w, a, b, sr, ms_=cut.FADE: w[a:b]), \
                mock.patch.object(cut.ms, 'trim', lambda w, sr: w), \
                mock.patch.object(cut.ms, 'finish', lambda w, sr: w):
            said = self.main(cut, ti, ear, 'tĩ', phrases, '1-3', out, take=take, more=(line,))
        # each take is the line's own (its inventory item: its key's schedule), not its text's as a phrase
        self.assertEqual([self.voice.take.call_args_list[k].args for k in range(3)], [(line, n) for n in range(3)])
        self.assertNotEqual(takes.planned(line, 1), takes.planned(cut.phrase_item(line['text']), 1))
        rows = self.lines(out)
        self.assertEqual([(r['take'], r['rate'], r['seed'], r['pause']) for r in rows],
                         [tuple(takes.planned(line, t).values()) for t in (1, 2, 3)])
        self.assertEqual([(r['phrase'], r['item'], 'own' in r, r['heard_take'], r['cut'], r['key']) for r in rows],
                         [(line['text'], line['key'], False, heard[t], t == 1, 'w:tĩ') for t in (1, 2, 3)])
        self.assertEqual([r['why'] for r in rows[1:]], ['«tĩ» not heard', 'heard as «tĩ» alone: nothing to cut it out of'])
        # the cut starts where its t does (the tenth byte: a, k, a, a word break, t, e, s, a, a word break, then t)
        self.assertEqual(base64.b64decode(rows[0]['b64']).decode('utf-8'), 'tĩ #1')
        self.assertEqual((rows[0]['heard'], rows[0]['exact'], rows[0]['first_ok'], rows[0]['firm']), ('tĩ', True, True, True))
        lead = ', the pause first' if rows[0]['pause'] else ''
        self.assertEqual(takes.source(rows[0]), f"cut from take 1 of the inventory item «Akã, tesa, tĩ, juru!» (rate "
                                                f"{rows[0]['rate']}, seed {rows[0]['seed']}{lead}), from "
                                                f"{rows[0]['cut_from_ms']} ms")
        self.assertEqual([x.endswith('CANDIDATE') for x in said], [True, False, False])
        # one cut again from the line's own take: --item KEY
        again = os.path.join(self.tmp, 'again', 'ti.jsonl')
        with mock.patch.object(cut, 'fade', lambda w, a, b, sr, ms_=cut.FADE: w[a:b]), \
                mock.patch.object(cut.ms, 'trim', lambda w, sr: w), \
                mock.patch.object(cut.ms, 'finish', lambda w, sr: w):
            self.main(cut, ti, ear, 'tĩ', '--item', line['key'], '--take', '1', '--out', again, take=take, more=(line,))
        self.assertEqual(self.voice.take.call_args_list, [mock.call(line, 0)])
        self.assertEqual([(r['phrase'], r['item'], r['take'], r['seed']) for r in self.lines(again)],
                         [(line['text'], line['key'], 1, rows[0]['seed'])])
        # with --phrase or --own too, or a key not in the inventory (the line's text as a phrase), refused before the
        # voice or the recognizer is loaded; so too a list of phrases with such an item
        for argv in (('--item', line['key'], '--own', '--take', '1'),
                     ('--item', line['key'], '--phrase', 'tesa ha tĩ', '--take', '1'),
                     ('--item', 'w:akã tesa tĩ juru', '--take', '1')):
            with self.assertRaises(SystemExit), contextlib.redirect_stderr(io.StringIO()):
                self.main(cut, ti, ear, 'tĩ', *argv, more=(line,))
            self.Voice.assert_not_called()
            self.Ear.assert_not_called()
        write(phrases, json.dumps([{'item': 'w:akã tesa tĩ juru'}]))
        with self.assertRaises(SystemExit) as stop:
            self.main(cut, ti, ear, 'tĩ', phrases, '1-3', out, more=(line,))
        self.assertEqual(stop.exception.code, 'w:akã tesa tĩ juru: not in the inventory')
        self.Voice.assert_not_called()
        self.Ear.assert_not_called()

@unittest.skipIf(np is None, 'numpy is not installed here: the tests of the four changes on waves are skipped')
class Changes(unittest.TestCase):
    """the four small changes of a clip's decoded MP3 (takes.changed), and a take's own steps (make_sound.trim, finish),
    on sample arrays"""

    def test_the_four_changes(self):
        w = np.array([0.0, 0.25, -0.5, 0.125], np.float32)
        got = takes.changed(w, 1000)        # 30 ms at 1000 samples a second: 30 samples
        self.assertEqual([c[0] for c in got], list(takes.CHANGES))
        self.assertEqual([c[2] for c in got], [32, 32, 32, 64])
        silence, peak, twice, kbps64 = (c[1] for c in got)
        self.assertEqual(len(silence), 34)
        self.assertFalse(silence[:30].any())
        self.assertTrue(np.array_equal(silence[30:], w))
        self.assertAlmostEqual(float(np.abs(peak).max()), 0.7, places=6)
        self.assertTrue(np.allclose(peak, w * 1.4))
        self.assertEqual((silence.dtype, peak.dtype), (np.float32, np.float32))
        self.assertTrue(np.array_equal(twice, w) and np.array_equal(kbps64, w))

    def test_a_take_is_trimmed_padded_and_scaled_as_make_sound_makes_it(self):
        sr = 1000
        w = np.zeros(1000, np.float32)
        w[400:500] = 0.5
        w[450] = -1.0
        w[100] = 0.01                       # under 2 % of the peak: silence to trim
        t = ms.trim(w, sr)
        self.assertEqual(len(t), (499 + 80) - (400 - 30))   # 30 ms before the first loud sample, 80 ms after the last
        self.assertTrue(np.array_equal(t, w[370:579]))
        f = ms.finish(t, sr)
        self.assertEqual(len(f), len(t) + 50 + 120)
        self.assertFalse(f[:50].any() or f[-120:].any())
        self.assertAlmostEqual(float(np.abs(f).max()), 0.9, places=6)


@unittest.skipIf(np is None, 'numpy is not installed here: the tests of cut.py on waves are skipped')
class Cut(unittest.TestCase):
    """cut.py's steps that need no model: the quietest 10 ms, the fades, where a word's letters are cut out of a take by
    the recognizer's alignment, the alignment itself, and where the word is in what was heard"""

    def test_the_quietest_10_ms(self):
        w = np.ones(1600, np.float32)
        w[640:800] = 0
        self.assertEqual(cut.quiet(w, 0, 1600, 16000), 720)
        self.assertEqual(cut.quiet(w, 900, 1000, 16000), 900)     # less than 10 ms between: where it starts

    def test_a_cut_is_faded_in_and_out_but_not_at_the_take_s_own_start_or_end(self):
        w = np.ones(4000, np.float32)
        c = cut.fade(w, 1000, 3000, 16000, 10)
        self.assertEqual(len(c), 2000)
        self.assertEqual(float(c[0]), 0.0)
        self.assertAlmostEqual(float(c[159]), 1.0, places=6)
        self.assertAlmostEqual(float(c[-1]), 0.0, places=6)
        self.assertTrue(np.array_equal(c[160:-160], w[1160:2840]))
        self.assertTrue(np.array_equal(cut.fade(w, 0, 4000, 16000), w))
        self.assertEqual(float(cut.fade(w, 0, 3000, 16000)[0]), 1.0)

    def test_a_word_is_cut_at_the_quietest_10_ms_between_its_letters_and_the_next(self):
        hop = cut.HOP
        frames = [(1, 2), (3, 4), (5, 6), (7, 8), (11, 12), (13, 14)]    # the word's four letters, then two more
        w = np.ones(30 * hop, np.float32)
        w[9 * hop + 128: 9 * hop + 288] = 0     # between its last letter (frames 7-8) and the next (frame 11)
        self.assertEqual(cut.where(w, frames, 0, 3, 16000), (0, 9 * hop + 208))
        w = np.ones(30 * hop, np.float32)
        w[3 * hop: 3 * hop + 160] = 0           # between the letter before (frames 1-2) and its first (frame 3)
        self.assertEqual(cut.where(w, frames, 1, 3, 16000)[0], 3 * hop + 80)
        self.assertEqual(cut.where(w, frames, 1, 5, 16000)[1], len(w))   # the take's last letter: to its end
        self.assertIsNone(cut.where(w, [(1, 2), (None, None), (5, 6)], 2, 2, 16000))

    def test_the_alignment_gives_each_sign_its_frames(self):
        best = [0, 1, 1, 0, 2, 2, 0]            # frames 1-2 say sign 1, frames 4-5 sign 2 (0 is the blank)
        logp = np.full((7, 3), -10.0)
        logp[np.arange(7), best] = 0.0
        self.assertEqual(cut.align(logp, [1, 2], 0), [(1, 2), (4, 5)])
        best = [1, 0, 1]                        # the same sign twice, a blank between
        logp = np.full((3, 2), -10.0)
        logp[np.arange(3), best] = 0.0
        self.assertEqual(cut.align(logp, [1, 1], 0), [(0, 0), (2, 2)])


class Places(unittest.TestCase):
    """where cut.py finds the word in what was heard in a take (cut.places, cut.letters: once, as the check reads it,
    with something before or after it), and when a take is the word's own (cut.source_of); no model, no numpy"""

    class Spelling:                             # the recognizer's: one sign a letter
        ids = staticmethod(lambda t: [c for c in t if c != ' '])

    @staticmethod
    def item(text):
        return {'key': 'w:' + ms.clean(text), 'text': text, 'kind': 'word'}

    def find(self, said, text, own=False):
        return cut.letters(self.Spelling, said, self.item(text), own)

    def test_where_the_word_is_in_what_was_heard(self):
        self.assertEqual(self.find('avati ha kumanda', 'avati'), ((0, 4), None))
        self.assertEqual(self.find("ko'ã avati", 'avati'), ((4, 8), None))
        self.assertEqual(self.find("ko'ãvati", 'avati'), (None, '«avati» not heard'))      # its a said with ã
        # a phrase: its words one after another, its spacing the recognizer's
        self.assertEqual(self.find('ko pe che juru', 'che juru'), ((4, 10), None))
        self.assertEqual(self.find('kóva chejuru', 'che juru'), ((4, 10), None))
        self.assertEqual(self.find('kope che juruete', 'che juru'), ((4, 10), None))      # joined to the word after
        self.assertEqual(self.find('che ko juru', 'che juru'), (None, '«che juru» not heard'))
        # a word heard joined to the word before it, or as the check forgives: the acute, c for k, a puso for a
        # vowel's onset (the shortest run: the cut starts at the word's own first letter)
        self.assertEqual(self.find('tesa hatĩ', 'tĩ'), ((6, 7), None))
        self.assertEqual(self.find('porundy hapa', 'pa'), ((9, 10), None))
        self.assertEqual(self.find('ko píra', 'pira'), ((2, 5), None))
        self.assertEqual(self.find('ryguasu acã', 'akã'), ((7, 9), None))
        self.assertEqual(self.find("tyche'irũ", 'irũ'), ((6, 8), None))
        self.assertEqual(self.find("peche'akã", 'che akã', own=True), ((2, 8), None))
        # in the word's own take: a sound before or after it
        self.assertEqual(self.find('peche akã', 'che akã', own=True), ((2, 7), None))
        self.assertEqual(self.find('hypira', 'pira', own=True), ((2, 5), None))
        self.assertEqual(self.find('jasyl', 'jasy', own=True), ((0, 3), None))
        # a g̃ the recognizer writes as a g, or as the mark on the vowel after it; never the other way round
        self.assertEqual(self.find('peteĩ karamegua', 'karameg̃ua'), ((5, 13), None))
        self.assertEqual(self.find('peteĩ karamegũa', 'karameg̃ua'), ((5, 13), None))
        self.assertEqual(self.find('peteĩ karanegua', 'karameg̃ua'), (None, '«karameg̃ua» not heard'))
        self.assertEqual(self.find('ko oguãta', 'oguata'), (None, '«oguata» not heard'))
        # heard as the word alone (its spacing aside): nothing to cut off
        self.assertEqual(self.find('che akã', 'che akã', own=True), (None, 'heard as «che akã» alone: a take, not a cut'))
        self.assertEqual(self.find('cheakã', 'che akã', own=True), (None, 'heard as «che akã» alone: a take, not a cut'))
        self.assertEqual(self.find('pira', 'pira'), (None, 'heard as «pira» alone: nothing to cut it out of'))
        # not heard, or heard twice: where?
        self.assertEqual(self.find('peche aka', 'che akã', own=True), (None, '«che akã» not heard'))
        self.assertEqual(self.find('hepapa', 'pa', own=True), (None, '«pa» heard 2 times'))
        self.assertEqual(self.find('aaa', 'aa', own=True), (None, '«aa» heard 2 times'))       # overlapping
        self.assertEqual(self.find('che juru che juru', 'che juru'), (None, '«che juru» heard 2 times'))

    def test_a_run_is_the_word_heard_exactly_with_its_end(self):
        # one letter wrong is within ombohesape's limit, and the check passes it, but it is not heard exactly
        self.assertTrue(ms.judge('ombohesape tape', 'ombohesaoe tape', takes.item_end(self.item('ombohesape tape')))['ok'])
        self.assertEqual(cut.places(self.Spelling, 'ko ombohesaoe tape', self.item('ombohesape tape')), [])
        self.assertEqual(cut.places(self.Spelling, 'ko ombohesape tape', self.item('ombohesape tape')), [(2, 15)])
        # a puso heard as a word break is the word heard exactly, but its end is not said whole (as takes.measure
        # judges a cut: with its end)
        self.assertEqual(cut.places(self.Spelling, 'chipa so o', self.item("so'o")), [])
        self.assertEqual(cut.places(self.Spelling, "chipa so'o", self.item("so'o")), [(5, 8)])
        # two words may share a vowel, as the check lets them: one letter fewer than the text's
        self.assertEqual(cut.places(self.Spelling, 'ko ikatúpa guapy', self.item('ikatúpa aguapy')), [(2, 13)])

    def test_a_word_is_never_cut_out_inside_a_digraph_or_before_a_letter_s_mark(self):
        # hũ is not in «chũ» (its h is ch's); in «ndaipa», pa is (n and d are one sound, a and p are not)
        self.assertEqual(cut.places(self.Spelling, 'chũ', self.item('hũ')), [])
        self.assertEqual(cut.places(self.Spelling, 'ahũ', self.item('hũ')), [(1, 2)])
        self.assertEqual(cut.places(self.Spelling, 'ndaipa', self.item('pa')), [(4, 5)])
        self.assertEqual(cut.places(self.Spelling, 'kambaka', self.item('baka')), [])     # mb
        self.assertEqual(cut.places(self.Spelling, 'kahaka', self.item('haka')), [(2, 5)])
        # g̃ is g and its mark, two signs: a run never ends between them
        self.assertEqual(cut.places(self.Spelling, unicodedata.normalize('NFC', 'hag̃ua'), self.item('hag')), [])
        self.assertEqual(cut.places(self.Spelling, 'hagua', self.item('hag')), [(0, 2)])
        # a run is the key heard exactly or nothing: a letter short is not the key
        self.assertEqual(cut.places(self.Spelling, 'pe che jur', self.item('che juru')), [])

    def test_each_of_the_six_digraphs_is_one_sound_where_a_run_would_start_and_where_it_would_end(self):
        # a run never starts on a digraph's second letter: «ko a» and the digraph and «ua» hold no «hua», «bua», «dua»,
        # «gua», «tua» or «rua», which «ko a» and that letter alone and «ua» hold; nor ends on its first: «ko ka» and
        # the digraph and «a» hold no «kac», «kam», «kan» or «kar», which «ko ka» and that letter alone and «a» hold
        for digraph in ('ch', 'mb', 'nd', 'ng', 'nt', 'rr'):
            first, second = digraph
            with self.subTest(digraph=digraph):
                self.assertEqual(cut.places(self.Spelling, 'ko a' + digraph + 'ua', self.item(second + 'ua')), [])
                self.assertEqual(cut.places(self.Spelling, 'ko a' + second + 'ua', self.item(second + 'ua')), [(3, 5)])
                self.assertEqual(cut.places(self.Spelling, 'ko ka' + digraph + 'a', self.item('ka' + first)), [])
                self.assertEqual(cut.places(self.Spelling, 'ko ka' + first + 'a', self.item('ka' + first)), [(2, 4)])
        # so in words the voice says: tĩ is not in «mborevintĩ» (its t is nt's), guasu not in «ko nguasu», daipa not in
        # «pe ndaipa», ru not in «karru», and kan not in «kanta» (its n is nt's)
        for said, text in (('mborevintĩ', 'tĩ'), ('ko nguasu', 'guasu'), ('pe ndaipa', 'daipa'), ('karru', 'ru'),
                           ('kanta', 'kan')):
            self.assertEqual(self.find(said, text), (None, f'«{text}» not heard'))
        self.assertEqual(self.find('mborevitĩ', 'tĩ'), ((7, 8), None))
        self.assertEqual(self.find('karu', 'ru'), ((2, 3), None))

    def test_a_take_is_the_word_s_own_only_with_its_key_kind_and_text(self):
        item = {'grade': 'g1', 'key': 'w:che akã', 'text': 'Che akã', 'kind': 'word', 'es': 'mi cabeza'}
        self.assertEqual(cut.source_of(item, item), {'phrase': 'Che akã', 'own': True})
        # --phrase with the word's own text and kind: its own take, the same schedule
        self.assertEqual(cut.source_of(cut.phrase_item('Che akã', 'word'), item), {'phrase': 'Che akã', 'own': True})
        # another kind is another rate, so another take; a phrase that carries the word is not its own take
        self.assertEqual(cut.source_of(cut.phrase_item('Che akã', 'phrase'), item), {'phrase': 'Che akã'})
        self.assertEqual(cut.source_of(cut.phrase_item('Ko che akã', 'phrase'), item), {'phrase': 'Ko che akã'})
        # a key whose written word loses its comma: --phrase gives another key, so another seed
        hee = {'grade': 'g2', 'key': 'w:héẽ, ikatu', 'text': 'Héẽ, ikatu.', 'kind': 'word', 'es': 'Sí, se puede.'}
        self.assertEqual(cut.source_of(cut.phrase_item('Héẽ, ikatu.', 'word'), hee), {'phrase': 'Héẽ, ikatu.'})
        self.assertEqual(cut.source_of(hee, hee), {'phrase': 'Héẽ, ikatu.', 'own': True})


@unittest.skipUnless(lame(), 'no ffmpeg with LAME (or no numpy or scipy) here: the MP3 step is skipped')
class Mp3(unittest.TestCase):
    """make_sound.mp3, the step a take and each of the four changes go through: the same wave gives the same bytes, an
    MP3 at 64 kbps is larger, a sample beyond ±1 is held at ±1, and each change can be made an MP3 and decoded again"""

    def test_the_mp3_of_a_take_and_of_its_four_changes(self):
        sr = 16000
        t = np.arange(int(0.4 * sr)) / sr
        w = ms.finish((0.5 * np.sin(2 * np.pi * 220 * t)).astype(np.float32), sr)
        a = ms.mp3(w, sr)
        self.assertEqual(a, ms.mp3(w, sr))
        self.assertTrue(a[:3] == b'ID3' or a[0] == 0xFF)
        back = ms.decode_mp3(a, sr)
        self.assertLess(abs(len(back) - len(w)), int(0.06 * sr))
        self.assertGreater(len(ms.mp3(w, sr, 64)), len(a))
        self.assertEqual(ms.mp3(w * 1.6, sr), ms.mp3(np.clip(w * 1.6, -1, 1), sr))
        for name, x, kbps in takes.changed(back, sr):
            self.assertGreater(len(ms.decode_mp3(ms.mp3(x, sr, kbps), sr)), 0, name)


if __name__ == '__main__':
    unittest.main(verbosity=1)
