# The listening page's entries (voces/clips.json) and their ids, for the tools that write them (merge_review.py,
# build_review.py, marks.py). The page keeps a listener's marks («Suena bien», «Suena mal») under an entry's id, and the
# marks decide which clips enter the app, so an id names one audio, never a key: a mark made on one take must not
# approve, or condemn, another take nobody heard. The rule:
#   - a key's first clip on the page has the id derived from its key ('c' + 8 hex digits of the CRC-32 of the key), so
#     every id the page had before this rule stays as it was;
#   - a clip that replaces another of its key gets an id derived from the key and its audio ('c' + 8 hex digits of the
#     CRC-32 of key, «#» and the first 10 hex digits of the SHA-1 of its base64);
#   - the entry it replaces keeps its id, and with it its marks, and becomes an alternate (status 'alt'), key#antes
#     (#antes2, #antes3, … when that is taken), right under the new clip, above the key's older alternates; the new
#     clip stays in the grade the page lists the key in (a run may list it under another grade that asks for it);
#   - an alternate of the key whose audio is the new clip's (a take the page offered to compare, now chosen) is that
#     clip: the new entry takes its id, and its place in the list goes;
#   - an alternate of the key whose audio is the clip the app had (a take of a run listed to compare, as sa'yju's take
#     3) is the clip replaced: it is not listed twice; it keeps its place and its words, says after them that the app
#     had it, and holds the id the clip had in the app, under which the marks made on it there are (its own id goes).
# The page says which clips the app had before, after their gloss: one, «la toma que la app tenía antes»; more, by age,
# «la primera toma que tuvo la app» (the oldest, the lowest of them on the page: other alternates of the key, as
# w:avati#6, can be lower), «la segunda…», up to «la décima», then «la toma 11.ª que tuvo la app», … (name_old).
# The same audio again (a run that made the same MP3) keeps its entry's id, and what the entry says that a run does not
# (approved: when a listener let a held clip into the app, marks.py; the note after its gloss, as «toma nueva, recortada
# de la frase …», when the run gives none: merge_review.py --note gives one).
# The ids the page has had are kept beside it (LEDGER: voces/ids.json), each with its audio (audio(): the first 10 hex
# digits of the SHA-1 of its base64), from the first page this rule built (2026-12-03) on: an id once given to one
# audio names that audio on every page after it, whether or not the page between had the id. So a key's id goes to a
# clip only when the page has no entry with it and the ledger names it with no other audio (free()): a page built
# again from an older one, with an alternate of a key whose take has changed (the held clips round rebuilt its page
# from the round's base each pass), gives the new take its audio's id, not the id of the take before it; and the take
# that had its key's id, back in the place of another clip of its key, has it again, and so its marks (again()).
# merge_review.py and build_review.py read the ledger, add the ids of the page they write (keep_ids), and write
# nothing when the page gives an id another audio than the ledger names. Nor do they change a page the ledger beside it
# does not hold (take_in): one whose ids it gives other audios, or one with ids it lacks (a ledger lost, or never
# made: a new one, started from the page alone, would not know the ids the pages before it gave, and the first build
# over it could give one of them to another take; so no ledger at all is refused too, for an empty page or none),
# unless --record-page takes the lacking ids in as the page gives them (or starts the ledger). tests/test-docs.js
# checks the repository's page against the ledger, and the ledger, from git, against every page and every ledger
# committed since the rule.
import hashlib, json, os, re, sys, zlib

TAG = 'antes'
# what an entry that a new clip replaced says on the page, after its gloss (by the status it had)
WAS = {'app': 'la toma que la app tenía antes', 'held': 'la toma retenida de antes', 'alt': 'la toma de antes'}
# a key whose clips the app had before are more than one: each by its age
ORDINALS = ('primera', 'segunda', 'tercera', 'cuarta', 'quinta', 'sexta', 'séptima', 'octava', 'novena', 'décima')
OLD = re.compile('^(?:' + re.escape(WAS['app']) + '|la (?:' + '|'.join(ORDINALS) + r') toma que tuvo la app|la toma \d+\.ª que tuvo la app)$')


