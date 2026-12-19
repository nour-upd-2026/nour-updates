/* feat_greetcards.js — بطاقات تهنئة وتعزية بصور قابلة للحفظ.
   البطاقة بتترسم على canvas على الجهاز (مفيش نت ولا صور خارجية)، وتتحفظ صورة PNG أو ت تتشارك.
   ملف مستقل: مابيلمسش feat.js ولا app.js. التخزين تحت feat.greetcards. */
(function () {
  'use strict';
  var W = window;
  if (W.__FT_GREETCARDS__) return;
  W.__FT_GREETCARDS__ = 1;
  var AR = '٠١٢٣٤٥٦٧٨٩';
  function ad(s) { return String(s).replace(/[0-9]/g, function (c) { return AR.charAt(+c); }); }
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function el(h) { var d = document.createElement('div'); d.innerHTML = String(h).trim(); return d.firstChild; }
  function btn(l, g) { return el('<button class="ftbtn' + (g ? ' ghost' : '') + '">' + esc(l) + '</button>'); }
  function store(k, v) {
    try {
      if (v === undefined) { var x = W.localStorage.getItem('feat.' + k); return x ? JSON.parse(x) : null; }
      W.localStorage.setItem('feat.' + k, JSON.stringify(v)); return v;
    } catch (e) { return null; }
  }
  var stack = [];
  function screen(t, build) {
    var ov = el('<div class="ftov"></div>');
    var bar = el('<div class="ftbar"><button class="ftback" aria-label="رجوع">\u2039</button><div class="fttitle">' + esc(t) + '</div><button class="ftx" aria-label="قفل">\u00D7</button></div>');
    var body = el('<div class="ftbody"></div>');
    ov.appendChild(bar); ov.appendChild(body); document.body.appendChild(ov); stack.push(ov);
    bar.querySelector('.ftback').onclick = function () { closeTop(); };
    bar.querySelector('.ftx').onclick = function () { closeAll(); };
    try { build(body, ov); } catch (e) { body.appendChild(el('<div class="fthint">افتح الشاشة تاني.</div>')); }
    return ov;
  }
  function closeTop() { var ov = stack.pop(); if (ov && ov.parentNode) ov.parentNode.removeChild(ov); }
  function closeAll() { while (stack.length) closeTop(); }

  var OCC = [
    { k: 'eid', t: 'عيد', d: 'كل عام وأنتم بخير، عيد مبارك سعيد، تقبّل الله منا ومنكم.' },
    { k: 'ramadan', t: 'رمضان', d: 'رمضان كريم، اللهم بلّغنا رمضان وأعنّا على صيامه وقيامه.' },
    { k: 'congrats', t: 'تهنئة', d: 'أحلى التهاني وأطيب الأمنيات، ومبروك من القلب.' },
    { k: 'success', t: 'نجاح', d: 'ألف مبروك النجاح، تعبك جاب نتيجة، وبالتوفيق في اللي جاي.' },
    { k: 'baby', t: 'مولود', d: 'مبروك المولود الجديد، ربنا يجعله من الصالحين ويبارك فيه.' },
    { k: 'heal', t: 'شفاء', d: 'شفاك الله وعافاك، وربنا يتمّم عليك الصحة والعافية.' },
    { k: 'condolence', t: 'تعزية', d: 'البقاء لله وحده، نسأل الله أن يرحمه ويسكنه فسيح جناته، وأن يلهم أهله الصبر والسلوان.' },
    { k: 'hajj', t: 'حج وعمرة', d: 'حج مبرور وسعي مشكور وذنب مغفور، وربنا يتقبل منك.' },
    { k: 'travel', t: 'سفر وعودة', d: 'حمد لله على السلامة، نورت البلد واشتقنا لك.' },
    { k: 'thanks', t: 'شكر', d: 'شكرًا من القلب، جزاك الله خيرًا على كل حاجة.' }
  ];
  var THEMES = [
    { n: 'أخضر', bg0: '#08251a', bg1: '#12503a', fg: '#eafff5', acc: '#25d08c' },
    { n: 'كحلي', bg0: '#0b1730', bg1: '#1b3363', fg: '#eef4ff', acc: '#7fb2ff' },
    { n: 'ذهبي', bg0: '#1a1208', bg1: '#3d2c11', fg: '#fff6e2', acc: '#e8c26a' },
    { n: 'عاجي', bg0: '#f6efe2', bg1: '#e6d9c2', fg: '#241c12', acc: '#9a7a3d' },
    { n: 'عنابي', bg0: '#2a0c12', bg1: '#5a1622', fg: '#ffeef0', acc: '#f2a1ae' },
    { n: 'رمادي', bg0: '#14181c', bg1: '#2b333b', fg: '#eef2f5', acc: '#9fb3c4' }
  ];

  function wrapLines(g, text, maxW) {
    var words = String(text).split(/\s+/), line = '', out = [];
    for (var i = 0; i < words.length; i++) {
      var tst = line ? line + ' ' + words[i] : words[i];
      if (g.measureText(tst).width > maxW && line) { out.push(line); line = words[i]; }
      else line = tst;
    }
    if (line) out.push(line);
    return out;
  }
  function drawCard(cv, st) {
    var g = cv.getContext('2d'), w = cv.width, h = cv.height, th = THEMES[st.theme] || THEMES[0];
    var grad = g.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, th.bg0); grad.addColorStop(1, th.bg1);
    g.fillStyle = grad; g.fillRect(0, 0, w, h);
    /* إطار */
    g.strokeStyle = th.acc; g.lineWidth = 4; g.globalAlpha = .55;
    g.strokeRect(34, 34, w - 68, h - 68);
    g.globalAlpha = .3; g.lineWidth = 1.5;
    g.strokeRect(50, 50, w - 100, h - 100);
    g.globalAlpha = 1;
    /* زخرفة علوية: قوسان + نقط */
    g.strokeStyle = th.acc; g.lineWidth = 3;
    g.beginPath(); g.arc(w / 2, 150, 46, Math.PI * 1.05, Math.PI * 1.95); g.stroke();
    g.beginPath(); g.arc(w / 2, 150, 26, Math.PI * 1.05, Math.PI * 1.95); g.stroke();
    g.fillStyle = th.acc;
    for (var i = -2; i <= 2; i++) { g.beginPath(); g.arc(w / 2 + i * 42, 214, 3.4, 0, Math.PI * 2); g.fill(); }
    /* النوع */
    g.direction = 'rtl'; g.textAlign = 'center';
    g.fillStyle = th.acc; g.font = 'bold 30px sans-serif';
    g.fillText(st.occ, w / 2, 300);
    /* النص */
    g.fillStyle = th.fg; g.font = 'bold 40px sans-serif';
    var lines = wrapLines(g, st.text, w - 200);
    var lh = 64, blockH = lines.length * lh;
    var y = 350 + Math.max(0, ((h - 300 - 280) - blockH) / 2) + lh;
    for (var li = 0; li < lines.length; li++) { g.fillText(lines[li], w / 2, y); y += lh; }
    /* من / إلى */
    g.font = '28px sans-serif'; g.globalAlpha = .85;
    if (st.to) { g.fillText('إلى: ' + st.to, w / 2, h - 250); }
    if (st.from) { g.fillText('من: ' + st.from, w / 2, h - 200); }
    g.globalAlpha = 1;
    /* توقيع */
    g.fillStyle = th.acc; g.globalAlpha = .7; g.font = '22px sans-serif';
    g.fillText('نور الإيمان', w / 2, h - 92);
    g.globalAlpha = 1;
    return y;
  }

  function editor(init) {
    var st = init || { occ: OCC[0].t, text: OCC[0].d, from: '', to: '', theme: 0 };
    screen('بطاقة جديدة', function (v) {
      var cv = document.createElement('canvas');
      cv.width = 900; cv.height = 1200;
      cv.style.cssText = 'width:100%;border-radius:14px;margin:0 0 10px;background:#08251a';
      v.appendChild(cv);
      var occRow = el('<div style="display:flex;gap:6px;flex-wrap:wrap;margin:0 0 8px"></div>');
      var thRow = el('<div style="display:flex;gap:6px;flex-wrap:wrap;margin:0 0 8px"></div>');
      var ta = el('<textarea style="width:100%;min-height:80px;padding:10px;border-radius:12px;border:1px solid #25d08c;background:#0f1a15;color:#7ee0b8;font-size:15px">' + esc(st.text) + '</textarea>');
      var toI = el('<input placeholder="إلى (اسم)" value="' + esc(st.to) + '" style="width:48%;padding:10px;border-radius:12px;border:1px solid rgba(255,255,255,.2);background:#0f1a15;color:#7ee0b8;margin:0 0 8px" />');
      var frI = el('<input placeholder="من (اسم)" value="' + esc(st.from) + '" style="width:48%;padding:10px;border-radius:12px;border:1px solid rgba(255,255,255,.2);background:#0f1a15;color:#7ee0b8;margin:0 0 8px" />');
      function redraw() { drawCard(cv, st); }
      for (var i = 0; i < OCC.length; i++) {
        (function (o) {
          var b = el('<button class="ftpill" style="cursor:pointer;' + (st.occ === o.t ? 'background:#25d08c;color:#04140c' : '') + '">' + esc(o.t) + '</button>');
          b.onclick = function () { st.occ = o.t; st.text = o.d; ta.value = o.d; redraw(); };
          occRow.appendChild(b);
        })(OCC[i]);
      }
      for (var j = 0; j < THEMES.length; j++) {
        (function (th, idx) {
          var b = el('<button class="ftpill" style="cursor:pointer;background:' + th.bg1 + ';color:' + th.fg + '">' + esc(th.n) + '</button>');
          b.onclick = function () { st.theme = idx; redraw(); };
          thRow.appendChild(b);
        })(THEMES[j], j);
      }
      v.appendChild(occRow);
      v.appendChild(el('<div class="fthint">النص — تقدر تعدّله بالكامل.</div>'));
      v.appendChild(ta);
      v.appendChild(toI); v.appendChild(frI);
      v.appendChild(el('<div class="fthint">الألوان</div>'));
      v.appendChild(thRow);
      ta.oninput = function () { st.text = String(ta.value || ''); redraw(); };
      toI.oninput = function () { st.to = String(toI.value || ''); redraw(); };
      frI.oninput = function () { st.from = String(frI.value || ''); redraw(); };
      redraw();
      var msg = el('<div class="exp"></div>');
      var save = btn('احفظ صورة في الجهاز');
      save.onclick = function () {
        try {
          var a = document.createElement('a');
          a.download = 'noor-card.png';
          a.href = cv.toDataURL('image/png');
          a.click();
          msg.textContent = 'طلبنا الحفظ ✔ — لو التطبيق ما نزّلش، استخدم «شارك» أو اضغط مطوّل على الصورة.';
        } catch (e) { msg.textContent = 'الحفظ مش متاح هنا — استخدم «شارك».'; }
      };
      var share = btn('شارك الصورة', true);
      share.onclick = function () {
        try {
          cv.toBlob(function (blob) {
            var f = null;
            try { f = new File([blob], 'noor-card.png', { type: 'image/png' }); } catch (e) { f = null; }
            if (f && navigator.canShare && navigator.canShare({ files: [f] })) { navigator.share({ files: [f] }).catch(function () {}); return; }
            if (navigator.share) { navigator.share({ text: st.occ + '\n' + st.text }).catch(function () {}); return; }
            var a = document.createElement('a'); a.download = 'noor-card.png'; a.href = cv.toDataURL('image/png'); a.click();
          });
        } catch (e) { msg.textContent = 'المشاركة مش متاحة هنا.'; }
      };
      var keep = btn('حفظ في التطبيق', true);
      keep.onclick = function () {
        var arr = store('greetcards') || [];
        arr.unshift({ occ: st.occ, text: st.text, from: st.from, to: st.to, theme: st.theme, at: Date.now() });
        store('greetcards', arr.slice(0, 40));
        msg.textContent = 'اتحفظت في التطبيق ✔';
      };
      var copy = btn('انسخ النص', true);
      copy.onclick = function () {
        var t = st.occ + '\n' + st.text + (st.to ? '\nإلى: ' + st.to : '') + (st.from ? '\nمن: ' + st.from : '');
        try { var x = document.createElement('textarea'); x.value = t; document.body.appendChild(x); x.select(); document.execCommand('copy'); document.body.removeChild(x); msg.textContent = 'اتنسخ ✔'; } catch (e) { msg.textContent = 'النسخ مش متاح.'; }
      };
      v.appendChild(save); v.appendChild(share); v.appendChild(keep); v.appendChild(copy);
      v.appendChild(msg);
      v.appendChild(el('<div class="fthint">البطاقة بتترسم على الجهاز بنص الجهاز، والصورة ٩٠٠×١٢٠٠ بكسل. مفيش أي حاجة بتتحمّل من النت.</div>'));
    });
  }

  function mainScreen() {
    screen('بطاقات تهنئة وتعزية', function (v) {
      v.appendChild(el('<div class="fthint">اختار المناسبة، عدّل النص والأسماء، واختار اللون — والباقي بيتحفظ صورة في الجهاز أو تتشارك. كله أوفلاين.</div>'));
      var n = btn('بطاقة جديدة');
      n.onclick = function () { editor(null); };
      v.appendChild(n);
      var saved = store('greetcards') || [];
      v.appendChild(el('<div class="fthint">' + (saved.length ? ad(saved.length) + ' بطاقة محفوظة في التطبيق — دوس عليها تفتحها تاني.' : 'مفيش بطاقات محفوظة لسه.') + '</div>'));
      for (var i = 0; i < saved.length; i++) {
        (function (s, idx) {
          var row = el('<div role="button" tabindex="0" class="ftrow"><span class="r">' + esc(s.occ) + (s.to ? ' — ' + esc(s.to) : '') + '</span><span class="c">افتح</span></div>');
          row.onclick = function () { editor({ occ: s.occ, text: s.text, from: s.from, to: s.to, theme: s.theme || 0 }); };
          row.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } };
          v.appendChild(row);
        })(saved[i], i);
      }
      var occs = el('<div class="ftlist" style="margin-top:8px"></div>');
      v.appendChild(el('<div class="fthint">ابدأ من مناسبة جاهزة:</div>'));
      for (var k = 0; k < OCC.length; k++) {
        (function (o) {
          var row = el('<div role="button" tabindex="0" class="ftrow"><span class="r">' + esc(o.t) + '</span><span class="c">جديدة</span></div>');
          row.onclick = function () { editor({ occ: o.t, text: o.d, from: '', to: '', theme: 0 }); };
          row.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } };
          occs.appendChild(row);
        })(OCC[k]);
      }
      v.appendChild(occs);
    });
  }

  var LIST = [{ key: 'greetcards', title: 'بطاقات تهنئة وتعزية', sub: 'صمّم بطاقة واحفظها صورة', run: mainScreen }];
  function addTiles() {
    try {
      var g = document.getElementById('ftgrid');
      if (!g) return;
      for (var i = 0; i < LIST.length; i++) {
        var f = LIST[i];
        if (g.querySelector('[data-ft="' + f.key + '"]')) continue;
        var t = el('<div role="button" tabindex="0" class="tile" data-ft="' + f.key + '">' + esc(f.title) + '<small>' + esc(f.sub || '') + '</small></div>');
        (function (k2) { t.onclick = function () { try { W.__FT_OPEN(k2); } catch (e) {} }; t.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } }; })(f.key);
        g.appendChild(t);
      }
    } catch (e) {}
  }
  function reg() {
    var F = W.__FT_FEATURES;
    if (!F || !F.push || W.__FT_GREETCARDS_REG) return;
    W.__FT_GREETCARDS_REG = 1;
    for (var i = 0; i < LIST.length; i++) F.push(LIST[i]);
    try { if (W.__FT_ALL) W.__FT_ALL = F.slice(); } catch (e) {}
    addTiles();
  }
  if (W.__FT_FEATURES) reg();
  else { document.addEventListener('DOMContentLoaded', reg); W.addEventListener('load', reg); }
})();
