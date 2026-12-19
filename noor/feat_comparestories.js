/* مقارنة قصتين: مقارنة بين قسمين أو قصتين — أوفلاين. */
(function () {
  'use strict';
  var W = window;
  if (W.__NOOR_COMPARESTORIES__) return;
  W.__NOOR_COMPARESTORIES__ = 1;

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

  function sections(all) {
    var map = {}, out = [], i;
    for (i = 0; i < all.length; i++) {
      var s = all[i].sec;
      if (!s || s === 'بدون قسم') continue;
      if (!map[s]) { map[s] = 0; out.push(s); }
      map[s]++;
    }
    out.sort();
    return { names: out, count: map };
  }
  function words(t) {
    var w = norm(t).split(/\s+/), out = [], i;
    for (i = 0; i < w.length; i++) if (w[i].length >= 4) out.push(w[i]);
    return out;
  }
  function main() {
    screen('مقارنة قصتين', function (v) {
      v.innerHTML = '';
      var all = allCards(), sec = sections(all), pick = [], i;
      v.appendChild(el('<div class="ftpill">' + ar(sec.names.length) + ' قسم</div>'));
      v.appendChild(el('<div class="fthint">اختار قسمين وتشوف الفرق بينهم في عدد الكروت والكلام المشترك.</div>'));
      var box = el('<div class="ftlist"></div>');
      for (i = 0; i < sec.names.length && i < 60; i++) {
        (function (nm) {
          var row = el('<div class="ftrow"><div class="ftrowt">' + esc(nm) + '</div><div class="ftrows">' + ar(sec.count[nm]) + ' كارت</div></div>');
          row.onclick = function () {
            if (pick.length >= 2) pick = [];
            pick.push(nm);
            if (pick.length === 2) rerun(function () { result(pick[0], pick[1], all); });
            else { row.style.opacity = '0.5'; row.querySelector('.ftrowt').textContent = nm + ' — مختار'; }
          };
          box.appendChild(row);
        })(sec.names[i]);
      }
      v.appendChild(box);
    });
  }
  function result(a, b, all) {
    screen('مقارنة قصتين', function (v) {
      v.innerHTML = '';
      var ca = [], cb = [], i, j;
      for (i = 0; i < all.length; i++) {
        if (all[i].sec === a) ca.push(all[i]);
        if (all[i].sec === b) cb.push(all[i]);
      }
      v.appendChild(el('<div class="ftpill">' + esc(a) + ' ' + ar(ca.length) + ' · ' + esc(b) + ' ' + ar(cb.length) + '</div>'));
      var wa = {}, wb = {}, k;
      for (i = 0; i < ca.length; i++) { var w1 = words(ca[i].q + ' ' + ca[i].a); for (j = 0; j < w1.length; j++) wa[w1[j]] = 1; }
      for (i = 0; i < cb.length; i++) { var w2 = words(cb[i].q + ' ' + cb[i].a); for (j = 0; j < w2.length; j++) wb[w2[j]] = 1; }
      var shared = [];
      for (k in wa) if (wa.hasOwnProperty(k) && wb[k]) shared.push(k);
      v.appendChild(el('<div class="fthint">كلام مشترك: ' + (shared.length ? shared.slice(0, 8).join('، ') : 'مفيش') + '</div>'));
      v.appendChild(el('<div class="fthint">الفرق: ' + ar(Math.abs(ca.length - cb.length)) + ' كارت لصالح ' + esc(ca.length >= cb.length ? a : b) + '</div>'));
    });
  }

  if (!W.__FT_FEATURES) W.__FT_FEATURES = [];
  W.__FT_FEATURES.push({ key: 'comparestories', title: 'مقارنة قصتين', sub: 'عدد وكلام مشترك', run: main });
})();
