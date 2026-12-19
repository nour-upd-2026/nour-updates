/* شات ذكي أوفلاين: يجاوب من كل محتوى التطبيق (كروت، أحاديث، أذكار، قصص، مكتبة القراءة، ألعاب، أقسام)
   من غير أي نت. بيفهم العامية شوية، بيفتكر آخر موضوع (أسئلة متتابعة)، وبيحط المصدر تحت كل نتيجة. */
(function () {
  'use strict';
  var W = window;
  if (W.__NOOR_CHATAI__) return;
  W.__NOOR_CHATAI__ = 1;

  function el(h) { var d = document.createElement('div'); d.innerHTML = String(h).trim(); return d.firstChild; }
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ar(n) { try { return Number(n).toLocaleString('ar-EG'); } catch (e) { return String(n); } }

  var DIAC = /[\u064B-\u065F\u0670\u06D6-\u06ED]/g;
  function norm(s) {
    return String(s || '').replace(DIAC, '')
      .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي')
      .replace(/[^\u0621-\u064A0-9a-zA-Z]+/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
  }

  var STOP = ('من في على عن الى الي ان انا انت هو هي هم احنا ايه ايش كيف ليه ليش مين وين اين متى كام كام عايز عاوز اريد ابغى '
    + 'قلي قولي قول لي احكي احكلي حكاية عايزه عاوزة ممكن يا الله ربنا سبحان تعالى ده دا دي دة كده كدا '
    + 'اكون يكون كانت كان فيه فيها هوه هما ليه يعني برضو كمان تاني تانية ازاي ليش ايه؟').split(/\s+/);

  function tokens(q) {
    return norm(q).split(' ').filter(function (t) { return t.length > 1 && STOP.indexOf(t) < 0; });
  }

  var INDEX = null;
  function buildIndex() {
    if (INDEX) return INDEX;
    var docs = [];
    var K = W.MCQ_K || {}, SEC = W.SECTIONS || {};
    Object.keys(K).forEach(function (k) {
      var b = K[k] || {}, s = b.s || [], rows = b.r || [];
      for (var i = 0; i < rows.length; i++) {
        var r = rows[i];
        if (!r) continue;
        var q = s[r[1]] || '', a = s[r[2]] || '';
        if (!q || !a) continue;
        docs.push({ t: q, body: a + ' ' + (r[4] >= 0 ? (s[r[4]] || '') : ''), src: r[6] >= 0 ? (s[r[6]] || '') : '', kind: 'كارت' });
      }
    });
    (W.QASAS || []).forEach(function (x) {
      if (x && x.title) docs.push({ t: x.title, body: x.body || '', src: 'قصص الأنبياء', kind: 'قصة' });
    });
    (W.G_READ || []).forEach(function (g) {
      (g.sections || []).forEach(function (s) {
        (s.cards || []).forEach(function (c) {
          docs.push({ t: c.t, body: c.b || '', src: c.src || g.name, kind: 'مكتبة' });
        });
      });
    });
    (W.GAMES || []).forEach(function (g) {
      docs.push({ t: g.name, body: (g.how || '') + ' ' + (g.player || ''), src: 'مكتبة الألعاب', kind: 'لعبة' });
    });
    var ADH = W.ADHKAR || W.ADHKAR_LIST || [];
    if (Array.isArray(ADH)) {
      ADH.forEach(function (a) {
        if (!a) return;
        var t = a.title || a.name || a.t || '';
        if (t) docs.push({ t: t, body: a.body || a.text || '', src: 'الأذكار', kind: 'ذكر' });
      });
    }
    INDEX = docs;
    return docs;
  }

  var lastTopic = null;

  function search(q) {
    var docs = buildIndex();
    var ts = tokens(q);
    if (!ts.length && lastTopic) ts = [lastTopic];
    if (!ts.length) return { hits: [], ts: ts };
    var out = [];
    for (var i = 0; i < docs.length; i++) {
      var d = docs[i];
      var nt = norm(d.t), nb = d.body ? norm(d.body) : '';
      var sc = 0;
      for (var j = 0; j < ts.length; j++) {
        var tk = ts[j];
        if (nt.indexOf(tk) >= 0) sc += 5;
        else if (nb.indexOf(tk) >= 0) sc += 1;
      }
      if (sc > 0) out.push({ d: d, sc: sc });
      if (out.length > 4000) break;
    }
    out.sort(function (a, b) { return b.sc - a.sc; });
    return { hits: out.slice(0, 6), ts: ts };
  }

  function quranHits(q) {
    try {
      var T = W.NOOR_QURAN_TOPIC;
      if (!T || typeof T.search !== 'function') return [];
      var res = T.search(q, { n: 5 });
      var list = [];
      if (res && Array.isArray(res.topics)) list = res.topics;
      else if (Array.isArray(res)) list = res;
      else if (res && Array.isArray(res.results)) list = res.results;
      return list.slice(0, 3).map(function (x) {
        var refs = String(x.refs || x.ref || '').split(' ').filter(Boolean).slice(0, 6);
        var lines = [];
        refs.forEach(function (r) {
          var parts = r.split(':');
          var s = parseInt(parts[0], 10), a = parseInt(parts[1], 10);
          var txt = '';
          try { if (T.ayahText) txt = T.ayahText(s, a) || ''; } catch (e) {}
          var ref = '';
          try {
            var sn = (W.SURA_NAMES || [])[s - 1];
            if (sn) ref = 'سورة ' + sn + ' — الآية ' + String(a).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.charAt(+d); });
          } catch (e) {}
          if (!ref) ref = r;
          if (txt) lines.push(txt + (ref ? ' (' + ref + ')' : ''));
        });
        return {
          t: 'موضوع قرآني: ' + (x.t || q) + ' — ' + (x.n || refs.length) + ' آية',
          body: lines.join('\n') || refs.join(' · '),
          src: 'فهرس القرآن الموضوعي',
          kind: 'آية'
        };
      });
    } catch (e) {}
    return [];
  }

  function answer(q) {
    var r = search(q);
    if (r.ts.length) lastTopic = r.ts[0];
    var qh = quranHits(q);
    if (qh.length) {
      r.hits = qh.map(function (x) {
        return { d: { t: x.t, body: x.body, src: x.src || 'القرآن الكريم', kind: x.kind || 'آية' }, sc: 99 };
      }).concat(r.hits);
    }
    if (!r.hits.length) {
      return { text: 'مالقيتش حاجة بالكلمة دي. جرّب تكتب اسم نبي، أو كلمة زي «الصبر» أو «ملك الموت» أو «دعاء الهم».', items: [] };
    }
    return { text: 'لقيت ' + ar(r.hits.length) + ' حاجة قريبة من سؤالك:', items: r.hits };
  }

  function screen(title, build) {
    var ov = el('<div class="ftov"></div>');
    var bar = el('<div class="ftbar"><button class="ftback">\u2039</button><div class="fttitle">' + esc(title) + '</div><button class="ftx">\u00D7</button></div>');
    var body = el('<div class="ftbody"></div>');
    ov.appendChild(bar); ov.appendChild(body);
    document.body.appendChild(ov);
    bar.querySelector('.ftback').onclick = function () { if (ov.parentNode) ov.parentNode.removeChild(ov); };
    bar.querySelector('.ftx').onclick = function () { if (ov.parentNode) ov.parentNode.removeChild(ov); };
    build(body, ov);
    return ov;
  }

  function main() {
    screen('اسأل نور', function (v) {
      v.appendChild(el('<div class="fthint">اسأل أي حاجة في الدين — بيجاوب من محتوى التطبيق نفسه، أوفلاين، وتحت كل إجابة مصدرها.</div>'));
      var log = el('<div class="ftlist"></div>');
      v.appendChild(log);
      var inp = el('<input class="ftin" type="text" placeholder="اكتب سؤالك… مثلاً: مين ملك الموت؟" />');
      var bar = el('<div class="ftrows"></div>');
      var send = el('<button class="ftbtn on">اسأل</button>');
      bar.appendChild(inp); bar.appendChild(send);
      v.appendChild(bar);

      var SUG = ['إيه قصة يوسف', 'دعاء الهم', 'ملك الموت', 'آيات عن الصبر', 'أحاديث عن النية', 'لعبة تقليب'];
      var sugBox = el('<div class="ftrows"></div>');
      SUG.forEach(function (s) {
        var b = el('<button class="ftbtn">' + esc(s) + '</button>');
        b.onclick = function () { inp.value = s; ask(); };
        sugBox.appendChild(b);
      });
      v.appendChild(sugBox);

      function ask() {
        var q = String(inp.value || '').trim();
        if (!q) return;
        log.appendChild(el('<div class="ftrow"><div class="ftrowt">' + esc(q) + '</div></div>'));
        var wait = el('<div class="fthint">بندوّر في المحتوى…</div>');
        log.appendChild(wait);
        setTimeout(function () {
          try { if (wait.parentNode) wait.parentNode.removeChild(wait); } catch (e) {}
          var a = answer(q);
          var card = el('<div class="ftcard"></div>');
          card.appendChild(el('<div class="fta">' + esc(a.text) + '</div>'));
          a.items.forEach(function (h) {
            var d = h.d;
            var item = el('<div class="ftrow"><div class="ftrowt">' + esc(d.t) + '</div>' +
              '<div class="fthint">' + esc(String(d.body || '').slice(0, 220)) + '</div>' +
              '<div class="fthint">' + esc(d.kind) + (d.src ? ' · المصدر: ' + esc(d.src) : '') + '</div></div>');
            card.appendChild(item);
          });
          log.appendChild(card);
          inp.value = '';
          try { v.scrollTop = v.scrollHeight; } catch (e) {}
        }, 30);
      }
      send.onclick = ask;
      inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') ask(); });
    });
  }

  if (!W.__FT_FEATURES) W.__FT_FEATURES = [];
  W.__FT_FEATURES.push({ key: 'chat_ai', title: 'اسأل نور (ذكاء اصطناعي)', sub: 'أوفلاين · من كل المحتوى', run: main });
})();
