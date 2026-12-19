/* feat_qiraat.js — مقارنة القراءات.
   ملف مستقل: مابيلمسش feat.js ولا app.js. بيتسجل في FEATURES بعد ما feat.js يجهز.
   كل المحتوى من بطاقات التطبيق (cards_32 / قسم «القراء العشرة ورواتهم»، المصدر: النشر لابن الجزري).
   مفيش نص قرآني برواية تانية في التطبيق، فما فيش فروق كلمة بكلمة مخترعة هنا.
   التخزين: feat.qiraat.* */
(function () {
  'use strict';
  var W = window;
  if (W.__FT_QIRAAT__) return;
  W.__FT_QIRAAT__ = 1;

  var ARD = '٠١٢٣٤٥٦٧٨٩';
  function ad(s) { return String(s).replace(/[0-9]/g, function (c) { return ARD.charAt(+c); }); }
  function ar(n) { try { return Number(n).toLocaleString('ar-EG'); } catch (e) { return String(n); } }
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function mk(h) { var d = document.createElement('div'); d.innerHTML = String(h).trim(); return d.firstChild; }
  function jget(k, d) { try { var v = W.localStorage.getItem('feat.' + k); return (v === null || v === undefined) ? d : JSON.parse(v); } catch (e) { return d; } }
  function jset(k, v) { try { W.localStorage.setItem('feat.' + k, JSON.stringify(v)); } catch (e) {} }

  /* الراويان من نص البطاقة: «وراوياه: قالون وورش.» — الواو في أول الكلمة هي حرف العطف */
  var COMPOUND = /^(ابن|أبي|أبو|عبد|امرؤ)$/;
  function parseNarrators(text) {
    var m = /وراوياه\s*:\s*([^.،]+)/.exec(String(text || ''));
    if (!m) return [];
    var words = m[1].replace(/[.،]\s*$/, '').trim().split(/\s+/), items = [], i;
    for (i = 0; i < words.length; i++) {
      var w = words[i];
      if (!w) continue;
      if (w.length > 2 && w.charAt(0) === '\u0648' && !(items.length && COMPOUND.test(items[items.length - 1]))) {
        items.push(w.slice(1));
      } else if (items.length) {
        items[items.length - 1] += ' ' + w;
      } else {
        items.push(w);
      }
    }
    return items;
  }

  /* ---------- قراءة بطاقات القراء من محتوى التطبيق ---------- */
  var DATA = null;
  function parseCards() {
    var K = W.MCQ_K || {}, S = W.SECTIONS || {};
    var o = K['cards_32'], sk = S['cards_32'];
    if (!o || !o.s || !o.r || !sk || !sk.length) return null;
    var cards = [], i;
    for (i = 0; i < o.r.length; i++) {
      if (sk[i * 2 + 1] !== 5544) continue;
      var r = o.r[i];
      cards.push({ q: String(o.s[r[1]] || ''), a: String(o.s[r[2]] || '') });
    }
    if (!cards.length) return null;
    var intro = null, example = null, imams = [];
    for (i = 0; i < cards.length; i++) {
      var c = cards[i];
      if (/^أصل القراءات/.test(c.q)) { intro = c; continue; }
      if (/مثال اختلاف/.test(c.q)) { example = c; continue; }
      var list = parseNarrators(c.a);
      var death = /توفي سنة\s+([^.]+?)\s+من الهجرة/.exec(c.a);
      var region = /ال(مدني|مكي|بصري|شامي|كوفي)/.exec(c.q);
      imams.push({
        name: c.q,
        text: c.a,
        narrators: list,
        death: death ? death[1].trim() : '',
        region: region ? ('ال' + region[1]) : ''
      });
    }
    DATA = { intro: intro, example: example, imams: imams };
    return DATA;
  }
  function ensureCards(cb) {
    if (W.MCQ_K && W.MCQ_K['cards_32'] && W.SECTIONS && W.SECTIONS['cards_32']) return cb(parseCards());
    var sc = document.createElement('script');
    sc.src = 'data/q/cards_32.js';
    sc.onload = function () { cb(parseCards()); };
    sc.onerror = function () { cb(null); };
    document.body.appendChild(sc);
  }

  /* ---------- الشاشة ---------- */
  function shell(title, rootFn) {
    var ov = mk('<div class="ftov"></div>');
    var bar = mk('<div class="ftbar"><button class="ftback" aria-label="رجوع">\u2039</button><div class="fttitle">' + esc(title) + '</div><button class="ftx" aria-label="قفل">\u00D7</button></div>');
    var body = mk('<div class="ftbody"></div>');
    ov.appendChild(bar); ov.appendChild(body);
    document.body.appendChild(ov);
    var stack = [], cur = null;
    function draw(fn, t, push) {
      if (push !== false && cur) stack.push(cur);
      cur = { fn: fn, t: t };
      bar.querySelector('.fttitle').textContent = t;
      body.innerHTML = '';
      try { fn(body); } catch (e) { body.appendChild(mk('<div class="fthint">حصل خطأ في الشاشة: ' + esc(e.message) + '</div>')); }
      body.scrollTop = 0;
    }
    bar.querySelector('.ftback').onclick = function () {
      if (stack.length) { var p = stack.pop(); draw(p.fn, p.t, false); }
      else if (ov.parentNode) ov.parentNode.removeChild(ov);
    };
    bar.querySelector('.ftx').onclick = function () { if (ov.parentNode) ov.parentNode.removeChild(ov); };
    draw(rootFn, title, false);
    return { go: draw, ov: ov, body: body };
  }

  function run() {
    var api = shell('مقارنة القراءات', root);

    function root(v) {
      v.innerHTML = '';
      var D = DATA;
      if (!D) {
        v.appendChild(mk('<div class="fthint">بطاقات القراء بتتحمّل من محتوى التطبيق.</div>'));
        ensureCards(function (d) { if (d) api.go(root, 'مقارنة القراءات'); });
        return;
      }
      v.appendChild(mk('<div class="ftpill">' + ar(D.imams.length) + ' قراءة · ' + ar(D.imams.length * 2) + ' راويًا</div>'));
      if (D.intro) v.appendChild(mk('<div class="ftcard"><div class="ftq">' + esc(D.intro.q) + '</div><div class="fta">' + esc(D.intro.a) + '</div></div>'));
      v.appendChild(mk('<div class="fthint">القراء العشرة ورواتهم من بطاقات التطبيق. دوس على أي إمام تشوف بياناته كاملة.</div>'));
      var i;
      for (i = 0; i < D.imams.length; i++) {
        (function (im) {
          var row = mk('<div role="button" tabindex="0" class="ftrow" data-imam="' + esc(im.name) + '"><span class="t">' + esc(im.name) + '<div style="font-size:12px;opacity:.7;margin-top:4px">' + esc(im.narrators.join(' \u00B7 ')) + '</div></span><span class="c">' + esc(im.region) + '</span></div>');
          row.onclick = function () { api.go(function (b) { imamScreen(b, im); }, im.name); };
          row.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } };
          v.appendChild(row);
        })(D.imams[i]);
      }
      var cmp = mk('<button class="ftbtn">قارن بين قارئين</button>');
      cmp.onclick = function () { api.go(compareScreen, 'مقارنة بين قارئين'); };
      v.appendChild(cmp);
      if (D.example) {
        var ex = mk('<button class="ftbtn ghost">مثال اختلاف القراءات</button>');
        ex.onclick = function () {
          api.go(function (b) {
            b.appendChild(mk('<div class="ftcard"><div class="ftq">' + esc(D.example.q) + '</div><div class="fta">' + esc(D.example.a) + '</div></div>'));
            b.appendChild(mk('<div class="fthint">المثال ده من بطاقات التطبيق. التطبيق فيه نص القرآن برواية حفص عن عاصم بس، فمفيش هنا مقارنة نص كامل بين روايتين.</div>'));
          }, 'مثال اختلاف');
        };
        v.appendChild(ex);
      }
      v.appendChild(mk('<div class="fthint">مصحف التطبيق برواية حفص عن عاصم. المقارنة هنا في بيانات القراء والرواة والمصادر، مش في نص القراءة.</div>'));
    }

    function imamScreen(b, im) {
      b.innerHTML = '';
      b.appendChild(mk('<div class="ftcard"><div class="ftq">' + esc(im.name) + '</div><div class="fta">' + esc(im.text) + '</div></div>'));
      var rows = [['البلد', im.region || '—'], ['سنة الوفاة', im.death || '—'], ['الراويان', im.narrators.join(' و ') || '—']];
      for (var i = 0; i < rows.length; i++) {
        b.appendChild(mk('<div class="ftrow" style="cursor:default"><span class="t">' + esc(rows[i][0]) + '</span><span class="c">' + esc(rows[i][1]) + '</span></div>'));
      }
      if (/حفص/.test(im.text)) b.appendChild(mk('<div class="fthint">وبرواية حفص عن عاصم نقرأ مصحف التطبيق.</div>'));
      var cmp = mk('<button class="ftbtn">قارن الإمام ده بغيره</button>');
      cmp.onclick = function () { api.go(function (bb) { compareScreen(bb, im.name); }, 'مقارنة'); };
      b.appendChild(cmp);
    }

    function compareScreen(b, first) {
      b.innerHTML = '';
      var D = DATA;
      if (!D) { b.appendChild(mk('<div class="fthint">البيانات بتتحمّل.</div>')); return; }
      var left = 0, right = 1, i;
      for (i = 0; i < D.imams.length; i++) if (D.imams[i].name === first) left = i;
      if (right === left) right = (left + 1) % D.imams.length;

      var wrap = mk('<div></div>');
      b.appendChild(mk('<div class="fthint">اختار قارئين من الشرائط، والمقارنة في البلد وسنة الوفاة والرواة.</div>'));
      var pickA = mk('<div style="display:flex;gap:6px;flex-wrap:wrap;margin:4px 0 10px"></div>');
      var pickB = mk('<div style="display:flex;gap:6px;flex-wrap:wrap;margin:4px 0 10px"></div>');
      b.appendChild(mk('<div class="ftpill">القارئ الأول</div>'));
      b.appendChild(pickA);
      b.appendChild(mk('<div class="ftpill">القارئ الثاني</div>'));
      b.appendChild(pickB);
      b.appendChild(wrap);

      function drawPicks() {
        pickA.innerHTML = ''; pickB.innerHTML = '';
        for (var k = 0; k < D.imams.length; k++) {
          (function (k2) {
            var a = mk('<button class="ftbtn' + (k2 === left ? '' : ' ghost') + '" style="font-size:13px;padding:8px 10px">' + esc(D.imams[k2].name) + '</button>');
            a.onclick = function () { left = k2; if (right === left) right = (left + 1) % D.imams.length; drawPicks(); drawTable(); };
            pickA.appendChild(a);
            var c = mk('<button class="ftbtn' + (k2 === right ? '' : ' ghost') + '" style="font-size:13px;padding:8px 10px">' + esc(D.imams[k2].name) + '</button>');
            c.onclick = function () { right = k2; if (left === right) left = (right + 1) % D.imams.length; drawPicks(); drawTable(); };
            pickB.appendChild(c);
          })(k);
        }
      }
      function drawTable() {
        var A = D.imams[left], B = D.imams[right];
        wrap.innerHTML = '';
        var fields = [['البلد', A.region, B.region], ['سنة الوفاة', A.death, B.death], ['الراوي الأول', A.narrators[0] || '—', B.narrators[0] || '—'], ['الراوي الثاني', A.narrators[1] || '—', B.narrators[1] || '—']];
        var t = '<div class="ftcard"><div style="display:flex;font-weight:700;font-size:14px;margin-bottom:8px"><div style="flex:1">' + esc(A.name) + '</div><div style="flex:1;text-align:left">' + esc(B.name) + '</div></div>';
        for (var i2 = 0; i2 < fields.length; i2++) {
          var same = String(fields[i2][1]) === String(fields[i2][2]);
          t += '<div style="display:flex;font-size:14px;padding:7px 0;border-top:1px solid rgba(255,255,255,.08);' + (same ? '' : 'color:#7ee0b8') + '"><div style="flex:1">' + esc(fields[i2][1]) + '</div><div style="flex:1;text-align:left">' + esc(fields[i2][2]) + '</div></div>';
        }
        t += '</div>';
        wrap.innerHTML = t;
        wrap.appendChild(mk('<div class="fthint">السطور الخضراء هي الفروق بين القارئين.</div>'));
        var btnA = mk('<button class="ftbtn ghost">تفاصيل ' + esc(A.name) + '</button>');
        btnA.onclick = function () { api.go(function (bb) { imamScreen(bb, A); }, A.name); };
        wrap.appendChild(btnA);
        var btnB = mk('<button class="ftbtn ghost">تفاصيل ' + esc(B.name) + '</button>');
        btnB.onclick = function () { api.go(function (bb) { imamScreen(bb, B); }, B.name); };
        wrap.appendChild(btnB);
      }
      drawPicks(); drawTable();
    }
  }

  /* ---------- التسجيل ---------- */
  function addTiles() {
    try {
      var g = document.getElementById('ftgrid');
      if (!g) return;
      if (g.querySelector('[data-ft="qiraat"]')) return;
      var t = mk('<div role="button" tabindex="0" class="tile" data-ft="qiraat">مقارنة القراءات<small>القراء العشرة ورواتهم</small></div>');
      t.onclick = function () { try { W.__FT_OPEN('qiraat'); } catch (e) {} };
      t.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } };
      g.appendChild(t);
    } catch (e) {}
  }
  function reg() {
    var F = W.__FT_FEATURES;
    if (!F || !F.push || W.__FT_QIRAAT_REG) return;
    W.__FT_QIRAAT_REG = 1;
    F.push({ key: 'qiraat', title: 'مقارنة القراءات', sub: 'القراء العشرة ورواتهم', run: run });
    try { if (W.__FT_ALL) W.__FT_ALL = F.slice(); } catch (e) {}
    addTiles();
    ensureCards(function () {});
  }
  if (W.__FT_FEATURES) reg();
  else {
    document.addEventListener('DOMContentLoaded', reg);
    W.addEventListener('load', reg);
  }
})();
