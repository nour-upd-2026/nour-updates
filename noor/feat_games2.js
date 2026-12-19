/* حزمة ألعاب ٢: الألعاب ١١–٢٠ من ملف الخمسين
   ملف مستقل، ما بيعدّلش feat.js. المحتوى كله من بيانات التطبيق نفسه. */
(function () {
  'use strict';
  var W = window;
  if (W.__GAMES2__) return;
  W.__GAMES2__ = 1;

  function el(h) { var d = document.createElement('div'); d.innerHTML = String(h).trim(); return d.firstChild; }
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ar(n) { try { return Number(n).toLocaleString('ar-EG'); } catch (e) { return String(n); } }
  function jget(k, d) { try { var v = W.localStorage.getItem(k); return (v === null || v === undefined) ? d : JSON.parse(v); } catch (e) { return d; } }
  function jset(k, v) { try { W.localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function خلط(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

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

  /* ---------- بطاقات المحتوى ---------- */
  var CARDS = null;
  function كل_البطاقات() {
    if (CARDS) return CARDS;
    var K = W.MCQ_K || {}, out = [];
    Object.keys(K).forEach(function (k) {
      var o = K[k];
      if (!o || !o.s || !o.r) return;
      var S = o.s;
      o.r.forEach(function (r) {
        if (!r || r[1] === undefined || r[2] === undefined) return;
        var q = S[r[1]] || '', a = S[r[2]] || '';
        if (q && a) out.push({ q: q, a: a });
      });
    });
    CARDS = out;
    return out;
  }
  function بطاقة(عنوان) {
    var all = كل_البطاقات(), i;
    for (i = 0; i < all.length; i++) if (all[i].q === عنوان) return all[i];
    for (i = 0; i < all.length; i++) if (all[i].q.indexOf(عنوان) === 0) return all[i];
    return null;
  }
  function نص(عنوان, احتياطي) { var c = بطاقة(عنوان); return c ? c.a : (احتياطي || ''); }

  /* ---------- الخزنة (نفس خزنة حزمة ١) ---------- */
  function خزنة() { return jget('feat.games1.purse', { عملات: 0, نقاط: 0 }); }
  function زوّد(عملات, نقاط) { var p = خزنة(); p.عملات += عملات; p.نقاط += نقاط; jset('feat.games1.purse', p); return p; }
  function نجوم(صح, غلط) { if (غلط === 0 && صح >= 5) return 3; if (غلط <= 2) return 2; return 1; }
  function شريط(v, صح, غلط, عنوان) {
    var p = خزنة();
    v.appendChild(el('<div class="ftpill">' + (عنوان ? esc(عنوان) + ' · ' : '') + ar(صح) + ' صح · ' + ar(غلط) + ' غلط · ' + ar(p.عملات) + ' عملة</div>'));
  }
  function نتيجة(v, صح, غلط, إعادة) {
    var ن = نجوم(صح, غلط), ج = زوّد(صح * 6, صح * 12);
    v.innerHTML = '';
    v.appendChild(el('<div class="ftcard"><div class="ftq">خلصت</div><div class="fta">' + ar(صح) + ' صح · ' + ar(غلط) + ' غلط</div><div class="ftsec">نجوم ' + '★★★'.slice(0, ن) + ' · معاك ' + ar(ج.عملات) + ' عملة</div></div>'));
    var b1 = el('<button class="ftbtn">تاني</button>');
    b1.onclick = إعادة;
    var b2 = el('<button class="ftbtn ghost">رجوع</button>');
    b2.onclick = closeTop;
    v.appendChild(b1); v.appendChild(b2);
  }

  /* ================= ١١) رحلة الهجرة ================= */
  var رحلة = [
    { مكان: 'مكة قبل الخروج', موقف: 'قريش اتفقت على قتله. تعمل إيه؟', خيارات: [['تخرج بالليل مع أبو بكر وتخلي علي في فراشك', 1], ['تستنى الصبح وتخرج في النور', 0]], صح: 'خرج النبي ﷺ وأبو بكر بالليل، وبات علي في فراشه ليردّ الأمانات.' },
    { مكان: 'غار ثور', موقف: 'المطاردين قريبين. تعمل إيه؟', خيارات: [['تستخبى في الغار تلات ليال لحد ما الهدوء يرجع', 1], ['تطلع على الطريق على طول', 0]], صح: 'اختبآ في غار ثور ثلاث ليالٍ، وعبد الله بن أبي بكر كان يجيب الأخبار.' },
    { مكان: 'الطريق', موقف: 'فيه طريقين: الطريق الساحلي الطويل، أو طريق قريش القصير.', خيارات: [['الطريق الساحلي الطويل', 1], ['طريق قريش القصير', 0]], صح: 'سلكوا طريق السواحل مع دليل، وعامر بن فهيرة كان يرعى الغنم على آثارهم.' },
    { مكان: 'خيمة أم معبد', موقف: 'عطش وجوع، والشاة مش بتدر لبن. تعمل إيه؟', خيارات: [['تطلب شاة من صاحبة الخيمة وتدعي لها', 1], ['تسيبها وتكمل', 0]], صح: 'مسح النبي ﷺ ضرع شاة لا لبن فيها فحلبته، وشربوا، وبقيت البركة.' },
    { مكان: 'سراقة', موقف: 'فارس بيلحقكم على فرس. تعمل إيه؟', خيارات: [['تأمنه وتسيب له أمان', 1], ['تستخبى وتستنى', 0]], صح: 'ساخت قوائم فرسه، فطلب الأمان فأمّنه النبي ﷺ وأسلم بعدها.' },
    { مكان: 'المدينة', موقف: 'وصلت. أول حاجة تعملها إيه؟', خيارات: [['تبني المسجد وتنزل في دار أبي أيوب', 1], ['ترتاح أسبوع الأول', 0]], صح: 'نزل في دار أبي أيوب، وبنى المسجد، وآخى بين المهاجرين والأنصار.' }
  ];
  function هجرة() {
    screen('رحلة الهجرة', function (v) {
      var st = jget('feat.games2.hijra', { محطة: 0, مؤونة: 4, ماء: 4, وقت: 8 });
      function ارسم() {
        v.innerHTML = '';
        شريط(v, st.محطة, 0, 'مؤونة ' + ar(st.مؤونة) + ' · ماء ' + ar(st.ماء) + ' · وقت ' + ar(st.وقت));
        if (st.محطة >= رحلة.length) {
          v.appendChild(el('<div class="ftcard"><div class="ftq">وصلت المدينة</div><div class="fta">خلصت الرحلة بـ' + ar(st.مؤونة) + ' مؤونة و' + ar(st.ماء) + ' ماء.</div></div>'));
          زوّد(20, 40);
          var b = el('<button class="ftbtn">رحلة تانية</button>');
          b.onclick = function () { st = { محطة: 0, مؤونة: 4, ماء: 4, وقت: 8 }; jset('feat.games2.hijra', st); ارسم(); };
          v.appendChild(b);
          return;
        }
        var م = رحلة[st.محطة];
        v.appendChild(el('<div class="ftpill">المحطة ' + ar(st.محطة + 1) + ' من ' + ar(رحلة.length) + ' · ' + esc(م.مكان) + '</div>'));
        v.appendChild(el('<div class="ftcard"><div class="ftq">' + esc(م.موقف) + '</div></div>'));
        خلط(م.خيارات).forEach(function (خ) {
          var b2 = el('<button class="ftbtn ghost" style="display:block;width:100%;margin:6px 0">' + esc(خ[0]) + '</button>');
          b2.onclick = function () {
            var صح = خ[1] === 1;
            if (!صح) { st.مؤونة = Math.max(0, st.مؤونة - 1); st.ماء = Math.max(0, st.ماء - 1); }
            st.وقت = Math.max(0, st.وقت - 1);
            if (صح) st.محطة++;
            if (st.وقت === 0) { st.محطة = Math.max(0, st.محطة - 1); st.مؤونة = 3; st.ماء = 3; st.وقت = 4; }
            jset('feat.games2.hijra', st);
            v.innerHTML = '';
            v.appendChild(el('<div class="ftcard"><div class="ftq">' + (صح ? 'قرار صح' : 'ده مش اللي حصل') + '</div><div class="fta">' + esc(م.صح) + '</div></div>'));
            if (صح) زوّد(5, 10);
            var b3 = el('<button class="ftbtn">كمّل</button>');
            b3.onclick = ارسم;
            v.appendChild(b3);
          };
          v.appendChild(b2);
        });
        v.appendChild(el('<div class="fthint">كل قرار بياكل وقت. لو الوقت خلص، الرحلة بتبدأ من محطة سابقة مش من الأول.</div>'));
      }
      ارسم();
    });
  }

  /* ================= ١٢) مسرح السيرة ================= */
  var مسرح = [
    { موقف: 'أعرابي دخل المسجد وبال فيه، والصحابة اتنرفزوا عليه.', خيارات: ['يسيبوه ويأمروا بسكب ماء على المكان', 'يخرجوه بره بالعافية', 'يسكتوا ومايعملوش حاجة'], صح: 0, بطاقة: 'الأعرابي في المسجد' },
    { موقف: 'شاب جه يقول: يا رسول الله، ائذن لي بالزنا.', خيارات: ['يطرده من المجلس', 'يكلّمه برفق عن أمه وابنته', 'يسيبه من غير كلام'], صح: 1, بطاقة: 'الشاب الذي طلب الزنا' },
    { موقف: 'في خيبر، امرأة يهودية أهدت شاة مشوية.', خيارات: ['ياكل عادي مع الصحابة', 'يوقف الأكل ويقول إن الشاة أخبرته', 'يرمي الشاة من غير كلام'], صح: 1, بطاقة: 'الشاة المسمومة في خيبر' },
    { موقف: 'جابر كان له بعير تعبان أعياه.', خيارات: ['يمسحه ويدعي له', 'يقول له بيعه', 'يسيبه في حاله'], صح: 0, بطاقة: 'جابر والبعير' },
    { موقف: 'سراقة لحق بيهم في الهجرة وهو عايز الجايزة.', خيارات: ['يقاتلوه', 'يأمنه ويسيب له أمان', 'يستخبوا منه'], صح: 1, بطاقة: 'سراقة بن مالك في الهجرة' },
    { موقف: 'قريش اختلفت مين يحط الحجر الأسود في مكانه.', خيارات: ['يحطه بنفسه من غير ما يشاور حد', 'يحكم بحل يرضي كل القبايل', 'يسبهم يتخانقوا'], صح: 1, بطاقة: '٦٠٥م (وعمره ٣٥ سنة) — بناء الكعبة وتحكيم الحجر الأسود' }
  ];
  function مسرح_لعبة() {
    screen('مسرح السيرة', function (v) {
      var صح = 0, غلط = 0, دور = 0;
      var ترتيب = خلط(مسرح);
      function سؤال() {
        if (دور >= ترتيب.length) return نتيجة(v, صح, غلط, function () { مسرح_لعبة(); });
        var م = ترتيب[دور];
        v.innerHTML = '';
        شريط(v, صح, غلط, 'الموقف ' + ar(دور + 1) + ' من ' + ar(ترتيب.length));
        v.appendChild(el('<div class="ftcard"><div class="ftq">' + esc(م.موقف) + '</div><div class="ftsec">كنت هتعمل إيه؟</div></div>'));
        خلط(م.خيارات).forEach(function (خ) {
          var b = el('<button class="ftbtn ghost" style="display:block;width:100%;margin:6px 0">' + esc(خ) + '</button>');
          b.onclick = function () {
            var الفعلي = م.خيارات[م.صح];
            var هو_صح = (خ === الفعلي);
            if (هو_صح) صح++; else غلط++;
            var c = بطاقة(م.بطاقة);
            v.innerHTML = '';
            v.appendChild(el('<div class="ftcard"><div class="ftq">' + (هو_صح ? 'اختيارك زي اللي حصل' : 'اللي حصل غير كده') + '</div><div class="fta">' + esc(c ? c.a : '') + '</div></div>'));
            var b2 = el('<button class="ftbtn">الموقف اللي بعده</button>');
            b2.onclick = function () { دور++; سؤال(); };
            v.appendChild(b2);
          };
          v.appendChild(b);
        });
      }
      سؤال();
    });
  }

  /* ================= ١٣) بناء المسجد النبوي ================= */
  var بناء = [
    { مرحلة: 'الأرض', سؤال: 'المسجد يتبني على أرض مين؟', خيارات: ['أرض لغلامين يتيمين يشتريها منهم', 'أرض واحد من الأنصار ياخدها', 'أرض من غير صاحب'], صح: 0, شرح: 'اشترى ﷺ أرض المسجد من غلامين يتيمين (سهيل وسهل ابني عمرو).' },
    { مرحلة: 'الجدران', سؤال: 'الجدران تتبني بإيه؟', خيارات: ['لبن وطوب', 'خشب بس', 'حجر منحوت'], صح: 0, شرح: 'بُني باللبن والطوب، وكان ﷺ ينقل معهم.' },
    { مرحلة: 'السقف', سؤال: 'السقف يتبني بإيه؟', خيارات: ['جذوع نخل وجريد', 'قماش مشدود', 'ألواح خشب'], صح: 0, شرح: 'كان جذوع نخل وسقفه جريد.' },
    { مرحلة: 'العمل', سؤال: 'مين ينقل التراب؟', خيارات: ['النبي ﷺ بنفسه مع الصحابة', 'الأنصار لوحدهم', 'العمال بأجر'], صح: 0, شرح: 'كان ﷺ يعمل بيده وينقل التراب.' }
  ];
  function مسجد() {
    screen('بناء المسجد النبوي', function (v) {
      var خط = 0, غلط = 0;
      function مرحلة() {
        if (خط >= بناء.length) {
          v.innerHTML = '';
          v.appendChild(el('<div class="ftcard"><div class="ftq">المسجد كمّل</div><div class="fta">أربع مراحل: الأرض، الجدران، السقف، والعمل.</div></div>'));
          زوّد(20, 40);
          var b = el('<button class="ftbtn">ابني تاني</button>');
          b.onclick = function () { خط = 0; غلط = 0; مرحلة(); };
          v.appendChild(b);
          return;
        }
        var م = بناء[خط];
        v.innerHTML = '';
        شريط(v, خط, غلط, 'المرحلة: ' + م.مرحلة);
        v.appendChild(el('<div class="ftq" style="margin:8px 0">' + esc(م.سؤال) + '</div>'));
        خلط(م.خيارات).forEach(function (خ) {
          var b2 = el('<button class="ftbtn ghost" style="display:block;width:100%;margin:6px 0">' + esc(خ) + '</button>');
          b2.onclick = function () {
            if (خ !== م.خيارات[م.صح]) { غلط++; v.appendChild(el('<div class="fthint">مش ده اللي حصل. جرّب تاني.</div>')); return; }
            خط++;
            var c = بطاقة('بناء المسجد النبوي');
            v.innerHTML = '';
            v.appendChild(el('<div class="ftcard"><div class="ftq">صح</div><div class="fta">' + esc(م.شرح) + '</div><div class="ftsec">' + esc(c ? c.a.slice(0, 220) : '') + '</div></div>'));
            زوّد(5, 10);
            var b3 = el('<button class="ftbtn">المرحلة اللي بعدها</button>');
            b3.onclick = مرحلة;
            v.appendChild(b3);
          };
          v.appendChild(b2);
        });
      }
      مرحلة();
    });
  }

  /* ================= ١٤) غزوة الدفاع ================= */
  var دفاع = [
    { خطر: 'جيش كبير جاي على المدينة من بره', صح: 'سلمان الفارسي', قدرة: 'أشار بحفر الخندق حول المدينة', خيارات: ['سلمان الفارسي', 'مصعب بن عمير', 'سعد بن معاذ'] },
    { خطر: 'فرسان بيهجموا على الجناح', صح: 'الزبير بن العوام', قدرة: 'فارس ثبت يوم أحد وأول من سلّ سيفه في الإسلام', خيارات: ['الزبير بن العوام', 'سلمان الفارسي', 'عمر بن الخطاب — عدله'] },
    { خطر: 'الراية وقعت والناس اتلخبطوا', صح: 'مصعب بن عمير', قدرة: 'حمل الراية في أحد، وكان أول سفير يعلّم أهل المدينة', خيارات: ['مصعب بن عمير', 'خالد بن الوليد', 'حمزة بن عبد المطلب'] },
    { خطر: 'القبيلة نقضت العهد ومحتاجين حكم', صح: 'سعد بن معاذ', قدرة: 'حكم في بني قريظة بحكم الله', خيارات: ['سعد بن معاذ', 'الزبير بن العوام', 'سلمان الفارسي'] }
  ];
  function غزوة() {
    screen('غزوة الدفاع', function (v) {
      var دور = 0, خساير = 0;
      function موجة() {
        if (دور >= دفاع.length) {
          v.innerHTML = '';
          v.appendChild(el('<div class="ftcard"><div class="ftq">صمدت المدينة</div><div class="fta">' + ar(دفاع.length - خساير) + ' موقف صح من ' + ar(دفاع.length) + '</div></div>'));
          زوّد(20, 40);
          var b = el('<button class="ftbtn">موجة تانية</button>');
          b.onclick = function () { دور = 0; خساير = 0; موجة(); };
          v.appendChild(b);
          return;
        }
        var م = دفاع[دور];
        v.innerHTML = '';
        شريط(v, دفاع.length - خساير, خساير, 'الموجة ' + ar(دور + 1));
        v.appendChild(el('<div class="ftcard"><div class="ftq">' + esc(م.خطر) + '</div><div class="ftsec">مين تحطه في المكان ده؟</div></div>'));
        خلط(م.خيارات).forEach(function (اسم) {
          var b = el('<button class="ftbtn ghost" style="display:block;width:100%;margin:6px 0">' + esc(اسم) + '</button>');
          b.onclick = function () {
            var صح = اسم === م.صح;
            if (!صح) خساير++;
            var c = بطاقة(م.صح);
            v.innerHTML = '';
            v.appendChild(el('<div class="ftcard"><div class="ftq">' + (صح ? 'صدّها ' : 'المكان ده وقع. الصح: ') + esc(م.صح) + '</div><div class="fta">' + esc(م.قدرة) + '</div><div class="ftsec">' + esc(c ? c.a.slice(0, 200) : '') + '</div></div>'));
            if (صح) زوّد(5, 10);
            var b2 = el('<button class="ftbtn">الموجة اللي بعدها</button>');
            b2.onclick = function () { دور++; if (خساير >= 2) { v.innerHTML = ''; v.appendChild(el('<div class="ftcard"><div class="ftq">خسرت مكانين</div><div class="fta">الموجة خلصت. جرّب تاني.</div></div>')); var bb = el('<button class="ftbtn">من الأول</button>'); bb.onclick = function () { دور = 0; خساير = 0; موجة(); }; v.appendChild(bb); return; } موجة(); };
            v.appendChild(b2);
          };
          v.appendChild(b);
        });
      }
      موجة();
    });
  }

  /* ================= ١٥) شجرة النسب ================= */
  var نسب = [
    { اسم: 'حمزة بن عبد المطلب', فرع: 'أعمام النبي' },
    { اسم: 'العباس بن عبد المطلب — عم النبي ﷺ', فرع: 'أعمام النبي' },
    { اسم: 'خديجة بنت خويلد الأسدية — أم المؤمنين الأولى', فرع: 'أمهات المؤمنين' },
    { اسم: 'عائشة بنت أبي بكر الصديق — أم المؤمنين', فرع: 'أمهات المؤمنين' },
    { اسم: 'حفصة بنت عمر بن الخطاب — أم المؤمنين', فرع: 'أمهات المؤمنين' },
    { اسم: 'سودة بنت زمعة العامرية — أم المؤمنين', فرع: 'أمهات المؤمنين' },
    { اسم: 'أم سلمة هند بنت أبي أمية — أم المؤمنين', فرع: 'أمهات المؤمنين' },
    { اسم: 'زينب بنت جحش الأسدية — أم المؤمنين', فرع: 'أمهات المؤمنين' },
    { اسم: 'جويرية بنت الحارث المصطلقية — أم المؤمنين', فرع: 'أمهات المؤمنين' }
  ];
  function شجرة() {
    screen('شجرة النسب', function (v) {
      var فروع = ['أعمام النبي', 'أمهات المؤمنين'];
      var سليم = jget('feat.games2.tree', {}) || {};
      var متاح = نسب.filter(function (x) { return بطاقة(x.اسم); });
      v.appendChild(el('<div class="ftpill">' + ar(Object.keys(سليم).length) + ' من ' + ar(متاح.length) + ' اسم في مكانه</div>'));
      v.appendChild(el('<div class="fthint">دوس على الاسم وحدد فرعه الصح. الفرع بيتلوّن لما تخلص أسماءه.</div>'));
      فروع.forEach(function (ف) {
        var أسماء = متاح.filter(function (x) { return x.فرع === ف; });
        var مزروع = أسماء.filter(function (x) { return سليم[x.اسم]; }).length;
        v.appendChild(el('<div class="ftpill">' + esc(ف) + ' · ' + ar(مزروع) + ' من ' + ar(أسماء.length) + '</div>'));
        أسماء.forEach(function (x) {
          var في = سليم[x.اسم];
          var r = el('<div role="button" tabindex="0" class="ftrow"><span class="t">' + esc(x.اسم) + '</span><span class="c">' + (في ? 'في مكانه ✔' : 'لسه') + '</span></div>');
          r.onclick = function () {
            if (في) { var c = بطاقة(x.اسم); v.appendChild(el('<div class="fthint">' + esc(c ? c.a : '') + '</div>')); return; }
            screen('الاسم ده فرعه إيه؟', function (v2) {
              v2.appendChild(el('<div class="ftq" style="margin:8px 0">' + esc(x.اسم) + '</div>'));
              خلط(فروع.concat(['بنات النبي', 'أجداد النبي'])).forEach(function (خ) {
                var b = el('<button class="ftbtn ghost" style="display:block;width:100%;margin:6px 0">' + esc(خ) + '</button>');
                b.onclick = function () {
                  var c = بطاقة(x.اسم);
                  if (خ === x.فرع) {
                    var s2 = jget('feat.games2.tree', {}) || {};
                    s2[x.اسم] = 1; jset('feat.games2.tree', s2); زوّد(6, 12);
                    v2.innerHTML = '';
                    v2.appendChild(el('<div class="ftcard"><div class="ftq">صح، في فرع ' + esc(x.فرع) + '</div><div class="fta">' + esc(c ? c.a : '') + '</div></div>'));
                    var bb = el('<button class="ftbtn">رجوع للشجرة</button>');
                    bb.onclick = function () { closeTop(); شجرة(); };
                    v2.appendChild(bb);
                  } else v2.appendChild(el('<div class="fthint">مش الفرع ده. جرّب تاني.</div>'));
                };
                v2.appendChild(b);
              });
            });
          };
          r.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } };
          v.appendChild(r);
        });
      });
    });
  }

  /* ================= ١٦) بطاقات الصحابة ================= */
  var صحابة = [
    { اسم: 'الزبير بن العوام', قدرة: 'فروسية', موقف: 'محتاج حد يثبت في المعركة ويقف مع الفرسان' },
    { اسم: 'مصعب بن عمير', قدرة: 'علم', موقف: 'محتاج حد يعلّم أهل المدينة القرآن قبل الهجرة' },
    { اسم: 'سلمان الفارسي', قدرة: 'حكمة', موقف: 'محتاج حد يشير بخطة تحمي المدينة من جيش كبير' },
    { اسم: 'سعد بن معاذ', قدرة: 'عدل', موقف: 'محتاج حد يحكم بين ناس نقضوا العهد' },
    { اسم: 'خالد بن الوليد', قدرة: 'فروسية', موقف: 'محتاج قائد للمعارك الكبيرة' },
    { اسم: 'حمزة بن عبد المطلب', قدرة: 'فروسية', موقف: 'محتاج حد يعزّ بيه الإسلام في وجه قريش' },
    { اسم: 'عمر بن الخطاب — عدله', قدرة: 'عدل', موقف: 'محتاج حد يعدل بين الناس في الدولة' },
    { اسم: 'عائشة بنت أبي بكر الصديق — أم المؤمنين', قدرة: 'علم', موقف: 'محتاج حد يفتي في الدين ويروي الحديث' }
  ];
  function بطاقات_صحابة() {
    screen('بطاقات الصحابة', function (v) {
      var مجموعتي = jget('feat.games2.cards', {}) || {};
      var دور = 0, صح = 0;
      var جولات = خلط(صحابة).slice(0, 5);
      function سؤال() {
        if (دور >= جولات.length) {
          v.innerHTML = '';
          v.appendChild(el('<div class="ftcard"><div class="ftq">خلص المجلس</div><div class="fta">' + ar(صح) + ' من ' + ar(جولات.length) + ' · عندك ' + ar(Object.keys(مجموعتي).length) + ' بطاقة</div></div>'));
          var b = el('<button class="ftbtn">مجلس تاني</button>');
          b.onclick = function () { بطاقات_صحابة(); };
          v.appendChild(b);
          return;
        }
        var م = جولات[دور];
        var خيارات = [م.اسم];
        خلط(صحابة).forEach(function (x) { if (خيارات.length < 4 && خيارات.indexOf(x.اسم) < 0) خيارات.push(x.اسم); });
        v.innerHTML = '';
        شريط(v, صح, دور - صح, 'المجلس');
        v.appendChild(el('<div class="ftcard"><div class="ftq">' + esc(م.موقف) + '</div></div>'));
        خلط(خيارات).forEach(function (اسم) {
          var b = el('<button class="ftbtn ghost" style="display:block;width:100%;margin:6px 0">' + esc(اسم) + '</button>');
          b.onclick = function () {
            var ص = اسم === م.اسم;
            if (ص) صح++;
            var c = بطاقة(م.اسم);
            var gg = jget('feat.games2.cards', {}) || {};
            var جديد = false;
            if (ص && !gg[م.اسم]) { gg[م.اسم] = 1; jset('feat.games2.cards', gg); جديد = true; }
            زوّد(ص ? (جديد ? 10 : 3) : 0, ص ? (جديد ? 20 : 6) : 0);
            v.innerHTML = '';
            v.appendChild(el('<div class="ftcard"><div class="ftq">' + (ص ? (جديد ? 'بطاقة جديدة: ' : 'كررتها، اتحولت لعملات: ') + esc(م.اسم) : 'مش ده. الصح: ' + esc(م.اسم)) + '</div><div class="fta">' + esc(c ? c.a.slice(0, 230) : '') + '</div><div class="ftsec">القدرة: ' + esc(م.قدرة) + '</div></div>'));
            var b2 = el('<button class="ftbtn">اللي بعده</button>');
            b2.onclick = function () { دور++; سؤال(); };
            v.appendChild(b2);
          };
          v.appendChild(b);
        });
      }
      سؤال();
    });
  }

  /* ================= ١٧) مكة القديمة: ابحث ================= */
  var كنوز = [
    '٦١٣م — الدعوة الجهرية وصعوده على الصفا',
    '٦٠٥م (وعمره ٣٥ سنة) — بناء الكعبة وتحكيم الحجر الأسود',
    '٥٩٥م (وعمره ٢٥ سنة) — زواجه بخديجة بنت خويلد',
    '٥٧٨م (وعمره ٨ سنوات) — وفاة جده عبد المطلب وكفالة أبي طالب'
  ];
  function ابحث() {
    screen('مكة القديمة: ابحث', function (v) {
      var متاح = كنوز.filter(function (t) { return بطاقة(t); });
      if (!متاح.length) { v.appendChild(el('<div class="fthint">بطاقات مكة مش متحمّلة.</div>')); return; }
      var مقفول = {}, لقى = {}, محاولات = 0;
      var خلايا = خلط(متاح_خلايا());
      function متاح_خلايا() { var a = []; for (var i = 0; i < 16; i++) a.push(i); return a; }
      var توزيع = {};
      خلط(خلايا).slice(0, متاح.length).forEach(function (c, i) { توزيع[c] = متاح[i]; });
      function ارسم() {
        v.innerHTML = '';
        v.appendChild(el('<div class="ftpill">لقيت ' + ar(Object.keys(لقى).length) + ' من ' + ar(متاح.length) + ' · محاولات ' + ar(محاولات) + '</div>'));
        v.appendChild(el('<div class="fthint">دوس على أي مكان في مكة القديمة. فيه أماكن ومواقف مستخبية.</div>'));
        var شبكة = el('<div style="display:flex;flex-wrap:wrap;gap:6px"></div>');
        for (var i = 0; i < 16; i++) {
          var مفتوح = مقفول[i];
          var b = el('<button class="ftbtn' + (مفتوح ? '' : ' ghost') + '" style="width:60px;height:44px">' + (مفتوح ? (توزيع[i] ? '★' : '·') : '؟') + '</button>');
          (function (idx) {
            b.onclick = function () {
              if (مقفول[idx]) {
                if (توزيع[idx]) { var c = بطاقة(توزيع[idx]); v.appendChild(el('<div class="ftcard"><div class="ftq">' + esc(توزيع[idx]) + '</div><div class="fta">' + esc(c ? c.a.slice(0, 240) : '') + '</div></div>')); }
                return;
              }
              محاولات++;
              مقفول[idx] = 1;
              if (توزيع[idx]) { لقى[توزيع[idx]] = 1; زوّد(6, 12); }
              ارسم();
              if (توزيع[idx]) { var c2 = بطاقة(توزيع[idx]); v.appendChild(el('<div class="ftcard"><div class="ftq">لقيت: ' + esc(توزيع[idx]) + '</div><div class="fta">' + esc(c2 ? c2.a.slice(0, 240) : '') + '</div></div>')); }
              if (Object.keys(لقى).length >= متاح.length) {
                v.appendChild(el('<div class="ftcard"><div class="ftq">خلصت مكة القديمة</div><div class="fta">كل الأماكن اتلقت في ' + ar(محاولات) + ' محاولة.</div></div>'));
                var bb = el('<button class="ftbtn">من الأول</button>');
                bb.onclick = function () { ابحث(); };
                v.appendChild(bb);
              }
            };
          })(i);
          شبكة.appendChild(b);
        }
        v.appendChild(شبكة);
      }
      ارسم();
    });
  }

  /* ================= ١٨) الغار والهجرة ================= */
  var آثار = [
    'خرج النبي ﷺ وأبو بكر بالليل، وبات علي في فراشه ليردّ الأمانات.',
    'اختبآ في غار ثور ثلاث ليالٍ، وعبد الله بن أبي بكر كان يجيب الأخبار.',
    'أسماء بنت أبي بكر كانت تجيب الزاد، وعامر بن فهيرة يرعى الغنم على الآثار.',
    'سلكوا طريق السواحل مع دليل، بعيد عن طريق قريش.',
    'مرّوا بخيمة أم معبد فمسح ضرع شاة فحلبته، وبقيت البركة.',
    'لحقهم سراقة بن مالك، فساخت قوائم فرسه، فأمّنه النبي ﷺ وأسلم بعدها.',
    'نزل ﷺ في دار أبي أيوب الأنصاري أول ما وصل المدينة.'
  ];
  function تسلل() {
    screen('الغار والهجرة', function (v) {
      var N = 6;
      var st = jget('feat.games2.stealth', null);
      if (!st || !st.خلايا) {
        var مطارد = {}, جمع = {}, أنقذ = {};
        var خلايا = [];
        for (var i = 0; i < N * N; i++) خلايا.push(i);
        خلط(خلايا).slice(0, 6).forEach(function (c) { مطارد[c] = 1; });
        خلط(خلايا.filter(function (c) { return !مطارد[c] && c !== 0 && c !== N * N - 1; })).slice(0, 3).forEach(function (c, k) { جمع[c] = k; });
        st = { خلايا: 1, مكان: 0, مطارد: مطارد, جمع: جمع, آثار: أنقذ, حركات: 14, آمن: 0 };
        jset('feat.games2.stealth', st);
      }
      function ارسم() {
        v.innerHTML = '';
        v.appendChild(el('<div class="ftpill">حركات باقية ' + ar(st.حركات) + ' · آثار ' + ar(Object.keys(st.آثار).length) + ' من ٣</div>'));
        var شبكة = el('<div style="display:grid;grid-template-columns:repeat(6,1fr);gap:4px;margin:8px 0"></div>');
        for (var i = 0; i < N * N; i++) {
          var نص_الخلية = '·';
          if (i === st.مكان) نص_الخلية = '🙂';
          else if (st.آثار && st.آثار[i]) نص_الخلية = '★';
          else if (st.مطارد && st.مطارد[i] && st.مكشوف && st.مكشوف[i]) نص_الخلية = '⚠';
          var b = el('<button class="ftbtn ghost" style="padding:10px 0;font-size:15px">' + نص_الخلية + '</button>');
          (function (idx) {
            b.onclick = function () { خطوة(idx); };
          })(i);
          شبكة.appendChild(b);
        }
        v.appendChild(شبكة);
        v.appendChild(el('<div class="fthint">امشي خطوة واحدة في المرة (فوق أو يمين أو شمال). الأماكن اللي فيها أثر بتديك معلومة. لو وقعت في مطارد بترجع لآخر نقطة آمنة.</div>'));
        if (st.حركات <= 0) {
          v.appendChild(el('<div class="ftcard"><div class="ftq">خلصت الحركات</div><div class="fta">جمعت ' + ar(Object.keys(st.آثار).length) + ' أثر.</div></div>'));
          var bb = el('<button class="ftbtn">من الأول</button>');
          bb.onclick = function () { jset('feat.games2.stealth', null); تسلل(); };
          v.appendChild(bb);
        }
      }
      function خطوة(idx) {
        var صف = Math.floor(st.مكان / N), عمو = st.مكان % N;
        var صف2 = Math.floor(idx / N), عمو2 = idx % N;
        var مسموح = (صف2 === صف && Math.abs(عمو2 - عمو) === 1) || (عمو2 === عمو && صف2 === صف - 1) || (عمو2 === عمو && صف2 === صف + 1);
        if (!مسموح) return;
        st.حركات--;
        if (st.مطارد && st.مطارد[idx]) {
          st.مكان = st.آمن || 0;
          v.appendChild(el('<div class="fthint">مطارد! رجعت لآخر نقطة آمنة.</div>'));
        } else {
          st.مكان = idx;
          st.آمن = idx;
          if (st.جمع && st.جمع[idx] !== undefined && !st.آثار[idx]) {
            st.آثار[idx] = 1;
            زوّد(6, 12);
            v.appendChild(el('<div class="ftcard"><div class="ftq">أثر جديد</div><div class="fta">' + esc(آثار[st.جمع[idx]] || '') + '</div></div>'));
          }
        }
        jset('feat.games2.stealth', st);
        ارسم();
      }
      ارسم();
    });
  }

  /* ================= ١٩) فك الشفرة ================= */
  var أبجد = 'ابتثجحخدذرزسشصضطظعغفقكلمنهوي'.split('');
  function شفّر(s) {
    return String(s).split('').map(function (c) {
      var i = أبجد.indexOf(c);
      return i >= 0 ? أبجد[(i + 2) % أبجد.length] : c;
    }).join('');
  }
  function شفرة() {
    screen('فك الشفرة', function (v) {
      var صح = 0, غلط = 0, دور = 0;
      function سؤال() {
        if (دور >= 5) return نتيجة(v, صح, غلط, function () { شفرة(); });
        var م = صحابة[Math.floor(Math.random() * صحابة.length)];
        var مشفر = شفّر(م.اسم);
        var خيارات = [م.اسم];
        خلط(صحابة).forEach(function (x) { if (خيارات.length < 4 && خيارات.indexOf(x.اسم) < 0) خيارات.push(x.اسم); });
        v.innerHTML = '';
        شريط(v, صح, غلط, 'شفرة ' + ar(دور + 1) + ' من ٥');
        v.appendChild(el('<div class="ftcard"><div class="ftsec">الرسالة وصلت مشفرة: كل حرف متزحزح خطوتين</div><div class="ftq" style="font-size:24px">' + esc(مشفر) + '</div></div>'));
        v.appendChild(el('<div class="fthint">مين صاحب الاسم ده؟</div>'));
        خلط(خيارات).forEach(function (اسم) {
          var b = el('<button class="ftbtn ghost" style="display:block;width:100%;margin:6px 0">' + esc(اسم) + '</button>');
          b.onclick = function () {
            var ص = اسم === م.اسم;
            if (ص) صح++; else غلط++;
            var c = بطاقة(م.اسم);
            v.innerHTML = '';
            v.appendChild(el('<div class="ftcard"><div class="ftq">' + (ص ? 'فكيتها صح: ' : 'الاسم الصح: ') + esc(م.اسم) + '</div><div class="fta">' + esc(c ? c.a.slice(0, 230) : '') + '</div></div>'));
            var b2 = el('<button class="ftbtn">شفرة تانية</button>');
            b2.onclick = function () { دور++; سؤال(); };
            v.appendChild(b2);
          };
          v.appendChild(b);
        });
      }
      سؤال();
    });
  }

  /* ================= ٢٠) حديث ناقص ================= */
  var أحاديث = null;
  function بنك_الأحاديث() {
    if (أحاديث) return أحاديث;
    var H = W.__HAD || {}, out = [];
    Object.keys(H).forEach(function (k) {
      (H[k] || []).forEach(function (h) {
        if (!h || !h.t) return;
        var ك = String(h.t).split(/\s+/).filter(function (x) { return x.length; });
        if (ك.length >= 8 && ك.length <= 22) out.push({ كلمات: ك, مصدر: h.s || '' });
      });
    });
    أحاديث = out;
    return out;
  }
  function حمّل_الأحاديث(cb) {
    if (W.__HAD && Object.keys(W.__HAD).length) return cb();
    var n = W.__HAD_N || 20, i = 0;
    (function next() {
      if (i >= n) return cb();
      var sc = document.createElement('script');
      sc.src = 'data/hadith/h' + (i < 10 ? '0' + i : String(i)) + '.js';
      sc.onload = sc.onerror = function () { i++; next(); };
      (document.head || document.documentElement).appendChild(sc);
    })();
  }
  function حديث() {
    screen('حديث ناقص', function (v) {
      var صح = 0, غلط = 0, دور = 0;
      function جولة() {
        if (دور >= 6) return نتيجة(v, صح, غلط, function () { closeTop(); حديث(); });
        var ب = بنك_الأحاديث();
        if (!ب.length) {
          v.innerHTML = '';
          v.appendChild(el('<div class="fthint">بنجهّز الأحاديث…</div>'));
          حمّل_الأحاديث(function () { أحاديث = null; جولة(); });
          return;
        }
        var هـ = ب[Math.floor(Math.random() * ب.length)];
        var كلمات = هـ.كلمات.slice();
        var مواضع = [];
        for (var i = 1; i < كلمات.length - 1; i++) if (كلمات[i].length > 2) مواضع.push(i);
        مواضع = خلط(مواضع).slice(0, 2).sort(function (a, c) { return a - c; });
        if (!مواضع.length) { دور++; return جولة(); }
        var ناقص = مواضع.map(function (i) { return كلمات[i]; });
        v.innerHTML = '';
        شريط(v, صح, غلط, 'حديث ' + ar(دور + 1) + ' من ٦');
        var عرض = el('<div class="ftq" style="line-height:2.2"></div>');
        كلمات.forEach(function (w, i) {
          if (مواضع.indexOf(i) >= 0) عرض.appendChild(el('<span style="display:inline-block;min-width:60px;border-bottom:2px dashed #7ee0b8;margin:2px;text-align:center">؟</span>'));
          else عرض.appendChild(el('<span style="margin:2px">' + esc(w) + '</span>'));
        });
        var كارت = el('<div class="ftcard"></div>');
        كارت.appendChild(عرض);
        v.appendChild(كارت);
        var حط = 0;
        var خيارات = [ناقص[0]];
        while (خيارات.length < 4) {
          var o = ب[Math.floor(Math.random() * ب.length)].كلمات;
          var w2 = o[Math.floor(Math.random() * o.length)];
          if (w2 && خيارات.indexOf(w2) < 0) خيارات.push(w2);
        }
        v.appendChild(el('<div class="fthint">اختار الكلمة الناقصة الأولى، وبعدها التانية.</div>'));
        خلط(خيارات).forEach(function (w) {
          var b2 = el('<button class="ftbtn ghost" style="display:inline-block;margin:4px">' + esc(w) + '</button>');
          b2.onclick = function () {
            if (w === ناقص[حط]) {
              حط++;
              b2.style.visibility = 'hidden';
              if (حط >= ناقص.length) {
                صح++;
                زوّد(6, 12);
                v.innerHTML = '';
                v.appendChild(el('<div class="ftcard"><div class="ftq">الحديث كمّل</div><div class="fta">' + esc(كلمات.join(' ')) + '</div><div class="ftsec">' + esc(هـ.مصدر) + '</div></div>'));
                var b3 = el('<button class="ftbtn">حديث تاني</button>');
                b3.onclick = function () { دور++; جولة(); };
                v.appendChild(b3);
              }
            } else {
              غلط++;
              v.appendChild(el('<div class="fthint">مش الكلمة دي. جرّب تاني.</div>'));
            }
          };
          v.appendChild(b2);
        });
      }
      if (!بنك_الأحاديث().length) {
        v.appendChild(el('<div class="fthint">بحمّل الأحاديث…</div>'));
        حمّل_الأحاديث(function () { if (document.body.contains(v)) { v.innerHTML = ''; جولة(); } });
        return;
      }
      جولة();
    });
  }

  /* ---------- التسجيل ---------- */
  var FEATS = [
    { key: 'g11hijra', title: 'رحلة الهجرة', sub: 'قرارات ومحطات على الطريق', run: هجرة },
    { key: 'g12masrah', title: 'مسرح السيرة', sub: 'كنت هتعمل إيه؟', run: مسرح_لعبة },
    { key: 'g13masjid', title: 'بناء المسجد النبوي', sub: 'مرحلة مرحلة', run: مسجد },
    { key: 'g14ghazwa', title: 'غزوة الدفاع', sub: 'حط كل صحابي في مكانه', run: غزوة },
    { key: 'g15shajara', title: 'شجرة النسب', sub: 'كل اسم في فرعه', run: شجرة },
    { key: 'g16cards', title: 'بطاقات الصحابة', sub: 'اجمع البطاقات', run: بطاقات_صحابة },
    { key: 'g17makka', title: 'مكة القديمة', sub: 'ابحث عن الأماكن', run: ابحث },
    { key: 'g18ghar', title: 'الغار والهجرة', sub: 'امشي واستخبى واجمع الأثر', run: تسلل },
    { key: 'g19cipher', title: 'فك الشفرة', sub: 'رسالة مشفرة تعرف صاحبها', run: شفرة },
    { key: 'g20hadith', title: 'حديث ناقص', sub: 'كمّل الكلمات الناقصة', run: حديث }
  ];
  function سجّل() {
    var arr = W.__FT_FEATURES;
    if (!arr) return false;
    FEATS.forEach(function (f) {
      var has = false;
      arr.forEach(function (x) { if (x && x.key === f.key) has = true; });
      if (!has) arr.push(f);
    });
    return true;
  }
  if (!سجّل()) { var n = 0; var t = setInterval(function () { if (سجّل() || ++n > 200) clearInterval(t); }, 50); }
})();
