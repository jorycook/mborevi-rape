# Re-checks the voice clips the app already has, with the check a new clip gets today. Decodes every clip of the
# project's sound files (project/tp-sound-*.js, MP3 in base64), transcribes it with the recognizer make_sound.py uses
# (facebook/mms-1b-all, Guarani adapter, fed at the voice's sampling rate as make_sound.py feeds it) and judges the
# transcript against the clip's text with make_sound.judge. It hears the MP3, the sound the app plays: make_sound.py
# hears a take before it becomes an MP3 unless run with --mp3, so for about one clip in eight the two transcripts
# differ (óga heard «oga» from the voice and «ola» from its MP3); a clip made with --mp3 re-checks to the same
# transcript. The text of a key comes from the inventory (tools/audio/inventory.js: every clip the lessons ask for,
# Mborevi'i's lines and the story pages included), and with it, for a poem's line or a rhyme word, its last word (end),
# which the clip must end with, as make_sound.py checks it (a key one grade lists with an end is judged with it in every
# file); a clip whose key the inventory does not list is reported as unused (it is not taken out). With --items, more
# items (a JSON list of {grade, key, text, kind}) count as asked for: lessons being written that the inventory does not
# list yet.
# For a text with a nasal vowel (ã ẽ ĩ õ ũ ỹ, g̃) it also gives a second signal: for each nasal letter, how much better
# the recognizer explains the text as written than the same text with that letter said oral (the difference of the two
# CTC log-likelihoods; above 0 the nasal is heard, below 0 the oral word fits the sound better). The judge decides; the
# ratio tells a clear nasal from a doubtful one (pytã heard as «pyta» scores about -4, mokõi about +12), and a take the
# judge passes though both find its nasal oral is not installed (see oral).
# With --run, it re-checks every take of a make_sound.py run (report.json, whose takes each keep their MP3, whose poem
# lines and rhyme words keep their end, and whose clips made with --exact say so) instead, so that a take can be chosen
# by what the MP3 the app would get says, and by how clear its nasal is; with --pick DIR, it writes that choice for each
# clip (see rank) as a run writes its own clips, for swap_clips.py and merge_clips.py, and a report that says what the
# re-check found (see pick), for merge_review.py.
# Writes OUT.json: one row per clip and file (or per take): key, file, grade, text, heard, ok, score, why, nasal, unused.
# A clip a listener let into the app (marks.py: its entry on the listening page, voces/clips.json, with the same audio,
# says approved) is judged too, and reported apart when it fails: the listener's ear is not the recognizer's, so it is
# not counted as failing and never made again (approved: when). With --retake FILE (not with --run), it also writes
# what a re-take run makes again (see retake), as make_sound.py reads it.
# Usage: tools/venv/bin/python tools/audio/recheck.py OUT.json [--items more.json] [--retake retake.json]
#        tools/venv/bin/python tools/audio/recheck.py OUT.json --run OUT_DIR/report.json [--pick DIR]
import argparse, base64, glob, hashlib, json, os, re, subprocess, sys, unicodedata

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import make_sound as ms  # noqa: E402  (the check itself: judge, clean; and how a take's MP3 is decoded)

PROJECT = os.path.join(HERE, '..', '..', 'project')
PAGE = os.path.join(HERE, '..', '..', 'voces', 'clips.json')
LINE = re.compile(r'^  c\[(".*?")\] = \{ b: "(.*)", ms: (\d+), kind: "(\w+)" \};$', re.M)


def approvals(page=PAGE):
    """{(key, base64): when} of the clips a listener let into the app (their listening page entry says approved)"""
    if not os.path.exists(page):
        return {}
    with open(page, encoding='utf-8') as fh:
        return {(c['key'], c['b64']): c['approved'] for c in json.load(fh)
                if c.get('status') == 'app' and c.get('approved')}


