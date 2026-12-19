/* اختبار ٦٠ ثانية: أسئلة من بنوك MCQ_K بعدّاد وقت ونتيجة — أوفلاين.
   التخزين: feat.quiz60 */
(function () {
  'use strict';
  var W = window;
  if (W.__NOOR_QUIZ60__) return;
  W.__NOOR_QUIZ60__ = 1;

  function el(h) { var d = document.createElement('div'); d.innerHTML = String(h).trim(); return d.firstChild; }
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ar(n) { try { return Number(n).toLocaleString('ar-EG'); } catch (e) { return String(n); } }
  function jget(k, d) { try { var v = W.localStorage.getItem(k); return (v === null || v === undefined) ? d : JSON.parse(v); } catch (e) { return d; } }
  function jset(k, v) { try { W.localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  var timers = [];
  var stack = [];
  function stopTimers() { for (var i = 0; i < timers.length; i++) { try { clearInterval(timers[i]); } catch (e) {} } timers = []; }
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
  function closeTop() { stopTimers(); var ov = stack.pop(); if (ov && ov.parentNode) ov.parentNode.removeChild(ov); }
  function closeAll() { stopTimers(); while (stack.length) { var ov = stack.pop(); if (ov && ov.parentNode) ov.parentNode.removeChild(ov); } }
  function rerun(fn) { closeAll(); fn(); }


  /* سجل الغلط المشترك: feat.qlog = [{s, ok, q:"bank:row", t}] بحد ٨٠٠ عنصر */
  function qlog(secNm, ok, k, i) {
    try {
      var L = jget('feat.qlog', []);
      if (!L || typeof L.length !== 'number') L = [];
      L.push({ s: String(secNm || ''), ok: ok ? 1 : 0, q: k + ':' + i, t: Date.now() });
      if (L.length > 800) L = L.slice(L.length - 800);
      jset('feat.qlog', L);
    } catch (e) {}
  }

  var KEY = 'feat.quiz60';
  function state() {
    var s = jget(KEY, null);
    if (!s || typeof s !== 'object') s = {};
    if (!s.best || typeof s.best !== 'number') s.best = 0;
    if (!s.games || typeof s.games !== 'number') s.games = 0;
    return s;
  }
  function save(s) { jset(KEY, s); }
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
  function secName(k, i) {
    var b = (W.MCQ_K || {})[k], SEC = (W.SECTIONS || {})[k] || [];
    if (!b || !b.r || !b.r[i]) return '';
    return secNameById(SEC[i * 2]) || 'بدون قسم';
  }
  function allQuestions() {
    var K = W.MCQ_K || {}, out = [], ks = [], k, i;
    for (k in K) if (K.hasOwnProperty(k) && K[k] && K[k].r && K[k].r.length) ks.push(k);
    ks.sort();
    for (var ki = 0; ki < ks.length; ki++) {
      k = ks[ki];
      var b = K[k], s = b.s || [], rows = b.r || [];
      for (i = 0; i < rows.length; i++) {
        var row = rows[i];
        var q = vref(s[row[1]]), a = vref(s[row[2]]);
        if (!q || !a) continue;
        if (isRef(a) || isRef(q)) continue;
        var wrong = [], wl = row[3] || [], j;
        for (j = 0; j < wl.length; j++) { var wv = vref(s[wl[j]]); if (wv && wv !== a) wrong.push(wv); }
        if (!wrong.length) continue;
        out.push({ k: k, i: i, q: q, a: a, wrong: wrong, ex: (row[4] >= 0 ? vref(s[row[4]]) : '') });
      }
    }
    return out;
  }
  function isRef(a) {
    var t = String(a || '').trim();
    if (!t) return true;
    return /^(جزء|حزب|ربع|صفح|آية|الآية|سورة)/.test(t);
  }
  function shuffle(arr) {
    for (var i = arr.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = arr[i]; arr[i] = arr[j]; arr[j] = t; }
    return arr;
  }
  function main() {
    screen('اختبار ٦٠ ثانية', function (v) {
      v.innerHTML = '';
      var s = state(), pool = allQuestions().length;
      v.appendChild(el('<div class="ftpill">أفضل نتيجة ' + ar(s.best) + ' · لعبت ' + ar(s.games) + ' مرة · ' + ar(pool) + ' سؤال متاح</div>'));
      v.appendChild(el('<div class="fthint">٦٠ ثانية، أسئلة من كل الأقسام، وكل إجابة صح بنقطة.</div>'));
      if (!pool) { v.appendChild(el('<div class="fthint">مفيش أسئلة متاحة في النسخة دي.</div>')); return; }
      var b = el('<button class="ftbtn">ابدأ</button>');
      b.onclick = function () { playScreen(); };
      v.appendChild(b);
      var b2 = el('<button class="ftbtn ghost">تصفير النتايج</button>');
      b2.onclick = function () { var s2 = state(); s2.best = 0; s2.games = 0; save(s2); rerun(main); };
      v.appendChild(b2);
    });
  }

  var game = null;
  function playScreen() {
    screen('اختبار ٦٠ ثانية', function (v) {
      v.innerHTML = '';
      if (!game) {
        var qs = shuffle(allQuestions()).slice(0, 40);
        game = { qs: qs, at: 0, score: 0, left: 60, over: 0 };
      }
      var g = game;
      var head = el('<div class="ftpill" id="h">الوقت ' + ar(g.left) + ' ثانية · نقطتك ' + ar(g.score) + '</div>');
      v.appendChild(head);
      if (g.over) { overScreen(v, g); return; }
      var q = g.qs[g.at];
      if (!q) { g.over = 1; overScreen(v, g); return; }
      v.appendChild(el('<div class="ftcard"><div class="ftq">' + esc(q.q) + '</div></div>'));
      var opts = shuffle([q.a].concat(q.wrong.slice(0, 3)));
      var answered = 0;
      opts.forEach(function (o) {
        var b = el('<button class="ftbtn">' + esc(o) + '</button>');
        b.onclick = function () {
          if (answered) return;
          answered = 1;
          if (o === q.a) { g.score++; b.textContent = 'صح ✔ ' + o; }
          else { b.textContent = 'غلط ✘ ' + o; }
          qlog(secName(q.k, q.i), o === q.a, q.k, q.i);
          g.at++;
          setTimeout(function () { if (g.left > 0) rerun(playScreen); }, 450);
        };
        v.appendChild(b);
      });
      if (!timers.length) {
        var t = setInterval(function () {
          g.left--;
          var h = document.querySelector('.ftov .ftbody #h');
          if (h) h.textContent = 'الوقت ' + ar(g.left) + ' ثانية · نقطتك ' + ar(g.score);
          if (g.left <= 0) { g.over = 1; stopTimers(); rerun(playScreen); }
        }, 1000);
        timers.push(t);
      }
    });
  }

  function overScreen(v, g) {
    var s = state();
    if (!g.saved) {
      g.saved = 1;
      s.games = (s.games || 0) + 1;
      if (g.score > (s.best || 0)) s.best = g.score;
      save(s);
    }
    v.appendChild(el('<div class="ftcard"><div class="ftq">خلصت · نقطتك ' + ar(g.score) + '</div><div class="fta">أفضل نتيجة: ' + ar(s.best) + '</div></div>'));
    var b = el('<button class="ftbtn">العّب تاني</button>');
    b.onclick = function () { game = null; rerun(playScreen); };
    v.appendChild(b);
    var back = el('<button class="ftbtn ghost">رجوع</button>');
    back.onclick = function () { game = null; rerun(main); };
    v.appendChild(back);
  }

  var registered = 0;
  function reg() {
    if (registered) return true;
    var arr = W.__FT_FEATURES;
    if (!arr) return false;
    arr.push({ key: 'quiz60', title: 'اختبار ٦٠ ثانية', sub: 'دقيقة واحدة وأسئلة من كل الأقسام', run: main });
    registered = 1;
    return true;
  }
  if (!reg()) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', reg);
    var tries = 0, t2 = setInterval(function () { if (reg() || ++tries > 200) clearInterval(t2); }, 50);
  }
})();
