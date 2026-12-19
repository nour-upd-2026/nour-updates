/* feat_stats9.js — حزمة «إحصاءات» (٩ مميزات، كلها من بيانات الجهاز)
   ١) لوحة إحصاءات أسبوعية      ٢) خريطة الأقسام المهملة
   ٣) تقرير الشهر               ٤) عداد الكلمات
   ٥) أفضل ساعة في يومي         ٦) تقدير الوقت المتبقي
   ٧) نسبة الحفظ لكل قسم        ٨) أفضل يوم في أسبوعي
   ٩) مقارنة الشهر
   كل الأرقام من localStorage ومن ملفات التطبيق اللي على الجهاز: مفيش نت ولا إرسال.
   المصادر: deeni.readpos.* (مكان القراية في كل قسم)، feat.rf.pos (مكان القراية المتصلة)،
   ونتايج الاختبارات اللي الحزم التانية بتحفظها. والحزمة بتحتفظ بسجل نشاط صغير عندها
   (feat.st9.log) بيتحدّث كل ما تفتح، عشان تحسب الوقت والاتجاهات.
   ملاحظة: الإحصاءات الزمنية (الساعة، اليوم، مقارنة الشهر) بتبدأ تتراكم من أول مرة تفتح
   فيها اللوحة، لأن التطبيق مش بيحفظ تاريخ لكل قراية. النِسَب والتقدم بيتحسبوا فوراً. */
