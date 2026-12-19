/* نسخة احتياطية ونقل: كل بيانات مميزات التطبيق في كود واحد، واستعادتها في أي وقت — أوفلاين بالكامل.
   التخزين: feat.backup (آخر نسخة اتاخدت) */
(function () {
  'use strict';
  var W = window;
  if (W.__NOOR_BACKUP__) return;
  W.__NOOR_BACKUP__ = 1;

  function el(h) { var d = document.createElement('div'); d.innerHTML = String(h).trim(); return d.firstChild; }
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ar(n) { try { return Number(n).toLocaleString('ar-EG'); } catch (e) { return String(n); } }
  function jget(k, d) { try { var v = W.localStorage.getItem(k); return (v === null || v === undefined) ? d : JSON.parse(v); } catch (e) { return d; } }
  function jset(k, v) { try { W.localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  var KEY = 'feat.backup';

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

  /* ---------- ترميز بلا مكتبات ---------- */
  var B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  function utf8(s) {
    var o = [], i, c;
    for (i = 0; i < s.length; i++) {
      c = s.charCodeAt(i);
      if (c < 128) o.push(c);
      else if (c < 2048) o.push(192 | (c >> 6), 128 | (c & 63));
      else o.push(224 | (c >> 12), 128 | ((c >> 6) & 63), 128 | (c & 63));
    }
    return o;
  }
  function fromUtf8(b) {
    var s = '', i = 0;
    while (i < b.length) {
      var x = b[i++];
      if (x < 128) s += String.fromCharCode(x);
      else if (x < 224) s += String.fromCharCode(((x & 31) << 6) | (b[i++] & 63));
      else s += String.fromCharCode(((x & 15) << 12) | ((b[i++] & 63) << 6) | (b[i++] & 63));
    }
    return s;
  }
  function b64e(b) {
    var s = '', i, n;
    for (i = 0; i + 2 < b.length; i += 3) {
      n = (b[i] << 16) | (b[i + 1] << 8) | b[i + 2];
      s += B64[(n >> 18) & 63] + B64[(n >> 12) & 63] + B64[(n >> 6) & 63] + B64[n & 63];
    }
    if (i < b.length) {
      var rest = b.length - i, m = (b[i] << 16) | ((rest > 1 ? b[i + 1] : 0) << 8);
      s += B64[(m >> 18) & 63] + B64[(m >> 12) & 63] + (rest > 1 ? B64[(m >> 6) & 63] : '=') + '=';
    }
    return s;
  }
  function b64d(str) {
    var o = [], buf = 0, bits = 0, i, c;
    for (i = 0; i < str.length; i++) {
      c = B64.indexOf(str.charAt(i));
      if (c < 0) continue;
      buf = (buf << 6) | c; bits += 6;
      if (bits >= 8) { bits -= 8; o.push((buf >> bits) & 255); }
    }
    return o;
  }
  function hash(s) {
    var h = 2166136261, i;
    for (i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = (h * 16777619) >>> 0; }
    return ('0000000' + h.toString(16)).slice(-8);
  }

  function featKeys() {
    var out = [], i, k;
    try {
      for (i = 0; i < W.localStorage.length; i++) {
        k = W.localStorage.key(i);
        if (k && k.indexOf('feat.') === 0) out.push(k);
      }
    } catch (e) {}
    out.sort();
    return out;
  }
  function collect() {
    var ks = featKeys(), o = {}, i;
    for (i = 0; i < ks.length; i++) o[ks[i]] = W.localStorage.getItem(ks[i]);
    return { v: 1, at: Date.now(), keys: o };
  }
  function encode(obj) {
    var j = JSON.stringify(obj);
    return 'NIMBK1.' + hash(j) + '.' + b64e(utf8(j));
  }
  function decode(txt) {
    var p = String(txt || '').replace(/\s+/g, '').split('.');
    if (p.length !== 3 || p[0] !== 'NIMBK1') return null;
    var j;
    try { j = fromUtf8(b64d(p[2])); } catch (e) { return null; }
    if (hash(j) !== p[1]) return null;
    try { return JSON.parse(j); } catch (e) { return null; }
  }
  function sizeOf(s) { return Math.round((String(s).length * 2) / 1024 * 10) / 10; }

  function main() {
    screen('نسخة احتياطية', function (v) {
      v.innerHTML = '';
      var ks = featKeys(), total = 0, i;
      for (i = 0; i < ks.length; i++) total += String(W.localStorage.getItem(ks[i]) || '').length;
      var last = jget(KEY, null);

      v.appendChild(el('<div class="ftpill">' + ar(ks.length) + ' مفتاح محفوظ · ' + ar(sizeOf(total)) + ' كيلوبايت</div>'));
      v.appendChild(el('<div class="fthint">كل إعداداتك وتقدمك في مميزات التطبيق بتتحفظ في كود واحد. خُده واحفظه في واتساب أو في ملف، ولو غيّرت الموبايل رجّعه في ثانية.</div>'));
      if (last && last.at) v.appendChild(el('<div class="ftsec">آخر نسخة: ' + esc(new Date(last.at).toLocaleDateString('ar-EG')) + '</div>'));

      var b1 = el('<button class="ftbtn">اعمل نسخة دلوقتي</button>');
      b1.onclick = function () { makeScreen(); };
      v.appendChild(b1);

      var b2 = el('<button class="ftbtn ghost">استعادة من كود</button>');
      b2.onclick = function () { restoreScreen(); };
      v.appendChild(b2);

      if (ks.length) {
        v.appendChild(el('<div class="ftsec">المفاتيح اللي هتتنقل</div>'));
        for (i = 0; i < ks.length && i < 40; i++) {
          v.appendChild(el('<div class="ftrow"><span class="t">' + esc(ks[i].replace('feat.', '')) + '</span><span class="c">' + ar(sizeOf(W.localStorage.getItem(ks[i]))) + ' ك.ب</span></div>'));
        }
      } else {
        v.appendChild(el('<div class="fthint">لسه مفيش مميزات محفوظة. استخدم مميزات التطبيق الأول وبعدين اعمل نسخة.</div>'));
      }
    });
  }

  function makeScreen() {
    screen('اعمل نسخة', function (v) {
      v.innerHTML = '';
      var code = encode(collect());
      jset(KEY, { at: Date.now(), len: code.length });
      v.appendChild(el('<div class="ftpill">الكود جاهز · ' + ar(Math.round(code.length / 1024 * 10) / 10) + ' كيلوبايت</div>'));
      var ta = el('<textarea class="ftin" style="width:100%;height:140px;direction:ltr;font-size:11px" readonly></textarea>');
      ta.value = code;
      v.appendChild(ta);
      v.appendChild(el('<div class="fthint">الكود اتحدد لوحده — دوس عليه مطوّل واختار «نسخ»، أو دوس الزرار تحت. لو الكود طويل، ابعته لنفسك على واتساب كرسالة.</div>'));
      var b = el('<button class="ftbtn">حدد الكود كله</button>');
      b.onclick = function () { try { ta.focus(); ta.select(); } catch (e) {} };
      v.appendChild(b);
      var back = el('<button class="ftbtn ghost">رجوع</button>');
      back.onclick = function () { rerun(main); };
      v.appendChild(back);
    });
  }

  function restoreScreen() {
    screen('استعادة من كود', function (v) {
      v.innerHTML = '';
      var ta = el('<textarea class="ftin" style="width:100%;height:140px;direction:ltr;font-size:11px" placeholder="الصق الكود هنا"></textarea>');
      v.appendChild(ta);
      var out = el('<div class="fthint"></div>');
      var b = el('<button class="ftbtn">رجّع البيانات</button>');
      b.onclick = function () {
        var obj = decode(ta.value);
        if (!obj || !obj.keys) { out.textContent = 'الكود مش سليم أو ناقص. اتأكد إنك ناسخه كله.'; return; }
        var n = 0, k;
        for (k in obj.keys) {
          if (!obj.keys.hasOwnProperty(k)) continue;
          if (k.indexOf('feat.') !== 0) continue;
          try { W.localStorage.setItem(k, obj.keys[k]); n++; } catch (e) {}
        }
        out.textContent = 'تم — رجّعت ' + ar(n) + ' مفتاح. اقفل وافتح التطبيق عشان كل حاجة تظهر.';
      };
      v.appendChild(b);
      v.appendChild(out);
      var back = el('<button class="ftbtn ghost">رجوع</button>');
      back.onclick = function () { rerun(main); };
      v.appendChild(back);
    });
  }

  var registered = 0;
  function reg() {
    if (registered) return true;
    var arr = W.__FT_FEATURES;
    if (!arr) return false;
    arr.push({ key: 'backup', title: 'نسخة احتياطية', sub: 'تقدمك في كود واحد ينتقل معاك', run: main });
    registered = 1;
    return true;
  }
  if (!reg()) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', reg);
    var tries = 0, t = setInterval(function () { if (reg() || ++tries > 200) clearInterval(t); }, 50);
  }
})();
