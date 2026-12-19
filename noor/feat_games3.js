/* حزمة ألعاب ٣: الألعاب ٢١–٣٥ من ملف الخمسين
   ملف مستقل، ما بيعدّلش feat.js. المحتوى كله من بيانات التطبيق نفسه. */
(function () {
  'use strict';
  var W = window;
  if (W.__GAMES3__) return;
  W.__GAMES3__ = 1;

  /* ---------- أدوات ---------- */
  function el(h) { var d = document.createElement('div'); d.innerHTML = String(h).trim(); return d.firstChild; }
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ar(n) { try { return Number(n).toLocaleString('ar-EG'); } catch (e) { return String(n); } }
  function jget(k, d) { try { var v = W.localStorage.getItem(k); return (v === null || v === undefined) ? d : JSON.parse(v); } catch (e) { return d; } }
  function jset(k, v) { try { W.localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function خلط(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function نزّع(s) { return String(s || '').replace(/[\u064B-\u0652\u0670\u06D6-\u06ED\u08F0-\u08FF\u0610-\u061A\u0670]/g, ''); }
  function nz(s) { return نزّع(s); }
  function قص(s, n) { s = String(s || ''); return s.length > n ? s.slice(0, n - 1) + '…' : s; }
  function كلمات(s) { return String(s || '').replace(/\s+/g, ' ').trim().split(' ').filter(function (x) { return x.length > 0; }); }
  function يوم_اليوم() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }

  /* ---------- إطار الشاشة ---------- */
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

  /* مؤقت بيموت لوحده لو الشاشة اتقفلت (الهارنس بيقفل الشاشات ورا بعضها) */
  function مؤقت(box, fn, ms) {
    var id = setInterval(function () {
      if (!box || !box.parentNode || !document.body.contains(box)) { clearInterval(id); return; }
      try { fn(); } catch (e) { clearInterval(id); }
    }, ms);
    return id;
  }

  /* ---------- الخزنة والحالة ---------- */
  function خزنة() { return jget('feat.games3.purse', { عملات: 0, نقاط: 0 }); }
  function زوّد(عملات, نقاط) { var p = خزنة(); p.عملات = (p.عملات || 0) + عملات; p.نقاط = (p.نقاط || 0) + نقاط; jset('feat.games3.purse', p); return p; }
  function حالة(مفتاح) { return jget('feat.games3.' + مفتاح, { مستوى: 1, أفضل: 0 }); }
  function احفظ(مفتاح, s) { jset('feat.games3.' + مفتاح, s); }
  function نجوم(صح, غلط) { if (غلط === 0 && صح >= 4) return 3; if (غلط <= 2) return 2; return 1; }
  function شريط_نقاط(v, صح, غلط, دور, عدد) {
    var p = خزنة();
    v.appendChild(el('<div class="ftpill">' + ar(دور) + ' من ' + ar(عدد) + ' · ' + ar(صح) + ' صح · ' + ar(غلط) + ' غلط · ' + ar(p.عملات || 0) + ' عملة</div>'));
  }
  function نتيجة(v, عنوان, سطر, ن, بعد) {
    v.innerHTML = '';
    v.appendChild(el('<div class="ftcard"><div class="ftq">' + esc(عنوان) + '</div><div class="fta">' + esc(سطر) + '</div><div class="ftsec">نجوم ' + '★★★'.slice(0, ن) + ' · معاك ' + ar(خزنة().عملات || 0) + ' عملة</div></div>'));
    var b1 = el('<button class="ftbtn">جولة تانية</button>');
    b1.onclick = function () { try { بعد(); } catch (e) {} };
    var b2 = el('<button class="ftbtn ghost">رجوع</button>');
    b2.onclick = closeTop;
    v.appendChild(b1); v.appendChild(b2);
  }

  /* ---------- البيانات ---------- */
  function أذكار() { return (W.ADHKAR || []).filter(function (x) { return x && x.t; }); }
  function مجموعة(اسم) { return أذكار().filter(function (x) { return String(x.g || '').indexOf(اسم) >= 0; }); }
  function خطوات(جزء) { return (W.SALAH_STEPS || []).filter(function (x) { return x && (x.part || '') === جزء; }); }

  var HADQ = {}, HADW = {}, HADDONE = {};
  function حديث(ci, cb) {
    var H = W.__HAD || {};
    if (H[ci] && H[ci].length) return cb(H[ci]);
    HADW[ci] = HADW[ci] || [];
    HADW[ci].push(cb);
    if (HADQ[ci]) return;
    HADQ[ci] = 1;
    var sc = document.createElement('script');
    sc.src = 'data/hadith/h' + (ci < 10 ? '0' + ci : ci) + '.js';
    sc.onload = function () { HADDONE[ci] = 1; flush(ci); };
    sc.onerror = function () { flush(ci); };
    document.body.appendChild(sc);
  }
  function flush(ci) {
    var q = HADW[ci] || []; HADW[ci] = [];
    var H = W.__HAD || {}, arr = H[ci] || [];
    for (var i = 0; i < q.length; i++) { try { q[i](arr); } catch (e) {} }
  }
  function بنك_الحديث(v, cb) {
    حديث(0, function (arr) {
      if (!arr || !arr.length) {
        if (v) v.appendChild(el('<div class="fthint">الأحاديث بتتجهّز من ملف التطبيق. جرّب تفتح اللعبة تاني بعد لحظة.</div>'));
        return;
      }
      cb(arr);
    });
  }

  /* ================= ٢١) سلسلة الرواة ================= */
  var طبقات = ['الصحابي رضي الله عنه', 'التابعي', 'تابع التابعي', 'إمام الكتاب'];
  function سلسلة() {
    screen('سلسلة الرواة', function (v) {
      var st = حالة('sanad');
      بنك_الحديث(v, function (ب) {
        var الهدف = ب[Math.floor(Math.random() * ب.length)];
        var موضع = 0, أخطاء = 0;
        function ارسم() {
          v.innerHTML = '';
          v.appendChild(el('<div class="ftpill">المستوى ' + ar(st.مستوى) + ' · السلسلة ' + ar(Math.min(موضع, طبقات.length)) + ' من ' + ar(طبقات.length) + ' · ' + ar(أخطاء) + ' خطأ</div>'));
          v.appendChild(el('<div class="fthint">الإسناد سلسلة الرواة اللي نقلوا الحديث لحد قائله. ابدأ من الصحابي واطلع درجة درجة لحد إمام الكتاب. الحديث من ' + esc(الهدف.s) + '</div>'));
          var سطر = el('<div class="ftcard" style="line-height:2.2"></div>');
          v.appendChild(سطر);
          for (var k = 0; k < موضع; k++) سطر.appendChild(el('<div class="ftsec">' + ar(k + 1) + '. ' + esc(طبقات[k]) + ' ⟵</div>'));
          if (موضع === 0) سطر.appendChild(el('<div class="ftsec">لسه مفيش حلقات موصولة</div>'));
          var بلوكات = خلط(طبقات);
          if (st.مستوى >= 2) بلوكات = خلط(بلوكات.concat(['المتن (نص الحديث)', 'رقم الكتاب']));
          var box = el('<div style="display:flex;flex-wrap:wrap;gap:6px;margin:8px 0"></div>');
          v.appendChild(box);
          بلوكات.forEach(function (بلك) {
            var b = el('<button class="ftbtn ghost" style="padding:8px 10px;font-size:14px">' + esc(بلك) + '</button>');
            b.onclick = function () {
              if (بلك === طبقات[موضع]) {
                موضع++;
                if (موضع >= طبقات.length) {
                  var ن = نجوم(طبقات.length, أخطاء);
                  زوّد(6, 12);
                  if (أخطاء === 0 && st.مستوى < 3) st.مستوى++;
                  if (طبقات.length > st.أفضل) st.أفضل = طبقات.length;
                  احفظ('sanad', st);
                  نتيجة(v, 'الحديث وصل', الهدف.t + ' — ' + الهدف.s, ن, function () { closeTop(); سلسلة(); });
                } else ارسم();
              } else {
                أخطاء++;
                v.appendChild(el('<div class="fthint">مش الدور ده. الدور على «' + esc(طبقات[موضع]) + '».</div>'));
              }
            };
            box.appendChild(b);
          });
        }
        ارسم();
      });
    });
  }

  /* ================= ٢٢) صنّف الحديث ================= */
  var سلال = [
    { اسم: 'أخلاق', مواضيع: ['الأخلاق', 'القلب', 'بر الوالدين', 'الصدق', 'الصبر'] },
    { اسم: 'علم', مواضيع: ['العلم', 'القرآن'] },
    { اسم: 'معاملات', مواضيع: ['البيع', 'الأسرة', 'الطعام والشراب'] },
    { اسم: 'عبادات', مواضيع: ['الصلاة', 'الطهارة', 'الزكاة', 'الصيام', 'الحج', 'الأذكار', 'الدعاء'] }
  ];
  var سلة_الحديث = null;
  function خريطة_السلال() {
    if (سلة_الحديث) return سلة_الحديث;
    var TP = W.HAD_TOPICS || {}, خريطة = {};
    سلال.forEach(function (س) {
      س.مواضيع.forEach(function (م) {
        (TP[م] || []).forEach(function (i) { if (i < 500 && خريطة[i] === undefined) خريطة[i] = س.اسم; });
      });
    });
    سلة_الحديث = خريطة;
    return خريطة;
  }
  function صنّف() {
    screen('صنّف الحديث', function (v) {
      بنك_الحديث(v, function (ب) {
        var خريطة = خريطة_السلال();
        var فهرس = Object.keys(خريطة).map(Number);
        if (فهرس.length < 8) { v.appendChild(el('<div class="fthint">تصنيفات الأحاديث مش متحمّلة كفاية دلوقتي.</div>')); return; }
        var طابور = [];
        سلال.forEach(function (س) {
          var f = فهرس.filter(function (i) { return خريطة[i] === س.اسم; });
          طابور = طابور.concat(خلط(f).slice(0, 2));
        });
        طابور = خلط(طابور);
        var صح = 0, غلط = 0, دور = 0, باقي = 60, شغال = 1;
        var ساعة = مؤقت(v, function () {
          if (!شغال) return;
          باقي--;
          var t = v.querySelector('.ftclock');
          if (t) t.textContent = ar(باقي) + ' ثانية';
          if (باقي <= 0) { شغال = 0; خلص(); }
        }, 1000);
        function ارسم() {
          if (!شغال) return;
          v.innerHTML = '';
          v.appendChild(el('<div class="ftpill ftclock">' + ar(باقي) + ' ثانية</div>'));
          شريط_نقاط(v, صح, غلط, دور, طابور.length);
          if (دور >= طابور.length) { شغال = 0; return خلص(); }
          var i = طابور[دور];
          var ح = ب[i];
          v.appendChild(el('<div class="ftcard"><div class="ftq" style="line-height:1.9">' + esc(قص(ح.t, 400)) + '</div><div class="ftsec">' + esc(ح.s) + '</div></div>'));
          v.appendChild(el('<div class="fthint">ارمي البطاقة في السلة الصح.</div>'));
          var box = el('<div style="display:flex;flex-wrap:wrap;gap:6px"></div>');
          v.appendChild(box);
          سلال.forEach(function (س) {
            var btn = el('<button class="ftbtn ghost" style="flex:1;min-width:45%">' + esc(س.اسم) + '</button>');
            btn.onclick = function () {
              if (س.اسم === خريطة[i]) { صح++; دور++; ارسم(); }
              else { غلط++; v.appendChild(el('<div class="fthint">البطاقة رجعتلك. الباب الأقرب ليها مش ده.</div>')); }
            };
            box.appendChild(btn);
          });
        }
        function خلص() {
          شغال = 0;
          var ن = نجوم(صح, غلط);
          زوّد(صح * 4, صح * 8);
          نتيجة(v, 'خلص الوقت', ar(صح) + ' صح و' + ar(غلط) + ' غلط من ' + ar(طابور.length), ن, function () { closeTop(); صنّف(); });
        }
        ارسم();
      });
    });
  }

  /* ================= ٢٣) حديث وموقف ================= */
  var مواقف = [
    { idx: 16, م: 'صاحبك وعدك بحاجة وجت الميعاد وما جاش، وهو كمان لما حد يسأله عن سر بيفضحه.', تصرف: ['أفكّره بالوعد وأسامحه وأحافظ على العشرة', 'أقطعه وأتكلم عليه قدام الناس'], صح_تصرف: 0 },
    { idx: 3, م: 'صاحبك بيسكت ويستحي لما حد بيتكلم وحش، فالناس بتقوله «إنت ضعيف».', تصرف: ['أقوله الحياء مش ضعف، ده جزء من الإيمان', 'أشجعه إنه يرد بنفس الأسلوب'], صح_تصرف: 0 },
    { idx: 11, م: 'واحد بيربي أخوه الصغير على الحياء، فحد قاله «سيبه، الرجولة مش كده».', تصرف: ['أقوله سيبه، الحياء من الإيمان', 'أوافقه وأشجعه يكسر حياءه'], صح_تصرف: 0 },
    { idx: 253, م: 'صحابك بيسألك: إيه أحب الأعمال لله عشان أبدأ بيها؟', تصرف: ['الصلاة في وقتها، وبعدها بر الوالدين', 'جمع الفلوس الأول وبعدين أعمل خير'], صح_تصرف: 0 },
    { idx: 23, م: 'حد شتم مسلم في الشارع، والناس اتقسمت بين مؤيد وساكت.', تصرف: ['أفكّر إن سب المسلم فسوق وأحاول أهدّي الموقف', 'أشجعه يقول أكتر عشان ياخد حقه'], صح_تصرف: 0 },
    { idx: 6, م: 'واحد بيقول: «أنا بحب النبي ﷺ، بس محبتي لوالدي أكبر».', تصرف: ['أوضّح إن محبة النبي مقدّمة على الوالد والولد والناس أجمعين', 'أسكت وأوافق عشان ما يزعلش'], صح_تصرف: 0 },
    { idx: 15, م: 'واحد قلق وقال: «كل الناس ظالمين، يعني إحنا هنتهلك؟»', تصرف: ['أوضّح إن الشرك هو الظلم العظيم اللي المقصود في الآية', 'أقوله الظلم مفيش منه فايدة'], صح_تصرف: 0 },
    { idx: 152, م: 'صحابك بيسأل: هو رزقي وأجلي بيتكتبوا إمتى؟', تصرف: ['أقول له إن الملك بيكتب الرزق والأجل والنوع قبل الخلق', 'أقوله محدش يعرف حاجة خالص'], صح_تصرف: 0 }
  ];
  function موقف() {
    screen('حديث وموقف', function (v) {
      بنك_الحديث(v, function (ب) {
        var صح = 0, غلط = 0, دور = 0, طابور = خلط(مواقف).slice(0, 6);
        function ارسم() {
          if (دور >= طابور.length) {
            var ن = نجوم(صح, غلط);
            زوّد(صح * 5, صح * 10);
            return نتيجة(v, 'خلصت المواقف', ar(صح) + ' صح من ' + ar(طابور.length), ن, function () { closeTop(); موقف(); });
          }
          var س = طابور[دور];
          var ح = ب[س.idx];
          if (!ح) { دور++; return ارسم(); }
          v.innerHTML = '';
          شريط_نقاط(v, صح, غلط, دور + 1, طابور.length);
          v.appendChild(el('<div class="ftcard"><div class="ftq" style="line-height:1.9">' + esc(س.م) + '</div></div>'));
          v.appendChild(el('<div class="fthint">اختار الحديث اللي يخص الموقف ده.</div>'));
          var خيارات = [ح.t];
          var محاولات = 0;
          while (خيارات.length < 3 && محاولات < 60) {
            محاولات++;
            var ع = ب[Math.floor(Math.random() * ب.length)];
            if (ع && ع.t && خيارات.indexOf(ع.t) < 0 && Math.abs(ع.t.length - ح.t.length) < 90) خيارات.push(ع.t);
          }
          خلط(خيارات).forEach(function (نص) {
            var b = el('<button class="ftbtn ghost" style="display:block;width:100%;margin:6px 0;text-align:right;line-height:1.8">' + esc(قص(نص, 170)) + '</button>');
            b.onclick = function () {
              if (نص !== ح.t) {
                غلط++;
                v.appendChild(el('<div class="fthint">مش الحديث ده. بص على الموقف تاني.</div>'));
                return;
              }
              v.innerHTML = '';
              v.appendChild(el('<div class="ftcard"><div class="ftq" style="line-height:1.9">' + esc(ح.t) + '</div><div class="ftsec">' + esc(ح.s) + '</div></div>'));
              v.appendChild(el('<div class="fthint">والحديث بيقول نعمل إيه في الموقف ده؟</div>'));
              خلط([0, 1]).forEach(function (k) {
                var س2 = س.تصرف[k];
                var b2 = el('<button class="ftbtn ghost" style="display:block;width:100%;margin:6px 0;text-align:right">' + esc(س2) + '</button>');
                b2.onclick = function () {
                  if (k === س.صح_تصرف) صح++; else غلط++;
                  دور++;
                  ارسم();
                };
                v.appendChild(b2);
              });
            };
            v.appendChild(b);
          });
        }
        ارسم();
      });
    });
  }

  /* ================= ٢٤) بطاقات الأربعين ================= */
  function الأربعين() {
    screen('بطاقات الأربعين', function (v) {
      بنك_الحديث(v, function (ب) {
        var st = jget('feat.games3.arbaeen', { done: {}, gold: {} });
        st.done = st.done || {}; st.gold = st.gold || {};
        function احفظ40() { jset('feat.games3.arbaeen', st); }
        function ارسم() {
          v.innerHTML = '';
          var خ = Object.keys(st.done).length, ذ = Object.keys(st.gold).length;
          v.appendChild(el('<div class="ftpill">' + ar(خ) + ' من ' + ar(Math.min(40, ب.length)) + ' خلصوا · ' + ar(ذ) + ' نسخة ذهبية</div>'));
          v.appendChild(el('<div class="fthint">كل حديث ٣ خطوات: اقرأ، رتّب، كمّل. لو خلصته من غير غلط تطلع نسخة ذهبية.</div>'));
          var شبكة = el('<div style="display:flex;flex-wrap:wrap;gap:6px"></div>');
          v.appendChild(شبكة);
          var حد = Math.min(40, ب.length);
          for (var i = 0; i < حد; i++) {
            var ذهبي = st.gold[i], خلص = st.done[i];
            var b = el('<button class="ftbtn' + (خلص ? '' : ' ghost') + '" style="min-width:44px;padding:8px;font-size:13px' + (ذهبي ? ';background:#f4c542;color:#1a2b22' : '') + '">' + ar(i + 1) + (ذهبي ? ' ★' : '') + '</button>');
            b.onclick = (function (ii) { return function () { كارت(ii); }; })(i);
            شبكة.appendChild(b);
          }
          if (ذ >= حد) {
            v.appendChild(el('<div class="ftcard"><div class="ftq">شهادة الأربعين</div><div class="fta">خلّصت ' + ar(حد) + ' حديث وكلهم ذهبيين. الألبوم كامل.</div></div>'));
          }
        }
        function كارت(i) {
          screen('حديث ' + ar(i + 1), function (v2) {
            var ح = ب[i];
            if (!ح) { v2.appendChild(el('<div class="fthint">الحديث مش موجود في الملف.</div>')); return; }
            var خطوة = 0, غلط = 0;
            function ارسم_خطوة() {
              v2.innerHTML = '';
              v2.appendChild(el('<div class="ftpill">خطوة ' + ar(خطوة + 1) + ' من ٣ · ' + ar(غلط) + ' غلط</div>'));
              if (خطوة === 0) {
                v2.appendChild(el('<div class="ftcard"><div class="ftq" style="line-height:1.9">' + esc(ح.t) + '</div><div class="ftsec">' + esc(ح.s) + '</div></div>'));
                var b = el('<button class="ftbtn">قريته</button>');
                b.onclick = function () { خطوة = 1; ارسم_خطوة(); };
                v2.appendChild(b);
                return;
              }
              var ك = كلمات(ح.t);
              if (خطوة === 1) {
                if (ك.length < 4) { خطوة = 2; return ارسم_خطوة(); }
                var بداية = Math.max(0, Math.min(ك.length - 4, Math.floor(ك.length / 2) - 2));
                var الهدف = ك.slice(بداية, بداية + 4);
                v2.appendChild(el('<div class="fthint">رتّب ٤ كلمات من الحديث زي ما هي في نصه.</div>'));
                var بناء = el('<div class="ftq" style="min-height:34px;line-height:2"></div>');
                v2.appendChild(بناء);
                var box = el('<div class="ftcard" style="line-height:2.4"></div>');
                v2.appendChild(box);
                var موضع = 0;
                خلط(الهدف).forEach(function (w) {
                  var b2 = el('<button class="ftbtn ghost" style="display:inline-block;margin:4px">' + esc(w) + '</button>');
                  b2.onclick = function () {
                    if (w === الهدف[موضع]) {
                      موضع++; b2.style.visibility = 'hidden';
                      بناء.appendChild(el('<span style="margin:2px">' + esc(w) + '</span>'));
                      if (موضع >= الهدف.length) { خطوة = 2; ارسم_خطوة(); }
                    } else { غلط++; v2.appendChild(el('<div class="fthint">مش الترتيب الصح. جرّب تاني.</div>')); }
                  };
                  box.appendChild(b2);
                });
                return;
              }
              /* كمّل */
              if (ك.length < 2) { خلص_الكارت(); return; }
              var م = Math.floor(Math.random() * ك.length);
              var الصح = ك[م];
              var ظاهر = ك.map(function (w, j) { return j === م ? '؟؟؟' : w; }).join(' ');
              v2.appendChild(el('<div class="fthint">كمّل الكلمة الناقصة.</div>'));
              v2.appendChild(el('<div class="ftcard"><div class="ftq" style="line-height:1.9">' + esc(ظاهر) + '</div><div class="ftsec">' + esc(ح.s) + '</div></div>'));
              var خيارات = [الصح];
              var محاولة = 0;
              while (خيارات.length < 3 && محاولة < 40) {
                محاولة++;
                var ع = كلمات(ب[Math.floor(Math.random() * ب.length)].t);
                var w2 = ع[Math.floor(Math.random() * ع.length)];
                if (w2 && خيارات.indexOf(w2) < 0) خيارات.push(w2);
              }
              خلط(خيارات).forEach(function (w) {
                var b3 = el('<button class="ftbtn ghost" style="display:block;width:100%;margin:6px 0">' + esc(w) + '</button>');
                b3.onclick = function () {
                  if (w === الصح) خلص_الكارت();
                  else { غلط++; v2.appendChild(el('<div class="fthint">مش دي الكلمة. الكلمة الصح كانت في الحديث اللي قريته.</div>')); }
                };
                v2.appendChild(b3);
              });
            }
            function خلص_الكارت() {
              st.done[i] = 1;
              if (غلط === 0) st.gold[i] = 1;
              احفظ40();
              زوّد(غلط === 0 ? 8 : 4, غلط === 0 ? 16 : 8);
              v2.innerHTML = '';
              v2.appendChild(el('<div class="ftcard"><div class="ftq">' + (غلط === 0 ? 'نسخة ذهبية ★' : 'خلصت الحديث') + '</div><div class="fta">' + esc(قص(ح.t, 120)) + '</div><div class="ftsec">' + esc(ح.s) + '</div></div>'));
              var b = el('<button class="ftbtn">رجوع للألبوم</button>');
              b.onclick = function () { closeTop(); ارسم(); };
              v2.appendChild(b);
            }
            ارسم_خطوة();
          });
        }
        ارسم();
      });
    });
  }

  /* ================= ٢٥) فقاعات التسبيح ================= */
  var أطقم_التسبيح = [
    { اسم: 'تسبيح بعد الصلاة', بنود: [{ نص: 'سُبْحَانَ اللَّهِ', هدف: 33 }, { نص: 'الْحَمْدُ لِلَّهِ', هدف: 33 }, { نص: 'اللَّهُ أَكْبَر', هدف: 33 }] },
    { اسم: 'تكبير واستغفار', بنود: [{ نص: 'لَا إِلَهَ إِلَّا اللَّهُ', هدف: 33 }, { نص: 'أَسْتَغْفِرُ اللَّهَ', هدف: 33 }] }
  ];
  function فقاعات() {
    screen('فقاعات التسبيح', function (v) {
      var طقم = 0, عدادات = {}, صح = 0, مؤقت_مفعل = 0, باقي = 60;
      function تهيئة() {
        عدادات = {};
        أطقم_التسبيح[طقم % أطقم_التسبيح.length].بنود.forEach(function (ب) { عدادات[ب.نص] = 0; });
      }
      تهيئة();
      var ساحة = el('<div style="position:relative;height:300px;overflow:hidden;border-radius:14px;background:rgba(255,255,255,.04)"></div>');
      var هيدر = el('<div></div>');
      v.appendChild(هيدر); v.appendChild(ساحة);
      function ارسم_هيدر() {
        هيدر.innerHTML = '';
        var ط = أطقم_التسبيح[طقم % أطقم_التسبيح.length];
        هيدر.appendChild(el('<div class="ftpill">' + esc(ط.اسم) + ' · معاك ' + ar(خزنة().عملات || 0) + ' عملة</div>'));
        var سطر = '';
        ط.بنود.forEach(function (ب) { سطر += ب.نص + ': ' + ar(عدادات[ب.نص] || 0) + ' من ' + ar(ب.هدف) + ' — '; });
        هيدر.appendChild(el('<div class="fthint">' + esc(سطر.replace(/ — $/, '')) + '</div>'));
        if (مؤقت_مفعل) هيدر.appendChild(el('<div class="ftpill">' + ar(باقي) + ' ثانية</div>'));
      }
      ارسم_هيدر();
      var وضع = el('<div style="display:flex;gap:6px;margin:6px 0"></div>');
      var tog = el('<button class="ftpill">مؤقت ٦٠ ثانية</button>');
      tog.onclick = function () { مؤقت_مفعل = مؤقت_مفعل ? 0 : 1; باقي = 60; ارسم_هيدر(); };
      وضع.appendChild(tog);
      v.appendChild(وضع);
      function طقم_خلص() {
        var ط = أطقم_التسبيح[طقم % أطقم_التسبيح.length];
        var خلص = ط.بنود.every(function (ب) { return (عدادات[ب.نص] || 0) >= ب.هدف; });
        if (خلص) {
          طقم++; صح++;
          زوّد(10, 20);
          تهيئة();
          ارسم_هيدر();
        }
      }
      مؤقت(v, function () {
        var ط = أطقم_التسبيح[طقم % أطقم_التسبيح.length];
        var متاح = ط.بنود.filter(function (ب) { return (عدادات[ب.نص] || 0) < ب.هدف; });
        if (!متاح.length) return طقم_خلص();
        var بند = متاح[Math.floor(Math.random() * متاح.length)];
        var فق = el('<div role="button" tabindex="0" style="position:absolute;bottom:-40px;padding:10px 12px;border-radius:20px;background:rgba(37,208,140,.18);border:1px solid rgba(126,224,184,.5);color:#dff7ea;font-size:13px;cursor:pointer;white-space:nowrap">' + esc(بند.نص) + '</div>');
        فق.style.left = (5 + Math.floor(Math.random() * 55)) + '%';
        var y = -40;
        ساحة.appendChild(فق);
        var حركة = setInterval(function () {
          if (!فق.parentNode) { clearInterval(حركة); return; }
          y -= 1.6;
          فق.style.bottom = y + 'px';
          if (y < -320) { clearInterval(حركة); if (فق.parentNode) فق.parentNode.removeChild(فق); }
        }, 50);
        فق.onclick = function () {
          clearInterval(حركة);
          if (فق.parentNode) فق.parentNode.removeChild(فق);
          عدادات[بند.نص] = (عدادات[بند.نص] || 0) + 1;
          ارسم_هيدر();
          طقم_خلص();
        };
        فق.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } };
      }, 800);
      مؤقت(v, function () {
        if (!مؤقت_مفعل) return;
        باقي--;
        if (باقي <= 0) {
          مؤقت_مفعل = 0;
          v.appendChild(el('<div class="ftcard"><div class="ftq">خلص الوقت</div><div class="fta">سبّحت ' + ar(صح) + ' طقم كامل</div><div class="ftsec">معاك ' + ar(خزنة().عملات || 0) + ' عملة</div></div>'));
          باقي = 60;
          return;
        }
        ارسم_هيدر();
      }, 1000);
    });
  }

  /* ================= ٢٦) مواقف الدعاء ================= */
  var حالات_الدعاء = [
    { حالة: 'لسه صاحي من النوم', مجموعة: 'أذكار الاستيقاظ من النوم' },
    { حالة: 'داخل الحمام', مجموعة: 'دعاء دخول الخلاء' },
    { حالة: 'خارج من البيت', مجموعة: 'الذكر عند الخروج من المنزل' },
    { حالة: 'مسافر وراكب', مجموعة: 'دعاء السفر' },
    { حالة: 'عطست', مجموعة: 'دعاء العطاس' },
    { حالة: 'قبل ما تاكل', مجموعة: 'الدعاء قبل الطعام' },
    { حالة: 'رايح تنام', مجموعة: 'أذكار النوم' },
    { حالة: 'خلصت وضوء', مجموعة: 'الذكر بعد الفراغ من الوضوء' },
    { حالة: 'داخل المسجد', مجموعة: 'دعاء دخول المسجد' }
  ];
  function مواقف_الدعاء() {
    screen('مواقف الدعاء', function (v) {
      var متاح = حالات_الدعاء.filter(function (ح) { return مجموعة(ح.مجموعة).length > 0; });
      if (متاح.length < 3) { v.appendChild(el('<div class="fthint">ملف الأذكار مش متحمّل كفاية.</div>')); return; }
      var صح = 0, غلط = 0, دور = 0, طابور = خلط(متاح).slice(0, 6);
      function ارسم() {
        if (دور >= طابور.length) {
          var ن = نجوم(صح, غلط);
          زوّد(صح * 5, صح * 10);
          return نتيجة(v, 'خلصت المواقف', ar(صح) + ' صح من ' + ar(طابور.length), ن, function () { closeTop(); مواقف_الدعاء(); });
        }
        var ح = طابور[دور];
        var صح_النص = خلط(مجموعة(ح.مجموعة))[0];
        var خيارات = [صح_النص];
        var كل = خلط(أذكار());
        for (var i = 0; i < كل.length && خيارات.length < 3; i++) {
          if (كل[i].g !== صح_النص.g && خيارات.indexOf(كل[i]) < 0) خيارات.push(كل[i]);
        }
        v.innerHTML = '';
        شريط_نقاط(v, صح, غلط, دور + 1, طابور.length);
        v.appendChild(el('<div class="ftcard"><div class="ftq">' + esc(ح.حالة) + '</div><div class="ftsec">إيه الذكر اللي يتقال في الحالة دي؟</div></div>'));
        خلط(خيارات).forEach(function (ذ) {
          var b = el('<button class="ftbtn ghost" style="display:block;width:100%;margin:6px 0;text-align:right;line-height:1.8">' + esc(قص(ذ.t, 170)) + '</button>');
          b.onclick = function () {
            if (ذ !== صح_النص) { غلط++; v.appendChild(el('<div class="fthint">مش ده الذكر اللي للحالة دي.</div>')); return; }
            صح++; دور++;
            v.innerHTML = '';
            v.appendChild(el('<div class="ftcard"><div class="ftq" style="line-height:1.9">' + esc(صح_النص.t) + '</div><div class="ftsec">وقته: ' + esc(صح_النص.g) + '</div></div>'));
            var bb = el('<button class="ftbtn">اللي بعده</button>');
            bb.onclick = ارسم;
            v.appendChild(bb);
          };
          v.appendChild(b);
        });
      }
      ارسم();
    });
  }

  /* ================= ٢٧) حصن الصباح والمساء ================= */
  function حصن() {
    screen('حصن الصباح والمساء', function (v) {
      var بنود = مجموعة('أذكار الصباح والمساء');
      if (بنود.length < 6) { v.appendChild(el('<div class="fthint">أذكار الصباح والمساء مش متحمّلة.</div>')); return; }
      var st = jget('feat.games3.hisn', { صباح: [], مساء: [], حصون: 0 });
      st.صباح = st.صباح || []; st.مساء = st.مساء || []; st.حصون = st.حصون || 0;
      var جلسة = 'صباح';
      function احفظ() { jset('feat.games3.hisn', st); }
      function ارسم() {
        v.innerHTML = '';
        var بار = el('<div style="display:flex;gap:6px;margin:6px 0"></div>');
        ['صباح', 'مساء'].forEach(function (ج) {
          var b = el('<button class="ftpill' + (جلسة === ج ? ' on' : '') + '">' + ج + ' · ' + ar((st[ج] || []).length) + ' من ' + ar(بنود.length) + '</button>');
          b.onclick = function () { جلسة = ج; ارسم(); };
          بار.appendChild(b);
        });
        v.appendChild(بار);
        v.appendChild(el('<div class="ftpill">وادي الحصون: ' + ar(st.حصون) + ' حصن مضيء</div>'));
        var مبنى = el('<div style="display:flex;align-items:flex-end;flex-wrap:wrap;gap:3px;min-height:64px;padding:8px;border-radius:12px;background:rgba(255,255,255,.04)"></div>');
        v.appendChild(مبنى);
        var عدد = (st[جلسة] || []).length;
        for (var i = 0; i < بنود.length; i++) {
          var مبني = i < عدد;
          var نوع = i % 5 === 4 ? 'برج' : 'حيطة';
          مبنى.appendChild(el('<div title="' + (مبني ? نوع : 'لسه') + '" style="width:16px;height:' + (مبني ? (نوع === 'برج' ? 46 : 22) : 8) + 'px;border-radius:4px;background:' + (مبني ? '#25d08c' : 'rgba(255,255,255,.12)') + ';transition:all .3s"></div>'));
        }
        if (عدد >= بنود.length) {
          v.appendChild(el('<div class="ftcard"><div class="ftq">حصنك نوّر كله</div><div class="fta">خلصت أذكار ' + esc(جلسة) + ' كاملة.</div></div>'));
          if (!st['حفظ_' + جلسة + '_' + يوم_اليوم()]) {
            st.حصون++;
            st['حفظ_' + جلسة + '_' + يوم_اليوم()] = 1;
            احفظ();
            زوّد(12, 24);
          }
          var b2 = el('<button class="ftbtn">جلسة تانية</button>');
          b2.onclick = function () { جلسة = جلسة === 'صباح' ? 'مساء' : 'صباح'; ارسم(); };
          v.appendChild(b2);
          return;
        }
        v.appendChild(el('<div class="fthint">كل ذكر بتقوله بيبني حيطة أو برج. دوس على الذكر اللي قلته.</div>'));
        بنود.forEach(function (ذ, i) {
          if (i < عدد) return;
          var r = el('<div role="button" tabindex="0" class="ftrow"><span class="t">' + esc(ذ.t) + '</span><span class="c">قلته</span></div>');
          r.onclick = function () {
            st[جلسة].push(i);
            احفظ();
            زوّد(1, 2);
            ارسم();
          };
          r.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } };
          v.appendChild(r);
        });
      }
      ارسم();
    });
  }

  /* ================= ٢٨) يومي مع الأذكار ================= */
  var يوم_الأذكار = [
    { وقت: 'الصبح', مجموعة: 'أذكار الاستيقاظ من النوم' },
    { وقت: 'قبل الوضوء', مجموعة: 'الذكر قبل الوضوء' },
    { وقت: 'الخروج من البيت', مجموعة: 'الذكر عند الخروج من المنزل' },
    { وقت: 'دخول المسجد', مجموعة: 'دعاء دخول المسجد' },
    { وقت: 'قبل الأكل', مجموعة: 'الدعاء قبل الطعام' },
    { وقت: 'قبل النوم', مجموعة: 'أذكار النوم' }
  ];
  function يومي() {
    screen('يومي مع الأذكار', function (v) {
      var محطات = يوم_الأذكار.filter(function (م) { return مجموعة(م.مجموعة).length > 0; });
      if (محطات.length < 3) { v.appendChild(el('<div class="fthint">الأذكار مش متحمّلة كفاية.</div>')); return; }
      var st = jget('feat.games3.yawmi', { يوم: '', خلص: [], فايت: [] });
      if (st.يوم !== يوم_اليوم()) { st.يوم = يوم_اليوم(); st.خلص = []; }
      function احفظ() { jset('feat.games3.yawmi', st); }
      function ارسم() {
        v.innerHTML = '';
        var ن = st.خلص.length;
        v.appendChild(el('<div class="ftpill">يومك اتلوّن ' + ar(n) + ' من ' + ar(محطات.length) + '</div>'));
        var قوس = el('<div style="position:relative;height:70px;border-bottom:2px solid rgba(255,255,255,.12);margin-bottom:8px"></div>');
        v.appendChild(قوس);
        var شمس = el('<div style="position:absolute;bottom:-10px;width:26px;height:26px;border-radius:50%;background:#f4c542;box-shadow:0 0 18px #f4c542"></div>');
        شمس.style.left = Math.round((n / Math.max(1, محطات.length)) * 80) + '%';
        قوس.appendChild(شمس);
        محطات.forEach(function (م, i) {
          var خلص = st.خلص.indexOf(م.مجموعة) >= 0;
          var r = el('<div role="button" tabindex="0" class="ftrow"><span class="t">' + esc(م.وقت) + '<br><small style="opacity:.7">' + esc(م.مجموعة) + '</small></span><span class="c">' + (خلص ? '✔' : 'افتح') + '</span></div>');
          r.onclick = function () { محطة(م); };
          r.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } };
          v.appendChild(r);
        });
        if (n >= محطات.length) {
          v.appendChild(el('<div class="ftcard"><div class="ftq">يومك اتلوّن كله</div><div class="fta">خلّصت كل محطات اليوم.</div></div>'));
        } else {
          v.appendChild(el('<div class="fthint">المحطات الفاضية بتتحول لمهمة بكرة.</div>'));
        }
      }
      function محطة(م) {
        screen(م.وقت, function (v2) {
          var بنود = مجموعة(م.مجموعة);
          v2.appendChild(el('<div class="fthint">' + esc(م.مجموعة) + '</div>'));
          بنود.slice(0, 4).forEach(function (ذ) {
            v2.appendChild(el('<div class="ftcard"><div class="ftq" style="line-height:1.9">' + esc(قص(ذ.t, 220)) + '</div></div>'));
          });
          var b = el('<button class="ftbtn">قلته في وقته</button>');
          b.onclick = function () {
            if (st.خلص.indexOf(م.مجموعة) < 0) { st.خلص.push(م.مجموعة); احفظ(); زوّد(4, 8); }
            closeTop();
            ارسم();
          };
          v2.appendChild(b);
        });
      }
      ارسم();
    });
  }

  /* ================= ٢٩) دعاء مبعثر ================= */
  function مبعثر() {
    screen('دعاء مبعثر', function (v) {
      var قصار = أذكار().filter(function (x) { var ك = كلمات(x.t); return ك.length >= 3 && ك.length <= 9; });
      if (قصار.length < 5) { v.appendChild(el('<div class="fthint">الأدعية القصيرة مش متحمّلة.</div>')); return; }
      var st = حالة('mubathar');
      var صح = 0, غلط = 0, دور = 0, عدد = 6;
      function ارسم() {
        if (دور >= عدد) {
          var ن = نجوم(صح, غلط);
          زوّد(صح * 5, صح * 10);
          if (غلط <= 1 && st.مستوى < 3) st.مستوى++;
          احفظ('mubathar', st);
          return نتيجة(v, 'خلصت الأدعية', ar(صح) + ' صح من ' + ar(عدد), ن, function () { closeTop(); مبعثر(); });
        }
        var ذ = قصار[Math.floor(Math.random() * قصار.length)];
        var ك = كلمات(ذ.t);
        var بدون_تشكيل = st.مستوى >= 2;
        var عرض = بدون_تشكيل ? نزّع : function (x) { return x; };
        v.innerHTML = '';
        شريط_نقاط(v, صح, غلط, دور + 1, عدد);
        v.appendChild(el('<div class="fthint">' + esc(ذ.g) + ' — دوس على الكلمات بالترتيب.</div>'));
        var بناء = el('<div class="ftq" style="min-height:36px;line-height:2"></div>');
        v.appendChild(بناء);
        var box = el('<div class="ftcard" style="line-height:2.4"></div>');
        v.appendChild(box);
        var موضع = 0;
        var معروض = ك.slice();
        if (بدون_تشكيل) {
          var مزيف = [];
          var كل = أذكار();
          var محاولة = 0;
          while (مزيف.length < 2 && محاولة < 60) {
            محاولة++;
            var ع = كلمات(كل[Math.floor(Math.random() * كل.length)].t);
            var w = ع[Math.floor(Math.random() * ع.length)];
            if (w && معروض.map(nz).indexOf(nz(w)) < 0 && مزيف.map(nz).indexOf(nz(w)) < 0) مزيف.push(w);
          }
          معروض = معروض.concat(مزيف);
        }
        خلط(معروض).forEach(function (w) {
          var b = el('<button class="ftbtn ghost" style="display:inline-block;margin:4px">' + esc(عرض(w)) + '</button>');
          b.onclick = function () {
            if (nz(w) === nz(ك[موضع])) {
              موضع++;
              b.style.visibility = 'hidden';
              بناء.appendChild(el('<span style="margin:2px">' + esc(w) + '</span>'));
              if (موضع >= ك.length) {
                صح++;
                دور++;
                v.innerHTML = '';
                v.appendChild(el('<div class="ftcard"><div class="ftq" style="line-height:1.9">' + esc(ذ.t) + '</div><div class="ftsec">' + esc(ذ.g) + '</div></div>'));
                var bb = el('<button class="ftbtn">اللي بعده</button>');
                bb.onclick = ارسم;
                v.appendChild(bb);
              }
            } else {
              غلط++;
              v.appendChild(el('<div class="fthint">مش الكلمة اللي بعدها.</div>'));
            }
          };
          box.appendChild(b);
        });
      }
      ارسم();
    });
  }

  /* ================= ٣٠) بناء الدعاء ================= */
  var حاجات = [
    { اسم: 'لما أكون زعلان أو مهموم', مجموعة: 'دعاء الهم والحزن' },
    { اسم: 'لما أحس بخوف أو كرب', مجموعة: 'دعاء الكرب' },
    { اسم: 'عشان الدين', مجموعة: 'دعاء قضاء الدين' },
    { اسم: 'لمريض أعرفه', مجموعة: 'الدعاء للمريض في عيادته' }
  ];
  function بناء_الدعاء() {
    screen('بناء الدعاء', function (v) {
      var بدايات = مجموعة('دعاء الاستفتاح'), خواتيم = مجموعة('الصلاة على النبي بعد التشهد');
      var متاح = حاجات.filter(function (ح) { return مجموعة(ح.مجموعة).length > 0; });
      if (!بدايات.length || !خواتيم.length || !متاح.length) { v.appendChild(el('<div class="fthint">ملف الأدعية مش متحمّل كفاية.</div>')); return; }
      var ح = متاح[Math.floor(Math.random() * متاح.length)];
      var وسطيات = مجموعة(ح.مجموعة);
      var بداية = خلط(بدايات)[0], وسط = خلط(وسطيات)[0], خاتمة = خلط(خواتيم)[0];
      v.appendChild(el('<div class="ftpill">' + esc(ح.اسم) + '</div>'));
      v.appendChild(el('<div class="fthint">الدعاء بيتبني على ٣ أجزاء: ثناء أول، وبعدين طلب لحاجتك، وبعدين صلاة على النبي. كل جزء ذكر مأثور من التطبيق بنصه.</div>'));
      v.appendChild(el('<div class="ftcard"><div class="ftsec">١. البداية (ثناء) — ' + esc(بداية.g) + '</div><div class="ftq" style="line-height:1.9">' + esc(قص(بداية.t, 260)) + '</div></div>'));
      v.appendChild(el('<div class="ftcard"><div class="ftsec">٢. الطلب — ' + esc(وسط.g) + '</div><div class="ftq" style="line-height:1.9">' + esc(قص(وسط.t, 260)) + '</div></div>'));
      v.appendChild(el('<div class="ftcard"><div class="ftsec">٣. الخاتمة — ' + esc(خاتمة.g) + '</div><div class="ftq" style="line-height:1.9">' + esc(قص(خاتمة.t, 220)) + '</div></div>'));
      v.appendChild(el('<div class="fthint">البداية ثناء وتمجيد، والوسط سؤال لحاجتك، والخاتمة صلاة على النبي ﷺ، والترتيب ده هو اللي بيجمع الدعاء.</div>'));
      var سجل = jget('feat.games3.binaa', { عدد: 0 });
      var b = el('<button class="ftbtn">حفظت الدعاء ده</button>');
      b.onclick = function () {
        سجل.عدد = (سجل.عدد || 0) + 1;
        jset('feat.games3.binaa', سجل);
        زوّد(5, 10);
        v.appendChild(el('<div class="ftcard"><div class="ftq">اتحفظ</div><div class="fta">عندك ' + ar(سجل.عدد) + ' دعاء مبني</div></div>'));
        b.onclick = null;
        b.textContent = 'اتحفظ ✔';
      };
      v.appendChild(b);
      var b2 = el('<button class="ftbtn ghost">دعاء لحاجة تانية</button>');
      b2.onclick = function () { closeTop(); بناء_الدعاء(); };
      v.appendChild(b2);
    });
  }

  /* ================= ٣١) وضوء خطوة بخطوة ================= */
  function شكل(anim) {
    var T = { stand: 'none', raise: 'translateY(-6px)', ruku: 'rotate(70deg)', rise: 'rotate(0deg)', sujud: 'rotate(85deg) translateY(10px)', sit: 'rotate(20deg) translateY(6px)', salam: 'rotate(0deg) translateX(10px)' };
    var box = el('<div class="ftcard" style="height:92px;display:flex;align-items:center;justify-content:center"></div>');
    var fig = el('<div style="width:24px;height:46px;background:#6fe0a0;border-radius:10px;transition:all .45s"></div>');
    fig.style.transform = T[anim] || 'none';
    box.appendChild(fig);
    return box;
  }
  function وضوء() {
    screen('وضوء خطوة بخطوة', function (v) {
      var خط = خطوات('وضوء');
      if (خط.length < 4) { v.appendChild(el('<div class="fthint">خطوات الوضوء مش متحمّلة.</div>')); return; }
      var موضع = 0, غلط = 0;
      function ارسم() {
        v.innerHTML = '';
        v.appendChild(el('<div class="ftpill">خطوة ' + ar(Math.min(موضع + 1, خط.length)) + ' من ' + ar(خط.length) + ' · ' + ar(غلط) + ' غلط</div>'));
        if (موضع >= خط.length) {
          var ن = نجوم(خط.length, غلط);
          زوّد(8, 16);
          return نتيجة(v, 'خلص الوضوء', 'الشخصية خلّصت ' + ar(خط.length) + ' خطوة', ن, function () { closeTop(); وضوء(); });
        }
        var الهدف = خط[موضع];
        v.appendChild(شكل(موضع === 0 ? 'stand' : خط[موضع - 1].anim));
        v.appendChild(el('<div class="fthint">الخطوة الجاية إيه؟</div>'));
        var خيارات = [الهدف.title];
        var كل = خلط(خط);
        for (var i = 0; i < كل.length && خيارات.length < 3; i++) if (خيارات.indexOf(كل[i].title) < 0) خيارات.push(كل[i].title);
        خلط(خيارات).forEach(function (عنوان) {
          var b = el('<button class="ftbtn ghost" style="display:block;width:100%;margin:6px 0">' + esc(عنوان) + '</button>');
          b.onclick = function () {
            if (عنوان !== الهدف.title) {
              غلط++;
              v.appendChild(el('<div class="fthint">مش دي الخطوة اللي بعدها. ' + esc(قص(الهدف.how, 150)) + '</div>'));
              return;
            }
            موضع++;
            ارسم();
          };
          v.appendChild(b);
        });
        if (الهدف.say) v.appendChild(el('<div class="ftcard"><div class="ftsec">يتقال فيها</div><div class="ftq">' + esc(الهدف.say) + '</div></div>'));
      }
      ارسم();
    });
  }

  /* ================= ٣٢) رحلة الشمس ================= */
  var صلوات_اليوم = [
    { اسم: 'الفجر', ركعات: 2 },
    { اسم: 'الظهر', ركعات: 4 },
    { اسم: 'العصر', ركعات: 4 },
    { اسم: 'المغرب', ركعات: 3 },
    { اسم: 'العشاء', ركعات: 4 }
  ];
  function شمس() {
    screen('رحلة الشمس', function (v) {
      var موضع_مختار = -1, مواضع = [], غلط = 0;
      function ارسم() {
        v.innerHTML = '';
        v.appendChild(el('<div class="ftpill">' + ar(مواضع.filter(function (x) { return x; }).length) + ' من ' + ar(صلوات_اليوم.length) + ' · ' + ar(غلط) + ' غلط</div>'));
        v.appendChild(el('<div class="fthint">الشمس بتتحرك من الفجر للمغرب. حط كل صلاة في مكانها على القوس.</div>'));
        var قوس = el('<div style="position:relative;height:120px;margin:6px 0"></div>');
        v.appendChild(قوس);
        for (var i = 0; i < صلوات_اليوم.length; i++) {
          var س = صلوات_اليوم[i];
          var محل = مواضع[i];
          var خ = 4 + i * 19;
          var b = el('<button class="ftbtn' + (محل ? '' : ' ghost') + '" style="position:absolute;left:' + خ + '%;bottom:' + (محل ? 40 : 6) + 'px;padding:6px 8px;font-size:12px">' + ar(i + 1) + (محل ? ' · ' + esc(س.اسم) : '') + '</button>');
          b.onclick = (function (ii) { return function () { ضع(ii); }; })(i);
          قوس.appendChild(b);
        }
        var شمس_ = el('<div style="position:absolute;bottom:' + (مواضع.filter(function (x) { return x; }).length * 14 + 6) + 'px;left:6%;width:22px;height:22px;border-radius:50%;background:#f4c542;box-shadow:0 0 16px #f4c542;transition:all .4s"></div>');
        شمس_.style.left = (6 + مواضع.filter(function (x) { return x; }).length * 17) + '%';
        قوس.appendChild(شمس_);
        if (مواضع.filter(function (x) { return x; }).length >= صلوات_اليوم.length) {
          v.appendChild(el('<div class="ftcard"><div class="ftq">يوم صلاة كامل</div><div class="fta">الصلوات الخمس في أماكنها، والمجموع ١٧ ركعة في اليوم.</div></div>'));
          زوّد(10, 20);
          var bb = el('<button class="ftbtn">يوم تاني</button>');
          bb.onclick = function () { closeTop(); شمس(); };
          v.appendChild(bb);
          return;
        }
        var متاح = [];
        for (var k = 0; k < صلوات_اليوم.length; k++) if (!مواضع[k]) متاح.push(k);
        v.appendChild(el('<div class="fthint">اختار الصلاة اللي عايز تحطها.</div>'));
        var box = el('<div style="display:flex;flex-wrap:wrap;gap:6px"></div>');
        v.appendChild(box);
        متاح.forEach(function (k) {
          var س2 = صلوات_اليوم[k];
          var b2 = el('<button class="ftbtn' + (موضع_مختار === k ? '' : ' ghost') + '" style="padding:8px 10px">' + esc(س2.اسم) + ' · ' + ar(س2.ركعات) + ' ركعات</button>');
          b2.onclick = function () { موضع_مختار = k; ارسم(); };
          box.appendChild(b2);
        });
      }
      function ضع(slot) {
        if (موضع_مختار < 0) { v.appendChild(el('<div class="fthint">اختار الصلاة الأول من تحت.</div>')); return; }
        if (صلوات_اليوم[موضع_مختار].اسم !== صلوات_اليوم[slot].اسم) {
          غلط++;
          v.appendChild(el('<div class="fthint">مكانها مش هنا. الترتيب: الفجر ثم الظهر ثم العصر ثم المغرب ثم العشاء.</div>'));
          موضع_مختار = -1;
          return;
        }
        مواضع[slot] = 1;
        موضع_مختار = -1;
        زوّد(2, 4);
        ارسم();
      }
      ارسم();
    });
  }

  /* ================= ٣٣) وضعيات الصلاة ================= */
  var وضعيات = [
    { اسم: 'قيام', شكل: 'height:46px;width:22px' },
    { اسم: 'ركوع', شكل: 'height:22px;width:44px;transform:rotate(0deg)' },
    { اسم: 'سجود', شكل: 'height:16px;width:52px' },
    { اسم: 'جلوس', شكل: 'height:28px;width:34px' },
    { اسم: 'تسليم', شكل: 'height:46px;width:22px;transform:translateX(6px)' }
  ];
  function وضعية_لـ(anim) {
    if (anim === 'ruku') return 'ركوع';
    if (anim === 'sujud') return 'سجود';
    if (anim === 'sit') return 'جلوس';
    if (anim === 'salam') return 'تسليم';
    return 'قيام';
  }
  function وضعيات_لعبة() {
    screen('وضعيات الصلاة', function (v) {
      var خط = خطوات('صلاة');
      if (خط.length < 4) { v.appendChild(el('<div class="fthint">خطوات الصلاة مش متحمّلة.</div>')); return; }
      var صح = 0, غلط = 0, دور = 0, طابور = خلط(خط).slice(0, 6);
      function ارسم() {
        if (دور >= طابور.length) {
          var ن = نجوم(صح, غلط);
          زوّد(صح * 4, صح * 8);
          return نتيجة(v, 'خلصت الوضعيات', ar(صح) + ' صح من ' + ar(طابور.length), ن, function () { closeTop(); وضعيات_لعبة(); });
        }
        var س = طابور[دور];
        var الصح = وضعية_لـ(س.anim);
        v.innerHTML = '';
        شريط_نقاط(v, صح, غلط, دور + 1, طابور.length);
        v.appendChild(el('<div class="ftcard"><div class="ftq">' + esc(س.title) + '</div><div class="ftsec">إيه الوضعية في الجزء ده؟</div></div>'));
        var box = el('<div style="display:flex;flex-wrap:wrap;gap:8px;margin:8px 0"></div>');
        v.appendChild(box);
        وضعيات.forEach(function (و) {
          var b = el('<button class="ftbtn ghost" style="flex:1;min-width:30%;padding:8px"></button>');
          var ظل = el('<div style="margin:0 auto 6px;background:rgba(255,255,255,.18);border-radius:8px;' + و.شكل + '"></div>');
          b.appendChild(ظل);
          b.appendChild(el('<div style="font-size:13px">' + esc(و.اسم) + '</div>'));
          b.onclick = function () {
            if (و.اسم === الصح) {
              صح++; دور++;
              v.appendChild(el('<div class="fthint">صح ✔ — ' + esc(قص(س.how, 140)) + '</div>'));
              var bb = el('<button class="ftbtn">اللي بعده</button>');
              bb.onclick = ارسم;
              v.appendChild(bb);
            } else {
              غلط++;
              v.appendChild(el('<div class="fthint">مش دي الوضعية. ' + esc(قص(س.how, 140)) + '</div>'));
            }
          };
          box.appendChild(b);
        });
      }
      ارسم();
    });
  }

  /* ================= ٣٤) هل صلاتي صحيحة؟ ================= */
  function مواقف_الصحة() {
    var خط = خطوات('صلاة').concat(خطوات('وضوء'));
    var لازم = /واجب|فرض|شرط|ركن/;
    var سنة = /سنة|مستحب|يسنّونها|من السنة/;
    var out = [];
    خط.forEach(function (س) {
      var ن = String(س.note || '');
      if (!ن) return;
      var ب = لازم.test(ن) ? 'لازم' : (سنة.test(ن) ? 'سنة' : '');
      if (!ب) return;
      out.push({ عنوان: س.title, ملاحظة: ن, بين: ب });
    });
    return out;
  }
  function صحة() {
    screen('هل صلاتي صحيحة؟', function (v) {
      var كل = مواقف_الصحة();
      if (كل.length < 6) { v.appendChild(el('<div class="fthint">أحكام الصلاة مش متحمّلة كفاية.</div>')); return; }
      var صح = 0, غلط = 0, دور = 0, طابور = خلط(كل).slice(0, 8);
      function ارسم() {
        if (دور >= طابور.length) {
          var ن = نجوم(صح, غلط);
          زوّد(صح * 5, صح * 10);
          return نتيجة(v, 'خلصت المواقف', ar(صح) + ' صح من ' + ar(طابور.length), ن, function () { closeTop(); صحة(); });
        }
        var م = طابور[دور];
        v.innerHTML = '';
        شريط_نقاط(v, صح, غلط, دور + 1, طابور.length);
        v.appendChild(el('<div class="ftcard"><div class="ftq">واحد ساب: ' + esc(م.عنوان) + '</div><div class="ftsec">الصلاة تبقى صح من غيرها، ولا لازم يعملها؟</div></div>'));
        var b1 = el('<button class="ftbtn" style="display:block;width:100%;margin:6px 0">الصلاة صح من غيرها</button>');
        var b2 = el('<button class="ftbtn ghost" style="display:block;width:100%;margin:6px 0">لازم يعملها</button>');
        function رد(اختيار) {
          var الصح = م.بين === 'لازم';
          if (اختيار === الصح) صح++; else غلط++;
          دور++;
          v.innerHTML = '';
          v.appendChild(el('<div class="ftcard"><div class="ftq">' + (اختيار === الصح ? 'صح ✔' : 'مش دقيق') + '</div><div class="fta" style="line-height:1.8">' + esc(م.ملاحظة) + '</div><div class="ftsec">' + esc(م.عنوان) + '</div></div>'));
          var bb = el('<button class="ftbtn">اللي بعده</button>');
          bb.onclick = ارسم;
          v.appendChild(bb);
        }
        b1.onclick = function () { رد(false); };
        b2.onclick = function () { رد(true); };
        v.appendChild(b1); v.appendChild(b2);
      }
      ارسم();
    });
  }

  /* ================= ٣٥) مسجد الحي ================= */
  var أجزاء_المسجد = ['سور', 'باب', 'مئذنة', 'ساحة', 'مكتبة', 'بئر'];
  function مسجد() {
    screen('مسجد الحي', function (v) {
      var st = jget('feat.games3.masjid', { أيام: {}, أجزاء: 0 });
      st.أيام = st.أيام || {}; st.أجزاء = st.أجزاء || 0;
      var اليوم = يوم_اليوم();
      if (!st.أيام[اليوم]) st.أيام[اليوم] = [];
      function احفظ() { jset('feat.games3.masjid', st); }
      function ارسم() {
        v.innerHTML = '';
        var صليت = st.أيام[اليوم] || [];
        v.appendChild(el('<div class="ftpill">' + ar(صليت.length) + ' من ٥ صلوات النهارده · المسجد فيه ' + ar(st.أجزاء) + ' جزء</div>'));
        var مبنى = el('<div style="display:flex;align-items:flex-end;gap:4px;min-height:70px;padding:8px;border-radius:12px;background:rgba(255,255,255,.04)"></div>');
        v.appendChild(مبنى);
        var عدد = Math.min(أجزاء_المسجد.length, Math.max(1, st.أجزاء % (أجزاء_المسجد.length + 1)));
        for (var i = 0; i < أجزاء_المسجد.length; i++) {
          var فيه = i < عدد;
          مبنى.appendChild(el('<div style="flex:1;text-align:center;font-size:11px;color:' + (فيه ? '#7ee0b8' : 'rgba(255,255,255,.25)') + '"><div style="height:' + (فيه ? 40 : 8) + 'px;border-radius:4px;background:' + (فيه ? '#25d08c' : 'rgba(255,255,255,.12)') + ';margin-bottom:4px"></div>' + esc(أجزاء_المسجد[i]) + '</div>'));
        }
        v.appendChild(el('<div class="fthint">كل صلاة بتصليها بتضيف جزء للمسجد. لو غبت، المسجد بيقف مكانه ومفيش عقاب.</div>'));
        صلوات_اليوم.forEach(function (ص) {
          var خلص = صليت.indexOf(ص.اسم) >= 0;
          var r = el('<div role="button" tabindex="0" class="ftrow"><span class="t">' + esc(ص.اسم) + '</span><span class="c">' + (خلص ? '✔ صليت' : 'صليت') + '</span></div>');
          r.onclick = function () {
            if (خلص) return;
            st.أيام[اليوم].push(ص.اسم);
            st.أجزاء++;
            احفظ();
            زوّد(2, 4);
            ارسم();
          };
          r.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } };
          v.appendChild(r);
        });
        var أيام_كاملة = 0;
        Object.keys(st.أيام).forEach(function (ي) { if ((st.أيام[ي] || []).length >= 5) أيام_كاملة++; });
        if (أيام_كاملة >= 7) v.appendChild(el('<div class="ftcard"><div class="ftq">جامع أكبر</div><div class="fta">٧ أيام كاملة، والمسجد كبر.</div></div>'));
        else v.appendChild(el('<div class="fthint">' + ar(أيام_كاملة) + ' يوم كامل من ٧، وبعدهم يفتح جامع أكبر.</div>'));
      }
      ارسم();
    });
  }

  /* ---------- التسجيل ---------- */
  var FEATS = [
    { key: 'g21sanad', title: 'سلسلة الرواة', sub: 'وصّل الإسناد من الصحابي لإمام الكتاب', run: سلسلة },
    { key: 'g22sannif', title: 'صنّف الحديث', sub: 'ارمي الحديث في سلته قبل ما الوقت يخلص', run: صنّف },
    { key: 'g23mawqif', title: 'حديث وموقف', sub: 'موقف من الحياة، والحديث اللي يخصه', run: موقف },
    { key: 'g24arbaeen', title: 'بطاقات الأربعين', sub: 'ألبوم ٤٠ حديث والنسخة الذهبية', run: الأربعين },
    { key: 'g25fakaa', title: 'فقاعات التسبيح', sub: 'دوس على الفقاعات وكمّل العدد', run: فقاعات },
    { key: 'g26dua', title: 'مواقف الدعاء', sub: 'اختار الذكر الصح للحالة', run: مواقف_الدعاء },
    { key: 'g27hisn', title: 'حصن الصباح والمساء', sub: 'كل ذكر بيبني حيطة في حصنك', run: حصن },
    { key: 'g28yawmi', title: 'يومي مع الأذكار', sub: 'شمس بتتحرك، ويومك بيتلوّن', run: يومي },
    { key: 'g29mubathar', title: 'دعاء مبعثر', sub: 'رتّب كلمات الدعاء', run: مبعثر },
    { key: 'g30binaa', title: 'بناء الدعاء', sub: 'ثناء وطلب وصلاة على النبي', run: بناء_الدعاء },
    { key: 'g31wudu', title: 'وضوء خطوة بخطوة', sub: 'اختار الخطوة الجاية صح', run: وضوء },
    { key: 'g32shams', title: 'رحلة الشمس', sub: 'حط كل صلاة في مكانها على القوس', run: شمس },
    { key: 'g33wad3iyat', title: 'وضعيات الصلاة', sub: 'طابق الوضعية مع الجزء', run: وضعيات_لعبة },
    { key: 'g34sihha', title: 'هل صلاتي صحيحة؟', sub: 'مواقف وأحكام في الصلاة', run: صحة },
    { key: 'g35masjid', title: 'مسجد الحي', sub: 'صلاتك بتبني مسجد', run: مسجد }
  ];
  function سجّل() {
    var arr = W.__FT_FEATURES;
    if (!arr) return false;
    for (var i = 0; i < FEATS.length; i++) {
      var f = FEATS[i], has = false;
      for (var j = 0; j < arr.length; j++) if (arr[j] && arr[j].key === f.key) has = true;
      if (!has) arr.push(f);
    }
    return true;
  }
  if (!سجّل()) { var n = 0; var t = setInterval(function () { if (سجّل() || ++n > 200) clearInterval(t); }, 50); }
})();
