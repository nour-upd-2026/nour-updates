/* قوائم ذكية: قوايم بتتحدث لوحدها من محتوى التطبيق — بلا إجابة، أطول، أقصر، بلا شرح، مكرر — أوفلاين.
   التخزين: feat.smartlists (آخر قايمة مفتوحة) */
(function () {
  'use strict';
  var W = window;
  if (W.__NOOR_SMARTLISTS__) return;
  W.__NOOR_SMARTLISTS__ = 1;

  function el(h) { var d = document.createElement('div'); d.innerHTML = String(h).trim(); return d.firstChild; }
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ar(n) { try { return Number(n).toLocaleString('ar-EG'); } catch (e) { return String(n); } }
  function jget(k, d) { try { var v = W.localStorage.getItem(k); return (v === null || v === undefined) ? d : JSON.parse(v); } catch (e) { return d; } }
  function jset(k, v) { try { W.localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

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

  var KEY = 'feat.smartlists';
  var norm = (function () {
    var T = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g;
    return function (s) {
      return String(s || '').replace(T, '').replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627')
        .replace(/\u0649/g, '\u064A').replace(/\u0629/g, '\u0647').replace(/\s+/g, ' ').trim();
    };
  })();

  function vref(t) {
    t = String(t === undefined || t === null ? '' : t);
    if (t.charAt(0) !== '@') return t;
    var m = /^@(\d+):(\d+)$/.exec(t);
    if (!m) return t;
    var sn = W.SURA_NAMES || [], su = +m[1];
    if (su >= 1 && su <= sn.length) return 'سورة ' + sn[su - 1] + ' — الآية ' + ar(m[2]);
    return t;
  }
  function secNameById(id) {
    var m = (W.SECMETA || {}).k || [], p = (W.SECMETA || {}).p || [], i;
    for (i = 0; i < m.length; i++) if (m[i] && m[i][0] === id) return m[i][1];
    for (i = 0; i < p.length; i++) if (p[i] && p[i][0] === id) return p[i][1];
    return '';
  }

  function secName(k, i) {
    var c = cardAt(k, i);
    return c ? c.secName : '';
  }
  function cardAt(k, i) {
    var b = (W.MCQ_K || {})[k];
    if (!b || !b.r) return null;
    var r = b.r[i];
    if (!r) return null;
    var s = b.s || [], SEC = (W.SECTIONS || {})[k] || [];
    var wl = r[3] || [], wrong = [], j;
    for (j = 0; j < wl.length; j++) wrong.push(vref(s[wl[j]]));
    var secId = SEC[i * 2];
    return { q: vref(s[r[1]]), a: vref(s[r[2]]), wrong: wrong, ex: (r[4] >= 0 ? vref(s[r[4]]) : ''),
             topic: (r[6] >= 0 ? s[r[6]] : ''), sec: secId, secName: secNameById(secId) || 'بدون قسم' };
  }

  /* القوايم */
  var LISTS = {
    noans: 'كروت بلا إجابة',
    longest: 'أطول ٥٠ كارت',
    shortest: 'أقصر ٥٠ كارت',
    noex: 'أسئلة بلا شرح',
    dup: 'كروت مكررة نصاً'
  };

  function build(kindKey) {
    var K = W.MCQ_K || {}, ks = [], k, i;
    for (k in K) if (K.hasOwnProperty(k) && K[k] && K[k].r && K[k].r.length) ks.push(k);
    ks.sort();
    var out = [], all = [], seen = {};
    for (var ki = 0; ki < ks.length; ki++) {
      k = ks[ki];
      var b = K[k], s = b.s || [], rows = b.r || [];
      for (i = 0; i < rows.length; i++) {
        var r = rows[i], q = vref(s[r[1]]), a = vref(s[r[2]]), ex = (r[4] >= 0 ? vref(s[r[4]]) : '');
        if (kindKey === 'noans') {
          if (!q || !a) out.push({ k: k, i: i });
          continue;
        }
        if (kindKey === 'noex') {
          if (q && !ex) out.push({ k: k, i: i });
          continue;
        }
        if (kindKey === 'dup') {
          var nq = norm(q);
          if (!nq) continue;
          if (seen[nq]) out.push({ k: k, i: i, first: seen[nq] });
          else seen[nq] = secName(k, i) || 'كارت';
          continue;
        }
        all.push({ k: k, i: i, len: String(q || '').length });
      }
    }
    if (kindKey === 'longest' || kindKey === 'shortest') {
      all.sort(function (a, b) { return kindKey === 'longest' ? b.len - a.len : a.len - b.len; });
      return all.slice(0, 50);
    }
    return out;
  }

  function main() {
    screen('قوائم ذكية', function (v) {
      v.innerHTML = '';
      var st = jget(KEY, {});
      v.appendChild(el('<div class="ftpill">' + ar((W.COUNTS || {}).cards || 0) + ' كارت في التطبيق</div>'));
      v.appendChild(el('<div class="fthint">قوايم بتتبني من المحتوى نفسه كل مرة تفتحها — عشان تلاقي الناقص والطويل والمكرر من غير ما تلف بنفسك.</div>'));
      var keys = ['noans', 'noex', 'dup', 'longest', 'shortest'], i;
      for (i = 0; i < keys.length; i++) {
        var row = el('<div class="ftrow"><span class="t">' + esc(LISTS[keys[i]]) + '</span><span class="c">افتح ›</span></div>');
        row.setAttribute('data-l', keys[i]);
        row.onclick = function () { listScreen(this.getAttribute('data-l')); };
        v.appendChild(row);
      }
      if (st.last) v.appendChild(el('<div class="ftsec">آخر قايمة فتحتها: ' + esc(LISTS[st.last] || st.last) + '</div>'));
    });
  }

  function listScreen(lk) {
    screen(LISTS[lk] || 'قايمة', function (v) {
      v.innerHTML = '';
      var items = build(lk);
      jset(KEY, { last: lk });
      v.appendChild(el('<div class="ftpill">' + ar(items.length) + ' عنصر</div>'));
      if (!items.length) v.appendChild(el('<div class="fthint">مفيش حاجة في القايمة دي — وده كلام كويس، يعني مفيش نقص.</div>'));
      var shown = items.slice(0, 60);
      shown.forEach(function (it) {
        var c = cardAt(it.k, it.i);
        var t = c ? (c.q || '') : '';
        if (lk === 'dup' && it.first) t = t + '  (زي: ' + it.first + ')';
        var row = el('<div class="ftrow"><span class="t">' + esc(t.slice(0, 90)) + '</span><span class="c">' + esc(secName(it.k, it.i)) + (it.len ? ' · ' + ar(it.len) : '') + '</span></div>');
        row.onclick = function () { cardScreen(it); };
        v.appendChild(row);
      });
      var back = el('<button class="ftbtn ghost">رجوع</button>');
      back.onclick = function () { rerun(main); };
      v.appendChild(back);
    });
  }

  function cardScreen(it) {
    screen('الكارت', function (v) {
      v.innerHTML = '';
      var c = cardAt(it.k, it.i);
      if (!c) { v.appendChild(el('<div class="fthint">الكارت مش موجود.</div>')); return; }
      v.appendChild(el('<div class="ftpill">' + esc(secName(it.k, it.i)) + '</div>'));
      v.appendChild(el('<div class="ftcard"><div class="ftq">' + esc(c.q) + '</div>' + (c.a ? '<div class="fta">الإجابة: ' + esc(c.a) + '</div>' : '') + (c.ex ? '<div class="ftsec">' + esc(c.ex) + '</div>' : '') + '</div>'));
      var back = el('<button class="ftbtn ghost">رجوع للقايمة</button>');
      back.onclick = function () { rerun(main); };
      v.appendChild(back);
    });
  }

  var registered = 0;
  function reg() {
    if (registered) return true;
    var arr = W.__FT_FEATURES;
    if (!arr) return false;
    arr.push({ key: 'smartlists', title: 'قوائم ذكية', sub: 'الناقص والطويل والمكرر في نظرة', run: main });
    registered = 1;
    return true;
  }
  if (!reg()) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', reg);
    var tries = 0, t = setInterval(function () { if (reg() || ++tries > 200) clearInterval(t); }, 50);
  }
})();
