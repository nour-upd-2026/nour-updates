/* دفتري: ٦ دفاتر: ملحوظات وتعليم وقاموس وآيات وأدعية ويوميات — أوفلاين. */
(function () {
  'use strict';
  var W = window;
  if (W.__NOOR_NOTEBOOK__) return;
  W.__NOOR_NOTEBOOK__ = 1;

  function el(h) { var d = document.createElement('div'); d.innerHTML = String(h).trim(); return d.firstChild; }
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ar(n) { try { return Number(n).toLocaleString('ar-EG'); } catch (e) { return String(n); } }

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
  function allCards() {
    var K = W.MCQ_K || {}, out = [], ks = [], k, i;
    for (k in K) if (K.hasOwnProperty(k) && K[k] && K[k].r && K[k].r.length) ks.push(k);
    ks.sort();
    for (var ki = 0; ki < ks.length; ki++) {
      k = ks[ki];
      var b = K[k], s = b.s || [], rows = b.r || [], SEC = (W.SECTIONS || {})[k] || [];
      for (i = 0; i < rows.length; i++) {
        var r = rows[i];
        if (!r || typeof r[1] !== 'number' || typeof r[2] !== 'number') continue;
        var q = vref(s[r[1]]), a = vref(s[r[2]]);
        if (!q || !a) continue;
        out.push({ id: k + '|' + i, q: q, a: a, sec: secNameById(SEC[i * 2]) || 'بدون قسم' });
      }
    }
    return out;
  }
  var TASH = /[\u064B-\u0652\u0670\u0640]/g;
  function norm(t) {
    t = String(t === undefined || t === null ? '' : t).replace(TASH, '');
    t = t.replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي');
    return t;
  }

  function jget(k, d) { try { var v = W.localStorage.getItem(k); return (v === null || v === undefined) ? d : JSON.parse(v); } catch (e) { return d; } }
  function jset(k, v) { try { W.localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  var KEY = 'feat.notebook';
  var TABS = [
    { id: 'note', name: 'ملحوظاتي' },
    { id: 'talim', name: 'تعليمي' },
    { id: 'qamoos', name: 'قاموسي' },
    { id: 'ayat', name: 'آياتي' },
    { id: 'adeya', name: 'أدعيتي' },
    { id: 'yawmiyat', name: 'يومياتي' }
  ];
  function state() {
    var s = jget(KEY, null);
    if (!s || typeof s !== 'object') s = {};
    if (!s.t || typeof s.t !== 'object') s.t = {};
    return s;
  }
  function save(s) { jset(KEY, s); }
  function list(id) {
    var s = state();
    return (s.t[id] && s.t[id].length) ? s.t[id] : [];
  }
  function add(id, text) {
    var s = state();
    if (!s.t[id]) s.t[id] = [];
    s.t[id].unshift({ t: text, d: Date.now() });
    save(s);
  }
  function main() {
    screen('دفتري', function (v) {
      v.innerHTML = '';
      var box = el('<div class="ftlist"></div>');
      for (var i = 0; i < TABS.length; i++) {
        (function (tab) {
          var n = list(tab.id).length;
          var row = el('<div class="ftrow"><div class="ftrowt">' + esc(tab.name) + '</div><div class="ftrows">' + ar(n) + ' مدخل</div></div>');
          row.onclick = function () { open(tab); };
          box.appendChild(row);
        })(TABS[i]);
      }
      v.appendChild(box);
    });
  }
  function open(tab) {
    screen('دفتري', function (v) {
      v.innerHTML = '';
      var items = list(tab.id);
      v.appendChild(el('<div class="ftpill">' + esc(tab.name) + ' — ' + ar(items.length) + ' مدخل</div>'));
      var inp = el('<input class="ftin" type="text" placeholder="اكتب هنا" />');
      v.appendChild(inp);
      var b = el('<button class="ftbtn">ضيف</button>');
      b.onclick = function () {
        var t = String(inp.value || '').trim();
        if (!t) return;
        add(tab.id, t);
        rerun(function () { open(tab); });
      };
      v.appendChild(b);
      var box = el('<div class="ftlist"></div>');
      for (var i = 0; i < items.length && i < 50; i++) {
        box.appendChild(el('<div class="ftrow"><div class="ftrowt">' + esc(items[i].t) + '</div></div>'));
      }
      if (!items.length) box.appendChild(el('<div class="fthint">لسه فاضي. اكتب أول مدخل فوق.</div>'));
      v.appendChild(box);
    });
  }

  if (!W.__FT_FEATURES) W.__FT_FEATURES = [];
  W.__FT_FEATURES.push({ key: 'notebook', title: 'دفتري', sub: 'دفاتر محفوظة', run: main });
})();
