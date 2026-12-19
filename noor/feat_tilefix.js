/* ربط احتياطي للمربعات: لو المربع له data-ft ومفيش شاشة فتحت، شغّل الميزة بنفسها */
(function () {
  var W = window;

  function overlays() {
    var list = document.querySelectorAll('.ftov, .of16, .stov, .sov');
    var n = 0;
    for (var i = 0; i < list.length; i++) {
      var tx = (list[i].textContent || '');
      if (tx.length < 130 && tx.indexOf('\u0628\u0646\u062c\u0647') >= 0) continue;
      n++;
    }
    return n;
  }

  function findFeature(key) {
    var F = W.__FT_FEATURES || [];
    for (var i = 0; i < F.length; i++) {
      if (F[i] && F[i].key === key) return F[i];
    }
    return null;
  }

  function byTitle(title) {
    var F = W.__FT_FEATURES || [];
    for (var i = 0; i < F.length; i++) {
      if (F[i] && F[i].title === title) return F[i];
    }
    return null;
  }

  document.addEventListener('click', function (ev) {
    var t = ev.target;
    while (t && t !== document.body) {
      if (t.classList && t.classList.contains('tile')) break;
      t = t.parentNode;
    }
    if (!t || t === document.body) return;
    var key = t.getAttribute && t.getAttribute('data-ft');
    var nm0 = (t.childNodes[0] && t.childNodes[0].nodeValue ? t.childNodes[0].nodeValue : t.textContent || '').trim();
    var before = overlays();
    setTimeout(function () {
      if (overlays() > before) return;                 /* المربع فتح شاشة — تمام */
      var f = key ? findFeature(key) : null;
      if (!f) f = byTitle(nm0);
      if (!f && nm0) {
        var F2 = W.__FT_FEATURES || [];
        for (var i2 = 0; i2 < F2.length; i2++) {
          if (F2[i2] && (F2[i2].title || '').indexOf(nm0) === 0) { f = F2[i2]; break; }
        }
      }
      if (!f || typeof f.run !== 'function') return;
      try { f.run(); } catch (e) {}
    }, 450);
  }, true);
})();

/* شيل أي مربع مكرر بنفس المفتاح */
(function () {
  function dedupe() {
    var grid = document.getElementById('ftgrid');
    if (!grid) return;
    var seen = {}, tiles = grid.querySelectorAll('.tile[data-ft]');
    for (var i = 0; i < tiles.length; i++) {
      var k = tiles[i].getAttribute('data-ft');
      if (!k) continue;
      if (seen[k]) { try { tiles[i].parentNode.removeChild(tiles[i]); } catch (e) {} }
      else seen[k] = 1;
    }
  }
  window.__noorDedupe = dedupe;
  setTimeout(dedupe, 3000);
  setTimeout(dedupe, 6000);
})();
