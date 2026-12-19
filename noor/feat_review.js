/* مراجعة متباعدة أوفلاين: بتختار أقسام، التطبيق يرشّح اللي محتاج مراجعة، وتقيّم نفسك بأربع درجات.
   التخزين: feat.review */
(function () {
  'use strict';
  var W = window;
  if (W.__NOOR_REVIEW__) return;
  W.__NOOR_REVIEW__ = 1;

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
  function closeAll() { while (stack.length) closeTop(); }
  function rerun(fn) { closeAll(); fn(); }


  /* سجل الغلط المشترك: feat.qlog = [{s, ok, q:"bank:row", t}] بحد ٨٠٠ عنصر */
  function qlog(secNm, ok, k, i) {
    try {
      var L = jget('feat.qlog', []);
      if (!L || typeof L.length !== 'number') L = [];
      L.push({ s: String(secNm || ''), ok: ok ? 1 : 0, q: k + ':' + i, t: Date.now() });
      if (L.length > 800) L = L.slice(L.length - 800);
      jset('feat.qlog', L);
    } catch (e) {}
  }

  var KEY = 'feat.review';
  var DAY = 86400000;
  var STEPS = [1, 3, 7, 16, 35, 90, 180];

  function state() {
    var s = jget(KEY, null);
    if (!s || typeof s !== 'object') s = {};
    if (!s.items || typeof s.items !== 'object') s.items = {};
    return s;
  }
  function save(s) { jset(KEY, s); }
  function keys(s) { var out = [], k; for (k in s.items) if (s.items.hasOwnProperty(k)) out.push(k); return out; }
  function dueList(s, now) {
    var ks = keys(s), out = [], i, t = now || Date.now();
    for (i = 0; i < ks.length; i++) {
      var it = s.items[ks[i]];
      if ((it.due || 0) <= t) out.push(ks[i]);
    }
    out.sort(function (a, b) {
      var A = s.items[a], B = s.items[b];
      return (B.lapses || 0) - (A.lapses || 0) || (A.due || 0) - (B.due || 0);
    });
    return out;
  }
  function grade(it, q, now) {
    var t = now || Date.now();
    it.reps = it.reps || 0; it.ease = it.ease || 2.3; it.lapses = it.lapses || 0;
    it.last = t;
    it.lastGrade = q;
    if (q < 2) {
      it.reps = 0; it.lapses += 1;
      it.ease = Math.max(1.3, it.ease - 0.2);
      it.interval = 1;
    } else {
      it.reps += 1;
      it.ease = Math.min(3, it.ease + (q === 3 ? 0.1 : q === 1 ? -0.15 : 0));
      it.interval = Math.round(STEPS[Math.min(it.reps - 1, STEPS.length - 1)] * it.ease / 2.3);
    }
    it.due = t + it.interval * DAY;
    return it;
  }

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
  function bankSize(k) {
    var S = W.SECTIONS || {}, K = W.MCQ_K || {};
    if (S[k] && S[k].length) return { kind: 's', n: S[k].length };
    if (K[k] && K[k].r && K[k].r.length) return { kind: 'r', n: K[k].r.length };
    return null;
  }
  function cardAt(k, i) {
    var b = (W.MCQ_K || {})[k];
    if (!b || !b.r) return null;
    var r = b.r[i];
    if (!r) return null;
    var s = b.s || [], SEC = (W.SECTIONS || {})[k] || [];
    var wl = r[3] || [], wrong = [], j;
    for (j = 0; j < wl.length; j++) wrong.push(vref(s[wl[j]]));
    var secId = SEC[i * 2];
    return { q: vref(s[r[1]]), a: vref(s[r[2]]), wrong: wrong, ex: (r[4] >= 0 ? vref(s[r[4]]) : ''),
             topic: (r[6] >= 0 ? s[r[6]] : ''), sec: secId, secName: secNameById(secId) || 'بدون قسم' };
  }

  function main() {
    screen('مراجعة متباعدة', function (v) {
      v.innerHTML = '';
      var s = state(), ks = keys(s), due = dueList(s), now = Date.now();
      var soon = 0, i;
      for (i = 0; i < ks.length; i++) if ((s.items[ks[i]].due || 0) > now) soon++;

      v.appendChild(el('<div class="ftpill">مستحق النهاردة ' + ar(due.length) + ' · في المراجعة ' + ar(ks.length) + '</div>'));
      v.appendChild(el('<div class="fthint">كل كارت بتقيّمه بيتباعد لوحده: «تمام» بيبعده أيام، و«نسيت» بيرجّعه بكرة. مفيش نت ومفيش حساب.</div>'));

      var b1 = el('<button class="ftbtn">ابدأ المراجعة (' + ar(due.length) + ')</button>');
      b1.onclick = function () { runScreen(); };
      v.appendChild(b1);

      var b2 = el('<button class="ftbtn ghost">ضيف قسم للمراجعة</button>');
      b2.onclick = function () { pickScreen(); };
      v.appendChild(b2);

      if (ks.length) {
        var b3 = el('<button class="ftbtn ghost">امسح المراجعة كلها</button>');
        b3.onclick = function () {
          var s2 = state(); s2.items = {}; save(s2); rerun(main);
        };
        v.appendChild(b3);
        v.appendChild(el('<div class="ftsec">أقسامك في المراجعة</div>'));
        var bySec = {}, order = [];
        for (i = 0; i < ks.length; i++) {
          var it0 = s.items[ks[i]], cc = cardAt(it0.k, it0.i);
          var nm0 = cc ? cc.secName : 'بدون قسم';
          if (!bySec[nm0]) { bySec[nm0] = 0; order.push(nm0); }
          bySec[nm0]++;
        }
        for (i = 0; i < order.length; i++) {
          v.appendChild(el('<div class="ftrow"><span class="t">' + esc(order[i]) + '</span><span class="c">' + ar(bySec[order[i]]) + ' كارت</span></div>'));
        }
      } else {
        v.appendChild(el('<div class="fthint">لسه فاضي. اضغط «ضيف قسم للمراجعة» واختار قسم يبدأ منه.</div>'));
      }
    });
  }

  var SECIDX = null;
  function secIndex() {
    if (SECIDX) return SECIDX;
    var K = W.MCQ_K || {}, map = {}, ks = [], k, i, ki;
    for (k in K) if (K.hasOwnProperty(k) && K[k] && K[k].r) ks.push(k);
    for (ki = 0; ki < ks.length; ki++) {
      k = ks[ki];
      var SEC = (W.SECTIONS || {})[k] || [], n = (K[k].r || []).length;
      for (i = 0; i < n; i++) {
        var sid = SEC[i * 2];
        if (sid === undefined) continue;
        (map[sid] = map[sid] || []).push({ k: k, i: i });
      }
    }
    SECIDX = map;
    return map;
  }

  function pickScreen() {
    screen('ضيف قسم', function (v) {
      v.innerHTML = '';
      var meta = (W.SECMETA || {}).k || [], idx = secIndex(), i, shown = 0;
      v.appendChild(el('<div class="fthint">دوس على القسم يضيف أول ٤٠ كارت منه للمراجعة. تقدر تضيف أكتر من قسم.</div>'));
      for (i = 0; i < meta.length && shown < 80; i++) {
        var sid = meta[i][0], list = idx[sid] || [];
        if (!list.length) continue;
        shown++;
        var row = el('<div class="ftrow"><span class="t">' + esc(meta[i][1]) + '</span><span class="c">' + ar(list.length) + ' كارت</span></div>');
        row.setAttribute('data-sid', String(sid));
        row.onclick = function () {
          var s2 = state(), ssid = this.getAttribute('data-sid'), l = secIndex()[ssid] || [], added = 0, j;
          for (j = 0; j < l.length && added < 40; j++) {
            var id = l[j].k + '|' + l[j].i;
            if (s2.items[id]) continue;
            s2.items[id] = { k: l[j].k, i: l[j].i, reps: 0, ease: 2.3, interval: 0, due: 0, lapses: 0 };
            added++;
          }
          save(s2);
          rerun(main);
        };
        v.appendChild(row);
      }
      if (!shown) v.appendChild(el('<div class="fthint">مفيش أقسام متاحة في النسخة دي.</div>'));
      var back = el('<button class="ftbtn ghost">رجوع</button>');
      back.onclick = function () { rerun(main); };
      v.appendChild(back);
    });
  }

  var session = null;
  function runScreen() {
    screen('مراجعة', function (v) {
      var s = state();
      if (!session) session = { list: dueList(s), at: 0, right: 0, wrong: 0 };
      v.innerHTML = '';
      if (!session.list.length || session.at >= session.list.length) {
        v.appendChild(el('<div class="ftpill">خلصت · صح ' + ar(session.right) + ' · محتاج ترجع ' + ar(session.wrong) + '</div>'));
        var b0 = el('<button class="ftbtn">رجوع</button>');
        b0.onclick = function () { session = null; rerun(main); };
        v.appendChild(b0);
        return;
      }
      var id = session.list[session.at], it = s.items[id];
      var c = it ? cardAt(it.k, it.i) : null;
      if (!c) {
        session.at++;
        rerun(runScreen);
        return;
      }
      v.appendChild(el('<div class="ftpill">' + ar(session.at + 1) + ' من ' + ar(session.list.length) + ' · ' + esc(secName(it.k, it.i)) + '</div>'));
      v.appendChild(el('<div class="ftcard"><div class="ftq">' + esc(c.q) + '</div><div class="fta" id="ans" style="display:none">' + esc(c.a || '') + '</div><div class="ftsec" id="ex" style="display:none">' + esc(c.ex || '') + '</div></div>'));

      var show = el('<button class="ftbtn">اظهر الإجابة</button>');
      show.onclick = function () {
        var a = v.querySelector('#ans'), e = v.querySelector('#ex');
        if (a) a.style.display = '';
        if (e) e.style.display = '';
        show.style.display = 'none';
        gradeBox.style.display = '';
      };
      v.appendChild(show);

      var gradeBox = el('<div class="ftrow" style="display:none;gap:6px"></div>');
      var labels = [['نسيت', 0], ['صعب', 1], ['تمام', 2], ['سهل', 3]];
      labels.forEach(function (L) {
        var g = el('<button class="ftbtn">' + L[0] + '</button>');
        g.onclick = function () {
          var s2 = state(), item = s2.items[id];
          if (item) {
            grade(item, L[1], Date.now());
            var cc = cardAt(item.k, item.i);
            qlog(cc ? cc.secName : '', L[1] >= 2, item.k, item.i);
          }
          save(s2);
          if (L[1] < 2) session.wrong++; else session.right++;
          session.at++;
          rerun(runScreen);
        };
        gradeBox.appendChild(g);
      });
      v.appendChild(gradeBox);
    });
  }

  var registered = 0;
  function reg() {
    if (registered) return true;
    var arr = W.__FT_FEATURES;
    if (!arr) return false;
    arr.push({ key: 'review', title: 'مراجعة متباعدة', sub: 'الكارت اللي تعبت فيه يرجع أسرع', run: main });
    registered = 1;
    return true;
  }
  if (!reg()) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', reg);
    var tries = 0, t = setInterval(function () { if (reg() || ++tries > 200) clearInterval(t); }, 50);
  }
})();