(function (W) {
  'use strict';

  var TOTAL_CARDS = 23203;      /* عدد البطاقات القابلة للقراية في نسخة 19.5 */
  var AVG_WORDS = 51;           /* متوسط كلمات البطاقة الواحدة (محسوب من المحتوى) */
  var LOG_KEY = 'st9.log', SNAP_KEY = 'st9.snap';

  function jget(k, d) { try { var v = W.localStorage.getItem('feat.' + k); return (v === null || v === undefined) ? d : JSON.parse(v); } catch (e) { return d; } }
  function jset(k, v) { try { W.localStorage.setItem('feat.' + k, JSON.stringify(v)); } catch (e) {} }
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var AR = '٠١٢٣٤٥٦٧٨٩';
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return AR.charAt(+d); }); }
  function arNum(n) { return ar(Number(n).toLocaleString('en-US', { maximumFractionDigits: 1 })); }
  function el(h) { var d = document.createElement('div'); d.innerHTML = String(h).trim(); return d.firstChild; }
  function pad(n) { n = parseInt(n, 10) || 0; return (n < 10 ? '0' : '') + n; }
  function dayKey(d) { d = d || new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function startOfDay(d) { d = new Date(d || Date.now()); return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime(); }

  function injectCss() {
    if (document.getElementById('stCss')) return;
    var css = ''
      + '.stov{position:fixed;inset:0;z-index:60;display:flex;flex-direction:column;background:linear-gradient(180deg,var(--bg2,#0c1512),var(--bg,#070c0a))}'
      + '.stbar{display:flex;align-items:center;gap:10px;padding:12px 14px;border-bottom:1px solid var(--line,#22352c);background:rgba(7,12,10,.95)}'
      + '.stback,.stx{background:rgba(255,255,255,.06);border:1px solid var(--line,#22352c);color:var(--txt,#eef6f1);width:38px;height:38px;border-radius:12px;font-size:20px;line-height:1;font-family:inherit;flex:0 0 38px}'
      + '.sttitle{flex:1;font-weight:700;font-size:17px}'
      + '.stbody{flex:1;overflow-y:auto;padding:14px;width:100%;max-width:760px;margin:0 auto}'
      + '.stcard{background:var(--card,#121e19);border:1px solid var(--line,#22352c);border-radius:16px;padding:14px;margin-bottom:12px}'
      + '.stbig{font-size:26px;font-weight:800;color:var(--gold,#f2c14e)}'
      + '.stmid{font-size:18px;font-weight:700}'
      + '.stmuted{color:var(--muted,#93aa9f);font-size:13px;line-height:1.8}'
      + '.strow{display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px dashed rgba(255,255,255,.07)}'
      + '.strow:last-child{border-bottom:0}'
      + '.strow .stn{flex:1;min-width:0;font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'
      + '.strow .stv{font-variant-numeric:tabular-nums;font-weight:700;color:var(--acc,#25d08c)}'
      + '.stbars{display:flex;align-items:flex-end;gap:6px;height:120px;margin-top:10px}'
      + '.stbar-i{flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;height:100%;justify-content:flex-end}'
      + '.stbar-i .stcol{width:100%;background:linear-gradient(180deg,var(--acc,#25d08c),rgba(37,208,140,.35));border-radius:6px 6px 0 0;min-height:2px}'
      + '.stbar-i .stlab{font-size:10px;color:var(--muted,#93aa9f)}'
      + '.stbar-i .stval{font-size:10px;color:var(--txt,#eef6f1)}'
      + '.stprog{height:8px;border-radius:6px;background:rgba(255,255,255,.08);overflow:hidden;margin-top:6px}'
      + '.stprog>i{display:block;height:100%;background:var(--acc,#25d08c)}'
      + '.stbtn{background:var(--acc,#25d08c);color:#04140e;border:0;border-radius:12px;padding:10px 13px;font-family:inherit;font-size:14px;font-weight:700;cursor:pointer}'
      + '.stbtn.ghost{background:transparent;border:1px solid var(--line,#22352c);color:var(--txt,#eef6f1)}'
      + '.strow2{display:flex;gap:10px;flex-wrap:wrap;margin-top:10px}'
      + '.strow2>button{flex:1 1 auto}'
      + '.sttag{display:inline-block;font-size:11px;padding:2px 8px;border-radius:999px;background:rgba(37,208,140,.16);color:var(--acc,#25d08c);margin-inline-start:6px}'
      + '.sttag.bad{background:rgba(226,86,77,.16);color:#ff9b94}'
      + '.sttag.gold{background:rgba(242,193,78,.16);color:var(--gold,#f2c14e)}'
      + '.stempty{border:1px dashed rgba(255,255,255,.18);border-radius:14px;padding:14px;color:var(--muted,#93aa9f);font-size:13px;line-height:1.8}'
      + '.stgrid{display:grid;grid-template-columns:1fr 1fr;gap:10px}'
      + '.stkpi{background:rgba(255,255,255,.03);border:1px solid var(--line,#22352c);border-radius:14px;padding:12px}'
      + '.stkpi b{display:block;font-size:22px;color:var(--gold,#f2c14e);font-weight:800}'
      + '.stkpi span{font-size:12px;color:var(--muted,#93aa9f)}';
    var st = document.createElement('style');
    st.id = 'stCss';
    st.textContent = css;
    document.head.appendChild(st);
  }

  var stack = [];
  function screen(title, build) {
    injectCss();
    var ov = el('<div class="stov"></div>');
    var bar = el('<div class="stbar"><button class="stback" aria-label="رجوع">\u2039</button><div class="sttitle">' + esc(title) + '</div><button class="stx" aria-label="قفل">\u00D7</button></div>');
    var body = el('<div class="stbody"></div>');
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
    bar.querySelector('.stback').onclick = function () { close(); };
    bar.querySelector('.stx').onclick = function () { closeAll(); };
    ov.__close = close;
    try { build(body, api); } catch (e) { body.appendChild(el('<div class="stcard">حصل خطأ في الشاشة: ' + esc(e.message) + '</div>')); }
    return ov;
  }
  function close() { var ov = stack.pop(); if (ov && ov.__close) ov.__close(); }
  function closeAll() { while (stack.length) close(); }

  /* =====================================================================
     جمع البيانات من الجهاز
     ===================================================================== */
  function sections() {
    var M = W.SECMETA || { k: [], p: [] };
    var out = [];
    (M.p || []).forEach(function (x) {
      if (!x || !x[2]) return;
      out.push({ id: x[0], name: x[1], n: x[2] });
    });
    return out;
  }
  var TOTAL_IN_META = 0;
  function totalCards() {
    if (W.TOTAL_CARDS) return W.TOTAL_CARDS;
    if (TOTAL_IN_META) return TOTAL_IN_META;
    var s = 0;
    sections().forEach(function (x) { s += x.n; });
    TOTAL_IN_META = s || TOTAL_CARDS;
    return TOTAL_IN_META;
  }

  /* مكان القراية المحفوظ في التطبيق: deeni.readpos.<group>.<section> */
  function readPositions() {
    var map = {};
    try {
      for (var i = 0; i < W.localStorage.length; i++) {
        var k = W.localStorage.key(i);
        if (!k || k.indexOf('deeni.readpos.') !== 0) continue;
        var rest = k.slice('deeni.readpos.'.length).split('.');
        var secId = +rest[1];
        if (!isFinite(secId)) continue;
        var pos = parseInt(W.localStorage.getItem(k) || '0', 10) || 0;
        if (!(secId in map) || pos > map[secId]) map[secId] = pos;
      }
    } catch (e) {}
    return map;
  }

  function progress() {
    var pos = readPositions();
    var secs = sections();
    var read = 0, touched = 0, parts = [];
    secs.forEach(function (s) {
      var p = pos[s.id];
      var done = (p === undefined) ? 0 : Math.min(s.n, p + 1);
      read += done;
      if (done > 0) touched++;
      parts.push({ id: s.id, name: s.name, n: s.n, done: done, pct: s.n ? Math.round(done * 100 / s.n) : 0, seen: p !== undefined });
    });
    return { read: read, touched: touched, sections: parts, total: totalCards() };
  }

  /* سجل النشاط: {t, k: 'open'|'read', d: بطاقات, s: قسم} */
  function readLog() { return jget(LOG_KEY, []); }
  function saveLog(list) {
    var cut = Date.now() - 400 * 86400000;
    list = list.filter(function (e) { return e && e.t > cut; });
    if (list.length > 4000) list = list.slice(list.length - 4000);
    jset(LOG_KEY, list);
  }
  function pushLog(ev) {
    var l = readLog();
    l.push(ev);
    saveLog(l);
  }
  function logEvent(kind, data) { pushLog({ t: Date.now(), k: kind, d: (data && data.d) || 0, s: (data && data.s) || null }); }

  /* بنقارن قراية دلوقتي بآخر مرة فتحت فيها، ونحسب الفرق */
  function snapshot() {
    var pr = progress();
    var snap = jget(SNAP_KEY, null);
    var now = Date.now();
    var rf = jget('rf.pos', null);
    var res = { delta: 0, since: null };
    if (snap && typeof snap.read === 'number') {
      res.since = now - (snap.t || now);
      if (pr.read > snap.read) {
        res.delta = pr.read - snap.read;
        if (res.since > 45000) pushLog({ t: now, k: 'read', d: res.delta, s: rf ? rf.sec : null });
      }
    }
    pushLog({ t: now, k: 'open', d: 0, s: rf ? rf.sec : null });
    jset(SNAP_KEY, { t: now, read: pr.read });
    return res;
  }

  function last7() {
    var days = [], base = startOfDay();
    for (var i = 6; i >= 0; i--) {
      var st = base - i * 86400000;
      days.push({ from: st, to: st + 86400000, label: new Date(st).toLocaleDateString('ar-EG', { weekday: 'short' }), cards: 0, opens: 0 });
    }
    readLog().forEach(function (e) {
      days.forEach(function (d) {
        if (e.t >= d.from && e.t < d.to) {
          if (e.k === 'read') d.cards += (e.d || 0);
          else if (e.k === 'open') d.opens++;
        }
      });
    });
    return days;
  }
  function monthKey(ts) { var d = new Date(ts); return d.getFullYear() + '-' + pad(d.getMonth() + 1); }
  function monthStats(ts) {
    var key = monthKey(ts), cards = 0, opens = 0, daysSet = {};
    readLog().forEach(function (e) {
      if (monthKey(e.t) !== key) return;
      if (e.k === 'read') { cards += (e.d || 0); daysSet[dayKey(new Date(e.t))] = 1; }
      else if (e.k === 'open') opens++;
    });
    return { cards: cards, opens: opens, days: Object.keys(daysSet).length };
  }
  function hourHist() {
    var h = [];
    for (var i = 0; i < 24; i++) h.push({ h: i, cards: 0, opens: 0 });
    readLog().forEach(function (e) {
      var hr = new Date(e.t).getHours();
      if (!h[hr]) return;
      if (e.k === 'read') h[hr].cards += (e.d || 0);
      else h[hr].opens++;
    });
    return h;
  }
  function dayHist() {
    var names = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
    var d = names.map(function (n, i) { return { i: i, name: n, cards: 0, opens: 0 }; });
    readLog().forEach(function (e) {
      var i = new Date(e.t).getDay();
      if (!d[i]) return;
      if (e.k === 'read') d[i].cards += (e.d || 0);
      else d[i].opens++;
    });
    return d;
  }
  function bestScores() {
    var out = [];
    function add(label, key) {
      var v = jget(key, null);
      if (v === null || v === undefined) return;
      if (typeof v === 'number') out.push({ label: label, v: v });
      else if (typeof v === 'object' && typeof v.score === 'number') out.push({ label: label, v: v.score, of: v.total });
    }
    add('اختبار الأنواع', 'qt.best');
    add('جولة صح/خطأ', 'qt.tf.best');
    add('اختبار الفقه', 'fq.quiz.best');
    return out;
  }
  function words(cards) { return Math.round(cards * AVG_WORDS); }
  function humanWords(w) {
    if (w >= 1000000) return arNum(w / 1000000) + ' مليون كلمة';
    if (w >= 1000) return arNum(w / 1000) + ' ألف كلمة';
    return ar(w) + ' كلمة';
  }
  function humanHours(h) {
    if (h < 1) return ar(Math.max(1, Math.round(h * 60))) + ' دقيقة';
    if (h < 48) return arNum(h) + ' ساعة';
    return arNum(h / 24) + ' يوم';
  }
  function barsHTML(items, maxOverride) {
    var max = maxOverride || 0;
    items.forEach(function (x) { if (x.cards > max) max = x.cards; });
    if (!max) max = 1;
    var h = '<div class="stbars">';
    items.forEach(function (x) {
      var pct = Math.round(x.cards * 100 / max);
      h += '<div class="stbar-i"><div class="stval">' + (x.cards ? ar(x.cards) : '') + '</div>'
        + '<div class="stcol" style="height:' + Math.max(2, pct) + '%"></div>'
        + '<div class="stlab">' + esc(x.label) + '</div></div>';
    });
    return h + '</div>';
  }
  function openReader() {
    var arr = W.__FT_FEATURES || [];
    for (var i = 0; i < arr.length; i++) {
      if (arr[i] && arr[i].key === 'rf_read' && typeof arr[i].run === 'function') { arr[i].run(); return true; }
    }
    return false;
  }
  function notEnough(txt) {
    return '<div class="stempty">' + esc(txt || 'لسه محتاج شوية بيانات. افتح اللوحة كذا مرة على مدار يومين وهتلاقي الأرقام بتتحسن.') + '</div>';
  }

  /* =====================================================================
     ١) لوحة إحصاءات أسبوعية
     ===================================================================== */
  var F_WEEK = {
    key: 'st9_week',
    title: 'إحصاءات الأسبوع',
    sub: 'آخر ٧ أيام: قراية وفتحات',
    run: function () {
      screen('إحصاءات الأسبوع', function (body) {
        snapshot();
        var days = last7(), pr = progress();
        var total = 0, opens = 0, activeDays = 0;
        days.forEach(function (d) { total += d.cards; opens += d.opens; if (d.cards > 0) activeDays++; });
        var best = days.slice().sort(function (a, b) { return b.cards - a.cards; })[0];
        var h = '<div class="stcard"><div class="stgrid">'
          + '<div class="stkpi"><b>' + ar(total) + '</b><span>بطاقة اتقرأت</span></div>'
          + '<div class="stkpi"><b>' + humanWords(words(total)) + '</b><span>تقدير الكلمات</span></div>'
          + '<div class="stkpi"><b>' + ar(activeDays) + '</b><span>أيام فيها قراية</span></div>'
          + '<div class="stkpi"><b>' + ar(opens) + '</b><span>مرة فتحت التطبيق</span></div>'
          + '</div></div>';
        h += '<div class="stcard"><div class="stmid">اليوم بيوم</div>' + barsHTML(days)
          + (total ? '<div class="stmuted" style="margin-top:8px">أحسن يوم: ' + esc(best.label) + ' بـ' + ar(best.cards) + ' بطاقة.</div>'
            : '<div class="stmuted" style="margin-top:8px">لسه مفيش قراية متسجلة الأسبوع ده. الأرقام بتبدأ تظهر بعد أول جلسة قراية.</div>')
          + '</div>';
        h += '<div class="stcard"><div class="stmid">إجمالي تقدمك في التطبيق</div>'
          + '<div class="stbig" style="margin-top:6px">' + ar(Math.round(pr.read * 100 / pr.total)) + '٪</div>'
          + '<div class="stprog"><i style="width:' + Math.round(pr.read * 100 / pr.total) + '%"></i></div>'
          + '<div class="stmuted" style="margin-top:8px">' + ar(pr.read) + ' بطاقة من ' + ar(pr.total) + ' · فتحت ' + ar(pr.touched) + ' قسم من ' + ar(pr.sections.length) + '.</div>'
          + '</div>';
        body.innerHTML = h;
      });
    }
  };

  /* =====================================================================
     ٢) خريطة الأقسام المهملة
     ===================================================================== */
  var F_NEGLECT = {
    key: 'st9_neglect',
    title: 'الأقسام المهملة',
    sub: 'أقسام فيها محتوى كتير ومفيش فيها تقدم',
    run: function () {
      screen('الأقسام المهملة', function (body) {
        var pr = progress();
        var list = pr.sections.filter(function (s) { return s.pct < 20; })
          .sort(function (a, b) { return b.n - a.n; }).slice(0, 20);
        var never = pr.sections.filter(function (s) { return !s.seen; }).length;
        var started = pr.sections.filter(function (s) { return s.seen && s.pct < 20; }).length;
        var h = '<div class="stcard"><div class="stbig">' + ar(never) + ' قسم</div>'
          + '<div class="stmuted">من ' + ar(pr.sections.length) + ' قسم لسه ما اتفتحوش خالص، و' + ar(started) + ' قسم اتفتحوا وتقدمهم أقل من ٢٠٪.</div>'
          + '<div class="strow2"><button class="stbtn" id="stOpenReader">افتح القراية المتصلة</button></div></div>';
        h += '<div class="stcard"><div class="stmid">أكبر الأقسام اللي محتاجة قراية</div>';
        list.forEach(function (s) {
          h += '<div class="strow"><div class="stn">' + esc(s.name) + (s.seen ? '<span class="sttag gold">' + ar(s.pct) + '٪</span>' : '<span class="sttag bad">ما اتفتحش</span>') + '</div>'
            + '<div class="stv">' + ar(s.n) + '</div></div>';
        });
        h += '</div><div class="stmuted" style="padding:0 4px">النسبة بتتحسب من مكان القراية اللي التطبيق بيحفظه لكل قسم.</div>';
        body.innerHTML = h;
        var b = body.querySelector('#stOpenReader');
        if (b) b.onclick = function () { closeAll(); if (!openReader()) body.appendChild(el('<div class="stcard stmuted">حزمة القراية المتصلة مش موجودة في النسخة دي.</div>')); };
      });
    }
  };

  /* =====================================================================
     ٣) تقرير الشهر
     ===================================================================== */
  var F_MONTH = {
    key: 'st9_month',
    title: 'تقرير الشهر',
    sub: 'حصيلة الشهر ده',
    run: function () {
      screen('تقرير الشهر', function (body) {
        snapshot();
        var m = monthStats(Date.now());
        var pr = progress();
        var scores = bestScores();
        var h = '<div class="stcard"><div class="stmid">' + new Date().toLocaleDateString('ar-EG', { month: 'long', year: 'numeric' }) + '</div>'
          + '<div class="stgrid" style="margin-top:10px">'
          + '<div class="stkpi"><b>' + ar(m.cards) + '</b><span>بطاقة اتقرأت</span></div>'
          + '<div class="stkpi"><b>' + humanWords(words(m.cards)) + '</b><span>تقدير الكلمات</span></div>'
          + '<div class="stkpi"><b>' + ar(m.days) + '</b><span>يوم فيه قراية</span></div>'
          + '<div class="stkpi"><b>' + ar(m.opens) + '</b><span>فتحة للتطبيق</span></div>'
          + '</div></div>';
        h += '<div class="stcard"><div class="stmid">التقدم الكلي</div>'
          + '<div class="stmuted" style="margin-top:6px">' + ar(pr.read) + ' من ' + ar(pr.total) + ' بطاقة (' + ar(Math.round(pr.read * 100 / pr.total)) + '٪) · ' + ar(pr.touched) + ' قسم بدأت فيه.</div>'
          + '<div class="stprog"><i style="width:' + Math.round(pr.read * 100 / pr.total) + '%"></i></div></div>';
        if (scores.length) {
          h += '<div class="stcard"><div class="stmid">أحسن نتايجك</div>';
          scores.forEach(function (s) {
            h += '<div class="strow"><div class="stn">' + esc(s.label) + '</div><div class="stv">' + ar(s.v) + (s.of ? ' / ' + ar(s.of) : '') + '</div></div>';
          });
          h += '</div>';
        }
        if (!m.cards) h += notEnough('الشهر ده لسه مفيش قراية متسجلة في السجل. التقدم الكلي فوق بيتحسب من مكان القراية المحفوظ.');
        body.innerHTML = h;
      });
    }
  };

  /* =====================================================================
     ٤) عداد الكلمات
     ===================================================================== */
  var F_WORDS = {
    key: 'st9_words',
    title: 'عداد الكلمات',
    sub: 'كام كلمة قريت',
    run: function () {
      screen('عداد الكلمات', function (body) {
        snapshot();
        var days = last7(), pr = progress();
        var today = days[days.length - 1].cards;
        var week = 0;
        days.forEach(function (d) { week += d.cards; });
        var totalWords = words(pr.read);
        var h = '<div class="stcard"><div class="stbig">' + humanWords(totalWords) + '</div>'
          + '<div class="stmuted">ده تقدير لكل اللي قريته في التطبيق: ' + ar(pr.read) + ' بطاقة × ' + ar(AVG_WORDS) + ' كلمة في البطاقة (المتوسط المحسوب من المحتوى).</div></div>';
        h += '<div class="stcard"><div class="stgrid">'
          + '<div class="stkpi"><b>' + ar(words(today)) + '</b><span>كلمة النهاردة</span></div>'
          + '<div class="stkpi"><b>' + ar(words(week)) + '</b><span>كلمة الأسبوع</span></div>'
          + '<div class="stkpi"><b>' + ar(Math.round(totalWords / 250)) + '</b><span>صفحة (٢٥٠ كلمة)</span></div>'
          + '<div class="stkpi"><b>' + ar(Math.round(totalWords / 6000)) + '</b><span>جزء تقريباً (٦٠٠٠ كلمة)</span></div>'
          + '</div></div>';
        h += '<div class="stcard"><div class="stmid">لو كملت التطبيق كله</div>'
          + '<div class="stmuted" style="margin-top:6px">' + humanWords(words(pr.total)) + ' في ' + ar(pr.total) + ' بطاقة. فاضل ' + humanWords(words(Math.max(0, pr.total - pr.read))) + '.</div></div>';
        body.innerHTML = h;
      });
    }
  };

  /* =====================================================================
     ٥) أفضل ساعة في يومي
     ===================================================================== */
  var F_HOUR = {
    key: 'st9_hour',
    title: 'أفضل ساعة في يومي',
    sub: 'إمتى بتقرا أكتر',
    run: function () {
      screen('أفضل ساعة في يومي', function (body) {
        snapshot();
        var hist = hourHist();
        var items = [];
        for (var i = 0; i < 24; i += 3) {
          var cards = 0, opens = 0;
          for (var j = i; j < i + 3 && j < 24; j++) { cards += hist[j].cards; opens += hist[j].opens; }
          items.push({ label: ar(i) + '–' + ar(i + 3), cards: cards, opens: opens });
        }
        var best = hist.slice().sort(function (a, b) { return (b.cards - a.cards) || (b.opens - a.opens); })[0];
        var any = hist.some(function (x) { return x.cards || x.opens; });
        var h = '<div class="stcard">';
        if (any && (best.cards || best.opens)) {
          var fmt = function (hh) { var d = new Date(); d.setHours(hh, 0, 0, 0); return d.toLocaleTimeString('ar-EG', { hour: 'numeric' }); };
          h += '<div class="stbig">حوالي ' + esc(fmt(best.h)) + '</div>'
            + '<div class="stmuted">ده الوقت اللي بتقرا فيه أكتر: ' + ar(best.cards) + ' بطاقة و' + ar(best.opens) + ' فتحة للتطبيق في الساعة دي.</div>';
        } else {
          h += '<div class="stmid">لسه مفيش بيانات كفاية</div><div class="stmuted">افتح التطبيق واقرا في أوقات مختلفة، وبعد يومين هتلاقي ساعتك المفضلة هنا.</div>';
        }
        h += '</div><div class="stcard"><div class="stmid">توزيع القراية على اليوم (كل ٣ ساعات)</div>' + barsHTML(items) + '</div>';
        body.innerHTML = h;
      });
    }
  };

  /* =====================================================================
     ٦) تقدير الوقت المتبقي
     ===================================================================== */
  var F_ETA = {
    key: 'st9_eta',
    title: 'الوقت المتبقي',
    sub: 'كام لسه عشان تخلص التطبيق',
    run: function () {
      screen('تقدير الوقت المتبقي', function (body) {
        snapshot();
        var pr = progress();
        var left = Math.max(0, pr.total - pr.read);
        /* السرعة: نجمع أحداث القراية في جلسات (الفاصل أقل من ساعة) ونحسب بطاقات/دقيقة */
        var log = readLog().filter(function (e) { return e.k === 'read' && e.d > 0; })
          .sort(function (a, b) { return a.t - b.t; });
        var cards = 0;
        log.forEach(function (e) { cards += e.d; });
        var perMin = 1.5;
        var source = 'تقدير افتراضي (٤٠ ثانية للبطاقة)';
        if (cards >= 20 && log.length >= 2) {
          var sessions = [], curS = null;
          log.forEach(function (e) {
            if (!curS || (e.t - curS.last) > 3600000) { curS = { first: e.t, last: e.t, cards: e.d }; sessions.push(curS); }
            else { curS.last = e.t; curS.cards += e.d; }
          });
          var mins = 0;
          sessions.forEach(function (x) { mins += Math.max(5, (x.last - x.first) / 60000 + 5); });
          if (mins >= 5) {
            perMin = Math.min(20, Math.max(0.4, cards / mins));
            source = 'محسوب من سجل قرايتك: ' + arNum(cards) + ' بطاقة في ' + ar(sessions.length) + ' جلسة (' + arNum(mins) + ' دقيقة قراية)';
          }
        }
        var minutesLeft = left / perMin;
        var hoursLeft = minutesLeft / 60;
        var h = '<div class="stcard"><div class="stbig">' + humanHours(hoursLeft) + '</div>'
          + '<div class="stmuted">فاضل ' + ar(left) + ' بطاقة من ' + ar(pr.total) + ' (' + ar(Math.round(pr.read * 100 / pr.total)) + '٪ خلصت).</div>'
          + '<div class="stmuted" style="margin-top:6px">' + esc(source) + '</div></div>';
        h += '<div class="stcard"><div class="stmid">لو قريت كل يوم</div>';
        [[15, 'ربع ساعة'], [30, 'نص ساعة'], [60, 'ساعة']].forEach(function (x) {
          var perDay = perMin * x[0];
          var days = perDay > 0 ? Math.ceil(left / perDay) : 0;
          h += '<div class="strow"><div class="stn">' + esc(x[1]) + ' في اليوم</div><div class="stv">' + ar(days) + ' يوم</div></div>';
        });
        h += '</div>';
        h += '<div class="stcard"><div class="stmid">السرعة</div>'
          + '<div class="stmuted">سرعة القراية الحالية: ' + arNum(perMin * 60) + ' بطاقة في الساعة تقريباً.</div>'
          + '<div class="stmuted" style="margin-top:6px">التقدير بيتحسن كل ما تقرا أكتر، لأنه بيستخدم سجل قرايتك على الجهاز.</div></div>';
        body.innerHTML = h;
      });
    }
  };

  /* =====================================================================
     ٧) نسبة الحفظ لكل قسم
     ===================================================================== */
  var F_SECPCT = {
    key: 'st9_secpct',
    title: 'نسبة الحفظ لكل قسم',
    sub: 'تقدمك قسم بقسم',
    run: function () {
      screen('نسبة الحفظ لكل قسم', function (body) {
        var pr = progress();
        var seen = pr.sections.filter(function (s) { return s.seen; })
          .sort(function (a, b) { return b.pct - a.pct || b.n - a.n; });
        var top = seen.slice(0, 10);
        var bottom = seen.slice().sort(function (a, b) { return a.pct - b.pct || b.n - a.n; }).slice(0, 10);
        var h = '<div class="stcard"><div class="stbig">' + ar(Math.round(pr.read * 100 / pr.total)) + '٪</div>'
          + '<div class="stmuted">من التطبيق كله · ' + ar(pr.touched) + ' قسم بدأت فيهم من ' + ar(pr.sections.length) + '.</div>'
          + '<div class="stprog"><i style="width:' + Math.round(pr.read * 100 / pr.total) + '%"></i></div></div>';
        if (!seen.length) {
          h += '<div class="stcard">' + notEnough('لسه مفيش قسم بدأت فيه. أول ما تقرا أي قسم، نسبته هتظهر هنا.') + '</div>';
          body.innerHTML = h;
          return;
        }
        function rows(list, title) {
          var s = '<div class="stcard"><div class="stmid">' + esc(title) + '</div>';
          list.forEach(function (x) {
            s += '<div class="strow"><div class="stn">' + esc(x.name) + '</div>'
              + '<div class="stv">' + ar(x.pct) + '٪</div></div>'
              + '<div class="stprog"><i style="width:' + x.pct + '%"></i></div>';
          });
          return s + '</div>';
        }
        h += rows(top, 'أعلى ١٠ أقسام');
        h += rows(bottom, 'أقل ١٠ أقسام بدأت فيهم');
        body.innerHTML = h;
      });
    }
  };

  /* =====================================================================
     ٨) أفضل يوم في أسبوعي
     ===================================================================== */
  var F_BESTDAY = {
    key: 'st9_bestday',
    title: 'أفضل يوم في أسبوعي',
    sub: 'أنهي يوم بتقرا فيه أكتر',
    run: function () {
      screen('أفضل يوم في أسبوعي', function (body) {
        snapshot();
        var d = dayHist();
        var best = d.slice().sort(function (a, b) { return (b.cards - a.cards) || (b.opens - a.opens); })[0];
        var any = d.some(function (x) { return x.cards || x.opens; });
        var items = d.map(function (x) { return { label: x.name.slice(0, 4), cards: x.cards, opens: x.opens }; });
        var h = '<div class="stcard">';
        if (any && (best.cards || best.opens)) {
          h += '<div class="stbig">' + esc(best.name) + '</div>'
            + '<div class="stmuted">أكتر يوم بتقرا فيه: ' + ar(best.cards) + ' بطاقة و' + ar(best.opens) + ' فتحة للتطبيق.</div>';
        } else {
          h += '<div class="stmid">لسه مفيش بيانات كفاية</div><div class="stmuted">اقرا كام يوم في أوقات مختلفة وهتعرف أحسن يوم في أسبوعك.</div>';
        }
        h += '</div><div class="stcard"><div class="stmid">الأسبوع كله</div>' + barsHTML(items);
        h += '<div class="stmuted" style="margin-top:10px">';
        d.forEach(function (x) { h += esc(x.name) + ': ' + ar(x.cards) + ' بطاقة · '; });
        h = h.replace(/ · $/, '') + '</div></div>';
        body.innerHTML = h;
      });
    }
  };

  /* =====================================================================
     ٩) مقارنة الشهر
     ===================================================================== */
  var F_CMP = {
    key: 'st9_cmp',
    title: 'مقارنة الشهر',
    sub: 'الشهر ده مقابل اللي فات',
    run: function () {
      screen('مقارنة الشهر', function (body) {
        snapshot();
        var now = new Date();
        var thisM = monthStats(now.getTime());
        var prev = new Date(now.getFullYear(), now.getMonth() - 1, 15);
        var lastM = monthStats(prev.getTime());
        var diff = thisM.cards - lastM.cards;
        var pct = lastM.cards ? Math.round(diff * 100 / lastM.cards) : null;
        var arrow = diff > 0 ? '▲' : (diff < 0 ? '▼' : '=');
        var color = diff > 0 ? 'var(--acc,#25d08c)' : (diff < 0 ? '#ff9b94' : 'var(--muted,#93aa9f)');
        var h = '<div class="stcard">'
          + '<div class="stgrid">'
          + '<div class="stkpi"><b>' + ar(thisM.cards) + '</b><span>' + esc(now.toLocaleDateString('ar-EG', { month: 'long' })) + '</span></div>'
          + '<div class="stkpi"><b>' + ar(lastM.cards) + '</b><span>' + esc(prev.toLocaleDateString('ar-EG', { month: 'long' })) + '</span></div>'
          + '</div>'
          + '<div class="stmid" style="margin-top:12px;color:' + color + '">' + arrow + ' ' + ar(Math.abs(diff)) + ' بطاقة'
          + (pct === null ? '' : ' (' + (diff >= 0 ? '+' : '−') + ar(Math.abs(pct)) + '٪)') + '</div>'
          + '<div class="stmuted">' + (diff > 0 ? 'أحسنت، الشهر ده أحسن من اللي فات.' : diff < 0 ? 'الشهر ده أقل من اللي فات. لسه في وقت تعوّض.' : 'زي الشهر اللي فات بالظبط.') + '</div>'
          + '</div>';
        h += '<div class="stcard"><div class="stmid">التفاصيل</div>'
          + '<div class="strow"><div class="stn">أيام فيها قراية</div><div class="stv">' + ar(thisM.days) + ' مقابل ' + ar(lastM.days) + '</div></div>'
          + '<div class="strow"><div class="stn">فتحات التطبيق</div><div class="stv">' + ar(thisM.opens) + ' مقابل ' + ar(lastM.opens) + '</div></div>'
          + '<div class="strow"><div class="stn">تقدير الكلمات</div><div class="stv">' + humanWords(words(thisM.cards)) + ' مقابل ' + humanWords(words(lastM.cards)) + '</div></div>'
          + '</div>';
        if (!lastM.cards) h += notEnough('مقارنة الشهر محتاجة سجل من الشهر اللي فات. السجل بيبدأ من أول مرة تفتح اللوحة، فالمقارنة الحقيقية هتظهر الشهر الجاي.');
        body.innerHTML = h;
      });
    }
  };

  /* =====================================================================
     التسجيل
     ===================================================================== */
  var FS = [F_WEEK, F_NEGLECT, F_MONTH, F_WORDS, F_HOUR, F_ETA, F_SECPCT, F_BESTDAY, F_CMP];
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

  /* تسجيل أول فتح + فرق القراية، مرة واحدة في كل تحميل */
  function boot() {
    try { snapshot(); } catch (e) {}
  }
  if (document.readyState === 'loading') { try { document.addEventListener('DOMContentLoaded', boot); } catch (e) {} }
  else setTimeout(boot, 0);

  W.__ST9_FEATURES = FS;
  W.__ST9_API = {
    progress: progress, readLog: readLog, logEvent: logEvent, snapshot: snapshot,
    last7: last7, monthStats: monthStats, hourHist: hourHist, dayHist: dayHist,
    totalCards: totalCards, AVG_WORDS: AVG_WORDS
  };
})(window);
