# The rule by which a word the rhyme game names aloud is made again (a key with an end: a rhyme word, a wrong card the
# game can deal, a poem's line), and a held key (one no sound file has a clip of: a phrase, a story page or a word with
# no end in the inventory is made and measured with its text's last word as its end, item_end), as code. make_sound.py
# --exact stops at the first take heard exactly; this makes the takes of a key's make_sound.py schedule from any number
# to any other, byte for byte as make_sound.py makes them (its own Voice, trim, finish and mp3), and measures each from
# its MP3 with the recognizer recheck.py loads (its Ear):
#   heard     what the recognizer hears in the MP3; exact: judge passes with the key's end, with nothing wrong (score 0:
#             only the recognizer's own spelling, which judge forgives); passes: judge passes with the end
#   first     the first sign the recognizer writes; first_ok: the text's first letter (its Spanish c for k counts as k)
#   last      the last syllable's margin, like for like: how much better the recognizer explains the sound as the text
#             than as the text with its last syllable's consonant changed, dropped or made a puso, both spelled alike,
#             with the text's marks on both sides (ka'i over «kai», óga over «óva», never «ova»), and over what it was
#             heard as when judge counts that wrong; the smallest of them (last_alt names its rival)
#   pre       nothing before: the margin over the text with a sound before it (hka'i, iavati, …), the smallest
#   least     the smaller of last and pre: the take's smallest margin
#   firm      heard exactly (exact, passing with its end, its first sign right) from its MP3 and under each of four
#             small changes of it: its MP3 decoded, with 30 ms more silence before it, at peak 0.7, as it is (so that
#             it is encoded a second time), and as an MP3 at 64 kbps, each encoded and heard again
# A take is a candidate when it is heard exactly and firm (candidate). The rule (choose): install the candidate with the
# largest smallest margin when that margin is at least +2 and beats the installed clip's by at least +1; when the
# installed clip is not firm, firmness is the gain, and +2 is enough (bar). The installed clip is read from the sound
# files (every one that has the key holds the same clip) and measured the same way. A held key has no installed clip
# to beat: +2 is enough. A key with no end in the inventory that a sound file has a clip of is refused.
# A take is numbered from 1, as make_sound.py's report and docs/g2-unit6-check.json count them: take t is
# make_sound.schedule(item, t - 1). cut.py cuts a word out of takes of carrier phrases, and out of its own takes where
# the voice said something before or after it, and measures each cut with measure() and firm() below, so that this rule
# ranks its cuts and these takes together.
# Writes one JSON line per take (added to OUT.jsonl, so that a long search goes on where it stopped; its folder is made
# when it is not there); with --pick DIR, the chosen take as a make_sound.py run's report.json, for the repository's
# chain: recheck.py --run DIR/report.json --pick DIR2 (a second hearing, in its own process), swap_clips.py project
# --clips DIR2, merge_review.py DIR2/report.json. With --installed, it measures the installed clip of every key with an
# end (or of the keys given) instead, firmness included, and writes them all to OUT.json; a clip a listener let into the
# app (approved on the listening page) is listed, not measured: the listener's mark outranks the recognizer; a key no
# sound file has a clip of (a held word the game would deal once voiced has its end already) is listed apart, and not
# counted as a clip.
# With --against TEXT …, it measures one clip over rival texts given on the command line instead (against): the
# installed clip of the key, or a listening page entry's (a key with «#», as w:oĩ peteĩ ype#antes, from --page), how
# much better the recognizer explains it as the text than as each rival, from its MP3 and under each of the four small
# changes, and the least under them. Each rival is read as the check reads a text (make_sound.clean: lower case, no
# punctuation), so give it with the text's marks, like for like («oĩ peteĩ hype» for «Oĩ peteĩ ype,»). It prints the
# measures and, with --out, adds them to OUT.jsonl. A rival the rule leaves out is measured so: the rule's rivals change
# only the last syllable's consonant (CONS) or put a sound before the text (BEFORE).
# The measures need the models (tools/hf) and the venv; the rule, the rival spellings and the four changes of a wave
# do not, and tools/audio/test_make_sound.py tests them. OMP_NUM_THREADS=2 on a machine shared with other work: takes
# are byte for byte make_sound.py's only with as many threads as that run had (two for unit 6's clips).
# Usage: tools/venv/bin/python tools/audio/takes.py KEY --takes FROM-TO --out OUT.jsonl [--pick DIR [--rows MORE.jsonl ...]]
#        tools/venv/bin/python tools/audio/takes.py KEY --pick DIR --rows FILE.jsonl [...]
#        tools/venv/bin/python tools/audio/takes.py --installed OUT.json [KEY ...]
#        tools/venv/bin/python tools/audio/takes.py KEY --against TEXT [TEXT ...] [--page voces/clips.json] [--out OUT.jsonl]
#        (each also --project DIR: the sound files to read the installed clip from, by default project/)
import argparse, base64, hashlib, json, os, sys, unicodedata

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import make_sound as ms  # noqa: E402  (the check, the schedule, a take and its MP3)
import recheck  # noqa: E402  (the recognizer, the inventory, the sound files, the approvals)

