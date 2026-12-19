/* وضع الأسئلة: اختبار سريع من أي قسم — ١٠ أسئلة، تصحيح فوري وتفسير، ونتيجة وأفضل نتيجة محفوظة. أوفلاين. */
(function () {
  'use strict';
  var W = window;
  if (W.__NOOR_QUIZMODE__) return;
  W.__NOOR_QUIZMODE__ = 1;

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
    ov.appendChild(bar); ov.appendChild(body); document.body.appendChild(ov); stack.push(ov);
    bar.querySelector('.ftback').onclick = function () { closeTop(); };
    bar.querySelector('.ftx').onclick = function () { closeAll(); };
    try { build(body, ov); } catch (e) { body.appendChild(el('<div class="fthint">حصل خطأ في الشاشة: ' + esc(e.message) + '</div>')); }
    return ov;
  }
  function closeTop() { var ov = stack.pop(); if (ov && ov.parentNode) ov.parentNode.removeChild(ov); }
  function closeAll() { while (stack.length) { var ov = stack.pop(); if (ov && ov.parentNode) ov.parentNode.removeChild(ov); } }

  function secList() {
    var m = (W.SECMETA || {}).k || [], p = (W.SECMETA || {}).p || [], out = [], i;
    for (i = 0; i < m.length; i++) if (m[i] && m[i][2] >= 4) out.push({ id: m[i][0], name: m[i][1], n: m[i][2] });
    for (i = 0; i < p.length; i++) if (p[i] && p[i][2] >= 4) out.push({ id: p[i][0], name: p[i][1], n: p[i][2] });
    return out;
  }
  function cardsOf(sid) {
    var S = (W.MCQ_K || {})['cards_40'], SEC = W.SECTIONS || {}, pr = SEC['cards_40'] || [], out = [];
    if (!S || !S.s || !S.r) return out;
    for (var i = 0; i < S.r.length; i++) {
      if (pr[i * 2] !== sid) continue;
      var r = S.r[i];
      var w = (r[2] || []).map(function (k) { return S.s[k] || ''; }).filter(Boolean);
      out.push({ q: S.s[r[0]] || '', a: S.s[r[1]] || '', w: w, e: r[3] >= 0 ? (S.s[r[3]] || '') : '' });
    }
    return out;
  }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  function start(sid, name, count) {
    var qs = shuffle(cardsOf(sid).slice()).slice(0, count);
    if (!qs.length) { screen(name, function (b) { b.appendChild(el('<div class="soempty">مفيش أسئلة كفاية في القسم ده.</div>')); }); return; }
    var i = 0, right = 0, wrong = 0;
    var best = jget('qm.best', {});
    screen('اختبار: ' + name, function (body) {
      var box = el('<div></div>'); body.appendChild(box);
      function draw() {
        if (i >= qs.length) return finish();
        var c = qs[i];
        var opts = shuffle([{ t: c.a, ok: 1 }].concat(c.w.slice(0, 3).map(function (t) { return { t: t, ok: 0 }; })));
        box.innerHTML = '<div class="socard"><div class="somid">سؤال ' + ar(i + 1) + ' من ' + ar(qs.length) + ' · صح ' + ar(right) + ' / غلط ' + ar(wrong) + '</div>'
          + '<div class="sotxt" style="font-weight:700;margin-bottom:10px">' + esc(c.q) + '</div><div id="opts"></div>'
          + '<div id="fb" style="margin-top:10px"></div></div>';
        var op = box.querySelector('#opts');
        opts.forEach(function (o) {
          var b = el('<button class="ftbtn ghost" style="display:block;width:100%;text-align:right;margin:6px 0">' + esc(o.t) + '</button>');
          b.onclick = function () { answer(o, op, box, c); };
          op.appendChild(b);
        });
      }
      function answer(o, op, box, c) {
        Array.prototype.forEach.call(op.querySelectorAll('button'), function (b) { b.disabled = true; b.style.opacity = 0.55; });
        var fb = box.querySelector('#fb');
        if (o.ok) { right++; fb.innerHTML = '<div style="color:#25d08c;font-weight:700">صح \u2713</div>' + (c.e ? '<div class="somuted" style="margin-top:6px">' + esc(c.e) + '</div>' : ''); }
        else { wrong++; fb.innerHTML = '<div style="color:#ff6b6b;font-weight:700">غلط — الصح: ' + esc(c.a) + '</div>' + (c.e ? '<div class="somuted" style="margin-top:6px">' + esc(c.e) + '</div>' : ''); }
        var nx = el('<button class="ftbtn">' + (i + 1 >= qs.length ? 'شوف النتيجة' : 'السؤال اللي بعده') + '</button>');
        nx.onclick = function () { i++; draw(); };
        fb.appendChild(nx);
      }
      function finish() {
        var pct = Math.round(right * 100 / qs.length);
        var old = best[sid] || 0;
        if (pct > old) { best[sid] = pct; jset('qm.best', best); }
        box.innerHTML = '<div class="socard"><div class="somid">النتيجة</div>'
          + '<div class="sotxt" style="font-size:24px;font-weight:800">' + ar(right) + ' / ' + ar(qs.length) + ' · ' + ar(pct) + '%</div>'
          + '<div class="somuted" style="margin:8px 0">أفضل نتيجة في القسم: ' + ar(best[sid] || 0) + '%</div></div>';
        var again = el('<button class="ftbtn">جرّب تاني</button>');
        again.onclick = function () { closeAll(); start(sid, name, count); };
        var other = el('<button class="ftbtn ghost">قسم تاني</button>');
        other.onclick = function () { closeAll(); pick(); };
        box.appendChild(again); box.appendChild(other);
      }
      draw();
    });
  }

  function pick() {
    var L = secList();
    screen('وضع الأسئلة', function (body) {
      var box = el('<div class="socard"><div class="somid">اختار قسم (' + ar(L.length) + ')</div>'
        + '<div class="somuted" style="margin-bottom:8px">١٠ أسئلة من القسم، تصحيح فوري وتفسير.</div><div id="lst"></div></div>');
      body.appendChild(box);
      var lst = box.querySelector('#lst'), h = '';
      L.forEach(function (s, i) { h += '<div class="soitem" data-i="' + i + '"><div class="son"><b>' + esc(s.name) + '</b><span class="sotag">' + ar(s.n) + '</span></div></div>'; });
      lst.innerHTML = h;
      Array.prototype.forEach.call(lst.querySelectorAll('[data-i]'), function (d) {
        d.onclick = function () { var s = L[+d.getAttribute('data-i')]; start(s.id, s.name, 10); };
      });
    });
  }

  if (!W.__FT_FEATURES) W.__FT_FEATURES = [];
  W.__FT_FEATURES.push({ key: 'quizmode', title: 'وضع الأسئلة', sub: 'اختبار ١٠ أسئلة من أي قسم', run: pick });
})();
