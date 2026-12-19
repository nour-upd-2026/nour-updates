/* بيخفي أزرار الألعاب وAI وقت ما يكون كارت قراءة مفتوح — عشان ما تغطّيش النص. */
(function () {
  'use strict';
  var W = window;
  if (W.__NOOR_READQ__) return;
  W.__NOOR_READQ__ = 1;

  var CSS = 'body.noor-reading #ftfab,body.noor-reading #aiFab,body.noor-reading #gpFab{display:none !important}' +
            'body.noor-updview #aiFab,body.noor-updview #gpFab{display:none !important}' +
            /* زر الرجوع في الهيدر كان أبيض على أبيض — بيتشال خلفيته */
            '#topbar #backBtn{background:transparent !important;border:0 !important;box-shadow:none !important;color:inherit !important;font-size:0 !important}' +
            '#topbar #backBtn::before{font-size:22px !important;line-height:1 !important}' +
            '#gpFab{bottom:calc(20px + env(safe-area-inset-bottom)) !important}' + '#ftgrid{padding-bottom:76px}';
  try {
    var st = document.createElement('style');
    st.id = 'noor-readq-css';
    st.textContent = CSS;
    (document.head || document.documentElement).appendChild(st);
  } catch (e) {}

  function reading() {
    try {
      var ps = document.querySelectorAll('.ftov .ftcard .ftrowt');
      for (var i = 0; i < ps.length; i++) {
        var st = ps[i].getAttribute('style') || '';
        if (st.indexOf('1.9') < 0) continue;
        if (ps[i].offsetParent !== null) return true;
      }
    } catch (e) {}
    return false;
  }
  /* شاشة التحديث: الزراير العايمة بتغطي سطر النص تحتها */
  function updOpen() {
    try {
      var b = document.querySelector('[data-nupd]');
      return !!(b && b.offsetParent !== null && b.getBoundingClientRect().width > 0);
    } catch (e) { return false; }
  }
  function sync() {
    try {
      var uo = updOpen();
      if (uo !== document.body.classList.contains('noor-updview')) {
        if (uo) document.body.classList.add('noor-updview');
        else document.body.classList.remove('noor-updview');
      }
      var on = reading();
      var has = document.body.classList.contains('noor-reading');
      if (on !== has) {
        if (on) document.body.classList.add('noor-reading');
        else document.body.classList.remove('noor-reading');
      }
    } catch (e) {}
  }
  var t = null;
  function later() { if (t) return; t = setTimeout(function () { t = null; sync(); }, 100); }
  try {
    var mo = new MutationObserver(later);
    mo.observe(document.body, { childList: true, subtree: true });
  } catch (e) {}
  try {
    document.addEventListener('click', function () { setTimeout(sync, 60); setTimeout(sync, 400); }, true);
  } catch (e) {}
  setInterval(sync, 400);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', sync);
  else sync();
})();
