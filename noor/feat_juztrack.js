/* ختمة الأجزاء: ٣٠ جزء بعلامة، والجزء الجاي بيتحدد لوحده — أوفلاين.
   التخزين: feat.juztrack */
(function () {
  'use strict';
  var W = window;
  if (W.__NOOR_JUZTRACK__) return;
  W.__NOOR_JUZTRACK__ = 1;

  function el(h) { var d = document.createElement('div'); d.innerHTML = String(h).trim(); return d.firstChild; }
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ar(n) { try { return Number(n).toLocaleString('ar-EG'); } catch (e) { return String(n); } }
  function jget(k, d) { try { var v = W.localStorage.getItem(k); return (v === null || v === undefined) ? d : JSON.parse(v); } catch (e) { return d; } }
  function jset(k, v) { try { W.localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function p2(n) { n = Math.floor(n); return (n < 10 ? '0' : '') + n; }
  function dayKey(d) { d = d || new Date(); return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); }

  function ard(s) { return String(s === undefined || s === null ? '' : s).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.charAt(+d); }); }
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

  var KEY = 'feat.juztrack';
  function state() {
    var s = jget(KEY, null);
    if (!s || typeof s !== 'object') s = {};
    if (!s.done || typeof s.done !== 'object') s.done = {};
    if (typeof s.khatmas !== 'number') s.khatmas = 0;
    if (typeof s.started !== 'string' || !s.started) s.started = dayKey();
    return s;
  }
  function save(s) { jset(KEY, s); }
  function count(s) { var n = 0, i; for (i = 1; i <= 30; i++) if (s.done[i]) n++; return n; }
  function nextJuz(s) { var i; for (i = 1; i <= 30; i++) if (!s.done[i]) return i; return 0; }

  function main() {
    screen('ختمة الأجزاء', function (v) {
      v.innerHTML = '';
      var s = state(), n = count(s), nx = nextJuz(s);
      var pct = Math.round(n / 30 * 100);
      v.appendChild(el('<div class="ftpill">' + ar(n) + ' من ٣٠ جزء · ' + ar(pct) + '٪ · ختمات كاملة ' + ar(s.khatmas) + '</div>'));
      v.appendChild(el('<div style="height:12px;background:#0f1a15;border-radius:8px;overflow:hidden;margin:8px 0"><div style="height:100%;width:' + pct + '%;background:#25d08c"></div></div>'));
      if (nx) v.appendChild(el('<div class="ftcard"><div class="ftq">الجزء الجاي: ' + ar(nx) + '</div><div class="fta">بدأت الختمة ' + ard(s.started) + '</div></div>'));
      else v.appendChild(el('<div class="ftcard"><div class="ftq">خلصت الختمة ✔</div><div class="fta">دوس «ختمة جديدة» عشان تبدأ واحدة تانية.</div></div>'));

      var grid = el('<div class="ftrow" style="flex-wrap:wrap;gap:6px"></div>');
      for (var i = 1; i <= 30; i++) {
        var b = el('<button class="ftbtn' + (s.done[i] ? '' : ' ghost') + '" style="min-width:52px">' + ar(i) + (s.done[i] ? ' ✔' : '') + '</button>');
        b.setAttribute('data-j', String(i));
        b.onclick = function () {
          var s2 = state(), j = parseInt(this.getAttribute('data-j'), 10);
          if (s2.done[j]) delete s2.done[j]; else s2.done[j] = 1;
          if (count(s2) === 30) { s2.khatmas = (s2.khatmas || 0) + 1; }
          save(s2);
          rerun(main);
        };
        grid.appendChild(b);
      }
      v.appendChild(grid);

      var b2 = el('<button class="ftbtn ghost">ختمة جديدة</button>');
      b2.onclick = function () {
        var s2 = state();
        s2.done = {};
        s2.started = dayKey();
        save(s2);
        rerun(main);
      };
      v.appendChild(b2);
      v.appendChild(el('<div class="fthint">العلامة بتتحفظ على الموبايل. «ختمة جديدة» بتفضّي الأجزاء وبتزيد عدد الختمات اللي خلصتها قبل كده.</div>'));
    });
  }

  var registered = 0;
  function reg() {
    if (registered) return true;
    var arr = W.__FT_FEATURES;
    if (!arr) return false;
    arr.push({ key: 'juztrack', title: 'ختمة الأجزاء', sub: '٣٠ جزء والجزء الجاي لوحده', run: main });
    registered = 1;
    return true;
  }
  if (!reg()) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', reg);
    var tries = 0, t = setInterval(function () { if (reg() || ++tries > 200) clearInterval(t); }, 50);
  }
})();
