/* مقارنة شخصين: مقارنة بين شخصيتين في الكروت — أوفلاين. */
(function () {
  'use strict';
  var W = window;
  if (W.__NOOR_COMPARE2PEOPLE__) return;
  W.__NOOR_COMPARE2PEOPLE__ = 1;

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

  var PEOPLE = ['ادم', 'نوح', 'ابراهيم', 'موسي', 'عيسي', 'يوسف', 'داود', 'سليمان', 'ايوب', 'يونس', 'زكريا', 'يحيي', 'مريم', 'هود', 'صالح', 'لوط', 'شعيب', 'هارون', 'اسماعيل', 'اسحاق', 'يعقوب', 'محمد', 'جبريل', 'ابليس', 'فرعون', 'قارون'];

  function countOf(name, all) {
    var i, n = 0, cards = [];
    for (i = 0; i < all.length; i++) {
      var t = norm(all[i].q) + ' ' + norm(all[i].a);
      if (t.indexOf(norm(name)) >= 0) { n++; cards.push(all[i]); }
    }
    return { n: n, cards: cards };
  }
  function main() {
    screen('مقارنة شخصين', function (v) {
      v.innerHTML = '';
      var all = allCards(), pick = [], i;
      v.appendChild(el('<div class="ftpill">اختار شخصيتين</div>'));
      v.appendChild(el('<div class="fthint">اختار أول شخصية، وبعدها التانية، وتشوف الفرق بينهم في الكروت.</div>'));
      var box = el('<div class="ftlist"></div>');
      for (i = 0; i < PEOPLE.length; i++) {
        (function (nm) {
          var row = el('<div class="ftrow"><div class="ftrowt">' + esc(nm) + '</div></div>');
          row.onclick = function () {
            if (pick.length >= 2) pick = [];
            pick.push(nm);
            if (pick.length === 2) rerun(function () { result(pick[0], pick[1], all); });
            else { row.style.opacity = '0.5'; row.querySelector('.ftrowt').textContent = nm + ' — مختار'; }
          };
          box.appendChild(row);
        })(PEOPLE[i]);
      }
      v.appendChild(box);
    });
  }
  function result(a, b, all) {
    screen('مقارنة شخصين', function (v) {
      v.innerHTML = '';
      var ca = countOf(a, all), cb = countOf(b, all);
      v.appendChild(el('<div class="ftpill">' + esc(a) + ' ' + ar(ca.n) + ' كارت · ' + esc(b) + ' ' + ar(cb.n) + ' كارت</div>'));
      var i, shared = 0;
      for (i = 0; i < ca.cards.length; i++) if (cb.cards.indexOf(ca.cards[i]) >= 0) shared++;
      v.appendChild(el('<div class="fthint">كروت مشتركة بينهم: ' + ar(shared) + '</div>'));
      v.appendChild(el('<div class="fthint">الفرق: ' + (ca.n === cb.n ? 'متساويين' : (ca.n > cb.n ? a + ' أكتر بـ ' + ar(ca.n - cb.n) : b + ' أكتر بـ ' + ar(cb.n - ca.n))) + '</div>'));
      var box = el('<div class="ftlist"></div>');
      for (i = 0; i < ca.cards.length && i < 6; i++) box.appendChild(el('<div class="ftrow"><div class="ftrowt">' + esc(ca.cards[i].q) + '</div></div>'));
      v.appendChild(el('<div class="fthint">من كروت ' + esc(a) + '</div>'));
      v.appendChild(box);
    });
  }

  if (!W.__FT_FEATURES) W.__FT_FEATURES = [];
  W.__FT_FEATURES.push({ key: 'compare2people', title: 'مقارنة شخصين', sub: 'فرق وعدد', run: main });
})();