# the consonants a last syllable's is changed into (and '' drops it, «'» makes it a puso), and the sounds put before
# the text for «nothing before»
CONS = ['', "'", 'h', 'k', 'g', 't', 'd', 'j', 'p', 'b', 'm', 'n', 'r', 'l', 's', 'v', 'ch', 'mb', 'nd', 'ng', 'nt', 'ñ',
        'x']
BEFORE = ['h', 'y', 'a', 'e', 'i', 'o', 'u', 'py', 'ty', 'ky', 'ha', 'pe', 'ja', 'j', 'k', 'p', 't', 's', 'm', 'n']
# the four small changes of a clip's decoded MP3 (see changed)
CHANGES = ('30 ms more silence before', 'peak 0.7', 'MP3 encoded twice', 'MP3 at 64 kbps')
NEED, BY = 2.0, 1.0   # the rule's bar: a smallest margin of +2, beating a firm installed clip's by +1


def vowel(ch):
    return unicodedata.normalize('NFD', ch)[0] in 'aeiouy'


def rivals(text):
    """the text as the check reads it (make_sound.clean: lower case, no punctuation), its marks kept (the acute, the
    nasal, the puso), with its last syllable's consonant changed into each of CONS, dropped or made a puso, spelled as
    the text is: {spelling: what changed}. «ka'i»: «kai» ('>-), «kahi» ('>h), …; «óga»: «óa», «óva», …"""
    word = unicodedata.normalize('NFC', ms.clean(text))
    cs = list(word)
    i = len(cs) - 1
    while i >= 0 and not vowel(cs[i]):
        i -= 1
    while i > 0 and vowel(cs[i - 1]):
        i -= 1
    j = i
    while j > 0 and not vowel(cs[j - 1]) and cs[j - 1] != ' ':
        j -= 1
    onset = ''.join(cs[j:i])
    out = {}
    for c in CONS:
        if c == onset:
            continue
        v = ''.join(cs[:j]) + c + ''.join(cs[i:])
        if v and v != word:
            out[v] = (onset or '-') + '>' + (c or '-')
    return out


def befores(text):
    """the text with a sound before it, for «nothing before»: each of BEFORE but the text's own first letter alone"""
    word = ms.clean(text)
    lead = unicodedata.normalize('NFD', word)[0]
    return [p + word for p in BEFORE if not (p == lead and len(p) == 1)]


def first_right(first, text):
    """is the recognizer's first sign the text's first letter? Its Spanish c for k counts as k («caʼi» for ka'i)"""
    lead = unicodedata.normalize('NFD', ms.clean(text))[0]
    return first is not None and unicodedata.normalize('NFD', first)[0].replace('c', 'k') == lead.replace('c', 'k')


def first_sign(ear, logp):
    """the first sign the recognizer writes: the first frame's best sign that is not a blank, a word break or a special
    token"""
    names = {i: c for c, i in ear.vocab.items()}
    skip = {ear.vocab[x] for x in ('<pad>', '|', '<s>', '</s>', '<unk>') if x in ear.vocab}
    for i in logp.argmax(-1).tolist():
        if i not in skip:
            return names[i]
    return None


