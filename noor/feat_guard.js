/* حماية من المربعات الميتة + مؤشر تحميل للميزات اللي بتستنى البيانات.
   السلوك: ضغط مربع → لو محصلش حاجة بعد ٧٠٠ مللي نطلع "بنجهّز…" (مش "مكسورة")،
   ولو محصلش حاجة بعد ٦ ثواني بس نسجّلها كميزة ناقصة. */
(function () {
  'use strict';
  var W = window;
  if (W.__NOOR_GUARD__) return;
  W.__NOOR_GUARD__ = 1;

  function el(h) { var d = document.createElement('div'); d.innerHTML = String(h).trim(); return d.firstChild; }
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  var current = null;
  function toast(msg, ms) {
    try {
      if (current && current.parentNode) current.parentNode.removeChild(current);
      current = el('<div class="fthint" style="position:fixed;left:12px;right:12px;bottom:18px;z-index:950;background:#1b2a22;color:#fff;border:1px solid #25d08c;border-radius:14px;padding:12px 14px;box-shadow:0 6px 20px rgba(0,0,0,.4)">' + esc(msg) + '</div>');
      document.body.appendChild(current);
      setTimeout(function () { if (current && current.parentNode) current.parentNode.removeChild(current); current = null; }, ms || 3000);
    } catch (e) {}
  }
  W.__NOOR_TOAST = toast;

  function record(name) {
    try {
      var miss = JSON.parse(localStorage.getItem('guard.missing') || '[]');
      if (miss.indexOf(name) < 0) { miss.push(name); localStorage.setItem('guard.missing', JSON.stringify(miss)); }
    } catch (e) {}
  }
  W.__NOOR_MISSING = function () {
    try { return JSON.parse(localStorage.getItem('guard.missing') || '[]'); } catch (e) { return []; }
  };

  document.addEventListener('click', function (ev) {
    var t = ev.target, tile = null;
    while (t && t !== document) {
      if (t.classList && t.classList.contains('tile')) { tile = t; break; }
      t = t.parentNode;
    }
    if (!tile) return;
    var name = (tile.childNodes[0] && tile.childNodes[0].nodeValue ? tile.childNodes[0].nodeValue : tile.textContent || '').trim().slice(0, 40);
    var view = document.getElementById('view');
    var before = view ? view.innerHTML : '';
    var ovBefore = document.querySelectorAll('.ftov').length;
    var done = false;

    function opened() {
      var ovA = document.querySelectorAll('.ftov').length;
      var after = view ? view.innerHTML : '';
      return ovA > ovBefore || after !== before;
    }

    setTimeout(function () {
      if (opened()) { done = true; return; }
      toast('بنجهّز «' + name + '»… أول مرة بتاخد شوية وقت.', 4000);
    }, 700);

    setTimeout(function () {
      if (done || opened()) return;
      toast('«' + name + '» لسه محتاجة شغل — سجّلناها.', 4500);
      record(name);
    }, 6000);
  }, true);
})();
