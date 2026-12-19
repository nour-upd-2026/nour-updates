/* الخط الزمني الكبير: خط رأسي بمحطات من محتوى التطبيق (قصص وأقسام التاريخ)، كل محطة بتتفتح بالتفاصيل. أوفلاين. */
(function () {
  'use strict';
  var W = window;
  if (W.__NOOR_TIMELINE__) return;
  W.__NOOR_TIMELINE__ = 1;

  function el(h) { var d = document.createElement('div'); d.innerHTML = String(h).trim(); return d.firstChild; }
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ar(n) { try { return Number(n).toLocaleString('ar-EG'); } catch (e) { return String(e); } }

  var stack = [];
  function screen(title, build) {
    var ov = el('<div class="ftov"></div>');
    var bar = el('<div class="ftbar"><button class="ftback" aria-label="رجوع">\u2039</button><div class="fttitle">' + esc(title) + '</div><button class="ftx" aria-label="قفل">\u00D7</button></div>');
    var body = el('<div class="ftbody"></div>');
    ov.appendChild(bar); ov.appendChild(body); document.body.appendChild(ov); stack.push(ov);
    bar.querySelector('.ftback').onclick = function () { closeTop(); };
    bar.querySelector('.ftx').onclick = function () { closeAll(); };
    try { build(body, ov); } catch (e) { body.appendChild(el('<div class="fthint">حصل خطأ في الشاشة: ' + esc(e.message) + '</div>')); }
    return ov;
  }
  function closeTop() { var ov = stack.pop(); if (ov && ov.parentNode) ov.parentNode.removeChild(ov); }
  function closeAll() { while (stack.length) { var ov = stack.pop(); if (ov && ov.parentNode) ov.parentNode.removeChild(ov); } }

  function nodes() {
    var out = [];
    (W.QASAS || []).forEach(function (s, i) {
      if (!s || !s.title) return;
      out.push({ kind: 'story', idx: i, title: s.title, text: String(s.body || '') });
    });
    var m = (W.SECMETA || {}).k || [];
    m.forEach(function (x) {
      if (!x) return;
      var nm = String(x[1] || '');
      if (/التاريخ|الغزوات|السيرة|الأنبياء|أهل بيت|الفتوحات/.test(nm)) out.push({ kind: 'sec', id: x[0], title: nm, text: ar(x[2]) + ' كارت' });
    });
    return out;
  }

  function openNode(n) {
    if (n.kind === 'story') {
      screen(n.title, function (b) {
        b.innerHTML = '<div class="socard"><div class="somid">قصة</div><div class="sotxt" style="white-space:pre-wrap">' + esc(n.text) + '</div></div>';
      });
      return;
    }
    var S = (W.MCQ_K || {})['cards_40'], SEC = W.SECTIONS || {}, pr = SEC['cards_40'] || [], cards = [];
    if (S && S.s && S.r) for (var i = 0; i < S.r.length; i++) {
      if (pr[i * 2] !== n.id) continue;
      var r = S.r[i];
      cards.push({ q: S.s[r[0]] || '', a: S.s[r[1]] || '' });
    }
    screen(n.title, function (b) {
      var box = el('<div class="socard"><div class="somid">' + esc(n.title) + ' · ' + ar(cards.length) + ' كارت</div><div id="c"></div></div>');
      b.appendChild(box);
      var h = '';
      cards.forEach(function (c, i) {
        h += '<div class="soitem" data-i="' + i + '"><div class="son"><b>' + esc(c.q) + '</b><div class="somuted">' + esc(c.a) + '</div></div></div>';
      });
      box.querySelector('#c').innerHTML = h || '<div class="soempty">مفيش كروت.</div>';
    });
  }

  function main() {
    var L = nodes();
    screen('الخط الزمني', function (body) {
      var wrap = el('<div class="socard"><div class="somid">الخط الزمني الكبير (' + ar(L.length) + ' محطة)</div>'
        + '<div class="somuted" style="margin-bottom:10px">المحطات مرتّبة زي ما هي في محتوى التطبيق. دوس أي محطة تفتحها.</div>'
        + '<div id="tl"></div></div>');
      body.appendChild(wrap);
      var tl = wrap.querySelector('#tl'), h = '';
      L.forEach(function (n, i) {
        h += '<div style="position:relative;padding:0 22px 14px 0;border-right:2px solid rgba(255,255,255,.18);margin-right:6px">'
          + '<span style="position:absolute;right:-7px;top:4px;width:12px;height:12px;border-radius:50%;background:#25d08c"></span>'
          + '<div class="soitem" data-i="' + i + '" style="margin:0"><div class="son"><b>' + esc(n.title) + '</b>'
          + '<span class="sotag">' + ar(i + 1) + '</span></div>'
          + '<div class="somuted">' + esc(String(n.text || '').slice(0, 90)) + (String(n.text || '').length > 90 ? '…' : '') + '</div></div></div>';
      });
      tl.innerHTML = h;
      Array.prototype.forEach.call(tl.querySelectorAll('[data-i]'), function (d) {
        d.onclick = function () { openNode(L[+d.getAttribute('data-i')]); };
      });
    });
  }

  if (!W.__FT_FEATURES) W.__FT_FEATURES = [];
  W.__FT_FEATURES.push({ key: 'timeline', title: 'الخط الزمني الكبير', sub: 'محطات من القصص والتاريخ', run: main });
})();
