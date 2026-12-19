/* لوحة الكرب: آية وذكر ودعاء في شاشة واحدة وقت الضيق — أوفلاين.
   التخزين: feat.karbpanel */
(function () {
  'use strict';
  var W = window;
  if (W.__NOOR_KARBPANEL__) return;
  W.__NOOR_KARBPANEL__ = 1;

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

  var KEY = 'feat.karbpanel';
  var BASE = [
    { t: 'لَا إِلَهَ إِلَّا اللَّهُ الْعَظِيمُ الْحَلِيمُ، لَا إِلَهَ إِلَّا اللَّهُ رَبُّ الْعَرْشِ الْعَظِيمِ', s: 'دعاء الكرب' },
    { t: 'حَسْبُنَا اللَّهُ وَنِعْمَ الْوَكِيلُ', s: 'آل عمران ١٧٣' },
    { t: 'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ', s: 'ذكر' },
    { t: 'أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ', s: 'الرعد ٢٨' },
    { t: 'فَإِنَّ مَعَ الْعُسْرِ يُسْرًا', s: 'الشرح ٥' },
    { t: 'وَإِذَا سَأَلَكَ عِبَادِي عَنِّي فَإِنِّي قَرِيبٌ', s: 'البقرة ١٨٦' },
    { t: 'وَعَسَىٰ أَن تَكْرَهُوا شَيْئًا وَهُوَ خَيْرٌ لَّكُمْ', s: 'البقرة ٢١٦' }
  ];
  function state() {
    var s = jget(KEY, null);
    if (!s || typeof s !== 'object') s = {};
    if (!s.mine || !s.mine.length) s.mine = [];
    if (typeof s.i !== 'number') s.i = 0;
    return s;
  }
  function save(s) { jset(KEY, s); }
  function all(s) { return BASE.concat(s.mine.map(function (x) { return { t: x, s: 'كلامي' }; })); }

  function main() {
    screen('لوحة الكرب', function (v) {
      v.innerHTML = '';
      var s = state(), list = all(s), item = list[s.i % list.length] || list[0];
      v.appendChild(el('<div class="ftcard" style="min-height:180px"><div class="ftq" style="font-size:24px;line-height:2">' + esc(item.t) + '</div><div class="ftsec">' + esc(item.s) + '</div></div>'));
      v.appendChild(el('<div class="ftpill">' + ar((s.i % list.length) + 1) + ' من ' + ar(list.length) + '</div>'));
      var next = el('<button class="ftbtn">ذكر تاني</button>');
      next.onclick = function () { var s2 = state(); s2.i = (s2.i + 1) % all(s2).length; save(s2); rerun(main); };
      v.appendChild(next);
      var add = el('<button class="ftbtn ghost">ضيف ذكر من عندي</button>');
      add.onclick = function () { addScreen(); };
      v.appendChild(add);
      v.appendChild(el('<div class="fthint">النصوص هنا مشهورة (دعاء الكرب وآيات)، واللوحة مش بديل عن المصحف ولا كتاب الأذكار.</div>'));
    });
  }

  function addScreen() {
    screen('ذكر من عندي', function (v) {
      v.innerHTML = '';
      var ta = el('<textarea class="ftin" style="width:100%;height:100px;padding:10px;border-radius:10px;border:1px solid #ccc"></textarea>');
      v.appendChild(ta);
      var b = el('<button class="ftbtn">احفظ</button>');
      b.onclick = function () {
        var s = state(), t = String(ta.value || '').trim();
        if (!t) return;
        s.mine.push(t); save(s); rerun(main);
      };
      v.appendChild(b);
      var back = el('<button class="ftbtn ghost">رجوع</button>');
      back.onclick = function () { rerun(main); };
      v.appendChild(back);
    });
  }

  var registered = 0;
  function reg() {
    if (registered) return true;
    var arr = W.__FT_FEATURES;
    if (!arr) return false;
    arr.push({ key: 'karbpanel', title: 'لوحة الكرب', sub: 'آية وذكر ودعاء في شاشة واحدة', run: main });
    registered = 1;
    return true;
  }
  if (!reg()) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', reg);
    var tries = 0, t = setInterval(function () { if (reg() || ++tries > 200) clearInterval(t); }, 50);
  }
})();
