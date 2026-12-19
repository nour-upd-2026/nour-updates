/* حزمة ألعاب ١: أول ١٠ ألعاب من ملف الخمسين
   ملف مستقل، ما بيعدّلش feat.js. المحتوى كله من بيانات التطبيق نفسه. */
(function () {
  'use strict';
  var W = window;
  if (W.__GAMES1__) return;
  W.__GAMES1__ = 1;

  /* ---------- أدوات ---------- */
  function el(h) { var d = document.createElement('div'); d.innerHTML = String(h).trim(); return d.firstChild; }
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ar(n) { try { return Number(n).toLocaleString('ar-EG'); } catch (e) { return String(n); } }
  function jget(k, d) { try { var v = W.localStorage.getItem(k); return (v === null || v === undefined) ? d : JSON.parse(v); } catch (e) { return d; } }
  function jset(k, v) { try { W.localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function خلط(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function نزّع(s) { return String(s || '').replace(/[\u064B-\u0652\u0670\u06D6-\u06ED\u08F0-\u08FF\u0610-\u061A]/g, ''); }
  function نور(s) { return nz(s); }
  function nz(s) { return نزّع(s); }

  /* ---------- إطار الشاشة ---------- */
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
  function closeAll() { while (stack.length) closeTop(); }

  /* ---------- بنك الآيات (من بيانات المتشابهات في التطبيق) ---------- */
  var AYAT = null;
  function بنك_الآيات() {
    if (AYAT && AYAT.length) return AYAT;
    var M = W.MUT_ALL || { sections: [] }, seen = {}, out = [];
    (M.sections || []).forEach(function (sec) {
      (sec.cards || []).forEach(function (c) {
        String(c.b || '').split('\n').forEach(function (ln) {
          var m = /^•\s*([^:]+?)\s*(\d+)\s*:\s*(.+)$/.exec(ln.trim());
          if (!m) return;
          if (m[1].indexOf('\u27F7') >= 0 || m[1].indexOf('⟷') >= 0) return;
          var نص = m[3].trim();
          if (نص.length < 12) return;
          var ref = m[1].trim() + ' ' + m[2];
          if (seen[ref]) return;
          var كلمات = نص.split(/\s+/).filter(function (x) { return x.length; });
          if (كلمات.length < 3 || كلمات.length > 14) return;
          seen[ref] = 1;
          out.push({ ref: ref, سورة: m[1].trim(), رقم: +m[2], نص: نص, كلمات: كلمات });
        });
      });
    });
    /* لو بيانات المتشابهات لسه ما نزلتش، ابنِ البنك من نص المصحف الكامل */
    if (!out.length) {
      var QT = W.QTEXT, SN = W.SURA_NAMES || [];
      if (QT && QT.s) {
        for (var su = 1; su <= QT.s.length; su++) {
          var ayat = QT.s[su - 1] || [];
          var nm = SN[su - 1] || ('سورة ' + su);
          for (var ay = 1; ay <= ayat.length; ay++) {
            var tx = String(ayat[ay - 1] || '').trim();
            if (tx.length < 12) continue;
            var ws = tx.split(/\s+/).filter(function (x) { return x.length; });
            if (ws.length < 3 || ws.length > 14) continue;
            out.push({ ref: nm + ' ' + ay, سورة: nm, رقم: ay, نص: tx, كلمات: ws });
          }
        }
      }
    }
    AYAT = out;
    return out;
  }

  /* ---------- بنك التجويد (من بطاقات التجويد جوّه التطبيق) ---------- */
  var تجويد = [
    { حكم: 'الإظهار', أمثلة: ['مَنْ آمَنَ', 'مِنْ عِلْمٍ'], شرح: 'النون الساكنة أو التنوين قبل حرف من حروف الحلق تظهر واضحة من غير غنة زائدة.' },
    { حكم: 'الإدغام', أمثلة: ['مِن رَّبِّهِمْ', 'مَن يَعْمَلْ'], شرح: 'النون الساكنة أو التنوين قبل حرف من «يرملون» تدغم، وبغنة في ينمو.' },
    { حكم: 'الإقلاب', أمثلة: ['مِن بَعْدِ', 'أَنبِئْهُمْ'], شرح: 'النون الساكنة أو التنوين قبل الباء تنقلب ميمًا مخفاة بغنة.' },
    { حكم: 'الإخفاء', أمثلة: ['مِن قَبْلِ'], شرح: 'النون الساكنة أو التنوين قبل حرف من الخمسة عشر حرفًا تخفى بغنة.' },
    { حكم: 'الإخفاء الشفوي', أمثلة: ['تَرْمِيهِم بِحِجَارَةٍ'], شرح: 'الميم الساكنة قبل الباء تخفى بغنة.' },
    { حكم: 'الإدغام المتماثل', أمثلة: ['أَضَاءَ لَهُم مَّشَوْا'], شرح: 'الميم الساكنة قبل الميم تدغم.' },
    { حكم: 'القلقلة', أمثلة: ['قَدْ أَفْلَحَ', 'أَحَدْ', 'يَجْعَلْ'], شرح: 'اضطراب الحرف عند سكونه، وحروفها «قطب جد».' },
    { حكم: 'الغنة', أمثلة: ['إِنَّ', 'ثُمَّ'], شرح: 'صفة في النون والميم، وأظهر ما تكون في المشددتين، ومقدارها حركتان.' }
  ];
  var مدود = [
    { مثال: 'قَالَ', نوع: 'المد الطبيعي', حركات: 2, شرح: 'حرف مد بلا همز ولا سكون بعده، يمد حركتين.' },
    { مثال: 'جَاءَ', نوع: 'المد المتصل', حركات: 4, شرح: 'حرف المد والهمز في كلمة واحدة، يمد أربعًا أو خمسًا.' },
    { مثال: 'بِمَا أُنزِلَ', نوع: 'المد المنفصل', حركات: 4, شرح: 'حرف المد آخر كلمة والهمز أول التالية، يمد أربعًا أو خمسًا.' },
    { مثال: 'الضَّالِّينَ', نوع: 'المد اللازم', حركات: 6, شرح: 'حرف المد وبعده سكون لازم في كلمة، يمد ست حركات.' }
  ];
  var وقف = { شرح: 'الوقف على رؤوس الآي أفضل، والوقف في وسط المعنى يفسد الكلام، فالأحسن تكمل لحد آخر الآية.' };

  /* ---------- الخزنة والنتيجة ---------- */
  function خزنة() { return jget('feat.games1.purse', { عملات: 0, نقاط: 0 }); }
  function زوّد(عملات, نقاط) { var p = خزنة(); p.عملات += عملات; p.نقاط += نقاط; jset('feat.games1.purse', p); return p; }
  function حالة(مفتاح) { return jget('feat.games1.' + مفتاح, { مستوى: 1, أفضل: 0 }); }
  function احفظ(مفتاح, s) { jset('feat.games1.' + مفتاح, s); }
  function نجوم(صح, غلط) { if (غلط === 0 && صح >= 5) return 3; if (غلط <= 2) return 2; return 1; }

  function لعبة(عنوان, مفتاح, عدد, رسم) {
    screen(عنوان, function (v) {
      var st = حالة(مفتاح), صح = 0, غلط = 0, دور = 0;
      function هيدر() {
        v.innerHTML = '';
        var p = خزنة();
        v.appendChild(el('<div class="ftpill">المستوى ' + ar(st.مستوى) + ' · ' + ar(صح) + ' صح · ' + ar(غلط) + ' غلط · ' + ar(p.عملات) + ' عملة</div>'));
      }
      function سؤال() {
        if (دور >= عدد) return خلص();
        دور++;
        هيدر();
        var رد = 0;
        try {
          رسم(v, st.مستوى, function (صح_الإجابة, شرح) {
            if (رد) return; رد = 1;
            if (صح_الإجابة) صح++; else غلط++;
            v.appendChild(el('<div class="fthint">' + (صح_الإجابة ? 'صح ✔' : 'مش صح') + (شرح ? ' — ' + esc(شرح) : '') + '</div>'));
            var b = el('<button class="ftbtn">اللي بعده</button>');
            b.onclick = سؤال;
            v.appendChild(b);
          });
        } catch (e) { v.appendChild(el('<div class="fthint">حصل خطأ في السؤال: ' + esc(e.message) + '</div>')); }
      }
      function خلص() {
        var ن = نجوم(صح, غلط), ج = زوّد(صح * 5, صح * 10);
        if (صح > st.أفضل) st.أفضل = صح;
        if (صح >= عدد - 1 && st.مستوى < 3) st.مستوى++;
        احفظ(مفتاح, st);
        v.innerHTML = '';
        v.appendChild(el('<div class="ftcard"><div class="ftq">خلصت الجولة</div><div class="fta">' + ar(صح) + ' صح من ' + ar(عدد) + '</div><div class="ftsec">نجوم ' + '★★★'.slice(0, ن) + ' · معاك ' + ar(ج.عملات) + ' عملة</div></div>'));
        var b1 = el('<button class="ftbtn">جولة تانية</button>');
        b1.onclick = function () { صح = 0; غلط = 0; دور = 0; سؤال(); };
        var b2 = el('<button class="ftbtn ghost">رجوع</button>');
        b2.onclick = closeTop;
        v.appendChild(b1); v.appendChild(b2);
      }
      سؤال();
    });
  }

  /* ================= ٢) الكلمة الهاربة ================= */
  function رسم_هاربة(v, م, done) {
    var ب = بنك_الآيات();
    if (!ب.length) return done(false, 'محتوى الآيات مش متحمّل.');
    var آية = ب[Math.floor(Math.random() * ب.length)];
    var كلمات = آية.كلمات;
    var مخفي = [];
    if (م === 3 && كلمات.length > 2) مخفي = [0, كلمات.length - 1];
    else { var pool = []; for (var i = 0; i < كلمات.length; i++) if (كلمات[i].length > 3) pool.push(i); pool = خلط(pool); مخفي = pool.slice(0, م === 1 ? 1 : 2); }
    if (!مخفي.length) مخفي = [0];
    var الهدف = مخفي[0];
    v.appendChild(el('<div class="fthint">الآية هتختفي كلمة كلمة. دوس على الفراغ واختار الكلمة الصح. ' + esc(آية.ref) + '</div>'));
    var سطر = el('<div class="ftq" style="line-height:2.2"></div>');
    v.appendChild(el('<div class="ftcard"></div>')).appendChild(سطر);
    var دقايق = 2;
    var مؤقت = setTimeout(function () {
      سطر.innerHTML = '';
      كلمات.forEach(function (w, i) {
        if (مخفي.indexOf(i) >= 0) {
          var f = el('<span role="button" tabindex="0" style="display:inline-block;min-width:56px;border-bottom:2px dashed #7ee0b8;margin:2px;cursor:pointer;text-align:center">؟</span>');
          f.onclick = function () { اسأل(); };
          f.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } };
          سطر.appendChild(f);
        } else سطر.appendChild(el('<span style="margin:2px">' + esc(w) + '</span>'));
      });
    }, دقايق * 1000);
    function اسأل() {
      v.innerHTML = '';
      v.appendChild(el('<div class="fthint">اختار الكلمة اللي كانت في الفراغ. ' + esc(آية.ref) + '</div>'));
      var صح = كلمات[الهدف], خيارات = [صح];
      while (خيارات.length < 4) {
        var o = ب[Math.floor(Math.random() * ب.length)].كلمات;
        var w = o[Math.floor(Math.random() * o.length)];
        if (w && خيارات.indexOf(w) < 0) خيارات.push(w);
      }
      خلط(خيارات).forEach(function (w) {
        var b = el('<button class="ftbtn ghost" style="display:block;width:100%;margin:6px 0">' + esc(w) + '</button>');
        b.onclick = function () { done(w === صح, w === صح ? 'الكلمة الصح: ' + صح : 'الكلمة الصح كانت: ' + صح); };
        v.appendChild(b);
      });
    }
  }

  /* ================= ٤) صياد التجويد ================= */
  function رسم_صياد(v, م, done) {
    var قاعدة = تجويد[Math.floor(Math.random() * تجويد.length)];
    var هدف = قاعدة.أمثلة[Math.floor(Math.random() * قاعدة.أمثلة.length)];
    var كلمات = [هدف];
    var أخرى = [];
    تجويد.forEach(function (x) { if (x.حكم !== قاعدة.حكم) x.أمثلة.forEach(function (w) { أخرى.push(w); }); });
    أخرى = خلط(أخرى);
    while (كلمات.length < 6 && أخرى.length) كلمات.push(أخرى.shift());
    v.appendChild(el('<div class="fthint">دوس على الكلمة اللي فيها «' + esc(قاعدة.حكم) + '».</div>'));
    var box = el('<div class="ftcard" style="line-height:2.6"></div>');
    v.appendChild(box);
    خلط(كلمات).forEach(function (w) {
      var b = el('<button class="ftbtn ghost" style="display:inline-block;margin:4px">' + esc(w) + '</button>');
      b.onclick = function () { done(w === هدف, قاعدة.شرح + ' المثال: ' + هدف); };
      box.appendChild(b);
    });
  }

  /* ================= ٥) ميزان المد ================= */
  function رسم_ميزان(v, م, done) {
    var مد = مدود[Math.floor(Math.random() * مدود.length)];
    v.appendChild(el('<div class="fthint">الكلمة دي فيها مد. اختار مقداره بالحركات.</div>'));
    v.appendChild(el('<div class="ftcard"><div class="ftq" style="font-size:30px">' + esc(مد.مثال) + '</div><div class="fta">' + esc(مد.نوع) + '</div></div>'));
    var خيارات = م === 1 ? [2, 4] : [2, 4, 6];
    خلط(خيارات).forEach(function (ح) {
      var b = el('<button class="ftbtn ghost" style="display:block;width:100%;margin:6px 0">' + ar(ح) + ' حركات</button>');
      b.onclick = function () { done(ح === مد.حركات, مد.شرح); };
      v.appendChild(b);
    });
  }

  /* ================= ٧) المتشابهات ================= */
  var أزواج = null;
  function بنك_الأزواج() {
    if (أزواج) return أزواج;
    var M = W.MUT_ALL || { sections: [] }, out = [];
    (M.sections || []).forEach(function (sec) {
      (sec.cards || []).forEach(function (c) {
        var vs = [];
        String(c.b || '').split('\n').forEach(function (ln) {
          var m = /^•\s*([^:]+?)\s*(\d+)\s*:\s*(.+)$/.exec(ln.trim());
          if (!m) return;
          if (m[1].indexOf('⟷') >= 0) return;
          var كلمات = m[3].trim().split(/\s+/);
          if (كلمات.length < 3) return;
          vs.push({ ref: m[1].trim() + ' ' + m[2], نص: m[3].trim(), كلمات: كلمات });
        });
        if (vs.length !== 2) return;
        var a = {}, فرق = [];
        vs[0].كلمات.forEach(function (w) { a[nz(w)] = 1; });
        vs[1].كلمات.forEach(function (w) { if (!a[nz(w)]) فرق.push(w); });
        if (فرق.length && فرق.length <= 3) out.push({ أول: vs[0], تاني: vs[1], فرق: فرق });
      });
    });
    أزواج = out;
    return out;
  }
  function رسم_متشابه(v, م, done) {
    var بنك = بنك_الأزواج();
    if (!بنك.length) return done(false, 'بيانات المتشابهات مش متحمّلة.');
    var ز = بنك[Math.floor(Math.random() * بنك.length)];
    var صح = ز.فرق[0];
    v.appendChild(el('<div class="fthint">الآيتين متشابهين. دوس على الكلمة اللي في التانية ومش في الأولى.</div>'));
    v.appendChild(el('<div class="ftcard"><div class="ftsec">' + esc(ز.أول.ref) + '</div><div class="ftq">' + esc(ز.أول.نص) + '</div></div>'));
    var box = el('<div class="ftcard"><div class="ftsec">' + esc(ز.تاني.ref) + '</div><div class="ftq" style="line-height:2.4"></div></div>');
    v.appendChild(box);
    var سطر = box.querySelector('.ftq');
    var خيارات = [صح];
    var كل = ز.أول.كلمات.concat(ز.تاني.كلمات);
    خلط(كل).forEach(function (w) { if (خيارات.length < 4 && خيارات.indexOf(w) < 0) خيارات.push(w); });
    ز.تاني.كلمات.forEach(function (w) {
      var s = el('<span role="button" tabindex="0" style="margin:3px;cursor:pointer;border-bottom:1px dotted rgba(255,255,255,.25)">' + esc(w) + '</span>');
      s.onclick = function () { done(w === صح, 'الكلمة اللي بتفرق: ' + صح); };
      s.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } };
      سطر.appendChild(s);
    });
  }

  /* ================= ٩) شاشة البرق ================= */
  function رسم_برق(v, م, done) {
    var ب = بنك_الآيات();
    if (!ب.length) return done(false, 'محتوى الآيات مش متحمّل.');
    var آية = ب[Math.floor(Math.random() * ب.length)];
    var كلمات = خلط(آية.كلمات);
    var ظل = 2 - (م - 1) * 0.5;
    v.appendChild(el('<div class="fthint">بص على الآية كويس. هتختفي بعد ' + ar(ظل) + ' ثانية، وبعدها رتّب كلماتها.</div>'));
    var كارت = el('<div class="ftcard"><div class="ftsec">' + esc(آية.ref) + '</div><div class="ftq">' + esc(آية.نص) + '</div></div>');
    v.appendChild(كارت);
    setTimeout(function () {
      كارت.innerHTML = '<div class="fthint">الآية اختفت. رتّب الكلمات.</div>';
      var بناء = el('<div class="ftq" style="min-height:40px;line-height:2.2"></div>');
      v.appendChild(بناء);
      var box = el('<div class="ftcard" style="line-height:2.6"></div>');
      v.appendChild(box);
      var خط = 0;
      كلمات.forEach(function (w) {
        var b2 = el('<button class="ftbtn ghost" style="display:inline-block;margin:4px">' + esc(w) + '</button>');
        b2.onclick = function () {
          if (w === آية.كلمات[خط]) {
            خط++;
            b2.style.visibility = 'hidden';
            بناء.appendChild(el('<span style="margin:2px">' + esc(w) + '</span>'));
            if (خط >= آية.كلمات.length) done(true, 'تمام، دي ' + آية.ref);
          } else done(false, 'الآية الصح: ' + آية.نص);
        };
        box.appendChild(b2);
      });
    }, ظل * 1000);
  }

  /* ================= ١٠) بناء الحرف ================= */
  function رسم_حرف(v, م, done) {
    var ب = بنك_الآيات();
    if (!ب.length) return done(false, 'محتوى الآيات مش متحمّل.');
    var آية = ب[Math.floor(Math.random() * ب.length)];
    var كلمة = آية.كلمات[Math.floor(Math.random() * آية.كلمات.length)];
    if (كلمة.length < 3) كلمة = آية.كلمات[0];
    var عدد_مخفي = م === 1 ? 1 : 2;
    var حروف = كلمة.split('');
    var مخفي = [];
    for (var i = 0; i < حروف.length; i++) if (حروف[i] !== ' ' && حروف[i].search(/[\u0621-\u064A]/) >= 0) مخفي.push(i);
    مخفي = خلط(مخفي).slice(0, عدد_مخفي).sort(function (x, y) { return x - y; });
    v.appendChild(el('<div class="fthint">كمّل الكلمة بالحروف الناقصة. الكلمة من ' + esc(آية.ref) + '</div>'));
    var عرض = el('<div class="ftq" style="font-size:30px;line-height:2"></div>');
    v.appendChild(el('<div class="ftcard"></div>')).appendChild(عرض);
    var حط = 0;
    function ارسم() {
      عرض.innerHTML = '';
      حروف.forEach(function (c, i) {
        if (مخفي.indexOf(i) >= 0 && مخفي.slice(0, حط).indexOf(i) < 0) عرض.appendChild(el('<span style="display:inline-block;min-width:26px;border-bottom:2px dashed #7ee0b8;text-align:center;margin:0 1px">؟</span>'));
        else عرض.appendChild(el('<span>' + esc(c) + '</span>'));
      });
    }
    ارسم();
    var صح_حروف = مخفي.map(function (i) { return حروف[i]; });
    var خيارات = صح_حروف.slice();
    var حروف_بديلة = 'بتثجحخدذرزسشصضطظعغفقكلمنهوي'.split('');
    while (خيارات.length < صح_حروف.length + 2) { var c2 = حروف_بديلة[Math.floor(Math.random() * حروف_بديلة.length)]; if (خيارات.indexOf(c2) < 0) خيارات.push(c2); }
    var box = el('<div class="ftcard" style="line-height:2.6"></div>');
    v.appendChild(box);
    خلط(خيارات).forEach(function (c) {
      var b3 = el('<button class="ftbtn ghost" style="display:inline-block;margin:4px;font-size:22px">' + esc(c) + '</button>');
      b3.onclick = function () {
        if (c === صح_حروف[حط]) {
          حط++;
          b3.style.visibility = 'hidden';
          ارسم();
          if (حط >= صح_حروف.length) done(true, 'الكلمة كاملة: ' + كلمة + ' — وهي في ' + آية.ref);
        } else done(false, 'الصح: ' + كلمة);
      };
      box.appendChild(b3);
    });
  }

  /* ================= ١) بستان الحفظ ================= */
  function بستان() {
    screen('بستان الحفظ', function (v) {
      var ب = بنك_الآيات();
      if (!ب.length) { v.appendChild(el('<div class="fthint">محتوى الآيات مش متحمّل.</div>')); return; }
      var بذور = [];
      for (var i = 0; i < 6 && i < ب.length; i++) بذور.push(ب[i * 7 % ب.length]);
      var g = jget('feat.games1.garden', {}) || {};
      var يوم = 86400000;
      var مواعيد = [0, 1, 3, 7];
      function حالة_شتلة(ن) { return ن >= 3 ? 'زهرة' : (ن === 0 ? 'بذرة' : 'شتلة'); }
      function مستحقة(ش) {
        if (!ش || !ش.آخر) return true;
        var ن = ش.مرات || 0;
        if (ن >= 3) return false;
        return (Date.now() - ش.آخر) >= مواعيد[ن] * يوم;
      }
      function ارسم() {
        v.innerHTML = '';
        var زهور = 0;
        بذور.forEach(function (x) { var ش = g[x.ref]; if (ش && (ش.مرات || 0) >= 3) زهور++; });
        v.appendChild(el('<div class="ftpill">' + ar(زهور) + ' زهرة من ' + ar(بذور.length) + ' · البقعة الجديدة بعد ٥ زهور</div>'));
        v.appendChild(el('<div class="fthint">كل آية شتلة. الحفظ بيزرع، والمراجعة في وقتها بتسقي. الغياب بيبطّأ الشتلة بس مايقتلهاش.</div>'));
        بذور.forEach(function (x) {
          var ش = g[x.ref] || { مرات: 0, آخر: 0 };
          var الحالة = حالة_شتلة(ش.مرات || 0);
          var بسبب = مستحقة(ش);
          var r = el('<div role="button" tabindex="0" class="ftrow"><span class="t">' + esc(x.ref) + '<br><small style="opacity:.7">' + الحالة + ' · ' + (بسبب ? 'مستحقة للسقي' : 'استنى ' + ar(مواعيد[ش.مرات || 0]) + ' يوم') + '</small></span><span class="c">' + (بسبب ? 'اسقي' : '✔') + '</span></div>');
          r.onclick = function () {
            if (!بسبب) { v.appendChild(el('<div class="fthint">الشتلة دي مكتفية دلوقتي. ارجع بعد ' + ar(مواعيد[ش.مرات || 0]) + ' يوم.</div>')); return; }
            اسقي(x, ش);
          };
          r.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } };
          v.appendChild(r);
        });
      }
      function اسقي(x, ش) {
        screen('سقي: ' + x.ref, function (v2) {
          v2.appendChild(el('<div class="fthint">رتّب كلمات الآية عشان تسقي الشتلة.</div>'));
          var بناء = el('<div class="ftq" style="min-height:40px;line-height:2.2"></div>');
          v2.appendChild(بناء);
          var box = el('<div class="ftcard" style="line-height:2.6"></div>');
          v2.appendChild(box);
          var خط = 0;
          خلط(x.كلمات).forEach(function (w) {
            var b = el('<button class="ftbtn ghost" style="display:inline-block;margin:4px">' + esc(w) + '</button>');
            b.onclick = function () {
              if (w === x.كلمات[خط]) {
                خط++; b.style.visibility = 'hidden';
                بناء.appendChild(el('<span style="margin:2px">' + esc(w) + '</span>'));
                if (خط >= x.كلمات.length) {
                  var gg = jget('feat.games1.garden', {}) || {};
                  var s = gg[x.ref] || { مرات: 0, آخر: 0 };
                  s.مرات = (s.مرات || 0) + 1; s.آخر = Date.now();
                  gg[x.ref] = s; jset('feat.games1.garden', gg);
                  زوّد(5, 10);
                  closeTop();
                  ارسم();
                }
              } else { v2.appendChild(el('<div class="fthint">مش الترتيب الصح. جرّب تاني.</div>')); }
            };
            box.appendChild(b);
          });
        });
      }
      ارسم();
    });
  }

  /* ================= ٣) سلم الآيات ================= */
  function سلم() {
    screen('سلم الآيات', function (v) {
      var ب = بنك_الآيات();
      var مجموعات = {};
      ب.forEach(function (x) { (مجموعات[x.سورة] = مجموعات[x.سورة] || []).push(x); });
      var سور = Object.keys(مجموعات).filter(function (k) { return مجموعات[k].length >= 3; });
      if (!سور.length) { v.appendChild(el('<div class="fthint">مفيش سورة عندها ٣ آيات قصيرة في البيانات.</div>')); return; }
      var st = jget('feat.games1.ladder', { سورة: '', خط: 0 });
      if (!st.سورة || !مجموعات[st.سورة]) { st.سورة = سور[0]; st.خط = 0; jset('feat.games1.ladder', st); }
      var آيات = مجموعات[st.سورة].slice().sort(function (a, c) { return a.رقم - c.رقم; }).slice(0, 6);
      v.appendChild(el('<div class="ftpill">' + esc(st.سورة) + ' · الدرجة ' + ar(Math.min(st.خط + 1, آيات.length)) + ' من ' + ar(آيات.length) + '</div>'));
      آيات.forEach(function (x, i) {
        var لمعة = i < st.خط;
        var r = el('<div role="button" tabindex="0" class="ftrow"><span class="t">' + (لمعة ? '🏮 ' : '') + 'الآية ' + ar(x.رقم) + '</span><span class="c">' + (لمعة ? 'نوّرت' : (i === st.خط ? 'دوس تلعبها' : 'مقفولة')) + '</span></div>');
        r.onclick = function () {
          if (i < st.خط) { v.appendChild(el('<div class="fthint">' + esc(x.نص) + '</div>')); return; }
          if (i > st.خط) { v.appendChild(el('<div class="fthint">خلّص اللي قبلها الأول.</div>')); return; }
          screen('الآية ' + ar(x.رقم), function (v2) {
            v2.appendChild(el('<div class="fthint">رتّب كلمات الآية.</div>'));
            var بناء = el('<div class="ftq" style="min-height:40px;line-height:2.2"></div>');
            v2.appendChild(بناء);
            var box = el('<div class="ftcard" style="line-height:2.6"></div>');
            v2.appendChild(box);
            var خط = 0;
            خلط(x.كلمات).forEach(function (w) {
              var b = el('<button class="ftbtn ghost" style="display:inline-block;margin:4px">' + esc(w) + '</button>');
              b.onclick = function () {
                if (w === x.كلمات[خط]) {
                  خط++; b.style.visibility = 'hidden';
                  بناء.appendChild(el('<span style="margin:2px">' + esc(w) + '</span>'));
                  if (خط >= x.كلمات.length) {
                    var s2 = jget('feat.games1.ladder', { سورة: st.سورة, خط: 0 });
                    s2.خط = i + 1; jset('feat.games1.ladder', s2);
                    زوّد(6, 12);
                    closeTop(); سلم();
                  }
                } else v2.appendChild(el('<div class="fthint">مش الترتيب الصح. جرّب تاني.</div>'));
              };
              box.appendChild(b);
            });
          });
        };
        r.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } };
        v.appendChild(r);
      });
      if (st.خط >= آيات.length) v.appendChild(el('<div class="ftcard"><div class="ftq">🏮 السلم نوّر كله</div><div class="fta">فانوس كبير فوق السلم. جرّب سورة تانية.</div></div>'));
      var b2 = el('<button class="ftbtn ghost">سورة تانية</button>');
      b2.onclick = function () {
        var i = سور.indexOf(st.سورة);
        jset('feat.games1.ladder', { سورة: سور[(i + 1) % سور.length], خط: 0 });
        سلم();
      };
      v.appendChild(b2);
    });
  }

  /* ================= ٦) طريق الوقف ================= */
  function طريق() {
    screen('طريق الوقف', function (v) {
      var ب = بنك_الآيات();
      if (ب.length < 3) { v.appendChild(el('<div class="fthint">محتوى الآيات مش متحمّل.</div>')); return; }
      var سورة = ب[Math.floor(Math.random() * ب.length)].سورة;
      var آيات = ب.filter(function (x) { return x.سورة === سورة; }).sort(function (a, c) { return a.رقم - c.رقم; }).slice(0, 3);
      if (آيات.length < 2) آيات = ب.slice(0, 3);
      var نقاط = [];
      آيات.forEach(function (x) { x.كلمات.forEach(function (w, i) { نقاط.push({ كلمة: w, آخر_آية: i === x.كلمات.length - 1, ref: x.ref }); }); });
      var موضع = 0, أخطاء = 0, أسئلة = 0, خطوات = 0;
      v.appendChild(el('<div class="fthint">' + وقف.شرح + '</div>'));
      var مسار = el('<div class="ftcard" style="line-height:2.2"></div>');
      v.appendChild(مسار);
      function ارسم() {
        مسار.innerHTML = '';
        for (var i = 0; i < نقاط.length; i++) {
          var ن = نقاط[i];
          var لون = i < موضع ? '#25d08c' : 'rgba(255,255,255,.25)';
          مسار.appendChild(el('<span style="margin:2px;color:' + لون + '">' + esc(ن.كلمة) + '</span>'));
          if (ن.آخر_آية) مسار.appendChild(el('<span style="margin:2px;color:#f4c542">۞</span>'));
        }
      }
      function سؤال() {
        if (موضع >= نقاط.length) { نهاية(); return; }
        var ن = نقاط[موضع];
        v.innerHTML = '';
        v.appendChild(el('<div class="fthint">' + وقف.شرح + '</div>'));
        var كارت = el('<div class="ftcard"><div class="ftq">' + esc(ن.كلمة) + '</div><div class="ftsec">' + (ن.آخر_آية ? 'دي آخر آية' : 'لسه في نص الكلام') + ' · ' + esc(ن.ref) + '</div></div>');
        v.appendChild(كارت);
        var b1 = el('<button class="ftbtn">أقف هنا</button>');
        var b2 = el('<button class="ftbtn ghost">أكمل</button>');
        b1.onclick = function () { قرر(true); };
        b2.onclick = function () { قرر(false); };
        v.appendChild(b1); v.appendChild(b2);
      }
      function قرر(يقف) {
        var ن = نقاط[موضع];
        var صح = (يقف === ن.آخر_آية);
        أسئلة++;
        if (صح) { زوّد(3, 6); موضع++; }
        else { أخطاء++; موضع = Math.max(0, موضع - 2); }
        if (أخطاء >= 3) return نهاية();
        if (موضع >= نقاط.length) return نهاية();
        سؤال();
      }
      function نهاية() {
        v.innerHTML = '';
        var ن = نجوم(أسئلة - أخطاء, أخطاء);
        v.appendChild(el('<div class="ftcard"><div class="ftq">خلصت الطريق</div><div class="fta">' + ar(Math.max(0, أسئلة - أخطاء)) + ' قرار صح من ' + ar(أسئلة) + '</div><div class="ftsec">نجوم ' + '★★★'.slice(0, ن) + '</div></div>'));
        var b = el('<button class="ftbtn">طريق تاني</button>');
        b.onclick = طريق;
        v.appendChild(b);
      }
      سؤال();
    });
  }

  /* ================= ٨) خريطة السور ================= */
  function خريطة() {
    screen('خريطة السور', function (v) {
      var S = W.QURAN_INDEX || [];
      if (!S.length) { v.appendChild(el('<div class="fthint">بيانات السور مش متحمّلة.</div>')); return; }
      var ملون = jget('feat.games1.surahs', {}) || {};
      v.appendChild(el('<div class="ftpill">' + ar(Object.keys(ملون).length) + ' من ' + ar(S.length) + ' منطقة اتلوّنت</div>'));
      v.appendChild(el('<div class="fthint">كل سورة منطقة. دوس عليها تجاوب ٣ حاجات وتلوّنها.</div>'));
      var شبكة = el('<div style="display:flex;flex-wrap:wrap;gap:6px"></div>');
      S.forEach(function (x) {
        var م = ملون[x.n];
        var b = el('<button class="ftbtn' + (م ? '' : ' ghost') + '" style="min-width:52px;padding:8px;font-size:14px">' + ar(x.n) + '</button>');
        b.onclick = function () { منطقة(x); };
        شبكة.appendChild(b);
      });
      v.appendChild(شبكة);
      function منطقة(x) {
        screen('سورة ' + ar(x.n), function (v2) {
          var أسئلة = [
            { س: 'اسم السورة رقم ' + ar(x.n) + '؟', صح: x.name, خيارات: خلط([x.name].concat(خلط(S).filter(function (y) { return y.name !== x.name; }).slice(0, 3).map(function (y) { return y.name; }))) },
            { س: 'مكية ولا مدنية؟', صح: x.place, خيارات: خلط(['مكية', 'مدنية']) },
            { س: 'عدد آياتها كام؟', صح: ar(x.ayat), خيارات: خلط([ar(x.ayat), ar(x.ayat + 7), ar(Math.max(3, x.ayat - 5))]) }
          ];
          var خطوة = 0, صح = 0;
          function اسأل() {
            if (خطوة >= أسئلة.length) return خلص();
            var س = أسئلة[خطوة];
            v2.innerHTML = '';
            v2.appendChild(el('<div class="ftpill">' + ar(خطوة + 1) + ' من ' + ar(أسئلة.length) + '</div>'));
            v2.appendChild(el('<div class="ftq" style="margin-bottom:10px">' + esc(س.س) + '</div>'));
            س.خيارات.forEach(function (c) {
              var b = el('<button class="ftbtn ghost" style="display:block;width:100%;margin:6px 0">' + esc(c) + '</button>');
              b.onclick = function () { if (c === س.صح) صح++; خطوة++; اسأل(); };
              v2.appendChild(b);
            });
          }
          function خلص() {
            var م = jget('feat.games1.surahs', {}) || {};
            if (صح >= 2) { م[x.n] = 1; jset('feat.games1.surahs', م); زوّد(8, 15); }
            v2.innerHTML = '';
            v2.appendChild(el('<div class="ftcard"><div class="ftq">سورة ' + esc(x.name) + '</div><div class="fta">' + ar(صح) + ' من ' + ar(أسئلة.length) + ' صح</div><div class="ftsec">' + esc(x.place) + ' · ' + ar(x.ayat) + ' آية · ' + esc(x.topic || '') + '</div></div>'));
            var b = el('<button class="ftbtn">رجوع للخريطة</button>');
            b.onclick = function () { closeTop(); خريطة(); };
            v2.appendChild(b);
          }
          اسأل();
        });
      }
    });
  }

  /* ---------- التسجيل ---------- */
  var FEATS = [
    { key: 'g1bustan', title: 'بستان الحفظ', sub: 'آية شتلة، والمراجعة سقي', run: بستان },
    { key: 'g2hariba', title: 'الكلمة الهاربة', sub: 'الكلمات بتختفي وانت تلحقها', run: function () { لعبة('الكلمة الهاربة', 'g2hariba', 6, رسم_هاربة); } },
    { key: 'g3sallam', title: 'سلم الآيات', sub: 'اطلع درجة درجة لحد الفانوس', run: سلم },
    { key: 'g4sayyad', title: 'صياد التجويد', sub: 'امسك الكلمة اللي فيها الحكم', run: function () { لعبة('صياد التجويد', 'g4sayyad', 6, رسم_صياد); } },
    { key: 'g5mizan', title: 'ميزان المد', sub: 'اختار مقدار المد بالحركات', run: function () { لعبة('ميزان المد', 'g5mizan', 6, رسم_ميزان); } },
    { key: 'g6tariq', title: 'طريق الوقف', sub: 'أقف ولا أكمل', run: طريق },
    { key: 'g7mutashabih', title: 'المتشابهات', sub: 'الكلمة اللي بتفرق بين الآيتين', run: function () { لعبة('المتشابهات', 'g7mutashabih', 6, رسم_متشابه); } },
    { key: 'g8khareta', title: 'خريطة السور', sub: '١١٤ منطقة، كل واحدة سورة', run: خريطة },
    { key: 'g9barq', title: 'شاشة البرق', sub: 'بص وافتكر ورتّب', run: function () { لعبة('شاشة البرق', 'g9barq', 5, رسم_برق); } },
    { key: 'g10harf', title: 'بناء الحرف', sub: 'كمّل الكلمة الناقصة', run: function () { لعبة('بناء الحرف', 'g10harf', 6, رسم_حرف); } }
  ];
  function سجّل() {
    var arr = W.__FT_FEATURES;
    if (!arr) return false;
    FEATS.forEach(function (f) {
      var has = false;
      arr.forEach(function (x) { if (x && x.key === f.key) has = true; });
      if (!has) arr.push(f);
    });
    return true;
  }
  if (!سجّل()) { var n = 0; var t = setInterval(function () { if (سجّل() || ++n > 200) clearInterval(t); }, 50); }
})();
