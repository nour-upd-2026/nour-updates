/* feat_salah.js — قسم الصلاة: صفحة لكل فريضة من الصلوات الخمس + فهرس بحث داخل القسم.
   ملف مستقل: مابيلمسش أي ملف موجود. بيتسجل في FEATURES بعد feat.js (DOMContentLoaded).
   كل حاجة بتتعرض من محتوى التطبيق نفسه (بنك المحتوى + ADHKAR)، ومع كل مسألة مصدرها.
   اللي مش موجود في المحتوى بيتقال إنه مش موجود — مفيش نص ديني أو فتوى متألفة هنا.
   التخزين كله تحت feat.salah. */
(function () {
  'use strict';
  var W = window;
  if (W.__FT_SALAH__) return;
  W.__FT_SALAH__ = 1;

  /* ================= أدوات ================= */
  var ARD = '٠١٢٣٤٥٦٧٨٩';
  function ad(s) { return String(s === undefined || s === null ? '' : s).replace(/[0-9]/g, function (c) { return ARD.charAt(+c); }); }
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function el(h) { var d = document.createElement('div'); d.innerHTML = String(h).trim(); return d.firstChild; }
  function store(k, v) {
    try {
      if (v === undefined) { var x = W.localStorage.getItem('feat.salah.' + k); return x ? JSON.parse(x) : null; }
      W.localStorage.setItem('feat.salah.' + k, JSON.stringify(v));
      return v;
    } catch (e) { return null; }
  }
  function uniq(a) { var o = {}, r = []; for (var i = 0; i < a.length; i++) { var k = a[i]; if (!o[k]) { o[k] = 1; r.push(k); } } return r; }

  /* ================= تطبيع النص العربي ================= */
  function norm(s) {
    return String(s === undefined || s === null ? '' : s)
      .replace(/[\u064B-\u0652\u0670\u06D6-\u06ED\u0640]/g, '')
      .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
      .replace(/ؤ/g, 'و').replace(/ئ/g, 'ي')
      .replace(/[«»"'؛:،.,!?؟()\[\]{}\u060C\u061B\u061F\u066B\u066C\u2010-\u2015\u2026\u00AB\u00BB\u060D]/g, ' ')
      .replace(/\s+/g, ' ').replace(/^ | $/g, '');
  }
  /* جذر خفيف: «يصلي» و«صلاة» و«الصلاة» يتقابلوا في البحث */
  function st(t) {
    t = norm(t);
    var hadAl = false;
    if (t.length > 3 && t.indexOf('ال') === 0) { t = t.slice(2); hadAl = true; }
    if (!hadAl) {
      if (t.length > 4 && 'وفبلك'.indexOf(t.charAt(0)) >= 0) t = t.slice(1);
      if (t.length > 4 && 'يتنا'.indexOf(t.charAt(0)) >= 0) t = t.slice(1);
    }
    if (t.length > 4) t = t.replace(/(ون|ين|ات|ها|هم|كم|نا|ه|ي|ا)$/, '');
    return t;
  }
  function sameWord(a, b) {
    if (!a || !b) return false;
    if (a === b) return true;
    var x = a.length > b.length ? a : b, y = a.length > b.length ? b : a;
    if (y.length < 3) return false;
    return x.indexOf(y) === 0;
  }
  var STOP = {};
  ('من في علي الي عن مع او ثم كل بعد قبل عشان علشان مش لا بس كيف ازاي ازاى هو هي هل ما ماذا ليه ليش فين امتي كده كدا عايز عاوز ممكن ينفع اعمل افعل اقول بتاع بتاعه دي ده دا يا التي الذي انه ان اذا عندي عند كان كانت فيه فيها هنا برضه بقي تاني خالص جدا ولا الا انما حاجه شي شيء دلوقتي ايه اي يعني لو انا انت احنا هم ليه').split(' ').forEach(function (w) { STOP[norm(w)] = 1; });
  function words(q) {
    var w = norm(q).split(' '), out = [];
    for (var i = 0; i < w.length; i++) {
      var x = w[i];
      if (!x) continue;
      if (STOP[x] || (x.length > 3 && 'وفب'.indexOf(x.charAt(0)) >= 0 && STOP[x.slice(1)])) continue;
      out.push(st(x));
    }
    return uniq(out.filter(function (t) { return t.length >= 3; }));
  }

  /* ================= البنك: كروت المحتوى ================= */
  var _bank = null;
  function buildBank() {
    var K = W.MCQ_K || {}, SEC = W.SECTIONS || {}, out = [];
    var PM = (W.SECMETA && W.SECMETA.p) || [], pName = {};
    PM.forEach(function (x) { pName[x[0]] = x[1]; });
    Object.keys(K).forEach(function (kind) {
      var o = K[kind]; if (!o || !o.s || !o.r) return;
      var S = o.s, sk = SEC[kind] || [], counts = [], secSet = {}, ci;
      for (ci = 0; ci < sk.length; ci += 2) { counts.push(sk[ci]); secSet[sk[ci] + ':' + sk[ci + 1]] = 1; }
      var hasSecMap = Object.keys(secSet).length > 5, secNo = -1, secLeft = 0;
      for (var i = 0; i < o.r.length; i++) {
        var r = o.r[i];
        if (secLeft <= 0) { secNo++; secLeft = counts[secNo] || 1; }
        secLeft--;
        var secP = null;
        if (hasSecMap) { var sid = sk[i * 2 + 1]; if (pName[sid]) secP = [sid, pName[sid]]; }
        out.push({ kind: kind, q: S[r[1]] || '', a: S[r[2]] || '', ex: (r[4] >= 0 ? S[r[4]] : '') || '', sec: secP, id: kind + ':' + i });
      }
    });
    return out;
  }
  function bank() {
    if (_bank) return _bank;
    var B = W.__FTBANK;
    if (B && B.length) { _bank = B; return _bank; }
    _bank = buildBank();
    return _bank;
  }

  /* نطاق القسم: كروت الصلاة والطهارة، متطبعة مرة واحدة ومحفوظة */
  var RE_SALAH = /صلا|صلو|ركع|سجد|وضو|طهار|أذان|اذان|إقام|اقام|سهو|إمام|امام|جماع|قصر|جمع|مريض|حيض|نفاس|استحاض|قضاء|فائت|نافل|وتر|تلاوه|تلاوة|شكر|قبله|قبلة|تشهد|فاتحه|فاتحة|تكبير|تسليم|غسل|تيمم|مسجد|مؤذن|خشوع/;
  var _scope = null;
  function scope() {
    if (_scope) return _scope;
    var B = bank(), out = [], seenD = {};
    for (var i = 0; i < B.length; i++) {
      var c = B[i];
      if (!c || (!c.q && !c.a)) continue;
      if (!RE_SALAH.test(c.q + ' ' + c.a + ' ' + (c.ex || ''))) continue;
      var dk = norm(c.q) + '|' + norm(c.a);
      if (seenD[dk]) continue;
      seenD[dk] = 1;
      out.push({ c: c, t: norm(c.q + ' ' + c.a + ' ' + (c.ex || '')), qt: norm(c.q) });
    }
    _scope = out;
    return _scope;
  }
  /* كروت الاختبارات وحاجات التطوير مش مسائل فقهية — بنستبعدها */
  var RE_QUIZ = /^(أكمل|من أي قصة|أي آية تدل|أي سورة|إيه بيانات|كم سورة|الآية .{0,80}رقمها|أين وردت|في أي جزء|ما نص الآية|ما معنى «|من الصحابي|في أي سنة|في أي غزوة|اذكر|رتب|ما ترتيب|[٠-٩]+[.\u066B])/;
  var RE_SPEC = /التنفيذ:|الحقول|الكود|الواجهة|البنود|حالات الحافة|الشاشة|التخزين/;
  function isMasala(c) {
    if (RE_QUIZ.test(String(c.q || ''))) return false;
    if (RE_SPEC.test(String(c.a || ''))) return false;
    return true;
  }

  /* ================= الصلوات الخمس ================= */
  var QIRA = ['ماذا تقول قبل الفاتحة', 'ماذا تقرأ بعد الفاتحة', 'ماذا تقرأ في الركعة الثانية', 'قراءة الفاتحة', 'ما يُقرأ في الصلاة'];
  var ADH = ['دعاء الاستفتاح', 'التشهد', 'الصلاة على النبي بعد التشهد'];
  var PRAYERS = [
    { key: 'fajr', name: 'الفجر', rakat: 'ركعتان', time: 'الفجر — من طلوع الفجر الصادق' },
    { key: 'dhuhr', name: 'الظهر', rakat: 'أربع ركعات', time: 'الظهر — من زوال الشمس' },
    { key: 'asr', name: 'العصر', rakat: 'أربع ركعات', time: 'العصر — من نهاية وقت الظهر' },
    { key: 'maghrib', name: 'المغرب', rakat: 'ثلاث ركعات', time: 'المغرب — من غروب الشمس' },
    { key: 'isha', name: 'العشاء', rakat: 'أربع ركعات', time: 'العشاء — من مغيب الشفق الأحمر' }
  ];
  var SUNAN_NOTE = 'محتوى التطبيق مافيهوش بطاقة بتفصّل سنة قبلية أو بعدية للصلاة دي لوحدها، فاللي فوق هو كلام الرواتب والحديث.';

  function suraName(n) {
    var sn = W.SURA_NAMES || [];
    return (sn && sn[n - 1]) ? ('سورة ' + sn[n - 1]) : '';
  }
  function vref(t) {
    if (typeof t !== 'string' || t.charAt(0) !== '@') return t;
    var m = /^@(\d+):(\d+)$/.exec(t);
    if (!m) return t;
    var nm = suraName(+m[1]);
    return nm ? (nm + ' — الآية ' + ad(m[2])) : t;
  }
  /* نفصل «المصدر:» من نص الإجابة لو المصدر مكتوب جوه الإجابة */
  function splitSrc(c) {
    /* حماية: ممكن توصل بطاقة فاضية (null) من pickOne لو مفيش مطابقة في المحتوى. */
    if (!c) return { q: '', a: '', src: '' };
    var a = vref(String(c.a || '')), src = String(c.ex || '');
    if (!src) {
      var i = a.indexOf('المصدر:');
      if (i > 0) { src = a.slice(i).replace(/\s+$/, ''); a = a.slice(0, i).replace(/[\s،.]+$/, ''); }
    }
    return { q: String(c.q || ''), a: a, src: src };
  }
  function pickOne(key) {
    var S = scope(), k = norm(key), i;
    for (i = 0; i < S.length; i++) if (S[i].qt.indexOf(k) >= 0) return S[i].c;
    for (i = 0; i < S.length; i++) if (S[i].t.indexOf(k) >= 0) return S[i].c;
    return null;
  }
  function adhGroup(name) {
    var A = W.ADHKAR || [], out = [];
    for (var i = 0; i < A.length; i++) if (A[i] && A[i].g === name) out.push(A[i]);
    return out;
  }
  function cardOf(c) {
    if (!c) return null;
    var s = splitSrc(c);
    if (!s.q && !s.a) return null;
    return { q: s.q, a: s.a, src: s.src, id: c.id || '', sec: c.sec ? c.sec[1] : '' };
  }

  /* كل كارت في المحتوى بيتكلم عن الصلاة دي (اسم الصلاة في السؤال أو الجواب) */
  function cardsAbout(name) {
    var S = scope(), nm = norm(name), out = [];
    for (var i = 0; i < S.length; i++) {
      var c = S[i].c;
      if (!c || !isMasala(c)) continue;
      var qn = norm(c.q), an = norm(c.a);
      var inQ = qn.indexOf(nm) >= 0;
      var inA = an.indexOf(nm) >= 0 && an.indexOf('صلاه') >= 0;
      if (!inQ && !inA) continue;
      out.push({ c: c, rank: inQ ? 1 : 0 });
    }
    /* اللي اسم الصلاة في سؤاله الأول */
    out.sort(function (a, b) { return b.rank - a.rank; });
    return out.map(function (x) { return x.c; });
  }
  /* الحقول اللي بتتبني لكل صلاة، كلها من محتوى التطبيق */
  function prayerFields(p) {
    var fields = [], seen = {}, all = [];
    function push(label, cards, note) {
      var list = [];
      for (var i = 0; i < (cards || []).length; i++) {
        var c = cardOf(cards[i]);
        if (!c) continue;
        var k = norm(c.q + '|' + c.a);
        if (seen[k]) continue;
        seen[k] = 1;
        list.push(c);
        all.push({ card: c, label: label });
      }
      if (list.length || note) fields.push({ label: label, cards: list, note: note || '' });
    }
    var cTime = pickOne(p.time), cRak = pickOne('كم ركعة في كل صلاة'), cJahr = pickOne('الصلوات التي تُجهر والتي تُسر');
    push('وقتها', [cTime], cTime ? '' : 'مفيش بطاقة في المحتوى بتحدد وقت الصلاة دي.');
    push('عدد ركعاتها', [cRak], cRak ? '' : 'مفيش بطاقة في المحتوى بتحدد عدد ركعات الصلاة دي.');
    push('السنة القبلية والبعدية', [pickOne('السنن الرواتب'), pickOne('١٢ ركعة في اليوم والليلة')].filter(Boolean),
      p.key === 'asr' ? SUNAN_NOTE : '');
    push('الجهر والإسرار', [cJahr], cJahr ? '' : 'مفيش بطاقة في المحتوى بتحدد الجهر والإسرار.');
    /* ما يُقرأ فيها: كروت القراءة + أذكار الصلاة من بيانات التطبيق */
    var qc = [];
    for (var i = 0; i < QIRA.length; i++) { var c1 = pickOne(QIRA[i]); if (c1) qc.push(c1); }
    push('ما يُقرأ فيها', qc);
    for (i = 0; i < ADH.length; i++) {
      var g = adhGroup(ADH[i]);
      if (!g.length) continue;
      var cnt = (g[0] && g[0].c) || 1;
      var adh = g.map(function (x, k) {
        return { q: ADH[i] + (g.length > 1 ? ' — ' + ad(k + 1) : '') + (cnt > 1 ? ' (يتقال ' + ad(cnt) + ' مرة)' : ''), a: x.t, ex: 'أذكار التطبيق — ' + ADH[i], id: 'adh:' + i + ':' + k };
      });
      push('أذكار الصلاة — ' + ADH[i], adh);
    }
    /* أي تفصيل تاني في محتوى التطبيق عن الصلاة دي */
    var extra = [], about = cardsAbout(p.name);
    for (i = 0; i < about.length; i++) {
      var cc = cardOf(about[i]);
      if (!cc) continue;
      var kk = norm(cc.q + '|' + cc.a);
      if (seen[kk]) continue;
      seen[kk] = 1;
      extra.push(cc);
      all.push({ card: cc, label: 'تفاصيل عن صلاة ' + p.name });
    }
    if (extra.length) fields.push({ label: 'أي تفصيل تاني في المحتوى عن صلاة ' + p.name, cards: extra, note: '' });
    return { fields: fields, all: all, about: about.length };
  }

  /* ================= الفهرس ================= */
  var _items = null;
  function indexItems() {
    if (_items) return _items;
    var items = [], byKey = {}, i, f, c;
    for (i = 0; i < PRAYERS.length; i++) {
      var p = PRAYERS[i], r = prayerFields(p);
      for (f = 0; f < r.fields.length; f++) {
        var fl = r.fields[f];
        for (c = 0; c < fl.cards.length; c++) {
          var card = fl.cards[c];
          if (!card) continue;
          var k = norm(card.q + '|' + card.a);
          if (byKey[k]) { byKey[k].owners.push('صلاة ' + p.name); continue; }
          var it = { q: card.q, a: card.a, src: card.src, owner: p.key, ownerLabel: 'صلاة ' + p.name, group: fl.label, owners: ['صلاة ' + p.name] };
          byKey[k] = it;
          items.push(it);
        }
      }
    }
    /* الكارت اللي في أكتر من صلاة (زي السنن الرواتب) بنقول عليه الصلوات الخمس */
    for (i = 0; i < items.length; i++) {
      if (items[i].owners.length > 1) { items[i].ownerLabel = 'الصلوات الخمس'; items[i].owner = 'fajr'; items[i].group = 'مسائل مشتركة'; }
    }
    _items = items;
    return _items;
  }
  /* بحث في كل محتوى التطبيق — بيتنادى بضغطة من المستخدم */
  function tolerant(t) {
    var map = { 'ا': '[اأإآٱ]', 'ي': '[يىئ]', 'ه': '[هة]', 'و': '[وؤ]' }, s = '';
    for (var i = 0; i < t.length; i++) {
      var ch = t.charAt(i), cls = map[ch] || ch.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      s += cls + '[\\u064B-\\u0652\\u0670\\u06D6-\\u06ED]*';
    }
    return s;
  }
  function searchAll(q) {
    var toks = words(q), B = bank(), out = [], i;
    if (!toks.length) return out;
    var re = null;
    try { re = new RegExp('(' + toks.slice(0, 5).map(tolerant).join('|') + ')'); } catch (e) { re = null; }
    if (!re) return out;
    for (i = 0; i < B.length; i++) {
      var c = B[i], txt = (c.q || '') + ' ' + (c.a || '') + ' ' + (c.ex || '');
      if (!re.test(txt)) continue;
      out.push(cardOf(c));
      if (out.length >= 40) break;
    }
    return out;
  }

  /* ================= الشاشات ================= */
  function injectCss() {
    if (document.getElementById('salahcss')) return;
    var css = ''
      + '.slh-h{font-size:16px;font-weight:700;color:#7ee0b8;margin:16px 0 8px}'
      + '.slh-lbl{font-size:13.5px;opacity:.7;margin:12px 0 4px;font-weight:700}'
      + '.slh-note{font-size:13px;line-height:1.8;opacity:.85;background:rgba(242,193,78,.10);border:1px solid rgba(242,193,78,.28);border-radius:12px;padding:10px 12px;margin:8px 0 12px}'
      + '.slh-src{font-size:12.5px;opacity:.7;margin-top:8px;line-height:1.7;border-top:1px dashed rgba(255,255,255,.12);padding-top:6px}'
      + '.slh-badge{display:inline-block;font-size:11.5px;padding:3px 9px;border-radius:999px;background:rgba(37,208,140,.14);color:#7ee0b8;margin:0 0 8px}';
    var s = document.createElement('style');
    s.id = 'salahcss'; s.textContent = css;
    (document.head || document.documentElement).appendChild(s);
  }
  function screen(title, build) {
    injectCss();
    var ov = el('<div class="ftov"></div>');
    var bar = el('<div class="ftbar"><button class="ftback" aria-label="رجوع">\u2039</button><div class="fttitle">' + esc(title) + '</div><button class="ftx" aria-label="قفل">\u00D7</button></div>');
    var body = el('<div class="ftbody"></div>');
    ov.appendChild(bar); ov.appendChild(body);
    document.body.appendChild(ov);
    var stack = [ov];
    function closeOne() { var o = stack.pop(); if (o && o.parentNode) o.parentNode.removeChild(o); }
    bar.querySelector('.ftback').onclick = closeOne;
    bar.querySelector('.ftx').onclick = function () { while (stack.length) closeOne(); };
    try { build(body); } catch (e) { body.appendChild(el('<div class="fthint">حصل خطأ في الشاشة: ' + esc(e.message) + '</div>')); }
    return ov;
  }
  function cardHTML(c) {
    var h = '<div class="ftcard">';
    h += '<div class="ftq">' + esc(c.q) + '</div>';
    h += '<div class="fta" style="white-space:pre-line">' + esc(c.a) + '</div>';
    h += '<div class="slh-src">' + (c.src ? esc(c.src) : 'مصدره: بطاقة من محتوى التطبيق، ومفيش مصدر مكتوب جواها.') + '</div>';
    h += '</div>';
    return h;
  }
  function chips(items, onPick, active) {
    var bar = el('<div class="chips"></div>');
    items.forEach(function (it) {
      var b = el('<button class="chip' + (it.key === active ? ' on' : '') + '">' + esc(it.label) + '</button>');
      b.onclick = function () { onPick(it); };
      bar.appendChild(b);
    });
    return bar;
  }

  /* ---------- الصلوات الخمس ---------- */
  function viewFard(key0) {
    screen('الصلوات الخمس', function (v) {
      var cur = key0 || store('prayer') || 'fajr';
      v.appendChild(el('<div class="fthint">صفحة لكل فريضة: وقتها، عدد ركعاتها، السنة القبلية والبعدية، الجهر والإسرار، اللي بيتقرأ فيها، وكل تفصيل في محتوى التطبيق عن الصلاة دي. وكل مسألة معاها مصدرها.</div>'));
      v.appendChild(chips(PRAYERS.map(function (p) { return { key: p.key, label: p.name }; }), function (it) { draw(it.key); }, cur));
      var out = el('<div></div>');
      v.appendChild(out);
      function draw(key) {
        store('prayer', key);
        var p = null;
        for (var i = 0; i < PRAYERS.length; i++) if (PRAYERS[i].key === key) p = PRAYERS[i];
        if (!p) p = PRAYERS[0];
        out.innerHTML = '';
        var r = prayerFields(p);
        out.appendChild(el('<div class="slh-h">صلاة ' + esc(p.name) + ' — ' + esc(p.rakat) + '</div>'));
        for (var f = 0; f < r.fields.length; f++) {
          var fl = r.fields[f];
          out.appendChild(el('<div class="slh-lbl">' + esc(fl.label) + '</div>'));
          if (fl.note) out.appendChild(el('<div class="slh-note">' + esc(fl.note) + '</div>'));
          if (!fl.cards.length) { out.appendChild(el('<div class="slh-note">مفيش مسألة في محتوى التطبيق عن «' + esc(fl.label) + '» لصلاة ' + esc(p.name) + '.</div>')); continue; }
          for (var c = 0; c < fl.cards.length; c++) out.appendChild(el(cardHTML(fl.cards[c])));
        }
        var idx = el('<button class="ftbtn ghost">افتح فهرس مسائل الصلاة</button>');
        idx.onclick = function () { viewIndex(); };
        out.appendChild(idx);
      }
      draw(cur);
    });
  }

  /* ---------- فهرس المسائل ---------- */
  function viewIndex(q0) {
    screen('فهرس مسائل الصلاة', function (v) {
      var items = indexItems();
      v.appendChild(el('<div class="fthint">' + ad(items.length) + ' مسألة من صفحات الصلوات الخمس. اكتب كلمة من المسألة وهيظهرلك مكانها، واضغط عليها تفتح جوابها ومصدرها.</div>'));
      var inp = el('<input class="search" type="search" placeholder="اكتب كلمة: فجر، ركعة، سنة، جهر، قراءة…" />');
      inp.value = q0 || '';
      v.appendChild(inp);
      var out = el('<div></div>');
      v.appendChild(out);
      function draw() {
        var q = String(inp.value || '').trim(), toks = words(q);
        out.innerHTML = '';
        var list = items;
        if (toks.length) {
          var scored = [];
          for (var i = 0; i < items.length; i++) {
            var it = items[i], txt = norm(it.q + ' ' + it.a + ' ' + it.src + ' ' + it.ownerLabel + ' ' + it.group);
            var hit = 0;
            for (var j = 0; j < toks.length; j++) if (txt.indexOf(toks[j]) >= 0) hit++;
            if (hit) scored.push({ it: it, hit: hit });
          }
          scored.sort(function (a, b) { return b.hit - a.hit; });
          list = scored.map(function (x) { return x.it; });
          out.appendChild(el('<div class="slh-lbl">' + ad(list.length) + ' نتيجة</div>'));
          if (!list.length) {
            out.appendChild(el('<div class="slh-note">مفيش مسألة في القسم فيها الكلمة دي. جرّب كلمة تانية، أو دوّر في كل محتوى التطبيق تحت.</div>'));
            var more0 = el('<button class="ftbtn ghost">دوّر في كل محتوى التطبيق</button>');
            more0.onclick = function () { showAll(q); };
            out.appendChild(more0);
          }
        }
        var shown = list.slice(0, 150);
        shown.forEach(function (it) {
          var row = el('<div role="button" tabindex="0" class="ftrow"><div><div style="font-size:15px;line-height:1.6">' + esc(it.q) + '</div><div class="c" style="font-size:12px;opacity:.6;margin-top:4px">' + esc(it.ownerLabel) + ' · ' + esc(it.group) + '</div></div></div>');
          row.onclick = function () {
            screen('مسألة', function (vv) {
              vv.appendChild(el('<div class="slh-badge">' + esc(it.ownerLabel) + ' — ' + esc(it.group) + '</div>'));
              vv.appendChild(el(cardHTML(it)));
              var pl = (it.ownerLabel.indexOf('الصلوات الخمس') === 0) ? 'صفحة الصلوات الخمس' : ('صفحة صلاة ' + it.ownerLabel.replace('صلاة ', ''));
              var b = el('<button class="ftbtn ghost">افتح ' + esc(pl) + '</button>');
              b.onclick = function () { viewFard(it.owner); };
              vv.appendChild(b);
            });
          };
          row.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } };
          out.appendChild(row);
        });
        if (list.length > shown.length) out.appendChild(el('<div class="fthint">بنعرض أول ' + ad(shown.length) + ' من ' + ad(list.length) + '. ضيّق البحث بكلمة أكتر.</div>'));
        if (list.length) {
          var more = el('<button class="ftbtn ghost">دوّر في كل محتوى التطبيق</button>');
          more.onclick = function () { showAll(q); };
          out.appendChild(more);
        }
      }
      function showAll(q) {
        var all = searchAll(q), box = el('<div></div>');
        if (!all.length) box.appendChild(el('<div class="slh-note">مفيش أي بطاقة في التطبيق فيها الكلمات دي.</div>'));
        else {
          box.appendChild(el('<div class="slh-lbl">نتايج من كل محتوى التطبيق (' + ad(all.length) + ')</div>'));
          all.slice(0, 20).forEach(function (c) { box.appendChild(el(cardHTML(c))); });
        }
        out.appendChild(box);
      }
      inp.oninput = draw;
      inp.onkeydown = function (e) { if (e && e.keyCode === 13) draw(); };
      draw();
    });
  }

  /* ================= التسجيل ================= */
  var LIST = [
    { key: 'salahfard', title: 'الصلوات الخمس', sub: 'صفحة لكل صلاة بتفاصيلها ومصادرها', run: function () { viewFard(); } },
    { key: 'salahindex', title: 'فهرس مسائل الصلاة', sub: 'بحث داخل القسم يوصل لأي مسألة', run: function () { viewIndex(); } }
  ];
  function addTiles() {
    try {
      var g = document.getElementById('ftgrid');
      if (!g) return;
      for (var i = 0; i < LIST.length; i++) {
        var f = LIST[i];
        if (g.querySelector('[data-ft="' + f.key + '"]')) continue;
        var t = el('<div role="button" tabindex="0" class="tile" data-ft="' + f.key + '">' + esc(f.title) + '<small>' + esc(f.sub || '') + '</small></div>');
        (function (k) { t.onclick = function () { try { W.__FT_OPEN(k); } catch (e) {} }; t.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } }; })(f.key);
        g.appendChild(t);
      }
    } catch (e) {}
  }
  function reg() {
    var F = W.__FT_FEATURES;
    if (!F || !F.push || W.__FT_SALAH_REG) return;
    W.__FT_SALAH_REG = 1;
    for (var i = 0; i < LIST.length; i++) F.push(LIST[i]);
    try { if (W.__FT_ALL) W.__FT_ALL = F.slice(); } catch (e) {}
    addTiles();
  }
  if (W.__FT_FEATURES) reg();
  else {
    document.addEventListener('DOMContentLoaded', reg);
    W.addEventListener('load', reg);
  }

  /* للتجربة من برّه */
  W.__SALAH = {
    PRAYERS: PRAYERS, bank: bank, scope: scope, prayerFields: prayerFields,
    indexItems: indexItems, searchAll: searchAll, cardsAbout: cardsAbout, words: words
  };
})();
