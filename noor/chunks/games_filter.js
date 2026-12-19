/* فلتر ألعاب الحزمة: بيعرض بس الألعاب اللي عندها محتوى فعلي في النسخة دي.
   الألعاب اللي محتاجة بيانات مش موجودة بتتشال من القايمة بدل ما تفتح وتقول «محتاج محتوى». */
(function () {
  'use strict';
  var W = window;
  if (!W.NoorGamesPack || W.__GP_FILTER__) return;
  W.__GP_FILTER__ = 1;
  /* الألعاب المتأكدة على محتوى موجود فعلًا (اتقاست واحدة واحدة) */
  var READY = { 'steps-wudu': 1, 'steps-salah': 1, 'asma': 1, 'prophets-hints': 1 };
  var origList = W.NoorGamesPack.list;
  var origLaunch = W.NoorGamesPack.launch;
  function ready(id) { return !!READY[id]; }
  try {
    W.NoorGamesPack.list = function () {
      var all = origList ? origList.call(W.NoorGamesPack) : [];
      return all.filter(function (g) { return ready(g && g.id); });
    };
    W.NoorGamesPack.launch = function (id) {
      if (id && !ready(id)) { return false; }
      return origLaunch ? origLaunch.call(W.NoorGamesPack, id) : false;
    };
  } catch (e) {}
})();
