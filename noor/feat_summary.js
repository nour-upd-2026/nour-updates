/* ملخص القسم: أهم النقاط + «القسم في دقيقة» لكل قسم، بيتحسب على الجهاز من محتوى التطبيق.
   بيقرا SECTIONS و MCQ_K وبياخد أسماء الأقسام من SECMETA.
   ملف مستقل: بيسجّل مميزاته في __FT_FEATURES بعد ما feat.js يجهز، وما بيعدّلش feat.js ولا app.js.
   التخزين: feat.summary */
(function () {
  'use strict';
  var W = window;
  if (W.__NOOR_SUMMARY__) return;
  W.__NOOR_SUMMARY__ = 1;

  function el(h) { var d = document.createElement('div'); d.innerHTML = String(h).trim(); return d.firstChild; }
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ar(n) { try { return Number(n).toLocaleString('ar-EG'); } catch (e) { return String(n); } }
  function jget(k, d) { try { var v = W.localStorage.getItem(k); return (v === null || v === undefined) ? d : JSON.parse(v); } catch (e) { return d; } }
  function jset(k, v) { try { W.localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  var KEY = 'feat.summary';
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
  function splitSentences(text) {
    var parts = String(text).split(/[.؟!؛\n]+/), out = [], i, p;
    for (i = 0; i < parts.length; i++) { p = trimSp(parts[i]); if (p.length > 15) out.push(p); }
    return out;
  }

  /* ---------- قراءة محتوى ١٩.٥ ---------- */
  function secMeta() {
    var m = W.SECMETA || {}, a = m.k || [], out = [], i;
    for (i = 0; i < a.length; i++) { if (a[i] && a[i][0] !== undefined) out.push({ id: String(a[i][0]), name: String(a[i][1] || ''), count: Number(a[i][2] || 0) }); }
    return out;
  }
  function isStrArray(a) { return a && typeof a.length === 'number' && (a.length === 0 || typeof a[0] === 'string'); }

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

  function readSections() {
    if (readSections.cache) return readSections.cache;
    var cards = readCards(), by = {}, order = [], i, sec;
    for (i = 0; i < cards.length; i++) {
      sec = cards[i].section || 'عام';
      if (!by[sec]) { by[sec] = { id: sec, name: sec, count: 0, texts: [] }; order.push(sec); }
      by[sec].count++;
      by[sec].texts.push(cards[i].text);
    }
    var out = [], j;
    for (j = 0; j < order.length; j++) { out.push(by[order[j]]); }
    readSections.cache = out;
    return out;
  }

  /* ---------- الملخص ---------- */
  function weights(texts) {
    var df = {}, i, j, k, N = texts.length, w = {};
    for (i = 0; i < N; i++) {
      k = uniq(keys(texts[i]));
      for (j = 0; j < k.length; j++) df[k[j]] = (df[k[j]] || 0) + 1;
    }
    for (var t in df) { if (df.hasOwnProperty(t)) w[t] = Math.log((N + 1) / (1 + df[t])); }
    return w;
  }
  function scoreSentence(sent, w) {
    var t = keys(sent), sc = 0, i;
    if (!t.length) return 0;
    for (i = 0; i < t.length; i++) sc += (w[t[i]] || 0.6);
    return sc / Math.sqrt(t.length);
  }
  function summarize(texts, max) {
    max = max || 8;
    var w = weights(texts), sents = [], i, j;
    for (i = 0; i < texts.length; i++) {
      var s = splitSentences(texts[i]);
      for (j = 0; j < s.length; j++) sents.push({ text: s[j], pos: sents.length, score: scoreSentence(s[j], w) });
    }
    sents.sort(function (a, b) { return b.score - a.score; });
    var picked = [], out = [];
    for (i = 0; i < sents.length && picked.length < max; i++) {
      var dup = false;
      for (j = 0; j < picked.length; j++) { if (dice(picked[j].text, sents[i].text) > 0.55) { dup = true; break; } }
      if (!dup) picked.push(sents[i]);
    }
    picked.sort(function (a, b) { return a.pos - b.pos; });
    for (i = 0; i < picked.length; i++) out.push(picked[i].text);
    return out;
  }
  function oneMinute(texts) {
    var sents = [], i, j;
    for (i = 0; i < texts.length; i++) { var s = splitSentences(texts[i]); for (j = 0; j < s.length; j++) sents.push(s[j]); }
    if (sents.length < 6) return summarize(texts, 4);
    var third = Math.floor(sents.length / 3), parts = [sents.slice(0, third), sents.slice(third, 2 * third), sents.slice(2 * third)];
    var w = weights(texts), out = [], p, best, bestSc, t, sc;
    for (p = 0; p < parts.length; p++) {
      best = null; bestSc = -1;
      for (t = 0; t < parts[p].length; t++) {
        sc = scoreSentence(parts[p][t], w);
        if (sc > bestSc) { bestSc = sc; best = parts[p][t]; }
      }
      if (best) out.push(best);
    }
    var extra = summarize(texts, 5), i2;
    for (i2 = 0; i2 < extra.length && out.length < 5; i2++) {
      var dup = false;
      for (t = 0; t < out.length; t++) { if (dice(out[t], extra[i2]) > 0.55) { dup = true; break; } }
      if (!dup) out.push(extra[i2]);
    }
    return out;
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

  function main() {
    screen('ملخص القسم', function (v) {
      v.innerHTML = '';
      var secs = readSections(), i, row;
      if (!secs.length) {
        v.appendChild(el('<div class="fthint">مفيش محتوى متاح من الشاشة دي. افتح المميزة من جوه التطبيق وهيقرا الأقسام لوحدها.</div>'));
        return;
      }
      v.appendChild(el('<div class="ftpill">' + ar(secs.length) + ' قسم فيه محتوى · بدون نت</div>'));
      v.appendChild(el('<div class="fthint">اختار قسم، والتطبيق يعمل لك «القسم في دقيقة» وأهم النقاط.</div>'));
      for (i = 0; i < secs.length; i++) {
        (function (s) {
          row = el('<div class="ftrow"><span class="t">' + esc(s.name) + '</span><span class="c">' + ar(s.texts.length) + ' نص</span></div>');
          row.onclick = function () { openSection(s); };
          v.appendChild(row);
        })(secs[i]);
      }
    });
  }

  function openSection(s) {
    screen(s.name, function (v) {
      v.innerHTML = '';
      jset(KEY, { last: s.id });
      v.appendChild(el('<div class="ftpill">' + esc(s.name) + ' · ' + ar(s.texts.length) + ' نص</div>'));

      var quick = oneMinute(s.texts);
      var box = el('<div class="ftcard"><div class="ftpill">القسم في دقيقة</div></div>');
      for (var i = 0; i < quick.length; i++) { box.appendChild(el('<div class="fta">• ' + esc(quick[i]) + '</div>')); }
      v.appendChild(box);

      var full = summarize(s.texts, 10);
      var box2 = el('<div class="ftcard"><div class="ftpill">أهم النقاط</div></div>');
      for (var j = 0; j < full.length; j++) { box2.appendChild(el('<div class="fta">' + ar(j + 1) + '. ' + esc(full[j]) + '</div>')); }
      v.appendChild(box2);

      var b = el('<button class="ftbtn ghost">ملخص تاني (نقاط مختلفة)</button>');
      b.onclick = function () { rerun(function () { openSection(s); }); };
      v.appendChild(b);
    });
  }

  W.__NITEST_SUM = {
    readSections: readSections, summarize: summarize, oneMinute: oneMinute, splitSentences: splitSentences,
    reset: function () { readSections.cache = null; }
  };

  var registered = 0;
  function reg() {
    if (registered) return true;
    var arr = W.__FT_FEATURES;
    if (!arr) return false;
    arr.push({ key: 'summary', title: 'ملخص القسم', sub: 'أهم النقاط والقسم في دقيقة', run: main });
    registered = 1;
    return true;
  }
  if (!reg()) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', reg);
    var tries = 0, t = setInterval(function () { if (reg() || ++tries > 200) clearInterval(t); }, 50);
  }
})();
