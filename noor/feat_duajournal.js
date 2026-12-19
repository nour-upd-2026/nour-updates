/* دفتر الدعاء: دعواتي أنا، وتاريخ كل دعوة، وأعلّم على اللي استُجيبت — أوفلاين بالكامل.
   التخزين: feat.duajournal */
(function () {
  'use strict';
  var W = window;
  if (W.__NOOR_DUAJOURNAL__) return;
  W.__NOOR_DUAJOURNAL__ = 1;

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

  var KEY = 'feat.duajournal';
  function state() {
    var s = jget(KEY, null);
    if (!s || typeof s !== 'object' || !s.list || !s.list.length) s = { list: [] };
    return s;
  }
  function save(s) { jset(KEY, s); }
  function stats(s) {
    var ok = 0, wait = 0, i;
    for (i = 0; i < s.list.length; i++) { if (s.list[i].done) ok++; else wait++; }
    return { ok: ok, wait: wait, all: s.list.length };
  }
  function todays(s) {
    if (!s.list.length) return null;
    var k = dayKey(), n = 0, i;
    for (i = 0; i < k.length; i++) n = (n * 31 + k.charCodeAt(i)) % 99991;
    return s.list[n % s.list.length];
  }

  function main() {
    screen('دفتر الدعاء', function (v) {
      v.innerHTML = '';
      var s = state(), st = stats(s);
      v.appendChild(el('<div class="ftpill">' + ar(st.all) + ' دعوة · ' + ar(st.wait) + ' منتظرة · ' + ar(st.ok) + ' استُجيبت</div>'));
      v.appendChild(el('<div class="fthint">اكتب دعواتك بكلامك. كل ما ربنا يستجيب واحدة، علّم عليها — وبترجع تشوفها بعد سنة وتفتكر.</div>'));

      var t = todays(s);
      if (t) v.appendChild(el('<div class="ftcard"><div class="ftpill">دعوة النهاردة</div><div class="ftq">' + esc(t.text) + '</div></div>'));

      var b1 = el('<button class="ftbtn">اكتب دعوة جديدة</button>');
      b1.onclick = function () { addScreen(); };
      v.appendChild(b1);

      var b2 = el('<button class="ftbtn ghost">المستجابة (' + ar(st.ok) + ')</button>');
      b2.onclick = function () { listScreen('done'); };
      v.appendChild(b2);

      v.appendChild(el('<div class="ftsec">كل دعواتي</div>'));
      if (!s.list.length) v.appendChild(el('<div class="fthint">لسه فاضي. أول دعوة بتبدأ بزرار فوق.</div>'));
      for (var i = s.list.length - 1; i >= 0 && i >= s.list.length - 30; i--) {
        var d = s.list[i];
        var row = el('<div class="ftrow"><span class="t">' + esc(String(d.text).slice(0, 70)) + '</span><span class="c">' + (d.done ? 'استُجيبت ✔' : ard(d.at || '')) + '</span></div>');
        row.setAttribute('data-i', String(i));
        row.onclick = function () { itemScreen(parseInt(this.getAttribute('data-i'), 10)); };
        v.appendChild(row);
      }
    });
  }

  function addScreen() {
    screen('دعوة جديدة', function (v) {
      v.innerHTML = '';
      var ta = el('<textarea class="ftin" style="width:100%;height:110px;padding:10px;border-radius:10px;border:1px solid #ccc"></textarea>');
      v.appendChild(ta);
      v.appendChild(el('<div class="fthint">اكتبها بصوتك: «يا رب ارزقني…»، «يا رب اشفي…». مفيش حد بيشوفها غيرك على الموبايل.</div>'));
      var b = el('<button class="ftbtn">احفظ الدعوة</button>');
      b.onclick = function () {
        var s = state(), txt = String(ta.value || '').trim();
        if (!txt) return;
        s.list.push({ text: txt, at: dayKey(), done: 0, note: '' });
        save(s);
        rerun(main);
      };
      v.appendChild(b);
      var back = el('<button class="ftbtn ghost">رجوع</button>');
      back.onclick = function () { rerun(main); };
      v.appendChild(back);
    });
  }

  function itemScreen(i) {
    screen('دعوة', function (v) {
      v.innerHTML = '';
      var s = state(), d = s.list[i];
      if (!d) { v.appendChild(el('<div class="fthint">مش موجودة.</div>')); return; }
      v.appendChild(el('<div class="ftpill">' + ard(d.at || '') + (d.done ? ' · استُجيبت' : ' · منتظرة') + '</div>'));
      v.appendChild(el('<div class="ftcard"><div class="ftq">' + esc(d.text) + '</div></div>'));
      if (d.note) v.appendChild(el('<div class="fthint">ملاحظتي: ' + esc(d.note) + '</div>'));

      var b1 = el('<button class="ftbtn">' + (d.done ? 'رجّعها منتظرة' : 'استُجيبت ✔') + '</button>');
      b1.onclick = function () {
        var s2 = state();
        if (!s2.list[i]) return;
        s2.list[i].done = s2.list[i].done ? 0 : 1;
        s2.list[i].doneAt = s2.list[i].done ? dayKey() : '';
        save(s2);
        rerun(function () { itemScreen(i); });
      };
      v.appendChild(b1);

      var b2 = el('<button class="ftbtn ghost">زوّد ملاحظة</button>');
      b2.onclick = function () {
        var s2 = state(), txt = '';
        try { txt = String(W.prompt('ملاحظتك على الدعوة') || '').trim(); } catch (e) { txt = ''; }
        if (!txt) return;
        s2.list[i].note = txt;
        save(s2);
        rerun(function () { itemScreen(i); });
      };
      v.appendChild(b2);

      var b3 = el('<button class="ftbtn ghost">امسح الدعوة</button>');
      b3.onclick = function () {
        var s2 = state();
        s2.list.splice(i, 1);
        save(s2);
        rerun(main);
      };
      v.appendChild(b3);
    });
  }

  function listScreen(which) {
    screen(which === 'done' ? 'المستجابة' : 'المنتظرة', function (v) {
      v.innerHTML = '';
      var s = state(), i, n = 0;
      for (i = 0; i < s.list.length; i++) {
        var d = s.list[i];
        if (which === 'done' && !d.done) continue;
        if (which === 'wait' && d.done) continue;
        n++;
        var row = el('<div class="ftrow"><span class="t">' + esc(String(d.text).slice(0, 70)) + '</span><span class="c">' + ard(d.done ? (d.doneAt || '') : (d.at || '')) + '</span></div>');
        row.setAttribute('data-i', String(i));
        row.onclick = function () { itemScreen(parseInt(this.getAttribute('data-i'), 10)); };
        v.appendChild(row);
      }
      if (!n) v.appendChild(el('<div class="fthint">مفيش حاجة هنا لسه.</div>'));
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
    arr.push({ key: 'duajournal', title: 'دفتر الدعاء', sub: 'دعواتك وتاريخ استجابتها', run: main });
    registered = 1;
    return true;
  }
  if (!reg()) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', reg);
    var tries = 0, t = setInterval(function () { if (reg() || ++tries > 200) clearInterval(t); }, 50);
  }
})();
