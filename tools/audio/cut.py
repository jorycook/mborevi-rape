# Cuts a word out of takes of carrier phrases, for a word the voice does not say right alone (sa'yju, avati): each take
# of a phrase is made as make_sound.py makes a take of it (make_sound.Voice: the phrase's own key's schedule, so its
# rates and seeds), and heard from its own wave by the recognizer recheck.py loads (its Ear). When the word is heard as
# a word of the transcript, it is cut out where it starts or ends: where something is heard before it, at the quietest
# 10 ms (1 ms steps) between the last frame of the letter before it and its own first frame in the recognizer's CTC
# alignment of what it heard, faded in; where something is heard after it, at the quietest 10 ms between its last frame
# and the next letter's first, faded out (each fade 10 ms, half a cosine). The cut is then trimmed, padded and scaled
# and made an MP3 as make_sound.py makes a take (make_sound.trim, finish, mp3), and measured as takes.py measures a take
# (takes.measure, takes.firm: heard, exact, passes with the word's end, first sign, the margins like for like, the four
# small changes), so that takes.py --pick ranks the cuts with the word's own takes (--rows).
# A key of several words (a phrase: «Che akã») is cut out of a carrier phrase where its words are heard as words of the
# transcript, one after another. A word, or a phrase, is also cut out of its own takes (the phrase {"own": true}, or
# --own): the take is the key's own (its item's schedule, so the take takes.py measured), and where the voice said
# something before it or after it (a sound with the pause first: «peche akã» for «Che akã», «hypira» for pira), its
# letters, word breaks left out, are found once in what was heard, and it is cut there the same way; a take heard as the
# word alone is a take, not a cut (avati's first new clip was cut so, from its take 71, where its a starts).
# A take is numbered from 1, as the record counts them (take t is make_sound.schedule(phrase, t - 1)). With --take, a
# cut is made again from its recorded parameters: the phrase (or --own), the take and where it was cut (--from and
# --to, in ms of the take, either or both; each fade --fade ms), and its MP3 compared byte for byte with the clip the
# sound files hold.
# Writes one JSON line per take (added to OUT.jsonl, its folder made when it is not there; a take not heard with the
# word, or not cut, says why).
# OMP_NUM_THREADS=2 on a machine shared with other work: a take is make_sound.py's byte for byte only with as many
# threads as that run had (two for unit 6's clips).
# Usage: tools/venv/bin/python tools/audio/cut.py WORD PHRASES.json FROM-TO OUT.jsonl
#          PHRASES.json: [{"text": "avati ha kumanda", "kind": "phrase"}, ..., {"own": true}]
#        tools/venv/bin/python tools/audio/cut.py WORD --phrase TEXT --take N [--from MS] [--to MS] [--fade MS] [--out OUT.jsonl]
#        tools/venv/bin/python tools/audio/cut.py WORD --own --take N [--from MS] [--to MS] [--fade MS] [--out OUT.jsonl]
#        WORD: the word as written (avati, "che akã"), or its key ("w:héẽ, ikatu", whose comma the written word loses)
import argparse, base64, hashlib, json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import make_sound as ms  # noqa: E402  (the schedule, a take, its trim, finish and MP3)
import recheck  # noqa: E402  (the recognizer, the inventory, the sound files)
import takes  # noqa: E402  (the measures and the rule)

HOP = 320    # samples per frame of the recognizer (20 ms at 16 kHz): frame t starts at sample t * HOP
FADE = 10    # ms


