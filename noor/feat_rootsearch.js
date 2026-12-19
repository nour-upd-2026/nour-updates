/* بحث بجذر الكلمة: بحث يشيل السوابق واللواحق — أوفلاين. */
(function () {
  'use strict';
  var W = window;
  if (W.__NOOR_ROOTSEARCH__) return;
  W.__NOOR_ROOTSEARCH__ = 1;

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

  var PRE = ['وال', 'بال', 'كال', 'فال', 'ال', 'و', 'ب', 'ك', 'ف', 'ل'];
  var SUF = ['اتهم', 'اتها', 'ونهم', 'انهم', 'يهم', 'هما', 'هم', 'ها', 'كم', 'نا', 'ات', 'ون', 'ين', 'ان', 'ه', 'ي'];
  function stem(w) {
    var i, changed = true, guard = 0;
    while (changed && guard < 4) {
      changed = false; guard++;
      for (i = 0; i < PRE.length; i++) if (w.length > PRE[i].length + 2 && w.indexOf(PRE[i]) === 0) { w = w.slice(PRE[i].length); changed = true; break; }
      for (i = 0; i < SUF.length; i++) if (w.length > SUF[i].length + 2 && w.slice(-SUF[i].length) === SUF[i]) { w = w.slice(0, -SUF[i].length); changed = true; break; }
    }
    return w;
  }
  function main() {
    screen('بحث بجذر الكلمة', function (v) {
      v.innerHTML = '';
      var all = allCards();
      v.appendChild(el('<div class="ftpill">' + ar(all.length) + ' كارت</div>'));
      v.appendChild(el('<div class="fthint">اكتب الكلمة زي ما هي، والبحث يشيل السوابق واللواحق ويدور على الجذر.</div>'));
      var inp = el('<input class="ftin" type="text" placeholder="اكتب الكلمة" />');
      v.appendChild(inp);
      var box = el('<div class="ftlist"></div>');
      v.appendChild(box);
      function draw(q) {
        box.innerHTML = '';
        var nq = norm(q);
        if (!nq) { box.appendChild(el('<div class="fthint">اكتب حاجة الأول.</div>')); return; }
        var root = stem(nq), n = 0, i;
        if (root.length < 2) root = nq;
        box.appendChild(el('<div class="fthint">الجذر اللي بيدور عليه: ' + esc(root) + '</div>'));
        for (i = 0; i < all.length && n < 60; i++) {
          var words = (norm(all[i].q) + ' ' + norm(all[i].a)).split(/\s+/), j, ok = false;
          for (j = 0; j < words.length; j++) {
            if (!words[j]) continue;
            if (stem(words[j]) === root || words[j].indexOf(root) === 0) { ok = true; break; }
          }
          if (!ok) continue;
          n++;
          (function (c) {
            box.appendChild(el('<div class="ftrow"><div class="ftrowt">' + esc(c.q) + '</div><div class="ftrows">' + esc(c.a) + '</div></div>'));
          })(all[i]);
        }
        if (!n) box.appendChild(el('<div class="fthint">مفيش كروت بالجذر ده.</div>'));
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
  W.__FT_FEATURES.push({ key: 'rootsearch', title: 'بحث بجذر الكلمة', sub: 'الجذر بدل الكلمة', run: main });
})();
