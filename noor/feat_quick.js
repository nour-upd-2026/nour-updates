/* مراجعة سريعة: جلسة ٥ أسئلة من أقسام مختلفة في حوالي ٣ دقايق، وبعدها نتيجة ونصيحة.
   بيقرا MCQ_K وبياخد أسماء الأقسام من SECMETA.
   ملف مستقل: بيسجّل مميزاته في __FT_FEATURES بعد ما feat.js يجهز، وما بيعدّلش feat.js ولا app.js.
   التخزين: feat.quick */
(function () {
  'use strict';
  var W = window;
  if (W.__NOOR_QUICK__) return;
  W.__NOOR_QUICK__ = 1;

  function el(h) { var d = document.createElement('div'); d.innerHTML = String(h).trim(); return d.firstChild; }
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ar(n) { try { return Number(n).toLocaleString('ar-EG'); } catch (e) { return String(n); } }
  function jget(k, d) { try { var v = W.localStorage.getItem(k); return (v === null || v === undefined) ? d : JSON.parse(v); } catch (e) { return d; } }
  function jset(k, v) { try { W.localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  var KEY = 'feat.quick';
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

  function buildSession(qs, n) {
    n = n || 5;
    var pool = qs.slice(0), out = [], used = {}, i, j, tmp, pick;
    for (i = pool.length - 1; i > 0; i--) { j = Math.floor(Math.random() * (i + 1)); tmp = pool[i]; pool[i] = pool[j]; pool[j] = tmp; }
    for (i = 0; i < pool.length && out.length < n; i++) {
      if (used[pool[i].section]) continue;
      used[pool[i].section] = 1;
      out.push(pool[i]);
    }
    for (i = 0; i < pool.length && out.length < n; i++) { if (out.indexOf(pool[i]) < 0) out.push(pool[i]); }
    return out;
  }

  function makeChoices(item) {
    var choices = [item.a].concat(item.wrong.slice(0, 3)), order = [], i, j, tmp, shuffled = [], answerIndex = -1;
    for (i = 0; i < choices.length; i++) order.push(i);
    for (i = order.length - 1; i > 0; i--) { j = Math.floor(Math.random() * (i + 1)); tmp = order[i]; order[i] = order[j]; order[j] = tmp; }
    for (i = 0; i < order.length; i++) { shuffled.push(choices[order[i]]); if (order[i] === 0) answerIndex = i; }
    return { choices: shuffled, answerIndex: answerIndex };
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

  function stats() { var s = jget(KEY, {}); if (!s || typeof s !== 'object') s = {}; if (typeof s.sessions !== 'number') s.sessions = 0; if (typeof s.best !== 'number') s.best = 0; return s; }

  function main() {
    screen('مراجعة سريعة', function (v) {
      v.innerHTML = '';
      var qs = readQuestions(), s = stats();
      v.appendChild(el('<div class="ftpill">' + ar(qs.length) + ' سؤال متاح · جلسة ٥ أسئلة</div>'));
      v.appendChild(el('<div class="fthint">جلسات قبل كده: ' + ar(s.sessions) + ' · أحسن نتيجة: ' + ar(s.best) + ' من ٥</div>'));
      if (!qs.length) {
        v.appendChild(el('<div class="fthint">مفيش أسئلة متاحة من الشاشة دي.</div>'));
        return;
      }
      var b = el('<button class="ftbtn">ابدأ الجلسة</button>');
      b.onclick = function () { start(buildSession(qs, 5)); };
      v.appendChild(b);
      v.appendChild(el('<div class="fthint">الأسئلة بتتختار من أقسام مختلفة، وكل جواب بيوريك الشرح لو موجود.</div>'));
    });
  }

  function start(items) {
    var state = { items: items, i: 0, right: 0 };
    next(state);
  }

  function next(state) {
    if (state.i >= state.items.length) { return finish(state); }
    var item = state.items[state.i], c = makeChoices(item);
    screen('سؤال ' + ar(state.i + 1) + ' من ' + ar(state.items.length), function (v) {
      v.innerHTML = '';
      v.appendChild(el('<div class="ftpill">' + esc(item.section) + '</div>'));
      v.appendChild(el('<div class="ftcard"><div class="ftq">' + esc(item.q) + '</div></div>'));
      var done = 0;
      c.choices.forEach(function (choice, idx) {
        var b = el('<button class="ftbtn' + (idx ? ' ghost' : '') + '">' + esc(choice) + '</button>');
        b.onclick = function () {
          if (done) return;
          done = 1;
          if (idx === c.answerIndex) { state.right++; }
          v.appendChild(el('<div class="ftcard"><div class="ftpill">' + (idx === c.answerIndex ? 'صح ✔' : 'غلط ✘') + '</div><div class="fta">الإجابة: ' + esc(item.a) + '</div>' + (item.explain ? '<div class="ftsec">' + esc(item.explain) + '</div>' : '') + '</div>'));
          var nb = el('<button class="ftbtn">' + (state.i + 1 >= state.items.length ? 'شوف النتيجة' : 'السؤال اللي بعده') + '</button>');
          nb.onclick = function () { state.i++; rerun(function () { next(state); }); };
          v.appendChild(nb);
        };
        v.appendChild(b);
      });
    });
  }

  function finish(state) {
    var total = state.items.length, right = state.right;
    var s = jget(KEY, {});
    s.sessions = (s.sessions || 0) + 1;
    s.best = Math.max(s.best || 0, right);
    jset(KEY, s);
    screen('نتيجة الجلسة', function (v) {
      v.innerHTML = '';
      v.appendChild(el('<div class="ftpill">' + ar(right) + ' من ' + ar(total) + '</div>'));
      v.appendChild(el('<div class="ftcard"><div class="ftq">' + esc(right === total ? 'كله صح — جرب جلسة من قسم جديد.' : (right >= Math.ceil(total * 0.6) ? 'كويس. كرر الجلسة على نفس الأقسام بكرة.' : 'محتاج مراجعة. ابدأ بالقسم اللي غلطت فيه أكتر.')) + '</div></div>'));
      var b = el('<button class="ftbtn">جلسة تانية</button>');
      b.onclick = function () { rerun(main); };
      v.appendChild(b);
      var b2 = el('<button class="ftbtn ghost">رجوع</button>');
      b2.onclick = function () { rerun(main); };
      v.appendChild(b2);
    });
  }

  W.__NITEST_QUICK = {
    readQuestions: readQuestions, buildSession: buildSession, makeChoices: makeChoices,
    reset: function () { readQuestions.cache = null; }
  };

  var registered = 0;
  function reg() {
    if (registered) return true;
    var arr = W.__FT_FEATURES;
    if (!arr) return false;
    arr.push({ key: 'quick', title: 'مراجعة سريعة', sub: '٥ أسئلة من أقسام مختلفة', run: main });
    registered = 1;
    return true;
  }
  if (!reg()) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', reg);
    var tries = 0, t = setInterval(function () { if (reg() || ++tries > 200) clearInterval(t); }, 50);
  }
})();
