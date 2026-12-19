/* واجهة الأذان: أذان في وقته + مؤذن/نغمة لكل صلاة + أذكار بعد الأذان — أوفلاين بالكامل.
   ملف مستقل: بيسجّل مميزاته في __FT_FEATURES بعد ما feat.js يجهز، وما بيعدّلش feat.js ولا app.js ولا أي ملف موجود.
   التخزين: feat.adhanui
   ملاحظة محتوى: التسجيل الوحيد الموجود في التطبيق هو assets/adhan.mp3، فاختيار "المؤذن" هنا على التسجيلات الموجودة فعلاً. */
(function () {
  'use strict';
  var W = window;
  if (W.__NOOR_ADHANUI__) return;
  W.__NOOR_ADHANUI__ = 1;

  /* ---------- أدوات ---------- */
  function el(h) { var d = document.createElement('div'); d.innerHTML = String(h).trim(); return d.firstChild; }
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ar(n) { try { return Number(n).toLocaleString('ar-EG'); } catch (e) { return String(n); } }
  function jget(k, d) { try { var v = W.localStorage.getItem(k); return (v === null || v === undefined) ? d : JSON.parse(v); } catch (e) { return d; } }
  function jset(k, v) { try { W.localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function p2(n) { n = Math.floor(n); return (n < 10 ? '0' : '') + n; }

  var CITIES = {
    'إدكو': [31.3078, 30.2981, 2], 'القاهرة': [30.0444, 31.2357, 2], 'الإسكندرية': [31.2001, 29.9187, 2],
    'المنصورة': [31.0409, 31.3785, 2], 'أسيوط': [27.1809, 31.1837, 2], 'أسوان': [24.0889, 32.8998, 2],
    'مكة': [21.4225, 39.8262, 3], 'المدينة': [24.4672, 39.6111, 3], 'الرياض': [24.7136, 46.6753, 3]
  };
  function cityName() {
    var c = 'إدكو';
    try { c = W.localStorage.getItem('feat.prayerCity') || 'إدكو'; } catch (e) {}
    return CITIES[c] ? c : 'إدكو';
  }
  function times(date) {
    if (typeof W.NOOR_TIMES === 'function') return W.NOOR_TIMES(date);
    var co = CITIES[cityName()] || CITIES['إدكو'];
    var lat = co[0], lng = co[1], tz = co[2];
    var D = Math.floor((Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) - Date.UTC(date.getFullYear(), 0, 1)) / 86400000) + 1;
    var g = 2 * Math.PI / 365 * (D - 1 + 0.5);
    var eq = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
    var decl = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
    var la = lat * Math.PI / 180;
    function ha(alt) {
      var a = alt * Math.PI / 180;
      var c = (Math.sin(a) - Math.sin(la) * Math.sin(decl)) / (Math.cos(la) * Math.cos(decl));
      if (c > 1 || c < -1) return null;
      return Math.acos(c) * 180 / Math.PI;
    }
    function tm(h, dir) { return h === null ? null : (12 + tz - lng / 15 - eq / 60) + dir * h / 15; }
    var asrAlt = Math.atan(1 / (1 + Math.tan(Math.abs(la - decl)))) * 180 / Math.PI;
    var raw = [['الفجر', tm(ha(-19.5), -1)], ['الشروق', tm(ha(-0.833), -1)], ['الظهر', 12 + tz - lng / 15 - eq / 60],
      ['العصر', tm(ha(asrAlt), 1)], ['المغرب', tm(ha(-0.833), 1)], ['العشاء', tm(ha(-17.5), 1)]];
    var out = [];
    for (var i = 0; i < raw.length; i++) {
      var h = raw[i][1];
      if (h === null || isNaN(h)) { out.push({ n: raw[i][0], m: null, t: '—' }); continue; }
      var m = Math.round(h * 60);
      if (m < 0) m += 1440;
      if (m >= 1440) m -= 1440;
      out.push({ n: raw[i][0], m: m, t: p2(m / 60) + ':' + p2(m % 60) });
    }
    return out;
  }
  if (!W.NOOR_TIMES) W.NOOR_TIMES = times;
  var PRAYERS = ['الفجر', 'الظهر', 'العصر', 'المغرب', 'العشاء'];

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
    try { if (W.HX2) W.HX2(ov); } catch (e) {}
    return ov;
  }
  function closeTop() { var ov = stack.pop(); if (ov && ov.parentNode) ov.parentNode.removeChild(ov); }
  function closeAll() { while (stack.length) closeTop(); }
  function rerun(fn) { closeAll(); fn(); }

  /* ---------- المؤذنين/النغمات المتاحة في التطبيق ---------- */
  var MUEZ = [
    { id: 'adhan', name: 'الأذان الكامل', src: 'assets/adhan.mp3' },
    { id: 'takbir', name: 'تكبير قصير', src: 'assets/audio/09-takbir.mp3' },
    { id: 'silent', name: 'صامت', src: '' }
  ];
  function muezName(id) { for (var i = 0; i < MUEZ.length; i++) if (MUEZ[i].id === id) return MUEZ[i].name; return MUEZ[0].name; }
  function muezSrc(id) { for (var i = 0; i < MUEZ.length; i++) if (MUEZ[i].id === id) return MUEZ[i].src; return MUEZ[0].src; }

  /* ---------- الحالة ---------- */
  var KEY = 'feat.adhanui';
  function state() {
    var s = jget(KEY, null);
    if (!s || typeof s !== 'object') s = {};
    s.on = s.on || {};
    s.sound = s.sound || {};
    for (var i = 0; i < PRAYERS.length; i++) {
      if (s.on[PRAYERS[i]] === undefined) s.on[PRAYERS[i]] = 1;
      if (!s.sound[PRAYERS[i]]) s.sound[PRAYERS[i]] = 'adhan';
    }
    if (typeof s.global !== 'number') s.global = 1;
    if (typeof s.vib !== 'number') s.vib = 1;
    if (typeof s.before !== 'number') s.before = 0;
    if (typeof s.schedDay !== 'string') s.schedDay = '';
    return s;
  }
  function save(s) { jset(KEY, s); }
  function nowMin() { var d = new Date(); return d.getHours() * 60 + d.getMinutes(); }
  function nextPrayer() {
    var t = times(new Date()), n = nowMin();
    for (var i = 0; i < t.length; i++) {
      if (PRAYERS.indexOf(t[i].n) < 0 || t[i].m === null) continue;
      if (t[i].m > n) return t[i];
    }
    return null;
  }
  function leftText(m) {
    var d = m - nowMin();
    if (d <= 0) return 'دلوقتي';
    var h = Math.floor(d / 60), mi = d % 60;
    if (h <= 0) return 'باقي ' + ar(mi) + ' دقيقة';
    return 'باقي ' + ar(h) + ' ساعة و' + ar(mi) + ' دقيقة';
  }
  function play(src, v) {
    if (!src) { v.appendChild(el('<div class="fthint">ده اختيار صامت، مفيش صوت.</div>')); return; }
    try {
      var a = new Audio(src);
      var pr = a.play();
      if (pr && pr.catch) pr.catch(function () {});
      v.appendChild(el('<div class="fthint">بيشتغل ✔</div>'));
    } catch (e) { v.appendChild(el('<div class="fthint">الصوت مش متاح دلوقتي.</div>')); }
  }

  /* ---------- الشاشة الرئيسية ---------- */
  function main() {
    screen('الأذان', function (v, ov) {
      v.innerHTML = '';
      var s = state();
      var nxt = nextPrayer();

      v.appendChild(el('<div class="ftpill">' + esc(cityName()) + ' · الأذان ' + (s.global ? 'مفعّل' : 'مقفول') + '</div>'));
      v.appendChild(el('<div class="fthint">المواقيت والعدّاد في كارت الرئيسية. من هنا تختار صوت كل صلاة وتفتحها أو تقفلها.</div>'));

      var bFull = el('<button class="ftbtn">واجهة الأذان الكاملة</button>');
      bFull.onclick = function () { fullScreen(nxt ? nxt.n : 'الفجر', nxt ? nxt.t : '—'); };
      v.appendChild(bFull);

      PRAYERS.forEach(function (p) {
        var row = el('<div role="button" tabindex="0" class="ftrow"><span class="t">' + esc(p) + '</span><span class="c">' + esc(muezName(s.sound[p])) + (s.on[p] ? '' : ' · مقفول') + '</span></div>');
        row.onclick = function () { prayerScreen(p); };
        row.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } };
        v.appendChild(row);
      });
      v.appendChild(el('<div class="fthint">دوس على أي صلاة تختار صوتها وتفتح/تقفل أذانها.</div>'));

      var g = el('<div role="button" tabindex="0" class="ftrow"><span class="t">الأذان شغّال</span><span class="c">' + (s.global ? 'أيوه ✔' : 'لأ') + '</span></div>');
      g.onclick = function () { var s2 = state(); s2.global = s2.global ? 0 : 1; save(s2); rerun(main); };
      g.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } };
      v.appendChild(g);

      var vb = el('<div role="button" tabindex="0" class="ftrow"><span class="t">اهتزاز مع الأذان</span><span class="c">' + (s.vib ? 'أيوه' : 'لأ') + '</span></div>');
      vb.onclick = function () { var s2 = state(); s2.vib = s2.vib ? 0 : 1; save(s2); rerun(main); };
      vb.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } };
      v.appendChild(vb);

      var bf = el('<div role="button" tabindex="0" class="ftrow"><span class="t">تنبيه قبل الأذان</span><span class="c">' + (s.before ? ar(s.before) + ' دقيقة' : 'بالظبط') + '</span></div>');
      bf.onclick = function () { var s2 = state(); var o = [0, 5, 10, 15]; s2.before = o[(o.indexOf(s2.before) + 1) % o.length]; save(s2); rerun(main); };
      bf.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } };
      v.appendChild(bf);

      var bSched = el('<button class="ftbtn">جهّز أذان النهاردة</button>');
      bSched.onclick = function () {
        var s2 = state(), n = 0, miss = 0, now = Date.now(), t = times(new Date());
        if (!s2.global) { v.appendChild(el('<div class="fthint">الأذان مقفول. افتحه الأول.</div>')); return; }
        for (var i = 0; i < t.length; i++) {
          if (PRAYERS.indexOf(t[i].n) < 0 || t[i].m === null || !s2.on[t[i].n]) continue;
          var src = muezSrc(s2.sound[t[i].n]);
          if (!src) continue;
          var d = new Date();
          d.setHours(Math.floor(t[i].m / 60), t[i].m % 60, 0, 0);
          var ms = d.getTime() - s2.before * 60000;
          if (ms <= now) continue;
          try {
            if (W.Noor && typeof W.Noor.schedule === 'function') { W.Noor.schedule(ms, src.replace('assets/', ''), 'أذان ' + t[i].n); n++; }
            else miss++;
          } catch (e) { miss++; }
        }
        s2.schedDay = new Date().toDateString();
        save(s2);
        v.appendChild(el('<div class="fthint">' + (n ? 'اتظبط ' + ar(n) + ' أذان للنهاردة.' : (miss ? 'التنبيهات بتتظبط من صلاحية الإشعارات في الموبايل. الأوقات محسوبة وجاهزة.' : 'مفيش أذان جاي النهاردة.')) + '</div>'));
      };
      v.appendChild(bSched);

      var bAzkar = el('<button class="ftbtn ghost">أذكار بعد الأذان</button>');
      bAzkar.onclick = function () { afterAdhan(); };
      v.appendChild(bAzkar);

      v.appendChild(el('<div class="fthint">التطبيق فيه تسجيل أذان واحد (الأذان الكامل) وتكبير قصير. اختيار الصوت لكل صلاة بيتحفظ، وكل حاجة أوفلاين.</div>'));
    });
  }

  /* ---------- شاشة الصلاة ---------- */
  function prayerScreen(p) {
    screen('أذان ' + p, function (v) {
      v.innerHTML = '';
      var s = state();
      v.appendChild(el('<div class="fthint">صوت أذان ' + esc(p) + ':</div>'));
      MUEZ.forEach(function (m) {
        var on = s.sound[p] === m.id;
        var row = el('<div role="button" tabindex="0" class="ftrow"><span class="t">' + esc(m.name) + '</span><span class="c">' + (on ? 'مختار ✔' : '') + '</span></div>');
        row.onclick = function () { var s2 = state(); s2.sound[p] = m.id; save(s2); rerun(main); };
        row.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } };
        v.appendChild(row);
      });

      var t = el('<div role="button" tabindex="0" class="ftrow"><span class="t">أذان ' + esc(p) + '</span><span class="c">' + (s.on[p] ? 'شغّال' : 'مقفول') + '</span></div>');
      t.onclick = function () { var s2 = state(); s2.on[p] = s2.on[p] ? 0 : 1; save(s2); rerun(main); };
      t.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } };
      v.appendChild(t);

      var test = el('<button class="ftbtn ghost">اسمع الصوت المختار</button>');
      test.onclick = function () { play(muezSrc(s.sound[p]), v); };
      v.appendChild(test);

      var back = el('<button class="ftbtn">رجوع للأذان</button>');
      back.onclick = function () { rerun(main); };
      v.appendChild(back);
    });
  }

  /* ---------- واجهة الأذان الكاملة ---------- */
  function fullScreen(name, time) {
    screen('الأذان — ' + name, function (v) {
      v.innerHTML = '';
      var s = state();
      v.appendChild(el('<div class="ftcard" style="text-align:center"><div class="ftpill">حي على الصلاة</div><div class="ftq" style="font-size:30px">' + esc(name) + '</div><div class="fta" style="font-size:26px">' + esc(time) + '</div></div>'));
      var b = el('<button class="ftbtn" style="width:100%;padding:26px;font-size:22px">اسمع الأذان</button>');
      b.onclick = function () { play(muezSrc(s.sound[name]), v); };
      v.appendChild(b);
      var b2 = el('<button class="ftbtn ghost">أذكار بعد الأذان</button>');
      b2.onclick = function () { afterAdhan(); };
      v.appendChild(b2);
      var b3 = el('<button class="ftbtn ghost">قفل واجهة الأذان</button>');
      b3.onclick = function () { rerun(main); };
      v.appendChild(b3);
      v.appendChild(el('<div class="fthint">الشاشة دي بتفضل مفتوحة وقت الأذان، وبعدها تقرا أذكار الآذان وتصلي.</div>'));
    });
  }

  /* ---------- أذكار بعد الأذان (من محتوى التطبيق) ---------- */
  function afterAdhan() {
    screen('أذكار بعد الأذان', function (v) {
      v.innerHTML = '';
      var A = W.ADHKAR || [], list = [];
      for (var i = 0; i < A.length; i++) if (String(A[i].g || '').indexOf('ذان') >= 0) list.push(A[i]);
      if (!list.length) { v.appendChild(el('<div class="fthint">أذكار الآذان مش موجودة في محتوى التطبيق.</div>')); return; }
      v.appendChild(el('<div class="fthint">' + ar(list.length) + ' ذكر. دوس على الذكر عشان تعدّه.</div>'));
      list.forEach(function (x) {
        var n = 0, need = x.c || 1;
        var c = el('<div role="button" tabindex="0" class="ftcard"><div class="ftq">' + esc(x.t) + '</div><div class="fta">٠ / ' + ar(need) + '</div></div>');
        c.onclick = function () {
          if (n < need) n++;
          c.querySelector('.fta').textContent = ar(n) + ' / ' + ar(need) + (n >= need ? ' ✔' : '');
        };
        c.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } };
        v.appendChild(c);
      });
    });
  }

  /* ---------- التسجيل ---------- */
  var registered = 0;
  function reg() {
    if (registered) return true;
    var arr = W.__FT_FEATURES;
    if (!arr) return false;
    /* نفس المفتاح موجود في feat.js بشكل أبسط — بنشيل القديم عشان مايبقاش فيه مربعين لنفس الحاجة.
       الشاشة القديمة لسه موجودة في feat.js، ولو اتحب ترجع بيتشال السطرين دول. */
    for (var i = arr.length - 1; i >= 0; i--) if (arr[i] && arr[i].key === 'adhanui') arr.splice(i, 1);
    arr.push({ key: 'adhanui', title: 'واجهة الأذان', sub: 'أذان كامل وصوت لكل صلاة', run: main });
    registered = 1;
    return true;
  }
  if (!reg()) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', reg);
    var tries = 0, t = setInterval(function () { if (reg() || ++tries > 200) clearInterval(t); }, 50);
  }
})();
