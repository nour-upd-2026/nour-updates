/* لوحة أرقامي: عدّاد يومي + سلسلة أيام + آخر ١٤ يوم + اللي عندي في التطبيق — أوفلاين.
   التخزين: feat.mycounters · ومميزات تانية تقدر تنادي window.NIMLOG(كروت، دقايق). */
(function () {
  'use strict';
  var W = window;
  if (W.__NOOR_MYCOUNTERS__) return;
  W.__NOOR_MYCOUNTERS__ = 1;

  function el(h) { var d = document.createElement('div'); d.innerHTML = String(h).trim(); return d.firstChild; }
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ar(n) { try { return Number(n).toLocaleString('ar-EG'); } catch (e) { return String(n); } }
  function jget(k, d) { try { var v = W.localStorage.getItem(k); return (v === null || v === undefined) ? d : JSON.parse(v); } catch (e) { return d; } }
  function jset(k, v) { try { W.localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function p2(n) { n = Math.floor(n); return (n < 10 ? '0' : '') + n; }
  function dayKey(d) { d = d || new Date(); return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); }
  function shift(k, n) { var p = k.split('-'); var d = new Date(+p[0], +p[1] - 1, +p[2]); return dayKey(new Date(d.getTime() + n * 86400000)); }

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

  var KEY = 'feat.mycounters';
  function state() {
    var s = jget(KEY, null);
    if (!s || typeof s !== 'object') s = {};
    if (!s.days || typeof s.days !== 'object') s.days = {};
    return s;
  }
  function save(s) { jset(KEY, s); }
  function today(s) { var k = dayKey(); if (!s.days[k]) s.days[k] = { cards: 0, min: 0 }; return s.days[k]; }
  function bump(field, n) { var s = state(), t = today(s); t[field] = Math.max(0, (t[field] || 0) + n); save(s); return s; }
  function streak(s) {
    var k = dayKey(), n = 0;
    function active(d) { var x = s.days[d]; return x && ((x.cards || 0) > 0 || (x.min || 0) > 0); }
    if (!active(k)) k = shift(k, -1);
    while (active(k)) { n++; k = shift(k, -1); }
    return n;
  }
  function weekSum(s, from) {
    var cards = 0, min = 0, i, d;
    for (i = 0; i < 7; i++) { d = s.days[shift(from, -i)]; if (d) { cards += d.cards || 0; min += d.min || 0; } }
    return { cards: cards, min: min };
  }
  W.NIMLOG = function (cards, min) {
    var s = state(), t = today(s);
    t.cards = (t.cards || 0) + (Number(cards) || 0);
    t.min = (t.min || 0) + (Number(min) || 0);
    save(s);
  };

  function main() {
    screen('لوحة أرقامي', function (v) {
      v.innerHTML = '';
      var s = state(), t = today(s), k = dayKey();
      var thisWeek = weekSum(s, k), lastWeek = weekSum(s, shift(k, -7));

      v.appendChild(el('<div class="ftpill">النهاردة ' + ar(t.cards || 0) + ' كارت · ' + ar(t.min || 0) + ' دقيقة · سلسلة ' + ar(streak(s)) + ' يوم</div>'));
      v.appendChild(el('<div class="fthint">عدّاد بإيدك: كل ما تقرا دوس +١٠ كروت، وكل ما تقعد تقرا دوس +٥ دقايق. بيتحفظ كل يوم لوحده.</div>'));

      var row1 = el('<div class="ftrow" style="gap:6px"></div>');
      [['+١٠ كروت', 'cards', 10], ['+٥ كروت', 'cards', 5], ['+٥ دقايق', 'min', 5], ['+١٥ دقيقة', 'min', 15]].forEach(function (B) {
        var b = el('<button class="ftbtn">' + B[0] + '</button>');
        b.onclick = function () { bump(B[1], B[2]); rerun(main); };
        row1.appendChild(b);
      });
      v.appendChild(row1);

      var row2 = el('<div class="ftrow" style="gap:6px"></div>');
      var m1 = el('<button class="ftbtn ghost">-١ كارت</button>');
      m1.onclick = function () { bump('cards', -1); rerun(main); };
      var m2 = el('<button class="ftbtn ghost">-٥ دقايق</button>');
      m2.onclick = function () { bump('min', -5); rerun(main); };
      row2.appendChild(m1); row2.appendChild(m2);
      v.appendChild(row2);

      v.appendChild(el('<div class="ftsec">آخر ١٤ يوم (كروت)</div>'));
      var max = 1, line = '', i, d, c;
      for (i = 0; i < 14; i++) { d = s.days[shift(k, -13 + i)]; c = d ? (d.cards || 0) : 0; if (c > max) max = c; }
      for (i = 0; i < 14; i++) {
        d = s.days[shift(k, -13 + i)]; c = d ? (d.cards || 0) : 0;
        line += ['○', '▁', '▃', '▅', '█'][c === 0 ? 0 : Math.ceil(c / max * 4)] + ' ';
      }
      v.appendChild(el('<div class="ftrow"><span class="t" style="letter-spacing:3px">' + line + '</span><span class="c">' + ar(max) + ' أعلى يوم</span></div>'));
      v.appendChild(el('<div class="fthint">من أقدم يوم لليوم. ○ مفيش نشاط · █ أعلى يوم.</div>'));

      v.appendChild(el('<div class="ftsec">الأسبوع</div>'));
      v.appendChild(el('<div class="ftrow"><span class="t">الأسبوع ده</span><span class="c">' + ar(thisWeek.cards) + ' كارت · ' + ar(thisWeek.min) + ' دقيقة</span></div>'));
      v.appendChild(el('<div class="ftrow"><span class="t">الأسبوع اللي فات</span><span class="c">' + ar(lastWeek.cards) + ' كارت · ' + ar(lastWeek.min) + ' دقيقة</span></div>'));
      var diff = thisWeek.cards - lastWeek.cards;
      v.appendChild(el('<div class="ftrow"><span class="t">الفرق</span><span class="c">' + (diff === 0 ? 'زي ما هو' : (diff > 0 ? '+' : '−') + ar(Math.abs(diff)) + ' كارت') + '</span></div>'));

      var w = jget('feat.wird', null), rv = jget('feat.review', null), mk = jget('feat.marks', null);
      var wd = 0, wi = 0, revN = 0, dueN = 0, tagsN = 0, notesN = 0, now = Date.now(), id;
      if (w && w.items) { wi = w.items.length; for (i = 0; i < w.items.length; i++) if (w.items[i].done) wd++; }
      if (rv && rv.items) {
        for (id in rv.items) if (rv.items.hasOwnProperty(id)) { revN++; if ((rv.items[id].due || 0) <= now) dueN++; }
      }
      if (mk) {
        for (id in (mk.tags || {})) if (mk.tags.hasOwnProperty(id)) tagsN += mk.tags[id].length;
        for (id in (mk.notes || {})) if (mk.notes.hasOwnProperty(id)) notesN++;
      }
      v.appendChild(el('<div class="ftsec">اللي عندي</div>'));
      v.appendChild(el('<div class="ftrow"><span class="t">وردي النهاردة</span><span class="c">' + ar(wd) + ' من ' + ar(wi) + '</span></div>'));
      v.appendChild(el('<div class="ftrow"><span class="t">مراجعة مستحقة</span><span class="c">' + ar(dueN) + ' من ' + ar(revN) + '</span></div>'));
      v.appendChild(el('<div class="ftrow"><span class="t">وسوم وملاحظات</span><span class="c">' + ar(tagsN) + ' وسم · ' + ar(notesN) + ' ملاحظة</span></div>'));
      v.appendChild(el('<div class="ftrow"><span class="t">محتوى التطبيق</span><span class="c">' + ar((W.COUNTS || {}).cards || 0) + ' كارت</span></div>'));

      var bReset = el('<button class="ftbtn ghost">امسح عدّادي</button>');
      bReset.onclick = function () { var s2 = state(); s2.days = {}; save(s2); rerun(main); };
      v.appendChild(bReset);
    });
  }

  var registered = 0;
  function reg() {
    if (registered) return true;
    var arr = W.__FT_FEATURES;
    if (!arr) return false;
    arr.push({ key: 'mycounters', title: 'عدّادي اليومي', sub: 'عدّاد يومي وسلسلة وأرقام الأسبوع', run: main });
    registered = 1;
    return true;
  }
  if (!reg()) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', reg);
    var tries = 0, t = setInterval(function () { if (reg() || ++tries > 200) clearInterval(t); }, 50);
  }
})();
