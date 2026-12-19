/* دليل سريع — تلات شاشات بتشرح التطبيق. أوفلاين بالكامل.
   ملف مستقل: بيسجّل مميزاته في __FT_FEATURES بعد ما feat.js يجهز، وما بيعدّلش feat.js ولا app.js.
   التخزين: feat.ui_guide (آخر صفحة اتقرت) */
(function () {
  'use strict';
  var W = window;
  if (W.__NOOR_UIGUIDE__) return;
  W.__NOOR_UIGUIDE__ = 1;

  function el(h) { var d = document.createElement('div'); d.innerHTML = String(h).trim(); return d.firstChild; }
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ar(n) { try { return Number(n).toLocaleString('ar-EG'); } catch (e) { return String(n); } }
  function jget(k, d) { try { var v = W.localStorage.getItem(k); return (v === null || v === undefined) ? d : JSON.parse(v); } catch (e) { return d; } }
  function jset(k, v) { try { W.localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  var KEY = 'feat.ui_guide';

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

  var PAGES = [
    { t: 'ابدأ من الأقسام', lines: [
      'الشاشة الأولى فيها الأقسام: القرآن، الحديث، قصص الأنبياء، الغيبيات، وأسئلة كل باب.',
      'دوس على أي قسم تشوف اللي جواه، وكل قسم بيفتح على آخر مكان وقفت عنده.',
      'كل قسم فيه عدد الكروت اللي جواه، فبتعرف انت داخل على إيه.'] },
    { t: 'اقرا أو اختبر', lines: [
      'جوه أي قسم فيه زرارين: تقرا القسم كلام متواصل، أو تختبر نفسك سؤال ورا سؤال.',
      'لو غلطت، الجواب الصح بيظهر ومعاه الدليل والمصدر.',
      'وانت بتقرا، تقدر تكبّر النص وتظبط تباعده من «قراية مريحة».'] },
    { t: 'دوّر وظبّط الشكل', lines: [
      'من «بحث شامل» بتكتب أي كلمة وتلاقيها في كل كروت التطبيق مرة واحدة، وتقدر تحفظ اللي يعجبك.',
      'من «إعدادات الشكل» بتظبط الوضع الليلي وحجم الواجهة وحجم النص، وكل اختيار بيتحفظ.',
      'التطبيق كله بيشتغل من غير نت، ومحتواه بيكبر من زرار التحديث.'] }
  ];

  function page(i) {
    var p = PAGES[i];
    screen('دليل سريع', function (v) {
      v.innerHTML = '';
      v.appendChild(el('<div class="ftpill">' + ar(i + 1) + ' من ' + ar(PAGES.length) + '</div>'));
      v.appendChild(el('<div class="ftq" style="margin:8px 0 12px">' + esc(p.t) + '</div>'));
      p.lines.forEach(function (ln) {
        v.appendChild(el('<div class="ftcard"><div class="fta">' + esc(ln) + '</div></div>'));
      });
      if (i + 1 < PAGES.length) {
        var nx = el('<button class="ftbtn">اللي بعده</button>');
        nx.onclick = function () { jset(KEY, { page: i + 1 }); rerun(function () { page(i + 1); }); };
        v.appendChild(nx);
      } else {
        var dn = el('<button class="ftbtn">خلصت، ارجع للتطبيق</button>');
        dn.onclick = function () { jset(KEY, { page: 0, done: 1 }); closeAll(); };
        v.appendChild(dn);
      }
      if (i > 0) {
        var bk = el('<button class="ftbtn ghost">اللي قبله</button>');
        bk.onclick = function () { rerun(function () { page(i - 1); }); };
        v.appendChild(bk);
      }
    });
  }

  function main() {
    var s = jget(KEY, {}) || {};
    var i = (typeof s.page === 'number' && s.page >= 0 && s.page < PAGES.length) ? s.page : 0;
    page(i);
  }

  var registered = 0;
  function reg() {
    if (registered) return true;
    var arr = W.__FT_FEATURES;
    if (!arr) return false;
    arr.push({ key: 'ui_guide', title: 'دليل سريع', sub: 'تلات شاشات بتشرح التطبيق', run: main });
    registered = 1;
    return true;
  }
  if (!reg()) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', reg);
    var tries = 0, t = setInterval(function () { if (reg() || ++tries > 200) clearInterval(t); }, 50);
  }
})();
