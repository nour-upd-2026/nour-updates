/* حزمة الأفكار الأوفلاين الثلاثة — نور الإيمان
   ١) ملف شخص أو موضوع   ٢) أسبوع مع نبي   ٣) سؤال بالعامية
   ملف مستقل، ES5، بدون نت، بدون مكتبات. بيسجّل مميزاته على window.__FT_FEATURES بعد feat.js. */
(function () {
  'use strict';
  var W = window;
  if (W.__FTOFF4) return;
  W.__FTOFF4 = 1;
  var FE = W.__FT_FEATURES;
  if (!FE || !FE.push) return;

  /* ---------- أدوات ---------- */
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ar(n) { try { return Number(n).toLocaleString('ar-EG'); } catch (e) { return String(n); } }
  function el(h) { var d = document.createElement('div'); d.innerHTML = String(h).trim(); return d.firstChild; }
  function jget(k, d) { try { var v = W.localStorage.getItem(k); return (v === null || v === undefined) ? d : JSON.parse(v); } catch (e) { return d; } }
  function jset(k, v) { try { W.localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function store(k, d) { return jget('feat.offline4.' + k, d); }
  function save(k, v) { jset('feat.offline4.' + k, v); }
  function iso(d) { var m = d.getMonth() + 1, dd = d.getDate(); return d.getFullYear() + '-' + (m < 10 ? '0' : '') + m + '-' + (dd < 10 ? '0' : '') + dd; }
  function daysBetween(a, b) { var x = new Date(a + 'T00:00:00'), y = new Date(b + 'T00:00:00'); return Math.round((y - x) / 86400000); }

  function norm(s) {
    return String(s === undefined || s === null ? '' : s)
      .replace(/[\u064B-\u0652\u0670\u0640\u06D6-\u06ED]/g, '')
      .replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627')
      .replace(/\u0649/g, '\u064A')
      .replace(/\u0629/g, '\u0647')
      .replace(/\u0624/g, '\u0648')
      .replace(/\u0626/g, '\u064A')
      .replace(/[^\u0621-\u064A0-9 ]/g, ' ')
      .replace(/\s+/g, ' ').trim();
  }

  /* كلمات وظيفية مش بتفرق في البحث */
  var STOPW = 'من في على عن الى الي ان انه انها ما لا هو هي هم كان كانت هذا هذه ذلك التي الذي مع او ثم قد كل بعد قبل عند بين حتى لكن اذا كما ولا وما ومن وفي وهو وهي يا اي ايه ازاي ازاى ليه ليش فين امتى امتي مين كم هل ممكن عايز عاوز اريد بتاع بتاعت حاجه حاجة شي شيء ده دي دول دا كده برضه بس عشان علشان لان كيف لماذا متى اين ماذا ايضا كذلك هناك هنا عليه عليها فيه فيها به بها له لها اني انا انت انتي نحن انتم انكم ليه هنعمل نعمل اروح اقول اقولي قولي قول قولي بقي بقى تاني تانيين واحد واحده حده حد يعني خلاص اوي قوي جدا';
  var STOP = {};
  STOPW.split(' ').forEach(function (w) { if (w) STOP[w] = 1; });

  /* كلمات عامية → الكلمة اللي في المحتوى */
  var SYN = {
    'اصلي': 'صلاة', 'اصلى': 'صلاة', 'صلاه': 'صلاة', 'الصلاه': 'صلاة', 'صلوات': 'صلاة',
    'صوم': 'صيام', 'يصوم': 'صيام', 'صايم': 'صيام', 'الصيام': 'صيام', 'يصوموا': 'صيام',
    'زكاه': 'زكاة', 'الزكاه': 'زكاة', 'يزكي': 'زكاة', 'زكي': 'زكاة', 'الزكاه': 'زكاة',
    'وضو': 'وضوء', 'الوضو': 'وضوء', 'اتوضا': 'وضوء', 'اتوضى': 'وضوء',
    'غسل': 'غسل', 'الغسل': 'غسل', 'تيمم': 'تيمم', 'طهاره': 'طهارة', 'الطهاره': 'طهارة',
    'حج': 'حج', 'الحج': 'حج', 'يحج': 'حج', 'عمره': 'عمرة', 'العمره': 'عمرة',
    'جنه': 'جنة', 'الجنه': 'جنة', 'نار': 'نار', 'النار': 'نار', 'جهنم': 'نار',
    'ملاك': 'ملك', 'ملايكه': 'ملائكة', 'ملائكه': 'ملائكة', 'الملائكه': 'ملائكة',
    'شيطان': 'شيطان', 'الشيطان': 'شيطان', 'شياطين': 'شيطان', 'ابليس': 'شيطان',
    'نبي': 'نبي', 'النبي': 'نبي', 'انبياء': 'نبي', 'الانبياء': 'نبي', 'رسول': 'نبي', 'الرسول': 'نبي', 'رسل': 'نبي',
    'قران': 'قران', 'القران': 'قران', 'قرءان': 'قران', 'سوره': 'سورة', 'الحديث': 'حديث', 'احاديث': 'حديث',
    'دعاء': 'دعاء', 'ادعيه': 'دعاء', 'الدعاء': 'دعاء', 'اذكار': 'ذكر', 'الاذكار': 'ذكر', 'ادكار': 'ذكر',
    'موت': 'موت', 'يموت': 'موت', 'ميت': 'موت', 'الميت': 'موت', 'قبر': 'قبر', 'القبر': 'قبر',
    'بعث': 'قيامة', 'البعث': 'قيامة', 'قيامه': 'قيامة', 'القيامه': 'قيامة',
    'توبه': 'توبة', 'التوبه': 'توبة', 'استغفار': 'توبة', 'ربا': 'ربا', 'الربا': 'ربا',
    'خمر': 'خمر', 'الخمر': 'خمر', 'حجاب': 'حجاب', 'الحجاب': 'حجاب',
    'زواج': 'زواج', 'الزواج': 'زواج', 'نكاح': 'زواج', 'جوزا': 'زواج', 'طلاق': 'طلاق', 'الطلاق': 'طلاق',
    'ميراث': 'ميراث', 'المواريث': 'ميراث', 'صدقه': 'صدقة', 'الصدقه': 'صدقة',
    'عيد': 'عيد', 'العيد': 'عيد', 'هجره': 'هجرة', 'الهجره': 'هجرة', 'غزوه': 'غزوة', 'غزوات': 'غزوة',
    'صحابه': 'صحابة', 'الصحابه': 'صحابة', 'خديجه': 'خديجة', 'عايشه': 'عائشة', 'فاطمه': 'فاطمة',
    'فجر': 'فجر', 'الفجر': 'فجر', 'ظهر': 'ظهر', 'الظهر': 'ظهر', 'عصر': 'عصر', 'العصر': 'عصر',
    'مغرب': 'مغرب', 'المغرب': 'مغرب', 'عشاء': 'عشاء', 'العشاء': 'عشاء', 'جمعه': 'جمعة', 'الجمعه': 'جمعة',
    'جنازه': 'جنازة', 'دفن': 'دفن', 'رزق': 'رزق', 'الرزق': 'رزق', 'توكل': 'توكل', 'التوكل': 'توكل',
    'صبر': 'صبر', 'الصبر': 'صبر', 'موسي': 'موسى', 'عيسي': 'عيسى', 'ابراهيم': 'إبراهيم', 'ادم': 'آدم',
    'ايوب': 'أيوب', 'يحيي': 'يحيى', 'اسحاق': 'إسحاق', 'اسماعيل': 'إسماعيل', 'ادريس': 'إدريس', 'الياس': 'إلياس',
    'ابو بكر': 'أبو بكر', 'ابوبكر': 'أبو بكر'
  };
  (function () {
    var o = {}, k;
    for (k in SYN) { if (SYN.hasOwnProperty(k)) o[norm(k)] = norm(SYN[k]); }
    SYN = o;
  })();

  function toks(s) {
    var a = norm(s).split(' '), o = [], i, j;
    for (i = 0; i < a.length; i++) {
      var w = a[i];
      if (w.length < 2 || STOP[w]) continue;
      var v = SYN[w] || w;
      if (v.indexOf(' ') >= 0) {
        var p = v.split(' ');
        for (j = 0; j < p.length; j++) { if (p[j].length > 1 && !STOP[p[j]] && o.indexOf(p[j]) < 0) o.push(p[j]); }
      } else if (o.indexOf(v) < 0) o.push(v);
    }
    return o;
  }

  /* ---------- ستايل ---------- */
  (function () {
    if (document.getElementById('fto4css')) return;
    var css = ''
      + '.o4in{width:100%;box-sizing:border-box;padding:12px;border-radius:12px;border:1px solid #25d08c;background:#0f1a15;color:#7ee0b8;font-size:16px;margin:6px 0}'
      + '.o4chips{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0 12px}'
      + '.o4chip{background:rgba(37,208,140,.12);color:#7ee0b8;border:1px solid rgba(37,208,140,.35);border-radius:999px;padding:6px 12px;font-size:14px;cursor:pointer}'
      + '.o4pt{background:rgba(37,208,140,.08);border-radius:12px;padding:10px 12px;margin:0 0 8px;font-size:16px;line-height:1.95}'
      + '.o4pt b{color:#7ee0b8}'
      + '.o4bar{height:8px;border-radius:8px;background:rgba(255,255,255,.12);overflow:hidden;margin:8px 0 14px}'
      + '.o4bar i{display:block;height:100%;background:#25d08c}'
      + '.o4qa{background:rgba(255,255,255,.05);border-radius:12px;padding:12px;margin:10px 0;font-size:16px;line-height:1.9}'
      + '.o4type{font-size:12px;opacity:.7;margin-top:8px}'
      + '.o4story{font-size:16px;line-height:2.05;white-space:pre-wrap}'
      + '.o4day{display:flex;justify-content:space-between;align-items:center;gap:10px}'
      + '.o4done{color:#25d08c;font-weight:700}'
      + '.o4two{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0 12px}';
    var st = document.createElement('style');
    st.id = 'fto4css'; st.textContent = css;
    (document.head || document.documentElement).appendChild(st);
  })();

  /* ---------- إطار الشاشات ---------- */
  var stack = [];
  function ov(title, build) {
    var o = el('<div class="ftov"></div>');
    var bar = el('<div class="ftbar"><button class="o4back" aria-label="رجوع">\u2039</button><div class="fttitle">' + esc(title) + '</div><button class="ftx" aria-label="قفل">\u00D7</button></div>');
    var body = el('<div class="ftbody"></div>');
    o.appendChild(bar); o.appendChild(body);
    document.body.appendChild(o);
    stack.push(o);
    bar.querySelector('.o4back').onclick = function () { closeTop(); };
    bar.querySelector('.ftx').onclick = function () { closeAll(); };
    try { build(body, o); } catch (e) { body.appendChild(el('<div class="fthint">حصل خطأ في الشاشة: ' + esc(e.message) + '</div>')); }
    return { ov: o, body: body };
  }
  function closeTop() { var o = stack.pop(); if (o && o.parentNode) o.parentNode.removeChild(o); }
  function closeAll() { while (stack.length) closeTop(); }
  function pill(t) { return el('<div class="ftpill">' + esc(t) + '</div>'); }
  function hint(t) { return el('<div class="fthint">' + esc(t) + '</div>'); }
  function head(t) { return el('<div style="font-size:17px;font-weight:700;margin:16px 0 8px">' + esc(t) + '</div>'); }
  function btn(t, ghost) { return el('<button class="ftbtn' + (ghost ? ' ghost' : '') + '">' + esc(t) + '</button>'); }
  function row(t, c, cb) {
    var r = el('<div role="button" tabindex="0" class="ftrow"><span class="t">' + esc(t) + '</span><span class="c">' + esc(c || '\u203A') + '</span></div>');
    if (cb) r.onclick = cb;
    return r;
  }
  function alive(o) { return !!(o && o.parentNode); }

  /* ---------- بيانات التطبيق ---------- */
  function bank() { return W.__FTBANK || []; }
  function secNames() {
    var P = (W.SECMETA && W.SECMETA.p) || [], m = {};
    P.forEach(function (x) { m[String(x[0])] = String(x[1] || ''); });
    return m;
  }
  var BYSEC = null;
  function countBySec() {
    if (BYSEC) return BYSEC;
    var b = bank(), m = {};
    for (var i = 0; i < b.length; i++) { var c = b[i]; if (c.sec) { var k = String(c.sec[0]); m[k] = (m[k] || 0) + 1; } }
    BYSEC = m;
    return m;
  }
  function cardView(c) {
    var h = '<div class="ftcard"><div class="ftq">' + esc(c.q) + '</div><div class="fta">' + esc(c.a) + '</div>';
    if (c.ex) h += '<div class="ftsec"><b>الدليل:</b> ' + esc(c.ex) + '</div>';
    if (c.details) h += '<div class="ftsec"><b>تفاصيل:</b> ' + esc(c.details) + '</div>';
    if (c.meaning) h += '<div class="ftsec"><b>المعنى (تفسير السعدي):</b> ' + esc(c.meaning) + '</div>';
    if (c.src) h += '<div class="ftsec">' + esc(c.src) + '</div>';
    if (c.sec) h += '<div class="ftsec">القسم: ' + esc(c.sec[1] || '') + '</div>';
    h += '</div>';
    return el(h);
  }

  /* ---------- فهرس البحث (بيتبني على دفعات، مرة واحدة في الجلسة) ---------- */
  var IDX = null, IDX_RUN = 0, IDX_WAIT = [], IDX_PCT = 0;
  function idxReady(cb) {
    if (IDX) { try { cb(IDX); } catch (e) {} return; }
    IDX_WAIT.push(cb);
    if (IDX_RUN) return;
    IDX_RUN = 1;
    var B = bank(), K = W.SHORT_K || {}, Q = W.QASAS || [], A = W.ASMA || [], D = W.ADHKAR || [];
    var docs = [], i, q;
    for (i = 0; i < B.length; i++) {
      var c = B[i];
      docs.push({ k: 'c', r: i, t: norm(c.q), x: norm(String(c.q || '') + ' ' + String(c.a || '') + ' ' + String(c.details || '').slice(0, 180) + ' ' + String(c.meaning || '').slice(0, 140) + ' ' + String(c.topic || '')) });
    }
    var ks = Object.keys(K);
    for (i = 0; i < ks.length; i++) {
      q = ks[i];
      docs.push({ k: 's', q: q, a: K[q], t: norm(q), x: norm(q + ' ' + K[q]) });
    }
    for (i = 0; i < Q.length; i++) docs.push({ k: 'q', r: i, t: norm(Q[i].title), x: norm(String(Q[i].title || '') + ' ' + String(Q[i].body || '').slice(0, 900)) });
    for (i = 0; i < A.length; i++) docs.push({ k: 'a', r: i, t: norm(A[i].name), x: norm(String(A[i].name || '') + ' ' + String(A[i].meaning || '') + ' ' + String(A[i].explain || '').slice(0, 200)) });
    for (i = 0; i < D.length; i++) docs.push({ k: 'd', r: i, t: norm(D[i].g), x: norm(String(D[i].g || '') + ' ' + String(D[i].t || '')) });

    var post = {}, at = 0, CAP = 2500;
    function chunk() {
      var end = Math.min(docs.length, at + 2500);
      for (; at < end; at++) {
        var d = docs[at], ws = d.x.split(' '), seen = {}, j;
        for (j = 0; j < ws.length; j++) {
          var w = ws[j];
          if (w.length < 2 || STOP[w] || seen[w]) continue;
          seen[w] = 1;
          var p = post[w];
          if (!p) { p = post[w] = { n: 0, d: [] }; }
          p.n++;
          if (p.d.length < CAP) p.d.push(at);
        }
      }
      IDX_PCT = docs.length ? Math.round(at * 100 / docs.length) : 100;
      if (at < docs.length) { setTimeout(chunk, 0); return; }
      IDX = { docs: docs, post: post, N: docs.length };
      var ws2 = IDX_WAIT; IDX_WAIT = [];
      for (var x = 0; x < ws2.length; x++) { try { ws2[x](IDX); } catch (e) {} }
    }
    chunk();
  }
  function rank(q, filterKind) {
    var ts = toks(q), out = [];
    if (!ts.length || !IDX) return { ts: ts, res: out };
    var N = IDX.N, acc = {}, i, j;
    for (i = 0; i < ts.length; i++) {
      var p = IDX.post[ts[i]];
      if (!p) continue;
      var idf = Math.log(1 + N / p.n);
      for (j = 0; j < p.d.length; j++) {
        var id = p.d[j], e = acc[id];
        if (!e) { e = acc[id] = { s: 0, m: 0, t: 0 }; }
        var hit = IDX.docs[id].t.indexOf(ts[i]) >= 0;
        e.s += idf * (hit ? 3.2 : 1);
        if (hit) { e.t++; if (i === 0) e.f = 1; }
        e.m++;
      }
    }
    var qn = norm(q), key;
    for (key in acc) {
      if (!acc.hasOwnProperty(key)) continue;
      var e2 = acc[key], d = IDX.docs[+key];
      if (filterKind && d.k !== filterKind) continue;
      var cov = e2.m / ts.length;
      var sc = e2.s * (0.55 + 0.45 * cov);
      if (e2.f) sc *= 2.0;
      if (e2.t === ts.length) sc *= 1.6;
      else if (e2.t > 1) sc *= (1 + 0.7 * (e2.t - 1));
      if (d.k === 's') sc *= 1.25;
      else if (d.k === 'c') {
        var qt = String(bank()[d.r].q || '');
        if (/\u061F$/.test(qt.trim())) sc *= 1.15;
        if (/^(أكمل|اكمل|أي آية تدل|اي ايه تدل|ضع|رتب|اختر)/.test(qt)) sc *= 0.55;
      }
      if (qn.length > 4 && d.t.indexOf(qn) >= 0) sc *= 2.2;
      out.push({ id: +key, s: sc, m: e2.m, c: cov });
    }
    out.sort(function (x, y) { return y.s - x.s; });
    if (ts.length > 1) {
      var top = out.slice(0, 300), i2, j2;
      for (i2 = 0; i2 < top.length; i2++) {
        var dt = IDX.docs[top[i2].id].t;
        for (j2 = 0; j2 + 1 < ts.length; j2++) {
          if (dt.indexOf(ts[j2] + ' ' + ts[j2 + 1]) >= 0) { top[i2].s *= 1.8; break; }
        }
      }
      top.sort(function (x, y) { return y.s - x.s; });
      out = top.concat(out.slice(300));
    }
    return { ts: ts, res: out };
  }
  function label(d) {
    if (d.k === 'c') { var c = bank()[d.r]; return 'بطاقة' + (c && c.sec ? ' — ' + c.sec[1] : ''); }
    if (d.k === 's') return 'سؤال وجواب قصير';
    if (d.k === 'q') return 'قصة من قصص الأنبياء';
    if (d.k === 'a') return 'أسماء الله الحسنى';
    return 'ذكر';
  }
  function docTitle(d) {
    if (d.k === 'c') { var c = bank()[d.r]; return c ? c.q : ''; }
    if (d.k === 's') return d.q;
    if (d.k === 'q') return (W.QASAS || [])[d.r] ? W.QASAS[d.r].title : '';
    if (d.k === 'a') return (W.ASMA || [])[d.r] ? W.ASMA[d.r].name : '';
    return (W.ADHKAR || [])[d.r] ? (W.ADHKAR[d.r].g || '') : '';
  }
  function docBody(d) {
    if (d.k === 'c') { var c = bank()[d.r]; return c ? c.a : ''; }
    if (d.k === 's') return d.a;
    if (d.k === 'q') { var s = (W.QASAS || [])[d.r]; return s ? String(s.body || '').slice(0, 400) : ''; }
    if (d.k === 'a') { var x = (W.ASMA || [])[d.r]; return x ? (x.meaning || '') : ''; }
    return (W.ADHKAR || [])[d.r] ? String(W.ADHKAR[d.r].t || '').slice(0, 200) : '';
  }
  function docCard(d) {
    var box = el('<div class="ftcard"><div class="ftq">' + esc(docTitle(d)) + '</div><div class="fta">' + esc(docBody(d)) + '</div><div class="o4type">' + esc(label(d)) + '</div></div>');
    return box;
  }

  /* ---------- ١) ملف شخص أو موضوع ---------- */
  var ENT = null;
  var GENERIC = { 'قصص': 1, 'تفاصيل واخبار': 1, 'احاديث واثار': 1, 'حياته وقصصه': 1, 'حياته ودعوته': 1, 'اسئله': 1, 'تفاصيل': 1, 'نشاته': 1, 'وفاته': 1, 'معجزاته': 1, 'دعوته': 1 };
  function entities() {
    if (ENT) return ENT;
    var by = countBySec(), P = (W.SECMETA && W.SECMETA.p) || [], out = [], seen = {};
    P.forEach(function (x) {
      var n = String(x[1] || '').trim();
      if (!n) return;
      var cnt = by[String(x[0])] || 0;
      if (!cnt) return;
      if (/فهرس|خريطة|جدول|قايمة|قائمة/.test(n)) return;
      var clean = n.replace(/^باب\s+/, '').replace(/^كتاب\s+/, '').trim();
      if (clean.split(/\s+/).length > 4) return;
      if (GENERIC[norm(clean)]) return;
      var k = norm(clean);
      if (seen[k]) { seen[k].secs.push(String(x[0])); seen[k].n += cnt; return; }
      seen[k] = { name: clean, secs: [String(x[0])], n: cnt, kind: 'topic' };
      out.push(seen[k]);
    });
    var G = W.SECGROUPS || {};
    Object.keys(G).forEach(function (kk) {
      (G[kk] || []).forEach(function (g) {
        var nm = String(g[0] || '').trim();
        if (!nm) return;
        var key = norm(nm), cnt = 0;
        (g[1] || []).forEach(function (id) { cnt += by[String(id)] || 0; });
        if (seen[key]) { seen[key].kind = 'group'; seen[key].secs = seen[key].secs.concat((g[1] || []).map(String)); return; }
        seen[key] = { name: nm, secs: (g[1] || []).map(String), n: cnt, kind: 'group' };
        out.push(seen[key]);
      });
    });
    (W.QASAS || []).forEach(function (s) {
      var nm = String(s.title || '').split(' \u2014 ')[0].replace(' عليه السلام', '').replace(' \uFDFA', '').trim();
      if (!nm) return;
      var key = norm(nm);
      if (seen[key]) { seen[key].kind = 'prophet'; return; }
      seen[key] = { name: nm, secs: [], n: 0, kind: 'prophet' };
      out.push(seen[key]);
    });
    out.sort(function (a, b) {
      var pa = a.kind === 'group' ? 2 : (a.kind === 'prophet' ? 1 : 0);
      var pb = b.kind === 'group' ? 2 : (b.kind === 'prophet' ? 1 : 0);
      if (pa !== pb) return pb - pa;
      return b.n - a.n;
    });
    ENT = out;
    return ENT;
  }
  function secsMatching(nm) {
    var P = (W.SECMETA && W.SECMETA.p) || [], by = countBySec(), out = [];
    P.forEach(function (x) {
      var n = String(x[1] || '');
      if (!n || norm(n).indexOf(nm) < 0) return;
      out.push({ id: String(x[0]), name: n, n: by[String(x[0])] || 0 });
    });
    out.sort(function (a, b) { return b.n - a.n; });
    return out;
  }
  function storyFor(name) {
    var nm = norm(name), Q = W.QASAS || [];
    for (var i = 0; i < Q.length; i++) {
      if (norm(Q[i].title).indexOf(nm) >= 0) return Q[i];
    }
    return null;
  }
  function sectionCards(sid, name) {
    var b = bank(), out = [];
    for (var i = 0; i < b.length; i++) {
      if (b[i].sec && String(b[i].sec[0]) === String(sid)) out.push(b[i]);
    }
    ov(name, function (v) {
      v.appendChild(pill(ar(out.length) + ' بطاقة في القسم'));
      if (!out.length) { v.appendChild(hint('القسم ده مفيهوش بطاقات محمّلة في النسخة دي.')); return; }
      var i2 = 0;
      function more() {
        var end = Math.min(out.length, i2 + 30);
        for (; i2 < end; i2++) v.appendChild(cardView(out[i2]));
        if (i2 < out.length) {
          var b2 = btn('المزيد (' + ar(out.length - i2) + ' فاضل)', true);
          b2.onclick = function () { b2.parentNode.removeChild(b2); more(); };
          v.appendChild(b2);
        }
      }
      more();
    });
  }
  function entityPage(name) {
    var nm = norm(name);
    var secs = secsMatching(nm).filter(function (x) { return x.n > 0; }), st = storyFor(name);
    var rec = store('file.recent', []);
    if (typeof rec !== 'object' || !rec || !rec.length) rec = [];
    rec = rec.filter(function (x) { return norm(x) !== nm; });
    rec.unshift(name);
    save('file.recent', rec.slice(0, 8));

    var page = ov('ملف: ' + name, function (v) {
      v.appendChild(pill('ملف واحد لكل اللي في التطبيق عن «' + name + '»'));
      v.appendChild(hint('الصفحة دي بتجمع: الأقسام اللي فيها الاسم، والبطاقات اللي بتتكلم عنه، وقصته لو موجودة، والأسئلة القصيرة. كلها من محتوى التطبيق، من غير نت.'));
      var cardsBox = el('<div></div>');
      var countsBox = el('<div></div>');

      if (secs.length) {
        v.appendChild(head('أقسام فيها «' + name + '» (' + ar(secs.length) + ')'));
        var list = el('<div></div>');
        secs.slice(0, 40).forEach(function (s) {
          list.appendChild(row(s.name, ar(s.n) + ' بطاقة', function () { sectionCards(s.id, s.name); }));
        });
        v.appendChild(list);
        if (secs.length > 40) v.appendChild(hint('فيه ' + ar(secs.length - 40) + ' قسم كمان بنفس الاسم.'));
      }

      if (st) {
        v.appendChild(head('قصته'));
        var sb = btn('اقرأ القصة كاملة: ' + st.title.split(' \u2014 ')[0]);
        sb.onclick = function () {
          ov(st.title, function (v2) {
            v2.appendChild(pill('من قصص الأنبياء داخل التطبيق'));
            v2.appendChild(el('<div class="o4story">' + esc(st.body) + '</div>'));
          });
        };
        v.appendChild(sb);
      }

      v.appendChild(head('بطاقات بتتكلم عن «' + name + '»'));
      v.appendChild(countsBox);
      v.appendChild(cardsBox);
      var loadHint = hint('بنجهّز البحث في محتوى التطبيق…');
      cardsBox.appendChild(loadHint);

      idxReady(function () {
        if (!alive(page.ov)) return;
        var ts = toks(name), ids = null, i, j;
        for (i = 0; i < ts.length; i++) {
          var p = IDX.post[ts[i]];
          var set = {};
          if (p) for (j = 0; j < p.d.length; j++) set[p.d[j]] = 1;
          if (ids === null) { ids = set; }
          else { var n2 = {}; for (var k in ids) if (ids.hasOwnProperty(k) && set[k]) n2[k] = 1; ids = n2; }
        }
        var cards = [], shortHits = [];
        for (var key in ids) {
          if (!ids.hasOwnProperty(key)) continue;
          var d = IDX.docs[+key];
          if (d.k === 'c') cards.push(d.r);
          else if (d.k === 's') shortHits.push(d);
        }
        cards.sort(function (a, b) { var A = norm(bank()[a].q), B = norm(bank()[b].q); return (B.indexOf(nm) >= 0 ? 1 : 0) - (A.indexOf(nm) >= 0 ? 1 : 0); });
        if (loadHint.parentNode) loadHint.parentNode.removeChild(loadHint);
        countsBox.appendChild(pill(ar(cards.length) + ' بطاقة · ' + ar(shortHits.length) + ' سؤال وجواب قصير · ' + ar(secs.length) + ' قسم'));
        if (!cards.length) cardsBox.appendChild(hint('مفيش بطاقات فيها الاسم ده. جرّب اسم تاني أو كلمة أقصر.'));
        var ci = 0;
        function moreCards() {
          var end = Math.min(cards.length, ci + 25);
          for (; ci < end; ci++) {
            var c = bank()[cards[ci]];
            var box = cardView(c);
            (function (cc) {
              var op = btn('افتح البطاقة لوحدها', true);
              op.onclick = function () { ov('بطاقة', function (v3) { v3.appendChild(cardView(cc)); }); };
              box.appendChild(op);
            })(c);
            cardsBox.appendChild(box);
          }
          if (ci < cards.length) {
            var mb = btn('المزيد (' + ar(cards.length - ci) + ' فاضل)', true);
            mb.onclick = function () { mb.parentNode.removeChild(mb); moreCards(); };
            cardsBox.appendChild(mb);
          }
        }
        moreCards();
        if (shortHits.length) {
          v.appendChild(head('أسئلة قصيرة عن «' + name + '» (' + ar(shortHits.length) + ')'));
          shortHits.slice(0, 15).forEach(function (d) { v.appendChild(docCard(d)); });
        }
      });
    });
  }

  function waitBank(fn) {
    var n = 0;
    (function tick() {
      if (bank().length || n > 60) { try { fn(); } catch (e) {} return; }
      n++;
      setTimeout(tick, 250);
    })();
  }

  FE.push({ key: 'off4file', title: 'ملف شخص أو موضوع', sub: 'كل اللي عن خديجة أو الصبر في صفحة واحدة', run: function () {
    ov('ملف شخص أو موضوع', function (v) {
      v.appendChild(hint('اكتب اسم شخص أو موضوع (خديجة، أبو بكر، الصبر، الزكاة…) وهتلاقي صفحة واحدة فيها كل اللي في التطبيق عنه: أقسامه وبطاقاته وقصته وأسئلته.'));
      var inp = el('<input class="o4in" type="search" placeholder="اكتب اسم أو موضوع…" />');
      v.appendChild(inp);
      var chips = el('<div class="o4chips"></div>');
      var recent = store('file.recent', []);
      if (recent && recent.length) {
        recent.slice(0, 6).forEach(function (nm) {
          var c = el('<button class="o4chip">' + esc(nm) + '</button>');
          c.onclick = function () { entityPage(nm); };
          chips.appendChild(c);
        });
        v.appendChild(hint('آخر اللي فتحته:'));
        v.appendChild(chips);
      }
      var out = el('<div></div>');
      v.appendChild(out);
      out.appendChild(hint('بنجهّز قايمة الأشخاص والمواضيع…'));
      waitBank(function () {
        var all = entities();
        function draw() {
          out.innerHTML = '';
          var q = inp.value.trim(), nm = norm(q);
          if (q.length >= 2) {
            var ob = btn('افتح ملف «' + q + '»', false);
            ob.onclick = function () { entityPage(q); };
            out.appendChild(ob);
          }
          var list = nm ? all.filter(function (x) { return norm(x.name).indexOf(nm) >= 0; }) : all;
          out.appendChild(hint(ar(list.length) + ' ملف جاهز. دوس على أي واحد.' + (nm ? '' : ' الأكبر محتوى فوق.')));
          if (!list.length) { out.appendChild(hint('مفيش اسم مطابق في القايمة. اكتب الاسم في الخانة فوق واضغط «افتح ملف».')); return; }
          list.slice(0, 80).forEach(function (x) {
            var sub = x.n ? ar(x.n) + ' بطاقة في أقسامه' : (x.kind === 'prophet' ? 'نبي' : '');
            out.appendChild(row(x.name, sub, function () { entityPage(x.name); }));
          });
          if (list.length > 80) out.appendChild(hint('فيه ' + ar(list.length - 80) + ' ملف كمان — اكتب أول حروف الاسم في الخانة فوق.'));
        }
        inp.oninput = draw;
        draw();
      });
    });
  } });

  /* ---------- ٢) أسبوع مع نبي ---------- */
  function prophets() {
    return (W.QASAS || []).map(function (s) {
      var t = String(s.title || '');
      var nm = t.split(' \u2014 ')[0].replace(' عليه السلام', '').replace(' \uFDFA', '').trim();
      return { name: nm, title: t, body: String(s.body || '') };
    }).filter(function (p) { return p.name; });
  }
  function points(body) {
    var ps = String(body || '').split(/\n{2,}/).map(function (x) { return x.replace(/\s+/g, ' ').trim(); }).filter(function (x) { return x.length > 25 && !/^(والدرس|الدرس)\s*:/.test(x); });
    var out = [];
    for (var i = 0; i < ps.length && out.length < 3; i++) {
      var t = ps[i];
      if (t.length > 240) {
        var cut = t.slice(0, 240);
        var sp = cut.lastIndexOf(' ');
        t = (sp > 120 ? cut.slice(0, sp) : cut) + '…';
      }
      out.push(t);
    }
    return out;
  }
  function weekState() {
    var s = store('week', null);
    if (!s || typeof s !== 'object' || !s.start || !s.done) { s = { start: iso(new Date()), w: 0, done: {} }; save('week', s); }
    return s;
  }
  function weekDay() { var s = weekState(); var d = daysBetween(s.start, iso(new Date())); if (d < 0) d = 0; return d % 7; }

  var NQ = null, NQ_RUN = 0, NQ_WAIT = [];
  function nqReady(cb) {
    if (NQ) { try { cb(NQ); } catch (e) {} return; }
    NQ_WAIT.push(cb);
    if (NQ_RUN) return;
    NQ_RUN = 1;
    var B = bank(), i = 0, arr = [];
    function chunk() {
      var end = Math.min(B.length, i + 3000);
      for (; i < end; i++) arr.push(norm(B[i].q));
      if (i < B.length) { setTimeout(chunk, 0); return; }
      NQ = arr;
      var w = NQ_WAIT; NQ_WAIT = [];
      for (var x = 0; x < w.length; x++) { try { w[x](NQ); } catch (e) {} }
    }
    chunk();
  }
  function qFor(name, seed) {
    var B = bank(), nm = norm(name), out = [];
    if (!NQ) return null;
    for (var i = 0; i < B.length; i++) {
      var qn = NQ[i];
      if (qn.indexOf(nm) < 0) continue;
      var q = String(B[i].q || ''), a = String(B[i].a || '');
      if (q.length < 18 || q.length > 150 || a.length < 2 || a.length > 110) continue;
      if (!/\u061F/.test(q)) continue;
      var sc = 0;
      if (qn.indexOf(nm) < 40) sc += 3;
      if (nm.length >= 4 && qn.indexOf(nm) >= 0) sc += 1;
      if (/^(من|مين|اي|كم|ما|هل|كيف|لماذا|اين|متى)/.test(qn)) sc += 2;
      var meta = norm(String(B[i].src || '') + ' ' + String(B[i].topic || '') + ' ' + String(B[i].sec ? B[i].sec[1] : ''));
      if (meta.indexOf(nm) >= 0) sc += 2;
      if (/قصص|نبي|انبياء/.test(meta)) sc += 1;
      if (sc >= 3) out.push({ c: B[i], sc: sc });
    }
    if (!out.length) return null;
    out.sort(function (x, y) { return y.sc - x.sc; });
    var top = out.slice(0, 12);
    return top[Math.abs(seed) % top.length].c;
  }

  function dayPage(day) {
    var s = weekState(), P = prophets(), p = P[(s.w * 7 + day) % P.length];
    ov('اليوم ' + ar(day + 1) + ' — ' + p.name, function (v) {
      v.appendChild(pill('أسبوع مع نبي · الأسبوع ' + ar(s.w + 1) + ' · اليوم ' + ar(day + 1)));
      v.appendChild(el('<div class="ftcard"><div class="ftq">' + esc(p.title) + '</div></div>'));
      v.appendChild(head('٣ نقاط من قصته'));
      var pts = points(p.body);
      if (!pts.length) v.appendChild(hint('القصة موجودة بس مش مقسومة لنقاط في النسخة دي.'));
      pts.forEach(function (t, i) { v.appendChild(el('<div class="o4pt"><b>' + ar(i + 1) + '.</b> ' + esc(t) + '</div>')); });
      var sb = btn('اقرأ القصة كاملة', true);
      sb.onclick = function () {
        ov(p.title, function (v2) {
          v2.appendChild(pill('من قصص الأنبياء داخل التطبيق'));
          v2.appendChild(el('<div class="o4story">' + esc(p.body) + '</div>'));
        });
      };
      v.appendChild(sb);
      v.appendChild(head('سؤال اليوم'));
      var qb = el('<div class="o4qa">بنجهّز سؤال من بطاقات التطبيق…</div>');
      v.appendChild(qb);
      nqReady(function () {
        if (!alive(qb)) return;
        var c = qFor(p.name, s.w * 7 + day);
        qb.innerHTML = '';
        if (!c) {
          qb.innerHTML = '<b>سؤال من غير بطاقة:</b><br>من غير ما تبص، احكي ٣ أحداث من قصة ' + esc(p.name) + '.<br><span class="o4type">الإجابة هي النقاط اللي فوق.</span>';
          return;
        }
        qb.innerHTML = '<b>' + esc(c.q) + '</b>';
        var rb = btn('شوف الإجابة', true);
        rb.onclick = function () {
          rb.parentNode.removeChild(rb);
          qb.innerHTML += '<div style="margin-top:8px;color:#7ee0b8">' + esc(c.a) + '</div><div class="o4type">' + esc(c.src || (c.sec ? c.sec[1] : '') || 'من بطاقات التطبيق') + '</div>';
        };
        qb.appendChild(rb);
      });
      v.appendChild(head('خلّصت اليوم؟'));
      var key = s.w + '-' + day;
      var db = btn(s.done[key] ? 'اليوم ده متسجّل ✔' : 'خلّصت اليوم ✔');
      db.onclick = function () {
        var st = weekState();
        st.done[key] = 1;
        save('week', st);
        db.textContent = 'اتسجّل ✔';
        v.appendChild(hint('تمام. ' + (day < 6 ? 'اليوم الجاي: ' + prophets()[(st.w * 7 + day + 1) % prophets().length].name : 'خلّصت الأسبوع، تقدر تبدأ أسبوع جديد.')));
      };
      v.appendChild(db);
    });
  }

  FE.push({ key: 'off4week', title: 'أسبوع مع نبي', sub: '٧ أيام · كل يوم نبي وقصته وسؤال', run: function () {
    ov('أسبوع مع نبي', function (v) {
      v.appendChild(hint('مسار ٧ أيام: كل يوم نبي واحد — قصته كاملة من قصص الأنبياء، و٣ نقاط منها، وسؤال من بطاقات التطبيق. كله أوفلاين.'));
      v.appendChild(hint('بنجهّز المسار…'));
      waitBank(function () {
        var P = prophets(), s = weekState();
        if (!P.length) { v.appendChild(hint('قصص الأنبياء مش محمّلة في النسخة دي.')); return; }
        var today = weekDay();
        var doneN = 0;
        for (var i = 0; i < 7; i++) if (s.done[s.w + '-' + i]) doneN++;
        v.appendChild(pill('الأسبوع ' + ar(s.w + 1) + ' · بدأ ' + s.start));
        v.appendChild(el('<div class="o4bar"><i style="width:' + Math.round(doneN * 100 / 7) + '%"></i></div>'));
        v.appendChild(hint('خلصت ' + ar(doneN) + ' من ٧ أيام.'));
        for (var d = 0; d < 7; d++) {
          var p = P[(s.w * 7 + d) % P.length];
          var done = s.done[s.w + '-' + d];
          var r = el('<div role="button" tabindex="0" class="ftrow"><div class="o4day"><div><b>اليوم ' + ar(d + 1) + '</b> · ' + esc(p.name) + (d === today ? ' <span class="o4type">(النهاردة)</span>' : '') + '</div><div class="' + (done ? 'o4done' : 'c') + '">' + (done ? '✔' : '\u203A') + '</div></div></div>');
          (function (dd) { r.onclick = function () { dayPage(dd); }; r.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } }; })(d);
          v.appendChild(r);
        }
        var nb = btn('ابدأ أسبوع جديد', true);
        var armed = 0;
        nb.onclick = function () {
          if (!armed) { armed = 1; nb.textContent = 'متأكد؟ هتبدأ من الأول والنبيات تتغيّر'; return; }
          var st = weekState();
          st.w = st.w + 1;
          st.start = iso(new Date());
          st.done = {};
          save('week', st);
          closeAll();
          W.__FT_OPEN('off4week');
        };
        v.appendChild(nb);
        v.appendChild(hint('تقدّمك محفوظ على الجهاز تحت feat.offline4، ومش بيتأثر بأي تحديث للمحتوى.'));
      });
    });
  } });

  /* ---------- ٣) سؤال بالعامية ---------- */
  function askRender(out, q) {
    out.innerHTML = '';
    var ts = toks(q);
    if (!ts.length) { out.appendChild(hint('اكتب سؤال فيه كلمة واضحة (زي: صلاة، زكاة، خديجة، صبر).')); return; }
    var hist = store('ask.hist', []);
    if (!hist || !hist.length) hist = [];
    hist = hist.filter(function (x) { return x !== q; });
    hist.unshift(q);
    save('ask.hist', hist.slice(0, 8));

    if (!IDX) {
      var ph = hint('بنجهّز الفهرس (' + ar(IDX_PCT) + '%)…');
      out.appendChild(ph);
      var t = setInterval(function () {
        if (!alive(ph)) { clearInterval(t); return; }
        ph.textContent = 'بنجهّز الفهرس (' + ar(IDX_PCT) + '%)…';
      }, 250);
      idxReady(function () {
        clearInterval(t);
        if (alive(out)) askRender(out, q);
      });
      return;
    }
    var r = rank(q);
    out.appendChild(pill('فهمت من سؤالك: ' + r.ts.join(' · ')));
    if (!r.res.length) {
      out.appendChild(el('<div class="ftcard"><div class="ftq">مالقيتش حاجة في التطبيق عن السؤال ده</div><div class="fta">مش هخترع إجابة. جرّب كلمة أقصر، أو اسم نبي، أو موضوع زي: صلاة، زكاة، صبر، جنة، ملك الموت.</div></div>'));
      return;
    }
    var best = IDX.docs[r.res[0].id];
    var box = el('<div class="ftcard"><div class="ftq">' + esc(docTitle(best)) + '</div><div class="fta">' + esc(docBody(best)) + '</div><div class="o4type">' + esc(label(best)) + '</div></div>');
    out.appendChild(head('أقرب بطاقة فيها كلمات سؤالك'));
    if (r.res[0].m < r.ts.length) out.appendChild(hint('مفيش بطاقة فيها كل كلمات سؤالك، فدي أقرب واحدة. جرّب كلمة واحدة أوضح.'));
    out.appendChild(box);
    var others = r.res.slice(1, 8);
    if (others.length) {
      out.appendChild(head('نتايج تانية (' + ar(r.res.length - 1) + ')'));
      others.forEach(function (x) { out.appendChild(docCard(IDX.docs[x.id])); });
    }
    out.appendChild(hint('النتايج دي بطاقات من محتوى التطبيق نفسه فيها كلمات سؤالك — مش فتوى ومش اختراع، وفيها المصدر جوه كل بطاقة.'));
  }

  FE.push({ key: 'off4ask', title: 'سؤال بالعامية', sub: 'اسأل بمصري وهيرد من محتوى التطبيق', run: function () {
    ov('سؤال بالعامية', function (v) {
      v.appendChild(hint('اكتب سؤالك بالمصري عادي (ازاي، ليه، مين، ايه). البحث بيشتغل على محتوى التطبيق نفسه، أوفلاين ١٠٠٪.'));
      var inp = el('<input class="o4in" type="search" placeholder="مثال: ازاي أصلي الفجر؟" />');
      v.appendChild(inp);
      var bar = el('<div class="o4two"></div>');
      var ab = btn('اسأل');
      bar.appendChild(ab);
      v.appendChild(bar);
      var hist = store('ask.hist', []);
      var chips = el('<div class="o4chips"></div>');
      var ex = ['ازاي اصلي الفجر؟', 'ايه حكم الزكاة؟', 'مين خديجة؟', 'ليه نصوم رمضان؟', 'ايه أول حاجة خلقها ربنا؟', 'مين ملك الموت؟'];
      (hist && hist.length ? hist.slice(0, 3) : []).concat(ex).forEach(function (q) {
        var c = el('<button class="o4chip">' + esc(q) + '</button>');
        c.onclick = function () { inp.value = q; go(); };
        chips.appendChild(c);
      });
      v.appendChild(chips);
      var out = el('<div></div>');
      v.appendChild(out);
      function go() {
        var q = inp.value.trim();
        if (!q) return;
        askRender(out, q);
      }
      ab.onclick = go;
      inp.onkeydown = function (e) { if (e.key === 'Enter') go(); };
      out.appendChild(hint('مثال: اكتب «ازاي أتوضى» أو «ايه جزاء الصبر» وهتشوف أقرب بطاقة من المحتوى.'));
    });
  } });

  /* أداة فحص داخلية (مش شاشة) */
  W.__OFF4 = { toks: toks, nq: nqReady, rank: function (q) { return IDX ? rank(q) : null; }, idx: function () { return IDX; }, entities: entities, qFor: qFor, state: function () { return { idx: !!IDX, pct: IDX_PCT, docs: IDX ? IDX.N : 0 }; } };
})();