def align(logp, ids, blank):
    """the CTC (Viterbi) alignment of a sequence of the recognizer's signs (ids) on a clip's frames (logp, frames ×
    signs, log-probabilities): for each sign, its first and last frame ([(first, last)], None where it has none)"""
    import numpy as np
    ext = [blank]
    for i in ids:
        ext += [i, blank]
    S, T = len(ext), logp.shape[0]
    L = np.asarray(logp)
    dp = np.full((T, S), -1e30)
    bp = np.zeros((T, S), np.int64)
    dp[0, 0] = L[0, ext[0]]
    if S > 1:
        dp[0, 1] = L[0, ext[1]]
    for t in range(1, T):
        for s in range(S):
            best, arg = dp[t - 1, s], s
            if s >= 1 and dp[t - 1, s - 1] > best:
                best, arg = dp[t - 1, s - 1], s - 1
            if s >= 2 and ext[s] != blank and ext[s] != ext[s - 2] and dp[t - 1, s - 2] > best:
                best, arg = dp[t - 1, s - 2], s - 2
            dp[t, s] = best + L[t, ext[s]]
            bp[t, s] = arg
    s = S - 1 if S == 1 or dp[T - 1, S - 1] >= dp[T - 1, S - 2] else S - 2
    states = [0] * T
    for t in range(T - 1, -1, -1):
        states[t] = s
        s = bp[t, s]
    out = []
    for k in range(len(ids)):
        fr = [t for t in range(T) if states[t] == 2 * k + 1]
        out.append((fr[0], fr[-1]) if fr else (None, None))
    return out


def quiet(w, lo, hi, sr):
    """the middle of the quietest 10 ms window between samples lo and hi (windows 1 ms apart): where to cut"""
    import numpy as np
    win, step = int(0.01 * sr), int(0.001 * sr)
    if hi - win <= lo:
        return lo
    energy = [float(np.sum(w[i:i + win] ** 2)) for i in range(lo, hi - win, step)]
    return lo + step * int(np.argmin(energy)) + win // 2


def fade(w, start, end, sr, ms_=FADE):
    """the cut w[start:end], faded in (when it starts after the take's start) and out (when it ends before the take's
    end), each over ms_ milliseconds, half a cosine"""
    import numpy as np
    cut = w[start:end].copy()
    n = int(ms_ / 1000 * sr)
    if start > 0:
        cut[:n] *= 0.5 - 0.5 * np.cos(np.linspace(0, np.pi, n))
    if end < len(w):
        cut[-n:] *= 0.5 + 0.5 * np.cos(np.linspace(0, np.pi, n))
    return cut


def where(w, frames, start, end, sr):
    """where to cut the letters start..end (indexes in frames, the alignment of the transcript's letters, word breaks
    left out) out of the take w: (from, to) in samples; None when a letter beside the cut has no frames"""
    first, last = frames[start], frames[end]
    cut_from, cut_to = 0, len(w)
    if start > 0:
        before = frames[start - 1]
        if first[0] is None or before[1] is None:
            return None
        cut_from = quiet(w, (before[1] + 1) * HOP, (first[0] + 1) * HOP, sr)
    if end < len(frames) - 1:
        after = frames[end + 1]
        if last[1] is None or after[0] is None:
            return None
        cut_to = quiet(w, (last[1] + 1) * HOP, max((last[1] + 2) * HOP, after[0] * HOP), sr)
    return cut_from, cut_to


def phrase_item(text, kind='phrase'):
    """a carrier phrase as make_sound.py would list it: its key gives its takes their seeds, its kind their rate"""
    return {'key': 'w:' + ms.clean(text), 'text': text, 'kind': kind}


def finish_cut(voice, ear, item, w0, cut_from, cut_to, fade_ms, base):
    """the cut made a clip (trimmed, padded, scaled, its MP3) and measured: the row"""
    sr = voice.sr
    w = ms.finish(ms.trim(fade(w0, cut_from, cut_to, sr, fade_ms), sr), sr)
    data = ms.mp3(w, sr)
    row = dict(base, key=item['key'], text=item['text'], cut=True, cut_from_ms=round(cut_from / sr * 1000, 1),
               cut_to_ms=round(cut_to / sr * 1000, 1), fade_ms=fade_ms, take_ms=int(round(len(w0) / sr * 1000)),
               ms=int(round(len(w) / sr * 1000)))
    row.update(takes.measure(ear, data, item))
    takes.firm(ear, data, item, row)
    row['b64'] = base64.b64encode(data).decode()
    return row


