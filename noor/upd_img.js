/* تحديث الصور من غير APK.
   - بيخزّن الصور المنزّلة في IndexedDB (مش localStorage: الصور بايتات).
   - عند الإقلاع بيبدّل أي <img> وأي background-image في CSS بملف الصورة المنزّل.
   - بيشتغل كإضافة فوق NoorUpd، فملف الأبديتر نفسه ما بيتغيّرش.
   كل صورة بتتحقق ببصمتها قبل التخزين. */
(function () {
  'use strict';
  var W = window;
  if (W.__UPD_IMG__) return;
  W.__UPD_IMG__ = 1;

  var DB = 'noor_upd', STORE = 'img';
  var EXT = /\.(png|jpe?g|webp|gif|svg|avif)$/i;
  var urls = {};        /* path → objectURL */
  var ready = false;

  function isImg(path) { return EXT.test(String(path || '')); }

  function open() {
    return new Promise(function (res, rej) {
      var r = W.indexedDB && W.indexedDB.open(DB, 1);
      if (!r) { rej(new Error('no-idb')); return; }
      r.onupgradeneeded = function () { try { r.result.createObjectStore(STORE); } catch (e) {} };
      r.onsuccess = function () { res(r.result); };
      r.onerror = function () { rej(r.error || new Error('idb')); };
    });
  }

  function put(db, path, blob) {
    return new Promise(function (res) {
      var t = db.transaction(STORE, 'readwrite');
      t.objectStore(STORE).put(blob, path);
      t.oncomplete = function () { res(true); };
      t.onerror = function () { res(false); };
    });
  }

  function all(db) {
    return new Promise(function (res) {
      var out = {};
      var t = db.transaction(STORE, 'readonly');
      var cur = t.objectStore(STORE).openCursor();
      cur.onsuccess = function (e) {
        var c = e.target.result;
        if (c) { out[c.key] = c.value; c.continue(); } else res(out);
      };
      cur.onerror = function () { res(out); };
    });
  }

  /* ---------- تطبيق الصور على الصفحة ---------- */
  function rewriteDom() {
    var n = 0;
    try {
      var imgs = document.querySelectorAll('img');
      for (var i = 0; i < imgs.length; i++) {
        var el = imgs[i];
        var raw = el.getAttribute('data-nh-src') || el.getAttribute('src') || '';
        var p = clean(raw);
        if (p && urls[p] && el.src !== urls[p]) {
          if (!el.getAttribute('data-nh-src')) el.setAttribute('data-nh-src', raw);
          el.src = urls[p];
          n++;
        }
      }
      var all2 = document.querySelectorAll('[style*="url("]');
      for (var k = 0; k < all2.length; k++) {
        var s = all2[k].getAttribute('style') || '';
        var m = s.match(/url\((['"]?)([^)'"]+)\1\)/);
        if (!m) continue;
        var pp = clean(m[2]);
        if (pp && urls[pp]) {
          all2[k].setAttribute('style', s.replace(m[0], 'url("' + urls[pp] + '")'));
          n++;
        }
      }
    } catch (e) {}
    return n;
  }

  function rewriteCss() {
    var n = 0;
    try {
      var sheets = document.styleSheets;
      for (var i = 0; i < sheets.length; i++) {
        var rules;
        try { rules = sheets[i].cssRules; } catch (e) { continue; }
        if (!rules) continue;
        for (var j = 0; j < rules.length; j++) {
          var st = rules[j].style;
          if (!st) continue;
          ['backgroundImage', 'background', 'listStyleImage', 'borderImage'].forEach(function (prop) {
            var v = st[prop];
            if (!v || v.indexOf('url(') < 0) return;
            var m = v.match(/url\((['"]?)([^)'"]+)\1\)/);
            if (!m) return;
            var p = clean(m[2]);
            if (p && urls[p]) {
              try { st[prop] = v.replace(m[0], 'url("' + urls[p] + '")'); n++; } catch (e) {}
            }
          });
        }
      }
    } catch (e) {}
    return n;
  }

  function clean(u) {
    u = String(u || '');
    if (u.indexOf('blob:') === 0 || u.indexOf('data:') === 0) return '';
    u = u.replace(/^\.\//, '');
    var q = u.indexOf('?'); if (q >= 0) u = u.slice(0, q);
    var base = location.pathname.replace(/[^/]*$/, '');
    if (u.indexOf(base) === 0) u = u.slice(base.length);
    return u;
  }

  function apply() {
    var a = rewriteDom(), b = rewriteCss();
    W.__UPD_IMG_APPLIED = a + b;
    return a + b;
  }

  function loadAll() {
    return open().then(function (db) {
      return all(db).then(function (map) {
        Object.keys(map).forEach(function (p) {
          try { urls[p] = W.URL.createObjectURL(map[p]); } catch (e) {}
        });
        ready = true;
        apply();
        return Object.keys(urls).length;
      });
    }).catch(function () { return 0; });
  }

  /* ---------- تنزيل الصور ---------- */
  function sha(buf) {
    if (!(W.crypto && W.crypto.subtle)) return Promise.resolve('');
    return W.crypto.subtle.digest('SHA-256', buf).then(function (h) {
      return Array.prototype.map.call(new Uint8Array(h), function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
    });
  }

  function downloadImgs(list, db, onProg) {
    var i = 0, ok = 0, failed = [];
    function step() {
      if (i >= list.length) return Promise.resolve({ ok: ok, failed: failed });
      var f = list[i++];
      return fetch(f.url, { cache: 'no-store' }).then(function (r) {
        if (!r.ok) throw new Error('' + r.status);
        return r.arrayBuffer();
      }).then(function (buf) {
        return sha(buf).then(function (h) {
          if (f.sha256 && h && h !== f.sha256) throw new Error('بصمة مختلفة');
          var blob = new W.Blob([buf], { type: mime(f.path) });
          return put(db, f.path, blob).then(function (stored) {
            if (!stored) { failed.push(f.path + ' (تخزين)'); return step(); }
            ok++;
            try { if (urls[f.path]) W.URL.revokeObjectURL(urls[f.path]); urls[f.path] = W.URL.createObjectURL(blob); } catch (e) {}
            if (onProg) onProg(i, list.length);
            return step();
          });
        });
      }).catch(function (e) {
        failed.push(f.path + ' — ' + (e && e.message ? e.message : 'خطأ'));
        return step();
      });
    }
    return step();
  }

  function mime(p) {
    var m = String(p).toLowerCase().match(/\.([a-z0-9]+)$/);
    var x = m ? m[1] : '';
    return { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp',
             gif: 'image/gif', svg: 'image/svg+xml', avif: 'image/avif' }[x] || 'application/octet-stream';
  }

  /* ---------- توصيل بالإبديتر ---------- */
  function hook() {
    var U = W.NoorUpd;
    if (!U || U.__IMG_HOOKED__) return false;
    U.__IMG_HOOKED__ = 1;
    var origDownload = U.download;

    U.download = function (list, onProg) {
      var imgs = [], rest = [];
      (list || []).forEach(function (f) { (isImg(f.path) ? imgs : rest).push(f); });
      var pRest = origDownload ? origDownload(rest, onProg) : Promise.resolve({ ok: 0, failed: [] });
      if (!imgs.length) return pRest;
      return open().then(function (db) {
        return Promise.all([pRest, downloadImgs(imgs, db, onProg)]);
      }).then(function (r) {
        var a = r[0] || { ok: 0, failed: [] }, b = r[1] || { ok: 0, failed: [] };
        apply();
        return { ok: (a.ok || 0) + (b.ok || 0), failed: (a.failed || []).concat(b.failed || []), imgs: b.ok || 0 };
      });
    };

    U.images = { apply: apply, count: function () { return Object.keys(urls).length; }, ready: function () { return ready; } };
    return true;
  }

  var tries = 0;
  var iv = setInterval(function () {
    tries++;
    hook();
    if (tries > 40) clearInterval(iv);
  }, 400);

  loadAll();
  W.addEventListener('load', function () { setTimeout(apply, 1500); setTimeout(apply, 4000); });
  setTimeout(apply, 3000);
})();
