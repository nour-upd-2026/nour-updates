/* أسئلة من اللي قريته: اختبار من الكروت اللي قريتها بس — أوفلاين. */
(function () {
  'use strict';
  var W = window;
  if (W.__NOOR_ASKREAD) return;
  W.__NOOR_ASKREAD = 1;

  function el(h) { var d = document.createElement('div'); d.innerHTML = String(h).trim(); return d.firstChild; }
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ar(n) { try { return Number(n).toLocaleString('ar-EG'); } catch (e) { return String(n); } }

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
  function closeAll() { while (stack.length) { var ov = stack.pop(); if (ov && ov.parentNode) ov.parentNode.removeChild(ov); } }
  function rerun(fn) { closeAll(); fn(); }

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
  function allCards() {
    var K = W.MCQ_K || {}, out = [], ks = [], k, i;
    for (k in K) if (K.hasOwnProperty(k) && K[k] && K[k].r && K[k].r.length) ks.push(k);
    ks.sort();
    for (var ki = 0; ki < ks.length; ki++) {
      k = ks[ki];
      var b = K[k], s = b.s || [], rows = b.r || [], SEC = (W.SECTIONS || {})[k] || [];
      for (i = 0; i < rows.length; i++) {
        var r = rows[i];
        if (!r || typeof r[1] !== 'number' || typeof r[2] !== 'number') continue;
        var q = vref(s[r[1]]), a = vref(s[r[2]]);
        if (!q || !a) continue;
        out.push({ id: k + '|' + i, q: q, a: a, sec: secNameById(SEC[i * 2]) || 'بدون قسم' });
      }
    }
    return out;
  }
  var TASH = /[\u064B-\u0652\u0670\u0640]/g;
  function norm(t) {
    t = String(t === undefined || t === null ? '' : t).replace(TASH, '');
    t = t.replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي');
    return t;
  }

  function jget(k, d) { try { var v = W.localStorage.getItem(k); return (v === null || v === undefined) ? d : JSON.parse(v); } catch (e) { return d; } }
  function jset(k, v) { try { W.localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  var KEY = 'feat.askread';
  function state() {
    var s = jget(KEY, null);
    if (!s || typeof s !== 'object') s = {};
    if (!s.read || typeof s.read !== 'object') s.read = {};
    return s;
  }
  function save(s) { jset(KEY, s); }
  function main() {
    screen('أسئلة من اللي قريته', function (v) {
      v.innerHTML = '';
      var all = allCards(), s = state(), n = 0, id;
      for (id in s.read) if (s.read.hasOwnProperty(id)) n++;
      v.appendChild(el('<div class="ftpill">قريت ' + ar(n) + ' كارت من ' + ar(all.length) + '</div>'));
      v.appendChild(el('<div class="fthint">اقرا كروت الأول، وبعدها اختبر نفسك في اللي قريته بس.</div>'));
      var b1 = el('<button class="ftbtn">اقرا كارت</button>');
      b1.onclick = function () { readCard(all); };
      v.appendChild(b1);
      var b2 = el('<button class="ftbtn">اختبرني في اللي قريته</button>');
      b2.onclick = function () { quiz(all); };
      v.appendChild(b2);
    });
  }
  function readCard(all) {
    screen('أسئلة من اللي قريته', function (v) {
      v.innerHTML = '';
      var c = all[Math.floor(Math.random() * all.length)];
      if (!c) { v.appendChild(el('<div class="fthint">مفيش كروت متاحة في النسخة دي.</div>')); return; }
      v.appendChild(el('<div class="ftq">' + esc(c.q) + '</div>'));
      v.appendChild(el('<div class="fta">' + esc(c.a) + '</div>'));
      var b = el('<button class="ftbtn">قريته</button>');
      b.onclick = function () {
        var s = state();
        s.read[c.id] = 1;
        save(s);
        rerun(main);
      };
      v.appendChild(b);
    });
  }
  function quiz(all) {
    screen('أسئلة من اللي قريته', function (v) {
      v.innerHTML = '';
      var s = state(), pool = [], id, i;
      for (i = 0; i < all.length; i++) if (s.read[all[i].id]) pool.push(all[i]);
      if (pool.length < 2) { v.appendChild(el('<div class="fthint">اقرا كروت أكتر الأول عشان أقدر أختبرك.</div>')); return; }
      var qs = pool.slice(0, 10), at = 0, score = 0;
      var head = el('<div class="ftpill">سؤال ١ من ' + ar(qs.length) + '</div>');
      var box = el('<div class="ftbody-in"></div>');
      v.appendChild(head); v.appendChild(box);
      function draw() {
        box.innerHTML = '';
        var c = qs[at];
        box.appendChild(el('<div class="ftq">' + esc(c.q) + '</div>'));
        var b = el('<button class="ftbtn">اعرض الإجابة</button>');
        b.onclick = function () {
          box.appendChild(el('<div class="fta">' + esc(c.a) + '</div>'));
          var ok1 = el('<button class="ftbtn">عرفت</button>');
          ok1.onclick = function () { score++; next(); };
          var ok2 = el('<button class="ftbtn ghost">نسيت</button>');
          ok2.onclick = function () { next(); };
          box.appendChild(ok1); box.appendChild(ok2);
        };
        box.appendChild(b);
        head.textContent = 'سؤال ' + ar(at + 1) + ' من ' + ar(qs.length);
      }
      function next() {
        at++;
        if (at < qs.length) draw();
        else {
          box.innerHTML = '';
          head.textContent = 'خلاص';
          box.appendChild(el('<div class="ftq">عرفت ' + ar(score) + ' من ' + ar(qs.length) + '</div>'));
        }
      }
      draw();
    });
  }

  if (!W.__FT_FEATURES) W.__FT_FEATURES = [];
  W.__FT_FEATURES.push({ key: 'askread', title: 'أسئلة من اللي قريته', sub: 'قراءة بعدين اختبار', run: main });
})();