def main():
    ap = argparse.ArgumentParser(description='Cut a word out of takes of carrier phrases, and measure each cut.')
    ap.add_argument('word')
    ap.add_argument('phrases', nargs='?', help='a JSON list of phrases ({text, kind})')
    ap.add_argument('takes', nargs='?', type=takes.span, help='FROM-TO: the takes of each phrase, from 1')
    ap.add_argument('rows', nargs='?', help='the JSON lines to add each take to')
    ap.add_argument('--phrase', help='one cut again: the phrase')
    ap.add_argument('--own', action='store_true', help="one cut again from the word's own take (in place of --phrase)")
    ap.add_argument('--kind', default='phrase', help="with --phrase: the phrase's kind (its rate: a word's 0.85, else 0.92)")
    ap.add_argument('--take', type=int, help='with --phrase or --own: its take, from 1')
    ap.add_argument('--from', dest='start', type=float, help='with --take: where the word starts, in ms of the take')
    ap.add_argument('--to', dest='end', type=float, help='with --take: where the word ends, in ms of the take')
    ap.add_argument('--fade', type=float, default=FADE, help='each fade, in ms (10)')
    ap.add_argument('--out', help='with --take: the JSON lines to add the cut to')
    ap.add_argument('--project', default=recheck.PROJECT, help='the sound files a cut made again is compared with')
    a = ap.parse_args()
    one = a.phrase is not None or a.own
    if a.phrase is not None and a.own:
        ap.error('--phrase TEXT or --own, not both')
    if one and (a.take is None or a.phrases or a.takes or a.rows):
        ap.error('--phrase TEXT (or --own) --take N [--from MS] [--to MS], without a list of phrases')
    if not one and not (a.phrases and a.takes and a.rows):
        ap.error('WORD PHRASES.json FROM-TO OUT.jsonl, or WORD --phrase TEXT --take N, or WORD --own --take N')
    key = a.word if ':' in a.word else 'w:' + ms.clean(a.word)
    asked = recheck.inventory()
    if key not in asked:
        sys.exit(f'{key}: not in the inventory')
    item = asked[key]
    ear = recheck.Ear()
    voice = ms.Voice()
    assert voice.sr == ear.sr
    sr = voice.sr
    if one:
        ph = item if a.own else phrase_item(a.phrase, a.kind)
        w0 = voice.take(ph, a.take - 1)
        cut_from = int(round(a.start / 1000 * sr)) if a.start is not None else 0
        cut_to = int(round(a.end / 1000 * sr)) if a.end is not None else len(w0)
        base = dict(takes.planned(ph, a.take), **source_of(ph, item))
        row = finish_cut(voice, ear, item, w0, cut_from, cut_to, a.fade, base)
        print(f"«{ph['text']}» {'its own ' if row.get('own') else ''}take {a.take} (rate {row['rate']:.4f}, seed {row['seed']}{', the pause first' if row['pause'] else ''}; "
              f"{row['take_ms']} ms): cut {row['cut_from_ms']}–{row['cut_to_ms']} ms, faded over {a.fade:g} ms -> "
              f"{row['ms']} ms, sha1 {hashlib.sha1(row['b64'].encode()).hexdigest()[:10]}: {takes.fmt(row)}")
        for f, (b64, n_ms) in sorted(takes.clips_of(key, a.project).items()):
            mine, theirs = base64.b64decode(row['b64']), base64.b64decode(b64)
            at = next((i for i, (x, y) in enumerate(zip(mine, theirs)) if x != y), None)
            print(f"  {f}'s {key}: {len(theirs)} bytes, {n_ms} ms: " + (
                'the same bytes' if mine == theirs else
                f'other bytes ({len(mine)} here; the first that differs: {at if at is not None else min(len(mine), len(theirs))})'))
        if a.out:
            with takes.lines_to(a.out) as log:
                log.write(json.dumps(row, ensure_ascii=False) + '\n')
        return
    with open(a.phrases, encoding='utf-8') as f:
        phrases = json.load(f)
    with takes.lines_to(a.rows) as log:
        for p in phrases:
            ph = item if p.get('own') else phrase_item(p['text'], p.get('kind', 'phrase'))
            for t in a.takes:
                row = cut_take(voice, ear, item, ph, t, a.fade)
                log.write(json.dumps(row, ensure_ascii=False) + '\n')
                log.flush()
                if not row['cut']:
                    print(f"«{ph['text']}» take {t}: heard {row['heard_take']!r}: {row['why']}, no cut", flush=True)
                    continue
                print(f"«{ph['text']}» take {t}: rate {row['rate']:.4f}{' pause' if row['pause'] else ''} heard "
                      f"{row['heard_take']!r}, cut {row['cut_from_ms']}–{row['cut_to_ms']} ms -> {row['ms']} ms: {takes.fmt(row)}"
                      f"{'  CANDIDATE' if takes.candidate(row) else ''}", flush=True)


