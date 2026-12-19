/* feat_content_edu4.js — حزمة محتوى وتعليم ٤ (٧ مميزات، أوفلاين بالكامل)
   بتقرا من بيانات التطبيق الموجودة: QWORDS, MUSHAF_PAGES, SURA_NAMES, SECMETA + SECGROUPS, TRANS, TRIP7, SESSION10, QTEXT.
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
  function ayah(s, a) {
    var T = W.QTEXT && W.QTEXT.s;
    if (!T || !T[s - 1]) return '';
    return T[s - 1][a - 1] || '';
  }
  function words() { return (W.QWORDS && W.QWORDS.words) ? W.QWORDS.words : []; }
  function pages() { return W.MUSHAF_PAGES || []; }
  function suras() { return W.SURA_NAMES || []; }
  function secmeta() { return (W.SECMETA && W.SECMETA.k) ? W.SECMETA.k : []; }
  function secgroups() { return W.SECGROUPS || {}; }
  function trans() {
    var T = W.TRANS || {}, out = [];
    Object.keys(T).forEach(function (k) {
      var v = T[k] || {};
      if (v.fa || v.ta) out.push({ key: k, title: v.ta || k, body: v.fa || '' });
    });
    return out;
  }
  function trip() { return W.TRIP7 || []; }
  function sessions() { return W.SESSION10 || []; }

  /* ================= ١) كلمة كلمة ================= */
  var F1 = { key: 'ce4_words', title: 'كلمة كلمة', sub: 'دوّر على أي كلمة في القرآن', run: function () {
    var A = words();
    fscreen('كلمة كلمة', function (v) {
      if (!A.length) { v.appendChild(el('<div class="fthint">ملف كلمات القرآن مش محمّل (data/quran_words.js).</div>')); return; }
      v.appendChild(el('<div class="fthint">' + ar(A.length) + ' كلمة. اكتب كلمة، وشوف جذرها وكل الآيات اللي جت فيها.</div>'));
      var box = el('<div></div>');
      v.appendChild(searchBar('مثال: رحمة، صبر، جناح…', draw));
      v.appendChild(box);
      draw('');
      function draw(q) {
        box.innerHTML = '';
        var nq = norm(q);
        if (!nq) { box.appendChild(el('<div class="fthint">اكتب كلمة عشان تبدأ.</div>')); return; }
        var hits = [], i;
        for (i = 0; i < A.length && hits.length < 40; i++) if (norm(A[i].k) === nq) hits.push(A[i]);
        if (!hits.length) for (i = 0; i < A.length && hits.length < 40; i++) if (norm(A[i].k).indexOf(nq) === 0) hits.push(A[i]);
        if (!hits.length) for (i = 0; i < A.length && hits.length < 40; i++) if (norm(A[i].k).indexOf(nq) >= 0) hits.push(A[i]);
        if (!hits.length) { box.appendChild(el('<div class="fthint">مفيش كلمة بالرسم ده. جرّب من غير تشكيل أو بأول الكلمة.</div>')); return; }
        hits.forEach(function (w) {
          var r = el('<div class="ftrow" style="cursor:pointer">' + esc(w.k) + ' <span class="fthint" style="display:inline">— ' + ar(w.n) + ' مرة' + (w.r ? ' · جذر: ' + esc(w.r) : '') + '</span></div>');
          r.onclick = function () {
            fscreen('كلمة: ' + w.k, function (b) {
              b.appendChild(el('<div class="fthint">' + ar(w.n) + ' مرة' + (w.r ? ' · الجذر: ' + esc(w.r) : '') + '</div>'));
              var refs = String(w.v || '').split(/[,،\s]+/).filter(Boolean).slice(0, 60);
              if (!refs.length) { b.appendChild(el('<div class="fthint">مفيش مواضع مسجلة للكلمة دي.</div>')); return; }
              refs.forEach(function (rf) {
                var p = rf.split(':'), s = +p[0], a = +p[1];
                var t = ayah(s, a);
                b.appendChild(el('<div class="ftcard"><div class="ftq" style="font-size:14px">' + esc(suraName(s)) + ' ' + ar(a) + '</div>' +
                  (t ? '<div class="fta" style="font-size:16px;line-height:2.1;margin-top:6px">' + esc(t) + '</div>' : '') + '</div>'));
              });
            });
          };
          box.appendChild(r);
        });
        if (hits.length >= 40) box.appendChild(el('<div class="fthint">أول ٤٠ نتيجة بس. زوّد حروف الكلمة عشان تضيّق البحث.</div>'));
      }
    });
  } };

  /* ================= ٢) صفحات المصحف ================= */
  var F2 = { key: 'ce4_pages', title: 'صفحات المصحف', sub: '٦٠٤ صفحة بأرقامها', run: function () {
    var A = pages();
    fscreen('صفحات المصحف', function (v) {
      if (!A.length) { v.appendChild(el('<div class="fthint">ملف الصفحات مش محمّل (data/mushaf_pages.js).</div>')); return; }
      v.appendChild(el('<div class="fthint">' + ar(A.length) + ' صفحة. اكتب اسم سورة أو رقم صفحة.</div>'));
      var box = el('<div></div>');
      v.appendChild(searchBar('مثال: الكهف، أو ٣٠٢', draw));
      v.appendChild(box);
      draw('');
      function draw(q) {
        box.innerHTML = '';
        var nq = norm(q), n = 0;
        A.forEach(function (p) {
          if (nq) {
            var byNum = /^[0-9\u0660-\u0669]+$/.test(q) && (String(p.p) === String(q) || norm(String(p.p)) === nq);
            var bySura = norm(suraName(p.s)).indexOf(nq) >= 0;
            if (!byNum && !bySura) return;
          }
          n++;
          if (n > 120) return;
          var r = el('<div class="ftrow" style="cursor:pointer">صفحة ' + ar(p.p) + ' <span class="fthint" style="display:inline">— ' + esc(suraName(p.s)) + ' ' + ar(p.a) + '–' + ar(p.ea) + '</span></div>');
          r.onclick = function () {
            fscreen('صفحة ' + ar(p.p), function (b) {
              b.appendChild(el('<div class="fthint">' + esc(suraName(p.s)) + ' · من ' + ar(p.a) + ' إلى ' + ar(p.ea) + '</div>'));
              for (var a = p.a; a <= p.ea; a++) {
                var t = ayah(p.s, a);
                if (t) b.appendChild(el('<div class="ftcard"><div class="ftq" style="font-size:14px">' + ar(a) + '</div><div class="fta" style="font-size:17px;line-height:2.2;margin-top:4px">' + esc(t) + '</div></div>'));
              }
            });
          };
          box.appendChild(r);
        });
        if (!n) box.appendChild(el('<div class="fthint">مفيش صفحة بالبحث ده.</div>'));
        else if (n > 120) box.appendChild(el('<div class="fthint">أول ١٢٠ صفحة بس معروضة.</div>'));
      }
    });
  } };

  /* ================= ٣) فهرس السور ================= */
  var F3 = { key: 'ce4_sura', title: 'فهرس السور', sub: '١١٤ سورة بأرقامها', run: function () {
    var S = suras(), P = pages();
    fscreen('فهرس السور', function (v) {
      if (!S.length) { v.appendChild(el('<div class="fthint">ملف السور مش محمّل (data/suras.js).</div>')); return; }
      v.appendChild(el('<div class="fthint">' + ar(S.length) + ' سورة. اضغط على السورة تشوف أول صفحة فيها.</div>'));
      var box = el('<div></div>');
      v.appendChild(searchBar('دوّر على سورة…', draw));
      v.appendChild(box);
      draw('');
      function draw(q) {
        box.innerHTML = '';
        var nq = norm(q), n = 0;
        S.forEach(function (name, i) {
          var num = i + 1;
          if (nq && norm(name).indexOf(nq) < 0 && norm(String(num)) !== nq) return;
          n++;
          var r = el('<div class="ftrow" style="cursor:pointer">' + ar(num) + '. ' + esc(name) + '</div>');
          r.onclick = function () {
            fscreen(name, function (b) {
              var first = null, count = 0;
              P.forEach(function (p) { if (p.s === num) { if (!first) first = p; count += (p.ea - p.a + 1); } });
              b.appendChild(el('<div class="fthint">' + (first ? 'تبدأ في صفحة ' + ar(first.p) : 'مفيش بيانات صفحات') + ' · ' + ar(count) + ' آية' + (count ? '' : ' (العدد مش محسوب)') + '</div>'));
              var lim = Math.min(count || 7, 20);
              for (var a = 1; a <= lim; a++) {
                var t = ayah(num, a);
                if (t) b.appendChild(el('<div class="ftcard"><div class="ftq" style="font-size:14px">' + esc(name) + ' ' + ar(a) + '</div><div class="fta" style="font-size:17px;line-height:2.2;margin-top:4px">' + esc(t) + '</div></div>'));
              }
            });
          };
          box.appendChild(r);
        });
        if (!n) box.appendChild(el('<div class="fthint">مفيش سورة بالبحث ده.</div>'));
      }
    });
  } };

  /* ================= ٤) مجموعات المحتوى ================= */
  var F4 = { key: 'ce4_groups', title: 'مجموعات المحتوى', sub: 'الأقسام ومجموعاتها', run: function () {
    var M = secmeta(), G = secgroups();
    fscreen('مجموعات المحتوى', function (v) {
      if (!M.length) { v.appendChild(el('<div class="fthint">ملف المجموعات مش محمّل (data/sections.js).</div>')); return; }
      v.appendChild(el('<div class="fthint">' + ar(M.length) + ' قسم كبير، وجوّه كل قسم مجموعات.</div>'));
      M.forEach(function (row) {
        var code = row[0], name = row[1], count = row[2];
        var subs = G[String(code)] || [];
        var r = el('<div class="ftrow" style="cursor:pointer">' + esc(name) + ' <span class="fthint" style="display:inline">(' + ar(count) + ' بطاقة · ' + ar(subs.length) + ' مجموعة)</span></div>');
        r.onclick = function () {
          fscreen(name, function (b) {
            if (!subs.length) { b.appendChild(el('<div class="fthint">مفيش مجموعات مسجلة للقسم ده.</div>')); return; }
            subs.forEach(function (sg) {
              var sname = sg[0], ids = sg[1] || [];
              b.appendChild(el('<div class="ftcard"><div class="ftq" style="font-size:16px">' + esc(sname) + '</div><div class="fthint">' + ar(ids.length) + ' بطاقة</div></div>'));
            });
          });
        };
        v.appendChild(r);
      });
    });
  } };

  /* ================= ٥) أسئلة وأجوبة ================= */
  var F5 = { key: 'ce4_qa', title: 'أسئلة وأجوبة', sub: 'من محتوى التطبيق', run: function () {
    var A = trans();
    fscreen('أسئلة وأجوبة', function (v) {
      if (!A.length) { v.appendChild(el('<div class="fthint">ملف الأسئلة مش محمّل (data/translations.js).</div>')); return; }
      v.appendChild(el('<div class="fthint">' + ar(A.length) + ' باب أسئلة وأجوبة.</div>'));
      var box = el('<div></div>');
      v.appendChild(searchBar('دوّر في الأسئلة…', draw));
      v.appendChild(box);
      draw('');
      function draw(q) {
        box.innerHTML = '';
        var nq = norm(q), n = 0;
        A.forEach(function (it) {
          if (nq && norm(it.title + ' ' + it.body).indexOf(nq) < 0) return;
          n++;
          if (n > 80) return;
          var r = el('<div class="ftrow" style="cursor:pointer">' + esc(it.title) + '</div>');
          r.onclick = function () {
            fscreen(it.title, function (b) {
              b.appendChild(el('<div style="font-size:16px;line-height:2;white-space:pre-wrap">' + esc(it.body) + '</div>'));
            });
          };
          box.appendChild(r);
        });
        if (!n) box.appendChild(el('<div class="fthint">مفيش نتيجة.</div>'));
        else if (n > 80) box.appendChild(el('<div class="fthint">أول ٨٠ باب بس معروض.</div>'));
      }
    });
  } };

  /* ================= ٦) رحلة ٧ أيام ================= */
  var F6 = { key: 'ce4_trip', title: 'رحلة ٧ أيام', sub: 'يوم بيوم: هدف وقراءة وعمل', run: function () {
    var A = trip();
    fscreen('رحلة ٧ أيام', function (v) {
      if (!A.length) { v.appendChild(el('<div class="fthint">ملف الرحلة مش محمّل (data/trip7.js).</div>')); return; }
      var done = jget('ce4.trip.done', []) || [];
      v.appendChild(el('<div class="fthint">' + ar(done.length) + ' من ' + ar(A.length) + ' أيام خلصت.</div>'));
      A.forEach(function (d) {
        var isDone = done.indexOf(d.day) >= 0;
        var c = el('<div class="ftcard"><div class="ftq">اليوم ' + ar(d.day) + ' — ' + esc(d.title || '') + '</div>' +
          (d.goal ? '<div class="fta" style="color:#8fe0b8;font-size:15px;line-height:1.9;margin-top:6px">' + esc(d.goal) + '</div>' : '') +
          (d.read ? '<div class="fta" style="color:#eaf7f0;font-size:14px;line-height:1.9;margin-top:6px"><b>اقرا:</b> ' + esc(d.read) + '</div>' : '') +
          (d.act ? '<div class="fta" style="color:#eaf7f0;font-size:14px;line-height:1.9;margin-top:6px"><b>اعمل:</b> ' + esc(d.act) + '</div>' : '') +
          '</div>');
        var b = el('<button class="ftbtn" style="width:100%;margin-bottom:8px">' + (isDone ? '✓ اليوم ده خلص — الغي' : 'علّم إن اليوم ده خلص') + '</button>');
        if (isDone) { b.style.background = '#25d08c'; b.style.color = '#04120b'; }
        b.onclick = function () {
          var i = done.indexOf(d.day);
          if (i >= 0) done.splice(i, 1); else done.push(d.day);
          jset('ce4.trip.done', done); fclose(); F6.run();
        };
        c.appendChild(b);
        v.appendChild(c);
      });
      v.appendChild(el('<div style="height:30px"></div>'));
    });
  } };

  /* ================= ٧) جلسات ١٠ دقايق ================= */
  var F7 = { key: 'ce4_sessions', title: 'جلسات ١٠ دقايق', sub: 'كل جلسة مقسمة بالدقايق', run: function () {
    var A = sessions();
    fscreen('جلسات ١٠ دقايق', function (v) {
      if (!A.length) { v.appendChild(el('<div class="fthint">ملف الجلسات مش محمّل (data/session10.js).</div>')); return; }
      v.appendChild(el('<div class="fthint">' + ar(A.length) + ' جلسة. كل جلسة خطوات بالدقايق.</div>'));
      A.forEach(function (s) {
        var total = 0;
        (s.steps || []).forEach(function (st) { total += (+st.min || 0); });
        var r = el('<div class="ftrow" style="cursor:pointer">' + ar(s.n) + '. ' + esc(s.title || '') + ' <span class="fthint" style="display:inline">(' + ar(total) + ' دقيقة)</span></div>');
        r.onclick = function () {
          fscreen(s.title || ('جلسة ' + ar(s.n)), function (b) {
            (s.steps || []).forEach(function (st) {
              b.appendChild(el('<div class="ftcard"><div class="ftq" style="font-size:15px">' + ar(st.min) + ' دقيقة</div>' +
                '<div class="fta" style="font-size:15px;line-height:2;color:#eaf7f0;margin-top:6px">' + esc(st.what || '') + '</div></div>'));
            });
          });
        };
        v.appendChild(r);
      });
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
