/* feat_mutashabihpage.js — تلوين المتشابهات جوه صفحة المصحف.
   ملف مستقل: مابيلمسش feat.js ولا app.js. بيتسجل في FEATURES بعد ما feat.js يجهز.
   البيانات من data/mutashabihat.js (MUT_ALL): مجموعات المتشابهات، فهرس الآيات، وضوابط التمييز.
   النص من data/quran_text.js بالرسم العثماني، والصفحات من data/mushaf_pages.js.
   التخزين: feat.mutashabihpage.* */
(function () {
  'use strict';
  var W = window;
  if (W.__FT_MUTPAGE__) return;
  W.__FT_MUTPAGE__ = 1;

  var ARD = '٠١٢٣٤٥٦٧٨٩';
  function ad(s) { return String(s).replace(/[0-9]/g, function (c) { return ARD.charAt(+c); }); }
  function ar(n) { try { return Number(n).toLocaleString('ar-EG'); } catch (e) { return String(n); } }
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function mk(h) { var d = document.createElement('div'); d.innerHTML = String(h).trim(); return d.firstChild; }
  function jget(k, d) { try { var v = W.localStorage.getItem('feat.' + k); return (v === null || v === undefined) ? d : JSON.parse(v); } catch (e) { return d; } }
  function jset(k, v) { try { W.localStorage.setItem('feat.' + k, JSON.stringify(v)); } catch (e) {} }

  var COLORS = ['#4dd0e1', '#ffd54a', '#f06292', '#7ee0b8', '#ba68c8', '#ffb74d', '#64b5f6', '#aed581'];

  function nz(s) {
    return String(s || '').replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '')
      .replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627').replace(/\u0649/g, '\u064A')
      .replace(/\u0629/g, '\u0647').replace(/\u0624/g, '\u0648').replace(/[\u0626\u0621]/g, '')
      .replace(/\s+/g, ' ').trim();
  }
  function suraMap() {
    var m = {}, names = W.SURA_NAMES || [];
    for (var i = 0; i < names.length; i++) m[nz(names[i])] = i + 1;
    return m;
  }
  function stripUrl(t) {
    return String(t || '').split('\n').filter(function (ln) {
      if (/https?:\/\//.test(ln)) return false;
      if (/^\s*(شرح مرئي|رابط|فيديو)\s*:?\s*$/.test(ln)) return false;
      return true;
    }).join('\n').replace(/\n{3,}/g, '\n\n').replace(/\s+$/, '');
  }

  /* ---------- بناء الفهارس من ملف المتشابهات ---------- */
  var IDX = null;
  function buildIndex() {
    if (IDX) return IDX;
    var D = W.MUT_ALL;
    if (!D || !D.sections) return null;
    var secs = D.sections, NM = suraMap();
    var groups = secs[0] ? secs[0].cards || [] : [];
    var diffs = secs[1] ? secs[1].cards || [] : [];
    var index = secs[2] ? secs[2].cards || [] : [];
    var gCard = {}, i, m;
    for (i = 0; i < groups.length; i++) {
      m = /المجموعة\s*([0-9]+)/.exec(String(groups[i].b || ''));
      if (m) gCard[m[1]] = i;
    }
    var ayaMap = {}, total = 0;
    for (i = 0; i < index.length; i++) {
      var f = String(index[i].f || '').trim(), mm = /^(.+?)\s+([0-9]+)$/.exec(f);
      if (!mm) continue;
      var s = NM[nz(mm[1])];
      if (!s) continue;
      var gids = [], g = String(index[i].b || '').replace(/^المجموعات\s*:\s*/, '').split(/[،,]/);
      for (var k = 0; k < g.length; k++) {
        var v = parseInt(g[k].replace(/[^0-9]/g, ''), 10);
        if (v) gids.push(v);
      }
      if (!gids.length) continue;
      ayaMap[s + ':' + parseInt(mm[2], 10)] = gids;
      total++;
    }
    IDX = { groups: groups, diffs: diffs, gCard: gCard, ayaMap: ayaMap, ayatWithGroups: total, nm: NM };
    return IDX;
  }
  function groupInfo(gid) {
    var I = buildIndex();
    if (!I) return null;
    var ci = I.gCard[String(gid)];
    if (ci === undefined) return null;
    var c = I.groups[ci], b = String(c.b || '');
    var locs = [], m = /المواضع\s*:\s*([^\n]+)/.exec(b);
    if (m) {
      var parts = m[1].split('·');
      for (var i = 0; i < parts.length; i++) {
        var mm = /^(.+?)\s+([0-9]+)$/.exec(parts[i].trim());
        if (!mm) continue;
        var s = I.nm[nz(mm[1])];
        if (s) locs.push([s, parseInt(mm[2], 10)]);
      }
    }
    var ph = /اللفظ المشترك\s*:\s*«([^»]+)»/.exec(b);
    var diff = '';
    if (I.diffs[ci]) {
      diff = stripUrl(String(I.diffs[ci].b || ''));
    }
    return { id: gid, f: String(c.f || ''), locs: locs, phrase: ph ? ph[1] : '', diff: diff, text: stripUrl(b) };
  }

  /* ---------- صفحات المصحف ---------- */
  function pages() { return W.MUSHAF_PAGES || []; }
  function ayaText(s, a) {
    var Q = W.QTEXT;
    if (!Q || !Q.s || !Q.s[s - 1]) return '';
    return Q.s[s - 1][a - 1] || '';
  }
  function suraName(n) { return (W.SURA_NAMES && W.SURA_NAMES[n - 1]) || ('سورة ' + ar(n)); }
  function pageAyat(pg) {
    var out = [], ns = pg.n || [pg.s], i, a, s;
    for (i = 0; i < ns.length; i++) {
      s = ns[i];
      var start = (s === pg.s) ? pg.a : 1;
      var end = (s === pg.es) ? pg.ea : 9999;
      var Q = W.QTEXT, count = (Q && Q.s && Q.s[s - 1]) ? Q.s[s - 1].length : 0;
      if (end > count) end = count;
      for (a = start; a <= end; a++) out.push([s, a]);
    }
    return out;
  }
  function pageOf(s, a) {
    var P = pages(), i, k;
    for (i = 0; i < P.length; i++) {
      var pg = P[i], ns = pg.n || [pg.s];
      for (k = 0; k < ns.length; k++) {
        var sx = ns[k];
        var start = (sx === pg.s) ? pg.a : 1;
        var end = (sx === pg.es) ? pg.ea : 9999;
        if (sx === s && a >= start && a <= end) return pg.p;
      }
    }
    return 0;
  }

  /* ---------- الشاشة ---------- */
  function shell(title, rootFn) {
    var ov = mk('<div class="ftov"></div>');
    var bar = mk('<div class="ftbar"><button class="ftback" aria-label="رجوع">\u2039</button><div class="fttitle">' + esc(title) + '</div><button class="ftx" aria-label="قفل">\u00D7</button></div>');
    var body = mk('<div class="ftbody"></div>');
    ov.appendChild(bar); ov.appendChild(body);
    document.body.appendChild(ov);
    var stack = [], cur = null;
    function draw(fn, t, push) {
      if (push !== false && cur) stack.push(cur);
      cur = { fn: fn, t: t };
      bar.querySelector('.fttitle').textContent = t;
      body.innerHTML = '';
      try { fn(body); } catch (e) { body.appendChild(mk('<div class="fthint">حصل خطأ في الشاشة: ' + esc(e.message) + '</div>')); }
      body.scrollTop = 0;
    }
    bar.querySelector('.ftback').onclick = function () {
      if (stack.length) { var p = stack.pop(); draw(p.fn, p.t, false); }
      else if (ov.parentNode) ov.parentNode.removeChild(ov);
    };
    bar.querySelector('.ftx').onclick = function () { if (ov.parentNode) ov.parentNode.removeChild(ov); };
    draw(rootFn, title, false);
    return { go: draw, ov: ov, body: body };
  }

  function run() {
    var cfg = jget('mutashabihpage.cfg', { page: 1 }) || { page: 1 };
    if (!cfg.page || cfg.page < 1) cfg.page = 1;
    var idx = cfg.page - 1;
    var api = shell('تلوين المتشابهات في المصحف', root);

    function root(v) {
      v.innerHTML = '';
      var P = pages(), I = buildIndex();
      if (!P.length) { v.appendChild(mk('<div class="fthint">ملف صفحات المصحف مش متحمّل في النسخة دي.</div>')); return; }
      if (!I) { v.appendChild(mk('<div class="fthint">ملف المتشابهات مش متحمّل في النسخة دي.</div>')); return; }
      if (idx > P.length - 1) idx = P.length - 1;

      var nav = mk('<div style="display:flex;gap:6px;align-items:center;margin:0 0 8px;flex-wrap:wrap"></div>');
      var prev = mk('<button class="ftbtn ghost">\u2039 السابقة</button>');
      var next = mk('<button class="ftbtn ghost">التالية \u203A</button>');
      var inp = mk('<input type="number" min="1" max="' + P.length + '" value="' + P[idx].p + '" style="width:64px;text-align:center;padding:7px;border-radius:10px;border:1px solid #25d08c;background:#0f1a15;color:#7ee0b8">');
      var go = mk('<button class="ftbtn">افتح</button>');
      nav.appendChild(prev); nav.appendChild(inp); nav.appendChild(go); nav.appendChild(next);
      v.appendChild(nav);

      var pg = P[idx];
      cfg.page = pg.p; jset('mutashabihpage.cfg', cfg);
      v.appendChild(mk('<div class="ftpill">صفحة ' + ar(pg.p) + ' من ' + ar(P.length) + ' \u00B7 ' + esc(suraName(pg.s)) + ' ' + ar(pg.a) + ' \u2192 ' + esc(suraName(pg.es)) + ' ' + ar(pg.ea) + '</div>'));

      var box = mk('<div class="ftcard" style="font-size:21px;line-height:2.3;text-align:right"></div>');
      var html = '', colored = 0, i;
      var list = pageAyat(pg);
      var lastSura = 0;
      for (i = 0; i < list.length; i++) {
        var s = list[i][0], a = list[i][1];
        if (s !== lastSura) { html += '<div class="ftsec" style="text-align:center;font-size:15px;margin:10px 0 6px">سورة ' + esc(suraName(s)) + '</div>'; lastSura = s; }
        var gids = I.ayaMap[s + ':' + a];
        var t = ayaText(s, a);
        if (gids && gids.length) {
          colored++;
          var col = COLORS[gids[0] % COLORS.length];
          html += '<span class="mwaya" data-s="' + s + '" data-a="' + a + '" style="cursor:pointer;background:' + col + '22;border-bottom:2px solid ' + col + ';border-radius:6px;padding:1px 3px">' + esc(t) +
            ' <span style="font-size:13px;color:' + col + '">\uFD3F' + ar(a) + '\uFD3E \u00B7 ' + ar(gids.length) + '</span></span> ';
        } else {
          html += '<span>' + esc(t) + ' <span style="color:#25d08c;font-size:14px">\uFD3F' + ar(a) + '\uFD3E</span></span> ';
        }
      }
      box.innerHTML = html;
      v.appendChild(box);

      var links = box.querySelectorAll('.mwaya');
      for (i = 0; i < links.length; i++) {
        (function (el) {
          el.onclick = function () {
            var s2 = parseInt(el.getAttribute('data-s'), 10), a2 = parseInt(el.getAttribute('data-a'), 10);
            api.go(function (b) { ayaScreen(b, s2, a2); }, suraName(s2) + ' ' + ar(a2));
          };
        })(links[i]);
      }

      v.appendChild(mk('<div class="fthint">الآيات الملوّنة ليها متشابهات في مواضع تانية. دوس على أي آية تشوف المواضع والفرق بينها.</div>'));
      v.appendChild(mk('<div class="ftpill">' + ar(colored) + ' آية ملوّنة في الصفحة \u00B7 ' + ar(I.ayatWithGroups) + ' آية عندها متشابهات في المصحف كله</div>'));

      var tools = mk('<div style="display:flex;gap:6px;flex-wrap:wrap"></div>');
      var b1 = mk('<button class="ftbtn ghost">أكبر المجموعات</button>');
      b1.onclick = function () { api.go(bigGroupsScreen, 'أكبر المجموعات'); };
      tools.appendChild(b1);
      var b2 = mk('<button class="ftbtn ghost">دوّر بسورة</button>');
      b2.onclick = function () { api.go(suraScreen, 'آيات بسورة'); };
      tools.appendChild(b2);
      v.appendChild(tools);

      prev.onclick = function () { if (idx > 0) { idx--; api.go(root, 'تلوين المتشابهات في المصحف'); } };
      next.onclick = function () { if (idx < P.length - 1) { idx++; api.go(root, 'تلوين المتشابهات في المصحف'); } };
      go.onclick = function () {
        var n2 = parseInt(inp.value, 10);
        if (n2 >= 1 && n2 <= P.length) { idx = n2 - 1; api.go(root, 'تلوين المتشابهات في المصحف'); }
      };
    }

    function ayaScreen(b, s, a) {
      b.innerHTML = '';
      var I = buildIndex();
      var gids = (I && I.ayaMap[s + ':' + a]) || [];
      b.appendChild(mk('<div class="ftcard"><div class="ftq">' + esc(suraName(s)) + ' \u2014 الآية ' + ar(a) + '</div><div class="fta" style="font-size:20px">' + esc(ayaText(s, a)) + '</div></div>'));
      if (!gids.length) { b.appendChild(mk('<div class="fthint">الآية دي مش داخلة في مجموعة متشابهات في الملف.</div>')); return; }
      for (var i = 0; i < gids.length; i++) {
        var g = groupInfo(gids[i]);
        if (!g) continue;
        var col = COLORS[gids[i] % COLORS.length];
        var html = '<div class="ftcard"><div style="font-size:13px;color:' + col + ';font-weight:700">المجموعة ' + ar(g.id) + '</div>';
        if (g.phrase) html += '<div class="ftq" style="font-size:17px;margin-top:6px">' + esc(g.phrase) + '</div>';
        html += '<div class="ftsec">' + ar(g.locs.length) + ' موضع</div></div>';
        b.appendChild(mk(html));
        var chips = mk('<div style="display:flex;gap:6px;flex-wrap:wrap;margin:-4px 0 10px"></div>');
        for (var k = 0; k < g.locs.length; k++) {
          (function (loc) {
            var isHere = (loc[0] === s && loc[1] === a);
            var c = mk('<button class="ftbtn' + (isHere ? '' : ' ghost') + '" data-loc="' + loc[0] + ':' + loc[1] + '" style="font-size:13px;padding:8px 10px">' + esc(suraName(loc[0])) + ' ' + ar(loc[1]) + '</button>');
            c.onclick = function () {
              var p = pageOf(loc[0], loc[1]);
              if (p) { idx = p - 1; api.go(root, 'تلوين المتشابهات في المصحف'); }
            };
            chips.appendChild(c);
          })(g.locs[k]);
        }
        b.appendChild(chips);
        if (g.diff) {
          var det = mk('<button class="ftbtn ghost">الفرق بين المواضع</button>');
          (function (gg) {
            det.onclick = function () {
              api.go(function (bb) {
                bb.appendChild(mk('<div class="ftpill">المجموعة ' + ar(gg.id) + '</div>'));
                bb.appendChild(mk('<div class="ftcard"><div style="font-size:15px;line-height:2;white-space:pre-wrap">' + esc(gg.diff) + '</div></div>'));
              }, 'الفرق بين المواضع');
            };
          })(g);
          b.appendChild(det);
        }
      }
    }

    function bigGroupsScreen(b) {
      b.innerHTML = '';
      var I = buildIndex();
      if (!I) { b.appendChild(mk('<div class="fthint">ملف المتشابهات مش متحمّل.</div>')); return; }
      b.appendChild(mk('<div class="fthint">أكبر ٣٠ مجموعة بعدد المواضع. دوس على أي مجموعة تفتح مواضعها.</div>'));
      var arr = [], i;
      for (var key in I.gCard) {
        var g = groupInfo(key);
        if (g && g.locs.length > 1) arr.push(g);
      }
      arr.sort(function (x, y) { return y.locs.length - x.locs.length; });
      for (i = 0; i < Math.min(30, arr.length); i++) {
        (function (g) {
          var row = mk('<div role="button" tabindex="0" class="ftrow" data-g="' + g.id + '"><span class="t">المجموعة ' + ar(g.id) + '<div style="font-size:12px;opacity:.7;margin-top:4px">' + esc(g.phrase.slice(0, 50)) + '</div></span><span class="c">' + ar(g.locs.length) + ' موضع</span></div>');
          row.onclick = function () {
            api.go(function (bb) {
              bb.appendChild(mk('<div class="ftpill">المجموعة ' + ar(g.id) + '</div>'));
              if (g.phrase) bb.appendChild(mk('<div class="ftcard"><div class="ftq">' + esc(g.phrase) + '</div><div class="ftsec">' + ar(g.locs.length) + ' موضع</div></div>'));
              var chips = mk('<div style="display:flex;gap:6px;flex-wrap:wrap"></div>');
              for (var k = 0; k < g.locs.length; k++) {
                (function (loc) {
                  var c = mk('<button class="ftbtn ghost" style="font-size:13px;padding:8px 10px">' + esc(suraName(loc[0])) + ' ' + ar(loc[1]) + '</button>');
                  c.onclick = function () {
                    var p = pageOf(loc[0], loc[1]);
                    if (p) { idx = p - 1; api.go(root, 'تلوين المتشابهات في المصحف'); }
                  };
                  chips.appendChild(c);
                })(g.locs[k]);
              }
              bb.appendChild(chips);
              if (g.diff) bb.appendChild(mk('<div class="ftcard" style="margin-top:10px"><div style="font-size:14px;line-height:2;white-space:pre-wrap">' + esc(g.diff) + '</div></div>'));
            }, 'المجموعة ' + ar(g.id));
          };
          row.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } };
          b.appendChild(row);
        })(arr[i]);
      }
      if (!arr.length) b.appendChild(mk('<div class="fthint">مفيش مجموعات بمواضع متعددة.</div>'));
    }

    function suraScreen(b) {
      b.innerHTML = '';
      var I = buildIndex();
      if (!I) { b.appendChild(mk('<div class="fthint">ملف المتشابهات مش متحمّل.</div>')); return; }
      b.appendChild(mk('<div class="fthint">اكتب رقم السورة (١ إلى ١١٤) تشوف الآيات اللي عندها متشابهات فيها.</div>'));
      var inp = mk('<input type="number" min="1" max="114" placeholder="رقم السورة" style="width:120px;padding:9px;border-radius:10px;border:1px solid #25d08c;background:#0f1a15;color:#7ee0b8;text-align:center">');
      var btn = mk('<button class="ftbtn">اعرض</button>');
      var out = mk('<div style="margin-top:10px"></div>');
      b.appendChild(inp); b.appendChild(btn); b.appendChild(out);
      btn.onclick = function () {
        out.innerHTML = '';
        var s = parseInt(inp.value, 10);
        if (!(s >= 1 && s <= 114)) { out.appendChild(mk('<div class="fthint">رقم سورة من ١ إلى ١١٤.</div>')); return; }
        var rows = [], key;
        for (key in I.ayaMap) {
          var parts = key.split(':');
          if (parseInt(parts[0], 10) === s) rows.push([parseInt(parts[1], 10), I.ayaMap[key]]);
        }
        rows.sort(function (x, y) { return x[0] - y[0]; });
        out.appendChild(mk('<div class="ftpill">' + esc(suraName(s)) + ' \u00B7 ' + ar(rows.length) + ' آية</div>'));
        if (!rows.length) { out.appendChild(mk('<div class="fthint">مفيش آيات مسجّلة في مجموعات المتشابهات للسورة دي.</div>')); return; }
        for (var i = 0; i < rows.length; i++) {
          (function (r) {
            var row = mk('<div role="button" tabindex="0" class="ftrow"><span class="t" style="font-size:16px">' + ar(r[0]) + '. ' + esc(ayaText(s, r[0]).slice(0, 46)) + '\u2026</span><span class="c">' + ar(r[1].length) + ' مجموعة</span></div>');
            row.onclick = function () { api.go(function (bb) { ayaScreen(bb, s, r[0]); }, suraName(s) + ' ' + ar(r[0])); };
            row.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } };
            out.appendChild(row);
          })(rows[i]);
        }
      };
    }
  }

  /* ---------- التسجيل ---------- */
  function addTiles() {
    try {
      var g = document.getElementById('ftgrid');
      if (!g) return;
      if (g.querySelector('[data-ft="mutashabihpage"]')) return;
      var t = mk('<div role="button" tabindex="0" class="tile" data-ft="mutashabihpage">تلوين المتشابهات في المصحف<small>الآيات المتشابهة ملوّنة جوه الصفحة</small></div>');
      t.onclick = function () { try { W.__FT_OPEN('mutashabihpage'); } catch (e) {} };
      t.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } };
      g.appendChild(t);
    } catch (e) {}
  }
  function reg() {
    var F = W.__FT_FEATURES;
    if (!F || !F.push || W.__FT_MUTPAGE_REG) return;
    W.__FT_MUTPAGE_REG = 1;
    F.push({ key: 'mutashabihpage', title: 'تلوين المتشابهات في المصحف', sub: 'الآيات المتشابهة ملوّنة جوه الصفحة', run: run });
    try { if (W.__FT_ALL) W.__FT_ALL = F.slice(); } catch (e) {}
    addTiles();
  }
  if (W.__FT_FEATURES) reg();
  else {
    document.addEventListener('DOMContentLoaded', reg);
    W.addEventListener('load', reg);
  }
})();
