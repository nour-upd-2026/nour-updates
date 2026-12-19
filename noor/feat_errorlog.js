/* تعديلات الدمج: صفوف البنك r[1..4] بدل r[0..3] · أقسام من SECTIONS+SECMETA · تحويل مراجع الآيات · انتظار ensureMCQ.
   سجل الغلط: كل كارت قيّمته «نسيت» أو «صعب» بيتجمع هنا، وتقدر تختبره تاني — أوفلاين.
   بيقرا من feat.review (مراجعة متباعدة) ويكتب فيه.
   التخزين: feat.review */
(function () {
  'use strict';
  var W = window;
  if (W.__NOOR_ERRLOG__) return;
  W.__NOOR_ERRLOG__ = 1;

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

  var KEY = 'feat.review';
  var DAY = 86400000, STEPS = [1, 3, 7, 16, 35, 90, 180];
  function rev() {
    var s = jget(KEY, null);
    if (!s || typeof s !== 'object') s = {};
    if (!s.items || typeof s.items !== 'object') s.items = {};
    return s;
  }
  function saveRev(s) { jset(KEY, s); }
  function weak(s) {
    var out = [], id;
    for (id in s.items) {
      if (!s.items.hasOwnProperty(id)) continue;
      var it = s.items[id];
      if (typeof it.lastGrade === 'number' && it.lastGrade < 2) out.push(id);
    }
    out.sort(function (a, b) {
      var A = s.items[a], B = s.items[b];
      return (A.lastGrade || 0) - (B.lastGrade || 0) || (B.lapses || 0) - (A.lapses || 0);
    });
    return out;
  }
  function grade(it, q, now) {
    var t = now || Date.now();
    it.reps = it.reps || 0; it.ease = it.ease || 2.3; it.lapses = it.lapses || 0;
    it.last = t; it.lastGrade = q;
    if (q < 2) { it.reps = 0; it.lapses += 1; it.ease = Math.max(1.3, it.ease - 0.2); it.interval = 1; }
    else {
      it.reps += 1;
      it.ease = Math.min(3, it.ease + (q === 3 ? 0.1 : q === 1 ? -0.15 : 0));
      it.interval = Math.round(STEPS[Math.min(it.reps - 1, STEPS.length - 1)] * it.ease / 2.3);
    }
    it.due = t + it.interval * DAY;
    return it;
  }

  function secNamesMap() {
    var m = {}, meta = W.SECMETA || {}, a = meta.k || [], b = meta.p || [], i;
    for (i = 0; i < a.length; i++) if (a[i] && a[i][0] !== undefined) m[String(a[i][0])] = String(a[i][1] || '');
    for (i = 0; i < b.length; i++) if (b[i] && b[i][0] !== undefined) m[String(b[i][0])] = String(b[i][1] || '');
    return m;
  }
  /* فهرس: قسم → [{k, i}] من SECTIONS + MCQ_K */
  function index() {
    if (index.cache) return index.cache;
    var idx = {}, K = W.MCQ_K || {}, S = W.SECTIONS || {}, k, b, sk, i, sid, id;
    for (k in K) {
      if (!K.hasOwnProperty(k)) continue;
      b = K[k];
      if (!b || !b.r || !b.s) continue;
      sk = S[k];
      for (i = 0; i < b.r.length; i++) {
        sid = sk ? sk[i * 2] : undefined;
        id = (sid === undefined || sid === null) ? ('bank:' + k) : String(sid);
        (idx[id] = idx[id] || []).push({ k: k, i: i });
      }
    }
    index.cache = idx;
    return idx;
  }
  function secName(id) {
    var n = secNamesMap()[String(id)];
    if (n) return n;
    return String(id).indexOf('bank:') === 0 ? String(id).slice(5) : String(id);
  }
  function ard(x) { return String(x).replace(/[0-9]/g, function (d) { return '\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669'.charAt(+d); }); }
  function vref(t) {
    if (typeof t !== 'string' || t.charAt(0) !== '@') return t;
    var m = /^@(\d+):(\d+)$/.exec(t);
    if (!m) return t;
    var sn = W.SURA_NAMES || [], su = +m[1];
    if (su >= 1 && su <= sn.length) return 'سورة ' + sn[su - 1] + ' — الآية ' + ard(m[2]);
    return t;
  }
  function bankSize(id) {
    var n = (index()[String(id)] || []).length;
    return n ? { kind: 'r', n: n } : null;
  }
  function cardAt(id, kind, i) {
    var e = (index()[String(id)] || [])[i], K = W.MCQ_K || {}, b, row, ss, wrong = [], j;
    if (!e) return null;
    b = K[e.k]; row = b.r[e.i]; ss = b.s || [];
    if (row[3] && typeof row[3].length === 'number') {
      for (j = 0; j < row[3].length; j++) wrong.push(vref(ss[row[3][j]] || ''));
    }
    return { q: vref(ss[row[1]] || ''), a: vref(ss[row[2]] || ''), wrong: wrong, ex: (row[4] >= 0 ? vref(ss[row[4]] || '') : '') };
  }
  function main() {
    if (!W.MCQ_READY && typeof W.ensureMCQ === 'function') {
      screen('سجل الغلط', function (v) {
        v.appendChild(el('<div class="fthint">بنجهّز المحتوى…</div>'));
        W.ensureMCQ(function () { closeAll(); main(); }, function (a, b) {
          var h = v.querySelector('.fthint');
          if (h) h.textContent = 'بنجهّز المحتوى… ' + a + ' / ' + b;
        });
      });
      return;
    }
    screen('سجل الغلط', function (v) {
      v.innerHTML = '';
      var s = rev(), ids = weak(s);
      v.appendChild(el('<div class="ftpill">' + ar(ids.length) + ' كارت محتاج شغل</div>'));
      v.appendChild(el('<div class="fthint">أي كارت قيّمته «نسيت» أو «صعب» في المراجعة بيظهر هنا. اختبره تاني، ولو فاكره بيرجع للمراجعة العادية.</div>'));
      if (!ids.length) {
        v.appendChild(el('<div class="fthint">السجل فاضي. قيّم كروت في «مراجعة متباعدة» الأول.</div>'));
      }
      ids.slice(0, 60).forEach(function (id) {
        var it = s.items[id], c = cardAt(it.k, it.kind, it.i);
        var row = el('<div class="ftrow"><span class="t">' + esc(c ? (c.q || '').slice(0, 70) : 'كارت مش موجود') + '</span><span class="c">' + esc(secName(it.k)) + ' · ' + (it.lastGrade === 0 ? 'نسيت' : 'صعب') + '</span></div>');
        row.setAttribute('data-id', id);
        row.onclick = function () { testScreen(this.getAttribute('data-id')); };
        v.appendChild(row);
      });
      var b = el('<button class="ftbtn">اختبرهم كلهم</button>');
      b.onclick = function () { if (ids.length) testScreen(ids[0]); };
      v.appendChild(b);
    });
  }

  function testScreen(id) {
    screen('اختبر نفسك', function (v) {
      v.innerHTML = '';
      var s = rev(), it = s.items[id];
      if (!it) { v.appendChild(el('<div class="fthint">الكارت مش في المراجعة.</div>')); return; }
      var c = cardAt(it.k, it.kind, it.i);
      if (!c) { v.appendChild(el('<div class="fthint">الكارت مش موجود في البنك.</div>')); return; }
      v.appendChild(el('<div class="ftpill">' + esc(secName(it.k)) + '</div>'));
      v.appendChild(el('<div class="ftcard"><div class="ftq">' + esc(c.q) + '</div><div class="fta" id="ans" style="display:none">' + esc(c.a || '') + '</div><div class="ftsec" id="ex" style="display:none">' + esc(c.ex || '') + '</div></div>'));
      var show = el('<button class="ftbtn">اظهر الإجابة</button>');
      show.onclick = function () {
        var a = v.querySelector('#ans'), e = v.querySelector('#ex');
        if (a) a.style.display = '';
        if (e) e.style.display = '';
        show.style.display = 'none';
        box.style.display = '';
      };
      v.appendChild(show);
      var box = el('<div class="ftrow" style="display:none;gap:6px"></div>');
      [['لسه ناسي', 0], ['تمام', 2], ['سهل', 3]].forEach(function (G) {
        var b = el('<button class="ftbtn">' + G[0] + '</button>');
        b.onclick = function () {
          var s2 = rev();
          if (s2.items[id]) grade(s2.items[id], G[1], Date.now());
          saveRev(s2);
          rerun(main);
        };
        box.appendChild(b);
      });
      v.appendChild(box);
      var back = el('<button class="ftbtn ghost">رجوع</button>');
      back.onclick = function () { rerun(main); };
      v.appendChild(back);
    });
  }

  var registered = 0;
  function reg() {
    if (registered) return true;
    var arr = W.__FT_FEATURES;
    if (!arr) return false;
    arr.push({ key: 'errorlog', title: 'سجل الغلط', sub: 'الكروت اللي نسيتها في مكان واحد', run: main });
    registered = 1;
    return true;
  }
  if (!reg()) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', reg);
    var tries = 0, t = setInterval(function () { if (reg() || ++tries > 200) clearInterval(t); }, 50);
  }
})();
