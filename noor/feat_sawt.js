/* حزمة الصوت: أوضاع الصوت حسب المكان + المشغل بمؤقت النوم + أذكار بصوت بشري
   ملف مستقل، ما بيعدّلش feat.js. بيتسجل في نفس مصفوفة المميزات اللي الهارنس بيقراها. */
(function () {
  'use strict';
  var W = window;
  if (W.__SAWT__) return;
  W.__SAWT__ = 1;

  /* ---------- الإعدادات ---------- */
  var CFG = W.SAWT_CFG || {
    الأوضاع: [
      { المعرف: 'البيت', الاسم: 'البيت', الإشعار: 'هادي', الاهتزاز: 1, الأذان: 'أذان كامل', الألعاب: 1, الاقتراح: 'أذكار الصباح والمساء', تلقائي: 0, الصوت: 70 },
      { المعرف: 'الشغل', الاسم: 'الشغل', الإشعار: 'اهتزاز بس', الاهتزاز: 1, الأذان: 'نغمة قصيرة', الألعاب: 0, الاقتراح: '', تلقائي: 0, الصوت: 30 },
      { المعرف: 'المسجد', الاسم: 'المسجد', الإشعار: 'صامت', الاهتزاز: 0, الأذان: 'صامت', الألعاب: 0, الاقتراح: 'الأذكار بعد السلام من الصلاة', تلقائي: 0, الصوت: 0 },
      { المعرف: 'المواصلات', الاسم: 'المواصلات', الإشعار: 'عالي', الاهتزاز: 1, الأذان: 'أذان كامل', الألعاب: 1, الاقتراح: '', تلقائي: 0, الصوت: 90 },
      { المعرف: 'بره', الاسم: 'بره', الإشعار: 'متوسط', الاهتزاز: 1, الأذان: 'أذان كامل', الألعاب: 1, الاقتراح: '', تلقائي: 0, الصوت: 60 },
      { المعرف: 'النوم', الاسم: 'النوم', الإشعار: 'صامت', الاهتزاز: 0, الأذان: 'صامت', الألعاب: 0, الاقتراح: 'أذكار النوم', تلقائي: 0, الصوت: 40, مؤقت: 15 }
    ],
    الجودات: [
      { المعرف: 'توفير', الاسم: 'توفير', ميجا_في_الدقيقة: 0.17 },
      { المعرف: 'متوسط', الاسم: 'متوسط', ميجا_في_الدقيقة: 0.34 },
      { المعرف: 'عالي', الاسم: 'عالي', ميجا_في_الدقيقة: 0.69 }
    ],
    الضبط: { نصف_القطر: 150, أقل_مسافة: 60, عمر_أقصى: 30, فحص_كل: 5, أقصى_فحوص: 10 },
    المشغل: { مؤقتات: [5, 10, 15, 20, 30, 45, 60], تخفيت: 30, سرعات: [0.75, 1, 1.25, 1.5], إيقاف_بطارية: 15 }
  };
  W.SAWT_CFG = CFG;

  /* ---------- أدوات ---------- */
  function el(h) { var d = document.createElement('div'); d.innerHTML = String(h).trim(); return d.firstChild; }
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ar(n) { try { return Number(n).toLocaleString('ar-EG'); } catch (e) { return String(n); } }
  function jget(k, d) { try { var v = W.localStorage.getItem(k); return (v === null || v === undefined) ? d : JSON.parse(v); } catch (e) { return d; } }
  function jset(k, v) { try { W.localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function modeById(id) { for (var i = 0; i < CFG.الأوضاع.length; i++) if (CFG.الأوضاع[i].المعرف === id) return CFG.الأوضاع[i]; return null; }
  function qById(id) { for (var i = 0; i < CFG.الجودات.length; i++) if (CFG.الجودات[i].المعرف === id) return CFG.الجودات[i]; return CFG.الجودات[0]; }
  function حال() { return jget('feat.sawt', { الوضع: 'بره', باليد: 0, الأماكن: [], جودة: 'توفير' }); }
  function خزّن(s) { jset('feat.sawt', s); }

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

  /* ---------- المسافة بين مكانين ---------- */
  function مسافة(a, b) {
    var R = 6371000, rad = Math.PI / 180;
    var dLa = (b.خط_العرض - a.خط_العرض) * rad, dLo = (b.خط_الطول - a.خط_الطول) * rad;
    var la1 = a.خط_العرض * rad, la2 = b.خط_العرض * rad;
    var h = Math.sin(dLa / 2) * Math.sin(dLa / 2) + Math.cos(la1) * Math.cos(la2) * Math.sin(dLo / 2) * Math.sin(dLo / 2);
    return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
  }
  function أقرب_مكان(s, هنا) {
    var best = null, bd = 1e12;
    (s.الأماكن || []).forEach(function (p) {
      if (p.خط_العرض === null || p.خط_العرض === undefined) return;
      var d = مسافة(p, هنا);
      if (d <= (p.نصف_القطر || CFG.الضبط.نصف_القطر) && d < bd) { bd = d; best = { مكان: p, بعد: d }; }
    });
    return best;
  }

  /* ---------- قراءة المكان ---------- */
  function اقرأ_مكاني(cb) {
    try {
      if (W.Droid && typeof W.Droid.placeNow === 'function') {
        var o = null;
        try { o = JSON.parse(W.Droid.placeNow() || 'null'); } catch (e) { o = null; }
        if (o && o.lat) return cb({ خط_العرض: o.lat, خط_الطول: o.lng, دقة: o.acc || 0, عمر: o.age || 0 });
      }
      if (!navigator.geolocation) return cb(null, 'الموبايل مش بيسمح بقراءة المكان.');
      navigator.geolocation.getCurrentPosition(function (p) {
        cb({ خط_العرض: p.coords.latitude, خط_الطول: p.coords.longitude, دقة: Math.round(p.coords.accuracy || 0), عمر: 0 });
      }, function (e) {
        cb(null, (e && e.code === 1) ? 'المكان مقفول من إعدادات الموبايل. افتحه وأنا أقراه تاني.' : 'مش قادر أقرا المكان دلوقتي.');
      }, { enableHighAccuracy: false, timeout: 8000, maximumAge: 300000 });
    } catch (e) { cb(null, 'حصل خطأ في قراءة المكان.'); }
  }

  function طبّق_المكان(هنا) {
    var s = حال();
    s.آخر_مكان = { الاسم: 'مكان مقروء', عمر: 0 };
    var near = أقرب_مكان(s, هنا);
    if (near) { s.الوضع = near.مكان.الوضع; s.باليد = 0; s.آخر_مكان.الاسم = near.مكان.الاسم; s.آخر_مكان.بعد = Math.round(near.بعد); }
    else { s.الوضع = 'بره'; s.باليد = 0; s.آخر_مكان.الاسم = 'بره'; }
    خزّن(s);
    return s;
  }

  /* ---------- شاشة الوضع الواحد ---------- */
  function شاشة_وضع(m) {
    screen('وضع ' + m.الاسم, function (v) {
      v.innerHTML = '';
      v.appendChild(el('<div class="fthint">دوس على أي سطر يغيّر القيمة. التغيير بيتحفظ على طول.</div>'));
      var rows = [
        ['صوت الإشعار', 'الإشعار', ['هادي', 'متوسط', 'عالي', 'اهتزاز بس', 'صامت']],
        ['الاهتزاز', 'الاهتزاز', [1, 0], ['مفتوح', 'مقفول']],
        ['نغمة الأذان', 'الأذان', ['أذان كامل', 'نغمة قصيرة', 'صامت']],
        ['صوت الألعاب جوّه التطبيق', 'الألعاب', [1, 0], ['بصوت', 'من غير صوت']],
        ['الذكر اللي يتقترح', 'الاقتراح', ['', 'أذكار الصباح والمساء', 'أذكار النوم', 'الأذكار بعد السلام من الصلاة', 'الرقية الشرعية']],
        ['يشغّل لوحده', 'تلقائي', [0, 1], ['لأ', 'أيوه']]
      ];
      rows.forEach(function (r) {
        var val = m[r[1]];
        var txt = (r[3] && r[3].length) ? r[3][(r[2].indexOf(val) < 0 ? 0 : r[2].indexOf(val))] : (val ? 'أيوه' : 'لأ');
        var row = el('<div role="button" tabindex="0" class="ftrow"><span class="t">' + esc(r[0]) + '</span><span class="c">' + esc(txt) + '</span></div>');
        row.onclick = function () {
          var i = r[2].indexOf(m[r[1]]);
          m[r[1]] = r[2][(i + 1) % r[2].length];
          شاشة_وضع(m);
        };
        row.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } };
        v.appendChild(row);
      });
      var m2 = modeById(m.المعرف);
      if (m2) {
        var use = el('<button class="ftbtn">استخدم الوضع ده دلوقتي</button>');
        use.onclick = function () { var s = حال(); s.الوضع = m.المعرف; s.باليد = 1; خزّن(s); شاشة_الأوضاع(); };
        v.appendChild(use);
      }
      if (m.الاقتراح) {
        var go = el('<button class="ftbtn ghost">شغّل ' + esc(m.الاقتراح) + '</button>');
        go.onclick = function () { فتح_مشغل(m.الاقتراح); };
        v.appendChild(go);
      }
      v.appendChild(el('<div class="fthint">الوضع ده بيأثر على صوت التطبيق ونغمات إشعاراته. صوت الموبايل نفسه بيتظبط من زراير الموبايل.</div>'));
    });
  }

  /* ---------- شاشة الأوضاع ---------- */
  function شاشة_الأوضاع() {
    screen('أوضاع الصوت', function (v) {
      v.innerHTML = '';
      var s = حال();
      var m = modeById(s.الوضع) || CFG.الأوضاع[4];
      v.appendChild(el('<div class="ftpill">الوضع الحالي: ' + esc(m.الاسم) + '</div>'));
      var src = s.باليد ? 'محدد باليد.' : 'بيتغيّر لوحده على حسب المكان.';
      if (s.آخر_مكان && s.آخر_مكان.الاسم) src += ' آخر مكان: ' + esc(s.آخر_مكان.الاسم) + (s.آخر_مكان.عمر ? ' قبل ' + ar(s.آخر_مكان.عمر) + ' دقيقة' : '') + '.';
      v.appendChild(el('<div class="fthint">' + src + '</div>'));

      if (m.الاقتراح && !s.باليد) {
        var sug = el('<div class="ftcard"><div class="ftq">انت في ' + esc(m.الاسم) + '</div><div class="fta">تحب أشغّل ' + esc(m.الاقتراح) + '؟</div></div>');
        var b = el('<button class="ftbtn">شغّله</button>');
        b.onclick = function () { فتح_مشغل(m.الاقتراح); };
        sug.appendChild(b);
        v.appendChild(sug);
      }

      CFG.الأوضاع.forEach(function (x) {
        var r = el('<div role="button" tabindex="0" class="ftrow"><span class="t">' + esc(x.الاسم) + (x.المعرف === s.الوضع ? ' ✔' : '') + '</span><span class="c">' + esc(x.الإشعار) + '</span></div>');
        r.onclick = function () { شاشة_وضع(x); };
        r.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } };
        v.appendChild(r);
      });

      v.appendChild(el('<div class="ftpill">أماكني</div>'));
      var places = s.الأماكن || [];
      if (!places.length) v.appendChild(el('<div class="fthint">مفيش مكان محفوظ. دوس «حدّد مكاني» وأنا أحفظ المكان ده وأربطه بالوضع اللي انت فيه.</div>'));
      places.forEach(function (p) {
        var r = el('<div role="button" tabindex="0" class="ftrow"><span class="t">' + esc(p.الاسم) + '</span><span class="c">' + esc(p.الوضع) + ' · ' + ar(p.نصف_القطر || CFG.الضبط.نصف_القطر) + ' متر</span></div>');
        r.onclick = function () { شاشة_مكان(p); };
        r.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } };
        v.appendChild(r);
      });

      var here = el('<button class="ftbtn">حدّد مكاني دلوقتي</button>');
      here.onclick = function () {
        v.appendChild(el('<div class="fthint" id="sawtmsg">بقرا المكان…</div>'));
        اقرأ_مكاني(function (هنا, خطأ) {
          if (!هنا) { شاشة_الأوضاع(); return; }
          var st = حال();
          st.الأماكن = st.الأماكن || [];
          var near = أقرب_مكان(st, هنا);
          if (near) { شاشة_الأوضاع(); return; }
          var اسم = 'مكان ' + ar(st.الأماكن.length + 1);
          st.الأماكن.push({ الاسم: اسم, خط_العرض: هنا.خط_العرض, خط_الطول: هنا.خط_الطول, نصف_القطر: CFG.الضبط.نصف_القطر, الوضع: st.الوضع });
          خزّن(st);
          شاشة_الأوضاع();
        });
      };
      v.appendChild(here);

      var read = el('<button class="ftbtn ghost">اقرأ مكاني وغيّر الوضع</button>');
      read.onclick = function () {
        v.appendChild(el('<div class="fthint">بقرا المكان…</div>'));
        اقرأ_مكاني(function (هنا, خطأ) {
          if (!هنا) { شاشة_الأوضاع(); return; }
          طبّق_المكان(هنا);
          شاشة_الأوضاع();
        });
      };
      v.appendChild(read);
      v.appendChild(el('<div class="fthint">لو المكان مقفول، كل الأوضاع بتفضل شغالة باليد زي ما هي. التطبيق مايقراش المكان وهو مقفول.</div>'));
    });
  }

  function شاشة_مكان(p) {
    screen('مكان: ' + p.الاسم, function (v) {
      v.innerHTML = '';
      v.appendChild(el('<div class="ftpill">' + ar(p.نصف_القطر || CFG.الضبط.نصف_القطر) + ' متر حوالي المكان</div>'));
      var plus = el('<button class="ftbtn">كبّر الدايرة ٥٠ متر</button>');
      plus.onclick = function () { p.نصف_القطر = (p.نصف_القطر || CFG.الضبط.نصف_القطر) + 50; حفظ_مكان(p); شاشة_مكان(p); };
      var minus = el('<button class="ftbtn ghost">صغّر الدايرة ٥٠ متر</button>');
      minus.onclick = function () { p.نصف_القطر = Math.max(50, (p.نصف_القطر || CFG.الضبط.نصف_القطر) - 50); حفظ_مكان(p); شاشة_مكان(p); };
      v.appendChild(plus); v.appendChild(minus);
      CFG.الأوضاع.forEach(function (x) {
        var r = el('<div role="button" tabindex="0" class="ftrow"><span class="t">' + esc(x.الاسم) + (p.الوضع === x.المعرف ? ' ✔' : '') + '</span><span class="c">وضع المكان</span></div>');
        r.onclick = function () { p.الوضع = x.المعرف; حفظ_مكان(p); شاشة_مكان(p); };
        r.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } };
        v.appendChild(r);
      });
      var del = el('<button class="ftbtn ghost">امسح المكان</button>');
      del.onclick = function () {
        var s = حال();
        s.الأماكن = (s.الأماكن || []).filter(function (x) { return x.الاسم !== p.الاسم; });
        خزّن(s);
        شاشة_الأوضاع();
      };
      v.appendChild(del);
    });
  }
  function حفظ_مكان(p) {
    var s = حال();
    s.الأماكن = (s.الأماكن || []).map(function (x) { return x.الاسم === p.الاسم ? p : x; });
    خزّن(s);
  }

  /* ================= ٢) المشغل ومؤقت النوم ================= */
  var AUD = null, TICK = null, QUEUE = [], IDX = 0, TIMER = { دقايق: 0, ينتهي: 0 };
  function audio() { if (!AUD) { try { AUD = new W.Audio(); } catch (e) { AUD = null; } } return AUD; }
  function مسار_مقطع(c) { return (c && c.مسار) ? c.مسار : ('assets/audio/' + ((c && c.file) || '')); }

  function قايمة_التشغيل() {
    var out = [];
    var clips = W.CLIPS || [];
    clips.forEach(function (c) { out.push({ الاسم: c.name, file: c.file, مسار: 'assets/audio/' + c.file, نوع: 'مقطع' }); });
    var st = jget('feat.sawt.packs', {}) || {};
    حزم().forEach(function (p) {
      if (!st[p.المعرف] || !st[p.المعرف].منزّلة) return;
      p.مقاطع.forEach(function (x, i) { out.push({ الاسم: (x.t || '').slice(0, 40), مسار: (st[p.المعرف].مسار || '') + '/' + p.المعرف + '-' + (i + 1) + '.mp3', نوع: 'ذكر', حزمة: p.الاسم }); });
    });
    return out;
  }

  function شغّل(i) {
    QUEUE = قايمة_التشغيل();
    if (!QUEUE.length) return;
    IDX = Math.max(0, Math.min(QUEUE.length - 1, i || 0));
    var c = QUEUE[IDX];
    var a = audio();
    if (!a) return;
    try {
      if (W.Droid && typeof W.Droid.playAudio === 'function') { W.Droid.playAudio(مسار_مقطع(c)); return; }
      a.src = مسار_مقطع(c);
      a.playbackRate = a.playbackRate || 1;
      a.play().catch ? a.play().catch(function () {}) : a.play();
    } catch (e) {}
    try { jset('feat.sawt.pos', { الحزمة: c.حزمة || 'مقاطع', المقطع: IDX, الاسم: c.الاسم }); } catch (e) {}
  }
  function وقف_الصوت() {
    try { if (W.Droid && typeof W.Droid.stopAudio === 'function') { W.Droid.stopAudio(); } } catch (e) {}
    try { if (AUD) { AUD.pause(); AUD.currentTime = 0; AUD.volume = 1; } } catch (e) {}
    TIMER = { دقايق: 0, ينتهي: 0 };
    if (TICK) { clearInterval(TICK); TICK = null; }
  }
  function ابدأ_مؤقت(min) {
    TIMER = { دقايق: min, ينتهي: Date.now() + min * 60000 };
    if (TICK) clearInterval(TICK);
    TICK = setInterval(function () {
      var باقي = Math.max(0, Math.round((TIMER.ينتهي - Date.now()) / 1000));
      var lab = document.getElementById('sawtTimer');
      if (lab) lab.textContent = 'المؤقت: ' + ar(Math.floor(باقي / 60)) + ':' + (باقي % 60 < 10 ? '0' : '') + ar(باقي % 60);
      try {
        if (AUD && باقي <= CFG.المشغل.تخفيت && باقي > 0) AUD.volume = Math.max(0.05, باقي / CFG.المشغل.تخفيت);
      } catch (e) {}
      if (باقي <= 0) { وقف_الصوت(); var t2 = document.getElementById('sawtTimer'); if (t2) t2.textContent = 'المؤقت خلص والصوت وقف.'; }
    }, 1000);
  }

  function شاشة_المشغل() {
    screen('المشغل', function (v, ov) {
      v.innerHTML = '';
      QUEUE = قايمة_التشغيل();
      var pos = jget('feat.sawt.pos', null);
      v.appendChild(el('<div class="ftpill">' + (QUEUE.length ? ar(QUEUE.length) + ' مقطع جاهز للتشغيل' : 'مفيش مقاطع') + '</div>'));
      var now = el('<div class="ftcard"><div class="ftq" id="sawtNow">' + (QUEUE.length ? esc(QUEUE[Math.min(IDX, QUEUE.length - 1)].الاسم) : 'اختار مقطع من تحت') + '</div><div class="fta" id="sawtTime">٠:٠٠</div><div class="ftsec" id="sawtTimer"></div></div>');
      v.appendChild(now);
      var bar = el('<input type="range" id="sawtSeek" min="0" max="100" value="0" style="width:100%">');
      v.appendChild(bar);
      bar.onchange = function () {
        try { if (AUD && AUD.duration) AUD.currentTime = (AUD.duration * (+bar.value || 0)) / 100; } catch (e) {}
      };
      var ctl = el('<div style="display:flex;gap:8px;margin:10px 0"></div>');
      var prev = el('<button class="ftbtn ghost">اللي قبله</button>');
      prev.onclick = function () { شغّل(IDX - 1); شاشة_المشغل(); };
      var play = el('<button class="ftbtn">شغّل</button>');
      play.onclick = function () {
        var a = audio();
        if (a && a.paused) { a.play().catch ? a.play().catch(function () {}) : a.play(); play.textContent = 'وقف مؤقت'; }
        else { try { a.pause(); } catch (e) {} play.textContent = 'شغّل'; }
      };
      var next = el('<button class="ftbtn ghost">اللي بعده</button>');
      next.onclick = function () { شغّل(IDX + 1); شاشة_المشغل(); };
      ctl.appendChild(prev); ctl.appendChild(play); ctl.appendChild(next);
      v.appendChild(ctl);

      var a0 = audio();
      if (a0) {
        a0.ontimeupdate = function () {
          try {
            var t = document.getElementById('sawtTime');
            var s = document.getElementById('sawtSeek');
            if (t) t.textContent = زمان(a0.currentTime) + ' / ' + زمان(a0.duration || 0);
            if (s && a0.duration) s.value = Math.round((a0.currentTime / a0.duration) * 100);
          } catch (e) {}
        };
        a0.onended = function () { if (IDX < QUEUE.length - 1) { شغّل(IDX + 1); شاشة_المشغل(); } else { وقف_الصوت(); } };
      }

      v.appendChild(el('<div class="ftpill">مؤقت النوم</div>'));
      var tw = el('<div style="display:flex;flex-wrap:wrap;gap:8px"></div>');
      CFG.المشغل.مؤقتات.forEach(function (m) {
        var b = el('<button class="ftbtn ghost">' + ar(m) + ' د</button>');
        b.onclick = function () { ابدأ_مؤقت(m); };
        tw.appendChild(b);
      });
      v.appendChild(tw);
      var stopt = el('<button class="ftbtn ghost">إلغاء المؤقت</button>');
      stopt.onclick = function () { if (TICK) { clearInterval(TICK); TICK = null; } TIMER = { دقايق: 0, ينتهي: 0 }; try { if (AUD) AUD.volume = 1; } catch (e) {} };
      v.appendChild(stopt);

      v.appendChild(el('<div class="ftpill">سرعة القراءة</div>'));
      var sp = el('<div style="display:flex;flex-wrap:wrap;gap:8px"></div>');
      CFG.المشغل.سرعات.forEach(function (x) {
        var b = el('<button class="ftbtn ghost">' + (x === 1 ? 'عادي' : ar(x)) + '</button>');
        b.onclick = function () { try { if (AUD) AUD.playbackRate = x; } catch (e) {} };
        sp.appendChild(b);
      });
      v.appendChild(sp);

      v.appendChild(el('<div class="ftpill">المقاطع</div>'));
      if (!QUEUE.length) v.appendChild(el('<div class="fthint">مفيش مقاطع جاهزة. نزّل حزمة من «أذكار بالصوت» الأول.</div>'));
      QUEUE.slice(0, 60).forEach(function (c, i) {
        var r = el('<div role="button" tabindex="0" class="ftrow"><span class="t">' + esc(c.الاسم) + '</span><span class="c">' + esc(c.حزمة || c.نوع) + '</span></div>');
        r.onclick = function () { شغّل(i); شاشة_المشغل(); };
        r.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } };
        v.appendChild(r);
      });
      if (pos && pos.الاسم) v.appendChild(el('<div class="fthint">آخر حاجة وقفت عندها: ' + esc(pos.الاسم) + '</div>'));
      v.appendChild(el('<div class="fthint">الصوت بيشتغل من التطبيق. عشان يفضل شغال والشاشة مقفولة لازم طبقة الجافا تشغّل الصوت في خدمة في المقدمة، ودي مكتوبة في المواصفة.</div>'));
    });
  }
  function زمان(s) {
    s = Math.max(0, Math.round(s || 0));
    return ar(Math.floor(s / 60)) + ':' + (s % 60 < 10 ? '0' : '') + ar(s % 60);
  }

  /* ================= ٣) أذكار بصوت بشري ================= */
  function حزم() {
    var A = W.ADHKAR || [], R = W.RUQYA || [], m = {}, order = [];
    A.forEach(function (x) { if (!m[x.g]) { m[x.g] = []; order.push(x.g); } m[x.g].push(x); });
    var المحددة = { 'أذكار الصباح والمساء': 1, 'أذكار النوم': 1, 'الأذكار بعد السلام من الصلاة': 1, 'أذكار الاستيقاظ من النوم': 1 };
    var تفرقة = [];
    order.forEach(function (g) { if (المحددة[g]) return; تفرقة = تفرقة.concat(m[g]); });
    var packs = [];
    function ضيف(id, اسم, items) { if (items && items.length) packs.push({ المعرف: id, الاسم: اسم, مقاطع: items }); }
    ضيف('sabah', 'أذكار الصباح والمساء', m['أذكار الصباح والمساء']);
    ضيف('nom', 'أذكار النوم', m['أذكار النوم']);
    ضيف('salah', 'الأذكار بعد السلام من الصلاة', m['الأذكار بعد السلام من الصلاة']);
    ضيف('soho', 'أذكار الاستيقاظ من النوم', m['أذكار الاستيقاظ من النوم']);
    if (R.length) ضيف('ruqya', 'الرقية الشرعية', R.map(function (x) { return { t: x.text || '', g: 'الرقية' }; }));
    ضيف('motafareqa', 'أذكار متفرقة', تفرقة);
    packs.forEach(function (p) {
      var ch = 0;
      p.مقاطع.forEach(function (x) { ch += (x.t || '').length; });
      p.حروف = ch;
      p.دقايق = Math.max(0.2, ch / 13 / 60);
    });
    return packs;
  }
  function حالة_الحزم() { return jget('feat.sawt.packs', {}) || {}; }
  function حجم(p, q) { return Math.round(p.دقايق * q.ميجا_في_الدقيقة * 10) / 10; }

  function نزّل_حزمة(p, cb) {
    var urls = W.SAWT_URLS || {};
    var url = urls[p.المعرف] || '';
    var st = حالة_الحزم();
    try {
      if (W.Droid && typeof W.Droid.downloadPack === 'function') {
        W.Droid.downloadPack(p.المعرف, url);
        st[p.المعرف] = { منزّلة: 1, حجم: حجم(p, qById(حال().جودة)), وقت: Date.now(), مسار: 'sawt/' + p.المعرف };
        jset('feat.sawt.packs', st);
        return cb(null);
      }
      if (!url) return cb('الحزمة دي لسه مش جاهزة على السيرفر. محتاجة تسجيل بشري والحقوق تتحدد الأول.');
      fetch(url, { cache: 'no-store' }).then(function (r) {
        if (!r.ok) throw new Error('رد السيرفر ' + r.status);
        return r.arrayBuffer();
      }).then(function (buf) {
        var mb = Math.round((buf.byteLength / 1048576) * 10) / 10;
        st[p.المعرف] = { منزّلة: 1, حجم: mb, وقت: Date.now(), مسار: 'sawt/' + p.المعرف };
        jset('feat.sawt.packs', st);
        cb(null, mb);
      }).catch(function (e) { cb('التنزيل وقف: ' + (e && e.message ? e.message : 'مشكلة نت')); });
    } catch (e) { cb('التنزيل مش متاح هنا.'); }
  }

  function شاشة_الأذكار() {
    screen('أذكار بالصوت', function (v) {
      v.innerHTML = '';
      var s = حال();
      var q = qById(s.جودة);
      var packs = حزم(), st = حالة_الحزم();
      var كل_دقايق = 0, كل_حجم = 0;
      packs.forEach(function (p) { كل_دقايق += p.دقايق; كل_حجم += حجم(p, q); });

      v.appendChild(el('<div class="ftpill">' + ar(packs.length) + ' حزمة · ' + ar(Math.round(كل_دقايق)) + ' دقيقة · ' + ar(Math.round(كل_حجم * 10) / 10) + ' ميجا بجودة ' + esc(q.الاسم) + '</div>'));
      var qw = el('<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px"></div>');
      CFG.الجودات.forEach(function (x) {
        var b = el('<button class="ftbtn' + (x.المعرف === q.المعرف ? '' : ' ghost') + '">' + esc(x.الاسم) + '</button>');
        b.onclick = function () { var s2 = حال(); s2.جودة = x.المعرف; خزّن(s2); شاشة_الأذكار(); };
        qw.appendChild(b);
      });
      v.appendChild(qw);

      packs.forEach(function (p) {
        var h = st[p.المعرف];
        var حالته = h && h.منزّلة ? 'منزّلة' : 'مش منزّلة';
        var r = el('<div role="button" tabindex="0" class="ftrow"><span class="t">' + esc(p.الاسم) + '<br><small style="opacity:.65">' + ar(p.مقاطع.length) + ' مقطع · ' + ar(Math.round(p.دقايق)) + ' دقيقة · ' + ar(حجم(p, q)) + ' ميجا</small></span><span class="c">' + حالته + '</span></div>');
        r.onclick = function () { شاشة_حزمة(p); };
        r.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } };
        v.appendChild(r);
      });

      v.appendChild(el('<div class="fthint">الصوت البشري محتاج تسجيل حقيقي ومرخّص. لحد ما المصدر يتحدد، كل الحزم بتظهر «مش منزّلة» والتطبيق ماينزّلش حاجة وهمية. النصوص كلها من بيانات الأذكار اللي جوّه التطبيق، مش مكتوبة تاني.</div>'));
      var pl = el('<button class="ftbtn ghost">افتح المشغل</button>');
      pl.onclick = function () { شاشة_المشغل(); };
      v.appendChild(pl);
    });
  }

  function شاشة_حزمة(p) {
    screen(p.الاسم, function (v) {
      v.innerHTML = '';
      var q = qById(حال().جودة);
      var st = حالة_الحزم();
      var h = st[p.المعرف];
      v.appendChild(el('<div class="ftpill">' + ar(p.مقاطع.length) + ' مقطع · ' + ar(Math.round(p.دقايق)) + ' دقيقة · ' + ar(حجم(p, q)) + ' ميجا</div>'));
      var msg = el('<div class="fthint" id="sawtPackMsg"></div>');
      if (h && h.منزّلة) {
        msg.textContent = 'منزّلة عندك. بتشتغل من غير نت.';
        var del = el('<button class="ftbtn ghost">امسح الحزمة</button>');
        del.onclick = function () {
          var s2 = حالة_الحزم();
          delete s2[p.المعرف];
          jset('feat.sawt.packs', s2);
          شاشة_الأذكار();
        };
        var pl = el('<button class="ftbtn">شغّل من الأول</button>');
        pl.onclick = function () { شغّل(0); شاشة_المشغل(); };
        v.appendChild(msg); v.appendChild(pl); v.appendChild(del);
      } else {
        msg.textContent = 'مش منزّلة. التنزيل بياخد حجمها من النت مرة واحدة وبعدها تشتغل أوفلاين.';
        var dl = el('<button class="ftbtn">نزّل (' + ar(حجم(p, q)) + ' ميجا)</button>');
        dl.onclick = function () {
          dl.textContent = 'بنزّل…';
          نزّل_حزمة(p, function (خطأ, mb) {
            if (خطأ) { dl.textContent = 'نزّل'; msg.textContent = خطأ; return; }
            شاشة_حزمة(p);
          });
        };
        v.appendChild(msg); v.appendChild(dl);
      }
      v.appendChild(el('<div class="ftpill">المقاطع</div>'));
      p.مقاطع.slice(0, 40).forEach(function (x, i) {
        v.appendChild(el('<div class="ftrow"><span class="t">' + ar(i + 1) + '. ' + esc(String(x.t || '').slice(0, 70)) + '</span><span class="c">' + (x.c && x.c > 1 ? '×' + ar(x.c) : '') + '</span></div>'));
      });
      if (p.مقاطع.length > 40) v.appendChild(el('<div class="fthint">و' + ar(p.مقاطع.length - 40) + ' مقطع كمان.</div>'));
    });
  }

  function فتح_مشغل(اسم_حزمة) {
    var packs = حزم(), i = -1;
    packs.forEach(function (p, k) { if (p.الاسم === اسم_حزمة) i = k; });
    if (i >= 0) {
      var st = حالة_الحزم();
      if (!st[packs[i].المعرف] || !st[packs[i].المعرف].منزّلة) { شاشة_حزمة(packs[i]); return; }
    }
    شاشة_المشغل();
  }
  W.__SAWT_OPEN = فتح_مشغل;

  /* ---------- التسجيل في مصفوفة المميزات ---------- */
  var FEATS = [
    { key: 'sawt', title: 'أوضاع الصوت', sub: 'بيتغيّر على حسب المكان', run: شاشة_الأوضاع },
    { key: 'sawtplayer', title: 'المشغل ومؤقت النوم', sub: 'صوت يشتغل وانت نايم', run: شاشة_المشغل },
    { key: 'sawtathkar', title: 'أذكار بالصوت', sub: 'نزّل مرة وشغّل أوفلاين', run: شاشة_الأذكار }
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
  if (!سجّل()) {
    var n = 0;
    var t = setInterval(function () { if (سجّل() || ++n > 200) clearInterval(t); }, 50);
  }
})();
