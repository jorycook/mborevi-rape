# Mborevi Rape sound tool: speaks every clip of the inventory with Meta's MMS-TTS Guarani voice (facebook/mms-tts-grn),
# checks each one by transcribing it back with MMS speech recognition (facebook/mms-1b-all, Guarani adapter) and
# keeps the take whose transcript is closest to the text (3 takes: other seed, a little slower or faster; up to 6, the
# last three with a pause first, for a short word, and for any clip whose best take lost a nasal vowel or a word's
# first letter). Writes one JS file per grade (tp-sound-<grade>.js) that registers the clips in window.__tpClips as
# MP3 base64, plus report.json with the score of every clip.
# The check (judge, below) needs no model: tools/audio/test_make_sound.py tests it with plain Python.
# Usage: venv/bin/python make_sound.py inventory.json OUT_DIR
import json, sys, os, re, zlib, base64, subprocess, unicodedata, tempfile, glob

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
NASAL = chr(0x303)            # the nasal mark (combining tilde)
VOWELS = set('aeiouy')
BREAK = '|'   # a break between two of the transcript's words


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


def judge(text, heard):
    """How the transcript of a take compares with its text, word by word.
    Returns score (the share of the text's letters that came back wrong), ok (every word within its limit, every puso
    there, and the first letter and the nasal letters of every word of up to 6 letters kept), and what went wrong: bad
    (the numbers of the words over their limit), lost_nasal (a nasal letter heard without its mark, or not at all, in
    any word), lost_first, lost_puso."""
    ref = []                                   # the text's letters, each with its word's number
    for k, w in enumerate(words(text.replace('…', ' '))):
        ref.extend((x, k) for x in w)
    hyp = []                                   # the transcript's letters, with a BREAK between its words
    for w in words(heard):
        if hyp:
            hyp.append(BREAK)
        hyp.extend(w)
    n, m = len(ref), len(hyp)

    def near(j, step):
        while 0 <= j < m and hyp[j] == BREAK:
            j += step
        return hyp[j] if 0 <= j < m else None
    # what an extra letter of the transcript costs: nothing for a break, or for a puso before a vowel that follows a
    # vowel or starts a word; one otherwise
    extra = []
    for j in range(m):
        if hyp[j] == BREAK:
            extra.append(0)
        elif hyp[j] == "'":
            after, before = near(j + 1, 1), near(j - 1, -1)
            onset = j == 0 or hyp[j - 1] == BREAK or (before is not None and vowel(before))
            extra.append(0 if after is not None and vowel(after) and onset else 1)
        else:
            extra.append(1)

    def pair(x, y):
        """what one of the text's letters heard as one of the transcript's costs (None: not a pair)"""
        if y == BREAK:
            return 0 if x == "'" else None
        return 0 if x == y else 1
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
                c = pair(ref[i - 1][0], hyp[j - 1])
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
        c = pair(ref[i - 1][0], hyp[j - 1]) if i and j else None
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
    return {'score': round(score, 3), 'ok': bool(nwords) and not bad and not lost_first and not short_nasal and not lost['puso'],
            'bad': bad, 'lost_nasal': lost['nasal'], 'lost_first': bool(lost_first), 'lost_puso': lost['puso']}


def better(a, b):
    """is verdict a better than verdict b (b may be None)? A take that passes, then the one with less wrong"""
    if b is None:
        return True
    return (not a['ok'], len(a['bad']), a['score']) < (not b['ok'], len(b['bad']), b['score'])


def keep_trying(n, letters, best):
    """after n takes, with the best verdict so far: is another take worth making? Three takes, or six (the last three
    with a pause first, which can free a first consonant) for a word of up to 6 letters, and for any text whose best
    take still lost a nasal vowel or a word's first letter"""
    if n >= 6:
        return False
    if n < 3:
        return True
    if best['ok'] and not best['lost_nasal']:
        return False
    return letters <= 6 or best['lost_nasal'] or best['lost_first']


def done(letters, v):
    """a take good enough that no other is tried: exact, or a long text nearly so"""
    return v['ok'] and not v['lost_nasal'] and (v['score'] == 0 or (letters > 12 and v['score'] <= 0.12))


