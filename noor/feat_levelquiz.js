/* أسئلة بمستوى: أسئلة على ٣ مستويات — أوفلاين. */
(function () {
  'use strict';
  var W = window;
  if (W.__NOOR_LEVELQUIZ__) return;
  W.__NOOR_LEVELQUIZ__ = 1;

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
    screen('أسئلة بمستوى', function (v) {
      v.innerHTML = '';
      var all = allCards();
      if (!all.length) { v.appendChild(el('<div class="fthint">مفيش كروت متاحة في النسخة دي.</div>')); return; }
      v.appendChild(el('<div class="ftpill">' + ar(all.length) + ' كارت</div>'));
      v.appendChild(el('<div class="fthint">اختار مستوى، والأسئلة تتغير على حسب طول السؤال.</div>'));
      var levels = [
        { id: 1, name: 'مبتدئ — سؤال قصير', max: 40 },
        { id: 2, name: 'متوسط — سؤال متوسط', max: 80 },
        { id: 3, name: 'متقدم — سؤال طويل', max: 9999 }
      ];
      var box = el('<div class="ftlist"></div>');
      for (var i = 0; i < levels.length; i++) {
        (function (lv) {
          var n = 0, j;
          for (j = 0; j < all.length; j++) {
            var len = all[j].q.length;
            if (lv.id === 1 && len <= 40) n++;
            else if (lv.id === 2 && len > 40 && len <= 80) n++;
            else if (lv.id === 3 && len > 80) n++;
          }
          var row = el('<div class="ftrow"><div class="ftrowt">' + esc(lv.name) + '</div><div class="ftrows">' + ar(n) + ' سؤال</div></div>');
          row.onclick = function () { play(lv, all); };
          box.appendChild(row);
        })(levels[i]);
      }
      v.appendChild(box);
    });
  }
  function play(lv, all) {
    screen('أسئلة بمستوى', function (v) {
      v.innerHTML = '';
      var pool = [], i;
      for (i = 0; i < all.length; i++) {
        var len = all[i].q.length;
        if (lv.id === 1 && len <= 40) pool.push(all[i]);
        else if (lv.id === 2 && len > 40 && len <= 80) pool.push(all[i]);
        else if (lv.id === 3 && len > 80) pool.push(all[i]);
      }
      if (!pool.length) { v.appendChild(el('<div class="fthint">مفيش أسئلة في المستوى ده.</div>')); return; }
      var qs = pool.slice(0, 10), at = 0;
      var head = el('<div class="ftpill">' + esc(lv.name) + ' · سؤال ١ من ' + ar(qs.length) + '</div>');
      var box = el('<div class="ftbody-in"></div>');
      v.appendChild(head); v.appendChild(box);
      function draw() {
        box.innerHTML = '';
        box.appendChild(el('<div class="ftq">' + esc(qs[at].q) + '</div>'));
        var b = el('<button class="ftbtn">اعرض الإجابة</button>');
        b.onclick = function () { box.appendChild(el('<div class="fta">' + esc(qs[at].a) + '</div>')); };
        box.appendChild(b);
        var nb = el('<button class="ftbtn ghost">اللي بعده</button>');
        nb.onclick = function () {
          at++;
          if (at < qs.length) draw();
          else { box.innerHTML = ''; box.appendChild(el('<div class="ftq">خلص المستوى</div>')); }
        };
        box.appendChild(nb);
        head.textContent = lv.name + ' · سؤال ' + ar(at + 1) + ' من ' + ar(qs.length);
      }
      draw();
    });
  }

  if (!W.__FT_FEATURES) W.__FT_FEATURES = [];
  W.__FT_FEATURES.push({ key: 'levelquiz', title: 'أسئلة بمستوى', sub: 'مبتدئ ومتوسط ومتقدم', run: main });
})();