def installed(project=PROJECT):
    """every clip of the project's sound files: [(file, key, b64, ms)], in the files' order"""
    out = []
    for f in sorted(glob.glob(os.path.join(project, 'tp-sound-*.js'))):
        with open(f, encoding='utf-8') as src:
            text = src.read()
        for m in LINE.finditer(text):
            out.append((os.path.basename(f), json.loads(m.group(1)), m.group(2), int(m.group(3))))
    return out


def index(items):
    """{key: item}: the first item of each key, with the end another item of that key gives it (a key is one text and
    one clip in every file that has it: apyka is a word of 1.º grado's house and a rhyme word of 2.º grado's bank, and
    its clip must end whole in both files)"""
    out = {}
    for x in items:
        if x['key'] not in out:
            out[x['key']] = dict(x)
        elif x.get('end') and not out[x['key']].get('end'):
            out[x['key']]['end'] = x['end']
    return out


def inventory(more=None):
    """the text of every key the app asks for: {key: item}, from inventory.js (and the --items list)"""
    items = json.loads(subprocess.run(['node', os.path.join(HERE, 'inventory.js')], capture_output=True, check=True,
                                      text=True).stdout)
    if more:
        with open(more, encoding='utf-8') as fh:
            items += json.load(fh)
    return index(items)


def why(v):
    """what went wrong with a take, as make_sound.py's report says it, plus «letters» when a word came back with more
    letters wrong than its limit allows and nothing else explains it"""
    out = ms.reasons(v)
    if v['bad'] and not out:
        out.append('letters')
    return out


def nasal_twins(text):
    """each nasal letter of the text (not ñ, a letter of its own) and the text with that one letter said oral:
    [(letter, word, oral text)]"""
    t = unicodedata.normalize('NFD', text)
    out = []
    for i, ch in enumerate(t):
        if ch == ms.NASAL and i and t[i - 1] not in 'nN':
            start = t.rfind(' ', 0, i) + 1
            end = t.find(' ', i)
            word = unicodedata.normalize('NFC', t[start:end if end >= 0 else len(t)])
            out.append((unicodedata.normalize('NFC', t[i - 1] + ch), word, unicodedata.normalize('NFC', t[:i] + t[i + 1:])))
    return out


