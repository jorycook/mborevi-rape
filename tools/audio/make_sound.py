# Mborevi Rape sound tool: speaks every clip of the inventory with Meta's MMS-TTS Guarani voice (facebook/mms-tts-grn),
# checks each one by transcribing it back with MMS speech recognition (facebook/mms-1b-all, Guarani adapter) and
# keeps the take whose transcript is closest to the text (3 takes: other seed, a little slower or faster; up to 6, the
# last three with a pause first, for a short word, and for any clip whose best take lost a nasal vowel, a word's first
# letter or a poem line's last word). Writes one JS file per grade (tp-sound-<grade>.js) that registers the clips in
# window.__tpClips as MP3 base64, plus report.json with the score of every clip and every take tried (its transcript and
# its MP3; a poem's line keeps its end there).
# With --takes N (a re-take run), a clip that still fails, or whose best take lost a nasal vowel, gets up to N takes:
# beyond the sixth, the same rates again with new seeds (see schedule). With --mp3, each take is judged by its MP3, the
# sound the app plays (the recognizer can hear the MP3 otherwise than the voice's own samples), as recheck.py judges the
# clips already made. With --exact (and --mp3), for a rhyme word or a tongue twister's line, whose one sound wrong is
# the lesson's own, a take is kept only when its MP3 is heard exactly as its text (and judge passes with its end): the
# takes go on until one is, up to --takes, and a clip none of whose takes is goes held (see kept); its report entry
# says exact, so that recheck.py --run --pick holds its takes to the same bar. Without them, the takes and the clips
# are those of before.
# The check (judge, below) needs no model: tools/audio/test_make_sound.py tests it with plain Python.
# A take (Voice.take: the voice at its schedule's rate and seed, trimmed, padded and scaled) and its MP3 (mp3) are
# importable, so that takes.py and cut.py make takes byte for byte as a run makes them.
# Torch uses every core, or OMP_NUM_THREADS of them when that is set (a machine shared with other work).
# Usage: venv/bin/python make_sound.py inventory.json OUT_DIR [--takes N] [--mp3 [--exact]]
import argparse, json, os, re, zlib, base64, subprocess, unicodedata, tempfile, glob

HERE = os.path.dirname(os.path.abspath(__file__))
CACHE = os.path.join(HERE, '..', 'hf')

# ---------- the check: a take passes when its transcript says the text ----------
# What counts is what tells Guarani words apart: the nasal vowels (ã ẽ ĩ õ ũ ỹ, and g̃) are letters of their own, and a
# word of up to 6 letters must keep them (tapỹi heard as «tapýi» is not the word the nasal night asks for), the puso (')
# must be heard where the text has it, and a word of up to 6 letters must keep its first letter (kamby heard as «hamby»
# is another word). Each word is judged on its own, against the limit for its length, so a short word inside
# a phrase (Che akã) is held to the same standard as alone. What does not count: case, punctuation, the acute accent
# (Héẽ and heẽ are the same), the recognizer's spacing (it runs words together; a break it hears where the text has a
# puso stands for it), its Spanish c for k (cuatía is kuatia), a puso it writes before a vowel, between two vowels or
# at the start of a word («po'apy» for poapy, «he'ẽ» for Héẽ, «ʼama» for ama: the voice is right, the recognizer writes
# the glottal onset), and one vowel heard for the same vowel ending a word and starting the next («ikatúpa guapy» for
# ikatúpa aguapy: connected speech).
# A poem's line (an item with end: its last word, the rhyme) must also end with that word, said whole: a take whose
# last syllable the voice cut short loses the rhyme, though one letter lost may be within the word's limit (mbujape
# heard «mbujap»).
NASAL = chr(0x303)            # the nasal mark (combining tilde)
VOWELS = set('aeiouy')
BREAK = '|'   # a break between two of the transcript's words
# G_TILDE, the letter with its mark: the recognizer seldom writes it, so its g for one says little by itself. Of the 92
# in the sentences 29 people read for Mozilla Common Voice (Guarani, version 15, its test and validation sentences) it
# wrote 15, and marked a vowel beside another 48. How much better it finds the text with that g nasal than with it plain
# (g_nasal, natural log) tells the two apart: 88 of those 92 are at G_BAR or above it, and 10 of 176 plain g of the same
# collection. The voice's own alphabet has no such letter (it reads it as g), so many of its takes say a plain g, below
# the bar: those are held, and the takes above it are what a search looks for. A g̃ makes its whole syllable nasal and
# only one mark is written in it (ko'ág̃a, not ko'ág̃ã), so the mark heard on the vowels after it is no fault either.
G_TILDE, G_BAR = 'g' + NASAL, -6.0


