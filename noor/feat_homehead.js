/* هيدر الرئيسية — أرقام حقيقية محسوبة من البيانات، بتتحدّث من غير أي حلقة تحديث */
(function () {
  var W = window;
  var busy = false;

  function ar(s) {
    return String(s === undefined || s === null ? '' : s).replace(/[0-9]/g, function (d) {
      return '\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669'.charAt(+d);
    });
  }
  function fmt(n) {
    try { return ar(Number(n).toLocaleString('en-US')).replace(/,/g, '\u066C'); } catch (e) { return ar(n); }
  }
  function counts() {
    if (typeof W.noorCounts === 'function') return W.noorCounts();
    var mcq = W.MCQ_K || {}, bank = 0;
    Object.keys(mcq).forEach(function (k) { bank += ((mcq[k] && mcq[k].r) || []).length; });
    var rd = 0;
    (W.G_READ || []).forEach(function (g) {
      (g.sections || []).forEach(function (s) { rd += ((s.cards || []).length); });
    });
    return { bank: bank, readCards: rd, total: bank + rd };
  }
  function features() { return (W.__FT_FEATURES || []).length || 0; }
  function categories() {
    /* عدد الأقسام الحقيقي = عدد مجموعات المكتبة */
    try { var gr = W.G_READ || []; if (gr.length) return gr.length; } catch (e) {}
    var cats = W.FT_CATS || null, seen = {}, n = 0;
    if (cats && typeof cats === 'object') {
      Object.keys(cats).forEach(function (k) {
        var v = cats[k];
        if (v && !seen[v]) { seen[v] = 1; n++; }
      });
    }
    if (n) return n;
    var g = W.__GROUP_TILES || null;
    return (g && g.length) ? g.length : 0;
  }

  function css() {
    if (document.getElementById('hh-css')) return;
    var st = document.createElement('style');
    st.id = 'hh-css';
    st.textContent =
      '.homehead{margin:6px 0 10px;padding:12px 10px;border-radius:14px;background:rgba(20,120,80,.10);border:1px solid rgba(20,120,80,.25)}' +
      '.homehead .hh-row{display:flex;gap:8px;justify-content:space-between}' +
      '.homehead .hh-cell{flex:1;text-align:center;display:flex;flex-direction:column;gap:2px}' +
      '.homehead .hh-cell b{font-size:17px;line-height:1.2;color:#19a86b}' +
      '.homehead .hh-cell span{font-size:11px;opacity:.75}' +
      '.homehead .hh-note{margin-top:8px;font-size:10.5px;opacity:.6;text-align:center}' +
      'body.ftnight .homehead{background:rgba(25,168,107,.12);border-color:rgba(25,168,107,.3)}';
    document.head.appendChild(st);
  }

  function attach() {
    if (busy) return;
    busy = true;
    try {
      var grid = document.getElementById('ftgrid');
      if (!grid) { busy = false; return; }
      var c = counts();
      var ex = document.querySelector('[data-homehead]');
      if (ex) {
        var cells = ex.querySelectorAll('.hh-cell b');
        if (cells.length === 3) {
          var v0 = fmt(c.bank), v1 = fmt(c.readCards), v2 = fmt(features());
          if (cells[0].textContent !== v0) cells[0].textContent = v0;
          if (cells[1].textContent !== v1) cells[1].textContent = v1;
          if (cells[2].textContent !== v2) cells[2].textContent = v2;
        }
      } else {
        css();
        var wrap = document.createElement('div');
        wrap.className = 'homehead';
        wrap.setAttribute('data-homehead', '1');
        wrap.innerHTML =
          '<div class="hh-row">' +
          '<div class="hh-cell"><b>' + fmt(c.bank) + '</b><span>سؤال</span></div>' +
          '<div class="hh-cell"><b>' + fmt(c.readCards) + '</b><span>بطاقة</span></div>' +
          '<div class="hh-cell"><b>' + fmt(features()) + '</b><span>ميزة وشاشة</span></div>' +
          '</div>' +
          '<div class="hh-note">' + fmt(categories()) + ' قسم · كل ده جوّه التطبيق، من غير نت. الأرقام بتزيد لوحدها مع أي محتوى جديد.</div>';
        if (grid.parentNode) grid.parentNode.insertBefore(wrap, grid);
      }
    } finally { busy = false; }
  }

  function boot() {
    attach();
    setTimeout(attach, 1200);
    setTimeout(attach, 4000);
    document.addEventListener('click', function () { setTimeout(attach, 400); }, true);
    /* البيانات بتترمي شوية شوية، وكل ملف جديد بيشيل الشريط — نرجّعه لحد ما تخلص */
    var n = 0;
    var iv = setInterval(function () {
      attach();
      if (++n > 45 || W.__NOOR_DATA_READY) { clearInterval(iv); if (W.__NOOR_DATA_READY) setTimeout(attach, 600); }
    }, 2000);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
