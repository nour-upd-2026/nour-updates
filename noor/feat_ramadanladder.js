/* سلم رمضان: ٣٠ يوم تقدم، كل يوم ٤ بنود، بورد من محتوى التطبيق — أوفلاين بالكامل.
   ملف مستقل: بيسجّل مميزاته في __FT_FEATURES بعد ما feat.js يجهز، وما بيعدّلش feat.js ولا app.js ولا أي ملف موجود.
   التخزين: feat.ramadanladder */
(function () {
  'use strict';
  var W = window;
  if (W.__NOOR_RAMADAN__) return;
  W.__NOOR_RAMADAN__ = 1;

  function el(h) { var d = document.createElement('div'); d.innerHTML = String(h).trim(); return d.firstChild; }
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ar(n) { try { return Number(n).toLocaleString('ar-EG'); } catch (e) { return String(n); } }
  function jget(k, d) { try { var v = W.localStorage.getItem(k); return (v === null || v === undefined) ? d : JSON.parse(v); } catch (e) { return d; } }
  function jset(k, v) { try { W.localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function p2(n) { n = Math.floor(n); return (n < 10 ? '0' : '') + n; }
  function dayKey(d) { d = d || new Date(); return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); }

  var KEY = 'feat.ramadanladder';
  var ITEMS = [
    { k: 'fast', n: 'صيام اليوم' },
    { k: 'tar', n: 'تراويح' },
    { k: 'qur', n: 'ورد القرآن' },
    { k: 'sad', n: 'صدقة' }
  ];

  /* ---------- إطار الشاشة ---------- */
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

  /* ---------- الحالة ---------- */
  function state() {
    var s = jget(KEY, null);
    if (!s || typeof s !== 'object') s = {};
    if (typeof s.start !== 'string') s.start = '';
    if (!s.days || typeof s.days !== 'object') s.days = {};
    return s;
  }
  function save(s) { jset(KEY, s); }
  function dayOf(s, n) { var d = s.days[n] || {}; return { fast: d.fast ? 1 : 0, tar: d.tar ? 1 : 0, qur: d.qur ? 1 : 0, sad: d.sad ? 1 : 0 }; }
  function doneCount(d) { return (d.fast ? 1 : 0) + (d.tar ? 1 : 0) + (d.qur ? 1 : 0) + (d.sad ? 1 : 0); }
  function fullDays(s) { var n = 0; for (var i = 1; i <= 30; i++) if (doneCount(dayOf(s, i)) === 4) n++; return n; }
  function dayNumberToday(s) {
    if (!s.start) return 0;
    var a = new Date(s.start + 'T00:00:00'), b = new Date(dayKey() + 'T00:00:00');
    var n = Math.floor((b - a) / 86400000) + 1;
    return (n >= 1 && n <= 30) ? n : 0;
  }

  /* ---------- السلم ---------- */
  function main() {
    screen('سلم رمضان', function (v) {
      v.innerHTML = '';
      var s = state(), full = fullDays(s), tn = dayNumberToday(s);

      v.appendChild(el('<div class="ftpill">' + ar(full) + ' من ٣٠ يوم كامل</div>'));
      v.appendChild(el('<div style="height:12px;background:#0f1a15;border-radius:8px;overflow:hidden;margin:8px 0"><div style="height:100%;width:' + Math.round(full / 30 * 100) + '%;background:#25d08c"></div></div>'));

      if (tn) v.appendChild(el('<div class="ftcard"><div class="ftq">النهاردة يوم ' + ar(tn) + ' في رمضان</div><div class="fta">دوس على اليوم وسجّل اللي عملته.</div></div>'));
      else if (s.start) v.appendChild(el('<div class="fthint">رمضان بدأ ' + esc(s.start) + ' — الـ٣٠ يوم خلصوا أو لسه ما جاش.</div>'));
      else v.appendChild(el('<div class="fthint">حدد أول يوم رمضان عندك عشان السلم يوريك إنت في يوم كام.</div>'));

      for (var i = 1; i <= 30; i++) {
        var d = dayOf(s, i), n = doneCount(d);
        var dots = '';
        for (var j = 0; j < ITEMS.length; j++) dots += (d[ITEMS[j].k] ? '●' : '○') + ' ';
        var mark = (n === 4) ? ' ✔' : (n ? ' ' + ar(n) + ' من ٤' : '');
        var row = el('<div role="button" tabindex="0" class="ftrow"><span class="t">يوم ' + ar(i) + '</span><span class="c">' + dots + mark + '</span></div>');
        row.setAttribute('data-day', String(i));
        row.onclick = function () { var dd = parseInt(this.getAttribute('data-day'), 10); dayScreen(dd); };
        row.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } };
        v.appendChild(row);
      }

      v.appendChild(el('<div class="fthint">● يعني البند اتعمل. دوس على اليوم تفتح بنوده الأربعة والورد المقترح.</div>'));

      var bStart = el('<button class="ftbtn">حدد أول يوم رمضان</button>');
      bStart.onclick = function () { startScreen(); };
      v.appendChild(bStart);

      var bReset = el('<button class="ftbtn ghost">ابدأ سلم جديد</button>');
      bReset.onclick = function () {
        var s2 = state();
        s2.days = {};
        save(s2);
        rerun(main);
      };
      v.appendChild(bReset);
    });
  }

  /* ---------- اليوم ---------- */
  function dayScreen(n) {
    screen('يوم ' + n, function (v) {
      v.innerHTML = '';
      var s = state(), d = dayOf(s, n);
      v.appendChild(el('<div class="ftpill">' + ar(doneCount(d)) + ' من ٤ بنود</div>'));

      ITEMS.forEach(function (it) {
        var row = el('<div role="button" tabindex="0" class="ftrow"><span class="t">' + esc(it.n) + '</span><span class="c">' + (d[it.k] ? 'اتعمل ✔' : 'لسه') + '</span></div>');
        row.onclick = function () {
          var s2 = state();
          var cur = dayOf(s2, n);
          var obj = { fast: cur.fast, tar: cur.tar, qur: cur.qur, sad: cur.sad };
          obj[it.k] = obj[it.k] ? 0 : 1;
          s2.days[n] = obj;
          save(s2);
          rerun(function () { dayScreen(n); });
        };
        row.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } };
        v.appendChild(row);
      });

      var w = (W.WIRD30 || [])[n - 1];
      if (w) {
        v.appendChild(el('<div class="ftcard"><div class="ftpill">ورد اليوم</div><div class="ftq">' + esc(w.read) + '</div><div class="fta">' + esc(w.dhikr) + '</div><div class="ftsec">' + esc(w.task) + '</div></div>'));
      } else {
        v.appendChild(el('<div class="fthint">مفيش ورد مقترح لليوم ده في محتوى التطبيق.</div>'));
      }

      var back = el('<button class="ftbtn">رجوع للسلم</button>');
      back.onclick = function () { rerun(main); };
      v.appendChild(back);
    });
  }

  /* ---------- أول يوم ---------- */
  function startScreen() {
    screen('أول يوم رمضان', function (v) {
      v.innerHTML = '';
      var s = state();
      v.appendChild(el('<div class="fthint">التاريخ ده بيفتح السلم على اليوم الصح. بيتحفظ على الموبايل.</div>'));
      var inp = el('<input type="date" class="ftin" style="width:100%;padding:10px;border-radius:10px;border:1px solid #ccc;margin:6px 0">');
      if (s.start) inp.value = s.start;
      v.appendChild(inp);
      var b = el('<button class="ftbtn">احفظ</button>');
      b.onclick = function () {
        var s2 = state();
        s2.start = inp.value || dayKey();
        save(s2);
        rerun(main);
      };
      v.appendChild(b);
      var t = el('<button class="ftbtn ghost">ابدأ من النهاردة</button>');
      t.onclick = function () { var s2 = state(); s2.start = dayKey(); save(s2); rerun(main); };
      v.appendChild(t);
      if (s.start) {
        var c = el('<button class="ftbtn ghost">امسح التاريخ</button>');
        c.onclick = function () { var s2 = state(); s2.start = ''; save(s2); rerun(main); };
        v.appendChild(c);
      }
    });
  }

  /* ---------- التسجيل ---------- */
  var registered = 0;
  function reg() {
    if (registered) return true;
    var arr = W.__FT_FEATURES;
    if (!arr) return false;
    arr.push({ key: 'ramadanladder', title: 'سلم رمضان', sub: '٣٠ يوم تقدم وورد كل يوم', run: main });
    registered = 1;
    return true;
  }
  if (!reg()) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', reg);
    var tries = 0, t = setInterval(function () { if (reg() || ++tries > 200) clearInterval(t); }, 50);
  }
})();