def clean(t):
    t = unicodedata.normalize('NFC', t).replace(chr(0x2019), "'").replace(chr(0x2018), "'")
    t = re.sub(r'[¿¡?!.,;:«»"“”()]', ' ', t)
    return re.sub(r'\s+', ' ', t).strip().lower()


def words(text):
    """the text as the check reads it: a list of words, each a list of letters; a letter with the nasal mark is one
    letter, its base letter followed by U+0303 (ã, ẽ, g̃, as ñ), and «'» is the puso"""
    t = unicodedata.normalize('NFD', clean(text).replace(chr(0x2bc), "'"))
    t = re.sub(r'c(?!h)', 'k', t)
    out, cur = [], []
    for ch in t:
        if ch == NASAL:
            if cur and cur[-1] != "'":
                cur[-1] += ch
            continue
        if unicodedata.category(ch) == 'Mn':
            continue
        if ch == "'" or 'a' <= ch <= 'z':
            cur.append(ch)
            continue
        if cur:
            out.append(cur)
            cur = []
    if cur:
        out.append(cur)
    return out


def vowel(x):
    return x[0] in VOWELS


def nasal(x):
    """a nasal vowel (ã ẽ ĩ õ ũ ỹ) or g̃: the letters whose mark the check must hear (ñ is a letter of its own)"""
    return x.endswith(NASAL) and x[0] != 'n'


def size(text):
    """how many letters the text has (not counting the puso): what the limits go by"""
    return sum(1 for w in words(text) for x in w if x != "'")


def limit(n):
    """the share of a word's letters that may come back wrong: none in a word of up to 4 letters (one letter wrong is
    another word), a fifth up to 12, a quarter beyond"""
    return 0.0 if n <= 4 else 0.2 if n <= 12 else 0.25


def transcript(heard):
    """the transcript's letters, as words() reads them, with a BREAK between its words"""
    hyp = []
    for w in words(heard):
        if hyp:
            hyp.append(BREAK)
        hyp.extend(w)
    return hyp


def onset_puso(hyp, j):
    """is the puso at hyp[j] the recognizer's spelling of a vowel's glottal onset (before a vowel that follows a vowel or
    starts a word: «po'apy» for poapy, «he'ẽ» for Héẽ), not a puso the voice said?"""
    def near(i, step):
        while 0 <= i < len(hyp) and hyp[i] == BREAK:
            i += step
        return hyp[i] if 0 <= i < len(hyp) else None
    after, before = near(j + 1, 1), near(j - 1, -1)
    onset = j == 0 or hyp[j - 1] == BREAK or (before is not None and vowel(before))
    return after is not None and vowel(after) and onset


def after_g(word):
    """the places, in a word's letters, of the vowels (two at most) right after a g with its mark: its syllable's"""
    out = set()
    for at in (i for i, x in enumerate(word) if x == G_TILDE):
        for i in range(at + 1, min(at + 3, len(word))):
            if word[i] not in VOWELS:
                break
            out.add(i)
    return out


def same_g(x, y, after):
    """is y how the recognizer writes x, a letter of a word whose g with its mark sounds nasal (see G_TILDE)? A g for
    that letter, or the mark on a vowel after it"""
    return (x == G_TILDE and y == 'g') or (after and y == x + NASAL)


def ends_with(heard, end, g=False):
    """does the transcript end with the word, said whole? Its letters, its puso and nasal marks included, must be the
    transcript's last ones, with the recognizer's own spelling forgiven as judge forgives it: its spacing (che nambi
    heard «chenambi»), the acute accent, c for k, a puso it writes for a vowel's glottal onset, and (g) its spelling of a
    g with its mark that sounds nasal (same_g)"""
    want = [x for w in words(end) for x in w]
    soft, hyp = after_g(want), transcript(heard)
    i, j = len(want) - 1, len(hyp) - 1
    while i >= 0:
        while j >= 0 and hyp[j] == BREAK:
            j -= 1
        if j < 0:
            return False
        if hyp[j] == want[i] or (g and same_g(want[i], hyp[j], i in soft)):
            i, j = i - 1, j - 1
        elif hyp[j] == "'" and onset_puso(hyp, j):
            j -= 1
        else:
            return False
    return bool(want)