def margins(ear, logp, text, others):
    """{other: log P(text | sound) - log P(other | sound)}, rounded to 0.01, for each other the clip can say"""
    base = ear.likelihood(logp, ms.clean(text))
    out = {}
    for o in others:
        m = base - ear.likelihood(logp, o)
        if m == m and abs(m) != float('inf'):
            out[o] = round(m, 2)
    return out


def item_end(item):
    """the item with its end: its own, or else its text's last word (as a held key with no end is measured)"""
    return dict(item, end=item.get('end') or ms.clean(item['text']).split(' ')[-1])


def heard_right(row):
    """heard exactly, passing with its end, its first sign right"""
    return bool(row['exact'] and row['passes'] and row['first_ok'])


def measure(ear, data, item):
    """what the recognizer hears in a clip (its MP3's bytes) of an item with an end, and the rule's measures (above);
    ear: recheck.Ear (its decode, listen, likelihood and vocab)"""
    item = item_end(item)
    w = ear.decode(base64.b64encode(data).decode())
    heard, logp = ear.listen(w)
    g = ms.least(ms.g_nasal(lambda t: ear.likelihood(logp, t), item['text']))
    v = ms.judge(item['text'], heard, item, g)
    alts = rivals(item['text'])
    said = ms.clean(heard).replace(chr(0x2bc), "'")
    if said and v['score'] > 0:
        alts.setdefault(said, 'heard')
    last = margins(ear, logp, item['text'], alts)
    pre = margins(ear, logp, item['text'], befores(item['text']))
    first = first_sign(ear, logp)
    last_alt = min(last, key=last.get) if last else None
    pre_alt = min(pre, key=pre.get) if pre else None
    row = {'heard': heard, 'score': v['score'], 'exact': bool(v['ok'] and v['score'] == 0), 'passes': v['ok'],
           'why': ms.reasons(v), 'first': first, 'first_ok': first_right(first, item['text']),
           'last': last[last_alt] if last_alt else float('nan'), 'last_alt': last_alt, 'margins': last,
           'pre': pre[pre_alt] if pre_alt else float('nan'), 'pre_alt': pre_alt,
           'decoded_ms': int(round(len(w) / ear.sr * 1000))}
    row['least'] = min(row['last'], row['pre'])
    if g is not None:
        row['g'] = g
    return row


def changed(w, sr):
    """the four small changes of a clip's decoded MP3 (CHANGES): [(change, wave, kbps of its MP3)]: 30 ms more silence
    before it, its peak at 0.7, the wave as it is (its MP3 is then encoded a second time), and an MP3 at 64 kbps"""
    import numpy as np
    return [(CHANGES[0], np.concatenate([np.zeros(int(0.03 * sr), np.float32), w]), 32),
            (CHANGES[1], w / (np.abs(w).max() or 1) * 0.7, 32),
            (CHANGES[2], w, 32),
            (CHANGES[3], w, 64)]


def firm(ear, data, item, row):
    """measures a clip heard exactly under the four small changes: row gets changes (each: change, heard, ok, last,
    pre, least), firm (heard exactly from its MP3 and under each change) and firm_least (the smallest margin under
    them). A clip not heard exactly from its own MP3 is not firm, and is not changed"""
    row['firm'] = False
    if not heard_right(row):
        return row
    out = []
    for name, x, kbps in changed(ear.decode(base64.b64encode(data).decode()), ear.sr):
        r = measure(ear, ms.mp3(x, ear.sr, kbps), item)
        out.append({'change': name, 'heard': r['heard'], 'ok': heard_right(r), 'last': r['last'], 'last_alt': r['last_alt'],
                    'pre': r['pre'], 'pre_alt': r['pre_alt'], 'least': r['least']})
    row['changes'] = out
    row['firm'] = all(c['ok'] for c in out)
    row['firm_least'] = min(c['least'] for c in out)
    return row


