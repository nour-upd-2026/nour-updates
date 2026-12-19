/* آية وحديث وقصة مربوطين: اللي له علاقة بالكارت من الآيات والأحاديث والقصص — أوفلاين. */
(function () {
  'use strict';
  var W = window;
  if (W.__NOOR_LINKEDITEMS__) return;
  W.__NOOR_LINKEDITEMS__ = 1;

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

  var KINDS = [
    { id: 'aya', name: 'آيات', words: ['آية', 'سورة', 'قال تعالي', 'قرآن'] },
    { id: 'hadith', name: 'أحاديث', words: ['حديث', 'النبي صلي', 'قال رسول', 'رواه'] },
    { id: 'qissa', name: 'قصص', words: ['قصة', 'كان', 'لما', 'حين'] }
  ];
  function words(t) {
    var w = norm(t).split(/\s+/), out = [], i;
    for (i = 0; i < w.length; i++) if (w[i].length >= 4) out.push(w[i]);
    return out;
  }
  function kindOf(t) {
    var i, j;
    for (i = 0; i < KINDS.length; i++) {
      for (j = 0; j < KINDS[i].words.length; j++) if (t.indexOf(norm(KINDS[i].words[j])) >= 0) return KINDS[i];
    }
    return null;
  }
  function main() {
    screen('آية وحديث وقصة مربوطين', function (v) {
      v.innerHTML = '';
      var all = allCards();
      if (!all.length) { v.appendChild(el('<div class="fthint">مفيش كروت متاحة في النسخة دي.</div>')); return; }
      v.appendChild(el('<div class="ftpill">' + ar(all.length) + ' كارت</div>'));
      v.appendChild(el('<div class="fthint">اختار كارت، ويوريك الآيات والأحاديث والقصص اللي ليها علاقة بيه.</div>'));
      var b = el('<button class="ftbtn">اختار كارت</button>');
      b.onclick = function () { show(all[Math.floor(Math.random() * all.length)], all); };
      v.appendChild(b);
    });
  }
  function show(card, all) {
    screen('آية وحديث وقصة مربوطين', function (v) {
      v.innerHTML = '';
      v.appendChild(el('<div class="ftq">' + esc(card.q) + '</div>'));
      v.appendChild(el('<div class="fta">' + esc(card.a) + '</div>'));
      var w = words(card.q + ' ' + card.a), i, j, groups = { aya: [], hadith: [], qissa: [] };
      for (i = 0; i < all.length; i++) {
        if (all[i].id === card.id) continue;
        var t = all[i].q + ' ' + all[i].a, tw = words(t), sc = 0;
        for (j = 0; j < w.length; j++) if (tw.indexOf(w[j]) >= 0) sc++;
        if (!sc) continue;
        var kd = kindOf(norm(t));
        if (kd) groups[kd.id].push(all[i]);
      }
      for (i = 0; i < KINDS.length; i++) {
        var list = groups[KINDS[i].id];
        v.appendChild(el('<div class="fthint">' + esc(KINDS[i].name) + ': ' + ar(list.length) + '</div>'));
        var box = el('<div class="ftlist"></div>');
        for (j = 0; j < list.length && j < 5; j++) {
          (function (c) {
            var row = el('<div class="ftrow"><div class="ftrowt">' + esc(c.q) + '</div></div>');
            row.onclick = function () { rerun(function () { show(c, all); }); };
            box.appendChild(row);
          })(list[j]);
        }
        if (!list.length) box.appendChild(el('<div class="fthint">مفيش في النسخة دي.</div>'));
        v.appendChild(box);
      }
    });
  }

  if (!W.__FT_FEATURES) W.__FT_FEATURES = [];
  W.__FT_FEATURES.push({ key: 'linkeditems', title: 'آية وحديث وقصة مربوطين', sub: '٣ أبواب', run: main });
})();
