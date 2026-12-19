/* حماية من صف ناقص في بنك الأسئلة:
   بعض الصفوف بتيجي وعمود الإجابات الغلط (r[3]) فيها رقم بدل مصفوفة، فالشاشات اللي
   بتعمل (r[3] || []).map بتوقع: «أخطائي» و«سؤال اليوم» و«دعاء الختم» و٩ شاشات تانية.
   الحل: نخلي r[3] مصفوفة دايمًا — من غير ما نغيّر أي عمود تاني ولا نعيد تفسير الداتا. */
(function () {
  'use strict';
  var W = window;
  if (W.__ROWS_NORM__) return;
  W.__ROWS_NORM__ = 1;

  function norm() {
    var K = W.MCQ_K || {}, fixed = 0;
    Object.keys(K).forEach(function (k) {
      var o = K[k];
      if (!o || !o.r || !o.r.length) return;
      for (var i = 0; i < o.r.length; i++) {
        var r = o.r[i];
        if (r && !Array.isArray(r[3])) {
          r[3] = (typeof r[3] === 'number' && r[3] >= 0) ? [r[3]] : [];
          fixed++;
        }
      }
    });
    W.__ROWS_FIXED = fixed;
    return fixed;
  }

  var tries = 0;
  var iv = setInterval(function () {
    tries++;
    norm();
    if (W.__CARDS40_READY && tries > 2) clearInterval(iv);
    if (tries > 20) clearInterval(iv);
  }, 1000);
  try { document.addEventListener('noor:cards40-ready', function () { setTimeout(norm, 50); }); } catch (e) {}
})();
