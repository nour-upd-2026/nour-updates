/* feat_kidprofiles.js — ملفات أطفال متعددة، كل طفل ليه ملفه ونجومه وهدفه اليومي وملاحظاته.
   ملف مستقل: مابيلمسش feat.js ولا app.js. التخزين تحت feat.kidprofiles.
   لو فيه كود ولي أمر متسجّل من حزمة قفل ولي الأمر، التعديل والحذف بيتطلب الكود. */
(function () {
  'use strict';
  var W = window;
  if (W.__FT_KIDPROFILES__) return;
  W.__FT_KIDPROFILES__ = 1;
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

  var COLORS = ['#25d08c', '#4aa8ff', '#f2c14e', '#f472b6', '#a78bfa', '#ff9b6a'];
  function avatar(p) {
    var c = p.color || COLORS[0];
    var ch = String(p.name || '؟').slice(0, 1);
    return '<span style="display:inline-flex;width:30px;height:30px;border-radius:50%;background:' + c + ';color:#04140c;align-items:center;justify-content:center;font-weight:700;font-size:16px;vertical-align:middle;margin-left:6px">' + esc(ch) + '</span>';
  }
  function data() {
    var d = store('kidprofiles');
    if (!d || !d.list) d = { list: [], active: '', seq: 1 };
    return d;
  }
  function save(d) { store('kidprofiles', d); }
  function byId(d, id) { for (var i = 0; i < d.list.length; i++) if (d.list[i].id === id) return d.list[i]; return null; }
  function today() { var x = new Date(); return x.getFullYear() + '-' + (x.getMonth() + 1) + '-' + x.getDate(); }

  /* ---------- كود ولي الأمر (لو موجود) ---------- */
  function guard(cb) {
    var code = '';
    try { code = W.localStorage.getItem('feat.parentlock.code'); } catch (e) {}
    if (!code) { cb(); return; }
    screen('كود ولي الأمر', function (v) {
      v.appendChild(el('<div class="fthint">التعديل في ملفات الأطفال محتاج كود ولي الأمر.</div>'));
      var inp = el('<input type="password" inputmode="numeric" maxlength="6" style="width:140px;padding:12px;border-radius:12px;border:1px solid #25d08c;background:#0f1a15;color:#7ee0b8;font-size:20px;text-align:center" />');
      var go = btn('افتح');
      var msg = el('<div class="exp"></div>');
      go.onclick = function () {
        var raw = String(inp.value || '').replace(/[^0-9]/g, '');
        var saved = '';
        try { saved = String(JSON.parse(W.localStorage.getItem('feat.parentlock.code')) || ''); } catch (e) { saved = String(code).replace(/"/g, ''); }
        if (raw && raw === saved) { closeTop(); cb(); } else msg.textContent = 'الكود غلط.';
      };
      v.appendChild(inp); v.appendChild(go); v.appendChild(msg);
    });
  }

  function bars(p) {
    var t = Math.max(1, p.target || 5), n = p.reads || 0;
    var pct = Math.min(100, Math.round(n / t * 100));
    return '<div style="height:10px;border-radius:99px;background:rgba(255,255,255,.09);overflow:hidden;margin:8px 0"><i style="display:block;height:100%;width:' + pct + '%;background:' + (p.color || '#25d08c') + '"></i></div>';
  }
  function badges(p) {
    var s = p.stars || 0, out = [];
    if (s >= 5) out.push('★ بداية');
    if (s >= 20) out.push('★ مواظب');
    if (s >= 50) out.push('★ قارئ');
    if (s >= 100) out.push('★ نجم');
    if ((p.reads || 0) >= 30) out.push('★ صاحب الورد');
    return out;
  }

  function profileScreen(id) {
    var d = data(), p = byId(d, id);
    if (!p) { mainScreen(); return; }
    screen(p.name, function (v) {
      v.appendChild(el('<div class="ftcard"><div class="ftq">' + avatar(p) + esc(p.name) + ' · ' + ad(p.age) + ' سنة</div><div class="fta" style="font-size:16px">' + ad(p.stars || 0) + ' نجمة · ' + ad(p.reads || 0) + ' قراءة · ' + ad(p.answers || 0) + ' إجابة · ' + ad(p.listens || 0) + ' استماع</div>' + bars(p) + '<div class="ftsec">هدف النهاردة: ' + ad(p.reads || 0) + ' من ' + ad(p.target || 5) + '</div></div>'));
      var row = el('<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px"></div>');
      var r = btn('+ قرأ'); r.onclick = function () { p.reads = (p.reads || 0) + 1; p.stars = (p.stars || 0) + 1; p.days = p.days || {}; p.days[today()] = 1; save(d); closeTop(); profileScreen(id); };
      var l = btn('+ سمع', true); l.onclick = function () { p.listens = (p.listens || 0) + 1; p.stars = (p.stars || 0) + 1; save(d); closeTop(); profileScreen(id); };
      var a = btn('+ جاوب', true); a.onclick = function () { p.answers = (p.answers || 0) + 1; p.stars = (p.stars || 0) + 1; save(d); closeTop(); profileScreen(id); };
      row.appendChild(r); row.appendChild(l); row.appendChild(a);
      v.appendChild(row);
      var bs = badges(p);
      v.appendChild(el('<div class="fthint">' + (bs.length ? 'الأوسمة: ' + esc(bs.join(' · ')) : 'لسه مفيش أوسمة — أول ٥ نجوم بتفتح أول وسام.') + '</div>'));
      var days = p.days || {}, dn = 0;
      for (var k in days) if (days[k]) dn++;
      v.appendChild(el('<div class="ftcard"><div class="ftq">أيام المواظبة</div><div class="fta" style="font-size:16px">' + ad(dn) + ' يوم فيه قراءة</div></div>'));
      var note = el('<textarea placeholder="ملاحظة ولي الأمر على الطفل…" style="width:100%;min-height:70px;padding:10px;border-radius:12px;border:1px solid rgba(255,255,255,.2);background:#0f1a15;color:#7ee0b8">' + esc(p.note || '') + '</textarea>');
      var sv = btn('احفظ الملاحظة', true);
      var msg = el('<div class="exp"></div>');
      sv.onclick = function () { p.note = String(note.value || '').slice(0, 400); save(d); msg.textContent = 'اتحفظت ✔'; };
      v.appendChild(note); v.appendChild(sv); v.appendChild(msg);
      var ed = btn('تعديل الاسم والسن والهدف', true);
      ed.onclick = function () { guard(function () { editScreen(id); }); };
      v.appendChild(ed);
      var del = btn('امسح الملف', true);
      del.onclick = function () { guard(function () { delScreen(id); }); };
      v.appendChild(del);
    });
  }

  function editScreen(id) {
    var d = data(), p = byId(d, id);
    screen('تعديل ' + p.name, function (v) {
      var nm = el('<input value="' + esc(p.name) + '" style="width:100%;padding:11px;border-radius:12px;border:1px solid #25d08c;background:#0f1a15;color:#7ee0b8;margin:0 0 8px" />');
      var ag = el('<input type="number" value="' + (p.age || '') + '" style="width:100px;padding:11px;border-radius:12px;border:1px solid #25d08c;background:#0f1a15;color:#7ee0b8;margin:0 0 8px" />');
      var tg = el('<input type="number" value="' + (p.target || 5) + '" style="width:100px;padding:11px;border-radius:12px;border:1px solid #25d08c;background:#0f1a15;color:#7ee0b8;margin:0 0 8px" />');
      v.appendChild(el('<div class="fthint">الاسم</div>')); v.appendChild(nm);
      v.appendChild(el('<div class="fthint">السن</div>')); v.appendChild(ag);
      v.appendChild(el('<div class="fthint">الهدف اليومي (عدد القراءات)</div>')); v.appendChild(tg);
      var pick = el('<div style="display:flex;gap:6px;flex-wrap:wrap;margin:8px 0"></div>');
      var chosen = p.color || COLORS[0];
      for (var i = 0; i < COLORS.length; i++) {
        (function (c2) {
          var b = el('<button class="ftpill" style="cursor:pointer;width:38px;height:30px;background:' + c2 + ';color:#04140c;' + (chosen === c2 ? 'outline:2px solid #fff' : '') + '"></button>');
          b.onclick = function () { chosen = c2; Array.prototype.forEach.call(pick.querySelectorAll('button'), function (x) { x.style.outline = ''; }); b.style.outline = '2px solid #fff'; };
          pick.appendChild(b);
        })(COLORS[i]);
      }
      v.appendChild(el('<div class="fthint">لون الملف</div>')); v.appendChild(pick);
      var sv = btn('احفظ');
      sv.onclick = function () {
        p.name = String(nm.value || p.name).slice(0, 24);
        p.age = Math.max(0, Math.min(18, parseInt(ag.value, 10) || 0));
        p.target = Math.max(1, Math.min(50, parseInt(tg.value, 10) || 5));
        p.color = chosen || p.color;
        save(d); closeTop(); closeTop(); mainScreen();
      };
      v.appendChild(sv);
    });
  }

  function delScreen(id) {
    var d = data(), p = byId(d, id);
    screen('مسح ' + p.name, function (v) {
      v.appendChild(el('<div class="fthint">هيتشال ملف الطفل ونجومه وملاحظاته من الجهاز. الخطوة دي مفيش رجوع فيها.</div>'));
      var yes = btn('أيوه امسح');
      yes.onclick = function () {
        for (var i = 0; i < d.list.length; i++) if (d.list[i].id === id) { d.list.splice(i, 1); break; }
        if (d.active === id) d.active = d.list.length ? d.list[0].id : '';
        save(d); closeTop(); closeTop(); mainScreen();
      };
      var no = btn('بلاش', true); no.onclick = function () { closeTop(); };
      v.appendChild(yes); v.appendChild(no);
    });
  }

  function addScreen() {
    var d = data();
    screen('طفل جديد', function (v) {
      v.appendChild(el('<div class="fthint">كل طفل ليه ملف مستقل: نجومه وقراءاته وملاحظاته وهدفه اليومي.</div>'));
      var nm = el('<input placeholder="اسم الطفل" style="width:100%;padding:11px;border-radius:12px;border:1px solid #25d08c;background:#0f1a15;color:#7ee0b8;margin:0 0 8px" />');
      var ag = el('<input type="number" placeholder="السن" style="width:100px;padding:11px;border-radius:12px;border:1px solid #25d08c;background:#0f1a15;color:#7ee0b8;margin:0 0 8px" />');
      var tg = el('<input type="number" value="5" style="width:100px;padding:11px;border-radius:12px;border:1px solid #25d08c;background:#0f1a15;color:#7ee0b8;margin:0 0 8px" />');
      v.appendChild(nm); v.appendChild(ag);
      v.appendChild(el('<div class="fthint">الهدف اليومي (عدد القراءات)</div>')); v.appendChild(tg);
      var pick = el('<div style="display:flex;gap:6px;flex-wrap:wrap;margin:8px 0"></div>');
      var chosen = COLORS[0];
      for (var i = 0; i < COLORS.length; i++) {
        (function (c2) {
          var b = el('<button class="ftpill" style="cursor:pointer;width:38px;height:30px;background:' + c2 + ';color:#04140c;' + (chosen === c2 ? 'outline:2px solid #fff' : '') + '"></button>');
          b.onclick = function () { chosen = c2; Array.prototype.forEach.call(pick.querySelectorAll('button'), function (x) { x.style.outline = ''; }); b.style.outline = '2px solid #fff'; };
          pick.appendChild(b);
        })(COLORS[i]);
      }
      v.appendChild(el('<div class="fthint">لون الملف</div>'));
      v.appendChild(pick);
      var sv = btn('أضف الطفل');
      var msg = el('<div class="exp"></div>');
      sv.onclick = function () {
        var n = String(nm.value || '').trim();
        if (!n) { msg.textContent = 'اكتب اسم الطفل.'; return; }
        var id = 'k' + (d.seq || 1);
        d.seq = (d.seq || 1) + 1;
        d.list.push({ id: id, name: n.slice(0, 24), age: Math.max(0, Math.min(18, parseInt(ag.value, 10) || 0)), target: Math.max(1, Math.min(50, parseInt(tg.value, 10) || 5)), emoji: '', color: chosen, stars: 0, reads: 0, listens: 0, answers: 0, days: {}, note: '' });
        if (!d.active) d.active = id;
        save(d); closeTop(); mainScreen();
      };
      v.appendChild(sv); v.appendChild(msg);
    });
  }

  function mainScreen() {
    screen('ملفات الأطفال', function (v) {
      var d = data();
      v.appendChild(el('<div class="fthint">كل طفل عنده ملف لوحده على الجهاز: النجوم، الهدف اليومي، أيام المواظبة، والملاحظات. مفيش حساب ولا إنترنت.</div>'));
      if (!d.list.length) {
        v.appendChild(el('<div class="ftcard"><div class="ftq">مفيش ملفات لسه</div><div class="fta" style="font-size:16px">ابدأ بإضافة طفل، وبعدها كل قراءة أو إجابة بتتحسب في ملفه.</div></div>'));
        var first = btn('أضف أول طفل');
        first.onclick = function () { addScreen(); };
        v.appendChild(first);
        return;
      }
      var act = byId(d, d.active) || d.list[0];
      v.appendChild(el('<div class="ftcard" style="border:1px solid rgba(37,208,140,.5)"><div class="ftq">' + avatar(act) + esc(act.name) + ' — الملف المفتوح</div><div class="fta" style="font-size:16px">' + ad(act.stars || 0) + ' نجمة · ' + ad(act.reads || 0) + ' قراءة</div>' + bars(act) + '<div class="ftsec">هدف النهاردة: ' + ad(act.reads || 0) + ' من ' + ad(act.target || 5) + '</div></div>'));
      var op = btn('افتح ملف ' + act.name);
      op.onclick = function () { profileScreen(act.id); };
      v.appendChild(op);
      v.appendChild(el('<div class="fthint">كل الملفات — دوس على الطفل تفتح ملفه.</div>'));
      for (var i = 0; i < d.list.length; i++) {
        (function (p) {
          var row = el('<div role="button" tabindex="0" class="ftrow"><span class="r">' + avatar(p) + esc(p.name) + (p.id === d.active ? ' · مفتوح' : '') + '</span><span class="c">' + ad(p.stars || 0) + ' ★ · ' + ad(p.age) + ' سنة</span></div>');
          row.onclick = function () { d.active = p.id; save(d); profileScreen(p.id); };
          row.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } };
          v.appendChild(row);
        })(d.list[i]);
      }
      var add = btn('أضف طفل');
      add.onclick = function () { guard(function () { addScreen(); }); };
      v.appendChild(add);
    });
  }

  var LIST = [{ key: 'kidprofiles', title: 'ملفات الأطفال', sub: 'ملف لكل طفل بنجومه وهدفه اليومي', run: mainScreen }];
  function addTiles() {
    try {
      var g = document.getElementById('ftgrid');
      if (!g) return;
      for (var i = 0; i < LIST.length; i++) {
        var f = LIST[i];
        if (g.querySelector('[data-ft="' + f.key + '"]')) continue;
        var t = el('<div role="button" tabindex="0" class="tile" data-ft="' + f.key + '">' + esc(f.title) + '<small>' + esc(f.sub || '') + '</small></div>');
        (function (k) { t.onclick = function () { try { W.__FT_OPEN(k); } catch (e) {} }; t.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } }; })(f.key);
        g.appendChild(t);
      }
    } catch (e) {}
  }
  function reg() {
    var F = W.__FT_FEATURES;
    if (!F || !F.push || W.__FT_KIDPROFILES_REG) return;
    W.__FT_KIDPROFILES_REG = 1;
    for (var i = 0; i < LIST.length; i++) F.push(LIST[i]);
    try { if (W.__FT_ALL) W.__FT_ALL = F.slice(); } catch (e) {}
    addTiles();
  }
  if (W.__FT_FEATURES) reg();
  else { document.addEventListener('DOMContentLoaded', reg); W.addEventListener('load', reg); }
})();
