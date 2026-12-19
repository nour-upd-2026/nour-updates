/* feat_games_b.js — ألعاب نور الإيمان ٢٦–٥٠
   تعتمد على بنوك التطبيق المحلية الموجودة وقت تشغيلها فقط:
   ADHKAR, SALAH_STEPS, QUIZ, GAMEC, QASAS, FT_PROPHETS, QWORDS, QROOTS, QTEXT.
   لا تضيف أسئلة أو أحكامًا دينية. كل النتائج والحفظ محليان على الجهاز.
   تسجيل كل لعبة كميزة في __FT_FEATURES، بنفس عقد التطبيق. */
(function (W) {
  'use strict';
  var PREFIX = 'feat.ng25.';
  var AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
  function ar(v) { return String(v == null ? '' : v).replace(/[0-9]/g, function (d) { return AR_DIGITS.charAt(+d); }); }
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function get(k, d) { try { var v = W.localStorage.getItem(PREFIX + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
  function put(k, v) { try { W.localStorage.setItem(PREFIX + k, JSON.stringify(v)); } catch (e) {} }
  function mix(a) { var x = (a || []).slice(); for (var i = x.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = x[i]; x[i] = x[j]; x[j] = t; } return x; }
  function uniq(a) { var out = [], seen = {}; (a || []).forEach(function (x) { var s = String(x || ''); if (s && !seen[s]) { seen[s] = 1; out.push(s); } }); return out; }
  function norm(s) { return String(s || '').replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '').replace(/[إأآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/[،؛.!؟:]/g, '').replace(/\s+/g, ' ').trim(); }
  function countDay() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function injectCss() {
    if (document.getElementById('ng25-css')) return;
    var s = document.createElement('style'); s.id = 'ng25-css';
    s.textContent = '.ng25-ov{position:fixed;inset:0;z-index:75;display:flex;flex-direction:column;background:linear-gradient(180deg,var(--bg2,#0c1512),var(--bg,#070c0a));color:var(--txt,#eef6f1);font-family:inherit;direction:rtl}.ng25-head{display:flex;align-items:center;gap:10px;padding:12px 14px;border-bottom:1px solid var(--line,#22352c);background:rgba(7,12,10,.96)}.ng25-back,.ng25-close{width:40px;height:40px;flex:0 0 40px;border:1px solid var(--line,#22352c);border-radius:13px;background:rgba(255,255,255,.06);color:inherit;font:inherit;font-size:22px}.ng25-title{font-size:17px;font-weight:800;flex:1}.ng25-main{flex:1;overflow:auto;width:100%;max-width:760px;margin:0 auto;padding:14px;box-sizing:border-box}.ng25-card{background:var(--card,#121e19);border:1px solid var(--line,#22352c);border-radius:17px;padding:15px;margin:0 0 12px;line-height:1.85}.ng25-big{font-size:24px;font-weight:800;color:var(--gold,#f2c14e)}.ng25-muted{font-size:13px;line-height:1.8;color:var(--muted,#93aa9f)}.ng25-q{font-size:18px;font-weight:700;line-height:1.9;margin:10px 0}.ng25-btn{display:block;width:100%;margin:8px 0;padding:12px 14px;border-radius:13px;border:1px solid var(--line,#22352c);background:rgba(255,255,255,.045);color:var(--txt,#eef6f1);font:inherit;font-size:15px;text-align:right;cursor:pointer;line-height:1.8}.ng25-btn.primary{background:var(--acc,#25d08c);border-color:var(--acc,#25d08c);color:#04140e;font-weight:800;text-align:center}.ng25-btn.good{border-color:#25d08c;background:rgba(37,208,140,.14)}.ng25-btn.bad{border-color:#e2564d;background:rgba(226,86,77,.13)}.ng25-row{display:flex;gap:8px;flex-wrap:wrap}.ng25-row .ng25-btn{flex:1 1 42%;text-align:center}.ng25-chip{display:inline-block;border-radius:999px;padding:4px 10px;margin:3px;background:rgba(37,208,140,.12);border:1px solid rgba(37,208,140,.3);font-size:12px}.ng25-progress{height:8px;background:rgba(255,255,255,.09);border-radius:8px;overflow:hidden;margin:8px 0}.ng25-progress i{display:block;height:100%;background:var(--acc,#25d08c)}.ng25-input{width:100%;box-sizing:border-box;border-radius:12px;border:1px solid var(--line,#22352c);background:#09110d;color:var(--txt,#eef6f1);font:inherit;padding:11px;margin:5px 0}.ng25-grid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:5px;margin:12px 0;direction:ltr}.ng25-pad{display:grid;grid-template-columns:repeat(3,1fr);gap:7px;width:min(230px,100%);margin:10px auto}.ng25-pad .ng25-btn{margin:0;min-height:46px;padding:8px;text-align:center}.ng25-pad>span{display:block}.ng25-cell{min-height:45px;border-radius:11px;border:1px solid var(--line,#22352c);background:rgba(255,255,255,.04);display:flex;align-items:center;justify-content:center;font-size:20px}.ng25-cell.wall{opacity:.18}.ng25-cell.player{background:rgba(37,208,140,.24);border-color:var(--acc,#25d08c)}.ng25-cell.goal{background:rgba(242,193,78,.18);border-color:var(--gold,#f2c14e)}.ng25-feedback{font-weight:700;margin-top:10px}.ng25-center{text-align:center}.ng25-tile{min-width:42px;display:inline-block;margin:3px;padding:10px;border-radius:11px;border:1px solid var(--line,#22352c);background:rgba(255,255,255,.06);font-size:18px}.ng25-selected{background:rgba(37,208,140,.18);border-color:var(--acc,#25d08c)}@media(max-width:420px){.ng25-main{padding:10px}.ng25-q{font-size:16px}.ng25-cell{min-height:39px}}';
    document.head.appendChild(s);
  }
  function open(game, index) {
    injectCss();
    var ov = document.createElement('div'); ov.className = 'ng25-ov';
    var head = document.createElement('div'); head.className = 'ng25-head';
    var back = document.createElement('button'); back.className = 'ng25-back'; back.setAttribute('aria-label', 'رجوع'); back.textContent = '‹';
    var title = document.createElement('div'); title.className = 'ng25-title'; title.textContent = game.title;
    var close = document.createElement('button'); close.className = 'ng25-close'; close.setAttribute('aria-label', 'إغلاق'); close.textContent = '×';
    var body = document.createElement('div'); body.className = 'ng25-main';
    head.appendChild(back); head.appendChild(title); head.appendChild(close); ov.appendChild(head); ov.appendChild(body); document.body.appendChild(ov);
    function dispose() { if (ov.parentNode) ov.parentNode.removeChild(ov); }
    back.onclick = dispose; close.onclick = dispose;
    var ctx = { body: body, game: game, close: dispose, index: index, set: function (html) { body.innerHTML = html; }, say: function (text, good) { var e = body.querySelector('.ng25-feedback'); if (e) { e.textContent = text; e.style.color = good ? 'var(--acc,#25d08c)' : '#ff9b94'; } } };
    try { game.play(ctx); } catch (e) { body.innerHTML = '<div class="ng25-card">تعذّر فتح اللعبة. اقفلها وجرب تاني.</div>'; }
  }
  function noData(ctx, note) { ctx.set('<div class="ng25-card"><div class="ng25-big">المحتوى مش متاح</div><div class="ng25-muted">' + esc(note || 'مفيش عناصر مناسبة في بيانات النسخة دي. اللعبة مش هتضيف محتوى من عندها.') + '</div></div>'); }
  function best(id, score) { var k = id + '.best', old = Number(get(k, 0)) || 0; if (score > old) put(k, score); return Math.max(old, score); }
  function quizPool(pred) {
    return (Array.isArray(W.QUIZ) ? W.QUIZ : []).filter(function (q) {
      if (!q || typeof q.q !== 'string' || !Array.isArray(q.a) || q.a.length < 2) return false;
      var c = Number(q.c); if (c < 0 || c >= q.a.length || !isFinite(c)) return false;
      return !pred || pred(q);
    });
  }
  function quiz(ctx, pool, rounds) {
    if (!pool || !pool.length) return noData(ctx, 'بنك الأسئلة المحفوظ في التطبيق مفيهوش أسئلة مناسبة للعبة دي. مفيش أسئلة بديلة متخترعة.');
    var rows = mix(pool).slice(0, Math.min(rounds || 5, pool.length)), at = 0, score = 0, locked = false;
    function draw() {
      if (at >= rows.length) {
        var top = best(ctx.game.id, score);
        ctx.set('<div class="ng25-card ng25-center"><div class="ng25-big">خلصت الجولة</div><div class="ng25-q">نتيجتك ' + ar(score) + ' من ' + ar(rows.length) + '</div><div class="ng25-muted">أحسن نتيجة على الجهاز: ' + ar(top) + '</div><button class="ng25-btn primary" id="ng25-again">جولة جديدة</button></div>');
        ctx.body.querySelector('#ng25-again').onclick = function () { at = 0; score = 0; rows = mix(pool).slice(0, Math.min(rounds || 5, pool.length)); draw(); };
        return;
      }
      locked = false; var q = rows[at], ans = q.a.map(function (x) { return String(x); }), ci = Number(q.c);
      ctx.set('<div class="ng25-card"><div class="ng25-muted">السؤال ' + ar(at + 1) + ' من ' + ar(rows.length) + ' · الصح ' + ar(score) + '</div><div class="ng25-progress"><i style="width:' + Math.round(at * 100 / rows.length) + '%"></i></div><div class="ng25-q">' + esc(q.q) + '</div><div id="ng25-opts"></div><div class="ng25-feedback"></div><button class="ng25-btn primary" id="ng25-next" style="display:none">التالي</button></div>');
      var opts = ctx.body.querySelector('#ng25-opts');
      mix(ans.map(function (text, idx) { return { text: text, right: idx === ci }; })).forEach(function (o) {
        var b = document.createElement('button'); b.className = 'ng25-btn'; b.textContent = o.text; opts.appendChild(b);
        b.onclick = function () {
          if (locked) return; locked = true; if (o.right) score++;
          opts.querySelectorAll('button').forEach(function (x) { x.disabled = true; });
          b.classList.add(o.right ? 'good' : 'bad');
          var explanation = q.why || q.explain || '';
          var msg = o.right ? 'إجابة صحيحة من بنك التطبيق.' : 'مش هي دي الإجابة المحفوظة في بنك التطبيق.';
          if (explanation) msg += ' ' + explanation;
          ctx.say(msg, o.right);
          var nx = ctx.body.querySelector('#ng25-next'); nx.style.display = 'block'; nx.onclick = function () { at++; draw(); };
        };
      });
    }
    draw();
  }
  function exactOrder(ctx, rows, id, field) {
    if (!rows || rows.length < 3) return noData(ctx, 'الخطوات المطلوبة مش موجودة في بيانات النسخة دي.');
    rows = rows.slice().sort(function (a, b) { return Number(a.n) - Number(b.n); });
    var start = Math.floor(Math.random() * Math.max(1, rows.length - 4)), target = rows.slice(start, start + Math.min(5, rows.length - start));
    if (target.length < 3) target = rows.slice(0, Math.min(5, rows.length));
    var choices = mix(target.slice()), at = 0, score = 0;
    function draw() {
      if (at >= target.length) { var top = best(ctx.game.id, score); ctx.set('<div class="ng25-card ng25-center"><div class="ng25-big">الترتيب اكتمل</div><div class="ng25-q">' + ar(score) + ' من ' + ar(target.length) + '</div><div class="ng25-muted">أعلى نتيجة: ' + ar(top) + '</div><button id="ng25-again" class="ng25-btn primary">إعادة التحدي</button></div>'); ctx.body.querySelector('#ng25-again').onclick = function () { start = Math.floor(Math.random() * Math.max(1, rows.length - 4)); target = rows.slice(start, start + Math.min(5, rows.length - start)); if (target.length < 3) target = rows.slice(0, Math.min(5, rows.length)); choices = mix(target.slice()); at = 0; score = 0; draw(); }; return; }
      ctx.set('<div class="ng25-card"><div class="ng25-muted">اختار الخطوة رقم ' + ar(at + 1) + ' حسب ترتيب بيانات التطبيق.</div><div class="ng25-progress"><i style="width:' + Math.round(at * 100 / target.length) + '%"></i></div><div class="ng25-q">إيه الخطوة الجاية؟</div><div id="ng25-opts"></div><div class="ng25-feedback"></div></div>');
      var box = ctx.body.querySelector('#ng25-opts');
      choices.forEach(function (row) { var b = document.createElement('button'); b.className = 'ng25-btn'; b.textContent = row[field] || row.title || ''; box.appendChild(b); b.onclick = function () { if (row === target[at]) { score++; choices = choices.filter(function (x) { return x !== row; }); at++; draw(); } else { b.classList.add('bad'); ctx.say('مش الخطوة اللي بعدها حسب ترتيب المصدر. جرّب اختيار تاني.', false); } }; });
    }
    draw();
  }
  function scramble(ctx, text, kind) {
    var words = String(text || '').trim().split(/\s+/).filter(Boolean);
    if (words.length < 3 || words.length > 18) return noData(ctx, 'مفيش نص بالطول المناسب في بنك التطبيق.');
    var tiles = mix(words.map(function (w, i) { return { w: w, i: i }; })), chosen = [];
    function draw(message) {
      ctx.set('<div class="ng25-card"><div class="ng25-muted">' + esc(kind || 'رتّب الكلمات كما وردت في النص المحفوظ.') + '</div><div class="ng25-q">' + esc(chosen.map(function (x) { return x.w; }).join(' ')) + '</div><div id="ng25-tiles" class="ng25-center"></div><div class="ng25-feedback">' + esc(message || '') + '</div><div class="ng25-row"><button class="ng25-btn" id="ng25-reset">مسح الاختيار</button><button class="ng25-btn primary" id="ng25-check">تحقق</button></div></div>');
      var box = ctx.body.querySelector('#ng25-tiles');
      tiles.forEach(function (t) { var b = document.createElement('button'); b.className = 'ng25-tile'; b.textContent = t.w; b.disabled = chosen.indexOf(t) >= 0; box.appendChild(b); b.onclick = function () { chosen.push(t); draw(); }; });
      ctx.body.querySelector('#ng25-reset').onclick = function () { chosen = []; draw(); };
      ctx.body.querySelector('#ng25-check').onclick = function () {
        if (chosen.length !== words.length) { draw('اختار كل الكلمات الأول.'); return; }
        var ok = chosen.every(function (t, i) { return t.i === i; });
        if (ok) { best(ctx.game.id, 1); ctx.set('<div class="ng25-card"><div class="ng25-big">تمام</div><div class="ng25-muted">ده ترتيب النص المحفوظ في التطبيق:</div><div class="ng25-q">' + esc(words.join(' ')) + '</div><button class="ng25-btn primary" id="ng25-next">نص تاني</button></div>'); ctx.body.querySelector('#ng25-next').onclick = function () { open(ctx.game, ctx.index); }; }
        else { chosen = []; draw('الترتيب مختلف عن النص المحفوظ. حاول تاني.'); }
      };
    }
    draw();
  }
  function ahk() { return Array.isArray(W.ADHKAR) ? W.ADHKAR.filter(function (x) { return x && x.t && x.g; }) : []; }
  function salah(part) { return Array.isArray(W.SALAH_STEPS) ? W.SALAH_STEPS.filter(function (x) { return x && x.part === part; }) : []; }
  function storyRows(term) { return (Array.isArray(W.QASAS) ? W.QASAS : []).filter(function (x) { return x && x.title && x.body && x.title.indexOf(term) >= 0; }); }
  function renderTracker(ctx, rows) {
    if (!rows.length) return noData(ctx);
    var date = countDay(), state = get(ctx.game.id + '.tracker', { day: date, counts: {} });
    if (!state || state.day !== date) state = { day: date, counts: {} };
    var groups = uniq(rows.map(function (x) { return x.g; }));
    var g = groups[0], selected = rows.filter(function (x) { return x.g === g; });
    function draw() {
      var k = ctx.game.id + '.tracker', sum = Number(state.counts[g] || 0);
      ctx.set('<div class="ng25-card"><div class="ng25-muted">سجلّ اليوم بيتحفظ على الجهاز وبيتصفّر مع بداية يوم جديد.</div><label class="ng25-muted" for="ng25-group">اختار بابًا من البيانات</label><select id="ng25-group" class="ng25-input">' + groups.map(function (x) { return '<option' + (x === g ? ' selected' : '') + '>' + esc(x) + '</option>'; }).join('') + '</select><div class="ng25-big">' + ar(sum) + '</div><div class="ng25-q">' + esc(g) + '</div><button id="ng25-plus" class="ng25-btn primary">+ زوّد مرة</button><div class="ng25-muted">' + ar(selected.length) + ' نصوص محفوظة في الباب ده.</div><div id="ng25-list"></div></div>');
      ctx.body.querySelector('#ng25-group').onchange = function (e) { g = e.target.value; selected = rows.filter(function (x) { return x.g === g; }); draw(); };
      ctx.body.querySelector('#ng25-plus').onclick = function () { state.counts[g] = Number(state.counts[g] || 0) + 1; put(k, state); draw(); };
      var list = ctx.body.querySelector('#ng25-list'); selected.slice(0, 8).forEach(function (x) { var d = document.createElement('div'); d.className = 'ng25-card'; d.textContent = x.t; list.appendChild(d); });
    }
    draw();
  }
  function quizFilter(keys, topics) {
    var re = new RegExp(keys, 'i');
    return quizPool(function (q) { return (!topics || topics.indexOf(q.topic) >= 0) && re.test(q.q); });
  }
  function groupsMatch() {
    var rows = ahk(), by = {};
    rows.forEach(function (x) { (by[x.g] = by[x.g] || []).push(x); });
    return Object.keys(by).filter(function (k) { return by[k].length >= 1; }).map(function (k) { return { g: k, rows: by[k] }; });
  }
  function adhkarMatch(ctx) {
    var data = groupsMatch().filter(function (x) { return x.rows.length >= 1; });
    if (data.length < 4) return noData(ctx);
    var at = 0, score = 0, deck = mix(data).slice(0, Math.min(6, data.length));
    function draw() {
      if (at >= deck.length) { var top = best(ctx.game.id, score); ctx.set('<div class="ng25-card ng25-center"><div class="ng25-big">انتهت الجولة</div><div class="ng25-q">' + ar(score) + ' من ' + ar(deck.length) + '</div><div class="ng25-muted">أحسن نتيجة: ' + ar(top) + '</div><button id="again" class="ng25-btn primary">جولة جديدة</button></div>'); ctx.body.querySelector('#again').onclick = function () { open(ctx.game, ctx.index); }; return; }
      var item = deck[at].rows[Math.floor(Math.random() * deck[at].rows.length)], opts = mix([deck[at].g].concat(mix(data.filter(function (x) { return x.g !== deck[at].g; }).map(function (x) { return x.g; })).slice(0, 3)));
      ctx.set('<div class="ng25-card"><div class="ng25-muted">اختار الباب المطابق لنص المصدر · ' + ar(at + 1) + ' من ' + ar(deck.length) + '</div><div class="ng25-q">' + esc(item.t) + '</div><div id="opts"></div><div class="ng25-feedback"></div></div>');
      var box = ctx.body.querySelector('#opts'); opts.forEach(function (x) { var b = document.createElement('button'); b.className = 'ng25-btn'; b.textContent = x; box.appendChild(b); b.onclick = function () { if (x === deck[at].g) { score++; at++; draw(); } else { b.classList.add('bad'); ctx.say('الباب الصحيح حسب البيانات: ' + deck[at].g, false); } }; });
    }
    draw();
  }
  function fortress(ctx) {
    var rows = ahk().filter(function (x) { return x.g === 'أذكار الصباح والمساء'; });
    if (!rows.length) return noData(ctx, 'قسم أذكار الصباح والمساء مش موجود في البيانات المحلية.');
    var day = countDay(), k = ctx.game.id + '.done.' + day, done = Number(get(k, 0)) || 0, deck = mix(rows), at = 0;
    function draw() {
      if (at >= deck.length) at = 0;
      var x = deck[at];
      ctx.set('<div class="ng25-card"><div class="ng25-muted">نص محفوظ من قسم أذكار الصباح والمساء · ' + ar(done) + ' تم قراءتها اليوم</div><div class="ng25-q">' + esc(x.t) + '</div><div class="ng25-muted">العدد المسجل في المصدر: ' + ar(x.c || 1) + '</div><button class="ng25-btn primary" id="read">قرأت النص المحفوظ</button><button class="ng25-btn" id="next">التالي من القائمة</button></div>');
      ctx.body.querySelector('#read').onclick = function () { done++; put(k, done); at++; draw(); };
      ctx.body.querySelector('#next').onclick = function () { at++; draw(); };
    }
    draw();
  }
  function buildDuaa(ctx) {
    var rows = ahk(), groups = groupsMatch();
    if (!rows.length) return noData(ctx);
    var selected = [], g = groups.length ? groups[0].g : rows[0].g;
    function draw() {
      var inGroup = rows.filter(function (x) { return x.g === g; });
      ctx.set('<div class="ng25-card"><div class="ng25-muted">اختار نصوصًا كاملة من بنك التطبيق واجمعها في قائمتك الشخصية. الاختيارات تظل نصوصًا منفصلة، مش دعاءً واحدًا أو صيغة جديدة.</div><select class="ng25-input" id="group">' + groups.map(function (x) { return '<option' + (x.g === g ? ' selected' : '') + '>' + esc(x.g) + '</option>'; }).join('') + '</select><div id="source"></div><div class="ng25-q">اختياراتك (' + ar(selected.length) + ')</div><div id="picked"></div><button class="ng25-btn" id="clear">امسح القائمة</button></div>');
      ctx.body.querySelector('#group').onchange = function (e) { g = e.target.value; draw(); };
      var src = ctx.body.querySelector('#source'); inGroup.slice(0, 12).forEach(function (x, i) { var b = document.createElement('button'); b.className = 'ng25-btn'; b.textContent = x.t; src.appendChild(b); b.onclick = function () { selected.push(x); draw(); }; });
      var box = ctx.body.querySelector('#picked'); selected.forEach(function (x, i) { var d = document.createElement('div'); d.className = 'ng25-card'; d.textContent = (i + 1) + '. ' + x.t; box.appendChild(d); });
      ctx.body.querySelector('#clear').onclick = function () { selected = []; draw(); };
    }
    draw();
  }
  function maze(ctx, theme) {
    var p = { r: 0, c: 0 }, moves = 0, won = false;
    var walls = theme === 'sun' ? [[1,1],[1,2],[2,2],[3,0],[3,2],[3,3]] : theme === 'neighbor' ? [[1,2],[2,0],[2,1],[3,3],[4,1],[3,1]] : [[1,1],[2,1],[2,3],[3,3],[3,1],[1,0]];
    var goal = { r: 4, c: 4 };
    function draw(msg) {
      var cells = '';
      for (var r = 0; r < 5; r++) for (var c = 0; c < 5; c++) {
        var wall = walls.some(function (x) { return x[0] === r && x[1] === c; });
        var cls = 'ng25-cell' + (wall ? ' wall' : '') + (p.r === r && p.c === c ? ' player' : '') + (r === goal.r && c === goal.c ? ' goal' : '');
        var icon = p.r === r && p.c === c ? (theme === 'sun' ? '☀' : '●') : r === goal.r && c === goal.c ? (theme === 'sun' ? '◆' : theme === 'neighbor' ? '★' : '●') : wall ? '■' : '·';
        cells += '<div class="' + cls + '">' + icon + '</div>';
      }
      ctx.set('<div class="ng25-card"><div class="ng25-muted">حرّك الرمز للمكان المضيء. المربعات الغامقة عوائق في اللعبة فقط.</div><div class="ng25-grid">' + cells + '</div><div class="ng25-pad" dir="ltr"><span></span><button class="ng25-btn" data-m="-1,0">↑</button><span></span><button class="ng25-btn" data-m="0,-1">←</button><span></span><button class="ng25-btn" data-m="0,1">→</button><span></span><button class="ng25-btn" data-m="1,0">↓</button><span></span></div><div class="ng25-muted">الخطوات: ' + ar(moves) + '</div><div class="ng25-feedback">' + esc(msg || '') + '</div><button class="ng25-btn" id="reset">ابدأ من جديد</button></div>');
      ctx.body.querySelectorAll('[data-m]').forEach(function (b) { b.onclick = function () { if (won) return; var a = b.getAttribute('data-m').split(','), nr = p.r + Number(a[0]), nc = p.c + Number(a[1]); if (nr < 0 || nc < 0 || nr > 4 || nc > 4 || walls.some(function (x) { return x[0] === nr && x[1] === nc; })) { draw('الطريق مسدود، جرّب اتجاه تاني.'); return; } p = { r: nr, c: nc }; moves++; if (nr === 4 && nc === 4) { won = true; best(ctx.game.id, Math.max(1, 30 - moves)); draw('وصلت! نقاط الجولة: ' + ar(Math.max(1, 30 - moves))); } else draw(); }; });
      ctx.body.querySelector('#reset').onclick = function () { p = { r: 0, c: 0 }; moves = 0; won = false; draw(); };
    }
    draw();
  }
  function wordRows() { return W.QWORDS && Array.isArray(W.QWORDS.words) ? W.QWORDS.words.filter(function (x) { return x && x.k && x.d; }) : []; }
  function wordGame(ctx, mode) {
    var rows = wordRows().filter(function (x) { return String(x.k).length >= 3 && String(x.k).length <= 8; });
    if (rows.length < 5) return noData(ctx, 'فهرس الكلمات المحلي غير متاح.');
    var target = rows[Math.floor(Math.random() * rows.length)];
    if (mode === 'hunt') {
      var letters = norm(target.k).replace(/\s/g, '').split(''); if (letters.length < 3) return wordGame(ctx, mode);
      var fill = 'ابتثجحخدذرزسشصضطظعغفقكلمنهوي';
      var grid = mix(letters.concat(Array.from({ length: 12 }, function () { return fill[Math.floor(Math.random() * fill.length)]; }))), picked = [];
      ctx.set('<div class="ng25-card"><div class="ng25-muted">كوّن الكلمة الموجودة في الفهرس. استعن بالجذر لو كان مسجلًا.</div><div class="ng25-q">عدد الحروف: ' + ar(letters.length) + '</div><div class="ng25-muted">الجذر في الفهرس: ' + esc(target.r || 'غير مسجل') + '</div><div id="grid" class="ng25-center"></div><div class="ng25-feedback"></div><button class="ng25-btn" id="clear">امسح الحروف</button></div>');
      var box = ctx.body.querySelector('#grid'); grid.forEach(function (ch, i) { var b = document.createElement('button'); b.className = 'ng25-tile'; b.textContent = ch; box.appendChild(b); b.onclick = function () { if (b.disabled) return; picked.push({ ch: ch, i: i }); b.classList.add('ng25-selected'); b.disabled = true; var word = picked.map(function (x) { return x.ch; }).join(''); if (word.length >= letters.length) { if (norm(word) === norm(target.k)) { best(ctx.game.id, 1); ctx.say('مظبوط: ' + target.d + '، من فهرس التطبيق.', true); } else { picked = []; box.querySelectorAll('.ng25-selected').forEach(function (x) { x.classList.remove('ng25-selected'); x.disabled = false; }); ctx.say('مش نفس ترتيب الكلمة، جرّب تاني.', false); } } }; });
      ctx.body.querySelector('#clear').onclick = function () { picked = []; box.querySelectorAll('.ng25-selected').forEach(function (x) { x.classList.remove('ng25-selected'); x.disabled = false; }); };
    } else {
      var opts = mix([target].concat(mix(rows.filter(function (x) { return x.k !== target.k && norm(x.k) !== norm(target.k); })).slice(0, 3)));
      ctx.set('<div class="ng25-card"><div class="ng25-muted">اختار الكتابة بالتشكيل المسجلة لنفس الكلمة في فهرس التطبيق.</div><div class="ng25-q">' + esc(target.k) + '</div><div id="opts"></div><div class="ng25-feedback"></div></div>');
      var ob = ctx.body.querySelector('#opts'); opts.forEach(function (x) { var b = document.createElement('button'); b.className = 'ng25-btn'; b.textContent = x.d; ob.appendChild(b); b.onclick = function () { var ok = x === target; b.classList.add(ok ? 'good' : 'bad'); ctx.say(ok ? 'مطابقة الفهرس صحيحة.' : 'مش دي كتابة الكلمة المسجلة في الفهرس.', ok); if (ok) best(ctx.game.id, 1); }; });
    }
  }
  function rootGame(ctx) {
    var roots = W.QROOTS && Array.isArray(W.QROOTS.roots) ? W.QROOTS.roots.filter(function (x) { return x && x.r && Array.isArray(x.w) && x.w.length; }) : [];
    if (roots.length < 4) return noData(ctx, 'فهرس الجذور المحلي غير متاح.');
    var r = roots[Math.floor(Math.random() * roots.length)], correct = r.w[Math.floor(Math.random() * r.w.length)];
    var distractors = uniq(mix(roots.filter(function (x) { return x.r !== r.r; }).reduce(function (out, x) { return out.concat(x.w.slice(0, 25)); }, []))).filter(function (x) { return r.w.indexOf(x) < 0; }).slice(0, 3);
    if (distractors.length < 3) return noData(ctx, 'ملقيناش اختيارات مختلفة كفاية في فهرس الجذور.');
    var opts = mix([correct].concat(distractors));
    ctx.set('<div class="ng25-card"><div class="ng25-muted">اختار كلمة موجودة تحت الجذر في فهرس التطبيق.</div><div class="ng25-big">الجذر: ' + esc(r.r) + '</div><div id="opts"></div><div class="ng25-feedback"></div></div>');
    var box = ctx.body.querySelector('#opts'); opts.forEach(function (x) { var b = document.createElement('button'); b.className = 'ng25-btn'; b.textContent = x; box.appendChild(b); b.onclick = function () { var ok = r.w.indexOf(x) >= 0; b.classList.add(ok ? 'good' : 'bad'); ctx.say(ok ? 'الكلمة موجودة في المجموعة المسجلة.' : 'الكلمة مش في مجموعة الجذر دي حسب الفهرس.', ok); if (ok) best(ctx.game.id, 1); }; });
  }
  function wordScene(ctx) {
    var words = wordRows(), suras = W.QTEXT && Array.isArray(W.QTEXT.s) ? W.QTEXT.s : [];
    var candidates = words.filter(function (x) { return x.v && /^\d+:\d+:\d+/.test(x.v); });
    if (!suras.length || !candidates.length) return noData(ctx, 'النص والفهرس المحلي مش متاحين.');
    var chosen = null, verse = '', targetText = '';
    for (var tries = 0; tries < 40; tries++) {
      var w = candidates[Math.floor(Math.random() * candidates.length)], m = /^([0-9]+):([0-9]+):([0-9]+)/.exec(w.v);
      if (!m) continue;
      var si = Number(m[1]) - 1, ai = Number(m[2]) - 1, wi = Number(m[3]) - 1;
      if (suras[si] && typeof suras[si][ai] === 'string') {
        var verseTry = suras[si][ai], tokens = verseTry.split(/\s+/);
        var hasBasmalah = si > 0 && ai === 0 && tokens.length > 4 && norm(tokens.slice(0, 4).join(' ')) === norm('بسم الله الرحمن الرحيم');
        var token = tokens[wi + (hasBasmalah ? 4 : 0)] || '';
        if (token && (norm(token) === norm(w.k) || norm(token) === norm(w.d))) { chosen = w; verse = verseTry; targetText = token; break; }
      }
    }
    if (!chosen || !targetText) return noData(ctx, 'ملقيناش موضعًا مطابقًا بين فهرس الكلمات والنص في النسخة دي.');
    var other = uniq(mix(words.filter(function (x) { return norm(x.k) !== norm(chosen.k) && norm(x.d) !== norm(targetText); })).map(function (x) { return x.d; })).slice(0, 3);
    var opts = mix([targetText].concat(other));
    ctx.set('<div class="ng25-card"><div class="ng25-muted">اختر الكلمة المسجلة في الموضع المحدد من فهرس التطبيق.</div><div class="ng25-q">' + esc(verse) + '</div><div class="ng25-muted">موضع الفهرس: ' + esc(chosen.v.split(/\s+/)[0]) + '</div><div id="opts"></div><div class="ng25-feedback"></div></div>');
    var box = ctx.body.querySelector('#opts'); opts.forEach(function (x) { var b = document.createElement('button'); b.className = 'ng25-btn'; b.textContent = x; box.appendChild(b); b.onclick = function () { var ok = norm(x) === norm(targetText); b.classList.add(ok ? 'good' : 'bad'); ctx.say(ok ? 'الاختيار مطابق لموضع الكلمة في الفهرس.' : 'ده مش النص المسجل للموضع المحدد.', ok); if (ok) best(ctx.game.id, 1); }; });
  }
  function storyFragment(text) {
    var parts = String(text || '').split(/[.؟!؛،]/).map(function (x) { return x.trim(); }).filter(function (x) { var n = x.split(/\s+/).filter(Boolean).length; return n >= 4 && n <= 16; });
    return parts.length ? parts[Math.floor(Math.random() * parts.length)] : '';
  }
  function sentenceGame(ctx, rows) {
    if (!rows || !rows.length) return noData(ctx);
    var fragments = [];
    rows.forEach(function (x) { String(x.body || x.t || x.q || '').split(/[.؟!؛]/).forEach(function (part) { var n = part.trim().split(/\s+/).filter(Boolean).length; if (n >= 4 && n <= 16) fragments.push(part.trim()); }); });
    if (!fragments.length) return noData(ctx, 'مفيش جملة بالطول المناسب في بيانات النسخة دي.');
    scramble(ctx, fragments[Math.floor(Math.random() * fragments.length)], 'رتّب كلمات الجملة كما وردت في بيانات التطبيق.');
  }
  function dayPlanner(ctx) {
    var day = countDay(), key = ctx.game.id + '.plan.' + day, list = get(key, []);
    function draw() {
      ctx.set('<div class="ng25-card"><div class="ng25-muted">اكتب أنشطتك أنت، ورتبها على يومك. مفيش إجابة دينية أو جدول مفروض. الحفظ محلي لليوم ده.</div><input id="task" class="ng25-input" maxlength="80" placeholder="اكتب نشاطًا من اختيارك"><button id="add" class="ng25-btn primary">أضف لليوم</button><div id="list"></div><div class="ng25-muted">' + ar(list.length) + ' أنشطة</div></div>');
      ctx.body.querySelector('#add').onclick = function () { var v = ctx.body.querySelector('#task').value.trim(); if (!v) return; list.push(v); put(key, list); draw(); };
      var box = ctx.body.querySelector('#list'); list.forEach(function (x, i) { var row = document.createElement('div'); row.className = 'ng25-row'; var t = document.createElement('div'); t.className = 'ng25-card'; t.style.flex = '1'; t.textContent = (i + 1) + '. ' + x; var up = document.createElement('button'); up.className = 'ng25-btn'; up.textContent = '↑'; up.disabled = i === 0; up.onclick = function () { var z = list[i - 1]; list[i - 1] = list[i]; list[i] = z; put(key, list); draw(); }; var del = document.createElement('button'); del.className = 'ng25-btn'; del.textContent = 'حذف'; del.onclick = function () { list.splice(i, 1); put(key, list); draw(); }; row.appendChild(t); row.appendChild(up); row.appendChild(del); box.appendChild(row); });
    }
    draw();
  }
  function charityGame(ctx) {
    var total = 12, buckets = [0, 0, 0], labels = ['إطعام', 'تعليم', 'مساعدة'];
    function draw() {
      var used = buckets.reduce(function (a, b) { return a + b; }, 0);
      ctx.set('<div class="ng25-card"><div class="ng25-muted">رصيد افتراضي للعبة فقط، مفيش فلوس حقيقية ولا حساب زكاة. وزّع النقاط على الصناديق زي ما تحب.</div><div class="ng25-big">باقي ' + ar(total - used) + ' نقطة</div><div id="boxes"></div><button id="finish" class="ng25-btn primary"' + (used !== total ? ' disabled' : '') + '>خلص التوزيع</button><button id="reset" class="ng25-btn">ابدأ من جديد</button></div>');
      var box = ctx.body.querySelector('#boxes'); labels.forEach(function (x, i) { var d = document.createElement('div'); d.className = 'ng25-card'; d.innerHTML = '<b>' + esc(x) + '</b><div class="ng25-muted">النقاط: ' + ar(buckets[i]) + '</div>'; var b = document.createElement('button'); b.className = 'ng25-btn'; b.textContent = 'أضف نقطة'; b.disabled = used >= total; b.onclick = function () { buckets[i]++; draw(); }; d.appendChild(b); var m = document.createElement('button'); m.className = 'ng25-btn'; m.textContent = 'أنقص نقطة'; m.disabled = buckets[i] <= 0; m.onclick = function () { buckets[i]--; draw(); }; d.appendChild(m); box.appendChild(d); });
      ctx.body.querySelector('#finish').onclick = function () { best(ctx.game.id, 1); ctx.set('<div class="ng25-card"><div class="ng25-big">خلصت الجولة</div><div class="ng25-q">' + labels.map(function (x, i) { return esc(x) + ': ' + ar(buckets[i]); }).join(' · ') + '</div><div class="ng25-muted">دي نقاط لعبة افتراضية بس.</div><button id="again" class="ng25-btn primary">جولة جديدة</button></div>'); ctx.body.querySelector('#again').onclick = function () { buckets = [0,0,0]; draw(); }; };
      ctx.body.querySelector('#reset').onclick = function () { buckets = [0,0,0]; draw(); };
    }
    draw();
  }
  function dayQuiz(ctx) { quiz(ctx, quizFilter('صلاة|وضوء|الفجر|الظهر|العصر|المغرب|العشاء', ['الفقه']), 5); }
  function foodQuiz(ctx) { var pool = foodSafe(); if (!pool.length) return noData(ctx, 'مفيش أسئلة طعام محفوظة في النسخة دي، ومش هأضيف أسئلة من عندي.'); quiz(ctx, pool, 5); }
  function ethicsQuiz(ctx) { quiz(ctx, quizPool(function (q) { return q.topic === 'الأخلاق'; }), 6); }
  function hajjQuiz(ctx) { quiz(ctx, quizFilter('حج|عمرة|إحرام|طواف|سعي|عرفات|منى|مزدلفة', null), 5); }
  function cityQuiz(ctx) { var pool = cityQuizPool(); if (!pool.length) return noData(ctx, 'مفيش أسئلة أماكن محفوظة تناسب الجولة دي.'); quiz(ctx, pool, 5); }
  function prophetsQuiz(ctx) {
    var rows = W.GAMEC && Array.isArray(W.GAMEC.who) ? W.GAMEC.who.filter(function (x) { return x && x.story && x.who; }) : [];
    if (!rows.length) return noData(ctx, 'بيانات مين النبي ده؟ مش موجودة في النسخة دي.');
    var names = uniq((W.FT_PROPHETS ? Object.keys(W.FT_PROPHETS) : []).concat((Array.isArray(W.QASAS) ? W.QASAS : []).map(function (x) { return String(x.title || '').split(/\s+/)[0]; })));
    var quizRows = rows.map(function (x) { var wrong = mix(names.filter(function (n) { return n && n !== x.who; })).slice(0, 3); if (wrong.length < 3) return null; var a = mix([x.who].concat(wrong)); return { q: x.story, a: a, c: a.indexOf(x.who) }; });
    quizRows = quizRows.filter(Boolean);
    quiz(ctx, quizRows, 6);
  }
  function foodSafe() { return quizPool(function (q) { return /طعام|الطعام|إطعام|أكل|الأكل|الشرب|الشراب|مائدة/.test(q.q); }); }
  var G = [
    { id:'26', title:'مواقف الدعاء', sub:'طابق النص المحفوظ مع بابه في الأذكار', play:adhkarMatch },
    { id:'27', title:'حصن الصباح والمساء', sub:'اقرأ من نصوص الأذكار المحفوظة وسجّل تقدمك', play:fortress },
    { id:'28', title:'يومي مع الأذكار', sub:'عداد يومي من أبواب الأذكار الموجودة في التطبيق', play:function(c){renderTracker(c,ahk());} },
    { id:'29', title:'دعاء مبعثر', sub:'رتّب كلمات نص محفوظ من التطبيق', play:function(c){var a=ahk().filter(function(x){return x.t.split(/\s+/).length>=3&&x.t.split(/\s+/).length<=12;});if(!a.length)return noData(c);scramble(c,a[Math.floor(Math.random()*a.length)].t,'رتّب الكلمات كما وردت في نص الأذكار المحفوظ.');} },
    { id:'30', title:'بناء الدعاء', sub:'كوّن قائمة شخصية من نصوص الأذكار الموجودة', play:buildDuaa },
    { id:'31', title:'وضوء خطوة بخطوة', sub:'رتّب خطوات الوضوء حسب بيانات التطبيق', play:function(c){exactOrder(c,salah('وضوء'),c.game.id,'title');} },
    { id:'32', title:'رحلة الشمس', sub:'حل مسار الشمس على شبكة من غير عوائق', play:function(c){maze(c,'sun');} },
    { id:'33', title:'وضعيات الصلاة', sub:'كمّل ترتيب الخطوات المسجلة في التطبيق', play:function(c){exactOrder(c,salah('صلاة'),c.game.id,'title');} },
    { id:'34', title:'هل صلاتي صحيحة؟', sub:'أسئلة صلاة من بنك التطبيق، وليست حكمًا على صلاة المستخدم', play:function(c){quiz(c,quizFilter('صلاة|الصلاة|وضوء|سجود|ركعة|قبلة|التشهد|الركوع|القيام',['الفقه']),6);} },
    { id:'35', title:'مسجد الحي', sub:'حل متاهة الوصول للمسجد، بدون تحديد موقع أو اتصال', play:function(c){maze(c,'mosque');} },
    { id:'36', title:'رحلة العمرة والحج', sub:'تحدي من أسئلة الحج والعمرة الموجودة في البنك', play:hajjQuiz },
    { id:'37', title:'صيّاد الحروف', sub:'كوّن كلمة من الفهرس القرآني الموجود على الجهاز', play:function(c){wordGame(c,'hunt');} },
    { id:'38', title:'تشكيل الكلمة', sub:'طابق الكلمة مع رسمها المشكول في الفهرس', play:function(c){wordGame(c,'diacritics');} },
    { id:'39', title:'شجرة الجذر', sub:'اربط الجذر بكلمة من مجموعته في الفهرس', play:rootGame },
    { id:'40', title:'كلمة في مشهد', sub:'حدّد كلمة من موضعها في نص محفوظ محليًا', play:wordScene },
    { id:'41', title:'طوب الجملة', sub:'أعد ترتيب كلمات نص موجود في التطبيق', play:function(c){var a=(Array.isArray(W.QASAS)?W.QASAS:[]).filter(function(x){return x.body&&x.body.split(/\s+/).length>4;});sentenceGame(c,a);} },
    { id:'42', title:'ميزان الأخلاق', sub:'جولة من بنك الأسئلة المحفوظ في قسم الأخلاق', play:ethicsQuiz },
    { id:'43', title:'يوم في حياة', sub:'رتّب أنشطتك أنت في خطة يومية محفوظة على الجهاز', play:dayPlanner },
    { id:'44', title:'صندوق الصدقة', sub:'وزّع نقاطًا افتراضية، من غير مال حقيقي أو حساب زكاة', play:charityGame },
    { id:'45', title:'آداب المائدة', sub:'أسئلة من بنك التطبيق عن الطعام والشراب فقط', play:foodQuiz },
    { id:'46', title:'جارنا الجديد', sub:'وصل الهدية للبيت في متاهة قصيرة', play:function(c){maze(c,'neighbor');} },
    { id:'47', title:'سفينة نوح', sub:'رتّب كلمات من قصة نوح الموجودة في التطبيق', play:function(c){var a=storyRows('نوح');if(!a.length)return noData(c,'قصة نوح مش موجودة في بيانات النسخة دي.');var f=storyFragment(a[0].body);if(!f)return noData(c,'مفيش مقطع مناسب في القصة المحفوظة.');scramble(c,f,'رتّب كلمات المقطع المأخوذ من القصة المحفوظة.');} },
    { id:'48', title:'عبر البحر', sub:'رتّب كلمات من قصة موسى الموجودة في التطبيق', play:function(c){var a=storyRows('موسى');if(!a.length)return noData(c,'قصة موسى مش موجودة في بيانات النسخة دي.');var f=storyFragment(a[0].body);if(!f)return noData(c,'مفيش مقطع مناسب في القصة المحفوظة.');scramble(c,f,'رتّب كلمات المقطع المأخوذ من القصة المحفوظة.');} },
    { id:'49', title:'مغامرة الأنبياء', sub:'اختار النبي من القرائن المحفوظة في اللعبة', play:prophetsQuiz },
    { id:'50', title:'مدينة إسلامية', sub:'افتح بوابات المدينة بأسئلة الأماكن الموجودة في بنك التطبيق', play:cityQuiz }
  ];
  function cityQuizPool() { return quizFilter('مكة|المدينة|القدس|المسجد|الكعبة|قباء|بدر|البيت الحرام', null); }
  function reg() {
    var list = W.__FT_FEATURES;
    if (!list || typeof list.push !== 'function') return false;
    G.forEach(function (g) {
      var feature = { key: 'ga_' + g.id, title: g.title, sub: g.sub, run: function () { open(g, G.indexOf(g)); } };
      var at = -1; for (var i = 0; i < list.length; i++) if (list[i] && list[i].key === feature.key) { at = i; break; }
      if (at >= 0) list[at] = feature; else list.push(feature);
    });
    return true;
  }
  reg();
  (function () { var tries = 0, iv = setInterval(function () { if (reg() || ++tries > 60) clearInterval(iv); }, 150); try { document.addEventListener('DOMContentLoaded', reg); } catch (e) {} try { W.addEventListener('load', reg); } catch (e) {} })();
  W.__NG25_FEATURES = G;
})(window);
