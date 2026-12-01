process.chdir(require('path').join(__dirname, '..')); // paths below are from the repository root
/* Every voice clip decodes in a browser: each clip of each sound file (project/tp-sound-*.js) and of the listening
   page (voces/clips.json) is decoded with the Web Audio API in Chromium (OfflineAudioContext.decodeAudioData), and its
   length must be the one written next to it. A clip damaged on its way into a file (a merge gone wrong, base64 cut
   short) would otherwise ship unnoticed: the app plays the others, but that word stays silent.
   Needs Playwright's Chromium (as tools/render/); no server. Usage: node tests/test-clips.js */
const fs = require('fs');
const { chromium } = require('playwright');

const files = fs.readdirSync('project').filter((f) => /^tp-sound-.+\.js$/.test(f)).sort();
(async () => {
  const browser = await chromium.launch();
  const problems = [];
  try {
    const p = await browser.newPage();
    await p.goto('about:blank');
    /* the clips of one source, decoded one by one: { clips, bad: [key: reason] } */
    const decode = (clips) => p.evaluate(async (clips) => {
      const bad = [];
      for (const key of Object.keys(clips)) {
        const c = clips[key];
        try {
          const text = atob(c.b), bytes = new Uint8Array(text.length);
          for (let i = 0; i < text.length; i++) bytes[i] = text.charCodeAt(i);
          const out = await new OfflineAudioContext(1, 22050, 22050).decodeAudioData(bytes.buffer);
          const ms = Math.round(out.duration * 1000);
          if (!(out.duration > 0)) bad.push(key + ': no sound in it');
          else if (typeof c.ms === 'number' && Math.abs(ms - c.ms) > 150) bad.push(key + ': ' + ms + ' ms long, written as ' + c.ms);
        } catch (e) {
          bad.push(key + ': ' + (e && e.message || e));
        }
      }
      return { clips: Object.keys(clips).length, bad };
    }, clips);
    for (const f of files) {
      /* the file run as the page runs it: it registers its clips in window.__tpClips */
      const clips = await p.evaluate((src) => { window.__tpClips = {}; new Function(src)(); return window.__tpClips; }, fs.readFileSync('project/' + f, 'utf8'));
      const r = await decode(clips);
      console.log(f + ': ' + r.clips + ' clips' + (r.bad.length ? ', ' + r.bad.length + ' that do not decode' : ', all decode'));
      if (!r.clips) problems.push(f + ' has no clips');
      r.bad.forEach((b) => problems.push(f + ' ' + b));
    }
    /* the listening page's clips (each with its id), the ones a Guarani speaker approves */
    const listed = JSON.parse(fs.readFileSync('voces/clips.json', 'utf8'));
    const byId = {};
    listed.forEach((c) => { byId[c.id + ' ' + c.key] = { b: c.b64, ms: c.ms }; });
    const r = await decode(byId);
    console.log('voces/clips.json: ' + r.clips + ' clips' + (r.bad.length ? ', ' + r.bad.length + ' that do not decode' : ', all decode'));
    r.bad.forEach((b) => problems.push('voces/clips.json ' + b));
  } finally {
    await browser.close();
  }
  console.log(problems.length ? 'PROBLEMS:\n  ' + problems.join('\n  ') : 'no problems');
  process.exitCode = problems.length ? 1 : 0;
})().catch((e) => { console.error(e); process.exitCode = 2; });
