/* هدف اليوم: بيقيس عدد الأسئلة اللي جاوبتها النهاردة ويقارنه بهدفك اليومي، ويوري الباقي.
   بيقرا feat.qlog اللي بيكتبه التطبيق، والتخزين: feat.dailygoal
   ملف مستقل: بيسجّل مميزاته في __FT_FEATURES، وما بيعدّلش feat.js ولا app.js. */
(function () {
  'use strict';
  var W = window;
  if (W.__NOOR_DAILYGOAL__) return;
  W.__NOOR_DAILYGOAL__ = 1;

  function el(h) { var d = document.createElement('div'); d.innerHTML = String(h).trim(); return d.firstChild; }
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ar(n) { try { return Number(n).toLocaleString('ar-EG'); } catch (e) { return String(n); } }
  function jget(k, d) { try { var v = W.localStorage.getItem(k); return (v === null || v === undefined) ? d : JSON.parse(v); } catch (e) { return d; } }
  function jset(k, v) { try { W.localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  var KEY = 'feat.dailygoal';
  var GOALS = [5, 10, 20, 30];

  function startOfDay(t) { var d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); }
  function today() {
    var log = jget('feat.qlog', []);
    if (!Array.isArray(log)) return { n: 0, ok: 0 };
    var from = startOfDay(Date.now()), n = 0, okc = 0, i, it;
    for (i = 0; i < log.length; i++) {
      it = log[i];
      if (!it || typeof it.t !== 'number') continue;
      if (it.t < from) continue;
      n++;
      if (it.ok) okc++;
    }
    return { n: n, ok: okc };
  }
  function conf() { var c = jget(KEY, {}); if (!c || typeof c !== 'object') c = {}; if (typeof c.goal !== 'number' || c.goal < 1) c.goal = 10; return c; }

  function screen(title, build) {
    var ov = el('<div class="ftov"><div class="ftbar"><button class="ftback">رجوع</button><div class="fttitle">' + esc(title) + '</div><button class="ftx">إغلاق</button></div><div class="ftbody"></div></div>');
    var body = ov.querySelector('.ftbody');
    ov.querySelector('.ftback').onclick = function () { closeTop(); };
    ov.querySelector('.ftx').onclick = function () { closeAll(); };
    document.body.appendChild(ov); stack.push(ov);
    try { build(body, ov); } catch (e) { body.appendChild(el('<div class="fthint">حصل خطأ في الشاشة: ' + esc(e.message) + '</div>')); }
    return ov;
  }
  var stack = [];
  function closeTop() { var ov = stack.pop(); if (ov && ov.parentNode) ov.parentNode.removeChild(ov); }
  function closeAll() { while (stack.length) closeTop(); }
  function rerun(fn) { closeAll(); fn(); }

  function main() {
    screen('هدف اليوم', function (v) {
      v.innerHTML = '';
      var c = conf(), t = today(), goal = c.goal, left = Math.max(0, goal - t.n), pct = Math.min(100, Math.round((t.n / goal) * 100));
      v.appendChild(el('<div class="ftpill">' + ar(t.n) + ' من ' + ar(goal) + ' · ' + ar(pct) + '٪</div>'));
      v.appendChild(el('<div class="ftcard"><div class="ftq">' + (t.n >= goal ? 'خلصت هدف النهاردة — بارك الله فيك.' : 'فاضل ' + ar(left) + ' سؤال وتخلص هدف اليوم.') + '</div><div class="fta">صح: ' + ar(t.ok) + ' · غلط: ' + ar(Math.max(0, t.n - t.ok)) + '</div></div>'));
      var bar = el('<div class="ftcard"></div>');
      GOALS.forEach(function (g) {
        var b = el('<button class="ftbtn' + (g === goal ? '' : ' ghost') + '">' + ar(g) + '</button>');
        b.onclick = function () { jset(KEY, { goal: g }); rerun(main); };
        bar.appendChild(b);
      });
      v.appendChild(el('<div class="fthint">اختار هدفك اليومي:</div>'));
      v.appendChild(bar);
      v.appendChild(el('<div class="fthint">العدّ من سجل أسئلتك المحفوظ في الجهاز، ومفيش أي شبكة.</div>'));
    });
  }

  var registered = 0;
  function reg() {
    if (registered) return true;
    var arr = W.__FT_FEATURES;
    if (!arr) return false;
    arr.push({ key: 'dailygoal', title: 'هدف اليوم', sub: 'عدد أسئلتك النهاردة مقابل هدفك', run: main });
    registered = 1;
    return true;
  }
  if (!reg()) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', reg);
    var tries = 0, t = setInterval(function () { if (reg() || ++tries > 200) clearInterval(t); }, 50);
  }
  W.__NITEST_DAILYGOAL = { today: today, conf: conf };
})();