def against(ear, data, item, others):
    """a clip (its MP3's bytes) of an item measured over rival texts (others), from its MP3 and under each of the four
    small changes: {heard, exact, margins: {rival: margin}, changes: [{change, heard, exact, margins}], least: {rival:
    [the smallest margin under the changes, the change]}}. Each rival is read as the check reads a text (clean)"""
    item = item_end(item)
    others = list(dict.fromkeys(ms.clean(o) for o in others))

    def hear(d):
        heard, logp = ear.listen(ear.decode(base64.b64encode(d).decode()))
        v = ms.judge(item['text'], heard, item, ms.least(ms.g_nasal(lambda t: ear.likelihood(logp, t), item['text'])))
        return {'heard': heard, 'exact': bool(v['ok'] and v['score'] == 0), 'margins': margins(ear, logp, item['text'], others)}

    row = hear(data)
    row['changes'] = [dict({'change': name}, **hear(ms.mp3(x, ear.sr, kbps)))
                      for name, x, kbps in changed(ear.decode(base64.b64encode(data).decode()), ear.sr)]
    row['least'] = {}
    for o in others:
        got = [(c['margins'][o], c['change']) for c in row['changes'] if o in c['margins']]
        if got:
            row['least'][o] = list(min(got, key=lambda x: x[0]))
    return row


def lines_to(path):
    """the JSON lines file a search adds its rows to (so that it goes on where it stopped), its folder made first"""
    os.makedirs(os.path.dirname(os.path.abspath(path)), exist_ok=True)
    return open(path, 'a', encoding='utf-8')


def planned(item, t):
    """take t of an item (from 1) on make_sound.py's own schedule: {take, rate, seed, pause}"""
    rate, seed, lead = ms.schedule(item, t - 1)
    return {'take': t, 'rate': round(rate, 4), 'seed': seed, 'pause': bool(lead)}


def candidate(row):
    """a take the rule can install: heard exactly from its MP3, passing with its end, its first sign right, and firm"""
    return heard_right(row) and bool(row.get('firm'))


def bar(installed):
    """the smallest margin a candidate needs: +2, and the installed clip's own plus 1 when that clip is firm; when it is
    not (or there is none), firmness is the gain, and +2 is enough"""
    if installed and installed.get('firm'):
        return max(NEED, installed['least'] + BY)
    return NEED


def choose(rows, installed):
    """the take the rule installs: of the candidates, the one with the largest smallest margin (the first such), when
    that margin reaches the bar; None when none does"""
    best = max((r for r in rows if candidate(r)), key=lambda r: r['least'], default=None)
    return best if best is not None and best['least'] >= bar(installed) else None


def source(row):
    """where a take comes from, as the record says it"""
    lead = ', the pause first' if row.get('pause') else ''
    if row.get('phrase'):
        # a cut to the take's own end says no «to» (its end in ms is rounded to 0.1, the take's length to 1 ms)
        cut = ', '.join(x for x in (f"from {row['cut_from_ms']} ms" if row.get('cut_from_ms') else '',
                                    f"to {row['cut_to_ms']} ms" if row.get('cut_to_ms') is not None and row.get('cut_to_ms') < row.get('take_ms', 1e9) - 1 else '') if x)
        of = (f"its own take {row['take']}" if row.get('own') else
              f"take {row['take']} of the inventory item «{row['phrase']}»" if row.get('item') else
              f"take {row['take']} of «{row['phrase']}»")
        return f"cut from {of} (rate {row['rate']}, seed {row['seed']}{lead}), {cut}"
    return f"take {row['take']} of make_sound.py's schedule (rate {row['rate']}, seed {row['seed']}{lead})"


def as_run(item, row):
    """the chosen take as a make_sound.py --exact run's report entry: its one try is the take (tries count from 0, its
    takes from 1, as a run's report does), so that recheck.py --run --pick hears it again and writes it for
    swap_clips.py and merge_review.py"""
    t = {'take': row['take'] - 1, 'heard': row['heard'], 'score': row['score'], 'ok': row['passes'], 'why': row['why'],
         'ms': row['ms'], 'b64': row['b64']}
    return {'grade': item['grade'], 'key': item['key'], 'text': item['text'], 'end': item_end(item)['end'], 'exact': True,
            'heard': row['heard'], 'cer': row['score'], 'takes': row['take'], 'why': row['why'], 'ms': row['ms'],
            'b64': row['b64'], 'made': source(row), 'tries': [t]}