def g_texts(text):
    """for each g with its mark in a text: its word, the text with every such g said plain, and the ways the recognizer
    may write that one g nasal (its own mark, the mark on the vowels right after it, or both)"""
    plain, marks = '', []
    for ch in unicodedata.normalize('NFC', clean(text)):      # in NFC only a g keeps its mark apart
        if ch != NASAL:
            plain += ch
        elif plain.endswith('g'):
            marks.append(len(plain) - 1)
    out = []
    for at in marks:
        after = []
        for j in range(at + 1, min(at + 3, len(plain))):
            letter = unicodedata.normalize('NFD', plain[j])
            if letter[0] not in VOWELS or NASAL in letter:
                break
            after.append(j)
        ways = [plain[:at + 1] + NASAL + plain[at + 1:]]
        for some in ([after[-1:]] if after else []) + ([after[:1], after] if len(after) == 2 else []):
            said = list(plain)
            for j in some:
                said[j] = unicodedata.normalize('NFC', unicodedata.normalize('NFD', said[j])[0] + NASAL)
            said = ''.join(said)
            ways += [said, said[:at + 1] + NASAL + said[at + 1:]]
        start, end = plain.rfind(' ', 0, at) + 1, plain.find(' ', at)
        word = plain[start:at + 1] + NASAL + plain[at + 1:end if end >= 0 else len(plain)]
        out.append((word, plain, ways))
    return out


def g_nasal(likelihood, text):
    """how nasal each g with its mark of a text sounds in a clip: how much better the recognizer finds the text with
    that g nasal than plain; likelihood(text) is log P(text | sound) (recheck.py's Ear): [{letter, word, llr}], llr None
    when the clip is too short to say it"""
    out = []
    for word, plain, ways in g_texts(text):
        d = max(likelihood(w) for w in ways) - likelihood(plain)
        out.append({'letter': G_TILDE, 'word': word, 'llr': round(d, 2) if d == d and abs(d) != float('inf') else None})
    return out


def least(measures):
    """the smallest measure of a list of g_nasal's (None when there is none)"""
    return min((x['llr'] for x in measures if x['llr'] is not None), default=None)


