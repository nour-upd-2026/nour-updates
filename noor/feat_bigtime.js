/* الخط الزمني الشامل: قسمين — اللي ملوش تاريخ (بترتيب مؤلفه داخل عصوره) واللي له تاريخ (مرتب بالسنين).
   بحث نصي + مدى سنين + فهرس قرون. المحتوى كله من data/timeline.js زي ما وصل. */
(function () {
  'use strict';
  var W = window;
  if (W.__NOOR_BIGTIME__) return;
  W.__NOOR_BIGTIME__ = 1;

  function el(h) { var d = document.createElement('div'); d.innerHTML = String(h).trim(); return d.firstChild; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ar(n) { return String(n == null ? '' : n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }
  function num(s) {
    var m = String(s == null ? '' : s).replace(/[٠-٩]/g, function (d) { return String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)); }).replace(/[^\d]/g, '');
    return m ? Number(m) : null;
  }
  function hy(x) { return (x.h != null && x.h !== '') ? Number(x.h) : null; }
  function my(x) { return (x.m != null && x.m !== '') ? Number(x.m) : null; }
  function cent(x) { var h = hy(x); if (h != null) return { k: 'h', n: Math.floor(h / 100) + 1 }; var m = my(x); if (m != null) return { k: 'm', n: Math.floor(m / 100) + 1 }; return null; }
  function centLabel(c) { return 'القرن ' + ar(c.n) + (c.k === 'h' ? 'هـ' : 'م'); }

  var SID = 'tl_style';
  function style() {
    if (document.getElementById(SID)) return;
    var s = document.createElement('style'); s.id = SID;
    s.textContent = [
      '.tlwrap{padding:4px 2px 90px}',
      '.tlctl{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 10px}',
      '.tlctl input{flex:1;min-width:96px;padding:10px;border-radius:10px;border:1px solid rgba(255,255,255,.22);background:#0e1116;color:#e9f5ee;font-size:14px}',
      '.tlchip{padding:7px 10px;border-radius:999px;border:1px solid rgba(255,255,255,.2);background:#0e1116;color:#cfe3da;font-size:12px}',
      '.tlchip.on{background:#12351f;border-color:#2f8f52;color:#e9f5ee}',
      '.tlsec{margin:16px 0 6px;font-size:16px;font-weight:700;color:#7ee0b8;border-bottom:1px solid rgba(255,255,255,.14);padding-bottom:5px}',
      '.tlera{margin:12px 0 5px;font-size:14px;font-weight:600;color:#cfe3da}',
      '.tlcent{margin:12px 0 5px;font-size:13px;color:#8fa8a0}',
      '.tlev{display:flex;gap:8px;padding:10px 8px;border-radius:10px;border:1px solid rgba(255,255,255,.1);background:#0f161d;margin-bottom:6px;align-items:flex-start}',
      '.tlev .y{min-width:62px;text-align:center;font-size:12px;color:#9fb3ad;line-height:1.5}',
      '.tlev .b{flex:1}',
      '.tlev .ti{font-size:15px;line-height:1.5}',
      '.tlev .er{display:inline-block;margin-top:4px;font-size:11px;color:#8fa8a0;border:1px solid rgba(255,255,255,.14);border-radius:999px;padding:1px 8px}',
      '.tlev .xx{display:none;margin-top:8px;font-size:13px;line-height:1.8;color:#c8d8d2}',
      '.tlev .ss{display:none;margin-top:6px;font-size:12px;color:#8fa8a0}',
      '.tlev.open .xx,.tlev.open .ss{display:block}',
      '.tlno{font-size:13px;color:#9fb3ad;padding:10px 4px}'
    ].join('\n');
    (document.head || document.documentElement).appendChild(s);
  }

  var stack = [];
  function screen(title, build) {
    style();
    var ov = el('<div class="ftov tlov"></div>');
    var bar = el('<div class="ftbar"><button class="ftback">\u2039</button><div class="fttitle">' + esc(title) + '</div><button class="ftx">\u00D7</button></div>');
    var body = el('<div class="ftbody"></div>');
    ov.appendChild(bar); ov.appendChild(body); document.body.appendChild(ov); stack.push(ov);
    bar.querySelector('.ftback').onclick = function () { var o = stack.pop(); if (o && o.parentNode) o.parentNode.removeChild(o); };
    bar.querySelector('.ftx').onclick = function () { while (stack.length) { var o = stack.pop(); if (o && o.parentNode) o.parentNode.removeChild(o); } };
    try { build(body); } catch (e) { body.appendChild(el('<div class="fthint">حصل خطأ في الشاشة: ' + esc(e.message) + '</div>')); }
    return ov;
  }

  function main() {
    var T = W.__TL || {};
    var undated = T.undated || [];
    var dated = T.dated || [];
    var eras = W.__TL_ERAS || [];

    screen('الخط الزمني', function (body) {
      if (!undated.length && !dated.length) { body.appendChild(el('<div class="fthint">ملف الخط الزمني لسه ما وصلش.</div>')); return; }
      var wrap = el('<div class="tlwrap"></div>');
      body.appendChild(wrap);
      wrap.appendChild(el('<div class="fthint">' + ar(undated.length + dated.length) + ' حدث · ' + ar(dated.length) + ' بتاريخ مضبوط مرتب بالسنين · ' + ar(undated.length) + ' من غير تاريخ، مكانهم في عصرهم بترتيب المحتوى.</div>'));

      var ctl = el('<div class="tlctl"></div>');
      var q = el('<input type="search" placeholder="دوّر في الأحداث…">');
      var from = el('<input type="number" placeholder="من سنة (م)">');
      var to = el('<input type="number" placeholder="لـ سنة (م)">');
      ctl.appendChild(q); ctl.appendChild(from); ctl.appendChild(to);
      wrap.appendChild(ctl);
      var chips = el('<div class="tlctl"></div>');
      wrap.appendChild(chips);
      var list = el('<div></div>');
      wrap.appendChild(list);

      var state = { q: '', from: null, to: null, century: null };

      function matchText(x) {
        if (!state.q) return true;
        return ((x.t || '') + ' ' + (x.x || '') + ' ' + (x.e || '') + ' ' + (x.s || '')).toLowerCase().indexOf(state.q) >= 0;
      }
      function matchDate(x) {
        if (state.century) { var c = cent(x); if (!c || c.k !== state.century.k || c.n !== state.century.n) return false; }
        var m = my(x);
        if (state.from != null || state.to != null) {
          if (m == null) return false;
          if (state.from != null && m < state.from) return false;
          if (state.to != null && m > state.to) return false;
        }
        return true;
      }
      function dateFilterOn() { return state.from != null || state.to != null || state.century != null; }

      function row(x, showEra) {
        var r = el('<div class="tlev"></div>');
        var h = hy(x), m = my(x);
        var yl = (h != null && m != null) ? (ar(h) + 'هـ<br>' + ar(m) + 'م') : (h != null ? ar(h) + 'هـ' : (m != null ? ar(m) + 'م' : 'بدون<br>تاريخ'));
        r.appendChild(el('<div class="y">' + yl + '</div>'));
        var b = el('<div class="b"><div class="ti">' + esc(x.t) + '</div>'
          + (showEra && x.e ? '<div class="er">' + esc(x.e) + '</div>' : '')
          + '<div class="xx">' + esc(x.x) + '</div>'
          + (x.s ? '<div class="ss">' + esc(x.s) + '</div>' : '') + '</div>');
        r.appendChild(b);
        r.onclick = function () { r.classList.toggle('open'); };
        return r;
      }

      function render() {
        list.innerHTML = '';
        var shownDated = 0, shownUnd = 0;

        // ١) اللي ملوش تاريخ — بيتخفي لما المستخدم يفلتر بمدى أو قرن
        if (!dateFilterOn()) {
          var undRows = 0;
          var block = el('<div></div>');
          eras.forEach(function (era) {
            var evs = undated.filter(function (x) { return x.e === era && matchText(x); });
            if (!evs.length) return;
            undRows += evs.length;
            block.appendChild(el('<div class="tlera">' + esc(era) + ' · ' + ar(evs.length) + ' حدث</div>'));
            evs.forEach(function (x) { block.appendChild(row(x, false)); });
          });
          if (undRows) {
            list.appendChild(el('<div class="tlsec">قبل التاريخ · ' + ar(undRows) + ' حدث</div>'));
            list.appendChild(block);
            shownUnd = undRows;
          }
        }

        // ٢) اللي له تاريخ — مرتب بالسنين مع فواصل القرون
        var dat = dated.filter(function (x) { return matchText(x) && matchDate(x); });
        if (dat.length) {
          list.appendChild(el('<div class="tlsec">بالسنين · ' + ar(dat.length) + ' حدث</div>'));
          var lastC = null;
          dat.forEach(function (x) {
            var c = cent(x);
            if (c && (!lastC || lastC.k !== c.k || lastC.n !== c.n)) { list.appendChild(el('<div class="tlcent">' + centLabel(c) + '</div>')); lastC = c; }
            list.appendChild(row(x, true));
            shownDated++;
          });
        }

        if (!shownUnd && !shownDated) list.appendChild(el('<div class="tlno">مفيش حدث مطابق. جرّب كلمة تانية أو وسّع المدى.</div>'));
        if (dateFilterOn() && shownDated && undated.length) list.appendChild(el('<div class="tlno">الأحداث اللي ملها تاريخ مش ظاهرة وأنت بتفلتر بمدى أو قرن.</div>'));
      }

      // فهرس القرون
      var cs = {}, order = [];
      dated.forEach(function (x) { var c = cent(x); if (!c) return; var k = c.k + c.n; if (!cs[k]) { cs[k] = c; order.push(k); } });
      order.sort(function (a, b) {
        var A = cs[a], B = cs[b];
        if (A.k !== B.k) return A.k === 'h' ? -1 : 1;
        return A.n - B.n;
      });
      var allChip = el('<button class="tlchip on">كل السنين</button>');
      allChip.onclick = function () { state.century = null; mark(allChip); render(); };
      chips.appendChild(allChip);
      order.forEach(function (k) {
        var c = cs[k];
        var b = el('<button class="tlchip">' + centLabel(c) + '</button>');
        b.onclick = function () { state.century = c; mark(b); render(); };
        chips.appendChild(b);
      });
      function mark(btn) { chips.querySelectorAll('.tlchip').forEach(function (x) { x.classList.remove('on'); }); btn.classList.add('on'); }

      var tmr = null;
      q.oninput = function () { if (tmr) clearTimeout(tmr); tmr = setTimeout(function () { state.q = String(q.value || '').trim().toLowerCase(); render(); }, 180); };
      from.oninput = function () { state.from = num(from.value); render(); };
      to.oninput = function () { state.to = num(to.value); render(); };

      render();
    });
  }

  if (!W.__FT_FEATURES) W.__FT_FEATURES = [];
  W.__FT_FEATURES.push({ key: 'bigtime', title: 'الخط الزمني الشامل', sub: 'من بداية الخلق لآخر تاريخ', run: main });
  W.__TL_OPEN = main;
})();
