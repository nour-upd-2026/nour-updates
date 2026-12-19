/* البحث الذكي: بحث بيفهم هجاء العربي والتشكيل وجذر الكلمة، وبيقترح تصحيح لو مفيش نتايج.
   بيقرا محتوى ١٩.٥ من SECTIONS و MCQ_K وبياخد أسماء الأقسام من SECMETA.
   ملف مستقل: بيسجّل مميزاته في __FT_FEATURES بعد ما feat.js يجهز، وما بيعدّلش feat.js ولا app.js.
   التخزين: feat.smartsearch */
(function () {
  'use strict';
  var W = window;
  if (W.__NOOR_SMARTSEARCH__) return;
  W.__NOOR_SMARTSEARCH__ = 1;

  function el(h) { var d = document.createElement('div'); d.innerHTML = String(h).trim(); return d.firstChild; }
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ar(n) { try { return Number(n).toLocaleString('ar-EG'); } catch (e) { return String(n); } }
  function jget(k, d) { try { var v = W.localStorage.getItem(k); return (v === null || v === undefined) ? d : JSON.parse(v); } catch (e) { return d; } }
  function jset(k, v) { try { W.localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  var KEY = 'feat.smartsearch';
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

  /* ---------- قراءة محتوى ١٩.٥ ---------- */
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

  var CAP = 120000;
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

  /* ---------- الفهرس ---------- */
  function buildIndex(docs) {
    var df = {}, raw = {}, rows = [], i, j, k, w, ks;
    for (i = 0; i < docs.length; i++) {
      k = uniq(keys(docs[i].text));
      ks = ' ' + k.join(' ') + ' ';
      rows.push({ section: docs[i].section, text: docs[i].text, ks: ks, norm: normalize(docs[i].text) });
      for (j = 0; j < k.length; j++) df[k[j]] = (df[k[j]] || 0) + 1;
      w = uniq(words(docs[i].text));
      for (j = 0; j < w.length; j++) if (w[j].length > 2) raw[w[j]] = (raw[w[j]] || 0) + 1;
    }
    return { rows: rows, df: df, raw: raw, n: docs.length };
  }
  var IDX = null;
  function index() { if (!IDX) IDX = buildIndex(readCards()); return IDX; }

  function search(q, limit) {
    limit = limit || 40;
    var ix = index(), qk = uniq(keys(q)), out = [], i, j, r, sc, t, hit;
    if (!qk.length) return [];
    var qn = normalize(q);
    for (i = 0; i < ix.rows.length; i++) {
      r = ix.rows[i]; sc = 0;
      for (j = 0; j < qk.length; j++) {
        t = qk[j];
        hit = r.ks.indexOf(' ' + t + ' ') >= 0 ? 1 : 0;
        if (hit) sc += Math.log((ix.n + 1) / (1 + (ix.df[t] || 1)));
      }
      if (sc > 0) {
        if (qn.length >= 3 && r.norm.indexOf(qn) >= 0) sc += 2;
        out.push({ section: r.section, text: r.text, score: sc });
      }
    }
    out.sort(function (a, b) { return b.score - a.score; });
    return out.slice(0, limit);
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
  function suggest(q) {
    var ix = index(), w = words(q), best = null, i, k, vocab = [], d, cand;
    if (!w.length) return null;
    for (k in ix.raw) { if (ix.raw.hasOwnProperty(k)) vocab.push(k); }
    var target = w[0];
    for (i = 0; i < vocab.length; i++) {
      cand = vocab[i];
      if (Math.abs(cand.length - target.length) > 1) continue;
      d = dist1(target, cand);
      if (d === 1 && (!best || cand.length > best.word.length)) best = { word: cand, d: d };
    }
    return best ? best.word : null;
  }

  /* ---------- الشاشة ---------- */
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
  function rerun(fn) { closeAll(); fn(); }

  function totalCount() {
    var c = W.COUNTS || {};
    if (typeof c.cards === 'number' && c.cards > 0) return c.cards;
    return readCards().length;
  }

  function main() {
    screen('البحث الذكي', function (v) {
      v.innerHTML = '';
      var st = jget(KEY, { hist: [] });
      if (!st || typeof st !== 'object') st = { hist: [] };
      if (!st.hist || typeof st.hist.length !== 'number') st.hist = [];

      v.appendChild(el('<div class="ftpill">' + ar(totalCount()) + ' كارت مفهرس · بدون نت</div>'));
      var inp = el('<input class="ftin" type="search" placeholder="اكتب كلمة أو جملة…" style="width:100%;padding:10px;border-radius:10px;border:1px solid #ccc;margin:8px 0">');
      v.appendChild(inp);
      var res = el('<div></div>');
      v.appendChild(res);
      v.appendChild(el('<div class="fthint">البحث بيوحّد التشكيل والهمزات وجذر الكلمة، فـ«الصلاه» و«صلاة» بيدّوا نفس النتيجة.</div>'));

      function run() {
        var q = trimSp(inp.value || '');
        res.innerHTML = '';
        if (!q) return;
        var r = search(q, 40);
        if (!r.length) {
          var s = suggest(q);
          if (s) {
            var chip = el('<div class="ftrow"><span class="t">يمكن تقصد: ' + esc(s) + '</span><span class="c">دوس</span></div>');
            chip.onclick = function () { inp.value = s; run(); };
            res.appendChild(chip);
          }
          res.appendChild(el('<div class="fthint">مفيش نتايج للكلمة دي. جرّب كلمة أقصر أو من غير «ال».</div>'));
          return;
        }
        res.appendChild(el('<div class="ftpill">' + ar(r.length) + ' نتيجة</div>'));
        r.forEach(function (item) {
          var row = el('<div class="ftrow"><span class="t">' + esc(item.text.slice(0, 90)) + '</span><span class="c">' + esc(item.section) + '</span></div>');
          row.onclick = function () {
            screen('نتيجة', function (b) {
              b.innerHTML = '';
              b.appendChild(el('<div class="ftcard"><div class="ftpill">' + esc(item.section) + '</div><div class="ftq">' + esc(item.text) + '</div></div>'));
            });
          };
          res.appendChild(row);
        });
      }

      inp.oninput = run;
      inp.onchange = function () {
        var q = trimSp(inp.value || '');
        if (!q) return;
        var st2 = jget(KEY, { hist: [] });
        if (!st2.hist) st2.hist = [];
        if (st2.hist.indexOf(q) < 0) st2.hist.unshift(q);
        st2.hist = st2.hist.slice(0, 6);
        jset(KEY, st2);
      };

      if (st.hist.length) {
        v.appendChild(el('<div class="fthint">آخر بحث:</div>'));
        st.hist.forEach(function (h) {
          var c = el('<div class="ftrow"><span class="t">' + esc(h) + '</span><span class="c">بحث</span></div>');
          c.onclick = function () { inp.value = h; run(); };
          v.appendChild(c);
        });
      }
    });
  }

  W.__NITEST_SMART = {
    normalize: normalize, keys: keys, stem: stem, secNames: secNames, readCards: readCards, buildIndex: buildIndex,
    search: function (docs, q, n) { IDX = buildIndex(docs); return search(q, n); },
    suggest: function (docs, q) { IDX = buildIndex(docs); return suggest(q); },
    reset: function () { IDX = null; readCards.cache = null; }
  };

  var registered = 0;
  function reg() {
    if (registered) return true;
    var arr = W.__FT_FEATURES;
    if (!arr) return false;
    arr.push({ key: 'smartsearch_alt', title: 'البحث الذكي', sub: 'بحث بيفهم الهجاء والتشكيل وجذر الكلمة', run: main });
    registered = 1;
    return true;
  }
  if (!reg()) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', reg);
    var tries = 0, t = setInterval(function () { if (reg() || ++tries > 200) clearInterval(t); }, 50);
  }
})();
