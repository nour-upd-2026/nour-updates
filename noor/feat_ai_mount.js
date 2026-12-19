/* قسم الذكاء الاصطناعي — تاب رابع في نور الإيمان (محرّك أوفلاين، مفيش نموذج لغوي) */
(function () {
  'use strict';
  var W = window;

  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html !== undefined) e.innerHTML = html;
    return e;
  }

  function buildItems() {
    var out = [], seen = {};
    function push(title, body, section, type, source, tags) {
      title = String(title || '').trim();
      body = String(body || '').trim();
      if (!title && !body) return;
      var k = (title + '|' + body).slice(0, 140);
      if (seen[k]) return;
      seen[k] = 1;
      out.push({
        id: 'it' + out.length, title: title.slice(0, 200), body: body,
        section: String(section || ''), type: String(type || ''),
        source: String(source || ''), tags: tags || []
      });
    }

    /* 1) بنك الكروت — نقرا من MCQ_BANK الجاهز (اللي app.js بتبنيه) لأن الصفوف بتتحشو -1
       فتتغيّر مواضعها؛ ولو مش موجود نرجع للقراءة المباشرة بالمواضع بعد الحشو. */
    if (W.MCQ_BANK && W.MCQ_BANK.length) {
      W.MCQ_BANK.forEach(function (x) {
        push(x.q || x.title, x.answer || x.body, x.src || x.topic || '', x.kind || 'كارت', x.src || '', []);
      });
    } else {
      var MCQ = W.MCQ_K || {};
      var secName = {};
      ((W.SECMETA && W.SECMETA.p) || []).forEach(function (x) { secName[x[0]] = x[1]; });
      Object.keys(MCQ).forEach(function (kind) {
        var v = MCQ[kind];
        if (!v || !v.r || !v.s) return;
        var map = (W.SECTIONS && W.SECTIONS[kind]) || [];
        for (var i2 = 0; i2 < v.r.length; i2++) {
          var r = v.r[i2];
          var t = v.s[r[1]] || v.s[r[0]] || '';
          var b = v.s[r[2]] || v.s[r[1]] || '';
          var src = v.s[r[4]] || v.s[r[3]] || '';
          var sid = (map.length > i2 * 2) ? map[i2 * 2] : null;
          push(t, b, secName[sid] || kind, 'كارت', src);
        }
      });
    }

    /* ٢) مكتبة القراية */
    (W.G_READ || []).forEach(function (g) {
      (g.sections || []).forEach(function (sec) {
        (sec.cards || []).forEach(function (c) {
          push(c.t, c.b, g.name + ' · ' + (sec.name || ''), 'قراية', c.src, c.tags);
        });
      });
    });

    /* ٣) الأحاديث */
    var H = W.__HAD || {};
    Object.keys(H).forEach(function (k) {
      (H[k] || []).forEach(function (h) {
        push('', h.t, 'حديث', 'حديث', h.s);
      });
    });

    /* ٤) الآيات */
    try {
      var Q = W.QTEXT && W.QTEXT.s, SN = W.SURA_NAMES || [];
      if (Q) {
        for (var s = 0; s < Q.length; s++) {
          var arr = Q[s] || [];
          for (var a = 0; a < arr.length; a++) {
            push((SN[s] || ('سورة ' + (s + 1))) + ' ' + (a + 1), arr[a], 'القرآن', 'آية');
          }
        }
      }
    } catch (e) {}

    return out;
  }

  function open() {
    var ov = el('div', 'ftov aiov');
    ov.style.zIndex = '9500';
    var bar = el('div', 'ftbar', '<button class="ftback" aria-label="رجوع">\u2039</button><div class="fttitle">نور AI</div><button class="ftx" aria-label="قفل">\u00D7</button>');
    var body = el('div', 'ftbody');
    ov.appendChild(bar);
    ov.appendChild(body);
    document.body.appendChild(ov);
    bar.querySelector('.ftx').onclick = bar.querySelector('.ftback').onclick = function () {
      if (ov.parentNode) ov.parentNode.removeChild(ov);
    };
    var host = el('div', 'aihost');
    host.style.cssText = 'padding:8px;min-height:60vh';
    body.appendChild(host);
    if (!W.NoorAIUI) {
      host.innerHTML = '<div class="fthint">محرّك الذكاء الاصطناعي مش متحمّل.</div>';
      return;
    }
    /* حساب العناصر مؤجل: مبنعملهوش غير لما المستخدم يبحث فعلاً */
    var cacheItems = null;
    function computeItems() {
      if (cacheItems) return cacheItems;
      var items = null, rep = null;
      try {
        if (W.NoorAIContent && W.NoorAIContent.buildItems) {
          var rr = W.NoorAIContent.buildItems(W);
          if (rr && rr.items && rr.items.length) { items = rr.items; rep = rr.report || null; }
        }
      } catch (e) { items = null; }
      var local = buildItems();
      if (items && items.length) {
        var seen = {}, merged = [];
        function addIt(x) {
          var k = String(x.title || '') + '|' + String(x.body || '').slice(0, 120);
          if (seen[k]) return;
          seen[k] = 1; merged.push(x);
        }
        local.forEach(addIt); items.forEach(addIt);
        items = merged;
      } else {
        items = local;
      }
      var CAP = 100000;
      W.__AI_CAPPED = items.length > CAP ? (items.length - CAP) : 0;
      if (items.length > CAP) items = items.slice(0, CAP);
      W.__AI_REPORT = rep;
      cacheItems = items;
      return items;
    }
    var items = [];
    var t0 = Date.now();
    try {
      W.NoorAIUI.mount(host, { items: [], lazy: true, getItems: computeItems });
      /* إخلاء الفهرس بعد ٥ دقايق سكون */
      (function () {
        var idle = null;
        function release() {
          try { if (W.__AI_RELEASE) W.__AI_RELEASE(); } catch (e) {}
        }
        function bump() {
          if (idle) clearTimeout(idle);
          idle = setTimeout(release, 5 * 60 * 1000);
        }
        ['click', 'input', 'keydown', 'touchstart'].forEach(function (ev) {
          host.addEventListener(ev, bump, true);
        });
        bump();
      })();
      W.__AI_MOUNT_MS = Date.now() - t0;
      /* حارس الذاكرة: لو عدّينا الحد نقول للمستخدم إن الفهرس جزئي */
      try {
        var mem = (window.performance && performance.memory) ? performance.memory.usedJSHeapSize / 1048576 : 0;
        W.__AI_HEAP = +mem.toFixed(1);
        if (mem > 260) {
          var warn = el('div', 'fthint', 'الفهرس جزئي — الذاكرة وصلت ' + mem.toFixed(0) + ' م.ب، عشان التطبيق يفضل شغال.');
          warn.style.cssText = 'padding:8px 12px;color:#8a5a00;background:#fff7e0;font-size:12px';
          host.insertBefore(warn, host.firstChild);
        }
      } catch (e) {}
    } catch (e) {
      host.innerHTML = '<div class="fthint">حصل خطأ في تشغيل القسم: ' + String(e.message) + '</div>';
    }
  }

  function addButton() {
    if (document.getElementById('aiFab')) return;
    var b = el('button', 'ai-fab', 'AI');
    b.id = 'aiFab';
    b.setAttribute('aria-label', 'نور AI');
    b.style.cssText = 'position:fixed;left:14px;bottom:18px;z-index:8000;width:52px;height:52px;border-radius:50%;border:0;' +
      'background:#19a86b;color:#fff;font-weight:700;font-size:15px;box-shadow:none;';
    /* زرار مخفي: ٥ دوسات سريعة على زرار AI = تقرير selfTest على الجهاز */
    var taps = 0, tapT = 0;
    b.onclick = function () {
      var now = Date.now();
      if (now - tapT < 1600) taps++; else taps = 1;
      tapT = now;
      if (taps >= 5) { taps = 0; runSelfTest(); return; }
      open();
    };
    document.body.appendChild(b);
  }

  /* ---------- تقرير القياس على الجهاز (مخفي) ---------- */
  function runSelfTest() {
    var box = document.getElementById('aiSelfTest');
    if (!box) {
      box = el('div', '');
      box.id = 'aiSelfTest';
      box.style.cssText = 'position:fixed;inset:8% 6%;z-index:9999;background:#fff;color:#111;border-radius:14px;' +
        'padding:14px;overflow:auto;direction:rtl;font-size:13px;line-height:1.9;box-shadow:0 8px 30px rgba(0,0,0,.25)';
      document.body.appendChild(box);
    }
    box.innerHTML = '<b>قياس الذكاء الاصطناعي على الجهاز</b><div class="fthint">جاري القياس…</div>';
    setTimeout(function () {
      var out = {};
      try { out = (window.NoorAI && window.NoorAI.selfTest) ? window.NoorAI.selfTest() : { error: 'NoorAI.selfTest مش موجود' }; }
      catch (e) { out = { error: String(e.message || e) }; }
      var m = window.performance && performance.memory ? performance.memory.usedJSHeapSize / 1048576 : null;
      var rows = [];
      function fmt(v){ return (v===0||v==='0') ? 'أقل من ١' : v; }
      function line(k, v) { v=fmt(v); rows.push('<div style="display:flex;justify-content:space-between;border-bottom:1px solid #eee"><span>' + k + '</span><b>' + v + '</b></div>'); }
      line('عناصر مفهرسة', (window.__AI_ITEMS || (window.NoorAI && window.NoorAI.items ? window.NoorAI.items.length : '—')));
      if (out.docs != null) line('docs', out.docs);
      if (out.terms != null) line('terms', out.terms);
      if (out.buildMs != null) line('buildMs', Math.round(out.buildMs));
      if (out.searchP50 != null) line('search P50', Math.round(out.searchP50) + ' ms');
      if (out.searchP95 != null) line('search P95', Math.round(out.searchP95) + ' ms');
      if (out.heapMB != null) line('heap (selfTest)', out.heapMB + ' MB');
      if (m != null) line('heap (المتصفح)', m.toFixed(1) + ' MB');
      if (window.__AI_MOUNT_MS != null) line('زمن تركيب الشاشة', window.__AI_MOUNT_MS + ' ms');
      if (out.error) line('خطأ', out.error);
      rows.push('<div style="margin-top:10px"><button id="aiSelfTestClose" style="padding:8px 16px;border:0;border-radius:10px;background:#19a86b;color:#fff">تمام</button></div>');
      rows.push('<div class="fthint" style="margin-top:8px">القياس ده على التليفون نفسه، مش تقدير.</div>');
      box.innerHTML = '<b>قياس الذكاء الاصطناعي على الجهاز</b>' + rows.join('');
      var c = document.getElementById('aiSelfTestClose');
      if (c) c.onclick = function () { box.style.display = 'none'; };
    }, 60);
  }

  function boot() {
    addButton();
    setTimeout(addButton, 3000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
