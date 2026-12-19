/* جودة الأقسام: مؤشر من ١٠٠ لكل قسم من بيانات المحتوى نفسها (تغطية الأسئلة، الشرح، طول الكروت).
   بيقرا SECTIONS و MCQ_K و SECMETA.
   ملف مستقل: بيسجّل مميزاته في __FT_FEATURES بعد ما feat.js يجهز، وما بيعدّلش feat.js ولا app.js.
   التخزين: feat.quality (سجل آخر حساب) */
(function () {
  'use strict';
  var W = window;
  if (W.__NOOR_QUALITY__) return;
  W.__NOOR_QUALITY__ = 1;

  function el(h) { var d = document.createElement('div'); d.innerHTML = String(h).trim(); return d.firstChild; }
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ar(n) { try { return Number(n).toLocaleString('ar-EG'); } catch (e) { return String(n); } }
  function jget(k, d) { try { var v = W.localStorage.getItem(k); return (v === null || v === undefined) ? d : JSON.parse(v); } catch (e) { return d; } }
  function jset(k, v) { try { W.localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function p2(n) { n = Math.floor(n); return (n < 10 ? '0' : '') + n; }
  function stamp() { var d = new Date(); return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); }
  function arDate(key) {
    var p = String(key).split('-');
    if (p.length !== 3) return String(key);
    return ar(p[2]) + '/' + ar(p[1]) + '/' + ar(p[0]);
  }

  var KEY = 'feat.quality';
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


  function compute() {
    var cards = readCards(), qs = readQuestions(), by = {}, i, sec, out = [];
    function bucket(name) {
      if (!by[name]) { by[name] = { id: name, name: name, cards: [], questions: 0, explained: 0 }; }
      return by[name];
    }
    for (i = 0; i < cards.length; i++) { bucket(cards[i].section).cards.push(cards[i].text); }
    for (i = 0; i < qs.length; i++) {
      var b = bucket(qs[i].section);
      b.questions++;
      if (qs[i].explain && qs[i].explain.length > 20) b.explained++;
    }
    for (var id in by) {
      if (!Object.prototype.hasOwnProperty.call(by, id)) continue;
      var s = by[id], c = s.cards.length, q = s.questions, j;
      if (!c && !q) continue;
      var totalChars = 0, shortCards = 0;
      for (j = 0; j < c; j++) { totalChars += s.cards[j].length; if (s.cards[j].length < 30) shortCards++; }
      var avgLen = c ? totalChars / c : 0;
      var coverage = c ? Math.min(1, q / c) : 0;
      var explainRatio = q ? s.explained / q : 0;
      var lenScore = avgLen >= 40 ? (avgLen <= 220 ? 1 : Math.max(0.4, 1 - (avgLen - 220) / 600)) : Math.max(0, avgLen / 40);
      var shortRatio = c ? shortCards / c : 0;
      var score = 40 * coverage + 25 * explainRatio + 15 * lenScore + 10 * (1 - shortRatio) + 10 * (q ? 1 : 0);
      out.push({ id: s.id, name: s.name, cards: c, questions: q, explained: s.explained, explainPct: q ? Math.round(explainRatio * 100) : 0, avgLen: Math.round(avgLen), score: Math.max(0, Math.min(100, Math.round(score))) });
    }
    out.sort(function (a, b2) { return a.score - b2.score || b2.cards - a.cards; });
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

  function detail(s) {
    screen(s.name, function (v) {
      v.innerHTML = '';
      v.appendChild(el('<div class="ftpill">الجودة ' + ar(s.score) + ' من ١٠٠</div>'));
      v.appendChild(el('<div class="ftrow"><span class="t">كروت</span><span class="c">' + ar(s.cards) + '</span></div>'));
      v.appendChild(el('<div class="ftrow"><span class="t">أسئلة</span><span class="c">' + ar(s.questions) + '</span></div>'));
      v.appendChild(el('<div class="ftrow"><span class="t">نسبة الأسئلة اللي ليها شرح</span><span class="c">' + ar(s.explainPct) + '٪</span></div>'));
      v.appendChild(el('<div class="ftrow"><span class="t">متوسط طول الكارت</span><span class="c">' + ar(s.avgLen) + ' حرف</span></div>'));
      var why = [];
      if (!s.questions) why.push('مفيش أسئلة في القسم');
      else if (s.questions < s.cards) why.push('الأسئلة أقل من عدد الكروت');
      if (s.questions && s.explainPct < 60) why.push('أغلب الأسئلة بلا شرح كافي');
      if (s.avgLen < 40) why.push('الكروت قصيرة جدًا');
      if (s.avgLen > 300) why.push('الكروت طويلة جدًا');
      v.appendChild(el('<div class="ftcard"><div class="ftpill">إيه اللي ناقص</div><div class="fta">' + esc(why.length ? why.join(' · ') : 'مفيش ملاحظات كبيرة') + '</div></div>'));
    });
  }

  function main() {
    screen('جودة الأقسام', function (v) {
      v.innerHTML = '';
      var rows = compute();
      if (!rows.length) {
        v.appendChild(el('<div class="fthint">مفيش محتوى متاح من الشاشة دي.</div>'));
        return;
      }
      var sum = 0, i;
      for (i = 0; i < rows.length; i++) sum += rows[i].score;
      var avg = Math.round(sum / rows.length);
      v.appendChild(el('<div class="ftpill">' + ar(rows.length) + ' قسم · متوسط الجودة ' + ar(avg) + ' من ١٠٠</div>'));
      v.appendChild(el('<div class="fthint">الترتيب من الأضعف للأقوى. المؤشر من: تغطية الأسئلة ٤٠، الشرح ٢٥، طول الكروت ١٥، قلة القصير ١٠، وجود أسئلة ١٠.</div>'));

      rows.slice(0, 60).forEach(function (s) {
        var row = el('<div class="ftrow"><span class="t">' + esc(s.name) + '</span><span class="c">' + ar(s.score) + '</span></div>');
        row.onclick = function () { detail(s); };
        v.appendChild(row);
      });

      var b = el('<button class="ftbtn ghost">احفظ النتيجة النهاردة</button>');
      b.onclick = function () {
        var st = jget(KEY, { hist: [] });
        if (!st.hist) st.hist = [];
        st.hist.push({ at: stamp(), avg: avg, n: rows.length });
        st.hist = st.hist.slice(-10);
        jset(KEY, st);
        rerun(main);
      };
      v.appendChild(b);

      var st = jget(KEY, { hist: [] });
      if (st && st.hist && st.hist.length) {
        var last = st.hist[st.hist.length - 1];
        v.appendChild(el('<div class="fthint">آخر حفظ: ' + esc(arDate(last.at)) + ' · متوسط ' + ar(last.avg) + ' · ' + ar(last.n) + ' قسم</div>'));
      }
    });
  }

  W.__NITEST_QUALITY = { compute: compute };

  var registered = 0;
  function reg() {
    if (registered) return true;
    var arr = W.__FT_FEATURES;
    if (!arr) return false;
    arr.push({ key: 'quality', title: 'جودة الأقسام', sub: 'مؤشر من ١٠٠ لكل قسم', run: main });
    registered = 1;
    return true;
  }
  if (!reg()) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', reg);
    var tries = 0, t = setInterval(function () { if (reg() || ++tries > 200) clearInterval(t); }, 50);
  }
})();
