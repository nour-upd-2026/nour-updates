/* راجعني: مراجعة بعد يوم وأسبوع وشهر — أوفلاين. */
(function () {
  'use strict';
  var W = window;
  if (W.__NOOR_SPACEREVIEW__) return;
  W.__NOOR_SPACEREVIEW__ = 1;

  function el(h) { var d = document.createElement('div'); d.innerHTML = String(h).trim(); return d.firstChild; }
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ar(n) { try { return Number(n).toLocaleString('ar-EG'); } catch (e) { return String(n); } }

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
  function closeAll() { while (stack.length) { var ov = stack.pop(); if (ov && ov.parentNode) ov.parentNode.removeChild(ov); } }
  function rerun(fn) { closeAll(); fn(); }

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
  function allCards() {
    var K = W.MCQ_K || {}, out = [], ks = [], k, i;
    for (k in K) if (K.hasOwnProperty(k) && K[k] && K[k].r && K[k].r.length) ks.push(k);
    ks.sort();
    for (var ki = 0; ki < ks.length; ki++) {
      k = ks[ki];
      var b = K[k], s = b.s || [], rows = b.r || [], SEC = (W.SECTIONS || {})[k] || [];
      for (i = 0; i < rows.length; i++) {
        var r = rows[i];
        if (!r || typeof r[1] !== 'number' || typeof r[2] !== 'number') continue;
        var q = vref(s[r[1]]), a = vref(s[r[2]]);
        if (!q || !a) continue;
        out.push({ id: k + '|' + i, q: q, a: a, sec: secNameById(SEC[i * 2]) || 'بدون قسم' });
      }
    }
    return out;
  }
  var TASH = /[\u064B-\u0652\u0670\u0640]/g;
  function norm(t) {
    t = String(t === undefined || t === null ? '' : t).replace(TASH, '');
    t = t.replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي');
    return t;
  }

  function jget(k, d) { try { var v = W.localStorage.getItem(k); return (v === null || v === undefined) ? d : JSON.parse(v); } catch (e) { return d; } }
  function jset(k, v) { try { W.localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  var KEY = 'feat.spacereview';
  var DAY = 24 * 60 * 60 * 1000;
  function state() {
    var s = jget(KEY, null);
    if (!s || typeof s !== 'object') s = {};
    if (!s.items || typeof s.items !== 'object') s.items = {};
    return s;
  }
  function save(s) { jset(KEY, s); }
  function dueList() {
    var s = state(), now = Date.now(), out = [], id;
    for (id in s.items) {
      if (!s.items.hasOwnProperty(id)) continue;
      var it = s.items[id];
      if (!it || typeof it.due !== 'number') continue;
      if (it.due <= now) out.push({ id: id, q: it.q, a: it.a, box: it.box || 0 });
    }
    return out;
  }
  function main() {
    screen('راجعني', function (v) {
      v.innerHTML = '';
      var all = allCards(), s = state(), due = dueList(), total = 0, id;
      for (id in s.items) if (s.items.hasOwnProperty(id)) total++;
      v.appendChild(el('<div class="ftpill">' + ar(total) + ' كارت في المراجعة · ' + ar(due.length) + ' مستحق النهارده</div>'));
      v.appendChild(el('<div class="fthint">كل كارت تضيفه يرجع بعد يوم، وبعدها أسبوع، وبعدها شهر.</div>'));
      if (due.length) {
        var b1 = el('<button class="ftbtn">راجع المستحق (' + ar(due.length) + ')</button>');
        b1.onclick = function () { review(due, all); };
        v.appendChild(b1);
      }
      var b2 = el('<button class="ftbtn">ضيف كارت للمراجعة</button>');
      b2.onclick = function () { add(all); };
      v.appendChild(b2);
    });
  }
  function add(all) {
    screen('راجعني', function (v) {
      v.innerHTML = '';
      var c = all[Math.floor(Math.random() * all.length)];
      if (!c) { v.appendChild(el('<div class="fthint">مفيش كروت متاحة في النسخة دي.</div>')); return; }
      v.appendChild(el('<div class="ftq">' + esc(c.q) + '</div>'));
      v.appendChild(el('<div class="fta">' + esc(c.a) + '</div>'));
      var b = el('<button class="ftbtn">ضيفه للمراجعة</button>');
      b.onclick = function () {
        var s = state();
        s.items[c.id] = { q: c.q, a: c.a, box: 0, due: Date.now() + DAY };
        save(s);
        rerun(main);
      };
      v.appendChild(b);
      var nb = el('<button class="ftbtn ghost">كارت تاني</button>');
      nb.onclick = function () { rerun(function () { add(all); }); };
      v.appendChild(nb);
    });
  }
  function review(due, all) {
    screen('راجعني', function (v) {
      v.innerHTML = '';
      var at = 0;
      var head = el('<div class="ftpill">كارت ' + ar(1) + ' من ' + ar(due.length) + '</div>');
      var box = el('<div class="ftbody-in"></div>');
      v.appendChild(head); v.appendChild(box);
      function draw() {
        box.innerHTML = '';
        var it = due[at];
        box.appendChild(el('<div class="ftq">' + esc(it.q) + '</div>'));
        box.appendChild(el('<div class="fta">' + esc(it.a) + '</div>'));
        head.textContent = 'كارت ' + ar(at + 1) + ' من ' + ar(due.length);
      }
      var okb = el('<button class="ftbtn">عرفت</button>');
      okb.onclick = function () { grade(due[at], 1); };
      var nob = el('<button class="ftbtn ghost">نسيت</button>');
      nob.onclick = function () { grade(due[at], 0); };
      v.appendChild(okb); v.appendChild(nob);
      function grade(it, good) {
        var s = state();
        var rec = s.items[it.id];
        if (rec) {
          rec.box = good ? Math.min((rec.box || 0) + 1, 2) : 0;
          rec.due = Date.now() + (rec.box === 0 ? DAY : (rec.box === 1 ? 7 * DAY : 30 * DAY));
          save(s);
        }
        at++;
        if (at < due.length) draw(); else rerun(main);
      }
      draw();
    });
  }

  if (!W.__FT_FEATURES) W.__FT_FEATURES = [];
  W.__FT_FEATURES.push({ key: 'spacereview', title: 'راجعني', sub: '٣ صناديق', run: main });
})();
