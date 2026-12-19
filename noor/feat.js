(function () {
  'use strict';
  var W = window;
  if (W.__FEAT__) return;
  W.__FEAT__ = 1;

  /* ---------- لينك التحديث: المكان الوحيد في الكود ---------- */
  W.curVerFallback = (typeof W.curVerFallback === 'string') ? W.curVerFallback : '9.86';
  var UPDATE_URL = 'https://rentry.co/nour-iman-update';   /* <- اللينك النهائي بيتحط هنا وبس */
  W.FT_UPDATE_URL = UPDATE_URL;
  function verCmp(a, b) {
    var A = String(a || '0').split('.'), B = String(b || '0').split('.');
    for (var i = 0; i < Math.max(A.length, B.length); i++) {
      var x = parseInt(A[i] || '0', 10) || 0, y = parseInt(B[i] || '0', 10) || 0;
      if (x !== y) return x > y ? 1 : -1;
    }
    return 0;
  }
  W.FT_checkUpdate = function (cb) {
    function done(state, msg, info) {
      if (W.UPD) { W.UPD.state = state; if (msg) W.UPD.msg = msg; if (info) W.UPD.info = info; W.UPD.render && W.UPD.render(); }
      try { if (cb) cb(state, msg || '', info || null); } catch (e) {}
    }
    try {
      if (!W.FT_UPDATE_URL) { done('error', 'لينك التحديث مش متظبط في النسخة دي.'); return; }
      if (W.UPD) { W.UPD.state = 'downloading'; W.UPD.msg = ''; W.UPD.render && W.UPD.render(); }
      fetch(W.FT_UPDATE_URL, { cache: 'no-store' }).then(function (r) { if (!r.ok) { throw new Error('HTTP ' + r.status); } return r.text(); }).then(function (t) {
        var info = null;
        try { info = JSON.parse(t); } catch (e) {}
        if (!info) {
          var reB64 = /(?:APK|DEENI)?\s*B64:\s*([A-Za-z0-9+/=]+)/g, mm = null, dec = '', best = '';
          while ((mm = reB64.exec(t)) !== null) {
            var cand = '';
            try { cand = atob(mm[1]); } catch (e) { cand = ''; }
            if (cand && /version=/.test(cand)) { best = cand; break; }
            if (cand && cand.length > dec.length) dec = cand;
          }
          if (!best) best = dec;
          if (best) {
            var o = {};
            best.split(/\s+/).forEach(function (kv) { var i = kv.indexOf('='); if (i > 0) o[kv.slice(0, i)] = kv.slice(i + 1); });
            info = { version: o.version, size: +o.size || 0, pages: +o.pages || 0, prefix: o.prefix, url: o.url || '', notes: o.notes || '' };
          }
        }
        if (!info || !info.version) { done('error', 'مفيش بيانات تحديث في اللينك.'); return; }
        info.current = (W.Droid && W.Droid.version && W.Droid.version()) || W.curVerFallback || '';
        done(verCmp(info.version, info.current) > 0 ? 'avail' : 'uptodate', '', info);
      }).catch(function (e) {
        done('error', 'مش قادر أوصل للينك التحديث.');
      });
    } catch (e) { done('error', 'التحقق مش متاح دلوقتي.'); }
  };

  /* ---------- أدوات ---------- */
  function jget(k, d) { try { var v = W.localStorage.getItem(k); return (v === null || v === undefined) ? d : JSON.parse(v); } catch (e) { return d; } }
  function jset(k, v) { try { W.localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/@(\d+):(\d+)/g, function (m, a, b) { var sn = W.SURA_NAMES || [], su = +a; return (su >= 1 && su <= sn.length) ? ('سورة ' + sn[su - 1] + ' — الآية ' + ar(b)) : m; }).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ar(n) { try { return Number(n).toLocaleString('ar-EG'); } catch (e) { return String(n); } }
  function arD(n) { return String(n == null ? '' : n).replace(/[0-9]/g, function (d) { return '\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669'.charAt(+d); }); }
  function el(h) { var d = document.createElement('div'); d.innerHTML = String(h).trim(); return d.firstChild; }
  function norm(s) { return String(s || '').replace(/[\u064B-\u0652\u0670\u06D6-\u06ED]/g, '').replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627').replace(/\u0649/g, '\u064A').replace(/\u0629/g, '\u0647'); }
  function vref(t) {
    if (typeof t !== 'string' || t.charAt(0) !== '@') return t;
    var m = /^@(\d+):(\d+)$/.exec(t);
    if (!m) return t;
    var sn = W.SURA_NAMES || [], su = +m[1];
    if (su >= 1 && su <= sn.length) return 'سورة ' + sn[su - 1] + ' — الآية ' + ar(m[2]);
    return t;
  }

  /* ---------- البنك ---------- */
  var BANK = null;
  function bank() {
    if (BANK) return BANK;
    var K = W.MCQ_K || {}, SEC = W.SECTIONS || {};
    var keys = Object.keys(K);
    if (!keys.length) return null;
    var out = [], secs = [];
    var PM = (W.SECMETA && W.SECMETA.p) || [];
    function kindNum(kind) { var m = /(\d+)/.exec(kind); return m ? parseInt(m[1], 10) : -1; }
    function pListFor(kn) {
      return PM.filter(function (x) {
        if (kn === 4) return x[0] < 500;
        if (kn === 6) return x[0] >= 900;
        return x[0] >= 500 && x[0] < 900;
      });
    }
    keys.forEach(function (kind) {
      var o = K[kind]; if (!o || !o.s || !o.r) return;
      var S = o.s, sk = SEC[kind] || [];
      var kn = kindNum(kind);
      var pl = (kn >= 0) ? pListFor(kn) : [];
      var pName = {};
      PM.forEach(function (x) { pName[x[0]] = x[1]; });
      var counts = [], ci, secSet = {};
      for (ci = 0; ci < sk.length; ci += 2) { counts.push(sk[ci]); secSet[sk[ci] + ':' + sk[ci + 1]] = 1; }
      var hasSecMap = Object.keys(secSet).length > 5;
      var secNo = -1, secLeft = 0;
      for (var i = 0; i < o.r.length; i++) {
        var r = o.r[i];
        if (secLeft <= 0) { secNo++; secLeft = counts[secNo] || 1; }
        secLeft--;
        var secP = null;
        if (hasSecMap) {
          var sid = sk[i * 2 + 1];
          if (pName[sid]) secP = [sid, pName[sid]];
        }
        var c = {
          kind: kind, q: vref(S[r[1]]), a: vref(S[r[2]]),
          w: (r[3] || []).map(function (j) { return vref(S[j]); }),
          ex: (r[4] >= 0 ? vref(S[r[4]]) : ''),
          topic: (r[6] >= 0 ? S[r[6]] : ''),
          src: (r[6] >= 0 ? S[r[6]] : ''),
          details: (r.length > 7 && r[7] >= 0) ? S[r[7]] : '',
          meaning: (r.length > 8 && r[8] >= 0) ? S[r[8]] : '',
          sec: secP ? [secP[0], secP[1]] : null,
          id: kind + ':' + i
        };
        out.push(c);
        if (c.sec) secs.push(c);
      }
    });
    BANK = out;
    W.__FTBANK = out;
    return BANK;
  }
  function ready(cb) {
    var n = 0;
    (function tick() {
      var b = bank();
      if (b && b.length) return cb(b);
      if (++n > 120) return cb(null);
      setTimeout(tick, 100);
    })();
  }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function kindGroups(b) {
    var ks = ((W.SECMETA && W.SECMETA.k) || []).slice();
    var out = [];
    ks.forEach(function (k) {
      var cards = b.filter(function (c) { return norm(c.kn) === norm(k[1]); });
      out.push({ id: k[0], name: k[1], cards: cards });
    });
    return out.filter(function (g) { return g.cards.length; });
  }
  function secGroups(b) {
    var m = {};
    b.forEach(function (c) { if (c.sec) { if (!m[c.sec[0]]) m[c.sec[0]] = { id: c.sec[0], name: c.sec[1], cards: [] }; m[c.sec[0]].cards.push(c); } });
    return Object.keys(m).map(function (k) { return m[k]; });
  }
  function byName(b, name) {
    var n = norm(name);
    return b.filter(function (c) { return norm(c.q + ' ' + c.a).indexOf(n) >= 0; });
  }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  /* ---------- CSS ---------- */
  (function () {
    var css = ''
      + '.ftov{position:fixed;inset:0;background:var(--bg,#0e1116);z-index:9000;display:flex;flex-direction:column;overflow:hidden}'
      + '.ftbar{display:flex;align-items:center;gap:8px;padding:10px 12px;background:var(--card,#161b22);border-bottom:1px solid rgba(255,255,255,.08);flex:0 0 auto}'
      + '.ftbar button{background:transparent;border:0;color:inherit;font-size:26px;line-height:1;padding:2px 8px;cursor:pointer}'
      + '.fttitle{flex:1;text-align:center;font-weight:700;font-size:16px}'
      + '.ftbody{flex:1;overflow:auto;padding:12px 12px 40px}'
      + '.ftcard{background:var(--card,#161b22);border-radius:14px;padding:14px;margin:0 0 12px;box-shadow:0 1px 0 rgba(255,255,255,.05) inset}'
      + '.ftq{font-size:19px;font-weight:700;line-height:1.7;margin-bottom:10px}'
      + '.fta{font-size:18px;line-height:1.9;color:#7ee0b8}'
      + '.ftsec{font-size:13px;opacity:.75;margin-top:10px;line-height:1.7}'
      + '.ftrow{background:var(--card,#161b22);border-radius:12px;padding:12px;margin:0 0 8px;display:flex;justify-content:space-between;gap:10px;align-items:center;cursor:pointer}'
      + '.ftrow .c{font-size:13px;opacity:.7;white-space:nowrap}'
      + '.ftbtn{background:#25d08c;color:#04140c;border:0;border-radius:12px;padding:12px 16px;font-size:16px;font-weight:700;margin:6px 6px 6px 0;cursor:pointer}'
      + '.ftbtn.ghost{background:transparent;color:inherit;border:1px solid rgba(255,255,255,.2)}'
      + '.fthint{font-size:13px;opacity:.7;line-height:1.8;margin:8px 0 14px}'
      + '.ftpick{background:var(--card,#161b22);border-radius:12px;padding:14px;margin:0 0 8px;cursor:pointer;line-height:1.7}'
      + '.ftpick.ok{border:2px solid #25d08c}.ftpick.bad{border:2px solid #f472b6;opacity:.7}'
      + '.ftbar2{position:fixed;left:0;right:0;bottom:0;display:flex;gap:8px;padding:10px 12px;background:var(--card,#161b22);border-top:1px solid rgba(255,255,255,.08)}'
      + '.ftbar2 button{flex:1}'
      + 'body.ftnight{filter:none}'
      + 'body.ftnight .ftov{background:#05070a}'
      + '.ftpill{display:inline-block;background:rgba(37,208,140,.15);color:#7ee0b8;border-radius:999px;padding:4px 10px;font-size:12px;margin:0 0 10px}'
      + '.ftflip{position:relative;min-height:60vh;display:flex;flex-direction:column;justify-content:center}'
      + '.ftpg{font-size:12px;opacity:.6;text-align:center;margin-top:14px}';
    var st = document.createElement('style');
    st.id = 'ftcss'; st.textContent = css;
    (document.head || document.documentElement).appendChild(st);
  })();

  /* ---------- إطار الشاشات ---------- */
  var stackOv = [];
  function fscreen(title, build) {
    var ov = el('<div class="ftov"></div>');
    var bar = el('<div class="ftbar"><button class="ftback" aria-label="رجوع">\u2039</button><div class="fttitle">' + esc(title) + '</div><button class="ftx" aria-label="قفل">\u00D7</button></div>');
    var body = el('<div class="ftbody"></div>');
    ov.appendChild(bar); ov.appendChild(body);
    document.body.appendChild(ov);
    stackOv.push(ov);
    bar.querySelector('.ftback').onclick = function () { fclose(); };
    bar.querySelector('.ftx').onclick = function () { closeAll(); };
    try { build(body, ov); } catch (e) { body.appendChild(el('<div class="fthint">حصل خطأ في الشاشة: ' + esc(e.message) + '</div>')); }
    return ov;
  }
  function fclose() { var ov = stackOv.pop(); if (ov && ov.parentNode) ov.parentNode.removeChild(ov); }
  function closeAll() { while (stackOv.length) fclose(); }

  /* ---------- كارت ---------- */
  function ftSeenCards() { var o = {}; try { o = JSON.parse(localStorage.getItem('feat.cards.seen') || '{}'); } catch (e) { o = {}; } return o; }
  function ftTrackSeen(sid, cid) {
    if (!sid) return;
    try {
      var o = ftSeenCards(), m = o['c' + sid] || {};
      if (!m[cid]) { m[cid] = 1; o['c' + sid] = m; }
      var counts = o.__n || {}; counts[sid] = Object.keys(m).length; o.__n = counts;
      localStorage.setItem('feat.cards.seen', JSON.stringify(o));
    } catch (e) {}
  }
  function cardHTML(c, opts) {
    opts = opts || {};
    try { ftTrackSeen((c.sec || [])[0], c.id); } catch (e) {}
    var h = '<div class="ftcard" data-cid="' + esc(c.id || '') + '">';
    if (opts.badge !== false && c.src) h += '<div class="ftpill">' + esc(c.src) + '</div>';
    h += '<div class="ftq">' + esc(c.q) + '</div>';
    h += '<div class="fta">' + esc(c.a) + '</div>';
    if (c.ex) h += '<div class="ftsec"><b>الدليل:</b> ' + esc(c.ex) + '</div>';
    if (c.details) h += '<div class="ftsec"><b>تفاصيل:</b> ' + esc(c.details) + '</div>';
    if (c.meaning) h += '<div class="ftsec"><b>المعنى (تفسير السعدي):</b> ' + esc(c.meaning) + '</div>';
    if (c.sec) h += '<div class="ftsec">' + esc(c.sec[1] || '') + '</div>';
    h += '<button class="ftbtn ghost ftmark" data-id="' + esc(c.id || '') + '">' + (ftSaved().indexOf(c.id) >= 0 ? 'محفوظ ✔' : 'علّم') + '</button>';
    h += '</div>';
    return h;
  }

  /* ---------- الميزات ---------- */
  var FEATURES = [];

  /* 1) فاجئني */
  FEATURES.push({ key: 'surprise', title: 'فاجئني', sub: 'كارت عشوائي', run: function () {
    ready(function (b) {
      if (!b) return fscreen('فاجئني', function (v) { v.appendChild(el('<div class="fthint">المحتوى لسه بيتحمّل، جرّب تاني بعد لحظة.</div>')); });
      fscreen('فاجئني', function (v) {
        function show() {
          v.innerHTML = '';
          var c = pick(b);
          v.appendChild(el(cardHTML(c)));
          var b1 = el('<button class="ftbtn">واحد تاني</button>');
          b1.onclick = show;
          v.appendChild(b1);
          var b2 = el('<button class="ftbtn ghost">افتح القسم</button>');
          b2.onclick = function () { closeAll(); };
          v.appendChild(b2);
        }
        show();
      });
    });
  } });

  /* 2) حاجة كل يوم */
  FEATURES.push({ key: 'daily', title: 'حاجة كل يوم', sub: 'كارت النهاردة', run: function () {
    ready(function (b) {
      fscreen('حاجة كل يوم', function (v) {
        var d = new Date();
        var dayNum = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
        var c = b[dayNum % b.length];
        v.appendChild(el('<div class="ftpill">' + arD(d.getDate()) + '/' + arD(d.getMonth() + 1) + '/' + arD(d.getFullYear()) + '</div>'));
        v.appendChild(el(cardHTML(c)));
        v.appendChild(el('<div class="fthint">كارت واحد كل يوم، بيتغيّر لوحده مع التاريخ. نفس الكارت لكل يوم في السنة.</div>'));
        var b1 = el('<button class="ftbtn">شوف كارت امبارح</button>');
        b1.onclick = function () { v.innerHTML = ''; var y = (dayNum - 1) % b.length; v.appendChild(el(cardHTML(b[y]))); };
        v.appendChild(b1);
      });
    });
  } });

  /* 3) مواضيع جاهزة */
  FEATURES.push({ key: 'topics', title: 'مواضيع جاهزة', sub: 'الأقسام كلها في قايمة', run: function () {
    ready(function (b) {
      fscreen('مواضيع جاهزة', function (v) {
        var bySec = {};
        b.forEach(function (c) { if (!c.sec) return; var k = c.sec[0]; (bySec[k] = bySec[k] || []).push(c); });
        var realSecs = secGroups(b).sort(function (x, y) { return y.cards.length - x.cards.length; });
        if (realSecs.length >= 5) {
          v.appendChild(el('<div class="fthint">' + ar(realSecs.length) + ' موضوع جاهز، بعدد الكروت الفعلي في كل واحد.</div>'));
          realSecs.forEach(function (g) {
            var r = el('<div class="ftrow"><span class="t">' + esc(g.name) + '</span><span class="c">' + ar(g.cards.length) + '</span></div>');
            r.onclick = function () {
              fscreen(g.name, function (v2) {
                v2.appendChild(el('<div class="fthint">' + ar(g.cards.length) + ' كارت — ' + esc(g.name) + '</div>'));
                g.cards.slice(0, 300).forEach(function (c) { v2.appendChild(el(cardHTML(c, { badge: false }))); });
              });
            };
            v.appendChild(r);
          });
          return;
        }
        var tmap = {};
        b.forEach(function (c) { var t = c.kn || ''; if (!t) return; (tmap[t] = tmap[t] || []).push(c); });
        var tkeys = Object.keys(tmap).sort(function (x, y) { return tmap[y].length - tmap[x].length; });
        if (realSecs.length < 20 && tkeys.length > 20) {
          v.appendChild(el('<div class="fthint">' + ar(tkeys.length) + ' موضوع جاهز من التصنيفات. دوس على الموضوع تفتح كروته.</div>'));
          tkeys.forEach(function (t) {
            var r = el('<div class="ftrow"><span class="t">' + esc(t) + '</span><span class="c">' + ar(tmap[t].length) + '</span></div>');
            r.onclick = function () {
              fscreen(t, function (v2) {
                v2.appendChild(el('<div class="fthint">' + ar(tmap[t].length) + ' كارت — ' + esc(t) + '</div>'));
                tmap[t].slice(0, 300).forEach(function (c) { v2.appendChild(el(cardHTML(c, { badge: false }))); });
              });
            };
            v.appendChild(r);
          });
          return;
        }
        if (realSecs.length < 20) {
          var kg = kindGroups(b);
          v.appendChild(el('<div class="fthint">' + ar(kg.length) + ' موضوع جاهز. دوس على الموضوع تفتح كروته.</div>'));
          kg.forEach(function (g) {
            var r = el('<div class="ftrow"><span class="t">' + esc(g.name) + '</span><span class="c">' + ar(g.cards.length) + '</span></div>');
            r.onclick = function () {
              fscreen(g.name, function (v2) {
                v2.appendChild(el('<div class="fthint">' + ar(g.cards.length) + ' كارت — ' + esc(g.name) + '</div>'));
                g.cards.slice(0, 300).forEach(function (c) { v2.appendChild(el(cardHTML(c, { badge: false }))); });
              });
            };
            v.appendChild(r);
          });
          return;
        }
        var ps = ((W.SECMETA && W.SECMETA.p) || []).slice().sort(function (x, y) { return y[2] - x[2]; });
        v.appendChild(el('<div class="fthint">' + ar(ps.length) + ' موضوع جاهز. دوس على الموضوع تفتح كروته واحد ورا التاني.</div>'));
        ps.forEach(function (p) {
          var list = bySec[p[0]] || [];
          var r = el('<div class="ftrow"><span class="t">' + esc(p[1]) + '</span><span class="c">' + ar(list.length || p[2]) + '</span></div>');
          r.onclick = function () {
            fscreen(p[1], function (v2) {
              var cards = list.slice(0, 300);
              v2.appendChild(el('<div class="fthint">' + ar(cards.length) + ' كارت — ' + esc(p[1]) + '</div>'));
              cards.forEach(function (c) { v2.appendChild(el(cardHTML(c, { badge: false }))); });
            });
          };
          v.appendChild(r);
        });
      });
    });
  } });

  /* 4) أخطائي */
  function wrongList() { var a = jget('feat.wrong', []); return Array.isArray(a) ? a : []; }
  function addWrong(id) { var a = wrongList(); if (a.indexOf(id) < 0) { a.unshift(id); if (a.length > 500) a.length = 500; jset('feat.wrong', a); } }
  function delWrong(id) { var a = wrongList().filter(function (x) { return x !== id; }); jset('feat.wrong', a); }
  FEATURES.push({ key: 'wrong', title: 'أخطائي', sub: 'اللي غلطت فيه', run: function () {
    ready(function (b) {
      fscreen('أخطائي', function (v) {
        function draw() {
          v.innerHTML = '';
          var ids = wrongList();
          var map = {}; b.forEach(function (c) { map[c.id] = c; });
          var cards = ids.map(function (i) { return map[i]; }).filter(Boolean);
          if (!cards.length) {
            v.appendChild(el('<div class="fthint">لسه مفيش أخطاء مسجّلة. جرّب «تحدي اليوم» أو «اكتب الإجابة» وأي غلطة هتتجمع هنا لوحدها.</div>'));
            return;
          }
          v.appendChild(el('<div class="fthint">' + ar(cards.length) + ' كارت غلطت فيهم. راجعهم، واللي تفتكره امسحه.</div>'));
          cards.slice(0, 100).forEach(function (c) {
            var w = el('<div class="ftcard"><div class="ftq">' + esc(c.q) + '</div><div class="fta">' + esc(c.a) + '</div>' + (c.src ? '<div class="ftsec">' + esc(c.src) + '</div>' : '') + '</div>');
            var bd = el('<button class="ftbtn ghost">مسح من أخطائي</button>');
            bd.onclick = function () { delWrong(c.id); draw(); };
            w.appendChild(bd);
            v.appendChild(w);
          });
        }
        draw();
      });
    });
  } });

  /* 5) اقلب زي الكتاب */
  FEATURES.push({ key: 'flip', title: 'اقلب زي الكتاب', sub: 'صفحة صفحة', run: function () {
    ready(function (b) {
      var pool = b.filter(function (c) { return c.kind.indexOf('cards') === 0; });
      if (!pool.length) pool = b;
      var i = 0;
      fscreen('اقلب زي الكتاب', function (v) {
        function draw() {
          v.innerHTML = '';
          var c = pool[i % pool.length];
          jset('feat.pos', { i: i });
          jadd('feat.seen', c.id);
          var box = el('<div class="ftflip"></div>');
          box.appendChild(el(cardHTML(c)));
          box.appendChild(el('<div class="ftpg">صفحة ' + ar(i + 1) + ' من ' + ar(pool.length) + '</div>'));
          v.appendChild(box);
          var bar = el('<div class="ftbar2"><button class="ftbtn ghost">\u2039 اللي قبل</button><button class="ftbtn">اللي بعده \u203A</button></div>');
          var btns = bar.querySelectorAll('button');
          btns[0].onclick = function () { i = (i - 1 + pool.length) % pool.length; draw(); };
          btns[1].onclick = function () { i = (i + 1) % pool.length; draw(); };
          v.appendChild(bar);
        }
        draw();
      });
    });
  } });

  /* 6) وصّل */
  FEATURES.push({ key: 'match', title: 'وصّل', sub: 'لعبة توصيل', run: function () {
    fscreen('وصّل', function (v) {
      v.innerHTML = '';
      var C = (W.GAMEC || {}).match || [];
      if (!C.length) { v.appendChild(el('<div class="fthint">محتوى اللعبة لسه ما وصلش.</div>')); return; }
      var qs = shuffle(C).slice(0, 10), i = 0, sc = 0;
      function draw() {
        v.innerHTML = '';
        if (i >= qs.length) return scoreCard(v, sc, qs.length, function () { i = 0; sc = 0; draw(); });
        var x = qs[i], opts = [x.b];
        shuffle(C).forEach(function (o) { if (opts.length < 4 && o.b && opts.indexOf(o.b) < 0) opts.push(o.b); });
        opts = shuffle(opts);
        v.appendChild(el('<div class="fthint">' + ar(i + 1) + ' من ' + ar(qs.length) + ' — وصّل بالصح</div>'));
        v.appendChild(el('<div class="ftcard"><div class="q">' + esc(x.a) + '</div></div>'));
        var fb = el('<div class="exp"></div>');
        opts.forEach(function (o) {
          var b = el('<button class="ftpill">' + esc(o) + '</button>');
          b.onclick = function () { if (o === x.b) { sc++; fb.innerHTML = 'صح ✔'; } else fb.innerHTML = 'غلط ✘ — الصح: ' + esc(x.b); i++; var n = el('<button class="ftbtn">اللي بعده</button>'); n.onclick = draw; v.appendChild(n); };
          v.appendChild(b);
        });
        v.appendChild(fb);
      }
      draw();
    });
  }});

  FEATURES.push({ key: 'order', title: 'الترتيب', sub: 'رتّب الرئيسية', run: function () {
    fscreen('الترتيب', function (v) {
      function draw() {
        v.innerHTML = '';
        var grid = document.querySelector('#view .grid');
        if (!grid) { v.appendChild(el('<div class="fthint">افتح الرئيسية الأول بعدين ارجع هنا.</div>')); return; }
        var tiles = Array.prototype.slice.call(grid.children);
        var ord = jget('feat.order', null);
        v.appendChild(el('<div class="fthint">دوس على السهم لتحريك أي مربع فوق أو تحت. الترتيب بيتحفظ ويفضل زي ما هو.</div>'));
        tiles.forEach(function (t, idx) {
          var label = (t.textContent || '').trim().split('\n')[0];
          var r = el('<div class="ftrow"><span class="t">' + esc(label) + '</span><span class="c"></span></div>');
          var c = r.querySelector('.c');
          var up = el('<button class="ftbtn ghost">\u25B2</button>');
          var dn = el('<button class="ftbtn ghost">\u25BC</button>');
          up.onclick = function () { if (t.previousElementSibling) grid.insertBefore(t, t.previousElementSibling); save(); };
          dn.onclick = function () { if (t.nextElementSibling) grid.insertBefore(t.nextElementSibling, t); save(); };
          c.appendChild(up); c.appendChild(dn);
          v.appendChild(r);
        });
        var rst = el('<button class="ftbtn ghost">رجّع الترتيب الأصلي</button>');
        rst.onclick = function () { jset('feat.order', null); W.location.reload(); };
        v.appendChild(rst);
      }
      function save() {
        var grid = document.querySelector('#view .grid');
        var keys = Array.prototype.map.call(grid.children, function (t) {
          return t.getAttribute('data-sec') !== null ? 'sec:' + t.getAttribute('data-sec') : 'a:' + (t.getAttribute('data-a') || '') + '|ft:' + (t.getAttribute('data-ft') || '');
        });
        jset('feat.order', keys);
      }
      draw();
    });
  } });

  /* 8) ليل أوتوماتيك */
  FEATURES.push({ key: 'night', title: 'ليل أوتوماتيك', sub: 'يظلم لوحده بالليل', run: function () {
    fscreen('ليل أوتوماتيك', function (v) {
      function draw() {
        v.innerHTML = '';
        var on = jget('feat.autonight', true);
        var from = jget('feat.nightfrom', 19), to = jget('feat.nightto', 6);
        var mode = jget('feat.nightmode', 'auto');
        var mb = el('<div style="display:flex;gap:6px;margin-bottom:10px"></div>');
        [['auto', 'تلقائي'], ['day', 'نهاري'], ['night', 'ليلي']].forEach(function (m) {
          var p2 = el('<button class="ftpill" style="' + (mode === m[0] ? 'background:#25d08c;color:#04140c' : '') + '">' + m[1] + '</button>');
          p2.onclick = function () {
            jset('feat.nightmode', m[0]);
            try {
              if (m[0] === 'night') { document.body.classList.add('ftnight'); document.body.style.background = '#05070a'; document.body.style.color = '#e8f2ec'; }
              else if (m[0] === 'day') { document.body.classList.remove('ftnight'); document.body.style.background = '#f7f7f5'; document.body.style.color = '#1b1b1b'; }
              else { document.body.style.background = ''; document.body.style.color = ''; applyNight(); }
            } catch (e) {}
            draw();
          };
          mb.appendChild(p2);
        });
        v.appendChild(mb);
        v.appendChild(el('<div class="fthint">«تلقائي» بيظلم لوحده بين الساعات اللي تحت. «ليلي» و«نهاري» بيثبّتوا الحالة.</div>'));
        var r = el('<div class="ftrow"><span class="t">شغّال</span><span class="c">' + (on ? 'أيوه' : 'لأ') + '</span></div>');
        r.onclick = function () { jset('feat.autonight', !on); applyNight(); draw(); };
        v.appendChild(r);
        [['يبدأ الساعة', 'feat.nightfrom'], ['يخلص الساعة', 'feat.nightto']].forEach(function (x) {
          var val = jget(x[1], x[1] === 'feat.nightfrom' ? 19 : 6);
          var rr = el('<div class="ftrow"><span class="t">' + x[0] + '</span><span class="c">' + ar(val) + '</span></div>');
          rr.onclick = function () { val = (val + 1) % 24; jset(x[1], val); applyNight(); draw(); };
          v.appendChild(rr);
        });
        v.appendChild(el('<div class="ftpill">دلوقتي: ' + (isNight() ? 'ليل' : 'نهار') + '</div>'));
      }
      draw();
    });
  } });
  function isNight() {
    if (!jget('feat.autonight', true)) return false;
    var h = new Date().getHours(), f = jget('feat.nightfrom', 19), t = jget('feat.nightto', 6);
    return f > t ? (h >= f || h < t) : (h >= f && h < t);
  }
  function applyNight() {
    var on = isNight();
    document.documentElement.setAttribute('data-ftnight', on ? '1' : '0');
    if (on) document.body.classList.add('ftnight'); else document.body.classList.remove('ftnight');
    try { if (on && W.setTheme) W.setTheme(null); } catch (e) {}
  }
  setInterval(applyNight, 60000);
  setTimeout(applyNight, 500);



  /* تحويل الأرقام لكل الشاشات */
  var DIGITS = '\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669';
  function convNode(n) {
    if (!n || !n.nodeValue || !/[0-9]/.test(n.nodeValue)) return false;
    n.nodeValue = n.nodeValue.replace(/[0-9]/g, function (d) { return DIGITS.charAt(+d); });
    return true;
  }
  function applyDigits() {
    if (!jget('feat.ardigits', false)) return;
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        var p = n.parentNode;
        if (!p) return NodeFilter.FILTER_REJECT;
        var t = p.nodeName;
        if (t === 'SCRIPT' || t === 'STYLE' || t === 'INPUT' || t === 'TEXTAREA') return NodeFilter.FILTER_REJECT;
        if (p.closest && p.closest('[data-nodigits]')) return NodeFilter.FILTER_REJECT;
        return /[0-9]/.test(n.nodeValue || '') ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      }
    }, false);
    var list = [], x;
    while ((x = w.nextNode())) list.push(x);
    list.forEach(convNode);
  }
  var digT = null;
  function scheduleDigits() { if (digT) return; digT = setTimeout(function () { digT = null; try { applyDigits(); } catch (e) {} }, 120); }

  /* ---------- أدوات إضافية ---------- */
  function toArDigits(s) { return String(s === undefined || s === null ? '' : s).replace(/[0-9]/g, function (d) { return '\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669'.charAt(+d); }); }
  function jadd(k, id) { var a = jget(k, []); if (!Array.isArray(a)) a = []; if (a.indexOf(id) < 0) a.push(id); if (a.length > 4000) a = a.slice(-4000); jset(k, a); }
  function jhas(k, id) { var a = jget(k, []); return Array.isArray(a) && a.indexOf(id) >= 0; }
  function copyText(t) {
    try { if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(t); return true; } } catch (e) {}
    try {
      var ta = document.createElement('textarea'); ta.value = t; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta); return true;
    } catch (e) { return false; }
  }
  function cardText(c) {
    var t = c.q + '\n' + c.a;
    if (c.ex) t += '\n' + c.ex;
    if (c.src) t += '\nالتصنيف: ' + c.src;
    t += '\n— نور الإيمان';
    return t;
  }

  /* 9) أرقام عربية */
  FEATURES.push({ key: 'digits', title: 'أرقام عربية', sub: 'يخلي كل الأرقام ٠١٢٣', run: function () {
    ready(function (b) {
      fscreen('أرقام عربية', function (v) {
        var on = jget('feat.ardigits', false);
        v.appendChild(el('<div class="fthint">لما تشغّلها، الأرقام في كل شاشات التطبيق تظهر ٠١٢٣ بدل الأرقام اللاتينية.</div>'));
        var r = el('<div class="ftrow"><span class="t">أرقام عربية</span><span class="c">' + (on ? 'أيوه' : 'لأ') + '</span></div>');
        r.onclick = function () { jset('feat.ardigits', !on); on = !on; draw(); applyDigits(); scheduleDigits(); };
        v.appendChild(r);
        var box = el('<div></div>'); v.appendChild(box);
        function draw() {
          box.innerHTML = '';
          var c = pick(b);
          var cc = on ? { q: toArDigits(c.q), a: toArDigits(c.a), ex: toArDigits(c.ex), src: c.src, details: toArDigits(c.details) } : c;
          box.appendChild(el(cardHTML(cc)));
        }
        draw();
      });
    });
  } });

  /* 10) انسخ بمصدره */
  FEATURES.push({ key: 'copysrc', title: 'انسخ بتصنيفه', sub: 'نسخ مع التصنيف', run: function () {
    ready(function (b) {
      fscreen('انسخ بمصدره', function (v) {
        v.appendChild(el('<div class="fthint">بينسخ السؤال والإجابة والدليل والتصنيف مع بعض.</div>'));
        var c = pick(b);
        var card = el(cardHTML(c));
        var b1 = el('<button class="ftbtn">انسخ الكارت بتصنيفه</button>');
        var msg = el('<div class="fthint"></div>');
        b1.onclick = function () {
          var ok = copyText(cardText(c));
          msg.textContent = ok ? 'اتنسخ ✓' : 'النسخ مش مسموح في المتصفح ده';
        };
        card.appendChild(b1); card.appendChild(msg);
        v.appendChild(card);
        var b2 = el('<button class="ftbtn ghost">كارت تاني</button>');
        b2.onclick = function () { v.innerHTML = ''; fclose(); openFeature('copysrc'); };
        v.appendChild(b2);
      });
    });
  } });

  /* 11) اللي فاتني */
  FEATURES.push({ key: 'missed', title: 'اللي فاتني', sub: 'كروت لسه ما شفتهاش', run: function () {
    ready(function (b) {
      fscreen('اللي فاتني', function (v) {
        var seen = jget('feat.seen', []);
        var unseen = b.filter(function (c) { return seen.indexOf(c.id) < 0; });
        v.appendChild(el('<div class="fthint">شفت ' + ar(b.length - unseen.length) + ' من ' + ar(b.length) + ' كارت. فاضل ' + ar(unseen.length) + '.</div>'));
        if (!unseen.length) { v.appendChild(el('<div class="ftpill">خلصت كل الكروت ✓</div>')); return; }
        var c = pick(unseen);
        v.appendChild(el(cardHTML(c)));
        var b1 = el('<button class="ftbtn">شفتها — اللي بعدها</button>');
        b1.onclick = function () { jadd('feat.seen', c.id); fclose(); openFeature('missed'); };
        v.appendChild(b1);
        var b2 = el('<button class="ftbtn ghost">صفّر العدّاد</button>');
        b2.onclick = function () { jset('feat.seen', []); fclose(); openFeature('missed'); };
        v.appendChild(b2);
      });
    });
  } });

  /* 12) خمن قبل ما تشوف */
  FEATURES.push({ key: 'guess', title: 'خمن قبل ما تشوف', sub: 'الإجابة مستخبية', run: function () {
    ready(function (b) {
      fscreen('خمن قبل ما تشوف', function (v) {
        var c = pick(b);
        v.appendChild(el('<div class="fthint">اقرا السؤال وخمّن في سرك، بعدين دوس تظهر الإجابة.</div>'));
        v.appendChild(el('<div class="ftcard"><div class="ftq">' + esc(c.q) + '</div></div>'));
        var box = el('<div></div>'); v.appendChild(box);
        var b1 = el('<button class="ftbtn">شوف الإجابة</button>');
        b1.onclick = function () {
          box.innerHTML = '';
          box.appendChild(el('<div class="ftcard"><div class="fta">' + esc(c.a) + '</div>' + (c.ex ? '<div class="ftsec"><b>الدليل:</b> ' + esc(c.ex) + '</div>' : '') + (c.src ? '<div class="ftsec">' + esc(c.src) + '</div>' : '') + '</div>'));
          b1.style.display = 'none';
          b2.style.display = '';
        };
        var b2 = el('<button class="ftbtn">كارت تاني</button>');
        b2.style.display = 'none';
        b2.onclick = function () { fclose(); openFeature('guess'); };
        v.appendChild(b1); v.appendChild(b2);
      });
    });
  } });

  /* 13) سؤال لصاحبك */
  FEATURES.push({ key: 'askfriend', title: 'سؤال لصاحبك', sub: 'ابعتهوله', run: function () {
    ready(function (b) {
      fscreen('سؤال لصاحبك', function (v) {
        var c = pick(b);
        v.appendChild(el('<div class="fthint">اختار سؤال وابعته لصاحبك. الإجابة مش بتتبعت معاه.</div>'));
        v.appendChild(el('<div class="ftcard"><div class="ftq">' + esc(c.q) + '</div></div>'));
        var txt = 'سؤال من نور الإيمان:\n' + c.q;
        var b1 = el('<button class="ftbtn">شارك السؤال</button>');
        var b2 = el('<button class="ftbtn ghost">انسخه</button>');
        var b3 = el('<button class="ftbtn ghost">سؤال تاني</button>');
        var msg = el('<div class="fthint"></div>');
        b1.onclick = function () {
          try { if (navigator.share) { navigator.share({ text: txt }).then(function () { msg.textContent = 'اتفتح المشاركة'; }).catch(function () {}); return; } } catch (e) {}
          msg.textContent = copyText(txt) ? 'اتنسخ — الصقه في واتساب' : 'المشاركة مش متاحة';
        };
        b2.onclick = function () { msg.textContent = copyText(txt) ? 'اتنسخ ✓' : 'مش مسموح'; };
        b3.onclick = function () { fclose(); openFeature('askfriend'); };
        v.appendChild(b1); v.appendChild(b2); v.appendChild(b3); v.appendChild(msg);
        v.appendChild(el('<div class="ftcard" style="margin-top:12px"><div class="ftsec"><b>الإجابة (مش بتتبعت):</b> ' + esc(c.a) + '</div></div>'));
      });
    });
  } });

  /* 14) تذكير باللي وقفت عنده */
  FEATURES.push({ key: 'resume', title: 'تذكير باللي وقفت عنده', sub: 'كمّل من مكانك', run: function () {
    ready(function (b) {
      fscreen('كمّل من مكانك', function (v) {
        var pos = jget('feat.pos', null);
        if (!pos || typeof pos.i !== 'number') {
          v.appendChild(el('<div class="fthint">لسه ما قريتش حاجة. افتح «اقلب زي الكتاب» واقرا شوية، وهنا هتلاقي مكانك محفوظ.</div>'));
          var go2 = el('<button class="ftbtn">افتح اقلب زي الكتاب</button>');
          go2.onclick = function () { fclose(); openFeature('flip'); };
          v.appendChild(go2);
          return;
        }
        var c = b[pos.i % b.length];
        v.appendChild(el('<div class="ftpill">وقفت عند كارت ' + ar(pos.i + 1) + '</div>'));
        if (c) v.appendChild(el(cardHTML(c)));
        var b1 = el('<button class="ftbtn">كمّل من هنا</button>');
        b1.onclick = function () { fclose(); openFeature('flip'); };
        v.appendChild(b1);
      });
    });
  } });

  /* 15) حسناتي */
  FEATURES.push({ key: 'hasanat', title: 'حسناتي', sub: 'عدّاد أعمالك', run: function () {
    fscreen('حسناتي', function (v) {
      function today() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
      function draw() {
        v.innerHTML = '';
        var all = jget('feat.hasanat', {}) || {};
        var day = all[today()] || {};
        var items = [['قرآن', 'quran'], ['تسبيح', 'tasbeeh'], ['صلاة', 'salah'], ['صدقة', 'sadaqa'], ['استغفار', 'istighfar']];
        var total = 0;
        items.forEach(function (x) { total += (day[x[1]] || 0); });
        v.appendChild(el('<div class="ftpill">النهاردة: ' + ar(total) + ' عمل</div>'));
        items.forEach(function (x) {
          var n = day[x[1]] || 0;
          var r = el('<div class="ftrow"><span class="t">' + x[0] + '</span><span class="c">' + ar(n) + '</span></div>');
          r.onclick = function () { day[x[1]] = n + 1; all[today()] = day; jset('feat.hasanat', all); draw(); };
          v.appendChild(r);
        });
        v.appendChild(el('<div class="fthint">دوس على أي بند يزيد واحد. العدّاد بيتصفّر كل يوم لوحده، والقديم محفوظ.</div>'));
        var days = Object.keys(all).sort().slice(-7);
        if (days.length) {
          v.appendChild(el('<div class="ftpill">آخر أيام</div>'));
          days.forEach(function (d) {
            var s = 0; Object.keys(all[d]).forEach(function (k) { s += all[d][k]; });
            v.appendChild(el('<div class="ftrow"><span class="t">' + esc(d) + '</span><span class="c">' + ar(s) + '</span></div>'));
          });
        }
      }
      draw();
    });
  } });

  /* 16) درب الحكاية */
  FEATURES.push({ key: 'path', title: 'درب الحكاية', sub: 'قصة نبي بالترتيب', run: function () {
    ready(function (b) {
      fscreen('درب الحكاية', function (v) {
        var groups = (W.SECGROUPS && W.SECGROUPS[4]) || [];
        v.appendChild(el('<div class="fthint">اختار درب وامشي في كروته كارت ورا كارت بالترتيب.</div>'));
        groups.forEach(function (g) {
          var r = el('<div class="ftrow"><span class="t">' + esc(g[0]) + '</span><span class="c">' + ar(g[1].length) + ' أقسام</span></div>');
          r.onclick = function () {
            var ids = g[1];
            var cards = b.filter(function (c) { return c.sec && ids.indexOf(c.sec[0]) >= 0; });
            if (!cards.length) cards = byName(b, g[0]);
            var i = 0;
            fscreen(g[0], function (v2) {
              function draw() {
                v2.innerHTML = '';
                if (!cards.length) { v2.appendChild(el('<div class="fthint">مفيش كروت لهذه القصة في النسخة دي.</div>')); return; }
                var c = cards[i];
                v2.appendChild(el('<div class="ftpill">خطوة ' + ar(i + 1) + ' من ' + ar(cards.length) + '</div>'));
                v2.appendChild(el(cardHTML(c)));
                var bar = el('<div class="ftbar2"><button class="ftbtn ghost">\u2039 اللي قبل</button><button class="ftbtn">الخطوة اللي بعدها \u203A</button></div>');
                var bs = bar.querySelectorAll('button');
                bs[0].onclick = function () { if (i > 0) i--; draw(); };
                bs[1].onclick = function () { if (i < cards.length - 1) i++; else jadd('feat.seen', c.id); draw(); };
                v2.appendChild(bar);
                jadd('feat.seen', c.id);
              }
              draw();
            });
          };
          v.appendChild(r);
        });
      });
    });
  } });


  /* 17) شارة المصدر */
  FEATURES.push({ key: 'badge', title: 'شارة الموضوع', sub: 'كل كارت وتصنيفه', run: function () {
    ready(function (b) {
      fscreen('شارة المصدر', function (v) {
        var on = jget('feat.badge', true);
        var r = el('<div class="ftrow"><span class="t">وريّ الشارة فوق كل كارت</span><span class="c">' + (on ? 'أيوه' : 'لأ') + '</span></div>');
        r.onclick = function () { jset('feat.badge', !on); fclose(); openFeature('badge'); };
        v.appendChild(r);
        var counts = {};
        b.forEach(function (c) { if (c.src) counts[c.src] = (counts[c.src] || 0) + 1; });
        var keys = Object.keys(counts).sort(function (x, y) { return counts[y] - counts[x]; });
        v.appendChild(el('<div class="fthint">' + ar(b.length) + ' كارت، منهم ' + ar(b.filter(function (c) { return !!c.src; }).length) + ' عليهم تصنيف مكتوب، من ' + ar(keys.length) + ' تصنيف مختلف.</div>'));
        var c = pick(b.filter(function (x) { return !!x.src; }));
        if (c) v.appendChild(el(cardHTML(c)));
        keys.slice(0, 15).forEach(function (k) {
          v.appendChild(el('<div class="ftrow"><span class="t">' + esc(k) + '</span><span class="c">' + ar(counts[k]) + '</span></div>'));
        });
      });
    });
  } });

  /* 18) فهرس كل حاجة */
  FEATURES.push({ key: 'index', title: 'فهرس كل حاجة', sub: 'دور في كل كارت', run: function () {
    ready(function (b) {
      fscreen('فهرس كل حاجة', function (v) {
        var inp = el('<input class="search" type="search" placeholder="اكتب أي كلمة…" style="width:100%;padding:12px;border-radius:12px;border:0;margin-bottom:10px" data-nodigits="1" />');
        v.appendChild(inp);
        v.appendChild(el('<div class="fthint">' + ar(W.TOTAL_CARDS || b.length) + ' كارت · ' + ar(((W.SECMETA && W.SECMETA.p) || []).length) + ' قسم · ' + ar(((W.SECMETA && W.SECMETA.k) || []).length) + ' نوع</div>'));
        var out = el('<div></div>');
        v.appendChild(out);
        function search() {
          var q = norm(inp.value.trim());
          out.innerHTML = '';
          if (!q) return;
          var res = [], i;
          for (i = 0; i < b.length && res.length < 60; i++) {
            var c = b[i];
            if (norm(c.q).indexOf(q) >= 0 || norm(c.a).indexOf(q) >= 0) res.push(c);
          }
          out.appendChild(el('<div class="fthint">' + ar(res.length) + (res.length >= 60 ? '+' : '') + ' نتيجة</div>'));
          res.forEach(function (c) {
            var r = el('<div class="ftrow"><span class="t">' + esc(String(c.q).slice(0, 90)) + '</span><span class="c">' + esc(String(c.src || '').slice(0, 14)) + '</span></div>');
            r.onclick = function () { fscreen('كارت', function (v2) { v2.appendChild(el(cardHTML(c))); }); };
            out.appendChild(r);
          });
        }
        var t = null;
        inp.oninput = function () { clearTimeout(t); t = setTimeout(search, 180); };
        inp.focus();
      });
    });
  } });

  /* 19) إخفاء اللي مش بستخدمه */
  FEATURES.push({ key: 'hide', title: 'إخفاء اللي مش بستخدمه', sub: 'خبّي أي مربع', run: function () {
    fscreen('إخفاء اللي مش بستخدمه', function (v) {
      function draw() {
        v.innerHTML = '';
        var hidden = jget('feat.hidden', []);
        var tiles = Array.prototype.slice.call(document.querySelectorAll('#view .tile'));
        if (!tiles.length) { v.appendChild(el('<div class="fthint">ارجع للرئيسية الأول.</div>')); return; }
        v.appendChild(el('<div class="fthint">دوس على أي مربع تخفيه من الرئيسية. تقدر ترجّعه في أي وقت من هنا.</div>'));
        var seen = {};
        tiles.forEach(function (t) {
          var label = (t.textContent || '').trim().split('\n')[0];
          if (seen[label]) return;
          seen[label] = 1;
          var isHid = hidden.indexOf(label) >= 0;
          var r = el('<div class="ftrow"><span class="t">' + esc(label) + '</span><span class="c">' + (isHid ? 'مخفي' : 'ظاهر') + '</span></div>');
          r.onclick = function () {
            var h2 = jget('feat.hidden', []);
            var i = h2.indexOf(label);
            if (i >= 0) h2.splice(i, 1); else h2.push(label);
            jset('feat.hidden', h2);
            applyHidden(); draw();
          };
          v.appendChild(r);
        });
      }
      draw();
    });
  } });
  function applyHidden() {
    var hidden = jget('feat.hidden', []);
    Array.prototype.forEach.call(document.querySelectorAll('#view .tile'), function (t) {
      var label = (t.textContent || '').trim().split('\n')[0];
      t.style.display = (hidden.indexOf(label) >= 0) ? 'none' : '';
    });
  }

  /* 20) شجرة تتكلم */
  FEATURES.push({ key: 'tree', title: 'شجرة تتكلم', sub: 'الأنواع والأقسام', run: function () {
    ready(function (b) {
      fscreen('شجرة تتكلم', function (v) {
        var kinds = ((W.SECMETA && W.SECMETA.k) || []);
        v.appendChild(el('<div class="fthint">التطبيق كله شجرة: النوع ← المجموعة ← القسم ← الكروت. دوس على أي فرع.</div>'));
        kinds.forEach(function (k) {
          var r = el('<div class="ftrow"><span class="t">' + esc(k[1]) + '</span><span class="c">' + ar(k[2]) + '</span></div>');
          r.onclick = function () {
            fscreen(k[1], function (v2) {
              var groups = (W.SECGROUPS && W.SECGROUPS[k[0]]) || [];
              var inGroup = {};
              groups.forEach(function (g) { g[1].forEach(function (id) { inGroup[id] = 1; }); });
              var ps = ((W.SECMETA && W.SECMETA.p) || []).filter(function (x) {
                return k[0] === 4 ? x[0] < 500 : (k[0] === 6 ? x[0] >= 900 : (x[0] >= 500 && x[0] < 900));
              });
              function leaf(name, ids) {
                var cards = b.filter(function (c) { return c.sec && ids.indexOf(c.sec[0]) >= 0; });
                if (!cards.length) cards = b.filter(function (c) { return norm(c.kn) === norm(name); });
                fscreen(name, function (v3) {
                  v3.appendChild(el('<div class="fthint">' + ar(cards.length) + ' كارت</div>'));
                  cards.slice(0, 200).forEach(function (c) { v3.appendChild(el(cardHTML(c, { badge: false }))); });
                });
              }
              groups.forEach(function (g) {
                var cnt = 0;
                ps.forEach(function (x) { if (g[1].indexOf(x[0]) >= 0) cnt += x[2]; });
                var rr = el('<div class="ftrow"><span class="t">' + esc(g[0]) + '</span><span class="c">' + ar(cnt) + '</span></div>');
                rr.onclick = function () { leaf(g[0], g[1]); };
                v2.appendChild(rr);
              });
              if (!groups.length || !ps.length) {
                kindGroups(b).forEach(function (gg) {
                  var rr = el('<div class="ftrow"><span class="t">' + esc(gg.name) + '</span><span class="c">' + ar(gg.cards.length) + '</span></div>');
                  rr.onclick = function () { leaf(gg.name, []); };
                  v2.appendChild(rr);
                });
                return;
              }
              ps.filter(function (x) { return !inGroup[x[0]]; }).forEach(function (x) {
                var rr = el('<div class="ftrow"><span class="t">' + esc(x[1]) + '</span><span class="c">' + ar(x[2]) + '</span></div>');
                rr.onclick = function () { leaf(x[1], [x[0]]); };
                v2.appendChild(rr);
              });
            });
          };
          v.appendChild(r);
        });
      });
    });
  } });

  /* 22) اكتب الإجابة */
  FEATURES.push({ key: 'typein', title: 'اكتب الإجابة', sub: 'اختبر نفسك بالكتابة', run: function () {
    ready(function (b) {
      fscreen('اكتب الإجابة', function (v) {
        var pool = b.filter(function (c) { return String(c.a || '').length <= 60; });
        if (!pool.length) pool = b;
        var c = pick(pool), score = 0, tries = 0;
        function draw() {
          v.innerHTML = '';
          v.appendChild(el('<div class="ftpill">صح: ' + ar(score) + ' من ' + ar(tries) + '</div>'));
          v.appendChild(el('<div class="ftcard"><div class="ftq">' + esc(c.q) + '</div></div>'));
          var inp = el('<input class="search" type="text" placeholder="اكتب إجابتك…" style="width:100%;padding:12px;border-radius:12px;border:0;margin:8px 0" data-nodigits="1" />');
          var btn = el('<button class="ftbtn">شوف صح ولا غلط</button>');
          var msg = el('<div class="fthint"></div>');
          btn.onclick = function () {
            tries++;
            var v2 = norm(inp.value).trim();
            var ok = v2 && (v2 === norm(c.a).trim() || norm(c.a).indexOf(v2) >= 0);
            if (ok) { score++; msg.textContent = 'صح ✓'; } else { addWrong(c.id); msg.textContent = 'مش مطابق — الصح: ' + c.a; }
            btn.style.display = 'none'; inp.style.display = 'none';
            v.appendChild(el('<div class="fthint">' + esc(msg.textContent) + '</div>'));
            var nx = el('<button class="ftbtn">سؤال تاني</button>');
            nx.onclick = function () { c = pick(pool); draw(); };
            v.appendChild(nx);
          };
          v.appendChild(inp); v.appendChild(btn);
          inp.focus();
        }
        draw();
      });
    });
  } });

  /* 23) صندوق المكافآت */
  FEATURES.push({ key: 'rewards', title: 'صندوق المكافآت', sub: 'أوسمة على تقدمك', run: function () {
    ready(function (b) {
      fscreen('صندوق المكافآت', function (v) {
        var seen = (jget('feat.seen', []) || []).length;
        var quiz = jget('feat.quizBest', 0);
        var hasan = 0, all = jget('feat.hasanat', {}) || {};
        Object.keys(all).forEach(function (d) { Object.keys(all[d]).forEach(function (k) { hasan += all[d][k]; }); });
        var days = Object.keys(jget('feat.chal', {}) || {}).length;
        var badges = [
          ['أول خطوة', 'شوف أول كارت', seen >= 1],
          ['قارئ', 'شوف ١٠٠ كارت', seen >= 100],
          ['مدمن خير', 'شوف ١٬٠٠٠ كارت', seen >= 1000],
          ['نص الطريق', 'شوف ١٠٬٠٠٠ كارت', seen >= 10000],
          ['بطل التحدي', '٨ صح من ١٠ في تحدي اليوم', quiz >= 8],
          ['ثلاث أيام', 'حل تحدي ٣ أيام مختلفة', days >= 3],
          ['همّة', '٥٠ عمل في حسناتي', hasan >= 50]
        ];
        v.appendChild(el('<div class="fthint">' + ar(seen) + ' كارت اتشاف · أحسن نتيجة تحدي ' + ar(quiz) + '/١٠ · ' + ar(hasan) + ' عمل مسجّل</div>'));
        badges.forEach(function (x) {
          var on = !!x[2];
          v.appendChild(el('<div class="ftrow" style="opacity:' + (on ? '1' : '.45') + '"><span class="t">' + (on ? '🏅 ' : '🔒 ') + esc(x[0]) + '</span><span class="c">' + esc(x[1]) + '</span></div>'));
        });
      });
    });
  } });

  /* 24) تحدي اليوم */
  FEATURES.push({ key: 'challenge', title: 'تحدي اليوم', sub: '١٠ أسئلة كل يوم', run: function () {
    ready(function (b) {
      fscreen('تحدي اليوم', function (v) {
        var d = new Date();
        var seed = d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
        function rnd(n) { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed % n; }
        var pool = b.filter(function (c) { return c.w && c.w.length >= 2; });
        var qs = [], used = {};
        while (qs.length < 10 && qs.length < pool.length) { var k = rnd(pool.length); if (used[k]) continue; used[k] = 1; qs.push(pool[k]); }
        var i = 0, score = 0;
        function draw() {
          v.innerHTML = '';
          if (i >= qs.length) {
            var best = jget('feat.quizBest', 0);
            if (score > best) jset('feat.quizBest', score);
            var ch = jget('feat.chal', {}) || {}; ch[d.getDate() + '-' + (d.getMonth() + 1)] = score; jset('feat.chal', ch);
            v.appendChild(el('<div class="ftpill">نتيجتك: ' + ar(score) + ' من ' + ar(qs.length) + '</div>'));
            v.appendChild(el('<div class="fthint">أحسن نتيجة ليك: ' + ar(Math.max(best, score)) + ' من ١٠. التحدي بيتغيّر كل يوم.</div>'));
            var ag = el('<button class="ftbtn">جرّب تاني</button>');
            ag.onclick = function () { i = 0; score = 0; draw(); };
            v.appendChild(ag);
            return;
          }
          var c = qs[i];
          v.appendChild(el('<div class="ftpill">سؤال ' + ar(i + 1) + ' من ' + ar(qs.length) + ' · صح ' + ar(score) + '</div>'));
          v.appendChild(el('<div class="ftcard"><div class="ftq">' + esc(c.q) + '</div></div>'));
          var opts = shuffle([c.a].concat(c.w.slice(0, 3)));
          opts.forEach(function (o) {
            var r = el('<div class="ftpick">' + esc(o) + '</div>');
            r.onclick = function () {
              if (o === c.a) { score++; r.classList.add('ok'); } else { r.classList.add('bad'); addWrong(c.id); }
              Array.prototype.forEach.call(v.querySelectorAll('.ftpick'), function (x) { x.onclick = null; });
              setTimeout(function () { i++; draw(); }, 450);
            };
            v.appendChild(r);
          });
        }
        draw();
      });
    });
  } });


  /* 25) ورد ٣٠ يوم */
  FEATURES.push({ key: 'wird30', title: 'ورد ٣٠ يوم — قراية وذكر ومهمة', sub: 'قراية وذكر ومهمة كل يوم', run: function () {
    fscreen('ورد ٣٠ يوم', function (v) {
      v.innerHTML = '';
      var D = W.WIRD30 || [];
      if (!D.length) { v.appendChild(el('<div class="fthint">ملف الورد لسه ما وصلش.</div>')); return; }
      var done = JSON.parse(localStorage.getItem('feat.wird30') || '[]');
      v.appendChild(el('<div class="fthint">خلصت ' + ar(done.length) + ' من ' + ar(D.length) + ' يوم</div>'));
      D.forEach(function (x) {
        var ok = done.indexOf(x.day) >= 0;
        var row = el('<div class="ftrow"><span class="r">يوم ' + ar(x.day) + '</span><span class="c">' + (ok ? 'خلص ✔' : 'افتح ›') + '</span></div>');
        row.onclick = function () {
          v.innerHTML = '';
          if (x.read) v.appendChild(el('<div class="ftcard"><div class="q">قراية</div><div class="a">' + esc(x.read) + '</div></div>'));
          if (x.dhikr) v.appendChild(el('<div class="ftcard"><div class="q">ذكر</div><div class="a">' + esc(x.dhikr) + '</div></div>'));
          if (x.task) v.appendChild(el('<div class="ftcard"><div class="q">مهمة</div><div class="a">' + esc(x.task) + '</div></div>'));
          var b = el('<button class="ftbtn">خلصت اليوم</button>');
          b.onclick = function () {
            var dd = JSON.parse(localStorage.getItem('feat.wird30') || '[]');
            if (dd.indexOf(x.day) < 0) dd.push(x.day);
            localStorage.setItem('feat.wird30', JSON.stringify(dd));
            v.innerHTML = ''; v.appendChild(el('<div class="ftcard"><div class="q">تمام</div><div class="a">خلصت ' + ar(dd.length) + ' من ' + ar(D.length) + '</div></div>'));
          };
          v.appendChild(b);
        };
        v.appendChild(row);
      });
    });
  }});

  FEATURES.push({ key: 'plan30', title: 'ورد ٣٠ يوم — خطة الشهر', sub: 'خطة شهر', run: function () {
    ready(function (b) {
      fscreen('ورد ٣٠ يوم', function (v) {
        var sg2 = secGroups(b).sort(function (x, y) { return y.cards.length - x.cards.length; });
        var ps = sg2.length ? sg2 : ((W.SECMETA && W.SECMETA.p) || []).slice();
        var useSecs = sg2.length >= 20;
        var units = useSecs ? sg2.length : b.length;
        var per = Math.ceil(units / 30);
        var prog = jget('feat.plan30', {}) || {};
        var today = new Date();
        var dayNo = (today.getDate() - 1) % 30;
        var done = Object.keys(prog).length;
        v.appendChild(el('<div class="ftpill">يوم ' + ar(dayNo + 1) + ' من ٣٠ · خلصت ' + ar(done) + ' يوم</div>'));
        v.appendChild(el('<div class="fthint">الخطة بتقسّم ' + ar(units) + (useSecs ? ' قسم' : ' كارت') + ' على ٣٠ يوم — حوالي ' + ar(per) + ' كل يوم. دوس «ابدأ ورد النهاردة».</div>'));
        var slice = useSecs ? sg2.slice(dayNo * per, (dayNo + 1) * per) : null;
        var start = el('<button class="ftbtn">ابدأ ورد النهاردة (' + ar(useSecs ? slice.length : per) + (useSecs ? ' قسم' : ' كارت') + ')</button>');
        start.onclick = function () {
          var i = 0;
          fscreen('ورد النهاردة', function (v2) {
            function draw() {
              v2.innerHTML = '';
              if (i >= (useSecs ? slice.length : Math.ceil(per / 10))) {
                prog[dayNo] = 1; jset('feat.plan30', prog);
                v2.appendChild(el('<div class="ftpill">خلصت ورد النهاردة ✓</div>'));
                return;
              }
              var cards, secName;
              if (useSecs) { var sec = slice[i]; cards = sec.cards; secName = sec.name; }
              else { cards = b.slice((dayNo * per) + (i * 10), (dayNo * per) + (i * 10) + 10); secName = 'ورد النهاردة'; }
              v2.appendChild(el('<div class="ftpill">' + ar(i + 1) + ' من ' + ar(useSecs ? slice.length : Math.ceil(per / 10)) + ' · ' + esc(secName) + '</div>'));
              cards.slice(0, 20).forEach(function (c) { v2.appendChild(el(cardHTML(c, { badge: false }))); });
              var nx = el('<button class="ftbtn">القسم اللي بعده</button>');
              nx.onclick = function () { i++; draw(); };
              v2.appendChild(nx);
            }
            draw();
          });
        };
        v.appendChild(start);
        v.appendChild(el('<div class="ftpill">حالة الأيام</div>'));
        for (var d = 0; d < 30; d++) {
          v.appendChild(el('<div class="ftrow"><span class="t">يوم ' + ar(d + 1) + '</span><span class="c">' + (prog[d] ? 'خلص ✓' : '—') + '</span></div>'));
        }
      });
    });
  } });

  /* 26) وضع الأمي */
  FEATURES.push({ key: 'big', title: 'وضع الأمي', sub: 'خط كبير وواضح', run: function () {
    fscreen('وضع الأمي', function (v) {
      var on = jget('feat.big', false);
      function draw() {
        v.innerHTML = '';
        v.appendChild(el('<div class="fthint">خط أكبر وتباعد أوسع، وبيخفي التفاصيل الطويلة ويسيب السؤال والإجابة. مناسب للي بيقرا بصعوبة.</div>'));
        var r = el('<div class="ftrow"><span class="t">الوضع الكبير</span><span class="c">' + (on ? 'أيوه' : 'لأ') + '</span></div>');
        r.onclick = function () { on = !on; jset('feat.big', on); applyBig(); draw(); };
        v.appendChild(r);
        v.appendChild(el('<div class="ftcard"><div class="ftq">مثال: ' + esc('كم عدد سور القرآن الكريم؟') + '</div><div class="fta">' + esc('١١٤ سورة') + '</div></div>'));
      }
      draw();
    });
  } });
  function applyBig() {
    var on = jget('feat.big', false);
    document.documentElement.setAttribute('data-ftbig', on ? '1' : '0');
    var st = document.getElementById('ftbigcss');
    if (on && !st) {
      st = document.createElement('style'); st.id = 'ftbigcss';
      st.textContent = 'html[data-ftbig="1"] .ftq{font-size:25px;line-height:1.9}'
        + 'html[data-ftbig="1"] .fta{font-size:23px;line-height:2}'
        + 'html[data-ftbig="1"] .ftsec{font-size:16px}'
        + 'html[data-ftbig="1"] #view .tile{font-size:22px;padding:20px}'
        + 'html[data-ftbig="1"] #view .row{font-size:20px;padding:16px}'
        + 'html[data-ftbig="1"] .ftbody{padding:16px 16px 60px}';
      document.head.appendChild(st);
    }
  }

  /* 27) الخط الزمني التفاعلي */
  FEATURES.push({ key: 'timeline', title: 'الخط الزمني التفاعلي', sub: 'ترتيب القصص', run: function () {
    ready(function (b) {
      fscreen('الخط الزمني', function (v) {
        var groups = (W.SECGROUPS && W.SECGROUPS[4]) || [];
        v.appendChild(el('<div class="fthint">الدروب بترتيب ورودها في المحتوى. دوس على أي درب تفتح خطواته بالترتيب.</div>'));
        groups.forEach(function (g, ix) {
          var cards = b.filter(function (c) { return c.sec && g[1].indexOf(c.sec[0]) >= 0; });
          if (!cards.length) cards = byName(b, g[0]);
          var r = el('<div class="ftrow"><span class="t">' + ar(ix + 1) + '. ' + esc(g[0]) + '</span><span class="c">' + ar(cards.length) + ' كارت</span></div>');
          r.onclick = function () {
            fscreen(g[0], function (v2) {
              cards.forEach(function (c, k) {
                var row = el('<div class="ftrow"><span class="t">' + ar(k + 1) + '. ' + esc(String(c.q).slice(0, 70)) + '</span><span class="c">›</span></div>');
                row.onclick = function () { fscreen('خطوة ' + ar(k + 1), function (v3) { v3.appendChild(el(cardHTML(c))); }); };
                v2.appendChild(row);
              });
            });
          };
          v.appendChild(r);
        });
      });
    });
  } });

  /* 28) زر الرجوع الذكي */
  FEATURES.push({ key: 'smartback', title: 'زر الرجوع الذكي', sub: 'يرجّعك لمكانك', run: function () {
    fscreen('زر الرجوع الذكي', function (v) {
      var last = jget('feat.last', null);
      v.appendChild(el('<div class="fthint">التطبيق بيفتكر آخر شاشة فتحتها. الزرار العايم بيرجّعك لآخر مكان بدل ما تبدأ من الأول.</div>'));
      if (last) v.appendChild(el('<div class="ftpill">آخر مكان: ' + esc(last.title || last.key) + '</div>'));
      var on = jget('feat.fab', true);
      var r = el('<div class="ftrow"><span class="t">الزرار العايم</span><span class="c">' + (on ? 'ظاهر' : 'مخفي') + '</span></div>');
      r.onclick = function () { jset('feat.fab', !on); on = !on; fab(); fclose(); openFeature('smartback'); };
      v.appendChild(r);
      var b1 = el('<button class="ftbtn">ارجع لآخر مكان</button>');
      b1.onclick = function () { if (last && last.key) { fclose(); openFeature(last.key); } };
      v.appendChild(b1);
    });
  } });
  function fab() {
    var on = jget('feat.fab', true);
    var el0 = document.getElementById('ftfab');
    if (!on) { if (el0 && el0.parentNode) el0.parentNode.removeChild(el0); return; }
    if (el0) return;
    var b = el('<button id="ftfab" aria-label="رجوع" style="position:absolute;left:14px;bottom:10px;z-index:60;width:48px;height:48px;border-radius:50%;border:0;background:#25d08c;color:#04140c;font-size:24px;font-weight:700;box-shadow:0 6px 18px rgba(0,0,0,.4)">\u2039</button>');
    b.onclick = function () {
      if (stackOv.length) { fclose(); return; }
      var last = jget('feat.last', null);
      if (last && last.key) openFeature(last.key);
      else W.scrollTo(0, 0);
    };
    var host = document.querySelector('main') || document.body;
    host.appendChild(b);
  }

  /* 29) نصف إجابة */
  FEATURES.push({ key: 'half', title: 'نصف إجابة', sub: 'تلميح قبل الإجابة', run: function () {
    ready(function (b) {
      fscreen('نصف إجابة', function (v) {
        var c = pick(b.filter(function (x) { return String(x.a || '').length > 20; }));
        if (!c) c = pick(b);
        var full = String(c.a || '');
        var half = full.slice(0, Math.max(6, Math.ceil(full.length / 2)));
        v.appendChild(el('<div class="fthint">بيوريك نص الإجابة الأول، وتكمّل لما تحب.</div>'));
        v.appendChild(el('<div class="ftcard"><div class="ftq">' + esc(c.q) + '</div><div class="fta">' + esc(half) + '…</div></div>'));
        var box = el('<div></div>'); v.appendChild(box);
        var b1 = el('<button class="ftbtn">كمّل الإجابة</button>');
        b1.onclick = function () {
          box.innerHTML = '';
          box.appendChild(el('<div class="ftcard"><div class="fta">' + esc(full) + '</div>' + (c.ex ? '<div class="ftsec"><b>الدليل:</b> ' + esc(c.ex) + '</div>' : '') + (c.src ? '<div class="ftsec">' + esc(c.src) + '</div>' : '') + '</div>'));
          b1.style.display = 'none';
        };
        var b2 = el('<button class="ftbtn ghost">كارت تاني</button>');
        b2.onclick = function () { fclose(); openFeature('half'); };
        v.appendChild(b1); v.appendChild(b2);
      });
    });
  } });

  /* 30) صفحة واحدة ١٠ كروت */
  FEATURES.push({ key: 'ten', title: 'صفحة واحدة ١٠ كروت', sub: 'مراجعة سريعة', run: function () {
    ready(function (b) {
      fscreen('١٠ كروت في صفحة', function (v) {
        var page = jget('feat.tenPage', 0) || 0;
        function draw() {
          v.innerHTML = '';
          var start = (page * 10) % Math.max(1, b.length - 10);
          var items = b.slice(start, start + 10);
          v.appendChild(el('<div class="ftpill">صفحة ' + ar(page + 1) + ' · كروت ' + ar(start + 1) + '–' + ar(start + items.length) + '</div>'));
          items.forEach(function (c) {
            v.appendChild(el('<div class="ftcard" style="padding:10px;margin-bottom:8px"><div class="ftq" style="font-size:16px;margin-bottom:6px">' + esc(c.q) + '</div><div class="fta" style="font-size:15px">' + esc(c.a) + '</div></div>'));
          });
          var bar = el('<div class="ftbar2"><button class="ftbtn ghost">\u2039 صفحة قبل</button><button class="ftbtn">صفحة بعد \u203A</button></div>');
          var bs = bar.querySelectorAll('button');
          bs[0].onclick = function () { page = Math.max(0, page - 1); jset('feat.tenPage', page); draw(); };
          bs[1].onclick = function () { page = page + 1; jset('feat.tenPage', page); draw(); };
          v.appendChild(bar);
        }
        draw();
      });
    });
  } });

  /* 31) آية وحديث جنب بعض */
  FEATURES.push({ key: 'ayahhadith', title: 'آية وحديث جنب بعض', sub: 'الاتنين مع بعض', run: function () {
    ready(function (b) {
      fscreen('آية وحديث جنب بعض', function (v) {
        var quran = b.filter(function (c) { return c.sec && c.sec[0] >= 1 && c.sec[0] <= 2; });
        var hadith = b.filter(function (c) { return c.kind === 'cards_5' || (c.sec && c.sec[0] === 5); });
        if (!quran.length) quran = b;
        if (!hadith.length) hadith = b;
        var a = pick(quran), h = pick(hadith);
        v.appendChild(el('<div class="fthint">آية من القرآن جنب حديث — للتدبر مع بعض.</div>'));
        var wrap = el('<div style="display:flex;gap:10px;align-items:flex-start;flex-wrap:wrap"></div>');
        var c1 = el('<div style="flex:1;min-width:150px"></div>');
        c1.appendChild(el('<div class="ftpill">آية</div>'));
        c1.appendChild(el(cardHTML(a, { badge: false })));
        var c2 = el('<div style="flex:1;min-width:150px"></div>');
        c2.appendChild(el('<div class="ftpill">حديث</div>'));
        c2.appendChild(el(cardHTML(h, { badge: false })));
        wrap.appendChild(c1); wrap.appendChild(c2);
        v.appendChild(wrap);
        var b1 = el('<button class="ftbtn">زوج تاني</button>');
        b1.onclick = function () { fclose(); openFeature('ayahhadith'); };
        v.appendChild(b1);
      });
    });
  } });

  /* 32) صدّر قسم */
  FEATURES.push({ key: 'export', title: 'صدّر قسم', sub: 'نزّل القسم ملف', run: function () {
    ready(function (b) {
      fscreen('صدّر قسم', function (v) {
        var sg = secGroups(b).sort(function (x, y) { return y.cards.length - x.cards.length; });
        var ps = sg.length ? sg.map(function (g) { return [g.id, g.name, g.cards.length]; }) : ((W.SECMETA && W.SECMETA.p) || []).slice();
        v.appendChild(el('<div class="fthint">' + ar(ps.length) + ' قسم فيه كروت. اختار قسم وتنزّل كل كروته ملف نصي، أو تنسخه.</div>'));
        var inp = el('<input class="search" type="search" placeholder="دوّر على قسم…" style="width:100%;padding:12px;border-radius:12px;border:0;margin-bottom:10px" data-nodigits="1" />');
        v.appendChild(inp);
        var list = el('<div></div>'); v.appendChild(list);
        function draw() {
          var q = norm(inp.value.trim());
          list.innerHTML = '';
          ps.filter(function (x) { return !q || norm(x[1]).indexOf(q) >= 0; }).slice(0, 40).forEach(function (x) {
            var r = el('<div class="ftrow"><span class="t">' + esc(x[1]) + '</span><span class="c">' + ar(x[2]) + '</span></div>');
            r.onclick = function () {
              var cards = b.filter(function (c) { return c.sec && c.sec[0] === x[0]; });
              var txt = cards.map(function (c, i) { return (i + 1) + ') ' + c.q + '\n' + c.a + (c.ex ? '\n' + c.ex : '') + (c.src ? '\nالمصدر: ' + c.src : ''); }).join('\n\n');
              var head = x[1] + ' — ' + cards.length + ' كارت\n\n';
              try {
                var blob = new Blob([head + txt], { type: 'text/plain;charset=utf-8' });
                var a = document.createElement('a');
                a.href = URL.createObjectURL(blob);
                a.download = 'noor-' + x[0] + '.txt';
                document.body.appendChild(a); a.click(); document.body.removeChild(a);
              } catch (e) {}
              var msg = copyText(head + txt);
              fscreen('اتصدّر', function (v2) {
                v2.appendChild(el('<div class="ftpill">' + esc(x[1]) + ' — ' + ar(cards.length) + ' كارت</div>'));
                v2.appendChild(el('<div class="fthint">' + (msg ? 'اتنسخ كمان على الحافظة.' : 'لو التحميل مش شغال، النسخ اتعمل.') + '</div>'));
              });
            };
            list.appendChild(r);
          });
        }
        inp.oninput = draw;
        draw();
      });
    });
  } });


  /* 33) الأنبياء في سطر */
  FEATURES.push({ key: 'oneline', title: 'الأنبياء في سطر', sub: 'كل نبي في سطر', run: function () {
    ready(function (b) {
      fscreen('الأنبياء في سطر', function (v) {
        var P = W.FT_PROPHETS || {};
        var names = Object.keys(P);
        v.appendChild(el('<div class="fthint">' + ar(names.length) + ' نبي، كل واحد في سطر. دوس على أي اسم تفتح كروته.</div>'));
        names.forEach(function (n) {
          var r = el('<div class="ftcard" style="cursor:pointer;padding:12px"><div class="ftq" style="font-size:17px;margin-bottom:6px">' + esc(n) + '</div><div style="font-size:14px;line-height:1.8;opacity:.9">' + esc(P[n]) + '</div></div>');
          r.onclick = function () {
            var groups = (W.SECGROUPS && W.SECGROUPS[4]) || [];
            var g = null;
            groups.forEach(function (x) { if (!g && norm(x[0]) === norm(n)) g = x; });
            var cards = g ? b.filter(function (c) { return c.sec && g[1].indexOf(c.sec[0]) >= 0; }) : [];
            if (!cards.length) cards = byName(b, n);
            fscreen(n, function (v2) {
              v2.appendChild(el('<div class="ftcard"><div style="font-size:15px;line-height:1.9">' + esc(P[n]) + '</div></div>'));
              v2.appendChild(el('<div class="ftpill">' + ar(cards.length) + ' كارت</div>'));
              cards.slice(0, 120).forEach(function (c) { v2.appendChild(el(cardHTML(c, { badge: false }))); });
            });
          };
          v.appendChild(r);
        });
      });
    });
  } });


  /* 34) قصة قبل ما تنام */
  FEATURES.push({ key: 'bedtime', title: 'قصة قبل ما تنام', sub: 'حكاية على مراحل', run: function () {
    ready(function (b) {
      fscreen('قصة قبل ما تنام', function (v) {
        var groups = (W.SECGROUPS && W.SECGROUPS[4]) || [];
        v.appendChild(el('<div class="fthint">اختار قصة، وهتتفتح على مراحل قصيرة تناسب قبل النوم.</div>'));
        groups.forEach(function (g) {
          var cards = b.filter(function (c) { return c.sec && g[1].indexOf(c.sec[0]) >= 0; });
          if (!cards.length) cards = byName(b, g[0]);
          if (!cards.length) return;
          var r = el('<div class="ftrow"><span class="t">' + esc(g[0]) + '</span><span class="c">' + ar(Math.min(cards.length, 10)) + ' مرحلة</span></div>');
          r.onclick = function () {
            var pool = cards.slice(0, 10), i = 0;
            fscreen(g[0], function (v2) {
              function draw() {
                v2.innerHTML = '';
                v2.appendChild(el('<div class="ftpill">مرحلة ' + ar(i + 1) + ' من ' + ar(pool.length) + '</div>'));
                v2.appendChild(el(cardHTML(pool[i], { badge: false })));
                var bar = el('<div class="ftbar2"><button class="ftbtn ghost">\u2039 قبل</button><button class="ftbtn">اللي بعدها \u203A</button></div>');
                var bs = bar.querySelectorAll('button');
                bs[0].onclick = function () { if (i > 0) i--; draw(); };
                bs[1].onclick = function () { if (i < pool.length - 1) i++; else { jadd('feat.seen', pool[i].id); } draw(); };
                v2.appendChild(bar);
              }
              draw();
            });
          };
          v.appendChild(r);
        });
      });
    });
  } });

  /* 35) أماكن القصة */
  FEATURES.push({ key: 'places', title: 'أماكن القصة', sub: 'الكروت اللي فيها مكان', run: function () {
    ready(function (b) {
      fscreen('أماكن القصة', function (v) {
        var PL = ['مكة', 'المدينة', 'بيت المقدس', 'مصر', 'الشام', 'بابل', 'الطور', 'مدين', 'نينوى', 'سبأ', 'اليمن', 'الحجاز'];
        v.appendChild(el('<div class="fthint">دوس على المكان تشوف الكروت اللي بتذكر المكان ده.</div>'));
        PL.forEach(function (pl) {
          var cards = byName(b, pl);
          var r = el('<div class="ftrow"><span class="t">' + esc(pl) + '</span><span class="c">' + ar(cards.length) + '</span></div>');
          r.onclick = function () {
            fscreen(pl, function (v2) {
              v2.appendChild(el('<div class="fthint">' + ar(cards.length) + ' كارت بيذكر ' + esc(pl) + '</div>'));
              cards.slice(0, 120).forEach(function (c) { v2.appendChild(el(cardHTML(c, { badge: false }))); });
            });
          };
          v.appendChild(r);
        });
      });
    });
  } });

  /* 36) الفرق بين */
  FEATURES.push({ key: 'diff', title: 'الفرق بين', sub: 'قارن موضوعين', run: function () {
    ready(function (b) {
      fscreen('الفرق بين', function (v) {
        var sg = secGroups(b).sort(function (x, y) { return y.cards.length - x.cards.length; }).slice(0, 40);
        if (sg.length < 2) { v.appendChild(el('<div class="fthint">محتاج قسمين على الأقل.</div>')); return; }
        var pickA = null, pickB = null;
        v.appendChild(el('<div class="fthint">اختار موضوعين وشوف كروتهم جنب بعض.</div>'));
        function row(label, cb) {
          var r = el('<div class="ftrow"><span class="t">' + label + '</span><span class="c">›</span></div>');
          r.onclick = function () {
            fscreen('اختار', function (v2) {
              sg.forEach(function (g) {
                var rr = el('<div class="ftrow"><span class="t">' + esc(g.name) + '</span><span class="c">' + ar(g.cards.length) + '</span></div>');
                rr.onclick = function () { cb(g); fclose(); fclose(); openFeature('diff'); };
                v2.appendChild(rr);
              });
            });
          };
          v.appendChild(r);
        }
        var a = el('<div class="ftrow"><span class="t">الموضوع الأول</span><span class="c">›</span></div>');
        a.onclick = function () {
          fscreen('الموضوع الأول', function (v2) {
            sg.forEach(function (g) {
              var rr = el('<div class="ftrow"><span class="t">' + esc(g.name) + '</span><span class="c">' + ar(g.cards.length) + '</span></div>');
              rr.onclick = function () { pickA = g; fclose(); show(); };
              v2.appendChild(rr);
            });
          });
        };
        var bRow = el('<div class="ftrow"><span class="t">الموضوع التاني</span><span class="c">›</span></div>');
        bRow.onclick = function () {
          fscreen('الموضوع التاني', function (v2) {
            sg.forEach(function (g) {
              var rr = el('<div class="ftrow"><span class="t">' + esc(g.name) + '</span><span class="c">' + ar(g.cards.length) + '</span></div>');
              rr.onclick = function () { pickB = g; fclose(); show(); };
              v2.appendChild(rr);
            });
          });
        };
        var out = el('<div></div>');
        function show() {
          v.appendChild(a); v.appendChild(bRow); v.appendChild(out);
          if (!pickA || !pickB) return;
          out.innerHTML = '';
          var wrap = el('<div style="display:flex;gap:8px;align-items:flex-start;flex-wrap:wrap"></div>');
          [pickA, pickB].forEach(function (g) {
            var col = el('<div style="flex:1;min-width:150px"></div>');
            col.appendChild(el('<div class="ftpill">' + esc(g.name) + ' · ' + ar(g.cards.length) + '</div>'));
            g.cards.slice(0, 3).forEach(function (c) { col.appendChild(el(cardHTML(c, { badge: false }))); });
            wrap.appendChild(col);
          });
          out.appendChild(wrap);
        }
        show();
      });
    });
  } });

  /* 37) قارن بين نبيين */
  FEATURES.push({ key: 'two', title: 'قارن بين نبيين', sub: 'جنب بعض', run: function () {
    ready(function (b) {
      fscreen('قارن بين نبيين', function (v) {
        var P = W.FT_PROPHETS || {};
        var names = Object.keys(P);
        v.appendChild(el('<div class="fthint">اختار نبيين وتشوف سطر كل واحد وعدد كروته جنب بعض.</div>'));
        var sel = [];
        names.forEach(function (n) {
          var r = el('<div class="ftrow"><span class="t">' + esc(n) + '</span><span class="c">' + ar(byName(b, n).length) + '</span></div>');
          r.onclick = function () {
            if (sel.indexOf(n) >= 0) { sel = sel.filter(function (x) { return x !== n; }); }
            else { if (sel.length >= 2) sel.shift(); sel.push(n); }
            draw();
          };
          v.appendChild(r);
        });
        var out = el('<div></div>');
        v.appendChild(el('<div class="fthint">اكتب كلمة من السؤال، وهنجيب الكارت ومصدره، وتقدر تنسخه أو تسمعه.</div>'));
        v.appendChild(out);
        function draw() {
          out.innerHTML = '';
          if (sel.length < 2) { out.appendChild(el('<div class="fthint">مختار: ' + ar(sel.length) + ' من ٢</div>')); return; }
          var wrap = el('<div style="display:flex;gap:8px;flex-wrap:wrap"></div>');
          sel.forEach(function (n) {
            var col = el('<div style="flex:1;min-width:150px"></div>');
            col.appendChild(el('<div class="ftpill">' + esc(n) + ' · ' + ar(byName(b, n).length) + ' كارت</div>'));
            col.appendChild(el('<div class="ftcard"><div style="font-size:15px;line-height:1.9">' + esc(P[n] || '') + '</div></div>'));
            wrap.appendChild(col);
          });
          out.appendChild(wrap);
        }
        draw();
      });
    });
  } });


  /* 38) وضع السفر */
  FEATURES.push({ key: 'travel', title: 'وضع السفر', sub: 'قراية مختصرة', run: function () {
    ready(function (b) {
      fscreen('وضع السفر', function (v) {
        var on = jget('feat.travel', false);
        function draw() {
          v.innerHTML = '';
          v.appendChild(el('<div class="fthint">وضع مختصر للسفر: كارت واحد في الشاشة، ومكانك محفوظ، وكل حاجة شغالة أوفلاين من غير نت.</div>'));
          var r = el('<div class="ftrow"><span class="t">الوضع المختصر</span><span class="c">' + (on ? 'شغال' : 'مقفول') + '</span></div>');
          r.onclick = function () { on = !on; jset('feat.travel', on); draw(); };
          v.appendChild(r);
          var pos = jget('feat.pos', null);
          v.appendChild(el('<div class="ftrow"><span class="t">آخر مكان وقفت عنده</span><span class="c">' + (pos && typeof pos.i === 'number' ? 'كارت ' + ar(pos.i + 1) : 'لسه') + '</span></div>'));
          var b1 = el('<button class="ftbtn">اقرا كارت كارت</button>');
          b1.onclick = function () {
            var i = (pos && typeof pos.i === 'number') ? pos.i : 0;
            fscreen('قراية مختصرة', function (v2) {
              function draw2() {
                v2.innerHTML = '';
                var c = b[i % b.length];
                v2.appendChild(el('<div class="ftpill">' + ar(i + 1) + ' من ' + ar(b.length) + '</div>'));
                v2.appendChild(el(cardHTML(c)));
                jset('feat.pos', { i: i });
                var bar = el('<div class="ftbar2"><button class="ftbtn ghost">\u2039 قبل</button><button class="ftbtn">بعد \u203A</button></div>');
                var bs = bar.querySelectorAll('button');
                bs[0].onclick = function () { if (i > 0) i--; draw2(); };
                bs[1].onclick = function () { i++; draw2(); };
                v2.appendChild(bar);
              }
              draw2();
            });
          };
          v.appendChild(b1);
        }
        draw();
      });
    });
  } });

  /* 39) الجديد عندك */
  FEATURES.push({ key: 'newin', title: 'الجديد عندك', sub: 'اللي دخل جديد', run: function () {
    ready(function (b) {
      fscreen('الجديد عندك', function (v) {
        var ids = W.__NEW_SECTION_IDS || [];
        var ps = ((W.SECMETA && W.SECMETA.p) || []).filter(function (x) { return ids.indexOf(x[0]) >= 0; });
        var cardsBySec = {};
        b.forEach(function (c) { if (c.sec && ids.indexOf(c.sec[0]) >= 0) { (cardsBySec[c.sec[0]] = cardsBySec[c.sec[0]] || []).push(c); } });
        var total = 0;
        ps.forEach(function (x) { total += (cardsBySec[x[0]] || []).length; });
        v.appendChild(el('<div class="ftpill">' + ar(ps.length) + ' قسم جديد · ' + ar(total) + ' كارت</div>'));
        v.appendChild(el('<div class="fthint">دي الأقسام اللي دخلت التطبيق في آخر تحديث. دوس على أي قسم تفتح كروته.</div>'));
        if (!ps.length) { v.appendChild(el('<div class="fthint">مفيش أقسام جديدة في النسخة دي.</div>')); return; }
        ps.forEach(function (x) {
          var cards = cardsBySec[x[0]] || [];
          var r = el('<div class="ftrow"><span class="t">' + esc(x[1]) + '</span><span class="c">' + ar(cards.length) + ' جديد</span></div>');
          r.onclick = function () {
            fscreen(x[1], function (v2) {
              v2.appendChild(el('<div class="ftpill">جديد · ' + ar(cards.length) + ' كارت</div>'));
              cards.forEach(function (c) { v2.appendChild(el(cardHTML(c, { badge: false }))); });
            });
          };
          v.appendChild(r);
        });
      });
    });
  } });

  /* 40) الأسماء في كل قصة */
  FEATURES.push({ key: 'names', title: 'الأسماء في كل قصة', sub: 'مين ظهر في القصة', run: function () {
    ready(function (b) {
      fscreen('الأسماء في كل قصة', function (v) {
        var P = W.FT_PROPHETS || {};
        var all = Object.keys(P);
        v.appendChild(el('<div class="fthint">اختار قصة وتشوف أسماء الأنبياء التانية اللي بتتكرر في كروتها.</div>'));
        all.forEach(function (n) {
          var cards = byName(b, n);
          if (!cards.length) return;
          var text = cards.map(function (c) { return norm(c.q + ' ' + c.a); }).join(' ');
          var inside = all.filter(function (x) { return x !== n && text.indexOf(norm(x)) >= 0; });
          var r = el('<div class="ftrow"><span class="t">' + esc(n) + '</span><span class="c">' + ar(inside.length) + ' اسم</span></div>');
          r.onclick = function () {
            fscreen(n, function (v2) {
              v2.appendChild(el('<div class="ftpill">' + ar(cards.length) + ' كارت بذكر ' + esc(n) + '</div>'));
              if (inside.length) {
                v2.appendChild(el('<div class="fthint">أسماء ظاهرة كمان في الكروت: ' + inside.map(esc).join(' · ') + '</div>'));
              } else {
                v2.appendChild(el('<div class="fthint">مفيش أسماء أنبياء تانية ظاهرة في الكروت دي.</div>'));
              }
              cards.slice(0, 60).forEach(function (c) { v2.appendChild(el(cardHTML(c, { badge: false }))); });
            });
          };
          v.appendChild(r);
        });
      });
    });
  } });


  /* 41) الأربعين */
  FEATURES.push({ key: 'arbaeen', title: 'الأربعين', sub: '٤٠ حديث بالترتيب', run: function () {
    ready(function (b) {
      fscreen('الأربعين', function (v) {
        var ids = [3043, 3044];
        var cards = b.filter(function (c) { return c.sec && ids.indexOf(c.sec[0]) >= 0; });
        var done = jget('feat.arb', []) || [];
        v.appendChild(el('<div class="ftpill">' + ar(cards.length) + ' حديث · خلصت ' + ar(done.length) + '</div>'));
        v.appendChild(el('<div class="fthint">أحاديث الأربعين النووية بالترتيب. دوس على أي حديث تفتحه، وعلّم اللي خلصته.</div>'));
        if (!cards.length) { v.appendChild(el('<div class="fthint">محتوى الأربعين لسه مش محمّل.</div>')); return; }
        cards.forEach(function (c, ix) {
          var isDone = done.indexOf(c.id) >= 0;
          var r = el('<div class="ftrow"><span class="t">' + (isDone ? '✓ ' : '') + ar(ix + 1) + '. ' + esc(String(c.q).slice(0, 60)) + '</span><span class="c">›</span></div>');
          r.onclick = function () {
            fscreen('الحديث ' + ar(ix + 1), function (v2) {
              v2.appendChild(el(cardHTML(c)));
              var mk = el('<button class="ftbtn">' + (isDone ? 'شيل علامة الإتمام' : 'خلصته ✓') + '</button>');
              mk.onclick = function () {
                var d2 = jget('feat.arb', []) || [];
                var i2 = d2.indexOf(c.id);
                if (i2 >= 0) d2.splice(i2, 1); else d2.push(c.id);
                jset('feat.arb', d2);
                fclose(); openFeature('arbaeen');
              };
              v2.appendChild(mk);
            });
          };
          v.appendChild(r);
        });
      });
    });
  } });

  /* 42) دعاء الختم */
  FEATURES.push({ key: 'khatm', title: 'دعاء الختم', sub: 'دعاء ختم القرآن', run: function () {
    ready(function (b) {
      fscreen('دعاء الختم', function (v) {
        var cards = b.filter(function (c) { return c.sec && c.sec[0] === 3045; });
        v.appendChild(el('<div class="ftpill">' + ar(cards.length) + ' كارت</div>'));
        v.appendChild(el('<div class="fthint">كروت دعاء ختم القرآن مع مصدر كل كارت زي ما جت من وكيل المحتوى.</div>'));
        if (!cards.length) { v.appendChild(el('<div class="fthint">محتوى دعاء الختم لسه مش محمّل.</div>')); return; }
        cards.forEach(function (c) { v.appendChild(el(cardHTML(c))); });
      });
    });
  } });


  /* 43) آيات السجدة */
  FEATURES.push({ key: 'sajdah', title: 'آيات السجدة', sub: '١٤ موضع', run: function () {
    fscreen('آيات السجدة', function (v) {
      v.innerHTML = '';
      var D = W.SAJDA || [];
      if (!D.length) { v.appendChild(el('<div class="fthint">ملف آيات السجدة لسه ما وصلش.</div>')); return; }
      v.appendChild(el('<div class="fthint">' + ar(D.length) + ' موضع سجدة، بالنص العثماني زي ما هو.</div>'));
      D.forEach(function (x, i) {
        v.appendChild(el('<div class="ftcard"><div class="q">' + ar(i + 1) + '. سورة ' + esc(x.sura) + ' — آية ' + ar(x.aya) + '</div><div class="a">' + esc(x.text) + '</div></div>'));
      });
    });
  }});

  FEATURES.push({ key: 'ruqya', title: 'الرقية الشرعية', sub: '١٥ نص بالتكرار', run: function () {
    fscreen('الرقية الشرعية', function (v) {
      v.innerHTML = '';
      var D = W.RUQYA || [];
      if (!D.length) { v.appendChild(el('<div class="fthint">ملف الرقية لسه ما وصلش.</div>')); return; }
      v.appendChild(el('<div class="fthint">' + ar(D.length) + ' نص، اقرا كل واحد بعدد مراته.</div>'));
      D.forEach(function (x, i) {
        var card = el('<div class="ftcard"></div>');
        card.innerHTML = '<div class="q">' + ar(i + 1) + '. ' + esc(x.title) + '</div><div class="a">' + esc(x.text) + '</div>';
        var left = parseInt(x.repeat || 1, 10) || 1;
        var cnt = el('<button class="ftpill">' + ar(left) + ' مرة</button>');
        cnt.onclick = function () {
          left--;
          if (left <= 0) { cnt.textContent = 'تم ✔'; cnt.style.opacity = '0.6'; cnt.onclick = null; }
          else cnt.textContent = ar(left) + ' مرة';
        };
        card.appendChild(cnt);
        v.appendChild(card);
      });
    });
  }});

  FEATURES.push({ key: 'whatdo', title: 'ماذا أفعل لو', sub: 'مواقف وإجاباتها', run: function () {
    ready(function (b) {
      fscreen('ماذا أفعل لو', function (v) {
        var cards = b.filter(function (c) { return c.sec && c.sec[0] === 1521; });
        v.appendChild(el('<div class="ftpill">' + ar(cards.length) + ' موقف</div>'));
        v.appendChild(el('<div class="fthint">مواقف يومية وإجابتها بمصدرها. دوس على الموقف تشوف الإجابة.</div>'));
        if (!cards.length) { v.appendChild(el('<div class="fthint">المحتوى لسه مش محمّل.</div>')); return; }
        cards.forEach(function (c) {
          var r = el('<div class="ftrow"><span class="t">' + esc(String(c.q).slice(0, 80)) + '</span><span class="c">›</span></div>');
          r.onclick = function () { fscreen('موقف', function (v2) { v2.appendChild(el(cardHTML(c))); }); };
          v.appendChild(r);
        });
      });
    });
  } });


  /* سطر اللينك (شرح مرئي) بيتشال من العرض بس، البيانات زي ما هي */
  function ftNoUrl(x) {
    var t = String(x === undefined || x === null ? '' : x);
    if (!t) return t;
    t = t.split('\n').filter(function (ln) {
      if (/https?:\/\//.test(ln)) return false;
      if (/^\s*(شرح مرئي|رابط الفيديو|فيديو)\s*:?\s*$/.test(ln)) return false;
      return true;
    }).join('\n');
    return t.replace(/[ \t]{2,}/g, ' ').replace(/\n{3,}/g, '\n\n').replace(/\s+$/, '');
  }

  /* 46) متشابهات القرآن */
  FEATURES.push({ key: 'mutashabih', title: 'متشابهات القرآن', sub: '٥٠ زوج والفرق بينهم', run: function () {
    fscreen('متشابهات القرآن', function (v) {
      v.innerHTML = '';
      var D = W.MUT || [];
      if (!D.length && W.MUT_ALL && W.MUT_ALL.sections) {
        D = [];
        W.MUT_ALL.sections.forEach(function (s) {
          (s.cards || []).forEach(function (c) { D.push({ a: c.f, b: c.b, note: '', sec: s.name }); });
        });
      }
      if (!D.length) { v.appendChild(el('<div class="fthint">ملف المتشابهات لسه ما وصلش.</div>')); return; }
      v.appendChild(el('<div class="fthint">' + ar(D.length) + ' زوج متشابه من ملف المتشابهات. للبحث في الكل افتح «المتشابهات الكاملة».</div>'));
      D.slice(0, 60).forEach(function (x, i) {
        var bx = ftNoUrl(x.b);
        v.appendChild(el('<div class="ftcard"><div class="q">' + ar(i + 1) + '. (أ) ' + esc(x.a) + '</div><div class="a">' + esc(bx.slice(0, 400)) + (bx.length > 400 ? '…' : '') + '</div>' + (x.note ? '<div class="exp">الفرق: ' + esc(x.note) + '</div>' : '') + '</div>'));
      });
      if (D.length > 60) v.appendChild(el('<div class="fthint">معروض ٦٠ من ' + ar(D.length) + ' — الباقي في «المتشابهات الكاملة».</div>'));
    });
  }});

  FEATURES.push({ key: 'ahkam', title: 'أحكامي اليومية', sub: 'أحكام لليوم', run: function () {
    ready(function (b) {
      fscreen('أحكامي اليومية', function (v) {
        var cards = b.filter(function (c) { return c.sec && c.sec[0] === 1421; });
        v.appendChild(el('<div class="ftpill">' + ar(cards.length) + ' حكم</div>'));
        v.appendChild(el('<div class="fthint">أحكام يومية بمصدرها من وكيل المحتوى. دوس على أي حكم يفتح.</div>'));
        if (!cards.length) { v.appendChild(el('<div class="fthint">المحتوى لسه مش محمّل.</div>')); return; }
        cards.forEach(function (c) {
          var r = el('<div class="ftrow"><span class="t">' + esc(String(c.q).slice(0, 80)) + '</span><span class="c">›</span></div>');
          r.onclick = function () { fscreen('حكم', function (v2) { v2.appendChild(el(cardHTML(c))); }); };
          v.appendChild(r);
        });
      });
    });
  } });


  /* 48) قاموس أسماء الله */
  FEATURES.push({ key: 'asma', title: 'قاموس أسماء الله', sub: '٩٩ اسم + ٣٠ غير ثابت', run: function () {
    fscreen('قاموس أسماء الله', function (v) {
      v.innerHTML = '';
      var D = W.ASMA || [];
      if (!D.length) { v.appendChild(el('<div class="fthint">ملف أسماء الله لسه ما وصلش.</div>')); return; }
      var main = [], extra = [];
      D.forEach(function (x) { if (x.note) extra.push(x); else main.push(x); });
      var tab = 'main';
      function draw() {
        v.innerHTML = '';
        v.appendChild(el('<div class="fthint" style="text-align:center;font-weight:700">لفظ الجلالة: الله</div>'));
        var bar = el('<div style="display:flex;gap:6px;flex-wrap:wrap;margin:6px 0"></div>');
        [['main', 'الأسماء (' + ar(main.length) + ')'], ['extra', 'غير ثابت (' + ar(extra.length) + ')']].forEach(function (t) {
          var b = el('<button class="ftpill' + (tab === t[0] ? ' on' : '') + '">' + t[1] + '</button>');
          b.onclick = function () { tab = t[0]; draw(); };
          bar.appendChild(b);
        });
        v.appendChild(bar);
        if (tab === 'extra') v.appendChild(el('<div class="fthint">أسماء من روايات مش ثابتة، معروضة لوحدها ومش مخلوطة بالـ٩٩.</div>'));
        (tab === 'main' ? main : extra).forEach(function (x, i) {
          var card = el('<div class="ftcard"></div>');
          var h = '<div class="q">' + ar(i + 1) + '. ' + esc(x.name) + '</div><div class="a">' + esc(x.meaning || '') + '</div>';
          if (x.explain) h += '<div class="exp">' + esc(x.explain) + '</div>';
          if (x.proof) h += '<div class="exp">الدليل: ' + esc(x.proof) + '</div>';
          else if (x.name === 'الجواد') h += '<div class="exp">مفيش نص ثابت يثبت الاسم ده.</div>';
          if (x.note) h += '<div class="exp">' + esc(x.note) + '</div>';
          card.innerHTML = h;
          v.appendChild(card);
        });
      }
      draw();
    });
  }});

  FEATURES.push({ key: 'simnames', title: 'المتشابه في الأسماء', sub: 'أسماء قريبة من بعض', run: function () {
    ready(function (b) {
      fscreen('المتشابه في الأسماء', function (v) {
        var P = W.FT_PROPHETS || {};
        var all = Object.keys(P);
        function dist(a, b) {
          a = norm(a); b = norm(b);
          var m = a.length, n = b.length, i, j, prev = [], cur = [];
          for (j = 0; j <= n; j++) prev[j] = j;
          for (i = 1; i <= m; i++) {
            cur = [i];
            for (j = 1; j <= n; j++) {
              cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1));
            }
            prev = cur;
          }
          return prev[n];
        }
        var pairs = [];
        for (var i = 0; i < all.length; i++) for (var j = i + 1; j < all.length; j++) {
          var d = dist(all[i], all[j]);
          if (d <= 2) pairs.push([all[i], all[j], d]);
        }
        pairs.sort(function (x, y) { return x[2] - y[2]; });
        v.appendChild(el('<div class="ftpill">' + ar(pairs.length) + ' زوج متشابه</div>'));
        v.appendChild(el('<div class="fthint">أسماء أنبياء قريبة في الرسم أو الحروف، عشان متتلخبطش بينهم. دوس على أي زوج تفتح سطر كل واحد وكروته.</div>'));
        if (!pairs.length) { v.appendChild(el('<div class="fthint">مفيش أزواج متشابهة في القايمة الحالية.</div>')); return; }
        pairs.forEach(function (pr) {
          var r = el('<div class="ftrow"><span class="t">' + esc(pr[0]) + ' ↔ ' + esc(pr[1]) + '</span><span class="c">فرق ' + ar(pr[2]) + '</span></div>');
          r.onclick = function () {
            fscreen(pr[0] + ' / ' + pr[1], function (v2) {
              [pr[0], pr[1]].forEach(function (n) {
                v2.appendChild(el('<div class="ftpill">' + esc(n) + ' · ' + ar(byName(b, n).length) + ' كارت</div>'));
                v2.appendChild(el('<div class="ftcard"><div style="font-size:15px;line-height:1.9">' + esc(P[n] || '') + '</div></div>'));
              });
            });
          };
          v.appendChild(r);
        });
      });
    });
  } });

  /* ---------- تركيب المربعات على الرئيسية ---------- */
  function injectHome() {
    var v = document.getElementById('view');
    if (!v) return;
    var grid = v.querySelector('.grid');
    if (!grid) return;
    if (v.querySelector('#ftgrid')) { applyOrder(); return; }
    var g = el('<div class="grid" id="ftgrid" style="margin-top:10px"></div>');
    if (grid.parentNode) grid.parentNode.insertBefore(g, grid); else v.appendChild(g);
    /* المربعات على دفعات: أول ٤٠ على طول، والباقي في الخلفية */
    var _i = 0, _chunk = 40, _seen = {};
    function _addTiles() {
      var end = Math.min(_i + _chunk, FEATURES.length);
      for (; _i < end; _i++) {
        var f = FEATURES[_i];
        if (!f || _seen[f.key]) continue;
        _seen[f.key] = 1;
        var t = el('<div class="tile" data-ft="' + f.key + '">' + esc(f.title) + '<small>' + esc(f.sub || '') + '</small></div>');
        (function (key) { t.onclick = function () { openFeature(key); }; })(f.key);
        g.appendChild(t);
      }
      if (_i < FEATURES.length) {
        if (W.requestIdleCallback) W.requestIdleCallback(_addTiles, { timeout: 300 });
        else setTimeout(_addTiles, 16);
      } else {
        applyOrder();
        try { if (W.__GROUP_TILES) W.__GROUP_TILES(g); } catch (e) {}
        try { applyHidden(); } catch (e) {}
        W.__TILES_READY = 1;
      }
    }
    _addTiles();
  }
  function applyOrder() {
    var ord = jget('feat.order', null);
    if (!Array.isArray(ord) || !ord.length) return;
    var v = document.getElementById('view');
    if (!v) return;
    var all = {};
    Array.prototype.forEach.call(v.querySelectorAll('.tile'), function (t) {
      var k = t.getAttribute('data-sec') !== null ? 'sec:' + t.getAttribute('data-sec') : 'a:' + (t.getAttribute('data-a') || '') + '|ft:' + (t.getAttribute('data-ft') || '');
      all[k] = t;
    });
    ord.forEach(function (k) {
      var t = all[k];
      if (!t) return;
      var parent = t.parentNode;
      if (parent) parent.appendChild(t);
    });
  }
  function openFeature(key) {
    try { jset('feat.last', { key: key, title: key, at: Date.now() }); } catch (e) {}
    var f = null;
    FEATURES.forEach(function (x) { if (x.key === key) f = x; });
    if (!f) return;
    f.run();
  }
  W.__FT_OPEN = openFeature;
  /* عرض القسم: إجابات / تفاصيل / قراءة متواصلة / ملخص */
  FEATURES.push({ key: 'readmode', title: 'قسم الأسئلة والتفاصيل', sub: 'أسئلة · تفاصيل · قصص متواصلة · ملخص', run: function () {
    fscreen('الأقسام', function (v) {
      ready(function (b) {
        v.innerHTML = '';
        var SH = W.SHORT_SEC || {};
        var seen = {}, secs = [];
        (b || []).forEach(function (c) { if (c.sec && !seen[String(c.sec[0])]) { seen[String(c.sec[0])] = 1; secs.push(c.sec); } });
        secs.sort(function (x, y) { return (SH[y[0]] ? 1 : 0) - (SH[x[0]] ? 1 : 0); });
        if (!secs.length) { v.appendChild(el('<div class="fthint">مفيش أقسام متاحة.</div>')); return; }
        v.appendChild(el('<div class="fthint">' + ar(secs.length) + ' قسم. افتح القسم تلاقي: قسم الأسئلة · قسم التفاصيل · قصص متواصلة · ملخص.</div>'));
        var list = el('<div class="ftlist"></div>');
        secs.forEach(function (s) {
          var n = (b || []).filter(function (c) { return c.sec && String(c.sec[0]) === String(s[0]); }).length;
          var row = el('<div class="ftrow"><span class="r">' + esc(s[1]) + '</span><span class="c">' + ar(n) + ' كارت' + (SH[s[0]] ? ' · ملخص' : '') + '</span></div>');
          row.onclick = function () { openSec(s[0], s[1]); };
          list.appendChild(row);
        });
        v.appendChild(list);
        function dkey(c) {
          var d = (W.__DT || {})[c.q] || c.dt;
          if (d && d.y != null) return [d.y, d.m || 0, d.d || 0];
          return null;
        }
        function openSec(p, name) {
          v.innerHTML = '';
          var cards = (b || []).filter(function (c) { return c.sec && String(c.sec[0]) === String(p); });
          if (cards.length) { try { noteLast(name, cards[0].a); } catch (e) {} }
          var tabs = [['ans', 'قسم الأسئلة'], ['det', 'قسم التفاصيل'], ['flow', 'قصص متواصلة'], ['short', 'ملخص']];
          var mode = 'ans';
          var bar = el('<div></div>');
          bar.style.cssText = 'display:flex;gap:6px;margin:8px 0;flex-wrap:wrap';
          var body = el('<div></div>');
          body.style.cssText = 'display:block;margin-top:6px';
          v.appendChild(el('<div class="fthint">' + esc(name) + ' · ' + ar(cards.length) + ' كارت</div>'));
          v.appendChild(bar);
          v.appendChild(body);
          function draw() {
            bar.innerHTML = '';
            tabs.forEach(function (t) {
              var x = el('<button class="ftpill' + (mode === t[0] ? ' on' : '') + '">' + t[1] + '</button>');
              x.onclick = function () { mode = t[0]; draw(); };
              bar.appendChild(x);
            });
            body.innerHTML = '';
            if (mode === 'short') {
              var items = SH[p];
              if (!items || !items.length) { body.appendChild(el('<div class="fthint">الملخص لسه ما وصلش للقسم ده.</div>')); return; }
              body.appendChild(el('<div class="fthint">ملخص إضافي، مش بديل عن القسم.</div>'));
              items.forEach(function (it) {
                body.appendChild(el('<div class="ftcard"><div class="q">' + esc(it[0]) + '</div><div class="a">' + esc(it[1]) + '</div></div>'));
              });
              return;
            }
            if (!cards.length) { body.appendChild(el('<div class="fthint">مفيش كروت في القسم ده.</div>')); return; }
            if (mode === 'flow') {
              var ord = cards.slice().sort(function (a, c) {
                var ka = dkey(a), kc = dkey(c);
                if (ka && kc) return (ka[0] - kc[0]) || (ka[1] - kc[1]) || (ka[2] - kc[2]);
                if (ka) return -1;
                if (kc) return 1;
                return 0;
              });
              var WHY = W.__WHY || {};
              var datedN = ord.filter(function (c) { return dkey(c); }).length;
              var ordMsg = datedN ? ('القسم كله مرة واحدة، الأقدم الأول (' + arD(datedN) + ' من ' + arD(ord.length) + ' عليهم تاريخ)، وكل حاجة قصة كاملة.')
                                  : 'القسم كله مرة واحدة بترتيب المحتوى الأصلي — مفيش تواريخ مسجلة لكروت القسم ده.';
              body.appendChild(el('<div class="fthint">' + ordMsg + '</div>'));
              ord.forEach(function (c, i) {
                var story = el('<div class="ftcard"></div>');
                var _d = (W.__DT || {})[c.q]; var when = (_d && _d.y != null) ? ' <span class="exp">[' + arD(_d.y) + ((_d.h === 'ميلادي') ? ' م' : ' هـ') + ']</span>' : '';
                story.innerHTML = '<div class="q" style="color:#cfe9d8;font-weight:700;margin-bottom:6px">' + ar(i + 1) + '. ' + esc(c.q) + '</div><div class="a" style="color:#f2fbf5">' + esc(c.a) + '</div>' + when;
                var w = WHY[c.q] || {};
                var row = el('<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px"></div>');
                var extra = el('<div class="exp"></div>');
                var btns = [['تفسير', c.ex], ['تفاصيل', c.details || c.d], ['ليه نزلت', w.why], ['ليه في الوقت ده', w.timing]];
                btns.forEach(function (b) {
                  if (!b[1]) return;
                  var btn = el('<button class="ftpill">' + b[0] + '</button>');
                  btn.onclick = function () { extra.innerHTML = esc(b[1]); };
                  row.appendChild(btn);
                });
                if (row.children.length) { story.appendChild(row); story.appendChild(extra); }
                body.appendChild(story);
              });
              return;
            }
            if (mode === 'det') {
              cards.forEach(function (c) {
                var box = el('<div class="ftcard"></div>');
                var h2 = '<div class="q">' + esc(c.q) + '</div>';
                h2 += '<div class="a">' + esc(c.a) + '</div>';
                if (c.ex) h2 += '<div class="exp">' + esc(c.ex) + '</div>';
                if (c.details) h2 += '<div class="exp">' + esc(c.details) + '</div>';
                if (c.src) h2 += '<div class="exp">المصدر: ' + esc(c.src) + '</div>';
                var _d2 = (W.__DT || {})[c.q]; if (_d2 && _d2.y != null) h2 += '<div class="exp">التاريخ: ' + arD(_d2.y) + ((_d2.h === 'ميلادي') ? ' م' : ' هـ') + '</div>';
                box.innerHTML = h2;
                var rel = cards.filter(function (o) { return o !== c; }).slice(0, 3);
                if (rel.length) {
                  var rrow = el('<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px"></div>');
                  rel.forEach(function (o) {
                    var rb = el('<button class="ftpill">شوف كمان</button>');
                    rb.onclick = function () { var nb = el('<div class="ftcard"><div class="q">' + esc(o.q) + '</div><div class="a">' + esc(o.a) + '</div></div>'); box.appendChild(nb); rb.remove(); };
                    rrow.appendChild(rb);
                  });
                  box.appendChild(rrow);
                }
                body.appendChild(box);
              });
              return;
            }
            cards.forEach(function (c) {
              var box = el('<div class="ftcard"></div>');
              var opts = [];
              (c.w || []).forEach(function (w) { opts.push([w, 0]); });
              opts.push([c.a, 1]);
              for (var i = opts.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = opts[i]; opts[i] = opts[j]; opts[j] = t; }
              var hh = '<div class="q">' + esc(c.q) + '</div>';
              box.innerHTML = hh;
              var fb = el('<div class="exp"></div>');
              opts.forEach(function (o, i) {
                var btn = el('<div class="exp" style="cursor:pointer">' + ar(i + 1) + ') ' + esc(o[0]) + '</div>');
                btn.onclick = function () {
                  fb.innerHTML = o[1] ? 'صح ✔ — ' + esc(c.a) + (c.ex ? '<br>' + esc(c.ex) : '') : 'غلط ✘ — الإجابة: ' + esc(c.a);
                };
                box.appendChild(btn);
              });
              box.appendChild(fb);
              body.appendChild(box);
            });
          }
          draw();
          var bk = el('<button class="ftbtn">رجوع للأقسام</button>');
          bk.onclick = function () { v.innerHTML = ''; v.appendChild(list); };
          v.appendChild(bk);
        }
      });
    });
  }});

  /* اسأل التطبيق — بحث ذكي محلي بدون نت */
  FEATURES.push({ key: 'askai', title: 'اسأل التطبيق', sub: 'بحث ذكي في المحتوى', run: function () {
    fscreen('اسأل التطبيق', function (v) {
      v.innerHTML = '';
      v.appendChild(el('<div class="fthint">اكتب سؤالك بأي صياغة، وهندوّر في كل كروت التطبيق من غير نت. لو مفيش حاجة مطابقة هنقولك.</div>'));
      var inp = el('<input class="search" type="search" placeholder="اكتب سؤالك…" style="width:100%;padding:12px;border-radius:12px;border:0;margin:8px 0">');
      v.appendChild(inp);
      var go = el('<button class="ftbtn">دوّر</button>');
      v.appendChild(go);
      var out = el('<div></div>');
      v.appendChild(out);
      var DIAC = /[\u064B-\u0652\u0670\u0640]/g;
      var STOP = { 'من': 1, 'في': 1, 'علي': 1, 'على': 1, 'عن': 1, 'ايه': 1, 'ما': 1, 'هو': 1, 'هي': 1, 'الذي': 1, 'التي': 1, 'كان': 1, 'كانت': 1, 'يا': 1, 'هل': 1, 'مين': 1, 'امتي': 1, 'فين': 1, 'ازاي': 1, 'ليه': 1, 'و': 1, 'او': 1, 'ثم': 1, 'قد': 1, 'كل': 1, 'ده': 1, 'دي': 1 };
      var SYN = { 'صلي': 'صلاة', 'يصلي': 'صلاة', 'صلاه': 'صلاة', 'صوم': 'صيام', 'يصوم': 'صيام', 'صام': 'صيام', 'نبي': 'انبياء', 'رسول': 'انبياء', 'انبياء': 'انبياء', 'ملائكه': 'ملائكة', 'شيطان': 'شيطان', 'قران': 'قران', 'حديث': 'حديث', 'دعاء': 'دعاء', 'ادعيه': 'دعاء', 'زكاه': 'زكاة', 'حج': 'حج', 'جنه': 'جنة', 'نار': 'نار', 'موت': 'موت', 'قبر': 'قبر', 'توبه': 'توبة', 'استغفار': 'استغفار', 'سحر': 'سحر', 'حسد': 'حسد', 'رؤيا': 'رؤى', 'حلم': 'رؤى', 'احلام': 'رؤى' };
      function norm(t) {
        t = String(t || '').replace(DIAC, '');
        t = t.replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/[^\u0621-\u064Aa-z0-9 ]/g, ' ');
        return t.replace(/\s+/g, ' ').trim().toLowerCase();
      }
      function toks(t) {
        var a = norm(t).split(' '), o = [];
        a.forEach(function (w) {
          if (w.length < 2 || STOP[w]) return;
          o.push(SYN[w] || w);
        });
        return o;
      }
      function search(q) {
        var ts = toks(q);
        if (!ts.length) return [];
        var bank = W.__FTBANK || [];
        var res = [];
        for (var i = 0; i < bank.length; i++) {
          var c = bank[i];
          var qn = norm(c.q), an = norm(c.a), en = norm(c.ex || '') + ' ' + norm(c.details || '') + ' ' + norm(c.src || '');
          var sc = 0;
          for (var j = 0; j < ts.length; j++) {
            var t = ts[j];
            if (qn.indexOf(t) >= 0) sc += 4;
            if (an.indexOf(t) >= 0) sc += 3;
            if (en.indexOf(t) >= 0) sc += 1;
          }
          if (sc > 0) res.push({ c: c, s: sc });
        }
        res.sort(function (x, y) { return y.s - x.s; });
        return res.slice(0, 6);
      }
      function run() {
        out.innerHTML = '';
        var q = inp.value.trim();
        if (!q) return;
        var r = search(q);
        if (!r.length) {
          out.appendChild(el('<div class="ftcard"><div class="q">مش موجود في التطبيق</div><div class="a">مالقيتش إجابة للسؤال ده في محتوى التطبيق، ومش هخترع إجابة. جرّب كلمة أقصر أو اسم نبي أو موضوع.</div></div>'));
          return;
        }
        var top = r[0].c;
        var srcTop = (top.sec ? String(top.sec[1]) : '') + (top.src ? ' — ' + String(top.src) : '');
        out.appendChild(el('<div class="ftcard"><div class="q">الإجابة</div><div class="a">' + esc(String(top.a || '')) + '</div>' + (srcTop ? '<div class="exp">المصدر: ' + esc(srcTop) + '</div>' : '<div class="exp">المصدر: محتوى التطبيق</div>') + '</div>'));
        if (r.length > 1) out.appendChild(el('<div class="fthint">وكمان ' + ar(r.length - 1) + ' نتيجة قريبة:</div>'));
        r.forEach(function (x) {
          var c = x.c;
          var box = el('<div class="ftcard"></div>');
          var h = '<div class="q">' + esc(c.q) + '</div><div class="a">' + esc(c.a) + '</div>';
          if (c.ex) h += '<div class="exp">' + esc(c.ex) + '</div>';
          if (c.sec) h += '<div class="exp">القسم: ' + esc(c.sec[1]) + '</div>';
          box.innerHTML = h;
          out.appendChild(box);
        });
      }
      go.onclick = run;
      inp.onkeydown = function (e) { if (e.key === 'Enter') run(); };
    });
  }});

  /* البحث بالتاريخ الهجري */
  FEATURES.push({ key: 'datesearch', title: 'البحث بالتاريخ', sub: 'كل اللي حصل في سنة أو يوم', run: function () {
    fscreen('البحث بالتاريخ', function (v) {
      v.innerHTML = '';
      v.appendChild(el('<div class="fthint">بيتحمّل المحتوى… لو مظهرش، اقفل وافتح الشاشة تاني.</div>'));
      try { if (W.FT_api && W.FT_api.ensure) W.FT_api.ensure(function () {}); } catch (e) {}
      ready(function (b) {
        var tries = 0;
        (function tick() {
          var dtOK = Object.keys(W.__DT || {}).length > 0;
          var bank = (b && b.length) ? b : (W.__FTBANK || []);
          if ((dtOK && bank.length) || ++tries > 150) { build(v, bank); return; }
          setTimeout(tick, 100);
        })();
      });
    });
    function fmtDate(d) {
      if (!d || d.y == null) return '';
      var cal = (d.h === 'ميلادي') ? 'م' : 'هـ';
      return ar(d.y) + (d.m ? '/' + ar(d.m) : '') + (d.d ? '/' + ar(d.d) : '') + ' ' + cal;
    }
    function build(v, bankArg) {
      v.innerHTML = '';
      var DT = W.__DT || {};
      var bank = bankArg || ((W.__FTBANK && W.__FTBANK.length) ? W.__FTBANK : []);
      var years = {};
      Object.keys(DT).forEach(function (q) {
        var d = DT[q];
        if (d && d.y != null) {
          if (!years[d.y]) years[d.y] = { n: 0, m: 0 };
          years[d.y].n++;
          if (d.h === 'ميلادي') years[d.y].m = 1;
        }
      });
      var ys = Object.keys(years).map(Number).sort(function (a, b2) { return a - b2; });
      function calOf(y) { return (years[y] && years[y].m) ? 'م' : 'هـ'; }
      if (!ys.length) { v.appendChild(el('<div class="fthint">التواريخ لسه ما وصلتش. اقفل الشاشة وافتحها تاني بعد ثانية.</div>')); return; }
      if (!bank.length) { v.appendChild(el('<div class="fthint">البنك لسه بيتحمّل… استنى ثانية وجرّب تاني.</div>')); return; }
      v.appendChild(el('<div class="fthint">التواريخ المتاحة: ' + ar(ys.length) + ' سنة · هـ هجري، م ميلادي. اكتب سنة أو اختار من اللي تحت.</div>'));
      var inp = el('<input type="number" placeholder="السنة" style="width:100%;padding:12px;border-radius:12px;border:1px solid rgba(255,255,255,.25);background:#0e1116;color:#e9f5ee;margin:8px 0">');
      v.appendChild(inp);
      var out = el('<div></div>');
      v.appendChild(out);
      var chips = el('<div style="display:flex;gap:6px;flex-wrap:wrap;margin:8px 0"></div>');
      ys.forEach(function (y) {
        var bt = el('<button class="ftpill">' + ar(y) + ' ' + calOf(y) + '</button>');
        bt.onclick = function () { inp.value = y; run(); };
        chips.appendChild(bt);
      });
      v.appendChild(chips);
      function run() {
        out.innerHTML = '';
        DT = W.__DT || {};
        var y = parseInt(inp.value, 10);
        if (!y) return;
        var hits = [];
        bank.forEach(function (c) { var d = DT[c.q]; if (d && d.y === y) hits.push({ c: c, d: d }); });
        if (!hits.length) { out.appendChild(el('<div class="fthint">مفيش كروت بتاريخ ' + ar(y) + ' ' + calOf(y) + '. لو الكرت مالوش تاريخ مش هيظهر هنا.</div>')); return; }
        hits.sort(function (a, b2) { return ((a.d.m || 0) - (b2.d.m || 0)) || ((a.d.d || 0) - (b2.d.d || 0)); });
        out.appendChild(el('<div class="fthint">' + ar(hits.length) + ' كارت في سنة ' + ar(y) + ' ' + calOf(y) + '، بترتيب الشهور والأيام:</div>'));
        hits.forEach(function (h) {
          var when = fmtDate(h.d);
          var box = el('<div class="ftcard"></div>');
          var s2 = '<div class="ftq">' + esc(h.c.q) + '</div><div class="fta">' + esc(h.c.a) + '</div>';
          if (h.c.ex) s2 += '<div class="exp">' + esc(h.c.ex) + '</div>';
          if (when) s2 += '<div class="exp">التاريخ: ' + when + '</div>';
          box.innerHTML = s2;
          out.appendChild(box);
        });
      }
      inp.onkeydown = function (e) { if (e.key === 'Enter') run(); };
      var go = el('<button class="ftbtn">دوّر</button>');
      go.onclick = run;
      v.appendChild(go);
    }
  }});

  /* ===== قسم الألعاب ===== */
  var GAMES = [
    ['وصّل', 'match', 'توصّل السؤال بإجابته الصح من بين اختيارات. المناسب للأقسام اللي فيها أسئلة وإجابات.'],
    ['الترتيب', 'order', 'رتّب الكروت في ترتيبها الصح. المناسب للأحداث والقصص اللي لها تسلسل.'],
    ['خمن قبل ما تشوف', 'guess', 'الإجابة مستخبية، تخمّن الأول وبعدين تفتحها. مناسب لأي قسم.'],
    ['اكتب الإجابة', 'typein', 'تختبر نفسك بالكتابة بدل الاختيارات. مناسب للمراجعة.'],
    ['تحدي اليوم', 'challenge', '١٠ أسئلة كل يوم من كل المحتوى.'],
    ['درب الحكاية', 'path', 'قصة نبي بالترتيب خطوة خطوة.'],
    ['الخط الزمني التفاعلي', 'timeline', 'ترتيب القصص زمنيًا على خط واحد.'],
    ['نصف إجابة', 'half', 'تلميح قبل ما تظهر الإجابة الكاملة.'],
    ['اقلب زي الكتاب', 'flip', 'صفحة صفحة زي الكتاب.'],
    ['صح ولا غلط', 'tfgame', 'بيان ظاهر، وتقول صح ولا غلط، وبيوضّح الإجابة الصح.'],
    ['كلمة ناقصة', 'gapgame', 'جملة من الإجابة وفيها كلمة ناقصة، تختار الكلمة الصح.'],
    ['مين صاحب الحكاية', 'whogame', 'كارتين من نفس القسم، تختار مين الشخصية اللي الحكاية عنها.']
  ];
  function findFeature(key) {
    for (var i = 0; i < FEATURES.length; i++) if (FEATURES[i].key === key) return FEATURES[i];
    return null;
  }
  function rand10(bank, n) {
    var a = bank.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a.slice(0, n || 10);
  }
  FEATURES.push({ key: 'gameshub', title: 'قسم الألعاب', sub: 'كل الألعاب من المحرك الجديد', run: function () {
    fscreen('قسم الألعاب', function (v) {
      v.innerHTML = '';
      var ALL = (W.__GX && W.__GX.games) ? W.__GX.games() : [];
      if (!ALL.length) { v.appendChild(el('<div class="fthint">حزمة الألعاب لسه ما وصلتش.</div>')); return; }
      var types = {}; ALL.forEach(function (g) { types[g.type] = 1; });
      var items = ALL.reduce(function (a, g) { return a + g.bank.length; }, 0);
      v.appendChild(el('<div class="fthint">' + ar(ALL.length) + ' لعبة · ' + ar(Object.keys(types).length) + ' ميكانيكا · ' + ar(items) + ' عنصر.</div>'));
      var list = el('<div class="ftlist"></div>');
      ALL.forEach(function (g) {
        var lab = (W.__GX && W.__GX.label) ? W.__GX.label(g.type) : g.type;
        var row = el('<div class="ftrow"><span class="r">' + esc(g.name) + '</span><span class="c">' + esc(lab) + ' \u00B7 ' + ar(g.bank.length) + '</span></div>');
        row.onclick = function () { if (W.__GX && W.__GX.levels) W.__GX.levels(g.id); };
        list.appendChild(row);
      });
      v.appendChild(list);
    });
  }});

  /* صح ولا غلط */
  FEATURES.push({ key: 'tfgame', title: 'صح ولا غلط', sub: 'بيان وتقول صح ولا غلط', run: function () {
    fscreen('صح ولا غلط', function (v) {
      v.innerHTML = '';
      var C = (W.GAMEC || {}).truefalse || [];
      if (!C.length) { v.appendChild(el('<div class="fthint">محتوى اللعبة لسه ما وصلش.</div>')); return; }
      var qs = shuffle(C).slice(0, 10), i = 0, sc = 0;
      function draw() {
        v.innerHTML = '';
        if (i >= qs.length) return scoreCard(v, sc, qs.length, function () { i = 0; sc = 0; draw(); });
        var x = qs[i];
        v.appendChild(el('<div class="fthint">' + ar(i + 1) + ' من ' + ar(qs.length) + '</div>'));
        v.appendChild(el('<div class="ftcard"><div class="a">' + esc(x.q) + '</div></div>'));
        var fb = el('<div class="exp"></div>');
        var bt = el('<button class="ftpill">صح</button>');
        var bf = el('<button class="ftpill">غلط</button>');
        var answered = false;
        function answer(said) {
          if (answered) return;
          answered = true;
          bt.disabled = true; bf.disabled = true;
          bt.style.opacity = '.45'; bf.style.opacity = '.45';
          if (!!said === !!x.t) { sc++; fb.innerHTML = 'صح ✔'; } else fb.innerHTML = 'غلط ✘';
          if (x.why) fb.innerHTML += '<br>' + esc(x.why);
          i++; var n = el('<button class="ftbtn">اللي بعده</button>'); n.onclick = draw; v.appendChild(n);
        }
        bt.onclick = function () { answer(true); };
        bf.onclick = function () { answer(false); };
        v.appendChild(bt); v.appendChild(bf); v.appendChild(fb);
      }
      draw();
    });
  }});

  FEATURES.push({ key: 'gapgame', title: 'كلمة ناقصة', sub: 'كمّل الجملة بالكلمة الصح', run: function () {
    fscreen('كلمة ناقصة', function (v) {
      v.innerHTML = '';
      var C = (W.GAMEC || {}).missing || [];
      if (!C.length) { v.appendChild(el('<div class="fthint">محتوى اللعبة لسه ما وصلش.</div>')); return; }
      var qs = shuffle(C).slice(0, 10), i = 0, sc = 0;
      function draw() {
        v.innerHTML = '';
        if (i >= qs.length) return scoreCard(v, sc, qs.length, function () { i = 0; sc = 0; draw(); });
        var x = qs[i], opts = [x.a], answered = false;
        shuffle(C).forEach(function (o) { if (opts.length < 4 && o.a && opts.indexOf(o.a) < 0) opts.push(o.a); });
        opts = shuffle(opts);
        v.appendChild(el('<div class="fthint">' + ar(i + 1) + ' من ' + ar(qs.length) + '</div>'));
        v.appendChild(el('<div class="ftcard"><div class="a">' + esc(x.s) + '</div></div>'));
        var fb = el('<div class="exp"></div>');
        opts.forEach(function (o) {
          var b = el('<button class="ftpill">' + esc(o) + '</button>');
          b.onclick = function () { if (answered) return; answered = true; Array.prototype.forEach.call(v.querySelectorAll('.ftpill'), function (q) { q.disabled = true; q.style.opacity = '.45'; }); if (o === x.a) { sc++; fb.innerHTML = 'صح ✔'; } else fb.innerHTML = 'غلط ✘ — الصح: ' + esc(x.a); i++; var n = el('<button class="ftbtn">اللي بعده</button>'); n.onclick = draw; v.appendChild(n); };
          v.appendChild(b);
        });
        v.appendChild(fb);
      }
      draw();
    });
  }});

  FEATURES.push({ key: 'whogame', title: 'مين صاحب الحكاية', sub: 'اقرا الحكاية واختار', run: function (v0) {
    fscreen('مين صاحب الحكاية', function (v) {
      v.innerHTML = '';
      var C = (W.GAMEC || {}).who || [];
      if (!C.length) { v.appendChild(el('<div class="fthint">محتوى اللعبة لسه ما وصلش.</div>')); return; }
      var qs = shuffle(C).slice(0, 8), i = 0, sc = 0;
      function draw() {
        v.innerHTML = '';
        if (i >= qs.length) return scoreCard(v, sc, qs.length, function () { i = 0; sc = 0; draw(); });
        var x = qs[i], opts = [x.who];
        shuffle(C).forEach(function (o) { if (opts.length < 4 && o.who && opts.indexOf(o.who) < 0) opts.push(o.who); });
        opts = shuffle(opts);
        v.appendChild(el('<div class="fthint">' + ar(i + 1) + ' من ' + ar(qs.length) + ' — مين صاحب الحكاية دي؟</div>'));
        v.appendChild(el('<div class="ftcard"><div class="a">' + esc(x.story) + '</div></div>'));
        var fb = el('<div class="exp"></div>');
        opts.forEach(function (o) {
          var b = el('<button class="ftpill">' + esc(o) + '</button>');
          b.onclick = function () { if (o === x.who) { sc++; fb.innerHTML = 'صح ✔'; } else fb.innerHTML = 'غلط ✘ — الصح: ' + esc(x.who); i++; var n = el('<button class="ftbtn">اللي بعده</button>'); n.onclick = draw; v.appendChild(n); };
          v.appendChild(b);
        });
        v.appendChild(fb);
      }
      draw();
    });
  }});

  function ptimes(lat, lng, tz, date) {
    var D = Math.floor((Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) - Date.UTC(date.getFullYear(), 0, 1)) / 86400000) + 1;
    var g = 2 * Math.PI / 365 * (D - 1 + 0.5);
    var eq = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
    var decl = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
    var la = lat * Math.PI / 180;
    function hourAngle(alt) {
      var a = alt * Math.PI / 180;
      var cosH = (Math.sin(a) - Math.sin(la) * Math.sin(decl)) / (Math.cos(la) * Math.cos(decl));
      if (cosH > 1 || cosH < -1) return null;
      return Math.acos(cosH) * 180 / Math.PI;
    }
    function tm(ha, dir) { return (12 + tz - lng / 15 - eq / 60) + dir * ha / 15; }
    function fmt(x) {
      if (x == null) return '—';
      var h = Math.floor(x), m = Math.round((x - h) * 60);
      if (m === 60) { m = 0; h++; }
      return (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m;
    }
    var fajrH = hourAngle(-19.5), riseH = hourAngle(-0.833), ishaH = hourAngle(-17.5);
    var asrAlt = Math.atan(1 / (1 + Math.tan(Math.abs(la - decl)))) * 180 / Math.PI;
    var asrH = hourAngle(asrAlt);
    var dhuhr = 12 + tz - lng / 15 - eq / 60;
    return [
      ['الفجر', fmt(tm(fajrH, -1))],
      ['الشروق', fmt(tm(riseH, -1))],
      ['الظهر', fmt(dhuhr)],
      ['العصر', fmt(tm(asrH, 1))],
      ['المغرب', fmt(tm(riseH, 1))],
      ['العشاء', fmt(tm(ishaH, 1))]
    ];
  }
  FEATURES.push({ key: 'prayer', title: 'مواقيت الصلاة', sub: 'بدون نت، بحساب فلكي', run: function () {
    fscreen('مواقيت الصلاة', function (v) {
      v.innerHTML = '';
      var CITIES = { 'إدكو': [31.3078, 30.2981, 2], 'القاهرة': [30.0444, 31.2357, 2], 'الإسكندرية': [31.2001, 29.9187, 2], 'المنصورة': [31.0409, 31.3785, 2], 'أسيوط': [27.1809, 31.1837, 2], 'أسوان': [24.0889, 32.8998, 2], 'مكة': [21.4225, 39.8262, 3], 'المدينة': [24.4672, 39.6111, 3], 'الرياض': [24.7136, 46.6753, 3] };
      var cur = localStorage.getItem('feat.prayerCity') || 'إدكو';
      var sel = el('<select style="width:100%;padding:10px;border-radius:12px;border:0;margin:6px 0"></select>');
      Object.keys(CITIES).forEach(function (c) {
        var o = el('<option>' + c + '</option>');
        if (c === cur) o.selected = true;
        sel.appendChild(o);
      });
      v.appendChild(el('<div class="fthint">المدينة:</div>'));
      v.appendChild(sel);
      var out = el('<div></div>');
      v.appendChild(out);
      function draw() {
        out.innerHTML = '';
        var co = CITIES[sel.value] || CITIES['إدكو'];
        var now = new Date();
        var t = ptimes(co[0], co[1], co[2], now);
        t.forEach(function (r) {
          out.appendChild(el('<div class="ftrow"><span class="r">' + r[0] + '</span><span class="c">' + r[1] + '</span></div>'));
        });
        out.appendChild(el('<div class="fthint">الصلاة الجاية والعدّاد في كارت الرئيسية. هنا تختار مدينتك وتشوف مواقيت النهاردة كاملة.</div>'));
        var remMin = parseInt(localStorage.getItem('feat.prayerRemind') || '0', 10);
        if (remMin > 0) {
          var bs = el('<button class="ftbtn">فعّل تنبيه الصلوات النهاردة</button>');
          bs.onclick = function () {
            var n = 0;
            t.forEach(function (r) {
              var q = r[1].split(':');
              var d = new Date();
              d.setHours(parseInt(q[0], 10), parseInt(q[1], 10), 0, 0);
              var ms = d.getTime() - remMin * 60000;
              if (ms > Date.now()) { try { if (window.Noor && Noor.schedule) Noor.schedule(ms, '09-takbir.mp3', 'قبل صلاة ' + r[0]); n++; } catch (e) {} }
            });
            out.appendChild(el('<div class="fthint">اتظبط ' + ar(n) + ' تنبيه قبل الصلاة بـ' + ar(remMin) + ' دقيقة.</div>'));
          };
          out.appendChild(bs);
        }
        var pl = el('<button class="ftbtn">اسمع الأذان</button>');
        pl.onclick = function () { try { var a = new Audio(AUDIO_ADHAN); a.play(); } catch (e) { out.appendChild(el('<div class="fthint">مش قادر يشغّل الصوت.</div>')); } };
        out.appendChild(pl);
        out.appendChild(el('<div class="fthint">الحساب فلكي على إحداثيات المدينة، بدون نت.</div>'));
      }
      sel.onchange = function () { localStorage.setItem('feat.prayerCity', sel.value); draw(); };
      draw();
    });
  }});

  /* ===== الأذكار: كل ذكر لوحده ===== */
  FEATURES.push({ key: 'adhkar', title: 'الأذكار', sub: 'كل ذكر لوحده', run: function () {
    fscreen('الأذكار', function (v) {
      v.innerHTML = '';
      var A = W.ADHKAR || [];
      if (!A.length) {
        v.appendChild(el('<div class="fthint">ملف الأذكار لسه ما وصلش. الشاشة جاهزة ومستنية النص من كاتب المحتوى، ومش هنكتب ذكر من عندنا.</div>'));
        return;
      }
      var groups = {};
      A.forEach(function (x) { var g = x.g || 'أذكار'; (groups[g] = groups[g] || []).push(x); });
      Object.keys(groups).forEach(function (g) {
        v.appendChild(el('<div class="fthint">' + esc(g) + ' — ' + ar(groups[g].length) + ' ذكر</div>'));
        groups[g].forEach(function (x) {
          var card = el('<div class="ftcard"></div>');
          card.innerHTML = '<div class="a">' + esc(x.t) + '</div>';
          var left = parseInt(x.c || 1, 10) || 1;
          var cnt = el('<button class="ftpill">' + ar(left) + ' مرة</button>');
          cnt.onclick = function () {
            left--;
            if (left <= 0) { cnt.textContent = 'تم ✔'; cnt.style.opacity = '0.6'; cnt.onclick = null; }
            else cnt.textContent = ar(left) + ' مرة';
          };
          card.appendChild(cnt);
          v.appendChild(card);
        });
      });
    });
  }});

  /* ===== اقرا واخد حسنات ===== */
  FEATURES.push({ key: 'readmany', title: 'اقرا واخد حسنات', sub: 'كروت · أحاديث · قصص الأنبياء', run: function () {
    fscreen('اقرا واخد حسنات', function (v) {
      ready(function (b) {
        var QAS = W.QASAS || [];
        var mode = 'cards', page = 0;
        function draw() {
          v.innerHTML = '';
          var bar = el('<div style="display:flex;gap:6px;flex-wrap:wrap;margin:6px 0"></div>');
          [['cards', 'كروت (' + ar((b || []).length) + ')'], ['hadith', 'أحاديث (' + ar(W.__HAD_SIZE || 0) + ')'], ['qasas', 'قصص الأنبياء (' + ar(QAS.length) + ')']].forEach(function (t) {
            var p = el('<button class="ftpill' + (mode === t[0] ? ' on' : '') + '">' + t[1] + '</button>');
            p.onclick = function () { mode = t[0]; page = 0; draw(); };
            bar.appendChild(p);
          });
          v.appendChild(bar);
          var n = parseInt(localStorage.getItem('feat.readCount') || '0', 10);
          v.appendChild(el('<div class="fthint">قريت لحد دلوقتي ' + ar(n) + ' حاجة.</div>'));
          var big = el('<div class="ftcard"></div>');
          var h = '', count = 0;
          if (mode === 'cards') {
            var pool = rand10(b || [], 40);
            pool.forEach(function (c, i) { h += '<p><b style="color:#cfe9d8">' + ar(i + 1) + '. ' + esc(c.q) + '</b><br>' + esc(c.a) + (c.ex ? '<br>' + esc(c.ex) : '') + '</p>'; });
            count = pool.length;
            big.innerHTML = h;
            v.appendChild(big);
          } else if (mode === 'hadith') {
            var TP = W.HAD_TOPICS || {};
            var chips = el('<div style="display:flex;gap:6px;flex-wrap:wrap;margin:6px 0"></div>');
            var cur = window.__hTopic || '';
            var all = el('<button class="ftpill' + (cur === '' ? ' on' : '') + '">الكل</button>');
            all.onclick = function () { window.__hTopic = ''; page = 0; draw(); };
            chips.appendChild(all);
            Object.keys(TP).forEach(function (t) {
              if (t === 'عام') return;
              var b = el('<button class="ftpill' + (cur === t ? ' on' : '') + '">' + esc(t) + '</button>');
              b.onclick = function () { window.__hTopic = t; page = 0; draw(); };
              chips.appendChild(b);
            });
            var gen = el('<button class="ftpill' + (cur === 'عام' ? ' on' : '') + '">عام</button>');
            gen.onclick = function () { window.__hTopic = 'عام'; page = 0; draw(); };
            chips.appendChild(gen);
            v.appendChild(chips);
            var HAD = W.__HAD || {};
            var idxs = null;
            if (cur) { idxs = (TP[cur] || []).slice(page * 20, page * 20 + 20); if (!idxs.length) { v.appendChild(el('<div class="fthint">مفيش أحاديث أكتر في الموضوع ده.</div>')); return; } }
            var start = idxs ? idxs[0] : page * 20;
            var ci = Math.floor(start / 500), off = idxs ? (start % 500) : (start % 500);
            if (!HAD[ci]) {
              v.appendChild(el('<div class="fthint">بيحمّل الأحاديث…</div>'));
              var sc = document.createElement('script');
              sc.src = 'data/hadith/h' + (ci < 10 ? '0' + ci : ci) + '.js';
              sc.onload = function () { draw(); };
              document.body.appendChild(sc);
              return;
            }
            var chunk = HAD[ci] || [];
            var slice;
            if (idxs) {
              slice = [];
              idxs.forEach(function (gi) {
                var c2 = HAD[Math.floor(gi / 500)];
                if (c2 && c2[gi % 500]) slice.push(c2[gi % 500]);
              });
            } else { slice = chunk.slice(off, off + 20); }
            slice.forEach(function (x, i) { h += '<p><b style="color:#cfe9d8">' + ar(start + i + 1) + '. </b>' + esc(x.t) + '<br><span class="exp">' + esc(x.s) + '</span></p>'; });
            count = slice.length;
            big.innerHTML = h;
            v.appendChild(big);
            var nx = el('<button class="ftbtn">٢٠ حديث كمان</button>');
            nx.onclick = function () { page++; draw(); };
            v.appendChild(nx);
          } else {
            if (!QAS.length) { v.appendChild(el('<div class="fthint">ملف القصص لسه ما وصلش.</div>')); return; }
            QAS.forEach(function (x) {
              var row = el('<div class="ftrow"><span class="r">' + esc(x.title) + '</span><span class="c">اقرا ›</span></div>');
              row.onclick = function () {
                v.innerHTML = '';
                v.appendChild(el('<div class="fthint">' + esc(x.title) + '</div>'));
                var box = el('<div class="ftcard"></div>');
                box.innerHTML = String(x.body).split('\n').map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('');
                v.appendChild(box);
                var done = el('<button class="ftbtn">خلصت القراية</button>');
                done.onclick = function () {
                  var t = parseInt(localStorage.getItem('feat.readCount') || '0', 10) + 1;
                  localStorage.setItem('feat.readCount', String(t));
                  v.innerHTML = '';
                  v.appendChild(el('<div class="ftcard"><div class="q">تمام</div><div class="a">الإجمالي بقى ' + ar(t) + '.</div></div>'));
                };
                v.appendChild(done);
              };
              v.appendChild(row);
            });
            return;
          }
          var bdone = el('<button class="ftbtn">خلصت القراية</button>');
          bdone.onclick = function () {
            var t = parseInt(localStorage.getItem('feat.readCount') || '0', 10) + count;
            localStorage.setItem('feat.readCount', String(t));
            v.innerHTML = '';
            v.appendChild(el('<div class="ftcard"><div class="q">تمام</div><div class="a">قريت ' + ar(count) + '. الإجمالي بقى ' + ar(t) + '.</div></div>'));
          };
          v.appendChild(bdone);
        }
        draw();
      });
    });
  }});

  /* ===== محركات الألعاب الجديدة ===== */
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function secNames(b) { var s = {}, o = []; (b || []).forEach(function (c) { if (c.sec) { var k = String((c.sec||[])[0]); var nm = (c.sec||[])[1] || ('قسم ' + k); if (!s[k]) { s[k] = nm; o.push([k, nm]); } } }); return o; }
  function scoreCard(v, score, total, again) {
    v.innerHTML = '';
    v.appendChild(el('<div class="ftcard"><div class="q">خلصت</div><div class="a">نتيجتك: ' + ar(score) + ' من ' + ar(total) + '</div></div>'));
    var b = el('<button class="ftbtn">العب تاني</button>'); b.onclick = again; v.appendChild(b);
  }

  /* تصنيف: الكارت في أنهي قسم */
  FEATURES.push({ key: 'sortgame', title: 'تصنيف', sub: 'حط الكارت في قسمه', run: function () {
    fscreen('تصنيف', function (v) {
      ready(function (b) {
        var secs = secNames(b||[]).filter(function (s) { return (b||[]).filter(function (c) { return c.sec && String((c.sec||[])[0]) === s[0]; }).length >= 2; });
        if (secs.length < 4) { v.innerHTML = ''; v.appendChild(el('<div class="fthint">مفيش محتوى كفاية.</div>')); return; }
        var qs = shuffle(b||[]).slice(0, 10), i = 0, sc = 0;
        function draw() {
          v.innerHTML = '';
          if (i >= qs.length) return scoreCard(v, sc, qs.length, function () { i = 0; sc = 0; draw(); });
          var c = qs[i], right = (c.sec||[])[1];
          var opts = [right];
          shuffle(secs).forEach(function (s) { if (opts.length < 4 && opts.indexOf(s[1]) < 0) opts.push(s[1]); });
          opts = shuffle(opts);
          v.appendChild(el('<div class="fthint">' + ar(i + 1) + ' من ' + ar(qs.length) + ' — الكارت ده تبع أنهي قسم؟</div>'));
          v.appendChild(el('<div class="ftcard"><div class="a">' + esc(c.a) + '</div></div>'));
          var fb = el('<div class="exp"></div>');
          opts.forEach(function (o) {
            var bt = el('<button class="ftpill">' + esc(o) + '</button>');
            bt.onclick = function () { if (o === right) { sc++; fb.innerHTML = 'صح ✔'; } else fb.innerHTML = 'غلط ✘ — الصح: ' + esc(right); i++; var n = el('<button class="ftbtn">اللي بعده</button>'); n.onclick = draw; v.appendChild(n); };
            v.appendChild(bt);
          });
          v.appendChild(fb);
        }
        draw();
      });
    });
  }});

  /* سحب وإفلات: دوس الكارت ثم دوس مكانه */
  FEATURES.push({ key: 'draggame', title: 'سحب وإفلات', sub: 'دوس الكارت ودوس مكانه', run: function () {
    fscreen('سحب وإفلات', function (v) {
      ready(function (b) {
        var qs = shuffle(b||[]).slice(0, 8), i = 0, sc = 0;
        function draw() {
          v.innerHTML = '';
          if (i >= qs.length) return scoreCard(v, sc, qs.length, function () { i = 0; sc = 0; draw(); });
          var c = qs[i], right = (c.sec||[])[1];
          var slots = shuffle(secNames(b||[])).slice(0, 3);
          if (!slots.some(function (s) { return s[1] === right; })) slots[0] = [String((c.sec||[])[0]), right];
          slots = shuffle(slots);
          v.appendChild(el('<div class="fthint">' + ar(i + 1) + ' من ' + ar(qs.length) + ' — دوس على الكارت، وبعدين دوس على المكان الصح.</div>'));
          var card = el('<div class="ftcard" style="cursor:pointer"><div class="a">' + esc(c.a) + '</div></div>');
          var picked = false;
          card.onclick = function () { picked = true; card.style.border = '2px solid #6fe0a0'; };
          v.appendChild(card);
          var fb = el('<div class="exp"></div>');
          slots.forEach(function (s) {
            var slot = el('<div class="ftrow"><span class="r">' + esc(s[1]) + '</span><span class="c">حط هنا</span></div>');
            slot.onclick = function () {
              if (!picked) { fb.innerHTML = 'دوس على الكارت الأول.'; return; }
              if (s[1] === right) { sc++; fb.innerHTML = 'صح ✔'; } else fb.innerHTML = 'غلط ✘ — الصح: ' + esc(right);
              i++; var n = el('<button class="ftbtn">اللي بعده</button>'); n.onclick = draw; v.appendChild(n);
            };
            v.appendChild(slot);
          });
          v.appendChild(fb);
        }
        draw();
      });
    });
  }});

  /* تقليب / ذاكرة */
  FEATURES.push({ key: 'memgame', title: 'تقليب وذاكرة', sub: 'اقلب كارتين وطابقهم', run: function () {
    fscreen('تقليب وذاكرة', function (v) {
      ready(function (b) {
        var pick = shuffle(b||[]).slice(0, 6);
        var tiles = [];
        pick.forEach(function (c, k) { tiles.push({ t: c.q, pair: k }); tiles.push({ t: c.a, pair: k }); });
        tiles = shuffle(tiles);
        var open = [], done = 0, tries = 0;
        function draw() {
          v.innerHTML = '';
          v.appendChild(el('<div class="fthint">طابق السؤال بإجابته. محاولات: ' + ar(tries) + '</div>'));
          var g = el('<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px"></div>');
          tiles.forEach(function (t, idx) {
            var cell = el('<div class="ftcard" style="cursor:pointer;min-height:70px"><div class="a">' + (t.open || t.matched ? esc(t.t) : '؟') + '</div></div>');
            if (t.matched) cell.style.opacity = '0.5';
            cell.onclick = function () {
              if (t.matched || t.open || open.length >= 2) return;
              t.open = 1; open.push(t);
              if (open.length === 2) {
                tries++;
                if (open[0].pair === open[1].pair) { open[0].matched = 1; open[1].matched = 1; done++; }
                else { setTimeout(function () { open.forEach(function (x) { x.open = 0; }); open = []; draw(); }, 700); }
                open.forEach(function (x) { if (!x.matched) x.open = 1; });
                if (done === pick.length) { setTimeout(function () { v.innerHTML = ''; v.appendChild(el('<div class="ftcard"><div class="q">خلصت</div><div class="a">كل الأزواج اطابقت في ' + ar(tries) + ' محاولة.</div></div>')); }, 500); }
              }
              draw();
            };
            g.appendChild(cell);
          });
          v.appendChild(g);
        }
        draw();
      });
    });
  }});

  /* سلسلة: رتّب كروت القسم بالتسلسل */
  FEATURES.push({ key: 'chaingame', title: 'سلسلة', sub: 'رتّب الكروت ورا بعضها', run: function () {
    fscreen('سلسلة', function (v) {
      ready(function (b) {
        var secs = secNames(b||[]).filter(function (s) { return (b||[]).filter(function (c) { return c.sec && String((c.sec||[])[0]) === s[0]; }).length >= 4; });
        if (!secs.length) { v.innerHTML = ''; v.appendChild(el('<div class="fthint">مفيش قسم فيه ٤ كروت على الأقل.</div>')); return; }
        var s = secs[Math.floor(Math.random() * secs.length)];
        var cards = (b||[]).filter(function (c) { return c.sec && String((c.sec||[])[0]) === s[0]; }).slice(0, 4);
        var next = 0, sc = 0;
        function draw() {
          v.innerHTML = '';
          v.appendChild(el('<div class="fthint">' + esc(s[1]) + ' — دوس على الكروت بالترتيب من الأول.</div>'));
          var rest = shuffle(cards.map(function (c, k) { return { c: c, k: k }; }));
          var fb = el('<div class="exp"></div>');
          rest.forEach(function (r) {
            if (r.k < next) return;
            var row = el('<div class="ftcard" style="cursor:pointer"><div class="a">' + esc(r.c.a) + '</div></div>');
            row.onclick = function () {
              if (r.k === next) { sc++; next++; if (next >= cards.length) { v.innerHTML = ''; v.appendChild(el('<div class="ftcard"><div class="q">تمام</div><div class="a">رتّبت السلسلة كلها صح.</div></div>')); return; } draw(); }
              else { fb.innerHTML = 'مش الدور عليه — ده رقم ' + ar(r.k + 1) + '.'; }
            };
            v.appendChild(row);
          });
          v.appendChild(fb);
        }
        draw();
      });
    });
  }});

  /* شبكة: لاقي الكلمة اللي تخص السؤال */
  FEATURES.push({ key: 'gridgame', title: 'شبكة', sub: 'لاقي الكلمة الصح في الشبكة', run: function (v0) {
    fscreen('شبكة', function (v) {
      ready(function (b) {
        var qs = shuffle(b||[]).slice(0, 8), i = 0, sc = 0;
        function draw() {
          v.innerHTML = '';
          if (i >= qs.length) return scoreCard(v, sc, qs.length, function () { i = 0; sc = 0; draw(); });
          var c = qs[i];
          var words = String(c.a).split(' ').filter(function (w) { return w.length > 2; });
          var right = words[Math.floor(Math.random() * words.length)] || c.a;
          var opts = [right];
          var guard = 0;
          while (opts.length < 6 && guard++ < 80) {
            var o = qs[Math.floor(Math.random() * qs.length)];
            var ow = String(o.a).split(' ').filter(function (w) { return w.length > 2; });
            var cand = ow[Math.floor(Math.random() * ow.length)];
            if (cand && opts.indexOf(cand) < 0) opts.push(cand);
          }
          opts = shuffle(opts);
          v.appendChild(el('<div class="fthint">' + ar(i + 1) + ' من ' + ar(qs.length) + ' — دوس على الكلمة اللي تكمّل الإجابة.</div>'));
          v.appendChild(el('<div class="ftcard"><div class="q">' + esc(c.q) + '</div></div>'));
          var fb = el('<div class="exp"></div>');
          var g = el('<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px"></div>');
          opts.forEach(function (o) {
            var cell = el('<div class="ftcard" style="cursor:pointer;text-align:center"><div class="a">' + esc(o) + '</div></div>');
            cell.onclick = function () { if (o === right) { sc++; fb.innerHTML = 'صح ✔'; } else fb.innerHTML = 'غلط ✘ — الصح: ' + esc(right); i++; var n = el('<button class="ftbtn">اللي بعده</button>'); n.onclick = draw; v.appendChild(n); };
            g.appendChild(cell);
          });
          v.appendChild(g); v.appendChild(fb);
        }
        draw();
      });
    });
  }});

  /* كشف تدريجي */
  FEATURES.push({ key: 'revealgame', title: 'كشف تدريجي', sub: 'كلمة كلمة لحد ما تعرف', run: function () {
    fscreen('كشف تدريجي', function (v) {
      ready(function (b) {
        var qs = shuffle(b||[]).slice(0, 8), i = 0, sc = 0;
        function draw() {
          v.innerHTML = '';
          if (i >= qs.length) return scoreCard(v, sc, qs.length, function () { i = 0; sc = 0; draw(); });
          var c = qs[i], words = String(c.a).split(' '), shown = Math.min(3, words.length);
          var box = el('<div class="ftcard"><div class="a"></div></div>');
          var fb = el('<div class="exp"></div>');
          function paint() { box.firstChild.textContent = words.slice(0, shown).join(' ') + ' …'; }
          paint();
          v.appendChild(el('<div class="fthint">' + ar(i + 1) + ' من ' + ar(qs.length) + ' — ده أول جزء من الإجابة. مين السؤال؟</div>'));
          v.appendChild(box);
          var more = el('<button class="ftpill">اكشف كلمة زيادة</button>');
          more.onclick = function () { if (shown < words.length) { shown++; paint(); } };
          v.appendChild(more);
          var opts = [c.q];
          shuffle(b||[]).forEach(function (o) { if (opts.length < 4 && o.q !== c.q) opts.push(o.q); });
          opts = shuffle(opts);
          opts.forEach(function (o) {
            var bt = el('<div class="ftrow"><span class="r">' + esc(o) + '</span><span class="c">›</span></div>');
            bt.onclick = function () { if (o === c.q) { sc++; fb.innerHTML = 'صح ✔'; } else fb.innerHTML = 'غلط ✘ — الصح: ' + esc(c.q); i++; var n = el('<button class="ftbtn">اللي بعده</button>'); n.onclick = draw; v.appendChild(n); };
            v.appendChild(bt);
          });
          v.appendChild(fb);
        }
        draw();
      });
    });
  }});

  /* فرز: صنف الكروت في صندوقين */
  FEATURES.push({ key: 'filtergame', title: 'فرز', sub: 'وزّع الكروت على صندوقين', run: function () {
    fscreen('فرز', function (v) {
      ready(function (b) {
        var secs = shuffle(secNames(b||[])).slice(0, 2);
        if (secs.length < 2) { v.innerHTML = ''; v.appendChild(el('<div class="fthint">مفيش أقسام كفاية.</div>')); return; }
        var items = shuffle((b||[]).filter(function (c) { return secs.some(function (s) { return c.sec && s[1] === (c.sec||[])[1]; }); })).slice(0, 8);
        var i = 0, sc = 0;
        function draw() {
          v.innerHTML = '';
          if (i >= items.length) return scoreCard(v, sc, items.length, function () { i = 0; sc = 0; draw(); });
          var c = items[i], right = (c.sec||[])[1];
          v.appendChild(el('<div class="fthint">' + ar(i + 1) + ' من ' + ar(items.length) + ' — الكارت ده يروح فين؟</div>'));
          v.appendChild(el('<div class="ftcard"><div class="a">' + esc(c.a) + '</div></div>'));
          var fb = el('<div class="exp"></div>');
          secs.forEach(function (s) {
            var row = el('<div class="ftrow"><span class="r">' + esc(s[1]) + '</span><span class="c">حط هنا</span></div>');
            row.onclick = function () { if (s[1] === right) { sc++; fb.innerHTML = 'صح ✔'; } else fb.innerHTML = 'غلط ✘ — الصح: ' + esc(right); i++; var n = el('<button class="ftbtn">اللي بعده</button>'); n.onclick = draw; v.appendChild(n); };
            v.appendChild(row);
          });
          v.appendChild(fb);
        }
        draw();
      });
    });
  }});

  /* بازل: رتّب كلمات الإجابة */
  FEATURES.push({ key: 'puzzlegame', title: 'بازل', sub: 'رتّب كلمات الإجابة', run: function () {
    fscreen('بازل', function (v) {
      ready(function (b) {
        var qs = shuffle(b||[]).filter(function (c) { return String(c.a).split(' ').length >= 4; }).slice(0, 6), i = 0, sc = 0;
        if (!qs.length) { v.innerHTML = ''; v.appendChild(el('<div class="fthint">مفيش إجابات طويلة كفاية.</div>')); return; }
        function draw() {
          v.innerHTML = '';
          if (i >= qs.length) return scoreCard(v, sc, qs.length, function () { i = 0; sc = 0; draw(); });
          var c = qs[i], words = String(c.a).split(' ');
          var pool = shuffle(words.map(function (w, k) { return { w: w, k: k }; }));
          var built = [];
          v.appendChild(el('<div class="fthint">' + ar(i + 1) + ' من ' + ar(qs.length) + ' — دوس على الكلمات بالترتيب.</div>'));
          v.appendChild(el('<div class="ftcard"><div class="q">' + esc(c.q) + '</div></div>'));
          var line = el('<div class="ftcard"><div class="a" style="min-height:40px"></div></div>');
          v.appendChild(line);
          var fb = el('<div class="exp"></div>');
          pool.forEach(function (p) {
            var bt = el('<button class="ftpill">' + esc(p.w) + '</button>');
            bt.onclick = function () {
              if (p.k === built.length) { built.push(p.k); line.firstChild.textContent = built.map(function (k) { return words[k]; }).join(' '); bt.style.opacity = '0.4'; bt.onclick = null; if (built.length === words.length) { sc++; fb.innerHTML = 'تمام ✔'; i++; var n = el('<button class="ftbtn">اللي بعده</button>'); n.onclick = draw; v.appendChild(n); } }
              else { fb.innerHTML = 'مش الترتيب الصح، جرّب كلمة تانية.'; }
            };
            v.appendChild(bt);
          });
          v.appendChild(fb);
        }
        draw();
      });
    });
  }});

  /* ===== الصوت والتنبيهات ===== */
  FEATURES.push({ key: 'voicecfg', title: 'الصوت والتنبيهات', sub: 'صوت عند الفتح · نطق في وقت', run: function () {
    fscreen('الصوت والتنبيهات', function (v) {
      v.innerHTML = '';
      var CLIPS = W.CLIPS || [];
      var on = localStorage.getItem('feat.launchVoice') !== '0';
      try { if (window.Noor && Noor.requestNotif) Noor.requestNotif(); } catch (e) {}
      var exact = true;
      try { if (window.Noor && Noor.exactOk) exact = Noor.exactOk(); } catch (e) {}
      if (!exact) v.appendChild(el('<div class="fthint">صلاحية المنبه الدقيق مقفولة في الجهاز، فالمواعيد ممكن تتأخر دقايق.</div>'));
      var bOk = true;
      try { if (window.Noor && Noor.batteryOk) bOk = Noor.batteryOk(); } catch (e) {}
      if (!bOk) {
        v.appendChild(el('<div class="fthint">التطبيق مش مستثنى من توفير الطاقة، وساعات الموبايل بيقفل التنبيهات لما التطبيق مقفول.</div>'));
        var bEx = el('<button class="ftbtn">استثني التطبيق من توفير الطاقة</button>');
        bEx.onclick = function () { try { Noor.openBattery(); } catch (e) {} };
        v.appendChild(bEx);
      } else {
        v.appendChild(el('<div class="fthint">التطبيق مستثنى من توفير الطاقة ✔ فالتنبيهات هتشتغل والتطبيق مقفول.</div>'));
      }
      v.appendChild(el('<div class="fthint">صوت قصير عند فتح التطبيق: «صلى الله على محمد»</div>'));
      var sw = el('<button class="ftpill' + (on ? ' on' : '') + '">' + (on ? 'مفتوح ✔' : 'مقفول') + '</button>');
      sw.onclick = function () {
        on = !on;
        localStorage.setItem('feat.launchVoice', on ? '1' : '0');
        sw.textContent = on ? 'مفتوح ✔' : 'مقفول';
        sw.className = 'ftpill' + (on ? ' on' : '');
      };
      v.appendChild(sw);
      var rem = localStorage.getItem('feat.prayerRemind') || '0';
      v.appendChild(el('<div class="fthint">تنبيه قبل الصلاة بـ:</div>'));
      var sel = el('<select style="width:100%;padding:10px;border-radius:12px;border:0;margin:6px 0"></select>');
      [['0', 'من غير تنبيه'], ['5', '٥ دقايق'], ['10', '١٠ دقايق'], ['15', '١٥ دقيقة'], ['20', '٢٠ دقيقة']].forEach(function (o) {
        var op = el('<option value="' + o[0] + '">' + o[1] + '</option>');
        if (o[0] === rem) op.selected = true;
        sel.appendChild(op);
      });
      sel.onchange = function () { localStorage.setItem('feat.prayerRemind', sel.value); };
      v.appendChild(sel);
      v.appendChild(el('<div class="fthint">النطق في وقت معين (حتى لو التطبيق مقفول، بعد ما يتضاف محرك التنبيه):</div>'));
      if (!CLIPS.length) {
        v.appendChild(el('<div class="fthint">مفيش مقاطع صوت لسه. أول ما توصل هتظهر هنا وتقدر تختار منها.</div>'));
      } else {
        var psel = el('<select style="width:100%;padding:10px;border-radius:12px;border:0;margin:6px 0"></select>');
        CLIPS.forEach(function (c, i) { var o = el('<option value="' + i + '">' + esc(c.name) + '</option>'); psel.appendChild(o); });
        v.appendChild(psel);
        var t = el('<input type="time" style="width:100%;padding:10px;border-radius:12px;border:0;margin:6px 0">');
        v.appendChild(t);
        var add = el('<button class="ftbtn">احفظ الميعاد</button>');
        add.onclick = function () {
          if (!t.value) return;
          var arr = JSON.parse(localStorage.getItem('feat.speaks') || '[]');
          var ci = parseInt(psel.value, 10);
          arr.push({ clip: ci, at: t.value });
          localStorage.setItem('feat.speaks', JSON.stringify(arr));
          try {
            var p2 = t.value.split(':');
            var when = new Date();
            when.setHours(parseInt(p2[0], 10), parseInt(p2[1], 10), 0, 0);
            if (when.getTime() <= Date.now()) when.setDate(when.getDate() + 1);
            if (window.Noor && Noor.schedule) Noor.schedule(when.getTime(), CLIPS[ci].file, CLIPS[ci].name);
          } catch (e) {}
          paint();
        };
        v.appendChild(add);
      }
      var list = el('<div></div>');
      v.appendChild(list);
      function paint() {
        list.innerHTML = '';
        var arr = JSON.parse(localStorage.getItem('feat.speaks') || '[]');
        if (!arr.length) return;
        list.appendChild(el('<div class="fthint">المواعيد المحفوظة:</div>'));
        arr.forEach(function (a, i) {
          var row = el('<div class="ftrow"><span class="r">' + esc((CLIPS[a.clip] || {}).name || 'مقطع') + ' — ' + esc(a.at) + '</span><span class="c">امسح</span></div>');
          row.onclick = function () { arr.splice(i, 1); localStorage.setItem('feat.speaks', JSON.stringify(arr)); paint(); };
          list.appendChild(row);
        });
      }
      paint();
    });
  }});

  /* سلسلة الأيام */
  function dayKey(d) { return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function streakTick() {
    try {
      var today = dayKey(new Date());
      var last = localStorage.getItem('feat.streakLast') || '';
      var n = parseInt(localStorage.getItem('feat.streakN') || '0', 10);
      var best = parseInt(localStorage.getItem('feat.streakBest') || '0', 10);
      if (last === today) return n;
      var y = new Date(); y.setDate(y.getDate() - 1);
      if (last === dayKey(y)) n = n + 1; else n = 1;
      if (n > best) { best = n; localStorage.setItem('feat.streakBest', String(best)); }
      localStorage.setItem('feat.streakLast', today);
      localStorage.setItem('feat.streakN', String(n));
      return n;
    } catch (e) { return 0; }
  }
  streakTick();
  FEATURES.push({ key: 'streak', title: 'سلسلة الأيام', sub: 'عدّاد الأيام اللي فتحت فيها', run: function () {
    fscreen('سلسلة الأيام', function (v) {
      v.innerHTML = '';
      var n = streakTick();
      var best = parseInt(localStorage.getItem('feat.streakBest') || '0', 10);
      v.appendChild(el('<div class="ftcard"><div class="q">' + ar(n) + ' يوم ورا بعض</div><div class="a">أطول سلسلة وصلتلها: ' + ar(best) + ' يوم</div></div>'));
      var strip = el('<div style="display:flex;gap:6px;margin:10px 0;flex-wrap:wrap"></div>');
      for (var i = 0; i < 7; i++) {
        var on = i < Math.min(n, 7);
        strip.appendChild(el('<div class="ftcard" style="min-width:34px;text-align:center"><div class="a">' + (on ? '✔' : '·') + '</div></div>'));
      }
      v.appendChild(strip);
      v.appendChild(el('<div class="fthint">السلسلة بتزيد كل يوم تفتح فيه التطبيق، وبترجع من الأول لو فوّت يوم.</div>'));
    });
  }});

  /* خريطة القرآن */
  FEATURES.push({ key: 'quranmap', title: 'خريطة القرآن', sub: '١١٤ سورة بعدد الآيات والجزء', run: function () {
    fscreen('خريطة القرآن', function (v) {
      v.innerHTML = '';
      var Q = W.QURAN_INDEX || [];
      if (!Q.length) { v.appendChild(el('<div class="fthint">ملف فهرس السور لسه ما وصلش.</div>')); return; }
      var tot = 0; Q.forEach(function (x) { tot += (x.ayat || 0); });
      v.appendChild(el('<div class="fthint">' + ar(Q.length) + ' سورة · ' + ar(tot) + ' آية</div>'));
      var inp = el('<input class="search" type="search" placeholder="دوّر على سورة…" style="width:100%;padding:10px;border-radius:12px;border:0;margin:6px 0">');
      v.appendChild(inp);
      var list = el('<div class="ftlist"></div>');
      v.appendChild(list);
      function paint(q) {
        list.innerHTML = '';
        Q.forEach(function (x) {
          if (q && x.name.indexOf(q) < 0 && String(x.n) !== q) return;
          list.appendChild(el('<div class="ftrow"><span class="r">' + ar(x.n) + '. ' + esc(x.name) + '</span><span class="c">' + ar(x.ayat) + ' آية · ' + esc(x.place) + ' · جزء ' + ar(x.part) + '</span></div>'));
          list.appendChild(el('<div class="fthint" style="margin:-6px 0 6px">' + esc(x.topic || '') + '</div>'));
        });
      }
      inp.oninput = function () { paint(inp.value.trim()); };
      paint('');
    });
  }});

  /* تعليم الصلاة */
  FEATURES.push({ key: 'salahsteps', title: 'تعليم الصلاة', sub: 'وضوء وصلاة خطوة خطوة', run: function () {
    fscreen('تعليم الصلاة', function (v) {
      v.innerHTML = '';
      var S = W.SALAH_STEPS || [];
      if (!S.length) { v.appendChild(el('<div class="fthint">ملف خطوات الصلاة لسه ما وصلش.</div>')); return; }
      var part = 'وضوء';
      function animBox(kind) {
        var box = el('<div class="ftcard" style="height:90px;display:flex;align-items:center;justify-content:center"></div>');
        var fig = el('<div style="width:26px;height:44px;background:#6fe0a0;border-radius:10px;transition:all .5s"></div>');
        box.appendChild(fig);
        var T = { stand: 'none', raise: 'translateY(-6px)', ruku: 'rotate(70deg)', rise: 'rotate(0deg)', sujud: 'rotate(85deg) translateY(10px)', sit: 'rotate(20deg) translateY(6px)', salam: 'rotate(0deg) translateX(10px)' };
        fig.style.transform = T[kind] || 'none';
        return box;
      }
      function draw() {
        v.innerHTML = '';
        var bar = el('<div style="display:flex;gap:6px;flex-wrap:wrap;margin:6px 0"></div>');
        ['وضوء', 'صلاة'].forEach(function (pp) {
          var b = el('<button class="ftpill' + (part === pp ? ' on' : '') + '">' + pp + '</button>');
          b.onclick = function () { part = pp; draw(); };
          bar.appendChild(b);
        });
        v.appendChild(bar);
        S.forEach(function (x) {
          if ((x.part || '') !== part) return;
          v.appendChild(el('<div class="fthint">' + ar(x.n) + '. ' + esc(x.title) + '</div>'));
          v.appendChild(animBox(x.anim));
          if (x.say) v.appendChild(el('<div class="ftcard"><div class="a">' + esc(x.say) + '</div></div>'));
          v.appendChild(el('<div class="ftcard"><div class="exp">' + esc(x.how) + '</div></div>'));
          if (x.note) v.appendChild(el('<div class="ftcard"><div class="exp">' + esc(x.note) + '</div></div>'));
        });
      }
      draw();
    });
  }});

  /* الرحلة: ٧ أيام */
  FEATURES.push({ key: 'trip7', title: 'الرحلة', sub: '٧ أيام، كل يوم خطوة', run: function () {
    fscreen('الرحلة', function (v) {
      v.innerHTML = '';
      var D = W.TRIP7 || [];
      if (!D.length) { v.appendChild(el('<div class="fthint">ملف الرحلة لسه ما وصلش.</div>')); return; }
      var done = JSON.parse(localStorage.getItem('feat.trip7') || '[]');
      v.appendChild(el('<div class="fthint">خلصت ' + ar(done.length) + ' من ' + ar(D.length) + ' أيام</div>'));
      D.forEach(function (x) {
        var ok = done.indexOf(x.day) >= 0;
        var row = el('<div class="ftrow"><span class="r">يوم ' + ar(x.day) + ' — ' + esc(x.title) + '</span><span class="c">' + (ok ? 'خلص ✔' : 'افتح ›') + '</span></div>');
        row.onclick = function () {
          v.innerHTML = '';
          v.appendChild(el('<div class="fthint">يوم ' + ar(x.day) + ' — ' + esc(x.title) + '</div>'));
          if (x.goal) v.appendChild(el('<div class="ftcard"><div class="a">' + esc(x.goal) + '</div></div>'));
          if (x.read) v.appendChild(el('<div class="ftcard"><div class="exp">' + esc(x.read) + '</div></div>'));
          if (x.act) v.appendChild(el('<div class="ftcard"><div class="exp">' + esc(x.act) + '</div></div>'));
          var b = el('<button class="ftbtn">خلصت اليوم ده</button>');
          b.onclick = function () {
            var dd = JSON.parse(localStorage.getItem('feat.trip7') || '[]');
            if (dd.indexOf(x.day) < 0) dd.push(x.day);
            localStorage.setItem('feat.trip7', JSON.stringify(dd));
            v.innerHTML = ''; v.appendChild(el('<div class="ftcard"><div class="q">تمام</div><div class="a">خلصت ' + ar(dd.length) + ' من ' + ar(D.length) + '</div></div>'));
          };
          v.appendChild(b);
        };
        v.appendChild(row);
      });
    });
  }});

  /* حلقة ١٠ دقايق */
  FEATURES.push({ key: 'session10', title: 'حلقة ١٠ دقايق', sub: 'جلسة يومية قصيرة', run: function (v0) {
    fscreen('حلقة ١٠ دقايق', function (v) {
      v.innerHTML = '';
      var S = W.SESSION10 || [];
      if (!S.length) { v.appendChild(el('<div class="fthint">ملف الجلسات لسه ما وصلش.</div>')); return; }
      var done = JSON.parse(localStorage.getItem('feat.sessions') || '[]');
      v.appendChild(el('<div class="fthint">خلصت ' + ar(done.length) + ' من ' + ar(S.length) + ' جلسة</div>'));
      S.forEach(function (x) {
        var ok = done.indexOf(x.n) >= 0;
        var row = el('<div class="ftrow"><span class="r">' + ar(x.n) + '. ' + esc(x.title) + '</span><span class="c">' + (ok ? 'خلص ✔' : '١٠ دقايق ›') + '</span></div>');
        row.onclick = function () {
          v.innerHTML = '';
          v.appendChild(el('<div class="fthint">' + esc(x.title) + '</div>'));
          (x.steps || []).forEach(function (st) {
            v.appendChild(el('<div class="ftcard"><div class="q">' + ar(st.min) + ' دقيقة</div><div class="a">' + esc(st.what) + '</div></div>'));
          });
          var b = el('<button class="ftbtn">خلصت الجلسة</button>');
          b.onclick = function () {
            var dd = JSON.parse(localStorage.getItem('feat.sessions') || '[]');
            if (dd.indexOf(x.n) < 0) dd.push(x.n);
            localStorage.setItem('feat.sessions', JSON.stringify(dd));
            v.innerHTML = ''; v.appendChild(el('<div class="ftcard"><div class="q">تمام</div><div class="a">خلصت ' + ar(dd.length) + ' من ' + ar(S.length) + '</div></div>'));
          };
          v.appendChild(b);
        };
        v.appendChild(row);
      });
    });
  }});

  /* تذكير الجمعة */
  FEATURES.push({ key: 'friday', title: 'تذكير الجمعة', sub: 'كل جمعة الكهف والصلاة على النبي', run: function () {
    fscreen('تذكير الجمعة', function (v) {
      v.innerHTML = '';
      var on = localStorage.getItem('feat.friday') !== '0';
      v.appendChild(el('<div class="fthint">تنبيه كل جمعة بقراءة سورة الكهف والصلاة على النبي ﷺ.</div>'));
      var sw = el('<button class="ftpill' + (on ? ' on' : '') + '">' + (on ? 'مفتوح ✔' : 'مقفول') + '</button>');
      sw.onclick = function () {
        on = !on;
        localStorage.setItem('feat.friday', on ? '1' : '0');
        sw.textContent = on ? 'مفتوح ✔' : 'مقفول';
        sw.className = 'ftpill' + (on ? ' on' : '');
        if (on) bookFriday(); else if (window.Noor && Noor.cancelAll) Noor.cancelAll();
      };
      v.appendChild(sw);
      function bookFriday() {
        var d = new Date();
        var add = (5 - d.getDay() + 7) % 7;
        if (add === 0 && d.getHours() >= 9) add = 7;
        d.setDate(d.getDate() + add);
        d.setHours(9, 0, 0, 0);
        try { if (window.Noor && Noor.schedule) Noor.schedule(d.getTime(), '03-subhan-tasbih.mp3', 'تذكير الجمعة: اقرا سورة الكهف'); } catch (e) {}
        v.appendChild(el('<div class="fthint">التنبيه الجاي: ' + d.getDate() + '/' + (d.getMonth() + 1) + ' الساعة ٩ الصبح.</div>'));
      }
      if (on) bookFriday();
    });
  }});

  /* قبل ما تنام */
  FEATURES.push({ key: 'bednight', title: 'قبل ما تنام', sub: '٥ أسئلة من اللي قريته', run: function () {
    fscreen('قبل ما تنام', function (v) {
      ready(function (b) {
        v.innerHTML = '';
        var pool = rand10(b || [], 5);
        if (!pool.length) { v.appendChild(el('<div class="fthint">مفيش محتوى كفاية.</div>')); return; }
        var i = 0, sc = 0;
        function draw() {
          v.innerHTML = '';
          if (i >= pool.length) {
            v.appendChild(el('<div class="ftcard"><div class="q">تصبح على خير</div><div class="a">جاوبت ' + ar(sc) + ' من ' + ar(pool.length) + ' صح. النتيجة اتحفظت لليلتك.</div></div>'));
            localStorage.setItem('feat.nightScore', JSON.stringify({ d: new Date().toDateString(), sc: sc, n: pool.length }));
            return;
          }
          var c = pool[i];
          v.appendChild(el('<div class="fthint">' + ar(i + 1) + ' من ' + ar(pool.length) + '</div>'));
          v.appendChild(el('<div class="ftcard"><div class="q">' + esc(c.q) + '</div></div>'));
          var fb = el('<div class="exp"></div>');
          var b1 = el('<button class="ftpill">أعرفها</button>');
          var b2 = el('<button class="ftpill">مش فاكر</button>');
          b1.onclick = function () { sc++; fb.innerHTML = esc(c.a); i++; var n = el('<button class="ftbtn">اللي بعده</button>'); n.onclick = draw; v.appendChild(n); };
          b2.onclick = function () { fb.innerHTML = esc(c.a); i++; var n = el('<button class="ftbtn">اللي بعده</button>'); n.onclick = draw; v.appendChild(n); };
          v.appendChild(b1); v.appendChild(b2); v.appendChild(fb);
        }
        draw();
      });
    });
  }});

  /* آخر ٣ مواضع */
  FEATURES.push({ key: 'last3', title: 'آخر ٣ مواضع', sub: 'ارجع لأي حاجة قريتها', run: function () {
    fscreen('آخر ٣ مواضع', function (v) {
      v.innerHTML = '';
      var L = JSON.parse(localStorage.getItem('feat.last3') || '[]');
      if (!L.length) { v.appendChild(el('<div class="fthint">لسه ما قريتش حاجة.</div>')); return; }
      L.forEach(function (x, i) {
        var row = el('<div class="ftrow"><span class="r">' + esc(x.t || 'موضع') + '</span><span class="c">' + esc(x.when || '') + '</span></div>');
        row.onclick = function () {
          v.innerHTML = '';
          v.appendChild(el('<div class="ftcard"><div class="q">' + esc(x.t || 'موضع') + '</div><div class="a">' + esc(x.a || '') + '</div></div>'));
          var b = el('<button class="ftbtn">رجوع</button>');
          b.onclick = function () { v.innerHTML = ''; L.forEach(function (y) { v.appendChild(el('<div class="ftrow"><span class="r">' + esc(y.t || '') + '</span><span class="c"></span></div>')); }); };
          v.appendChild(b);
        };
        v.appendChild(row);
      });
      var cl = el('<button class="ftbtn">امسح القايمة</button>');
      cl.onclick = function () { localStorage.removeItem('feat.last3'); v.innerHTML = ''; v.appendChild(el('<div class="fthint">اتمسحت.</div>')); };
      v.appendChild(cl);
    });
  }});


  /* تسجيل آخر ٣ مواضع */
  function noteLast(title, ans) {
    try {
      var L = JSON.parse(localStorage.getItem('feat.last3') || '[]');
      var t = new Date();
      L.unshift({ t: title, a: ans, when: t.getDate() + '/' + (t.getMonth() + 1) + ' ' + t.getHours() + ':' + (t.getMinutes() < 10 ? '0' : '') + t.getMinutes() });
      localStorage.setItem('feat.last3', JSON.stringify(L.slice(0, 3)));
    } catch (e) {}
  }
  /* الكلمة اللي مش فاهمها */
  FEATURES.push({ key: 'wordlook', title: 'الكلمة اللي مش فاهمها', sub: 'دوس كلمة تشوف شرحها', run: function () {
    fscreen('الكلمة اللي مش فاهمها', function (v) {
      ready(function (b) {
        v.innerHTML = '';
        v.appendChild(el('<div class="fthint">اكتب كلمة، وهنجيب كل الكروت اللي بتشرحها.</div>'));
        var inp = el('<input class="search" type="search" placeholder="اكتب كلمة…" style="width:100%;padding:12px;border-radius:12px;border:0;margin:8px 0">');
        v.appendChild(inp);
        var out = el('<div></div>');
        v.appendChild(out);
        function norm(t) { return String(t || '').replace(/[\u064B-\u0652\u0670\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه'); }
        function run() {
          out.innerHTML = '';
          var w = norm(inp.value.trim());
          if (w.length < 2) return;
          var hits = (b || []).filter(function (c) { return norm(c.q + ' ' + c.a + ' ' + (c.ex || '')).indexOf(w) >= 0; });
          if (!hits.length) { out.appendChild(el('<div class="fthint">مفيش كرت فيه الكلمة دي.</div>')); return; }
          out.appendChild(el('<div class="fthint">' + ar(hits.length) + ' كرت فيهم الكلمة:</div>'));
          hits.slice(0, 15).forEach(function (c) {
            out.appendChild(el('<div class="ftcard"><div class="q">' + esc(c.q) + '</div><div class="a">' + esc(c.a) + '</div></div>'));
          });
        }
        inp.onkeydown = function (e) { if (e.key === 'Enter') run(); };
        var go = el('<button class="ftbtn">دوّر</button>'); go.onclick = run; v.appendChild(go);
      });
    });
  }});

  /* الترتيب على قصة النبي */
  FEATURES.push({ key: 'orderstory', title: 'الترتيب', sub: 'رتّب أحداث قصة النبي', run: function () {
    fscreen('الترتيب', function (v) {
      ready(function (b) {
        var secs = secNames(b || []).filter(function (x) { return (b || []).filter(function (c) { return c.sec && String(c.sec[0]) === x[0]; }).length >= 4; });
        v.innerHTML = '';
        if (!secs.length) { v.appendChild(el('<div class="fthint">مفيش قسم فيه ٤ كروت.</div>')); return; }
        v.appendChild(el('<div class="fthint">اختار القسم اللي عايز ترتّب أحداثه:</div>'));
        var list = el('<div class="ftlist"></div>');
        secs.slice(0, 60).forEach(function (x) {
          var row = el('<div class="ftrow"><span class="r">' + esc(x[1]) + '</span><span class="c">›</span></div>');
          row.onclick = function () { play(x); };
          list.appendChild(row);
        });
        v.appendChild(list);
        function play(sec) {
          var cards = (b || []).filter(function (c) { return c.sec && String(c.sec[0]) === sec[0]; }).slice(0, 5);
          var next = 0, sc = 0;
          function draw() {
            v.innerHTML = '';
            if (next >= cards.length) { v.appendChild(el('<div class="ftcard"><div class="q">تمام</div><div class="a">رتّبت ' + ar(cards.length) + ' أحداث صح.</div></div>')); return; }
            v.appendChild(el('<div class="fthint">' + esc(sec[1]) + ' — دوس الحدث رقم ' + ar(next + 1) + '</div>'));
            var fb = el('<div class="exp"></div>');
            shuffle(cards.map(function (c, k) { return { c: c, k: k }; })).forEach(function (r) {
              if (r.k < next) return;
              var row = el('<div class="ftcard" style="cursor:pointer"><div class="a">' + esc(r.c.a) + '</div></div>');
              row.onclick = function () { if (r.k === next) { next++; sc++; draw(); } else { fb.innerHTML = 'ده رقم ' + ar(r.k + 1) + ' مش ' + ar(next + 1) + '.'; } };
              v.appendChild(row);
            });
            v.appendChild(fb);
          }
          draw();
        }
      });
    });
  }});

  /* سؤال بالعكس */
  FEATURES.push({ key: 'reverseq', title: 'سؤال بالعكس', sub: 'شوف الإجابة واختار السؤال', run: function () {
    fscreen('سؤال بالعكس', function (v) {
      ready(function (b) {
        v.innerHTML = '';
        var qs = rand10(b || [], 8), i = 0, sc = 0;
        if (!qs.length) { v.appendChild(el('<div class="fthint">مفيش محتوى.</div>')); return; }
        function draw() {
          v.innerHTML = '';
          if (i >= qs.length) { v.appendChild(el('<div class="ftcard"><div class="q">خلصت</div><div class="a">نتيجتك ' + ar(sc) + ' من ' + ar(qs.length) + '</div></div>')); return; }
          var c = qs[i], opts = [c.q];
          rand10(b || [], 12).forEach(function (o) { if (opts.length < 4 && o.q !== c.q) opts.push(o.q); });
          opts = shuffle(opts);
          v.appendChild(el('<div class="fthint">' + ar(i + 1) + ' من ' + ar(qs.length) + ' — الإجابة دي جواب أنهي سؤال؟</div>'));
          v.appendChild(el('<div class="ftcard"><div class="a">' + esc(c.a) + '</div></div>'));
          var fb = el('<div class="exp"></div>');
          opts.forEach(function (o) {
            var bt = el('<div class="ftrow"><span class="r">' + esc(o) + '</span><span class="c">›</span></div>');
            bt.onclick = function () { if (o === c.q) { sc++; fb.innerHTML = 'صح ✔'; } else fb.innerHTML = 'غلط ✘ — الصح: ' + esc(c.q); i++; var n = el('<button class="ftbtn">اللي بعده</button>'); n.onclick = draw; v.appendChild(n); };
            v.appendChild(bt);
          });
          v.appendChild(fb);
        }
        draw();
      });
    });
  }});

  /* اقلبه */
  FEATURES.push({ key: 'fliptoq', title: 'اقلبه', sub: 'اقرا الكارت وبعدين يتقلب لسؤال', run: function () {
    fscreen('اقلبه', function (v) {
      ready(function (b) {
        v.innerHTML = '';
        var pool = rand10(b || [], 10), i = 0;
        if (!pool.length) { v.appendChild(el('<div class="fthint">مفيش محتوى.</div>')); return; }
        function draw() {
          v.innerHTML = '';
          if (i >= pool.length) { v.appendChild(el('<div class="ftcard"><div class="q">خلصت</div><div class="a">شفت ' + ar(pool.length) + ' كارت.</div></div>')); return; }
          var c = pool[i];
          v.appendChild(el('<div class="ftcard"><div class="a">' + esc(c.a) + '</div>' + (c.ex ? '<div class="exp">' + esc(c.ex) + '</div>' : '') + '</div>'));
          var bt = el('<button class="ftbtn">اقلب</button>');
          bt.onclick = function () {
            v.innerHTML = '';
            v.appendChild(el('<div class="ftcard"><div class="q">' + esc(c.q) + '</div><div class="a">' + esc(c.a) + '</div></div>'));
            var n = el('<button class="ftbtn">اللي بعده</button>');
            n.onclick = function () { i++; draw(); };
            v.appendChild(n);
          };
          v.appendChild(bt);
        }
        draw();
      });
    });
  }});

  /* خلاصة القسم */
  FEATURES.push({ key: 'secsum', title: 'خلاصة القسم', sub: '٥ نقط تختبر بيهم نفسك', run: function () {
    fscreen('خلاصة القسم', function (v) {
      ready(function (b) {
        var secs = secNames(b || []);
        v.innerHTML = '';
        if (!secs.length) { v.appendChild(el('<div class="fthint">مفيش أقسام.</div>')); return; }
        v.appendChild(el('<div class="fthint">اختار قسم تشوف خلافته:</div>'));
        var list = el('<div class="ftlist"></div>');
        secs.slice(0, 60).forEach(function (x) {
          var row = el('<div class="ftrow"><span class="r">' + esc(x[1]) + '</span><span class="c">›</span></div>');
          row.onclick = function () {
            var cards = (b || []).filter(function (c) { return c.sec && String(c.sec[0]) === x[0]; });
            v.innerHTML = '';
            v.appendChild(el('<div class="fthint">' + esc(x[1]) + ' — ٥ نقط:</div>'));
            cards.slice(0, 5).forEach(function (c, i) {
              v.appendChild(el('<div class="ftcard"><div class="q">' + ar(i + 1) + '. ' + esc(c.q) + '</div><div class="a">' + esc(c.a).slice(0, 160) + (c.a.length > 160 ? '…' : '') + '</div></div>'));
            });
            var t = el('<button class="ftbtn">اختبر نفسك في القسم ده</button>');
            t.onclick = function () { var f = findFeature('challenge'); if (f && f.run) f.run(); };
            v.appendChild(t);
          };
          list.appendChild(row);
        });
        v.appendChild(list);
      });
    });
  }});

  /* الحقوق والمصادر */
  FEATURES.push({ key: 'credits', title: 'الحقوق والمصادر', sub: 'مين عمل إيه', run: function () {
    fscreen('الحقوق والمصادر', function (v) {
      v.innerHTML = '';
      v.appendChild(el('<div class="fthint">تسجيل الأذان: ejaz215 — CC BY 3.0 — ويكيميديا كومنز (رفعه Nater)</div>'));
      v.appendChild(el('<div class="fthint">commons.wikimedia.org/wiki/File:33937_ejaz215_call-to-prayer-from-the-prophet-s-mo.ogg</div>'));
      v.appendChild(el('<div class="fthint">مقاطع الذكر: CC0 (الملكية العامة).</div>'));
      v.appendChild(el('<div class="fthint">نصوص الأذكار: حصن المسلم. الأحاديث: البخاري ومسلم والسنن الأربعة والموطأ. الآيات بالنص العثماني.</div>'));
      v.appendChild(el('<div class="fthint">التطبيق شغال أوفلاين بالكامل، ومفيش أي تتبع أو حسابات.</div>'));
    });
  }});

  /* مسابقة في البيت */
  FEATURES.push({ key: 'duel', title: 'مسابقة في البيت', sub: 'اتنين على نفس الموبايل', run: function () {
    fscreen('مسابقة في البيت', function (v) {
      v.innerHTML = '';
      var B = W.QUIZ || [];
      if (!B.length) { v.appendChild(el('<div class="fthint">بنك الأسئلة لسه ما وصلش.</div>')); return; }
      var topics = {}; B.forEach(function (x) { if (x.topic) topics[x.topic] = (topics[x.topic] || 0) + 1; });
      var selTopic = 'الكل', selLevel = 'الكل';
      v.appendChild(el('<div class="fthint">' + ar(B.length) + ' سؤال. اختار الموضوع والمستوى.</div>'));
      var t1 = el('<div style="display:flex;gap:6px;flex-wrap:wrap;margin:6px 0"></div>');
      ['الكل'].concat(Object.keys(topics)).forEach(function (t) {
        var b = el('<button class="ftpill' + (selTopic === t ? ' on' : '') + '">' + esc(t) + '</button>');
        b.onclick = function () { selTopic = t; start(); };
        t1.appendChild(b);
      });
      v.appendChild(t1);
      var t2 = el('<div style="display:flex;gap:6px;flex-wrap:wrap;margin:6px 0"></div>');
      ['الكل', 'سهل', 'متوسط', 'صعب'].forEach(function (l) {
        var b = el('<button class="ftpill' + (selLevel === l ? ' on' : '') + '">' + esc(l) + '</button>');
        b.onclick = function () { selLevel = l; start(); };
        t2.appendChild(b);
      });
      v.appendChild(t2);
      function start() {
        var pool = B.filter(function (x) { return (selTopic === 'الكل' || x.topic === selTopic) && (selLevel === 'الكل' || x.level === selLevel); });
        pool = shuffle(pool).slice(0, 10);
        if (!pool.length) { v.appendChild(el('<div class="fthint">مفيش أسئلة بالفلتر ده.</div>')); return; }
        var i = 0, p1 = 0, p2 = 0, turn = 1;
        function draw() {
          v.innerHTML = '';
          if (i >= pool.length) {
            var win = p1 === p2 ? 'تعادل' : (p1 > p2 ? 'لاعب ١ كسب' : 'لاعب ٢ كسب');
            v.appendChild(el('<div class="ftcard"><div class="q">' + win + '</div><div class="a">لاعب ١: ' + ar(p1) + ' — لاعب ٢: ' + ar(p2) + '</div></div>'));
            var again = el('<button class="ftbtn">مسابقة تانية</button>'); again.onclick = function () { v.innerHTML = ''; start(); }; v.appendChild(again);
            return;
          }
          var x = pool[i];
          v.appendChild(el('<div class="fthint">سؤال ' + ar(i + 1) + ' من ' + ar(pool.length) + ' — دور لاعب ' + ar(turn) + ' · لاعب ١: ' + ar(p1) + ' · لاعب ٢: ' + ar(p2) + '</div>'));
          v.appendChild(el('<div class="ftcard"><div class="q">' + esc(x.q) + '</div></div>'));
          var fb = el('<div class="exp"></div>');
          (x.a || []).forEach(function (opt, k) {
            var b = el('<div class="ftrow"><span class="r">' + esc(opt) + '</span><span class="c">›</span></div>');
            b.onclick = function () {
              var ok = (k === x.c);
              if (ok) { if (turn === 1) p1++; else p2++; fb.innerHTML = 'صح ✔'; }
              else { fb.innerHTML = 'غلط ✘ — الصح: ' + esc(x.a[x.c]); }
              i++; turn = turn === 1 ? 2 : 1;
              var n = el('<button class="ftbtn">اللي بعده</button>'); n.onclick = draw; v.appendChild(n);
            };
            v.appendChild(b);
          });
          v.appendChild(fb);
        }
        draw();
      }
      start();
    });
  }});

  /* تكبير الرسم */
  FEATURES.push({ key: 'zoomfig', title: 'تكبير الرسم', sub: 'دوس على الرسمة تكبر', run: function () {
    fscreen('تكبير الرسم', function (v) {
      v.innerHTML = '';
      v.appendChild(el('<div class="fthint">دوس على الرسمة تكبر على الشاشة كلها، ودوس تاني ترجع.</div>'));
      var box = el('<div class="ftcard" style="height:160px;display:flex;align-items:center;justify-content:center;cursor:pointer"></div>');
      var fig = el('<div style="width:46px;height:90px;background:#6fe0a0;border-radius:14px;transition:all .25s"></div>');
      box.appendChild(fig);
      var big = false;
      box.onclick = function () {
        big = !big;
        if (big) { box.style.cssText = 'position:fixed;inset:0;z-index:9999;background:#08120c;display:flex;align-items:center;justify-content:center;cursor:pointer'; fig.style.cssText = 'width:140px;height:280px;background:#6fe0a0;border-radius:24px'; }
        else { box.style.cssText = 'height:160px;display:flex;align-items:center;justify-content:center;cursor:pointer'; fig.style.cssText = 'width:46px;height:90px;background:#6fe0a0;border-radius:14px'; }
      };
      v.appendChild(box);
    });
  }});

  /* فيه غلطة */
  FEATURES.push({ key: 'report', title: 'فيه غلطة', sub: 'سجّل الغلطة وأنا أشوفها', run: function () {
    fscreen('فيه غلطة', function (v) {
      v.innerHTML = '';
      v.appendChild(el('<div class="fthint">اكتب الغلطة (كلمة غلط، مصدر ناقص، إجابة مش مظبوطة) وهتتحفظ في قايمة.</div>'));
      var t = el('<textarea placeholder="اكتب الغلطة…" style="width:100%;min-height:90px;border-radius:12px;border:0;padding:10px;margin:6px 0"></textarea>');
      v.appendChild(t);
      var b = el('<button class="ftbtn">سجّل</button>');
      var out = el('<div></div>');
      b.onclick = function () {
        var txt = (t.value || '').trim();
        if (!txt) return;
        var L = JSON.parse(localStorage.getItem('feat.errors') || '[]');
        L.unshift({ t: txt, when: new Date().toISOString().slice(0, 16).replace('T', ' ') });
        localStorage.setItem('feat.errors', JSON.stringify(L.slice(0, 100)));
        t.value = '';
        paint();
      };
      v.appendChild(b);
      v.appendChild(out);
      function paint() {
        out.innerHTML = '';
        var L = JSON.parse(localStorage.getItem('feat.errors') || '[]');
        if (!L.length) { out.appendChild(el('<div class="fthint">مفيش غلطات مسجّلة.</div>')); return; }
        out.appendChild(el('<div class="fthint">' + ar(L.length) + ' غلطة مسجّلة:</div>'));
        L.forEach(function (x, i) {
          var row = el('<div class="ftrow"><span class="r">' + esc(x.t) + '</span><span class="c">' + esc(x.when) + '</span></div>');
          row.onclick = function () { L.splice(i, 1); localStorage.setItem('feat.errors', JSON.stringify(L)); paint(); };
          out.appendChild(row);
        });
      }
      paint();
    });
  }});

  /* الآيات بس */
  FEATURES.push({ key: 'ayatsonly', title: 'الآيات بس', sub: 'آيات أو أحاديث أو الكل', run: function () {
    fscreen('الآيات بس', function (v) {
      ready(function (b) {
        v.innerHTML = '';
        var B = b || [];
        function isAya(c) { return /[﴿]|قال الله|قال تعالى|سورة/.test((c.q || '') + ' ' + (c.a || '') + ' ' + (c.ex || '')); }
        function isHad(c) { return /حدث|قال النبي|صلى الله عليه وسلم|رواه|البخاري|مسلم/.test((c.q || '') + ' ' + (c.a || '') + ' ' + (c.ex || '')); }
        var mode = 'aya';
        var bar = el('<div style="display:flex;gap:6px;flex-wrap:wrap;margin:6px 0"></div>');
        [['aya', 'آيات'], ['had', 'أحاديث'], ['all', 'الكل']].forEach(function (t) {
          var x = el('<button class="ftpill' + (mode === t[0] ? ' on' : '') + '">' + t[1] + '</button>');
          x.onclick = function () { mode = t[0]; draw(); };
          bar.appendChild(x);
        });
        v.appendChild(bar);
        var body = el('<div></div>');
        v.appendChild(body);
        function draw() {
          bar.innerHTML = '';
          [['aya', 'آيات'], ['had', 'أحاديث'], ['all', 'الكل']].forEach(function (t) {
            var x = el('<button class="ftpill' + (mode === t[0] ? ' on' : '') + '">' + t[1] + '</button>');
            x.onclick = function () { mode = t[0]; draw(); };
            bar.appendChild(x);
          });
          body.innerHTML = '';
          var pool = B.filter(function (c) { return mode === 'all' ? true : (mode === 'aya' ? isAya(c) : isHad(c)); });
          body.appendChild(el('<div class="fthint">' + ar(pool.length) + ' كارت من النوع ده.</div>'));
          pool.slice(0, 40).forEach(function (c) {
            body.appendChild(el('<div class="ftcard"><div class="q">' + esc(c.q) + '</div><div class="a">' + esc(c.a) + '</div></div>'));
          });
        }
        draw();
      });
    });
  }});

  /* وضع الضيف */
  FEATURES.push({ key: 'guest', title: 'وضع الضيف', sub: 'يخفي حاجاتك الشخصية', run: function () {
    fscreen('وضع الضيف', function (v) {
      v.innerHTML = '';
      var on = localStorage.getItem('feat.guest') === '1';
      v.appendChild(el('<div class="fthint">لما حد ياخد الموبايل: بيخفي حسناتك وسلسلتك وآخر مواضعك وأخطاءك، من غير ما يمسحها.</div>'));
      var b = el('<button class="ftpill' + (on ? ' on' : '') + '">' + (on ? 'شغال ✔' : 'مقفول') + '</button>');
      b.onclick = function () {
        on = !on;
        localStorage.setItem('feat.guest', on ? '1' : '0');
        b.textContent = on ? 'شغال ✔' : 'مقفول';
        b.className = 'ftpill' + (on ? ' on' : '');
      };
      v.appendChild(b);
      v.appendChild(el('<div class="fthint">في الوضع ده الشاشات الشخصية بتقول «مخفي في وضع الضيف» بدل ما توري الأرقام.</div>'));
    });
  }});

  /* مشاركة كصورة */
  FEATURES.push({ key: 'shareimg', title: 'مشاركة كصورة', sub: 'حوّل الكارت لصورة', run: function () {
    fscreen('مشاركة كصورة', function (v) {
      ready(function (b) {
        v.innerHTML = '';
        var pool = rand10(b || [], 6);
        if (!pool.length) { v.appendChild(el('<div class="fthint">مفيش محتوى.</div>')); return; }
        var c = pool[0];
        v.appendChild(el('<div class="ftcard"><div class="q">' + esc(c.q) + '</div><div class="a">' + esc(c.a) + '</div></div>'));
        var bm = el('<button class="ftbtn">اعمل صورة</button>');
        v.appendChild(bm);
        var out = el('<div></div>');
        v.appendChild(out);
        bm.onclick = function () {
          out.innerHTML = '';
          var cv = document.createElement('canvas');
          cv.width = 1080; cv.height = 1080;
          var g = cv.getContext('2d');
          g.fillStyle = '#08120c'; g.fillRect(0, 0, 1080, 1080);
          g.fillStyle = '#6fe0a0'; g.fillRect(0, 0, 1080, 10);
          g.fillStyle = '#f2fbf5'; g.font = 'bold 44px sans-serif'; g.textAlign = 'right'; g.direction = 'rtl';
          function wrap(txt, y, lh, font) {
            g.font = font;
            var words = String(txt).split(' '), line = '';
            for (var i = 0; i < words.length; i++) {
              var t2 = line + words[i] + ' ';
              if (g.measureText(t2).width > 940 && line) { g.fillText(line, 1020, y); y += lh; line = words[i] + ' '; }
              else line = t2;
            }
            g.fillText(line, 1020, y);
            return y + lh;
          }
          var y = wrap(c.q, 140, 60, 'bold 46px sans-serif');
          y = wrap(c.a, y + 20, 52, '38px sans-serif');
          g.fillStyle = '#9fd8b6'; g.font = '26px sans-serif';
          g.fillText('نور الإيمان', 1020, 1030);
          var img = cv.toDataURL('image/png');
          var a = el('<a download="noor-card.png" href="' + img + '" style="display:block;margin:8px 0;color:#6fe0a0">اضغط لحفظ الصورة</a>');
          out.appendChild(a);
          var prev = el('<img style="width:100%;border-radius:12px" src="' + img + '">');
          out.appendChild(prev);
        };
      });
    });
  }});

  /* قبل ما تقفل */
  FEATURES.push({ key: 'beforeclose', title: 'قبل ما تقفل', sub: 'سؤال واحد قبل ما تمشي', run: function () {
    fscreen('قبل ما تقفل', function (v) {
      ready(function (b) {
        v.innerHTML = '';
        var pool = rand10(b || [], 1);
        if (!pool.length) { v.appendChild(el('<div class="fthint">مفيش محتوى.</div>')); return; }
        var c = pool[0];
        v.appendChild(el('<div class="fthint">سؤال واحد قبل ما تقفل التطبيق:</div>'));
        v.appendChild(el('<div class="ftcard"><div class="q">' + esc(c.q) + '</div></div>'));
        var fb = el('<div class="exp"></div>');
        var b1 = el('<button class="ftpill">أعرفها</button>');
        var b2 = el('<button class="ftpill">مش عارف</button>');
        b1.onclick = function () { fb.innerHTML = esc(c.a); localStorage.setItem('feat.pendingClose', '0'); };
        b2.onclick = function () { fb.innerHTML = esc(c.a); localStorage.setItem('feat.pendingClose', '1'); };
        v.appendChild(b1); v.appendChild(b2); v.appendChild(fb);
        var t = el('<button class="ftbtn">سيب السؤال للمرة الجاية</button>');
        t.onclick = function () { localStorage.setItem('feat.pendingClose', '1'); v.innerHTML = ''; v.appendChild(el('<div class="fthint">تمام، هيظهرلك أول ما تفتح تاني.</div>')); };
        v.appendChild(t);
      });
    });
  }});


  /* اختصارات الأيقونة: افتح الشاشة المطلوبة */
  (function () {
    try {
      if (!window.Noor || !Noor.getGo) return;
      var go = Noor.getGo();
      if (!go) return;
      Noor.clearGo();
      window.addEventListener('load', function () {
        setTimeout(function () { try { window.__FT_OPEN(go); } catch (e) {} }, 1200);
      });
    } catch (e) {}
  })();
  /* مصحف بالأجزاء */
  FEATURES.push({ key: 'juznav', title: 'مصحف بالأجزاء', sub: '٣٠ جزء ببدايتهم ونهايتهم', run: function () {
    fscreen('مصحف بالأجزاء', function (v) {
      v.innerHTML = '';
      var J = W.JUZ30 || [];
      if (!J.length) { v.appendChild(el('<div class="fthint">ملف الأجزاء لسه ما وصلش.</div>')); return; }
      v.appendChild(el('<div class="fthint">' + ar(J.length) + ' جزء. دوس على الجزء تشوف بدايته ونهايته.</div>'));
      var list = el('<div class="ftlist"></div>');
      J.forEach(function (x) {
        var row = el('<div class="ftrow"><span class="r">الجزء ' + ar(x.juz || x.n || 0) + '</span><span class="c">' + esc(x.start_sura || x.from_sura || '') + ' ›</span></div>');
        row.onclick = function () {
          v.innerHTML = '';
          var box = el('<div class="ftcard"></div>');
          var st = x.start || {}, en = x.end || {};
          var h = '<div class="q">الجزء ' + ar(x.juz || x.n || 0) + '</div>';
          h += '<div class="a">من ' + esc(st.surah_name || '') + ' آية ' + ar(st.ayah || 0) + ' — إلى ' + esc(en.surah_name || '') + ' آية ' + ar(en.ayah || 0) + '</div>';
          if (x.ayah_count) h += '<div class="exp">' + ar(x.ayah_count) + ' آية</div>';
          box.innerHTML = h;
          v.appendChild(box);
          var bk = el('<button class="ftbtn">رجوع للأجزاء</button>');
          bk.onclick = function () { v.innerHTML = ''; v.appendChild(list); };
          v.appendChild(bk);
        };
        list.appendChild(row);
      });
      v.appendChild(list);
    });
  }});

  /* الحديث الضعيف موضّح */
  FEATURES.push({ key: 'weakhadith', title: 'الحديث الضعيف موضّح', sub: '٧٠ حديث مشهور ودرجته', run: function () {
    fscreen('الحديث الضعيف موضّح', function (v) {
      v.innerHTML = '';
      var D = W.DAIF || [];
      if (!D.length) { v.appendChild(el('<div class="fthint">ملف الأحاديث الضعيفة لسه ما وصلش.</div>')); return; }
      var grades = {};
      D.forEach(function (x) { var g = x.grade || 'غير محدد'; grades[g] = (grades[g] || 0) + 1; });
      var cur = 'الكل';
      var bar = el('<div style="display:flex;gap:6px;flex-wrap:wrap;margin:6px 0"></div>');
      var body = el('<div></div>');
      function draw() {
        bar.innerHTML = '';
        ['الكل'].concat(Object.keys(grades)).forEach(function (g) {
          var b = el('<button class="ftpill' + (cur === g ? ' on' : '') + '">' + esc(g) + ' (' + ar(g === 'الكل' ? D.length : grades[g]) + ')</button>');
          b.onclick = function () { cur = g; draw(); };
          bar.appendChild(b);
        });
        body.innerHTML = '';
        D.forEach(function (x) {
          var g = x.grade || 'غير محدد';
          if (cur !== 'الكل' && g !== cur) return;
          var card = el('<div class="ftcard"></div>');
          var h = '<div class="a">«' + esc(x.text) + '»</div>';
          h += '<div class="q">الدرجة: ' + esc(g) + '</div>';
          if (x.grader) h += '<div class="exp">حكم بها: ' + esc(x.grader) + '</div>';
          if (x.reason) h += '<div class="exp">سبب الضعف: ' + esc(x.reason) + '</div>';
          if (x.alternative) h += '<div class="exp">البديل الصحيح: ' + esc(x.alternative) + (x.alternative_source ? ' — ' + esc(x.alternative_source) : '') + '</div>';
          if (x.reference) h += '<div class="exp">المرجع: ' + esc(x.reference) + '</div>';
          if (x.source) h += '<div class="exp">المصدر: ' + esc(x.source) + '</div>';
          card.innerHTML = h;
          body.appendChild(card);
        });
      }
      v.appendChild(el('<div class="fthint">' + ar(D.length) + ' حديث مشهور. الدرجات زي ما هي: ضعيف · ضعيف جدًا · موضوع · لا أصل له.</div>'));
      v.appendChild(bar);
      v.appendChild(body);
      draw();
    });
  }});

  /* لعبة الصوت */
  FEATURES.push({ key: 'soundgame', title: 'لعبة الصوت', sub: 'اسمع واختار الذكر', run: function () {
    fscreen('لعبة الصوت', function (v) {
      v.innerHTML = '';
      var C = (W.CLIPS || []).filter(function (x) { return x.file; });
      if (C.length < 3) { v.appendChild(el('<div class="fthint">المقاطع الصوتية مش كفاية.</div>')); return; }
      var i = 0, sc = 0, total = 8;
      function draw() {
        v.innerHTML = '';
        if (i >= total) { v.appendChild(el('<div class="ftcard"><div class="q">خلصت</div><div class="a">نتيجتك ' + ar(sc) + ' من ' + ar(total) + '</div></div>')); return; }
        var right = C[Math.floor(Math.random() * C.length)];
        var opts = [right];
        shuffle(C).forEach(function (x) { if (opts.length < 4 && x.file !== right.file) opts.push(x); });
        opts = shuffle(opts);
        v.appendChild(el('<div class="fthint">' + ar(i + 1) + ' من ' + ar(total) + ' — اسمع واختار الذكر الصح</div>'));
        var b = el('<button class="ftbtn">اسمع</button>');
        b.onclick = function () { try { var a = new Audio('assets/audio/' + right.file); a.play(); } catch (e) {} };
        v.appendChild(b);
        var fb = el('<div class="exp"></div>');
        opts.forEach(function (o) {
          var x = el('<div class="ftrow"><span class="r">' + esc(o.name) + '</span><span class="c">›</span></div>');
          x.onclick = function () { if (o.file === right.file) { sc++; fb.innerHTML = 'صح ✔'; } else fb.innerHTML = 'غلط ✘ — الصح: ' + esc(right.name); i++; var n = el('<button class="ftbtn">اللي بعده</button>'); n.onclick = draw; v.appendChild(n); };
          v.appendChild(x);
        });
        v.appendChild(fb);
      }
      draw();
    });
  }});

  /* لعبة الأماكن */
  FEATURES.push({ key: 'placegame', title: 'لعبة الأماكن', sub: 'مين حصل فين', run: function () {
    fscreen('لعبة الأماكن', function (v) {
      ready(function (b) {
        v.innerHTML = '';
        var PL = ['بدر', 'أحد', 'الخندق', 'الحديبية', 'خيبر', 'تبوك', 'حنين', 'الطائف', 'مكة', 'المدينة', 'الطور', 'الأقصى', 'اليمن', 'الشام', 'العراق', 'مصر', 'الحبشة'];
        var withPlace = (b || []).filter(function (c) { var t = (c.q || '') + ' ' + (c.a || '') + ' ' + (c.ex || ''); return PL.some(function (p) { return t.indexOf(p) >= 0; }); });
        if (withPlace.length < 6) { v.appendChild(el('<div class="fthint">مفيش كروت فيها أماكن كفاية.</div>')); return; }
        var qs = shuffle(withPlace).slice(0, 8), i = 0, sc = 0;
        function draw() {
          v.innerHTML = '';
          if (i >= qs.length) { v.appendChild(el('<div class="ftcard"><div class="q">خلصت</div><div class="a">نتيجتك ' + ar(sc) + ' من ' + ar(qs.length) + '</div></div>')); return; }
          var c = qs[i], txt = (c.q || '') + ' ' + (c.a || '') + ' ' + (c.ex || '');
          var found = PL.filter(function (p) { return txt.indexOf(p) >= 0; });
          var right = found[0];
          var opts = [right];
          shuffle(PL).forEach(function (p) { if (opts.length < 4 && opts.indexOf(p) < 0) opts.push(p); });
          opts = shuffle(opts);
          v.appendChild(el('<div class="fthint">' + ar(i + 1) + ' من ' + ar(qs.length) + ' — المكان المذكور فين؟</div>'));
          v.appendChild(el('<div class="ftcard"><div class="q">' + esc(c.q) + '</div><div class="a">' + esc(c.a) + '</div></div>'));
          var fb = el('<div class="exp"></div>');
          opts.forEach(function (o) {
            var x = el('<button class="ftpill">' + esc(o) + '</button>');
            x.onclick = function () { if (o === right) { sc++; fb.innerHTML = 'صح ✔'; } else fb.innerHTML = 'غلط ✘ — الصح: ' + esc(right); i++; var n = el('<button class="ftbtn">اللي بعده</button>'); n.onclick = draw; v.appendChild(n); };
            v.appendChild(x);
          });
          v.appendChild(fb);
        }
        draw();
      });
    });
  }});

  /* ---------- محركات الألعاب الحقيقية (دفعة ١) ---------- */
  function memBoard(v, b, n, opt, done) {
    opt = opt || {};
    var secs = secGroups(b).filter(function (g) { return g.cards.length >= n; });
    if (!secs.length) { v.appendChild(el('<div class="fthint">مفيش محتوى كفاية للعبة دي.</div>')); return; }
    var SETS = opt.sets || 6, tiles = [], sid = 0, guard = 0;
    while (tiles.length < SETS * n && guard++ < 4000) {
      var g = pick(secs), cs = shuffle(g.cards).slice(0, n);
      if (cs.length < n) continue;
      sid++;
      cs.forEach(function (c, k) { tiles.push({ s: sid, t: (n === 2 ? (k === 0 ? c.q : c.a) : c.a), sec: g.name }); });
    }
    tiles = shuffle(tiles);
    var head = el('<div class="fthint"></div>');
    var grid = el('<div style="display:grid;grid-template-columns:repeat(' + (n >= 3 ? 4 : 3) + ',1fr);gap:8px"></div>');
    v.appendChild(head); v.appendChild(grid);
    var open = [], found = 0, moves = 0, left = opt.seconds || 0, timer = null;
    function paint() {
      head.innerHTML = 'لاقي ' + ar(SETS) + ' مجموعات · كل مجموعة ' + ar(n) + ' كروت · حركاتك ' + ar(moves)
        + (opt.seconds ? ' · فاضل ' + ar(left) + ' ث' : '');
    }
    tiles.forEach(function (t) {
      var node = el('<div class="ftcard" style="min-height:78px;display:flex;align-items:center;justify-content:center;text-align:center;cursor:pointer;font-size:13px;line-height:1.6;overflow:hidden"></div>');
      node.textContent = '؟';
      t.node = node;
      node.onclick = function () { tap(t); };
      grid.appendChild(node);
    });
    function reveal(t) { t.node.textContent = t.t; t.node.style.opacity = '1'; }
    function hide(t) { t.node.textContent = '؟'; }
    function tap(t) {
      if (t.done || open.indexOf(t) >= 0) return;
      if (opt.single && open.length) { hide(open[0]); open = []; }
      reveal(t); open.push(t);
      if (open.length === n) {
        moves++;
        var same = open.every(function (x) { return x.s === open[0].s; });
        if (same) {
          open.forEach(function (x) { x.done = true; x.node.style.opacity = '0.45'; x.node.style.border = '2px solid #25d08c'; });
          found++; open = []; paint();
          if (found === SETS) { finish(true); }
        } else {
          var bad = open.slice(); open = [];
          setTimeout(function () { bad.forEach(function (x) { if (!x.done) hide(x); }); paint(); }, 650);
          paint();
        }
      }
      paint();
    }
    function finish(win) {
      if (timer) { clearInterval(timer); timer = null; }
      v.innerHTML = '';
      v.appendChild(el('<div class="ftcard"><div class="q">' + (win ? 'خلصتها ✔' : 'الوقت خلص') + '</div><div class="a">حركاتك ' + ar(moves) + ' · مجموعات ' + ar(found) + ' من ' + ar(SETS) + '</div></div>'));
      var again = el('<button class="ftbtn">العبة تاني</button>');
      again.onclick = function () { if (done) done(); };
      v.appendChild(again);
    }
    if (opt.peek) { tiles.forEach(reveal); setTimeout(function () { tiles.forEach(function (t) { if (!t.done) hide(t); }); }, opt.peek); }
    if (opt.seconds) { timer = setInterval(function () { left--; paint(); if (left <= 0) finish(false); }, 1000); }
    paint();
  }
  function memFeature(key, title, sub, n, opt) {
    FEATURES.push({ key: key, title: title, sub: sub, run: function () {
      fscreen(title, function (v) { ready(function (b) { v.innerHTML = ''; memBoard(v, b || [], n, opt, function () { fclose(); }); }); });
    }});
  }
  memFeature('mem3', 'التقليب الثلاثي', '٣ كروت من نفس القسم', 3, {});
  memFeature('mem4', 'التقليب الرباعي', '٤ كروت من نفس القسم', 4, { sets: 4 });
  memFeature('memsingle', 'قلب واحد بس', 'كارت واحد مكشوف في المرة', 2, { single: true });
  memFeature('mempeek', 'التقليب بالظل', 'بصّة سريعة قبل ما يتقلب', 2, { peek: 1800 });
  memFeature('memtimer', 'التقليب المكلف بالوقت', 'كل حركة بوقت', 2, { seconds: 90 });
  FEATURES.push({ key: 'memlayer', title: 'التقليب الطبقي', sub: '٣ طبقات ورا بعض', run: function () {
    fscreen('التقليب الطبقي', function (v) {
      ready(function (b) {
        v.innerHTML = '';
        var layer = 0;
        function round() {
          if (layer >= 3) { v.innerHTML = ''; v.appendChild(el('<div class="ftcard"><div class="q">خلصت الطبقات الثلاثة ✔</div></div>')); return; }
          v.innerHTML = '';
          v.appendChild(el('<div class="ftpill">الطبقة ' + ar(layer + 1) + ' من ٣</div>'));
          var box = el('<div></div>'); v.appendChild(box);
          memBoard(box, b || [], 2, { sets: 2 }, function () { layer++; round(); });
        }
        round();
      });
    });
  }});

  /* اختار اتنين */
  FEATURES.push({ key: 'picktwo', title: 'اضغط اتنين', sub: 'اختار الاتنين الصح', run: function () {
    fscreen('اضغط اتنين', function (v) {
      ready(function (b) {
        v.innerHTML = '';
        var secs = secGroups(b || []).filter(function (g) { return g.cards.length >= 3; });
        if (secs.length < 2) { v.appendChild(el('<div class="fthint">مفيش محتوى كفاية.</div>')); return; }
        var i = 0, sc = 0, total = 6;
        function draw() {
          v.innerHTML = '';
          if (i >= total) { v.appendChild(el('<div class="ftcard"><div class="q">خلصت</div><div class="a">نتيجتك ' + ar(sc) + ' من ' + ar(total) + '</div></div>')); return; }
          var g1 = pick(secs), g2 = pick(secs);
          if (g1 === g2) g2 = secs[(secs.indexOf(g1) + 1) % secs.length];
          var inS = shuffle(g1.cards).slice(0, 2), outS = shuffle(g2.cards).slice(0, 3);
          if (inS.length < 2 || outS.length < 3) { i++; return draw(); }
          var opts = shuffle(inS.map(function (c) { return { c: c, ok: true }; }).concat(outS.map(function (c) { return { c: c, ok: false }; })));
          var picked = [];
          v.appendChild(el('<div class="fthint">' + ar(i + 1) + ' من ' + ar(total) + ' — اختار الاتنين اللي من «' + esc(g1.name) + '»</div>'));
          var fb = el('<div class="exp"></div>');
          opts.forEach(function (o) {
            var x = el('<div class="ftcard" style="cursor:pointer"><div class="fta">' + esc(o.c.a) + '</div></div>');
            x.onclick = function () {
              if (x.dataset.done) return;
              x.dataset.done = '1'; x.style.opacity = '0.5'; picked.push(o);
              if (picked.length === 2) {
                var good = picked.filter(function (p) { return p.ok; }).length;
                if (good === 2) { sc++; fb.innerHTML = 'صح ✔'; } else fb.innerHTML = 'غلط ✘ — واحد منهم على الأقل من «' + esc(g2.name) + '»';
                i++; var n = el('<button class="ftbtn">اللي بعده</button>'); n.onclick = draw; v.appendChild(n);
              }
            };
            v.appendChild(x);
          });
          v.appendChild(fb);
        }
        draw();
      });
    });
  }});

  /* المختلف في مجموعة */
  FEATURES.push({ key: 'oddone', title: 'المختلف في مجموعة', sub: 'لاقي الكارت الغريب', run: function () {
    fscreen('المختلف في مجموعة', function (v) {
      ready(function (b) {
        v.innerHTML = '';
        var secs = secGroups(b || []).filter(function (g) { return g.cards.length >= 4; });
        if (secs.length < 2) { v.appendChild(el('<div class="fthint">مفيش محتوى كفاية.</div>')); return; }
        var i = 0, sc = 0, total = 8;
        function draw() {
          v.innerHTML = '';
          if (i >= total) { v.appendChild(el('<div class="ftcard"><div class="q">خلصت</div><div class="a">نتيجتك ' + ar(sc) + ' من ' + ar(total) + '</div></div>')); return; }
          var g1 = pick(secs), g2 = pick(secs);
          if (g1 === g2) g2 = secs[(secs.indexOf(g1) + 1) % secs.length];
          var odd = pick(g2.cards);
          var opts = shuffle(g1.cards).slice(0, 4).map(function (c) { return { c: c, odd: false }; });
          opts.push({ c: odd, odd: true });
          opts = shuffle(opts);
          v.appendChild(el('<div class="fthint">' + ar(i + 1) + ' من ' + ar(total) + ' — ٤ من «' + esc(g1.name) + '» وواحد مش منهم. مين الغريب؟</div>'));
          var fb = el('<div class="exp"></div>');
          opts.forEach(function (o) {
            var x = el('<div class="ftcard" style="cursor:pointer"><div class="fta">' + esc(o.c.a) + '</div></div>');
            x.onclick = function () {
              if (o.odd) { sc++; fb.innerHTML = 'صح ✔ — ده من «' + esc(g2.name) + '»'; }
              else { fb.innerHTML = 'غلط ✘ — الغريب هو اللي من «' + esc(g2.name) + '»'; }
              i++; var n = el('<button class="ftbtn">اللي بعده</button>'); n.onclick = draw; v.appendChild(n);
            };
            v.appendChild(x);
          });
          v.appendChild(fb);
        }
        draw();
      });
    });
  }});

  /* الأقرب للرقم */
  FEATURES.push({ key: 'closestnum', title: 'الأقرب للرقم', sub: 'كم آية في السورة', run: function () {
    fscreen('الأقرب للرقم', function (v) {
      v.innerHTML = '';
      var Q = (W.QURAN_INDEX || []).filter(function (x) { return x.ayat; });
      if (Q.length < 8) { v.appendChild(el('<div class="fthint">ملف السور لسه ما وصلش.</div>')); return; }
      var i = 0, sc = 0, total = 8;
      function draw() {
        v.innerHTML = '';
        if (i >= total) { v.appendChild(el('<div class="ftcard"><div class="q">خلصت</div><div class="a">نتيجتك ' + ar(sc) + ' من ' + ar(total) + '</div></div>')); return; }
        var s = pick(Q), opts = [{ n: s.ayat }], guard = 0;
        while (opts.length < 3 && guard++ < 200) {
          var o = pick(Q);
          if (o.ayat !== s.ayat && !opts.some(function (x) { return x.n === o.ayat; })) opts.push({ n: o.ayat });
        }
        var best = opts[0];
        opts.forEach(function (x) { if (Math.abs(x.n - s.ayat) < Math.abs(best.n - s.ayat)) best = x; });
        opts = shuffle(opts);
        v.appendChild(el('<div class="fthint">' + ar(i + 1) + ' من ' + ar(total) + ' — كم آية في سورة ' + esc(s.name) + '؟ اختار الأقرب</div>'));
        var fb = el('<div class="exp"></div>');
        opts.forEach(function (o) {
          var x = el('<button class="ftpill">' + ar(o.n) + ' آية</button>');
          x.onclick = function () {
            if (o === best) { sc++; fb.innerHTML = 'صح ✔ — العدد ' + ar(s.ayat); } else fb.innerHTML = 'غلط ✘ — العدد ' + ar(s.ayat);
            i++; var n = el('<button class="ftbtn">اللي بعده</button>'); n.onclick = draw; v.appendChild(n);
          };
          v.appendChild(x);
        });
        v.appendChild(fb);
      }
      draw();
    });
  }});

  /* الكلمة المفتاحية */
  FEATURES.push({ key: 'keyword', title: 'الكلمة المفتاحية', sub: 'الكلمة اللي مش موجودة في كروت تانية', run: function () {
    fscreen('الكلمة المفتاحية', function (v) {
      ready(function (b) {
        v.innerHTML = '';
        var pool = shuffle(b || []).filter(function (c) { return String(c.a || '').split(/\s+/).length >= 5; }).slice(0, 30);
        if (pool.length < 5) { v.appendChild(el('<div class="fthint">مفيش محتوى كفاية.</div>')); return; }
        var sample = shuffle(b || []).slice(0, 300);
        function words(t) { return String(t || '').split(/\s+/).map(function (w) { return w.replace(/[^\u0621-\u064A]/g, ''); }).filter(function (w) { return w.length >= 4; }); }
        var i = 0, sc = 0, total = 6;
        function draw() {
          v.innerHTML = '';
          if (i >= total) { v.appendChild(el('<div class="ftcard"><div class="q">خلصت</div><div class="a">نتيجتك ' + ar(sc) + ' من ' + ar(total) + '</div></div>')); return; }
          var c = pick(pool), mine = words(c.a);
          var uniq = [];
          mine.forEach(function (w) { if (uniq.indexOf(w) < 0) uniq.push(w); });
          if (uniq.length < 2) { i++; return draw(); }
          var cnt = {};
          sample.forEach(function (o) {
            if (o === c) return;
            words(o.a).forEach(function (w) { cnt[w] = (cnt[w] || 0) + 1; });
          });
          uniq.sort(function (x, y) { return (cnt[x] || 0) - (cnt[y] || 0); });
          var key = uniq[0];
          var others = uniq.slice(1).filter(function (w) { return w !== key; });
          if (others.length < 3) {
            var poolW = [];
            sample.forEach(function (o) { words(o.a).forEach(function (w) { if (w !== key && poolW.indexOf(w) < 0) poolW.push(w); }); });
            others = others.concat(shuffle(poolW).slice(0, 4 - others.length));
          }
          others = shuffle(others).slice(0, 3);
          if (others.length < 3) { i++; return draw(); }
          var opts = shuffle([key].concat(others));
          v.appendChild(el('<div class="fthint">' + ar(i + 1) + ' من ' + ar(total) + ' — أنهي كلمة في الكارت ده مش بتتكرر في كروت تانية؟</div>'));
          v.appendChild(el('<div class="ftcard"><div class="ftq">' + esc(c.q) + '</div><div class="fta">' + esc(c.a) + '</div></div>'));
          var fb = el('<div class="exp"></div>');
          opts.forEach(function (w) {
            var x = el('<button class="ftpill">' + esc(w) + '</button>');
            x.onclick = function () { if (w === key) { sc++; fb.innerHTML = 'صح ✔'; } else fb.innerHTML = 'غلط ✘ — الصح: ' + esc(key); i++; var n = el('<button class="ftbtn">اللي بعده</button>'); n.onclick = draw; v.appendChild(n); };
            v.appendChild(x);
          });
          v.appendChild(fb);
        }
        draw();
      });
    });
  }});

  /* عد الحروف */
  FEATURES.push({ key: 'countletters', title: 'عد الحروف', sub: 'عدّ / أول حرف / آخر حرف', run: function () {
    fscreen('عد الحروف', function (v) {
      ready(function (b) {
        v.innerHTML = '';
        var pool = shuffle(b || []).filter(function (c) { return String(c.a || '').length >= 25; }).slice(0, 30);
        if (pool.length < 5) { v.appendChild(el('<div class="fthint">مفيش محتوى كفاية.</div>')); return; }
        var i = 0, sc = 0, total = 8;
        function draw() {
          v.innerHTML = '';
          if (i >= total) { v.appendChild(el('<div class="ftcard"><div class="q">خلصت</div><div class="a">نتيجتك ' + ar(sc) + ' من ' + ar(total) + '</div></div>')); return; }
          var mode = i % 3, c = pick(pool), a = String(c.a);
          var fb = el('<div class="exp"></div>');
          if (mode === 0) {
            var counts = {};
            a.replace(/[^\u0621-\u064A]/g, '').split('').forEach(function (ch) { counts[ch] = (counts[ch] || 0) + 1; });
            var letters = Object.keys(counts);
            var ch2 = pick(letters), right = counts[ch2];
            var opts = [right];
            [right + 1, Math.max(1, right - 1), right + 2].forEach(function (x) { if (opts.indexOf(x) < 0) opts.push(x); });
            opts = shuffle(opts.slice(0, 4));
            v.appendChild(el('<div class="fthint">' + ar(i + 1) + ' من ' + ar(total) + ' — حرف «' + esc(ch2) + '» اتكرر كم مرة؟</div>'));
            v.appendChild(el('<div class="ftcard"><div class="fta">' + esc(a) + '</div></div>'));
            opts.forEach(function (x) {
              var btn = el('<button class="ftpill">' + ar(x) + '</button>');
              btn.onclick = function () { if (x === right) { sc++; fb.innerHTML = 'صح ✔'; } else fb.innerHTML = 'غلط ✘ — العدد ' + ar(right); i++; var n = el('<button class="ftbtn">اللي بعده</button>'); n.onclick = draw; v.appendChild(n); };
              v.appendChild(btn);
            });
          } else if (mode === 1) {
            var ws = a.split(/\s+/).filter(Boolean);
            if (ws.length < 4) { i++; return draw(); }
            var firsts = ws.map(function (w) { return w.replace(/[^\u0621-\u064A]/g, '').charAt(0) || '·'; }).join(' ');
            var opts2 = [a];
            shuffle(b || []).forEach(function (o) { if (opts2.length >= 4) return; var oa = String(o.a || ''); if (oa.length >= 15 && oa !== a) opts2.push(oa); });
            if (opts2.length < 3) { i++; return draw(); }
            opts2 = shuffle(opts2);
            v.appendChild(el('<div class="fthint">' + ar(i + 1) + ' من ' + ar(total) + ' — أول حرف من كل كلمة بيكوّن أنهي جملة؟</div>'));
            v.appendChild(el('<div class="ftcard"><div class="ftq" style="letter-spacing:4px">' + esc(firsts) + '</div></div>'));
            opts2.forEach(function (o) {
              var btn = el('<div class="ftcard" style="cursor:pointer"><div class="fta">' + esc(String(o).slice(0, 70)) + '…</div></div>');
              btn.onclick = function () { if (o === a) { sc++; fb.innerHTML = 'صح ✔'; } else fb.innerHTML = 'غلط ✘'; i++; var n = el('<button class="ftbtn">اللي بعده</button>'); n.onclick = draw; v.appendChild(n); };
              v.appendChild(btn);
            });
          } else {
            var lastL = a.replace(/[^\u0621-\u064A]/g, '').slice(-1);
            var opts3 = [a];
            shuffle(b || []).forEach(function (o) { if (opts3.length >= 4) return; var oa = String(o.a || ''); if (oa.length >= 15 && oa !== a) opts3.push(oa); });
            if (opts3.length < 3) { i++; return draw(); }
            opts3 = shuffle(opts3);
            v.appendChild(el('<div class="fthint">' + ar(i + 1) + ' من ' + ar(total) + ' — أنهي إجابة آخر حرف فيها «' + esc(lastL) + '»؟</div>'));
            opts3.forEach(function (o) {
              var btn = el('<div class="ftcard" style="cursor:pointer"><div class="fta">' + esc(String(o).slice(0, 70)) + '…</div></div>');
              btn.onclick = function () { if (o === a) { sc++; fb.innerHTML = 'صح ✔'; } else fb.innerHTML = 'غلط ✘'; i++; var n = el('<button class="ftbtn">اللي بعده</button>'); n.onclick = draw; v.appendChild(n); };
              v.appendChild(btn);
            });
          }
          v.appendChild(fb);
        }
        draw();
      });
    });
  }});

  /* كلمة من حروف */
  FEATURES.push({ key: 'anagram', title: 'كلمة من حروف', sub: 'رتّب الحروف', run: function () {
    fscreen('كلمة من حروف', function (v) {
      ready(function (b) {
        v.innerHTML = '';
        var pool = shuffle(b || []).filter(function (c) { return String(c.a || '').split(/\s+/).some(function (w) { return w.length >= 5 && w.length <= 9; }); }).slice(0, 8);
        if (!pool.length) { v.appendChild(el('<div class="fthint">مفيش كلمات مناسبة.</div>')); return; }
        var i = 0, sc = 0;
        function draw() {
          v.innerHTML = '';
          if (i >= pool.length) { v.appendChild(el('<div class="ftcard"><div class="q">خلصت</div><div class="a">نتيجتك ' + ar(sc) + ' من ' + ar(pool.length) + '</div></div>')); return; }
          var c = pool[i];
          var words = String(c.a).split(/\s+/).filter(function (w) { return w.length >= 5 && w.length <= 9; });
          var right = pick(words), mix = shuffle(right.split('')).join(' ');
          var opts = [right];
          shuffle(b || []).forEach(function (o) {
            if (opts.length >= 4) return;
            var ow = String(o.a || '').split(/\s+/).filter(function (w) { return w.length === right.length && w !== right; });
            if (ow[0] && opts.indexOf(ow[0]) < 0) opts.push(ow[0]);
          });
          if (opts.length < 2) { i++; return draw(); }
          opts = shuffle(opts);
          v.appendChild(el('<div class="fthint">' + ar(i + 1) + ' من ' + ar(pool.length) + ' — الحروف دي بتكوّن كلمة من الإجابة</div>'));
          v.appendChild(el('<div class="ftcard"><div class="ftq" style="letter-spacing:8px">' + esc(mix) + '</div><div class="ftsec">' + esc(c.q) + '</div></div>'));
          var fb = el('<div class="exp"></div>');
          opts.forEach(function (o) {
            var btn = el('<button class="ftpill">' + esc(o) + '</button>');
            btn.onclick = function () { if (o === right) { sc++; fb.innerHTML = 'صح ✔'; } else fb.innerHTML = 'غلط ✘ — الصح: ' + esc(right); i++; var n = el('<button class="ftbtn">اللي بعده</button>'); n.onclick = draw; v.appendChild(n); };
            v.appendChild(btn);
          });
          v.appendChild(fb);
        }
        draw();
      });
    });
  }});

  /* التصحيح الذاتي */
  FEATURES.push({ key: 'fixit', title: 'التصحيح الذاتي', sub: 'لاقي الكلمة اللي اتغيرت', run: function () {
    fscreen('التصحيح الذاتي', function (v) {
      ready(function (b) {
        v.innerHTML = '';
        var pool = shuffle(b || []).filter(function (c) { return String(c.a || '').split(/\s+/).length >= 5; }).slice(0, 8);
        if (!pool.length) { v.appendChild(el('<div class="fthint">مفيش إجابات طويلة كفاية.</div>')); return; }
        var i = 0, sc = 0;
        function draw() {
          v.innerHTML = '';
          if (i >= pool.length) { v.appendChild(el('<div class="ftcard"><div class="q">خلصت</div><div class="a">نتيجتك ' + ar(sc) + ' من ' + ar(pool.length) + '</div></div>')); return; }
          var c = pool[i], words = String(c.a).split(/\s+/);
          var wi = 1 + Math.floor(Math.random() * (words.length - 1));
          var right = words[wi];
          var ow = String((pick(b) || {}).a || '').split(/\s+/).filter(function (w) { return w.length > 2 && w !== right; });
          var fake = ow.length ? pick(ow) : right + 'ة';
          var tampered = words.slice(0, wi).concat([fake]).concat(words.slice(wi + 1)).join(' ');
          v.appendChild(el('<div class="fthint">' + ar(i + 1) + ' من ' + ar(pool.length) + ' — الكارت ده فيه كلمة متغيّرة. دوّر عليها.</div>'));
          v.appendChild(el('<div class="ftcard"><div class="ftq">' + esc(c.q) + '</div><div class="fta">' + esc(tampered) + '</div></div>'));
          var opts = shuffle([{ w: fake, ok: true }, { w: right, ok: false }]);
          shuffle(words).forEach(function (w) { if (opts.length < 4 && w.length > 2 && w !== right && w !== fake) opts.push({ w: w, ok: false }); });
          var fb = el('<div class="exp"></div>');
          opts.forEach(function (o) {
            var btn = el('<button class="ftpill">' + esc(o.w) + '</button>');
            btn.onclick = function () { if (o.ok) { sc++; fb.innerHTML = 'صح ✔ — الصح: ' + esc(right); } else fb.innerHTML = 'غلط ✘ — الصح: ' + esc(right); i++; var n = el('<button class="ftbtn">اللي بعده</button>'); n.onclick = draw; v.appendChild(n); };
            v.appendChild(btn);
          });
          v.appendChild(fb);
        }
        draw();
      });
    });
  }});

  /* ---------- محركات الألعاب (دفعة ٢) ---------- */
  function qOpts(b, c, n) {
    var out = [c], pool = shuffle(b || []).filter(function (x) { return x !== c && x.q && x.q !== c.q; });
    for (var i = 0; i < pool.length && out.length < n; i++) out.push(pool[i]);
    return shuffle(out);
  }
  /* عكس السؤال */
  FEATURES.push({ key: 'reverse', title: 'عكس السؤال', sub: 'الإجابة موجودة، دوّر على السؤال', run: function () {
    fscreen('عكس السؤال', function (v) {
      ready(function (b) {
        v.innerHTML = '';
        var i = 0, sc = 0, total = 8;
        function draw() {
          v.innerHTML = '';
          if (i >= total) { v.appendChild(el('<div class="ftcard"><div class="q">خلصت</div><div class="a">نتيجتك ' + ar(sc) + ' من ' + ar(total) + '</div></div>')); return; }
          var c = pick(b);
          var opts = qOpts(b, c, 4);
          v.appendChild(el('<div class="fthint">' + ar(i + 1) + ' من ' + ar(total) + ' — الإجابة دي بتاعة أنهي سؤال؟</div>'));
          v.appendChild(el('<div class="ftcard"><div class="fta">' + esc(c.a) + '</div></div>'));
          var fb = el('<div class="exp"></div>');
          opts.forEach(function (o) {
            var x = el('<div class="ftcard" style="cursor:pointer"><div class="ftq" style="font-size:15px">' + esc(o.q) + '</div></div>');
            x.onclick = function () { if (o === c) { sc++; fb.innerHTML = 'صح ✔'; } else fb.innerHTML = 'غلط ✘ — الصح: ' + esc(c.q); i++; var n = el('<button class="ftbtn">اللي بعده</button>'); n.onclick = draw; v.appendChild(n); };
            v.appendChild(x);
          });
          v.appendChild(fb);
        }
        draw();
      });
    });
  }});

  /* كروت بتعدي */
  FEATURES.push({ key: 'flash', title: 'آخر ثلاثة', sub: 'كروت بتعدي بسرعة', run: function (v0) {
    fscreen('آخر ثلاثة', function (v) {
      ready(function (b) {
        v.innerHTML = '';
        var pool = shuffle(b || []).slice(0, 40);
        if (pool.length < 8) { v.appendChild(el('<div class="fthint">مفيش محتوى كفاية.</div>')); return; }
        var seq = [], guard = 0;
        while (seq.length < 6 && guard++ < 100) { var c = pick(pool); seq.push(c); }
        var idx = 0;
        v.appendChild(el('<div class="fthint">هتشوف ٦ كروت واحد ورا التاني. ركّز.</div>'));
        var stage = el('<div class="ftcard" style="min-height:150px;display:flex;align-items:center;justify-content:center;text-align:center"></div>');
        v.appendChild(stage);
        (function next() {
          if (idx >= seq.length) {
            v.innerHTML = '';
            v.appendChild(el('<div class="fthint">إيه آخر ٣ كروت شفتهم بالترتيب؟ اختار التلاتة</div>'));
            var last3 = seq.slice(3);
            var opts = shuffle(last3.concat(shuffle(pool.filter(function (x) { return last3.indexOf(x) < 0; })).slice(0, 3)));
            var picked = [], fb = el('<div class="exp"></div>');
            opts.forEach(function (o) {
              var x = el('<div class="ftcard" style="cursor:pointer"><div class="fta" style="font-size:15px">' + esc(String(o.a).slice(0, 80)) + '</div></div>');
              x.onclick = function () {
                if (x.dataset.d) return; x.dataset.d = '1'; x.style.opacity = '.5'; picked.push(o);
                if (picked.length === 3) {
                  var ok = picked.every(function (p) { return last3.indexOf(p) >= 0; });
                  fb.innerHTML = ok ? 'صح ✔' : 'غلط ✘ — التلاتة الأخيرين: ' + esc(last3.map(function (z) { return String(z.a).slice(0, 25); }).join(' / '));
                  var n = el('<button class="ftbtn">العبة تاني</button>'); n.onclick = function () { fclose(); v0 && 0; }; v.appendChild(n);
                }
              };
              v.appendChild(x);
            });
            v.appendChild(fb);
            return;
          }
          stage.innerHTML = '<div class="fta" style="font-size:17px">' + esc(String(seq[idx].a).slice(0, 90)) + '</div>';
          v.querySelector('.fthint').textContent = 'كارت ' + ar(idx + 1) + ' من ' + ar(seq.length);
          idx++;
          setTimeout(next, 1100);
        })();
      });
    });
  }});

  /* المطابقة بالأرقام */
  FEATURES.push({ key: 'numpair', title: 'المطابقة بالأرقام', sub: 'رقم بالعدد وتوأمه بالحروف', run: function () {
    fscreen('المطابقة بالأرقام', function (v) {
      var ONES = ['', 'واحد', 'اتنين', 'تلاتة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'تمانية', 'تسعة'];
      var TEENS = ['عشرة', 'حداشر', 'اتناشر', 'تلاتاشر', 'أربعتاشر', 'خمستاشر', 'ستاشر', 'سبعتاشر', 'تمنتاشر', 'تسعتاشر'];
      var TENS = ['', 'عشرة', 'عشرين', 'تلاتين', 'أربعين', 'خمسين', 'ستين', 'سبعين', 'تمانين', 'تسعين'];
      function words(n) {
        if (n < 10) return ONES[n];
        if (n < 20) return TEENS[n - 10];
        if (n < 100) { var t = Math.floor(n / 10), o = n % 10; return o ? ONES[o] + ' و' + TENS[t] : TENS[t]; }
        var h = Math.floor(n / 100), r = n % 100;
        var hw = (h === 1 ? 'مية' : ONES[h] + 'مية');
        return r ? hw + ' و' + words(r) : hw;
      }
      var i = 0, sc = 0, total = 8;
      function draw() {
        v.innerHTML = '';
        if (i >= total) { v.appendChild(el('<div class="ftcard"><div class="q">خلصت</div><div class="a">نتيجتك ' + ar(sc) + ' من ' + ar(total) + '</div></div>')); return; }
        var n = 3 + Math.floor(Math.random() * 900);
        var right = words(n), opts = [right], guard = 0;
        while (opts.length < 4 && guard++ < 60) { var m = 3 + Math.floor(Math.random() * 900); var w = words(m); if (opts.indexOf(w) < 0) opts.push(w); }
        opts = shuffle(opts);
        v.appendChild(el('<div class="fthint">' + ar(i + 1) + ' من ' + ar(total) + ' — الرقم ده بالحروف إيه؟</div>'));
        v.appendChild(el('<div class="ftcard"><div class="ftq" style="font-size:34px">' + ar(n) + '</div></div>'));
        var fb = el('<div class="exp"></div>');
        opts.forEach(function (o) {
          var x = el('<button class="ftpill">' + esc(o) + '</button>');
          x.onclick = function () { if (o === right) { sc++; fb.innerHTML = 'صح ✔'; } else fb.innerHTML = 'غلط ✘ — الصح: ' + esc(right); i++; var nb = el('<button class="ftbtn">اللي بعده</button>'); nb.onclick = draw; v.appendChild(nb); };
          v.appendChild(x);
        });
        v.appendChild(fb);
      }
      draw();
    });
  }});

  /* السلم */
  FEATURES.push({ key: 'ladder', title: 'السلم', sub: '٧ درجات، كل درجة سؤال', run: function () {
    fscreen('السلم', function (v) {
      ready(function (b) {
        v.innerHTML = '';
        var rung = 0, total = 7, lives = 2;
        function draw() {
          v.innerHTML = '';
          if (rung >= total) { v.appendChild(el('<div class="ftcard"><div class="q">وصلت لفوق ✔</div><div class="a">خلّصت السلم كله</div></div>')); return; }
          if (lives <= 0) { v.appendChild(el('<div class="ftcard"><div class="q">وقفت عند الدرجة ' + ar(rung + 1) + '</div><div class="a">جرّب تاني</div></div>')); return; }
          var c = pick(b);
          var opts = qOpts(b, c, 4);
          v.appendChild(el('<div class="ftpill">الدرجة ' + ar(rung + 1) + ' من ' + ar(total) + ' · محاولات ' + ar(lives) + '</div>'));
          v.appendChild(el('<div class="ftcard"><div class="ftq">' + esc(c.q) + '</div></div>'));
          var fb = el('<div class="exp"></div>');
          opts.forEach(function (o) {
            var x = el('<div class="ftpick">' + esc(o.a) + '</div>');
            x.onclick = function () {
              if (o === c) { rung++; fb.innerHTML = 'صح ✔ — طلعت درجة'; } else { lives--; fb.innerHTML = 'غلط ✘ — نزلت محاولة'; }
              var nb = el('<button class="ftbtn">كمّل</button>'); nb.onclick = draw; v.appendChild(nb);
            };
            v.appendChild(x);
          });
          v.appendChild(fb);
        }
        draw();
      });
    });
  }});

  /* جولة بمقاسات */
  function sessionFeature(key, title, sub, cfg) {
    FEATURES.push({ key: key, title: title, sub: sub, run: function () {
      fscreen(title, function (v) {
        ready(function (b) {
          v.innerHTML = '';
          if (!b) { v.appendChild(el('<div class="fthint">المحتوى لسه بيتحمّل.</div>')); return; }
          var pool = b.slice();
          if (cfg.today) {
            var d = new Date(), seed = d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
            pool.sort(function (x, y) { var a = String(x.q || ''), c2 = String(y.q || ''); return ((a.length * seed) % 97) - ((c2.length * seed) % 97); });
          } else pool = shuffle(pool);
          if (cfg.mistakes) {
            try { var mk = JSON.parse(localStorage.getItem('feat.mistakes') || '[]'); var sel = pool.filter(function (x) { return mk.indexOf(x.q) >= 0; }); if (sel.length >= 3) pool = sel.concat(pool); } catch (e) {}
          }
          var total = cfg.count || 10, i = 0, sc = 0, wrong = [];
          function draw() {
            v.innerHTML = '';
            if (i >= total || (cfg.oneMistake && wrong.length)) {
              v.appendChild(el('<div class="ftcard"><div class="q">' + (wrong.length && cfg.oneMistake ? 'خلاص، غلطة واحدة كفاية' : 'خلصت الجولة') + '</div><div class="a">صح ' + ar(sc) + ' من ' + ar(i) + '</div></div>'));
              if (wrong.length) { try { var mk = JSON.parse(localStorage.getItem('feat.mistakes') || '[]'); wrong.forEach(function (q) { if (mk.indexOf(q) < 0) mk.push(q); }); localStorage.setItem('feat.mistakes', JSON.stringify(mk.slice(-50))); } catch (e) {} }
              return;
            }
            var c = pool[i % pool.length];
            var opts = qOpts(b, c, 4);
            v.appendChild(el('<div class="ftpill">سؤال ' + ar(i + 1) + ' من ' + ar(total) + ' · صح ' + ar(sc) + '</div>'));
            v.appendChild(el('<div class="ftcard"><div class="ftq">' + esc(c.q) + '</div></div>'));
            var fb = el('<div class="exp"></div>');
            opts.forEach(function (o) {
              var x = el('<div class="ftpick">' + esc(o.a) + '</div>');
              x.onclick = function () {
                if (o === c) { sc++; fb.innerHTML = 'صح ✔'; } else { wrong.push(c.q); fb.innerHTML = 'غلط ✘ — ' + esc(c.a); }
                i++; var nb = el('<button class="ftbtn">اللي بعده</button>'); nb.onclick = draw; v.appendChild(nb);
              };
              v.appendChild(x);
            });
            v.appendChild(fb);
          }
          draw();
        });
      });
    }});
  }
  sessionFeature('quiz20', 'عشرين سؤال', 'جولة ٢٠ سؤال', { count: 20 });
  sessionFeature('nomistake', 'بلا أخطاء', 'أي غلطة تخلص الجولة', { count: 20, oneMistake: true });
  sessionFeature('todayround', 'جولة اليوم', 'نفس الجولة لكل يوم', { count: 10, today: true });
  sessionFeature('mistakes', 'مراجعة الأخطاء', 'جولة من اللي غلطت فيه', { count: 10, mistakes: true });

  /* لوحة البينجو */
  FEATURES.push({ key: 'hunt', title: 'لوتو المعرفة', sub: 'لوحة ٥×٥ ونشوف مين تلاقيه', run: function () {
    fscreen('لوتو المعرفة', function (v) {
      ready(function (b) {
        v.innerHTML = '';
        var cells = shuffle(b || []).slice(0, 25);
        if (cells.length < 25) { v.appendChild(el('<div class="fthint">مفيش محتوى كفاية.</div>')); return; }
        var grid = el('<div style="display:grid;grid-template-columns:repeat(5,1fr);gap:5px"></div>');
        var head = el('<div class="fthint"></div>');
        v.appendChild(head); v.appendChild(grid);
        var hits = 0, miss = 0;
        cells.forEach(function (c) {
          var node = el('<div class="ftcard" style="min-height:62px;display:flex;align-items:center;justify-content:center;font-size:10px;text-align:center;cursor:pointer;padding:6px;line-height:1.35"></div>');
          node.textContent = String(c.a).slice(0, 34);
          node.onclick = function () { if (c === target) { node.style.border = '2px solid #25d08c'; node.style.opacity = '.5'; hits++; next(); } else { miss++; node.style.border = '2px solid #f472b6'; setTimeout(function () { node.style.border = ''; }, 400); } };
          grid.appendChild(node);
        });
        var target = null;
        function next() {
          if (hits >= 5) { head.textContent = 'خلصت ✔ ٥ إجابات صح · غلطاتك ' + ar(miss); return; }
          target = pick(cells);
          head.textContent = 'دوّر على إجابة: ' + String(target.q).slice(0, 70) + ' · صح ' + ar(hits) + ' · غلط ' + ar(miss);
        }
        next();
      });
    });
  }});

  /* كلمة في كلمة */
  FEATURES.push({ key: 'letters', title: 'كلمة في كلمة', sub: 'كلمة مخفية جوه كلمة أطول', run: function () {
    fscreen('كلمة في كلمة', function (v) {
      ready(function (b) {
        v.innerHTML = '';
        var pool = shuffle(b || []).filter(function (c) { return String(c.a || '').length > 20; }).slice(0, 60);
        if (pool.length < 5) { v.appendChild(el('<div class="fthint">مفيش محتوى كفاية.</div>')); return; }
        var i = 0, sc = 0, total = 6;
        function buildPuzzle() {
          var tries = 0, cand = shuffle(pool);
          while (tries < cand.length) {
            var c = cand[tries++], txt = String(c.a || '');
            var ws = txt.split(/\s+/).map(function (w) { return w.replace(/[^\u0621-\u064A]/g, ''); }).filter(function (w) { return w.length >= 3; });
            if (ws.length < 4) continue;
            for (var li = 0; li < ws.length; li++) {
              var long = ws[li];
              var inside = ws.filter(function (w) { return w !== long && long.indexOf(w) >= 0; });
              if (!inside.length) continue;
              var right = pick(inside);
              var opts = [right];
              shuffle(ws).forEach(function (w) { if (opts.length < 4 && w !== right && long.indexOf(w) < 0) opts.push(w); });
              if (opts.length < 3) continue;
              return { long: long, right: right, opts: shuffle(opts) };
            }
          }
          return null;
        }
        function draw() {
          v.innerHTML = '';
          if (i >= total) { v.appendChild(el('<div class="ftcard"><div class="q">خلصت</div><div class="a">نتيجتك ' + ar(sc) + ' من ' + ar(total) + '</div></div>')); return; }
          var pz = buildPuzzle();
          if (!pz) { v.appendChild(el('<div class="ftcard"><div class="q">مفيش لغز جاهز</div><div class="a">المحتوى الحالي مش فيه كلمات متداخلة كفاية.</div></div>')); return; }
          var long = pz.long, right = pz.right, opts = pz.opts;
          opts = shuffle(opts);
          v.appendChild(el('<div class="fthint">' + ar(i + 1) + ' من ' + ar(total) + ' — أنهي كلمة من دول موجودة جوه الكلمة الكبيرة؟</div>'));
          v.appendChild(el('<div class="ftcard"><div class="ftq" style="letter-spacing:3px">' + esc(long) + '</div></div>'));
          var fb = el('<div class="exp"></div>'), answered = false;
          opts.forEach(function (w) {
            var x = el('<button class="ftpill">' + esc(w) + '</button>');
            x.onclick = function () { if (answered) return; answered = true; Array.prototype.forEach.call(v.querySelectorAll('.ftpill'), function (q) { q.disabled = true; q.style.opacity = '.45'; }); if (w === right) { sc++; fb.innerHTML = 'صح ✔'; } else fb.innerHTML = 'غلط ✘ — الصح: ' + esc(right); i++; var nb = el('<button class="ftbtn">اللي بعده</button>'); nb.onclick = draw; v.appendChild(nb); };
            v.appendChild(x);
          });
          v.appendChild(fb);
        }
        draw();
      });
    });
  }});

  /* صنّف الكارت */
  FEATURES.push({ key: 'classify', title: 'صنّف الكارت', sub: 'الكارت ينتمي لأنهي قسم؟', run: function () {
    fscreen('صنّف الكارت', function (v) {
      ready(function (b) {
        v.innerHTML = '';
        var secs = secGroups(b || []).filter(function (g) { return g.cards.length >= 2; });
        if (secs.length < 3) { v.appendChild(el('<div class="fthint">مفيش محتوى كفاية.</div>')); return; }
        var i = 0, sc = 0, total = 8;
        function draw() {
          v.innerHTML = '';
          if (i >= total) { v.appendChild(el('<div class="ftcard"><div class="q">خلصت</div><div class="a">نتيجتك ' + ar(sc) + ' من ' + ar(total) + '</div></div>')); return; }
          var g = pick(secs), c = pick(g.cards);
          var opts = [g];
          shuffle(secs).forEach(function (x) { if (opts.length < 3 && x.id !== g.id) opts.push(x); });
          opts = shuffle(opts);
          v.appendChild(el('<div class="fthint">' + ar(i + 1) + ' من ' + ar(total) + ' — الكارت ده من أنهي قسم؟</div>'));
          v.appendChild(el('<div class="ftcard"><div class="ftq">' + esc(c.q) + '</div><div class="fta">' + esc(c.a) + '</div></div>'));
          var fb = el('<div class="exp"></div>');
          opts.forEach(function (o) {
            var x = el('<button class="ftpill">' + esc(o.name) + '</button>');
            x.onclick = function () { if (o.id === g.id) { sc++; fb.innerHTML = 'صح ✔'; } else fb.innerHTML = 'غلط ✘ — الصح: ' + esc(g.name); i++; var nb = el('<button class="ftbtn">اللي بعده</button>'); nb.onclick = draw; v.appendChild(nb); };
            v.appendChild(x);
          });
          v.appendChild(fb);
        }
        draw();
      });
    });
  }});

  /* ---------- محركات الألعاب (دفعة ٣ — الشكل والذاكرة) ---------- */
  function svgShape(kind, size, fill) {
    var s = size || 70, f = fill || '#25d08c';
    var p = '';
    if (kind === 0) p = '<polygon points="' + [s * .5, s * .08, s * .92, s * .92, s * .08, s * .92].join(' ') + '" fill="' + f + '"/>';
    else if (kind === 1) p = '<rect x="' + s * .12 + '" y="' + s * .12 + '" width="' + s * .76 + '" height="' + s * .76 + '" fill="' + f + '"/>';
    else if (kind === 2) p = '<path d="M' + s * .1 + ' ' + s * .8 + ' Q' + s * .5 + ' ' + s * .05 + ' ' + s * .9 + ' ' + s * .8 + ' Z" fill="' + f + '"/>';
    else p = '<circle cx="' + s * .5 + '" cy="' + s * .5 + '" r="' + s * .4 + '" fill="' + f + '"/>';
    return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 ' + s + ' ' + s + '">' + p + '</svg>';
  }
  FEATURES.push({ key: 'shapes', title: 'صورة وظل', sub: 'طابق الشكل بظله', run: function () {
    fscreen('صورة وظل', function (v) {
      v.innerHTML = '';
      var i = 0, sc = 0, total = 8;
      function draw() {
        v.innerHTML = '';
        if (i >= total) { v.appendChild(el('<div class="ftcard"><div class="q">خلصت</div><div class="a">نتيجتك ' + ar(sc) + ' من ' + ar(total) + '</div></div>')); return; }
        var kind = Math.floor(Math.random() * 4);
        var opts = [{ k: kind, flip: 1, ok: true }, { k: kind, flip: -1, ok: false }];
        while (opts.length < 3) { var k2 = Math.floor(Math.random() * 4); if (!opts.some(function (o) { return o.k === k2 && o.flip === -1; }) && k2 !== kind) opts.push({ k: k2, flip: 1, ok: false }); }
        opts = shuffle(opts);
        v.appendChild(el('<div class="fthint">' + ar(i + 1) + ' من ' + ar(total) + ' — أنهي ظل مطابق للشكل بالظبط؟</div>'));
        v.appendChild(el('<div class="ftcard" style="text-align:center">' + svgShape(kind, 90) + '</div>'));
        var row = el('<div style="display:flex;gap:10px;justify-content:space-around;margin:10px 0"></div>');
        var fb = el('<div class="exp"></div>');
        opts.forEach(function (o) {
          var x = el('<div style="cursor:pointer;opacity:.85;transform:scaleX(' + o.flip + ')">' + svgShape(o.k, 70, '#7ee0b8') + '</div>');
          x.onclick = function () { if (o.ok) { sc++; fb.innerHTML = 'صح ✔'; } else fb.innerHTML = 'غلط ✘ — الظل المطابق هو اللي بنفس الاتجاه'; i++; var nb = el('<button class="ftbtn">اللي بعده</button>'); nb.onclick = draw; v.appendChild(nb); };
          row.appendChild(x);
        });
        v.appendChild(row); v.appendChild(fb);
      }
      draw();
    });
  }});

  /* قارن الصورتين */
  FEATURES.push({ key: 'diffgrid', title: 'قارن الصورتين', sub: 'لاقي الفرق بين اللوحتين', run: function () {
    fscreen('قارن الصورتين', function (v) {
      v.innerHTML = '';
      var GLYPH = ['✦', '✧', '❖', '◆'];
      var i = 0, sc = 0, total = 5;
      function board(diff) {
        var g = el('<div style="display:grid;grid-template-columns:repeat(5,1fr);gap:4px;max-width:200px;margin:auto"></div>');
        var base = GLYPH[0];
        for (var c = 0; c < 25; c++) {
          var ch = base;
          if (diff && c === diff.at) ch = diff.g;
          var cell = el('<div style="text-align:center;font-size:18px;color:#7ee0b8;padding:4px">' + ch + '</div>');
          if (diff) { cell.style.cursor = 'pointer'; cell.onclick = function () { if (c === diff.at) { sc++; v.appendChild(el('<div class="exp">صح ✔</div>')); i++; setTimeout(draw, 300); } else { v.appendChild(el('<div class="exp">غلط ✘ — الفرق في مكان تاني</div>')); } }; }
          g.appendChild(cell);
        }
        return g;
      }
      function draw() {
        v.innerHTML = '';
        if (i >= total) { v.appendChild(el('<div class="ftcard"><div class="q">خلصت</div><div class="a">نتيجتك ' + ar(sc) + ' من ' + ar(total) + '</div></div>')); return; }
        var at = Math.floor(Math.random() * 25), g = GLYPH[1 + Math.floor(Math.random() * 3)];
        v.appendChild(el('<div class="fthint">' + ar(i + 1) + ' من ' + ar(total) + ' — اللوحتين متشابهين، في فرق واحد. دوس عليه في اللوحة التانية.</div>'));
        var row = el('<div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap"></div>');
        row.appendChild(board(null)); row.appendChild(board({ at: at, g: g }));
        v.appendChild(row);
      }
      draw();
    });
  }});

  /* الخطوط المتشابكة */
  FEATURES.push({ key: 'tangle', title: 'الخطوط المتشابكة', sub: 'فك التشابك', run: function () {
    fscreen('الخطوط المتشابكة', function (v) {
      ready(function (b) {
        v.innerHTML = '';
        var i = 0, sc = 0, total = 6;
        var COLORS = ['#25d08c', '#7aa2ff', '#ffb454', '#f472b6'];
        function draw() {
          v.innerHTML = '';
          if (i >= total) { v.appendChild(el('<div class="ftcard"><div class="q">خلصت</div><div class="a">نتيجتك ' + ar(sc) + ' من ' + ar(total) + '</div></div>')); return; }
          var g = secGroups(b || []).filter(function (x) { return x.cards.length >= 4; });
          if (!g.length) { v.appendChild(el('<div class="fthint">مفيش محتوى كفاية.</div>')); return; }
          var sec = pick(g), cs = shuffle(sec.cards).slice(0, 4);
          var lefts = cs.map(function (c) { return String(c.q).slice(0, 26); });
          var rights = cs.map(function (c) { return String(c.a).slice(0, 26); });
          var perm = shuffle([0, 1, 2, 3]);
          var W2 = 320, H2 = 200, y0 = 20, dy = 45;
          var paths = perm.map(function (t, k) {
            var x1 = 0, x2 = W2, y1 = y0 + k * dy, y2 = y0 + t * dy;
            return '<path d="M' + x1 + ' ' + y1 + ' C ' + (W2 * .35) + ' ' + (y1 + 60) + ', ' + (W2 * .65) + ' ' + (y2 - 60) + ', ' + x2 + ' ' + y2 + '" stroke="' + COLORS[k] + '" stroke-width="3" fill="none" opacity=".9"/>';
          }).join('');
          v.appendChild(el('<div class="fthint">' + ar(i + 1) + ' من ' + ar(total) + ' — الخط الأخضر بيوصل أنهي معنى؟</div>'));
          var svg = '<svg width="100%" viewBox="0 0 ' + W2 + ' ' + H2 + '" style="background:#0f1a15;border-radius:12px">' + paths + '</svg>';
          v.appendChild(el('<div class="ftcard">' + svg + '</div>'));
          var fb = el('<div class="exp"></div>');
          var correct = rights[perm[0]];
          shuffle(rights).slice(0, 4).forEach(function (r) {
            var x = el('<div class="ftpick">' + esc(r) + '</div>');
            x.onclick = function () { if (r === correct) { sc++; fb.innerHTML = 'صح ✔'; } else fb.innerHTML = 'غلط ✘ — الصح: ' + esc(correct); i++; var nb = el('<button class="ftbtn">اللي بعده</button>'); nb.onclick = draw; v.appendChild(nb); };
            v.appendChild(x);
          });
          v.appendChild(fb);
          v.appendChild(el('<div class="ftsec" style="opacity:.5">' + esc(lefts[0]) + '</div>'));
        }
        draw();
      });
    });
  }});

  /* موضع الآية في الصفحة */
  FEATURES.push({ key: 'pagemem', title: 'موضع الآية', sub: 'افتكر مكان الكارت', run: function () {
    fscreen('موضع الآية', function (v) {
      ready(function (b) {
        v.innerHTML = '';
        var i = 0, sc = 0, total = 5;
        function draw() {
          v.innerHTML = '';
          if (i >= total) { v.appendChild(el('<div class="ftcard"><div class="q">خلصت</div><div class="a">نتيجتك ' + ar(sc) + ' من ' + ar(total) + '</div></div>')); return; }
          var cs = shuffle(b || []).slice(0, 4);
          var grid = el('<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"></div>');
          cs.forEach(function (c) { grid.appendChild(el('<div class="ftcard" style="min-height:90px"><div class="fta" style="font-size:13px">' + esc(String(c.a).slice(0, 60)) + '</div></div>')); });
          v.appendChild(el('<div class="fthint">' + ar(i + 1) + ' من ' + ar(total) + ' — احفظ مكان كل كارت (فوق يمين / فوق شمال / تحت يمين / تحت شمال)</div>'));
          v.appendChild(grid);
          var where = Math.floor(Math.random() * 4);
          var NAMES = ['فوق يمين', 'فوق شمال', 'تحت يمين', 'تحت شمال'];
          setTimeout(function () {
            v.innerHTML = '';
            v.appendChild(el('<div class="fthint">إيه اللي كان ' + NAMES[where] + '؟</div>'));
            var opts = shuffle(cs.slice());
            var fb = el('<div class="exp"></div>');
            opts.forEach(function (o) {
              var x = el('<div class="ftpick">' + esc(String(o.a).slice(0, 70)) + '</div>');
              x.onclick = function () { if (o === cs[where]) { sc++; fb.innerHTML = 'صح ✔'; } else fb.innerHTML = 'غلط ✘ — الصح: ' + esc(String(cs[where].a).slice(0, 50)); i++; var nb = el('<button class="ftbtn">اللي بعده</button>'); nb.onclick = draw; v.appendChild(nb); };
              v.appendChild(x);
            });
            v.appendChild(fb);
          }, 2400);
        }
        draw();
      });
    });
  }});

  /* عشرين سؤال */
  FEATURES.push({ key: 'q20', title: 'عشرين سؤال', sub: 'اسأل ونضيّق الاحتمالات', run: function () {
    fscreen('عشرين سؤال', function (v) {
      ready(function (b) {
        v.innerHTML = '';
        var target = pick(b || []);
        if (!target) { v.appendChild(el('<div class="fthint">مفيش محتوى.</div>')); return; }
        var sec = '';
        try {
          var _mk = (W.SECMETA && W.SECMETA.k) || [], _sid = target.sec ? target.sec[0] : null;
          for (var _mi = 0; _mi < _mk.length; _mi++) { if (_mk[_mi] && _mk[_mi][0] === _sid) { sec = String(_mk[_mi][1] || ''); break; } }
          if (!sec && target.sec && typeof target.sec[1] === 'string' && !/^\d+$/.test(target.sec[1])) sec = target.sec[1];
        } catch (e) { sec = ''; }
        var qs = [];
        if (sec) qs.push(['هل هو من قسم «' + sec + '»؟', true]);
        qs.push(['هل أول حرف في الإجابة «' + (String(target.a).trim().charAt(0) || '؟') + '»؟', true]);
        qs.push(['هل الإجابة أطول من ٢٠ حرف؟', String(target.a).length > 20]);
        qs.push(['هل فيه رقم في الإجابة؟', /\d/.test(String(target.a))]);
        qs.push(['هل السؤال فيه كلمة «كم»؟', String(target.q).indexOf('كم') >= 0]);
        v.appendChild(el('<div class="fthint">بنفكر في كارت. اقري الأجوبة واختار الكارت الصح.</div>'));
        qs.forEach(function (q) { v.appendChild(el('<div class="ftrow"><div>' + esc(q[0]) + '</div><div class="c">' + (q[1] ? 'أيوه' : 'لأ') + '</div></div>')); });
        var opts = qOpts(b, target, 4), fb = el('<div class="exp"></div>');
        opts.forEach(function (o) {
          var x = el('<div class="ftpick"><b>' + esc(o.q) + '</b><br>' + esc(String(o.a).slice(0, 60)) + '</div>');
          x.onclick = function () { fb.innerHTML = (o === target) ? 'صح ✔' : 'غلط ✘ — كان: ' + esc(target.q); v.appendChild(el('<button class="ftbtn">العبة تاني</button>')); };
          v.appendChild(x);
        });
        v.appendChild(fb);
      });
    });
  }});

  /* تتبع الخط */
  FEATURES.push({ key: 'trace', title: 'تتبع الخط', sub: 'مشي على الخط من غير ما تخرج', run: function () {
    fscreen('تتبع الخط', function (v) {
      v.innerHTML = '';
      var W2 = 320, H2 = 420, pts = [], i;
      for (i = 0; i <= 40; i++) { var t = i / 40; pts.push([20 + Math.sin(t * Math.PI * 2.2) * 110 + W2 / 2 - 160, 20 + t * (H2 - 40)]); }
      var d = 'M' + pts.map(function (p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(' L');
      var svg = '<svg width="100%" viewBox="0 0 ' + W2 + ' ' + H2 + '" style="background:#0f1a15;border-radius:14px;touch-action:none"><path d="' + d + '" stroke="#7ee0b8" stroke-width="26" fill="none" opacity=".18"/><path d="' + d + '" stroke="#25d08c" stroke-width="4" fill="none"/></svg>';
      v.appendChild(el('<div class="fthint">حط صباعك على أول الخط وامشي لحد آخره من غير ما تخرج عن الخط.</div>'));
      var box = el('<div class="ftcard" style="padding:0">' + svg + '</div>');
      v.appendChild(box);
      var msg = el('<div class="exp">لسه ما بدأتش</div>');
      v.appendChild(msg);
      var el2 = box.querySelector('svg'), started = false, done = false, best = 1e9;
      function dist(px, py) {
        var b = el2.getBoundingClientRect(), x = (px - b.left) / b.width * W2, y = (py - b.top) / b.height * H2, m = 1e9;
        pts.forEach(function (p) { var dd = Math.hypot(p[0] - x, p[1] - y); if (dd < m) m = dd; });
        return m;
      }
      function move(e) {
        if (done) return;
        var p = e.touches ? e.touches[0] : e;
        var dd = dist(p.clientX, p.clientY);
        if (!started && dd < 60) { started = true; msg.textContent = 'ماشي كويس…'; }
        if (!started) return;
        if (dd > 45) { done = true; msg.textContent = 'خرجت عن الخط ✘ — جرّب تاني'; return; }
        var b = el2.getBoundingClientRect(), y = (p.clientY - b.top) / b.height;
        if (y > 0.96) { done = true; msg.textContent = 'وصلت لآخر الخط ✔'; }
      }
      el2.addEventListener('touchmove', function (e) { move(e); e.preventDefault(); }, { passive: false });
      el2.addEventListener('mousemove', move);
    });
  }});

  /* ---------- المجموعات (كل نبي/ملك/شيطان بخمسة أقسام) ---------- */
  var FT_ANGELS = ['جبريل', 'ميكائيل', 'إسرافيل', 'ملك الموت', 'منكر', 'نكير', 'رقيب', 'عتيد', 'مالك', 'هاروت', 'ماروت', 'رضوان'];
  var FT_DEVILS = ['إبليس', 'الشيطان', 'قرين', 'الوسواس'];
  function ftStore(k, v) {
    try {
      if (v === undefined) { var x = localStorage.getItem('feat.' + k); return x ? JSON.parse(x) : null; }
      localStorage.setItem('feat.' + k, JSON.stringify(v));
    } catch (e) { return null; }
  }
  function ftGroups(b) {
    var names = [];
    var P = W.FT_PROPHETS || {};
    Object.keys(P).forEach(function (n) { names.push([n, 'نبي']); });
    FT_ANGELS.forEach(function (n) { names.push([n, 'ملك']); });
    FT_DEVILS.forEach(function (n) { names.push([n, 'شيطان']); });
    var out = [];
    names.forEach(function (pair) {
      var n = pair[0], hits = [];
      (b || []).forEach(function (c) {
        if ((String(c.q || '') + ' ' + String(c.a || '')).indexOf(n) >= 0) hits.push(c);
      });
      if (hits.length) out.push({ name: n, kind: pair[1], cards: hits });
    });
    out.sort(function (x, y) { return y.cards.length - x.cards.length; });
    return out;
  }
  var FT_TABS = ['قصصه', 'أحاديثه', 'حياته', 'أسئلة', 'تفاصيل'];
  function ftTabOf(c) {
    var t = String(c.topic || '') + ' ' + String(c.src || '') + ' ' + String((c.sec || [0, ''])[1] || '');
    if (c.kind === 'stories' || /قصص|قصة|سيرة/.test(t)) return 0;
    if (/حديث/.test(t)) return 1;
    if (/حيات|من أول|نشأ/.test(t)) return 2;
    if (/\؟\s*$/.test(String(c.q || '').trim())) return 3;
    return 4;
  }
  FEATURES.push({ key: 'groups', title: 'المجموعات', sub: 'كل نبي وملك وشيطان في مكان', run: function () {
    var lastScroll = ftStore('groups.scroll') || 0;
    fscreen('المجموعات', function (v) {
      ready(function (b) {
        v.innerHTML = '';
        var G = ftGroups(b || []);
        if (!G.length) { v.appendChild(el('<div class="fthint">مفيش مجموعات لسه.</div>')); return; }
        v.appendChild(el('<div class="fthint">' + ar(G.length) + ' مجموعة. كل مجموعة فيها خمسة أقسام: قصصه، أحاديثه، حياته، أسئلة، تفاصيل.</div>'));
        G.forEach(function (g) {
          var counts = [0, 0, 0, 0, 0];
          g.cards.forEach(function (c) { counts[ftTabOf(c)]++; });
          var row = el('<div class="ftrow"><div><b>' + esc(g.name) + '</b> <span class="ftsec">' + esc(g.kind) + '</span></div><div class="c">' + ar(g.cards.length) + ' كارت</div></div>');
          row.onclick = function () {
            ftStore('groups.scroll', v.scrollTop);
            fscreen(g.name, function (v2) {
              var tab = 0;
              function draw() {
                v2.innerHTML = '';
                var bar = el('<div style="display:flex;gap:6px;overflow:auto;margin:0 0 12px"></div>');
                FT_TABS.forEach(function (t, i) {
                  var pill = el('<button class="ftpill" style="' + (i === tab ? 'background:#25d08c;color:#04140c' : '') + '">' + t + ' (' + ar(counts[i]) + ')</button>');
                  pill.onclick = function () { tab = i; draw(); };
                  bar.appendChild(pill);
                });
                v2.appendChild(bar);
                var list = g.cards.filter(function (c) { return ftTabOf(c) === tab; });
                if (!list.length) { v2.appendChild(el('<div class="ftcard"><div class="q">مفيش محتوى ثابت هنا</div><div class="exp">القسم ده لسه محتاج محتوى.</div></div>')); return; }
                list.slice(0, 60).forEach(function (c) { v2.appendChild(el(cardHTML(c))); });
                if (list.length > 60) v2.appendChild(el('<div class="fthint">فيه ' + ar(list.length - 60) + ' كارت كمان في القسم ده.</div>'));
              }
              draw();
            });
          };
          v.appendChild(row);
        });
        if (lastScroll) v.scrollTop = lastScroll;
      });
    });
  }});

  /* ---------- النهاية ---------- */
  function ftAllSecs() {
    var PM = (W.SECMETA && W.SECMETA.p) || [];
    return PM.filter(function (x) { return x[0] !== 99 && x[0] !== 100; });
  }
  function ftSeen() { return ftStore('seen') || []; }
  function ftMarkSeen(id) {
    var s = ftSeen();
    if (s.indexOf(id) < 0) { s.push(id); ftStore('seen', s); }
  }
  FEATURES.push({ key: 'finish', title: 'النهاية', sub: 'ملخص الرحلة', run: function () {
    fscreen('النهاية', function (v) {
      v.innerHTML = '';
      var all = ftAllSecs(), seen = ftSeen();
      var done = all.filter(function (x) { return seen.indexOf(x[0]) >= 0; });
      var left = all.length - done.length;
      v.appendChild(el('<div class="ftcard"><div class="q">ملخص الرحلة</div><div class="a">خلصت ' + ar(done.length) + ' قسم من ' + ar(all.length) + ' · فاضل ' + ar(left) + '</div></div>'));
      if (left > 0) {
        v.appendChild(el('<div class="fthint">الأقسام المقفولة (' + ar(left) + '):</div>'));
        var box = el('<div class="list"></div>');
        all.filter(function (x) { return seen.indexOf(x[0]) < 0; }).slice(0, 40).forEach(function (x) {
          box.appendChild(el('<div class="ftrow"><div>' + esc(x[1]) + '</div><div class="c">' + ar(x[2]) + '</div></div>'));
        });
        v.appendChild(box);
      } else {
        v.appendChild(el('<div class="ftcard"><div class="q">خلّصت كل الأقسام ✔</div><div class="exp">تقبّل الله. الشاشة دي بتظهر لما كل الأقسام تتقرا — الشرط اتحقق (' + ar(done.length) + ' = ' + ar(all.length) + ').</div></div>'));
      }
      var reset = el('<button class="ftbtn ghost">صفّر التقدم</button>');
      var confirmBox = el('<div></div>');
      reset.onclick = function () {
        confirmBox.innerHTML = '';
        confirmBox.appendChild(el('<div class="fthint">ده هيمسح كل التقدم المحفوظ (المكان في كل قسم، المراجعة، الختمات). متأكد؟</div>'));
        var yes = el('<button class="ftbtn">أيوه صفّر</button>');
        var no = el('<button class="ftbtn ghost">لأ</button>');
        yes.onclick = function () {
          try {
            var kill = [];
            for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k && (k.indexOf('feat.') === 0 || k.indexOf('deeni.sp.') === 0)) kill.push(k); }
            kill.forEach(function (k) { localStorage.removeItem(k); });
          } catch (e) {}
          confirmBox.innerHTML = '';
          confirmBox.appendChild(el('<div class="exp">اتصفّر ✔</div>'));
        };
        no.onclick = function () { confirmBox.innerHTML = ''; };
        confirmBox.appendChild(yes); confirmBox.appendChild(no);
      };
      v.appendChild(reset); v.appendChild(confirmBox);
    });
  }});

  /* ---------- راجع كل حاجة ---------- */
  FEATURES.push({ key: 'reviewall', title: 'راجع كل حاجة', sub: 'كل الأسئلة بالترتيب', run: function () {
    fscreen('راجع كل حاجة', function (v) {
      ready(function (b) {
        v.innerHTML = '';
        var all = (b || []).filter(function (c) { return c.q && c.a; });
        if (!all.length) { v.appendChild(el('<div class="fthint">مفيش أسئلة.</div>')); return; }
        
        var pos = ftStore('review.pos') || 0;
        if (pos >= all.length) pos = 0;
        var onlyWrong = false;
        function pool() { var wl = wrongList(); return onlyWrong ? all.filter(function (c) { return wl.indexOf(c.id) >= 0; }) : all; }
        function draw() {
          v.innerHTML = '';
          var P = pool();
          if (!P.length) { v.appendChild(el('<div class="ftcard"><div class="q">مفيش حاجة محتاجة مراجعة ✔</div></div>')); return; }
          if (pos >= P.length) pos = 0;
          var c = P[pos];
          var head = el('<div class="ftpill">سؤال ' + ar(pos + 1) + ' من ' + ar(P.length) + (onlyWrong ? ' · الغلط بس' : '') + '</div>');
          v.appendChild(head);
          v.appendChild(el('<div class="ftcard"><div class="ftq">' + esc(c.q) + '</div></div>'));
          var opts = shuffle([c].concat(shuffle((b || []).filter(function (x) { return x !== c && x.a && x.a !== c.a; })).slice(0, 3)));
          var fb = el('<div class="exp"></div>');
          opts.forEach(function (o) {
            var x = el('<div class="ftpick">' + esc(o.a) + '</div>');
            x.onclick = function () {
              if (x.dataset.done) return;
              [].slice.call(v.querySelectorAll('.ftpick')).forEach(function (p) { p.dataset.done = '1'; });
              if (o === c) { fb.innerHTML = 'صح ✔ ' + (c.ex ? '— ' + esc(c.ex) : ''); x.classList.add('ok'); }
              else {
                x.classList.add('bad');
                fb.innerHTML = 'غلط ✘ — الصح: ' + esc(c.a) + (c.ex ? '<br>' + esc(c.ex) : '');
                addWrong(c.id);
              }
              if (c.sec) ftMarkSeen(c.sec[0]);
              ftStore('review.pos', pos + 1);
              var n = el('<button class="ftbtn">التالي</button>');
              n.onclick = function () { pos++; draw(); };
              v.appendChild(n);
            };
            v.appendChild(x);
          });
          v.appendChild(fb);
          var wb = el('<button class="ftbtn ghost">راجع الغلط بس (' + ar(wrongList().length) + ')</button>');
          wb.onclick = function () { onlyWrong = !onlyWrong; pos = 0; draw(); };
          v.appendChild(wb);
        }
        draw();
      });
    });
  }});

  /* ---------- ختماتي ---------- */
  FEATURES.push({ key: 'khatma', title: 'ختماتي', sub: 'كل قسم جزء من ختمة', run: function () {
    fscreen('ختماتي', function (v) {
      v.innerHTML = '';
      var all = ftAllSecs(), seen = ftSeen();
      var done = all.filter(function (x) { return seen.indexOf(x[0]) >= 0; }).length;
      var total = all.length || 1;
      var khatmas = ftStore('khatma.list') || [];
      var last = ftStore('khatma.progress') || 0;
      if (done > last) ftStore('khatma.progress', done);
      if (done >= total && total > 1) {
        var today = new Date();
        var stamp = today.getFullYear() + '-' + (today.getMonth() + 1) + '-' + today.getDate();
        if (!khatmas.some(function (k) { return k.d === stamp; })) {
          khatmas.push({ d: stamp, n: total });
          ftStore('khatma.list', khatmas);
        }
      }
      var pct = Math.round(done / total * 100);
      v.appendChild(el('<div class="ftcard"><div class="q">الختمة الحالية</div><div class="a">' + ar(done) + ' من ' + ar(total) + ' قسم · ' + ar(pct) + '%</div></div>'));
      v.appendChild(el('<div class="ftpill">ختمات مكتملة: ' + ar(khatmas.length) + '</div>'));
      if (done >= total && total > 1) {
        v.appendChild(el('<div class="ftcard"><div class="q">تمّت الختمة ✔</div><div class="exp">اللهم اجعله في ميزان حسناتنا، وتقبّله منّا.</div></div>'));
      }
      khatmas.slice().reverse().forEach(function (k, i) {
        var num = khatmas.length - i;
        v.appendChild(el('<div class="ftrow"><div>ختمة رقم ' + ar(num) + '</div><div class="c">' + esc(k.d) + '</div></div>'));
      });
      if (khatmas.length) v.appendChild(el('<div class="ftcard"><div class="q">دعاء الختمة</div><div class="a">اللهم اجعله في ميزان حسناتنا، وتقبّله منّا.</div></div>'));
      if (!khatmas.length) v.appendChild(el('<div class="fthint">لسه مفيش ختمة كاملة. كل قسم تخلصه بيتحسب جزء من الختمة.</div>'));
      v.appendChild(el('<div class="fthint">المحتوى الجديد اللي بيتضاف مش بيلغي ختمة قديمة — الختمة المسجّلة بتفضل بتاريخها.</div>'));
    });
  }});

  /* ---------- علّم / محفوظات ---------- */
  function ftSaved() { var a = ftStore('saved') || []; return Array.isArray(a) ? a : []; }
  function ftToggleSaved(id) {
    var a = ftSaved(), i = a.indexOf(id);
    if (i >= 0) a.splice(i, 1); else a.unshift(id);
    ftStore('saved', a.slice(0, 500));
    return i < 0;
  }
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.classList || !t.classList.contains('ftmark')) return;
    var id = t.getAttribute('data-id');
    if (!id) return;
    var on = ftToggleSaved(id);
    t.textContent = on ? 'محفوظ ✔' : 'علّم';
    e.stopPropagation();
  }, true);
  FEATURES.push({ key: 'saved', title: 'المحفوظات', sub: 'الكروت اللي علّمتها', run: function () {
    fscreen('المحفوظات', function (v) {
      ready(function (b) {
        v.innerHTML = '';
        var ids = ftSaved(), map = {};
        (b || []).forEach(function (c) { map[c.id] = c; });
        var cards = ids.map(function (i) { return map[i]; }).filter(Boolean);
        if (!cards.length) { v.appendChild(el('<div class="fthint">لسه مفيش حاجة معلّمة. دوس «علّم» تحت أي كارت وهتلاقيه هنا.</div>')); return; }
        v.appendChild(el('<div class="fthint">' + ar(cards.length) + ' كارت محفوظ. المحفوظات شغالة أوفلاين ومحفوظة على الجهاز.</div>'));
        cards.forEach(function (c) {
          var box = el('<div class="ftcard"><div class="ftq">' + esc(c.q) + '</div><div class="fta">' + esc(c.a) + '</div></div>');
          var rm = el('<button class="ftbtn ghost">شيل من المحفوظات</button>');
          rm.onclick = function () { ftToggleSaved(c.id); fclose(); window.__FT_OPEN('saved'); };
          box.appendChild(rm);
          v.appendChild(box);
        });
      });
    });
  }});

  /* ---------- مشاركة كنص ---------- */
  FEATURES.push({ key: 'sharetext', title: 'مشاركة كنص', sub: 'ابعت الكارت نص', run: function () {
    fscreen('مشاركة كنص', function (v) {
      ready(function (b) {
        v.innerHTML = '';
        var c = pick(b || []);
        if (!c) { v.appendChild(el('<div class="fthint">مفيش محتوى.</div>')); return; }
        var txt = c.q + '\n' + c.a + (c.src ? '\n(' + c.src + ')' : '') + '\n— من تطبيق نور الإيمان';
        v.appendChild(el(cardHTML(c)));
        var share = el('<button class="ftbtn">شارك النص</button>');
        var copy = el('<button class="ftbtn ghost">انسخ النص</button>');
        var msg = el('<div class="exp"></div>');
        share.onclick = function () {
          if (navigator.share) { navigator.share({ text: txt }).catch(function () { }); }
          else { copyNow(); msg.textContent = 'مفيش تطبيق مشاركة — اتنسخ النص ✔'; }
        };
        function copyNow() {
          try {
            var ta = document.createElement('textarea'); ta.value = txt; document.body.appendChild(ta);
            ta.select(); document.execCommand('copy'); document.body.removeChild(ta);
            msg.textContent = 'اتنسخ ✔';
          } catch (e) { msg.textContent = 'مقدرتش أنسخ، اختار النص بإيدك.'; }
        }
        copy.onclick = copyNow;
        v.appendChild(share); v.appendChild(copy); v.appendChild(msg);
      });
    });
  }});

  /* ---------- تصدير واسترجاع التقدم ---------- */
  FEATURES.push({ key: 'backup', title: 'تصدير واسترجاع', sub: 'نقل تقدمك لجهاز تاني', run: function () {
    fscreen('تصدير واسترجاع', function (v) {
      v.appendChild(el('<div class="fthint">البديل المعتمد لتسجيل الدخول: مفيش حساب ولا سيرفر — المزامنة بملف النسخة الاحتياطية هي البديل الرسمي.</div>'));v.innerHTML = '';
      var dump = {};
      try {
        for (var i = 0; i < localStorage.length; i++) {
          var k = localStorage.key(i);
          if (k && (k.indexOf('feat.') === 0 || k.indexOf('deeni.sp.') === 0)) dump[k] = localStorage.getItem(k);
        }
      } catch (e) {}
      var json = JSON.stringify(dump);
      v.appendChild(el('<div class="fthint">التصدير بيشيل تقدمك كله (' + ar(Object.keys(dump).length) + ' مفتاح) كنص. انسخه واحفظه، وبعدين الصقه في الجهاز التاني واضغط استرجاع.</div>'));
      var ta = el('<textarea style="width:100%;height:140px;background:#0f1a15;color:#7ee0b8;border:1px solid #25d08c;border-radius:10px;font-size:11px;direction:ltr"></textarea>');
      ta.value = json;
      v.appendChild(ta);
      var cp = el('<button class="ftbtn">انسخ التصدير</button>');
      var msg = el('<div class="exp"></div>');
      cp.onclick = function () {
        try { ta.select(); document.execCommand('copy'); msg.textContent = 'اتنسخ ✔'; } catch (e) { msg.textContent = 'اختار النص وانسخه بإيدك.'; }
      };
      var rs = el('<button class="ftbtn ghost">استرجاع من النص</button>');
      rs.onclick = function () {
        try {
          var d = JSON.parse(ta.value);
          var n = 0;
          Object.keys(d).forEach(function (k) { if (k.indexOf('feat.') === 0 || k.indexOf('deeni.sp.') === 0) { localStorage.setItem(k, d[k]); n++; } });
          msg.textContent = 'اتسترجع ' + ar(n) + ' مفتاح ✔ (افتح الشاشة تاني عشان تشوف الأثر)';
        } catch (e) { msg.textContent = 'النص مش صالح.'; }
      };
      v.appendChild(cp); v.appendChild(rs); v.appendChild(msg);
    });
  }});

  /* ---------- ورد يومي ---------- */
  FEATURES.push({ key: 'wirdcount', title: 'ورد يومي بعدد', sub: 'اختار عددك ووقت التنبيه', run: function () {
    fscreen('ورد يومي بعدد', function (v) {
      v.innerHTML = '';
      var cfg = ftStore('wird') || { n: 10, h: 20, m: 0 };
      var today = new Date().toISOString().slice(0, 10);
      var log = ftStore('wird.log') || {};
      var done = log[today] || 0;
      v.appendChild(el('<div class="ftcard"><div class="q">ورد النهاردة</div><div class="a">' + ar(done) + ' من ' + ar(cfg.n) + '</div></div>'));
      var unit = cfg.unit || 'cards';
      var ub = el('<div style="display:flex;gap:6px;margin-bottom:8px"></div>');
      [['cards', 'كروت'], ['pages', 'صفحات'], ['ayat', 'آيات']].forEach(function (u) {
        var p = el('<button class="ftpill" style="' + (unit === u[0] ? 'background:#25d08c;color:#04140c' : '') + '">' + u[1] + '</button>');
        p.onclick = function () { cfg.unit = u[0]; ftStore('wird', cfg); fclose(); window.__FT_OPEN('wirdcount'); };
        ub.appendChild(p);
      });
      v.appendChild(ub);
      var bar = el('<div style="height:10px;background:#0f1a15;border-radius:6px;overflow:hidden;margin-bottom:10px"><div style="height:100%;width:' + Math.min(100, Math.round(done / Math.max(1, cfg.n) * 100)) + '%;background:#25d08c"></div></div>');
      v.appendChild(bar);
      var mush = el('<button class="ftbtn ghost">افتح المصحف على وردي</button>');
      mush.onclick = function () { fclose(); window.__FT_OPEN('quranjump'); };
      v.appendChild(mush);
      var add = el('<button class="ftbtn">خلصت كارت</button>');
      add.onclick = function () {
        log[today] = (log[today] || 0) + 1; ftStore('wird.log', log);
        add.textContent = 'تمام — ' + ar(log[today]) + ' النهاردة';
        if (log[today] >= cfg.n) add.textContent = 'خلصت وردك النهاردة ✔';
      };
      v.appendChild(add);
      var num = el('<input type="number" min="1" max="300" value="' + cfg.n + '" style="width:80px;background:#0f1a15;color:#7ee0b8;border:1px solid #25d08c;border-radius:8px;padding:8px;font-size:16px" />');
      var hh = el('<input type="number" min="0" max="23" value="' + cfg.h + '" style="width:60px;background:#0f1a15;color:#7ee0b8;border:1px solid #25d08c;border-radius:8px;padding:8px;font-size:16px" />');
      var mm = el('<input type="number" min="0" max="59" value="' + cfg.m + '" style="width:60px;background:#0f1a15;color:#7ee0b8;border:1px solid #25d08c;border-radius:8px;padding:8px;font-size:16px" />');
      v.appendChild(el('<div class="fthint">عدد الكروت في اليوم، ووقت التنبيه:</div>'));
      var row = el('<div style="display:flex;gap:8px;align-items:center;justify-content:center"></div>');
      row.appendChild(num); row.appendChild(el('<span>كارت · الساعة</span>')); row.appendChild(hh); row.appendChild(el('<span>:</span>')); row.appendChild(mm);
      v.appendChild(row);
      var save = el('<button class="ftbtn">احفظ وبلّغني</button>');
      var msg = el('<div class="exp"></div>');
      save.onclick = function () {
        var n = Math.max(1, Math.min(300, parseInt(num.value, 10) || 10));
        var h = Math.max(0, Math.min(23, parseInt(hh.value, 10) || 0));
        var m = Math.max(0, Math.min(59, parseInt(mm.value, 10) || 0));
        ftStore('wird', { n: n, h: h, m: m });
        var ok = false;
        try {
          if (window.Noor && Noor.schedule) {
            var at = new Date(); at.setHours(h, m, 0, 0);
            if (at.getTime() < Date.now()) at.setDate(at.getDate() + 1);
            Noor.schedule('wird', String(at.getTime()), 'وردك اليومي: ' + n + ' كارت');
            ok = true;
          }
        } catch (e) {}
        msg.textContent = ok ? 'محفوظ ✔ وهنبّهك الساعة ' + ar(h) + ':' + (m < 10 ? '0' + ar(m) : ar(m)) + ' كل يوم' : 'محفوظ ✔ — التنبيه محتاج إذن الإشعارات من إعدادات التطبيق.';
      };
      v.appendChild(save); v.appendChild(msg);
    });
  }});

  /* ---------- تقدم الأقسام ---------- */
  FEATURES.push({ key: 'secprog', title: 'تقدم الأقسام', sub: 'كل قسم خلصت منه كام', run: function () {
    fscreen('تقدم الأقسام', function (v) {
      ready(function (b) {
        v.innerHTML = '';
        var PM = (W.SECMETA && W.SECMETA.p) || [];
        var seen = (ftStore('cards.seen') || {}).__n || {};
        var rows = PM.map(function (x) {
          var got = seen[x[0]] || 0;
          return { id: x[0], name: x[1], total: x[2] || 0, got: Math.min(got, x[2] || 0) };
        }).filter(function (r) { return r.total > 0; });
        var doneAll = rows.filter(function (r) { return r.got >= r.total; }).length;
        var totalCards = rows.reduce(function (a, r) { return a + r.total; }, 0);
        var gotCards = rows.reduce(function (a, r) { return a + r.got; }, 0);
        v.appendChild(el('<div class="ftcard"><div class="q">التقدم الكلي</div><div class="a">' + ar(gotCards) + ' كارت من ' + ar(totalCards) + ' · أقسام كاملة ' + ar(doneAll) + ' من ' + ar(rows.length) + '</div></div>'));
        rows.sort(function (x, y) { return (y.got / (y.total || 1)) - (x.got / (x.total || 1)); }).slice(0, 80).forEach(function (r) {
          var pct = Math.round(r.got / (r.total || 1) * 100);
          v.appendChild(el('<div class="ftrow"><div>' + esc(r.name) + '</div><div class="c">' + ar(pct) + '% · ' + ar(r.got) + '/' + ar(r.total) + '</div></div>'));
        });
        v.appendChild(el('<div class="fthint">النسبة بتزيد كل ما تفتح كارت في القسم.</div>'));
      });
    });
  }});

  /* ---------- الشكل والألوان + حجم الخط ---------- */
  var FT_THEMES = [
    ['light', 'فاتح', '#f7f7f5', '#ffffff', '#1b1b1b'],
    ['dark', 'ليلي', '#0e1116', '#161b22', '#e8f2ec'],
    ['sand', 'رملي', '#efe6d4', '#fbf6ea', '#2a2118'],
    ['green', 'أخضر', '#0b1f16', '#122b20', '#d9f5e6'],
    ['blue', 'أزرق', '#0b1526', '#132238', '#dbe9ff'],
    ['warm', 'دافئ', '#1d1310', '#2a1c17', '#ffe9d9'],
    ['gold', 'ذهبي', '#1a1408', '#241c0d', '#f7e7b8']
  ];
  function ftApplyTheme() {
    var t = ftStore('theme') || { id: 'dark', size: 100 };
    var row = FT_THEMES.filter(function (x) { return x[0] === t.id; })[0] || FT_THEMES[1];
    var b = document.body;
    b.style.setProperty('--bg', row[2]);
    b.style.setProperty('--card', row[3]);
    b.style.setProperty('--fg', row[4]);
    b.style.background = row[2];
    b.style.color = row[4];
    document.documentElement.style.fontSize = (t.size || 100) + '%';
    b.setAttribute('data-ftheme', row[0]);
  }
  FEATURES.push({ key: 'themes', title: 'الشكل والألوان', sub: '٧ أشكال وحجم الخط', run: function () {
    fscreen('الشكل والألوان', function (v) {
      v.innerHTML = '';
      var t = ftStore('theme') || { id: 'dark', size: 100 };
      v.appendChild(el('<div class="fthint">اختار الشكل — بيتحفظ ويطبق على كل التطبيق. والنصوص بتفضل مقروءة في كل شكل.</div>'));
      FT_THEMES.forEach(function (row) {
        var x = el('<div class="ftrow"><div><b>' + row[1] + '</b></div><div class="c">' + (t.id === row[0] ? 'مختار ✔' : 'اختار') + '</div></div>');
        x.style.background = row[3]; x.style.color = row[4];
        x.onclick = function () { t.id = row[0]; ftStore('theme', t); ftApplyTheme(); fclose(); window.__FT_OPEN('themes'); };
        v.appendChild(x);
      });
      var sz = el('<div class="ftcard"><div class="q">حجم الخط</div><div class="a">' + ar(t.size) + '%</div></div>');
      var up = el('<button class="ftbtn">كبّر</button>');
      var dn = el('<button class="ftbtn ghost">صغّر</button>');
      up.onclick = function () { t.size = Math.min(160, (t.size || 100) + 10); ftStore('theme', t); ftApplyTheme(); fclose(); window.__FT_OPEN('themes'); };
      dn.onclick = function () { t.size = Math.max(80, (t.size || 100) - 10); ftStore('theme', t); ftApplyTheme(); fclose(); window.__FT_OPEN('themes'); };
      v.appendChild(sz); v.appendChild(up); v.appendChild(dn);
    });
  }});
  try { ftApplyTheme(); } catch (e) {}

  /* ---------- الكل في صفحة ---------- */
  FEATURES.push({ key: 'allpage', title: 'الكل في صفحة', sub: 'كل المحتوى بعناوين تفتح وتقفل', run: function () {
    fscreen('الكل في صفحة', function (v) {
      ready(function (b) {
        v.innerHTML = '';
        var PM = (W.SECMETA && W.SECMETA.p) || [];
        var bySec = {};
        (b || []).forEach(function (c) { var s = (c.sec || [])[0]; if (s) { (bySec[s] = bySec[s] || []).push(c); } });
        var any = false;
        PM.forEach(function (x) {
          var cards = bySec[x[0]] || [];
          var box = el('<div class="ftcard"><div class="q" style="cursor:pointer">' + esc(x[1]) + ' <span class="ftsec">(' + ar(cards.length) + ')</span></div></div>');
          var body = el('<div></div>');
          var open = false;
          box.onclick = function () {
            open = !open;
            body.innerHTML = '';
            if (open) {
              if (!cards.length) body.appendChild(el('<div class="fthint">القسم ده لسه فاضي.</div>'));
              cards.slice(0, 200).forEach(function (c) { body.appendChild(el(cardHTML(c))); });
              any = true;
            }
            box.setAttribute('data-open', open ? '1' : '0');
          };
          v.appendChild(box); v.appendChild(body);
        });
        var hint = el('<div class="fthint">افتح قسم من العناوين فوق.</div>');
        v.appendChild(hint);
        if (!(b || []).length) v.appendChild(el('<div class="fthint">المحتوى لسه بيتحمّل…</div>'));
      });
    });
  }});

  /* ---------- بحث عام ---------- */
  FEATURES.push({ key: 'globalsearch', title: 'بحث عام', sub: 'في كل حاجة وتمييز الكلمة', run: function () {
    fscreen('بحث عام', function (v) {
      ready(function (b) {
        v.innerHTML = '';
        var last = ftStore('search.last') || '';
        var inp = el('<input type="search" value="' + esc(last) + '" placeholder="دوّر في الأقسام والكروت والأحاديث والأسئلة…" style="width:100%;padding:12px;border-radius:12px;border:1px solid #25d08c;background:#0f1a15;color:#7ee0b8;font-size:15px" />');
        v.appendChild(inp);
        var FILTERS = [['all', 'الكل'], ['story', 'قصص'], ['prophet', 'أنبياء'], ['hadith', 'أحاديث'], ['aya', 'آيات'], ['q', 'أسئلة']];
        var cur = 'all';
        var bar = el('<div style="display:flex;gap:6px;overflow:auto;margin:10px 0"></div>');
        FILTERS.forEach(function (f) {
          var pill = el('<button class="ftpill">' + f[1] + '</button>');
          pill.onclick = function () { cur = f[0]; paint(); };
          bar.appendChild(pill);
        });
        v.appendChild(bar);
        var out = el('<div></div>');
        v.appendChild(out);
        function norm(s) { return String(s || '').replace(/[\u064B-\u0652\u0670\u06D6-\u06ED]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').toLowerCase(); }
        function mark(t, q) {
          try { var i = norm(t).indexOf(norm(q)); if (i < 0) return esc(t); return esc(t.slice(0, i)) + '<mark style="background:#25d08c;color:#04140c">' + esc(t.slice(i, i + q.length)) + '</mark>' + esc(t.slice(i + q.length)); } catch (e) { return esc(t); }
        }
        function paint() {
          out.innerHTML = '';
          var q = inp.value.trim();
          if (q.length < 2) { out.appendChild(el('<div class="fthint">اكتب حرفين على الأقل.</div>')); return; }
          ftStore('search.last', q);
          var hits = (b || []).filter(function (c) {
            if (norm(c.q + ' ' + c.a + ' ' + (c.topic || '')).indexOf(norm(q)) < 0) return false;
            var t = norm((c.topic || '') + ' ' + ((c.sec || [])[1] || ''));
            if (cur === 'story') return /قصص|قصه|سيره/.test(t);
            if (cur === 'prophet') return /نبي|انبياء|رسول/.test(t);
            if (cur === 'hadith') return /حديث/.test(t);
            if (cur === 'aya') return /قرآن|ايه|سوره|تفسير/.test(t);
            if (cur === 'q') return /\؟\s*$/.test(String(c.q || '').trim());
            return true;
          });
          var secHits = ((W.SECMETA && W.SECMETA.p) || []).filter(function (x) { return norm(x[1]).indexOf(norm(q)) >= 0; });
          if (!hits.length && !secHits.length) { out.appendChild(el('<div class="fthint">مفيش نتيجة، جرّب كلمة تانية.</div>')); return; }
          out.appendChild(el('<div class="fthint">' + ar(hits.length) + ' كارت · ' + ar(secHits.length) + ' قسم — نتايج من المحفوظ جوه التطبيق</div>'));
          secHits.slice(0, 10).forEach(function (x) { out.appendChild(el('<div class="ftrow"><div>' + esc(x[1]) + '</div><div class="c">' + ar(x[2]) + '</div></div>')); });
          hits.slice(0, 60).forEach(function (c) {
            out.appendChild(el('<div class="ftcard"><div class="ftq">' + mark(c.q, q) + '</div><div class="fta">' + mark(c.a, q) + '</div>' + (c.topic ? '<div class="ftsec">' + esc(c.topic) + '</div>' : '') + '</div>'));
          });
        }
        inp.oninput = paint;
        if (last) paint();
      });
    });
  }});

  /* ---------- إحصائياتي ---------- */
  FEATURES.push({ key: 'stats', title: 'إحصائياتي', sub: 'أرقامك بصدق', run: function () {
    fscreen('إحصائياتي', function (v) {
      v.innerHTML = '';
      var seen = (ftStore('cards.seen') || {}).__n || {};
      var read = 0; Object.keys(seen).forEach(function (k) { read += seen[k] || 0; });
      var wrong = wrongList().length;
      var stars = ftStore('kids.stars') || 0;
      var savedN = ftSaved().length;
      var khatmas = (ftStore('khatma.list') || []).length;
      var wirdLog = ftStore('wird.log') || {};
      var today = new Date().toISOString().slice(0, 10);
      if (!read && !wrong && !stars && !savedN) {
        v.appendChild(el('<div class="ftcard"><div class="q">لسه مفيش إحصائيات</div><div class="a">ابدأ بأول كارت وهتلاقي أرقامك هنا.</div></div>'));
        return;
      }
      v.appendChild(el('<div class="ftcard"><div class="q">' + ar(read) + '</div><div class="a">كارت قريته</div></div>'));
      v.appendChild(el('<div class="ftcard"><div class="q">' + ar(wrong) + '</div><div class="a">كارت محتاج مراجعة</div></div>'));
      v.appendChild(el('<div class="ftcard"><div class="q">' + ar(savedN) + '</div><div class="a">كارت معلّم</div></div>'));
      v.appendChild(el('<div class="ftcard"><div class="q">' + ar(stars) + '</div><div class="a">نجمة في وضع الأطفال</div></div>'));
      v.appendChild(el('<div class="ftcard"><div class="q">' + ar(khatmas) + '</div><div class="a">ختمة مكتملة</div></div>'));
      v.appendChild(el('<div class="ftcard"><div class="q">' + ar(wirdLog[today] || 0) + '</div><div class="a">ورد النهاردة</div></div>'));
      v.appendChild(el('<div class="fthint">الأرقام دي محسوبة من اللي اتعمل على الجهاز ده. مفيش حساب ولا سحابة، فمفيش دمج بين الأجهزة.</div>'));
    });
  }});

  /* ---------- فهرس كل حاجة ---------- */
  FEATURES.push({ key: 'allthings', title: 'كل حاجة', sub: 'فهرس التطبيق بعدّادات', run: function () {
    fscreen('كل حاجة', function (v) {
      ready(function (b) {
        v.innerHTML = '';
        var PM = (W.SECMETA && W.SECMETA.p) || [];
        var bySec = {};
        (b || []).forEach(function (c) { var s = (c.sec || [])[0]; if (s) { (bySec[s] = bySec[s] || []).push(c); } });
        var groups = {};
        PM.forEach(function (x) {
          var t = String(x[1]);
          var g = /نبي|أنبياء|رسول/.test(t) ? 'أنبياء' : /ملك|ملائكة/.test(t) ? 'ملائكة' : /شيطان|إبليس/.test(t) ? 'شياطين' : /جنة|نار|قيامة|برزخ|صراط/.test(t) ? 'الغيبيات' : /قرآن|سورة|مصحف|آية/.test(t) ? 'قرآن' : /حديث/.test(t) ? 'حديث' : /دعاء|أذكار/.test(t) ? 'أدعية وأذكار' : /صحابة|غزوة|معرك/.test(t) ? 'صحابة وتاريخ' : /خلق|سماء|أرض|جبال|بحار|حيوان/.test(t) ? 'الخلق' : 'أقسام تانية';
          (groups[g] = groups[g] || []).push(x);
        });
        var total = PM.reduce(function (a, x) { return a + (x[2] || 0); }, 0);
        v.appendChild(el('<div class="ftcard"><div class="q">' + ar(PM.length) + ' قسم · ' + ar(total) + ' كارت</div><div class="exp">فهرس مجمّع لكل محتوى التطبيق.</div></div>'));
        Object.keys(groups).forEach(function (g) {
          var items = groups[g], n = items.reduce(function (a, x) { return a + (x[2] || 0); }, 0);
          var row = el('<div class="ftrow"><div>' + esc(g) + '</div><div class="c">' + ar(items.length) + ' قسم · ' + ar(n) + '</div></div>');
          if (!n) { row.style.opacity = '.45'; row.appendChild(el('<span class="c">فاضي</span>')); }
          else {
            row.onclick = function () {
              fscreen(g, function (v2) {
                items.forEach(function (x) {
                  var r2 = el('<div class="ftrow"><div>' + esc(x[1]) + '</div><div class="c">' + ar(x[2]) + '</div></div>');
                  r2.onclick = function () {
                    var cards = bySec[x[0]] || [];
                    fscreen(x[1], function (v3) {
                      if (!cards.length) { v3.appendChild(el('<div class="fthint">القسم ده لسه فاضي.</div>')); return; }
                      cards.slice(0, 200).forEach(function (c) { v3.appendChild(el(cardHTML(c))); });
                    });
                  };
                  v2.appendChild(r2);
                });
              });
            };
          }
          v.appendChild(row);
        });
      });
    });
  }});

  /* ---------- وضع الأطفال ---------- */
  FEATURES.push({ key: 'kids', title: 'وضع الأطفال', sub: 'قصص وأسئلة سهلة بنجوم', run: function () {
    fscreen('وضع الأطفال', function (v) {
      ready(function (b) {
        v.innerHTML = '';
        var pin = ftStore('kids.pin');
        if (!pin) {
          v.appendChild(el('<div class="fthint">أول مرة: اكتب رقم سري لولي الأمر (٤ أرقام). هيتطلب للخروج من الوضع.</div>'));
          var inp = el('<input type="number" maxlength="4" style="width:120px;padding:10px;border-radius:10px;border:1px solid #25d08c;background:#0f1a15;color:#7ee0b8;font-size:20px" />');
          var save = el('<button class="ftbtn">احفظ الرقم</button>');
          var msg = el('<div class="exp"></div>');
          save.onclick = function () {
            var p = String(inp.value || '').replace(/\D/g, '');
            if (p.length !== 4) { msg.textContent = 'لازم ٤ أرقام.'; return; }
            ftStore('kids.pin', p); fclose(); window.__FT_OPEN('kids');
          };
          v.appendChild(inp); v.appendChild(save); v.appendChild(msg);
          return;
        }
        var kidCards = (b || []).filter(function (c) {
          var t = String((c.sec || [])[1] || '') + ' ' + String(c.topic || '');
          return /أطفال|طفل/.test(t);
        });
        if (!kidCards.length) kidCards = (b || []).filter(function (c) { return String(c.a || '').length < 160 && String(c.q || '').length < 90; });
        var stars = ftStore('kids.stars') || 0;
        v.appendChild(el('<div class="ftcard"><div class="q">نجومي: ' + ar(stars) + ' ⭐</div><div class="exp">اقرا القصة وجاوب السؤال، وكل إجابة صح نجمة.</div></div>'));
        var c = pick(kidCards);
        v.appendChild(el('<div class="ftcard" style="font-size:19px;line-height:2"><div class="fta" style="font-size:18px">' + esc(c.a) + '</div></div>'));
        var opts = shuffle([c].concat(shuffle(kidCards.filter(function (x) { return x !== c; })).slice(0, 2)));
        v.appendChild(el('<div class="fthint">' + esc(c.q) + '</div>'));
        var fb = el('<div class="exp"></div>');
        opts.forEach(function (o) {
          var x = el('<button class="ftbtn" style="width:100%;margin:6px 0">' + esc(String(o.a).slice(0, 40)) + '</button>');
          x.onclick = function () {
            if (o === c) { ftStore('kids.stars', (ftStore('kids.stars') || 0) + 1); fb.textContent = 'برافو! ⭐'; }
            else { fb.textContent = 'محاولة تانية، انت قريب.'; }
            var n = el('<button class="ftbtn ghost">اللي بعده</button>');
            n.onclick = function () { fclose(); window.__FT_OPEN('kids'); };
            v.appendChild(n);
          };
          v.appendChild(x);
        });
        v.appendChild(fb);
        var ex = el('<button class="ftbtn ghost">خروج (رقم ولي الأمر)</button>');
        var exBox = el('<div></div>');
        ex.onclick = function () {
          exBox.innerHTML = '';
          var i2 = el('<input type="number" maxlength="4" style="width:110px;padding:8px;border-radius:10px;border:1px solid #25d08c;background:#0f1a15;color:#7ee0b8;font-size:18px" />');
          var go = el('<button class="ftbtn">خروج</button>');
          go.onclick = function () { if (String(i2.value) === String(ftStore('kids.pin'))) fclose(); else exBox.appendChild(el('<div class="exp">الرقم غلط.</div>')); };
          exBox.appendChild(i2); exBox.appendChild(go);
        };
        v.appendChild(ex); v.appendChild(exBox);
      });
    });
  }});

  /* ---------- لعبة المليون ---------- */
  FEATURES.push({ key: 'millionaire', title: 'من سيربح المليون', sub: '١٠ أسئلة ومساعدات', run: function () {
    fscreen('من سيربح المليون', function (v) {
      ready(function (b) {
        v.innerHTML = '';
        var pool = shuffle((b || []).filter(function (c) { return c.q && c.a; })).slice(0, 10);
        if (pool.length < 5) { v.appendChild(el('<div class="fthint">مفيش أسئلة كفاية.</div>')); return; }
        var i = 0, score = 0, used = { fif: false, skip: false, aud: false };
        var LADDER = [100, 200, 300, 500, 1000, 2000, 4000, 8000, 16000, 32000];
        function draw() {
          v.innerHTML = '';
          if (i >= pool.length) { finish('مليون مبروك ✔'); return; }
          var c = pool[i];
          var opts = shuffle([c].concat(shuffle((b || []).filter(function (x) { return x !== c && x.a && x.a !== c.a; })).slice(0, 3)));
          v.appendChild(el('<div class="ftpill">سؤال ' + ar(i + 1) + ' من ' + ar(pool.length) + ' · نقاطك ' + ar(score) + '</div>'));
          v.appendChild(el('<div class="ftcard"><div class="ftq">' + esc(c.q) + '</div></div>'));
          var fb = el('<div class="exp"></div>');
          opts.forEach(function (o) {
            var x = el('<div class="ftpick">' + esc(o.a) + '</div>');
            x.onclick = function () {
              if (x.dataset.done) return;
              [].slice.call(v.querySelectorAll('.ftpick')).forEach(function (p) { p.dataset.done = '1'; });
              if (o === c) { score += LADDER[Math.min(i, LADDER.length - 1)]; i++; var n = el('<button class="ftbtn">السؤال اللي بعده</button>'); n.onclick = draw; v.appendChild(n); fb.textContent = 'صح ✔'; }
              else { x.classList.add('bad'); fb.innerHTML = 'غلط ✘ — الصح: ' + esc(c.a) + (c.src ? ' <br>' + esc(c.src) : ''); var n2 = el('<button class="ftbtn">خلصت</button>'); n2.onclick = function () { finish('الجولة خلصت'); }; v.appendChild(n2); }
            };
            v.appendChild(x);
          });
          v.appendChild(fb);
          var row = el('<div style="display:flex;gap:6px;margin-top:10px"></div>');
          var f1 = el('<button class="ftbtn ghost">٥٠:٥٠</button>');
          f1.onclick = function () {
            if (used.fif) return; used.fif = true;
            var wrongs = [].slice.call(v.querySelectorAll('.ftpick')).filter(function (p) { return p.textContent !== c.a; });
            shuffle(wrongs).slice(0, 2).forEach(function (p) { p.style.opacity = '.25'; p.dataset.done = '1'; });
            f1.disabled = true;
          };
          var f2 = el('<button class="ftbtn ghost">تخطي</button>');
          f2.onclick = function () { if (used.skip) return; used.skip = true; i++; draw(); };
          var f3 = el('<button class="ftbtn ghost">سؤال الجمهور</button>');
          f3.onclick = function () {
            if (used.aud) return; used.aud = true;
            fb.textContent = 'الجمهور بيقول: ' + (Math.random() < .7 ? String(c.a).slice(0, 40) : 'مش متأكدين');
          };
          row.appendChild(f1); row.appendChild(f2); row.appendChild(f3);
          v.appendChild(row);
        }
        function finish(title) {
          var best = ftStore('million.best') || 0;
          if (score > best) ftStore('million.best', score);
          v.innerHTML = '';
          v.appendChild(el('<div class="ftcard"><div class="q">' + title + '</div><div class="a">نقاطك ' + ar(score) + ' · أحسن نتيجة ' + ar(Math.max(best, score)) + '</div></div>'));
          var again = el('<button class="ftbtn">العبة تاني</button>');
          again.onclick = function () { fclose(); window.__FT_OPEN('millionaire'); };
          v.appendChild(again);
        }
        draw();
      });
    });
  }});

  /* ---------- التقويم الهجري ---------- */
  function ftHijri(d) {
    var jd = Math.floor((d.getTime() / 86400000) + 2440588);
    var l0 = jd - 1948440 + 10632, n = Math.floor((l0 - 1) / 10631);
    l0 = l0 - 10631 * n + 354;
    var j = Math.floor((10985 - l0) / 5316) * Math.floor((50 * l0) / 17719) + Math.floor(l0 / 5670) * Math.floor((43 * l0) / 15238);
    l0 = l0 - Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) - Math.floor(j / 16) * Math.floor((15238 * j) / 43) + 29;
    var m = Math.floor((24 * l0) / 709), dd = l0 - Math.floor((709 * m) / 24), y = 30 * n + j - 30;
    return { y: y, m: m, d: dd };
  }
  var FT_HMONTHS = ['محرم', 'صفر', 'ربيع الأول', 'ربيع الآخر', 'جمادى الأولى', 'جمادى الآخرة', 'رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة'];
  FEATURES.push({ key: 'hijri', title: 'التقويم الهجري', sub: 'الشهر والمناسبات', run: function () {
    fscreen('التقويم الهجري', function (v) {
      ready(function (b) {
        v.innerHTML = '';
        var now = new Date(), h = ftHijri(now);
        var occ = (b || []).filter(function (c) { var t = String((c.sec || [])[1] || '') + ' ' + String(c.topic || ''); return /هجري|مناسب|شهور/.test(t); });
        v.appendChild(el('<div class="ftcard"><div class="q">' + FT_HMONTHS[h.m - 1] + ' ' + ar(h.y) + ' هـ</div><div class="a">النهاردة ' + ar(h.d) + ' — التاريخ تقريبي والرؤية هي الأصل</div></div>'));
        var grid = el('<div style="display:grid;grid-template-columns:repeat(7,1fr);gap:4px;text-align:center"></div>');
        for (var d = 1; d <= 30; d++) {
          var cell = el('<div class="ftcard" style="padding:8px;min-height:0' + (d === h.d ? ';border:2px solid #25d08c' : '') + '">' + ar(d) + '</div>');
          (function (dd) {
            cell.onclick = function () {
              var hit = occ.filter(function (c) { return String(c.q + c.a).indexOf(FT_HMONTHS[h.m - 1]) >= 0 || String(c.q + c.a).indexOf(String(dd)) >= 0; });
              fscreen('يوم ' + ar(dd) + ' ' + FT_HMONTHS[h.m - 1], function (v2) {
                if (!hit.length) { v2.appendChild(el('<div class="fthint">مفيش مناسبة مسجّلة في اليوم ده بمصدر ثابت.</div>')); return; }
                hit.slice(0, 20).forEach(function (c) { v2.appendChild(el(cardHTML(c))); });
              });
            };
          })(d);
          grid.appendChild(cell);
        }
        v.appendChild(grid);
        v.appendChild(el('<div class="fthint">التحويل محسوب محليًا من غير نت. لو فيه اختلاف مع رؤية بلدك، الرؤية هي الأصل، والتاريخ هنا تقريبي.</div>'));
      });
    });
  }});

  /* ---------- خطة الختمة ---------- */
  FEATURES.push({ key: 'khatmaplan', title: 'خطة الختمة', sub: 'اقسم المصحف على أيام', run: function () {
    fscreen('خطة الختمة', function (v) {
      v.innerHTML = '';
      var plan = ftStore('khatma.plan');
      if (!plan) {
        v.appendChild(el('<div class="fthint">عايز تختم في كام يوم؟</div>'));
        var inp = el('<input type="number" min="1" max="365" value="30" style="width:100px;padding:10px;border-radius:10px;border:1px solid #25d08c;background:#0f1a15;color:#7ee0b8;font-size:18px" />');
        var start = el('<button class="ftbtn">ابدأ الختمة</button>');
        start.onclick = function () {
          var days = Math.max(1, Math.min(365, parseInt(inp.value, 10) || 30));
          var today = new Date().toISOString().slice(0, 10);
          ftStore('khatma.plan', { days: days, start: today, done: {} });
          fclose(); window.__FT_OPEN('khatmaplan');
        };
        v.appendChild(inp); v.appendChild(start);
        return;
      }
      var days = plan.days, per = Math.ceil(30 / days);
      var startD = new Date(plan.start + 'T00:00:00');
      var todayD = new Date(new Date().toISOString().slice(0, 10) + 'T00:00:00');
      var elapsed = Math.max(0, Math.round((todayD - startD) / 86400000));
      var doneCount = Object.keys(plan.done || {}).length;
      var missed = Math.max(0, elapsed - doneCount);
      var today = new Date().toISOString().slice(0, 10);
      var todayJuz = Math.min(30, (doneCount + 1) * per);
      var left = Math.max(0, 30 - doneCount * per);
      var daysLeft = Math.max(0, days - elapsed);
      v.appendChild(el('<div class="ftcard"><div class="q">خطة ' + ar(days) + ' يوم</div><div class="a">' + ar(per) + ' جزء كل يوم · خلصت ' + ar(doneCount) + ' يوم · فاضل ' + ar(left) + ' جزء</div></div>'));
      if (missed > 0) v.appendChild(el('<div class="fthint">فاتك ' + ar(missed) + ' يوم. هتقرا النهاردة ' + ar(per + missed * per > 30 ? 30 : per + missed * per) + ' جزء عشان تلحق.</div>'));
      if (daysLeft > 0 && Math.ceil(left / Math.max(1, daysLeft)) > per) v.appendChild(el('<div class="fthint">مش هتلحق بالجدول ده — تحب تعدّل عدد الأيام؟</div>'));
      v.appendChild(el('<div class="ftpill">النهاردة: من الجزء ' + ar(Math.max(1, todayJuz - per + 1)) + ' لـ ' + ar(todayJuz) + '</div>'));
      var mark = el('<button class="ftbtn">علّم إني خلصت النهاردة</button>');
      mark.onclick = function () { plan.done[today] = 1; ftStore('khatma.plan', plan); fclose(); window.__FT_OPEN('khatmaplan'); };
      v.appendChild(mark);
      if (doneCount >= days) v.appendChild(el('<div class="ftcard"><div class="q">تمّت الختمة ✔</div><div class="exp">تقبّل الله. تحب تبدأ ختمة جديدة؟</div></div>'));
      var reset = el('<button class="ftbtn ghost">ختمة جديدة</button>');
      reset.onclick = function () { ftStore('khatma.plan', null); fclose(); window.__FT_OPEN('khatmaplan'); };
      v.appendChild(reset);
    });
  }});

  /* ---------- مقارنة ---------- */
  FEATURES.push({ key: 'compare', title: 'مقارنة الأنبياء', sub: 'العمر والمكان والمعجزة', run: function () {
    fscreen('مقارنة الأنبياء', function (v) {
      ready(function (b) {
        v.innerHTML = '';
        var rows = (b || []).filter(function (c) {
          var t = String((c.sec || [])[1] || '') + ' ' + String(c.topic || '');
          return /عمر|أعمار|معجز|نبي/.test(t);
        });
        if (!rows.length) { v.appendChild(el('<div class="fthint">مفيش بيانات ثابتة.</div>')); return; }
        v.appendChild(el('<div class="fthint">' + ar(rows.length) + ' بطاقة. الخانة اللي مش ثابتة مكتوب فيها «غير معروف».</div>'));
        rows.slice(0, 80).forEach(function (c) {
          var known = /\d|سنة|سنه/.test(String(c.a));
          v.appendChild(el('<div class="ftcard"><div class="ftq">' + esc(c.q) + '</div><div class="fta" style="' + (known ? '' : 'opacity:.5') + '">' + esc(String(c.a).slice(0, 300)) + '</div>' + (c.src ? '<div class="ftsec">' + esc(c.src) + '</div>' : '') + '</div>'));
        });
        v.appendChild(el('<div class="fthint">الأمانة في النقل أهم من اكتمال الجدول: أي خانة مش عليها دليل مسجّل بتظهر «غير معروف».</div>'));
      });
    });
  }});

  /* ---------- خريطة الأماكن ---------- */
  FEATURES.push({ key: 'placesmap', title: 'خريطة الأماكن', sub: '٢٢ مكان وأحداثهم', run: function () {
    fscreen('خريطة الأماكن', function (v) {
      ready(function (b) {
        v.innerHTML = '';
        var places = (b || []).filter(function (c) { var t = String((c.sec || [])[1] || ''); return /مكان|أماكن|مقدسة/.test(t); });
        if (!places.length) { v.appendChild(el('<div class="fthint">مفيش أماكن محمّلة.</div>')); return; }
        v.appendChild(el('<div class="fthint">خريطة تخطيطية من غير نت — المواقع تقريبية، والتفاصيل من المصادر المكتوبة.</div>'));
        var grid = el('<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px"></div>');
        places.slice(0, 22).forEach(function (c, i) {
          var dot = el('<div class="ftcard" style="min-height:52px;display:flex;align-items:center;justify-content:center;font-size:10px;text-align:center;cursor:pointer;padding:6px">' + esc(String(c.q).slice(0, 22)) + '</div>');
          dot.onclick = function () {
            fscreen(String(c.q).slice(0, 30), function (v2) {
              v2.appendChild(el('<div class="ftcard"><div class="ftq">' + esc(c.q) + '</div><div class="fta">' + esc(c.a) + '</div>' + (c.src ? '<div class="ftsec">' + esc(c.src) + '</div>' : '') + '<div class="ftsec">الموقع تقريبي</div></div>'));
              var sh = el('<button class="ftbtn">شارك البطاقة</button>');
              sh.onclick = function () {
                var txt = c.q + '\n' + c.a + (c.src ? '\n(' + c.src + ')' : '');
                if (navigator.share) navigator.share({ text: txt }).catch(function () { });
                else { try { var ta = document.createElement('textarea'); ta.value = txt; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta); v2.appendChild(el('<div class="exp">اتنسخ النص ✔</div>')); } catch (e) {} }
              };
              v2.appendChild(sh);
            });
          };
          grid.appendChild(dot);
        });
        v.appendChild(grid);
      });
    });
  }});

  /* ---------- ضغطة مطولة: نسخ/مشاركة/مفضلة ---------- */
  document.addEventListener('contextmenu', function (e) {
    var card = e.target && e.target.closest ? e.target.closest('.ftcard') : null;
    if (!card) return;
    var q = card.querySelector('.ftq'), a = card.querySelector('.fta');
    var srcEl = card.querySelector('.ftsec');
    var text = ((q && q.textContent) || '') + '\n' + ((a && a.textContent) || '') + (srcEl ? '\n(' + srcEl.textContent + ')' : '');
    if (!text.trim()) return;
    e.preventDefault();
    var old = document.getElementById('ftlp'); if (old) old.remove();
    var bar = document.createElement('div'); bar.id = 'ftlp';
    bar.style.cssText = 'position:fixed;left:8px;right:8px;bottom:12px;z-index:99999;background:#161b22;border:1px solid #25d08c;border-radius:14px;display:flex;gap:6px;padding:8px;justify-content:space-around';
    function btn(label, fn) { var b = document.createElement('button'); b.className = 'ftbtn ghost'; b.textContent = label; b.onclick = fn; return b; }
    bar.appendChild(btn('نسخ', function () { try { var ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta); } catch (e) {} bar.remove(); }));
    bar.appendChild(btn('مشاركة', function () { if (navigator.share) navigator.share({ text: text }).catch(function () { }); bar.remove(); }));
    bar.appendChild(btn('مفضلة', function () { var id = card.getAttribute('data-cid'); if (id) ftToggleSaved(id); bar.remove(); }));
    bar.appendChild(btn('آية', function () { var id = card.getAttribute('data-cid'); if (id) { var a = ftStore('ayat') || []; if (a.indexOf(id) < 0) a.unshift(id); ftStore('ayat', a.slice(0, 300)); } bar.remove(); }));
    bar.appendChild(btn('ثبّت', function () { var id = card.getAttribute('data-cid'); if (id) { var p2 = ftStore('pinned') || []; if (p2.indexOf(id) < 0) p2.unshift(id); ftStore('pinned', p2.slice(0, 60)); } bar.remove(); }));
    bar.appendChild(btn('ملاحظة', function () { try { var t = prompt('ملاحظتك على الكارت:'); if (t) { var ns = ftStore('notes') || []; ns.push({ q: (q && q.textContent) || '', t: t }); ftStore('notes', ns); } } catch (e) {} bar.remove(); }));
    bar.appendChild(btn('إغلاق', function () { bar.remove(); }));
    document.body.appendChild(bar);
    setTimeout(function () { setTimeout(function () { if (bar.parentNode) bar.remove(); }, 6000); }, 0);
  }, false);

  /* ---------- المصادر ---------- */
  FEATURES.push({ key: 'sources', title: 'المصادر', sub: 'كل مصدر في التطبيق', run: function () {
    fscreen('المصادر', function (v) {
      ready(function (b) {
        v.innerHTML = '';
        var map = {};
        (b || []).forEach(function (c) {
          var s = String(c.src || c.topic || '').trim();
          if (!s) return;
          (map[s] = map[s] || []).push(c);
        });
        var keys = Object.keys(map).sort();
        var FIX = [['فهرس كلمات القرآن', 'نص القرآن: مشروع تنزيل (نسخة عثماني ١.٠.٢). الجذور والصرف: فهرس القرآن الصرفي (كايس ديوكس، ٢٠١١، جامعة ليدز) — الترخيص جي بي إل.'], ['صور الجنة', 'الصور مرسومة ومولّدة برمجياً من الصفر، مش مأخوذة من أي مصدر ومش محمية بحقوق.'], ['خريطة صفحات المصحف', '٦٠٤ صفحة بترقيم كوفي، متحقق منها آية بآية.']];
        FIX.forEach(function (x) { v.appendChild(el('<div class="ftcard"><div class="ftq">' + esc(x[0]) + '</div><div class="fta">' + esc(x[1]) + '</div></div>')); });
        v.appendChild(el('<div class="fthint">' + ar(keys.length) + ' مصدر مسجّل. الضغط على أي مصدر يفتح كروته.</div>'));
        keys.slice(0, 200).forEach(function (s) {
          var row = el('<div class="ftrow"><div>' + esc(s.slice(0, 70)) + '</div><div class="c">' + ar(map[s].length) + '</div></div>');
          row.onclick = function () {
            fscreen('مصدر', function (v2) {
              map[s].slice(0, 60).forEach(function (c) { v2.appendChild(el(cardHTML(c))); });
            });
          };
          v.appendChild(row);
        });
      });
    });
  }});

  /* ---------- المسبحة ---------- */
  FEATURES.push({ key: 'tasbih', title: 'المسبحة', sub: 'عدّاد ذكر', run: function () {
    fscreen('المسبحة', function (v) {
      v.innerHTML = '';
      var ADH = ['سبحان الله', 'الحمد لله', 'الله أكبر', 'لا إله إلا الله', 'أستغفر الله'];
      var st = ftStore('tasbih') || { i: 0, n: 0 };
      function draw() {
        v.innerHTML = '';
        var bar = el('<div style="display:flex;gap:6px;overflow:auto;margin-bottom:12px"></div>');
        ADH.forEach(function (a, i) {
          var p = el('<button class="ftpill" style="' + (i === st.i ? 'background:#25d08c;color:#04140c' : '') + '">' + a + '</button>');
          p.onclick = function () { st.i = i; ftStore('tasbih', st); draw(); };
          bar.appendChild(p);
        });
        v.appendChild(bar);
        v.appendChild(el('<div class="ftcard" style="text-align:center"><div class="ftq" style="font-size:26px">' + ADH[st.i] + '</div><div class="fta" style="font-size:40px">' + ar(st.n) + '</div></div>'));
        var btn = el('<button class="ftbtn" style="width:100%;padding:26px;font-size:24px">سبّح</button>');
        btn.onclick = function () { st.n++; ftStore('tasbih', st); draw(); };
        v.appendChild(btn);
        var rs = el('<button class="ftbtn ghost">صفّر العدّاد</button>');
        rs.onclick = function () { st.n = 0; ftStore('tasbih', st); draw(); };
        v.appendChild(rs);
      }
      draw();
    });
  }});

  /* ---------- صلواتي ---------- */
  FEATURES.push({ key: 'prayers', title: 'صلواتي', sub: 'صليت / فايتة وسلسلة', run: function () {
    fscreen('صلواتي', function (v) {
      v.innerHTML = '';
      var today = new Date().toISOString().slice(0, 10);
      var log = ftStore('salah.log') || {};
      var day = log[today] = log[today] || {};
      var NAMES = ['الفجر', 'الظهر', 'العصر', 'المغرب', 'العشاء'];
      NAMES.forEach(function (n) {
        var row = el('<div class="ftcard"><div class="ftq">' + n + '</div><div class="exp">' + (day[n] === 'done' ? 'صليت ✔' : day[n] === 'miss' ? 'فايتة' : 'لسه') + '</div></div>');
        var ok = el('<button class="ftbtn">صليت</button>');
        ok.onclick = function () { day[n] = 'done'; ftStore('salah.log', log); fclose(); window.__FT_OPEN('prayers'); };
        var ms = el('<button class="ftbtn ghost">فايتة</button>');
        ms.onclick = function () { day[n] = 'miss'; ftStore('salah.log', log); fclose(); window.__FT_OPEN('prayers'); };
        row.appendChild(ok); row.appendChild(ms);
        v.appendChild(row);
      });
      var streak = 0, d = new Date();
      while (streak < 400) {
        var k = d.toISOString().slice(0, 10), rec = log[k];
        if (!rec) break;
        var allDone = NAMES.every(function (n) { return rec[n] === 'done'; });
        if (!allDone) break;
        streak++; d.setDate(d.getDate() - 1);
      }
      v.appendChild(el('<div class="ftpill">صليت كام يوم ورا بعض: ' + ar(streak) + '</div>'));
    });
  }});

  /* ---------- صيامي ---------- */
  FEATURES.push({ key: 'fasting', title: 'صيامي', sub: 'صمت / أفطرت / قضاء', run: function () {
    fscreen('صيامي', function (v) {
      v.innerHTML = '';
      var now = new Date(), y = now.getFullYear(), m = now.getMonth();
      var log = ftStore('fast.log') || {};
      var grid = el('<div style="display:grid;grid-template-columns:repeat(7,1fr);gap:4px"></div>');
      var days = new Date(y, m + 1, 0).getDate();
      for (var d2 = 1; d2 <= days; d2++) {
        var key = y + '-' + (m + 1) + '-' + d2;
        var st = log[key] || '';
        var cell = el('<div class="ftcard" style="padding:6px;min-height:0;text-align:center;font-size:11px">' + ar(d2) + (st === 'f' ? ' ✓' : st === 'x' ? ' ✗' : st === 'q' ? ' ق' : '') + '</div>');
        (function (k) {
          cell.onclick = function () {
            var cur = log[k] || '';
            log[k] = cur === '' ? 'f' : cur === 'f' ? 'x' : cur === 'x' ? 'q' : '';
            if (!log[k]) delete log[k];
            ftStore('fast.log', log); fclose(); window.__FT_OPEN('fasting');
          };
        })(key);
        grid.appendChild(cell);
      }
      v.appendChild(el('<div class="fthint">دوس على اليوم يغيّر حالته: ✓ صمت · ✗ أفطرت · ق عليّ قضاء.</div>'));
      v.appendChild(grid);
      var q = Object.keys(log).filter(function (k) { return log[k] === 'q'; });
      v.appendChild(el('<div class="ftpill">أيام عليّ قضاء: ' + ar(q.length) + '</div>'));
      q.slice(0, 40).forEach(function (k) { v.appendChild(el('<div class="ftrow"><div>' + esc(k) + '</div><div class="c">قضاء</div></div>')); });
    });
  }});

  /* ---------- دفتر ملاحظاتي ---------- */
  FEATURES.push({ key: 'notes', title: 'دفتر ملاحظاتي — ملاحظات على الكروت', sub: 'ملاحظاتك على الكروت', run: function () {
    fscreen('دفتر ملاحظاتي', function (v) {
      ready(function (b) {
        v.innerHTML = '';
        var notes = ftStore('notes') || [];
        v.appendChild(el('<div class="fthint">' + ar(notes.length) + ' ملاحظة. تكتب ملاحظة من تحت أي كارت.</div>'));
        if (!notes.length) { v.appendChild(el('<div class="ftcard"><div class="q">لسه مفيش ملاحظات</div><div class="exp">افتح أي كارت واكتب ملاحظتك.</div></div>')); }
        notes.slice().reverse().slice(0, 100).forEach(function (n, idx) {
          var box = el('<div class="ftcard"><div class="ftsec">' + esc(n.q || '') + '</div><div class="fta">' + esc(n.t) + '</div></div>');
          var rm = el('<button class="ftbtn ghost">امسح</button>');
          rm.onclick = function () { notes.splice(notes.length - 1 - idx, 1); ftStore('notes', notes); fclose(); window.__FT_OPEN('notes'); };
          box.appendChild(rm);
          v.appendChild(box);
        });
      });
    });
  }});

  /* ---------- معاينة الطباعة ---------- */
  FEATURES.push({ key: 'print', title: 'اطبع', sub: 'معاينة قبل الطباعة', run: function () {
    fscreen('اطبع', function (v) {
      ready(function (b) {
        v.innerHTML = '';
        var c = pick(b || []);
        if (!c) { v.appendChild(el('<div class="fthint">مفيش محتوى.</div>')); return; }
        var page = el('<div class="ftcard" style="background:#fff;color:#111"><div style="font-size:20px;font-weight:700;margin-bottom:10px">' + esc(c.q) + '</div><div style="font-size:15px;line-height:1.9">' + esc(c.a) + '</div>' + (c.src ? '<div style="font-size:12px;margin-top:10px;opacity:.7">' + esc(c.src) + '</div>' : '') + '<div style="font-size:10px;margin-top:14px;opacity:.5">نور الإيمان</div></div>');
        v.appendChild(page);
        var go = el('<button class="ftbtn">اطبع الصفحة</button>');
        go.onclick = function () { try { if (window.Noor && Noor.printPage) Noor.printPage('نور الإيمان'); else window.print(); } catch (e) { } };
        v.appendChild(go);
      });
    });
  }});

  /* ---------- قوائم التشغيل ---------- */
  FEATURES.push({ key: 'playlists', title: 'قوائم التشغيل', sub: 'قصص محفوظة في قوائم', run: function () {
    fscreen('قوائم التشغيل', function (v) {
      ready(function (b) {
        v.innerHTML = '';
        var lists = ftStore('playlists') || {};
        var names = Object.keys(lists);
        v.appendChild(el('<div class="fthint">' + ar(names.length) + ' قائمة. أي كارت تقدر تضيفه لقائمة من هنا.</div>'));
        var inp = el('<input placeholder="اسم قائمة جديدة" style="width:70%;padding:10px;border-radius:10px;border:1px solid #25d08c;background:#0f1a15;color:#7ee0b8" />');
        var add = el('<button class="ftbtn">أضف قائمة</button>');
        add.onclick = function () {
          var n = inp.value.trim(); if (!n) return;
          lists[n] = lists[n] || []; ftStore('playlists', lists); fclose(); window.__FT_OPEN('playlists');
        };
        v.appendChild(inp); v.appendChild(add);
        names.forEach(function (n) {
          var row = el('<div class="ftrow"><div>' + esc(n) + '</div><div class="c">' + ar(lists[n].length) + ' قصة</div></div>');
          row.onclick = function () {
            fscreen(n, function (v2) {
              var map = {}; (b || []).forEach(function (c) { map[c.id] = c; });
              lists[n].forEach(function (id) { if (map[id]) v2.appendChild(el(cardHTML(map[id]))); });
              var pickBtn = el('<button class="ftbtn">أضف كارت عشوائي للقائمة</button>');
              pickBtn.onclick = function () { var c = pick(b || []); if (c) { lists[n].push(c.id); ftStore('playlists', lists); fclose(); window.__FT_OPEN('playlists'); } };
              v2.appendChild(pickBtn);
            });
          };
          v.appendChild(row);
        });
      });
    });
  }});

  /* ---------- ملخص ٥ سطور ---------- */
  FEATURES.push({ key: 'summary', title: 'ملخص القصة', sub: 'مين/فين/إيه حصل/النتيجة/الدرس', run: function () {
    fscreen('ملخص القصة', function (v) {
      ready(function (b) {
        v.innerHTML = '';
        var c = pick((b || []).filter(function (x) { return String(x.a || '').length > 120; }));
        if (!c) { v.appendChild(el('<div class="fthint">مفيش قصة طويلة كفاية.</div>')); return; }
        var rows;
        if (c.summary && c.summary.length) {
          var LBL = ['مين', 'فين', 'إيه اللي حصل', 'النتيجة', 'الدرس'];
          rows = c.summary.slice(0, 5).map(function (x, i) { return [LBL[i] || ('سطر ' + (i + 1)), x]; });
        } else {
          rows = [
            ['مين', c.people || ''],
            ['فين', c.place || ''],
            ['إيه اللي حصل', c.details || ''],
            ['النتيجة', c.meaning || ''],
            ['الدرس', c.ex || '']
          ];
        }
        var got = 0;
        rows.forEach(function (r) {
          if (r[1]) got++;
          v.appendChild(el('<div class="ftrow"><div><b>' + r[0] + '</b>: ' + (r[1] ? esc(String(r[1]).slice(0, 160)) : '<span style="opacity:.5">غير متاح في الكارت</span>') + '</div></div>'));
        });
        v.appendChild(el('<div class="ftcard"><div class="ftq">' + esc(c.q) + '</div></div>'));
        if (got < 3) v.appendChild(el('<div class="fthint">الكارت ده مش مقسّم لخانات (مين/فين/حصل إيه/النتيجة/الدرس)، فمش هخترع تفاصيل. المحتوى الأصلي ظاهر فوق.</div>'));
      });
    });
  }});

  /* ---------- ٣ أسئلة بعد القصة ---------- */
  FEATURES.push({ key: 'quiz3', title: 'فهمت القصة؟', sub: '٣ أسئلة بعد القصة', run: function () {
    fscreen('فهمت القصة؟', function (v) {
      ready(function (b) {
        v.innerHTML = '';
        var pool = shuffle((b || []).filter(function (c) { return String(c.a || '').length > 80; })).slice(0, 1);
        if (!pool.length) { v.appendChild(el('<div class="fthint">مفيش محتوى.</div>')); return; }
        var c = pool[0];
        if (c.quiz && c.quiz.length >= 1) {
          var qi = 0, qs = 0;
          (function qdraw() {
            v.innerHTML = '';
            if (qi >= c.quiz.length) {
              v.appendChild(el('<div class="ftcard"><div class="q">' + (qs >= Math.ceil(c.quiz.length * 0.6) ? 'فهمت ✔' : 'محتاج تقرا تاني') + '</div><div class="a">' + ar(qs) + ' من ' + ar(c.quiz.length) + '</div></div>'));
              return;
            }
            var q = c.quiz[qi];
            v.appendChild(el('<div class="ftpill">سؤال ' + ar(qi + 1) + ' من ' + ar(c.quiz.length) + '</div>'));
            v.appendChild(el('<div class="ftcard"><div class="ftq">' + esc(q.question || q.q || '') + '</div></div>'));
            var fb = el('<div class="exp"></div>');
            (q.options || []).forEach(function (o, oi) {
              var x = el('<div class="ftpick">' + esc(String(o)) + '</div>');
              x.onclick = function () { var ok = (q.answer !== undefined ? (q.answer === oi || q.answer === o) : false); if (ok) { qs++; fb.textContent = 'صح ✔'; } else fb.textContent = 'غلط ✘' + (q.explain ? ' — ' + esc(q.explain) : ''); qi++; var n2 = el('<button class="ftbtn">التالي</button>'); n2.onclick = qdraw; v.appendChild(n2); };
              v.appendChild(x);
            });
            v.appendChild(fb);
          })();
          return;
        }
        var i = 0, sc = 0, total = 3;
        var others = shuffle((b || []).filter(function (x) { return x !== c && x.a; })).slice(0, 3);
        function draw() {
          v.innerHTML = '';
          if (i >= total) {
            v.appendChild(el('<div class="ftcard"><div class="q">' + (sc >= 2 ? 'فهمت ✔' : 'محتاج تقرا تاني') + '</div><div class="a">' + ar(sc) + ' من ' + ar(total) + '</div></div>'));
            var again = el('<button class="ftbtn">قصة تانية</button>'); again.onclick = function () { fclose(); window.__FT_OPEN('quiz3'); };
            v.appendChild(again); return;
          }
          v.appendChild(el('<div class="ftcard"><div class="fta">' + esc(String(c.a).slice(0, 400)) + '</div></div>'));
          var opts = shuffle([c].concat(i === 0 ? others.slice(0, 2) : others.slice(1, 3)));
          v.appendChild(el('<div class="fthint">سؤال ' + ar(i + 1) + ': أنهي جملة تخص القصة دي؟</div>'));
          var fb = el('<div class="exp"></div>');
          opts.forEach(function (o) {
            var x = el('<div class="ftpick">' + esc(String(o.a).slice(0, 90)) + '</div>');
            x.onclick = function () { if (o === c) { sc++; fb.textContent = 'صح ✔'; } else fb.textContent = 'غلط ✘'; i++; var n = el('<button class="ftbtn">التالي</button>'); n.onclick = draw; v.appendChild(n); };
            v.appendChild(x);
          });
          v.appendChild(fb);
        }
        draw();
      });
    });
  }});

  /* ---------- إعدادات الإشعارات ---------- */
  FEATURES.push({ key: 'notifcfg', title: 'الإشعارات', sub: 'صبح وليل وكل كام ساعة', run: function () {
    fscreen('الإشعارات', function (v) {
      v.innerHTML = '';
      var cfg = ftStore('notif') || { when: 'both', h: 9, every: 6, kind: 'قصة' };
      var kinds = ['قصة', 'حديث', 'ذكر', 'تذكير ورد'];
      var whens = [['morning', 'الصبح'], ['night', 'الليل'], ['both', 'الاتنين']];
      v.appendChild(el('<div class="fthint">اختار وقت الإشعارات ونوعها. الجدولة بتستخدم إشعارات التطبيق نفسها (أوفلاين).</div>'));
      var wb = el('<div style="display:flex;gap:6px;margin-bottom:10px"></div>');
      whens.forEach(function (w) {
        var p = el('<button class="ftpill" style="' + (cfg.when === w[0] ? 'background:#25d08c;color:#04140c' : '') + '">' + w[1] + '</button>');
        p.onclick = function () { cfg.when = w[0]; ftStore('notif', cfg); fclose(); window.__FT_OPEN('notifcfg'); };
        wb.appendChild(p);
      });
      v.appendChild(wb);
      var kb = el('<div style="display:flex;gap:6px;margin-bottom:10px"></div>');
      kinds.forEach(function (k) {
        var p = el('<button class="ftpill" style="' + (cfg.kind === k ? 'background:#25d08c;color:#04140c' : '') + '">' + k + '</button>');
        p.onclick = function () { cfg.kind = k; ftStore('notif', cfg); fclose(); window.__FT_OPEN('notifcfg'); };
        kb.appendChild(p);
      });
      v.appendChild(kb);
      var hh = el('<input type="number" min="0" max="23" value="' + cfg.h + '" style="width:70px;padding:8px;border-radius:8px;border:1px solid #25d08c;background:#0f1a15;color:#7ee0b8" />');
      var ev = el('<input type="number" min="1" max="24" value="' + cfg.every + '" style="width:70px;padding:8px;border-radius:8px;border:1px solid #25d08c;background:#0f1a15;color:#7ee0b8" />');
      var row = el('<div style="display:flex;gap:8px;align-items:center">');
      row.appendChild(el('<span>البداية</span>')); row.appendChild(hh); row.appendChild(el('<span>كل</span>')); row.appendChild(ev); row.appendChild(el('<span>ساعة</span>'));
      v.appendChild(row);
      var save = el('<button class="ftbtn">احفظ وجدول</button>');
      var msg = el('<div class="exp"></div>');
      save.onclick = function () {
        cfg.h = Math.max(0, Math.min(23, parseInt(hh.value, 10) || 9));
        cfg.every = Math.max(1, Math.min(24, parseInt(ev.value, 10) || 6));
        ftStore('notif', cfg);
        var ok = false;
        try {
          if (window.Noor && Noor.schedule) {
            var at = new Date(); at.setHours(cfg.h, 0, 0, 0);
            if (at.getTime() < Date.now()) at.setDate(at.getDate() + 1);
            Noor.schedule('notif', String(at.getTime()), cfg.kind + ' من نور الإيمان');
            ok = true;
          }
        } catch (e) {}
        msg.textContent = ok ? 'محفوظ ✔ وهنبّهك الساعة ' + ar(cfg.h) : 'محفوظ ✔ — التنبيه محتاج إذن الإشعارات.';
      };
      v.appendChild(save); v.appendChild(msg);
    });
  }});

  /* ---------- وضع التوفير ---------- */
  FEATURES.push({ key: 'savingmode', title: 'وضع التوفير', sub: 'حركات وصور أخف', run: function () {
    fscreen('وضع التوفير', function (v) {
      v.innerHTML = '';
      var on = !!ftStore('saving');
      var btn = el('<button class="ftbtn">' + (on ? 'قافل — دوس للتشغيل' : 'شغّال — دوس للقفل') + '</button>');
      btn.onclick = function () {
        var nv = !ftStore('saving');
        ftStore('saving', nv);
        document.body.setAttribute('data-saving', nv ? '1' : '0');
        fclose(); window.__FT_OPEN('savingmode');
      };
      v.appendChild(el('<div class="fthint">وضع التوفير بيقلل الحركات ويشيل الظلال والصور الخلفية، وبيخلي القوايم أخف على الأجهزة الضعيفة.</div>'));
      v.appendChild(btn);
      try { document.body.setAttribute('data-saving', on ? '1' : '0'); } catch (e) {}
    });
  }});

  /* ---------- التحديث وبدون نت ---------- */
  FEATURES.push({ key: 'offlinepanel', title: 'التحديث وبدون نت', sub: 'مفتاح بدون نت + آخر تحديث', run: function (v2) {
    fscreen('التحديث وبدون نت', function (v) {
      v.innerHTML = '';
      var off = !!ftStore('offline');
      var last = ftStore('last.update') || 'مش مسجّل';
      var lastCheck = ftStore('last.check') || 'مش مسجّل';
      v.appendChild(el('<div class="ftcard"><div class="q">آخر تحديث ناجح</div><div class="a">' + esc(last) + '</div></div>'));
      v.appendChild(el('<div class="ftcard"><div class="q">آخر فحص للتحديث</div><div class="a">' + esc(lastCheck) + '</div></div>'));
      v.appendChild(el('<div class="fthint">التطبيق كله شغال من التخزين المحلي. «بدون نت» بيمنع أي محاولة اتصال بالشبكة.</div>'));
      var b = el('<button class="ftbtn">' + (off ? 'وضع بدون نت: شغّال' : 'وضع بدون نت: مقفول') + '</button>');
      b.onclick = function () { ftStore('offline', !off); fclose(); window.__FT_OPEN('offlinepanel'); };
      v.appendChild(b);
      var chk = el('<button class="ftbtn ghost">تحقق من تحديث المحتوى</button>');
      var msg = el('<div class="exp"></div>');
      chk.onclick = function () {
        if (ftStore('offline')) { msg.textContent = 'وضع بدون نت شغّال — مفيش اتصال.'; return; }
        try {
          if (window.FT_checkUpdate) {
            msg.textContent = 'بدأ التحقق…';
            window.FT_checkUpdate(function (st, m, info) {
              var nowS = new Date().toISOString().slice(0, 16).replace('T', ' ');
              ftStore('last.check', nowS);
              if (st === 'uptodate' || st === 'avail') {
                ftStore('last.update', nowS);
                if (st === 'uptodate') msg.textContent = 'إنت على آخر نسخة (' + (info && info.current ? info.current : '') + '). المانيفست بيقول ' + (info && info.version ? info.version : '') + (info && info.pages ? ' · ' + ar(info.pages) + ' صفحة' : '') + '.';
                else msg.textContent = 'فيه نسخة أحدث: ' + (info && info.version ? info.version : '') + (info && info.size ? ' · ' + ar(Math.round(info.size / 1048576 * 10) / 10) + ' ميجا' : '') + '.';
              } else msg.textContent = m || 'التحقق مش متاح دلوقتي.';
            });
          } else msg.textContent = 'التحقق بيتم من شاشة «تحقق» في الرئيسية.';
        } catch (e) { msg.textContent = 'التحقق مش متاح دلوقتي.'; }
      };
      v.appendChild(chk); v.appendChild(msg);
    });
  }});

  /* ---------- اللغة والترجمة ---------- */
  FEATURES.push({ key: 'langswitch', title: 'اللغة والترجمة', sub: 'فصحى / عامية / English', run: function () {
    fscreen('اللغة والترجمة', function (v) {
      ready(function (b) {
        v.innerHTML = '';
        var cur = ftStore('lang') || 'ar';
        var LANGS = [['ar', 'الفصحى'], ['eg', 'عامية مصرية'], ['sa', 'عامية سعودية'], ['ma', 'عامية مغربية']];
        var bar = el('<div style="display:flex;gap:6px;margin-bottom:12px"></div>');
        LANGS.forEach(function (L) {
          var p = el('<button class="ftpill" style="' + (cur === L[0] ? 'background:#25d08c;color:#04140c' : '') + '">' + L[1] + '</button>');
          p.onclick = function () { ftStore('lang', L[0]); fclose(); window.__FT_OPEN('langswitch'); };
          bar.appendChild(p);
        });
        v.appendChild(bar);
        v.appendChild(el('<div class="fthint">الاختيار بيطبق على الشاشة المفتوحة. النصوص العربية الأصلية مش بتتغير — الترجمة بتظهر تحتها.</div>'));
        var c = pick(b || []);
        if (!c) return;
        v.appendChild(el('<div class="ftcard"><div class="ftq">' + esc(c.q) + '</div><div class="fta">' + esc(c.a) + '</div></div>'));
        if (cur !== 'ar') {
          var secName = (c.sec && c.sec[1]) ? String(c.sec[1]).trim() : '';
          function trFor(T, nm) { if (!T || !nm) return null; for (var kk in T) { var e = T[kk]; if (e && String(e.ta || '').trim() === nm) return e.am || e.fa || null; } return null; }
          function showTr(tr) { if (!tr) return; v.appendChild(el('<div class="ftcard" style="opacity:.9"><div class="ftsec">ترجمة القسم (عامية)</div><div class="fta">' + esc(String(tr).slice(0, 900)) + '</div></div>')); }
          if (window.TRANS) showTr(trFor(window.TRANS, secName));
          else { var sc2 = document.createElement('script'); sc2.src = 'data/translations.js'; sc2.onload = function () { showTr(trFor(window.TRANS, secName)); }; document.body.appendChild(sc2); }
        }
      });
    });
  }});

  /* ---------- المناسبات وإشعار قبلها ---------- */
  FEATURES.push({ key: 'occasions', title: 'المناسبات', sub: 'وتنبيه قبلها بيوم', run: function (v0) {
    fscreen('المناسبات', function (v) {
      ready(function (b) {
        v.innerHTML = '';
        var occ = (b || []).filter(function (c) { var t = String((c.sec || [])[1] || '') + ' ' + String(c.topic || ''); return /مناسب|هجري|شهور|عيد|عاشوراء|رمضان/.test(t); });
        if (!occ.length) { v.appendChild(el('<div class="fthint">مفيش مناسبات مسجّلة بمصدر.</div>')); return; }
        v.appendChild(el('<div class="fthint">' + ar(occ.length) + ' مناسبة. التواريخ الهجرية تقريبية والرؤية هي الأصل.</div>'));
        var HM = ['محرم', 'صفر', 'ربيع الأول', 'ربيع الآخر', 'جمادى الأولى', 'جمادى الآخرة', 'رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة'];
        var nowH = ftHijri(new Date());
        function dist(c) {
          var t = String(c.q);
          for (var i = 0; i < HM.length; i++) {
            var m = new RegExp('([٠-٩0-9]+)\\s*' + HM[i]).exec(t);
            if (m) {
              var d = parseInt(m[1].replace(/[٠-٩]/g, function (x) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(x); }), 10) || 1;
              var delta = (i + 1 - nowH.m) * 30 + (d - nowH.d);
              return delta < 0 ? delta + 360 : delta;
            }
          }
          return 9999;
        }
        occ.sort(function (a, b2) { return dist(a) - dist(b2); });
        occ.slice(0, 80).forEach(function (c) {
          var row = el('<div class="ftrow"><div>' + esc(c.q) + '</div><div class="c">افتح</div></div>');
          row.onclick = function () {
            fscreen(String(c.q).slice(0, 26), function (v2) {
              v2.appendChild(el(cardHTML(c)));
              var rem = el('<button class="ftbtn">نبّهني قبلها بيوم</button>');
              var msg = el('<div class="exp"></div>');
              rem.onclick = function () {
                var ok = false;
                try {
                  if (window.Noor && Noor.schedule) { var at = new Date(); at.setDate(at.getDate() + 1); at.setHours(9, 0, 0, 0); Noor.schedule('occ', String(at.getTime()), 'بكرة مناسبة: ' + String(c.q).slice(0, 40)); ok = true; }
                } catch (e) {}
                msg.textContent = ok ? 'متجدول ✔ (تنبيه بكرة ٩ الصبح)' : 'محتاج إذن الإشعارات.';
              };
              v2.appendChild(rem); v2.appendChild(msg);
            });
          };
          v.appendChild(row);
        });
      });
    });
  }});

  /* ---------- العرض: نوع الخط وأحجام + قراءة ليلية ---------- */
  FEATURES.push({ key: 'reading', title: 'القراءة والخط', sub: 'نوع الخط وحجمه وقراءة ليلية', run: function (v0) {
    fscreen('القراءة والخط', function (v) {
      v.innerHTML = '';
      var cfg = ftStore('reading') || { font: 'default', size: 'md', night: false };
      var FONTS = [['default', 'افتراضي'], ['naskh', 'نسخ'], ['amiri', 'أميري (بديل النظام)']];
      var SIZES = [['sm', 'صغير'], ['md', 'متوسط'], ['lg', 'كبير'], ['xl', 'كبير جدًا']];
      function apply() {
        var fam = cfg.font === 'naskh' ? 'serif' : cfg.font === 'amiri' ? '"Amiri", serif' : 'inherit';
        var px = cfg.px || (cfg.size === 'sm' ? 15 : cfg.size === 'lg' ? 20 : cfg.size === 'xl' ? 23 : 17);
        document.body.style.setProperty('--ftfont', fam);
        document.body.style.setProperty('--ftsize', px + 'px');
        document.body.setAttribute('data-ftnight', cfg.night ? '1' : '0');
        document.body.style.fontFamily = fam;
        [].slice.call(document.querySelectorAll('.ftcard .fta, .ftcard .ftq')).forEach(function (n) { n.style.fontSize = px + 'px'; });
        ftStore('reading', cfg);
      }
      v.appendChild(el('<div class="fthint">نوع الخط وحجمه بيطبقوا على الكروت المفتوحة. لو خط «أميري» مش موجود على الجهاز بيستخدم خط النظام.</div>'));
      var fb = el('<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px"></div>');
      FONTS.forEach(function (f) { var p = el('<button class="ftpill" style="' + (cfg.font === f[0] ? 'background:#25d08c;color:#04140c' : '') + '">' + f[1] + '</button>'); p.onclick = function () { cfg.font = f[0]; apply(); fclose(); window.__FT_OPEN('reading'); }; fb.appendChild(p); });
      v.appendChild(fb);
      var sb = el('<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px"></div>');
      SIZES.forEach(function (f) { var p = el('<button class="ftpill" style="' + (cfg.size === f[0] ? 'background:#25d08c;color:#04140c' : '') + '">' + f[1] + '</button>'); p.onclick = function () { cfg.size = f[0]; apply(); fclose(); window.__FT_OPEN('reading'); }; sb.appendChild(p); });
      v.appendChild(sb);
      var sl = el('<div class="ftcard"><div class="q">حجم الخط: ' + ar(cfg.px || 17) + 'px</div><input type="range" min="12" max="32" value="' + (cfg.px || 17) + '" style="width:100%" /></div>');
      sl.querySelector('input').oninput = function (e) { cfg.px = parseInt(e.target.value, 10); apply(); sl.querySelector('.q').textContent = 'حجم الخط: ' + ar(cfg.px) + 'px'; };
      v.appendChild(sl);
      var nb = el('<button class="ftbtn">' + (cfg.night ? 'قراءة ليلية: شغالة' : 'قراءة ليلية: مقفولة') + '</button>');
      nb.onclick = function () { cfg.night = !cfg.night; apply(); if (cfg.night) { document.body.style.background = '#000'; document.body.style.color = '#ffd54a'; } else { document.body.style.background = ''; document.body.style.color = ''; } fclose(); window.__FT_OPEN('reading'); };
      v.appendChild(nb);
      var c = pick(W.__FTBANK || []);
      if (c) v.appendChild(el(cardHTML(c)));
      apply();
    });
  }});

  /* ---------- تظليل الكارت بلون ---------- */
  FEATURES.push({ key: 'highlight', title: 'تظليل الكروت', sub: 'علّم الكارت بلون', run: function (v0) {
    fscreen('تظليل الكروت', function (v) {
      ready(function (b) {
        v.innerHTML = '';
        var marks = ftStore('marks') || {};
        var COLORS = [['#facc15', 'أصفر'], ['#25d08c', 'أخضر'], ['#4aa8ff', 'أزرق'], ['#f472b6', 'أحمر']];
        var c = pick((b || []).filter(function (x) { return String(x.a || '').length > 60; }));
        if (!c) { v.appendChild(el('<div class="fthint">مفيش محتوى.</div>')); return; }
        v.appendChild(el('<div class="ftcard" style="border-right:6px solid ' + (marks[c.id] || 'transparent') + '"><div class="ftq">' + esc(c.q) + '</div><div class="fta">' + esc(c.a) + '</div></div>'));
        var row = el('<div style="display:flex;gap:8px;margin:10px 0"></div>');
        COLORS.forEach(function (col) {
          var dot = el('<button class="ftpill" style="background:' + col[0] + ';color:#111">' + col[1] + '</button>');
          dot.onclick = function () { marks[c.id] = col[0]; ftStore('marks', marks); fclose(); window.__FT_OPEN('highlight'); };
          row.appendChild(dot);
        });
        v.appendChild(row);
        var rm = el('<button class="ftbtn ghost">مسح العلامة</button>');
        rm.onclick = function () { delete marks[c.id]; ftStore('marks', marks); fclose(); window.__FT_OPEN('highlight'); };
        v.appendChild(rm);
        v.appendChild(el('<div class="fthint">التظليل بيتحفظ على الكارت كله (مش كلمة بكلمة) وبيبان كخط ملون جانب الكارت.</div>'));
      });
    });
  }});

  /* ---------- اسأل: مصدر ونسخ واستماع ---------- */
  FEATURES.push({ key: 'askplus', title: 'اسأل وافتح المصدر', sub: 'سؤال وجوابه ومصدره', run: function () {
    fscreen('اسأل وافتح المصدر', function (v) {
      v.innerHTML = '';
      var BK = W.__FTBANK || null;
      var inp = el('<input type="search" placeholder="اكتب سؤالك…" style="width:100%;padding:12px;border-radius:12px;border:1px solid #25d08c;background:#0f1a15;color:#7ee0b8" />');
      v.appendChild(inp);
      v.appendChild(el('<div class="fthint">اكتب كلمة من السؤال، وهنجيب الكارت ومصدره، وتقدر تنسخه أو تسمعه.</div>'));
      var out = el('<div></div>'); v.appendChild(out);
      function norm(s) { return String(s || '').replace(/[\u064B-\u0652]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه'); }
      function ask() {
        out.innerHTML = '';
        var q = inp.value.trim(); if (q.length < 2) return;
        if (!BK) { BK = W.__FTBANK || null; }
        if (!BK) { out.appendChild(el('<div class="fthint">المحتوى لسه بيتحمّل… جرّب بعد لحظة.</div>')); return; }
        var hits = BK.filter(function (c) { return norm(c.q + ' ' + c.a).indexOf(norm(q)) >= 0; }).slice(0, 5);
        if (!hits.length) { out.appendChild(el('<div class="fthint">مفيش نتيجة في المحفوظ. جرّب كلمة تانية.</div>')); return; }
        hits.forEach(function (c) {
          out.appendChild(el('<div class="ftcard"><div class="ftq">' + esc(c.q) + '</div><div class="fta">' + esc(c.a) + '</div>' + (c.src ? '<div class="ftsec">' + esc(c.src) + '</div>' : '') + '</div>'));
          var row = el('<div style="display:flex;gap:6px;margin:-6px 0 12px"></div>');
          var src = el('<button class="ftbtn ghost">افتح المصدر</button>');
          src.onclick = function () { fscreen('المصدر', function (v2) { v2.appendChild(el('<div class="ftcard"><div class="ftq">' + esc(c.src || c.topic || 'مفيش مصدر مسجّل') + '</div></div>')); }); };
          var cp = el('<button class="ftbtn ghost">انسخ</button>');
          cp.onclick = function () { try { var ta = document.createElement('textarea'); ta.value = c.q + '\n' + c.a; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta); } catch (e) {} };
          var ls = el('<button class="ftbtn ghost">اسمع</button>');
          ls.onclick = function () { try { var u = new SpeechSynthesisUtterance(c.a); u.lang = 'ar-SA'; speechSynthesis.speak(u); } catch (e) {} };
          row.appendChild(src); row.appendChild(cp); row.appendChild(ls);
          out.appendChild(row);
        });
      }
      inp.oninput = ask;
      ready(function (b) { BK = b || BK; });
    });
  }});

  /* ---------- خط الزمن للشخص ---------- */
  FEATURES.push({ key: 'persontime', title: 'خط الزمن', sub: 'ترتيب أحداث الشخص', run: function () {
    fscreen('خط الزمن', function (v) {
      ready(function (b) {
        v.innerHTML = '';
        var P = W.FT_PROPHETS || {};
        var names = Object.keys(P);
        var name = names.length ? pick(names) : null;
        if (!name) { v.appendChild(el('<div class="fthint">مفيش أشخاص.</div>')); return; }
        var hits = (b || []).filter(function (c) { return String(c.q + ' ' + c.a).indexOf(name) >= 0; });
        v.appendChild(el('<div class="ftcard"><div class="q">' + esc(name) + '</div><div class="exp">' + ar(hits.length) + ' كارت مرتبطين بيه</div></div>'));
        function year(t) { var m = /(\d{1,3})\s*هـ/.exec(String(t)); return m ? parseInt(m[1], 10) : null; }
        var dated = [], undated = [];
        hits.forEach(function (c) { var y = year(c.q + ' ' + c.a); if (y !== null) dated.push({ y: y, c: c }); else undated.push(c); });
        dated.sort(function (a, b2) { return a.y - b2.y; });
        if (dated.length) {
          dated.forEach(function (d) { v.appendChild(el('<div class="ftrow"><div><b>سنة ' + ar(d.y) + 'هـ</b><br>' + esc(String(d.c.q).slice(0, 70)) + '</div><div class="c">افتح</div></div>')); });
        }
        v.appendChild(el('<div class="fthint">' + ar(undated.length) + ' كارت من غير تاريخ هجري مسجّل — مش هخترع تواريخ. دول معروضين تحت بالترتيب اللي جاي.</div>'));
        undated.slice(0, 30).forEach(function (c) { v.appendChild(el('<div class="ftcard"><div class="ftq">' + esc(c.q) + '</div><div class="fta">' + esc(String(c.a).slice(0, 200)) + '</div></div>')); });
      });
    });
  }});

  /* ---------- مستويات الأسئلة ---------- */
  FEATURES.push({ key: 'levels', title: 'المستويات', sub: 'مبتدئ / متوسط / محترف', run: function () {
    fscreen('المستويات', function (v) {
      ready(function (b) {
        v.innerHTML = '';
        var done = ftStore('levels.done') || {};
        var LV = [
          ['easy', 'مبتدئ', function (c) { return String(c.a || '').length < 90; }],
          ['mid', 'متوسط', function (c) { return String(c.a || '').length >= 90 && String(c.a || '').length < 200; }],
          ['hard', 'محترف', function (c) { return String(c.a || '').length >= 200; }]
        ];
        LV.forEach(function (l) {
          var n = (b || []).filter(l[2]).length;
          var row = el('<div class="ftrow"><div><b>' + l[1] + '</b></div><div class="c">' + ar(n) + ' سؤال' + (done[l[0]] ? ' · خلصته ✔' : '') + '</div></div>');
          row.onclick = function () {
            var pool = (b || []).filter(l[2]);
            if (!pool.length) { return; }
            fscreen(l[1], function (v2) {
              var i = 0, sc = 0, total = Math.min(10, pool.length);
              function draw() {
                v2.innerHTML = '';
                if (i >= total) { done[l[0]] = 1; ftStore('levels.done', done); v2.appendChild(el('<div class="ftcard"><div class="q">خلصت المستوى ✔</div><div class="a">' + ar(sc) + ' من ' + ar(total) + '</div></div>')); return; }
                var c = pool[i];
                var opts = shuffle([c].concat(shuffle(pool.filter(function (x) { return x !== c; })).slice(0, 3)));
                v2.appendChild(el('<div class="ftpill">' + ar(i + 1) + ' من ' + ar(total) + '</div>'));
                v2.appendChild(el('<div class="ftcard"><div class="ftq">' + esc(c.q) + '</div></div>'));
                var fb = el('<div class="exp"></div>');
                opts.forEach(function (o) {
                  var x = el('<div class="ftpick">' + esc(o.a) + '</div>');
                  x.onclick = function () { if (o === c) { sc++; fb.textContent = 'صح ✔'; } else fb.textContent = 'غلط ✘ — ' + esc(c.a); i++; var n2 = el('<button class="ftbtn">التالي</button>'); n2.onclick = draw; v2.appendChild(n2); };
                  v2.appendChild(x);
                });
                v2.appendChild(fb);
              }
              draw();
            });
          };
          v.appendChild(row);
        });
      });
    });
  }});

  /* ---------- شهاداتي ---------- */
  FEATURES.push({ key: 'certs', title: 'شهاداتي', sub: 'شهادة لكل قسم تخلصه', run: function () {
    fscreen('شهاداتي', function (v) {
      v.innerHTML = '';
      var seen = (ftStore('cards.seen') || {}).__n || {};
      var PM = (W.SECMETA && W.SECMETA.p) || [];
      var done = PM.filter(function (x) { return (seen[x[0]] || 0) >= (x[2] || 1); });
      v.appendChild(el('<div class="fthint">' + ar(done.length) + ' قسم اتخلص. الشهادة بتتولد على الجهاز من غير سيرفر.</div>'));
      if (!done.length) { v.appendChild(el('<div class="ftcard"><div class="q">لسه مفيش شهادات</div><div class="exp">خلص قسم كامل وهتلاقي شهادته هنا.</div></div>')); return; }
      done.slice(0, 40).forEach(function (x) {
        var row = el('<div class="ftrow"><div>' + esc(x[1]) + '</div><div class="c">شهادة</div></div>');
        row.onclick = function () {
          fscreen('شهادة', function (v2) {
            v2.appendChild(el('<div class="ftcard" style="text-align:center;border:2px solid #25d08c"><div class="ftsec">شهادة إتمام</div><div class="ftq">' + esc(x[1]) + '</div><div class="fta">' + ar(x[2]) + ' كارت</div><div class="ftsec">' + new Date().toLocaleDateString('ar-EG') + '</div></div>'));
            var sh = el('<button class="ftbtn">مشاركة الشهادة</button>');
            sh.onclick = function () {
              var t = 'شهادة إتمام قسم «' + x[1] + '» — ' + x[2] + ' كارت — من تطبيق نور الإيمان';
              if (navigator.share) navigator.share({ text: t }).catch(function () { });
              else { try { var ta = document.createElement('textarea'); ta.value = t; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta); v2.appendChild(el('<div class="exp">اتنسخ ✔</div>')); } catch (e) {} }
            };
            v2.appendChild(sh);
          });
        };
        v.appendChild(row);
      });
    });
  }});

  /* ---------- روابط الكارت ---------- */
  FEATURES.push({ key: 'links', title: 'مرتبط بـ', sub: 'روابط الكارت بكروت تانية', run: function () {
    fscreen('مرتبط بـ', function (v) {
      ready(function (b) {
        v.innerHTML = '';
        var c = pick(b || []);
        if (!c) { v.appendChild(el('<div class="fthint">مفيش محتوى.</div>')); return; }
        v.appendChild(el(cardHTML(c)));
        function words(t) { return String(t || '').split(/\s+/).map(function (w) { return w.replace(/[^\u0621-\u064A]/g, ''); }).filter(function (w) { return w.length >= 4; }); }
        var kw = words(c.q + ' ' + c.a).slice(0, 12);
        var rel = (b || []).filter(function (x) {
          if (x === c) return false;
          var t = String(x.q + ' ' + x.a);
          return kw.some(function (w) { return t.indexOf(w) >= 0; });
        }).slice(0, 8);
        v.appendChild(el('<div class="fthint">' + ar(rel.length) + ' كارت مرتبط بالكلمات المشتركة. مفيش روابط مخترعة — دي مطابقة نصية.</div>'));
        rel.forEach(function (x) {
          var row = el('<div class="ftrow"><div>' + esc(String(x.q).slice(0, 70)) + '</div><div class="c">افتح</div></div>');
          row.onclick = function () { fscreen('كارت مرتبط', function (v2) { v2.appendChild(el(cardHTML(x))); }); };
          v.appendChild(row);
        });
      });
    });
  }});

  /* ---------- وردي النهاردة ---------- */
  FEATURES.push({ key: 'mood', title: 'وردي النهاردة', sub: 'إنت حاسس بإيه؟', run: function () {
    fscreen('وردي النهاردة', function (v) {
      ready(function (b) {
        v.innerHTML = '';
        var MOODS = [
          ['زعلان', /رحمة|صبر|فرج|هم|حزن/],
          ['فرحان', /نعمة|شكر|فضل|رزق/],
          ['خايف', /توكل|أمان|حفظ|خوف/],
          ['تعبان', /راحة|عون|ضعف|قوة/]
        ];
        v.appendChild(el('<div class="fthint">إنت حاسس بإيه النهاردة؟</div>'));
        MOODS.forEach(function (m) {
          var card = el('<div class="ftcard" style="cursor:pointer;text-align:center"><div class="ftq">' + m[0] + '</div></div>');
          card.onclick = function () {
            fscreen(m[0], function (v2) {
              var hits = (b || []).filter(function (c) { return m[1].test(String(c.q + ' ' + c.a)); });
              if (!hits.length) { v2.appendChild(el('<div class="fthint">مفيش محتوى مناسب مسجّل.</div>')); return; }
              v2.appendChild(el(cardHTML(pick(hits))));
              var again = el('<button class="ftbtn">وردة تانية</button>');
              again.onclick = function () { fclose(); window.__FT_OPEN('mood'); };
              v2.appendChild(again);
              var done = el('<button class="ftbtn ghost">خلصت الورد</button>');
              done.onclick = function () { var log = ftStore('wird.log') || {}; var t = new Date().toISOString().slice(0, 10); log[t] = (log[t] || 0) + 1; ftStore('wird.log', log); v2.appendChild(el('<div class="exp">تمام ✔</div>')); };
              v2.appendChild(done);
            });
          };
          v.appendChild(card);
        });
      });
    });
  }});

  /* ---------- كتابي ---------- */
  FEATURES.push({ key: 'mybook', title: 'كتابي', sub: 'اجمع اللي علّمته في كتاب', run: function () {
    fscreen('كتابي', function (v) {
      ready(function (b) {
        v.innerHTML = '';
        var ids = ftSaved(), map = {};
        (b || []).forEach(function (c) { map[c.id] = c; });
        var cards = ids.map(function (i) { return map[i]; }).filter(Boolean);
        v.appendChild(el('<div class="fthint">' + ar(cards.length) + ' كارت في كتابك. الكتاب بيتطبع أو يتشارك كنص — مفيش PDF من غير مكتبة تحويل.</div>'));
        if (!cards.length) { v.appendChild(el('<div class="ftcard"><div class="q">الكتاب فاضي</div><div class="exp">علّم كروت الأول.</div></div>')); return; }
        var pr = el('<button class="ftbtn">معاينة وطباعة الكتاب</button>');
        pr.onclick = function () {
          fscreen('معاينة الكتاب', function (v2) {
            cards.forEach(function (c) { v2.appendChild(el('<div class="ftcard"><div class="ftq">' + esc(c.q) + '</div><div class="fta">' + esc(c.a) + '</div>' + (c.src ? '<div class="ftsec">' + esc(c.src) + '</div>' : '') + '</div>')); });
            var go = el('<button class="ftbtn">اطبع</button>');
            go.onclick = function () { try { if (window.Noor && Noor.printPage) Noor.printPage('نور الإيمان'); else window.print(); } catch (e) { } };
            v2.appendChild(go);
          });
        };
        v.appendChild(pr);
        var sh = el('<button class="ftbtn ghost">شارك الكتاب كنص</button>');
        sh.onclick = function () {
          var t = cards.map(function (c) { return '• ' + c.q + '\n' + c.a; }).join('\n\n');
          if (navigator.share) navigator.share({ text: t }).catch(function () { });
          else { try { var ta = document.createElement('textarea'); ta.value = t; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta); v.appendChild(el('<div class="exp">اتنسخ ✔</div>')); } catch (e) {} }
        };
        v.appendChild(sh);
      });
    });
  }});

  /* ---------- انتقال في المصحف ---------- */
  FEATURES.push({ key: 'quranjump', title: 'انتقال في المصحف', sub: 'سور وأجزاء', run: function (v0) {
    fscreen('انتقال في المصحف', function (v) {
      v.innerHTML = '';
      var Q = W.QURAN_INDEX || [], J = W.JUZ30 || [];
      var tab = 0;
      function draw() {
        v.innerHTML = '';
        var bar = el('<div style="display:flex;gap:6px;margin-bottom:10px"></div>');
        ['سور', 'أجزاء'].forEach(function (t, i) {
          var p = el('<button class="ftpill" style="' + (i === tab ? 'background:#25d08c;color:#04140c' : '') + '">' + t + '</button>');
          p.onclick = function () { tab = i; draw(); };
          bar.appendChild(p);
        });
        v.appendChild(bar);
        if (tab === 0) {
          Q.forEach(function (s) {
            var r = el('<div class="ftrow"><div>' + esc(s.name) + '</div><div class="c">' + ar(s.ayat) + ' آية · ' + esc(s.place || '') + '</div></div>');
            r.onclick = function () { fscreen('سورة ' + s.name, function (v2) { v2.appendChild(el('<div class="ftcard"><div class="q">' + esc(s.name) + '</div><div class="a">' + ar(s.ayat) + ' آية · ' + esc(s.place || '') + ' · الجزء ' + ar(s.part || '') + '</div></div>')); }); };
            v.appendChild(r);
          });
        } else {
          if (!J.length) { v.appendChild(el('<div class="fthint">بيانات الأجزاء مش محمّلة.</div>')); return; }
          J.forEach(function (j) {
            var r = el('<div class="ftrow"><div>الجزء ' + ar(j.juz) + '</div><div class="c">' + esc(j.start.surah_name) + ' ' + ar(j.start.ayah) + ' → ' + esc(j.end.surah_name) + ' ' + ar(j.end.ayah) + '</div></div>');
            r.onclick = function () { fscreen('الجزء ' + j.juz, function (v2) { v2.appendChild(el('<div class="ftcard"><div class="q">الجزء ' + ar(j.juz) + '</div><div class="a">من ' + esc(j.start.surah_name) + ' آية ' + ar(j.start.ayah) + ' إلى ' + esc(j.end.surah_name) + ' آية ' + ar(j.end.ayah) + '</div><div class="ftsec">عدد آيات الجزء ' + ar(j.ayah_count || 0) + '</div></div>')); }); };
            v.appendChild(r);
          });
          v.appendChild(el('<div class="fthint">الأحزاب والأرباع محتاجة جدول تقسيم دقيق مش موجود في المحتوى — مش هحسبها بالتقدير.</div>'));
        }
      }
      draw();
    });
  }});

  /* ---------- لعبة القرائن (ألعاب المستلمة كأقسام) ---------- */
  FEATURES.push({ key: 'cluesgame', title: 'لعبة القرائن', sub: 'قرائن واختار الإجابة', run: function () {
    fscreen('لعبة القرائن', function (v) {
      ready(function (b) {
        v.innerHTML = '';
        var pool = (b || []).filter(function (c) { return /لعبة/.test(String((c.sec || [])[1] || '')); });
        if (pool.length < 4) { v.appendChild(el('<div class="fthint">مفيش ألعاب محمّلة.</div>')); return; }
        var i = 0, sc = 0, total = 8;
        function draw() {
          v.innerHTML = '';
          if (i >= total) { v.appendChild(el('<div class="ftcard"><div class="q">خلصت</div><div class="a">نتيجتك ' + ar(sc) + ' من ' + ar(total) + '</div></div>')); return; }
          var c = pick(pool);
          var opts = shuffle([c].concat(shuffle(pool.filter(function (x) { return x !== c; })).slice(0, 3)));
          v.appendChild(el('<div class="fthint">' + ar(i + 1) + ' من ' + ar(total) + ' — مين ده؟</div>'));
          v.appendChild(el('<div class="ftcard"><div class="ftq">' + esc(String(c.q).replace(/^قرائن:\s*/, '')) + '</div></div>'));
          var fb = el('<div class="exp"></div>');
          opts.forEach(function (o) {
            var x = el('<div class="ftpick">' + esc(optText(o.a)) + '</div>');
            x.onclick = function () { if (o === c) { sc++; fb.textContent = 'صح ✔'; } else fb.textContent = 'غلط ✘ — ' + esc(String(c.a).split('المصدر')[0]); i++; var n = el('<button class="ftbtn">اللي بعده</button>'); n.onclick = draw; v.appendChild(n); };
            v.appendChild(x);
          });
          v.appendChild(fb);
        }
        draw();
      });
    });
  }});

  /* نص الاختيار في لعبة القرائن: نشيل وسم الإجابة وقايمة الاختيارات المكرّرة جوه النص */
  function optText(t) {
    var s2 = String(t == null ? '' : t).replace(/^\s*الإجابة( الصحيحة)?\s*:\s*/, '');
    s2 = s2.split('المصدر')[0].split('الاختيارات')[0];
    return s2.replace(/\s+/g, ' ').trim();
  }
  /* ---------- حفظ القرآن ---------- */
  FEATURES.push({ key: 'hifz', title: 'حفظ القرآن', sub: 'خطة حفظ سورة', run: function () {
    fscreen('حفظ القرآن', function (v) {
      v.innerHTML = '';
      var plan = ftStore('hifz.plan');
      var Q = W.QURAN_INDEX || [];
      if (!plan) {
        v.appendChild(el('<div class="fthint">اختار السورة وعدد الأيام، وهنقسمها عليك بالتساوي.</div>'));
        var sel = el('<select style="width:100%;padding:10px;border-radius:10px;background:#0f1a15;color:#7ee0b8;border:1px solid #25d08c;margin-bottom:8px"></select>');
        Q.forEach(function (s) { var o = document.createElement('option'); o.value = s.n; o.textContent = s.name + ' (' + s.ayat + ' آية)'; sel.appendChild(o); });
        var days = el('<input type="number" min="1" max="365" value="30" style="width:90px;padding:10px;border-radius:10px;background:#0f1a15;color:#7ee0b8;border:1px solid #25d08c" />');
        var start = el('<button class="ftbtn">ابدأ الخطة</button>');
        start.onclick = function () {
          var s = Q.filter(function (x) { return String(x.n) === String(sel.value); })[0];
          if (!s) return;
          var d = Math.max(1, Math.min(365, parseInt(days.value, 10) || 30));
          ftStore('hifz.plan', { sura: s.n, name: s.name, ayat: s.ayat, days: d, start: new Date().toISOString().slice(0, 10), done: 0 });
          fclose(); window.__FT_OPEN('hifz');
        };
        v.appendChild(sel); v.appendChild(days); v.appendChild(start);
        return;
      }
      var per = Math.ceil(plan.ayat / plan.days);
      var done = plan.done || 0;
      var pct = Math.round(done / plan.ayat * 100);
      v.appendChild(el('<div class="ftcard"><div class="q">سورة ' + esc(plan.name) + '</div><div class="a">' + ar(per) + ' آية كل يوم · حفظت ' + ar(done) + ' من ' + ar(plan.ayat) + ' (' + ar(pct) + '%)</div></div>'));
      v.appendChild(el('<div class="ftpill">ورد النهاردة: الآيات من ' + ar(Math.min(plan.ayat, done + 1)) + ' لـ ' + ar(Math.min(plan.ayat, done + per)) + '</div>'));
      var mk = el('<button class="ftbtn">علّم إني حفظت ورد النهاردة</button>');
      mk.onclick = function () { plan.done = Math.min(plan.ayat, done + per); ftStore('hifz.plan', plan); fclose(); window.__FT_OPEN('hifz'); };
      v.appendChild(mk);
      var rev = el('<button class="ftbtn ghost">راجع اللي حفظته</button>');
      rev.onclick = function () {
        fscreen('مراجعة الحفظ', function (v2) {
          v2.appendChild(el('<div class="ftcard"><div class="q">راجع من أول السورة</div><div class="a">راجع الآيات ١ إلى ' + ar(done) + ' من سورة ' + esc(plan.name) + '</div></div>'));
          v2.appendChild(el('<div class="fthint">المراجعة بتفضل شغالة حتى لو بدأت سورة جديدة.</div>'));
        });
      };
      v.appendChild(rev);
      var test = el('<button class="ftbtn ghost">اختبرني</button>');
      test.onclick = function () {
        fscreen('اختبرني', function (v2) {
          v2.appendChild(el('<div class="ftcard"><div class="q">الاختبار محتاج نص الآيات</div><div class="exp">التطبيق فيه بيانات السور (عدد الآيات وترتيبها) لكن مش فيه نص المصحف كامل، فمش هخترع آية أو أخفي جزء من نص مش موجود. لو حابب، أضيف نص الآيات للمحتوى الأول وبعدها الاختبار يشتغل.</div></div>'));
        });
      };
      v.appendChild(test);
      var reset = el('<button class="ftbtn ghost">خطة جديدة</button>');
      reset.onclick = function () { ftStore('hifz.plan', null); fclose(); window.__FT_OPEN('hifz'); };
      v.appendChild(reset);
    });
  }});

  /* ---------- الوضع العائلي ---------- */
  FEATURES.push({ key: 'familymode', title: 'الوضع العائلي', sub: 'أطفالك وصلاحياتهم', run: function () {
    fscreen('الوضع العائلي', function (v) {
      ready(function (b) {
        v.innerHTML = '';
        var fam = ftStore('family') || { kids: [] };
        v.appendChild(el('<div class="fthint">' + ar(fam.kids.length) + ' طفل مسجّل. المحتوى المسموح بيتحدد لكل طفل، والتقرير بيتجمع من اللي اتقرا على الجهاز.</div>'));
        fam.kids.forEach(function (k, idx) {
          var row = el('<div class="ftrow"><div><b>' + esc(k.name) + '</b> · ' + ar(k.age) + ' سنة</div><div class="c">' + ar(k.read || 0) + ' كارت</div></div>');
          row.onclick = function () {
            fscreen(k.name, function (v2) {
              v2.appendChild(el('<div class="ftcard"><div class="q">تقرير الأسبوع</div><div class="a">قرا ' + ar(k.read || 0) + ' كارت · جاوب ' + ar(k.answers || 0) + ' سؤال</div></div>'));
              v2.appendChild(el('<div class="fthint">الأقسام المسموحة: قصص الأطفال، الأنبياء، الأسئلة السهلة.</div>'));
              var lock = el('<button class="ftbtn">قفل حساب الطفل</button>');
              lock.onclick = function () { ftStore('family.locked', true); v2.appendChild(el('<div class="exp">اتقفل ✔ — فتحه محتاج رقم ولي الأمر من شاشة الأطفال.</div>')); };
              v2.appendChild(lock);
              var del = el('<button class="ftbtn ghost">امسح الطفل</button>');
              del.onclick = function () { fam.kids.splice(idx, 1); ftStore('family', fam); fclose(); fclose(); window.__FT_OPEN('familymode'); };
              v2.appendChild(del);
            });
          };
          v.appendChild(row);
        });
        var nm = el('<input placeholder="اسم الطفل" style="padding:10px;border-radius:10px;border:1px solid #25d08c;background:#0f1a15;color:#7ee0b8;margin:6px 0" />');
        var ag = el('<input type="number" placeholder="السن" style="width:90px;padding:10px;border-radius:10px;border:1px solid #25d08c;background:#0f1a15;color:#7ee0b8;margin:6px 0" />');
        var add = el('<button class="ftbtn">أضف طفل</button>');
        add.onclick = function () {
          var n = nm.value.trim(); if (!n) return;
          fam.kids.push({ name: n, age: parseInt(ag.value, 10) || 0, read: 0, answers: 0 });
          ftStore('family', fam); fclose(); window.__FT_OPEN('familymode');
        };
        v.appendChild(nm); v.appendChild(ag); v.appendChild(add);
        var note = el('<div class="fthint">الوضع ده محلي على الجهاز. «قفل الحساب» بيمنع فتح وضع الأطفال من غير رقم ولي الأمر — مش حساب سحابي.</div>');
        v.appendChild(note);
      });
    });
  }});

  /* ---------- اعمل صورة للكارت ---------- */
  FEATURES.push({ key: 'cardimage', title: 'اعمل صورة', sub: 'صورة من الكارت بمصدره', run: function () {
    fscreen('اعمل صورة', function (v) {
      ready(function (b) {
        v.innerHTML = '';
        var c = pick(b || []);
        if (!c) { v.appendChild(el('<div class="fthint">مفيش محتوى.</div>')); return; }
        var THEMES = [['#0b1f16', '#7ee0b8'], ['#101b2c', '#dbe9ff'], ['#efe6d4', '#2a2118'], ['#1d1310', '#ffe9d9']];
        var th = 0;
        var cv = document.createElement('canvas');
        cv.width = 720; cv.height = 1000;
        cv.style.cssText = 'width:100%;border-radius:14px;margin:8px 0';
        function draw() {
          var g = cv.getContext('2d');
          var pal = THEMES[th];
          g.fillStyle = pal[0]; g.fillRect(0, 0, 720, 1000);
          g.fillStyle = pal[1]; g.direction = 'rtl'; g.textAlign = 'right';
          g.font = 'bold 34px sans-serif';
          var y = 90;
          function wrap(t, size, lh, max) {
            g.font = size + 'px sans-serif';
            var words = String(t).split(/\s+/), line = '';
            words.forEach(function (w) {
              var tst = line ? line + ' ' + w : w;
              if (g.measureText(tst).width > max && line) { g.fillText(line, 690, y); y += lh; line = w; }
              else line = tst;
            });
            if (line) { g.fillText(line, 690, y); y += lh; }
          }
          wrap(c.q, 34, 52, 620);
          y += 20;
          wrap(String(c.a).slice(0, 520), 28, 46, 620);
          if (c.src) { y += 20; g.font = '20px sans-serif'; g.globalAlpha = .75; wrap(c.src, 20, 32, 620); g.globalAlpha = 1; }
          g.font = '18px sans-serif'; g.globalAlpha = .6; g.fillText('نور الإيمان', 690, 960); g.globalAlpha = 1;
        }
        draw();
        v.appendChild(cv);
        var tb = el('<div style="display:flex;gap:6px;margin-bottom:8px"></div>');
        THEMES.forEach(function (t, i) {
          var p = el('<button class="ftpill" style="background:' + t[0] + ';color:' + t[1] + '">' + ar(i + 1) + '</button>');
          p.onclick = function () { th = i; draw(); };
          tb.appendChild(p);
        });
        v.appendChild(tb);
        var save = el('<button class="ftbtn">احفظ في الجهاز</button>');
        var msg = el('<div class="exp"></div>');
        save.onclick = function () {
          try {
            var a = document.createElement('a'); a.download = 'noor-card.png'; a.href = cv.toDataURL('image/png'); a.click();
            msg.textContent = 'اتحفظ ✔ (لو المتصفح ما نزّلش، استخدم «شارك»)';
          } catch (e) { msg.textContent = 'الحفظ مش متاح جوه التطبيق — استخدم «شارك».'; }
        };
        var share = el('<button class="ftbtn ghost">شارك</button>');
        share.onclick = function () {
          try {
            cv.toBlob(function (blob) {
              var file = new File([blob], 'noor-card.png', { type: 'image/png' });
              if (navigator.canShare && navigator.canShare({ files: [file] })) navigator.share({ files: [file] });
              else { var a = document.createElement('a'); a.download = 'noor-card.png'; a.href = cv.toDataURL('image/png'); a.click(); }
            });
          } catch (e) { msg.textContent = 'المشاركة مش متاحة هنا.'; }
        };
        v.appendChild(save); v.appendChild(share); v.appendChild(msg);
        v.appendChild(el('<div class="fthint">الصورة بتترسم على الجهاز، والمصدر بيظهر عليها دايمًا. لو النص طويل بيتقص عند آخر جملة كاملة.</div>'));
      });
    });
  }});

  /* ---------- قصص حسب البلد ---------- */
  FEATURES.push({ key: 'countries', title: 'قصص حسب البلد', sub: 'مصر الأول', run: function () {
    fscreen('قصص حسب البلد', function (v) {
      ready(function (b) {
        v.innerHTML = '';
        var CO = ['مصر', 'السعودية', 'الشام', 'العراق', 'اليمن', 'المغرب', 'الحجاز', 'فلسطين', 'الأردن', 'سوريا', 'تونس', 'السودان'];
        var mine = ftStore('country') || 'مصر';
        var counts = {};
        CO.forEach(function (c) {
          counts[c] = (b || []).filter(function (x) { return String(x.q + ' ' + x.a).indexOf(c) >= 0; }).length;
        });
        v.appendChild(el('<div class="fthint">بلدي: ' + esc(mine) + ' — تقدر تثبّت بلدك من هنا.</div>'));
        CO.sort(function (x, y) { if (x === mine) return -1; if (y === mine) return 1; return counts[y] - counts[x]; });
        CO.forEach(function (c) {
          var row = el('<div class="ftrow"><div>' + esc(c) + '</div><div class="c">' + ar(counts[c]) + ' كارت</div></div>');
          row.onclick = function () {
            fscreen(c, function (v2) {
              var hits = (b || []).filter(function (x) { return String(x.q + ' ' + x.a).indexOf(c) >= 0; });
              var pin = el('<button class="ftbtn ghost">خلّيها بلدي</button>');
              pin.onclick = function () { ftStore('country', c); fclose(); fclose(); window.__FT_OPEN('countries'); };
              v2.appendChild(pin);
              if (!hits.length) { v2.appendChild(el('<div class="fthint">مفيش قصص مسجّلة للبلد ده.</div>')); return; }
              hits.slice(0, 60).forEach(function (x) { v2.appendChild(el(cardHTML(x))); });
            });
          };
          v.appendChild(row);
        });
      });
    });
  }});

  /* ---------- معنى الكلمة (بحث في المحفوظ) ---------- */
  FEATURES.push({ key: 'wordmean', title: 'معنى الكلمة', sub: 'دوّر على كلمة في المحتوى', run: function () {
    fscreen('معنى الكلمة', function (v) {
      v.innerHTML = '';
      var inp = el('<input type="search" placeholder="اكتب كلمة…" style="width:100%;padding:12px;border-radius:12px;border:1px solid #25d08c;background:#0f1a15;color:#7ee0b8" />');
      v.appendChild(inp);
      v.appendChild(el('<div class="fthint">مفيش قاموس معاني في المحتوى، فالشرح هنا من الكروت اللي فيها الكلمة نفسها — مش معنى مؤلَّف.</div>'));
      var out = el('<div></div>'); v.appendChild(out);
      function norm(s) { return String(s || '').replace(/[\u064B-\u0652\u0670\u06D6-\u06ED]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه'); }
      function go() {
        out.innerHTML = '';
        var q = inp.value.trim(); if (q.length < 2) return;
        var BK = W.__FTBANK || [];
        var hits = BK.filter(function (c) { return norm(c.q + ' ' + c.a).indexOf(norm(q)) >= 0; }).slice(0, 6);
        if (!hits.length) { out.appendChild(el('<div class="fthint">مفيش كارت فيه الكلمة دي.</div>')); return; }
        hits.forEach(function (c) {
          var sent = String(c.a).split(/[.؟!]/).filter(function (x) { return norm(x).indexOf(norm(q)) >= 0; })[0] || String(c.a).slice(0, 160);
          out.appendChild(el('<div class="ftcard"><div class="ftq">' + esc(q) + '</div><div class="fta">' + esc(sent.trim()) + '</div><div class="ftsec">من: ' + esc(String(c.q).slice(0, 60)) + '</div></div>'));
        });
      }
      inp.oninput = go;
    });
  }});

  /* ---------- آياتي ---------- */
  FEATURES.push({ key: 'ayatfav', title: 'آياتي', sub: 'الآيات اللي علّمتها', run: function () {
    fscreen('آياتي', function (v) {
      ready(function (b) {
        v.innerHTML = '';
        var ids = ftStore('ayat') || [], map = {};
        (b || []).forEach(function (c) { map[c.id] = c; });
        var cards = ids.map(function (i) { return map[i]; }).filter(Boolean);
        v.appendChild(el('<div class="fthint">' + ar(cards.length) + ' آية/كارت محفوظ. من أي كارت: «آية» في شريط الضغطة المطولة.</div>'));
        if (!cards.length) { v.appendChild(el('<div class="ftcard"><div class="q">لسه مفيش آيات</div><div class="exp">افتح أي كارت فيه آية واضغط مطوّل واختار «آية».</div></div>')); return; }
        cards.forEach(function (c) { v.appendChild(el(cardHTML(c))); });
      });
    });
  }});

  /* ---------- المثبّتة ---------- */
  FEATURES.push({ key: 'pinned', title: 'المثبّتة', sub: 'كروت مثبّتة في الأول', run: function () {
    fscreen('المثبّتة', function (v) {
      ready(function (b) {
        v.innerHTML = '';
        var ids = ftStore('pinned') || [], map = {};
        (b || []).forEach(function (c) { map[c.id] = c; });
        var cards = ids.map(function (i) { return map[i]; }).filter(Boolean);
        v.appendChild(el('<div class="fthint">' + ar(cards.length) + ' كارت مثبّت. من شريط الضغطة المطولة: «ثبّت».</div>'));
        if (!cards.length) { v.appendChild(el('<div class="ftcard"><div class="q">مفيش مثبّت</div><div class="exp">ثبّت أي كارت وهتلاقيه هنا وفي أول الرئيسية.</div></div>')); return; }
        cards.forEach(function (c) { v.appendChild(el(cardHTML(c))); });
      });
    });
  }});

  /* ---------- تذكيري ---------- */
  FEATURES.push({ key: 'reminders', title: 'تذكيري', sub: 'استغفار وصلوات', run: function () {
    fscreen('تذكيري', function (v) {
      v.innerHTML = '';
      var cfg = ftStore('reminders') || { istighfar: false, salat: false, h: 9 };
      function row(label, key) {
        var r = el('<div class="ftrow"><div>' + label + '</div><div class="c">' + (cfg[key] ? 'شغّال ✔' : 'مقفول') + '</div></div>');
        r.onclick = function () { cfg[key] = !cfg[key]; ftStore('reminders', cfg); schedule(); fclose(); window.__FT_OPEN('reminders'); };
        return r;
      }
      v.appendChild(row('استغفر كل ساعة', 'istighfar'));
      v.appendChild(row('صلّي على النبي كل يوم', 'salat'));
      var hr = el('<div class="ftrow"><div>وقت تذكير الصلاة على النبي</div><div class="c">' + ar(cfg.h) + ':00</div></div>');
      hr.onclick = function () { cfg.h = (cfg.h + 1) % 24; ftStore('reminders', cfg); schedule(); fclose(); window.__FT_OPEN('reminders'); };
      v.appendChild(hr);
      v.appendChild(el('<div class="fthint">التنبيهات بتتجدول بإشعارات التطبيق نفسه (أوفلاين).</div>'));
      function schedule() {
        try {
          if (!window.Noor || !Noor.schedule) return;
          if (cfg.istighfar) { var at = new Date(Date.now() + 3600000); Noor.schedule('istighfar', String(at.getTime()), 'استغفر الله — تذكير كل ساعة'); }
          if (cfg.salat) { var a2 = new Date(); a2.setHours(cfg.h, 0, 0, 0); if (a2.getTime() < Date.now()) a2.setDate(a2.getDate() + 1); Noor.schedule('salat', String(a2.getTime()), 'صلّي على النبي ﷺ'); }
        } catch (e) {}
      }
      schedule();
    });
  }});

  /* ---------- إنجازاتي ---------- */
  FEATURES.push({ key: 'achievements', title: 'إنجازاتي', sub: 'أرقام وسجل', run: function (v0) {
    fscreen('إنجازاتي', function (v) {
      v.innerHTML = '';
      var khatmas = ftStore('khatma.list') || [];
      var plan = ftStore('khatma.plan') || null;
      var seen = (ftStore('cards.seen') || {}).__n || {};
      var read = 0; Object.keys(seen).forEach(function (k) { read += seen[k] || 0; });
      var hadith = (W.__FTBANK || []).filter(function (c) { return /حديث/.test(String(c.topic || '')); }).length;
      v.appendChild(el('<div class="ftcard"><div class="q">' + ar(khatmas.length) + '</div><div class="a">ختمة قرآن مكتملة</div></div>'));
      v.appendChild(el('<div class="ftcard"><div class="q">' + ar(read) + '</div><div class="a">كارت/قصة قريتها</div></div>'));
      v.appendChild(el('<div class="ftcard"><div class="q">' + ar(hadith) + '</div><div class="a">حديث متاح في التطبيق</div></div>'));
      if (plan) v.appendChild(el('<div class="ftpill">خطة ختمة شغالة: ' + ar(plan.days) + ' يوم</div>'));
      khatmas.slice().reverse().slice(0, 20).forEach(function (k) { v.appendChild(el('<div class="ftrow"><div>ختمة كاملة</div><div class="c">' + esc(k.d) + '</div></div>')); });
      v.appendChild(el('<div class="fthint">الأرقام من اللي اتعمل على الجهاز ده فعلاً.</div>'));
    });
  }});

  /* ---------- بحث بالجذر (بديل بند ٢١٩) ---------- */
  FEATURES.push({ key: 'wordsearch', title: 'بحث بالجذر', sub: 'كل مواضع كلمة أو جذرها', run: function (v0) {
    fscreen('بحث بالجذر', function (v) {
      v.innerHTML = '';
      var inp = el('<input type="search" placeholder="اكتب كلمة أو جذر (مثال: رحم)…" style="width:100%;padding:12px;border-radius:12px;border:1px solid #25d08c;background:#0f1a15;color:#7ee0b8" />');
      v.appendChild(inp);
      v.appendChild(el('<div class="fthint">البحث بيشيل التشكيل والسوابق (ال/و/ب/ل/ف/ك) واللواحق (ه/ها/هم/ات/ين/ون) ويدوّر في كل المحتوى المحفوظ. مش قاموس جذور كامل — «كل كلمة في القرآن» بمعنى فهرس لغوي شامل حرفيًا مش ممكن من غير قاعدة بيانات معجمية.</div>'));
      var out = el('<div></div>'); v.appendChild(out);
      function norm(s) { return String(s || '').replace(/[\u064B-\u0652\u0670\u06D6-\u06ED\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه'); }
      function stem(w) {
        w = norm(w).replace(/^(وال|بال|كال|فال|لل|ال|و|ب|ل|ف|ك)/, '');
        w = w.replace(/(ها|هم|هن|كما|كم|نا|ات|ين|ون|ان|ه)$/, '');
        return w;
      }
      function go() {
        out.innerHTML = '';
        var q = inp.value.trim(); if (q.length < 2) return;
        var st = stem(q);
        var BK = W.__FTBANK || [];
        var hits = BK.filter(function (c) {
          var t = norm(c.q + ' ' + c.a);
          return t.indexOf(norm(q)) >= 0 || (st.length >= 2 && t.indexOf(st) >= 0);
        });
        out.appendChild(el('<div class="fthint">' + ar(hits.length) + ' موضع بكلمة «' + esc(q) + '» أو جذرها «' + esc(st) + '»</div>'));
        hits.slice(0, 60).forEach(function (c) { out.appendChild(el('<div class="ftcard"><div class="ftq">' + esc(c.q) + '</div><div class="fta">' + esc(String(c.a).slice(0, 220)) + '</div></div>')); });
      }
      inp.oninput = go;
    });
  }});

  /* ---------- قفل التطبيق برقم سري ---------- */
  FEATURES.push({ key: 'applock', title: 'قفل التطبيق', sub: 'رقم سري عند الفتح', run: function () {
    fscreen('قفل التطبيق', function (v) {
      v.innerHTML = '';
      var pin = ftStore('lock.pin');
      if (!pin) {
        v.appendChild(el('<div class="fthint">حدد رقم سري (٤ أرقام) — هيتطلب كل مرة تفتح التطبيق.</div>'));
        var i1 = el('<input type="number" maxlength="4" placeholder="الرقم" style="width:120px;padding:10px;border-radius:10px;border:1px solid #25d08c;background:#0f1a15;color:#7ee0b8;font-size:18px;margin:6px" />');
        var save = el('<button class="ftbtn">احفظ</button>');
        var msg = el('<div class="exp"></div>');
        save.onclick = function () {
          var p = String(i1.value || '').replace(/\D/g, '');
          if (p.length !== 4) { msg.textContent = 'لازم ٤ أرقام.'; return; }
          ftStore('lock.pin', p); ftStore('lock.on', true);
          msg.textContent = 'اتقفل ✔ — هيتطلب الرقم في الفتح الجاي.';
        };
        v.appendChild(i1); v.appendChild(save); v.appendChild(msg);
      } else {
        var on = !!ftStore('lock.on');
        var b = el('<button class="ftbtn">' + (on ? 'القفل شغّال — دوس لإيقافه' : 'القفل مقفول — دوس لتشغيله') + '</button>');
        b.onclick = function () { ftStore('lock.on', !on); fclose(); window.__FT_OPEN('applock'); };
        v.appendChild(b);
        var ch = el('<button class="ftbtn ghost">تغيير الرقم السري</button>');
        ch.onclick = function () { ftStore('lock.pin', null); fclose(); window.__FT_OPEN('applock'); };
        v.appendChild(ch);
      }
      v.appendChild(el('<div class="fthint">القفل بالرقم السري شغال أوفلاين. البصمة محتاجة كود نيتف (BiometricPrompt) مش موجود في الملف الحالي، فمش هدّعي إنها شغالة.</div>'));
    });
  }});
  /* شاشة القفل عند الفتح */
  (function () {
    try {
      if (!ftStore('lock.pin') || !ftStore('lock.on')) return;
      var ov = el('<div class="ftov" style="justify-content:center;align-items:center;z-index:99999"></div>');
      var box = el('<div style="text-align:center;padding:24px"><div class="fttitle" style="font-size:20px;margin-bottom:12px">نور الإيمان مقفول</div></div>');
      var inp = el('<input type="number" maxlength="4" style="width:130px;padding:12px;border-radius:12px;border:1px solid #25d08c;background:#0f1a15;color:#7ee0b8;font-size:22px;text-align:center" />');
      var go = el('<button class="ftbtn" style="margin-top:10px">افتح</button>');
      var msg = el('<div class="exp"></div>');
      go.onclick = function () {
        if (String(inp.value).replace(/\D/g, '') === String(ftStore('lock.pin'))) { if (ov.parentNode) ov.parentNode.removeChild(ov); }
        else msg.textContent = 'الرقم غلط';
      };
      box.appendChild(inp); box.appendChild(go); box.appendChild(msg);
      ov.appendChild(box);
      document.body.appendChild(ov);
    } catch (e) {}
  })();

  /* ---------- أقسام حسب السن ---------- */
  FEATURES.push({ key: 'ages', title: 'قسم لكل سن', sub: 'أطفال / مراهقين / شباب', run: function () {
    fscreen('قسم لكل سن', function (v) {
      ready(function (b) {
        v.innerHTML = '';
        var PM = (W.SECMETA && W.SECMETA.p) || [];
        var bySec = {};
        (b || []).forEach(function (c) { var s = (c.sec || [])[0]; if (s) (bySec[s] = bySec[s] || []).push(c); });
        var BANDS = [
          ['أطفال ٣–٧', /٣\s*–\s*٧|3\s*-\s*7|أطفال صغار|٣-٧/],
          ['أطفال ٨–١٢', /٨\s*–\s*١٢|8\s*-\s*12|٨-١٢/],
          ['مراهقين', /مراهق|مراهقين/],
          ['شباب', /شباب/],
          ['كبار', /كبار|متزوج|أسرة/]
        ];
        var found = 0;
        BANDS.forEach(function (band) {
          var secs = PM.filter(function (x) { return band[1].test(String(x[1])); });
          var n = secs.reduce(function (a, x) { return a + (x[2] || 0); }, 0);
          if (secs.length) found++;
          var row = el('<div class="ftrow"><div>' + band[0] + '</div><div class="c">' + ar(secs.length) + ' قسم · ' + ar(n) + ' كارت</div></div>');
          if (!secs.length) { row.style.opacity = '.45'; }
          else row.onclick = function () {
            fscreen(band[0], function (v2) {
              secs.forEach(function (x) {
                var r = el('<div class="ftrow"><div>' + esc(x[1]) + '</div><div class="c">' + ar(x[2]) + '</div></div>');
                r.onclick = function () {
                  fscreen(x[1], function (v3) {
                    (bySec[x[0]] || []).slice(0, 100).forEach(function (c) { v3.appendChild(el(cardHTML(c))); });
                    if (!(bySec[x[0]] || []).length) v3.appendChild(el('<div class="fthint">القسم لسه فاضي.</div>'));
                  });
                };
                v2.appendChild(r);
              });
            });
          };
          v.appendChild(row);
        });
        v.appendChild(el('<div class="fthint">' + ar(found) + ' فئة سن ليها محتوى. الباقي فاضي لحد ما محتواه يوصل.</div>'));
      });
    });
  }});

  /* ---------- لوحة العيلة ---------- */
  FEATURES.push({ key: 'familyboard', title: 'لوحة العيلة', sub: 'مين قرا أكتر ومين جاوب صح', run: function () {
    fscreen('لوحة العيلة', function (v) {
      v.appendChild(el('<div class="fthint">الترتيب داخل العيلة على نفس الجهاز. مفيش ترتيب بين مستخدمين على أجهزة مختلفة.</div>'));v.innerHTML = '';
      var fam = ftStore('family') || { kids: [] };
      var members = (fam.kids || []).slice();
      if (!members.length) {
        v.appendChild(el('<div class="ftcard"><div class="q">مفيش أفراد مسجّلين</div><div class="exp">ضيف أفراد العيلة من «الوضع العائلي» الأول.</div></div>'));
        return;
      }
      members.sort(function (a, b) { return (b.read || 0) - (a.read || 0); });
      members.forEach(function (m, i) {
        var title = i === 0 ? 'الأكتر قراية' : i === 1 ? 'التاني' : '';
        v.appendChild(el('<div class="ftrow"><div><b>' + esc(m.name) + '</b>' + (title ? ' <span class="ftsec">' + title + '</span>' : '') + '</div><div class="c">' + ar(m.read || 0) + ' كارت · ' + ar(m.answers || 0) + ' صح</div></div>'));
      });
      var best = members.slice().sort(function (a, b) { return (b.answers || 0) - (a.answers || 0); })[0];
      v.appendChild(el('<div class="ftpill">أكتر واحد جاوب صح: ' + esc(best.name) + ' (' + ar(best.answers || 0) + ')</div>'));
      v.appendChild(el('<div class="fthint">الأرقام من العدّادات المحلية على الجهاز. الحساب المنفصل لكل فرد موجود في «الوضع العائلي»، ومفيش مزامنة سحابية.</div>'));
    });
  }});

  /* ---------- حاسبة الزكاة ---------- */
  FEATURES.push({ key: 'zakat', title: 'حاسبة الزكاة — تفصيلية', sub: 'احسب زكاتك بالتفصيل', run: function () {
    fscreen('حاسبة الزكاة', function (v) {
      v.innerHTML = '';
      var saved = ftStore('zakat') || {};
      var F = [
        ['cash', 'كاش في البيت'], ['bank', 'رصيد البنك'], ['goldG', 'ذهب (جرام)'], ['silverG', 'فضة (جرام)'],
        ['trade', 'بضاعة للتجارة (قيمة)'], ['stocks', 'أسهم/صناديق (قيمة)'], ['owed', 'فلوس عند الناس'], ['debt', 'ديون عليك (حالة)']
      ];
      var inputs = {};
      v.appendChild(el('<div class="fthint">كل الخانات اختيارية والفاضي = صفر. الأسعار بتتكتب بإيدك (التطبيق أوفلاين).</div>'));
      F.forEach(function (f) {
        var row = el('<div style="display:flex;gap:8px;align-items:center;margin:6px 0"><span style="flex:1;font-size:14px">' + f[1] + '</span></div>');
        var inp = el('<input type="number" inputmode="decimal" value="' + (saved[f[0]] || '') + '" style="width:110px;padding:8px;border-radius:8px;border:1px solid #25d08c;background:#0f1a15;color:#7ee0b8" />');
        inputs[f[0]] = inp; row.appendChild(inp); v.appendChild(row);
      });
      var kar = el('<select style="padding:8px;border-radius:8px;background:#0f1a15;color:#7ee0b8;border:1px solid #25d08c;margin:6px 0"></select>');
      [24, 21, 18].forEach(function (k) { var o = document.createElement('option'); o.value = k; o.textContent = 'عيار ' + k; kar.appendChild(o); });
      kar.value = saved.karat || 24;
      v.appendChild(el('<div class="fthint">عيار الذهب</div>')); v.appendChild(kar);
      var gprice = el('<input type="number" placeholder="سعر جرام الذهب عيار ٢٤" value="' + (saved.gprice || '') + '" style="width:100%;padding:10px;border-radius:8px;border:1px solid #25d08c;background:#0f1a15;color:#7ee0b8;margin:6px 0" />');
      var sprice = el('<input type="number" placeholder="سعر جرام الفضة" value="' + (saved.sprice || '') + '" style="width:100%;padding:10px;border-radius:8px;border:1px solid #25d08c;background:#0f1a15;color:#7ee0b8;margin:6px 0" />');
      v.appendChild(gprice); v.appendChild(sprice);
      var cur = el('<input type="text" value="' + (saved.cur || 'جنيه مصري') + '" style="width:100%;padding:10px;border-radius:8px;border:1px solid #25d08c;background:#0f1a15;color:#7ee0b8;margin:6px 0" />');
      v.appendChild(el('<div class="fthint">العملة</div>')); v.appendChild(cur);
      var mode = saved.mode || 'min';
      var mb = el('<div style="display:flex;gap:6px;flex-wrap:wrap;margin:8px 0"></div>');
      [['min', 'الأقل من النصابين (المستحسن)'], ['gold', 'الذهب'], ['silver', 'الفضة']].forEach(function (m) {
        var p = el('<button class="ftpill" style="' + (mode === m[0] ? 'background:#25d08c;color:#04140c' : '') + '">' + m[1] + '</button>');
        p.onclick = function () { mode = m[0]; [].slice.call(mb.children).forEach(function (c) { c.style.background = ''; c.style.color = ''; }); p.style.background = '#25d08c'; p.style.color = '#04140c'; };
        mb.appendChild(p);
      });
      v.appendChild(mb);
      var out = el('<div></div>'); v.appendChild(out);
      var calc = el('<button class="ftbtn">احسب</button>');
      calc.onclick = function () {
        out.innerHTML = '';
        function num(x) { var n = parseFloat(String(x.value).replace(/[^\d.]/g, '')); if (isNaN(n)) return 0; if (n < 0) { out.appendChild(el('<div class="exp">فيه رقم سالب — شيل السالب.</div>')); return null; } return n; }
        var vals = {}, bad = false;
        F.forEach(function (f) { var n = num(inputs[f[0]]); if (n === null) bad = true; vals[f[0]] = n || 0; });
        if (bad) return;
        var gp = parseFloat(gprice.value) || 0, sp = parseFloat(sprice.value) || 0, k = parseInt(kar.value, 10) || 24;
        var goldVal = vals.goldG * (k / 24) * gp;
        var nisabGold = 85 * gp, nisabSilver = 595 * sp;
        var total = vals.cash + vals.bank + goldVal + vals.silverG * sp + vals.trade + vals.stocks + vals.owed - vals.debt;
        var nisab = mode === 'gold' ? nisabGold : mode === 'silver' ? nisabSilver : Math.min(nisabGold || nisabSilver, nisabSilver || nisabGold);
        if (!gp && !sp) { out.appendChild(el('<div class="exp">مفيش سعر ذهب ولا فضة — النصاب مش هيتحسب. اكتب سعر واحد على الأقل.</div>')); }
        var rows = [
          ['قيمة الذهب الخالص', goldVal], ['نصاب الذهب', nisabGold], ['نصاب الفضة', nisabSilver],
          ['إجمالي المال الزكوي', total], ['النصاب المختار', nisab]
        ];
        rows.forEach(function (r) { out.appendChild(el('<div class="ftrow"><div>' + r[0] + '</div><div class="c">' + ar(Math.round(r[1])) + '</div></div>')); });
        var reached = nisab > 0 && total >= nisab;
        out.appendChild(el('<div class="ftcard"><div class="q">' + (reached ? ar((total * 0.025).toFixed(2)) + ' ' + esc(cur.value) : 'مفيش زكاة، المال أقل من النصاب') + '</div><div class="exp">' + (reached ? 'الزكاة = الإجمالي × ٢٫٥٪' : 'ما بلغش النصاب') + '</div></div>'));
        out.appendChild(el('<div class="fthint">الزكاة واجبة بعد مرور سنة قمرية (حول) على المال اللي بلغ النصاب. دي حسبة تقريبية للحالات العادية؛ الحلي والأسهم والديون المعقدة اسأل فيها أهل العلم.</div>'));
        var saveB = el('<button class="ftbtn ghost">احفظ الحساب</button>');
        saveB.onclick = function () {
          var rec = { d: new Date().toISOString().slice(0, 10), total: Math.round(total), zakat: reached ? Math.round(total * 0.025) : 0 };
          var all = ftStore('zakat.log') || []; all.unshift(rec); ftStore('zakat.log', all.slice(0, 50));
          var keep = {}; F.forEach(function (f) { keep[f[0]] = inputs[f[0]].value; });
          keep.gprice = gprice.value; keep.sprice = sprice.value; keep.karat = k; keep.mode = mode; keep.cur = cur.value;
          ftStore('zakat', keep);
          out.appendChild(el('<div class="exp">اتحفظ ✔</div>'));
        };
        var rem = el('<button class="ftbtn ghost">تذكير بالحول (٣٥٤ يوم)</button>');
        rem.onclick = function () {
          try { if (window.Noor && Noor.schedule) { var at = new Date(Date.now() + 354 * 86400000); Noor.schedule('hawl', String(at.getTime()), 'فات سنة على مالك — راجع زكاتك'); out.appendChild(el('<div class="exp">متجدول ✔</div>')); } else out.appendChild(el('<div class="exp">محتاج إذن الإشعارات.</div>')); } catch (e) {}
        };
        out.appendChild(saveB); out.appendChild(rem);
      };
      v.appendChild(calc);
      var log = ftStore('zakat.log') || [];
      if (log.length) { v.appendChild(el('<div class="fthint">آخر الحسابات:</div>')); log.slice(0, 5).forEach(function (r) { v.appendChild(el('<div class="ftrow"><div>' + esc(r.d) + '</div><div class="c">' + ar(r.zakat) + '</div></div>')); }); }
    });
  }});

  /* ---------- الكتب يوم القيامة ---------- */
  FEATURES.push({ key: 'books', title: 'الكتب يوم القيامة', sub: 'اليمين والشمال ووراء الظهر', run: function () {
    fscreen('الكتب يوم القيامة', function (v) {
      ready(function (b) {
        v.innerHTML = '';
        var PM = (W.SECMETA && W.SECMETA.p) || [];
        var secs = PM.filter(function (x) { return /كتاب|اليمين|الشمال|الظهر|الحساب/.test(String(x[1])); });
        if (!secs.length) { v.appendChild(el('<div class="fthint">مفيش محتوى للبند ده لسه.</div>')); return; }
        var bySec = {};
        (b || []).forEach(function (c) { var s = (c.sec || [])[0]; if (s) (bySec[s] = bySec[s] || []).push(c); });
        secs.forEach(function (x) {
          var row = el('<div class="ftrow"><div>' + esc(x[1]) + '</div><div class="c">' + ar(x[2]) + ' كارت</div></div>');
          row.onclick = function () {
            fscreen(x[1], function (v2) {
              var cards = bySec[x[0]] || [];
              if (!cards.length) { v2.appendChild(el('<div class="fthint">القسم فاضي.</div>')); return; }
              cards.forEach(function (c) {
                var box = el('<div class="ftcard" style="cursor:pointer"><div class="ftq">' + esc(c.q) + '</div><div class="fta" style="display:none">' + esc(c.a) + '</div></div>');
                box.onclick = function () { var a2 = box.querySelector('.fta'); a2.style.display = a2.style.display === 'none' ? 'block' : 'none'; };
                v2.appendChild(box);
              });
              v2.appendChild(el('<div class="fthint">دوس على الكارت يقلب ويوري الإجابة.</div>'));
            });
          };
          v.appendChild(row);
        });
      });
    });
  }});

  /* ---------- تنبيهات العيلة (محلي) ---------- */
  FEATURES.push({ key: 'familyalert', title: 'تنبيهات العيلة', sub: 'مين قرا إيه ومين جاوب', run: function () {
    fscreen('تنبيهات العيلة', function (v) {
      v.innerHTML = '';
      var fam = ftStore('family') || { kids: [] };
      var role = ftStore('family.role') || '';
      if (!role) {
        v.appendChild(el('<div class="fthint">انت مين في العيلة؟</div>'));
        [['parent', 'أنا أب/أم'], ['child', 'أنا ابن/بنت']].forEach(function (r) {
          var b = el('<button class="ftbtn" style="width:100%;margin:6px 0">' + r[1] + '</button>');
          b.onclick = function () { ftStore('family.role', r[0]); fclose(); window.__FT_OPEN('familyalert'); };
          v.appendChild(b);
        });
        return;
      }
      if (role === 'parent') {
        v.appendChild(el('<div class="fthint">' + ar(fam.kids.length) + ' فرد. لكل فرد مفتاحين: قراءة وأسئلة.</div>'));
        fam.kids.forEach(function (k, i) {
          var row = el('<div class="ftcard"><div class="ftq">' + esc(k.name) + '</div><div class="exp">قرا ' + ar(k.read || 0) + ' · جاوب ' + ar(k.answers || 0) + '</div></div>');
          ['قراءة', 'أسئلة'].forEach(function (t) {
            var b = el('<button class="ftbtn ghost">' + t + ': ' + (k['t_' + t] ? 'شغال' : 'مقفول') + '</button>');
            b.onclick = function () { k['t_' + t] = !k['t_' + t]; ftStore('family', fam); fclose(); window.__FT_OPEN('familyalert'); };
            row.appendChild(b);
          });
          v.appendChild(row);
        });
        var code = ftStore('family.code') || ('FAM' + Math.floor(1000 + Math.random() * 9000));
        ftStore('family.code', code);
        v.appendChild(el('<div class="ftpill">كود العيلة: ' + esc(code) + '</div>'));
      } else {
        v.appendChild(el('<div class="ftcard"><div class="q">اللي هيتبعت لأهلك</div><div class="a">عدد الكروت اللي قريتها وعدد الأسئلة اللي جاوبتها صح — مفيش نصاياه ولا تفاصيل خاصة.</div></div>'));
        var ok = el('<button class="ftbtn">موافق على الإرسال</button>');
        ok.onclick = function () { ftStore('family.consent', true); v.appendChild(el('<div class="exp">اتسجل موافقتك ✔</div>')); };
        v.appendChild(ok);
      }
      v.appendChild(el('<div class="fthint">التبليغ بين الأجهزة محتاج سيرفر. هنا كل حاجة محلية على الجهاز ده: الأرقام والموافقة والمفاتيح.</div>'));
    });
  }});

  /* ---------- قسم «أسئلة» منفصل ---------- */
  FEATURES.push({ key: 'qsbank', title: 'قسم الأسئلة', sub: 'كل الأسئلة في مكان واحد', run: function () {
    fscreen('قسم الأسئلة', function (v) {
      ready(function (b) {
        v.innerHTML = '';
        var qs = (b || []).filter(function (c) { return /\؟\s*$/.test(String(c.q || '').trim()); });
        if (!qs.length) { v.appendChild(el('<div class="fthint">مفيش أسئلة في المحتوى.</div>')); return; }
        var bySec = {};
        qs.forEach(function (c) { var s = (c.sec || [0, 'من غير قسم']); var k = s[1] || 'من غير قسم'; (bySec[k] = bySec[k] || []).push(c); });
        var keys = Object.keys(bySec).sort(function (x, y) { return bySec[y].length - bySec[x].length; });
        v.appendChild(el('<div class="fthint">' + ar(qs.length) + ' سؤال في ' + ar(keys.length) + ' قسم. القسم ده بيعرض الأسئلة بس، منفصل عن أقسام القراية.</div>'));
        var inp = el('<input type="search" placeholder="دوّر في الأسئلة…" style="width:100%;padding:10px;border-radius:10px;border:1px solid #25d08c;background:#0f1a15;color:#7ee0b8;margin-bottom:8px" />');
        v.appendChild(inp);
        var list = el('<div></div>'); v.appendChild(list);
        function draw(q) {
          list.innerHTML = '';
          var pool = qs;
          if (q && q.length >= 2) pool = qs.filter(function (c) { return String(c.q + ' ' + c.a).indexOf(q) >= 0; });
          var by = {};
          pool.forEach(function (c) { var k = ((c.sec || [0, 'من غير قسم'])[1]) || 'من غير قسم'; (by[k] = by[k] || []).push(c); });
          Object.keys(by).forEach(function (k) {
            var row = el('<div class="ftrow"><div>' + esc(k) + '</div><div class="c">' + ar(by[k].length) + ' سؤال</div></div>');
            row.onclick = function () {
              fscreen(k, function (v2) {
                by[k].slice(0, 150).forEach(function (c) {
                  var box = el('<div class="ftcard"><div class="ftq">' + esc(c.q) + '</div><div class="fta" style="display:none">' + esc(c.a) + '</div>' + (c.src ? '<div class="ftsec">' + esc(c.src) + '</div>' : '') + '</div>');
                  box.onclick = function () { var a = box.querySelector('.fta'); a.style.display = a.style.display === 'none' ? 'block' : 'none'; };
                  v2.appendChild(box);
                });
              });
            };
            list.appendChild(row);
          });
          if (!Object.keys(by).length) list.appendChild(el('<div class="fthint">مفيش نتيجة.</div>'));
        }
        inp.oninput = function () { draw(inp.value.trim()); };
        draw('');
      });
    });
  }});

  /* ---------- مراجعة مرتّبة برقم ---------- */
  FEATURES.push({ key: 'orderedreview', title: 'مراجعة مرتّبة', sub: 'بالترتيب وبرقم ظاهر', run: function () {
    fscreen('مراجعة مرتّبة', function (v) {
      ready(function (b) {
        v.innerHTML = '';
        var list = (b || []).filter(function (c) { return c.q && c.a; });
        if (!list.length) { v.appendChild(el('<div class="fthint">مفيش محتوى.</div>')); return; }
        var pos = ftStore('ordered.pos') || 0;
        if (pos >= list.length) pos = 0;
        function draw() {
          v.innerHTML = '';
          var c = list[pos];
          v.appendChild(el('<div class="ftpill">' + ar(pos + 1) + ' من ' + ar(list.length) + '</div>'));
          v.appendChild(el('<div class="ftcard"><div class="ftsec">رقم ' + ar(pos + 1) + '</div><div class="ftq">' + esc(c.q) + '</div><div class="fta">' + esc(c.a) + '</div>' + (c.src ? '<div class="ftsec">' + esc(c.src) + '</div>' : '') + '</div>'));
          var row = el('<div style="display:flex;gap:6px;flex-wrap:wrap"></div>');
          var prev = el('<button class="ftbtn ghost">السابق</button>');
          prev.onclick = function () { pos = (pos - 1 + list.length) % list.length; ftStore('ordered.pos', pos); draw(); };
          var next = el('<button class="ftbtn">التالي</button>');
          next.onclick = function () { pos = (pos + 1) % list.length; ftStore('ordered.pos', pos); draw(); };
          var jump = el('<button class="ftbtn ghost">انتقل إلى رقم</button>');
          jump.onclick = function () { try { var n = parseInt(prompt('رقم العنصر (١ إلى ' + list.length + ')'), 10); if (n >= 1 && n <= list.length) { pos = n - 1; ftStore('ordered.pos', pos); draw(); } } catch (e) {} };
          row.appendChild(prev); row.appendChild(next); row.appendChild(jump);
          v.appendChild(row);
          v.appendChild(el('<div class="fthint">الترتيب زي ما هو في المحتوى — مفيش ترتيب أبجدي. الموضع بيتحفظ لو قفلت.</div>'));
        }
        draw();
      });
    });
  }});

  /* ---------- ٤٢٨ واجهة الأذان ---------- */
  FEATURES.push({ key: 'adhanui', title: 'الأذان', sub: 'أذان في وقته وإشعار لكل صلاة', run: function () {
    fscreen('الأذان', function (v) {
      v.innerHTML = '';
      var cfg = ftStore('adhan') || { on: false, vib: true, which: 'adhan.mp3' };
      var NAMES = ['الفجر', 'الظهر', 'العصر', 'المغرب', 'العشاء'];
      v.appendChild(el('<div class="fthint">الأذان بيشتغل من ملف صوتي جوه التطبيق (أوفلاين) في وقت كل صلاة، ومعاه إشعار.</div>'));
      var t = el('<div class="ftrow"><div>الأذان شغّال</div><div class="c">' + (cfg.on ? 'أيوه ✔' : 'لأ') + '</div></div>');
      t.onclick = function () { cfg.on = !cfg.on; ftStore('adhan', cfg); fclose(); window.__FT_OPEN('adhanui'); };
      v.appendChild(t);
      var vb = el('<div class="ftrow"><div>اهتزاز مع الأذان</div><div class="c">' + (cfg.vib ? 'أيوه' : 'لأ') + '</div></div>');
      vb.onclick = function () { cfg.vib = !cfg.vib; ftStore('adhan', cfg); fclose(); window.__FT_OPEN('adhanui'); };
      v.appendChild(vb);
      var MU = [['adhan.mp3', 'الأذان الكامل (الملف الموجود في التطبيق)']];
      v.appendChild(el('<div class="fthint">المؤذن:</div>'));
      MU.forEach(function (m) {
        var r = el('<div class="ftrow"><div>' + m[1] + '</div><div class="c">' + (cfg.which === m[0] ? 'مختار ✔' : 'اختار') + '</div></div>');
        r.onclick = function () { cfg.which = m[0]; ftStore('adhan', cfg); fclose(); window.__FT_OPEN('adhanui'); };
        v.appendChild(r);
      });
      v.appendChild(el('<div class="fthint">فيه ملف أذان واحد في التطبيق دلوقتي، فمفيش اختيار بين مؤذنين. لو حابب أصوات تانية لازم تتضاف كملفات صوت.</div>'));
      var test = el('<button class="ftbtn">اختبار الصوت</button>');
      var msg = el('<div class="exp"></div>');
      test.onclick = function () {
        try { var a = new Audio('assets/adhan.mp3'); a.play(); msg.textContent = 'بيشتغل ✔'; } catch (e) { msg.textContent = 'الصوت مش متاح.'; }
      };
      v.appendChild(test); v.appendChild(msg);
      var sched = el('<button class="ftbtn ghost">جدول الأذان لكل صلاة</button>');
      sched.onclick = function () {
        var ok = 0;
        try {
          if (window.Noor && Noor.schedule) {
            NAMES.forEach(function (n, i) {
              var at = new Date(); at.setHours(5 + i * 3, 0, 0, 0);
              if (at.getTime() < Date.now()) at.setDate(at.getDate() + 1);
              Noor.schedule('adhan' + i, String(at.getTime()), 'حان وقت ' + n);
              ok++;
            });
          }
        } catch (e) {}
        msg.textContent = ok ? 'اتجدول ' + ar(ok) + ' صلاة ✔ (المواعيد مبدئية — بتتظبط من شاشة الصلاة)' : 'محتاج إذن الإشعارات.';
      };
      v.appendChild(sched);
    });
  }});

  /* ---------- ٤٢٩ عداد الصلاة على النبي ---------- */
  FEATURES.push({ key: 'salawat', title: 'عداد الصلاة على النبي', sub: 'وهدف يومي', run: function () {
    fscreen('عداد الصلاة على النبي', function (v) {
      v.innerHTML = '';
      var today = new Date().toISOString().slice(0, 10);
      var log = ftStore('salawat.log') || {};
      var goal = ftStore('salawat.goal') || 100;
      var n = log[today] || 0;
      v.appendChild(el('<div class="ftcard" style="text-align:center"><div class="ftq" style="font-size:24px">اللهم صلّ وسلّم على نبينا محمد</div><div class="fta" style="font-size:38px">' + ar(n) + ' / ' + ar(goal) + '</div></div>'));
      var bar = el('<div style="height:12px;background:#0f1a15;border-radius:8px;overflow:hidden;margin:8px 0"><div style="height:100%;width:' + Math.min(100, Math.round(n / Math.max(1, goal) * 100)) + '%;background:#25d08c"></div></div>');
      v.appendChild(bar);
      var b = el('<button class="ftbtn" style="width:100%;padding:28px;font-size:22px">صلّي على النبي</button>');
      b.onclick = function () {
        log[today] = (log[today] || 0) + 1; ftStore('salawat.log', log);
        n = log[today];
        v.querySelector('.fta').textContent = ar(n) + ' / ' + ar(goal);
        bar.firstChild.style.width = Math.min(100, Math.round(n / Math.max(1, goal) * 100)) + '%';
        if (n === goal) b.textContent = 'وصلت هدفك النهاردة ✔';
      };
      v.appendChild(b);
      var g = el('<div class="ftrow"><div>الهدف اليومي</div><div class="c">' + ar(goal) + '</div></div>');
      g.onclick = function () { goal = goal >= 500 ? 10 : goal + 10; ftStore('salawat.goal', goal); fclose(); window.__FT_OPEN('salawat'); };
      v.appendChild(g);
    });
  }});

  /* ---------- ٤٣٠ أذكار بعد كل صلاة ---------- */
  FEATURES.push({ key: 'postprayer', title: 'أذكار بعد الصلاة', sub: 'تظهر في وقتها', run: function () {
    fscreen('أذكار بعد الصلاة', function (v) {
      ready(function (b) {
        v.innerHTML = '';
        var NAMES = ['الفجر', 'الظهر', 'العصر', 'المغرب', 'العشاء'];
        v.appendChild(el('<div class="fthint">اختار الصلاة اللي خلصتها وهتطلع أذكارها بالترتيب.</div>'));
        NAMES.forEach(function (n) {
          var r = el('<div class="ftrow"><div>' + n + '</div><div class="c">افتح</div></div>');
          r.onclick = function () {
            fscreen('أذكار ' + n, function (v2) {
              var cards = (b || []).filter(function (c) { var t = String((c.sec || [])[1] || '') + ' ' + String(c.topic || ''); return /بعد الصلاة|أذكار/.test(t); }).slice(0, 12);
              if (!cards.length) { v2.appendChild(el('<div class="fthint">مفيش أذكار بعد الصلاة في المحتوى.</div>')); return; }
              cards.forEach(function (c) { v2.appendChild(el(cardHTML(c))); });
            });
          };
          v.appendChild(r);
        });
        var auto = el('<button class="ftbtn ghost">فعّل الإظهار التلقائي بعد كل صلاة</button>');
        auto.onclick = function () { ftStore('postprayer.auto', true); v.appendChild(el('<div class="exp">مفعّل ✔ — هيفتح بعد كل صلاة لما تعلّم إنك صليت من «صلواتي».</div>')); };
        v.appendChild(auto);
      });
    });
  }});

  /* ---------- ٤٣١ إشعارات الأذكار ---------- */
  FEATURES.push({ key: 'adhkarnotif', title: 'إشعارات الأذكار', sub: 'صباح ومساء ونوم', run: function (v0) {
    fscreen('إشعارات الأذكار', function (v) {
      v.innerHTML = '';
      var cfg = ftStore('adhkar.notif') || { morning: 7, evening: 18, sleep: 22, on: true };
      function row(label, key) {
        var r = el('<div class="ftrow"><div>' + label + '</div><div class="c">' + ar(cfg[key]) + ':00</div></div>');
        r.onclick = function () { cfg[key] = (cfg[key] + 1) % 24; ftStore('adhkar.notif', cfg); fclose(); window.__FT_OPEN('adhkarnotif'); };
        return r;
      }
      var on = el('<div class="ftrow"><div>الإشعارات</div><div class="c">' + (cfg.on ? 'شغالة ✔' : 'مقفولة') + '</div></div>');
      on.onclick = function () { cfg.on = !cfg.on; ftStore('adhkar.notif', cfg); fclose(); window.__FT_OPEN('adhkarnotif'); };
      v.appendChild(on);
      v.appendChild(row('أذكار الصباح', 'morning'));
      v.appendChild(row('أذكار المساء', 'evening'));
      v.appendChild(row('أذكار النوم', 'sleep'));
      var s = el('<button class="ftbtn">احفظ وجدول</button>');
      var msg = el('<div class="exp"></div>');
      s.onclick = function () {
        var ok = 0;
        try {
          if (window.Noor && Noor.schedule && cfg.on) {
            [['morning', 'أذكار الصباح'], ['evening', 'أذكار المساء'], ['sleep', 'أذكار النوم']].forEach(function (x) {
              var at = new Date(); at.setHours(cfg[x[0]], 0, 0, 0); if (at.getTime() < Date.now()) at.setDate(at.getDate() + 1);
              Noor.schedule('adhkar-' + x[0], String(at.getTime()), x[1]); ok++;
            });
          }
        } catch (e) {}
        msg.textContent = ok ? 'متجدول ✔' : 'محتاج إذن الإشعارات.';
      };
      v.appendChild(s); v.appendChild(msg);
    });
  }});

  /* ---------- ٤٣٢ لوحة يومية وتحديات ---------- */
  FEATURES.push({ key: 'dashboard', title: 'لوحتي اليومية', sub: 'تحديات وخريطة إنجاز', run: function () {
    fscreen('لوحتي اليومية', function (v) {
      v.innerHTML = '';
      var today = new Date().toISOString().slice(0, 10);
      var wird = (ftStore('wird.log') || {})[today] || 0;
      var sal = (ftStore('salawat.log') || {})[today] || 0;
      var seen = (ftStore('cards.seen') || {}).__n || {};
      var read = 0; Object.keys(seen).forEach(function (k) { read += seen[k] || 0; });
      var days = ftStore('dash.days') || {};
      days[today] = { wird: wird, salawat: sal, read: read }; ftStore('dash.days', days);
      v.appendChild(el('<div class="ftcard"><div class="q">النهاردة</div><div class="a">ورد ' + ar(wird) + ' · صلاة على النبي ' + ar(sal) + ' · كروت ' + ar(read) + '</div></div>'));
      var CH = [
        ['اقرا ١٠ كروت', read >= 10], ['صلّي على النبي ١٠٠ مرة', sal >= 100],
        ['سبّح ٣٣ مرة', (ftStore('tasbih') || {}).n >= 33], ['اقرا وردك', wird >= 1]
      ];
      v.appendChild(el('<div class="ftcard"><div class="q">تحديات الأسبوع</div></div>'));
      CH.forEach(function (c) { v.appendChild(el('<div class="ftrow"><div>' + c[0] + '</div><div class="c">' + (c[1] ? 'خلص ✔' : 'لسه') + '</div></div>')); });
      var wk = 0, d = new Date();
      for (var i = 0; i < 7; i++) { var k = d.toISOString().slice(0, 10); if (days[k] && (days[k].wird || days[k].read)) wk++; d.setDate(d.getDate() - 1); }
      var grid = el('<div style="display:grid;grid-template-columns:repeat(7,1fr);gap:4px;margin:10px 0"></div>');
      for (var j = 0; j < 7; j++) {
        var dd = new Date(); dd.setDate(dd.getDate() - (6 - j));
        var kk = dd.toISOString().slice(0, 10);
        var on = days[kk] && (days[kk].wird || days[kk].read);
        grid.appendChild(el('<div class="ftcard" style="padding:10px;text-align:center;min-height:0' + (on ? ';background:#25d08c;color:#04140c' : '') + '">' + ar(dd.getDate()) + '</div>'));
      }
      v.appendChild(el('<div class="fthint">خريطة إنجاز آخر ٧ أيام:</div>'));
      v.appendChild(grid);
      var prev = ftStore('dash.prev') || null;
      if (prev) v.appendChild(el('<div class="ftpill">مقارنة بنفسك: كان ' + ar(prev) + ' كارت · بقى ' + ar(read) + ' (' + (read >= prev ? '+' : '') + ar(read - prev) + ')</div>'));
      else { ftStore('dash.prev', read); v.appendChild(el('<div class="ftpill">أول مرة — المقارنة هتبدأ من بكرة</div>')); }
    });
  }});

  /* ---------- ٣٥٤ التقرير الأسبوعي ---------- */
  FEATURES.push({ key: 'weekly', title: 'تقريري الأسبوعي', sub: 'كل جمعة', run: function (v0) {
    fscreen('تقريري الأسبوعي', function (v) {
      v.innerHTML = '';
      var days = ftStore('dash.days') || {};
      var seen = (ftStore('cards.seen') || {}).__n || {};
      var read = 0; Object.keys(seen).forEach(function (k) { read += seen[k] || 0; });
      var wrong = wrongList().length;
      var sal = ftStore('salawat.log') || {}, wird = ftStore('wird.log') || {};
      var week = [], d = new Date();
      for (var i = 0; i < 7; i++) { var k = d.toISOString().slice(0, 10); week.push(k); d.setDate(d.getDate() - 1); }
      var activeDays = week.filter(function (k) { return days[k] && (days[k].read || days[k].wird); }).length;
      var salWeek = 0, wirdWeek = 0;
      week.forEach(function (k) { salWeek += sal[k] || 0; wirdWeek += wird[k] || 0; });
      v.appendChild(el('<div class="ftcard"><div class="q">آخر ٧ أيام</div><div class="a">' + ar(activeDays) + ' يوم نشاط · ' + ar(wirdWeek) + ' ورد · ' + ar(salWeek) + ' صلاة على النبي</div></div>'));
      v.appendChild(el('<div class="ftcard"><div class="q">' + ar(read) + '</div><div class="a">إجمالي الكروت اللي قريتها</div></div>'));
      v.appendChild(el('<div class="ftcard"><div class="q">' + ar(wrong) + '</div><div class="a">كارت محتاج مراجعة</div></div>'));
      v.appendChild(el('<div class="fthint">التقرير بيتولد من العدّادات المحلية. التذكير بيجيلك يوم الجمعة لو فعّلته.</div>'));
      var b = el('<button class="ftbtn">نبّهني كل جمعة ٩ الصبح</button>');
      var msg = el('<div class="exp"></div>');
      b.onclick = function () {
        var ok = false;
        try {
          if (window.Noor && Noor.schedule) {
            var at = new Date(); var add = (5 - at.getDay() + 7) % 7 || 7; at.setDate(at.getDate() + add); at.setHours(9, 0, 0, 0);
            Noor.schedule('weekly', String(at.getTime()), 'تقريرك الأسبوعي جاهز'); ok = true;
          }
        } catch (e) {}
        msg.textContent = ok ? 'متجدول ✔' : 'محتاج إذن الإشعارات.';
      };
      v.appendChild(b); v.appendChild(msg);
      var sh = el('<button class="ftbtn ghost">شارك التقرير كنص</button>');
      sh.onclick = function () {
        var t = 'تقريري الأسبوعي — ' + ar(activeDays) + ' يوم نشاط، ' + ar(wirdWeek) + ' ورد، ' + ar(salWeek) + ' صلاة على النبي، ' + ar(read) + ' كارت.';
        if (navigator.share) navigator.share({ text: t }).catch(function () { });
        else { try { var ta = document.createElement('textarea'); ta.value = t; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta); v.appendChild(el('<div class="exp">اتنسخ ✔</div>')); } catch (e) {} }
      };
      v.appendChild(sh);
    });
  }});

  /* ---------- بند ٥٠: قصص مصورة بلوحات SVG ---------- */
  FEATURES.push({ key: 'panels', title: 'قصص مصورة', sub: 'لوحات مرسومة صفحة صفحة', run: function () {
    fscreen('قصص مصورة', function (v) {
      ready(function (b) {
        var map = {};
        if (Array.isArray(W.PANELS_INDEX) && W.PANELS_INDEX.length) {
          W.PANELS_INDEX.forEach(function (g) {
            (g.pages || []).forEach(function (pg) {
              var st = String(g.id || '').replace(/^p/, '');
              (map[st] = map[st] || { pages: [], title: g.title || '' }), map[st].pages.push({ n: pg.n, f: pg.f, t: g.title || '' });
            });
          });
        }
        if (!Object.keys(map).length) (b || []).forEach(function (c) {
          var m = /panels\/(p(\d+)-(\d+))\.svg/i.exec(String(c.body || c.a || ''));
          if (!m) return;
          var st = m[2];
          (map[st] = map[st] || { pages: [], title: '' }), map[st].pages.push({ n: +m[3], f: m[1], t: c.title || c.q || '' });
        });
        var keys = Object.keys(map).sort();
        v.innerHTML = '';
        if (!keys.length) { v.appendChild(el('<div class="fthint">مفيش لوحات في المحتوى الحالي.</div>')); return; }
        function list() {
          v.innerHTML = '';
          keys.forEach(function (k) {
            var g = map[k]; g.pages.sort(function (x, y) { return x.n - y.n; });
            var row = el('<div class="ftrow"><div>' + esc(g.pages[0].t || ('قصة ' + k)) + '</div><div class="c">' + ar(g.pages.length) + ' لوحة</div></div>');
            row.onclick = function () { show(k, 0); };
            v.appendChild(row);
          });
        }
        function show(k, i) {
          var g = map[k]; g.pages.sort(function (x, y) { return x.n - y.n; });
          v.innerHTML = '';
          var img = el('<img style="width:100%;border-radius:14px;background:#fff" src="panels/' + g.pages[i].f + '.svg" alt="">');
          v.appendChild(img);
          v.appendChild(el('<div class="fthint">لوحة ' + ar(i + 1) + ' من ' + ar(g.pages.length) + '</div>'));
          var cap = g.pages[i].t;
          if (cap) v.appendChild(el('<div class="ftcard"><div class="a">' + esc(cap) + '</div></div>'));
          var bar = el('<div style="display:flex;gap:8px;margin:8px 0"></div>');
          var pv = el('<button class="ftbtn ghost">السابق</button>'), nx = el('<button class="ftbtn">التالي</button>');
          pv.onclick = function () { if (i > 0) show(k, i - 1); };
          nx.onclick = function () { if (i < g.pages.length - 1) show(k, i + 1); else list(); };
          bar.appendChild(pv); bar.appendChild(nx);
          v.appendChild(bar);
        }
        list();
      });
    });
  }});

  /* ---------- صوت واهتزاز لكل نوع إشعار ---------- */
  FEATURES.push({ key: 'notifsound', title: 'صوت كل إشعار', sub: 'نغمة واهتزاز لكل نوع', run: function () {
    fscreen('صوت كل إشعار', function (v) {
      var TYPES = [['adhan', 'الأذان'], ['morning', 'أذكار الصباح'], ['evening', 'أذكار المساء'], ['sleep', 'أذكار النوم'], ['postprayer', 'أذكار بعد الصلاة'], ['salawat', 'الصلاة على النبي'], ['wird', 'ورد القرآن'], ['weekly', 'تقرير الأسبوع'], ['duel', 'تحدي صاحبك'], ['general', 'تنبيه عام']];
      var VAR = [['a', 'نغمة ١'], ['b', 'نغمة ٢'], ['c', 'نغمة ٣']];
      var VIB = [[0, 'بدون'], [1, 'قصير'], [2, 'مزدوج'], [3, 'طويل']];
      var MEL = { adhan: [[392, 420], [392, 240], [523, 420], [440, 300], [392, 620]], morning: [[523, 180], [659, 180], [784, 280]], evening: [[659, 180], [523, 180], [440, 280]], sleep: [[392, 280], [330, 320], [262, 460]], postprayer: [[880, 150], [1174, 240]], salawat: [[440, 240], [554, 340]], wird: [[392, 170], [494, 170], [587, 250]], weekly: [[659, 150], [784, 150], [1046, 210]], duel: [[523, 95], [659, 95], [784, 95], [1046, 170]], general: [[659, 160], [880, 240]] };
      var TR = { a: [1, 1], b: [1.26, 0.85], c: [0.84, 1.35] };
      var ctx = null;
      function play(type, variant) {
        try {
          if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
          if (ctx.state === 'suspended') ctx.resume();
          var t = ctx.currentTime, tr = TR[variant] || TR.a;
          MEL[type].forEach(function (nt) {
            var f = nt[0] * tr[0], d = nt[1] * tr[1] / 1000;
            var o = ctx.createOscillator(), g = ctx.createGain();
            o.type = 'sine'; o.frequency.value = f;
            g.gain.setValueAtTime(0.0001, t);
            g.gain.exponentialRampToValueAtTime(0.22, t + 0.015);
            g.gain.exponentialRampToValueAtTime(0.0001, t + d);
            o.connect(g); g.connect(ctx.destination);
            o.start(t); o.stop(t + d + 0.02); t += d;
          });
        } catch (e) { }
      }
      function draw() {
        v.innerHTML = '';
        v.appendChild(el('<div class="fthint">كل نوع إشعار له نغمته واهتزازه، والأصوات جوه التطبيق وبتشتغل من غير نت.</div>'));
        TYPES.forEach(function (t) {
          var snd = ftStore('snd.' + t[0]) || 'a', vib = ftStore('vib.' + t[0]);
          vib = (vib === undefined || vib === null) ? 2 : vib;
          var card = el('<div class="ftcard"><div class="q">' + esc(t[1]) + '</div></div>');
          var r1 = el('<div style="display:flex;gap:6px;flex-wrap:wrap;margin:6px 0"></div>');
          VAR.forEach(function (x) {
            var p = el('<button class="ftpill' + (snd === x[0] ? ' on' : '') + '">' + x[1] + '</button>');
            p.onclick = function () { ftStore('snd.' + t[0], x[0]); save(t[0], x[0], vib); play(t[0], x[0]); draw(); };
            r1.appendChild(p);
          });
          card.appendChild(r1);
          var r2 = el('<div style="display:flex;gap:6px;flex-wrap:wrap"></div>');
          VIB.forEach(function (x) {
            var p = el('<button class="ftpill' + (+vib === x[0] ? ' on' : '') + '">اهتزاز ' + x[1] + '</button>');
            p.onclick = function () { ftStore('vib.' + t[0], x[0]); save(t[0], snd, x[0]); draw(); };
            r2.appendChild(p);
          });
          card.appendChild(r2);
          var tb = el('<div style="display:flex;gap:6px;margin-top:8px"></div>');
          var pl = el('<button class="ftbtn ghost">اسمع</button>'), ts = el('<button class="ftbtn">إشعار تجربة</button>');
          pl.onclick = function () { play(t[0], snd); };
          ts.onclick = function () { try { if (window.Noor && Noor.testNotif) Noor.testNotif(t[0]); } catch (e) { } play(t[0], snd); };
          tb.appendChild(pl); tb.appendChild(ts);
          card.appendChild(tb);
          v.appendChild(card);
        });
      }
      function save(type, variant, vib) { try { if (window.Noor && Noor.notif) Noor.notif(type, variant, +vib); } catch (e) { } }
      draw();
    });
  }});

  /* ---------- بند ٩٠: صور الوضوء والصلاة ---------- */
  FEATURES.push({ key: 'wudupics', title: 'صور الوضوء والصلاة', sub: '١٣ لوحة توضيحية', run: function () {
    fscreen('صور الوضوء والصلاة', function (v) {
      var NAMES = [['w01', 'غسل الكفين ثلاثاً'], ['w02', 'المضمضة ثلاثاً'], ['w03', 'الاستنشاق ثلاثاً'], ['w04', 'غسل الوجه'], ['w05', 'غسل اليدين إلى المرفقين'], ['w06', 'مسح الرأس والأذنين'], ['w07', 'غسل الرجلين إلى الكعبين'], ['w08', 'القيام وتكبيرة الإحرام'], ['w09', 'الركوع'], ['w10', 'الرفع من الركوع'], ['w11', 'السجود'], ['w12', 'الجلوس بين السجدتين والتشهد'], ['w13', 'التسليم']];
      var i = 0;
      function draw() {
        v.innerHTML = '';
        v.appendChild(el('<img style="width:100%;border-radius:14px;background:#fff" src="panels/' + NAMES[i][0] + '.svg" alt="">'));
        v.appendChild(el('<div class="ftcard"><div class="q">' + esc(NAMES[i][1]) + '</div><div class="a">لوحة ' + ar(i + 1) + ' من ' + ar(NAMES.length) + '</div></div>'));
        var bar = el('<div style="display:flex;gap:8px;margin:8px 0"></div>');
        var pv = el('<button class="ftbtn ghost">السابق</button>'), nx = el('<button class="ftbtn">التالي</button>');
        pv.onclick = function () { if (i > 0) { i--; draw(); } };
        nx.onclick = function () { if (i < NAMES.length - 1) { i++; draw(); } };
        bar.appendChild(pv); bar.appendChild(nx); v.appendChild(bar);
        var grid = el('<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px"></div>');
        NAMES.forEach(function (n, k) {
          var b = el('<button class="ftpill' + (k === i ? ' on' : '') + '">' + ar(k + 1) + '</button>');
          b.onclick = function () { i = k; draw(); };
          grid.appendChild(b);
        });
        v.appendChild(grid);
      }
      draw();
    });
  }});

  /* ---------- بند ٢١٠: تكبير الخط بصباعين ---------- */
  (function () {
    function dist(t) { return Math.sqrt(Math.pow(t[0].clientX - t[1].clientX, 2) + Math.pow(t[0].clientY - t[1].clientY, 2)); }
    var d0 = 0, base = 100;
    function apply(pct) { pct = Math.max(80, Math.min(220, Math.round(pct))); document.documentElement.style.fontSize = pct + '%'; ftStore('zoom', pct); }
    try { var sv = ftStore('zoom'); if (sv) apply(sv); } catch (e) { }
    document.addEventListener('touchstart', function (e) { if (e.touches && e.touches.length === 2) { d0 = dist(e.touches); base = ftStore('zoom') || 100; } }, { passive: true });
    document.addEventListener('touchmove', function (e) { if (d0 && e.touches && e.touches.length === 2) { apply(base * dist(e.touches) / d0); } }, { passive: true });
    document.addEventListener('touchend', function () { d0 = 0; }, { passive: true });
  })();

  FEATURES.push({ key: 'zoompinch', title: 'تكبير الخط بصباعين', sub: 'كبّر وصغّر براحتك', run: function () {
    fscreen('تكبير الخط بصباعين', function (v) {
      function draw() {
        var z = ftStore('zoom') || 100;
        v.innerHTML = '';
        v.appendChild(el('<div class="ftcard"><div class="q">حجم الخط دلوقتي: ' + ar(z) + '%</div><div class="a">قرّب أو بعّد صباعين على الشاشة في أي شاشة، أو استخدم الأزرار دي.</div></div>'));
        var bar = el('<div style="display:flex;gap:8px;flex-wrap:wrap;margin:8px 0"></div>');
        [['أصغر', -10], ['أكبر', 10], ['افتراضي', 0]].forEach(function (x) {
          var b = el('<button class="ftbtn' + (x[1] ? '' : ' ghost') + '">' + x[0] + '</button>');
          b.onclick = function () {
            var nz = x[1] ? (ftStore('zoom') || 100) + x[1] : 100;
            nz = Math.max(80, Math.min(220, nz));
            ftStore('zoom', nz); document.documentElement.style.fontSize = nz + '%'; draw();
          };
          bar.appendChild(b);
        });
        v.appendChild(bar);
        v.appendChild(el('<div class="ftcard"><div class="a">نموذج للنص: وَقُل رَّبِّ زِدْنِي عِلْمًا. جرّب تقرّب صباعين هنا وشوف الخط بيكبر.</div></div>'));
      }
      draw();
    });
  }});

  /* ---------- بند ٧٥: تسجيل صوتي بصوتي ---------- */
  FEATURES.push({ key: 'voicerec', title: 'سجّل بصوتك', sub: 'اقرا القصة بصوتك واسمعها', run: function () {
    fscreen('سجّل بصوتك', function (v) {
      var rec = false, t0 = 0, timer = null;
      function draw() {
        v.innerHTML = '';
        v.appendChild(el('<div class="fthint">التسجيل بيتحفظ جوه التطبيق على الجهاز، من غير نت ومفيش حاجة بتطلع بره.</div>'));
        var st = el('<div class="ftcard"><div class="q">' + (rec ? 'بيسجّل…' : 'جاهز للتسجيل') + '</div><div class="a">' + (rec ? 'اضغط وقّف لما تخلص' : 'اضغط سجّل وابدأ تقرا') + '</div></div>');
        v.appendChild(st);
        var b = el('<button class="ftbtn' + (rec ? ' ghost' : '') + '">' + (rec ? 'وقّف واحفظ' : 'سجّل') + '</button>');
        b.onclick = function () {
          try {
            if (!rec) {
              var name = 'rec-' + Date.now() + '.m4a';
              var ok = (window.Noor && Noor.startRec) ? Noor.startRec(name) : false;
              if (!ok) { v.appendChild(el('<div class="exp">محتاج إذن المايك. لو رفضت الإذن من إعدادات الموبايل، فعّله وجرّب تاني.</div>')); return; }
              rec = true; t0 = Date.now(); pending = name;
              timer = setInterval(function () { var s = Math.round((Date.now() - t0) / 1000); var q = st.querySelector('.a'); if (q) q.textContent = 'مسجّل ' + ar(s) + ' ثانية'; }, 500);
              draw();
            } else {
              try { Noor.stopRec(); } catch (e) { }
              clearInterval(timer); rec = false;
              var list = ftStore('recs') || [];
              list.push({ n: pending, t: Date.now(), s: Math.round((Date.now() - t0) / 1000) });
              ftStore('recs', list); draw();
            }
          } catch (e) { rec = false; clearInterval(timer); v.appendChild(el('<div class="exp">حصلت مشكلة في التسجيل.</div>')); }
        };
        v.appendChild(b);
        var list = ftStore('recs') || [];
        if (!list.length) { v.appendChild(el('<div class="fthint">مفيش تسجيلات لسه.</div>')); return; }
        v.appendChild(el('<div class="fthint">تسجيلاتي (' + ar(list.length) + ')</div>'));
        list.slice().reverse().forEach(function (r) {
          var row = el('<div class="ftrow"><div>' + ar(r.s) + ' ثانية · ' + new Date(r.t).toLocaleDateString('ar-EG') + '</div><div class="c">شغّل ›</div></div>');
          row.onclick = function () { try { if (window.Noor && Noor.playFile) Noor.playFile(r.n); } catch (e) { } };
          v.appendChild(row);
        });
      }
      var pending = '';
      draw();
    });
  }});

  /* ---------- بند ٤٨: اسأل بصوتي ---------- */
  FEATURES.push({ key: 'askvoice', title: 'اسأل بصوتي', sub: 'اتكلم وهو يدوّر', run: function () {
    fscreen('اسأل بصوتي', function (v) {
      var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      v.innerHTML = '';
      var out = el('<div class="ftcard"><div class="a">لسه مفيش كلام.</div></div>');
      var inp = el('<input class="ftin" placeholder="اكتب سؤالك هنا" style="width:100%;padding:10px;border-radius:10px;border:1px solid #ccc;margin:6px 0">');
      function search(q) {
        q = (q || '').trim(); if (!q) return;
        ready(function (b) {
          var hits = (b || []).filter(function (c) {
            var t = String(c.title || c.q || ''), y = String(c.body || c.a || '');
            return t.indexOf(q) >= 0 || y.indexOf(q) >= 0;
          }).slice(0, 5);
          out.innerHTML = '';
          if (!hits.length) { out.appendChild(el('<div class="a">مفيش نتيجة لـ«' + esc(q) + '» في المحتوى.</div>')); return; }
          out.appendChild(el('<div class="q">' + ar(hits.length) + ' نتيجة</div>'));
          hits.forEach(function (c) {
            out.appendChild(el('<div class="a" style="margin-top:6px"><b>' + esc(String(c.title || c.q || '')) + '</b><br>' + esc(String(c.body || c.a || '').slice(0, 220)) + '</div>'));
          });
        });
      }
      var mic = el('<button class="ftbtn">اتكلم</button>');
      mic.onclick = function () {
        if (!SR) {
          out.innerHTML = '';
          out.appendChild(el('<div class="a">المايك محتاج حزمة عربي على الجهاز. اكتب سؤالك في المربع تحت وأنا أدوّر عليه.</div>'));
          inp.focus(); return;
        }
        try {
          var r = new SR(); r.lang = 'ar-EG'; r.interimResults = false; r.maxAlternatives = 1;
          out.innerHTML = ''; out.appendChild(el('<div class="a">بسمع… اتكلم.</div>'));
          r.onresult = function (e) { var q = e.results[0][0].transcript; out.innerHTML = ''; out.appendChild(el('<div class="a">سمعت: «' + esc(q) + '»</div>')); search(q); };
          r.onerror = function (ev) {
            out.innerHTML = '';
            out.appendChild(el('<div class="a">' + (ev.error === 'not-allowed' ? 'المايك مقفول. فعّل إذن المايك.' : 'المايك محتاج حزمة عربي على الجهاز. اكتب سؤالك تحت.') + '</div>'));
          };
          r.onend = function () { };
          r.start();
        } catch (e) {
          out.innerHTML = ''; out.appendChild(el('<div class="a">المايك مش متاح على الجهاز ده. اكتب سؤالك تحت.</div>'));
        }
      };
      v.appendChild(mic);
      v.appendChild(inp);
      v.appendChild(out);
      var go = el('<button class="ftbtn ghost">دوّر</button>');
      go.onclick = function () { search(inp.value); };
      v.appendChild(go);
      v.appendChild(el('<div class="fthint">لو الموبايل فيه حزمة عربي للتعرف على الكلام هيشتغل من غير نت. لو مفيش، الرسالة بتقولك كده وبتحوّلك للكتابة — ومش هقول إني سمعت حاجة ما سمعتهاش.</div>'));
    });
  }});

  /* ---------- بند ٦٨: قاموس أوفلاين بدل الترجمة ---------- */
  FEATURES.push({ key: 'translateoff', title: 'قاموس الكلمات', sub: 'أوفلاين · الترجمة الكاملة محتاجة نت', run: function () {
    fscreen('قاموس الكلمات', function (v) {
      v.innerHTML = '';
      v.appendChild(el('<div class="fthint">ده قاموس أوفلاين لكلمات ومصطلحات التطبيق. الترجمة الكاملة لأي لغة محتاجة إنترنت، ومش موجودة جوه التطبيق.</div>'));
      var inp = el('<input class="ftin" placeholder="اكتب الكلمة" style="width:100%;padding:10px;border-radius:10px;border:1px solid #ccc;margin:6px 0">');
      var out = el('<div></div>');
      v.appendChild(inp); v.appendChild(out);
      var b = el('<button class="ftbtn">دوّر في القاموس</button>');
      b.onclick = function () {
        var q = (inp.value || '').trim(); out.innerHTML = '';
        if (!q) return;
        ready(function (cards) {
          var hits = (cards || []).filter(function (c) {
            var t = String(c.title || c.q || ''), y = String(c.body || c.a || '');
            return t.indexOf(q) >= 0 || y.indexOf(q) >= 0;
          }).slice(0, 6);
          if (!hits.length) { out.appendChild(el('<div class="exp">الكلمة مش في قاموس التطبيق. لو محتاج ترجمة كاملة، دي محتاجة نت.</div>')); return; }
          hits.forEach(function (c) {
            out.appendChild(el('<div class="ftcard"><div class="q">' + esc(String(c.title || c.q || '')) + '</div><div class="a">' + esc(String(c.body || c.a || '').slice(0, 240)) + '</div></div>'));
          });
        });
      };
      v.appendChild(b);
      var wm = (window.W && W.__FT_FEATURES || []).filter(function (f) { return f.key === 'wordmean'; })[0];
      if (wm) {
        var b2 = el('<button class="ftbtn ghost">افتح قاموس الكلمات الصعبة</button>');
        b2.onclick = function () { wm.run(); };
        v.appendChild(b2);
      }
    });
  }});

  /* ---------- بند ٤٢٧: المتشابهات اللفظية (ملف منفصل بيتحمّل عند الطلب) ---------- */
  FEATURES.push({ key: 'mutashabihbig', title: 'المتشابهات الكاملة', sub: '١٢٩٥ مجموعة · أوفلاين', run: function () {
    fscreen('المتشابهات الكاملة', function (v) {
      v.innerHTML = '';
      v.appendChild(el('<div class="fthint">بيتحمّل أول مرة بس، وبعد كده بيشتغل من غير نت. البيانات من quranpedia.net.</div>'));
      var tabs = el('<div style="display:flex;gap:6px;flex-wrap:wrap;margin:6px 0"></div>');
      var inp = el('<input class="ftin" placeholder="دوّر في المجموعة" style="width:100%;padding:10px;border-radius:10px;border:1px solid #ccc;margin:6px 0">');
      var body = el('<div></div>');
      v.appendChild(inp); v.appendChild(tabs); v.appendChild(body);
      var D = null, cur = 0, q = '';
      function drawTabs() {
        tabs.innerHTML = '';
        D.sections.forEach(function (s, i) {
          var b = el('<button class="ftpill' + (i === cur ? ' on' : '') + '">' + esc(String(s.name).replace(/\(.*\)/, '')) + ' (' + ar(s.cards.length) + ')</button>');
          b.onclick = function () { cur = i; drawTabs(); draw(); };
          tabs.appendChild(b);
        });
      }
      function draw() {
        body.innerHTML = '';
        var list = D.sections[cur].cards;
        if (q) list = list.filter(function (c) { return (c.f + ' ' + c.b).indexOf(q) >= 0; });
        body.appendChild(el('<div class="fthint">' + ar(list.length) + ' نتيجة</div>'));
        list.slice(0, 40).forEach(function (c, i) {
          var cb = ftNoUrl(c.b);
          body.appendChild(el('<div class="ftcard"><div class="q">' + esc(c.f) + '</div><div class="a">' + esc(cb.slice(0, 400)) + (cb.length > 400 ? '…' : '') + '</div></div>'));
        });
        if (list.length > 40) body.appendChild(el('<div class="fthint">معروض ٤٠ من ' + ar(list.length) + ' — استخدم البحث.</div>'));
      }
      body.appendChild(el('<div class="fthint">بيحمّل…</div>'));
      function boot() { D = window.MUT_ALL; if (!D || !D.sections) { body.innerHTML = ''; body.appendChild(el('<div class="exp">ملف المتشابهات مش موجود في النسخة دي.</div>')); return; } drawTabs(); draw(); }
      if (window.MUT_ALL) { boot(); }
      else {
        var sc = document.createElement('script');
        sc.src = 'data/mutashabihat.js';
        sc.onload = boot;
        sc.onerror = function () { body.innerHTML = ''; body.appendChild(el('<div class="exp">ملف المتشابهات مش موجود في النسخة دي.</div>')); };
        document.body.appendChild(sc);
      }
      inp.oninput = function () { q = (inp.value || '').trim(); if (D) draw(); };
    });
  }});

  /* ---------- بند ١٤٦: تقييم القصة بالنجوم ---------- */
  FEATURES.push({ key: 'ratings', title: 'قيّم القصص', sub: 'نجوم وتقييماتي', run: function () {
    fscreen('قيّم القصص', function (v) {
      ready(function (b) {
        var R = ftStore('ratings') || {};
        function draw() {
          v.innerHTML = '';
          v.appendChild(el('<div class="fthint">تقييمك بيتحفظ على الجهاز. متوسط تقييمات كل الناس محتاج نت، فمش موجود هنا.</div>'));
          var ids = Object.keys(R);
          var avg = ids.length ? (ids.reduce(function (s, k) { return s + R[k]; }, 0) / ids.length) : 0;
          v.appendChild(el('<div class="ftcard"><div class="q">' + ar(ids.length) + ' قصة قيّمتها</div><div class="a">متوسطك: ' + (avg ? avg.toFixed(1) : '—') + ' من ٥</div></div>'));
          var map = {}; (b || []).forEach(function (c) { map[c.id] = c; });
          ids.slice(0, 50).forEach(function (k) {
            var c = map[k]; if (!c) return;
            var row = el('<div class="ftrow"><div>' + esc(String(c.title || c.q || '').slice(0, 60)) + '</div><div class="c">' + ar(R[k]) + ' ★</div></div>');
            row.onclick = function () { delete R[k]; ftStore('ratings', R); draw(); };
            v.appendChild(row);
          });
          v.appendChild(el('<div class="fthint">اضغط على أي قصة في القائمة عشان تمسح تقييمها.</div>'));
          var pick = el('<button class="ftbtn">قيّم قصة</button>');
          pick.onclick = function () {
            var c = pick2(b || []);
            if (!c) return;
            fscreen('قيّم: ' + String(c.title || c.q || '').slice(0, 30), function (v2) {
              v2.appendChild(el('<div class="ftcard"><div class="q">' + esc(String(c.title || c.q || '')) + '</div><div class="a">' + esc(String(c.body || c.a || '').slice(0, 160)) + '</div></div>'));
              var bar = el('<div style="display:flex;gap:8px;margin:10px 0"></div>');
              for (var s = 1; s <= 5; s++) {
                (function (s) {
                  var st = el('<button class="ftbtn' + ((R[c.id] || 0) >= s ? '' : ' ghost') + '">' + ar(s) + ' ★</button>');
                  st.onclick = function () { R[c.id] = s; ftStore('ratings', R); v2.appendChild(el('<div class="exp">اتحفظ: ' + ar(s) + ' من ٥</div>')); };
                  bar.appendChild(st);
                })(s);
              }
              v2.appendChild(bar);
            });
          };
          v.appendChild(pick);
        }
        function pick2(list) { return list[Math.floor(Math.random() * list.length)]; }
        draw();
      });
    });
  }});

  /* ---------- بنود ٤٠٣/٤٠٦/٤١٩/٤٢٦: مركز الميزات وتشغيلها/إخفاؤها ---------- */
  FEATURES.push({ key: 'feathub', title: 'مركز الميزات', sub: 'شغّل أو اخفي أي ميزة', run: function () {
    fscreen('مركز الميزات', function (v) {
      var ALL = W.__FT_ALL || W.__FT_FEATURES || [];
      var hid = ftStore('fthidden') || [];
      function draw() {
        v.innerHTML = '';
        v.appendChild(el('<div class="fthint">' + ar(ALL.length) + ' ميزة في التطبيق · ' + ar(hid.length) + ' مخفية. أي تغيير بيبان بعد ما تقفل التطبيق وتفتحه تاني.</div>'));
        var inp = el('<input class="ftin" placeholder="دوّر على ميزة" style="width:100%;padding:10px;border-radius:10px;border:1px solid #ccc;margin:6px 0">');
        v.appendChild(inp);
        var box = el('<div></div>'); v.appendChild(box);
        function render() {
          box.innerHTML = '';
          var q = (inp.value || '').trim();
          ALL.filter(function (f) { return !q || f.title.indexOf(q) >= 0 || f.key.indexOf(q) >= 0; }).slice(0, 80).forEach(function (f) {
            var on = hid.indexOf(f.key) < 0;
            var row = el('<div class="ftrow"><div>' + esc(f.title) + '<div class="exp">' + esc(f.sub || '') + '</div></div><div class="c">' + (on ? 'شغالة' : 'مخفية') + '</div></div>');
            row.onclick = function () {
              var i = hid.indexOf(f.key);
              if (i < 0) hid.push(f.key); else hid.splice(i, 1);
              ftStore('fthidden', hid); render();
            };
            box.appendChild(row);
          });
        }
        inp.oninput = render; render();
      }
      draw();
    });
  }});

  /* ---------- بند ١٤٥: تحديث المحتوى + مفتاح إيقاف ---------- */
  FEATURES.push({ key: 'autoupdate', title: 'تحديث المحتوى', sub: 'مع مفتاح إيقاف', run: function () {
    /* الشاشة الجديدة هي اللي فيها الزرار الشغال — بنروحلها بدل الشاشة القديمة */
    try { if (W.FT_api && W.FT_api.go) { W.FT_api.go({ t: 'updateView' }, 'تحديث المحتوى'); return; } } catch (e) {}
    fscreen('تحديث المحتوى', function (v) {
      var on = ftStore('autoupdate') !== false;
      function draw() {
        v.innerHTML = '';
        v.appendChild(el('<div class="ftcard"><div class="q">' + (on ? 'التحديث شغال' : 'التحديث موقوف') + '</div><div class="a">لما يكون شغال، التطبيق بيسأل عن محتوى جديد لما تفتحه ومعاك نت. مفيش حاجة بتتحمل من غير علمك.</div></div>'));
        var b = el('<button class="ftbtn' + (on ? ' ghost' : '') + '">' + (on ? 'وقّف التحديث' : 'شغّل التحديث') + '</button>');
        b.onclick = function () { ftStore('autoupdate', !on); on = !on; draw(); };
        v.appendChild(b);
        var chk = el('<button class="ftbtn">افحص دلوقتي</button>');
        var st = el('<div class="fthint"></div>');
        chk.onclick = function () {
          st.textContent = 'بيفحص…';
          try {
            fetch(W.FT_UPDATE_URL, { cache: 'no-store' }).then(function (r) { return r.text(); }).then(function (t) {
              var m = /v?(\d+\.\d+)/.exec(t);
              st.textContent = m ? ('آخر نسخة محتوى معروضة: ' + m[1] + ' — النسخة اللي عندك: ' + (((window.Droid && window.Droid.version) ? window.Droid.version() : (window.__APP_VER || '')) || '—')) : 'مفيش معلومات نسخة في الصفحة.';
            }).catch(function () { st.textContent = 'مفيش نت دلوقتي. المحتوى اللي عندك شغال عادي.'; });
          } catch (e) { st.textContent = 'مفيش نت دلوقتي.'; }
        };
        v.appendChild(chk); v.appendChild(st);
        v.appendChild(el('<div class="fthint">مهم: التطبيق نفسه (الـAPK) مش بيتثبت لوحده أبدًا. أي نسخة جديدة بتركبها بإيدك.</div>'));
      }
      draw();
    });
  }});

  /* ---------- بند ١٥٢: نسخة الكمبيوتر — البديل الأوفلاين ---------- */
  FEATURES.push({ key: 'webcopy', title: 'نسخة الكمبيوتر', sub: 'البديل الأوفلاين', run: function () {
    fscreen('نسخة الكمبيوتر', function (v) {
      v.innerHTML = '';
      v.appendChild(el('<div class="ftcard"><div class="q">مفيش نسخة ويب بحساب</div><div class="a">النسخة اللي بتفتح من المتصفح بنفس الحساب محتاجة سيرفر وحساب — والتطبيق أوفلاين بدون سيرفر. فمفيش نسخة ويب مربوطة بحساب.</div></div>'));
      v.appendChild(el('<div class="ftcard"><div class="q">البديل المعتمد</div><div class="a">١) ملف نسخة احتياطية (JSON) فيه تقدمك ومفضلتك، تفتحه على أي جهاز. ٢) المحتوى نفسه جوه التطبيق وبيتقرا بدون نت. ٣) لو عايز تقرا على الكمبيوتر، صدّر اللي قريته كنص.</div></div>'));
      var b = el('<button class="ftbtn">صدّر نسختي (ملف)</button>');
      b.onclick = function () {
        var data = { v: 1, at: Date.now(), saved: ftSaved(), ayat: ftStore('ayat') || [], ratings: ftStore('ratings') || {}, notes: ftStore('notes') || {}, khatma: ftStore('khatma') || [] };
        var txt = JSON.stringify(data);
        if (navigator.share) navigator.share({ text: txt, title: 'نسختي من نور الإيمان' }).catch(function () { });
        else { try { var ta = document.createElement('textarea'); ta.value = txt; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta); v.appendChild(el('<div class="exp">اتنسخ للحافظة ✔</div>')); } catch (e) { v.appendChild(el('<div class="exp">مش قادر أصدّر هنا.</div>')); } }
      };
      v.appendChild(b);
      var c = el('<button class="ftbtn ghost">انسخ اللي قريته كنص</button>');
      c.onclick = function () {
        ready(function (list) {
          var ids = ftSaved(), map = {};
          (list || []).forEach(function (x) { map[x.id] = x; });
          var txt = ids.map(function (i) { var x = map[i]; return x ? (x.title || x.q || '') + '\n' + (x.body || x.a || '') : ''; }).filter(Boolean).join('\n\n———\n\n');
          try { var ta = document.createElement('textarea'); ta.value = txt; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta); v.appendChild(el('<div class="exp">اتنسخ ✔ (' + ar(txt.length) + ' حرف)</div>')); } catch (e) { }
        });
      };
      v.appendChild(c);
    });
  }});

  /* ---------- بند ٦٧: اختيار لغة القصة (الترجمات بتيجي مع المحتوى) ---------- */
  FEATURES.push({ key: 'storylang', title: 'لغة القصة', sub: 'فصحى · عامية · English', run: function () {
    fscreen('لغة القصة', function (v) {
      var LANGS = [['ar', 'النص الأصلي'], ['am', 'العامية المصرية']];
      var cur = ftStore('storylang') || 'app';
      function draw() {
        v.innerHTML = '';
        v.appendChild(el('<div class="fthint">الاختيار بيتحفظ ويطبق على القصص اللي معاها ترجمة. الترجمة بتتولد مع المحتوى، مش وقت القراءة.</div>'));
        LANGS.forEach(function (l) {
          var b = el('<button class="ftbtn' + (cur === l[0] ? '' : ' ghost') + '">' + l[1] + '</button>');
          b.onclick = function () { cur = l[0]; ftStore('storylang', cur); draw(); };
          v.appendChild(b);
        });
        ready(function (list) {
          var tr = (list || []).filter(function (c) { return c.lang && c.lang !== 'ar'; });
          v.appendChild(el('<div class="ftcard"><div class="q">' + ar(tr.length) + ' نص مترجم في المحتوى الحالي</div><div class="a">' + (tr.length ? 'الترجمات دي جاهزة وبتظهر لما تختار لغتها.' : 'مفيش ترجمات في المحتوى اللي عندك لحد دلوقتي. الكود جاهز، وناقص الترجمات نفسها تيجي مع المحتوى.') + '</div></div>'));
        });
      }
      draw();
    });
  }});

  /* ---------- بند ١١٠: مشاركة القصة كصورة ---------- */
  FEATURES.push({ key: 'storyimg', title: 'القصة كصورة', sub: 'صورة جاهزة للمشاركة', run: function () {
    fscreen('القصة كصورة', function (v) {
      ready(function (list) {
        var c = (list || [])[Math.floor(Math.random() * (list || []).length)];
        if (!c) { v.appendChild(el('<div class="fthint">مفيش محتوى.</div>')); return; }
        var TH = [['#0d3b2e', '#e8d9a0'], ['#faf6ec', '#1f2a26'], ['#101820', '#dbe6f2']];
        var cur = 0;
        function draw() {
          v.innerHTML = '';
          var cv = document.createElement('canvas');
          cv.width = 1080; cv.height = 1350;
          var x = cv.getContext('2d');
          x.fillStyle = TH[cur][0]; x.fillRect(0, 0, 1080, 1350);
          x.strokeStyle = TH[cur][1]; x.lineWidth = 3; x.strokeRect(60, 60, 960, 1230);
          x.fillStyle = TH[cur][1];
          x.font = 'bold 46px sans-serif'; x.direction = 'rtl'; x.textAlign = 'right';
          var title = String(c.title || c.q || '').slice(0, 60);
          x.fillText(title, 1000, 190);
          x.font = '34px sans-serif';
          var body = String(c.body || c.a || '');
          var words = body.split(' '), line = '', y = 280;
          for (var i = 0; i < words.length && y < 1130; i++) {
            var t = line + words[i] + ' ';
            if (x.measureText(t).width > 880) { x.fillText(line, 1000, y); line = words[i] + ' '; y += 56; }
            else line = t;
          }
          if (line) x.fillText(line, 1000, y);
          x.font = '26px sans-serif'; x.globalAlpha = 0.75;
          x.fillText('نور الإيمان', 1000, 1250);
          cv.style.width = '100%'; cv.style.borderRadius = '14px';
          v.appendChild(cv);
          var row = el('<div style="display:flex;gap:8px;margin:10px 0"></div>');
          TH.forEach(function (t, i) {
            var b = el('<button class="ftpill' + (i === cur ? ' on' : '') + '">لون ' + ar(i + 1) + '</button>');
            b.onclick = function () { cur = i; draw(); };
            row.appendChild(b);
          });
          v.appendChild(row);
          var sh = el('<button class="ftbtn">اعمل الصورة وشاركها</button>');
          sh.onclick = function () {
            try {
              cv.toBlob(function (blob) {
                var f = new File([blob], 'story.png', { type: 'image/png' });
                if (navigator.canShare && navigator.canShare({ files: [f] })) navigator.share({ files: [f], text: title }).catch(function () { });
                else { var a = document.createElement('a'); a.href = cv.toDataURL('image/png'); a.download = 'story.png'; a.click(); }
              });
            } catch (e) { v.appendChild(el('<div class="exp">مش قادر أعمل الصورة هنا.</div>')); }
          };
          v.appendChild(sh);
          v.appendChild(el('<div class="fthint">الصورة ١٠٨٠×١٣٥٠ وفيها اسم التطبيق. الحفظ في المعرض بيتم من قائمة المشاركة.</div>'));
        }
        draw();
      });
    });
  }});

  /* ---------- بند ١٤٧: ترتيب القصص ---------- */
  FEATURES.push({ key: 'storysort', title: 'ترتيب القصص', sub: 'الأكثر قراءة وإعجاب', run: function () {
    fscreen('ترتيب القصص', function (v) {
      ready(function (list) {
        var reads = ftStore('st.reads') || {}, likes = ftStore('st.likes') || {};
        var cur = ftStore('st.sort') || 'default';
        var MODES = [['default', 'الافتراضي'], ['reads', 'الأكثر قراءة'], ['likes', 'الأكثر إعجاب'], ['new', 'الأحدث'], ['old', 'الأقدم']];
        function arr() {
          var a = (list || []).slice();
          if (cur === 'reads') a.sort(function (x, y) { return ((reads[y.id] || {}).n || 0) - ((reads[x.id] || {}).n || 0); });
          else if (cur === 'likes') a.sort(function (x, y) { return (likes[y.id] || 0) - (likes[x.id] || 0); });
          else if (cur === 'new') a.reverse();
          return a;
        }
        function draw() {
          v.innerHTML = '';
          var bar = el('<div style="display:flex;gap:6px;flex-wrap:wrap;margin:6px 0"></div>');
          MODES.forEach(function (m) {
            var b = el('<button class="ftpill' + (cur === m[0] ? ' on' : '') + '">' + m[1] + '</button>');
            b.onclick = function () { cur = m[0]; ftStore('st.sort', cur); draw(); };
            bar.appendChild(b);
          });
          v.appendChild(bar);
          arr().slice(0, 40).forEach(function (c) {
            var r = (reads[c.id] || {}).n || 0, l = likes[c.id] || 0;
            var row = el('<div class="ftrow"><div>' + esc(String(c.title || c.q || '').slice(0, 55)) + '</div><div class="c">' + ar(r) + ' قراءة · ' + ar(l) + ' إعجاب</div></div>');
            row.onclick = function () {
              var t = Date.now(), rec = reads[c.id] || { n: 0, t: 0 };
              if (!rec.t || t - rec.t > 6 * 3600 * 1000) { rec.n = (rec.n || 0) + 1; rec.t = t; }
              reads[c.id] = rec; ftStore('st.reads', reads);
              likes[c.id] = (likes[c.id] || 0) + 1; ftStore('st.likes', likes);
              draw();
            };
            v.appendChild(row);
          });
          v.appendChild(el('<div class="fthint">اضغط على قصة عشان تتسجل قراءة وإعجاب. عدّاد القراءة بيزيد مرة كل ٦ ساعات للقصة.</div>'));
        }
        draw();
      });
    });
  }});

  /* ---------- بند ٢١١: انسخ القصة كلها وابعتها واتساب ---------- */
  FEATURES.push({ key: 'storyshare', title: 'انسخ القصة كلها', sub: 'نسخ وواتساب', run: function () {
    fscreen('انسخ القصة كلها', function (v) {
      ready(function (list) {
        var c = (list || [])[Math.floor(Math.random() * (list || []).length)];
        if (!c) { v.appendChild(el('<div class="fthint">مفيش محتوى.</div>')); return; }
        var title = String(c.title || c.q || ''), body = String(c.body || c.a || ''), src = c.src ? String(c.src) : '';
        var text = title + '\n\n\n' + body + '\n\n' + (src ? 'المصدر: ' + src + '\n\n' : '') + 'من تطبيق نور الإيمان';
        v.appendChild(el('<div class="ftcard"><div class="q">' + esc(title) + '</div><div class="a">' + esc(body.slice(0, 300)) + '…</div></div>'));
        function copy() {
          try {
            if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(text); }
            else { var ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta); }
            v.appendChild(el('<div class="exp">اتنسخت القصة كاملة ✔</div>'));
          } catch (e) {
            try { var ta2 = document.createElement('textarea'); ta2.value = text; document.body.appendChild(ta2); ta2.select(); document.execCommand('copy'); document.body.removeChild(ta2); v.appendChild(el('<div class="exp">اتنسخت ✔</div>')); } catch (e2) { v.appendChild(el('<div class="exp">النسخ مش متاح هنا.</div>')); }
          }
        }
        var b1 = el('<button class="ftbtn">انسخ القصة</button>'); b1.onclick = copy;
        var b2 = el('<button class="ftbtn ghost">واتساب</button>');
        b2.onclick = function () {
          try {
            if (navigator.share) navigator.share({ text: text }).catch(function () { });
            else window.open('whatsapp://send?text=' + encodeURIComponent(text.slice(0, 1500)), '_blank');
          } catch (e) { copy(); }
        };
        v.appendChild(b1); v.appendChild(b2);
      });
    });
  }});

  /* ---------- بند ٢٩/٣١٢: المصحف بصفحات + آخر موضع ---------- */
  FEATURES.push({ key: 'mushaf', title: 'المصحف بالصفحات', sub: '٦٠٤ صفحة وآخر موضع', run: function () {
    fscreen('المصحف بالصفحات', function (v) {
      v.innerHTML = '';
      function boot() {
        var P = window.MUSHAF_PAGES || [];
        if (!P.length) { v.appendChild(el('<div class="fthint">خريطة الصفحات مش موجودة في النسخة دي.</div>')); return; }
        var Q = window.QURAN_INDEX || [];
        var nm = {}; Q.forEach(function (q) { nm[q.n] = q.name; });
        var pos = ftStore('mushaf.page') || 1;
        function draw() {
          v.innerHTML = '';
          var pg = P[pos - 1];
          var names = (pg.n || [pg.s]).map(function (x) { return nm[x] || ('سورة ' + x); }).join(' · ');
          v.appendChild(el('<div class="ftcard"><div class="q">صفحة ' + ar(pg.p) + ' من ' + ar(P.length) + '</div><div class="a">' + esc(names) + '<br>من ' + esc(nm[pg.s] || '') + ' ' + ar(pg.a) + ' إلى ' + esc(nm[pg.es] || '') + ' ' + ar(pg.ea) + '</div></div>'));
          var bar = el('<div style="display:flex;gap:6px;flex-wrap:wrap;margin:8px 0"></div>');
          var pv = el('<button class="ftbtn ghost">السابقة</button>'), nx = el('<button class="ftbtn">التالية</button>');
          pv.onclick = function () { if (pos > 1) { pos--; ftStore('mushaf.page', pos); draw(); } };
          nx.onclick = function () { if (pos < P.length) { pos++; ftStore('mushaf.page', pos); draw(); } };
          bar.appendChild(pv); bar.appendChild(nx);
          var jump = el('<button class="ftbtn ghost">روح لصفحة</button>');
          jump.onclick = function () {
            var n = parseInt(prompt('رقم الصفحة (١–٦٠٤)', String(pos)), 10);
            if (n >= 1 && n <= P.length) { pos = n; ftStore('mushaf.page', pos); draw(); }
          };
          bar.appendChild(jump);
          v.appendChild(bar);
          v.appendChild(el('<div class="fthint">آخر موضع محفوظ: صفحة ' + ar(ftStore('mushaf.page') || 1) + '. الخريطة متولّدة من محتوى التطبيق بترقيم كوفي (٦٢٣٦ آية).</div>'));
        }
        draw();
      }
      if (window.MUSHAF_PAGES) boot();
      else { var sc = document.createElement('script'); sc.src = 'data/mushaf_pages.js'; sc.onload = boot; sc.onerror = function () { v.appendChild(el('<div class="exp">ملف الصفحات مش موجود.</div>')); }; document.body.appendChild(sc); }
    });
  }});

  /* ---------- بند ٢١٣: ثبّت قصة على الشاشة الرئيسية ---------- */
  FEATURES.push({ key: 'pinstory', title: 'ثبّت قصة على الشاشة', sub: 'اختصار بنقرة', run: function () {
    fscreen('ثبّت قصة على الشاشة', function (v) {
      ready(function (list) {
        v.innerHTML = '';
        v.appendChild(el('<div class="fthint">اختار قصة، وبعدها أكّد الإضافة من رسالة الأندرويد اللي هتظهر. الاختصار بيفتح القصة على طول.</div>'));
        var inp = el('<input class="ftin" placeholder="دوّر على قصة" style="width:100%;padding:10px;border-radius:10px;border:1px solid #ccc;margin:6px 0">');
        v.appendChild(inp);
        var box = el('<div></div>'); v.appendChild(box);
        function render() {
          box.innerHTML = '';
          var q = (inp.value || '').trim();
          (list || []).filter(function (c) { var t = String(c.title || c.q || ''); return !q || t.indexOf(q) >= 0; }).slice(0, 30).forEach(function (c) {
            var title = String(c.title || c.q || '').slice(0, 40);
            var row = el('<div class="ftrow"><div>' + esc(title) + '</div><div class="c">ثبّت ›</div></div>');
            row.onclick = function () {
              var ok = false, has = false;
              try { has = !!(window.Noor && typeof Noor.pinStory === 'function'); ok = has ? Noor.pinStory(String(c.id || title), title) : false; } catch (e) { ok = false; }
              var msg = !has ? 'التثبيت على الشاشة الرئيسية مش متاح في النسخة دي.'
                : (ok ? 'طلب التثبيت اتبعت ✔ — أكّد من رسالة الأندرويد.'
                      : 'التثبيت مش مدعوم على الجهاز ده (محتاج أندرويد ٨ أو أحدث ولاونشر بيدعم الاختصارات).');
              box.appendChild(el('<div class="exp">' + msg + '</div>'));
            };
            box.appendChild(row);
          });
        }
        inp.oninput = render; render();
      });
    });
  }});

  /* ---------- بند ٣٨: لايك وتعليقات محلية ---------- */
  FEATURES.push({ key: 'storysocial', title: 'إعجاب وتعليقات', sub: 'محلي على جهازك', run: function () {
    fscreen('إعجاب وتعليقات', function (v) {
      ready(function (list) {
        var likes = ftStore('likes') || {}, comments = ftStore('comments') || {};
        var cur = (list || [])[Math.floor(Math.random() * (list || []).length)];
        function draw() {
          v.innerHTML = '';
          if (!cur) { v.appendChild(el('<div class="fthint">مفيش محتوى.</div>')); return; }
          var id = String(cur.id), title = String(cur.title || cur.q || '').slice(0, 60);
          v.appendChild(el('<div class="ftcard"><div class="q">' + esc(title) + '</div><div class="a">' + esc(String(cur.body || cur.a || '').slice(0, 180)) + '…</div></div>'));
          var lk = el('<button class="ftbtn' + (likes[id] ? '' : ' ghost') + '">' + (likes[id] ? 'معجب ✔' : 'إعجاب') + '</button>');
          lk.onclick = function () { if (likes[id]) delete likes[id]; else likes[id] = Date.now(); ftStore('likes', likes); draw(); };
          v.appendChild(lk);
          var lst = comments[id] || [];
          v.appendChild(el('<div class="fthint">' + ar(lst.length) + ' تعليق محفوظ على المحتوى ده</div>'));
          lst.forEach(function (c, i) {
            var row = el('<div class="ftrow"><div>' + esc(c.t) + '</div><div class="c">' + new Date(c.at).toLocaleDateString('ar-EG') + '</div></div>');
            row.onclick = function () { lst.splice(i, 1); comments[id] = lst; ftStore('comments', comments); draw(); };
            v.appendChild(row);
          });
          var inp = el('<input class="ftin" placeholder="اكتب تعليقك" style="width:100%;padding:10px;border-radius:10px;border:1px solid #ccc;margin:6px 0">');
          v.appendChild(inp);
          var add = el('<button class="ftbtn">ضيف التعليق</button>');
          add.onclick = function () {
            var t = (inp.value || '').trim(); if (!t) return;
            lst.push({ t: t.slice(0, 300), at: Date.now() }); comments[id] = lst; ftStore('comments', comments); draw();
          };
          v.appendChild(add);
          var other = el('<button class="ftbtn ghost">محتوى تاني</button>');
          other.onclick = function () { cur = (list || [])[Math.floor(Math.random() * (list || []).length)]; draw(); };
          v.appendChild(other);
          v.appendChild(el('<div class="fthint">التعليقات بتتخزن على جهازك بس. تعليقات الناس على النت مش موجودة في تطبيق أوفلاين.</div>'));
        }
        draw();
      });
    });
  }});

  /* ---------- بند ١٤٠: دفتر ملاحظاتي ---------- */
  FEATURES.push({ key: 'notebook', title: 'دفتر ملاحظاتي — اقتباس وملاحظة', sub: 'اقتباس وملاحظة', run: function () {
    fscreen('دفتر ملاحظاتي', function (v) {
      var notes = ftStore('notes') || [];
      function draw() {
        v.innerHTML = '';
        v.appendChild(el('<div class="fthint">' + ar(notes.length) + ' ملاحظة محفوظة</div>'));
        notes.slice().reverse().forEach(function (n, ri) {
          var idx = notes.length - 1 - ri;
          var card = el('<div class="ftcard"><div class="q">' + esc(n.q || 'ملاحظة') + '</div>' + (n.quote ? '<div class="a">«' + esc(n.quote) + '»</div>' : '') + '<div class="exp">' + esc(n.note || '') + '</div></div>');
          var del = el('<button class="ftbtn ghost">امسح</button>');
          del.onclick = function () { notes.splice(idx, 1); ftStore('notes', notes); draw(); };
          card.appendChild(del);
          v.appendChild(card);
        });
        var q = el('<input class="ftin" placeholder="اقتباس من القصة" style="width:100%;padding:10px;border-radius:10px;border:1px solid #ccc;margin:6px 0">');
        var n = el('<input class="ftin" placeholder="ملاحظتك" style="width:100%;padding:10px;border-radius:10px;border:1px solid #ccc;margin:6px 0">');
        v.appendChild(q); v.appendChild(n);
        var add = el('<button class="ftbtn">احفظ الملاحظة</button>');
        add.onclick = function () {
          if (!(n.value || '').trim() && !(q.value || '').trim()) return;
          notes.push({ quote: (q.value || '').trim().slice(0, 400), note: (n.value || '').trim().slice(0, 600), at: Date.now() });
          ftStore('notes', notes); draw();
        };
        v.appendChild(add);
      }
      draw();
    });
  }});

  /* ---------- بند ١٥٠: الوضع الاقتصادي ---------- */
  FEATURES.push({ key: 'economy', title: 'الوضع الاقتصادي', sub: 'أسرع على الأجهزة الضعيفة', run: function () {
    fscreen('الوضع الاقتصادي', function (v) {
      var on = ftStore('economy') !== false;
      function draw() {
        v.innerHTML = '';
        v.appendChild(el('<div class="ftcard"><div class="q">' + (on ? 'الوضع الاقتصادي شغال' : 'الوضع الاقتصادي مقفول') + '</div><div class="a">لما يكون شغال: بدون حركات ولا ظلال ولا تحميل مسبق للمحتوى الكبير، والنصوص بتتحمل عند الحاجة بس. مناسب للموبايلات القديمة والذاكرة القليلة.</div></div>'));
        var b = el('<button class="ftbtn' + (on ? ' ghost' : '') + '">' + (on ? 'اقفله' : 'شغّله') + '</button>');
        b.onclick = function () {
          on = !on; ftStore('economy', on);
          try { document.documentElement.style.setProperty('--ft-anim', on ? '0s' : '0.2s'); document.body.classList.toggle('ft-economy', on); } catch (e) { }
          draw();
        };
        v.appendChild(b);
        v.appendChild(el('<div class="fthint">الإعداد بيتحفظ وبيطبق لما تفتح التطبيق تاني.</div>'));
      }
      draw();
    });
  }});

  /* ---------- بند ٢١٢: طباعة القصة في ورقة ---------- */
  FEATURES.push({ key: 'printstory', title: 'اطبع القصة في ورقة', sub: 'ورقة A٤ جاهزة', run: function () {
    fscreen('اطبع القصة في ورقة', function (v) {
      ready(function (list) {
        var c = (list || [])[Math.floor(Math.random() * (list || []).length)];
        if (!c) { v.appendChild(el('<div class="fthint">مفيش محتوى.</div>')); return; }
        var title = String(c.title || c.q || ''), body = String(c.body || c.a || ''), src = c.src ? String(c.src) : '';
        v.appendChild(el('<div class="ftcard" style="background:#fff;color:#111"><div style="font-size:18px;font-weight:700;margin-bottom:8px">' + esc(title) + '</div><div style="font-size:14px;line-height:1.9">' + esc(body) + '</div>' + (src ? '<div style="font-size:11px;margin-top:8px;opacity:.7">' + esc(src) + '</div>' : '') + '</div>'));
        var go = el('<button class="ftbtn">اطبع الورقة</button>');
        go.onclick = function () {
          try {
            var st = document.getElementById('ft-print-style');
            if (!st) { st = document.createElement('style'); st.id = 'ft-print-style'; document.head.appendChild(st); }
            st.textContent = '@media print{@page{size:A4;margin:12mm}body{background:#fff;color:#000;direction:rtl}.ftprintable{font-family:serif;font-size:14pt;line-height:1.9}}';
            if (window.Noor && Noor.printPage) Noor.printPage(title.slice(0, 30)); else window.print();
          } catch (e) { v.appendChild(el('<div class="exp">الطباعة مش متاحة هنا.</div>')); }
        };
        v.appendChild(go);
      });
    });
  }});

  /* ---------- بند ٢٥٣: بديل البحث بالرسم (أوفلاين) ---------- */
  FEATURES.push({ key: 'drawsearch', title: 'ابحث بالشكل', sub: 'مكتبة أشكال و«هل تقصد»', run: function () {
    fscreen('ابحث بالشكل', function (v) {
      var SH = [['🕋', 'الكعبة الحج مكة'], ['🌙', 'القمر الشهر الهجري'], ['⭐', 'النجوم السماء'], ['🐫', 'الناقة الجمل'], ['🐘', 'الفيل أبرهة'], ['🐋', 'الحوت يونس'], ['🐜', 'النمل سليمان'], ['🐦', 'الهدهد بلقيس'], ['🐝', 'النحل العسل'], ['🌊', 'البحر الماء'], ['🌴', 'النخل التمر'], ['🌾', 'الزرع'], ['🏔️', 'الجبال'], ['🌧️', 'المطر'], ['🔥', 'النار'], ['👤', 'الناس'], ['🕌', 'المسجد الصلاة'], ['📖', 'القرآن الكتاب'], ['⚖️', 'الميزان العدل'], ['🕯️', 'النور']];
      v.innerHTML = '';
      v.appendChild(el('<div class="fthint">الرسم الحر مش ممكن أوفلاين. البديل المعتمد: تختار شكل، ونطلّع لك المحتوى اللي فيه الكلمات دي، ولو الكلمة قريبة من غيرها بنقول «هل تقصد».</div>'));
      var grid = el('<div style="display:flex;gap:8px;flex-wrap:wrap;margin:8px 0"></div>');
      SH.forEach(function (s) {
        var b = el('<button class="ftbtn ghost" style="font-size:20px">' + s[0] + '</button>');
        b.onclick = function () { inp.value = s[1].split(' ')[0]; search(); };
        grid.appendChild(b);
      });
      v.appendChild(grid);
      var inp = el('<input class="ftin" placeholder="اكتب كلمة" style="width:100%;padding:10px;border-radius:10px;border:1px solid #ccc;margin:6px 0">');
      var out = el('<div></div>');
      v.appendChild(inp); v.appendChild(out);
      function norm(x) { return String(x).replace(/[\u064B-\u065F\u0670]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه'); }
      function search() {
        var q = norm((inp.value || '').trim()); out.innerHTML = '';
        if (!q) return;
        ready(function (list) {
          var hits = (list || []).filter(function (c) { return norm(String(c.title || c.q || '') + ' ' + String(c.body || c.a || '')).indexOf(q) >= 0; });
          if (!hits.length) {
            var near = (list || []).filter(function (c) { return norm(String(c.title || c.q || '')).indexOf(q.slice(0, Math.max(2, q.length - 1))) >= 0; }).slice(0, 3);
            out.appendChild(el('<div class="exp">مفيش نتيجة لـ«' + esc(inp.value) + '».</div>'));
            if (near.length) {
              out.appendChild(el('<div class="fthint">هل تقصد:</div>'));
              near.forEach(function (c) { out.appendChild(el('<div class="ftcard"><div class="q">' + esc(String(c.title || c.q || '')) + '</div><div class="a">' + esc(String(c.body || c.a || '').slice(0, 160)) + '</div></div>')); });
            }
            return;
          }
          out.appendChild(el('<div class="fthint">' + ar(hits.length) + ' نتيجة</div>'));
          hits.slice(0, 10).forEach(function (c) { out.appendChild(el('<div class="ftcard"><div class="q">' + esc(String(c.title || c.q || '')) + '</div><div class="a">' + esc(String(c.body || c.a || '').slice(0, 200)) + '</div></div>')); });
        });
      }
      var go = el('<button class="ftbtn">ابحث</button>'); go.onclick = search; v.appendChild(go);
      inp.oninput = search;
    });
  }});

  /* ---------- بند ٦٩: قراءة ليلية ---------- */
  FEATURES.push({ key: 'nightread', title: 'قراءة ليلية', sub: 'شاشة سودا وخط مريح', run: function () {
    fscreen('قراءة ليلية', function (v) {
      var on = ftStore('nightread') === true;
      function apply() {
        try {
          document.documentElement.style.setProperty('--bg', on ? '#000000' : '');
          document.documentElement.style.setProperty('--card', on ? '#0b0b0b' : '');
          document.documentElement.style.setProperty('--fg', on ? '#f2c14e' : '');
          document.body.style.background = on ? '#000' : '';
          document.body.style.color = on ? '#f2c14e' : '';
          document.body.classList.toggle('ft-nightread', on);
        } catch (e) { }
      }
      function draw() {
        v.innerHTML = '';
        v.appendChild(el('<div class="ftcard"><div class="q">' + (on ? 'القراءة الليلية شغالة' : 'القراءة الليلية مقفولة') + '</div><div class="a">خلفية سودا وخط أصفر مريح للعين في الضلمة.</div></div>'));
        var b = el('<button class="ftbtn' + (on ? ' ghost' : '') + '">' + (on ? 'اقفلها' : 'شغّلها') + '</button>');
        b.onclick = function () { on = !on; ftStore('nightread', on); apply(); draw(); };
        v.appendChild(b);
        v.appendChild(el('<div class="ftcard"><div class="q">نموذج</div><div class="a">وَقُل رَّبِّ زِدْنِي عِلْمًا — لو الخط مش مريح، غيّر حجمه من شاشة القراءة والخط.</div></div>'));
        v.appendChild(el('<div class="fthint">الإعداد بيتحفظ وبيطبق تاني لما تفتح التطبيق.</div>'));
      }
      apply(); draw();
    });
  }});

  /* ---------- بند ٩٢: خطة حفظ القرآن ---------- */
  FEATURES.push({ key: 'hifzplan', title: 'خطة حفظ القرآن', sub: 'سورة · كل يوم · مراجعة', run: function () {
    fscreen('خطة حفظ القرآن', function (v) {
      var Q = window.QURAN_INDEX || [];
      var plan = ftStore('hifz.plan') || null;
      function draw() {
        v.innerHTML = '';
        if (!Q.length) { v.appendChild(el('<div class="fthint">فهرس السور مش موجود.</div>')); return; }
        if (!plan) {
          v.appendChild(el('<div class="fthint">اختار سورة وعدد آيات في اليوم، والتطبيق يقسم لك الخطة ويحط أيام مراجعة كل ٧ أيام.</div>'));
          var sel = el('<select class="ftin" style="width:100%;padding:10px;border-radius:10px;margin:6px 0"></select>');
          Q.forEach(function (q) { var o = document.createElement('option'); o.value = q.n; o.textContent = q.n + '. ' + q.name + ' (' + q.ayat + ' آية)'; sel.appendChild(o); });
          v.appendChild(sel);
          var per = el('<input class="ftin" type="number" min="1" value="5" style="width:100%;padding:10px;border-radius:10px;margin:6px 0">');
          v.appendChild(per);
          var go = el('<button class="ftbtn">اعمل الخطة</button>');
          go.onclick = function () {
            var q = Q[parseInt(sel.value, 10) - 1] || Q[0];
            var perDay = Math.max(1, parseInt(per.value, 10) || 5);
            var days = [], i = 1, d = 0;
            while (i <= q.ayat) { var to = Math.min(q.ayat, i + perDay - 1); days.push({ i: d, from: i, to: to, type: 'حفظ', st: 'pending' }); i = to + 1; d++; if (d % 7 === 0 && d > 0) days.push({ i: d, from: 1, to: Math.min(q.ayat, i - 1), type: 'مراجعة', st: 'pending' }); }
            plan = { surah: q.n, name: q.name, ayat: q.ayat, perDay: perDay, days: days, start: Date.now(), weak: [] };
            ftStore('hifz.plan', plan); draw();
          };
          v.appendChild(go);
          v.appendChild(el('<div class="fthint">ملاحظة صريحة: نص الآيات نفسه مش مضمّن في التطبيق، فالخطة بتوريك أرقام الآيات والمدى، وتقرا من المصحف الورقي أو من شاشة المصحف بالصفحات.</div>'));
          return;
        }
        var done = plan.days.filter(function (d) { return d.st === 'done'; }).length;
        v.appendChild(el('<div class="ftcard"><div class="q">' + esc(plan.name) + ' — ' + ar(done) + ' من ' + ar(plan.days.length) + ' يوم</div><div class="a">' + ar(plan.perDay) + ' آية في اليوم · بدأت ' + new Date(plan.start).toLocaleDateString('ar-EG') + '</div></div>'));
        var nxt = plan.days.filter(function (d) { return d.st !== 'done'; })[0];
        if (nxt) {
          v.appendChild(el('<div class="ftcard"><div class="q">' + (nxt.type === 'مراجعة' ? 'مراجعة' : 'ورد النهاردة') + '</div><div class="a">من الآية ' + ar(nxt.from) + ' إلى ' + ar(nxt.to) + ' من سورة ' + esc(plan.name) + '</div></div>'));
          var ok = el('<button class="ftbtn">خلّصت</button>');
          ok.onclick = function () { nxt.st = 'done'; nxt.at = Date.now(); ftStore('hifz.plan', plan); draw(); };
          v.appendChild(ok);
          var weak = el('<button class="ftbtn ghost">دي ضعيفة عندي</button>');
          weak.onclick = function () { plan.weak.push({ from: nxt.from, to: nxt.to, at: Date.now() }); ftStore('hifz.plan', plan); v.appendChild(el('<div class="exp">اتسجلت في الضعيف ✔</div>')); };
          v.appendChild(weak);
        } else {
          v.appendChild(el('<div class="ftcard"><div class="q">خلصت الخطة ✔</div><div class="a">تقبّل الله. تقدر تبدأ سورة تانية.</div></div>'));
        }
        if (plan.weak.length) v.appendChild(el('<div class="fthint">' + ar(plan.weak.length) + ' مقطع ضعيف محفوظ للمراجعة.</div>'));
        var rs = el('<button class="ftbtn ghost">ابدأ خطة جديدة</button>');
        rs.onclick = function () { ftStore('hifz.plan', null); plan = null; draw(); };
        v.appendChild(rs);
      }
      draw();
    });
  }});

  /* ---------- بند ٦٧: القصص المترجمة ---------- */
  FEATURES.push({ key: 'trread', title: 'القصص المترجمة', sub: 'فصحى · عامية · English', run: function () {
    fscreen('القصص المترجمة', function (v) {
      var lang = ftStore('storylang') || 'fa';
      var LANGS = [['fa', 'النص الأصلي'], ['am', 'العامية المصرية']];
      function boot() {
        var T = window.TRANS || {};
        var ids = Object.keys(T).sort();
        v.innerHTML = '';
        if (!ids.length) { v.appendChild(el('<div class="fthint">مفيش ترجمات في النسخة دي لحد دلوقتي.</div>')); return; }
        v.appendChild(el('<div class="fthint">' + ar(ids.length) + ' نص مترجم. الترجمة للقسم كله مش لكل كارت.</div>'));
        var bar = el('<div style="display:flex;gap:6px;flex-wrap:wrap;margin:6px 0"></div>');
        LANGS.forEach(function (l) {
          var b = el('<button class="ftpill' + (lang === l[0] ? ' on' : '') + '">' + l[1] + '</button>');
          b.onclick = function () { lang = l[0]; ftStore('storylang', lang); boot(); };
          bar.appendChild(b);
        });
        v.appendChild(bar);
        var inp = el('<input class="ftin" placeholder="دوّر" style="width:100%;padding:10px;border-radius:10px;border:1px solid #ccc;margin:6px 0">');
        v.appendChild(inp);
        var box = el('<div></div>'); v.appendChild(box);
        function render() {
          box.innerHTML = '';
          var q = (inp.value || '').trim();
          ids.filter(function (id) { var t = T[id]; return !q || (t.ta + ' ' + t.fa).indexOf(q) >= 0; }).slice(0, 30).forEach(function (id) {
            var t = T[id];
            var title = (lang === 'am' && t.tam) ? t.tam : t.ta;
            var body = (lang === 'am' && t.am) ? t.am : (lang === 'en' && t.en ? t.en : (t.fa || t.am));
            box.appendChild(el('<div class="ftcard"><div class="q">' + esc(title) + '</div><div class="a">' + esc(String(body || '').slice(0, 600)) + '</div></div>'));
          });
        }
        inp.oninput = render; render();
      }
      if (window.TRANS) boot();
      else { var sc = document.createElement('script'); sc.src = 'data/translations.js'; sc.onload = boot; sc.onerror = function () { v.appendChild(el('<div class="exp">ملف الترجمات مش موجود.</div>')); }; document.body.appendChild(sc); }
    });
  }});

  /* ---------- بندا ٤ و١٢: كل الأقسام بالترتيب + صفحة واحدة تتسحب ---------- */
  FEATURES.push({ key: 'sectionsall', title: 'الأقسام كلها', sub: 'بالترتيب · اختيار إجابة · صفحة واحدة', run: function () {
    fscreen('الأقسام كلها', function (v) {
      ready(function (b) {
        var PM = (W.SECMETA && W.SECMETA.p) || [];
        var mode = ftStore('sectionsall.mode') || 'quiz';
        var bySec = {};
        (b || []).forEach(function (c) { var s = (c.sec || [])[0]; if (s !== undefined) (bySec[s] = bySec[s] || []).push(c); });
        var secs = PM.map(function (x, i) { return { i: i, name: String(x[1] || x[0] || ('قسم ' + (i + 1))), cards: bySec[i] || [] }; }).filter(function (s) { return s.cards.length; });
        var pos = 0, qi = 0, picked = null;
        function draw() {
          v.innerHTML = '';
          var bar = el('<div style="display:flex;gap:6px;flex-wrap:wrap;margin:6px 0"></div>');
          [['quiz', 'الأقسام بالترتيب + اختيار إجابة'], ['page', 'صفحة واحدة تتسحب']].forEach(function (m) {
            var bt = el('<button class="ftpill' + (mode === m[0] ? ' on' : '') + '">' + m[1] + '</button>');
            bt.onclick = function () { mode = m[0]; ftStore('sectionsall.mode', mode); pos = 0; qi = 0; picked = null; draw(); };
            bar.appendChild(bt);
          });
          v.appendChild(bar);
          v.appendChild(el('<div class="fthint">' + ar(secs.length) + ' قسم فيهم ' + ar(secs.reduce(function (s, x) { return s + x.cards.length; }, 0)) + ' بطاقة</div>'));
          if (!secs.length) { v.appendChild(el('<div class="fthint">مفيش محتوى.</div>')); return; }
          if (mode === 'page') {
            var box = el('<div style="max-height:70vh;overflow:auto;-webkit-overflow-scrolling:touch"></div>');
            secs.forEach(function (s) {
              box.appendChild(el('<div class="ftsec">' + esc(s.name) + ' (' + ar(s.cards.length) + ')</div>'));
              s.cards.forEach(function (c) {
                box.appendChild(el('<div class="ftcard"><div class="q">' + esc(String(c.title || c.q || '')) + '</div><div class="a">' + esc(String(c.body || c.a || '')) + '</div></div>'));
              });
            });
            v.appendChild(box);
            return;
          }
          var s = secs[pos] || secs[0];
          v.appendChild(el('<div class="ftpill">قسم ' + ar(pos + 1) + ' من ' + ar(secs.length) + ': ' + esc(s.name) + '</div>'));
          var c = s.cards[qi % s.cards.length];
          var q = String(c.title || c.q || ''), a = String(c.body || c.a || '');
          v.appendChild(el('<div class="ftcard"><div class="q">' + esc(q) + '</div></div>'));
          var opts = [a];
          for (var k = 1; k < 4; k++) { var o = s.cards[(qi + k * 3) % s.cards.length]; var t = String(o.body || o.a || ''); if (t && opts.indexOf(t) < 0) opts.push(t); }
          opts = opts.slice(0, 4).sort(function () { return Math.random() - 0.5; });
          var ob = el('<div style="display:flex;flex-direction:column;gap:8px"></div>');
          opts.forEach(function (o) {
            var bt = el('<button class="ftbtn ghost" style="text-align:right">' + esc(o.slice(0, 140)) + (o.length > 140 ? '…' : '') + '</button>');
            bt.onclick = function () {
              picked = (o === a);
              ob.querySelectorAll('button').forEach(function (x) { x.disabled = true; x.style.opacity = .55; });
              bt.style.opacity = 1; bt.style.borderColor = picked ? '#2e9e5b' : '#c0392b';
              v.appendChild(el('<div class="exp">' + (picked ? 'صح ✔' : 'الإجابة الصح: ' + esc(a.slice(0, 180))) + '</div>'));
              var nx = el('<button class="ftbtn">اللي بعده</button>');
              nx.onclick = function () {
                picked = null;
                qi++;
                if (qi % s.cards.length === 0) { pos = (pos + 1) % secs.length; qi = 0; }
                draw();
              };
              v.appendChild(nx);
            };
            ob.appendChild(bt);
          });
          v.appendChild(ob);
          var nav = el('<div style="display:flex;gap:8px;margin-top:8px"></div>');
          var pv = el('<button class="ftbtn ghost">قسم قبل</button>'), nv = el('<button class="ftbtn ghost">قسم بعد</button>');
          pv.onclick = function () { pos = (pos - 1 + secs.length) % secs.length; qi = 0; draw(); };
          nv.onclick = function () { pos = (pos + 1) % secs.length; qi = 0; draw(); };
          nav.appendChild(pv); nav.appendChild(nv); v.appendChild(nav);
        }
        draw();
      });
    });
  }});


  /* ---------- بند ٣١٢: صفحة المصحف (٦٠٤ صفحة) ---------- */
  function ftLoadJS(src, cb) {
    var sc = document.createElement('script'); sc.src = src;
    sc.onload = cb; sc.onerror = function () { cb(true); };
    document.body.appendChild(sc);
  }
  function ftAyahWords() {
    if (window.__AYAHW) return window.__AYAHW;
    var m = {}, ws = (window.QWORDS && window.QWORDS.words) || [];
    for (var i = 0; i < ws.length; i++) {
      var w = ws[i], vs = String(w.v || '').split(' ');
      for (var j = 0; j < vs.length; j++) {
        var q = vs[j].split(':'); if (q.length < 3) continue;
        var key = q[0] + ':' + q[1];
        (m[key] = m[key] || []).push([+q[2], w.d || w.k]);
      }
    }
    for (var k in m) m[k].sort(function (a, b) { return a[0] - b[0]; });
    window.__AYAHW = m; return m;
  }
  function ftAyahText(s, a) { var m = ftAyahWords(), arr = m[s + ':' + a] || []; return arr.map(function (x) { return x[1]; }).join(' '); }

  FEATURES.push({ key: 'mushafpage', title: 'صفحة المصحف', sub: '٦٠٤ صفحة · اقرأ وأكمل من حيث وقفت', run: function () {
    fscreen('صفحة المصحف', function (v) {
      var P = window.MUSHAF_PAGES, W = window.QWORDS;
      function draw() {
        v.innerHTML = '';
        if (!P || !W) { v.appendChild(el('<div class="fthint">بيانات المصحف بتتحمّل… لو الشاشة فضلت كده جرّب تفتحها تاني.</div>')); return; }
        var idx = 0;
        try { var sv = parseInt(localStorage.getItem('feat.mushaf.page') || '0', 10); if (sv >= 1 && sv <= P.length) idx = sv - 1; } catch (e) {}
        var nav = el('<div style="display:flex;gap:6px;align-items:center;margin-bottom:8px"></div>');
        var prev = el('<button class="ftbtn ghost">‹ السابقة</button>');
        var next = el('<button class="ftbtn ghost">التالية ›</button>');
        var inp = el('<input class="ftin" type="number" min="1" max="' + P.length + '" style="width:70px;text-align:center;padding:6px;border-radius:10px;border:1px solid #ccc">');
        var go = el('<button class="ftbtn">افتح</button>');
        nav.appendChild(prev); nav.appendChild(inp); nav.appendChild(go); nav.appendChild(next);
        v.appendChild(nav);
        var body = el('<div></div>'); v.appendChild(body);
        var foot = el('<div class="fthint"></div>'); v.appendChild(foot);
        function render() {
          var pg = P[idx]; body.innerHTML = '';
          try { localStorage.setItem('feat.mushaf.page', String(pg.p)); } catch (e) {}
          inp.value = pg.p;
          var head = el('<div class="ftcard"><div class="ftq">صفحة ' + ar(pg.p) + ' — ' + esc((window.SURA_NAMES && window.SURA_NAMES[pg.s - 1]) || '') + '</div><div class="ftsec">من ' + esc((window.SURA_NAMES && window.SURA_NAMES[pg.s - 1]) || '') + ' ' + ar(pg.a) + ' إلى ' + esc((window.SURA_NAMES && window.SURA_NAMES[pg.es - 1]) || '') + ' ' + ar(pg.ea) + '</div></div>');
          body.appendChild(head);
          var box = el('<div class="ftcard" style="line-height:2.1;font-size:20px;text-align:right"></div>');
          var n = pg.n || [pg.s];
          var html = '';
          n.forEach(function (sx) {
            var meta = (window.QURAN && window.QURAN.meta && window.QURAN.meta[sx - 1]) || {};
            var start = (sx === pg.s) ? pg.a : 1;
            var end = (sx === pg.es) ? pg.ea : (meta.c || pg.ea);
            html += '<div class="ftsec" style="text-align:center;font-size:16px;margin:8px 0">سورة ' + esc((window.SURA_NAMES && window.SURA_NAMES[sx - 1]) || sx) + '</div>';
            for (var a = start; a <= end; a++) {
              var tx = ftAyahText(sx, a);
              html += '<span>' + esc(tx || '') + ' <span style="color:#25d08c">﴿' + ar(a) + '﴾</span> </span>';
            }
          });
          box.innerHTML = html;
          body.appendChild(box);
          foot.textContent = 'صفحة ' + ar(pg.p) + ' من ' + ar(P.length) + ' · النص من فهرس كلمات القرآن (نص عثماني).';
        }
        prev.onclick = function () { if (idx > 0) { idx--; render(); } };
        next.onclick = function () { if (idx < P.length - 1) { idx++; render(); } };
        go.onclick = function () { var n2 = parseInt(inp.value, 10); if (n2 >= 1 && n2 <= P.length) { idx = n2 - 1; render(); } };
        render();
      }
      var need = 2, got = 0;
      function step(err) { if (err) { v.appendChild(el('<div class="exp">ملف بيانات المصحف مش موجود في النسخة دي.</div>')); return; } if (++got >= need) draw(); }
      if (window.MUSHAF_PAGES && window.QWORDS) draw();
      else {
        if (window.MUSHAF_PAGES) step(); else ftLoadJS('data/mushaf_pages.js', step);
        if (window.QWORDS) step(); else ftLoadJS('data/quran_words.js', step);
      }
    });
  }});

  /* ---------- بند ٢١٩: كلمات القرآن (بحث بالكلمة أو الجذر) ---------- */
  function ftNormAr(x) {
    var s = String(x || '');
    s = s.replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '');
    s = s.replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي');
    return s.trim();
  }
  FEATURES.push({ key: 'qwords', title: 'كلمات القرآن', sub: 'فهرس ١٤٦٣٤ كلمة و١٦٣٥ جذر', run: function () {
    fscreen('كلمات القرآن', function (v) {
      function draw() {
        v.innerHTML = '';
        var D = window.QWORDS;
        if (!D) { v.appendChild(el('<div class="fthint">الفهرس بيتحمّل…</div>')); return; }
        v.appendChild(el('<div class="fthint">' + ar(D.words.length) + ' كلمة · ' + ar(D.meta && D.meta.counts ? D.meta.counts.tokens : 0) + ' ورود · ' + ar(D.meta && D.meta.counts ? D.meta.counts.roots : 0) + ' جذر. اكتب كلمة أو جذر.</div>'));
        var inp = el('<input class="ftin" placeholder="اكتب كلمة أو جذر" style="width:100%;padding:12px;border-radius:12px;border:1px solid #ccc;margin:6px 0">');
        v.appendChild(inp);
        var out = el('<div></div>'); v.appendChild(out);
        function showAyah(sx, a, widx) {
          fscreen('آية', function (v2) {
            var arr = (ftAyahWords()[sx + ':' + a] || []);
            var html = '';
            arr.forEach(function (x) {
              var w = esc(x[1]);
              if (x[0] === widx) w = '<mark style="background:#25d08c;color:#04140c;border-radius:6px;padding:0 4px">' + w + '</mark>';
              html += w + ' ';
            });
            v2.appendChild(el('<div class="ftcard" style="line-height:2.2;font-size:20px;text-align:right">' + html + '<span style="color:#25d08c">﴿' + ar(a) + '﴾</span></div>'));
            v2.appendChild(el('<div class="ftsec">سورة ' + esc((window.SURA_NAMES && window.SURA_NAMES[sx - 1]) || sx) + ' — الآية ' + ar(a) + '</div>'));
          });
        }
        function showPositions(w) {
          fscreen(esc(w.d || w.k), function (v2) {
            var pos = String(w.v || '').split(' ').filter(Boolean);
            v2.appendChild(el('<div class="ftcard"><div class="ftq">' + esc(w.d || w.k) + '</div><div class="ftsec">الجذر: ' + esc(w.r || 'بدون جذر') + ' · عدد المرات: ' + ar(w.n || pos.length) + '</div></div>'));
            v2.appendChild(el('<div class="fthint">اضغط على أي موضع يفتح الآية والكلمة معلّمة.</div>'));
            pos.slice(0, 300).forEach(function (ps) {
              var q = ps.split(':'); if (q.length < 3) return;
              var sx = +q[0], a = +q[1], wi = +q[2];
              var row = el('<div class="ftrow"><div>' + esc((window.SURA_NAMES && window.SURA_NAMES[sx - 1]) || sx) + ' ' + ar(a) + '</div><div class="c">' + ar(wi) + '</div></div>');
              row.onclick = function () { showAyah(sx, a, wi); };
              v2.appendChild(row);
            });
          });
        }
        function render() {
          out.innerHTML = '';
          var q = ftNormAr(inp.value);
          if (!q) { out.appendChild(el('<div class="fthint">مثال: الكوثر، صبر، كثر.</div>')); return; }
          var exact = [], pre = [], byRoot = [];
          D.words.forEach(function (w) {
            if (w.k === q) exact.push(w);
            else if (w.k.indexOf(q) === 0) pre.push(w);
            if (w.r && w.r === q) byRoot.push(w);
          });
          if (exact.length) {
            out.appendChild(el('<div class="ftsec">الكلمة</div>'));
            exact.forEach(function (w) { var r = el('<div class="ftrow"><div>' + esc(w.d || w.k) + ' <span class="c">(' + ar(w.n) + ')</span></div><div class="c">' + esc(w.r || '') + '</div></div>'); r.onclick = function () { showPositions(w); }; out.appendChild(r); });
          }
          if (byRoot.length) {
            out.appendChild(el('<div class="ftsec">كلمات تحت الجذر «' + esc(q) + '» — ' + ar(byRoot.length) + '</div>'));
            byRoot.slice(0, 60).forEach(function (w) { var r = el('<div class="ftrow"><div>' + esc(w.d || w.k) + '</div><div class="c">' + ar(w.n) + '</div></div>'); r.onclick = function () { showPositions(w); }; out.appendChild(r); });
          }
          if (!exact.length && pre.length) {
            out.appendChild(el('<div class="ftsec">قريب من «' + esc(q) + '» — ' + ar(pre.length) + '</div>'));
            pre.slice(0, 60).forEach(function (w) { var r = el('<div class="ftrow"><div>' + esc(w.d || w.k) + '</div><div class="c">' + ar(w.n) + '</div></div>'); r.onclick = function () { showPositions(w); }; out.appendChild(r); });
          }
          if (!exact.length && !byRoot.length && !pre.length) out.appendChild(el('<div class="fthint">مفيش نتيجة للكلمة دي في الفهرس.</div>'));
        }
        inp.oninput = render;
        render();
      }
      if (window.QWORDS) draw(); else ftLoadJS('data/quran_words.js', function (e) { if (e) v.appendChild(el('<div class="exp">الفهرس مش موجود في النسخة دي.</div>')); else draw(); });
    });
  }});

  /* ---------- بند ٦٠: الجنة بالصور ---------- */
  FEATURES.push({ key: 'jannahpics', title: 'الجنة بالصور', sub: '٢٦ مشهد بالوصف والآيات', run: function () {
    fscreen('الجنة بالصور', function (v) {
      function draw() {
        v.innerHTML = '';
        var J = window.JANNAH;
        if (!J) { v.appendChild(el('<div class="fthint">المشاهد بتتحمّل…</div>')); return; }
        v.appendChild(el('<div class="fthint">' + ar(J.scenes.length) + ' مشهد. الصور توضيحية مرسومة، مش صور حقيقية.</div>'));
        J.scenes.forEach(function (s) {
          var box = el('<div class="ftcard"></div>');
          box.appendChild(el('<img src="assets/jannah/' + esc(s.img) + '" alt="' + esc(s.title) + '" style="width:100%;height:auto;display:block;border-radius:14px;margin-bottom:8px">'));
          box.appendChild(el('<div class="ftq">' + esc(s.title) + '</div>'));
          box.appendChild(el('<div class="fta">' + esc(s.desc) + '</div>'));
          (s.quran || []).forEach(function (q) { box.appendChild(el('<div class="ftsec">﴿' + esc(q.text) + '﴾ — سورة ' + esc(q.ref) + '</div>')); });
          (s.hadith || []).forEach(function (h) { box.appendChild(el('<div class="ftsec">«' + esc(h.text) + '» — ' + esc(h.book) + (h.no ? ' (' + esc(h.no) + ')' : '') + '</div>')); });
          v.appendChild(box);
        });
      }
      if (window.JANNAH) draw(); else ftLoadJS('data/jannah_scenes.js', function (e) { if (e) v.appendChild(el('<div class="exp">ملف المشاهد مش موجود.</div>')); else draw(); });
    });
  }});


  /* ---------- بند ٣٥٠: التقويم الشخصي ---------- */
  FEATURES.push({ key: 'personalcal', title: 'تقويمي الشخصي', sub: 'ميلادي وجوازي وذكرايي', run: function () {
    fscreen('تقويمي الشخصي', function (v) {
      var KEY = 'cal.personal';
      function load() { var a = ftStore(KEY); return Array.isArray(a) ? a : []; }
      function save(a) { ftStore(KEY, a); }
      function daysTo(dstr) {
        var now = new Date(); now.setHours(0, 0, 0, 0);
        var p = String(dstr).split('-'); if (p.length < 3) return null;
        var m = +p[1], d = +p[2];
        var nx = new Date(now.getFullYear(), m - 1, d);
        if (nx < now) nx = new Date(now.getFullYear() + 1, m - 1, d);
        return Math.round((nx - now) / 86400000);
      }
      function draw() {
        v.innerHTML = '';
        v.appendChild(el('<div class="fthint">التواريخ بتتسجل على الجهاز بس. مفيش نت ومفيش حساب.</div>'));
        var list = load().sort(function (a, b) { return (daysTo(a.date) || 9999) - (daysTo(b.date) || 9999); });
        if (!list.length) v.appendChild(el('<div class="fthint">لسه مفيش تواريخ. ضيف أول واحد تحت.</div>'));
        list.forEach(function (it, i) {
          var d = daysTo(it.date);
          var row = el('<div class="ftcard"><div class="ftq">' + esc(it.title) + '</div><div class="ftsec">' + esc(it.kind || '') + ' · ' + esc(it.date) + (d === 0 ? ' · النهاردة' : (d === null ? '' : ' · باقي ' + ar(d) + ' يوم')) + '</div></div>');
          var del = el('<button class="ftbtn ghost">امسح</button>');
          del.onclick = function () { var a = load(); a.splice(i, 1); save(a); draw(); };
          row.appendChild(del);
          v.appendChild(row);
        });
        var t = el('<input class="ftin" placeholder="اسم المناسبة (مثال: ميلادي)" style="width:100%;padding:10px;border-radius:10px;border:1px solid #ccc;margin:8px 0 6px">');
        var dt = el('<input class="ftin" type="date" style="width:100%;padding:10px;border-radius:10px;border:1px solid #ccc;margin-bottom:6px">');
        var kd = el('<input class="ftin" placeholder="النوع (ميلاد / جواز / ذكرى)" style="width:100%;padding:10px;border-radius:10px;border:1px solid #ccc;margin-bottom:6px">');
        var add = el('<button class="ftbtn">ضيف التاريخ</button>');
        add.onclick = function () {
          if (!t.value.trim() || !dt.value) { return; }
          var a = load(); a.push({ title: t.value.trim(), date: dt.value, kind: kd.value.trim() || 'ذكرى' }); save(a); draw();
        };
        v.appendChild(t); v.appendChild(dt); v.appendChild(kd); v.appendChild(add);
      }
      draw();
    });
  }});

  /* ---------- بند ٣٥١: اقتراحات ذكية ---------- */
  FEATURES.push({ key: 'smartrec', title: 'اقتراحات ذكية', sub: 'قصص شبه اللي قريته', run: function () {
    fscreen('اقتراحات ذكية', function (v) {
      ready(function (b) {
        v.innerHTML = '';
        if (!b || !b.length) { v.appendChild(el('<div class="fthint">المحتوى لسه بيتحمّل، جرّب تاني بعد لحظة.</div>')); return; }
        var PM = (W.SECMETA && W.SECMETA.p) || [];
        var byId = {};
        b.forEach(function (c) { var sid = (c.sec || [])[0]; if (sid !== undefined && sid !== null) (byId[sid] = byId[sid] || []).push(c); });
        var seen = {}; try { seen = (ftSeenCards().__n) || {}; } catch (e) {}
        var lastId = ftStore('last.sec');
        if (lastId === undefined || lastId === null || !byId[lastId]) {
          var best = -1; lastId = null;
          Object.keys(seen).forEach(function (k) { if (seen[k] > best) { best = seen[k]; lastId = k; } });
        }
        if (lastId === null) { var ks = Object.keys(byId); lastId = ks.length ? ks[0] : null; }
        function nameOf(id) { for (var i = 0; i < PM.length; i++) if (String(PM[i][0]) === String(id)) return String(PM[i][1] || ''); return ''; }
        var base = nameOf(lastId) || 'البداية';
        v.appendChild(el('<div class="fthint">لأنك قريت «' + esc(base) + '» — دي أقسام شبهها.</div>'));
        var STOP = { 'من': 1, 'في': 1, 'على': 1, 'عن': 1, 'إلى': 1, 'أن': 1, 'الذي': 1, 'التي': 1, 'ما': 1, 'و': 1, 'مع': 1, 'كل': 1 };
        function toks(x) { return String(x || '').split(/[^\w\u0600-\u06FF]+/).filter(function (w) { return w.length >= 3 && !STOP[w]; }); }
        var bt = toks(base);
        var scored = [];
        PM.forEach(function (row) {
          var id = row[0], nm = String(row[1] || '');
          if (!nm || String(id) === String(lastId)) return;
          var nt = toks(nm), sc = 0;
          bt.forEach(function (w) { if (nt.indexOf(w) >= 0) sc += 3; });
          nt.forEach(function (w) { if (base.indexOf(w) >= 0) sc += 1; });
          var n = (byId[id] || []).length;
          scored.push([sc * 10 + Math.min(n, 40), id, nm, n]);
        });
        scored.sort(function (a, c) { return c[0] - a[0]; });
        scored.slice(0, 6).forEach(function (row) {
          var id = row[1], nm = row[2], n = row[3], cs = byId[id] || [];
          var card = el('<div class="ftcard"><div class="ftq">' + esc(nm) + '</div><div class="ftsec">' + ar(n) + ' كارت</div></div>');
          cs.slice(0, 2).forEach(function (c) { card.appendChild(el('<div class="fta">' + esc(String(c.q || '').slice(0, 90)) + '</div>')); });
          var b1 = el('<button class="ftbtn ghost">افتح أول ٥ كروت</button>');
          b1.onclick = function () { fscreen(nm, function (v2) { cs.slice(0, 5).forEach(function (c) { v2.appendChild(el(cardHTML(c))); }); }); };
          card.appendChild(b1);
          v.appendChild(card);
        });
        if (!scored.length) v.appendChild(el('<div class="fthint">مفيش أقسام تانية تقترحها دلوقتي.</div>'));
      });
    });
  }});

  W.__FT_ALL = FEATURES.slice();
  (function () { var hid = ftStore('fthidden') || []; if (!hid.length) return; for (var i = FEATURES.length - 1; i >= 0; i--) { if (hid.indexOf(FEATURES[i].key) >= 0) FEATURES.splice(i, 1); } })();
  W.__FT_FEATURES = FEATURES;

  var mo = new MutationObserver(function () { try { injectHome(); } catch (e) {} try { scheduleDigits(); } catch (e) {} });
  function boot() {
    try { mo.observe(document.body, { childList: true, subtree: true }); } catch (e) {}
    injectHome();
    try { applyDigits(); } catch (e) {}
    try { applyBig(); } catch (e) {}
    try { fab(); } catch (e) {}
    try { if (/(?:^|[#&])dig=1/.test(String(location.hash || ''))) jset('feat.ardigits', true); } catch (e) {}
    var m = /(?:^|[#&])ft=([a-z0-9]+)/.exec(String(location.hash || ''));
    if (m) { ready(function () { openFeature(m[1]); }); }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
