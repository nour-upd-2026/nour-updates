/* الحيض والنفاس: حكم الصلاة والصوم مع القضاء + سجل شخصي — أوفلاين بالكامل.
   ملف مستقل: بيسجّل مميزاته في __FT_FEATURES بعد ما feat.js يجهز، وما بيعدّلش feat.js ولا app.js ولا أي ملف موجود.
   التخزين: feat.haidh
   الأحكام بتتعرض من محتوى التطبيق نفسه (بنك الكروت: سؤال + جواب + مصدر)، ومفيش نص ديني مكتوب من عندنا. */
(function () {
  'use strict';
  var W = window;
  if (W.__NOOR_HAIDH__) return;
  W.__NOOR_HAIDH__ = 1;

  function el(h) { var d = document.createElement('div'); d.innerHTML = String(h).trim(); return d.firstChild; }
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ar(n) { try { return Number(n).toLocaleString('ar-EG'); } catch (e) { return String(n); } }
  function jget(k, d) { try { var v = W.localStorage.getItem(k); return (v === null || v === undefined) ? d : JSON.parse(v); } catch (e) { return d; } }
  function jset(k, v) { try { W.localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function p2(n) { n = Math.floor(n); return (n < 10 ? '0' : '') + n; }
  function dayKey(d) { d = d || new Date(); return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); }
  function daysBetween(a, b) {
    var A = new Date(a + 'T00:00:00'), B = new Date(b + 'T00:00:00');
    return Math.floor((B - A) / 86400000) + 1;
  }

  /* ---------- إطار الشاشة ---------- */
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

  /* ---------- الحالة ---------- */
  var KEY = 'feat.haidh';
  function state() {
    var s = jget(KEY, null);
    if (!s || typeof s !== 'object') s = {};
    if (!Array.isArray(s.cycles)) s.cycles = [];
    if (s.open === undefined) s.open = null;
    if (typeof s.fastDebt !== 'number') s.fastDebt = 0;
    if (typeof s.fastDone !== 'number') s.fastDone = 0;
    return s;
  }
  function save(s) { jset(KEY, s); }

  /* ---------- كروت المحتوى: من بنك التطبيق أو من الملفات الخام ---------- */
  var CACHE = null;
  function bankCards() {
    if (CACHE) return CACHE;
    var b = W.__FTBANK;
    if (b && b.length) { CACHE = b; return b; }
    var K = W.MCQ_K || {}, out = [];
    for (var k in K) {
      if (!Object.prototype.hasOwnProperty.call(K, k)) continue;
      var o = K[k], S = o.s || [], R = o.r || [];
      for (var i = 0; i < R.length; i++) {
        var r = R[i];
        if (!r || r.length < 3) continue;
        var q = S[r[1]] || '', a = S[r[2]] || '';
        if (!q || !a) continue;
        if (String(a).charAt(0) === '@') continue;
        out.push({
          q: q, a: a,
          src: (r.length > 6 && r[6] >= 0) ? (S[r[6]] || '') : '',
          details: (r.length > 7 && r[7] >= 0) ? (S[r[7]] || '') : ''
        });
      }
    }
    CACHE = out;
    return out;
  }
  function matches(card, words, avoid) {
    var t = String(card.q || '') + ' ' + String(card.a || '') + ' ' + String(card.details || '');
    var ok = false;
    for (var i = 0; i < words.length; i++) if (t.indexOf(words[i]) >= 0) { ok = true; break; }
    if (!ok) return false;
    if (avoid) for (var j = 0; j < avoid.length; j++) if (t.indexOf(avoid[j]) >= 0) return false;
    return true;
  }

  function relevantCards(topic) {
    var all = bankCards();
    var words = topic === 'الحيض' ? ['الحيض', 'الحائض', 'المحيض'] : ['النفاس', 'النفساء'];
    var RUL = ['حكم', 'تقضي', 'يقضي', 'الغسل', 'الصوم', 'الصيام', 'الصلاة', 'الطهر', 'تفطر'];
    var out = [];
    for (var i = 0; i < all.length; i++) {
      var c = all[i], q = String(c.q || ''), a = String(c.a || ''), t = q + ' ' + a;
      if (a.indexOf('التطبيق') >= 0) continue;
      var hasW = false;
      for (var j = 0; j < words.length; j++) if (t.indexOf(words[j]) >= 0) { hasW = true; break; }
      if (!hasW) continue;
      var hasR = false;
      for (var k = 0; k < RUL.length; k++) if (q.indexOf(RUL[k]) >= 0) { hasR = true; break; }
      if (!hasR) continue;
      out.push(c);
    }
    return out;
  }

  /* ---------- الشاشة الرئيسية ---------- */
  function main(topic) {
    topic = topic || 'الحيض';
    screen('الحيض والنفاس', function (v) {
      v.innerHTML = '';
      var s = state();

      var tabs = el('<div style="display:flex;gap:8px;margin:4px 0 10px"></div>');
      ['الحيض', 'النفاس', 'سجلي'].forEach(function (t) {
        var b = el('<button class="ftpill"' + (t === topic ? ' style="background:#25d08c;color:#04140c"' : '') + '>' + t + '</button>');
        b.onclick = function () { rerun(function () { main(t); }); };
        tabs.appendChild(b);
      });
      v.appendChild(tabs);

      if (topic === 'سجلي') { tracker(v); return; }

      var cards = relevantCards(topic);
      if (!cards.length) {
        v.appendChild(el('<div class="fthint">أحكام ' + esc(topic) + ' مش موجودة في محتوى التطبيق. الشاشة والسجل شغّالين، والمحتوى بيتضاف من ملفات المحتوى.</div>'));
        tracker(v);
        return;
      }

      /* الخلاصة: نص الكارت نفسه زي ما هو، بمصدره */
      var top = null;
      for (var i = 0; i < cards.length; i++) {
        var cq = String(cards[i].q || '');
        if ((cq.indexOf('تقضي') >= 0 || cq.indexOf('حكم') >= 0) && String(cards[i].a || '').indexOf('الصلاة') >= 0) { top = cards[i]; break; }
      }
      if (!top) top = cards[0];
      var quick = el('<div class="ftcard"><div class="ftpill">الخلاصة</div><div class="ftq">' + esc(top.a) + '</div>' + (top.details ? '<div class="ftsec">' + esc(top.details) + '</div>' : '') + '<div class="ftsec">' + esc(top.src) + '</div></div>');
      v.appendChild(quick);

      v.appendChild(el('<div class="fthint">' + ar(cards.length) + ' كارت من محتوى التطبيق عن ' + esc(topic) + '. دوس على الكارت يفتح بنصه.</div>'));
      cards.slice(0, 12).forEach(function (c) {
        var card = el('<div role="button" tabindex="0" class="ftcard"><div class="ftq">' + esc(c.q) + '</div><div class="fta">' + esc(c.a) + '</div></div>');
        card.onclick = function () {
          screen('حكم', function (v2) {
            v2.appendChild(el('<div class="ftcard"><div class="ftq">' + esc(c.q) + '</div><div class="fta">' + esc(c.a) + '</div>' + (c.details ? '<div class="ftsec">' + esc(c.details) + '</div>' : '') + '<div class="ftsec">' + esc(c.src) + '</div></div>'));
          });
        };
        card.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } };
        v.appendChild(card);
      });

      var bGo = el('<button class="ftbtn ghost">افتح سجلي</button>');
      bGo.onclick = function () { rerun(function () { main('سجلي'); }); };
      v.appendChild(bGo);
    });
  }

  /* ---------- السجل ---------- */
  function tracker(v) {
    var s = state();
    var today = dayKey();

    if (s.open && s.open.start) {
      var n = daysBetween(s.open.start, today);
      v.appendChild(el('<div class="ftcard"><div class="ftpill">' + esc(s.open.type) + ' شغّال</div><div class="ftq">بدأ ' + esc(s.open.start) + '</div><div class="fta">يوم ' + ar(n) + '</div></div>'));
      var bEnd = el('<button class="ftbtn">طهرت النهاردة</button>');
      bEnd.onclick = function () {
        var s2 = state();
        s2.cycles.push({ type: s2.open.type, start: s2.open.start, end: today, days: daysBetween(s2.open.start, today) });
        s2.open = null;
        save(s2);
        rerun(function () { main('سجلي'); });
      };
      v.appendChild(bEnd);
    } else {
      v.appendChild(el('<div class="fthint">' + (s.cycles.length ? 'مفيش أيام مفتوحة دلوقتي. سجّل بداية جديدة، أو راجع اللي فات تحت.' : 'مفيش أيام مسجلة دلوقتي. سجّل البداية والطهر، والسجل بيتحفظ على الموبايل.') + '</div>'));
      var wrap = el('<div style="display:flex;gap:8px;flex-wrap:wrap;margin:6px 0"></div>');
      ['حيض', 'نفاس'].forEach(function (t) {
        var b = el('<button class="ftbtn">بدأ عندي ' + t + '</button>');
        b.onclick = function () {
          var s2 = state();
          s2.open = { type: t, start: today };
          save(s2);
          rerun(function () { main('سجلي'); });
        };
        wrap.appendChild(b);
      });
      v.appendChild(wrap);
    }

    /* آخر الدورات */
    var cy = s.cycles.slice(-8).reverse();
    if (cy.length) {
      var avg = 0;
      cy.forEach(function (c) { avg += c.days || 0; });
      avg = Math.round(avg / cy.length);
      var box = el('<div class="ftcard"><div class="ftpill">آخر الدورات</div><div class="fta">متوسط ' + ar(avg) + ' يوم</div></div>');
      cy.forEach(function (c) {
        box.appendChild(el('<div class="ftrow"><span class="t">' + esc(c.type) + ' · ' + esc(String(c.start).slice(5)) + '</span><span class="c">' + ar(c.days) + ' يوم</span></div>'));
      });
      v.appendChild(box);
    }

    /* أيام الصيام اللي عليها */
    var debt = s.fastDebt - s.fastDone;
    var fbox = el('<div class="ftcard"><div class="ftpill">صيام عليّ</div><div class="ftq">' + ar(Math.max(0, debt)) + ' يوم</div><div class="fta">قضيت ' + ar(s.fastDone) + ' من ' + ar(s.fastDebt) + '</div></div>');
    var fw = el('<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px"></div>');
    var bAdd = el('<button class="ftpill">+ يوم عليّ</button>');
    bAdd.onclick = function () { var s2 = state(); s2.fastDebt++; save(s2); rerun(function () { main('سجلي'); }); };
    var bDone = el('<button class="ftpill">قضيت يوم</button>');
    bDone.onclick = function () { var s2 = state(); if (s2.fastDone < s2.fastDebt) s2.fastDone++; save(s2); rerun(function () { main('سجلي'); }); };
    var bUndo = el('<button class="ftpill">رجّع يوم</button>');
    bUndo.onclick = function () { var s2 = state(); if (s2.fastDone > 0) s2.fastDone--; save(s2); rerun(function () { main('سجلي'); }); };
    fw.appendChild(bAdd); fw.appendChild(bDone); fw.appendChild(bUndo);
    fbox.appendChild(fw);
    v.appendChild(fbox);

    var bBack = el('<button class="ftbtn ghost">رجوع للأحكام</button>');
    bBack.onclick = function () { rerun(function () { main('الحيض'); }); };
    v.appendChild(bBack);

    v.appendChild(el('<div class="fthint">السجل ده ليك إنت على الموبايل ده، بيتحفظ مع النسخ الاحتياطي، ومش بيتبعت لحتة. الصلاة ما بتتقضيش أيام الحيض والنفاس، والصوم بيتقضى — راجع كروت الأحكام.</div>'));
  }

  /* ---------- التسجيل ---------- */
  var registered = 0;
  function reg() {
    if (registered) return true;
    var arr = W.__FT_FEATURES;
    if (!arr) return false;
    arr.push({ key: 'haidh', title: 'الحيض والنفاس', sub: 'حكم الصلاة والصوم مع القضاء', run: function () { main('الحيض'); } });
    registered = 1;
    return true;
  }
  if (!reg()) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', reg);
    var tries = 0, t = setInterval(function () { if (reg() || ++tries > 200) clearInterval(t); }, 50);
  }
})();
