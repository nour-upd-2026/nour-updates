/* قسمان من الستة الناقصة، مبنيان من داتا التطبيق نفسها (بدون أي محتوى مختلق):
   ١) أدعية القرآن الكريم — كل آية دعاء بمرجعها (سورة/آية) من نص المصحف.
   ٢) أسماء الله الحسنى في الدعاء والحياة — ١٢٩ اسم بمعناها وشرحها من بنك الأسماء. */
(function () {
  'use strict';
  var W = window;
  if (W.__NOOR_SEC6__) return;
  W.__NOOR_SEC6__ = 1;

  function el(h) { var d = document.createElement('div'); d.innerHTML = String(h).trim(); return d.firstChild; }
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ar(n) { try { return Number(n).toLocaleString('ar-EG'); } catch (e) { return String(n); } }
  function suraName(n) { try { return (W.SURA_NAMES || [])[n - 1] || ('سورة ' + n); } catch (e) { return 'سورة ' + n; } }

  var stack = [];
  function screen(title, build) {
    var ov = el('<div class="ftov"></div>');
    var bar = el('<div class="ftbar"><button class="ftback">\u2039</button><div class="fttitle">' + esc(title) + '</div><button class="ftx">\u00D7</button></div>');
    var body = el('<div class="ftbody"></div>');
    ov.appendChild(bar); ov.appendChild(body);
    document.body.appendChild(ov);
    stack.push(ov);
    bar.querySelector('.ftback').onclick = function () { var o = stack.pop(); if (o && o.parentNode) o.parentNode.removeChild(o); };
    bar.querySelector('.ftx').onclick = function () { while (stack.length) { var o = stack.pop(); if (o && o.parentNode) o.parentNode.removeChild(o); } };
    try { build(body); } catch (e) { body.appendChild(el('<div class="fthint">حصل خطأ: ' + esc(e.message) + '</div>')); }
    return ov;
  }

  function store(k, v) {
    try { if (v === undefined) return JSON.parse(localStorage.getItem('sec6.' + k) || 'null'); localStorage.setItem('sec6.' + k, JSON.stringify(v)); } catch (e) { return null; }
  }

  function cardText(title, body, src) {
    return title + '\n\n' + body + (src ? '\n\n' + src : '') + '\n— نور الإيمان';
  }

  function actions(v, title, body, src) {
    var bar = el('<div class="ftrows"></div>');
    var bCopy = el('<button class="ftbtn">نسخ</button>');
    bCopy.onclick = function () {
      var t = cardText(title, body, src);
      try { if (navigator.clipboard) navigator.clipboard.writeText(t); } catch (e) {}
      bCopy.textContent = 'اتنسخ ✓';
      setTimeout(function () { bCopy.textContent = 'نسخ'; }, 1400);
    };
    var bShare = el('<button class="ftbtn">مشاركة</button>');
    bShare.onclick = function () {
      var t = cardText(title, body, src);
      try { if (navigator.share) navigator.share({ title: title, text: t }); else if (navigator.clipboard) navigator.clipboard.writeText(t); } catch (e) {}
    };
    bar.appendChild(bCopy); bar.appendChild(bShare);
    v.appendChild(bar);
  }

  /* ===== ١) أدعية القرآن ===== */
  function duaMain() {
    var D = (W.QURAN_DUA || []);
    screen('أدعية القرآن الكريم', function (v) {
      v.appendChild(el('<div class="fthint">' + ar(D.length) + ' دعاء من نص المصحف — كل دعاء بمرجعه. اضغط أي دعاء يفتح كامل.</div>'));
      var inp = el('<input class="ftin" type="search" placeholder="دوّر في الأدعية…" />');
      v.appendChild(inp);
      var list = el('<div class="ftlist"></div>');
      v.appendChild(list);
      function render(q) {
        list.innerHTML = '';
        var n = 0;
        D.forEach(function (d, i) {
          if (q && String(d.t).indexOf(q) < 0 && suraName(d.s).indexOf(q) < 0) return;
          n++;
          var row = el('<div class="ftrow"><div class="ftrowt">' + esc(String(d.t).slice(0, 110)) + (String(d.t).length > 110 ? '…' : '') + '</div>' +
            '<div class="fthint">' + esc(suraName(d.s)) + ' — الآية ' + ar(d.a) + '</div></div>');
          row.onclick = function () {
            screen(suraName(d.s) + ' — ' + ar(d.a), function (vv) {
              vv.appendChild(el('<div class="ftcard"><div class="fta" style="font-size:18px;line-height:2.2">' + esc(d.t) + '</div>' +
                '<div class="fthint">' + esc(suraName(d.s)) + ' — الآية ' + ar(d.a) + '</div></div>'));
              actions(vv, suraName(d.s) + ' — ' + ar(d.a), d.t, 'القرآن الكريم');
              if (i < D.length - 1) {
                var nb = el('<button class="ftbtn">الدعاء اللي بعده ›</button>');
                nb.onclick = function () { var o = stack.pop(); if (o && o.parentNode) o.parentNode.removeChild(o); list.children[i + 1] && list.children[i + 1].click(); };
                vv.appendChild(nb);
              }
            });
          };
          list.appendChild(row);
        });
        if (!n) list.appendChild(el('<div class="fthint">مفيش دعاء بالكلمة دي</div>'));
      }
      render('');
      inp.oninput = function () { render(String(inp.value || '').trim()); };
    });
  }

  /* ===== ٢) أسماء الله الحسنى ===== */
  function asmaMain() {
    var A = (W.ASMA || []);
    screen('أسماء الله الحسنى في الدعاء والحياة', function (v) {
      v.appendChild(el('<div class="fthint">' + ar(A.length) + ' اسم — لكل اسم معناه وشرحه وإزاي تعيشه في دعائك.</div>'));
      var inp = el('<input class="ftin" type="search" placeholder="دوّر على اسم…" />');
      v.appendChild(inp);
      var list = el('<div class="ftlist"></div>');
      v.appendChild(list);
      function render(q) {
        list.innerHTML = '';
        var n = 0;
        A.forEach(function (a) {
          if (q && (a.name || '').indexOf(q) < 0 && (a.meaning || '').indexOf(q) < 0) return;
          n++;
          var row = el('<div class="ftrow"><div class="ftrowt">' + esc(a.name) + '</div><div class="fthint">' + esc(a.meaning || '') + '</div></div>');
          row.onclick = function () {
            screen(a.name, function (vv) {
              var c = el('<div class="ftcard"></div>');
              c.appendChild(el('<div class="ftq">' + esc(a.name) + '</div>'));
              if (a.meaning) c.appendChild(el('<div class="fta">' + esc(a.meaning) + '</div>'));
              if (a.explain) c.appendChild(el('<div class="fthint" style="margin-top:8px">' + esc(a.explain) + '</div>'));
              vv.appendChild(c);
              actions(vv, a.name, (a.meaning || '') + '\n' + (a.explain || ''), 'أسماء الله الحسنى');
            });
          };
          list.appendChild(row);
        });
        if (!n) list.appendChild(el('<div class="fthint">مفيش اسم بالكلمة دي</div>'));
      }
      render('');
      inp.oninput = function () { render(String(inp.value || '').trim()); };
    });
  }

  if (!W.__FT_FEATURES) W.__FT_FEATURES = [];
  W.__FT_FEATURES.push({ key: 'qurandua', title: 'أدعية القرآن الكريم', sub: 'دعاء بمرجعه', run: duaMain });
  W.__FT_FEATURES.push({ key: 'asmadua', title: 'أسماء الله في الدعاء', sub: 'معنى وشرح', run: asmaMain });
})();
