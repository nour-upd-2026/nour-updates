/* منبهاتي: مواعيد تذكير بالأذكار والورد والأدعية، مع أقرب منبه — أوفلاين.
   التخزين: feat.reminders */
(function () {
  'use strict';
  var W = window;
  if (W.__NOOR_REMINDERS__) return;
  W.__NOOR_REMINDERS__ = 1;

  function el(h) { var d = document.createElement('div'); d.innerHTML = String(h).trim(); return d.firstChild; }
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ar(n) { try { return Number(n).toLocaleString('ar-EG'); } catch (e) { return String(n); } }
  function jget(k, d) { try { var v = W.localStorage.getItem(k); return (v === null || v === undefined) ? d : JSON.parse(v); } catch (e) { return d; } }
  function jset(k, v) { try { W.localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  var KEY = 'feat.reminders';
  var DEFAULTS = [
    { name: 'أذكار الصباح', h: 6, m: 30 },
    { name: 'ورد القرآن', h: 8, m: 0 },
    { name: 'أذكار المساء', h: 17, m: 30 },
    { name: 'ورد قبل النوم', h: 22, m: 0 }
  ];
  function state() {
    var s = jget(KEY, null);
    if (!s || typeof s !== 'object') s = {};
    if (!s.list || !s.list.length) s.list = DEFAULTS.slice();
    return s;
  }
  function save(s) { jset(KEY, s); }
  function pad(n) { return (n < 10 ? '٠' : '') + ar(n); }
  function fmt(h, m) { return pad(h) + ':' + pad(m); }
  function minutes(h, m) { return h * 60 + m; }
  function nextUp(list) {
    var now = new Date(), cur = now.getHours() * 60 + now.getMinutes(), best = null, i;
    for (i = 0; i < list.length; i++) {
      var t = minutes(list[i].h, list[i].m);
      var diff = t - cur;
      if (diff < 0) diff += 24 * 60;
      if (!best || diff < best.diff) best = { item: list[i], diff: diff };
    }
    return best;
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
  function closeAll() { while (stack.length) { var ov = stack.pop(); if (ov && ov.parentNode) ov.parentNode.removeChild(ov); } }
  function rerun(fn) { closeAll(); fn(); }

  function main() {
    screen('منبهاتي', function (v) {
      v.innerHTML = '';
      var s = state(), nx = nextUp(s.list);
      if (nx) {
        v.appendChild(el('<div class="ftpill">أقرب منبه: ' + esc(nx.item.name) + ' — ' + fmt(nx.item.h, nx.item.m) + ' (بعد ' + ar(nx.diff) + ' دقيقة)</div>'));
      }
      v.appendChild(el('<div class="fthint">المواعيد محفوظة على الجهاز. اضغط على أي منبه تغيّره.</div>'));
      var box = el('<div class="ftlist"></div>');
      for (var i = 0; i < s.list.length; i++) {
        (function (idx) {
          var it = s.list[idx];
          var row = el('<div class="ftrow"><div class="ftrowt">' + esc(it.name) + '</div><div class="ftrows">' + fmt(it.h, it.m) + '</div></div>');
          row.onclick = function () { edit(idx); };
          box.appendChild(row);
        })(i);
      }
      v.appendChild(box);
      var rb = el('<button class="ftbtn ghost">رجّع المواعيد الافتراضية</button>');
      rb.onclick = function () { save({ list: DEFAULTS.slice() }); rerun(main); };
      v.appendChild(rb);
    });
  }

  function edit(idx) {
    screen('منبهاتي', function (v) {
      v.innerHTML = '';
      var s = state(), it = s.list[idx];
      v.appendChild(el('<div class="ftpill">' + esc(it.name) + ' — ' + fmt(it.h, it.m) + '</div>'));
      function shift(dm) {
        var st = state(), x = st.list[idx];
        var t = minutes(x.h, x.m) + dm;
        if (t < 0) t += 24 * 60;
        if (t >= 24 * 60) t -= 24 * 60;
        x.h = Math.floor(t / 60); x.m = t % 60;
        save(st);
        rerun(function () { edit(idx); });
      }
      var b1 = el('<button class="ftbtn">قدّم ٥ دقايق</button>');
      b1.onclick = function () { shift(5); };
      v.appendChild(b1);
      var b2 = el('<button class="ftbtn">أخّر ٥ دقايق</button>');
      b2.onclick = function () { shift(-5); };
      v.appendChild(b2);
      var b3 = el('<button class="ftbtn">قدّم ساعة</button>');
      b3.onclick = function () { shift(60); };
      v.appendChild(b3);
      var b4 = el('<button class="ftbtn">أخّر ساعة</button>');
      b4.onclick = function () { shift(-60); };
      v.appendChild(b4);
    });
  }

  if (!W.__FT_FEATURES) W.__FT_FEATURES = [];
  W.__FT_FEATURES.push({
    key: 'reminders',
    title: 'منبهاتي',
    sub: 'مواعيد أذكار وورد',
    run: main
  });
})();
