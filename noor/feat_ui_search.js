/* بحث شامل في كل محتوى التطبيق — أوفلاين بالكامل.
   ملف مستقل: بيسجّل مميزاته في __FT_FEATURES بعد ما feat.js يجهز، وما بيعدّلش feat.js ولا app.js.
   التخزين: feat.ui_search */
(function () {
  'use strict';
  var W = window;
  if (W.__NOOR_UISEARCH__) return;
  W.__NOOR_UISEARCH__ = 1;

  var FAVKEY = 'feat.ui_search.fav';
  function favs() { try { var v = W.localStorage.getItem(FAVKEY); v = v ? JSON.parse(v) : []; return (v instanceof Array) ? v : []; } catch (e) { return []; } }
  function favSave(arr) { try { W.localStorage.setItem(FAVKEY, JSON.stringify(arr)); } catch (e) {} }
  function favHas(h) { var a = favs(); for (var i = 0; i < a.length; i++) if (a[i].q === h.q && a[i].a === h.a) return i; return -1; }
  function favToggle(h) {
    var a = favs(), i = favHas(h);
    if (i >= 0) a.splice(i, 1); else a.unshift({ q: h.q, a: h.a, sec: h.sec || '' });
    favSave(a);
    return i < 0;
  }

  function el(h) { var d = document.createElement('div'); d.innerHTML = String(h).trim(); return d.firstChild; }
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ar(n) { try { return Number(n).toLocaleString('ar-EG'); } catch (e) { return String(n); } }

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

  /* ---------- تنضيف النص ---------- */
  function norm(s) {
    return String(s || '')
      .replace(/[\u064B-\u0652\u0670\u06D6-\u06ED]/g, '')
      .replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627')
      .replace(/\u0649/g, '\u064A')
      .replace(/\u0629/g, '\u0647')
      .replace(/\s+/g, ' ')
      .toLowerCase();
  }

  /* ---------- تحميل بنوك الكروت ---------- */
  function missingKinds() {
    var out = [], M = W.SECTIONS || {};
    Object.keys(M).forEach(function (k) { if (!W.MCQ_K || !W.MCQ_K[k]) out.push(k); });
    return out;
  }
  function ensureData(cb) {
    var need = missingKinds();
    if (!need.length) return cb(null);
    var left = need.length, failed = [];
    need.forEach(function (k) {
      var s = document.createElement('script');
      s.src = 'data/q/' + k + '.js';
      s.onload = function () { if (--left === 0) cb(failed); };
      s.onerror = function () { failed.push(k); if (--left === 0) cb(failed); };
      document.body.appendChild(s);
    });
  }

  /* ---------- بناء الفهرس على مراحل ---------- */
  var IDX = null, BUILDING = false, waiters = [];
  function sectionMap() {
    var m = {};
    ((W.SECMETA && W.SECMETA.p) || []).forEach(function (x) { m[x[0]] = x[1]; });
    return m;
  }
  function typeMap() {
    var m = {};
    ((W.SECMETA && W.SECMETA.k) || []).forEach(function (x) { m[x[0]] = x[1]; });
    return m;
  }
  function vrefs(t) {
    return String(t || '').replace(/@(\d+):(\d+)/g, function (m, su, ay) {
      var n = (W.SURA_NAMES || [])[(parseInt(su, 10) || 0) - 1];
      return n ? ('سورة ' + n + ' — الآية ' + ar(parseInt(ay, 10))) : ('سورة ' + ar(parseInt(su, 10)) + ' — الآية ' + ar(parseInt(ay, 10)));
    });
  }
  function secLabel(sid, names) {
    var v = (sid !== null && sid !== undefined) ? names[sid] : null;
    if (v === null || v === undefined) return '';
    v = String(v);
    v = v.replace(/[\u200e\u200f]/g, '').trim();
    var m = /^@?([\d\u0660-\u0669]+)[:\u061B]([\d\u0660-\u0669]+)@?$/.exec(v);
    if (m) {
      var su = parseInt(String(m[1]).replace(/[\u0660-\u0669]/g, function (d) { return String(d.charCodeAt(0) - 0x0660); }), 10) || 0;
      var ay = parseInt(String(m[2]).replace(/[\u0660-\u0669]/g, function (d) { return String(d.charCodeAt(0) - 0x0660); }), 10) || 0;
      var sn = (W.SURA_NAMES || [])[su - 1];
      return sn ? ('سورة ' + sn + ' — الآية ' + ar(ay)) : ('آية ' + ar(ay));
    }
    return v;
  }
  function buildIndex(done) {
    if (IDX) return done(null);
    waiters.push(done);
    if (BUILDING) return;
    BUILDING = true;
    ensureData(function (failed) {
      var M = W.SECTIONS || {}, K = W.MCQ_K || {}, names = sectionMap(), tnames = typeMap();
      var kinds = Object.keys(K), out = [], ki = 0, seen = {};
      function step() {
        var t0 = Date.now();
        while (ki < kinds.length && Date.now() - t0 < 40) {
          var kind = kinds[ki], o = K[kind], S = o && o.s, R = o && o.r, sk = M[kind];
          if (S && R) {
            for (var i = 0; i < R.length; i++) {
              var r = R[i], q = S[r[1]];
              if (!q) continue;
              var sid = sk ? sk[i * 2 + 1] : null;
              var tid = sk ? sk[i * 2] : null;
              var _q = String(q), _a = String(S[r[2]] || '');
              var _sig = _q + '|' + _a;
              if (seen[_sig]) continue;
              seen[_sig] = 1;
              var _top = (tid !== null && tid !== undefined && tnames[tid]) ? String(tnames[tid]) : '';
              var _sub = secLabel(sid, names);
              var _sec = (_top && _sub && _top !== _sub) ? (_top + ' \u203A ' + _sub) : (_sub || _top);
              out.push({ q: _q, a: _a, sec: _sec, nq: null });
            }
          }
          ki++;
        }
        if (ki < kinds.length) return setTimeout(step, 0);
        for (var j = 0; j < out.length; j++) out[j].nq = norm(out[j].q + ' ' + out[j].a);
        IDX = out;
        BUILDING = false;
        var ws = waiters.slice(); waiters = [];
        ws.forEach(function (f) { try { f(failed); } catch (e) {} });
      }
      step();
    });
  }

  /* ---------- البحث ---------- */
  function search(q) {
    var t = norm(q), hits = [];
    if (!t || !IDX) return hits;
    for (var i = 0; i < IDX.length; i++) {
      if (IDX[i].nq.indexOf(t) >= 0) hits.push(IDX[i]);
    }
    return hits;
  }

  function main() {
    screen('بحث شامل', function (v, ov) {
      v.innerHTML = '';
      var inp = el('<input class="ftin" type="search" placeholder="اكتب كلمة أو جزء من الجملة…" style="width:100%;padding:12px;border-radius:12px;border:1px solid #ccc;margin:4px 0 10px">');
      v.appendChild(inp);
      var favBtn = el('<button class="ftbtn ghost" style="margin:0 0 10px">\u2605 المحفوظات (' + ar(favs().length) + ')</button>');
      favBtn.onclick = function () { favScreen(); };
      v.appendChild(favBtn);
      var refreshFavBtn = function () { favBtn.textContent = '\u2605 المحفوظات (' + ar(favs().length) + ')'; };
      var stat = el('<div class="fthint">بيجهز البحث…</div>');
      v.appendChild(stat);
      var out = el('<div></div>');
      v.appendChild(out);

      var hits = [], shown = 0, PER = 20, tmr = null;

      function more() {
        var end = Math.min(shown + PER, hits.length);
        for (var i = shown; i < end; i++) {
          var h = hits[i];
          var card = el('<div class="ftcard" style="margin:6px 0"><div class="ftq">' + esc(vrefs(h.q)) + '</div><div class="fta">' + esc(vrefs(h.a)) + '</div>' + (h.sec ? '<div class="ftsec">' + esc(h.sec) + '</div>' : '') + '</div>');
          var star = el('<button class="ftbtn ghost" style="width:auto;padding:6px 12px;margin:0;font-size:13px">' + (favHas(h) >= 0 ? '\u2605 محفوظ' : '\u2606 احفظ') + '</button>');
          star.onclick = function () {
            var added = favToggle(h);
            star.textContent = added ? '\u2605 محفوظ' : '\u2606 احفظ';
            refreshFavBtn();
          };
          card.appendChild(star);
          out.appendChild(card);
        }
        shown = end;
        var old = out.querySelector('.nuiMore'); if (old) old.remove();
        if (shown < hits.length) {
          var b = el('<button class="ftbtn ghost nuiMore">عرض المزيد \u2014 فاضل ' + ar(hits.length - shown) + '</button>');
          b.onclick = more;
          out.appendChild(b);
        }
      }

      function run() {
        var q = inp.value.trim();
        out.innerHTML = '';
        if (q.length < 2) { stat.textContent = 'اكتب حرفين على الأقل.'; return; }
        hits = search(q); shown = 0;
        stat.textContent = hits.length ? (ar(hits.length) + ' نتيجة') : 'مفيش نتايج. جرّب كلمة تانية أو أقصر.';
        if (hits.length) more();
      }

      inp.oninput = function () {
        if (tmr) clearTimeout(tmr);
        tmr = setTimeout(run, 250);
      };

      buildIndex(function (failed) {
        stat.textContent = IDX ? (ar(IDX.length) + ' كارت جاهز للبحث' + (failed && failed.length ? ' \u2014 ' + ar(failed.length) + ' ملف مش موجود' : '')) : 'تعذّر تجهيز البحث.';
        if (IDX && IDX.length) setTimeout(function () { inp.focus(); }, 50);
      });
    });
  }

  function favScreen() {
    screen('المحفوظات', function (v) {
      v.innerHTML = '';
      var a = favs();
      v.appendChild(el('<div class="ftpill">' + ar(a.length) + ' محفوظ</div>'));
      if (!a.length) {
        v.appendChild(el('<div class="fthint">لسه مفيش حاجة محفوظة. من نتايج البحث دوس «احفظ» على اللي يعجبك.</div>'));
        return;
      }
      a.forEach(function (h, i) {
        var card = el('<div class="ftcard" style="margin:6px 0"><div class="ftq">' + esc(vrefs(h.q)) + '</div><div class="fta">' + esc(vrefs(h.a)) + '</div>' + (h.sec ? '<div class="ftsec">' + esc(h.sec) + '</div>' : '') + '</div>');
        var del = el('<button class="ftbtn ghost" style="width:auto;padding:6px 12px;margin:0;font-size:13px">امسح</button>');
        del.onclick = function () {
          var arr = favs(); arr.splice(i, 1); favSave(arr); rerun(favScreen);
        };
        card.appendChild(del);
        v.appendChild(card);
      });
      var clr = el('<button class="ftbtn ghost">امسح كل المحفوظات</button>');
      clr.onclick = function () { favSave([]); rerun(favScreen); };
      v.appendChild(clr);
    });
  }

  /* ---------- التسجيل ---------- */
  var registered = 0;
  function reg() {
    if (registered) return true;
    var arr = W.__FT_FEATURES;
    if (!arr) return false;
    arr.push({ key: 'ui_search', title: 'بحث شامل — كروت التطبيق', sub: 'دوّر في كل كروت التطبيق مرة واحدة', run: main });
    registered = 1;
    return true;
  }
  if (!reg()) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', reg);
    var tries = 0, t = setInterval(function () { if (reg() || ++tries > 200) clearInterval(t); }, 50);
  }
})();
