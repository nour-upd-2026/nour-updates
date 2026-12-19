/* feat_reciterid.js — التعرف على القارئ من بيانات التطبيق.
   ملف مستقل: مابيلمسش feat.js ولا app.js. بيتسجل في FEATURES بعد ما feat.js يجهز.
   مفيش تسجيلات صوتية للقراء في التطبيق، فالتعرف هنا من بيانات القراء ورواتهم في بطاقات التطبيق
   (cards_32 / قسم «القراء العشرة ورواتهم»، المصدر: النشر لابن الجزري) — أوفلاين بالكامل.
   التخزين: feat.reciterid.* */
(function () {
  'use strict';
  var W = window;
  if (W.__FT_RECITERID__) return;
  W.__FT_RECITERID__ = 1;

  var ARD = '٠١٢٣٤٥٦٧٨٩';
  function ad(s) { return String(s).replace(/[0-9]/g, function (c) { return ARD.charAt(+c); }); }
  function ar(n) { try { return Number(n).toLocaleString('ar-EG'); } catch (e) { return String(n); } }
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function mk(h) { var d = document.createElement('div'); d.innerHTML = String(h).trim(); return d.firstChild; }
  function jget(k, d) { try { var v = W.localStorage.getItem('feat.' + k); return (v === null || v === undefined) ? d : JSON.parse(v); } catch (e) { return d; } }
  function jset(k, v) { try { W.localStorage.setItem('feat.' + k, JSON.stringify(v)); } catch (e) {} }

  var COMPOUND = /^(ابن|أبي|أبو|عبد|امرؤ)$/;
  function parseNarrators(text) {
    var m = /وراوياه\s*:\s*([^.،]+)/.exec(String(text || ''));
    if (!m) return [];
    var words = m[1].replace(/[.،]\s*$/, '').trim().split(/\s+/), items = [], i;
    for (i = 0; i < words.length; i++) {
      var w = words[i];
      if (!w) continue;
      if (w.length > 2 && w.charAt(0) === '\u0648' && !(items.length && COMPOUND.test(items[items.length - 1]))) {
        items.push(w.slice(1));
      } else if (items.length) {
        items[items.length - 1] += ' ' + w;
      } else {
        items.push(w);
      }
    }
    return items;
  }

  var DATA = null;
  function parseCards() {
    var K = W.MCQ_K || {}, S = W.SECTIONS || {};
    var o = K['cards_32'], sk = S['cards_32'];
    if (!o || !o.s || !o.r || !sk || !sk.length) return null;
    var imams = [], i;
    for (i = 0; i < o.r.length; i++) {
      if (sk[i * 2 + 1] !== 5544) continue;
      var r = o.r[i], q = String(o.s[r[1]] || ''), a = String(o.s[r[2]] || '');
      if (!/وراوياه/.test(a)) continue;
      var list = parseNarrators(a);
      var death = /توفي سنة\s+([^.]+?)\s+من الهجرة/.exec(a);
      var region = /ال(مدني|مكي|بصري|شامي|كوفي)/.exec(q);
      imams.push({ name: q, text: a, narrators: list, death: death ? death[1].trim() : '', region: region ? ('ال' + region[1]) : '' });
    }
    if (imams.length < 4) return null;
    DATA = { imams: imams };
    return DATA;
  }
  function ensureCards(cb) {
    if (W.MCQ_K && W.MCQ_K['cards_32'] && W.SECTIONS && W.SECTIONS['cards_32']) return cb(parseCards());
    var sc = document.createElement('script');
    sc.src = 'data/q/cards_32.js';
    sc.onload = function () { cb(parseCards()); };
    sc.onerror = function () { cb(null); };
    document.body.appendChild(sc);
  }

  function shell(title, rootFn) {
    var ov = mk('<div class="ftov"></div>');
    var bar = mk('<div class="ftbar"><button class="ftback" aria-label="رجوع">\u2039</button><div class="fttitle">' + esc(title) + '</div><button class="ftx" aria-label="قفل">\u00D7</button></div>');
    var body = mk('<div class="ftbody"></div>');
    ov.appendChild(bar); ov.appendChild(body);
    document.body.appendChild(ov);
    var stack = [], cur = null;
    function draw(fn, t, push) {
      if (push !== false && cur) stack.push(cur);
      cur = { fn: fn, t: t };
      bar.querySelector('.fttitle').textContent = t;
      body.innerHTML = '';
      try { fn(body); } catch (e) { body.appendChild(mk('<div class="fthint">حصل خطأ في الشاشة: ' + esc(e.message) + '</div>')); }
      body.scrollTop = 0;
    }
    bar.querySelector('.ftback').onclick = function () {
      if (stack.length) { var p = stack.pop(); draw(p.fn, p.t, false); }
      else if (ov.parentNode) ov.parentNode.removeChild(ov);
    };
    bar.querySelector('.ftx').onclick = function () { if (ov.parentNode) ov.parentNode.removeChild(ov); };
    draw(rootFn, title, false);
    return { go: draw, ov: ov, body: body };
  }

  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  function run() {
    var best = jget('reciterid.best', 0) || 0;
    var api = shell('التعرف على القارئ', root);

    function root(v) {
      v.innerHTML = '';
      var D = DATA;
      if (!D) {
        v.appendChild(mk('<div class="fthint">بيانات القراء بتتحمّل من محتوى التطبيق.</div>'));
        ensureCards(function (d) { if (d) api.go(root, 'التعرف على القارئ'); });
        return;
      }
      v.appendChild(mk('<div class="ftpill">' + ar(D.imams.length) + ' قراءة · أفضل نتيجة ' + ar(best) + ' من ١٠</div>'));
      v.appendChild(mk('<div class="fthint">التعرف هنا من بيانات القراء ورواتهم اللي في التطبيق: اسم الإمام، بلده، سنة وفاته، وراوييه. مفيش تسجيلات صوتية للقراء في التطبيق.</div>'));
      var b1 = mk('<button class="ftbtn">ابدأ الاختبار (١٠ أسئلة)</button>');
      b1.onclick = function () { api.go(quizScreen, 'اختبار القراء'); };
      v.appendChild(b1);
      var b2 = mk('<button class="ftbtn ghost">بطاقات القراء</button>');
      b2.onclick = function () { api.go(cardsScreen, 'بطاقات القراء'); };
      v.appendChild(b2);
      v.appendChild(mk('<div class="fthint">أنواع الأسئلة: راويا الإمام، الإمام من راوييه، البلد، وسنة الوفاة.</div>'));
    }

    function cardsScreen(b) {
      b.innerHTML = '';
      var D = DATA;
      if (!D) { b.appendChild(mk('<div class="fthint">البيانات بتتحمّل.</div>')); return; }
      for (var i = 0; i < D.imams.length; i++) {
        var im = D.imams[i];
        b.appendChild(mk('<div class="ftcard"><div class="ftq">' + esc(im.name) + '</div><div class="fta">' + esc(im.text) + '</div><div class="ftsec">الرواة: ' + esc(im.narrators.join(' و ')) + ' \u00B7 ' + esc(im.region) + ' \u00B7 ' + esc(im.death) + '</div></div>'));
      }
    }

    function quizScreen(b) {
      var D = DATA;
      if (!D) { b.appendChild(mk('<div class="fthint">البيانات بتتحمّل.</div>')); return; }
      var qs = [], i, j;
      var imams = D.imams;
      for (i = 0; i < imams.length; i++) {
        var im = imams[i];
        if (im.narrators.length >= 2) {
          qs.push({
            type: 'narrators', imam: im,
            q: 'مين راويَا الإمام ' + im.name + '؟',
            correct: im.narrators[0] + ' و' + im.narrators[1],
            options: (function () {
              var opts = [im.narrators[0] + ' و' + im.narrators[1]], used = {};
              used[im.name] = 1;
              var pool = shuffle(imams);
              for (j = 0; j < pool.length && opts.length < 4; j++) {
                var p = pool[j];
                if (used[p.name] || p.narrators.length < 2) continue;
                used[p.name] = 1;
                opts.push(p.narrators[0] + ' و' + p.narrators[1]);
              }
              return shuffle(opts);
            })()
          });
          qs.push({
            type: 'imam', imam: im,
            q: 'مين الإمام اللي راوياه ' + im.narrators[0] + ' و' + im.narrators[1] + '؟',
            correct: im.name,
            options: (function () {
              var opts = [im.name], pool = shuffle(imams);
              for (j = 0; j < pool.length && opts.length < 4; j++) if (pool[j].name !== im.name) opts.push(pool[j].name);
              return shuffle(opts);
            })()
          });
        }
        if (im.region) {
          qs.push({
            type: 'region', imam: im,
            q: 'الإمام ' + im.name + ' كان في أي بلد؟',
            correct: im.region,
            options: (function () {
              var all = ['المدني', 'المكي', 'البصري', 'الشامي', 'الكوفي'], opts = [im.region];
              var pool = shuffle(all);
              for (j = 0; j < pool.length && opts.length < 4; j++) if (opts.indexOf(pool[j]) < 0) opts.push(pool[j]);
              return shuffle(opts);
            })()
          });
        }
        if (im.death) {
          qs.push({
            type: 'death', imam: im,
            q: 'الإمام ' + im.name + ' توفي سنة كام هجريًا؟',
            correct: im.death,
            options: (function () {
              var opts = [im.death], pool = shuffle(imams);
              for (j = 0; j < pool.length && opts.length < 4; j++) if (pool[j].death && pool[j].death !== im.death) opts.push(pool[j].death);
              return shuffle(opts);
            })()
          });
        }
      }
      qs = shuffle(qs).slice(0, 10);
      if (!qs.length) { b.appendChild(mk('<div class="fthint">مفيش أسئلة كفاية في البيانات.</div>')); return; }
      var idx = 0, right = 0, wrongList = [], answered = false;

      function drawQ() {
        answered = false;
        if (idx >= qs.length) return drawEnd();
        var q = qs[idx];
        b.innerHTML = '';
        b.appendChild(mk('<div class="ftpill">سؤال ' + ar(idx + 1) + ' من ' + ar(qs.length) + ' \u00B7 صح ' + ar(right) + '</div>'));
        b.appendChild(mk('<div class="ftcard"><div class="ftq">' + esc(q.q) + '</div></div>'));
        for (var k = 0; k < q.options.length; k++) {
          (function (opt) {
            var btn = mk('<div role="button" tabindex="0" class="ftpick" style="font-size:17px">' + esc(opt) + '</div>');
            btn.onclick = function () {
              if (answered) return;
              answered = true;
              var ok = String(opt) === String(q.correct);
              btn.className = 'ftpick ' + (ok ? 'ok' : 'bad');
              if (ok) right++;
              else {
                wrongList.push({ q: q.q, correct: q.correct, text: q.imam.text });
                var picks = b.querySelectorAll('.ftpick');
                for (var z = 0; z < picks.length; z++) if (String(picks[z].textContent) === String(q.correct)) picks[z].className = 'ftpick ok';
              }
              var nx = mk('<button class="ftbtn">' + (idx + 1 < qs.length ? 'التالي' : 'النتيجة') + '</button>');
              nx.onclick = function () { idx++; drawQ(); };
              b.appendChild(nx);
            };
            btn.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } };
            b.appendChild(btn);
          })(q.options[k]);
        }
      }

      function drawEnd() {
        b.innerHTML = '';
        if (right > best) { best = right; jset('reciterid.best', best); }
        b.appendChild(mk('<div class="ftcard"><div class="ftq">نتيجتك ' + ar(right) + ' من ' + ar(qs.length) + '</div><div class="fta">' + (right >= 8 ? 'ما شاء الله، عارف القراء ورواتهم.' : right >= 5 ? 'كويس، راجع الراويين الباقيين.' : 'راجع بطاقات القراء وجرّب تاني.') + '</div><div class="ftsec">أفضل نتيجة: ' + ar(best) + '</div></div>'));
        if (wrongList.length) {
          b.appendChild(mk('<div class="fthint">اللي غلطت فيه:</div>'));
          for (var i2 = 0; i2 < wrongList.length; i2++) {
            b.appendChild(mk('<div class="ftcard"><div class="ftq" style="font-size:15px">' + esc(wrongList[i2].q) + '</div><div class="fta">الإجابة: ' + esc(wrongList[i2].correct) + '</div><div class="ftsec">' + esc(wrongList[i2].text) + '</div></div>'));
          }
        }
        var again = mk('<button class="ftbtn">جرّب تاني</button>');
        again.onclick = function () { api.go(quizScreen, 'اختبار القراء'); };
        b.appendChild(again);
        var cards = mk('<button class="ftbtn ghost">بطاقات القراء</button>');
        cards.onclick = function () { api.go(cardsScreen, 'بطاقات القراء'); };
        b.appendChild(cards);
      }
      drawQ();
    }
  }

  /* ---------- التسجيل ---------- */
  function addTiles() {
    try {
      var g = document.getElementById('ftgrid');
      if (!g) return;
      if (g.querySelector('[data-ft="reciterid"]')) return;
      var t = mk('<div role="button" tabindex="0" class="tile" data-ft="reciterid">التعرف على القارئ<small>اختبار القراء ورواتهم</small></div>');
      t.onclick = function () { try { W.__FT_OPEN('reciterid'); } catch (e) {} };
      t.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } };
      g.appendChild(t);
    } catch (e) {}
  }
  function reg() {
    var F = W.__FT_FEATURES;
    if (!F || !F.push || W.__FT_RECITERID_REG) return;
    W.__FT_RECITERID_REG = 1;
    F.push({ key: 'reciterid', title: 'التعرف على القارئ', sub: 'اختبار القراء ورواتهم', run: run });
    try { if (W.__FT_ALL) W.__FT_ALL = F.slice(); } catch (e) {}
    addTiles();
    ensureCards(function () {});
  }
  if (W.__FT_FEATURES) reg();
  else {
    document.addEventListener('DOMContentLoaded', reg);
    W.addEventListener('load', reg);
  }
})();
