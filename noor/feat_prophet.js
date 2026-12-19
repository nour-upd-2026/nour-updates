/* صفحة كاملة لكل نبي + كل ملك + إبليس والشياطين، وفيها خمسة أقسام:
   قصصه · أحاديثه · حياته بالترتيب · أسئلته · تفاصيله.
   كل حاجة بتتبني من بيانات التطبيق نفسها (٧٨ ألف كارت + ٢٢٣٥ قسم) — مفيش محتوى مختلق. */
(function () {
  'use strict';
  var W = window;
  if (W.__NOOR_PROPHET__) return;
  W.__NOOR_PROPHET__ = 1;

  function el(h) { var d = document.createElement('div'); d.innerHTML = String(h).trim(); return d.firstChild; }
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ar(n) { try { return Number(n).toLocaleString('ar-EG'); } catch (e) { return String(n); } }

  var PROPHETS = [
    'آدم', 'إدريس', 'نوح', 'هود', 'صالح', 'إبراهيم', 'لوط', 'إسماعيل', 'إسحاق', 'يعقوب',
    'يوسف', 'أيوب', 'شعيب', 'موسى', 'هارون', 'ذو الكفل', 'داود', 'سليمان', 'إلياس', 'اليسع',
    'يونس', 'زكريا', 'يحيى', 'عيسى', 'محمد'
  ];
  var ANGELS = ['جبريل', 'ميكائيل', 'إسرافيل', 'ملك الموت', 'منكر ونكير', 'رضوان', 'مالك', 'الكرام الكاتبون', 'حملة العرش', 'الحفظة'];
  var OTHERS = ['إبليس', 'الشياطين'];

  var TABS = [
    { k: 'stories', name: 'قصصه', words: ['قصص', 'قصة', 'حكاية'] },
    { k: 'hadith', name: 'أحاديثه', words: ['حديث', 'أحاديث', 'البخاري', 'مسلم', 'سنن'] },
    { k: 'life', name: 'حياته بالترتيب', words: ['حياة', 'من أول', 'ترتيب', 'زمن', 'نشأة', 'مولد', 'وفاة'] },
    { k: 'qa', name: 'أسئلته', words: [] },
    { k: 'details', name: 'تفاصيله', words: ['تفاصيل', 'صفات', 'شكل', 'أسماء', 'كنية', 'لقب', 'أهل', 'عائلة'] }
  ];

  var IDX = null;
  function buildIndex(onProg) {
    if (IDX) return IDX;
    var K = W.MCQ_K || {}, SEC = W.SECTIONS || {}, out = [];
    var kinds = Object.keys(K);
    for (var ki = 0; ki < kinds.length; ki++) {
      var kind = kinds[ki], b = K[kind], s = b.s || [], rows = b.r || [], sk = SEC[kind] || [];
      for (var i = 0; i < rows.length; i++) {
        var r = rows[i];
        if (!r) continue;
        var q = s[r[1]] || '', a = s[r[2]] || '', src = r[6] >= 0 ? (s[r[6]] || '') : '';
        if (!q || !a) continue;
        out.push({ q: q, a: a, src: src, sec: sk[i * 2 + 1] != null ? String(sk[i * 2 + 1]) : '', expl: r[4] >= 0 ? (s[r[4]] || '') : '' });
      }
      if (onProg) onProg(ki + 1, kinds.length);
    }
    IDX = out;
    return out;
  }

  function secNameById() {
    var M = W.SECMETA || {}, map = {};
    (M.k || []).forEach(function (x) { map[String(x[0])] = x[1]; });
    (M.p || []).forEach(function (x) { map[String(x[0])] = x[1]; });
    return map;
  }

  /* مطابقة الاسم ككلمة، مش جوه كلمة تانية:
     «صالح» متطابقش «الصالحات»، لكن تتطابق «صالحاً» و«وصالح» و«صالحه». */
  var ALLOWED_BEFORE = ' وبلفك';
  var ALLOWED_AFTER = ['ه', 'ها', 'هم', 'هما', 'نا', 'كم', 'ي', 'ين', 'ان'];
  function nameIn(text, name) {
    if (!text) return false;
    var i = text.indexOf(name);
    while (i >= 0) {
      var before = i === 0 ? ' ' : text.charAt(i - 1);
      var after = text.substr(i + name.length, 4);
      var okBefore = ALLOWED_BEFORE.indexOf(before) >= 0 || !/[\u0621-\u064A]/.test(before);
      /* «ال» التعريف قبل الاسم: الصالح ≠ صالح */
      if (okBefore && before === 'ل') {
        var pre = i >= 2 ? text.charAt(i - 2) : ' ';
        if (pre === 'ا' || pre === 'أ' || pre === 'إ') okBefore = false;
      }
      var okAfter = !/[\u0621-\u064A]/.test(after.charAt(0));
      if (!okAfter) {
        for (var k = 0; k < ALLOWED_AFTER.length; k++) {
          var sfx = ALLOWED_AFTER[k];
          if (after.indexOf(sfx) === 0) {
            var nxt = after.charAt(sfx.length);
            if (!nxt || !/[\u0621-\u064A]/.test(nxt)) { okAfter = true; break; }
          }
        }
      }
      if (okBefore && okAfter) return true;
      i = text.indexOf(name, i + 1);
    }
    return false;
  }

  function matches(c, name) {
    return nameIn(c.q, name) || (c.sec && nameIn(c.sec, name));
  }

  function screen(title, build) {
    var ov = el('<div class="ftov"></div>');
    var bar = el('<div class="ftbar"><button class="ftback">\u2039</button><div class="fttitle">' + esc(title) + '</div><button class="ftx">\u00D7</button></div>');
    var body = el('<div class="ftbody"></div>');
    ov.appendChild(bar); ov.appendChild(body);
    document.body.appendChild(ov);
    var stack = W.__PROPHET_STACK = W.__PROPHET_STACK || [];
    stack.push(ov);
    bar.querySelector('.ftback').onclick = function () { if (ov.parentNode) ov.parentNode.removeChild(ov); };
    bar.querySelector('.ftx').onclick = function () { while (stack.length) { var o = stack.pop(); if (o && o.parentNode) o.parentNode.removeChild(o); } };
    build(body);
    return ov;
  }

  function showCard(c, name) {
    screen(c.q.slice(0, 40), function (v) {
      var card = el('<div class="ftcard"></div>');
      card.appendChild(el('<div class="ftq">' + esc(c.q) + '</div>'));
      card.appendChild(el('<div class="fta">' + esc(c.a) + '</div>'));
      if (c.expl) card.appendChild(el('<div class="exp">' + esc(c.expl) + '</div>'));
      if (c.src) card.appendChild(el('<div class="fthint">المصدر: ' + esc(c.src) + '</div>'));
      if (c.sec) card.appendChild(el('<div class="fthint">القسم: ' + esc(c.sec) + '</div>'));
      v.appendChild(card);
      var bar = el('<div class="ftrows"></div>');
      var b = el('<button class="ftbtn">نسخ</button>');
      b.onclick = function () {
        var t = c.q + '\n' + c.a + (c.src ? '\nالمصدر: ' + c.src : '') + '\n— نور الإيمان';
        try { if (navigator.clipboard) navigator.clipboard.writeText(t); } catch (e) {}
        b.textContent = 'اتنسخ ✓';
        setTimeout(function () { b.textContent = 'نسخ'; }, 1400);
      };
      var s2 = el('<button class="ftbtn">مشاركة</button>');
      s2.onclick = function () {
        var t = c.q + '\n' + c.a + (c.src ? '\nالمصدر: ' + c.src : '') + '\n— نور الإيمان';
        try { if (navigator.share) navigator.share({ title: name, text: t }); else if (navigator.clipboard) navigator.clipboard.writeText(t); } catch (e) {}
      };
      bar.appendChild(b); bar.appendChild(s2);
      v.appendChild(bar);
    });
  }

  function personPage(name) {
    screen(name, function (v) {
      v.appendChild(el('<div class="fthint">بنجهّز صفحة ' + esc(name) + '…</div>'));
      setTimeout(function () {
        var all = buildIndex();
        var mine = all.filter(function (c) { return matches(c, name); });
        v.innerHTML = '';
        v.appendChild(el('<div class="fthint">' + ar(mine.length) + ' كارت عن ' + esc(name) + ' في التطبيق · خمسة أقسام تحت</div>'));

        var tabsBox = el('<div class="ftrows"></div>');
        var listBox = el('<div class="ftlist"></div>');
        var cur = 0;

        function bucketOf(c, words) {
          if (!words.length) return true;
          for (var i = 0; i < words.length; i++) {
            if ((c.sec && c.sec.indexOf(words[i]) >= 0) || c.q.indexOf(words[i]) >= 0) return true;
          }
          return false;
        }

        function render() {
          listBox.innerHTML = '';
          var words = TABS[cur].words;
          var items;
          if (TABS[cur].k === 'qa') {
            items = mine.filter(function (c) {
              return !TABS.slice(0, 3).some(function (t) { return bucketOf(c, t.words); }) && !bucketOf(c, TABS[4].words);
            });
          } else {
            items = mine.filter(function (c) { return bucketOf(c, words); });
          }
          if (!items.length) {
            listBox.appendChild(el('<div class="ftcard"><div class="fthint">مفيش محتوى في قسم «' + esc(TABS[cur].name) + '» لسه لـ' + esc(name) + ' — ده محتاج شغل من وكيل المحتوى.</div></div>'));
            return;
          }
          items.slice(0, 300).forEach(function (c) {
            var row = el('<div class="ftrow"><div class="ftrowt">' + esc(c.q.slice(0, 120)) + '</div>' +
              '<div class="fthint">' + esc(c.a.slice(0, 110)) + '…</div></div>');
            row.onclick = function () { showCard(c, name); };
            listBox.appendChild(row);
          });
          if (items.length > 300) listBox.appendChild(el('<div class="fthint">… وفيه ' + ar(items.length - 300) + ' كارت كمان. استخدم البحث.</div>'));
        }

        TABS.forEach(function (t, i) {
          var n;
          if (t.k === 'qa') {
            n = mine.filter(function (c) {
              return !TABS.slice(0, 3).some(function (x) { return bucketOf(c, x.words); }) && !bucketOf(c, TABS[4].words);
            }).length;
          } else {
            n = mine.filter(function (c) { return bucketOf(c, t.words); }).length;
          }
          var b = el('<button class="ftbtn' + (i === 0 ? ' on' : '') + '">' + esc(t.name) + ' (' + ar(n) + ')</button>');
          b.onclick = function () {
            cur = i;
            Array.prototype.forEach.call(tabsBox.children, function (x) { x.className = 'ftbtn'; });
            b.className = 'ftbtn on';
            render();
          };
          tabsBox.appendChild(b);
        });

        var inp = el('<input class="ftin" type="search" placeholder="دوّر جوه اللي عن ' + esc(name) + '…" />');
        inp.oninput = function () {
          var q = String(inp.value || '').trim();
          if (!q) { render(); return; }
          listBox.innerHTML = '';
          var hits = mine.filter(function (c) { return c.q.indexOf(q) >= 0 || c.a.indexOf(q) >= 0; }).slice(0, 200);
          hits.forEach(function (c) {
            var row = el('<div class="ftrow"><div class="ftrowt">' + esc(c.q.slice(0, 120)) + '</div><div class="fthint">' + esc(c.a.slice(0, 110)) + '…</div></div>');
            row.onclick = function () { showCard(c, name); };
            listBox.appendChild(row);
          });
          if (!hits.length) listBox.appendChild(el('<div class="fthint">مفيش نتيجة</div>'));
        };

        v.appendChild(tabsBox);
        v.appendChild(inp);
        v.appendChild(listBox);
        render();
      }, 60);
    });
  }

  function listScreen(title, names) {
    screen(title, function (v) {
      var inp = el('<input class="ftin" type="search" placeholder="دوّر بالاسم…" />');
      var list = el('<div class="ftlist"></div>');
      v.appendChild(inp); v.appendChild(list);
      function render(q) {
        list.innerHTML = '';
        var n = 0;
        names.forEach(function (nm) {
          if (q && nm.indexOf(q) < 0) return;
          n++;
          var row = el('<div class="ftrow"><div class="ftrowt">' + esc(nm) + '</div><div class="fthint">قصصه · أحاديثه · حياته · أسئلته · تفاصيله</div></div>');
          row.onclick = function () { personPage(nm); };
          list.appendChild(row);
        });
        if (!n) list.appendChild(el('<div class="fthint">مفيش اسم بالكلمة دي</div>'));
      }
      render('');
      inp.oninput = function () { render(String(inp.value || '').trim()); };
    });
  }

  function main() {
    screen('الأنبياء والملائكة', function (v) {
      v.appendChild(el('<div class="fthint">كل واحد ليه صفحة كاملة بخمسة أقسام: قصصه · أحاديثه · حياته بالترتيب · أسئلته · تفاصيله.</div>'));
      var box = el('<div class="ftlist"></div>');
      function item(t, sub, fn) {
        var r = el('<div class="ftrow"><div class="ftrowt">' + esc(t) + '</div><div class="fthint">' + esc(sub) + '</div></div>');
        r.onclick = fn;
        box.appendChild(r);
      }
      item('الأنبياء بالترتيب', ar(PROPHETS.length) + ' نبي — من آدم لمحمد ﷺ', function () { listScreen('الأنبياء بالترتيب', PROPHETS); });
      item('الملائكة', ar(ANGELS.length) + ' ملك', function () { listScreen('الملائكة', ANGELS); });
      item('إبليس والشياطين', ar(OTHERS.length) + ' باب', function () { listScreen('إبليس والشياطين', OTHERS); });
      v.appendChild(box);
    });
  }

  if (!W.__FT_FEATURES) W.__FT_FEATURES = [];
  W.__FT_FEATURES.push({ key: 'prophets', title: 'صفحة كل نبي', sub: 'خمسة أقسام لكل واحد', run: main });
})();
