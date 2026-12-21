/* ============================================================
   نور الإيمان — تحسينات بصرية ٣ (ملف مستقل)
   - بولد ** في العناوين بدل ما تظهر نجوم
   - شريط أزرار سريعة على الرئيسية (بحث · مفضلة · كمّل قراءة · الوضع)
   - تبديل الوضع نهاري/ليلي من نفس نظام الثيمات الموجود
   - إخفاء الأزرار العائمة جوه الشاشات عشان متغطيش المحتوى
   مفيش تعديل على أي ملف موجود — كل حاجة إضافية وآمنة لو الملف ما اتحمّلش.
   ============================================================ */
(function () {
  'use strict';
  var W = window;
  if (W.__NV3__) return;
  W.__NV3__ = 1;

  /* ---------- 1) بولد ** ---------- */
  var SKIP = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, INPUT: 1, CODE: 1, PRE: 1 };

  function fixNode(node) {
    var txt = node.nodeValue;
    if (!txt || txt.indexOf('**') < 0) return;
    var parts = txt.split('**');
    if (parts.length < 3) return;
    var frag = document.createDocumentFragment();
    for (var i = 0; i < parts.length; i++) {
      if (!parts[i]) continue;
      if (i % 2 === 1) {
        var b = document.createElement('b');
        b.className = 'nvhl';
        b.textContent = parts[i];
        frag.appendChild(b);
      } else {
        frag.appendChild(document.createTextNode(parts[i]));
      }
    }
    node.parentNode.replaceChild(frag, node);
  }

  function fixBold(root) {
    if (!root || !root.nodeType) return;
    try {
      if (root.nodeType === 3) { if (!SKIP[root.parentNode.nodeName]) fixNode(root); return; }
      if (root.nodeType !== 1) return;
      if (SKIP[root.nodeName]) return;
      var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
      var list = [], n;
      while ((n = w.nextNode())) list.push(n);
      for (var i = 0; i < list.length; i++) {
        if (list[i].parentNode && !SKIP[list[i].parentNode.nodeName]) fixNode(list[i]);
      }
    } catch (e) {}
  }

  /* ---------- 2) الوضع نهاري/ليلي ---------- */
  var TKEY = 'nv.theme';
  var PREVKEY = 'nv.prevTheme';
  var DARKPAL = { bg: '#0e1116', card: '#161b22', fg: '#e8f2ec' };
  var LIGHTPAL = { bg: '#f7f7f5', card: '#ffffff', fg: '#1b1b1b' };
  function themeGet() {
    try { return localStorage.getItem(TKEY) || 'dark'; } catch (e) { return 'dark'; }
  }
  function appThemeId() {
    try { var t = JSON.parse(localStorage.getItem('feat.theme') || 'null'); return (t && t.id) || 'dark'; } catch (e) { return 'dark'; }
  }
  function appThemeSize() {
    try { var t = JSON.parse(localStorage.getItem('feat.theme') || 'null'); return (t && t.size) || 100; } catch (e) { return 100; }
  }
  function themeApply(v) {
    try { localStorage.setItem(TKEY, v); } catch (e) {}
    var b = document.body;
    var id = v;
    if (v === 'light') {
      if (appThemeId() !== 'light') { try { localStorage.setItem(PREVKEY, appThemeId()); } catch (e) {} }
    } else {
      try { var p = localStorage.getItem(PREVKEY); if (p && p !== 'light') id = p; } catch (e) {}
    }
    var pal = (id === 'light') ? LIGHTPAL : DARKPAL;
    b.style.setProperty('--bg', pal.bg);
    b.style.setProperty('--card', pal.card);
    b.style.setProperty('--fg', pal.fg);
    b.style.background = pal.bg;
    b.style.color = pal.fg;
    document.documentElement.style.fontSize = (appThemeSize() || 100) + '%';
    try { localStorage.setItem('feat.theme', JSON.stringify({ id: id, size: appThemeSize() })); } catch (e) {}
    b.className = ('' + b.className).replace(/\s*ftnight\b/g, '').trim();
    document.documentElement.removeAttribute('data-ftnight');
    b.setAttribute('data-ftheme', id);
    var btn = document.querySelector('#nvQuick [data-q="mode"] span:last-child');
    if (btn) btn.textContent = (id === 'light' ? 'ليلي' : 'نهاري');
  }
  function themeToggle() { themeApply(themeGet() === 'light' ? 'dark' : 'light'); }

  /* ---------- 3) نداء ميزة موجودة بالاسم ---------- */
  function runFeature(match) {
    var F = W.__FT_FEATURES || [];
    for (var i = 0; i < F.length; i++) {
      var t = String(F[i].title || '');
      if (match(t, F[i])) {
        try { F[i].run(); return true; } catch (e) { return false; }
      }
    }
    return false;
  }

  /* ---------- 4) شريط الأزرار السريعة ---------- */
  function quickBar() {
    if (document.getElementById('nvQuick')) return;
    var grid = document.getElementById('ftgrid');
    if (!grid || !grid.parentNode) return;
    var host = grid.parentNode;
    var box = document.createElement('div');
    box.id = 'nvQuick';
    box.className = 'nvquick';
    box.innerHTML =
      '<button data-q="search" type="button"><span class="nvi"></span><span>بحث</span></button>' +
      '<button data-q="fav" type="button"><span class="nvi"></span><span>المفضلة</span></button>' +
      '<button data-q="cont" type="button"><span class="nvi"></span><span>كمّل قراءة</span></button>' +
      '<button data-q="azkar" type="button"><span class="nvi"></span><span>الأذكار</span></button>' +
      '<button data-q="mode" type="button"><span class="nvi"></span><span>' + (themeGet() === 'light' ? 'ليلي' : 'نهاري') + '</span></button>';
    var search = host.querySelector('.ftcatsearch');
    if (search && search.nextSibling) host.insertBefore(box, search.nextSibling);
    else host.insertBefore(box, grid);

    box.querySelector('[data-q="search"]').onclick = function () {
      runFeature(function (t) { return t.indexOf('بحث شامل') >= 0; }) ||
        runFeature(function (t) { return t.indexOf('بحث عام') >= 0; }) ||
        runFeature(function (t) { return t.indexOf('بحث') >= 0; });
    };
    box.querySelector('[data-q="fav"]').onclick = function () {
      runFeature(function (t) { return t === 'المفضلة'; }) ||
        runFeature(function (t) { return t.indexOf('مفضل') >= 0; });
    };
    box.querySelector('[data-q="cont"]').onclick = function () {
      runFeature(function (t) { return t.indexOf('مكتبة القرآن') >= 0; });
    };
    box.querySelector('[data-q="mode"]').onclick = themeToggle;
    box.querySelector('[data-q="azkar"]').onclick = function () {
      runFeature(function (t) { return t === 'الأذكار'; }) ||
        runFeature(function (t) { return t.indexOf('أذكار') >= 0; });
    };
  }

  /* ---------- 5) إخفاء الأزرار العائمة جوه الشاشات ---------- */
  function screenState() {
    var on = !!document.querySelector('.ftov');
    document.body.classList.toggle('nv-inscreen', on);
    /* زر «الألعاب» العائم: بيغطي المحتوى — نخفيه جوه الشاشات */
    try {
      var kids = document.body.children;
      for (var i = 0; i < kids.length; i++) {
        var e = kids[i];
        if (!e || e.nodeType !== 1) continue;
        var t = (e.textContent || '').trim();
        if (t !== 'الألعاب') continue;
        if (getComputedStyle(e).position !== 'fixed') continue;
        e.style.opacity = on ? '0' : '';
        e.style.pointerEvents = on ? 'none' : '';
        e.style.transition = 'opacity .2s ease';
      }
    } catch (err) {}
  }


  /* ---------- 6) قوايم صغيرة تبقى كروت كبيرة ---------- */
  function bigLists() {
    try {
      var lists = document.querySelectorAll('.ftov .ftlist, .stov .stlist, .ftov .ftbody, .stov .stbody');
      for (var i = 0; i < lists.length; i++) {
        var n = 0, kids = lists[i].children;
        for (var j = 0; j < kids.length; j++) {
          if (kids[j].classList && (kids[j].classList.contains('ftrow') || kids[j].classList.contains('strow'))) n++;
        }
        if (n > 0 && n <= 4) lists[i].classList.add('nvbig');
      }
    } catch (e) {}
  }

  /* ---------- 7) حماية التباين: نص فاتح على خلفية فاتحة ---------- */
  function contrastGuard() {
    try {
      var bodies = document.querySelectorAll('.ftov .ftbody, .stov .stbody');
      var aiRoots = document.querySelectorAll('.ai-app');
      for (var i = 0; i < bodies.length; i++) {
        var kids = bodies[i].children;
        for (var j = 0; j < kids.length && j < 24; j++) {
          var e = kids[j], cs = getComputedStyle(e);
          if (e.getAttribute('data-nvfix') === '1') continue;
          var bg = cs.backgroundColor.match(/[\d.]+/g);
          if (!bg || bg.length < 3) continue;
          if (+bg[3] === 0) continue;
          var lum = (0.299 * +bg[0] + 0.587 * +bg[1] + 0.114 * +bg[2]) / 255;
          var fg = cs.color.match(/[\d.]+/g);
          if (!fg) continue;
          var flum = (0.299 * +fg[0] + 0.587 * +fg[1] + 0.114 * +fg[2]) / 255;
          if (lum > 0.72 && flum > 0.72) {
            e.style.color = '#1b1b1b';
            e.setAttribute('data-nvfix', '1');
          }
        }
      }
      for (var a = 0; a < aiRoots.length; a++) {
        var all = aiRoots[a].querySelectorAll('*');
        for (var k = 0; k < all.length && k < 160; k++) {
          var el2 = all[k];
          if (el2.getAttribute('data-nvfix') === '1') continue;
          var c2 = getComputedStyle(el2);
          var b2 = c2.backgroundColor.match(/[\\d.]+/g);
          if (!b2 || b2.length < 3 || +b2[3] === 0) continue;
          var l2 = (0.299 * +b2[0] + 0.587 * +b2[1] + 0.114 * +b2[2]) / 255;
          var f2 = c2.color.match(/[\\d.]+/g);
          if (!f2) continue;
          var fl2 = (0.299 * +f2[0] + 0.587 * +f2[1] + 0.114 * +f2[2]) / 255;
          if (l2 > 0.72 && fl2 > 0.72) {
            el2.style.color = '#1b1b1b';
            el2.setAttribute('data-nvfix', '1');
          }
        }
      }
    } catch (e) {}
  }

  /* ---------- 8) شاشة الذكاء الاصطناعي: رسالة صريحة لو مفيش نت ---------- */
  function aiGuard() {
    try {
      var ov = document.querySelector('.aiov');
      if (!ov) return;
      var body = ov.querySelector('.ftbody');
      if (!body) return;
      var off = (navigator.onLine === false);
      var note = body.querySelector('.nv-ainet');
      var app = body.querySelector('.ai-app');
      if (app) app.style.display = off ? 'none' : '';
      if (!off) { if (note) note.remove(); return; }
      if (note) return;
      var d = document.createElement('div');
      d.className = 'nv-ainet';
      d.innerHTML = '<b>الذكاء الاصطناعي محتاج إنترنت</b>' +
        '<div>الشات مش بيشتغل من غير نت. باقي التطبيق كله — القراية والألعاب والأذكار — شغال أوفلاين عادي.</div>' +
        '<button type="button">جرّب تاني</button>';
      d.querySelector('button').onclick = function () {
        if (navigator.onLine === false) { d.classList.add('nv-shake'); setTimeout(function () { d.classList.remove('nv-shake'); }, 450); return; }
        d.remove(); aiGuard();
      };
      body.insertBefore(d, body.firstChild);
      window.addEventListener('online', function () { try { d.remove(); } catch (e) {} });
    } catch (e) {}
  }

  /* ---------- 9) اقتراحات بحث في الشاشة الفاضية ---------- */
  var TERMS = ['الصبر', 'يوسف', 'الأذكار', 'الصلاة', 'الجنة', 'التوبة', 'الدعاء', 'الوالدين'];
  function searchChips() {
    try {
      var bodies = document.querySelectorAll('.ftov .ftbody');
      for (var i = 0; i < bodies.length; i++) {
        var b = bodies[i];
        if (b.querySelector('.nvchips')) continue;
        var ins = b.querySelectorAll('input.ftin, input.search, input[type="search"]');
        if (ins.length !== 1) continue;
        var ph = String(ins[0].getAttribute('placeholder') || '');
        if (!/بحث|دوّر|اكتب|ابحث/.test(ph)) continue;
        var rows = b.querySelectorAll('.ftrow, .ftcard, .ftpick, .ftlist');
        if (rows.length) continue;
        var box = document.createElement('div');
        box.className = 'nvchips';
        box.innerHTML = '<div class="nvchips-t">جرّب تدور على:</div>';
        TERMS.forEach(function (t) {
          var c = document.createElement('button');
          c.type = 'button';
          c.textContent = t;
          c.onclick = function () {
            ins[0].value = t;
            ['input', 'keyup', 'change', 'search'].forEach(function (ev) {
              try { ins[0].dispatchEvent(new Event(ev, { bubbles: true })); } catch (e) {}
            });
            ins[0].focus();
          };
          box.appendChild(c);
        });
        b.appendChild(box);
      }
    } catch (e) {}
  }

  /* ---------- 10) تذييل مفيد تحت القوايم القصيرة ---------- */
  function bigListTip() {
    try {
      var lists = document.querySelectorAll('.nvbig');
      for (var i = 0; i < lists.length; i++) {
        var l = lists[i];
        if (l.querySelector('.nvtip')) continue;
        var d = document.createElement('div');
        d.className = 'nvtip';
        d.textContent = 'كل ده بيشتغل من غير نت — اختار وابدأ.';
        l.appendChild(d);
      }
    } catch (e) {}
  }
  /* ---------- تشغيل ---------- */
  function boot() {
    try { themeApply(themeGet()); } catch (e) {}
    fixBold(document.body);
    quickBar();
    screenState();

    var t = null;
    try {
      new MutationObserver(function () {
        clearTimeout(t);
        t = setTimeout(function () {
          fixBold(document.body);
          quickBar();
          screenState();
          bigLists();
          bigListTip();
          contrastGuard();
          aiGuard();
          searchChips();
        }, 160);
      }).observe(document.body, { childList: true, subtree: true, characterData: true });
    } catch (e) {}

    var n = 0;
    var iv = setInterval(function () {
      fixBold(document.body);
      quickBar();
      screenState();
      bigLists();
      bigListTip();
      contrastGuard();
      aiGuard();
      searchChips();
      if (++n > 40) clearInterval(iv);
    }, 900);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