def judge(text, heard, item=None, g=None):
    """How the transcript of a take compares with its text, word by word.
    Returns score (the share of the text's letters that came back wrong), ok (every word within its limit, every puso
    there, and the first letter and the nasal letters of every word of up to 6 letters kept), and what went wrong: bad
    (the numbers of the words over their limit), lost_nasal (a nasal letter heard without its mark, or not at all, in
    any word), lost_first, lost_puso. For an item with end (a poem's line: its last word, the rhyme), also lost_end: the
    transcript does not end with that word said whole (see ends_with), and then the take fails. g is how nasal the least
    nasal g with its mark sounds (least(g_nasal(…))): at G_BAR or above it, the recognizer's spelling of that letter
    is right (see G_TILDE)."""
    nasal_g = g is not None and g >= G_BAR
    ref, soft = [], set()                      # the text's letters, each with its word's number; the vowels after a g̃
    for k, w in enumerate(words(text.replace('…', ' '))):
        soft |= set(len(ref) + i for i in after_g(w))
        ref.extend((x, k) for x in w)
    hyp = transcript(heard)                    # the transcript's letters, with a BREAK between its words
    n, m = len(ref), len(hyp)
    # what an extra letter of the transcript costs: nothing for a break, or for a puso before a vowel that follows a
    # vowel or starts a word; one otherwise
    extra = []
    for j in range(m):
        if hyp[j] == BREAK:
            extra.append(0)
        elif hyp[j] == "'":
            extra.append(0 if onset_puso(hyp, j) else 1)
        else:
            extra.append(1)

    def pair(i, y):
        """what the text's letter number i heard as one of the transcript's costs (None: not a pair)"""
        x = ref[i][0]
        if y == BREAK:
            return 0 if x == "'" else None
        return 0 if x == y or (nasal_g and same_g(x, y, i in soft)) else 1
    # what losing one of the text's letters costs: nothing for a vowel that starts a word when the word before ends in
    # the same vowel (its nasal mark aside): connected speech says them once («ikatúpa guapy» for ikatúpa aguapy)
    starts = set(i for i in range(n) if i == 0 or ref[i][1] != ref[i - 1][1])
    drop = [0 if i in starts and i and vowel(ref[i][0]) and vowel(ref[i - 1][0]) and ref[i][0][0] == ref[i - 1][0][0] else 1
            for i in range(n)]
    # the letters a word must start with: its first, and also its second when its first may be said with the word before
    firsts = starts | set(i + 1 for i in starts if not drop[i] and i + 1 < n and ref[i + 1][1] == ref[i][1])
    # the cheapest way to turn the text's letters into the transcript's
    INF = float('inf')
    d = [[INF] * (m + 1) for _ in range(n + 1)]
    d[0][0] = 0
    for i in range(n + 1):
        for j in range(m + 1):
            if i and j:
                c = pair(i - 1, hyp[j - 1])
                if c is not None:
                    d[i][j] = min(d[i][j], d[i - 1][j - 1] + c)
            if i:
                d[i][j] = min(d[i][j], d[i - 1][j] + drop[i - 1])
            if j:
                d[i][j] = min(d[i][j], d[i][j - 1] + extra[j - 1])
    # back from the end: each fault goes to the text's word it falls in (a letter added between two words, to the word
    # after it, whose first letter it changes)
    nwords = (ref[-1][1] + 1) if ref else 0
    errors, first_ok, lost = [0] * nwords, [True] * nwords, {'nasal': False, 'puso': False}
    nasal_lost = set()                         # the words whose nasal letter did not come back

    def wrong(i):
        x, k = ref[i]
        errors[k] += 1
        if nasal(x):
            lost['nasal'] = True
            nasal_lost.add(k)
        if x == "'":
            lost['puso'] = True
        if i in firsts:
            first_ok[k] = False
    i, j = n, m
    while i or j:
        c = pair(i - 1, hyp[j - 1]) if i and j else None
        if c is not None and d[i][j] == d[i - 1][j - 1] + c:
            if c:
                wrong(i - 1)
            i, j = i - 1, j - 1
        elif i and d[i][j] == d[i - 1][j] + drop[i - 1]:
            if drop[i - 1]:
                wrong(i - 1)
            i -= 1
        else:
            if extra[j - 1] and nwords:
                k = ref[i][1] if i < n else nwords - 1
                errors[k] += 1
                if i < n and i in firsts:
                    first_ok[k] = False
            j -= 1
    letters = [0] * nwords
    for x, k in ref:
        if x != "'":
            letters[k] += 1
    bad = [k for k in range(nwords) if errors[k] > limit(letters[k]) * letters[k]]
    lost_first = [k for k in range(nwords) if letters[k] <= 6 and not first_ok[k]]
    short_nasal = [k for k in nasal_lost if letters[k] <= 6]
    total = sum(letters)
    score = (d[n][m] / total) if total else 0.0
    v = {'score': round(score, 3), 'ok': bool(nwords) and not bad and not lost_first and not short_nasal and not lost['puso'],
         'bad': bad, 'lost_nasal': lost['nasal'], 'lost_first': bool(lost_first), 'lost_puso': lost['puso']}
    end = (item or {}).get('end')
    if end:
        v['lost_end'] = not ends_with(heard, end, nasal_g)
        v['ok'] = v['ok'] and not v['lost_end']
    return v


# what went wrong with a take, as the report says it (why): lost_end only for a poem's line
WHY = ('lost_nasal', 'lost_first', 'lost_puso', 'lost_end')


def reasons(v):
    return [m for m in WHY if v.get(m)]


def better(a, b):
    """is verdict a better than verdict b (b may be None)? A take that passes, then the one with less wrong"""
    if b is None:
        return True
    return (not a['ok'], len(a['bad']), a['score']) < (not b['ok'], len(b['bad']), b['score'])


