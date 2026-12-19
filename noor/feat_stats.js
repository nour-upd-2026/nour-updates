/* حصيلتك: أرقامك وتقدمك في التطبيق من بياناتك المحفوظة على الجهاز — بدون نت.
   بيقرا سجل الإجابات المشترك feat.qlog وأرقام حزم المراجعة، وبيقرا COUNTS لعدد الكروت.
   ملف مستقل: بيسجّل مميزاته في __FT_FEATURES بعد ما feat.js يجهز، وما بيعدّلش feat.js ولا app.js.
   التخزين: قراءة بس (feat.qlog، feat.quick، feat.daily، feat.quizgen) */
(function () {
  'use strict';
  var W = window;
  if (W.__NOOR_MYSTATS__) return;
  W.__NOOR_MYSTATS__ = 1;

  function el(h) { var d = document.createElement('div'); d.innerHTML = String(h).trim(); return d.firstChild; }
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ar(n) { try { return Number(n).toLocaleString('ar-EG'); } catch (e) { return String(n); } }
  function jget(k, d) { try { var v = W.localStorage.getItem(k); return (v === null || v === undefined) ? d : JSON.parse(v); } catch (e) { return d; } }
  function p2(n) { n = Math.floor(n); return (n < 10 ? '0' : '') + n; }
  function dayOf(ts) { var d = new Date(ts); return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); }

  function summary() {
    var log = jget('feat.qlog', []);
    if (!log || typeof log.length !== 'number') log = [];
    var by = {}, days = {}, total = 0, right = 0, i, e, k, arr = [], weakest = null, strongest = null;
    for (i = 0; i < log.length; i++) {
      e = log[i];
      if (!e || !e.s) continue;
      total++;
      if (e.ok) right++;
      if (!by[e.s]) by[e.s] = { section: e.s, n: 0, wrong: 0 };
      by[e.s].n++;
      if (!e.ok) by[e.s].wrong++;
      if (e.t) days[dayOf(e.t)] = 1;
    }
    for (k in by) {
      if (!Object.prototype.hasOwnProperty.call(by, k)) continue;
      by[k].rate = by[k].n ? by[k].wrong / by[k].n : 0;
      arr.push(by[k]);
    }
    arr.sort(function (a, b) { return b.n - a.n; });
    var most = arr.length ? arr[0] : null;
    var weakArr = arr.filter(function (x) { return x.n >= 2; }).sort(function (a, b) { return b.rate - a.rate || b.n - a.n; });
    weakest = weakArr.length ? weakArr[0] : null;
    strongest = weakArr.length ? weakArr[weakArr.length - 1] : null;

    var quick = jget('feat.quick', {});
    var daily = jget('feat.daily', {});
    var qz = jget('feat.quizgen', {});
    var doneDays = 0, dk;
    if (daily && daily.done && typeof daily.done === 'object') { for (dk in daily.done) if (daily.done[dk]) doneDays++; }
    var c = W.COUNTS || {};
    return {
      total: total, right: right,
      accuracy: total ? Math.round(right / total * 100) : 0,
      days: Object.keys(days).length,
      sections: arr.length,
      most: most, weakest: weakest, strongest: strongest,
      sessions: (quick && quick.sessions) || 0,
      best: (quick && quick.best) || 0,
      dailyDays: doneDays,
      quizRight: (qz && qz.right) || 0,
      quizWrong: (qz && qz.wrong) || 0,
      cards: (c && typeof c.cards === 'number') ? c.cards : 0
    };
  }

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

  function main() {
    screen('حصيلتك', function (v) {
      v.innerHTML = '';
      var s = summary();
      if (!s.total && !s.sessions) {
        v.appendChild(el('<div class="ftpill">' + ar(s.cards) + ' كارت في التطبيق</div>'));
        v.appendChild(el('<div class="fthint">لسه مفيش إجابات مسجلة. ابدأ بمراجعة سريعة أو سؤال اليوم، والأرقام هتظهر هنا لوحدها.</div>'));
        return;
      }
      v.appendChild(el('<div class="ftpill">' + ar(s.cards) + ' كارت · ' + ar(s.total) + ' إجابة مسجلة</div>'));
      v.appendChild(el('<div class="ftrow"><span class="t">نسبة الإجابات الصح</span><span class="c">' + ar(s.accuracy) + '٪</span></div>'));
      v.appendChild(el('<div class="ftrow"><span class="t">أيام استخدمت فيها التطبيق</span><span class="c">' + ar(s.days) + '</span></div>'));
      v.appendChild(el('<div class="ftrow"><span class="t">أقسام اشتغلت عليها</span><span class="c">' + ar(s.sections) + '</span></div>'));
      if (s.most) v.appendChild(el('<div class="ftrow"><span class="t">أكتر قسم بتجاوب فيه</span><span class="c">' + esc(s.most.section) + ' · ' + ar(s.most.n) + '</span></div>'));
      if (s.weakest) v.appendChild(el('<div class="ftrow"><span class="t">أضعف قسم</span><span class="c">' + esc(s.weakest.section) + ' · ' + ar(s.weakest.wrong) + ' غلط من ' + ar(s.weakest.n) + '</span></div>'));
      if (s.strongest) v.appendChild(el('<div class="ftrow"><span class="t">أقوى قسم</span><span class="c">' + esc(s.strongest.section) + '</span></div>'));
      if (s.sessions) v.appendChild(el('<div class="ftrow"><span class="t">جلسات المراجعة السريعة</span><span class="c">' + ar(s.sessions) + ' · أحسن ' + ar(s.best) + '</span></div>'));
      if (s.dailyDays) v.appendChild(el('<div class="ftrow"><span class="t">أيام سؤال اليوم</span><span class="c">' + ar(s.dailyDays) + '</span></div>'));
      if (s.quizRight || s.quizWrong) v.appendChild(el('<div class="ftrow"><span class="t">مولّد الأسئلة</span><span class="c">صح ' + ar(s.quizRight) + ' · غلط ' + ar(s.quizWrong) + '</span></div>'));
      v.appendChild(el('<div class="fthint">كل الأرقام دي محفوظة على جهازك بس، ومفيش أي حاجة بتطلع للإنترنت.</div>'));
    });
  }

  W.__NITEST_STATS = { summary: summary };

  var registered = 0;
  function reg() {
    if (registered) return true;
    var arr = W.__FT_FEATURES;
    if (!arr) return false;
    arr.push({ key: 'stats', title: 'حصيلتك', sub: 'أرقامك وتقدمك في التطبيق', run: main });
    registered = 1;
    return true;
  }
  if (!reg()) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', reg);
    var tries = 0, t = setInterval(function () { if (reg() || ++tries > 200) clearInterval(t); }, 50);
  }
})();
