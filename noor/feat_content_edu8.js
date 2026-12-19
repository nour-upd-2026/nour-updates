/* feat_content_edu8.js — حزمة محتوى وتعليم ٨ (٧ مميزات، أوفلاين بالكامل)
   شغالة على: WIRD30, ADHKAR, QTEXT, __HAD, ASMA, SHORT_K + localStorage للتقدم.
   ملف مستقل: ما بيلمسش app.js. بيسجل نفسه في __FT_FEATURES. */
(function (W) {
  'use strict';
  var stack = [];
  function jget(k, d) { try { var v = W.localStorage.getItem('feat.' + k); return (v === null || v === undefined) ? d : JSON.parse(v); } catch (e) { return d; } }
  function jset(k, v) { try { W.localStorage.setItem('feat.' + k, JSON.stringify(v)); } catch (e) {} }
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ar(n) { try { return Number(n).toLocaleString('ar-EG'); } catch (e) { return String(n); } }
  function el(h) { var d = document.createElement('div'); d.innerHTML = String(h).trim(); return d.firstChild; }
  function norm(s) {
    return String(s === undefined || s === null ? '' : s)
      .replace(/[\u064B-\u0652\u0670\u06D6-\u06ED\u0640]/g, '').replace(/\u0671/g, 'ا')
      .replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي')
      .replace(/\s+/g, ' ').trim();
  }
  function fscreen(title, build) {
    var ov = el('<div class="ftov"></div>');
    var bar = el('<div class="ftbar"><button class="ftback" aria-label="رجوع">\u2039</button><div class="fttitle">' + esc(title) + '</div><button class="ftx" aria-label="قفل">\u00D7</button></div>');
    var body = el('<div class="ftbody"></div>');
    try {
      ov.style.width = '100%'; ov.style.maxWidth = '100vw'; ov.style.boxSizing = 'border-box';
      body.style.minWidth = '0'; body.style.maxWidth = '100%'; body.style.boxSizing = 'border-box';
      bar.style.minWidth = '0';
    } catch (e) {}
    ov.appendChild(bar); ov.appendChild(body);
    document.body.appendChild(ov); stack.push(ov);
    bar.querySelector('.ftback').onclick = function () { fclose(); };
    bar.querySelector('.ftx').onclick = function () { closeAll(); };
    try { build(body, ov); } catch (e) { body.appendChild(el('<div class="fthint">حصل خطأ في الشاشة: ' + esc(e.message) + '</div>')); }
    return ov;
  }
  function fclose() { var ov = stack.pop(); if (ov && ov.parentNode) ov.parentNode.removeChild(ov); }
  function closeAll() { while (stack.length) fclose(); }
  function searchBar(ph, onInput) {
    var i = el('<input class="ftinp" placeholder="' + esc(ph) + '" style="width:100%;padding:10px;border-radius:10px;border:1px solid #2a4a3a;background:#0f1a15;color:#eaf7f0;margin-bottom:8px">');
    i.oninput = function () { onInput(String(i.value || '').trim()); };
    return i;
  }
  function suraName(i) { var S = W.SURA_NAMES || []; return S[i - 1] || ('سورة ' + ar(i)); }
  function today() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function touch() {
    var last = jget('ce8.last', '') || '';
    var st = jget('ce8.streak', { last: '', n: 0 }) || { last: '', n: 0 };
    var t = today();
    if (st.last !== t) {
      var y = new Date(); y.setDate(y.getDate() - 1);
      var ystr = y.getFullYear() + '-' + (y.getMonth() + 1) + '-' + y.getDate();
      st.n = (st.last === ystr) ? (st.n + 1) : 1;
      st.last = t; jset('ce8.streak', st);
    }
    jset('ce8.last', t);
    return st.n;
  }
  function hadithAll() {
    var H = W.__HAD || {}, out = [];
    Object.keys(H).map(Number).sort(function (a, b) { return a - b; }).forEach(function (k) {
      (H[k] || []).forEach(function (h) { out.push(h); });
    });
    return out;
  }

  /* ================= ١) ورد ٣٠ يوم ================= */
  var F1 = { key: 'ce8_wird', title: 'ورد ٣٠ يوم — من حزمة المحتوى ٨', sub: 'قراءة وذكر ومهمة كل يوم', run: function () {
    var A = W.WIRD30 || [];
    fscreen('ورد ٣٠ يوم', function (v) {
      if (!A.length) { v.appendChild(el('<div class="fthint">ملف الورد مش محمّل (data/wird30.js).</div>')); return; }
      var done = jget('ce8.wird.done', []) || [];
      touch();
      v.appendChild(el('<div class="fthint">' + ar(done.length) + ' من ' + ar(A.length) + ' يوم خلصت.</div>'));
      A.forEach(function (d) {
        var isDone = done.indexOf(d.day) >= 0;
        var c = el('<div class="ftcard"><div class="ftq">اليوم ' + ar(d.day) + (isDone ? ' ✓' : '') + '</div>' +
          (d.read ? '<div class="fta" style="color:#eaf7f0;font-size:15px;line-height:1.9;margin-top:6px"><b>قراءة:</b> ' + esc(d.read) + '</div>' : '') +
          (d.dhikr ? '<div class="fta" style="color:#8fe0b8;font-size:15px;line-height:1.9;margin-top:6px"><b>ذكر:</b> ' + esc(d.dhikr) + '</div>' : '') +
          (d.task ? '<div class="fta" style="color:#eaf7f0;font-size:15px;line-height:1.9;margin-top:6px"><b>مهمة:</b> ' + esc(d.task) + '</div>' : '') +
          '</div>');
        var b = el('<button class="ftbtn" style="width:100%;margin-bottom:8px">' + (isDone ? '✓ خلص — الغي' : 'علّم إنه خلص') + '</button>');
        if (isDone) { b.style.background = '#25d08c'; b.style.color = '#04120b'; }
        b.onclick = function () {
          var i = done.indexOf(d.day);
          if (i >= 0) done.splice(i, 1); else done.push(d.day);
          jset('ce8.wird.done', done); fclose(); F1.run();
        };
        c.appendChild(b);
        v.appendChild(c);
      });
      v.appendChild(el('<div style="height:30px"></div>'));
    });
  } };

  /* ================= ٢) أذكار المواقف ================= */
  var F2 = { key: 'ce8_adhkar', title: 'أذكار المواقف', sub: 'كل ذكر في وقته', run: function () {
    var A = W.ADHKAR || [];
    fscreen('أذكار المواقف', function (v) {
      if (!A.length) { v.appendChild(el('<div class="fthint">ملف الأذكار مش محمّل (data/adhkar.js).</div>')); return; }
      var box = el('<div></div>');
      v.appendChild(searchBar('دوّر في الأذكار أو الموقف…', draw));
      v.appendChild(box);
      draw('');
      function draw(q) {
        box.innerHTML = '';
        var nq = norm(q), n = 0;
        for (var i = 0; i < A.length && n < 80; i++) {
          var a = A[i];
          if (nq && norm((a.g || '') + ' ' + (a.t || '')).indexOf(nq) < 0) continue;
          n++;
          box.appendChild(el('<div class="ftcard"><div class="ftq" style="font-size:14px">' + esc(a.g || '') + '</div>' +
            '<div class="fta" style="font-size:16px;line-height:2.1;margin-top:6px">' + esc(a.t) + '</div>' +
            (a.c ? '<div class="fthint">' + ar(a.c) + ' مرة</div>' : '') + '</div>'));
        }
        if (!n) box.appendChild(el('<div class="fthint">مفيش نتيجة.</div>'));
        else if (n >= 80) box.appendChild(el('<div class="fthint">أول ٨٠ ذكر بس.</div>'));
      }
    });
  } };

  /* ================= ٣) عدّاد الصلاة على النبي ================= */
  var F3 = { key: 'ce8_salawat', title: 'الصلاة على النبي', sub: 'عدّاد بالهدف اليومي', run: function () {
    fscreen('الصلاة على النبي', function (v) {
      var t = today();
      var st = jget('ce8.salawat', { d: '', n: 0, goal: 100 }) || { d: '', n: 0, goal: 100 };
      if (st.d !== t) { st.d = t; st.n = 0; }
      touch();
      v.appendChild(el('<div class="ftcard"><div class="ftq">اللهم صل وسلم على نبينا محمد</div>' +
        '<div class="fta" style="font-size:16px;color:#8fe0b8;line-height:2">' + ar(st.n) + ' من ' + ar(st.goal) + ' النهاردة</div></div>'));
      var big = el('<button class="ftbtn" style="width:100%;padding:26px 0;font-size:22px;margin-bottom:10px">عدّيت</button>');
      var head = v.querySelector('.fta');
      big.onclick = function () {
        st.n++; jset('ce8.salawat', st);
        head.textContent = ar(st.n) + ' من ' + ar(st.goal) + ' النهاردة';
        if (st.n >= st.goal) { big.style.background = '#25d08c'; big.style.color = '#04120b'; big.textContent = '✓ خلصت هدف النهاردة'; }
      };
      v.appendChild(big);
      var goals = [100, 300, 1000];
      var row = el('<div style="display:flex;gap:6px;margin-bottom:10px"></div>');
      goals.forEach(function (g) {
        var b = el('<button class="ftbtn" style="flex:1">هدف ' + ar(g) + '</button>');
        b.onclick = function () { st.goal = g; jset('ce8.salawat', st); head.textContent = ar(st.n) + ' من ' + ar(st.goal) + ' النهاردة'; };
        row.appendChild(b);
      });
      v.appendChild(row);
      var reset = el('<button class="ftbtn" style="width:100%;margin-bottom:30px">صفّر عدّاد النهاردة</button>');
      reset.onclick = function () { st.n = 0; jset('ce8.salawat', st); head.textContent = '٠ من ' + ar(st.goal) + ' النهاردة'; };
      v.appendChild(reset);
    });
  } };

  /* ================= ٤) بطاقة اليوم ================= */
  var F4 = { key: 'ce8_daily', title: 'بطاقة اليوم', sub: 'آية وحديث وذكر واسم', run: function () {
    fscreen('بطاقة اليوم', function (v) {
      var d = new Date();
      var seed = d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
      var T = (W.QTEXT && W.QTEXT.s) ? W.QTEXT.s : [];
      touch();
      v.appendChild(el('<div class="fthint">' + ar(d.getDate()) + '/' + ar(d.getMonth() + 1) + '/' + ar(d.getFullYear()) + '</div>'));
      if (T.length) {
        var s = (seed % T.length) + 1;
        while (!T[s - 1] || !T[s - 1].length) s = (s % T.length) + 1;
        var a = (seed % T[s - 1].length) + 1;
        v.appendChild(el('<div class="ftcard"><div class="ftq">آية اليوم</div><div class="fta" style="font-size:17px;line-height:2.2;margin-top:6px">' + esc(T[s - 1][a - 1]) + '</div><div class="fthint">' + esc(suraName(s)) + ' ' + ar(a) + '</div></div>'));
      }
      var H = hadithAll();
      if (H.length) {
        var h = H[seed % H.length];
        v.appendChild(el('<div class="ftcard"><div class="ftq">حديث اليوم</div><div class="fta" style="font-size:16px;line-height:2.1;margin-top:6px">' + esc(h.t) + '</div><div class="fthint">' + esc(h.s || '') + '</div></div>'));
      }
      var A = W.ASMA || [];
      if (A.length) {
        var n = A[seed % A.length];
        v.appendChild(el('<div class="ftcard"><div class="ftq">اسم اليوم: ' + esc(n.name) + '</div><div class="fta" style="font-size:15px;line-height:1.9;margin-top:6px;color:#8fe0b8">' + esc(n.meaning) + '</div></div>'));
      }
      var D = W.ADHKAR || [];
      if (D.length) {
        var k = D[seed % D.length];
        v.appendChild(el('<div class="ftcard"><div class="ftq">ذكر اليوم</div><div class="fta" style="font-size:16px;line-height:2.1;margin-top:6px">' + esc(k.t) + '</div></div>'));
      }
      v.appendChild(el('<div style="height:30px"></div>'));
    });
  } };

  /* ================= ٥) نوتة تدبر ================= */
  var F5 = { key: 'ce8_notes', title: 'نوتة تدبر', sub: 'اكتب ملاحظاتك على الآيات', run: function () {
    fscreen('نوتة تدبر', function (v) {
      var notes = jget('ce8.notes', []) || [];
      v.appendChild(el('<div class="fthint">' + ar(notes.length) + ' ملاحظة محفوظة على الجهاز.</div>'));
      var ref = el('<input class="ftinp" placeholder="الموضع (مثال: الكهف ١٠)" style="width:100%;padding:10px;border-radius:10px;border:1px solid #2a4a3a;background:#0f1a15;color:#eaf7f0;margin-bottom:8px">');
      var txt = el('<textarea class="ftinp" placeholder="ملاحظتك…" style="width:100%;min-height:90px;padding:10px;border-radius:10px;border:1px solid #2a4a3a;background:#0f1a15;color:#eaf7f0;margin-bottom:8px"></textarea>');
      v.appendChild(ref); v.appendChild(txt);
      var add = el('<button class="ftbtn" style="width:100%;margin-bottom:14px">احفظ الملاحظة</button>');
      add.onclick = function () {
        var r = String(ref.value || '').trim(), t = String(txt.value || '').trim();
        if (!t) return;
        notes.push({ r: r, t: t, d: today() });
        jset('ce8.notes', notes); fclose(); F5.run();
      };
      v.appendChild(add);
      notes.slice().reverse().forEach(function (n, idx) {
        var realIdx = notes.length - 1 - idx;
        var card = el('<div class="ftcard"><div class="ftq" style="font-size:14px">' + esc(n.r || 'بدون موضع') + ' · ' + esc(n.d || '') + '</div>' +
          '<div class="fta" style="font-size:15px;line-height:1.9;white-space:pre-wrap;margin-top:6px">' + esc(n.t) + '</div></div>');
        var del = el('<button class="ftbtn" style="width:100%;margin-bottom:8px">امسح</button>');
        del.onclick = function () { notes.splice(realIdx, 1); jset('ce8.notes', notes); fclose(); F5.run(); };
        card.appendChild(del);
        v.appendChild(card);
      });
      v.appendChild(el('<div style="height:30px"></div>'));
    });
  } };

  /* ================= ٦) سلسلة الأيام ================= */
  var F6 = { key: 'ce8_streak', title: 'سلسلة الأيام', sub: 'كم يوم متواصل', run: function () {
    fscreen('سلسلة الأيام', function (v) {
      var n = touch();
      var st = jget('ce8.streak', { last: '', n: 0 }) || { last: '', n: 0 };
      v.appendChild(el('<div class="ftcard"><div class="ftq">سلسلتك</div>' +
        '<div class="fta" style="font-size:22px;color:#8fe0b8;line-height:2">' + ar(n) + ' يوم</div>' +
        '<div class="fthint">آخر يوم فتحت فيه التطبيق: ' + esc(st.last || '—') + '</div></div>'));
      v.appendChild(el('<div class="fthint">السلسلة بتزيد كل يوم تفتح فيه التطبيق. لو فوّت يوم، بترجع لواحد.</div>'));
      v.appendChild(el('<div style="height:30px"></div>'));
    });
  } };

  /* ================= ٧) لوحة تقدمي ================= */
  var F7 = { key: 'ce8_progress', title: 'لوحة تقدمي', sub: 'كل اللي خلصته في مكان واحد', run: function () {
    fscreen('لوحة تقدمي', function (v) {
      function n(k) { var x = jget(k, null); return Array.isArray(x) ? x.length : (x && typeof x === 'object' ? Object.keys(x).length : (typeof x === 'number' ? x : 0)); }
      var rows = [
        ['ورد ٣٠ يوم (أيام)', n('ce8.wird.done')],
        ['رحلة ٧ أيام (أيام)', n('ce4.trip.done')],
        ['خطة الختم (أيام)', n('ce5.khatma.done')],
        ['خطة الحفظ (أسابيع)', n('ce5.hifz.done')],
        ['سجدات علّمتها', n('ce2.sajdat')],
        ['أسئلة غلط', n('ce6.wrong')],
        ['ملاحظات تدبر', n('ce8.notes')],
        ['الصلاة على النبي النهاردة', (jget('ce8.salawat', { n: 0 }) || {}).n || 0]
      ];
      rows.forEach(function (r) {
        v.appendChild(el('<div class="ftrow">' + esc(r[0]) + ' <span class="fthint" style="display:inline">— ' + ar(r[1]) + '</span></div>'));
      });
      var st = jget('ce8.streak', { n: 0 }) || { n: 0 };
      v.appendChild(el('<div class="ftcard" style="margin-top:10px"><div class="ftq">السلسلة</div><div class="fta" style="font-size:18px;color:#8fe0b8">' + ar(st.n || 0) + ' يوم</div></div>'));
      v.appendChild(el('<div class="fthint">الأرقام دي محفوظة على الجهاز، ومش بتطلع لأي حد.</div>'));
      v.appendChild(el('<div style="height:30px"></div>'));
    });
  } };

  /* ================= التسجيل ================= */
  var FS = [F1, F2, F3, F4, F5, F6, F7];
  function reg() {
    var arr = W.__FT_FEATURES;
    if (!arr) return false;
    FS.forEach(function (f) {
      var idx = -1;
      for (var i = 0; i < arr.length; i++) { if (arr[i] && arr[i].key === f.key) { idx = i; break; } }
      if (idx >= 0) arr[idx] = f; else arr.push(f);
    });
    return true;
  }
  if (!reg()) {
    var tries = 0;
    var iv = setInterval(function () { if (reg() || ++tries > 200) clearInterval(iv); }, 50);
    try { document.addEventListener('DOMContentLoaded', reg); } catch (e) {}
    try { W.addEventListener('load', reg); } catch (e) {}
  }
})(window);
