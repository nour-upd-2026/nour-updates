/* feat_parentlock.js — قفل ولي الأمر بكود: بيقفل شاشات معيّنة ويطلب الكود قبل فتحها،
   وبيسمح بحد يومي لدقايق الاستخدام. كله محلي على الجهاز وأوفلاين.
   ملف مستقل: مابيلمسش feat.js ولا app.js (بيغلّف __FT_OPEN وقت التشغيل). التخزين تحت feat.parentlock. */
(function () {
  'use strict';
  var W = window;
  if (W.__FT_PARENTLOCK__) return;
  W.__FT_PARENTLOCK__ = 1;
  var AR = '٠١٢٣٤٥٦٧٨٩';
  function ad(s) { return String(s).replace(/[0-9]/g, function (c) { return AR.charAt(+c); }); }
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function el(h) { var d = document.createElement('div'); d.innerHTML = String(h).trim(); return d.firstChild; }
  function btn(l, g) { return el('<button class="ftbtn' + (g ? ' ghost' : '') + '">' + esc(l) + '</button>'); }
  function store(k, v) {
    try {
      if (v === undefined) { var x = W.localStorage.getItem('feat.' + k); return x ? JSON.parse(x) : null; }
      W.localStorage.setItem('feat.' + k, JSON.stringify(v)); return v;
    } catch (e) { return null; }
  }
  var stack = [];
  function screen(t, build) {
    var ov = el('<div class="ftov"></div>');
    var bar = el('<div class="ftbar"><button class="ftback" aria-label="رجوع">\u2039</button><div class="fttitle">' + esc(t) + '</div><button class="ftx" aria-label="قفل">\u00D7</button></div>');
    var body = el('<div class="ftbody"></div>');
    ov.appendChild(bar); ov.appendChild(body); document.body.appendChild(ov); stack.push(ov);
    bar.querySelector('.ftback').onclick = function () { closeTop(); };
    bar.querySelector('.ftx').onclick = function () { closeAll(); };
    try { build(body, ov); } catch (e) { body.appendChild(el('<div class="fthint">افتح الشاشة تاني.</div>')); }
    return ov;
  }
  function closeTop() { var ov = stack.pop(); if (ov && ov.parentNode) ov.parentNode.removeChild(ov); }
  function closeAll() { while (stack.length) closeTop(); }

  function code() { var c = store('parentlock.code'); return c ? String(c) : ''; }
  function cfg() { var c = store('parentlock'); return c || { on: false, locked: [], limit: 0, tries: 0, blockUntil: 0 }; }
  function saveCfg(c) { store('parentlock', c); }
  var session = {};

  /* ---------- الوقت اليومي ---------- */
  function todayKey() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function minutesToday() { var t = store('parentlock.minutes') || {}; return (t[todayKey()] || 0); }
  function tick() {
    var t = store('parentlock.minutes') || {};
    var k = todayKey();
    t[k] = (t[k] || 0) + 1;
    store('parentlock.minutes', t);
  }
  try { W.setInterval(tick, 60000); } catch (e) {}

  function overLimit() {
    var c = cfg();
    if (!c.limit) return false;
    return minutesToday() >= c.limit;
  }

  /* ---------- الكود ---------- */
  function askCode(title, why, cb) {
    var c = cfg();
    if (c.blockUntil && Date.now() < c.blockUntil) {
      screen(title, function (v) {
        v.appendChild(el('<div class="fthint">محاولات كتير غلط. جرّب تاني بعد ' + ad(Math.ceil((c.blockUntil - Date.now()) / 60000)) + ' دقيقة.</div>'));
      });
      return;
    }
    screen(title, function (v) {
      v.appendChild(el('<div class="fthint">' + esc(why) + '</div>'));
      var inp = el('<input type="password" inputmode="numeric" maxlength="6" style="width:150px;padding:12px;border-radius:12px;border:1px solid #25d08c;background:#0f1a15;color:#7ee0b8;font-size:22px;text-align:center" />');
      var go = btn('افتح');
      var msg = el('<div class="exp"></div>');
      go.onclick = function () {
        var raw = String(inp.value || '').replace(/[^0-9]/g, '');
        if (raw && raw === code()) { c.tries = 0; c.blockUntil = 0; saveCfg(c); closeTop(); cb(); return; }
        c.tries = (c.tries || 0) + 1;
        if (c.tries >= 5) { c.blockUntil = Date.now() + 60000; c.tries = 0; }
        saveCfg(c);
        msg.textContent = c.blockUntil ? 'محاولات كتير غلط — دقيقة انتظار.' : 'الكود غلط. جرّب تاني.';
        inp.value = '';
      };
      inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') go.onclick(); });
      v.appendChild(inp); v.appendChild(go); v.appendChild(msg);
    });
  }

  /* ---------- التغليف ---------- */
  function gated(k) {
    var c = cfg();
    if (!c.on || !code()) return false;
    if (session[k]) return false;
    if (c.locked.indexOf(k) < 0 && !overLimit()) return false;
    return true;
  }
  function wrapOpen() {
    var orig = W.__FT_OPEN;
    if (!orig || orig.__plWrapped) return;
    var fn = function (k) {
      try {
        if (gated(k)) {
          askCode('مقفول بكود ولي الأمر', (overLimit() ? 'خلص وقت النهاردة المسموح. ' : '') + 'الشاشة دي مقفولة. اكتب كود ولي الأمر.', function () {
            session[k] = 1;
            try { orig(k); } catch (e) {}
          });
          return;
        }
      } catch (e) {}
      return orig(k);
    };
    fn.__plWrapped = 1;
    W.__FT_OPEN = fn;
  }

  /* ---------- شاشات الإعداد ---------- */
  function setupScreen() {
    screen('كود ولي الأمر', function (v) {
      v.appendChild(el('<div class="fthint">اكتب كود من ٤ لـ ٦ أرقام. الكود بيتحفظ على الجهاز بس، ومفيش استرجاع بالإنترنت.</div>'));
      var a = el('<input type="password" inputmode="numeric" maxlength="6" placeholder="الكود" style="width:150px;padding:12px;border-radius:12px;border:1px solid #25d08c;background:#0f1a15;color:#7ee0b8;font-size:20px;text-align:center;margin:0 0 8px" />');
      var b = el('<input type="password" inputmode="numeric" maxlength="6" placeholder="تأكيد الكود" style="width:150px;padding:12px;border-radius:12px;border:1px solid #25d08c;background:#0f1a15;color:#7ee0b8;font-size:20px;text-align:center;margin:0 0 8px" />');
      var go = btn('احفظ الكود');
      var msg = el('<div class="exp"></div>');
      go.onclick = function () {
        var x = String(a.value || '').replace(/[^0-9]/g, ''), y = String(b.value || '').replace(/[^0-9]/g, '');
        if (x.length < 4 || x.length > 6) { msg.textContent = 'الكود من ٤ لـ ٦ أرقام.'; return; }
        if (x !== y) { msg.textContent = 'التأكيد مش مطابق.'; return; }
        store('parentlock.code', x);
        var c = cfg(); c.on = true; saveCfg(c);
        closeTop(); mainScreen();
      };
      v.appendChild(a); v.appendChild(b); v.appendChild(go); v.appendChild(msg);
    });
  }

  function pickScreen() {
    screen('اختار اللي يتقفل', function (v) {
      var c = cfg();
      v.appendChild(el('<div class="fthint">دوس على أي شاشة تتقفل بكود ولي الأمر. المقفول دلوقتي: ' + ad(c.locked.length) + ' شاشة.</div>'));
      var q = el('<input type="search" placeholder="دوّر باسم الشاشة…" style="width:100%;padding:11px;border-radius:12px;border:1px solid #25d08c;background:#0f1a15;color:#7ee0b8;margin:0 0 10px" />');
      v.appendChild(q);
      var quick = el('<div style="display:flex;gap:6px;flex-wrap:wrap;margin:6px 0 10px"></div>');
      v.appendChild(quick);
      var list = el('<div class="ftlist"></div>');
      v.appendChild(list);
      var NOTGAME = ['g36umrah', 'audiodrama', 'mosquesmap', 'kidprofiles', 'parentlock', 'greetcards', 'schoolmushaf', 'familymode', 'kids'];
      function applyGroup(re) {
        var F = W.__FT_FEATURES || [];
        for (var i = 0; i < F.length; i++) {
          if (F[i].key === 'parentlock') continue;
          if (re.test(F[i].key + ' ' + F[i].title) && NOTGAME.indexOf(F[i].key) < 0) {
            if (c.locked.indexOf(F[i].key) < 0) c.locked.push(F[i].key);
          }
        }
        saveCfg(c); render();
      }
      var g1 = el('<button class="ftpill" style="cursor:pointer">اقفل الألعاب</button>');
      g1.onclick = function () { applyGroup(/^(g\d|game|games|millionaire|wordsearch|puzzle|tangle|anagram|guess|duel|oddone|match)/); };
      var g2 = el('<button class="ftpill" style="cursor:pointer">اقفل الأطفال</button>');
      g2.onclick = function () { applyGroup(/kids|kid|family/); };
      var g3 = el('<button class="ftpill" style="cursor:pointer">افتح الكل</button>');
      g3.onclick = function () { c.locked = []; saveCfg(c); render(); };
      quick.appendChild(g1); quick.appendChild(g2); quick.appendChild(g3);
      function render() {
        list.innerHTML = '';
        var F = W.__FT_FEATURES || [], qq = String(q.value || '').trim();
        for (var i = 0; i < F.length; i++) {
          var f = F[i];
          if (f.key === 'parentlock') continue;
          if (qq && (f.key + ' ' + f.title).indexOf(qq) < 0) continue;
          (function (ff) {
            var on = c.locked.indexOf(ff.key) >= 0;
            var row = el('<div role="button" tabindex="0" class="ftrow"><span class="r">' + (on ? '● ' : '') + esc(ff.title) + '</span><span class="c">' + (on ? 'مقفول' : 'مفتوح') + '</span></div>');
            row.onclick = function () {
              var ix = c.locked.indexOf(ff.key);
              if (ix >= 0) c.locked.splice(ix, 1); else c.locked.push(ff.key);
              saveCfg(c); render();
            };
            row.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } };
            list.appendChild(row);
          })(f);
        }
      }
      q.oninput = render;
      render();
    });
  }

  function mainScreen() {
    wrapOpen();
    if (!code()) { setupScreen(); return; }
    screen('قفل ولي الأمر', function (v) {
      var c = cfg();
      v.appendChild(el('<div class="ftcard"><div class="ftq">' + (c.on ? 'القفل شغّال' : 'القفل مقفول') + '</div><div class="fta" style="font-size:16px">' + ad(c.locked.length) + ' شاشة مقفولة · وقت النهاردة: ' + ad(minutesToday()) + ' دقيقة' + (c.limit ? ' من ' + ad(c.limit) : '') + '</div></div>'));
      var t = btn(c.on ? 'اقفل القفل (يشتغل تاني بالكود)' : 'شغّل القفل');
      t.onclick = function () { c.on = !c.on; saveCfg(c); closeTop(); mainScreen(); };
      v.appendChild(t);
      var p = btn('اختار الشاشات اللي تتقفل');
      p.onclick = function () { pickScreen(); };
      v.appendChild(p);
      var u = btn('افتح شاشة مقفولة دلوقتي (كود)', true);
      u.onclick = function () {
        askCode('فتح مؤقت', 'اكتب كود ولي الأمر لفتح الشاشات المقفولة في الجلسة دي.', function () {
          var F = W.__FT_FEATURES || [];
          for (var i = 0; i < F.length; i++) session[F[i].key] = 1;
          var msg = el('<div class="exp">اتفتحت كل الشاشات للجلسة دي ✔</div>');
          v.appendChild(msg);
        });
      };
      v.appendChild(u);
      var lim = btn(c.limit ? 'الحد اليومي: ' + ad(c.limit) + ' دقيقة — غيّره' : 'حدّد حد يومي لدقايق الاستخدام', true);
      lim.onclick = function () {
        screen('الحد اليومي', function (v2) {
          v2.appendChild(el('<div class="fthint">لما الوقت اليومي يخلص، الشاشات المقفولة بتطلب الكود. صفر معناها مفيش حد.</div>'));
          var inp = el('<input type="number" value="' + (c.limit || 0) + '" style="width:110px;padding:11px;border-radius:12px;border:1px solid #25d08c;background:#0f1a15;color:#7ee0b8;margin:0 0 8px" />');
          var sv = btn('احفظ');
          sv.onclick = function () { c.limit = Math.max(0, Math.min(600, parseInt(inp.value, 10) || 0)); saveCfg(c); closeTop(); closeTop(); mainScreen(); };
          var z = btn('صفّر عدّاد النهاردة', true);
          z.onclick = function () { var t2 = store('parentlock.minutes') || {}; t2[todayKey()] = 0; store('parentlock.minutes', t2); v2.appendChild(el('<div class="exp">اتصفّر ✔</div>')); };
          v2.appendChild(inp); v2.appendChild(sv); v2.appendChild(z);
        });
      };
      v.appendChild(lim);
      var ch = btn('غيّر الكود', true);
      ch.onclick = function () {
        askCode('تغيير الكود', 'اكتب الكود الحالي الأول.', function () {
          store('parentlock.code', '');
          setupScreen();
        });
      };
      v.appendChild(ch);
      var rm = btn('امسح القفل كله', true);
      rm.onclick = function () {
        askCode('مسح القفل', 'اكتب الكود لمسح القفل وكل الشاشات المقفولة.', function () {
          store('parentlock.code', '');
          store('parentlock', { on: false, locked: [], limit: 0, tries: 0, blockUntil: 0 });
          closeTop(); closeTop(); mainScreen();
        });
      };
      v.appendChild(rm);
      v.appendChild(el('<div class="fthint">القفل ده حماية داخل التطبيق للأطفال، مش تشفير. الكود محفوظ على الجهاز، واللي عنده الجهاز ويعرف يمسح بيانات التطبيق يقدر يفتح. قولنا كده بصراحة بدل ما ندّعي حماية أقوى من كده.</div>'));
    });
  }

  var LIST = [{ key: 'parentlock', title: 'قفل ولي الأمر', sub: 'كود يقفل شاشات معيّنة + حد يومي', run: mainScreen }];
  function addTiles() {
    try {
      var g = document.getElementById('ftgrid');
      if (!g) return;
      for (var i = 0; i < LIST.length; i++) {
        var f = LIST[i];
        if (g.querySelector('[data-ft="' + f.key + '"]')) continue;
        var t = el('<div role="button" tabindex="0" class="tile" data-ft="' + f.key + '">' + esc(f.title) + '<small>' + esc(f.sub || '') + '</small></div>');
        (function (k) { t.onclick = function () { try { W.__FT_OPEN(k); } catch (e) {} }; t.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } }; })(f.key);
        g.appendChild(t);
      }
    } catch (e) {}
  }
  function reg() {
    var F = W.__FT_FEATURES;
    if (!F || !F.push || W.__FT_PARENTLOCK_REG) return;
    W.__FT_PARENTLOCK_REG = 1;
    for (var i = 0; i < LIST.length; i++) F.push(LIST[i]);
    try { if (W.__FT_ALL) W.__FT_ALL = F.slice(); } catch (e) {}
    addTiles();
    wrapOpen();
  }
  if (W.__FT_FEATURES) reg();
  else { document.addEventListener('DOMContentLoaded', reg); W.addEventListener('load', reg); }
})();