def span(s):
    """«FROM-TO» (from 1, both included): the take numbers"""
    a, _, b = s.partition('-')
    a, b = int(a), int(b or a)
    if a < 1 or b < a:
        raise argparse.ArgumentTypeError(f'takes {s}: from 1, FROM-TO')
    return range(a, b + 1)


def clips_of(key, project):
    """the installed clip of a key, in every sound file of project that has it: {file: (b64, ms)}"""
    return {f: (b64, n_ms) for f, k, b64, n_ms in recheck.installed(project) if k == key}


def fmt(row):
    """one line about a measured take or clip"""
    out = (f"heard {row['heard']!r} exact={row['exact']} passes={row['passes']} first {row['first']!r}"
           f"{'' if row['first_ok'] else ' (wrong)'} last {row['last']:+.2f} ({row['last_alt']}) pre {row['pre']:+.2f} "
           f"({row['pre_alt']}) least {row['least']:+.2f}")
    if 'changes' in row:
        out += (f"; firm (under the changes least {row['firm_least']:+.2f})" if row['firm'] else
                '; not firm: ' + ', '.join(f"{c['change']} «{c['heard']}»" for c in row['changes'] if not c['ok']))
    return out


def main():
    ap = argparse.ArgumentParser(description="Make a key's takes on make_sound.py's schedule, measure them, apply the rule.")
    ap.add_argument('key', nargs='*', help='the key (with --installed: the keys to measure, all with an end by default)')
    ap.add_argument('--takes', type=span, help='FROM-TO: the takes to make and measure, from 1')
    ap.add_argument('--out', help='with --takes: the JSON lines to add each take to (with --against: its measure)')
    ap.add_argument('--pick', help='apply the rule against the installed clip; write the chosen take to this folder')
    ap.add_argument('--rows', nargs='+', default=[], help='with --pick: more measured takes (JSON lines: takes.py, cut.py)')
    ap.add_argument('--installed', help="measure every installed clip whose key has an end (or the keys given): OUT.json")
    ap.add_argument('--against', nargs='+', metavar='TEXT', help="measure the key's clip (installed, or a listening page "
                    "entry's: KEY#antes…) over these rival texts, from its MP3 and under the four small changes")
    ap.add_argument('--page', default=recheck.PAGE, help="with --against: the listening page a key with «#» is read from")
    ap.add_argument('--project', default=recheck.PROJECT, help='the sound files to read installed clips from')
    a = ap.parse_args()
    if a.installed:
        return survey(a)
    if len(a.key) != 1:
        ap.error('one key')
    if a.against:
        if a.takes or a.pick or a.rows:
            ap.error('--against measures one clip: without --takes, --pick or --rows')
        return measure_against(a)
    if a.takes and not a.out:
        ap.error('--takes needs --out')
    if not a.takes and not a.pick:
        ap.error('--takes or --pick')
    if a.rows and not a.pick:
        ap.error('--rows are ranked with --pick')
    key = a.key[0]
    asked = recheck.inventory()
    if key not in asked:
        sys.exit(f'{key}: not in the inventory')
    item = asked[key]
    if not item.get('end') and clips_of(key, a.project):
        sys.exit(f'{key}: no end in the inventory (the rule is for the words the rhyme game names aloud, and for a held '
                 f'key, which no sound file has a clip of)')
    ear = recheck.Ear()
    rows = []
    if a.takes:
        voice = ms.Voice()
        assert voice.sr == ear.sr
        with lines_to(a.out) as log:
            for t in a.takes:
                w = voice.take(item, t - 1)
                data = ms.mp3(w, voice.sr)
                row = dict(planned(item, t), key=key, text=item['text'], ms=int(round(len(w) / voice.sr * 1000)))
                row.update(measure(ear, data, item))
                firm(ear, data, item, row)
                row['b64'] = base64.b64encode(data).decode()
                rows.append(row)
                log.write(json.dumps(row, ensure_ascii=False) + '\n')
                log.flush()
                print(f"{key} take {t}: rate {row['rate']:.4f}{' pause' if row['pause'] else ''} ({row['ms']} ms) {fmt(row)}"
                      f"{'  CANDIDATE' if candidate(row) else ''}", flush=True)
    for f in a.rows:
        with open(f, encoding='utf-8') as src:
            rows += [r for r in map(json.loads, src) if r.get('b64') and r.get('key', key) == key]
    if a.pick:
        pick(a, ear, item, rows)


