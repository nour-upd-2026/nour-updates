/* حاسبة الزكاة أوفلاين: فلوس وذهب وفضة وعروض تجارة، والنصاب بسعر الجرام اللي أنا بكتبه — بلا نت.
   التخزين: feat.zakat */
(function () {
  'use strict';
  var W = window;
  if (W.__NOOR_ZAKAT__) return;
  W.__NOOR_ZAKAT__ = 1;

  function el(h) { var d = document.createElement('div'); d.innerHTML = String(h).trim(); return d.firstChild; }
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ar(n) { try { return Number(n).toLocaleString('ar-EG', { maximumFractionDigits: 2 }); } catch (e) { return String(n); } }
  function jget(k, d) { try { var v = W.localStorage.getItem(k); return (v === null || v === undefined) ? d : JSON.parse(v); } catch (e) { return d; } }
  function jset(k, v) { try { W.localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function num(x) { var n = parseFloat(String(x).replace(/[^\d.]/g, '')); return isFinite(n) ? n : 0; }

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

  var KEY = 'feat.zakat';
  var F = [
    { k: 'cash', n: 'فلوس سائلة (جنيه)' },
    { k: 'gold', n: 'ذهب (جرام)' },
    { k: 'gp', n: 'سعر جرام الذهب (جنيه)' },
    { k: 'silver', n: 'فضة (جرام)' },
    { k: 'sp', n: 'سعر جرام الفضة (جنيه)' },
    { k: 'trade', n: 'عروض تجارة (قيمة بيع)' },
    { k: 'debt', n: 'ديون عليّ (تتخصم)' }
  ];
  function state() {
    var s = jget(KEY, {});
    if (!s || typeof s !== 'object') s = {};
    for (var i = 0; i < F.length; i++) if (typeof s[F[i].k] !== 'number') s[F[i].k] = 0;
    return s;
  }
  function save(s) { jset(KEY, s); }

  function calc(s) {
    var goldVal = s.gold * s.gp, silverVal = s.silver * s.sp;
    var nGold = 85 * s.gp, nSilver = 595 * s.sp;
    var nisab = 0;
    if (nGold > 0 && nSilver > 0) nisab = Math.min(nGold, nSilver);
    else nisab = nGold || nSilver;
    var base = s.cash + goldVal + silverVal + s.trade - s.debt;
    if (base < 0) base = 0;
    var reached = nisab > 0 && base >= nisab;
    return { base: base, nisab: nisab, reached: reached, zakat: reached ? base * 0.025 : 0 };
  }

  function main() {
    screen('حاسبة الزكاة', function (v) {
      v.innerHTML = '';
      var s = state(), r = calc(s);
      v.appendChild(el('<div class="ftpill">الزكاة: ' + ar(r.zakat) + ' جنيه</div>'));
      v.appendChild(el('<div class="fthint">اكتب سعر جرام الذهب والفضة اللي تعرفه أنت. التطبيق مش بيدخل النت، فالسعر من عندك وبيتحفظ.</div>'));

      F.forEach(function (f) {
        var inp = el('<input class="ftin" type="number" inputmode="decimal" style="width:100%;padding:10px;border-radius:10px;border:1px solid #ccc;margin:4px 0" value="' + (s[f.k] || '') + '">');
        inp.setAttribute('data-k', f.k);
        inp.oninput = function () {
          var s2 = state();
          s2[this.getAttribute('data-k')] = num(this.value);
          save(s2);
        };
        v.appendChild(el('<div class="ftsec">' + esc(f.n) + '</div>'));
        v.appendChild(inp);
      });

      var b = el('<button class="ftbtn">احسب</button>');
      b.onclick = function () { rerun(main); };
      v.appendChild(b);

      var r2 = calc(state());
      v.appendChild(el('<div class="ftcard"><div class="ftq">' + (r2.reached ? 'وصلت النصاب — الزكاة واجبة' : (r2.nisab ? 'لسه تحت النصاب' : 'اكتب سعر الجرام الأول')) + '</div><div class="fta">المال الزكوي: ' + ar(r2.base) + ' جنيه · النصاب: ' + ar(r2.nisab) + ' جنيه · النسبة ٢٫٥٪</div></div>'));
      v.appendChild(el('<div class="fthint">النصاب محسوب على ٨٥ جرام ذهب أو ٥٩٥ جرام فضة، والأقل بينهم. الحساب ده تقديري ومش بديل عن سؤال أهل العلم في حالتك.</div>'));
    });
  }

  var registered = 0;
  function reg() {
    if (registered) return true;
    var arr = W.__FT_FEATURES;
    if (!arr) return false;
    arr.push({ key: 'zakat', title: 'حاسبة الزكاة — فلوس وذهب وتجارة', sub: 'فلوس وذهب وتجارة بدون نت', run: main });
    registered = 1;
    return true;
  }
  if (!reg()) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', reg);
    var tries = 0, t = setInterval(function () { if (reg() || ++tries > 200) clearInterval(t); }, 50);
  }
})();
