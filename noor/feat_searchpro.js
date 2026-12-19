/* بحث ذكي: بيدور في كل كروت التطبيق (MCQ_K) بتطبيع عربي وفلتر بالقسم — أوفلاين.
   شكل البيانات: MCQ_K[kind] = {s:[نصوص], r:[[..,qIdx,ansIdx,[wrongIdx],exIdx,sura,topicIdx,detailsIdx,meaningIdx]]}
   SECTIONS[kind] = [secId, subId, secId, subId, ...] · SECMETA.k = [[id, name, count], ...]
   التخزين: feat.searchpro + feat.review */
(function () {
  'use strict';
  var W = window;
  if (W.__NOOR_SEARCHPRO__) return;
  W.__NOOR_SEARCHPRO__ = 1;

  function el(h) { var d = document.createElement('div'); d.innerHTML = String(h).trim(); return d.firstChild; }
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ar(n) { try { return Number(n).toLocaleString('ar-EG'); } catch (e) { return String(n); } }
  function jget(k, d) { try { var v = W.localStorage.getItem(k); return (v === null || v === undefined) ? d : JSON.parse(v); } catch (e) { return d; } }
  function jset(k, v) { try { W.localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  var stack = [];
  function screen(title, build) {
    var ov = el('<div class="ftov"></div>');
    var bar = el('<div class="ftbar"><button class="ftback" aria-label="رجوع">\u2039</button><div class="fttitle">' + esc(title) + '</div><button class="ftx" aria-label="قفل">\u00D7</button></div>');
    var body = el('<div class="ftbody"></div>');
    ov.appendChild(bar); ov.appendChild(body);
    document.body.appendChild(ov);
    stack.push(ov);
    bar.querySelector('.ftback').onclick = function () { closeTop(); };
    bar.querySelector('.ftx').onclick = function () { closeAll(); };
    try { build(body, ov); } catch (e) { body.appendChild(el('<div class="fthint">حصل خطأ في الشاشة: ' + esc(e.message) + '</div>')); }
    return ov;
  }
  function closeTop() { var ov = stack.pop(); if (ov && ov.parentNode) ov.parentNode.removeChild(ov); }
  function closeAll() { while (stack.length) closeTop(); }
  function rerun(fn) { closeAll(); fn(); }

  /* ===== بيانات التطبيق بالشكل الحقيقي ===== */
  function vref(t) {
    t = String(t === undefined || t === null ? '' : t);
    if (t.charAt(0) !== '@') return t;
    var m = /^@(\d+):(\d+)$/.exec(t);
    if (!m) return t;
    var sn = W.SURA_NAMES || [], su = +m[1];
    if (su >= 1 && su <= sn.length) return 'سورة ' + sn[su - 1] + ' — الآية ' + ar(m[2]);
    return t;
  }
  function secNameById(id) {
    var m = (W.SECMETA || {}).k || [], p = (W.SECMETA || {}).p || [], i;
    for (i = 0; i < m.length; i++) if (m[i] && m[i][0] === id) return m[i][1];
    for (i = 0; i < p.length; i++) if (p[i] && p[i][0] === id) return p[i][1];
    return '';
  }
  function kinds() {
    var out = [], K = W.MCQ_K || {}, k;
    for (k in K) if (K.hasOwnProperty(k) && K[k] && K[k].r && K[k].r.length) out.push(k);
    out.sort();
    return out;
  }
  function cardAt(k, i) {
    var b = (W.MCQ_K || {})[k];
    if (!b || !b.r) return null;
    var r = b.r[i];
    if (!r) return null;
    var s = b.s || [], SEC = (W.SECTIONS || {})[k] || [];
    var wl = r[3] || [], wrong = [], j;
    for (j = 0; j < wl.length; j++) wrong.push(vref(s[wl[j]]));
    var secId = SEC[i * 2];
    return { q: vref(s[r[1]]), a: vref(s[r[2]]), wrong: wrong, ex: (r[4] >= 0 ? vref(s[r[4]]) : ''),
             topic: (r[6] >= 0 ? s[r[6]] : ''), sec: secId, secName: secNameById(secId) || 'بدون قسم' };
  }

  /* ===== تطبيع وبحث ===== */
  var TASH = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g;
  var NONW = /[^\u0621-\u064Aa-z0-9\s]/g;
  function norm(s) {
    if (s === undefined || s === null) return '';
    s = String(s).replace(TASH, '');
    s = s.replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627').replace(/\u0649/g, '\u064A')
         .replace(/\u0629/g, '\u0647').replace(/\u0624/g, '\u0648').replace(/\u0626/g, '\u064A').replace(/\u0621/g, '');
    return s.toLowerCase().replace(NONW, ' ').replace(/\s+/g, ' ').trim();
  }
  var NEAR = [['صبر', 'صابر', 'احتساب', 'جزع'], ['زكاه', 'صدقه', 'انفاق'], ['توحيد', 'شرك', 'الوهيه'],
              ['صلاه', 'صلوات', 'سجود', 'خشوع'], ['صيام', 'صوم', 'صائم', 'افطار'], ['صدق', 'كذب', 'امانه'],
              ['موت', 'وفاه', 'قبر', 'بعث', 'قيامه'], ['جنه', 'نعيم', 'نار', 'جهنم'], ['علم', 'معرفه', 'فقه'],
              ['والدين', 'بر', 'عقوق']];
  var NEARMAP = (function () { var m = {}, i, j; for (i = 0; i < NEAR.length; i++) for (j = 0; j < NEAR[i].length; j++) m[norm(NEAR[i][j])] = i; return m; })();
  function expand(q) {
    var ws = norm(q).split(' '), out = [], seen = {}, i, j;
    for (i = 0; i < ws.length; i++) {
      if (!ws[i]) continue;
      if (!seen[ws[i]]) { seen[ws[i]] = 1; out.push(ws[i]); }
      var g = NEARMAP[ws[i]];
      if (g === undefined) continue;
      for (j = 0; j < NEAR[g].length; j++) { var n = norm(NEAR[g][j]); if (n && !seen[n]) { seen[n] = 1; out.push(n); } }
    }
    return out;
  }

  var IDX = null;
  function buildIndex() {
    if (IDX) return IDX;
    var out = [], ks = kinds(), ki, i, rows, b, text;
    for (ki = 0; ki < ks.length; ki++) {
      var k = ks[ki];
      b = W.MCQ_K[k];
      rows = b.r;
      for (i = 0; i < rows.length; i++) {
        var c = cardAt(k, i);
        if (!c) continue;
        text = norm(c.q + ' ' + c.a + ' ' + c.ex);
        out.push({ k: k, i: i, t: text, len: text.length });
      }
    }
    IDX = out;
    return out;
  }
  function search(query, secId, limit) {
    var qs = expand(query);
    if (!qs.length) return [];
    var idx = buildIndex(), out = [], i, j;
    for (i = 0; i < idx.length; i++) {
      var rec = idx[i], hits = 0, score = 0;
      for (j = 0; j < qs.length; j++) {
        var w = qs[j], p = rec.t.indexOf(w);
        if (p < 0) continue;
        hits++;
        score += (p === 0 || rec.t.charAt(p - 1) === ' ') ? 3 : 1;
      }
      if (!hits) continue;
      if (secId) {
        var c = cardAt(rec.k, rec.i);
        if (!c || String(c.sec) !== String(secId)) continue;
      }
      out.push({ k: rec.k, i: rec.i, score: score * 100 + hits });
    }
    out.sort(function (a, b) { return b.score - a.score || a.i - b.i; });
    return limit ? out.slice(0, limit) : out;
  }
  function addReview(k, i) {
    var r = jget('feat.review', { items: {} });
    if (!r.items) r.items = {};
    var id = k + '|' + i;
    if (!r.items[id]) r.items[id] = { k: k, i: i, reps: 0, ease: 2.3, interval: 0, due: 0, lapses: 0 };
    jset('feat.review', r);
  }
  function reviewCount() { var r = jget('feat.review', { items: {} }), n = 0, k; for (k in (r.items || {})) if (r.items.hasOwnProperty(k)) n++; return n; }

  function main() {
    screen('بحث ذكي', function (v) {
      v.innerHTML = '';
      var st = jget('feat.searchpro', { sec: '', q: '' });
      v.appendChild(el('<div class="ftpill">' + ar((W.COUNTS || {}).cards || 0) + ' كارت · في المراجعة ' + ar(reviewCount()) + '</div>'));
      var inp = el('<input class="ftin" style="width:100%;padding:10px;border-radius:10px;border:1px solid #ccc;margin:6px 0" placeholder="اكتب كلمة — أي رسم للكلمة يطلع نفس النتيجة">');
      inp.value = st.q || '';
      v.appendChild(inp);

      var secs = [['', 'كل الأقسام']], meta = (W.SECMETA || {}).k || [], i;
      for (i = 0; i < meta.length && i < 80; i++) secs.push([String(meta[i][0]), meta[i][1]]);
      var sel = el('<select class="ftin" style="width:100%;padding:10px;border-radius:10px;border:1px solid #ccc;margin:6px 0"></select>');
      for (i = 0; i < secs.length; i++) {
        var o = document.createElement('option');
        o.value = secs[i][0]; o.textContent = secs[i][1];
        if (secs[i][0] === String(st.sec || '')) o.selected = true;
        sel.appendChild(o);
      }
      v.appendChild(sel);

      var b = el('<button class="ftbtn">ابحث</button>');
      b.onclick = function () {
        jset('feat.searchpro', { q: inp.value, sec: sel.value });
        resultsScreen(inp.value, sel.value);
      };
      v.appendChild(b);
      v.appendChild(el('<div class="fthint">البحث على المحتوى اللي على الموبايل. «صبر» بتطلّع كمان «احتساب» و«جزع» لأنهم في نفس المجموعة.</div>'));
    });
  }

  function resultsScreen(q, secId) {
    screen('نتايج البحث', function (v) {
      v.innerHTML = '';
      if (!norm(q)) { v.appendChild(el('<div class="fthint">اكتب كلمة الأول.</div>')); return; }
      var res = search(q, secId, 60);
      v.appendChild(el('<div class="ftpill">' + ar(res.length) + ' نتيجة' + (res.length === 60 ? ' (أول ٦٠)' : '') + '</div>'));
      if (!res.length) v.appendChild(el('<div class="fthint">مفيش نتيجة. جرّب كلمة أقصر أو شيل فلتر القسم.</div>'));
      res.forEach(function (hit) {
        var c = cardAt(hit.k, hit.i);
        if (!c) return;
        var row = el('<div class="ftrow"><span class="t">' + esc(String(c.q).slice(0, 90)) + '</span><span class="c">' + esc(c.secName) + '</span></div>');
        row.onclick = function () { cardScreen(hit.k, hit.i); };
        v.appendChild(row);
      });
      var back = el('<button class="ftbtn ghost">بحث جديد</button>');
      back.onclick = function () { rerun(main); };
      v.appendChild(back);
    });
  }

  function cardScreen(k, i) {
    screen('الكارت', function (v) {
      v.innerHTML = '';
      var c = cardAt(k, i);
      if (!c) { v.appendChild(el('<div class="fthint">الكارت مش موجود في البنك.</div>')); return; }
      v.appendChild(el('<div class="ftpill">' + esc(c.secName) + (c.topic ? ' · ' + esc(c.topic) : '') + '</div>'));
      v.appendChild(el('<div class="ftcard"><div class="ftq">' + esc(c.q) + '</div>' + (c.a ? '<div class="fta">الإجابة: ' + esc(c.a) + '</div>' : '') + (c.ex ? '<div class="ftsec">' + esc(c.ex) + '</div>' : '') + '</div>'));
      if (c.wrong && c.wrong.length) {
        v.appendChild(el('<div class="ftsec">إجابات غلط</div>'));
        for (var j = 0; j < c.wrong.length; j++) v.appendChild(el('<div class="fthint">' + esc(c.wrong[j]) + '</div>'));
      }
      var b = el('<button class="ftbtn">ضيفه للمراجعة</button>');
      b.onclick = function () { addReview(k, i); b.textContent = 'اتضاف ✔'; };
      v.appendChild(b);
      var back = el('<button class="ftbtn ghost">رجوع للنتايج</button>');
      back.onclick = function () {
        var st = jget('feat.searchpro', {});
        rerun(function () { resultsScreen(st.q || '', st.sec || ''); });
      };
      v.appendChild(back);
    });
  }

  var registered = 0;
  function reg() {
    if (registered) return true;
    var arr = W.__FT_FEATURES;
    if (!arr) return false;
    arr.push({ key: 'searchpro', title: 'بحث ذكي', sub: 'أي رسم للكلمة يطلع نفس النتيجة', run: main });
    registered = 1;
    return true;
  }
  if (!reg()) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', reg);
    var tries = 0, t = setInterval(function () { if (reg() || ++tries > 200) clearInterval(t); }, 50);
  }
})();
