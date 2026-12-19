/* وصلة الأحاديث — بتخلي حزمة الألعاب تقرا الأحاديث.
   التطبيق بيحمّل الأحاديث على دفعات (كل ٥٠٠ حديث ملف) وقت الحاجة بس، وبيحطها
   في window.__HAD ككائن مفاتيحه أرقام. حزمة الألعاب بتقرا __HAD.items (مصفوفة مسطّحة).
   فالوصلة دي: بتحمّل الدفعات بعد ما التطبيق يخلص تحميل (على راحة)، وبتجمّعها مسطّحة. */
(function () {
  'use strict';
  var W = window, D = document;
  if (W.__HAD_SHIM__) return;
  W.__HAD_SHIM__ = 1;

  var TOTAL = 20;      /* h00 … h19 */
  var loaded = {};
  var flat = [];

  function ensureItems() {
    if (!W.__HAD) W.__HAD = {};
    if (!W.__HAD.items) W.__HAD.items = flat;
    return W.__HAD.items;
  }
  ensureItems();

  function rebuild() {
    flat.length = 0;
    var keys = Object.keys(W.__HAD).filter(function (k) { return /^\d+$/.test(k); });
    keys.sort(function (a, b) { return a - b; });
    keys.forEach(function (k) {
      var arr = W.__HAD[k];
      if (!arr || !arr.length) return;
      for (var i = 0; i < arr.length; i++) {
        var c = arr[i];
        if (!c) continue;
        flat.push({ t: c.t || c.text || '', s: c.s || c.src || '', _file: k });
      }
    });
    ensureItems();
    W.__HAD_FLAT_N = flat.length;
    return flat.length;
  }

  function loadChunk(i) {
    if (loaded[i]) return;
    loaded[i] = 1;
    var sc = D.createElement('script');
    sc.src = 'data/hadith/h' + (i < 10 ? '0' + i : i) + '.js';
    sc.async = true;
    sc.onload = function () { rebuild(); };
    sc.onerror = function () { };
    D.body.appendChild(sc);
  }

  function loadAll() {
    for (var i = 0; i < TOTAL; i++) {
      if (W.__HAD && W.__HAD[i]) { loaded[i] = 1; continue; }
      loadChunk(i);
    }
    rebuild();
    /* إعادة بناء بعد ما الدفعات توصل */
    var n = 0, iv = setInterval(function () {
      rebuild();
      if (++n > 20) clearInterval(iv);
    }, 700);
  }

  function schedule() {
    /* بعد ما التطبيق يخلص تحميل، وعلى راحة — عشان الإقلاع مايتأثرش */
    var go = function () { setTimeout(loadAll, 2500); };
    if (D.readyState === 'complete') go();
    else W.addEventListener('load', go);
  }
  schedule();

  /* لو حزمة الألعاب سألت قبل التحميل، تاخد اللي موجود وتتحدّث بعدين */
  W.noorHadithReady = function () { return rebuild(); };
})();
