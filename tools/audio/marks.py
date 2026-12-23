# Applies a listener's marks to the app. On the listening page (voces/voces.html) a person marks each clip «Suena bien»
# (verdict ok) or «Suena mal» (bad), and the page says that the marks decide which clips enter the app. The site's
# page keeps them in the listener's browser, the owner's copy on claude.ai in its database's «marks» collection, one
# document per clip, under the clip's id (review.py: an id names one audio); exported as a list of that collection, one JSON file per mark, either the document as the database lists it
# ({id, data: {verdict, note, grade, key, text, at}, version, updatedAt}) or its data alone, in a file named by its id;
# or as one JSON file holding the array of those documents (each {id, data: {verdict, note, grade, key, text, at}}),
# as the listening page's export gives it.
# This reads such a folder or file and the page's entries (voces/clips.json), and applies the page's rule:
#   - a held clip marked «Suena bien» enters the app: its clip is added to the sound file of every grade whose lessons
#     ask for its key (the inventory, tools/audio/inventory.js), as merge_clips.py adds a clip, and voiced.js writes
#     the index of the clips again, so the boards give its word a speaker; its entry's status becomes «app», its id
#     stays (it is the same audio), and approved says when the listener marked it, so that recheck.py, which may still
#     fail it, does not make it again;
#   - a clip of the app marked «Suena mal» is held: it is taken out of every sound file, as swap_clips.py --hold takes
#     a clip out, so the boards show its word written, without a speaker; its entry's status becomes «held», and its why
#     says that a listener marked it «Suena mal» (marked_bad);
#   - an alternate marked «Suena bien» is reported, not installed: which take replaces the app's is a re-take's choice
#     (swap_clips.py, merge_review.py); so is a mark made on a clip of the app that a re-take has since replaced: its
#     entry, the same take under the same id, is an alternate now, its key renamed (w:ka'i, key#antes…; w:sa'yju,
#     w:sa'yju#3), and the mark, which says the key it had, is that alternate's;
#   - a clip of the app marked «Suena bien» stays in it, approved (as a clip that enters it): recheck.py will not make
#     it again;
#   - a mark whose entry is not on the page, or whose entry has another key than the mark says, is reported;
#   - the others change nothing: a held clip marked «Suena mal» stays held, a mark cleared (no verdict) counts as none.
# A mark once applied is taken back by the other one, applied in its turn: a clip marked «Suena mal» and then «Suena
# bien» is again in the files it was in, the same audio, and its entry over its other takes, without that why (and
# approved).
# A note is shown with its mark. It runs dry: it says what it would do. With --apply it writes the sound files, the
# index and the page; with --check it fails (exit code 1) when a mark is still to be applied.
# Usage: python3 tools/audio/marks.py MARKS_DIR|MARKS.json [--page voces/clips.json] [--inventory inventory.json]
#        [--apply|--check]
import argparse, glob, io, json, os, re, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from review import base, read_page  # noqa: E402  (the key an alternate is of; the page, held to be one)

PROJECT = os.path.join(HERE, '..', '..', 'project')
LINE = re.compile(r'^  c\[(".*?")\] = \{ b: "(.*)", ms: \d+, kind: "synthetic" \};$', re.M)
BAD = 'marked_bad'   # the why of a clip a listener marked «Suena mal» (the page says it)


def read_marks(where):
    """{id: {verdict, note, key, …}} from a folder of exported marks (either form above; a file may also hold a list),
    or from one file holding them"""
    out = {}
    for path in [where] if os.path.isfile(where) else sorted(glob.glob(os.path.join(where, '*.json'))):
        with open(path, encoding='utf-8') as fh:
            doc = json.load(fh)
        for d in doc if isinstance(doc, list) else [doc]:
            if isinstance(d.get('data'), dict):
                mid, data = d.get('id') or os.path.splitext(os.path.basename(path))[0], d['data']
            else:
                mid, data = os.path.splitext(os.path.basename(path))[0], d
            out[mid] = dict(data, file=os.path.basename(path))
    return out


def sound_files(project=PROJECT):
    """{grade: {key: b64}} of the project's sound files"""
    out = {}
    for f in sorted(glob.glob(os.path.join(project, 'tp-sound-*.js'))):
        g = os.path.basename(f)[len('tp-sound-'):-len('.js')]
        with io.open(f, encoding='utf-8') as fh:
            out[g] = {json.loads(m.group(1)): m.group(2) for m in LINE.finditer(fh.read())}
    return out


