/* قراية مريحة — أوفلاين بالكامل.
   ملف مستقل: بيسجّل مميزاته في __FT_FEATURES بعد ما feat.js يجهز، وما بيعدّلش feat.js ولا app.js.
   التخزين: feat.ui_read */
(function () {
  'use strict';
  var W = window;
  if (W.__NOOR_UIREAD__) return;
  W.__NOOR_UIREAD__ = 1;

  function el(h) { var d = document.createElement('div'); d.innerHTML = String(h).trim(); return d.firstChild; }
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ar(n) { try { return Number(n).toLocaleString('ar-EG'); } catch (e) { return String(n); } }
  function jget(k, d) { try { var v = W.localStorage.getItem(k); return (v === null || v === undefined) ? d : JSON.parse(v); } catch (e) { return d; } }
  function jset(k, v) { try { W.localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  var KEY = 'feat.ui_read';
  var FS = [100, 110, 120, 135, 150];
  var LH = [[1.7, 'ضيق'], [1.95, 'عادي'], [2.25, 'واسع']];
  var PAPER = [['', 'افتراضي'], ['#fbf6e9', 'ورقي'], ['#f2e7d3', 'رملي'], ['#e8ecf1', 'رمادي']];
  var WIDTH = [[100, 'كامل'], [88, 'متوسط'], [74, 'ضيق']];

  function state() {
    var s = jget(KEY, null);
    if (!s || typeof s !== 'object') s = {};
    if (FS.indexOf(Number(s.fs)) < 0) s.fs = 100;
    var lhOk = false;
    for (var i = 0; i < LH.length; i++) if (Math.abs(LH[i][0] - Number(s.lh)) < 0.01) lhOk = true;
    if (!lhOk) s.lh = 1.95;
    if (typeof s.paper !== 'string') s.paper = '';
    if ([100, 88, 74].indexOf(Number(s.w)) < 0) s.w = 100;
    s.fs = Number(s.fs); s.w = Number(s.w); s.lh = Number(s.lh);
    return s;
  }
  function save(s) { jset(KEY, s); }

  var CSS = [
    'html.nui-read .qt{font-size:calc(1em * var(--nui-fs)) !important;line-height:var(--nui-lh) !important}',
    'html.nui-read .fb span,html.nui-read .fb,html.nui-read .exp,html.nui-read .answer,html.nui-read .dsec,html.nui-read .dsec div,html.nui-read .info,html.nui-read .verse .txt,html.nui-read .verse .taf,html.nui-read .story p,html.nui-read .refs{font-size:calc(1em * var(--nui-fs)) !important;line-height:var(--nui-lh) !important}',
    'html.nui-read .q,html.nui-read .verse,html.nui-read .story{max-width:var(--nui-w) !important;margin-left:auto !important;margin-right:auto !important}',
    'html.nui-read .nuiPaper{background:var(--nui-paper) !important;border-color:rgba(0,0,0,.12) !important}',
    'html.nui-read .nuiPaper,html.nui-read .nuiPaper .qt,html.nui-read .nuiPaper .exp,html.nui-read .nuiPaper .fb,html.nui-read .nuiPaper .fb span,html.nui-read .nuiPaper .answer,html.nui-read .nuiPaper .dsec,html.nui-read .nuiPaper .dsec div,html.nui-read .nuiPaper .info,html.nui-read .nuiPaper .meta,html.nui-read .nuiPaper .refs,html.nui-read .nuiPaper .verse .txt,html.nui-read .nuiPaper .story p{color:#20262d !important}'
  ].join('\n');

  function injectCss() {
    if (document.getElementById('nuiReadCss')) return;
    var st = document.createElement('style');
    st.id = 'nuiReadCss';
    st.textContent = CSS;
    document.head.appendChild(st);
  }

  function paintPaper() {
    var s = state(), night = false;
    try { night = document.documentElement.classList.contains('nui-night'); } catch (e) {}
    var on = !!s.paper && !night;
    var nodes = document.querySelectorAll('.q,.verse,.story');
    for (var i = 0; i < nodes.length; i++) {
      if (on) nodes[i].classList.add('nuiPaper');
      else nodes[i].classList.remove('nuiPaper');
    }
  }

  function apply() {
    var s = state();
    injectCss();
    var r = document.documentElement;
    r.style.setProperty('--nui-fs', String(s.fs / 100));
    r.style.setProperty('--nui-lh', String(s.lh));
    r.style.setProperty('--nui-w', (s.w >= 100 ? '100%' : (s.w + '%')));
    r.style.setProperty('--nui-paper', s.paper || 'transparent');
    try { r.classList.add('nui-read'); } catch (e) {}
    paintPaper();
    var mo = W.__nuiPaperMo;
    if (!mo && W.MutationObserver) {
      mo = new W.MutationObserver(function () { paintPaper(); });
      mo.observe(document.body, { childList: true, subtree: true });
      W.__nuiPaperMo = mo;
    }
  }
  apply();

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

  function chips(v, label, items, cur, onPick) {
    v.appendChild(el('<div class="fthint">' + esc(label) + '</div>'));
    var bar = el('<div style="display:flex;gap:6px;flex-wrap:wrap;margin:6px 0 12px"></div>');
    items.forEach(function (p) {
      var on = (String(p[0]) === String(cur));
      var b = el('<button class="ftbtn' + (on ? '' : ' ghost') + '" style="flex:1;min-width:70px">' + esc(p[1]) + '</button>');
      b.onclick = function () { onPick(p[0]); };
      bar.appendChild(b);
    });
    v.appendChild(bar);
  }

  function main() {
    screen('قراية مريحة', function (v) {
      v.innerHTML = '';
      var s = state();
      v.appendChild(el('<div class="ftpill">حجم النص ' + ar(s.fs) + '٪</div>'));
      v.appendChild(el('<div class="fthint">التغيير هنا بيمشي على شاشات النص الطويل بس: القراية والأحاديث والقصص. القوايم والأزرار بتفضل زي ما هي.</div>'));

      chips(v, 'حجم النص', FS.map(function (x) { return [x, ar(x) + '٪']; }), s.fs, function (x) {
        var s2 = state(); s2.fs = Number(x); save(s2); apply(); rerun(main);
      });
      chips(v, 'تباعد الأسطر', LH, s.lh, function (x) {
        var s2 = state(); s2.lh = Number(x); save(s2); apply(); rerun(main);
      });
      chips(v, 'لون الورق', PAPER, s.paper, function (x) {
        var s2 = state(); s2.paper = String(x); save(s2); apply(); rerun(main);
      });
      chips(v, 'عرض العمود', WIDTH, s.w, function (x) {
        var s2 = state(); s2.w = Number(x); save(s2); apply(); rerun(main);
      });

      v.appendChild(el('<div class="ftcard"><div class="ftq">مثال: كم عدد آيات القرآن الكريم؟</div><div class="fta">ستة آلاف ومئتان وستة وتلاتين آية، وده الرقم المتعارف عليه عند أهل العلم في عدّ الآي.</div></div>'));
      v.appendChild(el('<div class="fthint">المثال ده بيتغيّر معاك على طول، فبتشوف الحجم قبل ما تسيبه.</div>'));

      var r = el('<button class="ftbtn ghost">رجّع الافتراضي</button>');
      r.onclick = function () { save({ fs: 100, lh: 1.95, paper: '', w: 100 }); apply(); rerun(main); };
      v.appendChild(r);
    });
  }

  var registered = 0;
  function reg() {
    if (registered) return true;
    var arr = W.__FT_FEATURES;
    if (!arr) return false;
    arr.push({ key: 'ui_read', title: 'قراية مريحة', sub: 'حجم النص وتباعده ولون الورق', run: main });
    registered = 1;
    return true;
  }
  if (!reg()) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', reg);
    var tries = 0, t = setInterval(function () { if (reg() || ++tries > 200) clearInterval(t); }, 50);
  }
})();
