/* What test-lessons.js and test-sky.js share: a snapshot, a file with all that a part of the app shows and says, each
   text under the name of what it is of, so that nothing takes another's words or picture unseen.
   - told(x): a text as lines short enough to read, each cut where a word ends; points and lines as 30,22 20,40 …; any
     other value as JSON.
   - keep(file, now, problems): what is shown and said now (the lines of each name) must be what the file has; what is
     not goes to problems, with the command that takes the snapshot again. With --write it is taken, and what is new,
     changed or gone is told: read those, then commit it with the change. */
const fs = require('fs'), path = require('path');

exports.told = (x) => {
  const points = Array.isArray(x) && x.every(Array.isArray);
  const all = typeof x === 'string' ? x : points ? x.map((p) => p.join(',')).join(' ') : String(JSON.stringify(x));
  return (all.match(/.{1,100}(?: |$)|.{1,100}/gs) || ['']).map((l) => l.trim());
};

exports.keep = (file, now, problems) => {
  const was = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {};
  const text = (o, k) => o[k].join(' ');
  const fresh = Object.keys(now).filter((k) => !was[k]), gone = Object.keys(was).filter((k) => !now[k]);
  const changed = Object.keys(now).filter((k) => was[k] && text(was, k) !== text(now, k));
  if (process.argv.includes('--write')) {
    fs.writeFileSync(file, JSON.stringify(now, null, 1) + '\n');
    console.log('wrote ' + file + ': ' + fresh.length + ' new, ' + changed.length + ' changed, ' +
      gone.length + ' gone');
    fresh.concat(changed, gone).slice(0, 40).forEach((k) => console.log('  ' + k));
    return;
  }
  const LAST = ' (if it is meant: node tests/' + path.basename(process.argv[1]) + ' --write)';
  changed.forEach((k) => {
    const a = text(was, k), b = text(now, k);
    let i = 0;
    while (a[i] === b[i]) i++;
    const part = (t) => (i > 30 ? '…' : '') + t.slice(Math.max(0, i - 30), i + 40);
    problems.push(k + ': «' + part(b) + '», and in ' + file + ' «' + part(a) + '»' + LAST);
  });
  fresh.forEach((k) => problems.push(k + ': not in ' + file + LAST));
  gone.forEach((k) => problems.push(k + ': in ' + file + ', and in the app no more' + LAST));
};
