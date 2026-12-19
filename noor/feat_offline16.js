/* feat_offline16.js — حزمة «أفكار أوفلاين» (١٦ ميزة)
   تعمل من بنوك التطبيق الموجودة على الجهاز (SECTIONS / MCQ_K / SECMETA) فقط.
   لا اتصال بالإنترنت، ولا إرسال بيانات، ولا تعديل لبنوك المحتوى الأصلية.
   مفاتيح الذاكرة الجديدة تبدأ بـ feat.of16.*. مفاتيح البحث والاختبار والملخص والفحص
   تحافظ على الأسماء القديمة feat.smartsearch / feat.quizgen / feat.summary / feat.dupcheck
   حتى تستبدل نسخ الحزم السابقة مكانها عند التسجيل في __FT_FEATURES.
   ميزات التحليل تقدّم اقتراحات للمراجعة، ولا تصحّح أو تنقل محتوى ديني تلقائيًا. */
(function (W) {
  'use strict';
  if (!W || !W.document) return;
  var D = W.document;
  var MAX_ROWS = 60000;
  var MAX_DISPLAY = 80;
  var STOP = ('من في على عن إلى الي أن ان إنه انها ما لا هل ثم قد كان كانت يكون تكون هذا هذه ذلك تلك الذي التي الذين اللاتي مع أو و ف ب ل ك كل بعض غير بين عند حتى حتي كما لكن هو هي هم أنا نحن أنت يا أي اين أين كيف متى متي لماذا اذا إذا لو الا إلا ولا ولم فلن ليس ليست به بها له لها فيه فيها منه منها عليه عليها اليه إليها وهو وهي وقال قالوا قالت عنهم لدي نحو دون قبل بعد وقت كلما فإن فان إنما حيث ضمن سوف كانه').split(/\s+/);
  var STOPMAP = {};
  STOP.forEach(function (x) { STOPMAP[x] = 1; });
  var AR = '٠١٢٣٤٥٦٧٨٩';

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function ar(n) { return String(n == null ? '' : n).replace(/[0-9]/g, function (d) { return AR.charAt(+d); }); }
  function get(k, fallback) {
    try { var v = W.localStorage.getItem('feat.' + k); return v == null ? fallback : JSON.parse(v); }
    catch (e) { return fallback; }
  }
  function put(k, v) { try { W.localStorage.setItem('feat.' + k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function norm(s) {
    return String(s == null ? '' : s).toLowerCase()
      .replace(/[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed\u0640]/g, '')
      .replace(/[أإآٱ]/g, 'ا').replace(/[ؤئ]/g, 'ء').replace(/ى/g, 'ي')
      .replace(/ة/g, 'ه').replace(/[۰-۹]/g, function (c) { return String('۰۱۲۳۴۵۶۷۸۹'.indexOf(c)); })
      .replace(/[٠-٩]/g, function (c) { return String('٠١٢٣٤٥٦٧٨٩'.indexOf(c)); })
      .replace(/[^\u0621-\u064a0-9]+/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function words(s) { return norm(s).split(' ').filter(function (x) { return x.length > 1 && !STOPMAP[x]; }); }
  function unique(a) { var seen = {}, out = []; (a || []).forEach(function (x) { if (x && !seen[x]) { seen[x] = 1; out.push(x); } }); return out; }
  function hash(s) { var h = 2166136261, t = String(s || ''), i; for (i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul ? Math.imul(h, 16777619) : (h * 16777619); } return (h >>> 0).toString(36); }
  function secId(k) { var m = String(k || '').match(/(?:^|_)(\d+)$/); return m ? +m[1] : null; }
  function namesById() {
    var out = {}, M = W.SECMETA || {};
    ['k', 'p'].forEach(function (kind) {
      (M[kind] || []).forEach(function (x) { if (x && x.length > 1) out[String(x[0])] = String(x[1]); });
    });
    return out;
  }
  function bankCards() {
    try {
      if (W.FT_api && W.FT_api.cards) {
        var a = W.FT_api.cards();
        if (a && a.length) return a;
      }
    } catch (e) {}
    return W.__FTBANK || [];
  }
  function cardText(c) {
    var q = String(c.q || ''), a = String(c.answer != null ? c.answer : (c.a || ''));
    return a ? q + ' — ' + a : q;
  }
  function sections() {
    var cards = bankCards(), names = namesById(), byId = {}, out = [];
    for (var i = 0; i < cards.length; i++) {
      var c = cards[i];
      if (!c || !c.sec || c.sec[0] == null) continue;
      var sid = c.sec[0], key = String(sid);
      if (!byId[key]) { byId[key] = { id: sid, name: names[key] || ('قسم ' + ar(sid)), cards: [] }; out.push(byId[key]); }
      if (byId[key].cards.length >= MAX_ROWS) continue;
      var text = cardText(c);
      if (!text) continue;
      byId[key].cards.push({ id: sid, index: i, text: text, fp: hash(norm(text)) });
    }
    out = out.filter(function (x) { return x.cards.length; });
    out.sort(function (a, b) { return (a.id || 0) - (b.id || 0); });
    return out;
  }
  function allCards() {
    var out = [];
    sections().forEach(function (s) { s.cards.forEach(function (c) { c.section = s.name; out.push(c); }); });
    return out;
  }
  function questionRows() {
    var M = W.MCQ_K || {}, SEC = W.SECTIONS || {}, names = namesById(), out = [];
    Object.keys(M).forEach(function (k) {
      var b = M[k], pairs = SEC[k] || [];
      if (!b || !Array.isArray(b.s) || !Array.isArray(b.r)) return;
      b.r.forEach(function (r, ri) {
        if (!Array.isArray(r) || r.length < 3) return;
        var q = b.s[r[1]], a = b.s[r[2]];
        if (typeof q !== 'string' || typeof a !== 'string' || !q.trim() || !a.trim()) return;
        var sid = pairs[ri * 2];
        if (sid == null) sid = pairs[ri * 2 + 1];
        var wrong = Array.isArray(r[3]) ? r[3].map(function (ix) { return b.s[ix]; }).filter(function (x) { return typeof x === 'string' && x.trim() && norm(x) !== norm(a); }) : [];
        var ex = (r[4] >= 0 && typeof b.s[r[4]] === 'string') ? b.s[r[4]] : '';
        var src = (r[6] >= 0 && typeof b.s[r[6]] === 'string') ? b.s[r[6]] : '';
        out.push({ id: k + ':' + ri, bank: k, sectionId: sid, section: names[String(sid)] || ('قسم ' + ar(sid)), q: q, a: a, wrong: unique(wrong), explain: ex, source: src });
      });
    });
    return out;
  }
  function readPositions() {
    var map = {}, ls = W.localStorage;
    try {
      for (var i = 0; i < ls.length; i++) {
        var k = ls.key(i);
        if (!k || k.indexOf('deeni.readpos.') !== 0) continue;
        var p = k.slice('deeni.readpos.'.length).split('.'), id = +p[1];
        if (!isFinite(id)) continue;
        var v = parseInt(ls.getItem(k) || '0', 10) || 0;
        if (!(id in map) || v > map[id]) map[id] = v;
      }
    } catch (e) {}
    return map;
  }
  function progressMap() {
    var pos = readPositions(), out = {};
    sections().forEach(function (s) {
      var p = pos[s.id], done = p == null ? 0 : Math.min(s.cards.length, p + 1);
      out[s.id] = { done: done, total: s.cards.length, pct: s.cards.length ? Math.round(done * 100 / s.cards.length) : 0, name: s.name };
    });
    return out;
  }
  function injectCss() {
    if (D.getElementById('of16-css')) return;
    var st = D.createElement('style'); st.id = 'of16-css';
    st.textContent = '.of16{position:fixed;inset:0;z-index:65;background:linear-gradient(180deg,var(--bg2,#0c1512),var(--bg,#070c0a));color:var(--txt,#eef6f1);display:flex;flex-direction:column;font-family:inherit;direction:rtl}.of16bar{display:flex;align-items:center;gap:10px;padding:12px 14px;border-bottom:1px solid var(--line,#22352c);background:rgba(7,12,10,.96)}.of16bar button{width:38px;height:38px;border-radius:12px;background:rgba(255,255,255,.06);border:1px solid var(--line,#22352c);color:inherit;font-family:inherit;font-size:20px}.of16title{flex:1;font-weight:700;font-size:17px}.of16body{flex:1;overflow:auto;padding:14px;width:100%;max-width:760px;box-sizing:border-box;margin:auto}.of16card{background:var(--card,#121e19);border:1px solid var(--line,#22352c);border-radius:15px;padding:14px;margin:0 0 11px}.of16muted{color:var(--muted,#93aa9f);font-size:13px;line-height:1.8}.of16big{font-size:21px;font-weight:800;color:var(--gold,#f2c14e)}.of16row{display:flex;gap:9px;align-items:center;padding:9px 0;border-bottom:1px dashed rgba(255,255,255,.08)}.of16row:last-child{border-bottom:0}.of16btn{background:var(--acc,#25d08c);color:#04140e;border:0;border-radius:11px;padding:10px 13px;font-family:inherit;font-size:14px;font-weight:700;cursor:pointer}.of16btn.ghost{background:transparent;color:inherit;border:1px solid var(--line,#22352c)}.of16row2{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}.of16input,.of16select,.of16textarea{width:100%;box-sizing:border-box;background:rgba(255,255,255,.05);color:inherit;border:1px solid var(--line,#22352c);border-radius:10px;padding:11px;font-family:inherit;font-size:14px;margin:6px 0}.of16tag{display:inline-block;background:rgba(37,208,140,.14);color:var(--acc,#25d08c);border-radius:999px;padding:3px 8px;font-size:11px;margin:3px}.of16progress{height:7px;background:rgba(255,255,255,.08);border-radius:9px;overflow:hidden;margin:7px 0}.of16progress i{display:block;height:100%;background:var(--acc,#25d08c)}.of16item{padding:10px 0;border-bottom:1px solid rgba(255,255,255,.06);line-height:1.8}.of16empty{border:1px dashed rgba(255,255,255,.2);border-radius:13px;padding:13px;color:var(--muted,#93aa9f);line-height:1.8}.of16choice{display:block;width:100%;text-align:right;margin:7px 0;padding:11px;border-radius:10px;background:rgba(255,255,255,.04);border:1px solid var(--line,#22352c);color:inherit;font-family:inherit;font-size:14px}.of16choice:disabled{opacity:.65}.of16warn{color:#f3ca6b}.of16ok{color:#54dba4}';
    D.head.appendChild(st);
  }
  var stack = [];
  function closeTop() { var x = stack.pop(); if (x && x.parentNode) x.parentNode.removeChild(x); }
  function closeAll() { while (stack.length) closeTop(); }
  function screen(title, render) {
    injectCss();
    var ov = D.createElement('div'); ov.className = 'of16';
    var bar = D.createElement('div'); bar.className = 'of16bar';
    bar.innerHTML = '<button type="button" aria-label="رجوع">‹</button><div class="of16title">' + esc(title) + '</div><button type="button" aria-label="إغلاق">×</button>';
    var body = D.createElement('div'); body.className = 'of16body'; ov.appendChild(bar); ov.appendChild(body); D.body.appendChild(ov); stack.push(ov);
    bar.children[0].onclick = closeTop; bar.children[1].onclick = closeAll;
    try { render(body); } catch (e) { body.innerHTML = '<div class="of16card">حصل خطأ أثناء فتح الشاشة: ' + esc(e && e.message) + '</div>'; }
    return body;
  }
  function note(text) { return '<div class="of16muted">' + esc(text) + '</div>'; }
  function empty(text) { return '<div class="of16empty">' + esc(text) + '</div>'; }
  function item(text, extra) { return '<div class="of16item">' + esc(text) + (extra ? '<div class="of16muted">' + esc(extra) + '</div>' : '') + '</div>'; }
  function cardTextCard(text, label) { return '<div class="of16card">' + (label ? '<span class="of16tag">' + esc(label) + '</span>' : '') + '<div style="line-height:1.9">' + esc(text) + '</div></div>'; }
  function setHtml(body, html) { body.innerHTML = html; }
  function bySection() { var m = {}; sections().forEach(function (s) { m[String(s.id)] = s; }); return m; }
  function seeded(list, key, n) {
    if (!list.length) return [];
    var seed = 0; for (var i = 0; i < key.length; i++) seed = (seed * 31 + key.charCodeAt(i)) >>> 0;
    var out = [], used = {};
    while (out.length < Math.min(n, list.length)) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      var ix = seed % list.length;
      if (!used[ix]) { used[ix] = 1; out.push(list[ix]); }
    }
    return out;
  }
  function shuffle(a) { var out = a.slice(); for (var i = out.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = out[i]; out[i] = out[j]; out[j] = t; } return out; }
  function btn(label, cls, action) { return '<button type="button" class="of16btn ' + (cls || '') + '" data-act="' + esc(action || '') + '">' + esc(label) + '</button>'; }
  function bindButtons(body, selector, fn) { Array.prototype.forEach.call(body.querySelectorAll(selector), function (b) { b.onclick = function (e) { fn(b, e); }; }); }

  /* ١) الكروت الجديدة: متابعة الإضافات منذ إنشاء خط أساس، مع اقتراح قسم قابل للمراجعة. */
  function classifySuggestion(text, sourceId) {
    var ws = unique(words(text)), best = null, bestN = 0;
    sections().forEach(function (s) {
      var nw = unique(words(s.name)), n = 0;
      nw.forEach(function (w) { if (ws.indexOf(w) >= 0) n++; });
      if (n > bestN) { bestN = n; best = s; }
    });
    if (best && bestN > 0) return { id: best.id, name: best.name, confidence: bestN > 1 ? 'تطابق كلمات واضح' : 'تطابق كلمة واحدة، راجع الاقتراح' };
    var source = sections().filter(function (x) { return String(x.id) === String(sourceId); })[0];
    return { id: source ? source.id : null, name: source ? source.name : 'غير محدد', confidence: 'مفيش تطابق كافي، راجع يدويًا' };
  }
  function runNewCards() {
    screen('تصنيف الكروت الجديدة', function (b) {
      var ss = sections(), current = {}, base = get('of16.classify.base', null), cards = [], savedLabels = get('of16.classify.labels', {});
      ss.forEach(function (s) { current[String(s.id)] = s.cards.length; });
      if (base) ss.forEach(function (s) { var old = +base[String(s.id)] || 0; s.cards.slice(Math.min(old, s.cards.length)).forEach(function (c) { c.section = s.name; cards.push(c); }); });
      var h = '<div class="of16card"><div class="of16big">متابعة الإضافات الجديدة</div>' + note('الكروت بتتسجل في مكانها داخل بنوك التطبيق. الأداة دي تحفظ اقتراحات محلية فقط، وما بتنقلش أو تغيّر نص الكارت الأصلي.') + '</div>';
      if (!base) h += '<div class="of16card">أول مرة، ابدأ خط الأساس من دلوقتي. الإضافات السابقة مش هتتحسب جديدة عشان ما نخمّنش تاريخها.' + btn('ابدأ المتابعة من دلوقتي', '', 'baseline') + '</div>';
      else if (!cards.length) h += empty('مفيش كروت مضافة بعد خط الأساس الحالي. لو البنك اتحدّث، افتح الشاشة تاني.');
      else {
        cards.slice(0, MAX_DISPLAY).forEach(function (c, i) {
          var sug = classifySuggestion(c.text, c.id), id = 'class-' + i, saved = savedLabels[c.fp], selectedId = saved ? saved.sectionId : sug.id;
          h += '<div class="of16card"><span class="of16tag">جديد في ' + esc(c.section) + '</span><p>' + esc(c.text) + '</p><div class="of16muted">' + (saved ? 'اقتراحك المحفوظ محليًا: ' + esc((ss.filter(function (z) { return String(z.id) === String(saved.sectionId); })[0] || {}).name || 'قسم غير موجود') : 'اقتراح القسم: ' + esc(sug.name) + ' · ' + esc(sug.confidence)) + '</div><select class="of16select" id="' + id + '">';
          ss.forEach(function (s) { h += '<option value="' + esc(s.id) + '"' + (String(s.id) === String(selectedId) ? ' selected' : '') + '>' + esc(s.name) + '</option>'; });
          h += '</select>' + btn('احفظ الاقتراح محليًا', 'ghost', 'save:' + id + ':' + c.fp) + '</div>';
        });
        if (cards.length > MAX_DISPLAY) h += note('معروض أول ' + ar(MAX_DISPLAY) + ' من ' + ar(cards.length) + ' إضافة.');
      }
      b.innerHTML = h;
      bindButtons(b, '[data-act]', function (x) {
        var a = x.getAttribute('data-act');
        if (a === 'baseline') { put('of16.classify.base', current); runNewCards(); return; }
        if (a.indexOf('save:') === 0) { var p = a.split(':'), sel = b.querySelector('#' + p[1]), saved = get('of16.classify.labels', {}); saved[p[2]] = { sectionId: sel ? sel.value : '', at: Date.now() }; put('of16.classify.labels', saved); x.textContent = 'اتحفظ محليًا'; }
      });
    });
  }

  /* ٢) بحث عربي بتطبيع الهجاء والتشكيل. */
  function searchRows(q, mode, limit) {
    var query = words(q), qn = norm(q), cards = allCards(), scored = [];
    if (!qn) return [];
    cards.forEach(function (c) {
      var nt = norm(c.text), score = 0, tw = unique(words(c.text));
      if (nt.indexOf(qn) >= 0) score += 20;
      query.forEach(function (w) {
        if (tw.indexOf(w) >= 0) score += mode === 'meaning' ? 2 : 6;
        else if (mode === 'meaning') {
          var root = stem(w);
          if (tw.some(function (x) { return stem(x) === root; })) score += 1.3;
          else if (tw.some(function (x) { return x.indexOf(w) === 0 || w.indexOf(x) === 0; })) score += 0.6;
        }
      });
      if (mode === 'meaning' && query.length) score = score / Math.sqrt(query.length);
      if (score > 0) scored.push({ card: c, score: score });
    });
    scored.sort(function (a, b) { return b.score - a.score || a.card.index - b.card.index; });
    return scored.slice(0, limit || 30);
  }
  function stem(w) { var x = w; if (x.length > 5 && /^(وال|بال|كال|فال|لل)/.test(x)) x = x.slice(2); else if (x.length > 4 && /^(ال|وال|بال|كال|فال)/.test(x)) x = x.replace(/^(ال|وال|بال|كال|فال)/, ''); if (x.length > 5) x = x.replace(/(يات|ات|ون|ين|يه|ها|هم|كم|نا|ه|ة)$/, ''); return x; }
  function searchScreen(title, mode) {
    screen(title, function (b) {
      b.innerHTML = '<div class="of16card">' + note(mode === 'meaning' ? 'بحث تقريبي بالكلمات والجذور القريبة الموجودة في النصوص، من غير نموذج إنترنت.' : 'بيوحّد التشكيل والهمزات وأشكال الألف والياء قبل البحث.') + '<input class="of16input" id="of16-q" placeholder="اكتب كلمة أو سؤالًا" autocomplete="off">' + btn('ابحث', '', 'go') + '<div id="of16-results"></div></div>';
      var inp = b.querySelector('#of16-q');
      function go() {
        var q = inp.value, result = searchRows(q, mode, 35), out = '';
        if (!result.length) out = empty('مفيش نتائج مناسبة. جرّب كلمة أقصر أو صيغة تانية.');
        result.forEach(function (r) { out += '<div class="of16card"><span class="of16tag">' + esc(r.card.section || '') + '</span><div>' + esc(r.card.text) + '</div></div>'; });
        b.querySelector('#of16-results').innerHTML = out;
      }
      b.querySelector('[data-act="go"]').onclick = go;
      inp.onkeydown = function (e) { if (e.key === 'Enter') go(); };
    });
  }

  /* ٤) إكمال الكلمة من مفردات البطاقات المخزنة على الجهاز. */
  var VOCAB = null;
  function vocabulary() {
    if (VOCAB) return VOCAB;
    var f = {}, cards = allCards();
    cards.forEach(function (c) { words(c.text).forEach(function (w) { if (w.length >= 3) f[w] = (f[w] || 0) + 1; }); });
    VOCAB = Object.keys(f).map(function (w) { return { word: w, count: f[w] }; });
    VOCAB.sort(function (a, b) { return b.count - a.count; });
    return VOCAB;
  }
  function autocompleteScreen() {
    screen('إكمال الكلمة', function (b) {
      b.innerHTML = '<div class="of16card">' + note('الاقتراحات من كلمات البطاقات الموجودة على الجهاز فقط.') + '<input class="of16input" id="of16-prefix" placeholder="ابدأ كتابة كلمة عربية" autocomplete="off"><div id="of16-suggest"></div></div>';
      var input = b.querySelector('#of16-prefix'), list = b.querySelector('#of16-suggest');
      input.oninput = function () {
        var p = norm(input.value).split(' ').pop(), found = p.length < 2 ? [] : vocabulary().filter(function (x) { return x.word.indexOf(p) === 0 && x.word !== p; }).slice(0, 12);
        list.innerHTML = found.length ? found.map(function (x) { return '<button type="button" class="of16choice" data-word="' + esc(x.word) + '">' + esc(x.word) + ' <span class="of16muted">' + ar(x.count) + ' مرة</span></button>'; }).join('') : empty('اكتب حرفين أو أكتر عشان تظهر اقتراحات.');
        bindButtons(list, '[data-word]', function (x) { input.value = x.getAttribute('data-word'); input.focus(); });
      };
    });
  }

  function quizScreen(kind, title) {
    screen(title, function (b) {
      var pool = questionRows().filter(function (q) { return kind !== 'matching' || (q.q && q.a); });
      var state = get('quizgen', { right: 0, wrong: 0, asked: 0 });
      var html = '<div class="of16card"><div class="of16muted">الأسئلة والإجابات من بنوك التطبيق الحالية. النتيجة محفوظة على الجهاز.</div><div id="of16-question">';
      if (!pool.length) html += empty('مفيش أسئلة محفوظة في بنك MCQ_K دلوقتي. الأداة مش هتألف سؤال ديني من عندها.');
      else html += btn(kind === 'matching' ? 'ابدأ التوصيل' : 'ابدأ الاختبار', '', 'start');
      html += '</div><div class="of16muted" id="of16-score">صح ' + ar(state.right || 0) + ' · محتاج مراجعة ' + ar(state.wrong || 0) + '</div></div>';
      b.innerHTML = html;
      var qbox = b.querySelector('#of16-question'), score = b.querySelector('#of16-score'), current = null, answered = false;
      function save(ok) { state.asked = (state.asked || 0) + 1; if (ok) state.right = (state.right || 0) + 1; else state.wrong = (state.wrong || 0) + 1; put('quizgen', state); score.textContent = 'صح ' + ar(state.right) + ' · محتاج مراجعة ' + ar(state.wrong); }
      function next() {
        answered = false;
        if (kind === 'matching') { matching(); return; }
        var candidates = pool.filter(function (x) { if (kind === 'truefalse' && !x.wrong.length) return false; if (kind === 'cloze') return x.a.split(/\s+/).some(function (word) { var w = norm(word); return w.length >= 3 && !STOPMAP[w]; }); return true; });
        current = candidates[Math.floor(Math.random() * candidates.length)];
        if (!current) { qbox.innerHTML = empty(kind === 'cloze' ? 'مفيش إجابة فيها كلمة مناسبة لإكمال الفراغ.' : 'مفيش أسئلة مناسبة للنمط ده.'); return; }
        if (kind === 'cloze') { cloze(); return; }
        if (kind === 'truefalse') { trueFalse(); return; }
        multiple();
      }
      function feedback(ok, details) {
        if (answered) return; answered = true; save(ok);
        var f = document.createElement('div'); f.className = 'of16item ' + (ok ? 'of16ok' : 'of16warn');
        f.innerHTML = (ok ? 'إجابة صحيحة.' : 'الإجابة محتاجة مراجعة.') + (details ? '<div class="of16muted">' + esc(details) + '</div>' : '') + '<div class="of16row2">' + btn('السؤال التالي', '', 'next') + '</div>';
        qbox.appendChild(f); bindButtons(f, '[data-act="next"]', next);
      }
      function multiple() {
        var opts = unique([current.a].concat(current.wrong)).slice(0, 4);
        if (opts.length < 2) { qbox.innerHTML = empty('السؤال ده ما عندوش اختيارات محفوظة كفاية.'); return; }
        opts = shuffle(opts);
        qbox.innerHTML = '<div class="of16big">' + esc(current.q) + '</div><div class="of16muted">' + esc(current.section) + '</div>' + opts.map(function (x, i) { return '<button type="button" class="of16choice" data-i="' + i + '">' + esc(x) + '</button>'; }).join('');
        bindButtons(qbox, '[data-i]', function (x) { var ok = norm(opts[+x.getAttribute('data-i')]) === norm(current.a); Array.prototype.forEach.call(qbox.querySelectorAll('[data-i]'), function (z) { z.disabled = true; }); feedback(ok, 'الإجابة المحفوظة: ' + current.a + (current.explain ? ' · ' + current.explain : '')); });
      }
      function trueFalse() {
        var falseIt = Math.random() < .5, wrong = current.wrong[Math.floor(Math.random() * current.wrong.length)], displayed = falseIt ? wrong : current.a;
        qbox.innerHTML = '<div class="of16big">' + esc(current.q) + '</div><div class="of16card">' + esc(displayed) + '</div>' + '<div class="of16row2"><button class="of16btn" data-v="1">صح</button><button class="of16btn ghost" data-v="0">غلط</button></div>';
        bindButtons(qbox, '[data-v]', function (x) { var userTrue = x.getAttribute('data-v') === '1'; var ok = userTrue !== falseIt; Array.prototype.forEach.call(qbox.querySelectorAll('[data-v]'), function (z) { z.disabled = true; }); feedback(ok, 'النص الصحيح المحفوظ: ' + current.a); });
      }
      function cloze() {
        var ws = current.a.split(/\s+/).filter(function (x) { var w = norm(x); return w.length >= 3 && !STOPMAP[w]; });
        if (!ws.length) { next(); return; }
        var target = ws[Math.floor(Math.random() * ws.length)], escapedTarget = esc(target), at = current.a.indexOf(target);
        var prompt = at < 0 ? current.a : current.a.slice(0, at) + 'ــــــ' + current.a.slice(at + target.length);
        qbox.innerHTML = '<div class="of16big">' + esc(current.q) + '</div><div class="of16card">' + esc(prompt) + '</div><input class="of16input" id="of16-answer" placeholder="اكتب الكلمة الناقصة"><button class="of16btn" data-act="check">تحقق</button>';
        var inp = qbox.querySelector('#of16-answer');
        qbox.querySelector('[data-act="check"]').onclick = function () { feedback(norm(inp.value) === norm(target), 'الكلمة من الإجابة المحفوظة: ' + escapedTarget); };
        inp.onkeydown = function (e) { if (e.key === 'Enter') qbox.querySelector('[data-act="check"]').click(); };
      }
      function matching() {
        var pairs = shuffle(pool.filter(function (x) { return norm(x.q) && norm(x.a); })).slice(0, 4);
        if (pairs.length < 2) { qbox.innerHTML = empty('محتاجين سؤالين على الأقل عشان التوصيل.'); return; }
        var left = shuffle(pairs.map(function (x, i) { return { i: i, text: x.q }; })), right = shuffle(pairs.map(function (x, i) { return { i: i, text: x.a }; })), selected = null, matched = {}, count = 0;
        var h = '<div class="of16muted">اختار سؤالًا، وبعده الإجابة اللي بتوصله.</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><div>';
        left.forEach(function (x) { h += '<button class="of16choice" data-side="l" data-i="' + x.i + '">' + esc(x.text) + '</button>'; }); h += '</div><div>';
        right.forEach(function (x) { h += '<button class="of16choice" data-side="r" data-i="' + x.i + '">' + esc(x.text) + '</button>'; }); h += '</div></div><div id="of16-match-msg"></div>';
        qbox.innerHTML = h;
        bindButtons(qbox, '[data-side]', function (x) {
          var side = x.getAttribute('data-side'), ix = +x.getAttribute('data-i');
          if (matched[ix]) return;
          if (side === 'l') { selected = ix; Array.prototype.forEach.call(qbox.querySelectorAll('[data-side="l"]'), function (z) { z.classList.remove('of16ok'); }); x.classList.add('of16ok'); return; }
          if (selected == null) { qbox.querySelector('#of16-match-msg').innerHTML = note('اختار السؤال الأول.'); return; }
          if (selected === ix) { matched[ix] = 1; count++; x.disabled = true; qbox.querySelector('[data-side="l"][data-i="' + ix + '"]').disabled = true; qbox.querySelector('#of16-match-msg').innerHTML = '<span class="of16ok">اتصلت الإجابة الصحيحة.</span>'; if (count === pairs.length) { save(true); qbox.innerHTML += '<div class="of16row2">' + btn('جولة تانية', '', 'next') + '</div>'; bindButtons(qbox, '[data-act="next"]', next); } }
          else { qbox.querySelector('#of16-match-msg').innerHTML = '<span class="of16warn">مش متطابقين، جرّب تاني.</span>'; save(false); }
          selected = null;
        });
      }
      b.querySelector('[data-act="start"]') && (b.querySelector('[data-act="start"]').onclick = next);
    });
  }

  /* ٩) مراجعة إملائية محلية: اقتراحات احتمالية، لا تعديل تلقائي ولا حكم قاطع. */
  function editDistanceOne(a, b) {
    if (Math.abs(a.length - b.length) > 1) return false;
    var i = 0, j = 0, edits = 0;
    while (i < a.length && j < b.length) { if (a.charAt(i) === b.charAt(j)) { i++; j++; continue; } if (++edits > 1) return false; if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; } }
    return edits + ((i < a.length || j < b.length) ? 1 : 0) <= 1;
  }
  function spellingCandidates(limit) {
    var cards = allCards().slice(0, limit || 1500), freq = {}, rows = [];
    cards.forEach(function (c) { words(c.text).forEach(function (w) { freq[w] = (freq[w] || 0) + 1; }); });
    var vocab = Object.keys(freq).filter(function (w) { return w.length >= 4 && freq[w] >= 2; });
    cards.forEach(function (c) {
      var ws = unique(words(c.text));
      ws.forEach(function (w) {
        if (w.length < 4 || freq[w] > 1) return;
        var cand = vocab.filter(function (v) { return v !== w && v.charAt(0) === w.charAt(0) && editDistanceOne(w, v); }).sort(function (a, b) { return freq[b] - freq[a]; })[0];
        if (cand) rows.push({ text: c.text, section: c.section, token: w, suggestion: cand });
      });
    });
    return rows.slice(0, 200);
  }
  function dupcheckScreen() {
    screen('تدقيق النص والتكرار', function (b) {
      b.innerHTML = '<div class="of16card">' + note('فحص احتمالي لعينة من أول ١٢٠٠ بطاقة عشان يفضل مناسب للجهاز. الأسماء النادرة والمصطلحات ممكن تظهر كاقتراحات غلط؛ مفيش تعديل تلقائي.') + btn('افحص التكرار والأخطاء المحتملة', '', 'check') + '<div id="of16-check-results"></div></div>';
      b.querySelector('[data-act="check"]').onclick = function () {
        var cards = allCards(), groups = {}, dups = [], typos = spellingCandidates(1200);
        cards.forEach(function (c) { var k = norm(c.text); if (k.length < 18) return; (groups[k] || (groups[k] = [])).push(c); });
        Object.keys(groups).forEach(function (k) { if (groups[k].length > 1) dups.push(groups[k]); });
        var h = '<div class="of16card"><b>نصوص متطابقة محتملة: ' + ar(dups.length) + '</b>' + note('التطابق النصي لا يثبت إن التكرار خطأ.') + '</div>';
        dups.slice(0, 40).forEach(function (g) { h += cardTextCard(g[0].text, 'تكرار محتمل · ' + g.length + ' نسخ'); });
        h += '<div class="of16card"><b>كلمات تستحق مراجعة إملائية: ' + ar(typos.length) + '</b>' + note('المقترح قريب حرفيًا من كلمة أخرى كثيرة الظهور، وليس تصحيحًا مؤكدًا.') + '</div>';
        typos.slice(0, 40).forEach(function (x) { h += cardTextCard(x.text, x.section + ' · «' + x.token + '» قد تكون «' + x.suggestion + '»'); });
        b.querySelector('#of16-check-results').innerHTML = h;
      };
    });
  }

  /* ١٠) تعارضات الأرقام: تجميع النصوص المتشابهة ذات الأرقام المختلفة ليراجعها المستخدم. */
  function numberConflicts() {
    var cards = allCards(), groups = {}, out = [];
    cards.forEach(function (c) {
      var nums = c.text.match(/[0-9٠-٩۰-۹]+/g); if (!nums || !nums.length) return;
      var ws = words(c.text), sig = ws.slice(0, 5).join(' '); if (sig.length < 6) return;
      var key = c.section + '|' + sig; (groups[key] || (groups[key] = [])).push({ text: c.text, nums: nums.join(','), section: c.section });
    });
    Object.keys(groups).forEach(function (k) { var g = groups[k], vals = unique(g.map(function (x) { return x.nums; })); if (g.length > 1 && vals.length > 1) out.push(g); });
    return out;
  }
  function numberScreen() {
    screen('كشف تعارض الأرقام', function (b) {
      b.innerHTML = '<div class="of16card">' + note('بيجمع بطاقات في نفس القسم تتشابه بدايتها وفيها أرقام مختلفة. ده تنبيه للمراجعة فقط، لأن اختلاف الرقم ممكن يكون صحيحًا لاختلاف السياق.') + btn('ابدأ الفحص', '', 'scan') + '<div id="of16-num-results"></div></div>';
      b.querySelector('[data-act="scan"]').onclick = function () {
        var rows = numberConflicts(), h = rows.length ? '<div class="of16card">لقيت ' + ar(rows.length) + ' مجموعة محتاجة مراجعة.</div>' : empty('ملقتش مجموعات متشابهة فيها أرقام مختلفة.');
        rows.slice(0, 60).forEach(function (g) { h += '<div class="of16card">' + g.map(function (x) { return '<div class="of16item"><span class="of16tag">' + esc(x.section) + '</span>' + esc(x.text) + '</div>'; }).join('') + '</div>'; });
        b.querySelector('#of16-num-results').innerHTML = h;
      };
    });
  }

  /* ١١/١٢) تلخيص واستخراج جمل أساسية: الاقتباسات مأخوذة كما هي من الكروت. */
  function sentences(text) { return String(text || '').split(/[.!؟?؛\n]+/).map(function (x) { return x.trim(); }).filter(function (x) { return x.length > 18; }); }
  function summaryFor(sectionId, max) {
    var sec = sections().filter(function (x) { return String(x.id) === String(sectionId); })[0];
    if (!sec) return [];
    var all = sec.cards.map(function (c) { return c.text; }).join('. '), ss = sentences(all), freq = {};
    ss.forEach(function (s) { unique(words(s)).forEach(function (w) { freq[w] = (freq[w] || 0) + 1; }); });
    var ranked = ss.map(function (s, i) { var ws = unique(words(s)), score = ws.reduce(function (n, w) { return n + (freq[w] || 0); }, 0) / Math.sqrt(Math.max(1, ws.length)); return { s: s, i: i, score: score }; });
    ranked.sort(function (a, b) { return b.score - a.score; });
    var chosen = [], seen = {};
    ranked.forEach(function (x) { var k = norm(x.s); if (chosen.length < max && !seen[k]) { seen[k] = 1; chosen.push(x); } });
    chosen.sort(function (a, b) { return a.i - b.i; });
    return chosen.map(function (x) { return x.s; });
  }
  function summaryEntry(sectionId, title, max) {
    screen(title, function (b) {
      var ss = sections(), s = ss.filter(function (x) { return String(x.id) === String(sectionId); })[0];
      if (!s) { b.innerHTML = empty('القسم مش موجود في بيانات التطبيق الحالية.'); return; }
      var rows = summaryFor(sectionId, max);
      b.innerHTML = '<div class="of16card"><span class="of16tag">' + esc(s.name) + '</span>' + note('دي جمل أصلية مختارة من محتوى القسم حسب تكرار الكلمات، مش إعادة صياغة أو فتوى.') + '</div>' + (rows.length ? rows.map(function (x, i) { return '<div class="of16card"><span class="of16tag">' + ar(i + 1) + '</span>' + esc(x) + '</div>'; }).join('') : empty('مفيش جمل كفاية للتلخيص.'));
    });
  }
  function pickSection(title, max) {
    screen(title, function (b) {
      var ss = sections();
      b.innerHTML = ss.length ? '<div class="of16card">اختار قسمًا من بيانات التطبيق.' + ss.map(function (s) { return '<button type="button" class="of16choice" data-id="' + esc(s.id) + '">' + esc(s.name) + ' · ' + ar(s.cards.length) + ' بطاقة</button>'; }).join('') + '</div>' : empty('محتوى الأقسام مش متاح.');
      bindButtons(b, '[data-id]', function (x) { summaryEntry(x.getAttribute('data-id'), title, max); });
    });
  }

  /* ١٣) توصية اليوم، حسب مواضع القراءة المسجلة، مش ادعاء بمستوى الحفظ. */
  function localDayKey() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function recommendCards() {
    var qs = questionRows(), prog = progressMap(), ranked = qs.map(function (q) { var p = prog[q.sectionId] || { pct: 0 }; return { q: q, pct: p.pct }; });
    ranked.sort(function (a, b) { return a.pct - b.pct; });
    return seeded(ranked.slice(0, Math.max(10, Math.min(ranked.length, 100))), localDayKey(), 5).map(function (x) { return x.q; });
  }
  function recommendScreen() {
    screen('توصية كروت النهاردة', function (b) {
      var picks = recommendCards();
      b.innerHTML = '<div class="of16card">' + note('الترشيح مبني على نسبة التقدم المسجلة في القراءة والأقسام الأقل تقدمًا. ده مش قياس للحفظ الفعلي.') + '</div>' + (picks.length ? picks.map(function (q) { return '<div class="of16card"><span class="of16tag">' + esc(q.section) + '</span><div>' + esc(q.q) + '</div><details><summary>شوف الإجابة المحفوظة</summary><div class="of16item">' + esc(q.a) + '</div></details></div>'; }).join('') : empty('مفيش أسئلة محفوظة كفاية لتوصية اليوم.'));
    });
  }

  /* ١٤) مسار تعلّم محلي بترتيب الأقسام الموجودة؛ لا يفرض ترتيبًا شرعيًا أو منهجًا جديدًا. */
  function pathScreen() {
    screen('مسار تعلّم', function (b) {
      var p = progressMap(), ss = sections().slice();
      ss.sort(function (a, c) { var x = p[a.id] || { pct: 0 }, y = p[c.id] || { pct: 0 }; return x.pct - y.pct || a.id - c.id; });
      var active = get('of16.path.active', null), h = '<div class="of16card">' + note('المسار بيستخدم ترتيب الأقسام وموضع القراءة المحفوظ. اختار القسم اللي يناسبك، والترتيب مش حكم على الأهمية.') + '</div>';
      if (!ss.length) h += empty('مفيش أقسام متاحة.');
      ss.forEach(function (s, i) { var x = p[s.id] || { pct: 0, done: 0, total: s.cards.length };
        h += '<div class="of16card"><div><b>' + ar(i + 1) + '. ' + esc(s.name) + '</b><span class="of16tag">' + ar(x.pct) + '٪ قراءة</span></div><div class="of16progress"><i style="width:' + x.pct + '%"></i></div><div class="of16muted">' + ar(x.done) + ' من ' + ar(x.total) + ' بطاقة حسب موضع القراءة</div><button class="of16btn ghost" data-id="' + esc(s.id) + '">اختار الخطوة دي</button></div>';
      });
      b.innerHTML = h;
      bindButtons(b, '[data-id]', function (x) { var id = +x.getAttribute('data-id'); put('of16.path.active', { id: id, at: Date.now() }); x.textContent = 'الخطوة الحالية'; });
    });
  }

  /* ١٥) كروت غير مرتبطة بسؤال معروف، مع وسوم كلمة-مفتاحية اقتراحية. */
  var TAGS = [
    ['قرآن', /قران|سوره|ايه|الايات|التنزيل/], ['صلاة وعبادة', /صلاه|وضوء|صوم|زكاه|حج|عباده|اذكار/],
    ['أنبياء', /نبي|رسول|ادم|نوح|ابراهيم|موسي|عيسي|محمد/], ['ملائكة', /ملك|ملائكه|جبريل|ميكائيل|اسرافيل/],
    ['آخرة', /جنه|نار|قيامه|حساب|قبر|بعث|اخره/], ['حديث', /حديث|رواه|قال رسول|سنن|صحيح/]
  ];
  function suggestedTags(text) {
    var n = norm(text), out = [];
    TAGS.forEach(function (x) { if (x[1].test(n)) out.push(x[0]); });
    return out.length ? out : ['غير مصنف'];
  }
  function orphanRows() {
    var used = {}, qs = questionRows();
    qs.forEach(function (q) { [q.q, q.a, q.explain].forEach(function (x) { var k = norm(x); if (k) used[k] = 1; }); });
    return allCards().filter(function (c) { return !used[norm(c.text)]; });
  }
  function orphanScreen() {
    screen('الكروت اليتيمة والوسوم', function (b) {
      var rows = orphanRows(), labels = get('of16.orphan.tags', {});
      var h = '<div class="of16card">' + note('المقصود باليتيمة هنا: بطاقة نصية مش مطابقة حرفيًا لسؤال/إجابة/شرح في بنك MCQ_K. قد تكون مقصودة أو مرتبطة بطريقة أخرى، لذلك الوسوم اقتراحات فقط.') + '<b>بطاقات محتاجة ربط أو مراجعة: ' + ar(rows.length) + '</b></div>';
      rows.slice(0, MAX_DISPLAY).forEach(function (c) { var tags = labels[c.fp] || suggestedTags(c.text); h += '<div class="of16card"><div class="of16muted">' + esc(c.section) + ' · ' + tags.map(function (t) { return '<span class="of16tag">' + esc(t) + '</span>'; }).join('') + '</div><div>' + esc(c.text) + '</div><button class="of16btn ghost" data-fp="' + esc(c.fp) + '">احتفظ بالوسوم محليًا</button></div>'; });
      if (rows.length > MAX_DISPLAY) h += note('معروض أول ' + ar(MAX_DISPLAY) + ' بطاقة.');
      b.innerHTML = h;
      bindButtons(b, '[data-fp]', function (x) { labels[x.getAttribute('data-fp')] = suggestedTags(rows.filter(function (c) { return c.fp === x.getAttribute('data-fp'); })[0].text); put('of16.orphan.tags', labels); x.textContent = 'اتحفظت الوسوم'; });
    });
  }

  /* ١٦) ورد على مقاس النقص: أسئلة من الأقسام الأقل تقدمًا، محفوظة لليوم على الجهاز. */
  function gapPlan() {
    var today = new Date().getFullYear() + '-' + (new Date().getMonth() + 1) + '-' + new Date().getDate();
    var saved = get('of16.gap.plan', null); if (saved && saved.day === today) return saved.items;
    var prog = progressMap(), qs = questionRows();
    qs.sort(function (a, b) { return ((prog[a.sectionId] || { pct: 0 }).pct - (prog[b.sectionId] || { pct: 0 }).pct); });
    var plan = seeded(qs.slice(0, Math.min(qs.length, 60)), today + '|gap', 10);
    put('of16.gap.plan', { day: today, items: plan }); return plan;
  }
  function gapScreen() {
    screen('ورد على مقاس النقص', function (b) {
      var qs = gapPlan(), p = progressMap();
      var h = '<div class="of16card">' + note('ورد من ١٠ أسئلة من الأقسام الأقل تقدمًا في سجل القراءة. موضع القراءة مش دليل على إنك حافظ أو ناسي، وتقدر تراجع الإجابة بنفسك.') + '</div>';
      if (!qs.length) h += empty('مفيش أسئلة جاهزة للورد ده دلوقتي.');
      qs.forEach(function (q, i) { var pct = (p[q.sectionId] || { pct: 0 }).pct; h += '<div class="of16card"><span class="of16tag">سؤال ' + ar(i + 1) + ' · ' + esc(q.section) + ' · تقدم قراءة ' + ar(pct) + '٪</span><div style="margin-top:8px">' + esc(q.q) + '</div><details><summary>راجع الإجابة</summary><div class="of16item">' + esc(q.a) + (q.explain ? '<div class="of16muted">' + esc(q.explain) + '</div>' : '') + '</div></details></div>'; });
      b.innerHTML = h;
    });
  }

  var FEATURES = [
    { key: 'newcardclassify', title: 'تصنيف الكروت الجديدة', sub: 'اقتراح قسم للإضافات الجديدة مع مراجعتك', run: runNewCards },
    { key: 'smartsearch', title: 'بحث عربي بيفهم الهجاء والتشكيل', sub: 'يفهم اختلاف التشكيل والهمزات والهجاء', run: function () { searchScreen('بحث عربي بيفهم الهجاء والتشكيل', 'exact'); } },
    { key: 'meaningsearch', title: 'بحث بالمعنى التقريبي', sub: 'يعثر على نصوص بكلمات وجذور قريبة', run: function () { searchScreen('بحث بالمعنى التقريبي', 'meaning'); } },
    { key: 'autocomplete', title: 'إكمال الكلمة', sub: 'اقتراح كلمات من محتوى التطبيق', run: autocompleteScreen },
    { key: 'quizgen', title: 'أسئلة اختيار من متعدد', sub: 'اختبر نفسك بأسئلة التطبيق المحفوظة', run: function () { quizScreen('mcq', 'اختيار من متعدد'); } },
    { key: 'truefalse', title: 'أسئلة صح وغلط', sub: 'من الأسئلة وإجاباتها والاختيارات المحفوظة', run: function () { quizScreen('truefalse', 'صح ولا غلط'); } },
    { key: 'cloze', title: 'أسئلة أكمل الفراغ', sub: 'كلمة ناقصة من إجابة محفوظة', run: function () { quizScreen('cloze', 'أكمل الفراغ'); } },
    { key: 'matching', title: 'أسئلة توصيل', sub: 'وصّل السؤال بإجابته المحفوظة', run: function () { quizScreen('matching', 'أسئلة توصيل'); } },
    { key: 'dupcheck', title: 'تدقيق إملائي', sub: 'مراجعة التكرار والأخطاء الإملائية المحتملة', run: dupcheckScreen },
    { key: 'numberconflict', title: 'كشف تعارض الأرقام', sub: 'عرض اختلافات رقمية محتملة للمراجعة', run: numberScreen },
    { key: 'summary16', title: 'ملخص القسم', sub: 'جمل أساسية أصلية من محتوى القسم', run: function () { pickSection('ملخص القسم', 10); } },
    { key: 'oneminute', title: 'القسم في دقيقة', sub: 'خمس جمل أساسية من القسم', run: function () { pickSection('القسم في دقيقة', 5); } },
    { key: 'dailyrecommend', title: 'توصية كروت النهاردة', sub: 'ترشيح من الأقسام الأقل تقدمًا في القراءة', run: recommendScreen },
    { key: 'learningpath', title: 'مسار تعلّم', sub: 'ترتيب أقسامك حسب سجل القراءة', run: pathScreen },
    { key: 'orphan', title: 'كشف الكروت اليتيمة مع وسوم تلقائية', sub: 'اكتشاف نصوص غير مرتبطة بسؤال مع وسوم مقترحة', run: orphanScreen },
    { key: 'gapwird', title: 'ورد على مقاس النقص', sub: 'أسئلة يومية من الأقسام الأقل تقدمًا', run: gapScreen }
  ];
  function register() {
    var arr = W.__FT_FEATURES;
    if (!arr || typeof arr.push !== 'function') return false;
    FEATURES.forEach(function (f) {
      var i = -1;
      for (var n = 0; n < arr.length; n++) if (arr[n] && arr[n].key === f.key) { i = n; break; }
      if (i < 0) arr.push(f); else arr[i] = f;
    });
    return true;
  }
  register();
  (function () {
    var tries = 0, iv = W.setInterval(function () { register(); if (++tries >= 60) W.clearInterval(iv); }, 150);
    try { D.addEventListener('DOMContentLoaded', register); } catch (e) {}
    try { W.addEventListener('load', register); } catch (e) {}
  })();
  W.__OF16_FEATURES = FEATURES;
  W.__OF16_API = {
    normalize: norm, words: words, sections: sections, cards: allCards,
    questions: questionRows, search: searchRows, stem: stem,
    summarize: summaryFor, progress: progressMap, recommend: recommendCards,
    orphan: orphanRows, conflicts: numberConflicts, classify: classifySuggestion,
    spelling: spellingCandidates, register: register, closeAll: closeAll
  };
})(window);
