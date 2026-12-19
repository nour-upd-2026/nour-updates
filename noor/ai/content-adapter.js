/* ==========================================================================
   نور الإيمان — وصلة المحتوى الحقيقية (content-adapter.js)
   بتقرا أشكال البيانات اللي الباني أكّدها:
   ١) window.MCQ_K  + window.SECTIONS + window.SECMETA.p     (بنك الكروت)
   ٢) window.G_READ                                          (مكتبة القراية)
   ٣) window.__HAD + window.__HAD_N                          (الأحاديث)
   ٤) window.QTEXT + window.SURA_NAMES                       (الآيات)
   وترجّعهم لقايمة موحّدة: {id,title,body,section,type,source,date,tags}
   ========================================================================== */
(function (root) {
  'use strict';

  function str(x) { return (x === null || x === undefined) ? '' : String(x); }

  function secName(secMeta, id) {
    if (!secMeta || !secMeta.p) return '';
    for (var i = 0; i < secMeta.p.length; i++) {
      if (str(secMeta.p[i][0]) === str(id)) return str(secMeta.p[i][1]);
    }
    return '';
  }

  // ١) بنك الكروت — الشكل الحقيقي (من كود التطبيق، buildBank/mcq_expose):
  //    MCQ_K[kind] = { s:[نصوص], r:[[صف],...] }
  //    صف: r[1]=السؤال · r[2]=الإجابة الصح · r[3]=[فهارس الغلط] · r[4]=الشرح (-1 مفيش)
  //        r[5]=رقم عادي (مش فهرس) · r[6]=المصدر (-1 مفيش) · r[7]=تفاصيل · r[8]=المعنى
  //    القسم: SECTIONS[kind] مسطّحة [id, name, id, name, …] والقسم بالرقم i*2 مش بأي حقل.
  function fromMcq(win, report) {
    var out = [];
    var warns = [];
    var MCQ = win.MCQ_K, SECTIONS = win.SECTIONS, SECMETA = win.SECMETA;
    if (!MCQ) { if (report) report.warnings.push('MCQ_K مش موجود'); return out; }
    if (typeof MCQ !== 'object') { if (report) report.warnings.push('MCQ_K شكله غلط'); return out; }

    function at(pool, idx) {
      return (typeof idx === 'number' && idx >= 0 && idx < pool.length) ? str(pool[idx]) : '';
    }

    for (var kind in MCQ) {
      if (!MCQ.hasOwnProperty(kind)) continue;
      var block = MCQ[kind] || {};
      if (!block.s || !block.r) { warns.push('kind «' + kind + '» ناقص s أو r'); continue; }
      var pool = block.s, rows = block.r;
      if (!rows.length) continue;
      var secs = (SECTIONS && SECTIONS[kind]) || [];
      var isCardKind = kind.indexOf('cards') === 0;
      var bad = 0, oor = 0, made = 0;

      for (var i = 0; i < rows.length; i++) {
        var r = rows[i];
        if (!r || typeof r !== 'object' || !r.length) { bad++; continue; }
        var qi = (typeof r[1] === 'number' && r[1] >= 0) ? r[1] : r[0];
        var q = at(pool, qi);
        if (!q) { bad++; continue; }
        var ans = at(pool, r[2]);
        var wrong = [];
        if (Array.isArray(r[3])) {
          for (var w = 0; w < r[3].length; w++) {
            var wo = at(pool, r[3][w]);
            if (wo) wrong.push(wo);
          }
        }
        var explain = at(pool, r[4]);
        var source = at(pool, r[6]);
        var details = at(pool, r[7]);
        var meaning = at(pool, r[8]);
        var num = (typeof r[5] === 'number' && r[5] > 0) ? r[5] : 0;

        // القسم من SECTIONS بترتيب الصف
        var secId = secs[i * 2];
        var secNameFromList = str(secs[i * 2 + 1]);
        var sec = secNameFromList || secName(SECMETA, secId) || (isCardKind ? 'كروت' : 'أسئلة');

        // النص اللي البحث بيدور فيه: السؤال + الإجابة + الشرح + المعنى + التفاصيل
        var parts = [q];
        if (ans) parts.push(ans);
        if (explain) parts.push(explain);
        if (meaning) parts.push(meaning);
        if (details) parts.push(details);

        out.push({
          id: 'k_' + kind + '_' + i,
          title: q.slice(0, 200),
          body: parts.join(' — '),
          section: sec,
          type: isCardKind ? 'بطاقة' : 'سؤال',
          source: source,
          tags: [str(kind)],
          mcq: { q: q, a: ans, wrong: wrong, explain: explain, meaning: meaning, num: num, kind: kind },
          raw: { kind: kind, secId: secId, row: i }
        });
        made++;
      }

      if (bad) warns.push('kind «' + kind + '»: ' + bad + ' صف مش مفهوم اتخطى');
      if (!made) warns.push('kind «' + kind + '»: مفيش صف فيه سؤال');
      if (!secs.length) warns.push('kind «' + kind + '»: مفيش SECTIONS — القسم هيبقى اسم النوع');
    }
    if (report) report.warnings = report.warnings.concat(warns);
    return out;
  }

  // ٢) مكتبة القراية
  function fromRead(win) {
    var out = [];
    var G = win.G_READ;
    if (!G) return out;
    for (var i = 0; i < G.length; i++) {
      var g = G[i] || {};
      var secs = g.sections || [];
      for (var j = 0; j < secs.length; j++) {
        var s = secs[j] || {};
        var cards = s.cards || [];
        for (var c = 0; c < cards.length; c++) {
          var k = cards[c] || {};
          out.push({
            id: 'g_' + str(g.id) + '_' + str(s.id) + '_' + c,
            title: str(k.t).slice(0, 200),
            body: str(k.b) || str(k.t),
            section: str(s.name) || str(g.name),
            type: str(g.name) || 'قراية',
            source: str(k.src),
            tags: Array.isArray(k.tags) ? k.tags : [],
            raw: { sec: k.sec }
          });
        }
      }
    }
    return out;
  }

  // ٣) الأحاديث
  function fromHadith(win) {
    var out = [];
    var H = win.__HAD;
    if (!H) return out;
    var n = win.__HAD_N || Object.keys(H).length;
    for (var b = 0; b < n; b++) {
      var arr = H[b] || [];
      for (var i = 0; i < arr.length; i++) {
        var h = arr[i] || {};
        out.push({
          id: 'h_' + b + '_' + i,
          title: 'حديث: ' + str(h.t).slice(0, 60),
          body: str(h.t),
          section: 'الأحاديث',
          type: 'حديث',
          source: str(h.s),
          tags: []
        });
      }
    }
    return out;
  }

  // ٤) الآيات
  function fromQuran(win) {
    var out = [];
    var Q = win.QTEXT, names = win.SURA_NAMES || [];
    if (!Q || !Q.s) return out;
    for (var s = 0; s < Q.s.length; s++) {
      var verses = Q.s[s] || [];
      var name = str(names[s]) || ('سورة ' + (s + 1));
      for (var a = 0; a < verses.length; a++) {
        out.push({
          id: 'q_' + (s + 1) + '_' + (a + 1),
          title: name + ' — آية ' + (a + 1),
          body: str(verses[a]),
          section: 'القرآن',
          type: 'ايه',
          source: name + ' ' + (a + 1),
          tags: [name]
        });
      }
    }
    return out;
  }

  // شيل المتكرر الحرفي (نفس العنوان + نفس المتن)
  function dedupe(list) {
    var seen = {}, out = [];
    for (var i = 0; i < list.length; i++) {
      var it = list[i];
      var key = (it.title || '') + '\u0001' + (it.body || '');
      if (seen[key]) continue;
      seen[key] = 1;
      out.push(it);
    }
    return out;
  }

  function buildItems(win, opts) {
    win = win || root;
    opts = opts || {};
    var report = { warnings: [], errors: [] };
    function safe(name, fn) {
      try { return fn(win, report) || []; }
      catch (e) { report.errors.push(name + ': ' + (e && e.message ? e.message : 'خطأ')); return []; }
    }
    var parts = {
      cards: safe('الكروت', fromMcq),
      reading: safe('مكتبة القراية', fromRead),
      hadith: safe('الأحاديث', fromHadith),
      quran: safe('الآيات', fromQuran)
    };
    var all = parts.cards.concat(parts.reading, parts.hadith, parts.quran);
    var before = all.length;
    if (opts.dedupe !== false) all = dedupe(all);
    report.raw = before;
    report.unique = all.length;
    report.duplicatesRemoved = before - all.length;
    report.cards = parts.cards.length;
    report.reading = parts.reading.length;
    report.hadith = parts.hadith.length;
    report.quran = parts.quran.length;
    report.ok = all.length > 0;
    return { items: all, report: report };
  }

  var API = {
    buildItems: buildItems,
    fromMcq: fromMcq, fromRead: fromRead, fromHadith: fromHadith, fromQuran: fromQuran,
    dedupe: dedupe, secName: secName
  };
  function validateShapes(win) {
    win = win || root;
    var out = [];
    function add(name, ok, detail) { out.push({ name: name, ok: !!ok, detail: detail || '' }); }
    var M = win.MCQ_K;
    var mOk = !!M && typeof M === 'object';
    var firstKind = mOk ? Object.keys(M)[0] : null;
    var kindOk = firstKind && M[firstKind] && Array.isArray(M[firstKind].s) && Array.isArray(M[firstKind].r);
    var firstRow = kindOk ? (M[firstKind].r[0] || []) : [];
    var rowOk = !!(kindOk && firstRow.length >= 3 && typeof firstRow[1] === 'number');
    add('MCQ_K', mOk && kindOk && rowOk, mOk ? ('أنواع: ' + Object.keys(M).length + (kindOk ? ' · أول صف: ' + JSON.stringify(firstRow.slice(0, 4)) : ' · شكل الصف مش مفهوم')) : 'مش موجود');
    add('SECTIONS', !!win.SECTIONS, win.SECTIONS ? ('أنواع: ' + Object.keys(win.SECTIONS).length) : 'مش موجود');
    add('SECMETA.p', !!(win.SECMETA && win.SECMETA.p), win.SECMETA && win.SECMETA.p ? ('أقسام: ' + win.SECMETA.p.length) : 'مش موجود');
    add('G_READ', Array.isArray(win.G_READ), Array.isArray(win.G_READ) ? ('كتب: ' + win.G_READ.length) : 'مش موجود');
    add('__HAD', !!win.__HAD, win.__HAD ? ('أبواب: ' + (win.__HAD_N || Object.keys(win.__HAD).length)) : 'مش موجود');
    add('QTEXT', !!(win.QTEXT && win.QTEXT.s), win.QTEXT && win.QTEXT.s ? ('سور: ' + win.QTEXT.s.length) : 'مش موجود');
    return out;
  }


  // بيستنى لحد ما المحتوى يتحمّل في النافذة، وبعدين يبني.
  // المشكلة اللي بيحلها: القسم بيفتح قبل ما الـchunks تخلص تحميل.
  function whenReady(win, cb, opts) {
    win = win || root;
    opts = opts || {};
    var tries = 0, max = opts.maxTries || 60, gap = opts.interval || 250;
    var seen = { cards: 0, reading: 0, hadith: 0, quran: 0 };
    function snapshot() {
      try {
        var M = win.MCQ_K, rows = 0;
        if (M) for (var k in M) if (M[k] && M[k].r) rows += M[k].r.length;
        seen.cards = rows;
        seen.reading = Array.isArray(win.G_READ) ? win.G_READ.length : 0;
        seen.hadith = win.__HAD ? 1 : 0;
        seen.quran = (win.QTEXT && win.QTEXT.s) ? win.QTEXT.s.length : 0;
      } catch (e) {}
      return seen.cards + seen.reading + seen.hadith + seen.quran;
    }
    function check() {
      var n = snapshot();
      if (opts.onProgress) opts.onProgress(seen, tries);
      if (n > 0 || tries >= max) {
        var res = buildItems(win, opts);
        res.waited = tries;
        res.seen = seen;
        if (cb) cb(res);
        return res;
      }
      tries++;
      setTimeout(check, gap);
    }
    if (snapshot() > 0) return check();
    setTimeout(check, gap);
    return null;
  }

  API.whenReady = whenReady;
  API.validateShapes = validateShapes;
  root.NoorAIContent = API;
  if (typeof module === 'object' && module.exports) module.exports = API;
}(typeof self !== 'undefined' ? self : this));
