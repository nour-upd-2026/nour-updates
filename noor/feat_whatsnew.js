/* إيه الجديد: بيقارن محتوى التطبيق بآخر مرة فتحت فيها الصفحة ويقول اللي اتضاف واتشال.
   بيقرا SECTIONS و MCQ_K و SECMETA، والتخزين feat.whatsnew.
   ملف مستقل: بيسجّل مميزاته في __FT_FEATURES بعد ما feat.js يجهز، وما بيعدّلش feat.js ولا app.js. */
(function () {
  'use strict';
  var W = window;
  if (W.__NOOR_WHATSNEW__) return;
  W.__NOOR_WHATSNEW__ = 1;

  function el(h) { var d = document.createElement('div'); d.innerHTML = String(h).trim(); return d.firstChild; }
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ar(n) { try { return Number(n).toLocaleString('ar-EG'); } catch (e) { return String(n); } }
  function jget(k, d) { try { var v = W.localStorage.getItem(k); return (v === null || v === undefined) ? d : JSON.parse(v); } catch (e) { return d; } }
  function jset(k, v) { try { W.localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function p2(n) { n = Math.floor(n); return (n < 10 ? '0' : '') + n; }
  function stamp() { var d = new Date(); return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); }

  var KEY = 'feat.whatsnew';
  /* الإحالات: "@11:66" تتحوّل لنص من SURA_NAMES، وأي إجابة شكلها إحالة تتشال من توليد الأسئلة */
  function isRefText(t) {
    if (typeof t !== 'string') return true;
    var s = t;
    if (/@\s*[0-9\u0660-\u0669]+\s*:\s*[0-9\u0660-\u0669]+/.test(s)) return true;
    if (/^\s*[0-9\u0660-\u0669]+\s*:\s*[0-9\u0660-\u0669]+\s*$/.test(s)) return true;
    if (/^\s*[0-9\u0660-\u0669\s.,،-]+$/.test(s)) return true;
    /* كلمة إحالة + رقم: «الآية ٢٨٠» «الجزء ١١» «حزب ٣» «صفحة ٤٠» «ربع ٢» «ورقة ٥» */
    if (/(الآية|الايه|آية|ايه|الجزء|جزء|الحزب|حزب|الربع|ربع|الصفحة|صفحة|صفحه|الورقة|ورقة|ورقه)\s*[0-9\u0660-\u0669]/.test(s)) return true;
    /* «سورة هود — الآية ٦٦» أو «سورة إبراهيم — الآية ٢٧» */
    if (/(سورة|سوره)\s+\S+[\s\S]*?(الآية|الايه|آية|ايه)\s*[0-9\u0660-\u0669]/.test(s)) return true;
    if (/(انظر|راجع|أنظر|انظروا)\s+(صفحه|صفحة|جزء|حزب|الجزء|الصفحة)/.test(s)) return true;
    return false;
  }
  function suraText(t) {
    if (typeof t !== 'string') return t;
    var m = /@\s*([0-9]+)\s*:\s*([0-9]+)/.exec(t);
    if (!m) return t;
    var names = W.SURA_NAMES || [], n = names[parseInt(m[1], 10) - 1];
    if (!n) return t;
    return 'سورة ' + n + ' — الآية ' + m[2];
  }
  function secNameOf(ids, names) {
    var i, id;
    for (i = 0; i < ids.length; i++) {
      id = ids[i];
      if (id === undefined || id === null) continue;
      if (names[String(id)]) return names[String(id)];
    }
    return 'عام';
  }

  function secNames() {
    var m = {}, meta = W.SECMETA || {}, a = meta.k || [], b = meta.p || [], i;
    for (i = 0; i < a.length; i++) { if (a[i] && a[i][0] !== undefined) m[String(a[i][0])] = String(a[i][1] || ''); }
    for (i = 0; i < b.length; i++) { if (b[i] && b[i][0] !== undefined) m[String(b[i][0])] = String(b[i][1] || ''); }
    return m;
  }
  function isStrArray(a) { return a && typeof a.length === 'number' && (a.length === 0 || typeof a[0] === 'string'); }

  function readCards() {
    if (readCards.cache) return readCards.cache;
    var out = [], names = secNames(), M = W.MCQ_K || {}, S = W.SECTIONS || {}, key, i, b, r, rows, q, a, sec;
    for (key in M) {
      if (!M.hasOwnProperty(key)) continue;
      b = M[key];
      if (!b || !isStrArray(b.s) || !b.r || typeof b.r.length !== 'number') continue;
      rows = S[key] || [];
      for (i = 0; i < b.r.length; i++) {
        r = b.r[i];
        if (!r) continue;
        q = b.s[r[1]]; a = b.s[r[2]];
        if (typeof q !== 'string' || typeof a !== 'string' || q.length < 3) continue;
        sec = secNameOf([rows[i * 2], rows[i * 2 + 1]], names);
        out.push({ id: key + '|' + i, section: sec, text: suraText(q) + ' — ' + suraText(a) });
      }
    }
    readCards.cache = out;
    return out;
  }
  function readQuestions() {
    if (readQuestions.cache) return readQuestions.cache;
    var out = [], names = secNames(), M = W.MCQ_K || {}, S = W.SECTIONS || {}, key, i, b, r, rows, q, a, wrong, k, explain, topic, sec;
    for (key in M) {
      if (!M.hasOwnProperty(key)) continue;
      b = M[key];
      if (!b || !isStrArray(b.s) || !b.r || typeof b.r.length !== 'number') continue;
      rows = S[key] || [];
      for (i = 0; i < b.r.length; i++) {
        r = b.r[i];
        if (!r) continue;
        q = b.s[r[1]]; a = b.s[r[2]];
        if (typeof q !== 'string' || typeof a !== 'string' || q.length < 3) continue;
        if (isRefText(a)) continue;
        wrong = [];
        if (r[3] && typeof r[3].length === 'number') {
          for (k = 0; k < r[3].length; k++) {
            if (typeof b.s[r[3][k]] === 'string' && !isRefText(b.s[r[3][k]])) { wrong.push(b.s[r[3][k]]); }
          }
        }
        explain = (typeof r[4] === 'number' && r[4] >= 0 && typeof b.s[r[4]] === 'string') ? b.s[r[4]] : '';
        topic = (typeof r[6] === 'number' && r[6] >= 0 && typeof b.s[r[6]] === 'string') ? b.s[r[6]] : '';
        sec = secNameOf([rows[i * 2], rows[i * 2 + 1]], names);
        out.push({ id: key + '|' + i, section: sec, q: suraText(q), a: suraText(a), wrong: wrong, explain: explain, topic: topic });
      }
    }
    readQuestions.cache = out;
    return out;
  }


  function counts() {
    var cards = readCards(), qs = readQuestions(), out = {}, total = 0, i, sec;
    function bucket(name) { if (!out[name]) { out[name] = { name: name, n: 0 }; } return out[name]; }
    for (i = 0; i < cards.length; i++) { bucket(cards[i].section).n++; total++; }
    for (i = 0; i < qs.length; i++) { bucket(qs[i].section).n++; total++; }
    return { total: total, sections: out };
  }

  function compare(cur, prev) {
    var out = { first: !prev, added: 0, removed: 0, changed: [], totalNow: cur.total, totalBefore: prev ? prev.total : 0 };
    var id, a, b2;
    if (!prev) return out;
    for (id in cur.sections) {
      if (!Object.prototype.hasOwnProperty.call(cur.sections, id)) continue;
      a = cur.sections[id];
      b2 = prev.sections && prev.sections[id];
      var before = b2 ? b2.n : 0, delta = a.n - before;
      if (delta > 0) out.added += delta;
      if (delta < 0) out.removed += -delta;
      if (delta !== 0) out.changed.push({ name: a.name || (b2 && b2.name) || id, delta: delta, now: a.n, before: before });
    }
    if (prev.sections) {
      for (id in prev.sections) {
        if (!Object.prototype.hasOwnProperty.call(prev.sections, id)) continue;
        if (cur.sections[id]) continue;
        out.removed += prev.sections[id].n;
        out.changed.push({ name: prev.sections[id].name || id, delta: -prev.sections[id].n, now: 0, before: prev.sections[id].n });
      }
    }
    out.changed.sort(function (x, y) { return Math.abs(y.delta) - Math.abs(x.delta); });
    return out;
  }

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

  function main() {
    screen('إيه الجديد', function (v) {
      v.innerHTML = '';
      var cur = counts(), st = jget(KEY, null), d = compare(cur, st && st.snap ? st.snap : null);
      v.appendChild(el('<div class="ftpill">' + ar(d.totalNow) + ' كارت في التطبيق دلوقتي</div>'));

      if (d.first) {
        v.appendChild(el('<div class="fthint">دي أول مرة تفتح الصفحة، فخزّنا الوضع الحالي. من المرة الجاية هتشوف اللي اتضاف بالظبط.</div>'));
      } else {
        v.appendChild(el('<div class="ftrow"><span class="t">اتضاف</span><span class="c">' + ar(d.added) + '</span></div>'));
        v.appendChild(el('<div class="ftrow"><span class="t">اتشال</span><span class="c">' + ar(d.removed) + '</span></div>'));
        v.appendChild(el('<div class="ftrow"><span class="t">كان قبل كده</span><span class="c">' + ar(d.totalBefore) + '</span></div>'));
        if (!d.changed.length) {
          v.appendChild(el('<div class="fthint">مفيش تغيير في المحتوى من آخر مرة.</div>'));
        } else {
          v.appendChild(el('<div class="fthint">أكتر الأقسام اللي اتغيرت:</div>'));
          d.changed.slice(0, 20).forEach(function (c) {
            v.appendChild(el('<div class="ftrow"><span class="t">' + esc(c.name) + '</span><span class="c">' + (c.delta > 0 ? '+' : '') + ar(c.delta) + '</span></div>'));
          });
        }
      }

      var b = el('<button class="ftbtn ghost">اعتبرها مقروءة (حدّث الوضع الحالي)</button>');
      b.onclick = function () { jset(KEY, { snap: cur, at: stamp() }); rerun(main); };
      v.appendChild(b);
      v.appendChild(el('<div class="fthint">المقارنة بالعدد لكل قسم، وبتشتغل على الجهاز من غير أي إنترنت.</div>'));
    });
  }

  W.__NITEST_NEW = { counts: counts, compare: compare };

  var registered = 0;
  function reg() {
    if (registered) return true;
    var arr = W.__FT_FEATURES;
    if (!arr) return false;
    arr.push({ key: 'whatsnew', title: 'إيه الجديد', sub: 'اللي اتضاف في آخر تحديث', run: main });
    registered = 1;
    return true;
  }
  if (!reg()) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', reg);
    var tries = 0, t = setInterval(function () { if (reg() || ++tries > 200) clearInterval(t); }, 50);
  }
})();
