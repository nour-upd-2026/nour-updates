/* نور الإيمان — حزمة الحفظ والمراجعة (٦ مميزات)
   خطة حفظ بمراجعة متباعدة · وضع الستر · حلقة تكرار المقطع
   سجل الأخطاء وخريطة أضعف المواضع · اختبار التسميع المتصل · مؤقت جلسة قرآنية
   كل حاجة أوفلاين، والتخزين كله على الجهاز بمفاتيح بتبدأ بـ feat. */
(function () {
  'use strict';
  var W = window;
  if (W.__FT_HR__) return;
  W.__FT_HR__ = 1;

  /* ---------- تخزين ---------- */
  function jget(k, d) { try { var v = W.localStorage.getItem(k); return (v === null || v === undefined) ? d : JSON.parse(v); } catch (e) { return d; } }
  function jset(k, v) { try { W.localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ar(n) { try { return Number(n).toLocaleString('ar-EG'); } catch (e) { return String(n); } }
  function el(h) { var d = document.createElement('div'); d.innerHTML = String(h).trim(); return d.firstChild; }
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  /* ---------- وقت ---------- */
  var DAY = 86400000;
  function dnum(d) { d = d || new Date(); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY); }
  function today() { return dnum(new Date()); }
  function dshort(n) { var d = new Date(n * DAY); return ar(d.getUTCDate()) + '/' + ar(d.getUTCMonth() + 1); }
  function nowClock() { var d = new Date(); return pad(d.getHours()) + ':' + pad(d.getMinutes()); }

  /* ---------- نصوص القرآن ---------- */
  function QT() { return (W.QTEXT && W.QTEXT.s && W.QTEXT.s.length) ? W.QTEXT.s : null; }
  function ayatOf(su) { var t = QT(); if (!t) return null; var a = t[su - 1]; return (a && a.length) ? a : null; }
  function ayahText(su, ay) { var a = ayatOf(su); return a ? String(a[ay - 1] || '') : ''; }
  function suraName(n) {
    var Q = W.QURAN_INDEX || [];
    for (var i = 0; i < Q.length; i++) { if (+Q[i].n === +n) return Q[i].name; }
    return 'سورة ' + n;
  }
  function suraAyat(n) {
    var Q = W.QURAN_INDEX || [];
    for (var i = 0; i < Q.length; i++) { if (+Q[i].n === +n) return +Q[i].ayat || 0; }
    return 0;
  }
  function bismillah() { return (W.QTEXT && W.QTEXT.b) ? W.QTEXT.b : ''; }

  /* ---------- ستايل ---------- */
  (function () {
    if (document.getElementById('hrcss')) return;
    var css = ''
      + '.hrhid{display:inline-block;height:.95em;vertical-align:middle;min-width:18px;border-radius:6px;background:rgba(126,224,184,.22);border-bottom:2px dotted rgba(126,224,184,.6);color:transparent;margin:0 3px;cursor:pointer}'
      + '.hrhid.on{background:transparent;border-bottom:0;color:inherit;height:auto;min-width:0}'
      + '.hraya{font-size:21px;line-height:2.1;margin:0 0 14px;text-align:right}'
      + '.hrnum{display:inline-block;min-width:26px;height:26px;line-height:26px;text-align:center;border-radius:50%;background:rgba(126,224,184,.15);color:#7ee0b8;font-size:12px;margin:0 0 0 6px}'
      + '.hrgrid{display:grid;grid-template-columns:repeat(6,1fr);gap:6px;margin:10px 0}'
      + '.hrcell{height:34px;line-height:34px;text-align:center;border-radius:8px;font-size:13px;cursor:pointer}'
      + '.hrcell.s0{background:rgba(37,208,140,.28)}'
      + '.hrcell.s1{background:rgba(234,179,8,.35)}'
      + '.hrcell.s2{background:rgba(249,115,22,.4)}'
      + '.hrcell.s3{background:rgba(244,63,94,.45)}'
      + '.hrbig{font-size:44px;font-weight:700;text-align:center;letter-spacing:2px;margin:10px 0;font-variant-numeric:tabular-nums}'
      + '.hrchip{display:inline-block;background:rgba(126,224,184,.14);color:#7ee0b8;border-radius:999px;padding:5px 11px;font-size:12px;margin:0 0 8px 6px}'
      + '.hrrow2{display:flex;gap:8px;flex-wrap:wrap;margin:8px 0}'
      + '.hrrow2 .ftbtn{margin:0}'
      + '.hrsel{width:100%;padding:10px;border-radius:10px;background:#0f1a15;color:#7ee0b8;border:1px solid #25d08c;margin:6px 0}'
      + '.hrinp{width:90px;padding:10px;border-radius:10px;background:#0f1a15;color:#7ee0b8;border:1px solid #25d08c;margin:6px 0}'
      + '.hrday{display:inline-block;padding:7px 10px;border-radius:10px;border:1px solid rgba(255,255,255,.18);margin:0 0 6px 6px;font-size:13px;cursor:pointer}'
      + '.hrday.on{background:#25d08c;color:#04140c;border-color:#25d08c;font-weight:700}';
    var st = document.createElement('style');
    st.id = 'hrcss'; st.textContent = css;
    (document.head || document.documentElement).appendChild(st);
  })();

  /* ---------- إطار الشاشات ---------- */
  var OVS = [], TIMERS = [];
  function killOv(ov) {
    for (var i = TIMERS.length - 1; i >= 0; i--) {
      if (TIMERS[i].ov === ov) { try { clearInterval(TIMERS[i].id); } catch (e) {} TIMERS.splice(i, 1); }
    }
  }
  function fclose() {
    var ov = OVS.pop();
    if (ov) { killOv(ov); if (ov.parentNode) ov.parentNode.removeChild(ov); }
  }
  function closeAll() { while (OVS.length) fclose(); }
  function tick(ov, fn, ms) {
    var id = setInterval(function () { try { fn(); } catch (e) {} }, ms);
    TIMERS.push({ id: id, ov: ov });
    return id;
  }
  function fscreen(title, build) {
    var ov = el('<div class="ftov"></div>');
    var bar = el('<div class="ftbar"><button class="ftback" aria-label="رجوع">\u2039</button><div class="fttitle">' + esc(title) + '</div><button class="ftx" aria-label="قفل">\u00D7</button></div>');
    var body = el('<div class="ftbody"></div>');
    ov.appendChild(bar); ov.appendChild(body);
    document.body.appendChild(ov);
    OVS.push(ov);
    bar.querySelector('.ftback').onclick = function () { fclose(); };
    bar.querySelector('.ftx').onclick = function () { closeAll(); };
    try { build(body, ov); } catch (e) { body.appendChild(el('<div class="fthint">حصل خطأ في الشاشة: ' + esc(e.message) + '</div>')); }
    return ov;
  }
  function hint(t) { return el('<div class="fthint">' + t + '</div>'); }
  function btn(t, cls, fn) { var b = el('<button class="ftbtn' + (cls ? ' ' + cls : '') + '">' + esc(t) + '</button>'); b.onclick = fn; return b; }
  function card(t, a) { return el('<div class="ftcard"><div class="q">' + t + '</div><div class="a">' + a + '</div></div>'); }

  /* ---------- خطة الحفظ: البيانات والخوارزمية ---------- */
  var PK = 'feat.hr.plan';
  function getPlan() { var p = jget(PK, null); return (p && p.segs && p.segs.length) ? p : null; }
  function savePlan(p) { jset(PK, p); }
  function segsOf(p) { return (p && p.segs) ? p.segs : []; }
  function dueList(p) {
    var t = today();
    return segsOf(p).filter(function (s) { return s.seen && s.due <= t; })
      .sort(function (a, b) { return (a.due - b.due) || (a.su - b.su) || (a.a - b.a); });
  }
  function newList(p) { return segsOf(p).filter(function (s) { return !s.seen; }); }
  function segLabel(s) { return suraName(s.su) + ' · آية ' + ar(s.a) + (s.b > s.a ? ' إلى ' + ar(s.b) : ''); }
  function segKey(s) { return s.su + ':' + s.a + '-' + s.b; }

  /* أرقام الخوارزمية: عامل السهولة ٢.٥ (أقل حاجة ١.٣ وأعلى حاجة ٣)،
     أول مرة ١ يوم، تاني مرة ٣ أيام، بعد كده الفاصل × عامل السهولة، وأقصى فاصل ١٨٠ يوم. */
  function sched(s, g) {
    var t = today();
    if (!s.ef) s.ef = 2.5;
    if (!s.ivl) s.ivl = 0;
    if (!s.reps) s.reps = 0;
    if (g === 0) {
      s.lapses = (s.lapses || 0) + 1;
      s.ef = Math.max(1.3, s.ef - 0.2);
      s.reps = 0; s.ivl = 1;
    } else if (g === 2) {
      s.ivl = Math.max(1, Math.round((s.ivl || 1) * 1.2));
      s.ef = Math.max(1.3, s.ef - 0.15);
      if (s.reps < 1) s.reps = 1;
    } else if (g === 4) {
      s.ivl = (s.reps === 0) ? 1 : (s.reps === 1 ? 3 : Math.round((s.ivl || 3) * s.ef));
      s.reps = s.reps + 1;
    } else {
      s.ivl = (s.reps === 0) ? 2 : (s.reps === 1 ? 5 : Math.round((s.ivl || 5) * s.ef * 1.3));
      s.ef = Math.min(3, s.ef + 0.15);
      s.reps = s.reps + 1;
    }
    if (s.ivl > 180) s.ivl = 180;
    if (s.ivl < 1) s.ivl = 1;
    s.seen = 1; s.last = t; s.due = t + s.ivl;
    return s;
  }
  function logToday(p, k, n) {
    var t = today();
    if (!p.log) p.log = {};
    var row = p.log[t] || { nw: 0, rv: 0 };
    row[k] = (row[k] || 0) + (n || 1);
    p.log[t] = row;
  }
  function planProgress(p) {
    var s = segsOf(p), done = 0, i;
    for (i = 0; i < s.length; i++) { if (s[i].seen) done++; }
    return { done: done, all: s.length, pct: s.length ? Math.round(done / s.length * 100) : 0 };
  }

  /* ---------- ١) خطة حفظ بمراجعة متباعدة ---------- */
  function buildPlanScreen(v) {
    v.innerHTML = '';
    var p = getPlan();
    if (!p) { planSetup(v); return; }
    var t = today();
    var pr = planProgress(p);
    var due = dueList(p), nw = newList(p);
    var over = due.length;
    v.appendChild(card('سورة ' + esc(suraName(p.su)), 'من آية ' + ar(p.from) + ' إلى ' + ar(p.to) + ' · ' + ar(p.per) + ' آية في اليوم<br>خلصت ' + ar(pr.done) + ' من ' + ar(pr.all) + ' مقطع (' + ar(pr.pct) + '٪)'));
    var bar = el('<div class="hrrow2"></div>');
    bar.appendChild(btn('مراجعة النهاردة (' + ar(due.length) + ')', '', function () { reviewFlow(p); }));
    bar.appendChild(btn('وضع الستر', 'ghost', function () { fclose(); W.__FT_OPEN('sitrmode'); }));
    bar.appendChild(btn('حلقة تكرار', 'ghost', function () { fclose(); W.__FT_OPEN('loopseg'); }));
    v.appendChild(bar);
    if (over > 40) {
      v.appendChild(hint('عندك ' + ar(over) + ' مقطع مراجعة متأخر. الجديد موقوف لحد ما المراجعة تتصفّى.'));
    } else if (nw.length) {
      var s = nw[0];
      v.appendChild(card('ورد النهارده', segLabel(s) + '<br><span class="ftsec">' + (ayahText(s.su, s.a) ? 'الآية: ' + esc(ayahText(s.su, s.a).slice(0, 120)) : '') + '</span>'));
      var row = el('<div class="hrrow2"></div>');
      row.appendChild(btn('حفظته', '', function () { gradeAsk(p, s, 1); }));
      row.appendChild(btn('شوفها الأول', 'ghost', function () { readSeg(s); }));
      v.appendChild(row);
    } else {
      v.appendChild(card('خلصت الخطة ✔', 'ربنا يبارك فيك. تقدر تعمل خطة جديدة أو تفضل على المراجعة.'));
    }
    if (due.length) {
      v.appendChild(hint('المراجعة اللي عليك النهارده: ' + ar(due.length) + ' مقطع.'));
      var list = el('<div class="ftlist"></div>');
      due.slice(0, 8).forEach(function (s) {
        var row = el('<div role="button" tabindex="0" class="ftrow"><span class="r">' + esc(segLabel(s)) + '</span><span class="c">متأخر ' + ar(Math.max(0, t - s.due)) + ' يوم</span></div>');
        row.onclick = function () { reviewOne(p, s); };
        row.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } };
        list.appendChild(row);
      });
      v.appendChild(list);
    }
    var foot = el('<div class="hrrow2"></div>');
    foot.appendChild(btn('خطة جديدة', 'ghost', function () {
      fscreen('خطة جديدة', function (v2) { v2.appendChild(hint('الخطة القديمة هتتشال، واللي حفظته فيها مش هيتحسب. متأكد؟')); v2.appendChild(btn('امسح وابدأ من جديد', '', function () { jset(PK, null); fclose(); fclose(); W.__FT_OPEN('hifzspaced'); })); });
    }));
    v.appendChild(foot);
    var last = p.lastSeen || 0;
    if (last && t - last > 3) {
      v.appendChild(hint('غبت ' + ar(t - last) + ' يوم. تحب تكمّل من مكانك ولا ترجع ٣ أيام ورا؟'));
      var r2 = el('<div class="hrrow2"></div>');
      r2.appendChild(btn('ارجع ٣ أيام ورا', 'ghost', function () {
        var ss = segsOf(p).filter(function (x) { return x.seen; }).sort(function (a, b) { return b.last - a.last; }).slice(0, 3);
        ss.forEach(function (x) { x.due = today(); x.ivl = 1; });
        p.lastSeen = today(); savePlan(p); fclose(); W.__FT_OPEN('hifzspaced');
      }));
      v.appendChild(r2);
    }
    p.lastSeen = t; savePlan(p);
  }

  function planSetup(v) {
    v.appendChild(hint('اختار السورة والمقطع، وحدّد كام آية جديدة في اليوم. التطبيق يقسّم المقطع مقاطع صغيرة ويحدّد لك مراجعة كل مقطع بالحساب.'));
    var sel = el('<select class="hrsel"></select>');
    var Q = W.QURAN_INDEX || [];
    if (!Q.length) { v.appendChild(hint('فهرس السور مش موجود في النسخة دي.')); return; }
    Q.forEach(function (q) { var o = document.createElement('option'); o.value = q.n; o.textContent = q.name + ' — ' + ar(q.ayat) + ' آية'; sel.appendChild(o); });
    v.appendChild(sel);
    var f = el('<input class="hrinp" type="number" min="1" value="1" />');
    var t2 = el('<input class="hrinp" type="number" min="1" value="10" />');
    var per = el('<input class="hrinp" type="number" min="1" max="20" value="3" />');
    function fixRange() {
      var n = suraAyat(sel.value) || 1;
      f.max = n; t2.max = n;
      if (+f.value > n) f.value = 1;
      if (+t2.value > n) t2.value = n;
      if (+t2.value < +f.value) t2.value = Math.min(n, +f.value + 9);
    }
    sel.onchange = fixRange; fixRange();
    v.appendChild(hint('من آية'));
    v.appendChild(f);
    v.appendChild(hint('إلى آية'));
    v.appendChild(t2);
    v.appendChild(hint('كام آية جديدة في اليوم'));
    v.appendChild(per);
    var days = [6, 0, 1, 2, 3, 4];
    var names = { 6: 'السبت', 0: 'الأحد', 1: 'الاتنين', 2: 'التلات', 3: 'الأربع', 4: 'الخميس', 5: 'الجمعة' };
    var box = el('<div></div>');
    v.appendChild(hint('أيام الحفظ (الجمعة راحة افتراضيًا)'));
    [6, 0, 1, 2, 3, 4, 5].forEach(function (d) {
      var c = el('<span role="button" tabindex="0" class="hrday' + (days.indexOf(d) >= 0 ? ' on' : '') + '">' + names[d] + '</span>');
      c.onclick = function () {
        var i = days.indexOf(d);
        if (i >= 0) { days.splice(i, 1); c.className = 'hrday'; }
        else { days.push(d); c.className = 'hrday on'; }
      };
      c.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } };
      box.appendChild(c);
    });
    v.appendChild(box);
    var go = btn('اعمل الخطة', '', function () {
      var su = +sel.value || 1, n = suraAyat(su) || 1;
      var a = Math.max(1, Math.min(n, +f.value || 1));
      var b = Math.max(a, Math.min(n, +t2.value || a));
      var step = Math.max(1, Math.min(20, +per.value || 3));
      if (!days.length) days = [6, 0, 1, 2, 3, 4];
      var segs = [], i = a, k = 0;
      while (i <= b) { var to = Math.min(b, i + step - 1); segs.push({ i: k, su: su, a: i, b: to, ef: 2.5, reps: 0, ivl: 0, due: 0, seen: 0, lapses: 0, last: 0 }); i = to + 1; k++; }
      var p = { su: su, from: a, to: b, per: step, days: days, segs: segs, start: today(), log: {}, lastSeen: today() };
      savePlan(p); fclose(); W.__FT_OPEN('hifzspaced');
    });
    v.appendChild(go);
    v.appendChild(hint('الأرقام: أول مراجعة بعد يوم، تاني مراجعة بعد ٣ أيام، وبعد كده الفاصل بيكبر على حسب إجابتك (كويس أو سهل أو صعب أو نسيت). أقصى فاصل ١٨٠ يوم.'));
  }

  function gradeAsk(p, s, isNew) {
    fscreen(isNew ? 'ورد جديد' : 'مراجعة', function (v) {
      v.appendChild(card(esc(segLabel(s)), isNew ? 'حفظت المقطع ده. كان إيه مستواك؟' : 'راجع المقطع. كان إيه مستواك؟'));
      var opts = [['نسيت', 0], ['صعب', 2], ['كويس', 4], ['سهل', 5]];
      var row = el('<div class="hrrow2"></div>');
      opts.forEach(function (o) {
        row.appendChild(btn(o[0], o[1] === 4 ? '' : 'ghost', function () {
          sched(s, o[1]);
          logToday(p, isNew ? 'nw' : 'rv', 1);
          p.lastSeen = today();
          savePlan(p);
          if (o[1] === 0) { addErr(s.su, s.a, 'نسيت'); }
          fclose();
          W.__FT_OPEN('hifzspaced');
        }));
      });
      v.appendChild(row);
      v.appendChild(hint('المراجعة الجاية: ' + (isNew ? 'بكرة' : 'على حسب إجابتك') + '. لو قلت «نسيت» المقطع يرجع تاني بكره.'));
    });
  }

  function reviewFlow(p) {
    var list = dueList(p);
    if (!list.length) { fscreen('المراجعة', function (v) { v.appendChild(card('مفيش مراجعة ✔', 'مفيش مقاطع مستحقة النهارده. ارتاح أو كمّل ورد جديد.')); }); return; }
    var idx = 0;
    fscreen('مراجعة النهاردة', function (v) {
      function draw() {
        v.innerHTML = '';
        if (idx >= list.length) {
          v.appendChild(card('خلصت المراجعة ✔', 'راجعت ' + ar(list.length) + ' مقطع النهارده.'));
          v.appendChild(btn('تمام', '', function () { fclose(); W.__FT_OPEN('hifzspaced'); }));
          return;
        }
        var s = list[idx];
        v.appendChild(hint('مقطع ' + ar(idx + 1) + ' من ' + ar(list.length)));
        v.appendChild(card(esc(segLabel(s)), 'متأخر ' + ar(Math.max(0, today() - s.due)) + ' يوم · عامل السهولة ' + ar(s.ef || 2.5)));
        var seen = false;
        var showBtn = btn('شوف الآيات', 'ghost', function () {
          if (seen) return;
          seen = true;
          var t = ayahText(s.su, s.a);
          v.appendChild(card('الآيات', t ? esc(t) : 'نص الآية مش موجود في النسخة دي.'));
        });
        v.appendChild(showBtn);
        var row = el('<div class="hrrow2"></div>');
        [['نسيت', 0], ['صعب', 2], ['كويس', 4], ['سهل', 5]].forEach(function (o) {
          row.appendChild(btn(o[0], o[1] === 4 ? '' : 'ghost', function () {
            sched(s, o[1]); logToday(p, 'rv', 1); p.lastSeen = today(); savePlan(p);
            if (o[1] === 0) addErr(s.su, s.a, 'نسيت');
            idx++; draw();
          }));
        });
        v.appendChild(row);
        v.appendChild(btn('عدّي المقطع ده', 'ghost', function () { idx++; draw(); }));
      }
      draw();
    });
  }

  function reviewOne(p, s) {
    fscreen('مراجعة مقطع', function (v) {
      v.appendChild(card(esc(segLabel(s)), 'متأخر ' + ar(Math.max(0, today() - s.due)) + ' يوم'));
      var t = ayahText(s.su, s.a);
      v.appendChild(card('الآية', t ? esc(t) : 'نص الآية مش موجود في النسخة دي.'));
      var row = el('<div class="hrrow2"></div>');
      [['نسيت', 0], ['صعب', 2], ['كويس', 4], ['سهل', 5]].forEach(function (o) {
        row.appendChild(btn(o[0], o[1] === 4 ? '' : 'ghost', function () {
          sched(s, o[1]); logToday(p, 'rv', 1); p.lastSeen = today(); savePlan(p);
          if (o[1] === 0) addErr(s.su, s.a, 'نسيت');
          fclose(); W.__FT_OPEN('hifzspaced');
        }));
      });
      v.appendChild(row);
    });
  }

  function readSeg(s) {
    fscreen(segLabel(s), function (v) {
      var a = ayatOf(s.su);
      if (!a) { v.appendChild(hint('نص الآيات مش موجود في النسخة دي.')); return; }
      for (var i = s.a; i <= s.b; i++) {
        v.appendChild(el('<div class="ftcard"><div class="ftq"><span class="hrnum">' + ar(i) + '</span></div><div class="hraya">' + esc(a[i - 1] || '') + '</div></div>'));
      }
    });
  }

  /* ---------- ٢) وضع الستر ---------- */
  var SK = 'feat.hr.sitr';
  function sitrState() { return jget(SK, null); }
  function sitrKey(st) { return 'feat.hr.sitr.lv.' + st.su + ':' + st.a + '-' + st.b; }

  function hideEvery(level) {
    if (level <= 0) return 0;
    if (level === 1) return 3;
    if (level === 2) return 2;
    if (level === 3) return 3;
    return 1;
  }

  function buildSitr(v) {
    v.innerHTML = '';
    var st = sitrState();
    if (!st) { sitrSetup(v); return; }
    var a = ayatOf(st.su);
    if (!a) { v.appendChild(hint('نص الآيات مش موجود في النسخة دي، فمش هخفي كلام مش موجود. جرّب بعد ما يتحدّث المحتوى.')); v.appendChild(btn('تغيير المقطع', 'ghost', function () { sitrSetup(v); })); return; }
    var key = sitrKey(st);
    var level = Math.max(0, Math.min(4, +jget(key, 1) || 0));
    var kashf = 0;
    var totalHidden = 0;

    var top = el('<div></div>');
    v.appendChild(top);
    var box = el('<div></div>');
    v.appendChild(box);
    var foot = el('<div></div>');
    v.appendChild(foot);

    function draw() {
      box.innerHTML = '';
      totalHidden = 0;
      var per = hideEvery(level);
      for (var i = st.a; i <= st.b; i++) {
        var words = String(a[i - 1] || '').split(/\s+/).filter(function (w) { return w.length; });
        var c = el('<div class="ftcard"><div class="ftq"><span class="hrnum">' + ar(i) + '</span></div><div class="hraya"></div></div>');
        var line = c.querySelector('.hraya');
        for (var j = 0; j < words.length; j++) {
          var hide = false;
          if (level === 4) hide = true;
          else if (level === 3) hide = (j % per !== 0) && j !== 0;
          else if (level >= 1) hide = (j % per === per - 1) && j !== 0;
          var sp = document.createElement('span');
          sp.setAttribute('role', 'button'); sp.setAttribute('tabindex', '0'); sp.setAttribute('aria-label', 'اضغط تكشف الكلمة');
          sp.textContent = words[j] + ' ';
          if (hide) {
            totalHidden++;
            sp.className = 'hrhid';
            sp.setAttribute('data-on', '0');
            sp.onclick = function () {
              if (this.getAttribute('data-on') === '1') return;
              this.setAttribute('data-on', '1');
              this.className = 'hrhid on';
              this.textContent = this.getAttribute('data-w') + ' ';
              this.style.width = '';
              kashf++;
              drawTop();
            };
            sp.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } };
            sp.setAttribute('data-w', words[j]);
            sp.textContent = '\u00A0';
            sp.style.width = Math.max(18, words[j].length * 7) + 'px';
          }
          line.appendChild(sp);
        }
        box.appendChild(c);
      }
      if (level === 0) box.appendChild(hint('المستوى صفر: الآية كاملة. اضغط «المستوى اللي بعده» وابدأ تخبّي شوية شوية.'));
      drawTop();
    }

    function drawTop() {
      top.innerHTML = '';
      top.appendChild(card(esc(suraName(st.su)) + ' · آية ' + ar(st.a) + (st.b > st.a ? ' إلى ' + ar(st.b) : ''), 'المستوى ' + ar(level + 1) + ' من ٥ · كشفت ' + ar(kashf) + ' كلمة'));
      var names = ['الآية كاملة', 'ربع الكلام مخبّي', 'نص الكلام مخبّي', 'تلات أرباع مخبّية', 'كله مخبّي — سمّع لوحدك'];
      top.appendChild(el('<div class="hrchip">' + esc(names[level]) + '</div>'));
      foot.innerHTML = '';
      var row = el('<div class="hrrow2"></div>');
      row.appendChild(btn('المستوى اللي بعده', '', function () { if (level < 4) { level++; jset(key, level); draw(); } }));
      row.appendChild(btn('المستوى اللي قبله', 'ghost', function () { if (level > 0) { level--; jset(key, level); draw(); } }));
      foot.appendChild(row);
      var row2 = el('<div class="hrrow2"></div>');
      row2.appendChild(btn('اكشف الآية', 'ghost', function () {
        var hs = box.querySelectorAll('.hrhid');
        for (var i = 0; i < hs.length; i++) {
          if (hs[i].getAttribute('data-on') !== '1') {
            hs[i].setAttribute('data-on', '1');
            hs[i].className = 'hrhid on';
            hs[i].textContent = hs[i].getAttribute('data-w') + ' ';
            hs[i].style.width = '';
            kashf++;
          }
        }
        drawTop();
      }));
      row2.appendChild(btn('خلّصت الجولة', '', finishPass));
      row2.appendChild(btn('غيّر المقطع', 'ghost', function () { sitrSetup(v); }));
      foot.appendChild(row2);
      if (level >= 4) foot.appendChild(hint('المستوى الأخير: الكلام كله مخبّي. سمّع لنفسك، وكل ما تحتاج كلمة دوس عليها.'));
    }

    function finishPass() {
      if (level === 4 && kashf <= 2) {
        markMutqan(st);
        fscreen('خلصت الجولة', function (v2) {
          v2.appendChild(card('متقن ✔', 'سمّعت المقطع كله وإنت مخبّي، وكشفت ' + ar(kashf) + ' كلمة بس. اتسجل إنه متقن.'));
          v2.appendChild(btn('تمام', '', function () { fclose(); fclose(); W.__FT_OPEN('sitrmode'); }));
        });
        return;
      }
      var msg;
      if (kashf <= 2) { if (level < 4) { level++; jset(key, level); } msg = 'جامد، كشفت ' + ar(kashf) + ' كلمة بس. طلعت مستوى.'; }
      else if (kashf >= 6) { if (level > 1) { level--; jset(key, level); } msg = 'هنرجع مستوى ورا ونثبّت شوية. كشفت ' + ar(kashf) + ' كلمة.'; }
      else { msg = 'ثابت في نفس المستوى. كشفت ' + ar(kashf) + ' كلمة.'; }
      kashf = 0;
      draw();
      foot.appendChild(hint(msg));
    }

    function markMutqan(st2) {
      var p = getPlan();
      if (p) {
        var ss = segsOf(p);
        for (var i = 0; i < ss.length; i++) {
          if (ss[i].su === st2.su && ss[i].a <= st2.a && ss[i].b >= st2.b) { sched(ss[i], 5); logToday(p, 'rv', 1); savePlan(p); break; }
        }
      }
      var m = jget('feat.hr.mutqan', []);
      m.push({ su: st2.su, a: st2.a, b: st2.b, at: today() });
      if (m.length > 200) m = m.slice(m.length - 200);
      jset('feat.hr.mutqan', m);
    }

    draw();
  }

  function sitrSetup(v) {
    v.innerHTML = '';
    var p = getPlan();
    var st = sitrState() || {};
    var defSu = (p && p.segs && p.segs.length) ? (newList(p)[0] || p.segs[0]).su : (st.su || 1);
    var defA = (p && p.segs && p.segs.length) ? (newList(p)[0] || p.segs[0]).a : (st.a || 1);
    var defB = (p && p.segs && p.segs.length) ? (newList(p)[0] || p.segs[0]).b : (st.b || 7);
    v.appendChild(hint('اختار المقطع اللي عايز تخبّيه بالتدريج. كل جولة بتكشف كام كلمة، وعلى حسب كشفك التطبيق يطلّعك مستوى أو ينزّلك.'));
    var sel = el('<select class="hrsel"></select>');
    (W.QURAN_INDEX || []).forEach(function (q) {
      var o = document.createElement('option'); o.value = q.n; o.textContent = q.name + ' — ' + ar(q.ayat) + ' آية';
      if (+q.n === +defSu) o.selected = true;
      sel.appendChild(o);
    });
    v.appendChild(sel);
    var f = el('<input class="hrinp" type="number" min="1" value="' + defA + '" />');
    var t2 = el('<input class="hrinp" type="number" min="1" value="' + defB + '" />');
    v.appendChild(hint('من آية')); v.appendChild(f);
    v.appendChild(hint('إلى آية')); v.appendChild(t2);
    v.appendChild(btn('ابدأ الستر', '', function () {
      var su = +sel.value || 1, n = suraAyat(su) || 1;
      var a = Math.max(1, Math.min(n, +f.value || 1));
      var b = Math.max(a, Math.min(n, +t2.value || a));
      jset(SK, { su: su, a: a, b: b });
      fclose(); W.__FT_OPEN('sitrmode');
    }));
  }

  /* ---------- ٣) حلقة تكرار المقطع ---------- */
  var LK = 'feat.hr.loop';
  function loopCfg() {
    var c = jget(LK, null);
    if (c && c.su) return c;
    var p = getPlan();
    if (p) { var s = newList(p)[0] || segsOf(p)[0]; if (s) return { su: s.su, a: s.a, b: s.b, n: 7, mode: 'with' }; }
    return { su: 1, a: 1, b: 7, n: 7, mode: 'with' };
  }
  function wordsIn(su, a, b) {
    var arr = ayatOf(su), n = 0;
    if (!arr) return 12;
    for (var i = a; i <= b; i++) { n += String(arr[i - 1] || '').split(/\s+/).filter(function (w) { return w.length; }).length; }
    return n;
  }
  function buildLoop(v) {
    v.innerHTML = '';
    var c = loopCfg();
    v.appendChild(hint('اختار مقطع صغير (٥ آيات أو أقل أحسن) وعدد التكرارات. الحلقة بالوقت مش بالصوت، وكل تكرار بيمشي لوحده.'));
    var sel = el('<select class="hrsel"></select>');
    (W.QURAN_INDEX || []).forEach(function (q) {
      var o = document.createElement('option'); o.value = q.n; o.textContent = q.name + ' — ' + ar(q.ayat) + ' آية';
      if (+q.n === +c.su) o.selected = true;
      sel.appendChild(o);
    });
    v.appendChild(sel);
    var f = el('<input class="hrinp" type="number" min="1" value="' + c.a + '" />');
    var t2 = el('<input class="hrinp" type="number" min="1" value="' + c.b + '" />');
    v.appendChild(hint('من آية')); v.appendChild(f);
    v.appendChild(hint('إلى آية')); v.appendChild(t2);
    var cnt = el('<select class="hrsel"></select>');
    [3, 5, 7, 10, 20].forEach(function (n) {
      var o = document.createElement('option'); o.value = n; o.textContent = ar(n) + ' تكرار';
      if (+n === +c.n) o.selected = true;
      cnt.appendChild(o);
    });
    v.appendChild(hint('عدد التكرارات')); v.appendChild(cnt);
    var mode = el('<select class="hrsel"></select>');
    [['with', 'الكلام ظاهر معايا'], ['solo', 'الكلام مخبّي — لوحدي']].forEach(function (m) {
      var o = document.createElement('option'); o.value = m[0]; o.textContent = m[1];
      if (m[0] === c.mode) o.selected = true;
      mode.appendChild(o);
    });
    v.appendChild(hint('الشكل')); v.appendChild(mode);
    v.appendChild(btn('ابدأ الحلقة', '', function () {
      var su = +sel.value || 1, n2 = suraAyat(su) || 1;
      var a = Math.max(1, Math.min(n2, +f.value || 1));
      var b = Math.max(a, Math.min(n2, +t2.value || a));
      if (b - a > 4) b = a + 4;
      var cfg = { su: su, a: a, b: b, n: +cnt.value || 7, mode: mode.value };
      jset(LK, cfg);
      fclose(); runLoop(cfg);
    }));
  }
  function runLoop(cfg) {
    fscreen('حلقة تكرار', function (v, ov) {
      var arr = ayatOf(cfg.su);
      var per = Math.max(4, Math.round(wordsIn(cfg.su, cfg.a, cfg.b) * 0.45));
      var st = { rep: 1, left: per, run: true };
      var top = el('<div></div>'), mid = el('<div></div>'), foot = el('<div></div>');
      v.appendChild(top); v.appendChild(mid); v.appendChild(foot);
      function drawTop() {
        top.innerHTML = '';
        top.appendChild(card('التكرار ' + ar(st.rep) + ' من ' + ar(cfg.n), esc(suraName(cfg.su)) + ' · آية ' + ar(cfg.a) + (cfg.b > cfg.a ? ' إلى ' + ar(cfg.b) : '')));
        top.appendChild(el('<div class="hrbig">' + ar(st.rep) + ' / ' + ar(cfg.n) + '</div>'));
      }
      function drawMid() {
        mid.innerHTML = '';
        if (!arr) { mid.appendChild(hint('نص الآيات مش موجود في النسخة دي، فالحلقة هتمشي بالوقت بس.')); return; }
        if (cfg.mode === 'with') {
          for (var i = cfg.a; i <= cfg.b; i++) mid.appendChild(el('<div class="ftcard"><div class="ftq"><span class="hrnum">' + ar(i) + '</span></div><div class="hraya">' + esc(arr[i - 1] || '') + '</div></div>'));
        } else {
          mid.appendChild(hint('الكلام مخبّي. سمّع لنفسك لحد ما التكرار يخلص.'));
        }
      }
      function drawFoot() {
        foot.innerHTML = '';
        var row = el('<div class="hrrow2"></div>');
        row.appendChild(btn(st.run ? 'وقف' : 'كمّل', st.run ? 'ghost' : '', function () { st.run = !st.run; drawFoot(); }));
        row.appendChild(btn('عدّي التكرار', 'ghost', function () { st.rep++; st.left = per; if (st.rep > cfg.n) finish(); else { drawTop(); drawFoot(); } }));
        row.appendChild(btn('خلّصت', '', finish));
        foot.appendChild(row);
        foot.appendChild(hint(st.run ? 'التكرار شغال… كل تكرار بياخد حوالي ' + ar(per) + ' ثانية.' : 'الحلقة واقفة. دوس «كمّل» لما تكون جاهز.'));
      }
      function finish() {
        fscreen('خلصت الحلقة', function (v2) {
          v2.appendChild(card('خلصت ' + ar(cfg.n) + ' تكرار ✔', esc(suraName(cfg.su)) + ' · آية ' + ar(cfg.a) + (cfg.b > cfg.a ? ' إلى ' + ar(cfg.b) : '')));
          v2.appendChild(btn('حلقة تانية', 'ghost', function () { fclose(); fclose(); W.__FT_OPEN('loopseg'); }));
        });
      }
      drawTop(); drawMid(); drawFoot();
      tick(ov, function () {
        if (!st.run) return;
        st.left = st.left - 0.5;
        if (st.left <= 0) {
          st.rep++;
          st.left = per;
          if (st.rep > cfg.n) { st.run = false; finish(); return; }
          drawTop();
        }
      }, 500);
    });
  }

  /* ---------- ٤) سجل الأخطاء وخريطة أضعف المواضع ---------- */
  var ERRW = { 'نسيت': 3, 'بدّلت': 2, 'ترتيب': 2, 'تشكيل': 1, 'كشف': 1 };
  function addErr(su, ay, t) {
    var a = jget('feat.hr.err', []);
    a.push({ su: su, ay: ay, t: t, at: Date.now() });
    if (a.length > 600) a = a.slice(a.length - 600);
    jset('feat.hr.err', a);
  }
  function errScores() {
    var a = jget('feat.hr.err', []), now = Date.now(), m = {};
    for (var i = 0; i < a.length; i++) {
      var e = a[i], age = (now - e.at) / 86400000;
      if (age > 60) continue;
      var k = e.su + ':' + e.ay;
      var o = m[k] || { su: e.su, ay: e.ay, score: 0, n: 0, last: e.at, types: {} };
      o.score += (ERRW[e.t] || 1) * Math.pow(0.5, age / 30);
      o.n++;
      if (e.at > o.last) o.last = e.at;
      o.types[e.t] = (o.types[e.t] || 0) + 1;
      m[k] = o;
    }
    return m;
  }
  function errStatus(sc) { if (sc <= 0) return 0; if (sc <= 2) return 1; if (sc <= 5) return 2; return 3; }
  var STNAME = ['ثابت', 'محتاج مراجعة', 'ضعيف', 'أعِد الحفظ'];
  function buildErr(v) {
    v.innerHTML = '';
    var tab = jget('feat.hr.errtab', 'map');
    var sc = errScores();
    var keys = Object.keys(sc);
    var total = keys.length;
    v.appendChild(card(total ? (ar(total) + ' موضع فيه أخطاء') : 'سجلك نضيف', total ? 'آخر ٦٠ يوم. الأقدم تأثيره بيقل.' : 'مفيش أخطاء متسجلة.'));
    var bar = el('<div class="hrrow2"></div>');
    [['map', 'الخريطة'], ['weak', 'أضعف ١٠'], ['log', 'السجل'], ['add', 'ضيف خطأ']].forEach(function (tb) {
      bar.appendChild(btn(tb[1], tab === tb[0] ? '' : 'ghost', function () { jset('feat.hr.errtab', tb[0]); buildErr(v); }));
    });
    v.appendChild(bar);
    if (tab === 'map') errMap(v, sc);
    else if (tab === 'weak') errWeak(v, sc);
    else if (tab === 'log') errLogList(v);
    else errAdd(v);
  }
  function errMap(v, sc) {
    var su = +jget('feat.hr.map.su', 1) || 1;
    var sel = el('<select class="hrsel"></select>');
    (W.QURAN_INDEX || []).forEach(function (q) {
      var o = document.createElement('option'); o.value = q.n; o.textContent = q.name + ' — ' + ar(q.ayat) + ' آية';
      if (+q.n === su) o.selected = true;
      sel.appendChild(o);
    });
    sel.onchange = function () { jset('feat.hr.map.su', +sel.value); buildErr(v); };
    v.appendChild(sel);
    var n = suraAyat(su) || 0;
    if (!n) { v.appendChild(hint('عدد آيات السورة مش معروف.')); return; }
    v.appendChild(el('<div class="hrchip">' + esc(suraName(su)) + ' · ' + ar(n) + ' آية</div>'));
    var grid = el('<div class="hrgrid"></div>');
    for (var i = 1; i <= n; i++) {
      var o = sc[su + ':' + i];
      var stt = o ? errStatus(o.score) : 0;
      var c = el('<div role="button" tabindex="0" class="hrcell s' + stt + '">' + ar(i) + '</div>');
      (function (ay, rec) {
        c.onclick = function () { errCell(su, ay, rec); };
        c.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } };
      })(i, o);
      grid.appendChild(c);
    }
    v.appendChild(grid);
    v.appendChild(hint('ألوان الخريطة: أخضر ثابت · أصفر محتاج مراجعة · برتقالي ضعيف · أحمر أعِد الحفظ. اضغط أي آية تشوف تفاصيلها.'));
  }
  function errCell(su, ay, rec) {
    fscreen(suraName(su) + ' · آية ' + ar(ay), function (v) {
      var t = ayahText(su, ay);
      v.appendChild(card('آية ' + ar(ay), t ? esc(t) : 'نص الآية مش موجود في النسخة دي.'));
      if (rec) {
        var tt = [];
        for (var k in rec.types) { if (rec.types.hasOwnProperty(k)) tt.push(k + ' ×' + ar(rec.types[k])); }
        v.appendChild(card('حالتها', STNAME[errStatus(rec.score)] + '<br>مجموع النقاط ' + ar(Math.round(rec.score * 10) / 10) + ' · ' + ar(rec.n) + ' خطأ<br>' + esc(tt.join(' · ')) + '<br>آخر خطأ: ' + new Date(rec.last).toLocaleDateString('ar-EG')));
      } else {
        v.appendChild(card('حالتها', 'ثابت — مفيش أخطاء متسجلة على الآية دي.'));
      }
      var row = el('<div class="hrrow2"></div>');
      row.appendChild(btn('راجعها بالستر', '', function () { jset(SK, { su: su, a: ay, b: ay }); fclose(); W.__FT_OPEN('sitrmode'); }));
      row.appendChild(btn('سجّل خطأ', 'ghost', function () { errAdd(ay, su); }));
      v.appendChild(row);
    });
  }
  function errWeak(v, sc) {
    var arr = Object.keys(sc).map(function (k) { return sc[k]; }).sort(function (a, b) { return b.score - a.score; }).slice(0, 10);
    if (!arr.length) { v.appendChild(hint('مفيش أخطاء متسجلة، فمفيش أضعف مواضع.')); return; }
    v.appendChild(hint('أضعف ١٠ مواضع على حسب الأخطاء في آخر ٦٠ يوم (الخطأ القديم تأثيره بيقل مع الوقت).'));
    var list = el('<div class="ftlist"></div>');
    arr.forEach(function (o, i) {
      var row = el('<div role="button" tabindex="0" class="ftrow"><span class="r">' + ar(i + 1) + '. ' + esc(suraName(o.su)) + ' · آية ' + ar(o.ay) + '</span><span class="c">' + esc(STNAME[errStatus(o.score)]) + '</span></div>');
      row.onclick = function () { errCell(o.su, o.ay, o); };
      row.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } };
      list.appendChild(row);
    });
    v.appendChild(list);
    v.appendChild(btn('راجعهم دلوقتي', '', function () {
      var o = arr[0];
      jset(SK, { su: o.su, a: Math.max(1, o.ay - 1), b: o.ay + 1 });
      fclose(); W.__FT_OPEN('sitrmode');
    }));
  }
  function errLogList(v) {
    var a = jget('feat.hr.err', []);
    if (!a.length) { v.appendChild(hint('السجل فاضي.')); return; }
    var list = el('<div class="ftlist"></div>');
    a.slice(Math.max(0, a.length - 25)).reverse().forEach(function (e) {
      var row = el('<div class="ftrow"><span class="r">' + esc(suraName(e.su)) + ' · آية ' + ar(e.ay) + ' — ' + esc(e.t) + '</span><span class="c">' + new Date(e.at).toLocaleDateString('ar-EG') + '</span></div>');
      list.appendChild(row);
    });
    v.appendChild(list);
    v.appendChild(btn('امسح السجل', 'ghost', function () { jset('feat.hr.err', []); buildErr(v); }));
  }
  function errAdd(fixAy, fixSu) {
    fscreen('تسجيل خطأ', function (v) {
      var su = fixSu || +jget('feat.hr.map.su', 1) || 1;
      var sel = el('<select class="hrsel"></select>');
      (W.QURAN_INDEX || []).forEach(function (q) {
        var o = document.createElement('option'); o.value = q.n; o.textContent = q.name + ' — ' + ar(q.ayat) + ' آية';
        if (+q.n === su) o.selected = true;
        sel.appendChild(o);
      });
      if (!fixSu) v.appendChild(sel);
      var ay = el('<input class="hrinp" type="number" min="1" value="' + (fixAy || 1) + '" />');
      v.appendChild(hint('رقم الآية')); v.appendChild(ay);
      v.appendChild(hint('نوع الخطأ'));
      var row = el('<div class="hrrow2"></div>');
      ['نسيت', 'بدّلت', 'ترتيب', 'تشكيل', 'كشف'].forEach(function (t) {
        row.appendChild(btn(t, 'ghost', function () {
          addErr(+sel.value || su, +ay.value || 1, t);
          jset('feat.hr.errtab', 'map');
          fclose();
          W.__FT_OPEN('errlog');
        }));
      });
      v.appendChild(row);
      v.appendChild(hint('كل نوع خطأ ليه وزن: نسيت ٣ · بدّلت ٢ · ترتيب ٢ · تشكيل ١ · كشف ١.'));
    });
  }

  /* ---------- ٥) اختبار التسميع المتصل ---------- */
  var TK = 'feat.hr.test';
  function testCfg() { return jget(TK, null); }
  function buildTest(v) {
    v.innerHTML = '';
    var c = testCfg();
    if (!c) { testSetup(v); return; }
    var total = c.b - c.a + 1;
    var idx = 0, stops = [], t0 = Date.now();
    var top = el('<div></div>'), mid = el('<div></div>'), foot = el('<div></div>');
    v.appendChild(top); v.appendChild(mid); v.appendChild(foot);
    function draw() {
      top.innerHTML = '';
      top.appendChild(card('اختبار التسميع المتصل', esc(suraName(c.su)) + ' · من آية ' + ar(c.a) + ' إلى ' + ar(c.b) + ' · ' + ar(total) + ' آية'));
      top.appendChild(el('<div class="hrbig">' + ar(Math.min(idx + 1, total)) + ' / ' + ar(total) + '</div>'));
      mid.innerHTML = '';
      mid.appendChild(hint('سمّع من غير ما تشوف. كل ما تقف، دوس «وقفت» واختار نوع الغلطة.'));
      mid.appendChild(el('<div class="hrchip">وقفات: ' + ar(stops.length) + '</div>'));
      foot.innerHTML = '';
      var row = el('<div class="hrrow2"></div>');
      row.appendChild(btn('وقفت', '', function () { pickType(); }));
      row.appendChild(btn('عدّيت', 'ghost', function () { idx++; if (idx >= total) result(); else draw(); }));
      row.appendChild(btn('خلصت', 'ghost', result));
      foot.appendChild(row);
    }
    function pickType() {
      fscreen('وقفت عند آية ' + ar(c.a + idx), function (v2) {
        v2.appendChild(hint('نوع الغلطة في الآية ' + ar(c.a + idx) + '؟'));
        var row = el('<div class="hrrow2"></div>');
        ['نسيت', 'بدّلت', 'ترتيب', 'تشكيل', 'كشف'].forEach(function (t) {
          row.appendChild(btn(t, 'ghost', function () {
            stops.push({ ay: c.a + idx, t: t });
            idx++;
            fclose();
            if (idx >= total) result(); else draw();
          }));
        });
        v2.appendChild(row);
      });
    }
    function result() {
      var done = Math.min(idx, total);
      var pct = total ? Math.round((total - stops.length) / total * 100) : 0;
      if (pct > 100) pct = 100;
      if (pct < 0) pct = 0;
      var grade = pct >= 95 ? 'متقن' : (pct >= 85 ? 'جيد' : (pct >= 60 ? 'محتاج مراجعة' : 'أعِد الحفظ'));
      var secs = Math.round((Date.now() - t0) / 1000);
      fscreen('نتيجة التسميع', function (v2) {
        v2.appendChild(card(esc(grade), 'سمّعت ' + ar(pct) + '٪ من غير وقفة<br>' + ar(total) + ' آية · وقفت ' + ar(stops.length) + ' مرة<br>الوقت: ' + ar(Math.floor(secs / 60)) + ' دقيقة و' + ar(secs % 60) + ' ثانية'));
        if (stops.length) {
          var list = el('<div class="ftlist"></div>');
          stops.forEach(function (s) { list.appendChild(el('<div class="ftrow"><span class="r">آية ' + ar(s.ay) + '</span><span class="c">' + esc(s.t) + '</span></div>')); });
          v2.appendChild(list);
        }
        v2.appendChild(btn('ضيفهم لسجل الأخطاء', '', function () {
          stops.forEach(function (s) { addErr(c.su, s.ay, s.t); });
          fclose();
          W.__FT_OPEN('errlog');
        }));
        v2.appendChild(btn('تسميع تاني', 'ghost', function () { fclose(); fclose(); W.__FT_OPEN('recittest'); }));
      });
    }
    draw();
  }
  function testSetup(v) {
    v.appendChild(hint('اختار المقطع اللي هتسمّعه. التطبيق بيوريك رقم الآية بس، وإنت بتسمّع من غير ما تشوف.'));
    var sel = el('<select class="hrsel"></select>');
    var p = getPlan();
    var defSu = 1, defA = 1, defB = 5;
    if (p) { var s = newList(p)[0] || segsOf(p)[0]; if (s) { defSu = s.su; defA = s.a; defB = s.b; } }
    (W.QURAN_INDEX || []).forEach(function (q) {
      var o = document.createElement('option'); o.value = q.n; o.textContent = q.name + ' — ' + ar(q.ayat) + ' آية';
      if (+q.n === +defSu) o.selected = true;
      sel.appendChild(o);
    });
    v.appendChild(sel);
    var f = el('<input class="hrinp" type="number" min="1" value="' + defA + '" />');
    var t2 = el('<input class="hrinp" type="number" min="1" value="' + defB + '" />');
    v.appendChild(hint('من آية')); v.appendChild(f);
    v.appendChild(hint('إلى آية')); v.appendChild(t2);
    v.appendChild(btn('ابدأ التسميع', '', function () {
      var su = +sel.value || 1, n = suraAyat(su) || 1;
      var a = Math.max(1, Math.min(n, +f.value || 1));
      var b = Math.max(a, Math.min(n, +t2.value || a));
      jset(TK, { su: su, a: a, b: b });
      fclose(); W.__FT_OPEN('recittest');
    }));
    v.appendChild(hint('التقدير: ٩٥٪ وفوق متقن · ٨٥٪ جيد · ٦٠٪ محتاج مراجعة · أقل من كده أعِد الحفظ.'));
  }

  /* ---------- ٦) مؤقت جلسة قرآنية ---------- */
  var QK = 'feat.hr.sess.cfg';
  function sessLog() { return jget('feat.hr.sess', []); }
  function todaySessions() {
    var d = today(), a = sessLog(), out = [];
    for (var i = 0; i < a.length; i++) { if (dnum(new Date(a[i].at)) === d) out.push(a[i]); }
    return out;
  }
  function buildSession(v) {
    v.innerHTML = '';
    var cfg = jget(QK, null) || { type: 'حفظ', mins: 25, pomo: 0 };
    var ts = todaySessions(), tot = 0;
    ts.forEach(function (s) { tot += s.mins || 0; });
    v.appendChild(card('النهارده: ' + ar(tot) + ' دقيقة', ar(ts.length) + ' جلسة · الهدف اليومي ٣٠ دقيقة'));
    v.appendChild(hint('نوع الجلسة'));
    var row = el('<div class="hrrow2"></div>');
    ['حفظ', 'مراجعة', 'تسميع', 'قراءة'].forEach(function (t) {
      row.appendChild(btn(t, cfg.type === t ? '' : 'ghost', function () { cfg.type = t; jset(QK, cfg); buildSession(v); }));
    });
    v.appendChild(row);
    v.appendChild(hint('مدة الجلسة'));
    var row2 = el('<div class="hrrow2"></div>');
    [10, 15, 25, 45, 60, 0].forEach(function (m) {
      row2.appendChild(btn(m ? ar(m) + ' دقيقة' : 'مفتوح', +cfg.mins === m ? '' : 'ghost', function () { cfg.mins = m; jset(QK, cfg); buildSession(v); }));
    });
    v.appendChild(row2);
    v.appendChild(btn(cfg.pomo ? 'بومودورو: شغال (٢٥ + ٥ راحة)' : 'بومودورو: مقفول', 'ghost', function () { cfg.pomo = cfg.pomo ? 0 : 1; jset(QK, cfg); buildSession(v); }));
    v.appendChild(btn('ابدأ الجلسة', '', function () { jset(QK, cfg); runSession(cfg); }));
    var pr = Math.min(100, Math.round(tot / 30 * 100));
    v.appendChild(hint('هدف النهارده: ' + ar(pr) + '٪ من ٣٠ دقيقة.'));
  }
  function runSession(cfg) {
    fscreen('جلسة ' + cfg.type, function (v, ov) {
      var total = (cfg.mins || 0) * 60;
      var left = total, spent = 0, run = true, done = false;
      var top = el('<div></div>'), foot = el('<div></div>');
      v.appendChild(top); v.appendChild(foot);
      function draw() {
        top.innerHTML = '';
        var sec = cfg.mins ? left : spent;
        var mm = Math.floor(sec / 60), ss = sec % 60;
        top.appendChild(card('جلسة ' + esc(cfg.type) + (cfg.pomo ? ' · بومودورو' : ''), cfg.mins ? ('فاضل من الجلسة') : 'الوقت اللي عدّى'));
        top.appendChild(el('<div class="hrbig">' + pad(mm) + ':' + pad(ss) + '</div>'));
        top.appendChild(el('<div class="hrchip">' + (cfg.mins ? 'المدة ' + ar(cfg.mins) + ' دقيقة' : 'جلسة مفتوحة') + '</div>'));
        if (cfg.pomo && cfg.mins && left === 0) top.appendChild(hint('خلصت الـ٢٥ دقيقة. خد ٥ دقايق راحة وبعدها ابدأ جلسة تانية.'));
        foot.innerHTML = '';
        var row = el('<div class="hrrow2"></div>');
        row.appendChild(btn(run ? 'وقف المؤقت' : 'كمّل', run ? 'ghost' : '', function () { run = !run; draw(); }));
        row.appendChild(btn('خلصت الجلسة', '', function () { finish(); }));
        foot.appendChild(row);
      }
      function finish() {
        if (done) return;
        done = true;
        var mins = Math.max(1, Math.round((cfg.mins ? (total - left) : spent) / 60));
        var a = sessLog();
        a.push({ at: Date.now(), type: cfg.type, mins: mins });
        if (a.length > 200) a = a.slice(a.length - 200);
        jset('feat.hr.sess', a);
        fscreen('خلصت الجلسة', function (v2) {
          v2.appendChild(card('جلسة ' + esc(cfg.type) + ' ✔', ar(mins) + ' دقيقة اتسجلت النهارده.'));
          v2.appendChild(btn('تمام', '', function () { fclose(); fclose(); W.__FT_OPEN('qsession'); }));
        });
      }
      draw();
      tick(ov, function () {
        if (!run) return;
        spent++;
        if (cfg.mins) { if (left > 0) left--; if (left === 0) { run = false; } }
        draw();
      }, 1000);
    });
  }

  /* ---------- تسجيل المميزات ---------- */
  var LIST = [
    { key: 'hifzspaced', title: 'خطة حفظ بمراجعة متباعدة', sub: 'خطة + مراجعة بالحساب', run: function () { fscreen('خطة حفظ بمراجعة متباعدة', buildPlanScreen); } },
    { key: 'sitrmode', title: 'وضع الستر', sub: 'إخفاء الآية بالتدريج', run: function () { fscreen('وضع الستر', buildSitr); } },
    { key: 'loopseg', title: 'حلقة تكرار المقطع', sub: 'كرّر المقطع لحد ما يثبت', run: function () { fscreen('حلقة تكرار المقطع', buildLoop); } },
    { key: 'errlog', title: 'سجل الأخطاء وخريطة أضعف المواضع', sub: 'الأضعف بيطلعلك فوق', run: function () { fscreen('سجل الأخطاء', buildErr); } },
    { key: 'recittest', title: 'اختبار التسميع المتصل', sub: 'سمّع من غير وقفة', run: function () { fscreen('اختبار التسميع المتصل', buildTest); } },
    { key: 'qsession', title: 'مؤقت جلسة قرآنية', sub: 'جلسة مركّزة بمؤقت', run: function () { fscreen('مؤقت جلسة قرآنية', buildSession); } }
  ];
  var tries = 0;
  function register() {
    var arr = W.__FT_FEATURES;
    if (!arr || !arr.push) { if (tries++ < 50) setTimeout(register, 60); return; }
    for (var i = 0; i < LIST.length; i++) {
      var dup = false;
      for (var j = 0; j < arr.length; j++) { if (arr[j].key === LIST[i].key) dup = true; }
      if (!dup) arr.push(LIST[i]);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', register);
  else register();
  W.__FT_HR = { LIST: LIST, register: register };
})();
