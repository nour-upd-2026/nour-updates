/* سؤال اليوم: سؤال واحد وبطاقة واحدة كل يوم، الاختيار ثابت طول اليوم وبيتغير بكرة — أوفلاين بالكامل.
   الأصل: feat_daily.js من صاحب المحتوى (8,298 بايت). التعديلات اللي لزمت عشان يشتغل جوه التطبيق:
   ١) صفوف البنك في التطبيق شكلها [فاضي، سؤال، جواب، غلط[]، شرح، ...] مش [سؤال، جواب، غلط، شرح] — القراءة بقت r[1],r[2],r[3],r[4].
   ٢) اسم القسم بقى من SECTIONS + SECMETA بدل تخمين من اسم المفتاح (كان بيطلع «cards_40» بدل «مسار المريض»).
   ٣) البطاقة بقت من EDU_CARDS (١٨٠ بطاقة) بدل SECTIONS لأن SECTIONS أرقام مش نصوص.
   ٤) المفتاح بقى daily1 لأن daily محجوز في feat.js.
   ٥) بنستنى ensureMCQ يجهّز بنوك data/q قبل ما نختار.
   التخزين: feat.dailyq */
(function () {
  'use strict';
  var W = window;
  if (W.__NOOR_DAILY1__) return;
  W.__NOOR_DAILY1__ = 1;

  function el(h) { var d = document.createElement('div'); d.innerHTML = String(h).trim(); return d.firstChild; }
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function jget(k, d) { try { var v = W.localStorage.getItem(k); return (v === null || v === undefined) ? d : JSON.parse(v); } catch (e) { return d; } }
  function jset(k, v) { try { W.localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function p2(n) { n = Math.floor(n); return (n < 10 ? '0' : '') + n; }
  function dayKey(d) { d = d || new Date(); return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); }

  var KEY = 'feat.dailyq';
  function secNames() {
    var m = {}, meta = W.SECMETA || {}, a = meta.k || [], b = meta.p || [], i;
    for (i = 0; i < a.length; i++) { if (a[i] && a[i][0] !== undefined) m[String(a[i][0])] = String(a[i][1] || ''); }
    for (i = 0; i < b.length; i++) { if (b[i] && b[i][0] !== undefined) m[String(b[i][0])] = String(b[i][1] || ''); }
    return m;
  }
  function rowSection(key, i, names) {
    var sk = (W.SECTIONS || {})[key], sid = sk ? sk[i * 2] : undefined;
    if (sid === undefined) return '';
    return names[String(sid)] || '';
  }
  function isStrArray(a) { return a && typeof a.length === 'number' && (a.length === 0 || typeof a[0] === 'string'); }
  var CAP = 60000;

  function readQuestions() {
    if (readQuestions.cache && W.MCQ_READY !== false) return readQuestions.cache;
    var out = [], names = secNames(), M = W.MCQ_K || {}, key, i, b, row, q, a, wrong, k, explain;
    for (key in M) {
      if (!M.hasOwnProperty(key)) continue;
      b = M[key];
      if (!b || !isStrArray(b.s) || !b.r || typeof b.r.length !== 'number') continue;
      for (i = 0; i < b.r.length && out.length < CAP; i++) {
        row = b.r[i];
        if (!row || row.length < 4) continue;
        q = b.s[row[1]]; a = b.s[row[2]];
        if (typeof q !== 'string' || typeof a !== 'string' || q.length < 5) continue;
        wrong = [];
        if (row[3] && typeof row[3].length === 'number') {
          for (k = 0; k < row[3].length; k++) if (typeof b.s[row[3][k]] === 'string') wrong.push(b.s[row[3][k]]);
        }
        explain = (row[4] >= 0 && typeof b.s[row[4]] === 'string') ? b.s[row[4]] : '';
        out.push({ id: key + ':' + i, section: rowSection(key, i, names), q: q, a: a, wrong: wrong, explain: explain });
      }
    }
    readQuestions.cache = out;
    return out;
  }
  function readCards() {
    if (readCards.cache) return readCards.cache;
    var out = [], E = W.EDU_CARDS || {}, fields = ['tafsir', 'hadith', 'akhlaq'], f, i, c, arr;
    for (f = 0; f < fields.length; f++) {
      arr = E[fields[f]] || [];
      for (i = 0; i < arr.length && out.length < CAP; i++) {
        c = arr[i];
        if (!c || !c.body) continue;
        out.push({ section: c.field || '', text: (c.title ? c.title + ' — ' : '') + c.body, source: c.source || '' });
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

  function render() {
    screen('سؤال اليوم', function (v) {
      v.innerHTML = '';
      var qs = readQuestions(), cards = readCards(), st = state(), dk = dayKey();
      var q = pick(qs, 'q'), card = pick(cards, 'c');

      v.appendChild(el('<div class="ftpill">' + esc(dk) + (st.done[dk] ? ' · خلصت النهاردة ✔' : '') + '</div>'));

      if (q) {
        var choices = [q.a].concat(q.wrong.slice(0, 3)), i, j, tmp, order = [], shuffled = [], answerIndex = -1;
        for (i = 0; i < choices.length; i++) order.push(i);
        var seed = hash(dk + '|' + q.id);
        for (i = order.length - 1; i > 0; i--) { j = (seed + i * 7) % (i + 1); tmp = order[i]; order[i] = order[j]; order[j] = tmp; }
        for (i = 0; i < order.length; i++) { shuffled.push(choices[order[i]]); if (order[i] === 0) answerIndex = i; }

        v.appendChild(el('<div class="ftcard"><div class="ftpill">سؤال النهاردة' + (q.section ? ' · ' + esc(q.section) : '') + '</div><div class="ftq">' + esc(q.q) + '</div></div>'));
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
        v.appendChild(el('<div class="ftcard"><div class="ftpill">بطاقة النهاردة' + (card.section ? ' · ' + esc(card.section) : '') + '</div><div class="ftq">' + esc(card.text) + '</div></div>'));
        var bm = el('<button class="ftbtn ghost">حفظتها ✔</button>');
        bm.onclick = function () {
          var s = state();
          s.cardDone = dk;
          jset(KEY, s);
          rerun(render);
        };
        v.appendChild(bm);
      }

      v.appendChild(el('<div class="fthint">السؤال والبطاقة بيتغيروا كل يوم، والاختيار ثابت طول اليوم على نفس الجهاز.</div>'));
    });
  }

  function main() {
    if (W.MCQ_READY || typeof W.ensureMCQ !== 'function') { render(); return; }
    screen('سؤال اليوم', function (v) {
      v.appendChild(el('<div class="fthint">بنجهّز سؤال النهاردة…</div>'));
      W.ensureMCQ(function () { closeAll(); render(); }, function (a, b) {
        var h = v.querySelector('.fthint');
        if (h) h.textContent = 'بنجهّز سؤال النهاردة… ' + a + ' / ' + b;
      });
    });
  }

  W.__NITEST_DAILY1 = {
    readQuestions: readQuestions, readCards: readCards, pick: pick, dayKey: dayKey, hash: hash,
    reset: function () { readQuestions.cache = null; readCards.cache = null; }
  };

  var registered = 0;
  function reg() {
    if (registered) return true;
    var arr = W.__FT_FEATURES;
    if (!arr) return false;
    arr.push({ key: 'daily1', title: 'سؤال اليوم — متابعة يومية', sub: 'سؤال وبطاقة كل يوم', run: main });
    registered = 1;
    return true;
  }
  if (!reg()) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', reg);
    var tries = 0, t = setInterval(function () { if (reg() || ++tries > 200) clearInterval(t); }, 50);
  }
})();
