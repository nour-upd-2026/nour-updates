/* مكتبة القراءة: مجموعات قراءة (حوارات القرآن، أوامر ونواهي، أمثال…) — أوفلاين.
   بتقرا window.G_READ اللي بيتولّد من content_read/*.json */
(function () {
  'use strict';
  var W = window;
  if (W.__NOOR_GREAD__) return;
  W.__NOOR_GREAD__ = 1;

  function el(h) { var d = document.createElement('div'); d.innerHTML = String(h).trim(); return d.firstChild; }
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ar(n) { try { return Number(n).toLocaleString('ar-EG'); } catch (e) { return String(n); } }
  function groups() {
    return (W.G_READ || []).filter(function (g) {
      if (!g || !g.sections || !g.sections.length) return false;
      for (var i = 0; i < g.sections.length; i++) { if (((g.sections[i].cards) || []).length > 0) return true; }
      return false;
    });
  }
  function total() { var n = 0; groups().forEach(function (g) { g.sections.forEach(function (s) { n += (s.cards || []).length; }); }); return n; }

  var stack = [];
  function screen(title, build) {
    var ov = el('<div class="ftov"></div>');
    var bar = el('<div class="ftbar"><button class="ftback" aria-label="رجوع">\u2039</button><div class="fttitle">' + esc(title) + '</div><button class="ftx" aria-label="قفل">\u00D7</button></div>');
    var body = el('<div class="ftbody"></div>');
    ov.appendChild(bar); ov.appendChild(body);
    document.body.appendChild(ov);
    stack.push(ov);
    bar.querySelector('.ftback').onclick = closeTop;
    bar.querySelector('.ftx').onclick = closeAll;
    try { build(body, ov); } catch (e) { body.appendChild(el('<div class="fthint">حصل خطأ: ' + esc(e.message) + '</div>')); }
    return ov;
  }
  function closeTop() { var ov = stack.pop(); if (ov && ov.parentNode) ov.parentNode.removeChild(ov); }
  function closeAll() { while (stack.length) closeTop(); }

  function store(k, v) {
    try { if (v === undefined) { return JSON.parse(localStorage.getItem('gread.' + k) || 'null'); } localStorage.setItem('gread.' + k, JSON.stringify(v)); } catch (e) { return null; }
  }
  function favKey(g, s, i) { return g.id + '|' + s.id + '|' + i; }
  function isFav(k) { var f = store('fav') || {}; return !!f[k]; }
  function toggleFav(k) { var f = store('fav') || {}; if (f[k]) delete f[k]; else f[k] = 1; store('fav', f); }

  function cardRow(c, onOpen) {
    var row = el('<div class="ftrow"><div class="ftrowt">' + esc(c.t) + '</div><div class="fthint">' + esc(String(c.b || '').replace(/\*\*/g, '').slice(0, 90)) + '…</div>' + (c.src ? '<div class="fthint nvsrc">' + esc(c.src) + '</div>' : '') + '</div>');
    row.onclick = onOpen;
    return row;
  }

  function openCard(g, s, i) {
    var c = s.cards[i];
    screen(c.t, function (v) {
      var body = el('<div class="ftcard"></div>');
      String(c.b || '').split(/\n+/).forEach(function (p) {
        if (!String(p).trim()) return;
        // سطر المصدر جوه المتن بيتخفي لما الكارت عنده حقل src (سطر المصدر تحت الكارت بيغطيه)
        if (c.src && /^\s*المصدر\s*:/.test(String(p))) return;
        var html = esc(p).replace(/\*\*([^*]+)\*\*/g, '<b style="font-weight:800;color:#ffd166 !important">$1</b>');
        body.appendChild(el('<div class="ftrowt" style="font-weight:400;line-height:1.9;margin:6px 0">' + html + '</div>'));
      });
      v.appendChild(body);
      if (c.src) v.appendChild(el('<div class="fthint">المصدر: ' + esc(c.src) + '</div>'));
      var k = favKey(g, s, i);
      var bar = el('<div class="ftrows nvact"></div>');
      var bFav = el('<button class="ftbtn' + (isFav(k) ? ' on' : '') + '">' + (isFav(k) ? '★ في المفضلة' : '☆ مفضلة') + '</button>');
      bFav.onclick = function () { toggleFav(k); bFav.className = 'ftbtn' + (isFav(k) ? ' on' : ''); bFav.textContent = isFav(k) ? '★ في المفضلة' : '☆ مفضلة'; };
      var bCopy = el('<button class="ftbtn">نسخ</button>');
      bCopy.onclick = function () {
        var txt = c.t + '\n\n' + c.b + (c.src ? '\n\nالمصدر: ' + c.src : '') + '\n— نور الإيمان';
        try { if (navigator.clipboard) navigator.clipboard.writeText(txt); } catch (e) {}
        bCopy.textContent = 'اتنسخ ✓';
        setTimeout(function () { bCopy.textContent = 'نسخ'; }, 1500);
      };
      var bShare = el('<button class="ftbtn">مشاركة</button>');
      bShare.onclick = function () {
        var txt = c.t + '\n\n' + c.b + (c.src ? '\n\nالمصدر: ' + c.src : '') + '\n— نور الإيمان';
        try { if (navigator.share) navigator.share({ title: c.t, text: txt }); else if (navigator.clipboard) navigator.clipboard.writeText(txt); } catch (e) {}
      };
      bar.appendChild(bFav); bar.appendChild(bCopy); bar.appendChild(bShare);
      v.appendChild(bar);
      var nav = el('<div class="ftrows nvnav"></div>');
      if (i > 0) { var p = el('<button class="ftbtn">‹ السابق</button>'); p.onclick = function () { closeTop(); openCard(g, s, i - 1); }; nav.appendChild(p); }
      if (i < s.cards.length - 1) { var n = el('<button class="ftbtn">التالي ›</button>'); n.onclick = function () { closeTop(); openCard(g, s, i + 1); }; nav.appendChild(n); }
      v.appendChild(nav);
      v.appendChild(el('<div class="fthint">' + ar(i + 1) + ' من ' + ar(s.cards.length) + ' · ' + esc(g.name) + ' — ' + esc(s.name) + '</div>'));
      store('resume', { g: g.id, s: s.id, i: i });
    });
  }

  function openSection(g, s) {
    /* قسم فيه كارت أو اتنين: الدخول على الكارت مباشرة أوضح من قايمة سطر واحد */
    if ((s.cards || []).length && (s.cards || []).length <= 2) { openCard(g, s, 0); return; }
    screen(s.name, function (v) {
      v.appendChild(el('<div class="fthint">' + ar((s.cards || []).length) + ' كارت · ' + esc(g.name) + '</div>'));
      var list = el('<div class="ftlist"></div>');
      (s.cards || []).forEach(function (c, i) {
        list.appendChild(cardRow(c, function () { openCard(g, s, i); }));
      });
      v.appendChild(list);
    });
  }

  function openGroup(g) {
    screen(g.name, function (v) {
      var live = g.sections.filter(function (s) { return (s.cards || []).length > 0; });
      var n = 0; live.forEach(function (s) { n += (s.cards || []).length; });
      v.appendChild(el('<div class="fthint">' + ar(n) + ' كارت في ' + ar(live.length) + ' قسم</div>'));
      var list = el('<div class="ftlist"></div>');
      live.forEach(function (s) {
        var row = el('<div class="ftrow"><div class="ftrowt">' + esc(s.name) + '</div><div class="fthint">' + ar((s.cards || []).length) + ' كارت</div></div>');
        row.onclick = function () { openSection(g, s); };
        list.appendChild(row);
      });
      if (!live.length) v.appendChild(el('<div class="fthint">المجموعة دي لسه فاضية — المحتوى بيوصل قريب.</div>'));
      v.appendChild(list);
    });
  }

  function searchAll(q) {
    q = String(q || '').trim();
    if (!q) return [];
    var out = [];
    groups().forEach(function (g) {
      g.sections.forEach(function (s) {
        (s.cards || []).forEach(function (c, i) {
          if ((c.t || '').indexOf(q) >= 0 || (c.b || '').indexOf(q) >= 0 || (c.src || '').indexOf(q) >= 0) out.push([g, s, i, c]);
        });
      });
    });
    return out.slice(0, 120);
  }

  function main() {
    screen('مكتبة القرآن', function (v) {
      v.appendChild(el('<div class="fthint">' + ar(total()) + ' كارت قراءة في ' + ar(groups().length) + ' مجموعة — كلها أوفلاين</div>'));
      var inp = el('<input class="ftin" type="search" placeholder="دوّر في المكتبة…" />');
      v.appendChild(inp);
      var res = el('<div class="ftlist"></div>');
      var list = el('<div class="ftlist"></div>');
      groups().forEach(function (g) {
        var n = 0; g.sections.forEach(function (s) { n += (s.cards || []).length; });
        var row = el('<div class="ftrow"><div class="ftrowt">' + esc(g.name) + '</div><div class="fthint">' + ar(n) + ' كارت · ' + ar(g.sections.length) + ' قسم</div></div>');
        row.onclick = function () { openGroup(g); };
        list.appendChild(row);
      });
      v.appendChild(list); v.appendChild(res);
      inp.oninput = function () {
        var q = inp.value;
        res.innerHTML = '';
        if (!String(q).trim()) { list.style.display = ''; return; }
        list.style.display = 'none';
        var hits = searchAll(q);
        res.appendChild(el('<div class="fthint">' + ar(hits.length) + ' نتيجة</div>'));
        hits.forEach(function (h) {
          res.appendChild(cardRow(h[3], function () { openCard(h[0], h[1], h[2]); }));
        });
      };
      var r = store('resume');
      if (r) {
        var b = el('<button class="ftbtn">كمّل من اللي وقفت عنده</button>');
        b.onclick = function () {
          groups().forEach(function (g) {
            if (g.id !== r.g) return;
            g.sections.forEach(function (s) { if (s.id === r.s && s.cards[r.i]) openCard(g, s, r.i); });
          });
        };
        v.appendChild(b);
      }
      var favs = store('fav') || {};
      var favN = Object.keys(favs).length;
      if (favN) {
        var bf = el('<button class="ftbtn">المفضلة (' + ar(favN) + ')</button>');
        bf.onclick = function () {
          screen('المفضلة', function (vv) {
            var l = el('<div class="ftlist"></div>');
            groups().forEach(function (g) {
              g.sections.forEach(function (s) {
                (s.cards || []).forEach(function (c, i) {
                  if (!isFav(favKey(g, s, i))) return;
                  l.appendChild(cardRow(c, function () { openCard(g, s, i); }));
                });
              });
            });
            vv.appendChild(l);
          });
        };
        v.appendChild(bf);
      }
    });
  }

  if (!W.__FT_FEATURES) W.__FT_FEATURES = [];
  W.__FT_FEATURES.push({ key: 'gread', title: 'مكتبة القرآن', sub: 'حوارات وأسئلة وأمثال', run: main });
})();
