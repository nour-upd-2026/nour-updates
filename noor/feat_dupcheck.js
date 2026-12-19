/* فحص المحتوى: كشف الكروت المتكررة والأخطاء الإملائية في محتوى التطبيق — أداة داخلية للمحرر.
   بيقرا SECTIONS و MCQ_K وبياخد أسماء الأقسام من SECMETA.
   ملف مستقل: بيسجّل مميزاته في __FT_FEATURES بعد ما feat.js يجهز، وما بيعدّلش feat.js ولا app.js.
   التخزين: feat.dupcheck */
(function () {
  'use strict';
  var W = window;
  if (W.__NOOR_DUPCHECK__) return;
  W.__NOOR_DUPCHECK__ = 1;

  function el(h) { var d = document.createElement('div'); d.innerHTML = String(h).trim(); return d.firstChild; }
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ar(n) { try { return Number(n).toLocaleString('ar-EG'); } catch (e) { return String(n); } }
  function jget(k, d) { try { var v = W.localStorage.getItem(k); return (v === null || v === undefined) ? d : JSON.parse(v); } catch (e) { return d; } }
  function jset(k, v) { try { W.localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  var KEY = 'feat.dupcheck';
  var TASHKEEL = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g;
  var STOP = ('من في على عن الي ان انه انها ما لا هل ثم قد كان كانت هذا هذه ذلك تلك الذي التي الذين مع او و ف ب ل ك ' +
    'كل بعض غير بين عند حتي كما لكن هو هي هم انا نحن انت يا اي اين كيف متي لماذا اذا لو الا ولا ولم فلن ليس ' +
    'ليست به بها له لها فيه فيها منه منها عليه عليها اليه اليها وهو وهي وكان وكانت وقال قال قالت ورد ذكرت ' +
    'ضمن خلال حسب وفق نحو دون سوي مثل الان بعد قبل حين وقت اكثر اقل ايضا جدا فقط').split(' ');
  var STOPMAP = {};
  (function () { for (var i = 0; i < STOP.length; i++) { STOPMAP[STOP[i]] = 1; } })();

  function trimSp(s) { return s.replace(/^\s+|\s+$/g, ''); }
  function normalize(s) {
    if (s === null || s === undefined) return '';
    s = String(s).replace(TASHKEEL, '');
    s = s.replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627').replace(/\u0649/g, '\u064A').replace(/\u0629/g, '\u0647')
      .replace(/\u0624/g, '\u0648').replace(/\u0626/g, '\u064A');
    s = s.replace(/[^\u0621-\u064A0-9\s]+/g, ' ').replace(/\s+/g, ' ');
    return trimSp(s);
  }
  var PREFIX = ['وال', 'بال', 'كال', 'فال', 'لل', 'ال', 'و', 'ف', 'ب', 'ك', 'ل'];
  var SUFFIX = ['ها', 'هم', 'هن', 'كم', 'كن', 'نا', 'ات', 'ون', 'ين', 'ان', 'ه', 'ي'];
  function stem(w) {
    var i;
    if (w.length > 4) { for (i = 0; i < PREFIX.length; i++) { if (w.indexOf(PREFIX[i]) === 0 && w.length - PREFIX[i].length >= 3) { w = w.slice(PREFIX[i].length); break; } } }
    if (w.length > 4) { for (i = 0; i < SUFFIX.length; i++) { if (w.length - SUFFIX[i].length >= 3 && w.slice(w.length - SUFFIX[i].length) === SUFFIX[i]) { w = w.slice(0, w.length - SUFFIX[i].length); break; } } }
    return w;
  }
  function words(s) { var a = normalize(s).split(' '), o = [], i; for (i = 0; i < a.length; i++) { if (a[i]) o.push(a[i]); } return o; }
  function keys(s) {
    var t = words(s), o = [], i, w;
    for (i = 0; i < t.length; i++) { w = t[i]; if (w.length < 2 || STOPMAP[w]) continue; o.push(stem(w)); }
    return o;
  }
  function uniq(a) { var m = {}, o = [], i; for (i = 0; i < a.length; i++) { if (!m[a[i]]) { m[a[i]] = 1; o.push(a[i]); } } return o; }
  function bigrams(s) { var n = normalize(s).replace(/\s+/g, ''), o = [], i; for (i = 0; i < n.length - 1; i++) o.push(n.substr(i, 2)); return o; }
  function dice(a, b) {
    var x = bigrams(a), y = bigrams(b), m = {}, inter = 0, i;
    if (!x.length || !y.length) return 0;
    for (i = 0; i < x.length; i++) m[x[i]] = (m[x[i]] || 0) + 1;
    for (i = 0; i < y.length; i++) { if (m[y[i]]) { inter++; m[y[i]]--; } }
    return (2 * inter) / (x.length + y.length);
  }
  function jaccard(a, b) {
    var A = uniq(keys(a)), B = uniq(keys(b)), m = {}, inter = 0, i;
    if (!A.length || !B.length) return 0;
    for (i = 0; i < A.length; i++) m[A[i]] = 1;
    for (i = 0; i < B.length; i++) if (m[B[i]]) inter++;
    return inter / (A.length + B.length - inter);
  }
  function similarity(a, b) { return 0.55 * jaccard(a, b) + 0.45 * dice(a, b); }

  /* الإحالات: "@11:66" تتحوّل لنص من SURA_NAMES، وأي إجابة شكلها إحالة تتشال من توليد الأسئلة */
  function isRefText(t) {
    if (typeof t !== 'string') return true;
    var s = t;
    if (/@\s*[0-9\u0660-\u0669]+\s*:\s*[0-9\u0660-\u0669]+/.test(s)) return true;
    if (/^\s*[0-9\u0660-\u0669]+\s*:\s*[0-9\u0660-\u0669]+\s*$/.test(s)) return true;
    if (/^\s*[0-9\u0660-\u0669\s.,،-]+$/.test(s)) return true;
    /* كلمة إحالة + رقم: «الآية ٢٨٠» «الجزء ١١» «حزب ٣» «صفحة ٤٠» «ربع ٢» «ورقة ٥» */
    if (/(الآية|الايه|آية|ايه|الجزء|جزء|الحزب|حزب|الربع|ربع|الصفحة|صفحة|صفحه|الورقة|ورقة|ورقه)\s*[0-9\u0660-\u0669]/.test(s)) return true;
    /* «سورة هود — الآية ٦٦» أو «سورة إبراهيم — الآية ٢٧» */
    if (/(سورة|سوره)\s+\S+[\s\S]*?(الآية|الايه|آية|ايه)\s*[0-9\u0660-\u0669]/.test(s)) return true;
    if (/(انظر|راجع|أنظر|انظروا)\s+(صفحه|صفحة|جزء|حزب|الجزء|الصفحة)/.test(s)) return true;
    return false;
  }
  function suraText(t) {
    if (typeof t !== 'string') return t;
    var m = /@\s*([0-9]+)\s*:\s*([0-9]+)/.exec(t);
    if (!m) return t;
    var names = W.SURA_NAMES || [], n = names[parseInt(m[1], 10) - 1];
    if (!n) return t;
    return 'سورة ' + n + ' — الآية ' + m[2];
  }
  function secNameOf(ids, names) {
    var i, id;
    for (i = 0; i < ids.length; i++) {
      id = ids[i];
      if (id === undefined || id === null) continue;
      if (names[String(id)]) return names[String(id)];
    }
    return 'عام';
  }

  function secNames() {
    var m = {}, meta = W.SECMETA || {}, a = meta.k || [], b = meta.p || [], i;
    for (i = 0; i < a.length; i++) { if (a[i] && a[i][0] !== undefined) m[String(a[i][0])] = String(a[i][1] || ''); }
    for (i = 0; i < b.length; i++) { if (b[i] && b[i][0] !== undefined) m[String(b[i][0])] = String(b[i][1] || ''); }
    return m;
  }
  function bankSection(key, names) { var id = String(key).split('_').pop(); return names[id] || names[String(key)] || String(key); }
  function isStrArray(a) { return a && typeof a.length === 'number' && (a.length === 0 || typeof a[0] === 'string'); }
  var CAP = 60000;
  function readCards() {
    if (readCards.cache) return readCards.cache;
    var out = [], names = secNames(), M = W.MCQ_K || {}, S = W.SECTIONS || {}, key, i, b, r, rows, q, a, sec;
    for (key in M) {
      if (!M.hasOwnProperty(key)) continue;
      b = M[key];
      if (!b || !isStrArray(b.s) || !b.r || typeof b.r.length !== 'number') continue;
      rows = S[key] || [];
      for (i = 0; i < b.r.length; i++) {
        r = b.r[i];
        if (!r) continue;
        q = b.s[r[1]]; a = b.s[r[2]];
        if (typeof q !== 'string' || typeof a !== 'string' || q.length < 3) continue;
        sec = secNameOf([rows[i * 2], rows[i * 2 + 1]], names);
        out.push({ id: key + '|' + i, section: sec, text: suraText(q) + ' — ' + suraText(a) });
      }
    }
    readCards.cache = out;
    return out;
  }

  function findDups(cards, opts) {
    opts = opts || {};
    var high = opts.high === undefined ? 0.92 : opts.high;
    var low = opts.low === undefined ? 0.80 : opts.low;
    var maxPost = opts.maxPost || 200, maxPairs = opts.maxPairs || 30000;
    var idx = {}, i, j, toks, t, list, pairs = {}, pcount = 0, out = [], key, a, b, sim;
    for (i = 0; i < cards.length; i++) {
      toks = uniq(keys(cards[i].text));
      for (j = 0; j < toks.length; j++) {
        t = toks[j];
        if (!idx[t]) idx[t] = [];
        if (idx[t].length < maxPost) idx[t].push(i);
      }
    }
    for (t in idx) {
      if (!idx.hasOwnProperty(t)) continue;
      list = idx[t];
      if (list.length < 2 || list.length > maxPost) continue;
      for (i = 0; i < list.length && pcount < maxPairs; i++) {
        for (j = i + 1; j < list.length && pcount < maxPairs; j++) {
          a = list[i]; b = list[j];
          key = a < b ? a + ':' + b : b + ':' + a;
          if (!pairs[key]) { pairs[key] = 1; pcount++; }
        }
      }
    }
    for (key in pairs) {
      if (!pairs.hasOwnProperty(key)) continue;
      var parts = key.split(':');
      a = cards[+parts[0]]; b = cards[+parts[1]];
      if (!a || !b) continue;
      sim = similarity(a.text, b.text);
      if (sim >= low) out.push({ a: a, b: b, score: Math.round(sim * 100) / 100, level: sim >= high ? 'مكرر' : 'مراجعة' });
    }
    out.sort(function (x, y) { return y.score - x.score; });
    return out;
  }

  function lexicon(cards, minFreq) {
    minFreq = minFreq || 3;
    var freq = {}, i, j, t, lex = {};
    for (i = 0; i < cards.length; i++) {
      t = words(cards[i].text);
      for (j = 0; j < t.length; j++) if (t[j].length > 2) freq[t[j]] = (freq[t[j]] || 0) + 1;
    }
    for (var k in freq) if (freq.hasOwnProperty(k) && freq[k] >= minFreq) lex[k] = freq[k];
    return lex;
  }
  function dist1(a, b) {
    var la = a.length, lb = b.length, i, d = 0, t;
    if (la === lb) { for (i = 0; i < la; i++) { if (a.charAt(i) !== b.charAt(i)) { d++; if (d > 2) return 3; } } return d; }
    if (Math.abs(la - lb) > 1) return 3;
    if (la > lb) { t = a; a = b; b = t; }
    i = 0; var j = 0;
    while (i < a.length && j < b.length) {
      if (a.charAt(i) === b.charAt(j)) { i++; j++; continue; }
      if (i !== j) return 3;
      j++;
    }
    return 1;
  }
  function checkTypos(cards, lex, limit) {
    limit = limit || 200;
    var out = [], i, j, t, w, vocab = null, cand, list, k;
    for (i = 0; i < cards.length && out.length < limit; i++) {
      t = words(cards[i].text);
      for (j = 0; j < t.length; j++) {
        w = t[j];
        if (w.length < 4 || lex[w] || STOPMAP[w]) continue;
        if (vocab === null) { vocab = []; for (k in lex) if (lex.hasOwnProperty(k)) vocab.push(k); }
        list = [];
        for (k = 0; k < vocab.length && list.length < 3; k++) {
          cand = vocab[k];
          if (cand.charAt(0) !== w.charAt(0)) continue;
          if (Math.abs(cand.length - w.length) > 1) continue;
          if (dist1(w, cand) === 1) list.push(cand);
        }
        if (list.length) { out.push({ id: cards[i].id, section: cards[i].section, text: cards[i].text, word: w, suggestions: list }); break; }
      }
    }
    return out;
  }

  var stack = [];
  function screen(title, build) {
    var ov = el('<div class="ftov"></div>');
    var bar = el('<div class="ftbar"><button class="ftback" aria-label="رجوع">\u2039</button><div class="fttitle">' + esc(title) + '</div><button class="ftx" aria-label="قفل">\u00D7</button></div>');
    var body = el('<div class="ftbody"></div>');
    ov.appendChild(bar); ov.appendChild(body);
    document.body.appendChild(ov);
    stack.push(ov);
    bar.querySelector('.ftback').onclick = function () { closeTop(); };
    bar.querySelector('.ftx').onclick = function () { closeAll(); };
    try { build(body, ov); } catch (e) { body.appendChild(el('<div class="fthint">حصل خطأ في الشاشة: ' + esc(e.message) + '</div>')); }
    return ov;
  }
  function closeTop() { var ov = stack.pop(); if (ov && ov.parentNode) ov.parentNode.removeChild(ov); }
  function closeAll() { while (stack.length) closeTop(); }

  function pairScreen(p) {
    screen('كارتين متشابهين', function (v) {
      v.innerHTML = '';
      v.appendChild(el('<div class="ftpill">' + esc(p.level) + ' · تشابه ' + ar(p.score) + '</div>'));
      v.appendChild(el('<div class="ftcard"><div class="ftpill">' + esc(p.a.section) + '</div><div class="ftq">' + esc(p.a.text) + '</div></div>'));
      v.appendChild(el('<div class="ftcard"><div class="ftpill">' + esc(p.b.section) + '</div><div class="ftq">' + esc(p.b.text) + '</div></div>'));
      v.appendChild(el('<div class="fthint">التشابه محسوب على الكلمات المهمة + الحروف، بعد شيل التشكيل وأل التعريف.</div>'));
    });
  }

  function typoScreen(t) {
    screen('كلمة مش متأكدة', function (v) {
      v.innerHTML = '';
      v.appendChild(el('<div class="ftpill">' + esc(t.section) + '</div>'));
      v.appendChild(el('<div class="ftcard"><div class="ftq">' + esc(t.text) + '</div></div>'));
      v.appendChild(el('<div class="fta">الكلمة: ' + esc(t.word) + '</div>'));
      var s = '';
      for (var i = 0; i < t.suggestions.length; i++) s += (i ? ' · ' : '') + t.suggestions[i];
      v.appendChild(el('<div class="fta">يمكن تكون: ' + esc(s) + '</div>'));
    });
  }

  function main() {
    screen('فحص المحتوى', function (v) {
      v.innerHTML = '';
      var cards = readCards(), st = jget(KEY, {});
      if (!st || typeof st !== 'object') st = {};
      v.appendChild(el('<div class="ftpill">' + ar(cards.length) + ' كارت · فحص على الجهاز بدون نت</div>'));
      v.appendChild(el('<div class="fthint">آخر فحص: ' + (st.at ? esc(st.at) : 'لسه مفيش') + ' · تكرار: ' + ar(st.dups || 0) + ' · كلمات مش متأكدة: ' + ar(st.typos || 0) + '</div>'));

      var status = el('<div class="fthint"></div>');
      var out = el('<div></div>');

      var b1 = el('<button class="ftbtn">ابحث عن التكرار</button>');
      b1.onclick = function () {
        status.innerHTML = 'بيفحص ' + ar(cards.length) + ' كارت… استنى ثانية.';
        out.innerHTML = '';
        setTimeout(function () {
          try {
            var dups = findDups(cards, {});
            var s = jget(KEY, {});
            s.dups = dups.length;
            s.at = new Date().toLocaleDateString('ar-EG');
            jset(KEY, s);
            status.innerHTML = 'خلص: ' + ar(dups.length) + ' زوج متشابه.';
            if (!dups.length) { out.appendChild(el('<div class="fthint">مفيش تكرار فوق حد التشابه.</div>')); }
            dups.slice(0, 60).forEach(function (p) {
              var row = el('<div class="ftrow"><span class="t">' + esc(p.a.text.slice(0, 60)) + '</span><span class="c">' + esc(p.level) + ' ' + ar(p.score) + '</span></div>');
              row.onclick = function () { pairScreen(p); };
              out.appendChild(row);
            });
          } catch (e) { status.innerHTML = 'حصل خطأ في الفحص: ' + esc(e.message); }
        }, 30);
      };
      v.appendChild(b1);

      var b2 = el('<button class="ftbtn ghost">افحص الإملاء</button>');
      b2.onclick = function () {
        status.innerHTML = 'بيبني قاموس المحتوى…';
        out.innerHTML = '';
        setTimeout(function () {
          try {
            var lex = lexicon(cards, 3);
            var typos = checkTypos(cards, lex, 200);
            var s = jget(KEY, {});
            s.typos = typos.length;
            s.at = new Date().toLocaleDateString('ar-EG');
            jset(KEY, s);
            status.innerHTML = 'خلص: ' + ar(typos.length) + ' كلمة محتاجة مراجعة.';
            if (!typos.length) { out.appendChild(el('<div class="fthint">مفيش كلمات غريبة في المحتوى.</div>')); }
            typos.slice(0, 60).forEach(function (t) {
              var row = el('<div class="ftrow"><span class="t">' + esc(t.word) + '</span><span class="c">' + esc(t.suggestions[0] || '') + '</span></div>');
              row.onclick = function () { typoScreen(t); };
              out.appendChild(row);
            });
          } catch (e) { status.innerHTML = 'حصل خطأ في الفحص: ' + esc(e.message); }
        }, 30);
      };
      v.appendChild(b2);

      v.appendChild(status);
      v.appendChild(out);
      v.appendChild(el('<div class="fthint">الأداة دي بتقرا بس. مش بتعدّل ولا بتحذف أي كارت — القرار للمحرر.</div>'));
    });
  }

  W.__NITEST_DUP = {
    readCards: readCards, findDups: findDups, lexicon: lexicon, checkTypos: checkTypos, similarity: similarity,
    reset: function () { readCards.cache = null; }
  };

  var registered = 0;
  function reg() {
    if (registered) return true;
    var arr = W.__FT_FEATURES;
    if (!arr) return false;
    arr.push({ key: 'dupcheck_alt', title: 'فحص المحتوى', sub: 'كشف التكرار والأخطاء الإملائية', run: main });
    registered = 1;
    return true;
  }
  if (!reg()) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', reg);
    var tries = 0, t = setInterval(function () { if (reg() || ++tries > 200) clearInterval(t); }, 50);
  }
})();
