/* اقرا على قد وقتك: قراءة على قدر الوقت المتاح — أوفلاين. */
(function () {
  'use strict';
  var W = window;
  if (W.__NOOR_TIMEREAD__) return;
  W.__NOOR_TIMEREAD__ = 1;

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

  function jget(k, d) { try { var v = W.localStorage.getItem(k); return (v === null || v === undefined) ? d : JSON.parse(v); } catch (e) { return d; } }
  function jset(k, v) { try { W.localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  var KEY = 'feat.timeread';
  function main() {
    screen('اقرا على قد وقتك', function (v) {
      v.innerHTML = '';
      var all = allCards();
      var s = jget(KEY, { mins: 5 });
      if (!s || typeof s !== 'object') s = { mins: 5 };
      v.appendChild(el('<div class="ftpill">' + ar(all.length) + ' كارت</div>'));
      v.appendChild(el('<div class="fthint">اختار الوقت اللي معاك، والتطبيق يقولك تقرا كام كارت ويمشيك فيهم.</div>'));
      var opts = [5, 10, 15, 30];
      var box = el('<div class="ftlist"></div>');
      for (var i = 0; i < opts.length; i++) {
        (function (m) {
          var row = el('<div class="ftrow"><div class="ftrowt">' + ar(m) + ' دقيقة — حوالي ' + ar(m * 2) + ' كارت' + (s.mins === m ? ' (آخر اختيار)' : '') + '</div></div>');
          row.onclick = function () { jset(KEY, { mins: m }); rerun(function () { read(m, all); }); };
          box.appendChild(row);
        })(opts[i]);
      }
      v.appendChild(box);
    });
  }
  function read(mins, all) {
    screen('اقرا على قد وقتك', function (v) {
      v.innerHTML = '';
      var n = Math.min(mins * 2, all.length), at = 0;
      var start = Math.floor(Math.random() * Math.max(1, all.length - n));
      var head = el('<div class="ftpill">كارت ١ من ' + ar(n) + ' · ' + ar(mins) + ' دقيقة</div>');
      var box = el('<div class="ftbody-in"></div>');
      v.appendChild(head); v.appendChild(box);
      function draw() {
        box.innerHTML = '';
        var c = all[start + at];
        box.appendChild(el('<div class="fthint">' + esc(c.sec) + '</div>'));
        box.appendChild(el('<div class="ftq">' + esc(c.q) + '</div>'));
        box.appendChild(el('<div class="fta">' + esc(c.a) + '</div>'));
        head.textContent = 'كارت ' + ar(at + 1) + ' من ' + ar(n) + ' · ' + ar(mins) + ' دقيقة';
      }
      var nb = el('<button class="ftbtn">اللي بعده</button>');
      nb.onclick = function () {
        if (at < n - 1) { at++; draw(); }
        else { head.textContent = 'خلصت ' + ar(n) + ' كارت'; }
      };
      v.appendChild(nb);
      draw();
    });
  }

  if (!W.__FT_FEATURES) W.__FT_FEATURES = [];
  W.__FT_FEATURES.push({ key: 'timeread', title: 'اقرا على قد وقتك', sub: '٥ أو ١٠ أو ١٥ أو ٣٠ دقيقة', run: main });
})();
