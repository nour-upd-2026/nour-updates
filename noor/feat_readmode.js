/* وضع القراءة: قراءة هادية للقصص وكروت الأقسام — خط كبير، تباعد، ثيم ليلي، وحفظ آخر موضع. أوفلاين. */
(function () {
  'use strict';
  var W = window;
  if (W.__NOOR_READMODE__) return;
  W.__NOOR_READMODE__ = 1;

  function el(h) { var d = document.createElement('div'); d.innerHTML = String(h).trim(); return d.firstChild; }
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ar(n) { try { return Number(n).toLocaleString('ar-EG'); } catch (e) { return String(n); } }
  function jget(k, d) { try { var v = W.localStorage.getItem(k); return (v === null || v === undefined) ? d : JSON.parse(v); } catch (e) { return d; } }
  function jset(k, v) { try { W.localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  var KEY = 'feat.readmode';

  function prefs() {
    var p = jget(KEY, null);
    if (!p || typeof p !== 'object') p = {};
    if (!p.size) p.size = 20;
    if (!p.lh) p.lh = 1.9;
    if (!p.theme) p.theme = 'dark';
    return p;
  }
  function savePrefs(p) { jset(KEY, p); }
  var THEMES = { dark: ['#0f1115', '#e8e6e3'], sepia: ['#f3e7cf', '#3a2f1c'], light: ['#ffffff', '#1b1b1b'] };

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

  function secList() {
    var m = (W.SECMETA || {}).k || [], p = (W.SECMETA || {}).p || [], out = [], i;
    for (i = 0; i < m.length; i++) if (m[i] && m[i][2]) out.push({ id: m[i][0], name: m[i][1], n: m[i][2] });
    for (i = 0; i < p.length; i++) if (p[i] && p[i][2]) out.push({ id: p[i][0], name: p[i][1], n: p[i][2] });
    return out;
  }
  function sectionCards(sid) {
    var K = W.MCQ_K || {}, S = K['cards_40'], SEC = W.SECTIONS || {}, out = [];
    if (!S || !S.s || !S.r) return out;
    var pr = SEC['cards_40'] || [];
    for (var i = 0; i < S.r.length; i++) {
      if (pr[i * 2] !== sid) continue;
      var row = S.r[i];
      var q = S.s[row[0]] || '', a = S.s[row[1]] || '', e = row[3] >= 0 ? (S.s[row[3]] || '') : '';
      out.push({ q: q, a: a, e: e });
    }
    return out;
  }
  function stories() { return (W.QASAS || []).filter(function (s) { return s && s.title; }); }

  /* ---------- شاشة القراءة نفسها ---------- */
  function reader(title, paras, markKey) {
    var p = prefs();
    screen(title, function (body) {
      var wrap = el('<div class="rmwrap"></div>');
      var tools = el('<div class="rmtools"></div>');
      var minus = el('<button class="ftbtn ghost">أ\u2212</button>');
      var plus = el('<button class="ftbtn ghost">أ+</button>');
      var lhb = el('<button class="ftbtn ghost">تباعد</button>');
      var thb = el('<button class="ftbtn ghost">ثيم</button>');
      tools.appendChild(minus); tools.appendChild(plus); tools.appendChild(lhb); tools.appendChild(thb);
      var page = el('<div class="rmpage"></div>');
      wrap.appendChild(tools); wrap.appendChild(page); body.appendChild(wrap);
      var pos = el('<div class="rmpos"></div>'); body.appendChild(pos);

      function paint() {
        var t = THEMES[p.theme] || THEMES.dark;
        page.setAttribute('style', 'background:' + t[0] + ';color:' + t[1] + ';font-size:' + p.size + 'px;line-height:' + p.lh + ';padding:16px;border-radius:14px;white-space:pre-wrap;word-break:break-word');
        var h = '';
        paras.forEach(function (x, i) {
          h += '<div class="rmpara" data-p="' + i + '" style="margin:0 0 14px">' + esc(x) + '</div>';
        });
        page.innerHTML = h || '<div class="soempty">مفيش نص هنا.</div>';
        pos.textContent = 'خط ' + ar(p.size) + ' · تباعد ' + ar(p.lh.toFixed ? p.lh.toFixed(1) : p.lh) + ' · ' + (p.theme === 'dark' ? 'ليلي' : p.theme === 'sepia' ? 'ورقي' : 'نهاري');
      }
      minus.onclick = function () { p.size = Math.max(14, p.size - 2); savePrefs(p); paint(); };
      plus.onclick = function () { p.size = Math.min(34, p.size + 2); savePrefs(p); paint(); };
      lhb.onclick = function () { p.lh = p.lh >= 2.3 ? 1.5 : +(p.lh + 0.2).toFixed(1); savePrefs(p); paint(); };
      thb.onclick = function () { p.theme = p.theme === 'dark' ? 'sepia' : p.theme === 'sepia' ? 'light' : 'dark'; savePrefs(p); paint(); };
      paint();

      /* استكمال من آخر موضع */
      if (markKey) {
        var marks = jget('rm.pos', {}), last = marks[markKey] || 0;
        if (last > 0) {
          var go = el('<button class="ftbtn">كمّل من آخر موضع (فقرة ' + ar(last + 1) + ')</button>');
          go.onclick = function () {
            var n = page.querySelector('[data-p="' + last + '"]');
            if (n && n.scrollIntoView) n.scrollIntoView({ block: 'center' });
          };
          body.insertBefore(go, pos);
        }
        var saveBtn = el('<button class="ftbtn ghost">احفظ موضعي هنا</button>');
        saveBtn.onclick = function () {
          var best = 0, top = page.getBoundingClientRect().top;
          Array.prototype.forEach.call(page.querySelectorAll('[data-p]'), function (n) {
            var d = Math.abs(n.getBoundingClientRect().top - top);
            if (d < 80) best = +n.getAttribute('data-p');
          });
          var m2 = jget('rm.pos', {}); m2[markKey] = best; jset('rm.pos', m2);
          saveBtn.textContent = 'اتحفظ: فقرة ' + ar(best + 1);
        };
        body.appendChild(saveBtn);
      }
    });
  }

  function pickStory() {
    var L = stories();
    screen('وضع القراءة — قصص', function (body) {
      var box = el('<div class="socard"><div class="somid">اختار قصة (' + ar(L.length) + ')</div><div id="lst"></div></div>');
      body.appendChild(box);
      var lst = box.querySelector('#lst'), h = '';
      L.forEach(function (s, i) {
        h += '<div class="soitem" data-i="' + i + '"><div class="son"><b>' + esc(s.title) + '</b><span class="sotag">' + ar(String(s.body || '').length) + ' حرف</span></div></div>';
      });
      lst.innerHTML = h;
      Array.prototype.forEach.call(lst.querySelectorAll('[data-i]'), function (d) {
        d.onclick = function () {
          var s = L[+d.getAttribute('data-i')];
          var paras = String(s.body || '').split(/\n+/).map(function (x) { return x.trim(); }).filter(Boolean);
          reader(s.title, paras, 'story:' + s.title);
        };
      });
    });
  }

  function pickSection() {
    var L = secList();
    screen('وضع القراءة — الأقسام', function (body) {
      var box = el('<div class="socard"><div class="somid">اختار قسم (' + ar(L.length) + ')</div><div id="lst"></div></div>');
      body.appendChild(box);
      var lst = box.querySelector('#lst'), h = '';
      L.forEach(function (s, i) {
        h += '<div class="soitem" data-i="' + i + '"><div class="son"><b>' + esc(s.name) + '</b><span class="sotag">' + ar(s.n) + ' كارت</span></div></div>';
      });
      lst.innerHTML = h;
      Array.prototype.forEach.call(lst.querySelectorAll('[data-i]'), function (d) {
        d.onclick = function () {
          var s = L[+d.getAttribute('data-i')];
          var cards = sectionCards(s.id);
          if (!cards.length) { screen(s.name, function (b) { b.appendChild(el('<div class="soempty">مفيش كروت في القسم ده.</div>')); }); return; }
          var paras = [];
          cards.forEach(function (c, i) {
            paras.push(ar(i + 1) + '. ' + c.q);
            if (c.a) paras.push('الإجابة: ' + c.a);
            if (c.e) paras.push(c.e);
          });
          reader(s.name, paras, 'sec:' + s.id);
        };
      });
    });
  }

  function main() {
    screen('وضع القراءة', function (body) {
      var box = el('<div class="socard"><div class="somid">وضع القراءة</div>'
        + '<div class="somuted" style="margin:6px 0 10px">خط كبير وتباعد مريح وثيم ليلي، والموضع بيتحفظ.</div>'
        + '<div class="soitem" data-a="story"><div class="son"><b>اقرأ قصة</b><span class="sotag">' + ar(stories().length) + '</span></div></div>'
        + '<div class="soitem" data-a="sec"><div class="son"><b>اقرأ قسم كامل</b><span class="sotag">' + ar(secList().length) + '</span></div></div>'
        + '</div>');
      body.appendChild(box);
      box.querySelector('[data-a="story"]').onclick = pickStory;
      box.querySelector('[data-a="sec"]').onclick = pickSection;
    });
  }

  if (!W.__FT_FEATURES) W.__FT_FEATURES = [];
  W.__FT_FEATURES.push({ key: 'readmode', title: 'وضع القراءة', sub: 'خط كبير وثيم ليلي وحفظ الموضع', run: main });
})();
