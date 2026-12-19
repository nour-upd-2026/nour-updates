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

  // ١) بنك الكروت
  function fromMcq(win) {
    var out = [];
    var MCQ = win.MCQ_K, SECTIONS = win.SECTIONS, SECMETA = win.SECMETA;
    if (!MCQ) return out;
    for (var kind in MCQ) {
      var block = MCQ[kind] || {};
      var pool = block.s || [];
      var rows = block.r || [];
      var secs = (SECTIONS && SECTIONS[kind]) || [];
      for (var i = 0; i < rows.length; i++) {
        var r = rows[i] || [];
        var title = str(pool[r[0]]);
        var body = str(pool[r[1]]);
        var tags = r[2] || [];
        var src = str(pool[r[3]]);
        var secId = secs[i];
        var sec = secName(SECMETA, secId);
        if (!title && !body) continue;
        out.push({
          id: 'k_' + kind + '_' + i,
          title: title.slice(0, 200),
          body: body || title,
          section: sec || str(kind),
          type: str(kind),
          source: src,
          tags: Array.isArray(tags) ? tags : [],
          raw: { kind: kind, secId: secId }
        });
      }
    }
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
    var parts = {
      cards: fromMcq(win),
      reading: fromRead(win),
      hadith: fromHadith(win),
      quran: fromQuran(win)
    };
    var all = parts.cards.concat(parts.reading, parts.hadith, parts.quran);
    var before = all.length;
    if (opts.dedupe !== false) all = dedupe(all);
    return {
      items: all,
      report: {
        raw: before,
        unique: all.length,
        duplicatesRemoved: before - all.length,
        cards: parts.cards.length,
        reading: parts.reading.length,
        hadith: parts.hadith.length,
        quran: parts.quran.length
      }
    };
  }

  var API = {
    buildItems: buildItems,
    fromMcq: fromMcq, fromRead: fromRead, fromHadith: fromHadith, fromQuran: fromQuran,
    dedupe: dedupe, secName: secName
  };
  root.NoorAIContent = API;
  if (typeof module === 'object' && module.exports) module.exports = API;
}(typeof self !== 'undefined' ? self : this));