def pick(a, ear, item, rows):
    """the rule, against the installed clip: prints the candidates, best first, and the verdict; writes the chosen take"""
    key = item['key']
    held = clips_of(key, a.project)
    if not held:
        installed = None
        print(f'{key}: no sound file has a clip: the bar is +{NEED:.2f}')
    else:
        b64s = {b for b, n in held.values()}
        if len(b64s) > 1:
            sys.exit(f"{key}: the sound files hold different clips ({', '.join(sorted(held))}): swap_clips.py puts one in all")
        b64 = b64s.pop()
        data = base64.b64decode(b64)
        installed = firm(ear, data, item, measure(ear, data, item))
        print(f"{key}: the installed clip ({', '.join(sorted(held))}): {fmt(installed)}")
    need = bar(installed)
    cands = sorted((r for r in rows if candidate(r)), key=lambda r: -r['least'])
    print(f"{len(rows)} takes measured; {sum(1 for r in rows if r['exact'])} heard exactly; "
          f"{sum(1 for r in rows if heard_right(r))} with their end and the first sign right; {len(cands)} firm; the bar: "
          f"+{need:.2f} ({'+2, and the installed clip is firm: its +' + format(installed['least'], '.2f') + ' plus 1' if installed and installed.get('firm') else '+2: the installed clip is not firm, so firmness is the gain' if installed else '+2'})")
    for r in cands:
        print(f"  {source(r)}: last {r['last']:+.2f} ({r['last_alt']}), nothing before {r['pre']:+.2f} ({r['pre_alt']}), "
              f"least {r['least']:+.2f}; under the changes least {r['firm_least']:+.2f}{'  <- reaches the bar' if r['least'] >= need else ''}")
    best = choose(rows, installed)
    if best is None:
        print('install nothing: no firm candidate reaches the bar')
        return
    os.makedirs(a.pick, exist_ok=True)
    with open(os.path.join(a.pick, 'report.json'), 'w', encoding='utf-8') as f:
        json.dump([as_run(item, best)], f, ensure_ascii=False, indent=1)
    print(f"install: {source(best)}, least {best['least']:+.2f} -> {os.path.join(a.pick, 'report.json')}")


def measure_against(a):
    """--against: one clip, the key's installed clip or a listening page entry's (a key with «#»), measured over the
    rival texts given (against); prints the measures and, with --out, adds them to OUT.jsonl"""
    key = a.key[0]
    item = recheck.inventory().get(key.split('#')[0])
    if not item:
        sys.exit(f"{key.split('#')[0]}: not in the inventory")
    if '#' in key:
        with open(a.page, encoding='utf-8') as f:
            found = [c for c in json.load(f) if c['key'] == key]
        if len(found) != 1:
            sys.exit(f'{key}: {len(found)} entries of the listening page ({a.page}) have this key')
        b64, where = found[0]['b64'], f"the listening page's entry {found[0]['id']}"
    else:
        held = clips_of(key, a.project)
        b64s = {b for b, n in held.values()}
        if len(b64s) != 1:
            sys.exit(f'{key}: ' + ('no sound file has a clip' if not held else
                                   f"the sound files hold different clips ({', '.join(sorted(held))})"))
        b64, where = b64s.pop(), ', '.join(sorted(held))
    sha1 = hashlib.sha1(b64.encode()).hexdigest()[:10]
    row = against(recheck.Ear(), base64.b64decode(b64), item, a.against)
    over = lambda m: ', '.join(f'over «{o}» {v:+.2f}' for o, v in m.items())
    said = lambda r: f"heard {r['heard']!r} {'exactly' if r['exact'] else '(not exactly)'}"
    print(f"{key} ({where}, sha1 {sha1}): {said(row)} from its MP3: {over(row['margins'])}")
    for c in row['changes']:
        print(f"  {c['change']}: {said(c)}: {over(c['margins'])}")
    print('  the least under the four changes: ' + ', '.join(f'over «{o}» {v:+.2f} ({ch})' for o, (v, ch) in row['least'].items()))
    if a.out:
        with lines_to(a.out) as log:
            log.write(json.dumps(dict({'key': key, 'text': item['text'], 'from': where, 'sha1': sha1}, **row),
                                 ensure_ascii=False) + '\n')


