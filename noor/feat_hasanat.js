/* ميزان الأعمال: ميزان حسناتك بالأرقام — أوفلاين بالكامل.
   ملف مستقل: بيسجّل مميزاته في __FT_FEATURES بعد ما feat.js يجهز، وما بيعدّلش feat.js ولا app.js ولا أي ملف موجود.
   التخزين: feat.hasanat (نفس عدّاد "حسناتي" القديم: { يوم: { بند: عدد } }) + feat.hasanat.mizan (إعدادات الميزان). */
(function () {
  'use strict';
  var W = window;
  if (W.__NOOR_HASANAT__) return;
  W.__NOOR_HASANAT__ = 1;

  function el(h) { var d = document.createElement('div'); d.innerHTML = String(h).trim(); return d.firstChild; }
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ar(n) { try { return Number(n).toLocaleString('ar-EG'); } catch (e) { return String(n); } }
  function jget(k, d) { try { var v = W.localStorage.getItem(k); return (v === null || v === undefined) ? d : JSON.parse(v); } catch (e) { return d; } }
  function jset(k, v) { try { W.localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function p2(n) { n = Math.floor(n); return (n < 10 ? '0' : '') + n; }
  function dayKey(d) { d = d || new Date(); return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); }
  function norm(k) {
    var m = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(String(k || ''));
    if (!m) return '';
    return m[1] + '-' + p2(parseInt(m[2], 10)) + '-' + p2(parseInt(m[3], 10));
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

  /* ---------- بنود الميزان (نفس مفاتيح العدّاد القديم + بنود زيادة) ---------- */
  var DEEDS = [
    { k: 'quran', n: 'قرآن' },
    { k: 'salah', n: 'صلاة' },
    { k: 'tasbeeh', n: 'تسبيح' },
    { k: 'istighfar', n: 'استغفار' },
    { k: 'sadaqa', n: 'صدقة' },
    { k: 'salawat', n: 'صلاة على النبي' },
    { k: 'bir', n: 'بر الوالدين' },
    { k: 'silah', n: 'صلة رحم' },
    { k: 'siam', n: 'صيام' }
  ];
  function deedName(k) { for (var i = 0; i < DEEDS.length; i++) if (DEEDS[i].k === k) return DEEDS[i].n; return k; }

  /* ---------- الحالة ---------- */
  function load() {
    var all = jget('feat.hasanat', {}) || {};
    if (typeof all !== 'object') all = {};
    return all;
  }
  function saveAll(all) { jset('feat.hasanat', all); }
  function daySum(rec) { var n = 0; for (var k in rec) { if (Object.prototype.hasOwnProperty.call(rec, k)) n += Number(rec[k]) || 0; } return n; }

  /* ---------- آية من نص القرآن اللي في التطبيق (مفيش كتابة من عندنا) ---------- */
  function verse(si, ai) {
    var T = W.QTEXT;
    if (!T || !T.s || !T.s[si] || !T.s[si][ai]) return null;
    return T.s[si][ai];
  }

  /* ---------- الشاشة ---------- */
  function main() {
    screen('ميزان الأعمال', function (v) {
      v.innerHTML = '';
      var all = load(), today = dayKey();
      var rec = all[today] || {};
      var sum = daySum(rec);

      v.appendChild(el('<div class="ftpill">النهاردة: ' + ar(sum) + ' عمل</div>'));
      var vs = verse(5, 159);
      if (vs) v.appendChild(el('<div class="ftcard"><div class="ftq" style="font-size:19px;line-height:2">' + esc(vs) + '</div><div class="ftsec">الأنعام ١٦٠</div></div>'));

      DEEDS.forEach(function (d) {
        var n = Number(rec[d.k]) || 0;
        var row = el('<div role="button" tabindex="0" class="ftrow"><span class="t">' + esc(d.n) + '</span><span class="c">' + ar(n) + '</span></div>');
        row.onclick = function () {
          var a2 = load(), t2 = dayKey();
          a2[t2] = a2[t2] || {};
          a2[t2][d.k] = (Number(a2[t2][d.k]) || 0) + 1;
          saveAll(a2);
          rerun(main);
        };
        row.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } };
        v.appendChild(row);
      });
      v.appendChild(el('<div class="fthint">دوس على أي بند يزيد واحد. العدّاد بيتحفظ على طول، وبيكمّل على عدّاد "حسناتي" القديم.</div>'));

      var bUndo = el('<button class="ftbtn ghost">رجّع آخر واحدة</button>');
      bUndo.onclick = function () {
        var a2 = load(), t2 = dayKey(), r2 = a2[t2] || {}, done = false;
        for (var i = DEEDS.length - 1; i >= 0; i--) {
          var k = DEEDS[i].k;
          if (Number(r2[k]) > 0) { r2[k] = Number(r2[k]) - 1; done = true; break; }
        }
        if (done) { a2[t2] = r2; saveAll(a2); }
        rerun(main);
      };
      v.appendChild(bUndo);

      /* ميزان الأسبوع */
      var days = [], mx = 1;
      for (var j = 6; j >= 0; j--) {
        var dk = dayKey(new Date(Date.now() - j * 86400000));
        var n = daySum(all[dk] || {});
        if (n > mx) mx = n;
        days.push({ k: dk, n: n });
      }
      var box = el('<div class="ftcard"><div class="ftpill">ميزان آخر ٧ أيام</div></div>');
      days.forEach(function (x) {
        var w = Math.round(x.n / mx * 100);
        box.appendChild(el('<div style="display:flex;align-items:center;gap:8px;margin:3px 0"><span style="width:52px;font-size:12px;color:#9fb">' + esc(x.k.slice(5)) + '</span><span style="min-width:26px;font-size:13px;color:#d9fff0;text-align:center">' + ar(x.n) + '</span><span style="flex:1;height:9px;background:#0f1a15;border-radius:6px;overflow:hidden"><span style="display:block;height:100%;width:' + w + '%;background:#25d08c"></span></span></div>'));
      });
      v.appendChild(box);

      /* الإجمالي وأفضل يوم */
      var total = 0, bestK = '', bestN = 0, activeDays = 0;
      for (var k2 in all) {
        if (!Object.prototype.hasOwnProperty.call(all, k2)) continue;
        var s2 = daySum(all[k2] || {});
        if (!s2) continue;
        activeDays++;
        total += s2;
        if (s2 > bestN) { bestN = s2; bestK = k2; }
      }
      var g = el('<div class="stats"></div>');
      g.appendChild(el('<div class="stat"><b>' + ar(total) + '</b><span>الإجمالي</span></div>'));
      g.appendChild(el('<div class="stat"><b>' + ar(activeDays) + '</b><span>أيام فيها أعمال</span></div>'));
      g.appendChild(el('<div class="stat"><b>' + ar(bestN) + '</b><span>أفضل يوم</span></div>'));
      v.appendChild(g);
      if (bestK) v.appendChild(el('<div class="fthint">أفضل يوم: ' + esc(bestK) + ' بـ' + ar(bestN) + ' عمل.</div>'));

      var bDet = el('<button class="ftbtn ghost">تفصيل البنود</button>');
      bDet.onclick = function () { detail(); };
      v.appendChild(bDet);

      var vz = verse(98, 6);
      if (vz) v.appendChild(el('<div class="ftcard"><div class="ftq" style="font-size:19px;line-height:2">' + esc(vz) + '</div><div class="ftsec">الزلزلة ٧</div></div>'));
    });
  }

  /* ---------- تفصيل البنود ---------- */
  function detail() {
    screen('تفصيل البنود', function (v) {
      v.innerHTML = '';
      var all = load(), tot = {};
      for (var d in all) {
        if (!Object.prototype.hasOwnProperty.call(all, d)) continue;
        var rec = all[d] || {};
        for (var k in rec) {
          if (!Object.prototype.hasOwnProperty.call(rec, k)) continue;
          tot[k] = (tot[k] || 0) + (Number(rec[k]) || 0);
        }
      }
      var keys = [];
      for (var kk in tot) { if (Object.prototype.hasOwnProperty.call(tot, kk)) keys.push(kk); }
      keys.sort(function (a, b) { return tot[b] - tot[a]; });
      if (!keys.length) { v.appendChild(el('<div class="fthint">مفيش أعمال متسجلة لسه. ابدأ من ميزان الأعمال.</div>')); return; }
      keys.forEach(function (k) {
        v.appendChild(el('<div class="ftrow"><span class="t">' + esc(deedName(k)) + '</span><span class="c">' + ar(tot[k]) + '</span></div>'));
      });
      var b = el('<button class="ftbtn">رجوع</button>');
      b.onclick = function () { rerun(main); };
      v.appendChild(b);
    });
  }

  /* ---------- التسجيل ---------- */
  var registered = 0;
  function reg() {
    if (registered) return true;
    var arr = W.__FT_FEATURES;
    if (!arr) return false;
    /* نفس المفتاح موجود في feat.js بشكل أبسط — بنشيل القديم عشان مايبقاش فيه مربعين لنفس الحاجة.
       الشاشة القديمة لسه موجودة في feat.js، ولو اتحب ترجع بيتشال السطرين دول. */
    for (var i = arr.length - 1; i >= 0; i--) if (arr[i] && arr[i].key === 'hasanat') arr.splice(i, 1);
    arr.push({ key: 'hasanat', title: 'ميزان الأعمال', sub: 'ميزان حسناتك بالأرقام', run: main });
    registered = 1;
    return true;
  }
  if (!reg()) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', reg);
    var tries = 0, t = setInterval(function () { if (reg() || ++tries > 200) clearInterval(t); }, 50);
  }
})();
