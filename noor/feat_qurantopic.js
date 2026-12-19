/* موضوع قرآني — فهرس مواضيع القرآن: تكتب كلمة أو موضوع، يرجعلك الآيات اللي فيها اللفظ.
   بيقرا QTEXT (نص المصحف الموجود في التطبيق) و QURAN_TOPICS (فهرس المواضيع) و SURA_NAMES.
   لغوي بحت: مفيش تفسير ولا فتوى — أي سؤال حكم شرعي بيوقف ويوجّه لأهل العلم.
   ملف مستقل: بيسجّل مميزاته في __FT_FEATURES، وما بيعدّلش feat.js ولا app.js.
   وبيطلّع واجهة برمجية للشات: window.NOOR_QURAN_TOPIC.search(كلمة) */
(function () {
  'use strict';
  var W = window;
  if (W.__NOOR_QURANTOPIC__) return;
  W.__NOOR_QURANTOPIC__ = 1;

  function el(h) { var d = document.createElement('div'); d.innerHTML = String(h).trim(); return d.firstChild; }
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ar(n) { try { return Number(n).toLocaleString('ar-EG'); } catch (e) { return String(n); } }

  var TASH = /[\u0610-\u061A\u064B-\u065F\u06D6-\u06ED\u0640]/g;
  function norm(s) {
    s = String(s === undefined || s === null ? '' : s).replace(TASH, '');
    s = s.replace(/\u0670/g, '\u0627').replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627')
      .replace(/\u0649/g, '\u064A').replace(/\u0629/g, '\u0647')
      .replace(/\u0624/g, '\u0648').replace(/\u0626/g, '\u064A');
    s = s.replace(/[^\u0621-\u064A0-9]/g, ' ').replace(/\s+/g, ' ').replace(/^\s+|\s+$/g, '');
    var o = '', i;
    for (i = 0; i < s.length; i++) { if (s.charAt(i) === ' ' || o.charAt(o.length - 1) !== s.charAt(i)) o += s.charAt(i); }
    return o;
  }
  function words(s) { var a = norm(s).split(' '), o = [], i; for (i = 0; i < a.length; i++) { if (a[i]) o.push(a[i]); } return o; }
  var STOP = { 'في': 1, 'من': 1, 'على': 1, 'عن': 1, 'الى': 1, 'الي': 1, 'ان': 1, 'انه': 1, 'ما': 1, 'لا': 1, 'هل': 1, 'ثم': 1, 'قد': 1, 'كان': 1, 'هذا': 1, 'هذه': 1, 'ذلك': 1, 'الذي': 1, 'التي': 1, 'مع': 1, 'او': 1, 'و': 1, 'ف': 1, 'ب': 1, 'ل': 1, 'ك': 1, 'كل': 1, 'بعض': 1, 'غير': 1, 'بين': 1, 'عند': 1, 'حتي': 1, 'كما': 1, 'لكن': 1, 'هو': 1, 'هي': 1, 'هم': 1, 'انا': 1, 'نحن': 1, 'انت': 1, 'يا': 1, 'اي': 1, 'ايه': 1, 'ايات': 1, 'ايه': 1, 'قران': 1, 'سوره': 1, 'سورة': 1, 'ايه': 1, 'عايز': 1, 'عاوز': 1, 'قولي': 1, 'قولى': 1, 'وريني': 1, 'هات': 1, 'فين': 1, 'ايه': 1 };

  var TOPICS = (W.QURAN_TOPICS && W.QURAN_TOPICS.t) || [];
  var TINDEX = null;
  function tindex() {
    if (TINDEX) return TINDEX;
    TINDEX = TOPICS.map(function (x) {
      return { t: x.t, k: x.k, n: x.n, refs: x.refs, nt: norm(x.t), st: (x.st || []).map(function (s) { return norm(s.charAt(0) === '=' ? s.slice(1) : s); }), sy: (x.sy || []).map(norm) };
    });
    return TINDEX;
  }

  function suraName(s) { var n = W.SURA_NAMES || []; return n[s - 1] || ('سورة ' + s); }
  function ayahText(s, a) {
    try { return (W.QTEXT.s[s - 1] || [])[a - 1] || ''; } catch (e) { return ''; }
  }
  function refText(s, a) { return 'سورة ' + suraName(s) + ' — الآية ' + ar(a); }
  function parseRefs(str) {
    if (!str) return [];
    var p = String(str).split(' '), o = [], i, m;
    for (i = 0; i < p.length; i++) { m = /^(\d+):(\d+)$/.exec(p[i]); if (m) o.push([+m[1], +m[2]]); }
    return o;
  }

  /* فهرس الكلمات → الآيات، بيتبني مرة واحدة من QTEXT (مش من شبكة) */
  var W2A = null;
  function wordIndex() {
    if (W2A) return W2A;
    W2A = {};
    var S = (W.QTEXT && W.QTEXT.s) || [], s, a, ws, i, w;
    for (s = 1; s <= S.length; s++) {
      for (a = 1; a <= S[s - 1].length; a++) {
        ws = words(S[s - 1][a - 1]);
        for (i = 0; i < ws.length; i++) {
          w = ws[i];
          if (w.length < 2) continue;
          if (!W2A[w]) W2A[w] = [];
          if (W2A[w].length < 400) W2A[w].push(s + ':' + a);
        }
      }
    }
    return W2A;
  }

  /* قرب كلمة الفهرس من كلمة السؤال: 0 تطابق تام، 1 بزيادة حرف/حرفين، 2 بسابقة، 9 لا */
  function wordHit(k, qn) {
    if (!k || !qn) return 9;
    if (k === qn) return 0;
    if (k.indexOf(qn) === 0) return (k.length - qn.length) <= 2 ? 1 : 9;
    for (var i = 0; i < PREF.length; i++) {
      if (k.indexOf(PREF[i]) === 0) {
        var rest = k.slice(PREF[i].length);
        if (rest === qn) return 2;
        if (rest.indexOf(qn) === 0 && rest.length - qn.length <= 2) return 3;
      }
    }
    return 9;
  }
  /* يطابق كلمة سؤال بجذع: بعد شيل سابقة واحدة (ال، و، ب، ك، ف، ل) لازم الجذع يبدأ الكلمة */
  var PREF = ['وال', 'بال', 'كال', 'فال', 'ال', 'و', 'ف', 'ب', 'ك', 'ل', 'لل'];
  function prefMatch(word, stem) {
    if (!word || !stem) return false;
    if (word === stem || word.indexOf(stem) === 0) return true;
    for (var i = 0; i < PREF.length; i++) {
      if (word.indexOf(PREF[i]) === 0) {
        var rest = word.slice(PREF[i].length);
        if (rest === stem || rest.indexOf(stem) === 0) return true;
      }
    }
    return false;
  }
  function isFatwa(q) { return /(فتوي|فتوى|يجوز|حرام ولا حلال|حلال ولا حرام|مكروه ولا|حكم الشرع|حكم الدين|عايز فتوي|ما حكم)/.test(norm(String(q))); }

  /* يرجع {topics:[...], ayahs:[{s,a,ref,text,topic}]} */
  function search(q, opt) {
    opt = opt || {};
    var cap = opt.n || 40;
    var qn = norm(String(q || ''));
    if (!qn) return { topics: [], ayahs: [] };
    var toks = words(q).filter(function (w) { return w.length > 1 && !STOP[w]; });
    var T = tindex(), hits = [], i, j, x, sc;

    var qws = words(q), tws, a2;
    var mOn = /\sعن\s/.exec(' ' + norm(String(q)) + ' ');
    if (mOn) {
      var after = (' ' + norm(String(q)) + ' ').slice(mOn.index + mOn[0].length).split(' ');
      var aw = after.filter(function (w) { return w.length > 2 && !STOP[w]; });
      if (aw.length) qws = aw;
    }
    for (i = 0; i < T.length; i++) {
      x = T[i]; sc = 0;
      tws = x.nt.split(' ');
      if (qn === x.nt) sc = 100;
      else {
        for (j = 0; j < tws.length; j++) {
          if (tws[j].length < 3) continue;
          for (a2 = 0; a2 < qws.length; a2++) {
            if (qws[a2] === tws[j]) sc = Math.max(sc, 90);
            else if (tws[j].length > 4 && qws[a2].indexOf(tws[j]) === 0) sc = Math.max(sc, 70);
            else if (qws[a2].length > 4 && tws[j].indexOf(qws[a2]) === 0) sc = Math.max(sc, 60);
          }
        }
      }
      for (j = 0; j < x.sy.length; j++) {
        if (!x.sy[j]) continue;
        for (a2 = 0; a2 < qws.length; a2++) { if (qws[a2] === x.sy[j]) { sc = Math.max(sc, 85); } }
      }
      if (!sc) {
        for (j = 0; j < x.st.length; j++) {
          if (!x.st[j] || x.st[j].length < 3) continue;
          for (a2 = 0; a2 < qws.length; a2++) {
            if (prefMatch(qws[a2], x.st[j])) { sc = Math.max(sc, 50); }
          }
        }
      }
      if (sc) hits.push({ t: x.t, k: x.k, n: x.n, refs: x.refs, sc: sc });
    }
    hits.sort(function (a, b) { return b.sc - a.sc || a.n - b.n; });

    var out = [], seen = {}, push = function (s, a, topic) {
      var key = s + ':' + a;
      if (seen[key]) return;
      seen[key] = 1;
      out.push({ s: s, a: a, ref: refText(s, a), text: ayahText(s, a), topic: topic || '' });
    };

    /* ١) آيات من المواضيع المطابقة */
    for (i = 0; i < hits.length && out.length < cap; i++) {
      var refs = parseRefs(hits[i].refs);
      for (j = 0; j < refs.length && out.length < cap; j++) push(refs[j][0], refs[j][1], hits[i].t);
    }
    /* ٢) آيات فيها الكلمة نفسها (أو كلمة تبدأ بيها) */
    if (out.length < cap) {
      var IX = wordIndex(), k, ref, arr, cand = [];
      for (k in IX) {
        if (!Object.prototype.hasOwnProperty.call(IX, k)) continue;
        var wd = wordHit(k, qn);
        if (wd < 9) cand.push([wd, k]);
      }
      cand.sort(function (a, b) { return a[0] - b[0] || (a[1] < b[1] ? -1 : 1); });
      for (i = 0; i < cand.length && out.length < cap; i++) {
        arr = IX[cand[i][1]];
        for (j = 0; j < arr.length && out.length < cap; j++) {
          ref = arr[j].split(':');
          push(+ref[0], +ref[1], '');
        }
      }
    }
    /* ٣) لو الكلمة مش موجودة، جرّب كلمات السؤال */
    if (!out.length && toks.length) {
      var IX2 = wordIndex();
      for (i = 0; i < toks.length && out.length < cap; i++) {
        for (var k2 in IX2) {
          if (!Object.prototype.hasOwnProperty.call(IX2, k2)) continue;
          if (k2.indexOf(toks[i]) >= 0) {
            var arr2 = IX2[k2];
            for (j = 0; j < arr2.length && out.length < cap; j++) { var r2 = arr2[j].split(':'); push(+r2[0], +r2[1], ''); }
          }
          if (out.length >= cap) break;
        }
      }
    }
    return { topics: hits.slice(0, 8), ayahs: out };
  }

  /* ===== الواجهة ===== */
  var stack = [];
  function stackScreen(title, build) {
    if (typeof W.screen === 'function') { try { return W.screen(title, build); } catch (e) { } }
    var ov = el('<div class="ftov"><div class="ftbar"><button class="ftback">رجوع</button><div class="fttitle">' + esc(title) + '</div><button class="ftx">إغلاق</button></div><div class="ftbody"></div></div>');
    var body = ov.querySelector('.ftbody');
    ov.querySelector('.ftback').onclick = function () { closeTop(); };
    ov.querySelector('.ftx').onclick = function () { closeAll(); };
    document.body.appendChild(ov); stack.push(ov);
    try { build(body, ov); } catch (e) { body.appendChild(el('<div class="fthint">حصل خطأ في الشاشة: ' + esc(e.message) + '</div>')); }
    return ov;
  }
  function closeTop() { var ov = stack.pop(); if (ov && ov.parentNode) ov.parentNode.removeChild(ov); }
  function closeAll() { while (stack.length) closeTop(); }

  function ayahHTML(x) {
    var h = '<div class="ftcard"><div class="a">' + esc(x.text) + '</div>';
    h += '<div class="ftpill">' + esc(x.ref) + (x.topic ? ' · ' + esc(x.topic) : '') + '</div></div>';
    return h;
  }

  function run() {
    stackScreen('موضوع قرآني · آية من كلمة', function (v) {
      v.innerHTML = '';
      v.appendChild(el('<div class="fthint">اكتب كلمة أو موضوع (صبر، رزق، والدين، موسى…) وطلّع الآيات اللي فيها اللفظ. ده فهرس لغوي، مش تفسير ولا فتوى.</div>'));
      var box = el('<div class="ftcard"><input class="ftin" type="text" placeholder="اكتب كلمة أو موضوع" style="width:100%;padding:10px;border-radius:10px;border:1px solid #ccc;margin:6px 0" /><button class="ftbtn">دوّر</button></div>');
      var inp = box.querySelector('.ftin'), btn = box.querySelector('.ftbtn');
      v.appendChild(box);
      var out = el('<div></div>'); v.appendChild(out);

      function show(q) {
        out.innerHTML = '';
        if (isFatwa(q)) { out.appendChild(el('<div class="ftcard"><div class="ftq">ده سؤال فتوى</div><div class="fta">التطبيق مش بيفتي. اسأل أهل العلم الموثوقين في بلدك.</div></div>')); return; }
        var res = search(q, { n: 30 });
        if (!res.ayahs.length) { out.appendChild(el('<div class="fthint">مفيش آية فيها اللفظ ده. جرّب كلمة أقصر: صبر، رزق، صلا…</div>')); return; }
        var line = '<div class="fthint">' + ar(res.ayahs.length) + ' آية';
        if (res.topics.length) {
          var tt = res.topics.slice(0, 4).map(function (t) { return t.t + ' (' + ar(t.n) + ')'; }).join(' · ');
          line += ' — مواضيع: ' + esc(tt);
        }
        out.appendChild(el(line + '</div>'));
        res.ayahs.forEach(function (x) { out.appendChild(el(ayahHTML(x))); });
      }

      function go() { var q = (inp.value || '').trim(); if (!q) return; show(q); }
      btn.onclick = go;
      inp.onkeydown = function (ev) { if (ev.key === 'Enter') go(); };

      /* مواضيع سريعة */
      var quick = el('<div class="ftbody"></div>');
      quick.appendChild(el('<div class="fthint">مواضيع جاهزة:</div>'));
      var list = TOPICS.slice(0, 40);
      list.forEach(function (t) {
        var b = el('<button class="ftpill">' + esc(t.t) + ' ' + ar(t.n) + '</button>');
        b.onclick = function () { inp.value = t.t; show(t.t); };
        quick.appendChild(b);
      });
      v.appendChild(quick);
    });
  }

  function register(key, title, sub, runFn) {
    var done = 0;
    function reg() { if (done) return true; var arr = W.__FT_FEATURES; if (!arr) return false; arr.push({ key: key, title: title, sub: sub, run: runFn }); done = 1; return true; }
    if (!reg()) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', reg); var t = 0, iv = setInterval(function () { if (reg() || ++t > 200) clearInterval(iv); }, 50); }
  }
  register('qurantopic', 'موضوع قرآني', 'آية من كلمة أو موضوع — من نص المصحف', run);

  /* واجهة للشات: الشات بينادي search(كلمة) وياخد الآيات */
  W.NOOR_QURAN_TOPIC = {
    search: search,
    topics: function () { return TOPICS.map(function (t) { return { t: t.t, n: t.n }; }); },
    ayahText: ayahText,
    refText: refText,
    /** يرجّع سطر جاهز للعرض في الشات، أو '' لو مفيش نتيجة */
    line: function (q) {
      if (isFatwa(q)) return '';
      var r = search(q, { n: 5 });
      if (!r.ayahs.length) return '';
      var x = r.ayahs[0];
      return x.text + ' (' + x.ref + ')';
    }
  };
})();
