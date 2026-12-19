/* فلتر البحث: بحث مع فلتر نبي وملاك وآية وحديث ودعاء وقصة — أوفلاين. */
(function () {
  'use strict';
  var W = window;
  if (W.__NOOR_SEARCHFILTER__) return;
  W.__NOOR_SEARCHFILTER__ = 1;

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

  var CATS = [
    { id: 'nabi', name: 'نبي', words: ['نبي', 'رسول', 'موسي', 'عيسي', 'ابراهيم', 'نوح', 'يوسف', 'داود', 'سليمان', 'محمد'] },
    { id: 'malak', name: 'ملاك', words: ['ملاك', 'جبريل', 'ميكائيل', 'اسرافيل', 'ملك الموت'] },
    { id: 'aya', name: 'آية', words: ['آية', 'سورة', 'قال تعالي', 'قرآن'] },
    { id: 'hadith', name: 'حديث', words: ['حديث', 'النبي صلي', 'قال رسول', 'رواه'] },
    { id: 'dua', name: 'دعاء', words: ['دعاء', 'اللهم', 'ربي', 'ادع'] },
    { id: 'qissa', name: 'قصة', words: ['قصة', 'كان', 'لما', 'حين'] }
  ];
  function main() {
    screen('فلتر البحث', function (v) {
      v.innerHTML = '';
      var all = allCards();
      var cur = { q: '', cat: '' };
      v.appendChild(el('<div class="ftpill">' + ar(all.length) + ' كارت</div>'));
      var inp = el('<input class="ftin" type="text" placeholder="اكتب كلمة" />');
      v.appendChild(inp);
      var chips = el('<div class="ftlist"></div>');
      v.appendChild(chips);
      var box = el('<div class="ftlist"></div>');
      v.appendChild(box);
      function drawChips() {
        chips.innerHTML = '';
        var allBtn = el('<div class="ftrow"><div class="ftrowt">كل الأقسام' + (cur.cat === '' ? ' — مختار' : '') + '</div></div>');
        allBtn.onclick = function () { cur.cat = ''; drawChips(); draw(); };
        chips.appendChild(allBtn);
        for (var i = 0; i < CATS.length; i++) {
          (function (c) {
            var row = el('<div class="ftrow"><div class="ftrowt">' + esc(c.name) + (cur.cat === c.id ? ' — مختار' : '') + '</div></div>');
            row.onclick = function () { cur.cat = c.id; drawChips(); draw(); };
            chips.appendChild(row);
          })(CATS[i]);
        }
      }
      function draw() {
        box.innerHTML = '';
        var nq = norm(cur.q), cat = null, i, j;
        for (i = 0; i < CATS.length; i++) if (CATS[i].id === cur.cat) cat = CATS[i];
        if (!nq && !cat) { box.appendChild(el('<div class="fthint">اكتب كلمة أو اختار قسم.</div>')); return; }
        var n = 0;
        for (i = 0; i < all.length && n < 60; i++) {
          var t = norm(all[i].q) + ' ' + norm(all[i].a);
          if (nq && t.indexOf(nq) < 0) continue;
          if (cat) {
            var okc = false;
            for (j = 0; j < cat.words.length; j++) if (t.indexOf(norm(cat.words[j])) >= 0) { okc = true; break; }
            if (!okc) continue;
          }
          n++;
          (function (c) {
            box.appendChild(el('<div class="ftrow"><div class="ftrowt">' + esc(c.q) + '</div><div class="ftrows">' + esc(c.sec) + '</div></div>'));
          })(all[i]);
        }
        box.insertBefore(el('<div class="fthint">النتايج: ' + ar(n) + '</div>'), box.firstChild);
        if (!n) box.appendChild(el('<div class="fthint">مفيش نتايج.</div>'));
      }
      var t = null;
      inp.oninput = function () { cur.q = String(inp.value || '').trim(); if (t) clearTimeout(t); t = setTimeout(draw, 250); };
      drawChips();
      draw();
    });
  }

  if (!W.__FT_FEATURES) W.__FT_FEATURES = [];
  W.__FT_FEATURES.push({ key: 'searchfilter', title: 'فلتر البحث', sub: 'فلتر بالباب', run: main });
})();
