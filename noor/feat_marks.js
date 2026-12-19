/* وسوم ومجلدات وملاحظات على كروت التطبيق — أوفلاين.
   البيانات: MCQ_K[kind]={s,r} · SECTIONS[kind]=[secId,subId,...] · SECMETA.k=[[id,name,count]]
   التخزين: feat.marks */
(function () {
  'use strict';
  var W = window;
  if (W.__NOOR_MARKS__) return;
  W.__NOOR_MARKS__ = 1;

  function el(h) { var d = document.createElement('div'); d.innerHTML = String(h).trim(); return d.firstChild; }
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ar(n) { try { return Number(n).toLocaleString('ar-EG'); } catch (e) { return String(n); } }
  function jget(k, d) { try { var v = W.localStorage.getItem(k); return (v === null || v === undefined) ? d : JSON.parse(v); } catch (e) { return d; } }
  function jset(k, v) { try { W.localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  var stack = [];
  function screen(title, build) {
    var ov = el('<div class="ftov"></div>');
    var bar = el('<div class="ftbar"><button class="ftback" aria-label="رجوع">\u2039</button><div class="fttitle">' + esc(title) + '</div><button class="ftx" aria-label="قفل">\u00D7</button></div>');
    var body = el('<div class="ftbody"></div>');
    ov.appendChild(bar); ov.appendChild(body);
    document.body.appendChild(ov);
    stack.push(ov);
    bar.querySelector('.ftback').onclick = function () { closeTop(); };
    bar.querySelector('.ftx').onclick = function () { closeAll(); };
    try { build(body, ov); } catch (e) { body.appendChild(el('<div class="fthint">حصل خطأ في الشاشة: ' + esc(e.message) + '</div>')); }
    return ov;
  }
  function closeTop() { var ov = stack.pop(); if (ov && ov.parentNode) ov.parentNode.removeChild(ov); }
  function closeAll() { while (stack.length) closeTop(); }
  function rerun(fn) { closeAll(); fn(); }

  function vref(t) {
    t = String(t === undefined || t === null ? '' : t);
    if (t.charAt(0) !== '@') return t;
    var m = /^@(\d+):(\d+)$/.exec(t);
    if (!m) return t;
    var sn = W.SURA_NAMES || [], su = +m[1];
    if (su >= 1 && su <= sn.length) return 'سورة ' + sn[su - 1] + ' — الآية ' + ar(m[2]);
    return t;
  }
  function secNameById(id) {
    var m = (W.SECMETA || {}).k || [], p = (W.SECMETA || {}).p || [], i;
    for (i = 0; i < m.length; i++) if (m[i] && m[i][0] === id) return m[i][1];
    for (i = 0; i < p.length; i++) if (p[i] && p[i][0] === id) return p[i][1];
    return '';
  }
  function cardAt(k, i) {
    var b = (W.MCQ_K || {})[k];
    if (!b || !b.r) return null;
    var r = b.r[i];
    if (!r) return null;
    var s = b.s || [], SEC = (W.SECTIONS || {})[k] || [];
    var wl = r[3] || [], wrong = [], j;
    for (j = 0; j < wl.length; j++) wrong.push(vref(s[wl[j]]));
    var secId = SEC[i * 2];
    return { q: vref(s[r[1]]), a: vref(s[r[2]]), wrong: wrong, ex: (r[4] >= 0 ? vref(s[r[4]]) : ''),
             sec: secId, secName: secNameById(secId) || 'بدون قسم' };
  }
  var SECIDX = null;
  function secIndex() {
    if (SECIDX) return SECIDX;
    var K = W.MCQ_K || {}, map = {}, ks = [], k, i, ki;
    for (k in K) if (K.hasOwnProperty(k) && K[k] && K[k].r) ks.push(k);
    for (ki = 0; ki < ks.length; ki++) {
      k = ks[ki];
      var SEC = (W.SECTIONS || {})[k] || [], n = (K[k].r || []).length;
      for (i = 0; i < n; i++) {
        var sid = SEC[i * 2];
        if (sid === undefined) continue;
        (map[sid] = map[sid] || []).push({ k: k, i: i });
      }
    }
    SECIDX = map;
    return map;
  }

  var KEY = 'feat.marks';
  function state() {
    var s = jget(KEY, null);
    if (!s || typeof s !== 'object') s = {};
    if (!s.tags || typeof s.tags !== 'object') s.tags = {};
    if (!s.folders || !s.folders.length) s.folders = [];
    if (!s.notes || typeof s.notes !== 'object') s.notes = {};
    if (!s.pos || typeof s.pos !== 'object') s.pos = {};
    return s;
  }
  function save(s) { jset(KEY, s); }
  function cid(k, i) { return k + '|' + i; }
  function parseId(id) { var p = String(id).split('|'); return { k: p[0], i: parseInt(p[1], 10) }; }
  function counts(s) {
    var tags = {}, nTags = 0, id, i, nNotes = 0;
    for (id in s.tags) {
      if (!s.tags.hasOwnProperty(id)) continue;
      for (i = 0; i < s.tags[id].length; i++) { tags[s.tags[id][i]] = (tags[s.tags[id][i]] || 0) + 1; nTags++; }
    }
    for (id in s.notes) if (s.notes.hasOwnProperty(id) && String(s.notes[id]).trim()) nNotes++;
    return { tags: tags, nTags: nTags, nNotes: nNotes, nFolders: s.folders.length };
  }
  var CUR = null;

  function main() {
    screen('وسومي ومجلداتي', function (v) {
      v.innerHTML = '';
      var s = state(), c = counts(s);
      v.appendChild(el('<div class="ftpill">' + ar(Object.keys(c.tags).length) + ' وسم · ' + ar(c.nFolders) + ' مجلد · ' + ar(c.nNotes) + ' ملاحظة</div>'));
      v.appendChild(el('<div class="fthint">بتلف على كروت قسم وتعلّم اللي يعجبك: وسم من عندك، أو مجلد، أو ملاحظة. كله بيتحفظ على الموبايل.</div>'));
      var b = el('<button class="ftbtn">لف على كروت قسم</button>');
      b.onclick = function () { pickScreen(); };
      v.appendChild(b);
      if (c.nFolders) {
        v.appendChild(el('<div class="ftsec">مجلداتي</div>'));
        s.folders.forEach(function (f) {
          var row = el('<div class="ftrow"><span class="t">' + esc(f.name) + '</span><span class="c">' + ar(f.items.length) + ' كارت</span></div>');
          row.setAttribute('data-id', f.id);
          row.onclick = function () { folderScreen(this.getAttribute('data-id')); };
          v.appendChild(row);
        });
      }
      var tk = [], kk;
      for (kk in c.tags) if (c.tags.hasOwnProperty(kk)) tk.push(kk);
      tk.sort();
      if (tk.length) {
        v.appendChild(el('<div class="ftsec">وسومي</div>'));
        for (var i = 0; i < tk.length && i < 40; i++) {
          var row2 = el('<div class="ftrow"><span class="t">' + esc(tk[i]) + '</span><span class="c">' + ar(c.tags[tk[i]]) + '</span></div>');
          row2.setAttribute('data-t', tk[i]);
          row2.onclick = function () { tagScreen(this.getAttribute('data-t')); };
          v.appendChild(row2);
        }
      }
      if (!c.nFolders && !tk.length) v.appendChild(el('<div class="fthint">لسه فاضي. ابدأ من «لف على كروت قسم».</div>'));
    });
  }

  function pickScreen() {
    screen('اختار قسم', function (v) {
      v.innerHTML = '';
      var meta = (W.SECMETA || {}).k || [], idx = secIndex(), i, shown = 0;
      for (i = 0; i < meta.length && shown < 80; i++) {
        var sid = meta[i][0], list = idx[sid] || [];
        if (!list.length) continue;
        shown++;
        var row = el('<div class="ftrow"><span class="t">' + esc(meta[i][1]) + '</span><span class="c">' + ar(list.length) + ' كارت</span></div>');
        row.setAttribute('data-sid', String(sid));
        row.onclick = function () {
          var s = state(), ssid = this.getAttribute('data-sid');
          browseAt(ssid, s.pos[ssid] || 0);
        };
        v.appendChild(row);
      }
      if (!shown) v.appendChild(el('<div class="fthint">مفيش أقسام متاحة في النسخة دي.</div>'));
    });
  }

  function browseAt(sid, pos) {
    screen('الكارت', function (v) {
      v.innerHTML = '';
      var list = secIndex()[sid] || [];
      if (!list.length) { v.appendChild(el('<div class="fthint">القسم فاضي.</div>')); return; }
      if (pos < 0) pos = 0;
      if (pos >= list.length) { v.appendChild(el('<div class="ftpill">خلصت كروت القسم ✔</div>')); return; }
      var s = state();
      s.pos[sid] = pos; save(s);
      var it = list[pos], k = it.k, i = it.i;
      CUR = { sid: sid, pos: pos };
      var c = cardAt(k, i);
      if (!c) { v.appendChild(el('<div class="fthint">الكارت مش موجود.</div>')); return; }
      var id = cid(k, i);
      v.appendChild(el('<div class="ftpill">' + esc(c.secName) + ' · ' + ar(pos + 1) + ' من ' + ar(list.length) + '</div>'));
      v.appendChild(el('<div class="ftcard"><div class="ftq">' + esc(c.q) + '</div>' + (c.a ? '<div class="fta">' + esc(c.a) + '</div>' : '') + (c.ex ? '<div class="ftsec">' + esc(c.ex) + '</div>' : '') + '</div>'));
      var myTags = (s.tags[id] || []), myNote = s.notes[id] || '';
      if (myTags.length) v.appendChild(el('<div class="ftsec">وسومه: ' + esc(myTags.join(' · ')) + '</div>'));
      if (myNote) v.appendChild(el('<div class="fthint">ملاحظتي: ' + esc(myNote) + '</div>'));

      var b1 = el('<button class="ftbtn">زوّد وسم</button>');
      b1.onclick = function () { tagAddScreen(); };
      v.appendChild(b1);
      var b2 = el('<button class="ftbtn ghost">حطه في مجلد</button>');
      b2.onclick = function () { folderPickScreen(); };
      v.appendChild(b2);
      var b3 = el('<button class="ftbtn ghost">اكتب ملاحظة</button>');
      b3.onclick = function () { noteScreen(); };
      v.appendChild(b3);

      var nav = el('<div class="ftrow" style="gap:6px"></div>');
      var prev = el('<button class="ftbtn">السابق</button>');
      prev.onclick = function () { rerun(function () { browseAt(sid, pos - 1); }); };
      var next = el('<button class="ftbtn">التالي</button>');
      next.onclick = function () { rerun(function () { browseAt(sid, pos + 1); }); };
      nav.appendChild(prev); nav.appendChild(next);
      v.appendChild(nav);
    });
  }

  function currentCard() {
    if (!CUR) return null;
    var list = secIndex()[CUR.sid] || [], it = list[CUR.pos];
    if (!it) return null;
    return { k: it.k, i: it.i, id: cid(it.k, it.i) };
  }

  function tagAddScreen() {
    screen('وسم جديد', function (v) {
      v.innerHTML = '';
      var cur = currentCard();
      if (!cur) { v.appendChild(el('<div class="fthint">مفيش كارت مفتوح.</div>')); return; }
      v.appendChild(el('<div class="fthint">اكتب الوسم اللي يناسبك: «أراجعه»، «مهم»، «أحفظه»… أي كلام.</div>'));
      var inp = el('<input class="ftin" style="width:100%;padding:10px;border-radius:10px;border:1px solid #ccc;margin:6px 0" placeholder="اسم الوسم">');
      v.appendChild(inp);
      var b = el('<button class="ftbtn">احفظ الوسم</button>');
      b.onclick = function () {
        var s2 = state(), t = String(inp.value || '').trim();
        if (!t) return;
        if (!s2.tags[cur.id]) s2.tags[cur.id] = [];
        if (s2.tags[cur.id].indexOf(t) < 0) s2.tags[cur.id].push(t);
        save(s2);
        rerun(function () { browseAt(CUR.sid, CUR.pos); });
      };
      v.appendChild(b);
      var s = state(), existing = (s.tags[cur.id] || []);
      if (existing.length) {
        v.appendChild(el('<div class="ftsec">شيل وسم</div>'));
        existing.forEach(function (t) {
          var row = el('<div class="ftrow"><span class="t">' + esc(t) + '</span><span class="c">شيل ✕</span></div>');
          row.setAttribute('data-t', t);
          row.onclick = function () {
            var s3 = state(), tag = this.getAttribute('data-t'), list = s3.tags[cur.id] || [];
            var p = list.indexOf(tag);
            if (p >= 0) list.splice(p, 1);
            if (!list.length) delete s3.tags[cur.id];
            save(s3);
            rerun(function () { browseAt(CUR.sid, CUR.pos); });
          };
          v.appendChild(row);
        });
      }
    });
  }

  function folderPickScreen() {
    screen('حطه في مجلد', function (v) {
      v.innerHTML = '';
      var cur = currentCard();
      if (!cur) { v.appendChild(el('<div class="fthint">مفيش كارت مفتوح.</div>')); return; }
      var s = state();
      s.folders.forEach(function (f) {
        var has = f.items.indexOf(cur.id) >= 0;
        var row = el('<div class="ftrow"><span class="t">' + esc(f.name) + '</span><span class="c">' + (has ? 'موجود ✔' : 'ضيف') + '</span></div>');
        row.setAttribute('data-id', f.id);
        row.onclick = function () {
          var s2 = state(), fid = this.getAttribute('data-id'), f2 = null, j;
          for (j = 0; j < s2.folders.length; j++) if (s2.folders[j].id === fid) f2 = s2.folders[j];
          if (!f2) return;
          var p = f2.items.indexOf(cur.id);
          if (p >= 0) f2.items.splice(p, 1); else f2.items.push(cur.id);
          save(s2);
          rerun(function () { browseAt(CUR.sid, CUR.pos); });
        };
        v.appendChild(row);
      });
      var inp = el('<input class="ftin" style="width:100%;padding:10px;border-radius:10px;border:1px solid #ccc;margin:6px 0" placeholder="اسم مجلد جديد">');
      v.appendChild(inp);
      var b = el('<button class="ftbtn">اعمل مجلد وضيفه</button>');
      b.onclick = function () {
        var s2 = state(), name = String(inp.value || '').trim();
        if (!name) return;
        s2.folders.push({ id: 'f' + (s2.folders.length + 1) + '-' + Date.now().toString(36), name: name, items: [cur.id] });
        save(s2);
        rerun(function () { browseAt(CUR.sid, CUR.pos); });
      };
      v.appendChild(b);
    });
  }

  function noteScreen() {
    screen('ملاحظتي', function (v) {
      v.innerHTML = '';
      var cur = currentCard();
      if (!cur) { v.appendChild(el('<div class="fthint">مفيش كارت مفتوح.</div>')); return; }
      var s = state();
      var ta = el('<textarea class="ftin" style="width:100%;height:120px;padding:10px;border-radius:10px;border:1px solid #ccc"></textarea>');
      ta.value = s.notes[cur.id] || '';
      v.appendChild(ta);
      var b = el('<button class="ftbtn">احفظ الملاحظة</button>');
      b.onclick = function () {
        var s2 = state(), txt = String(ta.value || '').trim();
        if (txt) s2.notes[cur.id] = txt; else delete s2.notes[cur.id];
        save(s2);
        rerun(function () { browseAt(CUR.sid, CUR.pos); });
      };
      v.appendChild(b);
      var back = el('<button class="ftbtn ghost">رجوع</button>');
      back.onclick = function () { rerun(function () { browseAt(CUR.sid, CUR.pos); }); };
      v.appendChild(back);
    });
  }

  function folderScreen(fid) {
    screen('المجلد', function (v) {
      v.innerHTML = '';
      var s = state(), f = null, i;
      for (i = 0; i < s.folders.length; i++) if (s.folders[i].id === fid) f = s.folders[i];
      if (!f) { v.appendChild(el('<div class="fthint">المجلد مش موجود.</div>')); return; }
      v.appendChild(el('<div class="ftpill">' + esc(f.name) + ' · ' + ar(f.items.length) + ' كارت</div>'));
      if (!f.items.length) v.appendChild(el('<div class="fthint">المجلد فاضي.</div>'));
      f.items.forEach(function (id) {
        var p = parseId(id), c = cardAt(p.k, p.i);
        var row = el('<div class="ftrow"><span class="t">' + esc(c ? String(c.q).slice(0, 80) : 'كارت مش موجود') + '</span><span class="c">' + esc(c ? c.secName : '') + '</span></div>');
        row.onclick = function () { openCard(p.k, p.i); };
        v.appendChild(row);
      });
      var del = el('<button class="ftbtn ghost">امسح المجلد</button>');
      del.onclick = function () {
        var s2 = state();
        for (var j = 0; j < s2.folders.length; j++) if (s2.folders[j].id === fid) { s2.folders.splice(j, 1); break; }
        save(s2);
        rerun(main);
      };
      v.appendChild(del);
    });
  }

  function tagScreen(tag) {
    screen('الوسم', function (v) {
      v.innerHTML = '';
      var s = state(), ids = [], id;
      for (id in s.tags) if (s.tags.hasOwnProperty(id) && s.tags[id].indexOf(tag) >= 0) ids.push(id);
      v.appendChild(el('<div class="ftpill">' + esc(tag) + ' · ' + ar(ids.length) + ' كارت</div>'));
      if (!ids.length) v.appendChild(el('<div class="fthint">مفيش كروت بالوسم ده.</div>'));
      ids.forEach(function (id2) {
        var p = parseId(id2), c = cardAt(p.k, p.i);
        var row = el('<div class="ftrow"><span class="t">' + esc(c ? String(c.q).slice(0, 80) : 'كارت مش موجود') + '</span><span class="c">' + esc(c ? c.secName : '') + '</span></div>');
        row.onclick = function () { openCard(p.k, p.i); };
        v.appendChild(row);
      });
    });
  }

  function openCard(k, i) {
    var c = cardAt(k, i);
    var sid = c ? c.sec : null;
    var list = secIndex()[sid] || [], pos = 0, j;
    for (j = 0; j < list.length; j++) if (list[j].k === k && list[j].i === i) { pos = j; break; }
    rerun(function () { browseAt(sid, pos); });
  }

  var registered = 0;
  function reg() {
    if (registered) return true;
    var arr = W.__FT_FEATURES;
    if (!arr) return false;
    arr.push({ key: 'marks', title: 'وسومي ومجلداتي', sub: 'علّم أي كارت بمجلد أو وسم أو ملاحظة', run: main });
    registered = 1;
    return true;
  }
  if (!reg()) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', reg);
    var tries = 0, t = setInterval(function () { if (reg() || ++tries > 200) clearInterval(t); }, 50);
  }
})();
