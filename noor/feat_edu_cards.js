/* feat_edu_cards.js — عرض بطاقات نور الإيمان (١٨٠ بطاقة: تفسير/حديث/أخلاق) من data/edu_cards.js.
   ملف مستقل: بيسجّل نفسه في __FT_FEATURES، ما بيعدّلش أي ملف موجود. التخزين: feat.educards */
(function (W) {
  'use strict';
  if (W.__EDU_CARDS_UI__) return;
  W.__EDU_CARDS_UI__ = 1;

  var AR = '٠١٢٣٤٥٦٧٨٩';
  function ar(n) { return String(n === undefined || n === null ? '' : n).replace(/[0-9]/g, function (d) { return AR.charAt(+d); }); }
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function el(h) { var d = document.createElement('div'); d.innerHTML = String(h).trim(); return d.firstChild; }
  function jget(k, d) { try { var v = W.localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }
  function jset(k, v) { try { W.localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  var LABEL = { tafsir: 'تفسير', hadith: 'حديث', akhlaq: 'أخلاق' };
  function groups() {
    var E = W.EDU_CARDS || {}, out = [];
    ['tafsir', 'hadith', 'akhlaq'].forEach(function (k) { if (E[k] && E[k].length) out.push([k, LABEL[k], E[k]]); });
    return out;
  }
  /* بنك البطاقات الجديد (cards_40): ٨ أقسام بمصطلحاتها، كل بطاقة سؤال وجواب */
  function bankGroups() {
    var K = (W.MCQ_K || {})['cards_40'], SEC = (W.SECTIONS || {})['cards_40'];
    var M = (W.SECMETA && W.SECMETA.k) || [];
    if (!K || !K.r || !SEC) return [];
    var by = {}, order = [];
    K.r.forEach(function (r, i) {
      var sid = SEC[i * 2], sub = SEC[i * 2 + 1];
      var meta = null;
      for (var j = 0; j < M.length; j++) { if (M[j][0] === sid) { meta = M[j]; break; } }
      var label = meta ? meta[1] : ('قسم ' + sid);
      if (!by[label]) { by[label] = []; order.push(label); }
      by[label].push({ id: 'b' + i, field: 'bank', title: String(K.s[r[1]] || ''), body: String(K.s[r[2]] || ''), source: label });
    });
    return order.map(function (l) { return ['bank:' + l, l, by[l]]; });
  }
  function allCards() {
    var out = [];
    groups().concat(bankGroups()).forEach(function (g) { g[2].forEach(function (c) { out.push({ field: g[0], label: g[1], card: c }); }); });
    return out;
  }
  function injectCss() {
    if (document.getElementById('educ-css')) return;
    var s = document.createElement('style'); s.id = 'educ-css';
    s.textContent = '.educ-ov{position:fixed;inset:0;z-index:9600;display:flex;flex-direction:column;background:linear-gradient(180deg,var(--bg2,#0c1512),var(--bg,#070c0a));color:var(--txt,#eef6f1);font-family:inherit;direction:rtl}'
      + '.educ-head{display:flex;align-items:center;gap:10px;padding:12px 14px;border-bottom:1px solid var(--line,#22352c)}'
      + '.educ-back,.educ-x{width:40px;height:40px;flex:0 0 40px;border:1px solid var(--line,#22352c);border-radius:13px;background:rgba(255,255,255,.06);color:inherit;font:inherit;font-size:22px}'
      + '.educ-title{flex:1;font-weight:800;font-size:17px}'
      + '.educ-main{flex:1;overflow:auto;padding:14px;max-width:760px;margin:0 auto;width:100%;box-sizing:border-box}'
      + '.educ-chips{display:flex;gap:8px;overflow-x:auto;padding:0 0 12px}'
      + '.educ-chip{flex:0 0 auto;border:1px solid var(--line,#22352c);background:rgba(255,255,255,.05);color:inherit;font:inherit;font-size:14px;padding:8px 14px;border-radius:999px}'
      + '.educ-chip.on{background:var(--acc,#25d08c);color:#04140e;font-weight:800;border-color:transparent}'
      + '.educ-card{background:var(--card,#121e19);border:1px solid var(--line,#22352c);border-radius:16px;padding:14px;margin:0 0 10px;line-height:1.9}'
      + '.educ-card h4{margin:0 0 6px;font-size:16px}'
      + '.educ-card p{margin:0 0 8px;font-size:15.5px}'
      + '.educ-src{font-size:12.5px;color:var(--muted,#93aa9f);border-top:1px dashed var(--line,#22352c);padding-top:8px}'
      + '.educ-tag{display:inline-block;font-size:12px;border-radius:999px;padding:2px 9px;margin-inline-end:6px;background:rgba(37,208,140,.14);border:1px solid rgba(37,208,140,.3)}'
      + '.educ-hint{color:var(--muted,#93aa9f);font-size:13.5px;text-align:center;padding:10px}';
    document.head.appendChild(s);
  }
  var stack = [];
  function screen(title, build) {
    injectCss();
    var ov = el('<div class="educ-ov"></div>');
    var bar = el('<div class="educ-head"><button class="educ-back" aria-label="رجوع">\u2039</button><div class="educ-title">' + esc(title) + '</div><button class="educ-x" aria-label="قفل">\u00D7</button></div>');
    var main = el('<div class="educ-main"></div>');
    ov.appendChild(bar); ov.appendChild(main);
    document.body.appendChild(ov);
    stack.push(ov);
    function close() { var i = stack.indexOf(ov); if (i >= 0) stack.splice(i, 1); if (ov.parentNode) ov.parentNode.removeChild(ov); }
    bar.querySelector('.educ-back').onclick = close;
    bar.querySelector('.educ-x').onclick = function () { while (stack.length) { var o = stack.pop(); if (o.parentNode) o.parentNode.removeChild(o); } };
    try { build(main, close); } catch (e) { main.appendChild(el('<div class="educ-card">حصل خطأ في الشاشة: ' + esc(e.message) + '</div>')); }
    return ov;
  }
  function cardHTML(item) {
    var c = item.card;
    return '<div class="educ-card"><h4><span class="educ-tag">' + esc(item.label) + '</span>' + esc(c.title) + '</h4>'
      + '<p>' + esc(c.body) + '</p>'
      + (c.source ? '<div class="educ-src">المصدر: ' + esc(c.source) + '</div>' : '')
      + '</div>';
  }
  function openIndex(startField) {
    screen('بطاقات نور الإيمان', function (main, close) {
      var sel = startField || 'all';
      var chips = el('<div class="educ-chips"></div>');
      var list = el('<div></div>');
      var counter = el('<div class="educ-hint"></div>');
      main.appendChild(chips); main.appendChild(counter); main.appendChild(list);
      function draw() {
        chips.innerHTML = '';
        var sets = [['all', 'الكل', allCards().length]].concat(groups().concat(bankGroups()).map(function (g) { return [g[0], g[1], g[2].length]; }));
        sets.forEach(function (s) {
          var b = el('<button class="educ-chip' + (sel === s[0] ? ' on' : '') + '">' + esc(s[1]) + ' · ' + ar(s[2]) + '</button>');
          b.onclick = function () { sel = s[0]; draw(); };
          chips.appendChild(b);
        });
        var items = allCards().filter(function (x) { return sel === 'all' || x.field === sel; });
        counter.textContent = ar(items.length) + ' بطاقة';
        list.innerHTML = '';
        items.forEach(function (it) { list.appendChild(el(cardHTML(it))); });
        var last = jget('feat.educards', null);
        if (last && last.id) {
          var open = allCards().filter(function (x) { return x.card.id === last.id; })[0];
          if (open) main.insertBefore(el('<div class="educ-hint">آخر بطاقة وقفت عندها: ' + esc(open.card.title) + '</div>'), counter);
        }
      }
      list.addEventListener('click', function (e) {
        var card = e.target.closest ? e.target.closest('.educ-card') : null;
        if (!card) return;
        var t = card.querySelector('h4');
        jset('feat.educards', { id: (t ? t.textContent : '').slice(0, 40) });
      });
      draw();
    });
  }
  function reg() {
    var arr = W.__FT_FEATURES;
    if (!arr) return false;
    if (!arr.some(function (f) { return f.key === 'educards'; })) {
      arr.push({ key: 'educards', title: 'بطاقات نور الإيمان', sub: ar(allCards().length) + ' بطاقة بمصادرها', run: function () { openIndex('all'); } });
    }
    return true;
  }
  if (!reg()) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', reg);
    var tries = 0, t = setInterval(function () { if (reg() || ++tries > 200) clearInterval(t); }, 50);
  }
})(window);
