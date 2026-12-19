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

  // ١) بنك الكروت — محصّن: لو الشكل مش زي ما متوقع، بيتخطى الكروت وبس
  function fromMcq(win, report) {
    var out = [];
    var warns = [];
    var MCQ = win.MCQ_K, SECTIONS = win.SECTIONS, SECMETA = win.SECMETA;
    if (!MCQ) { if (report) report.warnings.push('MCQ_K مش موجود'); return out; }
    if (typeof MCQ !== 'object') { if (report) report.warnings.push('MCQ_K شكله غلط'); return out; }
    for (var kind in MCQ) {
      var block = MCQ[kind] || {};
      if (!block.s || !block.r) { warns.push('kind «' + kind + '» ناقص s أو r'); continue; }
      var pool = block.s, rows = block.r;
      var secs = (SECTIONS && SECTIONS[kind]) || [];
      if (!rows.length) continue;
      var bad = 0, oor = 0;
      for (var i = 0; i < rows.length; i++) {
        var r = rows[i];
        if (!r || typeof r !== 'object') { bad++; continue; }
        var ti = r[0], bi = r[1], si = r[3];
        if ((typeof ti === 'number' && ti >= pool.length) || (typeof bi === 'number' && bi >= pool.length)) oor++;
        var title = (typeof ti === 'number' && ti >= 0 && ti < pool.length) ? str(pool[ti]) : '';
        var body = (typeof bi === 'number' && bi >= 0 && bi < pool.length) ? str(pool[bi]) : '';
        if (!title && !body) { bad++; continue; }
        var src = (typeof si === 'number' && si >= 0 && si < pool.length) ? str(pool[si]) : '';
        var tags = Array.isArray(r[2]) ? r[2] : [];
        var secId = secs[i];
        var sec = secName(SECMETA, secId);
        out.push({
          id: 'k_' + kind + '_' + i,
          title: title.slice(0, 200),
          body: body || title,
          section: sec || str(kind),
          type: str(kind),
          source: src,
          tags: tags,
          raw: { kind: kind, secId: secId }
        });
      }
      if (bad) warns.push('kind «' + kind + '»: ' + bad + ' صف مش مفهوم اتخطى');
      if (oor) warns.push('kind «' + kind + '»: ' + oor + ' صف فيه فهرس خارج حدود s');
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
    add('MCQ_K', mOk && kindOk, mOk ? ('أنواع: ' + Object.keys(M).length + (kindOk ? ' · أول صف: ' + JSON.stringify((M[firstKind].r[0] || []).slice(0, 4)) : ' · شكل الصف مش مفهوم')) : 'مش موجود');
    add('SECTIONS', !!win.SECTIONS, win.SECTIONS ? ('أنواع: ' + Object.keys(win.SECTIONS).length) : 'مش موجود');
    add('SECMETA.p', !!(win.SECMETA && win.SECMETA.p), win.SECMETA && win.SECMETA.p ? ('أقسام: ' + win.SECMETA.p.length) : 'مش موجود');
    add('G_READ', Array.isArray(win.G_READ), Array.isArray(win.G_READ) ? ('كتب: ' + win.G_READ.length) : 'مش موجود');
    add('__HAD', !!win.__HAD, win.__HAD ? ('أبواب: ' + (win.__HAD_N || Object.keys(win.__HAD).length)) : 'مش موجود');
    add('QTEXT', !!(win.QTEXT && win.QTEXT.s), win.QTEXT && win.QTEXT.s ? ('سور: ' + win.QTEXT.s.length) : 'مش موجود');
    return out;
  }

  API.validateShapes = validateShapes;
  root.NoorAIContent = API;
  if (typeof module === 'object' && module.exports) module.exports = API;
}(typeof self !== 'undefined' ? self : this));
