/* feat_makharij.js — معلّم مخارج الحروف.
   ملف مستقل: مابيلمسش feat.js ولا app.js. بيتسجل في FEATURES بعد ما feat.js يجهز.
   التقسيم العام من بطاقات التطبيق (cards_32 / قسم «مخارج الحروف»)، والتقسيم التفصيلي ١٧ مخرجًا
   على المشهور في كتب التجويد، وأمثلة كل حرف كلمات قرآنية حقيقية من نص المصحف (QTEXT).
   التخزين: feat.makharij.* */
(function () {
  'use strict';
  var W = window;
  if (W.__FT_MAKHARIJ__) return;
  W.__FT_MAKHARIJ__ = 1;

  var ARD = '٠١٢٣٤٥٦٧٨٩';
  function ad(s) { return String(s).replace(/[0-9]/g, function (c) { return ARD.charAt(+c); }); }
  function ar(n) { try { return Number(n).toLocaleString('ar-EG'); } catch (e) { return String(n); } }
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function mk(h) { var d = document.createElement('div'); d.innerHTML = String(h).trim(); return d.firstChild; }
  function jget(k, d) { try { var v = W.localStorage.getItem('feat.' + k); return (v === null || v === undefined) ? d : JSON.parse(v); } catch (e) { return d; } }
  function jset(k, v) { try { W.localStorage.setItem('feat.' + k, JSON.stringify(v)); } catch (e) {} }

  /* ---------- المخارج ---------- */
  var GROUPS = [
    {
      id: 'jawf', name: 'الجوف', sub: 'مخرج واحد · حروف المد', color: '#4dd0e1',
      letters: ['\u0627', '\u0648', '\u064A'],
      subs: [['الجوف', '\u0627 \u0648 \u064A']],
      note: 'حروف المد الثلاثة: الألف والواو والياء السواكن.'
    },
    {
      id: 'halq', name: 'الحلق', sub: 'ثلاثة مخارج · ستة حروف', color: '#ffd54a',
      letters: ['\u0621', '\u0647', '\u0639', '\u062D', '\u063A', '\u062E'],
      subs: [['أقصى الحلق', '\u0621 \u0647'], ['وسط الحلق', '\u0639 \u062D'], ['أدنى الحلق', '\u063A \u062E']],
      note: 'الحلق على ثلاثة مخارج: أقصاه ثم وسطه ثم أدناه.'
    },
    {
      id: 'lisan', name: 'اللسان', sub: 'عشرة مخارج · أكبر المخارج', color: '#7ee0b8',
      letters: ['\u0642', '\u0643', '\u062C', '\u0634', '\u064A', '\u0636', '\u0644', '\u0646', '\u0631', '\u0637', '\u062F', '\u062A', '\u0635', '\u0632', '\u0633', '\u0638', '\u0630', '\u062B'],
      subs: [
        ['أقصى اللسان مع ما يحاذيه من الحنك', '\u0642'],
        ['أقصى اللسان أسفلَ قليلًا', '\u0643'],
        ['وسط اللسان', '\u062C \u0634 \u064A'],
        ['حافة اللسان', '\u0636'],
        ['أدنى حافة اللسان', '\u0644'],
        ['طرف اللسان مع أصول الثنايا العليا', '\u0646'],
        ['طرف اللسان مع رؤوس الثنايا العليا', '\u0631'],
        ['طرف اللسان مع أطراف الثنايا العليا', '\u062A \u062F \u0637'],
        ['طرف اللسان مع أطراف الثنايا السفلى', '\u0635 \u0633 \u0632'],
        ['طرف اللسان مع أطراف الثنايا العليا والسفلى', '\u0638 \u0630 \u062B']
      ],
      note: 'اللسان أكبر المخارج، وفيه عشرة مخارج تفصيلية.'
    },
    {
      id: 'shafatan', name: 'الشفتان', sub: 'مخرجان · أربعة حروف', color: '#f06292',
      letters: ['\u0641', '\u0648', '\u0628', '\u0645'],
      subs: [['الشفة السفلى مع أطراف الثنايا العليا', '\u0641'], ['الشفتان معًا', '\u0628 \u0645 \u0648']],
      note: 'الفاء من الشفة السفلى مع الثنايا، والباء والميم والواو من الشفتين.'
    },
    {
      id: 'khayshum', name: 'الخيشوم', sub: 'مخرج واحد · الغنة', color: '#ba68c8',
      letters: ['\u0646', '\u0645'],
      subs: [['الخيشوم', 'الغنة في النون والميم']],
      note: 'الخيشوم مخرج الغنة في النون والميم المشددتين والمخفاتين.'
    }
  ];
  var NAMES = {
    '\u0621': 'همزة', '\u0628': 'باء', '\u062A': 'تاء', '\u062B': 'ثاء', '\u062C': 'جيم', '\u062D': 'حاء',
    '\u062E': 'خاء', '\u062F': 'دال', '\u0630': 'ذال', '\u0631': 'راء', '\u0632': 'زاي', '\u0633': 'سين',
    '\u0634': 'شين', '\u0635': 'صاد', '\u0636': 'ضاد', '\u0637': 'طاء', '\u0638': 'ظاء', '\u0639': 'عين',
    '\u063A': 'غين', '\u0641': 'فاء', '\u0642': 'قاف', '\u0643': 'كاف', '\u0644': 'لام', '\u0645': 'ميم',
    '\u0646': 'نون', '\u0647': 'هاء', '\u0648': 'واو', '\u064A': 'ياء', '\u0627': 'ألف'
  };
  var ALPHA = ['\u0627', '\u0628', '\u062A', '\u062B', '\u062C', '\u062D', '\u062E', '\u062F', '\u0630', '\u0631', '\u0632', '\u0633', '\u0634', '\u0635', '\u0636', '\u0637', '\u0638', '\u0639', '\u063A', '\u0641', '\u0642', '\u0643', '\u0644', '\u0645', '\u0646', '\u0647', '\u0648', '\u064A'];

  function groupOf(letter) {
    for (var i = 0; i < GROUPS.length; i++) if (GROUPS[i].letters.indexOf(letter) >= 0) return GROUPS[i];
    return null;
  }
  function subOf(letter) {
    for (var i = 0; i < GROUPS.length; i++) {
      var g = GROUPS[i];
      for (var j = 0; j < g.subs.length; j++) if (g.subs[j][1].indexOf(letter) >= 0) return g.subs[j][0];
    }
    return '';
  }

  /* ---------- مثال قرآني لكل حرف (كلمة حقيقية من نص المصحف) ---------- */
  var EXAMPLES = null;
  /* أشكال الهمزة والألف في الرسم العثماني */
  var ALT = {
    '\u0621': ['\u0621', '\u0623', '\u0625', '\u0624', '\u0626'],
    '\u0627': ['\u0627', '\u0671']
  };
  var EXAM_LETTERS = ALPHA.concat(['\u0621']);
  function buildExamples() {
    if (EXAMPLES) return EXAMPLES;
    var Q = W.QTEXT, map = {};
    if (!Q || !Q.s) return null;
    for (var s = 0; s < Q.s.length; s++) {
      var arr = Q.s[s] || [];
      for (var a = 0; a < arr.length; a++) {
        var ws = String(arr[a]).split(' ');
        for (var k = 0; k < ws.length; k++) {
          var w = ws[k];
          if (!w || w.length < 4) continue;
          for (var li = 0; li < EXAM_LETTERS.length; li++) {
            var L = EXAM_LETTERS[li], forms = ALT[L] || [L], hit = null, fi;
            for (fi = 0; fi < forms.length; fi++) if (w.indexOf(forms[fi]) >= 0) { hit = forms[fi]; break; }
            if (!hit) continue;
            var cur = map[L];
            if (!cur || w.length < cur.w.length) map[L] = { w: w, s: s + 1, a: a + 1, ch: hit };
          }
        }
      }
    }
    EXAMPLES = map;
    return map;
  }
  function exWord(letter) {
    var m = buildExamples();
    return (m && m[letter]) || null;
  }
  function exHtml(ex, letter) {
    var ch = ex.ch || letter;
    return markLetter(ex.w, ch);
  }
  function markLetter(word, letter) {
    var i = word.indexOf(letter);
    if (i < 0) return esc(word);
    return esc(word.slice(0, i)) + '<span style="color:#25d08c;font-weight:700">' + esc(letter) + '</span>' + esc(word.slice(i + 1));
  }

  /* ---------- بطاقات الشرح ---------- */
  function secCards() {
    var K = W.MCQ_K || {}, S = W.SECTIONS || {};
    var o = K['cards_32'], sk = S['cards_32'];
    if (!o || !o.s || !o.r || !sk || !sk.length) return null;
    var out = [], i;
    for (i = 0; i < o.r.length; i++) {
      if (sk[i * 2 + 1] !== 5354) continue;
      var r = o.r[i];
      out.push({ q: o.s[r[1]], a: o.s[r[2]] });
    }
    return out;
  }
  function ensureCards(cb) {
    if (W.MCQ_K && W.MCQ_K['cards_32'] && W.SECTIONS && W.SECTIONS['cards_32']) return cb(true);
    var sc = document.createElement('script');
    sc.src = 'data/q/cards_32.js';
    sc.onload = function () { cb(true); };
    sc.onerror = function () { cb(false); };
    document.body.appendChild(sc);
  }

  /* ---------- الشاشة ---------- */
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

  function run() {
    ensureCards(function () {});
    buildExamples();
    var api = shell('معلّم مخارج الحروف', root);

    function root(v) {
      v.appendChild(mk('<div class="ftpill">' + ar(5) + ' مخارج عامة · ' + ar(17) + ' مخرجًا تفصيليًا</div>'));
      v.appendChild(mk('<div class="fthint">المخارج الخمسة العامة زي ما جت في بطاقات التطبيق (المقدمة الجزرية). دوس على أي مخرج تشوف حروفه وأمثلتها من المصحف.</div>'));
      for (var i = 0; i < GROUPS.length; i++) {
        var g = GROUPS[i];
        var row = mk('<div role="button" tabindex="0" class="ftrow" data-g="' + g.id + '"><span class="t"><span style="display:inline-block;width:10px;height:10px;border-radius:3px;background:' + g.color + ';margin-left:6px"></span>' + esc(g.name) + '<div style="font-size:12px;opacity:.7;margin-top:4px">' + esc(g.sub) + '</div></span><span class="c">' + esc(g.letters.join(' ')) + '</span></div>');
        (function (gg) { row.onclick = function () { api.go(function (b) { groupScreen(b, gg); }, gg.name); }; row.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } }; })(g);
        v.appendChild(row);
      }
      var q = mk('<button class="ftbtn">اختبار المخارج</button>');
      q.onclick = function () { api.go(quizScreen, 'اختبار المخارج'); };
      v.appendChild(q);
      var all = mk('<button class="ftbtn ghost">كل الحروف بالترتيب</button>');
      all.onclick = function () { api.go(lettersScreen, 'كل الحروف'); };
      v.appendChild(all);
      v.appendChild(mk('<div class="fthint">الواو والياء لهما مخرجان: الجوف إذا كانتا حرف مد، والشفتان أو اللسان إذا كانتا متحركتين.</div>'));
    }

    function groupScreen(b, g) {
      b.appendChild(mk('<div class="ftpill" style="color:' + g.color + '">' + esc(g.name) + ' · ' + esc(g.sub) + '</div>'));
      b.appendChild(mk('<div class="fthint">' + esc(g.note) + '</div>'));
      var i;
      for (i = 0; i < g.subs.length; i++) {
        var row = mk('<div class="ftcard" style="padding:10px 12px;margin-bottom:8px"><div style="font-size:15px;font-weight:700">' + esc(g.subs[i][0]) + '</div><div style="font-size:22px;color:' + g.color + ';margin-top:6px">' + esc(g.subs[i][1]) + '</div></div>');
        b.appendChild(row);
      }
      var holder = mk('<div></div>');
      b.appendChild(holder);
      ensureCards(function () {
        var cards = secCards();
        if (!cards) { holder.appendChild(mk('<div class="fthint">شرح المخرج من بطاقات التطبيق بيتحمّل.</div>')); return; }
        for (var k = 0; k < cards.length; k++) {
          if (String(cards[k].q) === g.name) holder.appendChild(mk('<div class="ftcard"><div class="ftq">' + esc(cards[k].q) + '</div><div class="fta">' + esc(cards[k].a) + '</div></div>'));
        }
      });
      b.appendChild(mk('<div class="fthint">حروف المخرج \u2014 دوس على الحرف تشوف اسمه ومثاله من المصحف.</div>'));
      var chips = mk('<div style="display:flex;gap:8px;flex-wrap:wrap"></div>');
      for (i = 0; i < g.letters.length; i++) {
        (function (L) {
          var c = mk('<button class="ftbtn ghost" data-letter="' + esc(L) + '" style="font-size:24px;min-width:52px">' + esc(L) + '</button>');
          c.onclick = function () { api.go(function (bb) { letterScreen(bb, L); }, NAMES[L] || L); };
          chips.appendChild(c);
        })(g.letters[i]);
      }
      b.appendChild(chips);
    }

    function letterScreen(b, L) {
      var g = groupOf(L);
      b.appendChild(mk('<div class="ftcard" style="text-align:center"><div style="font-size:64px;line-height:1.3">' + esc(L) + '</div><div style="font-size:16px;opacity:.8">' + esc(NAMES[L] || '') + '</div></div>'));
      if (g) {
        b.appendChild(mk('<div class="ftpill" style="color:' + g.color + '">' + esc(g.name) + '</div>'));
        b.appendChild(mk('<div class="fthint">المخرج التفصيلي: ' + esc(subOf(L) || g.name) + '</div>'));
      }
      var ex = exWord(L);
      if (ex) {
        b.appendChild(mk('<div class="ftcard"><div class="ftq" style="font-size:26px;text-align:center">' + exHtml(ex, L) + '</div><div class="ftsec" style="text-align:center">سورة ' + esc((W.SURA_NAMES && W.SURA_NAMES[ex.s - 1]) || ('رقم ' + ex.s)) + ' \u2014 الآية ' + ar(ex.a) + '</div></div>'));
      } else {
        b.appendChild(mk('<div class="fthint">مفيش مثال محمّل للحرف ده.</div>'));
      }
      var bar = mk('<div style="display:flex;gap:8px;flex-wrap:wrap"></div>');
      ['\u064E', '\u0650', '\u064F'].forEach(function (h) {
        var btn = mk('<button class="ftbtn ghost" style="font-size:26px">' + esc(L + h) + '</button>');
        bar.appendChild(btn);
      });
      b.appendChild(bar);
      b.appendChild(mk('<div class="fthint">الحركات بتغيّر نطق الحرف ومكانه ما بيتغيّرش. جرّب تقرأ الحرف بالحركات الثلاثة بصوت مسموع.</div>'));
      var qb = mk('<button class="ftbtn">اختبر نفسك في المخارج</button>');
      qb.onclick = function () { api.go(quizScreen, 'اختبار المخارج'); };
      b.appendChild(qb);
    }

    function lettersScreen(b) {
      b.appendChild(mk('<div class="fthint">' + ar(ALPHA.length) + ' حرفًا. دوس على أي حرف تشوف مخرجه ومثاله.</div>'));
      var grid = mk('<div style="display:flex;gap:8px;flex-wrap:wrap"></div>');
      for (var i = 0; i < ALPHA.length; i++) {
        (function (L) {
          var g = groupOf(L);
          var c = mk('<button class="ftbtn ghost" data-letter="' + esc(L) + '" style="font-size:24px;min-width:52px;border-color:' + (g ? g.color : '#888') + '">' + esc(L) + '</button>');
          c.onclick = function () { api.go(function (bb) { letterScreen(bb, L); }, NAMES[L] || L); };
          grid.appendChild(c);
        })(ALPHA[i]);
      }
      b.appendChild(grid);
    }

    function quizScreen(b) {
      var st = jget('makharij.quiz', { right: 0, wrong: 0, best: 0 }) || { right: 0, wrong: 0, best: 0 };
      var pool = ALPHA.slice(), cur = null, answered = false, qn = 0, right = 0;
      function nextQ() {
        if (qn >= 10) {
          if (right > (st.best || 0)) { st.best = right; jset('makharij.quiz', st); }
          b.innerHTML = '';
          b.appendChild(mk('<div class="ftcard"><div class="ftq">خلصت الاختبار</div><div class="fta">جبت ' + ar(right) + ' من ' + ar(10) + '</div><div class="ftsec">أفضل نتيجة: ' + ar(st.best || 0) + ' من ١٠</div></div>'));
          var again = mk('<button class="ftbtn">جرّب تاني</button>');
          again.onclick = function () { qn = 0; right = 0; pool = ALPHA.slice(); drawQ(); };
          b.appendChild(again);
          return;
        }
        drawQ();
      }
      function drawQ() {
        if (qn >= 10) return nextQ();
        answered = false;
        var i = Math.floor(Math.random() * pool.length);
        cur = pool.splice(i, 1)[0];
        var g = groupOf(cur);
        b.innerHTML = '';
        b.appendChild(mk('<div class="ftpill">سؤال ' + ar(qn + 1) + ' من ' + ar(10) + ' · صح ' + ar(right) + '</div>'));
        b.appendChild(mk('<div class="ftcard" style="text-align:center"><div style="font-size:64px">' + esc(cur) + '</div><div style="font-size:14px;opacity:.7">' + esc(NAMES[cur] || '') + '</div></div>'));
        b.appendChild(mk('<div class="fthint">الحرف ده من أي مخرج؟</div>'));
        var opts = GROUPS.slice();
        for (var k = 0; k < 5; k++) {
          (function (gg) {
            var btn = mk('<div role="button" tabindex="0" class="ftpick" data-g="' + gg.id + '" style="text-align:center;font-size:17px">' + esc(gg.name) + '</div>');
            btn.onclick = function () {
              if (answered) return;
              answered = true;
              var ok = gg.id === (g ? g.id : '');
              btn.className = 'ftpick ' + (ok ? 'ok' : 'bad');
              if (ok) right++;
              qn++;
              b.appendChild(mk('<div class="fthint">' + (ok ? 'صح ✔' : 'الإجابة: ' + esc(g ? g.name : '—') + ' — المخرج التفصيلي: ' + esc(subOf(cur) || '')) + '</div>'));
              var nx = mk('<button class="ftbtn">التالي</button>');
              nx.onclick = function () { drawQ(); };
              b.appendChild(nx);
            };
            btn.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } };
            b.appendChild(btn);
          })(opts[k]);
        }
      }
      drawQ();
    }
  }

  /* ---------- التسجيل ---------- */
  function addTiles() {
    try {
      var g = document.getElementById('ftgrid');
      if (!g) return;
      if (g.querySelector('[data-ft="makharij"]')) return;
      var t = mk('<div role="button" tabindex="0" class="tile" data-ft="makharij">معلّم مخارج الحروف<small>٥ مخارج · ٢٨ حرف بأمثلة</small></div>');
      t.onclick = function () { try { W.__FT_OPEN('makharij'); } catch (e) {} };
      t.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } };
      g.appendChild(t);
    } catch (e) {}
  }
  function reg() {
    var F = W.__FT_FEATURES;
    if (!F || !F.push || W.__FT_MAKHARIJ_REG) return;
    W.__FT_MAKHARIJ_REG = 1;
    F.push({ key: 'makharij', title: 'معلّم مخارج الحروف', sub: '٥ مخارج · ٢٨ حرف بأمثلة', run: run });
    try { if (W.__FT_ALL) W.__FT_ALL = F.slice(); } catch (e) {}
    addTiles();
  }
  if (W.__FT_FEATURES) reg();
  else {
    document.addEventListener('DOMContentLoaded', reg);
    W.addEventListener('load', reg);
  }
})();
