/* مفكرة الأسبوع: ملاحظة لكل يوم في الأسبوع في شاشة واحدة — أوفلاين.
   التخزين: feat.weeknotes */
(function () {
  'use strict';
  var W = window;
  if (W.__NOOR_WEEKNOTES__) return;
  W.__NOOR_WEEKNOTES__ = 1;

  function el(h) { var d = document.createElement('div'); d.innerHTML = String(h).trim(); return d.firstChild; }
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ar(n) { try { return Number(n).toLocaleString('ar-EG'); } catch (e) { return String(n); } }
  function jget(k, d) { try { var v = W.localStorage.getItem(k); return (v === null || v === undefined) ? d : JSON.parse(v); } catch (e) { return d; } }
  function jset(k, v) { try { W.localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function p2(n) { n = Math.floor(n); return (n < 10 ? '0' : '') + n; }
  function dayKey(d) { d = d || new Date(); return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); }
  function shift(k, n) { var p = k.split('-'); var d = new Date(+p[0], +p[1] - 1, +p[2]); return dayKey(new Date(d.getTime() + n * 86400000)); }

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

  var KEY = 'feat.weeknotes';
  var DAYS = ['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'];
  function state() {
    var s = jget(KEY, null);
    if (!s || typeof s !== 'object') s = {};
    if (!s.notes || typeof s.notes !== 'object') s.notes = {};
    return s;
  }
  function save(s) { jset(KEY, s); }
  function weekStart(off) {
    var d = new Date(), day = d.getDay();
    var back = (day + 1) % 7;
    var start = new Date(d.getFullYear(), d.getMonth(), d.getDate() - back + (off || 0) * 7);
    return dayKey(start);
  }

  function main() {
    screen('مفكرة الأسبوع', function (v) {
      v.innerHTML = '';
      var s = state(), start = weekStart(0), today = dayKey();
      v.appendChild(el('<div class="ftpill">أسبوع ' + ard(start) + ' · النهاردة ' + ard(today) + '</div>'));
      v.appendChild(el('<div class="fthint">اكتب سطر لكل يوم: فكرة، وعد، حاجة عايز أعملها. بيتحفظ وأنا بكتب، ويرجع لي في أي وقت.</div>'));

      for (var i = 0; i < 7; i++) {
        var k = shift(start, i);
        var ta = el('<textarea class="ftin" style="width:100%;height:44px;padding:8px;border-radius:10px;border:1px solid #ccc;margin:4px 0"></textarea>');
        ta.value = s.notes[k] || '';
        ta.setAttribute('data-k', k);
        ta.oninput = function () {
          var s2 = state(), kk = this.getAttribute('data-k');
          if (String(this.value || '').trim()) s2.notes[kk] = this.value; else delete s2.notes[kk];
          save(s2);
        };
        v.appendChild(el('<div class="ftsec">' + DAYS[i] + ' · ' + ard(k.slice(5)) + '</div>'));
        v.appendChild(ta);
      }

      var b = el('<button class="ftbtn ghost">امسح ملاحظات الأسبوع</button>');
      b.onclick = function () {
        var s2 = state();
        for (var j = 0; j < 7; j++) delete s2.notes[shift(start, j)];
        save(s2);
        rerun(main);
      };
      v.appendChild(b);
      v.appendChild(el('<div class="ftsec">ملاحظات محفوظة: ' + ar(Object.keys(s.notes).length) + '</div>'));
    });
  }

  var registered = 0;
  function reg() {
    if (registered) return true;
    var arr = W.__FT_FEATURES;
    if (!arr) return false;
    arr.push({ key: 'weeknotes', title: 'مفكرة الأسبوع', sub: 'سطر لكل يوم في شاشة واحدة', run: main });
    registered = 1;
    return true;
  }
  if (!reg()) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', reg);
    var tries = 0, t = setInterval(function () { if (reg() || ++tries > 200) clearInterval(t); }, 50);
  }
})();