# ---------- the voice and the recognizer ----------
def main():
    import numpy as np
    import torch
    from scipy.io import wavfile
    from transformers import VitsModel, AutoTokenizer, Wav2Vec2ForCTC, Wav2Vec2FeatureExtractor, Wav2Vec2CTCTokenizer, Wav2Vec2Processor

    inv = json.load(open(sys.argv[1]))
    OUT = sys.argv[2]
    os.makedirs(OUT, exist_ok=True)
    torch.set_num_threads(max(1, os.cpu_count() or 1))

    # the models, from the local snapshots (downloaded once; no Hub look-ups at run time)
    TTS_DIR = glob.glob(os.path.join(CACHE, 'models--facebook--mms-tts-grn', 'snapshots', '*'))[0]
    ASR_DIR = glob.glob(os.path.join(CACHE, 'models--facebook--mms-1b-all', 'snapshots', '*'))[0]
    tts_tok = AutoTokenizer.from_pretrained(TTS_DIR)
    tts = VitsModel.from_pretrained(TTS_DIR).eval()
    SR = tts.config.sampling_rate

    asr_proc = Wav2Vec2Processor(
        feature_extractor=Wav2Vec2FeatureExtractor.from_pretrained(ASR_DIR),
        tokenizer=Wav2Vec2CTCTokenizer.from_pretrained(ASR_DIR, target_lang='grn'))
    asr = Wav2Vec2ForCTC.from_pretrained(ASR_DIR, target_lang='grn', ignore_mismatched_sizes=True).eval()

    def speak(text, rate, seed):
        torch.manual_seed(seed)
        tts.speaking_rate, tts.noise_scale, tts.noise_scale_duration = rate, 0.5, 0.6
        ids = tts_tok(text, return_tensors='pt')
        with torch.no_grad():
            return tts(**ids).waveform[0].numpy().astype(np.float32)

    def trim(w):
        a = np.abs(w)
        idx = np.where(a > 0.02 * (a.max() or 1))[0]
        if not len(idx): return w
        return w[max(0, idx[0] - int(0.03 * SR)): min(len(w), idx[-1] + int(0.08 * SR))]

    def take(item, n):
        rate = (0.85 if item['kind'] == 'word' else 0.92) * [1.0, 0.93, 1.06][n % 3]
        seed = zlib.crc32((item['key'] + '#' + str(n)).encode())
        lead = '— ' if n >= 3 else ''   # takes 4-6: a pause token first, which can free a first consonant
        segs = []
        # a «…» is the child's own part of the phrase (Che réra… «me llamo…»): a pause is left for it
        for i, part in enumerate(item['text'].split('…')):
            c = clean(part)
            if not c: continue
            if segs: segs.append(np.zeros(int(0.5 * SR), np.float32))
            segs.append(trim(speak(lead + c, rate, seed + i)))
        w = np.concatenate(segs) if segs else np.zeros(int(0.2 * SR), np.float32)
        w = np.concatenate([np.zeros(int(0.05 * SR), np.float32), w, np.zeros(int(0.12 * SR), np.float32)])
        return w / (np.abs(w).max() or 1) * 0.9

    def hear(w):
        x = asr_proc(w, sampling_rate=SR, return_tensors='pt')
        with torch.no_grad():
            logits = asr(**x).logits
        return asr_proc.decode(torch.argmax(logits, dim=-1)[0])

    def mp3(w):
        with tempfile.TemporaryDirectory() as d:
            wavfile.write(os.path.join(d, 'a.wav'), SR, (w * 32767).astype(np.int16))
            subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', os.path.join(d, 'a.wav'), '-ac', '1', '-ar', str(SR),
                            '-codec:a', 'libmp3lame', '-b:a', '32k', os.path.join(d, 'a.mp3')], check=True)
            return open(os.path.join(d, 'a.mp3'), 'rb').read()

    report, files = [], {}
    for k, item in enumerate(inv):
        letters = size(item['text'])
        best = None   # (verdict, wave, transcript, take)
        n = 0
        while best is None or keep_trying(n, letters, best[0]):
            w = take(item, n)
            heard = hear(w)
            v = judge(item['text'], heard)
            n += 1
            if best is None or better(v, best[0]): best = (v, w, heard, n - 1)
            if done(letters, v): break
        v, w, heard, n = best
        why = [m for m in ('lost_nasal', 'lost_first', 'lost_puso') if v[m]]
        if not v['ok']:
            report.append({'grade': item['grade'], 'key': item['key'], 'text': item['text'], 'heard': heard, 'cer': v['score'],
                           'takes': n + 1, 'excluded': True, 'why': why, 'ms': int(round(len(w) / SR * 1000)),
                           'b64': base64.b64encode(mp3(w)).decode()})
            print(f"{k + 1}/{len(inv)} {item['grade']} {item['text'][:40]!r} EXCLUDED score={v['score']:.2f} {' '.join(why)} heard={heard[:40]!r}", flush=True)
            continue
        data = mp3(w)
        ms = int(round(len(w) / SR * 1000))
        files.setdefault(item['grade'], []).append((item['key'], base64.b64encode(data).decode(), ms))
        report.append({'grade': item['grade'], 'key': item['key'], 'text': item['text'], 'heard': heard, 'cer': v['score'],
                       'takes': n + 1, 'why': why, 'ms': ms, 'bytes': len(data), 'b64': base64.b64encode(data).decode()})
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
        open(os.path.join(OUT, f'tp-sound-{g}.js'), 'w').write('\n'.join(lines) + '\n')
    json.dump(report, open(os.path.join(OUT, 'report.json'), 'w'), ensure_ascii=False, indent=1)
    print('files:', {g: len(c) for g, c in files.items()})


if __name__ == '__main__':
    main()
