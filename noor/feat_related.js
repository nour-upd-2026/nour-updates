/* كروت ليها علاقة: وأنت فاتح كارت، بيوريك كروت تانية من نفس القسم — أوفلاين. */
(function () {
  'use strict';
  var W = window;
  if (W.__NOOR_RELATED__) return;
  W.__NOOR_RELATED__ = 1;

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
        out.push({ id: k + '|' + i, k: k, i: i, q: q, a: a, sec: secNameById(SEC[i * 2]) || 'بدون قسم' });
      }
    }
    return out;
  }
  function relatedTo(card, all, max) {
    var out = [], i, c;
    for (i = 0; i < all.length && out.length < max; i++) {
      c = all[i];
      if (c.id === card.id) continue;
      if (c.sec === card.sec && card.sec !== 'بدون قسم') out.push(c);
    }
    return out;
  }

  function main() {
    screen('كروت ليها علاقة', function (v) {
      v.innerHTML = '';
      var all = allCards();
      if (!all.length) { v.appendChild(el('<div class="fthint">مفيش كروت متاحة في النسخة دي.</div>')); return; }
      var secs = {}, n = 0, k;
      for (k = 0; k < all.length; k++) if (!secs[all[k].sec]) { secs[all[k].sec] = 1; n++; }
      v.appendChild(el('<div class="ftpill">' + ar(all.length) + ' كارت في ' + ar(n) + ' قسم</div>'));
      v.appendChild(el('<div class="fthint">افتح أي كارت، وتلاقي تحته كروت تانية من نفس القسم عشان تكمّل الفكرة.</div>'));
      var b = el('<button class="ftbtn">كارت عشوائي</button>');
      b.onclick = function () { cardView(all[Math.floor(Math.random() * all.length)], all); };
      v.appendChild(b);
    });
  }

  function cardView(card, all) {
    screen('كروت ليها علاقة', function (v) {
      v.innerHTML = '';
      v.appendChild(el('<div class="fthint">' + esc(card.sec) + '</div>'));
      v.appendChild(el('<div class="ftq">' + esc(card.q) + '</div>'));
      var shown = 0;
      var box = el('<div class="ftbody-in"></div>');
      v.appendChild(box);
      var rb = el('<button class="ftbtn">اعرض الإجابة</button>');
      rb.onclick = function () {
        if (shown) return;
        shown = 1;
        box.appendChild(el('<div class="fta">' + esc(card.a) + '</div>'));
        var rel = relatedTo(card, all, 8);
        if (rel.length) {
          box.appendChild(el('<div class="fthint">كروت ليها علاقة من نفس القسم:</div>'));
          var list = el('<div class="ftlist"></div>');
          for (var j = 0; j < rel.length; j++) {
            (function (c) {
              var row = el('<div class="ftrow"><div class="ftrowt">' + esc(c.q) + '</div></div>');
              row.onclick = function () { rerun(function () { cardView(c, all); }); };
              list.appendChild(row);
            })(rel[j]);
          }
          box.appendChild(list);
        } else {
          box.appendChild(el('<div class="fthint">مفيش كروت تانية في نفس القسم.</div>'));
        }
      };
      v.appendChild(rb);
      var nb = el('<button class="ftbtn ghost">كارت تاني</button>');
      nb.onclick = function () { rerun(function () { cardView(all[Math.floor(Math.random() * all.length)], all); }); };
      v.appendChild(nb);
    });
  }

  if (!W.__FT_FEATURES) W.__FT_FEATURES = [];
  W.__FT_FEATURES.push({
    key: 'related',
    title: 'كروت ليها علاقة',
    sub: 'كمّل الفكرة من نفس القسم',
    run: main
  });
})();
