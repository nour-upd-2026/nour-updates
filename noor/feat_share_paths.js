/* feat_share_paths.js — حزمتين في ملف واحد
   «مشاركة» (٦): sh_story_img · sh_ayah_img · sh_copy · sh_print · sh_duel · sh_sadaqa
   «مسارات» (٧): pt_hijra · pt_seerah · pt_tarbiya · pt_human · pt_edu · pt_levels · pt_battles
   ملف مستقل زي feat_azkar.js: بيسجل نفسه في __FT_FEATURES وبيستبدل تعريف الميزة لو موجود.
   بيستخدم محتوى التطبيق نفسه (QASAS للقصص، QTEXT نص القرآن، QUIZ للأسئلة) — أوفلاين بالكامل.
   المشاركة بتحصل من الجهاز: تنزيل صورة، نسخ نص، طباعة/PDF، أو شيت المشاركة بتاع النظام. */
(function (W) {
  'use strict';

  function jget(k, d) { try { var v = W.localStorage.getItem('feat.' + k); return (v === null || v === undefined) ? d : JSON.parse(v); } catch (e) { return d; } }
  function jset(k, v) { try { W.localStorage.setItem('feat.' + k, JSON.stringify(v)); } catch (e) {} }
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var AR = '٠١٢٣٤٥٦٧٨٩';
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return AR.charAt(+d); }); }
  function el(h) { var d = document.createElement('div'); d.innerHTML = String(h).trim(); return d.firstChild; }
  function pad(n) { n = parseInt(n, 10) || 0; return (n < 10 ? '0' : '') + n; }
  function dayKey(d) { d = d || new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  var FONT = "system-ui, 'Noto Naskh Arabic', 'Segoe UI', sans-serif";

  function injectCss() {
    if (document.getElementById('shCss')) return;
    var css = ''
      + '.shov{position:fixed;inset:0;z-index:60;display:flex;flex-direction:column;background:linear-gradient(180deg,var(--bg2,#0c1512),var(--bg,#070c0a))}'
      + '.shbar{display:flex;align-items:center;gap:10px;padding:12px 14px;border-bottom:1px solid var(--line,#22352c);background:rgba(7,12,10,.95)}'
      + '.shback,.shx{background:rgba(255,255,255,.06);border:1px solid var(--line,#22352c);color:var(--txt,#eef6f1);width:38px;height:38px;border-radius:12px;font-size:20px;line-height:1;font-family:inherit;flex:0 0 38px}'
      + '.shtitle{flex:1;font-weight:700;font-size:17px}'
      + '.shbody{flex:1;overflow-y:auto;padding:14px;width:100%;max-width:760px;margin:0 auto}'
      + '.shcard{background:var(--card,#121e19);border:1px solid var(--line,#22352c);border-radius:16px;padding:14px;margin-bottom:12px}'
      + '.shmid{font-size:17px;font-weight:700;margin-bottom:6px}'
      + '.shmuted{color:var(--muted,#93aa9f);font-size:13px;line-height:1.8}'
      + '.shbtn{background:var(--acc,#25d08c);color:#04140e;border:0;border-radius:12px;padding:10px 13px;font-family:inherit;font-size:14px;font-weight:700;cursor:pointer}'
      + '.shbtn.ghost{background:transparent;border:1px solid var(--line,#22352c);color:var(--txt,#eef6f1)}'
      + '.shbtn:disabled{opacity:.45}'
      + '.shrow{display:flex;gap:10px;flex-wrap:wrap;margin-top:10px}'
      + '.shrow>button{flex:1 1 auto}'
      + '.shinput{width:100%;box-sizing:border-box;background:rgba(255,255,255,.04);border:1px solid var(--line,#22352c);border-radius:12px;color:var(--txt,#eef6f1);font-family:inherit;font-size:15px;padding:10px 12px;margin-top:8px}'
      + '.shlist{max-height:46vh;overflow-y:auto;margin-top:8px}'
      + '.shitem{display:flex;gap:10px;padding:10px 0;border-bottom:1px dashed rgba(255,255,255,.08);cursor:pointer}'
      + '.shitem:last-child{border-bottom:0}'
      + '.shitem .shn{flex:1;font-size:14px;line-height:1.6}'
      + '.shitem .shc{color:var(--muted,#93aa9f);font-size:12px;white-space:nowrap}'
      + '.shimg{width:100%;border-radius:12px;margin-top:8px;display:block}'
      + '.shprog{height:8px;border-radius:6px;background:rgba(255,255,255,.08);overflow:hidden;margin:8px 0}'
      + '.shprog>i{display:block;height:100%;background:var(--acc,#25d08c)}'
      + '.shstep{display:flex;gap:10px;align-items:flex-start;padding:10px 0;border-bottom:1px dashed rgba(255,255,255,.08)}'
      + '.shstep:last-child{border-bottom:0}'
      + '.shnum{width:26px;height:26px;flex:0 0 26px;border-radius:8px;background:rgba(37,208,140,.16);color:var(--acc,#25d08c);display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:700}'
      + '.shstep .sht{flex:1;font-size:14px;line-height:1.8}'
      + '.shcheck{width:26px;height:26px;flex:0 0 26px;border-radius:8px;border:1px solid var(--line,#22352c);display:flex;align-items:center;justify-content:center;color:transparent;cursor:pointer;font-size:14px}'
      + '.shcheck.on{background:var(--acc,#25d08c);border-color:var(--acc,#25d08c);color:#04140e}'
      + '.shopt{display:block;width:100%;text-align:right;background:rgba(255,255,255,.04);border:1px solid var(--line,#22352c);color:var(--txt,#eef6f1);border-radius:12px;padding:11px 13px;font-family:inherit;font-size:14px;margin-top:8px;cursor:pointer;line-height:1.6}'
      + '.shopt.ok{background:rgba(37,208,140,.22);border-color:var(--acc,#25d08c)}'
      + '.shopt.bad{background:rgba(226,86,77,.2);border-color:#e2564d}'
      + '.shtag{display:inline-block;font-size:11px;padding:2px 8px;border-radius:999px;background:rgba(37,208,140,.16);color:var(--acc,#25d08c);margin-inline-start:6px}'
      + '.shtag.gold{background:rgba(242,193,78,.16);color:var(--gold,#f2c14e)}'
      + '.shempty{border:1px dashed rgba(255,255,255,.18);border-radius:14px;padding:14px;color:var(--muted,#93aa9f);font-size:13px;line-height:1.8}'
      + '@media print{.shov,.mtov{display:none!important}#shPrint{display:block!important}}'
      + '#shPrint{display:none;padding:24px;font-size:16px;line-height:2}';
    var st = document.createElement('style');
    st.id = 'shCss';
    st.textContent = css;
    document.head.appendChild(st);
  }

  var stack = [];
  function screen(title, build) {
    injectCss();
    var ov = el('<div class="shov"></div>');
    var bar = el('<div class="shbar"><button class="shback" aria-label="رجوع">\u2039</button><div class="shtitle">' + esc(title) + '</div><button class="shx" aria-label="قفل">\u00D7</button></div>');
    var body = el('<div class="shbody"></div>');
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
    bar.querySelector('.shback').onclick = function () { close(); };
    bar.querySelector('.shx').onclick = function () { closeAll(); };
    ov.__close = close;
    try { build(body, api); } catch (e) { body.appendChild(el('<div class="shcard">حصل خطأ في الشاشة: ' + esc(e.message) + '</div>')); }
    return ov;
  }
  function close() { var ov = stack.pop(); if (ov && ov.__close) ov.__close(); }
  function closeAll() { while (stack.length) close(); }

  /* =====================================================================
     محتوى التطبيق
     ===================================================================== */
  function stories() {
    var s = W.QASAS || [];
    return s.filter(function (x) { return x && x.title && x.body; });
  }
  function surahList() { return W.QURAN_INDEX || []; }
  function surahText(n) {
    var T = W.QTEXT;
    if (!T || !T.s || !T.s[n - 1]) return null;
    return T.s[n - 1];
  }
  function quizBank() { return (W.QUIZ || []).filter(function (x) { return x && x.q && x.a && typeof x.c === 'number'; }); }

  /* =====================================================================
     كارت صورة (١٠٨٠×١٣٥٠)
     ===================================================================== */
  function wrapLines(ctx, text, maxW) {
    var words = String(text).split(/\s+/), lines = [], line = '';
    for (var i = 0; i < words.length; i++) {
      var t = line ? line + ' ' + words[i] : words[i];
      if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = words[i]; }
      else line = t;
    }
    if (line) lines.push(line);
    return lines;
  }

  function renderCard(opt) {
    var Wd = 1080, Hd = 1350;
    var c = document.createElement('canvas');
    c.width = Wd; c.height = Hd;
    var x = c.getContext('2d');
    var g = x.createLinearGradient(0, 0, 0, Hd);
    g.addColorStop(0, '#123128');
    g.addColorStop(1, '#07120E');
    x.fillStyle = g;
    x.fillRect(0, 0, Wd, Hd);
    x.strokeStyle = 'rgba(232,195,106,.55)';
    x.lineWidth = 6;
    x.strokeRect(46, 46, Wd - 92, Hd - 92);
    x.direction = 'rtl';
    x.textAlign = 'center';

    if (opt.kind === 'ayah') {
      x.fillStyle = '#9DBFAF';
      x.font = '34px ' + FONT;
      x.fillText(opt.head || '', Wd / 2, 150);
      x.fillStyle = '#F3EFE3';
      x.font = 'bold 56px ' + FONT;
      var lines = wrapLines(x, opt.text, Wd - 200).slice(0, 12);
      var lh = 88, blockH = lines.length * lh;
      var y = Math.max(240, (Hd - blockH) / 2);
      lines.forEach(function (ln) { x.fillText(ln, Wd / 2, y); y += lh; });
      if (opt.foot) {
        x.fillStyle = '#8FB3A2';
        x.font = '34px ' + FONT;
        x.fillText(opt.foot, Wd / 2, y + 30);
      }
    } else {
      x.fillStyle = '#9DBFAF';
      x.font = '34px ' + FONT;
      x.fillText(opt.head || 'من قصص الأنبياء', Wd / 2, 148);

      x.fillStyle = '#F3EFE3';
      x.font = 'bold 62px ' + FONT;
      var tl = wrapLines(x, opt.title || '', Wd - 190).slice(0, 4);
      var yy = 280;
      tl.forEach(function (ln) { x.fillText(ln, Wd / 2, yy); yy += 84; });

      x.fillStyle = '#E8C36A';
      x.fillRect(Wd / 2 - 70, yy + 4, 140, 5);
      yy += 96;

      x.fillStyle = '#CFE6D8';
      x.font = '40px ' + FONT;
      var bl = wrapLines(x, opt.body || '', Wd - 210).slice(0, 14);
      bl.forEach(function (ln) { x.fillText(ln, Wd / 2, yy); yy += 62; });
    }

    x.fillStyle = 'rgba(255,255,255,.45)';
    x.font = '28px ' + FONT;
    x.fillText(opt.footer || 'بطاقات ديني بلس', Wd / 2, Hd - 80);
    return c.toDataURL('image/png');
  }

  function download(url, name) {
    var a = document.createElement('a');
    a.href = url;
    a.download = name || ('card-' + Date.now() + '.png');
    document.body.appendChild(a);
    a.click();
    a.remove();
  }
  function shareOrDownload(url, name, title) {
    try {
      if (W.navigator.canShare && W.navigator.share) {
        /* تحويل الصورة لملف ونستخدم شيت المشاركة بتاع النظام */
        var byteString = atob(url.split(',')[1]);
        var arr = new Uint8Array(byteString.length);
        for (var i = 0; i < byteString.length; i++) arr[i] = byteString.charCodeAt(i);
        var f = new W.File([arr], name || 'card.png', { type: 'image/png' });
        if (W.navigator.canShare({ files: [f] })) {
          W.navigator.share({ files: [f], title: title || 'بطاقات ديني بلس' }).catch(function () {});
          return;
        }
      }
    } catch (e) {}
    download(url, name);
  }
  function copyText(txt) {
    try {
      if (W.navigator.clipboard && W.navigator.clipboard.writeText) {
        W.navigator.clipboard.writeText(txt);
        return true;
      }
    } catch (e) {}
    try {
      var ta = document.createElement('textarea');
      ta.value = txt;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      return true;
    } catch (e) {}
    return false;
  }

  /* =====================================================================
     ش) ١ · مشاركة قصة كصورة
     ===================================================================== */
  var F_STORY_IMG = {
    key: 'sh_story_img',
    title: 'قصة كصورة',
    sub: 'صورة حلوة عليها القصة واسم التطبيق',
    run: function () {
      screen('قصة كصورة', function (body) {
        var list = stories();
        if (!list.length) { body.appendChild(el('<div class="shcard shempty">محتوى القصص مش موجود في النسخة دي.</div>')); return; }
        var box = el('<div></div>');
        body.appendChild(box);
        function draw(sel) {
          if (!sel) {
            var h = '<div class="shcard"><div class="shmid">اختار قصة</div><div class="shlist">';
            list.forEach(function (s, i) {
              h += '<div class="shitem" data-i="' + i + '"><div class="shn">' + esc(s.title) + '</div>'
                + '<div class="shc">' + ar(String(s.body).split(/\s+/).length) + ' كلمة</div></div>';
            });
            h += '</div></div>';
            box.innerHTML = h;
            Array.prototype.forEach.call(box.querySelectorAll('[data-i]'), function (d) {
              d.onclick = function () { draw(list[+d.getAttribute('data-i')]); };
            });
            return;
          }
          var short = String(sel.body).split(/\s+/).slice(0, 70).join(' ') + '…';
          var url = renderCard({ kind: 'story', title: sel.title, body: short, footer: 'بطاقات ديني بلس' });
          box.innerHTML = '<div class="shcard"><div class="shmid">' + esc(sel.title) + '</div>'
            + '<img class="shimg" src="' + url + '" alt="">'
            + '<div class="shrow"><button class="shbtn" id="shSave">احفظ الصورة</button>'
            + '<button class="shbtn ghost" id="shShare">شارك</button>'
            + '<button class="shbtn ghost" id="shBack">قصة تانية</button></div>'
            + '<div class="shmuted" style="margin-top:8px">الكارت ١٠٨٠×١٣٥٠ — مناسب للواتساب والحالات.</div></div>';
          box.querySelector('#shSave').onclick = function () { download(url, 'story-' + Date.now() + '.png'); };
          box.querySelector('#shShare').onclick = function () { shareOrDownload(url, 'story.png', sel.title); };
          box.querySelector('#shBack').onclick = function () { draw(null); };
        }
        draw(null);
      });
    }
  };

  /* =====================================================================
     ش) ٢ · آية كصورة
     ===================================================================== */
  var F_AYAH_IMG = {
    key: 'sh_ayah_img',
    title: 'آية كصورة',
    sub: 'اختار سورة وآية وطلعها كارت',
    run: function () {
      screen('آية كصورة', function (body) {
        var idx = surahList();
        if (!idx.length) { body.appendChild(el('<div class="shcard shempty">فهرس السور مش موجود في النسخة دي.</div>')); return; }
        var box = el('<div></div>');
        body.appendChild(box);
        var curS = 1, curA = 1;
        function draw() {
          var verses = surahText(curS) || [];
          var txt = verses[curA - 1] || 'الآية مش موجودة';
          var name = (idx[curS - 1] || {}).name || '';
          var url = renderCard({ kind: 'ayah', head: 'سورة ' + name + ' — الآية ' + ar(curA), text: txt, footer: 'بطاقات ديني بلس' });
          var h = '<div class="shcard">'
            + '<div class="shmid">اختار السورة</div>'
            + '<input class="shinput" id="shQ" placeholder="اكتب اسم السورة…">'
            + '<div class="shlist" id="shSuras" style="max-height:26vh"></div>'
            + '</div>';
          h += '<div class="shcard"><div class="shmid">الآية</div>'
            + '<div class="shrow"><input class="shinput" id="shA" type="number" min="1" max="' + verses.length + '" value="' + curA + '" style="flex:1">'
            + '<button class="shbtn ghost" id="shGo">اعرض</button></div>'
            + '<div class="shmuted">السورة فيها ' + ar(verses.length) + ' آية.</div></div>';
          h += '<div class="shcard"><img class="shimg" src="' + url + '" alt="">'
            + '<div class="shrow"><button class="shbtn" id="shSave">احفظ الصورة</button>'
            + '<button class="shbtn ghost" id="shShare">شارك</button></div></div>';
          box.innerHTML = h;
          function fill(q) {
            var listEl = box.querySelector('#shSuras');
            var out = '';
            idx.forEach(function (s, i) {
              if (q && String(s.name).indexOf(q) < 0) return;
              out += '<div class="shitem" data-s="' + (i + 1) + '"><div class="shn">' + ar(s.n) + ' · ' + esc(s.name) + '</div>'
                + '<div class="shc">' + ar(s.ayat) + ' آية</div></div>';
            });
            listEl.innerHTML = out || '<div class="shmuted">مفيش سورة بالاسم ده.</div>';
            Array.prototype.forEach.call(listEl.querySelectorAll('[data-s]'), function (d) {
              d.onclick = function () { curS = +d.getAttribute('data-s'); curA = 1; draw(); };
            });
          }
          fill('');
          box.querySelector('#shQ').oninput = function () { fill(this.value.trim()); };
          box.querySelector('#shGo').onclick = function () {
            var v = parseInt(box.querySelector('#shA').value, 10);
            if (v >= 1 && v <= verses.length) { curA = v; draw(); }
          };
          box.querySelector('#shSave').onclick = function () { download(url, 'ayah-' + curS + '-' + curA + '.png'); };
          box.querySelector('#shShare').onclick = function () { shareOrDownload(url, 'ayah.png', 'سورة ' + name); };
        }
        draw();
      });
    }
  };

  /* =====================================================================
     ش) ٣ · نسخ القصة بنقرة
     ===================================================================== */
  var F_COPY = {
    key: 'sh_copy',
    title: 'انسخ القصة',
    sub: 'نسخ بنقرة واحدة للواتساب',
    run: function () {
      screen('انسخ القصة', function (body) {
        var list = stories();
        if (!list.length) { body.appendChild(el('<div class="shcard shempty">محتوى القصص مش موجود.</div>')); return; }
        var h = '<div class="shcard"><div class="shmid">اختار قصة تنسخها</div><div class="shlist">';
        list.forEach(function (s, i) {
          h += '<div class="shitem" data-i="' + i + '"><div class="shn">' + esc(s.title) + '</div><div class="shc">انسخ</div></div>';
        });
        h += '</div></div><div id="shOut"></div>';
        body.innerHTML = h;
        Array.prototype.forEach.call(body.querySelectorAll('[data-i]'), function (d) {
          d.onclick = function () {
            var s = list[+d.getAttribute('data-i')];
            var txt = s.title + '\n\n' + s.body + '\n\n— من تطبيق بطاقات ديني بلس';
            var ok = copyText(txt);
            body.querySelector('#shOut').innerHTML = '<div class="shcard"><div class="shmid">' + esc(s.title) + '</div>'
              + '<div class="shmuted">' + (ok ? 'اتنسخت. افتح واتساب والصقها.' : 'النسخ التلقائي مش متاح، اختار النص من تحت وانسخه.') + '</div>'
              + '<textarea class="shinput" rows="6" readonly>' + esc(txt) + '</textarea>'
              + '<div class="shrow"><button class="shbtn ghost" id="shAgain">قصة تانية</button></div></div>';
            var b = body.querySelector('#shAgain');
            if (b) b.onclick = function () { F_COPY.run(); };
          };
        });
      });
    }
  };

  /* =====================================================================
     ش) ٤ · طباعة قصة / PDF
     ===================================================================== */
  var F_PRINT = {
    key: 'sh_print',
    title: 'اطبع القصة',
    sub: 'اطبعها PDF بشكل مرتب',
    run: function () {
      screen('اطبع القصة', function (body) {
        var list = stories();
        if (!list.length) { body.appendChild(el('<div class="shcard shempty">محتوى القصص مش موجود.</div>')); return; }
        var h = '<div class="shcard"><div class="shmid">اختار قصة للطباعة</div><div class="shlist">';
        list.forEach(function (s, i) {
          h += '<div class="shitem" data-i="' + i + '"><div class="shn">' + esc(s.title) + '</div><div class="shc">اطبع</div></div>';
        });
        h += '</div></div><div class="shcard"><div class="shmuted">الطباعة بتفتح شاشة الطباعة بتاعة النظام، ومنها تختار «حفظ كـ PDF». التنسيق مظبوط على صفحة واحدة لكل قصة.</div></div>';
        body.innerHTML = h;
        Array.prototype.forEach.call(body.querySelectorAll('[data-i]'), function (d) {
          d.onclick = function () {
            var s = list[+d.getAttribute('data-i')];
            var old = document.getElementById('shPrint');
            if (old) old.remove();
            var page = el('<div id="shPrint"><h1 style="font-size:22px;margin:0 0 12px">' + esc(s.title) + '</h1>'
              + '<div style="white-space:pre-wrap">' + esc(s.body) + '</div>'
              + '<div style="margin-top:18px;font-size:12px;color:#666">بطاقات ديني بلس</div></div>');
            document.body.appendChild(page);
            try { W.print(); } catch (e) {}
            setTimeout(function () { if (page.parentNode) page.parentNode.removeChild(page); }, 1500);
          };
        });
      });
    }
  };

  /* =====================================================================
     ش) ٥ · تحدي صاحبك
     ===================================================================== */
  var F_DUEL = {
    key: 'sh_duel',
    title: 'تحدي صاحبك',
    sub: 'ابعتله ٥ أسئلة وقارن نتيجتك بنتيجته',
    run: function () {
      screen('تحدي صاحبك', function (body) {
        var box = el('<div></div>');
        body.appendChild(box);
        function draw() {
          var duel = jget('sh.duel', null);
          var h = '<div class="shcard"><div class="shmid">اعمل تحدي جديد</div>'
            + '<div class="shmuted">هنطلعلك ٥ أسئلة من بنك التطبيق، مع كود إجابات مخفي، وانت تبعت الأسئلة لصاحبك.</div>'
            + '<div class="shrow"><button class="shbtn" id="shNew">اعمل تحدي</button></div></div>';
          if (duel) {
            h += '<div class="shcard"><div class="shmid">التحدي الحالي</div>';
            duel.qs.forEach(function (q, i) {
              h += '<div class="shstep"><div class="shnum">' + ar(i + 1) + '</div><div class="sht">' + esc(q.q) + '</div></div>';
            });
            var text = 'تحدي من بطاقات ديني بلس — ٥ أسئلة:\n'
              + duel.qs.map(function (q, i) { return (i + 1) + ') ' + q.q + '\n' + q.a.map(function (o, k) { return '   ' + ['أ', 'ب', 'ج', 'د'][k] + ') ' + o; }).join('\n'); }).join('\n\n')
              + '\n\nابعتلي إجاباتك ونتقارن.';
            h += '<div class="shrow"><button class="shbtn" id="shCopyQ">انسخ الأسئلة</button>'
              + '<button class="shbtn ghost" id="shShareQ">شارك</button></div></div>';
            h += '<div class="shcard"><div class="shmid">نتيجة صاحبك</div>'
              + '<div class="shmuted">اسأله جاوب كام صح من ٥ واكتب الرقم.</div>'
              + '<input class="shinput" id="shFriend" type="number" min="0" max="5" placeholder="عدد إجابات صاحبك الصح">'
              + '<div class="shrow"><button class="shbtn" id="shSaveFriend">سجّل</button>'
              + '<button class="shbtn ghost" id="shMyScore">أنا جاوبت كام؟</button></div>'
              + '<div id="shDuelMsg" class="shmuted" style="margin-top:8px"></div></div>';
            var hist = jget('sh.duel.hist', []);
            if (hist.length) {
              h += '<div class="shcard"><div class="shmid">آخر التحديات</div>';
              hist.slice(-6).reverse().forEach(function (x) {
                h += '<div class="shstep"><div class="sht">أنا ' + ar(x.me) + ' — صاحبي ' + ar(x.friend) + '<div class="shmuted">' + esc(x.date) + '</div></div></div>';
              });
              h += '</div>';
            }
            box.innerHTML = h;
            box.querySelector('#shCopyQ').onclick = function () {
              var msg = box.querySelector('#shDuelMsg');
              copyText(text);
              msg.textContent = 'اتنسخت الأسئلة. ابعتها لصاحبك.';
            };
            box.querySelector('#shShareQ').onclick = function () {
              try {
                if (W.navigator.share) { W.navigator.share({ text: text }).catch(function () {}); return; }
              } catch (e) {}
              copyText(text);
              box.querySelector('#shDuelMsg').textContent = 'اتنسخت الأسئلة.';
            };
            box.querySelector('#shSaveFriend').onclick = function () {
              var v = parseInt(box.querySelector('#shFriend').value, 10);
              if (!(v >= 0 && v <= 5)) { box.querySelector('#shDuelMsg').textContent = 'اكتب رقم من ٠ لـ٥.'; return; }
              var d = jget('sh.duel', null);
              d.friend = v;
              jset('sh.duel', d);
              box.querySelector('#shDuelMsg').textContent = 'اتسجلت. نتيجة صاحبك ' + ar(v) + ' من ٥.';
            };
            box.querySelector('#shMyScore').onclick = function () {
              var d = jget('sh.duel', null);
              var score = 0;
              d.qs.forEach(function (q) { if (q.myPick === q.c) score++; });
              var hist = jget('sh.duel.hist', []);
              hist.push({ me: score, friend: d.friend === undefined ? null : d.friend, date: dayKey() });
              jset('sh.duel.hist', hist);
              box.querySelector('#shDuelMsg').textContent = 'أنا جاوبت ' + ar(score) + ' من ٥' + (d.friend !== undefined ? '، وصاحبك ' + ar(d.friend) : '') + '.';
            };
            /* نجيب اختيارات صاحبك لو حب يجرب هنا */
          } else {
            box.innerHTML = h;
          }
          var nb = box.querySelector('#shNew');
          if (nb) nb.onclick = function () {
            var bank = shuffle(quizBank()).slice(0, 5);
            if (!bank.length) return;
            jset('sh.duel', {
              qs: bank.map(function (q) { return { q: q.q, a: q.a, c: q.c, myPick: -1 }; }),
              ts: Date.now()
            });
            draw();
          };
        }
        draw();
      });
    }
  };

  /* =====================================================================
     ش) ٦ · صدقة جارية (شارك التطبيق)
     ===================================================================== */
  var F_SADAQA = {
    key: 'sh_sadaqa',
    title: 'صدقة جارية',
    sub: 'ابعت التطبيق لحد ويتحسبلك',
    run: function () {
      screen('صدقة جارية', function (body) {
        var box = el('<div></div>');
        body.appendChild(box);
        function draw() {
          var st = jget('sh.sadaqa', { n: 0, log: [] });
          var txt = 'جرّب تطبيق «بطاقات ديني بلس» — قصص الأنبياء والقرآن والأذكار كله أوفلاين على موبايلك، من غير نت.';
          var h = '<div class="shcard"><div class="shmid">كل واحد تبعتهاله = دعوة لعلم نافع</div>'
            + '<div class="shmuted">«من دلّ على خير فله مثل أجر فاعله» — ابعت التطبيق لحد وعلّم إنك بعتّه، والعداد هيفضل معاك.</div>'
            + '<div class="shrow"><button class="shbtn" id="shSend">ابعت التطبيق</button>'
            + '<button class="shbtn ghost" id="shCopyTxt">انسخ الكلام</button></div>'
            + '<div class="shmuted" id="shMsg" style="margin-top:8px"></div></div>';
          h += '<div class="shcard"><div class="shmid">عدادك</div>'
            + '<div class="shbig" style="font-size:26px;font-weight:800;color:var(--gold,#f2c14e)">' + ar(st.n) + '</div>'
            + '<div class="shmuted">مرة شاركت التطبيق.</div>'
            + '<div class="shrow"><button class="shbtn ghost" id="shManual">ضيف مشاركة يدوي</button></div></div>';
          if (st.log.length) {
            h += '<div class="shcard"><div class="shmid">آخر المرات</div>';
            st.log.slice(-8).reverse().forEach(function (d) { h += '<div class="shstep"><div class="sht">' + esc(d) + '</div></div>'; });
            h += '</div>';
          }
          box.innerHTML = h;
          function bump() {
            var s = jget('sh.sadaqa', { n: 0, log: [] });
            s.n++; s.log.push(dayKey());
            jset('sh.sadaqa', s);
            draw();
          }
          box.querySelector('#shSend').onclick = function () {
            try {
              if (W.navigator.share) {
                W.navigator.share({ text: txt }).then(bump).catch(function () {});
                return;
              }
            } catch (e) {}
            copyText(txt);
            box.querySelector('#shMsg').textContent = 'اتنسخ الكلام. الصقه في واتساب، وبعد ما تبعته اضغط «ضيف مشاركة يدوي».';
          };
          box.querySelector('#shCopyTxt').onclick = function () {
            copyText(txt);
            box.querySelector('#shMsg').textContent = 'اتنسخ.';
          };
          box.querySelector('#shManual').onclick = bump;
        }
        draw();
      });
    }
  };

  /* =====================================================================
     مسارات · المحتوى
     ===================================================================== */
  var PATHS = {
    pt_hijra: {
      title: 'مسار الهجرة',
      sub: 'خطوة بخطوة من مكة للمدينة',
      steps: [
        { t: 'الإذن بالهجرة', d: 'بعد سنين من الدعوة في مكة، أُذن للنبي ﷺ بالهجرة إلى المدينة.' },
        { t: 'الخروج ليلاً من مكة', d: 'خرج النبي ﷺ مع أبي بكر الصديق رضي الله عنه ليلاً، وترك علياً رضي الله عنه في مكة.' },
        { t: 'غار ثور', d: 'اختبأ في غار ثور ثلاث ليال، وأبو بكر معه، وابنه عبد الله يأتيهما بالأخبار.' },
        { t: 'الدليل عبد الله بن أريقط', d: 'استأجرا دليلاً خبيراً بالطريق على غير طريق القوافل المعتاد.' },
        { t: 'الطريق إلى المدينة', d: 'سلكا طريق الساحل، ونزل النبي ﷺ في خيمة أم معبد، ودعا لها بالبركة.' },
        { t: 'الوصول إلى قباء', d: 'وصل النبي ﷺ إلى قباء ونزل على بني عمرو بن عوف، وأسس أول مسجد في الإسلام.' },
        { t: 'أول جمعة', d: 'أول صلاة جمعة صلاها النبي ﷺ كانت في وادي رانوناء في طريقه للمدينة.' },
        { t: 'الدخول إلى المدينة', d: 'دخل المدينة ونزل عند أبي أيوب الأنصاري رضي الله عنه.' },
        { t: 'بناء المسجد النبوي', d: 'أول عمل في المدينة: بناء المسجد، وكان يشارك في البناء بيده.' },
        { t: 'المؤاخاة', d: 'آخى النبي ﷺ بين المهاجرين والأنصار، فصاروا إخوة في الله.' }
      ]
    },
    pt_seerah: {
      title: 'مسار السيرة',
      sub: 'من الميلاد إلى وفاته ﷺ',
      steps: [
        { t: 'المولد', d: 'وُلد النبي ﷺ في مكة عام الفيل، يتيماً بعد وفاة أبيه.' },
        { t: 'الرضاعة', d: 'أرضعته حليمة السعدية في بني سعد، ثم رجع إلى أمه آمنة.' },
        { t: 'اليُتم', d: 'ماتت أمه وهو صغير، ثم جده عبد المطلب، ثم كفله عمه أبو طالب.' },
        { t: 'الشباب والتجارة', d: 'رعى الغنم، وخرج في تجارة إلى الشام بمال خديجة رضي الله عنها، وعُرف بالصادق الأمين.' },
        { t: 'الزواج بخديجة', d: 'تزوج خديجة بنت خويلد رضي الله عنها، وكانت أول من آمن به.' },
        { t: 'نزول الوحي', d: 'نزل عليه ﷺ الوحي في غار حراء وهو في الأربعين، بأول آيات سورة العلق.' },
        { t: 'الدعوة السرية ثم الجهر', d: 'دعا سراً ثلاث سنين، ثم أُمر بالجهر بالدعوة.' },
        { t: 'الصبر على الأذى', d: 'صبر وأصحابه على أذى قريش، وهاجر بعضهم إلى الحبشة، وكانت المقاطعة في شعب أبي طالب.' },
        { t: 'الإسراء والمعراج', d: 'أُسري به ﷺ من المسجد الحرام إلى المسجد الأقصى، ثم عُرج به إلى السماء.' },
        { t: 'بيعتي العقبة والهجرة', d: 'بايعته الأنصار في العقبة، ثم أُذن له بالهجرة إلى المدينة.' },
        { t: 'الوفاة', d: 'مات ﷺ في المدينة بعد ما بلّغ الرسالة وأدى الأمانة، وترك أمته على المحجة البيضاء.' }
      ]
    },
    pt_tarbiya: {
      title: 'مسار التربية',
      sub: 'مراحل تربية الولد',
      steps: [
        { t: 'الرضاعة (حتى حولين)', d: 'الرضاعة الطبيعية، والدعاء له، واختيار الاسم الحسن.' },
        { t: 'الطفولة المبكرة (٢–٦)', d: 'تعليم اللغة والآداب، والرفق، والقدوة قبل الكلام.' },
        { t: 'السابعة', d: 'يُؤمر بالصلاة ويتعوّد على الطاعة، مع التدرج والترغيب.' },
        { t: 'العاشرة', d: 'يُعلَّم المسؤولية والاستئذان، ويُفرَّق في المضاجع، ويُؤدَّب بلا ضرر.' },
        { t: 'البلوغ', d: 'مرحلة التكليف: تعليم أحكام الطهارة والصلاة والصيام، ومراقبة الصحبة.' },
        { t: 'الشباب', d: 'الاستقلال والزواج والحث على العمل، ومرافقته بالنصح لا بالوصاية.' }
      ]
    },
    pt_human: {
      title: 'مسار حياة الإنسان',
      sub: 'من التراب إلى الحساب',
      steps: [
        { t: 'التراب', d: 'أصل خلق الإنسان من تراب، ثم من نطفة.' },
        { t: 'النطفة', d: 'أول مراحل الجنين، وهي ماء الرجل والمرأة.' },
        { t: 'العلقة', d: 'مرحلة تعلق الجنين بجدار الرحم.' },
        { t: 'المضغة', d: 'مرحلة قطعة اللحم الصغيرة.' },
        { t: 'نفخ الروح', d: 'يُنفخ فيه الروح بعد أربعة أشهر عند كثير من أهل العلم.' },
        { t: 'الطفولة', d: 'مرحلة الضعف والرعاية، وفيها يُغرس الأساس.' },
        { t: 'الشباب والقوة', d: 'مرحلة القوة والتحمّل والتكليف.' },
        { t: 'الكهولة', d: 'مرحلة النضج والاعتدال.' },
        { t: 'الشيخوخة', d: 'ضعف بعد قوة، وتذكير بالآخرة.' },
        { t: 'الموت والبرزخ', d: 'انتقال إلى حياة البرزخ بعد الموت.' },
        { t: 'البعث والحساب', d: 'بعث الناس وحسابهم على أعمالهم.' }
      ]
    },
    pt_edu: {
      title: 'مسار التعلم',
      sub: 'من الحضانة للدراسات العليا',
      steps: [
        { t: 'الحضانة', d: 'الحروف والألوان والأرقام، وحفظ قصار السور، والتركيز على اللعب والتعلم.' },
        { t: 'الابتدائي', d: 'إتقان القراءة والكتابة والحساب، وحفظ جزء من القرآن، وتعلم الصلاة.' },
        { t: 'الإعدادي', d: 'مهارات التفكير والبحث، وحفظ أكثر من القرآن، والتخصص الأولي.' },
        { t: 'الثانوي', d: 'اختيار المسار الدراسي، والثبات على العادات، والاستعداد للاختبارات.' },
        { t: 'الجامعة', d: 'التخصص الدقيق، والبحث، والمهارات العملية، والصحبة الصالحة.' },
        { t: 'الدراسات العليا', d: 'التعمق والبحث والإنتاج العلمي، مع النية في نفع الناس.' }
      ]
    },
    pt_battles: {
      title: 'مسار المعارك',
      sub: 'أشهر المعارك في العهد النبوي',
      steps: [
        { t: 'بدر الكبرى — ٢هـ', d: 'أول معركة كبرى، نصر الله فيها المسلمين وهم قلة.' },
        { t: 'أُحد — ٣هـ', d: 'اختبار للمسلمين بعد مخالفة الرماة، وفيه استُشهد عدد من الصحابة.' },
        { t: 'الخندق (الأحزاب) — ٥هـ', d: 'حصار الأحزاب للمدينة، وحُفر الخندق بمشورة سلمان الفارسي رضي الله عنه.' },
        { t: 'خيبر — ٧هـ', d: 'فتح حصون خيبر بعد حصار.' },
        { t: 'فتح مكة — ٨هـ', d: 'دخل النبي ﷺ مكة فاتحاً، وعفا عن أهلها.' },
        { t: 'حنين — ٨هـ', d: 'بعد الفتح، وثبت النبي ﷺ مع من ثبت، ثم نصر الله المسلمين.' },
        { t: 'تبوك — ٩هـ', d: 'أعظم غزوة بلا قتال، كانت في شدة الحر.' }
      ]
    }
  };

  function pathProgress() { return jget('sp.progress', {}); }
  function pathSet(k, v) { var p = pathProgress(); p[k] = v; jset('sp.progress', p); }

  /* =====================================================================
     مسارات · مشغّل عام
     ===================================================================== */
  function makePathFeature(key) {
    var data = PATHS[key];
    return {
      key: key,
      title: data.title,
      sub: data.sub,
      run: function () {
        screen(data.title, function (body) {
          var box = el('<div></div>');
          body.appendChild(box);
          function draw() {
            var prog = pathProgress()[key] || {};
            var done = 0;
            data.steps.forEach(function (s, i) { if (prog[i]) done++; });
            var pct = Math.round(done * 100 / data.steps.length);
            var h = '<div class="shcard"><div class="shmid">' + esc(data.sub) + '</div>'
              + '<div class="shprog"><i style="width:' + pct + '%"></i></div>'
              + '<div class="shmuted">خلصت ' + ar(done) + ' من ' + ar(data.steps.length) + ' خطوة (' + ar(pct) + '٪).</div></div>';
            h += '<div class="shcard">';
            data.steps.forEach(function (s, i) {
              h += '<div class="shstep"><div class="shnum">' + ar(i + 1) + '</div>'
                + '<div class="sht"><b>' + esc(s.t) + '</b><div class="shmuted">' + esc(s.d) + '</div></div>'
                + '<div class="shcheck' + (prog[i] ? ' on' : '') + '" data-i="' + i + '">✔</div></div>';
            });
            h += '</div>';
            box.innerHTML = h;
            Array.prototype.forEach.call(box.querySelectorAll('[data-i]'), function (d) {
              d.onclick = function () {
                var p = pathProgress()[key] || {};
                var i = +d.getAttribute('data-i');
                if (p[i]) delete p[i]; else p[i] = 1;
                pathSet(key, p);
                draw();
              };
            });
          }
          draw();
        });
      }
    };
  }

  /* =====================================================================
     مسارات · ٦) المستويات (أسئلة حسب الصعوبة)
     ===================================================================== */
  var F_LEVELS = {
    key: 'pt_levels',
    title: 'مسار المستويات',
    sub: 'مبتدئ · متوسط · محترف',
    run: function () {
      screen('مسار المستويات', function (body) {
        var levels = [['سهل', 'مبتدئ'], ['متوسط', 'متوسط'], ['صعب', 'محترف']];
        var best = jget('sp.levels.best', {});
        var h = '<div class="shcard"><div class="shmid">اختار مستواك</div>';
        levels.forEach(function (lv) {
          var b = best[lv[0]] || 0;
          h += '<div class="shstep"><div class="sht"><b>' + esc(lv[1]) + '</b>'
            + '<div class="shmuted">أحسن نتيجة: ' + ar(b) + ' من ١٠</div></div>'
            + '<button class="shbtn" data-lv="' + esc(lv[0]) + '">ابدأ</button></div>';
        });
        h += '</div>';
        body.innerHTML = h;
        Array.prototype.forEach.call(body.querySelectorAll('[data-lv]'), function (b) {
          b.onclick = function () { runLevel(b.getAttribute('data-lv')); };
        });

        function runLevel(lv) {
          var pool = quizBank().filter(function (q) { return q.level === lv; });
          if (!pool.length) return;
          var qs = shuffle(pool).slice(0, 10);
          var i = 0, score = 0;
          var host = el('<div></div>');
          body.innerHTML = '';
          body.appendChild(host);
          function next() {
            if (i >= qs.length) { finish(); return; }
            var q = qs[i];
            host.innerHTML = '<div class="shcard"><div class="shmuted">سؤال ' + ar(i + 1) + ' من ' + ar(qs.length) + ' · ' + esc(lv) + '</div>'
              + '<div class="shmid" style="margin-top:8px">' + esc(q.q) + '</div><div id="shOpts"></div></div>';
            var opts = host.querySelector('#shOpts');
            q.a.forEach(function (o, k) {
              var btn = el('<button class="shopt">' + esc(o) + '</button>');
              btn.onclick = function () {
                Array.prototype.forEach.call(opts.children, function (x) { x.disabled = true; });
                var ok = k === q.c;
                btn.classList.add(ok ? 'ok' : 'bad');
                if (!ok) opts.children[q.c].classList.add('ok');
                if (ok) score++;
                i++;
                setTimeout(next, 700);
              };
              opts.appendChild(btn);
            });
          }
          function finish() {
            var b = jget('sp.levels.best', {});
            if (score > (b[lv] || 0)) { b[lv] = score; jset('sp.levels.best', b); }
            host.innerHTML = '<div class="shcard"><div class="shmid">نتيجتك: ' + ar(score) + ' من ' + ar(qs.length) + '</div>'
              + '<div class="shmuted">' + (score >= 8 ? 'مستوى عالي، جرّب اللي بعده.' : score >= 5 ? 'كويس، كرر المستوى ده تاني.' : 'ابدأ من مستوى أسهل وارجع له.') + '</div>'
              + '<div class="shrow"><button class="shbtn" id="shAgain">تاني</button>'
              + '<button class="shbtn ghost" id="shBackLv">المستويات</button></div></div>';
            host.querySelector('#shAgain').onclick = function () { runLevel(lv); };
            host.querySelector('#shBackLv').onclick = function () { F_LEVELS.run(); };
          }
          next();
        }
      });
    }
  };

  /* =====================================================================
     التسجيل
     ===================================================================== */
  var FS = [
    F_STORY_IMG, F_AYAH_IMG, F_COPY, F_PRINT, F_DUEL, F_SADAQA,
    makePathFeature('pt_hijra'), makePathFeature('pt_seerah'), makePathFeature('pt_tarbiya'),
    makePathFeature('pt_human'), makePathFeature('pt_edu'), F_LEVELS, makePathFeature('pt_battles')
  ];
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

  W.__SP_FEATURES = FS;
  W.__SP_API = { paths: PATHS, renderCard: renderCard, stories: stories, surahText: surahText };
})(window);
