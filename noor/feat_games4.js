/* نور الإيمان — حزمة ألعاب ٤: الألعاب ٣٦–٥٠ من ملف الخمسين لعبة
   ملف مستقل، ما بيعدّلش feat.js. ES5، أوفلاين، بدون مكتبات، بدون شبكة.
   المحتوى كله من بيانات التطبيق: نص القرآن العثماني (QTEXT)، فهرس الجذور (QROOTS)،
   فهرس الكلمات (QWORDS)، قصص الأنبياء (QASAS)، الأذكار (ADHKAR)، وبنك المحتوى (MCQ_K/cards_32). */
(function () {
  'use strict';
  var W = window, D = document;
  if (W.__GAMES4__) { return; }
  W.__GAMES4__ = 1;

  var GAPS = [];
  function gap(x) { for (var i = 0; i < GAPS.length; i++) { if (GAPS[i] === x) { return; } } GAPS.push(x); }
  W.__GAMES4_GAPS = GAPS;

  /* ---------- أدوات ---------- */
  function el(h) { var d = D.createElement('div'); d.innerHTML = String(h).trim(); return d.firstChild; }
  function esc(s) {
    return String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function ar(n) { try { return Number(n).toLocaleString('ar-EG'); } catch (e) { return String(n); } }
  function jget(k, d) {
    try { var v = W.localStorage.getItem(k); return (v === null || v === undefined) ? d : JSON.parse(v); } catch (e) { return d; }
  }
  function jset(k, v) { try { W.localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
  function خلط(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function نزّع(s) { return String(s || '').replace(/[\u064B-\u0652\u0670\u06D6-\u06ED\u08F0-\u08FF\u0610-\u061A\u0640]/g, ''); }
  function rnd(n) { return Math.floor(Math.random() * n); }
  function pick(a) { return a[rnd(a.length)]; }

  /* ---------- التخزين والجوايز: كله تحت feat.games4 ---------- */
  function purse() {
    var p = jget('feat.games4.purse', { coins: 0, xp: 0 });
    if (!p || typeof p !== 'object') { p = { coins: 0, xp: 0 }; }
    p.coins = p.coins | 0; p.xp = p.xp | 0;
    return p;
  }
  function reward(coins, xp) {
    var p = purse();
    p.coins += (coins | 0); p.xp += (xp | 0);
    jset('feat.games4.purse', p);
    return p;
  }
  function spend(coins) {
    var p = purse();
    if (p.coins < coins) { return false; }
    p.coins -= coins;
    jset('feat.games4.purse', p);
    return true;
  }
  function prog(key) {
    var s = jget('feat.games4.' + key, { level: 1, best: 0, plays: 0 });
    if (!s || typeof s !== 'object') { s = { level: 1, best: 0, plays: 0 }; }
    s.level = s.level || 1; s.best = s.best | 0; s.plays = s.plays | 0;
    return s;
  }
  function saveProg(key, s) { jset('feat.games4.' + key, s); }
  function نجوم(صح, غلط) { if (غلط === 0 && صح >= 5) { return 3; } if (غلط <= 2) { return 2; } return 1; }

  /* ---------- إطار الشاشة ---------- */
  var stack = [];
  function screen(title, build) {
    var ov = el('<div class="ftov"></div>');
    var bar = el('<div class="ftbar"><button class="ftback" aria-label="رجوع">\u2039</button><div class="fttitle">' + esc(title) + '</div><button class="ftx" aria-label="قفل">\u00D7</button></div>');
    var body = el('<div class="ftbody"></div>');
    ov.appendChild(bar); ov.appendChild(body);
    D.body.appendChild(ov);
    stack.push(ov);
    bar.querySelector('.ftback').onclick = function () { closeTop(); };
    bar.querySelector('.ftx').onclick = function () { closeAll(); };
    try { build(body, ov); } catch (e) {
      body.appendChild(el('<div class="fthint">حصل خطأ في الشاشة: ' + esc(e && e.message) + '</div>'));
    }
    return ov;
  }
  function closeTop() { var ov = stack.pop(); if (ov && ov.parentNode) { ov.parentNode.removeChild(ov); } }
  function closeAll() { while (stack.length) { closeTop(); } }

  /* ---------- CSS خاص بالألعاب ---------- */
  (function css() {
    if (D.getElementById('g4css')) { return; }
    var st = D.createElement('style');
    st.id = 'g4css';
    st.appendChild(D.createTextNode(
      '.g4rel{position:relative;height:340px;background:rgba(255,255,255,.04);border-radius:14px;overflow:hidden}' +
      '.g4tile{position:absolute;display:flex;align-items:center;justify-content:center;border-radius:12px;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.25);font-size:24px;cursor:pointer;user-select:none;min-width:52px;min-height:52px}' +
      '.g4tile.g4sel{border-color:#25d08c;background:rgba(37,208,140,.25)}' +
      '.g4row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}' +
      '.g4grid{display:grid;gap:4px;justify-content:center;margin:8px 0}' +
      '.g4cell{width:40px;height:40px;border-radius:9px;background:rgba(255,255,255,.1);display:flex;align-items:center;justify-content:center;font-size:16px;cursor:pointer;border:1px solid transparent}' +
      '.g4cell.g4water{background:rgba(70,150,230,.35)}.g4cell.g4rock{background:rgba(150,150,150,.45)}' +
      '.g4cell.g4path{background:rgba(37,208,140,.45)}.g4cell.g4goal{background:#25d08c;color:#04140c;font-weight:700}' +
      '.g4cell.g4foe{background:rgba(230,90,80,.55)}' +
      '.g4pan{flex:1;min-height:88px;border:2px dashed rgba(255,255,255,.25);border-radius:12px;padding:6px;display:flex;flex-direction:column;gap:4px}' +
      '.g4shake{animation:g4sh .3s}@keyframes g4sh{0%{transform:translateX(0)}25%{transform:translateX(-6px)}75%{transform:translateX(6px)}100%{transform:translateX(0)}}' +
      '.g4stamp{width:40px;height:40px;border-radius:50%;border:2px solid #25d08c;display:flex;align-items:center;justify-content:center;font-size:13px;color:#25d08c}' +
      '.g4light{height:14px;background:rgba(255,255,255,.12);border-radius:8px;overflow:hidden;margin:8px 0}' +
      '.g4light>i{display:block;height:100%;background:#e8b93a;width:50%}' +
      '.g4scene{position:relative;height:300px;border-radius:14px;background:linear-gradient(rgba(126,224,184,.08) 0%,rgba(126,224,184,.08) 68%,rgba(126,224,184,.20) 68%,rgba(126,224,184,.20) 100%)}' +
      '.g4it{position:absolute;width:78px;height:78px;display:flex;align-items:center;justify-content:center;cursor:pointer;border-radius:12px}' +
      '.g4it svg{stroke:#7ee0b8}' +
      '.g4big{font-size:20px;font-weight:700;margin:6px 0;line-height:1.7}' +
      '.g4treewrap{display:flex;justify-content:center;margin:6px 0}' +
      '.g4name{font-size:15px;line-height:1.2;text-align:center}' +
      '.g4ship{background:rgba(185,138,106,.22);border:2px solid rgba(185,138,106,.55);border-top:0;border-radius:0 0 70px 70px;padding:8px 8px 20px;display:inline-block;margin:6px 0}' +
      '.g4beam{height:10px;background:#2f6f5a;border-radius:6px;margin:10px 0;transition:transform .4s}' +
      '.g4tiltL{transform:rotate(-6deg)}.g4tiltR{transform:rotate(6deg)}'
    ));
    (D.head || D.getElementsByTagName('head')[0]).appendChild(st);
  })();

  /* ---------- البيانات ---------- */
  var QT = W.QTEXT || null;
  var SURA = W.SURA_NAMES || [];

  function verse(s, a) {
    try {
      var arr = QT && QT.s && QT.s[s - 1];
      if (!arr) { return null; }
      var t = arr[a - 1];
      return t ? { s: s, a: a, t: t } : null;
    } catch (e) { return null; }
  }
  function suraName(n) { return SURA[n - 1] || ('سورة ' + n); }
  function refName(v) { return suraName(v.s) + ' ' + ar(v.a); }

  /* بنك المحتوى: بيتحمّل عند الطلب (زي ما app.js بيعمل) */
  var bankState = 0, bankQ = [], BANK = null;
  function bankLoad(cb) {
    if (BANK) { cb(null); return; }
    if (bankState === 2) { cb(new Error('bank')); return; }
    bankQ.push(cb);
    if (bankState === 1) { return; }
    bankState = 1;
    function flush(err) {
      bankState = 2;
      var q = bankQ; bankQ = [];
      for (var i = 0; i < q.length; i++) { try { q[i](err); } catch (e) { } }
    }
    if (W.MCQ_K && W.MCQ_K['cards_32']) { build(); return; }
    var sc = D.createElement('script');
    sc.src = 'data/q/cards_32.js';
    sc.onload = function () { build(); };
    sc.onerror = function () { gap('بنك المحتوى data/q/cards_32.js مش متاح — النصوص المساندة اتشالت'); flush(new Error('bank')); };
    D.body.appendChild(sc);
    function build() {
      try {
        var o = W.MCQ_K && W.MCQ_K['cards_32'];
        if (!o || !o.s || !o.r) { throw new Error('no bank'); }
        var S = o.s, R = o.r, out = [];
        for (var i = 0; i < R.length; i++) {
          var r = R[i];
          out.push({
            t: String(S[r[1]] || ''), x: String(S[r[2]] || ''),
            sec: (r[6] >= 0 ? String(S[r[6]] || '') : '')
          });
        }
        BANK = out;
      } catch (e) { BANK = []; gap('بنك المحتوى مش مقروء: ' + e.message); }
      flush(null);
    }
  }
  function bankSec(name) {
    var out = [];
    if (!BANK) { return out; }
    for (var i = 0; i < BANK.length; i++) { if (BANK[i].sec === name) { out.push(BANK[i]); } }
    return out;
  }
  function bankFind(kw, n) {
    var out = [];
    if (!BANK) { return out; }
    n = n || 1;
    for (var i = 0; i < BANK.length; i++) {
      if ((BANK[i].t + ' ' + BANK[i].x).indexOf(kw) >= 0) {
        out.push(BANK[i]);
        if (out.length >= n) { break; }
      }
    }
    return out;
  }
  function bankFindT(kw, n) {
    var out = [];
    if (!BANK) { return out; }
    n = n || 1;
    for (var i = 0; i < BANK.length; i++) {
      if (BANK[i].t.indexOf(kw) >= 0) { out.push(BANK[i]); if (out.length >= n) { return out; } }
    }
    return out.length ? out : bankFind(kw, n);
  }
  function firstSentence(s) {
    var t = String(s || '');
    var m = t.split(/[.؛!؟]\s/);
    return (m[0] || t).substring(0, 160);
  }

  /* فهرس الكلمات والجذور */
  var QW = W.QWORDS || null, QR = W.QROOTS || null;
  var QW_D = null;
  function wordDisplay(bare) {
    if (!QW || !QW.words) { return bare; }
    if (!QW_D) {
      QW_D = {};
      for (var i = 0; i < QW.words.length; i++) { QW_D[QW.words[i].k] = QW.words[i].d || QW.words[i].k; }
    }
    return QW_D[bare] || bare;
  }
  function wordPool(minL, maxL) {
    var out = [];
    if (QW && QW.words) {
      for (var i = 0; i < QW.words.length; i++) {
        var w = QW.words[i];
        if (!w || !w.k) { continue; }
        if (w.k.length < minL || w.k.length > maxL) { continue; }
        if (!w.d) { continue; }
        out.push({ k: w.k, d: w.d, r: w.r || '', v: w.v || '' });
      }
    }
    if (!out.length) { gap('فهرس كلمات القرآن (QWORDS) مش متاح — كلمات اللعبة من نص القرآن مباشرة'); }
    return out;
  }
  function rootPool() {
    var map = {}, out = [], k;
    if (QW && QW.words) {
      for (var i = 0; i < QW.words.length; i++) {
        var w = QW.words[i];
        if (!w || !w.r || !w.k) { continue; }
        if (w.k.length < 3 || w.k.length > 9) { continue; }
        if (!map[w.r]) { map[w.r] = []; }
        if (map[w.r].indexOf(w.k) < 0) { map[w.r].push(w.k); }
      }
    }
    if (QR && QR.roots) {
      for (var j = 0; j < QR.roots.length; j++) {
        var r = QR.roots[j];
        if (!r || !r.w || !map[r.r]) { continue; }
        for (var m = 0; m < r.w.length; m++) { if (map[r.r].indexOf(r.w[m]) < 0) { map[r.r].push(r.w[m]); } }
      }
    }
    for (k in map) {
      if (!map.hasOwnProperty(k)) { continue; }
      if (map[k].length >= 4) { out.push({ r: k, w: map[k].slice(0, 12) }); }
    }
    if (!out.length) { gap('جذور الكلمات مش متاحة (QWORDS.r / QROOTS) — شجرة الجذر مش هتشتغل'); }
    return out;
  }
  var QASAS = W.QASAS || [];
  function storyOf(name) {
    for (var i = 0; i < QASAS.length; i++) { if (QASAS[i].title.indexOf(name) >= 0) { return QASAS[i]; } }
    return null;
  }
  function storyLines(name, n) {
    var s = storyOf(name);
    if (!s) { gap('قصة ' + name + ' مش موجودة في QASAS'); return []; }
    var parts = String(s.body).split(/[.؟!]\s+/);
    var out = [];
    for (var i = 0; i < parts.length && out.length < (n || 4); i++) {
      var t = parts[i].trim();
      if (t.length > 25) { out.push(t + '.'); }
    }
    if (!out.length) { out.push(String(s.body).substring(0, 120)); }
    return out;
  }
  var ADHKAR = W.ADHKAR || [];

  /* ---------- هيدر ونتيجة ---------- */
  function pill(v, txt) {
    var p = el('<div class="ftpill">' + esc(txt) + '</div>');
    v.appendChild(p);
    return p;
  }
  function done(v, key, صح, غلط, again) {
    var ن = نجوم(صح, غلط), ج = reward(صح * 4 + ن * 3, صح * 6 + ن * 4);
    var st = prog(key);
    st.plays++; if (صح > st.best) { st.best = صح; }
    if (صح >= 5 && st.level < 3) { st.level++; }
    saveProg(key, st);
    v.innerHTML = '';
    v.appendChild(el('<div class="ftcard"><div class="ftq">خلصت الجولة</div>' +
      '<div class="fta">' + ar(صح) + ' صح · ' + ar(غلط) + ' غلط</div>' +
      '<div class="ftsec">' + '★★★'.slice(0, ن) + '☆☆☆'.slice(0, 3 - ن) + ' · معاك ' + ar(ج.coins) + ' عملة · المستوى ' + ar(st.level) + '</div></div>'));
    var b1 = el('<button class="ftbtn">جولة تانية</button>');
    b1.onclick = function () { again(); };
    var b2 = el('<button class="ftbtn ghost">رجوع</button>');
    b2.onclick = closeTop;
    v.appendChild(b1); v.appendChild(b2);
  }

  /* ============================================================
     الألعاب
     ============================================================ */
  var GAMES = [];

  /* ---------- ٣٦) رحلة العمرة والحج ---------- */
  var UMRAH_STATIONS = [
    { k: 'دخول المسجد الحرام', taps: 3, word: 'أدخل', search: 'دخول المسجد الحرام' },
    { k: 'الطواف', taps: 3, word: 'أطوف', search: 'الطواف' },
    { k: 'ركعتان بعد الطواف', taps: 2, word: 'أصلي', search: 'ركعتان بعد الطواف' },
    { k: 'السعي', taps: 4, word: 'أسعى', search: 'السعي' },
    { k: 'الحلق أو التقصير', taps: 2, word: 'أقصّر', search: 'الحلق أو التقصير' }
  ];

  function g36(v, st) {
    var idx = 0, taps = 0, notes = {};
    var passport = el('<div class="g4row" style="min-height:46px"></div>');
    var stage = el('<div></div>');
    v.appendChild(pill(v, 'المستوى ' + ar(st.level) + ' · جواز الرحلة'));
    v.appendChild(passport);
    v.appendChild(stage);

    function render() {
      stage.innerHTML = '';
      if (idx >= UMRAH_STATIONS.length) {
        stage.appendChild(el('<div class="g4big">جواز الرحلة اكتمل — كل محطة ليها ختم</div>'));
        st.right++;
        var b = el('<button class="ftbtn">رحلة تانية</button>');
        b.onclick = function () { idx = 0; taps = 0; passport.innerHTML = ''; render(); };
        stage.appendChild(b);
        if (st.right >= 2) { done(v, 'g36umrah', st.right, st.wrong, function () { g36(v, st); }); }
        return;
      }
      var s = UMRAH_STATIONS[idx];
      var need = s.taps + (st.level - 1);
      stage.appendChild(el('<div class="ftq">' + esc(s.k) + '</div>'));
      stage.appendChild(el('<div class="fthint">دوس «' + esc(s.word) + '» ' + ar(need) + ' مرات عشان تاخد الختم</div>'));
      var b = el('<button class="ftbtn">' + esc(s.word) + '</button>');
      b.onclick = function () {
        taps++;
        if (taps >= need) {
          taps = 0;
          var sp = el('<div class="g4stamp">' + esc(s.k.substring(0, 5)) + '</div>');
          passport.appendChild(sp);
          st.right++;
          idx++;
          render();
        } else {
          stage.querySelector('.fthint').textContent = ar(taps) + ' من ' + ar(need);
        }
      };
      stage.appendChild(b);
      var note = notes[s.search] || notes[s.k];
      if (note) {
        stage.appendChild(el('<div class="ftcard"><div class="ftsec">' + esc(note.t) + '</div><div class="fta" style="font-size:15px">' + esc(firstSentence(note.x)) + '</div></div>'));
      }
    }
    render();
    bankLoad(function () {
      var sec = bankSec('العمرة خطوة بخطوة');
      for (var i = 0; i < sec.length; i++) {
        for (var j = 0; j < UMRAH_STATIONS.length; j++) {
          if (sec[i].t.indexOf(UMRAH_STATIONS[j].search) >= 0 && !notes[UMRAH_STATIONS[j].search]) {
            notes[UMRAH_STATIONS[j].search] = sec[i];
          }
        }
      }
      if (!sec.length) { gap('قسم «العمرة خطوة بخطوة» مش موجود في البنك — محطات العمرة اتعرضت بأسمائها بس'); }
      render();
    });
  }

  /* ---------- ٣٧) صيّاد الحروف ---------- */
  var NONJOIN = 'ادذرزوآأإؤءةىٰ';
  function isNonJoin(ch) { return NONJOIN.indexOf(ch) >= 0; }
  function formOf(ch, where) {
    if (where === 'first') { return isNonJoin(ch) ? ch : ch + '\u0640'; }
    if (where === 'middle') { return isNonJoin(ch) ? ch : '\u0640' + ch + '\u0640'; }
    if (where === 'last') { return isNonJoin(ch) ? ch : '\u0640' + ch; }
    return ch;
  }
  var AR_LETTERS = 'ابتثجحخدذرزسشصضطظعغفقكلمنهوي';

  function g37(v, st) {
    var pool = wordPool(3, 6);
    var words = [];
    for (var i = 0; i < pool.length; i++) { if (نزّع(pool[i].k).length >= 3 && نزّع(pool[i].k).length <= 6) { words.push(pool[i]); } }
    if (!words.length) {
      var fallback = ['كتاب', 'علم', 'نور', 'قلم', 'صبر', 'شمس', 'قمر', 'باب'];
      for (var f = 0; f < fallback.length; f++) { words.push({ k: fallback[f], d: fallback[f] }); }
    }
    var area = el('<div class="g4rel"></div>');
    var q = el('<div class="ftq"></div>');
    v.appendChild(q);
    v.appendChild(area);
    var want = null, where = 'first', word = '', tiles = [], timer = null;

    function newRound() {
      var w = pick(words);
      var bare = نزّع(w.k);
      where = (st.level === 1) ? (Math.random() < 0.5 ? 'first' : 'last') : pick(['first', 'middle', 'last']);
      var i = where === 'first' ? 0 : (where === 'last' ? bare.length - 1 : Math.floor(bare.length / 2));
      var ch = bare.charAt(i);
      if (isNonJoin(ch)) { where = 'last'; ch = bare.charAt(bare.length - 1); }
      want = ch; word = bare;
      var whereName = where === 'first' ? 'أول الكلمة' : (where === 'last' ? 'آخر الكلمة' : 'وسط الكلمة');
      q.textContent = '«' + w.d + '» — امسك الحرف اللي شكله ' + whereName;
    }
    function spawn() {
      if (!want) { return; }
      var ok = Math.random() < 0.45;
      var ch = ok ? want : AR_LETTERS.charAt(rnd(AR_LETTERS.length));
      if (!ok && ch === want) { ch = AR_LETTERS.charAt(rnd(AR_LETTERS.length)); }
      var t = el('<div role="button" tabindex="0" class="g4tile">' + esc(formOf(ch, where)) + '</div>');
      t.style.left = rnd(Math.max(1, (area.clientWidth || 300) - 70)) + 'px';
      t.style.top = '-50px';
      var dead = false;
      t.onclick = function () {
        if (dead) { return; }
        dead = true;
        if (ok) { st.right++; t.style.background = 'rgba(37,208,140,.35)'; }
        else {
          st.wrong++;
          t.className = 'g4tile g4shake';
        }
        if (st.right >= 6) { clearInterval(timer); done(v, 'g37huroof', st.right, st.wrong, function () { g37(v, st); }); return; }
        newRound();
      };
      t.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } };
      area.appendChild(t);
      tiles.push(t);
    }
    function move() {
      for (var i = 0; i < tiles.length; i++) {
        var t = tiles[i];
        if (!t.parentNode) { continue; }
        var top = parseInt(t.style.top, 10) || 0;
        t.style.top = (top + 4 + st.level) + 'px';
        if (top > 290) { t.parentNode.removeChild(t); }
      }
    }
    newRound();
    spawn();
    spawn();
    var spawnT = setInterval(spawn, Math.max(700, 1400 - st.level * 200));
    timer = setInterval(move, 45);
    var stop = setInterval(function () {
      if (!v.parentNode) { clearInterval(spawnT); clearInterval(timer); clearInterval(stop); }
    }, 800);
  }

  /* ---------- ٣٨) تشكيل الكلمة ---------- */
  var MARKS = [
    { c: '\u064E', n: 'فتحة' }, { c: '\u064F', n: 'ضمة' },
    { c: '\u0650', n: 'كسرة' }, { c: '\u0652', n: 'سكون' }
  ];
  function markedWords() {
    var pool = wordPool(3, 6), out = [], MARKS_RE = /[\u064E\u064F\u0650\u0652]/;
    for (var i = 0; i < pool.length && out.length < 500; i++) {
      var d = pool[i].d, k = نزّع(pool[i].k);
      if (!d || k.length < 3 || k.length > 6) { continue; }
      if (/[\u064B-\u064D\u0651\u0670\u06D6-\u06ED]/.test(d)) { continue; }
      var letters = d.split(''), slots = [], ok = true;
      for (var j = 0; j < letters.length; j++) {
        var ch = letters[j];
        if (/[\u0621-\u064A]/.test(ch)) { slots.push({ ch: ch, m: null }); }
        else if (MARKS_RE.test(ch)) {
          if (!slots.length || slots[slots.length - 1].m) { ok = false; break; }
          slots[slots.length - 1].m = ch;
        } else { ok = false; break; }
      }
      if (!ok) { continue; }
      var need = 0;
      for (var s = 0; s < slots.length; s++) { if (slots[s].m) { need++; } }
      if (need < 2) { continue; }
      out.push({ d: d, k: pool[i].k, slots: slots, need: need, v: pool[i].v });
    }
    if (!out.length) { gap('كلمات مشكَّلة للتشكيل مش متاحة في فهرس الكلمات'); }
    return out;
  }
  function verseOfPos(pos) {
    var m = /^(\d+):(\d+)/.exec(String(pos || ''));
    if (!m) { return null; }
    return verse(+m[1], +m[2]);
  }

  function g38(v, st) {
    var words = markedWords(), sel = null;
    v.appendChild(pill(v, 'المستوى ' + ar(st.level)));
    var q = el('<div class="ftq"></div>');
    var box = el('<div class="g4row" style="min-height:70px;font-size:30px"></div>');
    var tray = el('<div class="g4row"></div>');
    var ctx = el('<div class="fthint"></div>');
    v.appendChild(q); v.appendChild(box); v.appendChild(tray); v.appendChild(ctx);
    if (!words.length) { v.appendChild(el('<div class="fthint">محتاج كلمات مشكَّلة من بيانات التطبيق.</div>')); return; }

    for (var i = 0; i < MARKS.length; i++) {
      (function (mk) {
        var b = el('<button class="ftbtn ghost">\u0640' + mk.c + ' ' + esc(mk.n) + '</button>');
        b.onclick = function () {
          sel = mk.c;
          var all = tray.querySelectorAll('button');
          for (var x = 0; x < all.length; x++) { all[x].className = 'ftbtn ghost'; }
          b.className = 'ftbtn';
          ctx.textContent = 'اختار الحرف اللي عليه الحركة دي';
        };
        tray.appendChild(b);
      })(MARKS[i]);
    }

    function round() {
      box.innerHTML = ''; ctx.textContent = ''; sel = null;
      var w = pick(words), filled = 0;
      q.textContent = 'حط الحركات الصح على الكلمة';
      for (var i2 = 0; i2 < w.slots.length; i2++) {
        (function (slot, idx) {
          var cell = el('<div role="button" tabindex="0" class="g4tile" style="position:static">' + esc(slot.ch) + '</div>');
          if (!slot.m) { cell.style.opacity = '.6'; }
          cell.onclick = function () {
            if (!slot.m) { ctx.textContent = 'الحرف ده مالوش حركة في الكلمة دي'; return; }
            if (!sel) { ctx.textContent = 'اختار حركة من تحت الأول'; return; }
            if (sel === slot.m) {
              cell.appendChild(D.createTextNode(sel));
              cell.className = 'g4tile g4sel';
              filled++; st.right++; sel = null;
              if (filled >= w.need) {
                ctx.textContent = 'ظبطت: ' + w.d;
                var vs = verseOfPos(w.v);
                if (vs) { ctx.textContent += ' — في الآية: ' + vs.t.substring(0, 70) + ' (' + refName(vs) + ')'; }
                if (st.right >= 6) { done(v, 'g38tashkeel', st.right, st.wrong, function () { g38(v, st); }); return; }
                setTimeout(round, 700);
              } else { ctx.textContent = 'كمّل باقي الحركات (' + ar(filled) + ' من ' + ar(w.need) + ')'; }
            } else {
              st.wrong++;
              cell.className = 'g4tile g4shake';
              ctx.textContent = 'الحركة دي مش هنا';
              setTimeout(function () { cell.className = 'g4tile'; }, 320);
            }
          };
          cell.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } };
          box.appendChild(cell);
        })(w.slots[i2], i2);
      }
    }
    round();
  }

  /* ---------- ٣٩) شجرة الجذر ---------- */
  function drawTree(branches) {
    var w = 200, h = 120, svg = '<div class="g4treewrap"><svg width="' + w + '" height="' + h + '" viewBox="0 0 200 120" fill="none" stroke="#7ee0b8" stroke-width="3" stroke-linecap="round">';
    svg += '<line x1="100" y1="118" x2="100" y2="86" stroke="#b98a6a" stroke-width="5"/>';
    svg += '<line x1="100" y1="112" x2="86" y2="118" stroke="#b98a6a" stroke-width="4"/>';
    svg += '<line x1="100" y1="112" x2="114" y2="118" stroke="#b98a6a" stroke-width="4"/>';
    var n = Math.min(6, branches);
    for (var i = 0; i < n; i++) {
      var side = (i % 2 === 0) ? 1 : -1;
      var x2 = 100 + side * (22 + i * 9);
      var y2 = 84 - i * 11;
      svg += '<line x1="100" y1="' + (86 - i * 8) + '" x2="' + x2 + '" y2="' + y2 + '" />';
      svg += '<circle cx="' + x2 + '" cy="' + y2 + '" r="7" fill="rgba(126,224,184,.35)" stroke="#7ee0b8"/>';
    }
    if (!n) { svg += '<circle cx="100" cy="80" r="6" fill="rgba(126,224,184,.3)" stroke="#7ee0b8"/>'; }
    svg += '</svg></div>';
    return svg;
  }

  function g39(v, st) {
    var roots = rootPool();
    v.appendChild(pill(v, 'المستوى ' + ar(st.level)));
    var q = el('<div class="ftq"></div>');
    var tree = el('<div class="g4big"></div>');
    var opts = el('<div class="g4row"></div>');
    var hint = el('<div class="fthint"></div>');
    v.appendChild(q); v.appendChild(tree); v.appendChild(opts); v.appendChild(hint);
    if (!roots.length) { v.appendChild(el('<div class="fthint">محتاج فهرس جذور من بيانات التطبيق.</div>')); return; }
    var branches = 0;

    function round() {
      opts.innerHTML = '';
      var r = pick(roots);
      var right = pick(r.w);
      var others = [], guard = 0;
      while (others.length < 3 && guard++ < 400) {
        var r2 = pick(roots);
        if (r2.r === r.r) { continue; }
        var w2 = pick(r2.w);
        if (others.indexOf(w2) < 0 && w2 !== right) { others.push(w2); }
      }
      q.textContent = 'الجذر: ' + r.r.split('').join(' · ');
      tree.innerHTML = drawTree(branches);
      hint.textContent = 'اختار الكلمة اللي طالعة من نفس الجذر';
      var all = خلط(others.concat([right]));
      for (var i = 0; i < all.length; i++) {
        (function (word, isRight) {
          var b = el('<button class="ftbtn ghost">' + esc(wordDisplay(word)) + '</button>');
          b.onclick = function () {
            if (isRight) {
              branches++; st.right++;
              hint.textContent = 'فرع جديد: ' + wordDisplay(word);
              if (st.right >= 6) { done(v, 'g39root', st.right, st.wrong, function () { g39(v, st); }); return; }
              setTimeout(round, 420);
            } else {
              st.wrong++;
              b.className = 'ftbtn ghost g4shake';
              hint.textContent = '«' + wordDisplay(word) + '» مش من الجذر ده';
            }
          };
          opts.appendChild(b);
        })(all[i], all[i] === right);
      }
    }
    round();
  }

  /* ---------- ٤٠) كلمة في مشهد ---------- */
  var SCENES = [
    { n: 'السوق', it: [
      { w: 'خبز', d: 'M6,24 q14,-14 28,0 q-14,12 -28,0 Z M12,18 L10,22 M18,16 L16,22 M24,16 L26,22' },
      { w: 'فاكهة', d: 'M20,22 m-11,0 a11,11 0 1,0 22,0 a11,11 0 1,0 -22,0 M20,11 L20,6 M20,6 q6,-4 9,0 q-6,3 -9,0' },
      { w: 'ميزان', d: 'M20,6 L20,32 M8,32 L32,32 M8,10 L32,10 M8,10 L4,18 M8,10 L12,18 M4,18 q4,5 8,0 M32,10 L28,18 M32,10 L36,18 M28,18 q4,5 8,0' },
      { w: 'سلة', d: 'M6,16 L34,16 L30,34 L10,34 Z M12,16 q8,-12 16,0 M14,22 L14,30 M20,22 L20,30 M26,22 L26,30' },
      { w: 'نقود', d: 'M8,20 a9,9 0 1,0 18,0 a9,9 0 1,0 -18,0 M22,20 a9,9 0 1,0 12,0 M12,20 L20,20' }
    ] },
    { n: 'البيت', it: [
      { w: 'باب', d: 'M11,34 L11,10 L29,10 L29,34 Z M15,14 L25,14 L25,30 L15,30 Z M24,22 L24,23' },
      { w: 'نافذة', d: 'M8,10 L32,10 L32,26 L8,26 Z M8,18 L32,18 M20,10 L20,26' },
      { w: 'كرسي', d: 'M12,8 L12,26 L30,26 M12,26 L12,34 M30,26 L30,34 M12,20 L30,20' },
      { w: 'سرير', d: 'M4,28 L36,28 L36,34 M4,28 L4,14 L4,22 M4,22 L36,22 M8,22 L18,22 L18,18 L8,18 Z' },
      { w: 'سجادة', d: 'M5,18 L35,18 L35,32 L5,32 Z M9,22 L31,22 M9,28 L31,28 M5,18 L9,14 M35,18 L31,14' }
    ] },
    { n: 'المسجد', it: [
      { w: 'منارة', d: 'M17,34 L17,14 L23,14 L23,34 Z M15,14 L25,14 M20,6 L20,10 M18,10 a2,2 0 0,1 4,0 M17,20 L23,20' },
      { w: 'محراب', d: 'M11,34 L11,18 a9,9 0 0,1 18,0 L29,34 Z M15,34 L15,20 a5,5 0 0,1 10,0 L25,34' },
      { w: 'سجادة', d: 'M6,20 L34,20 L34,34 L6,34 Z M20,20 L20,26 M14,26 q6,-6 12,0' },
      { w: 'مصحف', d: 'M20,14 L6,10 L6,28 L20,32 L34,28 L34,10 Z M20,14 L20,32 M10,14 L16,16 M24,16 L30,14' },
      { w: 'ماء', d: 'M6,24 q7,-8 14,0 q7,8 14,0 M6,31 q7,-8 14,0 q7,8 14,0' }
    ] },
    { n: 'المزرعة', it: [
      { w: 'شجرة', d: 'M20,34 L20,22 M20,22 L12,14 M20,22 L28,14 M20,22 L20,8 M14,8 a7,7 0 1,0 12,0 a7,7 0 1,0 -12,0' },
      { w: 'بئر', d: 'M10,20 L30,20 L30,34 L10,34 Z M10,20 L20,10 L30,20 M20,20 L20,34 M16,20 L16,34 M24,20 L24,34' },
      { w: 'حصاد', d: 'M14,34 L14,10 M14,12 q-5,-2 -5,-7 M14,12 q5,-2 5,-7 M14,19 q-5,-2 -5,-7 M14,19 q5,-2 5,-7 M14,26 q-5,-2 -5,-7 M14,26 q5,-2 5,-7' },
      { w: 'دلو', d: 'M13,16 L27,16 L24,32 L16,32 Z M13,16 q7,-9 14,0 M16,22 L24,22' },
      { w: 'دجاجة', d: 'M22,24 a7,7 0 1,0 -14,0 a7,7 0 1,0 14,0 M22,18 a4,4 0 1,0 8,0 a4,4 0 1,0 -8,0 M30,18 L34,17 M18,31 L18,35 M24,31 L24,35 M11,24 q4,3 7,0' }
    ] }
  ];

  function g40(v, st) {
    var q = el('<div class="ftq"></div>');
    var host = el('<div></div>');
    v.appendChild(q); v.appendChild(host);
    var sc = null, target = null, count = 0;
    var POS = [[4, 4], [58, 4], [4, 56], [58, 56], [30, 30]];

    function draw() {
      host.innerHTML = '';
      sc = pick(SCENES);
      var wrap = el('<div class="g4scene"></div>');
      host.appendChild(wrap);
      var items = خلط(sc.it.slice(0));
      for (var i = 0; i < items.length; i++) {
        (function (it, idx) {
          var cell = el('<div role="button" tabindex="0" aria-label="عنصر في المشهد — اضغط تختاره" class="g4it" data-w="' + esc(it.w) + '"><svg width="52" height="44" viewBox="0 0 40 40" fill="none" stroke-width="2.4" stroke-linecap="round"><path d="' + it.d + '"/></svg></div>');
          cell.style.left = POS[idx][0] + '%';
          cell.style.top = POS[idx][1] + '%';
          cell.onclick = function () {
            if (!target) { return; }
            if (it.w === target.w) {
              st.right++; count++;
              cell.style.background = 'rgba(37,208,140,.3)';
              if (st.right >= 6) { done(v, 'g40scene', st.right, st.wrong, function () { g40(v, st); }); return; }
              setTimeout(function () { if (count % 5 === 0) { draw(); } else { nextWord(); } }, 350);
            } else {
              st.wrong++;
              cell.className = 'g4it g4shake';
              setTimeout(function () { cell.className = 'g4it'; }, 320);
            }
          };
          cell.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } };
          wrap.appendChild(cell);
        })(items[i], i);
      }
      wrap.appendChild(el('<div class="fthint" style="position:absolute;bottom:6px;right:10px">مشهد: ' + sc.n + '</div>'));
      nextWord();
    }
    function nextWord() {
      target = pick(sc.it);
      q.textContent = 'فين «' + target.w + '» في ' + sc.n + '؟';
    }
    draw();
  }

  /* ---------- ٤١) طوب الجملة ---------- */
  var PARTICLES = ('من في على إلى عن أن إن لا ما لم لن قد هل يا ثم بل حتى مع هذا هذه ذلك التي الذي الذين و ف ب ل ك أو أم كل بعد قبل بين عند لكن كما إذا إذ أي كيف متى أين ولا وما ومن وفي وعلى وإلى أنه أنها إنه إنها لقد هكذا').split(' ');
  var PAST = ('قال قالوا كان كانت آمن آمنوا جعل خلق أرسل أنزل علم كتب صدق ظلم كفر عمل رزق هدى نصر غفر رحم سمع رأى أتى جاء ذهب قام صام أطعم سقى بنى حمل رفع وضع ذكر شكر صبر تلا قرأ').split(' ');
  function wordType(w) {
    var b = نزّع(w).replace(/[^\u0621-\u064a]/g, '');
    for (var i = 0; i < PARTICLES.length; i++) { if (PARTICLES[i] === b) { return 'حرف'; } }
    for (var j = 0; j < PAST.length; j++) { if (PAST[j] === b) { return 'فعل'; } }
    if (/^[يتنأ]/.test(b) && b.length >= 3) { return 'فعل'; }
    if (/^(و|ف|ب|ل|ك)[يتنأ]/.test(b) && b.length >= 4) { return 'فعل'; }
    return 'اسم';
  }
  function sentencePool() {
    var out = [], i, j;
    if (QT && QT.s) {
      for (i = 1; i <= 114; i++) {
        var arr = QT.s[i - 1] || [];
        for (j = 0; j < arr.length; j++) {
          var ws = String(arr[j]).split(/\s+/);
          if (ws.length >= 3 && ws.length <= 6) { out.push({ w: ws, ref: suraName(i) + ' ' + ar(j + 1), src: 'آية' }); }
        }
        if (out.length > 700) { break; }
      }
    }
    for (var k = 0; k < ADHKAR.length && out.length < 900; k++) {
      var s = String(ADHKAR[k].t || '').split(/[.،؛!؟\n]/)[0];
      var w2 = s.split(/\s+/);
      if (w2.length >= 3 && w2.length <= 6) { out.push({ w: w2, ref: ADHKAR[k].g || 'ذكر', src: 'ذكر' }); }
    }
    if (!out.length) { gap('جمل لبناء الجملة مش متاحة'); }
    return out;
  }

  function g41(v, st) {
    var pool = sentencePool();
    v.appendChild(pill(v, 'المستوى ' + ar(st.level)));
    var q = el('<div class="ftq"></div>');
    var line = el('<div class="g4row" style="min-height:56px"></div>');
    var bank = el('<div class="g4row"></div>');
    var hint = el('<div class="fthint">الأصفر فعل · الأزرق اسم · الرمادي حرف</div>');
    v.appendChild(q); v.appendChild(line); v.appendChild(bank); v.appendChild(hint);
    if (!pool.length) { return; }
    var cur = null, pos = 0;

    function round() {
      line.innerHTML = ''; bank.innerHTML = ''; pos = 0;
      cur = pick(pool);
      q.textContent = 'ابنِ ' + cur.src + ' بالترتيب (' + cur.ref + ')';
      var blocks = [];
      for (var i = 0; i < cur.w.length; i++) { blocks.push({ w: cur.w[i], i: i }); }
      if (st.level >= 2 && pool.length > 6) {
        var extra = pick(pool);
        for (var e = 0; e < (st.level - 1); e++) { blocks.push({ w: pick(extra.w), i: -1 }); }
      }
      blocks = خلط(blocks);
      for (var b = 0; b < blocks.length; b++) {
        (function (blk) {
          var t = wordType(blk.w);
          var btn = el('<button class="ftbtn ghost" data-t="' + esc(t) + '">' + esc(blk.w) + '</button>');
          btn.style.borderColor = t === 'فعل' ? '#e8b93a' : (t === 'حرف' ? '#889' : '#4a90c2');
          btn.onclick = function () {
            if (blk.i === pos) {
              var chip = el('<span class="ftcard" style="padding:6px 10px;margin:0;display:inline-block">' + esc(blk.w) + '</span>');
              line.appendChild(chip);
              if (btn.parentNode) { btn.parentNode.removeChild(btn); }
              pos++; st.right++;
              if (pos >= cur.w.length) {
                hint.textContent = 'الجملة اتقرأت: ' + cur.w.join(' ') + ' — ' + cur.ref;
                if (st.right >= 6) { done(v, 'g41bricks', st.right, st.wrong, function () { g41(v, st); }); return; }
                setTimeout(round, 800);
              }
            } else {
              st.wrong++;
              btn.className = 'ftbtn ghost g4shake';
              hint.textContent = 'البلوك ده مكانه مش هنا';
              setTimeout(function () { btn.className = 'ftbtn ghost'; }, 320);
            }
          };
          bank.appendChild(btn);
        })(blocks[b]);
      }
    }
    round();
  }

  /* ---------- ٤٢) ميزان الأخلاق ---------- */
  var AKHLAQ = [
    { w: 'الصدق', good: true, ref: [9, 119] },
    { w: 'الأمانة', good: true, ref: [4, 58] },
    { w: 'الإحسان للناس', good: true, ref: [16, 90] },
    { w: 'مساعدة المحتاج', good: true, ref: [5, 2] },
    { w: 'الرحمة', good: true, ref: [21, 107] },
    { w: 'الصبر', good: true, ref: [2, 153] },
    { w: 'الإحسان للجار', good: true, ref: [4, 36] },
    { w: 'الغيبة', good: false, ref: [49, 12] },
    { w: 'الكذب', good: false, ref: [22, 30] },
    { w: 'السخرية من حد', good: false, ref: [49, 11] },
    { w: 'الظلم', good: false, ref: [25, 19] },
    { w: 'الكلام الوحش', good: false, ref: [33, 70] }
  ];

  function g42(v, st) {
    v.appendChild(pill(v, 'المستوى ' + ar(st.level)));
    var q = el('<div class="ftq"></div>');
    var beam = el('<div class="g4beam"></div>');
    var board = el('<div class="g4row" style="align-items:flex-start"></div>');
    var badCol = el('<div style="flex:1"><div class="fthint">سيئ</div></div>');
    var goodCol = el('<div style="flex:1"><div class="fthint">حسن</div></div>');
    var panBad = el('<div class="g4pan"></div>');
    var panGood = el('<div class="g4pan"></div>');
    var dalil = el('<div class="fthint"></div>');
    var cardBox = el('<div></div>');
    badCol.appendChild(panBad); goodCol.appendChild(panGood);
    board.appendChild(badCol); board.appendChild(goodCol);
    v.appendChild(q); v.appendChild(cardBox); v.appendChild(beam); v.appendChild(board); v.appendChild(dalil);
    var cur = null;

    function round() {
      cardBox.innerHTML = ''; dalil.textContent = '';
      beam.className = 'g4beam';
      panBad.innerHTML = ''; panGood.innerHTML = '';
      cur = pick(AKHLAQ);
      q.textContent = '«' + cur.w + '» — حسن ولا سيئ؟';
      var c = el('<div class="ftcard"><div class="ftq">' + esc(cur.w) + '</div></div>');
      cardBox.appendChild(c);
      var b1 = el('<button class="ftbtn ghost">حسن</button>');
      b1.onclick = function () { judge(true); };
      var b2 = el('<button class="ftbtn ghost">سيئ</button>');
      b2.onclick = function () { judge(false); };
      panGood.appendChild(b1); panBad.appendChild(b2);
    }
    function judge(good) {
      if (!cur) { return; }
      var c = cur;
      cur = null;
      var chip = el('<div class="ftcard" style="padding:6px;margin:2px 0;font-size:14px">' + esc(c.w) + '</div>');
      if (good) { panGood.appendChild(chip); beam.className = 'g4beam g4tiltR'; }
      else { panBad.appendChild(chip); beam.className = 'g4beam g4tiltL'; }
      var vs = verse(c.ref[0], c.ref[1]);
      if (vs) { dalil.textContent = c.w + ' ' + (c.good ? 'حسن' : 'سيئ') + ' — قال الله: «' + vs.t + '» (' + refName(vs) + ')'; }
      else { dalil.textContent = c.w + ' ' + (c.good ? 'حسن' : 'سيئ'); gap('آية ' + c.ref.join(':') + ' مش موجودة في نص القرآن'); }
      if (good === c.good) { st.right++; } else { st.wrong++; }
      if (st.right >= 6) { done(v, 'g42mizan', st.right, st.wrong, function () { g42(v, st); }); return; }
      setTimeout(round, 1100);
    }
    round();
  }

  /* ---------- ٤٣) يوم في حياة ---------- */
  var DAY = [
    { t: 'الصبح — المنبه رن', o: [{ l: 'أصحى وأصلي الفجر', n: 14 }, { l: 'أرجع أنام', n: -6 }] },
    { t: 'الفطار — السفرة جاهزة', o: [{ l: 'أسمّي وأاكل بإيدي اليمين', n: 10 }, { l: 'أاكل وأنا واقف وأنا بتكلم', n: -5 }] },
    { t: 'قبل المدرسة — الشنطة مش جاهزة', o: [{ l: 'أجهزها من بدري', n: 8 }, { l: 'أستنى حد يجهزها لي', n: -4 }] },
    { t: 'في الفصل — زميلك نسي كتابه', o: [{ l: 'أديله كتابي ونذاكر سوا', n: 12 }, { l: 'أسيبها وأضحك', n: -8 }] },
    { t: 'الفسحة — لقيت فلوس في الأرض', o: [{ l: 'أدور على صاحبها', n: 14 }, { l: 'أشتري بيها حاجة', n: -10 }] },
    { t: 'بعد المدرسة — ماما تعبانة', o: [{ l: 'أساعدها في البيت', n: 12 }, { l: 'أقعد على الموبايل', n: -5 }] },
    { t: 'المغرب — حد بيتنمّر على ولد في الشارع', o: [{ l: 'أوقفه وأدافع عن الولد', n: 13 }, { l: 'أبعد نفسي', n: -7 }] },
    { t: 'بالليل — قبل النوم', o: [{ l: 'أقول أذكار النوم وأسامح كل الناس', n: 12 }, { l: 'أفضل صاحي أزعل من حد', n: -8 }] }
  ];

  function g43(v, st) {
    var i = 0, light = 50, log = [];
    var bar = el('<div class="g4light"><i style="width:50%"></i></div>');
    var q = el('<div class="ftq"></div>');
    var opts = el('<div></div>');
    var story = el('<div class="fthint"></div>');
    v.appendChild(pill(v, 'المستوى ' + ar(st.level)));
    v.appendChild(bar); v.appendChild(q); v.appendChild(opts); v.appendChild(story);
    var fill = bar.firstChild;

    function paint() {
      fill.style.width = Math.max(0, Math.min(100, light)) + '%';
      fill.style.background = light > 60 ? '#e8b93a' : (light > 35 ? '#c9c14a' : '#b98a6a');
    }
    function step() {
      opts.innerHTML = '';
      if (i >= DAY.length) {
        var s = 'يومك خلص. ';
        s += light >= 70 ? 'يومك كان مليان نور، وكل قرار صغير جمع حاجة حلوة.' : (light >= 45 ? 'يومك كان متوسط، فيه حاجات حلوة وحاجات كان ممكن أحسن.' : 'يومك كان تعبان شوية، وبكرة يوم جديد تبدأ فيه من أول وجديد.');
        story.textContent = s;
        st.right++;
        if (st.right >= 6) { done(v, 'g43day', st.right, st.wrong, function () { g43(v, st); }); return; }
        setTimeout(function () { i = 0; light = 50; log = []; paint(); step(); }, 1800);
        return;
      }
      var d = DAY[i];
      q.textContent = d.t;
      for (var k = 0; k < d.o.length; k++) {
        (function (op) {
          var b = el('<button class="ftbtn ghost" style="display:block;width:100%;margin:6px 0">' + esc(op.l) + '</button>');
          b.onclick = function () {
            light += op.n; log.push(op.l);
            if (op.n > 0) { st.right++; } else { st.wrong++; }
            paint();
            story.textContent = op.n > 0 ? 'قرار كويس — نور اليوم زاد' : 'قرار كان ممكن أحسن — نور اليوم قل';
            i++;
            setTimeout(step, 450);
          };
          opts.appendChild(b);
        })(d.o[k]);
      }
    }
    paint();
    step();
  }

  /* ---------- ٤٤) صندوق الصدقة ---------- */
  var SADAQAH = [
    { id: 'food', n: 'سلة طعام', cost: 30, charity: true, kw: 'الصدقة' },
    { id: 'book', n: 'كتاب', cost: 20, charity: true, kw: 'دور العلماء' },
    { id: 'well', n: 'بئر ماء', cost: 60, charity: true, kw: 'زمزم' },
    { id: 'school', n: 'فصل دراسي', cost: 120, charity: true, kw: 'طلب العلم' },
    { id: 'color', n: 'لون جديد للمصحف', cost: 25, charity: false, kw: '' },
    { id: 'frame', n: 'إطار للمصحف', cost: 40, charity: false, kw: '' }
  ];

  function g44(v, st) {
    var state = jget('feat.games4.sadaqah', { built: {}, given: 0 });
    if (!state || typeof state !== 'object') { state = { built: {}, given: 0 }; }
    if (!state.built) { state.built = {}; }
    var money = purse().coins;
    var head = el('<div class="ftq"></div>');
    var hood = el('<div class="g4row" style="min-height:60px;background:rgba(255,255,255,.05);border-radius:12px;padding:6px"></div>');
    var shop = el('<div class="g4row"></div>');
    var say = el('<div class="fthint">دوس «اجمع عملة» وبعدها قرر: تصرف على نفسك ولا تتصدق.</div>');
    v.appendChild(pill(v, 'المستوى ' + ar(st.level)));
    v.appendChild(head); v.appendChild(hood); v.appendChild(shop); v.appendChild(say);

    function paint() {
      head.textContent = 'معاك ' + ar(money) + ' عملة · صدقة: ' + ar(state.given | 0);
      hood.innerHTML = '';
      var any = false;
      for (var i = 0; i < SADAQAH.length; i++) {
        var cnt = state.built[SADAQAH[i].id] | 0;
        for (var j = 0; j < cnt; j++) {
          any = true;
          hood.appendChild(el('<div class="g4stamp" style="width:auto;padding:0 6px;border-radius:10px">' + esc(SADAQAH[i].n) + '</div>'));
        }
      }
      if (!any) { hood.appendChild(el('<div class="fthint">الحي لسه فاضي — أول صدقة هتبني أول حاجة</div>')); }
    }
    function drawShop() {
      shop.innerHTML = '';
      for (var i = 0; i < SADAQAH.length; i++) {
        (function (it) {
          var b = el('<button class="ftbtn ghost">' + esc(it.n) + ' — ' + ar(it.cost) + '</button>');
          b.onclick = function () {
            if (money < it.cost) { st.wrong++; say.textContent = 'محتاج ' + ar(it.cost - money) + ' عملة كمان'; return; }
            money -= it.cost;
            spend(it.cost);
            if (it.charity) {
              state.built[it.id] = (state.built[it.id] | 0) + 1;
              state.given = (state.given | 0) + 1;
              jset('feat.games4.sadaqah', state);
              st.right++;
              say.textContent = 'الصدقة بقت حاجة في الحي: ' + it.n;
              bankLoad(function () {
                var c = bankFindT(it.kw, 1)[0];
                if (c) { say.textContent += ' — ' + firstSentence(c.x); }
              });
              if (st.right >= 6) { done(v, 'g44sadaqah', st.right, st.wrong, function () { g44(v, st); }); return; }
            } else {
              say.textContent = 'خصصت المصحف: ' + it.n;
            }
            paint();
          };
          shop.appendChild(b);
        })(SADAQAH[i]);
      }
      var col = el('<button class="ftbtn ghost">اجمع عملة</button>');
      col.onclick = function () {
        var got = 1 + rnd(2 + st.level);
        money += got;
        reward(got, 0);
        say.textContent = 'جمعت ' + ar(got) + ' عملة';
        paint();
      };
      shop.appendChild(col);
    }
    paint();
    drawShop();
  }

  /* ---------- ٤٥) آداب المائدة ---------- */
  var TABLE = [
    { id: 'bism', label: 'بسم الله', hint: 'قبل ما تبدأ الأكل', kw: 'التسمية والحمد' },
    { id: 'right', label: 'آكل بإيدي اليمين', hint: 'إيدك اليمين', kw: 'الأكل باليمين' },
    { id: 'near', label: 'آكل من اللي قدامي', hint: 'الطبق اللي قدامك', kw: 'الأكل باليمين' },
    { id: 'hamd', label: 'الحمد لله', hint: 'بعد ما تخلص', kw: 'التسمية والحمد' }
  ];

  function g45(v, st) {
    var idx = 0, dishes = 0, notes = {};
    var q = el('<div class="ftq"></div>');
    var row = el('<div class="g4row"></div>');
    var dalil = el('<div class="fthint"></div>');
    v.appendChild(pill(v, 'المستوى ' + ar(st.level)));
    v.appendChild(q); v.appendChild(row); v.appendChild(dalil);

    function round() {
      row.innerHTML = '';
      if (idx >= TABLE.length) {
        dishes++; idx = 0;
        q.textContent = 'سفرة ' + ar(dishes + 1) + ' — ابدأ من الأول';
      }
      var s = TABLE[idx];
      q.textContent = 'سفرة ' + ar(dishes + 1) + ' — ' + s.hint;
      var others = [];
      for (var i = 0; i < TABLE.length; i++) { if (TABLE[i].id !== s.id) { others.push(TABLE[i].label); } }
      var choices = خلط([s.label].concat(خلط(others).slice(0, 2)));
      for (var j = 0; j < choices.length; j++) {
        (function (label) {
          var b = el('<button class="ftbtn ghost">' + esc(label) + '</button>');
          b.onclick = function () {
            if (label === s.label) {
              st.right++; idx++;
              dalil.textContent = 'صح — ' + s.label;
              var note = notes[s.kw];
              if (note) { dalil.textContent += ' — ' + firstSentence(note.x); }
              if (st.right >= 6) { done(v, 'g45table', st.right, st.wrong, function () { g45(v, st); }); return; }
              setTimeout(round, 320);
            } else {
              st.wrong++;
              b.className = 'ftbtn ghost g4shake';
              dalil.textContent = 'إعادة لطيفة: دلوقتي المفروض «' + s.label + '»';
              setTimeout(function () { b.className = 'ftbtn ghost'; }, 320);
            }
          };
          row.appendChild(b);
        })(choices[j]);
      }
    }
    round();
    bankLoad(function () {
      var sec = bankSec('آداب الطعام');
      for (var i = 0; i < sec.length; i++) {
        for (var j = 0; j < TABLE.length; j++) {
          if (sec[i].t.indexOf(TABLE[j].kw) >= 0 && !notes[TABLE[j].kw]) { notes[TABLE[j].kw] = sec[i]; }
        }
      }
      if (!sec.length) { gap('قسم «آداب الطعام» مش موجود في البنك — الخطوات اتعرضت من غير نص الحديث'); }
    });
  }

  /* ---------- ٤٦) جارنا الجديد ---------- */
  var SOCIAL = [
    {
      t: 'جار جديد سكن جنبكم. أول مرة تشوفه في السلّم.',
      o: [
        { l: 'أسلم عليه وأعزمه على حاجة حلوة', right: true, r: 'الجار حس إنه مش غريب، وبقى يسلم عليك كل يوم.', ref: [4, 36] },
        { l: 'أستنى هو اللي يبدأ', right: false, r: 'فضل غريب عنكم شهور، ومحدش عرفه.', ref: [4, 36] },
        { l: 'أعدّيه وأنا ساكت', right: false, r: 'حس إنه مش مرحّب بيه.', ref: [4, 36] }
      ]
    },
    {
      t: 'في الفصل، مجموعة بيتنمّروا على ولد وبيضحكوا عليه.',
      o: [
        { l: 'أقف مع الولد وأقول إن ده غلط', right: true, r: 'الولد حس إنه مش لوحده، والنمرة وقفت.', ref: [49, 11] },
        { l: 'أضحك معاهم عشان ما يبقوش عليّا', right: false, r: 'الولد زعل أكتر، وأنت بقيت جزء من الأذى.', ref: [49, 11] },
        { l: 'أسكت وأبعد', right: false, r: 'السكوت خلّى اللي بيتنمّروا يكملوا.', ref: [49, 11] }
      ]
    },
    {
      t: 'واحد أخطأ في حقك، وجالك يعتذر.',
      o: [
        { l: 'أسامحه وأصفي قلبي', right: true, r: 'الموضوع خلص، ورجعتوا أصحاب.', ref: [42, 40] },
        { l: 'أرد له الإساءة', right: false, r: 'المشكلة كبرت وبقت سلسلة.', ref: [42, 40] },
        { l: 'أسامحه بس أفضل أزعل منه', right: false, r: 'الصفح مش كامل، والزعل فضل في القلب.', ref: [42, 40] }
      ]
    },
    {
      t: 'ضيف جه البيت وقعد معاكم.',
      o: [
        { l: 'أرحّب بيه وأقدّم له حاجة', right: true, r: 'الضيف ارتاح، والبيت بقى بيت كرم.', ref: [4, 36] },
        { l: 'أسيب المكان وأقعد في أوضتي', right: false, r: 'الضيف حس إنه تقيل على البيت.', ref: [4, 36] }
      ]
    }
  ];

  function g46(v, st) {
    var q = el('<div class="ftq"></div>');
    var opts = el('<div></div>');
    var res = el('<div class="fthint"></div>');
    v.appendChild(pill(v, 'المستوى ' + ar(st.level)));
    v.appendChild(q); v.appendChild(opts); v.appendChild(res);

    function round() {
      opts.innerHTML = ''; res.textContent = '';
      var sc = pick(SOCIAL);
      q.textContent = sc.t;
      var order = خلط(sc.o.slice(0));
      for (var i = 0; i < order.length; i++) {
        (function (op) {
          var b = el('<button class="ftbtn ghost" style="display:block;width:100%;margin:6px 0">' + esc(op.l) + '</button>');
          b.onclick = function () {
            opts.innerHTML = '';
            var line = op.r + ' ';
            var vs = verse(op.ref[0], op.ref[1]);
            if (vs) { line += 'قال الله: «' + vs.t + '» (' + refName(vs) + ')'; }
            else { gap('آية ' + op.ref.join(':') + ' مش موجودة'); }
            if (op.right) { st.right++; line = 'أحسنت. ' + line; }
            else {
              st.wrong++;
              var best = null;
              for (var k = 0; k < sc.o.length; k++) { if (sc.o[k].right) { best = sc.o[k]; } }
              line = 'التصرف اللي بيوافق السنة: «' + (best ? best.l : '') + '». ' + line;
            }
            res.textContent = line;
            var nb = el('<button class="ftbtn ghost">موقف تاني</button>');
            nb.onclick = function () {
              if (st.right >= 6) { done(v, 'g46jar', st.right, st.wrong, function () { g46(v, st); }); return; }
              round();
            };
            opts.appendChild(nb);
          };
          opts.appendChild(b);
        })(order[i]);
      }
    }
    round();
  }

  /* ---------- ٤٧) سفينة نوح ---------- */
  var ANIMALS = ['خروف', 'فيل', 'زرافة', 'بقرة', 'قطة', 'ديك', 'غزال', 'عنزة'];

  function g47(v, st) {
    var W2 = 6, H = 4, loaded = 0, need = 10 + st.level * 2;
    var story = storyLines('نوح', 6);
    var q = el('<div class="ftq"></div>');
    var ship = el('<div class="g4grid"></div>');
    var bal = el('<div class="fthint"></div>');
    var tail = el('<div class="ftcard" style="display:none"></div>');
    v.appendChild(pill(v, 'المستوى ' + ar(st.level)));
    var hull = el('<div class="g4ship"></div>');
    hull.appendChild(ship);
    v.appendChild(q); v.appendChild(hull); v.appendChild(bal); v.appendChild(tail);
    ship.style.gridTemplateColumns = 'repeat(' + W2 + ', 40px)';
    var cells = [], next = pick(ANIMALS);
    for (var i = 0; i < W2 * H; i++) {
      (function (idx) {
        var c = el('<div role="button" tabindex="0" aria-label="خانة فاضية — اضغط تحط اسم" class="g4cell"></div>');
        c.onclick = function () {
          if (c.textContent) { st.wrong++; bal.textContent = 'الخانة دي مليانة'; return; }
          c.innerHTML = '<span class="g4name">' + esc(next) + '</span>';
          loaded++;
          var left = 0, right = 0;
          for (var k = 0; k < cells.length; k++) {
            if (!cells[k].textContent) { continue; }
            var col = k % W2;
            if (col < W2 / 2) { left++; } else { right++; }
          }
          var diff = Math.abs(left - right);
          bal.textContent = diff > 2 ? '⚠️ الحمل مش موزون — حط التاني في الناحية التانية' : 'السفينة مائلة شوية بس ماشية';
          if (diff > 2) { st.wrong++; } else { st.right++; }
          next = pick(ANIMALS);
          q.textContent = 'حمّل الأزواج في السفينة — الجاي: ' + next + ' و' + next;
          if (loaded % 4 === 0 && story.length) {
            var line = story[(loaded / 4 - 1) % story.length];
            tail.style.display = 'block';
            tail.innerHTML = '<div class="ftsec">من قصة نوح عليه السلام</div><div class="fta" style="font-size:15px">' + esc(line) + '</div>';
          }
          if (st.right >= need) { done(v, 'g47noah', st.right, st.wrong, function () { g47(v, st); }); }
        };
        c.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } };
        cells.push(c);
        ship.appendChild(c);
      })(i);
    }
    q.textContent = 'حمّل الأزواج في السفينة — الجاي: ' + next + ' و' + next;
    bal.textContent = 'دوس على أي خانة فاضية تحط فيها الحيوان — وزّع الحمل بالتساوي على الناحيتين';
  }

  /* ---------- ٤٨) عبر البحر ---------- */
  function g48(v, st) {
    var N = 6, grid = [], path = [], miracle = 1, limit = 2 * N;
    var q = el('<div class="ftq"></div>');
    var g = el('<div class="g4grid"></div>');
    var hint = el('<div class="fthint"></div>');
    var verseBox = el('<div class="ftcard"></div>');
    v.appendChild(pill(v, 'المستوى ' + ar(st.level)));
    v.appendChild(q); v.appendChild(g); v.appendChild(hint); v.appendChild(verseBox);
    g.style.gridTemplateColumns = 'repeat(' + N + ', 40px)';
    var vs = verse(26, 63);
    verseBox.innerHTML = '<div class="ftsec">' + esc(vs ? refName(vs) : '') + '</div><div class="fta" style="font-size:15px">' + esc(vs ? vs.t : '') + '</div>';

    function build() {
      grid = [];
      for (var i = 0; i < N * N; i++) { grid.push(Math.random() < 0.32 ? 'w' : '.'); }
      grid[0] = '.'; grid[N * N - 1] = '.';
      path = [0];
      paint();
    }
    function paint() {
      g.innerHTML = '';
      var steps = path.length - 1;
      var foe = path[Math.max(0, path.length - 4)];
      for (var i = 0; i < N * N; i++) {
        (function (idx) {
          var cls = 'g4cell';
          if (grid[idx] === 'w') { cls += ' g4water'; }
          if (path.indexOf(idx) >= 0) { cls += ' g4path'; }
          if (idx === 0) { cls += ' g4goal'; }
          if (idx === N * N - 1) { cls += ' g4goal'; }
          if (idx === foe && steps > 2) { cls += ' g4foe'; }
          var lab = idx === 0 ? '\u25C6' : (idx === N * N - 1 ? '\u26F0' : (idx === foe && steps > 2 ? '\u2694' : ''));
          var c = el('<div role="button" tabindex="0" class="' + cls + '">' + lab + '</div>');
          c.onclick = function () { tap(idx); };
          c.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } };
          g.appendChild(c);
        })(i);
      }
      q.textContent = 'خطّط الطريق من \u25C6 لـ \u26F0 · معجزة: ' + ar(miracle) + ' · خطوات: ' + ar(steps) + ' من ' + ar(limit);
      hint.textContent = 'فرعون وراك: فاضل ' + ar(Math.max(0, limit - steps)) + ' خطوة. دوس على أي خانة وهو يمشي ناحيتها.';
    }
    function stepTo(last, idx) {
      var lr = Math.floor(last / N), lc = last % N, r = Math.floor(idx / N), c2 = idx % N;
      var dr = r - lr, dc = c2 - lc, cands = [];
      if (dc !== 0 && Math.abs(dc) >= Math.abs(dr)) { cands.push(last + (dc > 0 ? 1 : -1)); }
      if (dr !== 0) { cands.push(last + (dr > 0 ? N : -N)); }
      if (dc !== 0 && Math.abs(dc) < Math.abs(dr)) { cands.push(last + (dc > 0 ? 1 : -1)); }
      for (var i = 0; i < cands.length; i++) {
        var t = cands[i];
        if (t < 0 || t >= N * N) { continue; }
        if (Math.abs(Math.floor(t / N) - lr) + Math.abs((t % N) - lc) !== 1) { continue; }
        if (path.indexOf(t) >= 0) { continue; }
        if (grid[t] === 'w' && !miracle) { continue; }
        return t;
      }
      return -1;
    }
    function tap(idx) {
      var last = path[path.length - 1];
      if (idx === last) { hint.textContent = 'انت واقف هنا خلاص — اختار خانة تانية'; return; }
      var nt = stepTo(last, idx);
      if (nt < 0) { st.wrong++; hint.textContent = 'الطريق مقفول ناحية كده — جرّب ناحية تانية'; return; }
      idx = nt;
      if (grid[idx] === 'w') { miracle--; grid[idx] = '.'; hint.textContent = 'المعجزة فتحت طريق في المية'; }
      path.push(idx);
      var steps = path.length - 1;
      if (steps > limit) {
        st.wrong++;
        hint.textContent = 'فرعون لحقك — جرّب طريق أقصر';
        setTimeout(build, 800);
        return;
      }
      if (idx === N * N - 1) {
        st.right++;
        hint.textContent = 'وصلت! البحر اتفتح قبلكم.';
        if (st.right >= 6) { done(v, 'g48sea', st.right, st.wrong, function () { g48(v, st); }); return; }
        setTimeout(build, 800);
        return;
      }
      paint();
    }
    build();
  }

  /* ---------- ٤٩) مغامرة الأنبياء ---------- */
  function g49(v, st) {
    var q = el('<div class="ftq"></div>');
    var body = el('<div></div>');
    var story = el('<div class="ftcard" style="display:none"></div>');
    v.appendChild(pill(v, 'المستوى ' + ar(st.level)));
    v.appendChild(q); v.appendChild(body); v.appendChild(story);

    function stage() {
      body.innerHTML = ''; story.style.display = 'none';
      var pickIdx = rnd(4);
      if (pickIdx === 0) { yunus(); }
      else if (pickIdx === 1) { yusuf(); }
      else if (pickIdx === 2) { sulayman(); }
      else { ayyub(); }
    }
    function say(name, line) {
      story.style.display = 'block';
      story.innerHTML = '<div class="ftsec">' + esc(name) + '</div><div class="fta" style="font-size:15px">' + esc(line) + '</div>';
    }
    function win() {
      st.right++;
      if (st.right >= 6) { done(v, 'g49anbiya', st.right, st.wrong, function () { g49(v, st); }); return; }
      setTimeout(stage, 800);
    }
    function lose(msg) { st.wrong++; q.textContent = msg; }

    function yunus() {
      var lines = storyLines('يونس', 3);
      q.textContent = 'يونس في بطن الحوت — دوس على الفقاعات عشان تتنفس (٥ فقاعات)';
      say('يونس عليه السلام', lines[0] || '');
      var got = 0;
      for (var i = 0; i < 5; i++) {
        (function (n) {
          var b = el('<button class="ftbtn ghost">💧</button>');
          b.style.position = 'absolute';
          b.style.left = (10 + n * 17) + '%';
          b.style.top = (20 + (n % 3) * 25) + '%';
          b.onclick = function () {
            got++;
            if (b.parentNode) { b.parentNode.removeChild(b); }
            if (got >= 5) { q.textContent = 'طلعت من بطن الحوت — «لَا إِلَٰهَ إِلَّا أَنتَ سُبْحَانَكَ»'; win(); }
          };
          body.appendChild(b);
        })(i);
      }
      body.style.position = 'relative';
      body.style.height = '180px';
    }
    function yusuf() {
      var lines = storyLines('يوسف', 3);
      q.textContent = 'رؤيا يوسف: اختار اللي شافه في المنام (٣ حاجات)';
      say('يوسف عليه السلام', lines[0] || '');
      var right = ['الشمس', 'القمر', 'أحد عشر كوكبًا'];
      var wrong = ['سبع بقرات', 'سنابل', 'بحر'];
      var all = خلط(right.concat(wrong));
      var got = 0;
      for (var i = 0; i < all.length; i++) {
        (function (lab, isR) {
          var b = el('<button class="ftbtn ghost">' + esc(lab) + '</button>');
          b.onclick = function () {
            if (isR) {
              got++;
              b.className = 'ftbtn';
              if (got >= 3) { win(); }
            } else {
              lose('ده مش من الرؤيا — جرّب تاني');
              b.className = 'ftbtn ghost g4shake';
              setTimeout(function () { b.className = 'ftbtn ghost'; }, 320);
            }
          };
          body.appendChild(b);
        })(all[i], right.indexOf(all[i]) >= 0);
      }
    }
    function sulayman() {
      var lines = storyLines('سليمان', 3);
      q.textContent = 'سليمان بيفهم لغة الطير — وصّل الصوت لصحبه';
      say('سليمان عليه السلام', lines[0] || '');
      var pairs = [{ s: 'صوت النملة', a: 'قالت: ادخلوا مساكنكم' }, { s: 'صوت الهدهد', a: 'جاب خبر سبأ' }];
      var ask = pick(pairs);
      var opts = خلط([ask.a, 'صوت الريح', 'صوت المية']);
      body.appendChild(el('<div class="fthint">' + esc(ask.s) + ' — معناه إيه؟</div>'));
      for (var i = 0; i < opts.length; i++) {
        (function (o) {
          var b = el('<button class="ftbtn ghost">' + esc(o) + '</button>');
          b.onclick = function () {
            if (o === ask.a) { win(); } else { lose('مش ده معناه'); }
          };
          body.appendChild(b);
        })(opts[i]);
      }
    }
    function ayyub() {
      var lines = storyLines('أيوب', 3);
      q.textContent = 'أيوب والصبر — استحمل شوية وبعدين دوس «صبرت»';
      say('أيوب عليه السلام', lines[0] || '');
      var done1 = false, taps = 0;
      var bar = el('<div class="g4light"><i style="width:0%"></i></div>');
      body.appendChild(bar);
      var fill = bar.firstChild;
      var t = setInterval(function () {
        var w = parseFloat(fill.style.width) || 0;
        w += 10;
        fill.style.width = Math.min(100, w) + '%';
        if (w >= 100) { done1 = true; clearInterval(t); q.textContent = 'خلص الوقت — دوس «صبرت»'; }
      }, 200);
      var b = el('<button class="ftbtn ghost">أصبر</button>');
      b.onclick = function () {
        if (!done1) { lose('لسه بدري — استحمل شوية'); clearInterval(t); return; }
        taps++;
        win();
      };
      body.appendChild(b);
      var b2 = el('<button class="ftbtn ghost">أزعل وأسيب</button>');
      b2.onclick = function () { clearInterval(t); lose('الصبر هو اللعبة هنا'); };
      body.appendChild(b2);
    }
    stage();
  }

  /* ---------- ٥٠) مدينة إسلامية ---------- */
  var ERAS = [
    { n: 'عصر النبوة', b: [{ n: 'المسجد النبوي', kw: 'المسجد النبوي' }, { n: 'بئر زمزم', kw: 'زمزم' }, { n: 'السوق', kw: 'السوق' }] },
    { n: 'الخلافة', b: [{ n: 'دار العلم', kw: 'دور العلماء' }, { n: 'مسجد جامع', kw: 'الجامع' }, { n: 'الديوان', kw: 'عمر بن الخطاب' }] },
    { n: 'الأندلس', b: [{ n: 'جامع قرطبة', kw: 'قرطبة' }, { n: 'مكتبة', kw: 'العلم في قرطبة' }, { n: 'قصر الحمراء', kw: 'غرناطة' }] }
  ];

  function g50(v, st) {
    var city = jget('feat.games4.city', { built: {}, stones: 0 });
    if (!city || typeof city !== 'object') { city = { built: {}, stones: 0 }; }
    if (!city.built) { city.built = {}; }
    var q = el('<div class="ftq"></div>');
    var row = el('<div class="g4row"></div>');
    var view = el('<div class="g4row" style="min-height:50px"></div>');
    var story = el('<div class="ftcard" style="display:none"></div>');
    v.appendChild(pill(v, 'المستوى ' + ar(st.level)));
    v.appendChild(q); v.appendChild(row); v.appendChild(view); v.appendChild(story);

    function paint() {
      view.innerHTML = '';
      var any = false;
      for (var i = 0; i < ERAS.length; i++) {
        for (var j = 0; j < ERAS[i].b.length; j++) {
          if (city.built[ERAS[i].b[j].n]) { any = true; view.appendChild(el('<div class="g4stamp" style="border-radius:10px;width:auto;padding:0 6px">' + esc(ERAS[i].b[j].n) + '</div>')); }
        }
      }
      if (!any) { view.appendChild(el('<div class="fthint">المدينة لسه فاضية — ابنِ أول حاجة</div>')); }
    }
    function build() {
      row.innerHTML = '';
      var era = pick(ERAS);
      var b = pick(era.b);
      q.textContent = era.n + ' — ابنِ: ' + b.n + ' · مواد: ' + ar(city.stones);
      var go = el('<button class="ftbtn">ابنِ ' + esc(b.n) + '</button>');
      go.onclick = function () {
        if (city.stones < 3) { st.wrong++; q.textContent = 'محتاج ٣ مواد على الأقل — اجمع مواد الأول'; return; }
        city.stones -= 3;
        city.built[b.n] = 1;
        jset('feat.games4.city', city);
        st.right++;
        paint();
        story.style.display = 'block';
        story.innerHTML = '<div class="ftsec">' + esc(era.n) + ' · ' + esc(b.n) + '</div><div class="fta" style="font-size:15px">بتبني حكاية من العصر ده…</div>';
        bankLoad(function () {
          var c = bankFindT(b.kw, 1)[0];
          if (c) { story.innerHTML = '<div class="ftsec">' + esc(c.t) + '</div><div class="fta" style="font-size:15px">' + esc(firstSentence(c.x)) + '</div>'; }
          else { gap('حكاية المبنى «' + b.n + '» مش موجودة في البنك'); }
        });
        if (st.right >= 6) { done(v, 'g50madinah', st.right, st.wrong, function () { g50(v, st); }); return; }
        setTimeout(build, 900);
      };
      row.appendChild(go);
      var col = el('<button class="ftbtn ghost">اجمع مواد</button>');
      col.onclick = function () { city.stones += 1; jset('feat.games4.city', city); q.textContent = 'مواد: ' + ar(city.stones); };
      row.appendChild(col);
    }
    paint();
    build();
  }

  /* ============================================================
     التسجيل
     ============================================================ */
  function mk(key) {
    var p = prog(key);
    var s = { level: p.level || 1, _right: 0, _wrong: 0 };
    try {
      Object.defineProperty(s, 'right', {
        get: function () { return s._right; },
        set: function (v) { s._right = v; W.__G4_TICKS = (W.__G4_TICKS || 0) + 1; }
      });
      Object.defineProperty(s, 'wrong', {
        get: function () { return s._wrong; },
        set: function (v) { s._wrong = v; W.__G4_TICKS = (W.__G4_TICKS || 0) + 1; }
      });
    } catch (e) { s.right = 0; s.wrong = 0; }
    return s;
  }
  function wrap(title, key, fn) {
    return function () {
      screen(title, function (v) {
        try { fn(v, mk(key)); }
        catch (e) { v.appendChild(el('<div class="fthint">حصل خطأ في الشاشة: ' + esc(e && e.message) + '</div>')); }
      });
    };
  }

  var FEATS = [
    { key: 'g36umrahgame', title: 'رحلة العمرة والحج', sub: 'محطات وختم في جواز الرحلة', run: wrap('رحلة العمرة والحج', 'g36umrah', g36) },
    { key: 'g37huroof', title: 'صيّاد الحروف', sub: 'حروف بتقع — امسك الشكل الصح', run: wrap('صيّاد الحروف', 'g37huroof', g37) },
    { key: 'g38tashkeel', title: 'تشكيل الكلمة', sub: 'الحركة بتغيّر معنى الكلمة', run: wrap('تشكيل الكلمة', 'g38tashkeel', g38) },
    { key: 'g39root', title: 'شجرة الجذر', sub: 'جذر واحد وفروع كتير', run: wrap('شجرة الجذر', 'g39root', g39) },
    { key: 'g40scene', title: 'كلمة في مشهد', sub: 'لاقي الكلمة في الصورة', run: wrap('كلمة في مشهد', 'g40scene', g40) },
    { key: 'g41bricks', title: 'طوب الجملة', sub: 'ابنِ الجملة طوبة طوبة', run: wrap('طوب الجملة', 'g41bricks', g41) },
    { key: 'g42mizan', title: 'ميزان الأخلاق', sub: 'حسن ولا سيئ — والدليل معاه', run: wrap('ميزان الأخلاق', 'g42mizan', g42) },
    { key: 'g43day', title: 'يوم في حياة', sub: 'كل قرار بيغيّر نور يومك', run: wrap('يوم في حياة', 'g43day', g43) },
    { key: 'g44sadaqah', title: 'صندوق الصدقة', sub: 'اجمع واختار: نفسك ولا غيرك', run: wrap('صندوق الصدقة', 'g44sadaqah', g44) },
    { key: 'g45table', title: 'آداب المائدة', sub: 'من التسمية للحمد', run: wrap('آداب المائدة', 'g45table', g45) },
    { key: 'g46jar', title: 'جارنا الجديد', sub: 'مواقف واختيارات ونتايج', run: wrap('جارنا الجديد', 'g46jar', g46) },
    { key: 'g47noah', title: 'سفينة نوح', sub: 'حمّل الأزواج ووازن الحمل', run: wrap('سفينة نوح', 'g47noah', g47) },
    { key: 'g48sea', title: 'عبر البحر', sub: 'خطّط الطريق قبل ما فرعون يلحق', run: wrap('عبر البحر', 'g48sea', g48) },
    { key: 'g49anbiya', title: 'مغامرة الأنبياء', sub: 'كل نبي مرحلة بشكل مختلف', run: wrap('مغامرة الأنبياء', 'g49anbiya', g49) },
    { key: 'g50madinah', title: 'مدينة إسلامية', sub: 'ابنِ مدينة عبر العصور', run: wrap('مدينة إسلامية', 'g50madinah', g50) }
  ];

  function سجّل() {
    var arr = W.__FT_FEATURES;
    if (!arr) { return false; }
    for (var i = 0; i < FEATS.length; i++) {
      var has = false;
      for (var j = 0; j < arr.length; j++) { if (arr[j] && arr[j].key === FEATS[i].key) { has = true; } }
      if (!has) { arr.push(FEATS[i]); }
    }
    return true;
  }
  if (!سجّل()) {
    var n = 0;
    var t = setInterval(function () { if (سجّل() || ++n > 400) { clearInterval(t); } }, 50);
    if (D.addEventListener) {
      D.addEventListener('DOMContentLoaded', function () { سجّل(); }, false);
    }
  }
  W.__GAMES4_FEATS = FEATS;
})();