def plan(marks, page, asked, sounds):
    """what the marks do: {'enter': [(entry, mark, grades)], 'hold': [(entry, mark, grades)], 'approve': [(entry,
    mark)], 'alt_ok': [...], 'not_found': [(id, mark, why)], 'same': [(entry, mark)]}"""
    by_id = {c['id']: c for c in page}
    out = {'enter': [], 'hold': [], 'approve': [], 'alt_ok': [], 'not_found': [], 'same': []}
    for mid, m in sorted(marks.items(), key=lambda x: (x[1].get('at') or '', x[0])):
        c = by_id.get(mid)
        verdict = m.get('verdict') or ''
        if c is None:
            out['not_found'].append((mid, m, 'no entry of the listening page has this id'))
            continue
        if m.get('key') and m['key'] != c['key'] and not (c['status'] == 'alt' and base(c['key']) == m['key']):
            out['not_found'].append((mid, m, f"the entry with this id is {c['key']}, the mark says {m['key']}"))
            continue
        if verdict == 'ok' and c['status'] == 'held':
            grades = sorted({x['grade'] for x in asked if x['key'] == c['key'] and x['grade'] in sounds})
            out['enter'].append((c, m, grades))
        elif verdict == 'bad' and c['status'] == 'app':
            out['hold'].append((c, m, sorted(g for g, keys in sounds.items() if c['key'] in keys)))
        elif verdict == 'ok' and c['status'] == 'alt':
            out['alt_ok'].append((c, m))
        elif verdict == 'ok' and c['status'] == 'app' and not c.get('approved'):
            out['approve'].append((c, m))
        else:
            out['same'].append((c, m))
    return out


def renamed(c, m):
    """what the report adds for a mark made on a take whose key has since been renamed (the same take: its id)"""
    return f" (marked as {m['key']}, the key it had then)" if m.get('key') and m['key'] != c['key'] else ''


def run(cmd):
    r = subprocess.run(cmd, capture_output=True, text=True)
    sys.stdout.write(''.join('  ' + x + '\n' for x in r.stdout.splitlines()))
    if r.returncode:
        sys.exit(f"{' '.join(cmd[1:2])} failed: {r.stderr.strip()}")


