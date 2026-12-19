/* feat_content_edu7.js — حزمة محتوى وتعليم ٧ (٧ مميزات، أوفلاين بالكامل)
   شغالة على: QTEXT, QURAN_INDEX, SURA_NAMES, MUSHAF_PAGES, JUZ30, QWORDS.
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
  function T() { return (W.QTEXT && W.QTEXT.s) ? W.QTEXT.s : []; }
  function suras() { return W.SURA_NAMES || []; }
  function suraName(i) { return suras()[i - 1] || ('سورة ' + ar(i)); }
  function ayah(s, a) { var t = T(); return (t[s - 1] && t[s - 1][a - 1]) || ''; }
  function pages() { return W.MUSHAF_PAGES || []; }
  function juz() { return W.JUZ30 || []; }
  function roots() { return (W.QROOTS && W.QROOTS.roots) ? W.QROOTS.roots : []; }
  function words() { return (W.QWORDS && W.QWORDS.words) ? W.QWORDS.words : []; }
  function suraByName(q) {
    var S = suras(), nq = norm(q);
    for (var i = 0; i < S.length; i++) {
      var s = norm(S[i]).replace(/^ال/, '');
      if (s === nq || norm(S[i]) === nq || s.indexOf(nq) === 0) return i + 1;
    }
    return 0;
  }
  function ayahBlock(s, a, highlight) {
    var t = ayah(s, a);
    if (!t) return el('<div class="fthint">الآية مش موجودة.</div>');
    var card = el('<div class="ftcard"><div class="ftq" style="font-size:14px">' + esc(suraName(s)) + ' ' + ar(a) + '</div>' +
      '<div class="fta" style="font-size:17px;line-height:2.2;margin-top:4px">' + esc(t) + '</div></div>');
    return card;
  }

  /* ================= ١) انتقال سريع ================= */
  var F1 = { key: 'ce7_jump', title: 'انتقال سريع لآية', sub: 'اكتب «البقرة ٢٥٥» وتوصل', run: function () {
    fscreen('انتقال سريع', function (v) {
      if (!T().length) { v.appendChild(el('<div class="fthint">نص القرآن مش محمّل (data/quran_text.js).</div>')); return; }
      v.appendChild(el('<div class="fthint">اكتب اسم السورة ورقم الآية. مثال: الكهف ١٠</div>'));
      var inp = searchBar('البقرة ٢٥٥', go);
      v.appendChild(inp);
      var out = el('<div></div>');
      v.appendChild(out);
      var last = jget('ce7.jump.last', []) || [];
      if (last.length) {
        v.appendChild(el('<div class="ftsec">آخر مواضع فتحتها</div>'));
        last.slice(-8).reverse().forEach(function (p) {
          var r = el('<div class="ftrow" style="cursor:pointer">' + esc(suraName(p[0])) + ' ' + ar(p[1]) + '</div>');
          r.onclick = function () { show(p[0], p[1]); };
          v.appendChild(r);
        });
      }
      function go(q) {
        out.innerHTML = '';
        if (!q) return;
        var m = /^(.*?)[\s:،]+([0-9\u0660-\u0669]+)$/.exec(q.trim());
        var s = 0, a = 0;
        if (m) { s = suraByName(m[1]); a = parseInt(String(m[2]).replace(/[\u0660-\u0669]/g, function (d) { return String(d.charCodeAt(0) - 1632); }), 10); }
        if (!s) out.appendChild(el('<div class="fthint">مش فاهم اسم السورة. جرّب: الكهف ١٠</div>'));
        else show(s, a || 1);
      }
      function show(s, a) {
        fscreen(suraName(s) + ' ' + ar(a), function (b) {
          b.appendChild(ayahBlock(s, a));
          var last2 = (jget('ce7.jump.last', []) || []).filter(function (p) { return !(p[0] === s && p[1] === a); });
          last2.push([s, a]); if (last2.length > 12) last2 = last2.slice(-12);
          jset('ce7.jump.last', last2);
          var row = el('<div style="display:flex;gap:4%;justify-content:space-between;margin-top:8px"></div>');
          var pv = el('<button class="ftbtn" style="width:48%">السابقة</button>');
          var nx = el('<button class="ftbtn" style="width:48%">التالية</button>');
          pv.onclick = function () { if (a > 1) { fclose(); show(s, a - 1); } };
          nx.onclick = function () { if (a < (T()[s - 1] || []).length) { fclose(); show(s, a + 1); } };
          row.appendChild(pv); row.appendChild(nx);
          b.appendChild(row);
        });
      }
    });
  } };

  /* ================= ٢) بحث في نص القرآن ================= */
  var F2 = { key: 'ce7_search', title: 'بحث في نص القرآن', sub: 'دوّر بكلمة في المصحف كله', run: function () {
    fscreen('بحث في نص القرآن', function (v) {
      var t = T();
      if (!t.length) { v.appendChild(el('<div class="fthint">نص القرآن مش محمّل.</div>')); return; }
      v.appendChild(el('<div class="fthint">اكتب كلمة (من غير تشكيل) وشوف كل الآيات اللي فيها.</div>'));
      var box = el('<div></div>');
      v.appendChild(searchBar('مثال: الصبر', draw));
      v.appendChild(box);
      draw('');
      function draw(q) {
        box.innerHTML = '';
        var nq = norm(q);
        if (!nq) { box.appendChild(el('<div class="fthint">اكتب كلمة عشان تبدأ.</div>')); return; }
        var n = 0;
        for (var s = 0; s < t.length && n < 40; s++) {
          for (var a = 0; a < (t[s] || []).length && n < 40; a++) {
            var txt = t[s][a] || '';
            if (norm(txt).indexOf(nq) < 0) continue;
            n++;
            (function (si, ai) {
              var r = el('<div class="ftrow" style="cursor:pointer">' + esc(suraName(si + 1)) + ' ' + ar(ai + 1) + ' <span class="fthint" style="display:inline">— ' + esc(String(t[si][ai]).slice(0, 40)) + '…</span></div>');
              r.onclick = function () { fscreen(suraName(si + 1), function (b) { b.appendChild(ayahBlock(si + 1, ai + 1)); }); };
              box.appendChild(r);
            })(s, a);
          }
        }
        if (!n) box.appendChild(el('<div class="fthint">مفيش آية بالكلمة دي.</div>'));
        else if (n >= 40) box.appendChild(el('<div class="fthint">أول ٤٠ آية بس. جرّب كلمة أطول.</div>'));
      }
    });
  } };

  /* ================= ٣) سياق الآية ================= */
  var F3 = { key: 'ce7_context', title: 'سياق الآية', sub: 'الآية واللي قبلها وبعدها', run: function () {
    fscreen('سياق الآية', function (v) {
      if (!T().length) { v.appendChild(el('<div class="fthint">نص القرآن مش محمّل.</div>')); return; }
      v.appendChild(el('<div class="fthint">اكتب السورة ورقم الآية، وهنعرض اللي قبلها واللي بعدها.</div>'));
      var out = el('<div></div>');
      v.appendChild(searchBar('مثال: يوسف ٤', go));
      v.appendChild(out);
      function go(q) {
        out.innerHTML = '';
        var m = /^(.*?)[\s:،]+([0-9\u0660-\u0669]+)$/.exec(String(q).trim());
        if (!m) { out.appendChild(el('<div class="fthint">اكتب زي: يوسف ٤</div>')); return; }
        var s = suraByName(m[1]);
        var a = parseInt(String(m[2]).replace(/[\u0660-\u0669]/g, function (d) { return String(d.charCodeAt(0) - 1632); }), 10);
        if (!s) { out.appendChild(el('<div class="fthint">اسم السورة مش معروف.</div>')); return; }
        for (var i = Math.max(1, a - 2); i <= a + 2; i++) {
          if (i > (T()[s - 1] || []).length) break;
          var c = ayahBlock(s, i);
          if (i === a) { c.style.border = '1px solid #25d08c'; }
          out.appendChild(c);
        }
      }
    });
  } };

  /* ================= ٤) آية عشوائية ================= */
  var F4 = { key: 'ce7_random', title: 'آية للتدبر', sub: 'آية عشوائية كل مرة', run: function () {
    fscreen('آية للتدبر', function (v) {
      var t = T();
      if (!t.length) { v.appendChild(el('<div class="fthint">نص القرآن مش محمّل.</div>')); return; }
      function draw() {
        v.innerHTML = '';
        var s = 1 + Math.floor(Math.random() * t.length);
        while (!t[s - 1] || !t[s - 1].length) s = 1 + Math.floor(Math.random() * t.length);
        var a = 1 + Math.floor(Math.random() * t[s - 1].length);
        v.appendChild(el('<div class="fthint">اضغط «آية تانية» لو عايز تغيّر.</div>'));
        v.appendChild(ayahBlock(s, a));
        var nb = el('<button class="ftbtn" style="width:100%;margin-top:8px">آية تانية</button>');
        nb.onclick = draw;
        v.appendChild(nb);
        var ctx = el('<button class="ftbtn" style="width:100%;margin-bottom:30px">اعرض السياق</button>');
        ctx.onclick = function () {
          fscreen(suraName(s), function (b) {
            for (var i = Math.max(1, a - 2); i <= Math.min(t[s - 1].length, a + 2); i++) b.appendChild(ayahBlock(s, i));
          });
        };
        v.appendChild(ctx);
      }
      draw();
    });
  } };

  /* ================= ٥) كلمات الآية وجذورها ================= */
  var F5 = {
    key: 'ce7_word_root',
    title: 'كلمات الآية وجذورها',
    sub: 'اضغط كلمة تشوف جذرها',
    run: function () {
      fscreen('كلمات الآية وجذورها', function (v) {
        v.innerHTML = '';
        var tx = T();
        if (!tx.length) {
          v.appendChild(el('<div class="fthint">نص القرآن مش محمّل.</div>'));
          return;
        }
        var inp = el('<input class="ftin" type="search" placeholder="اكتب السورة والآية: البقرة ٢٥٥" style="width:100%;padding:10px;border-radius:10px;border:1px solid #ccc;margin:8px 0" />');
        var out = el('<div></div>');
        v.appendChild(inp);
        v.appendChild(out);
        v.appendChild(el('<div class="fthint">دوس على أي كلمة تشوف جذرها من فهرس جذور القرآن.</div>'));

        function roots() { return W.QURAN_ROOTS || W.ROOTS || null; }

        function go(q) {
          out.innerHTML = '';
          var m = /^(.*?)[\s:،]+([0-9\u0660-\u0669]+)$/.exec(String(q).trim());
          if (!m) { out.appendChild(el('<div class="fthint">اكتب زي: البقرة ٢٥٥</div>')); return; }
          var sn = suraByName(m[1]);
          var ay = parseInt(String(m[2]).replace(/[\u0660-\u0669]/g, function (d) {
            return String('٠١٢٣٤٥٦٧٨٩'.indexOf(d));
          }), 10);
          if (!sn || !ay) { out.appendChild(el('<div class="fthint">مش لاقي السورة أو رقم الآية.</div>')); return; }
          var نص = ayah(sn, ay);
          if (!نص) { out.appendChild(el('<div class="fthint">الآية مش موجودة.</div>')); return; }
          out.appendChild(el('<div class="ftcard"><div class="ftq">' + esc(suraName(sn)) + ' ' + ar(ay) + '</div><div class="fta" style="font-size:17px;line-height:2">' + esc(نص) + '</div></div>'));
          var words = String(نص).split(/\s+/).filter(function (x) { return x.replace(/[^\u0621-\u064A]/g, '').length > 1; });
          var box = el('<div class="ftcard"><div class="ftsec">دوس على كلمة:</div></div>');
          var wrap = el('<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px"></div>');
          var R = roots();
          words.forEach(function (w) {
            var b = el('<button class="ftbtn ghost" style="font-size:16px">' + esc(w) + '</button>');
            b.onclick = function () {
              var root = null;
              try {
                if (R && R[w]) root = R[w];
                else if (R && R.lookup) root = R.lookup(w);
              } catch (e) { root = null; }
              var msg = el('<div class="ftsec" style="margin-top:8px">' + (root ? ('الجذر: ' + esc(String(root))) : 'الجذر مش متسجل للكلمة دي في الفهرس.') + '</div>');
              var old = box.querySelector('.rootout');
              if (old) old.parentNode.removeChild(old);
              msg.className += ' rootout';
              box.appendChild(msg);
            };
            wrap.appendChild(b);
          });
          box.appendChild(wrap);
          out.appendChild(box);
        }

        inp.oninput = function () { if (String(inp.value).length > 2) go(inp.value); };
      });
    }
  };

  var F6 = { key: 'ce7_compare', title: 'مقارنة سورتين', sub: 'آيات وصفحات وأجزاء', run: function () {
    fscreen('مقارنة سورتين', function (v) {
      var S = suras();
      if (!S.length) { v.appendChild(el('<div class="fthint">ملف السور مش محمّل.</div>')); return; }
      v.appendChild(el('<div class="fthint">اكتب اسمين لل سورتين، والأرقام تطلع جنب بعض.</div>'));
      var a = searchBar('السورة الأولى', draw), b = searchBar('السورة التانية', draw);
      v.appendChild(a); v.appendChild(b);
      var out = el('<div></div>');
      v.appendChild(out);
      draw();
      function info(num) {
        var P = pages(), J = juz(), Tt = T();
        var first = null, last = null, ay = 0;
        P.forEach(function (p) { if (p.s === num) { if (!first) first = p; last = p; ay += (p.ea - p.a + 1); } });
        if (!ay && Tt[num - 1]) ay = Tt[num - 1].length;
        var js = [];
        J.forEach(function (j) { if (j.start.surah <= num && j.end.surah >= num) js.push(j.juz); });
        return { ay: ay, first: first ? first.p : 0, last: last ? last.p : 0, juz: js };
      }
      function draw() {
        out.innerHTML = '';
        var n1 = suraByName(String(a.value || '').trim()), n2 = suraByName(String(b.value || '').trim());
        if (!n1 || !n2) { out.appendChild(el('<div class="fthint">اكتب اسمين صح (مثال: البقرة / الكهف).</div>')); return; }
        var i1 = info(n1), i2 = info(n2);
        out.appendChild(el('<div class="ftcard"><div class="ftq">' + esc(suraName(n1)) + ' ↔ ' + esc(suraName(n2)) + '</div>' +
          '<div class="fta" style="font-size:16px;line-height:2.2;color:#eaf7f0">' +
          'الآيات: ' + ar(i1.ay) + ' ↔ ' + ar(i2.ay) + '<br>' +
          'الصفحات: ' + (i1.first ? ar(i1.first) + '–' + ar(i1.last) : '—') + ' ↔ ' + (i2.first ? ar(i2.first) + '–' + ar(i2.last) : '—') + '<br>' +
          'الأجزاء: ' + (i1.juz.length ? i1.juz.map(ar).join('، ') : '—') + ' ↔ ' + (i2.juz.length ? i2.juz.map(ar).join('، ') : '—') +
          '</div></div>'));
      }
    });
  } };

  /* ================= ٧) قراءة جزء ================= */
  var F7 = { key: 'ce7_juz_read', title: 'قراءة جزء', sub: 'اختار جزء واقرا آياته', run: function () {
    var J = juz();
    fscreen('قراءة جزء', function (v) {
      if (!J.length) { v.appendChild(el('<div class="fthint">ملف الأجزاء مش محمّل.</div>')); return; }
      v.appendChild(el('<div class="fthint">' + ar(J.length) + ' جزء. اضغط على الجزء يفتح أول سورة فيه.</div>'));
      J.forEach(function (j) {
        var r = el('<div class="ftrow" style="cursor:pointer">الجزء ' + ar(j.juz) + ' <span class="fthint" style="display:inline">— ' + esc(j.start.surah_name) + ' ' + ar(j.start.ayah) + '</span></div>');
        r.onclick = function () {
          fscreen('الجزء ' + ar(j.juz), function (b) {
            var t = T();
            var s = j.start.surah, a = j.start.ayah, shown = 0;
            var cont = el('<div></div>');
            b.appendChild(cont);
            var more = el('<button class="ftbtn" style="width:100%;margin-bottom:30px">اعرض كمان ٢٠ آية</button>');
            more.onclick = function () { addPage(); };
            b.appendChild(more);
            addPage();
            function addPage() {
              var n = 0;
              while (shown < 20 && s <= 114) {
                var arr = t[s - 1] || [];
                if (a > arr.length) { s++; a = 1; continue; }
                cont.appendChild(ayahBlock(s, a));
                a++; shown++; n++;
                if (shown >= 20) break;
              }
              if (shown >= 20) { shown = 0; } else { more.style.display = 'none'; }
              if (!n && !cont.childNodes.length) cont.appendChild(el('<div class="fthint">مفيش آيات متاحة.</div>'));
            }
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
