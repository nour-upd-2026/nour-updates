/* محرك الألعاب: بيقرا حزمة data/games30.js ويشغّل ميكانيكا كل نوع.
   المحتوى كله من الحزمة زي ما وصل، المحرك ما بيألّفش نص. أوفلاين بالكامل. */
(function () {
  'use strict';
  var W = window;
  if (W.__NOOR_GAMESX__) return;
  W.__NOOR_GAMESX__ = 1;

  /* ---------- أدوات ---------- */
  function el(h) { var d = document.createElement('div'); d.innerHTML = String(h).trim(); return d.firstChild; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ar(n) { return String(n == null ? '' : n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }
  function shuf(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function uniq(a, f) { var s = {}, o = []; a.forEach(function (x) { var k = f(x); if (!s[k]) { s[k] = 1; o.push(x); } }); return o; }
  function btn(txt, cls) { var b = document.createElement('button'); b.className = 'gxb ' + (cls || ''); b.type = 'button'; b.textContent = String(txt); return b; }
  function ok(elx) { if (elx) elx.setAttribute('data-ok', '1'); return elx; }
  function quoted(t) { var m = /«([^»]{2,40})»/.exec(String(t == null ? '' : t)); return m ? m[1].trim() : null; }
  function face(t) { return quoted(t) || String(t == null ? '' : t); }
  function typeName(t) { return String(t == null ? '' : t).replace(/_/g, ' '); }

  var SID = 'gx30_style';
  function style() {
    if (document.getElementById(SID)) return;
    var s = document.createElement('style'); s.id = SID;
    s.textContent = [
      '.gxov .ftbody{padding:12px 12px 90px}',
      '.gxq{background:#12202a;border:1px solid rgba(255,255,255,.12);border-radius:14px;padding:12px;margin:0 0 10px}',
      '.gxqsmall{color:#9fb3ad;font-size:13px;margin-bottom:6px}',
      '.gxqtext{font-size:19px;line-height:1.6;font-weight:600}',
      '.gxopts{display:flex;flex-direction:column;gap:8px}',
      '.gxb{width:100%;text-align:right;padding:13px 14px;border-radius:12px;border:1px solid rgba(255,255,255,.18);background:#0e1116;color:#e9f5ee;font-size:16px;line-height:1.5}',
      '.gxb:active{transform:scale(.99)}',
      '.gxb.gxok{background:#12351f;border-color:#2f8f52}',
      '.gxb.gxbad{background:#3a1517;border-color:#a33}',
      '.gxb.ghost{background:transparent}',
      '.gxhud{display:flex;gap:8px;flex-wrap:wrap;align-items:center;font-size:13px;color:#9fb3ad;margin-bottom:8px}',
      '.gxhud b{color:#e9f5ee;font-weight:600}',
      '.gxbar{height:6px;border-radius:4px;background:rgba(255,255,255,.12);flex:1;min-width:80px;overflow:hidden}',
      '.gxbar i{display:block;height:100%;background:#3fa46a;width:0}',
      '.gxgrid{display:grid;grid-template-columns:repeat(2,1fr);gap:8px}',
      '.gxtile{padding:14px 10px;border-radius:12px;border:1px solid rgba(255,255,255,.18);background:#0e1116;color:#e9f5ee;font-size:15px}',
      '.gxtile.gxok{background:#12351f;border-color:#2f8f52;opacity:.85}',
      '.gxtile.gxbad{background:#3a1517;border-color:#a33}',
      '.gxcols{display:flex;gap:8px}',
      '.gxcol{flex:1;display:flex;flex-direction:column;gap:8px}',
      '.gxcard{padding:12px 10px;border-radius:12px;border:1px solid rgba(255,255,255,.18);background:#0e1116;color:#e9f5ee;font-size:14px;line-height:1.4}',
      '.gxcard.gxsel{border-color:#3fa46a;background:#12251b}',
      '.gxcard.gxok{background:#12351f;border-color:#2f8f52}',
      '.gxcard.gxbad{background:#3a1517;border-color:#a33}',
      '.gxmem{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}',
      '.gxmc{height:74px;border-radius:12px;border:1px solid rgba(255,255,255,.18);background:#0e1116;color:transparent;font-size:12px;line-height:1.25;padding:4px;overflow:hidden}',
      '.gxmc.gxup{color:#e9f5ee;background:#152230}',
      '.gxmc.gxok{color:#e9f5ee;background:#12351f;border-color:#2f8f52}',
      '.gxfb{margin-top:10px;padding:12px;border-radius:12px;font-size:14px;line-height:1.6}',
      '.gxfb.good{background:#0f2a1a;border:1px solid #2f8f52}',
      '.gxfb.bad{background:#2a1114;border:1px solid #a33}',
      '.gxres{text-align:center;padding:16px}',
      '.gxstars{font-size:34px;letter-spacing:6px;color:#e8c469;margin:8px 0}',
      '.gxgame{display:flex;flex-direction:column;gap:4px;padding:12px;border-radius:14px;border:1px solid rgba(255,255,255,.12);background:#101820;margin-bottom:8px}',
      '.gxgame .nm{font-size:16px;font-weight:600}',
      '.gxgame .tp{font-size:12px;color:#9fb3ad}',
      '.gxlv{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin-top:8px}',
      '.gxlv button{padding:10px 0;border-radius:10px;border:1px solid rgba(255,255,255,.16);background:#0e1116;color:#e9f5ee;font-size:14px}',
      '.gxlv button.gxlock{opacity:.4}',
      '.gxres2{display:flex;gap:8px;margin-top:10px}',
      '.gxres2 .gxb{text-align:center}',
      '.gxwheel{width:150px;height:150px;border-radius:50%;margin:6px auto;border:3px solid #3fa46a;display:flex;align-items:center;justify-content:center;font-size:16px;background:#101820}',
      '.gxmeter{display:flex;gap:10px;font-size:13px;color:#9fb3ad;margin-bottom:8px}',
      '.gxmeter b{color:#e9f5ee}'
    ].join('\n');
    (document.head || document.documentElement).appendChild(s);
  }

  /* ---------- شاشات ---------- */
  var stack = [];
  function screen(title, build) {
    style();
    var ov = el('<div class="ftov gxov"></div>');
    var bar = el('<div class="ftbar"><button class="ftback">\u2039</button><div class="fttitle">' + esc(title) + '</div><button class="ftx">\u00D7</button></div>');
    var body = el('<div class="ftbody"></div>');
    ov.appendChild(bar); ov.appendChild(body); document.body.appendChild(ov); stack.push(ov);
    bar.querySelector('.ftback').onclick = closeTop;
    bar.querySelector('.ftx').onclick = closeAll;
    try { build(body, ov); } catch (e) { body.appendChild(el('<div class="fthint">حصل خطأ في الشاشة: ' + esc(e.message) + '</div>')); }
    return ov;
  }
  function closeTop() { var ov = stack.pop(); if (ov && ov.parentNode) ov.parentNode.removeChild(ov); }
  function closeAll() { while (stack.length) { var ov = stack.pop(); if (ov && ov.parentNode) ov.parentNode.removeChild(ov); } }

  /* ---------- تقدّم اللاعب ---------- */
  var PKEY = 'feat.gx30.';
  function prog(id) { try { return JSON.parse(localStorage.getItem(PKEY + id) || '{}') || {}; } catch (e) { return {}; } }
  function saveProg(id, v) { try { localStorage.setItem(PKEY + id, JSON.stringify(v || {})); } catch (e) {} }
  function starsOf(id) { var p = prog(id); return p.stars || {}; }
  function unlocked(id) { var p = prog(id); return Math.max(1, Number(p.max || 1)); }

  /* ---------- الحزمة ---------- */
  function games() { return (W.__GAMES30 || []); }
  function byId(id) { var a = games(); for (var i = 0; i < a.length; i++) if (a[i].id === id) return a[i]; return null; }

  var NEEDK = { stations: 1, forks: 1, words: 1, items: 1, names: 1, questions: 1, decisions: 1, pairs: 1, cards: 0.5, rounds: 1,
    claims: 1, spots: 1, steps: 1, beats: 1, waves: 1, casts: 1, goals: 1, pieces: 1, gears: 1, links: 1, letters: 1, gaps: 1,
    chapters: 1, lots: 1, rungs: 1, nodes: 1, sentences: 1, blanks: 1 };
  function needOf(g, L) {
    for (var k in NEEDK) { if (L && L[k] != null) return Math.max(1, Math.round(Number(L[k]) * NEEDK[k])); }
    return Math.min(6, g.bank.length);
  }
  function tagOf(it) { return String(it && it.t != null ? it.t : '').trim(); }
  function levelTags(L) {
    var out = [];
    Object.keys(L || {}).forEach(function (k) {
      if (k === 'note' || k === 'level') return;
      var v = L[k];
      if (typeof v === 'string') out.push(v);
      else if (v && v.length && typeof v[0] === 'string') v.forEach(function (x) { out.push(String(x)); });
    });
    return out;
  }
  function poolFor(g, L) {
    var tags = levelTags(L);
    if (!tags.length) return g.bank.slice();
    var set = {};
    tags.forEach(function (t) { set[String(t)] = 1; });
    var hit = g.bank.filter(function (it) { return set[tagOf(it)]; });
    return hit.length ? hit : g.bank.slice();
  }
  /* قاعدة الوالد: ممنوع التكرار جوه المستوى، ومسموح بين المستويات.
     لو المستوى طلب أكتر من المتاح في بنكه، نكمّل من باقي بنك نفس اللعبة. */
  function pickItems(g, L, n) {
    var pool = uniq(shuf(poolFor(g, L)), function (x) { return String(x.q); });
    var out = pool.slice(0, n);
    if (out.length < n) {
      var seen = {}; out.forEach(function (x) { seen[String(x.q)] = 1; });
      var rest = shuf(g.bank).filter(function (x) { return !seen[String(x.q)]; });
      out = out.concat(rest.slice(0, n - out.length));
    }
    return out;
  }

  /* ---------- لوحة النتيجة ---------- */
  function drawHud(run) {
    var sc = run.g.scoring || {};
    var pct = run.items.length ? Math.round((run.right / run.items.length) * 100) : 0;
    var extra = '';
    if (run.g.type === 'شراء_بالمعنى') extra = ' · <b>' + ar(run.coins) + '</b> ' + esc(run.g.settings.coin_name || 'نقطة');
    if (run.g.type === 'مسار_موارد') extra = ' · مية <b>' + ar(run.water) + '</b> · أكل <b>' + ar(run.food) + '</b>';
    run.hud.innerHTML = '<span>سؤال <b>' + ar(Math.min(run.i + 1, run.items.length)) + '</b> من <b>' + ar(run.items.length) + '</b></span>'
      + '<span>نقاط <b>' + ar(run.score) + '</b></span>'
      + '<span class="gxbar"><i style="width:' + pct + '%"></i></span>' + extra;
  }

  /* ---------- محرك الجولة ---------- */
  function newRun(g, L, items) {
    return {
      g: g, L: L, items: items, i: 0, score: 0, right: 0, wrong: 0, hints: 0,
      coins: Number((g.settings || {}).coin_start || 0),
      water: Number((g.settings || {}).water_start || 0),
      food: Number((g.settings || {}).food_start || 0),
      overflow: 0, cur: null
    };
  }

  function mkApi(run, lvl) {
    var g = run.g, L = run.L, S = g.scoring || {}, sc = g.settings || {};
    var api = {}, busy = false, tid = null, tleft = 0;
    api.run = run; api.level = lvl;
    api.setItem = function (it) { run.cur = it; };
    api.busy = function () { return busy; };
    api.hud = function () { drawHud(run); };
    api.state = function () { return { i: run.i, score: run.score, right: run.right, wrong: run.wrong, total: run.items.length }; };

    api.stopTimer = function () { if (tid) { clearInterval(tid); tid = null; } };
    api.timer = function (secs, onEnd) {
      api.stopTimer();
      if (!secs) return;
      tleft = secs;
      var lab = el('<span class="gxtimer" dir="ltr">\u23F1 <b>' + ar(tleft) + '</b></span>');
      run.hud.appendChild(lab);
      tid = setInterval(function () {
        tleft--;
        if (lab.parentNode) lab.innerHTML = '\u23F1 <b>' + ar(Math.max(0, tleft)) + '</b>';
        if (tleft <= 0) { api.stopTimer(); try { onEnd(); } catch (e) {} }
      }, 1000);
    };

    api.answer = function (good, it, then) {
      if (busy) return;
      busy = true;
      api.stopTimer();
      var d = good ? Number(S.correct != null ? S.correct : 10) : Number(S.wrong != null ? S.wrong : -3);
      run.score += d;
      if (good) run.right++; else run.wrong++;
      if (g.type === 'شراء_بالمعنى' && good) { run.coins += Number(S.coins_per_correct || 0); }
      if (g.type === 'مسار_موارد') {
        if (good) { run.water += Number(S.water_reward || 0); run.food += Number(S.food_reward || 0); }
        else { run.water += Number(sc.water_per_wrong || 0); run.food += Number(sc.food_per_wrong || 0); }
      }
      drawHud(run);
      api.feedback(it, good, function () { busy = false; if (then) then(); });
    };

    api.feedback = function (it, good, cont) {
      var fb = el('<div class="gxfb ' + (good ? 'good' : 'bad') + '"></div>');
      fb.appendChild(el('<div><b>' + (good ? 'صح' : 'غلط') + '</b> · الصح: ' + esc(it ? it.a : '') + '</div>'));
      if (it && it.e) fb.appendChild(el('<div style="margin-top:6px;color:#c8d8d2">' + esc(it.e) + '</div>'));
      var b = btn(good ? 'كمّل' : 'فهمت، كمّل', 'ghost');
      b.onclick = function () { if (fb.parentNode) fb.parentNode.removeChild(fb); cont(); };
      fb.appendChild(b);
      run.stage.appendChild(fb);
      ok(b);
      try { fb.scrollIntoView({ block: 'nearest' }); } catch (e) {}
    };

    api.next = function () { run.i++; api.start(); };

    api.start = function () {
      busy = false;
      run.stage.innerHTML = '';
      if (run.foot) run.foot.innerHTML = '';
      drawHud(run);
      if (run.i >= run.items.length) return api.finish();
      var it = run.items[run.i];
      api.setItem(it);
      var T = TYPES[g.type] || TYPES['عجلة_أسئلة'];
      try {
        if (T.whole) { if (run.i === 0) T.run(api, run); else T.step(api, run, it); }
        else T.item(api, run, it);
      } catch (e) {
        run.stage.appendChild(el('<div class="fthint">حصل خطأ في اللعبة: ' + esc(e.message) + '</div>'));
      }
    };

    api.finish = function () {
      api.stopTimer();
      var total = run.items.length || 1;
      var att = (run.right + run.wrong) || total;
      var pct = Math.round((run.right / att) * 100);
      var pass = Number(S.pass_percent != null ? S.pass_percent : (sc.unlock_percent || 70));
      var th = (sc.stars && sc.stars.length === 3) ? sc.stars.map(Number) : [40, 70, 90];
      var stars = 0; th.forEach(function (x) { if (pct >= x) stars++; });
      var passed = pct >= pass;
      var p = prog(g.id);
      p.stars = p.stars || {}; p.best = p.best || {};
      if (stars > Number(p.stars[lvl] || 0)) p.stars[lvl] = stars;
      if (run.score > Number(p.best[lvl] || 0)) p.best[lvl] = run.score;
      if (passed) p.max = Math.max(Number(p.max || 1), Math.min(10, lvl + 1));
      saveProg(g.id, p);

      run.stage.innerHTML = '';
      run.hud.innerHTML = '';
      var box = el('<div class="gxres gxdone"></div>');
      box.appendChild(el('<div style="font-size:18px;font-weight:600">' + (passed ? 'المستوى خلص' : 'خلّصته، بس محتاج ' + ar(pass) + '٪ عشان تفتح اللي بعده') + '</div>'));
      box.appendChild(el('<div class="gxstars">' + (stars ? new Array(stars + 1).join('\u2605') : '\u2606') + '</div>'));
      box.appendChild(el('<div>نقاطك <b>' + ar(run.score) + '</b> · صح <b>' + ar(run.right) + '</b> · غلط <b>' + ar(run.wrong) + '</b> من <b>' + ar(att) + '</b> محاولة · نسبة <b>' + ar(pct) + '٪</b></div>'));
      var row = el('<div class="gxres2"></div>');
      var again = btn('العب تاني'); again.onclick = function () { closeTop(); play(g, lvl); };
      row.appendChild(again);
      if (passed && lvl < 10) {
        var nx = btn('المستوى ' + ar(lvl + 1)); nx.onclick = function () { closeTop(); play(g, lvl + 1); };
        row.appendChild(nx);
      }
      var back = btn('قايمة المستويات', 'ghost'); back.onclick = function () { closeTop(); levelsScreen(g); };
      row.appendChild(back);
      box.appendChild(row);
      run.stage.appendChild(box);
    };

    return api;
  }

  /* ---------- أدوات واجهة مشتركة ---------- */
  function promptBox(small, big) {
    var q = el('<div class="gxq"></div>');
    if (small) q.appendChild(el('<div class="gxqsmall">' + esc(small) + '</div>'));
    q.appendChild(el('<div class="gxqtext">' + esc(big) + '</div>'));
    return q;
  }
  function choiceList(correctText, list, onPick) {
    var wrap = el('<div class="gxopts"></div>');
    var seen = {};
    shuf(list).forEach(function (txt) {
      var t = String(txt);
      if (seen[t]) return; seen[t] = 1;
      var b = btn(t);
      if (t === String(correctText)) ok(b);
      b.onclick = function () { onPick(t === String(correctText), b); };
      wrap.appendChild(b);
    });
    return wrap;
  }

  /* ---------- الأنواع ---------- */
  var TYPES = {};

  /* ١ شبكة كلمات: كلمة قرآنية قدامها معناها، تختار الكلمة الصح من الشبكة */
  TYPES['شبكة_كلمات'] = { whole: true, run: function (api, run) {
    var items = run.items.slice();
    var head = el('<div></div>');
    var grid = el('<div class="gxgrid"></div>');
    run.stage.appendChild(head); run.stage.appendChild(grid);
    var tiles = {};
    shuf(items).forEach(function (it) {
      var t = el('<button class="gxtile" type="button">' + esc(face(it.q)) + '</button>');
      t.onclick = function () { tap(it, t); };
      tiles[String(it.q)] = t; grid.appendChild(t);
    });
    var left = items.slice();
    function show() {
      Object.keys(tiles).forEach(function (k) { tiles[k].classList.remove('gxok'); tiles[k].removeAttribute('data-ok'); });
      if (!left.length) return api.finish();
      var it = left[0];
      head.innerHTML = '';
      head.appendChild(promptBox('اختار الكلمة اللي معناها كده', it.a));
      ok(tiles[String(it.q)]);
      api.setItem(it);
    }
    function tap(it, t) {
      if (api.busy() || !left.length) return;
      var target = left[0];
      var good = String(it.q) === String(target.q);
      if (good) t.classList.add('gxok'); else { t.classList.add('gxbad'); setTimeout(function () { t.classList.remove('gxbad'); }, 700); }
      api.answer(good, target, function () { left.shift(); run.i++; api.hud(); show(); });
    }
    show();
  }, step: function () {} };

  /* ٢ توصيل أزواج: عمودين، توصّل كل واحد بعاقبته */
  TYPES['توصيل_أزواج'] = { whole: true, run: function (api, run) {
    var items = run.items.slice();
    var wrap = el('<div class="gxcols"></div>');
    var cl = el('<div class="gxcol"></div>'), cr = el('<div class="gxcol"></div>');
    wrap.appendChild(cl); wrap.appendChild(cr);
    run.stage.appendChild(promptBox('', 'وصّل كل واحد بعاقبته'));
    run.stage.appendChild(wrap);
    var sel = null, leftBtn = {};
    shuf(items).forEach(function (it) {
      var b = el('<button class="gxcard" type="button">' + esc(it.q) + '</button>');
      b.onclick = function () { if (sel && sel.side === 'l') sel.b.classList.remove('gxsel'); sel = { side: 'l', it: it, b: b }; b.classList.add('gxsel'); };
      leftBtn[String(it.q)] = b;
      cl.appendChild(b);
    });
    var rightBtn = {};
    shuf(items).forEach(function (it) {
      var b = el('<button class="gxcard" type="button">' + esc(it.a) + '</button>');
      b.onclick = function () { pick(it, b); };
      rightBtn[String(it.q)] = b;
      cr.appendChild(b);
    });
    function arm() {
      if (!items.length) return api.finish();
      // للاختبار: الكارت الشمال بتاع أول عنصر لسه متوصلش
      api.setItem(items[0]);
      var lb = leftBtn[String(items[0].q)];
      if (lb && !lb.classList.contains('gxok')) ok(lb);
      var rb = rightBtn[String(items[0].q)];
      if (rb && !rb.classList.contains('gxok')) ok(rb);
    }
    function pick(it, b) {
      if (api.busy()) return;
      if (!sel || sel.side !== 'l') { b.classList.add('gxsel'); setTimeout(function () { b.classList.remove('gxsel'); }, 500); return; }
      var L = sel, good = (L.it === it);
      sel = null;
      if (good) {
        L.b.classList.remove('gxsel'); L.b.classList.add('gxok'); b.classList.add('gxok');
        api.answer(true, it, function () {
          items = items.filter(function (x) { return x !== it; });
          run.i++; api.hud(); arm();
        });
      } else {
        b.classList.add('gxbad');
        setTimeout(function () { b.classList.remove('gxbad'); L.b.classList.remove('gxsel'); }, 700);
        api.answer(false, L.it, function () { run.i++; api.hud(); arm(); });
      }
    }
    arm();
  }, step: function () {} };

  /* ٣ ذاكرة أزواج: كروت مقلوبة، تفتح كارت وكارت وتلاقي الزوج */
  TYPES['ذاكرة_أزواج'] = { whole: true, run: function (api, run) {
    var items = run.items.slice();
    var board = el('<div class="gxmem"></div>');
    var nCards = items.length * 2;
    board.style.gridTemplateColumns = 'repeat(' + (nCards >= 12 ? 4 : (nCards >= 8 ? 3 : 3)) + ',1fr)';
    run.stage.appendChild(promptBox('', 'افتح كروت ولاقي كل اسم مع وظيفته'));
    run.stage.appendChild(board);
    var cards = [];
    items.forEach(function (it) { cards.push({ it: it, face: face(it.q), k: 'q' }); cards.push({ it: it, face: it.a, k: 'a' }); });
    shuf(cards).forEach(function (c) {
      var d = el('<button class="gxmc" type="button">' + esc(c.face) + '</button>');
      d.onclick = function () { flip(c, d); };
      c.el = d; board.appendChild(d);
    });
    var open = [], lock = false;
    function arm() {
      if (!items.length) return api.finish();
      api.setItem(items[0]);
      board.querySelectorAll('.gxmc').forEach(function (d) { d.removeAttribute('data-ok'); });
      cards.forEach(function (c) { if (c.it === items[0] && !c.done) ok(c.el); });
    }
    function flip(c, d) {
      if (lock || c.done || open.indexOf(c) >= 0) return;
      d.classList.add('gxup'); open.push(c);
      if (open.length < 2) return;
      var a = open[0], b = open[1];
      var good = (a.it === b.it && a.k !== b.k);
      lock = true;
      if (good) {
        a.done = b.done = true;
        a.el.classList.add('gxok'); b.el.classList.add('gxok');
        open = []; lock = false;
        api.answer(true, a.it, function () {
          items = items.filter(function (x) { return x !== a.it; });
          run.i++; api.hud(); arm();
        });
      } else {
        api.answer(false, a.it, function () {
          a.el.classList.remove('gxup'); b.el.classList.remove('gxup');
          open = []; lock = false; run.i++; api.hud(); arm();
        });
      }
    }
    arm();
  }, step: function () {} };

  /* ٤ شراء بالمعنى: دكاكين، تدفع بالاسم الصح */
  TYPES['شراء_بالمعنى'] = { item: function (api, run, it) {
    var names = shuf(uniq(run.items.concat(run.g.bank), function (x) { return x.q; })).slice(0, Math.min(6, run.g.bank.length));
    if (names.map(function (x) { return x.q; }).indexOf(it.q) < 0) names[0] = it;
    run.stage.appendChild(promptBox('السوق · ' + ar(run.coins) + ' ' + (run.g.settings.coin_name || 'حسنة'), it.q));
    var wrap = el('<div class="gxopts"></div>');
    shuf(names).forEach(function (n) {
      var b = btn(n.a);
      if (n.q === it.q) ok(b);
      b.onclick = function () { api.answer(n.q === it.q, it, api.next); };
      wrap.appendChild(b);
    });
    run.stage.appendChild(wrap);
  } };

  /* ٥ موقف وقرار: موقف + قرارات + وقت */
  TYPES['موقف_وقرار'] = { item: function (api, run, it) {
    var sc = run.g.scoring || {};
    run.stage.appendChild(promptBox('قرر بسرعة', it.q));
    var wrap = choiceList(it.a, [it.a].concat(it.w || []), function (good, b) {
      if (good) b.classList.add('gxok'); else b.classList.add('gxbad');
      var bonus = Number(sc.fast_answer_bonus || 0);
      if (good && bonus) run.score += bonus;
      api.answer(good, it, api.next);
    });
    run.stage.appendChild(wrap);
    var secs = Number((run.g.settings || {}).timer_seconds || 0);
    if (secs) api.timer(secs, function () { api.answer(false, it, api.next); });
  } };

  /* ٦ مسار موارد: قافلة، المحطة سؤال، والغلط بيأكل من المؤن */
  TYPES['مسار_موارد'] = { item: function (api, run, it) {
    var L = run.L || {};
    var meter = el('<div class="gxmeter">مية <b>' + ar(run.water) + '</b> · أكل <b>' + ar(run.food) + '</b> · محطة <b>' + ar(run.i + 1) + '</b>' + (L.route ? ' · ' + esc(L.route) : '') + '</div>');
    run.stage.appendChild(meter);
    run.stage.appendChild(promptBox('محطة', it.q));
    run.stage.appendChild(choiceList(it.a, [it.a].concat(it.w || []), function (good, b) {
      if (good) b.classList.add('gxok'); else b.classList.add('gxbad');
      api.answer(good, it, function () {
        if (run.water <= 0 || run.food <= 0) { run.stage.appendChild(el('<div class="fthint">المؤن خلصت، القافلة وقفت هنا.</div>')); return api.finish(); }
        api.next();
      });
    }));
  } };

  /* ٧ متاهة اختيار: كل مفترق بابين */
  TYPES['متاهة_اختيار'] = { item: function (api, run, it) {
    run.stage.appendChild(promptBox('مفترق ' + ar(run.i + 1) + (run.L && run.L.theme ? ' · ' + run.L.theme : ''), it.q));
    var opts = [it.a].concat(shuf(it.w || []).slice(0, 1));
    var wrap = el('<div class="gxopts"></div>');
    shuf(opts).forEach(function (t, i) {
      var b = btn('باب ' + ar(i + 1) + ': ' + t);
      if (String(t) === String(it.a)) ok(b);
      b.onclick = function () { if (String(t) === String(it.a)) b.classList.add('gxok'); else b.classList.add('gxbad'); api.answer(String(t) === String(it.a), it, api.next); };
      wrap.appendChild(b);
    });
    run.stage.appendChild(wrap);
  } };

  /* ٨ فرز سلتين: كارت بيقع، تفرزه في السلة الصح */
  TYPES['فرز_سلتين'] = { item: function (api, run, it) {
    var bins = (run.g.settings && run.g.settings.bins) || [];
    run.stage.appendChild(promptBox('فرز الكارت', it.q));
    var wrap = el('<div class="gxopts"></div>');
    (bins.length ? bins : [it.a]).forEach(function (b2) {
      var b = btn(b2);
      if (String(b2) === String(it.a)) ok(b);
      b.onclick = function () {
        var good = String(b2) === String(it.a);
        if (good) b.classList.add('gxok'); else b.classList.add('gxbad');
        api.answer(good, it, api.next);
      };
      wrap.appendChild(b);
    });
    run.stage.appendChild(wrap);
    var secs = Number((run.g.settings || {}).timer_seconds || 0);
    if (secs) api.timer(secs, function () { api.answer(false, it, api.next); });
  } };

  /* ٩ تجميع كلمات: الجرة بتتجمع من سورة معيّنة، والغلط بيفوّت */
  TYPES['تجميع_كلمات'] = { item: function (api, run, it) {
    var L = run.L || {};
    var list = L.surah_list || [];
    var target = list.length ? list[run.i % list.length] : it.a;
    var good = (String(it.a) === String(target));
    run.stage.appendChild(promptBox('الجرّة بتتجمع من سورة ' + target + ' · في الجرة ' + ar(run.right) + ' · فايض ' + ar(run.overflow), it.q));
    var wrap = el('<div class="gxopts"></div>');
    [['منها', true], ['مش منها', false]].forEach(function (pair) {
      var b = btn(pair[0]);
      if (pair[1] === good) ok(b);
      b.onclick = function () {
        var right = (pair[1] === good);
        if (right) b.classList.add('gxok'); else b.classList.add('gxbad');
        if (!right) run.overflow++;
        api.answer(right, it, function () {
          if (run.overflow >= 3) { run.stage.appendChild(el('<div class="fthint">الجرّة فاضت، الجولة خلصت.</div>')); return api.finish(); }
          api.next();
        });
      };
      wrap.appendChild(b);
    });
    run.stage.appendChild(wrap);
  } };

  /* ١٠ عجلة أسئلة: بتلف وتوقف على قسم، والسؤال منه */
  TYPES['عجلة_أسئلة'] = { item: function (api, run, it) {
    var L = run.L || {};
    var secs = (L.sections || []);
    var section = it.s || (secs.length ? secs[run.i % secs.length] : '');
    var wheel = el('<div class="gxwheel">' + esc(section || '؟') + '</div>');
    run.stage.appendChild(wheel);
    var started = false;
    var spin = btn('لُف العجلة');
    run.stage.appendChild(spin);
    spin.onclick = function () {
      if (started) return; started = true;
      if (W.__GX_FAST) { if (spin.parentNode) spin.parentNode.removeChild(spin); ask(); return; }
      var ticks = 0;
      var iv = setInterval(function () {
        wheel.textContent = (secs.length ? secs[Math.floor(Math.random() * secs.length)] : section) || '؟';
        if (++ticks > 6) {
          clearInterval(iv);
          wheel.textContent = section || '؟';
          ask();
        }
      }, 90);
    };
    function ask() {
      spin.parentNode && spin.parentNode.removeChild(spin);
      run.stage.appendChild(promptBox('قسم: ' + (section || ''), it.q));
      var doubled = false;
      var wrap = el('<div class="gxopts"></div>');
      var dbl = btn('ضاعف النقاط أو اسحبها');
      dbl.onclick = function () {
        doubled = true; dbl.textContent = 'مضاعفة · جاوب صح تضاعف، غلط تخصم';
        dbl.disabled = true;
      };
      if (run.g.settings && run.g.settings.double_or_nothing) wrap.appendChild(dbl);
      shuf([it.a].concat(it.w || [])).forEach(function (t) {
        var b = btn(t);
        if (String(t) === String(it.a)) ok(b);
        b.onclick = function () {
          var good = String(t) === String(it.a);
          if (good) b.classList.add('gxok'); else b.classList.add('gxbad');
          if (doubled) { run.score += good ? Number((run.g.scoring || {}).correct || 10) : -Number((run.g.scoring || {}).correct || 10); }
          api.answer(good, it, api.next);
        };
        wrap.appendChild(b);
      });
      run.stage.appendChild(wrap);
    }
    // للاختبار: زر اللف نفسه
    ok(spin);
  } };


  /* ---------- محرك عام للأنواع الباقية ----------
     كل الأنواع في الحزمة بنفس شكل البنك (q/a/w/e + t)، فالمحرك العام بيرسم
     السؤال والخيارات، وكل نوع بيزوّد طبقة عرض بتاعته (عدّاد، مؤن، جولات...). */
  function genericItem(api, run, it, cfg) {
    var small = cfg.small ? cfg.small(run, it) : '';
    run.stage.appendChild(promptBox(small, it.q));
    if (cfg.extra) {
      var ex = el('<div class="gxmeter">' + cfg.extra(run) + '</div>');
      run.stage.appendChild(ex);
    }
    var opts;
    if (cfg.listKey) {
      var list = (run.L && run.L[cfg.listKey]) || [];
      opts = list.slice();
      if (opts.indexOf(it.a) < 0) opts.push(it.a);
    } else {
      opts = [it.a].concat(it.w || []);
    }
    var wrap = el('<div class="gxopts"></div>');
    shuf(opts).forEach(function (t) {
      var b = btn(t);
      if (String(t) === String(it.a)) ok(b);
      b.onclick = function () {
        var good = String(t) === String(it.a);
        if (good) b.classList.add('gxok'); else b.classList.add('gxbad');
        api.answer(good, it, api.next);
      };
      wrap.appendChild(b);
    });
    run.stage.appendChild(wrap);
    if (cfg.hint) {
      var used = 0, maxH = Number((run.g.settings || {}).hints_per_item || 1);
      var pen = Number((run.g.settings || {}).hint_penalty || 0);
      var hb = btn('تلميح (' + ar(maxH) + ')', 'ghost');
      hb.onclick = function () {
        if (used >= maxH) return;
        used++;
        run.score -= pen;
        api.hud();
        var wrongs = wrap.querySelectorAll('.gxb:not([data-ok])');
        if (wrongs.length > 1) { var drop = wrongs[0]; drop.disabled = true; drop.style.opacity = '.35'; }
        hb.textContent = 'تلميح (' + ar(Math.max(0, maxH - used)) + ')';
        if (used >= maxH) hb.disabled = true;
      };
      run.stage.appendChild(hb);
    }
    var secs = Number((run.g.settings || {}).timer_seconds || 0);
    if (secs && cfg.timed !== false) api.timer(secs, function () { api.answer(false, it, api.next); });
  }
  function mkGeneric(cfg) { return { item: function (api, run, it) { genericItem(api, run, it, cfg); } }; }
  function tagSmall(run, it) { return it && it.t ? String(it.t) : ''; }
  function bar(label, v, mx) {
    var p = Math.max(0, Math.min(100, mx ? Math.round((v / mx) * 100) : 0));
    return esc(label) + ' <b>' + ar(v) + '</b><span class="gxbar" style="display:inline-block;width:60px;vertical-align:middle;margin:0 6px"><i style="width:' + p + '%"></i></span>';
  }

  /* ١١ اختيار دليل */
  TYPES['اختيار_دليل'] = mkGeneric({ small: function (run, it) { return 'القسم: ' + tagSmall(run, it); },
    extra: function (run) { return 'أدلة صح <b>' + ar(run.right) + '</b> · أدلة غلط <b>' + ar(run.wrong) + '</b>'; } });

  /* ١٢ منافسة خصم: الحبل بيتشد */
  TYPES['منافسة_خصم'] = mkGeneric({ small: tagSmall,
    extra: function (run) {
      var rope = Math.max(0, Math.min(100, 50 + run.right * 10 - run.wrong * 12));
      return 'الحبل <b>' + ar(rope) + '</b>٪ لصالحك' + (rope >= 100 ? ' · كسبت الخصم' : '');
    } });

  /* ١٣ خريطة معالم */
  TYPES['خريطة_معالم'] = mkGeneric({ small: function (run, it) { return 'معلم في ' + (run.L && run.L.city ? run.L.city : tagSmall(run, it)); },
    extra: function (run) { return 'معالم مكشوفة <b>' + ar(run.right) + '</b>'; } });

  /* ١٤ تجميع حروف */
  TYPES['تجميع_حروف'] = mkGeneric({ small: function () { return 'الكلمة بتقع، اختار الصح'; },
    extra: function (run) { return 'كلمات <b>' + ar(run.right) + '</b>'; } });

  /* ١٥ تلميحات تدريجية */
  TYPES['تلميحات_تدريجية'] = mkGeneric({ small: function (run, it) { return 'من أنا؟ · ' + tagSmall(run, it); }, hint: true });

  /* ١٦ تصنيف غرف */
  TYPES['تصنيف_غرف'] = mkGeneric({ small: function () { return 'حط الكارت في أوضته'; }, listKey: 'room_list' });

  /* ١٧ عدّ رقمي */
  TYPES['عدّ_رقمي'] = mkGeneric({ small: function (run, it) { return 'عدّ · ' + tagSmall(run, it); } });

  /* ١٨ ترتيب متسلسل */
  TYPES['ترتيب_متسلسل'] = mkGeneric({ small: function (run, it) { return 'سلسلة: ' + tagSmall(run, it); },
    extra: function (run) { return 'خطوات صح <b>' + ar(run.right) + '</b>'; } });

  /* ١٩ تصحيح معلومة */
  TYPES['تصحيح_معلومة'] = mkGeneric({ small: function (run, it) { return 'فيه غلطة · ' + tagSmall(run, it); } });

  /* ٢٠ سلسلة ربط */
  TYPES['سلسلة_ربط'] = mkGeneric({ small: function (run, it) { return 'المجموعة: ' + tagSmall(run, it); },
    extra: function (run) { return 'كروت موصولة <b>' + ar(run.right) + '</b>'; } });

  /* ٢١ إيقاع متتابع */
  TYPES['إيقاع_متتابع'] = mkGeneric({ small: function (run, it) { return 'الطقم: ' + tagSmall(run, it); },
    extra: function (run) { return 'نبضات صح <b>' + ar(run.right) + '</b>'; } });

  /* ٢٢ مسار أجزاء */
  TYPES['مسار_أجزاء'] = mkGeneric({ small: function (run, it) { return 'محطة ' + ar(run.i + 1) + ' · ' + tagSmall(run, it); },
    extra: function (run) { return 'أجزاء مقطوعة <b>' + ar(run.right) + '</b>'; } });

  /* ٢٤ دفاع بأنواع الأدلة */
  TYPES['دفاع_بأنواع_الأدلة'] = mkGeneric({ small: function (run, it) { return 'موجة ' + ar(run.i + 1) + ' · ' + tagSmall(run, it); },
    extra: function (run) {
      var gold = Number((run.g.settings || {}).gold_start || 0) + run.right * Number((run.g.settings || {}).gold_per_correct || 0);
      return 'دهب <b>' + ar(gold) + '</b> · أبراج صامدة <b>' + ar(run.right) + '</b>';
    } });

  /* ٢٥ سباق إجابات */
  TYPES['سباق_إجابات'] = mkGeneric({ small: function (run, it) { return 'مسار: ' + tagSmall(run, it); },
    extra: function (run) {
      var sc = run.g.settings || {};
      var fuel = Number(sc.fuel_start || 100) + run.wrong * Number(sc.fuel_per_wrong || -10);
      return 'وقود <b>' + ar(Math.max(0, fuel)) + '</b> · سرعة <b>' + ar(run.right * Number(sc.speed_per_correct || 1)) + '</b>';
    } });

  /* ٢٦ صيد بالتوقيت */
  TYPES['صيد_بالتوقيت'] = mkGeneric({ small: function (run, it) { return 'بحر: ' + tagSmall(run, it) + ' · صيدة ' + ar(run.i + 1); },
    extra: function (run) { return 'صيد صح <b>' + ar(run.right) + '</b>'; } });

  /* ٢٧ تسديد إجابات */
  TYPES['تسديد_إجابات'] = mkGeneric({ small: function (run, it) { return 'جولة ' + ar(run.i + 1) + ' · ' + tagSmall(run, it); },
    extra: function (run) { return 'أهداف <b>' + ar(run.right) + '</b> من <b>' + ar(Number((run.g.settings || {}).goals_to_win || 0)) + '</b>'; } });

  /* ٢٨ تصنيف أحكام */
  TYPES['تصنيف_أحكام'] = mkGeneric({ small: function () { return 'حط البند في تصنيفه'; }, listKey: 'bin_list' });

  /* ٢٩ تكملة نص */
  TYPES['تكملة_نص'] = mkGeneric({ small: function (run, it) { return 'القطعة: ' + tagSmall(run, it); },
    extra: function (run) { return 'قطع مركبة <b>' + ar(run.right) + '</b>'; } });

  /* ٣٠ مسار درجات */
  TYPES['مسار_درجات'] = mkGeneric({ small: function (run, it) { return 'درجة ' + ar(run.i + 1) + ' · ' + tagSmall(run, it); },
    extra: function (run) { return 'درجات طلعت <b>' + ar(run.right) + '</b>'; } });

  /* ٣١ مطاردة متاهة */
  TYPES['مطاردة_متاهة'] = mkGeneric({ small: function (run, it) { return 'القط بيلحق · ' + tagSmall(run, it); },
    extra: function (run) {
      var sc = run.g.settings || {};
      var sp = Number(sc.cat_speed_start || 1) + run.wrong * 0.5;
      return 'سرعة القط <b>' + ar(sp) + '</b> · مسافة <b>' + ar(run.right) + '</b>';
    } });

  /* ٣٢ توازن ارتفاع */
  TYPES['توازن_ارتفاع'] = mkGeneric({ small: function (run, it) { return tagSmall(run, it); },
    extra: function (run) {
      var sc = run.g.settings || {};
      var alt = run.right * Number(sc.rise_per_correct || 10) + run.wrong * Number(sc.fall_per_wrong || -8);
      return bar('ارتفاع', Math.max(0, alt), Number(sc.altitude_target || 100));
    } });

  /* ٣٤ اكتشاف الناقص */
  TYPES['اكتشاف_الناقص'] = mkGeneric({ small: function (run, it) { return 'الفراغ ' + ar(run.i + 1) + ' · ' + tagSmall(run, it); },
    extra: function (run) { return 'فراغات مسدودة <b>' + ar(run.right) + '</b>'; } });

  /* ٣٥ قصة باختيارات */
  TYPES['قصة_باختيارات'] = mkGeneric({ small: function (run, it) { return 'فصل ' + ar(run.i + 1) + ' · ' + tagSmall(run, it); } });

  /* ٣٦ تصنيف مصدر */
  TYPES['تصنيف_مصدر'] = mkGeneric({ small: function () { return 'إيه مصدر الكلام ده؟' }, listKey: 'label_list' });

  /* ٣٧ فرق تتابع */
  TYPES['فرق_تتابع'] = mkGeneric({ small: function (run, it) { return 'دور الفريق · ' + tagSmall(run, it); },
    extra: function (run) { return 'نقاط الفريق <b>' + ar(run.right) + '</b>'; } });

  /* ٣٨ فروع مواضيع */
  TYPES['فروع_مواضيع'] = mkGeneric({ small: function (run, it) { return 'فرع ' + ar(run.i + 1) + ' · ' + tagSmall(run, it); },
    extra: function (run) { return 'فروع فتحت <b>' + ar(run.right) + '</b>'; } });

  /* ٣٩ توصيل مفاهيم: نفس منطق التوصيل */
  TYPES['توصيل_مفاهيم'] = TYPES['توصيل_أزواج'];

  /* ٤٠ مقارنة مفهومين */
  TYPES['مقارنة_مفهومين'] = mkGeneric({ small: function (run, it) { return 'الفرق · ' + tagSmall(run, it); } });

  /* ٤١ فتح خزنة */
  TYPES['فتح_خزنة'] = mkGeneric({ small: function (run, it) { return 'ترس ' + ar(run.i + 1) + ' · ' + tagSmall(run, it); },
    extra: function (run) { return 'تروس اتظبطت <b>' + ar(run.right) + '</b>'; } });

  /* ٤٢ معركة بطاقات */
  TYPES['معركة_بطاقات'] = mkGeneric({ small: function (run, it) { return tagSmall(run, it); },
    extra: function (run) {
      var pw = run.right * Number((run.g.settings || {}).card_power_per_correct || 1);
      return 'قوة البطاقات <b>' + ar(pw) + '</b>';
    } });

  /* ٤٣ جولات وقت */
  TYPES['جولات_وقت'] = mkGeneric({ small: function (run, it) { return 'جولة ' + ar(run.i + 1) + ' · ' + tagSmall(run, it); } });

  /* ٤٤ سلسلة كلمات */
  TYPES['سلسلة_كلمات'] = mkGeneric({ small: function (run, it) { return 'سلسلة: ' + tagSmall(run, it); },
    extra: function (run) { return 'وصلات <b>' + ar(run.right) + '</b>'; } });

  /* ٤٥ عدّاد مقلوب */
  TYPES['عدّاد_مقلوب'] = mkGeneric({ small: function (run, it) { return tagSmall(run, it); },
    extra: function (run) {
      var sc = run.g.settings || {};
      var t = run.right * Number(sc.time_per_correct || 2) + run.wrong * Number(sc.time_per_wrong || -3);
      return 'الوقت <b>' + ar(Math.max(0, t)) + '</b> ثانية';
    } });

  /* ٤٦ كشف طبقات */
  TYPES['كشف_طبقات'] = mkGeneric({ small: function (run, it) { return 'طبقة ' + ar(run.i + 1) + ' · ' + tagSmall(run, it); } });

  /* ٤٧ فرز صناديق */
  TYPES['فرز_صناديق'] = mkGeneric({ small: function () { return 'حط الرسالة في صندوقها'; }, listKey: 'box_list' });

  /* ٤٨ تحدي يومي */
  TYPES['تحدي_يومي'] = mkGeneric({ small: function (run, it) { return 'يوم ' + ar(run.i + 1) + ' · ' + tagSmall(run, it); } });

  /* ٤٩ درجات متزايدة */
  TYPES['درجات_متزايدة'] = mkGeneric({ small: function (run, it) { return 'درجة ' + ar(run.i + 1) + ' · ' + tagSmall(run, it); },
    extra: function (run) { return 'درجات <b>' + ar(run.right) + '</b>'; } });

  /* ٢٣ لاعبين شاشة واحدة: دورين بالتبادل وكل واحد نقاطه */
  TYPES['لاعبين_شاشة_واحدة'] = { item: function (api, run, it) {
    run.p1 = run.p1 || 0; run.p2 = run.p2 || 0;
    var turn = (run.i % 2 === 0) ? 1 : 2;
    var head = el('<div class="gxmeter">دور <b>لاعب ' + ar(turn) + '</b> · لاعب ١: <b>' + ar(run.p1) + '</b> · لاعب ٢: <b>' + ar(run.p2) + '</b></div>');
    run.stage.appendChild(head);
    run.stage.appendChild(promptBox('القسم: ' + tagSmall(run, it), it.q));
    var wrap = el('<div class="gxopts"></div>');
    shuf([it.a].concat(it.w || [])).forEach(function (t) {
      var b = btn(t);
      if (String(t) === String(it.a)) ok(b);
      b.onclick = function () {
        var good = String(t) === String(it.a);
        if (good) b.classList.add('gxok'); else b.classList.add('gxbad');
        if (good) { if (turn === 1) run.p1 += Number((run.g.scoring || {}).correct || 10); else run.p2 += Number((run.g.scoring || {}).correct || 10); }
        api.answer(good, it, api.next);
      };
      wrap.appendChild(b);
    });
    run.stage.appendChild(wrap);
    var secs = Number((run.g.settings || {}).timer_seconds || 0);
    if (secs) api.timer(secs, function () { api.answer(false, it, api.next); });
  } };

  /* ٣٣ مزاد نقاط: تزايد قبل الإجابة */
  TYPES['مزاد_نقاط'] = { item: function (api, run, it) {
    var sc = run.g.settings || {};
    if (run.bid == null) run.bid = Number(sc.points_start || 100);
    var head = el('<div class="gxmeter">مزادك <b>' + ar(run.bid) + '</b> · خطوة <b>' + ar(Number(sc.bid_step || 10)) + '</b></div>');
    run.stage.appendChild(head);
    run.stage.appendChild(promptBox('لوط ' + ar(run.i + 1) + ' · ' + tagSmall(run, it), it.q));
    var up = btn('زوّد المزاد (+' + ar(Number(sc.bid_step || 10)) + ')', 'ghost');
    up.onclick = function () { run.bid += Number(sc.bid_step || 10); head.innerHTML = 'مزادك <b>' + ar(run.bid) + '</b> · خطوة <b>' + ar(Number(sc.bid_step || 10)) + '</b>'; };
    var wrap = el('<div class="gxopts"></div>');
    shuf([it.a].concat(it.w || [])).forEach(function (t) {
      var b = btn(t);
      if (String(t) === String(it.a)) ok(b);
      b.onclick = function () {
        var good = String(t) === String(it.a);
        if (good) b.classList.add('gxok'); else b.classList.add('gxbad');
        run.score += good ? run.bid : -Math.round(run.bid / 2);
        api.answer(good, it, function () { run.bid = Number(sc.points_start || 100); api.next(); });
      };
      wrap.appendChild(b);
    });
    run.stage.appendChild(up);
    run.stage.appendChild(wrap);
  } };

  /* ٥٠ مسابقة ختامية: وسائل مساعدة محدودة */
  TYPES['مسابقة_ختامية'] = { item: function (api, run, it) {
    var sc = run.g.settings || {};
    if (run.life == null) run.life = Number((run.L && run.L.lifelines) || sc.lifelines_per_level || 2);
    var head = el('<div class="gxmeter">وسائل مساعدة: <b>' + ar(run.life) + '</b> · القسم: ' + esc(tagSmall(run, it)) + '</div>');
    run.stage.appendChild(head);
    run.stage.appendChild(promptBox('', it.q));
    var wrap = el('<div class="gxopts"></div>');
    shuf([it.a].concat(it.w || [])).forEach(function (t) {
      var b = btn(t);
      if (String(t) === String(it.a)) ok(b);
      b.onclick = function () {
        var good = String(t) === String(it.a);
        if (good) b.classList.add('gxok'); else b.classList.add('gxbad');
        api.answer(good, it, api.next);
      };
      wrap.appendChild(b);
    });
    run.stage.appendChild(wrap);
    var row = el('<div class="gxopts" style="margin-top:8px"></div>');
    var d1 = btn('حذف اختيارين', 'ghost');
    d1.onclick = function () {
      if (run.life <= 0) return; run.life--;
      var ws = wrap.querySelectorAll('.gxb:not([data-ok])');
      for (var i = 0; i < ws.length && i < 2; i++) { ws[i].disabled = true; ws[i].style.opacity = '.35'; }
      d1.disabled = true; head.innerHTML = 'وسائل مساعدة: <b>' + ar(run.life) + '</b> · القسم: ' + esc(tagSmall(run, it));
    };
    var d2 = btn('وقت إضافي', 'ghost');
    d2.onclick = function () {
      if (run.life <= 0) return; run.life--;
      api.timer(15, function () { api.answer(false, it, api.next); });
      d2.disabled = true; head.innerHTML = 'وسائل مساعدة: <b>' + ar(run.life) + '</b> · القسم: ' + esc(tagSmall(run, it));
    };
    row.appendChild(d1); row.appendChild(d2);
    run.stage.appendChild(row);
    var secs = Number(sc.timer_seconds || 0);
    if (secs) api.timer(secs, function () { api.answer(false, it, api.next); });
  } };


  /* ---------- أنواع الدفعة التانية (ألعاب ٥١–٥٩) ---------- */
  TYPES['ترتيب_خطوات'] = mkGeneric({ small: function (run, it) { return 'ترتيب · ' + tagSmall(run, it); },
    extra: function (run) { return 'خطوات صح <b>' + ar(run.right) + '</b>'; } });
  TYPES['تصحيح_جملة'] = mkGeneric({ small: function (run, it) { return 'صحّح · ' + tagSmall(run, it); },
    extra: function (run) { return 'جمل مصححة <b>' + ar(run.right) + '</b>'; } });
  TYPES['أكمل_الفراغ'] = mkGeneric({ small: function (run, it) { return 'الفراغ · ' + tagSmall(run, it); },
    extra: function (run) { return 'فراغات تمت <b>' + ar(run.right) + '</b>'; } });
  TYPES['استخراج_الحكم'] = mkGeneric({ small: function (run, it) { return 'من الدليل للحكم · ' + tagSmall(run, it); } });
  TYPES['سؤال_عدد'] = mkGeneric({ small: function (run, it) { return 'عدد · ' + tagSmall(run, it); } });
  TYPES['من_القائل'] = mkGeneric({ small: function (run, it) { return 'القائل · ' + tagSmall(run, it); } });
  TYPES['كلمة_شاذة'] = mkGeneric({ small: function (run, it) { return 'الكلمة الشاذة · ' + tagSmall(run, it); } });
  TYPES['أسبقية'] = mkGeneric({ small: function (run, it) { return 'الأسبق · ' + tagSmall(run, it); } });
  TYPES['خط_زمني'] = mkGeneric({ small: function (run, it) { return 'خط الزمن · ' + tagSmall(run, it); },
    extra: function (run) { return 'محطات <b>' + ar(run.right) + '</b>'; } });

  /* ---------- شاشة المستويات ---------- */
  function levelsScreen(g) {
    screen(g.name, function (body) {
      body.appendChild(el('<div class="gxhint">' + esc(g.about || '') + '</div>'));
      body.appendChild(el('<div class="gxhint">النوع: ' + esc(typeName(g.type)) + ' · ' + ar(g.bank.length) + ' عنصر · ' + ar(g.levels.length) + ' مستويات</div>'));
      var st = starsOf(g.id), max = unlocked(g.id);
      var grid = el('<div class="gxlv"></div>');
      g.levels.forEach(function (L) {
        var n = Number(L.level);
        var b = btn(ar(n) + (st[n] ? ' ' + new Array(Number(st[n]) + 1).join('\u2605') : ''));
        if (n > max) { b.classList.add('gxlock'); b.onclick = function () { body.appendChild(el('<div class="fthint">المستوى ده بيفتح لما تخلص اللي قبله بنسبة ' + ar((g.settings || {}).unlock_percent || 70) + '٪</div>')); }; }
        else b.onclick = function () { play(g, n); };
        grid.appendChild(b);
      });
      body.appendChild(grid);
      var p = prog(g.id);
      if (p.best) {
        var tot = 0; Object.keys(p.best).forEach(function (k) { tot += Number(p.best[k] || 0); });
        body.appendChild(el('<div class="gxhint">أحسن نقاط: ' + ar(tot) + ' · مستويات مفتوحة: ' + ar(max) + ' من ' + ar(g.levels.length) + '</div>'));
      }
    });
  }

  /* ---------- شاشة اللعب ---------- */
  function play(g, lvl) {
    var L = g.levels[lvl - 1] || { level: lvl };
    var n = needOf(g, L);
    var items = pickItems(g, L, n);
    if (!items.length) { screen(g.name, function (b) { b.appendChild(el('<div class="fthint">بنك اللعبة فاضي.</div>')); }); return; }
    var run = newRun(g, L, items);
    screen(g.name + ' · مستوى ' + ar(lvl), function (body) {
      var hud = el('<div class="gxhud"></div>');
      var stage = el('<div class="gxstage"></div>');
      body.appendChild(hud); body.appendChild(stage);
      run.hud = hud; run.stage = stage;
      var api = mkApi(run, lvl);
      W.__GX_CUR = { game: g.id, level: lvl, run: run, api: api };
      drawHud(run);
      api.start();
    });
  }

  /* ---------- قايمة الألعاب ---------- */
  function main() {
    screen('الألعاب', function (body) {
      var all = games();
      if (!all.length) { body.appendChild(el('<div class="fthint">حزمة الألعاب لسه ما وصلتش.</div>')); return; }
      var types = {};
      all.forEach(function (g) { types[g.type] = 1; });
      body.appendChild(el('<div class="gxhint">' + ar(all.length) + ' لعبة · ' + ar(Object.keys(types).length) + ' نوع · ' + ar(all.reduce(function (a, g) { return a + g.bank.length; }, 0)) + ' عنصر</div>'));
      all.forEach(function (g) {
        var card = el('<div class="gxgame"></div>');
        var st = starsOf(g.id), tot = 0;
        Object.keys(st).forEach(function (k) { tot += Number(st[k] || 0); });
        card.appendChild(el('<div class="nm">' + esc(g.name) + '</div>'));
        card.appendChild(el('<div class="tp">' + esc(typeName(g.type)) + ' · ' + ar(g.bank.length) + ' عنصر' + (tot ? ' · ' + ar(tot) + ' نجمة' : '') + '</div>'));
        var b = btn('افتح'); b.onclick = function () { levelsScreen(g); };
        card.appendChild(b);
        body.appendChild(card);
      });
    });
  }

  if (!W.__FT_FEATURES) W.__FT_FEATURES = [];
  W.__FT_FEATURES.push({ key: 'games30', title: 'الألعاب (٣٠)', sub: '٣٠ لعبة على ٣٠ ميكانيكا من المحتوى', run: main });
  W.__GX = { open: main, levels: function (id) { var g = byId(id); if (g) levelsScreen(g); }, play: function (id, lvl) { var g = byId(id); if (g) play(g, lvl || 1); }, games: games, label: typeName, byId: byId };
})();
