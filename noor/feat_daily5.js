/* بطاقات اليوم: ٥ كروت من أقسام مختلفة كل يوم، نفس الكروت طول اليوم — أوفلاين.
   التخزين: feat.daily5 */
(function () {
  'use strict';
  var W = window;
  if (W.__NOOR_DAILY5__) return;
  W.__NOOR_DAILY5__ = 1;

  function el(h) { var d = document.createElement('div'); d.innerHTML = String(h).trim(); return d.firstChild; }
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ar(n) { try { return Number(n).toLocaleString('ar-EG'); } catch (e) { return String(n); } }
  function jget(k, d) { try { var v = W.localStorage.getItem(k); return (v === null || v === undefined) ? d : JSON.parse(v); } catch (e) { return d; } }
  function jset(k, v) { try { W.localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function p2(n) { n = Math.floor(n); return (n < 10 ? '0' : '') + n; }
  function dayKey(d) { d = d || new Date(); return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); }
  function shift(k, n) { var p = k.split('-'); var d = new Date(+p[0], +p[1] - 1, +p[2]); return dayKey(new Date(d.getTime() + n * 86400000)); }
  function hash(s) { var h = 2166136261, i; for (i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = (h * 16777619) >>> 0; } return h; }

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

  var KEY = 'feat.daily5';
  function state() {
    var s = jget(KEY, null);
    if (!s || typeof s !== 'object') s = {};
    if (!s.days || typeof s.days !== 'object') s.days = {};
    return s;
  }
  function save(s) { jset(KEY, s); }
  function today(s) { var k = dayKey(); if (!s.days[k]) s.days[k] = { done: {} }; return s.days[k]; }

  function banks() {
    var out = [], K = W.MCQ_K || {}, k;
    for (k in K) if (K.hasOwnProperty(k) && K[k] && K[k].r && K[k].r.length) out.push({ k: k, kind: 'r', n: K[k].r.length });
    out.sort(function (a, b) { return a.k < b.k ? -1 : a.k > b.k ? 1 : 0; });
    return out;
  }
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
  function pick5() {
    var bs = banks(), day = dayKey(), h = hash(day), out = [], used = {}, i;
    if (!bs.length) return out;
    for (i = 0; i < 5; i++) {
      var idx = (h + i * 7919) % bs.length, guard = 0;
      while (used[idx] && guard < bs.length) { idx = (idx + 1) % bs.length; guard++; }
      used[idx] = 1;
      var b = bs[idx];
      var pos = (h + i * 104729) % b.n;
      out.push({ k: b.k, kind: b.kind, i: pos });
    }
    return out;
  }
  function streak(s) {
    var k = dayKey(), n = 0;
    function full(d) { var x = s.days[d]; if (!x) return false; var c = 0, id; for (id in x.done) if (x.done.hasOwnProperty(id)) c++; return c >= 5; }
    if (!full(k)) k = shift(k, -1);
    while (full(k)) { n++; k = shift(k, -1); }
    return n;
  }

  function main() {
    screen('بطاقات اليوم', function (v) {
      v.innerHTML = '';
      var s = state(), t = today(s), list = pick5(), done = 0, i;
      for (i = 0; i < list.length; i++) if (t.done[list[i].k + '|' + list[i].kind + '|' + list[i].i]) done++;

      v.appendChild(el('<div class="ftpill">' + ar(done) + ' من ' + ar(list.length) + ' النهاردة · سلسلة ' + ar(streak(s)) + ' يوم</div>'));
      v.appendChild(el('<div class="fthint">٥ كروت من أقسام مختلفة، بيتغيروا كل يوم ويثبتوا طول اليوم. دقيقتين وتخلص ورد النهاردة.</div>'));
      if (!list.length) { v.appendChild(el('<div class="fthint">مفيش بنوك محتوى في النسخة دي.</div>')); return; }

      list.forEach(function (it, n) {
        var id = it.k + '|' + it.kind + '|' + it.i;
        var isDone = !!t.done[id];
        var row = el('<div class="ftrow"><span class="t">' + ar(n + 1) + '. ' + esc(secName(it.k, it.i)) + '</span><span class="c">' + (isDone ? 'خلصت ✔' : 'افتح') + '</span></div>');
        row.setAttribute('data-n', String(n));
        row.onclick = function () { cardScreen(it, parseInt(this.getAttribute('data-n'), 10)); };
        v.appendChild(row);
      });

      if (done >= list.length) v.appendChild(el('<div class="ftcard"><div class="ftq">خلصت ورد النهاردة كلّه ✔</div><div class="fta">بكرة فيه ٥ كروت جداد.</div></div>'));
      var b = el('<button class="ftbtn ghost">ابدأ من الأول</button>');
      b.onclick = function () { cardScreen(list[0], 0); };
      v.appendChild(b);
    });
  }

  function cardScreen(it, n) {
    screen('بطاقة اليوم', function (v) {
      v.innerHTML = '';
      var s = state(), t = today(s), list = pick5();
      var c = cardAt(it.k, it.i);
      var id = it.k + '|' + it.kind + '|' + it.i;
      v.appendChild(el('<div class="ftpill">' + esc(secName(it.k, it.i)) + ' · ' + ar(n + 1) + ' من ' + ar(list.length) + '</div>'));
      if (!c) { v.appendChild(el('<div class="fthint">الكارت مش موجود.</div>')); return; }
      v.appendChild(el('<div class="ftcard"><div class="ftq">' + esc(c.q) + '</div>' + (c.a ? '<div class="fta">' + esc(c.a) + '</div>' : '') + (c.ex ? '<div class="ftsec">' + esc(c.ex) + '</div>' : '') + '</div>'));

      var b = el('<button class="ftbtn">' + (t.done[id] ? 'شيل علامة الخلاص' : 'خلصت ✔') + '</button>');
      b.onclick = function () {
        var s2 = state(), t2 = today(s2);
        if (t2.done[id]) delete t2.done[id]; else t2.done[id] = 1;
        save(s2);
        rerun(function () { (n + 1 < list.length) ? cardScreen(list[n + 1], n + 1) : main(); });
      };
      v.appendChild(b);

      var next = el('<button class="ftbtn ghost">البطاقة اللي بعدها</button>');
      next.onclick = function () { rerun(function () { (n + 1 < list.length) ? cardScreen(list[n + 1], n + 1) : main(); }); };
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
    arr.push({ key: 'daily5', title: 'بطاقات اليوم', sub: '٥ كروت من أقسام مختلفة كل يوم', run: main });
    registered = 1;
    return true;
  }
  if (!reg()) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', reg);
    var tries = 0, t = setInterval(function () { if (reg() || ++tries > 200) clearInterval(t); }, 50);
  }
})();
