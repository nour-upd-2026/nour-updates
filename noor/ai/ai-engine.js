/* ==========================================================================
   نور الإيمان — محرّك الذكاء الأوفلاين  (ai-engine.js)
   بحث ومطابقة واقتباس من محتوى التطبيق فقط، بدون نموذج لغوي وبدون نت.
   لا يولّد كلامًا في الدين: كل إجابة نص حرفي من المحتوى + مصدره،
   ولو مفيش دليل موثّق يقول «غير مذكور».
   ES5 — يشتغل في WebView قديم وفي Node للاختبار.
   ========================================================================== */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.NoorAI = factory();
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var VERSION = '1.0.0';

  /* ---------------------------------------------------------------- 1. تطبيع */
  var TASHKEEL = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g;
  var AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
  var STOP = {};

  ('من في على عن الى إلى الي الذي التي اللذان اللتان الذين اللاتي اللواتي هو هي هم هن انت أنت انا أنا نحن '
    + 'ما لا لم لن قد كان كانت يكون تكون هذا هذه ذلك تلك هؤلاء ثم أو او ان أن إن اذا إذا كل بعض غير بين '
    + 'عند لدى حيث كما لكن لكنه ولا وما فما وهو وهي فيه فيها به بها له لها منه منها عليه عليها اليه إليه '
    + 'قل قال قالت يقول تقول يا اي أي ايضا أيضا كيف لماذا هل').split(/\s+/).forEach(function (w) {
      STOP[w] = 1;
    });

  // تحويل الحروف لأشكالها القياسية: كل صور الألف والهمزة والياء والتاء المربوطة
  var MAP = {
    'أ': 'ا', 'إ': 'ا', 'آ': 'ا', 'ٱ': 'ا', 'ٲ': 'ا', 'ٳ': 'ا',
    'ى': 'ي', 'ی': 'ي', 'ئ': 'ي', 'ؤ': 'و', 'ة': 'ه', 'ﻻ': 'لا'
  };

  function normalize(s) {
    if (s === null || s === undefined) return '';
    s = String(s);
    s = s.replace(TASHKEEL, '');
    var out = '';
    for (var i = 0; i < s.length; i++) {
      var c = s.charAt(i);
      var d = AR_DIGITS.indexOf(c);
      if (d >= 0) { out += d; continue; }
      out += (MAP[c] || c);
    }
    out = out.replace(/[^\w\u0621-\u064A0-9]+/g, ' ');
    return out.replace(/\s+/g, ' ').trim().toLowerCase();
  }

  function tokens(s) {
    var t = normalize(s).split(' ');
    var out = [];
    for (var i = 0; i < t.length; i++) {
      var w = t[i];
      if (!w || w.length < 2) continue;
      if (STOP[w]) continue;
      out.push(w);
    }
    return out;
  }

  /* ------------------------------------------------- 2. السوابق واللواحق والجذر */
  var PREFIX = ['وال', 'بال', 'كال', 'فال', 'ال', 'لل', 'و', 'ف', 'ب', 'ك', 'ل', 'س'];
  var SUFFIX = ['ها', 'هم', 'هن', 'كما', 'كم', 'كن', 'نا', 'يه', 'يك', 'ه', 'ي', 'ات', 'ون', 'ين', 'ان', 'ت', 'ا', 'ة'];

  function stripAffixes(w) {
    var changed = true, guard = 0;
    while (changed && guard++ < 4) {
      changed = false;
      for (var i = 0; i < PREFIX.length; i++) {
        var p = PREFIX[i];
        if (w.length - p.length >= 3 && w.indexOf(p) === 0) { w = w.slice(p.length); changed = true; break; }
      }
    }
    guard = 0; changed = true;
    while (changed && guard++ < 4) {
      changed = false;
      for (var j = 0; j < SUFFIX.length; j++) {
        var s = SUFFIX[j];
        if (w.length - s.length >= 3 && w.lastIndexOf(s) === w.length - s.length) { w = w.slice(0, w.length - s.length); changed = true; break; }
      }
    }
    return w;
  }

  // جذر تقريبي: يشيل حروف العلة والتضعيف، ويرجّع 3 حروف لو أمكن
  function rootKey(w) {
    var s = w.replace(/[اوي]/g, '');
    s = s.replace(/(.)\1+/g, '$1');
    if (s.length >= 3) return s.slice(0, 3);
    return s.length ? s : w;
  }

  function stem(w) {
    var a = stripAffixes(w);
    return a.length >= 2 ? a : w;
  }

  /* --------------------------------------------- 3. قاموس العامية والمرادفات */
  var DIALECT = {
    'عايز': 'اريد', 'عاوز': 'اريد', 'عاوزة': 'اريد', 'فين': 'اين', 'امتى': 'متى', 'إمتى': 'متى',
    'ليه': 'لماذا', 'لبه': 'لماذا', 'ازاي': 'كيف', 'إزاي': 'كيف', 'مين': 'من', 'قد': 'كم', 'كام': 'كم',
    'بكرة': 'غدا', 'حاجة': 'شي', 'حجات': 'اشياء', 'كده': 'هكذا', 'دلوقتي': 'الان', 'دلوقت': 'الان',
    'برضه': 'ايضا', 'كمان': 'ايضا', 'خالص': 'تماما', 'زي': 'مثل', 'زيه': 'مثله', 'بعدين': 'ثم',
    'عشان': 'لاجل', 'علشان': 'لاجل', 'مش': 'ليس', 'مافيش': 'لا يوجد', 'مفيش': 'لا يوجد', 'طيب': 'حسن',
    'يبقى': 'يكون', 'هو ده': 'هذا', 'ده': 'هذا', 'دي': 'هذه', 'دول': 'هؤلاء', 'احكيلي': 'اخبرني',
    'قولي': 'اخبرني', 'قول': 'قل', 'وريني': 'ارني', 'عرفني': 'اخبرني', 'يعني': 'اي', 'ايه': 'ما',
    'إيه': 'ما', 'عنيه': 'عنه', 'فاكرة': 'تذكر', 'نفسي': 'ارغب', 'عاوزين': 'نريد', 'واخد': 'اخذ'
  };

  var SYNONYMS = {
    'صبر': ['احتساب', 'الصابرين', 'يصبر'],
    'رحمه': ['رافه', 'رحم', 'الرحمن'],
    'جنه': ['فردوس', 'نعيم', 'جنات'],
    'نار': ['جهنم', 'سعير', 'لظى', 'حطمه'],
    'شيطان': ['ابليس', 'وسواس', 'الشياطين'],
    'ملك': ['ملائكه', 'الملائكه'],
    'موت': ['وفاه', 'اجل', 'الملك'],
    'دعاء': ['دعا', 'نداء', 'سؤال'],
    'صدقه': ['انفاق', 'زكاه', 'خيرات'],
    'علم': ['معرفه', 'تعلم', 'فقه'],
    'توبه': ['استغفار', 'ندم', 'رجوع'],
    'صلاه': ['صلاوه', 'فرض', 'ركوع', 'سجود'],
    'زكاه': ['صدقه', 'انفاق'],
    'صوم': ['صيام', 'رمضان'],
    'حج': ['عمره', 'كعبه', 'مكه'],
    'نبي': ['رسول', 'الانبياء'],
    'قران': ['مصحف', 'كتاب الله', 'القران'],
    'حديث': ['سنه', 'روايه', 'الحديث'],
    'بر': ['احسان', 'تقوى'],
    'ذنب': ['خطيئه', 'معصيه', 'اثم'],
    'خوف': ['خشيه', 'رهبه', 'تقوى']
  };

  var QUESTION_WORDS = {
    'من': 'person', 'مين': 'person', 'متى': 'time', 'امتي': 'time', 'امتى': 'time', 'اين': 'place', 'فين': 'place',
    'كم': 'number', 'كام': 'number', 'قد': 'number', 'لماذا': 'reason', 'ليه': 'reason', 'كيف': 'way',
    'ازاي': 'way', 'هل': 'yesno', 'ما': 'what', 'ايه': 'what', 'ماذا': 'what'
  };

  function dialectize(word) {
    var n = normalize(word);
    if (DIALECT[word]) return DIALECT[word];
    if (DIALECT[n]) return DIALECT[n];
    return null;
  }

  /* ------------------------------------------------------------ 4. الأدوات */
  function levenshtein(a, b, max) {
    if (a === b) return 0;
    var la = a.length, lb = b.length;
    if (Math.abs(la - lb) > (max || 99)) return max || 99;
    var prev = [], cur = [], i, j;
    for (j = 0; j <= lb; j++) prev[j] = j;
    for (i = 1; i <= la; i++) {
      cur[0] = i;
      var best = cur[0];
      for (j = 1; j <= lb; j++) {
        var cost = a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1;
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
        if (cur[j] < best) best = cur[j];
      }
      if (max && best > max) return max + 1;
      prev = cur.slice();
    }
    return prev[lb];
  }

  function ngrams(w, n) {
    var out = [];
    for (var i = 0; i + n <= w.length; i++) out.push(w.substr(i, n));
    return out;
  }

  function hash32(s) {
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = (h * 16777619) >>> 0; }
    return h >>> 0;
  }

  function nowMs() { return (typeof Date !== 'undefined') ? Date.now() : 0; }

  /* -------------------------------------------------- 5. التقويم الهجري */
  // تحويل حسابي (خوارزمية الكويتي) — تقريبي بيوم واحد على الأكثر عن تقويم أم القرى
  function gregToHijri(y, m, d) {
    var jd = gregToJD(y, m, d);
    var l = jd - 1948440 + 10632;
    var n = Math.floor((l - 1) / 10631);
    l = l - 10631 * n + 354;
    var j = (Math.floor((10985 - l) / 5316)) * (Math.floor((50 * l) / 17719))
      + (Math.floor(l / 5670)) * (Math.floor((43 * l) / 15238));
    l = l - (Math.floor((30 - j) / 15)) * (Math.floor((17719 * j) / 50))
      - (Math.floor(j / 16)) * (Math.floor((15238 * j) / 43)) + 29;
    var hm = Math.floor((24 * l) / 709);
    var hd = l - Math.floor((709 * hm) / 24);
    var hy = 30 * n + j - 30;
    return { y: hy, m: hm, d: hd, note: 'تقويم حسابي تقريبي' };
  }

  function gregToJD(y, m, d) {
    if (m < 3) { y -= 1; m += 12; }
    var a = Math.floor(y / 100), b = 2 - a + Math.floor(a / 4);
    return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + b - 1524;
  }

  function hijriToGreg(hy, hm, hd) {
    var jd = Math.floor((11 * hy + 3) / 30) + 354 * hy + 30 * hm
      - Math.floor((hm - 1) / 2) + hd + 1948440 - 385;
    var l = jd + 68569;
    var n = Math.floor((4 * l) / 146097);
    l = l - Math.floor((146097 * n + 3) / 4);
    var i = Math.floor((4000 * (l + 1)) / 1461001);
    l = l - Math.floor((1461 * i) / 4) + 31;
    var j = Math.floor((80 * l) / 2447);
    var d = l - Math.floor((2447 * j) / 80);
    l = Math.floor(j / 11);
    var m = j + 2 - 12 * l;
    var y = 100 * (n - 49) + i + l;
    return { y: y, m: m, d: d };
  }

  /* ----------------------------------------------- 6. بناء البيانات والفهرس */
  var state = {
    items: [],
    byId: {},
    df: {},          // احتياطي — بيتظبط في buildStart/reset
    termMap: {},     // مصطلح → رقم
    terms: [],       // رقم → مصطلح
    dfArr: null,     // Int32Array: عدد المستندات لكل مصطلح
    postStart: null, // Int32Array: بداية قائمة كل مصطلح
    flat: null,      // Int32Array: أزواج (رقم المستند، التكرار) مرتّبة
    roots: {},       // جذر → أرقام المصطلحات
    vocabFirst: {},  // أول حرف → كلمات (للتصحيح والإكمال)
    docLen: [],
    avgLen: 1,
    vocab: {},       // كلمة مطبّعة → عدد الظهور (للإكمال والتصحيح)
    ngram: {},       // bigram → [كلمات]
    entities: {},    // كيان → [docIdx]
    tagNames: {},    // أسماء ووسوم معروفة (للتعرف على الشخصيات)
    built: false,
    dirty: true,
    lastBuild: null,
    lite: false,
    settings: { maxResults: 20, minConfidence: 0.40 }
  };

  function reset() {
    state.items = []; state.byId = {}; state.df = {}; state.postings = {};
    state.docLen = []; state.vocab = {}; state.ngram = {}; state.entities = {}; state.tagNames = {}; state.built = false; state.dirty = true; state.lastBuild = null;
  }

  function addItem(it) {
    state.dirty = true;
    var id = it.id || ('i' + (state.items.length + 1));
    var rec = {
      id: id,
      title: it.title || '',
      body: it.body || it.text || '',
      section: it.section || '',
      type: it.type || '',           // ايه / حديث / قصه / دعاء / معلومه ...
      source: it.source || '',
      date: it.date || '',           // ISO أو هجري
      tags: it.tags || [],
      raw: it
    };
    state.byId[id] = state.items.length;
    state.items.push(rec);
    return id;
  }

  // ---------- بناء الفهرس على مراحل (يقدر يشتغل متقطع على الجهاز الضعيف) ----------
  var BS = null;

  function buildStart() {
    var N = state.items.length;
    BS = { N: N, phase: 1, i: 0, stemMemo: Object.create(null), normCache: new Array(N), totalLen: 0, totalPairs: 0 };
    state.termMap = {}; state.terms = []; state.dfArr = [];
    state.postStart = null; state.flat = null; state.roots = {};
    state.docLen = new Int32Array(N);
    state.vocab = {}; state.vocabFirst = {}; state.ngram = {};
    state.entities = {}; state.tagNames = {};
    state.built = false;
  }

  function stemW(w) {
    var v = BS.stemMemo[w];
    if (v === undefined) { v = stem(w); BS.stemMemo[w] = v; }
    return v;
  }

  function buildDoc1(i) {
    var rec = state.items[i];
    var nt = normalize(rec.title + ' ' + rec.body + ' ' + rec.section + ' ' + rec.tags.join(' '));
    BS.normCache[i] = nt;
    var toks = nt ? nt.split(' ') : [];
    var tf = Object.create(null);
    var len = 0;
    for (var j = 0; j < toks.length; j++) {
      var w = toks[j];
      if (!w || w.length < 2 || STOP[w]) continue;
      len++;
      state.vocab[w] = (state.vocab[w] || 0) + 1;
      var st = stemW(w);
      tf[st] = (tf[st] || 0) + 1;
    }
    for (var k in tf) {
      var id = state.termMap[k];
      if (id === undefined) {
        id = state.terms.length;
        state.termMap[k] = id;
        state.terms.push(k);
        state.dfArr.push(0);
      }
      state.dfArr[id]++;
      BS.totalPairs++;
    }
    state.docLen[i] = len;
    BS.totalLen += len;
    if (rec.section) {
      if (!state.entities[rec.section]) state.entities[rec.section] = [];
      state.entities[rec.section].push(i);
    }
    for (var tg = 0; tg < (rec.tags || []).length; tg++) {
      if (rec.tags[tg]) state.tagNames[rec.tags[tg]] = 1;
    }
  }

  function buildAlloc() {
    var T = state.terms.length, i;
    var start = new Int32Array(T + 1);
    var acc = 0;
    for (i = 0; i < T; i++) { start[i] = acc; acc += state.dfArr[i]; }
    start[T] = acc;
    state.flat = new Int32Array(acc * 2);
    state.postStart = start;
    BS.cursor = new Int32Array(T);
    for (i = 0; i < T; i++) BS.cursor[i] = start[i];
    BS.phase = 2;
    BS.i = 0;
  }

  function buildDoc2(i) {
    var nt = BS.normCache[i] || '';
    var toks = nt ? nt.split(' ') : [];
    var tf = Object.create(null);
    for (var j = 0; j < toks.length; j++) {
      var w = toks[j];
      if (!w || w.length < 2 || STOP[w]) continue;
      var st = stemW(w);
      tf[st] = (tf[st] || 0) + 1;
    }
    for (var k in tf) {
      var id = state.termMap[k];
      if (id === undefined) continue;
      var pos = BS.cursor[id]++;
      state.flat[pos * 2] = i;
      state.flat[pos * 2 + 1] = tf[k];
    }
  }

  function buildFinish() {
    var T = state.terms.length, i;
    state.avgLen = BS.N ? BS.totalLen / BS.N : 1;
    for (i = 0; i < T; i++) {
      var rk = rootKey(state.terms[i]);
      if (!state.roots[rk]) state.roots[rk] = [];
      if (state.roots[rk].length < 40) state.roots[rk].push(i);
    }
    for (var v in state.vocab) {
      var c = v.charAt(0);
      if (!state.vocabFirst[c]) state.vocabFirst[c] = [];
      if (state.vocabFirst[c].length < 6000) state.vocabFirst[c].push(v);
    }
    if (!state.lite) {
      var ngCount = 0;
      for (var w2 in state.vocab) {
        if (ngCount > 60000) break;
        if (state.vocab[w2] < 3 || w2.length < 5) continue;
        var gs = ngrams(w2, 2);
        for (var g = 0; g < gs.length; g++) {
          if (!state.ngram[gs[g]]) { state.ngram[gs[g]] = []; ngCount++; }
          if (state.ngram[gs[g]].length < 60) state.ngram[gs[g]].push(w2);
        }
      }
    }
    BS.normCache = null;
    BS.stemMemo = null;
    state.built = true;
    BS.phase = 3;
  }

  function buildRun(count) {
    var done = 0;
    while (done < count && BS.phase < 3) {
      if (BS.phase === 1) {
        if (BS.i >= BS.N) { buildAlloc(); continue; }
        buildDoc1(BS.i); BS.i++; done++;
      } else if (BS.phase === 2) {
        if (BS.i >= BS.N) { buildFinish(); continue; }
        buildDoc2(BS.i); BS.i++; done++;
      }
    }
    return BS.phase >= 3;
  }

  function buildIndex(onProgress) {
    if (state.built && !state.dirty && state.lastBuild) {
      if (onProgress) onProgress(state.items.length, state.items.length);
      return state.lastBuild;
    }
    var t0 = nowMs();
    buildStart();
    var N = state.items.length;
    var step = Math.max(2000, Math.floor(N / 8));
    while (!buildRun(step)) { if (onProgress) onProgress(BS.i, N); }
    if (onProgress) onProgress(N, N);
    tfCache = {};
    var out = { docs: N, terms: state.terms.length, pairs: BS ? BS.totalPairs : 0,
                vocab: Object.keys(state.vocab).length, ms: nowMs() - t0 };
    state.lastBuild = out; state.dirty = false;
    return out;
  }

  // نفس البناء بس على دفعات من غير تجميد الواجهة (للجهاز الضعيف)
  function buildIndexAsync(done, opts) {
    opts = opts || {};
    var batch = opts.batch || 3000;
    var t0 = nowMs();
    buildStart();
    function step() {
      var finished = buildRun(batch);
      if (opts.onProgress) opts.onProgress(BS.i, BS.N);
      if (!finished) {
        if (typeof setTimeout === 'function') setTimeout(step, 0); else step();
      } else {
        tfCache = {};
        state.lastBuild = { docs: BS.N, ms: nowMs() - t0 };
        state.dirty = false;
        if (done) done(state.lastBuild);
      }
    }
    step();
  }

  /* ---- وصول سريع للفهرس المسطّح ---- */
  function termIdOf(t) {
    var id = state.termMap[t];
    return (id === undefined) ? -1 : id;
  }
  function dfOf(t) {
    var id = termIdOf(t);
    return id < 0 ? 0 : state.dfArr[id];
  }
  function termTf(t, docIdx) {
    var id = termIdOf(t);
    if (id < 0 || !state.flat) return 0;
    var lo = state.postStart[id], hi = state.postStart[id + 1] - 1;
    var flat = state.flat;
    while (lo <= hi) {
      var mid = (lo + hi) >> 1;
      var d = flat[mid * 2];
      if (d === docIdx) return flat[mid * 2 + 1];
      if (d < docIdx) lo = mid + 1; else hi = mid - 1;
    }
    return 0;
  }
  function postRange(t) {
    var id = termIdOf(t);
    if (id < 0) return null;
    return [state.postStart[id], state.postStart[id + 1]];
  }

  /* ------------------------------------------------- 7. فهم السؤال */
  function understand(q) {
    var raw = String(q || '');
    var nq = normalize(raw);
    var words = nq.split(' ').filter(function (x) { return x; });
    var quoted = [], minus = [], plain = [], extra = [], negations = [], qtype = '', dialectHits = [], typeHint = '';

    var m, re = /"([^"]+)"/g;
    while ((m = re.exec(raw))) { quoted.push(normalize(m[1])); }
    var reAr = /«([^»]+)»/g;
    while ((m = reAr.exec(raw))) { quoted.push(normalize(m[1])); }

    var rawWords = raw.split(/\s+/);
    for (var rw = 0; rw < rawWords.length; rw++) {
      if (rawWords[rw].charAt(0) === '-' && rawWords[rw].length > 1) minus.push(stem(normalize(rawWords[rw].slice(1))));
    }
    var hasOr = /(\sأو\s|\sاو\s|\sor\s)/i.test(raw);
    var hasNot = /(\sليس\s|\sمش\s|\snot\s)/i.test(raw);

    var TYPE_HINT = { 'ايه': 'ايه', 'ايات': 'ايه', 'حديث': 'حديث', 'احاديث': 'حديث', 'قصه': 'قصه', 'قصص': 'قصه', 'دعاء': 'دعاء', 'ادعيه': 'دعاء' };
    var typeHint = '';
    for (var i = 0; i < words.length; i++) {
      var w = words[i];
      if (w.charAt(0) === '-' && w.length > 1) { minus.push(stem(w.slice(1))); continue; }
      if (QUESTION_WORDS[w] && !qtype) { qtype = QUESTION_WORDS[w]; continue; }
      var rawW = rawWords[i] || '';
      var hasHamza = /[آأإٱ]/.test(rawW);
      var d = hasHamza ? null : dialectize(w);
      if (d) {
        dialectHits.push(w + ' → ' + d);
        w = normalize(d);
        if (QUESTION_WORDS[w] && !qtype) { qtype = QUESTION_WORDS[w]; continue; }
      }
      if (STOP[w]) continue;
      if (TYPE_HINT[w] && words.length > 1) { typeHint = TYPE_HINT[w]; continue; }
      if (/^[a-z]{3,}$/.test(w)) {
        var ar = englishLookup(w);
        if (ar) { plain.push(stem(normalize(ar))); }
        continue;   // كلمة إنجليزية مش معروفة: تتجاهل بدل ما تخرّب البحث
      }
      plain.push(stem(w));
      var syn = SYNONYMS[w] || SYNONYMS[stem(w)];
      if (syn) for (var s2 = 0; s2 < syn.length; s2++) extra.push(stem(normalize(syn[s2])));
      if (hasNot && /^(الا|غير|بدون)$/.test(w)) negations.push(w);
    }
    if (!qtype) qtype = 'what';
    var primary = uniq(plain);
    return {
      raw: raw, normalized: nq, terms: primary,
      synonyms: uniq(extra).filter(function (x) { return primary.indexOf(x) < 0; }),
      quoted: uniq(quoted), minus: uniq(minus), typeHint: typeHint,
      qtype: qtype, dialect: dialectHits, hasOr: hasOr, hasNot: hasNot,
      entity: guessEntity(raw)
    };
  }

  function uniq(a) {
    var seen = {}, out = [];
    for (var i = 0; i < a.length; i++) { if (a[i] && !seen[a[i]]) { seen[a[i]] = 1; out.push(a[i]); } }
    return out;
  }

  function guessEntity(raw) {
    var n = normalize(raw);
    var best = '', bestLen = 0, e, ne;
    for (e in state.entities) {
      ne = normalize(e);
      if (ne.length >= 3 && n.indexOf(ne) >= 0 && ne.length > bestLen) { best = e; bestLen = ne.length; }
    }
    for (e in (state.tagNames || {})) {
      ne = normalize(e);
      if (ne.length >= 3 && n.indexOf(ne) >= 0 && ne.length > bestLen) { best = e; bestLen = ne.length; }
    }
    return best;
  }

  /* -------------------------------------------- 8. البحث (BM25 + عبارة + قرب) */
  function scoreDoc(docIdx, q, ctx) {
    var rec = state.items[docIdx];
    var score = 0, matched = 0, i, hits = {};
    var k1 = 1.2, b = 0.75;
    var dl = state.docLen[docIdx] || 1;
    var N = state.items.length || 1;

    for (i = 0; i < q.terms.length; i++) {
      var t = q.terms[i];
      var tf = termTf(t, docIdx);
      if (!tf) tf = termTf('#' + rootKey(t), docIdx);
      if (!tf) continue;
      matched++; hits[t] = 1;
      var df = state.df[t] || 1;
      var idf = Math.log(1 + (N - df + 0.5) / (df + 0.5));
      score += idf * (tf * (k1 + 1)) / (tf + k1 * (1 - b + b * dl / state.avgLen));
    }
    if (!matched) return { score: 0, matched: 0, hits: hits };

    if (!ctx) return { score: score, matched: matched, hits: hits };
    score += boostPassage(docIdx, q, rec);
    return { score: score, matched: matched, hits: hits };
  }

  var tfCache = {};

  // الإضافات (عنوان/قسم/عبارة/قرب) — بتتحسب لأفضل ٨٠ نتيجة بس
  function boostPassage(docIdx, q, rec) {
    var score = 0, i;
    rec = rec || state.items[docIdx];
    var nTitle = normalize(rec.title), nSec = normalize(rec.section), nBody = normalize(rec.body);
    for (i = 0; i < q.terms.length; i++) {
      var t = q.terms[i];
      if (nTitle.indexOf(t) >= 0) score += 3.2;
      if (nSec.indexOf(t) >= 0) score += 1.1;
      if (nBody.indexOf(t) >= 0) score += 0.4;
    }
    for (i = 0; i < q.quoted.length; i++) {
      if (nBody.indexOf(q.quoted[i]) >= 0 || nTitle.indexOf(q.quoted[i]) >= 0) score += 6;
    }
    return score;
  }

  function proximityScore(docIdx, terms, win) {
    var rec = state.items[docIdx];
    var toks = tokens(rec.title + ' ' + rec.body);
    var pos = {};
    for (var i = 0; i < toks.length; i++) {
      var s = stem(toks[i]);
      if (!pos[s]) pos[s] = [];
      pos[s].push(i);
    }
    var best = 0;
    for (var t = 0; t < terms.length; t++) {
      var a = pos[terms[t]];
      if (!a) continue;
      for (var j = 0; j < terms.length; j++) {
        if (j === t) continue;
        var bb = pos[terms[j]];
        if (!bb) continue;
        for (var x = 0; x < a.length; x++) for (var y = 0; y < bb.length; y++) {
          var d = Math.abs(a[x] - bb[y]);
          if (d <= win) best = Math.max(best, 1 - d / win);
        }
      }
    }
    return best;
  }

  function search(query, opts) {
    opts = opts || {};
    var q = (typeof query === 'string') ? understand(query) : query;
    var t0 = nowMs();
    var results = [];
    if (!state.built) return { query: q, results: [], tookMs: 0, found: false, reason: 'الفهرس لسه ما اتبناش' };
    if (!q.terms.length && !q.quoted.length && !q.synonyms.length) {
      return { query: q, results: [], found: false, reason: 'اكتب كلمة أو سؤال' };
    }

    var cand = {}, i, j;
    var N = state.items.length || 1;
    var commonCap = Math.max(1500, Math.floor(N * 0.06));
    var MAX_CAND = 6000;
    function consider(term, allowCommon) {
      var r = postRange(term);
      if (!r) return 0;
      var df = r[1] - r[0];
      if (!allowCommon && df > commonCap) return 0;
      var step = df > MAX_CAND ? Math.ceil(df / MAX_CAND) : 1;
      for (var p = r[0]; p < r[1]; p += step) cand[state.flat[p * 2]] = 1;
      return df;
    }
    // الكلمات الأندر بس هي اللي بتحدد المرشحين (توفير وقت على المحتوى الكبير)
    var qterms = [];
    for (i = 0; i < q.terms.length; i++) {
      var d0 = dfOf(q.terms[i]);
      if (!d0) {
        var rootIds = state.roots[rootKey(q.terms[i])] || [];
        for (var ri = 0; ri < rootIds.length && ri < 4; ri++) {
          var rt = state.terms[rootIds[ri]];
          qterms.push([rt, state.dfArr[rootIds[ri]]]);
        }
        continue;
      }
      qterms.push([q.terms[i], d0]);
    }
    qterms.sort(function (a, b) { return a[1] - b[1]; });
    var used = 0;
    for (i = 0; i < qterms.length && used < 3; i++) {
      if (consider(qterms[i][0], false)) used++;
    }
    if (!used) for (i = 0; i < qterms.length && i < 3; i++) consider(qterms[i][0], true);
    for (i = 0; i < (q.synonyms || []).length && used < 3; i++) consider(q.synonyms[i], false);
    for (i = 0; i < q.quoted.length; i++) {
      var qt = tokens(q.quoted[i]);
      for (j = 0; j < qt.length; j++) consider(stem(qt[j]), false);
    }
    var corrections = [];
    if (!Object.keys(cand).length && !state.lite) {
      for (i = 0; i < q.terms.length; i++) {
        var fix = correctWord(q.terms[i]);
        if (fix) { corrections.push(q.terms[i] + ' -> ' + fix); consider(fix); }
      }
    }

    var typeWanted = opts.type || q.typeHint || '';
    var sectionWanted = opts.section || '';

    // مرحلة ١: ترتيب سريع بدون قرب الكلمات
    var scored = [];
    for (var dk in cand) {
      var di = parseInt(dk, 10);
      var rec0 = state.items[di];
      if (typeWanted && rec0.type !== typeWanted) continue;
      if (sectionWanted && normalize(rec0.section) !== normalize(sectionWanted)) continue;
      var s0 = scoreDoc(di, q, null);
      if (!s0.score) continue;
      scored.push({ idx: di, score: s0.score, matched: s0.matched, hits: s0.hits });
    }
    scored.sort(function (a, b) { return b.score - a.score; });
    var pool = scored.slice(0, 80);

    // مرحلة ٢: قرب الكلمات على أفضل ٨٠ بس (توفير وقت على جهاز ضعيف)
    for (i = 0; i < pool.length; i++) {
      pool[i].score += boostPassage(pool[i].idx, q);
      if (q.terms.length > 1) {
        var px = proximityScore(pool[i].idx, q.terms, 40);
        if (px > 0) pool[i].score += px * 1.8;
      }
    }
    pool.sort(function (a, b) { return b.score - a.score; });

    // استبعاد بعلامة ناقص
    if (q.minus.length) {
      pool = pool.filter(function (x) {
        var nt = normalize(state.items[x.idx].title + ' ' + state.items[x.idx].body);
        for (var k = 0; k < q.minus.length; k++) if (nt.indexOf(q.minus[k]) >= 0) return false;
        return true;
      });
    }

    var max = state.lite ? Math.min(opts.limit || 10, 10) : (opts.limit || state.settings.maxResults);
    pool = pool.slice(0, max);
    var top = pool.length ? pool[0].score : 0;

    for (i = 0; i < pool.length; i++) {
      var rec = state.items[pool[i].idx];
      var passage = bestPassage(rec, q);
      results.push({
        id: rec.id, title: rec.title, section: rec.section, type: rec.type, source: rec.source,
        date: rec.date, score: Math.round(pool[i].score * 100) / 100,
        confidence: Math.round(confidence(pool[i], top, q) * 100) / 100,
        quote: passage.text, why: passage.why
      });
    }

    var conf = results.length ? results[0].confidence : 0;
    var found = results.length > 0 && conf >= state.settings.minConfidence;
    var out = {
      query: q, results: results, found: found, confidence: conf,
      tookMs: nowMs() - t0, corrections: corrections,
      reason: found ? '' : (results.length ? 'أقرب نتايج ضعيفة — مش دليل كافي' : 'مفيش أي مطابقة في المحتوى')
    };
    if (!found) {
      out.nearest = nearestWords(q);
      out.suggested = suggestQuestions(q);
      if (!out.nearest.length && !out.suggested.length) {
        out.suggested = results.slice(0, 3).map(function (x) { return x.title; });
      }
    }
    return out;
  }

  function idf(term) {
    var N = state.items.length || 1;
    var df = dfOf(term);
    return Math.log(1 + (N - df + 0.5) / (df + 0.5));
  }

  function confidence(sc, top, q) {
    var terms = q.terms || [];
    if (!terms.length) return 0.5;
    var weights = [], maxIdf = 0, i;
    for (i = 0; i < terms.length; i++) { var w = idf(terms[i]); weights.push(w); if (w > maxIdf) maxIdf = w; }
    var coreTotal = 0, coreGot = 0, allTotal = 0, allGot = 0;
    for (i = 0; i < terms.length; i++) {
      var core = weights[i] >= 0.55 * maxIdf;
      var hit = !!(sc.hits && sc.hits[terms[i]]);
      allTotal += weights[i]; if (hit) allGot += weights[i];
      if (core) { coreTotal += weights[i]; if (hit) coreGot += weights[i]; }
    }
    var coreCov = coreTotal > 0 ? coreGot / coreTotal : 0;
    var allCov = allTotal > 0 ? allGot / allTotal : 0;
    var rel = top > 0 ? sc.score / top : 0;
    var conf = Math.max(0, Math.min(1, 0.60 * coreCov + 0.22 * allCov + 0.18 * rel));
    // أهم كلمة في السؤال لو مش موجودة، الإجابة مش دليل كافي مهما كانت قريبة
    var topIdx = 0;
    for (i = 1; i < terms.length; i++) if (weights[i] > weights[topIdx]) topIdx = i;
    if (!(sc.hits && sc.hits[terms[topIdx]])) conf = Math.min(conf, 0.30);
    return conf;
  }

  function bestPassage(rec, q) {
    var text = rec.body || rec.title;
    var sents = splitSentences(text);
    if (!sents.length) return { text: text.slice(0, 220), why: '' };
    var best = 0, bestScore = -1, hits = [];
    for (var i = 0; i < sents.length; i++) {
      var ns = normalize(sents[i]);
      var sc = 0, h = [];
      for (var j = 0; j < q.terms.length; j++) {
        if (ns.indexOf(q.terms[j]) >= 0) { sc += 1; h.push(q.terms[j]); }
      }
      if (sc > bestScore) { bestScore = sc; best = i; hits = h; }
    }
    var chosen = sents[best] || '';
    if (chosen.length < 60 && sents[best + 1]) chosen += ' ' + sents[best + 1];
    return { text: chosen.trim(), why: hits.length ? 'طابقت: ' + hits.join('، ') : 'أقرب مقطع' };
  }

  function splitSentences(t) {
    var s = String(t || '').replace(/\n+/g, '. ');
    var out = [], buf = '';
    for (var i = 0; i < s.length; i++) {
      var c = s.charAt(i);
      buf += c;
      if (c === '.' || c === '؟' || c === '!' || c === '۔' || c === '،' && buf.length > 140) {
        if (buf.trim().length > 1) out.push(buf.trim());
        buf = '';
      }
    }
    if (buf.trim().length > 1) out.push(buf.trim());
    return out;
  }

  function correctWord(w) {
    if (w.length < 3) return null;
    var best = null, bestD = 3;
    var bucket = state.vocabFirst[w.charAt(0)] || [];
    for (var i = 0; i < bucket.length; i++) {
      var v = bucket[i];
      if (Math.abs(v.length - w.length) > 2) continue;
      var d = levenshtein(w, v, 2);
      if (d < bestD) { bestD = d; best = v; if (d === 1) break; }
    }
    return best;
  }

  function nearestWords(q) {
    var out = [], seen = {};
    for (var i = 0; i < q.terms.length && out.length < 5; i++) {
      var t = q.terms[i], best = null, bestD = 99;
      if (state.vocab[t] || seen[t]) continue;   // الكلمة موجودة أصلًا في المحتوى
      var bucket2 = state.vocabFirst[t.charAt(0)] || [];
      for (var bi = 0; bi < bucket2.length; bi++) {
        var v = bucket2[bi];
        if (v === t || seen[v]) continue;
        if (Math.abs(v.length - t.length) > 2) continue;
        if (state.vocab[v] < 2) continue;
        var d = levenshtein(t, v, 3);
        if (d < bestD) { bestD = d; best = v; }
      }
      if (best) { out.push(best); seen[best] = 1; }
    }
    return out;
  }

  /* ============================================================ 9. الإجابة */
  // كل إجابة = نص حرفي من المحتوى + مصدره. مفيش توليد.
  function answer(query, opts) {
    var r = search(query, opts);
    if (!r.found) {
      return {
        found: false, text: 'غير مذكور في محتوى التطبيق.', results: r.results,
        nearest: r.nearest || [], suggested: r.suggested || [], confidence: r.confidence,
        why: r.reason, corrections: r.corrections || []
      };
    }
    var top = r.results[0];
    var item = state.items[state.byId[top.id]];
    return {
      found: true,
      text: top.quote,
      full: item.body,
      title: item.title,
      section: item.section,
      source: item.source,
      type: item.type,
      confidence: top.confidence,
      why: top.why,
      id: top.id,
      alternatives: r.results.slice(1, 6),
      corrections: r.corrections || []
    };
  }

  /* ================================================== 10. اقتراحات وإكمال */
  function suggest(prefix, limit) {
    var p = normalize(prefix);
    if (!p) return [];
    var out = [], i;
    for (var w in state.vocab) {
      if (w.indexOf(p) === 0) out.push([w, state.vocab[w]]);
    }
    // لو مفيش، جرّب الحروف الناقصة (bigram)
    if (!out.length && !state.lite && p.length >= 2) {
      var gs = ngrams(p, 2), pool = {};
      for (i = 0; i < gs.length; i++) {
        var cands = state.ngram[gs[i]] || [];
        for (var c = 0; c < cands.length; c++) pool[cands[c]] = 1;
      }
      for (var w2 in pool) if (w2.length > p.length && levenshtein(p, w2.slice(0, p.length), 1) <= 1) out.push([w2, state.vocab[w2]]);
    }
    out.sort(function (a, b) { return b[1] - a[1]; });
    return out.slice(0, limit || 8).map(function (x) { return x[0]; });
  }

  function suggestQuestions(q) {
    var out = [];
    var first = (q.terms[0] || '');
    if (!first) return out;
    var docIdxs = {};
    var r2 = postRange(first);
    if (r2) for (var i = r2[0]; i < r2[1] && i < r2[0] + 60; i++) docIdxs[state.flat[i * 2]] = 1;
    for (var d in docIdxs) {
      var rec = state.items[d];
      if (rec && rec.title && out.length < 5) out.push('إيه ' + rec.title + '؟');
    }
    return uniq(out);
  }

  /* ================================================== 11. العناصر المشابهة */
  function docVector(idx) {
    var rec = state.items[idx];
    var toks = tokens(rec.title + ' ' + rec.body + ' ' + rec.section);
    var v = {};
    for (var i = 0; i < toks.length; i++) { var s = stem(toks[i]); v[s] = (v[s] || 0) + 1; }
    return v;
  }

  function related(id, limit) {
    var idx = state.byId[id];
    if (idx === undefined) return [];
    var v = docVector(idx);
    var cands = {};
    for (var t in v) {
      var r1 = postRange(t);
      if (!r1) continue;
      for (var p = r1[0]; p < r1[1]; p++) {
        var d1 = state.flat[p * 2];
        if (d1 !== idx) cands[d1] = 1;
      }
    }
    var scored = [];
    for (var d in cands) {
      var w = docVector(parseInt(d, 10));
      var dot = 0, na = 0, nb = 0, k;
      for (k in v) { na += v[k] * v[k]; if (w[k]) dot += v[k] * w[k]; }
      for (k in w) nb += w[k] * w[k];
      var cos = dot / (Math.sqrt(na) * Math.sqrt(nb) || 1);
      scored.push({ id: state.items[d].id, title: state.items[d].title, score: Math.round(cos * 1000) / 1000 });
    }
    scored.sort(function (a, b) { return b.score - a.score; });
    return scored.slice(0, limit || 5);
  }

  /* ================================================== 12. الكيانات والملفات */
  function entityProfile(name) {
    var n = normalize(name);
    var hits = [];
    for (var i = 0; i < state.items.length; i++) {
      var rec = state.items[i];
      if (normalize(rec.title + ' ' + rec.body + ' ' + rec.section + ' ' + rec.tags.join(' ')).indexOf(n) >= 0) {
        hits.push({ id: rec.id, title: rec.title, section: rec.section, type: rec.type, date: rec.date });
      }
    }
    var bySection = {};
    for (var h = 0; h < hits.length; h++) bySection[hits[h].section] = (bySection[hits[h].section] || 0) + 1;
    return { name: name, count: hits.length, sections: bySection, items: hits.slice(0, 50) };
  }

  function entities(limit) {
    var out = [];
    for (var e in state.entities) out.push({ name: e, count: state.entities[e].length });
    out.sort(function (a, b) { return b.count - a.count; });
    return out.slice(0, limit || 40);
  }

  /* ================================================== 13. المقارنة */
  function compare(aId, bId) {
    var A = state.items[state.byId[aId]], B = state.items[state.byId[bId]];
    if (!A || !B) return null;
    var ta = uniq(tokens(A.body)), tb = uniq(tokens(B.body));
    var sa = {}, sb = {};
    ta.forEach(function (w) { sa[stem(w)] = 1; });
    tb.forEach(function (w) { sb[stem(w)] = 1; });
    var common = [], onlyA = [], onlyB = [];
    for (var k in sa) { if (sb[k]) common.push(k); else onlyA.push(k); }
    for (var k2 in sb) if (!sa[k2]) onlyB.push(k2);
    return {
      a: { id: A.id, title: A.title, source: A.source, len: A.body.length },
      b: { id: B.id, title: B.title, source: B.source, len: B.body.length },
      common: common.slice(0, 40), onlyA: onlyA.slice(0, 40), onlyB: onlyB.slice(0, 40),
      note: 'مقارنة كلمات فقط، بدون ترجيح'
    };
  }

  /* ================================================== 14. الخط الزمني */
  function parseDate(s) {
    if (!s) return null;
    var m = String(s).match(/(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (m) return { y: +m[1], m: +m[2], d: +m[3], cal: 'g' };
    m = String(s).match(/([٠-٩\d]{1,4})\s*هـ/);
    if (m) {
      var hy = String(m[1]).replace(/[٠-٩]/g, function (c) { return String(AR_DIGITS.indexOf(c)); });
      return { y: parseInt(hy, 10), m: 1, d: 1, cal: 'h' };
    }
    return null;
  }

  function timeline(opts) {
    opts = opts || {};
    var out = [];
    for (var i = 0; i < state.items.length; i++) {
      var rec = state.items[i];
      var d = parseDate(rec.date);
      if (!d) continue;
      var ord = d.cal === 'h' ? (hijriToGreg(d.y, d.m, d.d).y - 622) : d.y;
      out.push({ id: rec.id, title: rec.title, date: rec.date, order: ord, section: rec.section });
    }
    out.sort(function (a, b) { return a.order - b.order; });
    return out;
  }

  /* ================================================== 15. خريطة العلاقات */
  function graph(name, depth) {
    var n = normalize(name);
    var nodes = {}, edges = [];
    for (var i = 0; i < state.items.length; i++) {
      var rec = state.items[i];
      var text = normalize(rec.title + ' ' + rec.body);
      if (text.indexOf(n) < 0) continue;
      var cands = (rec.tags || []).slice();
      if (rec.section) cands.push(rec.section);
      for (var ci = 0; ci < cands.length; ci++) {
        var e = cands[ci];
        if (normalize(e) === n) continue;
        nodes[e] = (nodes[e] || 0) + 1;
        edges.push([name, e, rec.id]);
      }
      if (edges.length > 200) break;
    }
    var arr = [];
    for (var k in nodes) arr.push({ name: k, weight: nodes[k] });
    arr.sort(function (a, b) { return b.weight - a.weight; });
    return { center: name, neighbours: arr.slice(0, depth || 12), edges: edges.slice(0, 60) };
  }

  /* ================================================== 16. التلخيص الاستخراجي */
  function summarize(target, nLines) {
    var rec = typeof target === 'string' ? state.items[state.byId[target]] : target;
    if (!rec) return { lines: [], note: '' };
    var sents = splitSentences(rec.body);
    if (sents.length <= (nLines || 5)) return { lines: sents, note: 'النص كله قصير — معروض كامل' };
    var freq = {};
    var toks = tokens(rec.body);
    for (var i = 0; i < toks.length; i++) { var s = stem(toks[i]); freq[s] = (freq[s] || 0) + 1; }
    var scored = sents.map(function (sen, idx) {
      var ts = tokens(sen), sc = 0;
      for (var j = 0; j < ts.length; j++) sc += freq[stem(ts[j])] || 0;
      return { idx: idx, sen: sen, score: ts.length ? sc / Math.sqrt(ts.length) : 0 };
    });
    scored.sort(function (a, b) { return b.score - a.score; });
    var pick = scored.slice(0, nLines || 5).sort(function (a, b) { return a.idx - b.idx; });
    return { lines: pick.map(function (x) { return x.sen; }), note: 'جمل حرفية من النص، مش صياغة جديدة' };
  }

  /* ================================================== 17. توليد الأسئلة */
  function pickWords(rec, minLen) {
    var ts = tokens(rec.body);
    var seen = {}, out = [];
    for (var i = 0; i < ts.length; i++) {
      var w = ts[i];
      if (w.length < (minLen || 4) || seen[w]) continue;
      seen[w] = 1; out.push(w);
    }
    return out;
  }

  function distractors(rec, word, n) {
    var pool = [], seen = {};
    for (var i = 0; i < state.items.length; i++) {
      var r = state.items[i];
      if (r.section !== rec.section) continue;
      var ws = pickWords(r, word.length - 1);
      for (var j = 0; j < ws.length; j++) {
        if (ws[j] === word || seen[ws[j]]) continue;
        if (levenshtein(ws[j], word, 1) <= 1) continue; // مانع التشتيت شبه المطابق
        seen[ws[j]] = 1; pool.push(ws[j]);
      }
      if (pool.length > (n || 3) * 8) break;
    }
    return pool.slice(0, n || 3);
  }

  function makeQuestion(id, kind, rnd, depth) {
    depth = depth || 0;
    if (depth > 2) return null;   // منع التبديل اللانهائي بين الأنواع
    var rec = state.items[state.byId[id]];
    if (!rec) return null;
    var words = pickWords(rec, 5);
    if (!words.length) return null;
    var pick = words[Math.floor((rnd || Math.random)() * words.length)];
    var sents = splitSentences(rec.body);
    var sent = cleanQuestionText(sents[0] || rec.body);

    if (kind === 'tf') {
      if (sent.length < 25) return makeQuestion(id, 'fill', rnd, depth + 1);   // جملة قصيرة = سؤال سهل بلا معنى
      var other = distractors(rec, pick, 1)[0];
      var truth = !!(rnd || Math.random)() > 0.5;
      var statement = sent;
      if (!truth && other) statement = replaceWord(sent, pick, other);
      if (!truth && statement === sent) return makeQuestion(id, 'fill', rnd, depth + 1);
      return {
        kind: 'tf', id: rec.id, q: 'صح ولا غلط: «' + statement + '»',
        answer: truth ? 'صح' : 'غلط',
        options: ['صح', 'غلط'],
        explain: 'النص في المحتوى: «' + sent + '»' + (rec.source ? ' — ' + rec.source : '')
      };
    }
    if (kind === 'fill') {
      // لازم الكلمة تكون موجودة في الجملة نفسها، وإلا الفراغ مش بيتحط والسؤال بيبقى بلا معنى
      var inSent = null;
      for (var wi = 0; wi < words.length; wi++) {
        if (sent.indexOf(words[wi]) >= 0) { inSent = words[wi]; break; }
      }
      if (!inSent) {
        var sWords = sent.split(/\s+/).filter(function (w) { return w.replace(/[^\u0600-\u06FF]/g, '').length >= 4; });
        if (sWords.length) inSent = sWords[Math.floor((rnd || Math.random)() * sWords.length)];
      }
      if (inSent) {
        var blanked = replaceWord(sent, inSent, '______');
        if (blanked !== sent) {
          var opts = [inSent].concat(distractors(rec, inSent, 3));
          return {
            kind: 'fill', id: rec.id, q: blanked, answer: inSent, options: shuffle(opts, rnd),
            explain: 'من ' + (rec.source || rec.title)
          };
        }
      }
      return makeQuestion(id, 'mcq', rnd, depth + 1);
    }
    // mcq: مين/إيه اللي العنوان بتاعه كذا — الإجابة من العناوين، المشتتات من نفس القسم
    var titles = [];
    for (var i = 0; i < state.items.length && titles.length < 30; i++) {
      var r = state.items[i];
      if (r.section === rec.section && r.title && r.id !== rec.id) titles.push(r.title);
    }
    if (!titles.length) return makeQuestion(id, 'fill', rnd, depth + 1);
    var opts2 = [rec.title].concat(shuffle(titles, rnd).slice(0, 3));
    // نص السؤال: أول جزء من المتن، من غير ذيول المصدر والشرطات، وبحد ٨٠ حرف على كلمة كاملة
    var excerpt = String(rec.body || rec.title).split(/\s+—\s+/)[0].replace(/\s+/g, ' ').trim();
    // لو المتن بيبدأ بنفس العنوان، السؤال هيبقى سهل لدرجة مش مضحكة — نخلي العنوان هو الفراغ
    if (excerpt && excerpt.indexOf(rec.title) >= 0) {
      var q2 = excerpt.replace(rec.title, '______');
      // لو مفيش كلام حوالين العنوان، السؤال هيبقى «______» وبس — نحوله لصح/غلط
      if (q2.replace(/[_\s…،.:«»]/g, '').length < 12) return makeQuestion(id, 'tf', rnd, depth + 1);
      if (q2.length > 110) q2 = q2.slice(0, 110).replace(/\s+\S*$/, '') + '…';
      return {
        kind: 'mcq', id: rec.id, q: 'أكمل: «' + q2 + '»',
        answer: rec.title, options: shuffle(opts2, rnd),
        explain: 'المصدر: ' + (rec.source || rec.section || rec.title)
      };
    }
    if (excerpt.length > 80) excerpt = excerpt.slice(0, 80).replace(/\s+\S*$/, '') + '…';
    return {
      kind: 'mcq', id: rec.id,
      q: 'الكلام ده بيخص إيه؟ «' + excerpt + '»',
      answer: rec.title, options: shuffle(opts2, rnd),
      explain: 'المصدر: ' + (rec.source || rec.section || rec.title)
    };
  }

  // نشيل ذيول المصدر والشرطات من نص السؤال عشان ما يبقاش شكله غريب
  function cleanQuestionText(t) {
    var x = String(t || '').replace(/\s+—\s+(المصدر|المصدر:|معلومات التطبيق)[^—]*/g, '');
    x = x.split(/\s+—\s+/)[0];
    return x.replace(/\s+/g, ' ').trim();
  }

  function replaceWord(sent, word, withWhat) {
    var i = sent.indexOf(word);
    if (i < 0) return sent;
    return sent.slice(0, i) + withWhat + sent.slice(i + word.length);
  }

  function shuffle(a, rnd) {
    var r = rnd || Math.random;
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }

  function checkAnswer(q, given) {
    if (q.kind === 'mcq') {
      return { correct: normalize(given) === normalize(q.answer), expected: q.answer };
    }
    if (q.kind === 'tf') {
      return { correct: normalize(given) === normalize(q.answer), expected: q.answer };
    }
    var a = normalize(given), b = normalize(q.answer);
    if (!a) return { correct: false, expected: q.answer };
    var d = levenshtein(a, b, 3);
    return {
      correct: a === b || (d <= 1 && b.length > 4),
      expected: q.answer,
      distance: d,
      mark: diffMark(q.answer, given)
    };
  }

  // تسميع كتابي: يحدد موضع كل خطأ
  function diffMark(expected, given) {
    var e = expected.split(' '), g = normalize(given).split(' ');
    var out = [];
    for (var i = 0; i < e.length; i++) {
      var ok = g[i] && normalize(e[i]) === g[i];
      out.push({ word: e[i], ok: !!ok });
    }
    return out;
  }

  /* ================================================== 18. المراجعة المتباعدة */
  var SRS_KEY = 'noor_ai_srs';
  function srsLoad(store) {
    try { return JSON.parse((store || (typeof localStorage !== 'undefined' ? localStorage : {})).getItem(SRS_KEY) || '{}'); }
    catch (e) { return {}; }
  }
  function srsSave(store, data) {
    try { (store || localStorage).setItem(SRS_KEY, JSON.stringify(data)); } catch (e) {}
  }
  // SM-2 مبسط: grade 0 غلط، 1 صعب، 2 تمام، 3 سهل
  function srsGrade(card, grade, today) {
    var c = card || { reps: 0, ease: 2.5, interval: 0, due: today || 0 };
    var g = Math.max(0, Math.min(3, grade));
    if (g === 0) { c.reps = 0; c.interval = 1; c.ease = Math.max(1.3, c.ease - 0.2); }
    else {
      c.reps = (c.reps || 0) + 1;
      if (c.reps === 1) c.interval = 1;
      else if (c.reps === 2) c.interval = 3;
      else c.interval = Math.round(c.interval * (g === 3 ? c.ease + 0.15 : g === 1 ? Math.max(1.2, c.ease - 0.35) : c.ease));
      c.ease = Math.max(1.3, Math.min(2.9, c.ease + (g === 3 ? 0.1 : g === 1 ? -0.15 : 0)));
    }
    c.due = (today || 0) + c.interval;
    return c;
  }

  /* ================================================== 19. الإحصاء والتقارير */
  function stats() {
    var bySection = {}, byType = {};
    for (var i = 0; i < state.items.length; i++) {
      var r = state.items[i];
      bySection[r.section || 'بلا قسم'] = (bySection[r.section || 'بلا قسم'] || 0) + 1;
      byType[r.type || 'غير محدد'] = (byType[r.type || 'غير محدد'] || 0) + 1;
    }
    return { items: state.items.length, bySection: bySection, byType: byType, built: state.built };
  }

  // كشف التكرار: بصمات 5-كلمات (MinHash مبسط)
  function duplicates(threshold) {
    var sigs = [], i;
    for (i = 0; i < state.items.length; i++) {
      var toks = tokens(state.items[i].body);
      var sh = {};
      for (var j = 0; j + 5 <= toks.length; j++) sh[hash32(toks.slice(j, j + 5).join(' '))] = 1;
      sigs.push(Object.keys(sh));
    }
    var pairs = [], th = threshold || 0.6;
    for (i = 0; i < sigs.length; i++) {
      if (!sigs[i].length) continue;
      for (var k = i + 1; k < sigs.length && k < i + 400; k++) {
        if (!sigs[k].length) continue;
        var a = {}, common = 0;
        for (var x = 0; x < sigs[i].length; x++) a[sigs[i][x]] = 1;
        for (var y = 0; y < sigs[k].length; y++) if (a[sigs[k][y]]) common++;
        var jac = common / (sigs[i].length + sigs[k].length - common);
        if (jac >= th) pairs.push({ a: state.items[i].id, b: state.items[k].id, similarity: Math.round(jac * 100) / 100 });
      }
    }
    return pairs.slice(0, 100);
  }

  function missingSource() {
    var out = [];
    for (var i = 0; i < state.items.length; i++) {
      var r = state.items[i];
      if (!r.source && (r.type === 'ايه' || r.type === 'حديث' || r.type === 'قصه')) {
        out.push({ id: r.id, title: r.title, type: r.type });
      }
    }
    return out.slice(0, 200);
  }

  function numberConflicts() {
    var byTopic = {};
    for (var i = 0; i < state.items.length; i++) {
      var r = state.items[i];
      var nums = (r.body.match(/[0-9٠-٩]+/g) || []);
      if (!nums.length) continue;
      var key = normalize(r.title).split(' ').slice(0, 3).join(' ');
      if (!byTopic[key]) byTopic[key] = [];
      byTopic[key].push({ id: r.id, nums: uniq(nums.map(normalize)) });
    }
    var out = [];
    for (var k in byTopic) {
      var g = byTopic[k];
      if (g.length < 2) continue;
      var sig = g.map(function (x) { return x.nums.join(','); });
      if (uniq(sig).length > 1) out.push({ topic: k, items: g });
    }
    return out.slice(0, 50);
  }

  function coverage() {
    var out = [];
    for (var e in state.entities) {
      var idxs = state.entities[e];
      var withSource = 0;
      for (var i = 0; i < idxs.length; i++) if (state.items[idxs[i]].source) withSource++;
      out.push({ section: e, items: idxs.length, withSource: withSource, pct: Math.round(100 * withSource / idxs.length) });
    }
    out.sort(function (a, b) { return a.items - b.items; });
    return out;
  }

  // جودة القسم من 100: مصدر + طول معقول + مش تكرار
  function quality() {
    var bySec = {};
    for (var i = 0; i < state.items.length; i++) {
      var r = state.items[i], s = r.section || 'بلا قسم';
      if (!bySec[s]) bySec[s] = { n: 0, src: 0, short: 0, long: 0 };
      bySec[s].n++;
      if (r.source) bySec[s].src++;
      if (r.body.length < 40) bySec[s].short++;
      if (r.body.length > 1200) bySec[s].long++;
    }
    var out = [];
    for (var k in bySec) {
      var v = bySec[k];
      var score = 100 * (0.5 * (v.src / v.n) + 0.35 * (1 - v.short / v.n) + 0.15 * (1 - v.long / v.n));
      out.push({ section: k, items: v.n, score: Math.round(score) });
    }
    out.sort(function (a, b) { return a.score - b.score; });
    return out;
  }

  /* ================================================== 20. الاقتباس */
  function quoteCheck(text) {
    var toks = tokens(text);
    if (!toks.length) return { found: false, coverage: 0 };
    var cand = {};
    for (var i = 0; i < toks.length; i++) {
      var r0 = postRange(stem(toks[i]));
      if (!r0) continue;
      for (var p = r0[0]; p < r0[1] && p < r0[0] + 300; p++) {
        var d0 = state.flat[p * 2];
        cand[d0] = (cand[d0] || 0) + 1;
      }
    }
    var best = null, bestCov = 0;
    for (var d in cand) {
      var rec = state.items[d];
      var nt = normalize(rec.body);
      var hit = 0;
      for (var j = 0; j < toks.length; j++) if (nt.indexOf(stem(toks[j])) >= 0) hit++;
      var cov = hit / toks.length;
      if (cov > bestCov) { bestCov = cov; best = rec; }
    }
    return {
      found: bestCov >= 0.7,
      coverage: Math.round(bestCov * 100) / 100,
      item: best ? { id: best.id, title: best.title, source: best.source } : null
    };
  }

  /* ================================================== 21. حدود المعرفة */
  function boundaries() {
    var s = stats();
    return {
      can: ['بحث ومطابقة حرفية في محتوى التطبيق', 'اقتباس بمصدر', 'أسئلة من النص نفسه',
        'مراجعة متباعدة', 'مقارنة وتلخيص استخراجي', 'تقويم هجري وميلادي'],
      cannot: ['يولّد كلام في الدين', 'يفتي أو يحكم شرعًا', 'يفسّر أحلام', 'يترجم أو يشرح شرحًا حرًا',
        'يقرا صور أو خط', 'يشوف فيديو أو صوت غير محوّل لنص'],
      note: 'لو السؤال مش موجود في المحتوى، الرد: «غير مذكور» — ومش تخمين.',
      counts: s
    };
  }

  function setLite(on) { state.lite = !!on; if (state.built) buildIndex(); return state.lite; }
  function setOption(k, v) { state.settings[k] = v; }

  function hijri(dateStr) {
    var d = dateStr ? new Date(dateStr) : new Date();
    if (isNaN(d.getTime())) return null;
    return gregToHijri(d.getFullYear(), d.getMonth() + 1, d.getDate());
  }

  /* ============================================ 22. ذاكرة المتابعة والضمائر */
  var ctx = { lastEntity: '', lastTopic: '', lastId: '', turns: 0 };

  var PRONOUN = /^(هو|هي|هم|هن|ده|دي|دول|كمان|وبعده|وبعدها|واخواته|واخوته|اخوته|اخواته|طب|طيب|وبعدين|ثم|بقيه|باقي)$/;

  function resolveFollowUp(q) {
    var words = normalize(q).split(' ');
    var needs = false;
    for (var i = 0; i < words.length; i++) if (PRONOUN.test(words[i])) { needs = true; break; }
    if (!needs && words.length <= 3 && ctx.lastEntity) needs = true; // «وأخواته عملوا إيه؟» وأمثالها
    if (!needs || !ctx.lastEntity) return { text: q, used: false };
    var extra = (q.indexOf(ctx.lastEntity) >= 0) ? '' : (' ' + ctx.lastEntity);
    return { text: q + extra, used: true, entity: ctx.lastEntity };
  }

  function ask(q, opts) {
    var r = resolveFollowUp(q);
    var searchText = r.text;
    if (r.used && r.entity) {
      var ws = normalize(q).split(' ');
      var keep = [];
      for (var i = 0; i < ws.length; i++) {
        if (!ws[i]) continue;
        if (state.vocab[ws[i]] || state.termMap[stem(ws[i])] !== undefined) keep.push(ws[i]);
      }
      searchText = (r.entity + ' ' + keep.join(' ')).trim();
    }
    var res = answer(searchText, opts);
    if (res.found) {
      ctx.lastId = res.id;
      var itemRec = state.items[state.byId[res.id]];
      var fromItem = itemRec ? (guessEntity(itemRec.title + ' ' + (itemRec.tags || []).join(' ')) || guessEntity(itemRec.title)) : '';
      ctx.lastEntity = guessEntity(q || '') || fromItem || ctx.lastEntity;
      ctx.turns++;
    }
    res.followUp = r.used ? { entity: r.entity } : null;
    res.context = { lastEntity: ctx.lastEntity, lastId: ctx.lastId, turns: ctx.turns };
    return res;
  }

  function resetContext() { ctx = { lastEntity: '', lastTopic: '', lastId: '', turns: 0 }; }

  /* ============================================ 23. دفتر الغلطات ونقاط الضعف */
  var MISTAKES_KEY = 'noor_ai_mistakes';
  function recordAnswer(store, itemId, correct) {
    store = store || (typeof localStorage !== 'undefined' ? localStorage : null);
    if (!store) return null;
    var db = {};
    try { db = JSON.parse(store.getItem(MISTAKES_KEY) || '{}'); } catch (e) {}
    var k = String(itemId);
    if (!db[k]) db[k] = { ok: 0, no: 0, last: 0 };
    if (correct) db[k].ok++; else db[k].no++;
    db[k].last = Date.now();
    try { store.setItem(MISTAKES_KEY, JSON.stringify(db)); } catch (e) {}
    return db[k];
  }

  function weakSpots(store, limit) {
    store = store || (typeof localStorage !== 'undefined' ? localStorage : null);
    var db = {};
    if (store) { try { db = JSON.parse(store.getItem(MISTAKES_KEY) || '{}'); } catch (e) {} }
    var bySection = {};
    for (var id in db) {
      var rec = state.items[state.byId[id]];
      if (!rec) continue;
      var s = rec.section || 'بلا قسم';
      if (!bySection[s]) bySection[s] = { ok: 0, no: 0 };
      bySection[s].ok += db[id].ok;
      bySection[s].no += db[id].no;
    }
    var out = [];
    for (var k in bySection) {
      var v = bySection[k], total = v.ok + v.no;
      out.push({ section: k, ok: v.ok, no: v.no, accuracy: total ? Math.round(100 * v.ok / total) : 0, asked: total });
    }
    out.sort(function (a, b) { return a.accuracy - b.accuracy; });
    return out.slice(0, limit || 10);
  }

  /* ============================================ 24. الصعوبة ووقت القراءة */
  function difficulty(item) {
    var rec = (typeof item === 'string') ? state.items[state.byId[item]] : item;
    if (!rec) return null;
    var toks = tokens(rec.body);
    if (!toks.length) return { level: 1, minutes: 0, words: 0 };
    var rare = 0, longW = 0;
    for (var i = 0; i < toks.length; i++) {
      var f = state.vocab[toks[i]] || 0;
      if (f <= 2) rare++;
      if (toks[i].length > 7) longW++;
    }
    var rarePct = rare / toks.length, longPct = longW / toks.length;
    var level = 1 + Math.min(4, Math.round(rarePct * 6 + longPct * 4 + Math.min(2, toks.length / 120)));
    return {
      level: Math.max(1, Math.min(5, level)),
      words: toks.length,
      minutes: Math.max(1, Math.round(toks.length / 180 * 10) / 10),
      rarePct: Math.round(rarePct * 100) / 100
    };
  }

  function learningPath(section, limit) {
    var list = [];
    for (var i = 0; i < state.items.length; i++) {
      var r = state.items[i];
      if (section && normalize(r.section) !== normalize(section)) continue;
      var d = difficulty(r);
      if (d) list.push({ id: r.id, title: r.title, level: d.level, minutes: d.minutes });
    }
    list.sort(function (a, b) { return a.level - b.level || a.minutes - b.minutes; });
    return list.slice(0, limit || 15);
  }

  /* ============================================ 25. التصنيف التلقائي (Naive Bayes) */
  function classify(text) {
    var toks = tokens(text);
    if (!toks.length) return [];
    var bySec = {}, total = {}, secCount = {};
    var N = state.items.length;
    for (var i = 0; i < N; i++) {
      var r = state.items[i], s = r.section || 'بلا قسم';
      if (!bySec[s]) { bySec[s] = {}; total[s] = 0; secCount[s] = 0; }
      secCount[s]++;
      var t = tokens(r.title + ' ' + r.body);
      for (var j = 0; j < t.length; j++) {
        var st = stem(t[j]);
        bySec[s][st] = (bySec[s][st] || 0) + 1;
        total[s]++;
      }
    }
    var vocabSize = Object.keys(state.vocab).length || 1;
    var scores = [];
    for (var sec in bySec) {
      var logp = Math.log(secCount[sec] / N);
      for (var k = 0; k < toks.length; k++) {
        var w = stem(toks[k]);
        var c = bySec[sec][w] || 0;
        logp += Math.log((c + 1) / (total[sec] + vocabSize));
      }
      scores.push({ section: sec, score: logp });
    }
    scores.sort(function (a, b) { return b.score - a.score; });
    var best = scores[0] ? scores[0].score : 0;
    var exp = scores.map(function (s) { return { section: s.section, p: Math.exp(s.score - best) }; });
    var sum = exp.reduce(function (a, b) { return a + b.p; }, 0) || 1;
    return exp.slice(0, 5).map(function (x) { return { section: x.section, p: Math.round(1000 * x.p / sum) / 1000 }; });
  }

  /* ============================================ 26. الوسوم التلقائية */
  function autoTags(item, n) {
    var rec = (typeof item === 'string') ? state.items[state.byId[item]] : item;
    if (!rec) return [];
    var toks = tokens(rec.title + ' ' + rec.body), tf = {};
    for (var i = 0; i < toks.length; i++) { var s = stem(toks[i]); tf[s] = (tf[s] || 0) + 1; }
    var scored = [];
    for (var w in tf) {
      if (w.length < 3) continue;
      var df = dfOf(w) || 1;
      scored.push({ w: w, score: tf[w] * Math.log(1 + state.items.length / df) });
    }
    scored.sort(function (a, b) { return b.score - a.score; });
    return scored.slice(0, n || 6).map(function (x) { return x.w; });
  }

  /* ============================================ 27. البحث برقم مرجعي */
  var SURA = {
    'الفاتحة': 1, 'البقرة': 2, 'آل عمران': 3, 'النساء': 4, 'المائدة': 5, 'الأنعام': 6, 'الأعراف': 7,
    'الأنفال': 8, 'التوبة': 9, 'يونس': 10, 'هود': 11, 'يوسف': 12, 'الرعد': 13, 'إبراهيم': 14,
    'الحجر': 15, 'النحل': 16, 'الإسراء': 17, 'الكهف': 18, 'مريم': 19, 'طه': 20, 'الأنبياء': 21,
    'الحج': 22, 'المؤمنون': 23, 'النور': 24, 'الفرقان': 25, 'الشعراء': 26, 'النمل': 27, 'القصص': 28,
    'العنكبوت': 29, 'الروم': 30, 'لقمان': 31, 'السجدة': 32, 'الأحزاب': 33, 'سبأ': 34, 'فاطر': 35,
    'يس': 36, 'الصافات': 37, 'ص': 38, 'الزمر': 39, 'غافر': 40, 'فصلت': 41, 'الشورى': 42,
    'الزخرف': 43, 'الدخان': 44, 'الجاثية': 45, 'الأحقاف': 46, 'محمد': 47, 'الفتح': 48, 'الحجرات': 49,
    'ق': 50, 'الذاريات': 51, 'الطور': 52, 'النجم': 53, 'القمر': 54, 'الرحمن': 55, 'الواقعة': 56,
    'الحديد': 57, 'المجادلة': 58, 'الحشر': 59, 'الممتحنة': 60, 'الصف': 61, 'الجمعة': 62,
    'المنافقون': 63, 'التغابن': 64, 'الطلاق': 65, 'التحريم': 66, 'الملك': 67, 'القلم': 68,
    'الحاقة': 69, 'المعارج': 70, 'نوح': 71, 'الجن': 72, 'المزمل': 73, 'المدثر': 74, 'القيامة': 75,
    'الإنسان': 76, 'المرسلات': 77, 'النبأ': 78, 'النازعات': 79, 'عبس': 80, 'التكوير': 81,
    'الانفطار': 82, 'المطففين': 83, 'الانشقاق': 84, 'البروج': 85, 'الطارق': 86, 'الأعلى': 87,
    'الغاشية': 88, 'الفجر': 89, 'البلد': 90, 'الشمس': 91, 'الليل': 92, 'الضحى': 93, 'الشرح': 94,
    'التين': 95, 'العلق': 96, 'القدر': 97, 'البينة': 98, 'الزلزلة': 99, 'العاديات': 100,
    'القارعة': 101, 'التكاثر': 102, 'العصر': 103, 'الهمزة': 104, 'الفيل': 105, 'قريش': 106,
    'الماعون': 107, 'الكوثر': 108, 'الكافرون': 109, 'النصر': 110, 'المسد': 111, 'الإخلاص': 112,
    'الفلق': 113, 'الناس': 114
  };

  function referenceSearch(ref) {
    var n = normalize(ref);
    var out = [];
    // «البقرة 153» أو «سورة البقرة آية 153»
    for (var name in SURA) {
      var nn = normalize(name);
      if (n.indexOf(nn) >= 0) {
        var m = n.match(/(\d{1,3})/);
        for (var i = 0; i < state.items.length; i++) {
          var src = normalize(state.items[i].source || '');
          if (src.indexOf(nn) >= 0 && (!m || src.indexOf(m[1]) >= 0)) {
            out.push({ id: state.items[i].id, title: state.items[i].title, source: state.items[i].source });
          }
        }
      }
    }
    // رقم حديث مباشر
    if (!out.length) {
      var h = n.match(/(\d{2,5})/);
      if (h) {
        for (var j = 0; j < state.items.length; j++) {
          if (normalize(state.items[j].source).indexOf(h[1]) >= 0) {
            out.push({ id: state.items[j].id, title: state.items[j].title, source: state.items[j].source });
          }
        }
      }
    }
    return out.slice(0, 10);
  }

  /* ============================================ 28. استخراج القوائم */
  var ORDINAL = /^(أولا|ثانيا|ثالثا|رابعا|خامسا|سادسا|سابعا|اولا|ثانيا|١|٢|٣|٤|٥|٦|٧|٨|٩|10|1|2|3|4|5|6|7|8|9)[\-\)\.]/;

  function extractLists(item) {
    var rec = (typeof item === 'string') ? state.items[state.byId[item]] : item;
    if (!rec) return [];
    var sents = splitSentences(rec.body), rows = [];
    for (var i = 0; i < sents.length; i++) {
      var s = sents[i].trim();
      if (ORDINAL.test(normalize(s)) || ORDINAL.test(s)) rows.push(s.replace(/^[\-\.\)]\s*/, ''));
    }
    return rows;
  }

  /* ============================================ 29. الأسئلة الملتبسة والعناوين المكررة */
  function ambiguous() {
    var byTitle = {}, out = [];
    for (var i = 0; i < state.items.length; i++) {
      var k = normalize(state.items[i].title);
      if (!k) continue;
      if (!byTitle[k]) byTitle[k] = [];
      byTitle[k].push({ id: state.items[i].id, section: state.items[i].section });
    }
    for (var t in byTitle) {
      if (byTitle[t].length > 1) out.push({ title: t, count: byTitle[t].length, items: byTitle[t] });
    }
    return out.slice(0, 100);
  }

  /* ============================================ 30. تجميع المواضيع */
  function topicClusters(k) {
    var groups = {}, i;
    for (i = 0; i < state.items.length; i++) {
      var tags = autoTags(state.items[i], 2);
      var key = tags[0] || 'متنوع';
      if (!groups[key]) groups[key] = [];
      groups[key].push(state.items[i].id);
    }
    var arr = [];
    for (var g in groups) arr.push({ topic: g, count: groups[g].length, ids: groups[g].slice(0, 20) });
    arr.sort(function (a, b) { return b.count - a.count; });
    return arr.slice(0, k || 10);
  }

  /* ============================================ 31. كروت النهاردة */
  function dailyCards(n, store) {
    var favs = [];
    if (store) { try { favs = JSON.parse(store.getItem('noor_ai_fav') || '[]'); } catch (e) {} }
    var srs = {};
    if (store) { try { srs = JSON.parse(store.getItem('noor_ai_srs') || '{}'); } catch (e) {} }
    var today = Math.floor(Date.now() / 86400000);
    var due = [], fresh = [], seed = today;
    for (var i = 0; i < state.items.length; i++) {
      var id = state.items[i].id;
      if (srs[id] && (srs[id].due || 0) <= today) due.push(id);
    }
    // عشوائية ثابتة في نفس اليوم
    var order = state.items.slice().sort(function (a, b) {
      return (hash32(a.id + seed) % 1000) - (hash32(b.id + seed) % 1000);
    });
    for (var j = 0; j < order.length && fresh.length < (n || 5); j++) {
      if (favs.indexOf(order[j].id) >= 0) continue;
      if (srs[order[j].id]) continue;
      fresh.push(order[j].id);
    }
    var list = due.concat(fresh).slice(0, n || 5);
    return list.map(function (id) {
      var r = state.items[state.byId[id]];
      return { id: id, title: r ? r.title : '', why: due.indexOf(id) >= 0 ? 'مستحقة مراجعة' : 'جديدة عليك' };
    });
  }

  /* ============================================ 32. البحث بالأسماء الإنجليزية */
  var EN = {
    'ibrahim': 'ابراهيم', 'abraham': 'ابراهيم', 'musa': 'موسي', 'moses': 'موسي', 'isa': 'عيسي',
    'jesus': 'عيسي', 'yusuf': 'يوسف', 'joseph': 'يوسف', 'nuh': 'نوح', 'noah': 'نوح',
    'adam': 'ادم', 'muhammad': 'محمد', 'mohamed': 'محمد', 'dawood': 'داود', 'david': 'داود',
    'sulaiman': 'سليمان', 'solomon': 'سليمان', 'yaqub': 'يعقوب', 'jacob': 'يعقوب',
    'yunus': 'يونس', 'jonah': 'يونس', 'ayyub': 'ايوب', 'job': 'ايوب', 'zakariya': 'زكريا',
    'yahya': 'يحيي', 'ismail': 'اسماعيل', 'ishmael': 'اسماعيل', 'ishaq': 'اسحاق', 'isaac': 'اسحاق',
    'harun': 'هارون', 'aaron': 'هارون', 'jibril': 'جبريل', 'gabriel': 'جبريل',
    'iblis': 'ابليس', 'satan': 'ابليس', 'mecca': 'مكه', 'medina': 'المدينه',
    'quran': 'قران', 'koran': 'قران', 'hadith': 'حديث', 'ramadan': 'رمضان',
    'prayer': 'صلاه', 'zakat': 'زكاه', 'fasting': 'صوم', 'hajj': 'حج', 'paradise': 'جنه', 'hell': 'نار'
  };

  function englishLookup(word) {
    var w = String(word || '').toLowerCase().replace(/[^a-z]/g, '');
    if (EN[w]) return EN[w];
    for (var k in EN) if (w.length > 3 && (k.indexOf(w) === 0 || w.indexOf(k) === 0)) return EN[k];
    return null;
  }

  /* ============================================ 33. بحث متقدم بفلاتر مركبة */
  function searchAdvanced(query, opts) {
    opts = opts || {};
    var r = search(query, { limit: opts.limit || 200 });
    var out = r.results.slice();

    function inTypes(x) { return !opts.types || !opts.types.length || opts.types.indexOf(x.type) >= 0; }
    function inSections(x) {
      if (!opts.sections || !opts.sections.length) return true;
      for (var i = 0; i < opts.sections.length; i++) if (normalize(x.section) === normalize(opts.sections[i])) return true;
      return false;
    }
    function inDates(x) {
      if (!opts.from && !opts.to) return true;
      var d = parseDate(x.date);
      if (!d) return false;
      var ord = d.cal === 'h' ? (hijriToGreg(d.y, d.m, d.d).y - 622) : d.y;
      if (opts.from && ord < opts.from) return false;
      if (opts.to && ord > opts.to) return false;
      return true;
    }
    function inLen(x) {
      var L = (x.quote || '').length;
      if (opts.minLen && L < opts.minLen) return false;
      if (opts.maxLen && L > opts.maxLen) return false;
      return true;
    }
    function inSource(x) { return opts.hasSource ? !!x.source : true; }

    out = out.filter(function (x) { return inTypes(x) && inSections(x) && inDates(x) && inLen(x) && inSource(x); });

    if (opts.sort === 'shortest') out.sort(function (a, b) { return (a.quote || '').length - (b.quote || '').length; });
    else if (opts.sort === 'newest') out.sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); });
    else if (opts.sort === 'oldest') out.sort(function (a, b) { return String(a.date).localeCompare(String(b.date)); });

    return { query: r.query, count: out.length, results: out.slice(0, opts.limit || 50), found: out.length > 0 };
  }

  /* ============================================ 34. بحث بقايمة */
  function searchList(lines, opts) {
    var out = [];
    for (var i = 0; i < (lines || []).length; i++) {
      var q = String(lines[i]).trim();
      if (!q) continue;
      var r = search(q, { limit: 1 });
      out.push({ q: q, found: r.found, top: r.results[0] ? r.results[0].title : '', confidence: r.confidence });
    }
    return out;
  }

  /* ============================================ 35. تصدير النتائج */
  function exportResults(results, format) {
    if (format === 'tsv') {
      var lines = ['العنوان\tالقسم\tالمصدر\tالاقتباس'];
      for (var i = 0; i < results.length; i++) {
        var x = results[i];
        lines.push([x.title, x.section, x.source, String(x.quote || '').replace(/\t/g, ' ')].join('\t'));
      }
      return lines.join('\n');
    }
    return JSON.stringify(results, null, 1);
  }

  /* ============================================ 36. إحصاءات قسم */
  function sectionStats(section) {
    var n = 0, chars = 0, withSrc = 0, types = {}, minLen = 1e9, maxLen = 0;
    for (var i = 0; i < state.items.length; i++) {
      var r = state.items[i];
      if (normalize(r.section) !== normalize(section)) continue;
      n++;
      chars += r.body.length;
      if (r.source) withSrc++;
      types[r.type || 'غير محدد'] = (types[r.type || 'غير محدد'] || 0) + 1;
      if (r.body.length < minLen) minLen = r.body.length;
      if (r.body.length > maxLen) maxLen = r.body.length;
    }
    return { section: section, items: n, avgChars: n ? Math.round(chars / n) : 0, withSource: withSrc, types: types, minLen: n ? minLen : 0, maxLen: maxLen };
  }

  /* ============================================ 37. كشف المقطوع والناقص */
  function brokenItems() {
    var out = [];
    for (var i = 0; i < state.items.length; i++) {
      var r = state.items[i], b = (r.body || '').trim();
      var why = [];
      if (b.length && b.length < 40) why.push('قصير جدًا');
      if (b && !/[.؟!۔]$/.test(b) && b.length > 120) why.push('مفيش نهاية جملة');
      if (b && /\.\.\.$/.test(b)) why.push('مقطوع بثلاث نقط');
      if (!b) why.push('فاضي');
      if (why.length) out.push({ id: r.id, title: r.title, len: b.length, why: why.join(' · ') });
    }
    return out.slice(0, 200);
  }

  /* ============================================ 38. كشف الحشو */
  function padding() {
    var out = [];
    for (var i = 0; i < state.items.length; i++) {
      var r = state.items[i], toks = tokens(r.body);
      if (toks.length < 12) continue;
      var freq = {}, max = 0, word = '';
      for (var j = 0; j < toks.length; j++) {
        freq[toks[j]] = (freq[toks[j]] || 0) + 1;
        if (freq[toks[j]] > max) { max = freq[toks[j]]; word = toks[j]; }
      }
      var ratio = max / toks.length;
      if (ratio > 0.18) out.push({ id: r.id, title: r.title, word: word, times: max, ratio: Math.round(ratio * 100) / 100 });
    }
    out.sort(function (a, b) { return b.ratio - a.ratio; });
    return out.slice(0, 100);
  }

  /* ============================================ 39. صيغ الكلمة المختلفة */
  function termVariants(limit) {
    var groups = {};
    for (var w in state.vocab) {
      var k = rootKey(stem(w));
      if (k.length < 3) continue;
      if (!groups[k]) groups[k] = [];
      groups[k].push(w);
    }
    var out = [];
    for (var g in groups) if (groups[g].length > 1) out.push({ root: g, forms: groups[g].slice(0, 8), count: groups[g].length });
    out.sort(function (a, b) { return b.count - a.count; });
    return out.slice(0, limit || 40);
  }

  /* ============================================ 40. إجابة السؤال في نصه */
  function answerInQuestion() {
    var out = [];
    for (var i = 0; i < state.items.length; i++) {
      var r = state.items[i];
      if (!r.title) continue;
      var nt = normalize(r.title), nb = normalize(r.body);
      // لو العنوان نفسه موجود حرفيًا في المتن في أول ٦٠ حرف
      if (nb.indexOf(nt) >= 0 && nt.length > 6) {
        out.push({ id: r.id, title: r.title, why: 'العنوان مكرر في نص الإجابة' });
      }
    }
    return out.slice(0, 100);
  }

  /* ============================================ 41. فرق نسختين (لتقرير التحديث) */
  function diffDatasets(oldList, newList) {
    var oldMap = {}, newMap = {}, i;
    for (i = 0; i < (oldList || []).length; i++) oldMap[oldList[i].id] = oldList[i];
    for (i = 0; i < (newList || []).length; i++) newMap[newList[i].id] = newList[i];
    var added = [], removed = [], changed = [];
    for (var id in newMap) {
      if (!oldMap[id]) added.push({ id: id, title: newMap[id].title });
      else if ((oldMap[id].body || '') !== (newMap[id].body || '')) {
        changed.push({ id: id, title: newMap[id].title, before: (oldMap[id].body || '').length, after: (newMap[id].body || '').length });
      }
    }
    for (var id2 in oldMap) if (!newMap[id2]) removed.push({ id: id2, title: oldMap[id2].title });
    return { added: added.length, removed: removed.length, changed: changed.length, addedItems: added.slice(0, 50), removedItems: removed.slice(0, 50), changedItems: changed.slice(0, 50) };
  }

  /* ============================================ 42. سلامة الفهرس */
  function indexChecksum() {
    var parts = [];
    for (var i = 0; i < state.terms.length; i++) parts.push(state.terms[i] + ':' + state.dfArr[i]);
    var sum = hash32(parts.join('|'));
    var postingsTotal = state.flat ? state.flat.length / 2 : 0;
    var terms = state.terms;
    return { docs: state.items.length, terms: terms.length, postings: postingsTotal, checksum: sum.toString(16) };
  }

  /* ============================================ 43. تقرير جودة نصي */
  function qualityReport() {
    var q = quality(), cov = coverage(), dup = duplicates(0.7), miss = missingSource(), brk = brokenItems(), pad = padding();
    var L = [];
    L.push('# تقرير جودة محتوى نور الإيمان');
    L.push('');
    L.push('- العناصر: ' + state.items.length);
    L.push('- أقسام: ' + q.length);
    L.push('- تكرار عالي: ' + dup.length + ' زوج');
    L.push('- بلا مصدر: ' + miss.length);
    L.push('- مقطوع/ناقص: ' + brk.length);
    L.push('- حشو: ' + pad.length);
    L.push('');
    L.push('## أضعف ١٠ أقسام');
    for (var i = 0; i < Math.min(10, q.length); i++) L.push('- ' + q[i].section + ' — الدرجة ' + q[i].score + ' من 100 (' + q[i].items + ' عنصر)');
    L.push('');
    L.push('## أقل أقسام فيها مصدر');
    var cov2 = cov.slice(0, 10);
    for (var j = 0; j < cov2.length; j++) L.push('- ' + cov2[j].section + ' — ' + cov2[j].pct + ' بالمئة (' + cov2[j].withSource + ' من ' + cov2[j].items + ')');
    return L.join('\n');
  }


  /* ================================================= 46. تحليلات المحتوى */
  var RULING = /(يجب|لا يجوز|يستحب|يُستحب|مكروه|حرام|حلال|واجب|سنة|مباح|فاسد|صحيح|باطل|فرض|مندوب)/;

  function glossaryIndex(limit) {
    var out = [];
    for (var i = 0; i < state.items.length; i++) {
      var r = state.items[i];
      var b = r.body || '';
      var m = b.match(/^(.{2,40}?)\s*(هو|هي|يعني|عبارة عن|تعريفه|تعريفها)\s+(.{5,})/);
      if (m) out.push({ id: r.id, term: m[1].trim(), def: m[3].slice(0, 120), source: r.source });
    }
    return out.slice(0, limit || 60);
  }

  function rareWordsIndex(limit) {
    var out = [];
    for (var w in state.vocab) {
      if (w.length < 5) continue;
      var df = dfOf(w);
      if (df < 1 || df > 2) continue;
      out.push({ word: w, df: df });
    }
    out.sort(function (a, b) { return b.word.length - a.word.length; });
    return out.slice(0, limit || 60);
  }

  function extractRulings(limit) {
    var out = [];
    for (var i = 0; i < state.items.length; i++) {
      var r = state.items[i];
      if (!RULING.test(r.body || '')) continue;
      var sents = splitSentences(r.body);
      for (var j = 0; j < sents.length; j++) {
        if (RULING.test(sents[j])) {
          out.push({ id: r.id, ruling: sents[j].slice(0, 160), source: r.source, hasEvidence: !!r.source });
          break;
        }
      }
    }
    return out.slice(0, limit || 80);
  }

  function rulingsWithoutEvidence(limit) {
    return extractRulings(400).filter(function (x) { return !x.hasEvidence; }).slice(0, limit || 60);
  }

  function rulingsAsYesNo(limit) {
    return extractRulings(limit || 40).map(function (x) {
      return { q: 'صح ولا غلط: «' + x.ruling + '»', answer: 'صح', source: x.source || 'بلا مصدر' };
    });
  }

  /* ================================================= 47. امتحان وجلسات */
  function makeExam(n, opts) {
    opts = opts || {};
    var bySection = {}, picked = [], i;
    for (i = 0; i < state.items.length; i++) {
      var r = state.items[i];
      if (!r.body || r.body.length < 40) continue;
      if (opts.sections && opts.sections.length && opts.sections.indexOf(r.section) < 0) continue;
      var s = r.section || 'بلا قسم';
      if (!bySection[s]) bySection[s] = [];
      bySection[s].push(r.id);
    }
    var secs = Object.keys(bySection);
    if (!secs.length) return [];
    var per = Math.max(1, Math.ceil((n || 10) / secs.length));
    for (i = 0; i < secs.length && picked.length < (n || 10); i++) {
      var ids = bySection[secs[i]];
      for (var k = 0; k < per && picked.length < (n || 10) && k < ids.length; k++) {
        var id = ids[Math.floor((k / per) * ids.length)];
        if (picked.indexOf(id) < 0) picked.push(id);
      }
    }
    var kinds = ['mcq', 'tf', 'fill'];
    var generated = picked.map(function (id, idx) { return makeQuestion(id, kinds[idx % 3]); }).filter(Boolean);
    // لو في أسئلة جاهزة من بنك التطبيق، نبدأ بيها (أدق من التوليد) وبعدين نكمّل بالتوليد.
    var native = [];
    try { native = nativeQuiz(Math.ceil((n || 10) / 2), opts.sections && opts.sections[0]); } catch (e) { native = []; }
    if (!native.length) return generated;
    var seen = {};
    var out = [];
    for (var a = 0; a < native.length; a++) { seen[native[a].id] = 1; out.push(native[a]); }
    for (var b = 0; b < generated.length && out.length < (n || 10); b++) {
      if (!seen[generated[b].id]) out.push(generated[b]);
    }
    return out.slice(0, n || 10);
  }

  function diagnostic(n) {
    var exam = makeExam(n || 10);
    return { questions: exam, note: '١٠ أسئلة موزّعة على الأقسام — الغلط بيحدد مستواك' };
  }

  function quickSession(seconds) {
    var n = Math.max(3, Math.round((seconds || 180) / 25));   // ~٢٥ ثانية للسؤال
    var exam = makeExam(n);
    return { seconds: seconds || 180, questions: exam, count: exam.length };
  }

  function questionsFromMistakes(store, n) {
    store = store || (typeof localStorage !== 'undefined' ? localStorage : null);
    var db = {};
    if (store) { try { db = JSON.parse(store.getItem(MISTAKES_KEY) || '{}'); } catch (e) {} }
    var ids = [];
    for (var id in db) if (db[id].no > 0) ids.push(id);
    ids.sort(function (a, b) { return (db[b].no || 0) - (db[a].no || 0); });
    return ids.slice(0, n || 10).map(function (id) { return makeQuestion(id, 'mcq'); }).filter(Boolean);
  }

  function memoryStrength(store) {
    store = store || (typeof localStorage !== 'undefined' ? localStorage : null);
    var srsData = {};
    if (store) { try { srsData = JSON.parse(store.getItem('noor_ai_srs') || '{}'); } catch (e) {} }
    var bySec = {};
    for (var id in srsData) {
      var rec = state.items[state.byId[id]];
      if (!rec) continue;
      var s = rec.section || 'بلا قسم';
      if (!bySec[s]) bySec[s] = { n: 0, ease: 0, reps: 0 };
      bySec[s].n++;
      bySec[s].ease += srsData[id].ease || 2.5;
      bySec[s].reps += srsData[id].reps || 0;
    }
    var out = [];
    for (var k in bySec) {
      out.push({ section: k, cards: bySec[k].n, strength: Math.round(100 * Math.min(1, (bySec[k].ease / bySec[k].n) / 2.9)) });
    }
    out.sort(function (a, b) { return a.strength - b.strength; });
    return out;
  }

  function weeklySchedule(store) {
    var due = {}, today = Math.floor(Date.now() / 86400000);
    var srsData = {};
    if (store) { try { srsData = JSON.parse(store.getItem('noor_ai_srs') || '{}'); } catch (e) {} }
    for (var id in srsData) {
      var d = Math.max(0, (srsData[id].due || 0) - today);
      var day = Math.min(6, d);
      due[day] = (due[day] || 0) + 1;
    }
    var out = [];
    var names = ['النهاردة', 'بكرة', 'بعد بكرة', 'بعد ٣ أيام', 'بعد ٤ أيام', 'بعد ٥ أيام', 'بعد ٦ أيام أو أكتر'];
    for (var i = 0; i < 7; i++) out.push({ day: names[i], cards: due[i] || 0 });
    return out;
  }

  function examPlan(days) {
    var path = learningPath('', 60);
    var perDay = Math.max(1, Math.ceil(path.length / (days || 3)));
    var out = [];
    for (var i = 0; i < (days || 3); i++) {
      out.push({ day: i + 1, items: path.slice(i * perDay, (i + 1) * perDay) });
    }
    return out;
  }

  function thirtyDayPath() {
    var path = learningPath('', 90);
    var perDay = Math.max(1, Math.ceil(path.length / 30));
    var out = [];
    for (var i = 0; i < 30; i++) {
      var chunk = path.slice(i * perDay, (i + 1) * perDay);
      if (!chunk.length) break;
      out.push({ day: i + 1, count: chunk.length, first: chunk[0].title });
    }
    return out;
  }

  /* ================================================= 48. تشابه وتكرار */
  function sectionSimilarity(limit) {
    var secs = {}, i;
    for (i = 0; i < state.items.length; i++) {
      var s = state.items[i].section || 'بلا قسم';
      if (!secs[s]) secs[s] = {};
      var toks = tokens(state.items[i].body);
      for (var j = 0; j < toks.length; j++) secs[s][stem(toks[j])] = 1;
    }
    var names = Object.keys(secs), out = [];
    for (i = 0; i < names.length; i++) {
      for (var k = i + 1; k < names.length; k++) {
        var a = secs[names[i]], b = secs[names[k]], inter = 0, ua = 0;
        for (var t in a) { ua++; if (b[t]) inter++; }
        for (var t2 in b) if (!a[t2]) ua++;
        if (!ua) continue;
        var jac = inter / ua;
        if (jac > 0.25) out.push({ a: names[i], b: names[k], similarity: Math.round(jac * 100) / 100 });
      }
    }
    out.sort(function (x, y) { return y.similarity - x.similarity; });
    return out.slice(0, limit || 30);
  }

  function duplicatesWithinSection(limit) {
    var all = duplicates(0.6), out = [];
    for (var i = 0; i < all.length; i++) {
      var A = state.items[state.byId[all[i].a]], B = state.items[state.byId[all[i].b]];
      if (A && B && A.section === B.section) out.push({ a: A.title, b: B.title, section: A.section, similarity: all[i].similarity });
    }
    return out.slice(0, limit || 50);
  }

  function mergeCandidates(limit) {
    var all = duplicates(0.55), out = [];
    for (var i = 0; i < all.length; i++) {
      var A = state.items[state.byId[all[i].a]], B = state.items[state.byId[all[i].b]];
      if (!A || !B) continue;
      if (A.body.length < 160 && B.body.length < 160) {
        out.push({ a: A.title, b: B.title, lens: [A.body.length, B.body.length], similarity: all[i].similarity });
      }
    }
    return out.slice(0, limit || 40);
  }

  function styleMismatch(limit) {
    var lens = [];
    for (var i = 0; i < state.items.length; i++) {
      var s = splitSentences(state.items[i].body);
      lens.push(s.length ? state.items[i].body.length / s.length : 0);
    }
    var avg = lens.reduce(function (a, b) { return a + b; }, 0) / (lens.length || 1);
    var out = [];
    for (var j = 0; j < state.items.length; j++) {
      var L = lens[j];
      if (!L) continue;
      if (L > avg * 2.2 || L < avg * 0.35) {
        out.push({ id: state.items[j].id, title: state.items[j].title, avgSentence: Math.round(L), allAvg: Math.round(avg) });
      }
    }
    return out.slice(0, limit || 40);
  }

  /* ================================================= 49. تغطية وأولوية */
  function difficultyCoverage() {
    var buckets = { '١ سهل': 0, '٢': 0, '٣ متوسط': 0, '٤': 0, '٥ صعب': 0 };
    var keys = Object.keys(buckets);
    for (var i = 0; i < state.items.length; i++) {
      var d = difficulty(state.items[i]);
      if (!d) continue;
      buckets[keys[d.level - 1]]++;
    }
    return buckets;
  }

  function sectionsReadiness(limit) {
    var q = quality();
    var out = q.map(function (x) {
      var ready = x.score >= 80 ? 'جاهز' : (x.score >= 55 ? 'ناقص شوية' : 'ناقص');
      return { section: x.section, score: x.score, status: ready, items: x.items };
    });
    return out.slice(0, limit || 40);
  }

  function weakSectionsWhy(n) {
    var q = quality().slice(0, n || 3);
    return q.map(function (x) {
      var st = sectionStats(x.section);
      var reasons = [];
      if (st.withSource < st.items) reasons.push((st.items - st.withSource) + ' بلا مصدر');
      if (st.avgChars < 80) reasons.push('متوسط قصير (' + st.avgChars + ' حرف)');
      var brk = brokenItems().filter(function (b) { return false; });
      return { section: x.section, score: x.score, reasons: reasons.length ? reasons : ['محتاج مراجعة بشرية'] };
    });
  }

  function editorTop10() {
    var out = [];
    brokenItems().slice(0, 4).forEach(function (b) { out.push({ type: 'مقطوع', what: b.title, why: b.why }); });
    missingSource().slice(0, 3).forEach(function (m) { out.push({ type: 'بلا مصدر', what: m.title, why: m.type }); });
    duplicates(0.7).slice(0, 3).forEach(function (d) {
      var A = state.items[state.byId[d.a]];
      out.push({ type: 'مكرر', what: A ? A.title : d.a, why: 'تشابه ' + d.similarity });
    });
    return out.slice(0, 10);
  }

  function readability() {
    var bySec = {};
    for (var i = 0; i < state.items.length; i++) {
      var r = state.items[i], s = r.section || 'بلا قسم';
      var sents = splitSentences(r.body);
      var words = tokens(r.body).length;
      if (!sents.length) continue;
      if (!bySec[s]) bySec[s] = { words: 0, sents: 0, items: 0 };
      bySec[s].words += words; bySec[s].sents += sents.length; bySec[s].items++;
    }
    var out = [];
    for (var k in bySec) {
      var v = bySec[k];
      out.push({ section: k, wordsPerSentence: Math.round(v.words / v.sents), items: v.items });
    }
    out.sort(function (a, b) { return b.wordsPerSentence - a.wordsPerSentence; });
    return out;
  }

  function explanationQuality(limit) {
    var out = [];
    for (var i = 0; i < state.items.length; i++) {
      var r = state.items[i];
      var hasSrc = !!r.source;
      var long = (r.body || '').length > 80;
      var score = (hasSrc ? 50 : 0) + (long ? 30 : 0) + (splitSentences(r.body).length > 1 ? 20 : 0);
      out.push({ id: r.id, title: r.title, score: score });
    }
    out.sort(function (a, b) { return a.score - b.score; });
    return out.slice(0, limit || 40);
  }

  function orphanQuestions(limit) {
    // عناوين شكلها سؤال ومفيهاش متن يجاوب
    var out = [];
    for (var i = 0; i < state.items.length; i++) {
      var r = state.items[i];
      if (/[؟]$/.test(r.title) && (r.body || '').length < 30) out.push({ id: r.id, title: r.title });
    }
    return out.slice(0, limit || 40);
  }

  function questionWordsMissing(limit) {
    var out = [];
    for (var i = 0; i < state.items.length; i++) {
      var r = state.items[i];
      if (!r.title) continue;
      var qt = tokens(r.title), body = normalize(r.body);
      for (var j = 0; j < qt.length; j++) {
        var s = stem(qt[j]);
        if (dfOf(s) > 0 && body.indexOf(s) < 0 && out.length < (limit || 60)) {
          out.push({ id: r.id, word: qt[j], title: r.title });
          break;
        }
      }
    }
    return out;
  }

  /* ================================================= 50. آيات وأحداث */
  function quranTopics(limit) {
    var groups = {};
    for (var i = 0; i < state.items.length; i++) {
      var r = state.items[i];
      if (r.type !== 'ايه') continue;
      var tags = autoTags(r, 2);
      var key = tags[0] || 'عام';
      if (!groups[key]) groups[key] = [];
      if (groups[key].length < 30) groups[key].push({ id: r.id, title: r.title, source: r.source });
    }
    var out = [];
    for (var k in groups) out.push({ topic: k, count: groups[k].length, sample: groups[k][0] });
    out.sort(function (a, b) { return b.count - a.count; });
    return out.slice(0, limit || 30);
  }

  function orderEvents(limit) {
    var tl = timeline();
    if (tl.length < 4) return [];
    var out = [];
    for (var i = 0; i + 3 < tl.length && out.length < (limit || 10); i += 3) {
      var four = tl.slice(i, i + 4).map(function (x) { return x.title; });
      out.push({ q: 'رتّب الأحداث دي بالترتيب: ' + four.slice().sort().join(' / '), answer: four.join(' ← ') });
    }
    return out;
  }

  function bestReviewTime(store) {
    var hist = {};
    var raw = null;
    if (store) { try { raw = JSON.parse(store.getItem('noor_ai_hist') || '[]'); } catch (e) {} }
    if (!raw || !raw.length) return { hour: 20, note: 'مفيش سجل استخدام كافي — الاقتراح ٨ مساءً (وقت هادي عادةً)' };
    for (var i = 0; i < raw.length; i++) {
      var h = new Date(raw[i].t).getHours();
      hist[h] = (hist[h] || 0) + 1;
    }
    var best = 0, bestN = -1;
    for (var k in hist) if (hist[k] > bestN) { bestN = hist[k]; best = +k; }
    return { hour: best, note: 'أكتر وقت بتفتح فيه التطبيق: ' + best + ':00 (' + bestN + ' مرة)' };
  }

  function sectionsByInterest(store, limit) {
    var favs = [];
    if (store) { try { favs = JSON.parse(store.getItem('noor_ai_fav') || '[]'); } catch (e) {} }
    var count = {};
    for (var i = 0; i < favs.length; i++) {
      var r = state.items[state.byId[favs[i]]];
      if (r) count[r.section] = (count[r.section] || 0) + 1;
    }
    var out = [];
    for (var s in count) out.push({ section: s, favourites: count[s] });
    out.sort(function (a, b) { return b.favourites - a.favourites; });
    return out.slice(0, limit || 20);
  }

  function rankByFrequency(term, limit) {
    var r = postRange(stem(normalize(term)));
    if (!r) return [];
    var out = [];
    for (var p = r[0]; p < r[1]; p++) {
      var idx = state.flat[p * 2], tf = state.flat[p * 2 + 1];
      out.push({ id: state.items[idx].id, title: state.items[idx].title, tf: tf });
    }
    out.sort(function (a, b) { return b.tf - a.tf; });
    return out.slice(0, limit || 30);
  }

  function nameVariants() {
    var names = ['إبراهيم', 'موسى', 'عيسى', 'يوسف', 'نوح', 'آدم', 'داود', 'سليمان', 'يعقوب', 'إسماعيل',
      'إسحاق', 'هارون', 'يونس', 'أيوب', 'زكريا', 'يحيى', 'محمد', 'جبريل', 'ميكائيل', 'إبليس',
      'مكة', 'المدينة', 'بيت المقدس', 'الكعبة'];
    var out = [];
    for (var i = 0; i < names.length; i++) {
      var n = normalize(names[i]);
      var forms = {};
      for (var w in state.vocab) {
        if (w.length < 3) continue;
        if (levenshtein(n, w, 1) <= 1) forms[w] = state.vocab[w];
      }
      var keys = Object.keys(forms);
      if (keys.length > 1) out.push({ name: names[i], forms: keys, counts: forms });
    }
    return out;
  }

  /* ================================================= 51. أدوات تحليل إضافية */
  function compareConcepts(a, b) {
    var ra = search(a, { limit: 1 }), rb = search(b, { limit: 1 });
    if (!ra.results.length || !rb.results.length) return null;
    var A = state.items[state.byId[ra.results[0].id]];
    var B = state.items[state.byId[rb.results[0].id]];
    var cmp = compare(A.id, B.id);
    return { a: A.title, b: B.title, common: cmp.common.slice(0, 15), onlyA: cmp.onlyA.slice(0, 15), onlyB: cmp.onlyB.slice(0, 15), sources: [A.source, B.source] };
  }

  function questionVariants(id) {
    var rec = state.items[state.byId[id]];
    if (!rec) return [];
    var out = [];
    var q1 = makeQuestion(id, 'mcq'); if (q1) out.push(q1);
    var q2 = makeQuestion(id, 'tf'); if (q2) out.push(q2);
    var q3 = makeQuestion(id, 'fill'); if (q3) out.push(q3);
    out.push({ kind: 'open', id: id, q: 'اذكر اللي تعرفه عن: ' + rec.title, answer: rec.body.slice(0, 160), explain: rec.source || '' });
    return out;
  }

  function topicCoverage() {
    var topics = topicClusters(15);
    var total = state.items.length || 1;
    return topics.map(function (t) {
      return { topic: t.topic, items: t.count, percent: Math.round(1000 * t.count / total) / 10 };
    });
  }

  function weakQuestionSuggestions(limit) {
    var out = [];
    for (var i = 0; i < state.items.length; i++) {
      var r = state.items[i];
      var reasons = [];
      if (!r.source) reasons.push('بلا مصدر');
      if ((r.body || '').length < 50) reasons.push('شرح قصير');
      if (!r.section) reasons.push('بلا قسم');
      if (reasons.length >= 2) out.push({ id: r.id, title: r.title, why: reasons.join(' · '), action: 'احذف أو أكمله' });
    }
    return out.slice(0, limit || 40);
  }

  function overgeneralization(limit) {
    var RE = /(كل |جميع |دائما|أبدا|لا أحد|كلهم|أجمع)/;
    var out = [];
    for (var i = 0; i < state.items.length; i++) {
      var r = state.items[i];
      var sents = splitSentences(r.body);
      for (var j = 0; j < sents.length; j++) {
        if (RE.test(sents[j]) && sents[j].length < 200) {
          out.push({ id: r.id, text: sents[j], source: r.source || 'بلا مصدر' });
          break;
        }
      }
    }
    return out.slice(0, limit || 40);
  }

  function prophetGaps(names) {
    var list = names || ['آدم', 'نوح', 'إبراهيم', 'يوسف', 'موسى', 'عيسى', 'محمد', 'داود', 'سليمان', 'يونس', 'أيوب', 'زكريا', 'يحيى'];
    var out = [];
    for (var i = 0; i < list.length; i++) {
      var p = entityProfile(list[i]);
      out.push({ name: list[i], items: p.count, sections: Object.keys(p.sections).length, status: p.count === 0 ? 'ناقص' : (p.count < 3 ? 'قليل' : 'موجود') });
    }
    out.sort(function (a, b) { return a.items - b.items; });
    return out;
  }

  function crossSectionDuplicates(limit) {
    var all = duplicates(0.6), out = [];
    for (var i = 0; i < all.length; i++) {
      var A = state.items[state.byId[all[i].a]], B = state.items[state.byId[all[i].b]];
      if (A && B && A.section !== B.section) {
        out.push({ a: A.title, aSection: A.section, b: B.title, bSection: B.section, similarity: all[i].similarity });
      }
    }
    return out.slice(0, limit || 40);
  }

  function explanationStrength() {
    var bySec = {};
    for (var i = 0; i < state.items.length; i++) {
      var r = state.items[i], s = r.section || 'بلا قسم';
      var score = (r.body || '').length / 100 + (r.source ? 1 : 0) + (splitSentences(r.body).length > 1 ? 0.5 : 0);
      if (!bySec[s]) bySec[s] = { sum: 0, n: 0 };
      bySec[s].sum += score; bySec[s].n++;
    }
    var out = [];
    for (var k in bySec) out.push({ section: k, strength: Math.round(100 * bySec[k].sum / bySec[k].n) / 100, items: bySec[k].n });
    out.sort(function (a, b) { return b.strength - a.strength; });
    return out;
  }

  function twoPlausibleAnswers(limit) {
    var byTitle = {};
    for (var i = 0; i < state.items.length; i++) {
      var t = normalize(state.items[i].title);
      if (!t) continue;
      if (!byTitle[t]) byTitle[t] = [];
      byTitle[t].push(state.items[i]);
    }
    var out = [];
    for (var k in byTitle) {
      var arr = byTitle[k];
      if (arr.length < 2) continue;
      var bodies = uniq(arr.map(function (x) { return normalize(x.body).slice(0, 80); }));
      if (bodies.length > 1) out.push({ title: arr[0].title, variants: bodies.length, ids: arr.map(function (x) { return x.id; }) });
    }
    return out.slice(0, limit || 40);
  }

  function repeatedExplanation(limit) {
    var byFirst = {};
    for (var i = 0; i < state.items.length; i++) {
      var first = normalize(splitSentences(state.items[i].body)[0] || '');
      if (first.length < 20) continue;
      if (!byFirst[first]) byFirst[first] = [];
      byFirst[first].push(state.items[i].title);
    }
    var out = [];
    for (var k in byFirst) if (byFirst[k].length > 1) out.push({ sentence: k.slice(0, 90), count: byFirst[k].length, titles: byFirst[k].slice(0, 4) });
    out.sort(function (a, b) { return b.count - a.count; });
    return out.slice(0, limit || 30);
  }

  function wordMeaningCards(limit) {
    return glossaryIndex(limit || 40).map(function (g) {
      return { q: 'إيه معنى «' + g.term + '»؟', answer: g.def, source: g.source };
    });
  }

  function tagsQuality() {
    var noTags = 0, fewTags = 0, ok = 0, bySec = {};
    for (var i = 0; i < state.items.length; i++) {
      var r = state.items[i], n = (r.tags || []).length;
      if (n === 0) { noTags++; bySec[r.section || 'بلا قسم'] = (bySec[r.section || 'بلا قسم'] || 0) + 1; }
      else if (n < 2) fewTags++;
      else ok++;
    }
    return { noTags: noTags, fewTags: fewTags, ok: ok, worstSections: Object.keys(bySec).sort(function (a, b) { return bySec[b] - bySec[a]; }).slice(0, 10) };
  }

  function multiQuestionsPerCard(id, n) {
    var out = [], kinds = ['mcq', 'tf', 'fill'], seen = {};
    for (var i = 0; i < (n || 3) * 3 && out.length < (n || 3); i++) {
      var q = makeQuestion(id, kinds[i % kinds.length]);
      if (!q || seen[q.q]) continue;
      seen[q.q] = 1;
      out.push(q);
    }
    return out;
  }

  function whichIsMoreCorrect(a, b) {
    var A = state.items[state.byId[a]], B = state.items[state.byId[b]];
    if (!A || !B) return null;
    var scoreA = (A.source ? 2 : 0) + (A.body.length > 100 ? 1 : 0);
    var scoreB = (B.source ? 2 : 0) + (B.body.length > 100 ? 1 : 0);
    return {
      q: 'أيهما أوثق: «' + A.title + '» ولا «' + B.title + '»؟',
      answer: scoreA >= scoreB ? A.title : B.title,
      why: 'المعيار: وجود مصدر + طول الشرح (مش حكم على المحتوى)',
      scores: [scoreA, scoreB]
    };
  }

  function emptySectionDistribution() {
    var withItems = {}, total = 0;
    for (var s in state.entities) { withItems[normalize(s)] = 1; total++; }
    var declared = [];
    if (typeof window !== 'undefined' && window.SECMETA && window.SECMETA.p) declared = window.SECMETA.p;
    var empty = [];
    for (var i = 0; i < declared.length; i++) {
      var name = normalize(String(declared[i][1]));
      if (!withItems[name]) empty.push(declared[i][1]);
    }
    return { sections: total, declared: declared.length, empty: empty.slice(0, 50), emptyCount: empty.length };
  }

  function dailyChallenge() {
    var easy = [], hard = [];
    for (var i = 0; i < state.items.length && (easy.length < 40 || hard.length < 40); i++) {
      var d = difficulty(state.items[i]);
      if (!d || !state.items[i].body || state.items[i].body.length < 60) continue;
      if (d.level <= 2) easy.push(state.items[i].id);
      else if (d.level >= 4) hard.push(state.items[i].id);
    }
    var ids = [];
    if (easy[0]) ids.push(easy[0]);
    if (easy[1]) ids.push(easy[1]);
    if (hard[0]) ids.push(hard[0]);
    return {
      stars: 3,
      questions: ids.map(function (id, k) { return makeQuestion(id, ['fill', 'mcq', 'tf'][k]); }).filter(Boolean),
      note: 'سهل · سهل · صعب — ٣ نجوم لو كله صح'
    };
  }

  function morningReview() {
    var path = learningPath('', 5);
    return { items: path, note: 'مراجعة قصيرة للصباح — أقصر وأسهل حاجة عندك' };
  }

  function mixedWeeklyPlan() {
    var days = ['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'];
    var kinds = ['قراءة', 'اختبار', 'مراجعة', 'حفظ', 'قراءة', 'اختبار', 'مراجعة'];
    var path = learningPath('', 35);
    var out = [];
    for (var i = 0; i < 7; i++) {
      out.push({ day: days[i], activity: kinds[i], items: path.slice(i * 5, (i + 1) * 5).map(function (x) { return x.title; }) });
    }
    return out;
  }

  function sourceDiversity(section) {
    var srcs = {}, n = 0;
    for (var i = 0; i < state.items.length; i++) {
      var r = state.items[i];
      if (normalize(r.section) !== normalize(section)) continue;
      n++;
      var s = r.source || 'بلا مصدر';
      srcs[s] = (srcs[s] || 0) + 1;
    }
    var list = Object.keys(srcs).map(function (k) { return { source: k, count: srcs[k] }; });
    list.sort(function (a, b) { return b.count - a.count; });
    return { section: section, items: n, sources: list.slice(0, 15), distinct: list.length };
  }

  function answerLongerThanQuestion(limit) {
    var out = [];
    for (var i = 0; i < state.items.length; i++) {
      var r = state.items[i];
      if (!r.title) continue;
      var ratio = (r.body || '').length / r.title.length;
      if (ratio > 12) out.push({ id: r.id, title: r.title, ratio: Math.round(ratio) });
    }
    out.sort(function (a, b) { return b.ratio - a.ratio; });
    return out.slice(0, limit || 40);
  }

  function twoFactsCard(limit) {
    var out = [];
    for (var i = 0; i < state.items.length; i++) {
      var r = state.items[i];
      var sents = splitSentences(r.body);
      if (sents.length >= 4 && r.body.length > 300) out.push({ id: r.id, title: r.title, sentences: sents.length, chars: r.body.length });
    }
    return out.slice(0, limit || 40);
  }

  function hardestExam(n) {
    var scored = [];
    for (var i = 0; i < state.items.length; i++) {
      var d = difficulty(state.items[i]);
      if (d && state.items[i].body && state.items[i].body.length > 80) scored.push({ id: state.items[i].id, level: d.level });
    }
    scored.sort(function (a, b) { return b.level - a.level; });
    return scored.slice(0, n || 10).map(function (x) { return makeQuestion(x.id, 'mcq'); }).filter(Boolean);
  }

  function qualityChange(before, after) {
    if (!before || !after) return null;
    var mapB = {};
    for (var i = 0; i < before.length; i++) mapB[before[i].section] = before[i].score;
    var out = [];
    for (var j = 0; j < after.length; j++) {
      var s = after[j].section;
      if (mapB[s] === undefined) { out.push({ section: s, change: '+جديد', from: null, to: after[j].score }); continue; }
      var diff = after[j].score - mapB[s];
      if (diff !== 0) out.push({ section: s, change: (diff > 0 ? '+' : '') + diff, from: mapB[s], to: after[j].score });
    }
    out.sort(function (a, b) { return (typeof b.change === 'number' ? b.change : 0) - (typeof a.change === 'number' ? a.change : 0); });
    return out.slice(0, 40);
  }

  function sectionReminder(store) {
    var srsData = {};
    if (store) { try { srsData = JSON.parse(store.getItem('noor_ai_srs') || '{}'); } catch (e) {} }
    var today = Math.floor(Date.now() / 86400000);
    var bySec = {};
    for (var id in srsData) {
      if ((srsData[id].due || 0) > today) continue;
      var rec = state.items[state.byId[id]];
      if (!rec) continue;
      var s = rec.section || 'بلا قسم';
      bySec[s] = (bySec[s] || 0) + 1;
    }
    var out = [];
    for (var k in bySec) out.push({ section: k, due: bySec[k] });
    out.sort(function (a, b) { return b.due - a.due; });
    return out.slice(0, 10);
  }

  function dailyCoverage(store) {
    var hist = [];
    if (store) { try { hist = JSON.parse(store.getItem('noor_ai_hist') || '[]'); } catch (e) {} }
    var today = new Date(); today.setHours(0, 0, 0, 0);
    var n = 0;
    for (var i = 0; i < hist.length; i++) if (hist[i].t >= today.getTime()) n++;
    var srsData = {};
    if (store) { try { srsData = JSON.parse(store.getItem('noor_ai_srs') || '{}'); } catch (e) {} }
    return { questionsToday: n, cardsTracked: Object.keys(srsData).length, goal: 10, done: Math.min(100, Math.round(100 * n / 10)) };
  }

  function sectionDifficultyAvg() {
    var bySec = {};
    for (var i = 0; i < state.items.length; i++) {
      var d = difficulty(state.items[i]);
      if (!d) continue;
      var s = state.items[i].section || 'بلا قسم';
      if (!bySec[s]) bySec[s] = { sum: 0, n: 0 };
      bySec[s].sum += d.level; bySec[s].n++;
    }
    var out = [];
    for (var k in bySec) out.push({ section: k, avgLevel: Math.round(100 * bySec[k].sum / bySec[k].n) / 100, items: bySec[k].n });
    out.sort(function (a, b) { return b.avgLevel - a.avgLevel; });
    return out;
  }

  function quickReviewSections() {
    var q = quality();
    var fast = [];
    for (var i = 0; i < state.items.length; i++) {
      var r = state.items[i];
      if (r.body && r.body.length < 200 && r.source) fast.push(r.section || 'بلا قسم');
    }
    var counts = {};
    fast.forEach(function (s) { counts[s] = (counts[s] || 0) + 1; });
    var out = [];
    for (var k in counts) out.push({ section: k, quickCards: counts[k] });
    out.sort(function (a, b) { return b.quickCards - a.quickCards; });
    return out.slice(0, 15);
  }

  function eraCoverage() {
    var buckets = {};
    var tl = timeline();
    for (var i = 0; i < tl.length; i++) {
      var century = Math.floor(tl[i].order / 100) * 100;
      buckets[century] = (buckets[century] || 0) + 1;
    }
    var out = [];
    for (var k in buckets) out.push({ century: k, items: buckets[k] });
    out.sort(function (a, b) { return a.century - b.century; });
    return out;
  }

  function askedRatio(store) {
    var asked = {};
    if (store) {
      try {
        var db = JSON.parse(store.getItem(MISTAKES_KEY) || '{}');
        for (var id in db) asked[id] = 1;
      } catch (e) {}
    }
    var n = Object.keys(asked).length;
    return { asked: n, total: state.items.length, percent: state.items.length ? Math.round(1000 * n / state.items.length) / 10 : 0 };
  }

  function placementTest() {
    var levels = [[], [], []];
    for (var i = 0; i < state.items.length; i++) {
      var d = difficulty(state.items[i]);
      if (!d || !state.items[i].body || state.items[i].body.length < 60) continue;
      if (d.level <= 2 && levels[0].length < 20) levels[0].push(state.items[i].id);
      else if (d.level === 3 && levels[1].length < 20) levels[1].push(state.items[i].id);
      else if (d.level >= 4 && levels[2].length < 20) levels[2].push(state.items[i].id);
    }
    var out = [];
    levels.forEach(function (lv, k) {
      if (lv[0]) out.push({ stage: k + 1, question: makeQuestion(lv[0], 'mcq') });
    });
    return { stages: out, note: 'لو غلطت في مرحلة ترجع للمرحلة اللي قبلها' };
  }

  function questionsWithoutTopic() {
    var out = [];
    for (var i = 0; i < state.items.length; i++) {
      var r = state.items[i];
      if (!r.section && !(r.tags || []).length) out.push({ id: r.id, title: r.title });
    }
    return out.slice(0, 60);
  }

  function explanationEqualsQuestion() {
    var out = [];
    for (var i = 0; i < state.items.length; i++) {
      var r = state.items[i];
      if (!r.title) continue;
      if (normalize(r.body).indexOf(normalize(r.title)) === 0) out.push({ id: r.id, title: r.title });
    }
    return out.slice(0, 60);
  }

  function topicCoverageInSection(section) {
    var byTag = {}, n = 0;
    for (var i = 0; i < state.items.length; i++) {
      var r = state.items[i];
      if (normalize(r.section) !== normalize(section)) continue;
      n++;
      var tags = autoTags(r, 1);
      var t = tags[0] || 'عام';
      byTag[t] = (byTag[t] || 0) + 1;
    }
    var out = [];
    for (var k in byTag) out.push({ topic: k, items: byTag[k] });
    out.sort(function (a, b) { return b.items - a.items; });
    return { section: section, items: n, topics: out.slice(0, 15) };
  }

  function numbersQuestions(limit) {
    var out = [];
    for (var i = 0; i < state.items.length; i++) {
      var r = state.items[i];
      var nums = (r.body || '').match(/[٠-٩\d]+/g);
      if (!nums || !nums.length) continue;
      out.push({ q: 'كم العدد المذكور في: ' + r.title + '؟', answer: nums[0], source: r.source || '' });
      if (out.length >= (limit || 30)) break;
    }
    return out;
  }

  function rulingTags(limit) {
    var out = [];
    for (var i = 0; i < state.items.length; i++) {
      var r = state.items[i];
      if (!RULING.test(r.body || '')) continue;
      var m = (r.body || '').match(RULING);
      out.push({ id: r.id, tag: m ? m[1] : '', title: r.title });
    }
    return out.slice(0, limit || 60);
  }

  function longQuotes(limit) {
    var out = [];
    for (var i = 0; i < state.items.length; i++) {
      var r = state.items[i];
      if (!r.body) continue;
      var quotes = r.body.match(/«[^»]{80,}»/g) || [];
      if (quotes.length) out.push({ id: r.id, title: r.title, chars: quotes[0].length });
    }
    return out.slice(0, limit || 30);
  }

  function memorizationPlan(text, parts) {
    var words = tokens(text || '');
    var n = Math.max(1, parts || 7);
    var per = Math.ceil(words.length / n);
    var out = [];
    for (var i = 0; i < n; i++) {
      var chunk = words.slice(i * per, (i + 1) * per);
      if (!chunk.length) break;
      out.push({ part: i + 1, words: chunk.length, preview: chunk.slice(0, 8).join(' '), reviewParts: out.map(function (x) { return x.part; }) });
    }
    return out;
  }

  function routineByTime(hour) {
    var h = (hour === undefined) ? new Date().getHours() : hour;
    if (h < 11) return { slot: 'صباح', plan: ['٥ كروت قصيرة', 'آية واحدة حفظ', 'دعاء الصباح'] };
    if (h < 16) return { slot: 'ظهر', plan: ['اختبار ٥ أسئلة', 'مراجعة المستحق'] };
    if (h < 20) return { slot: 'عصر', plan: ['قراءة قسم كامل', 'تلخيص ٥ سطور'] };
    return { slot: 'مساء', plan: ['مراجعة المستحق', '١٠ أسئلة مختلطة', 'دعاء المساء'] };
  }

  function eventQuiz(limit) {
    var tl = timeline();
    var out = [];
    for (var i = 0; i < tl.length && out.length < (limit || 10); i++) {
      var others = tl.filter(function (x, k) { return k !== i; }).slice(0, 3).map(function (x) { return x.title; });
      var opts = [tl[i].title].concat(others);
      out.push({ q: 'إيه الحدث اللي حصل سنة ' + tl[i].date + '؟', answer: tl[i].title, options: opts, explain: tl[i].section });
    }
    return out;
  }

  function unansweredLog(store) {
    var log = [];
    if (store) { try { log = JSON.parse(store.getItem('noor_ai_unanswered') || '[]'); } catch (e) {} }
    var counts = {};
    for (var i = 0; i < log.length; i++) counts[log[i]] = (counts[log[i]] || 0) + 1;
    var out = [];
    for (var k in counts) out.push({ q: k, times: counts[k] });
    out.sort(function (a, b) { return b.times - a.times; });
    return out.slice(0, 50);
  }

  function notesIndex(store) {
    var favs = [], notes = {};
    if (store) {
      try { favs = JSON.parse(store.getItem('noor_ai_fav') || '[]'); } catch (e) {}
      try { notes = JSON.parse(store.getItem('noor_ai_notes') || '{}'); } catch (e) {}
    }
    var out = favs.map(function (id) {
      var r = state.items[state.byId[id]];
      return { id: id, title: r ? r.title : id, section: r ? r.section : '', note: notes[id] || '' };
    });
    return out.slice(0, 100);
  }

  /* ================================================= 52. فحص نصي وتحرير */
  function spellIssues(limit) {
    var out = [];
    var seen = {};
    for (var i = 0; i < state.items.length; i++) {
      var r = state.items[i];
      var toks = (normalize(r.title + ' ' + r.body)).split(' ');
      for (var j = 0; j < toks.length; j++) {
        var w = toks[j];
        if (w.length < 3 || seen[w]) continue;
        if (state.vocab[w] > 1) continue;                 // ظهرت أكتر من مرة = غالبًا صح
        var fix = correctWord(w);
        if (fix && levenshtein(w, fix, 1) === 1) {
          seen[w] = 1;
          out.push({ id: r.id, word: w, suggest: fix, title: r.title });
        }
      }
      if (out.length >= (limit || 40)) break;
    }
    return out;
  }

  function digitVariants(limit) {
    var ar = 0, en = 0, i;
    for (i = 0; i < state.items.length; i++) {
      var b = state.items[i].body || '';
      if (/[٠-٩]/.test(b)) ar++;
      if (/[0-9]/.test(b)) en++;
    }
    if (ar + en < 3) return { majority: 'none', count: 0, items: [], note: 'مفيش أرقام كفاية في المحتوى للمقارنة' };
    var majority = ar >= en ? 'ar' : 'en';
    var out = [];
    for (i = 0; i < state.items.length; i++) {
      var t = state.items[i].body || '';
      var hasAr = /[٠-٩]/.test(t), hasEn = /[0-9]/.test(t);
      var mixed = hasAr && hasEn;
      var minority = (majority === 'ar' && hasEn && !hasAr) || (majority === 'en' && hasAr && !hasEn);
      if (mixed || minority) {
        out.push({ id: state.items[i].id, title: state.items[i].title, why: mixed ? 'مختلط في نفس النص' : 'مخالف لأسلوب المحتوى' });
      }
    }
    return { majority: majority, count: out.length, items: out.slice(0, limit || 40) };
  }

  function punctuationIssues(limit) {
    var out = [];
    for (var i = 0; i < state.items.length; i++) {
      var b = state.items[i].body || '';
      var issues = [];
      if (/،،|؟؟|!!|\.\.\.\./.test(b)) issues.push('تكرار علامة');
      if (/[a-zA-Z]{3,}/.test(b)) issues.push('حروف لاتينية');
      if (/\s{3,}/.test(b)) issues.push('مسافات زيادة');
      if (/^\s*[،.؛]/.test(b)) issues.push('علامة في الأول');
      if (issues.length) out.push({ id: state.items[i].id, title: state.items[i].title, issues: issues });
    }
    return out.slice(0, limit || 40);
  }

  function foreignWords(limit) {
    var out = [];
    for (var i = 0; i < state.items.length; i++) {
      var m = (state.items[i].body || '').match(/[a-zA-Z]{3,}/g);
      if (m && m.length) out.push({ id: state.items[i].id, title: state.items[i].title, words: uniq(m).slice(0, 6) });
    }
    return out.slice(0, limit || 40);
  }

  function longSentences(limit) {
    var out = [];
    for (var i = 0; i < state.items.length; i++) {
      var sents = splitSentences(state.items[i].body);
      for (var j = 0; j < sents.length; j++) {
        var words = sents[j].split(/\s+/).length;
        if (words > 35) out.push({ id: state.items[i].id, title: state.items[i].title, words: words, sentence: sents[j].slice(0, 140) });
      }
    }
    out.sort(function (a, b) { return b.words - a.words; });
    return out.slice(0, limit || 30);
  }

  function brokenSentences(limit) {
    var out = [];
    for (var i = 0; i < state.items.length; i++) {
      var sents = splitSentences(state.items[i].body);
      for (var j = 0; j < sents.length; j++) {
        var s = sents[j].trim();
        if (s.length > 30 && !/[.؟!۔]$/.test(s)) out.push({ id: state.items[i].id, title: state.items[i].title, sentence: s.slice(0, 120) });
      }
    }
    return out.slice(0, limit || 40);
  }

  function vagueWords(limit) {
    var VAGUE = /(بعض|كثير|قليل|أشياء|حاجات|كذا|معين|مختلف|عدة)/;
    var out = [];
    for (var i = 0; i < state.items.length; i++) {
      var m = (state.items[i].body || '').match(VAGUE);
      if (m) out.push({ id: state.items[i].id, title: state.items[i].title, word: m[1] });
    }
    return out.slice(0, limit || 40);
  }

  function vagueDates(limit) {
    var VAGUE = /(قديما|حديثا|في يوم من الأيام|منذ زمن|في الماضي|في العصر القديم)/;
    var out = [];
    for (var i = 0; i < state.items.length; i++) {
      var m = (state.items[i].body || '').match(VAGUE);
      if (m) out.push({ id: state.items[i].id, title: state.items[i].title, phrase: m[1] });
    }
    return out.slice(0, limit || 40);
  }

  function oddNumbers(limit) {
    var out = [];
    for (var i = 0; i < state.items.length; i++) {
      var b = state.items[i].body || '';
      var m = b.match(/[٠-٩\d]{4,}/g);
      if (m) out.push({ id: state.items[i].id, title: state.items[i].title, numbers: uniq(m).slice(0, 5) });
    }
    return out.slice(0, limit || 40);
  }

  function allOfAbove(limit) {
    var out = [];
    for (var i = 0; i < state.items.length; i++) {
      var b = state.items[i].body || '';
      if (/(كل ما سبق|جميع ما سبق|لا شيء مما سبق)/.test(b)) out.push({ id: state.items[i].id, title: state.items[i].title });
    }
    return out.slice(0, limit || 40);
  }

  function openEndedCards(limit) {
    var out = [];
    for (var i = 0; i < state.items.length; i++) {
      var b = state.items[i].body || '';
      if (/(إلى آخره|إلخ|وغيرها|وماشابه)/.test(b)) out.push({ id: state.items[i].id, title: state.items[i].title });
    }
    return out.slice(0, limit || 40);
  }

  function twoIdeasCards(limit) {
    var out = [];
    for (var i = 0; i < state.items.length; i++) {
      var sents = splitSentences(state.items[i].body);
      if (sents.length >= 3) {
        var sets = sents.map(function (s) { return stem(tokens(s)[0] || ''); });
        if (uniq(sets).length === sents.length) out.push({ id: state.items[i].id, title: state.items[i].title, sentences: sents.length });
      }
    }
    return out.slice(0, limit || 30);
  }

  /* ================================================= 53. توليد كروت وأسئلة */
  function splitToCards(text, maxLen) {
    var max = maxLen || 220;
    var sents = splitSentences(text || '');
    var cards = [], buf = '';
    for (var i = 0; i < sents.length; i++) {
      if ((buf + ' ' + sents[i]).length > max && buf) { cards.push(buf.trim()); buf = sents[i]; }
      else buf = (buf ? buf + ' ' : '') + sents[i];
    }
    if (buf.trim()) cards.push(buf.trim());
    return cards.map(function (c, i) {
      var t = c.split(/[.،]/)[0].slice(0, 60);
      return { n: i + 1, title: t || ('كارت ' + (i + 1)), body: c };
    });
  }

  function reverseCard(id) {
    var rec = state.items[state.byId[id]];
    if (!rec) return null;
    return { q: rec.body.slice(0, 140), answer: rec.title, kind: 'reverse', id: id, explain: rec.source || '' };
  }

  function sentenceCards(id) {
    var rec = state.items[state.byId[id]];
    if (!rec) return [];
    return splitSentences(rec.body).map(function (s, i) {
      return { n: i + 1, q: s.slice(0, 120), answer: rec.title, source: rec.source };
    });
  }

  function practicalExercises(id) {
    var rec = state.items[state.byId[id]];
    if (!rec) return [];
    return [
      { kind: 'تطبيق', task: 'اكتب مثال من يومك على: ' + rec.title },
      { kind: 'شرح', task: 'اشرح «' + rec.title + '» في سطرين بكلامك.' },
      { kind: 'ربط', task: 'اربط «' + rec.title + '» بحاجة تانية قريت عنها في التطبيق.' }
    ];
  }

  function matchingExercise() {
    var picked = [];
    for (var i = 0; i < state.items.length && picked.length < 3; i++) {
      var r = state.items[i];
      if (r.title && r.body && r.body.length > 40) picked.push(r);
      if (i > 400) break;
    }
    if (picked.length < 3) return null;
    return {
      kind: 'توصيل',
      titles: picked.map(function (r) { return r.title; }),
      bodies: shuffle(picked.map(function (r) { return r.body.slice(0, 90); })),
      answer: picked.map(function (r) { return r.title + ' ← ' + r.body.slice(0, 30); })
    };
  }

  function questionOfDay() {
    var today = Math.floor(Date.now() / 86400000);
    var pool = [];
    for (var i = 0; i < state.items.length; i++) if (state.items[i].body && state.items[i].body.length > 80) pool.push(state.items[i].id);
    if (!pool.length) return null;
    var id = pool[hash32('q' + today) % pool.length];
    var q = makeQuestion(id, 'mcq');
    return { date: today, question: q, id: id };
  }

  function cardOfDay() {
    var today = Math.floor(Date.now() / 86400000);
    var pool = [];
    for (var i = 0; i < state.items.length; i++) if (state.items[i].body) pool.push(state.items[i]);
    if (!pool.length) return null;
    var r = pool[hash32('c' + today) % pool.length];
    return { id: r.id, title: r.title, body: r.body, source: r.source };
  }

  function nightCard() {
    var pool = [];
    for (var i = 0; i < state.items.length; i++) {
      var r = state.items[i];
      if (r.body && r.body.length < 200 && r.source) pool.push(r);
    }
    if (!pool.length) return null;
    var r2 = pool[hash32('n' + Math.floor(Date.now() / 86400000)) % pool.length];
    return { id: r2.id, title: r2.title, body: r2.body, note: 'بطاقة قصيرة قبل النوم' };
  }

  function dailyMix() {
    var today = Math.floor(Date.now() / 86400000);
    var kinds = ['mcq', 'tf', 'fill', 'reverse'];
    var pool = [];
    for (var i = 0; i < state.items.length; i++) if (state.items[i].body && state.items[i].body.length > 60) pool.push(state.items[i].id);
    var out = [];
    for (var k = 0; k < 4 && pool.length; k++) {
      var id = pool[hash32(today + ':' + k) % pool.length];
      if (kinds[k] === 'reverse') out.push(reverseCard(id));
      else out.push(makeQuestion(id, kinds[k]));
    }
    return out.filter(Boolean);
  }

  function challengeCard() {
    var hardest = null, level = 0;
    for (var i = 0; i < state.items.length && i < 2000; i++) {
      var d = difficulty(state.items[i]);
      if (d && d.level > level && state.items[i].body.length > 100) { level = d.level; hardest = state.items[i].id; }
    }
    if (!hardest) return null;
    return { level: level, question: makeQuestion(hardest, 'mcq'), note: 'بطاقة تحدي — أصعب مستوى عندك' };
  }

  /* ================================================= 54. مؤشرات القسم */
  function summarizeByImportance(section, n) {
    var items = [];
    for (var i = 0; i < state.items.length; i++) {
      if (normalize(state.items[i].section) !== normalize(section)) continue;
      items.push(state.items[i]);
    }
    var scored = items.map(function (r) {
      var s = splitSentences(r.body);
      return { r: r, score: (r.source ? 2 : 0) + s.length * 0.5 + (r.body.length > 120 ? 1 : 0) };
    }).sort(function (a, b) { return b.score - a.score; });
    return scored.slice(0, n || 5).map(function (x, i) { return { rank: i + 1, title: x.r.title, source: x.r.source }; });
  }

  function sectionReadingTime(section) {
    var words = 0, n = 0;
    for (var i = 0; i < state.items.length; i++) {
      if (normalize(state.items[i].section) !== normalize(section)) continue;
      words += tokens(state.items[i].body).length; n++;
    }
    return { section: section, items: n, words: words, minutes: Math.round(words / 180) };
  }

  function mindMap(limit) {
    var tree = {};
    for (var i = 0; i < state.items.length; i++) {
      var r = state.items[i];
      var sec = r.section || 'بلا قسم';
      var tag = (r.tags && r.tags[0]) || autoTags(r, 1)[0] || 'عام';
      if (!tree[sec]) tree[sec] = {};
      tree[sec][tag] = (tree[sec][tag] || 0) + 1;
    }
    var out = [];
    for (var s in tree) {
      var branches = Object.keys(tree[s]).map(function (k) { return { tag: k, items: tree[s][k] }; });
      branches.sort(function (a, b) { return b.items - a.items; });
      out.push({ section: s, branches: branches.slice(0, 6) });
    }
    out.sort(function (a, b) { return b.branches.length - a.branches.length; });
    return out.slice(0, limit || 20);
  }

  function sectionSpread(section) {
    var tags = {};
    for (var i = 0; i < state.items.length; i++) {
      if (normalize(state.items[i].section) !== normalize(section)) continue;
      var t = autoTags(state.items[i], 2);
      for (var j = 0; j < t.length; j++) tags[t[j]] = (tags[t[j]] || 0) + 1;
    }
    var counts = Object.keys(tags).map(function (k) { return tags[k]; });
    if (!counts.length) return { section: section, spread: 0, topics: 0 };
    var avg = counts.reduce(function (a, b) { return a + b; }, 0) / counts.length;
    var max = Math.max.apply(null, counts);
    return { section: section, topics: counts.length, spread: Math.round(100 * max / (avg * counts.length)) / 100 };
  }

  function splitSectionAdvice(section) {
    var st = sectionStats(section);
    var topics = topicCoverageInSection(section);
    var advice = [];
    if (st.items > 200) advice.push('القسم كبير (' + st.items + ' عنصر) — ينفع يتقسم');
    if (topics.topics.length > 8) advice.push('فيه ' + topics.topics.length + ' موضوع — كل موضوع يبقى قسم فرعي');
    return { section: section, items: st.items, topics: topics.topics.length, advice: advice };
  }

  function balanceIndex() {
    var counts = [];
    for (var s in state.entities) counts.push(state.entities[s].length);
    if (!counts.length) return null;
    var max = Math.max.apply(null, counts), min = Math.min.apply(null, counts);
    var avg = counts.reduce(function (a, b) { return a + b; }, 0) / counts.length;
    return { sections: counts.length, max: max, min: min, avg: Math.round(avg), ratio: Math.round(100 * max / (avg || 1)) / 100, balanced: max < avg * 3 };
  }

  function deadSections(store) {
    var seen = {};
    if (store) {
      try {
        var hist = JSON.parse(store.getItem('noor_ai_hist') || '[]');
        for (var i = 0; i < hist.length; i++) {
          var r = search(hist[i].q, { limit: 1 });
          if (r.results[0]) seen[r.results[0].section] = 1;
        }
      } catch (e) {}
    }
    var out = [];
    for (var s in state.entities) if (!seen[s]) out.push({ section: s, items: state.entities[s].length });
    out.sort(function (a, b) { return b.items - a.items; });
    return out.slice(0, 30);
  }

  function missingKeywords(limit) {
    var out = [];
    for (var i = 0; i < state.items.length; i++) {
      var r = state.items[i];
      if (!r.title || r.title.length > 45) continue;
      var tags = autoTags(r, 3);
      var nt = normalize(r.title);
      var missing = tags.filter(function (t) { return nt.indexOf(t) < 0; });
      if (missing.length >= 2) out.push({ id: r.id, title: r.title, missing: missing });
    }
    return out.slice(0, limit || 30);
  }

  function titleAttractiveness(limit) {
    var out = [];
    for (var i = 0; i < state.items.length; i++) {
      var r = state.items[i];
      if (!r.title) continue;
      var score = 0;
      if (r.title.length >= 10 && r.title.length <= 45) score += 2;
      if (/[؟:]/.test(r.title)) score += 1;
      if (!/^(عن|في|من)\s/.test(r.title)) score += 1;
      if (tokens(r.title).length >= 2) score += 1;
      out.push({ id: r.id, title: r.title, score: score });
    }
    out.sort(function (a, b) { return a.score - b.score; });
    return out.slice(0, limit || 30);
  }

  /* ================================================= 55. تشغيل وتقارير الاستخدام */
  function whereStopped(store) {
    var last = null;
    if (store) { try { last = JSON.parse(store.getItem('noor_ai_last') || 'null'); } catch (e) {} }
    if (!last) return { found: false, note: 'مفيش موضع محفوظ — هيتحفظ أول ما تفتح بطاقة' };
    var rec = state.items[state.byId[last.id]];
    return { found: true, id: last.id, title: rec ? rec.title : '', at: last.at, note: rec ? 'وقفت عند: ' + rec.title : 'العنصر مش موجود' };
  }

  function savePosition(store, id) {
    if (!store) return false;
    try { store.setItem('noor_ai_last', JSON.stringify({ id: id, at: Date.now() })); return true; } catch (e) { return false; }
  }

  function empiricalDifficulty(store, limit) {
    var db = {};
    if (store) { try { db = JSON.parse(store.getItem(MISTAKES_KEY) || '{}'); } catch (e) {} }
    var out = [];
    for (var id in db) {
      var total = db[id].ok + db[id].no;
      if (total < 2) continue;
      out.push({ id: id, attempts: total, accuracy: Math.round(100 * db[id].ok / total), empirical: Math.round(100 * db[id].no / total) });
    }
    out.sort(function (a, b) { return b.empirical - a.empirical; });
    return out.slice(0, limit || 30);
  }

  function answerSpeed(store) {
    var db = {};
    if (store) { try { db = JSON.parse(store.getItem(MISTAKES_KEY) || '{}'); } catch (e) {} }
    var times = [];
    for (var id in db) if (db[id].last) times.push(db[id].last);
    if (times.length < 2) return { answers: times.length, perMinute: 0, note: 'محتاج إجابات أكتر' };
    times.sort(function (a, b) { return a - b; });
    var span = (times[times.length - 1] - times[0]) / 60000;
    return { answers: times.length, perMinute: span > 0 ? Math.round(100 * times.length / span) / 100 : 0 };
  }

  function consistencyIndex() {
    var lens = [];
    for (var i = 0; i < state.items.length; i++) if (state.items[i].body) lens.push(state.items[i].body.length);
    if (!lens.length) return null;
    var avg = lens.reduce(function (a, b) { return a + b; }, 0) / lens.length;
    var variance = lens.reduce(function (a, b) { return a + Math.pow(b - avg, 2); }, 0) / lens.length;
    var sd = Math.sqrt(variance);
    return { avg: Math.round(avg), sd: Math.round(sd), cv: Math.round(100 * sd / avg) / 100, consistent: sd / avg < 0.8 };
  }

  function sizeImpact(beforeChars, afterChars) {
    var diff = (afterChars || 0) - (beforeChars || 0);
    return { beforeKB: Math.round((beforeChars || 0) / 1024), afterKB: Math.round((afterChars || 0) / 1024), diffKB: Math.round(diff / 1024), note: diff > 0 ? 'زاد' : (diff < 0 ? 'قل' : 'زي ما هو') };
  }

  function twoWeekPlan(section) {
    var path = learningPath(section, 40);
    if (!path.length) path = learningPath('', 40);
    var per = Math.max(1, Math.ceil(path.length / 14));
    var out = [];
    for (var i = 0; i < 14; i++) {
      var chunk = path.slice(i * per, (i + 1) * per);
      if (!chunk.length) break;
      out.push({ day: i + 1, count: chunk.length, first: chunk[0].title });
    }
    return out;
  }

  function heavyItems(limit) {
    var out = [];
    for (var i = 0; i < state.items.length; i++) {
      out.push({ id: state.items[i].id, title: state.items[i].title, chars: (state.items[i].body || '').length });
    }
    out.sort(function (a, b) { return b.chars - a.chars; });
    var total = out.reduce(function (a, b) { return a + b.chars; }, 0);
    return { items: out.slice(0, limit || 20), totalChars: total, totalKB: Math.round(total / 1024) };
  }

  function unknownNames(limit) {
    // كلمات بحرف كبير في نص عربي مش موجودة في فهرس الأعلام
    var known = state.tagNames || {};
    var out = [];
    for (var w in state.vocab) {
      if (w.length < 4 || known[w]) continue;
      if (state.vocab[w] > 3) continue;
      if (!/^(ابو|ابن|بنت|عبد)/.test(w)) continue;
      out.push({ word: w, count: state.vocab[w] });
    }
    return out.slice(0, limit || 40);
  }

  function titleConflicts(limit) {
    var out = [];
    for (var i = 0; i < state.items.length; i++) {
      var r = state.items[i];
      if (!r.title) continue;
      var m = r.title.match(/^(.*?)\s*\((.*?)\)/);
      if (m) {
        var base = normalize(m[1]);
        for (var j = 0; j < state.items.length; j++) {
          if (j === i) continue;
          var o = state.items[j];
          if (normalize(o.title) === base) { out.push({ a: r.title, b: o.title }); break; }
        }
      }
    }
    return out.slice(0, limit || 30);
  }

  function hadithGradeIssues(limit) {
    var GRADES = /(صحيح|حسن|ضعيف|موضوع|متفق عليه)/;
    var out = [];
    for (var i = 0; i < state.items.length; i++) {
      var r = state.items[i];
      if (r.type !== 'حديث') continue;
      var text = (r.source || '') + ' ' + (r.body || '');
      if (!GRADES.test(text)) out.push({ id: r.id, title: r.title, why: 'حديث بدون درجة' });
    }
    return out.slice(0, limit || 30);
  }

  function wordSpread(term, limit) {
    var s = stem(normalize(term));
    var bySec = {};
    var r = postRange(s);
    if (!r) return [];
    for (var p = r[0]; p < r[1]; p++) {
      var rec = state.items[state.flat[p * 2]];
      var sec = rec.section || 'بلا قسم';
      bySec[sec] = (bySec[sec] || 0) + 1;
    }
    var out = [];
    for (var k in bySec) out.push({ section: k, count: bySec[k] });
    out.sort(function (a, b) { return b.count - a.count; });
    return out.slice(0, limit || 20);
  }

  function suggestedSections(limit) {
    var untagged = {};
    for (var i = 0; i < state.items.length; i++) {
      var r = state.items[i];
      if (r.section && (r.tags || []).length) continue;
      var t = autoTags(r, 1)[0];
      if (!t) continue;
      untagged[t] = (untagged[t] || 0) + 1;
    }
    var out = [];
    for (var k in untagged) if (untagged[k] >= 3) out.push({ suggested: k, items: untagged[k] });
    out.sort(function (a, b) { return b.items - a.items; });
    return out.slice(0, limit || 15);
  }

  function whatChanged(oldItems, newItems) {
    var d = diffDatasets(oldItems, newItems);
    return {
      added: d.added, removed: d.removed, changed: d.changed,
      headline: 'الجديد: ' + d.added + ' · اتشال: ' + d.removed + ' · اتعدّل: ' + d.changed,
      sample: d.addedItems.slice(0, 5)
    };
  }

  /* ================================================= 56. بطاقات وأسئلة إضافية */
  function rulingQuiz(limit) {
    return extractRulings(limit || 20).map(function (r) {
      return { q: 'إيه الحكم في: ' + r.ruling.slice(0, 90), answer: r.ruling, source: r.source || 'بلا مصدر' };
    });
  }

  function questionInBody(limit) {
    var out = [];
    for (var i = 0; i < state.items.length; i++) {
      var b = state.items[i].body || '';
      if (b.indexOf('؟') >= 0 && state.items[i].title.indexOf('؟') < 0) {
        out.push({ id: state.items[i].id, title: state.items[i].title, q: b.slice(b.indexOf('؟') - 60, b.indexOf('؟') + 1) });
      }
    }
    return out.slice(0, limit || 40);
  }

  function ruleCards(limit) {
    var out = [];
    for (var i = 0; i < state.items.length; i++) {
      var sents = splitSentences(state.items[i].body);
      for (var j = 0; j < sents.length; j++) {
        if (/(إذا|لو|من|كل من)\s/.test(sents[j]) && /(فهو|فهي|فمن|فقد|فـ|فإن|فعليه|فلا)/.test(sents[j])) {
          out.push({ id: state.items[i].id, rule: sents[j].slice(0, 160), source: state.items[i].source });
          break;
        }
      }
    }
    return out.slice(0, limit || 30);
  }

  function conditionalRuleCard() {
    var cards = ruleCards(1);
    if (!cards.length) return null;
    return { q: 'كمّل القاعدة: ' + cards[0].rule.split(/(فهو|فهي|فمن|فقد|فـ|فإن|فعليه|فلا)/)[0] + '…', answer: cards[0].rule, source: cards[0].source };
  }

  function whoDidIt(limit) {
    var out = [];
    for (var i = 0; i < state.items.length && out.length < (limit || 15); i++) {
      var r = state.items[i];
      var tags = r.tags || [];
      if (!tags.length) continue;
      var m = (r.body || '').match(/(فعل|قال|بنى|قتل|خرج|هاجر|دعا)/);
      if (m) out.push({ q: 'مين ' + m[1] + '؟', answer: tags[0], source: r.source, id: r.id });
    }
    return out;
  }

  function whoSaid(limit) {
    var out = [];
    for (var i = 0; i < state.items.length && out.length < (limit || 15); i++) {
      var r = state.items[i];
      var m = (r.body || '').match(/(قال|قالت)\s+(.{3,30}?):/);
      if (m) out.push({ q: 'مين اللي ' + m[1] + ' «' + m[2] + '»؟', answer: r.title, source: r.source, id: r.id });
    }
    return out;
  }

  function questionFromTitle(id) {
    var rec = state.items[state.byId[id]];
    if (!rec) return null;
    return { q: 'إيه اللي تعرفه عن «' + rec.title + '»؟', answer: rec.body.slice(0, 160), source: rec.source };
  }

  function questionFromBody(id) {
    var rec = state.items[state.byId[id]];
    if (!rec) return null;
    var words = pickWords(rec, 5);
    if (!words.length) return null;
    var w = words[0];
    return { q: 'في «' + rec.title + '»: مين أو إيه اللي ' + w + '؟', answer: rec.body.slice(0, 160), source: rec.source };
  }

  function questionFromTwo(a, b) {
    var A = state.items[state.byId[a]], B = state.items[state.byId[b]];
    if (!A || !B) return null;
    var cmp = compare(A.id, B.id);
    return {
      q: 'إيه الفرق بين «' + A.title + '» و«' + B.title + '»؟',
      answer: 'اللي في الأول بس: ' + cmp.onlyA.slice(0, 6).join('، ') + ' · اللي في التاني بس: ' + cmp.onlyB.slice(0, 6).join('، '),
      source: A.source + ' / ' + B.source
    };
  }

  function threeLevelQuestion(id) {
    var easy = makeQuestion(id, 'tf');
    var mid = makeQuestion(id, 'mcq');
    var hard = makeQuestion(id, 'fill');
    return { easy: easy, medium: mid, hard: hard };
  }

  function guessCard() {
    var pool = [];
    for (var i = 0; i < state.items.length && i < 800; i++) if (state.items[i].body && state.items[i].body.length > 50) pool.push(state.items[i]);
    if (!pool.length) return null;
    var r = pool[Math.floor(Math.random() * pool.length)];
    return { clue: autoTags(r, 3).join(' · '), answer: r.title, source: r.source, id: r.id };
  }

  function learningChain(id, n) {
    var chain = [id], cur = id;
    for (var i = 0; i < (n || 3) - 1; i++) {
      var rel = related(cur, 3).filter(function (x) { return chain.indexOf(x.id) < 0; });
      if (!rel.length) break;
      cur = rel[0].id;
      chain.push(cur);
    }
    return chain.map(function (x) {
      var r = state.items[state.byId[x]];
      return { id: x, title: r ? r.title : '', section: r ? r.section : '' };
    });
  }

  function storyFromCards(startId, n) {
    var chain = learningChain(startId, n || 4);
    return {
      title: 'قصة من ' + chain.length + ' كروت',
      cards: chain,
      text: chain.map(function (c, i) { return (i + 1) + ') ' + c.title; }).join(' ثم ')
    };
  }

  /* ================================================= 57. تغطية وإحصاء */
  function hardCoverage() {
    var hard = 0, withSrc = 0, long = 0;
    for (var i = 0; i < state.items.length; i++) {
      var d = difficulty(state.items[i]);
      if (!d || d.level < 4) continue;
      hard++;
      if (state.items[i].source) withSrc++;
      if ((state.items[i].body || '').length > 150) long++;
    }
    return { hardItems: hard, withSource: withSrc, wellExplained: long, percentExplained: hard ? Math.round(100 * long / hard) : 0 };
  }

  function questionRatio() {
    var withQ = 0;
    for (var i = 0; i < state.items.length; i++) {
      var t = state.items[i].title || '';
      if (/[؟]/.test(t) || /^(مين|ما|إيه|ايه|متى|أين|فين|كيف|ازاي|لماذا|ليه|كم|كام|هل)\s/.test(t)) withQ++;
    }
    return { withQuestion: withQ, total: state.items.length, percent: state.items.length ? Math.round(1000 * withQ / state.items.length) / 10 : 0 };
  }

  function explanationCopied(limit) {
    var out = [];
    for (var i = 0; i < state.items.length; i++) {
      var r = state.items[i];
      if (!r.title) continue;
      var b = normalize(r.body);
      if (b.indexOf(normalize(r.title)) === 0 && b.length < normalize(r.title).length + 15) {
        out.push({ id: r.id, title: r.title, note: 'الشرح = العنوان تقريبًا' });
      }
    }
    return out.slice(0, limit || 40);
  }

  function sectionSpreadSafe(section) { return sectionSpread(section); }

  function smallSectionsMerge(limit) {
    var out = [];
    for (var s in state.entities) {
      var n = state.entities[s].length;
      if (n <= 2) out.push({ section: s, items: n });
    }
    out.sort(function (a, b) { return a.items - b.items; });
    return out.slice(0, limit || 30);
  }

  function mergeSavings() {
    var cands = mergeCandidates(60);
    var saved = 0;
    for (var i = 0; i < cands.length; i++) saved += Math.min(cands[i].lens[0], cands[i].lens[1]);
    return { pairs: cands.length, savedChars: saved, savedKB: Math.round(saved / 1024) };
  }

  function unitVariants(limit) {
    var out = [];
    for (var i = 0; i < state.items.length; i++) {
      var b = state.items[i].body || '';
      if (/(كيلو|كجم|كم|سم|متر|لتر|جرام)/.test(b)) out.push({ id: state.items[i].id, title: state.items[i].title });
    }
    return out.slice(0, limit || 30);
  }

  function needsImage(limit) {
    var out = [];
    for (var i = 0; i < state.items.length; i++) {
      var b = state.items[i].body || '';
      if (/(كما في الصورة|انظر الشكل|الصورة توضح|الشكل التالي)/.test(b)) out.push({ id: state.items[i].id, title: state.items[i].title });
    }
    return out.slice(0, limit || 30);
  }

  /* ================================================= 58. استخدام المتعلم */
  function usedFeatures(store) {
    var log = [];
    if (store) { try { log = JSON.parse(store.getItem('noor_ai_tools') || '[]'); } catch (e) {} }
    var counts = {};
    for (var i = 0; i < log.length; i++) counts[log[i]] = (counts[log[i]] || 0) + 1;
    var out = [];
    for (var k in counts) out.push({ tool: k, uses: counts[k] });
    out.sort(function (a, b) { return b.uses - a.uses; });
    return out;
  }

  function repeatedInSessions(store) {
    var db = {};
    if (store) { try { db = JSON.parse(store.getItem(MISTAKES_KEY) || '{}'); } catch (e) {} }
    var out = [];
    for (var id in db) {
      var total = db[id].ok + db[id].no;
      if (total >= 3) out.push({ id: id, attempts: total, wrong: db[id].no });
    }
    out.sort(function (a, b) { return b.attempts - a.attempts; });
    return out.slice(0, 30);
  }

  function timeToFirstCorrect(store) {
    var db = {};
    if (store) { try { db = JSON.parse(store.getItem(MISTAKES_KEY) || '{}'); } catch (e) {} }
    var first = null, firstWrong = null;
    for (var id in db) {
      if (db[id].ok > 0 && (first === null || db[id].last < first)) first = db[id].last;
      if (db[id].no > 0 && (firstWrong === null || db[id].last < firstWrong)) firstWrong = db[id].last;
    }
    if (first === null) return { found: false };
    return { found: true, firstCorrectAt: first, firstWrongAt: firstWrong, minutesAfterFirstWrong: (firstWrong && first > firstWrong) ? Math.round((first - firstWrong) / 60000) : null };
  }

  function fastForgetting(store) {
    var srsData = {};
    if (store) { try { srsData = JSON.parse(store.getItem('noor_ai_srs') || '{}'); } catch (e) {} }
    var out = [];
    for (var id in srsData) {
      if ((srsData[id].ease || 2.5) < 2.0) out.push({ id: id, ease: srsData[id].ease, interval: srsData[id].interval });
    }
    out.sort(function (a, b) { return a.ease - b.ease; });
    return out.slice(0, 30);
  }

  function guessingIndex(store) {
    var db = {};
    if (store) { try { db = JSON.parse(store.getItem(MISTAKES_KEY) || '{}'); } catch (e) {} }
    var quick = 0, total = 0;
    var times = [];
    for (var id in db) {
      if (!db[id].last) continue;
      times.push(db[id].last);
      total += db[id].ok + db[id].no;
    }
    times.sort(function (a, b) { return a - b; });
    for (var i = 1; i < times.length; i++) if (times[i] - times[i - 1] < 3000) quick++;
    return { quickAnswers: quick, answers: total, ratio: times.length > 1 ? Math.round(100 * quick / (times.length - 1)) / 100 : 0, note: 'إجابات أقل من ٣ ثواني = تخمين محتمل' };
  }

  function nearMastery(store) {
    var ms = memoryStrength(store);
    return ms.filter(function (x) { return x.strength >= 75; }).slice(0, 15);
  }

  function timeDistribution(store) {
    var db = {};
    if (store) { try { db = JSON.parse(store.getItem(MISTAKES_KEY) || '{}'); } catch (e) {} }
    var bySec = {}, lastBy = {};
    for (var id in db) {
      var rec = state.items[state.byId[id]];
      if (!rec || !db[id].last) continue;
      var s = rec.section || 'بلا قسم';
      if (!bySec[s]) { bySec[s] = 0; lastBy[s] = 0; }
      bySec[s] += db[id].ok + db[id].no;
      if (db[id].last > lastBy[s]) lastBy[s] = db[id].last;
    }
    var out = [];
    for (var k in bySec) out.push({ section: k, answers: bySec[k], lastAt: lastBy[k] });
    out.sort(function (a, b) { return b.answers - a.answers; });
    return out.slice(0, 15);
  }

  function progressMap(store) {
    var asked = askedRatio(store);
    var ms = memoryStrength(store);
    var due = 0;
    if (store) {
      try {
        var srsData = JSON.parse(store.getItem('noor_ai_srs') || '{}');
        var today = Math.floor(Date.now() / 86400000);
        for (var id in srsData) if ((srsData[id].due || 0) <= today) due++;
      } catch (e) {}
    }
    return { items: state.items.length, asked: asked.asked, askedPercent: asked.percent, tracked: ms.reduce(function (a, b) { return a + b.cards; }, 0), dueToday: due };
  }

  function planAdherence(store) {
    var hist = [];
    if (store) { try { hist = JSON.parse(store.getItem('noor_ai_hist') || '[]'); } catch (e) {} }
    var days = {}, out = [];
    for (var i = 0; i < hist.length; i++) {
      var d = new Date(hist[i].t); d.setHours(0, 0, 0, 0);
      days[d.getTime()] = (days[d.getTime()] || 0) + 1;
    }
    var keys = Object.keys(days).sort();
    var streak = 0;
    for (var k = keys.length - 1; k >= 0; k--) {
      if (days[keys[k]] > 0) streak++; else break;
    }
    return { activeDays: keys.length, streak: streak, lastDays: keys.slice(-7).map(function (x) { return { day: new Date(+x).toISOString().slice(0, 10), questions: days[x] }; }) };
  }

  function predictNextQuery(store) {
    var hist = [];
    if (store) { try { hist = JSON.parse(store.getItem('noor_ai_hist') || '[]'); } catch (e) {} }
    if (hist.length < 2) return { suggestions: [], note: 'محتاج أسئلة أكتر' };
    var last = hist[hist.length - 1].q;
    var r = search(last, { limit: 1 });
    var sugg = r.results.length ? suggestQuestions(understand(r.results[0].title)) : [];
    return { suggestions: sugg.slice(0, 4), basedOn: last };
  }

  /* ================================================= 59. مواضيع وأقسام */
  function sectionOfWeek() {
    var week = Math.floor(Date.now() / (7 * 86400000));
    var secs = Object.keys(state.entities).sort();
    if (!secs.length) return null;
    var s = secs[hash32('s' + week) % secs.length];
    return { section: s, items: state.entities[s].length };
  }

  function wordOfDay() {
    var day = Math.floor(Date.now() / 86400000);
    var words = Object.keys(state.vocab).filter(function (w) { return w.length >= 5; });
    if (!words.length) return null;
    var w = words[hash32('w' + day) % words.length];
    var r = search(w, { limit: 1 });
    return { word: w, meaning: r.results.length ? r.results[0].quote : 'مفيش شرح', source: r.results.length ? r.results[0].source : '' };
  }

  function rootNetwork(term) {
    var rk = rootKey(stem(normalize(term)));
    var ids = state.roots[rk] || [];
    return {
      root: rk,
      forms: ids.slice(0, 15).map(function (id) { return { term: state.terms[id], df: state.dfArr[id] }; }),
      count: ids.length
    };
  }

  function ambiguousNames(limit) {
    var byNorm = {};
    for (var w in state.vocab) {
      var k = rootKey(w);
      if (!byNorm[k]) byNorm[k] = [];
      byNorm[k].push(w);
    }
    var out = [];
    for (var kk in byNorm) {
      if (byNorm[kk].length > 4) out.push({ root: kk, forms: byNorm[kk].slice(0, 8), count: byNorm[kk].length });
    }
    out.sort(function (a, b) { return b.count - a.count; });
    return out.slice(0, limit || 20);
  }

  function wrongSection(limit) {
    var out = [];
    for (var i = 0; i < state.items.length; i++) {
      var r = state.items[i];
      if (!r.section || !r.body || r.body.length < 60) continue;
      var cls = classify(r.title + ' ' + r.body);
      if (cls.length && cls[0].section !== r.section && cls[0].p > 0.75) {
        out.push({ id: r.id, title: r.title, current: r.section, suggested: cls[0].section, confidence: cls[0].p });
      }
    }
    return out.slice(0, limit || 30);
  }

  function splitLessons(section, n) {
    var items = [];
    for (var i = 0; i < state.items.length; i++) if (normalize(state.items[i].section) === normalize(section)) items.push(state.items[i]);
    if (!items.length) return [];
    var parts = Math.max(1, n || 4);
    var per = Math.ceil(items.length / parts);
    var out = [];
    for (var p = 0; p < parts; p++) {
      var chunk = items.slice(p * per, (p + 1) * per);
      if (!chunk.length) break;
      out.push({ lesson: p + 1, items: chunk.length, first: chunk[0].title, last: chunk[chunk.length - 1].title });
    }
    return out;
  }

  function orderSection(section) {
    var items = [];
    for (var i = 0; i < state.items.length; i++) if (normalize(state.items[i].section) === normalize(section)) items.push(state.items[i]);
    return items.map(function (r) {
      var d = difficulty(r);
      return { id: r.id, title: r.title, level: d ? d.level : 3 };
    }).sort(function (a, b) { return a.level - b.level; });
  }

  function startHere() {
    var path = learningPath('', 3);
    return { steps: path, note: 'ابدأ من هنا — أقصر وأسهل ٣ عناصر' };
  }

  function moodSuggest(mood) {
    var MAP = {
      'زعلان': ['الصبر', 'الفرج', 'اليسر'], 'خايف': ['التوكل', 'الأمن', 'الحفظ'],
      'مهموم': ['الدعاء', 'الهم', 'الذكر'], 'محتاج رزق': ['الرزق', 'الزكاة', 'البركة'],
      'مريض': ['الشفاء', 'الصبر', 'الدعاء'], 'فرحان': ['الشكر', 'الحمد', 'النعم']
    };
    var keys = Object.keys(MAP);
    var pick = null;
    for (var i = 0; i < keys.length; i++) if (mood && mood.indexOf(keys[i]) >= 0) { pick = keys[i]; break; }
    if (!pick) return { mood: mood || '', topics: [], note: 'مش فاهم الحالة — جرّب: ' + keys.join('، ') };
    var out = [];
    for (var j = 0; j < MAP[pick].length; j++) {
      var r = search(MAP[pick][j], { limit: 1 });
      if (r.results.length) out.push({ topic: MAP[pick][j], id: r.results[0].id, title: r.results[0].title });
    }
    return { mood: pick, topics: out, note: 'اقتراح محتوى موجود بس — مش فتوى ولا علاج' };
  }

  function wirdCalculator(pages, days) {
    var p = pages || 2, d = days || 30;
    var perDay = p / d;
    return { pages: p, days: d, perDay: Math.round(perDay * 100) / 100, perDayMinutes: Math.round(perDay * 1.5 * 10) / 10 };
  }

  function textFingerprint(id) {
    var rec = state.items[state.byId[id]];
    if (!rec) return null;
    var toks = tokens(rec.body);
    var sh = [];
    for (var i = 0; i + 5 <= toks.length; i++) sh.push(hash32(toks.slice(i, i + 5).join(' ')));
    sh.sort(function (a, b) { return a - b; });
    return { id: id, shingles: sh.length, fingerprint: sh.slice(0, 8).map(function (x) { return x.toString(16); }).join('-') };
  }

  function cardOwner(id) {
    var rec = state.items[state.byId[id]];
    if (!rec) return null;
    return { id: id, section: rec.section, type: rec.type, tags: rec.tags, source: rec.source };
  }

  function rateCard(id) {
    var rec = state.items[state.byId[id]];
    if (!rec) return null;
    var score = 0, notes = [];
    if (rec.source) { score += 30; } else notes.push('بلا مصدر');
    if ((rec.body || '').length > 100) { score += 25; } else notes.push('شرح قصير');
    if (splitSentences(rec.body).length >= 2) { score += 20; } else notes.push('جملة واحدة');
    if (rec.section) { score += 15; } else notes.push('بلا قسم');
    if ((rec.tags || []).length) { score += 10; } else notes.push('بلا وسوم');
    return { id: id, title: rec.title, score: score, notes: notes };
  }

  function hardWords(id, limit) {
    var rec = state.items[state.byId[id]];
    if (!rec) return [];
    var out = [];
    var toks = tokens(rec.body);
    for (var i = 0; i < toks.length; i++) {
      var w = toks[i];
      if (w.length < 5) continue;
      var df = dfOf(stem(w));
      if (df <= 1) out.push({ word: w, df: df });
    }
    return out.slice(0, limit || 10);
  }

  function classifyQuestion(text) {
    var cls = classify(text);
    var u = understand(text);
    return { question: text, qtype: u.qtype, dialect: u.dialect, sections: cls };
  }

  function narratorTree(limit) {
    var RE = /(عن|حدثنا|حدثني|أخبرنا)\s+([\u0621-\u064A\s]{3,25})/g;
    var edges = {};
    for (var i = 0; i < state.items.length; i++) {
      var b = state.items[i].body || '';
      var m, count = 0;
      while ((m = RE.exec(b)) && count++ < 5) {
        var name = m[2].trim().split(/\s+/).slice(0, 2).join(' ');
        if (name.length < 4) continue;
        if (!edges[name]) edges[name] = 0;
        edges[name]++;
      }
    }
    var out = [];
    for (var k in edges) out.push({ narrator: k, links: edges[k] });
    out.sort(function (a, b) { return b.links - a.links; });
    return out.slice(0, limit || 30);
  }

  function peopleRelations(limit) {
    var pairs = {};
    for (var i = 0; i < state.items.length; i++) {
      var tags = state.items[i].tags || [];
      for (var a = 0; a < tags.length; a++) {
        for (var b = a + 1; b < tags.length; b++) {
          var k = [tags[a], tags[b]].sort().join(' + ');
          pairs[k] = (pairs[k] || 0) + 1;
        }
      }
    }
    var out = [];
    for (var p in pairs) out.push({ relation: p, items: pairs[p] });
    out.sort(function (x, y) { return y.items - x.items; });
    return out.slice(0, limit || 30);
  }

  function sectionCompareQuiz(a, b) {
    var A = sectionStats(a), B = sectionStats(b);
    if (!A.items || !B.items) return null;
    return {
      q: 'أنهي قسم فيه عناصر أكتر: «' + a + '» ولا «' + b + '»؟',
      answer: A.items >= B.items ? a : b,
      detail: a + ': ' + A.items + ' · ' + b + ': ' + B.items
    };
  }

  /* ============================================ 44. حفظ الفهرس واسترجاعه */
  function serializeIndex() {
    if (!state.built) return null;
    var vocab = {};
    for (var w in state.vocab) vocab[w] = state.vocab[w];
    return {
      v: VERSION, docs: state.items.length, terms: state.terms.slice(),
      df: state.dfArr, start: state.postStart, flat: state.flat, docLen: state.docLen,
      avgLen: state.avgLen, vocab: vocab, lite: !!state.lite
    };
  }

  function loadIndex(blob) {
    if (!blob || !blob.terms || !blob.flat) return false;
    if (blob.docs !== state.items.length) return false;
    state.terms = blob.terms;
    state.dfArr = blob.df;
    state.postStart = blob.start;
    state.flat = blob.flat;
    state.docLen = blob.docLen;
    state.avgLen = blob.avgLen || 1;
    state.vocab = blob.vocab || {};
    state.termMap = {};
    var i;
    for (i = 0; i < state.terms.length; i++) state.termMap[state.terms[i]] = i;
    state.roots = {};
    for (i = 0; i < state.terms.length; i++) {
      var rk = rootKey(state.terms[i]);
      if (!state.roots[rk]) state.roots[rk] = [];
      if (state.roots[rk].length < 40) state.roots[rk].push(i);
    }
    state.vocabFirst = {};
    for (var w in state.vocab) {
      var c = w.charAt(0);
      if (!state.vocabFirst[c]) state.vocabFirst[c] = [];
      if (state.vocabFirst[c].length < 6000) state.vocabFirst[c].push(w);
    }
    state.ngram = {};
    state.entities = {};
    state.tagNames = {};
    for (var k = 0; k < state.items.length; k++) {
      var rec = state.items[k];
      if (rec.section) {
        if (!state.entities[rec.section]) state.entities[rec.section] = [];
        state.entities[rec.section].push(k);
      }
      for (var tg = 0; tg < (rec.tags || []).length; tg++) if (rec.tags[tg]) state.tagNames[rec.tags[tg]] = 1;
    }
    state.built = true;
    state.dirty = false;
    state.lastBuild = { docs: state.items.length, ms: 0, fromStore: true };
    tfCache = {};
    return true;
  }

  /* ============================================ 45. قياس على الجهاز */
  function selfTest(opts) {
    opts = opts || {};
    var t0 = nowMs();
    var idx = buildIndex();
    var buildMs = nowMs() - t0;
    var qs = opts.queries || ['الصبر', 'ملك الموت', 'قصة يوسف', 'أركان الإسلام', 'دعاء الهم',
      'الزكاة', 'حديث النية', 'الكعبة', 'الصلاة', 'سبب نزول سورة الكوثر'];
    var times = [], hits = 0;
    for (var i = 0; i < qs.length; i++) {
      var t = nowMs();
      var r = search(qs[i]);
      times.push(nowMs() - t);
      if (r.found) hits++;
    }
    times.sort(function (a, b) { return a - b; });
    var mem = '';
    try {
      if (typeof performance !== 'undefined' && performance.memory) {
        mem = Math.round(performance.memory.usedJSHeapSize / 1048576);
      }
    } catch (e) {}
    return {
      docs: idx.docs, terms: idx.terms, pairs: idx.pairs, buildMs: buildMs,
      searchP50: times[Math.floor(times.length / 2)],
      searchP95: times[Math.floor(times.length * 0.95)],
      searchMax: times[times.length - 1],
      answered: hits + '/' + qs.length, heapMB: mem,
      ua: (typeof navigator !== 'undefined' ? navigator.userAgent : 'node')
    };
  }



  /* ============================================ 46. فحص ذاتي آمن */
  // بيتنادى لوحده أول ما القسم يفتح. عمره ما بيرمي خطأ.
  function runDiagnostics(opts) {
    opts = opts || {};
    var rep = { at: Date.now(), version: VERSION, ok: true, docs: state.items.length, steps: [], warnings: [] };
    function step(name, fn) {
      var t = nowMs();
      try {
        var r = fn();
        rep.steps.push({ name: name, ok: true, ms: nowMs() - t, detail: r });
        return r;
      } catch (e) {
        rep.ok = false;
        rep.steps.push({ name: name, ok: false, ms: nowMs() - t, error: (e && e.message) ? e.message : 'خطأ' });
        return null;
      }
    }
    step('build', function () { return buildIndex(); });
    step('search', function () { return search(opts.q || 'الصبر').results.length; });
    step('answer', function () { return answer(opts.q || 'الصبر').found; });
    step('question', function () {
      for (var i = 0; i < state.items.length; i++) {
        if (state.items[i].body && state.items[i].body.length > 60) return !!makeQuestion(state.items[i].id, 'mcq');
      }
      return 'مفيش محتوى كافي';
    });
    step('reports', function () { return quality().length; });
    step('persist', function () { var b = serializeIndex(); return b ? b.flat.length : 0; });
    var slow = rep.steps.filter(function (x) { return x.ms > (opts.slowMs || 4000); });
    if (slow.length) rep.warnings.push('خطوات بطيئة: ' + slow.map(function (x) { return x.name + ' ' + x.ms + 'ms'; }).join(', '));
    if (!state.items.length) { rep.ok = false; rep.warnings.push('مفيش محتوى محمّل'); }
    try {
      if (typeof localStorage !== 'undefined') localStorage.setItem('noor_ai_diag', JSON.stringify(rep));
    } catch (e) {}
    return rep;
  }

  function getDiagnostics() {
    try {
      if (typeof localStorage === 'undefined') return null;
      return JSON.parse(localStorage.getItem('noor_ai_diag') || 'null');
    } catch (e) { return null; }
  }

  // تنفيذ آمن لأي ميزة: لو وقعت، بيرجّع رسالة عربية بدل ما يوقع القسم
  function guard(name, fn, fallback) {
    try { return { ok: true, value: fn() }; }
    catch (e) {
      var msg = (fallback || 'الميزة دي مش شغالة دلوقتي') + ' (' + name + ')';
      try { console.warn('[NoorAI] ' + name, e); } catch (e2) {}
      return { ok: false, error: msg, detail: (e && e.message) ? e.message : '' };
    }
  }



  /* ============================================ 47. تخزين الفهرس في IndexedDB */
  // الفهرسة بتتعمل مرة واحدة على الجهاز، وبعد كده بتفتح في ثانية.
  function idbOpen(name, cb) {
    var fired = false;
    function once(v) { if (fired) return; fired = true; cb(v); }
    if (typeof indexedDB === 'undefined') { once(null); return; }
    // على file:// أو في متصفح بيقفل IndexedDB ممكن الطلب ما يردش خالص — بنستنى ثانية ونكمّل.
    var timer = (typeof setTimeout === 'function') ? setTimeout(function () { once(null); }, 1500) : null;
    try {
      var req = indexedDB.open(name || 'noor_ai', 1);
      req.onupgradeneeded = function (e) {
        var db = e.target.result;
        if (!db.objectStoreNames.contains('index')) db.createObjectStore('index');
      };
      req.onsuccess = function (e) { if (timer) clearTimeout(timer); once(e.target.result); };
      req.onerror = function () { if (timer) clearTimeout(timer); once(null); };
      req.onblocked = function () { if (timer) clearTimeout(timer); once(null); };
    } catch (err) { if (timer) clearTimeout(timer); once(null); }
  }

  function saveIndexToIDB(cb, name) {
    var blob = serializeIndex();
    if (!blob) { if (cb) cb({ ok: false, reason: 'الفهرس مش جاهز' }); return; }
    idbOpen(name, function (db) {
      if (!db) { if (cb) cb({ ok: false, reason: 'IndexedDB مش متاح' }); return; }
      try {
        var tx = db.transaction('index', 'readwrite');
        tx.objectStore('index').put(blob, 'v1');
        tx.oncomplete = function () { if (cb) cb({ ok: true, docs: blob.docs }); };
        tx.onerror = function () { if (cb) cb({ ok: false, reason: 'فشل الحفظ' }); };
      } catch (e) { if (cb) cb({ ok: false, reason: 'فشل الحفظ' }); }
    });
  }

  function loadIndexFromIDB(cb, name) {
    idbOpen(name, function (db) {
      if (!db) { if (cb) cb({ ok: false, reason: 'IndexedDB مش متاح' }); return; }
      try {
        var tx = db.transaction('index', 'readonly');
        var req = tx.objectStore('index').get('v1');
        req.onsuccess = function () {
          var blob = req.result;
          if (!blob) { if (cb) cb({ ok: false, reason: 'مفيش فهرس محفوظ' }); return; }
          var ok = false;
          try { ok = loadIndex(blob); } catch (e) { ok = false; }
          if (cb) cb({ ok: ok, docs: blob.docs });
        };
        req.onerror = function () { if (cb) cb({ ok: false, reason: 'فشل القراءة' }); };
      } catch (e) { if (cb) cb({ ok: false, reason: 'فشل القراءة' }); }
    });
  }


  /* ============================================ 48. حزمة ميزات المحتوى والاستخدام */
  var USAGE_KEY = 'noor_ai_usage', TIME_KEY = 'noor_ai_time', CLICK_KEY = 'noor_ai_clicks',
      VISIT_KEY = 'noor_ai_visit', READ_KEY = 'noor_ai_lastread';

  function store() { return (typeof localStorage !== 'undefined') ? localStorage : null; }
  function jget(k, d) { var s = store(); if (!s) return d; try { return JSON.parse(s.getItem(k) || JSON.stringify(d)); } catch (e) { return d; } }
  function jset(k, v) { var s = store(); if (!s) return false; try { s.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }

  /* ---- 141: تبسيط الواجهة بأرقام (أكتر إجراء بتعمله / إجراء نادر) ---- */
  function recordUsage(action) {
    if (!action) return 0;
    var u = jget(USAGE_KEY, {});
    u[action] = (u[action] || 0) + 1;
    u.__last = Date.now();
    jset(USAGE_KEY, u);
    return u[action];
  }
  function usageReport(n) {
    var u = jget(USAGE_KEY, {}), arr = [], k;
    for (k in u) if (k !== '__last' && u.hasOwnProperty(k)) arr.push({ action: k, count: u[k] });
    arr.sort(function (a, b) { return b.count - a.count; });
    var top = arr.slice(0, n || 5);
    var rare = arr.length > 3 ? arr.slice(-3) : [];
    return { top: top, rare: rare, distinct: arr.length, last: u.__last || 0 };
  }

  /* ---- 207: أي قسم بياخد أكتر وقت ---- */
  function recordTime(section, ms) {
    if (!section) return null;
    var t = jget(TIME_KEY, {});
    var r = t[section] || { ms: 0, n: 0 };
    r.ms += (ms || 0); r.n++;
    t[section] = r;
    jset(TIME_KEY, t);
    return r;
  }
  function slowestSections(n) {
    var t = jget(TIME_KEY, {}), a = [], k;
    for (k in t) if (t.hasOwnProperty(k)) a.push({ section: k, avg: Math.round(t[k].ms / Math.max(1, t[k].n)), n: t[k].n });
    a.sort(function (x, y) { return y.avg - x.avg; });
    return a.slice(0, n || 8);
  }

  /* ---- 250: التعلّم من النقرات ---- */
  function recordClick(q, itemId) {
    var key = normalize(q || '');
    if (!key || !itemId) return false;
    var c = jget(CLICK_KEY, {});
    var arr = c[key] || [];
    if (arr[0] !== itemId) arr.unshift(itemId);
    c[key] = arr.slice(0, 20);
    var keys = Object.keys(c);
    if (keys.length > 500) delete c[keys[0]];
    return jset(CLICK_KEY, c);
  }
  function clickBoost(q, itemId) {
    var c = jget(CLICK_KEY, {});
    var arr = c[normalize(q || '')] || [];
    var i = arr.indexOf(itemId);
    return i < 0 ? 0 : Math.max(0, 3 - i * 0.5);
  }
  function searchPersonalized(q, opts) {
    var r = search(q, opts);
    var res = r.results || [];
    for (var i = 0; i < res.length; i++) {
      var b = clickBoost(q, res[i].id);
      if (b) {
        res[i].boost = (res[i].boost || 0) + b;
        res[i].score = (res[i].score || 0) * (1 + b);   // النقرة إشارة قوية مش نudge صغير
        res[i].why = (res[i].why || '') + (res[i].why ? ' · ' : '') + 'اخترته قبل كده';
      }
    }
    res.sort(function (a, b2) { return (b2.score || 0) - (a.score || 0); });
    return { query: q, results: res, tookMs: r.tookMs, found: !!res.length, personalized: true };
  }

  /* ---- 133: محتوى ما بعد الانقطاع ---- */
  function lastVisit() { return jget(VISIT_KEY, { t: 0, prev: 0 }); }
  function touchVisit() {
    var v = lastVisit();
    jset(VISIT_KEY, { t: Date.now(), prev: v.t });
    return v;
  }
  function afterBreak(now) {
    now = now || Date.now();
    var v = lastVisit();
    var days = v.t ? Math.floor((now - v.t) / 86400000) : 0;
    if (!v.t) return { needed: false, days: 0, reason: 'أول مرة' };
    if (days < 2) return { needed: false, days: days, reason: 'لسه قريب' };
    var cards = [];
    try { cards = dailyCards(3, store()); } catch (e) { cards = []; }
    var qs = [];
    try { qs = quickSession(120).questions || []; } catch (e2) { qs = []; }
    return { needed: true, days: days, cards: cards, questions: qs.slice(0, 3), reason: 'غبت ' + days + ' يوم' };
  }

  /* ---- 536 / 565: من اللي قريته للتو ---- */
  function recordRead(itemId) {
    if (!itemId) return false;
    var a = jget(READ_KEY, []);
    a = a.filter(function (x) { return x !== itemId; });
    a.unshift(itemId);
    return jset(READ_KEY, a.slice(0, 30));
  }
  function lastRead(n) {
    var a = jget(READ_KEY, []), out = [];
    for (var i = 0; i < a.length && out.length < (n || 5); i++) {
      var rec = state.items[state.byId[a[i]]];
      if (rec) out.push({ id: rec.id, title: rec.title, section: rec.section });
    }
    return out;
  }
  function quizFromRecent(n) {
    var a = jget(READ_KEY, []), qs = [];
    for (var i = 0; i < a.length && qs.length < (n || 3); i++) {
      var q = null;
      try { q = makeQuestion(a[i], 'mcq'); } catch (e) { q = null; }
      if (q) qs.push(q);
    }
    if (!qs.length) { // لو مفيش قراية مسجلة، نجيب من أول المحتوى
      for (var k = 0; k < state.items.length && qs.length < (n || 3); k++) {
        var qq = null;
        try { qq = makeQuestion(state.items[k].id, 'mcq'); } catch (e2) { qq = null; }
        if (qq) qs.push(qq);
      }
    }
    return qs;
  }

  /* ---- 139: ملخص مقارن بين قسمين ---- */
  function sectionProfile(name) {
    var items = [], i;
    for (i = 0; i < state.items.length; i++) {
      if (state.items[i].section === name) items.push(state.items[i]);
    }
    var chars = 0, tags = {}, srcs = {};
    for (i = 0; i < items.length; i++) {
      chars += (items[i].body || '').length;
      for (var t = 0; t < (items[i].tags || []).length; t++) tags[items[i].tags[t]] = 1;
      if (items[i].source) srcs[items[i].source] = 1;
    }
    return { section: name, cards: items.length, avgLen: items.length ? Math.round(chars / items.length) : 0,
             tags: Object.keys(tags).length, sources: Object.keys(srcs).length };
  }
  function sectionCompare(a, b) {
    var A = sectionProfile(a), B = sectionProfile(b);
    var notes = [];
    if (A.cards > B.cards * 2 && B.cards) notes.push('«' + a + '» فيه كروت أكتر بكتير');
    if (A.avgLen > B.avgLen * 1.5 && B.avgLen) notes.push('شرح «' + a + '» أطول');
    if (!B.cards) notes.push('«' + b + '» مش موجود في المحتوى');
    return { a: A, b: B, notes: notes };
  }

  /* ---- 173: تكرار الشرح بين الأقسام ---- */
  function sharedExplanations(n) {
    var map = {}, i;
    for (i = 0; i < state.items.length; i++) {
      var body = normalize(state.items[i].body || '').slice(0, 120);
      if (body.length < 40) continue;
      if (!map[body]) map[body] = { text: body, sections: {}, titles: [] };
      map[body].sections[state.items[i].section || ''] = 1;
      if (map[body].titles.length < 3) map[body].titles.push(state.items[i].title);
    }
    var out = [];
    for (var k in map) {
      if (!map.hasOwnProperty(k)) continue;
      var secs = Object.keys(map[k].sections);
      if (secs.length >= 2) out.push({ text: map[k].text, sections: secs, count: secs.length, titles: map[k].titles });
    }
    out.sort(function (a, b) { return b.count - a.count; });
    return out.slice(0, n || 10);
  }

  /* ---- 333: تشابه الأسماء / 369: أقسام متشابهة ---- */
  function similarNames(n) {
    var names = [], seen = {}, i;
    for (i = 0; i < state.items.length; i++) {
      var t = (state.items[i].title || '').trim();
      if (t.length < 5 || seen[t]) continue;
      seen[t] = 1; names.push(t);
      if (names.length > 1200) break;
    }
    var out = [];
    for (i = 0; i < names.length; i++) {
      for (var j = i + 1; j < names.length; j++) {
        if (Math.abs(names[i].length - names[j].length) > 2) continue;
        if (names[i].slice(0, 4) !== names[j].slice(0, 4)) continue;
        var d = levenshtein(names[i], names[j]);
        if (d > 0 && d <= 2) out.push({ a: names[i], b: names[j], distance: d });
        if (out.length >= (n || 10)) return out;
      }
    }
    return out;
  }
  function similarSections(n) {
    var secs = {}, i;
    for (i = 0; i < state.items.length; i++) {
      var s = state.items[i].section || '';
      if (!s) continue;
      if (!secs[s]) secs[s] = {};
      var toks = tokens(s);
      for (var t = 0; t < toks.length; t++) secs[s][rootKey(toks[t])] = 1;
    }
    var keys = Object.keys(secs), out = [];
    for (i = 0; i < keys.length; i++) {
      for (var j = i + 1; j < keys.length; j++) {
        var a = secs[keys[i]], b = secs[keys[j]], inter = 0, uni = 0, k;
        for (k in a) if (a.hasOwnProperty(k)) { uni++; if (b[k]) inter++; }
        for (k in b) if (b.hasOwnProperty(k) && !a[k]) uni++;
        if (uni && inter / uni >= 0.75) out.push({ a: keys[i], b: keys[j], overlap: Math.round(inter * 100 / uni) });
      }
      if (out.length >= (n || 10)) break;
    }
    return out.slice(0, n || 10);
  }

  /* ---- 107: خطأ شائع وتصحيحه ---- */
  var MISTAKE_HINTS = ['خطأ شائع', 'يشيع', 'يشاع', 'غلط مشهور', 'الصحيح', 'الراجح', 'خلاف', 'منقول', 'لا يصح', 'ضعيف'];
  function commonMistakes(n) {
    var out = [], i, j;
    for (i = 0; i < state.items.length && out.length < (n || 10); i++) {
      var body = state.items[i].body || '';
      for (j = 0; j < MISTAKE_HINTS.length; j++) {
        if (body.indexOf(MISTAKE_HINTS[j]) >= 0) {
          out.push({ title: state.items[i].title, section: state.items[i].section,
                     source: state.items[i].source, body: body.slice(0, 300), hint: MISTAKE_HINTS[j] });
          break;
        }
      }
    }
    return out;
  }

  /* ---- 195 / 168: تحدي أسبوعي وسؤال الأسبوع ---- */
  function isoWeek(d) {
    d = d || new Date();
    var t = new Date(d.getTime());
    t.setHours(0, 0, 0, 0);
    t.setDate(t.getDate() + 3 - ((t.getDay() + 6) % 7));
    var week1 = new Date(t.getFullYear(), 0, 4);
    return 1 + Math.round(((t - week1) / 86400000 - 3 + ((week1.getDay() + 6) % 7)) / 7) + '-' + t.getFullYear();
  }
  function seededPick(arr, seed, count) {
    var out = [], pool = arr.slice();
    var h = 0, i;
    for (i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) % 100000;
    for (i = 0; i < count && pool.length; i++) {
      h = (h * 1103515245 + 12345) % 2147483647;
      out.push(pool.splice(Math.abs(h) % pool.length, 1)[0]);
    }
    return out;
  }
  function weeklyChallenge(now) {
    var week = isoWeek(now);
    var pool = [], i;
    for (i = 0; i < state.items.length; i++) {
      if ((state.items[i].body || '').length > 80) pool.push(state.items[i]);
      if (pool.length >= 800) break;
    }
    var picked = seededPick(pool, week, 7);
    var qs = [];
    for (i = 0; i < picked.length; i++) {
      var q = null;
      try { q = makeQuestion(picked[i].id, 'mcq'); } catch (e) { q = null; }
      if (q) qs.push(q);
    }
    return { week: week, days: qs.length, questions: qs };
  }
  function questionOfWeek(now) {
    var weak = [];
    try { weak = weakSpots(store(), 5); } catch (e) { weak = []; }
    var target = weak.length ? weak[0].section : '';
    var pool = [], i;
    for (i = 0; i < state.items.length; i++) {
      if (target && state.items[i].section !== target) continue;
      if ((state.items[i].body || '').length > 60) pool.push(state.items[i]);
      if (pool.length >= 300) break;
    }
    if (!pool.length) return null;
    var pick = seededPick(pool, isoWeek(now) + 'q', 1)[0];
    var q = null;
    try { q = makeQuestion(pick.id, 'mcq'); } catch (e) { q = null; }
    return q ? { section: target || pick.section, question: q } : null;
  }

  /* ---- 131 / 181: بطاقة تلات معلومات وملخص نبي ---- */
  function threeFacts(section) {
    var picks = [], i;
    for (i = 0; i < state.items.length && picks.length < 3; i++) {
      var r = state.items[i];
      if (section && r.section !== section) continue;
      if ((r.body || '').length < 30) continue;
      picks.push({ title: r.title, body: r.body.slice(0, 160), section: r.section, source: r.source });
    }
    return { section: section || 'من كل الأقسام', facts: picks };
  }
  function prophetSummary(name) {
    var prof = null;
    try { prof = entityProfile(name); } catch (e) { prof = null; }
    if (!prof) return null;
    var items = prof.items || [];
    var points = items.slice(0, 5).map(function (x) { return { title: x.title, body: (x.body || '').slice(0, 140), source: x.source }; });
    return { name: name, count: items.length, points: points };
  }

  /* ---- 503: خطوات مرقمة ---- */
  var STEP_RE = /^\s*(?:[0-9]+[\.\)\-]|[٠-٩]+[\.\)\-]|أولًا|ثانيًا|ثالثًا|رابعًا|خامسًا|أولا|ثانيا|ثالثا)[\s:]/;
  function steps(text) {
    var lines = String(text || '').split(/\n+/), out = [];
    for (var i = 0; i < lines.length; i++) {
      if (STEP_RE.test(lines[i])) out.push({ n: out.length + 1, text: lines[i].replace(STEP_RE, '').trim() });
    }
    return out;
  }

  /* ---- 525: عامية في النص / 344: حروف لاتيني / 353: اختصارات ---- */
  var COLLOQUIAL = ['مش', 'دلوقتي', 'كده', 'برضو', 'يعني', 'عشان', 'اللي', 'حاجة', 'بص', 'خالص', 'شوية', 'بتاع'];
  function colloquialIn(text) {
    var toks = String(text || '').split(/\s+/), found = [], seen = {};
    for (var i = 0; i < toks.length; i++) {
      var w = toks[i].replace(/[^\u0600-\u06FF]/g, '');
      if (w && COLLOQUIAL.indexOf(w) >= 0 && !seen[w]) { seen[w] = 1; found.push(w); }
    }
    return found;
  }
  var AR2LAT = { 'ا': 'a', 'أ': 'a', 'إ': 'e', 'آ': 'aa', 'ب': 'b', 'ت': 't', 'ث': 'th', 'ج': 'g', 'ح': 'h', 'خ': 'kh', 'د': 'd', 'ذ': 'z', 'ر': 'r', 'ز': 'z', 'س': 's', 'ش': 'sh', 'ص': 's', 'ض': 'd', 'ط': 't', 'ظ': 'z', 'ع': 'a', 'غ': 'gh', 'ف': 'f', 'ق': 'k', 'ك': 'k', 'ل': 'l', 'م': 'm', 'ن': 'n', 'ه': 'h', 'و': 'w', 'ي': 'y', 'ى': 'a', 'ة': 'a', 'ء': "'", 'ئ': "'", 'ؤ': "'" };
  function toLatin(s) {
    var out = '', t = String(s || '');
    for (var i = 0; i < t.length; i++) {
      var c = t.charAt(i);
      out += (AR2LAT[c] !== undefined ? AR2LAT[c] : c);
    }
    return out;
  }
  var ABBR = { 'ص': 'صلى الله عليه وسلم', 'صلى الله عليه وسلم': 'ص', 'رض': 'رضي الله عنه', 'رح': 'رحمه الله', 'ق': 'قول', 'هـ': 'هجري', 'م': 'ميلادي', 'ج': 'جزء', 'ص.': 'صفحة' };
  function expandAbbr(text) {
    return String(text || '').replace(/(?:^|\s)(ص|رض|رح|هـ|م|ج)(?=\s|$)/g, function (m, g) {
      return m.replace(g, ABBR[g] || g);
    });
  }

  /* ---- أسئلة جاهزة من بنك التطبيق نفسه (أدق من التوليد) ---- */
  function nativeQuiz(n, section) {
    var out = [], i, k;
    var idx = [];
    for (i = 0; i < state.items.length; i++) {
      var m = state.items[i].raw && state.items[i].raw.mcq;
      if (!m || !m.q || !m.a) continue;
      if (section && state.items[i].section !== section) continue;
      idx.push(i);
    }
    var start = idx.length ? Math.floor(Math.random() * idx.length) : 0;
    for (k = 0; k < idx.length && out.length < (n || 5); k++) {
      var rec = state.items[idx[(start + k) % idx.length]];
      var mcq = rec.raw.mcq;
      var opts = [mcq.a].concat(mcq.wrong || []);
      if (opts.length < 2) continue;
      // ترتيب عشوائي بسيط
      for (var s = opts.length - 1; s > 0; s--) {
        var j = Math.floor(Math.random() * (s + 1));
        var tmp = opts[s]; opts[s] = opts[j]; opts[j] = tmp;
      }
      out.push({
        kind: 'mcq', id: rec.id, q: mcq.q, answer: mcq.a, options: opts,
        explain: (mcq.explain || mcq.meaning || '') + (rec.source ? ' — ' + rec.source : ''),
        section: rec.section, source: rec.source, native: true
      });
    }
    return out;
  }

  /* ============================================ 49. حزمة تانية: محتوى + شات */
  var QLOG_KEY = 'noor_ai_qlog';

  /* ---- 144: إيه اللي بيتكرر في الاختبارات ---- */
  function logQuestion(section) {
    if (!section) return false;
    var q = jget(QLOG_KEY, {});
    q[section] = (q[section] || 0) + 1;
    return jset(QLOG_KEY, q);
  }
  function questionCoverage(n) {
    var asked = jget(QLOG_KEY, {});
    var all = {}, i;
    for (i = 0; i < state.items.length; i++) {
      var s = state.items[i].section || 'بلا قسم';
      all[s] = (all[s] || 0) + 1;
    }
    var rows = [];
    for (var k in all) if (all.hasOwnProperty(k)) rows.push({ section: k, asked: asked[k] || 0, cards: all[k] });
    rows.sort(function (a, b) { return b.asked - a.asked; });
    var never = rows.filter(function (r) { return r.asked === 0; }).slice(0, n || 8);
    return { most: rows.slice(0, n || 8), never: never, totalSections: rows.length };
  }

  /* ---- 395: ترتيب الأذكار حسب الوقت ---- */
  function adhkarOrder(section) {
    var slots = [['فجر', /فجر|صباح|الصبح/], ['مساء', /مساء|العصر|المغرب/], ['نوم', /نوم|النوم|قبل النوم/], ['هم', /هم|حزن|كرب|ضيق/]];
    var out = [], i;
    for (i = 0; i < state.items.length; i++) {
      var r = state.items[i];
      if (section && r.section !== section) continue;
      var hay = (r.title || '') + ' ' + (r.body || '');
      for (var s = 0; s < slots.length; s++) {
        if (slots[s][1].test(hay)) { out.push({ slot: slots[s][0], title: r.title, id: r.id }); break; }
      }
    }
    var order = { 'فجر': 1, 'مساء': 2, 'نوم': 3, 'هم': 4 };
    out.sort(function (a, b) { return (order[a.slot] || 9) - (order[b.slot] || 9); });
    return out;
  }

  /* ---- 495 / 498: النفي والشرط ---- */
  function detectNegation(q) {
    var t = normalize(q || '');
    var neg = /(^|\s)(مش|مش|ليس|ليست|غير|لا|مفيش|ما)\s/.test(' ' + t + ' ');
    return { negative: neg, words: (t.match(/\b(مش|ليس|ليست|غير|لا|مفيش)\b/g) || []) };
  }
  function detectConditional(q) {
    var t = normalize(q || '');
    var m = t.match(/(لو|إذا|اذا|عندما|في حالة)\s+([^؟?]{3,40})/);
    return { conditional: !!m, clause: m ? m[2].trim() : '' };
  }

  /* ---- 546: صحّحلي — قايمة إصلاحات مقترحة للمحتوى ---- */
  function contentFixes(n) {
    var out = [], i;
    for (i = 0; i < state.items.length && out.length < (n || 20); i++) {
      var r = state.items[i];
      var body = (r.body || '').trim(), title = (r.title || '').trim();
      if (!body || body.length < 20) out.push({ id: r.id, title: title, issue: 'متن قصير أو فاضي' });
      else if (!title) out.push({ id: r.id, title: '(بلا عنوان)', issue: 'عنوان ناقص' });
      else if (!r.source) out.push({ id: r.id, title: title, issue: 'مفيش مصدر' });
      else if (/\s{3,}|\uFFFD/.test(body)) out.push({ id: r.id, title: title, issue: 'تنسيق مكسور' });
      else if (body.length > 1200) out.push({ id: r.id, title: title, issue: 'متن طويل جدًا — ينفع يتقسم' });
    }
    return out;
  }

  /* ---- 547: ترتيب ذكي حسب استخدامك ---- */
  function smartOrder(limit) {
    var t = jget(TIME_KEY, {}), u = jget(USAGE_KEY, {});
    var secs = {}, i;
    for (i = 0; i < state.items.length; i++) {
      var s = state.items[i].section || 'بلا قسم';
      if (!secs[s]) secs[s] = { section: s, cards: 0, ms: 0, hits: 0 };
      secs[s].cards++;
    }
    for (var k in t) if (t[k] && secs[k]) { secs[k].ms = t[k].ms; secs[k].hits = t[k].n; }
    var rows = [];
    for (var s2 in secs) if (secs[s2].hasOwnProperty('cards')) rows.push(secs[s2]);
    rows.sort(function (a, b) { return (b.hits * 2 + b.ms / 60000) - (a.hits * 2 + a.ms / 60000); });
    return rows.slice(0, limit || 10);
  }

  /* ---- 085: مؤشر وقت مستقطع ---- */
  function timeBudget(minutes) {
    var m = Math.max(1, minutes || 2);
    var qs = Math.max(1, Math.floor(m * 60 / 25));
    var cards = Math.max(1, Math.floor(m * 60 / 40));
    return { minutes: m, questions: qs, cards: cards, label: 'عندك ' + m + ' دقيقة؟ ' + qs + ' سؤال أو ' + cards + ' كارت' };
  }

  /* ---- 111: نص مختصر لصوت الجهاز ---- */
  function speakSummary(section) {
    var picks = [], i;
    for (i = 0; i < state.items.length && picks.length < 5; i++) {
      var r = state.items[i];
      if (section && r.section !== section) continue;
      if ((r.body || '').length < 30) continue;
      picks.push(r.title + '. ' + (r.body || '').split(/[.،]/)[0] + '.');
    }
    return picks.join(' ');
  }

  /* ---- 186: رجوع لموضوع قديم ---- */
  function resurface(n) {
    var recent = jget(READ_KEY, []).slice(0, 3);
    if (!recent.length) return [];
    var out = [], seen = {}, i;
    for (i = 0; i < recent.length; i++) {
      var rec = state.items[state.byId[recent[i]]];
      if (!rec) continue;
      var rel = [];
      try { rel = related(rec.id, 6) || []; } catch (e) { rel = []; }
      for (var k = 0; k < rel.length && out.length < (n || 5); k++) {
        var id = rel[k].id || rel[k];
        if (seen[id] || recent.indexOf(id) >= 0) continue;
        seen[id] = 1;
        var r2 = state.items[state.byId[id]];
        if (r2) out.push({ id: id, title: r2.title, section: r2.section, because: rec.title });
      }
    }
    return out;
  }

  /* ---- 194: كروت فيها سؤال وجواب مع بعض ---- */
  function qaCards(n) {
    var out = [], i;
    for (i = 0; i < state.items.length && out.length < (n || 10); i++) {
      var b = state.items[i].body || '';
      if (b.indexOf('؟') < 0) continue;
      var qi = b.indexOf('؟');
      var before = b.slice(0, qi), after = b.slice(qi + 1).trim();
      if (after.length < 10) continue;
      out.push({ id: state.items[i].id, title: state.items[i].title, question: before.trim().slice(0, 120), answer: after.slice(0, 160) });
    }
    return out;
  }

  /* ---- 283: صحّح كتابتك ---- */
  function fixTyping(text) {
    var toks = String(text || '').split(/\s+/), out = [], changed = [];
    for (var i = 0; i < toks.length; i++) {
      var w = toks[i];
      if (!w || /[^\u0600-\u06FF]/.test(w)) { out.push(w); continue; }
      var fixed = null;
      try { fixed = correctWord(w); } catch (e) { fixed = null; }
      if (fixed && fixed !== w) { out.push(fixed); changed.push({ from: w, to: fixed }); }
      else out.push(w);
    }
    return { text: out.join(' '), changed: changed };
  }

  /* ---- 285: سؤال من كرتين ---- */
  function twoCardQuestion(aId, bId) {
    var A = state.items[state.byId[aId]], B = state.items[state.byId[bId]];
    if (!A || !B) return null;
    var sameSec = A.section === B.section;
    return {
      kind: 'mcq',
      q: 'أنهي الكارتين أقرب لبعض؟',
      answer: sameSec ? 'نفس القسم: ' + A.section : 'أقسام مختلفة: ' + A.section + ' و' + B.section,
      options: [sameSec ? 'نفس القسم' : 'أقسام مختلفة', 'مش مرتبطين', 'مفيش إجابة'],
      explain: A.title + ' ↔ ' + B.title
    };
  }

  /* ---- 313: خرايط الحكايات ---- */
  function storyMap(section, limit) {
    var steps = [], i;
    for (i = 0; i < state.items.length && steps.length < (limit || 8); i++) {
      var r = state.items[i];
      if (section && r.section !== section) continue;
      var found = [];
      try { found = steps2(r.body || ''); } catch (e) { found = []; }
      if (found.length >= 2) {
        steps.push({ title: r.title, id: r.id, steps: found });
      }
    }
    return steps;
  }
  function steps2(text) {
    var out = [], parts = String(text).split(/[\n]|(?:\s\d+\.\s)/);
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i].trim();
      if (p.length > 3) out.push(p.slice(0, 80));
    }
    return out.length > 1 ? out : [];
  }

  /* ---- 336: كروت ناقصة ---- */
  function incompleteCards(n) {
    var out = [], i;
    for (i = 0; i < state.items.length && out.length < (n || 10); i++) {
      var r = state.items[i];
      var hasT = !!(r.title || '').trim(), hasB = !!(r.body || '').trim();
      if (!hasT || !hasB) out.push({ id: r.id, title: r.title || '(بلا عنوان)', body: (r.body || '').slice(0, 60), missing: !hasT ? 'عنوان' : 'متن' });
    }
    return out;
  }

  /* ---- 337: رأي ولا معلومة / 364: مبالغات ---- */
  var OPINION = ['أظن', 'أعتقد', 'في رأيي', 'الأفضل', 'أحسن', 'ممكن يكون', 'غالبًا'];
  var ABSOLUTE = ['دائماً', 'أبداً', 'لا أحد', 'كل الناس', 'أكبر', 'أول مرة', 'مستحيل', 'الوحيد'];
  function opinionOrFact(text) {
    var t = String(text || '');
    var op = OPINION.filter(function (w) { return t.indexOf(w) >= 0; });
    return { opinion: op.length > 0, markers: op, verdict: op.length ? 'فيه رأي' : 'معلومة' };
  }
  function exaggerations(n) {
    var out = [], i, j;
    for (i = 0; i < state.items.length && out.length < (n || 10); i++) {
      var b = state.items[i].body || '';
      for (j = 0; j < ABSOLUTE.length; j++) {
        if (b.indexOf(ABSOLUTE[j]) >= 0) { out.push({ id: state.items[i].id, title: state.items[i].title, word: ABSOLUTE[j], source: state.items[i].source }); break; }
      }
    }
    return out;
  }

  /* ---- 338: إسرائيليات ---- */
  var ISRAILI = ['كعب الأحبار', 'وهب بن منبه', 'الإسرائيليات', 'بنو إسرائيل', 'التوراة', 'الإنجيل'];
  function israiliyat(n) {
    var out = [], i, j;
    for (i = 0; i < state.items.length && out.length < (n || 10); i++) {
      var b = (state.items[i].title || '') + ' ' + (state.items[i].body || '');
      for (j = 0; j < ISRAILI.length; j++) {
        if (b.indexOf(ISRAILI[j]) >= 0) {
          out.push({ id: state.items[i].id, title: state.items[i].title, marker: ISRAILI[j], hasSource: !!state.items[i].source });
          break;
        }
      }
    }
    return out;
  }

  /* ---- 341: الغريب (كلمات نادرة) ---- */
  function gharibWords(n) {
    var rows = [], i;
    for (i = 0; i < state.terms.length; i++) {
      var t = state.terms[i];
      if (t.length < 4) continue;
      var df = state.dfArr ? state.dfArr[i] : 0;
      if (df >= 1 && df <= 2) rows.push({ word: t, docs: df });
      if (rows.length > 4000) break;
    }
    return rows.slice(0, n || 15);
  }

  /* ---- 352: الكروت اللي بتفشل فيها ---- */
  function failingCards(n) {
    var db = jget('noor_ai_mistakes', {});
    var rows = [], k;
    for (k in db) {
      if (!db.hasOwnProperty(k)) continue;
      var rec = state.items[state.byId[k]];
      if (!rec) continue;
      var tot = (db[k].ok || 0) + (db[k].no || 0);
      rows.push({ id: k, title: rec.title, section: rec.section, wrong: db[k].no || 0, rate: tot ? Math.round((db[k].no || 0) * 100 / tot) : 0 });
    }
    rows.sort(function (a, b) { return b.rate - a.rate || b.wrong - a.wrong; });
    return rows.slice(0, n || 10);
  }

  /* ---- 368: عنوان للكارت ---- */
  function suggestTitle(body) {
    var t = String(body || '').replace(/\s+/g, ' ').trim();
    if (!t) return '';
    var first = t.split(/[.،:؟]/)[0].trim();
    if (first.length >= 8 && first.length <= 60) return first;
    var words = first.split(' ');
    var out = '';
    for (var i = 0; i < words.length && (out + ' ' + words[i]).trim().length <= 55; i++) out = (out ? out + ' ' : '') + words[i];
    return out || first.slice(0, 55);
  }

  /* ---- 383: تلميح للسؤال ---- */
  function hintFor(question) {
    var ans = (question && (question.answer || (question.options && question.options[0]))) || '';
    if (!ans) return '';
    var words = String(ans).split(/\s+/);
    var first = words[0] || '';
    return 'بيبدأ بـ «' + first.slice(0, 2) + '…» وطوله ' + String(ans).length + ' حرف، ' + words.length + ' كلمة.';
  }

  /* ---- 386: صعوبة على مقاسك ---- */
  function difficultyForYou(section) {
    var rows = failingCards(50);
    var pick = rows.filter(function (r) { return !section || r.section === section; });
    var avg = pick.length ? Math.round(pick.reduce(function (a, b) { return a + b.rate; }, 0) / pick.length) : 0;
    var level = avg >= 60 ? 'صعب عليك' : avg >= 30 ? 'متوسط' : 'سهل';
    return { section: section || 'كل الأقسام', rate: avg, level: level, samples: pick.length };
  }

  /* ---- 262 / 540: إدخال صوتي بمحرك الجهاز (لو متاح) ---- */
  function voiceSupport() {
    if (typeof window === 'undefined') return false;
    return !!(window.SpeechRecognition || window.webkitSpeechRecognition);
  }
  function listenOnce(cb, opts) {
    opts = opts || {};
    if (typeof window === 'undefined') { if (cb) cb({ ok: false, reason: 'مش متاح' }); return null; }
    var Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Rec) { if (cb) cb({ ok: false, reason: 'جهازك مش بيدعم الإدخال الصوتي' }); return null; }
    var r;
    try {
      r = new Rec();
      r.lang = opts.lang || 'ar-EG';
      r.interimResults = false;
      r.maxAlternatives = 1;
      r.onresult = function (e) {
        var txt = '';
        try { txt = e.results[0][0].transcript; } catch (err) { txt = ''; }
        if (cb) cb({ ok: !!txt, text: txt });
      };
      r.onerror = function (e) { if (cb) cb({ ok: false, reason: (e && e.error) || 'خطأ في المايك' }); };
      r.onend = function () { if (cb) cb({ ok: false, reason: 'خلص من غير نتيجة' }); };
      r.start();
    } catch (e) { if (cb) cb({ ok: false, reason: 'مش قادر أشغّل المايك' }); return null; }
    return r;
  }

  /* ---- 565: اختبرني في X (أمر في الشات) ---- */
  function parseQuizCommand(text) {
    var t = String(text || '').trim();
    var m = t.match(/^(اختبرني|امتحني|اسألني)\s*(في|عن|على)?\s*(.*)$/);
    if (!m) return null;
    var topic = (m[3] || '').trim();
    return { command: 'quiz', topic: topic, count: 3 };
  }
  function quizOnTopic(topic, n) {
    var qs = [];
    if (topic) {
      var r = search(topic, { limit: 20 });
      for (var i = 0; i < r.results.length && qs.length < (n || 3); i++) {
        var q = null;
        try { q = makeQuestion(r.results[i].id, 'mcq'); } catch (e) { q = null; }
        if (q) qs.push(q);
      }
    }
    if (!qs.length) qs = nativeQuiz(n || 3, topic) || [];
    if (!qs.length) qs = quizFromRecent(n || 3);
    return qs;
  }

  /* ============================================ 50. حزمة تالتة: سلامة المحتوى والاختبار */
  var EXAM_KEY = 'noor_ai_exam';

  /* ---- 432: كمّل الاختبار ---- */
  function saveExam(state2) {
    if (!state2 || !state2.questions || !state2.questions.length) { jset(EXAM_KEY, null); return false; }
    return jset(EXAM_KEY, { at: Date.now(), index: state2.index || 0, right: state2.right || 0, questions: state2.questions });
  }
  function resumeExam(maxAgeHours) {
    var st = jget(EXAM_KEY, null);
    if (!st || !st.questions || !st.questions.length) return null;
    var age = (Date.now() - (st.at || 0)) / 3600000;
    if (age > (maxAgeHours || 24)) { jset(EXAM_KEY, null); return null; }
    var left = st.questions.length - (st.index || 0);
    if (left <= 0) { jset(EXAM_KEY, null); return null; }
    return { index: st.index || 0, right: st.right || 0, total: st.questions.length, left: left,
             next: st.questions[st.index || 0], questions: st.questions };
  }
  function clearExam() { return jset(EXAM_KEY, null); }

  /* ---- 342: تاريخ مش مطابق ---- */
  function dateMismatches(n) {
    var out = [], i;
    for (i = 0; i < state.items.length && out.length < (n || 10); i++) {
      var r = state.items[i], d = (r.date || '').trim();
      if (!d) continue;
      var m = d.match(/(\d{4})\s*[-/]\s*(\d{1,2})\s*[-/]\s*(\d{1,2})/);
      if (m) {
        var y = +m[1], mo = +m[2], day = +m[3];
        if (mo < 1 || mo > 12 || day < 1 || day > 31) { out.push({ id: r.id, title: r.title, date: d, issue: 'تاريخ مستحيل' }); continue; }
        if (y >= 1300 && y <= 1500) { out.push({ id: r.id, title: r.title, date: d, issue: 'سنة هجرية مكتوبة كأنها ميلادية' }); continue; }
        if (y < 600 || y > 2100) { out.push({ id: r.id, title: r.title, date: d, issue: 'سنة خارج المدى المعقول' }); }
      } else if (!/^\d+$/.test(d) && d.length > 2) {
        out.push({ id: r.id, title: r.title, date: d, issue: 'صيغة تاريخ غير مفهومة' });
      }
    }
    return out;
  }

  /* ---- 411: رقم صفحة غلط ---- */
  function pageIssues(n) {
    var out = [], i;
    for (i = 0; i < state.items.length && out.length < (n || 10); i++) {
      var r = state.items[i];
      var hay = (r.source || '') + ' ' + (r.body || '').slice(0, 200);
      var m = hay.match(/(صفحة|ص\.?)\s*(\d{1,5})/);
      if (!m) continue;
      var pg = +m[2];
      if (pg === 0) out.push({ id: r.id, title: r.title, page: pg, issue: 'صفحة صفر' });
      else if (pg > 10000) out.push({ id: r.id, title: r.title, page: pg, issue: 'رقم صفحة مستبعد' });
    }
    return out;
  }

  /* ---- 288: وحّد الأسماء ---- */
  function unifyNames(n) {
    var groups = {}, i;
    for (i = 0; i < state.items.length; i++) {
      var t = (state.items[i].title || '').trim();
      if (!t) continue;
      var key = rootKey(t.split(/\s+/)[0] || t);
      if (!key) continue;
      if (!groups[key]) groups[key] = {};
      groups[key][t] = (groups[key][t] || 0) + 1;
    }
    var out = [];
    for (var k in groups) {
      if (!groups.hasOwnProperty(k)) continue;
      var names = Object.keys(groups[k]);
      if (names.length >= 2 && names.length <= 12) {
        out.push({ key: k, names: names.slice(0, 8), count: names.length });
        if (out.length >= (n || 10)) break;
      }
    }
    return out;
  }

  /* ---- 308: صحّح المصطلحات / 335: حروف مكسورة ---- */
  var TERM_FIX = { 'القرأن': 'القرآن', 'القران': 'القرآن', 'الحديث الشريفه': 'الأحاديث الشريفة',
    'صلي الله عليه وسلم': 'صلى الله عليه وسلم', 'انشاء الله': 'إن شاء الله', 'إنشالله': 'إن شاء الله',
    'إبن': 'ابن', 'إسم': 'اسم', 'إبنه': 'ابنته', 'الشيخان': 'الشيخان' };
  function fixTerms(text) {
    var t = String(text || ''), changed = [];
    for (var bad in TERM_FIX) {
      if (!TERM_FIX.hasOwnProperty(bad)) continue;
      if (t.indexOf(bad) >= 0) { t = t.split(bad).join(TERM_FIX[bad]); changed.push({ from: bad, to: TERM_FIX[bad] }); }
    }
    return { text: t, changed: changed };
  }
  function brokenText(n) {
    var out = [], i;
    for (i = 0; i < state.items.length && out.length < (n || 10); i++) {
      var b = state.items[i].body || '';
      var issues = [];
      if (/\uFFFD/.test(b)) issues.push('حروف مكسورة');
      if (/[\u0600-\u06FF][a-zA-Z]|[a-zA-Z][\u0600-\u06FF]/.test(b)) issues.push('عربي ولاتيني ملزوقين');
      if (/\S{45,}/.test(b)) issues.push('كلمة طويلة بلا مسافات');
      if (/\s{4,}/.test(b)) issues.push('مسافات زيادة');
      if (issues.length) out.push({ id: state.items[i].id, title: state.items[i].title, issues: issues.join(' · ') });
    }
    return out;
  }

  /* ---- 373: كارت مخلوط / 385: سؤال مش سؤال ---- */
  function mixedCards(n) {
    var out = [], i;
    for (i = 0; i < state.items.length && out.length < (n || 10); i++) {
      var b = state.items[i].body || '';
      var topics = {};
      var toks = tokens(b);
      for (var k = 0; k < toks.length; k++) topics[rootKey(toks[k])] = 1;
      var sentences = b.split(/[.؟!]/).filter(function (x) { return x.trim().length > 25; });
      if (sentences.length >= 4 && Object.keys(topics).length > 60) {
        out.push({ id: state.items[i].id, title: state.items[i].title, sentences: sentences.length, distinct: Object.keys(topics).length });
      }
    }
    return out;
  }
  function badQuestions(n) {
    var out = [], i;
    for (i = 0; i < state.items.length && out.length < (n || 10); i++) {
      var t = (state.items[i].title || '').trim();
      if (!t) continue;
      if (t.indexOf('؟') >= 0 && t.length < 12) out.push({ id: state.items[i].id, title: t, issue: 'سؤال قصير جدًا' });
      else if (/\?{2,}|؟{2,}/.test(t)) out.push({ id: state.items[i].id, title: t, issue: 'علامات استفهام مكررة' });
      else if (/^(سؤال|ما|ماذا)\s*$/.test(t)) out.push({ id: state.items[i].id, title: t, issue: 'سؤال ناقص' });
    }
    return out;
  }

  /* ---- 349: وقت الكارت ---- */
  function readingTime(itemId) {
    var rec = state.items[state.byId[itemId]];
    if (!rec) return null;
    var words = (rec.body || '').split(/\s+/).filter(Boolean).length;
    var sec = Math.max(3, Math.round(words / 3.3));   // ~٢٠٠ كلمة/دقيقة
    return { id: rec.id, words: words, seconds: sec, label: sec < 60 ? sec + ' ثانية' : Math.round(sec / 60) + ' دقيقة' };
  }

  /* ---- 350: كلمة ومعناها ---- */
  function glossary(n) {
    var out = [], i;
    for (i = 0; i < state.items.length && out.length < (n || 15); i++) {
      var b = state.items[i].body || '';
      var m = b.match(/^([\u0600-\u06FF][\u0600-\u06FF\s]{2,25})\s*[:：]\s*(.{5,120})/);
      if (m) out.push({ term: m[1].trim(), meaning: m[2].trim(), from: state.items[i].title });
    }
    return out;
  }

  /* ---- 351 / 356: مثال من القرآن والآية بالمعنى ---- */
  function quranExample(topic, n) {
    var res = [];
    try { res = search(topic || '', { limit: 40 }).results || []; } catch (e) { res = []; }
    var out = [];
    for (var i = 0; i < res.length && out.length < (n || 5); i++) {
      var rec = state.items[state.byId[res[i].id]];
      if (!rec) continue;
      var isQuran = (rec.type || '').indexOf('ايه') >= 0 || /سورة|آية|قال تعالى/.test((rec.body || '') + (rec.source || ''));
      if (isQuran) out.push({ id: rec.id, title: rec.title, text: (rec.body || '').slice(0, 200), source: rec.source });
    }
    return out;
  }
  function verseByMeaning(q, n) {
    var words = tokens(q || '');
    var syn = [];
    for (var i = 0; i < words.length; i++) {
      var s = SYNONYMS[words[i]];
      if (s && s.length) syn = syn.concat(s);
    }
    var query = (words.join(' ') + ' ' + syn.join(' ')).trim();
    return quranExample(query, n);
  }

  /* ---- 282: الفجوة ---- */
  function gaps(n) {
    var secs = {}, i;
    for (i = 0; i < state.items.length; i++) {
      var s = state.items[i].section || 'بلا قسم';
      if (!secs[s]) secs[s] = { section: s, cards: 0, chars: 0, sources: {} };
      secs[s].cards++;
      secs[s].chars += (state.items[i].body || '').length;
      if (state.items[i].source) secs[s].sources[state.items[i].source] = 1;
    }
    var rows = [];
    for (var k in secs) if (secs[k].hasOwnProperty('cards')) {
      rows.push({ section: k, cards: secs[k].cards, avgLen: Math.round(secs[k].chars / secs[k].cards), sources: Object.keys(secs[k].sources).length });
    }
    rows.sort(function (a, b) { return a.cards - b.cards || a.avgLen - b.avgLen; });
    return rows.slice(0, n || 10);
  }

  /* ---- 280: خطة السؤال المركب ---- */
  function compoundPlan(topic) {
    var steps = [];
    var t = topic || '';
    steps.push({ step: 1, ask: 'إيه التعريف الأساسي لـ«' + (t || 'الموضوع') + '»؟' });
    steps.push({ step: 2, ask: 'إيه الأدلة أو النصوص اللي ذكرها المحتوى؟' });
    steps.push({ step: 3, ask: 'إيه الأنواع أو الأقسام اللي ذكرها؟' });
    steps.push({ step: 4, ask: 'إيه اللي المحتوى ما ذكرهوش؟ (وهنا نقول «غير مذكور»)' });
    return { topic: t, steps: steps };
  }

  /* ---- 343: اسألني أوضح ---- */
  function clarify(q) {
    var u = null;
    try { u = understand(q); } catch (e) { u = null; }
    var out = [];
    if (u && u.entities && u.entities.length > 1) {
      out.push('تقصد مين فيهم: ' + u.entities.slice(0, 4).join(' · ') + '؟');
    }
    if (u && u.qtype === 'unknown') out.push('سؤالك مش واضح لي — تحب أسألك عن: ' + (suggest(q, 3) || []).join(' · ') + '؟');
    var r = search(q || '', { limit: 3 });
    if (r.results && r.results.length >= 2) {
      out.push('فيه أكتر من إجابة — أنهي واحد: ' + r.results.slice(0, 3).map(function (x) { return x.title; }).join(' · ') + '؟');
    }
    if (!out.length) out.push('سؤالك واضح — مفيش حاجة محتاجة توضيح.');
    return out;
  }

  /* ---- 381 / 382: حجم الداتا ---- */
  function dataFootprint() {
    var terms = state.terms.length;
    var pairs = state.flat ? Math.floor(state.flat.length / 2) : 0;
    var bytes = 0;
    if (state.flat) bytes += state.flat.byteLength || (state.flat.length * 4);
    if (state.postStart) bytes += state.postStart.byteLength || (state.postStart.length * 4);
    if (state.dfArr) bytes += state.dfArr.byteLength || (state.dfArr.length * 4);
    if (state.docLen) bytes += state.docLen.byteLength || (state.docLen.length * 4);
    var termChars = 0;
    for (var i = 0; i < state.terms.length; i++) termChars += state.terms[i].length;
    return { docs: state.items.length, terms: terms, pairs: pairs,
             indexBytes: bytes, termsKB: Math.round(termChars / 1024),
             perDocBytes: state.items.length ? Math.round(bytes / state.items.length) : 0 };
  }

  return {
    VERSION: VERSION,
    // أدوات نصية
    normalize: normalize, tokens: tokens, stem: stem, rootKey: rootKey, levenshtein: levenshtein,
    // بيانات
    reset: reset, addItem: addItem, buildIndex: buildIndex, buildIndexAsync: buildIndexAsync,
    serializeIndex: serializeIndex, loadIndex: loadIndex, selfTest: selfTest,
    runDiagnostics: runDiagnostics, getDiagnostics: getDiagnostics, guard: guard,
    saveIndexToIDB: saveIndexToIDB, loadIndexFromIDB: loadIndexFromIDB,
    recordUsage: recordUsage, usageReport: usageReport, recordTime: recordTime, slowestSections: slowestSections,
    recordClick: recordClick, clickBoost: clickBoost, searchPersonalized: searchPersonalized,
    lastVisit: lastVisit, touchVisit: touchVisit, afterBreak: afterBreak,
    recordRead: recordRead, lastRead: lastRead, quizFromRecent: quizFromRecent,
    sectionProfile: sectionProfile, sectionCompare: sectionCompare,
    sharedExplanations: sharedExplanations, similarNames: similarNames, similarSections: similarSections,
    commonMistakes: commonMistakes, isoWeek: isoWeek, weeklyChallenge: weeklyChallenge, questionOfWeek: questionOfWeek,
    threeFacts: threeFacts, prophetSummary: prophetSummary, splitToCards: splitToCards, steps: steps,
    colloquialIn: colloquialIn, toLatin: toLatin, expandAbbr: expandAbbr, nativeQuiz: nativeQuiz,
    logQuestion: logQuestion, questionCoverage: questionCoverage, adhkarOrder: adhkarOrder,
    detectNegation: detectNegation, detectConditional: detectConditional, contentFixes: contentFixes,
    smartOrder: smartOrder, timeBudget: timeBudget, speakSummary: speakSummary, resurface: resurface,
    qaCards: qaCards, fixTyping: fixTyping, twoCardQuestion: twoCardQuestion, storyMap: storyMap,
    incompleteCards: incompleteCards, opinionOrFact: opinionOrFact, exaggerations: exaggerations,
    israiliyat: israiliyat, gharibWords: gharibWords, failingCards: failingCards,
    suggestTitle: suggestTitle, hintFor: hintFor, difficultyForYou: difficultyForYou,
    voiceSupport: voiceSupport, listenOnce: listenOnce, parseQuizCommand: parseQuizCommand, quizOnTopic: quizOnTopic,
    saveExam: saveExam, resumeExam: resumeExam, clearExam: clearExam,
    dateMismatches: dateMismatches, pageIssues: pageIssues, unifyNames: unifyNames,
    fixTerms: fixTerms, brokenText: brokenText, mixedCards: mixedCards, badQuestions: badQuestions,
    readingTime: readingTime, glossary: glossary, quranExample: quranExample, verseByMeaning: verseByMeaning,
    gaps: gaps, compoundPlan: compoundPlan, clarify: clarify, dataFootprint: dataFootprint,
    get items() { return state.items; },
    get built() { return state.built; },
    understand: understand,
    search: search,
    answer: answer,
    suggest: suggest,
    suggestQuestions: suggestQuestions,
    related: related,
    entityProfile: entityProfile,
    entities: entities,
    compare: compare,
    timeline: timeline,
    graph: graph,
    summarize: summarize,
    makeQuestion: makeQuestion,
    checkAnswer: checkAnswer,
    diffMark: diffMark,
    srs: { load: srsLoad, save: srsSave, grade: srsGrade },
    stats: stats,
    duplicates: duplicates,
    missingSource: missingSource,
    numberConflicts: numberConflicts,
    coverage: coverage,
    quality: quality,
    quoteCheck: quoteCheck,
    boundaries: boundaries,
    setLite: setLite,
    setOption: setOption,
    rulingQuiz: rulingQuiz,
    questionInBody: questionInBody,
    ruleCards: ruleCards,
    conditionalRuleCard: conditionalRuleCard,
    whoDidIt: whoDidIt,
    whoSaid: whoSaid,
    questionFromTitle: questionFromTitle,
    questionFromBody: questionFromBody,
    questionFromTwo: questionFromTwo,
    threeLevelQuestion: threeLevelQuestion,
    guessCard: guessCard,
    learningChain: learningChain,
    storyFromCards: storyFromCards,
    hardCoverage: hardCoverage,
    questionRatio: questionRatio,
    explanationCopied: explanationCopied,
    smallSectionsMerge: smallSectionsMerge,
    mergeSavings: mergeSavings,
    unitVariants: unitVariants,
    needsImage: needsImage,
    usedFeatures: usedFeatures,
    repeatedInSessions: repeatedInSessions,
    timeToFirstCorrect: timeToFirstCorrect,
    fastForgetting: fastForgetting,
    guessingIndex: guessingIndex,
    nearMastery: nearMastery,
    timeDistribution: timeDistribution,
    progressMap: progressMap,
    planAdherence: planAdherence,
    predictNextQuery: predictNextQuery,
    sectionOfWeek: sectionOfWeek,
    wordOfDay: wordOfDay,
    rootNetwork: rootNetwork,
    ambiguousNames: ambiguousNames,
    wrongSection: wrongSection,
    splitLessons: splitLessons,
    orderSection: orderSection,
    startHere: startHere,
    moodSuggest: moodSuggest,
    wirdCalculator: wirdCalculator,
    textFingerprint: textFingerprint,
    cardOwner: cardOwner,
    rateCard: rateCard,
    hardWords: hardWords,
    classifyQuestion: classifyQuestion,
    narratorTree: narratorTree,
    peopleRelations: peopleRelations,
    sectionCompareQuiz: sectionCompareQuiz,
    spellIssues: spellIssues,
    digitVariants: digitVariants,
    punctuationIssues: punctuationIssues,
    foreignWords: foreignWords,
    longSentences: longSentences,
    brokenSentences: brokenSentences,
    vagueWords: vagueWords,
    vagueDates: vagueDates,
    oddNumbers: oddNumbers,
    allOfAbove: allOfAbove,
    openEndedCards: openEndedCards,
    twoIdeasCards: twoIdeasCards,
    splitToCards: splitToCards,
    reverseCard: reverseCard,
    sentenceCards: sentenceCards,
    practicalExercises: practicalExercises,
    matchingExercise: matchingExercise,
    questionOfDay: questionOfDay,
    cardOfDay: cardOfDay,
    nightCard: nightCard,
    dailyMix: dailyMix,
    challengeCard: challengeCard,
    summarizeByImportance: summarizeByImportance,
    sectionReadingTime: sectionReadingTime,
    mindMap: mindMap,
    sectionSpread: sectionSpread,
    splitSectionAdvice: splitSectionAdvice,
    balanceIndex: balanceIndex,
    deadSections: deadSections,
    missingKeywords: missingKeywords,
    titleAttractiveness: titleAttractiveness,
    whereStopped: whereStopped,
    savePosition: savePosition,
    empiricalDifficulty: empiricalDifficulty,
    answerSpeed: answerSpeed,
    consistencyIndex: consistencyIndex,
    sizeImpact: sizeImpact,
    twoWeekPlan: twoWeekPlan,
    heavyItems: heavyItems,
    unknownNames: unknownNames,
    titleConflicts: titleConflicts,
    hadithGradeIssues: hadithGradeIssues,
    wordSpread: wordSpread,
    suggestedSections: suggestedSections,
    whatChanged: whatChanged,
    compareConcepts: compareConcepts,
    questionVariants: questionVariants,
    topicCoverage: topicCoverage,
    weakQuestionSuggestions: weakQuestionSuggestions,
    overgeneralization: overgeneralization,
    prophetGaps: prophetGaps,
    crossSectionDuplicates: crossSectionDuplicates,
    explanationStrength: explanationStrength,
    twoPlausibleAnswers: twoPlausibleAnswers,
    repeatedExplanation: repeatedExplanation,
    wordMeaningCards: wordMeaningCards,
    tagsQuality: tagsQuality,
    multiQuestionsPerCard: multiQuestionsPerCard,
    whichIsMoreCorrect: whichIsMoreCorrect,
    emptySectionDistribution: emptySectionDistribution,
    dailyChallenge: dailyChallenge,
    morningReview: morningReview,
    mixedWeeklyPlan: mixedWeeklyPlan,
    sourceDiversity: sourceDiversity,
    answerLongerThanQuestion: answerLongerThanQuestion,
    twoFactsCard: twoFactsCard,
    hardestExam: hardestExam,
    qualityChange: qualityChange,
    sectionReminder: sectionReminder,
    dailyCoverage: dailyCoverage,
    sectionDifficultyAvg: sectionDifficultyAvg,
    quickReviewSections: quickReviewSections,
    eraCoverage: eraCoverage,
    askedRatio: askedRatio,
    placementTest: placementTest,
    questionsWithoutTopic: questionsWithoutTopic,
    explanationEqualsQuestion: explanationEqualsQuestion,
    topicCoverageInSection: topicCoverageInSection,
    numbersQuestions: numbersQuestions,
    rulingTags: rulingTags,
    longQuotes: longQuotes,
    memorizationPlan: memorizationPlan,
    routineByTime: routineByTime,
    eventQuiz: eventQuiz,
    unansweredLog: unansweredLog,
    notesIndex: notesIndex,
    glossaryIndex: glossaryIndex,
    rareWordsIndex: rareWordsIndex,
    extractRulings: extractRulings,
    rulingsWithoutEvidence: rulingsWithoutEvidence,
    rulingsAsYesNo: rulingsAsYesNo,
    makeExam: makeExam,
    diagnostic: diagnostic,
    quickSession: quickSession,
    questionsFromMistakes: questionsFromMistakes,
    memoryStrength: memoryStrength,
    weeklySchedule: weeklySchedule,
    examPlan: examPlan,
    thirtyDayPath: thirtyDayPath,
    sectionSimilarity: sectionSimilarity,
    duplicatesWithinSection: duplicatesWithinSection,
    mergeCandidates: mergeCandidates,
    styleMismatch: styleMismatch,
    difficultyCoverage: difficultyCoverage,
    sectionsReadiness: sectionsReadiness,
    weakSectionsWhy: weakSectionsWhy,
    editorTop10: editorTop10,
    readability: readability,
    explanationQuality: explanationQuality,
    orphanQuestions: orphanQuestions,
    questionWordsMissing: questionWordsMissing,
    quranTopics: quranTopics,
    orderEvents: orderEvents,
    bestReviewTime: bestReviewTime,
    sectionsByInterest: sectionsByInterest,
    rankByFrequency: rankByFrequency,
    nameVariants: nameVariants,
    searchAdvanced: searchAdvanced,
    searchList: searchList,
    exportResults: exportResults,
    sectionStats: sectionStats,
    brokenItems: brokenItems,
    padding: padding,
    termVariants: termVariants,
    answerInQuestion: answerInQuestion,
    diffDatasets: diffDatasets,
    indexChecksum: indexChecksum,
    qualityReport: qualityReport,
    ask: ask,
    resetContext: resetContext,
    recordAnswer: recordAnswer,
    weakSpots: weakSpots,
    difficulty: difficulty,
    learningPath: learningPath,
    classify: classify,
    autoTags: autoTags,
    referenceSearch: referenceSearch,
    extractLists: extractLists,
    ambiguous: ambiguous,
    topicClusters: topicClusters,
    dailyCards: dailyCards,
    englishLookup: englishLookup,
    hijri: hijri,
    gregToHijri: gregToHijri,
    hijriToGreg: hijriToGreg,
    splitSentences: splitSentences,
    state: state
  };
}));
