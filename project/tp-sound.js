/* Mborevi Rape sound: the player of the Yaoki suite and of Epu'ã (gn-sound.js), unchanged but for its names, for the
 * iPhone's silent switch (media(), below) and for the beat of the songs and tongue twisters (tune(), below: ticks on the
 * audio clock, never the voice), plus the loader of each grade's clips. A grade's clips are one file (tp-sound-g1.js, made by the sound tool from the
 * lessons), fetched next to this file the first time the grade is in use (tpCourse.view asks for it); each file
 * registers its clips in window.__tpClips as MP3 in base64, with their length and what made them. Every screen works
 * without them: when a clip or the browser's audio is missing, play() returns false and the screen shows its written
 * stand-in (Mborevi'i's bubble, a highlighted line). The voices of the files are listed in window.__tpSoundVoices. */
window.__tpSoundFiles = window.__tpSoundFiles || ["tp-sound-g1.js", "tp-sound-g2.js", "tp-sound-g3.js", "tp-sound-pre.js", "tp-sound-ui.js"];
window.__tpSoundVoices = window.__tpSoundVoices || {"grn": {"name": "MMS-TTS guaraní (Meta AI)", "kind": "synthetic", "licence": "CC BY-NC 4.0 (Meta MMS-TTS: non-commercial use only; Pratap et al. 2023)", "model": "facebook/mms-tts-grn", "checked": "each clip transcribed back with MMS speech recognition (facebook/mms-1b-all, Guarani adapter)"}};
window.__tpVoiced = window.__tpVoiced || {"s:guest:1":1,"s:guest:2":1,"s:guest:3":1,"s:guest:4":1,"s:guest:5":1,"s:guest:6":1,"s:guest:7":1,"s:guest:8":1,"s:itakua:1":1,"s:itakua:2":1,"s:itakua:3":1,"s:itakua:4":1,"s:itakua:5":1,"s:itakua:6":1,"s:itakua:7":1,"s:karrera:1":1,"s:karrera:2":1,"s:karrera:3":1,"s:karrera:4":1,"s:karrera:5":1,"s:karrera:6":1,"s:karrera:7":1,"s:moon:1":1,"s:moon:2":1,"s:moon:3":1,"s:moon:4":1,"s:moon:5":1,"s:moon:6":1,"s:moon:7":1,"s:moon:8":1,"s:rape:1":1,"s:rape:2":1,"s:rape:4":1,"s:rape:5":1,"s:rape:6":1,"s:rape:7":1,"u:eha'ã jey":1,"u:héẽ":1,"u:iporãite":1,"u:maitei! che réra mborevi'i":1,"u:mba'épa jajapo raẽ":1,"u:mba'épa ojehu raẽ":1,"u:mbyja guasu omimbi":1,"u:mávapa oñembosaráita":1,"u:nahániri":1,"u:ndeháma":1,"u:nemandu'ápa":1,"u:rehupyty peteĩ mbyja":1,"u:vy'apavẽ":1,"w:aguereko poteĩ ary":1,"w:aguereko … ary":1,"w:aguyje":1,"w:aguyje! ndaikatúi":1,"w:aguyje, mbo'ehára":1,"w:aguyje. eguapy":1,"w:aguyjevete":1,"w:aguyjevete, che irũ":1,"w:aguyjevete, mborevi'i":1,"w:ag̃uahẽma! aju karrétape":1,"w:aha mbo'ehaópe":1,"w:ahecha heta mbyja":1,"w:aikotevẽ haiha ha kuatia":1,"w:aikotevẽ mbogueha":1,"w:aime mbo'esyry peteĩhápe":1,"w:aipota pe vakapipopo":1,"w:aipytyvõ che sýpe":1,"w:ajahu":1,"w:ajapo che rembiaporã":1,"w:ajapova'erã che rembiaporã":1,"w:ajovahéi":1,"w:akaru pyhare":1,"w:akaruse":1,"w:ake":1,"w:akã":1,"w:akã, tesa, tĩ, juru":1,"w:ama":1,"w:amóva ndaje ñandu guasu":1,"w:andai":1,"w:angu'a":1,"w:anguja":1,"w:anguja ho'u avati. mba'érepa":1,"w:anguja ojupi angu'a ári":1,"w:anguja okañy. mba'érepa":1,"w:anguja oke. mba'érepa":1,"w:apu'ã":1,"w:apyka":1,"w:apáy":1,"w:arai":1,"w:araka'épa":1,"w:araka'épa oho ka'i":1,"w:araka'épa ojotopa hikuái":1,"w:arambosa":1,"w:arambosa ha aha mbo'ehaópe":1,"w:aranduka":1,"w:aranduka oĩ apyka ári":1,"w:arro":1,"w:aru ndéve arro ha peteĩ karameg̃ua":1,"w:avati":1,"w:avave ndoipe'ái okẽ. mba'éichapa oñeñandu tujami":1,"w:añembosarái":1,"w:che akã":1,"w:che avei chekane'õma":1,"w:che jarýi":1,"w:che juru":1,"w:che nambi":1,"w:che paraguaigua":1,"w:che po":1,"w:che py":1,"w:che ramói":1,"w:che raẽ ag̃uahẽ":1,"w:che resa":1,"w:che ru":1,"w:che réra mborevi'i":1,"w:che réra…":1,"w:che sy":1,"w:che tĩ":1,"w:chekane'õma":1,"w:cheko'ẽ porã avei. mba'épa rejapo pyhareve":1,"w:cheko'ẽ porã, ha nde":1,"w:chepytyvõ":1,"w:chevare'a":1,"w:chevare'a. ha'use chipa":1,"w:chipa":1,"w:cháke mbói! ani repoko hese":1,"w:chéve g̃uarãpa":1,"w:eguapy":1,"w:eichu":1,"w:eikytĩ kuatia":1,"w:eikytĩ kuatia jetapápe":1,"w:eipe'a okẽ":1,"w:eipe'amína ovetã":1,"w:eiporu che haiha":1,"w:eitypei óga":1,"w:eitypei óga typychápe":1,"w:ejapyhy":1,"w:ejapyhy che mbogueha":1,"w:ejapyhy ko mbujape":1,"w:ejapyhy. ñañembosarái":1,"w:ejepohéi":1,"w:ejepohéi havõme":1,"w:eju ko'ápe":1,"w:embogue ta'ãngambyry":1,"w:embogue tesape":1,"w:embojehe'a nde pópe":1,"w:emboty okẽ":1,"w:eme'ẽmína chéve kuatia":1,"w:eme'ẽmína chéve mbujape":1,"w:eme'ẽmína chéve peteĩnte pehẽngue":1,"w:emoĩ aramirõ, ñandy ha kesu":1,"w:emoĩ ne aranduka apyka ári":1,"w:emyendy ta'ãngambyry":1,"w:emyendy tesape":1,"w:epu'ã ha egueru nde kuatia":1,"w:guasu":1,"w:guasu piko":1,"w:guyra":1,"w:guyra'i":1,"w:guyra'i piko":1,"w:guyráicha oveve":1,"w:ha ko'ág̃a, moõpa reime":1,"w:ha mba'épa oipota":1,"w:ha mba'érepa ndoy'úi":1,"w:ha mbokaja guýpe":1,"w:ha osẽ hova pytã":1,"w:ha pyhare oke":1,"w:ha tujami, mba'épa ome'ẽta":1,"w:ha upéi":1,"w:ha upépe opa ko mombe'u":1,"w:ha'use chipa ha kamby":1,"w:haiha":1,"w:hay'use":1,"w:henyhẽ mbyjágui! eipe'a ko'ág̃a":1,"w:hesa":1,"w:hetyma":1,"w:hetyma mbyky":1,"w:hetyma puku":1,"w:ho'u che mbujape":1,"w:hovy":1,"w:hoy'use! hoy'upase opaite y":1,"w:huguái":1,"w:huguái ha ndaha'éi mymba":1,"w:héẽ":1,"w:héẽ, eike. eguapy":1,"w:héẽ, ejapyhy":1,"w:héẽ, ikatu":1,"w:héẽ, mbo'ehára":1,"w:héẽ, roipytyvõta":1,"w:ijajúra":1,"w:ikane'õ":1,"w:ikane'õgui":1,"w:ikatúpa aguapy":1,"w:ikatúpa ahecha":1,"w:ikatúpa aike":1,"w:ikatúpa aiporu nde haiha":1,"w:ikatúpa akaru":1,"w:ikatúpa asẽ sapy'aite":1,"w:ikatúpa añembosarái":1,"w:ikatúpa hay'u":1,"w:inambi rehe oguatáva":1,"w:ipepo":1,"w:ipepo ha ndovevéi":1,"w:ipepo ha oveve":1,"w:ipochy":1,"w:iporã":1,"w:iporã avei":1,"w:iporã avei, aguyje":1,"w:iporã, ha nde":1,"w:iporãnte":1,"w:ipy":1,"w:ipy irundy":1,"w:ipy mokõi":1,"w:irundy":1,"w:irundy mbyja ojoko iñakã":1,"w:irũ":1,"w:ita":1,"w:itakua":1,"w:itáicha okirirĩ":1,"w:ivare'a":1,"w:iñakã":1,"w:jagua":1,"w:jagua oĩ amo":1,"w:jagua oĩ ko'ápe":1,"w:jagua oĩ tupa ykére":1,"w:jaguarete":1,"w:jaguarete oĩ itakuápe":1,"w:jaha jake. emboguemína ta'ãngambyry":1,"w:jaha mbo'ehaópe":1,"w:jaha mombyry ko'águi":1,"w:jahecháta":1,"w:jajopy ipy'ápe":1,"w:jajopy ipy'ápe ha okapu":1,"w:jajotopáta":1,"w:jakaru oñondive":1,"w:japepo":1,"w:jasy":1,"w:jasy imemby heta":1,"w:jasy ovy'a":1,"w:jetapa":1,"w:juru":1,"w:ka'a":1,"w:ka'aguy":1,"w:ka'aguýpe":1,"w:ka'aru":1,"w:ka'aru aha mbo'ehaópe":1,"w:ka'aru aipytyvõ che sýpe":1,"w:ka'aru ajapo che rembiaporã":1,"w:ka'aru añembosarái":1,"w:ka'aru añembosarái che irũ ndive":1,"w:ka'i":1,"w:ka'i ho'u pakova. mba'érepa":1,"w:ka'i ndoikéi itakuápe. mba'érepa":1,"w:ka'i oguapy. mba'érepa":1,"w:ka'i ohecha pypore":1,"w:ka'i oho ka'aguýpe":1,"w:ka'i oho ka'aru":1,"w:ka'i oho ysyrýpe":1,"w:ka'i oho ñúme":1,"w:ka'ícha opopo":1,"w:kamby":1,"w:kangue":1,"w:karameg̃ua":1,"w:karréra vosa":1,"w:karréta":1,"w:karumbe":1,"w:karumbe oho ka'aguýpe":1,"w:karumbe oho ysyrýpe":1,"w:karumbe oho ñúme":1,"w:karumbe piko":1,"w:karumbe raẽ og̃uahẽ":1,"w:karumbe, moõpa reime":1,"w:kavaju":1,"w:ko'ág̃a":1,"w:ko'ág̃a nde emombe'u":1,"w:ko'ápe aime":1,"w:ko'ápe, ne renondépe":1,"w:ko'ẽvo opu'ã":1,"w:kuarahy":1,"w:kuatia":1,"w:kumanda":1,"w:kururu":1,"w:kururúicha ovu":1,"w:kóva ha'e che ru":1,"w:kóva ha'e che sy":1,"w:lembu":1,"w:maitei":1,"w:maitei! mba'éichapa":1,"w:maitei, mbyja sa'yju":1,"w:mandi'o":1,"w:manduvi":1,"w:maravichu":1,"w:maravichu, maravichu, mba'émotepa":1,"w:mba'e mbo'esyrýpepa reime":1,"w:mba'e ñe'ẽpa osẽta":1,"w:mba'éichapa":1,"w:mba'éichapa nde réra":1,"w:mba'éichapa ndeka'aru":1,"w:mba'éichapa ndepyhare":1,"w:mba'éichapa neko'ẽ":1,"w:mba'éichapa oke":1,"w:mba'éichapa oñeñandu":1,"w:mba'éichapa oñeñandu jasy":1,"w:mba'épa":1,"w:mba'épa heñói pyhareve":1,"w:mba'épa ho'u":1,"w:mba'épa ohecha ka'i":1,"w:mba'épa ojapo":1,"w:mba'épa ojapo karumbe":1,"w:mba'épa ojuhu":1,"w:mba'épa oĩ ipype":1,"w:mba'épa oĩ kokuépe":1,"w:mba'épa reikotevẽ":1,"w:mba'épa reipota":1,"w:mba'érepa":1,"w:mba'érepa tujami oheka peteĩ óga":1,"w:mba'érepa umi mbyja he'i «memby jasy":1,"w:mbarakaja":1,"w:mbarakaja ha mborevi ho'u mbeju":1,"w:mbarakaja oĩ apyka guýpe":1,"w:mbeju":1,"w:mbo'ehao":1,"w:mbo'ehára":1,"w:mbo'ehára, akaruse":1,"w:mbo'ehára, chepytyvõmína":1,"w:mbogueha":1,"w:mbohapy":1,"w:mbokaja":1,"w:mborevi":1,"w:mborevi ha mbarakaja ho'u mbeju":1,"w:mborevi rape":1,"w:mborevi'i":1,"w:mborevi'i oho ka'aguýpe":1,"w:mborevi'i oho ysyrýpe":1,"w:mborevi'i oho ñúme":1,"w:mboy arýpa reguereko":1,"w:mbujape":1,"w:mbyja":1,"w:mbyja sa'yju":1,"w:mbyja, mbyja, emimbi":1,"w:mbyjáicha omimbi":1,"w:mbói":1,"w:mbói piko":1,"w:memby":1,"w:mitã":1,"w:mitãicha oke":1,"w:mokõi":1,"w:morotĩ":1,"w:moõpa":1,"w:moõpa oho":1,"w:moõpa oike umi pypore":1,"w:moõpa ojotopa hikuái":1,"w:moõpa oĩ che haiha":1,"w:moõpa oĩ hetyma":1,"w:moõpa oĩ huguái":1,"w:moõpa oĩ ijajúra":1,"w:moõpa oĩ ipepo":1,"w:moõpa oĩ ipy":1,"w:moõpa oĩ iñakã":1,"w:máva raẽpa og̃uahẽ":1,"w:máva raẽpa og̃uahẽta":1,"w:mávapa":1,"w:mávapa imemby heta":1,"w:mávapa oĩ itakuápe":1,"w:mávapepa omomaitei":1,"w:nahániri, anguja! amóva jasy":1,"w:nambi":1,"w:narã":1,"w:narã oĩ ajaka ryepýpe":1,"w:ndaha'éi":1,"w:ndahuguáiri":1,"w:ndaikatúi aha":1,"w:ndaikatúi aha mbo'ehaópe":1,"w:ndaikuaái":1,"w:ndaipepói":1,"w:ndaipepói ha ndovevéi":1,"w:ndaipepói ha oveve":1,"w:ndaipotái":1,"w:ndaipýi":1,"w:ndovevéi":1,"w:néi, aguyje":1,"w:néi, ejapyhy ko kesu pehẽngue":1,"w:néi, jaha":1,"w:néi. tandepyhare porãite":1,"w:og̃uahẽ":1,"w:ohayhu":1,"w:ohayhúgui isýpe":1,"w:ohenói iñirũnguérape":1,"w:ohóta hógape":1,"w:oike itakuápe":1,"w:oike kotýpe":1,"w:oikéta":1,"w:oikétapa ka'i":1,"w:ojotopa hikuái pyhareve":1,"w:ojotopa hikuái ñúme":1,"w:ojuhu":1,"w:okaru":1,"w:oke":1,"w:okyhyje":1,"w:okyhyjégui":1,"w:okẽ":1,"w:okẽ renondépe heñói ka'a":1,"w:omburea, ha ndaha'éi tóro":1,"w:omimbi":1,"w:opoko che nambi":1,"w:ovetã":1,"w:oveve":1,"w:oveve, ha ndaha'éi guyra":1,"w:ovy'a":1,"w:ovy'aiterei ha ogueraha hógape":1,"w:oyvyjo'o, ha ndaha'éi tatu":1,"w:oñani":1,"w:oñembyasy":1,"w:oĩ kumanda, andai ha mandi'o":1,"w:oĩ peteĩ panambi":1,"w:oĩ peteĩ ype":1,"w:oĩ pépe, nde ykére":1,"w:oĩma, mbo'ehára":1,"w:oĩma, mborevi'i":1,"w:pa":1,"w:pakova":1,"w:panambi":1,"w:panambi piko":1,"w:pandórga":1,"w:pehẽngue":1,"w:peteĩ":1,"w:peteĩ ka'aru ndaje…":1,"w:peteĩ ka'avo":1,"w:peteĩ kuñataĩ sa'yju":1,"w:peteĩ panambi":1,"w:peteĩ pyhare ndaje…":1,"w:peteĩ pyhareve ndaje…":1,"w:peteĩnte":1,"w:pira":1,"w:po":1,"w:poapy":1,"w:pokõi":1,"w:porundy":1,"w:poteĩ":1,"w:purahéi":1,"w:py":1,"w:pyhare":1,"w:pyhare ajahu":1,"w:pyhare ajohéi che rãi":1,"w:pyhare ake":1,"w:pyhare ake che rupápe":1,"w:pyhareve":1,"w:pyhareve aha mbo'ehaópe":1,"w:pyhareve ajovahéi":1,"w:pyhareve apu'ã":1,"w:pyhareve arambosa":1,"w:pypore":1,"w:pytũ":1,"w:pytũma. emyendymína tesape":1,"w:péicha omombe'u chéve mborevi'i":1,"w:roipytyvõta. ha upéi ñañembosarái":1,"w:ryguasu":1,"w:sa'yju":1,"w:so'o":1,"w:tandepyhare porãite":1,"w:tandepyhare porãite, mbyja":1,"w:tapỹi":1,"w:tatu":1,"w:tereg̃uahẽ porãite":1,"w:tereg̃uahẽ porãite, mborevi'i":1,"w:tesa":1,"w:tuicha":1,"w:tujami":1,"w:tujami oñembyasy":1,"w:tupa":1,"w:typycha":1,"w:upéi emoĩ juky ha kamby":1,"w:upépe ojuhu peteĩ aranduka":1,"w:upépe ojuhu peteĩ mbyja":1,"w:upépe ojuhu peteĩ vakapipopo":1,"w:upépe ojuhu peteĩ yvoty":1,"w:urukure'a":1,"w:vaka":1,"w:vakapipopo":1,"w:vare'águi":1,"w:y":1,"w:ype":1,"w:ysyry":1,"w:ysyrýpe":1,"w:yvoty":1,"w:yvytu":1,"w:yvytúicha oñani":1,"w:yvága henyhẽ muãgui":1,"w:ñambojy mandi'o":1,"w:ñambojy mandi'o japepópe":1,"w:ñambojy mbeju páilape":1,"w:ñandu guasu":1,"w:ñandu guasu ho'u yvoty. mba'érepa":1,"w:ñandu guasu oguapy. mba'érepa":1,"w:ñandu guasu oho ka'aguýpe":1,"w:ñandu guasu oho ysyrýpe":1,"w:ñandu guasu oho ñúme":1,"w:ñandu guasu oñani. mba'érepa":1,"w:ñandu guasu piko":1,"w:ñandu guasu yvagapegua":1,"w:ñandu guasúicha oguata":1,"w:ñandu pysã":1,"w:ñapo'ẽramo hesápe":1,"w:ñapo'ẽramo hesápe okaru":1,"w:ñañembosarái":1,"w:ñe'ẽ":1,"w:ñu":1,"w:ñu hovy mbytépe, kesu pehẽngue":1,"w:ñúme":1,"w:óga":1};
window.__tpSoundHashes = window.__tpSoundHashes || {"tp-sound-g1.js":"4f93343dd1","tp-sound-g2.js":"c1094593e8","tp-sound-g3.js":"074f905705","tp-sound-pre.js":"490ab543ff","tp-sound-ui.js":"24660c5909"};
(function () {
  var clips = window.__tpClips = window.__tpClips || {};
  var AC = window.AudioContext || window.webkitAudioContext;
  var ctx = null;
  var decoded = {};
  var current = null;
  var turn = 0;
  var gen = 0;          /* counts the audio outputs made: an answer that comes back for an old one is ignored */
  var failed = false;   /* this output cannot decode clips at all: no sound is offered until there is a new output */
  var bad = {};         /* the clips this output could not decode (a damaged clip): those alone count as missing */
  var good = false;     /* a clip has been decoded on this output: a failure after that is the clip's, not the output's */
  var trying = false;   /* another clip is being decoded to tell a damaged clip from an output that cannot decode */
  var stale = false;    /* the output may be dead (it went quiet, or a screen gave up on it): the next tap makes a new one */
  var ran = false;      /* this output has been seen running */
  var worked = false;   /* some output has been seen running since the page opened: this device can play sound */
  var mark = null;      /* the clip play() last started: whose turn it was, the audio clock's reading at the clip's own zero, and when it ended by itself */
  var probe = null;     /* where the audio clock stood when it was last looked at closely: wall clock and audio clock */
  var moved = false;    /* this output's clock has been seen to advance: sound is really coming out */
  var quiet = false;    /* the learner turned the synthetic voice off (synthetic(false)): a voice model's clips count as missing */
  var runs = [];        /* the beats under way (tune): a clip never stops them; stop() and a page put aside do */

  /* the clip under a name, as far as it may be played: none while it is a voice model's and that voice is turned off */
  function clipOf(key) {
    var c = clips[key];
    return c && !(quiet && (c.kind || 'human') === 'synthetic') ? c : null;
  }

  function seen() {
    if (ctx && ctx.state === 'running') { ran = true; worked = true; }
  }

  /* give the audio output back to the phone; the next tap that wants sound makes a new one */
  function drop() {
    if (!ctx) return;
    gen++;
    /* a beat on this output ends with it */
    stopRuns();
    if (current) { try { current.onended = null; current.stop(); } catch (e) {} }
    try {
      var closing = ctx.close();
      if (closing && typeof closing.catch === 'function') closing.catch(function () {});
    } catch (e) {}
    ctx = null;
    current = null;
    decoded = {};
    mark = null;
    probe = null;
    moved = false;
    ran = false;
    failed = false;
    bad = {};
    good = false;
    trying = false;
  }

  /* inside a tap, after a silence: start again with a new audio output */
  function renew() {
    if (stale) drop();
    stale = false;
  }

  /* An iPhone with its ring/silent switch on mutes a page's Web Audio, though play() goes on as if it were heard, so
     the screens would show neither sound nor their written stand-in. A page that says it plays media is not muted:
     newer iPhones are told so (navigator.audioSession, when the page may set it), older ones and the rest are put in
     that mode by a silent <audio> that plays along (it starts inside a tap, at the output's own rate, and pauses while
     the page is put aside). It is asked for only when a clip can be heard: media playback stops a parent's music.
     Elsewhere this does nothing. */
  var hush = null;
  /* a quarter of a second of silence: long enough not to restart all the time, too short to show on the lock screen */
  function silence(rate) {
    var n = rate >> 2, b = new Uint8Array(44 + n), v = new DataView(b.buffer);
    var text = function (at, t) { for (var i = 0; i < t.length; i++) b[at + i] = t.charCodeAt(i); };
    text(0, 'RIFF'); v.setUint32(4, 36 + n, true); text(8, 'WAVE'); text(12, 'fmt ');
    v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, rate, true); v.setUint32(28, rate, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true);
    text(36, 'data'); v.setUint32(40, n, true);
    for (var k = 0; k < n; k++) b[44 + k] = 128;
    var text8 = '';
    for (var at = 0; at < b.length; at += 8192) text8 += String.fromCharCode.apply(null, b.subarray(at, at + 8192));
    return 'data:audio/wav;base64,' + btoa(text8);
  }
  /* an iPhone, an iPod or an iPad (which may say it is a Mac): the devices with the ring/silent switch */
  function apple() {
    var p = navigator.platform || '';
    return /^iP(hone|od|ad)/.test(p) || (p === 'MacIntel' && navigator.maxTouchPoints > 1);
  }
  function media(c) {
    try {
      var session = navigator.audioSession;
      if (session) {
        if (session.type !== 'playback') session.type = 'playback';
        /* a page inside another site's frame may not set it, and it stays as it was: then the silent <audio> */
        if (session.type === 'playback') return;
      }
      if (!apple()) return;
      if (!hush) {
        hush = document.createElement('audio');
        hush.setAttribute('x-webkit-airplay', 'deny');
        hush.preload = 'auto';
        hush.loop = true;
        hush.src = silence(Math.round(c.sampleRate) || 44100);
      }
      if (hush.paused) {
        var going = hush.play();
        if (going && typeof going.catch === 'function') going.catch(function () {});
      }
    } catch (e) {}
  }

  function context() {
    if (!AC) return null;
    /* a page put aside makes no output (a line due after the last answer would otherwise start one, unheard) */
    if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return ctx;
    try {
      if (!ctx) {
        ctx = new AC();
        try { ctx.addEventListener('statechange', seen); } catch (e) {}
      }
      if (api.any()) media(ctx);
      /* besides "suspended", iPhones report "interrupted" after a call or a spell in the background: both need waking */
      if (ctx.state !== 'running' && ctx.state !== 'closed') {
        var woke = ctx.resume();
        if (woke && typeof woke.catch === 'function') woke.catch(function () {});
      }
      seen();
    } catch (e) {
      return null;
    }
    return ctx;
  }

  function bytes(b64) {
    var text = atob(b64);
    var out = new Uint8Array(text.length);
    for (var i = 0; i < text.length; i++) out[i] = text.charCodeAt(i);
    return out.buffer;
  }

  function decode(key) {
    if (decoded[key]) return decoded[key];
    var c = context();
    var clip = clipOf(key);
    if (!c || !clip) return Promise.reject(new Error('no sound for ' + key));
    var mine = gen;
    var task = decoded[key] = new Promise(function (ok, fail) {
      try {
        var p = c.decodeAudioData(bytes(clip.b), ok, fail);
        if (p && typeof p.catch === 'function') p.catch(fail);
      } catch (e) {
        fail(e);
      }
    });
    /* a failure counts against the output that was asked, not against one made since, and against that clip alone
       once another clip has decoded on it; before that, another clip is tried (see tryOther) */
    task.then(function () { if (mine === gen) good = true; }, function () {
      if (mine !== gen) return;
      delete decoded[key];
      bad[key] = true;
      if (!good) tryOther(key);
    });
    return task;
  }

  /* A clip that does not decode, on an output that has decoded none yet: is the clip damaged, or can this output not
     decode at all (a browser without MP3)? Another clip is decoded to tell: when it fails too, no sound is offered
     until there is a new output; when it works, only the damaged clip counts as missing. */
  function tryOther(except) {
    if (trying) return;
    var other = null;
    for (var k in clips) if (k !== except && !bad[k] && clipOf(k)) { other = k; break; }
    if (!other) { failed = true; return; }
    trying = true;
    var mine = gen;
    decode(other).then(function () { if (mine === gen) trying = false; }, function () { if (mine === gen) { trying = false; failed = true; } });
  }

  var api = window.tpSound = {
    /* is there a clip under this name, and a way to play it? Not a clip this output could not decode; and none on an
       output that cannot decode at all, which gets another try once it is due to be replaced */
    has: function (key) { return !!(AC && clipOf(key) && !bad[key] && (!failed || stale)); },
    /* length of a clip in milliseconds, known before it is decoded */
    ms: function (key) { var c = clipOf(key); return c ? c.ms : 0; },
    /* what made the clip: 'human' (a recording) or 'synthetic' (a voice model, which the screens say so about); '' when there is no clip */
    kind: function (key) { var c = clipOf(key); return c ? c.kind || 'human' : ''; },
    /* where each line of a clip put together from lines ends, in milliseconds from its start (the next line starts a
       quarter of a second later), for a clip whose file gives them; null for every clip of this app, since the sound
       tool (tools/audio) makes one clip for each word, line or page */
    cues: function (key) { var c = clipOf(key); return c && c.cues && c.cues.length ? c.cues : null; },
    /* is there any clip at all that may be played? None until a sound file has loaded, and none while every clip is a
       voice model's and that voice is turned off */
    any: function () { for (var k in clips) if (clipOf(k)) return true; return false; },
    /* The synthetic voice, on or off: the learner's switch (tp-course.js sets it from the saved progress). Off, a clip
       made by a voice model counts as missing: has() is false, kind() is '', nothing of it plays, and every screen
       shows its written stand-in, as it does for a clip that was never made. A person's recordings are not touched.
       Called with nothing it only answers whether that voice is on. */
    synthetic: function (on) {
      if (arguments.length && !on !== quiet) {
        quiet = !on;
        /* what was decoded stays (the switch may come back on); a clip of that voice that is playing stops, a beat
           goes on (its ticks are not the voice) */
        if (quiet) { turn++; this.halt(); }
      }
      return !quiet;
    },
    /* call from inside a tap: browsers only let sound start after one */
    unlock: function () { renew(); return !!context(); },
    /* is sound actually coming out? A browser can hold the audio back even after a tap, or fail to decode a clip.
       Ask while a clip should be playing, a moment after play(): the answer is yes once the output is running
       and its clock has been seen to move, and no again when the clock stands still */
    on: function () {
      if (!ctx || failed) return false;
      /* an output that was running and no longer is (a call, the lock screen) is replaced at the next tap */
      if (ctx.state !== 'running') { probe = null; moved = false; if (ran) stale = true; return false; }
      ran = true;
      worked = true;
      /* an iPhone can say "running" while its audio clock stands still and nothing is heard */
      var now = Date.now();
      if (!probe) probe = { wall: now, audio: ctx.currentTime };
      else if (ctx.currentTime - probe.audio > 0.05) { probe = { wall: now, audio: ctx.currentTime }; moved = true; }
      else if (now - probe.wall > 700) { moved = false; stale = true; return false; }
      return moved;
    },
    /* has sound come out at any time since the page opened? Then a silence now is an interruption, not a device without sound */
    worked: function () { return worked; },
    /* how far into its clip the sound is, in milliseconds by the audio's own clock, which stands still whenever
       nothing is heard; -1 until the clip that play() asked for has started */
    at: function () {
      if (!ctx || !mark || mark.turn !== turn) return -1;
      var ms = (ctx.currentTime - mark.audio) * 1000;
      return ms === ms ? Math.max(0, Math.round(ms)) : -1;
    },
    /* milliseconds since the clip that play() asked for came to its end by itself; -1 while it has not, or when it was stopped */
    over: function () { return mark && mark.turn === turn && mark.ended ? Math.max(0, Date.now() - mark.ended) : -1; },
    /* decode ahead of time so the first clip starts on the beat */
    ready: function (keys) {
      for (var i = 0; i < keys.length; i++) if (this.has(keys[i])) decode(keys[i]).catch(function () {});
    },
    /* start a clip, stopping whatever was playing; "from" skips that many milliseconds into it; false means it cannot be played */
    play: function (key, from) {
      var mine = ++turn;
      this.halt();
      if (!this.has(key)) return false;
      /* the clock is looked at afresh from here: it may have idled while nothing was playing */
      probe = null;
      var skip = from > 0 ? from / 1000 : 0;
      decode(key).then(function (buffer) {
        if (mine !== turn || !ctx) return;
        var node = ctx.createBufferSource();
        node.buffer = buffer;
        node.connect(ctx.destination);
        var started = mark = { turn: mine, audio: 0, ended: 0 };
        node.onended = function () {
          if (current === node) current = null;
          started.ended = Date.now();
        };
        current = node;
        var into = Math.min(skip, Math.max(0, (buffer.duration || 0) - 0.05));
        if (into > 0) node.start(0, into);
        else node.start();
        started.audio = ctx.currentTime - into;
        probe = { wall: Date.now(), audio: ctx.currentTime };
        seen();
      }).catch(function () {});
      return true;
    },
    /* stop the clip that is playing; a beat goes on (tune) */
    halt: function () {
      if (!current) return;
      try { current.onended = null; current.stop(); } catch (e) {}
      current = null;
    },
    /* stop the clip that plays (or is still decoding) and the beats: the screen moves on, or is put aside */
    stop: function () {
      turn++;
      this.halt();
      stopRuns();
    },
    /* the screen has given up on this output (it paused, or waited in vain): the next tap makes a new one */
    retire: function () { stale = true; }
  };


  /* A grade's sound file, asked for once, from the folder this file came from; a screen that is open hears about it
     through the 'tpsound' event.
     - On the site (window.__tpSite) it is fetched, with the file's version in its address (window.__tpSoundHashes,
       written by tools/audio/voiced.js), so that a copy the browser keeps never lags behind the index of the clips. A
       download that brings nothing for a minute, counting the page's other downloads (on a slow line they share it and
       come one after another), is given up and asked for again at once. Each ask after the first has an address of its
       own (&r=2, 3…): a download given up here can still hang in the site's service worker, which would hold the next
       one at the same address behind it.
     - On the design canvas each board is a page of its own and is handed copies of the scripts it lists, at addresses
       (blob:…) that say no folder. The tag of the canvas's own runtime says where the canvas keeps its files: the file
       is fetched from there, from the copy the browser holds (the canvas has just fetched every file of its own), or
       each of its boards would download it once more.
     - Elsewhere (a board opened from its folder) it is a plain <script>.
     A file that failed is asked for again at the next screen that wants it, and as soon as the phone is back online.
     Until a download of it brings something again its words cannot be heard: api.lost says so, and the 'tplost' event
     tells the open screen each time that changes.
     Where the network does not answer, the site's worker answers with the copy that the phone has, and says so (sw.js:
     X-Mborevi-Copy). It may be of the version before, without the words of a new unit. What it has plays, and the file
     is lost all the same (tpCourse.lost asks of each word whether it is here) until the site's own is in. On a line
     that was only slow the worker goes on bringing that one, and keeps it. So while screens want the file, the phone is
     looked through now and then, PEEK ms apart at least, for a copy of the right version (kept, index.html); once there
     is one it is asked for again, and comes from there. The site itself is asked again as the phone is back online, or
     LATER ms after the older copy's answer, for an ask that had failed; but LONG ms after it where the line had been
     silent for SILENT ms, or where it was not the first: each ask is a whole download, and beside one that is still on
     its way it would only make both slower. */
  var asked = {};       /* each file asked for: 'coming', then 'in' (none while it is not asked, or after a failure) */
  var tries = {};       /* how many times each file has been asked for on the site */
  var wanted = {};      /* each file a screen has wanted, by its grade: asked for again when the phone is back online */
  var loads = {};       /* each download under way on the site: its abort switch and when it last brought something */
  var STALL = 60000;
  var lost = {};        /* each file that failed, until a download of it brings something: its words cannot be heard */
  var rests = {};       /* when it failed: for REST ms no drawing asks for it again (the open screen, told of the
                           failure, is drawn at once, and every drawing asks: it would fail again and again) */
  var REST = 3000;
  var older = {};       /* when the phone's own copy last answered for a file, which may be older (0: the site has) */
  var waits = {};       /* …and how long from then until a screen that wants the file asks the site again */
  var LATER = 120000, LONG = 600000, SILENT = 5000;
  var from = {};        /* the address each file was last asked for at */
  var peeks = {};       /* when the phone was last looked through for the right version of a file */
  var found = {};       /* …and where it was there: once is enough. Should an older copy answer even so, it would be
                           found, and asked for, for ever */
  var PEEK = 10000;
  var lastByte = 0;     /* when any download of the page last ended: the line is busy, not dead */
  try {
    if (typeof PerformanceObserver === 'function') new PerformanceObserver(function () { lastByte = Date.now(); }).observe({ type: 'resource' });
  } catch (e) {}
  function tell(name, f) { try { document.dispatchEvent(new CustomEvent(name, { detail: { file: f } })); } catch (e) {} }
  function setLost(f, is) {
    if (!!lost[f] === is) return;
    lost[f] = is;
    tell('tplost', f);
  }
  function arrived(f, load) {
    var copy = !!(load && load.copy);
    asked[f] = 'in';
    older[f] = peeks[f] = copy ? Date.now() : 0;
    waits[f] = copy && (load.silent || tries[f] > 1) ? LONG : LATER;
    setLost(f, copy);
    tell('tpsound', f);
  }
  /* the one place where a file is known to have failed: no connection and no copy on the phone, an error for an
     answer, a download cut short, or one that brought nothing for a minute; never one that is only slow */
  function broke(f) {
    delete asked[f];
    rests[f] = Date.now();
    setLost(f, true);
  }
  /* a download's text, read as it comes: each piece counts as progress */
  function readText(r, tick) {
    if (!r.body || typeof r.body.getReader !== 'function' || typeof TextDecoder !== 'function') return r.text();
    var reader = r.body.getReader(), dec = new TextDecoder('utf-8'), parts = [];
    var pump = function () {
      return reader.read().then(function (got) {
        tick();
        if (got.done) { parts.push(dec.decode()); return parts.join(''); }
        parts.push(dec.decode(got.value, { stream: true }));
        return pump();
      });
    };
    return pump();
  }
  function fetchFile(f, url, grade, how) {
    var ctl = typeof AbortController === 'function' ? new AbortController() : null;
    var load = loads[f] = { ctl: ctl, began: Date.now(), last: Date.now(), stalled: false, dropped: false };
    from[f] = url;
    var dog = setInterval(function () {
      if (!ctl || Date.now() - Math.max(load.last, lastByte) < STALL) return;
      load.stalled = true;
      ctl.abort();
    }, 5000);
    var init = { signal: ctl ? ctl.signal : undefined };
    /* (a grade's file is by far the largest the app has, and no word of it plays until all of it is in: whatever else
       the page asks for goes first) */
    if (grade !== 'ui') init.priority = 'low';
    if (how) init.cache = how;
    fetch(url, init).then(function (r) {
      load.last = Date.now();
      if (!r.ok) throw new Error(url + ' answered ' + r.status);
      load.copy = !!(r.headers && r.headers.get('X-Mborevi-Copy'));
      load.silent = Date.now() - load.began >= SILENT;
      /* the site answers: a file that had failed is on its way after all. (Not so beside an older copy, whose words
         play: one of them would wait for the file, and a question that is written would go from the screen) */
      if (!load.copy && !older[f]) setLost(f, false);
      return readText(r, function () { load.last = Date.now(); });
    }).then(function (text) {
      clearInterval(dog);
      if (loads[f] === load) delete loads[f];
      /* the file's text runs as its <script> would have (the site's security policy allows it) */
      var el = document.createElement('script');
      el.text = text;
      (document.head || document.body || document.documentElement).appendChild(el);
      arrived(f, load);
    }).catch(function () {
      clearInterval(dog);
      if (loads[f] === load) delete loads[f];
      /* (one given up as the phone came back online has not failed: it is asked for anew) */
      if (load.dropped) delete asked[f]; else broke(f);
      /* a download that stalled: asked for again at once (a minute has gone by already) */
      if (load.stalled || load.dropped) { delete rests[f]; api.need(grade); }
    });
  }
  /* a file that only an older copy has answered for: it may be asked for once more */
  function anew(f) { if (older[f] && asked[f] === 'in') delete asked[f]; }
  /* is the right version among the phone's copies by now? (an index.html from before this says nothing of them) */
  function peek(f) {
    var site = window.__tpSite;
    if (found[f] || !site || typeof site.kept !== 'function' || Math.abs(Date.now() - peeks[f]) < PEEK) return;
    peeks[f] = Date.now();
    site.kept(from[f]).then(function (is) {
      if (!is || found[f] || !older[f] || asked[f] !== 'in') return;
      found[f] = true;
      anew(f);
      api.need(wanted[f]);
    }).catch(function () {});
  }
  api.need = function (grade) {
    var f = grade ? 'tp-sound-' + grade + '.js' : '';
    if (!f || (window.__tpSoundFiles || []).indexOf(f) < 0) return;
    wanted[f] = grade;
    if (older[f] && asked[f] === 'in') {
      if (navigator.onLine === false || Math.abs(Date.now() - older[f]) < waits[f]) return peek(f);
      anew(f);
    }
    if (asked[f] || Math.abs(Date.now() - rests[f]) < REST) return;
    if (typeof document === 'undefined' || !document.createElement || !document.getElementsByTagName) return;
    asked[f] = 'coming';
    var base = '', own = false, shelf = null;
    var tags = document.getElementsByTagName('script');
    for (var i = 0; i < tags.length; i++) {
      var s = tags[i].getAttribute('src') || '';
      if (/(^|\/)tp-sound\.js$/.test(s)) { base = s.replace(/tp-sound\.js$/, ''); own = true; }
      else shelf = /^(.*\/)artifact-type\/dc-runtime\.js(\?.*)?$/.exec(s) || shelf;
    }
    var v = (window.__tpSoundHashes || {})[f];
    if (window.__tpSite && typeof fetch === 'function') {
      var n = tries[f] = (tries[f] || 0) + 1;
      var q = [v ? 'v=' + v : '', n > 1 ? 'r=' + n : ''].filter(Boolean).join('&'), url = base + f + (q ? '?' + q : '');
      var ask = function () { fetchFile(f, url, grade); };
      /* (the page says when: the boards of the games come first, as long as the phone has not got the file) */
      if (grade === 'ui' || typeof window.__tpSite.turn !== 'function') return ask();
      window.__tpSite.turn(url).then(ask, ask);
      return;
    }
    if (!own && shelf && typeof fetch === 'function') return fetchFile(f, shelf[1] + 'project/' + f + (shelf[2] || ''), grade, 'force-cache');
    var el = document.createElement('script');
    el.async = true;
    el.src = base + f;
    el.onload = function () { arrived(f); };
    el.onerror = function () { broke(f); try { if (el.parentNode) el.parentNode.removeChild(el); } catch (e) {} };
    (document.head || document.body || document.documentElement).appendChild(el);
  };
  /* Is a sound file asked for still coming? The grade's ('pre', 'g1'…), or any when no grade is given. */
  api.pending = function (grade) {
    if (grade) return asked['tp-sound-' + grade + '.js'] === 'coming';
    for (var f in asked) if (asked[f] === 'coming') return true;
    return false;
  };
  /* Did a grade's sound file fail, or an older copy answer for it, with nothing of it come since? (the screens ask
     tpCourse.lost) A file still coming, however slowly, is not lost. */
  api.lost = function (grade) { return !!lost['tp-sound-' + grade + '.js']; };
  /* Is this clip on its way? It has a voice (the index says so), it is not here yet, a sound file is still coming, and
     it could be played once it is in (sound, and the voice on). */
  api.coming = function (key) {
    var index = window.__tpVoiced;
    return !!(AC && !quiet && !failed && index && index[key] && !clips[key] && api.pending());
  };
  /* back online: each file a screen wanted that is not in is asked for again (a download that has brought nothing since
     the connection went, or for a while, is given up first: it may hang on a connection that is gone) */
  var dropped = 0;
  if (typeof window.addEventListener === 'function') {
    window.addEventListener('offline', function () { dropped = Date.now(); });
    window.addEventListener('online', function () {
      Object.keys(loads).forEach(function (f) {
        var load = loads[f];
        if (load.ctl && (load.last <= dropped || Date.now() - load.last > 5000)) { load.dropped = true; load.ctl.abort(); }
      });
      Object.keys(wanted).forEach(function (f) { anew(f); if (!asked[f]) { delete rests[f]; api.need(wanted[f]); } });
    });
  }
  /* A little sound that is not a voice: 'right' (two notes up), 'wrong' (one soft low note), 'pair' and 'star' (a
     sparkle). It plays on the same output and never stops a word that is playing; it sounds with the synthetic voice
     off too, so the games still answer a tap; nothing while the page is put aside or without an audio output. */
  var TONES = {
    right: [[660, 0], [990, 80]],
    wrong: [[196, 0, 'triangle', 0.06]],
    pair: [[784, 0], [1047, 80]],
    star: [[523, 0], [659, 90], [784, 180], [1047, 270]]
  };
  api.beep = function (kind) {
    var notes = TONES[kind];
    if (!notes || !AC) return false;
    if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return false;
    var c = context();
    if (!c || c.state === 'closed' || typeof c.createOscillator !== 'function') return false;
    try {
      var t0 = c.currentTime + 0.01;
      notes.forEach(function (n) {
        var o = c.createOscillator(), g = c.createGain(), at = t0 + n[1] / 1000, peak = n[3] || 0.12;
        o.type = n[2] || 'sine';
        o.frequency.setValueAtTime(n[0], at);
        g.gain.setValueAtTime(0.0001, at);
        g.gain.linearRampToValueAtTime(peak, at + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, at + 0.13);
        o.connect(g);
        g.connect(c.destination);
        o.start(at);
        o.stop(at + 0.15);
      });
      return true;
    } catch (e) {
      return false;
    }
  };
  /* The beat of a song or a tongue twister: a run of short tones, the ticks, each { at: ms from the run's start, f: its
     pitch in Hz, dur: ms, gain: its peak, and f2, g2: a second partial, if any }, all scheduled at once on the audio
     clock, so that a busy phone's timers never make one late. tune(ticks) is called inside the child's tap (the
     microphone): it asks the phone for media playback as a clip does (media(): an iPhone with its silent switch on
     would mute the run otherwise, and the child has just asked for it), and it sounds with the synthetic voice off, as
     beep() does: a tick is not the voice. An output that is not running yet (suspended, or interrupted after a call) is
     woken and waited for, 1.5 s at most; the ticks start 50 ms after it runs. The handle it gives back says how the run
     goes: t0, the audio clock's reading (in seconds) at the run's start, null until the ticks are scheduled; state,
     'starting' while the output wakes, 'running' once the ticks are scheduled, 'ended' once the last one has sounded,
     'silent' when the output did not start in time (nothing will sound, also if it starts later: the screen keeps the
     lights going by its own clock) and 'stopped'; and stop(). A run is stopped by its stop(), by stop() and when the
     page is put aside, never by a clip: play() and halt() leave it alone, so a word never cuts the beat. Each tone is
     an oscillator and its gain (two of each with a second partial), stopped and disconnected once it ends. Null
     without Web Audio (Node, an old browser): the screen then keeps its lights going by its own clock too. */
  var WAKE = 1500;
  function unhook(pair) {
    try { pair[0].onended = null; pair[0].disconnect(); } catch (e) {}
    try { pair[1].disconnect(); } catch (e) {}
  }
  /* a run is over: its timer and every tone not yet ended are stopped and disconnected (a run that ended by itself
     keeps saying so) */
  function finish(run, state) {
    var i = runs.indexOf(run);
    if (i >= 0) runs.splice(i, 1);
    if (run.timer) { clearTimeout(run.timer); run.timer = null; }
    run.nodes.forEach(function (pair) { try { pair[0].stop(0); } catch (e) {} unhook(pair); });
    run.nodes = [];
    if (run.h.state !== 'ended' && run.h.state !== 'stopped') run.h.state = state;
  }
  function stopRuns() { runs.slice().forEach(function (r) { finish(r, 'stopped'); }); }
  function tone(run, f, peak, at, dur) {
    var c = run.c, o = c.createOscillator(), g = c.createGain(), pair = [o, g];
    run.nodes.push(pair);
    o.type = 'sine';
    o.frequency.setValueAtTime(f, at);
    g.gain.setValueAtTime(0.0001, at);
    g.gain.linearRampToValueAtTime(peak, at + Math.min(0.005, dur / 4));
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    o.connect(g);
    g.connect(c.destination);
    o.onended = function () {
      unhook(pair);
      var i = run.nodes.indexOf(pair);
      if (i >= 0) run.nodes.splice(i, 1);
      if (!run.nodes.length && run.h.state === 'running') run.h.state = 'ended';
    };
    o.start(at);
    o.stop(at + dur + 0.01);
  }
  /* a tone's peak: its gain, at most 1 (a soft 0.05 when the tick gives none); 0 for a gain of 0 or less: no tone */
  function level(g) { var v = g == null ? 0.05 : +g; return v > 0 ? Math.min(1, Math.max(0.0002, v)) : 0; }
  /* the output runs: every tick is scheduled now, from 50 ms ahead */
  function sound(run) {
    var t0 = run.c.currentTime + 0.05;
    try {
      run.ticks.forEach(function (k) {
        if (!k) return;
        var at = t0 + Math.max(0, +k.at || 0) / 1000, dur = Math.max(20, +k.dur || 60) / 1000;
        if (+k.f > 0 && level(k.gain)) tone(run, +k.f, level(k.gain), at, dur);
        if (+k.f2 > 0 && +k.g2 > 0) tone(run, +k.f2, level(k.g2), at, dur);
      });
    } catch (e) {
      finish(run, 'silent');
      return;
    }
    run.h.t0 = t0;
    run.h.state = run.nodes.length ? 'running' : 'ended';
    seen();
  }
  api.tune = function (ticks) {
    if (!AC) return null;
    var h = { t0: null, state: 'starting', stop: function () { finish(run, 'stopped'); } };
    var run = { h: h, c: null, nodes: [], timer: null, ticks: (ticks || []).slice() };
    /* the runs that are over are let go (since() of their handles is -1 from now on) */
    runs = runs.filter(function (r) { return r.h.state === 'starting' || r.h.state === 'running'; });
    /* a page put aside makes no output: nothing will sound */
    if (typeof document !== 'undefined' && document.visibilityState === 'hidden') { h.state = 'silent'; return h; }
    renew();
    var c = context();
    if (!c || c.state === 'closed' || typeof c.createOscillator !== 'function') return null;
    media(c);
    run.c = c;
    runs.push(run);
    var asked = Date.now();
    /* the output is looked at as it wakes (its resume() may never answer); a run stopped meanwhile, also by the page put
       aside, is over and stays so */
    var wake = function () {
      if (h.state !== 'starting') return;
      if (run.timer) { clearTimeout(run.timer); run.timer = null; }
      if (c.state === 'running') { sound(run); return; }
      if (Date.now() - asked >= WAKE) { finish(run, 'silent'); return; }
      run.timer = setTimeout(wake, 50);
    };
    if (c.state !== 'running') {
      try {
        var woke = c.resume();
        if (woke && typeof woke.then === 'function') woke.then(wake, function () {});
      } catch (e) {}
    }
    wake();
    return h;
  };
  /* how far into a run the audio clock is: milliseconds since its handle's t0, or -1 before the run starts (its output
     still waking, or the 50 ms ahead), once it is stopped or silent, after the page has handed its output back, and
     once a later run has started. The clock stands still whenever nothing is heard (an iPhone can even say it runs
     while it does not), so a screen that lights the beat goes by its own clock while this stays put */
  api.since = function (h) {
    /* the runs listed are on the output there is (an output handed back ends its runs: drop()) */
    for (var i = 0; i < runs.length; i++) {
      if (runs[i].h !== h) continue;
      if (!ctx || h.t0 == null) return -1;
      var ms = (ctx.currentTime - h.t0) * 1000;
      return ms === ms && ms >= 0 ? Math.round(ms) : -1;
    }
    return -1;
  };
  /* how long a sound scheduled on the audio clock takes to come out of the phone, in milliseconds (outputLatency, which
     Bluetooth earphones make long); 0 where the browser does not say. Not baseLatency, which is only the output's own
     buffer */
  api.latency = function () {
    var l = ctx ? +ctx.outputLatency : 0;
    return l > 0 && isFinite(l) ? l * 1000 : 0;
  };
  /* Mborevi'i's lines are asked for as soon as both this file and the course have run, whichever runs second (the
     course asks too): on a slow phone they are then there for the first tap */
  if (window.tpCourse) api.need('ui');

  /* put aside (another app, the lock screen): nothing plays on to nobody, and the audio output is handed back,
     so the phone's other sound can go on and nothing of this page keeps running in the background.
     An iPhone can leave an output silent after such a spell anyway. */
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') { api.stop(); drop(); if (hush) { try { hush.pause(); } catch (e) {} } }
  });
})();
