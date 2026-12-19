/* feat_tracking9.js — حزمة «متابعة» (٩ مميزات، كلها على الجهاز)
   ١) متابعة الصلوات        ٢) متابعة الصيام       ٣) تتبع الختمة
   ٤) الورد اليومي          ٥) عدّاد الاستغفار والصلاة على النبي
   ٦) تذكيرات بأوقات أختارها ٧) التقرير الأسبوعي   ٨) لوحة اليوم وخريطة الإنجاز
   ٩) ورد على حسب حالك
   ملف مستقل زي feat_azkar.js: بيسجل نفسه في __FT_FEATURES وبيستبدل تعريف الميزة لو موجود.
   مفيش نت ومفيش إرسال: كل حاجة في localStorage على الجهاز.
   التذكيرات بتشتغل والتطبيق مفتوح (بانر جوه التطبيق + إشعار من النظام لو الإذن متاح)،
   لأن الإشعار والتطبيق مقفول محتاج ربط من ناحية تطبيق الأندرويد نفسه. */
(function (W) {
  'use strict';

  function jget(k, d) { try { var v = W.localStorage.getItem('feat.' + k); return (v === null || v === undefined) ? d : JSON.parse(v); } catch (e) { return d; } }
  function jset(k, v) { try { W.localStorage.setItem('feat.' + k, JSON.stringify(v)); } catch (e) {} }
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var AR = '٠١٢٣٤٥٦٧٨٩';
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return AR.charAt(+d); }); }
  function el(h) { var d = document.createElement('div'); d.innerHTML = String(h).trim(); return d.firstChild; }
  function pad(n) { n = parseInt(n, 10) || 0; return (n < 10 ? '0' : '') + n; }
  function dayKey(d) { d = d || new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function fromKey(k) { var p = String(k).split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function shiftDay(k, n) { var d = fromKey(k); d.setDate(d.getDate() + n); return dayKey(d); }
  function today() { return dayKey(new Date()); }
  function weekdayShort(k) { return fromKey(k).toLocaleDateString('ar-EG', { weekday: 'short' }); }

  function injectCss() {
    if (document.getElementById('mtCss')) return;
    var css = ''
      + '.mtov{position:fixed;inset:0;z-index:60;display:flex;flex-direction:column;background:linear-gradient(180deg,var(--bg2,#0c1512),var(--bg,#070c0a))}'
      + '.mtbar{display:flex;align-items:center;gap:10px;padding:12px 14px;border-bottom:1px solid var(--line,#22352c);background:rgba(7,12,10,.95)}'
      + '.mtback,.mtx{background:rgba(255,255,255,.06);border:1px solid var(--line,#22352c);color:var(--txt,#eef6f1);width:38px;height:38px;border-radius:12px;font-size:20px;line-height:1;font-family:inherit;flex:0 0 38px}'
      + '.mttitle{flex:1;font-weight:700;font-size:17px}'
      + '.mtbody{flex:1;overflow-y:auto;padding:14px;width:100%;max-width:760px;margin:0 auto}'
      + '.mtcard{background:var(--card,#121e19);border:1px solid var(--line,#22352c);border-radius:16px;padding:14px;margin-bottom:12px}'
      + '.mtbig{font-size:26px;font-weight:800;color:var(--gold,#f2c14e)}'
      + '.mtmid{font-size:17px;font-weight:700;margin-bottom:6px}'
      + '.mtmuted{color:var(--muted,#93aa9f);font-size:13px;line-height:1.8}'
      + '.mtbtn{background:var(--acc,#25d08c);color:#04140e;border:0;border-radius:12px;padding:10px 13px;font-family:inherit;font-size:14px;font-weight:700;cursor:pointer}'
      + '.mtbtn.ghost{background:transparent;border:1px solid var(--line,#22352c);color:var(--txt,#eef6f1)}'
      + '.mtbtn:disabled{opacity:.45}'
      + '.mtrow{display:flex;gap:10px;flex-wrap:wrap;margin-top:10px}'
      + '.mtrow>button{flex:1 1 auto}'
      + '.mtchips{display:flex;flex-wrap:wrap;gap:8px}'
      + '.mtchip{border:1px solid var(--line,#22352c);background:transparent;color:var(--txt,#eef6f1);border-radius:999px;padding:8px 13px;font-family:inherit;font-size:14px;cursor:pointer}'
      + '.mtchip.on{background:var(--acc,#25d08c);color:#04140e;border-color:var(--acc,#25d08c)}'
      + '.mtpray{display:flex;align-items:center;gap:10px;padding:11px 0;border-bottom:1px dashed rgba(255,255,255,.08)}'
      + '.mtpray:last-child{border-bottom:0}'
      + '.mtpray .mtn{flex:1;font-size:15px}'
      + '.mtcheck{width:30px;height:30px;border-radius:10px;border:1px solid var(--line,#22352c);display:flex;align-items:center;justify-content:center;color:transparent;cursor:pointer;font-size:16px}'
      + '.mtcheck.on{background:var(--acc,#25d08c);border-color:var(--acc,#25d08c);color:#04140e}'
      + '.mtprog{height:10px;border-radius:8px;background:rgba(255,255,255,.08);overflow:hidden;margin:8px 0}'
      + '.mtprog>i{display:block;height:100%;background:var(--acc,#25d08c);transition:width .3s}'
      + '.mtgrid7{display:grid;grid-template-columns:repeat(7,1fr);gap:6px;margin-top:10px}'
      + '.mtday{aspect-ratio:1/1;border-radius:10px;border:1px solid var(--line,#22352c);display:flex;align-items:center;justify-content:center;font-size:11px;color:var(--muted,#93aa9f)}'
      + '.mtday.on{background:rgba(37,208,140,.25);border-color:var(--acc,#25d08c);color:var(--txt,#eef6f1)}'
      + '.mtday.part{background:rgba(242,193,78,.2);border-color:var(--gold,#f2c14e)}'
      + '.mtheat{display:grid;grid-template-columns:repeat(14,1fr);gap:4px;margin-top:10px}'
      + '.mtheat i{aspect-ratio:1/1;border-radius:3px;background:rgba(255,255,255,.06);display:block}'
      + '.mtheat i.l1{background:rgba(37,208,140,.28)}'
      + '.mtheat i.l2{background:rgba(37,208,140,.5)}'
      + '.mtheat i.l3{background:rgba(37,208,140,.75)}'
      + '.mtheat i.l4{background:rgba(37,208,140,1)}'
      + '.mtinput{width:100%;box-sizing:border-box;background:rgba(255,255,255,.04);border:1px solid var(--line,#22352c);border-radius:12px;color:var(--txt,#eef6f1);font-family:inherit;font-size:15px;padding:10px 12px;margin-top:8px}'
      + '.mtrowline{display:flex;align-items:center;gap:10px;padding:9px 0;border-bottom:1px dashed rgba(255,255,255,.08)}'
      + '.mtrowline:last-child{border-bottom:0}'
      + '.mtrowline .mtn{flex:1;font-size:14px}'
      + '.mttag{display:inline-block;font-size:11px;padding:2px 8px;border-radius:999px;background:rgba(37,208,140,.16);color:var(--acc,#25d08c);margin-inline-start:6px}'
      + '.mttag.gold{background:rgba(242,193,78,.16);color:var(--gold,#f2c14e)}'
      + '.mttag.bad{background:rgba(226,86,77,.16);color:#ff9b94}'
      + '.mtempty{border:1px dashed rgba(255,255,255,.18);border-radius:14px;padding:14px;color:var(--muted,#93aa9f);font-size:13px;line-height:1.8}'
      + '.mtgrid2{display:grid;grid-template-columns:1fr 1fr;gap:10px}'
      + '.mtkpi{background:rgba(255,255,255,.03);border:1px solid var(--line,#22352c);border-radius:14px;padding:12px}'
      + '.mtkpi b{display:block;font-size:22px;color:var(--gold,#f2c14e);font-weight:800}'
      + '.mtkpi span{font-size:12px;color:var(--muted,#93aa9f)}'
      + '.mtbanner{position:fixed;inset-inline:12px;bottom:16px;z-index:70;background:rgba(18,30,25,.98);border:1px solid var(--acc,#25d08c);border-radius:14px;padding:12px 14px;box-shadow:0 8px 24px rgba(0,0,0,.4);display:flex;gap:10px;align-items:center}'
      + '.mtbanner .mtt{flex:1;font-size:14px;line-height:1.7}'
      + '.mtbanner button{background:transparent;border:0;color:var(--acc,#25d08c);font-family:inherit;font-size:13px;font-weight:700}';
    var st = document.createElement('style');
    st.id = 'mtCss';
    st.textContent = css;
    document.head.appendChild(st);
  }

  var stack = [];
  function screen(title, build) {
    injectCss();
    var ov = el('<div class="mtov"></div>');
    var bar = el('<div class="mtbar"><button class="mtback" aria-label="رجوع">\u2039</button><div class="mttitle">' + esc(title) + '</div><button class="mtx" aria-label="قفل">\u00D7</button></div>');
    var body = el('<div class="mtbody"></div>');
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
    bar.querySelector('.mtback').onclick = function () { close(); };
    bar.querySelector('.mtx').onclick = function () { closeAll(); };
    ov.__close = close;
    try { build(body, api); } catch (e) { body.appendChild(el('<div class="mtcard">حصل خطأ في الشاشة: ' + esc(e.message) + '</div>')); }
    return ov;
  }
  function close() { var ov = stack.pop(); if (ov && ov.__close) ov.__close(); }
  function closeAll() { while (stack.length) close(); }

  /* =====================================================================
     التخزين المشترك
     ===================================================================== */
  var K_SALAH = 'mt9.salah', K_SAWM = 'mt9.sawm', K_KHATMA = 'mt9.khatma', K_WIRD = 'mt9.wird';
  var K_DHIKR = 'mt9.dhikr', K_NOTIFY = 'mt9.notify', K_BOARD = 'mt9.board', K_STATE = 'mt9.state';
  var PRAYERS = ['الفجر', 'الظهر', 'العصر', 'المغرب', 'العشاء'];

  function salahData() { return jget(K_SALAH, {}); }
  function sawmData() { return jget(K_SAWM, {}); }
  function boardData() { return jget(K_BOARD, {}); }

  function streak(daysMap) {
    var n = 0, k = today();
    if (!daysMap[k]) k = shiftDay(k, -1);
    while (daysMap[k]) { n++; k = shiftDay(k, -1); }
    return n;
  }

  function lastNDays(n) {
    var out = [], k = today();
    for (var i = n - 1; i >= 0; i--) out.push(shiftDay(k, -i));
    return out;
  }

  /* تذكيرات جوه التطبيق: بنشوف لو في موعد عدّى والنهاردة ما اتنبهناش ليه */
  function dueReminders() {
    var list = jget(K_NOTIFY, null);
    if (!list) return [];
    var fired = jget('mt9.fired', {});
    var d = new Date(), now = d.getHours() * 60 + d.getMinutes(), t = today();
    var out = [];
    list.forEach(function (r, i) {
      if (!r || !r.on) return;
      var at = (+r.h) * 60 + (+r.m || 0);
      if (at > now || now - at > 180) return;
      var key = t + '#' + i;
      if (fired[key]) return;
      out.push({ idx: i, r: r, key: key });
    });
    return out;
  }
  function markFired(key) { var f = jget('mt9.fired', {}); f[key] = 1; jset('mt9.fired', f); }

  function notifySystem(title, body) {
    try {
      if (W.Notification && W.Notification.permission === 'granted') {
        new W.Notification(title, { body: body, tag: 'noor-' + Date.now() });
        return true;
      }
    } catch (e) {}
    return false;
  }

  var bannerEl = null;
  function showBanner(html) {
    hideBanner();
    bannerEl = el('<div class="mtbanner"><div class="mtt">' + html + '</div><button id="mtBClose">تمام</button></div>');
    document.body.appendChild(bannerEl);
    bannerEl.querySelector('#mtBClose').onclick = function () { hideBanner(); };
  }
  function hideBanner() { if (bannerEl && bannerEl.parentNode) bannerEl.parentNode.removeChild(bannerEl); bannerEl = null; }

  function watchReminders() {
    function tick() {
      var due = dueReminders();
      if (!due.length) return;
      var r = due[0].r;
      markFired(due[0].key);
      var txt = r.label || 'تذكير';
      showBanner('<b>' + esc(txt) + '</b>');
      notifySystem('نور الإيمان', txt);
    }
    tick();
    setInterval(tick, 60000);
  }

  /* قراية: نستخدم حزمة الإحصاءات لو موجودة */
  function readStats() {
    try {
      if (W.__ST9_API && W.__ST9_API.progress) return W.__ST9_API.progress();
    } catch (e) {}
    return null;
  }
  function weekReadCards() {
    try {
      if (W.__ST9_API && W.__ST9_API.last7) {
        var d = W.__ST9_API.last7(), n = 0;
        d.forEach(function (x) { n += x.cards || 0; });
        return n;
      }
    } catch (e) {}
    return 0;
  }

  /* =====================================================================
     ١) متابعة الصلوات
     ===================================================================== */
  var F_SALAH = {
    key: 'mt_salah',
    title: 'متابعة الصلوات',
    sub: 'علّم كل صلاة وشوف كام يوم ورا بعض',
    run: function () {
      screen('متابعة الصلوات', function (body) {
        var box = el('<div></div>');
        body.appendChild(box);
        function draw() {
          var data = salahData();
          var t = today();
          var done = data[t] || [];
          var daysMap = {};
          Object.keys(data).forEach(function (k) { if (data[k] && data[k].length === 5) daysMap[k] = 1; });
          var st = streak(daysMap);
          var h = '<div class="mtcard"><div class="mtgrid2">'
            + '<div class="mtkpi"><b>' + ar(done.length) + ' من ٥</b><span>صلوات النهاردة</span></div>'
            + '<div class="mtkpi"><b>' + ar(st) + '</b><span>يوم كامل ورا بعض</span></div>'
            + '</div></div>';
          h += '<div class="mtcard"><div class="mtmid">النهاردة · ' + esc(weekdayShort(t)) + '</div>';
          PRAYERS.forEach(function (p) {
            var on = done.indexOf(p) >= 0;
            h += '<div class="mtpray"><div class="mtn">' + esc(p) + '</div>'
              + '<div class="mtcheck' + (on ? ' on' : '') + '" data-p="' + esc(p) + '">✔</div></div>';
          });
          h += '</div>';
          var week = lastNDays(7);
          h += '<div class="mtcard"><div class="mtmid">آخر ٧ أيام</div><div class="mtgrid7">';
          week.forEach(function (k) {
            var n = (data[k] || []).length;
            var cls = n >= 5 ? ' on' : (n > 0 ? ' part' : '');
            h += '<div class="mtday' + cls + '">' + esc(weekdayShort(k)) + '</div>';
          });
          h += '</div><div class="mtmuted" style="margin-top:8px">الأخضر = ٥ صلوات، الأصفر = جزء، الفاضي = مفيش تسجيل.</div></div>';
          var total = 0;
          Object.keys(data).forEach(function (k) { total += (data[k] || []).length; });
          h += '<div class="mtcard"><div class="mtmuted">إجمالي اللي سجلته: ' + ar(total) + ' صلاة في ' + ar(Object.keys(data).length) + ' يوم.</div></div>';
          box.innerHTML = h;
          Array.prototype.forEach.call(box.querySelectorAll('[data-p]'), function (d) {
            d.onclick = function () {
              var p = d.getAttribute('data-p');
              var all = salahData(), list = all[t] || [];
              var i = list.indexOf(p);
              if (i >= 0) list.splice(i, 1); else list.push(p);
              all[t] = list;
              jset(K_SALAH, all);
              draw();
            };
          });
        }
        draw();
      });
    }
  };

  /* =====================================================================
     ٢) متابعة الصيام
     ===================================================================== */
  var F_SAWM = {
    key: 'mt_sawm',
    title: 'متابعة الصيام',
    sub: 'الأيام اللي صمتها واللي عليك',
    run: function () {
      screen('متابعة الصيام', function (body) {
        var box = el('<div></div>');
        body.appendChild(box);
        function draw() {
          var data = sawmData();
          var days = lastNDays(14);
          var total = Object.keys(data).filter(function (k) { return data[k] > 0; }).length;
          var owed = Object.keys(data).filter(function (k) { return data[k] === -1; }).length;
          var st = streak(Object.keys(data).reduce(function (m, k) { if (data[k] > 0) m[k] = 1; return m; }, {}));
          var h = '<div class="mtcard"><div class="mtgrid2">'
            + '<div class="mtkpi"><b>' + ar(total) + '</b><span>يوم صمتهم</span></div>'
            + '<div class="mtkpi"><b>' + ar(owed) + '</b><span>يوم عليك (قضاء)</span></div>'
            + '</div><div class="mtmuted" style="margin-top:8px">سلسلة صيام متتابع: ' + ar(st) + ' يوم.</div></div>';
          h += '<div class="mtcard"><div class="mtmid">آخر ١٤ يوم</div><div class="mtgrid7">';
          days.forEach(function (k) {
            var v = data[k] || 0;
            var cls = v > 0 ? ' on' : (v === -1 ? ' part' : '');
            h += '<div class="mtday' + cls + '" data-d="' + k + '">' + esc(weekdayShort(k)) + '</div>';
          });
          h += '</div><div class="mtmuted" style="margin-top:8px">دوس على اليوم: مرة «صمت»، تاني مرة «عليّ قضاء»، تالت مرة ترجع فاضي.</div></div>';
          var owedDays = Object.keys(data).filter(function (k) { return data[k] === -1; }).sort();
          if (owedDays.length) {
            h += '<div class="mtcard"><div class="mtmid">أيام القضاء</div>';
            owedDays.forEach(function (k) {
              h += '<div class="mtrowline"><div class="mtn">' + esc(k) + ' · ' + esc(weekdayShort(k)) + '</div>'
                + '<button class="mtbtn ghost" data-done="' + k + '">خلصت</button></div>';
            });
            h += '</div>';
          }
          box.innerHTML = h;
          Array.prototype.forEach.call(box.querySelectorAll('[data-d]'), function (d) {
            d.onclick = function () {
              var k = d.getAttribute('data-d');
              var all = sawmData();
              var v = all[k] || 0;
              if (v === 0) all[k] = 1; else if (v === 1) all[k] = -1; else delete all[k];
              jset(K_SAWM, all);
              draw();
            };
          });
          Array.prototype.forEach.call(box.querySelectorAll('[data-done]'), function (b) {
            b.onclick = function () {
              var all = sawmData();
              delete all[b.getAttribute('data-done')];
              jset(K_SAWM, all);
              draw();
            };
          });
        }
        draw();
      });
    }
  };

  /* =====================================================================
     ٣) تتبع الختمة
     ===================================================================== */
  var F_KHATMA = {
    key: 'mt_khatma',
    title: 'تتبع الختمة',
    sub: 'عايز تختم في كام يوم؟ ويقسملك كل يوم',
    run: function () {
      screen('تتبع الختمة', function (body) {
        var box = el('<div></div>');
        body.appendChild(box);
        function start(n) {
          jset(K_KHATMA, { start: today(), days: n, pages: 0, log: {} });
          draw();
        }
        function draw() {
          var cfg = jget(K_KHATMA, null);
          if (!cfg) {
            box.innerHTML = '<div class="mtcard"><div class="mtmid">عايز تختم القرآن في كام يوم؟</div>'
              + '<div class="mtchips" style="margin-top:10px">' + [30, 60, 90, 180, 365].map(function (n) {
                return '<button class="mtchip" data-days="' + n + '">' + ar(n) + ' يوم</button>';
              }).join('') + '</div>'
              + '<input class="mtinput" id="mtDays" type="number" min="1" placeholder="أو اكتب عدد الأيام">'
              + '<div class="mtrow"><button class="mtbtn" id="mtStart">ابدأ الختمة</button></div>'
              + '<div class="mtmuted" style="margin-top:8px">القرآن ٦٠٤ صفحات و٣٠ جزءاً، والتقسيم بيتحسب على عدد الصفحات.</div></div>';
            Array.prototype.forEach.call(box.querySelectorAll('[data-days]'), function (b) {
              b.onclick = function () { start(+b.getAttribute('data-days')); };
            });
            box.querySelector('#mtStart').onclick = function () {
              var n = parseInt(box.querySelector('#mtDays').value, 10);
              if (n > 0) start(n);
            };
            return;
          }
          var startD = fromKey(cfg.start);
          var pagesPerDay = Math.max(1, Math.ceil(604 / cfg.days));
          var endD = new Date(startD.getTime());
          endD.setDate(endD.getDate() + cfg.days - 1);
          var elapsed = Math.round((new Date().setHours(0, 0, 0, 0) - startD.getTime()) / 86400000);
          var shouldHave = Math.min(604, Math.max(0, elapsed) * pagesPerDay);
          var done = cfg.pages || 0;
          var pct = Math.round(done * 100 / 604);
          var ahead = done - shouldHave;
          var h = '<div class="mtcard"><div class="mtbig">' + ar(pct) + '٪</div>'
            + '<div class="mtprog"><i style="width:' + pct + '%"></i></div>'
            + '<div class="mtmuted">' + ar(done) + ' صفحة من ٦٠٤ · ' + ar(pagesPerDay) + ' صفحة في اليوم · تخلص ' + esc(endD.toLocaleDateString('ar-EG')) + '</div>'
            + '<div class="mtmuted" style="margin-top:6px">' + (ahead >= 0 ? 'متقدم ' + ar(ahead) + ' صفحة عن الجدول.' : 'متأخر ' + ar(-ahead) + ' صفحة عن الجدول، تقدر تلحق.') + '</div></div>';
          h += '<div class="mtcard"><div class="mtmid">سجّل قراية النهاردة</div>'
            + '<div class="mtrow"><button class="mtbtn" data-add="' + pagesPerDay + '">+' + ar(pagesPerDay) + ' صفحة</button>'
            + '<button class="mtbtn ghost" data-add="5">+٥</button>'
            + '<button class="mtbtn ghost" data-add="1">+١</button></div>'
            + '<input class="mtinput" id="mtPages" type="number" min="1" placeholder="أو اكتب عدد الصفحات">'
            + '<div class="mtrow"><button class="mtbtn ghost" id="mtAddCustom">ضيف</button>'
            + '<button class="mtbtn ghost" id="mtReset">ابدأ من جديد</button></div></div>';
          var log = cfg.log || {};
          h += '<div class="mtcard"><div class="mtmid">آخر ٧ أيام</div><div class="mtgrid7">';
          lastNDays(7).forEach(function (k) {
            h += '<div class="mtday' + (log[k] ? ' on' : '') + '">' + esc(weekdayShort(k)) + '</div>';
          });
          h += '</div></div>';
          box.innerHTML = h;
          function save(more) {
            var c = jget(K_KHATMA, null);
            if (!c) return;
            c.pages = Math.min(604, (c.pages || 0) + more);
            c.log = c.log || {};
            c.log[today()] = (c.log[today()] || 0) + more;
            jset(K_KHATMA, c);
            draw();
          }
          Array.prototype.forEach.call(box.querySelectorAll('[data-add]'), function (b) {
            b.onclick = function () { save(+b.getAttribute('data-add')); };
          });
          box.querySelector('#mtAddCustom').onclick = function () {
            var n = parseInt(box.querySelector('#mtPages').value, 10);
            if (n > 0) save(n);
          };
          box.querySelector('#mtReset').onclick = function () {
            jset(K_KHATMA, null);
            draw();
          };
        }
        draw();
      });
    }
  };

  /* =====================================================================
     ٤) الورد اليومي
     ===================================================================== */
  var F_WIRD = {
    key: 'mt_wird',
    title: 'الورد اليومي',
    sub: 'هدف يومي بسيط وسلسلة أيام',
    run: function () {
      screen('الورد اليومي', function (body) {
        var box = el('<div></div>');
        body.appendChild(box);
        function draw() {
          var cfg = jget(K_WIRD, { target: 5, log: {} });
          var t = today();
          var done = cfg.log[t] || 0;
          var pct = Math.min(100, Math.round(done * 100 / cfg.target));
          var st = streak(Object.keys(cfg.log).reduce(function (m, k) { if ((cfg.log[k] || 0) >= cfg.target) m[k] = 1; return m; }, {}));
          var h = '<div class="mtcard"><div class="mtbig">' + ar(done) + ' من ' + ar(cfg.target) + '</div>'
            + '<div class="mtprog"><i style="width:' + pct + '%"></i></div>'
            + '<div class="mtmuted">' + (done >= cfg.target ? 'خلصت وردك النهاردة. تقبل الله.' : 'فاضل ' + ar(cfg.target - done) + ' عشان تخلص ورد النهاردة.') + '</div>'
            + '<div class="mtmuted" style="margin-top:6px">سلسلة: ' + ar(st) + ' يوم متتابع.</div></div>';
          h += '<div class="mtcard"><div class="mtrow">'
            + '<button class="mtbtn" data-add="1">+١</button>'
            + '<button class="mtbtn ghost" data-add="' + Math.max(1, cfg.target - done) + '">خلصت الورد</button>'
            + '</div><div class="mtmuted" style="margin-top:8px">الوحدة صفحة أو وجه حسب ما تحب.</div></div>';
          h += '<div class="mtcard"><div class="mtmid">الهدف اليومي</div><div class="mtchips" style="margin-top:8px">';
          [1, 2, 5, 10, 20].forEach(function (n) {
            h += '<button class="mtchip' + (cfg.target === n ? ' on' : '') + '" data-target="' + n + '">' + ar(n) + '</button>';
          });
          h += '</div></div>';
          h += '<div class="mtcard"><div class="mtmid">آخر ١٤ يوم</div><div class="mtgrid7">';
          lastNDays(14).forEach(function (k) {
            var v = cfg.log[k] || 0;
            h += '<div class="mtday' + (v >= cfg.target ? ' on' : (v > 0 ? ' part' : '')) + '">' + esc(weekdayShort(k)) + '</div>';
          });
          h += '</div></div>';
          box.innerHTML = h;
          Array.prototype.forEach.call(box.querySelectorAll('[data-add]'), function (b) {
            b.onclick = function () {
              var c = jget(K_WIRD, { target: 5, log: {} });
              c.log[t] = (c.log[t] || 0) + (+b.getAttribute('data-add'));
              jset(K_WIRD, c);
              draw();
            };
          });
          Array.prototype.forEach.call(box.querySelectorAll('[data-target]'), function (b) {
            b.onclick = function () {
              var c = jget(K_WIRD, { target: 5, log: {} });
              c.target = +b.getAttribute('data-target');
              jset(K_WIRD, c);
              draw();
            };
          });
        }
        draw();
      });
    }
  };

  /* =====================================================================
     ٥) عدّاد الاستغفار والصلاة على النبي
     ===================================================================== */
  var F_DHIKR = {
    key: 'mt_dhikr',
    title: 'عدّاد الاستغفار والصلاة',
    sub: 'هدف يومي وعدّاد بلمسة',
    run: function () {
      screen('عدّاد الذكر', function (body) {
        var box = el('<div></div>');
        body.appendChild(box);
        var cur = jget('mt9.dhikr.type', 'استغفار');
        function draw() {
          var all = jget(K_DHIKR, {});
          var t = today();
          var day = all[t] || {};
          var n = day[cur] || 0;
          var target = jget('mt9.dhikr.target', 100);
          var pct = Math.min(100, Math.round(n * 100 / target));
          var total = 0;
          Object.keys(all).forEach(function (k) {
            Object.keys(all[k] || {}).forEach(function (x) { total += all[k][x] || 0; });
          });
          var h = '<div class="mtcard"><div class="mtchips">'
            + ['استغفار', 'صلاة على النبي'].map(function (x) {
              return '<button class="mtchip' + (cur === x ? ' on' : '') + '" data-t="' + esc(x) + '">' + esc(x) + '</button>';
            }).join('') + '</div></div>';
          h += '<div class="mtcard" style="text-align:center">'
            + '<div class="mtbig" style="font-size:44px">' + ar(n) + '</div>'
            + '<div class="mtmuted">الهدف ' + ar(target) + ' · ' + ar(pct) + '٪</div>'
            + '<div class="mtprog"><i style="width:' + pct + '%"></i></div>'
            + '<div class="mtrow"><button class="mtbtn" id="mtPlus" style="font-size:18px;padding:16px">+١</button></div>'
            + '<div class="mtrow"><button class="mtbtn ghost" id="mtMinus">−١</button><button class="mtbtn ghost" id="mtResetDhikr">صفر النهاردة</button></div>'
            + '</div>';
          h += '<div class="mtcard"><div class="mtmid">الهدف اليومي</div><div class="mtchips" style="margin-top:8px">';
          [33, 100, 300, 1000].forEach(function (x) {
            h += '<button class="mtchip' + (target === x ? ' on' : '') + '" data-target="' + x + '">' + ar(x) + '</button>';
          });
          h += '</div></div>';
          h += '<div class="mtcard"><div class="mtmuted">إجمالي اللي عدّيته من كل الأنواع: ' + ar(total) + '</div></div>';
          box.innerHTML = h;
          Array.prototype.forEach.call(box.querySelectorAll('[data-t]'), function (b) {
            b.onclick = function () { cur = b.getAttribute('data-t'); jset('mt9.dhikr.type', cur); draw(); };
          });
          Array.prototype.forEach.call(box.querySelectorAll('[data-target]'), function (b) {
            b.onclick = function () { jset('mt9.dhikr.target', +b.getAttribute('data-target')); draw(); };
          });
          box.querySelector('#mtPlus').onclick = function () {
            var a = jget(K_DHIKR, {});
            a[t] = a[t] || {};
            a[t][cur] = (a[t][cur] || 0) + 1;
            jset(K_DHIKR, a);
            draw();
          };
          box.querySelector('#mtMinus').onclick = function () {
            var a = jget(K_DHIKR, {});
            a[t] = a[t] || {};
            a[t][cur] = Math.max(0, (a[t][cur] || 0) - 1);
            jset(K_DHIKR, a);
            draw();
          };
          box.querySelector('#mtResetDhikr').onclick = function () {
            var a = jget(K_DHIKR, {});
            a[t] = a[t] || {};
            a[t][cur] = 0;
            jset(K_DHIKR, a);
            draw();
          };
        }
        draw();
      });
    }
  };

  /* =====================================================================
     ٦) تذكيرات بأوقات أختارها
     ===================================================================== */
  var PRESETS = [
    { h: 5, m: 30, label: 'أذكار الصباح', on: true },
    { h: 13, m: 0, label: 'صلاة الظهر', on: false },
    { h: 18, m: 30, label: 'أذكار المساء', on: true },
    { h: 21, m: 0, label: 'ورد القرآن', on: true }
  ];
  var F_NOTIFY = {
    key: 'mt_notify',
    title: 'تذكيرات بأوقاتي',
    sub: 'اختار إمتى تفكرني',
    run: function () {
      screen('تذكيرات بأوقاتي', function (body) {
        var box = el('<div></div>');
        body.appendChild(box);
        function draw() {
          var list = jget(K_NOTIFY, PRESETS);
          var h = '<div class="mtcard"><div class="mtmid">التذكيرات</div>';
          list.forEach(function (r, i) {
            h += '<div class="mtrowline"><div class="mtn">'
              + '<b>' + esc(r.label || 'تذكير') + '</b><br>'
              + '<span class="mtmuted">' + ar(pad(r.h)) + ':' + ar(pad(r.m || 0)) + '</span></div>'
              + '<div class="mtcheck' + (r.on ? ' on' : '') + '" data-on="' + i + '">✔</div>'
              + '<button class="mtbtn ghost" data-del="' + i + '" style="padding:6px 10px;font-size:12px">امسح</button></div>';
          });
          h += '</div>';
          h += '<div class="mtcard"><div class="mtmid">ضيف تذكير</div>'
            + '<input class="mtinput" id="mtLabel" placeholder="اسم التذكير (مثال: استغفر الله)">'
            + '<div class="mtrow"><input class="mtinput" id="mtHour" type="number" min="0" max="23" placeholder="الساعة ٠–٢٣" style="flex:1">'
            + '<input class="mtinput" id="mtMin" type="number" min="0" max="59" placeholder="الدقيقة" style="flex:1"></div>'
            + '<div class="mtrow"><button class="mtbtn" id="mtAdd">ضيف التذكير</button></div></div>';
          h += '<div class="mtcard"><div class="mtmid">إشعارات النظام</div>'
            + '<div class="mtmuted">لو إذن الإشعارات متاح، التذكير هيطلع كإشعار من النظام كمان. ولو التطبيق مقفول، الإشعار محتاج ربط من ناحية تطبيق الأندرويد نفسه.</div>'
            + '<div class="mtrow"><button class="mtbtn ghost" id="mtPerm">فعّل إشعارات النظام</button>'
            + '<button class="mtbtn ghost" id="mtTest">جرّب تذكير دلوقتي</button></div>'
            + '<div class="mtmuted" id="mtPermMsg" style="margin-top:8px"></div></div>';
          box.innerHTML = h;
          Array.prototype.forEach.call(box.querySelectorAll('[data-on]'), function (d) {
            d.onclick = function () {
              var l = jget(K_NOTIFY, PRESETS);
              var i = +d.getAttribute('data-on');
              l[i].on = !l[i].on;
              jset(K_NOTIFY, l);
              draw();
            };
          });
          Array.prototype.forEach.call(box.querySelectorAll('[data-del]'), function (b) {
            b.onclick = function () {
              var l = jget(K_NOTIFY, PRESETS);
              l.splice(+b.getAttribute('data-del'), 1);
              jset(K_NOTIFY, l);
              draw();
            };
          });
          box.querySelector('#mtAdd').onclick = function () {
            var label = box.querySelector('#mtLabel').value.trim() || 'تذكير';
            var hh = parseInt(box.querySelector('#mtHour').value, 10);
            var mm = parseInt(box.querySelector('#mtMin').value, 10) || 0;
            if (!(hh >= 0 && hh <= 23)) return;
            var l = jget(K_NOTIFY, PRESETS);
            l.push({ h: hh, m: mm, label: label, on: true });
            l.sort(function (a, b) { return (a.h * 60 + (a.m || 0)) - (b.h * 60 + (b.m || 0)); });
            jset(K_NOTIFY, l);
            draw();
          };
          box.querySelector('#mtPerm').onclick = function () {
            var msg = box.querySelector('#mtPermMsg');
            if (!W.Notification) { msg.textContent = 'النظام ده مش بيدعم إشعارات الويب.'; return; }
            W.Notification.requestPermission().then(function (p) {
              msg.textContent = p === 'granted' ? 'تم تفعيل إشعارات النظام.' : 'الإشعارات مش مفعّلة. التذكير هيفضل يظهر جوه التطبيق.';
            }).catch(function () { msg.textContent = 'مش قادر أطلب الإذن.'; });
          };
          box.querySelector('#mtTest').onclick = function () {
            showBanner('<b>تذكير تجريبي</b><br>كده شكل التذكير اللي هيظهرلك.');
            notifySystem('نور الإيمان', 'تذكير تجريبي');
          };
        }
        draw();
      });
    }
  };

  /* =====================================================================
     ٧) التقرير الأسبوعي
     ===================================================================== */
  var F_WEEKREP = {
    key: 'mt_weekrep',
    title: 'التقرير الأسبوعي',
    sub: 'حصيلة الأسبوع في شاشة واحدة',
    run: function () {
      screen('التقرير الأسبوعي', function (body) {
        var week = lastNDays(7);
        var salah = salahData(), sawm = sawmData(), dhikr = jget(K_DHIKR, {}), wird = jget(K_WIRD, { target: 5, log: {} });
        var salahCount = 0, fullDays = 0;
        week.forEach(function (k) {
          var n = (salah[k] || []).length;
          salahCount += n;
          if (n >= 5) fullDays++;
        });
        var sawmCount = 0;
        week.forEach(function (k) { if ((sawm[k] || 0) > 0) sawmCount++; });
        var dhikrCount = 0;
        week.forEach(function (k) {
          var d = dhikr[k] || {};
          Object.keys(d).forEach(function (x) { dhikrCount += d[x] || 0; });
        });
        var wirdDays = 0;
        week.forEach(function (k) { if ((wird.log[k] || 0) >= wird.target) wirdDays++; });
        var readCards = weekReadCards();
        var pr = readStats();
        var h = '<div class="mtcard"><div class="mtmid">آخر ٧ أيام</div><div class="mtgrid2" style="margin-top:10px">'
          + '<div class="mtkpi"><b>' + ar(salahCount) + '</b><span>صلاة سجلتها</span></div>'
          + '<div class="mtkpi"><b>' + ar(fullDays) + '</b><span>يوم بـ٥ صلوات</span></div>'
          + '<div class="mtkpi"><b>' + ar(sawmCount) + '</b><span>يوم صيام</span></div>'
          + '<div class="mtkpi"><b>' + ar(wirdDays) + '</b><span>يوم خلصت وردك</span></div>'
          + '<div class="mtkpi"><b>' + ar(dhikrCount) + '</b><span>ذكر عدّيته</span></div>'
          + '<div class="mtkpi"><b>' + ar(readCards) + '</b><span>بطاقة قراية</span></div>'
          + '</div></div>';
        if (pr) {
          h += '<div class="mtcard"><div class="mtmid">التقدم في التطبيق</div>'
            + '<div class="mtmuted">' + ar(pr.read) + ' من ' + ar(pr.total) + ' بطاقة (' + ar(Math.round(pr.read * 100 / pr.total)) + '٪).</div>'
            + '<div class="mtprog"><i style="width:' + Math.round(pr.read * 100 / pr.total) + '%"></i></div></div>';
        } else {
          h += '<div class="mtcard mtempty">حزمة الإحصاءات مش موجودة، فعدد البطاقات مش ظاهر هنا. باقي الأرقام من متابعة الحزمة دي.</div>';
        }
        var lines = 'تقرير الأسبوع:\n'
          + 'صلوات: ' + salahCount + ' · أيام كاملة: ' + fullDays + '\n'
          + 'صيام: ' + sawmCount + ' يوم · ورد كامل: ' + wirdDays + ' يوم\n'
          + 'ذكر: ' + dhikrCount + ' · بطاقات قراية: ' + readCards;
        h += '<div class="mtcard"><div class="mtrow"><button class="mtbtn" id="mtCopy">انسخ التقرير كنص</button></div>'
          + '<div class="mtmuted" id="mtCopyMsg" style="margin-top:8px"></div></div>';
        body.innerHTML = h;
        body.querySelector('#mtCopy').onclick = function () {
          var msg = body.querySelector('#mtCopyMsg');
          try {
            if (W.navigator.clipboard && W.navigator.clipboard.writeText) {
              W.navigator.clipboard.writeText(lines);
              msg.textContent = 'اتنسخ. تقدر تلصقه في واتساب.';
            } else {
              msg.textContent = lines.replace(/\n/g, ' · ');
            }
          } catch (e) { msg.textContent = lines.replace(/\n/g, ' · '); }
        };
      });
    }
  };

  /* =====================================================================
     ٨) لوحة اليوم وخريطة الإنجاز
     ===================================================================== */
  var F_BOARD = {
    key: 'mt_board',
    title: 'لوحة اليوم',
    sub: 'أهداف النهاردة وخريطة إنجازك',
    run: function () {
      screen('لوحة اليوم', function (body) {
        var box = el('<div></div>');
        body.appendChild(box);
        function dailyScore(k) {
          var salah = (salahData()[k] || []).length;
          var sawm = (sawmData()[k] || 0) > 0 ? 1 : 0;
          var dhikr = jget(K_DHIKR, {})[k] || {};
          var dhikrN = 0;
          Object.keys(dhikr).forEach(function (x) { dhikrN += dhikr[x] || 0; });
          var wird = (jget(K_WIRD, { target: 5, log: {} }).log[k] || 0) > 0 ? 1 : 0;
          var pts = salah + (sawm ? 2 : 0) + (dhikrN >= 33 ? 2 : 0) + (wird ? 2 : 0);
          return { pts: pts, max: 11, salah: salah, sawm: sawm, dhikr: dhikrN, wird: wird };
        }
        function draw() {
          var t = today();
          var s = dailyScore(t);
          var pct = Math.round(s.pts * 100 / s.max);
          var h = '<div class="mtcard"><div class="mtbig">' + ar(pct) + '٪</div>'
            + '<div class="mtprog"><i style="width:' + pct + '%"></i></div>'
            + '<div class="mtmuted">نقاط النهاردة ' + ar(s.pts) + ' من ' + ar(s.max) + '. بتتحسب من الصلوات والصيام والذكر والورد.</div></div>';
          h += '<div class="mtcard"><div class="mtmid">أهداف النهاردة</div>'
            + '<div class="mtrowline"><div class="mtn">الصلوات الخمس</div><div class="mtmuted">' + ar(s.salah) + ' من ٥</div></div>'
            + '<div class="mtrowline"><div class="mtn">صيام (لو صايم)</div><div class="mtmuted">' + (s.sawm ? '✔' : '—') + '</div></div>'
            + '<div class="mtrowline"><div class="mtn">ذكر ٣٣ على الأقل</div><div class="mtmuted">' + ar(s.dhikr) + '</div></div>'
            + '<div class="mtrowline"><div class="mtn">الورد اليومي</div><div class="mtmuted">' + (s.wird ? '✔' : '—') + '</div></div></div>';
          var days = lastNDays(98);
          var levels = days.map(function (k) {
            var p = dailyScore(k);
            var r = p.pts / p.max;
            return r >= 0.8 ? 4 : r >= 0.6 ? 3 : r >= 0.35 ? 2 : r > 0 ? 1 : 0;
          });
          h += '<div class="mtcard"><div class="mtmid">خريطة إنجاز آخر ١٤ أسبوع</div><div class="mtheat">';
          levels.forEach(function (lv) { h += '<i class="l' + lv + '"></i>'; });
          h += '</div><div class="mtmuted" style="margin-top:8px">كل مربع يوم. الأخضر الغامق = يوم كامل، الفاضي = مفيش تسجيل.</div></div>';
          var wPts = 0;
          days.slice(-7).forEach(function (k) { wPts += dailyScore(k).pts; });
          h += '<div class="mtcard"><div class="mtmid">تحدي الأسبوع</div>'
            + '<div class="mtmuted">هدف الأسبوع ٧ أيام بـ٦٠٪ أو أكتر. الأسبوع ده: ' + ar(wPts) + ' نقطة من ' + ar(77) + '.</div>'
            + '<div class="mtprog"><i style="width:' + Math.round(wPts * 100 / 77) + '%"></i></div></div>';
          box.innerHTML = h;
        }
        draw();
      });
    }
  };

  /* =====================================================================
     ٩) ورد على حسب حالك
     ===================================================================== */
  var STATES = [
    { k: 'زعلان', t: 'اقرا: ﴿فإن مع العسر يسراً﴾ وردد «حسبي الله ونعم الوكيل»، واقرا سورة الشرح.' },
    { k: 'خايف', t: 'اقرا آية الكرسي وخواتيم البقرة، وردد «لا إله إلا أنت سبحانك إني كنت من الظالمين».' },
    { k: 'محتاج صبر', t: 'اقرا ﴿واصبر فإن الله لا يضيع أجر المحسنين﴾، واقرا قصة يوسف عليه السلام.' },
    { k: 'فرحان', t: 'اشكر: «الحمد لله الذي بنعمته تتم الصالحات»، واقرا سورة الرحمن.' },
    { k: 'تايه', t: 'اقرا ﴿اهدنا الصراط المستقيم﴾ وتأملها، واقرا سورة الفاتحة بتدبر.' },
    { k: 'مشغول', t: 'اقرا آية واحدة بس بتدبر، وسبّح ٣٣ مرة. القليل الدائم أحب إلى الله.' }
  ];
  var F_STATE = {
    key: 'mt_state',
    title: 'ورد على حسب حالك',
    sub: 'اختار حالك وهتلاقي ورد يناسبك',
    run: function () {
      screen('ورد على حسب حالك', function (body) {
        var box = el('<div></div>');
        body.appendChild(box);
        function draw() {
          var cur = jget(K_STATE, null);
          var h = '<div class="mtcard"><div class="mtmid">انت حاسس بإيه دلوقتي؟</div><div class="mtchips" style="margin-top:10px">';
          STATES.forEach(function (s) {
            h += '<button class="mtchip' + (cur === s.k ? ' on' : '') + '" data-s="' + esc(s.k) + '">' + esc(s.k) + '</button>';
          });
          h += '</div></div>';
          if (cur) {
            var sel = null;
            STATES.forEach(function (s) { if (s.k === cur) sel = s; });
            if (sel) {
              h += '<div class="mtcard"><div class="mtmid">ورد «' + esc(sel.k) + '»</div>'
                + '<div class="mtmuted" style="font-size:15px;line-height:2">' + esc(sel.t) + '</div>'
                + '<div class="mtrow"><button class="mtbtn" id="mtDone">خلصته</button></div></div>';
            }
          }
          var log = jget('mt9.state.log', []);
          if (log.length) {
            h += '<div class="mtcard"><div class="mtmid">آخر المرات</div>';
            log.slice(-6).reverse().forEach(function (x) {
              h += '<div class="mtrowline"><div class="mtn">' + esc(x.state) + '</div><div class="mtmuted">' + esc(x.date) + '</div></div>';
            });
            h += '</div>';
          }
          box.innerHTML = h;
          Array.prototype.forEach.call(box.querySelectorAll('[data-s]'), function (b) {
            b.onclick = function () { jset(K_STATE, b.getAttribute('data-s')); draw(); };
          });
          var d = box.querySelector('#mtDone');
          if (d) d.onclick = function () {
            var l = jget('mt9.state.log', []);
            l.push({ state: cur, date: today() });
            jset('mt9.state.log', l);
            draw();
          };
        }
        draw();
      });
    }
  };

  /* =====================================================================
     التسجيل
     ===================================================================== */
  var FS = [F_SALAH, F_SAWM, F_KHATMA, F_WIRD, F_DHIKR, F_NOTIFY, F_WEEKREP, F_BOARD, F_STATE];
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

  /* مراقب التذكيرات: يشتغل طول ما التطبيق مفتوح */
  function boot() { try { watchReminders(); } catch (e) {} }
  if (document.readyState === 'loading') { try { document.addEventListener('DOMContentLoaded', boot); } catch (e) {} }
  else setTimeout(boot, 0);

  W.__MT9_FEATURES = FS;
  W.__MT9_API = {
    salah: salahData, sawm: sawmData, due: dueReminders, states: STATES,
    showBanner: showBanner, streak: streak, lastNDays: lastNDays
  };
})(window);
