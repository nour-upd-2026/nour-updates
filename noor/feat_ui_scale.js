/* مقياس الواجهة — أوفلاين بالكامل.
   ملف مستقل: بيسجّل مميزاته في __FT_FEATURES بعد ما feat.js يجهز، وما بيعدّلش feat.js ولا app.js.
   التخزين: feat.ui_scale */
(function () {
  'use strict';
  var W = window;
  if (W.__NOOR_UISCALE__) return;
  W.__NOOR_UISCALE__ = 1;

  function el(h) { var d = document.createElement('div'); d.innerHTML = String(h).trim(); return d.firstChild; }
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ar(n) { try { return Number(n).toLocaleString('ar-EG'); } catch (e) { return String(n); } }
  function jget(k, d) { try { var v = W.localStorage.getItem(k); return (v === null || v === undefined) ? d : JSON.parse(v); } catch (e) { return d; } }
  function jset(k, v) { try { W.localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  var KEY = 'feat.ui_scale';
  var STEPS = [0.9, 1, 1.1, 1.2, 1.35];

  function state() {
    var s = jget(KEY, null);
    if (!s || typeof s !== 'object') s = {};
    var z = Number(s.zoom);
    if (!(z >= 0.8 && z <= 1.4)) z = 1;
    return { zoom: z };
  }
  function save(s) { jset(KEY, s); }

  function apply() {
    var s = state();
    try { document.documentElement.style.zoom = String(s.zoom); } catch (e) {}
  }
  apply();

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

  function main() {
    screen('حجم الواجهة', function (v) {
      v.innerHTML = '';
      var s = state();
      v.appendChild(el('<div class="ftpill">الحجم الحالي: ' + ar(Math.round(s.zoom * 100)) + '٪</div>'));
      v.appendChild(el('<div class="fthint">بيكبّر كل حاجة في التطبيق مرة واحدة: الكلام، الأزرار، المسافات. بيتحفظ ويفضل بعد ما تقفل التطبيق.</div>'));
      var bar = el('<div style="display:flex;gap:6px;flex-wrap:wrap;margin:10px 0"></div>');
      STEPS.forEach(function (z) {
        var b = el('<button class="ftbtn' + (Math.abs(s.zoom - z) < 0.001 ? '' : ' ghost') + '" style="flex:1;min-width:70px">' + ar(Math.round(z * 100)) + '٪</button>');
        b.onclick = function () { save({ zoom: z }); apply(); rerun(main); };
        bar.appendChild(b);
      });
      v.appendChild(bar);
      v.appendChild(el('<div class="ftcard"><div class="ftq">مثال على الحجم ده</div><div class="fta">هذا النص بيتكبّر مع كل حاجة تانية في التطبيق، فبتقدر تقرا وتدوس براحتك على شاشة صغيرة.</div></div>'));
      var r = el('<button class="ftbtn ghost">رجّع الحجم العادي</button>');
      r.onclick = function () { save({ zoom: 1 }); apply(); rerun(main); };
      v.appendChild(r);
    });
  }

  var registered = 0;
  function reg() {
    if (registered) return true;
    var arr = W.__FT_FEATURES;
    if (!arr) return false;
    arr.push({ key: 'ui_scale', title: 'حجم الواجهة', sub: 'كبّر الكلام والأزرار مرة واحدة', run: main });
    registered = 1;
    return true;
  }
  if (!reg()) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', reg);
    var tries = 0, t = setInterval(function () { if (reg() || ++tries > 200) clearInterval(t); }, 50);
  }
})();
