/* feat_mosquesmap.js — خريطة مساجد مصر أوفلاين بالمدن.
   خريطة تخطيطية بترسم على الجهاز (مفيش خرائط نت ولا صور محمّلة)، والمساجد مجموعة بالمحافظة والمدينة.
   ملف مستقل: مابيلمسش feat.js ولا app.js. التخزين تحت feat.mosquesmap. */
(function () {
  'use strict';
  var W = window;
  if (W.__FT_MOSQUES__) return;
  W.__FT_MOSQUES__ = 1;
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

  /* ---------- المساجد: الاسم والمدينة والمحافظة، والموقع تقريبي على مركز المدينة ---------- */
  var M = [
    { n: 'الجامع الأزهر', c: 'القاهرة', g: 'القاهرة', la: 30.046, lo: 31.263, e: 'بناه جوهر الصقلي في عهد المعز لدين الله الفاطمي سنة ٣٦١هـ / ٩٧٠م.' },
    { n: 'جامع عمرو بن العاص', c: 'القاهرة', g: 'القاهرة', la: 30.010, lo: 31.233, e: 'أول جامع في مصر وأفريقيا، بني في الفسطاط سنة ٢١هـ / ٦٤٢م.' },
    { n: 'جامع أحمد بن طولون', c: 'القاهرة', g: 'القاهرة', la: 30.029, lo: 31.250, e: 'بناه أحمد بن طولون سنة ٢٦٣هـ / ٨٧٦م، ومئذنته الملوية من معالمه.' },
    { n: 'مسجد السلطان حسن', c: 'القاهرة', g: 'القاهرة', la: 30.032, lo: 31.257, e: 'بُني في القرن ٨ الهجري (١٣٥٦–١٣٦٣م) في عهد السلطان حسن بن الناصر محمد بن قلاوون.' },
    { n: 'الجامع الحسيني', c: 'القاهرة', g: 'القاهرة', la: 30.048, lo: 31.263, e: 'في منطقة الحسين جنب خان الخليلي، من أشهر مساجد القاهرة.' },
    { n: 'مسجد السيدة زينب', c: 'القاهرة', g: 'القاهرة', la: 30.032, lo: 31.242, e: 'في حي السيدة زينب، من أكبر مساجد القاهرة.' },
    { n: 'مسجد السيدة نفيسة', c: 'القاهرة', g: 'القاهرة', la: 30.023, lo: 31.252, e: 'في حي السيدة نفيسة على طريق الإمام الشافعي.' },
    { n: 'الجامع الأقمر', c: 'القاهرة', g: 'القاهرة', la: 30.052, lo: 31.261, e: 'جامع فاطمي صغير في شارع المعز، من عهد الآمر بأحكام الله.' },
    { n: 'مجموعة السلطان قلاوون', c: 'القاهرة', g: 'القاهرة', la: 30.050, lo: 31.261, e: 'مجموعة المنصور قلاوون في شارع المعز، من القرن ٧ الهجري.' },
    { n: 'جامع الحاكم بأمر الله', c: 'القاهرة', g: 'القاهرة', la: 30.054, lo: 31.263, e: 'جامع فاطمي كبير في شارع المعز، بدأه الحاكم بأمر الله.' },
    { n: 'مسجد الرفاعي', c: 'القاهرة', g: 'القاهرة', la: 30.033, lo: 31.258, e: 'بُني في مطلع القرن ٢٠ الميلادي (١٩١١) في ميدان القلعة.' },
    { n: 'مسجد الإمام الشافعي', c: 'القاهرة', g: 'القاهرة', la: 30.012, lo: 31.264, e: 'في القرافة الصغرى، من أقدم وأشهر مساجد القاهرة.' },
    { n: 'مسجد أبو العباس المرسي', c: 'الإسكندرية', g: 'الإسكندرية', la: 31.209, lo: 29.885, e: 'في حي الأنفوشي على البحر، من أشهر مساجد الإسكندرية.' },
    { n: 'مسجد القائد إبراهيم', c: 'الإسكندرية', g: 'الإسكندرية', la: 31.201, lo: 29.914, e: 'في محطة الرمل.' },
    { n: 'مسجد النبي دانيال', c: 'الإسكندرية', g: 'الإسكندرية', la: 31.196, lo: 29.906, e: 'في منطقة النبي دانيال.' },
    { n: 'جامع العطارين', c: 'الإسكندرية', g: 'الإسكندرية', la: 31.192, lo: 29.900, e: 'في حي العطارين.' },
    { n: 'المسجد الأحمدي (السيد البدوي)', c: 'طنطا', g: 'الغربية', la: 30.789, lo: 31.000, e: 'من أكبر مساجد الدلتا، في قلب طنطا.' },
    { n: 'مسجد إبراهيم الدسوقي', c: 'دسوق', g: 'كفر الشيخ', la: 31.133, lo: 30.647, e: 'في مدينة دسوق على فرع رشيد.' },
    { n: 'جامع البحر', c: 'دمياط', g: 'دمياط', la: 31.420, lo: 31.815, e: 'من أشهر معالم دمياط، على النيل.' },
    { n: 'مسجد أبو الحجاج الأقصري', c: 'الأقصر', g: 'الأقصر', la: 25.699, lo: 32.639, e: 'داخل معبد الأقصر، من أشهر مساجد الصعيد.' },
    { n: 'مسجد عبد الرحيم القنائي', c: 'قنا', g: 'قنا', la: 26.161, lo: 32.727, e: 'في قلب مدينة قنا.' },
    { n: 'مسجد الصحابة', c: 'شرم الشيخ', g: 'جنوب سيناء', la: 27.915, lo: 34.330, e: 'من أكبر مساجد شرم الشيخ.' },
    { n: 'مسجد الميناء', c: 'الغردقة', g: 'البحر الأحمر', la: 27.257, lo: 33.812, e: 'على كورنيش الغردقة.' }
  ];
  var CITIES = [];
  (function () { var seen = {}; for (var i = 0; i < M.length; i++) { if (!seen[M[i].c]) { seen[M[i].c] = 1; CITIES.push(M[i].c); } } })();

  /* ---------- الخريطة التخطيطية ---------- */
  var MAIN = [[31.6, 25.1], [31.45, 27.0], [31.3, 29.0], [31.2, 29.95], [31.45, 30.4], [31.5, 31.2], [31.45, 31.85], [31.25, 32.3], [31.15, 33.2], [31.1, 33.9], [31.3, 34.25], [29.5, 34.9], [28.6, 34.6], [27.73, 34.25], [28.4, 33.6], [29.3, 33.0], [29.97, 32.55], [29.6, 32.35], [28.35, 33.08], [27.26, 33.81], [26.0, 34.0], [24.7, 35.0], [23.9, 35.5], [22.0, 36.5], [22.0, 25.1]];
  var NILE = [[24.09, 32.90], [25.69, 32.64], [26.16, 32.72], [26.56, 31.69], [27.18, 31.18], [28.09, 30.75], [29.07, 31.10], [30.04, 31.24], [31.04, 31.38], [31.42, 31.81]];
  var ROSETTA = [[30.04, 31.24], [30.6, 30.8], [31.4, 30.4]];
  var BOX = { la0: 21.8, la1: 31.9, lo0: 24.5, lo1: 37.0 };
  function drawMap(cv, sel) {
    var g = cv.getContext('2d');
    var w = cv.width, h = cv.height, pad = 16;
    g.clearRect(0, 0, w, h);
    g.fillStyle = '#0b1a14'; g.fillRect(0, 0, w, h);
    var sx = (w - pad * 2) / (BOX.lo1 - BOX.lo0);
    var sy = (h - pad * 2) / (BOX.la1 - BOX.la0);
    var s = Math.min(sx, sy);
    var ox = (w - (BOX.lo1 - BOX.lo0) * s) / 2, oy = (h - (BOX.la1 - BOX.la0) * s) / 2;
    function px(la, lo) { return [ox + (lo - BOX.lo0) * s, oy + (BOX.la1 - la) * s]; }
    function poly(pts, fill, stroke) {
      g.beginPath();
      for (var i = 0; i < pts.length; i++) { var p = px(pts[i][0], pts[i][1]); if (i === 0) g.moveTo(p[0], p[1]); else g.lineTo(p[0], p[1]); }
      g.closePath();
      if (fill) { g.fillStyle = fill; g.fill(); }
      if (stroke) { g.strokeStyle = stroke; g.lineWidth = 1.4; g.stroke(); }
    }
    function line(pts, col, lw) {
      g.beginPath();
      for (var i = 0; i < pts.length; i++) { var p = px(pts[i][0], pts[i][1]); if (i === 0) g.moveTo(p[0], p[1]); else g.lineTo(p[0], p[1]); }
      g.strokeStyle = col; g.lineWidth = lw; g.stroke();
    }
    poly(MAIN, '#12281f', '#3a7d61');
    line(NILE, '#3f9ad6', 2);
    line(ROSETTA, '#3f9ad6', 1.2);
    g.fillStyle = 'rgba(160,200,230,.35)'; g.font = '11px sans-serif'; g.textAlign = 'center';
    g.fillText('البحر المتوسط', w / 2, oy + 4);
    g.save();
    g.translate(w - 12, h / 2); g.rotate(Math.PI / 2);
    g.fillStyle = 'rgba(160,200,230,.3)'; g.fillText('البحر الأحمر', 0, 0);
    g.restore();
    var rects = [];
    function free(r) {
      for (var i = 0; i < rects.length; i++) {
        var q = rects[i];
        if (!(r[2] < q[0] || r[0] > q[2] || r[3] < q[1] || r[1] > q[3])) return false;
      }
      return true;
    }
    for (var k = 0; k < M.length; k++) {
      var mo = M[k], pt = px(mo.la, mo.lo);
      var on = !sel || sel === mo.c;
      g.beginPath(); g.arc(pt[0], pt[1], on ? 4 : 2.4, 0, Math.PI * 2);
      g.fillStyle = on ? '#25d08c' : 'rgba(37,208,140,.32)'; g.fill();
    }
    for (var c = 0; c < CITIES.length; c++) {
      var city = CITIES[c], first = null;
      for (var j = 0; j < M.length; j++) if (M[j].c === city) { first = M[j]; break; }
      if (!first) continue;
      if (sel && sel !== city) continue;
      var cp = px(first.la, first.lo);
      g.font = (sel === city ? 'bold 13px' : '11px') + ' sans-serif';
      var tw = g.measureText(city).width;
      var OFFS = [[8, 3], [-8 - tw, 3], [8, -12], [-8 - tw, -12], [8, 17], [-8 - tw, 17]];
      var r1 = null, ox2 = 0, oy2 = 0;
      for (var f = 0; f < OFFS.length; f++) {
        var cand = [cp[0] + OFFS[f][0] - 2, cp[1] + OFFS[f][1] - 12, cp[0] + OFFS[f][0] + tw + 6, cp[1] + OFFS[f][1] + 5];
        if (sel === city || free(cand)) { r1 = cand; ox2 = OFFS[f][0]; oy2 = OFFS[f][1]; break; }
      }
      if (!r1) continue;
      rects.push(r1);
      g.fillStyle = 'rgba(8,25,18,.78)';
      g.fillRect(r1[0], r1[1], tw + 8, 17);
      g.fillStyle = sel === city ? '#eafff5' : 'rgba(234,255,245,.75)';
      g.textAlign = 'left';
      g.fillText(city, cp[0] + ox2, cp[1] + oy2);
      if (sel === city) {
        g.beginPath(); g.arc(cp[0], cp[1], 9, 0, Math.PI * 2);
        g.strokeStyle = '#25d08c'; g.lineWidth = 1.6; g.stroke();
      }
    }
    g.fillStyle = 'rgba(255,255,255,.4)'; g.font = '10px sans-serif'; g.textAlign = 'right';
    g.fillText('خريطة تخطيطية — المواقع تقريبية', w - 10, h - 8);
  }

  /* ---------- الشاشة ---------- */
  function mainScreen() {
    screen('خريطة مساجد مصر', function (v) {
      var sel = store('mosquesmap.city') || '';
      var fav = store('mosquesmap.fav') || [];
      v.appendChild(el('<div class="fthint">' + ad(M.length) + ' مسجد في ' + ad(CITIES.length) + ' مدينة. الخريطة تخطيطية بترسم على الجهاز، والمواقع على مركز المدينة تقريبًا — مفيش خرائط ولا نت.</div>'));
      var cv = document.createElement('canvas');
      cv.width = 760; cv.height = 640;
      cv.style.cssText = 'width:100%;border-radius:14px;margin:0 0 10px;background:#0b1a14';
      v.appendChild(cv);
      var chips = el('<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px"></div>');
      v.appendChild(chips);
      var search = el('<input type="search" placeholder="دوّر باسم المسجد أو المدينة…" style="width:100%;padding:11px;border-radius:12px;border:1px solid #25d08c;background:#0f1a15;color:#7ee0b8;margin:0 0 10px" />');
      v.appendChild(search);
      var list = el('<div class="ftlist"></div>');
      v.appendChild(list);

      function drawChips() {
        chips.innerHTML = '';
        var all = el('<button class="ftpill" style="cursor:pointer;' + (sel ? '' : 'background:#25d08c;color:#04140c') + '">كل المدن</button>');
        all.onclick = function () { sel = ''; store('mosquesmap.city', ''); render(); };
        chips.appendChild(all);
        for (var i = 0; i < CITIES.length; i++) {
          (function (c) {
            var on = sel === c;
            var b = el('<button class="ftpill" style="cursor:pointer;' + (on ? 'background:#25d08c;color:#04140c' : '') + '">' + esc(c) + '</button>');
            b.onclick = function () { sel = (sel === c ? '' : c); store('mosquesmap.city', sel); render(); };
            chips.appendChild(b);
          })(CITIES[i]);
        }
      }
      function card(mo) {
        screen(mo.n, function (v2) {
          v2.appendChild(el('<div class="ftcard"><div class="ftq">' + esc(mo.n) + '</div><div class="fta" style="font-size:16px">' + (mo.c === mo.g ? 'محافظة ' + esc(mo.g) : esc(mo.c) + ' — محافظة ' + esc(mo.g)) + '</div>' + (mo.e ? '<div class="ftsec">' + esc(mo.e) + '</div>' : '') + '<div class="ftsec">الموقع على الخريطة تقريبي (مركز المدينة).</div></div>'));
          var isFav = fav.indexOf(mo.n) >= 0;
          var f = btn(isFav ? 'شيلها من المفضلة' : 'حفظ في المفضلة', true);
          f.onclick = function () {
            var i = fav.indexOf(mo.n);
            if (i >= 0) fav.splice(i, 1); else fav.push(mo.n);
            store('mosquesmap.fav', fav);
            f.textContent = fav.indexOf(mo.n) >= 0 ? 'شيلها من المفضلة' : 'حفظ في المفضلة';
          };
          v2.appendChild(f);
          var sh = btn('شارك', true);
          sh.onclick = function () {
            var t = mo.n + ' — ' + mo.c + ' (' + mo.g + ')' + (mo.e ? '\n' + mo.e : '');
            if (navigator.share) { navigator.share({ text: t }).catch(function () {}); return; }
            try { var ta = document.createElement('textarea'); ta.value = t; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta); v2.appendChild(el('<div class="exp">اتنسخ ✔</div>')); } catch (e) {}
          };
          v2.appendChild(sh);
          var on = btn('علّمها على الخريطة');
          on.onclick = function () { sel = mo.c; store('mosquesmap.city', sel); closeTop(); render(); };
          v2.appendChild(on);
        });
      }
      function render() {
        drawMap(cv, sel);
        drawChips();
        list.innerHTML = '';
        var q = String(search.value || '').trim();
        var shown = 0;
        for (var i = 0; i < M.length; i++) {
          var mo = M[i];
          if (sel && mo.c !== sel) continue;
          if (q && (mo.n + ' ' + mo.c + ' ' + mo.g).indexOf(q) < 0) continue;
          shown++;
          var star = fav.indexOf(mo.n) >= 0 ? '★ ' : '';
          var row = el('<div role="button" tabindex="0" class="ftrow"><span class="r">' + star + esc(mo.n) + '</span><span class="c">' + esc(mo.c) + '</span></div>');
          (function (m2) { row.onclick = function () { card(m2); }; row.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } }; })(mo);
          list.appendChild(row);
        }
        if (!shown) list.appendChild(el('<div class="fthint">مفيش مسجد بالاسم أو المدينة دي في القائمة.</div>'));
      }
      search.oninput = render;
      render();
    });
  }

  var LIST = [{ key: 'mosquesmap', title: 'خريطة مساجد مصر', sub: 'مساجد مشهورة بالمدن على خريطة أوفلاين', run: mainScreen }];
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
    if (!F || !F.push || W.__FT_MOSQUES_REG) return;
    W.__FT_MOSQUES_REG = 1;
    for (var i = 0; i < LIST.length; i++) F.push(LIST[i]);
    try { if (W.__FT_ALL) W.__FT_ALL = F.slice(); } catch (e) {}
    addTiles();
  }
  if (W.__FT_FEATURES) reg();
  else { document.addEventListener('DOMContentLoaded', reg); W.addEventListener('load', reg); }
})();