class Ear:
    """the recognizer, loaded as make_sound.py loads it, and what it hears in a clip"""

    def __init__(self):
        import torch
        from transformers import AutoConfig, Wav2Vec2ForCTC, Wav2Vec2FeatureExtractor, Wav2Vec2CTCTokenizer, Wav2Vec2Processor
        self.torch = torch
        torch.set_num_threads(int(os.environ.get('OMP_NUM_THREADS') or 0) or max(1, os.cpu_count() or 1))
        tts_dir = glob.glob(os.path.join(ms.CACHE, 'models--facebook--mms-tts-grn', 'snapshots', '*'))[0]
        asr_dir = glob.glob(os.path.join(ms.CACHE, 'models--facebook--mms-1b-all', 'snapshots', '*'))[0]
        # make_sound.py hands the recognizer the voice's own samples and says they are at the voice's rate
        self.sr = AutoConfig.from_pretrained(tts_dir).sampling_rate
        self.proc = Wav2Vec2Processor(
            feature_extractor=Wav2Vec2FeatureExtractor.from_pretrained(asr_dir),
            tokenizer=Wav2Vec2CTCTokenizer.from_pretrained(asr_dir, target_lang='grn'))
        self.asr = Wav2Vec2ForCTC.from_pretrained(asr_dir, target_lang='grn', ignore_mismatched_sizes=True).eval()
        self.vocab = self.proc.tokenizer.get_vocab()

    def decode(self, b64):
        """the clip's MP3 decoded as make_sound.py --mp3 decodes a take: mono, at the voice's rate"""
        return ms.decode_mp3(base64.b64decode(b64), self.sr)

    def listen(self, w):
        """the transcript (as make_sound.py's hear() gives it) and the log-probabilities of each frame"""
        torch = self.torch
        x = self.proc(w, sampling_rate=self.sr, return_tensors='pt')
        with torch.no_grad():
            logits = self.asr(**x).logits
        return self.proc.decode(torch.argmax(logits, dim=-1)[0]), torch.log_softmax(logits[0], -1)

    def ids(self, text):
        """the text as the recognizer's letters (a word break is «|»); a letter it has no sign for is left out. It has a
        sign for each way of writing the puso (' and ʼ), so each spelling keeps its own"""
        t = re.sub(r'\s+', ' ', ms.clean(text.replace('…', ' '))).strip()
        out = []
        for ch in t:
            if ch == ' ':
                out.append(self.vocab['|'])
            elif ch in self.vocab:
                out.append(self.vocab[ch])
            else:
                out.extend(self.vocab[c] for c in unicodedata.normalize('NFD', ch) if c in self.vocab)
        return out

    def likelihood(self, logp, text):
        """log P(text | sound) under CTC, the puso written either way the recognizer writes it (' or ʼ); -inf when the
        clip is too short to say the text"""
        torch = self.torch
        best = float('-inf')
        for t in {text, text.replace("'", chr(0x2bc))}:
            ids = self.ids(t)
            if not ids:
                continue
            loss = torch.nn.functional.ctc_loss(logp.unsqueeze(1), torch.tensor([ids]), torch.tensor([logp.shape[0]]),
                                                torch.tensor([len(ids)]), blank=self.vocab['<pad>'], reduction='sum')
            best = max(best, -loss.item())
        return best

    def g_nasal(self, logp, text):
        """how nasal each g with its mark sounds (make_sound.g_nasal): nothing is asked for a text with none"""
        return ms.g_nasal(lambda t: self.likelihood(logp, t), text)

    def g_least(self, logp, text):
        """how nasal the least nasal of them sounds (None when the text has none), as make_sound.judge takes it"""
        return ms.least(self.g_nasal(logp, text))

    def nasal(self, logp, text):
        """for each nasal vowel of the text: how much better the written text explains the sound than its oral twin
        (None when neither can be said in the clip's length); a g with its mark has a measure of its own (g_nasal)"""
        twins = [t for t in nasal_twins(text) if t[0].lower() != ms.G_TILDE]
        if not twins:
            return []
        written = self.likelihood(logp, text)
        out = []
        for x, word, oral in twins:
            d = written - self.likelihood(logp, oral)
            out.append({'letter': x, 'word': word, 'llr': round(d, 2) if d == d and abs(d) != float('inf') else None})
        return out

    def check(self, b64, text, item=None):
        """what the recognizer hears in a clip, and the verdict: {heard, ok, score, why, bad, lost_*, nasal, ms}; item, the
        clip's item (inventory or run), brings a poem line's end"""
        w = self.decode(b64)
        heard, logp = self.listen(w)
        g = self.g_nasal(logp, text)
        v = ms.judge(text, heard, item, ms.least(g))
        n = self.nasal(logp, text)
        row = {'heard': heard, 'ok': v['ok'], 'score': v['score'], 'why': why(v), 'bad': v['bad'],
               'lost_nasal': v['lost_nasal'], 'lost_first': v['lost_first'], 'lost_puso': v['lost_puso'],
               'nasal': n, 'nasal_min': min((x['llr'] for x in n if x['llr'] is not None), default=None),
               'decoded_ms': int(round(len(w) / self.sr * 1000))}
        if g:
            row.update(g=g, g_min=ms.least(g))
        if 'lost_end' in v:
            row['lost_end'] = v['lost_end']
        return row


CLEAR = 2.0   # a nasal ratio from which the nasal is clearly heard (the app's clips heard oral score below 0)


def oral(t):
    """a take the judge passes though both signals find a nasal vowel of it oral: the transcript lost it and the ratio
    is below 0 (ovetã heard «oveta», -7; one letter in five is within the judge's limit), or a g with its mark plain:
    written g, and below its own bar (make_sound.G_BAR). It would teach a wrong sound, so it is not installed: a clip
    with no other take that passes is held for a listener"""
    vowel, g = t['nasal_min'], t.get('g_min')
    return bool(t['lost_nasal'] and ((vowel is not None and vowel < 0) or (g is not None and g < ms.G_BAR)))


