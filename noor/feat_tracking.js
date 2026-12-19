/* feat_tracking.js — حزمة التتبع والإحصاء لتطبيق نور الإيمان
   خمس مميزات: لوحة يومية · تحديات الأسبوع · مقارنة مع النفس · خريطة الإنجاز · السلسلة والدرع
   - أوفلاين بالكامل: مفيش نت، مفيش مكتبات، ES5 بس.
   - التخزين كله عبر jget/jset تحت البادئة feat. (وبيدخل في النسخ الاحتياطي).
   - المميزات بتتسجل في نفس مصفوفة FEATURES عن طريق window.__FT_FEATURES.
   - العدّادات بتتلم لوحدها من الشاشة (كارت بيظهر، إجابة بتتاختار) وفيه كمان
     واجهة جاهزة للربط المباشر: window.FT_TRACK.card / .answer / .minutes / .tasmee3 */
(function () {
  'use strict';
  var W = window;
  if (W.__FT_TRACK__) return;
  W.__FT_TRACK__ = 1;

  /* ================= التخزين ================= */
  var K_TRACK = 'feat.track';        /* سطور الأيام + الأقسام + السلسلة + الأسبوع */
  var K_CFG = 'feat.track.cfg';      /* الأهداف وإعداد الدرع */

  function jget(k, d) {
    try { var v = W.localStorage.getItem(k); return (v === null || v === undefined) ? d : JSON.parse(v); }
    catch (e) { return d; }
  }
  function jset(k, v) {
    try { W.localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; }
  }

  /* ================= أدوات ================= */
  var DAYS_KEEP = 365;
  var ACTIVE_MIN = 3;      /* أقل حاجات عشان اليوم يبقى نشيط: بطاقة أو سؤال أو دقيقة */
  var MAX_SHIELDS = 3;
  var SHIELD_EVERY = 7;
  var WEEKS_KEEP = 8;

  function el(h) { var d = document.createElement('div'); d.innerHTML = String(h).trim(); return d.firstChild; }
  function esc(s) {
    return String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function ar(n) { try { return Number(n).toLocaleString('ar-EG'); } catch (e) { return String(n); } }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function ds(d) { return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
  function today() { return ds(new Date()); }
  function pd(s) { var p = String(s).split('-'); return new Date(parseInt(p[0], 10), parseInt(p[1], 10) - 1, parseInt(p[2], 10)); }
  function addD(s, n) { var d = pd(s); d.setDate(d.getDate() + n); return ds(d); }
  function diffD(a, b) { return Math.round((pd(b) - pd(a)) / 86400000); }
  function weekStart(s) { var d = pd(s); var back = (d.getDay() + 1) % 7; d.setDate(d.getDate() - back); return ds(d); }
  var DAY_NAMES = ['الأحد', 'الاتنين', 'التلات', 'الأربع', 'الخميس', 'الجمعة', 'السبت'];
  var MONTH_NAMES = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  function dayName(s) { return DAY_NAMES[pd(s).getDay()]; }
  function niceDate(s) { var d = pd(s); return ar(d.getDate()) + ' ' + MONTH_NAMES[d.getMonth()]; }
  function clamp(n, a, b) { return n < a ? a : (n > b ? b : n); }
  function pctOf(v, t) { return t > 0 ? clamp(Math.round(v * 100 / t), 0, 100) : 0; }

  /* ================= الإعدادات ================= */
  function cfg() {
    var c = jget(K_CFG, null);
    if (!c || typeof c !== 'object') c = {};
    if (typeof c.cards !== 'number') c.cards = 20;
    if (typeof c.q !== 'number') c.q = 10;
    if (typeof c.min !== 'number') c.min = 10;
    if (typeof c.shield !== 'boolean') c.shield = true;
    return c;
  }
  function saveCfg(c) { jset(K_CFG, c); }

  /* ================= المخزن ================= */
  function blank() {
    return { v: 1, days: {}, sec: {}, streak: { cur: 0, best: 0, last: '', shields: 0, log: [] }, week: null, weeks: [] };
  }
  function store() {
    var d = jget(K_TRACK, null);
    if (!d || typeof d !== 'object') d = blank();
    if (!d.days || typeof d.days !== 'object') d.days = {};
    if (!d.sec || typeof d.sec !== 'object') d.sec = {};
    if (!d.streak || typeof d.streak !== 'object') d.streak = { cur: 0, best: 0, last: '', shields: 0, log: [] };
    if (!d.streak.log) d.streak.log = [];
    if (!d.weeks) d.weeks = [];
    return d;
  }
  function dayRec(d, k) {
    if (!d.days[k]) d.days[k] = { c: 0, q: 0, ok: 0, m: 0, s: [], t: 0, cs: {} };
    var r = d.days[k];
    if (typeof r.c !== 'number') r.c = 0;
    if (typeof r.q !== 'number') r.q = 0;
    if (typeof r.ok !== 'number') r.ok = 0;
    if (typeof r.m !== 'number') r.m = 0;
    if (typeof r.t !== 'number') r.t = 0;
    if (!r.s) r.s = [];
    if (!r.cs) r.cs = {};
    return r;
  }
  function isActive(r) { return !!r && (r.c + r.q + r.m) >= ACTIVE_MIN; }
  function trimDays(d) {
    var ks = [];
    for (var k in d.days) if (d.days.hasOwnProperty(k)) ks.push(k);
    if (ks.length <= DAYS_KEEP) return;
    ks.sort();
    var drop = ks.length - DAYS_KEEP;
    for (var i = 0; i < drop; i++) delete d.days[ks[i]];
  }
  function save(d) { trimDays(d); jset(K_TRACK, d); }

  /* ================= السلسلة والدرع ================= */
  function bumpStreak(d) {
    var t = today(), r = d.days[t];
    if (!isActive(r)) return;
    var st = d.streak;
    if (st.last === t) return;
    var c = cfg();
    if (!st.last) { st.cur = 1; }
    else {
      var gap = diffD(st.last, t);
      if (gap <= 0) { st.last = t; return; }          /* ساعة الموبايل رجعت لورا: مفيش زيادة */
      if (gap === 1) { st.cur = st.cur + 1; }
      else if (gap === 2 && c.shield && st.shields > 0) {
        st.shields = st.shields - 1;
        st.log.push({ k: 'used', d: t, w: addD(t, -1) });
        st.cur = st.cur + 1;
      } else { st.cur = 1; }
    }
    st.last = t;
    if (st.cur > st.best) st.best = st.cur;
    if (st.cur % SHIELD_EVERY === 0 && st.shields < MAX_SHIELDS) {
      st.shields = st.shields + 1;
      st.log.push({ k: 'got', d: t });
    }
    if (st.log.length > 40) st.log = st.log.slice(st.log.length - 40);
  }

  /* ================= تحديات الأسبوع ================= */
  /* البنك ثابت وجوه الكود، والاختيار برقم الأسبوع: نفس الأسبوع = نفس التحديات، من غير نت */
  var BANK = [
    { id: 'w01', t: 'مية بطاقة', d: 'اقرا ١٠٠ بطاقة الأسبوع ده', m: 'c', n: 100, u: 'بطاقة', r: 'shield' },
    { id: 'w02', t: 'خمسين صح', d: 'جاوب ٥٠ سؤال صح', m: 'ok', n: 50, u: 'سؤال', r: 'shield' },
    { id: 'w03', t: 'ساعة قراية', d: 'اقرا ٦٠ دقيقة على مدار الأسبوع', m: 'm', n: 60, u: 'دقيقة', r: 'شارة ساعة نور' },
    { id: 'w04', t: 'خمس أيام', d: 'خلي عندك ٥ أيام نشيطة الأسبوع ده', m: 'days', n: 5, u: 'يوم', r: 'shield' },
    { id: 'w05', t: 'قسمين جداد', d: 'افتح قسمين ما دخلتهمش قبل كده', m: 'secs', n: 2, u: 'قسم', r: 'شارة كاشف الأقسام' },
    { id: 'w06', t: 'مية وخمسين سؤال', d: 'جاوب ١٥٠ سؤال الأسبوع ده', m: 'q', n: 150, u: 'سؤال', r: 'shield' },
    { id: 'w07', t: 'تسميع تلات مرات', d: 'خلص ٣ جلسات تسميع لآخرها', m: 't', n: 3, u: 'جلسة', r: 'شارة الحافظ' },
    { id: 'w08', t: 'ميتين بطاقة', d: 'اقرا ٢٠٠ بطاقة الأسبوع ده', m: 'c', n: 200, u: 'بطاقة', r: 'shield' },
    { id: 'w09', t: 'كل يوم موجود', d: 'خلي السبعة أيام كلهم نشيطين', m: 'days', n: 7, u: 'يوم', r: 'shield' },
    { id: 'w10', t: 'نص ساعة كل يوم', d: 'اقرا ٢١٠ دقيقة على مدار الأسبوع', m: 'm', n: 210, u: 'دقيقة', r: 'شارة المداوم' },
    { id: 'w11', t: 'مية صح', d: 'جاوب ١٠٠ سؤال صح', m: 'ok', n: 100, u: 'سؤال', r: 'shield' },
    { id: 'w12', t: 'أربعين بطاقة', d: 'اقرا ٤٠ بطاقة الأسبوع ده', m: 'c', n: 40, u: 'بطاقة', r: 'شارة البداية الحلوة' },
    { id: 'w13', t: 'خمس أقسام', d: 'خلي عندك ٥ أقسام اتزوروا الأسبوع ده', m: 'secs', n: 5, u: 'قسم', r: 'شارة السائر' },
    { id: 'w14', t: 'عشرين صح', d: 'جاوب ٢٠ سؤال صح الأسبوع ده', m: 'ok', n: 20, u: 'سؤال', r: 'شارة أول خطوة' }
  ];
  function bankById(id) { for (var i = 0; i < BANK.length; i++) if (BANK[i].id === id) return BANK[i]; return null; }
  function weekIndex(ws) { return Math.floor(diffD('2024-01-06', ws) / 7); }  /* ٦ يناير ٢٠٢٤ كان سبت */

  function ensureWeek(d) {
    var ws = weekStart(today());
    var w = d.week;
    if (w && w.start === ws && w.ids && w.ids.length) return w;
    if (w && w.start) {
      d.weeks.push(weekSummary(d, w));
      if (d.weeks.length > WEEKS_KEEP) d.weeks = d.weeks.slice(d.weeks.length - WEEKS_KEEP);
    }
    var base = weekIndex(ws), ids = [];
    for (var i = 0; i < 3; i++) ids.push(BANK[((base * 3 + i) % BANK.length + BANK.length) % BANK.length].id);
    w = { start: ws, ids: ids, done: [] };
    d.week = w;
    return w;
  }
  function weekSummary(d, w) {
    var s = { start: w.start, c: 0, q: 0, ok: 0, m: 0, days: 0, done: (w.done || []).length };
    for (var i = 0; i < 7; i++) {
      var r = d.days[addD(w.start, i)];
      if (!r) continue;
      s.c += r.c; s.q += r.q; s.ok += r.ok; s.m += r.m;
      if (isActive(r)) s.days += 1;
    }
    return s;
  }
  function weekProgress(d, ws, item) {
    var s = { c: 0, q: 0, ok: 0, m: 0, t: 0, days: 0 }, seen = {}, nsec = 0, i, r, j;
    for (i = 0; i < 7; i++) {
      r = d.days[addD(ws, i)];
      if (!r) continue;
      s.c += r.c; s.q += r.q; s.ok += r.ok; s.m += r.m; s.t += r.t;
      if (isActive(r)) s.days += 1;
      for (j = 0; j < r.s.length; j++) seen[r.s[j]] = 1;
    }
    for (var k in seen) if (seen.hasOwnProperty(k)) nsec++;
    if (item.m === 'secs') return nsec;
    return s[item.m] || 0;
  }
  function checkWeek(d) {
    var w = ensureWeek(d);
    for (var i = 0; i < w.ids.length; i++) {
      var it = bankById(w.ids[i]);
      if (!it || w.done.indexOf(it.id) >= 0) continue;
      if (weekProgress(d, w.start, it) >= it.n) {
        w.done.push(it.id);
        if (it.r === 'shield' && d.streak.shields < MAX_SHIELDS) {
          d.streak.shields = d.streak.shields + 1;
          d.streak.log.push({ k: 'got', d: today(), w: 'تحدي الأسبوع' });
        }
      }
    }
  }

  /* ================= العدّادات ================= */
  function touch(d) { bumpStreak(d); checkWeek(d); }

  var API = {
    /* بطاقة اتقرت: سكشن + رقم الكارت. بيتنادى لوحده من الشاشة، وينفع تناديه من الكود */
    card: function (secName, cardId) {
      try {
        var d = store(), t = today(), r = dayRec(d, t);
        var key = String(secName || '') + '|' + String(cardId || '');
        if (r.cs[key]) return;
        r.cs[key] = 1; r.c = r.c + 1;
        if (secName && r.s.indexOf(String(secName)) < 0) r.s.push(String(secName));
        if (secName) {
          var s = d.sec[String(secName)] || { r: 0, n: 0, last: '' };
          s.r = s.r + 1; s.last = t; d.sec[String(secName)] = s;
        }
        touch(d); save(d);
      } catch (e) {}
    },
    /* سؤال اتحل: ok = صح ولا غلط */
    answer: function (ok) {
      try {
        var d = store(), t = today(), r = dayRec(d, t);
        r.q = r.q + 1; if (ok) r.ok = r.ok + 1;
        touch(d); save(d);
      } catch (e) {}
    },
    /* دقايق قراية */
    minutes: function (n) {
      try {
        var d = store(), t = today(), r = dayRec(d, t);
        r.m = r.m + (n || 1);
        touch(d); save(d);
      } catch (e) {}
    },
    /* جلسة تسميع خلصت */
    tasmee3: function () {
      try {
        var d = store(), t = today(), r = dayRec(d, t);
        r.t = r.t + 1;
        touch(d); save(d);
      } catch (e) {}
    },
    /* قراءة الأرقام من بره (لو حبيت تعرضها في مكان تاني) */
    day: function (k) { var d = store(); return d.days[k || today()] || null; },
    all: function () { return store(); }
  };
  W.FT_TRACK = API;

  /* ---- لقط الكروت من الشاشة (بدون تعديل feat.js) ---- */
  function sectionOf(cid) {
    var b = W.__FTBANK;
    if (b && b.length) {
      for (var i = 0; i < b.length; i++) if (String(b[i].id) === String(cid)) return (b[i].sec && b[i].sec[1]) || '';
    }
    /* البنك لسه ما اتبناش: بناخد عنوان الشاشة المفتوحة (اسم القسم) */
    try {
      var ovs = document.querySelectorAll('.ftov');
      var ov = ovs.length ? ovs[ovs.length - 1] : null;
      var tt = ov ? ov.querySelector('.fttitle') : null;
      return tt ? String(tt.textContent || '').trim() : '';
    } catch (e) { return ''; }
  }
  function countCard(node) {
    try {
      if (!node || node.nodeType !== 1 || node.__ftCounted) return;
      var cid = node.getAttribute ? node.getAttribute('data-cid') : '';
      if (!cid) return;
      node.__ftCounted = 1;
      API.card(sectionOf(cid), cid);
    } catch (e) {}
  }
  function scanCards(root) {
    try {
      if (!root || root.nodeType !== 1) return;
      if (root.getAttribute && root.getAttribute('data-cid')) countCard(root);
      var list = root.querySelectorAll ? root.querySelectorAll('[data-cid]') : [];
      for (var i = 0; i < list.length; i++) countCard(list[i]);
    } catch (e) {}
  }
  /* ---- لقط الإجابات من الضغط على الاختيارات ---- */
  function onPick(ev) {
    try {
      var t = ev.target;
      var pick = t;
      while (pick && pick !== document.body && !(pick.className && String(pick.className).indexOf('ftpick') >= 0)) pick = pick.parentNode;
      if (!pick || pick === document.body || pick.__ftAns) return;
      pick.__ftAns = 1;
      setTimeout(function () {
        var ok = null;
        try {
          var box = pick.parentNode;
          var ex = box ? box.querySelector('.exp') : null;
          var txt = ex ? String(ex.textContent || '') : '';
          if (/صح/.test(txt)) ok = true;
          else if (/غلط/.test(txt)) ok = false;
        } catch (e) {}
        API.answer(ok === true);
      }, 40);
    } catch (e) {}
  }
  /* ---- عدّاد الدقايق: الشاشة مفتوحة والمستخدم بيتحرك ---- */
  var lastAct = 0;
  function markAct() { lastAct = Date.now(); }
  function tickMin() {
    try {
      if (document.visibilityState && document.visibilityState !== 'visible') return;
      if (Date.now() - lastAct > 180000) return;          /* سايب الموبايل من غير حركة: العداد يقف */
      var k = 'feat.track.sec';
      var acc = jget(k, 0) + 15;
      if (acc >= 60) { acc = acc - 60; API.minutes(1); }
      jset(k, acc);
    } catch (e) {}
  }
  function bootCollect() {
    try {
      markAct();
      document.addEventListener('touchstart', markAct, true);
      document.addEventListener('mousedown', markAct, true);
      document.addEventListener('keydown', markAct, true);
      document.addEventListener('scroll', markAct, true);
      document.addEventListener('click', onPick, true);
      scanCards(document.body);
      if (W.MutationObserver) {
        var mo = new MutationObserver(function (muts) {
          for (var i = 0; i < muts.length; i++) {
            var m = muts[i];
            if (m.type === 'childList') {
              var an = m.addedNodes || [];
              for (var j = 0; j < an.length; j++) scanCards(an[j]);
            }
          }
        });
        mo.observe(document.body, { childList: true, subtree: true });
      }
      setInterval(tickMin, 15000);
    } catch (e) {}
  }

  /* ================= إطار الشاشة ================= */
  var OVS = [];
  function closeTop() {
    var ov = OVS.pop();
    try { if (ov && ov.parentNode) ov.parentNode.removeChild(ov); } catch (e) {}
  }
  function closeMine() { while (OVS.length) closeTop(); }
  function fs(title, build) {
    var ov = el('<div class="ftov"></div>');
    var bar = el('<div class="ftbar"><button class="ftback" aria-label="رجوع">\u2039</button><div class="fttitle">' + esc(title) + '</div><button class="ftx" aria-label="قفل">\u00D7</button></div>');
    var body = el('<div class="ftbody"></div>');
    ov.appendChild(bar); ov.appendChild(body);
    document.body.appendChild(ov);
    OVS.push(ov);
    bar.querySelector('.ftback').onclick = function () { closeMine(); };
    bar.querySelector('.ftx').onclick = function () { closeMine(); };
    try { build(body, ov); } catch (e) { body.appendChild(el('<div class="fthint">حصل خطأ في الشاشة: ' + esc(e.message) + '</div>')); }
    return ov;
  }
  function bar(p, color) {
    return '<div style="height:10px;border-radius:8px;background:rgba(255,255,255,.12);margin:10px 0 6px">'
      + '<div style="height:10px;border-radius:8px;background:' + (color || '#25d08c') + ';width:' + clamp(p, 0, 100) + '%"></div></div>';
  }
  function openFeature(key) { try { if (W.__FT_OPEN) W.__FT_OPEN(key); } catch (e) {} }

  /* ================= ١) لوحة يومية ================= */
  function msgOf(p) {
    if (p <= 0) return 'لسه ما بدأتش النهاردة. بطاقة واحدة تكفي للبداية';
    if (p < 25) return 'بداية حلوة، خدها على مهلك';
    if (p < 50) return 'ربع الورد خلص، كمّل';
    if (p < 75) return 'نص الطريق ورا ضهرك';
    if (p < 100) return 'قربت تخلص، فاضل شوية صغيرين';
    return 'ورد النهار كامل، برافو عليك';
  }
  function featDaily() {
    fs('ورد النهار', function (v) {
      var c = cfg(), d = store(), t = today(), r = dayRec(d, t);
      var pc = pctOf(r.c, c.cards), pq = pctOf(r.q, c.q), pm = pctOf(r.m, c.min);
      var p = Math.round((pc + pq + pm) / 3);
      v.innerHTML = '';
      v.appendChild(el('<div class="ftpill">' + esc(dayName(t)) + ' · ' + esc(niceDate(t)) + ' · السلسلة ' + ar(d.streak.cur) + ' يوم · ' + ar(d.streak.shields) + ' درع</div>'));
      v.appendChild(el('<div class="ftcard"><div class="ftq">' + ar(p) + '٪ من ورد النهار</div>' + bar(p) + '<div class="fta">' + esc(msgOf(p)) + '</div></div>'));

      v.appendChild(el('<div class="ftcard"><div class="ftq">البطاقات</div><div class="fta">' + ar(r.c) + ' من ' + ar(c.cards) + ' بطاقة</div>' + bar(pc) + '</div>'));
      v.appendChild(el('<div class="ftcard"><div class="ftq">الأسئلة</div><div class="fta">' + ar(r.q) + ' من ' + ar(c.q) + ' سؤال' + (r.q ? ' · صح ' + ar(r.ok) : '') + '</div>' + bar(pq, '#4aa3ff') + '</div>'));
      v.appendChild(el('<div class="ftcard"><div class="ftq">دقايق القراية</div><div class="fta">' + ar(r.m) + ' من ' + ar(c.min) + ' دقيقة</div>' + bar(pm, '#d8b25a') + '</div>'));

      var left = [];
      if (r.c < c.cards) left.push(ar(c.cards - r.c) + ' ' + wCard(c.cards - r.c));
      if (r.q < c.q) left.push(ar(c.q - r.q) + ' ' + wQ(c.q - r.q));
      if (r.m < c.min) left.push(ar(c.min - r.m) + ' ' + wMin(c.min - r.m));
      v.appendChild(el('<div class="fthint">' + (left.length ? 'لسه فاضل ' + left.join(' و') : 'ورد النهار خلص. اللي بعده زيادة في ميزانك') + '</div>'));

      var b1 = el('<button class="ftbtn">' + (p >= 100 ? 'افتح قسم جديد' : 'كمّل من حيث ما وقفت') + '</button>');
      b1.onclick = function () { closeMine(); openFeature('resume'); };
      var b2 = el('<button class="ftbtn ghost">ابدأ ورد النهار</button>');
      b2.onclick = function () { closeMine(); openFeature('daily'); };
      v.appendChild(b1); v.appendChild(b2);

      v.appendChild(el('<div class="fthint">ظبط أهدافك: دوس على أي هدف يزيد. الأهداف بتتحفظ على جهازك.</div>'));
      var rows = [
        ['هدف البطاقات', 'cards', 5], ['هدف الأسئلة', 'q', 5], ['هدف الدقايق', 'min', 5]
      ];
      rows.forEach(function (row) {
        var cur = c[row[1]];
        var el2 = el('<div role="button" tabindex="0" class="ftrow"><div>' + row[0] + '</div><div class="c">' + ar(cur) + '</div></div>');
        el2.onclick = function () {
          c[row[1]] = cur >= 100 ? 5 : cur + row[2];
          saveCfg(c);
          closeMine();
          featDaily();
        };
        el2.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } };
        v.appendChild(el2);
      });
      var sw = el('<div role="button" tabindex="0" class="ftrow"><div>درع الحماية</div><div class="c">' + (c.shield ? 'شغال' : 'مقفول') + '</div></div>');
      sw.onclick = function () { c.shield = !c.shield; saveCfg(c); closeMine(); featDaily(); };
      sw.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } };
      v.appendChild(sw);
    });
  }

  /* ================= ٢) تحديات الأسبوع ================= */
  function featWeek() {
    fs('تحديات الأسبوع', function (v) {
      var d = store();
      var w = ensureWeek(d);
      checkWeek(d);
      save(d);
      v.innerHTML = '';
      var ws = w.start, we = addD(ws, 6);
      v.appendChild(el('<div class="ftpill">من ' + esc(niceDate(ws)) + ' لـ' + esc(niceDate(we)) + '</div>'));
      v.appendChild(el('<div class="fthint">٣ تحديات كل أسبوع، بيتغيروا لوحدهم كل أسبوع من غير نت.</div>'));
      for (var i = 0; i < w.ids.length; i++) {
        var it = bankById(w.ids[i]);
        if (!it) continue;
        var got = weekProgress(d, ws, it);
        var done = w.done.indexOf(it.id) >= 0;
        var p = pctOf(got, it.n);
        var card = el('<div class="ftcard"><div class="ftq">' + esc(it.t) + '</div>'
          + '<div class="fta">' + esc(it.d) + '</div>' + bar(p, done ? '#d8b25a' : '#25d08c')
          + '<div class="ftsec">' + ar(clamp(got, 0, it.n)) + ' من ' + ar(it.n) + ' ' + esc(unitTxt(it.u, it.n)) + ' · ' + (done ? 'خلص' : 'شغال') + '</div>'
          + '<div class="ftsec">المكافأة: ' + esc(it.r === 'shield' ? 'درع حماية' : it.r) + '</div></div>');
        v.appendChild(card);
      }
      var last = d.weeks.length ? d.weeks[d.weeks.length - 1] : null;
      if (last) {
        v.appendChild(el('<div class="ftcard"><div class="ftq">الأسبوع اللي فات</div><div class="fta">'
          + ar(last.c) + ' بطاقة · ' + ar(last.q) + ' سؤال · ' + ar(last.days) + ' يوم نشاط · ' + ar(last.done) + ' تحدي خلص</div></div>'));
      } else {
        v.appendChild(el('<div class="fthint">أول أسبوع ليك. الأسبوع الجاي هتلاقي مقارنة.</div>'));
      }
      var b = el('<button class="ftbtn ghost">شوف لوحة النهار</button>');
      b.onclick = function () { closeMine(); featDaily(); };
      v.appendChild(b);
    });
  }

  /* ================= ٣) مقارنة مع النفس ================= */
  function sumRange(d, from, to) {
    var s = { c: 0, q: 0, ok: 0, m: 0, days: 0 };
    var n = diffD(from, to);
    for (var i = 0; i <= n; i++) {
      var r = d.days[addD(from, i)];
      if (!r) continue;
      s.c += r.c; s.q += r.q; s.ok += r.ok; s.m += r.m;
      if (isActive(r)) s.days += 1;
    }
    return s;
  }
  function avgSameDay(d, t) {
    var s = { c: 0, q: 0, ok: 0, m: 0 }, n = 0;
    for (var i = 1; i <= 4; i++) {
      var r = d.days[addD(t, -7 * i)];
      if (!r) continue;
      s.c += r.c; s.q += r.q; s.ok += r.ok; s.m += r.m; n++;
    }
    if (!n) return null;
    return { c: Math.round(s.c / n), q: Math.round(s.q / n), ok: Math.round(s.ok / n), m: Math.round(s.m / n) };
  }
  function changeTxt(a, b) {
    if (!b) return a > 0 ? 'أول مرة' : 'زي ما هو';
    var p = Math.round((a - b) * 100 / b);
    if (p > 0) return 'زيادة ' + ar(p) + '٪ ▲';
    if (p < 0) return 'نقص ' + ar(-p) + '٪ ▼';
    return 'زي ما هو';
  }
  function cmpBlock(v, title, cur, prev, prevLabel) {
    v.appendChild(el('<div class="ftcard"><div class="ftq">' + esc(title) + '</div><div class="ftsec">' + esc(prevLabel) + '</div>'
      + '<div class="fta">' + ar(cur.c) + ' بطاقة · ' + ar(cur.q) + ' سؤال · ' + ar(cur.m) + ' دقيقة' + (typeof cur.days === 'number' ? ' · ' + ar(cur.days) + ' يوم' : '') + '</div>'
      + '<div class="ftsec">قبل كده: ' + ar(prev.c) + ' بطاقة · ' + ar(prev.q) + ' سؤال · ' + ar(prev.m) + ' دقيقة</div>'
      + '<div class="ftsec">البطاقات ' + changeTxt(cur.c, prev.c) + ' · الأسئلة ' + changeTxt(cur.q, prev.q) + ' · الدقايق ' + changeTxt(cur.m, prev.m) + '</div></div>'));
  }
  function featSelf() {
    fs('أنا النهاردة وأنا قبل كده', function (v) {
      var d = store(), t = today();
      var ws = weekStart(t), lws = addD(ws, -7);
      var curW = sumRange(d, ws, t), prevW = sumRange(d, lws, addD(ws, -1));
      var ms = t.slice(0, 7) + '-01', lms = addD(ms, -1).slice(0, 7) + '-01';
      var curM = sumRange(d, ms, t), prevM = sumRange(d, lms, addD(ms, -1));
      var curT = dayRec(d, t), avg = avgSameDay(d, t);
      v.innerHTML = '';
      v.appendChild(el('<div class="fthint">المقارنة مع نفسك بس، مفيش حد تاني.</div>'));
      cmpBlock(v, 'الأسبوع ده', curW, prevW, 'مقابل الأسبوع اللي فات (' + ar(niceDate(lws)) + ')');
      cmpBlock(v, 'الشهر ده', curM, prevM, 'مقابل الشهر اللي فات');
      if (avg) {
        v.appendChild(el('<div class="ftcard"><div class="ftq">النهاردة</div><div class="ftsec">مقابل متوسط يوم ' + esc(dayName(t)) + ' في آخر ٤ أسابيع</div>'
          + '<div class="fta">' + ar(curT.c) + ' بطاقة · ' + ar(curT.q) + ' سؤال · ' + ar(curT.m) + ' دقيقة</div>'
          + '<div class="ftsec">المتوسط: ' + ar(avg.c) + ' بطاقة · ' + ar(avg.q) + ' سؤال · ' + ar(avg.m) + ' دقيقة</div>'
          + '<div class="ftsec">البطاقات ' + changeTxt(curT.c, avg.c) + ' · الدقايق ' + changeTxt(curT.m, avg.m) + '</div></div>'));
      } else {
        v.appendChild(el('<div class="fthint">لسه مفيش بيانات كفاية لمقارنة النهاردة. كمّل شوية أيام وهتلاقي المتوسط.</div>'));
      }
      var totNow = curW.c + curW.q + curW.m, totPrev = prevW.c + prevW.q + prevW.m;
      var verdict;
      if (!totPrev) verdict = 'ده أول أسبوع ليك، مفيش حاجة نقارن بيها لسه';
      else {
        var ch = Math.round((totNow - totPrev) * 100 / totPrev);
        if (ch >= 20) verdict = 'أحسن من نفسك الأسبوع اللي فات، بفرق واضح';
        else if (ch > 0) verdict = 'أحسن من نفسك شوية، وده اللي بيفرق';
        else if (ch === 0) verdict = 'ماشي على نفس المستوى، وثبات ده كويس';
        else if (ch > -20) verdict = 'أقل شوية من الأسبوع اللي فات، عادي';
        else verdict = 'الأسبوع ده أهدى من اللي فات، والبداية ببطاقة واحدة';
      }
      v.appendChild(el('<div class="ftpill">' + esc(verdict) + '</div>'));
    });
  }

  /* ================= ٤) خريطة الإنجاز ================= */
  function seenCounts() {
    var o = jget('feat.cards.seen', null) || {};
    return (o && o.__n) ? o.__n : {};
  }
  function secRows() {
    var rows = [], map = {}, seen = seenCounts(), d = store(), i;
    var M = W.SECMETA;
    if (M && M.p && M.p.length) {
      for (i = 0; i < M.p.length; i++) {
        var row = M.p[i];
        if (!row || row[0] === undefined || row[0] === null) continue;
        var nm = String(row[1] || '');
        var tot = parseInt(row[2], 10) || 0;
        if (!nm || !tot) continue;
        map[String(row[0])] = { id: row[0], name: nm, total: tot, read: 0 };
        rows.push(map[String(row[0])]);
      }
    }
    if (!rows.length) {
      var b = W.__FTBANK || [];
      for (i = 0; i < b.length; i++) {
        var sc = b[i].sec;
        if (!sc) continue;
        var k = String(sc[0]);
        if (!map[k]) { map[k] = { id: sc[0], name: String(sc[1] || ''), total: 0, read: 0 }; rows.push(map[k]); }
        map[k].total++;
      }
    }
    for (i = 0; i < rows.length; i++) {
      var n = seen[rows[i].id];
      if (typeof n !== 'number') { var my = d.sec[rows[i].name]; n = my ? my.r : 0; }
      rows[i].read = clamp(n, 0, rows[i].total);
      rows[i].pct = pctOf(rows[i].read, rows[i].total);
    }
    rows.sort(function (x, y) { return y.total - x.total; });
    return rows;
  }
  function stateOf(p) {
    if (p <= 0) return 'لسه ما بدأتش';
    if (p < 25) return 'بدأت';
    if (p < 60) return 'نص الطريق';
    if (p < 100) return 'قربت تخلص';
    return 'خلصت';
  }
  function wCard(n) { return (n >= 3 && n <= 10) ? 'بطاقات' : 'بطاقة'; }
  function wQ(n) { return (n >= 3 && n <= 10) ? 'أسئلة' : 'سؤال'; }
  function wMin(n) { return (n >= 3 && n <= 10) ? 'دقايق' : 'دقيقة'; }
  function wSec(n) { return (n >= 3 && n <= 10) ? 'أقسام' : 'قسم'; }
  function unitTxt(u, n) {
    if (u === 'بطاقة') return wCard(n);
    if (u === 'سؤال') return wQ(n);
    if (u === 'دقيقة') return wMin(n);
    if (u === 'قسم') return wSec(n);
    if (u === 'جلسة') return (n >= 3 && n <= 10) ? 'جلسات' : 'جلسة';
    return u;
  }
  function colOf(p) {
    if (p >= 100) return '#d8b25a';
    if (p >= 60) return '#25d08c';
    if (p >= 25) return '#4aa3ff';
    if (p > 0) return '#7ee0b8';
    return 'rgba(255,255,255,.14)';
  }
  function featMap() {
    fs('خريطة الإنجاز', function (v) {
      v.innerHTML = '';
      var rows = secRows();
      if (!rows.length) {
        v.appendChild(el('<div class="fthint">المحتوى لسه بيتحمّل، افتح الشاشة تاني بعد لحظة.</div>'));
        return;
      }
      var i, totAll = 0, readAll = 0, done = 0;
      for (i = 0; i < rows.length; i++) {
        totAll += rows[i].total; readAll += rows[i].read;
        if (rows[i].pct >= 100) done++;
      }
      v.appendChild(el('<div class="ftpill">قرأت ' + ar(readAll) + ' من ' + ar(totAll) + ' بطاقة · ' + ar(pctOf(readAll, totAll)) + '٪ من كل الأقسام</div>'));
      v.appendChild(el('<div class="fthint">' + ar(done) + ' قسم خلص بالكامل من ' + ar(rows.length) + ' قسم. الكارت بيتحسب مرة واحدة بس.</div>'));

      var best = null;
      for (i = 0; i < rows.length; i++) {
        if (rows[i].pct >= 100 || rows[i].read <= 0) continue;
        if (!best || (rows[i].total - rows[i].read) < (best.total - best.read)) best = rows[i];
      }
      if (best) {
        v.appendChild(el('<div class="ftcard"><div class="ftq">أقرب قسم يخلص</div><div class="fta">' + esc(best.name) + '</div>'
          + '<div class="ftsec">فاضل فيه ' + ar(best.total - best.read) + ' ' + wCard(best.total - best.read) + ' من ' + ar(best.total) + '</div></div>'));
      } else {
        v.appendChild(el('<div class="ftcard"><div class="ftq">ابدأ من أي قسم</div><div class="fta">أول كارت في أي قسم بيفتح الخريطة</div></div>'));
      }

      v.appendChild(el('<div class="fthint">أكبر الأقسام:</div>'));
      var grid = el('<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"></div>');
      var LIM = 40;
      for (i = 0; i < rows.length && i < LIM; i++) {
        var r = rows[i];
        var col = colOf(r.pct);
        var tile = el('<div role="button" tabindex="0" class="ftcard" style="margin:0;padding:10px"><div class="ftsec" style="margin:0 0 4px;font-size:14px">' + esc(r.name) + '</div>'
          + '<div style="font-size:12px;opacity:.75">' + ar(r.read) + ' من ' + ar(r.total) + ' · ' + ar(r.pct) + '٪</div>'
          + '<div style="height:6px;border-radius:6px;background:rgba(255,255,255,.12);margin-top:6px"><div style="height:6px;border-radius:6px;background:' + col + ';width:' + r.pct + '%"></div></div></div>');
        tile.onclick = function () { closeMine(); openFeature('readmode'); };
        tile.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } };
        grid.appendChild(tile);
      }
      v.appendChild(grid);
      if (rows.length > LIM) v.appendChild(el('<div class="fthint">وباقي ' + ar(rows.length - LIM) + ' قسم في قايمة الأقسام.</div>'));
      v.appendChild(el('<div class="fthint">الألوان: رمادي لسه ما بدأتش · فاتح بدأت · متوسط نص الطريق · غامق قربت تخلص · دهبي خلصت.</div>'));
      v.appendChild(el('<div class="fthint">دوس على أي قسم يفتحلك قسم الأسئلة والتفاصيل.</div>'));
    });
  }

  /* ================= ٥) السلسلة والدرع ================= */
  function featStreak() {
    fs('السلسلة', function (v) {
      var d = store(), t = today(), r = dayRec(d, t), st = d.streak, c = cfg();
      var activeToday = isActive(r);
      v.innerHTML = '';
      v.appendChild(el('<div class="ftcard"><div class="ftq" style="font-size:30px;text-align:center">' + ar(st.cur) + ' يوم ورا بعض</div>'
        + '<div class="ftsec" style="text-align:center">أطول سلسلة ليك: ' + ar(st.best) + ' يوم</div></div>'));
      v.appendChild(el('<div class="fthint">اليوم بيتحسب لو فيه ٣ حاجات على الأقل: بطاقة أو سؤال أو دقيقة قراية.</div>'));

      var shields = '';
      for (var i = 0; i < MAX_SHIELDS; i++) shields += (i < st.shields ? '🛡️' : '◻️');
      v.appendChild(el('<div class="ftcard"><div class="ftq">الدروع</div><div class="fta" style="font-size:22px">' + shields + '</div>'
        + '<div class="ftsec">عندك ' + ar(st.shields) + ' درع من ' + ar(MAX_SHIELDS) + '</div></div>'));

      v.appendChild(el('<div class="ftcard"><div class="ftq">النهاردة</div><div class="fta">'
        + (activeToday ? 'اتحسبت ✔' : 'لسه ما اتحسبتش') + '</div>'
        + '<div class="ftsec">' + (activeToday ? 'السلسلة بقت ' + ar(st.cur) + ' يوم' : 'محتاج بس بطاقة أو سؤال') + '</div></div>'));

      v.appendChild(el('<div class="fthint">الدرع بيغطي يوم واحد بس، ومش بيغطي يومين ورا بعض. كل ٧ أيام ورا بعض بتكسب درع، وأقصى حاجة ' + ar(MAX_SHIELDS) + ' دروع.</div>'));

      if (st.log && st.log.length) {
        v.appendChild(el('<div class="ftpill">آخر حاجات حصلت</div>'));
        var log = st.log.slice(Math.max(0, st.log.length - 4)).reverse();
        for (var j = 0; j < log.length; j++) {
          var L = log[j];
          var txt;
          if (L.k === 'got') txt = 'درع اتكسب' + (L.w ? ' (' + L.w + ')' : '') + ' · ' + niceDate(L.d);
          else txt = 'درع غطّى ' + niceDate(L.w || L.d);
          v.appendChild(el('<div class="ftrow"><div>' + esc(txt) + '</div><div class="c">' + (L.k === 'got' ? '+' : '−') + '</div></div>'));
        }
      }
      if (!c.shield) v.appendChild(el('<div class="fthint">الدرع مقفول من إعداداتك، فالأيام اللي بتفوت مش بتتغطى.</div>'));

      var b = el('<button class="ftbtn">افتح ورد النهار</button>');
      b.onclick = function () { closeMine(); featDaily(); };
      v.appendChild(b);
      var b2 = el('<button class="ftbtn ghost">شوف خريطة الإنجاز</button>');
      b2.onclick = function () { closeMine(); featMap(); };
      v.appendChild(b2);
    });
  }

  /* ================= التسجيل في المميزات ================= */
  var EXTRA = [
    { key: 'track_daily', title: 'ورد النهار', sub: 'لوحة يومية بأهدافك', run: featDaily },
    { key: 'track_week', title: 'تحديات الأسبوع', sub: '٣ تحديات كل أسبوع', run: featWeek },
    { key: 'track_self', title: 'أنا النهاردة وأنا قبل كده', sub: 'مقارنة مع نفسك', run: featSelf },
    { key: 'track_map', title: 'خريطة الإنجاز', sub: 'كل قسم وخلصت فيه كام', run: featMap },
    { key: 'track_streak', title: 'السلسلة والدرع', sub: 'أيام ورا بعض وحماية', run: featStreak }
  ];
  function register() {
    var list = W.__FT_FEATURES;
    if (!list || !list.push) return false;
    var have = {}, i;
    for (i = 0; i < list.length; i++) have[list[i].key] = 1;
    for (i = 0; i < EXTRA.length; i++) if (!have[EXTRA[i].key]) list.push(EXTRA[i]);
    var all = W.__FT_ALL;
    if (all && all.push) {
      var have2 = {};
      for (i = 0; i < all.length; i++) have2[all[i].key] = 1;
      for (i = 0; i < EXTRA.length; i++) if (!have2[EXTRA[i].key]) all.push(EXTRA[i]);
    }
    return true;
  }
  if (!register()) {
    /* الملف بيتحمّل قبل feat.js، فبنستنى لحد ما المصفوفة تتوجد */
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', register);
    W.addEventListener('load', register);
    setTimeout(register, 50);
    setTimeout(register, 800);
  }

  if (document.body) bootCollect();
  else document.addEventListener('DOMContentLoaded', bootCollect);
})();
