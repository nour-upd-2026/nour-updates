/* صح ولا غلط: أسئلة سريعة بتتولّد من الكروت — نسخة صح ونسخة غلط بتبديل كلمة مفتاحية.
   بيقرا SECTIONS وبياخد أسماء الأقسام من SECMETA، وكل إجابة بتتسجل في feat.qlog المشترك.
   ملف مستقل: بيسجّل مميزاته في __FT_FEATURES بعد ما feat.js يجهز، وما بيعدّلش feat.js ولا app.js.
   التخزين: feat.qlog + feat.truefalse */
(function () {
  'use strict';
  var W = window;
  if (W.__NOOR_TF__) return;
  W.__NOOR_TF__ = 1;

  function el(h) { var d = document.createElement('div'); d.innerHTML = String(h).trim(); return d.firstChild; }
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ar(n) { try { return Number(n).toLocaleString('ar-EG'); } catch (e) { return String(n); } }
  function jget(k, d) { try { var v = W.localStorage.getItem(k); return (v === null || v === undefined) ? d : JSON.parse(v); } catch (e) { return d; } }
  function jset(k, v) { try { W.localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  var KEY = 'feat.truefalse', LOG = 'feat.qlog';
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
  function words(s) { var a = normalize(s).split(' '), o = [], i; for (i = 0; i < a.length; i++) { if (a[i]) o.push(a[i]); } return o; }
  function bigrams(s) { var n = normalize(s).replace(/\s+/g, ''), o = [], i; for (i = 0; i < n.length - 1; i++) o.push(n.substr(i, 2)); return o; }
  function dice(a, b) {
    var x = bigrams(a), y = bigrams(b), m = {}, inter = 0, i;
    if (!x.length || !y.length) return 0;
    for (i = 0; i < x.length; i++) m[x[i]] = (m[x[i]] || 0) + 1;
    for (i = 0; i < y.length; i++) { if (m[y[i]]) { inter++; m[y[i]]--; } }
    return (2 * inter) / (x.length + y.length);
  }

  function keyCandidates(text) {
    var t = words(text), out = [], i, w;
    for (i = 0; i < t.length; i++) {
      w = t[i];
      if (/[0-9]/.test(w)) { out.push({ word: w, score: 100 + w.length }); continue; }
      if (w.length < 3 || STOPMAP[w]) continue;
      if (w.length <= 5 && /^[وف]/.test(w)) continue;
      out.push({ word: w, score: w.length * 2 });
    }
    out.sort(function (a, b) { return b.score - a.score; });
    return out;
  }
  function pickKey(text) { var c = keyCandidates(text); return c.length ? c[0].word : null; }

  function findRaw(text, word) {
    var re = /[^\s]+/g, m, j, target = normalize(word), parts, offset, idx;
    while ((m = re.exec(text)) !== null) {
      if (normalize(m[0]) === target) return { word: m[0], index: m.index };
      parts = m[0].split(/[^\u0621-\u064A0-9]+/);
      offset = m.index;
      for (j = 0; j < parts.length; j++) {
        if (parts[j] && normalize(parts[j]) === target) {
          idx = text.indexOf(parts[j], offset);
          if (idx >= 0) return { word: parts[j], index: idx };
        }
        offset += parts[j].length;
      }
    }
    return null;
  }
  function replaceOnce(text, word, repl) {
    var hit = findRaw(text, word);
    if (!hit) return null;
    return text.slice(0, hit.index) + repl + text.slice(hit.index + hit.word.length);
  }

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

  function build(card, pool) {
    var key = pickKey(card.text);
    if (!key) return null;
    var other = null, i, w;
    for (i = 0; i < pool.length && !other; i++) {
      if (pool[i].id === card.id) continue;
      if (pool[i].section !== card.section) continue;
      w = pickKey(pool[i].text);
      if (!w || w === key || dice(w, key) > 0.5) continue;
      other = w;
    }
    if (!other) return null;
    var falseText = replaceOnce(card.text, key, other);
    if (!falseText) return null;
    return { cardId: card.id, section: card.section, trueText: card.text, falseText: falseText, right: key, wrong: other, explain: card.text };
  }

  function logAnswer(section, ok, qid) {
    var log = jget(LOG, []);
    if (!log || typeof log.length !== 'number') log = [];
    log.push({ s: String(section || ''), ok: ok ? 1 : 0, q: String(qid || ''), t: Date.now() });
    if (log.length > 800) log = log.slice(log.length - 800);
    jset(LOG, log);
  }

  var stack = [];
  function screen(title, buildFn) {
    var ov = el('<div class="ftov"></div>');
    var bar = el('<div class="ftbar"><button class="ftback" aria-label="رجوع">\u2039</button><div class="fttitle">' + esc(title) + '</div><button class="ftx" aria-label="قفل">\u00D7</button></div>');
    var body = el('<div class="ftbody"></div>');
    ov.appendChild(bar); ov.appendChild(body);
    document.body.appendChild(ov);
    stack.push(ov);
    bar.querySelector('.ftback').onclick = function () { closeTop(); };
    bar.querySelector('.ftx').onclick = function () { closeAll(); };
    try { buildFn(body, ov); } catch (e) { body.appendChild(el('<div class="fthint">حصل خطأ في الشاشة: ' + esc(e.message) + '</div>')); }
    return ov;
  }
  function closeTop() { var ov = stack.pop(); if (ov && ov.parentNode) ov.parentNode.removeChild(ov); }
  function closeAll() { while (stack.length) closeTop(); }
  function rerun(fn) { closeAll(); fn(); }

  function main() {
    screen('صح ولا غلط', function (v) {
      v.innerHTML = '';
      var cards = readCards(), st = jget(KEY, {});
      if (!st || typeof st !== 'object') st = {};
      v.appendChild(el('<div class="ftpill">' + ar(cards.length) + ' كارت · أسئلة بتتولّد على الجهاز</div>'));
      v.appendChild(el('<div class="fthint">صح ' + ar(st.right || 0) + ' · غلط ' + ar(st.wrong || 0) + '</div>'));
      if (cards.length < 4) {
        v.appendChild(el('<div class="fthint">المحتوى المتاح مش كفاية لتوليد سؤال صح/غلط.</div>'));
        return;
      }
      var b = el('<button class="ftbtn">هات سؤال</button>');
      b.onclick = function () { ask(cards); };
      v.appendChild(b);
      v.appendChild(el('<div class="fthint">السؤال الغلط بيتعمل بتبديل كلمة مفتاحية من نفس القسم، عشان الغلط يبقى مقنع.</div>'));
    });
  }

  function ask(cards) {
    var item = null, tries = 0, card;
    while (!item && tries < 30) {
      card = cards[Math.floor(Math.random() * cards.length)];
      item = build(card, cards);
      tries++;
    }
    if (!item) {
      screen('صح ولا غلط', function (v) {
        v.innerHTML = '';
        v.appendChild(el('<div class="fthint">مفيش كروت كفاية في نفس القسم لتوليد سؤال. جرّب قسم تاني.</div>'));
      });
      return;
    }
    var isTrue = Math.random() < 0.5;
    var shown = isTrue ? item.trueText : item.falseText;
    screen('صح ولا غلط', function (v) {
      v.innerHTML = '';
      v.appendChild(el('<div class="ftpill">' + esc(item.section) + '</div>'));
      v.appendChild(el('<div class="ftcard"><div class="ftq">' + esc(shown) + '</div></div>'));
      var done = 0;
      function answer(saysTrue) {
        if (done) return;
        done = 1;
        var ok = (saysTrue === isTrue);
        var s = jget(KEY, {});
        if (ok) { s.right = (s.right || 0) + 1; } else { s.wrong = (s.wrong || 0) + 1; }
        jset(KEY, s);
        logAnswer(item.section, ok, item.cardId);
        v.appendChild(el('<div class="ftcard"><div class="ftpill">' + (ok ? 'صح ✔' : 'غلط ✘') + '</div><div class="fta">' + (isTrue ? 'الجملة كانت صح.' : 'الجملة كانت غلط: «' + esc(item.wrong) + '» بدل «' + esc(item.right) + '».') + '</div><div class="ftsec">' + esc(item.explain) + '</div></div>'));
        var nb = el('<button class="ftbtn">سؤال تاني</button>');
        nb.onclick = function () { rerun(function () { ask(cards); }); };
        v.appendChild(nb);
      }
      var bt = el('<button class="ftbtn">صح</button>');
      bt.onclick = function () { answer(true); };
      v.appendChild(bt);
      var bf = el('<button class="ftbtn ghost">غلط</button>');
      bf.onclick = function () { answer(false); };
      v.appendChild(bf);
    });
  }

  W.__NITEST_TF = { readCards: readCards, build: build, pickKey: pickKey, logAnswer: logAnswer, reset: function () { readCards.cache = null; } };

  var registered = 0;
  function reg() {
    if (registered) return true;
    var arr = W.__FT_FEATURES;
    if (!arr) return false;
    arr.push({ key: 'truefalse_gen', title: 'صح ولا غلط', sub: 'أسئلة سريعة من محتواك', run: main });
    registered = 1;
    return true;
  }
  if (!reg()) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', reg);
    var tries = 0, t = setInterval(function () { if (reg() || ++tries > 200) clearInterval(t); }, 50);
  }
})();