def keep_trying(n, letters, best, most=6, exact=False):
    """after n takes, with the best verdict so far: is another take worth making? Three takes, or six (the last three
    with a pause first, which can free a first consonant) for a word of up to 6 letters, and for any text whose best
    take still lost a nasal vowel, a word's first letter or a poem line's last word. A re-take run (most above 6,
    --takes) goes on to its most for any text whose best take still fails or lost a nasal vowel. With --exact, the
    takes go on to the most until one is heard exactly (see done)"""
    if n >= most:
        return False
    if exact:
        return not done(letters, best, exact)
    if n < 3:
        return True
    if best['ok'] and not best['lost_nasal']:
        return False
    return letters <= 6 or best['lost_nasal'] or best['lost_first'] or best.get('lost_end', False) or (most > 6 and not best['ok'])


def schedule(item, n):
    """take n of an item: its speaking rate, its seed and what is said before the text. Takes 0-2: the voice at its
    rate, a little slower, a little faster; 3-5: the same with a pause token first; beyond (--takes): those two blocks
    again, with new seeds (6-8 without the pause, 9-11 with it, and so on)"""
    rate = (0.85 if item['kind'] == 'word' else 0.92) * [1.0, 0.93, 1.06][n % 3]
    seed = zlib.crc32((item['key'] + '#' + str(n)).encode())
    lead = '— ' if (n // 3) % 2 else ''
    return rate, seed, lead


def done(letters, v, exact=False):
    """a take good enough that no other is tried: exact, or a long text nearly so; with --exact, only a take heard
    exactly (score 0: nothing wrong but the recognizer's own spelling, which judge forgives) that passes with its end"""
    if exact:
        return v['ok'] and v['score'] == 0
    return v['ok'] and not v['lost_nasal'] and (v['score'] == 0 or (letters > 12 and v['score'] <= 0.12))


def kept(v, exact=False):
    """is the best take of a clip kept (in the app), or held? A take that passes; with --exact, one heard exactly"""
    return v['ok'] and (not exact or v['score'] == 0)


def takes(item, hear, most=6, exact=False):
    """the takes of one item, as a run makes them: hear(n) makes take n and says what the recognizer hears in it (in
    its MP3 with --mp3), alone or with how nasal its g with the mark is (judge's g); another is made while keep_trying
    says so, and none after one that is done. Returns every take's verdict, in order, and the number of the best
    (better's order)"""
    letters = size(item['text'])
    verdicts, best = [], None
    while best is None or keep_trying(len(verdicts), letters, verdicts[best], most, exact):
        said = hear(len(verdicts))
        heard, g = said if isinstance(said, tuple) else (said, None)
        v = judge(item['text'], heard, item, g)
        verdicts.append(v)
        if best is None or better(v, verdicts[best]):
            best = len(verdicts) - 1
        if done(letters, v, exact):
            break
    return verdicts, best


def options(argv=None):
    ap = argparse.ArgumentParser(description='Speak and check every clip of an inventory.')
    ap.add_argument('inventory')
    ap.add_argument('out')
    ap.add_argument('--takes', type=int, default=6, help='the most takes a clip gets (default 6)')
    ap.add_argument('--mp3', action='store_true', help="judge each take by its MP3, the sound the app plays and the "
                    "re-check (recheck.py) hears, rather than by the voice's own samples")
    ap.add_argument('--exact', action='store_true', help='with --mp3: keep a take only when its MP3 is heard exactly as '
                    'its text (and with its end), taking until one is, up to --takes (rhyme words, tongue twisters)')
    a = ap.parse_args(argv)
    if a.exact and not a.mp3:
        ap.error('--exact judges each take by its MP3: use it with --mp3')
    return a


def decode_mp3(data, sr):
    """a clip's MP3 decoded to mono samples at the voice's rate: what --mp3 and recheck.py hand the recognizer"""
    import numpy as np
    with tempfile.TemporaryDirectory() as d:
        p = os.path.join(d, 'a.mp3')
        with open(p, 'wb') as f:
            f.write(data)
        raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', p, '-f', 'f32le', '-ac', '1', '-ar', str(sr), '-'],
                             capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).copy()


