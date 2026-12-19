/* feat_search.js — بحث شامل في كل الأسئلة (أوفلاين بالكامل)
   إضافة: شاشة بحث واحدة بتدوّر في كل البطاقات/الأسئلة مهما كان القسم،
   بتوريك القسم بتاع كل نتيجة، وبتفتحك على القسم ده.
   ملاحظة إلزامية: الملف ده مستقل، ولو app.js ماوفّرش FT_api بيعمل fallback بنفسه. */
(function () {
  'use strict';

  /* ===== ar() معرّفة محلياً في أي ملف بيستخدمها ===== */
  function ar(n) {
    try { return Number(n).toLocaleString('ar-EG'); }
    catch (e) { return String(n); }
  }
  function arD(s) {
    return String(s).replace(/[0-9]/g, function (d) {
      return '\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669'.charAt(+d);
    });
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function norm(s) {
    var api = window.FT_api;
    if (api && typeof api.norm === 'function') { try { return api.norm(s); } catch (e) {} }
    return String(s == null ? '' : s)
      .replace(/[\u064B-\u0652\u0670\u06D6-\u06ED]/g, '')
      .replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627')
      .replace(/\u0649/g, '\u064A')
      .replace(/\u0629/g, '\u0647');
  }

  var IDX = null;        // [{i, n, k, sub}]
  var IDX_N = -1;        // عدد الكروت اللي الفهرس اتبنى عليها
  var BUILDING = false;
  var GO_SEQ = 0;        // توكين لكل بحث عشان نتيجة قديمة ما تطمسش كتابة جديدة
  var PAGE = 30;

  function api() { return window.FT_api || null; }
  function cards() {
    var a = api();
    if (a && typeof a.cards === 'function') {
      try { return a.cards() || []; } catch (e) { return []; }
    }
    return window.CARDS || [];
  }
  function secName(k) {
    var a = api();
    if (a && typeof a.secName === 'function') {
      try { return a.secName(k) || ''; } catch (e) {}
    }
    var m = window.SECMETA, out = '';
    if (m && m.k) m.k.forEach(function (x) { if (x[0] === k) out = x[1]; });
    return out;
  }
  function subName(k, id) {
    var m = window.SECMETA, out = '';
    if (m && m.p) m.p.forEach(function (x) { if (x[0] === id) out = x[1]; });
    return out;
  }

  function waitCards(cb, tries) {
    tries = tries || 0;
    var C = cards();
    if (C && C.length) { cb(C); return; }
    var a = api();
    if (tries === 0 && a && typeof a.ensure === 'function') { try { a.ensure(function () {}); } catch (e) {} }
    if (tries > 100) { cb(null); return; }
    setTimeout(function () { waitCards(cb, tries + 1); }, 120);
  }
  function buildIndex(done) {
    if (BUILDING) { setTimeout(function () { buildIndex(done); }, 120); return; }
    BUILDING = true;
    waitCards(function (C) {
      if (!C || !C.length) { BUILDING = false; done(false); return; }
      if (IDX && IDX_N === C.length) { BUILDING = false; done(true); return; }
      var out = [], i, c, txt;
      for (i = 0; i < C.length; i++) {
        c = C[i];
        txt = (c.q || '') + ' ' + (c.answer || '') + ' ' + (c.details || '') + ' ' +
              (c.explain || '') + ' ' + (c.topic || '') + ' ' + (c.src || '');
        out.push({ i: i, n: norm(txt), k: c.sec ? c.sec[0] : null, sub: c.sec ? c.sec[1] : null });
      }
      IDX = out;
      IDX_N = C.length;
      BUILDING = false;
      done(true);
    });
  }

  function runQuery(q, filterK) {
    var nq = norm(q);
    if (!nq || nq.length < 2) return [];
    var parts = nq.split(/\s+/).filter(Boolean);
    var hits = [], i, it, ok, p;
    for (i = 0; i < IDX.length; i++) {
      it = IDX[i];
      if (filterK !== null && it.k !== filterK) continue;
      ok = true;
      for (p = 0; p < parts.length; p++) {
        if (it.n.indexOf(parts[p]) < 0) { ok = false; break; }
      }
      if (ok) hits.push(it);
      if (hits.length >= 3000) break;
    }
    return hits;
  }

  function overlay() {
    var o = document.getElementById('ftSearchLayer');
    if (o) return o;
    o = document.createElement('div');
    o.id = 'ftSearchLayer';
    o.className = 'ftov';
    o.setAttribute('dir', 'rtl');
    o.style.cssText = [
      'position:fixed', 'inset:0', 'z-index:99999', 'background:#0e1a14',
      'color:#f3f6f4', 'display:flex', 'flex-direction:column',
      'font-family:inherit', 'overflow:hidden'
    ].join(';');
    document.body.appendChild(o);
    return o;
  }

  function close() {
    var o = document.getElementById('ftSearchLayer');
    if (o && o.parentNode) o.parentNode.removeChild(o);
    document.body.style.overflow = '';
    if (location.hash === '#ftsearch') {
      try { history.replaceState(null, '', location.pathname); } catch (e) { location.hash = ''; }
    }
  }

  function open() {
    var o = overlay();
    document.body.style.overflow = 'hidden';
    o.innerHTML = '';

    var head = document.createElement('div');
    head.style.cssText = 'display:flex;align-items:center;gap:8px;padding:12px 12px 6px';
    var back = document.createElement('button');
    back.type = 'button';
    back.textContent = '\u00d7';
    back.setAttribute('aria-label', 'إغلاق');
    back.style.cssText = 'font-size:22px;line-height:1;background:transparent;border:0;color:inherit;padding:4px 8px';
    back.onclick = close;
    var inp = document.createElement('input');
    inp.type = 'search';
    inp.placeholder = 'ابحث في كل الأسئلة…';
    inp.setAttribute('autocomplete', 'off');
    inp.style.cssText = 'flex:1;padding:10px 12px;border-radius:12px;border:1px solid #2b4636;background:#132a1e;color:inherit;font-size:16px';
    head.appendChild(back);
    head.appendChild(inp);
    o.appendChild(head);

    var chips = document.createElement('div');
    chips.style.cssText = 'display:flex;gap:6px;overflow-x:auto;padding:0 12px 8px';
    var selK = null;
    var chipAll = document.createElement('button');
    chipAll.type = 'button';
    chipAll.textContent = 'كل الأقسام';
    chipAll.style.cssText = 'white-space:nowrap;padding:6px 10px;border-radius:999px;border:1px solid #2b4636;background:#1d3a2a;color:inherit;font-size:13px';
    chips.appendChild(chipAll);
    var secBtns = [];
    ((window.SECMETA && window.SECMETA.k) || []).forEach(function (x) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = x[1];
      b.style.cssText = 'white-space:nowrap;padding:6px 10px;border-radius:999px;border:1px solid #2b4636;background:transparent;color:inherit;font-size:13px';
      b.onclick = function () { selK = x[0]; paintChips(); go(); };
      secBtns.push({ k: x[0], b: b });
      chips.appendChild(b);
    });
    function paintChips() {
      chipAll.style.background = selK === null ? '#1d3a2a' : 'transparent';
      secBtns.forEach(function (s) { s.b.style.background = selK === s.k ? '#1d3a2a' : 'transparent'; });
    }
    chipAll.onclick = function () { selK = null; paintChips(); go(); };
    o.appendChild(chips);

    var status = document.createElement('div');
    status.style.cssText = 'padding:2px 14px 6px;font-size:13px;opacity:.8;min-height:18px';
    o.appendChild(status);

    var list = document.createElement('div');
    list.style.cssText = 'flex:1;overflow-y:auto;padding:0 10px 24px;-webkit-overflow-scrolling:touch';
    o.appendChild(list);

    var hits = [], shown = 0, tmr = null;

    function more() {
      var C = cards();
      var end = Math.min(shown + PAGE, hits.length), j;
      var frag = document.createDocumentFragment();
      for (j = shown; j < end; j++) {
        (function (hit) {
          var c = C[hit.i] || {};
          var card = document.createElement('div');
          card.style.cssText = 'background:#132a1e;border:1px solid #223d2d;border-radius:12px;padding:10px 12px;margin:8px 0';
          var qt = document.createElement('div');
          qt.style.cssText = 'font-size:15px;line-height:1.7;font-weight:600';
          qt.textContent = c.q || '';
          card.appendChild(qt);
          if (c.answer) {
            var an = document.createElement('div');
            an.style.cssText = 'font-size:14px;line-height:1.7;opacity:.92;margin-top:4px';
            an.textContent = c.answer;
            card.appendChild(an);
          }
          var meta = document.createElement('div');
          meta.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:8px';
          var pill = document.createElement('span');
          pill.style.cssText = 'font-size:12px;padding:3px 8px;border-radius:999px;background:#1d3a2a;opacity:.95';
          var sn = secName(hit.k);
          var pn = hit.sub != null ? subName(hit.k, hit.sub) : '';
          pill.textContent = sn + (pn ? ' · ' + pn : '');
          meta.appendChild(pill);
          var openBtn = document.createElement('button');
          openBtn.type = 'button';
          openBtn.textContent = 'افتح القسم';
          openBtn.style.cssText = 'font-size:12px;padding:5px 10px;border-radius:999px;border:1px solid #2b4636;background:transparent;color:inherit';
          openBtn.onclick = function () {
            close();
            var a = api();
            if (a && typeof a.goSection === 'function') {
              try { a.goSection(hit.k, hit.sub, pn || sn); } catch (e) {}
            }
          };
          meta.appendChild(openBtn);
          card.appendChild(meta);
          frag.appendChild(card);
        })(hits[j]);
      }
      list.appendChild(frag);
      shown = end;
      var old = list.querySelector('.ftmore');
      if (old && old.parentNode) old.parentNode.removeChild(old);
      if (shown < hits.length) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'ftmore';
        b.textContent = 'اعرض ' + ar(Math.min(PAGE, hits.length - shown)) + ' كمان — ' +
                        ar(shown) + ' من ' + ar(hits.length);
        b.style.cssText = 'display:block;width:100%;margin:10px 0;padding:10px;border-radius:12px;border:1px solid #2b4636;background:#1d3a2a;color:inherit;font-size:14px';
        b.onclick = more;
        list.appendChild(b);
      }
    }

    function go() {
      var q = inp.value.trim();
      list.innerHTML = '';
      shown = 0;
      if (q.length < 2) { status.textContent = 'اكتب حرفين على الأقل…'; hits = []; return; }
      status.textContent = 'بيدوّر…';
      var seq = ++GO_SEQ;
      buildIndex(function (ok) {
        if (seq !== GO_SEQ) return;
        if (!ok) { hits = []; status.textContent = 'المحتوى لسه بيتحمّل… استنى ثانية واضغط تاني.'; return; }
        hits = runQuery(q, selK);
        if (seq !== GO_SEQ) return;
        if (!hits.length) {
          status.textContent = 'مفيش نتايج' + (selK === null ? ' في كل الأقسام' : ' في القسم ده') + '.';
          return;
        }
        status.textContent = ar(hits.length) + ' نتيجة' +
          (hits.length >= 3000 ? ' (أول ' + ar(3000) + ')' : '') +
          (selK === null ? ' في كل الأقسام' : ' في ' + secName(selK));
        more();
      });
    }

    inp.oninput = function () {
      if (tmr) clearTimeout(tmr);
      tmr = setTimeout(function () { tmr = null; go(); }, 200);
    };
    document.addEventListener('keydown', function onEsc(e) {
      if (e.key === 'Escape' || e.keyCode === 27) {
        document.removeEventListener('keydown', onEsc);
        close();
      }
    });
    setTimeout(function () { try { inp.focus(); } catch (e) {} }, 60);
  }

  window.FT_openSearch = open;
  window.FT_closeSearch = close;

  /* فتح مباشر من رابط: #ftsearch */
  function maybeDeepLink() {
    if (location.hash === '#ftsearch') {
      var tries = 0;
      (function wait() {
        var a = api();
        var ready = a ? true : !!(window.CARDS && window.CARDS.length);
        if (!ready && tries++ < 40) { setTimeout(wait, 250); return; }
        open();
      })();
    }
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', maybeDeepLink);
  } else { maybeDeepLink(); }
})();
