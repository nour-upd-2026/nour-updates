/* feat_nooraniya.js — القاعدة النورانية (مدرّب مراحل).
   ملف مستقل: مابيلمسش feat.js ولا app.js. بيتسجل في FEATURES بعد ما feat.js يجهز.
   الترتيب على مراحل تعليم الحروف المعروفة، وتدريبات الحروف والحركات والمد والتنوين تعليمية،
   وكل أمثلة القراءة كلمات وآيات حقيقية من نص المصحف في التطبيق (QTEXT) بالرسم العثماني.
   التخزين: feat.nooraniya.* */
(function () {
  'use strict';
  var W = window;
  if (W.__FT_NOORANIYA__) return;
  W.__FT_NOORANIYA__ = 1;

  var ARD = '٠١٢٣٤٥٦٧٨٩';
  function ad(s) { return String(s).replace(/[0-9]/g, function (c) { return ARD.charAt(+c); }); }
  function ar(n) { try { return Number(n).toLocaleString('ar-EG'); } catch (e) { return String(n); } }
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function mk(h) { var d = document.createElement('div'); d.innerHTML = String(h).trim(); return d.firstChild; }
  function jget(k, d) { try { var v = W.localStorage.getItem('feat.' + k); return (v === null || v === undefined) ? d : JSON.parse(v); } catch (e) { return d; } }
  function jset(k, v) { try { W.localStorage.setItem('feat.' + k, JSON.stringify(v)); } catch (e) {} }

  var LETTERS = [
    ['\u0627', 'ألف'], ['\u0628', 'باء'], ['\u062A', 'تاء'], ['\u062B', 'ثاء'], ['\u062C', 'جيم'], ['\u062D', 'حاء'],
    ['\u062E', 'خاء'], ['\u062F', 'دال'], ['\u0630', 'ذال'], ['\u0631', 'راء'], ['\u0632', 'زاي'], ['\u0633', 'سين'],
    ['\u0634', 'شين'], ['\u0635', 'صاد'], ['\u0636', 'ضاد'], ['\u0637', 'طاء'], ['\u0638', 'ظاء'], ['\u0639', 'عين'],
    ['\u063A', 'غين'], ['\u0641', 'فاء'], ['\u0642', 'قاف'], ['\u0643', 'كاف'], ['\u0644', 'لام'], ['\u0645', 'ميم'],
    ['\u0646', 'نون'], ['\u0647', 'هاء'], ['\u0648', 'واو'], ['\u064A', 'ياء']
  ];
  var FATHA = '\u064E', DAMMA = '\u064F', KASRA = '\u0650', FATHATAN = '\u064B', DAMMATAN = '\u064C', KASRATAN = '\u064D';
  var MADDA = { 'a': '\u0627', 'i': '\u064A', 'u': '\u0648' };

  var STAGES = [
    { id: 1, name: 'الحروف المفردة', sub: '٢٨ حرفًا بأسمائها' },
    { id: 2, name: 'الحروف بالحركات', sub: 'فتحة · ضمة · كسرة' },
    { id: 3, name: 'حروف المد', sub: 'بَا بِي بُو' },
    { id: 4, name: 'التنوين', sub: 'بًا بٍ بٌ' },
    { id: 5, name: 'الحروف المتصلة', sub: 'كلمات من المصحف مقطّعة' },
    { id: 6, name: 'كلمات قرآنية', sub: 'كلمات قصيرة بمواضعها' },
    { id: 7, name: 'آيات قصيرة', sub: 'آيات من قصار السور' }
  ];

  /* ---------- كلمات وآيات من نص المصحف ---------- */
  var WORDS = null, AYAT = null;
  var AYA_SURAS = [112, 113, 114, 103, 108, 105, 106, 107, 109, 110, 111, 95, 94, 99, 101];
  function baseCount(w) {
    var n = 0;
    for (var i = 0; i < w.length; i++) {
      var u = w.charCodeAt(i);
      if ((u >= 0x0621 && u <= 0x063A) || (u >= 0x0641 && u <= 0x064A) || u === 0x0671) n++;
    }
    return n;
  }
  function buildWords() {
    if (WORDS) return WORDS;
    var Q = W.QTEXT, out = [], seen = {};
    if (!Q || !Q.s) return null;
    for (var si = 0; si < AYA_SURAS.length; si++) {
      var s = AYA_SURAS[si] - 1, arr = Q.s[s] || [];
      for (var a = 0; a < arr.length; a++) {
        var ws = String(arr[a]).split(' ');
        for (var k = 0; k < ws.length; k++) {
          var w = ws[k];
          if (!w || seen[w]) continue;
          var bc = baseCount(w);
          if (bc < 2 || bc > 5) continue;
          seen[w] = 1;
          out.push({ w: w, s: s + 1, a: a + 1 });
        }
      }
    }
    WORDS = out;
    return out;
  }
  function buildAyat() {
    if (AYAT) return AYAT;
    var Q = W.QTEXT, out = [];
    if (!Q || !Q.s) return null;
    for (var si = 0; si < AYA_SURAS.length; si++) {
      var s = AYA_SURAS[si], arr = Q.s[s - 1] || [];
      for (var a = 0; a < arr.length; a++) out.push({ s: s, a: a + 1, t: arr[a] });
    }
    AYAT = out;
    return out;
  }
  function splitWord(w) {
    var out = [], i = 0, cur = '';
    for (i = 0; i < w.length; i++) {
      var c = w.charAt(i), u = c.charCodeAt(0);
      var isB = (u >= 0x0621 && u <= 0x063A) || (u >= 0x0641 && u <= 0x064A) || u === 0x0671;
      if (isB) { if (cur) out.push(cur); cur = c; }
      else cur += c;
    }
    if (cur) out.push(cur);
    return out;
  }
  function suraName(n) { return (W.SURA_NAMES && W.SURA_NAMES[n - 1]) || ('سورة ' + ar(n)); }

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
    buildWords(); buildAyat();
    var prog = jget('nooraniya.prog', { done: {}, last: 1 }) || { done: {}, last: 1 };
    if (!prog.done) prog.done = {};
    var api = shell('القاعدة النورانية', root);

    function saveProg() { jset('nooraniya.prog', prog); }
    function markDone(id) { prog.done[id] = 1; prog.last = id; saveProg(); }

    function root(v) {
      var doneN = 0, i;
      for (i = 0; i < STAGES.length; i++) if (prog.done[STAGES[i].id]) doneN++;
      v.appendChild(mk('<div class="ftpill">' + ar(doneN) + ' من ' + ar(STAGES.length) + ' مراحل خلصتها</div>'));
      v.appendChild(mk('<div class="fthint">سبع مراحل بالترتيب: الحرف المفرد، ثم الحركات، ثم المد، ثم التنوين، ثم توصيل الحروف، ثم الكلمة، ثم الآية. أمثلة القراءة كلها من نص المصحف في التطبيق.</div>'));
      for (i = 0; i < STAGES.length; i++) {
        (function (st) {
          var ok = prog.done[st.id];
          var row = mk('<div role="button" tabindex="0" class="ftrow" data-stage="' + st.id + '"><span class="t">' + (ok ? '\u2713 ' : '') + ar(st.id) + '. ' + esc(st.name) + '<div style="font-size:12px;opacity:.7;margin-top:4px">' + esc(st.sub) + '</div></span><span class="c">\u203A</span></div>');
          row.onclick = function () { api.go(function (b) { stageScreen(b, st); }, st.name); };
          row.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } };
          v.appendChild(row);
        })(STAGES[i]);
      }
      var reset = mk('<button class="ftbtn ghost">ابدأ من الأول (تصفير التقدّم)</button>');
      reset.onclick = function () { prog = { done: {}, last: 1 }; saveProg(); api.go(root, 'القاعدة النورانية'); };
      v.appendChild(reset);
      v.appendChild(mk('<div class="fthint">الترتيب على مراحل تعليم الحروف المعروفة في القاعدة النورانية. التدريبات هنا حروف وحركات، وكل كلمة أو آية معروضة من المصحف نفسه.</div>'));
    }

    function stageScreen(b, st) {
      b.innerHTML = '';
      if (st.id === 1) return stageLetters(b, st);
      if (st.id === 2) return stageHarakat(b, st);
      if (st.id === 3) return stageMadd(b, st);
      if (st.id === 4) return stageTanween(b, st);
      if (st.id === 5) return stageJoined(b, st);
      if (st.id === 6) return stageWords(b, st);
      return stageAyat(b, st);
    }

    function doneBtn(b, st) {
      var d = mk('<button class="ftbtn">خلصت المرحلة \u2713</button>');
      d.onclick = function () {
        markDone(st.id);
        b.appendChild(mk('<div class="fthint">اتحفظ إنك خلصت «' + esc(st.name) + '».</div>'));
        d.disabled = true;
      };
      b.appendChild(d);
    }

    function stageLetters(b, st) {
      b.appendChild(mk('<div class="fthint">دوس على أي حرف تسمع اسمه في دماغك وتشوف شكله كبير.</div>'));
      var big = mk('<div class="ftcard" style="text-align:center"><div id="nlbig" style="font-size:64px;line-height:1.4">\u0627</div><div id="nlnm" style="font-size:16px;opacity:.8">ألف</div></div>');
      b.appendChild(big);
      var grid = mk('<div style="display:flex;gap:8px;flex-wrap:wrap"></div>');
      for (var i = 0; i < LETTERS.length; i++) {
        (function (L) {
          var c = mk('<button class="ftbtn ghost" data-letter="' + esc(L[0]) + '" style="font-size:24px;min-width:52px">' + esc(L[0]) + '</button>');
          c.onclick = function () {
            var g1 = b.querySelector('#nlbig'), g2 = b.querySelector('#nlnm');
            if (g1) g1.textContent = L[0];
            if (g2) g2.textContent = L[1];
          };
          grid.appendChild(c);
        })(LETTERS[i]);
      }
      b.appendChild(grid);
      doneBtn(b, st);
    }

    function drill(b, st, forms, note) {
      var i = 0;
      b.appendChild(mk('<div class="fthint">' + note + '</div>'));
      var card = mk('<div class="ftcard" style="text-align:center"></div>');
      var pos = mk('<div class="ftpill"></div>');
      b.appendChild(pos); b.appendChild(card);
      var bar = mk('<div style="display:flex;gap:8px"></div>');
      var prev = mk('<button class="ftbtn ghost">\u2039 السابق</button>');
      var next = mk('<button class="ftbtn">التالي \u203A</button>');
      bar.appendChild(prev); bar.appendChild(next);
      b.appendChild(bar);
      function draw() {
        var L = LETTERS[i];
        card.innerHTML = '<div style="font-size:56px;line-height:1.5">' + esc(forms(L[0]).join('  ')) + '</div><div style="font-size:15px;opacity:.75;margin-top:6px">' + esc(L[1]) + '</div>';
        pos.textContent = ar(i + 1) + ' من ' + ar(LETTERS.length);
      }
      prev.onclick = function () { if (i > 0) { i--; draw(); } };
      next.onclick = function () { if (i < LETTERS.length - 1) { i++; draw(); } else markDone(st.id); };
      draw();
      doneBtn(b, st);
    }

    function stageHarakat(b, st) {
      drill(b, st, function (L) { return [L + FATHA, L + KASRA, L + DAMMA]; }, 'كل حرف بالحركات الثلاثة: فتحة ثم كسرة ثم ضمة. اقرأها بصوت مسموع قبل ما تنتقل للحرف اللي بعده.');
    }
    function stageMadd(b, st) {
      drill(b, st, function (L) { return [L + FATHA + MADDA.a, L + KASRA + MADDA.i, L + DAMMA + MADDA.u]; }, 'حرف المد بيطوّل الصوت حركتين: ألف بعد الفتحة، وياء بعد الكسرة، وواو بعد الضمة.');
    }
    function stageTanween(b, st) {
      drill(b, st, function (L) { return [L + FATHATAN, L + KASRATAN, L + DAMMATAN]; }, 'التنوين نون ساكنة زايدة في آخر الكلمة: فتحتان وكسرتان وضمتان.');
    }

    function stageJoined(b, st) {
      var list = buildWords() || [];
      var start = 0, i;
      b.appendChild(mk('<div class="fthint">' + ar(list.length) + ' كلمة من المصحف. دوس على أي كلمة تشوفها مقطّعة حرف حرف، وبعدها مقروءة كاملة.</div>'));
      var box = mk('<div></div>');
      b.appendChild(box);
      function drawList(from) {
        box.innerHTML = '';
        var end = Math.min(from + 20, list.length);
        for (i = from; i < end; i++) {
          (function (it) {
            var row = mk('<div role="button" tabindex="0" class="ftrow" data-w="' + i + '"><span class="t" style="font-size:22px">' + esc(it.w) + '</span><span class="c">' + esc(suraName(it.s)) + ' ' + ar(it.a) + '</span></div>');
            row.onclick = function () {
              api.go(function (bb) {
                var parts = splitWord(it.w);
                bb.appendChild(mk('<div class="ftcard" style="text-align:center"><div style="font-size:40px;line-height:1.6">' + esc(it.w) + '</div><div class="ftsec">' + esc(suraName(it.s)) + ' \u2014 الآية ' + ar(it.a) + '</div></div>'));
                bb.appendChild(mk('<div class="fthint">التقطيع: ' + ar(parts.length) + ' حرفًا</div>'));
                var rowp = mk('<div style="display:flex;gap:6px;flex-wrap:wrap"></div>');
                for (var p = 0; p < parts.length; p++) rowp.appendChild(mk('<span class="ftpill" style="font-size:24px">' + esc(parts[p]) + '</span>'));
                bb.appendChild(rowp);
                bb.appendChild(mk('<div class="fthint">اقرأ الحروف واحدة واحدة، وبعدين اصلهم بسرعة زي ما هما في الكلمة.</div>'));
              }, 'تقطيع الكلمة');
            };
            row.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } };
            box.appendChild(row);
          })(list[i]);
        }
        if (from > 0) {
          var back = mk('<button class="ftbtn ghost">\u2039 اللي قبل</button>');
          back.onclick = function () { drawList(Math.max(0, from - 20)); };
          box.appendChild(back);
        }
        if (end < list.length) {
          var more = mk('<button class="ftbtn">اللي بعد \u203A</button>');
          more.onclick = function () { drawList(end); };
          box.appendChild(more);
        }
      }
      drawList(start);
      doneBtn(b, st);
    }

    function stageWords(b, st) {
      var list = buildWords() || [];
      b.appendChild(mk('<div class="fthint">كلمات قرآنية قصيرة بالرسم العثماني زي ما هي في المصحف.</div>'));
      var box = mk('<div></div>');
      b.appendChild(box);
      for (var i = 0; i < Math.min(40, list.length); i++) {
        (function (it) {
          var row = mk('<div role="button" tabindex="0" class="ftrow"><span class="t" style="font-size:20px">' + esc(it.w) + '</span><span class="c">' + esc(suraName(it.s)) + ' ' + ar(it.a) + '</span></div>');
          row.onclick = function () {
            api.go(function (bb) {
              bb.appendChild(mk('<div class="ftcard" style="text-align:center"><div style="font-size:34px;line-height:1.7">' + esc(it.w) + '</div><div class="ftsec">' + esc(suraName(it.s)) + ' \u2014 الآية ' + ar(it.a) + '</div></div>'));
              var q = W.QTEXT && W.QTEXT.s && W.QTEXT.s[it.s - 1] ? W.QTEXT.s[it.s - 1][it.a - 1] : '';
              if (q) bb.appendChild(mk('<div class="ftcard"><div class="ftq">الآية كاملة</div><div class="fta" style="font-size:19px">' + esc(q) + '</div></div>'));
            }, it.w);
          };
          row.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } };
          box.appendChild(row);
        })(list[i]);
      }
      b.appendChild(box);
      doneBtn(b, st);
    }

    function stageAyat(b, st) {
      var list = buildAyat() || [];
      var i = 0;
      b.appendChild(mk('<div class="fthint">' + ar(list.length) + ' آية من قصار السور. اقرأ الآية كاملة قبل ما تنتقل للي بعدها.</div>'));
      var pos = mk('<div class="ftpill"></div>');
      var card = mk('<div class="ftcard" style="font-size:23px;line-height:2.2;text-align:right"></div>');
      b.appendChild(pos); b.appendChild(card);
      var bar = mk('<div style="display:flex;gap:8px"></div>');
      var prev = mk('<button class="ftbtn ghost">\u2039 السابق</button>');
      var next = mk('<button class="ftbtn">التالي \u203A</button>');
      bar.appendChild(prev); bar.appendChild(next);
      b.appendChild(bar);
      function draw() {
        var it = list[i];
        card.innerHTML = '<div style="font-size:13px;opacity:.7;margin-bottom:6px">سورة ' + esc(suraName(it.s)) + ' \u2014 الآية ' + ar(it.a) + '</div>' + esc(it.t);
        pos.textContent = ar(i + 1) + ' من ' + ar(list.length);
      }
      prev.onclick = function () { if (i > 0) { i--; draw(); } };
      next.onclick = function () { if (i < list.length - 1) { i++; draw(); } else markDone(st.id); };
      draw();
      doneBtn(b, st);
    }
  }

  /* ---------- التسجيل ---------- */
  function addTiles() {
    try {
      var g = document.getElementById('ftgrid');
      if (!g) return;
      if (g.querySelector('[data-ft="nooraniya"]')) return;
      var t = mk('<div role="button" tabindex="0" class="tile" data-ft="nooraniya">القاعدة النورانية<small>٧ مراحل من الحرف للآية</small></div>');
      t.onclick = function () { try { W.__FT_OPEN('nooraniya'); } catch (e) {} };
      t.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } };
      g.appendChild(t);
    } catch (e) {}
  }
  function reg() {
    var F = W.__FT_FEATURES;
    if (!F || !F.push || W.__FT_NOORANIYA_REG) return;
    W.__FT_NOORANIYA_REG = 1;
    F.push({ key: 'nooraniya', title: 'القاعدة النورانية', sub: '٧ مراحل من الحرف للآية', run: run });
    try { if (W.__FT_ALL) W.__FT_ALL = F.slice(); } catch (e) {}
    addTiles();
  }
  if (W.__FT_FEATURES) reg();
  else {
    document.addEventListener('DOMContentLoaded', reg);
    W.addEventListener('load', reg);
  }
})();