def main():
    ap = argparse.ArgumentParser(description="Apply the listening page's marks: «Suena bien» enters the app, «Suena mal» "
                                 "is held.")
    ap.add_argument('marks', help="a folder of exported marks, one JSON file per mark, or one JSON file holding them all "
                    "(the listening page's export)")
    ap.add_argument('--page', default=os.path.join(HERE, '..', '..', 'voces', 'clips.json'))
    ap.add_argument('--inventory', help="the inventory (inventory.js's output; by default inventory.js is run)")
    ap.add_argument('--apply', action='store_true', help='write the sound files, the index and the page')
    ap.add_argument('--check', action='store_true', help='fail when a mark is still to be applied (writes nothing)')
    a = ap.parse_args()
    if a.apply and a.check:
        ap.error('--check writes nothing: use it without --apply')
    marks = read_marks(a.marks)
    # the page is there and is one (review.read_page: else refused, nothing written), since --apply writes it again
    if not os.path.exists(a.page):
        sys.exit(f'{a.page}: not there; nothing written')
    page = read_page(a.page)
    if a.inventory:
        with open(a.inventory, encoding='utf-8') as fh:
            asked = json.load(fh)
    else:
        asked = json.loads(subprocess.run(['node', os.path.join(HERE, 'inventory.js')], capture_output=True, check=True,
                                          text=True).stdout)
    sounds = sound_files()
    p = plan(marks, page, asked, sounds)
    print(f'{len(marks)} marks ({sum(1 for m in marks.values() if m.get("verdict") == "ok")} «Suena bien», '
          f'{sum(1 for m in marks.values() if m.get("verdict") == "bad")} «Suena mal»), {len(page)} entries on the page')
    note = lambda m: f' (note: «{m["note"]}»)' if m.get('note') else ''
    for c, m, grades in p['enter']:
        files = [f'tp-sound-{g}.js' for g in grades]
        print(f"enters the app: {c['key']} ({c['id']}, held, «Suena bien»){note(m)}: into {', '.join(files) or 'no sound file: no lesson asks for it'}")
    for c, m, grades in p['hold']:
        print(f"held: {c['key']} ({c['id']}, in the app, «Suena mal»){note(m)}: out of {', '.join(f'tp-sound-{g}.js' for g in grades)}")
    for c, m in p['approve']:
        print(f"approved: {c['key']} ({c['id']}, in the app, «Suena bien»){note(m)}: stays in the app, not made again")
    for c, m in p['alt_ok']:
        print(f"an alternate marked «Suena bien», not installed (a re-take chooses the app's take): {c['key']} ({c['id']}){note(m)}"
              f"{renamed(c, m)}")
    for mid, m, why in p['not_found']:
        print(f"not found: {mid} ({m.get('key', '?')}, {m.get('verdict') or 'no verdict'}): {why}")
    same = {}
    for c, m in p['same']:
        same.setdefault((c['status'], m.get('verdict') or ''), []).append(c['key'] + renamed(c, m))
    for (status, verdict), keys in sorted(same.items()):
        print(f"no change ({status}, {'«Suena bien»' if verdict == 'ok' else '«Suena mal»' if verdict == 'bad' else 'no verdict'}): "
              f"{len(keys)}: {', '.join(keys)}")
    unplaced = [c['key'] for c, m, grades in p['enter'] if not grades]
    clash = [(c['key'], g) for c, m, grades in p['enter'] for g in grades if c['key'] in sounds[g] and sounds[g][c['key']] != c['b64']]
    if clash:
        sys.exit('a sound file already has another clip of the key: ' + ', '.join(f'{k} in tp-sound-{g}.js' for k, g in clash))
    pending = [c for c, m, grades in p['enter'] if grades] + [c for c, m, grades in p['hold']] + [c for c, m in p['approve']]
    if a.check:
        print(f'{len(pending)} marks still to apply' + (': ' + ', '.join(c['key'] for c in pending) if pending else ''))
        sys.exit(1 if pending else 0)
    if not a.apply:
        print('dry run: nothing written (--apply writes)')
        return
    # the clips entering the app, as merge_clips.py adds them (each grade's file, then voiced.js)
    adding = {}
    for c, m, grades in p['enter']:
        for g in grades:
            if c['key'] not in sounds[g]:
                adding.setdefault(g, []).append(c)
    with tempfile.TemporaryDirectory() as d:
        for g, cs in sorted(adding.items()):
            lines = ['(function () {', '  var c = window.__tpClips = window.__tpClips || {};']
            lines += [f'  c[{json.dumps(c["key"], ensure_ascii=False)}] = {{ b: "{c["b64"]}", ms: {c["ms"]}, kind: "synthetic" }};' for c in cs]
            with io.open(os.path.join(d, f'tp-sound-{g}.js'), 'w', encoding='utf-8') as fh:
                fh.write('\n'.join(lines + ['})();']) + '\n')
            run([sys.executable, os.path.join(HERE, 'merge_clips.py'), d, PROJECT, g])
        held = sorted({c['key'] for c, m, grades in p['hold'] if grades})
        if held:
            with open(os.path.join(d, 'hold.json'), 'w', encoding='utf-8') as fh:
                json.dump(held, fh, ensure_ascii=False)
            run([sys.executable, os.path.join(HERE, 'swap_clips.py'), PROJECT, '--hold', os.path.join(d, 'hold.json')])
    entering = {c['id']: m for c, m, grades in p['enter'] if grades}
    approving = {c['id']: m for c, m in p['approve']}
    holding = {c['id'] for c, m, grades in p['hold']}
    for c in page:
        if c['id'] in entering or c['id'] in approving:
            c['status'] = 'app'
            c['approved'] = (entering.get(c['id']) or approving.get(c['id'])).get('at') or True
            if BAD in c.get('why', []):   # an earlier «Suena mal», taken back
                c['why'] = [w for w in c['why'] if w != BAD]
        elif c['id'] in holding:
            c['status'] = 'held'
            c['why'] = [w for w in c.get('why', []) if w != BAD] + [BAD]
            c.pop('approved', None)
    page.sort(key=lambda c: c['status'] != 'held')   # stable: the held clips first, as the page lists them
    # a clip that enters stands over its other takes (key#…), if the page has any: their notes say so
    for c in [c for c in page if c['id'] in entering]:
        rest = [x for x in page if x is not c]
        at = next((i for i, x in enumerate(rest) if x['key'].startswith(c['key'] + '#')), None)
        if at is not None:
            page = rest[:at] + [c] + rest[at:]
    with open(a.page, 'w', encoding='utf-8') as fh:
        json.dump(page, fh, ensure_ascii=False)
    after = sound_files()
    for c, m, grades in p['enter']:
        for g in grades:
            assert after[g].get(c['key']) == c['b64'], (c['key'], g)
    for c, m, grades in p['hold']:
        assert not any(c['key'] in keys for keys in after.values()), c['key']
    print(f"written: {len(entering)} into the app, {len(approving)} approved in it, {len(holding)} held; the page has {sum(1 for c in page if c['status'] == 'app')} "
          f"in the app, {sum(1 for c in page if c['status'] == 'held')} held, {sum(1 for c in page if c['status'] == 'alt')} alternates"
          + (f"; not installed (no lesson asks for it): {', '.join(unplaced)}" if unplaced else ''))


if __name__ == '__main__':
    main()
