/* عداد الصفحات: كم صفحة قرأت النهاردة والشهر ده — أوفلاين.
   التخزين: feat.pagescount */
(function () {
  'use strict';
  var W = window;
  if (W.__NOOR_PAGESCOUNT__) return;
  W.__NOOR_PAGESCOUNT__ = 1;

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

  var KEY = 'feat.pagescount';
  function state() {
    var s = jget(KEY, null);
    if (!s || typeof s !== 'object') s = {};
    if (!s.days || typeof s.days !== 'object') s.days = {};
    if (typeof s.goal !== 'number' || s.goal < 1) s.goal = 20;
    return s;
  }
  function save(s) { jset(KEY, s); }
  function todayCount(s) { return s.days[dayKey()] || 0; }
  function monthTotal(s) {
    var k = dayKey().slice(0, 7), n = 0, d;
    for (d in s.days) if (s.days.hasOwnProperty(d) && d.slice(0, 7) === k) n += s.days[d];
    return n;
  }
  function bump(n) { var s = state(); var k = dayKey(); s.days[k] = Math.max(0, (s.days[k] || 0) + n); save(s); return s; }

  function main() {
    screen('عداد الصفحات', function (v) {
      v.innerHTML = '';
      var s = state(), t = todayCount(s), goal = s.goal, pct = Math.min(100, Math.round(t / goal * 100));
      v.appendChild(el('<div class="ftpill">النهاردة ' + ar(t) + ' صفحة · الشهر ' + ar(monthTotal(s)) + ' صفحة</div>'));
      v.appendChild(el('<div style="height:12px;background:#0f1a15;border-radius:8px;overflow:hidden;margin:8px 0"><div style="height:100%;width:' + pct + '%;background:#25d08c"></div></div>'));
      v.appendChild(el('<div class="fthint">هدفك اليومي ' + ar(goal) + ' صفحة. دوس على الأرقام كل ما تقرا، والعداد بيتحفظ لوحده.</div>'));

      var row = el('<div class="ftrow" style="gap:6px"></div>');
      [[1, '+١'], [5, '+٥'], [10, '+١٠'], [-1, '−١']].forEach(function (B) {
        var b = el('<button class="ftbtn">' + B[1] + '</button>');
        b.onclick = function () { bump(B[0]); rerun(main); };
        row.appendChild(b);
      });
      v.appendChild(row);

      v.appendChild(el('<div class="ftsec">آخر ٧ أيام</div>'));
      var max = 1, i, line = '';
      for (i = 6; i >= 0; i--) { var c = s.days[shift(dayKey(), -i)] || 0; if (c > max) max = c; }
      for (i = 6; i >= 0; i--) {
        var cc = s.days[shift(dayKey(), -i)] || 0;
        line += (cc === 0 ? '○' : cc >= max ? '█' : cc * 2 >= max ? '▅' : '▃') + ' ';
      }
      v.appendChild(el('<div class="ftrow"><span class="t" style="letter-spacing:3px">' + line + '</span><span class="c">أعلى ' + ar(max) + '</span></div>'));

      var gi = el('<input class="ftin" type="number" inputmode="numeric" style="width:100%;padding:10px;border-radius:10px;border:1px solid #ccc;margin:6px 0" value="' + goal + '">');
      gi.oninput = function () {
        var s2 = state(), n = parseInt(String(this.value).replace(/[^\d]/g, ''), 10);
        if (n > 0) { s2.goal = n; save(s2); }
      };
      v.appendChild(el('<div class="ftsec">هدفك اليومي (صفحة)</div>'));
      v.appendChild(gi);

      var b0 = el('<button class="ftbtn ghost">تحديث الحساب</button>');
      b0.onclick = function () { rerun(main); };
      v.appendChild(b0);
    });
  }

  var registered = 0;
  function reg() {
    if (registered) return true;
    var arr = W.__FT_FEATURES;
    if (!arr) return false;
    arr.push({ key: 'pagescount', title: 'عداد الصفحات', sub: 'صفحاتك النهاردة والشهر بضغطة', run: main });
    registered = 1;
    return true;
  }
  if (!reg()) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', reg);
    var tries = 0, t = setInterval(function () { if (reg() || ++tries > 200) clearInterval(t); }, 50);
  }
})();
