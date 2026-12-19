/* موضوع الأسبوع: كل أسبوع موضوع واحد، وكل الكروت اللي بتتكلم عنه في مكان واحد — أوفلاين.
   التخزين: feat.topicweek */
(function () {
  'use strict';
  var W = window;
  if (W.__NOOR_TOPICWEEK__) return;
  W.__NOOR_TOPICWEEK__ = 1;

  function el(h) { var d = document.createElement('div'); d.innerHTML = String(h).trim(); return d.firstChild; }
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ar(n) { try { return Number(n).toLocaleString('ar-EG'); } catch (e) { return String(n); } }
  function ard(s) { return String(s === undefined || s === null ? '' : s).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.charAt(+d); }); }
  function jget(k, d) { try { var v = W.localStorage.getItem(k); return (v === null || v === undefined) ? d : JSON.parse(v); } catch (e) { return d; } }
  function jset(k, v) { try { W.localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function p2(n) { n = Math.floor(n); return (n < 10 ? '0' : '') + n; }
  function dayKey(d) { d = d || new Date(); return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); }
  function weekNo() { var d = new Date(), t = new Date(d.getFullYear(), 0, 1); return Math.floor((d - t) / 604800000); }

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
  var TASH = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g;
  function norm(s) {
    if (s === undefined || s === null) return '';
    s = String(s).replace(TASH, '');
    s = s.replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627').replace(/\u0649/g, '\u064A').replace(/\u0629/g, '\u0647');
    return s.replace(/\s+/g, ' ').trim();
  }

  var KEY = 'feat.topicweek';
  var TOPICS = ['الصبر', 'الصلاة', 'الزكاة', 'الصدق', 'بر الوالدين', 'الصيام', 'التوبة', 'الذكر', 'الدعاء', 'الشكر'];
  function state() {
    var s = jget(KEY, null);
    if (!s || typeof s !== 'object') s = {};
    if (!s.week || typeof s.week !== 'number') s.week = -1;
    if (typeof s.topic !== 'string') s.topic = '';
    if (!s.read || typeof s.read !== 'object') s.read = {};
    if (s.week !== weekNo() || !s.topic) { s.week = weekNo(); s.topic = TOPICS[Math.abs(weekNo()) % TOPICS.length]; }
    return s;
  }
  function save(s) { jset(KEY, s); }

  var CACHE = {};
  function cardsFor(topic) {
    if (CACHE[topic]) return CACHE[topic];
    var w = norm(topic), out = [], K = W.MCQ_K || {}, ks = [], k, i, ki;
    for (k in K) if (K.hasOwnProperty(k) && K[k] && K[k].r) ks.push(k);
    ks.sort();
    for (ki = 0; ki < ks.length; ki++) {
      k = ks[ki];
      var rows = K[k].r || [];
      for (i = 0; i < rows.length; i++) {
        var c = cardAt(k, i);
        if (!c) continue;
        if (norm(c.q + ' ' + c.a + ' ' + c.ex + ' ' + c.topic).indexOf(w) >= 0) out.push({ k: k, i: i });
        if (out.length >= 120) { CACHE[topic] = out; return out; }
      }
    }
    CACHE[topic] = out;
    return out;
  }

  function main() {
    screen('موضوع الأسبوع', function (v) {
      v.innerHTML = '';
      var s = state(), list = cardsFor(s.topic), done = 0, i;
      for (i = 0; i < list.length; i++) if (s.read[list[i].k + ':' + list[i].i]) done++;
      v.appendChild(el('<div class="ftpill">' + esc(s.topic) + ' · ' + ar(list.length) + ' كارت · قريت ' + ar(done) + '</div>'));
      v.appendChild(el('<div class="fthint">كل أسبوع موضوع واحد، وكل الكروت اللي بتتكلم عنه بتتجمع هنا. الموضوع بيتغير لوحده كل أسبوع وتقدر تغيّره بإيدك.</div>'));
      if (!list.length) { v.appendChild(el('<div class="fthint">مفيش كروت في الموضوع ده في النسخة اللي عندك.</div>')); }
      var b1 = el('<button class="ftbtn">ابدأ من أول كارت</button>');
      b1.onclick = function () { if (list.length) cardScreen(s.topic, 0); };
      v.appendChild(b1);
      var b2 = el('<button class="ftbtn ghost">غيّر الموضوع</button>');
      b2.onclick = function () { pickScreen(); };
      v.appendChild(b2);
      for (i = 0; i < list.length && i < 40; i++) {
        var c = cardAt(list[i].k, list[i].i);
        if (!c) continue;
        var isRead = !!s.read[list[i].k + ':' + list[i].i];
        var row = el('<div class="ftrow"><span class="t">' + (isRead ? '✔ ' : '') + esc(String(c.q).slice(0, 80)) + '</span><span class="c">' + esc(c.secName) + '</span></div>');
        row.setAttribute('data-n', String(i));
        row.onclick = function () { cardScreen(s.topic, parseInt(this.getAttribute('data-n'), 10)); };
        v.appendChild(row);
      }
    });
  }

  function pickScreen() {
    screen('اختار موضوع', function (v) {
      v.innerHTML = '';
      var s = state();
      TOPICS.forEach(function (t) {
        var n = cardsFor(t).length;
        var row = el('<div class="ftrow"><span class="t">' + (t === s.topic ? '✔ ' : '') + esc(t) + '</span><span class="c">' + ar(n) + ' كارت</span></div>');
        row.setAttribute('data-t', t);
        row.onclick = function () {
          var s2 = state();
          s2.topic = this.getAttribute('data-t');
          save(s2);
          rerun(main);
        };
        v.appendChild(row);
      });
      var back = el('<button class="ftbtn ghost">رجوع</button>');
      back.onclick = function () { rerun(main); };
      v.appendChild(back);
    });
  }

  function cardScreen(topic, n) {
    screen('كارت الموضوع', function (v) {
      v.innerHTML = '';
      var list = cardsFor(topic);
      if (!list.length) { v.appendChild(el('<div class="fthint">مفيش كروت.</div>')); return; }
      if (n < 0) n = 0;
      if (n >= list.length) { v.appendChild(el('<div class="ftpill">خلصت كروت الموضوع ✔</div>')); return; }
      var it = list[n], c = cardAt(it.k, it.i), s = state();
      if (!c) { v.appendChild(el('<div class="fthint">الكارت مش موجود.</div>')); return; }
      v.appendChild(el('<div class="ftpill">' + esc(topic) + ' · ' + ar(n + 1) + ' من ' + ar(list.length) + ' · ' + esc(c.secName) + '</div>'));
      v.appendChild(el('<div class="ftcard"><div class="ftq">' + esc(c.q) + '</div>' + (c.a ? '<div class="fta">الإجابة: ' + esc(c.a) + '</div>' : '') + (c.ex ? '<div class="ftsec">' + esc(c.ex) + '</div>' : '') + '</div>'));
      var b = el('<button class="ftbtn">' + (s.read[it.k + ':' + it.i] ? 'شيل علامة القراءة' : 'قريته ✔') + '</button>');
      b.onclick = function () {
        var s2 = state(), id = it.k + ':' + it.i;
        if (s2.read[id]) delete s2.read[id]; else s2.read[id] = 1;
        save(s2);
        rerun(function () { cardScreen(topic, n + 1); });
      };
      v.appendChild(b);
      var next = el('<button class="ftbtn ghost">الكارت اللي بعده</button>');
      next.onclick = function () { rerun(function () { cardScreen(topic, n + 1); }); };
      v.appendChild(next);
      var back = el('<button class="ftbtn ghost">رجوع</button>');
      back.onclick = function () { rerun(main); };
      v.appendChild(back);
    });
  }

  var registered = 0;
  function reg() {
    if (registered) return true;
    var arr = W.__FT_FEATURES;
    if (!arr) return false;
    arr.push({ key: 'topicweek', title: 'موضوع الأسبوع', sub: 'كل كروت موضوع واحد في مكان', run: main });
    registered = 1;
    return true;
  }
  if (!reg()) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', reg);
    var tries = 0, t = setInterval(function () { if (reg() || ++tries > 200) clearInterval(t); }, 50);
  }
})();