def app_take(n, of):
    """the words for the n-th (from 1, the oldest) of the of clips a key's app had before"""
    if of == 1:
        return WAS['app']
    return f'la {ORDINALS[n - 1]} toma que tuvo la app' if n <= len(ORDINALS) else f'la toma {n}.ª que tuvo la app'


def was_app(c):
    """is the entry a clip the app had before: an alternate whose last words (after « · ») say so?"""
    return c.get('status') == 'alt' and bool(OLD.match((c.get('es') or '').split(' · ')[-1]))


def name_old(clips, key):
    """names by age the clips key's app had before (see the rule above): the oldest is the lowest of them on the page,
    since a replaced clip goes right under the clip that replaced it; each keeps its gloss, and its own words, first"""
    old = [i for i, c in enumerate(clips) if base(c['key']) == base(key) and was_app(c)]
    for n, i in enumerate(reversed(old), 1):
        parts = clips[i]['es'].split(' · ')
        clips[i] = dict(clips[i], es=' · '.join(parts[:-1] + [app_take(n, len(old))]))


def key_id(key):
    """the id of a key's first clip: 'c' + CRC-32 of the key"""
    return 'c' + format(zlib.crc32(key.encode('utf-8')), '08x')


def audio(b64):
    """an audio as the ledger and the records name it: the first 10 hex digits of the SHA-1 of its base64"""
    return hashlib.sha1(b64.encode('utf-8')).hexdigest()[:10]


def audio_id(key, b64):
    """the id of a clip that replaced another of its key: 'c' + CRC-32 of key, «#» and the start of its audio's SHA-1"""
    return 'c' + format(zlib.crc32((key + '#' + audio(b64)).encode('utf-8')), '08x')


LEDGER = 'ids.json'


def ledger_of(page):
    """the path of the ledger beside a page (voces/clips.json: voces/ids.json)"""
    return os.path.join(os.path.dirname(os.path.abspath(page)), LEDGER)


def read_ledger(page):
    """{id: audio} of the ids the page has had (the ledger beside it; {} when it has none yet); one that is not JSON
    (or nested deeper than Python reads), or not a map of ids to audios, is refused, nothing written"""
    path = ledger_of(page)
    if not os.path.exists(path):
        return {}
    try:
        with open(path, encoding='utf-8') as fh:
            ledger = json.load(fh)
    except (ValueError, RecursionError) as e:
        sys.exit(f'{path}: not JSON that can be read ({e}); nothing written')
    if not isinstance(ledger, dict) or not all(isinstance(k, str) and isinstance(v, str) for k, v in ledger.items()):
        sys.exit(f'{path}: not a ledger ({{id: audio}}, each a string); nothing written')
    return ledger


def read_page(path):
    """the entries of a page (voces/clips.json; [] when it is not there); one that is not JSON (or nested deeper than
    Python reads), not a list, or with an entry that is not one (its key, id, audio and status, each a string), is
    refused, nothing written"""
    if not os.path.exists(path):
        return []
    try:
        with open(path, encoding='utf-8') as fh:
            clips = json.load(fh)
    except (ValueError, RecursionError) as e:
        sys.exit(f'{path}: not JSON that can be read ({e}); nothing written')
    if not isinstance(clips, list):
        what = {type(None): 'null', dict: 'an object', str: 'a string', bool: 'true or false'}.get(type(clips), 'a number')
        sys.exit(f'{path}: not a list of entries (its JSON is {what}); nothing written')
    for i, c in enumerate(clips):
        if not isinstance(c, dict) or not all(isinstance(c.get(k), str) for k in ('key', 'id', 'b64', 'status')):
            sys.exit(f'{path}: its entry {i} is not an entry of the page (its key, id, audio and status, each a '
                     f'string); nothing written')
    return clips


def keep_ids(ledger, clips):
    """adds each entry's id with its audio to the ledger, never changing one it has; returns the entries whose id it
    names with another audio (an id given to a second audio: the page breaks the rule)"""
    return [c for c in clips if ledger.setdefault(c['id'], audio(c['b64'])) != audio(c['b64'])]


