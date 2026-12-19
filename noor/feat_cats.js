/* ترتيب مربعات الرئيسية في مجموعات + بحث — بدل ما الـ٤٩٣ مربع يبقوا كوم واحد.
   مهم: عنصر #ftgrid يفضل موجود في الصفحة (الكود بيعتمد عليه) — بنعيد ترتيب اللي جواه بس. */
(function () {
  'use strict';
  var W = window;
  if (W.__NOOR_CATS__) return;
  W.__NOOR_CATS__ = 1;

  function el(h) { var d = document.createElement('div'); d.innerHTML = String(h).trim(); return d.firstChild; }
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ar(n) { try { return Number(n).toLocaleString('ar-EG'); } catch (e) { return String(n); } }

  function group(grid) {
    if (!grid || grid.getAttribute('data-grouped') === '1') return;
    var tiles = Array.prototype.slice.call(grid.children).filter(function (t) {
      return t.classList && t.classList.contains('tile');
    });
    if (tiles.length < 8) return;
    grid.setAttribute('data-grouped', '1');

    var CATS = W.FT_CATS || {}, CATST = W.FT_CATS_T || {}, ORDER = W.FT_CAT_ORDER || [];
    var buckets = {};
    tiles.forEach(function (t) {
      var k = t.getAttribute('data-ft') || '';
      var title = (t.childNodes[0] && t.childNodes[0].nodeValue ? t.childNodes[0].nodeValue : (t.textContent || '')).trim();
      var c = CATS[k] || CATST[title] || 'غير مصنّف';
      (buckets[c] = buckets[c] || []).push(t);
    });
    var cats = ORDER.filter(function (c) { return buckets[c] && buckets[c].length; });
    Object.keys(buckets).forEach(function (c) { if (cats.indexOf(c) < 0) cats.push(c); });

    var frag = document.createDocumentFragment();
    var sections = [];
    cats.forEach(function (c) {
      var sec = el('<div class="ftcatsec"></div>');
      var head = el('<div class="ftsec ftcathead"><span>' + esc(c) + '</span> <span class="ftpill">' + ar(buckets[c].length) + '</span></div>');
      var body = el('<div class="grid ftcatgrid"></div>');
      buckets[c].forEach(function (t) { body.appendChild(t); });
      sec.appendChild(head); sec.appendChild(body);
      head.onclick = function () {
        var open = body.style.display !== 'none';
        body.style.display = open ? 'none' : '';
        sec.setAttribute('data-open', open ? '0' : '1');
      };
      sections.push({ sec: sec, body: body, head: head });
      if (sections.length > 1) { body.style.display = 'none'; sec.setAttribute('data-open', '0'); }
      else { sec.setAttribute('data-open', '1'); }
      frag.appendChild(sec);
    });
    grid.innerHTML = '';
    grid.appendChild(frag);

    var host = grid.parentNode;
    if (host && !host.querySelector('.ftcatsearch')) {
      var inp = el('<input class="ftin ftcatsearch" type="search" placeholder="دوّر على أي ميزة…" />');
      host.insertBefore(inp, grid);
      inp.oninput = function () {
        var q = String(inp.value || '').trim();
        sections.forEach(function (s) {
          var shown = 0;
          Array.prototype.forEach.call(s.body.children, function (t) {
            var hit = !q || (t.textContent || '').indexOf(q) >= 0;
            t.style.display = hit ? '' : 'none';
            if (hit) shown++;
          });
          s.sec.style.display = shown ? '' : 'none';
          s.body.style.display = q ? '' : (s.sec.getAttribute('data-open') === '0' ? 'none' : '');
          s.head.querySelector('.ftpill').textContent = ar(shown);
        });
      };
    }
  }

  W.__GROUP_TILES = group;
})();
