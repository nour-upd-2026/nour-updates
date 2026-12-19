/* إيقاف الهيرو — نسخة إصلاح عاجلة.
   الهيرو كان بيترسم على كل شاشة (مراقب التغييرات كان بيعيد إدخاله) وشريط سفلي ثابت
   كان بيغطي أزرار التطبيق. النسخة دي بتشيل أي أثر ليه وبتبطّل نفسها. */
(function () {
  'use strict';
  var W = window;
  W.__NH_HERO__ = 1;
  W.__NH_DISABLED__ = 1;
  try {
    var a = document.getElementById('nh-hero'); if (a && a.parentNode) a.parentNode.removeChild(a);
    var b = document.getElementById('nh-bar'); if (b && b.parentNode) b.parentNode.removeChild(b);
    var c = document.getElementById('nh-css'); if (c && c.parentNode) c.parentNode.removeChild(c);
    document.body.style.paddingBottom = '';
  } catch (e) {}
})();
