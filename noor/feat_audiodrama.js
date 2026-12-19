/* feat_audiodrama.js — دراما صوتية لقصص الأنبياء من QASAS.
   كل قصة بتتقسّم مشاهد، والمشهد بيتقرا بمحرك النطق العربي اللي على الجهاز (أوفلاين).
   ملف مستقل: مابيلمسش feat.js ولا app.js ولا أي ملف موجود. التخزين تحت feat.audiodrama. */
(function () {
  'use strict';
  var W = window;
  if (W.__FT_AUDIODRAMA__) return;
  W.__FT_AUDIODRAMA__ = 1;
  var AR = '٠١٢٣٤٥٦٧٨٩';
  function ad(s) { return String(s).replace(/[0-9]/g, function (c) { return AR.charAt(+c); }); }
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function el(h) { var d = document.createElement('div'); d.innerHTML = String(h).trim(); return d.firstChild; }
  function btn(l, g) { return el('<button class="ftbtn' + (g ? ' ghost' : '') + '">' + esc(l) + '</button>'); }
  function store(k, v) {
    try {
      if (v === undefined) { var x = W.localStorage.getItem('feat.' + k); return x ? JSON.parse(x) : null; }
      W.localStorage.setItem('feat.' + k, JSON.stringify(v)); return v;
    } catch (e) { return null; }
  }
  var stack = [];
  function screen(t, build) {
    var ov = el('<div class="ftov"></div>');
    var bar = el('<div class="ftbar"><button class="ftback" aria-label="رجوع">\u2039</button><div class="fttitle">' + esc(t) + '</div><button class="ftx" aria-label="قفل">\u00D7</button></div>');
    var body = el('<div class="ftbody"></div>');
    ov.appendChild(bar); ov.appendChild(body); document.body.appendChild(ov); stack.push(ov);
    bar.querySelector('.ftback').onclick = function () { closeTop(); };
    bar.querySelector('.ftx').onclick = function () { closeAll(); };
    try { build(body, ov); } catch (e) { body.appendChild(el('<div class="fthint">افتح الشاشة تاني.</div>')); }
    return ov;
  }
  function closeTop() { var ov = stack.pop(); if (ov && ov.parentNode) ov.parentNode.removeChild(ov); }
  function closeAll() { while (stack.length) closeTop(); }

  /* ---------- الصوت ---------- */
  var TTS = !!(W.speechSynthesis && W.SpeechSynthesisUtterance);
  var playing = false, timer = null;
  function stopAll() { playing = false; if (timer) { clearTimeout(timer); timer = null; } try { if (TTS) W.speechSynthesis.cancel(); } catch (e) {} }
  function voiceFor(name) {
    var h = 0, s = String(name || '');
    for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 997;
    return { pitch: 0.85 + (h % 55) / 100, rate: 0.88 + ((h >> 3) % 17) / 100 };
  }
  function speak(text, name, rate, onend) {
    if (!TTS) { onend(); return false; }
    try {
      W.speechSynthesis.cancel();
      var u = new W.SpeechSynthesisUtterance(String(text).replace(/\([^)]*\)\s*$/, ''));
      var v = voiceFor(name);
      u.lang = 'ar-EG';
      u.pitch = Math.max(0.5, Math.min(2, v.pitch));
      u.rate = Math.max(0.5, Math.min(2, v.rate * (rate || 1)));
      u.onend = function () { onend(); };
      u.onerror = function () { onend(); };
      W.speechSynthesis.speak(u);
      return true;
    } catch (e) { onend(); return false; }
  }

  /* ---------- تقسيم المشاهد ---------- */
  var NAMES = ['إبليس', 'الشيطان', 'فرعون', 'هامان', 'قارون', 'جبريل', 'الملائكة', 'الملك', 'قومه', 'قوم', 'زوجته', 'امرأته', 'أبوه', 'أبيه', 'بنوه', 'أخوه', 'أخيه', 'السحرة', 'الناس'];
  function castOf(t) {
    var best = '', bn = 0;
    for (var i = 0; i < NAMES.length; i++) {
      var n = 0, p = 0;
      while ((p = t.indexOf(NAMES[i], p)) >= 0) { n++; p += NAMES[i].length; }
      if (n > bn) { bn = n; best = NAMES[i]; }
    }
    return best || 'الحكواتي';
  }
  function scenesOf(body) {
    var parts = String(body || '').split(/\n\s*\n/), out = [];
    for (var i = 0; i < parts.length; i++) {
      var t = parts[i].replace(/\s+$/, '');
      if (t.replace(/\s/g, '').length < 12) continue;
      out.push({ text: t, cast: castOf(t) });
    }
    return out;
  }
  function stories() {
    var q = W.QASAS || [], out = [];
    for (var i = 0; i < q.length; i++) out.push({ i: i, title: String(q[i].title || ''), scenes: scenesOf(q[i].body) });
    return out;
  }
  function castList(st) {
    var seen = {}, out = [];
    for (var i = 0; i < st.scenes.length; i++) {
      var c = st.scenes[i].cast;
      if (c !== 'الحكواتي' && !seen[c]) { seen[c] = 1; out.push(c); }
    }
    return out;
  }

  /* ---------- قائمة القصص ---------- */
  function listScreen() {
    stopAll();
    screen('دراما صوتية', function (v) {
      var SS = stories();
      if (!SS.length) { v.appendChild(el('<div class="fthint">قصص الأنبياء محتاجة ملف المحتوى QASAS وهو مش محمّل في النسخة دي.</div>')); return; }
      var pos = store('audiodrama.pos') || {}, done = store('audiodrama.done') || {};
      v.appendChild(el('<div class="fthint">' + ad(SS.length) + ' قصة، كل واحدة متقسّمة مشاهد. المشهد بيتقرا بصوت محرك النطق العربي على الجهاز، ولو الجهاز مش فيه محرك نطق الشاشة بتقدّم المشاهد بمؤقت وتفضل تقراها. كله من المحتوى اللي جوه التطبيق، مفيش تحميل من النت.</div>'));
      var dn = 0;
      for (var k in done) if (done[k]) dn++;
      v.appendChild(el('<div class="ftpill">خلصت ' + ad(dn) + ' قصة من ' + ad(SS.length) + '</div>'));
      if (pos.scene && SS[pos.story]) {
        var cont = btn('كمّل «' + String(SS[pos.story].title).slice(0, 24) + '» · مشهد ' + ad(pos.scene + 1));
        cont.onclick = function () { player(pos.story, pos.scene); };
        v.appendChild(cont);
      }
      var box = el('<div class="ftlist"></div>');
      for (var i = 0; i < SS.length; i++) {
        (function (idx) {
          var st = SS[idx];
          var mark = done[idx] ? ' · خلصت' : ((pos.story === idx && pos.scene) ? ' · مشهد ' + ad(pos.scene + 1) : '');
          var row = el('<div role="button" tabindex="0" class="ftrow"><span class="r">' + esc(st.title) + '</span><span class="c">' + ad(st.scenes.length) + ' مشهد' + mark + '</span></div>');
          row.onclick = function () { player(idx, 0); };
          row.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } };
          box.appendChild(row);
        })(i);
      }
      v.appendChild(box);
    });
  }

  /* ---------- المشغل ---------- */
  function player(si, from) {
    stopAll();
    var SS = stories(), st = SS[si];
    if (!st) { listScreen(); return; }
    var idx = Math.max(0, Math.min(st.scenes.length - 1, from || 0));
    var rate = 1, auto = true, rep = false;
    screen(st.title, function (v) {
      var head = el('<div></div>'), body = el('<div></div>'), foot = el('<div class="fthint"></div>');
      v.appendChild(head); v.appendChild(body); v.appendChild(foot);
      function save() { store('audiodrama.pos', { story: si, scene: idx, at: Date.now() }); }
      function finish() { var d = store('audiodrama.done') || {}; d[si] = 1; store('audiodrama.done', d); foot.textContent = 'خلصت القصة كلها ✔'; }
      function goNext() {
        if (idx < st.scenes.length - 1) { idx++; save(); draw(); } else finish();
      }
      function start() {
        var sc = st.scenes[idx];
        playing = true;
        var dur = Math.max(5000, Math.round(String(sc.text).split(/\s+/).length * 430 / rate));
        var fired = false;
        function after() {
          if (fired) return;
          fired = true;
          if (!playing) return;
          if (rep) { start(); return; }
          if (auto) { goNext(); } else { playing = false; }
        }
        if (TTS) {
          if (speak(sc.text, sc.cast, rate, after)) {
            timer = setTimeout(function () { if (playing && !fired) after(); }, dur + 12000);
            return;
          }
        }
        timer = setTimeout(after, dur);
      }
      function draw() {
        stopAll();
        var sc = st.scenes[idx];
        head.innerHTML = ''; body.innerHTML = '';
        head.appendChild(el('<div class="fthint">' + esc(st.title) + '</div>'));
        var dots = el('<div style="display:flex;gap:4px;flex-wrap:wrap;margin:0 0 10px"></div>');
        for (var d = 0; d < st.scenes.length; d++) {
          (function (di) {
            var dot = el('<span role="button" tabindex="0" style="width:26px;height:26px;border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:11px;cursor:pointer;border:1px solid ' + (di === idx ? '#25d08c' : 'rgba(255,255,255,.18)') + ';background:' + (di === idx ? 'rgba(37,208,140,.22)' : 'transparent') + '">' + ad(di + 1) + '</span>');
            dot.onclick = function () { idx = di; save(); draw(); };
            dot.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } };
            dots.appendChild(dot);
          })(d);
        }
        head.appendChild(dots);
        body.appendChild(el('<div class="ftpill">مشهد ' + ad(idx + 1) + ' من ' + ad(st.scenes.length) + ' · ' + esc(sc.cast) + '</div>'));
        body.appendChild(el('<div class="ftcard" style="font-size:19px;line-height:2.05">' + esc(sc.text) + '</div>'));
        var ctl = el('<div style="display:flex;gap:6px;flex-wrap:wrap;margin:6px 0"></div>');
        var play = btn('استمع للمشهد'); play.onclick = function () { start(); };
        var prev = btn('اللي قبله', true); prev.onclick = function () { if (idx > 0) { idx--; save(); draw(); } };
        var next = btn('اللي بعده', true); next.onclick = function () { goNext(); };
        ctl.appendChild(play); ctl.appendChild(prev); ctl.appendChild(next);
        body.appendChild(ctl);
        var opt = el('<div style="display:flex;gap:6px;flex-wrap:wrap;margin:2px 0 10px"></div>');
        var ab = el('<button class="ftpill" style="cursor:pointer">' + (auto ? 'تشغيل تلقائي: شغّال' : 'تشغيل تلقائي: مقفول') + '</button>');
        ab.onclick = function () { auto = !auto; draw(); };
        var rb = el('<button class="ftpill" style="cursor:pointer">السرعة: ' + (rate === 1 ? 'عادي' : (rate > 1 ? 'سريع' : 'هادي')) + '</button>');
        rb.onclick = function () { rate = rate === 1 ? 1.25 : (rate === 1.25 ? 0.8 : 1); draw(); };
        var pb = el('<button class="ftpill" style="cursor:pointer">' + (rep ? 'تكرار المشهد: شغّال' : 'تكرار المشهد: مقفول') + '</button>');
        pb.onclick = function () { rep = !rep; draw(); };
        opt.appendChild(ab); opt.appendChild(rb); opt.appendChild(pb);
        body.appendChild(opt);
        var cast = castList(st);
        if (cast.length) body.appendChild(el('<div class="fthint">أصوات القصة: ' + esc(cast.slice(0, 6).join(' · ')) + '</div>'));
        var fin = btn('خلصت القصة', true); fin.onclick = function () { finish(); };
        body.appendChild(fin);
        foot.textContent = TTS ? 'الصوت من محرك النطق العربي على الجهاز — شغال أوفلاين.' : 'الجهاز مش بيوفّر محرك نطق للتطبيق، فالمشاهد بتتقدّم بمؤقت وتفضل مقروءة.';
        save();
      }
      draw();
    });
  }

  /* ---------- التسجيل ---------- */
  var LIST = [{ key: 'audiodrama', title: 'دراما صوتية', sub: 'قصص الأنبياء مشاهد مشاهد بالصوت', run: listScreen }];
  function addTiles() {
    try {
      var g = document.getElementById('ftgrid');
      if (!g) return;
      for (var i = 0; i < LIST.length; i++) {
        var f = LIST[i];
        if (g.querySelector('[data-ft="' + f.key + '"]')) continue;
        var t = el('<div role="button" tabindex="0" class="tile" data-ft="' + f.key + '">' + esc(f.title) + '<small>' + esc(f.sub || '') + '</small></div>');
        (function (k) { t.onclick = function () { try { W.__FT_OPEN(k); } catch (e) {} }; t.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } }; })(f.key);
        g.appendChild(t);
      }
    } catch (e) {}
  }
  function reg() {
    var F = W.__FT_FEATURES;
    if (!F || !F.push || W.__FT_AUDIODRAMA_REG) return;
    W.__FT_AUDIODRAMA_REG = 1;
    for (var i = 0; i < LIST.length; i++) F.push(LIST[i]);
    try { if (W.__FT_ALL) W.__FT_ALL = F.slice(); } catch (e) {}
    addTiles();
  }
  if (W.__FT_FEATURES) reg();
  else { document.addEventListener('DOMContentLoaded', reg); W.addEventListener('load', reg); }
})();