def write_ledger(page, ledger):
    """the ledger beside the page, one id a line, in the order of the ids"""
    with open(ledger_of(page), 'w', encoding='utf-8') as fh:
        json.dump(dict(sorted(ledger.items())), fh, indent=0)
        fh.write('\n')


def broken(ledger, clips, path):
    """what keep_ids would find, said (the ledger left as it is): one line per entry whose id the ledger, or an entry
    before it on the page, gives another audio; '' when there is none"""
    seen = dict(ledger)
    return '\n'.join(f"{path}: {c['id']} ({c['key']}) holds the audio {audio(c['b64'])}, and the ids it has had "
                     f"({LEDGER}) give it {seen[c['id']]}: an id names one audio; nothing written"
                     for c in keep_ids(seen, clips))


def take_in(ledger, clips, path, record=False):
    """the page that is there (clips: [] when there is none), held to the ledger beside it before a tool changes it: ''
    when the ledger is there and names every id of the page with the audio the page gives it; else what is wrong,
    said (nothing written): no ledger at all (lost, or never made: a page changed without it, even an empty one or one
    not built yet, could give a key's id to another audio than a page before it gave that id), unless record
    (--record-page) starts one from the page's ids; an id it names with another audio (broken); or ids it lacks,
    unless record takes those in, as the page gives them (only for a page whose ids no page before it gave other
    audios)"""
    if not os.path.exists(ledger_of(path)) and not record:
        return (f"{path}: there is no {LEDGER} beside it: the ledger keeps every id the page has had, and a page "
                f"changed without it could give an id another audio than a page before it gave that id; "
                f"--record-page starts one from the page's ids; nothing written")
    wrong = broken(ledger, clips, path)
    if wrong:
        return wrong
    lacking = [c['id'] for c in clips if c['id'] not in ledger]
    if lacking and not record:
        return (f"{path}: {len(lacking)} of its {len(clips)} ids are not in {LEDGER} beside it ("
                f"{', '.join(lacking[:3])}{', …' if len(lacking) > 3 else ''}): the ledger keeps every id the page has "
                f"had, and a page it does not hold could give an id another audio; --record-page takes them in as the "
                f"page gives them; nothing written")
    keep_ids(ledger, clips)
    return ''


def free(key, b64, ids, ledger=None):
    """may a clip of key with this audio (b64) have its key's id: no entry of the page (ids) has it, and the ledger
    names it with no other audio"""
    k = key_id(key)
    return k not in ids and (ledger or {}).get(k, audio(b64)) == audio(b64)


def again(key, b64, ids, ledger=None):
    """is this the take that had its key's id, back (in the place of another clip of its key): the ledger names the
    key's id with this very audio, and no entry of the page has it; it has its id again, and so its marks"""
    return free(key, b64, ids, ledger) and key_id(key) in (ledger or {})


def base(key):
    """the key of the clip an entry is an alternate of (its own when it is none)"""
    return key.split('#')[0]


def spare(clips, key):
    """the first free alternate key for a replaced clip of key: key#antes, then key#antes2, …"""
    taken = {c['key'] for c in clips}
    n, out = 1, key + '#' + TAG
    while out in taken:
        n += 1
        out = key + '#' + TAG + str(n)
    return out


def after(clips, key):
    """the index right after the entries of key's base (its alternates included), or the end of the page"""
    return max((i for i, c in enumerate(clips) if base(c['key']) == base(key)), default=len(clips) - 1) + 1


def retire(clips, old):
    """the entry a new clip replaced, as the alternate it becomes: its id kept, a free key#antes…, status 'alt', and
    what it was said after its gloss, in the place of the note it had (merge_review.py's --note, after « · »)"""
    note = WAS.get(old.get('status'), WAS['alt'])
    es = (old.get('es') or '').split(' · ')[0]
    return dict(old, key=spare(clips, old['key']), status='alt', es=(es + ' · ' if es else '') + note)