# ---------- a take: the voice's wave, trimmed, padded and scaled, and its MP3 ----------
# takes.py and cut.py make their takes with these, and with Voice below, so that a take of theirs is make_sound.py's
# own, byte for byte (with as many threads: see threads).
def trim(w, sr):
    """the voice's wave without its silence: from 30 ms before the first sample above 2 % of its peak to 80 ms after the
    last"""
    import numpy as np
    a = np.abs(w)
    idx = np.where(a > 0.02 * (a.max() or 1))[0]
    if not len(idx): return w
    return w[max(0, idx[0] - int(0.03 * sr)): min(len(w), idx[-1] + int(0.08 * sr))]


def finish(w, sr):
    """a take's wave as its MP3 is made from it: 50 ms of silence before it, 120 ms after it, its peak at 0.9"""
    import numpy as np
    w = np.concatenate([np.zeros(int(0.05 * sr), np.float32), w, np.zeros(int(0.12 * sr), np.float32)])
    return w / (np.abs(w).max() or 1) * 0.9


def mp3(w, sr, kbps=32):
    """a wave's MP3, as the app gets it: its 16-bit samples (a sample beyond ±1, which no take has, is held at ±1)
    encoded by LAME through ffmpeg, mono, at 32 kbps (kbps: another rate, as takes.py's fourth small change asks)"""
    import numpy as np
    from scipy.io import wavfile
    with tempfile.TemporaryDirectory() as d:
        wavfile.write(os.path.join(d, 'a.wav'), sr, (np.clip(w, -1, 1) * 32767).astype(np.int16))
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', os.path.join(d, 'a.wav'), '-ac', '1', '-ar', str(sr),
                        '-codec:a', 'libmp3lame', '-b:a', f'{kbps}k', os.path.join(d, 'a.mp3')], check=True)
        with open(os.path.join(d, 'a.mp3'), 'rb') as f:
            return f.read()


def threads():
    """torch on every core, or on OMP_NUM_THREADS of them when that is set (a machine shared with other work). The
    voice's samples differ in their last bits from one number of threads to another, so a run makes the same bytes
    only with as many threads as the clips were made with"""
    import torch
    torch.set_num_threads(int(os.environ.get('OMP_NUM_THREADS') or 0) or max(1, os.cpu_count() or 1))


def snapshot(model):
    """the folder of a model's local snapshot (downloaded once into tools/hf; no Hub look-ups at run time)"""
    return glob.glob(os.path.join(CACHE, 'models--facebook--' + model, 'snapshots', '*'))[0]


class Voice:
    """Meta's MMS-TTS Guarani voice (facebook/mms-tts-grn), and a take of an item as a run makes it: take(item, n) is
    take n of its schedule (the voice at the schedule's rate and seed, with its pause first, each part of the text
    trimmed, then the whole padded and scaled); its MP3 is mp3(w, sr). Sets torch's threads (threads) before it loads"""

    def __init__(self):
        import torch
        from transformers import VitsModel, AutoTokenizer
        self.torch = torch
        threads()
        path = snapshot('mms-tts-grn')
        self.tok = AutoTokenizer.from_pretrained(path)
        self.tts = VitsModel.from_pretrained(path).eval()
        self.sr = self.tts.config.sampling_rate

    def speak(self, text, rate, seed):
        """the voice's wave for a text, at a speaking rate, from a seed"""
        import numpy as np
        torch = self.torch
        torch.manual_seed(seed)
        self.tts.speaking_rate, self.tts.noise_scale, self.tts.noise_scale_duration = rate, 0.5, 0.6
        ids = self.tok(text, return_tensors='pt')
        with torch.no_grad():
            return self.tts(**ids).waveform[0].numpy().astype(np.float32)

    def take(self, item, n):
        """take n of an item (from 0: its schedule's n), its wave as its MP3 is made from it"""
        import numpy as np
        SR = self.sr
        # the 4th to 6th takes (and the 10th to 12th) have a pause token first, which can free a first consonant
        rate, seed, lead = schedule(item, n)
        segs = []
        # a «…» is the child's own part of the phrase (Che réra… «me llamo…»): a pause is left for it
        for i, part in enumerate(item['text'].split('…')):
            c = clean(part)
            if not c: continue
            if segs: segs.append(np.zeros(int(0.5 * SR), np.float32))
            segs.append(trim(self.speak(lead + c, rate, seed + i), SR))
        w = np.concatenate(segs) if segs else np.zeros(int(0.2 * SR), np.float32)
        return finish(w, SR)


