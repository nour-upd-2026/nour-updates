/* شاشة «بطاقات بمسح» — سؤال، وبمسحة/دوسة تظهر الإجابة + الشرح + المصدر + الوسوم.
   المحتوى من window.FLIP (بطاقات بمسح) — مفيش نت، مفيش توليد أسئلة. */
(function () {
  'use strict';
  var W = window;
  if (W.__FLIP_UI__) return;
  W.__FLIP_UI__ = 1;

  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html !== undefined) e.innerHTML = html;
    return e;
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }
  function ar(n) { return String(n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }

  function panel(title, build) {
    var ov = el('div', 'ftov');
    ov.style.cssText = 'position:fixed;inset:0;z-index:9500;background:rgba(0,0,0,.55);display:flex;align-items:flex-end';
    var box = el('div', '');
    box.style.cssText = 'background:#fff;width:100%;max-height:92%;border-radius:18px 18px 0 0;display:flex;flex-direction:column;direction:rtl';
    var head = el('div', '');
    head.style.cssText = 'display:flex;justify-content:space-between;align-items:center;padding:12px 16px;border-bottom:1px solid #eee;font-weight:700';
    head.appendChild(el('span', '', esc(title)));
    var x = el('button', '', '×');
    x.style.cssText = 'border:0;background:none;font-size:24px;line-height:1;color:#666';
    x.onclick = function () { document.body.removeChild(ov); };
    head.appendChild(x);
    var body = el('div', '');
    body.style.cssText = 'padding:12px 16px;overflow:auto;-webkit-overflow-scrolling:touch';
    box.appendChild(head); box.appendChild(body);
    ov.appendChild(box);
    ov.addEventListener('click', function (e) { if (e.target === ov) document.body.removeChild(ov); });
    document.body.appendChild(ov);
    build(body);
    return { ov: ov, body: body, close: function () { if (ov.parentNode) ov.parentNode.removeChild(ov); } };
  }

  function openGroup(g) {
    var p = panel(g.title || 'بطاقات', function (body) {
      var i = 0, revealed = false;
      var card = el('div', '');
      card.style.cssText = 'background:#f7f8f7;border-radius:14px;padding:16px;min-height:200px;display:flex;flex-direction:column;justify-content:center;cursor:pointer';
      var counter = el('div', 'fthint', '');
      counter.style.cssText = 'text-align:center;margin-bottom:8px;color:#666;font-size:12px';
      body.appendChild(counter);
      body.appendChild(card);
      var btns = el('div', '');
      btns.style.cssText = 'display:flex;gap:8px;margin-top:12px';
      var prev = el('button', 'ftbtn', 'السابق');
      var next = el('button', 'ftbtn', 'التالي');
      var flip = el('button', 'ftbtn', 'اقلب');
      [prev, flip, next].forEach(function (b) {
        b.style.cssText = 'flex:1;padding:10px;border:0;border-radius:10px;background:#19a86b;color:#fff;font-weight:700';
        btns.appendChild(b);
      });
      prev.style.background = '#8a8f8c';
      body.appendChild(btns);
      var cards = g.cards || [];
      function draw() {
        var c = cards[i] || {};
        counter.textContent = 'بطاقة ' + ar(i + 1) + ' من ' + ar(cards.length);
        var h = '<div style="font-weight:700;font-size:17px;line-height:1.9">' + esc(c.q) + '</div>';
        if (revealed) {
          h += '<div style="margin-top:12px;font-size:15px;line-height:2">' + esc(c.a) + '</div>';
          if (c.ex) h += '<div style="margin-top:10px;color:#444;font-size:14px;line-height:1.9"><b>الشرح:</b> ' + esc(c.ex) + '</div>';
          if (c.src) h += '<div style="margin-top:8px;color:#0a6;font-size:13px">' + esc(c.src) + '</div>';
          if (c.tags && c.tags.length) h += '<div style="margin-top:6px;color:#888;font-size:12px">' + c.tags.map(esc).join(' · ') + '</div>';
        } else {
          h += '<div style="margin-top:14px;color:#999;font-size:13px;text-align:center">دوس على البطاقة (أو «اقلب») تشوف الإجابة</div>';
        }
        card.innerHTML = h;
      }
      card.onclick = function () { revealed = !revealed; draw(); };
      flip.onclick = function () { revealed = !revealed; draw(); };
      next.onclick = function () { if (i < cards.length - 1) { i++; revealed = false; draw(); } };
      prev.onclick = function () { if (i > 0) { i--; revealed = false; draw(); } };
      draw();
    });
    return p;
  }

  function openAll() {
    var F = W.FLIP;
    if (!F || !F.groups || !F.groups.length) {
      panel('بطاقات بمسح', function (body) {
        body.appendChild(el('div', 'fthint', 'محتوى البطاقات مش محمّل في النسخة دي.'));
      });
      return;
    }
    panel('بطاقات بمسح — ' + ar(F.count) + ' بطاقة', function (body) {
      body.appendChild(el('div', 'fthint', ar(F.group_count) + ' مجموعة · دوس على أي مجموعة'));
      F.groups.forEach(function (g) {
        var row = el('div', 'ftrow');
        row.style.cssText = 'display:flex;justify-content:space-between;padding:12px 6px;border-bottom:1px solid #eee;cursor:pointer';
        row.appendChild(el('span', '', esc(g.title || '')));
        row.appendChild(el('span', '', ar((g.cards || []).length)));
        row.onclick = function () { openGroup(g); };
        body.appendChild(row);
      });
    });
  }

  W.NoorFlip = { open: openAll, openGroup: openGroup };

  /* مربع في الرئيسية */
  function addTile() {
    var g = document.getElementById('ftgrid');
    if (!g || document.querySelector('[data-ft="flipcards"]')) return;
    var t = el('div', 'tile', 'بطاقات بمسح<small>سؤال → اقلب تشوف الإجابة</small>');
    t.setAttribute('data-ft', 'flipcards');
    t.onclick = openAll;
    g.insertBefore(t, g.firstChild);
  }
  function boot() {
    addTile();
    var n = 0, iv = setInterval(function () { addTile(); if (++n > 20) clearInterval(iv); }, 800);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