def place(clips, entry, ledger=None):
    """puts a clip on the page by the rule above (entry: an entry without its id, or whose id is ignored; ledger: the
    ids the page has had, read_ledger); returns what happened: 'same' (the same audio: the entry is updated, its id
    kept), 'added' (a key new to the page), 'replaced' (the old entry is now an alternate, right under the new one),
    'chosen' (an alternate with this audio became the key's entry; with another clip replaced, 'replaced' too)"""
    key, b64 = entry['key'], entry['b64']
    at = next((i for i, c in enumerate(clips) if c['key'] == key), None)
    if at is not None and clips[at]['b64'] == b64:
        old, es = clips[at], entry.get('es') or ''
        kept = {'es': old['es']} if ' · ' not in es and (old.get('es') or '').split(' · ')[0] == es else {}
        clips[at] = {**old, **entry, **kept, 'id': old['id']}
        return 'same'
    # an alternate of the key with this very audio: the new entry is that clip, with its id
    twin = next((i for i, c in enumerate(clips) if c['key'] != key and c.get('status') == 'alt'
                 and base(c['key']) == base(key) and c['b64'] == b64), None)
    ids = {c['id'] for c in clips}
    if twin is not None:
        new_id = clips[twin]['id']
    elif free(key, b64, ids, ledger) if at is None else again(key, b64, ids, ledger):
        new_id = key_id(key)
    else:
        new_id = audio_id(key, b64)
    what = []
    if twin is not None:
        clips.pop(twin)
        if at is not None and twin < at:
            at -= 1
        what.append('chosen')
    new = dict(entry, id=new_id)
    if at is None:
        clips.insert(after(clips, key), new)
        what.append('added')
    else:
        old = clips[at]
        # in the grade the page lists the key in, so that the clip it replaces is right under it in that grade's list
        new['grade'] = old.get('grade', new.get('grade'))
        clips[at] = new
        # the clip the app had, listed already among the key's alternates (a take of a run, to compare): that entry is
        # it
        listed = next((i for i, c in enumerate(clips) if c.get('status') == 'alt' and base(c['key']) == base(key)
                       and c['b64'] == old['b64']), None) if old.get('status') == 'app' else None
        if listed is None:
            clips.insert(at + 1, retire(clips, old))
        else:
            c = clips[listed]
            clips[listed] = dict(c, id=old['id'], es=(c['es'] + ' · ' if c.get('es') else '') + WAS['app'])
        name_old(clips, key)
        what.append('replaced')
    return '+'.join(what)


def reconcile(old, new, ledger=None):
    """a page built again from scratch (new: its entries, each with its key's id) set against the page it replaces
    (old): an entry whose key the old page had with the same audio keeps that entry's id; with another audio, it gets
    its audio's id (or the id of an old alternate with that audio, or its key's id if the ledger names it with this
    audio: the take that had it, back), and the old entry stays, as an alternate right under it, with its id; a key
    the old page lacks has its key's id if it is free (the ledger, the ids the page has had, names it with no other
    audio), else its audio's. Entries of the old page whose key the new page lacks are left out, as before. Returns
    the page"""
    out = []
    by_key = {c['key']: c for c in old}
    ids = {c['id'] for c in old}
    moved = {}
    for e in new:
        prev = by_key.get(e['key'])
        if prev is None:
            own = free(e['key'], e['b64'], ids, ledger)
            out.append(dict(e, id=key_id(e['key']) if own else audio_id(e['key'], e['b64'])))
            continue
        if prev['b64'] == e['b64']:
            out.append({**prev, **e, 'id': prev['id']})
            continue
        twin = next((c for c in old if c.get('status') == 'alt' and base(c['key']) == e['key'] and c['b64'] == e['b64']), None)
        back = again(e['key'], e['b64'], ids, ledger)
        out.append(dict(e, id=twin['id'] if twin else key_id(e['key']) if back else audio_id(e['key'], e['b64'])))
        moved.setdefault(e['key'], []).append(prev)
    # each replaced entry right under the clip that replaced it, named as the page names the clips the app had
    for key, olds in moved.items():
        for prev in olds:
            out.insert(next(i for i, c in enumerate(out) if c['key'] == key) + 1, retire(out, prev))
        name_old(out, key)
    return out
