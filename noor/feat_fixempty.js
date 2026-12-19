/* إزالة الأقسام الفاضية المؤكدة بالفحص (معلنة وفيها صفر كروت).
   بتشيلهم من SECMETA.k و SECMETA.p مع بعض — مفيش محتوى بيتمسح، بس مربعات فاضية مش بتظهر. */
(function () {
  'use strict';
  var W = window;
  if (W.__NOOR_FIXEMPTY__) return;
  W.__NOOR_FIXEMPTY__ = 1;
  var EMPTY = [9397, 9824, 9825];
  function run() {
    var M = W.SECMETA || {};
    var removed = 0;
    if (Array.isArray(M.p)) {
      var n = M.p.length;
      M.p = M.p.filter(function (x) { return EMPTY.indexOf(x[0]) < 0; });
      removed += n - M.p.length;
    }
    if (Array.isArray(M.k)) {
      var k = M.k.length;
      M.k = M.k.filter(function (x) { return EMPTY.indexOf(x[0]) < 0; });
      removed += k - M.k.length;
    }
    W.__EMPTY_REMOVED = removed;
    return removed;
  }
  run();
  /* لو SECMETA اتبنى بعد الموديول ده، نعيد المحاولة بعد شوية */
  setTimeout(run, 600);
  setTimeout(run, 2000);
  W.__FIX_EMPTY__ = run;
})();
