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
  function themeGet() {
    try { return localStorage.getItem(TKEY) || 'dark'; } catch (e) { return 'dark'; }
  }
  function themeApply(v) {
    try { localStorage.setItem(TKEY, v); } catch (e) {}
    var b = document.body;
    b.className = ('' + b.className).replace(/\s*ftnight\b/g, '').trim();
    document.documentElement.removeAttribute('data-ftnight');
    b.setAttribute('data-ftheme', v);
    var btn = document.querySelector('#nvQuick [data-q="mode"] span:last-child');
    if (btn) btn.textContent = (v === 'light' ? 'نهاري' : 'ليلي');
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
      '<button data-q="mode" type="button"><span class="nvi"></span><span>' + (themeGet() === 'light' ? 'نهاري' : 'ليلي') + '</span></button>';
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
        }, 160);
      }).observe(document.body, { childList: true, subtree: true, characterData: true });
    } catch (e) {}

    var n = 0;
    var iv = setInterval(function () {
      fixBold(document.body);
      quickBar();
      screenState();
      if (++n > 40) clearInterval(iv);
    }, 900);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
