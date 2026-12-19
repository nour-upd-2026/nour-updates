/* feat_games_a.js: أول ٢٥ لعبة من مجموعة الخمسين، أوفلاين بالكامل.
   المحتوى والأسئلة والآيات والأحاديث تُقرأ من بيانات التطبيق الموجودة فقط.
   التسجيل: __FT_FEATURES، ومفاتيح التخزين تبدأ بـ feat.g50a.
   ما بيعدّلش app.js أو feat.js، وما بيطلبش أي اتصال بالشبكة. */
(function (W, D) {
  'use strict';
  if (!W || !D) return;

  var PREFIX = 'g50a_';
  var STYLE_ID = 'g50a_style';
  var TIMER_IDS = [];

  var DEFS = [
    { id: '01_bostan_hifz', title: 'بستان الحفظ', sub: 'احفظ آية من المصحف، وبعدها اختارها من الذاكرة.', mode: 'verseMemory' },
    { id: '02_kalima_hariba', title: 'الكلمة الهاربة', sub: 'كمّل كلمة ناقصة من نص آية موجودة في التطبيق.', mode: 'verseGap' },
    { id: '03_sullam_ayat', title: 'سلم الآيات', sub: 'رتّب آيات متتابعة من نفس السورة.', mode: 'verseOrder' },
    { id: '04_sayyad_tajweed', title: 'صياد التجويد', sub: 'دور على علامة ظاهرة في كلمة من نص المصحف، من غير شرح أحكام جديدة.', mode: 'tajweedMark' },
    { id: '05_mizan_madd', title: 'ميزان المد', sub: 'قارن عدد علامة المد المكتوبة في كلمتين من النص، مقارنة شكلية فقط.', mode: 'maddBalance' },
    { id: '06_tariq_waqf', title: 'طريق الوقف', sub: 'اختار مرجع الآية كما يظهر في المصحف، من غير إضافة أحكام وقف.', mode: 'waqfPath' },
    { id: '07_mutashabihat', title: 'المتشابهات', sub: 'وصّل بطاقة المجموعة بتفاصيلها من بيانات المتشابهات الموجودة.', mode: 'mutashabih' },
    { id: '08_kharitat_suwar', title: 'خريطة السور', sub: 'تدرّب على ترتيب السور وبياناتها من فهرس التطبيق.', mode: 'surahMap' },
    { id: '09_shashat_barq', title: 'شاشة البرق', sub: 'جاوب بسرعة على أسئلة موجودة بالفعل في التطبيق.', mode: 'flashQuiz' },
    { id: '10_bina_harf', title: 'بناء الحرف', sub: 'كوّن كلمة قرآنية من حروفها كما تظهر في فهرس الكلمات.', mode: 'buildWord' },
    { id: '11_rihlat_hijra', title: 'رحلة الهجرة', sub: 'أسئلة من البطاقات الموجودة عن الهجرة والمدينة.', mode: 'hijraQuiz' },
    { id: '12_masrah_sira', title: 'مسرح السيرة', sub: 'رتّب فقرات من نص السيرة الموجود في التطبيق.', mode: 'seerahOrder' },
    { id: '13_bina_masjid', title: 'بناء المسجد النبوي', sub: 'كل إجابة صحيحة من محتوى التطبيق تضيف طوبة للوحة اللعبة.', mode: 'mosqueQuiz' },
    { id: '14_ghazwat_difa', title: 'غزوة الدفاع', sub: 'جولة أسئلة من البطاقات الموجودة عن الغزوات.', mode: 'ghazwaQuiz' },
    { id: '15_shajarat_nasab', title: 'شجرة النسب', sub: 'جاوب من بطاقات النسب والأسرة الموجودة في التطبيق.', mode: 'lineageQuiz' },
    { id: '16_bitaqat_sahaba', title: 'بطاقات الصحابة', sub: 'طابق الاسم بالوصف كما ورد في بيانات اللعبة الموجودة.', mode: 'sahabaMatch' },
    { id: '17_makka_qadima', title: 'مكة القديمة', sub: 'اعتمد على بيانات فهرس السور الموجودة لتحديد السور المكية.', mode: 'meccanSurah' },
    { id: '18_ghar_hijra', title: 'الغار والهجرة', sub: 'أسئلة من بطاقات التطبيق عن الغار والهجرة.', mode: 'caveQuiz' },
    { id: '19_fakk_shifra', title: 'فك الشفرة', sub: 'فك ترتيب حروف كلمة من فهرس كلمات القرآن.', mode: 'cipherWord' },
    { id: '20_hadith_naaqis', title: 'حديث ناقص', sub: 'كمّل كلمة محذوفة من نص حديث موجود، مع مرجعه.', mode: 'hadithGap' },
    { id: '21_silsilat_ruwat', title: 'سلسلة الرواة', sub: 'جاوب من بطاقات الرواة الموجودة، من غير إنشاء أسانيد.', mode: 'narratorQuiz' },
    { id: '22_sannif_hadith', title: 'صنّف الحديث', sub: 'اختار الدرجة المسجلة في بيانات الحديث نفسها.', mode: 'hadithGrade' },
    { id: '23_hadith_wa_mawqif', title: 'حديث وموقف', sub: 'جولة من أسئلة الحديث الموجودة في بنك التطبيق.', mode: 'hadithQuestion' },
    { id: '24_bitaqat_arbain', title: 'بطاقات الأربعين', sub: 'أربعون بطاقة حديث من بيانات التطبيق، على عشر مستويات.', mode: 'hadithForty' },
    { id: '25_faqaat_tasbih', title: 'فقاعات التسبيح', sub: 'عدّ تكرار ذكر موجود في التطبيق بالعدد المحفوظ معه.', mode: 'tasbeeh' }
  ];

  function addStyle() {
    if (D.getElementById(STYLE_ID)) return;
    var s = D.createElement('style');
    s.id = STYLE_ID;
    s.textContent = ''
      + '.ftov.g50a-overlay{position:fixed;top:0;right:0;bottom:0;left:0;z-index:80;display:flex;flex-direction:column;background:linear-gradient(180deg,var(--bg2,#0c1512),var(--bg,#070c0a));color:var(--txt,#eef6f1);font-family:inherit;direction:rtl}'
      + '.ftov.g50a-overlay .ftbar{display:flex;align-items:center;gap:10px;padding:10px 12px;background:rgba(7,12,10,.97);border-bottom:1px solid var(--line,#22352c);flex:0 0 auto}'
      + '.g50a-back,.g50a-close{width:40px;height:40px;border:1px solid var(--line,#31473c);border-radius:12px;background:rgba(255,255,255,.06);color:var(--txt,#eef6f1);font-size:21px;font-family:inherit;flex:0 0 40px}'
      + '.g50a-head{font-weight:800;font-size:17px;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'
      + '.ftov.g50a-overlay .ftbody{flex:1;overflow-y:auto;overscroll-behavior:contain;padding:14px 14px 26px;width:100%;max-width:760px;margin:0 auto;box-sizing:border-box}'
      + '.g50a-card{background:var(--card,#121e19);border:1px solid var(--line,#22352c);border-radius:16px;padding:14px;margin:0 0 12px;line-height:1.85;box-sizing:border-box}'
      + '.g50a-title{font-size:19px;font-weight:800;margin:0 0 6px;color:var(--gold,#f2c14e)}'
      + '.g50a-question{font-size:17px;font-weight:700;line-height:1.9;white-space:pre-wrap;word-break:break-word;margin:0 0 10px}'
      + '.g50a-muted{font-size:13px;line-height:1.8;color:var(--muted,#93aa9f);white-space:pre-wrap;word-break:break-word}'
      + '.g50a-row{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0}'
      + '.g50a-btn{display:block;width:100%;min-height:46px;padding:11px 13px;margin:7px 0;border-radius:13px;border:1px solid var(--line,#31473c);background:rgba(255,255,255,.055);color:var(--txt,#eef6f1);font-family:inherit;font-size:15px;line-height:1.7;text-align:right;cursor:pointer;touch-action:manipulation;white-space:pre-wrap;word-break:break-word}'
      + '.g50a-btn.primary{background:var(--acc,#25d08c);color:#04140e;border:0;font-weight:800;text-align:center}'
      + '.g50a-btn.ghost{background:transparent;text-align:center}'
      + '.g50a-btn.good{border-color:#25d08c;background:rgba(37,208,140,.18)}'
      + '.g50a-btn.bad{border-color:#e2564d;background:rgba(226,86,77,.18)}'
      + '.g50a-btn:disabled{opacity:.58;cursor:default}'
      + '.g50a-levels{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:7px;margin-top:10px}'
      + '.g50a-levels .g50a-btn{min-height:43px;text-align:center;padding:7px 4px;margin:0;font-size:14px}'
      + '.g50a-meter{height:9px;border-radius:99px;background:rgba(255,255,255,.1);overflow:hidden;margin:10px 0 4px}'
      + '.g50a-meter>i{display:block;height:100%;background:var(--acc,#25d08c);transition:width .15s}'
      + '.g50a-status{padding:9px 11px;border-radius:11px;margin:8px 0;font-weight:700;line-height:1.7;background:rgba(255,255,255,.04);white-space:pre-wrap}'
      + '.g50a-columns{display:grid;grid-template-columns:1fr 1fr;gap:8px}'
      + '.g50a-columns .g50a-btn{font-size:13px;min-height:54px;padding:8px}'
      + '.g50a-bubble{width:150px;height:150px;border-radius:50%;display:flex;align-items:center;justify-content:center;margin:14px auto;background:radial-gradient(circle at 35% 28%,#80f4c1,#20bd83 70%,#12865d);color:#042016;font-size:22px;font-weight:900;border:4px solid rgba(255,255,255,.3);box-shadow:0 10px 30px rgba(0,0,0,.3);touch-action:manipulation;transition:transform .12s ease}'
      + '.g50a-bubble:active{transform:scale(.94)}'
      + '.g50a-wordtiles{display:flex;flex-wrap:wrap;gap:7px;justify-content:center;min-height:54px;margin:10px 0}'
      + '.g50a-wordtiles .g50a-btn{width:auto;min-width:42px;text-align:center;margin:0;padding:8px 10px}'
      + '.g50a-preview{font-size:18px;line-height:2.15;text-align:center;padding:15px;background:rgba(255,255,255,.04);border-radius:12px;white-space:pre-wrap;word-break:break-word}'
      + '@media(max-width:420px){.ftov.g50a-overlay .ftbody{padding:10px}.g50a-card{padding:12px}.g50a-question{font-size:16px}.g50a-btn{font-size:14px}.g50a-columns{gap:6px}.g50a-columns .g50a-btn{font-size:12px;padding:6px}}';
    D.head.appendChild(s);
  }

  function node(tag, cls, value) {
    var e = D.createElement(tag);
    if (cls) e.className = cls;
    if (value !== undefined && value !== null) e.textContent = String(value);
    return e;
  }
  function clear(e) { while (e && e.firstChild) e.removeChild(e.firstChild); }
  function addText(parent, tag, cls, value) {
    var e = node(tag, cls, value);
    parent.appendChild(e);
    return e;
  }
  function addBtn(parent, label, handler, cls) {
    var b = node('button', 'g50a-btn' + (cls ? ' ' + cls : ''), label);
    b.type = 'button';
    b.addEventListener('click', handler);
    parent.appendChild(b);
    return b;
  }
  function card(parent, heading, bodyText) {
    var c = node('section', 'g50a-card');
    if (heading) addText(c, 'div', 'g50a-title', heading);
    if (bodyText) addText(c, 'div', 'g50a-muted', bodyText);
    parent.appendChild(c);
    return c;
  }
  function ar(n) {
    var digits = '٠١٢٣٤٥٦٧٨٩';
    return String(n).replace(/[0-9]/g, function (d) { return digits.charAt(+d); });
  }
  function randomInt(n) { return n > 0 ? Math.floor(Math.random() * n) : 0; }
  function shuffle(a) {
    var x = a.slice(), i, j, t;
    for (i = x.length - 1; i > 0; i--) { j = randomInt(i + 1); t = x[i]; x[i] = x[j]; x[j] = t; }
    return x;
  }
  function sample(a, n) { return shuffle(a || []).slice(0, Math.max(0, Math.min(n, (a || []).length))); }
  function normalize(s) {
    return String(s || '').replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '')
      .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').trim();
  }
  function uniqueStrings(a) {
    var seen = {}, out = [];
    (a || []).forEach(function (x) {
      x = String(x === undefined || x === null ? '' : x).trim();
      var k = normalize(x) || x;
      if (x && !seen[k]) { seen[k] = 1; out.push(x); }
    });
    return out;
  }
  function isArabicWord(s) {
    var n = normalize(s);
    return n.length >= 2 && /[\u0621-\u064A]/.test(n) && !/[،؛.!?:«»()[\]{}]/.test(s);
  }
  function clusters(s) {
    var a = [], chars = String(s || '').split(''), i, c, code;
    for (i = 0; i < chars.length; i++) {
      c = chars[i]; code = c.charCodeAt(0);
      if (a.length && ((code >= 0x064b && code <= 0x065f) || code === 0x0670 || (code >= 0x06d6 && code <= 0x06ed))) a[a.length - 1] += c;
      else a.push(c);
    }
    return a;
  }
  function chooseOptions(correct, others, limit) {
    var list = uniqueStrings([correct].concat(sample(uniqueStrings((others || []).filter(function (x) { return normalize(x) !== normalize(correct); })), Math.max(1, (limit || 4) - 1))));
    return shuffle(list);
  }
  function sourceText(v) { return String(v || '').trim(); }

  function screen(title, build) {
    addStyle();
    var ov = node('div', 'ftov g50a-overlay');
    ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', title);
    var bar = node('div', 'ftbar');
    var back = node('button', 'g50a-back', '‹'); back.type = 'button'; back.setAttribute('aria-label', 'رجوع');
    var head = node('div', 'g50a-head', title);
    var close = node('button', 'g50a-close', '×'); close.type = 'button'; close.setAttribute('aria-label', 'قفل');
    var body = node('div', 'ftbody g50a-body');
    bar.appendChild(back); bar.appendChild(head); bar.appendChild(close); ov.appendChild(bar); ov.appendChild(body);
    D.body.appendChild(ov);
    var timers = [], closers = [], api = { body: body, closed: false };
    api.timeout = function (fn, ms) { var id = setTimeout(function () { if (!api.closed) fn(); }, ms); timers.push(id); return id; };
    api.interval = function (fn, ms) { var id = setInterval(function () { if (!api.closed) fn(); }, ms); timers.push(id); return id; };
    api.clearTimer = function (id) { clearTimeout(id); clearInterval(id); };
    api.onClose = function (fn) { closers.push(fn); };
    api.close = function () {
      if (api.closed) return;
      api.closed = true;
      timers.forEach(function (id) { clearTimeout(id); clearInterval(id); });
      closers.forEach(function (fn) { try { fn(); } catch (e) {} });
      if (ov.parentNode) ov.parentNode.removeChild(ov);
    };
    back.addEventListener('click', api.close); close.addEventListener('click', api.close);
    try { build(body, api); } catch (e) {
      clear(body); card(body, 'حصل خطأ في اللعبة', 'جرّب تقفل الشاشة وتفتحها تاني.');
    }
    return api;
  }

  function progressFor(def) {
    try { return JSON.parse(W.localStorage.getItem('feat.' + PREFIX + def.id) || '{}') || {}; }
    catch (e) { return {}; }
  }
  function saveProgress(def, value) {
    try { W.localStorage.setItem('feat.' + PREFIX + def.id, JSON.stringify(value || {})); } catch (e) {}
  }
  function roundCount(level) { return Math.min(8, 3 + Math.floor((level - 1) / 2)); }

  function addSource(parent, s) {
    if (!s) return;
    var d = addText(parent, 'div', 'g50a-muted', 'المصدر في بيانات التطبيق: ' + s);
    d.setAttribute('dir', 'auto');
  }
  function addLoading(body, message) {
    clear(body); card(body, 'لحظة واحدة', message || 'جاري فتح البيانات المحفوظة على الجهاز…');
  }
  function addNoData(body, back) {
    clear(body); card(body, 'المحتوى مش متاح', 'مفيش بيانات مناسبة للعبة دي في نسخة التطبيق الحالية. ما ضفتش أسئلة أو معلومات من عندي.');
    addBtn(body, 'الرجوع لاختيار مستوى', function () { if (typeof back === 'function') back(); }, 'ghost');
  }
  function openGame(def) {
    var p = progressFor(def), apiRef = null;
    apiRef = screen(def.title, function (body, api) {
      function showIntro() {
        if (api.closed) return;
        clear(body);
        card(body, def.title, def.sub + '\n\nالمحتوى من بيانات التطبيق الموجودة على الجهاز، من غير تحميل خارجي.');
        var info = card(body, 'تقدمك', 'أعلى مستوى لعبته: ' + ar(p.bestLevel || 0) + ' من ١٠\nأعلى نتيجة: ' + ar(p.bestScore || 0) + ' من ١٠٠٪\nجولات مكتملة: ' + ar(p.played || 0));
        var levels = node('div', 'g50a-levels');
        for (var i = 1; i <= 10; i++) {
          (function (level) {
            var b = node('button', 'g50a-btn' + (level === (p.bestLevel || 1) ? ' primary' : ''), ar(level));
            b.type = 'button'; b.setAttribute('aria-label', 'المستوى ' + ar(level));
            b.addEventListener('click', function () { startLevel(level); });
            levels.appendChild(b);
          })(i);
        }
        info.appendChild(levels);
        addBtn(body, 'ابدأ المستوى الحالي', function () { startLevel(Math.max(1, p.bestLevel || 1)); }, 'primary');
      }
      function startLevel(level) {
        if (api.closed) return;
        addLoading(body, 'جاري تجهيز الجولة من البيانات الموجودة على الجهاز…');
        prepareChallenges(def, level, function (list) {
          if (api.closed) return;
          if (!list || !list.length) { addNoData(body, showIntro); return; }
          playChallenges(def, level, list, body, api, function (right, total) {
            p.played = (p.played || 0) + 1;
            p.bestLevel = Math.max(p.bestLevel || 0, level);
            var score = total ? Math.round(right * 100 / total) : 0;
            p.bestScore = Math.max(p.bestScore || 0, score);
            saveProgress(def, p);
            showResult(level, right, total, score);
          });
        });
      }
      function showResult(level, right, total, score) {
        clear(body);
        card(body, 'خلصت الجولة', 'المستوى ' + ar(level) + '\nالإجابات المكتملة: ' + ar(right) + ' من ' + ar(total) + '\nالنتيجة: ' + ar(score) + '٪');
        addBtn(body, 'إعادة نفس المستوى', function () { startLevel(level); }, 'primary');
        addBtn(body, 'اختيار مستوى تاني', showIntro, 'ghost');
      }
      showIntro();
    });
    return apiRef;
  }

  function quranVerses() {
    var q = W.QTEXT && W.QTEXT.s, meta = W.QURAN_INDEX || [], out = [];
    if (!q || !q.length) return out;
    q.forEach(function (arr, si) {
      if (!arr || !arr.length) return;
      arr.forEach(function (txt, vi) {
        if (typeof txt !== 'string' || !txt.trim()) return;
        out.push({ surah: si + 1, surahName: (meta[si] && meta[si].name) || (W.SURA_NAMES && W.SURA_NAMES[si]) || ('سورة ' + ar(si + 1)), ayah: vi + 1, text: txt });
      });
    });
    return out;
  }
  function verseTokens(text) { return String(text || '').split(/\s+/).filter(isArabicWord); }
  function wordEntries() {
    return (W.QWORDS && W.QWORDS.words || []).filter(function (x) { return x && x.d && x.v && isArabicWord(x.d); });
  }
  function quizEntries(filter) {
    return (W.QUIZ || []).filter(function (q) {
      return q && typeof q.q === 'string' && Array.isArray(q.a) && q.a.length >= 2 && q.c >= 0 && q.c < q.a.length && (!filter || filter(q));
    });
  }
  function gameContent(name) { return W.GAMEC && W.GAMEC[name] || []; }
  function quizChallenge(q, timeLimit) {
    if (!q || !Array.isArray(q.a) || q.c < 0 || q.c >= q.a.length) return null;
    var answer = String(q.a[q.c]);
    return { type: 'choice', prompt: q.q, options: shuffle(uniqueStrings(q.a)), answer: answer, explanation: '', source: q.topic ? 'بنك الأسئلة، قسم ' + q.topic : 'بنك الأسئلة داخل التطبيق', timeLimit: timeLimit || 0 };
  }
  function quranMCQ(q) {
    return quizChallenge(q, 0);
  }
  function questionFromCard(x) {
    if (!x || !x.q || !x.answer) return null;
    var opts = uniqueStrings([x.answer].concat(x.wrong || []));
    if (opts.length < 2) return null;
    return { type: 'choice', prompt: x.q, options: shuffle(opts), answer: x.answer, explanation: x.explain || x.details || '', source: x.source || x.sectionName || 'بطاقة من بيانات التطبيق' };
  }
  function cardItems(keys) {
    var K = W.MCQ_K || {}, S = W.SECTIONS || {}, M = W.SECMETA || {}, sectionNames = {}, out = [];
    (M.p || []).forEach(function (r) { if (r && r.length > 1) sectionNames[r[0]] = r[1]; });
    (keys || []).forEach(function (key) {
      var o = K[key];
      if (!o || !Array.isArray(o.s) || !Array.isArray(o.r)) return;
      var strings = o.s, rows = o.r, secs = S[key] || [];
      rows.forEach(function (r, i) {
        if (!r || r.length < 4) return;
        var q = strings[r[1]], answer = strings[r[2]];
        if (typeof q !== 'string' || typeof answer !== 'string' || !q.trim() || !answer.trim()) return;
        var wrong = Array.isArray(r[3]) ? r[3].map(function (j) { return strings[j]; }).filter(function (x) { return typeof x === 'string' && x.trim(); }) : [];
        var secId = secs[i * 2 + 1];
        out.push({ q: q, answer: answer, wrong: wrong, explain: (r[4] >= 0 && typeof strings[r[4]] === 'string') ? strings[r[4]] : '', source: (r[6] >= 0 && typeof strings[r[6]] === 'string') ? strings[r[6]] : '', details: (r.length > 7 && r[7] >= 0 && typeof strings[r[7]] === 'string') ? strings[r[7]] : '', meaning: (r.length > 8 && r[8] >= 0 && typeof strings[r[8]] === 'string') ? strings[r[8]] : '', sectionName: sectionNames[secId] || '', bank: key });
      });
    });
    return out;
  }
  function loadLocalFiles(paths, ready, done) {
    var todo = [], failed = [], active = 0, at = 0, finished = false;
    (paths || []).forEach(function (p) { if (!ready(p)) todo.push(p); });
    function pump() {
      if (finished) return;
      if (at >= todo.length && active === 0) { finished = true; done(failed); return; }
      while (active < 3 && at < todo.length) {
        (function (path) {
          active++;
          var sc = D.createElement('script'); sc.async = false; sc.src = path;
          sc.onload = function () { active--; if (!ready(path)) failed.push(path); pump(); };
          sc.onerror = function () { active--; failed.push(path); pump(); };
          D.body.appendChild(sc);
        })(todo[at++]);
      }
    }
    pump();
  }
  function loadCards(keys, cb) {
    W.MCQ_K = W.MCQ_K || {};
    loadLocalFiles((keys || []).map(function (k) { return 'data/q/' + k + '.js'; }), function (path) {
      var key = path.substring(path.lastIndexOf('/') + 1).replace(/\.js$/, '');
      return !!(W.MCQ_K && W.MCQ_K[key]);
    }, function (bad) { cb(cardItems(keys), bad && bad.length ? 'بعض ملفات البطاقات مش متاحة.' : ''); });
  }
  function loadHadith(cb) {
    W.__HAD = W.__HAD || {};
    var n = Math.max(1, Math.min(50, Number(W.__HAD_N) || 20)), paths = [], i;
    for (i = 0; i < n; i++) paths.push('data/hadith/h' + (i < 10 ? '0' : '') + i + '.js');
    loadLocalFiles(paths, function (path) {
      var m = /h(\d+)\.js$/.exec(path), ix = m ? +m[1] : -1;
      return ix >= 0 && Array.isArray(W.__HAD[ix]);
    }, function (bad) { cb(hadithItems(), bad && bad.length ? 'بعض ملفات الأحاديث مش متاحة.' : ''); });
  }
  function hadithItems() {
    var out = [], H = W.__HAD || {}, n = Math.max(1, Math.min(50, Number(W.__HAD_N) || 20));
    for (var i = 0; i < n; i++) {
      (H[i] || []).forEach(function (h, j) {
        if (h && typeof h.t === 'string' && h.t.trim()) out.push({ text: h.t, source: h.s || '', id: i + ':' + j });
      });
    }
    return out;
  }
  function matchChallenge(pairs, prompt, source) {
    if (!pairs || pairs.length < 2) return null;
    return { type: 'match', prompt: prompt || 'وصّل كل عنصر بالعنصر المطابق.', pairs: pairs, source: source || '' };
  }
  function sourceRefVerse(v) { return 'سورة ' + v.surahName + '، الآية ' + ar(v.ayah); }
  function makeVerseMemory(level) {
    var all = quranVerses(), out = [], n = roundCount(level);
    var candidates = all.filter(function (v) { return verseTokens(v.text).length >= 4 && v.text.length <= 230; });
    sample(candidates, n).forEach(function (v) {
      var choices = candidates.filter(function (x) { return x.surah === v.surah && normalize(x.text) !== normalize(v.text); });
      if (choices.length < 3) choices = candidates.filter(function (x) { return normalize(x.text) !== normalize(v.text); });
      var options = shuffle(uniqueStrings([v.text].concat(sample(choices.map(function (x) { return x.text; }), 3))));
      if (options.length >= 2) out.push({ type: 'memory', prompt: 'اختار الآية اللي حفظتها.', preview: v.text, options: options, answer: v.text, source: sourceRefVerse(v), explanation: v.text, previewSeconds: Math.max(3, 7 - Math.floor(level / 2)) });
    });
    return out;
  }
  function makeVerseGap(level) {
    var all = quranVerses().filter(function (v) { return verseTokens(v.text).length >= 5; }), out = [], n = roundCount(level);
    sample(all, n).forEach(function (v) {
      var words = verseTokens(v.text), ix = randomInt(words.length), answer = words[ix];
      var blank = v.text.replace(answer, 'ــــ');
      var distractors = verseTokens(v.text).concat(sample(all, 40).reduce(function (a, x) { return a.concat(verseTokens(x.text)); }, []));
      var options = chooseOptions(answer, distractors, 4);
      if (options.length >= 2) out.push({ type: 'choice', prompt: blank, options: options, answer: answer, explanation: v.text, source: sourceRefVerse(v) });
    });
    return out;
  }
  function makeVerseOrder(level) {
    var q = W.QTEXT && W.QTEXT.s || [], meta = W.QURAN_INDEX || [], wanted = Math.min(7, 3 + Math.floor((level - 1) / 2)), candidates = [];
    q.forEach(function (arr, si) { if (arr && arr.length >= wanted) candidates.push({ arr: arr, si: si }); });
    if (!candidates.length) return [];
    var c = candidates[randomInt(candidates.length)], start = randomInt(Math.max(1, c.arr.length - wanted + 1));
    var items = [], correct = [];
    for (var i = 0; i < wanted; i++) { items.push({ id: i, text: c.arr[start + i] }); correct.push(i); }
    var name = (meta[c.si] && meta[c.si].name) || (W.SURA_NAMES && W.SURA_NAMES[c.si]) || ('سورة ' + ar(c.si + 1));
    return [{ type: 'order', prompt: 'رتّب الآيات المتتابعة من النص، من غير ما تضيف أو تغيّر كلمة.', items: shuffle(items), correct: correct, source: 'سورة ' + name + '، الآيات ' + ar(start + 1) + ' إلى ' + ar(start + wanted) }];
  }
  function markFindChallenges(level) {
    var all = quranVerses(), marks = ['ّ', 'ْ', 'ٓ'], mark = marks[(level - 1) % marks.length], eligible = [];
    all.forEach(function (v) {
      var words = verseTokens(v.text), yes = words.filter(function (x) { return x.indexOf(mark) >= 0; }), no = words.filter(function (x) { return x.indexOf(mark) < 0; });
      if (yes.length && no.length >= 3) eligible.push({ verse: v, yes: yes, no: no });
    });
    return sample(eligible, roundCount(level)).map(function (x) {
      var answer = x.yes[randomInt(x.yes.length)], options = chooseOptions(answer, x.no, 4);
      return { type: 'choice', prompt: 'العلامة الظاهرة: «' + mark + '». اختار الكلمة اللي فيها العلامة داخل الآية.', clue: x.verse.text, options: options, answer: answer, explanation: 'المطلوب هو ملاحظة العلامة المكتوبة فقط، من غير حكم تجويد.', source: sourceRefVerse(x.verse) };
    });
  }
  function maddChallenges(level) {
    var words = [], all = quranVerses();
    all.forEach(function (v) { verseTokens(v.text).forEach(function (w) { words.push({ word: w, count: (w.match(/ٓ/g) || []).length, source: sourceRefVerse(v) }); }); });
    var out = [], attempts = 0;
    while (out.length < roundCount(level) && attempts++ < 150) {
      var a = words[randomInt(words.length)], b = words[randomInt(words.length)];
      if (!a || !b || normalize(a.word) === normalize(b.word) || a.count === b.count) continue;
      var correct = a.count > b.count ? a.word : b.word;
      out.push({ type: 'choice', prompt: 'أي الكلمتين فيها عدد أكبر من علامة «ٓ» المكتوبة؟ المقارنة شكلية فقط.', options: shuffle([a.word, b.word]), answer: correct, explanation: 'عدد العلامة المكتوبة في الكلمة المختارة: ' + ar(Math.max(a.count, b.count)) + '.', source: a.source + '، ' + b.source });
    }
    return out;
  }
  function waqfPathChallenges(level) {
    var all = quranVerses(), meta = W.QURAN_INDEX || [], out = [], n = roundCount(level);
    sample(all, n).forEach(function (v) {
      var correct = 'سورة ' + v.surahName + '، الآية ' + ar(v.ayah);
      var other = sample(all.filter(function (x) { return x.surah !== v.surah || x.ayah !== v.ayah; }), 15).map(function (x) { return 'سورة ' + x.surahName + '، الآية ' + ar(x.ayah); });
      var opts = chooseOptions(correct, other, 4);
      out.push({ type: 'choice', prompt: 'عند نهاية النص، اختار مرجعه الصحيح في المصحف.', clue: v.text, options: opts, answer: correct, source: 'فهرس المصحف داخل التطبيق' });
    });
    return out;
  }
  function mutSummary(s) {
    var t = String(s || '').split(/\n/), out = [];
    for (var i = 0; i < t.length; i++) {
      var line = t[i].trim();
      if (/^https?:\/\//i.test(line) || line.indexOf('شرح مرئي:') === 0) continue;
      if (line && out.join(' ').length < 260) out.push(line);
      if (out.join(' ').length > 220) break;
    }
    return out.join('\n').slice(0, 300);
  }
  function mutChallenges(level) {
    var sections = W.MUT_ALL && W.MUT_ALL.sections || [], cards = sections[0] && sections[0].cards || [];
    if (!cards.length) return [];
    var chosen = sample(cards.filter(function (x) { return x && x.f && x.b; }), Math.max(3, Math.min(6, 2 + Math.floor(level / 2))));
    var pairs = chosen.map(function (x, i) { return { id: String(i), left: x.f, right: mutSummary(x.b) }; }).filter(function (x) { return x.right; });
    var c = matchChallenge(pairs, 'وصّل اسم المجموعة بالنص والتفاصيل الخاصة بها من البيانات المحفوظة.', W.MUT_ALL.credit || 'بيانات المتشابهات الموجودة في التطبيق');
    return c ? [c] : [];
  }
  function surahMetaChallenges(level, meccanOnly) {
    var a = W.QURAN_INDEX || [], out = [], n = roundCount(level);
    if (!a.length) return out;
    sample(a, n).forEach(function (x, i) {
      var field = meccanOnly ? 'place' : ['n', 'ayat', 'place', 'part'][i % 4];
      var label = field === 'n' ? 'رقمها في المصحف' : field === 'ayat' ? 'عدد آياتها في الفهرس' : field === 'part' ? 'الجزء المذكور في الفهرس' : 'نوعها المسجل في الفهرس';
      var answer = String(x[field]);
      var others = a.filter(function (y) { return String(y[field]) !== answer; }).map(function (y) { return String(y[field]); });
      var opts = chooseOptions(answer, others, 4);
      out.push({ type: 'choice', prompt: 'سورة ' + x.name + ': ' + label + '؟', options: opts, answer: answer, source: 'فهرس السور في التطبيق' });
    });
    return out;
  }
  function flashChallenges(level) {
    var pool = quizEntries(), n = roundCount(level), out = [];
    sample(pool, n).forEach(function (q) { var x = quizChallenge(q, Math.max(6, 13 - level)); if (x) out.push(x); });
    return out;
  }
  function wordChallenge(level, clue) {
    var pool = wordEntries().filter(function (x) { var c = clusters(x.d); return c.length >= 4 && c.length <= (level < 5 ? 9 : 12); });
    var chosen = sample(pool, roundCount(level)), out = [];
    chosen.forEach(function (x) {
      var letters = clusters(x.d), ref = String(x.v).split(/\s+/)[0] || '';
      out.push({ type: 'letters', prompt: clue ? 'كوّن الكلمة التي يطابقها موضعها وعدد ورودها في بيانات الفهرس.' : 'كوّن الكلمة القرآنية من الحروف الظاهرة.', letters: shuffle(letters.map(function (c, i) { return { id: i, text: c }; })), answer: x.d, word: x.d, clue: clue ? 'عدد مرات ورودها في الفهرس: ' + ar(x.n || 0) : '', source: 'فهرس الكلمات، الموضع ' + ref.replace(/:/g, '، ') });
    });
    return out;
  }
  function cardChallenges(mode, level, cb) {
    var keys = ['cards_31'];
    loadCards(keys, function (items, err) {
      var re, predicate;
      if (mode === 'hijraQuiz') {
        re = /الهجرة النبوية|الهجرة إلى المدينة|هجرة النبي|هجرة الرسول|الغار|قباء|يثرب/;
        predicate = function (x) { return re.test(x.q + ' ' + x.answer); };
      } else if (mode === 'mosqueQuiz') {
        re = /المسجد النبوي|مسجد قباء|بناء المسجد النبوي|توسعة المسجد النبوي/;
        predicate = function (x) { return re.test(x.q + ' ' + x.answer); };
      } else if (mode === 'ghazwaQuiz') {
        re = /غزوة\s*(?:بدر|أحد|الخندق|خيبر|تبوك)|الخندق|خيبر|تبوك|بدر والخندق/;
        predicate = function (x) { return /غزوة\s*(?:بدر|أحد|الخندق|خيبر|تبوك)/.test(x.sectionName) || re.test(x.q + ' ' + x.answer); };
      } else if (mode === 'lineageQuiz') {
        predicate = function (x) { return /النسب والأسرة/.test(x.sectionName); };
      } else if (mode === 'caveQuiz') {
        re = /الغار|غار ثور|قباء|هجرة النبي|هجرة الرسول|يثرب/;
        predicate = function (x) { return re.test(x.q + ' ' + x.answer); };
      } else if (mode === 'narratorQuiz') {
        re = /راوي|رواة الحديث|روى|رواه/;
        predicate = function (x) { return /رواة الحديث/.test(x.sectionName) || re.test(x.q + ' ' + x.answer); };
      } else {
        predicate = function (x) { return /حديث|أحاديث وآثار|رواه|النبي/.test(x.sectionName + ' ' + x.q); };
      }
      var pool = items.filter(function (x) { return predicate(x) && x.wrong && x.wrong.length; });
      var out = [];
      sample(pool, roundCount(level)).forEach(function (x) { var c = questionFromCard(x); if (c) out.push(c); });
      if (mode === 'mosqueQuiz' && !out.length) {
        var q = quizEntries(function (x) { return /مسجد|قباء/.test(x.q); });
        sample(q, roundCount(level)).forEach(function (x) { var c = quizChallenge(x); if (c) out.push(c); });
      }
      cb(out, err);
    });
  }
  function seerahOrder(level) {
    var stories = W.QASAS || [], story = null;
    for (var i = 0; i < stories.length; i++) if (stories[i] && /محمد/.test(stories[i].title || '') && stories[i].body) { story = stories[i]; break; }
    if (!story) return [];
    var parts = String(story.body).split(/\n\s*\n/).filter(function (x) { return x.trim(); });
    if (parts.length < 3) return [];
    var len = Math.min(parts.length, 3 + Math.floor((level - 1) / 2));
    var start = (level - 1) % Math.max(1, parts.length - len + 1), items = [], correct = [];
    for (var j = 0; j < len; j++) { items.push({ id: j, text: parts[start + j] }); correct.push(j); }
    return [{ type: 'order', prompt: 'رتّب الفقرات كما جاءت في النص المحفوظ.', items: shuffle(items), correct: correct, source: story.title }];
  }
  function sahabaMatch(level) {
    var all = gameContent('match') || [];
    var chosen = all.filter(function (x) { return x && x.a && x.b; });
    var start = ((level - 1) * 3) % Math.max(1, chosen.length);
    var want = Math.min(3 + Math.floor((level - 1) / 2), 6), pairs = [];
    for (var i = 0; i < want && i < chosen.length; i++) { var x = chosen[(start + i) % chosen.length]; pairs.push({ id: String(i), left: x.a, right: x.b }); }
    var c = matchChallenge(pairs, 'وصّل كل اسم بالوصف الموجود معه في بيانات اللعبة.', 'بيانات اللعبة المحفوظة في التطبيق');
    return c ? [c] : [];
  }
  function hadithGapChallenges(level, pool) {
    var out = [], list = pool.filter(function (h) { return h.text.length > 45 && verseTokens(h.text).length >= 7; });
    sample(list, roundCount(level)).forEach(function (h) {
      var words = h.text.split(/\s+/).filter(isArabicWord);
      if (words.length < 5) return;
      var answer = words[randomInt(words.length)], blank = h.text.replace(answer, 'ــــ');
      var distract = words.concat(sample(list, 20).reduce(function (a, x) { return a.concat(x.text.split(/\s+/).filter(isArabicWord)); }, []));
      var opts = chooseOptions(answer, distract, 4);
      if (opts.length >= 2) out.push({ type: 'choice', prompt: blank, options: opts, answer: answer, explanation: h.text, source: h.source || 'بيانات الحديث في التطبيق' });
    });
    return out;
  }
  function hadithFortyChallenges(level, pool) {
    var list = uniqueStrings(pool.map(function (h) { return h.text; })).map(function (text) {
      for (var i = 0; i < pool.length; i++) if (pool[i].text === text) return pool[i];
      return null;
    }).filter(function (x) { return x && x.source; }).slice(0, 40);
    var start = (level - 1) * 4, batch = list.slice(start, start + 4);
    if (!batch.length) return [];
    var citations = uniqueStrings(list.map(function (x) { return x.source; }));
    return batch.map(function (h) {
      return { type: 'choice', prompt: h.text, options: chooseOptions(h.source, citations, 4), answer: h.source, source: 'بيانات الحديث المحفوظة في التطبيق' };
    });
  }
  function hadithQuestionChallenges(level, cb) {
    loadCards(['cards_28', 'cards_29', 'cards_30'], function (items) {
      var pool = items.filter(function (x) { return x.q && x.answer && (x.wrong || []).length; });
      var out = sample(pool, roundCount(level)).map(questionFromCard).filter(function (x) { return !!x; });
      cb(out);
    });
  }
  function hadithGradeChallenges(level) {
    var data = (W.DAIF || []).filter(function (x) { return x && x.text && x.grade && (x.source || x.reference); }), grades = uniqueStrings(data.map(function (x) { return x.grade; }));
    return sample(data, roundCount(level)).map(function (x) {
      return { type: 'choice', prompt: x.text, options: chooseOptions(x.grade, grades, Math.min(4, grades.length)), answer: x.grade, explanation: x.reason || '', source: [x.source, x.reference].filter(Boolean).join('، ') };
    });
  }
  function tasbeehChallenge(level) {
    var items = (W.ADHKAR || []).filter(function (x) { return x && x.t && Number(x.c) > 1; });
    if (!items.length) return [];
    var x = items[(level - 1) % items.length];
    return [{ type: 'tap', prompt: x.t, goal: Number(x.c), source: x.g || 'الأذكار المحفوظة في التطبيق' }];
  }
  function prepareChallenges(def, level, cb) {
    var out = [];
    try {
      if (def.mode === 'verseMemory') out = makeVerseMemory(level);
      else if (def.mode === 'verseGap') out = makeVerseGap(level);
      else if (def.mode === 'verseOrder') out = makeVerseOrder(level);
      else if (def.mode === 'tajweedMark') out = markFindChallenges(level);
      else if (def.mode === 'maddBalance') out = maddChallenges(level);
      else if (def.mode === 'waqfPath') out = waqfPathChallenges(level);
      else if (def.mode === 'mutashabih') out = mutChallenges(level);
      else if (def.mode === 'surahMap') out = surahMetaChallenges(level, false);
      else if (def.mode === 'flashQuiz') out = flashChallenges(level);
      else if (def.mode === 'buildWord') out = wordChallenge(level, false);
      else if (def.mode === 'hijraQuiz' || def.mode === 'mosqueQuiz' || def.mode === 'ghazwaQuiz' || def.mode === 'lineageQuiz' || def.mode === 'caveQuiz' || def.mode === 'narratorQuiz') { cardChallenges(def.mode, level, function (x) { cb(x || []); }); return; }
      else if (def.mode === 'seerahOrder') out = seerahOrder(level);
      else if (def.mode === 'sahabaMatch') out = sahabaMatch(level);
      else if (def.mode === 'meccanSurah') out = surahMetaChallenges(level, true);
      else if (def.mode === 'cipherWord') out = wordChallenge(level, true);
      else if (def.mode === 'hadithGap') { loadHadith(function (h) { cb(hadithGapChallenges(level, h)); }); return; }
      else if (def.mode === 'hadithGrade') out = hadithGradeChallenges(level);
      else if (def.mode === 'hadithQuestion') { hadithQuestionChallenges(level, function (x) { cb(x || []); }); return; }
      else if (def.mode === 'hadithForty') { loadHadith(function (h) { cb(hadithFortyChallenges(level, h)); }); return; }
      else if (def.mode === 'tasbeeh') out = tasbeehChallenge(level);
    } catch (e) { out = []; }
    cb(out || []);
  }

  function playChallenges(def, level, list, body, api, done) {
    var at = 0, right = 0, currentTimer = null;
    function next() {
      if (api.closed) return;
      if (currentTimer) { api.clearTimer(currentTimer); currentTimer = null; }
      if (at >= list.length) { done(right, list.length); return; }
      clear(body);
      var c = list[at];
      addText(body, 'div', 'g50a-muted', 'المستوى ' + ar(level) + ' · الجولة ' + ar(at + 1) + ' من ' + ar(list.length));
      var meter = node('div', 'g50a-meter'); var fill = node('i'); fill.style.width = Math.round((at / list.length) * 100) + '%'; meter.appendChild(fill); body.appendChild(meter);
      if (c.type === 'memory') renderMemory(c, body, api, function (ok) { if (ok) right++; at++; next(); });
      else if (c.type === 'order') renderOrder(c, body, function (ok) { if (ok) right++; at++; next(); });
      else if (c.type === 'letters') renderLetters(c, body, function (ok) { if (ok) right++; at++; next(); });
      else if (c.type === 'match') renderMatch(c, body, function (ok) { if (ok) right++; at++; next(); });
      else if (c.type === 'tap') renderTap(c, body, function (ok) { if (ok) right++; at++; next(); });
      else renderChoice(c, body, api, function (ok) { if (ok) right++; at++; next(); });
    }
    next();
  }
  function addClue(body, c) { if (c.clue) addText(body, 'div', 'g50a-preview', c.clue); }
  function addExplanation(body, c) {
    if (c.explanation) addText(body, 'div', 'g50a-muted', c.explanation);
    addSource(body, c.source);
  }
  function nextButton(body, done, ok) { addBtn(body, 'التالي', function () { done(!!ok); }, 'primary'); }
  function renderChoice(c, body, api, done) {
    addText(body, 'div', 'g50a-question', c.prompt || 'اختار الإجابة.');
    addClue(body, c);
    var status = node('div', 'g50a-status', c.timeLimit ? 'الوقت: ' + ar(c.timeLimit) + ' ثانية' : 'اختار إجابة واحدة.'); body.appendChild(status);
    var answered = false, buttons = [], seconds = Number(c.timeLimit) || 0, tick = null;
    function answer(value, selected) {
      if (answered) return;
      answered = true;
      if (tick) api.clearTimer(tick);
      var ok = value !== null && String(value) === String(c.answer);
      buttons.forEach(function (b) { b.disabled = true; if (String(b.__value) === String(c.answer)) b.classList.add('good'); });
      if (selected && !ok) selected.classList.add('bad');
      status.textContent = ok ? 'صح' : (value === null ? 'خلص الوقت' : 'الإجابة الصحيحة ظاهرة بالأخضر.');
      addExplanation(body, c);
      nextButton(body, done, ok);
    }
    (c.options || []).forEach(function (opt) {
      var b = addBtn(body, opt, function () { answer(opt, b); });
      b.__value = opt; buttons.push(b);
    });
    if (c.timeLimit) {
      tick = api.interval(function () {
        seconds--;
        if (seconds <= 0) answer(null, null);
        else status.textContent = 'الوقت: ' + ar(seconds) + ' ثانية';
      }, 1000);
    }
  }
  function renderMemory(c, body, api, done) {
    clear(body);
    addText(body, 'div', 'g50a-question', 'احفظ النص قبل ما يختفي.');
    var v = addText(body, 'div', 'g50a-preview', c.preview);
    var timer = addText(body, 'div', 'g50a-status', 'هيختفي بعد ' + ar(c.previewSeconds) + ' ثواني.');
    var left = c.previewSeconds;
    var id = api.interval(function () {
      left--;
      if (left <= 0) {
        api.clearTimer(id); clear(body);
        var copy = { type: 'choice', prompt: c.prompt, options: c.options, answer: c.answer, explanation: c.explanation, source: c.source };
        renderChoice(copy, body, api, done);
      } else timer.textContent = 'هيختفي بعد ' + ar(left) + ' ثواني.';
    }, 1000);
    api.onClose(function () { api.clearTimer(id); });
  }
  function renderOrder(c, body, done) {
    addText(body, 'div', 'g50a-question', c.prompt);
    addSource(body, c.source);
    var status = node('div', 'g50a-status', 'اختار العنصر اللي ييجي بعده.'); body.appendChild(status);
    var chosen = [], errors = 0, complete = false, wrap = node('div', 'g50a-row'); body.appendChild(wrap);
    function render() {
      clear(wrap);
      (c.items || []).forEach(function (item) {
        if (chosen.indexOf(item.id) >= 0) return;
        var b = addBtn(wrap, item.text, function () {
          if (complete) return;
          var ix = chosen.length;
          if (item.id === c.correct[ix]) {
            chosen.push(item.id); b.classList.add('good'); b.disabled = true;
            status.textContent = chosen.length === c.correct.length ? 'الترتيب كامل.' : 'صح، اختار اللي بعده.';
            if (chosen.length === c.correct.length) { complete = true; nextButton(body, done, errors === 0); }
          } else {
            errors++; b.classList.add('bad'); status.textContent = errors >= 3 ? 'اتعرض الترتيب من النص المحفوظ.' : 'مش ده الترتيب، جرّب اختيار تاني.';
            if (errors >= 3) {
              complete = true;
              addText(body, 'div', 'g50a-preview', (c.correct || []).map(function (id) { for (var j = 0; j < c.items.length; j++) if (c.items[j].id === id) return c.items[j].text; return ''; }).join('\n\n'));
              addExplanation(body, c); nextButton(body, done, false);
            } else apiTimeoutReset(b, status, function () { if (!complete) render(); });
          }
        });
      });
    }
    function apiTimeoutReset(b, statusEl, fn) { setTimeout(function () { if (!complete && b && b.parentNode) { b.classList.remove('bad'); fn(); } }, 550); }
    render();
  }
  function renderLetters(c, body, done) {
    addText(body, 'div', 'g50a-question', c.prompt);
    if (c.clue) addText(body, 'div', 'g50a-status', c.clue);
    var chosen = [], status = node('div', 'g50a-status', 'رتّب الحروف لتكوين الكلمة.'); body.appendChild(status);
    var chosenBox = node('div', 'g50a-wordtiles'); body.appendChild(chosenBox);
    var tiles = node('div', 'g50a-wordtiles'); body.appendChild(tiles);
    var answer = String(c.answer || '');
    function update() {
      clear(chosenBox); clear(tiles);
      chosen.forEach(function (item, ix) {
        addBtn(chosenBox, item.text, function () { chosen.splice(ix, 1); update(); }, 'ghost');
      });
      (c.letters || []).forEach(function (item) {
        if (chosen.some(function (x) { return x.id === item.id; })) return;
        addBtn(tiles, item.text, function () {
          chosen.push(item);
          if (chosen.length === c.letters.length) {
            var val = chosen.map(function (x) { return x.text; }).join('');
            if (normalize(val) === normalize(answer)) {
              status.textContent = 'صح، الكلمة هي ' + c.word + '.';
              addExplanation(body, c); nextButton(body, done, true);
            } else status.textContent = 'الترتيب مش مطابق. دوس على الحروف اللي فوق عشان تغيّر مكانها.';
          }
          update();
        });
      });
    }
    update();
    addSource(body, c.source);
  }
  function renderMatch(c, body, done) {
    addText(body, 'div', 'g50a-question', c.prompt);
    var status = node('div', 'g50a-status', 'اختار من العمود الأول، وبعدها المطابق من العمود التاني.'); body.appendChild(status);
    var left = node('div', 'g50a-columns'), right = node('div', 'g50a-columns'); body.appendChild(left); body.appendChild(right);
    var pairs = c.pairs || [], leftItems = shuffle(pairs.slice()), rightItems = shuffle(pairs.slice()), first = null, complete = {}, errors = 0;
    function draw() {
      clear(left); clear(right);
      leftItems.forEach(function (p) {
        if (complete[p.id]) return;
        var b = addBtn(left, p.left, function () { first = p.id; status.textContent = 'اختار المطابق في العمود التاني.'; draw(); b.classList.add('good'); });
        if (first === p.id) b.classList.add('good');
      });
      rightItems.forEach(function (p) {
        if (complete[p.id]) return;
        var b = addBtn(right, p.right, function () {
          if (first === null) { status.textContent = 'اختار الأول من العمود الشمال.'; return; }
          if (first === p.id) {
            complete[p.id] = true; first = null; status.textContent = 'اتوصّل صح.'; draw();
            if (Object.keys(complete).length === pairs.length) { status.textContent = 'كل العناصر اتوصلت.'; addSource(body, c.source); nextButton(body, done, errors === 0); }
          } else { errors++; status.textContent = 'مش المطابق. جرّب تاني.'; first = null; draw(); }
        });
      });
    }
    draw();
  }
  function renderTap(c, body, done) {
    addText(body, 'div', 'g50a-question', 'كرّر الذكر بالعدد الموجود معاه في بيانات التطبيق.');
    addText(body, 'div', 'g50a-preview', c.prompt);
    addSource(body, c.source);
    var count = 0, meter = node('div', 'g50a-status', '٠ من ' + ar(c.goal)); body.appendChild(meter);
    var b = node('button', 'g50a-bubble', 'سبّح'); b.type = 'button'; b.setAttribute('aria-label', 'فقاعة التسبيح'); body.appendChild(b);
    var doneOnce = false;
    b.addEventListener('click', function () {
      if (doneOnce) return;
      count++; meter.textContent = ar(count) + ' من ' + ar(c.goal);
      if (count >= c.goal) { doneOnce = true; b.disabled = true; meter.textContent = 'اكتمل العدد المسجل.'; nextButton(body, done, true); }
    });
  }

  function register() {
    var arr = W.__FT_FEATURES;
    if (!arr || typeof arr.push !== 'function') return false;
    DEFS.forEach(function (d) {
      var feature = { key: PREFIX + d.id, title: d.title, sub: d.sub, run: function () { openGame(d); } };
      var found = -1;
      for (var i = 0; i < arr.length; i++) if (arr[i] && arr[i].key === feature.key) { found = i; break; }
      if (found >= 0) arr[found] = feature; else arr.push(feature);
    });
    return true;
  }
  register();
  (function () {
    var tries = 0, id = setInterval(function () { if (register() || ++tries >= 80) clearInterval(id); }, 50);
    try { D.addEventListener('DOMContentLoaded', register); } catch (e) {}
    try { W.addEventListener('load', register); } catch (e) {}
  })();
  W.__G50A = { defs: DEFS, register: register };
})(window, document);
