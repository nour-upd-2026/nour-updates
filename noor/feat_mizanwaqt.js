/* ميزان وقتي: تقول عندك كام دقيقة في اليوم، ويقسمها على أقسامك ويقول كل قسم ياخد كام كارت — أوفلاين.
   التخزين: feat.mizanwaqt */
(function () {
  'use strict';
  var W = window;
  if (W.__NOOR_MIZANWAQT__) return;
  W.__NOOR_MIZANWAQT__ = 1;

  function el(h) { var d = document.createElement('div'); d.innerHTML = String(h).trim(); return d.firstChild; }
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ar(n) { try { return Number(n).toLocaleString('ar-EG', { maximumFractionDigits: 1 }); } catch (e) { return String(n); } }
  function jget(k, d) { try { var v = W.localStorage.getItem(k); return (v === null || v === undefined) ? d : JSON.parse(v); } catch (e) { return d; } }
  function jset(k, v) { try { W.localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function num(x) { var n = parseInt(String(x).replace(/[^\d]/g, ''), 10); return isFinite(n) ? n : 0; }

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
  function closeAll() { while (stack.length) closeTop(); }
  function rerun(fn) { closeAll(); fn(); }

  var KEY = 'feat.mizanwaqt';
  var SEC_PER_CARD = 35; /* متوسط قراءة كارت بالثواني */
  function cfg() {
    var c = jget(KEY, null);
    if (!c || typeof c !== 'object') c = {};
    if (!c.min || c.min < 5) c.min = 30;
    if (!c.w || typeof c.w !== 'object') c.w = {};
    return c;
  }
  function save(c) { jset(KEY, c); }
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

  function secName(k, i) {
    var c = cardAt(k, i);
    return c ? c.secName : '';
  }
  function bankOf(k) {
    var b = (W.MCQ_K || {})[k];
    if (!b || !b.r || !b.r.length) return null;
    return { kind: 'r', n: b.r.length };
  }
  function chosen(c) {
    var out = [], k, meta = (W.SECMETA || {}).k || [], i;
    for (i = 0; i < meta.length; i++) {
      k = meta[i][0];
      if ((c.w[k] || 0) > 0 && bankOf(k)) out.push({ k: k, name: meta[i][1], w: c.w[k] });
    }
    return out;
  }
  function plan(c) {
    var list = chosen(c), totalW = 0, i;
    for (i = 0; i < list.length; i++) totalW += list[i].w;
    if (!totalW) return [];
    for (i = 0; i < list.length; i++) {
      list[i].min = Math.max(1, Math.round(c.min * list[i].w / totalW));
      list[i].cards = Math.max(1, Math.round(list[i].min * 60 / SEC_PER_CARD));
    }
    return list;
  }

  function main() {
    screen('ميزان وقتي', function (v) {
      v.innerHTML = '';
      var c = cfg(), p = plan(c), i, totalCards = 0;
      for (i = 0; i < p.length; i++) totalCards += p[i].cards;

      v.appendChild(el('<div class="ftpill">' + ar(c.min) + ' دقيقة في اليوم · ' + ar(p.length) + ' قسم · ' + ar(totalCards) + ' كارت</div>'));
      v.appendChild(el('<div class="fthint">اكتب وقتك الحقيقي مش المثالي، واختار الأقسام، وزوّد وزن القسم اللي عايز تديله وقت أكتر. الحساب على متوسط ٣٥ ثانية للكارت.</div>'));

      var inp = el('<input class="ftin" type="number" inputmode="numeric" style="width:100%;padding:10px;border-radius:10px;border:1px solid #ccc;margin:6px 0" value="' + c.min + '">');
      inp.setAttribute('data-k', 'min');
      inp.oninput = function () { var c2 = cfg(); c2.min = num(this.value) || 5; save(c2); };
      v.appendChild(el('<div class="ftsec">دقايقك في اليوم</div>'));
      v.appendChild(inp);

      var b0 = el('<button class="ftbtn">احسب الخطة</button>');
      b0.onclick = function () { rerun(main); };
      v.appendChild(b0);

      if (p.length) {
        v.appendChild(el('<div class="ftsec">خطتي النهاردة</div>'));
        p.forEach(function (s) {
          v.appendChild(el('<div class="ftrow"><span class="t">' + esc(s.name) + '</span><span class="c">' + ar(s.min) + ' دقيقة · ' + ar(s.cards) + ' كارت</span></div>'));
        });
        var tot = 0;
        for (i = 0; i < p.length; i++) tot += p[i].min;
        v.appendChild(el('<div class="fthint">مجموع الدقايق الموزعة: ' + ar(tot) + ' من ' + ar(c.min) + '.</div>'));
      } else {
        v.appendChild(el('<div class="fthint">اختار قسم واحد على الأقل من تحت عشان الخطة تطلع.</div>'));
      }

      var b1 = el('<button class="ftbtn ghost">اختار الأقسام والأوزان</button>');
      b1.onclick = function () { pickScreen(); };
      v.appendChild(b1);
    });
  }

  function pickScreen() {
    screen('أقسامي وأوزانها', function (v) {
      v.innerHTML = '';
      var c = cfg(), meta = (W.SECMETA || {}).k || [], i, shown = 0;
      v.appendChild(el('<div class="fthint">دوس على القسم يختار/يشيل. + و − بيزودوا وزنه في الخطة.</div>'));
      for (i = 0; i < meta.length && shown < 80; i++) {
        var k = meta[i][0], b = bankOf(k);
        if (!b) continue;
        shown++;
        var w = c.w[k] || 0;
        var row = el('<div class="ftrow"><span class="t">' + (w ? '✔ ' : '○ ') + esc(meta[i][1]) + '</span><span class="c">' + (w ? 'وزن ' + ar(w) : 'مش مختار') + '</span></div>');
        row.setAttribute('data-k', k);
        row.setAttribute('data-a', 'toggle');
        row.onclick = function () {
          var c2 = cfg(), kk = this.getAttribute('data-k');
          c2.w[kk] = (c2.w[kk] || 0) ? 0 : 1;
          save(c2);
          rerun(pickScreen);
        };
        v.appendChild(row);
        if (w) {
          var ctl = el('<div class="ftrow" style="gap:6px"></div>');
          var plus = el('<button class="ftbtn">+ وزن</button>');
          plus.setAttribute('data-k', k);
          plus.onclick = function () { var c3 = cfg(), kk = this.getAttribute('data-k'); c3.w[kk] = Math.min(9, (c3.w[kk] || 1) + 1); save(c3); rerun(pickScreen); };
          var minus = el('<button class="ftbtn ghost">− وزن</button>');
          minus.setAttribute('data-k', k);
          minus.onclick = function () { var c3 = cfg(), kk = this.getAttribute('data-k'); c3.w[kk] = Math.max(0, (c3.w[kk] || 1) - 1); save(c3); rerun(pickScreen); };
          ctl.appendChild(plus); ctl.appendChild(minus);
          v.appendChild(ctl);
        }
      }
      if (!shown) v.appendChild(el('<div class="fthint">مفيش بنوك محتوى في النسخة دي.</div>'));
      var back = el('<button class="ftbtn ghost">رجوع للخطة</button>');
      back.onclick = function () { rerun(main); };
      v.appendChild(back);
    });
  }

  var registered = 0;
  function reg() {
    if (registered) return true;
    var arr = W.__FT_FEATURES;
    if (!arr) return false;
    arr.push({ key: 'mizanwaqt', title: 'ميزان وقتي', sub: 'وقتك يتوزّع على أقسامك بالأرقام', run: main });
    registered = 1;
    return true;
  }
  if (!reg()) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', reg);
    var tries = 0, t = setInterval(function () { if (reg() || ++tries > 200) clearInterval(t); }, 50);
  }
})();
