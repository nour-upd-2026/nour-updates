/* الإقامة: تنبيه الإقامة بعد الأذان لكل صلاة — أوفلاين بالكامل، بدون أي مورد من النت.
   ملف مستقل: بيسجّل مميزاته في __FT_FEATURES بعد ما feat.js يجهز، وما بيعدّلش feat.js ولا app.js ولا أي ملف موجود.
   التخزين: feat.iqamah */
(function () {
  'use strict';
  var W = window;
  if (W.__NOOR_IQAMAH__) return;
  W.__NOOR_IQAMAH__ = 1;

  /* ---------- أدوات ---------- */
  function el(h) { var d = document.createElement('div'); d.innerHTML = String(h).trim(); return d.firstChild; }
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ar(n) { try { return Number(n).toLocaleString('ar-EG'); } catch (e) { return String(n); } }
  function jget(k, d) { try { var v = W.localStorage.getItem(k); return (v === null || v === undefined) ? d : JSON.parse(v); } catch (e) { return d; } }
  function jset(k, v) { try { W.localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function p2(n) { n = Math.floor(n); return (n < 10 ? '0' : '') + n; }
  function todayKey() { var d = new Date(); return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); }

  /* ---------- المواقيت: حساب فلكي على إحداثيات المدينة، بدون نت ---------- */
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
    var raw = [
      ['الفجر', tm(ha(-19.5), -1)],
      ['الشروق', tm(ha(-0.833), -1)],
      ['الظهر', 12 + tz - lng / 15 - eq / 60],
      ['العصر', tm(ha(asrAlt), 1)],
      ['المغرب', tm(ha(-0.833), 1)],
      ['العشاء', tm(ha(-17.5), 1)]
    ];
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
    return ov;
  }
  function closeTop() { var ov = stack.pop(); if (ov && ov.parentNode) ov.parentNode.removeChild(ov); }
  function closeAll() { while (stack.length) closeTop(); }
  function rerun(fn) { closeAll(); fn(); }

  /* ---------- الحالة ---------- */
  var KEY = 'feat.iqamah';
  var DEF_DELAY = { 'الفجر': 20, 'الظهر': 12, 'العصر': 12, 'المغرب': 8, 'العشاء': 12 };
  function state() {
    var s = jget(KEY, null);
    if (!s || typeof s !== 'object') s = {};
    s.on = s.on || {};
    s.delay = s.delay || {};
    for (var i = 0; i < PRAYERS.length; i++) {
      var p = PRAYERS[i];
      if (s.on[p] === undefined) s.on[p] = 1;
      if (typeof s.delay[p] !== 'number' || s.delay[p] < 0) s.delay[p] = DEF_DELAY[p];
    }
    if (typeof s.before !== 'number') s.before = 0;
    if (typeof s.vib !== 'number') s.vib = 1;
    if (typeof s.schedDay !== 'string') s.schedDay = '';
    return s;
  }
  function save(s) { jset(KEY, s); }

  /* ---------- مواقيت الإقامة النهاردة ---------- */
  function plan() {
    var s = state(), t = times(new Date()), out = [];
    for (var i = 0; i < t.length; i++) {
      if (PRAYERS.indexOf(t[i].n) < 0 || t[i].m === null) continue;
      var m = t[i].m + s.delay[t[i].n];
      out.push({ n: t[i].n, adhan: t[i].t, adhanM: t[i].m, iqM: m, iq: p2(m / 60) + ':' + p2(m % 60), on: s.on[t[i].n] });
    }
    return out;
  }
  function nowMin() { var d = new Date(); return d.getHours() * 60 + d.getMinutes(); }
  function nextIq(rows) {
    var n = nowMin();
    for (var i = 0; i < rows.length; i++) if (rows[i].iqM > n) return rows[i];
    return null;
  }
  function leftText(m) {
    var n = nowMin(), d = m - n;
    if (d <= 0) return 'دلوقتي';
    var h = Math.floor(d / 60), mi = d % 60;
    if (h <= 0) return 'بعد ' + ar(mi) + ' دقيقة';
    return 'بعد ' + ar(h) + ' ساعة و' + ar(mi) + ' دقيقة';
  }

  /* ---------- كارت من محتوى التطبيق (سؤال وجواب بمصدره) ---------- */
  var CC = null;
  function cards() {
    if (CC) return CC;
    var b = W.__FTBANK;
    if (b && b.length) { CC = b; return CC; }
    var K = W.MCQ_K || {}, out = [];
    for (var k in K) {
      if (!Object.prototype.hasOwnProperty.call(K, k)) continue;
      var o = K[k], S = o.s || [], R = o.r || [];
      for (var i = 0; i < R.length; i++) {
        var r = R[i];
        if (!r || r.length < 3) continue;
        var q = S[r[1]] || '', a = S[r[2]] || '';
        if (!q || !a || String(a).charAt(0) === '@') continue;
        out.push({ q: q, a: a, src: (r.length > 6 && r[6] >= 0) ? (S[r[6]] || '') : '', details: (r.length > 7 && r[7] >= 0) ? (S[r[7]] || '') : '' });
      }
    }
    CC = out;
    return CC;
  }
  function contentCard(groups) {
    var all = cards();
    for (var g = 0; g < groups.length; g++) {
      var ws = groups[g];
      for (var i = 0; i < all.length; i++) {
        var c = all[i], t = String(c.q) + ' ' + String(c.a), ok = true;
        for (var j = 0; j < ws.length; j++) if (t.indexOf(ws[j]) < 0) { ok = false; break; }
        if (ok) return c;
      }
    }
    return null;
  }
  function cardBox(c) {
    var h = '<div class="ftcard"><div class="ftpill">من محتوى التطبيق</div><div class="ftq">' + esc(c.q) + '</div><div class="fta">' + esc(c.a) + '</div>';
    if (c.src) h += '<div class="ftsec">' + esc(c.src) + '</div>';
    h += '</div>';
    return el(h);
  }

  /* ---------- الشاشة الرئيسية ---------- */
  function main() {
    screen('الإقامة', function (v, ov) {
      v.innerHTML = '';
      var s = state();
      var rows = plan();
      var nxt = nextIq(rows);

      v.appendChild(el('<div class="ftpill">' + esc(cityName()) + ' · ' + ar(new Date().getDate()) + '/' + ar(new Date().getMonth() + 1) + '/' + ar(new Date().getFullYear()) + '</div>'));
      var card = el('<div class="ftcard"><div class="ftq">' + (nxt ? 'إقامة ' + esc(nxt.n) : 'خلصت إقامة النهاردة') + '</div><div class="fta">' + (nxt ? esc(nxt.iq) + ' — ' + esc(leftText(nxt.iqM)) : 'الفجر بكرة') + '</div></div>');
      v.appendChild(card);

      var timer = setInterval(function () {
        if (!ov.parentNode) { clearInterval(timer); return; }
        var nn = nextIq(plan());
        if (nn) { card.querySelector('.ftq').textContent = 'إقامة ' + nn.n; card.querySelector('.fta').textContent = nn.iq + ' — ' + leftText(nn.iqM); }
      }, 30000);

      rows.forEach(function (r) {
        var row = el('<div role="button" tabindex="0" class="ftrow"><span class="t">' + esc(r.n) + '</span><span class="c">أذان ' + esc(r.adhan) + ' · إقامة ' + esc(r.iq) + (r.on ? '' : ' · مقفول') + '</span></div>');
        row.onclick = function () { edit(r.n); };
        row.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } };
        v.appendChild(row);
      });

      v.appendChild(el('<div class="fthint">دوس على أي صلاة تحدد مدة الإقامة بعد الأذان، وتفتح تنبيهها.</div>'));

      var bSched = el('<button class="ftbtn">جهّز تنبيهات النهاردة</button>');
      bSched.onclick = function () {
        var s2 = state(), n = 0, miss = 0, now = Date.now();
        var rr = plan();
        for (var i = 0; i < rr.length; i++) {
          if (!rr[i].on) continue;
          var d = new Date();
          d.setHours(Math.floor(rr[i].iqM / 60), rr[i].iqM % 60, 0, 0);
          var ms = d.getTime() - s2.before * 60000;
          if (ms <= now) continue;
          try {
            if (W.Noor && typeof W.Noor.schedule === 'function') { W.Noor.schedule(ms, '09-takbir.mp3', 'إقامة ' + rr[i].n); n++; }
            else miss++;
          } catch (e) { miss++; }
        }
        s2.schedDay = todayKey();
        save(s2);
        if (n > 0) v.appendChild(el('<div class="fthint">اتظبط ' + ar(n) + ' تنبيه إقامة للنهاردة' + (s2.before ? ' قبل الإقامة بـ' + ar(s2.before) + ' دقيقة' : '') + '.</div>'));
        else v.appendChild(el('<div class="fthint">' + (miss ? 'التنبيهات بتتظبط من صلاحية الإشعارات في الموبايل. الأوقات محسوبة وجاهزة.' : 'مفيش إقامة جاية النهاردة.') + '</div>'));
      };
      v.appendChild(bSched);

      var bBef = el('<div role="button" tabindex="0" class="ftrow"><span class="t">التنبيه قبل الإقامة</span><span class="c">' + (s.before ? ar(s.before) + ' دقيقة' : 'بالظبط') + '</span></div>');
      bBef.onclick = function () {
        var s3 = state();
        var opts = [0, 5, 10, 15];
        s3.before = opts[(opts.indexOf(s3.before) + 1) % opts.length];
        save(s3); rerun(main);
      };
      bBef.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } };
      v.appendChild(bBef);

      var bVib = el('<div role="button" tabindex="0" class="ftrow"><span class="t">اهتزاز مع التنبيه</span><span class="c">' + (s.vib ? 'أيوه' : 'لأ') + '</span></div>');
      bVib.onclick = function () { var s4 = state(); s4.vib = s4.vib ? 0 : 1; save(s4); rerun(main); };
      bVib.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } };
      v.appendChild(bVib);

      var bCity = el('<button class="ftbtn ghost">غيّر المدينة</button>');
      bCity.onclick = function () { cities(); };
      v.appendChild(bCity);

      var c = contentCard([['بين الأذان والإقامة'], ['الإقامة', 'الأذان'], ['الأذان', 'الدعاء']]);
      if (c) v.appendChild(cardBox(c));
      v.appendChild(el('<div class="fthint">الإقامة = وقت الأذان + المدة اللي تحددها. كل الأوقات محسوبة فلكيًا جوه التطبيق، من غير نت.</div>'));
    });
  }

  /* ---------- شاشة الصلاة الواحدة ---------- */
  function edit(name) {
    screen('إقامة ' + name, function (v) {
      v.innerHTML = '';
      var s = state();
      var opts = [5, 8, 10, 12, 15, 20, 25, 30];
      v.appendChild(el('<div class="fthint">بعد الأذان بكام دقيقة تقوم الصلاة؟</div>'));
      var wrap = el('<div style="display:flex;flex-wrap:wrap;gap:8px;margin:6px 0 10px"></div>');
      opts.forEach(function (m) {
        var on = s.delay[name] === m;
        var b = el('<button class="ftpill"' + (on ? ' style="background:#25d08c;color:#04140c"' : '') + '>' + ar(m) + ' دقيقة</button>');
        b.onclick = function () { var s2 = state(); s2.delay[name] = m; save(s2); rerun(main); };
        wrap.appendChild(b);
      });
      v.appendChild(wrap);

      var t = el('<div role="button" tabindex="0" class="ftrow"><span class="t">تنبيه الإقامة</span><span class="c">' + (s.on[name] ? 'شغّال' : 'مقفول') + '</span></div>');
      t.onclick = function () { var s2 = state(); s2.on[name] = s2.on[name] ? 0 : 1; save(s2); rerun(main); };
      t.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } };
      v.appendChild(t);

      var test = el('<button class="ftbtn ghost">جرّب صوت التنبيه</button>');
      test.onclick = function () {
        try { var a = new Audio('assets/audio/09-takbir.mp3'); a.play(); v.appendChild(el('<div class="fthint">بيشتغل ✔</div>')); }
        catch (e) { v.appendChild(el('<div class="fthint">الصوت مش متاح دلوقتي.</div>')); }
      };
      v.appendChild(test);

      var back = el('<button class="ftbtn">رجوع للإقامة</button>');
      back.onclick = function () { rerun(main); };
      v.appendChild(back);
    });
  }

  /* ---------- اختيار المدينة ---------- */
  function cities() {
    screen('المدينة', function (v) {
      v.innerHTML = '';
      var cur = cityName();
      Object.keys(CITIES).forEach(function (c) {
        var row = el('<div role="button" tabindex="0" class="ftrow"><span class="t">' + esc(c) + '</span><span class="c">' + (c === cur ? 'مختارة ✔' : '') + '</span></div>');
        row.onclick = function () {
          try { W.localStorage.setItem('feat.prayerCity', c); } catch (e) {}
          rerun(main);
        };
        row.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } };
        v.appendChild(row);
      });
      v.appendChild(el('<div class="fthint">نفس المدينة اللي في شاشة مواقيت الصلاة، عشان الأوقات تفضل متطابقة.</div>'));
    });
  }

  /* ---------- التسجيل ---------- */
  var registered = 0;
  function reg() {
    if (registered) return true;
    var arr = W.__FT_FEATURES;
    if (!arr) return false;
    arr.push({ key: 'iqamah', title: 'الإقامة', sub: 'تنبيه بعد الأذان لكل صلاة', run: main });
    registered = 1;
    return true;
  }
  if (!reg()) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', reg);
    var tries = 0, t = setInterval(function () { if (reg() || ++tries > 200) clearInterval(t); }, 50);
  }
})();
