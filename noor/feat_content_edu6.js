/* feat_content_edu6.js — حزمة محتوى وتعليم ٦ (٧ مميزات، أوفلاين بالكامل)
   بتقرا بنك الأسئلة الموجود في التطبيق: window.MCQ_K (نفس اللي app.js بيقراه).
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
  var CACHE = null;
  function bank() {
    if (CACHE) return CACHE;
    var K = W.MCQ_K || {}, out = [];
    Object.keys(K).forEach(function (kind) {
      var o = K[kind] || {}, S = o.s || [], R = o.r || [];
      for (var i = 0; i < R.length; i++) {
        var r = R[i];
        if (!r || r.length < 5) continue;
        var q = S[r[1]];
        if (!q) continue;
        out.push({
          kind: (kind.indexOf('cards') === 0) ? 'cards' : kind,
          q: q,
          a: S[r[2]] || '',
          wrong: (r[3] || []).map(function (j) { return S[j]; }).filter(Boolean),
          ex: (r[4] >= 0 && S[r[4]]) ? S[r[4]] : ''
        });
      }
    });
    CACHE = out;
    return out;
  }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function askScreen(v, item, onNext, stats) {
    v.innerHTML = '';
    if (stats) v.appendChild(el('<div class="fthint">' + stats + '</div>'));
    v.appendChild(el('<div class="ftcard"><div class="ftq" style="font-size:17px;line-height:1.9">' + esc(item.q) + '</div></div>'));
    var opts = shuffle([item.a].concat(item.wrong.slice(0, 3)));
    var done = false;
    opts.forEach(function (o) {
      var b = el('<button class="ftbtn" style="width:100%;margin-bottom:8px;text-align:right">' + esc(o) + '</button>');
      b.onclick = function () {
        if (done) return;
        done = true;
        var ok = o === item.a;
        b.style.background = ok ? '#25d08c' : '#e0574f';
        b.style.color = ok ? '#04120b' : '#fff';
        if (item.ex) v.appendChild(el('<div class="ftcard"><div class="ftq" style="font-size:14px">' + (ok ? 'إجابة صحيحة' : 'الإجابة: ' + esc(item.a)) + '</div>' +
          '<div class="fta" style="font-size:14px;line-height:1.9;margin-top:6px">' + esc(item.ex) + '</div></div>'));
        if (!ok) { var wr = jget('ce6.wrong', []) || []; if (wr.length < 300 && wr.indexOf(item.q) < 0) wr.push(item.q); jset('ce6.wrong', wr); }
        var nb = el('<button class="ftbtn" style="width:100%;margin:6px 0 30px">' + (onNext ? 'السؤال اللي بعده' : 'تمام') + '</button>');
        nb.onclick = function () { if (onNext) onNext(); else fclose(); };
        v.appendChild(nb);
      };
      v.appendChild(b);
    });
  }

  /* ================= ١) بنك الأسئلة ================= */
  var F1 = { key: 'ce6_bank', title: 'بنك الأسئلة', sub: 'كل الأسئلة اللي في التطبيق', run: function () {
    var A = bank();
    fscreen('بنك الأسئلة', function (v) {
      if (!A.length) { v.appendChild(el('<div class="fthint">بنك الأسئلة مش متحمّل في النسخة دي (window.MCQ_K).</div>')); return; }
      v.appendChild(el('<div class="fthint">' + ar(A.length) + ' سؤال. ابحث وافتح أي سؤال تشوف إجابته وشرحه.</div>'));
      var box = el('<div></div>');
      v.appendChild(searchBar('دوّر في الأسئلة…', draw));
      v.appendChild(box);
      draw('');
      function draw(q) {
        box.innerHTML = '';
        var nq = norm(q), n = 0;
        for (var i = 0; i < A.length && n < 60; i++) {
          var it = A[i];
          if (nq && norm(it.q).indexOf(nq) < 0) continue;
          n++;
          (function (item) {
            var r = el('<div class="ftrow" style="cursor:pointer">' + esc(String(item.q).slice(0, 90)) + '</div>');
            r.onclick = function () {
              fscreen('سؤال', function (b) {
                b.appendChild(el('<div class="ftcard"><div class="ftq" style="font-size:16px;line-height:1.9">' + esc(item.q) + '</div>' +
                  '<div class="fta" style="color:#8fe0b8;font-size:15px;line-height:1.9;margin-top:8px"><b>الإجابة:</b> ' + esc(item.a) + '</div>' +
                  (item.ex ? '<div class="fta" style="font-size:14px;line-height:1.9;margin-top:8px;color:#eaf7f0">' + esc(item.ex) + '</div>' : '') +
                  '</div>'));
              });
            };
            box.appendChild(r);
          })(it);
        }
        if (!n) box.appendChild(el('<div class="fthint">مفيش سؤال بالبحث ده.</div>'));
        else if (n >= 60) box.appendChild(el('<div class="fthint">أول ٦٠ سؤال بس.</div>'));
      }
    });
  } };

  /* ================= ٢) اختبار سريع ================= */
  var F2 = { key: 'ce6_quick', title: 'اختبار سريع', sub: '١٠ أسئلة عشوائية', run: function () {
    var A = bank();
    fscreen('اختبار سريع', function (v) {
      if (!A.length) { v.appendChild(el('<div class="fthint">بنك الأسئلة مش متحمّل في النسخة دي.</div>')); return; }
      var pool = shuffle(A.slice()).slice(0, 10), i = 0, ok = 0;
      next();
      function next() {
        if (i >= pool.length) {
          v.innerHTML = '';
          v.appendChild(el('<div class="ftcard"><div class="ftq">خلصت</div><div class="fta" style="font-size:17px;line-height:2;color:#eaf7f0">جبت ' + ar(ok) + ' من ' + ar(pool.length) + '</div></div>'));
          var again = el('<button class="ftbtn" style="width:100%;margin-bottom:8px">اختبار تاني</button>');
          again.onclick = function () { fclose(); F2.run(); };
          v.appendChild(again);
          return;
        }
        var it = pool[i];
        var orig = it.a;
        var wrapped = { q: it.q, a: it.a, wrong: it.wrong, ex: it.ex };
        askScreen(v, wrapped, function () { i++; next(); }, 'سؤال ' + ar(i + 1) + ' من ' + ar(pool.length));
      }
    });
  } };

  /* ================= ٣) أسئلتي الغلط ================= */
  var F3 = { key: 'ce6_wrong', title: 'أسئلتي الغلط', sub: 'راجع اللي غلطت فيه', run: function () {
    fscreen('أسئلتي الغلط', function (v) {
      var wr = jget('ce6.wrong', []) || [];
      var A = bank();
      if (!wr.length) { v.appendChild(el('<div class="fthint">مفيش أسئلة غلط محفوظة. اعمل اختبار سريع الأول.</div>')); return; }
      v.appendChild(el('<div class="fthint">' + ar(wr.length) + ' سؤال غلطت فيه.</div>'));
      wr.forEach(function (q) {
        var item = null;
        for (var i = 0; i < A.length; i++) { if (A[i].q === q) { item = A[i]; break; } }
        var card = el('<div class="ftcard"><div class="ftq" style="font-size:15px">' + esc(q) + '</div>' +
          (item ? '<div class="fta" style="color:#8fe0b8;font-size:14px;line-height:1.9;margin-top:6px">الإجابة: ' + esc(item.a) + '</div>' : '') + '</div>');
        var b = el('<button class="ftbtn" style="width:100%;margin-bottom:8px">شيله من القايمة</button>');
        b.onclick = function () {
          var w2 = (jget('ce6.wrong', []) || []).filter(function (x) { return x !== q; });
          jset('ce6.wrong', w2); card.style.display = 'none'; b.style.display = 'none';
        };
        card.appendChild(b);
        v.appendChild(card);
      });
      var clr = el('<button class="ftbtn" style="width:100%;margin-bottom:30px">امسح الكل</button>');
      clr.onclick = function () { jset('ce6.wrong', []); fclose(); F3.run(); };
      v.appendChild(clr);
    });
  } };

  /* ================= ٤) الأسئلة حسب النوع ================= */
  var F4 = { key: 'ce6_kinds', title: 'الأسئلة حسب النوع', sub: 'عدّ الأسئلة في كل نوع', run: function () {
    var A = bank();
    fscreen('الأسئلة حسب النوع', function (v) {
      if (!A.length) { v.appendChild(el('<div class="fthint">بنك الأسئلة مش متحمّل في النسخة دي.</div>')); return; }
      var m = {};
      A.forEach(function (x) { m[x.kind] = (m[x.kind] || 0) + 1; });
      var keys = Object.keys(m).sort(function (a, b) { return m[b] - m[a]; });
      v.appendChild(el('<div class="fthint">' + ar(keys.length) + ' نوع · ' + ar(A.length) + ' سؤال.</div>'));
      keys.forEach(function (k) {
        var r = el('<div class="ftrow" style="cursor:pointer">' + esc(k) + ' <span class="fthint" style="display:inline">(' + ar(m[k]) + ')</span></div>');
        r.onclick = function () {
          fscreen(k, function (b) {
            var list = A.filter(function (x) { return x.kind === k; }).slice(0, 50);
            list.forEach(function (x) {
              b.appendChild(el('<div class="ftcard"><div class="ftq" style="font-size:15px">' + esc(x.q) + '</div>' +
                '<div class="fta" style="color:#8fe0b8;font-size:14px;margin-top:6px">' + esc(x.a) + '</div></div>'));
            });
            if (m[k] > 50) b.appendChild(el('<div class="fthint">أول ٥٠ سؤال بس.</div>'));
          });
        };
        v.appendChild(r);
      });
    });
  } };

  /* ================= ٥) سؤال اليوم ================= */
  var F5 = { key: 'ce6_daily', title: 'سؤال اليوم — سؤال واحد', sub: 'سؤال واحد كل يوم', run: function () {
    var A = bank();
    fscreen('سؤال اليوم', function (v) {
      if (!A.length) { v.appendChild(el('<div class="fthint">بنك الأسئلة مش متحمّل في النسخة دي.</div>')); return; }
      var d = new Date();
      var seed = d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
      var item = A[seed % A.length];
      v.appendChild(el('<div class="fthint">' + ar(d.getDate()) + '/' + ar(d.getMonth() + 1) + '/' + ar(d.getFullYear()) + '</div>'));
      askScreen(v, { q: item.q, a: item.a, wrong: item.wrong, ex: item.ex }, null, '');
    });
  } };

  /* ================= ٦) أسئلة مشروحة ================= */
  var F6 = { key: 'ce6_explain', title: 'أسئلة مشروحة', sub: 'سؤال + الشرح والدليل', run: function () {
    var A = bank().filter(function (x) { return x.ex && x.ex.length > 20; });
    fscreen('أسئلة مشروحة', function (v) {
      if (!A.length) { v.appendChild(el('<div class="fthint">مفيش أسئلة مشروحة متحمّلة.</div>')); return; }
      v.appendChild(el('<div class="fthint">' + ar(A.length) + ' سؤال بشرح. اضغط على أي واحد.</div>'));
      var box = el('<div></div>');
      v.appendChild(searchBar('دوّر…', draw));
      v.appendChild(box);
      draw('');
      function draw(q) {
        box.innerHTML = '';
        var nq = norm(q), n = 0;
        for (var i = 0; i < A.length && n < 60; i++) {
          var it = A[i];
          if (nq && norm(it.q + ' ' + it.ex).indexOf(nq) < 0) continue;
          n++;
          (function (item) {
            var r = el('<div class="ftrow" style="cursor:pointer">' + esc(String(item.q).slice(0, 90)) + '</div>');
            r.onclick = function () {
              fscreen('شرح', function (b) {
                b.appendChild(el('<div class="ftcard"><div class="ftq" style="font-size:16px;line-height:1.9">' + esc(item.q) + '</div>' +
                  '<div class="fta" style="color:#8fe0b8;font-size:15px;margin-top:8px">' + esc(item.a) + '</div>' +
                  '<div class="fta" style="font-size:14px;line-height:1.9;margin-top:8px;color:#eaf7f0">' + esc(item.ex) + '</div></div>'));
              });
            };
            box.appendChild(r);
          })(it);
        }
        if (!n) box.appendChild(el('<div class="fthint">مفيش نتيجة.</div>'));
      }
    });
  } };

  /* ================= ٧) بطاقات ================= */
  var F7 = { key: 'ce6_cards', title: 'بطاقات', sub: 'بطاقات المحتوى في التطبيق', run: function () {
    var A = bank().filter(function (x) { return x.kind === 'cards'; });
    fscreen('بطاقات', function (v) {
      if (!A.length) { v.appendChild(el('<div class="fthint">مفيش بطاقات متحمّلة في النسخة دي.</div>')); return; }
      v.appendChild(el('<div class="fthint">' + ar(A.length) + ' بطاقة.</div>'));
      var box = el('<div></div>');
      v.appendChild(searchBar('دوّر في البطاقات…', draw));
      v.appendChild(box);
      draw('');
      function draw(q) {
        box.innerHTML = '';
        var nq = norm(q), n = 0;
        for (var i = 0; i < A.length && n < 60; i++) {
          var it = A[i];
          if (nq && norm(it.q + ' ' + it.a).indexOf(nq) < 0) continue;
          n++;
          box.appendChild(el('<div class="ftcard"><div class="ftq" style="font-size:15px">' + esc(it.q) + '</div>' +
            '<div class="fta" style="font-size:14px;line-height:1.9;margin-top:6px;color:#8fe0b8">' + esc(it.a) + '</div></div>'));
        }
        if (!n) box.appendChild(el('<div class="fthint">مفيش نتيجة.</div>'));
        else if (n >= 60) box.appendChild(el('<div class="fthint">أول ٦٠ بطاقة بس.</div>'));
      }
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
