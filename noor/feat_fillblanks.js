/* مقياس الحفظ: يخفي كلمات من الكارت وأنا أكمل، وبعدها يقول لي نسبة اللي فاكره — أوفلاين.
   التخزين: feat.fillblanks */
(function () {
  'use strict';
  var W = window;
  if (W.__NOOR_FILLBLANKS__) return;
  W.__NOOR_FILLBLANKS__ = 1;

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


  /* سجل الغلط المشترك: feat.qlog = [{s, ok, q:"bank:row", t}] بحد ٨٠٠ عنصر */
  function qlog(secNm, ok, k, i) {
    try {
      var L = jget('feat.qlog', []);
      if (!L || typeof L.length !== 'number') L = [];
      L.push({ s: String(secNm || ''), ok: ok ? 1 : 0, q: k + ':' + i, t: Date.now() });
      if (L.length > 800) L = L.slice(L.length - 800);
      jset('feat.qlog', L);
    } catch (e) {}
  }

  var KEY = 'feat.fillblanks';
  function cfg() {
    var c = jget(KEY, null);
    if (!c || typeof c !== 'object') c = {};
    if (!c.pct || [25, 50, 75].indexOf(c.pct) < 0) c.pct = 50;
    if (typeof c.k !== 'string') c.k = '';
    if (typeof c.i !== 'number') c.i = 0;
    if (!c.stats || typeof c.stats !== 'object') c.stats = { tries: 0, good: 0 };
    return c;
  }
  function save(c) { jset(KEY, c); }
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

  var SECIDX = null;
  function secIndex() {
    if (SECIDX) return SECIDX;
    var K = W.MCQ_K || {}, map = {}, ks = [], k, i, ki;
    for (k in K) if (K.hasOwnProperty(k) && K[k] && K[k].r) ks.push(k);
    for (ki = 0; ki < ks.length; ki++) {
      k = ks[ki];
      var SEC = (W.SECTIONS || {})[k] || [], n = (K[k].r || []).length;
      for (i = 0; i < n; i++) {
        var sid = SEC[i * 2];
        if (sid === undefined) continue;
        (map[sid] = map[sid] || []).push({ k: k, i: i });
      }
    }
    SECIDX = map;
    return map;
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
             sec: secId, secName: secNameById(secId) || 'بدون قسم' };
  }
  function textAt(k, i) {
    var c = cardAt(k, i);
    return c ? (c.q + ' ' + (c.a || '')) : '';
  }
  function makeBlanks(text, pct, seed) {
    var words = String(text).split(/\s+/), out = [], n = 0, i;
    var every = Math.max(2, Math.round(100 / pct));
    for (i = 0; i < words.length; i++) {
      if (i > 0 && i % every === 0 && words[i].length > 2) { out.push({ w: words[i], hidden: 1 }); n++; }
      else out.push({ w: words[i], hidden: 0 });
    }
    return { parts: out, count: n };
  }

  function main() {
    screen('مقياس الحفظ', function (v) {
      v.innerHTML = '';
      var c = cfg();
      v.appendChild(el('<div class="ftpill">تخفي ' + ar(c.pct) + '٪ من الكلمات · جربت ' + ar(c.stats.tries) + ' مرة · تمام ' + ar(c.stats.good) + '</div>'));
      v.appendChild(el('<div class="fthint">الكارت بيتعرض بفراغات، وإنت بتحاول تفتكر الكلمات الناقصة، وبعدها تدوس «اظهر» وتقيس نفسك بصراحة.</div>'));
      var row = el('<div class="ftrow" style="gap:6px"></div>');
      [25, 50, 75].forEach(function (p) {
        var b = el('<button class="ftbtn' + (c.pct === p ? '' : ' ghost') + '">' + ar(p) + '٪ فراغات</button>');
        b.onclick = function () { var c2 = cfg(); c2.pct = p; save(c2); rerun(main); };
        row.appendChild(b);
      });
      v.appendChild(row);

      var b1 = el('<button class="ftbtn">ابدأ من قسم</button>');
      b1.onclick = function () { pickScreen(); };
      v.appendChild(b1);
      if (c.k) {
        var b2 = el('<button class="ftbtn ghost">كمّل من ' + esc(secName(c.k, c.i)) + ' · كارت ' + ar(c.i + 1) + '</button>');
        b2.onclick = function () { testScreen(c.k, c.i); };
        v.appendChild(b2);
      }
    });
  }

  function pickScreen() {
    screen('اختار قسم', function (v) {
      v.innerHTML = '';
      var meta = (W.SECMETA || {}).k || [], idx = secIndex(), i, shown = 0;
      for (i = 0; i < meta.length && shown < 80; i++) {
        var sid = meta[i][0], list = idx[sid] || [];
        if (!list.length) continue;
        shown++;
        var row = el('<div class="ftrow"><span class="t">' + esc(meta[i][1]) + '</span><span class="c">' + ar(list.length) + ' كارت</span></div>');
        row.setAttribute('data-k', list[0].k);
        row.setAttribute('data-i', String(list[0].i));
        row.onclick = function () { testScreen(this.getAttribute('data-k'), parseInt(this.getAttribute('data-i'), 10)); };
        v.appendChild(row);
      }
      if (!shown) v.appendChild(el('<div class="fthint">مفيش أقسام متاحة في النسخة دي.</div>'));
    });
  }

  function testScreen(k, i) {
    screen('اختبر حفظك', function (v) {
      v.innerHTML = '';
      var b = bankOf(k);
      if (!b) { v.appendChild(el('<div class="fthint">القسم مش موجود.</div>')); return; }
      if (i < 0) i = 0;
      if (i >= b.n) { v.appendChild(el('<div class="ftpill">خلصت كروت القسم ✔</div>')); return; }
      var c = cfg();
      c.k = k; c.i = i; save(c);
      var text = textAt(k, b.kind, i);
      var made = makeBlanks(text, c.pct, i);
      var shown = 0;
      v.appendChild(el('<div class="ftpill">' + esc(secName(k)) + ' · ' + ar(i + 1) + ' من ' + ar(b.n) + ' · ' + ar(made.count) + ' فراغ</div>'));

      var body = el('<div class="ftcard"><div class="ftq" id="bl"></div></div>');
      v.appendChild(body);
      var line = v.querySelector('#bl');
      function paint(reveal) {
        var html = '';
        for (var j = 0; j < made.parts.length; j++) {
          var p = made.parts[j];
          html += (p.hidden && !reveal ? '<span style="color:#999">▭▭</span>' : esc(p.w)) + ' ';
        }
        line.innerHTML = html;
      }
      paint(false);

      var rev = el('<button class="ftbtn">اظهر الكلمات</button>');
      rev.onclick = function () { paint(true); rev.textContent = 'اتعرضت ✔'; rev.className = 'ftbtn ghost'; };
      v.appendChild(rev);

      var row = el('<div class="ftrow" style="gap:6px"></div>');
      var good = el('<button class="ftbtn">فاكرها كلها</button>');
      good.onclick = function () { rate(1, k, i); };
      var bad = el('<button class="ftbtn ghost">نسيت جزء</button>');
      bad.onclick = function () { rate(0, k, i); };
      row.appendChild(good); row.appendChild(bad);
      v.appendChild(row);

      function rate(ok, kk, ii) {
        var c2 = cfg();
        c2.stats.tries = (c2.stats.tries || 0) + 1;
        if (ok) c2.stats.good = (c2.stats.good || 0) + 1;
        c2.i = ii + 1;
        save(c2);
        qlog(secName(kk, ii), ok, kk, ii);
        rerun(function () { testScreen(kk, ii + 1); });
      }
    });
  }

  var registered = 0;
  function reg() {
    if (registered) return true;
    var arr = W.__FT_FEATURES;
    if (!arr) return false;
    arr.push({ key: 'fillblanks', title: 'مقياس الحفظ', sub: 'فراغات في الكارت تقيس حفظك', run: main });
    registered = 1;
    return true;
  }
  if (!reg()) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', reg);
    var tries = 0, t = setInterval(function () { if (reg() || ++tries > 200) clearInterval(t); }, 50);
  }
})();
