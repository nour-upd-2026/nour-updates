/* عدّاد قضاء الصلوات: كم صلاة عليّ وكم قضيت، بيفضل محفوظ — أوفلاين.
   التخزين: feat.qada */
(function () {
  'use strict';
  var W = window;
  if (W.__NOOR_QADACOUNT__) return;
  W.__NOOR_QADACOUNT__ = 1;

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

  var KEY = 'feat.qada';
  var NAMES = ['الفجر', 'الظهر', 'العصر', 'المغرب', 'العشاء'];

  function state() {
    var s = jget(KEY, null);
    if (!s || !s.rows || s.rows.length !== 5) {
      s = { rows: [] };
      for (var i = 0; i < 5; i++) s.rows.push({ n: NAMES[i], left: 0, done: 0 });
    }
    return s;
  }
  function save(s) { jset(KEY, s); }
  function totals(s) {
    var l = 0, d = 0;
    for (var i = 0; i < s.rows.length; i++) { l += s.rows[i].left; d += s.rows[i].done; }
    return { left: l, done: d };
  }

  function main() {
    screen('قضاء الصلوات', function (v) {
      v.innerHTML = '';
      var s = state(), t = totals(s);
      v.appendChild(el('<div class="ftpill">فاضل ' + ar(t.left) + ' · قضيت ' + ar(t.done) + '</div>'));
      v.appendChild(el('<div class="fthint">حدد كم صلاة عليك لكل فرض، وكل ما تقضي واحدة دوس «قضيت». العدد بيفضل محفوظ على الموبايل.</div>'));

      s.rows.forEach(function (r, i) {
        var card = el('<div class="ftcard"><div class="ftq">' + esc(r.n) + ' — فاضل ' + ar(r.left) + ' · قضيت ' + ar(r.done) + '</div></div>');
        var b1 = el('<button class="ftbtn">+١</button>');
        b1.onclick = function () { bump(i, 1); };
        var b5 = el('<button class="ftbtn">+٥</button>');
        b5.onclick = function () { bump(i, 5); };
        var b0 = el('<button class="ftbtn">قضيت واحدة ✔</button>');
        b0.onclick = function () { pay(i); };
        var wrap = el('<div class="ftrow" style="gap:6px"></div>');
        wrap.appendChild(b1); wrap.appendChild(b5); wrap.appendChild(b0);
        v.appendChild(card);
        v.appendChild(wrap);
      });

      var bReset = el('<button class="ftbtn ghost">ابدأ من الصفر</button>');
      bReset.onclick = function () {
        var s2 = state();
        for (var i = 0; i < s2.rows.length; i++) { s2.rows[i].left = 0; s2.rows[i].done = 0; }
        save(s2); rerun(main);
      };
      v.appendChild(bReset);
      v.appendChild(el('<div class="fthint">العدّاد ده للتنظيم بس، مش فتوى. لو مش متأكد من عدد اللي عليك، اسأل شيخك.</div>'));
    });
  }
  function bump(i, n) { var s = state(); s.rows[i].left += n; save(s); rerun(main); }
  function pay(i) { var s = state(); if (s.rows[i].left > 0) { s.rows[i].left -= 1; s.rows[i].done += 1; save(s); } rerun(main); }

  var registered = 0;
  function reg() {
    if (registered) return true;
    var arr = W.__FT_FEATURES;
    if (!arr) return false;
    arr.push({ key: 'qada', title: 'قضاء الصلوات', sub: 'كم فاضل وكم قضيت لكل فرض', run: main });
    registered = 1;
    return true;
  }
  if (!reg()) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', reg);
    var tries = 0, t = setInterval(function () { if (reg() || ++tries > 200) clearInterval(t); }, 50);
  }
})();
