/* جلسة الدقيقة: مراجعة سريعة ٦٠ ثانية بس، تعدّ كم كارت خلصت وتحفظ أفضل نتيجة — أوفلاين.
   التخزين: feat.minutesession */
(function () {
  'use strict';
  var W = window;
  if (W.__NOOR_MINUTESESSION__) return;
  W.__NOOR_MINUTESESSION__ = 1;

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

  var KEY = 'feat.minutesession';
  function state() {
    var s = jget(KEY, null);
    if (!s || typeof s !== 'object') s = {};
    if (typeof s.best !== 'number' || s.best < 0) s.best = 0;
    if (typeof s.runs !== 'number' || s.runs < 0) s.runs = 0;
    if (typeof s.total !== 'number' || s.total < 0) s.total = 0;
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
  function cards() {
    var K = W.MCQ_K || {}, out = [], ks = [], k, i;
    for (k in K) if (K.hasOwnProperty(k) && K[k] && K[k].r && K[k].r.length) ks.push(k);
    ks.sort();
    for (var ki = 0; ki < ks.length; ki++) {
      k = ks[ki];
      var b = K[k], s = b.s || [], rows = b.r || [], SEC = (W.SECTIONS || {})[k] || [];
      for (i = 0; i < rows.length; i++) {
        var row = rows[i];
        if (!row || typeof row[1] !== 'number' || typeof row[2] !== 'number') continue;
        var q = vref(s[row[1]]), a = vref(s[row[2]]);
        if (!q || !a) continue;
        out.push({ k: k, i: i, q: q, a: a, sec: secNameById(SEC[i * 2]) || 'بدون قسم' });
      }
    }
    return out;
  }
  function shuffle(arr) {
    for (var i = arr.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = arr[i]; arr[i] = arr[j]; arr[j] = t; }
    return arr;
  }

  function main() {
    screen('جلسة الدقيقة', function (v) {
      v.innerHTML = '';
      var s = state(), pool = cards().length;
      v.appendChild(el('<div class="ftpill">أفضل نتيجة ' + ar(s.best) + ' كارت · لعبت ' + ar(s.runs) + ' مرة · ' + ar(pool) + ' كارت متاح</div>'));
      v.appendChild(el('<div class="fthint">دقيقة واحدة بس. اقرأ السؤال، افتكر الإجابة، وبعدين قول عرفت ولا نسيت.</div>'));
      if (!pool) { v.appendChild(el('<div class="fthint">مفيش كروت متاحة في النسخة دي.</div>')); return; }
      var b = el('<button class="ftbtn">ابدأ الدقيقة</button>');
      b.onclick = function () { play(); };
      v.appendChild(b);
      if (s.total) v.appendChild(el('<div class="fthint">مجموع اللي راجعته في الجلسات: ' + ar(s.total) + ' كارت</div>'));
      var b2 = el('<button class="ftbtn ghost">تصفير النتايج</button>');
      b2.onclick = function () { save({ best: 0, runs: 0, total: 0 }); rerun(main); };
      v.appendChild(b2);
    });
  }

  function play() {
    screen('جلسة الدقيقة', function (v) {
      v.innerHTML = '';
      var list = shuffle(cards());
      var st = { list: list, at: 0, done: 0, left: 60, shown: 0, over: 0 };
      var head = el('<div class="ftpill">الوقت ' + ar(st.left) + ' ثانية · خلصت ' + ar(st.done) + '</div>');
      var body = el('<div class="ftbody-in"></div>');
      v.appendChild(head); v.appendChild(body);

      function card() {
        if (st.over) return;
        if (st.at >= st.list.length) st.at = 0;
        var c = st.list[st.at];
        body.innerHTML = '';
        body.appendChild(el('<div class="fthint">' + esc(c.sec) + '</div>'));
        body.appendChild(el('<div class="ftq">' + esc(c.q) + '</div>'));
        st.shown = 0;
        var b = el('<button class="ftbtn">اعرض الإجابة</button>');
        b.onclick = function () { reveal(c); };
        body.appendChild(b);
      }
      function reveal(c) {
        if (st.over) return;
        body.innerHTML = '';
        body.appendChild(el('<div class="fthint">' + esc(c.sec) + '</div>'));
        body.appendChild(el('<div class="ftq">' + esc(c.q) + '</div>'));
        body.appendChild(el('<div class="fta">' + esc(c.a) + '</div>'));
        var ok = el('<button class="ftbtn">عرفت</button>');
        ok.onclick = function () { next(); };
        var no = el('<button class="ftbtn ghost">نسيت</button>');
        no.onclick = function () { next(); };
        body.appendChild(ok); body.appendChild(no);
      }
      function next() {
        if (st.over) return;
        st.done++; st.at++;
        head.textContent = 'الوقت ' + ar(st.left) + ' ثانية · خلصت ' + ar(st.done);
        card();
      }
      function tick() {
        st.left--;
        if (st.left < 0) st.left = 0;
        if (!st.over) head.textContent = 'الوقت ' + ar(st.left) + ' ثانية · خلصت ' + ar(st.done);
        if (st.left <= 0) finish();
      }
      function finish() {
        if (st.over) return;
        st.over = 1;
        stopTimers();
        var s = state();
        s.runs++; s.total += st.done;
        if (st.done > s.best) s.best = st.done;
        save(s);
        rerun(function () { result(st.done, s.best); });
      }
      card();
      timers.push(setInterval(tick, 1000));
    });
  }

  function result(done, best) {
    screen('جلسة الدقيقة', function (v) {
      v.innerHTML = '';
      v.appendChild(el('<div class="ftpill">خلصت ' + ar(done) + ' كارت في دقيقة</div>'));
      if (done >= best) v.appendChild(el('<div class="fthint">ده أفضل رقم ليك لحد دلوقتي.</div>'));
      else v.appendChild(el('<div class="fthint">أفضل رقم ليك ' + ar(best) + ' كارت.</div>'));
      var b = el('<button class="ftbtn">دقيقة تانية</button>');
      b.onclick = function () { rerun(play); };
      v.appendChild(b);
      var b2 = el('<button class="ftbtn ghost">للرئيسية</button>');
      b2.onclick = function () { rerun(main); };
      v.appendChild(b2);
    });
  }

  if (!W.__FT_FEATURES) W.__FT_FEATURES = [];
  W.__FT_FEATURES.push({
    key: 'minutesession',
    title: 'جلسة الدقيقة',
    sub: 'مراجعة ٦٠ ثانية وعدّاد كروت',
    run: main
  });
})();
