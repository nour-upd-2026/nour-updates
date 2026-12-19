/* سؤال اليوم: سؤال واحد وبطاقة واحدة كل يوم، الاختيار ثابت طول اليوم وبيتغير بكرة — أوفلاين بالكامل.
   بيقرا SECTIONS و MCQ_K وبياخد أسماء الأقسام من SECMETA.
   ملف مستقل: بيسجّل مميزاته في __FT_FEATURES بعد ما feat.js يجهز، وما بيعدّلش feat.js ولا app.js.
   التخزين: feat.daily */
(function () {
  'use strict';
  var W = window;
  if (W.__NOOR_DAILY__) return;
  W.__NOOR_DAILY__ = 1;

  function el(h) { var d = document.createElement('div'); d.innerHTML = String(h).trim(); return d.firstChild; }
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ar(n) { try { return Number(n).toLocaleString('ar-EG'); } catch (e) { return String(n); } }
  function jget(k, d) { try { var v = W.localStorage.getItem(k); return (v === null || v === undefined) ? d : JSON.parse(v); } catch (e) { return d; } }
  function jset(k, v) { try { W.localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function p2(n) { n = Math.floor(n); return (n < 10 ? '0' : '') + n; }
  function arDate(key) {
    var p = String(key).split('-');
    if (p.length !== 3) return String(key);
    return ar(p[2]) + '/' + ar(p[1]) + '/' + ar(p[0]);
  }
  function dayKey(d) { d = d || new Date(); return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); }

  var KEY = 'feat.daily';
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

  /* اختيار ثابت طول اليوم */
  function hash(s) { var h = 0, i; for (i = 0; i < s.length; i++) { h = (h * 31 + s.charCodeAt(i)) % 1000003; } return h; }
  function pick(arr, salt) { if (!arr || !arr.length) return null; return arr[hash(dayKey() + '|' + salt) % arr.length]; }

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

  function state() { var s = jget(KEY, {}); if (!s || typeof s !== 'object') s = {}; if (!s.done || typeof s.done !== 'object') s.done = {}; return s; }

  function main() {
    screen('سؤال اليوم', function (v) {
      v.innerHTML = '';
      var qs = readQuestions(), cards = readCards(), st = state(), dk = dayKey();
      var q = pick(qs, 'q'), card = pick(cards, 'c');

      v.appendChild(el('<div class="ftpill">' + esc(arDate(dk)) + (st.done[dk] ? ' · خلصت النهاردة ✔' : '') + '</div>'));

      if (q) {
        var choices = [q.a].concat(q.wrong.slice(0, 3)), i, j, tmp, order = [], shuffled = [], answerIndex = -1;
        for (i = 0; i < choices.length; i++) order.push(i);
        var seed = hash(dk + '|' + q.id);
        for (i = order.length - 1; i > 0; i--) { j = (seed + i * 7) % (i + 1); tmp = order[i]; order[i] = order[j]; order[j] = tmp; }
        for (i = 0; i < order.length; i++) { shuffled.push(choices[order[i]]); if (order[i] === 0) answerIndex = i; }

        v.appendChild(el('<div class="ftcard"><div class="ftpill">سؤال النهاردة · ' + esc(q.section) + '</div><div class="ftq">' + esc(q.q) + '</div></div>'));
        var done = 0;
        shuffled.forEach(function (c, idx) {
          var b = el('<button class="ftbtn' + (idx ? ' ghost' : '') + '">' + esc(c) + '</button>');
          b.onclick = function () {
            if (done) return;
            done = 1;
            var s = state();
            s.done[dk] = 1;
            s.lastRight = (idx === answerIndex);
            jset(KEY, s);
            v.appendChild(el('<div class="ftcard"><div class="ftpill">' + (idx === answerIndex ? 'صح ✔' : 'غلط ✘') + '</div><div class="fta">الإجابة: ' + esc(q.a) + '</div>' + (q.explain ? '<div class="ftsec">' + esc(q.explain) + '</div>' : '') + '</div>'));
          };
          v.appendChild(b);
        });
      } else {
        v.appendChild(el('<div class="fthint">مفيش أسئلة متاحة من الشاشة دي.</div>'));
      }

      if (card) {
        v.appendChild(el('<div class="ftcard"><div class="ftpill">بطاقة النهاردة · ' + esc(card.section) + '</div><div class="ftq">' + esc(card.text) + '</div></div>'));
        var bm = el('<button class="ftbtn ghost">حفظتها ✔</button>');
        bm.onclick = function () {
          var s = state();
          s.cardDone = dk;
          jset(KEY, s);
          rerun(main);
        };
        v.appendChild(bm);
      }

      v.appendChild(el('<div class="fthint">السؤال والبطاقة بيتغيروا كل يوم، والاختيار ثابت طول اليوم على نفس الجهاز.</div>'));
    });
  }

  W.__NITEST_DAILY = {
    readQuestions: readQuestions, readCards: readCards, pick: pick, dayKey: dayKey, hash: hash,
    reset: function () { readQuestions.cache = null; readCards.cache = null; }
  };

  var registered = 0;
  function reg() {
    if (registered) return true;
    var arr = W.__FT_FEATURES;
    if (!arr) return false;
    arr.push({ key: 'daily', title: 'سؤال اليوم — سؤال وبطاقة', sub: 'سؤال وبطاقة كل يوم', run: main });
    registered = 1;
    return true;
  }
  if (!reg()) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', reg);
    var tries = 0, t = setInterval(function () { if (reg() || ++tries > 200) clearInterval(t); }, 50);
  }
})();
