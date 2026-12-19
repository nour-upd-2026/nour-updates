/* feat_tajweedmushaf.js — مصحف التجويد الملون.
   ملف مستقل: مابيلمسش feat.js ولا app.js. بيتسجل في FEATURES بعد ما feat.js يجهز.
   النص من data/quran_text.js (QTEXT) بالرسم العثماني زي ما هو، والصفحات من data/mushaf_pages.js.
   التلوين بيتحسب من تشكيل النص نفسه (أداة تعليمية)، وشرح كل حكم من بطاقات التطبيق (cards_32).
   التخزين: feat.tajweedmushaf.* */
(function () {
  'use strict';
  var W = window;
  if (W.__FT_TAJWEEDMUSHAF__) return;
  W.__FT_TAJWEEDMUSHAF__ = 1;

  var ARD = '٠١٢٣٤٥٦٧٨٩';
  function ad(s) { return String(s).replace(/[0-9]/g, function (c) { return ARD.charAt(+c); }); }
  function ar(n) { try { return Number(n).toLocaleString('ar-EG'); } catch (e) { return String(n); } }
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function mk(h) { var d = document.createElement('div'); d.innerHTML = String(h).trim(); return d.firstChild; }
  function jget(k, d) { try { var v = W.localStorage.getItem('feat.' + k); return (v === null || v === undefined) ? d : JSON.parse(v); } catch (e) { return d; } }
  function jset(k, v) { try { W.localStorage.setItem('feat.' + k, JSON.stringify(v)); } catch (e) {} }

  /* ---------- ألوان الأحكام ---------- */
  var COL = {
    izhar: '#4dd0e1',
    idgham: '#ffd54a',
    iqlab: '#f06292',
    ikhfa: '#ba68c8',
    ikhfaShafawi: '#9575cd',
    idghamMut: '#ffb74d',
    ghunna: '#7ee0b8',
    qalqalah: '#64b5f6',
    madd: '#b0bec5',
    maddMuttasil: '#ffa726',
    maddMunfasil: '#ffcc80',
    maddLazim: '#e57373'
  };
  var NAME = {
    izhar: 'إظهار',
    idgham: 'إدغام',
    iqlab: 'إقلاب',
    ikhfa: 'إخفاء',
    ikhfaShafawi: 'إخفاء شفوي',
    idghamMut: 'إدغام متماثل',
    ghunna: 'غنة',
    qalqalah: 'قلقلة',
    madd: 'مد طبيعي',
    maddMuttasil: 'مد متصل',
    maddMunfasil: 'مد منفصل',
    maddLazim: 'مد لازم'
  };
  var ORDER = ['izhar', 'idgham', 'iqlab', 'ikhfa', 'ikhfaShafawi', 'idghamMut', 'ghunna', 'qalqalah', 'madd', 'maddMuttasil', 'maddMunfasil', 'maddLazim'];
  var CARDS = {
    izhar: ['الإظهار'],
    idgham: ['الإدغام'],
    iqlab: ['الإقلاب'],
    ikhfa: ['الإخفاء'],
    ikhfaShafawi: ['الإخفاء الشفوي'],
    idghamMut: ['الإدغام المتماثل'],
    ghunna: ['الغنة'],
    qalqalah: ['القلقلة'],
    madd: ['المد الطبيعي'],
    maddMuttasil: ['المد المتصل والمنفصل'],
    maddMunfasil: ['المد المتصل والمنفصل'],
    maddLazim: ['المد اللازم']
  };

  /* ---------- تفكيك النص العثماني ---------- */
  var F = 0x64E, DM = 0x64F, KS = 0x650, SK = 0x652, SH = 0x651;
  var TF = 0x64B, TD = 0x64C, TK = 0x64D, SUPALEF = 0x670, SMALLMEEM = 0x6E2, WASLA = 0x671, MADDAH = 0x653;
  var THROAT = '\u0621\u0647\u0639\u062D\u063A\u062E';
  var IDGHAM = '\u064A\u0631\u0645\u0644\u0648\u0646';
  var QALQ = '\u0642\u0637\u0628\u062C\u062F';
  var HAMZA = '\u0621\u0623\u0625\u0624\u0626';
  var SILENT_MADD = '\u0627\u0649\u0648';

  function isMark(c) {
    var u = c.charCodeAt(0);
    return (u >= 0x0610 && u <= 0x061A) || (u >= 0x064B && u <= 0x065F) || u === 0x0670 || (u >= 0x06D6 && u <= 0x06ED) || u === 0x0640;
  }
  function isBase(c) {
    var u = c.charCodeAt(0);
    return (u >= 0x0621 && u <= 0x063A) || (u >= 0x0641 && u <= 0x064A) || (u >= 0x0671 && u <= 0x0673) || u === 0x0675;
  }
  function hasM(cl, u) { return cl.m.indexOf(String.fromCharCode(u)) >= 0; }
  function vowelOf(cl) {
    if (hasM(cl, F)) return 'a';
    if (hasM(cl, DM)) return 'u';
    if (hasM(cl, KS)) return 'i';
    return '';
  }
  function isTanween(cl) { return hasM(cl, TF) || hasM(cl, TD) || hasM(cl, TK); }
  function isSilentMadd(cl) { return SILENT_MADD.indexOf(cl.b) >= 0 && !vowelOf(cl) && !isTanween(cl); }
  function isSilentMark(cl) { return hasM(cl, 0x6DF) || hasM(cl, 0x6E0); }

  function clustersOf(word) {
    var out = [], i = 0, c, cl;
    while (i < word.length) {
      c = word.charAt(i);
      if (!isBase(c)) {
        if (out.length) out[out.length - 1].m += c;
        else out.push({ b: '', m: c });
        i++;
        continue;
      }
      cl = { b: c, m: '' };
      i++;
      while (i < word.length && isMark(word.charAt(i))) { cl.m += word.charAt(i); i++; }
      out.push(cl);
    }
    return out;
  }

  /* الحرف المشدد في أول الكلمة في الرسم العثماني علامة إدغام النون الساكنة أو التنوين قبلها */
  function classifyNext(base) {
    if (THROAT.indexOf(base) >= 0) return 'izhar';
    if (IDGHAM.indexOf(base) >= 0 || base === '\u0649') return 'idgham';
    if (base === '\u0628') return 'iqlab';
    return 'ikhfa';
  }

  function segmentsOf(text) {
    var words = String(text || '').split(' '), Wl = [], wi, ci, out = [];
    for (wi = 0; wi < words.length; wi++) Wl.push(clustersOf(words[wi]));

    function push(t, r) {
      if (!t) return;
      if (out.length && out[out.length - 1].r === r) out[out.length - 1].t += t;
      else out.push({ t: t, r: r });
    }
    /* الحرف المنطوق اللي بعد الكلمة رقم wi (بيتخطى علامات الوقف والألف الوصل وحروف المد الساكنة) */
    function nextWordLetter(wi2) {
      var k, w2, arr, c2;
      for (w2 = wi2; w2 < Wl.length; w2++) {
        arr = Wl[w2];
        for (k = 0; k < arr.length; k++) {
          c2 = arr[k];
          if (!c2.b) continue;
          if (c2.b === String.fromCharCode(WASLA)) continue;
          if (isSilentMark(c2)) continue;
          if (w2 > wi2 && isSilentMadd(c2)) continue;
          return c2;
        }
      }
      return null;
    }
    function nextLetter(cls, ci, wi2) {
      var k = ci + 1;
      while (k < cls.length) {
        if (!cls[k].b || isSilentMadd(cls[k]) || isSilentMark(cls[k])) { k++; continue; }
        return cls[k];
      }
      return nextWordLetter(wi2 + 1);
    }

    for (wi = 0; wi < Wl.length; wi++) {
      var cls = Wl[wi];
      for (ci = 0; ci < cls.length; ci++) {
        var cl = cls[ci], rule = null, base = cl.b;
        var lastInWord = (ci === cls.length - 1);
        var prev = ci > 0 ? cls[ci - 1] : null;
        if (isSilentMark(cl)) { push(cl.b + cl.m, null); if (lastInWord && wi < Wl.length - 1) push(' ', null); continue; }
        var nx = nextLetter(cls, ci, wi);
        var nxSameWord = false, kk;
        for (kk = ci + 1; kk < cls.length; kk++) { if (cls[kk].b && !isSilentMadd(cls[kk])) { nxSameWord = true; break; } }

        /* إقلاب: علامة الميم الصغيرة فوق النون */
        if (base === '\u0646' && hasM(cl, SMALLMEEM)) rule = 'iqlab';

        /* الإدغام: شدة على أول حرف من الكلمة */
        if (!rule && hasM(cl, SH) && ci === 0 && wi > 0 && IDGHAM.indexOf(base) >= 0) {
          var pw = Wl[wi - 1], plast = pw && pw.length ? pw[pw.length - 1] : null;
          rule = (plast && plast.b === '\u0645' && !vowelOf(plast)) ? 'idghamMut' : 'idgham';
        }

        /* غنة: نون أو ميم مشددة في وسط الكلمة */
        if (!rule && hasM(cl, SH) && (base === '\u0646' || base === '\u0645') && !(ci === 0 && wi > 0)) rule = 'ghunna';

        /* نون ساكنة أو تنوين + الحرف اللي بعدها */
        if (!rule && base === '\u0646' && !vowelOf(cl) && !isTanween(cl) && !hasM(cl, SH) && nx) rule = classifyNext(nx.b);
        if (!rule && isTanween(cl) && nx) rule = classifyNext(nx.b);

        /* ميم ساكنة */
        if (!rule && base === '\u0645' && !vowelOf(cl) && !isTanween(cl) && !hasM(cl, SH) && nx) {
          if (nx.b === '\u0628') rule = 'ikhfaShafawi';
          else if (nx.b === '\u0645') rule = 'idghamMut';
        }

        /* قلقلة */
        if (!rule && QALQ.indexOf(base) >= 0 && (hasM(cl, SK) || (lastInWord && !vowelOf(cl) && !isTanween(cl) && !hasM(cl, SH)))) rule = 'qalqalah';

        /* مد */
        if (!rule) {
          var isMadd = false;
          var canMadd = !vowelOf(cl) && !hasM(cl, SH);
          if (hasM(cl, SUPALEF) && !hasM(cl, SH)) isMadd = true;
          else if (canMadd && base === '\u0627' && prev && vowelOf(prev) === 'a') isMadd = true;
          else if (canMadd && base === '\u0648' && prev && vowelOf(prev) === 'u') isMadd = true;
          else if (canMadd && base === '\u064A' && prev && vowelOf(prev) === 'i') isMadd = true;
          else if (canMadd && base === '\u0649' && prev && (vowelOf(prev) === 'i' || vowelOf(prev) === 'a')) isMadd = true;
          if (isMadd) {
            rule = 'madd';
            if (nx) {
              var isHamza = HAMZA.indexOf(nx.b) >= 0 || (nx.b === '\u0627' && hasM(nx, MADDAH));
              if (isHamza) rule = nxSameWord ? 'maddMuttasil' : 'maddMunfasil';
              else if (nxSameWord && (hasM(nx, SK) || hasM(nx, SH))) rule = 'maddLazim';
            }
          }
        }

        push(cl.b + cl.m, rule);
        if (lastInWord && wi < Wl.length - 1) push(' ', null);
      }
    }
    return out;
  }

  /* ---------- بطاقات الشرح من محتوى التطبيق ---------- */
  var SECID = { rules: [5355, 5356, 5357] };
  function secCards(ids) {
    var K = W.MCQ_K || {}, S = W.SECTIONS || {}, M = (W.SECMETA && W.SECMETA.p) || [];
    var kind = 'cards_32', o = K[kind], sk = S[kind];
    if (!o || !o.s || !o.r || !sk || !sk.length) return null;
    var want = {}, i, out = [];
    for (i = 0; i < ids.length; i++) want[ids[i]] = 1;
    for (i = 0; i < o.r.length; i++) {
      var sid = sk[i * 2 + 1];
      if (!want[sid]) continue;
      var r = o.r[i];
      out.push({
        sec: sid,
        q: o.s[r[1]],
        a: o.s[r[2]],
        det: (r.length > 7 && r[7] >= 0) ? o.s[r[7]] : ''
      });
    }
    return out;
  }
  function ensureCards(cb) {
    if (W.MCQ_K && W.MCQ_K['cards_32'] && W.SECTIONS && W.SECTIONS['cards_32']) return cb(true);
    var sc = document.createElement('script');
    sc.src = 'data/q/cards_32.js';
    sc.onload = function () { cb(true); };
    sc.onerror = function () { cb(false); };
    document.body.appendChild(sc);
  }

  /* ---------- إطار الشاشة ---------- */
  function shell(title, rootFn) {
    var ov = mk('<div class="ftov"></div>');
    var bar = mk('<div class="ftbar"><button class="ftback" aria-label="رجوع">\u2039</button><div class="fttitle">' + esc(title) + '</div><button class="ftx" aria-label="قفل">\u00D7</button></div>');
    var body = mk('<div class="ftbody"></div>');
    ov.appendChild(bar); ov.appendChild(body);
    document.body.appendChild(ov);
    var stack = [], cur = null;
    function draw(fn, t, push) {
      if (push !== false && cur) stack.push(cur);
      cur = { fn: fn, t: t };
      bar.querySelector('.fttitle').textContent = t;
      body.innerHTML = '';
      try { fn(body); } catch (e) { body.appendChild(mk('<div class="fthint">حصل خطأ في الشاشة: ' + esc(e.message) + '</div>')); }
      body.scrollTop = 0;
    }
    function back() {
      if (stack.length) { var p = stack.pop(); draw(p.fn, p.t, false); }
      else if (ov.parentNode) ov.parentNode.removeChild(ov);
    }
    bar.querySelector('.ftback').onclick = back;
    bar.querySelector('.ftx').onclick = function () { if (ov.parentNode) ov.parentNode.removeChild(ov); };
    draw(rootFn, title, false);
    return { go: draw, back: back, ov: ov, body: body };
  }

  /* ---------- الشاشة ---------- */
  function pages() { return W.MUSHAF_PAGES || []; }
  function qtext(s, a) {
    var Q = W.QTEXT;
    if (!Q || !Q.s || !Q.s[s - 1]) return '';
    return Q.s[s - 1][a - 1] || '';
  }
  function suraName(n) { return (W.SURA_NAMES && W.SURA_NAMES[n - 1]) || ('سورة ' + ar(n)); }

  function ruleHtml(segs, showMadd) {
    var out = '', i;
    for (i = 0; i < segs.length; i++) {
      var s = segs[i];
      if (s.r && !(s.r === 'madd' && !showMadd)) {
        out += '<span class="tjw" data-rule="' + s.r + '" style="color:' + COL[s.r] + '">' + esc(s.t) + '</span>';
      } else out += esc(s.t);
    }
    return out;
  }

  function pageHtml(pg, showMadd) {
    var n = pg.n || [pg.s], out = '', i, a, s;
    for (i = 0; i < n.length; i++) {
      s = n[i];
      var start = (s === pg.s) ? pg.a : 1;
      var end = (s === pg.es) ? pg.ea : 9999;
      out += '<div class="ftsec" style="text-align:center;font-size:15px;margin:10px 0 6px">سورة ' + esc(suraName(s)) + '</div>';
      var Q = W.QTEXT;
      var count = (Q && Q.s && Q.s[s - 1]) ? Q.s[s - 1].length : 0;
      if (end > count) end = count;
      for (a = start; a <= end; a++) {
        out += '<span class="tjaya" data-s="' + s + '" data-a="' + a + '">' + ruleHtml(segmentsOf(qtext(s, a)), showMadd) +
          ' <span style="color:#25d08c;font-size:14px">\uFD3F' + ar(a) + '\uFD3E</span> </span>';
      }
    }
    return out;
  }

  function countsOf(pg, showMadd) {
    var n = pg.n || [pg.s], c = {}, i, a, s;
    for (i = 0; i < n.length; i++) {
      s = n[i];
      var start = (s === pg.s) ? pg.a : 1;
      var end = (s === pg.es) ? pg.ea : 9999;
      var Q = W.QTEXT, count = (Q && Q.s && Q.s[s - 1]) ? Q.s[s - 1].length : 0;
      if (end > count) end = count;
      for (a = start; a <= end; a++) {
        var segs = segmentsOf(qtext(s, a));
        for (var k = 0; k < segs.length; k++) {
          if (!segs[k].r) continue;
          if (segs[k].r === 'madd' && !showMadd) continue;
          c[segs[k].r] = (c[segs[k].r] || 0) + 1;
        }
      }
    }
    return c;
  }

  function run() {
    ensureCards(function () {});
    var P = pages();
    var cfg = jget('tajweedmushaf.cfg', { page: 1, madd: true }) || { page: 1, madd: true };
    if (cfg.page < 1 || cfg.page > (P.length || 1)) cfg.page = 1;
    if (typeof cfg.madd !== 'boolean') cfg.madd = true;
    var idx = cfg.page - 1;
    var api = shell('مصحف التجويد الملون', draw);

    function draw(v) {
      v.innerHTML = '';
      var PP = pages();
      if (!PP.length) { v.appendChild(mk('<div class="fthint">ملف صفحات المصحف مش متحمّل في النسخة دي.</div>')); return; }
      if (idx < 0) idx = 0;
      if (idx > PP.length - 1) idx = PP.length - 1;
      var pg = PP[idx];
      cfg.page = pg.p; jset('tajweedmushaf.cfg', cfg);

      var nav = mk('<div style="display:flex;gap:6px;align-items:center;margin:0 0 8px;flex-wrap:wrap"></div>');
      var prev = mk('<button class="ftbtn ghost">\u2039 السابقة</button>');
      var next = mk('<button class="ftbtn ghost">التالية \u203A</button>');
      var inp = mk('<input type="number" min="1" max="' + PP.length + '" value="' + pg.p + '" style="width:64px;text-align:center;padding:7px;border-radius:10px;border:1px solid #25d08c;background:#0f1a15;color:#7ee0b8">');
      var go = mk('<button class="ftbtn">افتح</button>');
      nav.appendChild(prev); nav.appendChild(inp); nav.appendChild(go); nav.appendChild(next);
      v.appendChild(nav);

      v.appendChild(mk('<div class="ftpill">صفحة ' + ar(pg.p) + ' من ' + ar(PP.length) + ' \u00B7 ' + esc(suraName(pg.s)) + ' ' + ar(pg.a) + ' \u2192 ' + esc(suraName(pg.es)) + ' ' + ar(pg.ea) + '</div>'));

      var ctl = mk('<div style="display:flex;gap:6px;flex-wrap:wrap;margin:2px 0 8px"></div>');
      var tg = mk('<button class="ftbtn ghost">' + (cfg.madd ? '\u2713 ' : '') + 'تلوين المد الطبيعي</button>');
      tg.onclick = function () { cfg.madd = !cfg.madd; jset('tajweedmushaf.cfg', cfg); draw(v); };
      ctl.appendChild(tg);
      var leg = mk('<button class="ftbtn ghost">دليل الأحكام</button>');
      leg.onclick = function () { api.go(legendScreen, 'دليل الأحكام'); };
      ctl.appendChild(leg);
      v.appendChild(ctl);

      var box = mk('<div class="ftcard" style="font-size:21px;line-height:2.3;text-align:right;word-spacing:1px"></div>');
      box.innerHTML = pageHtml(pg, cfg.madd);
      v.appendChild(box);

      var c = countsOf(pg, cfg.madd), chips = mk('<div style="display:flex;gap:6px;flex-wrap:wrap;margin:8px 0"></div>');
      var any = false, i, k, chip;
      for (i = 0; i < ORDER.length; i++) {
        k = ORDER[i];
        if (!c[k]) continue;
        any = true;
        chip = mk('<span class="ftpill" style="background:rgba(255,255,255,.06);color:' + COL[k] + ';cursor:pointer">' + NAME[k] + ' \u00B7 ' + ar(c[k]) + '</span>');
        (function (kk) { chip.onclick = function () { api.go(function (b) { explain(b, kk); }, NAME[kk]); }; })(k);
        chips.appendChild(chip);
      }
      if (any) {
        v.appendChild(mk('<div class="fthint">أحكام الصفحة \u2014 دوس على أي حكم تشوف شرحه من بطاقات التطبيق.</div>'));
        v.appendChild(chips);
      }
      v.appendChild(mk('<div class="fthint">النص بالرسم العثماني زي ما هو في ملف القرآن. التلوين مستخرج من تشكيل النص كأداة تعليمية، مش نسخة مصحف تجويد مطبوعة، فارجع لشيخك في الأداء.</div>'));

      prev.onclick = function () { if (idx > 0) { idx--; draw(v); } };
      next.onclick = function () { if (idx < PP.length - 1) { idx++; draw(v); } };
      go.onclick = function () {
        var n2 = parseInt(inp.value, 10);
        if (n2 >= 1 && n2 <= PP.length) { idx = n2 - 1; draw(v); }
      };
    }

    function legendScreen(b) {
      b.appendChild(mk('<div class="fthint">تسعة أحكام بتتلوّن في النص. دوس على أي حكم تشوف شرحه وأمثلته من بطاقات التطبيق.</div>'));
      for (var i = 0; i < ORDER.length; i++) {
        var k = ORDER[i];
        var row = mk('<div role="button" tabindex="0" class="ftrow" data-rule="' + k + '"><span class="t"><span style="display:inline-block;width:12px;height:12px;border-radius:3px;background:' + COL[k] + ';margin-left:6px"></span>' + NAME[k] + '</span><span class="c">\u203A</span></div>');
        (function (kk) { row.onclick = function () { api.go(function (b2) { explain(b2, kk); }, NAME[kk]); }; row.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } }; })(k);
        b.appendChild(row);
      }
    }

    function explain(b, k) {
      b.appendChild(mk('<div class="ftpill" style="color:' + COL[k] + '">' + NAME[k] + '</div>'));
      var want = CARDS[k] || [];
      var holder = mk('<div></div>');
      b.appendChild(holder);
      ensureCards(function () {
        var cards = secCards(SECID.rules);
        if (!cards) { holder.appendChild(mk('<div class="fthint">بطاقات الشرح بتتحمّل من محتوى التطبيق. اقفل وافتح الشاشة تاني لو مظهرتش.</div>')); return; }
        var shown = 0;
        for (var i = 0; i < cards.length; i++) {
          for (var j = 0; j < want.length; j++) {
            if (String(cards[i].q) === want[j]) {
              shown++;
              holder.appendChild(mk('<div class="ftcard"><div class="ftq">' + esc(cards[i].q) + '</div><div class="fta">' + esc(cards[i].a) + '</div></div>'));
            }
          }
        }
        if (!shown) holder.appendChild(mk('<div class="fthint">مفيش بطاقة شرح للحكم ده في محتوى التطبيق.</div>'));
      });
    }
  }

  /* ---------- التسجيل ---------- */
  function addTiles() {
    try {
      var g = document.getElementById('ftgrid');
      if (!g) return;
      if (g.querySelector('[data-ft="tajweedmushaf"]')) return;
      var t = mk('<div role="button" tabindex="0" class="tile" data-ft="tajweedmushaf">مصحف التجويد الملون<small>أحكام ملوّنة على نص المصحف</small></div>');
      t.onclick = function () { try { W.__FT_OPEN('tajweedmushaf'); } catch (e) {} };
      t.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } };
      g.appendChild(t);
    } catch (e) {}
  }
  function reg() {
    var F = W.__FT_FEATURES;
    if (!F || !F.push || W.__FT_TAJWEEDMUSHAF_REG) return;
    W.__FT_TAJWEEDMUSHAF_REG = 1;
    F.push({ key: 'tajweedmushaf', title: 'مصحف التجويد الملون', sub: 'أحكام ملوّنة على نص المصحف', run: run });
    try { if (W.__FT_ALL) W.__FT_ALL = F.slice(); } catch (e) {}
    addTiles();
  }
  if (W.__FT_FEATURES) reg();
  else {
    document.addEventListener('DOMContentLoaded', reg);
    W.addEventListener('load', reg);
  }
})();
