/* ملخص ٥ سطور: ملخص أي قسم في خمس سطور — أوفلاين. */
(function () {
  'use strict';
  var W = window;
  if (W.__NOOR_SUMMARY5__) return;
  W.__NOOR_SUMMARY5__ = 1;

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

  function main() {
    screen('ملخص ٥ سطور', function (v) {
      v.innerHTML = '';
      var all = allCards(), map = {}, names = [], i;
      for (i = 0; i < all.length; i++) {
        var s = all[i].sec;
        if (!s || s === 'بدون قسم') continue;
        if (!map[s]) { map[s] = 0; names.push(s); }
        map[s]++;
      }
      names.sort();
      v.appendChild(el('<div class="ftpill">' + ar(names.length) + ' قسم</div>'));
      v.appendChild(el('<div class="fthint">اختار قسم، ويطلعلك ملخصه في خمس سطور بس.</div>'));
      var box = el('<div class="ftlist"></div>');
      for (i = 0; i < names.length && i < 60; i++) {
        (function (nm) {
          var row = el('<div class="ftrow"><div class="ftrowt">' + esc(nm) + '</div><div class="ftrows">' + ar(map[nm]) + ' كارت</div></div>');
          row.onclick = function () { summary(nm, all); };
          box.appendChild(row);
        })(names[i]);
      }
      v.appendChild(box);
    });
  }
  function summary(name, all) {
    screen('ملخص ٥ سطور', function (v) {
      v.innerHTML = '';
      var cards = [], i, longest = null, shortest = null;
      for (i = 0; i < all.length; i++) if (all[i].sec === name) cards.push(all[i]);
      for (i = 0; i < cards.length; i++) {
        if (!longest || cards[i].a.length > longest.a.length) longest = cards[i];
        if (!shortest || cards[i].a.length < shortest.a.length) shortest = cards[i];
      }
      v.appendChild(el('<div class="ftq">' + esc(name) + '</div>'));
      var lines = el('<div class="ftlist"></div>');
      lines.appendChild(el('<div class="ftrow"><div class="ftrowt">١) عدد الكروت: ' + ar(cards.length) + '</div></div>'));
      if (cards.length) {
        lines.appendChild(el('<div class="ftrow"><div class="ftrowt">٢) أول كارت: ' + esc(cards[0].q) + '</div></div>'));
        lines.appendChild(el('<div class="ftrow"><div class="ftrowt">٣) أطول إجابة: ' + esc(longest.a) + '</div></div>'));
        lines.appendChild(el('<div class="ftrow"><div class="ftrowt">٤) أقصر إجابة: ' + esc(shortest.a) + '</div></div>'));
        var w = {}, list = [], j;
        for (i = 0; i < cards.length && i < 60; i++) {
          var parts = norm(cards[i].q).split(/\s+/);
          for (j = 0; j < parts.length; j++) {
            if (parts[j].length < 4) continue;
            w[parts[j]] = (w[parts[j]] || 0) + 1;
          }
        }
        for (var k in w) if (w.hasOwnProperty(k)) list.push({ w: k, n: w[k] });
        list.sort(function (a, b) { return b.n - a.n; });
        lines.appendChild(el('<div class="ftrow"><div class="ftrowt">٥) أكتر كلمة: ' + esc(list.length ? list[0].w : 'مفيش') + '</div></div>'));
      } else {
        lines.appendChild(el('<div class="ftrow"><div class="ftrowt">مفيش كروت في القسم ده.</div></div>'));
      }
      v.appendChild(lines);
    });
  }

  if (!W.__FT_FEATURES) W.__FT_FEATURES = [];
  W.__FT_FEATURES.push({ key: 'summary5', title: 'ملخص ٥ سطور', sub: 'أرقام وأطول وأقصر', run: main });
})();