# ---------- the voice and the recognizer ----------
def main():
    import recheck   # here, not above: it imports this file. Its Ear is the recognizer, and measures a g with its mark

    args = options()
    with open(args.inventory) as f:
        inv = json.load(f)
    OUT = args.out
    os.makedirs(OUT, exist_ok=True)

    # the models, from the local snapshots; Voice sets torch's threads first
    voice = Voice()
    SR = voice.sr
    ear = recheck.Ear()

    report, files = [], {}
    for k, item in enumerate(inv):
        made = []     # each take: its wave, its MP3 and what was heard in it

        def hear_take(n):
            w = voice.take(item, n)
            data = mp3(w, SR)
            heard, logp = ear.listen(decode_mp3(data, SR) if args.mp3 else w)
            made.append((w, data, heard))
            return heard, ear.g_least(logp, item['text'])
        verdicts, n = takes(item, hear_take, args.takes, args.exact)
        # every take: what was heard, the verdict, the MP3 (another take can be chosen from the report)
        tries = [{'take': i, 'heard': heard, 'score': v['score'], 'ok': v['ok'], 'why': reasons(v),
                  'ms': int(round(len(w) / SR * 1000)), 'b64': base64.b64encode(data).decode()}
                 for i, ((w, data, heard), v) in enumerate(zip(made, verdicts))]
        # the best take's own MP3: the sound that was judged (with --mp3) goes into the app
        v, (w, data, heard) = verdicts[n], made[n]
        why = reasons(v)
        # a poem's line keeps its last word in the report, and a clip of an --exact run says so, so that recheck.py
        # --run judges its takes as this run did
        end = {'end': item['end']} if item.get('end') else {}
        if args.exact:
            end['exact'] = True
        if not kept(v, args.exact):
            report.append({'grade': item['grade'], 'key': item['key'], 'text': item['text'], **end, 'heard': heard, 'cer': v['score'],
                           'takes': n + 1, 'excluded': True, 'why': why, 'ms': int(round(len(w) / SR * 1000)),
                           'b64': base64.b64encode(data).decode(), 'tries': tries})
            print(f"{k + 1}/{len(inv)} {item['grade']} {item['text'][:40]!r} EXCLUDED score={v['score']:.2f} {' '.join(why)} heard={heard[:40]!r}", flush=True)
            continue
        ms = int(round(len(w) / SR * 1000))
        files.setdefault(item['grade'], []).append((item['key'], base64.b64encode(data).decode(), ms))
        report.append({'grade': item['grade'], 'key': item['key'], 'text': item['text'], **end, 'heard': heard, 'cer': v['score'],
                       'takes': n + 1, 'why': why, 'ms': ms, 'bytes': len(data), 'b64': base64.b64encode(data).decode(),
                       'tries': tries})
        print(f"{k + 1}/{len(inv)} {item['grade']} {item['text'][:40]!r} score={v['score']:.2f} {' '.join(why)} heard={heard[:40]!r}", flush=True)

    NOTE = ('synthetic: MMS-TTS guaraní (Meta AI, facebook/mms-tts-grn), CC BY-NC 4.0 (non-commercial use only; '
            'Pratap et al. 2023). Each clip was checked by transcribing it back with MMS speech recognition.')
    for g, clips in files.items():
        lines = [f'/* Mborevi Rape: the sound of one grade ({g}), {len(clips)} clips. {NOTE}',
                 '   Made by the sound tool from the lessons (tools/audio/make_sound.py): do not edit by hand. */',
                 '(function () {', '  var c = window.__tpClips = window.__tpClips || {};']
        for key, b64, ms in clips:
            lines.append(f'  c[{json.dumps(key, ensure_ascii=False)}] = {{ b: "{b64}", ms: {ms}, kind: "synthetic" }};')
        lines.append('})();')
        with open(os.path.join(OUT, f'tp-sound-{g}.js'), 'w') as f:
            f.write('\n'.join(lines) + '\n')
    with open(os.path.join(OUT, 'report.json'), 'w') as f:
        json.dump(report, f, ensure_ascii=False, indent=1)
    print('files:', {g: len(c) for g, c in files.items()})


if __name__ == '__main__':
    main()
