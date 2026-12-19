/* مولّد الأسئلة: بيسحب أسئلة حقيقية من بنوك التطبيق (MCQ_K) مع غلطاتها وشرحها،
   ولو مفيش بنوك بيولّد أسئلة من نصوص SECTIONS، ولو مفيش محتوى بيولّد من نص بيلصقه المستخدم.
   ملف مستقل: بيسجّل مميزاته في __FT_FEATURES بعد ما feat.js يجهز، وما بيعدّلش feat.js ولا app.js.
   التخزين: feat.quizgen */
(function () {
  'use strict';
  var W = window;
  if (W.__NOOR_QUIZGEN__) return;
  W.__NOOR_QUIZGEN__ = 1;

  function el(h) { var d = document.createElement('div'); d.innerHTML = String(h).trim(); return d.firstChild; }
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ar(n) { try { return Number(n).toLocaleString('ar-EG'); } catch (e) { return String(n); } }
  function jget(k, d) { try { var v = W.localStorage.getItem(k); return (v === null || v === undefined) ? d : JSON.parse(v); } catch (e) { return d; } }
  function jset(k, v) { try { W.localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  var KEY = 'feat.quizgen';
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
      if (w.length <= 4 && /^[بكل]/.test(w)) continue;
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

  function mcq(card, pool) {
    var key = pickKey(card.text);
    if (!key) return null;
    var stem = replaceOnce(card.text, key, '______');
    if (!stem) return null;
    var seen = {}, normText = normalize(card.text), out = [], i, w;
    seen[key] = 1;
    for (i = 0; i < pool.length && out.length < 3; i++) {
      if (pool[i].id === card.id) continue;
      w = pickKey(pool[i].text);
      if (!w || seen[w]) continue;
      if (normText.indexOf(normalize(w)) >= 0) continue;
      if (dice(w, key) > 0.6) continue;
      seen[w] = 1;
      out.push(w);
    }
    if (out.length < 3) return null;
    return assemble(card.id, stem, key, out, card.text, card.section);
  }

  function assemble(id, stem, answer, wrong, explain, section) {
    var choices = [answer].concat(wrong.slice(0, 3)), order = [], i, j, tmp, shuffled = [], answerIndex = -1;
    for (i = 0; i < choices.length; i++) order.push(i);
    for (i = order.length - 1; i > 0; i--) { j = Math.floor(Math.random() * (i + 1)); tmp = order[i]; order[i] = order[j]; order[j] = tmp; }
    for (i = 0; i < order.length; i++) {
      shuffled.push(choices[order[i]]);
      if (order[i] === 0) answerIndex = i;
    }
    return { type: 'mcq', cardId: id, stem: stem, choices: shuffled, answerIndex: answerIndex, answer: answer, explain: explain, section: section || '' };
  }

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

  var CAP = 80000;
  function readQuestions() {
    if (readQuestions.cache) return readQuestions.cache;
    var out = [], names = secNames(), M = W.MCQ_K || {}, S = W.SECTIONS || {}, key, i, b, r, rows, q, a, wrong, k, explain, topic, sec;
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
        if (isRefText(a)) continue;
        wrong = [];
        if (r[3] && typeof r[3].length === 'number') {
          for (k = 0; k < r[3].length; k++) {
            if (typeof b.s[r[3][k]] === 'string' && !isRefText(b.s[r[3][k]])) { wrong.push(b.s[r[3][k]]); }
          }
        }
        explain = (typeof r[4] === 'number' && r[4] >= 0 && typeof b.s[r[4]] === 'string') ? b.s[r[4]] : '';
        topic = (typeof r[6] === 'number' && r[6] >= 0 && typeof b.s[r[6]] === 'string') ? b.s[r[6]] : '';
        sec = secNameOf([rows[i * 2], rows[i * 2 + 1]], names);
        out.push({ id: key + '|' + i, section: sec, q: suraText(q), a: suraText(a), wrong: wrong, explain: explain, topic: topic });
      }
    }
    readQuestions.cache = out;
    return out;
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
  function splitSentences(text) {
    var parts = String(text).split(/[.؟!؛\n]+/), out = [], i, p;
    for (i = 0; i < parts.length; i++) { p = trimSp(parts[i]); if (p.length > 12) out.push(p); }
    return out;
  }
  function fromText(text) {
    var s = splitSentences(text), out = [], i;
    for (i = 0; i < s.length; i++) out.push({ id: 'p' + i, section: 'نص ألصقته', text: s[i] });
    return out;
  }
  function source() {
    var st = jget(KEY, {}), qs = readQuestions();
    if (qs.length) return { mode: 'real', items: qs };
    var cs = readCards();
    if (cs.length >= 4) return { mode: 'gen', items: cs };
    if (st && typeof st.text === 'string' && splitSentences(st.text).length >= 4) return { mode: 'text', items: fromText(st.text) };
    return { mode: 'none', items: [] };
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

  function stats() { var s = jget(KEY, {}); if (!s || typeof s !== 'object') s = {}; if (typeof s.right !== 'number') s.right = 0; if (typeof s.wrong !== 'number') s.wrong = 0; return s; }

  function main() {
    screen('مولّد الأسئلة', function (v) {
      v.innerHTML = '';
      var s = stats(), src = source();
      var label = src.mode === 'real' ? ('أسئلة جاهزة من التطبيق · ' + ar(src.items.length)) :
        (src.mode === 'gen' ? ('مولّد من نصوص التطبيق · ' + ar(src.items.length) + ' نص') :
          (src.mode === 'text' ? ('من نص ألصقته · ' + ar(src.items.length) + ' جملة') : 'مفيش مصدر'));
      v.appendChild(el('<div class="ftpill">' + esc(label) + '</div>'));
      v.appendChild(el('<div class="fthint">صح ' + ar(s.right) + ' · غلط ' + ar(s.wrong) + ' — كل حاجة بتتولّد على الجهاز من غير نت.</div>'));

      if (src.mode !== 'none') {
        var b = el('<button class="ftbtn">هات سؤال</button>');
        b.onclick = function () { ask(src); };
        v.appendChild(b);
      } else {
        v.appendChild(el('<div class="fthint">مفيش محتوى متاح من الشاشة دي. الصق نص تحت والمولّد يعمل منه أسئلة.</div>'));
      }

      v.appendChild(el('<div class="fthint">أو الصق نص هنا:</div>'));
      var ta = el('<textarea class="ftin" style="width:100%;min-height:90px;padding:10px;border-radius:10px;border:1px solid #ccc"></textarea>');
      var st = jget(KEY, {});
      if (st && typeof st.text === 'string') ta.value = st.text;
      v.appendChild(ta);
      var bs = el('<button class="ftbtn ghost">استخدم النص ده</button>');
      bs.onclick = function () { var s2 = jget(KEY, {}); s2.text = ta.value || ''; jset(KEY, s2); rerun(main); };
      v.appendChild(bs);
    });
  }

  function ask(src) {
    var q = null, tries = 0, item, same, i, cards;
    if (src.mode === 'real') {
      while (tries < 20) {
        item = src.items[Math.floor(Math.random() * src.items.length)];
        var wrong = (item.wrong || []).slice(0, 3);
        if (wrong.length < 3) {
          /* تكميل الغلطات من إجابات نفس القسم */
          var pool = src.items, seen = {};
          seen[normalize(item.a)] = 1;
          for (i = 0; i < wrong.length; i++) seen[normalize(wrong[i])] = 1;
          for (i = 0; i < pool.length && wrong.length < 3; i++) {
            if (pool[i].section !== item.section) continue;
            var cand = pool[i].a;
            if (!cand || seen[normalize(cand)]) continue;
            seen[normalize(cand)] = 1;
            wrong.push(cand);
          }
        }
        if (wrong.length >= 3 && item.q && item.a) { q = assemble(item.id, item.q, item.a, wrong, item.explain, item.section); break; }
        tries++;
      }
    } else if (src.mode === 'gen') {
      cards = src.items;
      while (!q && tries < 25) {
        var card = cards[Math.floor(Math.random() * cards.length)];
        same = [];
        for (i = 0; i < cards.length; i++) { if (cards[i].section === card.section) same.push(cards[i]); }
        if (same.length < 4) same = cards;
        q = mcq(card, same);
        tries++;
      }
    } else if (src.mode === 'text') {
      cards = src.items;
      while (!q && tries < 25) {
        var c2 = cards[Math.floor(Math.random() * cards.length)];
        q = mcq(c2, cards);
        tries++;
      }
    }
    if (!q) {
      screen('مولّد الأسئلة', function (v) {
        v.innerHTML = '';
        v.appendChild(el('<div class="fthint">المحتوى المتاح مش كفاية لسؤال بأربع اختيارات. جرّب نص أطول أو قسم تاني.</div>'));
      });
      return;
    }
    screen('سؤال', function (v) {
      v.innerHTML = '';
      v.appendChild(el('<div class="ftpill">' + esc(q.section || '') + '</div>'));
      v.appendChild(el('<div class="ftcard"><div class="ftq">' + esc(q.stem) + '</div></div>'));
      var done = 0;
      q.choices.forEach(function (c, idx) {
        var b = el('<button class="ftbtn' + (idx ? ' ghost' : '') + '">' + esc(c) + '</button>');
        b.onclick = function () {
          if (done) return;
          done = 1;
          var s = jget(KEY, {});
          if (idx === q.answerIndex) { s.right = (s.right || 0) + 1; } else { s.wrong = (s.wrong || 0) + 1; }
          jset(KEY, s);
          var card = el('<div class="ftcard"><div class="ftpill">' + (idx === q.answerIndex ? 'صح ✔' : 'غلط ✘') + '</div><div class="fta">الإجابة: ' + esc(q.answer) + '</div>' + (q.explain ? '<div class="ftsec">' + esc(q.explain) + '</div>' : '') + '</div>');
          v.appendChild(card);
          var nb = el('<button class="ftbtn">سؤال تاني</button>');
          nb.onclick = function () { rerun(function () { ask(src); }); };
          v.appendChild(nb);
        };
        v.appendChild(b);
      });
    });
  }

  W.__NITEST_QUIZ = {
    mcq: mcq, pickKey: pickKey, fromText: fromText, splitSentences: splitSentences,
    readQuestions: readQuestions, readCards: readCards, assemble: assemble,
    reset: function () { readQuestions.cache = null; readCards.cache = null; }
  };

  var registered = 0;
  function reg() {
    if (registered) return true;
    var arr = W.__FT_FEATURES;
    if (!arr) return false;
    arr.push({ key: 'quizgen_alt', title: 'مولّد الأسئلة', sub: 'أسئلة بأربع اختيارات من محتوى التطبيق', run: main });
    registered = 1;
    return true;
  }
  if (!reg()) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', reg);
    var tries = 0, t = setInterval(function () { if (reg() || ++tries > 200) clearInterval(t); }, 50);
  }
})();
