/* feat_content_edu5.js — حزمة محتوى وتعليم ٥ (٧ مميزات، أوفلاين بالكامل)
   شغالة على بيانات التطبيق: QTEXT, MUSHAF_PAGES, SURA_NAMES, JUZ30, QROOTS.meta, QASAS, DAIF, SHORT_K, TRANS, ADHKAR, CLIPS.
   ملف مستقل: ما بيلمسش app.js. بيسجل نفسه في __FT_FEATURES. */
(function (W) {
  'use strict';

  var stack = [];
  function jget(k, d) { try { var v = W.localStorage.getItem('feat.' + k); return (v === null || v === undefined) ? d : JSON.parse(v); } catch (e) { return d; } }
  function jset(k, v) { try { W.localStorage.setItem('feat.' + k, JSON.stringify(v)); } catch (e) {} }
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ar(n) { try { return Number(n).toLocaleString('ar-EG'); } catch (e) { return String(n); } }
  function el(h) { var d = document.createElement('div'); d.innerHTML = String(h).trim(); return d.firstChild; }
  function norm(s) {
    return String(s === undefined || s === null ? '' : s)
      .replace(/[\u064B-\u0652\u0670\u06D6-\u06ED\u0640]/g, '').replace(/\u0671/g, 'ا')
      .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي')
      .replace(/\s+/g, ' ').trim();
  }
  function fscreen(title, build) {
    var ov = el('<div class="ftov"></div>');
    var bar = el('<div class="ftbar"><button class="ftback" aria-label="رجوع">\u2039</button><div class="fttitle">' + esc(title) + '</div><button class="ftx" aria-label="قفل">\u00D7</button></div>');
    var body = el('<div class="ftbody"></div>');
    try {
      ov.style.width = '100%'; ov.style.maxWidth = '100vw'; ov.style.boxSizing = 'border-box';
      body.style.minWidth = '0'; body.style.maxWidth = '100%'; body.style.boxSizing = 'border-box';
      bar.style.minWidth = '0';
    } catch (e) {}
    ov.appendChild(bar); ov.appendChild(body);
    document.body.appendChild(ov); stack.push(ov);
    bar.querySelector('.ftback').onclick = function () { fclose(); };
    bar.querySelector('.ftx').onclick = function () { closeAll(); };
    try { build(body, ov); } catch (e) { body.appendChild(el('<div class="fthint">حصل خطأ في الشاشة: ' + esc(e.message) + '</div>')); }
    return ov;
  }
  function fclose() { var ov = stack.pop(); if (ov && ov.parentNode) ov.parentNode.removeChild(ov); }
  function closeAll() { while (stack.length) fclose(); }
  function searchBar(ph, onInput) {
    var i = el('<input class="ftinp" placeholder="' + esc(ph) + '" style="width:100%;padding:10px;border-radius:10px;border:1px solid #2a4a3a;background:#0f1a15;color:#eaf7f0;margin-bottom:8px">');
    i.oninput = function () { onInput(String(i.value || '').trim()); };
    return i;
  }
  function suraName(i) { var S = W.SURA_NAMES || []; return S[i - 1] || ('سورة ' + ar(i)); }
  function text() { return (W.QTEXT && W.QTEXT.s) ? W.QTEXT.s : []; }
  function pages() { return W.MUSHAF_PAGES || []; }
  function juz() { return W.JUZ30 || []; }

  /* ================= ١) بحث شامل ================= */
  var F1 = { key: 'ce5_search', title: 'بحث شامل — كل المحتوى', sub: 'دوّر في كل محتوى التطبيق', run: function () {
    var idx = null;
    function build() {
      var out = [];
      (W.QASAS || []).forEach(function (c) { out.push({ src: 'قصص', t: c.title, b: c.body }); });
      (W.DAIF || []).forEach(function (d) { out.push({ src: 'أحاديث', t: d.text, b: (d.reason || '') + ' ' + (d.alternative || '') }); });
      var sk = W.SHORT_K || {};
      Object.keys(sk).forEach(function (k) { out.push({ src: 'سؤال وجواب', t: k, b: sk[k] }); });
      var T = W.TRANS || {};
      Object.keys(T).forEach(function (k) { var v = T[k] || {}; if (v.fa) out.push({ src: 'أسئلة', t: v.ta || k, b: v.fa }); });
      (W.ADHKAR || []).forEach(function (a) { out.push({ src: 'أذكار', t: a.g || 'ذكر', b: a.t }); });
      var H = W.__HAD || {};
      Object.keys(H).forEach(function (k) { (H[k] || []).forEach(function (h) { out.push({ src: 'حديث', t: h.s || 'حديث', b: h.t }); }); });
      (W.RUQYA || []).forEach(function (r) { out.push({ src: 'رقية', t: r.title, b: r.text }); });
      return out;
    }
    fscreen('بحث شامل', function (v) {
      v.appendChild(el('<div class="fthint">دوّر في القصص والأحاديث والأذكار والأسئلة والرقية في مكان واحد.</div>'));
      var box = el('<div></div>');
      v.appendChild(searchBar('اكتب كلمة…', draw));
      v.appendChild(box);
      function draw(q) {
        box.innerHTML = '';
        var nq = norm(q);
        if (!nq) { box.appendChild(el('<div class="fthint">اكتب كلمة عشان تبدأ البحث.</div>')); return; }
        if (!idx) idx = build();
        var n = 0;
        for (var i = 0; i < idx.length && n < 60; i++) {
          var it = idx[i];
          if (norm(it.t + ' ' + it.b).indexOf(nq) < 0) continue;
          n++;
          (function (item) {
            var r = el('<div class="ftrow" style="cursor:pointer"><span class="fthint" style="display:inline">[' + esc(item.src) + ']</span> ' + esc(String(item.t).slice(0, 70)) + '</div>');
            r.onclick = function () {
              fscreen(item.src, function (b) {
                b.appendChild(el('<div class="ftcard"><div class="ftq" style="font-size:16px">' + esc(item.t) + '</div>' +
                  '<div class="fta" style="font-size:15px;line-height:2;white-space:pre-wrap;margin-top:6px">' + esc(item.b) + '</div></div>'));
              });
            };
            box.appendChild(r);
          })(it);
        }
        if (!n) box.appendChild(el('<div class="fthint">مفيش نتيجة للكلمة دي.</div>'));
        else if (n >= 60) box.appendChild(el('<div class="fthint">أول ٦٠ نتيجة بس. زوّد حروف الكلمة.</div>'));
      }
      draw('');
    });
  } };

  /* ================= ٢) مسبحة الأذكار ================= */
  var F2 = { key: 'ce5_tasbih', title: 'مسبحة الأذكار', sub: 'عدّاد لكل ذكر', run: function () {
    var A = W.ADHKAR || [];
    fscreen('مسبحة الأذكار', function (v) {
      if (!A.length) { v.appendChild(el('<div class="fthint">ملف الأذكار مش محمّل (data/adhkar.js).</div>')); return; }
      var groups = [];
      A.forEach(function (a) { if (groups.indexOf(a.g) < 0) groups.push(a.g); });
      var g = jget('ce5.tasbih.g', groups[0]) || groups[0];
      var sel = el('<select class="ftinp" style="width:100%;padding:10px;border-radius:10px;background:#0f1a15;color:#eaf7f0;border:1px solid #2a4a3a;margin-bottom:8px"></select>');
      groups.forEach(function (x) { var o = el('<option>' + esc(x) + '</option>'); if (x === g) o.selected = true; sel.appendChild(o); });
      v.appendChild(sel);
      var body = el('<div></div>');
      v.appendChild(body);
      sel.onchange = function () { g = sel.value; jset('ce5.tasbih.g', g); draw(); };
      draw();
      function draw() {
        body.innerHTML = '';
        var cnt = jget('ce5.tasbih.cnt', {}) || {};
        A.forEach(function (a, i) {
          if (a.g !== g) return;
          var key = g + '#' + i;
          var target = +a.c || 1;
          var card = el('<div class="ftcard"><div class="fta" style="font-size:17px;line-height:2.1">' + esc(a.t) + '</div></div>');
          var b = el('<button class="ftbtn" style="width:100%;margin-bottom:8px">عدّيت (' + ar(cnt[key] || 0) + ' / ' + ar(target) + ')</button>');
          b.onclick = function () {
            cnt[key] = (cnt[key] || 0) + 1;
            if (cnt[key] >= target) { b.textContent = '✓ خلص (' + ar(target) + ')'; b.style.background = '#25d08c'; b.style.color = '#04120b'; }
            else b.textContent = 'عدّيت (' + ar(cnt[key]) + ' / ' + ar(target) + ')';
            jset('ce5.tasbih.cnt', cnt);
          };
          card.appendChild(b);
          body.appendChild(card);
        });
        var reset = el('<button class="ftbtn" style="width:100%;margin-bottom:30px">صفّر العدّاد</button>');
        reset.onclick = function () { var c = jget('ce5.tasbih.cnt', {}) || {}; Object.keys(c).forEach(function (k) { if (k.indexOf(g + '#') === 0) delete c[k]; }); jset('ce5.tasbih.cnt', c); draw(); };
        body.appendChild(reset);
      }
    });
  } };

  /* ================= ٣) خطة ختم القرآن ================= */
  var F3 = { key: 'ce5_khatma', title: 'خطة ختم القرآن', sub: 'اختار المدة والباقي علينا', run: function () {
    var P = pages();
    fscreen('خطة ختم القرآن', function (v) {
      if (!P.length) { v.appendChild(el('<div class="fthint">ملف الصفحات مش محمّل (data/mushaf_pages.js).</div>')); return; }
      var total = P.length;
      var days = jget('ce5.khatma.days', 30) || 30;
      var done = jget('ce5.khatma.done', []) || [];
      v.appendChild(el('<div class="fthint">' + ar(total) + ' صفحة. اختر المدة، وكل يوم بيطلع لك صفحة البداية والنهاية.</div>'));
      var sel = el('<select class="ftinp" style="width:100%;padding:10px;border-radius:10px;background:#0f1a15;color:#eaf7f0;border:1px solid #2a4a3a;margin-bottom:8px"></select>');
      [7, 15, 30, 60, 90, 180].forEach(function (d) { var o = el('<option>' + ar(d) + ' يوم</option>'); if (d === days) o.selected = true; sel.appendChild(o); });
      sel.onchange = function () { days = +sel.value; jset('ce5.khatma.days', days); done = []; jset('ce5.khatma.done', done); draw(); };
      v.appendChild(sel);
      var box = el('<div></div>');
      v.appendChild(box);
      draw();
      function draw() {
        box.innerHTML = '';
        var per = Math.ceil(total / days);
        box.appendChild(el('<div class="fthint">حوالي ' + ar(per) + ' صفحة في اليوم · خلصت ' + ar(done.length) + ' من ' + ar(days) + '</div>'));
        for (var d = 1; d <= days; d++) {
          var from = Math.floor((d - 1) * total / days) + 1, to = Math.floor(d * total / days);
          if (from > total) break;
          (function (day, f, t) {
            var isDone = done.indexOf(day) >= 0;
            var c = el('<div class="ftcard" style="cursor:pointer"><div class="ftq" style="font-size:15px">اليوم ' + ar(day) + (isDone ? ' ✓' : '') + '</div>' +
              '<div class="fta" style="color:#eaf7f0;font-size:15px;line-height:1.9">صفحة ' + ar(f) + ' → ' + ar(t) + '</div>' +
              '<div class="fthint">' + esc(suraName((P[f - 1] || {}).s || 1)) + ' … ' + esc(suraName((P[t - 1] || {}).s || 1)) + '</div></div>');
            c.onclick = function () {
              var i = done.indexOf(day);
              if (i >= 0) done.splice(i, 1); else done.push(day);
              jset('ce5.khatma.done', done);
              c.querySelector('.ftq').textContent = 'اليوم ' + ar(day) + (done.indexOf(day) >= 0 ? ' ✓' : '');
            };
            box.appendChild(c);
          })(d, from, to);
        }
        box.appendChild(el('<div style="height:30px"></div>'));
      }
    });
  } };

  /* ================= ٤) خطة حفظ ================= */
  var F4 = { key: 'ce5_hifz', title: 'خطة حفظ', sub: 'قسّم الأجزاء على أسابيع', run: function () {
    var J = juz();
    fscreen('خطة حفظ', function (v) {
      if (!J.length) { v.appendChild(el('<div class="fthint">ملف الأجزاء مش محمّل (data/juz30.js).</div>')); return; }
      var weeks = jget('ce5.hifz.weeks', 15) || 15;
      var done = jget('ce5.hifz.done', []) || [];
      v.appendChild(el('<div class="fthint">' + ar(J.length) + ' جزء. اختار تحفظهم في كام أسبوع.</div>'));
      var sel = el('<select class="ftinp" style="width:100%;padding:10px;border-radius:10px;background:#0f1a15;color:#eaf7f0;border:1px solid #2a4a3a;margin-bottom:8px"></select>');
      [4, 8, 10, 15, 30].forEach(function (w) { var o = el('<option>' + ar(w) + ' أسبوع</option>'); if (w === weeks) o.selected = true; sel.appendChild(o); });
      sel.onchange = function () { weeks = +sel.value; jset('ce5.hifz.weeks', weeks); draw(); };
      v.appendChild(sel);
      var box = el('<div></div>');
      v.appendChild(box);
      draw();
      function draw() {
        box.innerHTML = '';
        var per = Math.ceil(J.length / weeks);
        box.appendChild(el('<div class="fthint">كل أسبوع ' + ar(per) + ' جزء · خلصت ' + ar(done.length) + ' جزء</div>'));
        for (var w = 1; w <= weeks; w++) {
          var from = (w - 1) * per + 1, to = Math.min(J.length, w * per);
          if (from > J.length) break;
          (function (week, f, t) {
            var isDone = done.indexOf(week) >= 0;
            var c = el('<div class="ftcard" style="cursor:pointer"><div class="ftq" style="font-size:15px">الأسبوع ' + ar(week) + (isDone ? ' ✓' : '') + '</div>' +
              '<div class="fta" style="color:#eaf7f0;font-size:15px;line-height:1.9">الجزء ' + ar(f) + (t > f ? ' → ' + ar(t) : '') + '</div></div>');
            c.onclick = function () {
              var i = done.indexOf(week);
              if (i >= 0) done.splice(i, 1); else done.push(week);
              jset('ce5.hifz.done', done);
              c.querySelector('.ftq').textContent = 'الأسبوع ' + ar(week) + (done.indexOf(week) >= 0 ? ' ✓' : '');
            };
            box.appendChild(c);
          })(w, from, to);
        }
        box.appendChild(el('<div style="height:30px"></div>'));
      }
    });
  } };

  /* ================= ٥) أرقام في القرآن ================= */
  var F5 = { key: 'ce5_numbers', title: 'أرقام في القرآن', sub: 'أطول سورة وأقصرها وأكتر', run: function () {
    var T = text();
    fscreen('أرقام في القرآن', function (v) {
      if (!T.length) { v.appendChild(el('<div class="fthint">ملف نص القرآن مش محمّل (data/quran_text.js).</div>')); return; }
      var counts = T.map(function (s) { return (s || []).length; });
      var totalA = 0, maxI = 0, minI = 0;
      counts.forEach(function (c, i) { totalA += c; if (c > counts[maxI]) maxI = i; if (c > 0 && (counts[minI] === 0 || c < counts[minI])) minI = i; });
      var meta = (W.QROOTS && W.QROOTS.meta && W.QROOTS.meta.counts) ? W.QROOTS.meta.counts : {};
      v.appendChild(el('<div class="ftcard"><div class="ftq">الأرقام</div>' +
        '<div class="fta" style="font-size:16px;line-height:2;color:#eaf7f0">' +
        'السور: ' + ar(T.length) + '<br>' +
        'الآيات: ' + ar(totalA) + '<br>' +
        (meta.words ? 'الكلمات: ' + ar(meta.words) + '<br>' : '') +
        (meta.roots ? 'الجذور: ' + ar(meta.roots) + '<br>' : '') +
        'أطول سورة: ' + esc(suraName(maxI + 1)) + ' (' + ar(counts[maxI]) + ' آية)<br>' +
        'أقصر سورة: ' + esc(suraName(minI + 1)) + ' (' + ar(counts[minI]) + ' آية)' +
        '</div></div>'));
      var top = counts.map(function (c, i) { return { n: i + 1, c: c }; }).sort(function (a, b) { return b.c - a.c; }).slice(0, 15);
      v.appendChild(el('<div class="ftsec">أطول ١٥ سورة</div>'));
      top.forEach(function (x, i) {
        v.appendChild(el('<div class="ftrow">' + ar(i + 1) + '. ' + esc(suraName(x.n)) + ' <span class="fthint" style="display:inline">— ' + ar(x.c) + ' آية</span></div>'));
      });
      v.appendChild(el('<div style="height:30px"></div>'));
    });
  } };

  /* ================= ٦) معلومات سورة ================= */
  var F6 = { key: 'ce5_sura_info', title: 'معلومات سورة', sub: 'رقمها وصفحتها وأجزاؤها', run: function () {
    var S = W.SURA_NAMES || [], P = pages(), J = juz(), T = text();
    fscreen('معلومات سورة', function (v) {
      if (!S.length) { v.appendChild(el('<div class="fthint">ملف السور مش محمّل (data/suras.js).</div>')); return; }
      var box = el('<div></div>');
      v.appendChild(searchBar('اكتب اسم سورة…', draw));
      v.appendChild(box);
      draw('');
      function draw(q) {
        box.innerHTML = '';
        var nq = norm(q), n = 0;
        S.forEach(function (name, i) {
          var num = i + 1;
          if (nq && norm(name).indexOf(nq) < 0) return;
          n++;
          if (n > 40) return;
          var r = el('<div class="ftrow" style="cursor:pointer">' + ar(num) + '. ' + esc(name) + '</div>');
          r.onclick = function () {
            fscreen(name, function (b) {
              var first = null, last = null, ayahs = 0;
              P.forEach(function (p) { if (p.s === num) { if (!first) first = p; last = p; ayahs += (p.ea - p.a + 1); } });
              var js = [];
              J.forEach(function (j) {
                var inJ = false;
                if (j.start.surah <= num && j.end.surah >= num) inJ = true;
                if (inJ) js.push(j.juz);
              });
              if (!ayahs && T[num - 1]) ayahs = T[num - 1].length;
              b.appendChild(el('<div class="ftcard"><div class="ftq">' + esc(name) + '</div>' +
                '<div class="fta" style="font-size:16px;line-height:2;color:#eaf7f0">' +
                'رقمها: ' + ar(num) + '<br>' +
                'آياتها: ' + ar(ayahs) + '<br>' +
                (first ? 'تبدأ صفحة ' + ar(first.p) + (last ? ' وتنتهي صفحة ' + ar(last.p) : '') + '<br>' : '') +
                (js.length ? 'في الجزء: ' + js.map(ar).join('، ') : '') +
                '</div></div>'));
              var firstA = T[num - 1] && T[num - 1][0] ? T[num - 1][0] : '';
              if (firstA) b.appendChild(el('<div class="ftcard"><div class="ftq" style="font-size:14px">أول آية</div><div class="fta" style="font-size:17px;line-height:2.2;margin-top:4px">' + esc(firstA) + '</div></div>'));
            });
          };
          box.appendChild(r);
        });
        if (!n) box.appendChild(el('<div class="fthint">مفيش سورة بالبحث ده.</div>'));
      }
    });
  } };

  /* ================= ٧) مقاطع ذكر قصيرة ================= */
  var F7 = { key: 'ce5_clips', title: 'مقاطع ذكر', sub: 'مقاطع صوتية قصيرة', run: function () {
    var A = W.CLIPS || [];
    fscreen('مقاطع ذكر', function (v) {
      if (!A.length) { v.appendChild(el('<div class="fthint">ملف المقاطع مش محمّل (data/clips.js).</div>')); return; }
      v.appendChild(el('<div class="fthint">' + ar(A.length) + ' مقطع. الملفات لازم تكون في مجلد clips جوه التطبيق.</div>'));
      var audio = null;
      A.forEach(function (c) {
        var card = el('<div class="ftcard"><div class="ftq" style="font-size:16px">' + esc(c.name) + '</div>' +
          '<div class="fthint">' + esc(c.file || '') + '</div></div>');
        var b = el('<button class="ftbtn" style="width:100%;margin-bottom:8px">شغّل</button>');
        b.onclick = function () {
          try {
            if (audio) { audio.pause(); audio = null; }
            audio = new Audio('clips/' + c.file);
            audio.onerror = function () { b.textContent = 'الملف مش موجود في النسخة دي'; };
            audio.onended = function () { b.textContent = 'شغّل'; };
            audio.play();
            b.textContent = 'شغّال… اضغط تاني عشان توقف';
            b.onclick = function () { try { audio.pause(); } catch (e) {} b.textContent = 'شغّل'; };
          } catch (e) { b.textContent = 'الملف مش موجود في النسخة دي'; }
        };
        card.appendChild(b);
        v.appendChild(card);
      });
      v.appendChild(el('<div style="height:30px"></div>'));
    });
  } };

  /* ================= التسجيل ================= */
  var FS = [F1, F2, F3, F4, F5, F6, F7];
  function reg() {
    var arr = W.__FT_FEATURES;
    if (!arr) return false;
    FS.forEach(function (f) {
      var idx = -1;
      for (var i = 0; i < arr.length; i++) { if (arr[i] && arr[i].key === f.key) { idx = i; break; } }
      if (idx >= 0) arr[idx] = f; else arr.push(f);
    });
    return true;
  }
  if (!reg()) {
    var tries = 0;
    var iv = setInterval(function () { if (reg() || ++tries > 200) clearInterval(iv); }, 50);
    try { document.addEventListener('DOMContentLoaded', reg); } catch (e) {}
    try { W.addEventListener('load', reg); } catch (e) {}
  }
})(window);
