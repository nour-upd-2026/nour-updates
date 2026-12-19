/* ملخص السنة: أرقام السنة كلها من سجل التطبيق — أوفلاين بالكامل، مفيش أي قراءة من النت.
   ملف مستقل: بيسجّل مميزاته في __FT_FEATURES بعد ما feat.js يجهز، وما بيعدّلش feat.js ولا app.js ولا أي ملف موجود.
   التخزين: feat.weekly (آخر فتح بس) — الأرقام بتتقرا من مفاتيح التطبيق التانية زي ما هي. */
(function () {
  'use strict';
  var W = window;
  if (W.__NOOR_WEEKLY__) return;
  W.__NOOR_WEEKLY__ = 1;

  function el(h) { var d = document.createElement('div'); d.innerHTML = String(h).trim(); return d.firstChild; }
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ar(n) { try { return Number(n).toLocaleString('ar-EG'); } catch (e) { return String(n); } }
  function jget(k, d) { try { var v = W.localStorage.getItem(k); return (v === null || v === undefined) ? d : JSON.parse(v); } catch (e) { return d; } }
  function jset(k, v) { try { W.localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function p2(n) { n = Math.floor(n); return (n < 10 ? '0' : '') + n; }
  function dayKey(d) { d = d || new Date(); return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); }
  function arYear(y) {
    var s = String(y), out = '', d = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
    for (var i = 0; i < s.length; i++) out += (s.charAt(i) >= '0' && s.charAt(i) <= '9') ? d[parseInt(s.charAt(i), 10)] : s.charAt(i);
    return out;
  }
  function norm(k) {
    var m = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(String(k || ''));
    if (!m) return '';
    return m[1] + '-' + p2(parseInt(m[2], 10)) + '-' + p2(parseInt(m[3], 10));
  }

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

  /* ---------- جمع الأرقام ---------- */
  function emptyDay() { return { salah: 0, miss: 0, hasanat: 0, wird: 0, qada: 0, salawat: 0, ramadan: 0 }; }
  function collect() {
    var byDay = {}, extra = {};

    var sl = jget('feat.salah.log', {}) || {};
    for (var k in sl) {
      if (!Object.prototype.hasOwnProperty.call(sl, k)) continue;
      var d = norm(k), rec = sl[k] || {}, t = 0, m = 0;
      for (var p in rec) { if (!Object.prototype.hasOwnProperty.call(rec, p)) continue; if (rec[p] === 'done') t++; else if (rec[p] === 'miss') m++; }
      if (!d || (!t && !m)) continue;
      byDay[d] = byDay[d] || emptyDay();
      byDay[d].salah += t; byDay[d].miss += m;
    }

    var hs = jget('feat.hasanat', {}) || {};
    for (var hk in hs) {
      if (!Object.prototype.hasOwnProperty.call(hs, hk)) continue;
      var hd = norm(hk);
      if (!hd) continue;
      var n = 0, o = hs[hk] || {};
      for (var q in o) { if (Object.prototype.hasOwnProperty.call(o, q)) n += Number(o[q]) || 0; }
      if (!n) continue;
      byDay[hd] = byDay[hd] || emptyDay();
      byDay[hd].hasanat += n;
    }

    var wl = jget('feat.wird.log', {}) || {};
    for (var wk in wl) {
      if (!Object.prototype.hasOwnProperty.call(wl, wk)) continue;
      var wd = norm(wk);
      if (!wd) continue;
      byDay[wd] = byDay[wd] || emptyDay();
      byDay[wd].wird += Number(wl[wk]) || 0;
    }

    var qd = jget('feat.qada', null);
    if (qd && qd.log) {
      for (var qk in qd.log) {
        if (!Object.prototype.hasOwnProperty.call(qd.log, qk)) continue;
        var qkd = norm(qk);
        if (!qkd) continue;
        byDay[qkd] = byDay[qkd] || emptyDay();
        byDay[qkd].qada += Number(qd.log[qk]) || 0;
      }
    }

    var sw = jget('feat.salawat.log', {}) || {};
    for (var sk in sw) {
      if (!Object.prototype.hasOwnProperty.call(sw, sk)) continue;
      var sd = norm(sk);
      if (!sd) continue;
      byDay[sd] = byDay[sd] || emptyDay();
      byDay[sd].salawat += Number(sw[sk]) || 0;
    }

    var rl = jget('feat.ramadanladder', null);
    if (rl && rl.days) {
      var st = rl.start ? new Date(rl.start + 'T00:00:00') : null;
      for (var rk in rl.days) {
        if (!Object.prototype.hasOwnProperty.call(rl.days, rk)) continue;
        var day = rl.days[rk] || {}, dn = (day.fast ? 1 : 0) + (day.tar ? 1 : 0) + (day.qur ? 1 : 0) + (day.sad ? 1 : 0);
        if (!dn) continue;
        var key = '';
        if (st) { var dt = new Date(st.getTime() + (parseInt(rk, 10) - 1) * 86400000); key = dayKey(dt); }
        if (!key) key = 'ramadan:' + rk;
        byDay[key] = byDay[key] || emptyDay();
        byDay[key].ramadan += dn;
      }
    }

    var seen = jget('feat.cards.seen', {}) || {}, cards = 0;
    for (var ck in seen.__n || {}) { if (Object.prototype.hasOwnProperty.call(seen.__n, ck)) cards += Number(seen.__n[ck]) || 0; }
    extra.cards = cards;
    extra.points = Number(jget('feat.mk.المجموع', 0)) || 0;
    extra.tasbih = Number((jget('feat.tasbih', {}) || {}).n) || 0;
    var hp = jget('feat.hifz.plan', null);
    extra.hifz = hp && hp.done ? Number(hp.done) || 0 : 0;
    extra.qadaLeft = 0;
    if (qd && qd.c) for (var qc in qd.c) { if (Object.prototype.hasOwnProperty.call(qd.c, qc)) extra.qadaLeft += Number(qd.c[qc]) || 0; }
    var hd2 = jget('feat.haidh', null);
    extra.fastDone = hd2 ? Number(hd2.fastDone) || 0 : 0;

    return { byDay: byDay, extra: extra };
  }

  function yearsOf(byDay) {
    var seen = {}, out = [];
    for (var k in byDay) {
      var y = String(k).slice(0, 4);
      if (/^\d{4}$/.test(y) && !seen[y]) { seen[y] = 1; out.push(y); }
    }
    out.sort();
    if (!out.length) out.push(String(new Date().getFullYear()));
    return out;
  }

  /* ---------- الشاشة ---------- */
  function main(year) {
    screen('ملخص السنة', function (v) {
      v.innerHTML = '';
      var data = collect(), byDay = data.byDay, extra = data.extra;
      var years = yearsOf(byDay);
      year = year || String(new Date().getFullYear());
      if (years.indexOf(year) < 0) years.push(year);
      try { jset('feat.yearsummary', { year: year, at: Date.now() }); } catch (e) {}

      /* اختيار السنة */
      var tabs = el('<div style="display:flex;gap:8px;margin:4px 0 10px;flex-wrap:wrap"></div>');
      years.sort().forEach(function (y) {
        var b = el('<button class="ftpill"' + (y === year ? ' style="background:#25d08c;color:#04140c"' : '') + '>' + arYear(y) + '</button>');
        b.onclick = function () { rerun(function () { main(y); }); };
        tabs.appendChild(b);
      });
      v.appendChild(tabs);

      /* تجميع السنة */
      var tot = emptyDay(), activeDays = 0, months = {};
      for (var i = 1; i <= 12; i++) months[i] = 0;
      for (var k in byDay) {
        if (!Object.prototype.hasOwnProperty.call(byDay, k)) continue;
        if (String(k).slice(0, 4) !== year) continue;
        var d = byDay[k];
        var sum = d.salah + d.miss + d.hasanat + d.wird + d.qada + d.salawat + d.ramadan;
        if (!sum) continue;
        activeDays++;
        tot.salah += d.salah; tot.miss += d.miss; tot.hasanat += d.hasanat; tot.wird += d.wird;
        tot.qada += d.qada; tot.salawat += d.salawat; tot.ramadan += d.ramadan;
        var mo = parseInt(String(k).slice(5, 7), 10);
        if (mo >= 1 && mo <= 12) months[mo]++;
      }

      v.appendChild(el('<div class="ftpill">' + ar(activeDays) + ' يوم فيه نشاط في ' + arYear(year) + '</div>'));

      var grid = el('<div class="stats"></div>');
      function stat(t, n) { grid.appendChild(el('<div class="stat"><b>' + ar(n) + '</b><span>' + esc(t) + '</span></div>')); }
      stat('صلاة في وقتها', tot.salah);
      stat('صلاة فايتة', tot.miss);
      stat('حسنات', tot.hasanat);
      stat('أيام ورد', tot.wird);
      stat('قضاء', tot.qada);
      stat('صلاة على النبي', tot.salawat);
      stat('بنود رمضان', tot.ramadan);
      stat('بطاقات قريتها', extra.cards);
      stat('نقاط مكافآتي', extra.points);
      stat('تسبيح', extra.tasbih);
      stat('آيات حفظتها', extra.hifz);
      stat('صيام قضيته', extra.fastDone);
      v.appendChild(grid);
      if (extra.qadaLeft) v.appendChild(el('<div class="fthint">باقي عليك ' + ar(extra.qadaLeft) + ' صلاة قضاء (من شاشة قضاء الصلوات).</div>'));

      /* الشهور */
      var mx = 1;
      for (var m2 = 1; m2 <= 12; m2++) if (months[m2] > mx) mx = months[m2];
      var box = el('<div class="ftcard"><div class="ftpill">الشهور</div></div>');
      var MN = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
      for (var m3 = 1; m3 <= 12; m3++) {
        var w = Math.round(months[m3] / mx * 100);
        box.appendChild(el('<div style="display:flex;align-items:center;gap:8px;margin:3px 0"><span style="width:52px;font-size:12px;color:#9fb">' + esc(MN[m3 - 1]) + '</span><span style="min-width:26px;font-size:13px;color:#d9fff0;text-align:center">' + ar(months[m3]) + '</span><span style="flex:1;height:9px;background:#0f1a15;border-radius:6px;overflow:hidden"><span style="display:block;height:100%;width:' + w + '%;background:#25d08c"></span></span></div>'));
      }
      v.appendChild(box);

      /* آخر ٧ أيام */
      var week = el('<div class="ftcard"><div class="ftpill">آخر ٧ أيام</div></div>');
      var ws = 0, wm = 0, wh = 0, ww = 0;
      for (var j = 6; j >= 0; j--) {
        var dk = dayKey(new Date(Date.now() - j * 86400000));
        var dd = byDay[dk] || emptyDay();
        ws += dd.salah; wm += dd.miss; wh += dd.hasanat; ww += dd.wird;
        week.appendChild(el('<div class="ftrow"><span class="t">' + esc(dk.slice(5)) + '</span><span class="c">صلاة ' + ar(dd.salah) + ' · حسنات ' + ar(dd.hasanat) + ' · ورد ' + ar(dd.wird) + '</span></div>'));
      }
      v.appendChild(week);
      v.appendChild(el('<div class="ftcard"><div class="ftq">ملخص الأسبوع</div><div class="fta">' + ar(ws) + ' صلاة في وقتها · ' + ar(wm) + ' فايتة · ' + ar(wh) + ' حسنة · ' + ar(ww) + ' ورد</div></div>'));

      var bAll = el('<button class="ftbtn ghost">اعرض كل الأيام</button>');
      bAll.onclick = function () { allDays(year); };
      v.appendChild(bAll);

      v.appendChild(el('<div class="fthint">الأرقام دي من سجل التطبيق على الموبايل ده: الصلوات من شاشة صلواتي، الحسنات من ميزان الأعمال، الورد من شاشة الورد، والقضاء من شاشة قضاء الصلوات. اللي مش متسجل مش محسوب.</div>'));
    });
  }

  function allDays(year) {
    screen('كل أيام ' + arYear(year), function (v) {
      v.innerHTML = '';
      var data = collect(), byDay = data.byDay, keys = [];
      for (var k in byDay) { if (Object.prototype.hasOwnProperty.call(byDay, k) && String(k).slice(0, 4) === year) keys.push(k); }
      keys.sort().reverse();
      if (!keys.length) { v.appendChild(el('<div class="fthint">مفيش أيام متسجلة في السنة دي.</div>')); return; }
      keys.forEach(function (k) {
        var d = byDay[k];
        v.appendChild(el('<div class="ftrow"><span class="t">' + esc(k) + '</span><span class="c">صلاة ' + ar(d.salah) + ' · فايتة ' + ar(d.miss) + ' · حسنات ' + ar(d.hasanat) + ' · ورد ' + ar(d.wird) + '</span></div>'));
      });
    });
  }

  /* ---------- التسجيل ---------- */
  var registered = 0;
  function reg() {
    if (registered) return true;
    var arr = W.__FT_FEATURES;
    if (!arr) return false;
    arr.push({ key: 'yearsummary', title: 'ملخص السنة', sub: 'أرقام السنة كلها من سجلك', run: function () { main(); } });
    registered = 1;
    return true;
  }
  if (!reg()) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', reg);
    var tries = 0, t = setInterval(function () { if (reg() || ++tries > 200) clearInterval(t); }, 50);
  }
})();
