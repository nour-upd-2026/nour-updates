/* تنبيه قصة اليوم: قصة واحدة كل يوم بتتغير لوحدها، مع وقت تنبيه بيتحفظ، وبانر لما تفتح التطبيق. أوفلاين. */
(function () {
  'use strict';
  var W = window;
  if (W.__NOOR_STORYALERT__) return;
  W.__NOOR_STORYALERT__ = 1;

  function el(h) { var d = document.createElement('div'); d.innerHTML = String(h).trim(); return d.firstChild; }
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ar(n) { try { return Number(n).toLocaleString('ar-EG'); } catch (e) { return String(e); } }
  function jget(k, d) { try { var v = W.localStorage.getItem(k); return (v === null || v === undefined) ? d : JSON.parse(v); } catch (e) { return d; } }
  function jset(k, v) { try { W.localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  var KEY = 'feat.storyalert';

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

  function stories() { return (W.QASAS || []).filter(function (s) { return s && s.title; }); }
  function todayKey(d) { d = d || new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function dayNum(d) { d = d || new Date(); return Math.floor(new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() / 86400000); }
  function storyFor(d) { var L = stories(); if (!L.length) return null; return L[((dayNum(d) % L.length) + L.length) % L.length]; }
  function st() { var s = jget(KEY, null); if (!s || typeof s !== 'object') s = {}; if (!s.read) s.read = {}; if (s.hour === undefined) s.hour = 8; if (s.on === undefined) s.on = 1; return s; }
  function save(s) { jset(KEY, s); }

  function markRead() { var s = st(); s.read[todayKey()] = 1; save(s); }

  function showStory(d, label) {
    var s = storyFor(d);
    if (!s) { screen('قصة اليوم', function (b) { b.appendChild(el('<div class="soempty">مفيش قصص متاحة.</div>')); }); return; }
    screen(label || 'قصة اليوم', function (b) {
      b.innerHTML = '<div class="socard"><div class="somid">' + esc(s.title) + '</div>'
        + '<div class="sotxt" style="white-space:pre-wrap">' + esc(s.body || '') + '</div></div>';
      var done = el('<button class="ftbtn">تم القراءة \u2713</button>');
      done.onclick = function () { markRead(); done.textContent = 'اتسجلت \u2713'; };
      var aud = el('<button class="ftbtn ghost">اسمعها بصوت</button>');
      aud.onclick = function () {
        var f = (W.__FT_FEATURES || []).filter(function (x) { return x.key === 'storyaudio'; })[0];
        if (f && f.run) f.run();
        else b.appendChild(el('<div class="fthint">ميزة السماع مش متاحة.</div>'));
      };
      b.appendChild(done); b.appendChild(aud);
      markRead();
    });
  }

  function main() {
    var s = st(), tk = todayKey();
    screen('قصة اليوم', function (body) {
      var y = new Date(); y.setDate(y.getDate() - 1);
      var t = new Date(); t.setDate(t.getDate() + 1);
      var cur = storyFor(new Date());
      var box = el('<div class="socard"><div class="somid">قصة اليوم</div>'
        + '<div class="sotxt" style="font-weight:700;margin-bottom:6px">' + esc(cur ? cur.title : '—') + '</div>'
        + '<div class="somuted">' + (s.read[tk] ? 'قريتها النهاردة \u2713' : 'لسه مقريتهاش النهاردة') + ' · وقت التنبيه ' + ar(s.hour) + ':٠٠</div>'
        + '<div id="row" style="margin-top:10px"></div></div>');
      body.appendChild(box);
      var row = box.querySelector('#row');
      var b1 = el('<button class="ftbtn">افتح قصة اليوم</button>');
      b1.onclick = function () { showStory(new Date(), 'قصة اليوم'); };
      var b2 = el('<button class="ftbtn ghost">قصة أمس</button>');
      b2.onclick = function () { showStory(y, 'قصة أمس'); };
      var b3 = el('<button class="ftbtn ghost">قصة بكرة</button>');
      b3.onclick = function () { showStory(t, 'قصة بكرة'); };
      row.appendChild(b1); row.appendChild(b2); row.appendChild(b3);

      var set = el('<div class="socard"><div class="somid">وقت التنبيه</div><div id="hrs" style="display:flex;flex-wrap:wrap;gap:6px"></div>'
        + '<div class="somuted" style="margin-top:8px">لما تفتح التطبيق بعد الوقت ده وقصة اليوم لسه مقريتش، بيظهرلك بانر فوق.</div></div>');
      body.appendChild(set);
      var hrs = set.querySelector('#hrs');
      [5, 6, 7, 8, 9, 12, 15, 18, 20, 22].forEach(function (h) {
        var b = el('<button class="ftbtn' + (s.hour === h ? '' : ' ghost') + '" style="padding:6px 10px;font-size:13px">' + ar(h) + '</button>');
        b.onclick = function () { var x = st(); x.hour = h; save(x); closeAll(); main(); };
        hrs.appendChild(b);
      });
      var tgl = el('<button class="ftbtn ghost" style="margin-top:8px">' + (s.on ? 'اقفل التنبيه' : 'شغّل التنبيه') + '</button>');
      tgl.onclick = function () { var x = st(); x.on = x.on ? 0 : 1; save(x); closeAll(); main(); };
      set.appendChild(tgl);
    });
  }

  /* بانر عند الفتح، مرة واحدة في اليوم */
  function maybeBanner() {
    try {
      var s = st();
      if (!s.on) return;
      var now = new Date(), tk = todayKey();
      if (s.read[tk]) return;
      if (now.getHours() < (s.hour || 8)) return;
      if (s.shownOn === tk) return;
      var cur = storyFor(new Date());
      if (!cur) return;
      var b = el('<div class="fthint" style="position:fixed;left:10px;right:10px;bottom:14px;z-index:700;background:#1b2a22;border:1px solid #25d08c;border-radius:14px;padding:12px;box-shadow:0 6px 24px rgba(0,0,0,.45)">'
        + '<div style="font-weight:800;margin-bottom:4px">قصة اليوم جاهزة: ' + esc(cur.title) + '</div>'
        + '<div class="somuted" style="margin-bottom:8px">دوس تفتحها، أو اقفل الرسالة.</div></div>');
      var open = el('<button class="ftbtn">افتح القصة</button>');
      open.onclick = function () { if (b.parentNode) b.parentNode.removeChild(b); showStory(new Date(), 'قصة اليوم'); };
      var x = el('<button class="ftbtn ghost">تمام</button>');
      x.onclick = function () { if (b.parentNode) b.parentNode.removeChild(b); };
      b.appendChild(open); b.appendChild(x);
      document.body.appendChild(b);
      var st2 = st(); st2.shownOn = tk; save(st2);
      setTimeout(function () { if (b.parentNode) b.parentNode.removeChild(b); }, 12000);
    } catch (e) {}
  }
  if (document.readyState === 'complete' || document.readyState === 'interactive') setTimeout(maybeBanner, 2500);
  else document.addEventListener('DOMContentLoaded', function () { setTimeout(maybeBanner, 2500); });

  if (!W.__FT_FEATURES) W.__FT_FEATURES = [];
  W.__FT_FEATURES.push({ key: 'storyalert', title: 'تنبيه قصة اليوم', sub: 'قصة كل يوم ووقت تنبيه', run: main });
})();