def retake(rows, asked):
    """what a re-take run makes again (make_sound.py's input: one item per key, as inventory.js writes it, in its
    order): each key the lessons ask for whose clip fails the check in any sound file, or passes it with a nasal vowel
    both signals find oral (see oral: held until a listener approves it), or that no sound file has yet; never a clip a
    listener let into the app (approved), whatever the check says of it"""
    have = {r['key'] for r in rows}
    redo = {r['key'] for r in rows if 'ok' in r and not r.get('approved') and (not r['ok'] or oral(r))}
    return [x for k, x in asked.items() if k in redo or k not in have]


def rank(t):
    """the order of a clip's passing takes, the one to install first: a take that lost a nasal vowel last, then the
    judge's own order (fewest words over their limit, the lowest score), then a clear nasal vowel, then the most nasal
    g with its mark, then the clearer nasal vowel. An exact transcript is not traded for a clearer nasal (a letter wrong
    in another word can be the lesson's own word)"""
    clear = t['nasal_min'] is None or t['nasal_min'] >= CLEAR
    order = (t['lost_nasal'], len(t['bad']), t['score'], not clear)
    return order + (-(t.get('g_min') or 0), -(t['nasal_min'] or 0), t['take'])


def closest(t):
    """the order of the takes of a clip that is held, the one the listening page plays first: the judge's own (fewest
    words over their limit, the lowest score), as make_sound.py keeps the best take of a clip it holds"""
    return (len(t['bad']), t['score'], t['take'])


def pick(report, rows, out):
    """for each clip of a run, the take to install, written as the run writes its own (tp-sound-<grade>.js and
    report.json, for swap_clips.py, merge_clips.py and merge_review.py); held.json lists the clips no take of which
    passes, but for takes whose nasal is heard oral (see oral). Each report entry says what the re-check found, not the
    run's own verdict, which a run made without --mp3 can contradict (a clip it held whose MP3 passes, or one it kept
    whose MP3 fails): a chosen take is not marked excluded, and a held clip is, with its closest take (its transcript,
    why and MP3), so that merge_review.py shows on the listening page what is in the app and what is held. A clip of a
    run made with make_sound.py --exact (its entry says exact) is held to that run's bar: only a take heard exactly
    (score 0) is installed"""
    files, chosen, held = {}, [], []
    for r in report:
        takes = [t for t in rows if t['key'] == r['key']]
        passing = [t for t in takes if t['ok'] and not oral(t) and (not r.get('exact') or t['score'] == 0)]
        entry = {k: v for k, v in r.items() if k not in ('tries', 'excluded', 'bytes')}
        if passing:
            t = min(passing, key=rank)
        else:
            held.append(r['key'])
            entry['excluded'] = True
            t = min(takes, key=closest, default=None)   # none when the run kept no take's MP3: its own entry stays
        if t:
            entry.update({'heard': t['heard'], 'cer': t['score'], 'takes': t['take'] + 1, 'why': t['why'], 'ms': t['ms'],
                          'b64': t['b64'], 'nasal': t['nasal_min']})
            if t.get('g_min') is not None:
                entry['g'] = t['g_min']
        if passing:
            files.setdefault(r['grade'], []).append(
                f'  c[{json.dumps(r["key"], ensure_ascii=False)}] = {{ b: "{t["b64"]}", ms: {t["ms"]}, kind: "synthetic" }};')
        chosen.append(entry)
    os.makedirs(out, exist_ok=True)
    for g, lines in files.items():
        src = [f'/* takes chosen by recheck.py --pick, the sound of one grade ({g}), {len(lines)} clips */', '(function () {',
               '  var c = window.__tpClips = window.__tpClips || {};'] + lines + ['})();']
        with open(os.path.join(out, f'tp-sound-{g}.js'), 'w', encoding='utf-8') as fh:
            fh.write('\n'.join(src) + '\n')
    with open(os.path.join(out, 'report.json'), 'w', encoding='utf-8') as fh:
        json.dump(chosen, fh, ensure_ascii=False, indent=1)
    with open(os.path.join(out, 'held.json'), 'w', encoding='utf-8') as fh:
        json.dump(held, fh, ensure_ascii=False, indent=1)
    print(f'{sum(len(x) for x in files.values())} takes chosen, {len(held)} clips held (no take passes, or only with a '
          f'nasal heard oral): {", ".join(held) or "none"}')