def letters(ear, said, word, own=False):
    """where the word is in a transcript (said: cleaned, «'» for the puso), as indexes of the recognizer's letters (its
    signs, word breaks left out): (first, last); None when it is not there. In a carrier phrase's take the word (each
    word of a phrase, one after another) must be heard as a word of it (the first time); in the word's own take (own),
    its letters, word breaks left out, must be heard once, with something before or after them («peche akã» for «che
    akã»: «pe» before it): a take heard as the word alone is a take, not a cut"""
    if own:
        flat, w = said.replace(' ', ''), word.replace(' ', '')
        at = [i for i in range(len(flat) - len(w) + 1) if flat.startswith(w, i)]
        if flat == w or len(at) != 1:
            return None
        start = len(ear.ids(flat[:at[0]]))
        return start, start + len(ear.ids(w)) - 1
    ws, kw = said.split(' '), word.split(' ')
    for i in range(len(ws) - len(kw) + 1):
        if ws[i:i + len(kw)] == kw:
            start = sum(len(ear.ids(x)) for x in ws[:i])
            return start, start + sum(len(ear.ids(x)) for x in kw) - 1
    return None


def source_of(ph, item):
    """what a cut's row says it was cut from: the phrase's text, and own when the take is the word's own (its key's
    schedule, kind and text: the take takes.py makes)"""
    own = (ph['key'], ph['kind'], ms.clean(ph['text'])) == (item['key'], item['kind'], ms.clean(item['text']))
    return dict(phrase=ph['text'], **({'own': True} if own else {}))


def cut_take(voice, ear, item, ph, t, fade_ms=FADE):
    """take t of the phrase ph (the word's own take when ph is the word's item), heard from its own wave; the word
    (item's) cut out of it where the alignment of what was heard puts it, and measured: the row (cut False, and why,
    when it was not heard there or not cut)"""
    word = ms.clean(item['text'])
    w0 = voice.take(ph, t - 1)
    heard0, lp0 = ear.listen(w0)
    said = ms.clean(heard0).replace(chr(0x2bc), "'")
    base = dict(takes.planned(ph, t), **source_of(ph, item), heard_take=heard0)
    own = base.get('own', False)
    span_ = letters(ear, said, word, own)
    if span_ is None:
        if not own:
            why = f'«{word}» not heard as a word'
        elif said.replace(' ', '') == word.replace(' ', ''):
            why = f'heard as «{word}» alone: a take, not a cut'
        else:
            why = f'«{word}» not heard once with something before or after it'
        return dict(base, key=item['key'], cut=False, why=why)
    names = {i: c for c, i in ear.vocab.items()}
    ids = ear.ids(said)
    frames = [f for i, f in zip(ids, align(lp0.numpy(), ids, ear.vocab['<pad>'])) if names[i] != '|']
    cut = where(w0, frames, span_[0], span_[1], voice.sr)
    if cut is None:
        return dict(base, key=item['key'], cut=False, why='a letter beside the word has no frames')
    return finish_cut(voice, ear, item, w0, cut[0], cut[1], fade_ms, base)


if __name__ == '__main__':
    main()
