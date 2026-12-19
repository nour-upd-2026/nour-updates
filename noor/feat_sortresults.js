/* ترتيب النتايج: ترتيب نتايج البحث بأربع طرق — أوفلاين. */
(function () {
  'use strict';
  var W = window;
  if (W.__NOOR_SORTRESULTS__) return;
  W.__NOOR_SORTRESULTS__ = 1;

  function el(h) { var d = document.createElement('div'); d.innerHTML = String(h).trim(); return d.firstChild; }
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ar(n) { try { return Number(n).toLocaleString('ar-EG'); } catch (e) { return String(n); } }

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
  function closeAll() { while (stack.length) { var ov = stack.pop(); if (ov && ov.parentNode) ov.parentNode.removeChild(ov); } }
  function rerun(fn) { closeAll(); fn(); }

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
  function allCards() {
    var K = W.MCQ_K || {}, out = [], ks = [], k, i;
    for (k in K) if (K.hasOwnProperty(k) && K[k] && K[k].r && K[k].r.length) ks.push(k);
    ks.sort();
    for (var ki = 0; ki < ks.length; ki++) {
      k = ks[ki];
      var b = K[k], s = b.s || [], rows = b.r || [], SEC = (W.SECTIONS || {})[k] || [];
      for (i = 0; i < rows.length; i++) {
        var r = rows[i];
        if (!r || typeof r[1] !== 'number' || typeof r[2] !== 'number') continue;
        var q = vref(s[r[1]]), a = vref(s[r[2]]);
        if (!q || !a) continue;
        out.push({ id: k + '|' + i, q: q, a: a, sec: secNameById(SEC[i * 2]) || 'بدون قسم' });
      }
    }
    return out;
  }
  var TASH = /[\u064B-\u0652\u0670\u0640]/g;
  function norm(t) {
    t = String(t === undefined || t === null ? '' : t).replace(TASH, '');
    t = t.replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي');
    return t;
  }

  var MODES = [
    { id: 'rel', name: 'الأقرب للكلمة' },
    { id: 'short', name: 'الأقصر' },
    { id: 'long', name: 'الأطول' },
    { id: 'abc', name: 'أبجدي' }
  ];
  function main() {
    screen('ترتيب النتايج', function (v) {
      v.innerHTML = '';
      var all = allCards();
      var cur = { q: '', mode: 'rel' };
      v.appendChild(el('<div class="ftpill">' + ar(all.length) + ' كارت</div>'));
      var inp = el('<input class="ftin" type="text" placeholder="اكتب كلمة" />');
      v.appendChild(inp);
      var chips = el('<div class="ftlist"></div>');
      v.appendChild(chips);
      var box = el('<div class="ftlist"></div>');
      v.appendChild(box);
      function drawChips() {
        chips.innerHTML = '';
        for (var i = 0; i < MODES.length; i++) {
          (function (m) {
            var row = el('<div class="ftrow"><div class="ftrowt">' + esc(m.name) + (cur.mode === m.id ? ' — مختار' : '') + '</div></div>');
            row.onclick = function () { cur.mode = m.id; drawChips(); draw(); };
            chips.appendChild(row);
          })(MODES[i]);
        }
      }
      function draw() {
        box.innerHTML = '';
        var nq = norm(cur.q);
        if (!nq) { box.appendChild(el('<div class="fthint">اكتب كلمة الأول.</div>')); return; }
        var hits = [], i;
        for (i = 0; i < all.length; i++) {
          var t = norm(all[i].q) + ' ' + norm(all[i].a), p = t.indexOf(nq);
          if (p < 0) continue;
          hits.push({ c: all[i], p: p, len: t.length });
        }
        if (cur.mode === 'rel') hits.sort(function (a, b) { return a.p - b.p; });
        if (cur.mode === 'short') hits.sort(function (a, b) { return a.len - b.len; });
        if (cur.mode === 'long') hits.sort(function (a, b) { return b.len - a.len; });
        if (cur.mode === 'abc') hits.sort(function (a, b) { return a.c.q < b.c.q ? -1 : 1; });
        box.appendChild(el('<div class="fthint">لاقيت ' + ar(hits.length) + ' كارت، وده أول ' + ar(Math.min(60, hits.length)) + '</div>'));
        for (i = 0; i < hits.length && i < 60; i++) {
          box.appendChild(el('<div class="ftrow"><div class="ftrowt">' + esc(hits[i].c.q) + '</div><div class="ftrows">' + esc(hits[i].c.a) + '</div></div>'));
        }
      }
      var t = null;
      inp.oninput = function () { cur.q = String(inp.value || '').trim(); if (t) clearTimeout(t); t = setTimeout(draw, 250); };
      drawChips();
      draw();
    });
  }

  if (!W.__FT_FEATURES) W.__FT_FEATURES = [];
  W.__FT_FEATURES.push({ key: 'sortresults', title: 'ترتيب النتايج', sub: 'أقرب وأقصر وأطول وأبجدي', run: main });
})();
