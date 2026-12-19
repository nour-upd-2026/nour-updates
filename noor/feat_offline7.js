/* feat_offline7.js — حزمة المميزات السبعة (أوفلاين ١٠٠٪)
   قبلة · تدريب التجويد بالمايك · سمعني (تصحيح التسميع) · تصوير صفحة واستخراج الآية
   تحقق من نص آية أو حديث · اسألني (شات من محتوى التطبيق) · تسجيل قراءة الطفل
   ملف مستقل: ES5، مفيش أي طلب نت، مفيش مكتبات خارجية، مابيلمسش feat.js ولا app.js.
   بيتسجل في window.__FT_FEATURES بعد feat.js. التخزين تحت feat.<اسم الحزمة>. */
(function () {
  'use strict';
  var W = window;
  if (W.__OFF7__) return;
  W.__OFF7__ = 1;

  /* ================= أدوات عامة ================= */
  function el(h) { var d = document.createElement('div'); d.innerHTML = String(h).trim(); return d.firstChild; }
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ar(n) { try { return Number(n).toLocaleString('ar-EG'); } catch (e) { return String(n); } }
  function jget(k, d) { try { var v = W.localStorage.getItem(k); return (v === null || v === undefined) ? d : JSON.parse(v); } catch (e) { return d; } }
  function jset(k, v) { try { W.localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function nowTxt() { var d = new Date(); return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()) + ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes()); }
  function norm(s) {
    return String(s === undefined || s === null ? '' : s)
      .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '')
      .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي')
      .replace(/[\u060C\u061B\u061F\u066A-\u066D\u06D4\u200E\u200F\u202A-\u202E\uFEFF]/g, ' ')
      .replace(/[^\w\u0600-\u06FF\s]+/g, ' ')
      .replace(/\s+/g, ' ').trim();
  }
  function toks(s) { var t = norm(s).split(' '), o = [], i; for (i = 0; i < t.length; i++) if (t[i]) o.push(t[i]); return o; }
  var STOP = { 'من': 1, 'في': 1, 'على': 1, 'عن': 1, 'الي': 1, 'ان': 1, 'التي': 1, 'الذي': 1, 'ما': 1, 'و': 1, 'مع': 1, 'كل': 1, 'هو': 1, 'هي': 1, 'دي': 1, 'ده': 1, 'ايه': 1, 'إيه': 1, 'هل': 1, 'كم': 1, 'كيف': 1, 'ازاي': 1, 'مين': 1, 'فين': 1, 'امتي': 1, 'ليه': 1, 'يعني': 1, 'يا': 1, 'انا': 1, 'انت': 1 };
  function keywords(s) {
    var t = toks(s), o = [], i;
    for (i = 0; i < t.length; i++) if (t[i].length >= 2 && !STOP[t[i]]) o.push(t[i]);
    return o;
  }

  /* ================= إطار الشاشات ================= */
  var stack = [], cleanups = [];
  function addCleanup(fn) { cleanups.push(fn); }
  function runCleanups() { while (cleanups.length) { try { cleanups.pop()(); } catch (e) {} } }
  function closeOne() {
    var ov = stack.pop();
    if (ov && ov.parentNode) ov.parentNode.removeChild(ov);
    if (!stack.length) runCleanups();
  }
  function closeAll() { while (stack.length) closeOne(); }
  function fscreen(title, build) {
    var ov = el('<div class="ftov"></div>');
    var bar = el('<div class="ftbar"><button class="ftback" aria-label="رجوع">\u2039</button><div class="fttitle">' + esc(title) + '</div><button class="ftx" aria-label="قفل">\u00D7</button></div>');
    var body = el('<div class="ftbody"></div>');
    ov.appendChild(bar); ov.appendChild(body); document.body.appendChild(ov); stack.push(ov);
    bar.querySelector('.ftback').onclick = function () { closeOne(); };
    bar.querySelector('.ftx').onclick = function () { closeAll(); };
    try { build(body, ov); } catch (e) { body.appendChild(el('<div class="fthint">حصل خطأ في الشاشة: ' + esc(e.message) + '</div>')); }
    return body;
  }
  function tabs(body, list, onPick, start) {
    var bar = el('<div class="o7row"></div>');
    var cur = start || list[0][0];
    var holder = el('<div></div>');
    function draw() {
      bar.innerHTML = '';
      list.forEach(function (t) {
        var b = el('<button class="o7btn' + (cur === t[0] ? '' : ' ghost') + '">' + esc(t[1]) + '</button>');
        b.onclick = function () { cur = t[0]; draw(); onPick(cur, holder); };
        bar.appendChild(b);
      });
    }
    draw();
    body.appendChild(bar); body.appendChild(holder);
    onPick(cur, holder);
    return holder;
  }

  /* ================= ستايل ================= */
  (function () {
    if (document.getElementById('o7css')) return;
    var c = ''
      + '.o7row{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:6px 0 10px}'
      + '.o7btn{background:#25d08c;color:#04140c;border:0;border-radius:12px;padding:11px 15px;font-size:15px;font-weight:700;cursor:pointer;font-family:inherit}'
      + '.o7btn.ghost{background:transparent;color:inherit;border:1px solid rgba(255,255,255,.22)}'
      + '.o7btn.on{background:#0e9d72;color:#fff}'
      + '.o7in{width:100%;padding:12px;border-radius:12px;border:1px solid var(--line,#22352c);background:var(--card2,#16241e);color:inherit;font-size:16px;font-family:inherit;line-height:1.7}'
      + '.o7card{background:var(--card,#121e19);border-radius:14px;padding:14px;margin:0 0 12px}'
      + '.o7hint{font-size:13px;opacity:.72;line-height:1.85;margin:6px 0 10px}'
      + '.o7stat{display:flex;justify-content:space-between;gap:10px;padding:8px 0;border-bottom:1px solid rgba(255,255,255,.07);font-size:15px}'
      + '.o7stat b{font-weight:700}'
      + '.o7word{display:inline-block;margin:3px;padding:3px 6px;border-radius:8px;cursor:pointer;border:1px solid transparent;line-height:1.95}'
      + '.o7word.bad{background:rgba(240,104,95,.28);border-color:#f0685f;text-decoration:line-through}'
      + '.o7word.hit{background:rgba(37,208,140,.16)}'
      + '.o7big{font-size:21px;line-height:2.1}'
      + '.o7msg{max-width:90%;padding:10px 12px;border-radius:14px;margin:6px 0;line-height:1.85;white-space:pre-wrap}'
      + '.o7msg.me{background:rgba(37,208,140,.18);margin-left:auto}'
      + '.o7msg.ai{background:var(--card,#121e19)}'
      + '.o7msg .src{font-size:12px;opacity:.65;margin-top:6px;display:block}'
      + '.o7bar{height:10px;border-radius:999px;background:rgba(255,255,255,.1);overflow:hidden;margin:6px 0}'
      + '.o7bar>i{display:block;height:100%;background:#25d08c;width:0%}'
      + '.o7cam{position:relative;width:100%;height:290px;border-radius:16px;overflow:hidden;background:#000;display:none;margin:8px 0}'
      + '.o7cam video{width:100%;height:100%;object-fit:cover}'
      + '.o7chip{display:inline-block;background:rgba(37,208,140,.15);color:#7ee0b8;border-radius:999px;padding:6px 12px;font-size:13px;margin:4px 4px 4px 0;cursor:pointer}'
      + '.o7rule{display:flex;gap:9px;align-items:flex-start;margin:0 0 12px}'
      + '.o7dot{width:13px;height:13px;border-radius:50%;margin-top:8px;flex:0 0 auto}'
      + '.o7row input[type=range]{accent-color:#25d08c;height:22px}'
      + '.o7sel{width:100%;padding:11px;border-radius:12px;border:1px solid var(--line,#22352c);background:var(--card2,#16241e);color:inherit;font-size:16px;font-family:inherit}'
      + '.o7thumb{width:64px;height:64px;border-radius:10px;object-fit:cover;background:#000;flex:0 0 auto}'
      + '.o7rec{display:flex;gap:10px;align-items:center;padding:10px 0;border-bottom:1px solid rgba(255,255,255,.07)}'
      + '.o7score{font-size:34px;font-weight:800;color:#25d08c;line-height:1.2}'
      + '.o7mini{font-size:12px;opacity:.62}'
      + '.o7item{background:rgba(255,255,255,.045);border:1px solid rgba(255,255,255,.09);border-radius:12px;padding:10px;margin:6px 0;cursor:pointer}';
    var st = document.createElement('style'); st.id = 'o7css'; st.textContent = c;
    (document.head || document.documentElement).appendChild(st);
  })();

  /* ================= ميديا ================= */
  function hasMedia() { return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia); }
  function stopStream(s) { try { if (s) s.getTracks().forEach(function (t) { try { t.stop(); } catch (e) {} }); } catch (e) {} }
  function mediaErr(err, what) {
    var n = (err && (err.name || err.message)) || '';
    var m = 'مش قادر أفتح ' + what + '. ';
    if (/NotAllowed|Permission|Security/i.test(n)) m += 'الإذن مرفوض — اسمح للمايك/الكاميرا من إعدادات الموبايل وجرّب تاني.';
    else if (/NotFound|Devices/i.test(n)) m += 'مفيش ' + what + ' متاح على الجهاز ده.';
    else if (/NotReadable|Track/i.test(n)) m += 'الجهاز مشغول بتطبيق تاني — اقفل التطبيق التاني وجرّب تاني.';
    else m += 'جرّب تاني، أو استخدم البديل اليدوي.';
    return m;
  }

  /* تسجيل صوت + قياس مستوى الصوت في نفس الوقت */
  function startRec(opts) {
    var done = false, stream = null, rec = null, ctx = null, iv = null, an = null, buf = null, chunks = [], t0 = 0, levels = [];
    function finish(err) {
      if (done) return; done = true;
      if (iv) { clearInterval(iv); iv = null; }
      if (rec && rec.state !== 'inactive') { try { rec.stop(); } catch (e) {} }
      stopStream(stream);
      setTimeout(function () {
        try { if (ctx && ctx.close) ctx.close(); } catch (e) {}
        if (err) { opts.onError && opts.onError(err); return; }
        var blob = null;
        try { if (chunks.length) blob = new Blob(chunks, { type: chunks[0].type || 'audio/webm' }); } catch (e) { blob = null; }
        opts.onStop && opts.onStop({ blob: blob, levels: levels, dur: Date.now() - t0 });
      }, 120);
    }
    if (!hasMedia()) { opts.onError && opts.onError(new Error('no-media')); return { stop: function () {} }; }
    navigator.mediaDevices.getUserMedia({ audio: true }).then(function (st) {
      stream = st;
      t0 = Date.now();
      try {
        var AC = W.AudioContext || W.webkitAudioContext;
        ctx = new AC();
        var src = ctx.createMediaStreamSource(st);
        an = ctx.createAnalyser(); an.fftSize = 1024; src.connect(an);
        buf = new Uint8Array(an.fftSize);
      } catch (e) { ctx = null; }
      try {
        if (W.MediaRecorder) {
          var mt = '';
          ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'].forEach(function (t) {
            if (!mt && MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t)) mt = t;
          });
          rec = mt ? new MediaRecorder(st, { mimeType: mt }) : new MediaRecorder(st);
          rec.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
          rec.start();
        }
      } catch (e) { rec = null; }
      iv = setInterval(function () {
        var rms = 0;
        if (an) {
          an.getByteTimeDomainData(buf);
          var sum = 0, i, v;
          for (i = 0; i < buf.length; i++) { v = (buf[i] - 128) / 128; sum += v * v; }
          rms = Math.sqrt(sum / buf.length);
        }
        levels.push([Date.now() - t0, rms]);
        opts.onLevel && opts.onLevel(rms, Date.now() - t0);
      }, 60);
    }).catch(function (e) { done = true; opts.onError && opts.onError(e); });
    return { stop: function () { finish(null); }, abort: function () { finish('abort'); } };
  }
  function analyseLevels(levels, dur) {
    var out = { dur: dur, avg: 0, peak: 0, pauses: [], voiced: 0 };
    if (!levels || !levels.length) return out;
    var sum = 0, i, peak = 0;
    for (i = 0; i < levels.length; i++) { sum += levels[i][1]; if (levels[i][1] > peak) peak = levels[i][1]; }
    out.avg = sum / levels.length; out.peak = peak;
    var thr = Math.max(0.012, out.avg * 0.35), start = -1;
    for (i = 0; i < levels.length; i++) {
      var quiet = levels[i][1] < thr;
      if (quiet && start < 0) start = levels[i][0];
      if (!quiet && start >= 0) {
        if (levels[i][0] - start > 700) out.pauses.push([start, levels[i][0]]);
        start = -1;
      }
    }
    if (start >= 0 && dur - start > 700) out.pauses.push([start, dur]);
    out.voiced = dur - out.pauses.reduce(function (a, p) { return a + (p[1] - p[0]); }, 0);
    return out;
  }

  /* ================= بيانات التطبيق ================= */
  function suraName(n) { var A = W.SURA_NAMES || []; return A[n - 1] || ('سورة ' + n); }
  function quranS() { return (W.QTEXT && W.QTEXT.s) ? W.QTEXT.s : null; }
  var _qidx = null;
  function quranIndex() {
    if (_qidx) return _qidx;
    var T = quranS(); if (!T) return null;
    var out = [], s, a;
    for (s = 0; s < T.length; s++) for (a = 0; a < T[s].length; a++) out.push({ s: s + 1, a: a + 1, t: T[s][a], n: norm(T[s][a]) });
    _qidx = out; return out;
  }
  function pageOf(s, a) {
    var P = W.MUSHAF_PAGES || [], i, p, ns, j, has;
    for (i = 0; i < P.length; i++) {
      p = P[i]; ns = p.n || []; has = false;
      for (j = 0; j < ns.length; j++) if (Number(ns[j]) === Number(s)) { has = true; break; }
      if (!has) continue;
      if (Number(s) === Number(p.s) && a < p.a) continue;
      if (Number(s) === Number(p.es) && a > p.ea) continue;
      return p.p;
    }
    return null;
  }
  function ayahRef(s, a) { return suraName(s) + ': ' + ar(a); }
  function fixRef(x) {
    return String(x === undefined || x === null ? '' : x).replace(/@(\d+):(\d+)/g, function (m, s1, a1) {
      return 'سورة ' + suraName(Number(s1)) + ' — الآية ' + ar(Number(a1));
    });
  }
  var _had = null, _hadLoading = false, _hadCbs = [];
  function loadHadith(cb) {
    if (_had) { cb(_had); return; }
    _hadCbs.push(cb);
    if (_hadLoading) return;
    _hadLoading = true;
    var N = W.__HAD_N || 20, left = N;
    function done() {
      if (--left > 0) return;
      var H = W.__HAD || {}, k, out = [];
      for (k in H) { if (!H.hasOwnProperty(k)) continue; (H[k] || []).forEach(function (h) { if (h && h.t) out.push({ t: h.t, s: h.s || '', n: norm(h.t) }); }); }
      _had = out; _hadLoading = false;
      var cbs = _hadCbs; _hadCbs = [];
      cbs.forEach(function (f) { try { f(_had); } catch (e) {} });
    }
    for (var i = 0; i < N; i++) {
      (function (i) {
        var sc = document.createElement('script');
        sc.src = 'data/hadith/h' + pad2(i) + '.js';
        sc.onload = done; sc.onerror = done;
        document.body.appendChild(sc);
      })(i);
    }
  }

  /* ================= ١) القبلة ================= */
  var KAABA = { lat: 21.4225, lon: 39.8262 };
  var CITIES = {
    'إدكو': [31.3078, 30.2981], 'القاهرة': [30.0444, 31.2357], 'الإسكندرية': [31.2001, 29.9187],
    'المنصورة': [31.0409, 31.3785], 'أسيوط': [27.1809, 31.1837], 'أسوان': [24.0889, 32.8998],
    'مكة': [21.4225, 39.8262], 'المدينة': [24.4672, 39.6111], 'الرياض': [24.7136, 46.6753]
  };
  function bearingTo(lat, lon) {
    var r = Math.PI / 180, p1 = lat * r, p2 = KAABA.lat * r, dl = (KAABA.lon - lon) * r;
    var y = Math.sin(dl) * Math.cos(p2);
    var x = Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dl);
    return (Math.atan2(y, x) / r + 360) % 360;
  }
  function kmTo(lat, lon) {
    var r = Math.PI / 180, dLa = (KAABA.lat - lat) * r, dLo = (KAABA.lon - lon) * r;
    var h = Math.sin(dLa / 2) * Math.sin(dLa / 2) + Math.cos(lat * r) * Math.cos(KAABA.lat * r) * Math.sin(dLo / 2) * Math.sin(dLo / 2);
    return 2 * 6371 * Math.asin(Math.min(1, Math.sqrt(h)));
  }
  function screenQibla() {
    var st = jget('feat.qibla', { city: 'إدكو', lat: null, lon: null, off: 0 });
    if (!st || !st.city) st = { city: 'إدكو', lat: null, lon: null, off: 0 };
    var heading = null, sensor = false, camOn = false, camStream = null, raf = 0;
    var save = function () { jset('feat.qibla', st); };
    function coords() {
      if (st.lat !== null && st.lat !== undefined && st.lon !== null && st.lon !== undefined) return [st.lat, st.lon];
      var c = CITIES[st.city] || CITIES['إدكو'];
      return [c[0], c[1]];
    }
    fscreen('اتجاه القبلة', function (v) {
      var cam = el('<div class="o7cam"><video autoplay muted playsinline></video></div>');
      var cv = el('<canvas class="o7dial" style="height:auto"></canvas>');
      var hint = el('<div class="o7hint"></div>');
      var stats = el('<div class="o7card"></div>');
      var btns = el('<div class="o7row"></div>');
      var manualWrap = el('<div class="o7card"></div>');
      v.appendChild(cam); v.appendChild(cv); v.appendChild(stats); v.appendChild(btns); v.appendChild(hint); v.appendChild(manualWrap);

      var bCompass = el('<button class="o7btn ghost">شغّل البوصلة</button>');
      var bCam = el('<button class="o7btn ghost">كاميرا</button>');
      var bGps = el('<button class="o7btn ghost">موقعي GPS</button>');
      var bCity = el('<button class="o7btn ghost">المدينة</button>');
      btns.appendChild(bCompass); btns.appendChild(bCam); btns.appendChild(bGps); btns.appendChild(bCity);

      function draw() {
        var co = coords(), brg = bearingTo(co[0], co[1]);
        var host = v.clientWidth || 340;
        var size = Math.round(Math.min(340, Math.max(220, host - 10)));
        var dpr = Math.min(2, W.devicePixelRatio || 1);
        if (cv.getAttribute('data-sz') !== String(size)) {
          cv.setAttribute('data-sz', String(size));
          cv.style.width = size + 'px'; cv.style.height = size + 'px';
          cv.width = Math.round(size * dpr); cv.height = Math.round(size * dpr);
        }
        var g = cv.getContext('2d');
        if (!g) return;
        g.setTransform(dpr, 0, 0, dpr, 0, 0);
        g.clearRect(0, 0, size, size);
        var c = size / 2, R = c - 6;
        if (!camOn) {
          g.beginPath(); g.arc(c, c, R, 0, Math.PI * 2); g.fillStyle = 'rgba(9,20,16,.9)'; g.fill();
        }
        g.strokeStyle = 'rgba(37,208,140,.55)'; g.lineWidth = 2;
        g.beginPath(); g.arc(c, c, R, 0, Math.PI * 2); g.stroke();
        var hd = (heading === null ? 0 : heading), i, ang;
        for (i = 0; i < 72; i++) {
          ang = (i * 5 - hd) * Math.PI / 180;
          var long = (i % 18 === 0);
          var r1 = R - (long ? 16 : 7), r2 = R - 1;
          g.beginPath();
          g.moveTo(c + Math.sin(ang) * r1, c - Math.cos(ang) * r1);
          g.lineTo(c + Math.sin(ang) * r2, c - Math.cos(ang) * r2);
          g.strokeStyle = long ? 'rgba(37,208,140,.9)' : 'rgba(255,255,255,.18)';
          g.lineWidth = long ? 3 : 1.5;
          g.stroke();
        }
        var labs = [['شمال', 0], ['شرق', 90], ['جنوب', 180], ['غرب', 270]];
        g.font = 'bold ' + Math.round(size / 21) + 'px system-ui,sans-serif';
        g.textAlign = 'center'; g.textBaseline = 'middle';
        for (i = 0; i < labs.length; i++) {
          ang = (labs[i][1] - hd) * Math.PI / 180;
          g.fillStyle = (i === 0) ? '#f2c14e' : 'rgba(255,255,255,.75)';
          g.fillText(labs[i][0], c + Math.sin(ang) * (R - 34), c - Math.cos(ang) * (R - 34));
        }
        var rel = (brg - hd) * Math.PI / 180;
        g.save(); g.translate(c, c); g.rotate(rel);
        g.beginPath(); g.moveTo(0, -R - 1); g.lineTo(-R * 0.09, -R + R * 0.15); g.lineTo(R * 0.09, -R + R * 0.15); g.closePath();
        g.fillStyle = '#25d08c'; g.fill();
        g.beginPath(); g.arc(0, -R + R * 0.25, Math.max(6, size / 34), 0, Math.PI * 2);
        g.fillStyle = '#f2c14e'; g.fill();
        g.restore();
        var kx = c + Math.sin(rel) * (R - R * 0.25), ky = c - Math.cos(rel) * (R - R * 0.25);
        g.fillStyle = 'rgba(242,193,78,.95)'; g.font = 'bold ' + Math.round(size / 26) + 'px system-ui,sans-serif';
        g.fillText('القبلة', kx, ky - Math.round(size / 20));
        g.fillStyle = '#eef6f1'; g.font = 'bold ' + Math.round(size / 8) + 'px system-ui,sans-serif';
        g.fillText(ar(Math.round(brg)) + '°', c, c + size * 0.04);
        g.fillStyle = 'rgba(255,255,255,.62)'; g.font = Math.round(size / 24) + 'px system-ui,sans-serif';
        g.fillText(heading === null ? 'لف الموبايل باليد' : ('اتجاهك ' + ar(Math.round(hd)) + '°'), c, c + size * 0.16);
      }
      function paintStats() {
        var co = coords(), brg = bearingTo(co[0], co[1]);
        stats.innerHTML = '';
        stats.appendChild(el('<div class="o7stat"><span>المدينة</span><b>' + esc(st.city) + '</b></div>'));
        stats.appendChild(el('<div class="o7stat"><span>الإحداثيات</span><b>' + co[0].toFixed(3) + ' , ' + co[1].toFixed(3) + '</b></div>'));
        stats.appendChild(el('<div class="o7stat"><span>القبلة من الشمال</span><b>' + ar(Math.round(brg)) + '°</b></div>'));
        stats.appendChild(el('<div class="o7stat"><span>المسافة لمكة</span><b>' + ar(Math.round(kmTo(co[0], co[1]))) + ' كم</b></div>'));
      }
      function paintManual() {
        manualWrap.innerHTML = '';
        if (heading !== null && sensor) return;
        manualWrap.appendChild(el('<div class="o7hint">مفيش بوصلة على الجهاز (أو الإذن مقفول) — حرّك الشريط لحد ما السهم يطلع لفوق، وقتها الموبايل في اتجاه القبلة.</div>'));
        var sl = el('<input type="range" min="0" max="359" value="' + (heading === null ? 0 : Math.round(heading)) + '" style="width:100%">');
        sl.oninput = function () { heading = Number(sl.value); draw(); };
        manualWrap.appendChild(sl);
        var lab = el('<div class="o7mini">معايرة البوصلة: ' + ar(st.off || 0) + '°</div>');
        var sl2 = el('<input type="range" min="-30" max="30" value="' + (st.off || 0) + '" style="width:100%">');
        sl2.oninput = function () { st.off = Number(sl2.value); lab.textContent = 'معايرة البوصلة: ' + ar(st.off) + '°'; save(); draw(); };
        manualWrap.appendChild(lab); manualWrap.appendChild(sl2);
      }
      function onOrient(e) {
        var h = null;
        if (typeof e.webkitCompassHeading === 'number' && !isNaN(e.webkitCompassHeading)) h = e.webkitCompassHeading;
        else if (typeof e.alpha === 'number' && e.alpha !== null) h = (360 - e.alpha) % 360;
        if (h === null) return;
        if (!sensor) { sensor = true; paintManual(); }
        heading = (h + (st.off || 0) + 360) % 360;
      }
      var listened = false;
      function listenSensors() {
        if (listened) return; listened = true;
        try {
          if (W.DeviceOrientationEvent && typeof W.DeviceOrientationEvent.requestPermission === 'function') {
            W.DeviceOrientationEvent.requestPermission().then(function (r) {
              if (r === 'granted') { W.addEventListener('deviceorientationabsolute', onOrient, true); W.addEventListener('deviceorientation', onOrient, true); }
              else { hint.textContent = 'إذن البوصلة مرفوض — استخدم الشريط اليدوي.'; paintManual(); }
            }).catch(function () { hint.textContent = 'إذن البوصلة مرفوض — استخدم الشريط اليدوي.'; paintManual(); });
          } else {
            W.addEventListener('deviceorientationabsolute', onOrient, true);
            W.addEventListener('deviceorientation', onOrient, true);
          }
        } catch (e) {}
        hint.textContent = 'لو السهم مش مظبوط، حرّك الموبايل على شكل ٨ مرة، أو ظبّط المعايرة تحت.';
        setTimeout(function () { if (!sensor) paintManual(); }, 900);
      }
      bCompass.onclick = function () { listenSensors(); bCompass.className = 'o7btn'; };
      bCam.onclick = function () {
        if (camOn) { stopStream(camStream); camStream = null; camOn = false; cam.style.display = 'none'; bCam.className = 'o7btn ghost'; draw(); return; }
        if (!hasMedia()) { hint.textContent = mediaErr({ name: 'NotFound' }, 'الكاميرا') + ' الوضع اليدوي شغال عادي.'; return; }
        hint.textContent = 'بفتح الكاميرا…';
        navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false }).then(function (s) {
          camStream = s; camOn = true;
          var vd = cam.querySelector('video');
          vd.srcObject = s; try { vd.play(); } catch (e) {}
          cam.style.display = 'block'; bCam.className = 'o7btn';
          hint.textContent = 'الكاميرا شغالة — حط الموبايل على الأرض والسهم قدامك.';
          addCleanup(function () { stopStream(camStream); camStream = null; });
          draw();
        }).catch(function (e) { hint.textContent = mediaErr(e, 'الكاميرا'); });
      };
      bGps.onclick = function () {
        if (!navigator.geolocation) { hint.textContent = 'الجهاز مابيديش موقع — اختار المدينة باليد.'; return; }
        hint.textContent = 'بجيب موقعك من الأقمار (بدون نت)…';
        navigator.geolocation.getCurrentPosition(function (p) {
          st.lat = p.coords.latitude; st.lon = p.coords.longitude; st.city = 'موقعي'; save();
          paintStats(); draw(); paintManual();
          hint.textContent = 'جبت موقعك من الـGPS — دقة ' + ar(Math.round(p.coords.accuracy || 0)) + ' متر.';
        }, function (e) {
          hint.textContent = 'مش قادر أجيب الـGPS (' + esc(e && e.message ? e.message : 'مرفوض') + '). اختار المدينة من الزرار.';
        }, { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 });
      };
      bCity.onclick = function () {
        var sel = el('<select class="o7sel"></select>');
        Object.keys(CITIES).forEach(function (c) { var o = el('<option>' + esc(c) + '</option>'); if (c === st.city) o.selected = true; sel.appendChild(o); });
        var o2 = el('<option>موقعي</option>'); if (st.city === 'موقعي') o2.selected = true; sel.appendChild(o2);
        var box = el('<div class="o7card"></div>');
        box.appendChild(el('<div class="o7hint">اختار المدينة (نفس مدينة مواقيت الصلاة):</div>'));
        box.appendChild(sel);
        var ok = el('<button class="o7btn">موافق</button>');
        ok.onclick = function () {
          st.city = sel.value;
          if (st.city !== 'موقعي') { var c = CITIES[st.city]; st.lat = c[0]; st.lon = c[1]; }
          save(); paintStats(); draw(); paintManual();
          if (box.parentNode) box.parentNode.removeChild(box);
        };
        box.appendChild(ok);
        v.appendChild(box);
      };
      paintStats(); draw(); paintManual();
      function loop() { raf = W.requestAnimationFrame(function () { draw(); loop(); }); }
      loop();
      addCleanup(function () {
        if (raf) W.cancelAnimationFrame(raf);
        try { W.removeEventListener('deviceorientationabsolute', onOrient, true); W.removeEventListener('deviceorientation', onOrient, true); } catch (e) {}
        stopStream(camStream); camStream = null;
        var vd = v.querySelector('.o7cam video'); if (vd) { try { vd.srcObject = null; } catch (e) {} }
      });
    });
  }

  /* ================= ٢) تدريب التجويد ================= */
  var TJ = [
    { id: 'ghunnah', name: 'الغُنّة', c: '#4aa8ff', d: 'النون والميم المشددتان بيتغنّوا بمقدار حركتين.' },
    { id: 'idgham', name: 'الإدغام', c: '#f2c14e', d: 'النون الساكنة أو التنوين قبل واحد من (ي ر م ل و ن) بيتدغم فيه.' },
    { id: 'ikhfa', name: 'الإخفاء', c: '#a78bfa', d: 'النون الساكنة أو التنوين قبل واحد من ١٥ حرف، بيتنطق بصوت بين الإظهار والإدغام مع غنة.' },
    { id: 'iqlab', name: 'الإقلاب', c: '#f0685f', d: 'النون الساكنة أو التنوين قبل الباء بيتحول لميم مخفاة مع غنة.' },
    { id: 'izhar', name: 'الإظهار', c: '#25d08c', d: 'النون الساكنة أو التنوين قبل حروف الحلق (ء ه ع ح غ خ) بيتنطق واضح من غير غنة.' },
    { id: 'qalqalah', name: 'القلقلة', c: '#ff9f43', d: 'حروف (ق ط ب ج د) لو ساكنة بيتنطقوا بضغط وارتداد.' },
    { id: 'madd', name: 'المد الطبيعي', c: '#7ee0b8', d: 'حرف المد (ا و ي) من غير همز أو سكون بعده بيتشد حركتين.' }
  ];
  var TJ_BY = {};
  TJ.forEach(function (r) { TJ_BY[r.id] = r; });
  var AR_LETTER = /[\u0621-\u064A\u0671\u0670]/;
  var SHADDA = '\u0651', SUKUN = '\u0652\u06E1';
  var L_IDGHAM = '\u064A\u0631\u0645\u0644\u0648\u0646';
  var L_IZHAR = '\u0621\u0623\u0625\u0622\u0671\u0647\u0639\u062D\u063A\u062E';
  var L_IQLAB = '\u0628';
  function firstLetter(w) { var m = String(w || '').match(/[\u0621-\u064A\u0671]/); return m ? m[0] : ''; }
  function lastTanween(w) {
    var m = /([\u0621-\u064A\u0671])([\u064B\u064C\u064D])$/.exec(w);
    if (m) return { ch: m[1], kind: 'tanween' };
    m = /([\u0646])([\u0652\u06E1])$/.exec(w);
    if (m) return { ch: m[1], kind: 'noon' };
    return null;
  }
  function ruleOfPair(prevWord, nextWord) {
    var t = lastTanween(prevWord);
    if (!t) return null;
    var nx = firstLetter(nextWord || '');
    if (!nx) return null;
    if (L_IQLAB.indexOf(nx) >= 0) return 'iqlab';
    if (L_IDGHAM.indexOf(nx) >= 0) return 'idgham';
    if (L_IZHAR.indexOf(nx) >= 0) return 'izhar';
    return 'ikhfa';
  }
  function hasMadd(w) {
    var i, ch, prev, rest;
    for (i = 0; i < w.length; i++) {
      ch = w.charAt(i);
      if (ch !== '\u0627' && ch !== '\u0648' && ch !== '\u064A') continue;
      prev = w.charAt(i - 1);
      if (ch === '\u0627' && prev !== '\u064E') continue;
      if (ch === '\u0648' && prev !== '\u064F') continue;
      if (ch === '\u064A' && prev !== '\u0650') continue;
      rest = w.slice(i + 1).replace(/[^\u0621-\u064A\u0671]/g, '');
      if (rest.length) return true;
    }
    return false;
  }
  function analyseTajweed(text) {
    var ws = String(text || '').split(/\s+/).filter(function (x) { return x.length; });
    var out = { words: [], counts: {}, letters: 0 }, i, j;
    for (i = 0; i < ws.length; i++) {
      var w = ws[i], ids = [], why = [];
      if (/[\u0646\u0645]\u0651/.test(w)) { ids.push('ghunnah'); why.push('غنة: نون أو ميم مشددة'); }
      if (/[\u0642\u0637\u0628\u062C\u062F][\u0652\u06E1]/.test(w)) { ids.push('qalqalah'); why.push('قلقلة: حرف ساكن'); }
      if (hasMadd(w)) { ids.push('madd'); why.push('مد طبيعي: حرف مد مش في آخر الكلمة'); }
      var pr = ruleOfPair(w, ws[i + 1]);
      if (pr) { ids.push(pr); why.push(TJ_BY[pr].name + ': آخر الكلمة قبل أول اللي بعدها'); }
      out.words.push({ t: w, ids: ids, why: why });
      for (j = 0; j < ids.length; j++) out.counts[ids[j]] = (out.counts[ids[j]] || 0) + 1;
      out.letters += w.replace(/[^\u0621-\u064A]/g, '').length;
    }
    return out;
  }
  var _tjEx = null;
  function tjExamples() {
    if (_tjEx) return _tjEx;
    var cached = jget('feat.tajweedmic.ex', null);
    if (cached && cached.ghunnah && cached.madd) { _tjEx = cached; return _tjEx; }
    var Q = quranIndex();
    _tjEx = {};
    if (!Q) return _tjEx;
    var need = {};
    TJ.forEach(function (r) { need[r.id] = 1; });
    for (var i = 0; i < Q.length && Object.keys(need).length; i++) {
      var a = analyseTajweed(Q[i].t);
      for (var w = 0; w < a.words.length; w++) {
        var ids = a.words[w].ids;
        for (var k = 0; k < ids.length; k++) {
          if (!need[ids[k]]) continue;
          _tjEx[ids[k]] = { word: a.words[w].t, s: Q[i].s, a: Q[i].a, ayah: Q[i].t };
          delete need[ids[k]];
        }
      }
    }
    try { jset('feat.tajweedmic.ex', _tjEx); } catch (e) {}
    return _tjEx;
  }
  function wordsOfAyah(s, a) {
    var T = quranS();
    if (!T || !T[s - 1] || !T[s - 1][a - 1]) return '';
    return T[s - 1][a - 1];
  }
  function surahSelect(cur) {
    var sel = el('<select class="o7sel"></select>');
    for (var i = 1; i <= 114; i++) {
      var o = el('<option value="' + i + '">' + ar(i) + ' — ' + esc(suraName(i)) + '</option>');
      if (i === cur) o.selected = true;
      sel.appendChild(o);
    }
    return sel;
  }
  function scoreSpeech(durMs, letters, an) {
    var exp = letters * 0.18, ratio = exp > 0 ? (durMs / 1000) / exp : 1;
    var pen = 0, tips = [];
    if (ratio < 0.62) { pen += 25; tips.push('قراءتك سريعة — هدّي شوية عشان الغنة والمد يبانوا.'); }
    else if (ratio > 1.8) { pen += 15; tips.push('قراءتك بطيئة — خلّيها وسط.'); }
    if (an && an.pauses && an.pauses.length > 4) { pen += 15; tips.push('فيه وقفات كتير (' + ar(an.pauses.length) + ') — قسّم الآية وقفات معنى.'); }
    if (an && an.avg < 0.02) { pen += 20; tips.push('الصوت واطي — قرّب الموبايل أو ارفع صوتك.'); }
    if (an && an.peak > 0.97) tips.push('الصوت عالي أوي — ابعد الموبايل شوية.');
    return { score: Math.max(35, 100 - pen), tips: tips, ratio: ratio, exp: exp };
  }
  function ayahWithRules(text) {
    var a = analyseTajweed(text), box = el('<div class="o7big"></div>');
    a.words.forEach(function (w) {
      var color = w.ids.length ? TJ_BY[w.ids[0]].c : '';
      var sp = el('<span class="o7word' + (w.ids.length ? ' hit' : '') + '" style="' + (color ? 'border-bottom:3px solid ' + color : '') + '">' + esc(w.t) + '</span>');
      if (w.ids.length) sp.title = w.why.join(' · ');
      box.appendChild(sp);
      box.appendChild(document.createTextNode(' '));
    });
    return { node: box, data: a };
  }
  function screenTajweed() {
    var last = jget('feat.tajweedmic', { s: 108, a1: 1, a2: 3, hist: [], quiz: { r: 0, t: 0 } });
    fscreen('تدريب التجويد', function (v) {
      tabs(v, [['rules', 'القواعد'], ['mic', 'اقرأ بالمايك'], ['quiz', 'اختبر نفسك']], function (k, holder) {
        holder.innerHTML = '';
        if (k === 'rules') tabRules(holder);
        else if (k === 'mic') tabMic(holder);
        else tabQuiz(holder);
      }, 'mic');
    });
    function tabRules(h) {
      h.appendChild(el('<div class="o7hint">القواعد دي محسوبة آليًا على الرسم العثماني من نص المصحف اللي جوه التطبيق، والأمثلة كلمات قرآنية حقيقية. العلامات مساعدة تقريبية، والحكم النهائي بيتأكد مع معلمك.</div>'));
      var ex = tjExamples();
      TJ.forEach(function (r) {
        var card = el('<div class="o7card"></div>');
        var head = el('<div class="o7rule"><span class="o7dot" style="background:' + r.c + '"></span><div><b>' + esc(r.name) + '</b></div></div>');
        card.appendChild(head);
        card.appendChild(el('<div class="o7hint" style="margin:0 0 8px">' + esc(r.d) + '</div>'));
        var e = ex[r.id];
        if (e) {
          card.appendChild(el('<div class="o7stat"><span>مثال</span><b style="color:' + r.c + '">' + esc(e.word) + '</b></div>'));
          card.appendChild(el('<div class="o7mini">' + esc(ayahRef(e.s, e.a)) + ' — ' + esc(e.ayah.slice(0, 90)) + (e.ayah.length > 90 ? '…' : '') + '</div>'));
        }
        h.appendChild(card);
      });
    }
    function tabMic(h) {
      var sel = surahSelect(last.s || 108);
      var a1 = el('<input class="o7in" type="number" min="1" value="' + (last.a1 || 1) + '" style="width:90px">');
      var a2 = el('<input class="o7in" type="number" min="1" value="' + (last.a2 || 3) + '" style="width:90px">');
      var row = el('<div class="o7row"></div>');
      row.appendChild(el('<span class="o7mini">السورة</span>')); row.appendChild(sel);
      row.appendChild(el('<span class="o7mini">من آية</span>')); row.appendChild(a1);
      row.appendChild(el('<span class="o7mini">لآية</span>')); row.appendChild(a2);
      h.appendChild(row);
      var ayahBox = el('<div class="o7card"></div>');
      h.appendChild(ayahBox);
      var ctl = el('<div class="o7row"></div>');
      var bRec = el('<button class="o7btn">شغّل المايك</button>');
      var bNoMic = el('<button class="o7btn ghost">من غير مايك (عدّاد)</button>');
      var timer = el('<span class="o7mini">٠٠:٠٠</span>');
      var lvl = el('<div class="o7bar"><i></i></div>');
      ctl.appendChild(bRec); ctl.appendChild(bNoMic); ctl.appendChild(timer);
      h.appendChild(ctl); h.appendChild(lvl);
      var res = el('<div></div>');
      h.appendChild(res);
      var text = '', rec = null, tick = 0, t0 = 0, mode = '';
      function currentText() {
        var s = Number(sel.value), x = Number(a1.value) || 1, y = Number(a2.value) || x;
        if (y < x) { y = x; a2.value = x; }
        var parts = [];
        for (var i = x; i <= y && i <= x + 4; i++) { var t = wordsOfAyah(s, i); if (t) parts.push(t); }
        return parts.join(' ');
      }
      function paint() {
        text = currentText();
        ayahBox.innerHTML = '';
        if (!text) { ayahBox.appendChild(el('<div class="o7hint">الآية مش موجودة — ظبّط رقم السورة والآية.</div>')); return; }
        var r = ayahWithRules(text);
        ayahBox.appendChild(el('<div class="o7pill" style="font-size:13px;opacity:.8;margin-bottom:6px">' + esc(ayahRef(Number(sel.value), Number(a1.value))) + '</div>'));
        ayahBox.appendChild(r.node);
        var counts = r.data.counts, leg = el('<div style="margin-top:10px"></div>');
        TJ.forEach(function (rule) {
          if (!counts[rule.id]) return;
          leg.appendChild(el('<span class="o7chip" style="color:' + rule.c + '">' + esc(rule.name) + ' × ' + ar(counts[rule.id]) + '</span>'));
        });
        if (!leg.childNodes.length) leg.appendChild(el('<div class="o7mini">الآية دي مفيهاش علامات واضحة في الرسم.</div>'));
        ayahBox.appendChild(el('<div class="o7mini" style="margin-top:6px">العلامات تقريبية على الرسم، وممكن تفوتك حكم في وسط الكلمة.</div>'));
        ayahBox.appendChild(leg);
        last.s = Number(sel.value); last.a1 = Number(a1.value); last.a2 = Number(a2.value); jset('feat.tajweedmic', last);
      }
      sel.onchange = paint; a1.onchange = paint; a2.onchange = paint;
      function stopAll() {
        if (rec) { try { rec.stop(); } catch (e) {} rec = null; }
        if (tick) { clearInterval(tick); tick = 0; }
        lvl.querySelector('i').style.width = '0%';
        bRec.textContent = 'شغّل المايك'; bNoMic.textContent = 'من غير مايك (عدّاد)';
      }
      addCleanup(stopAll);
      function showResult(durMs, an, letters, note) {
        res.innerHTML = '';
        var sc = scoreSpeech(durMs, letters, an);
        var card = el('<div class="o7card"></div>');
        card.appendChild(el('<div class="o7score">' + ar(Math.round(sc.score)) + '<span style="font-size:15px;opacity:.7"> / ١٠٠</span></div>'));
        card.appendChild(el('<div class="o7stat"><span>مدة القراءة</span><b>' + ar((durMs / 1000).toFixed(1)) + ' ثانية</b></div>'));
        card.appendChild(el('<div class="o7stat"><span>المدة المتوقعة</span><b>' + ar(sc.exp.toFixed(1)) + ' ثانية</b></div>'));
        if (an) {
          card.appendChild(el('<div class="o7stat"><span>وقفات طويلة</span><b>' + ar(an.pauses.length) + '</b></div>'));
          card.appendChild(el('<div class="o7stat"><span>متوسط الصوت</span><b>' + (an.avg > 0.06 ? 'عالي' : an.avg > 0.025 ? 'مناسب' : 'واطي') + '</b></div>'));
        }
        sc.tips.forEach(function (t) { card.appendChild(el('<div class="o7hint">• ' + esc(t) + '</div>')); });
        if (note) card.appendChild(el('<div class="o7mini">' + esc(note) + '</div>'));
        card.appendChild(el('<div class="o7mini">التحليل بيقيس السرعة والوقفات ووضوح الصوت — مش نطق الحروف. القواعد اللي فوق هي اللي تتدرب عليها.</div>'));
        var again = el('<button class="o7btn ghost">جرّب تاني</button>');
        again.onclick = function () { res.innerHTML = ''; };
        card.appendChild(again);
        res.appendChild(card);
        var hist = jget('feat.tajweedmic.hist', []);
        hist.unshift({ ts: Date.now(), s: last.s, a1: last.a1, a2: last.a2, score: Math.round(sc.score), dur: Math.round(durMs / 100) / 10 });
        jset('feat.tajweedmic.hist', hist.slice(0, 40));
      }
      bRec.onclick = function () {
        if (rec) { stopAll(); return; }
        res.innerHTML = '';
        var started = Date.now();
        bRec.textContent = 'وقّف';
        rec = startRec({
          onLevel: function (rms, ms) {
            var pct = Math.min(100, Math.round(rms * 320));
            lvl.querySelector('i').style.width = pct + '%';
            timer.textContent = pad2(Math.floor(ms / 60000)) + ':' + pad2(Math.floor(ms / 1000) % 60);
          },
          onStop: function (r) {
            rec = null; bRec.textContent = 'شغّل المايك'; lvl.querySelector('i').style.width = '0%';
            var an = analyseLevels(r.levels, r.dur || (Date.now() - started));
            var letters = (text.replace(/[^\u0621-\u064A]/g, '')).length;
            showResult(r.dur || (Date.now() - started), an, letters, '');
          },
          onError: function (e) {
            rec = null; bRec.textContent = 'شغّل المايك';
            res.innerHTML = '';
            res.appendChild(el('<div class="o7card"><div class="o7hint">' + esc(mediaErr(e, 'المايك')) + '</div><div class="o7mini">استخدم زر «من غير مايك (عدّاد)» عشان تقيس سرعة القراءة بس.</div></div>'));
          }
        });
      };
      bNoMic.onclick = function () {
        if (tick) {
          var dur = Date.now() - t0;
          clearInterval(tick); tick = 0; bNoMic.textContent = 'من غير مايك (عدّاد)';
          var letters = (text.replace(/[^\u0621-\u064A]/g, '')).length;
          showResult(dur, null, letters, 'العدّاد بيقيس الوقت بس من غير ما يسمع الصوت.');
          return;
        }
        t0 = Date.now(); res.innerHTML = '';
        bNoMic.textContent = 'وقّف العدّاد';
        tick = setInterval(function () {
          var ms = Date.now() - t0;
          timer.textContent = pad2(Math.floor(ms / 60000)) + ':' + pad2(Math.floor(ms / 1000) % 60);
        }, 200);
      };
      paint();
    }
    function tabQuiz(h) {
      var pool = [1, 78, 79, 80, 81, 82, 84, 85, 86, 87, 88, 91, 93, 94, 95, 97, 99, 103, 105, 108, 109, 110, 111, 112, 113, 114];
      var state = { done: 0, right: 0 };
      var box = el('<div></div>');
      h.appendChild(el('<div class="o7hint">هات كلمة من المصحف وفيه حكم — واختار الحكم الصح.</div>'));
      h.appendChild(box);
      function next() {
        box.innerHTML = '';
        var s = pool[Math.floor(Math.random() * pool.length)];
        var T = quranS();
        if (!T) { box.appendChild(el('<div class="o7hint">نص المصحف لسه بيتحمّل.</div>')); return; }
        var cnt = T[s - 1].length;
        var a = 1 + Math.floor(Math.random() * Math.min(cnt, 12));
        var text = T[s - 1][a - 1] || '';
        var an = analyseTajweed(text);
        var cands = [];
        an.words.forEach(function (w) { if (w.ids.length) cands.push(w); });
        if (!cands.length) { next(); return; }
        var w = cands[Math.floor(Math.random() * cands.length)];
        var right = w.ids[0];
        var opts = [right];
        var others = TJ.map(function (r) { return r.id; }).filter(function (x) { return x !== right; });
        while (opts.length < 4 && others.length) {
          var pick = others.splice(Math.floor(Math.random() * others.length), 1)[0];
          opts.push(pick);
        }
        opts.sort(function () { return Math.random() - 0.5; });
        box.appendChild(el('<div class="o7card"><div class="o7mini">' + esc(ayahRef(s, a)) + '</div><div class="o7big" style="margin:6px 0">' + esc(text) + '</div><div class="o7hint">إيه الحكم في كلمة «' + esc(w.t) + '»؟</div></div>'));
        var row = el('<div class="o7row"></div>');
        opts.forEach(function (id) {
          var b = el('<button class="o7btn ghost">' + esc(TJ_BY[id].name) + '</button>');
          b.onclick = function () {
            var ok = (id === right);
            state.done++; if (ok) state.right++;
            row.innerHTML = '';
            var r = jget('feat.tajweedmic.quiz', { r: 0, t: 0 });
            r.t++; if (ok) r.r++;
            jset('feat.tajweedmic.quiz', r);
            box.appendChild(el('<div class="o7card" style="border:2px solid ' + (ok ? '#25d08c' : '#f0685f') + '"><b>' + (ok ? 'صح ✔' : 'غلط ✘') + '</b><div class="o7hint" style="margin:6px 0 0">' + esc(TJ_BY[right].name) + ': ' + esc(TJ_BY[right].d) + '</div><div class="o7mini">' + esc((w.why || []).join(' · ')) + '</div></div>'));
            var nb = el('<button class="o7btn">سؤال تاني</button>');
            nb.onclick = next;
            box.appendChild(nb);
            box.appendChild(el('<div class="o7mini">نتيجتك في الجلسة: ' + ar(state.right) + ' / ' + ar(state.done) + ' — المجموع: ' + ar(r.r) + ' / ' + ar(r.t) + '</div>'));
          };
          row.appendChild(b);
        });
        box.appendChild(row);
      }
      next();
    }
  }

  /* ================= تخزين مؤقت للصور والصوت (IndexedDB) ================= */
  function idbOpen(name, store, cb) {
    var req;
    try { req = W.indexedDB.open(name, 1); } catch (e) { cb(null); return; }
    req.onupgradeneeded = function (e) {
      var db = e.target.result;
      if (!db.objectStoreNames.contains(store)) db.createObjectStore(store, { keyPath: 'id' });
    };
    req.onsuccess = function (e) { cb(e.target.result); };
    req.onerror = function () { cb(null); };
  }
  function idbPut(name, store, val, cb) {
    idbOpen(name, store, function (db) {
      if (!db) { cb && cb(false); return; }
      try {
        var tx = db.transaction(store, 'readwrite');
        tx.objectStore(store).put(val);
        tx.oncomplete = function () { cb && cb(true); };
        tx.onerror = function () { cb && cb(false); };
        tx.onabort = function () { cb && cb(false); };
      } catch (e) { cb && cb(false); }
    });
  }
  function idbAll(name, store, cb) {
    idbOpen(name, store, function (db) {
      if (!db) { cb([]); return; }
      try {
        var out = [], tx = db.transaction(store, 'readonly'), rq = tx.objectStore(store).openCursor();
        rq.onsuccess = function (e) {
          var c = e.target.result;
          if (c) { out.push(c.value); c.continue(); } else cb(out);
        };
        rq.onerror = function () { cb(out); };
      } catch (e) { cb([]); }
    });
  }
  function idbDel(name, store, id, cb) {
    idbOpen(name, store, function (db) {
      if (!db) { cb && cb(false); return; }
      try {
        var tx = db.transaction(store, 'readwrite');
        tx.objectStore(store).delete(id);
        tx.oncomplete = function () { cb && cb(true); };
        tx.onerror = function () { cb && cb(false); };
      } catch (e) { cb && cb(false); }
    });
  }
  function uid() { return 'r' + Date.now().toString(36) + Math.floor(Math.random() * 1000); }

  /* ================= ٣) سمعني — تصحيح التسميع ================= */
  function screenSami() {
    fscreen('سمعني', function (v) {
      tabs(v, [['rec', 'تسميع'], ['hist', 'سجلّي']], function (k, h) {
        h.innerHTML = '';
        if (k === 'rec') tabRec(h); else tabHist(h);
      }, 'rec');
    });
    function tabRec(h) {
      var cfg = jget('feat.recitationcheck', { s: 112, a1: 1, a2: 4, mode: 'hide', hist: [] });
      var sel = surahSelect(cfg.s || 112);
      var a1 = el('<input class="o7in" type="number" min="1" value="' + (cfg.a1 || 1) + '" style="width:90px">');
      var a2 = el('<input class="o7in" type="number" min="1" value="' + (cfg.a2 || 4) + '" style="width:90px">');
      var row = el('<div class="o7row"></div>');
      row.appendChild(el('<span class="o7mini">السورة</span>')); row.appendChild(sel);
      row.appendChild(el('<span class="o7mini">من</span>')); row.appendChild(a1);
      row.appendChild(el('<span class="o7mini">لـ</span>')); row.appendChild(a2);
      h.appendChild(row);
      var modeRow = el('<div class="o7row"></div>');
      var bHide = el('<button class="o7btn' + (cfg.mode === 'hide' ? '' : ' ghost') + '">تسميع مخفي</button>');
      var bShow = el('<button class="o7btn' + (cfg.mode === 'show' ? '' : ' ghost') + '">قراءة بالنص</button>');
      modeRow.appendChild(bHide); modeRow.appendChild(bShow);
      h.appendChild(modeRow);
      var stage = el('<div></div>');
      h.appendChild(stage);
      var ctl = el('<div class="o7row"></div>');
      var bStart = el('<button class="o7btn">ابدأ التسميع</button>');
      var bNoMic = el('<button class="o7btn ghost">كمّل من غير مايك</button>');
      var timer = el('<span class="o7mini">٠٠:٠٠</span>');
      ctl.appendChild(bStart); ctl.appendChild(bNoMic); ctl.appendChild(timer);
      var lvl = el('<div class="o7bar"><i></i></div>');
      h.appendChild(ctl); h.appendChild(lvl);
      var state = 'idle', rec = null, tick = 0, t0 = 0, wrong = {}, words = [], blob = null;

      function text() {
        var s = Number(sel.value), x = Number(a1.value) || 1, y = Number(a2.value) || x;
        if (y < x) { y = x; a2.value = x; }
        if (y - x > 9) y = x + 9;
        var parts = [];
        for (var i = x; i <= y; i++) { var t = wordsOfAyah(s, i); if (t) parts.push(t); }
        cfg.s = s; cfg.a1 = x; cfg.a2 = y; jset('feat.recitationcheck', cfg);
        return parts.join(' ');
      }
      function setMode(m) {
        cfg.mode = m; jset('feat.recitationcheck', cfg);
        bHide.className = 'o7btn' + (m === 'hide' ? '' : ' ghost');
        bShow.className = 'o7btn' + (m === 'show' ? '' : ' ghost');
        paintIdle();
      }
      bHide.onclick = function () { setMode('hide'); };
      bShow.onclick = function () { setMode('show'); };
      function paintIdle() {
        stage.innerHTML = '';
        var t = text();
        if (!t) { stage.appendChild(el('<div class="o7hint">الآية مش موجودة — ظبّط الأرقام.</div>')); return; }
        if (cfg.mode === 'hide') {
          stage.appendChild(el('<div class="o7card"><div class="o7hint" style="margin:0">التسميع المخفي: النص بيتخفي وقت التسجيل، وبعد ما توقف بيتكشف وانت تعلّم الكلمات اللي غلطت فيها.</div></div>'));
        } else {
          stage.appendChild(el('<div class="o7card"><div class="o7mini">' + esc(ayahRef(Number(sel.value), Number(a1.value))) + '</div><div class="o7big">' + esc(t) + '</div></div>'));
        }
        bStart.textContent = 'ابدأ التسميع';
      }
      sel.onchange = paintIdle; a1.onchange = paintIdle; a2.onchange = paintIdle;

      function stopRec() {
        if (rec) { try { rec.stop(); } catch (e) {} rec = null; }
        if (tick) { clearInterval(tick); tick = 0; }
        lvl.querySelector('i').style.width = '0%';
        bStart.textContent = 'ابدأ التسميع';
      }
      addCleanup(stopRec);

      function showMarking(dur, note) {
        state = 'marking';
        wrong = {};
        var t = text();
        words = t.split(/\s+/).filter(Boolean);
        stage.innerHTML = '';
        var card = el('<div class="o7card"></div>');
        card.appendChild(el('<div class="o7mini">' + esc(ayahRef(Number(sel.value), Number(a1.value))) + '</div>'));
        var scoreLine = el('<div class="o7score" id="o7samiScore">—</div>');
        card.appendChild(scoreLine);
        card.appendChild(el('<div class="o7hint" style="margin:4px 0 8px">دوس على أي كلمة غلطت فيها (بتتعلّم بالأحمر):</div>'));
        var wrap = el('<div class="o7big"></div>');
        words.forEach(function (w, i) {
          var sp = el('<span role="button" tabindex="0" class="o7word" data-i="' + i + '">' + esc(w) + '</span>');
          sp.onclick = function () {
            if (wrong[i]) { delete wrong[i]; sp.className = 'o7word'; }
            else { wrong[i] = 1; sp.className = 'o7word bad'; }
            var n = Object.keys(wrong).length;
            scoreLine.textContent = ar(Math.max(0, Math.round((words.length - n) / words.length * 100))) + '%';
          };
          sp.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } };
          wrap.appendChild(sp); wrap.appendChild(document.createTextNode(' '));
        });
        card.appendChild(wrap);
        if (note) card.appendChild(el('<div class="o7mini">' + esc(note) + '</div>'));
        if (dur) card.appendChild(el('<div class="o7mini">مدة التسميع: ' + ar((dur / 1000).toFixed(1)) + ' ثانية</div>'));
        if (blob) {
          var au = el('<audio controls style="width:100%;margin-top:10px"></audio>');
          try { au.src = W.URL.createObjectURL(blob); } catch (e) {}
          card.appendChild(au);
        }
        var save = el('<button class="o7btn">احفظ النتيجة</button>');
        save.onclick = function () {
          var n = Object.keys(wrong).length;
          var bad = Object.keys(wrong).map(function (i) { return words[Number(i)]; });
          var hist = jget('feat.recitationcheck.hist', []);
          hist.unshift({ ts: Date.now(), s: Number(sel.value), a1: Number(a1.value), a2: Number(a2.value), total: words.length, bad: bad, score: Math.max(0, Math.round((words.length - n) / words.length * 100)), dur: Math.round((dur || 0) / 100) / 10, mode: cfg.mode });
          jset('feat.recitationcheck.hist', hist.slice(0, 60));
          save.textContent = 'اتحفظت ✔';
          save.className = 'o7btn ghost';
        };
        card.appendChild(save);
        var again = el('<button class="o7btn ghost">تسميع تاني</button>');
        again.onclick = function () { stage.innerHTML = ''; state = 'idle'; paintIdle(); };
        card.appendChild(again);
        stage.appendChild(card);
        scoreLine.textContent = '١٠٠%';
      }
      bStart.onclick = function () {
        if (state === 'recording') { stopRec(); return; }
        state = 'recording'; blob = null;
        stage.innerHTML = '';
        stage.appendChild(el('<div class="o7card"><div class="o7hint" style="margin:0">' + (cfg.mode === 'hide' ? 'النص مخفي — اسمعك وأنا بكتب.' : 'اقرأ من النص اللي فوق.') + '</div></div>'));
        var started = Date.now();
        bStart.textContent = 'وقّف';
        rec = startRec({
          onLevel: function (rms, ms) {
            lvl.querySelector('i').style.width = Math.min(100, Math.round(rms * 320)) + '%';
            timer.textContent = pad2(Math.floor(ms / 60000)) + ':' + pad2(Math.floor(ms / 1000) % 60);
          },
          onStop: function (r) {
            rec = null; bStart.textContent = 'ابدأ التسميع';
            blob = r.blob;
            var an = analyseLevels(r.levels, r.dur || (Date.now() - started));
            var note = '';
            if (an.pauses.length > 3) note = 'لاحظت ' + ar(an.pauses.length) + ' وقفات طويلة.';
            if (an.avg < 0.02) note += ' الصوت كان واطي.';
            showMarking(r.dur || (Date.now() - started), note);
          },
          onError: function (e) {
            rec = null; bStart.textContent = 'ابدأ التسميع';
            stage.innerHTML = '';
            stage.appendChild(el('<div class="o7card"><div class="o7hint">' + esc(mediaErr(e, 'المايك')) + '</div><div class="o7mini">دوس «كمّل من غير مايك» — النص بيتكشف وانت تعلّم غلطاتك.</div></div>'));
          }
        });
      };
      bNoMic.onclick = function () { showMarking(0, 'من غير تسجيل — علّم الكلمات اللي غلطت فيها.'); };
      paintIdle();
    }
    function tabHist(h) {
      var hist = jget('feat.recitationcheck.hist', []);
      if (!hist.length) { h.appendChild(el('<div class="o7hint">لسه مفيش نتايج محفوظة. اعمل تسميع واحفظ النتيجة.</div>')); return; }
      var freq = {};
      hist.forEach(function (x) { (x.bad || []).forEach(function (w) { freq[w] = (freq[w] || 0) + 1; }); });
      var top = Object.keys(freq).sort(function (a, b) { return freq[b] - freq[a]; }).slice(0, 8);
      if (top.length) {
        var c = el('<div class="o7card"><b>أكتر كلمات بتغلط فيها</b><div style="margin-top:8px"></div></div>');
        top.forEach(function (w) { c.appendChild(el('<span class="o7chip">' + esc(w) + ' × ' + ar(freq[w]) + '</span>')); });
        h.appendChild(c);
      }
      var avg = Math.round(hist.reduce(function (a, x) { return a + (x.score || 0); }, 0) / hist.length);
      h.appendChild(el('<div class="o7hint">' + ar(hist.length) + ' تسميعة محفوظة · متوسط النتيجة ' + ar(avg) + '%</div>'));
      hist.forEach(function (x) {
        var row = el('<div class="o7card"><div class="o7stat"><span>' + esc(ayahRef(x.s, x.a1) + (x.a2 > x.a1 ? ' → ' + ar(x.a2) : '')) + '</span><b style="color:' + (x.score >= 80 ? '#25d08c' : x.score >= 50 ? '#f2c14e' : '#f0685f') + '">' + ar(x.score) + '%</b></div><div class="o7mini">' + esc(nowTxt()) + ' · ' + (x.mode === 'hide' ? 'تسميع مخفي' : 'قراءة بالنص') + (x.bad && x.bad.length ? ' · غلط في: ' + esc(x.bad.slice(0, 6).join('، ')) : '') + '</div></div>');
        h.appendChild(row);
      });
      var clr = el('<button class="o7btn ghost">امسح السجل</button>');
      clr.onclick = function () { jset('feat.recitationcheck.hist', []); h.innerHTML = ''; tabHist(h); };
      h.appendChild(clr);
    }
  }

  /* ================= ٤) تصوير صفحة واستخراج الآية ================= */
  function screenScan() {
    fscreen('صوّر صفحة واستخرج الآية', function (v) {
      tabs(v, [['cap', 'التقاط'], ['saved', 'المحفوظ']], function (k, h) {
        h.innerHTML = '';
        if (k === 'cap') tabCap(h); else tabSaved(h);
      }, 'cap');
    });
    function ayatOfPage(p) {
      var P = W.MUSHAF_PAGES || [], T = quranS(), out = [], i, s, a;
      var pg = null;
      for (i = 0; i < P.length; i++) if (Number(P[i].p) === Number(p)) { pg = P[i]; break; }
      if (!pg || !T) return out;
      for (s = pg.s; s <= pg.es; s++) {
        var from = (s === pg.s) ? pg.a : 1;
        var to = (s === pg.es) ? pg.ea : T[s - 1].length;
        for (a = from; a <= to && out.length < 40; a++) {
          if (!T[s - 1] || !T[s - 1][a - 1]) continue;
          out.push({ s: s, a: a, t: T[s - 1][a - 1] });
        }
      }
      return out;
    }
    function tabCap(h) {
      h.appendChild(el('<div class="o7hint">صوّر الصفحة (اختياري)، وبعدين اختار: اكتب رقم الصفحة اللي تحت في المصحف، أو أول كلمة تشوفها، والتطبيق يطلع آيات الصفحة من نص المصحف اللي جواه. (مفيش قراءة حروف من الصورة أوفلاين، فإنت اللي بتأكد إن الآية هي هي.)</div>'));
      var row = el('<div class="o7row"></div>');
      var bCam = el('<button class="o7btn">افتح الكاميرا</button>');
      var bShot = el('<button class="o7btn ghost">التقط</button>');
      var fileLbl = el('<label class="o7btn ghost" style="display:inline-block">اختار صورة<input type="file" accept="image/*" style="display:none"></label>');
      row.appendChild(bCam); row.appendChild(bShot); row.appendChild(fileLbl);
      var cam = el('<div class="o7cam"><video autoplay muted playsinline></video></div>');
      var preview = el('<div></div>');
      h.appendChild(row); h.appendChild(cam); h.appendChild(preview);
      var card = el('<div class="o7card"></div>');
      h.appendChild(card);
      var imgBlob = null, stream = null, video = cam.querySelector('video');
      function useBlob(b, note) {
        imgBlob = b;
        preview.innerHTML = '';
        var url = '';
        try { url = W.URL.createObjectURL(b); } catch (e) {}
        var img = el('<img style="width:100%;border-radius:14px;display:block;margin:8px 0" alt="صفحة">');
        if (url) img.src = url;
        preview.appendChild(img);
        if (note) preview.appendChild(el('<div class="o7mini">' + esc(note) + '</div>'));
      }
      card.appendChild(el('<b>١) رقم الصفحة</b>'));
      var pr = el('<div class="o7row"></div>');
      var pn = el('<input class="o7in" type="number" min="1" max="604" style="width:110px" value="' + (jget('feat.mushaf.page', 0) || 1) + '">');
      var bGo = el('<button class="o7btn">استخرج آيات الصفحة</button>');
      pr.appendChild(pn); pr.appendChild(bGo);
      card.appendChild(pr);
      var list = el('<div style="margin-top:8px"></div>');
      card.appendChild(list);
      bGo.onclick = function () {
        list.innerHTML = '';
        var arr = ayatOfPage(Number(pn.value));
        if (!arr.length) { list.appendChild(el('<div class="o7hint">مفيش آيات للصفحة دي، اتأكد إن الرقم من ١ لـ ٦٠٤.</div>')); return; }
        list.appendChild(el('<div class="o7mini">' + ar(arr.length) + ' آية في الصفحة، دوس على اللي في الصورة:</div>'));
        arr.forEach(function (x) {
          var r = el('<div role="button" tabindex="0" class="o7item"><div class="o7mini">' + esc(ayahRef(x.s, x.a)) + '</div><div style="line-height:1.9">' + esc(x.t.slice(0, 140)) + (x.t.length > 140 ? '…' : '') + '</div></div>');
          r.onclick = function () { saveShot(Number(pn.value), x.s, x.a, x.t, list); };
          r.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } };
          list.appendChild(r);
        });
      };
      card.appendChild(el('<b style="display:block;margin-top:14px">٢) أو أول كلمة في الصفحة</b>'));
      var wr = el('<div class="o7row"></div>');
      var wi = el('<input class="o7in" placeholder="مثال: قل هو الله" style="flex:1;min-width:140px">');
      var bW = el('<button class="o7btn">دوّر</button>');
      wr.appendChild(wi); wr.appendChild(bW);
      card.appendChild(wr);
      var wres = el('<div style="margin-top:8px"></div>');
      card.appendChild(wres);
      bW.onclick = function () {
        wres.innerHTML = '';
        var q = norm(wi.value).trim();
        if (q.length < 2) { wres.appendChild(el('<div class="o7hint">اكتب كلمتين على الأقل.</div>')); return; }
        var Q = quranIndex() || [], hits = [], i;
        for (i = 0; i < Q.length && hits.length < 8; i++) if (Q[i].n.indexOf(q) >= 0) hits.push(Q[i]);
        if (!hits.length) { wres.appendChild(el('<div class="o7hint">مالقيتش الآية. جرّب كلمة تانية من غير تشكيل.</div>')); return; }
        hits.forEach(function (x) {
          var r = el('<div role="button" tabindex="0" class="o7item"><div class="o7mini">' + esc(ayahRef(x.s, x.a)) + ' · صفحة ' + ar(pageOf(x.s, x.a) || '؟') + '</div><div style="line-height:1.9">' + esc(x.t.slice(0, 120)) + '</div></div>');
          r.onclick = function () { saveShot(pageOf(x.s, x.a), x.s, x.a, x.t, wres); };
          r.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } };
          wres.appendChild(r);
        });
      };
      function saveShot(page, s2, a2, t2, where) {
        var id = uid();
        var meta = jget('feat.scanscan', []);
        meta.unshift({ id: id, ts: Date.now(), page: page || 0, s: s2, a: a2, t: t2, img: !!imgBlob });
        jset('feat.scanscan', meta.slice(0, 60));
        var msg = el('<div class="o7card" style="border:2px solid #25d08c"><b>اتحفظت ✔</b><div class="o7mini">' + esc(ayahRef(s2, a2)) + (imgBlob ? ' مع الصورة.' : ' (من غير صورة).') + '</div></div>');
        where.appendChild(msg);
        if (imgBlob) idbPut('feat.scanscan', 'shots', { id: id, ts: Date.now(), page: page || 0, s: s2, a: a2, t: t2, img: imgBlob }, function (ok2) {
          if (!ok2) where.appendChild(el('<div class="o7mini">الصورة مش اتخزنت على الجهاز ده، بس الآية محفوظة.</div>'));
        });
      }
      bCam.onclick = function () {
        if (stream) { stopStream(stream); stream = null; cam.style.display = 'none'; bCam.className = 'o7btn'; return; }
        if (!hasMedia()) { h.appendChild(el('<div class="o7card"><div class="o7hint">' + esc(mediaErr({ name: 'NotFound' }, 'الكاميرا')) + ' استخدم «اختار صورة» أو اكتب رقم الصفحة تحت.</div></div>')); return; }
        navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 } }, audio: false }).then(function (st) {
          stream = st; video.srcObject = st; try { video.play(); } catch (e) {}
          cam.style.display = 'block'; bCam.className = 'o7btn';
          addCleanup(function () { stopStream(stream); stream = null; });
        }).catch(function (e) { h.appendChild(el('<div class="o7card"><div class="o7hint">' + esc(mediaErr(e, 'الكاميرا')) + ' اكتب رقم الصفحة أو أول كلمة تحت.</div></div>')); });
      };
      bShot.onclick = function () {
        if (!stream) { h.appendChild(el('<div class="o7card"><div class="o7hint">افتح الكاميرا الأول، أو استخدم رقم الصفحة تحت.</div></div>')); return; }
        var w = video.videoWidth || 1080, hgt = video.videoHeight || 1440;
        var c = document.createElement('canvas'); c.width = w; c.height = hgt;
        var g = c.getContext('2d'); g.drawImage(video, 0, 0, w, hgt);
        if (!c.toBlob) { h.appendChild(el('<div class="o7card"><div class="o7hint">الجهاز ده مش بيدعم تصوير الصفحة، استخدم رقم الصفحة.</div></div>')); return; }
        c.toBlob(function (b) {
          stopStream(stream); stream = null; cam.style.display = 'none'; bCam.className = 'o7btn';
          if (!b) { h.appendChild(el('<div class="o7card"><div class="o7hint">الصورة مش اتقفلت، جرّب تاني.</div></div>')); return; }
          useBlob(b, 'دي الصورة اللي اتقفلت، دلوقتي اختار الآية من تحت.');
        }, 'image/jpeg', 0.82);
      };
      var fi = fileLbl.querySelector('input');
      fi.onchange = function () {
        var f = fi.files && fi.files[0];
        if (!f) return;
        useBlob(f, 'الصورة اللي اخترتها، دلوقتي اختار الآية من تحت.');
      };
      addCleanup(function () { stopStream(stream); stream = null; });
    }
    function tabSaved(h) {
      var meta = jget('feat.scanscan', []);
      if (!meta.length) { h.appendChild(el('<div class="o7hint">لسه مفيش صفحات محفوظة.</div>')); return; }
      h.appendChild(el('<div class="o7hint">' + ar(meta.length) + ' صفحة محفوظة.</div>'));
      idbAll('feat.scanscan', 'shots', function (rows) {
        var byId = {};
        (rows || []).forEach(function (r) { byId[r.id] = r; });
        meta.forEach(function (m) {
          var card = el('<div class="o7card"></div>');
          var top = el('<div class="o7rec"></div>');
          var r = byId[m.id];
          if (r && r.img) {
            var im = el('<img class="o7thumb" alt="">');
            try { im.src = W.URL.createObjectURL(r.img); } catch (e) {}
            top.appendChild(im);
          }
          var info = el('<div style="flex:1"></div>');
          info.appendChild(el('<div><b>' + esc(ayahRef(m.s, m.a)) + '</b>' + (m.page ? ' · صفحة ' + ar(m.page) : '') + '</div>'));
          info.appendChild(el('<div class="o7mini">' + esc(String(m.t || '').slice(0, 90)) + '…</div>'));
          top.appendChild(info);
          card.appendChild(top);
          var del = el('<button class="o7btn ghost">امسح</button>');
          del.onclick = function () {
            idbDel('feat.scanscan', 'shots', m.id, function () {
              var arr = jget('feat.scanscan', []).filter(function (x) { return x.id !== m.id; });
              jset('feat.scanscan', arr);
              h.innerHTML = ''; tabSaved(h);
            });
          };
          card.appendChild(del);
          h.appendChild(card);
        });
      });
    }
  }

  /* ================= ٥) تحقق من صورة آية أو حديث ================= */
  function lcsOps(a, b) {
    var n = a.length, m = b.length, i, j;
    var dp = [];
    for (i = 0; i <= n; i++) { dp.push([]); for (j = 0; j <= m; j++) dp[i].push(0); }
    for (i = n - 1; i >= 0; i--) for (j = m - 1; j >= 0; j--) dp[i][j] = (a[i] === b[j]) ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    var ops = [];
    i = 0; j = 0;
    while (i < n && j < m) {
      if (a[i] === b[j]) { ops.push(['=', a[i]]); i++; j++; }
      else if (dp[i + 1][j] >= dp[i][j + 1]) { ops.push(['-', a[i]]); i++; }
      else { ops.push(['+', b[j]]); j++; }
    }
    while (i < n) { ops.push(['-', a[i]]); i++; }
    while (j < m) { ops.push(['+', b[j]]); j++; }
    return ops;
  }
  function overlapScore(userT, refN) {
    var a = toks(userT), b = refN.split(' '), set = {}, hit = 0, i;
    for (i = 0; i < b.length; i++) set[b[i]] = 1;
    for (i = 0; i < a.length; i++) if (set[a[i]]) hit++;
    return a.length ? hit / a.length : 0;
  }
  function nearMatch(userT, refN) {
    var a = toks(userT), b = refN.split(' '), set = {}, hit = 0, i;
    for (i = 0; i < b.length; i++) set[b[i]] = 1;
    for (i = 0; i < a.length; i++) if (set[a[i]]) hit++;
    var cov = a.length ? hit / a.length : 0;
    var ratio = a.length ? b.length / a.length : 99;
    return { cov: cov, ratio: ratio };
  }
  function screenVerify() {
    fscreen('تحقق من آية أو حديث', function (v) {
      tabs(v, [['chk', 'تحقق'], ['hist', 'التحققات']], function (k, h) {
        h.innerHTML = '';
        if (k === 'chk') tabChk(h); else tabHist(h);
      }, 'chk');
    });
    function tabChk(h) {
      h.appendChild(el('<div class="o7hint">اكتب أو الصق النص اللي شفته في الصورة، والتطبيق يقارنه بنص المصحف وبالأحاديث اللي جواه، ويقول لك صح ولا فيه كلام زيادة أو ناقص. (مفيش قراءة حروف من الصورة أوفلاين، فالنص بيتكتب أو يتلصق.)</div>'));
      var fileLbl = el('<label class="o7btn ghost" style="display:inline-block">صورة للنص (اختياري)<input type="file" accept="image/*" style="display:none"></label>');
      var row = el('<div class="o7row"></div>');
      row.appendChild(fileLbl);
      h.appendChild(row);
      var thumb = el('<div></div>');
      h.appendChild(thumb);
      fileLbl.querySelector('input').onchange = function () {
        var f = this.files && this.files[0];
        if (!f) return;
        thumb.innerHTML = '';
        var im = el('<img style="width:100%;border-radius:12px;margin:6px 0" alt="">');
        try { im.src = W.URL.createObjectURL(f); } catch (e) {}
        thumb.appendChild(im);
      };
      var ta = el('<textarea class="o7in" rows="4" placeholder="الصق النص هنا…"></textarea>');
      h.appendChild(ta);
      var b = el('<button class="o7btn">اتأكد من النص</button>');
      h.appendChild(b);
      var out = el('<div style="margin-top:10px"></div>');
      h.appendChild(out);
      function verdict(kind, title, body) {
        var color = kind === 'ok' ? '#25d08c' : kind === 'warn' ? '#f2c14e' : '#f0685f';
        var card = el('<div class="o7card" style="border:2px solid ' + color + '"><div style="font-size:19px;font-weight:800;color:' + color + '">' + esc(title) + '</div></div>');
        if (body) card.appendChild(el('<div class="o7hint" style="margin:8px 0 0">' + esc(body) + '</div>'));
        return card;
      }
      function diffNode(userT, refT) {
        var ops = lcsOps(toks(userT), toks(refT));
        var box = el('<div class="o7big" style="font-size:17px;line-height:2"></div>');
        var missing = [];
        ops.forEach(function (o) {
          if (o[0] === '=') box.appendChild(el('<span class="o7word">' + esc(o[1]) + '</span>'));
          else if (o[0] === '-') box.appendChild(el('<span class="o7word bad">' + esc(o[1]) + '</span>'));
          else missing.push(o[1]);
        });
        var wrap = el('<div></div>');
        wrap.appendChild(el('<div class="o7mini">الكلمات المشطوبة = مش في الأصل. الكلمات الناقصة بتظهر تحت.</div>'));
        wrap.appendChild(box);
        if (missing.length) wrap.appendChild(el('<div class="o7hint">ناقص من الأصل: ' + esc(missing.join(' ')) + '</div>'));
        return wrap;
      }
      function save(q, kind, s, a, pct) {
        var hist = jget('feat.verifyimage', []);
        hist.unshift({ ts: Date.now(), t: q.slice(0, 160), kind: kind, s: s, a: a, pct: pct });
        jset('feat.verifyimage', hist.slice(0, 40));
      }
      function check() {
        out.innerHTML = '';
        var q = norm(ta.value).trim();
        if (q.length < 8) { out.appendChild(verdict('bad', 'النص قصير', 'اكتب على الأقل كلمتين أو تلاتة عشان أقدر أتحقق.')); return; }
        var Q = quranIndex() || [], i, best = null, exact = null;
        for (i = 0; i < Q.length; i++) {
          if (Q[i].n === q) { exact = Q[i]; break; }
          if (!best && Q[i].n.indexOf(q) >= 0) best = Q[i];
        }
        if (exact) {
          var c1 = verdict('ok', 'آية مطابقة للمصحف ✔', ayahRef(exact.s, exact.a) + ' · صفحة ' + ar(pageOf(exact.s, exact.a) || '؟'));
          c1.appendChild(el('<div class="o7big" style="font-size:18px;margin-top:8px">' + esc(exact.t) + '</div>'));
          out.appendChild(c1);
          save(q, 'quran', exact.s, exact.a, 100);
          return;
        }
        if (best) {
          var c2 = verdict('warn', 'النص جزء من آية', 'النص اللي كتبته موجود جوه ' + ayahRef(best.s, best.a) + '، اتأكد إنك ناقل الجملة كلها.');
          c2.appendChild(el('<div class="o7big" style="font-size:18px;margin-top:8px">' + esc(best.t) + '</div>'));
          out.appendChild(c2);
          save(q, 'quran-part', best.s, best.a, 70);
          return;
        }
        var bestO = null, bestOv = 0;
        for (i = 0; i < Q.length; i++) {
          if (Math.abs(Q[i].n.length - q.length) > q.length) continue;
          var nm = nearMatch(q, Q[i].n);
          if (nm.ratio < 0.5 || nm.ratio > 2.5) continue;
          if (nm.cov > bestOv) { bestOv = nm.cov; bestO = Q[i]; }
          if (bestOv > 0.97) break;
        }
        if (bestO && bestOv >= 0.6) {
          var c3 = verdict('warn', 'قريب من آية لكن مش مطابق', 'أقرب آية: ' + ayahRef(bestO.s, bestO.a) + '، نسبة التطابق ' + ar(Math.round(bestOv * 100)) + '٪.');
          c3.appendChild(diffNode(q, bestO.n));
          c3.appendChild(el('<div class="o7big" style="font-size:18px;margin-top:8px">' + esc(bestO.t) + '</div>'));
          out.appendChild(c3);
          save(q, 'quran-near', bestO.s, bestO.a, Math.round(bestOv * 100));
          return;
        }
        var wait = el('<div class="o7card"><div class="o7hint" style="margin:0">مالقيتوش في المصحف، بدوّر في الأحاديث…</div></div>');
        out.appendChild(wait);
        loadHadith(function (H) {
          var bh = null, bhSc = 0, j;
          for (j = 0; j < H.length; j++) if (H[j].n.indexOf(q) >= 0) { bh = H[j]; bhSc = 1; break; }
          if (!bh) {
            for (j = 0; j < H.length; j++) {
              if (Math.abs(H[j].n.length - q.length) > q.length * 2) continue;
              var nm2 = nearMatch(q, H[j].n);
              if (nm2.ratio < 0.5 || nm2.ratio > 3) continue;
              if (nm2.cov > bhSc) { bhSc = nm2.cov; bh = H[j]; }
            }
          }
          if (wait.parentNode) wait.parentNode.removeChild(wait);
          if (bh && bhSc >= 0.85) {
            var c4 = verdict('ok', 'حديث موجود في مصادر التطبيق ✔', (bh.s ? 'المصدر: ' + bh.s : 'من غير رقم مصدر') + (bhSc < 1 ? ' · التطابق ' + ar(Math.round(bhSc * 100)) + '٪' : ''));
            c4.appendChild(el('<div class="o7big" style="font-size:18px;margin-top:8px">' + esc(bh.t) + '</div>'));
            out.appendChild(c4);
            save(q, 'hadith', 0, 0, Math.round(bhSc * 100));
          } else if (bh && bhSc >= 0.6) {
            var c5 = verdict('warn', 'قريب من حديث مش مطابق', 'أقرب نص في المصادر (' + (bh.s || 'بدون مصدر') + ')، نسبة التطابق ' + ar(Math.round(bhSc * 100)) + '٪.');
            c5.appendChild(diffNode(q, bh.n));
            c5.appendChild(el('<div class="o7big" style="font-size:18px;margin-top:8px">' + esc(bh.t) + '</div>'));
            out.appendChild(c5);
            save(q, 'hadith-near', 0, 0, Math.round(bhSc * 100));
          } else {
            out.appendChild(verdict('bad', 'مالقيتوش في مصادر التطبيق', 'النص ده مش موجود لا في المصحف ولا في الأحاديث اللي جوه التطبيق. متشاركوش على إنه آية أو حديث لحد ما تتأكد من مصدر موثوق.'));
            save(q, 'none', 0, 0, 0);
          }
        });
      }
      b.onclick = check;
    }
    function tabHist(h) {
      var hist = jget('feat.verifyimage', []);
      if (!hist.length) { h.appendChild(el('<div class="o7hint">لسه مفيش تحققات.</div>')); return; }
      var lbl = { 'quran': 'آية مطابقة', 'quran-part': 'جزء من آية', 'quran-near': 'قريب من آية', 'hadith': 'حديث موجود', 'hadith-near': 'قريب من حديث', 'none': 'مالقيتوش' };
      hist.forEach(function (x) {
        var color = (x.kind === 'quran' || x.kind === 'hadith') ? '#25d08c' : x.kind === 'none' ? '#f0685f' : '#f2c14e';
        h.appendChild(el('<div class="o7card"><div class="o7stat"><span style="max-width:65%">' + esc(String(x.t || '').slice(0, 70)) + '</span><b style="color:' + color + '">' + esc(lbl[x.kind] || x.kind) + '</b></div><div class="o7mini">' + esc(nowTxt()) + (x.s ? ' · ' + esc(ayahRef(x.s, x.a)) : '') + '</div></div>'));
      });
      var clr = el('<button class="o7btn ghost">امسح السجل</button>');
      clr.onclick = function () { jset('feat.verifyimage', []); h.innerHTML = ''; tabHist(h); };
      h.appendChild(clr);
    }
  }

  /* ================= ٦) اسألني — شات من محتوى التطبيق ================= */
  var IDX = null, IDX_PROG = 0, IDX_WAIT = [];
  function docOK(a, q) {
    var t = String(a || '').trim();
    if (t.length < 30) return false;
    if (/^سورة\s.+\s—\sالآية/.test(t)) return false;
    if (String(q || '').indexOf('أي آية تدل') === 0) return false;
    return true;
  }
  /* بناء الفهرس على مراحل — من غير أي حلقة طويلة على المين-ثريد.
     على موبايل ٣ جيجا الحلقة الواحدة الطويلة بتجمّد الشاشة، فبنشتغل دفعات
     صغيرة وبنطلع للمستخدم نسبة التقدّم. */
  var IDX_STATE = { phase: '', done: 0, total: 0 };
  function idxStatus(cb) { IDX_STAT_CB = cb || null; }
  var IDX_STAT_CB = null;
  function idxReport() {
    if (!IDX_STAT_CB) return;
    try { IDX_STAT_CB(IDX_STATE); } catch (e) {}
  }

  function buildIdx(cb) {
    if (IDX) { if (cb) cb(); return; }
    if (cb) IDX_WAIT.push(cb);
    if (IDX_PROG) return;
    IDX_PROG = 1;
    IDX = [];

    var K = W.MCQ_K || {};
    var kinds = Object.keys(K);
    var ki = 0, ri = 0, added = 0;
    var CAP = 16000;              /* سقف الذاكرة: ١٦ ألف مصدر كفاية للبحث */
    IDX_STATE = { phase: 'الأسئلة', done: 0, total: kinds.length };
    idxReport();

    /* ---------- مرحلة ١: بنك الأسئلة، دفعات ٤٠٠ صف ---------- */
    function collectBank() {
      var budget = 400;
      while (budget-- > 0) {
        if (added >= CAP) { collectShort(); return; }
        if (ki >= kinds.length) { collectShort(); return; }
        var o = K[kinds[ki]];
        if (!o || !o.s || !o.r) { ki++; ri = 0; continue; }
        if (ri >= o.r.length) { ki++; ri = 0; continue; }
        var S = o.s, r = o.r[ri++];
        if (!r) continue;
        var qq = S[r[1]] || '', aa = S[r[2]] || '';
        if (!aa) continue;
        if (!docOK(fixRef(aa), fixRef(qq))) continue;
        IDX.push({
          d: { q: fixRef(qq), a: fixRef(aa),
               src: fixRef((r[6] >= 0 ? S[r[6]] : '') || ''),
               ex: fixRef((r[4] >= 0 ? S[r[4]] : '') || ''), wt: 3 },
          t: null, q: null, wt: 3
        });
        added++;
      }
      IDX_STATE.done = ki;
      idxReport();
      setTimeout(collectBank, 0);
    }

    /* ---------- مرحلة ٢: الملخصات والقصص ---------- */
    function collectShort() {
      IDX_STATE = { phase: 'الملخصات والقصص', done: 0, total: 2 };
      idxReport();
      var SH = W.SHORT_K || {}, k;
      var n = 0;
      for (k in SH) {
        if (!SH.hasOwnProperty(k)) continue;
        if (added >= CAP) break;
        if (!docOK(SH[k], k)) continue;
        IDX.push({ d: { q: k, a: String(SH[k] || ''), src: 'ملخصات التطبيق', ex: '', wt: 2.5 }, t: null, q: null, wt: 2.5 });
        added++;
        if (++n % 500 === 0) idxReport();
      }
      IDX_STATE.done = 1;
      idxReport();
      setTimeout(collectStories, 0);
    }

    function collectStories() {
      var QA = W.QASAS || [], i = 0;
      (function step() {
        var budget = 40;
        while (budget-- > 0 && i < QA.length) {
          var body = String(QA[i].body || '');
          i++;
          if (body.length < 200) continue;
          if (added >= CAP) { i = QA.length; break; }
          IDX.push({ d: { q: String(QA[i - 1].title || ''), a: body, src: 'قصص', ex: '', wt: 1.2 }, t: null, q: null, wt: 1.2 });
          added++;
        }
        IDX_STATE.done = 2;
        idxReport();
        if (i < QA.length) setTimeout(step, 0); else indexStep();
      })();
    }

    /* ---------- مرحلة ٣: تجهيز نص البحث، دفعات ٦٠٠ ---------- */
    var at = 0;
    function indexStep() {
      IDX_STATE = { phase: 'تجهيز البحث', done: 0, total: IDX.length };
      idxReport();
      var end = Math.min(IDX.length, at + 600);
      for (; at < end; at++) {
        var e = IDX[at];
        e.t = norm(e.d.q + ' ' + e.d.a);
        e.q = norm(e.d.q);
      }
      IDX_STATE.done = at;
      idxReport();
      if (at < IDX.length) { setTimeout(indexStep, 0); return; }
      IDX_PROG = 2;
      IDX_STATE = { phase: 'جاهز', done: IDX.length, total: IDX.length };
      idxReport();
      var w = IDX_WAIT; IDX_WAIT = [];
      w.forEach(function (f) { try { f(); } catch (e) {} });
    }

    setTimeout(collectBank, 0);
  }

  function searchIdx(query, n) {
    if (!IDX) return [];
    var ks = keywords(query).slice(0, 10), qn = norm(query), i, j;
    if (!ks.length) return [];
    var N = IDX.length, df = [], cand = [];
    for (j = 0; j < ks.length; j++) df.push(0);
    for (i = 0; i < N; i++) {
      var e = IDX[i], t = e.t, mask = 0, any = false;
      for (j = 0; j < ks.length; j++) if (t.indexOf(ks[j]) >= 0) { mask |= (1 << j); df[j]++; any = true; }
      if (any) cand.push([mask, i]);
    }
    if (!cand.length) return [];
    var idf = [], tot = 0;
    for (j = 0; j < ks.length; j++) { var v = Math.log((N + 1) / (df[j] + 1)) + 1; idf.push(v); tot += v; }
    var scored = [];
    for (i = 0; i < cand.length; i++) {
      var mask2 = cand[i][0], idx = cand[i][1], w = 0, cnt = 0;
      for (j = 0; j < ks.length; j++) if (mask2 & (1 << j)) { w += idf[j]; cnt++; }
      var cov = w / tot;
      if (cov < 0.5) continue;
      var s2 = cov * (1 + 0.12 * (cnt - 1)) * ((IDX[idx].wt || 2) / 3);
      if (qn.length > 6 && IDX[idx].t.indexOf(qn) >= 0) s2 += 0.6;
      IDX[idx].d.cov = cov;
      scored.push([s2, idx]);
    }
    if (!scored.length) return [];
    scored.sort(function (a, b) { return b[0] - a[0]; });
    var top = scored.slice(0, Math.max(6, n || 3));
    if (top.length > 1) {
      var bestI = 0, i2, a0 = IDX[top[0][1]].d.a || '';
      for (i2 = 1; i2 < top.length; i2++) {
        var cand2 = IDX[top[i2][1]].d, ca = cand2.a || '';
        if (top[i2][0] >= top[bestI][0] * 0.85 && ca.length > Math.max(60, a0.length * 1.5) && ca.length < 700) { bestI = i2; a0 = ca; }
      }
      if (bestI > 0) { var row = top.splice(bestI, 1)[0]; top.unshift(row); }
    }
    return top.slice(0, n || 3).map(function (r) { return IDX[r[1]].d; });
  }
  function screenChat() {
    fscreen('اسألني', function (v) {
      var hist = jget('feat.aichat', []);
      v.appendChild(el('<div class="o7hint">شات ديني من محتوى التطبيق نفسه، أوفلاين ١٠٠٪. بيدور في كل كروت وملخصات وقصص التطبيق، ويرجع لك الإجابة ومصدرها.</div>'));
      var box = el('<div id="o7chat" style="min-height:180px"></div>');
      v.appendChild(box);
      var status = el('<div class="o7mini" style="margin:4px 0">بجهز المحتوى…</div>');
      v.appendChild(status);
      var chips = el('<div style="margin:8px 0"></div>');
      ['إيه أركان الإسلام؟', 'مين أول نبي؟', 'حكم صلاة الجماعة', 'فضل قراءة القرآن', 'إيه أسماء الله الحسنى؟'].forEach(function (q) {
        var c = el('<span role="button" tabindex="0" class="o7chip">' + esc(q) + '</span>');
        c.onclick = function () { send(q); };
        c.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } };
        chips.appendChild(c);
      });
      v.appendChild(chips);
      var row = el('<div class="o7row" style="position:sticky;bottom:0"></div>');
      var inp = el('<input class="o7in" placeholder="اكتب سؤالك…" style="flex:1;min-width:150px">');
      var b = el('<button class="o7btn">ابعت</button>');
      row.appendChild(inp); row.appendChild(b);
      v.appendChild(row);
      function bubble(txt, me, src) {
        var m = el('<div class="o7msg ' + (me ? 'me' : 'ai') + '"></div>');
        m.appendChild(document.createTextNode(txt));
        if (src) m.appendChild(el('<span class="src">' + esc(src) + '</span>'));
        box.appendChild(m);
        try { v.scrollTop = v.scrollHeight; } catch (e) {}
        return m;
      }
      (hist || []).slice(-12).forEach(function (m) { bubble(m.t, m.me, m.src); });
      status.textContent = 'اكتب سؤالك — البحث بيجهز أول ما تسأل (من غير ما يعلّق الشاشة).';
      idxStatus(function (st) {
        if (st.phase === 'جاهز') { status.textContent = 'جاهز — ' + ar(st.total) + ' مصدر من محتوى التطبيق.'; return; }
        status.textContent = 'بجهز ' + st.phase + ' — ' + ar(st.done) + ' من ' + ar(st.total) + '…';
      });
      function answer(q) {
        var n = norm(q);
        if (/^(السلام|سلام|اهلا|هاي|ازيك)/.test(n)) return { t: 'وعليكم السلام ورحمة الله، اسألني في أي حاجة دينية والتطبيق بيجاوب من محتواه.', s: '' };
        if (/(شكرا|جزاك|تسلم)/.test(n)) return { t: 'وإياك. لو عندك سؤال تاني أنا هنا.', s: '' };
        if (/(مين انت|انت مين|بتعمل ايه)/.test(n)) return { t: 'أنا شات جوه التطبيق، بجاوب من الكروت والملخصات والقصص اللي في نور الإيمان، من غير نت.', s: '' };
        var r = searchIdx(q, 3);
        if (!r.length) return { t: 'مالقيتش إجابة في محتوى التطبيق للسؤال ده. جرّب كلمات تانية (اسم، حكم، قصة)، أو افتح قسم الأسئلة والتفاصيل.', s: '' };
        var top = r[0], extra = '';
        if (top.ex && top.ex.length < 220) extra = '\n\nالدليل: ' + top.ex;
        var ansTxt = top.a.length > 600 ? top.a.slice(0, 600) + '…' : top.a;
        var head = (typeof top.cov === 'number' && top.cov < 0.72) ? 'أقرب حاجة في المحتوى:\n' : '';
        var matched = top.q ? '\n\nسؤال مطابق: ' + top.q : '';
        var rel = r.slice(1).map(function (x) { return '• ' + x.q; }).join('\n');
        return { t: head + ansTxt + extra + matched + (rel ? '\n\nأسئلة قريبة:\n' + rel : ''), s: top.src || 'من محتوى التطبيق' };
      }
      function send(force) {
        var q = (typeof force === 'string') ? force : String(inp.value || '').trim();
        if (!q) return;
        inp.value = '';
        bubble(q, true);
        var h2 = jget('feat.aichat', []);
        h2.push({ t: q, me: 1 });
        jset('feat.aichat', h2.slice(-40));
        var wait = bubble('…', false);
        function go() {
          var a = answer(q);
          if (wait.parentNode) wait.parentNode.removeChild(wait);
          bubble(a.t, false, a.s);
          var h3 = jget('feat.aichat', []);
          h3.push({ t: a.t, me: 0, src: a.s });
          jset('feat.aichat', h3.slice(-40));
        }
        if (IDX) go(); else buildIdx(go);
      }
      b.onclick = function () { send(); };
      inp.onkeydown = function (e) { if (e && e.keyCode === 13) { send(); } };
    });
  }

  /* ================= ٧) تسجيل قراءة الطفل ================= */
  function screenVoiceRec() {
    var native = !!(W.Noor && typeof W.Noor.startRec === 'function');
    fscreen('تسجيل قراءة الطفل', function (v) {
      var cfg = jget('feat.voicerec', { name: '', list: [] });
      if (!cfg.list) cfg.list = [];
      if (!cfg.imported) {
        var old = jget('feat.recs', []);
        if (old && old.length) {
          old.forEach(function (o, i) {
            cfg.list.push({ id: 'legacy' + i, name: 'تسجيل قديم', dur: o.s || 0, when: new Date(o.t || Date.now()).toLocaleDateString('ar-EG'), ts: o.t || Date.now(), native: o.n });
          });
        }
        cfg.imported = 1;
        jset('feat.voicerec', cfg);
      }
      v.appendChild(el('<div class="o7hint">سجّل قراءة الطفل، واسمه، والتاريخ. التسجيلات بتتخزن في التطبيق وبتتسمع في أي وقت، أوفلاين بالكامل.</div>'));
      var nameIn = el('<input class="o7in" placeholder="اسم الطفل (اختياري)" value="' + esc(cfg.name || '') + '">');
      nameIn.onchange = function () { var c = jget('feat.voicerec', { list: [] }); c.name = nameIn.value; jset('feat.voicerec', c); };
      v.appendChild(nameIn);
      var ctl = el('<div class="o7row" style="margin-top:10px"></div>');
      var bRec = el('<button class="o7btn">سجّل</button>');
      var timer = el('<span class="o7mini">٠٠:٠٠</span>');
      ctl.appendChild(bRec); ctl.appendChild(timer);
      v.appendChild(ctl);
      var lvl = el('<div class="o7bar"><i></i></div>');
      v.appendChild(lvl);
      var list = el('<div style="margin-top:12px"></div>');
      v.appendChild(list);
      var rec = null, tick = 0, t0 = 0, nativeName = '';
      function fmtDur(s) { return pad2(Math.floor(s / 60)) + ':' + pad2(Math.round(s % 60)); }
      function playNative(name) {
        try { if (W.Noor && typeof W.Noor.playFile === 'function') { W.Noor.playFile(name); return true; } } catch (e) {}
        return false;
      }
      function drawList() {
        list.innerHTML = '';
        cfg = jget('feat.voicerec', { name: '', list: [] });
        if (!cfg.list) cfg.list = [];
        if (!cfg.list.length) { list.appendChild(el('<div class="o7hint">لسه مفيش تسجيلات. دوس «سجّل».</div>')); return; }
        idbAll('feat.voicerec', 'recs', function (rows) {
          var byId = {};
          (rows || []).forEach(function (r) { byId[r.id] = r; });
          var arr = cfg.list.slice().sort(function (a, b) { return b.ts - a.ts; });
          if (!arr.length) return;
          list.appendChild(el('<div class="o7mini">' + ar(arr.length) + ' تسجيل محفوظ</div>'));
          arr.forEach(function (m) {
            var card = el('<div class="o7card"></div>');
            card.appendChild(el('<div class="o7stat"><span>' + esc(m.name || 'تسجيل') + '</span><b>' + esc(fmtDur(m.dur || 0)) + '</b></div>'));
            card.appendChild(el('<div class="o7mini">' + esc(m.when || '') + '</div>'));
            if (m.native) {
              var pl = el('<button class="o7btn ghost">اسمعه</button>');
              pl.onclick = function () {
                if (!playNative(m.native)) card.appendChild(el('<div class="o7mini">التسجيل ده اتسجل بالنسخة القديمة من التطبيق ومش قادر أفتحه هنا.</div>'));
              };
              card.appendChild(pl);
            } else {
              var r = byId[m.id];
              if (r && r.blob) {
                var au = el('<audio controls style="width:100%;margin-top:8px"></audio>');
                try { au.src = W.URL.createObjectURL(r.blob); } catch (e) {}
                card.appendChild(au);
                var exp = el('<button class="o7btn ghost">صدّر الملف</button>');
                exp.onclick = function () {
                  try {
                    var a = document.createElement('a');
                    a.href = W.URL.createObjectURL(r.blob);
                    a.download = (m.name || 'recording') + '.webm';
                    document.body.appendChild(a); a.click();
                    setTimeout(function () { document.body.removeChild(a); }, 800);
                  } catch (e) { card.appendChild(el('<div class="o7mini">التصدير مش متاح على الجهاز ده.</div>')); }
                };
                card.appendChild(exp);
              } else {
                card.appendChild(el('<div class="o7mini">الصوت مش موجود على الجهاز (اتمسح أو التخزين مش متاح).</div>'));
              }
            }
            var ren = el('<button class="o7btn ghost">غيّر الاسم</button>');
            ren.onclick = function () {
              var nn = W.prompt ? W.prompt('اسم التسجيل', m.name || '') : null;
              if (nn === null || nn === undefined) return;
              m.name = String(nn);
              var arr2 = jget('feat.voicerec', { list: [] });
              arr2.list = (arr2.list || []).map(function (x) { return x.id === m.id ? m : x; });
              jset('feat.voicerec', arr2);
              drawList();
            };
            card.appendChild(ren);
            var del = el('<button class="o7btn ghost">امسح</button>');
            del.onclick = function () {
              function done() {
                var arr3 = jget('feat.voicerec', { list: [] });
                arr3.list = (arr3.list || []).filter(function (x) { return x.id !== m.id; });
                jset('feat.voicerec', arr3);
                drawList();
              }
              if (m.native) { done(); return; }
              idbDel('feat.voicerec', 'recs', m.id, done);
            };
            card.appendChild(del);
            list.appendChild(card);
          });
        });
      }
      function saveMeta(entry) {
        var cur = jget('feat.voicerec', { name: '', list: [] });
        cur.list = cur.list || [];
        cur.list.push(entry);
        jset('feat.voicerec', cur);
        drawList();
      }
      function stopRec() {
        if (rec && rec.native) { try { W.Noor.stopRec(); } catch (e) {} rec = null; }
        else if (rec) { try { rec.stop(); } catch (e) {} rec = null; }
        if (tick) { clearInterval(tick); tick = 0; }
        lvl.querySelector('i').style.width = '0%';
        bRec.textContent = 'سجّل';
      }
      addCleanup(stopRec);
      bRec.onclick = function () {
        if (rec) { stopRec(); return; }
        var nmBase = (nameIn.value ? nameIn.value + ' — ' : '') + 'قراءة ' + nowTxt();
        t0 = Date.now();
        if (native) {
          nativeName = 'rec-' + Date.now() + '.m4a';
          var ok = false;
          try { ok = W.Noor.startRec(nativeName); } catch (e) { ok = false; }
          if (!ok) {
            list.appendChild(el('<div class="o7card"><div class="o7hint">محتاج إذن المايك. لو رفضت الإذن من إعدادات الموبايل، فعّله وجرّب تاني.</div></div>'));
            return;
          }
          rec = { native: true };
          bRec.textContent = 'وقّف';
          tick = setInterval(function () {
            var s = (Date.now() - t0) / 1000;
            timer.textContent = fmtDur(s);
            lvl.querySelector('i').style.width = (Math.sin(s * 6) * 20 + 30) + '%';
          }, 300);
          return;
        }
        bRec.textContent = 'وقّف';
        rec = startRec({
          onLevel: function (rms, ms) {
            lvl.querySelector('i').style.width = Math.min(100, Math.round(rms * 320)) + '%';
            timer.textContent = fmtDur(ms / 1000);
          },
          onStop: function (r) {
            rec = null; bRec.textContent = 'سجّل'; lvl.querySelector('i').style.width = '0%';
            var dur = Math.round((r.dur || (Date.now() - t0)) / 100) / 10;
            if (!r.blob) { list.appendChild(el('<div class="o7hint">التسجيل مش اتخزن على الجهاز ده.</div>')); return; }
            var id = uid();
            idbPut('feat.voicerec', 'recs', { id: id, blob: r.blob, mime: r.blob.type || 'audio/webm' }, function (ok2) {
              saveMeta({ id: id, name: nmBase, dur: dur, when: nowTxt(), ts: Date.now() });
              if (!ok2) list.appendChild(el('<div class="o7hint">الصوت مش اتخزن (مساحة أو صلاحيات)، بس التسجيل اشتغل.</div>'));
            });
          },
          onError: function (e) {
            rec = null; bRec.textContent = 'سجّل';
            list.appendChild(el('<div class="o7card"><div class="o7hint">' + esc(mediaErr(e, 'المايك')) + '</div></div>'));
          }
        });
      };
      /* وقف التسجيل بالبريدج لما المستخدم يقفل الشاشة */
      addCleanup(function () {
        if (rec && rec.native && nativeName) {
          try { W.Noor.stopRec(); } catch (e) {}
          var dur = Math.round((Date.now() - t0) / 100) / 10;
          saveMeta({ id: uid(), name: (nameIn.value ? nameIn.value + ' — ' : '') + 'قراءة ' + nowTxt(), dur: dur, when: nowTxt(), ts: Date.now(), native: nativeName });
        }
      });
      drawList();
    });
  }

  /* ================= التسجيل في المميزات ================= */
  var LIST = [
    { key: 'qibla', title: 'اتجاه القبلة', sub: 'بوصلة وكاميرا بدون نت', run: function () { screenQibla(); } },
    { key: 'tajweedmic', title: 'تدريب التجويد', sub: 'أحكام القرآن والمايك', run: function () { screenTajweed(); } },
    { key: 'recitationcheck', title: 'سمعني', sub: 'تصحيح التسميع بالصوت', run: function () { screenSami(); } },
    { key: 'scanscan', title: 'صوّر صفحة واستخرج الآية', sub: 'كاميرا ونص المصحف', run: function () { screenScan(); } },
    { key: 'verifyimage', title: 'تحقق من آية أو حديث', sub: 'قارن النص بمصادر التطبيق', run: function () { screenVerify(); } },
    { key: 'aichat', title: 'اسألني', sub: 'شات ديني من محتوى التطبيق', run: function () { screenChat(); } },
    { key: 'voicerec', title: 'تسجيل قراءة الطفل', sub: 'سجّل قراءته واحفظها واسمعها', run: function () { screenVoiceRec(); } }
  ];
  function reg() {
    var F = W.__FT_FEATURES;
    if (!F || !F.push) return false;
    if (W.__OFF7_REG) return true;
    W.__OFF7_REG = 1;
    for (var i = 0; i < LIST.length; i++) {
      var k = LIST[i].key, hit = null;
      for (var j = 0; j < F.length; j++) if (F[j] && F[j].key === k) { hit = F[j]; break; }
      if (hit) { hit.title = LIST[i].title; hit.sub = LIST[i].sub; hit.run = LIST[i].run; }
      else F.push(LIST[i]);
    }
    try { W.__FT_ALL = F.slice(); } catch (e) {}
    try {
      var g = document.getElementById('ftgrid');
      if (g) LIST.forEach(function (f) {
        if (g.querySelector('[data-ft="' + f.key + '"]')) return;
        var t = el('<div role="button" tabindex="0" class="tile" data-ft="' + f.key + '">' + esc(f.title) + '<small>' + esc(f.sub) + '</small></div>');
        t.onclick = function () { try { W.__FT_OPEN(f.key); } catch (e) {} };
        t.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } };
        g.appendChild(t);
      });
    } catch (e) {}
    return true;
  }
  if (!reg()) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', reg);
    W.addEventListener('load', reg);
  }
})();
