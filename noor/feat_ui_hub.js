/* إعدادات الشكل — مكان واحد لكل خيارات الواجهة. أوفلاين بالكامل.
   ملف مستقل: بيسجّل مميزاته في __FT_FEATURES بعد ما feat.js يجهز، وما بيعدّلش feat.js ولا app.js.
   التخزين: feat.ui_hub (آخر فتحة بس) */
(function () {
  'use strict';
  var W = window;
  if (W.__NOOR_UIHUB__) return;
  W.__NOOR_UIHUB__ = 1;

  function el(h) { var d = document.createElement('div'); d.innerHTML = String(h).trim(); return d.firstChild; }
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ar(n) { try { return Number(n).toLocaleString('ar-EG'); } catch (e) { return String(n); } }
  function jget(k, d) { try { var v = W.localStorage.getItem(k); return (v === null || v === undefined) ? d : JSON.parse(v); } catch (e) { return d; } }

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

  /* ---------- الوضع الليلي: جوه الحزمة نفسها ---------- */
  var NKEY = 'feat.ui_night';
  var NIGHT_CSS = [
    'html.nui-night body{background:#0b0f14 !important;color:#e8eef5 !important}',
    'html.nui-night .grid .tile,html.nui-night .row,html.nui-night .q,html.nui-night .stat,html.nui-night .upd,html.nui-night .story,html.nui-night .verse{background:#121a23 !important;border-color:#243040 !important;color:#e8eef5 !important}',
    'html.nui-night .tile small,html.nui-night .hint,html.nui-night .exp,html.nui-night .meta,html.nui-night .row .c,html.nui-night .dsec,html.nui-night .bar{color:#93a4b8 !important}',
    'html.nui-night .qt{color:#f1f6fb !important}',
    'html.nui-night .btn{background:#1f6f43 !important;color:#ffffff !important}',
    'html.nui-night .btn.ghost,html.nui-night .chip,html.nui-night #backBtn{background:#1a2431 !important;color:#dbe6f2 !important;border-color:#2b3a4c !important}',
    'html.nui-night .chip.on{background:#2563eb !important;color:#ffffff !important}',
    'html.nui-night .opt{background:#16202b !important;color:#e8eef5 !important;border-color:#2b3a4c !important}',
    'html.nui-night .opt.ok{background:#1a7f37 !important}',
    'html.nui-night .opt.bad{background:#a32626 !important}',
    'html.nui-night .search,html.nui-night .ftin{background:#0f1720 !important;color:#e8eef5 !important;border-color:#2b3a4c !important}',
    'html.nui-night .pill{background:#16202b !important;color:#9fb0c3 !important}',
    'html.nui-night .info{border-color:#243040 !important}',
    'html.nui-night .ftov{background:#0b0f14 !important;color:#e8eef5 !important}',
    'html.nui-night .ftbar{background:#121a23 !important;border-color:#243040 !important}',
    'html.nui-night .ftrow,html.nui-night .ftcard{background:#121a23 !important;border-color:#243040 !important;color:#e8eef5 !important}'
  ].join('\n');

  function nightState() {
    var s = jget(NKEY, null);
    if (!s || typeof s !== 'object') s = {};
    if (s.mode !== 'on' && s.mode !== 'off' && s.mode !== 'auto') s.mode = 'off';
    s.dim = (typeof s.dim === 'number' && s.dim >= 0 && s.dim <= 70) ? s.dim : 0;
    return s;
  }
  function nightSave(s) { try { W.localStorage.setItem(NKEY, JSON.stringify(s)); } catch (e) {} }
  function nightCss() {
    if (document.getElementById('nuiNightCss')) return;
    var st = document.createElement('style');
    st.id = 'nuiNightCss';
    st.textContent = NIGHT_CSS;
    document.head.appendChild(st);
  }
  var dimEl = null;
  function nightDim(v) {
    if (!dimEl) {
      dimEl = document.createElement('div');
      dimEl.id = 'nuiDim';
      dimEl.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:9990;background:#000;opacity:0;transition:opacity .2s';
      document.body.appendChild(dimEl);
    }
    dimEl.style.opacity = String((v || 0) / 100);
  }
  function nightNow() { var h = new Date().getHours(); return (h >= 18 || h < 6); }
  function nightApply() {
    var s = nightState();
    var on = (s.mode === 'on') || (s.mode === 'auto' && nightNow());
    nightCss();
    try { document.documentElement.classList.toggle('nui-night', on); } catch (e) {}
    nightDim(on ? s.dim : 0);
  }
  nightApply();
  setInterval(nightApply, 60000);

  function nightScreen() {
    screen('الوضع الليلي', function (v) {
      v.innerHTML = '';
      var s = nightState();
      var on = (s.mode === 'on') || (s.mode === 'auto' && nightNow());
      v.appendChild(el('<div class="ftpill">الوضع دلوقتي: ' + (on ? 'ليلي' : 'نهاري') + '</div>'));
      v.appendChild(el('<div class="fthint">بيغيّر كل الشاشات لخلفية غامقة، وبيتحفظ بعد ما تقفل التطبيق. مفيش نت ومفيش تحميل.</div>'));
      var bar = el('<div style="display:flex;gap:6px;flex-wrap:wrap;margin:10px 0"></div>');
      [['off', 'نهاري'], ['on', 'ليلي'], ['auto', 'تلقائي بعد المغرب']].forEach(function (p) {
        var b = el('<button class="ftbtn' + (s.mode === p[0] ? '' : ' ghost') + '" style="flex:1;min-width:110px">' + p[1] + '</button>');
        b.onclick = function () { var s2 = nightState(); s2.mode = p[0]; nightSave(s2); nightApply(); rerun(nightScreen); };
        bar.appendChild(b);
      });
      v.appendChild(bar);
      v.appendChild(el('<div class="fthint">تخفيت زيادة للقراية بالليل</div>'));
      var db = el('<div style="display:flex;gap:6px;flex-wrap:wrap;margin:10px 0"></div>');
      [[0, 'من غير'], [20, 'خفيف'], [35, 'متوسط'], [50, 'قوي'], [70, 'أقوى']].forEach(function (p) {
        var b = el('<button class="ftbtn' + (s.dim === p[0] ? '' : ' ghost') + '" style="flex:1;min-width:70px">' + p[1] + '</button>');
        b.onclick = function () { var s2 = nightState(); s2.dim = p[0]; nightSave(s2); nightApply(); rerun(nightScreen); };
        db.appendChild(b);
      });
      v.appendChild(db);
      var t = el('<button class="ftbtn ghost">رجّع الافتراضي</button>');
      t.onclick = function () { nightSave({ mode: 'off', dim: 0 }); nightApply(); rerun(nightScreen); };
      v.appendChild(t);
      var bk = el('<button class="ftbtn ghost">رجوع للإعدادات</button>');
      bk.onclick = function () { rerun(main); };
      v.appendChild(bk);
    });
  }

  var ITEMS = [
    { key: 'ui_night', n: 'الوضع الليلي', d: 'خلفية غامقة وتخفيت للقراية بالليل', local: nightScreen },
    { key: 'ui_read', n: 'قراية مريحة', d: 'حجم النص وتباعده ولون الورق' },
    { key: 'ui_scale', n: 'حجم الواجهة', d: 'كبّر كل حاجة في التطبيق مرة واحدة' },
    { key: 'ui_search', n: 'بحث شامل', d: 'دوّر في كل كروت التطبيق مرة واحدة' },
    { key: 'ui_guide', n: 'دليل سريع', d: 'تلات شاشات بتشرح التطبيق' }
  ];

  function stateOf(key) {
    if (key === 'ui_night') {
      var s = jget('feat.ui_night', {}) || {};
      var m = s.mode === 'on' ? 'ليلي' : (s.mode === 'auto' ? 'تلقائي' : 'نهاري');
      return m + (s.dim ? (' \u00B7 تخفيت ' + ar(s.dim) + '٪') : '');
    }
    if (key === 'ui_read') {
      var r = jget('feat.ui_read', {}) || {};
      return 'نص ' + ar(r.fs || 100) + '٪' + (r.paper ? ' \u00B7 ورق ملوّن' : '');
    }
    if (key === 'ui_scale') {
      var z = jget('feat.ui_scale', {}) || {};
      return 'الحجم ' + ar(Math.round((z.zoom || 1) * 100)) + '٪';
    }
    if (key === 'ui_search') {
      var f = jget('feat.ui_search.fav', []) || [];
      return ar(f.length) + ' محفوظ';
    }
    return '';
  }

  function open(key) {
    if (typeof W.__FT_OPEN === 'function') { if (W.__FT_OPEN(key)) return; }
    var arr = W.__FT_FEATURES || [];
    for (var i = 0; i < arr.length; i++) if (arr[i].key === key) { arr[i].run(); return; }
    alert('الحزمة دي مش مسطبة في النسخة.');
  }

  function main() {
    screen('إعدادات الشكل', function (v) {
      v.innerHTML = '';
      v.appendChild(el('<div class="fthint">كل خيارات الشكل في مكان واحد. كل اختيار بيتحفظ لوحده ويفضل بعد ما تقفل التطبيق.</div>'));
      ITEMS.forEach(function (it) {
        var row = el('<div class="ftrow" style="align-items:center"><span class="t">' + esc(it.n) + '<span class="ftsec" style="display:block;margin-top:4px">' + esc(it.d) + '</span></span><span class="c">' + esc(stateOf(it.key)) + '</span></div>');
        row.onclick = function () { if (it.local) it.local(); else open(it.key); };
        v.appendChild(row);
      });
      v.appendChild(el('<div class="fthint">دوس على أي سطر يفتح إعداداته.</div>'));
      var re = el('<button class="ftbtn ghost">حدّث الحالة</button>');
      re.onclick = function () { rerun(main); };
      v.appendChild(re);
    });
  }

  var registered = 0;
  function reg() {
    if (registered) return true;
    var arr = W.__FT_FEATURES;
    if (!arr) return false;
    arr.push({ key: 'ui_hub', title: 'إعدادات الشكل', sub: 'كل خيارات الواجهة في مكان واحد', run: main });
    registered = 1;
    return true;
  }
  if (!reg()) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', reg);
    var tries = 0, t = setInterval(function () { if (reg() || ++tries > 200) clearInterval(t); }, 50);
  }
})();
