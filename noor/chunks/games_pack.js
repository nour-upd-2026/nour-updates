/* نور الإيمان — قسم الألعاب: طبقة المحتوى (نسخة ٢ — على المتغيرات الحقيقية للتطبيق)
   المصادر اللي التطبيق بيحمّلها فعلًا: G_READ · __HAD · MCQ_BANK · SECTIONS/SECMETA
   · SALAH_STEPS · ASMA · FT_PROPHETS.
   مفيش أي اسم متغير من نسخة تانية. ومفيش اعتماد على شكل حقل واحد: بنكتشف
   العنوان/النص/المجموعة/المصدر من أسماء الحقول الشائعة، ولو الشكل مختلف
   بنطابق بالمعنى. وفي الآخر NoorGamesPack.audit() بيقول بالظبط كل مصدر
   رجّع كام عنصر — عشان التأكد يبقى رقم مش تخمين. */
(function () {
  'use strict';
  var W = window, D = document;
  if (W.__NOOR_GAMES_PACK__) return;
  W.__NOOR_GAMES_PACK__ = 1;
  var VERSION = 'gp2.0';

  /* ---------- أدوات ---------- */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function ar(n) { try { return Number(n).toLocaleString('ar-EG'); } catch (e) { return String(n); } }
  function jget(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function jset(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function sample(a, n) { return shuffle(a).slice(0, n); }
  function uniq(a) { var s = {}, o = []; for (var i = 0; i < a.length; i++) { var k = String(a[i]);
    if (k && !s[k]) { s[k] = 1; o.push(a[i]); } } return o; }
  function norm(s) { return String(s || '').replace(/[\u064B-\u0652\u0670\u06D6-\u06ED\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/\s+/g, ' ').trim(); }
  function stripTags(s) { return String(s == null ? '' : s).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim(); }
  function cut(s, n) { s = String(s == null ? '' : s); return s.length > n ? s.slice(0, n - 1) + '…' : s; }
  function arr(v) { return Object.prototype.toString.call(v) === '[object Array]' ? v : []; }
  function isObj(v) { return v && typeof v === 'object'; }

  var KEY = 'noor.gp.v1';
  function store() { var s = jget(KEY, {}); if (!isObj(s)) s = {};
    if (!isObj(s.best)) s.best = {};
    if (!isObj(s.ladder)) s.ladder = { stage: 1, best: 0 };
    if (!arr(s.wrong)) s.wrong = [];
    return s; }
  function bestOf(id) { var b = store().best[id]; return (b && b.points >= 0) ? b : null; }
  function saveBest(id, points, pct) { var s = store(), cur = s.best[id];
    var better = !cur || points > cur.points;
    if (better) { s.best[id] = { points: points, pct: pct }; jset(KEY, s); }
    return better; }
  function grade(pct) {
    if (pct >= 90) return { label: 'ممتاز', stars: 3 };
    if (pct >= 75) return { label: 'جيد جدًا', stars: 2 };
    if (pct >= 60) return { label: 'جيد', stars: 1 };
    if (pct >= 40) return { label: 'مقبول', stars: 1 };
    return { label: 'حاول تاني', stars: 0 };
  }

  /* ================= اكتشاف الشكل =================
     التطبيق بيخزّن المحتوى بأكتر من شكل: مصفوفة كروت، أو كائن مجموعات،
     أو صفوف مصفوفات. الدالة دي بتطلع من أي شكل كارت موحّد:
     {title, body, group, source}. مفيش افتراض على اسم حقل واحد. */
  var T_KEYS = ['t', 'title', 'name', 'head', 'heading', 'q', 'question', 'n', 'label', 'key'];
  var B_KEYS = ['b', 'body', 'text', 'txt', 'content', 'desc', 'description', 'a', 'answer', 'story', 'matn', 'v'];
  var G_KEYS = ['g', 'group', 'sec', 'section', 'cat', 'category', 'topic', 'book', 'kitab', 'part', 'kind'];
  var S_KEYS = ['s', 'source', 'src', 'ref', 'proof', 'grade', 'mohaddith', 'rawi', 'book'];

  function str(v) { return (typeof v === 'string' && v.length > 1) ? v : ''; }
  function pick(obj, keys, minLen, maxLen) {
    for (var i = 0; i < keys.length; i++) {
      var v = obj[keys[i]];
      var s = str(v);
      if (s && s.length >= minLen && (!maxLen || s.length <= maxLen)) return s;
    }
    return '';
  }
  function fromArray(row, group) {
    var strings = [];
    for (var i = 0; i < row.length; i++) if (typeof row[i] === 'string' && row[i].trim()) strings.push(row[i].trim());
    if (strings.length < 2) return null;
    var body = strings[0];
    for (var j = 1; j < strings.length; j++) if (strings[j].length > body.length) body = strings[j];
    var title = '';
    for (var k = 0; k < strings.length; k++) if (strings[k] !== body && strings[k].length >= 3) { title = strings[k]; break; }
    if (!title) title = cut(body, 70);
    var source = '';
    for (var m = 0; m < strings.length; m++) if (strings[m] !== body && strings[m] !== title && /صحيح|سنن|مسند|القرآن|سورة|ابن|البخاري|مسلم|أبو داود|الترمذي|النسائي/.test(strings[m])) { source = strings[m]; break; }
    /* المجموعة: أول نص قصير مالوش علاقة بالعنوان أو النص أو المصدر */
    var grp = group || '';
    if (!grp) {
      for (var q = 0; q < strings.length; q++) {
        var v = strings[q];
        if (v === body || v === title || v === source) continue;
        if (v.length <= 60) { grp = v; break; }
      }
    }
    return { title: title, body: body, group: grp, source: source };
  }
  function toCard(item, groupKey, metaMap) {
    if (!item) return null;
    if (typeof item === 'string') {
      var s = item.trim();
      if (s.length < 40) return null;
      return { title: cut(s, 70), body: s, group: groupKey || '', source: '' };
    }
    if (arr(item).length) return fromArray(item, groupKey);
    if (!isObj(item)) return null;
    var title = pick(item, T_KEYS, 2, 200);
    var body = pick(item, B_KEYS, 20);
    if (!body) {
      var long = '';
      for (var k in item) if (typeof item[k] === 'string' && item[k].length > long.length) long = item[k];
      body = long.length >= 40 ? long : '';
    }
    if (!body) return null;
    if (!title || title === body) title = cut(body, 70);
    var group = pick(item, G_KEYS, 1, 120) || groupKey || '';
    if (group && metaMap && metaMap[group]) group = metaMap[group];
    var source = pick(item, S_KEYS, 2, 160);
    if (source === group) source = '';
    return { title: title, body: body, group: group, source: source };
  }
  /* خريطة أسماء المجموعات: SECTIONS مصفوفة مسطحة [id, name, id, name…] و SECMETA كائن */
  function sectionMap() {
    var map = {};
    try {
      var sk = arr(W.SECTIONS);
      for (var i = 0; i + 1 < sk.length; i += 2) {
        if (sk[i] != null && typeof sk[i + 1] === 'string') map[String(sk[i])] = sk[i + 1];
      }
      if (isObj(W.SECTIONS) && !sk.length) {
        for (var k in W.SECTIONS) if (typeof W.SECTIONS[k] === 'string') map[k] = W.SECTIONS[k];
      }
    } catch (e) {}
    try {
      var sm = W.SECMETA;
      if (isObj(sm)) for (var key in sm) {
        var v = sm[key];
        if (typeof v === 'string') map[key] = v;
        else if (isObj(v) && typeof v.name === 'string') map[key] = v.name;
      }
    } catch (e2) {}
    return map;
  }
  function collectFrom(root, metaMap, out) {
    if (!root) return out;
    if (arr(root).length) {
      for (var i = 0; i < root.length; i++) {
        var c = toCard(root[i], '', metaMap);
        if (c) out.push(c);
      }
      return out;
    }
    if (isObj(root)) {
      for (var g in root) {
        var v = root[g];
        if (arr(v).length) {
          var gname = (metaMap && metaMap[g]) || g;
          for (var j = 0; j < v.length; j++) {
            var cc = toCard(v[j], gname, metaMap);
            if (cc) out.push(cc);
          }
        } else if (isObj(v) && arr(v.items)) {
          for (var k2 = 0; k2 < v.items.length; k2++) {
            var c3 = toCard(v.items[k2], (metaMap && metaMap[g]) || g, metaMap);
            if (c3) out.push(c3);
          }
        }
      }
    }
    return out;
  }

  /* جمع عميق: بيفهم مجموعات جوه مجموعات وكروت جوه sections[].cards */
  function collectDeep(node, groupName, metaMap, out, depth) {
    if (!node || (depth || 0) > 4) return out;
    if (arr(node).length) {
      for (var i = 0; i < node.length; i++) collectDeep(node[i], groupName, metaMap, out, (depth || 0) + 1);
      return out;
    }
    if (!isObj(node)) return out;
    var name = '';
    if (typeof node.name === 'string' && node.name.length > 1) name = node.name;
    else if (typeof node.title === 'string' && node.title.length > 1) name = node.title;
    else if (node.id != null && metaMap && typeof metaMap[String(node.id)] === 'string') name = metaMap[String(node.id)];
    var here = name || groupName || '';
    if (arr(node.sections).length) {
      for (var s = 0; s < node.sections.length; s++) collectDeep(node.sections[s], here, metaMap, out, (depth || 0) + 1);
      return out;
    }
    if (arr(node.cards).length) {
      for (var c = 0; c < node.cards.length; c++) {
        var card = toCard(node.cards[c], here, metaMap);
        if (card) out.push(card);
      }
      return out;
    }
    if (arr(node.items).length || arr(node.list).length) {
      var sub = arr(node.items).length ? node.items : node.list;
      for (var k = 0; k < sub.length; k++) collectDeep(sub[k], here, metaMap, out, (depth || 0) + 1);
      return out;
    }
    var one = toCard(node, here, metaMap);
    if (one) out.push(one);
    return out;
  }

  function dedupe(list) {
    var out = [], seen = {};
    list.forEach(function (c) {
      var k = norm(c.title).slice(0, 46) + '|' + norm(c.body).slice(0, 30);
      if (seen[k]) return; seen[k] = 1; out.push(c);
    });
    return out;
  }


  /* ================= حزمة محتوى الألعاب المدمجة =================
     ملف واحد فيه كل عنصر: [نص, الإجابة, القسم, المصدر, ترتيب].
     بيتحمّل أول ما تفتح الألعاب بس (مش مع إقلاع التطبيق). */
  var BUNDLE = null, BUNDLE_TRIED = false, BUNDLE_WAIT = [];
  function bundleURL() { return W.NOOR_GAMES_CONTENT_URL || 'chunks/games_content.js'; }
  function bundleCards() {
    if (!BUNDLE) BUNDLE = arr(W.NOOR_GAMES_CONTENT);
    return BUNDLE.map(function (r) {
      return { title: String(r[1] || ''), body: String(r[0] || ''), group: String(r[2] || ''),
               source: String(r[3] || ''), order: Number(r[4]) || 0, bundled: 1 };
    }).filter(function (c) { return c.title && c.body && c.group; });
  }
  function ensureBundle(cb) {
    if (arr(W.NOOR_GAMES_CONTENT).length) { if (cb) cb(true); return; }
    if (typeof cb === 'function') BUNDLE_WAIT.push(cb);
    if (BUNDLE_TRIED) return;
    BUNDLE_TRIED = true;
    var done = false;
    function fire(ok) {
      if (done) return; done = true;
      var list = BUNDLE_WAIT; BUNDLE_WAIT = [];
      list.forEach(function (f) { try { f(ok); } catch (e) {} });
    }
    try {
      var sc = D.createElement('script');
      sc.src = bundleURL();
      sc.onload = sc.onerror = function () { if (sc.parentNode) sc.parentNode.removeChild(sc); CACHE = {}; fire(arr(W.NOOR_GAMES_CONTENT).length > 0); };
      (D.head || D.documentElement).appendChild(sc);
    } catch (e) { fire(false); }
    setTimeout(function () { fire(arr(W.NOOR_GAMES_CONTENT).length > 0); }, 8000);
  }

  /* ---------- المصادر ---------- */
  function readCards() {
    return cached('read', function () {
      var meta = sectionMap(), out = [];
      collectDeep(W.G_READ, '', meta, out, 0);
      if (!out.length) collectFrom(W.G_READ, meta, out);
      return dedupe(out);
    });
  }
  function hadithCards() {
    return cached('had', function () {
      var meta = sectionMap(), out = [];
      collectFrom(W.__HAD, meta, out);
      if (!out.length && isObj(W.__HAD)) collectFrom(W.__HAD.list || W.__HAD.items, meta, out);
      /* __HAD_N ممكن يكون عدد أو مصفوفة أسماء كتب */
      if (!out.length && arr(W.__HAD_N)) collectFrom(W.__HAD_N, meta, out);
      return dedupe(out);
    });
  }
  function allCards() { return cached('all', function () { return dedupe(readCards().concat(hadithCards(), bundleCards())); }); }
  function timeline() { return cached('tl', function () { return orderedGroup(/سيرة|زمن|تاريخ|غزو|هجرة/); }); }
  function seerah() { return cached('sr', function () { return orderedGroup(/سيرة|غزو|هجرة/); }); }
  function extras() { return cached('ex', function () { return hadithCards(); }); }
  function orderedGroup(re) {
    var all = allCards(), by = {}, best = '', bestN = 0, names = [];
    all.forEach(function (c) { if (!c.group) return; if (!by[c.group]) { by[c.group] = []; names.push(c.group); } by[c.group].push(c); });
    names.forEach(function (g) { if (by[g].length > bestN) { bestN = by[g].length; best = g; } });
    var matched = names.filter(function (g) { return re.test(g); })
      .sort(function (a, b) { return by[b].length - by[a].length; });
    var pickG = matched.length ? matched : (best ? [best] : []);
    var out = [];
    pickG.forEach(function (g) { out = out.concat(by[g]); });
    out.sort(function (a, b) { return (a.order || 0) - (b.order || 0); });
    return out;
  }
  /* بنك الأسئلة: MCQ_BANK الجاهز اللي buildBank() بتبنيه — مش الصفوف الخام */
  function bank() {
    if (arr(W.MCQ_BANK).length) return W.MCQ_BANK;
    return cached('mcqk', function () {
      var K = W.MCQ_K, out = [];
      if (!isObj(K)) return out;
      for (var kind in K) {
        var b = K[kind];
        if (!b || !arr(b.s).length || !arr(b.r).length) continue;
        var S = b.s, rows = b.r;
        for (var i = 0; i < rows.length; i++) {
          var r = rows[i];
          if (!arr(r).length) continue;
          /* المواضع بعد حشو -1: 1 سؤال · 2 جواب · 3 الغلط · 4 شرح · 6 مصدر */
          var q = S[r[1]], a = S[r[2]];
          if (typeof q !== 'string' || typeof a !== 'string' || !q || !a) {
            /* شكل ما قبل الحشو */
            q = S[r[0]]; a = S[r[1]];
          }
          if (typeof q !== 'string' || typeof a !== 'string' || !q || !a) continue;
          var wrong = [];
          var w = r[3];
          if (arr(w).length) wrong = w;
          else if (typeof w === 'number' && arr(S[w]).length) wrong = S[w];
          var ex = typeof r[4] === 'number' ? S[r[4]] : r[4];
          var src = typeof r[6] === 'number' ? S[r[6]] : r[6];
          out.push({ q: q, a: a, wrong: wrong, ex: typeof ex === 'string' ? ex : '', src: typeof src === 'string' ? src : '', topic: String(kind) });
        }
      }
      return out;
    });
  }
  function bankReady(cb) {
    if (bank().length) { cb(true); return; }
    var done = false, fire = function (ok) { if (!done) { done = true; cb(ok); } };
    try {
      if (typeof W.ensureMCQ === 'function') W.ensureMCQ(function () { fire(bank().length > 0); });
      else if (typeof W.buildBank === 'function') { W.buildBank(); fire(bank().length > 0); }
      else fire(false);
    } catch (e) { fire(bank().length > 0); }
    setTimeout(function () { fire(bank().length > 0); }, 12000);
  }
  function clean(s) {
    return String(s == null ? '' : s).replace(/\s+/g, ' ')
      .replace(/^[\u0660-\u0669\d]{1,3}\s*[-.)\u066b]\s*/, '')
      .replace(/^(س|ج|سؤال|جواب|الجواب|الإجابة)\s*[:：.\-]\s*/, '').trim();
  }
  function bankCard(c) {
    if (!isObj(c)) return null;
    var q = c.q || c.question || c.title || c.t || '';
    var a = c.answer != null ? c.answer : (c.a != null ? c.a : (c.ans != null ? c.ans : ''));
    q = clean(q); a = clean(a);
    if (!q || !a || q.length < 6 || a.length < 2) return null;
    return { q: q, a: a, ex: clean(c.explain || c.ex || c.exp || ''),
             topic: String(c.topic || c.sec || c.section || '').trim(),
             src: String(c.src || c.source || c.s || '').trim() };
  }
  function goodBank() {
    return cached('bank', function () {
      var out = [], seen = {};
      bank().forEach(function (c) {
        var b = bankCard(c);
        if (!b || b.a.length > 240) return;
        var k = norm(b.q).slice(0, 50);
        if (seen[k]) return; seen[k] = 1; out.push(b);
      });
      return out;
    });
  }
  /* أسئلة من الكروت: النص ← العنوان (تشتغل حتى لو بنك الأسئلة مش موجود) */
  function cardQA() {
    return cached('cqa', function () {
      return allCards().filter(function (c) { return c.body.length >= 60 && c.title.length >= 6; })
        .map(function (c) {
          return { q: 'النص ده عنوانه إيه؟\n' + cut(bodyFor(c), 200), a: cut(c.title, 60),
                   topic: c.group || '', src: c.source || '', fromCard: 1 };
        });
    });
  }
  function QA() {
    var b = goodBank();
    if (b.length >= 30) return b;
    var c = cardQA();
    return c.length >= 30 ? c : b.concat(c);
  }
  function people() {
    return cached('ppl', function () {
      var p = W.FT_PROPHETS, out = [];
      if (isObj(p)) for (var n in p) {
        var d = typeof p[n] === 'string' ? p[n] : (isObj(p[n]) ? (p[n].desc || p[n].body || p[n].story || '') : '');
        if (n && d && String(d).length > 40) out.push({ name: n, role: 'نبي', family: '', story: String(d), source: '' });
      }
      if (!out.length) {
        allCards().forEach(function (c) {
          if (/(عليه السلام|رضي الله عنه|رضي الله عنها|بنت|بن)/.test(c.title) && c.title.length < 40)
            out.push({ name: c.title, role: '', family: c.group || '', story: c.body, source: c.source || '' });
        });
      }
      return out;
    });
  }
  /* "المكان: ..." و"التاريخ: ..." جوه نص البطاقة */
  function fieldOf(body, label) {
    var lines = String(body || '').split('\n').map(function (l) { return l.trim(); });
    for (var i = 0; i < lines.length; i++) {
      if (lines[i].indexOf(label) === 0) {
        var v = lines[i].slice(label.length).replace(/^[:：\s]+/, '').trim();
        if (!v || /غير مذكور/.test(v)) return '';
        return cut(v.split(/[،؛.\n]/)[0].trim(), 60);
      }
    }
    return '';
  }
  function bodyFor(c) {
    var lines = String(c && c.body || '').split('\n'), out = [];
    for (var i = 0; i < lines.length; i++) {
      var l = lines[i].trim();
      if (!l) continue;
      if (/^(التاريخ|المكان)\s*[:：]/.test(l) && out.length === 0) continue;
      out.push(l);
    }
    return out.join('\n');
  }

  /* ---------- كاش ---------- */
  var CACHE = {};
  function cached(k, fn) { if (!CACHE[k]) { try { CACHE[k] = fn(); } catch (e) { CACHE[k] = []; W.__GP_ERR = (W.__GP_ERR || []); W.__GP_ERR.push(k + ': ' + (e && e.message)); } } return CACHE[k]; }
  function poolCards() { return allCards(); }
  function poolGroups() { return cached('grp', function () {
    return uniq(allCards().map(function (c) { return c.group; }).filter(Boolean)); }); }
  function poolSources() { return cached('src', function () {
    return uniq(allCards().map(function (c) { return c.source; }).filter(function (s) { return s && s.length > 4; })); }); }

  try { W.__GP_DBG = { toCard: toCard, collect: collectFrom, read: readCards, arr: arr, isObj: isObj }; } catch (e) {}
  /* تقرير المصادر: بيتنادى من NoorGamesPack.audit() */
  function audit() {
    var a = { version: VERSION };
    try { a.G_READ = arr(W.G_READ).length || (isObj(W.G_READ) ? Object.keys(W.G_READ).length : 0); } catch (e) { a.G_READ = -1; }
    try { a.__HAD = arr(W.__HAD).length || (isObj(W.__HAD) ? Object.keys(W.__HAD).length : 0); } catch (e) { a.__HAD = -1; }
    a.MCQ_BANK = bank().length;
    a.readCards = readCards().length;
    a.hadithCards = hadithCards().length;
    a.allCards = allCards().length;
    a.groups = poolGroups().length;
    a.sources = poolSources().length;
    a.bankUsable = goodBank().length;
    a.cardQA = cardQA().length;
    a.people = people().length;
    a.timeline = timeline().length;
    a.SALAH_STEPS = arr(W.SALAH_STEPS).length;
    a.ASMA = arr(W.ASMA).length;
    a.FT_PROPHETS = isObj(W.FT_PROPHETS) ? Object.keys(W.FT_PROPHETS).length : 0;
    a.byGroup = poolGroups().slice(0, 8);
    a.sample = allCards().slice(0, 2);
    return a;
  }

  /* ---------- الشكل: بيستخدم متغيرات الثيم بتاعة التطبيق، وله افتراضي آمن ---------- */
  var CSS = '' +
  '#gpRoot{position:fixed;inset:0;z-index:99995;overflow:auto;-webkit-overflow-scrolling:touch;' +
    'background:var(--bg,#04150f);color:var(--txt,#f5efe0);font:16px/1.75 system-ui,-apple-system,"Segoe UI",Tahoma,sans-serif;' +
    'padding:12px 12px calc(24px + env(safe-area-inset-bottom));box-sizing:border-box;direction:rtl}' +
  '#gpRoot *{box-sizing:border-box}' +
  '.gp-bar{display:flex;align-items:center;gap:8px;margin:0 0 10px;position:sticky;top:0;background:var(--bg,#04150f);padding:6px 0;z-index:2}' +
  '.gp-bar b{flex:1;font-size:18px;font-weight:800;color:var(--gold,#d9b45c)}' +
  '.gp-ico{background:var(--card2,#0b2f23);color:var(--txt,#f5efe0);border:1px solid var(--line,rgba(217,180,92,.34));' +
    'border-radius:12px;min-width:44px;min-height:44px;font-size:18px;cursor:pointer}' +
  '.gp-hero{background:linear-gradient(135deg,var(--card2,#0b2f23),var(--card,#07271d));border:1px solid var(--line,rgba(217,180,92,.34));' +
    'border-radius:18px;padding:14px;margin:0 0 12px}' +
  '.gp-hero h2{margin:0 0 4px;font-size:20px;color:var(--gold2,#f3d98b)}' +
  '.gp-mut{opacity:.78;font-size:14px}' +
  '.gp-card{background:var(--card,#07271d);border:1px solid var(--line,rgba(217,180,92,.34));border-radius:16px;' +
    'padding:14px;margin:10px 0;white-space:pre-wrap;font-size:17px;line-height:1.85}' +
  '.gp-opt{display:block;width:100%;text-align:start;background:var(--card2,#0b2f23);color:var(--txt,#f5efe0);' +
    'border:1px solid var(--line,rgba(217,180,92,.34));border-radius:14px;padding:13px 14px;margin:8px 0;' +
    'font:16px/1.6 inherit;min-height:48px;cursor:pointer}' +
  '.gp-opt.ok{background:#14532d;border-color:#4ade80}' +
  '.gp-opt.bad{background:#5b1a1a;border-color:#f87171}' +
  '.gp-opt:disabled{opacity:.9;cursor:default}' +
  '.gp-btn{display:inline-block;background:linear-gradient(135deg,var(--gold,#d9b45c),#8a6414);color:#101010;border:0;' +
    'border-radius:14px;padding:13px 22px;margin:8px 6px 0;font:800 16px system-ui,sans-serif;min-height:48px;cursor:pointer}' +
  '.gp-ghost{background:transparent;border:1px solid var(--gold,#d9b45c);color:var(--gold2,#f3d98b)}' +
  '.gp-prog{height:9px;background:rgba(255,255,255,.14);border-radius:99px;overflow:hidden;margin:8px 0}' +
  '.gp-prog i{display:block;height:100%;background:linear-gradient(90deg,var(--gold,#d9b45c),#25d08c);transition:width .2s}' +
  '.gp-row{display:flex;justify-content:space-between;gap:10px;font-weight:700;font-size:14px;opacity:.9}' +
  '.gp-big{font-size:30px;font-weight:800;text-align:center;margin:6px 0}' +
  '.gp-stars{font-size:28px;text-align:center;color:var(--gold,#d9b45c);letter-spacing:6px}' +
  '.gp-tile{display:flex;gap:12px;align-items:center;background:var(--card,#07271d);border:1px solid var(--line,rgba(217,180,92,.34));' +
    'border-radius:16px;padding:12px;margin:9px 0;cursor:pointer}' +
  '.gp-tile i{font-style:normal;font-size:24px;width:40px;text-align:center;color:var(--gold,#d9b45c)}' +
  '.gp-tile b{display:block;font-size:16px}' +
  '.gp-tile span{display:block;font-size:13px;opacity:.78;font-weight:400}' +
  '.gp-pair{display:flex;gap:8px}' +
  '.gp-pair>div{flex:1}' +
  '.gp-col{background:var(--card,#07271d);border:1px solid var(--line,rgba(217,180,92,.34));border-radius:12px;' +
    'padding:11px 8px;margin:6px 0;font-size:15px;text-align:center;cursor:pointer;min-height:44px}' +
  '.gp-col.sel{outline:2px solid var(--gold,#d9b45c)}' +
  '.gp-col.done{opacity:.45;text-decoration:line-through;cursor:default}' +
  '.gp-col.bad{background:#5b1a1a}' +
  '.gp-tip{font-size:13px;opacity:.72;margin:6px 0}' +
  '#gpFab{position:fixed;inset-inline-start:14px;bottom:calc(474px + env(safe-area-inset-bottom));z-index:99990;' +
    'background:linear-gradient(135deg,#b8860b,#6b4f00);color:#fff;border:0;border-radius:999px;padding:11px 18px;' +
    'font:800 15px system-ui,sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.4);cursor:pointer}';
  function style() { if (D.getElementById('gpCss')) return;
    var s = D.createElement('style'); s.id = 'gpCss'; s.textContent = CSS; (D.head || D.documentElement).appendChild(s); }

  /* ---------- شاشة ---------- */
  var openScreens = 0;
  function shell(title, backFn) {
    style();
    var ov = D.createElement('div'); ov.id = 'gpRoot';
    ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', title);
    ov.innerHTML = '<div class="gp-bar"><button class="gp-ico" id="gpBack" aria-label="رجوع">›</button>' +
      '<b id="gpTitle"></b><button class="gp-ico" id="gpX" aria-label="قفل">×</button></div><div id="gpBody"></div>';
    D.body.appendChild(ov);
    var timers = [], closed = false, alive = function () { return !closed && ov.parentNode; };
    openScreens++;
    function close() { if (closed) return; closed = true; openScreens = Math.max(0, openScreens - 1);
      for (var i = 0; i < timers.length; i++) { clearTimeout(timers[i]); clearInterval(timers[i]); }
      timers = []; if (ov.parentNode) ov.parentNode.removeChild(ov); }
    ov.querySelector('#gpX').onclick = close;
    ov.querySelector('#gpBack').onclick = function () { close(); if (backFn) backFn(); };
    var body = ov.querySelector('#gpBody');
    ov.querySelector('#gpTitle').textContent = title;
    return { ov: ov, body: body, alive: alive, close: close,
      title: function (t) { ov.querySelector('#gpTitle').textContent = t; },
      after: function (fn, ms) { var t = setTimeout(function () { if (alive()) fn(); }, ms); timers.push(t); return t; },
      every: function (fn, ms) { var t = setInterval(function () { if (!alive()) { clearInterval(t); return; } fn(); }, ms); timers.push(t); return t; } };
  }
  function el(html) { var d = D.createElement('div'); d.innerHTML = html; return d; }
  function add(host, node) { if (node) host.appendChild(node); return node; }
  function card(host, html) { var d = D.createElement('div'); d.className = 'gp-card'; d.innerHTML = html; host.appendChild(d); return d; }
  function tip(host, t) { var d = D.createElement('div'); d.className = 'gp-tip'; d.textContent = t; host.appendChild(d); return d; }
  function button(host, label, fn, ghost) {
    var b = D.createElement('button'); b.type = 'button';
    b.className = 'gp-btn' + (ghost ? ' gp-ghost' : ''); b.textContent = label; b.onclick = fn;
    host.appendChild(b); return b;
  }
  function head(host, i, total, score, extra) {
    host.innerHTML = '<div class="gp-row"><span>سؤال ' + ar(i + 1) + ' من ' + ar(total) + '</span>' +
      '<span>النقاط: ' + ar(score) + (extra ? ' · ' + extra : '') + '</span></div>' +
      '<div class="gp-prog"><i style="width:' + Math.round(i / total * 100) + '%"></i></div>';
  }
  function result(host, scr, cfg, right, total, points, maxPoints, extraHtml, replay) {
    var pct = total ? Math.round(right / total * 100) : 0;
    var g = grade(pct), best = saveBest(cfg.id, points, pct);
    host.innerHTML = '';
    card(host, '<div class="gp-stars">' + new Array(g.stars + 1).join('★') + new Array(4 - g.stars).join('☆') + '</div>' +
      '<div class="gp-big">' + esc(g.label) + '</div>' +
      '<div style="text-align:center">صح ' + ar(right) + ' من ' + ar(total) + ' (' + ar(pct) + '%)<br>' +
      'نقاطك: <b>' + ar(points) + '</b> من ' + ar(maxPoints) +
      (best ? '<br>أحسن رقم ليك في اللعبة دي ✓' : '') + (extraHtml || '') + '</div>');
    button(host, 'العب تاني', replay);
    button(host, 'كل الألعاب', function () { scr.close(); home(); }, true);
  }

  /* ---------- اختيارات بالفهرس (مفيش لبس لو نصين متطابقين) ---------- */
  function opts(host, list, onPick) {
    var bs = [];
    list.forEach(function (text, idx) {
      var b = D.createElement('button'); b.type = 'button'; b.className = 'gp-opt';
      b.textContent = text; b.onclick = function () { onPick(idx, b, bs); };
      host.appendChild(b); bs.push(b);
    });
    return bs;
  }
  function emptyState(scr, msg) {
    scr.body.innerHTML = '';
    card(scr.body, esc(msg));
    button(scr.body, 'رجوع للألعاب', function () { scr.close(); home(); }, true);
  }

  /* ---------- محرك ١: أسئلة اختيار من متعدد ---------- */
  function runQuiz(cfg) {
    var scr = shell(cfg.title, home);
    var rounds = cfg.gen();
    if (!rounds.length) { emptyState(scr, cfg.empty || 'البيانات اللي اللعبة دي بتشتغل عليها مش محمّلة في النسخة دي.'); return; }
    var i = 0, points = 0, right = 0, streak = 0, per = cfg.per || 10;
    function finish() {
      result(scr.body, scr, cfg, right, rounds.length, points, rounds.length * (per + 5), cfg.extra || '',
        function () { scr.close(); runQuiz(cfg); });
    }
    function draw() {
      if (!scr.alive()) return;
      if (i >= rounds.length) { finish(); return; }
      var r = rounds[i], host = scr.body;
      host.innerHTML = '';
      head(host, i, rounds.length, points, streak >= 3 ? 'سلسلة ×' + ar(streak) : '');
      if (cfg.intro && i === 0) tip(host, cfg.intro);
      card(host, r.q);
      var fb = D.createElement('div'), done = false;
      opts(host, r.opts, function (idx, btn, bs) {
        if (done) return; done = true;
        var ok = idx === r.ans;
        if (ok) { right++; streak++; points += per + (streak >= 3 ? 5 : 0); } else { streak = 0; }
        bs.forEach(function (b, k) { b.disabled = true; if (k === r.ans) b.className += ' ok'; else if (k === idx) b.className += ' bad'; });
        if (!ok) { try { rememberWrong(stripTags(r.q).slice(0, 160), r.opts[r.ans], ''); } catch (e) {} }
        fb.innerHTML = '<div class="gp-card">' + (ok ? 'صح ✓' : 'غلط ✘') +
          (r.ex ? '<div class="gp-mut" style="margin-top:6px">' + r.ex + '</div>' : '') + '</div>';
        host.appendChild(fb);
        button(host, i + 1 >= rounds.length ? 'النتيجة' : 'اللي بعده', function () { i++; draw(); });
      });
    }
    draw();
  }

  /* ---------- محرك ٢: ترتيب بالضغط ---------- */
  function runOrder(cfg) {
    var scr = shell(cfg.title, home);
    var games = cfg.gen();
    if (!games.length) { emptyState(scr, cfg.empty || 'محتاج ٤ أحداث على الأقل من مجموعة واحدة، والبيانات مش كفاية.'); return; }
    var gi = 0, points = 0, mistakes = 0, picked = 0, totalPicked = 0;
    function draw() {
      if (!scr.alive()) return;
      if (gi >= games.length) { finish(); return; }
      var g = games[gi], host = scr.body;
      host.innerHTML = '';
      head(host, gi, games.length, points, 'غلطات: ' + ar(mistakes));
      tip(host, cfg.intro);
      card(host, '<b>' + esc(g.title) + '</b>');
      g.shuffled.forEach(function (item) {
        var done = item.pos < picked;
        var b = D.createElement('button'); b.type = 'button';
        b.className = 'gp-opt' + (done ? ' ok' : '');
        b.disabled = done;
        b.textContent = (done ? ar(item.pos + 1) + '. ' : '') + cut(item.text, 110);
        b.onclick = function () {
          if (item.pos === picked) { picked++; points += 10; }
          else { mistakes++; points = Math.max(0, points - 3); b.className += ' bad';
                 var self = b; setTimeout(function () { if (scr.alive()) draw(); }, 420); return; }
          if (picked >= g.seq.length) { gi++; picked = 0; totalPicked += g.seq.length; draw(); }
          else draw();
        };
        host.appendChild(b);
      });
    }
    function finish() {
      var pct = totalPicked ? Math.max(0, Math.round((totalPicked - mistakes) / totalPicked * 100)) : 0;
      var g = grade(pct), isBest = saveBest(cfg.id, points, pct);
      var host = scr.body; host.innerHTML = '';
      card(host, '<div class="gp-stars">' + new Array(g.stars + 1).join('★') + new Array(4 - g.stars).join('☆') + '</div>' +
        '<div class="gp-big">' + esc(g.label) + '</div>' +
        '<div style="text-align:center">رتّبت ' + ar(totalPicked) + ' حدث · غلطات: ' + ar(mistakes) +
        '<br>نقاطك: <b>' + ar(points) + '</b>' + (isBest ? '<br>أحسن رقم ليك في اللعبة دي ✓' : '') + '</div>');
      button(host, 'العب تاني', function () { scr.close(); runOrder(cfg); });
      button(host, 'كل الألعاب', function () { scr.close(); home(); }, true);
    }
    draw();
  }

  /* ---------- محرك ٣: توصيل عمودين ---------- */
  function runMatch(cfg) {
    var scr = shell(cfg.title, home);
    var pairs = cfg.gen();
    if (pairs.length < 4) { emptyState(scr, cfg.empty || 'محتاج ٤ أزواج على الأقل، والبيانات مش كفاية.'); return; }
    var left = shuffle(pairs.map(function (p, i) { return { t: p.a, i: i }; }));
    var right = shuffle(pairs.map(function (p, i) { return { t: p.b, i: i }; }));
    var matched = 0, points = 0, mistakes = 0, sel = null;
    function draw() {
      if (!scr.alive()) return;
      var host = scr.body; host.innerHTML = '';
      host.innerHTML = '<div class="gp-row"><span>وصّلت ' + ar(matched) + ' من ' + ar(pairs.length) + '</span>' +
        '<span>النقاط: ' + ar(points) + ' · غلطات: ' + ar(mistakes) + '</span></div>' +
        '<div class="gp-prog"><i style="width:' + Math.round(matched / pairs.length * 100) + '%"></i></div>';
      tip(host, cfg.intro);
      var wrap = D.createElement('div'); wrap.className = 'gp-pair'; host.appendChild(wrap);
      var cl = D.createElement('div'), cr = D.createElement('div');
      wrap.appendChild(cl); wrap.appendChild(cr);
      left.forEach(function (it) {
        var b = D.createElement('div');
        b.className = 'gp-col' + (it.done ? ' done' : '') + (sel && sel.side === 'l' && sel.i === it.i ? ' sel' : '');
        b.textContent = cut(it.t, 60);
        b.onclick = function () { if (it.done) return; sel = { side: 'l', i: it.i }; draw(); };
        cl.appendChild(b);
      });
      right.forEach(function (it) {
        var b = D.createElement('div');
        b.className = 'gp-col' + (it.done ? ' done' : '');
        b.textContent = cut(it.t, 60);
        b.onclick = function () {
          if (it.done || !sel) { if (!sel) tip(host, 'اختار من الشمال الأول.'); return; }
          if (sel.i === it.i) {
            matched++; points += 10;
            left.forEach(function (x) { if (x.i === sel.i) x.done = 1; });
            right.forEach(function (x) { if (x.i === sel.i) x.done = 1; });
            sel = null;
            if (matched >= pairs.length) finish(); else draw();
          } else {
            mistakes++; points = Math.max(0, points - 2); sel = null; draw();
          }
        };
        cr.appendChild(b);
      });
      if (sel) tip(host, 'دلوقتي اختار اللي يقابلها من اليمين.');
    }
    function finish() {
      var pct = Math.max(0, Math.round((pairs.length - mistakes) / pairs.length * 100));
      var g = grade(pct), isBest = saveBest(cfg.id, points, pct);
      var host = scr.body; host.innerHTML = '';
      card(host, '<div class="gp-stars">' + new Array(g.stars + 1).join('★') + new Array(4 - g.stars).join('☆') + '</div>' +
        '<div class="gp-big">' + esc(g.label) + '</div>' +
        '<div style="text-align:center">وصّلت ' + ar(pairs.length) + ' · غلطات: ' + ar(mistakes) +
        '<br>نقاطك: <b>' + ar(points) + '</b>' + (isBest ? '<br>أحسن رقم ليك ✓' : '') + '</div>');
      button(host, 'العب تاني', function () { scr.close(); runMatch(cfg); });
      button(host, 'كل الألعاب', function () { scr.close(); home(); }, true);
    }
    draw();
  }

  /* ---------- كاش للمحتوى (مفيش إعادة بناء في كل جولة) ---------- */
  var CACHE = {};
  function cached(k, fn) { if (!CACHE[k]) { try { CACHE[k] = fn(); } catch (e) { CACHE[k] = []; } } return CACHE[k]; }
  function poolCards() { return cached('cards', function () { return allCards(); }); }
  function poolGroups() { return cached('groups', function () {
    return uniq(poolCards().map(function (c) { return c.group; }).filter(Boolean)); }); }
  function poolSources() { return cached('sources', function () {
    return uniq(poolCards().map(function (c) { return c.source; }).filter(function (s) { return s && s.length > 4; })); }); }


  /* لو مصدر لعبة مش متاح بشكل كافي، بنلف على بديل شغال — عشان اللعبة
     ما تقفش أبداً وهي فيها كروت. الترتيب: مجموعات ← مصادر ← نص/عنوان. */
  function altGroups() {
    var s = poolSources();
    if (s.length >= 6) {
      var bySrc = {}, out = [];
      poolCards().forEach(function (c) { if (c.source) (bySrc[c.source] = bySrc[c.source] || []).push(c); });
      var names = Object.keys(bySrc).filter(function (k) { return bySrc[k].length >= 3; });
      if (names.length >= 5) {
        names.forEach(function (k) {
          var list = bySrc[k], c = list[0];
          var others = sample(names.filter(function (x) { return x !== k; }), 3);
          if (others.length < 3 || !c) return;
          var opts4 = shuffle([k].concat(others)).map(function (x) { return cut(x, 58); });
          out.push({ q: '<b>النص ده مصدره إيه؟</b><div style="margin-top:8px">' + esc(cut(bodyFor(c), 190)) + '</div>',
            opts: opts4, ans: opts4.indexOf(cut(k, 58)), ex: 'المصدر: <b>' + esc(k) + '</b>' });
        });
        if (out.length >= 4) return out;
      }
    }
    return [];
  }

  /* ---------- ١) صنّفها صح ---------- */
  function gGroups() {
    var pool = poolCards().filter(function (c) { return c.group; });
    var groups = poolGroups();
    if (pool.length < 40 || groups.length < 5) { var alt = altGroups(); if (alt.length) return alt; return gTitle(); }
    var seen = {}, rounds = [];
    sample(pool, 60).forEach(function (c) {
      if (rounds.length >= 8 || seen[norm(c.title)]) return; seen[norm(c.title)] = 1;
      var others = sample(groups.filter(function (g) { return g !== c.group; }), 3);
      if (others.length < 3) return;
      var list = shuffle([c.group].concat(others));
      rounds.push({ q: '<b>الحدث ده تابع لأنهي مجموعة؟</b><div style="margin-top:8px">' + esc(cut(c.title, 90)) +
          '</div><div class="gp-mut" style="margin-top:6px">' + esc(cut(bodyFor(c), 190)) + '</div>',
        opts: list.map(function (g) { return cut(g, 58); }), ans: list.indexOf(c.group),
        ex: 'المجموعة: <b>' + esc(c.group) + '</b>' + (c.source ? '<br>المصدر: ' + esc(cut(c.source, 70)) : '') });
    });
    return rounds;
  }

  /* ---------- ٢) قبل ولا بعد؟ ---------- */
  function gBefore() {
    var sets = [timeline(), seerah(), orderedGroup(/./)].filter(function (s) { return s && s.length >= 12; });
    if (!sets.length) return [];
    var rounds = [], tries = 0;
    while (rounds.length < 10 && tries++ < 300) {
      var set = sets[rounds.length % sets.length];
      var i = Math.floor(Math.random() * (set.length - 3));
      var j = i + 1 + Math.floor(Math.random() * Math.min(4, set.length - i - 1));
      var a = set[i], b = set[j];
      if (!a || !b || norm(a.title) === norm(b.title)) continue;
      var list = Math.random() < 0.5 ? [a.title, b.title] : [b.title, a.title];
      list = list.map(function (t) { return cut(t, 100); });
      rounds.push({ q: '<b>أنهي الاتنين حصل الأول؟</b><div class="gp-mut" style="margin-top:6px">الترتيب من بيانات التطبيق نفسها، من أول حاجة لآخر حاجة.</div>',
        opts: list, ans: list.indexOf(cut(a.title, 100)),
        ex: 'الأول: <b>' + esc(cut(a.title, 90)) + '</b><br>وبعده: ' + esc(cut(b.title, 90)) });
    }
    return rounds;
  }

  /* ---------- ٣) المصدر الصح ---------- */
  function gSource() {
    var pool = poolCards().filter(function (c) { return c.source && c.source.length > 4; });
    var sources = poolSources();
    if (pool.length < 40 || sources.length < 6) { var alt = altGroups(); if (alt.length) return alt; return gTitle(); }
    var seen = {}, rounds = [];
    sample(pool, 60).forEach(function (c) {
      if (rounds.length >= 8 || seen[norm(c.body).slice(0, 40)]) return;
      seen[norm(c.body).slice(0, 40)] = 1;
      var others = sample(sources.filter(function (s) { return norm(s) !== norm(c.source); }), 3);
      if (others.length < 3) return;
      var list = shuffle([c.source].concat(others)).map(function (s) { return cut(s, 70); });
      rounds.push({ q: '<b>النص ده مصدره إيه؟</b><div style="margin-top:8px">' + esc(cut(bodyFor(c), 230)) + '</div>',
        opts: list, ans: list.indexOf(cut(c.source, 70)),
        ex: 'العنوان: ' + esc(c.title) + '<br>المصدر: <b>' + esc(cut(c.source, 90)) + '</b>' });
    });
    return rounds;
  }

  /* ---------- ٤) سؤال مقلوب ---------- */
  function gReverse() {
    var b = goodBank().filter(function (c) { return c.a.length <= 90; });
    var rounds = [], seen = {};
    if (b.length >= 40) {
      sample(b, 60).forEach(function (c) {
        if (rounds.length >= 6 || seen[norm(c.a)]) return; seen[norm(c.a)] = 1;
        var others = sample(b.filter(function (x) { return norm(x.q) !== norm(c.q) && x.a.length <= 120; }), 2);
        if (others.length < 2) return;
        var list = shuffle([c.q].concat(others.map(function (x) { return x.q; }))).map(function (q) { return cut(q, 130); });
        rounds.push({ q: '<b>الإجابة دي بتجاوب على أنهي سؤال؟</b><div class="gp-card" style="margin-top:8px">' + esc(cut(c.a, 120)) + '</div>',
          opts: list, ans: list.indexOf(cut(c.q, 130)),
          ex: 'السؤال: ' + esc(cut(c.q, 120)) + (c.src ? '<br>المصدر: ' + esc(cut(c.src, 70)) : '') });
      });
      if (rounds.length) return rounds;
    }
    /* بديل على الكروت: العنوان ظاهر، وتختار النص بتاعه */
    var pool = poolCards().filter(function (c) { return c.body.length >= 80; });
    if (pool.length < 40) { var alt = gTitle(); if (alt.length) return alt; return []; }
    sample(pool, 60).forEach(function (c) {
      if (rounds.length >= 6 || seen[norm(c.title)]) return; seen[norm(c.title)] = 1;
      var others = sample(pool.filter(function (x) { return norm(x.body) !== norm(c.body) && norm(x.title) !== norm(c.title); }), 3)
        .map(function (x) { return cut(bodyFor(x), 110); });
      if (others.length < 3) return;
      var list = shuffle([cut(bodyFor(c), 110)].concat(others));
      rounds.push({ q: '<b>العنوان ده لنص إيه؟</b><div class="gp-card" style="margin-top:8px">' + esc(cut(c.title, 80)) + '</div>',
        opts: list, ans: list.indexOf(cut(bodyFor(c), 110)),
        ex: 'العنوان: <b>' + esc(c.title) + '</b>' + (c.source ? '<br>المصدر: ' + esc(cut(c.source, 60)) : '') });
    });
    return rounds;
  }

  /* ---------- ٥) مين الشخص؟ ---------- */
  function gPerson() {
    var p = cached('people3', function () {
      var list = [];
      /* ١) الأنبياء من FT_PROPHETS */
      people().forEach(function (x) { if (x.story && x.story.length > 60) list.push(x); });
      /* ٢) الأشخاص من عناوين الكروت: «فلان بن فلان» / «رضي الله عنه» / «عليه السلام» */
      poolCards().forEach(function (c) {
        if (c.title.length > 44 || c.body.length < 80) return;
        if (!/(عليه السلام|رضي الله عنه|رضي الله عنها|بنت |بن |ابن )/.test(c.title)) return;
        var nm = String(c.title).replace(/\s*[(（].*$/, '').replace(/\s*—.*$/, '').trim();
        if (nm.length < 4 || nm.length > 40) return;
        list.push({ name: nm, role: '', family: c.group || '', story: c.body, source: c.source || '' });
      });
      var seen = {}, out = [];
      list.forEach(function (x) {
        if (seen[norm(x.name)]) return; seen[norm(x.name)] = 1;
        var clue = maskName(x.story, x.name);
        if (norm(clue).indexOf(norm(x.name)) >= 0) return;   /* الاسم لسه ظاهر = ما ينفعش سؤال */
        out.push(x);
      });
      return out;
    });
    if (p.length < 6) { var alt = gTitle(); if (alt.length) return alt; return []; }
    var rounds = [], seen = {};
    sample(p, 60).forEach(function (x) {
      if (rounds.length >= 8 || seen[x.name]) return; seen[x.name] = 1;
      var sameFam = p.filter(function (y) { return y.name !== x.name && y.family && y.family === x.family; });
      var wrong = sample(sameFam, 2);
      if (wrong.length < 2) wrong = wrong.concat(sample(p.filter(function (y) { return y.name !== x.name; }), 2 - wrong.length));
      if (wrong.length < 2) return;
      var names = shuffle([x.name].concat(wrong.map(function (y) { return y.name; })));
      rounds.push({ q: '<b>مين الشخص ده؟</b><div class="gp-mut" style="margin-top:6px">الاسم ممسوح من النص.</div>' +
          '<div style="margin-top:8px">' + esc(cut(maskName(x.story, x.name), 240)) + '</div>',
        opts: names, ans: names.indexOf(x.name),
        ex: '<b>' + esc(x.name) + '</b>' + (x.role ? ' — ' + esc(x.role) : '') + (x.family ? '<br>' + esc(cut(x.family, 60)) : '') +
            (x.source ? '<br>المصدر: ' + esc(cut(x.source, 70)) : '') });
    });
    return rounds;
  }

  /* ---------- ٦) فين حصل؟ ---------- */
  function gPlace() {
    var pool = cached('places', function () {
      return poolCards().map(function (c) { return { c: c, place: fieldOf(c.body, 'المكان') }; })
        .filter(function (x) { return x.place && x.place.length > 2; });
    });
    var places = uniq(pool.map(function (x) { return x.place; }));
    if (pool.length < 20 || places.length < 5) return gGroups();
    var rounds = [], seen = {};
    sample(pool, 60).forEach(function (x) {
      if (rounds.length >= 8 || seen[norm(x.c.title)]) return; seen[norm(x.c.title)] = 1;
      var others = sample(places.filter(function (p) { return norm(p) !== norm(x.place); }), 3);
      if (others.length < 3) return;
      var list = shuffle([x.place].concat(others)).map(function (p) { return cut(p, 40); });
      rounds.push({ q: '<b>الحدث ده حصل فين؟</b><div style="margin-top:8px">' + esc(cut(x.c.title, 90)) +
          '</div><div class="gp-mut" style="margin-top:6px">' + esc(cut(bodyFor(x.c), 170)) + '</div>',
        opts: list, ans: list.indexOf(cut(x.place, 40)),
        ex: 'المكان المذكور: <b>' + esc(x.place) + '</b>' });
    });
    return rounds;
  }

  /* ---------- ٧) طابِق الشخص بعيلته ---------- */
  function gMatch() {
    var p = cached('people', function () { return people(); }).filter(function (x) { return x.family; });
    if (p.length < 8) {
      /* بديل: عنوان ↔ مصدر، أو نص ↔ عنوان */
      var pool = poolCards().filter(function (c) { return c.source && c.source.length > 5; });
      var pairs = [], usedT = {}, usedS = {};
      sample(pool, 80).forEach(function (c) {
        if (pairs.length >= 6) return;
        var t = norm(c.title).slice(0, 18), s = norm(c.source).slice(0, 18);
        if (usedT[t] || usedS[s]) return;
        usedT[t] = 1; usedS[s] = 1;
        pairs.push({ a: cut(c.title, 44), b: cut(c.source, 44) });
      });
      if (pairs.length >= 4) return pairs;
      var p2 = poolCards().filter(function (c) { return c.body.length > 70; }), pairs2 = [], u2 = {};
      sample(p2, 80).forEach(function (c) {
        if (pairs2.length >= 6) return;
        var t2 = norm(c.title).slice(0, 18);
        if (u2[t2]) return; u2[t2] = 1;
        pairs2.push({ a: cut(c.body, 46), b: cut(c.title, 40) });
      });
      return pairs2;
    }
    var usedFam = {}, usedName = {}, pairs = [];
    sample(p, 60).forEach(function (x) {
      if (pairs.length >= 6 || usedName[x.name] || usedFam[norm(x.family)]) return;
      usedName[x.name] = 1; usedFam[norm(x.family)] = 1;
      pairs.push({ a: x.name, b: x.family });
    });
    return pairs;
  }

  /* ---------- ٨) الكلمة الشاذة ---------- */
  function gOdd() {
    var pool = poolCards().filter(function (c) { return c.group; });
    var byGroup = {}, groups = [];
    pool.forEach(function (c) { if (!byGroup[c.group]) { byGroup[c.group] = []; groups.push(c.group); } byGroup[c.group].push(c); });
    groups = groups.filter(function (g) { return byGroup[g].length >= 5; });
    if (groups.length < 3) return [];
    var rounds = [];
    sample(groups, 12).forEach(function (g) {
      if (rounds.length >= 8) return;
      var mine = sample(byGroup[g], 4);
      var otherGroup = sample(groups.filter(function (x) { return x !== g; }), 1)[0];
      var intruder = sample(byGroup[otherGroup], 1)[0];
      if (mine.length < 4 || !intruder) return;
      var list = shuffle(mine.map(function (c) { return cut(c.title, 70); }).concat([cut(intruder.title, 70)]));
      rounds.push({ q: '<b>واحدة من دول مش من نفس المجموعة — اختارها.</b><div class="gp-mut" style="margin-top:6px">التلاتة التانيين من مجموعة واحدة.</div>',
        opts: list, ans: list.indexOf(cut(intruder.title, 70)),
        ex: 'الشاذة من مجموعة <b>' + esc(otherGroup) + '</b>، والباقي من <b>' + esc(g) + '</b>.' });
    });
    return rounds;
  }

  /* ---------- ٩) رتّب الحدث ---------- */
  function gOrder() {
    var pool = poolCards().filter(function (c) { return c.group; });
    var byGroup = {}, groups = [];
    pool.forEach(function (c) { if (!byGroup[c.group]) { byGroup[c.group] = []; groups.push(c.group); } byGroup[c.group].push(c); });
    var ok = groups.filter(function (g) { return byGroup[g].length >= 5; });
    if (!ok.length) return [];
    var games = [];
    sample(ok, 8).forEach(function (g) {
      if (games.length >= 4) return;
      var list = byGroup[g];
      var start = Math.floor(Math.random() * Math.max(1, list.length - 4));
      var seq = list.slice(start, start + 4).map(function (c, i) { return { text: c.title, pos: i }; });
      if (seq.length < 4) return;
      games.push({ title: 'رتّب ٤ أحداث من: ' + cut(g, 50), seq: seq, shuffled: shuffle(seq) });
    });
    return games;
  }

  /* ---------- ١٠) سلّم النور: ٥ مراحل، كل مرحلة أصعب، والفتح بيتحفظ ---------- */
  var LADDER = [
    { n: 1, name: 'المرحلة ١ — سؤال قصير', max: 40 },
    { n: 2, name: 'المرحلة ٢ — سؤال متوسط', max: 70 },
    { n: 3, name: 'المرحلة ٣ — سؤال أطول', max: 110 },
    { n: 4, name: 'المرحلة ٤ — سؤال طويل', max: 160 },
    { n: 5, name: 'المرحلة ٥ — سؤال طويل جدًا', max: 9999 }
  ];
  /* إجابات قصيرة وواضحة بس: الاختيارات في السلّم لازم تكون كلمة أو جملة قصيرة */
  function shortPool() {
    return QA().filter(function (c) {
      var a = c.a;
      if (a.length < 2 || a.length > 46) return false;
      if (/\n/.test(a)) return false;
      if (/^(المناسبة|التاريخ|المكان|الشكل|الشغلانة|المعنى|الدليل|المصدر|الملاحظة)\s*[:：]/.test(a)) return false;
      return true;
    });
  }
  /* مش هنحط اختيارين شبه بعض: الإجابة الصح مش هتتكرر بصيغة تانية */
  function distinct(na, other) {
    var nb = norm(other);
    if (!nb || nb === na) return false;
    if (na.length >= 10 && (nb.indexOf(na.slice(0, 10)) >= 0 || na.indexOf(nb.slice(0, 10)) >= 0)) return false;
    return true;
  }
  function ladderPool(stage) {
    var b = shortPool(), all = QA();
    if (b.length < 12) b = all;
    var prev = stage === 1 ? 0 : LADDER[stage - 2].max;
    var out = b.filter(function (c) { return c.q.length > prev && c.q.length <= LADDER[stage - 1].max; });
    return out.length >= 4 ? out : b;
  }
  function runLadder() {
    var scr = shell('سلّم النور', home);
    function render() {
      if (!scr.alive()) return;
      var s = store(), unlocked = Math.max(1, Math.min(5, Number(s.ladder.stage) || 1));
      var host = scr.body; host.innerHTML = '';
      card(host, '<b>٥ مراحل ورا بعض، وكل مرحلة ٤ أسئلة من بنك التطبيق.</b>' +
        '<div class="gp-mut" style="margin-top:6px">تجاوب ٣ صح من ٤ تفتح المرحلة اللي بعدها. الفتح محفوظ على الجهاز.</div>' +
        (s.ladder.best ? '<div class="gp-mut" style="margin-top:6px">أحسن مجموع: ' + ar(s.ladder.best) + '</div>' : ''));
      LADDER.forEach(function (lv) {
        var locked = lv.n > unlocked;
        var t = D.createElement('div');
        t.className = 'gp-tile';
        t.innerHTML = '<i>' + (locked ? '✕' : '✓') + '</i><div><b>' + esc(lv.name) + '</b>' +
          '<span>' + (locked ? 'مقفولة — خلّص اللي قبلها' : 'افتحها والعب') + '</span></div>';
        if (!locked) t.onclick = function () { play(lv.n); };
        host.appendChild(t);
      });
      if (!QA().length) tip(host, 'بنك الأسئلة لسه بيتحمّل — استنى شوية وافتح الشاشة تاني.');
      button(host, 'كل الألعاب', function () { scr.close(); home(); }, true);
    }
    function play(stage) {
      var rounds = sample(ladderPool(stage), 4);
      if (!rounds.length) { emptyState(scr, 'بنك الأسئلة مش محمّل في النسخة دي.'); return; }
      var i = 0, right = 0, points = 0;
      function draw() {
        if (!scr.alive()) return;
        if (i >= rounds.length) { finish(); return; }
        var c = rounds[i], host = scr.body; host.innerHTML = '';
        head(host, i, rounds.length, points, 'المرحلة ' + ar(stage));
        card(host, '<b>' + esc(c.q) + '</b>');
        var na = norm(c.a);
        /* الأفضل: اختيارات من نفس الموضوع، وبعدها من أي موضوع */
        var sameTopic = c.topic ? shortPool().filter(function (x) {
          return x.topic && x.topic === c.topic && distinct(na, x.a); }) : [];
        var wrongPool = sameTopic.length >= 3 ? sameTopic : shortPool().filter(function (x) { return distinct(na, x.a); });
        if (wrongPool.length < 3) wrongPool = QA().filter(function (x) { return distinct(na, x.a); });
        var wrongs = sample(wrongPool, 3).map(function (x) { return cut(x.a, 58); });
        if (wrongs.length < 3) { i++; draw(); return; }
        var list = shuffle([cut(c.a, 58)].concat(wrongs));
        var fb = D.createElement('div'), done = false;
        opts(host, list, function (idx, btn, bs) {
          if (done) return; done = true;
          var ok = idx === list.indexOf(cut(c.a, 58));
          if (ok) { right++; points += 10; }
          bs.forEach(function (b, k) { b.disabled = true; if (k === idx && ok) b.className += ' ok'; else if (k === idx) b.className += ' bad'; });
          fb.innerHTML = '<div class="gp-card">' + (ok ? 'صح ✓' : 'غلط ✘ — الصح: ' + esc(cut(c.a, 90))) +
            (c.src ? '<div class="gp-mut" style="margin-top:6px">المصدر: ' + esc(cut(c.src, 70)) + '</div>' : '') + '</div>';
          host.appendChild(fb);
          button(host, i + 1 >= rounds.length ? 'النتيجة' : 'اللي بعده', function () { i++; draw(); });
        });
      }
      function finish() {
        var s = store(), passed = right >= 3;
        s.ladder.best = Math.max(Number(s.ladder.best) || 0, points);
        if (passed && stage + 1 > s.ladder.stage) s.ladder.stage = Math.min(5, stage + 1);
        jset(KEY, s);
        var host = scr.body; host.innerHTML = '';
        card(host, '<div class="gp-big">' + (passed ? 'عدّيت المرحلة ✓' : 'قرّبت') + '</div>' +
          '<div style="text-align:center">صح ' + ar(right) + ' من ' + ar(rounds.length) + ' · نقاطك: <b>' + ar(points) + '</b>' +
          (passed && stage < 5 ? '<br>المرحلة ' + ar(stage + 1) + ' اتفتحت' : '') + '</div>');
        button(host, 'المرحلة تاني', function () { play(stage); });
        button(host, 'السلّم', render, true);
      }
      draw();
    }
    if (!QA().length) {
      scr.body.innerHTML = '';
      card(scr.body, 'بيجهّز بنك الأسئلة…');
      bankReady(function (ok) { if (ok) render(); else emptyState(scr, 'بنك الأسئلة مش محمّل في النسخة دي.'); });
    } else render();
  }

  /* ---------- قايمة الألعاب ---------- */
  var GAMES = [
    { id: 'groups', cat: 'content', icon: '◈', title: 'صنّفها صح', sub: 'حدث من السيرة أو الخط الزمني، واختار مجموعته',
      run: function () { runQuiz({ id: 'groups', title: 'صنّفها صح', gen: gGroups,
        intro: 'كل حدث تابع لمجموعة في بيانات التطبيق. اختار المجموعة الصح.',
        empty: 'محتاج بطاقات السيرة والخط الزمني في النسخة دي.' }); } },
    { id: 'before', cat: 'content', icon: '⟷', title: 'قبل ولا بعد؟', sub: 'حدثين من خط الزمن، وأنهي واحد حصل الأول',
      run: function () { runQuiz({ id: 'before', title: 'قبل ولا بعد؟', gen: gBefore,
        intro: 'الترتيب من بيانات التطبيق نفسها، من أول حاجة لآخر حاجة.',
        empty: 'محتاج خط الزمن أو السيرة في النسخة دي.' }); } },
    { id: 'source', cat: 'content', icon: '❖', title: 'المصدر الصح', sub: 'نص من المحتوى، واختار مصدره',
      run: function () { runQuiz({ id: 'source', title: 'المصدر الصح', gen: gSource,
        intro: 'كل نص بمصدره في بيانات التطبيق.',
        empty: 'محتاج بطاقات فيها مصادر في النسخة دي.' }); } },
    { id: 'reverse', cat: 'quiz', icon: '↺', title: 'سؤال مقلوب', sub: 'الإجابة ظاهرة، واختار السؤال الصح',
      run: function () { runQuiz({ id: 'reverse', title: 'سؤال مقلوب', gen: gReverse,
        intro: 'ده عكس الأسئلة: بتشوف الإجابة وتختار السؤال.',
        empty: 'بنك الأسئلة مش محمّل في النسخة دي.' }); } },
    { id: 'person', cat: 'content', icon: '☺', title: 'مين الشخص؟', sub: 'قصته مكتوبة واسمه ممسوح',
      run: function () { runQuiz({ id: 'person', title: 'مين الشخص؟', gen: gPerson,
        intro: 'الاسم ممسوح من القصة، واختار صاحبه.',
        empty: 'محتاج بطاقات الأهل والشخصيات في النسخة دي.' }); } },
    { id: 'place', cat: 'content', icon: '⌖', title: 'فين حصل؟', sub: 'الحدث والمكان اللي حصل فيه',
      run: function () { runQuiz({ id: 'place', title: 'فين حصل؟', gen: gPlace,
        intro: 'المكان اللي في بيانات التطبيق بس، واللي مش مذكور بيتشال.',
        empty: 'مفيش أحداث مكتوب فيها المكان في النسخة دي.' }); } },
    { id: 'match', cat: 'memory', icon: '⇄', title: 'طابِق الشخص بعيلته', sub: 'وصل كل شخص بعيلته',
      run: function () { runMatch({ id: 'match', title: 'طابِق الشخص بعيلته', gen: gMatch,
        intro: 'اختار من الشمال وبعدين اللي يقابلها من اليمين.',
        empty: 'محتاج بطاقات عائلات في النسخة دي.' }); } },
    { id: 'odd', cat: 'content', icon: '✧', title: 'الكلمة الشاذة', sub: '٤ من مجموعة واحدة وواحدة دخيلة',
      run: function () { runQuiz({ id: 'odd', title: 'الكلمة الشاذة', gen: gOdd,
        intro: 'واحدة بس من برّه المجموعة.',
        empty: 'محتاج مجموعات فيها ٥ أحداث على الأقل.' }); } },
    { id: 'ladder', cat: 'quiz', icon: '☰', title: 'سلّم النور', sub: '٥ مراحل من الأسهل للأصعب',
      run: runLadder },
    { id: 'order', cat: 'content', icon: '⇅', title: 'رتّب الحدث', sub: '٤ أحداث من مجموعة واحدة، رتّبهم',
      run: function () { runOrder({ id: 'order', title: 'رتّب الحدث', gen: gOrder,
        intro: 'اضغط عليهم بالترتيب الصح من الأول للآخر. الصح +١٠ والغلطة −٣.',
        empty: 'محتاج مجموعة فيها ٥ أحداث على الأقل.' }); } }
  ];
  var byId = {};
  GAMES.forEach(function (g) { byId[g.id] = g; });


  /* ================= الدفعة ٢: ١٠ ألعاب كمان ================= */

  /* ---------- محرك ٤: سرعة بمؤقت ---------- */
  function runSpeed(cfg) {
    var scr = shell(cfg.title, home);
    var rounds = cfg.gen();
    if (!rounds.length) { emptyState(scr, cfg.empty || 'البيانات مش محمّلة في النسخة دي.'); return; }
    var left = cfg.seconds || 30, right = 0, wrong = 0, i = 0, points = 0, over = false;
    function tick() {
      left--;
      var h = scr.body.querySelector('.gp-row');
      if (h) h.innerHTML = '<span>الوقت: ' + ar(Math.max(0, left)) + ' ثانية</span><span>صح: ' + ar(right) + ' · غلط: ' + ar(wrong) + '</span>';
      if (left <= 0) finish();
    }
    scr.every(tick, 1000);
    function draw() {
      if (over || !scr.alive()) return;
      if (i >= rounds.length) { finish(); return; }
      var r = rounds[i], host = scr.body;
      host.innerHTML = '<div class="gp-row"><span>الوقت: ' + ar(left) + ' ثانية</span><span>صح: ' + ar(right) + ' · غلط: ' + ar(wrong) + '</span></div>' +
        '<div class="gp-prog"><i style="width:' + Math.round(i / rounds.length * 100) + '%"></i></div>';
      card(host, r.q);
      var done = false;
      opts(host, r.opts, function (idx, btn, bs) {
        if (done || over) return; done = true;
        var ok = idx === r.ans;
        if (ok) { right++; points += 10; } else { wrong++; }
        bs.forEach(function (b, k) { b.disabled = true; if (k === r.ans) b.className += ' ok'; else if (k === idx) b.className += ' bad'; });
        i++;
        scr.after(draw, 260);
      });
    }
    function finish() {
      if (over) return; over = true;
      var pct = (right + wrong) ? Math.round(right / (right + wrong) * 100) : 0;
      var g = grade(pct), isBest = saveBest(cfg.id, points, pct);
      var host = scr.body; host.innerHTML = '';
      card(host, '<div class="gp-stars">' + new Array(g.stars + 1).join('★') + new Array(4 - g.stars).join('☆') + '</div>' +
        '<div class="gp-big">' + esc(g.label) + '</div>' +
        '<div style="text-align:center">' + ar(right) + ' صح و' + ar(wrong) + ' غلط في ' + ar(cfg.seconds || 30) + ' ثانية' +
        '<br>نقاطك: <b>' + ar(points) + '</b>' + (isBest ? '<br>أحسن رقم ليك ✓' : '') + '</div>');
      button(host, 'العب تاني', function () { scr.close(); runSpeed(cfg); });
      button(host, 'كل الألعاب', function () { scr.close(); home(); }, true);
    }
    draw();
  }

  /* ---------- محرك ٥: تلميحات متدرجة ---------- */
  function runHints(cfg) {
    var scr = shell(cfg.title, home);
    var rounds = cfg.gen();
    if (!rounds.length) { emptyState(scr, cfg.empty || 'البيانات مش محمّلة في النسخة دي.'); return; }
    var i = 0, points = 0, right = 0, hints = 0;
    function draw() {
      if (!scr.alive()) return;
      if (i >= rounds.length) { finish(); return; }
      var r = rounds[i], host = scr.body;
      host.innerHTML = '';
      head(host, i, rounds.length, points, 'تلميحات: ' + ar(hints));
      tip(host, cfg.intro);
      var shown = Math.min(1 + hints, r.hints.length);
      var body = r.hints.slice(0, shown).join('\n… ');
      card(host, '<b>' + esc(r.q) + '</b>\n\n' + esc(body));
      var done = false, hintBtn = null;
      opts(host, r.opts, function (idx, btn, bs) {
        if (done) return; done = true;
        var ok = idx === r.ans;
        var gain = ok ? Math.max(5, 15 - hints * 5) : 0;
        if (ok) { right++; points += gain; }
        bs.forEach(function (b, k) { b.disabled = true; if (k === r.ans) b.className += ' ok'; else if (k === idx) b.className += ' bad'; });
        if (hintBtn && hintBtn.parentNode) hintBtn.parentNode.removeChild(hintBtn);
        card(host, (ok ? 'صح ✓ +' + ar(gain) : 'غلط ✘') + '<div class="gp-mut" style="margin-top:6px">' + r.ex + '</div>');
        hints = 0;
        button(host, i + 1 >= rounds.length ? 'النتيجة' : 'اللي بعده', function () { i++; draw(); });
      });
      if (shown < r.hints.length) {
        hintBtn = button(host, 'تلميح تاني (−٥ من السؤال)', function () { hints++; draw(); }, true);
      }
    }
    function finish() {
      var pct = Math.round(right / rounds.length * 100);
      var g = grade(pct), isBest = saveBest(cfg.id, points, pct);
      var host = scr.body; host.innerHTML = '';
      card(host, '<div class="gp-stars">' + new Array(g.stars + 1).join('★') + new Array(4 - g.stars).join('☆') + '</div>' +
        '<div class="gp-big">' + esc(g.label) + '</div>' +
        '<div style="text-align:center">صح ' + ar(right) + ' من ' + ar(rounds.length) +
        '<br>نقاطك: <b>' + ar(points) + '</b>' + (isBest ? '<br>أحسن رقم ليك ✓' : '') + '</div>');
      button(host, 'العب تاني', function () { scr.close(); runHints(cfg); });
      button(host, 'كل الألعاب', function () { scr.close(); home(); }, true);
    }
    draw();
  }

  /* ---------- ١١) رتّب خطوات الوضوء / الصلاة ---------- */
  function salahSteps(part) {
    var a = arr(W.SALAH_STEPS).filter(function (x) { return x && x.part === part && x.title; });
    a = a.slice().sort(function (x, y) { return (Number(x.n) || 0) - (Number(y.n) || 0); });
    return a;
  }
  function gSteps(part, n) {
    var a = salahSteps(part);
    if (a.length < 4) {
      var sec = part === 'وضوء' ? 'خطوات الوضوء' : 'خطوات الصلاة';
      a = poolCards().filter(function (c) { return c.group === sec; })
        .map(function (c) { return { n: c.order || 0, title: c.title }; })
        .sort(function (x, y) { return x.n - y.n; });
    }
    if (a.length < 4) return [];
    var take = a.slice(0, Math.min(n || 6, a.length));
    var seq = take.map(function (x, i) { return { text: String(x.title), pos: i }; });
    return [{ title: 'رتّب خطوات ' + (part === 'وضوء' ? 'الوضوء' : 'الصلاة') + ' بالترتيب', seq: seq, shuffled: shuffle(seq) }];
  }

  /* ---------- ١٣) اسم الله ومعناه ---------- */
  function gAsma() {
    var a = arr(W.ASMA).filter(function (x) { return x && x.name && x.meaning && !x.note && String(x.meaning).length > 8; });
    if (a.length < 8) { var alt = gGroups(); if (alt.length) return alt; return gTitle(); }
    var rounds = [], seen = {};
    sample(a, 60).forEach(function (x) {
      if (rounds.length >= 8 || seen[x.name]) return; seen[x.name] = 1;
      var others = sample(a.filter(function (y) { return y.name !== x.name; }), 3).map(function (y) { return y.name; });
      if (others.length < 3) return;
      var list = shuffle([x.name].concat(others));
      rounds.push({ q: '<b>المعنى ده لأي اسم من أسماء الله؟</b><div style="margin-top:8px">' + esc(cut(x.meaning, 160)) + '</div>',
        opts: list, ans: list.indexOf(x.name),
        ex: '<b>' + esc(x.name) + '</b>' + (x.explain ? '<br>' + esc(cut(x.explain, 120)) : '') });
    });
    return rounds;
  }

  /* ---------- ١٤) مين النبي؟ بالتلميحات ---------- */
  function gProphetsHints() {
    var p = W.FT_PROPHETS || {}, names = Object.keys(p).filter(function (n) { return p[n] && String(p[n]).length > 60; });
    if (names.length < 6) { var alt = gPerson(); if (alt.length) return alt; return gTitle(); }
    var rounds = [], seen = {};
    sample(names, 40).forEach(function (n) {
      if (rounds.length >= 6 || seen[n]) return; seen[n] = 1;
      var desc = String(p[n]).split(n).join('……');
      var parts = [], size = Math.ceil(desc.length / 3);
      for (var k = 0; k < 3; k++) { var s = desc.slice(k * size, (k + 1) * size).trim(); if (s) parts.push(s); }
      if (parts.length < 2) return;
      var others = sample(names.filter(function (x) { return x !== n; }), 3);
      if (others.length < 3) return;
      var list = shuffle([n].concat(others));
      rounds.push({ q: 'مين النبي ده؟', hints: parts, opts: list, ans: list.indexOf(n),
        ex: '<b>' + esc(n) + ' عليه السلام</b><br>' + esc(cut(String(p[n]), 180)) });
    });
    return rounds;
  }

  /* ---------- ١٥) رتّب الخلفاء ---------- */
  function gCaliphs() {
    var all = timeline().concat(seerah());
    var re = /أبو بكر|أبي بكر|عمر بن الخطاب|عثمان بن عفان|علي بن أبي طالب|خلافة/;
    var hits = [];
    all.forEach(function (c, i) { if (re.test(c.title)) hits.push({ c: c, i: i }); });
    if (hits.length < 4) { var og = gOrder(); if (og.length) return og; return []; }
    var seq = hits.slice(0, 6).map(function (x, k) { return { text: x.c.title, pos: k }; });
    return [{ title: 'رتّب الخلفاء من الأول لآخر واحد', seq: seq, shuffled: shuffle(seq) }];
  }

  /* ---------- ١٦) طابِق الذكر ببابه ---------- */
  function gAdhkarMatch() {
    /* النص ↔ عنوانه: بيشتغل على أي كروت في التطبيق (أذكار أو غيرها) */
    var pool = poolCards().filter(function (c) { return c.body.length >= 70 && c.title.length >= 6; });
    if (pool.length < 12) return [];
    var pairs = [], usedT = {}, usedB = {};
    sample(pool, 80).forEach(function (c) {
      if (pairs.length >= 6) return;
      var t = norm(c.title).slice(0, 20), b = norm(c.body).slice(0, 20);
      if (usedT[t] || usedB[b]) return;
      usedT[t] = 1; usedB[b] = 1;
      pairs.push({ a: cut(c.body, 52), b: cut(c.title, 40) });
    });
    return pairs;
  }

  /* ---------- ١٧) كمّل العنوان ---------- */
  function gTitle() {
    var pool = poolCards().filter(function (c) { return c.title.length >= 8 && c.body.length >= 80; });
    if (pool.length < 40) return [];
    var rounds = [], seen = {};
    sample(pool, 60).forEach(function (c) {
      if (rounds.length >= 8 || seen[norm(c.body).slice(0, 30)]) return;
      seen[norm(c.body).slice(0, 30)] = 1;
      var same = pool.filter(function (x) { return x.title !== c.title && (!c.group || x.group === c.group); });
      var others = sample(same.length >= 3 ? same : pool.filter(function (x) { return x.title !== c.title; }), 3)
        .map(function (x) { return cut(x.title, 70); });
      if (others.length < 3) return;
      var list = shuffle([cut(c.title, 70)].concat(others));
      rounds.push({ q: '<b>النص ده عنوانه إيه؟</b><div style="margin-top:8px">' + esc(cut(bodyFor(c), 220)) + '</div>',
        opts: list, ans: list.indexOf(cut(c.title, 70)),
        ex: 'العنوان: <b>' + esc(c.title) + '</b>' + (c.source ? '<br>المصدر: ' + esc(cut(c.source, 60)) : '') });
    });
    return rounds;
  }

  /* ---------- ١٨) الكلمة المفقودة ---------- */
  var STOP = ('من في على إلى عن أن إن ما لا لم لن هو هي هم كان كانت هذا هذه ذلك التي الذي مع أو ثم قد كل بعض غير بين عند حتى كما لكن يا أنا أنت نحن').split(' ');
  function gMissing() {
    var pool = poolCards().filter(function (c) {
      if (c.body.length < 100) return false;
      if (/سبب النزول|السورة\s*[:：]|الآيات\s*[:：]|الراوي\s*[:：]|الدرجة\s*[:：]/.test(c.body.slice(0, 120))) return false;
      return true;
    });
    if (pool.length < 40) return [];
    var rounds = [], seen = {};
    sample(pool, 80).forEach(function (c) {
      if (rounds.length >= 8 || seen[norm(c.body).slice(0, 30)]) return;
      var words = String(bodyFor(c)).replace(/[«»﴿﴾()"']/g, ' ').split(/\s+/).filter(function (w) { return w.length >= 5 && STOP.indexOf(w) < 0; });
      if (!words.length) return;
      var word = words[Math.floor(words.length / 3)];
      var idx = c.body.indexOf(word);
      if (idx < 0 || c.body.indexOf(word, idx + 1) >= 0) return;
      seen[norm(c.body).slice(0, 30)] = 1;
      var wrongs = [];
      sample(pool, 30).forEach(function (x) {
        if (wrongs.length >= 3 || x === c) return;
        var ws = String(x.body).split(/\s+/).filter(function (w) { return w.length >= 5 && STOP.indexOf(w) < 0 && w !== word && wrongs.indexOf(w) < 0; });
        if (ws.length) wrongs.push(ws[Math.floor(Math.random() * ws.length)]);
      });
      if (wrongs.length < 3) return;
      var src = bodyFor(c) || c.body;
      var idx2 = src.indexOf(word);
      if (idx2 < 0) return;
      var blank = src.slice(0, idx2) + '⬜⬜' + src.slice(idx2 + word.length);
      var list = shuffle([word].concat(wrongs));
      rounds.push({ q: '<b>الكلمة المفقودة إيه؟</b><div style="margin-top:8px">' + esc(cut(blank, 230)) + '</div>',
        opts: list, ans: list.indexOf(word),
        ex: 'الكلمة: <b>' + esc(word) + '</b><br>العنوان: ' + esc(cut(c.title, 70)) });
    });
    return rounds;
  }

  /* ---------- ١٩) ٣٠ ثانية على المجموعات ---------- */
  function gSpeed() {
    var g = gGroups();
    if (g.length >= 8) return sample(g, 40).length ? sample(g, 40) : g;
    return sample(gTitle(), 40);
  }

  /* ---------- ٢٠) جمع النور: خلطة من كل حاجة ---------- */
  function gMixed() {
    var out = [];
    out = out.concat(sample(gGroups(), 3), sample(gPlace(), 3), sample(gSource(), 2), sample(gPerson(), 2));
    if (out.length < 6) out = out.concat(sample(gTitle(), 8), sample(gOdd(), 4));
    return shuffle(out);
  }

  var GAMES2 = [
    { id: 'steps-wudu', cat: 'content', icon: '◔', title: 'رتّب الوضوء', sub: 'خطوات الوضوء بالترتيب الصح',
      run: function () { runOrder({ id: 'steps-wudu', title: 'رتّب الوضوء', gen: function () { return gSteps('وضوء', 6); },
        intro: 'اضغط الخطوات بالترتيب. الصح +١٠ والغلطة −٣.',
        empty: 'خطوات الوضوء مش محمّلة في النسخة دي.' }); } },
    { id: 'steps-salah', cat: 'content', icon: '◕', title: 'رتّب الصلاة', sub: 'خطوات الصلاة بالترتيب الصح',
      run: function () { runOrder({ id: 'steps-salah', title: 'رتّب الصلاة', gen: function () { return gSteps('صلاة', 6); },
        intro: 'اضغط الخطوات بالترتيب. الصح +١٠ والغلطة −٣.',
        empty: 'خطوات الصلاة مش محمّلة في النسخة دي.' }); } },
    { id: 'asma', cat: 'content', icon: '✿', title: 'اسم الله ومعناه', sub: 'المعنى، وتختار الاسم',
      run: function () { runQuiz({ id: 'asma', title: 'اسم الله ومعناه', gen: gAsma,
        intro: 'من قاموس أسماء الله في التطبيق.', empty: 'قاموس الأسماء مش محمّل في النسخة دي.' }); } },
    { id: 'prophets-hints', cat: 'content', icon: '؟', title: 'مين النبي؟ بالتلميحات', sub: 'تلميح ورا تلميح، وكل تلميح بينقص من النقاط',
      run: function () { runHints({ id: 'prophets-hints', title: 'مين النبي؟ بالتلميحات', gen: gProphetsHints,
        intro: 'التلميح الأول بـ١٥ نقطة، وكل تلميح كمان بيقلل ٥.', empty: 'بطاقات الأنبياء مش محمّلة في النسخة دي.' }); } },
    { id: 'caliphs', cat: 'content', icon: '♛', title: 'رتّب الخلفاء', sub: 'من الأول لآخر واحد',
      run: function () { runOrder({ id: 'caliphs', title: 'رتّب الخلفاء', gen: gCaliphs,
        intro: 'الترتيب من خط الزمن في التطبيق.', empty: 'محتاج أحداث الخلافة في النسخة دي.' }); } },
    { id: 'adhkar-match', cat: 'memory', icon: '⌘', title: 'طابِق النص بعنوانه', sub: 'وصل كل نص بعنوانه الصح',
      run: function () { runMatch({ id: 'adhkar-match', title: 'طابِق النص بعنوانه', gen: gAdhkarMatch,
        intro: 'اختار النص من الشمال وبعدين عنوانه من اليمين.', empty: 'محتاج نصوص في النسخة دي.' }); } },
    { id: 'title', cat: 'content', icon: '❐', title: 'كمّل العنوان', sub: 'النص مكتوب، وتختار عنوانه',
      run: function () { runQuiz({ id: 'title', title: 'كمّل العنوان', gen: gTitle,
        intro: 'العنوان الصح موجود في بيانات التطبيق.', empty: 'محتاج بطاقات بعناوين في النسخة دي.' }); } },
    { id: 'missing', cat: 'content', icon: '▩', title: 'الكلمة المفقودة', sub: 'كلمة ناقصة من النص، اختارها',
      run: function () { runQuiz({ id: 'missing', title: 'الكلمة المفقودة', gen: gMissing,
        intro: 'الكلمة الممسوحة من نفس النص، والاختيارات من نصوص تانية.', empty: 'محتاج نصوص طويلة في النسخة دي.' }); } },
    { id: 'speed', cat: 'quiz', icon: '⚡', title: '٣٠ ثانية', sub: 'أكبر عدد صح في نص دقيقة',
      run: function () { runSpeed({ id: 'speed', title: '٣٠ ثانية', seconds: 30, gen: gSpeed,
        empty: 'محتاج بطاقات مجموعات في النسخة دي.' }); } },
    { id: 'mixed', cat: 'quiz', icon: '✦', title: 'جمع النور', sub: '١٠ أسئلة من كل الألعاب',
      run: function () { runQuiz({ id: 'mixed', title: 'جمع النور', gen: gMixed,
        intro: 'خلطة من صنّفها صح وفين حصل والمصدر الصح ومين الشخص.', empty: 'محتاج محتوى التطبيق في النسخة دي.' }); } }
  ];

  /* ================= الدفعة ٣: ١٠ ألعاب كمان ================= */

  /* ---------- محرك ٦: ذاكرة (شبكة تقليب) ---------- */
  function runMemory(cfg) {
    var scr = shell(cfg.title, home);
    var pairs = cfg.gen();
    if (pairs.length < 4) { emptyState(scr, cfg.empty || 'البيانات مش محمّلة في النسخة دي.'); return; }
    var deck = [];
    pairs.forEach(function (p, i) {
      deck.push({ t: p.a, k: i, side: 1 });
      deck.push({ t: p.b, k: i, side: 2 });
    });
    deck = shuffle(deck);
    var open = [], matched = {}, done = 0, moves = 0, points = 0;
    function draw() {
      if (!scr.alive()) return;
      var host = scr.body; host.innerHTML = '';
      host.innerHTML = '<div class="gp-row"><span>لقي ' + ar(done) + ' من ' + ar(pairs.length) + '</span>' +
        '<span>النقاط: ' + ar(points) + ' · محاولات: ' + ar(moves) + '</span></div>' +
        '<div class="gp-prog"><i style="width:' + Math.round(done / pairs.length * 100) + '%"></i></div>';
      tip(host, cfg.intro);
      var grid = D.createElement('div');
      grid.style.cssText = 'display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:8px';
      deck.forEach(function (c, idx) {
        var b = D.createElement('div');
        var isOpen = matched[c.k] || open.indexOf(idx) >= 0;
        b.className = 'gp-col' + (matched[c.k] ? ' done' : '') + (open.indexOf(idx) >= 0 ? ' sel' : '');
        b.style.minHeight = '70px';
        b.textContent = isOpen ? cut(c.t, 42) : '؟';
        b.onclick = function () {
          if (matched[c.k] || open.indexOf(idx) >= 0 || open.length >= 2) return;
          open.push(idx);
          if (open.length === 2) {
            moves++;
            var a = deck[open[0]], z = deck[open[1]];
            if (a.k === z.k && a.side !== z.side) { matched[a.k] = 1; done++; points += 12; open = []; if (done >= pairs.length) { finish(); return; } draw(); }
            else { points = Math.max(0, points - 2); draw(); scr.after(function () { open = []; draw(); }, 650); }
          } else draw();
        };
        grid.appendChild(b);
      });
      host.appendChild(grid);
    }
    function finish() {
      var pct = Math.max(0, Math.min(100, Math.round(pairs.length * 12 / Math.max(12, moves * 6) * 100)));
      var g = grade(pct), isBest = saveBest(cfg.id, points, pct);
      var host = scr.body; host.innerHTML = '';
      card(host, '<div class="gp-stars">' + new Array(g.stars + 1).join('★') + new Array(4 - g.stars).join('☆') + '</div>' +
        '<div class="gp-big">خلصت ✓</div>' +
        '<div style="text-align:center">' + ar(pairs.length) + ' أزواج في ' + ar(moves) + ' محاولة' +
        '<br>نقاطك: <b>' + ar(points) + '</b>' + (isBest ? '<br>أحسن رقم ليك ✓' : '') + '</div>');
      button(host, 'العب تاني', function () { scr.close(); runMemory(cfg); });
      button(host, 'كل الألعاب', function () { scr.close(); home(); }, true);
    }
    draw();
  }

  /* ---------- محرك ٧: سلسلة بلا غلطة ---------- */
  function runStreak(cfg) {
    var scr = shell(cfg.title, home);
    var pool = cfg.gen();
    if (pool.length < 20) { emptyState(scr, cfg.empty || 'الأسئلة مش محمّلة في النسخة دي.'); return; }
    var i = 0, streak = 0, best = 0, points = 0, target = cfg.target || 0;
    function draw() {
      if (!scr.alive()) return;
      if (i >= pool.length) { pool = shuffle(pool); i = 0; }
      var r = pool[i], host = scr.body;
      host.innerHTML = '<div class="gp-row"><span>سلسلة: ' + ar(streak) + (target ? ' / ' + ar(target) : '') + '</span>' +
        '<span>أطول سلسلة: ' + ar(best) + ' · النقاط: ' + ar(points) + '</span></div>' +
        '<div class="gp-prog"><i style="width:' + (target ? Math.min(100, Math.round(streak / target * 100)) : Math.min(100, streak * 10)) + '%"></i></div>';
      tip(host, cfg.intro);
      card(host, r.q);
      var done = false;
      opts(host, r.opts, function (idx, btn, bs) {
        if (done) return; done = true;
        var ok = idx === r.ans;
        bs.forEach(function (b, k) { b.disabled = true; if (k === r.ans) b.className += ' ok'; else if (k === idx) b.className += ' bad'; });
        if (ok) { streak++; points += 10 + Math.min(20, streak * 2); best = Math.max(best, streak); }
        else { streak = 0; }
        if (r.ex) card(host, '<div class="gp-mut">' + r.ex + '</div>');
        if (target && streak >= target) { finish(true); return; }
        button(host, ok ? 'اللي بعده' : 'كمّل', function () { i++; draw(); });
      });
    }
    function finish(win) {
      var pct = target ? Math.min(100, Math.round(streak / target * 100)) : Math.min(100, best * 10);
      var g = grade(pct), isBest = saveBest(cfg.id, points, pct);
      var host = scr.body; host.innerHTML = '';
      card(host, '<div class="gp-stars">' + new Array(g.stars + 1).join('★') + new Array(4 - g.stars).join('☆') + '</div>' +
        '<div class="gp-big">' + (win ? 'كمّلت السلسلة ✓' : 'خلصت') + '</div>' +
        '<div style="text-align:center">أطول سلسلة: ' + ar(best) + '<br>نقاطك: <b>' + ar(points) + '</b>' +
        (isBest ? '<br>أحسن رقم ليك ✓' : '') + '</div>');
      button(host, 'العب تاني', function () { scr.close(); runStreak(cfg); });
      button(host, 'كل الألعاب', function () { scr.close(); home(); }, true);
    }
    draw();
  }

  /* ---------- ٢١) ذاكرة العنوان والمصدر ---------- */
  function gMemSource() {
    var pool = poolCards().filter(function (c) { return c.source && c.source.length > 6; });
    if (pool.length < 20) return gMemGroup();
    var pairs = [], used = {};
    sample(pool, 80).forEach(function (c) {
      if (pairs.length >= 6) return;
      var k = norm(c.title).slice(0, 20);
      if (used[k]) return; used[k] = 1;
      pairs.push({ a: cut(c.title, 40), b: cut(c.source, 40) });
    });
    return pairs;
  }

  /* ---------- ٢٢) سلسلة بلا غلطة ---------- */
  function gStreak() {
    var b = QA();
    if (b.length < 40) return [];
    return sample(b, 40).map(function (c) {
      var wrongs = sample(b.filter(function (x) { return norm(x.a) !== norm(c.a) && x.a.length <= 60; }), 3).map(function (x) { return cut(x.a, 58); });
      if (wrongs.length < 3) return null;
      var list = shuffle([cut(c.a, 58)].concat(wrongs));
      return { q: '<b>' + esc(c.q) + '</b>', opts: list, ans: list.indexOf(cut(c.a, 58)),
               ex: 'الصح: <b>' + esc(cut(c.a, 80)) + '</b>' + (c.src ? ' · ' + esc(cut(c.src, 50)) : '') };
    }).filter(Boolean);
  }

  /* ---------- ٢٣) مين في المجموعة؟ (عكس صنّفها صح) ---------- */
  function gInside() {
    var pool = poolCards().filter(function (c) { return c.group; });
    var byGroup = {};
    pool.forEach(function (c) { (byGroup[c.group] = byGroup[c.group] || []).push(c); });
    var groups = Object.keys(byGroup).filter(function (g) { return byGroup[g].length >= 2; });
    if (groups.length < 5) { var alt = gGroups(); if (alt.length) return alt; return gTitle(); }
    var rounds = [];
    sample(groups, 30).forEach(function (g) {
      if (rounds.length >= 8) return;
      var mine = sample(byGroup[g], 1)[0];
      var others = [];
      sample(groups.filter(function (x) { return x !== g; }), 6).forEach(function (og) {
        if (others.length < 3) others.push(sample(byGroup[og], 1)[0]);
      });
      if (others.length < 3) return;
      var list = shuffle([cut(mine.title, 70)].concat(others.map(function (c) { return cut(c.title, 70); })));
      rounds.push({ q: '<b>أنهي واحد من المجموعة دي؟</b><div class="gp-mut" style="margin-top:6px">' + esc(cut(g, 70)) + '</div>',
        opts: list, ans: list.indexOf(cut(mine.title, 70)), ex: 'الصح من <b>' + esc(cut(g, 60)) + '</b>.' });
    });
    return rounds;
  }

  /* ---------- ٢٤) الأقرب زمنيًا ---------- */
  function gNearest() {
    var set = timeline();
    if (set.length < 40) set = seerah();
    if (set.length < 40) set = orderedGroup(/./);
    if (set.length < 20) { var alt = gTitle(); if (alt.length) return alt; return []; }
    var rounds = [];
    for (var k = 0; k < 60 && rounds.length < 10; k++) {
      var i = 2 + Math.floor(Math.random() * (set.length - 8));
      var base = set[i], near = set[i + 1 + Math.floor(Math.random() * 3)];
      var far = set[Math.min(set.length - 1, i + 8 + Math.floor(Math.random() * 6))];
      if (!base || !near || !far || norm(base.title) === norm(far.title)) continue;
      var list = shuffle([cut(near.title, 80), cut(far.title, 80)]);
      rounds.push({ q: '<b>أنهي واحد أقرب للحدث ده في الترتيب؟</b><div class="gp-card" style="margin-top:8px">' + esc(cut(base.title, 90)) + '</div>',
        opts: list, ans: list.indexOf(cut(near.title, 80)),
        ex: 'الأقرب: ' + esc(cut(near.title, 80)) + '<br>الأبعد: ' + esc(cut(far.title, 80)) });
    }
    return rounds;
  }

  /* ---------- ٢٥) أول حدث في المجموعة ---------- */
  function gFirstInGroup() {
    var pool = poolCards().filter(function (c) { return c.group; });
    var byGroup = {}, order = [];
    pool.forEach(function (c) { if (!byGroup[c.group]) { byGroup[c.group] = []; order.push(c.group); } byGroup[c.group].push(c); });
    var ok = order.filter(function (g) { return byGroup[g].length >= 4; });
    if (ok.length < 5) { var alt = gOrder(); if (alt.length) return alt; return gTitle(); }
    var rounds = [];
    sample(ok, 40).forEach(function (g) {
      if (rounds.length >= 10) return;
      var list4 = byGroup[g];
      var first = list4[0];
      var others = sample(list4.slice(1), 3);
      if (others.length < 3) return;
      var opts4 = shuffle([cut(first.title, 70)].concat(others.map(function (c) { return cut(c.title, 70); })));
      rounds.push({ q: '<b>إيه أول حدث في المجموعة دي؟</b><div class="gp-mut" style="margin-top:6px">' + esc(cut(g, 70)) + '</div>',
        opts: opts4, ans: opts4.indexOf(cut(first.title, 70)),
        ex: 'الأول: <b>' + esc(cut(first.title, 80)) + '</b>' });
    });
    return rounds;
  }

  /* ---------- ٢٦) عجلة المواضيع ---------- */
  function gTopics() {
    var b = QA().filter(function (c) { return c.topic; });
    var byTopic = {};
    b.forEach(function (c) { (byTopic[c.topic] = byTopic[c.topic] || []).push(c); });
    var topics = Object.keys(byTopic).filter(function (t) { return byTopic[t].length >= 6; });
    return topics;
  }
  function runWheel() {
    var scr = shell('عجلة المواضيع', home);
    var topics = gTopics();
    if (!topics.length) { emptyState(scr, 'بنك الأسئلة مش محمّل في النسخة دي.'); return; }
    var host = scr.body;
    card(host, '<b>اختار موضوع، وهنجيب ٦ أسئلة منه.</b><div class="gp-mut" style="margin-top:6px">كل موضوع من بنك التطبيق.</div>');
    sample(topics, 12).forEach(function (t) {
      var n = gTopics().length;
      var c = D.createElement('div'); c.className = 'gp-tile';
      c.innerHTML = '<i>◉</i><div><b>' + esc(cut(t, 60)) + '</b><span>اضغط للعب</span></div>';
      c.onclick = function () {
        scr.close();
        var b = QA().filter(function (x) { return x.topic === t; });
        runQuiz({ id: 'wheel', title: 'عجلة المواضيع', gen: function () {
          return sample(b, 6).map(function (x) {
            var wrongs = sample(b.filter(function (y) { return norm(y.a) !== norm(x.a) && y.a.length <= 60; }), 3).map(function (y) { return cut(y.a, 58); });
            if (wrongs.length < 3) return null;
            var list = shuffle([cut(x.a, 58)].concat(wrongs));
            return { q: '<b>' + esc(x.q) + '</b>', opts: list, ans: list.indexOf(cut(x.a, 58)), ex: 'الصح: ' + esc(cut(x.a, 80)) };
          }).filter(Boolean);
        }, intro: 'الموضوع: ' + cut(t, 50), empty: 'مفيش أسئلة كفاية في الموضوع ده.' });
      };
      host.appendChild(c);
    });
  }

  /* ---------- ٢٧) مراجعة أخطائي ---------- */
  function wrongStore() { var s = store(); if (!arr(s.wrong).length) s.wrong = []; return s; }
  function rememberWrong(q, a, src) {
    var s = wrongStore(), k = norm(q).slice(0, 40);
    var hit = s.wrong.filter(function (x) { return norm(x.q).slice(0, 40) === k; })[0];
    if (hit) { hit.n = (hit.n || 1) + 1; } else { s.wrong.push({ q: q, a: a, src: src || '', n: 1 }); }
    if (s.wrong.length > 120) s.wrong = s.wrong.slice(s.wrong.length - 120);
    jset(KEY, s);
  }
  function runWrong() {
    var scr = shell('مراجعة أخطائي', home);
    var s = wrongStore();
    var list = arr(s.wrong).filter(function (x) { return x && x.q && x.a; });
    var host = scr.body;
    if (!list.length) {
      card(host, '<b>لسه مفيش أخطاء مسجّلة.</b><div class="gp-mut" style="margin-top:6px">خمس أسئلة سريعة، وأي غلطة فيها بتتسجّل هنا وترجع تراجعها بعدين.</div>');
      button(host, 'مراجعة سريعة (٥ أسئلة)', function () {
        scr.close();
        var pool = sample(QA(), 5).map(function (c) {
          var wrongs = sample(QA().filter(function (x) { return norm(x.a) !== norm(c.a) && x.a.length <= 60; }), 3).map(function (x) { return cut(x.a, 58); });
          if (wrongs.length < 3) return null;
          var o = shuffle([cut(c.a, 58)].concat(wrongs));
          return { q: '<b>' + esc(c.q) + '</b>', opts: o, ans: o.indexOf(cut(c.a, 58)), ex: 'الصح: ' + esc(cut(c.a, 80)) };
        }).filter(Boolean);
        if (!pool.length) { home(); return; }
        runQuiz({ id: 'wrong', title: 'مراجعة أخطائي', gen: function () { return pool; },
          intro: 'أي غلطة هنا بتتسجّل وترجع تراجعها.', empty: 'مفيش أسئلة.' });
      });
      button(host, 'كل الألعاب', function () { scr.close(); home(); }, true);
      return;
    }
    card(host, '<b>' + ar(list.length) + ' سؤال غلطت فيهم قبل كده.</b><div class="gp-mut" style="margin-top:6px">لو جاوبت صح، السؤال بيتشال من القايمة.</div>');
    button(host, 'ابدأ المراجعة', function () {
      scr.close();
      var rounds = sample(list, Math.min(10, list.length)).map(function (x) {
        var others = sample(list.filter(function (y) { return norm(y.a) !== norm(x.a); }), 3).map(function (y) { return cut(y.a, 58); });
        var all = others.concat(sample(QA().filter(function (y) { return norm(y.a) !== norm(x.a) && y.a.length <= 60; }), 3 - others.length).map(function (y) { return cut(y.a, 58); }));
        if (all.length < 3) return null;
        var o = shuffle([cut(x.a, 58)].concat(all));
        return { q: '<b>' + esc(x.q) + '</b>', opts: o, ans: o.indexOf(cut(x.a, 58)), ex: 'الصح: ' + esc(cut(x.a, 80)), _src: x.src, _q: x.q };
      }).filter(Boolean);
      if (!rounds.length) { home(); return; }
      runQuiz({ id: 'wrong', title: 'مراجعة أخطائي', gen: function () { return rounds; },
        intro: 'دي أسئلة غلطت فيها قبل كده.', empty: 'مفيش أسئلة.' });
    });
    button(host, 'امسح السجل', function () {
      var s2 = wrongStore(); s2.wrong = []; jset(KEY, s2); scr.close(); home();
    }, true);
  }

  /* ---------- ٢٨) سؤال بنقطتين ---------- */
  function gDouble() {
    var b = QA().filter(function (c) { return c.q.length > 45 && c.a.length > 6 && c.a.length <= 80; });
    if (b.length < 20) return [];
    return sample(b, 6).map(function (c) {
      var wrongs = sample(b.filter(function (x) { return norm(x.a) !== norm(c.a); }), 3).map(function (x) { return cut(x.a, 58); });
      if (wrongs.length < 3) return null;
      var list = shuffle([cut(c.a, 58)].concat(wrongs));
      return { q: '<b>' + esc(c.q) + '</b><div class="gp-mut" style="margin-top:6px">السؤال ده بنقطتين.</div>',
        opts: list, ans: list.indexOf(cut(c.a, 58)), ex: 'الصح: <b>' + esc(cut(c.a, 90)) + '</b>' };
    }).filter(Boolean);
  }

  /* ---------- ٢٩) ذاكرة المجموعة ---------- */
  function gMemGroup() {
    var pool = poolCards().filter(function (c) { return c.group; });
    if (pool.length < 20) {
      /* بديل: نص ↔ عنوان */
      var p2 = poolCards().filter(function (c) { return c.body.length > 70; }), pr = [], u2 = {};
      sample(p2, 80).forEach(function (c) {
        if (pr.length >= 6) return;
        var k = norm(c.title).slice(0, 18);
        if (u2[k]) return; u2[k] = 1;
        pr.push({ a: cut(c.body, 44), b: cut(c.title, 40) });
      });
      return pr;
    }
    var pairs = [], used = {};
    sample(pool, 80).forEach(function (c) {
      if (pairs.length >= 6) return;
      var g = norm(c.group).slice(0, 16);
      if (used[g]) return; used[g] = 1;
      pairs.push({ a: cut(c.title, 40), b: cut(c.group, 40) });
    });
    return pairs;
  }

  /* ---------- ٣٠) تحدي ١٠ ورا بعض ---------- */
  function gTen() {
    var b = QA();
    if (b.length < 40) return [];
    return sample(b, 40).map(function (c) {
      var wrongs = sample(b.filter(function (x) { return norm(x.a) !== norm(c.a) && x.a.length <= 60; }), 3).map(function (x) { return cut(x.a, 58); });
      if (wrongs.length < 3) return null;
      var list = shuffle([cut(c.a, 58)].concat(wrongs));
      return { q: '<b>' + esc(c.q) + '</b>', opts: list, ans: list.indexOf(cut(c.a, 58)), ex: 'الصح: ' + esc(cut(c.a, 80)) };
    }).filter(Boolean);
  }

  var GAMES3 = [
    { id: 'mem-source', cat: 'memory', icon: '▦', title: 'ذاكرة العنوان والمصدر', sub: 'قلّب الكروت ووصل كل عنوان بمصدره',
      run: function () { runMemory({ id: 'mem-source', title: 'ذاكرة العنوان والمصدر', gen: gMemSource,
        intro: '٦ أزواج: عنوان ↔ مصدره.', empty: 'محتاج بطاقات فيها مصادر.' }); } },
    { id: 'mem-group', cat: 'memory', icon: '▤', title: 'ذاكرة المجموعة', sub: 'قلّب الكروت ووصل الحدث بمجموعته',
      run: function () { runMemory({ id: 'mem-group', title: 'ذاكرة المجموعة', gen: gMemGroup,
        intro: '٦ أزواج: حدث ↔ مجموعته.', empty: 'محتاج مجموعات في النسخة دي.' }); } },
    { id: 'streak', cat: 'quiz', icon: '∞', title: 'بلا غلطة', sub: 'سلسلة إجابات صح من غير غلطة واحدة',
      run: function () { runStreak({ id: 'streak', title: 'بلا غلطة', gen: gStreak,
        intro: 'أول غلطة بترجّع السلسلة صفر. النقاط بتزيد مع طول السلسلة.',
        empty: 'بنك الأسئلة مش محمّل.' }); } },
    { id: 'ten', cat: 'quiz', icon: '⑩', title: 'تحدي ١٠ ورا بعض', sub: '١٠ صح متتاليين وخلاص',
      run: function () { runStreak({ id: 'ten', title: 'تحدي ١٠ ورا بعض', gen: gTen, target: 10,
        intro: 'لازم ١٠ صح ورا بعض. أي غلطة ترجّعك للصفر.', empty: 'بنك الأسئلة مش محمّل.' }); } },
    { id: 'inside', cat: 'content', icon: '∈', title: 'مين في المجموعة؟', sub: 'المجموعة مكتوبة، واختار الحدث اللي منها',
      run: function () { runQuiz({ id: 'inside', title: 'مين في المجموعة؟', gen: gInside,
        intro: 'عكس «صنّفها صح»: المجموعة ظاهرة والحدث هو اللي تختاره.',
        empty: 'محتاج مجموعات في النسخة دي.' }); } },
    { id: 'nearest', cat: 'content', icon: '≈', title: 'الأقرب زمنيًا', sub: 'حدثين، وأنهي واحد أقرب للحدث المعروض',
      run: function () { runQuiz({ id: 'nearest', title: 'الأقرب زمنيًا', gen: gNearest,
        intro: 'الترتيب من خط الزمن في التطبيق.', empty: 'محتاج خط زمن أو سيرة.' }); } },
    { id: 'first', cat: 'content', icon: '⤒', title: 'أول حدث في المجموعة', sub: 'إيه أول حاجة حصلت في المجموعة دي',
      run: function () { runQuiz({ id: 'first', title: 'أول حدث في المجموعة', gen: gFirstInGroup,
        intro: 'الترتيب زي ما هو في بيانات التطبيق.', empty: 'محتاج مجموعات فيها ٤ أحداث.' }); } },
    { id: 'wheel', cat: 'quiz', icon: '◉', title: 'عجلة المواضيع', sub: 'تختار موضوع، و٦ أسئلة منه',
      run: runWheel },
    { id: 'wrong', cat: 'quiz', icon: '⟲', title: 'مراجعة أخطائي', sub: 'الأسئلة اللي غلطت فيها قبل كده',
      run: runWrong },
    { id: 'double', cat: 'quiz', icon: '②', title: 'سؤال بنقطتين', sub: 'أسئلة أطول بنقطتين',
      run: function () { runQuiz({ id: 'double', title: 'سؤال بنقطتين', gen: gDouble, per: 20,
        intro: 'الأسئلة الطويلة، وكل واحد بنقطتين.', empty: 'بنك الأسئلة مش محمّل.' }); } }
  ];

  /* دمج الدفعتين في قايمة واحدة */
  GAMES = GAMES.concat(GAMES2, GAMES3);
  byId = {};
  GAMES.forEach(function (g) { byId[g.id] = g; });
  /* ---------- الشاشة الرئيسية للألعاب ---------- */
  var CATS = [
    { id: 'content', name: 'من محتوى التطبيق', note: 'سيرة · خط زمني · أشخاص · أذكار · وضوء وصلاة' },
    { id: 'quiz', name: 'أسئلة ومراجعة', note: 'من بنك أسئلة التطبيق، مع مراجعة أخطائك' },
    { id: 'memory', name: 'ذاكرة وتوصيل', note: 'تقليب كروت وتوصيل أزواج' }
  ];
  function home() {
    var scr = shell('الألعاب', null);
    var host = scr.body;
    if (!arr(W.NOOR_GAMES_CONTENT).length) {
      card(host, 'بيجهّز محتوى الألعاب…');
      ensureBundle(function (ok) { scr.close(); if (ok) home(); else failed(); });
      return;
    }
    var list = availableGames();
    var done = 0, sumBest = 0;
    list.forEach(function (g) { var b = bestOf(g.id); if (b) { done++; sumBest += b.points; } });
    card(host, '<div class="gp-hero" style="margin:0"><h2>ألعاب نور الإيمان</h2>' +
      '<div class="gp-mut">' + ar(list.length) + ' لعبة أوفلاين من محتوى التطبيق نفسه: مفيش أسئلة مخترعة، ومفيش نت، ومفيش إعلانات.</div>' +
      (list.length ? '<div class="gp-mut" style="margin-top:6px">لعبت ' + ar(done) + ' من ' + ar(list.length) + ' · مجموع أحسن نتايجك: ' + ar(sumBest) + '</div>' : '') +
      '</div>');
    if (!list.length) {
      card(host, 'المحتوى لسه بيتحمّل. استنى ثانية وافتح الألعاب تاني — الألعاب اللي محتاجة مصدر لسه مش جاهز مش بتظهر.');
      button(host, 'جرّب تاني', function () { scr.close(); home(); });
      return;
    }
    CATS.forEach(function (cat) {
      var group = list.filter(function (g) { return (g.cat || 'content') === cat.id; });
      if (!group.length) return;
      var h = D.createElement('div');
      h.style.cssText = 'margin:16px 0 4px;font-weight:800;color:var(--gold2,#f3d98b);font-size:17px';
      h.textContent = cat.name + ' (' + ar(group.length) + ')';
      host.appendChild(h);
      tip(host, cat.note);
      group.forEach(function (g) {
        var b = bestOf(g.id);
        var t = D.createElement('div'); t.className = 'gp-tile'; t.setAttribute('role', 'button');
        t.innerHTML = '<i>' + g.icon + '</i><div><b>' + esc(g.title) + '</b><span>' + esc(g.sub) +
          (b ? ' · أحسن: ' + ar(b.points) + ' (' + ar(b.pct) + '%)' : ' · لسه ما لعبتش') + '</span></div>';
        t.onclick = function () { scr.close(); g.run(); };
        host.appendChild(t);
      });
    });
    tip(host, 'النقاط: الصح +١٠ (والأسئلة الطويلة +٢٠)، وسلسلة ٣ صح ورا بعض بتزود ٥. الدرجة: ٩٠٪ ممتاز، ٧٥٪ جيد جدًا، ٦٠٪ جيد. كل حاجة على الجهاز بس.');
  }

  /* ---------- التسجيل في التطبيق ---------- */

  /* أرقام لكل لعبة: كام جولة/زوج شايفاهم فعلًا — بيتنادى من NoorGamesPack.counts() */
  var PROBES = {
    groups: gGroups, before: gBefore, source: gSource, reverse: gReverse, person: gPerson,
    place: gPlace, match: gMatch, odd: gOdd, ladder: function () { return ladderPool(1); },
    order: gOrder, 'steps-wudu': function () { return gSteps('وضوء', 6); },
    'steps-salah': function () { return gSteps('صلاة', 6); },
    asma: gAsma, 'prophets-hints': gProphetsHints, caliphs: gCaliphs, 'adhkar-match': gAdhkarMatch,
    title: gTitle, missing: gMissing, speed: gSpeed, mixed: gMixed,
    'mem-source': gMemSource, 'mem-group': gMemGroup, streak: gStreak, ten: gTen,
    inside: gInside, nearest: gNearest, first: gFirstInGroup, wheel: gTopics,
    wrong: function () { return store().wrong; }, double: gDouble
  };
  function counts() {
    var o = {};
    GAMES.forEach(function (g) {
      try { o[g.id] = probeOf(g.id); } catch (e) { o[g.id] = 'ERR'; }
    });
    return o;
  }


  /* الحد الأدنى اللي تحته اللعبة مش بتظهر خالص */
  var MINS = { match: 4, 'mem-source': 4, 'mem-group': 4, 'steps-wudu': 1, 'steps-salah': 1,
    wheel: 3, ladder: 4, wrong: 0, caliphs: 1, person: 4, 'adhkar-match': 4, order: 2 };

  var WHY = {
    groups: 'G_READ (مجموعات)', before: 'G_READ (ترتيب)', source: 'G_READ (مصادر)', reverse: 'MCQ_K / G_READ',
    person: 'FT_PROPHETS / G_READ', place: 'G_READ (حقل المكان)', match: 'G_READ (مصادر أو نصوص)', odd: 'G_READ (مجموعات)',
    ladder: 'MCQ_K', order: 'G_READ (مجموعات)', 'steps-wudu': 'SALAH_STEPS', 'steps-salah': 'SALAH_STEPS',
    asma: 'ASMA', 'prophets-hints': 'FT_PROPHETS', caliphs: 'G_READ (الخلافة)', 'adhkar-match': 'G_READ (نصوص)',
    title: 'G_READ (عناوين)', missing: 'G_READ (نصوص طويلة)', speed: 'G_READ (مجموعات)', mixed: 'أكتر من مصدر',
    'mem-source': 'G_READ (مصادر)', 'mem-group': 'G_READ (مجموعات)', streak: 'MCQ_K', ten: 'MCQ_K',
    inside: 'G_READ (مجموعات)', nearest: 'G_READ (ترتيب)', first: 'G_READ (مجموعات)', wheel: 'MCQ_K (مواضيع)',
    wrong: 'سجل أخطاء اللاعب', double: 'MCQ_K'
  };

  function probeOf(id) {
    var f = PROBES[id];
    if (!f) return -1;
    try { return arr(f()).length; } catch (e) { return 0; }
  }
  /* كل لعبة بتتحقق من مصدرها وقت التشغيل */
  function availability() {
    var o = {};
    GAMES.forEach(function (g) {
      var n = probeOf(g.id), min = (g.id === 'wrong') ? 0 : (MINS[g.id] || 4);
      o[g.id] = { n: n, min: min, ok: n >= min };
    });
    return o;
  }
  function availableGames() {
    var av = availability();
    return GAMES.filter(function (g) { return av[g.id] && av[g.id].ok; });
  }
  function hiddenReport() {
    var av = availability(), out = [];
    GAMES.forEach(function (g) { if (!av[g.id].ok) out.push({ id: g.id, title: g.title, got: av[g.id].n, need: av[g.id].min, source: WHY[g.id] || '' }); });
    return out;
  }

  function failed() {
    var sc = shell('الألعاب');
    card(sc.body, 'ملف محتوى الألعاب مش موجود في النسخة دي (chunks/games_content.js). لو الملف نزل مع التحديث، اقفل وافتح التطبيق تاني.');
    button(sc.body, 'جرّب تاني', function () { sc.close(); BUNDLE_TRIED = false; home(); });
  }
  function launch(key) {
    var g = byId[key];
    if (!g) return false;
    if (!arr(W.NOOR_GAMES_CONTENT).length) { ensureBundle(function () { g.run(); }); return true; }
    g.run(); return true;
  }
  W.NoorGamesPack = { version: VERSION, open: home, launch: launch, games: GAMES, audit: audit, counts: counts, available: availableGames, hidden: hiddenReport,
    list: function () { return GAMES.map(function (g) { return { id: g.id, title: g.title, sub: g.sub }; }); } };

  function registerGames() {
    try {
      if (!arr(W.GAMES).length) return 0;
      var names = {};
      W.GAMES.forEach(function (g) { if (g && g.name) names[norm(g.name)] = 1; });
      var list = availableGames(), added = 0;
      list.forEach(function (g) {
        if (names[norm(g.title)]) return;
        W.GAMES.push({ id: 'GP_' + g.id, name: g.title, how: g.sub, key: 'gp:' + g.id, player: 'لاعب واحد' });
        added++;
      });
      return added;
    } catch (e) { return 0; }
  }
  registerGames();
  try { D.addEventListener('noor-data-ready', function () { registerGames(); }, false); } catch (e) {}
  setTimeout(function () { registerGames(); }, 4000);
  setTimeout(function () { registerGames(); }, 15000);
  try {
    if (typeof W.__FT_OPEN === 'function' && !W.__FT_OPEN.__gpWrapped) {
      var orig = W.__FT_OPEN;
      var wrapped = function (k) {
        if (String(k).indexOf('gp:') === 0) {
          var id = String(k).slice(3);
          var av = availability();
          if (av[id] && !av[id].ok) {
            /* اللعبة مش جاهزة: بنقول السبب بدل ما نفتح شاشة فاضية */
            var sc = shell('لعبة مش جاهزة');
            card(sc.body, 'اللعبة دي محتاجة محتوى من «' + esc(WHY[id] || 'التطبيق') + '» لسه مش محمّل في النسخة دي.');
            button(sc.body, 'كل الألعاب', function () { sc.close(); home(); }, true);
            return true;
          }
          launch(id); return true;
        }
        return orig.apply(this, arguments);
      };
      wrapped.__gpWrapped = 1;
      W.__FT_OPEN = wrapped;
    }
  } catch (e) {}

  function mount() {
    if (W.NOOR_GAMES_PACK_NO_FAB) return;
    if (D.getElementById('gpFab')) return;
    try { style(); } catch (e) { return; }
    var b = D.createElement('button');
    b.id = 'gpFab'; b.type = 'button'; b.textContent = 'الألعاب';
    b.setAttribute('aria-label', 'قسم الألعاب');
    b.onclick = home;
    D.body.appendChild(b);
  }
  if (D.body) mount(); else D.addEventListener('DOMContentLoaded', mount);
})();
