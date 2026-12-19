/* مكتبة الألعاب: بتعرض كل الألعاب اللي في data/games.js (٣٠٣) — ولو اللعبة متعملة فعلاً
   بتفتحها على طول من الـtile المسجّل في __FT_FEATURES. أوفلاين. */
(function () {
  'use strict';
  var W = window;
  if (W.__NOOR_GAMESLIB__) return;
  W.__NOOR_GAMESLIB__ = 1;

  function el(h) { var d = document.createElement('div'); d.innerHTML = String(h).trim(); return d.firstChild; }
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ar(n) { try { return Number(n).toLocaleString('ar-EG'); } catch (e) { return String(n); } }
  function norm(s) { return String(s || '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/[^\u0621-\u064A0-9a-zA-Z]+/g, ''); }

  var stack = [];
  function screen(title, build) {
    var ov = el('<div class="ftov"></div>');
    var bar = el('<div class="ftbar"><button class="ftback" aria-label="رجوع">\u2039</button><div class="fttitle">' + esc(title) + '</div><button class="ftx" aria-label="قفل">\u00D7</button></div>');
    var body = el('<div class="ftbody"></div>');
    ov.appendChild(bar); ov.appendChild(body);
    document.body.appendChild(ov);
    stack.push(ov);
    bar.querySelector('.ftback').onclick = function () { var o = stack.pop(); if (o && o.parentNode) o.parentNode.removeChild(o); };
    bar.querySelector('.ftx').onclick = function () { while (stack.length) { var o = stack.pop(); if (o && o.parentNode) o.parentNode.removeChild(o); } };
    try { build(body); } catch (e) { body.appendChild(el('<div class="fthint">حصل خطأ: ' + esc(e.message) + '</div>')); }
    return ov;
  }

  var IMPL = null;
  function implIndex() {
    if (IMPL) return IMPL;
    IMPL = {};
    (W.__FT_FEATURES || []).forEach(function (f) {
      if (!f || typeof f.run !== 'function') return;
      IMPL[norm(f.title)] = f;
      if (f.key) IMPL['k:' + f.key] = f;
    });
    return IMPL;
  }

  function findImpl(g) {
    var idx = implIndex();
    if (g.key && idx['k:' + g.key]) return idx['k:' + g.key];
    var n = norm(g.name);
    if (idx[n]) return idx[n];
    return null;
  }

  function openGame(g) {
    var f = findImpl(g);
    screen(g.name, function (v) {
      v.appendChild(el('<div class="ftcard"><div class="ftrowt">' + esc(g.name) + '</div><div class="fthint">' + esc(g.how || '') + '</div>' +
        (g.player ? '<div class="fthint">طريقة اللعب: ' + esc(g.player) + '</div>' : '') + '</div>'));
      if (f) {
        var b = el('<button class="ftbtn">العب دلوقتي</button>');
        b.onclick = function () { try { f.run(); } catch (e) {} };
        v.appendChild(b);
      } else {
        v.appendChild(el('<div class="fthint">اللعبة دي لسه مش متعملة كاملة — هي مكتوبة هنا في المكتبة وبتتحوّل للعب واحدة واحدة.</div>'));
      }
      if (g.key) v.appendChild(el('<div class="fthint">المعرّف: ' + esc(g.key) + '</div>'));
    });
  }

  function main() {
    var G = (W.GAMES || []);
    screen('مكتبة الألعاب', function (v) {
      var ready = 0;
      G.forEach(function (g) { if (findImpl(g)) ready++; });
      v.appendChild(el('<div class="fthint">' + ar(G.length) + ' لعبة · ' + ar(ready) + ' جاهزة للعب دلوقتي · كلها أوفلاين</div>'));
      var inp = el('<input class="ftin" type="search" placeholder="دوّر على لعبة…" />');
      v.appendChild(inp);
      var list = el('<div class="ftlist"></div>');
      v.appendChild(list);
      function render(q) {
        list.innerHTML = '';
        var n = 0;
        G.forEach(function (g) {
          if (q && (g.name || '').indexOf(q) < 0 && (g.how || '').indexOf(q) < 0) return;
          n++;
          var f = findImpl(g);
          var row = el('<div class="ftrow"><div class="ftrowt">' + esc(g.name) + (f ? ' <span class="ftpill">جاهزة</span>' : '') + '</div><div class="fthint">' + esc(String(g.how || '').slice(0, 90)) + '</div></div>');
          row.onclick = function () { openGame(g); };
          list.appendChild(row);
        });
        if (!n) list.appendChild(el('<div class="fthint">مفيش لعبة بالاسم ده</div>'));
      }
      render('');
      inp.oninput = function () { render(String(inp.value || '').trim()); };
    });
  }

  if (!W.__FT_FEATURES) W.__FT_FEATURES = [];
  W.__FT_FEATURES.push({ key: 'gameslib', title: 'مكتبة الألعاب', sub: 'كل الألعاب', run: main });
})();
