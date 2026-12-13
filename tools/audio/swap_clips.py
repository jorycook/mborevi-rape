# Replaces and takes out clips in the project's sound files: the two steps merge_clips.py (which only adds) does not do.
# Each clip of OUT_DIR/tp-sound-*.js (a make_sound.py run, or takes chosen from one) whose key a sound file of the
# project already has replaces the clip there, in every file that has that key (a word shared by two grades is in both
# files). Each key of HOLD.json (a JSON list) is taken out of every file: a clip that no longer passes the check, whose
# word the screens then show written until a better clip comes. The clip count in each file's header is fixed, and
# voiced.js rewrites the index of the clips the screens can count on. A clip whose key no file has yet is left to
# merge_clips.py, and listed.
# Usage: python3 swap_clips.py PROJECT_DIR [--clips OUT_DIR] [--hold HOLD.json]
import argparse, glob, io, json, os, re, subprocess, sys

LINE = re.compile(r'^  c\[(".*?")\] = \{ b: ".*", ms: \d+, kind: "synthetic" \};$', re.M)

ap = argparse.ArgumentParser(description='Replace clips in every sound file that has them, and take held clips out.')
ap.add_argument('project')
ap.add_argument('--clips', help='a folder of tp-sound-*.js files whose clips replace those of the same key')
ap.add_argument('--hold', help='a JSON list of keys to take out of every sound file')
a = ap.parse_args()

new = {}
for f in sorted(glob.glob(os.path.join(a.clips, 'tp-sound-*.js'))) if a.clips else []:
    with io.open(f, encoding='utf-8') as fh:
        text = fh.read()
    for m in LINE.finditer(text):
        key = json.loads(m.group(1))
        if new.get(key, m.group(0)) != m.group(0):
            sys.exit(f'{key}: two different clips in {a.clips}')
        new[key] = m.group(0)
hold = set()
if a.hold:
    with open(a.hold, encoding='utf-8') as fh:
        hold = set(json.load(fh))
both = sorted(hold & set(new))
if both:
    sys.exit('both replaced and held: ' + ', '.join(both))

found = set()
for path in sorted(glob.glob(os.path.join(a.project, 'tp-sound-*.js'))):
    with io.open(path, encoding='utf-8') as fh:
        src = fh.read()
    replaced, removed, out, at = [], [], [], 0
    for m in LINE.finditer(src):
        key = json.loads(m.group(1))
        found.add(key)
        out.append(src[at:m.start()])
        at = m.end()
        if key in hold:
            removed.append(key)
            at += 1   # the line goes with its newline
        elif key in new and new[key] != m.group(0):
            replaced.append(key)
            out.append(new[key])
        else:
            out.append(m.group(0))
    out.append(src[at:])
    merged = ''.join(out)
    if not replaced and not removed:
        continue
    name = os.path.basename(path)
    grade = name[len('tp-sound-'):-len('.js')]
    total = len(LINE.findall(merged))
    merged, k = re.subn(r'the sound of one grade \(' + re.escape(grade) + r'\), \d+ clips',
                        f'the sound of one grade ({grade}), {total} clips', merged, count=1)
    if k != 1:
        sys.exit(f'{name}: header count not found')
    with io.open(path, 'w', encoding='utf-8') as fh:
        fh.write(merged)
    print(f'{name}: {len(replaced)} replaced, {len(removed)} taken out, {total} now')
    if replaced:
        print('  replaced:', ', '.join(replaced))
    if removed:
        print('  taken out:', ', '.join(removed))
print('in no sound file yet (add them with merge_clips.py):', ', '.join(k for k in sorted(new) if k not in found) or 'none')
print('held keys in no sound file:', ', '.join(k for k in sorted(hold) if k not in found) or 'none')
# the index of the clips the screens can count on (window.__tpVoiced)
subprocess.run(['node', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'voiced.js')], check=True)
