/* إصلاح التحديث — بيشتغل فوق feat_upd_delta.js من غير ما نغيّره.
   بيحوّل تخزين الملفات الكبيرة من localStorage (سقفه ٥ م.ب) لـIndexedDB،
   وبيحط زرار حقيقي على شاشة التحديث، وبيورّي العدد والحجم أثناء التنزيل. */
(function () {
  'use strict';
  var W = window;
  if (W.__UPD_FIX__) return;
  W.__UPD_FIX__ = 1;

  var DB = 'noor-upd3', ST = 'f';
  var mem = {};          /* path -> نص الملف المنزّل */
  var idbOK = false, ready = false, held = [];
  var HKEY = 'upd.h.', FKEY = 'upd.f.';
  var STATUS = { text: '', pct: -1 };

  function ar(n) { try { return Number(n).toLocaleString('ar-EG'); } catch (e) { return String(n); } }
  function mb(b) { return b >= 1048576 ? ar(Math.round(b / 1048576 * 10) / 10) + ' م.ب' : ar(Math.round(b / 1024)) + ' ك.ب'; }

  /* ---------- IndexedDB ---------- */
  function openDB() {
    return new Promise(function (res, rej) {
      if (!W.indexedDB) { rej(new Error('no idb')); return; }
      var r = W.indexedDB.open(DB, 1);
      r.onupgradeneeded = function () { try { r.result.createObjectStore(ST); } catch (e) {} };
      r.onsuccess = function () { res(r.result); };
      r.onerror = function () { rej(r.error); };
      r.onblocked = function () { rej(new Error('blocked')); };
    });
  }
  function idbAll() {
    return openDB().then(function (d) {
      return new Promise(function (res, rej) {
        var out = {}, tx = d.transaction(ST, 'readonly'), st = tx.objectStore(ST);
        var c = st.openCursor();
        c.onsuccess = function () { var k = c.result; if (!k) { res(out); return; } out[k.key] = k.value; k.continue(); };
        c.onerror = function () { rej(c.error); };
      });
    });
  }
  function idbPut(k, v) {
    return openDB().then(function (d) {
      return new Promise(function (res, rej) {
        var tx = d.transaction(ST, 'readwrite');
        tx.objectStore(ST).put(v, k);
        tx.oncomplete = function () { res(1); };
        tx.onerror = function () { rej(tx.error); };
        tx.onabort = function () { rej(tx.error || new Error('abort')); };
      });
    });
  }

  /* ---------- نقل اللي متخزّن قديم في localStorage ---------- */
  function migrate() {
    var moved = 0, freed = 0;
    try {
      var keys = [];
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && k.indexOf(FKEY) === 0) keys.push(k);
      }
      keys.forEach(function (k) {
        var p = k.slice(FKEY.length);
        if (p.indexOf('data/read/') !== 0) return;   /* الأجزاء الكبيرة بس */
        var v = localStorage.getItem(k);
        if (v == null) return;
        mem[p] = v;
        freed += v.length + k.length;
        try { localStorage.removeItem(k); moved++; } catch (e) {}
      });
    } catch (e) {}
    return { moved: moved, freed: freed };
  }

  /* بينضّف النسخ المنزّلة اللي بقت زي اللي جوه الـAPK — بيفضّي مكان من غير ما يخسّر حاجة */
  function cleanup() {
    var freed = 0, removed = 0;
    var base = W.__UPD_BASELINE || {};
    function sameAsBaked(path, hash) {
      return !!(base[path] && hash && base[path] === hash);
    }
    /* localStorage */
    try {
      var keys = [];
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && k.indexOf(FKEY) === 0) keys.push(k);
      }
      keys.forEach(function (k) {
        var path = k.slice(FKEY.length);
        var h = null;
        try { h = localStorage.getItem(HKEY + path); } catch (e) {}
        if (sameAsBaked(path, h)) {
          var v = localStorage.getItem(k) || '';
          freed += v.length;
          try { localStorage.removeItem(k); removed++; } catch (e) {}
        }
      });
    } catch (e) {}
    /* IndexedDB */
    var jobs = [];
    for (var path2 in mem) {
      var h2 = null;
      try { h2 = localStorage.getItem(HKEY + path2); } catch (e) {}
      if (sameAsBaked(path2, h2)) {
        freed += (mem[path2] || '').length;
        delete mem[path2];
        removed++;
        jobs.push(idbDel(path2));
      }
    }
    return Promise.all(jobs).then(function () { return { removed: removed, freed: freed }; });
  }
  /* تطهير البصمات اليتيمة: بصمة موجودة ومحتوى مش موجود = التطبيق يفتكره معاه وهو مش معاه.
     بنشيل البصمة عشان ينزّله تاني في أول تحديث. */
  function reconcile() {
    var dropped = 0;
    return openDB().then(function (d) {
      return new Promise(function (res) {
        try {
          var tx = d.transaction(ST, 'readonly');
          var rq = tx.objectStore(ST).getAllKeys();
          rq.onsuccess = function () {
            var have = {};
            (rq.result || []).forEach(function (k) { have[k] = 1; });
            var paths = [];
            try {
              for (var i = 0; i < localStorage.length; i++) {
                var k2 = localStorage.key(i);
                if (k2 && k2.indexOf(HKEY) === 0) paths.push(k2.slice(HKEY.length));
              }
            } catch (e) {}
            var base = W.__UPD_BASELINE || {};
            paths.forEach(function (p) {
              if (have[p]) return;
              var ls = null;
              try { ls = localStorage.getItem(FKEY + p); } catch (e) {}
              if (ls) return;
              var h = null;
              try { h = localStorage.getItem(HKEY + p); } catch (e) {}
              if (!h || base[p] === h) return;
              try { localStorage.removeItem(HKEY + p); dropped++; } catch (e) {}
            });
            res(dropped);
          };
          rq.onerror = function () { res(0); };
        } catch (e) { res(0); }
      });
    }).catch(function () { return 0; });
  }

  /* «فضّي المساحة»: بيشيل الملفات اللي نزّلتها من التحديث (بترجع تاني في التحديث الجاي).
     بصمات الملفات اللي زي الـAPK بالظبط بنسيبها — عشان ما ينزّلهاش تاني من غير داعي. */
  function clearAll() {
    var n = 0, paths = {};
    var base = W.__UPD_BASELINE || {};
    try {
      var keys = [];
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && k.indexOf(FKEY) === 0) keys.push(k);
      }
      keys.forEach(function (k) {
        paths[k.slice(FKEY.length)] = 1;
        try { localStorage.removeItem(k); n++; } catch (e) {}
      });
    } catch (e) {}
    for (var p in mem) { paths[p] = 1; delete mem[p]; }
    /* البصمات: امسح بس اللي مش زي الـAPK، عشان ينزّلها تاني لما يحتاجها */
    for (var p2 in paths) {
      try {
        var h = localStorage.getItem(HKEY + p2);
        if (h && base[p2] !== h) localStorage.removeItem(HKEY + p2);
      } catch (e) {}
    }
    return openDB().then(function (d) {
      /* اقرا مفاتيح المخزن الأول عشان نمشي ورا بصماتها كمان */
      return new Promise(function (res) {
        try {
          var tx = d.transaction(ST, 'readonly');
          var rq = tx.objectStore(ST).getAllKeys();
          rq.onsuccess = function () {
            var ks = rq.result || [];
            ks.forEach(function (p3) {
              try {
                var h3 = localStorage.getItem(HKEY + p3);
                if (h3 && base[p3] !== h3) localStorage.removeItem(HKEY + p3);
              } catch (e) {}
            });
            res(ks.length);
          };
          rq.onerror = function () { res(0); };
        } catch (e) { res(0); }
      }).then(function (idbCount) {
        n += idbCount;
        return new Promise(function (res) {
          try {
            var tx = d.transaction([ST, 'img'], 'readwrite');
            tx.objectStore(ST).clear();
            try { tx.objectStore('img').clear(); } catch (e) {}
            tx.oncomplete = function () { res(n); };
            tx.onerror = function () { res(n); };
          } catch (e) { res(n); }
        });
      });
    }).catch(function () { return n; });
  }

  function idbDel(path) {
    return openDB().then(function (d) {
      return new Promise(function (res) {
        try {
          var tx = d.transaction(ST, 'readwrite');
          tx.objectStore(ST).delete(path);
          tx.oncomplete = function () { res(1); };
          tx.onerror = function () { res(0); };
        } catch (e) { res(0); }
      });
    }).catch(function () { return 0; });
  }

  function boot() {
    var mig = migrate();
    idbAll().then(function (all) {
      idbOK = true;
      for (var p in all) mem[p] = all[p];
      /* احفظ اللي اتزرع من localStorage في IDB */
      var jobs = [];
      for (var q in mem) if (!(q in all)) jobs.push(idbPut(q, mem[q]));
      return Promise.all(jobs);
    }).catch(function () { idbOK = false; }).then(function () {
      ready = true;
      flushHeld();
      W.__UPD_FIX_STATE = { idb: idbOK, migrated: mig.moved, freedChars: mig.freed, files: Object.keys(mem).length };
    });
  }

  /* ---------- اعتراض تحميل أجزاء القراءة: نستخدم نسخة IDB بدل اللي في الـAPK ---------- */
  var origAppend = Node.prototype.appendChild;
  function relPath(src) {
    var u = String(src || '').split('?')[0];
    var i = u.indexOf('/data/');
    if (i >= 0) return u.slice(i + 1);
    return '';
  }
  Node.prototype.appendChild = function (el) {
    try {
      if (el && el.tagName === 'SCRIPT' && el.src) {
        var p = relPath(el.src);
        if (p) {
          if (mem[p] != null) { return appendInline(this, mem[p], el.onload); }
          if (!ready) { held.push({ parent: this, el: el, path: p }); return el; }
        }
      }
    } catch (e) {}
    return origAppend.call(this, el);
  };
  function appendInline(parent, text, cb) {
    var s = document.createElement('script');
    s.textContent = text;
    s.async = true;
    var r = origAppend.call(parent, s);
    if (cb) setTimeout(function () { try { cb(); } catch (e) {} }, 0);
    return r;
  }
  function flushHeld() {
    var list = held; held = [];
    list.forEach(function (h) {
      var p = h.path || relPath(h.el.src);
      if (p && mem[p] != null) { try { appendInline(h.parent, mem[p], h.el.onload); } catch (e) {} }
      else { try { origAppend.call(h.parent, h.el); } catch (e) {} }
    });
  }

  /* ---------- تنزيل بيدعم IDB، وإعادة محاولة، ورسائل صادقة ---------- */
  function sha(buf) {
    if (!(W.crypto && W.crypto.subtle)) return Promise.resolve('');
    return W.crypto.subtle.digest('SHA-256', buf).then(function (h) {
      return Array.prototype.map.call(new Uint8Array(h), function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
    });
  }
  function fget(u, ms) {
    var ctl = null, t = null, opt = { cache: 'no-store' };
    try { if (W.AbortController) { ctl = new W.AbortController(); opt.signal = ctl.signal; } } catch (e) {}
    var pr = fetch(u, opt);
    if (!ctl) return pr;
    return new Promise(function (res, rej) {
      t = setTimeout(function () { try { ctl.abort(); } catch (e) {} rej(new Error('timeout')); }, ms || 40000);
      pr.then(function (v) { clearTimeout(t); res(v); }, function (e) { clearTimeout(t); rej(e); });
    });
  }
  function store(path, text) {
    var big = (path.indexOf('data/read/') === 0) || text.length > 200000;
    if (big && idbOK) {
      mem[path] = text;
      return idbPut(path, text).then(function () { return 'idb'; }, function () { return 'fail'; });
    }
    try { localStorage.setItem(FKEY + path, text); return 'ls'; } catch (e) {
      if (idbOK) { mem[path] = text; return idbPut(path, text).then(function () { return 'idb'; }, function () { return 'fail'; }); }
      return 'fail';
    }
  }
  var IMGEXT = /\.(png|jpe?g|webp|gif|svg|avif)$/i;
  function isImg(p) { return IMGEXT.test(String(p || '')); }
  function putImg(path, blob) {
    return new Promise(function (res) {
      var r = W.indexedDB && W.indexedDB.open('noor_upd', 1);
      if (!r) { res(false); return; }
      r.onupgradeneeded = function () { try { r.result.createObjectStore('img'); } catch (e) {} };
      r.onsuccess = function () {
        try {
          var t = r.result.transaction('img', 'readwrite');
          t.objectStore('img').put(blob, path);
          t.oncomplete = function () { res(true); };
          t.onerror = function () { res(false); };
          t.onabort = function () { res(false); };
        } catch (e) { res(false); }
      };
      r.onerror = function () { res(false); };
    });
  }
  function imgMime(p) {
    var m = String(p).toLowerCase().match(/\.([a-z0-9]+)$/);
    var x = m ? m[1] : '';
    return { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp',
             gif: 'image/gif', svg: 'image/svg+xml', avif: 'image/avif' }[x] || 'application/octet-stream';
  }

  function get(path) {
    if (mem[path] != null) return mem[path];
    try { return localStorage.getItem(FKEY + path); } catch (e) { return null; }
  }

  function download(list, onProg, budget) {
    var i = 0, ok = 0, failed = [], bytesDone = 0;
    var total = list.reduce(function (s, f) { return s + (f.bytes || 0); }, 0);
    var cap = budget || 0;
    function step() {
      if (i >= list.length) return Promise.resolve({ ok: ok, failed: failed, bytes: bytesDone, left: 0 });
      var f = list[i];
      if (cap && bytesDone > 0 && bytesDone + (f.bytes || 0) > cap) {
        return Promise.resolve({ ok: ok, failed: failed, bytes: bytesDone, left: list.length - i });
      }
      i++;
      var tries = 0;
      function attempt() {
        var u = f.url || ((W.NOOR_UPD_REPO || '') + f.path);
        return fget(u, 60000).then(function (r) {
          if (!r.ok) throw new Error('http' + r.status);
          return r.arrayBuffer();
        }).then(function (buf) {
          if (!buf.byteLength) throw new Error('empty');
          return sha(buf).then(function (h) {
            if (f.sha256 && h && h !== f.sha256) throw new Error('sha');
            if (isImg(f.path)) {
              return putImg(f.path, new W.Blob([buf], { type: imgMime(f.path) })).then(function (okImg) {
                if (!okImg) throw new Error('space');
                try { localStorage.setItem(HKEY + f.path, f.sha256 || h || ''); } catch (e) {}
                ok++; bytesDone += (f.bytes || buf.byteLength);
                if (onProg) onProg({ done: i, total: list.length, ok: ok, bytes: bytesDone, allBytes: total, path: f.path });
                return step();
              });
            }
            var text = new TextDecoder('utf-8').decode(buf);
            return store(f.path, text).then(function (where) {
              if (where === 'fail') throw new Error('space');
              try { localStorage.setItem(HKEY + f.path, f.sha256 || h || ''); } catch (e) {}
              ok++; bytesDone += (f.bytes || buf.byteLength);
              if (onProg) onProg({ done: i, total: list.length, ok: ok, bytes: bytesDone, allBytes: total, path: f.path });
              return step();
            });
          });
        }).catch(function (e) {
          if (tries++ < 2) return attempt();
          failed.push({ path: f.path, why: e.message });
          if (onProg) onProg({ done: i, total: list.length, ok: ok, bytes: bytesDone, allBytes: total, path: f.path, err: e.message });
          return step();
        });
      }
      return attempt();
    }
    return step();
  }

  /* ---------- شاشة التحديث: زرار حقيقي + عدّاد ---------- */
  function ui() {
    var host = null;
    var blocks = document.querySelectorAll('.upd');
    for (var i = 0; i < blocks.length; i++) {
      var b = blocks[i];
      if (b.__nf) { host = b; continue; }
      if (b.querySelector && b.querySelector('[data-nupd]')) { b.__nf = 1; continue; }
      if ((b.textContent || '').indexOf('تحديث الواجهة') >= 0) {
        b.__nf = 1; host = b;
        try {
          var dead = b.querySelectorAll('.exp');
          for (var d = 0; d < dead.length; d++) {
            if ((dead[d].textContent || '').indexOf('جوه التطبيق بس') >= 0) dead[d].textContent = 'تحديث المحتوى بينزل لوحده من فوق. تحديث التطبيق نفسه بينزل ملف صغير، وتثبته إنت.';
          }
        } catch (e) {}
        var btn = document.createElement('button');
        btn.className = 'btn';
        btn.textContent = 'تحميل التحديث';
        btn.style.cssText = 'margin-top:8px;background:#c9a227;color:#1d2b2a;border:0;border-radius:10px;padding:10px 16px;font:bold 15px system-ui,Tahoma,sans-serif';
        var st = document.createElement('div');
        st.className = 'exp';
        st.setAttribute('dir', 'rtl');
        st.style.cssText = 'margin-top:6px;min-height:20px';
        st.textContent = '';
        btn.onclick = function () { run(function (t) { st.textContent = t; }); };
        b.appendChild(btn); b.appendChild(st);
      }
    }
  }
  function paint(s) {
    STATUS.text = s;
    var blocks = document.querySelectorAll('.upd');
    for (var i = 0; i < blocks.length; i++) {
      var st = blocks[i].querySelector('.__nst');
      if (st) st.textContent = s;
    }
  }
  function watch() {
    try {
      ui();
      var v = document.getElementById('view');
      if (!v || v.__nfobs) return;
      v.__nfobs = 1;
      var t = null;
      var mo = new MutationObserver(function () {
        if (t) return;
        t = setTimeout(function () { t = null; ui(); }, 250);
      });
      mo.observe(v, { childList: true, subtree: true });
    } catch (e) {}
  }

  /* ---------- التشغيل ---------- */
  function run(onStatus) {
    var say = function (t) { if (onStatus) onStatus(t); paint(t); };
    var cleaned = false;
    var U = W.NoorUpd;
    if (!U) { say('التحديث مش متاح في النسخة دي.'); return Promise.resolve({ error: 'no updater' }); }
    say('بيدوّر على التحديث…');
    return U.check().then(function (r) {
      try {
        if (r.manUrl) fetch(r.manUrl, { cache: 'no-store' }).then(function (x) { return x.json(); }).then(function (man) {
          if (man && man.parts && man.parts.length) localStorage.setItem('upd.parts', JSON.stringify(man.parts));
        }).catch(function () {});
      } catch (e) {}
      if (!r.changed.length) { say('إنت على أحدث نسخة — مفيش جديد.'); return { updated: 0 }; }
      var order = r.changed.slice().sort(function (a, b) { return (a.bytes || 0) - (b.bytes || 0); });
      var BUDGET = 1572864;
      say('فيه ' + ar(order.length) + ' ملف · ' + mb(r.bytes) + ' — بيبدأ التنزيل…');
      return download(order, function (p) {
        var frac = p.allBytes ? Math.round(100 * p.bytes / p.allBytes) : 0;
        if (p.err) { say('بينزّل ' + ar(p.done) + ' من ' + ar(p.total) + ' — وقف عند ملف، بيكمّل…'); return; }
        say('بينزّل ' + ar(p.done) + ' من ' + ar(p.total) + ' · ' + mb(p.bytes) + ' من ' + mb(p.allBytes) + ' (' + ar(frac) + '٪)');
      }, BUDGET).then(function (res) {
        if (res.failed.length) {
          var why = res.failed[0].why;
          if (why === 'space' && !cleaned) {
            cleaned = true;
            say('مساحة التخزين في التطبيق امتلت — بنشيل النسخ القديمة…');
            return cleanup().then(function (c) {
              say(c.removed
                ? ('شيلنا ' + ar(c.removed) + ' نسخة قديمة من جوه التطبيق. دوس «كمّل التنزيل» وهنكمّل من حيث وقفنا.')
                : 'مساحة التخزين في التطبيق امتلت ومفيش نسخ قديمة أشيلها. دوس «فضّي المساحة» في شاشة التحديث، وبعدها دوس «تحميل التحديث» تاني.');
              res.left = res.left || 1;
              return res;
            });
          }
          var msg = why === 'space'
            ? ('مساحة التخزين في التطبيق امتلت. نزّلنا ' + ar(res.ok) + ' ملف. اقفل وافتح التطبيق، وهنفضّي المكان ونكمّل.')
            : (why === 'empty' || why === 'http404')
              ? ('نزّلنا ' + ar(res.ok) + ' ملف، و' + ar(res.failed.length) + ' ملف مش موجود على السيرفر. هندّيهم في الموجة الجاية.')
              : ('اللي نزل نزل، والباقي هيكمل لما تحاول تاني.');
          say(msg);
          res.left = res.failed.length;   /* عشان الزرار يقول «كمّل التنزيل» */
          try { localStorage.setItem('upd.pending', JSON.stringify(res.failed.slice(0, 40))); } catch (e) {}
          return res;
        }
        if (res.left > 0) {
          say('خلص ' + ar(res.ok) + ' ملف · ' + mb(res.bytes) + '. فاضل ' + ar(res.left) + ' ملف — دوس «كمّل التنزيل».');
          return res;
        }
        say('تم — ' + ar(res.ok) + ' ملف · ' + mb(res.bytes) + '. اقفل التطبيق وافتحه عشان التغييرات تظهر.');
        try { localStorage.setItem('upd.pending', ''); } catch (e) {}
        return res;
      });
    }).catch(function (e) {
      say('مفيش نت، جرّب تاني بعد شوية. التطبيق شغّال باللي معاه.');
      return { error: (e && e.message) || 'net' };
    });
  }

  W.NoorUpd2 = { clearAll: clearAll, reconcile: reconcile, run: run, state: function () { return { idb: idbOK, files: Object.keys(mem).length, status: STATUS.text }; }, download: download };

  /* منع النسخة القديمة من الكتابة في localStorage للملفات الكبيرة */
  try {
    var U0 = W.NoorUpd;
    if (U0 && U0.download) {
      U0.download = function (list, onProg) {
        return download(list, onProg && function (p) { onProg(p.done, p.total); });
      };
    }
    if (U0 && U0.run) U0.run = run;
  } catch (e) {}

  try { setTimeout(function () { reconcile(); }, 1500); } catch (e) {}
  boot();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watch);
  else watch();
  setTimeout(watch, 1500);
  setTimeout(watch, 4000);
})();
