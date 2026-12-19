/* feat_tools.js — حزمة الأدوات: الزكاة، العمر الهجري، تحويل التاريخ، السبحة، منبهات العبادات، مواقيت الهيئة المصرية، إزاحة المواقيت.
   ملف مستقل: مابيلمسش feat.js. بيتسجل في FEATURES بعد ما feat.js يجهز، وبيستخدم نفس إطار الشاشات ونفس التخزين. */
(function () {
  'use strict';
  var W = window;
  if (W.__FT_TOOLS__) return;
  W.__FT_TOOLS__ = 1;

  /* ================= أدوات عامة ================= */
  var ARD = '٠١٢٣٤٥٦٧٨٩';
  function ad(s) { return String(s).replace(/[0-9]/g, function (c) { return ARD.charAt(+c); }); }
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function mk(h) { var d = document.createElement('div'); d.innerHTML = String(h).trim(); return d.firstChild; }
  function store(k, v) {
    try {
      if (v === undefined) { var x = localStorage.getItem('feat.' + k); return x ? JSON.parse(x) : null; }
      localStorage.setItem('feat.' + k, JSON.stringify(v));
    } catch (e) { return null; }
  }
  function screen(title, build) {
    var ov = mk('<div class="ftov"></div>');
    var bar = mk('<div class="ftbar"><button class="ftback" aria-label="رجوع">\u2039</button><div class="fttitle">' + esc(title) + '</div><button class="ftx" aria-label="قفل">\u00D7</button></div>');
    var body = mk('<div class="ftbody"></div>');
    ov.appendChild(bar); ov.appendChild(body);
    document.body.appendChild(ov);
    bar.querySelector('.ftback').onclick = function () { if (ov.parentNode) ov.parentNode.removeChild(ov); };
    bar.querySelector('.ftx').onclick = function () { if (ov.parentNode) ov.parentNode.removeChild(ov); };
    try { build(body, ov); } catch (e) { body.appendChild(mk('<div class="fthint">حصل خطأ في الشاشة: ' + esc(e.message) + '</div>')); }
    return ov;
  }
  function num(x) { var n = Number(x); if (!isFinite(n)) n = 0; return n; }
  function money(x) {
    var n = num(x), neg = n < 0;
    n = Math.abs(Math.round(n));
    var s = String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u066C');
    return (neg ? 'سالب ' : '') + ad(s);
  }
  function money2(x) {
    var n = num(x), r = Math.round(n * 100) / 100;
    var s = r.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, '\u066C');
    return ad(s);
  }
  function input(id, val, wide) {
    return '<input id="' + id + '" type="number" inputmode="decimal" value="' + esc(val === undefined || val === null ? '' : val) + '" style="width:' + (wide ? '100%' : '110px') + ';padding:9px;border-radius:10px;border:1px solid #25d08c;background:#0f1a15;color:#7ee0b8;font-size:16px" />';
  }
  function field(label, inner) {
    return '<div style="display:flex;gap:8px;align-items:center;justify-content:space-between;margin:7px 0"><span style="font-size:14px;flex:1">' + label + '</span>' + inner + '</div>';
  }
  function val(id) { var e = document.getElementById(id); return e ? num(e.value) : 0; }

  /* ================= التقويم: يوم رقمي واحد للاتنين ================= */
  function g2jd(y, m, d) {
    if (m <= 2) { y -= 1; m += 12; }
    var A = Math.floor(y / 100), B = 2 - A + Math.floor(A / 4);
    return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5;
  }
  function jd2g(jd) {
    jd = jd + 0.5;
    var Z = Math.floor(jd), F = jd - Z, A = Z;
    if (Z >= 2299161) { var al = Math.floor((Z - 1867216.25) / 36524.25); A = Z + 1 + al - Math.floor(al / 4); }
    var B = A + 1524, C = Math.floor((B - 122.1) / 365.25), D = Math.floor(365.25 * C), E = Math.floor((B - D) / 30.6001);
    var day = B - D - Math.floor(30.6001 * E) + F;
    var month = (E < 14) ? E - 1 : E - 13;
    var year = (month > 2) ? C - 4716 : C - 4715;
    return { y: year, m: month, d: Math.floor(day + 1e-9) };
  }
  function h2jd(y, m, d) { return d + Math.ceil(29.5 * (m - 1)) + (y - 1) * 354 + Math.floor((3 + 11 * y) / 30) + 1948439.5 - 1; }
  function jd2h(jd) {
    var y = Math.floor((30 * (jd - 1948439.5) + 10646) / 10631);
    var m = Math.min(12, Math.ceil((jd - (29 + h2jd(y, 1, 1))) / 29.5) + 1);
    var d = Math.floor(jd - h2jd(y, m, 1)) + 1;
    return { y: y, m: m, d: d };
  }
  function isLeapH(y) { return ((11 * y + 14) % 30) < 11; }
  function hMonthLen(y, m) { if (m === 12) return isLeapH(y) ? 30 : 29; return (m % 2 === 1) ? 30 : 29; }
  var HM = ['محرم', 'صفر', 'ربيع الأول', 'ربيع الآخر', 'جمادى الأولى', 'جمادى الآخرة', 'رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة'];
  var GM = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  var DAYS = ['الأحد', 'الاتنين', 'الثلاثا', 'الأربعا', 'الخميس', 'الجمعة', 'السبت'];
  function dowOf(n) { return DAYS[((Math.floor(n + 2) % 7) + 7) % 7]; }
  function todayN() { var d = new Date(); return Math.floor(g2jd(d.getFullYear(), d.getMonth() + 1, d.getDate())); }
  function gN(y, m, d) { return Math.floor(g2jd(y, m, d)); }
  function hText(h) { return ad(h.d) + ' ' + HM[h.m - 1] + ' ' + ad(h.y) + ' هـ'; }
  function gText(g) { return ad(g.d) + ' ' + GM[g.m - 1] + ' ' + ad(g.y); }

  /* ================= مواقيت الصلاة — طريقة الهيئة المصرية العامة للمساحة ================= */
  var R = Math.PI / 180;
  function sind(x) { return Math.sin(x * R); }
  function cosd(x) { return Math.cos(x * R); }
  function dtan(x) { return Math.tan(x * R); }
  function dasin(x) { return Math.asin(x) / R; }
  function dacos(x) { return Math.acos(x) / R; }
  function datan2(y, x) { return Math.atan2(y, x) / R; }
  function dacot(x) { return Math.atan(1 / x) / R; }
  function fixAngle(a) { return a - 360 * Math.floor(a / 360); }
  function fixHour(a) { return a - 24 * Math.floor(a / 24); }
  function sunPos(jd) {
    var D = jd - 2451545.0;
    var g = fixAngle(357.529 + 0.98560028 * D);
    var q = fixAngle(280.459 + 0.98564736 * D);
    var L = fixAngle(q + 1.915 * sind(g) + 0.020 * sind(2 * g));
    var e = 23.439 - 0.00000036 * D;
    var RA = fixHour(datan2(cosd(e) * sind(L), cosd(L)) / 15);
    return { decl: dasin(sind(e) * sind(L)), eqt: q / 15 - RA };
  }
  function midDay(jd, t) { var s = sunPos(jd + t / 24); return fixHour(12 - s.eqt); }
  function sunAngleTime(angle, jd, lat, t, ccw) {
    var s = sunPos(jd + t / 24), noon = fixHour(12 - s.eqt);
    var num2 = -sind(angle) - sind(s.decl) * sind(lat);
    var den = cosd(s.decl) * cosd(lat);
    var c = num2 / den; if (c > 1) c = 1; if (c < -1) c = -1;
    var t2 = dacos(c) / 15;
    return noon + (ccw ? -t2 : t2);
  }
  function asrAngle(factor, lat, decl) { return -dacot(factor + dtan(Math.abs(lat - decl))); }
  function prayerTimes(lat, lng, tz, dayN) {
    var g = jd2g(dayN + 0.5);
    var jd = g2jd(g.y, g.m, g.d) - lng / (15 * 24);
    var t = { fajr: 5, sunrise: 6, dhuhr: 12, asr: 13, maghrib: 18, isha: 18 }, o = {}, i;
    for (i = 0; i < 3; i++) {
      o.fajr = sunAngleTime(19.5, jd, lat, t.fajr, true);
      o.sunrise = sunAngleTime(0.833, jd, lat, t.sunrise, true);
      o.dhuhr = midDay(jd, t.dhuhr);
      o.asr = sunAngleTime(asrAngle(1, lat, sunPos(jd + t.asr / 24).decl), jd, lat, t.asr, false);
      o.maghrib = sunAngleTime(0.833, jd, lat, t.maghrib, false);
      o.isha = sunAngleTime(17.5, jd, lat, t.isha, false);
      t = { fajr: o.fajr, sunrise: o.sunrise, dhuhr: o.dhuhr, asr: o.asr, maghrib: o.maghrib, isha: o.isha };
    }
    var adj = tz - lng / 15, out = {};
    for (var k in o) { if (o.hasOwnProperty(k)) out[k] = (o[k] + adj) % 24; if (out[k] < 0) out[k] += 24; }
    return out;
  }
  function hm(h) {
    if (h === null || h === undefined || !isFinite(h)) return '—';
    h = h % 24; if (h < 0) h += 24;
    var m = Math.round(h * 60);
    var hh = Math.floor(m / 60) % 24, mm = m % 60;
    return ad(('0' + hh).slice(-2) + ':' + ('0' + mm).slice(-2));
  }
  function tzOfDate(d) { return -d.getTimezoneOffset() / 60; }

  var CITIES = [
    ['إدكو', 31.2076, 30.2981], ['دمنهور', 31.0341, 30.4682], ['كفر الدوار', 31.1300, 30.1290], ['رشيد', 31.4040, 30.4160],
    ['كفر الشيخ', 31.1107, 30.9388], ['دسوق', 31.1330, 30.6470], ['الإسكندرية', 31.2001, 29.9187], ['القاهرة', 30.0444, 31.2357],
    ['الجيزة', 30.0131, 31.2089], ['طنطا', 30.7885, 31.0019], ['المنصورة', 31.0409, 31.3785], ['الزقازيق', 30.5877, 31.5020],
    ['بنها', 30.4667, 31.1833], ['بورسعيد', 31.2653, 32.3019], ['الإسماعيلية', 30.5965, 32.2715], ['السويس', 29.9668, 32.5498],
    ['الفيوم', 29.3084, 30.8428], ['بني سويف', 29.0661, 31.0994], ['المنيا', 28.1099, 30.7503], ['أسيوط', 27.1809, 31.1837],
    ['سوهاج', 26.5591, 31.6957], ['قنا', 26.1551, 32.7160], ['الأقصر', 25.6872, 32.6396], ['أسوان', 24.0889, 32.8998],
    ['مرسى مطروح', 31.3543, 27.2373], ['الغردقة', 27.2579, 33.8116], ['شرم الشيخ', 27.9158, 34.3300]
  ];
  var PNAMES = [['fajr', 'الفجر'], ['sunrise', 'الشروق'], ['dhuhr', 'الظهر'], ['asr', 'العصر'], ['maghrib', 'المغرب'], ['isha', 'العشاء']];
  var P5 = [['fajr', 'الفجر'], ['dhuhr', 'الظهر'], ['asr', 'العصر'], ['maghrib', 'المغرب'], ['isha', 'العشاء']];

  function offsets() {
    var o = store('prayer.offset') || {};
    var out = {};
    for (var i = 0; i < PNAMES.length; i++) out[PNAMES[i][0]] = num(o[PNAMES[i][0]]);
    return out;
  }
  function cityOf(name) {
    for (var i = 0; i < CITIES.length; i++) if (CITIES[i][0] === name) return CITIES[i];
    return CITIES[0];
  }

  /* ================= ١) حاسبة الزكاة الكاملة ================= */
  var KARATS = [24, 22, 21, 18, 14];
  function zakatScreen() {
    screen('حاسبة الزكاة الكاملة', function (v) {
      var s = store('zakatfull') || {};
      v.appendChild(mk('<div class="fthint">كل الخانات اختيارية، والفاضي = صفر. الأسعار انت اللي بتكتبها، والتطبيق مابيوصّلش نت.</div>'));
      var karSel = '<select id="zKar" style="padding:9px;border-radius:10px;background:#0f1a15;color:#7ee0b8;border:1px solid #25d08c;font-size:15px">';
      for (var i = 0; i < KARATS.length; i++) karSel += '<option value="' + KARATS[i] + '"' + ((+s.karat === KARATS[i] || (!s.karat && KARATS[i] === 21)) ? ' selected' : '') + '>عيار ' + ad(KARATS[i]) + '</option>';
      karSel += '</select>';
      v.appendChild(mk('<div>' +
        field('كاش في البيت', input('zCash', s.cash)) +
        field('رصيد البنك', input('zBank', s.bank)) +
        field('ذهب — الوزن بالجرام', input('zGoldG', s.goldG)) +
        field('ذهب — العيار', karSel) +
        field('ذهب — سعر جرام العيار', input('zGoldP', s.goldP)) +
        field('فضة — الوزن بالجرام', input('zSilverG', s.silverG)) +
        field('فضة — سعر الجرام', input('zSilverP', s.silverP)) +
        field('أسهم وصناديق', input('zStocks', s.stocks)) +
        field('بضاعة للتجارة', input('zTrade', s.trade)) +
        field('فلوس ليك عند الناس', input('zOwed', s.owed)) +
        field('فلوس عليك', input('zDebt', s.debt)) +
        '</div>'));
      var btn = mk('<button class="ftbtn" style="width:100%">احسب الزكاة</button>');
      v.appendChild(btn);
      var out = mk('<div style="margin-top:10px"></div>');
      v.appendChild(out);

      function calc() {
        var kar = num(document.getElementById('zKar').value) || 21;
        var cash = val('zCash'), bank = val('zBank'), goldG = val('zGoldG'), goldP = val('zGoldP');
        var silverG = val('zSilverG'), silverP = val('zSilverP'), stocks = val('zStocks');
        var trade = val('zTrade'), owed = val('zOwed'), debt = val('zDebt');
        store('zakatfull', { cash: cash, bank: bank, goldG: goldG, goldP: goldP, karat: kar, silverG: silverG, silverP: silverP, stocks: stocks, trade: trade, owed: owed, debt: debt });

        var pureG = goldG * kar / 24;
        var pureP = goldP * 24 / kar;
        var goldVal = goldG * goldP;
        var silverVal = silverG * silverP;
        var pool = cash + bank + goldVal + silverVal + stocks + trade + owed - debt;
        var nisGold = goldP > 0 ? 85 * pureP : 0;
        var nisSilver = silverP > 0 ? 595 * silverP : 0;
        var nis = 0, nisName = '';
        if (nisGold > 0 && nisSilver > 0) {
          if (nisSilver <= nisGold) { nis = nisSilver; nisName = 'الفضة (أقل، وهو الأحوط للفقير)'; }
          else { nis = nisGold; nisName = 'الذهب'; }
        } else if (nisGold > 0) { nis = nisGold; nisName = 'الذهب'; }
        else if (nisSilver > 0) { nis = nisSilver; nisName = 'الفضة'; }

        var L = [];
        if (goldG > 0) {
          L.push('الذهب خالص: ' + ad(goldG) + ' × ' + ad(kar) + ' ÷ ٢٤ = ' + money2(pureG) + ' جرام');
          L.push('سعر الجرام الخالص: ' + money(goldP) + ' × ٢٤ ÷ ' + ad(kar) + ' = ' + money2(pureP) + ' جنيه');
          L.push('قيمة الذهب: ' + money2(pureG) + ' × ' + money2(pureP) + ' = ' + money(goldVal) + ' جنيه');
        }
        if (silverG > 0) L.push('قيمة الفضة: ' + ad(silverG) + ' × ' + money(silverP) + ' = ' + money(silverVal) + ' جنيه');
        L.push('الوعاء: ' + money(cash) + ' كاش + ' + money(bank) + ' بنك + ' + money(goldVal) + ' ذهب + ' + money(silverVal) + ' فضة + ' + money(stocks) + ' أسهم + ' + money(trade) + ' بضاعة + ' + money(owed) + ' عند الناس − ' + money(debt) + ' عليك = ' + money(pool) + ' جنيه');
        if (nisGold > 0) L.push('نصاب الذهب: ٨٥ × ' + money2(pureP) + ' = ' + money(nisGold) + ' جنيه');
        if (nisSilver > 0) L.push('نصاب الفضة: ٥٩٥ × ' + money(silverP) + ' = ' + money(nisSilver) + ' جنيه');

        out.innerHTML = '';
        var card = mk('<div class="ftcard"><div class="ftq">النتيجة</div></div>');
        L.forEach(function (t) { card.appendChild(mk('<div class="ftsec" style="font-size:13px;opacity:.9">' + esc(t) + '</div>')); });
        if (nis <= 0) {
          card.appendChild(mk('<div class="fta" style="margin-top:10px">اكتب سعر جرام الذهب أو الفضة عشان نعرف النصاب.</div>'));
        } else if (pool >= nis) {
          var z = pool * 0.025;
          card.appendChild(mk('<div class="fta" style="margin-top:10px">الوعاء عدّى النصاب (' + esc(nisName) + ')، فالزكاة = ' + money(pool) + ' × ٢٫٥٪ = <b>' + money(z) + ' جنيه</b></div>'));
        } else {
          card.appendChild(mk('<div class="fta" style="margin-top:10px">الوعاء أقل من النصاب (' + esc(nisName) + ')، فمفيش زكاة. ناقصك ' + money(nis - pool) + ' جنيه توصل للنصاب.</div>'));
        }
        out.appendChild(card);
        drawHawl();
        drawFitr();
      }

      var hawlBox = mk('<div></div>');
      var fitrBox = mk('<div></div>');
      function drawHawl() {
        hawlBox.innerHTML = '';
        var hs = store('zakatfull.hawl') || {};
        var card = mk('<div class="ftcard"><div class="ftq">الحول — عدّت سنة هجرية؟</div></div>');
        if (hs.start) {
          var startN = hs.start;
          var dueN = startN + 354;
          var left = dueN - todayN();
          card.appendChild(mk('<div class="ftsec">بدأت الحول: ' + gText(jd2g(startN + 0.5)) + '</div>'));
          card.appendChild(mk('<div class="fta">الحول يتم: ' + gText(jd2g(dueN + 0.5)) + (left > 0 ? ' — باقي ' + ad(left) + ' يوم' : ' — عدّت، زكّي اللي عندك') + '</div>'));
          var rs = mk('<button class="ftbtn ghost">ابدأ من جديد</button>');
          rs.onclick = function () { store('zakatfull.hawl', {}); drawHawl(); };
          card.appendChild(rs);
        } else {
          card.appendChild(mk('<div class="ftsec">لو الوعاء عدّى النصاب النهاردة، ابدأ الحول من النهاردة، والزكاة بتجب بعد سنة هجرية (٣٥٤ يوم).</div>'));
          var st = mk('<button class="ftbtn">ابدأ الحول من النهاردة</button>');
          st.onclick = function () { store('zakatfull.hawl', { start: todayN() }); drawHawl(); };
          card.appendChild(st);
        }
        hawlBox.appendChild(card);
      }
      function drawFitr() {
        fitrBox.innerHTML = '';
        var fs = store('zakatfull.fitr') || { n: 1, per: '' };
        var card = mk('<div class="ftcard"><div class="ftq">زكاة الفطر</div></div>');
        card.appendChild(mk('<div class="fthint">القيمة اللي بتعلنها دار الإفتاء كل سنة، وانت بتكتبها بنفسك.</div>'));
        card.appendChild(mk('<div>' + field('عدد الأفراد', input('fN', fs.n)) + field('قيمة الفرد بالجنيه', input('fPer', fs.per)) + '</div>'));
        var res = mk('<div class="fta" style="margin-top:8px"></div>');
        var b = mk('<button class="ftbtn">احسب زكاة الفطر</button>');
        b.onclick = function () {
          var n = val('fN'), per = val('fPer');
          store('zakatfull.fitr', { n: n, per: per });
          res.innerHTML = 'زكاة الفطر = ' + ad(n) + ' × ' + money(per) + ' = <b>' + money(n * per) + ' جنيه</b>';
        };
        card.appendChild(b); card.appendChild(res);
        fitrBox.appendChild(card);
      }

      btn.onclick = calc;
      v.appendChild(hawlBox);
      v.appendChild(fitrBox);
      v.appendChild(mk('<div class="fthint">القاعدة: نصاب الذهب ٨٥ جرام خالص، ونصاب الفضة ٥٩٥ جرام. المعدل ٢٫٥٪ (١ من ٤٠). اللي عليك من ديون بتتخصم. اللي ليك عند الناس بيتزكى لو مضمون.</div>'));
      calc();
    });
  }

  /* ================= ٢) حاسبة العمر الهجري ================= */
  function ageScreen() {
    screen('حاسبة العمر الهجري', function (v) {
      var s = store('ageh') || {};
      v.appendChild(mk('<div class="fthint">اكتب تاريخ ميلادك بالميلادي، ونطلعلك عمرك بالهجري وبالميلادي.</div>'));
      var def = s.bd || '2000-01-01';
      v.appendChild(mk('<div class="ftcard"><div class="ftq">تاريخ الميلاد</div><input id="bd" type="date" value="' + esc(def) + '" style="width:100%;padding:10px;border-radius:10px;border:1px solid #25d08c;background:#0f1a15;color:#7ee0b8;font-size:16px" /></div>'));
      var out = mk('<div></div>');
      var b = mk('<button class="ftbtn" style="width:100%">احسب عمري</button>');
      v.appendChild(b); v.appendChild(out);
      function run() {
        var e = document.getElementById('bd');
        var p = String(e.value || '').split('-');
        out.innerHTML = '';
        if (p.length !== 3) { out.appendChild(mk('<div class="fthint">اختار تاريخ الميلاد الأول.</div>')); return; }
        var by = +p[0], bm = +p[1], bd = +p[2];
        if (!by || by < 1900 || by > 2100) { out.appendChild(mk('<div class="fthint">التاريخ مش مفهوم.</div>')); return; }
        store('ageh', { bd: e.value });
        var bn = gN(by, bm, bd), tn = todayN();
        var bh = jd2h(bn + 0.5), th = jd2h(tn + 0.5);
        var yy = th.y - bh.y, mm = th.m - bh.m, dd = th.d - bh.d;
        if (dd < 0) {
          mm--;
          var pm = th.m - 1, py = th.y;
          if (pm < 1) { pm = 12; py = th.y - 1; }
          dd += hMonthLen(py, pm);
        }
        if (mm < 0) { yy--; mm += 12; }
        var g = jd2g(bn + 0.5);
        var card = mk('<div class="ftcard"><div class="ftq">عمرك بالهجري</div></div>');
        card.appendChild(mk('<div class="fta" style="font-size:22px">' + ad(yy) + ' سنة و' + ad(mm) + ' شهر و' + ad(dd) + ' يوم</div>'));
        card.appendChild(mk('<div class="ftsec">اتولدت: ' + hText(bh) + ' — ' + gText(g) + ' (' + dowOf(bn) + ')</div>'));
        card.appendChild(mk('<div class="ftsec">النهاردة: ' + hText(th) + ' — ' + gText(jd2g(tn + 0.5)) + '</div>'));
        card.appendChild(mk('<div class="ftsec">مجموع أيام عمرك: ' + money(tn - bn) + ' يوم</div>'));
        out.appendChild(card);
        var my = 0, m2 = 0, m3 = 0;
        var nd = new Date();
        my = nd.getFullYear() - by; m2 = (nd.getMonth() + 1) - bm; m3 = nd.getDate() - bd;
        if (m3 < 0) { m2--; m3 += new Date(nd.getFullYear(), nd.getMonth(), 0).getDate(); }
        if (m2 < 0) { my--; m2 += 12; }
        out.appendChild(mk('<div class="ftcard"><div class="ftq">وبالميلادي</div><div class="fta">' + ad(my) + ' سنة و' + ad(m2) + ' شهر و' + ad(m3) + ' يوم</div><div class="ftsec">السنة الهجرية أقصر من الميلادية بحوالي ١١ يوم، فعمرك الهجري بيكبر أكتر.</div></div>'));
        out.appendChild(mk('<div class="fthint">التاريخ الهجري محسوب بالحساب، وبداية الشهر في مصر بتتأكد بالرؤية، فممكن يفرق يوم.</div>'));
      }
      b.onclick = run;
      run();
    });
  }

  /* ================= ٣) تحويل التاريخ هجري/ميلادي ================= */
  function convScreen() {
    screen('تحويل التاريخ', function (v) {
      var s = store('conv') || { mode: 'g2h', off: 0 };
      var mode = s.mode, off = num(s.off);
      var wrap = mk('<div></div>');
      v.appendChild(wrap);
      function draw() {
        wrap.innerHTML = '';
        var tabs = mk('<div style="display:flex;gap:6px;margin-bottom:10px"></div>');
        [['g2h', 'ميلادي ← هجري'], ['h2g', 'هجري ← ميلادي']].forEach(function (t) {
          var b = mk('<button class="ftpill" style="' + (mode === t[0] ? 'background:#25d08c;color:#04140c' : '') + '">' + t[1] + '</button>');
          b.onclick = function () { mode = t[0]; store('conv', { mode: mode, off: off }); draw(); };
          tabs.appendChild(b);
        });
        wrap.appendChild(tabs);
        var body = mk('<div class="ftcard"></div>');
        if (mode === 'g2h') {
          body.appendChild(mk('<div><div class="ftq">التاريخ الميلادي</div><input id="cg" type="date" value="' + esc(s.g || '2026-12-17') + '" style="width:100%;padding:10px;border-radius:10px;border:1px solid #25d08c;background:#0f1a15;color:#7ee0b8;font-size:16px" /></div>'));
        } else {
          body.appendChild(mk('<div class="ftq">التاريخ الهجري</div><div>' +
            field('اليوم', input('chD', s.hd || 1)) + field('الشهر', input('chM', s.hm || 1)) + field('السنة', input('chY', s.hy || 1448)) + '</div>'));
        }
        wrap.appendChild(body);
        var offRow = mk('<div class="ftrow"><div>إزاحة يدوية (يوم)</div><div class="c">' + (off > 0 ? '+' : '') + ad(off) + '</div></div>');
        var btns = mk('<div style="display:flex;gap:8px;margin:6px 0 12px"></div>');
        var mi = mk('<button class="ftbtn ghost">− يوم</button>');
        var pl = mk('<button class="ftbtn ghost">+ يوم</button>');
        mi.onclick = function () { off = Math.max(-2, off - 1); store('conv', { mode: mode, off: off }); draw(); };
        pl.onclick = function () { off = Math.min(2, off + 1); store('conv', { mode: mode, off: off }); draw(); };
        btns.appendChild(mi); btns.appendChild(pl);
        wrap.appendChild(offRow); wrap.appendChild(btns);
        var go = mk('<button class="ftbtn" style="width:100%">حوّل</button>');
        wrap.appendChild(go);
        var out = mk('<div style="margin-top:10px"></div>');
        wrap.appendChild(out);
        go.onclick = function () {
          out.innerHTML = '';
          var card = mk('<div class="ftcard"></div>');
          if (mode === 'g2h') {
            var p = String(document.getElementById('cg').value || '').split('-');
            if (p.length !== 3) { card.appendChild(mk('<div class="fthint">اختار التاريخ الأول.</div>')); out.appendChild(card); return; }
            var n = gN(+p[0], +p[1], +p[2]) + off;
            s.g = document.getElementById('cg').value;
            card.appendChild(mk('<div class="ftq">' + gText(jd2g(n + 0.5)) + '</div>'));
            card.appendChild(mk('<div class="fta" style="font-size:22px">' + hText(jd2h(n + 0.5)) + '</div>'));
            card.appendChild(mk('<div class="ftsec">' + dowOf(n) + '</div>'));
          } else {
            var hy = val('chY'), hm2 = val('chM'), hd = val('chD');
            if (hy < 1300 || hy > 1600 || hm2 < 1 || hm2 > 12 || hd < 1 || hd > 30) { card.appendChild(mk('<div class="fthint">اكتب سنة بين ١٣٠٠ و١٦٠٠، وشهر ١–١٢، ويوم ١–٣٠.</div>')); out.appendChild(card); return; }
            var n2 = Math.floor(h2jd(hy, hm2, hd)) + off;
            s.hy = hy; s.hm = hm2; s.hd = hd;
            card.appendChild(mk('<div class="ftq">' + hText({ y: hy, m: hm2, d: hd }) + '</div>'));
            card.appendChild(mk('<div class="fta" style="font-size:22px">' + gText(jd2g(n2 + 0.5)) + '</div>'));
            card.appendChild(mk('<div class="ftsec">' + dowOf(n2) + '</div>'));
          }
          store('conv', { mode: mode, off: off, g: s.g, hy: s.hy, hm: s.hm, hd: s.hd });
          var tn = todayN();
          var nn = (mode === 'g2h') ? (gN(+String(s.g).split('-')[0], +String(s.g).split('-')[1], +String(s.g).split('-')[2]) + off) : (Math.floor(h2jd(s.hy || 1448, s.hm || 1, s.hd || 1)) + off);
          var left = nn - tn;
          card.appendChild(mk('<div class="ftsec">' + (left === 0 ? 'النهاردة' : left > 0 ? 'باقي ' + ad(left) + ' يوم' : 'فات عليه ' + ad(-left) + ' يوم') + '</div>'));
          out.appendChild(card);
        };
        go.onclick();
      }
      draw();
    });
  }

  /* ================= ٤) السبحة بالأهداف ================= */
  var ADHKAR = [
    ['سبحان الله', 33], ['الحمد لله', 33], ['الله أكبر', 34],
    ['لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير', 100],
    ['أستغفر الله', 100], ['سبحان الله وبحمده', 100], ['سبحان الله وبحمده سبحان الله العظيم', 100],
    ['لا حول ولا قوة إلا بالله', 100], ['اللهم صل على محمد وعلى آل محمد', 100], ['لا إله إلا الله', 100]
  ];
  var GOALS = [33, 34, 99, 100, 313, 1000];
  function dayKey() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function tasbihScreen() {
    screen('السبحة بالأهداف', function (v) {
      var st = store('tasbih2') || {};
      if (st.day !== dayKey()) { st.day = dayKey(); st.total = 0; }
      st.i = num(st.i) || 0; st.n = num(st.n); st.rounds = num(st.rounds); st.total = num(st.total);
      if (st.vib === undefined) st.vib = true;
      if (st.auto === undefined) st.auto = true;
      st.goal = num(st.goal) || ADHKAR[st.i][1];
      function save() { store('tasbih2', st); }
      function draw() {
        v.innerHTML = '';
        var bar = mk('<div style="display:flex;gap:6px;overflow:auto;margin-bottom:10px;padding-bottom:4px"></div>');
        ADHKAR.forEach(function (a, i) {
          var p = mk('<button class="ftpill" style="white-space:nowrap;' + (i === st.i ? 'background:#25d08c;color:#04140c' : '') + '">' + esc(a[0].slice(0, 22)) + '</button>');
          p.onclick = function () { st.i = i; st.n = 0; st.goal = ADHKAR[i][1]; save(); draw(); };
          bar.appendChild(p);
        });
        v.appendChild(bar);
        var pct = st.goal > 0 ? Math.min(100, Math.round(st.n / st.goal * 100)) : 0;
        v.appendChild(mk('<div class="ftcard" style="text-align:center"><div class="ftq" style="font-size:17px">' + esc(ADHKAR[st.i][0]) + '</div>' +
          '<div class="fta" style="font-size:44px;line-height:1.2">' + ad(st.n) + '</div>' +
          '<div class="ftsec">من ' + ad(st.goal) + ' — دورات: ' + ad(st.rounds) + ' — النهاردة: ' + ad(st.total) + '</div>' +
          '<div style="height:10px;background:rgba(255,255,255,.12);border-radius:999px;margin-top:10px;overflow:hidden"><div style="height:10px;width:' + pct + '%;background:#25d08c"></div></div></div>'));
        var tap = mk('<button class="ftbtn" style="width:100%;padding:28px;font-size:26px">سبّح</button>');
        tap.onclick = function () {
          st.n++; st.total++;
          if (st.n >= st.goal) {
            st.n = 0; st.rounds++;
            try { if (st.vib && navigator.vibrate) navigator.vibrate(120); } catch (e) {}
            if (st.auto) { st.i = (st.i + 1) % ADHKAR.length; st.goal = ADHKAR[st.i][1]; }
          } else {
            try { if (st.vib && navigator.vibrate) navigator.vibrate(12); } catch (e) {}
          }
          save(); draw();
        };
        v.appendChild(tap);
        var gsel = '<select id="tGoal" style="padding:9px;border-radius:10px;background:#0f1a15;color:#7ee0b8;border:1px solid #25d08c">';
        GOALS.forEach(function (g) { gsel += '<option value="' + g + '"' + (g === st.goal ? ' selected' : '') + '>' + ad(g) + '</option>'; });
        gsel += '</select>';
        v.appendChild(mk('<div class="ftrow"><div>هدف الذكر</div><div class="c">' + gsel + '</div></div>'));
        document.getElementById('tGoal').onchange = function () { st.goal = num(this.value); save(); draw(); };
        var vibRow = mk('<div role="button" tabindex="0" class="ftrow"><div>اهتزاز مع كل سبحة</div><div class="c">' + (st.vib ? 'شغّال ✔' : 'مقفول') + '</div></div>');
        vibRow.onclick = function () { st.vib = !st.vib; save(); draw(); };
        vibRow.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } };
        v.appendChild(vibRow);
        var autoRow = mk('<div role="button" tabindex="0" class="ftrow"><div>ينتقل للذكر اللي بعده لوحده</div><div class="c">' + (st.auto ? 'شغّال ✔' : 'مقفول') + '</div></div>');
        autoRow.onclick = function () { st.auto = !st.auto; save(); draw(); };
        autoRow.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } };
        v.appendChild(autoRow);
        var rs = mk('<button class="ftbtn ghost" style="width:100%">صفّر العدّاد</button>');
        rs.onclick = function () { st.n = 0; st.rounds = 0; save(); draw(); };
        v.appendChild(rs);
        v.appendChild(mk('<div class="fthint">العدّاد بيتسجل على جهازك بس، وبيرجع زي ما هو لو قفلت التطبيق.</div>'));
      }
      draw();
    });
  }

  /* ================= ٥) منبهات العبادات الموسمية ================= */
  var OCC = [
    { k: 'newyear', m: 1, d: 1, t: 'رأس السنة الهجرية', n: 'أول يوم في سنة هجرية جديدة. ادعي وافتكر هجرة النبي.' },
    { k: 'tasua', m: 1, d: 9, t: 'تاسوعاء', n: 'صيام يوم تاسوعاء مع عاشوراء.' },
    { k: 'ashura', m: 1, d: 10, t: 'عاشوراء', n: 'صيام عاشوراء.' },
    { k: 'isra', m: 7, d: 27, t: 'الإسراء والمعراج', n: 'ليلة الإسراء والمعراج.' },
    { k: 'midshaban', m: 8, d: 15, t: 'نص شعبان', n: 'ليلة النصف من شعبان.' },
    { k: 'ramadan', m: 9, d: 1, t: 'أول رمضان', n: 'أول يوم صيام، وابدأ الورد.' },
    { k: 'q21', m: 9, d: 21, t: 'ليلة ٢١ رمضان', n: 'من ليالي القدر، قوم الليل.' },
    { k: 'q23', m: 9, d: 23, t: 'ليلة ٢٣ رمضان', n: 'من ليالي القدر.' },
    { k: 'q25', m: 9, d: 25, t: 'ليلة ٢٥ رمضان', n: 'من ليالي القدر.' },
    { k: 'q27', m: 9, d: 27, t: 'ليلة ٢٧ رمضان', n: 'أرجى ليالي القدر.' },
    { k: 'q29', m: 9, d: 29, t: 'ليلة ٢٩ رمضان', n: 'آخر ليالي القدر.' },
    { k: 'eidfitr', m: 10, d: 1, t: 'عيد الفطر', n: 'أول شوال. زكاة الفطر قبل الصلاة.' },
    { k: 'dhul', m: 12, d: 1, t: 'أول ذو الحجة', n: 'أول العشر، الصيام والتكبير.' },
    { k: 'arafah', m: 12, d: 9, t: 'يوم عرفة', n: 'صيام عرفة لغير الحاج.' },
    { k: 'eidadha', m: 12, d: 10, t: 'عيد الأضحى', n: 'يوم النحر.' }
  ];
  function nextHijriN(m, d) {
    var t0 = todayN(), hy = jd2h(t0 + 0.5).y, n;
    for (var k = 0; k < 4; k++) { n = Math.floor(h2jd(hy + k, m, d)); if (n >= t0) return n; }
    return Math.floor(h2jd(hy, m, d));
  }
  function seasonalScreen() {
    screen('منبهات العبادات', function (v) {
      var cfg = store('seasonal') || {};
      function draw() {
      v.innerHTML = '';
      var rows = [];
      OCC.forEach(function (o) { rows.push({ k: o.k, t: o.t, n: o.n, m: o.m, d: o.d, at: nextHijriN(o.m, o.d) }); });
      var t0 = todayN(), hy = jd2h(t0 + 0.5).y;
      [13, 14, 15].forEach(function (d) {
        var best = null, hyy = hy;
        for (var k = 0; k < 3; k++) { var n = Math.floor(h2jd(hyy + k, jd2h(t0 + 0.5).m, d)); if (n >= t0) { best = n; break; } }
        if (best === null) best = Math.floor(h2jd(hyy, jd2h(t0 + 0.5).m, d));
        rows.push({ k: 'white' + d, t: 'الأيام البيض — ' + ad(d), n: 'صيام الأيام البيض.', m: jd2h(best + 0.5).m, d: d, at: best });
      });
      rows.sort(function (a, b) { return a.at - b.at; });
      v.appendChild(mk('<div class="fthint">المواعيد محسوبة بالحساب الهجري، وبداية الشهر بتتأكد بالرؤية، فممكن تفرق يوم. دوس على أي مناسبة تشغّل تنبيه.</div>'));
      rows.forEach(function (r) {
        var left = r.at - t0;
        var g = jd2g(r.at + 0.5);
        var on = !!cfg[r.k];
        var row = mk('<div role="button" tabindex="0" class="ftrow"><div>' + esc(r.t) + '<div style="font-size:12px;opacity:.7;margin-top:4px">' + gText(g) + ' — ' + (left === 0 ? 'النهاردة' : 'باقي ' + ad(left) + ' يوم') + '</div></div><div class="c">' + (on ? 'منبّه ✔' : 'دوس') + '</div></div>');
        row.onclick = function () {
          cfg[r.k] = !cfg[r.k];
          store('seasonal', cfg);
          if (cfg[r.k]) {
            try {
              if (W.Noor && W.Noor.schedule) {
                var when = new Date(g.y, g.m - 1, g.d, 9, 0, 0);
                W.Noor.schedule('occ.' + r.k, String(when.getTime()), r.t + ' — ' + r.n);
              }
            } catch (e) {}
          }
          draw();
        };
        row.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } };
        v.appendChild(row);
      });
      v.appendChild(mk('<div class="fthint">المنبه بيفضل على جهازك. لو التطبيق مقفول، التنبيه بيظهر لما تفتحه في نفس اليوم.</div>'));
      }
      draw();
    });
  }

  /* ================= ٦) مواقيت الهيئة المصرية ================= */
  function nextPrayer(t, nowH) {
    var order = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'], best = null;
    for (var i = 0; i < order.length; i++) {
      var x = t[order[i]];
      if (x > nowH) { best = [order[i], x]; break; }
    }
    if (!best) best = ['fajr', t.fajr];
    return best;
  }
  function timesScreen() {
    screen('مواقيت الهيئة المصرية', function (v) {
      var cityName = store('prayer.city2') || 'إدكو';
      var sel = mk('<select id="pc" style="width:100%;padding:10px;border-radius:12px;border:0;margin:6px 0;font-size:15px"></select>');
      CITIES.forEach(function (c) {
        var o = document.createElement('option');
        o.value = c[0]; o.textContent = c[0];
        if (c[0] === cityName) o.selected = true;
        sel.appendChild(o);
      });
      v.appendChild(mk('<div class="fthint">المدينة:</div>'));
      v.appendChild(sel);
      var out = mk('<div></div>');
      v.appendChild(out);
      function draw() {
        var name = sel.value;
        store('prayer.city2', name);
        var c = cityOf(name);
        var now = new Date();
        var n = gN(now.getFullYear(), now.getMonth() + 1, now.getDate());
        var tz = tzOfDate(now);
        var t = prayerTimes(c[1], c[2], tz, n);
        var off = offsets();
        var t2 = {};
        for (var k in t) if (t.hasOwnProperty(k)) t2[k] = (t[k] + num(off[k]) / 60) % 24;
        out.innerHTML = '';
        var h = jd2h(n + 0.5);
        out.appendChild(mk('<div class="ftcard"><div class="ftq">' + hText(h) + '</div><div class="ftsec">' + gText(jd2g(n + 0.5)) + ' — ' + esc(name) + '</div></div>'));
        PNAMES.forEach(function (p) {
          out.appendChild(mk('<div class="ftrow"><span class="r">' + p[1] + '</span><span class="c">' + hm(t2[p[0]]) + (num(off[p[0]]) ? ' (' + (off[p[0]] > 0 ? '+' : '') + ad(off[p[0]]) + ')' : '') + '</span></div>'));
        });
        var nowH = now.getHours() + now.getMinutes() / 60;
        var nx = nextPrayer(t2, nowH);
        var nm = { fajr: 'الفجر', dhuhr: 'الظهر', asr: 'العصر', maghrib: 'المغرب', isha: 'العشاء' };
        var diff = nx[1] - nowH; if (diff < 0) diff += 24;
        var mm = Math.round(diff * 60);
        out.appendChild(mk('<div class="ftcard"><div class="ftq">الصلاة الجاية: ' + nm[nx[0]] + ' ' + hm(nx[1]) + '</div><div class="fta">باقي ' + ad(Math.floor(mm / 60)) + ' ساعة و' + ad(mm % 60) + ' دقيقة</div></div>'));
        out.appendChild(mk('<div class="fthint">طريقة الهيئة المصرية العامة للمساحة: الفجر ١٩٫٥° والعشاء ١٧٫٥° تحت الأفق، والمغرب مع الغروب، والعصر على ظل مثله. التوقيت من موبايلك (صيفي/شتوي) بيتظبط لوحده.</div>'));
      }
      sel.onchange = draw;
      draw();
    });
  }

  /* ================= ٧) إزاحة المواقيت اليدوية ================= */
  function offsetScreen() {
    screen('إزاحة المواقيت', function (v) {
      var off = offsets();
      function draw() {
      v.innerHTML = '';
      v.appendChild(mk('<div class="fthint">لو ماقيت مسجدك بتفرق دقايق عن الحساب، ظبطها من هنا بالسالب أو بالموجب، وبتتطبق على شاشة المواقيت.</div>'));
      var preview = mk('<div></div>');
      function previewDraw() {
        var name = store('prayer.city2') || 'إدكو';
        var c = cityOf(name);
        var now = new Date();
        var n = gN(now.getFullYear(), now.getMonth() + 1, now.getDate());
        var t = prayerTimes(c[1], c[2], tzOfDate(now), n);
        preview.innerHTML = '';
        var card = mk('<div class="ftcard"><div class="ftq">مواقيت النهاردة بعد الإزاحة — ' + esc(name) + '</div></div>');
        PNAMES.forEach(function (p) {
          var x = (t[p[0]] + num(off[p[0]]) / 60) % 24;
          card.appendChild(mk('<div class="ftsec" style="font-size:15px;opacity:.95">' + p[1] + ': ' + hm(x) + '</div>'));
        });
        preview.appendChild(card);
      }
      PNAMES.forEach(function (p) {
        var row = mk('<div class="ftrow"><div>' + p[1] + '</div><div class="c" style="display:flex;gap:8px;align-items:center"></div></div>');
        var holder = row.querySelector('.c');
        var mi = mk('<button class="ftbtn ghost" style="padding:6px 12px;margin:0">−</button>');
        var tx = mk('<span style="min-width:52px;text-align:center">' + (off[p[0]] > 0 ? '+' : '') + ad(off[p[0]]) + ' د</span>');
        var pl = mk('<button class="ftbtn ghost" style="padding:6px 12px;margin:0">+</button>');
        mi.onclick = function (e) { if (e && e.stopPropagation) e.stopPropagation(); off[p[0]] = Math.max(-20, off[p[0]] - 1); store('prayer.offset', off); draw(); };
        pl.onclick = function (e) { if (e && e.stopPropagation) e.stopPropagation(); off[p[0]] = Math.min(20, off[p[0]] + 1); store('prayer.offset', off); draw(); };
        holder.appendChild(mi); holder.appendChild(tx); holder.appendChild(pl);
        v.appendChild(row);
      });
      var rs = mk('<button class="ftbtn ghost" style="width:100%">رجّع كل حاجة صفر</button>');
      rs.onclick = function () { off = offsets(); store('prayer.offset', {}); off = offsets(); draw(); };
      v.appendChild(rs);
      v.appendChild(preview);
      previewDraw();
      }
      draw();
    });
  }

  /* ================= التسجيل ================= */
  var LIST = [
    { key: 'zakatfull', title: 'حاسبة الزكاة الكاملة', sub: 'نصاب الذهب والفضة والحول وزكاة الفطر', run: zakatScreen },
    { key: 'hijriage', title: 'حاسبة العمر الهجري', sub: 'عمرك بالهجري وبالميلادي', run: ageScreen },
    { key: 'hijriconv', title: 'تحويل التاريخ', sub: 'ميلادي ← هجري وبالعكس', run: convScreen },
    { key: 'tasbihgoal', title: 'سبحة الأهداف', sub: 'عدّاد بأهداف وأذكار وتراكم', run: tasbihScreen },
    { key: 'seasonalarms', title: 'منبهات العبادات', sub: 'رمضان وعرفة وعاشوراء والأيام البيض', run: seasonalScreen },
    { key: 'egypttimes', title: 'مواقيت الهيئة المصرية', sub: 'الفجر ١٩٫٥ والعشاء ١٧٫٥ بدون نت', run: timesScreen },
    { key: 'timeoffset', title: 'إزاحة المواقيت', sub: 'ظبط كل صلاة بالدقيقة', run: offsetScreen }
  ];
  function addTiles() {
    try {
      var g = document.getElementById('ftgrid');
      if (!g) return;
      for (var i = 0; i < LIST.length; i++) {
        var f = LIST[i];
        if (g.querySelector('[data-ft="' + f.key + '"]')) continue;
        var t = mk('<div role="button" tabindex="0" class="tile" data-ft="' + f.key + '">' + esc(f.title) + '<small>' + esc(f.sub || '') + '</small></div>');
        (function (k) { t.onclick = function () { try { W.__FT_OPEN(k); } catch (e) {} }; t.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } }; })(f.key);
        g.appendChild(t);
      }
    } catch (e) {}
  }
  function reg() {
    var F = W.__FT_FEATURES;
    if (!F || !F.push || W.__FT_TOOLS_REG) return;
    W.__FT_TOOLS_REG = 1;
    for (var i = 0; i < LIST.length; i++) F.push(LIST[i]);
    try { if (W.__FT_ALL) W.__FT_ALL = F.slice(); } catch (e) {}
    addTiles();
  }
  if (W.__FT_FEATURES) { reg(); }
  else {
    document.addEventListener('DOMContentLoaded', reg);
    W.addEventListener('load', reg);
  }
})();
