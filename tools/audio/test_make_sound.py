# Tests the clip check of make_sound.py (judge, keep_trying) and its takes (schedule), the report recheck.py --pick
# writes for the takes it chooses, and the list recheck.py --retake writes for a re-take run, with plain Python: no
# model, no venv. The transcripts are the ones the recognizer gave
# for the app's clips (docs: the review of the voice check), and what each must give.
# Usage: python3 tools/audio/test_make_sound.py
import contextlib, io, json, os, sys, tempfile, unittest

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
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
