/* وردي اليومي: ٥ بنود أختارهم أنا، بيتصفّروا كل يوم لوحدهم، وسلسلة أيام — أوفلاين.
   التخزين: feat.wird */
(function () {
  'use strict';
  var W = window;
  if (W.__NOOR_WIRDD__) return;
  W.__NOOR_WIRDD__ = 1;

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

  var KEY = 'feat.wird';
  var DEF = ['ورد القرآن', '١٠ كروت مراجعة', 'حديث واحد', 'أذكار الصباح والمساء', 'دعاء لنفسي'];

  function state() {
    var s = jget(KEY, null);
    if (!s || typeof s !== 'object' || !s.items || !s.items.length) {
      s = { items: [], hist: {}, date: dayKey() };
      for (var i = 0; i < DEF.length; i++) s.items.push({ n: DEF[i], done: 0 });
    }
    if (!s.hist || typeof s.hist !== 'object') s.hist = {};
    if (s.date !== dayKey()) {
      for (var j = 0; j < s.items.length; j++) s.items[j].done = 0;
      s.date = dayKey();
    }
    return s;
  }
  function save(s) { jset(KEY, s); }
  function doneCount(s) { var n = 0; for (var i = 0; i < s.items.length; i++) if (s.items[i].done) n++; return n; }
  function streak(s) {
    var k = dayKey(), n = 0;
    if ((s.hist[k] || 0) < s.items.length) k = shift(k, -1);
    while ((s.hist[k] || 0) >= s.items.length && s.items.length) { n++; k = shift(k, -1); }
    return n;
  }

  function main() {
    screen('وردي اليومي', function (v) {
      v.innerHTML = '';
      var s = state(), n = doneCount(s), tot = s.items.length;
      var pct = tot ? Math.round(n / tot * 100) : 0;
      v.appendChild(el('<div class="ftpill">' + ar(n) + ' من ' + ar(tot) + ' النهاردة · سلسلة ' + ar(streak(s)) + ' يوم</div>'));
      v.appendChild(el('<div style="height:12px;background:#0f1a15;border-radius:8px;overflow:hidden;margin:8px 0"><div style="height:100%;width:' + pct + '%;background:#25d08c"></div></div>'));

      if (!n) v.appendChild(el('<div class="fthint">ابدأ بأي بند. اللي بتعلّم عليه بيتحفظ لوحده، وبكرة تبدأ من جديد.</div>'));

      s.items.forEach(function (it, i) {
        var row = el('<div class="ftrow"><span class="t">' + esc(it.n) + '</span><span class="c">' + (it.done ? 'اتعمل ✔' : 'لسه') + '</span></div>');
        row.setAttribute('data-i', String(i));
        row.onclick = function () {
          var s2 = state(), idx = parseInt(this.getAttribute('data-i'), 10);
          s2.items[idx].done = s2.items[idx].done ? 0 : 1;
          s2.hist[dayKey()] = doneCount(s2);
          save(s2);
          rerun(main);
        };
        v.appendChild(row);
      });

      var add = el('<button class="ftbtn ghost">زوّد بند</button>');
      add.onclick = function () { addScreen(); };
      v.appendChild(add);

      v.appendChild(el('<div class="ftsec">آخر ١٤ يوم</div>'));
      var line = '';
      for (var d = 13; d >= 0; d--) {
        var k = shift(dayKey(), -d), c = s.hist[k] || 0;
        line += (c >= s.items.length && s.items.length ? '●' : c ? '◐' : '○') + ' ';
      }
      v.appendChild(el('<div class="ftrow"><span class="t" style="letter-spacing:4px">' + line + '</span><span class="c">' + ar(14) + ' يوم</span></div>'));
      v.appendChild(el('<div class="fthint">● يوم كامل · ◐ جزء · ○ مفيش. الترتيب من أقدم يوم لليوم.</div>'));

      var ed = el('<button class="ftbtn ghost">شيل بند</button>');
      ed.onclick = function () { removeScreen(); };
      v.appendChild(ed);
    });
  }

  function addScreen() {
    screen('بند جديد', function (v) {
      v.innerHTML = '';
      var inp = el('<input class="ftin" style="width:100%;padding:10px;border-radius:10px;border:1px solid #ccc;margin:6px 0" placeholder="اكتب البند">');
      v.appendChild(inp);
      var b = el('<button class="ftbtn">زوّده للورد</button>');
      b.onclick = function () {
        var s = state(), t = String(inp.value || '').trim();
        if (!t) return;
        s.items.push({ n: t, done: 0 });
        save(s);
        rerun(main);
      };
      v.appendChild(b);
      var back = el('<button class="ftbtn ghost">رجوع</button>');
      back.onclick = function () { rerun(main); };
      v.appendChild(back);
    });
  }

  function removeScreen() {
    screen('شيل بند', function (v) {
      v.innerHTML = '';
      var s = state();
      if (s.items.length <= 1) { v.appendChild(el('<div class="fthint">لازم يفضل بند واحد على الأقل.</div>')); return; }
      s.items.forEach(function (it, i) {
        var row = el('<div class="ftrow"><span class="t">' + esc(it.n) + '</span><span class="c">شيل ✕</span></div>');
        row.setAttribute('data-i', String(i));
        row.onclick = function () {
          var s2 = state(), idx = parseInt(this.getAttribute('data-i'), 10);
          s2.items.splice(idx, 1);
          save(s2);
          rerun(main);
        };
        v.appendChild(row);
      });
    });
  }

  var registered = 0;
  function reg() {
    if (registered) return true;
    var arr = W.__FT_FEATURES;
    if (!arr) return false;
    arr.push({ key: 'wird', title: 'وردي اليومي', sub: 'بنودك بتتصفّر كل يوم لوحدها', run: main });
    registered = 1;
    return true;
  }
  if (!reg()) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', reg);
    var tries = 0, t = setInterval(function () { if (reg() || ++tries > 200) clearInterval(t); }, 50);
  }
})();
