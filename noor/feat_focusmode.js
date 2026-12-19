/* وضع التركيز: كارت واحد كبير على الشاشة، وزرارين بس — بعدين / خلصت — أوفلاين.
   التخزين: feat.focusmode */
(function () {
  'use strict';
  var W = window;
  if (W.__NOOR_FOCUSMODE__) return;
  W.__NOOR_FOCUSMODE__ = 1;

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

  var KEY = 'feat.focusmode';
  function state() {
    var s = jget(KEY, null);
    if (!s || typeof s !== 'object') s = {};
    if (typeof s.k !== 'string') s.k = '';
    if (typeof s.i !== 'number') s.i = 0;
    if (typeof s.done !== 'number') s.done = 0;
    return s;
  }
  function save(s) { jset(KEY, s); }
  function vref(t) {
    t = String(t === undefined || t === null ? '' : t);
    if (t.charAt(0) !== '@') return t;
    var m = /^@(\d+):(\d+)$/.exec(t);
    if (!m) return t;
    var sn = W.SURA_NAMES || [], su = +m[1];
    if (su >= 1 && su <= sn.length) return 'سورة ' + sn[su - 1] + ' — الآية ' + ar(m[2]);
    return t;
  }
  function secNameById(id) {
    var m = (W.SECMETA || {}).k || [], p = (W.SECMETA || {}).p || [], i;
    for (i = 0; i < m.length; i++) if (m[i] && m[i][0] === id) return m[i][1];
    for (i = 0; i < p.length; i++) if (p[i] && p[i][0] === id) return p[i][1];
    return '';
  }

  function secName(k, i) {
    var c = cardAt(k, i);
    return c ? c.secName : '';
  }
  function bankOf(k) {
    var b = (W.MCQ_K || {})[k];
    if (!b || !b.r || !b.r.length) return null;
    return { kind: 'r', n: b.r.length };
  }
  function cardAt(k, i) {
    var b = (W.MCQ_K || {})[k];
    if (!b || !b.r) return null;
    var r = b.r[i];
    if (!r) return null;
    var s = b.s || [], SEC = (W.SECTIONS || {})[k] || [];
    var wl = r[3] || [], wrong = [], j;
    for (j = 0; j < wl.length; j++) wrong.push(vref(s[wl[j]]));
    var secId = SEC[i * 2];
    return { q: vref(s[r[1]]), a: vref(s[r[2]]), wrong: wrong, ex: (r[4] >= 0 ? vref(s[r[4]]) : ''),
             topic: (r[6] >= 0 ? s[r[6]] : ''), sec: secId, secName: secNameById(secId) || 'بدون قسم' };
  }

  function main() {
    screen('وضع التركيز', function (v) {
      v.innerHTML = '';
      var s = state(), b = s.k ? bankOf(s.k) : null;
      v.appendChild(el('<div class="fthint">كارت واحد بس على الشاشة، من غير قوايم ولا أقسام. تختار قسم وتقرا كارت كارت لحد ما تقول بس.</div>'));
      if (b) {
        v.appendChild(el('<div class="ftpill">' + esc(secName(s.k, s.i)) + ' · وقفت عند كارت ' + ar(s.i + 1) + ' من ' + ar(b.n) + '</div>'));
        var cont = el('<button class="ftbtn">كمّل من مكاني</button>');
        cont.onclick = function () { readScreen(s.k, s.i); };
        v.appendChild(cont);
      }
      var pick = el('<button class="ftbtn' + (b ? ' ghost' : '') + '">اختار قسم</button>');
      pick.onclick = function () { pickScreen(); };
      v.appendChild(pick);
      v.appendChild(el('<div class="ftsec">قروا في وضع التركيز: ' + ar(s.done) + ' كارت</div>'));
    });
  }

  function pickScreen() {
    screen('اختار قسم', function (v) {
      v.innerHTML = '';
      var meta = (W.SECMETA || {}).k || [], i, shown = 0;
      for (i = 0; i < meta.length && shown < 80; i++) {
        var b = bankOf(meta[i][0]);
        if (!b) continue;
        shown++;
        var row = el('<div class="ftrow"><span class="t">' + esc(meta[i][1]) + '</span><span class="c">' + ar(b.n) + ' كارت</span></div>');
        row.setAttribute('data-k', meta[i][0]);
        row.onclick = function () { readScreen(this.getAttribute('data-k'), 0); };
        v.appendChild(row);
      }
      if (!shown) v.appendChild(el('<div class="fthint">مفيش بنوك محتوى في النسخة دي.</div>'));
    });
  }

  function readScreen(k, i) {
    screen('تركيز', function (v) {
      v.innerHTML = '';
      var b = bankOf(k);
      if (!b) { v.appendChild(el('<div class="fthint">القسم مش موجود.</div>')); return; }
      if (i < 0) i = 0;
      if (i >= b.n) {
        v.appendChild(el('<div class="ftpill">خلصت كروت القسم ✔</div>'));
        var back0 = el('<button class="ftbtn">رجوع</button>');
        back0.onclick = function () { rerun(main); };
        v.appendChild(back0);
        return;
      }
      var s = state();
      s.k = k; s.i = i; save(s);

      var c = cardAt(k, i);
      v.appendChild(el('<div class="ftpill">' + esc(secName(k)) + ' · ' + ar(i + 1) + ' من ' + ar(b.n) + '</div>'));
      v.appendChild(el('<div class="ftcard" style="min-height:200px"><div class="ftq" style="font-size:22px;line-height:1.9">' + esc(c ? c.q : '') + '</div>' + (c && c.a ? '<div class="fta">' + esc(c.a) + '</div>' : '') + (c && c.ex ? '<div class="ftsec">' + esc(c.ex) + '</div>' : '') + '</div>'));

      var row = el('<div class="ftrow" style="gap:6px"></div>');
      var skip = el('<button class="ftbtn ghost">بعدين</button>');
      skip.onclick = function () { rerun(function () { readScreen(k, i + 1); }); };
      var done = el('<button class="ftbtn">خلصت</button>');
      done.onclick = function () {
        var s2 = state();
        s2.done = (s2.done || 0) + 1;
        s2.i = i + 1;
        save(s2);
        rerun(function () { readScreen(k, i + 1); });
      };
      row.appendChild(skip); row.appendChild(done);
      v.appendChild(row);
    });
  }

  var registered = 0;
  function reg() {
    if (registered) return true;
    var arr = W.__FT_FEATURES;
    if (!arr) return false;
    arr.push({ key: 'focusmode', title: 'وضع التركيز', sub: 'كارت واحد كبير من غير مشتتات', run: main });
    registered = 1;
    return true;
  }
  if (!reg()) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', reg);
    var tries = 0, t = setInterval(function () { if (reg() || ++tries > 200) clearInterval(t); }, 50);
  }
})();
