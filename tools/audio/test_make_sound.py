# Tests the clip check of make_sound.py (judge, keep_trying) with plain Python: no model, no venv. The transcripts are
# the ones the recognizer gave for the app's clips (docs: the review of the voice check), and what each must give.
# Usage: python3 tools/audio/test_make_sound.py
import os, sys, unittest

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import make_sound as ms  # noqa: E402  (only the check is loaded: the models load in main())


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


if __name__ == '__main__':
    unittest.main(verbosity=1)