def main():
    ap = argparse.ArgumentParser(description='Re-check the voice clips with the check a new clip gets.')
    ap.add_argument('out', help='the report to write (JSON)')
    ap.add_argument('--items', help='more items the app will ask for (JSON list of {grade, key, text, kind})')
    ap.add_argument('--run', help="a make_sound.py run's report.json: re-check each of its takes instead")
    ap.add_argument('--pick', help='with --run: a folder to write the take to install of each clip into')
    ap.add_argument('--retake', help='without --run: also write the items a re-take run makes again (JSON)')
    a = ap.parse_args()
    asked = {} if a.run else inventory(a.items)
    ear = Ear()
    rows, seen = [], {}
    if a.run:
        with open(a.run, encoding='utf-8') as fh:
            report = json.load(fh)
        for r in report:
            for t in r.get('tries', []):
                if not t.get('b64'):
                    continue
                row = {'key': r['key'], 'grade': r['grade'], 'text': r['text'], 'take': t['take'], 'heard_run': t['heard'],
                       'ok_run': t['ok'], 'kept': t['take'] == r['takes'] - 1, 'ms': t.get('ms'), 'b64': t['b64']}
                row.update(ear.check(t['b64'], r['text'], r))
                rows.append(row)
                print(f"{r['key']} take {t['take']}: {row['heard']!r} ok={row['ok']} nasal={row['nasal_min']}"
                      + (f" g={row['g_min']}" if row.get('g_min') is not None else ''), flush=True)
        if a.pick:
            pick(report, rows, a.pick)
    else:
        approved = approvals()
        for f, key, b64, n_ms in installed():
            item = asked.get(key)
            row = {'key': key, 'file': f, 'grade': f[len('tp-sound-'):-len('.js')], 'unused': item is None,
                   'text': item['text'] if item else None, 'ms': n_ms}
            if item:
                h = hashlib.sha1(b64.encode()).hexdigest()
                if (h, item['text']) not in seen:   # a clip shared by several files is heard once
                    seen[(h, item['text'])] = ear.check(b64, item['text'], item)
                row.update(seen[(h, item['text'])])
            if (key, b64) in approved:
                row['approved'] = approved[(key, b64)]
            rows.append(row)
            print(f"{f} {key}: {'UNUSED' if not item else repr(row['heard']) + ' ok=' + str(row['ok'])}"
                  f"{' (a listener let it into the app)' if row.get('approved') else ''}", flush=True)
    os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
    with open(a.out, 'w', encoding='utf-8') as fh:
        json.dump(rows, fh, ensure_ascii=False, indent=1)
    judged = [r for r in rows if 'ok' in r]
    kept = sorted({r['key'] for r in judged if not r['ok'] and r.get('approved')})
    print(f"{len(rows)} clips, {sum(1 for r in judged if not r['ok'] and not r.get('approved'))} fail, "
          f"{sum(1 for r in rows if r.get('unused'))} unused" + (f"; {sum(1 for r in judged if not r['ok'] and r.get('approved'))} "
          f"more fail but a listener let them into the app: {', '.join(kept)}" if kept else ''))
    if a.retake and not a.run:
        items = retake(rows, asked)
        with open(a.retake, 'w', encoding='utf-8') as fh:
            json.dump(items, fh, ensure_ascii=False, indent=1)
        print(f"{len(items)} items to make again: {a.retake}")


if __name__ == '__main__':
    main()
