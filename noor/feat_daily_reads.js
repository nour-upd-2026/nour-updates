/* feat_daily_reads.js — تلات حزم في ملف واحد
   «أدوات يومية» (١٠): dy_tasbeeh · dy_salat · dy_athkar · dy_sleep · dy_dua · dy_zakat · dy_hijri · dy_events · dy_dates · dy_plan
   «قراءة وحفظ» (٣): rd_resume · rd_mood · rd_hifz
   «تحفيز» (٣): mo_points · mo_board · mo_badges
   ملف مستقل زي feat_azkar.js. كله أوفلاين، ومحتاجهوش نت ولا صلاحيات، واللي بيتحفظ بيتحفظ في localStorage. */
(function (W) {
  'use strict';
  function jget(k, d) { try { var v = W.localStorage.getItem('feat.' + k); return (v === null || v === undefined) ? d : JSON.parse(v); } catch (e) { return d; } }
  function jset(k, v) { try { W.localStorage.setItem('feat.' + k, JSON.stringify(v)); } catch (e) {} }
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var AR = '٠١٢٣٤٥٦٧٨٩';
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return AR.charAt(+d); }); }
  function el(h) { var d = document.createElement('div'); d.innerHTML = String(h).trim(); return d.firstChild; }
  function copyText(txt) {
    txt = String(txt || '');
    if (!txt) return false;
    try {
      var ta = document.createElement('textarea');
      ta.value = txt;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-2000px';
      document.body.appendChild(ta);
      ta.select();
      ta.setSelectionRange(0, txt.length);
      var ok = document.execCommand('copy');
      document.body.removeChild(ta);
      if (ok) return true;
    } catch (e) {}
    try {
      if (W.navigator && W.navigator.clipboard && W.navigator.clipboard.writeText) {
        W.navigator.clipboard.writeText(txt);
        return true;
      }
    } catch (e) {}
    return false;
  }
  function pad(n) { n = parseInt(n, 10) || 0; return (n < 10 ? '0' : '') + n; }
  function dayKey(d) { d = d || new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function now() { return Date.now(); }

  /* تطبيع عربي: نشيل التشكيل ونوحّد الحروف */
  function norm(s) {
    return String(s || '')
      .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640\u08D3-\u08FF]/g, '')
      .replace(/[أإآٱ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ة/g, 'ه')
      .replace(/ؤ/g, 'و')
      .replace(/ئ/g, 'ي')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();
  }

  function injectCss() {
    if (document.getElementById('soCss')) return;
    var css = ''
      + '.soov{position:fixed;inset:0;z-index:60;display:flex;flex-direction:column;background:linear-gradient(180deg,var(--bg2,#0c1512),var(--bg,#070c0a))}'
      + '.sobar{display:flex;align-items:center;gap:10px;padding:12px 14px;border-bottom:1px solid var(--line,#22352c);background:rgba(7,12,10,.95)}'
      + '.soback,.sox{background:rgba(255,255,255,.06);border:1px solid var(--line,#22352c);color:var(--txt,#eef6f1);width:38px;height:38px;border-radius:12px;font-size:20px;line-height:1;font-family:inherit;flex:0 0 38px}'
      + '.sotitle{flex:1;font-weight:700;font-size:17px}'
      + '.sobody{flex:1;overflow-y:auto;padding:14px;width:100%;max-width:760px;margin:0 auto}'
      + '.socard{background:var(--card,#121e19);border:1px solid var(--line,#22352c);border-radius:16px;padding:14px;margin-bottom:12px}'
      + '.somid{font-size:17px;font-weight:700;margin-bottom:6px}'
      + '.somuted{color:var(--muted,#93aa9f);font-size:13px;line-height:1.8}'
      + '.sobtn{background:var(--acc,#25d08c);color:#04140e;border:0;border-radius:12px;padding:10px 13px;font-family:inherit;font-size:14px;font-weight:700;cursor:pointer}'
      + '.sobtn.ghost{background:transparent;border:1px solid var(--line,#22352c);color:var(--txt,#eef6f1)}'
      + '.sobtn:disabled{opacity:.45}'
      + '.sorow{display:flex;gap:10px;flex-wrap:wrap;margin-top:10px}'
      + '.sorow>button{flex:1 1 auto}'
      + '.soinput{width:100%;box-sizing:border-box;background:rgba(255,255,255,.04);border:1px solid var(--line,#22352c);border-radius:12px;color:var(--txt,#eef6f1);font-family:inherit;font-size:15px;padding:11px 13px}'
      + '.sochips{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}'
      + '.sochip{border:1px solid var(--line,#22352c);background:transparent;color:var(--txt,#eef6f1);border-radius:999px;padding:7px 12px;font-family:inherit;font-size:13px;cursor:pointer}'
      + '.sochip.on{background:var(--acc,#25d08c);color:#04140e;border-color:var(--acc,#25d08c)}'
      + '.soitem{display:flex;gap:10px;padding:11px 0;border-bottom:1px dashed rgba(255,255,255,.08);cursor:pointer}'
      + '.soitem:last-child{border-bottom:0}'
      + '.soitem .son{flex:1;font-size:14px;line-height:1.7;min-width:0}'
      + '.soitem .soc{color:var(--muted,#93aa9f);font-size:11px;white-space:nowrap;align-self:flex-start;padding-top:2px}'
      + '.sotag{display:inline-block;font-size:11px;padding:1px 7px;border-radius:999px;background:rgba(37,208,140,.16);color:var(--acc,#25d08c);margin-inline-start:6px}'
      + '.sotag.gold{background:rgba(242,193,78,.16);color:var(--gold,#f2c14e)}'
      + '.soempty{border:1px dashed rgba(255,255,255,.18);border-radius:14px;padding:14px;color:var(--muted,#93aa9f);font-size:13px;line-height:1.8}'
      + '.sotxt{font-size:15px;line-height:2;white-space:pre-wrap}'
      + '.sohl{background:rgba(242,193,78,.35);border-radius:4px;padding:0 2px}'
      + '.sosent{display:inline;cursor:pointer}'
      + '.sosent.c1{background:rgba(242,193,78,.35);border-radius:4px}'
      + '.sosent.c2{background:rgba(37,208,140,.3);border-radius:4px}'
      + '.sosent.c3{background:rgba(226,86,77,.28);border-radius:4px}'
      + '.soprog{height:8px;border-radius:6px;background:rgba(255,255,255,.08);overflow:hidden;margin:8px 0}'
      + '.soprog>i{display:block;height:100%;background:var(--acc,#25d08c)}';
    var st = document.createElement('style');
    st.id = 'soCss';
    st.textContent = css;
    document.head.appendChild(st);
  }

  var stack = [];
  function screen(title, build) {
    injectCss();
    var ov = el('<div class="soov"></div>');
    var bar = el('<div class="sobar"><button class="soback" aria-label="رجوع">\u2039</button><div class="sotitle">' + esc(title) + '</div><button class="sox" aria-label="قفل">\u00D7</button></div>');
    var body = el('<div class="sobody"></div>');
    ov.appendChild(bar); ov.appendChild(body);
    document.body.appendChild(ov);
    stack.push(ov);
    var timers = [], cleaners = [];
    var api = { body: body, ov: ov, every: function (ms, fn) { var id = setInterval(fn, ms); timers.push(id); return id; }, onClose: function (f) { cleaners.push(f); } };
    function close() {
      timers.forEach(clearInterval);
      cleaners.forEach(function (f) { try { f(); } catch (e) {} });
      var i = stack.indexOf(ov);
      if (i >= 0) stack.splice(i, 1);
      if (ov.parentNode) ov.parentNode.removeChild(ov);
    }
    bar.querySelector('.soback').onclick = function () { close(); };
    bar.querySelector('.sox').onclick = function () { closeAll(); };
    ov.__close = close;
    try { build(body, api); } catch (e) { body.appendChild(el('<div class="socard">حصل خطأ في الشاشة: ' + esc(e.message) + '</div>')); }
    return ov;
  }
  function close() { var ov = stack.pop(); if (ov && ov.__close) ov.__close(); }
  function closeAll() { while (stack.length) close(); }

  /* =====================================================================
     أدوات مشتركة: تقويم هجري + محتوى الأذكار والأدعية
     ===================================================================== */
  function jdFromG(gy, gm, gd) {
    var a = Math.floor((14 - gm) / 12);
    var y = gy + 4800 - a;
    var m = gm + 12 * a - 3;
    return gd + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4)
      - Math.floor(y / 100) + Math.floor(y / 400) - 32045;
  }
  function gFromJd(jd) {
    var a = jd + 32044;
    var b = Math.floor((4 * a + 3) / 146097);
    var c = a - Math.floor(146097 * b / 4);
    var d = Math.floor((4 * c + 3) / 1461);
    var e = c - Math.floor(1461 * d / 4);
    var m = Math.floor((5 * e + 2) / 153);
    var day = e - Math.floor((153 * m + 2) / 5) + 1;
    var month = m + 3 - 12 * Math.floor(m / 10);
    var year = 100 * b + d - 4800 + Math.floor(m / 10);
    return [year, month, day];
  }
  function hFromJd(jd) {
    var l = jd - 1948440 + 10632;
    var n = Math.floor((l - 1) / 10631);
    l = l - 10631 * n + 354;
    var j = Math.floor((10985 - l) / 5316) * Math.floor((50 * l) / 17719)
      + Math.floor(l / 5670) * Math.floor((43 * l) / 15238);
    l = l - Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50)
      - Math.floor(j / 16) * Math.floor((15238 * j) / 43) + 29;
    var m = Math.floor((24 * l) / 709);
    var d = l - Math.floor((709 * m) / 24);
    var y = 30 * n + j - 30;
    return [y, m, d];
  }
  function jdFromH(hy, hm, hd) {
    return Math.floor((11 * hy + 3) / 30) + 354 * hy + 30 * hm
      - Math.floor((hm - 1) / 2) + hd + 1948440 - 385;
  }
  var HMONTHS = ['محرم', 'صفر', 'ربيع أول', 'ربيع تاني', 'جمادى الأولى', 'جمادى الآخرة',
    'رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة'];
  function todayJd() { var d = new Date(); return jdFromG(d.getFullYear(), d.getMonth() + 1, d.getDate()); }
  function hijriToday() { var h = hFromJd(todayJd()); return { y: h[0], m: h[1], d: h[2] }; }

  var EVENTS = [
    { m: 1, d: 1, name: 'رأس السنة الهجرية' },
    { m: 1, d: 10, name: 'يوم عاشوراء' },
    { m: 3, d: 12, name: 'المولد النبوي' },
    { m: 7, d: 27, name: 'الإسراء والمعراج' },
    { m: 8, d: 15, name: 'ليلة النصف من شعبان' },
    { m: 9, d: 1, name: 'أول رمضان' },
    { m: 9, d: 27, name: 'ليلة القدر (الأرجح)' },
    { m: 10, d: 1, name: 'عيد الفطر' },
    { m: 12, d: 9, name: 'يوم عرفة' },
    { m: 12, d: 10, name: 'عيد الأضحى' }
  ];

  var DHIKR = {
    tasbeeh: [
      { k: 'subhan', t: 'سبحان الله', n: 33 },
      { k: 'hamd', t: 'الحمد لله', n: 33 },
      { k: 'akbar', t: 'الله أكبر', n: 34 },
      { k: 'tahlil', t: 'لا إله إلا الله وحده لا شريك له', n: 100 },
      { k: 'istighfar', t: 'أستغفر الله', n: 100 },
      { k: 'hawla', t: 'لا حول ولا قوة إلا بالله', n: 100 },
      { k: 'salah', t: 'اللهم صل على محمد', n: 100 }
    ],
    morning: [
      { t: 'أعوذ بالله من الشيطان الرجيم. اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ… (آية الكرسي)', n: 1 },
      { t: 'قل هو الله أحد · قل أعوذ برب الفلق · قل أعوذ برب الناس', n: 3 },
      { t: 'أصبحنا وأصبح الملك لله، والحمد لله، لا شريك له', n: 1 },
      { t: 'اللهم بك أصبحنا وبك أمسينا وبك نحيا وبك نموت وإليك النشور', n: 1 },
      { t: 'اللهم أنت ربي لا إله إلا أنت، خلقتني وأنا عبدك… (سيد الاستغفار)', n: 1 },
      { t: 'سبحان الله وبحمده', n: 100 },
      { t: 'أستغفر الله وأتوب إليه', n: 100 },
      { t: 'اللهم صل وسلم على نبينا محمد', n: 10 }
    ],
    evening: [
      { t: 'آية الكرسي', n: 1 },
      { t: 'قل هو الله أحد · قل أعوذ برب الفلق · قل أعوذ برب الناس', n: 3 },
      { t: 'أمسينا وأمسى الملك لله، والحمد لله، لا شريك له', n: 1 },
      { t: 'اللهم بك أمسينا وبك أصبحنا وبك نحيا وبك نموت وإليك المصير', n: 1 },
      { t: 'اللهم أنت ربي لا إله إلا أنت، خلقتني وأنا عبدك… (سيد الاستغفار)', n: 1 },
      { t: 'أعوذ بكلمات الله التامات من شر ما خلق', n: 3 },
      { t: 'سبحان الله وبحمده', n: 100 }
    ],
    sleep: [
      { t: 'باسمك اللهم أموت وأحيا', n: 1 },
      { t: 'آية الكرسي', n: 1 },
      { t: 'سبحان الله', n: 33 },
      { t: 'الحمد لله', n: 33 },
      { t: 'الله أكبر', n: 34 },
      { t: 'اللهم أسلمت نفسي إليك، ووجهت وجهي إليك، وفوضت أمري إليك', n: 1 },
      { t: 'قل هو الله أحد · قل أعوذ برب الفلق · قل أعوذ برب الناس (في الكف ونفخ)', n: 3 }
    ]
  };

  var DUAS = [
    { title: 'دعاء الحاجة', text: 'لا إله إلا الله الحليم الكريم، سبحان الله رب العرش العظيم، الحمد لله رب العالمين، أسألك موجبات رحمتك، وعزائم مغفرتك، والغنيمة من كل بر، والسلامة من كل إثم، لا تدع لي ذنبًا إلا غفرته، ولا همًّا إلا فرّجته، ولا حاجةً هي لك رضا إلا قضيتها يا أرحم الراحمين.' },
    { title: 'دعاء الاستخارة', text: 'اللهم إني أستخيرك بعلمك، وأستقدرك بقدرتك، وأسألك من فضلك العظيم، فإنك تقدر ولا أقدر، وتعلم ولا أعلم، وأنت علام الغيوب. اللهم إن كنت تعلم أن هذا الأمر خير لي في ديني ومعاشي وعاقبة أمري فاقدره لي ويسره لي ثم بارك لي فيه، وإن كنت تعلم أنه شر لي فاصرفه عني واصرفني عنه، واقدر لي الخير حيث كان.' },
    { title: 'دعاء الهم والحزن', text: 'اللهم إني عبدك، ابن عبدك، ابن أمتك، ناصيتي بيدك، ماضٍ فيّ حكمك، عدل فيّ قضاؤك، أسألك بكل اسم هو لك سميت به نفسك، أو أنزلته في كتابك، أو علمته أحدًا من خلقك، أن تجعل القرآن ربيع قلبي، ونور صدري، وجلاء حزني، وذهاب همي.' },
    { title: 'دعاء الفرج والكرب', text: 'لا إله إلا الله العظيم الحليم، لا إله إلا الله رب العرش العظيم، لا إله إلا الله رب السماوات ورب الأرض ورب العرش الكريم. حسبنا الله ونعم الوكيل.' },
    { title: 'دعاء الرزق', text: 'اللهم ارزقني رزقًا حلالًا طيبًا، واسعًا من غير كدّ، واستجب دعائي من غير ردّ، اللهم إني أسألك علمًا نافعًا ورزقًا طيبًا وعملًا متقبلًا.' },
    { title: 'دعاء الشفاء', text: 'اللهم رب الناس، أذهب البأس، اشفِ أنت الشافي، لا شافي إلا أنت، شفاءً لا يغادر سقمًا. أسأل الله العظيم رب العرش العظيم أن يشفيك.' },
    { title: 'دعاء دخول البيت والخروج منه', text: 'بسم الله ولجنا، وبسم الله خرجنا، وعلى ربنا توكلنا. (عند الخروج) بسم الله، توكلت على الله، ولا حول ولا قوة إلا بالله.' },
    { title: 'دعاء السفر', text: 'سبحان الذي سخّر لنا هذا وما كنا له مقرنين، وإنا إلى ربنا لمنقلبون. اللهم إنا نسألك في سفرنا هذا البر والتقوى، ومن العمل ما ترضى.' }
  ];

  function daysBetween(a, b) { return Math.round((b - a) / 86400000); }
  function toEn(v) {
    return String(v === undefined || v === null ? '' : v)
      .replace(/[\u0660-\u0669]/g, function (d) { return String(d.charCodeAt(0) - 0x0660); })
      .replace(/[\u06F0-\u06F9]/g, function (d) { return String(d.charCodeAt(0) - 0x06F0); });
  }

  /* =====================================================================
     أ) ١ · عدّاد التسبيح والاستغفار
     ===================================================================== */
  var F_TASBEEH = {
    key: 'dy_tasbeeh',
    title: 'عدّاد التسبيح',
    sub: 'كل ذكر بعدّاده',
    run: function () {
      screen('عدّاد التسبيح', function (body) {
        var box = el('<div></div>');
        body.appendChild(box);
        var cur = jget('dy.tasbeeh.cur', 'subhan');
        function counts() { return jget('dy.counts', {}); }
        function draw() {
          var c = counts();
          var day = dayKey();
          var row = c[cur] || {};
          if (row.date !== day) row = { date: day, n: 0, total: row.total || 0 };
          var d = null;
          DHIKR.tasbeeh.forEach(function (x) { if (x.k === cur) d = x; });
          var h = '<div class="socard"><div class="sochips">';
          DHIKR.tasbeeh.forEach(function (x) {
            h += '<button class="sochip' + (x.k === cur ? ' on' : '') + '" data-k="' + x.k + '">' + esc(x.t) + '</button>';
          });
          h += '</div></div>';
          var pct = Math.min(100, Math.round((row.n / (d.n || 1)) * 100));
          h += '<div class="socard" style="text-align:center">'
            + '<div class="somid" style="font-size:16px">' + esc(d.t) + '</div>'
            + '<div style="font-size:52px;font-weight:800;color:var(--acc,#25d08c);margin:10px 0">' + ar(row.n) + '</div>'
            + '<div class="somuted">الهدف ' + ar(d.n) + ' · النهارده وصلت ' + ar(row.n) + ' · الإجمالي ' + ar(row.total || 0) + '</div>'
            + '<div class="soprog"><i style="width:' + pct + '%"></i></div>'
            + '<div class="sorow"><button class="sobtn" id="dyTap" style="font-size:18px;padding:16px">سبّح</button></div>'
            + '<div class="sorow"><button class="sobtn ghost" id="dyZero">صفّر عدّاد النهارده</button></div>'
            + '<div class="somuted" id="dyTMsg" style="margin-top:8px">' + (row.n >= d.n ? 'وصلت الهدف، ربنا يتقبل.' : '') + '</div></div>';
          h += '<div class="socard"><div class="somid">إجمالي كل الأذكار</div><div class="somuted">';
          DHIKR.tasbeeh.forEach(function (x) {
            var r = c[x.k] || {};
            h += esc(x.t) + ': ' + ar(r.total || 0) + '<br>';
          });
          h += '</div></div>';
          box.innerHTML = h;
          Array.prototype.forEach.call(box.querySelectorAll('[data-k]'), function (b) {
            b.onclick = function () { cur = b.getAttribute('data-k'); jset('dy.tasbeeh.cur', cur); draw(); };
          });
          box.querySelector('#dyTap').onclick = function () {
            var c2 = counts();
            var r = c2[cur] || {};
            if (r.date !== day) r = { date: day, n: 0, total: r.total || 0 };
            r.n++; r.total = (r.total || 0) + 1;
            c2[cur] = r;
            jset('dy.counts', c2);
            draw();
          };
          box.querySelector('#dyZero').onclick = function () {
            var c2 = counts();
            var r = c2[cur] || {};
            r.n = 0; r.date = day;
            c2[cur] = r;
            jset('dy.counts', c2);
            draw();
          };
        }
        draw();
      });
    }
  };

  /* أ) ٢ · عدّاد الصلاة على النبي */
  var F_SALAT = {
    key: 'dy_salat',
    title: 'الصلاة على النبي',
    sub: 'بعدّاد وهدف يومي',
    run: function () {
      screen('الصلاة على النبي ﷺ', function (body) {
        var box = el('<div></div>');
        body.appendChild(box);
        function st() {
          var s = jget('dy.salat', { date: '', n: 0, total: 0, goal: 100 });
          if (s.date !== dayKey()) { s.date = dayKey(); s.n = 0; }
          return s;
        }
        function draw() {
          var s = st();
          var pct = Math.min(100, Math.round((s.n / (s.goal || 1)) * 100));
          var h = '<div class="socard" style="text-align:center">'
            + '<div class="somid">اللهم صل وسلم على نبينا محمد</div>'
            + '<div style="font-size:52px;font-weight:800;color:var(--gold,#f2c14e);margin:10px 0">' + ar(s.n) + '</div>'
            + '<div class="somuted">الهدف ' + ar(s.goal) + ' · الإجمالي ' + ar(s.total) + '</div>'
            + '<div class="soprog"><i style="width:' + pct + '%"></i></div>'
            + '<div class="sorow"><button class="sobtn" id="dySTap" style="font-size:18px;padding:16px">صلّي على النبي</button></div>'
            + '<div class="sorow"><button class="sobtn ghost" data-g="100">هدف ١٠٠</button>'
            + '<button class="sobtn ghost" data-g="300">هدف ٣٠٠</button>'
            + '<button class="sobtn ghost" data-g="1000">هدف ١٠٠٠</button></div>'
            + '<div class="somuted" id="dySMsg" style="margin-top:8px">' + (s.n >= s.goal ? 'وصلت الهدف، جزاك الله خيرًا.' : '') + '</div></div>';
          h += '<div class="socard"><div class="somid">فضل الصلاة على النبي</div>'
            + '<div class="sotxt">«من صلّى عليّ صلاةً صلّى الله عليه بها عشرًا». وهي سبب لطيب القلب وذهاب الهم، وأولى ما يعتني به العبد في يومه وليلته.</div></div>';
          box.innerHTML = h;
          box.querySelector('#dySTap').onclick = function () {
            var s2 = st();
            s2.n++; s2.total++;
            jset('dy.salat', s2);
            draw();
          };
          Array.prototype.forEach.call(box.querySelectorAll('[data-g]'), function (b) {
            b.onclick = function () {
              var s2 = st();
              s2.goal = parseInt(b.getAttribute('data-g'), 10) || 100;
              jset('dy.salat', s2);
              draw();
            };
          });
        }
        draw();
      });
    }
  };

  /* أ) ٣ و٤ · أذكار الصباح والمساء وأذكار النوم */
  function dhikrScreen(title, keys, labels) {
    return function () {
      screen(title, function (body) {
        var box = el('<div></div>');
        body.appendChild(box);
        var cur = jget('dy.dhikr.cur.' + keys[0], keys[0]);
        function store() { return jget('dy.dhikr', {}); }
        function draw() {
          var all = store();
          var list = DHIKR[cur] || [];
          var day = dayKey();
          var h = '<div class="socard"><div class="sochips">';
          keys.forEach(function (k) {
            h += '<button class="sochip' + (k === cur ? ' on' : '') + '" data-k="' + k + '">' + esc(labels[k]) + '</button>';
          });
          h += '</div></div>';
          var doneAll = 0;
          list.forEach(function (d, i) {
            var row = all[cur + ':' + i] || {};
            if (row.date !== day) row = { date: day, n: 0 };
            if (row.n >= d.n) doneAll++;
            var pct = Math.min(100, Math.round((row.n / (d.n || 1)) * 100));
            h += '<div class="socard"><div class="sotxt" style="font-size:15px">' + esc(d.t) + '</div>'
              + '<div class="somuted" style="margin-top:6px">' + ar(row.n) + ' من ' + ar(d.n) + '</div>'
              + '<div class="soprog"><i style="width:' + pct + '%"></i></div>'
              + '<div class="sorow"><button class="sobtn' + (row.n >= d.n ? ' ghost' : '') + '" data-tap="' + i + '">'
              + (row.n >= d.n ? 'خلصت ✓' : 'عدّ') + '</button></div></div>';
          });
          h += '<div class="socard"><div class="somuted">خلصت ' + ar(doneAll) + ' من ' + ar(list.length) + ' ذكر النهارده.</div>'
            + '<div class="sorow"><button class="sobtn ghost" id="dyReset">ابدأ من الأول</button></div></div>';
          box.innerHTML = h;
          Array.prototype.forEach.call(box.querySelectorAll('[data-k]'), function (b) {
            b.onclick = function () { cur = b.getAttribute('data-k'); jset('dy.dhikr.cur.' + keys[0], cur); draw(); };
          });
          Array.prototype.forEach.call(box.querySelectorAll('[data-tap]'), function (b) {
            b.onclick = function () {
              var i = +b.getAttribute('data-tap');
              var a2 = store();
              var k = cur + ':' + i;
              var row = a2[k] || {};
              if (row.date !== day) row = { date: day, n: 0 };
              row.n = Math.min((DHIKR[cur][i] || {}).n || 1, row.n + 1);
              a2[k] = row;
              jset('dy.dhikr', a2);
              draw();
            };
          });
          box.querySelector('#dyReset').onclick = function () {
            var a2 = store();
            list.forEach(function (d, i) { delete a2[cur + ':' + i]; });
            jset('dy.dhikr', a2);
            draw();
          };
        }
        draw();
      });
    };
  }
  var F_ATHKAR = {
    key: 'dy_athkar',
    title: 'أذكار الصباح والمساء',
    sub: 'بعدّاد لكل ذكر',
    run: dhikrScreen('أذكار الصباح والمساء', ['morning', 'evening'], { morning: 'الصباح', evening: 'المساء' })
  };
  var F_SLEEP = {
    key: 'dy_sleep',
    title: 'أذكار النوم',
    sub: 'قبل ما تنام',
    run: dhikrScreen('أذكار النوم والتحصين', ['sleep'], { sleep: 'قبل النوم' })
  };

  /* أ) ٥ · دعاء الحاجة */
  var F_DUA = {
    key: 'dy_dua',
    title: 'دعاء الحاجة',
    sub: 'دعاء لكل موقف',
    run: function () {
      screen('دعاء الحاجة', function (body) {
        var box = el('<div></div>');
        body.appendChild(box);
        function draw() {
          var h = '<div class="socard"><div class="somuted">اختار الدعاء اللي محتاجه. تقدر تنسخه أو تحفظه في المفضلة من زرار النسخ.</div></div>';
          DUAS.forEach(function (d, i) {
            h += '<div class="socard"><div class="somid">' + esc(d.title) + '</div>'
              + '<div class="sotxt" style="font-size:15px">' + esc(d.text) + '</div>'
              + '<div class="sorow"><button class="sobtn ghost" data-c="' + i + '">انسخ الدعاء</button></div></div>';
          });
          box.innerHTML = h;
          Array.prototype.forEach.call(box.querySelectorAll('[data-c]'), function (b) {
            b.onclick = function () {
              var i = +b.getAttribute('data-c');
              var ok = copyText(DUAS[i].title + '\n' + DUAS[i].text);
              b.textContent = ok ? 'اتنسخ ✓' : 'النسخ مش متاح';
              setTimeout(function () { b.textContent = 'انسخ الدعاء'; }, 1600);
            };
          });
        }
        draw();
      });
    }
  };

  /* أ) ٦ · حاسبة الزكاة */
  var F_ZAKAT = {
    key: 'dy_zakat',
    title: 'حاسبة الزكاة — حساب بنفسك',
    sub: 'احسب زكاتك بنفسك',
    run: function () {
      screen('حاسبة الزكاة', function (body) {
        var box = el('<div></div>');
        body.appendChild(box);
        var s = jget('dy.zakat', { cash: '', gold: '', goldPrice: '', debts: '' });
        function num(v) { var n = parseFloat(toEn(v).replace(/[^\d.]/g, '')); return isNaN(n) ? 0 : n; }
        function draw() {
          var h = '<div class="socard">'
            + '<div class="somid">الفلوس والمدخرات</div>'
            + '<input class="soinput" id="dzCash" inputmode="decimal" placeholder="كاش وحسابات بنكية" value="' + esc(s.cash) + '">'
            + '<input class="soinput" id="dzGold" inputmode="decimal" placeholder="دهب بالجرام" value="' + esc(s.gold) + '" style="margin-top:8px">'
            + '<input class="soinput" id="dzGoldPrice" inputmode="decimal" placeholder="سعر جرام الدهب النهارده" value="' + esc(s.goldPrice) + '" style="margin-top:8px">'
            + '<input class="soinput" id="dzDebts" inputmode="decimal" placeholder="دين عليك هتسده" value="' + esc(s.debts) + '" style="margin-top:8px">'
            + '<div class="sorow"><button class="sobtn" id="dzGo">احسب</button>'
            + '<button class="sobtn ghost" id="dzClear">امسح</button></div></div>';
          h += '<div id="dzOut"></div>';
          h += '<div class="socard"><div class="somid">إزاي بنحسب</div>'
            + '<div class="somuted">النصاب ٨٥ جرام دهب (أو ٥٩٥ جرام فضة لو الفلوس فضة). لو اللي معاك فوق النصاب وحال عليه الحول، الزكاة ٢٫٥٪. '
            + 'الحساب ده تقريبي وبيساعدك تعرف الرقم، ولو حالتك فيها تفاصيل (تجارة، أرض، أسهم) اسأل أهل العلم.</div></div>';
          box.innerHTML = h;
          ['cash', 'gold', 'goldPrice', 'debts'].forEach(function (k) {
            var id = 'dz' + k.charAt(0).toUpperCase() + k.slice(1);
            var inp = box.querySelector('#' + id);
            inp.oninput = function () { s[k] = inp.value; jset('dy.zakat', s); };
          });
          box.querySelector('#dzGo').onclick = function () {
            var cash = num(s.cash), gold = num(s.gold), gp = num(s.goldPrice);
            var debts = num(s.debts);
            var goldValue = gold * gp;
            var total = cash + goldValue - debts;
            if (total < 0) total = 0;
            var nisab = gp > 0 ? 85 * gp : 0;
            var zakat = 0, above = false;
            if (gp > 0 && total >= nisab) { zakat = total * 0.025; above = true; }
            var out = '<div class="socard"><div class="somid">النتيجة</div>';
            out += '<div class="somuted">قيمة الدهب: ' + ar(Math.round(goldValue)) + ' · الصافي: ' + ar(Math.round(total)) + '</div>';
            if (!gp) {
              out += '<div class="soempty">اكتب سعر جرام الدهب عشان أقدر أحدد النصاب.</div>';
            } else {
              out += '<div class="somuted">النصاب: ' + ar(Math.round(nisab)) + ' (٨٥ جرام دهب)</div>';
              if (above) {
                out += '<div style="font-size:34px;font-weight:800;color:var(--acc,#25d08c);margin:10px 0">' + ar(Math.round(zakat * 100) / 100) + '</div>'
                  + '<div class="somuted">ده اللي عليك زكاة لو حال الحول على المبلغ.</div>';
              } else {
                out += '<div class="soempty">المبلغ أقل من النصاب، فمفيش زكاة عليه. النصاب النهارده ' + ar(Math.round(nisab)) + '.</div>';
              }
            }
            out += '<div class="sorow"><button class="sobtn ghost" id="dzCopy">انسخ النتيجة</button></div>'
              + '<div class="somuted" id="dzMsg" style="margin-top:6px"></div></div>';
            box.querySelector('#dzOut').innerHTML = out;
            box.querySelector('#dzCopy').onclick = function () {
              var txt = 'الصافي: ' + Math.round(total) + ' · الزكاة: ' + (above ? Math.round(zakat * 100) / 100 : 0);
              box.querySelector('#dzMsg').textContent = copyText(txt) ? 'اتنسخت.' : 'النسخ مش متاح.';
            };
          };
          box.querySelector('#dzClear').onclick = function () {
            s = { cash: '', gold: '', goldPrice: '', debts: '' };
            jset('dy.zakat', s);
            draw();
          };
        }
        draw();
      });
    }
  };

  /* أ) ٧ · التقويم الهجري */
  var F_HIJRI = {
    key: 'dy_hijri',
    title: 'التقويم الهجري',
    sub: 'تاريخ النهارده هجري',
    run: function () {
      screen('التقويم الهجري', function (body) {
        var h = hijriToday();
        var g = new Date();
        var ev = null;
        EVENTS.forEach(function (e) { if (e.m === h.m && e.d === h.d) ev = e; });
        var box = el('<div class="socard" style="text-align:center">'
          + '<div class="somid">النهارده</div>'
          + '<div style="font-size:26px;font-weight:800;margin:8px 0">' + ar(h.d) + ' ' + esc(HMONTHS[h.m - 1]) + ' ' + ar(h.y) + ' هـ</div>'
          + '<div class="somuted">' + ar(g.getDate()) + ' / ' + ar(g.getMonth() + 1) + ' / ' + ar(g.getFullYear()) + ' م</div>'
          + (ev ? '<div class="sotag gold" style="margin-top:10px">' + esc(ev.name) + '</div>' : '')
          + '</div>');
        body.appendChild(box);
        var info = el('<div class="socard"><div class="somid">شهور السنة الهجرية</div><div class="somuted">'
          + HMONTHS.map(function (n, i) { return (i + 1 === h.m ? '<b style="color:var(--acc,#25d08c)">' + ar(i + 1) + ' · ' + esc(n) + '</b>' : ar(i + 1) + ' · ' + esc(n)); }).join('<br>')
          + '</div></div>');
        body.appendChild(info);
        var conv = el('<div class="socard"><div class="somid">حوّل تاريخ</div>'
          + '<input class="soinput" id="dhY" inputmode="numeric" placeholder="سنة ميلادية" value="' + ar(g.getFullYear()) + '">'
          + '<div class="sorow"><button class="sobtn" id="dhGo">حوّل للهجري</button></div>'
          + '<div class="somuted" id="dhOut" style="margin-top:8px"></div></div>');
        body.appendChild(conv);
        conv.querySelector('#dhGo').onclick = function () {
          var y = parseInt(toEn(conv.querySelector('#dhY').value).replace(/[^\d]/g, ''), 10);
          var out = conv.querySelector('#dhOut');
          if (!y || y < 1900 || y > 2200) { out.textContent = 'اكتب سنة بين ١٩٠٠ و٢٢٠٠.'; return; }
          var hh = hFromJd(jdFromG(y, 1, 1));
          var hh2 = hFromJd(jdFromG(y, 12, 31));
          out.textContent = 'سنة ' + ar(y) + ' ميلادية = من ' + ar(hh[0]) + ' لـ ' + ar(hh2[0]) + ' هجرية.';
        };
        var note = el('<div class="socard"><div class="somuted">التاريخ الهجري هنا محسوب بحساب تقويمي، وممكن يفرق يوم عن الرؤية الشرعية. '
          + 'خُد اليوم من إعلان دار الإفتاء في بلدك لو الفرق بيفرق معاك.</div></div>');
        body.appendChild(note);
      });
    }
  };

  /* أ) ٨ · مناسبات إسلامية قادمة */
  var F_EVENTS = {
    key: 'dy_events',
    title: 'مناسبات إسلامية',
    sub: 'فاضل كام يوم',
    run: function () {
      screen('مناسبات إسلامية', function (body) {
        var box = el('<div></div>');
        body.appendChild(box);
        var today = todayJd();
        var h = hijriToday();
        var rows = EVENTS.map(function (e) {
          var jd = jdFromH(h.y, e.m, e.d);
          if (jd < today) jd = jdFromH(h.y + 1, e.m, e.d);
          return { name: e.name, jd: jd, days: jd - today };
        }).sort(function (a, b) { return a.days - b.days; });
        var html = '<div class="socard"><div class="somuted">الترتيب على أقرب مناسبة. الحساب تقريبي وممكن يفرق يوم.</div></div>';
        rows.forEach(function (r) {
          var g = gFromJd(r.jd);
          html += '<div class="socard"><div class="somid">' + esc(r.name) + '</div>'
            + '<div class="somuted">فاضل ' + ar(r.days) + ' يوم · ' + ar(g[2]) + ' / ' + ar(g[1]) + ' / ' + ar(g[0]) + ' م</div></div>';
        });
        box.innerHTML = html;
      });
    }
  };

  /* أ) ٩ · تواريخي الشخصية */
  var F_DATES = {
    key: 'dy_dates',
    title: 'تواريخي',
    sub: 'ميلادي وجوازي وأي يوم',
    run: function () {
      screen('تواريخي', function (body) {
        var box = el('<div></div>');
        body.appendChild(box);
        function list() { return jget('dy.dates', []); }
        function draw() {
          var L = list();
          var h = '<div class="socard"><div class="somid">ضيف تاريخ</div>'
            + '<input class="soinput" id="ddName" placeholder="اسم المناسبة (عيد ميلادي، جوازي…)">'
            + '<input class="soinput" id="ddDate" type="date" style="margin-top:8px">'
            + '<div class="sorow"><button class="sobtn" id="ddAdd">احفظ</button></div></div>';
          h += '<div class="socard"><div class="somid">تواريخي (' + ar(L.length) + ')</div>';
          if (!L.length) h += '<div class="soempty">لسه مضفتش تاريخ.</div>';
          L.forEach(function (x, i) {
            var g = x.date.split('-');
            var gy = +g[0], gm = +g[1], gd = +g[2];
            var hj = hFromJd(jdFromG(gy, gm, gd));
            var now = new Date();
            var y = now.getFullYear();
            var nd = new Date(y, gm - 1, gd);
            if (nd < new Date(now.getFullYear(), now.getMonth(), now.getDate())) nd = new Date(y + 1, gm - 1, gd);
            var days = Math.round((nd - new Date(now.getFullYear(), now.getMonth(), now.getDate())) / 86400000);
            var age = y - gy - (new Date(y, gm - 1, gd) > now ? 1 : 0);
            h += '<div class="soitem" style="display:block"><div class="son"><b>' + esc(x.name) + '</b>'
              + '<div class="somuted">' + ar(gd) + ' / ' + ar(gm) + ' / ' + ar(gy) + ' م · ' + ar(hj[0]) + ' هـ · '
              + 'فاضل ' + ar(days) + ' يوم' + (age > 0 ? ' · ' + ar(age) + ' سنة' : '') + '</div></div>'
              + '<button class="sobtn ghost" data-del="' + i + '" style="padding:6px 10px;font-size:12px;margin-top:6px">امسح</button></div>';
          });
          h += '</div>';
          box.innerHTML = h;
          box.querySelector('#ddAdd').onclick = function () {
            var n = box.querySelector('#ddName').value.trim();
            var d = box.querySelector('#ddDate').value;
            if (!n || !d) return;
            var L2 = list();
            L2.unshift({ name: n, date: d });
            jset('dy.dates', L2);
            draw();
          };
          Array.prototype.forEach.call(box.querySelectorAll('[data-del]'), function (b) {
            b.onclick = function () {
              var L2 = list();
              L2.splice(+b.getAttribute('data-del'), 1);
              jset('dy.dates', L2);
              draw();
            };
          });
        }
        draw();
      });
    }
  };

  /* أ) ١٠ · خطة يوم المسلم */
  var PLAN = [
    'صليت الفروض الخمسة في وقتها',
    'قرأت ورد من القرآن',
    'قلت أذكار الصباح',
    'قلت أذكار المساء',
    'سبّحت أو استغفرت ١٠٠ مرة',
    'صليت على النبي ١٠٠ مرة',
    'تصدقت ولو بحاجة صغيرة',
    'ذكرت الله قبل ما أنام',
    'سامحت حد أو صلّحت خلاف',
    'دعيت لنفسي ولأهلي'
  ];
  var F_PLAN = {
    key: 'dy_plan',
    title: 'خطة يومي',
    sub: 'شيك ليست يومية',
    run: function () {
      screen('خطة يومي', function (body) {
        var box = el('<div></div>');
        body.appendChild(box);
        function st() {
          var s = jget('dy.plan', { date: '', done: {} });
          if (s.date !== dayKey()) { s.date = dayKey(); s.done = {}; }
          return s;
        }
        function draw() {
          var s = st();
          var n = 0;
          PLAN.forEach(function (p, i) { if (s.done[i]) n++; });
          var pct = Math.round((n / PLAN.length) * 100);
          var h = '<div class="socard"><div class="somid">النهارده ' + ar(n) + ' من ' + ar(PLAN.length) + '</div>'
            + '<div class="soprog"><i style="width:' + pct + '%"></i></div>'
            + '<div class="somuted">' + (pct === 100 ? 'كمّلت خطة اليوم، ربنا يتقبل.' : 'كل حاجة تعملها علامة، والخطة بتتصفّر كل يوم لوحدها.') + '</div></div>';
          h += '<div class="socard">';
          PLAN.forEach(function (p, i) {
            h += '<div class="soitem" data-p="' + i + '"><div class="son">'
              + (s.done[i] ? '<span style="color:var(--acc,#25d08c)">✓</span> ' : '◦ ') + esc(p) + '</div></div>';
          });
          h += '</div>';
          box.innerHTML = h;
          Array.prototype.forEach.call(box.querySelectorAll('[data-p]'), function (d) {
            d.onclick = function () {
              var i = +d.getAttribute('data-p');
              var s2 = st();
              if (s2.done[i]) delete s2.done[i]; else s2.done[i] = 1;
              jset('dy.plan', s2);
              draw();
            };
          });
        }
        draw();
      });
    }
  };

  /* =====================================================================
     ب) قراءة وحفظ
     ===================================================================== */
  var VINDEX = null;
  function verseIndex() {
    if (VINDEX) return VINDEX;
    var out = [];
    var T = W.QTEXT, IDX = W.QURAN_INDEX || [];
    if (T && T.s) {
      T.s.forEach(function (vs, si) {
        var name = (IDX[si] || {}).name || ('سورة ' + (si + 1));
        vs.forEach(function (v, vi) {
          out.push({ sura: si + 1, aya: vi + 1, name: name, text: v, n: norm(v) });
        });
      });
    }
    VINDEX = out;
    return out;
  }
  function findVerses(phrases, limit) {
    var res = [], seen = {};
    var all = verseIndex();
    for (var p = 0; p < phrases.length; p++) {
      var q = norm(phrases[p]);
      for (var i = 0; i < all.length && res.length < limit; i++) {
        var v = all[i];
        if (seen[v.sura + ':' + v.aya]) continue;
        if (v.n.indexOf(q) >= 0) { seen[v.sura + ':' + v.aya] = 1; res.push(v); }
      }
      if (res.length >= limit) break;
    }
    return res;
  }

  /* ب) ١ · كمّل من حيث وقفت */
  var F_RESUME = {
    key: 'rd_resume',
    title: 'كمّل من حيث وقفت',
    sub: 'بيفتكر مكانك',
    run: function () {
      screen('كمّل من حيث وقفت', function (body) {
        var box = el('<div></div>');
        body.appendChild(box);
        function pos() { return jget('rd.pos', {}); }
        function draw() {
          var P = pos();
          var stories = W.QASAS || [];
          var last = null, lastI = -1;
          Object.keys(P).forEach(function (k) {
            if (!last || (P[k] && P[k].ts > last.ts)) { last = P[k]; lastI = +k; }
          });
          var h = '';
          if (last && stories[lastI]) {
            var paras = String(stories[lastI].body || '').split(/\n+/).filter(function (x) { return x.trim(); });
            var pct = Math.min(100, Math.round(((last.i + 1) / Math.max(1, paras.length)) * 100));
            h += '<div class="socard"><div class="somid">آخر حاجة كنت بتقراها</div>'
              + '<div class="somuted">' + esc(stories[lastI].title) + '</div>'
              + '<div class="soprog"><i style="width:' + pct + '%"></i></div>'
              + '<div class="somuted">وقفت عند ' + ar(last.i + 1) + ' من ' + ar(paras.length) + '</div>'
              + '<div class="sorow"><button class="sobtn" id="rdGo">كمّل القراية</button></div></div>';
          } else {
            h += '<div class="socard"><div class="soempty">لسه مفتحتش قصة. اختار قصة من تحت وأنا هحفظ مكانك لوحدي.</div></div>';
          }
          h += '<div class="socard"><div class="somid">القصص</div>';
          stories.forEach(function (s, i) {
            var pr = P[i];
            h += '<div class="soitem" data-s="' + i + '"><div class="son">' + esc(s.title)
              + (pr ? '<span class="sotag">وقفت عند ' + ar(pr.i + 1) + '</span>' : '') + '</div></div>';
          });
          h += '</div>';
          box.innerHTML = h;
          if (box.querySelector('#rdGo')) box.querySelector('#rdGo').onclick = function () { reader(lastI, last.i); };
          Array.prototype.forEach.call(box.querySelectorAll('[data-s]'), function (d) {
            d.onclick = function () {
              var i = +d.getAttribute('data-s');
              var p = pos()[i];
              reader(i, p ? p.i : 0);
            };
          });
        }
        function reader(si, from) {
          var s = (W.QASAS || [])[si];
          if (!s) return;
          var paras = String(s.body || '').split(/\n+/).filter(function (x) { return x.trim(); });
          screen(s.title, function (b, api) {
            api.onClose(draw);
            var wrap = el('<div></div>');
            b.appendChild(wrap);
            paras.forEach(function (p, i) {
              wrap.appendChild(el('<div class="socard' + (i === from ? '' : '') + '"><div class="sotxt" style="font-size:15px' + (i === from ? ';outline:2px solid var(--acc,#25d08c);border-radius:14px' : '') + '">' + esc(p) + '</div></div>'));
            });
            var bar = el('<div class="socard"><div class="somuted" id="rdPos">وقفت عند ' + ar(from + 1) + ' من ' + ar(paras.length) + '</div>'
              + '<div class="sorow"><button class="sobtn ghost" id="rdUp">رجّع</button><button class="sobtn" id="rdDown">كمّل</button></div>'
              + '<div class="sorow"><button class="sobtn ghost" id="rdDone">خلصت القصة</button></div></div>');
            b.appendChild(bar);
            var cur = from;
            function save() {
              var P = pos();
              P[si] = { i: cur, ts: now() };
              jset('rd.pos', P);
              bar.querySelector('#rdPos').textContent = 'وقفت عند ' + ar(cur + 1) + ' من ' + ar(paras.length);
            }
            bar.querySelector('#rdUp').onclick = function () { cur = Math.max(0, cur - 1); save(); };
            bar.querySelector('#rdDown').onclick = function () { cur = Math.min(paras.length - 1, cur + 1); save(); };
            bar.querySelector('#rdDone').onclick = function () {
              var P = pos();
              delete P[si];
              jset('rd.pos', P);
              close();
              draw();
            };
            save();
            var ov = document.querySelector('.soov:last-of-type');
            if (ov) ov.querySelector('.sobody').scrollTop = 0;
          });
        }
        draw();
      });
    }
  };

  /* ب) ٢ · وردي حسب حالي */
  var MOODS = [
    { k: 'sad', t: 'زعلان', phrases: ['لا يكلف الله نفسا الا وسعها', 'الم نشرح لك صدرك', 'ولا تهنوا ولا تحزنوا'], dua: 'اللهم إني عبدك ابن عبدك، اجعل القرآن ربيع قلبي وجلاء حزني.' },
    { k: 'happy', t: 'فرحان', phrases: ['لئن شكرتم لاذيدنكم', 'فاذكروني اذكركم', 'قل بفضل الله وبرحمته'], dua: 'اللهم أعني على ذكرك وشكرك وحسن عبادتك.' },
    { k: 'afraid', t: 'خايف', phrases: ['حسبنا الله ونعم الوكيل', 'ومن يتوكل على الله فهو حسبه', 'الا بذكر الله تطمئن القلوب'], dua: 'حسبي الله ونعم الوكيل، لا حول ولا قوة إلا بالله.' },
    { k: 'tired', t: 'تعبان', phrases: ['فان مع العسر يسرا', 'سيجعل الله بعد عسر يسرا', 'وانك لعلى خلق عظيم'], dua: 'اللهم إني أعوذ بك من الهم والحزن والعجز والكسل.' },
    { k: 'rizq', t: 'محتاج رزق', phrases: ['وفي السماء رزقكم', 'ومن يتق الله يجعل له مخرجا', 'وما من دابه في الارض الا على الله رزقها'], dua: 'اللهم اكفني بحلالك عن حرامك، وأغنني بفضلك عمن سواك.' },
    { k: 'guilt', t: 'تعبان من ذنب', phrases: ['ان الله يحب التوابين', 'قل يا عبادي الذين اسرفوا', 'واستغفر لذنبك'], dua: 'أستغفر الله العظيم الذي لا إله إلا هو الحي القيوم وأتوب إليه.' }
  ];
  var F_MOOD = {
    key: 'rd_mood',
    title: 'وردي حسب حالي',
    sub: 'اختار حالتك',
    run: function () {
      screen('وردي حسب حالي', function (body) {
        var box = el('<div></div>');
        body.appendChild(box);
        function draw() {
          var h = '<div class="socard"><div class="somid">انت حاسس بإيه دلوقتي؟</div><div class="sochips">';
          MOODS.forEach(function (m) {
            h += '<button class="sochip" data-m="' + m.k + '">' + esc(m.t) + '</button>';
          });
          h += '</div></div><div id="rdOut"></div>';
          box.innerHTML = h;
          Array.prototype.forEach.call(box.querySelectorAll('[data-m]'), function (b) {
            b.onclick = function () {
              var k = b.getAttribute('data-m');
              var m = null;
              MOODS.forEach(function (x) { if (x.k === k) m = x; });
              Array.prototype.forEach.call(box.querySelectorAll('.sochip'), function (c) { c.className = 'sochip'; });
              b.className = 'sochip on';
              var vs = findVerses(m.phrases, 3);
              var out = '<div class="socard"><div class="somid">وردك</div>';
              if (!vs.length) {
                out += '<div class="soempty">مش لاقي الآيات في بيانات التطبيق. جرّب ورد تاني.</div>';
              } else {
                vs.forEach(function (v) {
                  out += '<div class="sotxt" style="font-size:16px;margin-bottom:10px">' + esc(v.text)
                    + '<div class="somuted">' + esc(v.name) + ' — ' + ar(v.aya) + '</div></div>';
                });
              }
              out += '<div class="somuted" style="margin-top:6px">' + esc(m.dua) + '</div>'
                + '<div class="sorow"><button class="sobtn ghost" id="rdCopyWard">انسخ الورد</button></div>'
                + '<div class="somuted" id="rdWardMsg" style="margin-top:6px"></div></div>';
              box.querySelector('#rdOut').innerHTML = out;
              box.querySelector('#rdCopyWard').onclick = function () {
                var txt = vs.map(function (v) { return v.text + ' (' + v.name + ': ' + v.aya + ')'; }).join('\n') + '\n' + m.dua;
                box.querySelector('#rdWardMsg').textContent = copyText(txt) ? 'اتنسخ الورد.' : 'النسخ مش متاح.';
              };
            };
          });
        }
        draw();
      });
    }
  };

  /* ب) ٣ · خطة حفظ القرآن */
  var F_HIFZ = {
    key: 'rd_hifz',
    title: 'خطة حفظ',
    sub: 'كام آية في اليوم',
    run: function () {
      screen('خطة حفظ القرآن', function (body) {
        var box = el('<div></div>');
        body.appendChild(box);
        var IDX = W.QURAN_INDEX || [];
        function st() { return jget('rd.hifz', { sura: 1, perDay: 3, done: {}, date: '', today: 0 }); }
        function draw() {
          var s = st();
          var T = W.QTEXT;
          var ayat = (IDX[s.sura - 1] || {}).ayat || (T && T.s ? (T.s[s.sura - 1] || []).length : 0);
          var doneCount = 0;
          for (var k in s.done) { if (s.done[k]) doneCount++; }
          var pct = ayat ? Math.round((doneCount / ayat) * 100) : 0;
          var h = '<div class="socard"><div class="somid">اختار السورة</div>'
            + '<select class="soinput" id="rhSura">';
          IDX.forEach(function (x, i) {
            h += '<option value="' + (i + 1) + '"' + (i + 1 === s.sura ? ' selected' : '') + '>' + ar(i + 1) + ' · ' + esc(x.name) + ' (' + ar(x.ayat) + ' آية)</option>';
          });
          h += '</select>'
            + '<div class="sorow"><button class="sobtn ghost" data-per="1">آية/يوم</button>'
            + '<button class="sobtn ghost" data-per="3">٣ آيات</button>'
            + '<button class="sobtn ghost" data-per="5">٥ آيات</button>'
            + '<button class="sobtn ghost" data-per="10">١٠ آيات</button></div>'
            + '<div class="somuted" style="margin-top:8px">حفظت ' + ar(doneCount) + ' من ' + ar(ayat) + ' آية · الهدف ' + ar(s.perDay) + ' آية في اليوم</div>'
            + '<div class="soprog"><i style="width:' + pct + '%"></i></div></div>';
          h += '<div class="socard"><div class="somid">ورد الحفظ النهارده</div>';
          var shown = 0;
          for (var i = 1; i <= ayat && shown < s.perDay; i++) {
            if (s.done[s.sura + ':' + i]) continue;
            shown++;
            var verse = (T && T.s && T.s[s.sura - 1]) ? T.s[s.sura - 1][i - 1] : '';
            h += '<div class="socard" style="background:rgba(255,255,255,.03)"><div class="sotxt" style="font-size:16px">' + esc(verse) + '</div>'
              + '<div class="somuted">الآية ' + ar(i) + '</div>'
              + '<div class="sorow"><button class="sobtn" data-mem="' + i + '">حفظتها ✓</button></div></div>';
          }
          if (!shown) h += '<div class="soempty">خلصت السورة كلها. اختار سورة تانية.</div>';
          h += '</div>';
          box.innerHTML = h;
          box.querySelector('#rhSura').onchange = function () {
            var s2 = st();
            s2.sura = parseInt(this.value, 10) || 1;
            s2.done = s2.done || {};
            jset('rd.hifz', s2);
            draw();
          };
          Array.prototype.forEach.call(box.querySelectorAll('[data-per]'), function (b) {
            b.onclick = function () {
              var s2 = st();
              s2.perDay = parseInt(b.getAttribute('data-per'), 10) || 3;
              jset('rd.hifz', s2);
              draw();
            };
          });
          Array.prototype.forEach.call(box.querySelectorAll('[data-mem]'), function (b) {
            b.onclick = function () {
              var s2 = st();
              s2.done = s2.done || {};
              s2.done[s2.sura + ':' + b.getAttribute('data-mem')] = 1;
              jset('rd.hifz', s2);
              var pts = jget('mo.points', { n: 0, log: [] });
              pts.n = (pts.n || 0) + 5;
              pts.log = (pts.log || []).concat([{ why: 'حفظت آية', n: 5, ts: now() }]).slice(-200);
              jset('mo.points', pts);
              draw();
            };
          });
        }
        draw();
      });
    }
  };

  /* =====================================================================
     ج) تحفيز
     ===================================================================== */
  function points() {
    var p = jget('mo.points', { n: 0, log: [], days: {} });
    p.log = p.log || [];
    p.days = p.days || {};
    return p;
  }
  function addPoints(why, n) {
    var p = points();
    p.n = (p.n || 0) + n;
    p.log = p.log.concat([{ why: why, n: n, ts: now() }]).slice(-300);
    p.days[dayKey()] = (p.days[dayKey()] || 0) + n;
    jset('mo.points', p);
    return p;
  }
  function streakDays() {
    var p = points();
    var n = 0;
    var d = new Date();
    for (var i = 0; i < 400; i++) {
      var k = dayKey(d);
      if (p.days[k] > 0) { n++; d = new Date(d.getTime() - 86400000); }
      else if (i === 0) { d = new Date(d.getTime() - 86400000); }
      else break;
    }
    return n;
  }

  /* ج) ١ · النقاط والمكافآت */
  var F_POINTS = {
    key: 'mo_points',
    title: 'النقاط والمكافآت',
    sub: 'كل حاجة تعملها بنقطة',
    run: function () {
      screen('النقاط والمكافآت', function (body) {
        var box = el('<div></div>');
        body.appendChild(box);
        function draw() {
          var p = points();
          var today = p.days[dayKey()] || 0;
          var h = '<div class="socard" style="text-align:center">'
            + '<div class="somid">مجموع نقاطك</div>'
            + '<div style="font-size:52px;font-weight:800;color:var(--gold,#f2c14e);margin:8px 0">' + ar(p.n || 0) + '</div>'
            + '<div class="somuted">النهارده ' + ar(today) + ' نقطة · سلسلة ' + ar(streakDays()) + ' يوم</div></div>';
          h += '<div class="socard"><div class="somid">سجّل نشاط</div>'
            + '<div class="sorow"><button class="sobtn" data-add="1" data-why="قرأت قصة">قرأت قصة (+١)</button>'
            + '<button class="sobtn" data-add="2" data-why="جاوبت سؤال صح">سؤال صح (+٢)</button></div>'
            + '<div class="sorow"><button class="sobtn ghost" data-add="5" data-why="حفظت آية">حفظت آية (+٥)</button>'
            + '<button class="sobtn ghost" data-add="100" data-why="ختمة">ختمة (+١٠٠)</button></div></div>';
          h += '<div class="socard"><div class="somid">آخر حركاتك</div>';
          if (!p.log.length) h += '<div class="soempty">لسه مفيش نقاط. ابدأ من فوق.</div>';
          p.log.slice(-15).reverse().forEach(function (x) {
            h += '<div class="soitem"><div class="son">' + esc(x.why) + '</div><div class="soc">+' + ar(x.n) + '</div></div>';
          });
          h += '</div>';
          box.innerHTML = h;
          Array.prototype.forEach.call(box.querySelectorAll('[data-add]'), function (b) {
            b.onclick = function () {
              addPoints(b.getAttribute('data-why'), parseInt(b.getAttribute('data-add'), 10) || 1);
              draw();
            };
          });
        }
        draw();
      });
    }
  };

  /* ج) ٢ · لوحة إنجازي */
  var F_BOARD = {
    key: 'mo_board',
    title: 'لوحة إنجازي',
    sub: 'شوف نفسك كل يوم',
    run: function () {
      screen('لوحة إنجازي', function (body) {
        var box = el('<div></div>');
        body.appendChild(box);
        function draw() {
          var p = points();
          var day = dayKey();
          var plan = jget('dy.plan', { date: '', done: {} });
          var planN = plan.date === day ? Object.keys(plan.done || {}).length : 0;
          var salat = jget('dy.salat', { date: '', n: 0 });
          var salatN = salat.date === day ? salat.n : 0;
          var counts = jget('dy.counts', {});
          var tasbeeh = 0;
          Object.keys(counts).forEach(function (k) { if (counts[k].date === day) tasbeeh += counts[k].n || 0; });
          var reads = jget('so.reads', {});
          var readTotal = 0;
          Object.keys(reads).forEach(function (k) { readTotal += (reads[k].n || 0); });
          var h = '<div class="socard"><div class="somid">النهارده</div><div class="somuted">'
            + 'خطة اليوم: ' + ar(planN) + ' من ' + ar(PLAN.length) + '<br>'
            + 'تسبيح: ' + ar(tasbeeh) + '<br>'
            + 'صلاة على النبي: ' + ar(salatN) + '<br>'
            + 'نقاط اليوم: ' + ar(p.days[day] || 0) + '<br>'
            + 'سلسلة الأيام: ' + ar(streakDays()) + '<br>'
            + 'قصص مقروءة (كل الوقت): ' + ar(readTotal)
            + '</div></div>';
          var last7 = [];
          for (var i = 6; i >= 0; i--) {
            var d = new Date(Date.now() - i * 86400000);
            last7.push({ k: dayKey(d), n: p.days[dayKey(d)] || 0 });
          }
          var max = 1;
          last7.forEach(function (x) { if (x.n > max) max = x.n; });
          var anyWeek = false;
          last7.forEach(function (x) { if (x.n > 0) anyWeek = true; });
          h += '<div class="socard"><div class="somid">آخر ٧ أيام</div>';
          if (!anyWeek) {
            h += '<div class="soempty">لسه مفيش نشاط في الأسبوع اللي فات. ابدأ من أي شاشة وأنا هسجله هنا.</div>';
          } else {
            h += '<div style="display:flex;gap:6px;align-items:flex-end;height:150px;margin-top:10px">';
            last7.forEach(function (x) {
              var hh = Math.max(6, Math.round((x.n / max) * 96));
              h += '<div style="flex:1;display:flex;flex-direction:column;justify-content:flex-end;height:150px;text-align:center">'
                + '<div class="somuted" style="font-size:11px;margin-bottom:4px">' + ar(x.n) + '</div>'
                + '<div style="height:' + hh + 'px;background:var(--acc,#25d08c);border-radius:6px 6px 0 0"></div>'
                + '<div class="somuted" style="font-size:10px;margin-top:4px">' + ar(+x.k.slice(-2)) + '</div></div>';
            });
            h += '</div>';
          }
          h += '</div>';
          var totalP = points().n || 0;
          h += '<div class="socard"><div class="somid">مقارنة مع نفسك</div><div class="somuted">'
            + 'مجموع نقاطك ' + ar(totalP) + '. لو كمّلت بنفس وتيرة النهارده، الشهر الجاي يبقى معاك حوالي '
            + ar(totalP + Math.round(((p.days[day] || 0) * 30))) + ' نقطة.'
            + '</div></div>';
          box.innerHTML = h;
        }
        draw();
      });
    }
  };

  /* ج) ٣ · شارات وألقاب */
  var F_BADGES = {
    key: 'mo_badges',
    title: 'شارات وألقاب',
    sub: 'اجمعهم كلهم',
    run: function () {
      screen('شارات وألقاب', function (body) {
        var box = el('<div></div>');
        body.appendChild(box);
        function stats() {
          var p = points();
          var counts = jget('dy.counts', {});
          var tasbeeh = 0;
          Object.keys(counts).forEach(function (k) { tasbeeh += (counts[k].total || 0); });
          var salat = jget('dy.salat', { total: 0 });
          var khat = jget('so.khatmat', []);
          var reads = jget('so.reads', {});
          var readTotal = 0;
          Object.keys(reads).forEach(function (k) { readTotal += (reads[k].n || 0); });
          var hifz = jget('rd.hifz', { done: {} });
          return {
            points: p.n || 0, tasbeeh: tasbeeh, salat: salat.total || 0, khatmat: khat.length,
            reads: readTotal, hifz: Object.keys(hifz.done || {}).length, streak: streakDays()
          };
        }
        function draw() {
          var s = stats();
          var BADGES = [
            { t: 'أول تسبيحة', need: 1, have: s.tasbeeh, unit: 'تسبيحة' },
            { t: 'مسبّح', need: 500, have: s.tasbeeh, unit: 'تسبيحة' },
            { t: 'لسان ذاكر', need: 2000, have: s.tasbeeh, unit: 'تسبيحة' },
            { t: 'مصلّي على النبي', need: 100, have: s.salat, unit: 'مرة' },
            { t: 'عاشق الصلاة على النبي', need: 1000, have: s.salat, unit: 'مرة' },
            { t: 'قارئ', need: 10, have: s.reads, unit: 'قصة' },
            { t: 'صاحب مكتبة', need: 25, have: s.reads, unit: 'قصة' },
            { t: 'حافظ', need: 20, have: s.hifz, unit: 'آية' },
            { t: 'خاتم', need: 1, have: s.khatmat, unit: 'ختمة' },
            { t: 'سبعة أيام ورا بعض', need: 7, have: s.streak, unit: 'يوم' },
            { t: 'شهر كامل', need: 30, have: s.streak, unit: 'يوم' },
            { t: '٥٠٠ نقطة', need: 500, have: s.points, unit: 'نقطة' }
          ];
          var got = 0;
          var h = '<div class="socard"><div class="somid">الشارات</div>';
          BADGES.forEach(function (b) {
            var ok = b.have >= b.need;
            if (ok) got++;
            var pct = Math.min(100, Math.round((b.have / b.need) * 100));
            h += '<div class="soitem" style="display:block"><div class="son">'
              + (ok ? '<span style="color:var(--gold,#f2c14e)">★</span> ' : '☆ ') + esc(b.t)
              + '<div class="somuted">' + ar(Math.min(b.have, b.need)) + ' من ' + ar(b.need) + ' ' + esc(b.unit) + (ok ? ' · خدتها' : '') + '</div>'
              + '<div class="soprog"><i style="width:' + pct + '%"></i></div></div></div>';
          });
          h += '</div>';
          var title = got >= 10 ? 'بطل التطبيق' : got >= 6 ? 'مجتهد' : got >= 3 ? 'مبتدئ مجتهد' : 'بداية الطريق';
          h += '<div class="socard" style="text-align:center"><div class="somid">لقبك دلوقتي</div>'
            + '<div style="font-size:24px;font-weight:800;color:var(--acc,#25d08c);margin:8px 0">' + esc(title) + '</div>'
            + '<div class="somuted">' + ar(got) + ' من ' + ar(BADGES.length) + ' شارة</div></div>';
          box.innerHTML = h;
        }
        draw();
      });
    }
  };

  /* التسجيل */
  var FS = [F_TASBEEH, F_SALAT, F_ATHKAR, F_SLEEP, F_DUA, F_ZAKAT, F_HIJRI, F_EVENTS, F_DATES, F_PLAN,
            F_RESUME, F_MOOD, F_HIFZ, F_POINTS, F_BOARD, F_BADGES];
  function reg() {
    var arr = W.__FT_FEATURES;
    if (!arr || typeof arr.push !== 'function') return false;
    FS.forEach(function (f) {
      var idx = -1;
      for (var i = 0; i < arr.length; i++) { if (arr[i] && arr[i].key === f.key) { idx = i; break; } }
      if (idx >= 0) arr[idx] = f; else arr.push(f);
    });
    return true;
  }
  reg();
  (function () {
    var tries = 0;
    var iv = setInterval(function () { reg(); if (++tries > 60) clearInterval(iv); }, 150);
    try { document.addEventListener('DOMContentLoaded', reg); } catch (e) {}
    try { W.addEventListener('load', reg); } catch (e) {}
  })();

  W.__DR_FEATURES = FS;
  W.__DR_API = {
    hijriToday: hijriToday, gFromJd: gFromJd, hFromJd: hFromJd, addPoints: addPoints,
    findVerses: findVerses, points: points, streakDays: streakDays
  };
})(window);
