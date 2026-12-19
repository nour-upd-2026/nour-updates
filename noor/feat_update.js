/* تحديث المحتوى والواجهة من الريبو — بالزرار بس، مفيش تحديث تلقائي.
   بيقرا manifest.json، بيقارن النسخة، بيعرض الحجم، بينزّل الفرق، بيتحقق من SHA-256،
   ولو النت قطع بيكمّل من حيث وقف (بيحفظ الأجزاء في IndexedDB). */
(function () {
  'use strict';
  var W = window;
  if (W.__NOOR_UPDATE__) return;
  W.__NOOR_UPDATE__ = 1;

  function repo() { return W.NOOR_UPD_REPO || 'https://raw.githubusercontent.com/ibrahimkobra/noor-iman-updates/main/'; }
  function manifestUrl() { return repo() + (W.NOOR_UPD_MANIFEST || 'docs/v2/manifest.json'); }
  var KEY_VER = 'upd.version';

  function el(h) { var d = document.createElement('div'); d.innerHTML = String(h).trim(); return d.firstChild; }
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ar(n) { try { return Number(n).toLocaleString('ar-EG'); } catch (e) { return String(n); } }
  function mb(b) { return (b / 1048576).toFixed(2) + ' ميجا'; }
  function curVer() { try { return parseInt(localStorage.getItem(KEY_VER) || '0', 10) || 0; } catch (e) { return 0; } }
  function setVer(v) { try { localStorage.setItem(KEY_VER, String(v)); } catch (e) {} }

  /* ===== IndexedDB لأجزاء التنزيل ===== */
  function idb() {
    return new Promise(function (res, rej) {
      var r = indexedDB.open('noor-upd', 1);
      r.onupgradeneeded = function () { r.result.createObjectStore('chunks'); };
      r.onsuccess = function () { res(r.result); };
      r.onerror = function () { rej(r.error); };
    });
  }
  function chunkPut(key, buf) {
    return withTimeout(chunkPutRaw(key, buf), 1200, true);
  }
  function chunkPutRaw(key, buf) {
    return idb().then(function (db) {
      return new Promise(function (res, rej) {
        var t = db.transaction('chunks', 'readwrite');
        t.objectStore('chunks').put(buf, key);
        t.oncomplete = function () { res(true); };
        t.onerror = function () { rej(t.error); };
      });
    });
  }
  function withTimeout(pr, ms, fallback) {
    return new Promise(function (res) {
      var done = false;
      var t = setTimeout(function () { if (!done) { done = true; res(fallback); } }, ms);
      pr.then(function (v) { if (!done) { done = true; clearTimeout(t); res(v); } },
              function () { if (!done) { done = true; clearTimeout(t); res(fallback); } });
    });
  }
  function chunkGet(key) {
    return withTimeout(chunkGetRaw(key), 1200, null);
  }
  function chunkGetRaw(key) {
    return idb().then(function (db) {
      return new Promise(function (res, rej) {
        var t = db.transaction('chunks', 'readonly');
        var q = t.objectStore('chunks').get(key);
        q.onsuccess = function () { res(q.result || null); };
        q.onerror = function () { rej(q.error); };
      });
    });
  }
  function chunkClear() {
    return withTimeout(chunkClearRaw(), 1200, true);
  }
  function chunkClearRaw() {
    return idb().then(function (db) {
      return new Promise(function (res) {
        var t = db.transaction('chunks', 'readwrite');
        t.objectStore('chunks').clear();
        t.oncomplete = function () { res(true); };
      });
    }).catch(function () {});
  }

  /* ===== SHA-256 ===== */
  function sha256(buf) {
    if (!(W.crypto && W.crypto.subtle)) return Promise.resolve('');
    return W.crypto.subtle.digest('SHA-256', buf).then(function (h) {
      return Array.prototype.map.call(new Uint8Array(h), function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
    });
  }

  /* ===== فك ZIP (stored + deflate) ===== */
  function unzip(buf) {
    var u8 = new Uint8Array(buf), dv = new DataView(buf);
    var eocd = -1;
    for (var i = u8.length - 22; i >= 0 && i > u8.length - 66000; i--) {
      if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
    }
    if (eocd < 0) throw new Error('ملف مضغوط غير صالح');
    var count = dv.getUint16(eocd + 10, true);
    var off = dv.getUint32(eocd + 16, true);
    var out = [];
    for (var n = 0; n < count; n++) {
      if (dv.getUint32(off, true) !== 0x02014b50) break;
      var method = dv.getUint16(off + 10, true);
      var csize = dv.getUint32(off + 20, true);
      var usize = dv.getUint32(off + 24, true);
      var nlen = dv.getUint16(off + 28, true);
      var elen = dv.getUint16(off + 30, true);
      var clen = dv.getUint16(off + 32, true);
      var lho = dv.getUint32(off + 42, true);
      var name = '';
      for (var k = 0; k < nlen; k++) name += String.fromCharCode(dv.getUint8(off + 46 + k));
      out.push({ name: name, method: method, csize: csize, usize: usize, lho: lho });
      off += 46 + nlen + elen + clen;
    }
    return out;
  }
  function extract(buf, entry) {
    var dv = new DataView(buf);
    var lho = entry.lho;
    var nlen = dv.getUint16(lho + 26, true);
    var elen = dv.getUint16(lho + 28, true);
    var start = lho + 30 + nlen + elen;
    var data = new Uint8Array(buf, start, entry.csize);
    if (entry.method === 0) return Promise.resolve(data);
    if (typeof DecompressionStream === 'undefined') return Promise.reject(new Error('الجهاز مش بيدعم فك الضغط'));
    var ds = new DecompressionStream('deflate-raw');
    var stream = new Blob([data]).stream().pipeThrough(ds);
    return new Response(stream).arrayBuffer().then(function (ab) { return new Uint8Array(ab); });
  }

  /* ===== تنزيل بيكمّل من حيث وقف ===== */
  function download(url, key, onProg) {
    return chunkGet(key).then(function (saved) {
      var parts = saved || [];
      var have = 0;
      var ps = parts.map(function (p) { return p.byteLength ? Promise.resolve(p) : Promise.resolve(null); });
      return Promise.all(ps).then(function (arr) {
        arr.forEach(function (p) { if (p) have += p.byteLength; });
        function step() {
          var headers = {};
          if (have > 0) headers['Range'] = 'bytes=' + have + '-';
          return fetch(url, { headers: headers, cache: 'no-store' }).then(function (r) {
            if (!r.ok && r.status !== 206) throw new Error('فشل التنزيل (' + r.status + ')');
            var total = parseInt(r.headers.get('content-length') || '0', 10) + (r.status === 206 ? have : 0);
            if (r.status !== 206 && have > 0) { parts = []; have = 0; }
            if (!r.body || !r.body.getReader) {
              return r.arrayBuffer().then(function (ab) {
                parts.push(new Uint8Array(ab));
                have += ab.byteLength;
                return { parts: parts, have: have, total: total };
              });
            }
            var reader = r.body.getReader();
            function pump() {
              return reader.read().then(function (res) {
                if (res.done) return { parts: parts, have: have, total: total };
                parts.push(res.value);
                have += res.value.byteLength;
                if (onProg) onProg(have, total);
                if (parts.length % 8 === 0) chunkPut(key, parts).catch(function () {});
                return pump();
              });
            }
            return pump();
          }).then(function (res) {
            return chunkPut(key, res.parts).then(function () { return res; });
          }).catch(function (err) {
            return chunkPut(key, parts).then(function () { throw err; });
          });
        }
        return step();
      });
    });
  }

  function assemble(parts) {
    var len = 0;
    parts.forEach(function (p) { len += p.byteLength; });
    var out = new Uint8Array(len), o = 0;
    parts.forEach(function (p) { out.set(p, o); o += p.byteLength; });
    return out.buffer;
  }

  /* ===== تطبيق الحزمة ===== */
  function applyPack(buf, kind) {
    var entries = unzip(buf);
    var chain = Promise.resolve(0);
    var applied = 0;
    entries.forEach(function (e) {
      if (e.name.slice(-1) === '/') return;
      chain = chain.then(function () {
        return extract(buf, e).then(function (bytes) {
          var text = new TextDecoder('utf-8').decode(bytes);
          if (/\.css$/i.test(e.name)) {
            localStorage.setItem('upd.css', text);
            applied++;
          } else if (/\.json$/i.test(e.name)) {
            var key = 'upd.data.' + e.name.replace(/[^a-zA-Z0-9._-]/g, '_');
            try { localStorage.setItem(key, text); applied++; } catch (err) { /* المساحة امتلت */ }
          } else if (/\.js$/i.test(e.name)) {
            var jk = 'upd.js.' + e.name.replace(/[^a-zA-Z0-9._-]/g, '_');
            if (text.length > 400000) {
              return chunkPut('file:' + jk, text).then(function (ok) {
                if (ok) { applied++; return; }
                try { localStorage.setItem(jk, text); applied++; } catch (err) {}
              });
            }
            try { localStorage.setItem(jk, text); applied++; } catch (err) {}
          }
        });
      });
    });
    return chain.then(function () { return applied; });
  }

  /* ===== تطبيق اللي اتحفظ عند الإقلاع ===== */
  function bootApply() {
    try {
      var css = localStorage.getItem('upd.css');
      if (css) {
        var st = document.getElementById('upd-style') || document.createElement('style');
        st.id = 'upd-style';
        st.textContent = css;
        document.head.appendChild(st);
      }
    } catch (e) {}
    /* ملفات كبيرة اتخزنت في IndexedDB — بتتنفّذ عند الإقلاع */
    try {
      idb().then(function (db) {
        var t = db.transaction('chunks', 'readonly');
        var store = t.objectStore('chunks');
        var q = store.getAllKeys();
        q.onsuccess = function () {
          var keys = (q.result || []).filter(function (k) {
            return typeof k === 'string' && k.indexOf('file:') === 0;
          }).sort();
          keys.forEach(function (k) {
            var g = store.get(k);
            g.onsuccess = function () {
              var code = g.result;
              if (!code) return;
              try {
                var sc2 = document.createElement('script');
                sc2.textContent = code;
                document.head.appendChild(sc2);
                W.__UPD_APPLIED = (W.__UPD_APPLIED || 0) + 1;
              } catch (e) {}
            };
          });
        };
      }, function () {});
    } catch (e) {}

    /* ملفات المحتوى اللي نزلت بالزرار — بتتنفّذ عند الإقلاع بالترتيب */
    try {
      var keys = [];
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && k.indexOf('upd.js.') === 0) keys.push(k);
      }
      keys.sort();
      keys.forEach(function (k) {
        var code = localStorage.getItem(k);
        if (!code) return;
        try {
          var sc = document.createElement('script');
          sc.textContent = code;
          document.head.appendChild(sc);
          W.__UPD_APPLIED = (W.__UPD_APPLIED || 0) + 1;
        } catch (e) {}
      });
    } catch (e) {}
  }
  bootApply();

  /* ===== الشاشة ===== */
  function screen(title, build) {
    var ov = el('<div class="ftov"></div>');
    var bar = el('<div class="ftbar"><button class="ftback">\u2039</button><div class="fttitle">' + esc(title) + '</div><button class="ftx">\u00D7</button></div>');
    var body = el('<div class="ftbody"></div>');
    ov.appendChild(bar); ov.appendChild(body);
    document.body.appendChild(ov);
    bar.querySelector('.ftback').onclick = function () { if (ov.parentNode) ov.parentNode.removeChild(ov); };
    bar.querySelector('.ftx').onclick = function () { if (ov.parentNode) ov.parentNode.removeChild(ov); };
    build(body);
    return ov;
  }

  function main() {
    screen('التحديث', function (v) {
      var status = el('<div class="ftcard"></div>');
      var log = el('<div class="fthint"></div>');
      var box = el('<div class="ftrows"></div>');
      v.appendChild(el('<div class="fthint">التحديث بينزل بس لما تدوس بنفسك. مفيش تنزيل تلقائي.</div>'));
      v.appendChild(status); v.appendChild(box); v.appendChild(log);

      function say(t) { log.textContent = t; }
      function showStatus(man) {
        status.innerHTML = '';
        var cur = curVer();
        status.appendChild(el('<div class="ftrowt">النسخة عندك: ' + ar(cur) + (man ? ' · الجديدة: ' + ar(man.version) : '') + '</div>'));
        if (man && man.notes) status.appendChild(el('<div class="fthint">' + esc(man.notes) + '</div>'));
        if (man) {
          status.appendChild(el('<div class="fthint">حجم تحديث المحتوى: ' + mb(man.texts_size || man.size || 0) + ' · حجم تحديث الواجهة: ' + mb(man.ui_size || 0) + '</div>'));
        }
      }
      showStatus(null);

      var bCheck = el('<button class="ftbtn">اتأكد من التحديث</button>');
      box.appendChild(bCheck);
      var bTexts = el('<button class="ftbtn">تحديث المحتوى</button>');
      var bUi = el('<button class="ftbtn">تحديث الواجهة</button>');
      box.appendChild(bTexts); box.appendChild(bUi);

      var man = null;
      bCheck.onclick = function () {
        say('بندوّر على تحديث…');
        var ctl = ('AbortController' in W) ? new AbortController() : null;
        var to = setTimeout(function () { if (ctl) ctl.abort(); }, 20000);
        fetch(manifestUrl() + '?t=' + Date.now(), { cache: 'no-store', signal: ctl ? ctl.signal : undefined })
          .then(function (r) { if (!r.ok) throw new Error('الريبو مش متاح (' + r.status + ')'); return r.json(); })
          .then(function (j) {
            clearTimeout(to);
            if (j && (j.app !== 'noor-iman' || j.format !== 'noor-v2')) {
              man = null; showStatus(null);
              say('الملف اللي في الريبو مش بتاع النسخة دي — مش هنركّب حاجة مش متطابقة.');
              return;
            }
            man = j; showStatus(man);
            say(man.version > curVer() ? 'فيه تحديث جديد. اضغط زرار المحتوى أو الواجهة.' : 'انت على آخر إصدار.');
          })
          .catch(function (e) { clearTimeout(to); say('مفيش نت أو الريبو مش متاح: ' + e.message); });
      };

      function run(kind) {
        if (!man) { say('دوس «اتأكد من التحديث» الأول.'); return; }
        var p2 = (kind === 'texts' ? man.texts_url : man.ui_url) || '';
        var mbase = manifestUrl().replace(/[^/]*$/, '');
        var url = /^https?:/i.test(p2) ? p2 : (mbase + p2.replace(/^\.?\//, ''));
        var want = (kind === 'texts' ? (man.texts_sha256 || man.sha256) : man.ui_sha256);
        var size = kind === 'texts' ? (man.texts_size || man.size) : man.ui_size;
        var key = 'upd.chunks.' + kind + '.' + man.version;
        say('بننزّل ' + mb(size || 0) + '…');
        download(url, key, function (h, t) { say('نزّل ' + mb(h) + (t ? ' من ' + mb(t) : '') + '…'); })
          .then(function (res) {
            var buf = assemble(res.parts);
            say('بنتحقق من الملف…');
            return sha256(buf).then(function (h) {
              if (want && h && h !== want) throw new Error('الملف تالف (SHA-256 مش مطابق)');
              say('بنركّب…');
              return applyPack(buf, kind).then(function (n) {
                return chunkClear().then(function () {
                  if (kind === 'texts') setVer(man.version);
                  say('تم ✓ (' + ar(n) + ' ملف). اقفل التطبيق وافتحه عشان التحديث يظهر.');
                  showStatus(man);
                });
              });
            });
          })
          .catch(function (e) { say('وقف التنزيل: ' + e.message + ' — دوس تاني وهيكمّل من حيث وقف.'); });
      }
      bTexts.onclick = function () { run('texts'); };
      bUi.onclick = function () { run('ui'); };
    });
  }

  if (!W.__FT_FEATURES) W.__FT_FEATURES = [];
  W.__FT_FEATURES.push({ key: 'update', title: 'التحديث', sub: 'محتوى وواجهة · بالزرار', run: main });
  W.__NOOR_UPD = { manifest: function () { return fetch(manifestUrl() + '?t=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.json(); }); }, apply: applyPack };
})();
