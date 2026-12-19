/* بحث بالغلط: بحث بيتسامح مع الأخطاء — أوفلاين. */
(function () {
  'use strict';
  var W = window;
  if (W.__NOOR_FUZZYSEARCH__) return;
  W.__NOOR_FUZZYSEARCH__ = 1;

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

  function close(a, b) {
    var i, j, m = a.length, n = b.length;
    if (Math.abs(m - n) > 2) return false;
    var d = [];
    for (i = 0; i <= m; i++) { d[i] = [i]; }
    for (j = 0; j <= n; j++) { d[0][j] = j; }
    for (i = 1; i <= m; i++) for (j = 1; j <= n; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1));
    }
    return d[m][n] <= 2;
  }
  function hit(card, q) {
    var nq = norm(q), t = norm(card.q) + ' ' + norm(card.a);
    if (!nq) return false;
    if (t.indexOf(nq) >= 0) return true;
    var words = t.split(/\s+/), i;
    for (i = 0; i < words.length; i++) if (words[i] && close(words[i], nq)) return true;
    return false;
  }
  function main() {
    screen('بحث بالغلط', function (v) {
      v.innerHTML = '';
      var all = allCards();
      v.appendChild(el('<div class="ftpill">' + ar(all.length) + ' كارت</div>'));
      v.appendChild(el('<div class="fthint">اكتب الكلمة ولو فيها غلطة، والبحث هيلاقيها لو فرقها حرفين.</div>'));
      var inp = el('<input class="ftin" type="text" placeholder="اكتب الكلمة" />');
      v.appendChild(inp);
      var box = el('<div class="ftlist"></div>');
      v.appendChild(box);
      function draw(q) {
        box.innerHTML = '';
        if (!q) { box.appendChild(el('<div class="fthint">اكتب حاجة الأول.</div>')); return; }
        var n = 0, i;
        for (i = 0; i < all.length && n < 60; i++) {
          if (!hit(all[i], q)) continue;
          n++;
          (function (c) {
            var row = el('<div class="ftrow"><div class="ftrowt">' + esc(c.q) + '</div><div class="ftrows">' + esc(c.a) + '</div></div>');
            box.appendChild(row);
          })(all[i]);
        }
        if (!n) box.appendChild(el('<div class="fthint">مفيش نتايج قريبة من الكلمة دي.</div>'));
        else box.insertBefore(el('<div class="fthint">لاقيت ' + ar(n) + ' كارت قريب</div>'), box.firstChild);
      }
      var t = null;
      inp.oninput = function () {
        var q = String(inp.value || '').trim();
        if (t) clearTimeout(t);
        t = setTimeout(function () { draw(q); }, 250);
      };
      draw('');
    });
  }

  if (!W.__FT_FEATURES) W.__FT_FEATURES = [];
  W.__FT_FEATURES.push({ key: 'fuzzysearch', title: 'بحث بالغلط', sub: 'فرق حرفين مسموح', run: main });
})();
