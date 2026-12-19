/* قارئ سريع: بيعرض الكارت كلمة كلمة بسرعة تتحكم فيها، عشان القراءة تبقى أسرع وأركّز — أوفلاين.
   التخزين: feat.rapidreader */
(function () {
  'use strict';
  var W = window;
  if (W.__NOOR_RAPIDREADER__) return;
  W.__NOOR_RAPIDREADER__ = 1;

  function el(h) { var d = document.createElement('div'); d.innerHTML = String(h).trim(); return d.firstChild; }
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ar(n) { try { return Number(n).toLocaleString('ar-EG'); } catch (e) { return String(n); } }
  function jget(k, d) { try { var v = W.localStorage.getItem(k); return (v === null || v === undefined) ? d : JSON.parse(v); } catch (e) { return d; } }
  function jset(k, v) { try { W.localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  var timers = [];
  var stack = [];
  function stopTimers() { for (var i = 0; i < timers.length; i++) { try { clearInterval(timers[i]); } catch (e) {} } timers = []; }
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
  function closeTop() { stopTimers(); var ov = stack.pop(); if (ov && ov.parentNode) ov.parentNode.removeChild(ov); }
  function closeAll() { stopTimers(); while (stack.length) { var ov = stack.pop(); if (ov && ov.parentNode) ov.parentNode.removeChild(ov); } }
  function rerun(fn) { closeAll(); fn(); }

  var KEY = 'feat.rapidreader';
  function cfg() {
    var c = jget(KEY, null);
    if (!c || typeof c !== 'object') c = {};
    if (!c.ms || c.ms < 100 || c.ms > 1200) c.ms = 320;
    if (typeof c.k !== 'string') c.k = '';
    if (typeof c.i !== 'number') c.i = 0;
    return c;
  }
  function saveCfg(c) { jset(KEY, c); }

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
  function cardText(k, i) {
    var c = cardAt(k, i);
    if (!c) return '';
    return c.q + (c.a ? ' — ' + c.a : '');
  }

  function main() {
    screen('قارئ سريع', function (v) {
      v.innerHTML = '';
      var c = cfg();
      v.appendChild(el('<div class="ftpill">السرعة: ' + ar(Math.round(1000 / c.ms * 10) / 10) + ' كلمة في الثانية</div>'));
      v.appendChild(el('<div class="fthint">بيطلع الكارت كلمة كلمة في وسط الشاشة. توقف وتكمل وقت ما تحب، وتغيّر السرعة من هنا.</div>'));

      var speeds = [[600, 'بطيء'], [400, 'متوسط'], [280, 'سريع'], [180, 'أسرع']];
      var row = el('<div class="ftrow" style="gap:6px"></div>');
      speeds.forEach(function (s) {
        var b = el('<button class="ftbtn' + (c.ms === s[0] ? '' : ' ghost') + '">' + s[1] + '</button>');
        b.onclick = function () { var c2 = cfg(); c2.ms = s[0]; saveCfg(c2); rerun(main); };
        row.appendChild(b);
      });
      v.appendChild(row);

      var b1 = el('<button class="ftbtn">ابدأ من قسم</button>');
      b1.onclick = function () { pickScreen(); };
      v.appendChild(b1);

      if (c.k) {
        var b2 = el('<button class="ftbtn ghost">كمّل من ' + esc(secName(c.k, c.i)) + ' · كارت ' + ar(c.i + 1) + '</button>');
        b2.onclick = function () { readScreen(c.k, c.i); };
        v.appendChild(b2);
      }
    });
  }

  function pickScreen() {
    screen('اختار قسم', function (v) {
      v.innerHTML = '';
      var meta = (W.SECMETA || {}).k || [], i, shown = 0;
      for (i = 0; i < meta.length && shown < 80; i++) {
        var b = bankOf(meta[i][0]);
        if (!b) continue;
        shown++;
        var row = el('<div class="ftrow"><span class="t">' + esc(meta[i][1]) + '</span><span class="c">' + ar(b.n) + ' كارت</span></div>');
        row.setAttribute('data-k', meta[i][0]);
        row.onclick = function () { readScreen(this.getAttribute('data-k'), 0); };
        v.appendChild(row);
      }
      if (!shown) v.appendChild(el('<div class="fthint">مفيش بنوك محتوى في النسخة دي.</div>'));
    });
  }

  function readScreen(k, idx) {
    screen('قارئ سريع', function (v) {
      v.innerHTML = '';
      var b = bankOf(k);
      if (!b) { v.appendChild(el('<div class="fthint">القسم مش موجود.</div>')); return; }
      if (idx < 0) idx = 0;
      if (idx >= b.n) { v.appendChild(el('<div class="fthint">خلصت كروت القسم ده.</div>')); return; }
      var c = cfg();
      c.k = k; c.i = idx; saveCfg(c);

      var text = cardText(k, b.kind, idx);
      var words = String(text).replace(/\s+/g, ' ').trim().split(' ');
      var at = 0, playing = 0, timer = null;

      v.appendChild(el('<div class="ftpill">' + esc(secName(k)) + ' · كارت ' + ar(idx + 1) + ' من ' + ar(b.n) + ' · ' + ar(words.length) + ' كلمة</div>'));
      var box = el('<div class="ftcard" style="min-height:120px;display:flex;align-items:center;justify-content:center;text-align:center"><div class="ftq" id="w" style="font-size:26px;line-height:1.8">' + esc(words[0] || '') + '</div></div>');
      v.appendChild(box);
      var full = el('<div class="fthint" id="full" style="display:none">' + esc(text) + '</div>');
      v.appendChild(full);

      var ctrl = el('<div class="ftrow" style="gap:6px"></div>');
      var play = el('<button class="ftbtn">شغّل</button>');
      var wEl = function () { return v.querySelector('#w'); };
      function paint() { var w = wEl(); if (w) w.textContent = words[at] || ''; }
      function tick() {
        at++;
        if (at >= words.length) { stop(); var f = v.querySelector('#full'); if (f) f.style.display = ''; return; }
        paint();
      }
      function stop() {
        if (timer) { clearInterval(timer); timer = null; }
        playing = 0;
        play.textContent = 'شغّل';
      }
      play.onclick = function () {
        if (playing) { stop(); return; }
        if (at >= words.length - 1) at = 0;
        playing = 1; play.textContent = 'وقّف';
        timer = setInterval(tick, cfg().ms);
        timers.push(timer);
      };
      ctrl.appendChild(play);

      var back = el('<button class="ftbtn ghost">كلمة قبل</button>');
      back.onclick = function () { stop(); at = Math.max(0, at - 1); paint(); };
      var fwd = el('<button class="ftbtn ghost">كلمة بعد</button>');
      fwd.onclick = function () { stop(); at = Math.min(words.length - 1, at + 1); paint(); };
      ctrl.appendChild(back); ctrl.appendChild(fwd);
      v.appendChild(ctrl);

      var nav = el('<div class="ftrow" style="gap:6px"></div>');
      var prevC = el('<button class="ftbtn">الكارت السابق</button>');
      prevC.onclick = function () { rerun(function () { readScreen(k, idx - 1); }); };
      var nextC = el('<button class="ftbtn">الكارت التالي</button>');
      nextC.onclick = function () { rerun(function () { readScreen(k, idx + 1); }); };
      nav.appendChild(prevC); nav.appendChild(nextC);
      v.appendChild(nav);
      v.appendChild(el('<div class="fthint">لما الكلمات تخلص، النص كامل بيظهر تحت.</div>'));
    });
  }

  var registered = 0;
  function reg() {
    if (registered) return true;
    var arr = W.__FT_FEATURES;
    if (!arr) return false;
    arr.push({ key: 'rapidreader', title: 'قارئ سريع', sub: 'الكارت كلمة كلمة بسرعة تتحكم فيها', run: main });
    registered = 1;
    return true;
  }
  if (!reg()) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', reg);
    var tries = 0, t = setInterval(function () { if (reg() || ++tries > 200) clearInterval(t); }, 50);
  }
})();
