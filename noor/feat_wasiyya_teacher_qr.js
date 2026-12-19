/* نور الإيمان — حزمة الوصية والكتّاب والتحدي (feat_wasiyya_teacher_qr.js)
   ملف مستقل: ما بيعدلش feat.js ولا app.js ولا أي ملف موجود.
   بيضيف ثلاث مميزات على window.__FT_FEATURES بعد ما feat.js يجهّز:
     1) wasiyya     — الوصية الشرعية: نص ونسبة (والدليل من محتوى التطبيق).
     2) teachermode — وضع الكتّاب/المعلم: متابعة مجموعة طلاب.
     3) qrchallenge — تحدي بكود أو QR بين اتنين أو مجموعة.
   ES5، مفيش نت، مفيش مكتبات خارجية. التخزين كله تحت feat.wasiyya / feat.teacher / feat.qrchallenge. */
(function () {
  'use strict';
  var W = (typeof window !== 'undefined') ? window : (typeof global !== 'undefined' ? global : this);
  if (W.__WST__) return;
  W.__WST__ = 1;

  /* ================= ٠) أدوات عامة ================= */
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ar(n) { try { return Number(n).toLocaleString('ar-EG'); } catch (e) { return String(n); } }
  function el(h) { var d = document.createElement('div'); d.innerHTML = String(h).trim(); return d.firstChild; }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function todayStr() { var d = new Date(); return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
  function nowStr() { var d = new Date(); return todayStr() + ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes()); }
  function uid(p) { return (p || 'x') + Date.now().toString(36) + Math.floor(Math.random() * 46656).toString(36); }
  function lsGet(k, d) { try { var v = W.localStorage.getItem(k); return (v === null || v === undefined) ? d : JSON.parse(v); } catch (e) { return d; } }
  function lsSet(k, v) { try { W.localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function toAsciiDigits(s) {
    return String(s === undefined || s === null ? '' : s)
      .replace(/[\u0660-\u0669]/g, function (c) { return String(c.charCodeAt(0) - 0x0660); })
      .replace(/[\u06F0-\u06F9]/g, function (c) { return String(c.charCodeAt(0) - 0x06F0); });
  }
  function clampNum(v, lo, hi, def) { var n = parseFloat(toAsciiDigits(v)); if (isNaN(n)) return def; return Math.max(lo, Math.min(hi, n)); }
  function arDigits(s) { return String(s === undefined || s === null ? '' : s).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.charAt(+d); }); }
  function money(n) { try { return ar(Math.round(n)); } catch (e) { return String(Math.round(n)); } }
  function utf8Bytes(str) {
    var out = [], i, c;
    for (i = 0; i < str.length; i++) {
      c = str.charCodeAt(i);
      if (c < 0x80) out.push(c);
      else if (c < 0x800) { out.push(0xC0 | (c >> 6), 0x80 | (c & 63)); }
      else if (c >= 0xD800 && c <= 0xDBFF && i + 1 < str.length) {
        var c2 = str.charCodeAt(i + 1);
        var cp = 0x10000 + ((c - 0xD800) << 10) + (c2 - 0xDC00);
        out.push(0xF0 | (cp >> 18), 0x80 | ((cp >> 12) & 63), 0x80 | ((cp >> 6) & 63), 0x80 | (cp & 63));
        i++;
      } else { out.push(0xE0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63)); }
    }
    return out;
  }

  /* ================= ١) QR — مُولّد (نسخة ٣، تصحيح M، وضع البايت) =================
     النسخة ٣ = ٢٩×٢٩، ٤٤ كود داتا + ٢٦ تصحيح، بلوك واحد.
     ده يغطي ٤٢ حرف ASCII — كفاية لكود التحدي (حوالي ٢٤ حرف). */
  var QSIZE = 29, QDATA = 44, QEC = 26, QVER = 3;

  var EXP = [], LOG = [];
  (function () {
    var x = 1, i;
    for (i = 0; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 0x100) x ^= 0x11d; }
    for (i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
  })();
  function gmul(a, b) { if (a === 0 || b === 0) return 0; return EXP[LOG[a] + LOG[b]]; }
  function rsGenPoly(deg) {
    var g = [1], i, j, k;
    for (i = 0; i < deg; i++) {
      var ng = [];
      for (k = 0; k < g.length + 1; k++) ng[k] = 0;
      for (j = 0; j < g.length; j++) { ng[j] ^= g[j]; ng[j + 1] ^= gmul(g[j], EXP[i]); }
      g = ng;
    }
    return g;
  }
  var GEN = rsGenPoly(QEC);
  function rsRemainder(data, ecLen) {
    var res = [], i, j;
    for (i = 0; i < ecLen; i++) res[i] = 0;
    for (i = 0; i < data.length; i++) {
      var f = data[i] ^ res[0];
      res.shift(); res.push(0);
      if (f) for (j = 0; j < ecLen; j++) res[j] ^= gmul(GEN[j + 1], f);
    }
    return res;
  }
  function bchFormat(data5) {
    var d = data5 << 10, g = 0x537, i;
    for (i = 14; i >= 10; i--) if ((d >> i) & 1) d ^= g << (i - 10);
    return (((data5 << 10) | d) ^ 0x5412) & 0x7FFF;
  }
  function maskBit(m, r, c) {
    switch (m) {
      case 0: return (r + c) % 2 === 0;
      case 1: return r % 2 === 0;
      case 2: return c % 3 === 0;
      case 3: return (r + c) % 3 === 0;
      case 4: return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
      case 5: return ((r * c) % 2 + (r * c) % 3) === 0;
      case 6: return (((r * c) % 2 + (r * c) % 3) % 2) === 0;
      default: return (((r + c) % 2 + (r * c) % 3) % 2) === 0;
    }
  }
  function emptyGrid(v) {
    var g = [], r, c;
    for (r = 0; r < QSIZE; r++) { g[r] = []; for (c = 0; c < QSIZE; c++) g[r][c] = v; }
    return g;
  }
  /* خريطة الوحدات الوظيفية (فايندر/تايمنج/ألاينمنت/فورمات/دارك) */
  function funcMap() {
    var f = emptyGrid(0), r, c;
    function mark(r0, c0, h, w) { for (var rr = r0; rr < r0 + h; rr++) for (var cc = c0; cc < c0 + w; cc++) if (rr >= 0 && cc >= 0 && rr < QSIZE && cc < QSIZE) f[rr][cc] = 1; }
    mark(0, 0, 9, 9); mark(0, QSIZE - 8, 9, 8); mark(QSIZE - 8, 0, 8, 9);   /* فايندر + سيبريتور */
    for (r = 0; r < QSIZE; r++) { f[r][6] = 1; f[6][r] = 1; }                /* تايمنج */
    mark(20, 20, 5, 5);                                                     /* ألاينمنت (٢٢،٢٢) */
    f[4 * QVER + 9][8] = 1;                                                 /* الوحدة الغامقة */
    for (r = 0; r <= 8; r++) { f[8][r] = 1; f[r][8] = 1; }                   /* فورمات ١ */
    for (c = QSIZE - 8; c < QSIZE; c++) { f[8][c] = 1; f[c][8] = 1; }        /* فورمات ٢ */
    return f;
  }
  var FMAP = funcMap();

  function qrMatrix(text) {
    var bytes = utf8Bytes(String(text));
    if (bytes.length > QDATA - 2) return null;
    var bits = [], i, j;
    function push(val, len) { for (var k = len - 1; k >= 0; k--) bits.push((val >> k) & 1); }
    push(4, 4); push(bytes.length, 8);
    for (i = 0; i < bytes.length; i++) push(bytes[i], 8);
    var cap = QDATA * 8;
    var term = Math.min(4, cap - bits.length);
    for (i = 0; i < term; i++) bits.push(0);
    while (bits.length % 8) bits.push(0);
    var cw = [];
    for (i = 0; i < bits.length; i += 8) { var b = 0; for (j = 0; j < 8; j++) b = (b << 1) | bits[i + j]; cw.push(b); }
    var padBytes = [0xEC, 0x11], pi = 0;
    while (cw.length < QDATA) { cw.push(padBytes[pi++ % 2]); }
    var ec = rsRemainder(cw, QEC);
    var all = cw.concat(ec);

    var m = emptyGrid(0), r, c;
    /* الفايندرات */
    function finder(r0, c0) {
      for (r = -1; r <= 7; r++) for (c = -1; c <= 7; c++) {
        var rr = r0 + r, cc = c0 + c;
        if (rr < 0 || cc < 0 || rr >= QSIZE || cc >= QSIZE) continue;
        var dark = ((r >= 0 && r <= 6) && (c === 0 || c === 6)) || ((c >= 0 && c <= 6) && (r === 0 || r === 6)) || (r >= 2 && r <= 4 && c >= 2 && c <= 4);
        m[rr][cc] = dark ? 1 : 0;
      }
    }
    finder(0, 0); finder(0, QSIZE - 7); finder(QSIZE - 7, 0);
    for (i = 8; i < QSIZE - 8; i++) { m[6][i] = (i % 2 === 0) ? 1 : 0; m[i][6] = (i % 2 === 0) ? 1 : 0; }
    for (r = -2; r <= 2; r++) for (c = -2; c <= 2; c++) {
      var d2 = (Math.abs(r) === 2 || Math.abs(c) === 2 || (r === 0 && c === 0));
      m[22 + r][22 + c] = d2 ? 1 : 0;
    }
    m[4 * QVER + 9][8] = 1;

    /* توزيع الداتا (زيج زاج) */
    var bitIdx = 0, totalBits = all.length * 8;
    function nextBit() { if (bitIdx >= totalBits) return 0; var bytev = all[bitIdx >> 3]; var b = (bytev >> (7 - (bitIdx & 7))) & 1; bitIdx++; return b; }
    var up = true, col;
    for (col = QSIZE - 1; col > 0; col -= 2) {
      if (col === 6) col--;
      for (var k = 0; k < QSIZE; k++) {
        r = up ? (QSIZE - 1 - k) : k;
        for (var s = 0; s < 2; s++) {
          c = col - s;
          if (FMAP[r][c]) continue;
          m[r][c] = nextBit();
        }
      }
      up = !up;
    }

    /* اختيار أفضل قناع */
    var best = 0, bestScore = Infinity, mask, mm;
    for (mask = 0; mask < 8; mask++) {
      mm = emptyGrid(0);
      for (r = 0; r < QSIZE; r++) for (c = 0; c < QSIZE; c++) {
        mm[r][c] = FMAP[r][c] ? m[r][c] : (m[r][c] ^ (maskBit(mask, r, c) ? 1 : 0));
      }
      putFormat(mm, mask);
      var sc = penalty(mm);
      if (sc < bestScore) { bestScore = sc; best = mask; }
    }
    mm = emptyGrid(0);
    for (r = 0; r < QSIZE; r++) for (c = 0; c < QSIZE; c++) {
      mm[r][c] = FMAP[r][c] ? m[r][c] : (m[r][c] ^ (maskBit(best, r, c) ? 1 : 0));
    }
    putFormat(mm, best);
    return mm;
  }
  function putFormat(m, mask) {
    var f = bchFormat(mask);   /* M = 00 */
    function gb(i) { return (f >> i) & 1; }
    var i;
    for (i = 0; i <= 5; i++) m[i][8] = gb(i);
    m[7][8] = gb(6);
    m[8][8] = gb(7);
    m[8][7] = gb(8);
    for (i = 9; i < 15; i++) m[8][14 - i] = gb(i);
    for (i = 0; i < 8; i++) m[8][QSIZE - 1 - i] = gb(i);
    for (i = 8; i < 15; i++) m[QSIZE - 15 + i][8] = gb(i);
    m[QSIZE - 8][8] = 1;
  }
  function penalty(m) {
    var s = 0, r, c, i, run, last;
    /* قاعدة ١: سلاسل ٥+ */
    for (r = 0; r < QSIZE; r++) {
      run = 1; last = m[r][0];
      for (c = 1; c < QSIZE; c++) { if (m[r][c] === last) { run++; if (run === 5) s += 3; else if (run > 5) s += 1; } else { last = m[r][c]; run = 1; } }
    }
    for (c = 0; c < QSIZE; c++) {
      run = 1; last = m[0][c];
      for (r = 1; r < QSIZE; r++) { if (m[r][c] === last) { run++; if (run === 5) s += 3; else if (run > 5) s += 1; } else { last = m[r][c]; run = 1; } }
    }
    /* قاعدة ٢: مربعات ٢×٢ */
    for (r = 0; r < QSIZE - 1; r++) for (c = 0; c < QSIZE - 1; c++) {
      var v = m[r][c];
      if (v === m[r][c + 1] && v === m[r + 1][c] && v === m[r + 1][c + 1]) s += 3;
    }
    /* قاعدة ٣: أنماط شبيهة بالفايندر */
    var pat1 = [1, 0, 1, 1, 1, 0, 1, 0, 0, 0, 0], pat2 = [0, 0, 0, 0, 1, 0, 1, 1, 1, 0, 1];
    function matchAt(get, start) {
      var ok1 = true, ok2 = true;
      for (var k = 0; k < 11; k++) { var v = get(start + k); if (v !== pat1[k]) ok1 = false; if (v !== pat2[k]) ok2 = false; }
      return (ok1 || ok2) ? 40 : 0;
    }
    for (r = 0; r < QSIZE; r++) for (c = 0; c <= QSIZE - 11; c++) s += matchAt(function (k) { return m[r][k]; }, c);
    for (c = 0; c < QSIZE; c++) for (r = 0; r <= QSIZE - 11; r++) s += matchAt(function (k) { return m[k][c]; }, r);
    /* قاعدة ٤: نسبة السواد */
    var dark = 0;
    for (r = 0; r < QSIZE; r++) for (c = 0; c < QSIZE; c++) dark += m[r][c];
    var pct = dark * 100 / (QSIZE * QSIZE);
    s += Math.floor(Math.abs(pct - 50) / 5) * 10;
    return s;
  }

  /* ---------- فك الكود من إطار رمادي ---------- */
  function otsu(gray, n) {
    var hist = [], i;
    for (i = 0; i < 256; i++) hist[i] = 0;
    for (i = 0; i < n; i++) hist[gray[i]]++;
    var sum = 0;
    for (i = 0; i < 256; i++) sum += i * hist[i];
    var sumB = 0, wB = 0, best = 0, thr = 127;
    for (i = 0; i < 256; i++) {
      wB += hist[i];
      if (!wB) continue;
      var wF = n - wB;
      if (!wF) break;
      sumB += i * hist[i];
      var mB = sumB / wB, mF = (sum - sumB) / wF;
      var between = wB * wF * (mB - mF) * (mB - mF);
      if (between > best) { best = between; thr = i; }
    }
    return thr;
  }
  function runsFrom(bin, w, h, x, y, dx, dy, maxRuns) {
    var out = [], cx = x, cy = y, cur = bin[cy * w + cx], n = 0;
    while (cx >= 0 && cy >= 0 && cx < w && cy < h && out.length < maxRuns) {
      var v = bin[cy * w + cx];
      if (v === cur) n++;
      else { out.push([cur, n]); cur = v; n = 1; }
      cx += dx; cy += dy;
    }
    out.push([cur, n]);
    return out;
  }
  function checkFinder(bin, w, h, x, y) {
    /* المركز غامق؛ نجمع ١:١:٣:١:١ في الاتجاهين */
    var up = runsFrom(bin, w, h, x, y, 0, -1, 3);
    var dn = runsFrom(bin, w, h, x, y, 0, 1, 3);
    if (up.length < 3 || dn.length < 3) return null;
    if (up[0][0] !== 1 || dn[0][0] !== 1) return null;
    if (up[1][0] !== 0 || dn[1][0] !== 0) return null;
    if (up[2][0] !== 1 || dn[2][0] !== 1) return null;
    var vert = [up[2][1], up[1][1], up[0][1] + dn[0][1] - 1, dn[1][1], dn[2][1]];
    var lf = runsFrom(bin, w, h, x, y, -1, 0, 3);
    var rt = runsFrom(bin, w, h, x, y, 1, 0, 3);
    if (lf.length < 3 || rt.length < 3) return null;
    if (lf[0][0] !== 1 || rt[0][0] !== 1 || lf[1][0] !== 0 || rt[1][0] !== 0 || lf[2][0] !== 1 || rt[2][0] !== 1) return null;
    var horz = [lf[2][1], lf[1][1], lf[0][1] + rt[0][1] - 1, rt[1][1], rt[2][1]];
    function ok(r) {
      var tot = r[0] + r[1] + r[2] + r[3] + r[4];
      var unit = tot / 7;
      if (unit < 1) return null;
      var tol = unit * 0.7;
      if (Math.abs(r[0] - unit) > tol) return null;
      if (Math.abs(r[1] - unit) > tol) return null;
      if (Math.abs(r[2] - 3 * unit) > 3 * tol) return null;
      if (Math.abs(r[3] - unit) > tol) return null;
      if (Math.abs(r[4] - unit) > tol) return null;
      return unit;
    }
    var uv = ok(vert), uh = ok(horz);
    if (!uv || !uh) return null;
    return { unit: (uv + uh) / 2 };
  }
  function findFinders(bin, w, h) {
    var cands = [], y, x, i;
    for (y = 0; y < h; y++) {
      var runs = [], start = 0, cur = bin[y * w];
      for (x = 1; x <= w; x++) {
        var v = (x < w) ? bin[y * w + x] : -1;
        if (v !== cur) { runs.push([cur, x - start, start]); cur = v; start = x; }
      }
      for (i = 0; i + 4 < runs.length; i++) {
        if (runs[i][0] !== 1 || runs[i + 4][0] !== 1) continue;
        var a = runs[i][1], b = runs[i + 1][1], c = runs[i + 2][1], d = runs[i + 3][1], e = runs[i + 4][1];
        var unit = (a + b + c + d + e) / 7;
        if (unit < 1.2) continue;
        var tol = unit * 0.8;
        if (Math.abs(a - unit) > tol || Math.abs(b - unit) > tol) continue;
        if (Math.abs(c - 3 * unit) > 3 * tol) continue;
        if (Math.abs(d - unit) > tol || Math.abs(e - unit) > tol) continue;
        var cx = runs[i][2] + (a + b + c + d + e) / 2;
        var chk = checkFinder(bin, w, h, Math.round(cx), y);
        if (!chk) continue;
        cands.push({ x: cx, y: y, unit: chk.unit });
      }
    }
    /* تجميع المتقاربين */
    var groups = [];
    for (i = 0; i < cands.length; i++) {
      var cd = cands[i], hit = null;
      for (var g = 0; g < groups.length; g++) {
        var G = groups[g];
        if (Math.abs(G.x / G.n - cd.x) < cd.unit * 3 && Math.abs(G.y / G.n - cd.y) < cd.unit * 3) { hit = G; break; }
      }
      if (hit) { hit.x += cd.x; hit.y += cd.y; hit.n++; hit.unit = (hit.unit * (hit.n - 1) + cd.unit) / hit.n; }
      else groups.push({ x: cd.x, y: cd.y, n: 1, unit: cd.unit });
    }
    var out = [];
    for (i = 0; i < groups.length; i++) if (groups[i].n >= 1) out.push({ x: groups[i].x / groups[i].n, y: groups[i].y / groups[i].n, unit: groups[i].unit, hits: groups[i].n });
    return out;
  }
  function dist(a, b) { var dx = a.x - b.x, dy = a.y - b.y; return Math.sqrt(dx * dx + dy * dy); }
  function qrDecodeGray(gray, w, h) {
    var thr = otsu(gray, w * h), bin = [], i;
    for (i = 0; i < w * h; i++) bin[i] = gray[i] <= thr ? 1 : 0;
    var f = findFinders(bin, w, h);
    if (f.length < 3) return null;
    f.sort(function (a, b) { return b.hits - a.hits; });
    /* اختيار التلاتة اللي بيعملوا مثلث قائم متساوي الساقين بنفس حجم الوحدة */
    var trio = null, bestScore = 1e9, cand = f.slice(0, Math.min(f.length, 12));
    for (var i1 = 0; i1 < cand.length; i1++) for (var j1 = i1 + 1; j1 < cand.length; j1++) for (var k1 = j1 + 1; k1 < cand.length; k1++) {
      var A1 = cand[i1], B1 = cand[j1], C1 = cand[k1];
      var sides = [dist(A1, B1), dist(A1, C1), dist(B1, C1)];
      sides.sort(function (x, y) { return x - y; });
      if (sides[0] < 2) continue;
      var hyp = sides[2] / sides[0];
      if (hyp < 1.28 || hyp > 1.58) continue;
      var ratio = sides[1] / sides[0];
      var uAvg = (A1.unit + B1.unit + C1.unit) / 3;
      var uErr = (Math.abs(A1.unit - uAvg) + Math.abs(B1.unit - uAvg) + Math.abs(C1.unit - uAvg)) / uAvg;
      var score = Math.abs(ratio - 1) * 10 + uErr + Math.abs(hyp - 1.414) * 4;
      if (score < bestScore) { bestScore = score; trio = [A1, B1, C1]; }
    }
    if (!trio) return null;
    /* أطول ضلع هو الوتر؛ الرأس المقابل له = أعلى الشمال */
    var d01 = dist(trio[0], trio[1]), d02 = dist(trio[0], trio[2]), d12 = dist(trio[1], trio[2]);
    var tl, tr, bl;
    if (d12 >= d01 && d12 >= d02) { tl = trio[0]; tr = trio[1]; bl = trio[2]; }
    else if (d02 >= d01 && d02 >= d12) { tl = trio[1]; tr = trio[0]; bl = trio[2]; }
    else { tl = trio[2]; tr = trio[0]; bl = trio[1]; }
    /* ترتيب tr/bl: tr هو اللي فرقه الرأسي عن bl أصغر */
    if (Math.abs(tr.y - tl.y) > Math.abs(bl.y - tl.y)) { var tmp = tr; tr = bl; bl = tmp; }
    var grid = QSIZE;
    var span = (dist(tl, tr) + dist(tl, bl)) / 2;
    if (span < 40) return null;
    var unit = span / (grid - 7);
    if (unit < 1) return null;
    var n = grid - 7;
    var ex = { x: (tr.x - tl.x) / n, y: (tr.y - tl.y) / n };
    var ey = { x: (bl.x - tl.x) / n, y: (bl.y - tl.y) / n };
    var m = [], r, c;
    function sample(mc, mr) {
      var px = tl.x + ex.x * (mc - 3) + ey.x * (mr - 3);
      var py = tl.y + ex.y * (mc - 3) + ey.y * (mr - 3);
      var xi = Math.round(px), yi = Math.round(py);
      if (xi < 1 || yi < 1 || xi >= w - 1 || yi >= h - 1) return -1;
      var dark = 0, cnt = 0;
      for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) {
        cnt++; if (bin[(yi + dy) * w + (xi + dx)]) dark++;
      }
      return dark * 2 > cnt ? 1 : 0;
    }
    for (r = 0; r < grid; r++) { m[r] = []; for (c = 0; c < grid; c++) m[r][c] = sample(c, r); }
    /* قراءة الفورمات (نسخة ١) */
    var bits = [];
    function g(rr, cc) { return m[rr][cc] ? 1 : 0; }
    for (i = 0; i <= 5; i++) bits[i] = g(i, 8);
    bits[6] = g(7, 8); bits[7] = g(8, 8); bits[8] = g(8, 7);
    for (i = 9; i < 15; i++) bits[i] = g(8, 14 - i);
    var val = 0;
    for (i = 0; i < 15; i++) if (bits[i]) val |= (1 << i);
    var fmt = -1, mask = -1, ecc = -1, best = 99;
    for (var msk = 0; msk < 8; msk++) {
      for (var e2 = 0; e2 < 4; e2++) {
        var cand = bchFormat((e2 << 3) | msk);
        var diff = 0, x2 = cand ^ val;
        while (x2) { diff += x2 & 1; x2 >>= 1; }
        if (diff < best) { best = diff; fmt = cand; mask = msk; ecc = e2; }
      }
    }
    if (best > 3) return null;
    /* قراءة الداتا */
    var totalCodewords = QDATA + QEC;
    var dataBits = [], up = true, col;
    for (col = grid - 1; col > 0; col -= 2) {
      if (col === 6) col--;
      for (var k2 = 0; k2 < grid; k2++) {
        r = up ? (grid - 1 - k2) : k2;
        for (var s2 = 0; s2 < 2; s2++) {
          c = col - s2;
          if (FMAP[r][c]) continue;
          var bit = m[r][c];
          if (bit < 0) return null;
          dataBits.push(bit ^ (maskBit(mask, r, c) ? 1 : 0));
        }
      }
      up = !up;
    }
    var cws = [], bi;
    for (bi = 0; bi + 8 <= dataBits.length && cws.length < totalCodewords; bi += 8) {
      var bv = 0;
      for (var j2 = 0; j2 < 8; j2++) bv = (bv << 1) | dataBits[bi + j2];
      cws.push(bv);
    }
    if (cws.length < totalCodewords) return null;
    var data = cws.slice(0, QDATA);
    /* فك البتات: وضع (٤) + طول (٨) + بايتات */
    var dBits = [], dj, dk;
    for (dj = 0; dj < data.length; dj++) for (dk = 7; dk >= 0; dk--) dBits.push((data[dj] >> dk) & 1);
    var mode = 0;
    for (dj = 0; dj < 4; dj++) mode = (mode << 1) | dBits[dj];
    if (mode !== 4) return null;
    var len = 0;
    for (dj = 4; dj < 12; dj++) len = (len << 1) | dBits[dj];
    if (len > QDATA - 2 || 12 + len * 8 > dBits.length) return null;
    var bytes = [];
    for (dj = 0; dj < len; dj++) {
      var bytev2 = 0;
      for (dk = 0; dk < 8; dk++) bytev2 = (bytev2 << 1) | dBits[12 + dj * 8 + dk];
      bytes.push(bytev2);
    }
    var out = '', bi2 = 0;
    while (bi2 < bytes.length) {
      var b0 = bytes[bi2++];
      if (b0 < 0x80) out += String.fromCharCode(b0);
      else if ((b0 & 0xE0) === 0xC0 && bi2 < bytes.length) out += String.fromCharCode(((b0 & 0x1F) << 6) | (bytes[bi2++] & 63));
      else if ((b0 & 0xF0) === 0xE0 && bi2 + 1 < bytes.length) {
        out += String.fromCharCode(((b0 & 0x0F) << 12) | ((bytes[bi2] & 63) << 6) | (bytes[bi2 + 1] & 63)); bi2 += 2;
      } else if ((b0 & 0xF8) === 0xF0 && bi2 + 2 < bytes.length) {
        var cp2 = ((b0 & 7) << 18) | ((bytes[bi2] & 63) << 12) | ((bytes[bi2 + 1] & 63) << 6) | (bytes[bi2 + 2] & 63);
        cp2 -= 0x10000;
        out += String.fromCharCode(0xD800 + (cp2 >> 10), 0xDC00 + (cp2 & 1023));
        bi2 += 3;
      } else return null;
    }
    return out;
  }
  W.WSTQR = { encode: qrMatrix, decode: qrDecodeGray, size: QSIZE };
  if (typeof document === 'undefined') return;

  /* ================= ٢) إطار الشاشات ================= */
  var stack = [];
  function screen(title, build) {
    var ov = el('<div class="ftov"></div>');
    var bar = el('<div class="ftbar"><button class="ftback" aria-label="رجوع">\u2039</button><div class="fttitle">' + esc(title) + '</div><button class="ftx" aria-label="قفل">\u00D7</button></div>');
    var body = el('<div class="ftbody"></div>');
    ov.appendChild(bar); ov.appendChild(body);
    document.body.appendChild(ov);
    stack.push(ov);
    bar.querySelector('.ftback').onclick = function () { back(); };
    bar.querySelector('.ftx').onclick = function () { closeAll(); };
    try { build(body, ov); } catch (e) { body.appendChild(el('<div class="fthint">حصل خطأ في الشاشة: ' + esc(e.message) + '</div>')); }
    return ov;
  }
  function back() {
    var ov = stack.pop();
    if (!ov) return;
    try { if (ov.__cleanup) ov.__cleanup(); } catch (e) {}
    if (ov.parentNode) ov.parentNode.removeChild(ov);
  }
  function closeAll() { while (stack.length) back(); }
  function hint(t) { return el('<div class="fthint">' + t + '</div>'); }
  function note(t) { return el('<div class="ftsec">' + t + '</div>'); }
  function btn(label, cls, fn) {
    var b = el('<button class="ftbtn' + (cls ? ' ' + cls : '') + '">' + esc(label) + '</button>');
    b.onclick = fn;
    return b;
  }
  function inp(ph, val, type) {
    var i = el('<input type="' + (type || 'text') + '">');
    i.placeholder = ph || '';
    if (val !== undefined && val !== null) i.value = String(val);
    i.style.cssText = 'width:100%;box-sizing:border-box;padding:12px;border-radius:12px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.05);color:inherit;font:inherit;font-size:16px;margin:0 0 8px';
    return i;
  }
  function ta(ph, val, rows) {
    var t = el('<textarea rows="' + (rows || 5) + '"></textarea>');
    t.placeholder = ph || '';
    if (val !== undefined && val !== null) t.value = String(val);
    t.style.cssText = 'width:100%;box-sizing:border-box;padding:12px;border-radius:12px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.05);color:inherit;font:inherit;font-size:16px;line-height:1.8;margin:0 0 8px';
    return t;
  }
  function lab(t) { return el('<div class="ftsec" style="opacity:.95;font-size:14px;margin:6px 0 4px">' + esc(t) + '</div>'); }
  function pickRow(title, sub, fn) {
    var r = el('<div role="button" tabindex="0" class="ftrow"><span class="r">' + esc(title) + '</span><span class="c">' + esc(sub || '') + '</span></div>');
    r.onclick = fn;
    r.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } };
    return r;
  }
  function toast(host, msg, bad) {
    var t = el('<div style="position:fixed;left:50%;transform:translateX(-50%);bottom:26px;background:' + (bad ? '#7f1d1d' : '#065f46') + ';color:#fff;padding:10px 16px;border-radius:12px;font-size:14px;z-index:99999;max-width:90%;text-align:center">' + esc(msg) + '</div>');
    document.body.appendChild(t);
    setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 2200);
  }
  function copyText(txt, cb) {
    var done = false;
    function fb() {
      if (done) return;
      done = true;
      try {
        var t = document.createElement('textarea');
        t.value = txt; t.style.position = 'fixed'; t.style.opacity = '0';
        document.body.appendChild(t); t.select();
        var ok = false;
        try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
        document.body.removeChild(t);
        cb(ok);
      } catch (e) { cb(false); }
    }
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).then(function () { if (!done) { done = true; cb(true); } }, fb);
        return;
      }
    } catch (e) {}
    fb();
  }
  function shareText(txt, cb) {
    try {
      if (navigator.share) {
        navigator.share({ text: txt }).then(function () { cb(true); }, function () { cb(false); });
        return;
      }
    } catch (e) {}
    copyText(txt, cb);
  }

  /* ================= ٣) wasiyya — الوصية الشرعية ================= */
  var WK = 'feat.wasiyya.';
  function wasDoc() { return lsGet(WK + 'doc', null); }
  function wasSetDoc(d) { lsSet(WK + 'doc', d); }
  function wasList() { var a = lsGet(WK + 'list', []); return Array.isArray(a) ? a : []; }
  function wasSetList(a) { lsSet(WK + 'list', a); }
  function wasNewDoc() {
    return { id: uid('w'), name: '', estate: '', ratio: 33, text: '', wasi: '', wasiPhone: '', w1: '', w2: '', date: todayStr(), updated: nowStr() };
  }
  function wasAmount(d) {
    var e = parseFloat(toAsciiDigits(d.estate));
    var r = parseFloat(toAsciiDigits(d.ratio));
    if (isNaN(e) || isNaN(r) || e <= 0) return null;
    return e * r / 100;
  }
  function wasDocText(d) {
    var L = [];
    L.push('وصية');
    L.push('');
    L.push('أنا الموقّع أدناه: ' + (d.name || '______________'));
    L.push('');
    L.push('أوصي بعد وفاتي بما يلي:');
    L.push(d.text || '______________');
    L.push('');
    var amt = wasAmount(d);
    L.push('نسبة الوصية من التركة: ' + ar(Number(toAsciiDigits(d.ratio)) || 0) + '٪' + (amt === null ? '' : ' — وقيمتها التقديرية: ' + money(amt) + ' جنيه'));
    L.push('الوصي على التنفيذ: ' + (d.wasi || '______________') + (d.wasiPhone ? ' — ت: ' + toAsciiDigits(d.wasiPhone) : ''));
    L.push('الشهود: ١) ' + (d.w1 || '______________') + '   ٢) ' + (d.w2 || '______________'));
    L.push('التاريخ: ' + arDigits(d.date || todayStr()));
    L.push('');
    L.push('(مكتوبة بتطبيق نور الإيمان — نسخة محفوظة على الجهاز)');
    return L.join('\n');
  }

  function wasiyyaHome(v) {
    v.innerHTML = '';
    v.appendChild(hint('الوصية بتتنفّذ بعد الوفاة، وفي حدود ثلث التركة. كل اللي بتكتبه هنا بيتسجّل على الجهاز بس.'));
    var d = wasDoc();
    if (d && (d.name || d.text)) {
      var c = el('<div class="ftcard"></div>');
      c.appendChild(el('<div class="ftq">' + esc(d.name || 'وصية بدون اسم') + '</div>'));
      c.appendChild(el('<div class="fta">' + ar(d.ratio || 0) + '٪ من التركة' + (wasAmount(d) === null ? '' : ' — ' + money(wasAmount(d)) + ' جنيه') + '</div>'));
      c.appendChild(note('آخر تعديل: ' + esc(arDigits(d.updated || d.date || ''))));
      var b1 = btn('كمّل التعديل', '', function () { screen('الوصية', function (b2) { wasiyyaEdit(b2, d); }); });
      var b2 = btn('معاينة النص', 'ghost', function () { screen('معاينة الوصية', function (b3) { wasiyyaPreview(b3, d); }); });
      c.appendChild(b1); c.appendChild(b2);
      v.appendChild(c);
    } else {
      v.appendChild(hint('لسه مفيش وصية مكتوبة. ابدأ واحدة وهتلاقي النص جاهز للنسخ أو المشاركة.'));
    }
    var b3 = btn('وصية جديدة', '', function () { wasSetDoc(wasNewDoc()); screen('وصية جديدة', function (b) { wasiyyaEdit(b, wasDoc()); }); });
    var b4 = btn('المحفوظات (' + ar(wasList().length) + ')', 'ghost', function () { screen('الوصايا المحفوظة', wasiyyaList); });
    var b5 = btn('الدليل من المحتوى', 'ghost', function () { screen('الدليل', wasiyyaEvidence); });
    v.appendChild(b3); v.appendChild(b4); v.appendChild(b5);
    v.appendChild(note('الوصية حاجة غير الميراث: الميراث بيتقسم بالفروض الشرعية، والوصية بتتنفّذ في حدود الثلث.'));
  }

  function wasiyyaEdit(v, d) {
    v.innerHTML = '';
    v.appendChild(hint('اكتب اللي إنت عايزه بكلامك. النسبة بتتحسب من قيمة التركة اللي بتكتبها.'));
    v.appendChild(lab('الاسم'));
    var fName = inp('اسم صاحب الوصية', d.name);
    v.appendChild(fName);
    v.appendChild(lab('قيمة التركة (جنيه) — اختياري'));
    var fEstate = inp('مثال: ' + ar(200000), d.estate, 'number');
    v.appendChild(fEstate);
    v.appendChild(lab('نسبة الوصية من التركة (٪)'));
    var fRatio = inp('الحد المذكور في السنة: الثلث', d.ratio, 'number');
    v.appendChild(fRatio);
    var calc = el('<div class="ftsec" style="font-size:15px;margin:0 0 10px"></div>');
    var warn = el('<div class="ftsec" style="color:#f9a8d4;font-size:14px;margin:0 0 10px"></div>');
    v.appendChild(calc); v.appendChild(warn);
    v.appendChild(lab('نص الوصية'));
    var fText = ta('اكتب اللي توصي بيه', d.text, 6);
    v.appendChild(fText);
    v.appendChild(lab('الوصي على التنفيذ'));
    var fWasi = inp('اسم الوصي', d.wasi);
    var fWasiP = inp('رقم تليفونه (اختياري)', d.wasiPhone, 'tel');
    v.appendChild(fWasi); v.appendChild(fWasiP);
    v.appendChild(lab('الشهود'));
    var fW1 = inp('الشاهد الأول', d.w1);
    var fW2 = inp('الشاهد الثاني', d.w2);
    v.appendChild(fW1); v.appendChild(fW2);
    v.appendChild(lab('التاريخ'));
    var fDate = inp('', d.date, 'date');
    v.appendChild(fDate);

    function refresh() {
      var amt = wasAmount({ estate: fEstate.value, ratio: fRatio.value });
      var r = parseFloat(toAsciiDigits(fRatio.value));
      calc.textContent = amt === null ? 'اكتب قيمة التركة عشان تطلعلك القيمة بالجنيه.' : 'قيمة الوصية: ' + money(amt) + ' جنيه من ' + money(parseFloat(toAsciiDigits(fEstate.value))) + ' جنيه.';
      if (!isNaN(r) && r > 33.34) warn.textContent = 'النسبة دي فوق الثلث. الثلث هو الحد اللي ورد في السنة، والزيادة عليها بتفتقر لموافقة الورثة.';
      else warn.textContent = '';
    }
    fEstate.oninput = refresh; fRatio.oninput = refresh;
    refresh();

    function grab() {
      return {
        id: d.id || uid('w'), name: fName.value.trim(), estate: toAsciiDigits(fEstate.value).trim(),
        ratio: toAsciiDigits(fRatio.value).trim(), text: fText.value, wasi: fWasi.value.trim(),
        wasiPhone: toAsciiDigits(fWasiP.value).trim(), w1: fW1.value.trim(), w2: fW2.value.trim(),
        date: fDate.value || todayStr(), updated: nowStr()
      };
    }
    function saveDoc(then) {
      var nd = grab();
      if (!nd.name && !nd.text.trim()) { toast(v, 'اكتب الاسم أو نص الوصية الأول', true); return; }
      wasSetDoc(nd);
      var list = wasList(), i, found = false;
      for (i = 0; i < list.length; i++) if (list[i].id === nd.id) { list[i] = nd; found = true; }
      if (!found) list.push(nd);
      wasSetList(list);
      toast(v, 'اتحفظت على الجهاز');
      if (then) setTimeout(then, 260);
    }
    var bSave = btn('احفظ', '', function () { saveDoc(null); });
    var bPrev = btn('معاينة النص', 'ghost', function () { saveDoc(function () { screen('معاينة الوصية', function (b) { wasiyyaPreview(b, wasDoc()); }); }); });
    v.appendChild(bSave); v.appendChild(bPrev);
  }

  function wasiyyaPreview(v, d) {
    v.innerHTML = '';
    var txt = wasDocText(d);
    var c = el('<div class="ftcard"></div>');
    txt.split('\n').forEach(function (line) {
      if (!line.trim()) { c.appendChild(el('<div style="height:8px"></div>')); return; }
      c.appendChild(el('<div class="fta" style="white-space:pre-wrap;font-size:16px;line-height:1.9">' + esc(line) + '</div>'));
    });
    v.appendChild(c);
    var bCopy = btn('انسخ النص', '', function () { copyText(txt, function (ok) { toast(v, ok ? 'اتنسخ' : 'النسخ مش متاح — علّم على النص بإيدك', !ok); }); });
    var bShare = btn('شارك', 'ghost', function () { shareText(txt, function (ok) { toast(v, ok ? 'اتفتح المشاركة' : 'المشاركة مش متاحة — انسخ النص', !ok); }); });
    var bSave = btn('احفظ في المحفوظات', 'ghost', function () {
      var list = wasList(), i, found = false;
      for (i = 0; i < list.length; i++) if (list[i].id === d.id) { list[i] = d; found = true; }
      if (!found) list.push(d);
      wasSetList(list);
      toast(v, 'اتحفظت');
    });
    v.appendChild(bCopy); v.appendChild(bShare); v.appendChild(bSave);
  }

  function wasiyyaList(v) {
    v.innerHTML = '';
    var list = wasList();
    v.appendChild(hint('المحفوظات على الجهاز: ' + ar(list.length) + '.'));
    if (!list.length) { v.appendChild(hint('مفيش وصايا محفوظة لسه.')); return; }
    list.slice().reverse().forEach(function (d, idx) {
      var realIdx = list.length - 1 - idx;
      var c = el('<div class="ftcard"></div>');
      c.appendChild(el('<div class="ftq">' + esc(d.name || 'وصية بدون اسم') + '</div>'));
      c.appendChild(el('<div class="ftsec">' + ar(d.ratio || 0) + '٪' + (wasAmount(d) === null ? '' : ' — ' + money(wasAmount(d)) + ' جنيه') + ' · ' + esc(arDigits(d.date || '')) + '</div>'));
      var open = btn('افتح', '', function () { screen('معاينة الوصية', function (b) { wasiyyaPreview(b, d); }); });
      var del = btn('امسح', 'ghost', function () {
        var a = wasList();
        a.splice(realIdx, 1);
        wasSetList(a);
        if (wasDoc() && wasDoc().id === d.id) wasSetDoc(null);
        screen('الوصايا المحفوظة', wasiyyaList);
        toast(v, 'اتمسحت');
      });
      c.appendChild(open); c.appendChild(del);
      v.appendChild(c);
    });
  }

  function wasiyyaEvidence(v) {
    v.innerHTML = '';
    v.appendChild(hint('الدليل من محتوى التطبيق نفسه: آية من المصحف وحديث بسنده من كتب الحديث اللي جوه التطبيق.'));
    var Q = W.QTEXT;
    if (Q && Q.s && Q.s[1] && Q.s[1][179]) {
      var c1 = el('<div class="ftcard"></div>');
      c1.appendChild(el('<div class="ftq">﴿' + esc(String(Q.s[1][179])) + '﴾</div>'));
      c1.appendChild(note('سورة البقرة — الآية ١٨٠'));
      v.appendChild(c1);
    }
    var box = el('<div class="ftcard"></div>');
    box.appendChild(hint('بيتم تحميل الحديث من ملفات التطبيق…'));
    v.appendChild(box);
    function show(txt, src) {
      box.innerHTML = '';
      if (!txt) { box.appendChild(hint('ملف الحديث مش موجود في النسخة دي. الآية فوق كافية للدليل.')); return; }
      box.appendChild(el('<div class="ftq">«' + esc(txt) + '»</div>'));
      box.appendChild(note(esc(src || '')));
    }
    var H = W.__HAD && W.__HAD[2];
    function findIn(arr) {
      for (var i = 0; i < arr.length; i++) if (String(arr[i].t || '').indexOf('والثلث كثير') >= 0) return arr[i];
      return null;
    }
    if (H && H.length) {
      var h = findIn(H);
      if (h) show(h.t, h.s);
      else show(null, null);
    } else {
      var sc = document.createElement('script');
      sc.src = 'data/hadith/h02.js';
      sc.onload = function () {
        var arr = W.__HAD && W.__HAD[2];
        var h = arr ? findIn(arr) : null;
        if (h) show(h.t, h.s); else show(null, null);
      };
      sc.onerror = function () { show(null, null); };
      document.body.appendChild(sc);
    }
    v.appendChild(note('الوصية حاجة غير الميراث: الميراث بيتقسم بالفروض الشرعية، والوصية بتتنفّذ في حدود الثلث. التنفيذ بيرجع لأهل العلم في بلدك.'));
  }

  /* ================= ٤) teachermode — وضع الكتّاب ================= */
  var TK = 'feat.teacher.';
  var ATT = ['حاضر', 'متأخر', 'غايب'];
  function tGroups() { var a = lsGet(TK + 'groups', []); return Array.isArray(a) ? a : []; }
  function tSetGroups(a) { lsSet(TK + 'groups', a); }
  function tFind(gid) {
    var g = tGroups();
    for (var i = 0; i < g.length; i++) if (g[i].id === gid) return g[i];
    return null;
  }
  function tSaveGroup(g) {
    var all = tGroups(), i, found = false;
    for (i = 0; i < all.length; i++) if (all[i].id === g.id) { all[i] = g; found = true; }
    if (!found) all.push(g);
    tSetGroups(all);
  }
  function tSuraList() { return W.QURAN_INDEX || []; }
  function tAyatCount(n) {
    var S = tSuraList();
    for (var i = 0; i < S.length; i++) if (S[i].n === n) return S[i].ayat;
    return 0;
  }
  function tSuraName(n) {
    var S = tSuraList();
    for (var i = 0; i < S.length; i++) if (S[i].n === n) return S[i].name;
    return 'سورة ' + n;
  }
  function tMemCount(st) {
    var seen = {}, total = 0, i, j, k;
    (st.hifz || []).forEach(function (h) {
      for (i = h.from; i <= h.to; i++) { k = h.sura + ':' + i; if (!seen[k]) { seen[k] = 1; total++; } }
    });
    return total;
  }
  function tLastHifz(st) {
    var h = (st.hifz || [])[(st.hifz || []).length - 1];
    if (!h) return '';
    return tSuraName(h.sura) + ' ' + ar(h.from) + '–' + ar(h.to);
  }
  function tAttToday(st) { var a = (st.att || {})[todayStr()]; return a || '—'; }
  function tNewGroup(name, teacher) { return { id: uid('g'), name: name, teacher: teacher || '', created: todayStr(), students: [] }; }
  function tNewStudent(name) { return { id: uid('s'), name: name, hifz: [], rev: [], att: {}, notes: [] }; }

  function tSuraSelect(current) {
    var s = el('<select></select>');
    s.style.cssText = 'width:100%;box-sizing:border-box;padding:12px;border-radius:12px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.05);color:inherit;font:inherit;font-size:16px;margin:0 0 8px';
    var S = tSuraList();
    for (var i = 0; i < S.length; i++) {
      var o = document.createElement('option');
      o.value = String(S[i].n);
      o.textContent = S[i].n + '. ' + S[i].name + ' (' + S[i].ayat + ')';
      if (current && Number(current) === S[i].n) o.selected = true;
      s.appendChild(o);
    }
    return s;
  }

  function teacherHome(v) {
    v.innerHTML = '';
    var gs = tGroups();
    v.appendChild(hint('وضع الكتّاب: حلقة أو مجموعة طلاب، ومتابعة الحفظ والمراجعة والحضور. كل حاجة على الجهاز بس.'));
    if (!gs.length) v.appendChild(hint('لسه مفيش حلقات. اعمل أول حلقة تحت.'));
    gs.forEach(function (g) {
      var st = g.students || [];
      var total = 0;
      st.forEach(function (s) { total += tMemCount(s); });
      var r = pickRow(g.name, ar(st.length) + ' طالب · ' + ar(total) + ' آية', function () {
        screen('حلقة ' + g.name, function (b) { tGroupScreen(b, g.id); });
      });
      v.appendChild(r);
    });
    v.appendChild(btn('+ حلقة جديدة', '', function () {
      screen('حلقة جديدة', function (b) {
        b.appendChild(lab('اسم الحلقة أو المجموعة'));
        var n = inp('مثال: حلقة الفجر');
        var t = inp('اسم المعلم (اختياري)');
        b.appendChild(n); b.appendChild(t);
        b.appendChild(btn('اعمل الحلقة', '', function () {
          var nm = n.value.trim();
          if (!nm) { toast(b, 'اكتب اسم الحلقة', true); return; }
          var g = tNewGroup(nm, t.value.trim());
          tSaveGroup(g);
          closeAll();
          screen('حلقة ' + g.name, function (b2) { tGroupScreen(b2, g.id); });
        }));
      });
    }));
    v.appendChild(btn('تقرير كل الحلقات', 'ghost', function () { screen('تقرير الحلقات', tAllReport); }));
  }

  function tGroupScreen(v, gid) {
    var g = tFind(gid);
    v.innerHTML = '';
    if (!g) { v.appendChild(hint('الحلقة دي مش موجودة.')); return; }
    v.appendChild(hint('المعلم: ' + esc(g.teacher || '—') + ' · اتفتحت: ' + esc(arDigits(g.created || ''))));
    var st = g.students || [];
    if (!st.length) v.appendChild(hint('ضيف أول طالب في الحلقة.'));
    st.forEach(function (s) {
      var att = tAttToday(s);
      var sub = ar(tMemCount(s)) + ' آية · ' + ar((s.rev || []).length) + ' مراجعة · ' + att;
      v.appendChild(pickRow(s.name, sub, function () {
        screen('الطالب ' + s.name, function (b) { tStudentScreen(b, gid, s.id); });
      }));
    });
    v.appendChild(btn('+ ضيف طالب', '', function () {
      screen('طالب جديد', function (b) {
        b.appendChild(lab('اسم الطالب'));
        var n = inp('الاسم');
        b.appendChild(n);
        b.appendChild(btn('ضيف', '', function () {
          var nm = n.value.trim();
          if (!nm) { toast(b, 'اكتب اسم الطالب', true); return; }
          var gg = tFind(gid);
          gg.students = gg.students || [];
          gg.students.push(tNewStudent(nm));
          tSaveGroup(gg);
          back();
          tGroupScreen(v, gid);
          toast(v, 'اتضاف');
        }));
      });
    }));
    v.appendChild(btn('حضور النهاردة', 'ghost', function () { screen('حضور النهاردة', function (b) { tAttScreen(b, gid); }); }));
    v.appendChild(btn('تقرير الحلقة', 'ghost', function () { screen('تقرير الحلقة', function (b) { tReport(b, gid); }); }));
    v.appendChild(btn('امسح الحلقة', 'ghost', function () {
      var all = tGroups().filter(function (x) { return x.id !== gid; });
      tSetGroups(all);
      back();
      toast(v, 'اتمسحت');
    }));
  }

  function tAttScreen(v, gid) {
    v.innerHTML = '';
    var g = tFind(gid);
    if (!g) { v.appendChild(hint('الحلقة دي مش موجودة.')); return; }
    v.appendChild(hint('اختار حالة كل طالب النهاردة (' + arDigits(todayStr()) + ').'));
    (g.students || []).forEach(function (s) {
      var c = el('<div class="ftcard"></div>');
      c.appendChild(el('<div class="ftq">' + esc(s.name) + '</div>'));
      ATT.forEach(function (a) {
        var cur = tAttToday(s);
        var b = btn(a, cur === a ? '' : 'ghost', function () {
          var gg = tFind(gid);
          for (var i = 0; i < gg.students.length; i++) if (gg.students[i].id === s.id) {
            gg.students[i].att = gg.students[i].att || {};
            gg.students[i].att[todayStr()] = a;
          }
          tSaveGroup(gg);
          tAttScreen(v, gid);
        });
        c.appendChild(b);
      });
      v.appendChild(c);
    });
  }

  function tStudentScreen(v, gid, sid) {
    v.innerHTML = '';
    var g = tFind(gid), st = null, i;
    if (g) for (i = 0; i < (g.students || []).length; i++) if (g.students[i].id === sid) st = g.students[i];
    if (!st) { v.appendChild(hint('الطالب ده مش موجود.')); return; }
    var c = el('<div class="ftcard"></div>');
    c.appendChild(el('<div class="ftq">' + esc(st.name) + '</div>'));
    c.appendChild(el('<div class="fta">' + ar(tMemCount(st)) + ' آية محفوظة</div>'));
    c.appendChild(note('مراجعات: ' + ar((st.rev || []).length) + ' · حضور النهاردة: ' + esc(tAttToday(st)) + (tLastHifz(st) ? ' · آخر حفظ: ' + esc(tLastHifz(st)) : '')));
    v.appendChild(c);
    v.appendChild(btn('سجّل حفظ', '', function () { screen('تسجيل حفظ', function (b) { tHifzForm(b, gid, sid); }); }));
    v.appendChild(btn('سجّل مراجعة', 'ghost', function () { screen('تسجيل مراجعة', function (b) { tRevForm(b, gid, sid); }); }));
    v.appendChild(btn('ملاحظة', 'ghost', function () { screen('ملاحظة', function (b) { tNoteForm(b, gid, sid); }); }));
    var bAtt = btn('حضور النهاردة: ' + tAttToday(st), 'ghost', function () {
      var gg = tFind(gid), k;
      for (k = 0; k < gg.students.length; k++) if (gg.students[k].id === sid) {
        var cur = tAttToday(gg.students[k]);
        var nxt = ATT[(ATT.indexOf(cur) + 1) % ATT.length];
        gg.students[k].att = gg.students[k].att || {};
        gg.students[k].att[todayStr()] = nxt;
      }
      tSaveGroup(gg);
      tStudentScreen(v, gid, sid);
    });
    v.appendChild(bAtt);
    var log = el('<div class="ftcard"></div>');
    log.appendChild(lab('آخر التسجيلات'));
    var rows = [];
    (st.hifz || []).forEach(function (h) { rows.push([h.date, 'حفظ: ' + tSuraName(h.sura) + ' ' + ar(h.from) + '–' + ar(h.to)]); });
    (st.rev || []).forEach(function (r) { rows.push([r.date, 'مراجعة: ' + tSuraName(r.sura) + ' — ' + r.grade]); });
    (st.notes || []).forEach(function (n) { rows.push([n.date, 'ملاحظة: ' + n.text]); });
    rows.sort(function (a, b) { return String(b[0]).localeCompare(String(a[0])); });
    if (!rows.length) log.appendChild(hint('مفيش تسجيلات لسه.'));
    rows.slice(0, 12).forEach(function (r) { log.appendChild(el('<div class="ftsec">' + esc(arDigits(r[0] || '')) + ' — ' + esc(r[1]) + '</div>')); });
    v.appendChild(log);
  }

  function tHifzForm(v, gid, sid) {
    v.innerHTML = '';
    v.appendChild(lab('السورة'));
    var sel = tSuraSelect(1);
    v.appendChild(sel);
    v.appendChild(lab('من آية'));
    var from = inp('1', '1', 'number');
    v.appendChild(from);
    v.appendChild(lab('لآية'));
    var to = inp('5', '5', 'number');
    v.appendChild(to);
    var info = el('<div class="ftsec"></div>');
    v.appendChild(info);
    function refresh() {
      var n = tAyatCount(Number(sel.value));
      info.textContent = 'السورة فيها ' + ar(n) + ' آية.';
    }
    sel.onchange = refresh; refresh();
    v.appendChild(btn('احفظ التسجيل', '', function () {
      var sura = Number(sel.value), f = parseInt(toAsciiDigits(from.value), 10), t = parseInt(toAsciiDigits(to.value), 10);
      var max = tAyatCount(sura);
      if (isNaN(f) || isNaN(t) || f < 1 || t < f || t > max) { toast(v, 'راجع أرقام الآيات (١ إلى ' + ar(max) + ')', true); return; }
      var g = tFind(gid);
      for (var i = 0; i < g.students.length; i++) if (g.students[i].id === sid) {
        g.students[i].hifz = g.students[i].hifz || [];
        g.students[i].hifz.push({ sura: sura, from: f, to: t, date: todayStr() });
      }
      tSaveGroup(g);
      back();
      tStudentScreen(v, gid, sid);
      toast(v, 'اتسجل');
    }));
  }

  function tRevForm(v, gid, sid) {
    v.innerHTML = '';
    v.appendChild(lab('السورة'));
    var sel = tSuraSelect(1);
    v.appendChild(sel);
    v.appendChild(lab('التقييم'));
    var grades = ['ممتاز', 'جيد', 'ضعيف'];
    var chosen = grades[0];
    var wrap = el('<div></div>');
    grades.forEach(function (gr) {
      var b = btn(gr, gr === chosen ? '' : 'ghost', function () {
        chosen = gr;
        Array.prototype.forEach.call(wrap.childNodes, function (x) { x.className = 'ftbtn' + (x.textContent === gr ? '' : ' ghost'); });
      });
      wrap.appendChild(b);
    });
    v.appendChild(wrap);
    v.appendChild(btn('احفظ المراجعة', '', function () {
      var g = tFind(gid);
      for (var i = 0; i < g.students.length; i++) if (g.students[i].id === sid) {
        g.students[i].rev = g.students[i].rev || [];
        g.students[i].rev.push({ sura: Number(sel.value), grade: chosen, date: todayStr() });
      }
      tSaveGroup(g);
      back();
      tStudentScreen(v, gid, sid);
      toast(v, 'اتسجلت');
    }));
  }

  function tNoteForm(v, gid, sid) {
    v.innerHTML = '';
    v.appendChild(lab('ملاحظة على الطالب'));
    var n = ta('مثال: محتاج يثبّت أول البقرة', '', 4);
    v.appendChild(n);
    v.appendChild(btn('احفظ الملاحظة', '', function () {
      var txt = n.value.trim();
      if (!txt) { toast(v, 'اكتب الملاحظة الأول', true); return; }
      var g = tFind(gid);
      for (var i = 0; i < g.students.length; i++) if (g.students[i].id === sid) {
        g.students[i].notes = g.students[i].notes || [];
        g.students[i].notes.push({ date: todayStr(), text: txt });
      }
      tSaveGroup(g);
      back();
      tStudentScreen(v, gid, sid);
      toast(v, 'اتحفظت');
    }));
  }

  function tReportText(g) {
    var L = [];
    L.push('تقرير حلقة: ' + g.name);
    if (g.teacher) L.push('المعلم: ' + g.teacher);
    L.push('التاريخ: ' + arDigits(todayStr()));
    L.push('عدد الطلاب: ' + ar((g.students || []).length));
    (g.students || []).forEach(function (s, i) {
      L.push(ar(i + 1) + ') ' + s.name + ' — آيات: ' + ar(tMemCount(s)) + ' · مراجعات: ' + ar((s.rev || []).length) + ' · حضور النهاردة: ' + tAttToday(s) + (tLastHifz(s) ? ' · آخر حفظ: ' + tLastHifz(s) : ''));
    });
    return L.join('\n');
  }
  function tReport(v, gid) {
    var g = tFind(gid);
    v.innerHTML = '';
    if (!g) { v.appendChild(hint('الحلقة دي مش موجودة.')); return; }
    var txt = tReportText(g);
    var c = el('<div class="ftcard"></div>');
    txt.split('\n').forEach(function (line) { c.appendChild(el('<div class="fta" style="white-space:pre-wrap;font-size:16px">' + esc(line) + '</div>')); });
    v.appendChild(c);
    v.appendChild(btn('انسخ التقرير', '', function () { copyText(txt, function (ok) { toast(v, ok ? 'اتنسخ' : 'النسخ مش متاح', !ok); }); }));
    v.appendChild(btn('شارك', 'ghost', function () { shareText(txt, function (ok) { toast(v, ok ? 'اتفتح المشاركة' : 'المشاركة مش متاحة', !ok); }); }));
  }
  function tAllReport(v) {
    v.innerHTML = '';
    var gs = tGroups();
    if (!gs.length) { v.appendChild(hint('مفيش حلقات لسه.')); return; }
    var txt = gs.map(tReportText).join('\n\n');
    var c = el('<div class="ftcard"></div>');
    txt.split('\n').forEach(function (line) { c.appendChild(el('<div class="fta" style="white-space:pre-wrap;font-size:15px">' + esc(line) + '</div>')); });
    v.appendChild(c);
    v.appendChild(btn('انسخ', '', function () { copyText(txt, function (ok) { toast(v, ok ? 'اتنسخ' : 'النسخ مش متاح', !ok); }); }));
  }

  /* ================= ٥) qrchallenge — تحدي بكود أو QR ================= */
  var QK = 'feat.qrchallenge.';
  function qChk(s) {
    var h = 0;
    for (var i = 0; i < s.length; i++) { h = (h * 31 + s.charCodeAt(i)) % 65536; }
    var t = h.toString(16).toUpperCase();
    while (t.length < 2) t = '0' + t;
    return t.slice(-2);
  }
  function qMakeCode(sec, seed, n, t) {
    var body = 'N1.' + sec + '.' + seed + '.' + n + '.' + t;
    return body + '.' + qChk(body);
  }
  function qParseCode(code) {
    var c = toAsciiDigits(String(code || '')).toUpperCase().replace(/[\s\-_]+/g, '.').replace(/\.+/g, '.').replace(/^\./, '').replace(/\.$/, '');
    var m = /^N1\.(\d{1,2})\.(\d{1,7})\.(\d{1,2})\.(\d{1,3})\.([0-9A-F]{2})$/.exec(c);
    if (!m) return null;
    var body = 'N1.' + m[1] + '.' + m[2] + '.' + m[3] + '.' + m[4];
    if (qChk(body) !== m[5]) return null;
    var n = Number(m[3]), t = Number(m[4]);
    if (n < 1 || n > 20 || t < 0 || t > 180) return null;
    return { sec: Number(m[1]), seed: Number(m[2]), n: n, t: t, code: body + '.' + m[5] };
  }
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  /* مصدر الأسئلة: QUIZ المحمّل مع التطبيق (٦٤٦ سؤال، ٤ اختيارات، ترتيب الملف ثابت)
     عشان الكود يطلع نفس الأسئلة على أي موبايل، مفيش أي اعتماد على محتوى بيتحمّل بعد كده. */
  function qTopics() {
    var Q = W.QUIZ || [], seen = {}, out = [], i, tp;
    for (i = 0; i < Q.length; i++) {
      tp = String((Q[i] && Q[i].topic) || '');
      if (!tp || seen[tp]) continue;
      seen[tp] = 1;
      out.push(tp);
    }
    return out;
  }
  function qPool(sec) {
    var Q = W.QUIZ || [], out = [], i, x, tp;
    var topics = qTopics();
    var want = sec ? topics[sec - 1] : null;
    for (i = 0; i < Q.length; i++) {
      x = Q[i];
      if (!x || !x.q || !x.a || x.a.length !== 4) continue;
      if (typeof x.c !== 'number' || !x.a[x.c]) continue;
      tp = String(x.topic || '');
      if (want && tp !== want) continue;
      out.push({ i: i, q: String(x.q), a: String(x.a[x.c]), opts: x.a.map(String), topic: tp, level: String(x.level || '') });
    }
    return out;
  }
  function qSections() {
    var topics = qTopics(), Q = W.QUIZ || [], out = [], i, cnt = {};
    for (i = 0; i < Q.length; i++) {
      var tp = String((Q[i] && Q[i].topic) || '');
      if (!tp) continue;
      cnt[tp] = (cnt[tp] || 0) + 1;
    }
    for (i = 0; i < topics.length; i++) out.push({ id: i + 1, name: topics[i], n: cnt[topics[i]] || 0 });
    return out;
  }
  function qBuild(sec, seed, n, t) {
    var pool = qPool(sec);
    if (pool.length < 6) return null;
    var rnd = mulberry32(seed);
    var used = {}, idxs = [], guard = 0, k;
    while (idxs.length < n && guard < n * 80 + 80) {
      guard++;
      k = Math.floor(rnd() * pool.length);
      if (used[k]) continue;
      used[k] = 1;
      idxs.push(k);
    }
    var qs = [];
    for (var z = 0; z < idxs.length; z++) {
      var it = pool[idxs[z]];
      var opts = it.opts.slice();
      for (var s2 = opts.length - 1; s2 > 0; s2--) {
        var r2 = Math.floor(rnd() * (s2 + 1));
        var tmp = opts[s2]; opts[s2] = opts[r2]; opts[r2] = tmp;
      }
      qs.push({ q: it.q, a: it.a, opts: opts, sec: it.topic, level: it.level });
    }
    return qs;
  }
  function qBoardKey(code) { return QK + 'board.' + code; }
  function qBoard(code) { var a = lsGet(qBoardKey(code), []); return Array.isArray(a) ? a : []; }
  function qAddScore(code, name, score, n) {
    var a = qBoard(code);
    a.push({ name: name || 'بدون اسم', score: score, n: n, at: nowStr() });
    a.sort(function (x, y) { return y.score - x.score; });
    lsSet(qBoardKey(code), a.slice(0, 60));
  }
  function qrCanvas(text, px) {
    var m = W.WSTQR.encode(text);
    if (!m) return null;
    var size = m.length, margin = 4;
    var scale = Math.max(2, Math.floor((px || 280) / (size + margin * 2)));
    var c = document.createElement('canvas');
    c.width = (size + margin * 2) * scale;
    c.height = c.width;
    var ctx = c.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.fillStyle = '#000000';
    for (var r = 0; r < size; r++) for (var cc = 0; cc < size; cc++) {
      if (m[r][cc]) ctx.fillRect((cc + margin) * scale, (r + margin) * scale, scale, scale);
    }
    c.style.cssText = 'display:block;margin:0 auto 10px;width:' + Math.min(px || 280, c.width) + 'px;height:auto;border-radius:8px;image-rendering:pixelated';
    return c;
  }

  function qrHome(v) {
    v.innerHTML = '';
    v.appendChild(hint('التحدي بيشتغل أوفلاين: الكود بيحدد نفس الأسئلة على كل موبايل. اللي معاه التطبيق بيدخل الكود أو بيمسح الـQR.'));
    var last = lsGet(QK + 'last', null);
    if (last && last.code) {
      var c = el('<div class="ftcard"></div>');
      c.appendChild(el('<div class="ftq">آخر تحدي</div>'));
      c.appendChild(el('<div class="fta" style="font-size:15px">' + esc(last.code) + '</div>'));
      c.appendChild(btn('العب تاني', '', function () {
        var ch = qParseCode(last.code);
        if (ch) screen('التحدي', function (b) { qPlay(b, ch); });
      }));
      c.appendChild(btn('اللوحة', 'ghost', function () { screen('لوحة التحدي', function (b) { qBoardScreen(b, last.code); }); }));
      v.appendChild(c);
    }
    v.appendChild(btn('اعمل تحدي جديد', '', function () { screen('تحدي جديد', qCreate); }));
    v.appendChild(btn('انضم بكود أو QR', 'ghost', function () { screen('انضم للتحدي', qJoin); }));
    v.appendChild(btn('لوحة آخر تحدي', 'ghost', function () {
      if (!last || !last.code) { toast(v, 'مفيش تحدي محفوظ لسه', true); return; }
      screen('لوحة التحدي', function (b) { qBoardScreen(b, last.code); });
    }));
  }

  function qCreate(v) {
    v.innerHTML = '';
    var secs = qSections();
    v.appendChild(lab('القسم'));
    var sel = el('<select></select>');
    sel.style.cssText = 'width:100%;box-sizing:border-box;padding:12px;border-radius:12px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.05);color:inherit;font:inherit;font-size:15px;margin:0 0 8px';
    var o0 = document.createElement('option');
    o0.value = '0'; o0.textContent = 'عشوائي من كل المحتوى';
    sel.appendChild(o0);
    secs.forEach(function (s) {
      if (s.n < 8) return;
      var o = document.createElement('option');
      o.value = String(s.id);
      o.textContent = s.name + ' (' + s.n + ' سؤال)';
      sel.appendChild(o);
    });
    v.appendChild(sel);
    v.appendChild(lab('عدد الأسئلة'));
    var selN = el('<select></select>');
    selN.style.cssText = sel.style.cssText;
    [5, 10, 15, 20].forEach(function (n) {
      var o = document.createElement('option'); o.value = String(n); o.textContent = ar(n) + ' سؤال'; if (n === 10) o.selected = true; selN.appendChild(o);
    });
    v.appendChild(selN);
    v.appendChild(lab('وقت السؤال'));
    var selT = el('<select></select>');
    selT.style.cssText = sel.style.cssText;
    [[0, 'من غير وقت'], [15, '١٥ ثانية'], [30, '٣٠ ثانية'], [60, '٦٠ ثانية']].forEach(function (p) {
      var o = document.createElement('option'); o.value = String(p[0]); o.textContent = p[1]; if (p[0] === 30) o.selected = true; selT.appendChild(o);
    });
    v.appendChild(selT);
    v.appendChild(lab('اسمك (اختياري)'));
    var fName = inp('اسمك على اللوحة');
    v.appendChild(fName);
    v.appendChild(btn('اعمل الكود والـQR', '', function () {
      var sec = Number(sel.value) || 0;
      var n = Number(selN.value) || 10;
      var t = Number(selT.value) || 0;
      var pool = qPool(sec);
      if (pool.length < Math.max(6, n)) { toast(v, 'القسم ده مش فيه أسئلة كفاية. اختار قسم تاني.', true); return; }
      var seed = Math.floor(Math.random() * 9000000) + 1000;
      var code = qMakeCode(sec, seed, n, t);
      var ch = qParseCode(code);
      if (!ch) { toast(v, 'حصلت مشكلة في توليد الكود', true); return; }
      lsSet(QK + 'last', { code: code, name: fName.value.trim(), at: nowStr() });
      back();
      screen('كود التحدي', function (b) { qCodeScreen(b, ch, fName.value.trim()); });
    }));
  }

  function qCodeScreen(v, ch, name) {
    v.innerHTML = '';
    v.appendChild(hint('ده كود التحدي. اللي معاه التطبيق يمسح الـQR أو يكتب الكود.'));
    var cv = qrCanvas(ch.code, 300);
    if (cv) v.appendChild(cv);
    var c = el('<div class="ftcard" style="text-align:center"></div>');
    c.appendChild(el('<div class="ftq" style="font-size:20px;letter-spacing:1px">' + esc(ch.code) + '</div>'));
    c.appendChild(el('<div class="ftsec">' + ar(ch.n) + ' سؤال' + (ch.t ? ' · ' + ar(ch.t) + ' ثانية للسؤال' : ' · من غير وقت') + '</div>'));
    v.appendChild(c);
    v.appendChild(btn('ابدأ التحدي', '', function () { screen('التحدي', function (b) { qPlay(b, ch); }); }));
    v.appendChild(btn('انسخ الكود', 'ghost', function () { copyText(ch.code, function (ok) { toast(v, ok ? 'اتنسخ' : 'النسخ مش متاح', !ok); }); }));
    v.appendChild(btn('شارك', 'ghost', function () { shareText('تحدي نور الإيمان — الكود: ' + ch.code, function (ok) { toast(v, ok ? 'اتفتح المشاركة' : 'المشاركة مش متاحة', !ok); }); }));
    if (name) v.appendChild(note('اللاعب: ' + esc(name)));
  }

  function qJoin(v) {
    v.innerHTML = '';
    v.appendChild(hint('اكتب الكود اللي مع صاحبك، أو امسح الـQR بالكاميرا.'));
    var f = inp('مثال: N1.12.845213.10.30.7F');
    v.appendChild(f);
    v.appendChild(btn('ابدأ بالكود', '', function () {
      var ch = qParseCode(f.value);
      if (!ch) { toast(v, 'الكود مش صح. راجع الحروف والأرقام.', true); return; }
      lsSet(QK + 'last', { code: ch.code, at: nowStr() });
      screen('التحدي', function (b) { qPlay(b, ch); });
    }));
    v.appendChild(btn('امسح الـQR بالكاميرا', 'ghost', function () {
      screen('مسح الـQR', function (b, ov) { qScan(b, ov, function (code) { back(); if (code) { var ch = qParseCode(code); if (ch) { screen('التحدي', function (b2) { qPlay(b2, ch); }); } } }); });
    }));
  }

  function qScan(v, ov, done) {
    v.innerHTML = '';
    v.appendChild(hint('قرّب الكاميرا من كود التحدي وخليه جوّه المربع الأخضر.'));
    var wrap = el('<div style="position:relative;border-radius:14px;overflow:hidden;background:#000;margin:0 0 10px"></div>');
    var video = document.createElement('video');
    video.setAttribute('playsinline', '');
    video.setAttribute('autoplay', '');
    video.muted = true;
    video.style.cssText = 'width:100%;display:block';
    wrap.appendChild(video);
    wrap.appendChild(el('<div style="position:absolute;left:10%;top:10%;right:10%;bottom:10%;border:2px solid #25d08c;border-radius:12px;pointer-events:none"></div>'));
    v.appendChild(wrap);
    var status = hint('بيفتح الكاميرا…');
    v.appendChild(status);
    var canvas = document.createElement('canvas');
    var stream = null, timer = null, stopped = false, lastBad = '';
    function stop() {
      stopped = true;
      if (timer) { clearInterval(timer); timer = null; }
      try { if (stream) stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {}
      try { video.srcObject = null; } catch (e) {}
    }
    if (ov) ov.__cleanup = stop;
    function manual() {
      stop();
      var b = el('<div class="ftcard"></div>');
      b.appendChild(lab('الكود اليدوي'));
      var f = inp('N1.12.845213.10.30.7F');
      b.appendChild(f);
      b.appendChild(btn('ابدأ', '', function () {
        var ch = qParseCode(f.value);
        if (!ch) { toast(b, 'الكود مش صح', true); return; }
        done(ch.code);
      }));
      v.appendChild(b);
    }
    v.appendChild(btn('اكتب الكود بدل الكاميرا', 'ghost', manual));
    function grab() {
      if (stopped) return;
      var vw = video.videoWidth, vh = video.videoHeight;
      if (!vw || !vh) return;
      var W2 = 340, H2 = Math.round(vh * W2 / vw);
      canvas.width = W2; canvas.height = H2;
      var ctx = canvas.getContext('2d');
      try { ctx.drawImage(video, 0, 0, W2, H2); } catch (e) { return; }
      var data;
      try { data = ctx.getImageData(0, 0, W2, H2).data; } catch (e) { return; }
      var gray = new Uint8Array(W2 * H2), i, p;
      for (i = 0; i < W2 * H2; i++) { p = i * 4; gray[i] = (data[p] * 0.299 + data[p + 1] * 0.587 + data[p + 2] * 0.114) | 0; }
      var txt = W.WSTQR.decode(gray, W2, H2);
      if (!txt) return;
      var ch = qParseCode(txt);
      if (!ch) { if (lastBad !== txt) { lastBad = txt; status.textContent = 'ده QR مش كود تحدي نور. جرّب كود تاني.'; } return; }
      stop();
      done(ch.code);
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      status.textContent = 'الكاميرا مش متاحة في النسخة دي من التطبيق. استخدم الكود اللي تحت.';
      manual();
      return;
    }
    navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false }).then(function (s) {
      if (stopped) { try { s.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {} return; }
      stream = s;
      try { video.srcObject = s; } catch (e) { video.src = URL.createObjectURL(s); }
      var pr = video.play();
      if (pr && pr.then) pr.then(function () {}, function () {});
      status.textContent = 'الكاميرا شغالة. سلّطها على الـQR.';
      timer = setInterval(grab, 260);
    }, function (err) {
      var nm = (err && err.name) || '';
      status.textContent = nm === 'NotAllowedError' ? 'الإذن مرفوض. افتح صلاحية الكاميرا للتطبيق من إعدادات الموبايل، أو اكتب الكود اللي تحت.' : 'الكاميرا مش فتحت. اكتب الكود اللي تحت.';
      manual();
    });
  }

  function qPlay(v, ch) {
    var qs = qBuild(ch.sec, ch.seed, ch.n, ch.t);
    v.innerHTML = '';
    if (!qs || !qs.length) {
      v.appendChild(hint('مش لاقي أسئلة كفاية للكود ده في النسخة دي من المحتوى. جرّب قسم تاني.'));
      return;
    }
    var i = 0, score = 0, answered = false, timer = null, left = ch.t;
    var head = el('<div class="ftsec" style="font-size:14px;margin:0 0 8px"></div>');
    var bar = el('<div style="height:8px;border-radius:6px;background:rgba(255,255,255,.12);overflow:hidden;margin:0 0 12px"><div style="height:100%;width:100%;background:#25d08c;transition:width .25s linear"></div></div>');
    var body = el('<div></div>');
    v.appendChild(head); v.appendChild(bar); v.appendChild(body);
    var fill = bar.firstChild;
    function stopTimer() { if (timer) { clearInterval(timer); timer = null; } }
    function finish() {
      stopTimer();
      body.innerHTML = '';
      head.textContent = '';
      fill.style.width = '0%';
      var c = el('<div class="ftcard" style="text-align:center"></div>');
      c.appendChild(el('<div class="ftq" style="font-size:22px">نتيجتك: ' + ar(score) + ' من ' + ar(qs.length) + '</div>'));
      var pct = Math.round(score * 100 / qs.length);
      c.appendChild(el('<div class="fta">' + ar(pct) + '٪</div>'));
      c.appendChild(note('الكود: ' + esc(ch.code)));
      body.appendChild(c);
      var fName = inp('اسمك على اللوحة');
      body.appendChild(fName);
      body.appendChild(btn('سجّل اسمي في اللوحة', '', function () {
        qAddScore(ch.code, fName.value.trim(), score, qs.length);
        screen('لوحة التحدي', function (b) { qBoardScreen(b, ch.code); });
      }));
      body.appendChild(btn('شارك النتيجة', 'ghost', function () {
        shareText('جبت ' + ar(score) + ' من ' + ar(qs.length) + ' في تحدي نور الإيمان — الكود: ' + ch.code, function (ok) { toast(v, ok ? 'اتفتح المشاركة' : 'المشاركة مش متاحة', !ok); });
      }));
      body.appendChild(btn('اللوحة', 'ghost', function () { screen('لوحة التحدي', function (b) { qBoardScreen(b, ch.code); }); }));
      body.appendChild(btn('تحدي جديد', 'ghost', function () { back(); screen('تحدي جديد', qCreate); }));
    }
    function show() {
      answered = false;
      stopTimer();
      if (i >= qs.length) { finish(); return; }
      var q = qs[i];
      head.textContent = 'سؤال ' + ar(i + 1) + ' من ' + ar(qs.length) + (q.sec ? ' · ' + q.sec : '');
      body.innerHTML = '';
      var c = el('<div class="ftcard"></div>');
      c.appendChild(el('<div class="ftq">' + esc(q.q) + '</div>'));
      body.appendChild(c);
      q.opts.forEach(function (o) {
        var b = el('<div role="button" tabindex="0" class="ftpick" style="font-size:16px">' + esc(o) + '</div>');
        b.onclick = function () {
          if (answered) return;
          answered = true;
          stopTimer();
          var ok = o === q.a;
          b.className = 'ftpick ' + (ok ? 'ok' : 'bad');
          if (ok) score++;
          if (!ok) {
            Array.prototype.forEach.call(body.querySelectorAll('.ftpick'), function (x) {
              if (x.textContent === q.a) x.className = 'ftpick ok';
            });
          }
          body.appendChild(el('<div class="ftsec" style="font-size:15px">' + (ok ? 'صح ✔' : 'غلط ✘ — الصح: ' + esc(q.a)) + '</div>'));
          body.appendChild(btn(i + 1 >= qs.length ? 'النتيجة' : 'السؤال اللي بعده', '', function () { i++; show(); }));
        };
        b.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } };
        body.appendChild(b);
      });
      if (ch.t > 0) {
        left = ch.t;
        fill.style.width = '100%';
        timer = setInterval(function () {
          left -= 0.25;
          fill.style.width = Math.max(0, left / ch.t * 100) + '%';
          if (left <= 0) {
            stopTimer();
            if (!answered) {
              answered = true;
              Array.prototype.forEach.call(body.querySelectorAll('.ftpick'), function (x) { if (x.textContent === q.a) x.className = 'ftpick ok'; });
              body.appendChild(el('<div class="ftsec" style="font-size:15px">الوقت خلص — الصح: ' + esc(q.a) + '</div>'));
              body.appendChild(btn(i + 1 >= qs.length ? 'النتيجة' : 'السؤال اللي بعده', '', function () { i++; show(); }));
            }
          }
        }, 250);
      } else {
        fill.style.width = '100%';
      }
    }
    show();
    try { if (v.parentNode) v.parentNode.__cleanup = stopTimer; } catch (e) {}
  }

  function qBoardScreen(v, code) {
    v.innerHTML = '';
    v.appendChild(hint('لوحة الكود: ' + esc(code)));
    var a = qBoard(code);
    if (!a.length) { v.appendChild(hint('لسه محدش سجّل نتيجة على الكود ده على الجهاز ده.')); }
    a.forEach(function (r, i) {
      v.appendChild(pickRow((i + 1) + '. ' + r.name, ar(r.score) + '/' + ar(r.n), function () {}));
    });
    v.appendChild(btn('العب نفس التحدي', 'ghost', function () {
      var ch = qParseCode(code);
      if (ch) screen('التحدي', function (b) { qPlay(b, ch); });
    }));
  }

  W.WSTQ = { pool: qPool, build: qBuild, parse: qParseCode, code: qMakeCode };

  /* ================= ٦) التسجيل في التطبيق ================= */
  function reg(f) {
    var FE = W.__FT_FEATURES;
    if (!FE || !FE.push) return;
    FE.push(f);
    try { if (W.__FT_ALL && W.__FT_ALL !== FE) W.__FT_ALL.push(f); } catch (e) {}
  }
  function addTiles() {
    var g = document.getElementById('ftgrid');
    if (!g) return;
    var have = {};
    Array.prototype.forEach.call(g.querySelectorAll('.tile'), function (t) { have[t.getAttribute('data-ft')] = 1; });
    var mine = ['wasiyya', 'teachermode', 'qrchallenge'];
    var FE = W.__FT_FEATURES || [];
    mine.forEach(function (k) {
      if (have[k]) return;
      var f = null;
      for (var i = 0; i < FE.length; i++) if (FE[i].key === k) f = FE[i];
      if (!f) return;
      var t = el('<div role="button" tabindex="0" class="tile" data-ft="' + f.key + '">' + esc(f.title) + '<small>' + esc(f.sub || '') + '</small></div>');
      t.onclick = function () { try { W.__FT_OPEN(f.key); } catch (e) {} };
      t.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } };
      g.appendChild(t);
    });
  }
  function boot() {
    if (!W.__FT_FEATURES) return;
    reg({ key: 'wasiyya', title: 'الوصية الشرعية', sub: 'نص ونسبة · جاهزة للنسخ', run: function () { screen('الوصية الشرعية', wasiyyaHome); } });
    reg({ key: 'teachermode', title: 'وضع الكتّاب', sub: 'مجموعة طلاب · حفظ وحضور وتقرير', run: function () { screen('وضع الكتّاب', teacherHome); } });
    reg({ key: 'qrchallenge', title: 'تحدي بكود أو QR', sub: 'اتنين أو مجموعة · نفس الأسئلة', run: function () { screen('تحدي بكود أو QR', qrHome); } });
    addTiles();
    setTimeout(addTiles, 900);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