def survey(a):
    """--installed: the installed clip of every key with an end (or of the keys given), measured, firmness included"""
    asked = recheck.inventory()
    keys = a.key or sorted(k for k, x in asked.items() if x.get('end'))
    approved = recheck.approvals()
    ear = recheck.Ear()
    out, seen = [], {}
    for key in keys:
        item = asked.get(key)
        held = clips_of(key, a.project)
        if not item or not held:
            out.append({'key': key, 'files': [], 'note': 'not in the inventory' if not item else 'no sound file has a clip'})
            print(f"{key}: {out[-1]['note']}", flush=True)
            continue
        by = {}
        for f, (b64, n_ms) in sorted(held.items()):
            by.setdefault(b64, []).append(f)
        for b64, files in by.items():
            row = {'key': key, 'text': item['text'], 'end': item_end(item)['end'], 'files': files, 'kind': item['kind']}
            if (key, b64) in approved:
                row.update(approved=approved[(key, b64)], note="a listener let it into the app: its mark outranks the recognizer")
                print(f"{key} ({', '.join(files)}): approved {row['approved']}, not measured", flush=True)
            else:
                data = base64.b64decode(b64)
                if b64 not in seen:
                    seen[b64] = firm(ear, data, item, measure(ear, data, item))
                row.update(seen[b64])
                row['sha1'] = hashlib.sha1(b64.encode()).hexdigest()[:10]
                row['rule'] = ('firm, +2 or more' if row['firm'] and row['least'] >= NEED else
                               'to make again: ' + ', '.join(x for x in ('not firm' if not row['firm'] else '',
                                                                       f"smallest margin {row['least']:+.2f}" if row['least'] < NEED else '') if x))
                print(f"{key} ({', '.join(files)}): {fmt(row)}: {row['rule']}", flush=True)
            out.append(row)
    os.makedirs(os.path.dirname(os.path.abspath(a.installed)), exist_ok=True)
    with open(a.installed, 'w', encoding='utf-8') as f:
        json.dump(out, f, ensure_ascii=False, indent=1)
    print(tally(out, keys))


# how --installed's last line names the keys it has no clip of, by the note each has
APART = {'no sound file has a clip': 'with no clip in any sound file', 'not in the inventory': 'not in the inventory'}


def tally(out, keys):
    """--installed's last line: its clips (one per audio, however many sound files hold it), of how many keys, the keys
    it has no clip of (a held word that has its end already has none), and the rule's verdicts"""
    clips = [r for r in out if r['files']]
    apart = {}
    for r in out:
        if not r['files']:
            apart.setdefault(r['note'], []).append(r['key'])
    told = '; '.join(f"{len(ks)} {APART[note]}: {', '.join(ks)}" for note, ks in apart.items())
    redo = sorted({r['key'] for r in clips if r.get('rule', '').startswith('to make again')})
    firm_ = sum(1 for r in clips if r.get('rule', '').startswith('firm'))
    return (f"{len(clips)} clip{'' if len(clips) == 1 else 's'} of {len(keys)} key{'' if len(keys) == 1 else 's'}"
            f"{' (' + told + ')' if told else ''}; firm with a smallest margin of +2 or more: {firm_}; "
            f"to make again: {len(redo)}{': ' + ', '.join(redo) if redo else ''}")


if __name__ == '__main__':
    main()
