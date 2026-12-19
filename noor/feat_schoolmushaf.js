/* feat_schoolmushaf.js — المصحف المدرسي: قراءة صفحة صفحة بوضع توفير، ورد يومي للمدرسة، وحفظ آية آية.
   النص من نص القرآن الموجود في التطبيق (QTEXT) وخريطة الصفحات (MUSHAF_PAGES). كله أوفلاين.
   ملف مستقل: مابيلمسش feat.js ولا app.js. التخزين تحت feat.schoolmushaf. */
(function () {
  'use strict';
  var W = window;
  if (W.__FT_SCHOOLMUSHAF__) return;
  W.__FT_SCHOOLMUSHAF__ = 1;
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

  function pages() { return W.MUSHAF_PAGES || []; }
  function suras() { return (W.QTEXT && W.QTEXT.s) || []; }
  function sName(i) { return (W.SURA_NAMES && W.SURA_NAMES[i - 1]) || ('سورة ' + ad(i)); }
  function ayah(s, a) { try { var T = suras(); return (T[s - 1] && T[s - 1][a - 1]) || ''; } catch (e) { return ''; } }
  function basmala() { try { return (W.QTEXT && W.QTEXT.b) || ''; } catch (e) { return ''; } }
  function cfg() { return store('schoolmushaf') || { saving: true, page: 1, plan: null, done: {}, last: '' }; }
  function saveCfg(c) { store('schoolmushaf', c); }
  function todayKey() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }

  /* ---------- قراءة صفحة ---------- */
  function pageText(pg) {
    var P = pages(), T = suras(), html = '', n = pg.n || [pg.s];
    for (var i = 0; i < n.length; i++) {
      var sx = n[i];
      var total = (T[sx - 1] && T[sx - 1].length) || 0;
      var start = (sx === pg.s) ? pg.a : 1;
      var end = (sx === pg.es) ? pg.ea : total;
      if (!total) continue;
      html += '<div style="text-align:center;color:#25d08c;font-size:16px;margin:12px 0 6px">سورة ' + esc(sName(sx)) + '</div>';
      if (sx !== 1 && sx !== 9) html += '<div style="text-align:center;font-size:17px;margin-bottom:8px">' + esc(basmala()) + '</div>';
      for (var a = start; a <= end; a++) {
        var t = ayah(sx, a);
        if (!t) continue;
        html += '<span>' + esc(t) + ' <span style="color:#25d08c;font-size:14px">﴿' + ad(a) + '﴾</span> </span>';
      }
    }
    return html;
  }
  function reader(startPage) {
    var c = cfg();
    var P = pages();
    if (!P.length) { screen('المصحف المدرسي', function (v) { v.appendChild(el('<div class="fthint">خريطة صفحات المصحف مش محمّلة في النسخة دي.</div>')); }); return; }
    var idx = Math.max(1, Math.min(P.length, startPage || c.page || 1));
    screen('المصحف المدرسي', function (v) {
      var nav = el('<div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-bottom:8px"></div>');
      var prev = btn('‹ السابقة', true), next = btn('التالية ›', true);
      var inp = el('<input type="number" min="1" max="' + P.length + '" value="' + idx + '" style="width:74px;text-align:center;padding:8px;border-radius:10px;border:1px solid #25d08c;background:#0f1a15;color:#7ee0b8" />');
      var go = btn('افتح');
      var savB = el('<button class="ftpill" style="cursor:pointer"></button>');
      nav.appendChild(prev); nav.appendChild(inp); nav.appendChild(go); nav.appendChild(next); nav.appendChild(savB);
      v.appendChild(nav);
      var head = el('<div></div>'), body = el('<div></div>'), foot = el('<div class="fthint"></div>');
      v.appendChild(head); v.appendChild(body); v.appendChild(foot);
      function render() {
        var pg = P[idx - 1];
        c.page = idx; saveCfg(c);
        inp.value = idx;
        savB.textContent = c.saving ? 'وضع التوفير: شغّال' : 'وضع التوفير: مقفول';
        head.innerHTML = '';
        head.appendChild(el('<div class="ftpill">صفحة ' + ad(pg.p) + ' من ' + ad(P.length) + ' · ' + esc(sName(pg.s)) + ' ' + ad(pg.a) + (pg.es !== pg.s ? ' — ' + esc(sName(pg.es)) + ' ' + ad(pg.ea) : ' — ' + ad(pg.ea)) + '</div>'));
        body.innerHTML = '';
        var box = el('<div style="line-height:2.3;font-size:21px;text-align:right;padding:' + (c.saving ? '10px' : '16px') + ';border-radius:14px;background:' + (c.saving ? '#ffffff' : 'rgba(255,255,255,.05)') + ';color:' + (c.saving ? '#111' : '#eafff5') + '"></div>');
        box.innerHTML = pageText(pg);
        body.appendChild(box);
        foot.textContent = 'صفحة ' + ad(pg.p) + ' · ' + ad(idx) + '/' + ad(P.length) + ' · النص من نص القرآن اللي جوه التطبيق.';
      }
      prev.onclick = function () { if (idx > 1) { idx--; render(); } };
      next.onclick = function () { if (idx < P.length) { idx++; render(); } };
      go.onclick = function () { var n2 = parseInt(inp.value, 10); if (n2 >= 1 && n2 <= P.length) { idx = n2; render(); } };
      savB.onclick = function () { c.saving = !c.saving; saveCfg(c); render(); };
      render();
      var mark = btn('علّم الصفحة في ورد المدرسة', true);
      mark.onclick = function () {
        var pg = P[idx - 1];
        c.done = c.done || {};
        c.done[pg.p] = 1;
        c.last = todayKey();
        saveCfg(c);
        foot.textContent = 'صفحة ' + ad(pg.p) + ' اتعلّمت في الورد ✔';
      };
      v.appendChild(mark);
    });
  }

  /* ---------- ورد المدرسة ---------- */
  function planScreen() {
    screen('ورد المدرسة', function (v) {
      var c = cfg(), P = pages();
      var pl = c.plan;
      if (!pl) {
        v.appendChild(el('<div class="fthint">حدّد ورد المدرسة: من صفحة لكام صفحة، وكام صفحة في اليوم. الورد بيتحفظ ويتابَع يوم بيوم.</div>'));
        var f = el('<input type="number" value="1" min="1" max="' + P.length + '" style="width:100px;padding:10px;border-radius:10px;border:1px solid #25d08c;background:#0f1a15;color:#7ee0b8;margin:0 6px 8px 0" />');
        var t = el('<input type="number" value="20" min="1" max="' + P.length + '" style="width:100px;padding:10px;border-radius:10px;border:1px solid #25d08c;background:#0f1a15;color:#7ee0b8;margin:0 0 8px" />');
        var d = el('<input type="number" value="2" min="1" max="20" style="width:100px;padding:10px;border-radius:10px;border:1px solid #25d08c;background:#0f1a15;color:#7ee0b8;margin:0 0 8px" />');
        v.appendChild(el('<div class="fthint">من صفحة</div>')); v.appendChild(f);
        v.appendChild(el('<div class="fthint">لصفحة</div>')); v.appendChild(t);
        v.appendChild(el('<div class="fthint">كام صفحة في اليوم</div>')); v.appendChild(d);
        var mk = btn('ابدأ الورد');
        var msg = el('<div class="exp"></div>');
        mk.onclick = function () {
          var a = Math.max(1, Math.min(P.length, parseInt(f.value, 10) || 1));
          var b = Math.max(a, Math.min(P.length, parseInt(t.value, 10) || 20));
          var per = Math.max(1, Math.min(20, parseInt(d.value, 10) || 2));
          c.plan = { a: a, b: b, per: per, at: Date.now() };
          c.done = {};
          saveCfg(c);
          closeTop(); planScreen();
        };
        v.appendChild(mk); v.appendChild(msg);
        return;
      }
      var total = pl.b - pl.a + 1;
      var doneN = 0;
      for (var p = pl.a; p <= pl.b; p++) if (c.done && c.done[p]) doneN++;
      var pct = Math.round(doneN / total * 100);
      var leftDays = Math.max(0, Math.ceil((total - doneN) / pl.per));
      var dWord = leftDays === 1 ? 'يوم واحد' : (leftDays === 2 ? 'يومين' : (leftDays >= 3 && leftDays <= 10 ? ad(leftDays) + ' أيام' : ad(leftDays) + ' يوم'));
      v.appendChild(el('<div class="ftcard"><div class="ftq">من صفحة ' + ad(pl.a) + ' لصفحة ' + ad(pl.b) + '</div><div class="fta" style="font-size:16px">' + ad(doneN) + ' من ' + ad(total) + ' صفحة · ' + ad(pl.per) + ' صفحة في اليوم</div><div style="height:10px;border-radius:99px;background:rgba(255,255,255,.09);overflow:hidden;margin:8px 0"><i style="display:block;height:100%;width:' + pct + '%;background:#25d08c"></i></div><div class="ftsec">باقي ' + dWord + ' تقريبًا على الحساب ده.</div></div>'));
      var nextP = 0;
      for (var q = pl.a; q <= pl.b; q++) if (!(c.done && c.done[q])) { nextP = q; break; }
      if (nextP) {
        var goB = btn('اقرا ورد النهاردة — من صفحة ' + ad(nextP));
        goB.onclick = function () { reader(nextP); };
        v.appendChild(goB);
      } else {
        v.appendChild(el('<div class="ftcard"><div class="ftq">خلصت الورد كله ✔</div><div class="fta" style="font-size:16px">تقدر تبدأ ورد جديد.</div></div>'));
      }
      var lst = el('<div class="ftlist"></div>');
      v.appendChild(el('<div class="fthint">صفحات الورد — دوس على صفحة تفتحها، والدوس المطوّل يعلّمها.</div>'));
      for (var r = pl.a; r <= pl.b; r++) {
        (function (pg) {
          var on = !!(c.done && c.done[pg]);
          var row = el('<div role="button" tabindex="0" class="ftrow"><span class="r">' + (on ? '✔ ' : '') + 'صفحة ' + ad(pg) + '</span><span class="c">' + (on ? 'خلصت' : 'افتح') + '</span></div>');
          row.onclick = function () { reader(pg); };
          row.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } };
          row.addEventListener('contextmenu', function (e) {
            e.preventDefault();
            c.done = c.done || {};
            if (c.done[pg]) delete c.done[pg]; else c.done[pg] = 1;
            saveCfg(c); closeTop(); planScreen();
          });
          lst.appendChild(row);
        })(r);
      }
      v.appendChild(lst);
      var reset = btn('ورد جديد', true);
      reset.onclick = function () { c.plan = null; saveCfg(c); closeTop(); planScreen(); };
      v.appendChild(reset);
    });
  }

  /* ---------- حفظ آية آية ---------- */
  function hifzScreen() {
    screen('حفظ مدرسي', function (v) {
      var T = suras();
      if (!T.length) { v.appendChild(el('<div class="fthint">نص القرآن مش محمّل في النسخة دي.</div>')); return; }
      var c = cfg();
      var pos = c.hifz || { s: 1, a: 1 };
      var hidden = true, reps = 0;
      function render() {
        v.innerHTML = '';
        var total = (T[pos.s - 1] || []).length || 0;
        v.appendChild(el('<div class="ftpill">سورة ' + esc(sName(pos.s)) + ' · آية ' + ad(pos.a) + ' من ' + ad(total) + '</div>'));
        var box = el('<div class="ftcard" style="font-size:22px;line-height:2.2;text-align:right;min-height:90px;background:#fff;color:#111"></div>');
        box.textContent = hidden ? '••••• (الآية مخفية — دوس «اعرض» أو حاول تقراها من حفظك)' : ayah(pos.s, pos.a);
        v.appendChild(box);
        var row = el('<div style="display:flex;gap:6px;flex-wrap:wrap;margin:6px 0"></div>');
        var sh = btn(hidden ? 'اعرض الآية' : 'خبّي الآية');
        sh.onclick = function () { hidden = !hidden; render(); };
        var rp = btn('+ تكرار (' + ad(reps) + ')', true);
        rp.onclick = function () { reps++; render(); };
        row.appendChild(sh); row.appendChild(rp);
        v.appendChild(row);
        var nav = el('<div style="display:flex;gap:6px;flex-wrap:wrap"></div>');
        var prev = btn('‹ آية', true), next = btn('آية ›', true);
        prev.onclick = function () {
          if (pos.a > 1) pos.a--; else if (pos.s > 1) { pos.s--; pos.a = (T[pos.s - 1] || []).length; }
          c.hifz = pos; saveCfg(c); reps = 0; hidden = true; render();
        };
        next.onclick = function () {
          if (pos.a < total) pos.a++; else if (pos.s < T.length) { pos.s++; pos.a = 1; }
          c.hifz = pos; saveCfg(c); reps = 0; hidden = true; render();
        };
        nav.appendChild(prev); nav.appendChild(next);
        v.appendChild(nav);
        var ss = el('<div style="display:flex;gap:6px;align-items:center;margin-top:8px"></div>');
        var sInp = el('<input type="number" min="1" max="114" value="' + pos.s + '" style="width:80px;text-align:center;padding:8px;border-radius:10px;border:1px solid #25d08c;background:#0f1a15;color:#7ee0b8" />');
        var sGo = btn('روح للسورة', true);
        sGo.onclick = function () { var x = parseInt(sInp.value, 10); if (x >= 1 && x <= 114) { pos.s = x; pos.a = 1; c.hifz = pos; saveCfg(c); render(); } };
        ss.appendChild(sInp); ss.appendChild(sGo);
        v.appendChild(ss);
        v.appendChild(el('<div class="fthint">التكرار بيتصفّر لما تنقل لآية جديدة، ومكانك محفوظ لما تقفل الشاشة.</div>'));
      }
      render();
    });
  }

  function mainScreen() {
    screen('المصحف المدرسي', function (v) {
      var c = cfg(), P = pages();
      v.appendChild(el('<div class="fthint">وضع توفير للقراءة المدرسية: نص الصفحة بخلفية بيضا وحبر أسود من غير صور ولا حركات، مع ورد يومي وتحفيظ آية آية. ' + (P.length ? ad(P.length) + ' صفحة.' : '') + '</div>'));
      var r = btn('اقرا صفحة');
      r.onclick = function () { reader(c.page || 1); };
      var w = btn('ورد المدرسة' + (c.plan ? ' — شغّال' : ''));
      w.onclick = function () { planScreen(); };
      var h = btn('حفظ آية آية', true);
      h.onclick = function () { hifzScreen(); };
      var s = btn(c.saving ? 'وضع التوفير: شغّال — اقفله' : 'وضع التوفير: مقفول — شغّله', true);
      s.onclick = function () { c.saving = !c.saving; saveCfg(c); closeTop(); mainScreen(); };
      v.appendChild(r); v.appendChild(w); v.appendChild(h); v.appendChild(s);
      var doneN = 0;
      if (c.done) for (var k in c.done) if (c.done[k]) doneN++;
      v.appendChild(el('<div class="ftcard"><div class="ftq">إنجازك</div><div class="fta" style="font-size:16px">' + ad(doneN) + ' صفحة متعلمة · آخر صفحة مفتوحة: ' + ad(c.page || 1) + '</div></div>'));
    });
  }

  var LIST = [{ key: 'schoolmushaf', title: 'المصحف المدرسي', sub: 'وضع توفير · ورد يومي · تحفيظ', run: mainScreen }];
  function addTiles() {
    try {
      var g = document.getElementById('ftgrid');
      if (!g) return;
      for (var i = 0; i < LIST.length; i++) {
        var f = LIST[i];
        if (g.querySelector('[data-ft="' + f.key + '"]')) continue;
        var t = el('<div role="button" tabindex="0" class="tile" data-ft="' + f.key + '">' + esc(f.title) + '<small>' + esc(f.sub || '') + '</small></div>');
        (function (k2) { t.onclick = function () { try { W.__FT_OPEN(k2); } catch (e) {} }; t.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } }; })(f.key);
        g.appendChild(t);
      }
    } catch (e) {}
  }
  function reg() {
    var F = W.__FT_FEATURES;
    if (!F || !F.push || W.__FT_SCHOOLMUSHAF_REG) return;
    W.__FT_SCHOOLMUSHAF_REG = 1;
    for (var i = 0; i < LIST.length; i++) F.push(LIST[i]);
    try { if (W.__FT_ALL) W.__FT_ALL = F.slice(); } catch (e) {}
    addTiles();
  }
  if (W.__FT_FEATURES) reg();
  else { document.addEventListener('DOMContentLoaded', reg); W.addEventListener('load', reg); }
})();
