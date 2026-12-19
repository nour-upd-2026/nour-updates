/* سماع القصة: قارئ صوتي للقصص — تشغيل/وقف، سرعة، جملة جملة، وتقدّم ظاهر. أوفلاين (بيستخدم صوت الجهاز). */
(function () {
  'use strict';
  var W = window;
  if (W.__NOOR_STORYAUDIO__) return;
  W.__NOOR_STORYAUDIO__ = 1;

  function el(h) { var d = document.createElement('div'); d.innerHTML = String(h).trim(); return d.firstChild; }
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ar(n) { try { return Number(n).toLocaleString('ar-EG'); } catch (e) { return String(e); } }
  var TTS = !!(W.speechSynthesis && W.SpeechSynthesisUtterance);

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
  function closeTop() { stop(); var ov = stack.pop(); if (ov && ov.parentNode) ov.parentNode.removeChild(ov); }
  function closeAll() { stop(); while (stack.length) { var ov = stack.pop(); if (ov && ov.parentNode) ov.parentNode.removeChild(ov); } }

  var playing = false, cur = -1, rate = 1, onEnd = null;
  function stop() { playing = false; onEnd = null; try { if (TTS) W.speechSynthesis.cancel(); } catch (e) {} }
  function say(text, cb) {
    if (!TTS) { cb && cb(); return false; }
    try {
      W.speechSynthesis.cancel();
      var u = new W.SpeechSynthesisUtterance(String(text));
      u.lang = 'ar-EG'; u.rate = rate;
      u.onend = function () { cb && cb(); };
      u.onerror = function () { cb && cb(); };
      W.speechSynthesis.speak(u);
      return true;
    } catch (e) { cb && cb(); return false; }
  }
  function sentences(t) {
    return String(t || '').replace(/\s+/g, ' ').split(/(?<=[\.\!\?\؟\:\u06D4])\s+/).map(function (x) { return x.trim(); }).filter(function (x) { return x.length > 1; });
  }

  function play(story, body, idx0) {
    var ss = sentences(story.body);
    if (!ss.length) return;
    cur = idx0 || 0; playing = true;
    function step() {
      if (!playing) return;
      if (cur >= ss.length) { playing = false; if (body) body.querySelector('#nw') && (body.querySelector('#nw').style.display = ''); return; }
      if (body) {
        var p = body.querySelector('#prog'); if (p) p.textContent = 'جملة ' + ar(cur + 1) + ' من ' + ar(ss.length);
        var t = body.querySelector('#now'); if (t) t.textContent = ss[cur];
      }
      var ok = say(ss[cur], function () { if (!playing) return; cur++; step(); });
      if (!ok) { playing = false; }
    }
    step();
  }

  function open(story) {
    screen(story.title, function (body) {
      var box = el('<div class="socard"><div class="somid">' + esc(story.title) + '</div>'
        + '<div id="prog" class="somuted">جاهز للتشغيل</div>'
        + '<div id="now" class="sotxt" style="margin:8px 0;min-height:40px"></div>'
        + '<div id="ctl" style="display:flex;flex-wrap:wrap;gap:6px"></div>'
        + '<div class="sotxt" style="white-space:pre-wrap;margin-top:10px;font-size:14px;opacity:.85">' + esc(story.body || '') + '</div></div>');
      body.appendChild(box);
      var ctl = box.querySelector('#ctl');
      if (!TTS) {
        body.appendChild(el('<div class="fthint">الصوت مش متاح على الجهاز ده. القراءة النصية شغالة عادي.</div>'));
        return;
      }
      var pb = el('<button class="ftbtn">شغّل</button>');
      var sb = el('<button class="ftbtn ghost">وقف</button>');
      var rb = el('<button class="ftbtn ghost">من الأول</button>');
      var sp = el('<button class="ftbtn ghost">سرعة ١×</button>');
      pb.onclick = function () { if (playing) { stop(); } play(story, body, cur > 0 ? cur : 0); pb.textContent = 'شغّال…'; };
      sb.onclick = function () { stop(); pb.textContent = 'كمّل'; };
      rb.onclick = function () { stop(); cur = 0; play(story, body, 0); pb.textContent = 'شغّال…'; };
      sp.onclick = function () {
        rate = rate >= 1.4 ? 0.8 : +(rate + 0.2).toFixed(1);
        sp.textContent = 'سرعة ' + (rate === 1 ? '١' : rate === 0.8 ? '٠٫٨' : rate === 1.2 ? '١٫٢' : rate === 1.4 ? '١٫٤' : '١٫٦') + '×';
        if (playing) { stop(); play(story, body, cur); }
      };
      ctl.appendChild(pb); ctl.appendChild(sb); ctl.appendChild(rb); ctl.appendChild(sp);
      var nxt = el('<button class="ftbtn ghost" id="nw">القصة اللي بعدها</button>');
      nxt.onclick = function () {
        stop();
        var L = (W.QASAS || []).filter(function (s) { return s && s.title; });
        var i = L.indexOf(story);
        var n = L[(i + 1) % L.length];
        if (n) { closeTop(); open(n); }
      };
      body.appendChild(nxt);
    });
  }

  function main() {
    var L = (W.QASAS || []).filter(function (s) { return s && s.title; });
    screen('سماع القصة', function (body) {
      var box = el('<div class="socard"><div class="somid">اختار قصة تسمعها (' + ar(L.length) + ')</div>'
        + '<div class="somuted" style="margin-bottom:8px">' + (TTS ? 'بيتقرأ بصوت الجهاز، جملة جملة.' : 'الصوت مش متاح على الجهاز ده — بس النص شغال.') + '</div><div id="lst"></div></div>');
      body.appendChild(box);
      var lst = box.querySelector('#lst'), h = '';
      L.forEach(function (s, i) { h += '<div class="soitem" data-i="' + i + '"><div class="son"><b>' + esc(s.title) + '</b><span class="sotag">' + ar(sentences(s.body).length) + ' جملة</span></div></div>'; });
      lst.innerHTML = h;
      Array.prototype.forEach.call(lst.querySelectorAll('[data-i]'), function (d) {
        d.onclick = function () { open(L[+d.getAttribute('data-i')]); };
      });
    });
  }

  if (!W.__FT_FEATURES) W.__FT_FEATURES = [];
  W.__FT_FEATURES.push({ key: 'storyaudio', title: 'سماع القصة', sub: 'اقرأ القصة بصوت', run: main });
})();
