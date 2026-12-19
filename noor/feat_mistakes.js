/* درّبني على الضعف: بيسجّل إجاباتك محليًا، ويطلع أضعف الأقسام، ويجيب أسئلة منها.
   سجل الإجابات مشترك في المفتاح feat.qlog عشان أي حزمة تانية تقدر تضيف عليه.
   بيقرا MCQ_K وبياخد أسماء الأقسام من SECMETA.
   ملف مستقل: بيسجّل مميزاته في __FT_FEATURES بعد ما feat.js يجهز، وما بيعدّلش feat.js ولا app.js.
   التخزين: feat.qlog + feat.mistakes */
(function () {
  'use strict';
  var W = window;
  if (W.__NOOR_MISTAKES__) return;
  W.__NOOR_MISTAKES__ = 1;

  function el(h) { var d = document.createElement('div'); d.innerHTML = String(h).trim(); return d.firstChild; }
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ar(n) { try { return Number(n).toLocaleString('ar-EG'); } catch (e) { return String(n); } }
  function jget(k, d) { try { var v = W.localStorage.getItem(k); return (v === null || v === undefined) ? d : JSON.parse(v); } catch (e) { return d; } }
  function jset(k, v) { try { W.localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  var KEY = 'feat.mistakes', LOG = 'feat.qlog';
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
  function bankSection(key, names) { var id = String(key).split('_').pop(); return names[id] || names[String(key)] || String(key); }
  function isStrArray(a) { return a && typeof a.length === 'number' && (a.length === 0 || typeof a[0] === 'string'); }
  var CAP = 60000;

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

  /* ---------- سجل الإجابات ---------- */
  function logAnswer(section, ok, qid) {
    var log = jget(LOG, []);
    if (!log || typeof log.length !== 'number') log = [];
    log.push({ s: String(section || ''), ok: ok ? 1 : 0, q: String(qid || ''), t: Date.now() });
    if (log.length > 800) log = log.slice(log.length - 800);
    jset(LOG, log);
  }
  function weakSections(log) {
    var by = {}, i, k, arr = [], e;
    for (i = 0; i < log.length; i++) {
      e = log[i];
      if (!e || !e.s) continue;
      if (!by[e.s]) by[e.s] = { section: e.s, n: 0, wrong: 0 };
      by[e.s].n++;
      if (!e.ok) by[e.s].wrong++;
    }
    for (k in by) if (by[k].hasOwnProperty === undefined) { /* noop */ }
    for (k in by) {
      if (!Object.prototype.hasOwnProperty.call(by, k)) continue;
      var row = by[k];
      row.rate = row.n ? row.wrong / row.n : 0;
      if (row.n >= 2) arr.push(row);
    }
    arr.sort(function (a, b) { return b.rate - a.rate || b.n - a.n; });
    return arr;
  }
  function pickQuestions(qs, weak, n) {
    n = n || 5;
    var i, j, tmp, out = [], pool, w;
    /* الأضعف الأول: بناخد أسئلة أضعف قسم، وبعدين اللي بعده */
    for (w = 0; w < weak.length && w < 5 && out.length < n; w++) {
      pool = [];
      for (i = 0; i < qs.length; i++) if (qs[i].section === weak[w].section && out.indexOf(qs[i]) < 0) pool.push(qs[i]);
      for (i = pool.length - 1; i > 0; i--) { j = Math.floor(Math.random() * (i + 1)); tmp = pool[i]; pool[i] = pool[j]; pool[j] = tmp; }
      for (i = 0; i < pool.length && out.length < n; i++) out.push(pool[i]);
    }
    if (out.length < n) {
      var rest = [];
      for (i = 0; i < qs.length; i++) if (out.indexOf(qs[i]) < 0) rest.push(qs[i]);
      for (i = rest.length - 1; i > 0; i--) { j = Math.floor(Math.random() * (i + 1)); tmp = rest[i]; rest[i] = rest[j]; rest[j] = tmp; }
      for (i = 0; i < rest.length && out.length < n; i++) out.push(rest[i]);
    }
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
    screen('درّبني على الضعف', function (v) {
      v.innerHTML = '';
      var qs = readQuestions(), log = jget(LOG, []), weak = weakSections(log || []);
      if (!qs.length) {
        v.appendChild(el('<div class="fthint">مفيش أسئلة متاحة من الشاشة دي.</div>'));
        return;
      }
      v.appendChild(el('<div class="ftpill">' + ar((log || []).length) + ' إجابة مسجّلة · ' + ar(qs.length) + ' سؤال</div>'));
      if (weak.length) {
        v.appendChild(el('<div class="fthint">أضعف قسم عندك: ' + esc(weak[0].section) + ' — غلط ' + ar(weak[0].wrong) + ' من ' + ar(weak[0].n) + '.</div>'));
      } else {
        v.appendChild(el('<div class="fthint">لسه مفيش بيانات كفاية، فهنجيب أسئلة منوعة لحد ما نعرف نقاط ضعفك.</div>'));
      }
      var b = el('<button class="ftbtn">ابدأ التدريب</button>');
      b.onclick = function () { start(pickQuestions(qs, weak, 5)); };
      v.appendChild(b);
      v.appendChild(el('<div class="fthint">كل إجابة بتتسجل على جهازك بس، وبتستخدم عشان التدريب الجاي يبقى أدق.</div>'));
    });
  }

  function start(items) {
    var st = { items: items, i: 0, right: 0 };
    step(st);
  }
  function step(st) {
    if (st.i >= st.items.length) { return finish(st); }
    var item = st.items[st.i], choices = [item.a].concat(item.wrong.slice(0, 3)), order = [], i, j, tmp, shuffled = [], answerIndex = -1;
    for (i = 0; i < choices.length; i++) order.push(i);
    for (i = order.length - 1; i > 0; i--) { j = Math.floor(Math.random() * (i + 1)); tmp = order[i]; order[i] = order[j]; order[j] = tmp; }
    for (i = 0; i < order.length; i++) { shuffled.push(choices[order[i]]); if (order[i] === 0) answerIndex = i; }
    screen('سؤال ' + ar(st.i + 1) + ' من ' + ar(st.items.length), function (v) {
      v.innerHTML = '';
      v.appendChild(el('<div class="ftpill">' + esc(item.section) + '</div>'));
      v.appendChild(el('<div class="ftcard"><div class="ftq">' + esc(item.q) + '</div></div>'));
      var done = 0;
      shuffled.forEach(function (choice, idx) {
        var b = el('<button class="ftbtn' + (idx ? ' ghost' : '') + '">' + esc(choice) + '</button>');
        b.onclick = function () {
          if (done) return;
          done = 1;
          var ok = (idx === answerIndex);
          if (ok) st.right++;
          logAnswer(item.section, ok, item.id);
          v.appendChild(el('<div class="ftcard"><div class="ftpill">' + (ok ? 'صح ✔' : 'غلط ✘') + '</div><div class="fta">الإجابة: ' + esc(item.a) + '</div>' + (item.explain ? '<div class="ftsec">' + esc(item.explain) + '</div>' : '') + '</div>'));
          var nb = el('<button class="ftbtn">' + (st.i + 1 >= st.items.length ? 'شوف النتيجة' : 'اللي بعده') + '</button>');
          nb.onclick = function () { st.i++; rerun(function () { step(st); }); };
          v.appendChild(nb);
        };
        v.appendChild(b);
      });
    });
  }
  function finish(st) {
    screen('نتيجة التدريب', function (v) {
      v.innerHTML = '';
      v.appendChild(el('<div class="ftpill">' + ar(st.right) + ' من ' + ar(st.items.length) + '</div>'));
      var weak = weakSections(jget(LOG, []) || []);
      if (weak.length) {
        v.appendChild(el('<div class="ftcard"><div class="ftq">أضعف قسم دلوقتي: ' + esc(weak[0].section) + '</div><div class="fta">غلط ' + ar(weak[0].wrong) + ' من ' + ar(weak[0].n) + ' إجابة.</div></div>'));
      }
      var b = el('<button class="ftbtn">تدريب تاني</button>');
      b.onclick = function () { rerun(main); };
      v.appendChild(b);
    });
  }

  W.__NITEST_MIS = {
    readQuestions: readQuestions, logAnswer: logAnswer, weakSections: weakSections, pickQuestions: pickQuestions,
    reset: function () { readQuestions.cache = null; }
  };

  var registered = 0;
  function reg() {
    if (registered) return true;
    var arr = W.__FT_FEATURES;
    if (!arr) return false;
    arr.push({ key: 'mistakes', title: 'درّبني على الضعف', sub: 'أسئلة من الأقسام اللي بتغلط فيها', run: main });
    registered = 1;
    return true;
  }
  if (!reg()) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', reg);
    var tries = 0, t = setInterval(function () { if (reg() || ++tries > 200) clearInterval(t); }, 50);
  }
})();
