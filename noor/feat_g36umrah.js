/* feat_g36umrah.js — دليل الحج والعمرة خطوة بخطوة، أوفلاين.
   الخطوات والمواقيت والعدادات محفوظة على الجهاز. الآيات بتتقري من نص القرآن الموجود في التطبيق.
   ملف مستقل: مابيلمسش feat.js ولا app.js. التخزين تحت feat.g36umrah. */
(function () {
  'use strict';
  var W = window;
  if (W.__FT_UMRAH__) return;
  W.__FT_UMRAH__ = 1;
  var AR = '٠١٢٣٤٥٦٧٨٩';
  function ad(s) { return String(s).replace(/[0-9]/g, function (c) { return AR.charAt(+c); }); }
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function el(h) { var d = document.createElement('div'); d.innerHTML = String(h).trim(); return d.firstChild; }
  function btn(l, g) { return el('<button class="ftbtn' + (g ? ' ghost' : '') + '">' + esc(l) + '</button>'); }
  function store(k, v) {
    try {
      if (v === undefined) { var x = W.localStorage.getItem('feat.' + k); return x ? JSON.parse(x) : null; }
      W.localStorage.setItem('feat.' + k, JSON.stringify(v)); return v;
    } catch (e) { return null; }
  }
  var stack = [];
  function screen(t, build) {
    var ov = el('<div class="ftov"></div>');
    var bar = el('<div class="ftbar"><button class="ftback" aria-label="رجوع">\u2039</button><div class="fttitle">' + esc(t) + '</div><button class="ftx" aria-label="قفل">\u00D7</button></div>');
    var body = el('<div class="ftbody"></div>');
    ov.appendChild(bar); ov.appendChild(body); document.body.appendChild(ov); stack.push(ov);
    bar.querySelector('.ftback').onclick = function () { closeTop(); };
    bar.querySelector('.ftx').onclick = function () { closeAll(); };
    try { build(body, ov); } catch (e) { body.appendChild(el('<div class="fthint">افتح الشاشة تاني.</div>')); }
    return ov;
  }
  function closeTop() { var ov = stack.pop(); if (ov && ov.parentNode) ov.parentNode.removeChild(ov); }
  function closeAll() { while (stack.length) closeTop(); }
  function ayah(s, a) {
    try { var T = W.QTEXT; if (T && T.s && T.s[s - 1] && T.s[s - 1][a - 1]) return T.s[s - 1][a - 1]; } catch (e) {}
    return '';
  }
  function wc(n) { return (n >= 3 && n <= 10) ? 'خطوات' : 'خطوة'; }
  function verseBox(s, a, name) {
    var t = ayah(s, a);
    if (!t) return '';
    return '<div class="ftcard" style="background:rgba(37,208,140,.08)"><div style="font-size:19px;line-height:2.1">' + esc(t) + '</div><div class="ftsec">' + esc(name) + ' · آية ' + ad(a) + '</div></div>';
  }

  /* ---------- خطوات العمرة ---------- */
  var UMRA = [
    { t: '١. الإحرام والنية', p: 'الميقات (لأهل مصر: الجحفة / رابغ)', d: ['اغتسل وتنظّف ولبس لبس الإحرام قبل الميقات.', 'في الميقات انوِ العمرة بقلبك، والتلفّظ بالنية سُنّة عند كثير من أهل العلم.', 'بعد النية يبدأ الإحرام: ممنوع الطيب، وقص الشعر والأظافر، والصيد، والجماع.'], say: 'التلبية: «لَبَّيْكَ اللَّهُمَّ لَبَّيْكَ، لَبَّيْكَ لَا شَرِيكَ لَكَ لَبَّيْكَ، إِنَّ الْحَمْدَ وَالنِّعْمَةَ لَكَ وَالْمُلْكَ، لَا شَرِيكَ لَكَ» — رواه البخاري ومسلم', note: 'لو عدّيت الميقات من غير إحرام لازم ترجع للميقات وتحرم منه.' },
    { t: '٢. التلبية في الطريق', p: 'من الميقات لحد ما تشوف الكعبة', d: ['كرّر التلبية بصوت عالي (الرجال) وهادي (النساء) في الطريق.', 'قبل الطواف تسكت عن التلبية.'], note: 'التلبية مش شرط بصيغة واحدة، وأي زيادة عليها ثابتة عن النبي ﷺ تجوز.' },
    { t: '٣. الطواف سبعة أشواط', p: 'المسجد الحرام — الكعبة', d: ['ابدأ من الحجر الأسود، وخلي الكعبة على يسارك.', 'كل شوط من الحجر الأسود للحجر الأسود = شوط واحد.', 'في كل شوط قل الذكر والدعاء اللي تحبه، ومفيش ذكر مخصوص لكل شوط لازم.'], say: 'عند الحجر الأسود: «بِسْمِ اللهِ وَاللهُ أَكْبَر»', note: 'ستة أشواط مش كفاية — لازم سبعة كاملة. لو شككت عدّ على الأقل.' },
    { t: '٤. ركعتان عند مقام إبراهيم', p: 'المسجد الحرام', d: ['صلِّ ركعتين بعد الطواف، والأفضل قريب من مقام إبراهيم لو أمكن.', 'اشرب من ماء زمزم.'], note: 'الزحمة مش عذر تسيب الركعتين — صلّيهما في أي مكان في المسجد.' },
    { t: '٥. السعي سبعة أشواط', p: 'بين الصفا والمروة', d: ['اطلع على الصفا وابدأ منها، والمروة نهاية الشوط.', 'من الصفا للمروة شوط، ومن المروة للصفا شوط، والمجموع سبعة.', 'الرجال يسرعون بين العلمين الأخضرين.'], note: 'السعي سبعة أشواط بعدد الطواف، مش أربعة.' },
    { t: '٦. الحلق أو التقصير', p: 'بعد السعي', d: ['احلق شعرك كله أو قصّر من كل جهة.', 'بكده تتحلل من الإحرام وتخلص العمرة.'], note: 'التقصير من جهة واحدة مش كافي عند جمهور أهل العلم.' }
  ];
  /* ---------- خطوات الحج ---------- */
  var HAJJ = [
    { t: 'يوم ٨ — التروية', p: 'منى', d: ['أحرم بالحج إن كنت مش محرم (الميقات أو من مكة لأهلها).', 'روح منى وصلّي فيها الظهر والعصر والمغرب والعشاء والفجر قصرًا بلا جمع.', 'بتّ في منى.'], note: 'اللي رايح الحج متمتع لازم يهلّ بالحج يوم التروية.' },
    { t: 'يوم ٩ — عرفة', p: 'عرفة ثم مزدلفة', d: ['الوقوف بعرفة هو ركن الحج الأعظم.', 'الوقت من زوال الشمس يوم عرفة لحد غروبها.', 'بعد الغروب روح مزدلفة، وصلّي المغرب والعشاء جمع تأخير، وبتّ هناك.'], say: 'أكثر دعاء يوم عرفة: «لَا إِلَهَ إِلَّا اللهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِير»', note: 'لو خرجت من عرفة قبل الغروب لازم ترجع — الوقوف لحد الغروب.' },
    { t: 'يوم ١٠ — النحر', p: 'منى ومكة', d: ['ارمِ جمرة العقبة (الكبرى) بسبع حصيات، كل حصاة تكبيرة.', 'اذبح الهدي لو كنت متمتع أو قارن.', 'احلق أو قصّر، وبكده تتحلل التحلل الأول.', 'روح مكة وطُف طواف الإفاضة، واسعَ سعي الحج لو لزم.'], note: 'ترتيب الرمي ثم الحلق ثم الطواف سُنّة في الترتيب، والجهل فيه لا يبطل الحج عند جمهور أهل العلم.' },
    { t: 'أيام ١١ و١٢ — التشريق', p: 'منى', d: ['ارمِ الجمرات الثلاث (الصغرى ثم الوسطى ثم الكبرى) كل واحدة بسبع حصيات بعد الزوال.', 'بتّ في منى.', 'لو مشيت يوم ١٢ قبل الغروب فده التعجّل المسموح.'], note: 'الرمي قبل الزوال مش صحيح عند جمهور أهل العلم.' },
    { t: 'يوم ١٣ — للمتأخر', p: 'منى', d: ['لو بتّ ليلة ١٣ ارمِ الجمرات الثلاث بعد الزوال.', 'بعدها تقدر تنزل من منى.'], note: '' },
    { t: 'طواف الوداع', p: 'المسجد الحرام', d: ['آخر شيء قبل السفر: طواف الوداع سبعة أشواط بغير سعي.', 'بعد الطواف تخرج من مكة.'], note: 'الحائض لا تطوف طواف الوداع، وتسافر بلا حرج.' }
  ];
  var MIQAT = [
    { t: 'الجحفة (رابغ)', d: 'ميقات أهل مصر والمغرب والشام ومن جاء من جهتهم. أغلب المصريين بيهلّوا من هنا أو قبلها في الطيارة.' },
    { t: 'ذو الحليفة (أبيار علي)', d: 'ميقات أهل المدينة ومن جاء من جهتهم.' },
    { t: 'قرن المنازل (السيل)', d: 'ميقات أهل نجد والطائف ومن جاء من جهتهم.' },
    { t: 'يلملم', d: 'ميقات أهل اليمن ومن جاء من جهتهم.' },
    { t: 'ذات عرق', d: 'ميقات أهل العراق ومن جاء من جهتهم.' }
  ];

  /* ---------- عدادات ---------- */
  function counters(v) {
    var c = store('g36umrah.count') || { t: 0, s: 0, j: 0 };
    function draw() {
      v.innerHTML = '';
      v.appendChild(el('<div class="fthint">عدّاد لمس. العدد بيتحفظ لوحده، وتقدر تصفّره قبل أي منسك جديد.</div>'));
      var rows = [
        ['t', 'الطواف', 7], ['s', 'السعي', 7], ['j', 'الجمرات', 49]
      ];
      rows.forEach(function (r) {
        var n = Math.max(0, Math.min(r[2], c[r[0]] || 0));
        var card = el('<div class="ftcard"><div class="ftq">' + esc(r[1]) + ': ' + ad(n) + ' من ' + ad(r[2]) + '</div><div class="fta" style="font-size:16px">' + new Array(n + 1).join('●') + new Array(r[2] - n + 1).join('○') + '</div></div>');
        var add = btn('+١'); add.onclick = function () { c[r[0]] = Math.min(r[2], (c[r[0]] || 0) + 1); store('g36umrah.count', c); draw(); };
        var sub = btn('−١', true); sub.onclick = function () { c[r[0]] = Math.max(0, (c[r[0]] || 0) - 1); store('g36umrah.count', c); draw(); };
        var zero = btn('تصفير', true); zero.onclick = function () { c[r[0]] = 0; store('g36umrah.count', c); draw(); };
        v.appendChild(card); v.appendChild(add); v.appendChild(sub); v.appendChild(zero);
      });
      v.appendChild(el('<div class="fthint">عداد الجمرات ٤٩ = ٢١ حصاة في يوم النحر (جمرة واحدة) + ٢١ في ١١ + ٢١ في ١٢. لو متأخر ليوم ١٣ يبقى ٧٠.</div>'));
    }
    draw();
  }

  /* ---------- عرض مجموعة خطوات ---------- */
  function steps(list, key, title) {
    screen(title, function (v) {
      var done = store('g36umrah.done') || {};
      v.appendChild(el('<div class="fthint">دليل تنظيمي للتعليم والترتيب، والفتوى للجهات المختصة. دوس على الخطوة تفتح تفاصيلها.</div>'));
      var doneN = 0;
      for (var i = 0; i < list.length; i++) if (done[key + i]) doneN++;
      v.appendChild(el('<div class="ftpill">خلصت ' + ad(doneN) + ' من ' + ad(list.length) + ' خطوة</div>'));
      for (var j = 0; j < list.length; j++) {
        (function (idx) {
          var st = list[idx];
          var row = el('<div role="button" tabindex="0" class="ftrow"><span class="r">' + (done[key + idx] ? '✔ ' : '') + esc(st.t) + '</span><span class="c">' + esc(st.p) + '</span></div>');
          row.onclick = function () { detail(list, key, idx); };
          row.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } };
          v.appendChild(row);
        })(j);
      }
      if (key === 'h') {
        var m = btn('مواقيت الإحرام', true);
        m.onclick = function () { miqat(); };
        v.appendChild(m);
      }
    });
  }
  function detail(list, key, idx) {
    var st = list[idx];
    screen(st.t, function (v) {
      v.appendChild(el('<div class="ftpill">' + esc(st.p) + '</div>'));
      for (var i = 0; i < st.d.length; i++) v.appendChild(el('<div class="ftcard" style="font-size:17px;line-height:1.95">' + esc(st.d[i]) + '</div>'));
      if (st.say) v.appendChild(el('<div class="ftcard" style="background:rgba(37,208,140,.09);font-size:17px;line-height:2">' + esc(st.say) + '</div>'));
      if (st.note) v.appendChild(el('<div class="fthint">تنبيه: ' + esc(st.note) + '</div>'));
      if (idx === 0 && key === 'u') { v.appendChild(el(verseBox(2, 196, 'البقرة'))); v.appendChild(el(verseBox(3, 97, 'آل عمران'))); }
      if (idx === 1 && key === 'h') { v.appendChild(el(verseBox(2, 198, 'البقرة'))); v.appendChild(el(verseBox(2, 197, 'البقرة'))); }
      if (idx === 2 && key === 'h') { v.appendChild(el(verseBox(22, 28, 'الحج'))); v.appendChild(el(verseBox(2, 203, 'البقرة'))); }
      if (idx === 5 && key === 'h') { v.appendChild(el(verseBox(22, 29, 'الحج'))); }
      var done = store('g36umrah.done') || {};
      var b = btn(done[key + idx] ? 'شيل علامة الإنجاز' : 'خلصت الخطوة');
      b.onclick = function () {
        if (done[key + idx]) delete done[key + idx]; else done[key + idx] = 1;
        store('g36umrah.done', done);
        b.textContent = done[key + idx] ? 'شيل علامة الإنجاز' : 'خلصت الخطوة';
      };
      v.appendChild(b);
      if (idx < list.length - 1) {
        var n = btn('اللي بعدها', true);
        n.onclick = function () { closeTop(); detail(list, key, idx + 1); };
        v.appendChild(n);
      }
    });
  }
  function miqat() {
    screen('مواقيت الإحرام', function (v) {
      for (var i = 0; i < MIQAT.length; i++) v.appendChild(el('<div class="ftcard"><div class="ftq">' + esc(MIQAT[i].t) + '</div><div class="fta" style="font-size:16px">' + esc(MIQAT[i].d) + '</div></div>'));
      v.appendChild(el(verseBox(22, 26, 'الحج')));
    });
  }
  function mainScreen() {
    screen('دليل الحج والعمرة', function (v) {
      v.appendChild(el('<div class="fthint">الدليل مقسّم مناسك العمرة ومناسك الحج بالترتيب، ومعاه مواقيت الإحرام وعدادات الطواف والسعي والجمرات. كله أوفلاين والآيات من نص القرآن اللي جوه التطبيق.</div>'));
      var u = btn('مناسك العمرة — ' + ad(UMRA.length) + ' ' + wc(UMRA.length));
      u.onclick = function () { steps(UMRA, 'u', 'مناسك العمرة'); };
      var h = btn('مناسك الحج — ' + ad(HAJJ.length) + ' ' + wc(HAJJ.length));
      h.onclick = function () { steps(HAJJ, 'h', 'مناسك الحج'); };
      var m = btn('مواقيت الإحرام', true);
      m.onclick = function () { miqat(); };
      var c = btn('عدادات الطواف والسعي والجمرات', true);
      c.onclick = function () { screen('العدادات', function (v2) { counters(v2); }); };
      v.appendChild(u); v.appendChild(h); v.appendChild(m); v.appendChild(c);
      v.appendChild(el('<div class="fthint">مفيش هنا فتوى ولا نص ديني منسوب من غير مرجع. اللي محتاج حكم شرعي في حالة معيّنة يرجع لجهة مختصة.</div>'));
    });
  }

  var LIST = [{ key: 'g36umrah', title: 'دليل الحج والعمرة', sub: 'خطوة بخطوة · مواقيت · عدادات', run: mainScreen }];
  function addTiles() {
    try {
      var g = document.getElementById('ftgrid');
      if (!g) return;
      for (var i = 0; i < LIST.length; i++) {
        var f = LIST[i];
        if (g.querySelector('[data-ft="' + f.key + '"]')) continue;
        var t = el('<div role="button" tabindex="0" class="tile" data-ft="' + f.key + '">' + esc(f.title) + '<small>' + esc(f.sub || '') + '</small></div>');
        (function (k) { t.onclick = function () { try { W.__FT_OPEN(k); } catch (e) {} }; t.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } }; })(f.key);
        g.appendChild(t);
      }
    } catch (e) {}
  }
  function reg() {
    var F = W.__FT_FEATURES;
    if (!F || !F.push || W.__FT_UMRAH_REG) return;
    W.__FT_UMRAH_REG = 1;
    for (var i = 0; i < LIST.length; i++) F.push(LIST[i]);
    try { if (W.__FT_ALL) W.__FT_ALL = F.slice(); } catch (e) {}
    addTiles();
  }
  if (W.__FT_FEATURES) reg();
  else { document.addEventListener('DOMContentLoaded', reg); W.addEventListener('load', reg); }
})();
