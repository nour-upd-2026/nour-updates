/* اسأل: المستخدم يكتب سؤاله بكلامه، والتطبيق يرجّع أقرب إجابة من محتواه مع القسم.
   بيقرا SECTIONS و MCQ_K وبياخد أسماء الأقسام من SECMETA.
   ملف مستقل: بيسجّل مميزاته في __FT_FEATURES بعد ما feat.js يجهز، وما بيعدّلش feat.js ولا app.js.
   التخزين: feat.ask */
(function () {
  'use strict';
  var W = window;
  if (W.__NOOR_ASK__) return;
  W.__NOOR_ASK__ = 1;

  function el(h) { var d = document.createElement('div'); d.innerHTML = String(h).trim(); return d.firstChild; }
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ar(n) { try { return Number(n).toLocaleString('ar-EG'); } catch (e) { return String(n); } }
  function jget(k, d) { try { var v = W.localStorage.getItem(k); return (v === null || v === undefined) ? d : JSON.parse(v); } catch (e) { return d; } }
  function jset(k, v) { try { W.localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  var KEY = 'feat.ask';
  var TASHKEEL = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g;
  var STOP = ('من في على عن الي ان انه انها ما لا هل ثم قد كان كانت هذا هذه ذلك تلك الذي التي الذين مع او و ف ب ل ك ' +
    'كل بعض غير بين عند حتي كما لكن هو هي هم انا نحن انت يا اي اين كيف متي لماذا اذا لو الا ولا ولم فلن ليس ' +
    'ليست به بها له لها فيه فيها منه منها عليه عليها اليه اليها وهو وهي وكان وكانت وقال قال قالت ورد ذكرت ' +
    'ضمن خلال حسب وفق نحو دون سوي مثل الان بعد قبل حين وقت اكثر اقل ايضا جدا فقط').split(' ');
  var QWORDS = ('ايه إيه شو ماذا لماذا ليه ليش كيف ازاي إزاي امتى إمتى متى فين أين وين كم هل مين منهو يعني يعنى ' +
    'قولى قولي عايز اعرف أعرف ايش اش ايش').split(' ');
  var DROP = {};
  (function () { var i; for (i = 0; i < STOP.length; i++) DROP[STOP[i]] = 1; for (i = 0; i < QWORDS.length; i++) DROP[QWORDS[i]] = 1; })();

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
  function qKeys(s) {
    var t = words(s), o = [], i, w;
    for (i = 0; i < t.length; i++) { w = t[i]; if (w.length < 2 || DROP[w]) continue; o.push(stem(w)); }
    return o;
  }
  function uniq(a) { var m = {}, o = [], i; for (i = 0; i < a.length; i++) { if (!m[a[i]]) { m[a[i]] = 1; o.push(a[i]); } } return o; }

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
        if (/^\s*(الطلب الأصلي|ملاحظة|تعديل|تنبيه)\b/.test(q)) continue;
        sec = secNameOf([rows[i * 2], rows[i * 2 + 1]], names);
        out.push({ id: key + '|' + i, section: sec, q: suraText(q), text: suraText(q) + ' — ' + suraText(a) });
      }
    }
    /* ما نخزّنش كاش غير لما البنك يبقى كامل — البنك الجزئي بيسيب «اسأل» على ١٣١٢ كارت للأبد */
    var full = ((W.__FTBANK && W.__FTBANK.length > 20000) || W.__FT_BANK_READY__ || Object.keys(M).length >= 30);
    if (full) readCards.cache = out;
    return out;
  }

  function buildIndex(cards) {
    var df = {}, rows = [], i, j, k;
    for (i = 0; i < cards.length; i++) {
      k = uniq(qKeys(cards[i].text));
      rows.push({ section: cards[i].section, q: cards[i].q || '', text: cards[i].text, ks: ' ' + k.join(' ') + ' ', qks: ' ' + (cards[i].q ? uniq(qKeys(cards[i].q)).join(' ') : '') + ' ' });
      for (j = 0; j < k.length; j++) df[k[j]] = (df[k[j]] || 0) + 1;
    }
    return { rows: rows, df: df, n: cards.length };
  }
  var IDX = null;
  function index() { if (!IDX) IDX = buildIndex(readCards()); return IDX; }

  function ask(q, limit) {
    limit = limit || 3;
    var ix = index(), qk = uniq(qKeys(q)), out = [], i, j, r, sc, t, hit, matched, qhit;
    var rarest = null, rarestDf = 1e9;
    for (j = 0; j < qk.length; j++) { var dfj = ix.df[qk[j]] || 0; if (dfj < rarestDf) { rarestDf = dfj; rarest = qk[j]; } }
    if (!qk.length) return [];
    for (i = 0; i < ix.rows.length; i++) {
      r = ix.rows[i]; sc = 0; matched = 0; qhit = 0;
      for (j = 0; j < qk.length; j++) {
        t = qk[j];
        hit = r.ks.indexOf(' ' + t + ' ') >= 0 ? 1 : 0;
        if (hit) { matched++; sc += Math.log((ix.n + 1) / (1 + (ix.df[t] || 1))); if (r.qks.indexOf(' ' + t + ' ') >= 0) qhit++; }
      }
      if (sc > 0) {
        /* لازم يطابق نص كلمات السؤال على الأقل عشان الجواب ما يبقاش بعيد */
        var need = qk.length <= 2 ? qk.length : Math.ceil(qk.length * 0.4);
        if (matched < need) continue;
        /* أهم كلمة (الأندر) لازم تكون موجودة، والسؤال القصير لازم يطابق نص سؤاله */
        if (qk.length >= 3 && rarest && r.ks.indexOf(' ' + rarest + ' ') < 0) continue;
        if (qk.length <= 2 && qhit < 1) continue;
        sc = sc * (1 + 0.3 * matched);
        if (matched === qk.length) sc = sc * 1.5;
        if (qhit) sc = sc * (1 + 0.35 * qhit);
        out.push({ section: r.section, text: r.text, score: sc });
      }
    }
    out.sort(function (a, b) { return b.score - a.score; });
    if (!out.length) {
      for (i = 0; i < ix.rows.length; i++) {
        r = ix.rows[i]; sc = 0; matched = 0;
        for (j = 0; j < qk.length; j++) {
          t = qk[j];
          if (r.ks.indexOf(' ' + t + ' ') >= 0) { matched++; sc += Math.log((ix.n + 1) / (1 + (ix.df[t] || 1))); }
        }
        if (matched >= 2 && rarest && r.ks.indexOf(' ' + rarest + ' ') >= 0) out.push({ section: r.section, text: r.text, score: sc * (1 + 0.3 * matched), loose: 1 });
      }
      out.sort(function (a, b) { return b.score - a.score; });
    }
    return out.slice(0, limit);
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

  function main() {
    screen('اسأل', function (v) {
      v.innerHTML = '';
      var countPill = el('<div class="ftpill">' + ar(readCards().length) + ' كارت · جواب على الجهاز بدون نت</div>');
      v.appendChild(countPill);
      var inp = el('<input class="ftin" type="search" placeholder="اكتب سؤالك… مثال: كم عدد الصلوات المفروضة؟" style="width:100%;padding:10px;border-radius:10px;border:1px solid #ccc;margin:8px 0">');
      v.appendChild(inp);
      var btn = el('<button class="ftbtn">اسأل</button>');
      v.appendChild(btn);
      var out = el('<div></div>');
      v.appendChild(out);
      v.appendChild(el('<div class="fthint">الجواب بيتجمّع من محتوى التطبيق نفسه، وكل جواب معاه اسم القسم اللي جاي منه.</div>'));

      try {
        if (W.FT_api && W.FT_api.ensure) W.FT_api.ensure(function () {
          readCards.cache = null; IDX = null;
          var n = readCards().length;
          countPill.textContent = ar(n) + ' كارت · جواب على الجهاز بدون نت';
        });
      } catch (e) {}
      function run() {
        var q = trimSp(inp.value || '');
        out.innerHTML = '';
        if (!q) return;
        var res = ask(q, 3);
        if (!res.length) {
          out.appendChild(el('<div class="fthint">مفيش جواب قريب من السؤال ده. جرّب كلمات أقل أو أوضح.</div>'));
          return;
        }
        out.appendChild(el('<div class="ftpill">أقرب ' + ar(res.length) + ' جواب</div>'));
        res.forEach(function (r, i) {
          out.appendChild(el('<div class="ftcard"><div class="ftpill">' + esc(r.section) + '</div><div class="ftq">' + esc(r.text) + '</div></div>'));
        });
        var st = jget(KEY, { hist: [] });
        if (!st.hist) st.hist = [];
        if (st.hist.indexOf(q) < 0) st.hist.unshift(q);
        st.hist = st.hist.slice(0, 6);
        jset(KEY, st);
      }
      btn.onclick = run;
      inp.onchange = run;

      var st = jget(KEY, { hist: [] });
      if (st && st.hist && st.hist.length) {
        v.appendChild(el('<div class="fthint">آخر أسئلة:</div>'));
        st.hist.forEach(function (h) {
          var c = el('<div class="ftrow"><span class="t">' + esc(h) + '</span><span class="c">اسأل</span></div>');
          c.onclick = function () { inp.value = h; run(); };
          v.appendChild(c);
        });
      }
    });
  }

  W.__NITEST_ASK = {
    normalize: normalize, qKeys: qKeys, readCards: readCards, buildIndex: buildIndex,
    ask: function (cards, q, n) { IDX = buildIndex(cards); return ask(q, n); },
    reset: function () { IDX = null; readCards.cache = null; }
  };

  var registered = 0;
  function reg() {
    if (registered) return true;
    var arr = W.__FT_FEATURES;
    if (!arr) return false;
    arr.push({ key: 'ask', title: 'اسأل', sub: 'اكتب سؤالك والجواب من محتوى التطبيق', run: main });
    registered = 1;
    return true;
  }
  if (!reg()) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', reg);
    var tries = 0, t = setInterval(function () { if (reg() || ++tries > 200) clearInterval(t); }, 50);
  }
})();
