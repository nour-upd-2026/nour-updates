/* الكروت المنجّمة: نجمة على أي كارت من غير مجلد، وقايمة واحدة بكل المنجّم — أوفلاين.
   التخزين: feat.starcards */
(function () {
  'use strict';
  var W = window;
  if (W.__NOOR_STARCARDS__) return;
  W.__NOOR_STARCARDS__ = 1;

  function el(h) { var d = document.createElement('div'); d.innerHTML = String(h).trim(); return d.firstChild; }
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ar(n) { try { return Number(n).toLocaleString('ar-EG'); } catch (e) { return String(n); } }
  function jget(k, d) { try { var v = W.localStorage.getItem(k); return (v === null || v === undefined) ? d : JSON.parse(v); } catch (e) { return d; } }
  function jset(k, v) { try { W.localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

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
  function closeAll() { while (stack.length) { var ov = stack.pop(); if (ov && ov.parentNode) ov.parentNode.removeChild(ov); } }
  function rerun(fn) { closeAll(); fn(); }

  var KEY = 'feat.starcards';
  function store() {
    var s = jget(KEY, null);
    if (!s || typeof s !== 'object') s = {};
    if (!s.ids || typeof s.ids !== 'object') s.ids = {};
    return s;
  }
  function save(s) { jset(KEY, s); }
  function count() { var s = store(), n = 0, k; for (k in s.ids) if (s.ids.hasOwnProperty(k) && s.ids[k]) n++; return n; }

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
  function cardOf(k, i) {
    var b = (W.MCQ_K || {})[k];
    if (!b || !b.r || !b.r[i]) return null;
    var s = b.s || [], r = b.r[i], SEC = (W.SECTIONS || {})[k] || [];
    if (typeof r[1] !== 'number' || typeof r[2] !== 'number') return null;
    return {
      id: k + '|' + i, k: k, i: i,
      q: vref(s[r[1]]), a: vref(s[r[2]]),
      sec: secNameById(SEC[i * 2]) || 'بدون قسم'
    };
  }
  function allCards() {
    var K = W.MCQ_K || {}, out = [], ks = [], k, i;
    for (k in K) if (K.hasOwnProperty(k) && K[k] && K[k].r && K[k].r.length) ks.push(k);
    ks.sort();
    for (var ki = 0; ki < ks.length; ki++) {
      k = ks[ki];
      for (i = 0; i < (K[k].r || []).length; i++) { var c = cardOf(k, i); if (c) out.push(c); }
    }
    return out;
  }
  function starred() {
    var st = store(), out = [], id, k, i, parts, c;
    for (id in st.ids) {
      if (!st.ids.hasOwnProperty(id) || !st.ids[id]) continue;
      parts = id.split('|');
      if (parts.length !== 2) continue;
      k = parts[0]; i = parseInt(parts[1], 10);
      if (isNaN(i)) continue;
      c = cardOf(k, i);
      if (c) out.push(c);
    }
    return out;
  }
  function toggle(id) {
    var s = store();
    if (s.ids[id]) delete s.ids[id]; else s.ids[id] = 1;
    save(s);
    return !!s.ids[id];
  }

  function main() {
    screen('الكروت المنجّمة', function (v) {
      v.innerHTML = '';
      var list = starred();
      v.appendChild(el('<div class="ftpill">عندك ' + ar(list.length) + ' كارت منجّم</div>'));
      v.appendChild(el('<div class="fthint">النجمة أسرع من المجلد: ضغطة واحدة على أي كارت، وكل المنجّم بيتجمع هنا.</div>'));

      var b = el('<button class="ftbtn">اقلب كارت ونجّمه</button>');
      b.onclick = function () { browse(); };
      v.appendChild(b);

      if (!list.length) {
        v.appendChild(el('<div class="fthint">لسه مفيش كروت منجّمة. اضغط الزرار فوق، وأول كارت يعجبك علّمه بنجمة.</div>'));
        return;
      }
      var b2 = el('<button class="ftbtn">افتح أول كارت منجّم</button>');
      b2.onclick = function () { viewer(0); };
      v.appendChild(b2);

      var box = el('<div class="ftlist"></div>');
      for (var i = 0; i < list.length; i++) {
        (function (idx, c) {
          var row = el('<div class="ftrow"><div class="ftrowt">' + esc(c.q) + '</div><div class="ftrows">' + esc(c.sec) + '</div></div>');
          row.onclick = function () { viewer(idx); };
          box.appendChild(row);
        })(i, list[i]);
      }
      v.appendChild(box);
    });
  }

  function browse() {
    var ov = screen('نجّم كارت', function (v) {
      v.innerHTML = '';
      var all = allCards();
      if (!all.length) { v.appendChild(el('<div class="fthint">مفيش كروت متاحة في النسخة دي.</div>')); return; }
      var at = Math.floor(Math.random() * all.length);
      var box = el('<div class="ftbody-in"></div>');
      v.appendChild(box);
      function draw() {
        box.innerHTML = '';
        var c = all[at];
        var on = !!store().ids[c.id];
        box.appendChild(el('<div class="fthint">' + esc(c.sec) + '</div>'));
        box.appendChild(el('<div class="ftq">' + esc(c.q) + '</div>'));
        box.appendChild(el('<div class="fta">' + esc(c.a) + '</div>'));
        var st = el('<button class="ftbtn' + (on ? '' : ' ghost') + '">' + (on ? 'شيل النجمة' : 'نجّم الكارت') + '</button>');
        st.onclick = function () { toggle(c.id); draw(); };
        box.appendChild(st);
        var nx = el('<button class="ftbtn ghost">كارت تاني</button>');
        nx.onclick = function () { at = (at + 1) % all.length; draw(); };
        box.appendChild(nx);
      }
      draw();
    });
    var back = ov.querySelector('.ftback');
    if (back) back.onclick = function () { rerun(main); };
  }

  function viewer(at) {
    screen('الكروت المنجّمة', function (v) {
      v.innerHTML = '';
      var list = starred();
      if (!list.length) { v.appendChild(el('<div class="fthint">مفيش كروت منجّمة.</div>')); return; }
      if (at < 0) at = 0;
      if (at >= list.length) at = list.length - 1;
      var c = list[at];
      v.appendChild(el('<div class="ftpill">كارت ' + ar(at + 1) + ' من ' + ar(list.length) + '</div>'));
      v.appendChild(el('<div class="fthint">' + esc(c.sec) + '</div>'));
      v.appendChild(el('<div class="ftq">' + esc(c.q) + '</div>'));
      var shown = 0;
      var aBox = el('<div class="ftbody-in"></div>');
      v.appendChild(aBox);
      var rb = el('<button class="ftbtn">اعرض الإجابة</button>');
      rb.onclick = function () {
        if (shown) return;
        shown = 1;
        aBox.appendChild(el('<div class="fta">' + esc(c.a) + '</div>'));
      };
      v.appendChild(rb);
      var un = el('<button class="ftbtn ghost">شيل النجمة</button>');
      un.onclick = function () { toggle(c.id); rerun(main); };
      v.appendChild(un);
      var nx = el('<button class="ftbtn">اللي بعده</button>');
      nx.onclick = function () { rerun(function () { viewer(at + 1); }); };
      v.appendChild(nx);
    });
  }

  if (!W.__FT_FEATURES) W.__FT_FEATURES = [];
  W.__FT_FEATURES.push({
    key: 'starcards',
    title: 'الكروت المنجّمة',
    sub: 'نجمة سريعة وقايمة واحدة',
    run: main
  });
})();
