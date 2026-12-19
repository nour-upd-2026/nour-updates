/* شخصية مربوطة بمين: كل شخصية ومين مرتبط بيها — أوفلاين. */
(function () {
  'use strict';
  var W = window;
  if (W.__NOOR_PERSONLINKS__) return;
  W.__NOOR_PERSONLINKS__ = 1;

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

  var PEOPLE = ['ادم', 'نوح', 'ابراهيم', 'موسي', 'عيسي', 'يوسف', 'داود', 'سليمان', 'ايوب', 'يونس', 'زكريا', 'يحيي', 'مريم', 'هود', 'صالح', 'لوط', 'شعيب', 'هارون', 'اسماعيل', 'اسحاق', 'يعقوب', 'محمد', 'جبريل', 'ابليس', 'فرعون', 'قارون', 'نمرود'];
  function main() {
    screen('شخصية مربوطة بمين', function (v) {
      v.innerHTML = '';
      var all = allCards();
      var found = [], i, j;
      for (i = 0; i < PEOPLE.length; i++) {
        var n = 0;
        for (j = 0; j < all.length; j++) {
          var t = norm(all[j].q) + ' ' + norm(all[j].a);
          if (t.indexOf(norm(PEOPLE[i])) >= 0) n++;
        }
        if (n) found.push({ name: PEOPLE[i], n: n });
      }
      found.sort(function (a, b) { return b.n - a.n; });
      v.appendChild(el('<div class="ftpill">' + ar(found.length) + ' شخصية ظاهرة في الكروت</div>'));
      var box = el('<div class="ftlist"></div>');
      for (i = 0; i < found.length; i++) {
        (function (p) {
          var row = el('<div class="ftrow"><div class="ftrowt">' + esc(p.name) + '</div><div class="ftrows">' + ar(p.n) + ' كارت</div></div>');
          row.onclick = function () { show(p, all); };
          box.appendChild(row);
        })(found[i]);
      }
      if (!found.length) box.appendChild(el('<div class="fthint">مفيش أسماء ظاهرة في النسخة دي.</div>'));
      v.appendChild(box);
    });
  }
  function show(p, all) {
    screen('شخصية مربوطة بمين', function (v) {
      v.innerHTML = '';
      v.appendChild(el('<div class="ftpill">' + esc(p.name) + ' — ' + ar(p.n) + ' كارت</div>'));
      var i, j, links = [], cards = [];
      for (i = 0; i < all.length; i++) {
        var t = norm(all[i].q) + ' ' + norm(all[i].a);
        if (t.indexOf(norm(p.name)) < 0) continue;
        cards.push(all[i]);
        for (j = 0; j < PEOPLE.length; j++) {
          if (PEOPLE[j] === p.name) continue;
          if (t.indexOf(norm(PEOPLE[j])) >= 0) links.push(PEOPLE[j]);
        }
      }
      var cnt = {};
      for (i = 0; i < links.length; i++) cnt[links[i]] = (cnt[links[i]] || 0) + 1;
      var arr = [];
      for (var k in cnt) if (cnt.hasOwnProperty(k)) arr.push({ name: k, n: cnt[k] });
      arr.sort(function (a, b) { return b.n - a.n; });
      v.appendChild(el('<div class="fthint">مرتبط بـ: ' + (arr.length ? arr.slice(0, 5).map(function (x) { return x.name; }).join('، ') : 'مفيش') + '</div>'));
      var box = el('<div class="ftlist"></div>');
      for (i = 0; i < cards.length && i < 40; i++) box.appendChild(el('<div class="ftrow"><div class="ftrowt">' + esc(cards[i].q) + '</div><div class="ftrows">' + esc(cards[i].a) + '</div></div>'));
      v.appendChild(box);
    });
  }

  if (!W.__FT_FEATURES) W.__FT_FEATURES = [];
  W.__FT_FEATURES.push({ key: 'personlinks', title: 'شخصية مربوطة بمين', sub: 'روابط الأسماء', run: main });
})();
