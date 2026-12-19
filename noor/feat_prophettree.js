/* شجرة الأنبياء: كل نبي في التطبيق كفرع، بعدد كروته وقصته — دوس الفرع تفتح محتواه. أوفلاين. */
(function () {
  'use strict';
  var W = window;
  if (W.__NOOR_PROPHETTREE__) return;
  W.__NOOR_PROPHETTREE__ = 1;

  function el(h) { var d = document.createElement('div'); d.innerHTML = String(h).trim(); return d.firstChild; }
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ar(n) { try { return Number(n).toLocaleString('ar-EG'); } catch (e) { return String(e); } }

  var stack = [];
  function screen(title, build) {
    var ov = el('<div class="ftov"></div>');
    var bar = el('<div class="ftbar"><button class="ftback" aria-label="رجوع">\u2039</button><div class="fttitle">' + esc(title) + '</div><button class="ftx" aria-label="قفل">\u00D7</button></div>');
    var body = el('<div class="ftbody"></div>');
    ov.appendChild(bar); ov.appendChild(body); document.body.appendChild(ov); stack.push(ov);
    bar.querySelector('.ftback').onclick = function () { closeTop(); };
    bar.querySelector('.ftx').onclick = function () { closeAll(); };
    try { build(body, ov); } catch (e) { body.appendChild(el('<div class="fthint">حصل خطأ في الشاشة: ' + esc(e.message) + '</div>')); }
    return ov;
  }
  function closeTop() { var ov = stack.pop(); if (ov && ov.parentNode) ov.parentNode.removeChild(ov); }
  function closeAll() { while (stack.length) { var ov = stack.pop(); if (ov && ov.parentNode) ov.parentNode.removeChild(ov); } }

  var NAMES = ['آدم', 'إدريس', 'نوح', 'هود', 'صالح', 'إبراهيم', 'لوط', 'إسماعيل', 'إسحاق', 'يعقوب', 'يوسف',
    'أيوب', 'شعيب', 'موسى', 'هارون', 'ذو الكفل', 'داود', 'سليمان', 'يونس', 'إلياس', 'اليسع',
    'زكريا', 'يحيى', 'عيسى', 'محمد'];

  function sections() {
    var m = (W.SECMETA || {}).k || [], p = (W.SECMETA || {}).p || [], out = [], i;
    for (i = 0; i < m.length; i++) if (m[i] && m[i][2]) out.push({ id: m[i][0], name: String(m[i][1] || ''), n: m[i][2] });
    for (i = 0; i < p.length; i++) if (p[i] && p[i][2]) out.push({ id: p[i][0], name: String(p[i][1] || ''), n: p[i][2] });
    return out;
  }
  function norm(s) { return String(s || '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه'); }
  function build() {
    var secs = sections(), stories = (W.QASAS || []);
    var out = [];
    NAMES.forEach(function (nm) {
      var n2 = norm(nm), cards = 0, sids = [], st = [];
      secs.forEach(function (s) {
        var sn = norm(s.name);
        if (sn.indexOf(n2) >= 0) { cards += s.n; sids.push(s.id); }
      });
      stories.forEach(function (x, i) {
        if (x && x.title && norm(x.title).indexOf(n2) >= 0) st.push({ i: i, t: x.title });
      });
      if (cards || st.length) out.push({ name: nm, cards: cards, sids: sids, stories: st });
    });
    return out;
  }
  function cardsOf(sid) {
    var S = (W.MCQ_K || {})['cards_40'], SEC = W.SECTIONS || {}, pr = SEC['cards_40'] || [], out = [];
    if (!S || !S.s || !S.r) return out;
    for (var i = 0; i < S.r.length; i++) {
      if (pr[i * 2] !== sid) continue;
      var r = S.r[i];
      out.push({ q: S.s[r[0]] || '', a: S.s[r[1]] || '' });
    }
    return out;
  }

  function openBranch(b) {
    screen(b.name, function (body) {
      var box = el('<div class="socard"><div class="somid">' + esc(b.name) + ' · ' + ar(b.cards) + ' كارت · ' + ar(b.stories.length) + ' قصة</div><div id="lst"></div></div>');
      body.appendChild(box);
      var lst = box.querySelector('#lst'), h = '';
      b.stories.forEach(function (s, k) {
        h += '<div class="soitem" data-st="' + k + '"><div class="son"><b>قصة: ' + esc(s.t) + '</b><span class="sotag">قصة</span></div></div>';
      });
      b.sids.forEach(function (sid, k) {
        h += '<div class="soitem" data-sec="' + k + '"><div class="son"><b>' + esc((sections().filter(function (x) { return x.id === sid; })[0] || {}).name || 'قسم') + '</b><span class="sotag">' + ar(cardsOf(sid).length) + ' كارت</span></div></div>';
      });
      lst.innerHTML = h || '<div class="soempty">مفيش محتوى.</div>';
      Array.prototype.forEach.call(lst.querySelectorAll('[data-st]'), function (d) {
        d.onclick = function () {
          var s = b.stories[+d.getAttribute('data-st')];
          var q = (W.QASAS || [])[s.i] || {};
          screen(s.t, function (bb) { bb.innerHTML = '<div class="socard"><div class="sotxt" style="white-space:pre-wrap">' + esc(q.body || '') + '</div></div>'; });
        };
      });
      Array.prototype.forEach.call(lst.querySelectorAll('[data-sec]'), function (d) {
        d.onclick = function () {
          var sid = b.sids[+d.getAttribute('data-sec')];
          var cs = cardsOf(sid);
          screen(b.name, function (bb) {
            var w = el('<div class="socard"><div class="somid">' + ar(cs.length) + ' كارت</div><div id="c"></div></div>');
            bb.appendChild(w);
            var hh = '';
            cs.forEach(function (c) { hh += '<div class="soitem"><div class="son"><b>' + esc(c.q) + '</b><div class="somuted">' + esc(c.a) + '</div></div></div>'; });
            w.querySelector('#c').innerHTML = hh;
          });
        };
      });
    });
  }

  function main() {
    var T = build();
    screen('شجرة الأنبياء', function (body) {
      var tot = T.reduce(function (a, b) { return a + b.cards; }, 0);
      var box = el('<div class="socard"><div class="somid">شجرة الأنبياء (' + ar(T.length) + ' نبي · ' + ar(tot) + ' كارت)</div>'
        + '<div class="somuted" style="margin-bottom:10px">دوس على أي نبي تفتح كروته وقصصه.</div><div id="tree"></div></div>');
      body.appendChild(box);
      var tree = box.querySelector('#tree'), h = '';
      T.forEach(function (b, i) {
        h += '<div style="position:relative;padding:0 22px 8px 0;border-right:2px solid rgba(255,255,255,.18);margin-right:6px">'
          + '<span style="position:absolute;right:-6px;top:8px;width:10px;height:10px;border-radius:50%;background:#25d08c"></span>'
          + '<div class="soitem" data-i="' + i + '" style="margin:0"><div class="son"><b>' + esc(b.name) + ' عليه السلام</b>'
          + '<span class="sotag">' + ar(b.cards) + '</span></div>'
          + '<div class="somuted">' + ar(b.sids.length) + ' قسم · ' + ar(b.stories.length) + ' قصة</div></div></div>';
      });
      tree.innerHTML = h || '<div class="soempty">مفيش أقسام أنبياء.</div>';
      Array.prototype.forEach.call(tree.querySelectorAll('[data-i]'), function (d) {
        d.onclick = function () { openBranch(T[+d.getAttribute('data-i')]); };
      });
    });
  }

  if (!W.__FT_FEATURES) W.__FT_FEATURES = [];
  W.__FT_FEATURES.push({ key: 'prophettree', title: 'شجرة الأنبياء', sub: 'كل نبي بفروعه', run: main });
})();
