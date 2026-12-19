/* feat_search_organize.js — حزمتين في ملف واحد
   «بحث» (٨): sr_all · sr_inside · sr_tashkeel · sr_meaning · sr_suggest · sr_history · sr_scope · sr_highlight
   «تنظيم» (٨): or_fav · or_notes · or_marks · or_playlist · or_sort · or_ayahs · or_backup · or_khatmat
   ملف مستقل زي feat_azkar.js. بيبحث في محتوى التطبيق نفسه (QASAS · QTEXT · QUIZ) — أوفلاين بالكامل،
   وكل حاجة المستخدم بيعملها (مفضلة، ملاحظات، علامات، قوائم، آيات، ختمات) محفوظة في localStorage. */
(function (W) {
  'use strict';

  function jget(k, d) { try { var v = W.localStorage.getItem('feat.' + k); return (v === null || v === undefined) ? d : JSON.parse(v); } catch (e) { return d; } }
  function jset(k, v) { try { W.localStorage.setItem('feat.' + k, JSON.stringify(v)); } catch (e) {} }
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var AR = '٠١٢٣٤٥٦٧٨٩';
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return AR.charAt(+d); }); }
  function el(h) { var d = document.createElement('div'); d.innerHTML = String(h).trim(); return d.firstChild; }
  function copyText(txt) {
    txt = String(txt || '');
    if (!txt) return false;
    try {
      var ta = document.createElement('textarea');
      ta.value = txt;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-2000px';
      document.body.appendChild(ta);
      ta.select();
      ta.setSelectionRange(0, txt.length);
      var ok = document.execCommand('copy');
      document.body.removeChild(ta);
      if (ok) return true;
    } catch (e) {}
    try {
      if (W.navigator && W.navigator.clipboard && W.navigator.clipboard.writeText) {
        W.navigator.clipboard.writeText(txt);
        return true;
      }
    } catch (e) {}
    return false;
  }
  function pad(n) { n = parseInt(n, 10) || 0; return (n < 10 ? '0' : '') + n; }
  function dayKey(d) { d = d || new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function now() { return Date.now(); }

  /* تطبيع عربي: نشيل التشكيل ونوحّد الحروف */
  function norm(s) {
    return String(s || '')
      .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
      .replace(/[أإآٱ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ة/g, 'ه')
      .replace(/ؤ/g, 'و')
      .replace(/ئ/g, 'ي')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();
  }

  function injectCss() {
    if (document.getElementById('soCss')) return;
    var css = ''
      + '.soov{position:fixed;inset:0;z-index:60;display:flex;flex-direction:column;background:linear-gradient(180deg,var(--bg2,#0c1512),var(--bg,#070c0a))}'
      + '.sobar{display:flex;align-items:center;gap:10px;padding:12px 14px;border-bottom:1px solid var(--line,#22352c);background:rgba(7,12,10,.95)}'
      + '.soback,.sox{background:rgba(255,255,255,.06);border:1px solid var(--line,#22352c);color:var(--txt,#eef6f1);width:38px;height:38px;border-radius:12px;font-size:20px;line-height:1;font-family:inherit;flex:0 0 38px}'
      + '.sotitle{flex:1;font-weight:700;font-size:17px}'
      + '.sobody{flex:1;overflow-y:auto;padding:14px;width:100%;max-width:760px;margin:0 auto}'
      + '.socard{background:var(--card,#121e19);border:1px solid var(--line,#22352c);border-radius:16px;padding:14px;margin-bottom:12px}'
      + '.somid{font-size:17px;font-weight:700;margin-bottom:6px}'
      + '.somuted{color:var(--muted,#93aa9f);font-size:13px;line-height:1.8}'
      + '.sobtn{background:var(--acc,#25d08c);color:#04140e;border:0;border-radius:12px;padding:10px 13px;font-family:inherit;font-size:14px;font-weight:700;cursor:pointer}'
      + '.sobtn.ghost{background:transparent;border:1px solid var(--line,#22352c);color:var(--txt,#eef6f1)}'
      + '.sobtn:disabled{opacity:.45}'
      + '.sorow{display:flex;gap:10px;flex-wrap:wrap;margin-top:10px}'
      + '.sorow>button{flex:1 1 auto}'
      + '.soinput{width:100%;box-sizing:border-box;background:rgba(255,255,255,.04);border:1px solid var(--line,#22352c);border-radius:12px;color:var(--txt,#eef6f1);font-family:inherit;font-size:15px;padding:11px 13px}'
      + '.sochips{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}'
      + '.sochip{border:1px solid var(--line,#22352c);background:transparent;color:var(--txt,#eef6f1);border-radius:999px;padding:7px 12px;font-family:inherit;font-size:13px;cursor:pointer}'
      + '.sochip.on{background:var(--acc,#25d08c);color:#04140e;border-color:var(--acc,#25d08c)}'
      + '.soitem{display:flex;gap:10px;padding:11px 0;border-bottom:1px dashed rgba(255,255,255,.08);cursor:pointer}'
      + '.soitem:last-child{border-bottom:0}'
      + '.soitem .son{flex:1;font-size:14px;line-height:1.7;min-width:0}'
      + '.soitem .soc{color:var(--muted,#93aa9f);font-size:11px;white-space:nowrap;align-self:flex-start;padding-top:2px}'
      + '.sotag{display:inline-block;font-size:11px;padding:1px 7px;border-radius:999px;background:rgba(37,208,140,.16);color:var(--acc,#25d08c);margin-inline-start:6px}'
      + '.sotag.gold{background:rgba(242,193,78,.16);color:var(--gold,#f2c14e)}'
      + '.soempty{border:1px dashed rgba(255,255,255,.18);border-radius:14px;padding:14px;color:var(--muted,#93aa9f);font-size:13px;line-height:1.8}'
      + '.sotxt{font-size:15px;line-height:2;white-space:pre-wrap}'
      + '.sohl{background:rgba(242,193,78,.35);border-radius:4px;padding:0 2px}'
      + '.sosent{display:inline;cursor:pointer}'
      + '.sosent.c1{background:rgba(242,193,78,.35);border-radius:4px}'
      + '.sosent.c2{background:rgba(37,208,140,.3);border-radius:4px}'
      + '.sosent.c3{background:rgba(226,86,77,.28);border-radius:4px}'
      + '.soprog{height:8px;border-radius:6px;background:rgba(255,255,255,.08);overflow:hidden;margin:8px 0}'
      + '.soprog>i{display:block;height:100%;background:var(--acc,#25d08c)}';
    var st = document.createElement('style');
    st.id = 'soCss';
    st.textContent = css;
    document.head.appendChild(st);
  }

  var stack = [];
  function screen(title, build) {
    injectCss();
    var ov = el('<div class="soov"></div>');
    var bar = el('<div class="sobar"><button class="soback" aria-label="رجوع">\u2039</button><div class="sotitle">' + esc(title) + '</div><button class="sox" aria-label="قفل">\u00D7</button></div>');
    var body = el('<div class="sobody"></div>');
    ov.appendChild(bar); ov.appendChild(body);
    document.body.appendChild(ov);
    stack.push(ov);
    var timers = [], cleaners = [];
    var api = { body: body, ov: ov, every: function (ms, fn) { var id = setInterval(fn, ms); timers.push(id); return id; }, onClose: function (f) { cleaners.push(f); } };
    function close() {
      timers.forEach(clearInterval);
      cleaners.forEach(function (f) { try { f(); } catch (e) {} });
      var i = stack.indexOf(ov);
      if (i >= 0) stack.splice(i, 1);
      if (ov.parentNode) ov.parentNode.removeChild(ov);
    }
    bar.querySelector('.soback').onclick = function () { close(); };
    bar.querySelector('.sox').onclick = function () { closeAll(); };
    ov.__close = close;
    try { build(body, api); } catch (e) { body.appendChild(el('<div class="socard">حصل خطأ في الشاشة: ' + esc(e.message) + '</div>')); }
    return ov;
  }
  function close() { var ov = stack.pop(); if (ov && ov.__close) ov.__close(); }
  function closeAll() { while (stack.length) close(); }

  /* =====================================================================
     الفهرس المشترك
     ===================================================================== */
  var CORPUS = null;
  function buildCorpus() {
    if (CORPUS) return CORPUS;
    var items = [];
    (W.QASAS || []).forEach(function (s, i) {
      if (!s || !s.title) return;
      items.push({ type: 'story', idx: i, title: s.title, text: String(s.body || ''), n: norm(s.title + ' ' + s.body) });
    });
    var T = W.QTEXT, IDX = W.QURAN_INDEX || [];
    if (T && T.s) {
      T.s.forEach(function (verses, si) {
        var name = (IDX[si] || {}).name || ('سورة ' + (si + 1));
        verses.forEach(function (v, vi) {
          items.push({ type: 'ayah', sura: si + 1, aya: vi + 1, title: name + ' — ' + (vi + 1), text: v, n: norm(v) });
        });
      });
    }
    (W.QUIZ || []).forEach(function (q, i) {
      if (!q || !q.q) return;
      items.push({ type: 'quiz', idx: i, title: q.q, text: (q.a || []).join(' · '), n: norm(q.q + ' ' + (q.a || []).join(' ')), level: q.level, topic: q.topic });
    });
    CORPUS = items;
    return items;
  }

  function search(q, opts) {
    opts = opts || {};
    var nq = norm(q);
    if (!nq || nq.length < 2) return [];
    var out = [];
    var list = buildCorpus();
    for (var i = 0; i < list.length; i++) {
      var it = list[i];
      if (opts.type && opts.type !== 'all' && it.type !== opts.type) continue;
      var pos = it.n.indexOf(nq);
      if (pos < 0) continue;
      out.push({ item: it, pos: pos, score: (it.type === 'story' ? 3 : it.type === 'ayah' ? 2 : 1) });
      if (out.length >= 400) break;
    }
    out.sort(function (a, b) { return b.score - a.score; });
    return out;
  }

  function snippet(it, q, len) {
    len = len || 90;
    var text = it.text || '';
    var nq = norm(q);
    var p = norm(text).indexOf(nq);
    if (p < 0) return esc(String(text).slice(0, len)) + '…';
    var start = Math.max(0, p - 30);
    return '…' + esc(String(text).slice(start, start + len)) + '…';
  }

  function favKeyOf(it) {
    return it.type === 'story' ? 'story:' + it.idx : it.type === 'ayah' ? 'ayah:' + it.sura + ':' + it.aya : 'quiz:' + it.idx;
  }
  function isFav(it) {
    var k = favKeyOf(it), l = favList(), f = false;
    l.forEach(function (x) { if (x.key === k) f = true; });
    return f;
  }
  function barHTML(it) {
    return '<div class="socard"><div class="sorow">'
      + '<button class="sobtn" id="soFavBtn" style="font-size:17px">' + (isFav(it) ? '\u2764\uFE0F في المفضلة' : '\uD83E\uDD0D أضف للمفضلة') + '</button>'
      + '<button class="sobtn ghost" id="soCopyBtn">انسخ النص</button></div>'
      + '<div class="somuted" id="soBarMsg" style="margin-top:8px"></div></div>';
  }
  function barWire(b, it) {
    var btn = b.querySelector('#soFavBtn'), cp = b.querySelector('#soCopyBtn'), msg = b.querySelector('#soBarMsg');
    if (!btn || !cp || !msg) return;
    btn.onclick = function () {
      var added = favToggle(it);
      btn.textContent = added ? '\u2764\uFE0F في المفضلة' : '\uD83E\uDD0D أضف للمفضلة';
      msg.textContent = added ? 'اتضافت في المفضلة — هتلاقيها في «قصصي».' : 'اتشالت من المفضلة.';
    };
    cp.onclick = function () {
      msg.textContent = copyText(it.text || '') ? 'اتنسخ النص.' : 'النسخ مش متاح على الجهاز ده، جرّب تحدّد النص بإيدك.';
    };
  }
  function openStory(i) {
    var s = (W.QASAS || [])[i];
    if (!s) return;
    bumpRead(i);
    var it = { type: 'story', idx: i, title: s.title, text: s.body };
    screen(s.title, function (b) {
      b.innerHTML = '<div class="socard"><div class="sotxt">' + esc(s.body) + '</div></div>' + barHTML(it);
      barWire(b, it);
    });
  }
  function openAyah(sura, aya) {
    var T = W.QTEXT, IDX = W.QURAN_INDEX || [];
    if (!T || !T.s || !T.s[sura - 1]) return;
    var name = (IDX[sura - 1] || {}).name || '';
    var verse = T.s[sura - 1][aya - 1] || '';
    var it = { type: 'ayah', sura: sura, aya: aya, title: name + ' — ' + aya, text: verse };
    screen('سورة ' + name, function (b) {
      b.innerHTML = '<div class="socard"><div class="somid">الآية ' + ar(aya) + '</div>'
        + '<div class="sotxt">' + esc(verse) + '</div></div>' + barHTML(it);
      barWire(b, it);
    });
  }
  function openItem(it) {
    if (it.type === 'story') openStory(it.idx);
    else if (it.type === 'ayah') openAyah(it.sura, it.aya);
    else screen('سؤال', function (b) {
      var q = (W.QUIZ || [])[it.idx];
      var qit = { type: 'quiz', idx: it.idx, title: q.q, text: q.q + '\n' + (q.a || []).join('\n') };
      var h = '<div class="socard"><div class="somid">' + esc(q.q) + '</div>';
      (q.a || []).forEach(function (o, k) {
        h += '<div class="soitem"><div class="son"' + (k === q.c ? ' style="color:var(--acc,#25d08c);font-weight:700"' : '') + '>' + esc(o) + '</div></div>';
      });
      h += '<div class="somuted" style="margin-top:8px">المستوى: ' + esc(q.level || '') + ' · الموضوع: ' + esc(q.topic || '') + '</div></div>';
      b.innerHTML = h + barHTML(qit);
      barWire(b, qit);
    });
  }

  function readCounts() { return jget('so.reads', {}); }
  function bumpRead(i) {
    var r = readCounts();
    r[i] = r[i] || { n: 0, ts: 0 };
    r[i].n++; r[i].ts = now();
    jset('so.reads', r);
  }
  function addHistory(q) {
    if (!q || norm(q).length < 2) return;
    var h = jget('so.hist', []);
    h = h.filter(function (x) { return norm(x) !== norm(q); });
    h.unshift(q);
    jset('so.hist', h.slice(0, 25));
  }

  /* شاشة بحث عامة */
  function searchScreen(title, opts) {
    return function () {
      screen(title, function (body) {
        opts = opts || {};
        var q = '';
        var box = el('<div></div>');
        body.appendChild(box);
        function draw() {
          var res = q ? search(q, opts) : [];
          var h = '<div class="socard"><input class="soinput" id="soQ" placeholder="' + esc(opts.placeholder || 'اكتب كلمة…') + '" value="' + esc(q) + '">'
            + '<div class="somuted" style="margin-top:8px">اكتب حرفين على الأقل. البحث شغّال على قصص التطبيق وآياته وأسئلته، ومحتاجش نت.</div></div>';
          if (q) {
            h += '<div class="socard"><div class="somuted">' + ar(res.length) + ' نتيجة' + (res.length >= 400 ? ' (أول ٤٠٠)' : '') + '</div>';
            if (!res.length) h += '<div class="soempty">مفيش حاجة بالكلمة دي. جرّب كلمة أقصر أو من غير تشكيل.</div>';
            res.slice(0, 60).forEach(function (r, i) {
              var t = r.item.type === 'story' ? 'قصة' : r.item.type === 'ayah' ? 'آية' : 'سؤال';
              h += '<div class="soitem" data-i="' + i + '"><div class="son">'
                + '<b>' + esc(r.item.title) + '</b><span class="sotag">' + t + '</span>'
                + '<div class="somuted">' + snippet(r.item, q, 80) + '</div></div></div>';
            });
            h += '</div>';
          }
          box.innerHTML = h;
          var inp = box.querySelector('#soQ');
          inp.oninput = function () {
            q = inp.value.trim();
            var pos = inp.selectionStart;
            draw();
            var ni = box.querySelector('#soQ');
            if (ni) { ni.focus(); try { ni.setSelectionRange(pos, pos); } catch (e) {} }
          };
          Array.prototype.forEach.call(box.querySelectorAll('[data-i]'), function (d) {
            d.onclick = function () {
              addHistory(q);
              var r = res[+d.getAttribute('data-i')];
              if (r) openItem(r.item);
            };
          });
        }
        draw();
      });
    };
  }

  /* ب) ١ · بحث في كل التطبيق */
  var F_ALL = { key: 'sr_all', title: 'بحث في كل حاجة', sub: 'قصص وقرآن وأسئلة في مكان واحد', run: searchScreen('بحث في كل حاجة', { placeholder: 'اكتب أي كلمة…' }) };

  /* ب) ٢ · بحث جوه قسم معين */
  var F_INSIDE = {
    key: 'sr_inside',
    title: 'بحث جوه قسم',
    sub: 'دوّر جوه القصص أو القرآن أو الأسئلة',
    run: function () {
      screen('بحث جوه قسم', function (body) {
        var scope = jget('so.scope', 'story');
        var q = '';
        var box = el('<div></div>');
        body.appendChild(box);
        var NAMES = { story: 'القصص', ayah: 'القرآن', quiz: 'الأسئلة' };
        function draw() {
          var res = q ? search(q, { type: scope }) : [];
          var h = '<div class="socard"><div class="sochips">';
          ['story', 'ayah', 'quiz'].forEach(function (t) {
            h += '<button class="sochip' + (scope === t ? ' on' : '') + '" data-scope="' + t + '">' + NAMES[t] + '</button>';
          });
          h += '</div><input class="soinput" id="soQ" placeholder="اكتب كلمة…" value="' + esc(q) + '" style="margin-top:10px"></div>';
          if (q) {
            h += '<div class="socard"><div class="somuted">' + ar(res.length) + ' نتيجة في ' + NAMES[scope] + '</div>';
            res.slice(0, 80).forEach(function (r, i) {
              h += '<div class="soitem" data-i="' + i + '"><div class="son"><b>' + esc(r.item.title) + '</b>'
                + '<div class="somuted">' + snippet(r.item, q, 80) + '</div></div></div>';
            });
            h += '</div>';
          }
          box.innerHTML = h;
          Array.prototype.forEach.call(box.querySelectorAll('[data-scope]'), function (b) {
            b.onclick = function () { scope = b.getAttribute('data-scope'); jset('so.scope', scope); draw(); };
          });
          var inp = box.querySelector('#soQ');
          inp.oninput = function () {
            q = inp.value.trim();
            var pos = inp.selectionStart;
            draw();
            var ni = box.querySelector('#soQ');
            if (ni) { ni.focus(); try { ni.setSelectionRange(pos, pos); } catch (e) {} }
          };
          Array.prototype.forEach.call(box.querySelectorAll('[data-i]'), function (d) {
            d.onclick = function () { addHistory(q); openItem(res[+d.getAttribute('data-i')].item); };
          });
        }
        draw();
      });
    }
  };

  /* ب) ٣ · بحث بالتشكيل أو من غيره */
  var F_TASHKEEL = {
    key: 'sr_tashkeel',
    title: 'بحث بالتشكيل أو من غيره',
    sub: 'اكتب «الْحَمْد» أو «الحمد» — نفس النتيجة',
    run: function () {
      screen('بحث بالتشكيل أو من غيره', function (body) {
        var q = '';
        var box = el('<div></div>');
        body.appendChild(box);
        function draw() {
          var res = q ? search(q, {}) : [];
          var h = '<div class="socard"><input class="soinput" id="soQ" placeholder="اكتب بالتشكيل أو من غيره…" value="' + esc(q) + '">'
            + '<div class="somuted" style="margin-top:8px">البحث بيتجاهل التشكيل ويوحّد (أ إ آ ← ا) و(ى ← ي) و(ة ← ه)، فتلاقي الكلمة مهما كتبتها.</div></div>';
          if (q) {
            h += '<div class="socard"><div class="somuted">' + ar(res.length) + ' نتيجة للكلمة «' + esc(q) + '»</div>';
            res.slice(0, 60).forEach(function (r, i) {
              h += '<div class="soitem" data-i="' + i + '"><div class="son"><b>' + esc(r.item.title) + '</b>'
                + '<div class="somuted">' + snippet(r.item, q, 80) + '</div></div></div>';
            });
            h += '</div>';
          }
          box.innerHTML = h;
          var inp = box.querySelector('#soQ');
          inp.oninput = function () {
            q = inp.value.trim();
            var pos = inp.selectionStart;
            draw();
            var ni = box.querySelector('#soQ');
            if (ni) { ni.focus(); try { ni.setSelectionRange(pos, pos); } catch (e) {} }
          };
          Array.prototype.forEach.call(box.querySelectorAll('[data-i]'), function (d) {
            d.onclick = function () { addHistory(q); openItem(res[+d.getAttribute('data-i')].item); };
          });
        }
        draw();
      });
    }
  };

  /* ب) ٤ · بحث بالمعنى */
  var TOPICS = {
    'صبر': ['صبر', 'احتسب', 'ابتلي', 'مصيبه', 'اجر'],
    'ظلم': ['ظلم', 'طغيان', 'جبروت', 'ظالم', 'بغي'],
    'توبه': ['توبه', 'استغفار', 'رجع', 'ندم', 'غفر'],
    'شكر': ['شكر', 'حمد', 'نعمه', 'فضل'],
    'خوف': ['خوف', 'رهبه', 'خشيه', 'فزع'],
    'رزق': ['رزق', 'مال', 'كسب', 'تجاره', 'زرع'],
    'يتيم': ['يتيم', 'والدين', 'ام', 'اب', 'طفل'],
    'موت': ['موت', 'قبر', 'بعث', 'حساب', 'قيامه'],
    'علم': ['علم', 'معرفه', 'حكمه', 'تعلم', 'كتاب'],
    'عدل': ['عدل', 'قسط', 'ميزان', 'حق'],
    'كذب': ['كذب', 'افتراء', 'زور', 'بهتان'],
    'امانه': ['امانه', 'عهد', 'وفاء', 'وعد']
  };
  var F_MEANING = {
    key: 'sr_meaning',
    title: 'بحث بالمعنى',
    sub: 'اكتب «قصة عن الصبر» وهو يجيبلك',
    run: function () {
      screen('بحث بالمعنى', function (body) {
        var cur = jget('so.topic', 'صبر');
        var box = el('<div></div>');
        body.appendChild(box);
        function draw() {
          var keys = Object.keys(TOPICS);
          var words = TOPICS[cur] || [];
          var list = buildCorpus().filter(function (it) {
            if (it.type !== 'story') return false;
            for (var i = 0; i < words.length; i++) if (it.n.indexOf(words[i]) >= 0) return true;
            return false;
          });
          var h = '<div class="socard"><div class="somid">اختار موضوع</div><div class="sochips">';
          keys.forEach(function (k) {
            h += '<button class="sochip' + (cur === k ? ' on' : '') + '" data-t="' + esc(k) + '">' + esc(k) + '</button>';
          });
          h += '</div></div>';
          h += '<div class="socard"><div class="somuted">كلمات البحث عن «' + esc(cur) + '»: ' + esc(words.join(' · ')) + '</div>'
            + '<div class="somuted">' + ar(list.length) + ' قصة</div>';
          if (!list.length) h += '<div class="soempty">مفيش قصة بالكلمات دي. جرّب موضوع تاني.</div>';
          list.slice(0, 40).forEach(function (it, i) {
            h += '<div class="soitem" data-i="' + i + '"><div class="son"><b>' + esc(it.title) + '</b>'
              + '<div class="somuted">' + esc(String(it.text).slice(0, 90)) + '…</div></div></div>';
          });
          h += '</div>';
          box.innerHTML = h;
          Array.prototype.forEach.call(box.querySelectorAll('[data-t]'), function (b) {
            b.onclick = function () { cur = b.getAttribute('data-t'); jset('so.topic', cur); draw(); };
          });
          Array.prototype.forEach.call(box.querySelectorAll('[data-i]'), function (d) {
            d.onclick = function () { openItem(list[+d.getAttribute('data-i')]); };
          });
        }
        draw();
      });
    }
  };

  /* ب) ٥ · اقتراحات ذكية */
  var STOPW = { 'عليه': 1, 'السلام': 1, 'الله': 1, 'من': 1, 'في': 1, 'على': 1, 'الذي': 1, 'ما': 1, 'لا': 1, 'ثم': 1, 'كان': 1, 'قال': 1, 'عن': 1, 'مع': 1, 'هذا': 1, 'هذه': 1, 'كل': 1, 'بعد': 1, 'قبل': 1, 'حتي': 1 };

  function similarStories(baseIdx, limit) {
    var stories = W.QASAS || [];
    var base = stories[baseIdx];
    if (!base) return [];
    var words = norm(base.body).split(' ').filter(function (w) { return w.length > 3 && !STOPW[w]; });
    var freq = {};
    words.forEach(function (w) { freq[w] = (freq[w] || 0) + 1; });
    var out = [];
    stories.forEach(function (s, i) {
      if (i === baseIdx || !s) return;
      var n = norm(s.body);
      var sc = 0;
      Object.keys(freq).forEach(function (w) { if (n.indexOf(w) >= 0) sc += freq[w]; });
      out.push({ i: i, s: s, sc: sc });
    });
    out.sort(function (a, b) { return b.sc - a.sc; });
    return out.slice(0, limit || 8);
  }

  var F_SUGGEST = {
    key: 'sr_suggest',
    title: 'اقتراحات ذكية',
    sub: 'قصة زي اللي قريتها',
    run: function () {
      screen('اقتراحات ذكية', function (body) {
        var box = el('<div></div>');
        body.appendChild(box);
        var reads = readCounts();
        var lastIdx = -1;
        Object.keys(reads).forEach(function (k) {
          if (lastIdx < 0 || reads[k].ts > reads[lastIdx].ts) lastIdx = +k;
        });
        var stories = W.QASAS || [];
        if (lastIdx < 0 || !stories[lastIdx]) {
          box.innerHTML = '<div class="socard soempty">لسه مفتحتش قصة من هنا. افتح قصة الأول وأنا أقترحلك زيها.</div>';
          return;
        }
        var scored = similarStories(lastIdx, 8);
        var h = '<div class="socard"><div class="somid">آخر قصة قريتها</div>'
          + '<div class="somuted">' + esc(stories[lastIdx].title) + '</div>'
          + '<div class="sorow"><button class="sobtn ghost" id="soOpenLast">افتحها تاني</button></div></div>';
        h += '<div class="socard"><div class="somid">قريب منها</div>';
        scored.forEach(function (x, k) {
          h += '<div class="soitem" data-k="' + k + '"><div class="son"><b>' + esc(x.s.title) + '</b>'
            + '<div class="somuted">' + ar(x.sc) + ' كلمة مشتركة</div></div></div>';
        });
        h += '</div>';
        box.innerHTML = h;
        box.querySelector('#soOpenLast').onclick = function () { openStory(lastIdx); };
        Array.prototype.forEach.call(box.querySelectorAll('[data-k]'), function (d) {
          d.onclick = function () { openStory(scored[+d.getAttribute('data-k')].i); };
        });
      });
    }
  };

  /* ب) ٦ · سجل البحث */
  var F_HIST = {
    key: 'sr_history',
    title: 'سجل البحث',
    sub: 'كل اللي دوّرت عليه',
    run: function () {
      screen('سجل البحث', function (body) {
        var box = el('<div></div>');
        body.appendChild(box);
        function draw() {
          var h = jget('so.hist', []);
          var out = '<div class="socard"><div class="somid">آخر البحث</div>';
          if (!h.length) out += '<div class="soempty">لسه ما دوّرتش على حاجة.</div>';
          h.forEach(function (q, i) {
            out += '<div class="soitem" data-q="' + i + '"><div class="son">' + esc(q) + '</div><div class="soc">دوّر تاني</div></div>';
          });
          out += '</div>';
          if (h.length) out += '<div class="socard"><div class="sorow"><button class="sobtn ghost" id="soClear">امسح السجل</button></div></div>';
          box.innerHTML = out;
          Array.prototype.forEach.call(box.querySelectorAll('[data-q]'), function (d) {
            d.onclick = function () {
              var q = h[+d.getAttribute('data-q')];
              screen('نتايج «' + q + '»', function (b) {
                var res = search(q, {});
                var s = '<div class="socard"><div class="somuted">' + ar(res.length) + ' نتيجة</div>';
                res.slice(0, 60).forEach(function (r, i) {
                  s += '<div class="soitem" data-i="' + i + '"><div class="son"><b>' + esc(r.item.title) + '</b>'
                    + '<div class="somuted">' + snippet(r.item, q, 80) + '</div></div></div>';
                });
                s += '</div>';
                b.innerHTML = s;
                Array.prototype.forEach.call(b.querySelectorAll('[data-i]'), function (x) {
                  x.onclick = function () { openItem(res[+x.getAttribute('data-i')].item); };
                });
              });
            };
          });
          var c = box.querySelector('#soClear');
          if (c) c.onclick = function () { jset('so.hist', []); draw(); };
        }
        draw();
      });
    }
  };

  /* ب) ٧ · بحث بفلاتر */
  var F_SCOPE = {
    key: 'sr_scope',
    title: 'بحث بفلاتر',
    sub: 'اختار النوع والترتيب',
    run: function () {
      screen('بحث بفلاتر', function (body) {
        var q = '', type = 'all', sortBy = 'rel';
        var box = el('<div></div>');
        body.appendChild(box);
        function draw() {
          var res = q ? search(q, { type: type }) : [];
          if (sortBy === 'short') res.sort(function (a, b) { return (a.item.text || '').length - (b.item.text || '').length; });
          if (sortBy === 'long') res.sort(function (a, b) { return (b.item.text || '').length - (a.item.text || '').length; });
          var h = '<div class="socard"><input class="soinput" id="soQ" placeholder="اكتب كلمة…" value="' + esc(q) + '">'
            + '<div class="sochips" style="margin-top:10px">';
          [['all', 'الكل'], ['story', 'قصص'], ['ayah', 'آيات'], ['quiz', 'أسئلة']].forEach(function (t) {
            h += '<button class="sochip' + (type === t[0] ? ' on' : '') + '" data-type="' + t[0] + '">' + t[1] + '</button>';
          });
          h += '</div><div class="sochips">';
          [['rel', 'أهمية'], ['short', 'الأقصر'], ['long', 'الأطول']].forEach(function (t) {
            h += '<button class="sochip' + (sortBy === t[0] ? ' on' : '') + '" data-sort="' + t[0] + '">' + t[1] + '</button>';
          });
          h += '</div></div>';
          if (q) {
            h += '<div class="socard"><div class="somuted">' + ar(res.length) + ' نتيجة</div>';
            res.slice(0, 80).forEach(function (r, i) {
              h += '<div class="soitem" data-i="' + i + '"><div class="son"><b>' + esc(r.item.title) + '</b>'
                + '<div class="somuted">' + snippet(r.item, q, 80) + '</div></div></div>';
            });
            h += '</div>';
          }
          box.innerHTML = h;
          var inp = box.querySelector('#soQ');
          inp.oninput = function () {
            q = inp.value.trim();
            var pos = inp.selectionStart;
            draw();
            var ni = box.querySelector('#soQ');
            if (ni) { ni.focus(); try { ni.setSelectionRange(pos, pos); } catch (e) {} }
          };
          Array.prototype.forEach.call(box.querySelectorAll('[data-type]'), function (b) {
            b.onclick = function () { type = b.getAttribute('data-type'); draw(); };
          });
          Array.prototype.forEach.call(box.querySelectorAll('[data-sort]'), function (b) {
            b.onclick = function () { sortBy = b.getAttribute('data-sort'); draw(); };
          });
          Array.prototype.forEach.call(box.querySelectorAll('[data-i]'), function (d) {
            d.onclick = function () { openItem(res[+d.getAttribute('data-i')].item); };
          });
        }
        draw();
      });
    }
  };

  /* ب) ٨ · نتايج مبروزة */
  var F_HIGHLIGHT = {
    key: 'sr_highlight',
    title: 'نتايج مبروزة',
    sub: 'الكلمة واضحة جوه النص',
    run: function () {
      screen('نتايج مبروزة', function (body) {
        var q = '';
        var box = el('<div></div>');
        body.appendChild(box);
        function hl(text, term) {
          var nq = norm(term);
          if (!nq) return esc(text);
          var p = norm(text).indexOf(nq);
          if (p < 0) return esc(text);
          return esc(text.slice(0, p)) + '<span class="sohl">' + esc(text.slice(p, p + term.length)) + '</span>' + esc(text.slice(p + term.length));
        }
        function draw() {
          var res = q ? search(q, {}) : [];
          var h = '<div class="socard"><input class="soinput" id="soQ" placeholder="اكتب كلمة…" value="' + esc(q) + '">'
            + '<div class="somuted" style="margin-top:8px">الكلمة بتظهر مبروزة جوه النص، وتقدر تفتح النتيجة كاملة.</div></div>';
          if (q) {
            h += '<div class="socard"><div class="somuted">' + ar(res.length) + ' نتيجة</div>';
            res.slice(0, 40).forEach(function (r, i) {
              h += '<div class="soitem" data-i="' + i + '"><div class="son"><b>' + esc(r.item.title) + '</b>'
                + '<div class="sotxt" style="font-size:13px;line-height:1.9;margin-top:4px">' + hl(String(r.item.text).slice(0, 220), q) + '…</div></div></div>';
            });
            h += '</div>';
          }
          box.innerHTML = h;
          var inp = box.querySelector('#soQ');
          inp.oninput = function () {
            q = inp.value.trim();
            var pos = inp.selectionStart;
            draw();
            var ni = box.querySelector('#soQ');
            if (ni) { ni.focus(); try { ni.setSelectionRange(pos, pos); } catch (e) {} }
          };
          Array.prototype.forEach.call(box.querySelectorAll('[data-i]'), function (d) {
            d.onclick = function () { addHistory(q); openItem(res[+d.getAttribute('data-i')].item); };
          });
        }
        draw();
      });
    }
  };

  /* =====================================================================
     ت) ١ · المفضلة
     ===================================================================== */
  function favList() { return jget('so.fav', []); }
  function favToggle(item) {
    var l = favList();
    var key = favKeyOf(item);
    var i = -1;
    l.forEach(function (x, k) { if (x.key === key) i = k; });
    if (i >= 0) { l.splice(i, 1); jset('so.fav', l); return false; }
    l.unshift({ key: key, type: item.type, title: item.title, idx: item.idx, sura: item.sura, aya: item.aya, ts: now() });
    jset('so.fav', l);
    return true;
  }
  var F_MYSTORIES = {
    key: 'or_mystories',
    title: 'قصصي',
    sub: 'القصص اللي حطيت عليها قلب',
    run: function () {
      screen('قصصي', function (body) {
        var box = el('<div></div>');
        body.appendChild(box);
        function draw() {
          var all = favList(), l = all.filter(function (x) { return x.type === 'story'; });
          var h = '<div class="socard"><div class="somid">قصصي (' + ar(l.length) + ')</div>';
          if (!l.length) h += '<div class="soempty">لسه مفيش قصة في قصصي. افتح أي قصة واضغط القلب.</div>';
          l.forEach(function (x, i) {
            h += '<div class="soitem" data-i="' + i + '"><div class="son"><b>' + esc(x.title) + '</b></div>'
              + '<button class="sobtn ghost" data-del="' + i + '" style="padding:6px 10px;font-size:12px">شيل</button></div>';
          });
          h += '</div>';
          box.innerHTML = h;
          Array.prototype.forEach.call(box.querySelectorAll('[data-i]'), function (d) {
            d.onclick = function (e) {
              if (e.target && e.target.getAttribute && e.target.getAttribute('data-del') !== null) return;
              var x = l[+d.getAttribute('data-i')];
              if (x) openStory(x.idx);
            };
          });
          Array.prototype.forEach.call(box.querySelectorAll('[data-del]'), function (b) {
            b.onclick = function (e) {
              e.stopPropagation();
              var x = l[+b.getAttribute('data-del')];
              if (!x) return;
              var rest = all.filter(function (y) { return y.key !== x.key; });
              jset('so.fav', rest);
              draw();
            };
          });
        }
        draw();
      });
    }
  };
  var F_FAV = {
    key: 'or_fav',
    title: 'المفضلة',
    sub: 'كل اللي حبيته في مكان',
    run: function () {
      screen('المفضلة', function (body) {
        var box = el('<div></div>');
        body.appendChild(box);
        function draw() {
          var l = favList();
          var h = '<div class="socard"><div class="somid">المفضلة (' + ar(l.length) + ')</div>';
          if (!l.length) h += '<div class="soempty">مفيش حاجة في المفضلة لسه.</div>';
          l.forEach(function (x, i) {
            var t = x.type === 'story' ? 'قصة' : x.type === 'ayah' ? 'آية' : 'سؤال';
            h += '<div class="soitem" data-i="' + i + '"><div class="son"><b>' + esc(x.title) + '</b><span class="sotag">' + t + '</span></div>'
              + '<button class="sobtn ghost" data-del="' + i + '" style="padding:6px 10px;font-size:12px">شيل</button></div>';
          });
          h += '</div>';
          box.innerHTML = h;
          Array.prototype.forEach.call(box.querySelectorAll('[data-i]'), function (d) {
            d.onclick = function (e) {
              if (e.target && e.target.getAttribute && e.target.getAttribute('data-del') !== null) return;
              var x = l[+d.getAttribute('data-i')];
              if (x.type === 'story') openStory(x.idx);
              else if (x.type === 'ayah') openAyah(x.sura, x.aya);
            };
          });
          Array.prototype.forEach.call(box.querySelectorAll('[data-del]'), function (b) {
            b.onclick = function () {
              var l2 = favList();
              l2.splice(+b.getAttribute('data-del'), 1);
              jset('so.fav', l2);
              draw();
            };
          });
        }
        draw();
      });
    }
  };

  /* ت) ٢ · دفتر ملاحظاتي */
  var F_NOTES = {
    key: 'or_notes',
    title: 'دفتر ملاحظاتي — ملاحظات حرة',
    sub: 'اكتب أي حاجة عجبتك',
    run: function () {
      screen('دفتر ملاحظاتي', function (body) {
        var box = el('<div></div>');
        body.appendChild(box);
        function draw() {
          var l = jget('so.notes', []);
          var h = '<div class="socard"><div class="somid">ملاحظة جديدة</div>';
          h += '<input class="soinput" id="soNoteTitle" placeholder="عنوان (اختياري)">';
          h += '<textarea class="soinput" id="soNoteBody" rows="4" placeholder="اكتب ملاحظتك"></textarea>';
          h += '<div class="sorow"><button class="sobtn" id="soAddNote">احفظ الملاحظة</button></div></div>';
          h += '<div class="socard"><div class="somid">ملاحظاتي (' + ar(l.length) + ')</div>';
          if (!l.length) h += '<div class="soempty">لسه مفيش ملاحظات.</div>';
          l.forEach(function (n, i) {
            h += '<div class="soitem" style="display:block"><div class="son"><b>' + esc(n.title || 'بدون عنوان') + '</b>'
              + '<div class="sotxt" style="font-size:14px;margin-top:4px">' + esc(n.body) + '</div>'
              + '<div class="somuted">' + esc(n.date) + '</div></div>'
              + '<button class="sobtn ghost" data-del="' + i + '" style="padding:6px 10px;font-size:12px;margin-top:6px">امسح</button></div>';
          });
          h += '</div>';
          box.innerHTML = h;
          box.querySelector('#soAddNote').onclick = function () {
            var t = box.querySelector('#soNoteTitle').value.trim();
            var b = box.querySelector('#soNoteBody').value.trim();
            if (!b) return;
            var l2 = jget('so.notes', []);
            l2.unshift({ title: t, body: b, date: dayKey(), ts: now() });
            jset('so.notes', l2);
            draw();
          };
          Array.prototype.forEach.call(box.querySelectorAll('[data-del]'), function (btn) {
            btn.onclick = function () {
              var l2 = jget('so.notes', []);
              l2.splice(+btn.getAttribute('data-del'), 1);
              jset('so.notes', l2);
              draw();
            };
          });
        }
        draw();
      });
    }
  };

  /* ت) ٣ · علامات ملوّنة */
  var F_MARKS = {
    key: 'or_marks',
    title: 'علامات ملوّنة',
    sub: 'علّم جملة بلون وارجع لها',
    run: function () {
      screen('علامات ملوّنة', function (body) {
        var stories = W.QASAS || [];
        var cur = jget('so.marks.story', 0);
        var box = el('<div></div>');
        body.appendChild(box);
        function marks() { return jget('so.marks', {}); }
        function draw() {
          var all = marks();
          var m = all[cur] || {};
          var text = String((stories[cur] || {}).body || '');
          var sents = [], buf = '';
          for (var ci = 0; ci < text.length; ci++) {
            var ch = text.charAt(ci);
            buf += ch;
            if (ch === '.' || ch === '!' || ch === '؟') { sents.push(buf); buf = ''; }
          }
          if (buf.replace(/\s+/g, '')) sents.push(buf);
          var h = '<div class="socard"><div class="somid">اختار القصة</div><div class="sochips">';
          stories.forEach(function (s, i) {
            if (i > 12) return;
            h += '<button class="sochip' + (cur === i ? ' on' : '') + '" data-s="' + i + '">' + esc(String(s.title).slice(0, 18)) + '</button>';
          });
          h += '</div><div class="somuted" style="margin-top:8px">دوس على الجملة تبدّل اللون: أصفر ثم أخضر ثم أحمر ثم من غير لون.</div></div>';
          h += '<div class="socard"><div class="sotxt">';
          sents.forEach(function (s, i) {
            var c = m[i] || 0;
            h += '<span class="sosent' + (c ? ' c' + c : '') + '" data-sent="' + i + '">' + esc(s) + ' </span>';
          });
          h += '</div></div>';
          box.innerHTML = h;
          Array.prototype.forEach.call(box.querySelectorAll('[data-s]'), function (b) {
            b.onclick = function () { cur = +b.getAttribute('data-s'); jset('so.marks.story', cur); draw(); };
          });
          Array.prototype.forEach.call(box.querySelectorAll('[data-sent]'), function (sp) {
            sp.onclick = function () {
              var all2 = marks();
              all2[cur] = all2[cur] || {};
              var i = +sp.getAttribute('data-sent');
              all2[cur][i] = ((all2[cur][i] || 0) + 1) % 4;
              if (!all2[cur][i]) delete all2[cur][i];
              jset('so.marks', all2);
              draw();
            };
          });
        }
        draw();
      });
    }
  };

  /* ت) ٤ · قائمة تشغيل */
  var F_PLAYLIST = {
    key: 'or_playlist',
    title: 'قائمة تشغيل',
    sub: 'قصص ورا بعض',
    run: function () {
      screen('قائمة تشغيل', function (body) {
        var box = el('<div></div>');
        body.appendChild(box);
        function lists() { return jget('so.playlists', []); }
        function draw() {
          var L = lists();
          var h = '<div class="socard"><div class="somid">قايمة جديدة</div>'
            + '<input class="soinput" id="soPlName" placeholder="اسم القايمة">'
            + '<div class="sorow"><button class="sobtn" id="soPlAdd">اعمل قايمة</button></div></div>';
          h += '<div class="socard"><div class="somid">القوايم (' + ar(L.length) + ')</div>';
          if (!L.length) h += '<div class="soempty">مفيش قوايم لسه.</div>';
          L.forEach(function (p, i) {
            h += '<div class="soitem" style="display:block"><div class="son"><b>' + esc(p.name) + '</b>'
              + '<div class="somuted">' + ar(p.items.length) + ' قصة</div>'
              + '<div class="sorow"><button class="sobtn" data-play="' + i + '">اقراها</button>'
              + '<button class="sobtn ghost" data-edit="' + i + '">زوّد قصص</button>'
              + '<button class="sobtn ghost" data-del="' + i + '">امسح</button></div></div></div>';
          });
          h += '</div>';
          box.innerHTML = h;
          box.querySelector('#soPlAdd').onclick = function () {
            var n = box.querySelector('#soPlName').value.trim();
            if (!n) return;
            var l2 = lists();
            l2.push({ name: n, items: [] });
            jset('so.playlists', l2);
            draw();
          };
          Array.prototype.forEach.call(box.querySelectorAll('[data-del]'), function (b) {
            b.onclick = function () {
              var l2 = lists();
              l2.splice(+b.getAttribute('data-del'), 1);
              jset('so.playlists', l2);
              draw();
            };
          });
          Array.prototype.forEach.call(box.querySelectorAll('[data-edit]'), function (b) {
            b.onclick = function () { edit(+b.getAttribute('data-edit')); };
          });
          Array.prototype.forEach.call(box.querySelectorAll('[data-play]'), function (b) {
            b.onclick = function () { play(+b.getAttribute('data-play')); };
          });
        }
        function edit(idx) {
          screen('زوّد قصص', function (b2) {
            var L = lists();
            var p = L[idx];
            var h = '<div class="socard"><div class="somid">' + esc(p.name) + '</div>';
            (W.QASAS || []).forEach(function (s, i) {
              var on = p.items.indexOf(i) >= 0;
              h += '<div class="soitem" data-t="' + i + '"><div class="son">' + esc(s.title) + '</div>'
                + '<div class="soc">' + (on ? '✔' : '＋') + '</div></div>';
            });
            h += '</div>';
            b2.innerHTML = h;
            Array.prototype.forEach.call(b2.querySelectorAll('[data-t]'), function (d) {
              d.onclick = function () {
                var L2 = lists();
                var i = +d.getAttribute('data-t');
                var k = L2[idx].items.indexOf(i);
                if (k >= 0) L2[idx].items.splice(k, 1); else L2[idx].items.push(i);
                jset('so.playlists', L2);
                edit(idx);
              };
            });
          });
        }
        function play(idx) {
          var L = lists();
          var p = L[idx];
          if (!p || !p.items.length) return;
          var at = 0;
          screen(p.name, function (b3) {
            function show() {
              var s = (W.QASAS || [])[p.items[at]];
              if (!s) { b3.innerHTML = '<div class="socard soempty">القايمة فاضية.</div>'; return; }
              b3.innerHTML = '<div class="socard"><div class="somuted">' + ar(at + 1) + ' من ' + ar(p.items.length) + '</div>'
                + '<div class="somid">' + esc(s.title) + '</div>'
                + '<div class="sotxt">' + esc(s.body) + '</div>'
                + '<div class="sorow"><button class="sobtn" id="soNext">اللي بعدها</button>'
                + '<button class="sobtn ghost" id="soPrev">اللي قبلها</button></div></div>';
              b3.querySelector('#soNext').onclick = function () { if (at < p.items.length - 1) { at++; show(); b3.scrollTop = 0; } };
              b3.querySelector('#soPrev').onclick = function () { if (at > 0) { at--; show(); b3.scrollTop = 0; } };
            }
            show();
          });
        }
        draw();
      });
    }
  };

  /* ت) ٥ · ترتيب القصص */
  var F_SORT = {
    key: 'or_sort',
    title: 'ترتيب القصص',
    sub: 'الأكثر قراية والأحدث',
    run: function () {
      screen('ترتيب القصص', function (body) {
        var mode = jget('so.sort', 'reads');
        var box = el('<div></div>');
        body.appendChild(box);
        function draw() {
          var stories = (W.QASAS || []).slice();
          var reads = readCounts();
          var list = stories.map(function (s, i) {
            var r = reads[i] || { n: 0, ts: 0 };
            return { i: i, s: s, n: r.n, ts: r.ts };
          });
          if (mode === 'reads') list.sort(function (a, b) { return b.n - a.n; });
          else if (mode === 'new') list.sort(function (a, b) { return b.ts - a.ts; });
          else if (mode === 'old') list.sort(function (a, b) { return a.ts - b.ts; });
          else list.sort(function (a, b) { return String(a.s.title).localeCompare(String(b.s.title), 'ar'); });
          var h = '<div class="socard"><div class="sochips">';
          [['reads', 'الأكثر قراية'], ['new', 'الأحدث'], ['old', 'الأقدم'], ['abc', 'أبجدي']].forEach(function (t) {
            h += '<button class="sochip' + (mode === t[0] ? ' on' : '') + '" data-m="' + t[0] + '">' + t[1] + '</button>';
          });
          h += '</div></div><div class="socard">';
          list.forEach(function (x, k) {
            h += '<div class="soitem" data-k="' + k + '"><div class="son"><b>' + esc(x.s.title) + '</b>'
              + '<div class="somuted">قراية ' + ar(x.n) + (x.ts ? ' · آخر مرة ' + esc(dayKey(new Date(x.ts))) : '') + '</div></div></div>';
          });
          h += '</div>';
          box.innerHTML = h;
          Array.prototype.forEach.call(box.querySelectorAll('[data-m]'), function (b) {
            b.onclick = function () { mode = b.getAttribute('data-m'); jset('so.sort', mode); draw(); };
          });
          Array.prototype.forEach.call(box.querySelectorAll('[data-k]'), function (d) {
            d.onclick = function () { openStory(list[+d.getAttribute('data-k')].i); };
          });
        }
        draw();
      });
    }
  };

  /* ت) ٦ · آياتي */
  var F_AYAHS = {
    key: 'or_ayahs',
    title: 'آياتي',
    sub: 'احفظ أي آية ترجع لها',
    run: function () {
      screen('آياتي', function (body) {
        var box = el('<div></div>');
        body.appendChild(box);
        var idx = W.QURAN_INDEX || [];
        function saved() { return jget('so.ayahs', []); }
        function draw() {
          var l = saved();
          var h = '<div class="socard"><div class="somid">ضيف آية</div>'
            + '<input class="soinput" id="soSura" type="number" min="1" max="114" placeholder="رقم السورة من ١ لـ ١١٤">'
            + '<input class="soinput" id="soAya" type="number" min="1" placeholder="رقم الآية">'
            + '<div class="sorow"><button class="sobtn" id="soAddAya">احفظ الآية</button></div></div>';
          h += '<div class="socard"><div class="somid">آياتي (' + ar(l.length) + ')</div>';
          if (!l.length) h += '<div class="soempty">مفيش آيات محفوظة لسه.</div>';
          l.forEach(function (a, i) {
            var name = (idx[a.sura - 1] || {}).name || '';
            h += '<div class="soitem" data-i="' + i + '"><div class="son"><b>سورة ' + esc(name) + ' — ' + ar(a.aya) + '</b>'
              + '<div class="somuted">' + esc(String(a.text || '').slice(0, 70)) + '…</div></div>'
              + '<button class="sobtn ghost" data-del="' + i + '" style="padding:6px 10px;font-size:12px">شيل</button></div>';
          });
          h += '</div>';
          box.innerHTML = h;
          box.querySelector('#soAddAya').onclick = function () {
            var su = parseInt(box.querySelector('#soSura').value, 10);
            var ay = parseInt(box.querySelector('#soAya').value, 10);
            var T = W.QTEXT;
            if (!(su >= 1 && su <= 114) || !(ay >= 1) || !T || !T.s || !T.s[su - 1] || !T.s[su - 1][ay - 1]) return;
            var l2 = saved();
            l2.unshift({ sura: su, aya: ay, text: T.s[su - 1][ay - 1], ts: now() });
            jset('so.ayahs', l2);
            draw();
          };
          Array.prototype.forEach.call(box.querySelectorAll('[data-i]'), function (d) {
            d.onclick = function (e) {
              if (e.target && e.target.getAttribute && e.target.getAttribute('data-del') !== null) return;
              var a = l[+d.getAttribute('data-i')];
              openAyah(a.sura, a.aya);
            };
          });
          Array.prototype.forEach.call(box.querySelectorAll('[data-del]'), function (b) {
            b.onclick = function () {
              var l2 = saved();
              l2.splice(+b.getAttribute('data-del'), 1);
              jset('so.ayahs', l2);
              draw();
            };
          });
        }
        draw();
      });
    }
  };

  /* ت) ٧ · نسخ احتياطي */
  var F_BACKUP = {
    key: 'or_backup',
    title: 'نسخ احتياطي',
    sub: 'صدّر كل حاجة واسترجعها',
    run: function () {
      screen('نسخ احتياطي', function (body) {
        var box = el('<div></div>');
        body.appendChild(box);
        function dump() {
          var out = {};
          try {
            for (var i = 0; i < W.localStorage.length; i++) {
              var k = W.localStorage.key(i);
              if (!k || (k.indexOf('feat.') !== 0 && k.indexOf('deeni.') !== 0)) continue;
              out[k] = W.localStorage.getItem(k);
            }
          } catch (e) {}
          return out;
        }
        function draw() {
          var d = dump();
          var keys = Object.keys(d);
          var size = JSON.stringify(d).length;
          var h = '<div class="socard"><div class="somid">نسخة من بياناتك</div>'
            + '<div class="somuted">' + ar(keys.length) + ' مفتاح · '
            + (size < 1024 ? 'أقل من كيلوبايت' : 'حوالي ' + ar(Math.round(size / 1024)) + ' كيلوبايت') + '.</div>'
            + '<div class="sorow"><button class="sobtn" id="soCopyB">انسخ النسخة</button>'
            + '<button class="sobtn ghost" id="soDownB">نزّلها ملف</button></div>'
            + '<div class="somuted" id="soBMsg" style="margin-top:8px"></div></div>';
          h += '<div class="socard"><div class="somid">استرجاع</div>'
            + '<div class="somuted">الصق النسخة اللي نسختها قبل كده، وهيترجع كل حاجة.</div>'
            + '<textarea class="soinput" id="soInB" rows="5" placeholder="الصق النسخة هنا"></textarea>'
            + '<div class="sorow"><button class="sobtn" id="soRestore">استرجع</button></div>'
            + '<div class="somuted" id="soRMsg" style="margin-top:8px"></div></div>';
          box.innerHTML = h;
          var json = JSON.stringify(d);
          box.querySelector('#soCopyB').onclick = function () {
            var ok = copyText(json);
            box.querySelector('#soBMsg').textContent = ok ? 'اتنسخت. احفظها في مكان آمن.' : 'النسخ مش متاح، استخدم زر التنزيل.';
          };
          box.querySelector('#soDownB').onclick = function () {
            try {
              var blob = new Blob([json], { type: 'application/json' });
              var url = URL.createObjectURL(blob);
              var a = document.createElement('a');
              a.href = url;
              a.download = 'noor-backup-' + dayKey() + '.json';
              document.body.appendChild(a);
              a.click();
              a.remove();
              setTimeout(function () { URL.revokeObjectURL(url); }, 3000);
              box.querySelector('#soBMsg').textContent = 'الملف اتنزل في التنزيلات.';
            } catch (e) { box.querySelector('#soBMsg').textContent = 'مش قادر أنزّل الملف.'; }
          };
          box.querySelector('#soRestore').onclick = function () {
            var txt = box.querySelector('#soInB').value.trim();
            var msg = box.querySelector('#soRMsg');
            if (!txt) { msg.textContent = 'الصق النسخة الأول.'; return; }
            var obj = null;
            try { obj = JSON.parse(txt); } catch (e) { msg.textContent = 'النص مش نسخة صحيحة.'; return; }
            var n = 0;
            Object.keys(obj).forEach(function (k) {
              if (k.indexOf('feat.') !== 0 && k.indexOf('deeni.') !== 0) return;
              try { W.localStorage.setItem(k, obj[k]); n++; } catch (e) {}
            });
            msg.textContent = 'اترجعت ' + ar(n) + ' حاجة. اقفل الشاشة وافتحها تاني عشان تشوفها.';
          };
        }
        draw();
      });
    }
  };

  /* ت) ٨ · عد الختمات */
  var F_KHATMAT = {
    key: 'or_khatmat',
    title: 'عد الختمات',
    sub: 'كام مرة ختمت',
    run: function () {
      screen('عد الختمات', function (body) {
        var box = el('<div></div>');
        body.appendChild(box);
        function list() { return jget('so.khatmat', []); }
        function draw() {
          var l = list();
          var quran = l.filter(function (x) { return x.type === 'quran'; }).length;
          var app = l.filter(function (x) { return x.type === 'app'; }).length;
          var h = '<div class="socard"><div class="somid">عدادك</div>'
            + '<div class="somuted">ختمات القرآن: ' + ar(quran) + ' · ختمات التطبيق: ' + ar(app) + '</div>'
            + '<div class="sorow"><button class="sobtn" id="soAddQuran">سجّل ختمة قرآن</button>'
            + '<button class="sobtn ghost" id="soAddApp">سجّل ختمة تطبيق</button></div></div>';
          h += '<div class="socard"><div class="somid">الختمات (' + ar(l.length) + ')</div>';
          if (!l.length) h += '<div class="soempty">لسه مسجلتش ختمة.</div>';
          l.slice().reverse().forEach(function (x) {
            h += '<div class="soitem"><div class="son">' + (x.type === 'quran' ? 'ختمة قرآن' : 'ختمة تطبيق')
              + '<div class="somuted">' + esc(x.date) + '</div></div></div>';
          });
          h += '</div>';
          h += '<div class="socard"><div class="somid">دعاء الختم</div>'
            + '<div class="sotxt">اللهم ارحمني بالقرآن، واجعله لي إماماً ونوراً وهدى ورحمة، اللهم ذكّرني منه ما نسيت، وعلمني منه ما جهلت، وارزقني تلاوته آناء الليل وأطراف النهار.</div></div>';
          box.innerHTML = h;
          function add(t) {
            var l2 = list();
            l2.push({ type: t, date: dayKey(), ts: now() });
            jset('so.khatmat', l2);
            draw();
          }
          box.querySelector('#soAddQuran').onclick = function () { add('quran'); };
          box.querySelector('#soAddApp').onclick = function () { add('app'); };
        }
        draw();
      });
    }
  };

  /* التسجيل */
  var FS = [F_ALL, F_INSIDE, F_TASHKEEL, F_MEANING, F_SUGGEST, F_HIST, F_SCOPE, F_HIGHLIGHT,
            F_FAV, F_MYSTORIES, F_NOTES, F_MARKS, F_PLAYLIST, F_SORT, F_AYAHS, F_BACKUP, F_KHATMAT];
  function reg() {
    var arr = W.__FT_FEATURES;
    if (!arr || typeof arr.push !== 'function') return false;
    FS.forEach(function (f) {
      var idx = -1;
      for (var i = 0; i < arr.length; i++) { if (arr[i] && arr[i].key === f.key) { idx = i; break; } }
      if (idx >= 0) arr[idx] = f; else arr.push(f);
    });
    return true;
  }
  reg();
  (function () {
    var tries = 0;
    var iv = setInterval(function () { reg(); if (++tries > 60) clearInterval(iv); }, 150);
    try { document.addEventListener('DOMContentLoaded', reg); } catch (e) {}
    try { W.addEventListener('load', reg); } catch (e) {}
  })();

  W.__SO_FEATURES = FS;
  W.__SO_API = {
    search: search, corpus: buildCorpus, norm: norm, favToggle: favToggle, favList: favList,
    openStory: openStory, openAyah: openAyah
  };
})(window);
