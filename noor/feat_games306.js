/* نور الإيمان — محرك الألعاب الكامل (٣٠٦ لعبة)
   ملف مستقل: ما بيعدّلش feat.js ولا app.js، وما بيطلبش أي مكتبة خارجية ولا إنترنت.
   المحتوى كله من بيانات التطبيق الموجودة: MCQ_K / SECTIONS / SURA_NAMES / JUZ30 /
   SALAH_STEPS / ADHKAR / QASAS / FT_PROPHETS / GAMEC.
   التسجيل: ميزة واحدة اسمها games306 في __FT_FEATURES، والدخول لكل لعبة عن طريق
   W.__G306.open(id) أو من داخل الشاشة. ES5 فقط، أوفلاين ١٠٠٪. */
(function (W, D) {
  'use strict';
  if (!W || !D) { return; }
  if (W.__G306) { return; }

  /* ================= أدوات عامة ================= */
  function el(h) { var d = D.createElement('div'); d.innerHTML = String(h == null ? '' : h).trim(); return d.firstChild; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var AR = '٠١٢٣٤٥٦٧٨٩';
  function ar(n) { return String(n == null ? '' : n).replace(/[0-9]/g, function (d) { return AR.charAt(+d); }); }
  function shuf(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function uniq(a) { var s = {}, o = []; for (var i = 0; i < a.length; i++) { var k = String(a[i]); if (!s[k]) { s[k] = 1; o.push(a[i]); } } return o; }
  function norm(s) {
    return String(s == null ? '' : s).replace(/[\u064B-\u0652\u0670\u06D6-\u06ED\u0640]/g, '')
      .replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627').replace(/\u0649/g, '\u064A')
      .replace(/\u0629/g, '\u0647').replace(/\s+/g, ' ').trim().toLowerCase();
  }
  function cut(s, n) { s = String(s == null ? '' : s); return s.length > n ? s.slice(0, n - 1) + '…' : s; }
  function get(k, d) { try { var v = W.localStorage.getItem('g306.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
  function set(k, v) { try { W.localStorage.setItem('g306.' + k, JSON.stringify(v)); } catch (e) {} }

  /* ================= ستايل ================= */
  var SID = 'g306_style';
  function style() {
    if (D.getElementById(SID)) { return; }
    var s = D.createElement('style'); s.id = SID;
    s.textContent = [
      '#g306ov{position:fixed;inset:0;z-index:99990;background:#0b1116;color:#e9f5ee;display:flex;flex-direction:column;font-family:inherit}',
      '#g306ov *{box-sizing:border-box;-webkit-tap-highlight-color:transparent}',
      '.g306bar{display:flex;align-items:center;gap:8px;padding:10px 12px;background:#0f1a22;border-bottom:1px solid rgba(255,255,255,.10);flex:0 0 auto}',
      '.g306bar b{flex:1;font-size:16px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
      '.g306x{background:#16232c;border:1px solid rgba(255,255,255,.14);color:#e9f5ee;border-radius:10px;padding:8px 12px;font-size:15px}',
      '.g306body{flex:1 1 auto;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:12px 12px 90px}',
      '.g306hint{color:#9fb3ad;font-size:13px;line-height:1.6;margin:0 0 10px}',
      '.g306q{background:#12202a;border:1px solid rgba(255,255,255,.12);border-radius:14px;padding:12px;margin:0 0 10px}',
      '.g306q .t{font-size:19px;line-height:1.65;font-weight:600}',
      '.g306q .m{color:#9fb3ad;font-size:13px;margin-bottom:6px}',
      '.g306b{display:block;width:100%;text-align:right;padding:14px;border-radius:12px;border:1px solid rgba(255,255,255,.18);background:#0e1116;color:#e9f5ee;font-size:16px;line-height:1.5;margin:0 0 8px;font-family:inherit}',
      '.g306b.ok{background:#12351f;border-color:#2f8f52}',
      '.g306b.bad{background:#3a1517;border-color:#a33}',
      '.g306b.sel{border-color:#3fa46a;background:#12251b}',
      '.g306b:disabled{opacity:.75}',
      '.g306hud{display:flex;gap:8px;flex-wrap:wrap;align-items:center;font-size:13px;color:#9fb3ad;margin-bottom:8px}',
      '.g306hud b{color:#e9f5ee}',
      '.g306grid{display:grid;gap:8px}',
      '.g306tile{min-height:64px;border-radius:12px;border:1px solid rgba(255,255,255,.18);background:#0e1116;color:#e9f5ee;font-size:15px;padding:8px;line-height:1.35;display:flex;align-items:center;justify-content:center;text-align:center;overflow:hidden;font-family:inherit}',
      '.g306tile.up{background:#182634}',
      '.g306tile.ok{background:#12351f;border-color:#2f8f52}',
      '.g306tile.bad{background:#3a1517;border-color:#a33}',
      '.g306fb{margin:10px 0;padding:12px;border-radius:12px;font-size:14px;line-height:1.6}',
      '.g306fb.good{background:#0f2a1a;border:1px solid #2f8f52}',
      '.g306fb.bad{background:#2a1114;border:1px solid #a33}',
      '.g306res{text-align:center;padding:18px 10px}',
      '.g306res .big{font-size:40px;margin:6px 0;color:#e8c469;letter-spacing:4px}',
      '.g306row{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}',
      '.g306row button{flex:1 1 auto}',
      '.g306input{width:100%;padding:14px;border-radius:12px;border:1px solid rgba(255,255,255,.18);background:#0e1116;color:#e9f5ee;font-size:17px;font-family:inherit}',
      '.g306li{display:flex;align-items:center;gap:10px;padding:13px 12px;border-bottom:1px solid rgba(255,255,255,.08)}',
      '.g306li .n{flex:1;font-size:16px}',
      '.g306li .c{color:#9fb3ad;font-size:12px}',
      '.g306li .s{color:#e8c469;font-size:13px;min-width:34px;text-align:left}',
      '.g306chip{display:inline-block;padding:7px 11px;margin:0 0 6px 6px;border-radius:20px;border:1px solid rgba(255,255,255,.16);background:#131e26;font-size:13px;color:#cfe3d8}',
      '.g306chip.on{background:#1d3a28;border-color:#3fa46a;color:#e9f5ee}',
      '.g306cols{display:flex;gap:8px}',
      '.g306col{flex:1;min-width:0}',
      '.g306zone{min-height:70px;border:1px dashed rgba(255,255,255,.22);border-radius:12px;padding:8px;font-size:13px;color:#9fb3ad}',
      '.g306zone .it{background:#182634;border-radius:8px;padding:6px 8px;margin:4px 0;color:#e9f5ee;font-size:13px}',
      '.g306svg{display:block;margin:0 auto;touch-action:none}'
    ].join('');
    D.head.appendChild(s);
  }

  /* ================= البنك ================= */
  var BANK = null;
  function vref(t) {
    if (typeof t !== 'string' || t.charAt(0) !== '@') { return t; }
    var m = /^@(\d+):(\d+)$/.exec(t); if (!m) { return t; }
    var sn = W.SURA_NAMES || [], su = +m[1];
    if (su >= 1 && su <= sn.length) { return 'سورة ' + sn[su - 1] + ' — الآية ' + ar(m[2]); }
    return t;
  }
  function bank() {
    if (BANK) { return BANK; }
    var K = W.MCQ_K || {}, SEC = W.SECTIONS || {}, keys = Object.keys(K), out = [];
    if (!keys.length) { return null; }
    var PM = (W.SECMETA && W.SECMETA.p) || [], pName = {};
    PM.forEach(function (x) { pName[x[0]] = x[1]; });
    keys.forEach(function (kind) {
      var o = K[kind]; if (!o || !o.s || !o.r) { return; }
      var S = o.s, sk = SEC[kind] || [], counts = [], ci;
      for (ci = 0; ci < sk.length; ci += 2) { counts.push(sk[ci]); }
      var hasSec = Object.keys(pName).length > 0 && sk.length > 2;
      var secNo = -1, left = 0;
      for (var i = 0; i < o.r.length; i++) {
        var r = o.r[i];
        if (left <= 0) { secNo++; left = counts[secNo] || 1; }
        left--;
        var q = vref(S[r[1]]), a = vref(S[r[2]]);
        if (!q || !a) { continue; }
        var sec = null;
        if (hasSec) { var sid = sk[i * 2 + 1]; if (pName[sid]) { sec = [sid, pName[sid]]; } }
        out.push({
          q: q, a: a,
          w: (r[3] || []).map(function (j) { return vref(S[j]); }),
          ex: (r[4] >= 0 ? vref(S[r[4]]) : ''),
          topic: (r[6] >= 0 ? S[r[6]] : ''),
          sec: sec, id: kind + ':' + i
        });
      }
    });
    BANK = out;
    return BANK;
  }
  function sample(n, filter) {
    var b = bank() || [];
    var pool = filter ? b.filter(filter) : b;
    if (pool.length < n) { pool = b; }
    return shuf(pool).slice(0, n);
  }
  function shortCards(n) {
    var b = bank() || [];
    var pool = b.filter(function (c) { return c.a && c.a.length <= 40 && c.q.length <= 120; });
    return shuf(pool.length > 60 ? pool : b).slice(0, n);
  }

  /* ================= التقدّم ================= */
  function prog(id) { var p = get('p', {}); return p[id] || { best: 0, plays: 0, done: 0 }; }
  function saveProg(id, stars, score, total) {
    var p = get('p', {});
    var r = p[id] || { best: 0, plays: 0, done: 0 };
    r.plays++;
    if (score > r.best) { r.best = score; }
    if (stars > (r.stars || 0)) { r.stars = stars; }
    if (total && score >= total) { r.done = 1; }
    r.last = Date.now();
    p[id] = r; set('p', p);
  }
  function favList() { return get('fav', {}); }
  function toggleFav(id) { var f = get('fav', {}); if (f[id]) { delete f[id]; } else { f[id] = 1; } set('fav', f); return !!f[id]; }
  function mistakes() { return get('wrong', []); }
  function addMistake(card) {
    if (!card) { return; }
    var w = get('wrong', []);
    for (var i = 0; i < w.length; i++) { if (w[i].id === card.id) { return; } }
    w.unshift({ id: card.id, q: card.q, a: card.a, t: Date.now() });
    set('wrong', w.slice(0, 300));
  }
  function dropMistake(id) { var w = get('wrong', []).filter(function (x) { return x.id !== id; }); set('wrong', w); }

  /* ================= شاشة ================= */
  var stack = [];
  function screen(title, build, opts) {
    style();
    var ov = el('<div id="g306ov" data-g306="1"></div>');
    var bar = el('<div class="g306bar"><button class="g306x" type="button">‹ رجوع</button><b>' + esc(title) + '</b><button class="g306x" type="button">×</button></div>');
    var body = el('<div class="g306body"></div>');
    ov.appendChild(bar); ov.appendChild(body);
    D.body.appendChild(ov);
    stack.push(ov);
    var bs = bar.querySelectorAll('button');
    bs[0].onclick = function () { close(); };
    bs[1].onclick = function () { closeAll(); };
    try { build(body, ov); } catch (e) {
      body.appendChild(el('<div class="g306fb bad">حصل خطأ في الشاشة: ' + esc(e && e.message) + '</div>'));
    }
    return ov;
  }
  function close() { var o = stack.pop(); if (o && o.parentNode) { o.parentNode.removeChild(o); } }
  function closeAll() { while (stack.length) { close(); } }

  function feedback(box, good, txt) {
    box.className = 'g306fb ' + (good ? 'good' : 'bad');
    box.innerHTML = txt;
  }
  function result(v, title, score, total, again, backToHub) {
    v.innerHTML = '';
    var pct = total ? Math.round(score / total * 100) : 0;
    var stars = pct >= 90 ? 3 : pct >= 70 ? 2 : pct >= 40 ? 1 : 0;
    var s = '';
    for (var i = 0; i < 3; i++) { s += i < stars ? '★' : '☆'; }
    var box = el('<div class="g306res"><div class="big">' + s + '</div>' +
      '<div style="font-size:17px">' + esc(title) + '</div>' +
      '<div style="font-size:22px;margin:10px 0">' + ar(score) + ' من ' + ar(total) + '</div></div>');
    var row = el('<div class="g306row"></div>');
    var b1 = el('<button class="g306b" type="button">العب تاني</button>'); b1.onclick = again;
    var b2 = el('<button class="g306b" type="button">رجوع للألعاب</button>'); b2.onclick = backToHub || close;
    row.appendChild(b1); row.appendChild(b2);
    v.appendChild(box); v.appendChild(row);
  }

  /* ================= خريطة الميكانيكا ================= */
  /* كل لعبة من الـ٣٠٦ ليها إعدادات. الإعداد بيفرّق اللعب فعلًا مش الاسم بس. */
  function cfgFor(g) { return (W.__G306CFG || {})[g.id] || { e: 'quiz', n: 10 }; }

  /* ================= محركات ================= */
  var E = {};

  /* --- ١) اختيار من متعدد: الأساس لكل ألعاب الأسئلة --- */
  function opts4(card, pool) {
    var o = [card.a], tries = 0;
    while (o.length < 4 && tries < 60) {
      tries++;
      var c = pick(pool);
      if (!c || !c.a) { continue; }
      if (norm(c.a) === norm(card.a)) { continue; }
      if (o.some(function (x) { return norm(x) === norm(c.a); })) { continue; }
      o.push(c.a);
    }
    while (o.length < 3) { o.push(o[0] + ' '); }
    return shuf(o);
  }
  E.quiz = function (v, cfg, g, done) {
    var n = cfg.n || 10, pool = bank() || [];
    if (!pool.length) { v.appendChild(el('<div class="g306hint">المحتوى لسه ما وصلش.</div>')); return; }
    var cards = sample(n, cfg.filter);
    var i = 0, sc = 0, timer = null, left = cfg.timer || 0;
    function draw() {
      if (timer) { clearInterval(timer); timer = null; }
      v.innerHTML = '';
      if (i >= cards.length) { saveProg(g.id, sc / cards.length * 3, sc, cards.length); return done(sc, cards.length); }
      var c = cards[i];
      var rev = !!cfg.reverse;
      var prompt = rev ? c.a : c.q;
      var correct = rev ? c.q : c.a;
      var opts = rev ? shuf(uniq([c.q].concat(shuf(pool).filter(function (x) { return norm(x.q) !== norm(c.q); }).slice(0, 3).map(function (x) { return x.q; })))) : opts4(c, pool);
      if (opts.length < 2) { i++; return draw(); }
      var hud = el('<div class="g306hud"><span>سؤال <b>' + ar(i + 1) + '</b> من <b>' + ar(cards.length) + '</b></span><span>صح <b>' + ar(sc) + '</b></span>' + (left ? '<span>⏱ <b>' + ar(left) + '</b> ث</span>' : '') + '</div>');
      v.appendChild(hud);
      v.appendChild(el('<div class="g306q"><div class="m">' + esc(cfg.ask || (rev ? 'الإجابة دي بتاعة أنهي سؤال؟' : 'اختار الإجابة الصح')) + '</div><div class="t">' + esc(cut(prompt, 260)) + '</div></div>'));
      var fb = el('<div class="g306fb"></div>');
      var answered = false;
      opts.forEach(function (o) {
        var b = el('<button class="g306b" type="button">' + esc(cut(o, 160)) + '</button>');
        b.onclick = function () {
          if (answered) { return; }
          answered = true;
          if (timer) { clearInterval(timer); timer = null; }
          var good = norm(o) === norm(correct);
          b.className = 'g306b ' + (good ? 'ok' : 'bad');
          if (!good) {
            addMistake(c);
            [].forEach.call(v.querySelectorAll('.g306b'), function (x) { if (norm(x.textContent) === norm(correct)) { x.className = 'g306b ok'; } });
          } else { sc++; dropMistake(c.id); }
          feedback(fb, good, (good ? 'صح ✔' : 'غلط ✘ — الصح: ' + esc(cut(correct, 120))) + (c.ex ? '<br><span style="color:#9fb3ad">' + esc(cut(c.ex, 220)) + '</span>' : ''));
          var nb = el('<button class="g306b" type="button">اللي بعده ›</button>');
          nb.onclick = function () { i++; draw(); };
          v.appendChild(fb); v.appendChild(nb);
        };
        v.appendChild(b);
      });
      if (cfg.timer) {
        left = cfg.timer;
        timer = setInterval(function () {
          left--;
          var h = v.querySelector('.g306hud');
          if (h) { h.innerHTML = '<span>سؤال <b>' + ar(i + 1) + '</b> من <b>' + ar(cards.length) + '</b></span><span>صح <b>' + ar(sc) + '</b></span><span>⏱ <b>' + ar(Math.max(0, left)) + '</b> ث</span>'; }
          if (left <= 0) { clearInterval(timer); timer = null; if (!answered) { answered = true; feedback(fb, false, 'خلص الوقت — الصح: ' + esc(cut(correct, 120))); var nb2 = el('<button class="g306b" type="button">اللي بعده ›</button>'); nb2.onclick = function () { i++; draw(); }; v.appendChild(fb); v.appendChild(nb2); } }
        }, 1000);
      }
    }
    draw();
  };

  /* --- ٢) الذاكرة: أزواج / ثلاثي / رباعي / طبقات / نظرة --- */
  E.mem = function (v, cfg, g, done) {
    var per = cfg.g || 2, groupsN = cfg.groups || 6, cols = cfg.cols || (per === 2 ? 4 : 3);
    var cards = shortCards(groupsN * 2);
    if (cards.length < groupsN) { v.appendChild(el('<div class="g306hint">المحتوى لسه ما وصلش.</div>')); return; }
    var layer = 0, layers = cfg.layers || 1, moves = 0, timer = null, left = cfg.timer || 0, peekLeft = cfg.peek || 0;
    function build() {
      var gs = cards.slice(layer * groupsN, layer * groupsN + groupsN);
      var tiles = [];
      gs.forEach(function (c, gi) {
        var parts = per === 2 ? [c.q, c.a] : per === 3 ? [c.q, cut(c.a, 70), cut(c.topic || c.ex || c.a, 60)] : [c.q, cut(c.a, 60), cut(c.topic || '', 40), cut(c.ex || c.a, 60)];
        for (var k = 0; k < per; k++) { tiles.push({ gi: gi, txt: parts[k], card: c }); }
      });
      return shuf(tiles);
    }
    var tiles = build(), up = [], found = {}, locked = false;
    function draw() {
      if (timer) { clearInterval(timer); timer = null; }
      v.innerHTML = '';
      var hud = el('<div class="g306hud"><span>حركات <b>' + ar(moves) + '</b></span><span>مجموعات <b>' + ar(Object.keys(found).length) + '</b> من <b>' + ar(groupsN) + '</b></span>' + (cfg.layers ? '<span>طبقة <b>' + ar(layer + 1) + '</b> من <b>' + ar(layers) + '</b></span>' : '') + (left ? '<span>⏱ <b>' + ar(left) + '</b></span>' : '') + '</div>');
      v.appendChild(hud);
      if (cfg.peek && peekLeft > 0) { v.appendChild(el('<div class="g306hint">بص كويس… الكروت هتتقلب بعد ' + ar(Math.round(cfg.peek / 1000)) + ' ثانية.</div>')); }
      var grid = el('<div class="g306grid" style="grid-template-columns:repeat(' + cols + ',1fr)"></div>');
      tiles.forEach(function (t, idx) {
        var b = el('<button class="g306tile" type="button"></button>');
        var shown = found[t.gi] || up.indexOf(idx) >= 0 || (cfg.peek && peekLeft > 0);
        b.className = 'g306tile' + (found[t.gi] ? ' ok' : shown ? ' up' : '');
        b.textContent = shown ? t.txt : '؟';
        b.onclick = function () {
          if (locked || found[t.gi] || up.indexOf(idx) >= 0) { return; }
          if (cfg.oneFlip && up.length) { up = []; }
          up.push(idx);
          moves++;
          if (up.length >= per) {
            var same = up.every(function (x) { return tiles[x].gi === tiles[up[0]].gi; });
            if (same) { found[tiles[up[0]].gi] = 1; up = []; }
            else { locked = true; setTimeout(function () { up = []; locked = false; draw(); }, 750); }
          }
          draw();
          if (Object.keys(found).length >= groupsN) {
            if (layer + 1 < layers) { layer++; tiles = build(); up = []; found = {}; setTimeout(draw, 500); }
            else { saveProg(g.id, 3, groupsN, groupsN); done(groupsN, groupsN, moves); }
          }
        };
        grid.appendChild(b);
      });
      v.appendChild(grid);
      if (cfg.peek && peekLeft > 0) { setTimeout(function () { peekLeft = 0; draw(); }, cfg.peek); }
      if (cfg.timer && !timer && left > 0) {
        timer = setInterval(function () { left--; if (left <= 0) { clearInterval(timer); timer = null; saveProg(g.id, 0, Object.keys(found).length, groupsN); done(Object.keys(found).length, groupsN, moves); return; } draw(); }, 1000);
      }
    }
    draw();
  };

  /* --- ٣) الترتيب --- */
  E.order = function (v, cfg, g, done) {
    var src = cfg.src || 'sura', n = cfg.n || 5, items = [];
    var SN = W.SURA_NAMES || [];
    if (src === 'sura' && SN.length > 20) {
      var st = Math.floor(Math.random() * (SN.length - n - 1));
      for (var i = 0; i < n; i++) { items.push({ t: SN[st + i], k: st + i + 1 }); }
    } else if (src === 'juz' && (W.JUZ30 || []).length) {
      shuf(W.JUZ30).slice(0, n).forEach(function (j) { items.push({ t: 'الجزء ' + ar(j.juz) + ' — ' + j.start.surah_name, k: j.juz }); });
    } else if (src === 'salah' && (W.SALAH_STEPS || []).length) {
      var part = cfg.part || 'وضوء';
      var ss = (W.SALAH_STEPS || []).filter(function (s) { return s.part === part; }).sort(function (a, b) { return a.n - b.n; });
      if (ss.length < n) { ss = (W.SALAH_STEPS || []).slice().sort(function (a, b) { return a.n - b.n; }); }
      var s0 = Math.floor(Math.random() * Math.max(1, ss.length - n));
      for (var q = 0; q < n && s0 + q < ss.length; q++) { items.push({ t: ss[s0 + q].title, k: ss[s0 + q].n }); }
    } else if (src === 'adhkar' && (W.ADHKAR || []).length) {
      var grp = pick(uniq((W.ADHKAR || []).map(function (x) { return x.g; })));
      (W.ADHKAR || []).filter(function (x) { return x.g === grp; }).slice(0, n).forEach(function (x, ix) { items.push({ t: cut(x.t, 70), k: ix + 1 }); });
    } else if (src === 'num') {
      sample(n).forEach(function (c) { var m = /[0-9\u0660-\u0669]+/.exec(c.a); if (m) { items.push({ t: c.a, k: parseInt(m[0].replace(/[\u0660-\u0669]/g, function (d) { return AR.indexOf(d); }), 10) }); } });
    } else if (src === 'alpha') {
      shortCards(n).forEach(function (c) { items.push({ t: c.a, k: c.a }); });
    } else {
      shortCards(n).forEach(function (c) { items.push({ t: c.a, k: c.a.length }); });
    }
    if (items.length < 3 && src !== 'sura' && SN.length > 20) {
      items = [];
      var st2 = Math.floor(Math.random() * (SN.length - n - 1));
      for (var z = 0; z < n; z++) { items.push({ t: SN[st2 + z], k: st2 + z + 1 }); }
    }
    if (items.length < 3) { v.appendChild(el('<div class="g306hint">محتوى الترتيب لسه ما وصلش.</div>')); return; }
    var right = items.slice().sort(function (a, b) {
      if (typeof a.k === 'string' || typeof b.k === 'string') { return String(a.k).localeCompare(String(b.k), 'ar'); }
      return a.k - b.k;
    });
    var shown = shuf(items), seq = [], wrong = 0;
    v.innerHTML = '';
    v.appendChild(el('<div class="g306hint">' + esc(cfg.ask || 'دوس على العناصر بالترتيب الصح: من الأول للآخر.') + '</div>'));
    var wrap = el('<div></div>');
    shown.forEach(function (it) {
      var b = el('<button class="g306b" type="button">' + esc(cut(it.t, 110)) + '</button>');
      b.onclick = function () {
        if (seq.indexOf(it) >= 0) { return; }
        if (right[seq.length] === it) { seq.push(it); b.className = 'g306b ok'; b.disabled = true; }
        else { wrong++; b.className = 'g306b bad'; setTimeout(function () { b.className = 'g306b'; }, 600); }
        if (seq.length === right.length) {
          var sc = Math.max(0, right.length - wrong);
          saveProg(g.id, sc / right.length * 3, sc, right.length);
          done(sc, right.length);
        }
      };
      wrap.appendChild(b);
    });
    v.appendChild(wrap);
  };

  /* --- ٤) التصنيف: حاويتين / تلاتة --- */
  E.classify = function (v, cfg, g, done) {
    var bins = cfg.bins || 2, n = cfg.n || 8, pool = bank() || [];
    if (!pool.length) { v.appendChild(el('<div class="g306hint">المحتوى لسه ما وصلش.</div>')); return; }
    var topics = uniq(shuf(pool.filter(function (c) { return c.topic && c.topic.length > 2; })).slice(0, 60).map(function (c) { return c.topic; })).slice(0, bins);
    if (topics.length < 2) { v.appendChild(el('<div class="g306hint">محتوى التصنيف لسه ما وصلش.</div>')); return; }
    var items = [];
    topics.forEach(function (t) {
      shuf(pool.filter(function (x) { return x.topic === t; })).slice(0, Math.ceil(n / bins)).forEach(function (x) { items.push({ card: x, bin: t }); });
    });
    items = shuf(items);
    var i = 0, sc = 0;
    function draw() {
      v.innerHTML = '';
      if (i >= items.length) { saveProg(g.id, sc / items.length * 3, sc, items.length); return done(sc, items.length); }
      var it = items[i];
      v.appendChild(el('<div class="g306hud"><span>كارت <b>' + ar(i + 1) + '</b> من <b>' + ar(items.length) + '</b></span><span>صح <b>' + ar(sc) + '</b></span></div>'));
      v.appendChild(el('<div class="g306q"><div class="m">' + esc(cfg.ask || 'الكارت ده يروح فين؟') + '</div><div class="t">' + esc(cut(it.card.a, 200)) + '</div></div>'));
      var fb = el('<div class="g306fb"></div>');
      topics.forEach(function (t) {
        var b = el('<button class="g306b" type="button">' + esc(cut(t, 90)) + '</button>');
        b.onclick = function () {
          var good = t === it.bin;
          b.className = 'g306b ' + (good ? 'ok' : 'bad');
          if (good) { sc++; } else { addMistake(it.card); }
          feedback(fb, good, good ? 'صح ✔' : 'غلط ✘ — مكانه: ' + esc(cut(it.bin, 90)));
          var nb = el('<button class="g306b" type="button">اللي بعده ›</button>');
          nb.onclick = function () { i++; draw(); };
          v.appendChild(fb); v.appendChild(nb);
        };
        v.appendChild(b);
      });
    }
    draw();
  };

  /* --- ٥) التوصيل --- */
  E.match = function (v, cfg, g, done) {
    var n = cfg.pairs || 4, pool = bank() || [];
    if (pool.length < n) { v.appendChild(el('<div class="g306hint">المحتوى لسه ما وصلش.</div>')); return; }
    var cards = sample(n), left = shuf(cards), right = shuf(cards), sel = null, ok = {}, bad = 0;
    v.innerHTML = '';
    v.appendChild(el('<div class="g306hint">' + esc(cfg.ask || 'دوس على السؤال وبعدين على إجابته الصح.') + '</div>'));
    var cols = el('<div class="g306cols"></div>'), c1 = el('<div class="g306col"></div>'), c2 = el('<div class="g306col"></div>');
    left.forEach(function (c) {
      var b = el('<button class="g306b" type="button" style="font-size:14px">' + esc(cut(c.q, 90)) + '</button>');
      b.onclick = function () { if (ok[c.id]) { return; } sel = c; [].forEach.call(c1.children, function (x) { x.className = 'g306b'; }); b.className = 'g306b sel'; };
      b.setAttribute('data-id', c.id);
      c1.appendChild(b);
    });
    right.forEach(function (c) {
      var b = el('<button class="g306b" type="button" style="font-size:14px">' + esc(cut(c.a, 90)) + '</button>');
      b.onclick = function () {
        if (!sel || ok[c.id]) { return; }
        if (sel.id === c.id) {
          ok[c.id] = 1; b.className = 'g306b ok';
          [].forEach.call(c1.children, function (x) { if (x.getAttribute('data-id') === c.id) { x.className = 'g306b ok'; } });
          sel = null;
          if (Object.keys(ok).length >= cards.length) { var sc = Math.max(0, cards.length - bad); saveProg(g.id, sc / cards.length * 3, sc, cards.length); done(sc, cards.length); }
        } else { bad++; b.className = 'g306b bad'; setTimeout(function () { b.className = 'g306b'; }, 600); }
      };
      c2.appendChild(b);
    });
    cols.appendChild(c1); cols.appendChild(c2);
    v.appendChild(cols);
  };

  /* --- ٦) الفراغ: كلمة ناقصة --- */
  E.gap = function (v, cfg, g, done) {
    var n = cfg.n || 8, pool = bank() || [];
    if (!pool.length) { v.appendChild(el('<div class="g306hint">المحتوى لسه ما وصلش.</div>')); return; }
    var cards = sample(n, function (c) { return c.a.split(/\s+/).length >= 3 && c.a.split(/\s+/).length <= 14; });
    var i = 0, sc = 0;
    function draw() {
      v.innerHTML = '';
      if (i >= cards.length) { saveProg(g.id, sc / cards.length * 3, sc, cards.length); return done(sc, cards.length); }
      var c = cards[i], words = c.a.split(/\s+/);
      var bi = Math.floor(Math.random() * words.length);
      var missing = words[bi];
      var shown = words.map(function (x, ix) { return ix === bi ? '⬜' : x; }).join(' ');
      var wrongs = [];
      shuf(pool).forEach(function (o) {
        if (wrongs.length >= 3) { return; }
        var ws = o.a.split(/\s+/).filter(function (w) { return Math.abs(w.length - missing.length) <= 3 && norm(w) !== norm(missing); });
        if (ws.length) { var w = pick(ws); if (wrongs.indexOf(w) < 0) { wrongs.push(w); } }
      });
      while (wrongs.length < 3) { wrongs.push(missing + 'ـ'); }
      var opts = shuf([missing].concat(wrongs));
      v.appendChild(el('<div class="g306hud"><span>سؤال <b>' + ar(i + 1) + '</b> من <b>' + ar(cards.length) + '</b></span><span>صح <b>' + ar(sc) + '</b></span></div>'));
      v.appendChild(el('<div class="g306q"><div class="m">' + esc(cfg.ask || 'كمّل الجملة بالكلمة الصح') + '</div><div class="t">' + esc(cut(shown, 240)) + '</div></div>'));
      var fb = el('<div class="g306fb"></div>');
      opts.forEach(function (o) {
        var b = el('<button class="g306b" type="button">' + esc(o) + '</button>');
        b.onclick = function () {
          var good = norm(o) === norm(missing);
          b.className = 'g306b ' + (good ? 'ok' : 'bad');
          if (good) { sc++; } else { addMistake(c); }
          feedback(fb, good, (good ? 'صح ✔' : 'غلط ✘ — الصح: ' + esc(missing)) + '<br><span style="color:#9fb3ad">' + esc(cut(c.a, 200)) + '</span>');
          var nb = el('<button class="g306b" type="button">اللي بعده ›</button>');
          nb.onclick = function () { i++; draw(); };
          v.appendChild(fb); v.appendChild(nb);
        };
        v.appendChild(b);
      });
    }
    draw();
  };

  /* --- ٧) الشبكة: دوّر على حروف الكلمة --- */
  E.grid = function (v, cfg, g, done) {
    var size = cfg.size || 6, pool = bank() || [];
    if (!pool.length) { v.appendChild(el('<div class="g306hint">المحتوى لسه ما وصلش.</div>')); return; }
    var cards = sample(cfg.n || 4, function (c) { var w = c.a.split(/\s+/)[0]; return w.length >= 3 && w.length <= 5; });
    if (!cards.length) { cards = sample(cfg.n || 4); }
    var ci = 0, sc = 0, tapped = [];
    function draw() {
      v.innerHTML = '';
      if (ci >= cards.length) { saveProg(g.id, sc / cards.length * 3, sc, cards.length); return done(sc, cards.length); }
      var c = cards[ci];
      var target = c.a.split(/\s+/)[0].replace(/[^\u0621-\u064A]/g, '');
      if (target.length < 3) { ci++; return draw(); }
      var letters = target.split('');
      var extra = 'ابتثجحخدذرزسشصضطظعغفقكلمنهوي';
      var cells = [];
      for (var i = 0; i < size * size; i++) { cells.push(extra.charAt(Math.floor(Math.random() * extra.length))); }
      var spots = shuf(cells.map(function (_, i) { return i; })).slice(0, letters.length);
      spots.forEach(function (s, i) { cells[s] = letters[i]; });
      v.appendChild(el('<div class="g306hud"><span>كلمة <b>' + ar(ci + 1) + '</b> من <b>' + ar(cards.length) + '</b></span><span>صح <b>' + ar(sc) + '</b></span></div>'));
      v.appendChild(el('<div class="g306q"><div class="m">' + esc(cfg.ask || 'دوّر في الشبكة ودوس على حروف الكلمة بالترتيب') + '</div><div class="t">' + esc(cut(c.q, 160)) + '</div></div>'));
      var hud2 = el('<div class="g306hint">الكلمة المطلوبة: <b style="color:#e8c469">' + esc(target) + '</b> — دوس حرف حرف.</div>');
      v.appendChild(hud2);
      var grid = el('<div class="g306grid" style="grid-template-columns:repeat(' + size + ',1fr)"></div>');
      var fb = el('<div class="g306fb"></div>');
      cells.forEach(function (ch, idx) {
        var b = el('<button class="g306tile" type="button">' + esc(ch) + '</button>');
        b.onclick = function () {
          if (b.className.indexOf('ok') >= 0) { return; }
          var need = target.charAt(tapped.length);
          if (ch === need) { tapped.push(idx); b.className = 'g306tile ok'; }
          else { tapped = []; feedback(fb, false, 'مش الحرف اللي بعده — ابدأ من أول الكلمة.'); setTimeout(function () { [].forEach.call(grid.children, function (x) { x.className = 'g306tile'; }); }, 500); return; }
          if (tapped.length >= target.length) {
            sc++;
            feedback(fb, true, 'لقيتها ✔ <span style="color:#9fb3ad">' + esc(cut(c.a, 120)) + '</span>');
            var nb = el('<button class="g306b" type="button">اللي بعده ›</button>');
            nb.onclick = function () { ci++; tapped = []; draw(); };
            v.appendChild(fb); v.appendChild(nb);
          }
        };
        grid.appendChild(b);
      });
      v.appendChild(grid);
    }
    draw();
  };

  /* --- ٨) السحب: حط الكارت في مكانه --- */
  E.drag = function (v, cfg, g, done) {
    var n = cfg.n || 8, pool = bank() || [];
    if (!pool.length) { v.appendChild(el('<div class="g306hint">المحتوى لسه ما وصلش.</div>')); return; }
    var cards = sample(n), i = 0, sc = 0;
    function draw() {
      v.innerHTML = '';
      if (i >= cards.length) { saveProg(g.id, sc / cards.length * 3, sc, cards.length); return done(sc, cards.length); }
      var c = cards[i];
      var opts = opts4(c, pool);
      v.appendChild(el('<div class="g306hud"><span>كارت <b>' + ar(i + 1) + '</b> من <b>' + ar(cards.length) + '</b></span><span>صح <b>' + ar(sc) + '</b></span></div>'));
      v.appendChild(el('<div class="g306q"><div class="m">' + esc(cfg.ask || 'دوس على الكارت، وبعدين على المكان الصح') + '</div><div class="t">' + esc(cut(c.q, 200)) + '</div></div>'));
      var slot = el('<div class="g306zone" style="min-height:64px;display:flex;align-items:center;justify-content:center">اسحب أو دوس الكارت هنا</div>');
      v.appendChild(slot);
      var chosen = null, fb = el('<div class="g306fb"></div>');
      opts.forEach(function (o) {
        var b = el('<button class="g306b" type="button">' + esc(cut(o, 120)) + '</button>');
        b.onclick = function () {
          if (chosen) { return; }
          chosen = o;
          slot.innerHTML = '';
          slot.appendChild(el('<div class="it">' + esc(cut(o, 120)) + '</div>'));
          var good = norm(o) === norm(c.a);
          if (good) { sc++; } else { addMistake(c); }
          feedback(fb, good, (good ? 'صح ✔' : 'غلط ✘ — الصح: ' + esc(cut(c.a, 120))) + (c.ex ? '<br><span style="color:#9fb3ad">' + esc(cut(c.ex, 180)) + '</span>' : ''));
          var nb = el('<button class="g306b" type="button">اللي بعده ›</button>');
          nb.onclick = function () { i++; draw(); };
          v.appendChild(fb); v.appendChild(nb);
        };
        v.appendChild(b);
      });
    }
    draw();
  };

  /* --- ٩) الكشف التدريجي --- */
  E.reveal = function (v, cfg, g, done) {
    var n = cfg.n || 6, pool = bank() || [];
    if (!pool.length) { v.appendChild(el('<div class="g306hint">المحتوى لسه ما وصلش.</div>')); return; }
    var cards = sample(n), i = 0, sc = 0;
    function draw() {
      v.innerHTML = '';
      if (i >= cards.length) { saveProg(g.id, sc / cards.length * 3, sc, cards.length); return done(sc, cards.length); }
      var c = cards[i], words = c.a.split(/\s+/), shown = cfg.half ? Math.ceil(words.length / 2) : 1;
      var qopts = shuf(uniq([c.q].concat(shuf(pool).slice(0, 6).map(function (x) { return x.q; })))).slice(0, 4);
      v.appendChild(el('<div class="g306hud"><span>سؤال <b>' + ar(i + 1) + '</b> من <b>' + ar(cards.length) + '</b></span><span>صح <b>' + ar(sc) + '</b></span></div>'));
      var qbox = el('<div class="g306q"><div class="m">' + esc(cfg.ask || 'ده جزء من الإجابة. مين السؤال؟') + '</div><div class="t" id="rev-a"></div></div>');
      v.appendChild(qbox);
      var ansEl = qbox.querySelector('#rev-a');
      var revealBtn = el('<button class="g306b" type="button">اكشف كلمة زيادة (−١)</button>');
      function paint() { ansEl.textContent = words.slice(0, shown).join(' ') + (shown < words.length ? ' …' : ''); }
      paint();
      var fb = el('<div class="g306fb"></div>'), answered = false;
      if (!cfg.half) { v.appendChild(revealBtn); }
      revealBtn.onclick = function () {
        if (answered || shown >= words.length) { return; }
        shown = Math.min(words.length, shown + 1); paint();
        if (shown >= words.length) { revealBtn.style.display = 'none'; }
      };
      qopts.forEach(function (o) {
        var b = el('<button class="g306b" type="button">' + esc(cut(o, 140)) + '</button>');
        b.onclick = function () {
          if (answered) { return; }
          answered = true;
          var good = norm(o) === norm(c.q);
          b.className = 'g306b ' + (good ? 'ok' : 'bad');
          if (good) { sc++; } else { addMistake(c); }
          feedback(fb, good, (good ? 'صح ✔' : 'غلط ✘ — الصح: ' + esc(cut(c.q, 140))) + '<br><span style="color:#9fb3ad">' + esc(cut(c.a, 200)) + '</span>');
          var nb = el('<button class="g306b" type="button">اللي بعده ›</button>');
          nb.onclick = function () { i++; draw(); };
          v.appendChild(fb); v.appendChild(nb);
        };
        v.appendChild(b);
      });
    }
    draw();
  };

  /* --- ١٠) الصيد: دوّر على الكارت الصح في اللوحة --- */
  E.hunt = function (v, cfg, g, done) {
    var n = cfg.n || 6, boardN = cfg.board || 9, pool = bank() || [];
    if (!pool.length) { v.appendChild(el('<div class="g306hint">المحتوى لسه ما وصلش.</div>')); return; }
    var cards = sample(n), i = 0, sc = 0, left = cfg.timer || 0, timer = null;
    function draw() {
      if (timer) { clearInterval(timer); timer = null; }
      v.innerHTML = '';
      if (i >= cards.length) { saveProg(g.id, sc / cards.length * 3, sc, cards.length); return done(sc, cards.length); }
      var c = cards[i];
      var others = shuf(pool).filter(function (x) { return norm(x.a) !== norm(c.a); }).slice(0, boardN - 1);
      var tiles = shuf([c].concat(others));
      v.appendChild(el('<div class="g306hud"><span>دور <b>' + ar(i + 1) + '</b> من <b>' + ar(cards.length) + '</b></span><span>صح <b>' + ar(sc) + '</b></span>' + (left ? '<span>⏱ <b>' + ar(left) + '</b></span>' : '') + '</div>'));
      v.appendChild(el('<div class="g306q"><div class="m">' + esc(cfg.ask || 'دوّر على الإجابة في اللوحة') + '</div><div class="t">' + esc(cut(c.q, 200)) + '</div></div>'));
      var grid = el('<div class="g306grid" style="grid-template-columns:repeat(' + (boardN <= 6 ? 3 : 3) + ',1fr)"></div>');
      var fb = el('<div class="g306fb"></div>'), done1 = false;
      tiles.forEach(function (t) {
        var b = el('<button class="g306tile" type="button">' + esc(cut(t.a, 60)) + '</button>');
        b.onclick = function () {
          if (done1) { return; }
          var good = norm(t.a) === norm(c.a);
          b.className = 'g306tile ' + (good ? 'ok' : 'bad');
          if (good) { done1 = true; sc++; if (timer) { clearInterval(timer); timer = null; } feedback(fb, true, 'لقيتها ✔'); var nb = el('<button class="g306b" type="button">اللي بعده ›</button>'); nb.onclick = function () { i++; draw(); }; v.appendChild(fb); v.appendChild(nb); }
          else { feedback(fb, false, 'مش دي — كمل تدوير.'); }
        };
        grid.appendChild(b);
      });
      v.appendChild(grid);
      if (cfg.timer) {
        left = cfg.timer;
        timer = setInterval(function () {
          left--;
          if (left <= 0) { clearInterval(timer); timer = null; i++; draw(); }
          else { var h = v.querySelector('.g306hud'); if (h) { h.innerHTML = h.innerHTML.replace(/⏱ <b>[^<]*<\/b>/, '⏱ <b>' + ar(left) + '</b>'); } }
        }, 1000);
      }
    }
    draw();
  };

  /* --- ١١) السلم: درجات بتصعب --- */
  E.ladder = function (v, cfg, g, done) {
    var rungs = cfg.rungs || 5, pool = bank() || [];
    if (!pool.length) { v.appendChild(el('<div class="g306hint">المحتوى لسه ما وصلش.</div>')); return; }
    var step = 0, sc = 0, hintLeft = cfg.hints || 2;
    function draw() {
      v.innerHTML = '';
      if (step >= rungs) { saveProg(g.id, sc / rungs * 3, sc, rungs); return done(sc, rungs); }
      var c = sample(1)[0];
      var opts = opts4(c, pool).slice(0, step < 2 ? 3 : 4);
      v.appendChild(el('<div class="g306hud"><span>درجة <b>' + ar(step + 1) + '</b> من <b>' + ar(rungs) + '</b></span><span>نقط <b>' + ar(sc) + '</b></span><span>تلميحات <b>' + ar(hintLeft) + '</b></span></div>'));
      v.appendChild(el('<div class="g306q"><div class="m">' + esc(cfg.ask || 'اختار الصح واطلع درجة') + '</div><div class="t">' + esc(cut(c.q, 220)) + '</div></div>'));
      var fb = el('<div class="g306fb"></div>'), answered = false;
      var hb = el('<button class="g306b" type="button">تلميح (−١ نقطة)</button>');
      hb.onclick = function () {
        if (answered || hintLeft <= 0) { return; }
        hintLeft--; sc = Math.max(0, sc - 1);
        feedback(fb, true, 'تلميح: ' + esc(cut(c.ex || ('الإجابة بتبدأ بـ«' + c.a.charAt(0) + '» وطولها ' + ar(c.a.length) + ' حرف'), 160)));
      };
      v.appendChild(hb);
      opts.forEach(function (o) {
        var b = el('<button class="g306b" type="button">' + esc(cut(o, 130)) + '</button>');
        b.onclick = function () {
          if (answered) { return; }
          answered = true;
          var good = norm(o) === norm(c.a);
          b.className = 'g306b ' + (good ? 'ok' : 'bad');
          if (good) { sc++; } else { addMistake(c); }
          feedback(fb, good, good ? 'صح ✔' : 'غلط ✘ — الصح: ' + esc(cut(c.a, 110)));
          var nb = el('<button class="g306b" type="button">اطلع درجة ›</button>');
          nb.onclick = function () { step++; draw(); };
          v.appendChild(fb); v.appendChild(nb);
        };
        v.appendChild(b);
      });
    }
    draw();
  };

  /* --- ١٢) الصوت: اسمع واختار --- */
  E.sound = function (v, cfg, g, done) {
    var n = cfg.n || 6, adh = W.ADHKAR || [], pool = bank() || [];
    var items = [];
    if (cfg.src === 'adhkar' && adh.length) {
      shuf(adh).slice(0, n).forEach(function (a) { items.push({ say: a.t, q: 'ده ذكر من أنهي مجموعة؟', a: a.g, w: uniq(adh.map(function (x) { return x.g; })) }); });
    } else if (cfg.src === 'sura' && (W.SURA_NAMES || []).length && (W.QTEXT || W.QURAN_TEXT)) {
      var sn = W.SURA_NAMES;
      shuf(sn.map(function (s, i) { return i; })).slice(0, n).forEach(function (ix) { items.push({ say: sn[ix], q: 'اسمع اسم السورة — هي رقم كام في المصحف؟', a: 'السورة ' + ar(ix + 1), w: [] }); });
    } else {
      shuf(pool).slice(0, n).forEach(function (c) { items.push({ say: c.a, q: 'اسمع واختار الإجابة الصح', a: c.a, card: c }); });
    }
    var bridge = !!(W.NoorTTS && W.NoorTTS.speak);
    var canSpeak = bridge || !!(W.speechSynthesis && W.SpeechSynthesisUtterance);
    var i = 0, sc = 0;
    function speak(txt) {
      if (!canSpeak) { return false; }
      if (bridge) { try { W.NoorTTS.speak(String(txt)); return true; } catch (e0) { return false; } }
      try {
        W.speechSynthesis.cancel();
        var u = new W.SpeechSynthesisUtterance(txt);
        u.lang = 'ar-EG'; u.rate = 0.9;
        W.speechSynthesis.speak(u);
        return true;
      } catch (e) { return false; }
    }
    function draw() {
      v.innerHTML = '';
      if (i >= items.length) { saveProg(g.id, sc / items.length * 3, sc, items.length); return done(sc, items.length); }
      var it = items[i];
      v.appendChild(el('<div class="g306hud"><span>سؤال <b>' + ar(i + 1) + '</b> من <b>' + ar(items.length) + '</b></span><span>صح <b>' + ar(sc) + '</b></span></div>'));
      v.appendChild(el('<div class="g306q"><div class="m">' + esc(it.q) + '</div><div class="t">' + (canSpeak ? '🔊 اضغط «اسمع»' : 'جهازك مش بيدعم النطق — النص مكتوب') + '</div></div>'));
      if (!canSpeak) { v.appendChild(el('<div class="g306hint">' + esc(cut(it.say, 200)) + '</div>')); }
      var pb = el('<button class="g306b" type="button">🔊 اسمع</button>');
      pb.onclick = function () { if (!speak(it.say)) { v.appendChild(el('<div class="g306hint">' + esc(cut(it.say, 200)) + '</div>')); } };
      v.appendChild(pb);
      var opts = it.w && it.w.length > 1 ? shuf(uniq([it.a].concat(shuf(it.w).slice(0, 3)))) : opts4(it.card || { a: it.a, q: it.q }, pool);
      var fb = el('<div class="g306fb"></div>'), answered = false;
      opts.forEach(function (o) {
        var b = el('<button class="g306b" type="button">' + esc(cut(o, 110)) + '</button>');
        b.onclick = function () {
          if (answered) { return; }
          answered = true;
          var good = norm(o) === norm(it.a);
          b.className = 'g306b ' + (good ? 'ok' : 'bad');
          if (good) { sc++; } else { addMistake(it.card || { id: 'snd' + i, q: it.q, a: it.a }); }
          feedback(fb, good, good ? 'صح ✔' : 'غلط ✘ — الصح: ' + esc(cut(it.a, 100)));
          var nb = el('<button class="g306b" type="button">اللي بعده ›</button>');
          nb.onclick = function () { i++; draw(); };
          v.appendChild(fb); v.appendChild(nb);
        };
        v.appendChild(b);
      });
    }
    draw();
  };

  /* --- ١٣) اكتب الإجابة --- */
  E.typein = function (v, cfg, g, done) {
    var n = cfg.n || 6, pool = bank() || [];
    if (!pool.length) { v.appendChild(el('<div class="g306hint">المحتوى لسه ما وصلش.</div>')); return; }
    var cards = sample(n, function (c) { return c.a.split(/\s+/).length <= 6; }), i = 0, sc = 0;
    function draw() {
      v.innerHTML = '';
      if (i >= cards.length) { saveProg(g.id, sc / cards.length * 3, sc, cards.length); return done(sc, cards.length); }
      var c = cards[i];
      v.appendChild(el('<div class="g306hud"><span>سؤال <b>' + ar(i + 1) + '</b> من <b>' + ar(cards.length) + '</b></span><span>صح <b>' + ar(sc) + '</b></span></div>'));
      v.appendChild(el('<div class="g306q"><div class="m">' + esc(cfg.ask || 'اكتب الإجابة بنفسك') + '</div><div class="t">' + esc(cut(c.q, 220)) + '</div></div>'));
      var inp = el('<input class="g306input" type="text" placeholder="اكتب هنا…" />');
      v.appendChild(inp);
      var fb = el('<div class="g306fb"></div>');
      var go = el('<button class="g306b" type="button">شوف صح ولا غلط</button>');
      var answered = false;
      go.onclick = function () {
        if (answered) { return; }
        answered = true;
        var good = norm(inp.value) === norm(c.a);
        if (!good && norm(c.a).indexOf(norm(inp.value)) >= 0 && norm(inp.value).length >= 3) { good = true; }
        if (good) { sc++; dropMistake(c.id); } else { addMistake(c); }
        feedback(fb, good, (good ? 'صح ✔' : 'غلط ✘ — الصح: ' + esc(cut(c.a, 140))) + (c.ex ? '<br><span style="color:#9fb3ad">' + esc(cut(c.ex, 200)) + '</span>' : ''));
        var nb = el('<button class="g306b" type="button">اللي بعده ›</button>');
        nb.onclick = function () { i++; draw(); };
        v.appendChild(fb); v.appendChild(nb);
      };
      inp.onkeydown = function (e) { if (e.key === 'Enter') { go.onclick(); } };
      v.appendChild(go);
    }
    draw();
  };

  /* --- ١٤) الحروف المبعثرة --- */
  E.anagram = function (v, cfg, g, done) {
    var n = cfg.n || 5, pool = bank() || [];
    var words = shuf(pool).filter(function (c) { return c.a.split(/\s+/).length === 1 && c.a.length >= 4 && c.a.length <= 8; }).slice(0, n);
    if (!words.length) { v.appendChild(el('<div class="g306hint">محتوى الحروف لسه ما وصلش.</div>')); return; }
    var i = 0, sc = 0;
    function draw() {
      v.innerHTML = '';
      if (i >= words.length) { saveProg(g.id, sc / words.length * 3, sc, words.length); return done(sc, words.length); }
      var c = words[i], target = c.a, letters = shuf(target.split('')), built = [];
      v.appendChild(el('<div class="g306hud"><span>كلمة <b>' + ar(i + 1) + '</b> من <b>' + ar(words.length) + '</b></span><span>صح <b>' + ar(sc) + '</b></span></div>'));
      v.appendChild(el('<div class="g306q"><div class="m">' + esc(cfg.ask || 'رتّب الحروف وكوّن الكلمة') + '</div><div class="t">' + esc(cut(c.q, 200)) + '</div></div>'));
      var out = el('<div class="g306zone" style="min-height:56px;display:flex;align-items:center;justify-content:center;font-size:22px"></div>');
      v.appendChild(out);
      var fb = el('<div class="g306fb"></div>');
      var row = el('<div class="g306grid" style="grid-template-columns:repeat(' + Math.min(6, letters.length) + ',1fr)"></div>');
      letters.forEach(function (ch, ix) {
        var b = el('<button class="g306tile" type="button">' + esc(ch) + '</button>');
        b.onclick = function () {
          if (b.disabled) { return; }
          b.disabled = true; b.className = 'g306tile ok';
          built.push(ch); out.textContent = built.join(' ');
          if (built.length === target.length) {
            var good = built.join('') === target;
            if (good) { sc++; } else { addMistake(c); }
            feedback(fb, good, good ? 'صح ✔' : 'غلط ✘ — الكلمة: ' + esc(target));
            var nb = el('<button class="g306b" type="button">اللي بعده ›</button>');
            nb.onclick = function () { i++; draw(); };
            v.appendChild(fb); v.appendChild(nb);
          }
        };
        row.appendChild(b);
      });
      v.appendChild(row);
      var clr = el('<button class="g306b" type="button" style="margin-top:8px">امسح</button>');
      clr.onclick = function () { draw(); };
      v.appendChild(clr);
    }
    draw();
  };

  /* --- ١٥) السلسلة: آخر حرف --- */
  E.chain = function (v, cfg, g, done) {
    var n = cfg.n || 8, pool = bank() || [];
    var words = shuf(pool).filter(function (c) { return c.a.split(/\s+/).length === 1 && c.a.length >= 3; });
    if (words.length < 6) { v.appendChild(el('<div class="g306hint">محتوى السلسلة لسه ما وصلش.</div>')); return; }
    var cur = pick(words), i = 0, sc = 0;
    function last(ch) { return String(ch).replace(/[^\u0621-\u064A]/g, '').slice(-1); }
    function draw() {
      v.innerHTML = '';
      if (i >= n) { saveProg(g.id, sc / n * 3, sc, n); return done(sc, n); }
      var need = last(cur.a);
      var good = words.filter(function (w) { return norm(w.a) !== norm(cur.a) && String(w.a).replace(/[^\u0621-\u064A]/g, '').charAt(0) === need; }).slice(0, 2);
      var bads = shuf(words.filter(function (w) { return String(w.a).charAt(0) !== need; })).slice(0, 2);
      var opts = shuf(good.concat(bads));
      v.appendChild(el('<div class="g306hud"><span>خطوة <b>' + ar(i + 1) + '</b> من <b>' + ar(n) + '</b></span><span>صح <b>' + ar(sc) + '</b></span></div>'));
      v.appendChild(el('<div class="g306q"><div class="m">' + esc(cfg.ask || 'كمّل السلسلة: الكلمة اللي بعدها تبدأ بآخر حرف') + '</div><div class="t">' + esc(cur.a) + ' ← ' + esc(need) + '</div></div>'));
      var fb = el('<div class="g306fb"></div>'), answered = false;
      opts.forEach(function (o) {
        var b = el('<button class="g306b" type="button">' + esc(cut(o.a, 90)) + '</button>');
        b.onclick = function () {
          if (answered) { return; }
          answered = true;
          var ok2 = String(o.a).replace(/[^\u0621-\u064A]/g, '').charAt(0) === need;
          b.className = 'g306b ' + (ok2 ? 'ok' : 'bad');
          if (ok2) { sc++; cur = o; } else { addMistake(o); }
          feedback(fb, ok2, ok2 ? 'صح ✔' : 'غلط ✘ — لازم تبدأ بـ«' + esc(need) + '»');
          var nb = el('<button class="g306b" type="button">اللي بعده ›</button>');
          nb.onclick = function () { i++; if (!ok2) { cur = pick(words); } draw(); };
          v.appendChild(fb); v.appendChild(nb);
        };
        v.appendChild(b);
      });
    }
    draw();
  };

  /* --- ١٦) صح وغلط --- */
  E.tf = function (v, cfg, g, done) {
    var TF = (W.GAMEC || {}).truefalse || [], n = Math.min(cfg.n || 10, TF.length);
    if (!TF.length) { v.appendChild(el('<div class="g306hint">محتوى صح وغلط لسه ما وصلش.</div>')); return; }
    var qs = shuf(TF).slice(0, n), i = 0, sc = 0;
    function draw() {
      v.innerHTML = '';
      if (i >= qs.length) { saveProg(g.id, sc / qs.length * 3, sc, qs.length); return done(sc, qs.length); }
      var x = qs[i];
      v.appendChild(el('<div class="g306hud"><span>عبارة <b>' + ar(i + 1) + '</b> من <b>' + ar(qs.length) + '</b></span><span>صح <b>' + ar(sc) + '</b></span></div>'));
      v.appendChild(el('<div class="g306q"><div class="t">' + esc(x.q) + '</div></div>'));
      var fb = el('<div class="g306fb"></div>'), answered = false;
      [['صح', true], ['غلط', false]].forEach(function (pair) {
        var b = el('<button class="g306b" type="button">' + pair[0] + '</button>');
        b.onclick = function () {
          if (answered) { return; }
          answered = true;
          var good = (!!x.t === pair[1]);
          b.className = 'g306b ' + (good ? 'ok' : 'bad');
          if (good) { sc++; }
          feedback(fb, good, (good ? 'صح ✔' : 'غلط ✘') + (x.why ? '<br><span style="color:#9fb3ad">' + esc(cut(x.why, 200)) + '</span>' : ''));
          var nb = el('<button class="g306b" type="button">اللي بعده ›</button>');
          nb.onclick = function () { i++; draw(); };
          v.appendChild(fb); v.appendChild(nb);
        };
        v.appendChild(b);
      });
    }
    draw();
  };

  /* --- ١٧) الفلاش: شوف واحفظ --- */
  E.flash = function (v, cfg, g, done) {
    var n = cfg.n || 5, pool = bank() || [];
    if (!pool.length) { v.appendChild(el('<div class="g306hint">المحتوى لسه ما وصلش.</div>')); return; }
    var rounds = shuf(pool).slice(0, n), i = 0, sc = 0;
    function draw() {
      v.innerHTML = '';
      if (i >= rounds.length) { saveProg(g.id, sc / rounds.length * 3, sc, rounds.length); return done(sc, rounds.length); }
      var c = rounds[i];
      v.appendChild(el('<div class="g306hud"><span>جولة <b>' + ar(i + 1) + '</b> من <b>' + ar(rounds.length) + '</b></span><span>صح <b>' + ar(sc) + '</b></span></div>'));
      v.appendChild(el('<div class="g306hint">بص على الإجابة ' + ar(Math.round((cfg.ms || 4000) / 1000)) + ' ثانية، وبعدها هنسألك.</div>'));
      var box = el('<div class="g306q"><div class="t">' + esc(cut(c.a, 200)) + '</div></div>');
      v.appendChild(box);
      setTimeout(function () {
        v.innerHTML = '';
        var opts = opts4(c, pool);
        v.appendChild(el('<div class="g306hud"><span>جولة <b>' + ar(i + 1) + '</b></span><span>صح <b>' + ar(sc) + '</b></span></div>'));
        v.appendChild(el('<div class="g306q"><div class="m">إيه اللي كان مكتوب؟</div><div class="t">' + esc(cut(c.q, 200)) + '</div></div>'));
        var fb = el('<div class="g306fb"></div>'), answered = false;
        opts.forEach(function (o) {
          var b = el('<button class="g306b" type="button">' + esc(cut(o, 120)) + '</button>');
          b.onclick = function () {
            if (answered) { return; }
            answered = true;
            var good = norm(o) === norm(c.a);
            b.className = 'g306b ' + (good ? 'ok' : 'bad');
            if (good) { sc++; } else { addMistake(c); }
            feedback(fb, good, good ? 'صح ✔' : 'غلط ✘ — الصح: ' + esc(cut(c.a, 110)));
            var nb = el('<button class="g306b" type="button">اللي بعده ›</button>');
            nb.onclick = function () { i++; draw(); };
            v.appendChild(fb); v.appendChild(nb);
          };
          v.appendChild(b);
        });
      }, cfg.ms || 4000);
    }
    draw();
  };

  /* --- ١٨) المختلف / الغريب --- */
  E.oddone = function (v, cfg, g, done) {
    var n = cfg.n || 6, pool = bank() || [];
    var withTopic = pool.filter(function (c) { return c.topic; });
    if (withTopic.length < 20) { v.appendChild(el('<div class="g306hint">المحتوى لسه ما وصلش.</div>')); return; }
    var i = 0, sc = 0;
    function draw() {
      v.innerHTML = '';
      if (i >= n) { saveProg(g.id, sc / n * 3, sc, n); return done(sc, n); }
      var t = pick(uniq(withTopic.map(function (c) { return c.topic; })));
      var same = shuf(withTopic.filter(function (c) { return c.topic === t; })).slice(0, 3);
      var other = shuf(withTopic.filter(function (c) { return c.topic !== t; }))[0];
      if (same.length < 3 || !other) { i++; return draw(); }
      var items = shuf(same.concat([other]));
      v.appendChild(el('<div class="g306hud"><span>جولة <b>' + ar(i + 1) + '</b> من <b>' + ar(n) + '</b></span><span>صح <b>' + ar(sc) + '</b></span></div>'));
      v.appendChild(el('<div class="g306q"><div class="m">' + esc(cfg.ask || 'واحد من دول مش من نفس الموضوع — دوس عليه') + '</div><div class="t">' + esc(cut(t, 60)) + '</div></div>'));
      var fb = el('<div class="g306fb"></div>'), answered = false;
      items.forEach(function (c) {
        var b = el('<button class="g306b" type="button">' + esc(cut(c.a, 110)) + '</button>');
        b.onclick = function () {
          if (answered) { return; }
          answered = true;
          var good = c === other;
          b.className = 'g306b ' + (good ? 'ok' : 'bad');
          if (good) { sc++; }
          feedback(fb, good, good ? 'صح ✔' : 'غلط ✘ — الغريب: ' + esc(cut(other.a, 100)) + ' (موضوعه: ' + esc(other.topic) + ')');
          var nb = el('<button class="g306b" type="button">اللي بعده ›</button>');
          nb.onclick = function () { i++; draw(); };
          v.appendChild(fb); v.appendChild(nb);
        };
        v.appendChild(b);
      });
    }
    draw();
  };

  /* --- ١٩) صحّح الغلط --- */
  E.fixit = function (v, cfg, g, done) {
    var n = cfg.n || 6, pool = bank() || [];
    if (!pool.length) { v.appendChild(el('<div class="g306hint">المحتوى لسه ما وصلش.</div>')); return; }
    var cards = sample(n, function (c) { return c.a.split(/\s+/).length >= 3; }), i = 0, sc = 0;
    function draw() {
      v.innerHTML = '';
      if (i >= cards.length) { saveProg(g.id, sc / cards.length * 3, sc, cards.length); return done(sc, cards.length); }
      var c = cards[i], words = c.a.split(/\s+/);
      var bi = Math.floor(Math.random() * words.length);
      var right = words[bi];
      var wrongWord = pick(pool).a.split(/\s+/).filter(function (w) { return norm(w) !== norm(right); })[0] || (right + 'ة');
      var broken = words.slice(); broken[bi] = '✗';
      v.appendChild(el('<div class="g306hud"><span>جملة <b>' + ar(i + 1) + '</b> من <b>' + ar(cards.length) + '</b></span><span>صح <b>' + ar(sc) + '</b></span></div>'));
      v.appendChild(el('<div class="g306q"><div class="m">' + esc(cfg.ask || 'فيه كلمة غلط — اختار التصحيح') + '</div><div class="t">' + esc(cut(broken.join(' '), 220)) + '</div></div>'));
      var fb = el('<div class="g306fb"></div>'), answered = false;
      shuf([right, wrongWord, right + 'ًا', right.slice(0, Math.max(2, right.length - 1))]).forEach(function (o) {
        var b = el('<button class="g306b" type="button">' + esc(o) + '</button>');
        b.onclick = function () {
          if (answered) { return; }
          answered = true;
          var good = norm(o) === norm(right);
          b.className = 'g306b ' + (good ? 'ok' : 'bad');
          if (good) { sc++; } else { addMistake(c); }
          feedback(fb, good, (good ? 'صح ✔' : 'غلط ✘ — الصح: ' + esc(right)) + '<br><span style="color:#9fb3ad">' + esc(cut(c.a, 180)) + '</span>');
          var nb = el('<button class="g306b" type="button">اللي بعده ›</button>');
          nb.onclick = function () { i++; draw(); };
          v.appendChild(fb); v.appendChild(nb);
        };
        v.appendChild(b);
      });
    }
    draw();
  };

  /* --- ٢٠) الكلمة المفتاحية --- */
  E.keyword = function (v, cfg, g, done) {
    var n = cfg.n || 6, pool = bank() || [];
    var cards = sample(n, function (c) { return c.a.split(/\s+/).length >= 3; });
    if (!cards.length) { v.appendChild(el('<div class="g306hint">المحتوى لسه ما وصلش.</div>')); return; }
    var i = 0, sc = 0;
    function draw() {
      v.innerHTML = '';
      if (i >= cards.length) { saveProg(g.id, sc / cards.length * 3, sc, cards.length); return done(sc, cards.length); }
      var c = cards[i], ws = c.a.split(/\s+/).filter(function (w) { return w.length >= 4; });
      if (!ws.length) { i++; return draw(); }
      var key = pick(ws);
      var opts = shuf(uniq([key].concat(shuf(pool).slice(0, 8).map(function (x) { return x.a.split(/\s+/).filter(function (w) { return w.length >= 4; })[0]; }).filter(Boolean)))).slice(0, 4);
      v.appendChild(el('<div class="g306hud"><span>كارت <b>' + ar(i + 1) + '</b> من <b>' + ar(cards.length) + '</b></span><span>صح <b>' + ar(sc) + '</b></span></div>'));
      v.appendChild(el('<div class="g306q"><div class="m">' + esc(cfg.ask || 'أنهي كلمة من دول موجودة في الإجابة؟') + '</div><div class="t">' + esc(cut(c.q, 200)) + '</div></div>'));
      var fb = el('<div class="g306fb"></div>'), answered = false;
      opts.forEach(function (o) {
        var b = el('<button class="g306b" type="button">' + esc(cut(o, 60)) + '</button>');
        b.onclick = function () {
          if (answered) { return; }
          answered = true;
          var good = norm(c.a).indexOf(norm(o)) >= 0;
          b.className = 'g306b ' + (good ? 'ok' : 'bad');
          if (good) { sc++; } else { addMistake(c); }
          feedback(fb, good, (good ? 'صح ✔' : 'غلط ✘') + '<br><span style="color:#9fb3ad">' + esc(cut(c.a, 180)) + '</span>');
          var nb = el('<button class="g306b" type="button">اللي بعده ›</button>');
          nb.onclick = function () { i++; draw(); };
          v.appendChild(fb); v.appendChild(nb);
        };
        v.appendChild(b);
      });
    }
    draw();
  };

  /* --- ٢١) عدّ الحروف --- */
  E.countletters = function (v, cfg, g, done) {
    var n = cfg.n || 6, pool = bank() || [];
    var cards = sample(n, function (c) { return c.a.split(/\s+/).length <= 4; });
    if (!cards.length) { v.appendChild(el('<div class="g306hint">المحتوى لسه ما وصلش.</div>')); return; }
    var i = 0, sc = 0;
    function draw() {
      v.innerHTML = '';
      if (i >= cards.length) { saveProg(g.id, sc / cards.length * 3, sc, cards.length); return done(sc, cards.length); }
      var c = cards[i], w = c.a.split(/\s+/)[0].replace(/[^\u0621-\u064A]/g, '');
      if (w.length < 2) { i++; return draw(); }
      var right = w.length, opts = uniq([right, right + 1, Math.max(1, right - 1), right + 2]);
      v.appendChild(el('<div class="g306hud"><span>كلمة <b>' + ar(i + 1) + '</b> من <b>' + ar(cards.length) + '</b></span><span>صح <b>' + ar(sc) + '</b></span></div>'));
      v.appendChild(el('<div class="g306q"><div class="m">' + esc(cfg.ask || 'الكلمة دي فيها كام حرف؟') + '</div><div class="t">' + esc(w) + '</div></div>'));
      var fb = el('<div class="g306fb"></div>'), answered = false;
      shuf(opts).forEach(function (o) {
        var b = el('<button class="g306b" type="button">' + ar(o) + ' حروف</button>');
        b.onclick = function () {
          if (answered) { return; }
          answered = true;
          var good = +o === right;
          b.className = 'g306b ' + (good ? 'ok' : 'bad');
          if (good) { sc++; }
          feedback(fb, good, good ? 'صح ✔' : 'غلط ✘ — عددها ' + ar(right));
          var nb = el('<button class="g306b" type="button">اللي بعده ›</button>');
          nb.onclick = function () { i++; draw(); };
          v.appendChild(fb); v.appendChild(nb);
        };
        v.appendChild(b);
      });
    }
    draw();
  };

  /* --- ٢٢) بازل الكلمات: دوس بالترتيب --- */
  E.puzzlegame = function (v, cfg, g, done) {
    var n = cfg.n || 5, pool = bank() || [];
    var cards = sample(n, function (c) { var w = c.a.split(/\s+/); return w.length >= 3 && w.length <= 8; });
    if (!cards.length) { v.appendChild(el('<div class="g306hint">المحتوى لسه ما وصلش.</div>')); return; }
    var i = 0, sc = 0;
    function draw() {
      v.innerHTML = '';
      if (i >= cards.length) { saveProg(g.id, sc / cards.length * 3, sc, cards.length); return done(sc, cards.length); }
      var c = cards[i], ws = c.a.split(/\s+/), pos = 0;
      v.appendChild(el('<div class="g306hud"><span>بازل <b>' + ar(i + 1) + '</b> من <b>' + ar(cards.length) + '</b></span><span>صح <b>' + ar(sc) + '</b></span></div>'));
      v.appendChild(el('<div class="g306q"><div class="m">' + esc(cfg.ask || 'دوس على الكلمات بالترتيب الصح') + '</div><div class="t">' + esc(cut(c.q, 200)) + '</div></div>'));
      var out = el('<div class="g306zone" style="min-height:52px"></div>');
      v.appendChild(out);
      var fb = el('<div class="g306fb"></div>'), errors = 0;
      shuf(ws).forEach(function (w) {
        var b = el('<button class="g306b" type="button">' + esc(w) + '</button>');
        b.onclick = function () {
          if (b.disabled) { return; }
          if (ws[pos] === w) { pos++; b.disabled = true; b.className = 'g306b ok'; out.appendChild(el('<div class="it">' + esc(w) + '</div>')); }
          else { errors++; b.className = 'g306b bad'; setTimeout(function () { b.className = 'g306b'; }, 500); }
          if (pos >= ws.length) {
            var good = errors === 0;
            if (good) { sc++; }
            feedback(fb, good, good ? 'صح ✔' : 'خلصتها بـ' + ar(errors) + ' غلطة — النص: ' + esc(cut(c.a, 140)));
            var nb = el('<button class="g306b" type="button">اللي بعده ›</button>');
            nb.onclick = function () { i++; draw(); };
            v.appendChild(fb); v.appendChild(nb);
          }
        };
        v.appendChild(b);
      });
    }
    draw();
  };

  /* --- ٢٣) موضع الكارت (ذاكرة مكانية) --- */
  E.pagemem = function (v, cfg, g, done) {
    var n = cfg.n || 5, pool = bank() || [];
    if (!pool.length) { v.appendChild(el('<div class="g306hint">المحتوى لسه ما وصلش.</div>')); return; }
    var cards = shuf(pool).slice(0, n), i = 0, sc = 0;
    var POS = ['فوق يمين', 'فوق شمال', 'تحت يمين', 'تحت شمال'];
    function draw() {
      v.innerHTML = '';
      if (i >= cards.length) { saveProg(g.id, sc / cards.length * 3, sc, cards.length); return done(sc, cards.length); }
      var c = cards[i], at = Math.floor(Math.random() * 4);
      v.appendChild(el('<div class="g306hud"><span>كارت <b>' + ar(i + 1) + '</b> من <b>' + ar(cards.length) + '</b></span><span>صح <b>' + ar(sc) + '</b></span></div>'));
      v.appendChild(el('<div class="g306hint">بص على مكان الكارت ' + ar(3) + ' ثواني.</div>'));
      var grid = el('<div class="g306grid" style="grid-template-columns:1fr 1fr"></div>');
      for (var k = 0; k < 4; k++) {
        var t = el('<div class="g306tile" style="min-height:70px">' + (k === at ? esc(cut(c.a, 60)) : '') + '</div>');
        grid.appendChild(t);
      }
      v.appendChild(grid);
      setTimeout(function () {
        v.innerHTML = '';
        v.appendChild(el('<div class="g306hud"><span>كارت <b>' + ar(i + 1) + '</b></span><span>صح <b>' + ar(sc) + '</b></span></div>'));
        v.appendChild(el('<div class="g306q"><div class="m">الكارت ده كان فين؟</div><div class="t">' + esc(cut(c.a, 120)) + '</div></div>'));
        var fb = el('<div class="g306fb"></div>'), answered = false;
        POS.forEach(function (p, ix) {
          var b = el('<button class="g306b" type="button">' + p + '</button>');
          b.onclick = function () {
            if (answered) { return; }
            answered = true;
            var good = ix === at;
            b.className = 'g306b ' + (good ? 'ok' : 'bad');
            if (good) { sc++; }
            feedback(fb, good, good ? 'صح ✔' : 'غلط ✘ — كان في ' + POS[at]);
            var nb = el('<button class="g306b" type="button">اللي بعده ›</button>');
            nb.onclick = function () { i++; draw(); };
            v.appendChild(fb); v.appendChild(nb);
          };
          v.appendChild(b);
        });
      }, 3000);
    }
    draw();
  };

  /* --- ٢٤) بصري: ظل / فروق --- */
  var SHAPES = ['circle', 'square', 'tri', 'star', 'hex'];
  function shapeSVG(kind, size, rot) {
    var s = size || 60, h = s / 2, r = '';
    if (kind === 'circle') { r = '<circle cx="' + h + '" cy="' + h + '" r="' + (h - 3) + '" fill="currentColor"/>'; }
    else if (kind === 'square') { r = '<rect x="4" y="4" width="' + (s - 8) + '" height="' + (s - 8) + '" fill="currentColor"/>'; }
    else if (kind === 'tri') { r = '<polygon points="' + h + ',4 ' + (s - 4) + ',' + (s - 4) + ' 4,' + (s - 4) + '" fill="currentColor"/>'; }
    else if (kind === 'star') { r = '<polygon points="' + h + ',3 ' + (h + 8) + ',' + (h - 6) + ' ' + (s - 3) + ',' + (h - 6) + ' ' + (h + 14) + ',' + (h + 8) + ' ' + (h + 18) + ',' + (s - 3) + ' ' + h + ',' + (h + 18) + ' ' + (h - 18) + ',' + (s - 3) + ' ' + (h - 14) + ',' + (h + 8) + ' ' + 3 + ',' + (h - 6) + ' ' + (h - 8) + ',' + (h - 6) + '" fill="currentColor"/>'; }
    else { r = '<polygon points="' + h + ',3 ' + (s - 5) + ',' + (h - 8) + ' ' + (s - 5) + ',' + (h + 8) + ' ' + h + ',' + (s - 3) + ' 5,' + (h + 8) + ' 5,' + (h - 8) + '" fill="currentColor"/>'; }
    return '<svg class="g306svg" width="' + s + '" height="' + s + '" viewBox="0 0 ' + s + ' ' + s + '" style="color:#3fa46a;transform:rotate(' + (rot || 0) + 'deg)">' + r + '</svg>';
  }
  E.visual = function (v, cfg, g, done) {
    var n = cfg.n || 6, i = 0, sc = 0;
    function draw() {
      v.innerHTML = '';
      if (i >= n) { saveProg(g.id, sc / n * 3, sc, n); return done(sc, n); }
      var kind = pick(SHAPES), rot = Math.floor(Math.random() * 4) * 15;
      var opts = shuf(uniq([kind].concat(shuf(SHAPES).slice(0, 3))));
      v.appendChild(el('<div class="g306hud"><span>شكل <b>' + ar(i + 1) + '</b> من <b>' + ar(n) + '</b></span><span>صح <b>' + ar(sc) + '</b></span></div>'));
      v.appendChild(el('<div class="g306q"><div class="m">' + esc(cfg.ask || 'أنهي ظل مطابق للشكل؟') + '</div><div style="text-align:center">' + shapeSVG(kind, 90, rot) + '</div></div>'));
      var fb = el('<div class="g306fb"></div>'), answered = false;
      var grid = el('<div class="g306grid" style="grid-template-columns:1fr 1fr"></div>');
      opts.forEach(function (o) {
        var b = el('<button class="g306tile" type="button" style="min-height:84px;color:#8fa3b8">' + shapeSVG(o, 60, rot) + '</button>');
        b.onclick = function () {
          if (answered) { return; }
          answered = true;
          var good = o === kind;
          b.className = 'g306tile ' + (good ? 'ok' : 'bad');
          if (good) { sc++; }
          feedback(fb, good, good ? 'صح ✔' : 'غلط ✘');
          var nb = el('<button class="g306b" type="button">اللي بعده ›</button>');
          nb.onclick = function () { i++; draw(); };
          v.appendChild(fb); v.appendChild(nb);
        };
        grid.appendChild(b);
      });
      v.appendChild(grid);
    }
    draw();
  };

  /* --- ٢٥) الأقرب للرقم --- */
  E.closestnum = function (v, cfg, g, done) {
    var n = cfg.n || 6, pool = bank() || [];
    var cards = shuf(pool).filter(function (c) { return /[0-9\u0660-\u0669]/.test(c.a); }).slice(0, n);
    if (!cards.length) { v.appendChild(el('<div class="g306hint">محتوى الأرقام لسه ما وصلش.</div>')); return; }
    var i = 0, sc = 0;
    function num(s) { var m = /[0-9\u0660-\u0669]+/.exec(s); return m ? parseInt(m[0].replace(/[\u0660-\u0669]/g, function (d) { return AR.indexOf(d); }), 10) : null; }
    function draw() {
      v.innerHTML = '';
      if (i >= cards.length) { saveProg(g.id, sc / cards.length * 3, sc, cards.length); return done(sc, cards.length); }
      var c = cards[i], right = num(c.a);
      if (right == null) { i++; return draw(); }
      var opts = shuf(uniq([right, right + 1, Math.max(1, right - 1), right + 3]));
      v.appendChild(el('<div class="g306hud"><span>سؤال <b>' + ar(i + 1) + '</b> من <b>' + ar(cards.length) + '</b></span><span>صح <b>' + ar(sc) + '</b></span></div>'));
      v.appendChild(el('<div class="g306q"><div class="m">' + esc(cfg.ask || 'اختار الرقم الأقرب للصح') + '</div><div class="t">' + esc(cut(c.q, 200)) + '</div></div>'));
      var fb = el('<div class="g306fb"></div>'), answered = false;
      opts.forEach(function (o) {
        var b = el('<button class="g306b" type="button">' + ar(o) + '</button>');
        b.onclick = function () {
          if (answered) { return; }
          answered = true;
          var good = +o === right;
          b.className = 'g306b ' + (good ? 'ok' : 'bad');
          if (good) { sc++; } else { addMistake(c); }
          feedback(fb, good, (good ? 'صح ✔' : 'غلط ✘ — الصح: ' + ar(right)) + '<br><span style="color:#9fb3ad">' + esc(cut(c.a, 160)) + '</span>');
          var nb = el('<button class="g306b" type="button">اللي بعده ›</button>');
          nb.onclick = function () { i++; draw(); };
          v.appendChild(fb); v.appendChild(nb);
        };
        v.appendChild(b);
      });
    }
    draw();
  };

  /* --- ٢٦) مين قال --- */
  E.whogame = function (v, cfg, g, done) {
    var P = W.FT_PROPHETS || {}, names = Object.keys(P).filter(function (k) { return P[k] && P[k] !== '—'; });
    var pool = bank() || [];
    var n = cfg.n || 6, i = 0, sc = 0;
    if (names.length < 4) { v.appendChild(el('<div class="g306hint">محتوى الأنبياء لسه ما وصلش.</div>')); return; }
    function draw() {
      v.innerHTML = '';
      if (i >= n) { saveProg(g.id, sc / n * 3, sc, n); return done(sc, n); }
      var name = pick(names), desc = P[name];
      var opts = shuf(uniq([name].concat(shuf(names).slice(0, 3))));
      v.appendChild(el('<div class="g306hud"><span>سؤال <b>' + ar(i + 1) + '</b> من <b>' + ar(n) + '</b></span><span>صح <b>' + ar(sc) + '</b></span></div>'));
      v.appendChild(el('<div class="g306q"><div class="m">' + esc(cfg.ask || 'مين النبي اللي الوصف ده بيوصفه؟') + '</div><div class="t">' + esc(cut(desc, 200)) + '</div></div>'));
      var fb = el('<div class="g306fb"></div>'), answered = false;
      opts.forEach(function (o) {
        var b = el('<button class="g306b" type="button">' + esc(o) + '</button>');
        b.onclick = function () {
          if (answered) { return; }
          answered = true;
          var good = o === name;
          b.className = 'g306b ' + (good ? 'ok' : 'bad');
          if (good) { sc++; }
          feedback(fb, good, (good ? 'صح ✔' : 'غلط ✘ — هو ' + esc(name)) + '<br><span style="color:#9fb3ad">' + esc(cut(desc, 200)) + '</span>');
          var nb = el('<button class="g306b" type="button">اللي بعده ›</button>');
          nb.onclick = function () { i++; draw(); };
          v.appendChild(fb); v.appendChild(nb);
        };
        v.appendChild(b);
      });
    }
    draw();
  };

  /* --- ٢٧) اختار اتنين من نفس الموضوع --- */
  E.picktwo = function (v, cfg, g, done) {
    var n = cfg.n || 6, pool = bank() || [];
    var withTopic = pool.filter(function (c) { return c.topic; });
    if (withTopic.length < 20) { v.appendChild(el('<div class="g306hint">المحتوى لسه ما وصلش.</div>')); return; }
    var i = 0, sc = 0;
    function draw() {
      v.innerHTML = '';
      if (i >= n) { saveProg(g.id, sc / n * 3, sc, n); return done(sc, n); }
      var t = pick(uniq(withTopic.map(function (c) { return c.topic; })));
      var same = shuf(withTopic.filter(function (c) { return c.topic === t; })).slice(0, 2);
      var other = shuf(withTopic.filter(function (c) { return c.topic !== t; })).slice(0, 2);
      if (same.length < 2 || other.length < 2) { i++; return draw(); }
      var items = shuf(same.concat(other)), chosen = [];
      v.appendChild(el('<div class="g306hud"><span>جولة <b>' + ar(i + 1) + '</b> من <b>' + ar(n) + '</b></span><span>صح <b>' + ar(sc) + '</b></span></div>'));
      v.appendChild(el('<div class="g306q"><div class="m">' + esc(cfg.ask || 'اختار الاتنين اللي من نفس الموضوع') + '</div><div class="t">' + esc(cut(t, 60)) + '</div></div>'));
      var fb = el('<div class="g306fb"></div>'), over = false;
      items.forEach(function (c) {
        var b = el('<button class="g306b" type="button">' + esc(cut(c.a, 100)) + '</button>');
        b.onclick = function () {
          if (over) { return; }
          if (chosen.indexOf(c) >= 0) { return; }
          chosen.push(c); b.className = 'g306b sel';
          if (chosen.length === 2) {
            over = true;
            var good = chosen.every(function (x) { return x.topic === t; });
            if (good) { sc++; }
            feedback(fb, good, good ? 'صح ✔' : 'غلط ✘ — لازم الاتنين من «' + esc(cut(t, 60)) + '»');
            var nb = el('<button class="g306b" type="button">اللي بعده ›</button>');
            nb.onclick = function () { i++; draw(); };
            v.appendChild(fb); v.appendChild(nb);
          }
        };
        v.appendChild(b);
      });
    }
    draw();
  };

  /* --- ٢٨) عشرين سؤال: تضييق بالاحتمالات --- */
  E.q20 = function (v, cfg, g, done) {
    var pool = bank() || [];
    if (pool.length < 30) { v.appendChild(el('<div class="g306hint">المحتوى لسه ما وصلش.</div>')); return; }
    var target = pick(pool), cands = shuf(pool).slice(0, 24);
    if (cands.indexOf(target) < 0) { cands[0] = target; }
    var asked = [], qn = 0;
    function letters(s) { return String(s).replace(/[^\u0621-\u064A]/g, '').length; }
    function draw() {
      v.innerHTML = '';
      v.appendChild(el('<div class="g306hud"><span>سؤال <b>' + ar(qn) + '</b> من <b>' + ar(20) + '</b></span><span>احتمالات <b>' + ar(cands.length) + '</b></span></div>'));
      if (cands.length <= 1 || qn >= 20) {
        var fb0 = el('<div class="g306fb"></div>'), answered0 = false;
        v.appendChild(el('<div class="g306q"><div class="m">وصلنا لده — هو الصح؟</div><div class="t">' + esc(cut(cands[0] ? cands[0].a : target.a, 160)) + '</div></div>'));
        var yes = el('<button class="g306b" type="button">أيوه هو</button>');
        yes.onclick = function () { if (answered0) { return; } answered0 = true; var good = cands[0] === target; saveProg(g.id, good ? 3 : 1, good ? 1 : 0, 1); done(good ? 1 : 0, 1); };
        v.appendChild(yes);
        return;
      }
      v.appendChild(el('<div class="g306q"><div class="m">' + esc(cfg.ask || 'أنا فاكر كارت. اسأل أسئلة تضيّق الاحتمالات، وبعدها خمّن.') + '</div><div class="t">' + esc(cut(target.q, 140)) + '</div></div>'));
      var qs = [
        { t: 'الإجابة بتبدأ بـ«' + (target.a.charAt(0)) + '»؟', f: function (c) { return c.a.charAt(0) === target.a.charAt(0); } },
        { t: 'طول الإجابة ' + ar(letters(target.a)) + ' حرف؟', f: function (c) { return letters(c.a) === letters(target.a); } },
        { t: 'من موضوع «' + cut(target.topic || '—', 30) + '»؟', f: function (c) { return c.topic === target.topic; } }
      ];
      qs.forEach(function (q) {
        if (asked.indexOf(q.t) >= 0) { return; }
        var b = el('<button class="g306b" type="button">❓ ' + esc(q.t) + '</button>');
        b.onclick = function () {
          asked.push(q.t); qn++;
          var before = cands.length;
          cands = cands.filter(q.f);
          if (!cands.length) { cands = shuf(pool).slice(0, 6); if (cands.indexOf(target) < 0) { cands[0] = target; } }
          if (cands.length === before) { v.appendChild(el('<div class="g306hint">السؤال ده ما غيّرش حاجة.</div>')); }
          draw();
        };
        v.appendChild(b);
      });
      var gb = el('<button class="g306b" type="button">خمّن دلوقتي</button>');
      gb.onclick = function () { cands = [cands[0]]; draw(); };
      v.appendChild(gb);
    }
    draw();
  };

  /* --- ٢٩) القرائن --- */
  E.clues = function (v, cfg, g, done) {
    var n = cfg.n || 6, pool = bank() || [];
    var cards = sample(n, function (c) { return c.a.split(/\s+/).length <= 8; });
    if (!cards.length) { v.appendChild(el('<div class="g306hint">المحتوى لسه ما وصلش.</div>')); return; }
    var i = 0, sc = 0;
    function draw() {
      v.innerHTML = '';
      if (i >= cards.length) { saveProg(g.id, sc / cards.length * 3, sc, cards.length); return done(sc, cards.length); }
      var c = cards[i], a = c.a;
      var clues = ['طول الإجابة ' + ar(a.length) + ' حرف وبتظهر منها: ' + a.charAt(0) + '…' + a.charAt(a.length - 1),
        'الكارت ده من موضوع «' + (c.topic || 'عام') + '»',
        'السؤال اللي عليه: ' + cut(c.q, 90)];
      var shown = 1;
      v.appendChild(el('<div class="g306hud"><span>لغز <b>' + ar(i + 1) + '</b> من <b>' + ar(cards.length) + '</b></span><span>صح <b>' + ar(sc) + '</b></span></div>'));
      var box = el('<div class="g306q"></div>');
      var list = el('<div></div>'); box.appendChild(list); v.appendChild(box);
      function paint() { list.innerHTML = ''; for (var k = 0; k < shown; k++) { list.appendChild(el('<div class="g306hint">قرينة ' + ar(k + 1) + ': ' + esc(clues[k]) + '</div>')); } }
      paint();
      var cb = el('<button class="g306b" type="button">قرينة زيادة</button>');
      cb.onclick = function () { if (shown < clues.length) { shown++; paint(); } };
      v.appendChild(cb);
      var opts = opts4(c, pool), fb = el('<div class="g306fb"></div>'), answered = false;
      opts.forEach(function (o) {
        var b = el('<button class="g306b" type="button">' + esc(cut(o, 120)) + '</button>');
        b.onclick = function () {
          if (answered) { return; }
          answered = true;
          var good = norm(o) === norm(a);
          b.className = 'g306b ' + (good ? 'ok' : 'bad');
          if (good) { sc++; } else { addMistake(c); }
          feedback(fb, good, good ? 'صح ✔' : 'غلط ✘ — الصح: ' + esc(cut(a, 120)));
          var nb = el('<button class="g306b" type="button">اللي بعده ›</button>');
          nb.onclick = function () { i++; draw(); };
          v.appendChild(fb); v.appendChild(nb);
        };
        v.appendChild(b);
      });
    }
    draw();
  };

  /* --- ٣٠) مراجعة الأخطاء --- */
  E.wrong = function (v, cfg, g, done) {
    var w = mistakes();
    v.innerHTML = '';
    if (!w.length) { v.appendChild(el('<div class="g306hint">لسه مفيش أخطاء مسجّلة. العب أي لعبة أسئلة وأي غلطة هتتجمع هنا.</div>')); return; }
    v.appendChild(el('<div class="g306hint">' + ar(w.length) + ' كارت غلطت فيهم. راجعهم وامسح اللي حفظته.</div>'));
    var i = 0, sc = 0;
    function draw() {
      v.innerHTML = '';
      if (i >= w.length) { saveProg(g.id, sc / w.length * 3, sc, w.length); return done(sc, w.length); }
      var x = w[i];
      v.appendChild(el('<div class="g306hud"><span>كارت <b>' + ar(i + 1) + '</b> من <b>' + ar(w.length) + '</b></span><span>صح <b>' + ar(sc) + '</b></span></div>'));
      v.appendChild(el('<div class="g306q"><div class="m">' + esc(x.q) + '</div><div class="t" id="wrong-a" style="filter:blur(5px)">' + esc(x.a) + '</div></div>'));
      var reveal = el('<button class="g306b" type="button">شوف الإجابة</button>');
      reveal.onclick = function () { var t = v.querySelector('#wrong-a'); if (t) { t.style.filter = 'none'; } };
      v.appendChild(reveal);
      var okb = el('<button class="g306b ok" type="button">حفظتها ✓ (امسحها)</button>');
      okb.onclick = function () { sc++; dropMistake(x.id); i++; draw(); };
      var nb = el('<button class="g306b" type="button">لسه ›</button>');
      nb.onclick = function () { i++; draw(); };
      v.appendChild(okb); v.appendChild(nb);
    }
    draw();
  };

  /* --- أسماء بديلة --- */
  E.half = function (v, cfg, g, done) { cfg = { e: 'reveal', half: true, n: cfg.n || 6 }; E.reveal(v, cfg, g, done); };
  E.timeline = function (v, cfg, g, done) { cfg = { e: 'order', src: 'sura', n: cfg.n || 6 }; E.order(v, cfg, g, done); };
  E.numpair = function (v, cfg, g, done) { cfg = { e: 'match', pairs: 4, ask: 'وصّل السؤال بالرقم الصح' }; E.match(v, cfg, g, done); };

  /* ================= الإعدادات: ٣٠٦ لعبة ================= */
  var BYKEY = {
    memgame: { e: 'mem', g: 2, groups: 6, cols: 4 },
    mem3: { e: 'mem', g: 3, groups: 4, cols: 3 },
    mem4: { e: 'mem', g: 4, groups: 3, cols: 4 },
    memsingle: { e: 'mem', g: 2, groups: 6, oneFlip: true },
    memlayer: { e: 'mem', g: 2, groups: 4, layers: 3 },
    mempeek: { e: 'mem', g: 2, groups: 6, peek: 2000 },
    memtimer: { e: 'mem', g: 2, groups: 6, timer: 90 },
    chaingame: { e: 'chain', n: 8 },
    picktwo: { e: 'picktwo', n: 6 },
    draggame: { e: 'drag', n: 8 },
    gridgame: { e: 'grid', n: 4, size: 6 },
    revealgame: { e: 'reveal', n: 6 },
    oddone: { e: 'oddone', n: 6 },
    half: { e: 'reveal', half: true, n: 6 },
    keyword: { e: 'keyword', n: 6 },
    countletters: { e: 'countletters', n: 6 },
    classify: { e: 'classify', bins: 2, n: 8 },
    hunt: { e: 'hunt', n: 6, board: 9 },
    orderstory: { e: 'order', src: 'sura', n: 5 },
    numpair: { e: 'match', pairs: 4 },
    gapgame: { e: 'gap', n: 8 },
    reverse: { e: 'quiz', reverse: true, n: 10 },
    tfgame: { e: 'tf', n: 10 },
    closestnum: { e: 'closestnum', n: 6 },
    whogame: { e: 'whogame', n: 6 },
    fixit: { e: 'fixit', n: 6 },
    filtergame: { e: 'classify', bins: 2, n: 6 },
    sortgame: { e: 'classify', bins: 3, n: 9 },
    typein: { e: 'typein', n: 6 },
    letters: { e: 'anagram', n: 5 },
    anagram: { e: 'anagram', n: 5 },
    puzzlegame: { e: 'puzzlegame', n: 5 },
    shapes: { e: 'visual', n: 6 },
    tangle: { e: 'match', pairs: 4 },
    match: { e: 'match', pairs: 4 },
    flash: { e: 'flash', n: 5 },
    soundgame: { e: 'sound', n: 6 },
    pagemem: { e: 'pagemem', n: 5 },
    ladder: { e: 'ladder', rungs: 5 },
    timeline: { e: 'order', src: 'sura', n: 6 },
    quiz20: { e: 'quiz', n: 20 },
    todayround: { e: 'quiz', n: 10 },
    wrong: { e: 'wrong' },
    diffgrid: { e: 'visual', n: 6 },
    trace: { e: 'visual', n: 6 },
    nomistake: { e: 'quiz', n: 20 },
    q20: { e: 'q20' },
    cluesgame: { e: 'clues', n: 6 },
    placegame: { e: 'drag', n: 8 }
  };
  /* تصحيح الألعاب اللي ميكانيكاها مش مطابقة لاسمها */
  var BYNAME = {
    'التقليب المتحرك': { e: 'mem', g: 2, groups: 6 },
    'تقليب بلا شبكة': { e: 'mem', g: 2, groups: 8, cols: 4 },
    'مطابقة الأضداد': { e: 'match', pairs: 4, ask: 'وصّل الكلمة بضدها' },
    'الخطأ في الجملة': { e: 'fixit', n: 6 },
    'شوف واحفظ': { e: 'flash', n: 5, ms: 5000 },
    'حفظ تلقائي': { e: 'mem', g: 2, groups: 6 },
    'اكتب الترتيب': { e: 'typein', n: 6 },
    'ترتيب بالمسافة': { e: 'order', src: 'num', n: 5 },
    'نظرة واحدة': { e: 'mem', g: 2, groups: 6, peek: 2500 },
    'عمود مخفي وعمود ظاهر': { e: 'mem', g: 2, groups: 6, cols: 2 },
    'ترتيب أعمى': { e: 'mem', g: 2, groups: 6 },
    'ذاكرة الأرقام': { e: 'closestnum', n: 6 },
    'ذاكرة الأصوات': { e: 'sound', n: 6 },
    'الظل المقلوب': { e: 'visual', n: 6 },
    'مدى الذاكرة': { e: 'mem', g: 2, groups: 8, cols: 4 },
    'قصر الذاكرة': { e: 'flash', n: 5, ms: 2500 },
    'تذكر بعد مقاطعة': { e: 'flash', n: 5, ms: 3000 },
    'أناجرام': { e: 'anagram', n: 5 },
    'حروف الآية مبعثرة': { e: 'anagram', n: 5 },
    'ترتيب أبجدي للكلمة': { e: 'anagram', n: 5 },
    'قطع المربع': { e: 'puzzlegame', n: 5 },
    'رموز وكلمات': { e: 'clues', n: 6 },
    'تداخل الحروف': { e: 'grid', n: 4, size: 5 },
    'برج الترتيب': { e: 'ladder', rungs: 6 },
    'الشرائح المقطوعة': { e: 'puzzlegame', n: 5 },
    'الصور المتتابعة': { e: 'order', src: 'sura', n: 5 },
    'الحركة الواحدة': { e: 'mem', g: 2, groups: 6, oneFlip: true },
    'مواقيت اليوم': { e: 'order', src: 'salah', n: 5 },
    'إيقاع الضغطات': { e: 'flash', n: 5, ms: 3000 },
    'ترتيب بالحجم البصري': { e: 'order', src: 'alpha', n: 5 },
    'العد التنازلي للحدث': { e: 'order', src: 'juz', n: 5 },
    'المقارنة الثنائية': { e: 'match', pairs: 4 },
    'الغرفة المقفولة': { e: 'clues', n: 6 },
    'المتاهة بأبواب': { e: 'grid', n: 4, size: 6 },
    'المصحف الكامل': { e: 'order', src: 'juz', n: 6 },
    'الإسناد الكامل': { e: 'chain', n: 8 },
    'الخلافة': { e: 'order', src: 'sura', n: 5 },
    'المناسك الكبرى': { e: 'order', src: 'salah', n: 6 },
    'الجاذبية': { e: 'hunt', n: 6, board: 9 },
    'عجلة التوصيل': { e: 'hunt', n: 6, board: 9 },
    'النرد': { e: 'hunt', n: 6, board: 9 },
    'العد السريع': { e: 'hunt', n: 6, board: 9, timer: 20 },
    'المطاردة': { e: 'hunt', n: 6, board: 9, timer: 15 },
    'خطين متداخلين': { e: 'classify', bins: 2, n: 8 },
    'الصندوق المغلق': { e: 'classify', bins: 2, n: 8 },
    'التصنيف المزدوج': { e: 'classify', bins: 3, n: 9 },
    'المزاد على الوقت': { e: 'ladder', rungs: 6 },
    'الوقت المتوقف': { e: 'ladder', rungs: 6 },
    'الجسر': { e: 'ladder', rungs: 5 },
    'المسار المتعرج': { e: 'ladder', rungs: 5 },
    'الرحلة': { e: 'ladder', rungs: 6 },
    'بطاقات بالصوت': { e: 'sound', n: 6 },
    'صوت ومكان': { e: 'sound', n: 6 },
    'نغمة واسم': { e: 'sound', n: 6 },
    'طويل وقصير': { e: 'sound', n: 6 },
    'المسموع والمكتوب': { e: 'sound', n: 6 },
    'الذاكرة السمعية المتسلسلة': { e: 'sound', n: 6 },
    'اسمع وحدد الكلمة': { e: 'sound', n: 6 },
    'اسمع واعرف السورة': { e: 'sound', n: 6, src: 'sura' },
    'منع التكرار': { e: 'quiz', n: 10 },
    'تباعد التكرار': { e: 'quiz', n: 10 },
    'محرك التلميحات': { e: 'ladder', rungs: 5 },
    'وضع بلا مؤقت': { e: 'quiz', n: 12 },
    'صعوبة متكيفة': { e: 'quiz', n: 12 },
    'توليد شبكة': { e: 'grid', n: 4, size: 6 },
    'توليد أزواج': { e: 'match', pairs: 4 },
    'مشتتات ذكية': { e: 'quiz', n: 10 },
    'تقطيع ذكي': { e: 'puzzlegame', n: 5 },
    'ربط المحتوى': { e: 'match', pairs: 4 },
    'قيّم نفسك': { e: 'quiz', n: 12 },
    'السباق مع نفسك': { e: 'quiz', n: 20, timer: 25 },
    'الأسئلة المتقاطعة': { e: 'quiz', n: 20 },
    'الجولة المختلطة': { e: 'quiz', n: 15 },
    'جولة اليوم': { e: 'quiz', n: 10 },
    'بلا أخطاء': { e: 'quiz', n: 20 },
    'مراجعة الأخطاء': { e: 'wrong' },
    'عشرين سؤال': { e: 'q20' }
  };
  var FILTERS = {
    short: function (c) { return c.a.length <= 18 && c.q.length <= 110; },
    long: function (c) { return c.a.length >= 30; },
    num: function (c) { return /[0-9\u0660-\u0669]/.test(c.a); },
    ex: function (c) { return !!(c.ex && c.ex.length > 25); },
    topic: function (c) { return !!(c.topic && c.topic.length > 3); },
    verse: function (c) { return c.q.indexOf('الآية') >= 0 || c.a.indexOf('الآية') >= 0; }
  };
  var VARP = {
    drag: { n: [6, 8, 10], vf: ['short', 'long', 'num', 'ex', 'topic'] },
    order: { src: ['sura', 'juz', 'salah', 'adhkar', 'num', 'alpha'], n: [5, 6, 4] },
    classify: { bins: [2, 3], n: [6, 8, 9], vf: ['short', 'long', 'num', 'topic'] },
    mem: { groups: [4, 5, 6, 7], cols: [4, 3] },
    quiz: { n: [8, 10, 12, 15], vf: ['short', 'long', 'num', 'ex', 'topic', 'verse'] },
    grid: { size: [5, 6, 7], n: [3, 4, 5], vf: ['short', 'num', 'topic'] },
    gap: { n: [6, 8, 10], vf: ['short', 'long', 'ex'] },
    chain: { n: [6, 8, 10] },
    reveal: { n: [4, 6, 8], vf: ['short', 'long', 'ex'] },
    ladder: { rungs: [4, 5, 6], vf: ['short', 'long', 'num'] },
    flash: { ms: [2500, 4000, 6000], vf: ['short', 'long', 'ex'] },
    anagram: { n: [4, 5, 6] },
    puzzlegame: { n: [4, 5, 6] },
    clues: { n: [4, 6, 8], vf: ['short', 'long', 'num'] },
    hunt: { board: [6, 9, 12], vf: ['short', 'long', 'num'] },
    picktwo: { n: [4, 6, 8], vf: ['short', 'long', 'topic'] },
    oddone: { n: [4, 6, 8] },
    fixit: { n: [4, 6, 8], vf: ['short', 'long', 'ex'] },
    closestnum: { n: [4, 6, 8] },
    typein: { n: [4, 6, 8], vf: ['short', 'num', 'long'] },
    visual: { n: [4, 6, 8] },
    sound: { n: [4, 6, 8] }
  };
  var VARMAP = (function () {
    var out = {}, seen = {}, G = W.GAMES || [];
    for (var i = 0; i < G.length; i++) {
      var g = G[i];
      if (BYNAME[g.name]) { continue; }
      var base = BYKEY[g.key] || { e: 'quiz' };
      var e = base.e, pal = VARP[e];
      if (!pal) { continue; }
      seen[e] = (seen[e] || 0);
      var idx = seen[e]++;
      out[g.id] = {};
      for (var k in pal) { out[g.id][k] = pal[k][idx % pal[k].length]; }
    }
    return out;
  })();
  function cfgFor(g) {
    var base = BYKEY[g.key] || { e: 'quiz', n: 10 };
    var o = BYNAME[g.name];
    var cfg = { e: base.e };
    for (var k in base) { if (k !== 'e') { cfg[k] = base[k]; } }
    var v = VARMAP[g.id];
    if (v) { for (var k1 in v) { cfg[k1] = v[k1]; } }
    if (cfg.vf && FILTERS[cfg.vf]) { cfg.filter = FILTERS[cfg.vf]; }
    if (o) { for (var k2 in o) { cfg[k2] = o[k2]; } }
    return cfg;
  }
  W.__G306CFG = W.__G306CFG || {};

  /* ================= الهَب ================= */
  var FAM = {
    mem: 'ذاكرة', order: 'ترتيب', classify: 'تصنيف وفرز', match: 'توصيل', grid: 'شبكات',
    drag: 'سحب ومواضع', gap: 'كلمات ناقصة', quiz: 'أسئلة', reveal: 'كشف وتلميح', hunt: 'تدوير وصيد',
    ladder: 'سلّم ودرجات', sound: 'صوت وسمع', typein: 'كتابة', anagram: 'حروف', chain: 'سلاسل',
    tf: 'صح وغلط', flash: 'فلاش وذاكرة سريعة', oddone: 'المختلف', fixit: 'تصحيح', keyword: 'كلمات مفتاحية',
    countletters: 'عد الحروف', puzzlegame: 'بازل كلمات', pagemem: 'ذاكرة مكانية', visual: 'بصري',
    closestnum: 'أرقام', whogame: 'شخصيات', clues: 'قرائن', q20: 'عشرين سؤال', picktwo: 'اختيار متعدد',
    wrong: 'مراجعة أخطاء'
  };
  function famOf(cfg) { return FAM[cfg.e] || 'أسئلة'; }
  function allGames() {
    var G = W.GAMES || [];
    return G.map(function (g) { return { g: g, cfg: cfgFor(g) }; });
  }
  function stars(id) { var p = prog(id); return p.stars || 0; }

  function openGame(g) {
    var cfg = cfgFor(g);
    screen(g.name, function (body) {
      var eng = E[cfg.e] || E.quiz;
      var ctx = { id: g.id };
      eng(body, cfg, ctx, function (score, total) {
        result(body, g.name, score, total, function () { openGame(g); }, function () { closeAll(); hub(); });
      });
    });
  }

  function hub() {
    screen('الألعاب — ٣٠٦ لعبة', function (body) {
      var items = allGames();
      var state = { q: '', fam: '', fav: false };
      var listBox = el('<div></div>');
      body.appendChild(el('<div class="g306hint">' + ar(items.length) + ' لعبة أوفلاين. اختار لعبة، أو دوّر باسمها.</div>'));
      var inp = el('<input class="g306input" type="text" placeholder="دوّر على لعبة…" />');
      body.appendChild(inp);
      var chips = el('<div style="margin:10px 0"></div>');
      body.appendChild(chips);
      body.appendChild(listBox);
      function chip(txt, on, fn) {
        var c = el('<span class="g306chip' + (on ? ' on' : '') + '">' + esc(txt) + '</span>');
        c.onclick = fn; return c;
      }
      function render() {
        chips.innerHTML = '';
        chips.appendChild(chip('الكل', !state.fam && !state.fav, function () { state.fam = ''; state.fav = false; render(); }));
        chips.appendChild(chip('★ المفضلة', state.fav, function () { state.fav = !state.fav; render(); }));
        var fams = uniq(items.map(function (x) { return x.cfg.e; }));
        fams.forEach(function (f) {
          chips.appendChild(chip(FAM[f] || f, state.fam === f, function () { state.fam = state.fam === f ? '' : f; render(); }));
        });
        listBox.innerHTML = '';
        var fav = favList();
        var shown = items.filter(function (x) {
          if (state.fam && x.cfg.e !== state.fam) { return false; }
          if (state.fav && !fav[x.g.id]) { return false; }
          if (state.q && norm(x.g.name).indexOf(norm(state.q)) < 0) { return false; }
          return true;
        });
        listBox.appendChild(el('<div class="g306hint">' + ar(shown.length) + ' لعبة ظاهرة</div>'));
        shown.forEach(function (x) {
          var st = stars(x.g.id);
          var stx = ''; for (var si = 0; si < st; si++) { stx += '★'; }
          var row = el('<div class="g306li"><span class="n">' + esc(x.g.name) + '<div class="c">' + esc(famOf(x.cfg)) + '</div></span><span class="s">' + stx + '</span></div>');
          row.onclick = function () { openGame(x.g); };
          var fv = el('<span class="g306chip' + (fav[x.g.id] ? ' on' : '') + '">♥</span>');
          fv.onclick = function (ev) { if (ev && ev.stopPropagation) { ev.stopPropagation(); } toggleFav(x.g.id); render(); };
          row.appendChild(fv);
          listBox.appendChild(row);
        });
        if (!shown.length) { listBox.appendChild(el('<div class="g306hint">مفيش لعبة بالاسم ده.</div>')); }
      }
      inp.oninput = function () { state.q = inp.value; render(); };
      render();
    });
  }

  /* ================= التسجيل ================= */
  W.__G306 = {
    open: function (id) {
      var G = W.GAMES || [];
      for (var i = 0; i < G.length; i++) { if (G[i].id === id) { openGame(G[i]); return true; } }
      return false;
    },
    hub: hub,
    list: function () { return (W.GAMES || []).map(function (g) { return { id: g.id, name: g.name, engine: cfgFor(g).e }; }); },
    cfg: function (id) {
      var G = W.GAMES || [];
      for (var i = 0; i < G.length; i++) { if (G[i].id === id) { return cfgFor(G[i]); } }
      return null;
    },
    engines: Object.keys(E)
  };
  try {
    var FT = W.__FT_FEATURES = W.__FT_FEATURES || [];
    if (!FT.some(function (f) { return f && f.key === 'games306'; })) {
      FT.push({ key: 'games306', title: 'الألعاب (٣٠٦)', sub: 'كل الألعاب الأوفلاين في مكان واحد', run: hub });
    }
  } catch (e) {}
})(window, document);
