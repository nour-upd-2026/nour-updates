/* حزمة الصلاة — الجزء الأول: الطهارة والوضوء · الأذان والإقامة · شروط الصلاة
   نور الإيمان — ملف مستقل، ES5، بدون نت، بدون مكتبات، ما بيلمسش أي ملف موجود.
   كل نص ديني هنا منقول حرفيًا من بيانات التطبيق (SALAH_STEPS، بنك الكروت، ADHKAR، بنك الأحاديث)
   وبمصدره. الشرح حواليه بالعامية المصرية، ومفيش نص ديني أو فتوى من عندنا. */
(function () {
  'use strict';
  var W = window;
  if (W.__FTSALAH) return;
  W.__FTSALAH = 1;
  var FE = W.__FT_FEATURES;
  if (!FE || !FE.push) return;

  var STORE = 'feat.salah.taharah';

  /* ---------- أدوات ---------- */
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ar(n) { try { return Number(n).toLocaleString('ar-EG'); } catch (e) { return String(n); } }
  function bare(s) { return String(s === undefined || s === null ? '' : s).replace(/[\u064B-\u0652\u0670\u06D6-\u06ED]/g, ''); }
  function el(h) { var d = document.createElement('div'); d.innerHTML = String(h).trim(); return d.firstChild; }
  function jget(k, d) { try { var v = W.localStorage.getItem(k); return (v === null || v === undefined) ? d : JSON.parse(v); } catch (e) { return d; } }
  function jset(k, v) { try { W.localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function state() { var s = jget(STORE, null); if (!s || typeof s !== 'object') s = {}; if (!s.steps || typeof s.steps !== 'object') s.steps = {}; if (typeof s.wudu !== 'number') s.wudu = 0; if (typeof s.last !== 'string') s.last = ''; return s; }
  function save(s) { jset(STORE, s); }
  function countDone(s) { var n = 0, k; for (k in s.steps) { if (s.steps.hasOwnProperty(k) && s.steps[k]) n++; } return n; }

  /* ---------- شكل الشاشات ---------- */
  (function () {
    if (document.getElementById('ftsalahcss')) return;
    var css = ''
      + '.ftov.ftsroot{position:fixed;inset:0;background:var(--bg,#0e1116);z-index:9000;display:flex;flex-direction:column;overflow:hidden}'
      + '.ftsroot .ftbar{display:flex;align-items:center;gap:8px;padding:10px 12px;background:var(--card,#161b22);border-bottom:1px solid rgba(255,255,255,.08);flex:0 0 auto}'
      + '.ftsroot .ftbar button{background:transparent;border:0;color:inherit;font-size:26px;line-height:1;padding:2px 8px;cursor:pointer}'
      + '.ftsroot .fttitle{flex:1;text-align:center;font-weight:700;font-size:16px}'
      + '.ftsroot .ftbody{flex:1;overflow:auto;padding:12px 12px 40px}'
      + '.ftsroot .fthint{font-size:13px;opacity:.72;line-height:1.85;margin:8px 0 14px}'
      + '.ftsroot .ftrow{background:var(--card,#161b22);border-radius:12px;padding:12px 14px;margin:0 0 8px;display:flex;justify-content:space-between;gap:10px;align-items:center;cursor:pointer}'
      + '.ftsroot .ftrow .c{font-size:13px;opacity:.7;white-space:nowrap}'
      + '.ftsroot .ftbtn{background:#25d08c;color:#04140c;border:0;border-radius:12px;padding:10px 16px;font-size:15px;font-weight:700;margin:8px 6px 8px 0;cursor:pointer}'
      + '.ftsroot .ftbtn.ghost{background:transparent;color:inherit;border:1px solid rgba(255,255,255,.22);font-weight:400}'
      + '.ftsroot .ftpill{display:inline-block;background:rgba(37,208,140,.15);color:#7ee0b8;border-radius:999px;padding:4px 10px;font-size:12px;margin:0 0 10px}'
      + '.ftsstep{background:var(--card,#161b22);border-radius:14px;padding:13px 14px;margin:0 0 10px;border:1px solid rgba(255,255,255,.06)}'
      + '.ftsstep.done{border-color:rgba(37,208,140,.55)}'
      + '.ftsn{font-size:12px;opacity:.65;margin-bottom:4px}'
      + '.ftst{font-size:18px;font-weight:700;line-height:1.7;margin-bottom:8px}'
      + '.ftssay{background:rgba(37,208,140,.1);border-right:3px solid #25d08c;border-radius:10px;padding:10px 12px;margin:8px 0;font-size:18px;line-height:2;white-space:pre-wrap}'
      + '.ftshow{font-size:16px;line-height:2;margin:8px 0}'
      + '.ftsn2{background:rgba(255,255,255,.05);border-radius:10px;padding:9px 11px;margin:8px 0;font-size:14px;line-height:1.9}'
      + '.ftsn2 b{opacity:.75;font-weight:700}'
      + '.ftsok{background:rgba(37,208,140,.12);border:1px solid rgba(37,208,140,.45);border-radius:12px;padding:12px;margin:10px 0;font-size:16px;line-height:1.9}'
      + '.ftsq{font-size:16px;font-weight:700;line-height:1.85;margin-bottom:8px}'
      + '.ftsa{font-size:17px;line-height:2;color:#7ee0b8;margin-bottom:8px}'
      + '.ftsk{font-size:15px;line-height:1.95;opacity:.92;margin-bottom:8px}'
      + '.ftss{font-size:12px;opacity:.62;line-height:1.7;margin-top:6px}'
      + '.ftshad{background:var(--card,#161b22);border-radius:14px;padding:13px 14px;margin:0 0 10px}'
      + '.ftsht{font-size:17px;line-height:2;margin-bottom:8px}'
      + '.ftsq2{font-size:13px;opacity:.7;line-height:1.7}'
      + '.ftsbar{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:10px 0}'
      + '.ftscnt{font-size:13px;opacity:.75}'
      + '.ftsroot .ftsq,.ftsroot .ftsa,.ftsroot .ftsk,.ftsroot .ftss,.ftsroot .ftsht,.ftsroot .ftsq2,.ftsroot .ftst,.ftsroot .ftssay,.ftsroot .ftshow,.ftsroot .ftsn2,.ftsroot .ftsok,.ftsroot .fthint,.ftsroot .ftscnt,.ftsroot .ftrow .t{text-align:right}';
    var st = document.createElement('style');
    st.id = 'ftsalahcss'; st.textContent = css;
    (document.head || document.documentElement).appendChild(st);
  })();

  /* ---------- إطار الشاشة ---------- */
  var stack = [];
  function screen(title, build) {
    var ov = el('<div class="ftov ftsroot"></div>');
    var bar = el('<div class="ftbar"><button class="ftback" aria-label="رجوع">\u2039</button><div class="fttitle">' + esc(title) + '</div><button class="ftx" aria-label="قفل">\u00D7</button></div>');
    var body = el('<div class="ftbody"></div>');
    ov.appendChild(bar); ov.appendChild(body);
    document.body.appendChild(ov);
    stack.push(ov);
    bar.querySelector('.ftback').onclick = function () { closeTop(); };
    bar.querySelector('.ftx').onclick = function () { closeAll(); };
    try { build(body, ov); } catch (e) { body.appendChild(el('<div class="fthint">الشاشة اتقفلت قبل ما تكمّل: ' + esc(e && e.message ? e.message : e) + '</div>')); }
    return ov;
  }
  function closeTop() { var ov = stack.pop(); if (ov && ov.parentNode) ov.parentNode.removeChild(ov); }
  function closeAll() { while (stack.length) closeTop(); }

  /* ---------- بيانات التطبيق اللي بتتقرأ وقت التشغيل ---------- */
  function wuduSteps() {
    var a = W.SALAH_STEPS || [], out = [], i;
    for (i = 0; i < a.length; i++) { if (a[i] && a[i].part === 'وضوء') out.push(a[i]); }
    return out;
  }
  function niyyahStep() {
    var a = W.SALAH_STEPS || [], i;
    for (i = 0; i < a.length; i++) { if (a[i] && a[i].part === 'صلاة' && a[i].title === 'النية للصلاة') return a[i]; }
    return null;
  }
  function adhkar(name) {
    var a = W.ADHKAR || [], out = [], i;
    for (i = 0; i < a.length; i++) { if (a[i] && a[i].g === name) out.push(a[i]); }
    return out;
  }

  /* ---------- عارض الكروت ---------- */
  function cardEl(c) {
    var d = el('<div class="ftshad"></div>');
    d.appendChild(el('<div class="ftsq">' + esc(c.q) + '</div>'));
    d.appendChild(el('<div class="ftsa">' + esc(c.a) + '</div>'));
    if (c.k && c.k !== c.a) d.appendChild(el('<div class="ftsk">' + esc(c.k) + '</div>'));
    if (c.s) d.appendChild(el('<div class="ftss">' + esc(c.s) + '</div>'));
    return d;
  }
  function hadEl(h) {
    var d = el('<div class="ftshad"></div>');
    d.appendChild(el('<div class="ftsht">«' + esc(h.t) + '»</div>'));
    d.appendChild(el('<div class="ftsq2">' + esc(h.s) + '</div>'));
    return d;
  }
  function cardList(v, arr, intro) {
    if (intro) v.appendChild(el('<div class="fthint">' + esc(intro) + '</div>'));
    var i;
    for (i = 0; i < arr.length; i++) v.appendChild(cardEl(arr[i]));
  }
  function hadList(v, arr, intro) {
    if (intro) v.appendChild(el('<div class="fthint">' + esc(intro) + '</div>'));
    var i;
    for (i = 0; i < arr.length; i++) v.appendChild(hadEl(arr[i]));
  }
  function rowEl(title, sub, count, fn) {
    var r = el('<div role="button" tabindex="0" class="ftrow"><span class="t">' + esc(title) + (sub ? '<br><small style="opacity:.6">' + esc(sub) + '</small>' : '') + '</span><span class="c">' + esc(count || '') + '</span></div>');
    r.onclick = fn;
    r.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } };
    return r;
  }

  /* ---------- البيانات: نصوص التطبيق زي ما هي ---------- */
  var DATA = {
 "taharah": {
  "farid": [
   {
    "q": "ما الأعضاء التي أمر الله بغسلها أو مسحها في آية الوضوء؟",
    "a": "أمر بغسل الوجه واليدين إلى المرافق ومسح الرأس وغسل الرجلين إلى الكعبين",
    "k": "آية الوضوء جمعت أعضاءه، وذكرت بعدها التيمم عند فقد الماء أو المرض.",
    "s": "المصدر: القرآن — سورة المائدة، الآية ٦"
   },
   {
    "q": "كيف توضأ عثمان بن عفان كما روى حمران؟",
    "a": "غسل كفيه ثلاثًا ثم مضمض واستنشق ثم غسل وجهه ويديه ومسح رأسه ورجليه",
    "k": "روى حمران صفة وضوء عثمان كوضوء النبي ﷺ، وفيه المضمضة والاستنشاق وغسل الأعضاء ثلاثًا.",
    "s": "المصدر: صحيح البخاري — ١٥٩"
   },
   {
    "q": "ما حكم المضمضة والاستنشاق في الوضوء عند الفقهاء؟",
    "a": "سنة عند جمهور الفقهاء، وواجبان عند الحنابلة كما في الحديث",
    "k": "في حديث لقيط بن صبرة أمر النبي ﷺ بالمضمضة والاستنشاق، وقال الحنابلة بوجوبهما وسنة الجمهور.",
    "s": "المصدر: سنن أبي داود — ١٤٢"
   },
   {
    "q": "ما حكم النية في الوضوء عند المذاهب؟",
    "a": "فرض عند المالكية والشافعية والحنابلة، وسنة عند الحنفية",
    "k": "الحنفية يرون النية سنة في الوضوء لأنه عبادة مستقلة عندهم، والمالكية والشافعية والحنابلة يشترطونها.",
    "s": "المصدر: كتب الفقه — باب نية الوضوء"
   },
   {
    "q": "ما حكم الترتيب بين أعضاء الوضوء عند المذاهب؟",
    "a": "فرض عند الشافعية والحنابلة، وسنة عند الحنفية والمالكية",
    "k": "الترتيب المذكور في الآية فرض عند الشافعية والحنابلة، ويراه الحنفية والمالكية سنة لأن الآية عندهم للبيان.",
    "s": "المصدر: كتب الفقه — باب فرائض الوضوء"
   },
   {
    "q": "ما حكم الموالاة بين أعضاء الوضوء؟",
    "a": "يشترطها المالكية والشافعية",
    "k": "الموالاة أي المتابعة بلا فاصل طويل شرط عند المالكية والشافعية، والفصل اليسير لا يضر عند الحنفية.",
    "s": "المصدر: كتب الفقه — باب الموالاة في الوضوء"
   },
   {
    "q": "كم يمسح من رأسه في الوضوء عند المذاهب؟",
    "a": "الحنفية يجزئهم ربع الرأس، والشافعية أقل ما يصدق مسحًا",
    "k": "اختلفوا في القدر المجزئ من مسح الرأس، والآية لم تحدد القدر فوسّع بعضهم وشدّد بعضهم.",
    "s": "المصدر: كتب الفقه — باب مسح الرأس"
   },
   {
    "q": "إلى أي حد يُغسل اليد والرجل في الوضوء؟",
    "a": "تغسل اليد إلى المرفق والرجل إلى الكعبين كما في الآية",
    "k": "قال تعالى وأيديكم إلى المرافق وأرجلكم إلى الكعبين، والمرفق والكعب داخلان في الغسل.",
    "s": "المصدر: صحيح البخاري — كتاب الوضوء، باب غسل الرجلين"
   },
   {
    "q": "ما حكم السواك عند الوضوء والصلاة؟",
    "a": "سنة مؤكدة، تُشرع عند الوضوء وعند الصلاة وعند تغيّر الفم",
    "k": "رغّب النبي ﷺ في السواك حتى قال لولا المشقة على أمته لأمرهم به، فهو سنة مؤكدة.",
    "s": "المصدر: صحيح البخاري — كتاب الجمعة، باب السواك"
   },
   {
    "q": "ماذا يفعل من استيقظ من نومه وأراد الوضوء؟",
    "a": "يغسل كفيه ثلاثًا قبل أن يغمسهما في الإناء",
    "k": "أمر النبي ﷺ بغسل الكفين ثلاثًا عند الاستيقاظ لأن اليد لا يُدرى أين باتت.",
    "s": "المصدر: صحيح البخاري — كتاب الوضوء، باب الاستيقاظ"
   }
  ],
  "nawaqid": [
   {
    "q": "ماذا قال النبي ﷺ عن صلاة من أحدث ولم يتوضأ؟",
    "a": "قال لا تُقبل صلاته حتى يتوضأ، أي حتى يرفع الحدث",
    "k": "قال ﷺ لا تُقبل صلاة من أحدث حتى يتوضأ، والحدث يشمل الريح وغيره من الخارج.",
    "s": "المصدر: صحيح البخاري — ١٣٥"
   },
   {
    "q": "ما أعظم نواقض الوضوء المتفق عليها؟",
    "a": "الخارج من السبيلين من بول أو غائط أو ريح",
    "k": "الحديث سمّى الحدث، وفسّره أبو هريرة بالريح، ويشمل الخارج من القبل والدبر.",
    "s": "المصدر: كتب الفقه — باب الخارج من السبيلين"
   },
   {
    "q": "هل ينتقض الوضوء بالنوم عند المذاهب؟",
    "a": "ينتقض عند الجمهور، وعند الحنفية إن كان مضطجعًا أو متكئًا",
    "k": "النوم اليسير قائمًا لا ينقض عند الحنفية، وينقض عند الجمهور إذا غلب على العقل.",
    "s": "المصدر: كتب الفقه — باب نواقض الوضوء"
   },
   {
    "q": "هل ينتقض الوضوء بلمس المرأة عند المذاهب؟",
    "a": "ينتقض عند الشافعية، ولا ينتقض عند الحنفية والمالكية إن لم يكن بشهوة",
    "k": "سبب الخلاف تفسير قوله تعالى أو لامستم النساء، والشافعية يشترطون اللمس بلا حائل.",
    "s": "المصدر: كتب الفقه — باب لمس المرأة"
   },
   {
    "q": "هل ينتقض الوضوء بمس الفرج باليد عند المذاهب؟",
    "a": "ينتقض عند الشافعية والحنابلة، ولا ينتقض عند الحنفية والمالكية",
    "k": "الشافعية والحنابلة يأخذون بحديث من مس ذكره فليتوضأ، والحنفية والمالكية يرون أنه لا ينقض بلا حائل.",
    "s": "المصدر: كتب الفقه — باب مس الفرج"
   },
   {
    "q": "هل ينتقض الوضوء بأكل لحم الإبل عند المذاهب؟",
    "a": "ينتقض عند الحنابلة وحدهم، ولا ينتقض عند الجمهور",
    "k": "الحنابلة يأخذون بأمر النبي ﷺ بالوضوء من لحم الإبل، والجمهور يحملونه على الاستحباب.",
    "s": "المصدر: كتب الفقه — باب أكل لحم الإبل"
   },
   {
    "q": "هل تنقض القهقهة في الصلاة الوضوء عند المذاهب؟",
    "a": "تنقض عند الحنفية وحدهم، ولا تنقض عند الجمهور",
    "k": "الحنفية يرون الضحك بصوت في الصلاة ناقضًا للوضوء، والجمهور يرونه ناقضًا للصلاة لا للوضوء.",
    "s": "المصدر: كتب الفقه — باب القهقهة في الصلاة"
   },
   {
    "q": "هل ينتقض الوضوء بخروج الدم عند المذاهب؟",
    "a": "ينتقض عند الحنفية والحنابلة إن كان كثيرًا، ولا ينتقض عند المالكية والشافعية",
    "k": "الحنفية والحنابلة يعلّقون النقض بالدم الكثير، والمالكية والشافعية لا يرون الدم ناقضًا بحال.",
    "s": "المصدر: كتب الفقه — باب الخارج من غير السبيلين"
   },
   {
    "q": "كيف يُستنجى بعد قضاء الحاجة؟",
    "a": "بالماء حتى تزول النجاسة، أو بثلاثة أحجار منقية فأكثر",
    "k": "الاستجمار بالأحجار يجزئ عند الجمهور بثلاثة أحجار منقية، والماء أفضل لأنه يطهر المحل.",
    "s": "المصدر: كتب الفقه — باب الاستنجاء"
   }
  ],
  "ghusl": [
   {
    "q": "ما موجبات الغسل في الفقه؟",
    "a": "الجماع وإنزال المني والحيض والنفاس، ويُزاد الموت عند بعض الفقهاء",
    "k": "أسباب الغسل في الجملة: خروج المني، والجماع، والحيض، والنفاس، وغسل الميت عند من أوجبه.",
    "s": "المصدر: كتب الفقه — باب موجبات الغسل"
   },
   {
    "q": "كيف بدأ النبي ﷺ غسله من الجنابة؟",
    "a": "غسل يديه ثم توضأ وضوءه للصلاة ثم أفاض الماء على رأسه وسائر جسده",
    "k": "في حديث عائشة أن النبي ﷺ بدأ بغسل كفيه ثم توضأ، ثم خلّل أصول شعره بيديه، ثم أفاض على جسده ثلاثًا.",
    "s": "المصدر: صحيح البخاري — ٢٤٨"
   },
   {
    "q": "ماذا قال النبي ﷺ لمن وجد بللًا ولم يذكر احتلامًا؟",
    "a": "قال يغتسل لأن البلل دليل على خروج المني منه",
    "k": "سُئل ﷺ عن رجل يجد بللًا ولا يذكر احتلامًا فقال يغتسل، وعن رجل يذكر احتلامًا ولا يرى بللًا فقال لا يغتسل.",
    "s": "المصدر: سنن أبي داود — ٢٣٦"
   },
   {
    "q": "ما حكم التيمم لمن لم يجد الماء؟",
    "a": "مشروع بل واجب عند تعذر الماء، وله أن يصلي به",
    "k": "في حديث عمران وعمار أن الجنب إذا لم يجد الماء تيمم وصلى، وردّ النبي ﷺ على من منعه.",
    "s": "المصدر: صحيح البخاري — ٣٤٧"
   },
   {
    "q": "كم ضربة يكفي في التيمم عند المذاهب؟",
    "a": "ضربة واحدة يمسح بها الوجه والكفين عند الحنفية والشافعية والحنابلة، وضربتان عند المالكية",
    "k": "الجمهور يجزئهم ضربة واحدة للوجه والكفين، والمالكية يوجبون ضربتين: واحدة للوجه وأخرى لليدين.",
    "s": "المصدر: كتب الفقه — باب صفة التيمم"
   },
   {
    "q": "بأي شيء يكون التيمم؟",
    "a": "بالصعيد الطيب من تراب أو رمل طاهر له غبار يعلق باليد",
    "k": "الصعيد الطيب هو التراب الطاهر، وما في معناه من الرمل عند الحنفية، ويشترط عند بعضهم أن يعلق باليد.",
    "s": "المصدر: كتب الفقه — باب الصعيد"
   },
   {
    "q": "متى يبطل التيمم؟",
    "a": "إذا قدر على استعمال الماء، أو انتقض الوضوء عند من يراه ناقضًا",
    "k": "التيمم بدل عن الماء فيبطل بالقدرة عليه، ويبطل بكل ما يبطل الوضوء عند من يجعله مرفوعًا به الحدث.",
    "s": "المصدر: كتب الفقه — باب نواقض التيمم"
   },
   {
    "q": "هل يجوز تأخير الغسل من الجنابة إلى ما بعد الفجر؟",
    "a": "نعم يجوز، ويصح الصوم ولو أصبح جنبًا ثم اغتسل",
    "k": "ثبت أن النبي ﷺ كان يصبح جنبًا من غير احتلام فيغتسل ويصوم، فالتأخير جائز والصوم صحيح.",
    "s": "المصدر: كتب الفقه — باب تأخير الغسل"
   },
   {
    "q": "ما حكم الغسل يوم الجمعة؟",
    "a": "سنة مؤكدة عند جمهور الفقهاء، وذهب بعضهم إلى وجوبه",
    "k": "الجمهور على استحباب غسل الجمعة وتأكده، وذهب بعض أهل العلم إلى وجوبه على من حضر الصلاة.",
    "s": "المصدر: كتب الفقه — باب غسل الجمعة"
   },
   {
    "q": "ماذا تقضي الحائض من الصيام والصلاة؟",
    "a": "تقضي الصوم ولا تقضي الصلاة، وهذا متفق عليه بين الفقهاء",
    "k": "أمر النبي ﷺ الحائض بقضاء الصوم دون الصلاة، والحكمة أن الصلاة تتكرر كل يوم فيشق قضاؤها.",
    "s": "المصدر: كتب الفقه — باب الحيض"
   },
   {
    "q": "ماذا يفعل من نسي عضوًا في الوضوء أو الغسل؟",
    "a": "يغسل العضو المتروك وما بعده إن طال الفصل عند الجمهور",
    "k": "من ترك عضوًا في الوضوء غسله وما بعده إن طال الفصل، وإن قصر الفصل فالتتابع حاصل فيغسل المتروك.",
    "s": "المصدر: كتب الفقه — باب ترك بعض الأعضاء"
   },
   {
    "q": "ما حكم من احتلم ولم يجد ماءً ولا ترابًا؟",
    "a": "يصلي على حاله عند الجمهور، ويقضي إذا قدر عند بعضهم",
    "k": "من فقد الماء والصعيد صلى على حاله عند الجمهور لأن الصلاة لا تسقط، وقال بعضهم يقضي إذا قدر على الطهارة.",
    "s": "المصدر: كتب الفقه — باب فاقد الطهورين"
   }
  ],
  "water": [
   {
    "q": "ما حكم الماء المستعمل في رفع الحدث؟",
    "a": "طهور عند الجمهور، وقال بعض الفقهاء إنه غير مطهر لغيره",
    "k": "الماء الذي استُعمل في فرض الوضوء أو الغسل طهور عند الحنفية والمالكية والشافعية، وخالف بعض الحنابلة في غير الطهارة.",
    "s": "المصدر: كتب الفقه — باب الماء المستعمل"
   },
   {
    "q": "حديث أبي سعيد: النبي ﷺ لما سُئل عن الوضوء من بئر بضاعة قال إيه؟",
    "a": "إن الماء طهور لا ينجسه شيء",
    "k": "إن الماء طهور لا ينجسه شيء",
    "s": "المصدر: تفسير ابن كثير — الفرقان: ٤٨"
   },
   {
    "q": "مين روى حديث «الماء طهور لا ينجسه شيء»؟",
    "a": "الشافعي وأحمد وصححه، وأبو داود والترمذي وحسنه، والنسائي",
    "k": "الشافعي وأحمد وصححه، وأبو داود والترمذي وحسنه، والنسائي",
    "s": "المصدر: تفسير ابن كثير — الفرقان: ٤٨"
   },
   {
    "q": "ربنا وصف الماء اللي بينزله من السماء بأنه إيه؟",
    "a": "ماء طهورا ، أي آلة يتطهر بها",
    "k": "﴿وأنزلنا من السماء ماء طهورًا﴾ أي آلة يتطهر بها.",
    "s": "المصدر: تفسير ابن كثير — الفرقان: ٤٨-٤٩"
   }
  ]
 },
 "shurut": {
  "wajib": [
   {
    "q": "ما شروط وجوب الصلاة على المكلف؟",
    "a": "الإسلام والعقل والبلوغ والطهارة ودخول الوقت، مع القدرة على أدائها",
    "k": "الصلاة تجب على المسلم العاقل البالغ، وتصح بشرط الطهارة وستر العورة واستقبال القبلة ودخول الوقت.",
    "s": "المصدر: كتب الفقه — باب شروط الصلاة"
   }
  ],
  "taharah": [
   {
    "q": "ماذا قال النبي ﷺ عن صلاة من أحدث ولم يتوضأ؟",
    "a": "قال لا تُقبل صلاته حتى يتوضأ، أي حتى يرفع الحدث",
    "k": "قال ﷺ لا تُقبل صلاة من أحدث حتى يتوضأ، والحدث يشمل الريح وغيره من الخارج.",
    "s": "المصدر: صحيح البخاري — ١٣٥"
   },
   {
    "q": "ما الأعضاء التي أمر الله بغسلها أو مسحها في آية الوضوء؟",
    "a": "أمر بغسل الوجه واليدين إلى المرافق ومسح الرأس وغسل الرجلين إلى الكعبين",
    "k": "آية الوضوء جمعت أعضاءه، وذكرت بعدها التيمم عند فقد الماء أو المرض.",
    "s": "المصدر: القرآن — سورة المائدة، الآية ٦"
   },
   {
    "q": "ماذا يحدث لو أحدث المصلي في صلاته؟",
    "a": "تبطل صلاته ويلزمه الوضوء واستئناف الصلاة من جديد",
    "k": "الحدث في الصلاة يقطعها لأنه يفقد شرط الطهارة، فيخرج المصلي ويتوضأ ويستأنف الصلاة.",
    "s": "المصدر: كتب الفقه — باب الحدث في الصلاة"
   }
  ],
  "satr": [
   {
    "q": "بماذا أمر الله في سورة الأعراف عن اللباس عند الصلاة؟",
    "a": "أمر بأخذ الزينة عند كل مسجد، والزينة تشمل ستر العورة",
    "k": "قال تعالى يا بني آدم خذوا زينتكم عند كل مسجد، فستر العورة شرط في الصلاة.",
    "s": "المصدر: القرآن — سورة الأعراف، الآية ٣١"
   },
   {
    "q": "بماذا أمر الله نبيه في أول سورة المدثر عن الثياب؟",
    "a": "أمره بتطهير ثيابه، وطهارة الثوب تشمل البدن واللباس",
    "k": "قال تعالى وثيابك فطهر، وفيها الأمر بطهارة الثوب والبدن مما يستقذره الشرع.",
    "s": "المصدر: القرآن — سورة المدثر، الآية ٤"
   }
  ],
  "qibla": [
   {
    "q": "إلى أين أمر الله نبيه أن يولّ وجهه في الصلاة؟",
    "a": "أمره أن يولّ وجهه شطر المسجد الحرام حيث كان",
    "k": "قال تعالى قد نرى تقلب وجهك في السماء فلنولينك قبلة ترضاها فولّ وجهك شطر المسجد الحرام.",
    "s": "المصدر: القرآن — سورة البقرة، الآية ١٤٤"
   },
   {
    "q": "ما حكم القبلة لمن لم يستطع تحديدها؟",
    "a": "قال الله فأينما تولوا فثم وجه الله، فيصلي على حاله",
    "k": "قال تعالى ولله المشرق والمغرب فأينما تولوا فثم وجه الله، وهي فيمن اجتهد فلم يتبين له القبلة.",
    "s": "المصدر: القرآن — سورة البقرة، الآية ١١٥"
   },
   {
    "q": "ما حكم استدبار القبلة في الصلاة؟",
    "a": "مبطل للصلاة عند الجمهور، لأن الاستقبال شرط فيها",
    "k": "استقبال القبلة شرط لصحة الصلاة مع القدرة، فمن استدبر القبلة عمدًا بطلت صلاته.",
    "s": "المصدر: كتب الفقه — باب استقبال القبلة"
   }
  ],
  "niyyah": [
   {
    "q": "بماذا أمر الله نبيه أن يعلن في سورة الأنعام؟",
    "a": "أمره أن يقول إن صلاته ونسكه ومحياه ومماته لله رب العالمين",
    "k": "قال تعالى قل إن صلاتي ونسكي ومحياي ومماتي لله رب العالمين، وفيها وجوب إخلاص النية لله.",
    "s": "المصدر: القرآن — سورة الأنعام، الآية ١٦٢"
   },
   {
    "q": "بماذا وصف الله عبادة أهل الكتاب في سورة البينة؟",
    "a": "قال وما أُمروا إلا ليعبدوا الله مخلصين له الدين حنفاء",
    "k": "قال تعالى وما أُمروا إلا ليعبدوا الله مخلصين له الدين حنفاء ويقيموا الصلاة ويؤتوا الزكاة.",
    "s": "المصدر: القرآن — سورة البينة، الآية ٥"
   },
   {
    "q": "بماذا نهى الله في سورة النساء عن الصلاة في حال السكر؟",
    "a": "نهى عن قربان الصلاة حال السكر حتى يعلم المصلي ما يقول",
    "k": "قال تعالى يا أيها الذين آمنوا لا تقربوا الصلاة وأنتم سكارى حتى تعلموا ما تقولون، وفيها اشتراط حضور القلب.",
    "s": "المصدر: القرآن — سورة النساء، الآية ٤٣"
   }
  ],
  "waqt": [
   {
    "q": "بماذا وصف الله الصلاة في سورة النساء؟",
    "a": "وصفها بأنها كانت على المؤمنين كتابًا موقوتًا، أي محددة الأوقات",
    "k": "قال تعالى إن الصلاة كانت على المؤمنين كتابًا موقوتًا، فوقتها شرط لصحتها.",
    "s": "المصدر: القرآن — سورة النساء، الآية ١٠٣"
   },
   {
    "q": "متى تكون أوقات الصلاة كما في سورة الإسراء؟",
    "a": "قال أقم الصلاة لدلوك الشمس إلى غسق الليل وقرآن الفجر",
    "k": "قال تعالى أقم الصلاة لدلوك الشمس إلى غسق الليل وقرآن الفجر إن قرآن الفجر كان مشهودًا.",
    "s": "المصدر: القرآن — سورة الإسراء، الآية ٧٨"
   },
   {
    "q": "بماذا أمر الله في سورة البقرة عن الصلوات؟",
    "a": "أمر بالمحافظة على الصلوات والصلاة الوسطى والقيام لله قانتين",
    "k": "قال تعالى حافظوا على الصلوات والصلاة الوسطى وقوموا لله قانتين، وفيها وجوب المحافظة على أوقاتها.",
    "s": "المصدر: القرآن — سورة البقرة، الآية ٢٣٨"
   }
  ]
 },
 "adhan": {
  "words": [
   {
    "t": "قل الله أكبر الله أكبر الله أكبر الله أكبر أشهد أن لا إله إلا الله أشهد أن لا إله إلا الله أشهد أن محمدا رسول الله أشهد أن محمدا رسول الله",
    "s": 'النسائي ' + ar(632)
   },
   {
    "t": "يا بلال قم فانظر ما يأمرك به عبد الله بن زيد فافعله",
    "s": 'أبو داود ' + ar(498)
   },
   {
    "t": "إنها لرؤيا حق إن شاء الله فقم مع بلال فألق عليه ما رأيت فليؤذن به فإنه أندى صوتا منك",
    "s": 'أبو داود ' + ar(499)
   }
  ],
  "iqama": [
   {
    "t": "وإذا أقمت الصلاة فقلها مرتين قد قامت الصلاة قد قامت الصلاة أسمعت",
    "s": 'أبو داود ' + ar(501)
   },
   {
    "t": "ذكروا النار والناقوس، فذكروا اليهود والنصارى، فأمر بلال: أن يشفع الأذان، وأن يوتر الإقامة.",
    "s": 'البخاري ' + ar(603)
   },
   {
    "t": "أمر بلال أن يشفع الأذان، وأن يوتر الإقامة، إلا الإقامة.",
    "s": 'البخاري ' + ar(605)
   },
   {
    "t": "لما كثر الناس، قال: ذكروا أن يعلموا وقت الصلاة بشيء يعرفونه، فذكروا أن يوروا نارا، أو يضربوا ناقوسا، فأمر بلال أن يشفع الأذان، وأن يوتر الإقامة.",
    "s": 'البخاري ' + ar(606)
   },
   {
    "t": "أمر بلال أن يشفع الأذان ويوتر الإقامة، زاد يحيى في حديثه عن ابن علية : فحدثت به أيوب فقال: إلا الإقامة",
    "s": 'مسلم ' + ar(378)
   }
  ],
  "rules": [
   {
    "t": "كان لرسول الله ﷺ مؤذنان بلال، وابن أم مكتوم الأعمى",
    "s": 'مسلم ' + ar(380)
   },
   {
    "t": "كنت عند معاوية بن أبي سفيان فجاءه المؤذن يدعوه إلى الصلاة، فقال معاوية : سمعت رسول الله ﷺ يقول: المؤذنون أطول الناس أعناقا يوم القيامة",
    "s": 'مسلم ' + ar(387)
   },
   {
    "t": "المؤذن يغفر له مدى صوته ويشهد له كل رطب ويابس وشاهد الصلاة يكتب له خمس وعشرون صلاة ويكفر عنه ما بينهما",
    "s": 'أبو داود ' + ar(515)
   },
   {
    "t": "الإمام ضامن والمؤذن مؤتمن اللهم أرشد الأئمة واغفر للمؤذنين",
    "s": 'أبو داود ' + ar(517)
   },
   {
    "t": "المؤذن يغفر له بمد صوته ويشهد له كل رطب ويابس",
    "s": 'النسائي ' + ar(645)
   },
   {
    "t": "المؤذن يغفر له مد صوته ويستغفر له كل رطب ويابس وشاهد الصلاة يكتب له خمس وعشرون حسنة ويكفر عنه ما بينهما",
    "s": 'ابن ماجه ' + ar(724)
   },
   {
    "t": "إني أراك تحب الغنم والبادية فإذا كنت في غنمك أو باديتك فأذنت بالصلاة فارفع صوتك بالنداء فإنه لا يسمع مدى صوت المؤذن جن ولا إنس ولا شىء إلا شهد له يوم القيامة",
    "s": 'الموطأ ' + ar(150)
   },
   {
    "t": "إن الشيطان إذا سمع النداء بالصلاة أحال له ضراط حتى لا يسمع صوته، فإذا سكت رجع فوسوس. فإذا سمع الإقامة ذهب حتى لا يسمع صوته، فإذا سكت رجع فوسوس",
    "s": 'مسلم ' + ar(389)
   },
   {
    "t": "إذا سمعتم الإقامة فامشوا إلى الصلاة، وعليكم بالسكينة والوقار، ولا تسرعوا، فما أدركتم فصلوا، وما فاتكم فأتموا.",
    "s": 'البخاري ' + ar(636)
   },
   {
    "t": "أن الذي زاد التأذين الثالث يوم الجمعة عثمان بن عفان ﵁، حين كثر أهل المدينة، ولم يكن للنبي ﷺ مؤذن غير واحد، وكان التأذين يوم الجمعة حين يجلس الإمام، يعني على المنبر.",
    "s": 'البخاري ' + ar(913)
   },
   {
    "t": "لا يمنعنكم من سحوركم أذان بلال ولا الفجر المستطيل ولكن الفجر المستطير في الأفق",
    "s": 'الترمذي ' + ar(706)
   }
  ],
  "say": [
   {
    "t": "لما قال حي على الصلاة، قال: لا حول ولا قوة إلا بالله، وقال: هكذا سمعنا نبيكم ﷺ يقول.",
    "s": 'البخاري ' + ar(613)
   },
   {
    "t": "من قال حين يسمع المؤذن وأنا أشهد أن لا إله إلا الله وحده لا شريك له وأشهد أن محمدا عبده ورسوله رضيت بالله ربا وبمحمد رسولا وبالإسلام دينا غفر له",
    "s": 'أبو داود ' + ar(525)
   },
   {
    "t": "من قال حين يسمع المؤذن وأنا أشهد أن لا إله إلا الله وحده لا شريك له وأن محمدا عبده ورسوله رضيت بالله ربا وبمحمد رسولا وبالإسلام دينا غفر له ذنبه",
    "s": 'الترمذي ' + ar(210)
   },
   {
    "t": "من قال حين يسمع المؤذن وأنا أشهد أن لا إله إلا الله وحده لا شريك له وأشهد أن محمدا عبده ورسوله رضيت بالله ربا وبالإسلام دينا وبمحمد نبيا غفر له ذنبه",
    "s": 'ابن ماجه ' + ar(721)
   }
  ],
  "cards": [
   {
    "q": "ما حكم أخذ الأجرة على الأذان والإمامة؟",
    "a": "لا تُؤخذ أجرة على الأذان والإمامة عند الجمهور، لأنها عبادة",
    "k": "الأذان والإمامة عبادتان، ولا يُتخذان وسيلة للكسب عند الجمهور.",
    "s": "المصدر: صحيح البخاري — كتاب الأذان"
   },
   {
    "q": "ما حكم الخروج من المسجد بعد الأذان؟",
    "a": "لا يجوز بلا عذر، فقد نهى النبي ﷺ عن الخروج بعد الأذان",
    "k": "الخروج بعد الأذان بلا عذر مخالف للسنة، ويُفوت الجماعة.",
    "s": "المصدر: صحيح مسلم — كتاب المساجد"
   },
   {
    "q": "هل لصلاة العيد أذان أو إقامة؟",
    "a": "لا أذان لها ولا إقامة، ويُنادى لها الصلاة جامعة",
    "k": "صلاة العيد بلا أذان ولا إقامة، بخلاف الصلوات الخمس.",
    "s": "المصدر: صحيح البخاري — كتاب العيدين"
   },
   {
    "q": "ما وقت إجابة الدعاء عند الأذان؟",
    "a": "بين الأذان والإقامة، وعند الأذان، كما ورد في السنة",
    "k": "الدعاء بين الأذان والإقامة من مواطن الإجابة.",
    "s": "المصدر: سنن الترمذي — كتاب الصلاة"
   },
   {
    "q": "من أول من زاد الأذان الأول يوم الجمعة؟",
    "a": "عثمان بن عفان، زاده على المنبر حين كثر الناس",
    "k": "زاد عثمان الأذان الثالث في الجمعة ليسمع الناس، فصار سنة بعده.",
    "s": "المصدر: صحيح البخاري — كتاب الجمعة"
   },
   {
    "q": "الأذان والتحنيك",
    "a": "يُؤذَّن في أذن المولود، ويُحنَّك بتمر، ويُختن في اليوم السابع، ويُعقّ عنه، ويُسمّى باسم حسن. المصدر: أبو داود، كتاب الأدب؛ صحيح البخاري، كتاب العقيقة.",
    "k": "",
    "s": ""
   }
  ]
 }
};

  /* ---------- القسم الأول: الطهارة والوضوء ---------- */
  var TAH_SECS = [
    { id: 'steps', t: 'خطوات الوضوء بالترتيب', s: 'عشر خطوات، كل واحدة بنصها', f: function () { stepsScreen(); } },
    { id: 'farid', t: 'فرائض الوضوء وسننه', s: 'النية والترتيب والموالاة وحد الغسل', f: function () { cardsScreen('فرائض الوضوء وسننه', DATA.taharah.farid, 'كل كارت سؤال وجوابه بمصدره، والخِلاف بين المذاهب مذكور زي ما هو.'); } },
    { id: 'nawaqid', t: 'نواقض الوضوء', s: 'اللي بيتوضى منه تاني', f: function () { cardsScreen('نواقض الوضوء', DATA.taharah.nawaqid, 'اللي يتفق عليه الجميع الأول، وبعده اللي فيه خلاف بين المذاهب.'); } },
    { id: 'ghusl', t: 'الغسل والتيمم', s: 'موجبات الغسل وصفته، والتيمم وضرباته', f: function () { cardsScreen('الغسل والتيمم', DATA.taharah.ghusl, 'الغسل من الجنابة والحيض، والتيمم لما الماء يتعذر.'); } },
    { id: 'water', t: 'أحكام الماء', s: 'إيه اللي يطهر وإيه اللي بيغيّر الحكم', f: function () { cardsScreen('أحكام الماء', DATA.taharah.water, 'الماء الطهور والماء المستعمل، والحديث اللي فيه.'); } },
    { id: 'adhkar', t: 'أذكار الوضوء', s: 'قبل الوضوء وبعد ما تخلص', f: function () { adhkarScreen(); } }
  ];
  function tSec(id) { var i; for (i = 0; i < TAH_SECS.length; i++) if (TAH_SECS[i].id === id) return TAH_SECS[i]; return null; }

  function taharahHome() {
    screen('الطهارة والوضوء', function (v) {
      var s = state(), done = countDone(s), total = wuduSteps().length;
      v.appendChild(el('<div class="ftpill">قسم الصلاة · الجزء الأول</div>'));
      v.appendChild(el('<div class="fthint">الوضوء خطوة خطوة، وبعده فرايضه وسننه ونواقضه، والغسل والتيمم، وأحكام الماء. كل حكم هنا منقول من بيانات التطبيق وبمصدره، والشرح حواليه بالعامية.</div>'));
      v.appendChild(el('<div class="ftscnt">خلصت ' + ar(done) + ' من ' + ar(total) + ' خطوة وضوء · وضوء كامل ' + ar(s.wudu) + ' مرة</div>'));
      if (done >= total && total > 0) v.appendChild(el('<div class="ftsok">الخطوات العشرة كلها متعلمة عندك. لو عايز تبدأ من الأول دوس «ابدأ من جديد» جوه الخطوات.</div>'));
      var i, r;
      for (i = 0; i < TAH_SECS.length; i++) {
        (function (sec) {
          var cnt = '';
          if (sec.id === 'steps') cnt = ar(total) + ' خطوة';
          else if (sec.id === 'farid') cnt = ar(DATA.taharah.farid.length) + ' كارت';
          else if (sec.id === 'nawaqid') cnt = ar(DATA.taharah.nawaqid.length) + ' كارت';
          else if (sec.id === 'ghusl') cnt = ar(DATA.taharah.ghusl.length) + ' كارت';
          else if (sec.id === 'water') cnt = ar(DATA.taharah.water.length) + ' كارت';
          else if (sec.id === 'adhkar') cnt = ar(adhkar('الذكر قبل الوضوء').length + adhkar('الذكر بعد الفراغ من الوضوء').length) + ' ذكر';
          v.appendChild(rowEl(sec.t, sec.s, cnt, function () { s = state(); s.last = sec.id; save(s); sec.f(); }));
        })(TAH_SECS[i]);
      }
      if (s.last && tSec(s.last) && s.last !== 'steps') {
        var ls = tSec(s.last);
        v.appendChild(rowEl('كمّل من عند: ' + ls.t, 'آخر حاجة فتحتها', '', function () { ls.f(); }));
      }
    });
  }

  function stepsScreen() {
    screen('خطوات الوضوء', function (v) {
      var steps = wuduSteps();
      if (!steps.length) { v.appendChild(el('<div class="fthint">خطوات الوضوء بتتحمّل من بيانات التطبيق (SALAH_STEPS)، وهي مش ظاهرة دلوقتي.</div>')); return; }
      var s = state();
      v.appendChild(el('<div class="fthint">الترتيب والنص من بيانات التطبيق بالحرف. علّم على كل خطوة خلصتها، والعلامة بتتحفظ في جهازك.</div>'));
      var cnt = el('<div class="ftscnt"></div>');
      function paintCnt() { cnt.textContent = 'خلصت ' + ar(countDone(s)) + ' من ' + ar(steps.length); }
      v.appendChild(cnt);
      var i;
      for (i = 0; i < steps.length; i++) {
        (function (st, i) {
          var d = el('<div class="ftsstep' + (s.steps['s' + st.n] ? ' done' : '') + '"></div>');
          d.appendChild(el('<div class="ftsn">خطوة ' + ar(st.n) + '</div>'));
          d.appendChild(el('<div class="ftst">' + esc(st.title) + '</div>'));
          if (st.say) d.appendChild(el('<div class="ftssay">' + esc(st.say) + '</div>'));
          if (st.how) d.appendChild(el('<div class="ftshow">' + esc(st.how) + '</div>'));
          if (st.note) d.appendChild(el('<div class="ftsn2"><b>كلام الفقهاء:</b> ' + esc(st.note) + '</div>'));
          var b = el('<button class="ftbtn ghost" type="button">' + (s.steps['s' + st.n] ? 'متعلمة ✓' : 'علّم عليها') + '</button>');
          b.onclick = function () {
            var now = state();
            if (now.steps['s' + st.n]) delete now.steps['s' + st.n]; else now.steps['s' + st.n] = 1;
            var all = countDone(now) >= steps.length;
            if (all && !now.__all) { now.wudu = (now.wudu || 0) + 1; now.__all = 1; }
            if (!all) now.__all = 0;
            save(now); s = now;
            if (now.steps['s' + st.n]) d.className = 'ftsstep done'; else d.className = 'ftsstep';
            b.textContent = now.steps['s' + st.n] ? 'متعلمة ✓' : 'علّم عليها';
            paintCnt();
          };
          d.appendChild(b);
          v.appendChild(d);
        })(steps[i], i);
      }
      var rst = el('<button class="ftbtn ghost" type="button">ابدأ من جديد</button>');
      rst.onclick = function () {
        var now = state(); now.steps = {}; now.__all = 0; save(now); s = now; paintCnt();
        var all = v.querySelectorAll('.ftsstep'), bs = v.querySelectorAll('.ftsstep .ftbtn'), j;
        for (j = 0; j < all.length; j++) all[j].className = 'ftsstep';
        for (j = 0; j < bs.length; j++) bs[j].textContent = 'علّم عليها';
      };
      v.appendChild(rst);
      v.appendChild(el('<div class="fthint">ملاحظة: «الوضوء الكامل» بيتحسب مرة كل ما تعلّم العشرة كلهم. لو شلت علامة وعلّمتها تاني مش بيتحسب مرتين.</div>'));
    });
  }

  function cardsScreen(title, arr, intro) {
    screen(title, function (v) { cardList(v, arr, intro); });
  }

  function adhkarScreen() {
    screen('أذكار الوضوء', function (v) {
      var before = adhkar('الذكر قبل الوضوء'), after = adhkar('الذكر بعد الفراغ من الوضوء'), i;
      v.appendChild(el('<div class="fthint">النصوص دي من بيانات الأذكار في التطبيق زي ما هي.</div>'));
      v.appendChild(el('<div class="ftpill">قبل الوضوء</div>'));
      if (!before.length) v.appendChild(el('<div class="fthint">مفيش ذكر قبل الوضوء في بيانات الأذكار.</div>'));
      for (i = 0; i < before.length; i++) v.appendChild(el('<div class="ftsstep"><div class="ftssay">' + esc(before[i].t) + '</div></div>'));
      v.appendChild(el('<div class="ftpill">بعد الفراغ من الوضوء</div>'));
      if (!after.length) v.appendChild(el('<div class="fthint">مفيش ذكر بعد الوضوء في بيانات الأذكار.</div>'));
      for (i = 0; i < after.length; i++) v.appendChild(el('<div class="ftsstep"><div class="ftssay">' + esc(after[i].t) + '</div></div>'));
      v.appendChild(el('<div class="fthint">ودعاء «اللهم اجعلني من التوابين» موجود في آخر خطوة من خطوات الوضوء.</div>'));
    });
  }

  /* ---------- القسم الثاني: الأذان والإقامة ---------- */
  function adhanHome() {
    screen('الأذان والإقامة', function (v) {
      v.appendChild(el('<div class="ftpill">قسم الصلاة · الجزء الأول</div>'));
      v.appendChild(el('<div class="fthint">ألفاظهما زي ما هي في بيانات التطبيق، وأحكامهما من الأحاديث اللي في التطبيق، واللي تقوله وانت سامع من أذكار الآذان.</div>'));
      v.appendChild(rowEl('ألفاظ الأذان', 'اللي في بيانات التطبيق، بمصادره', ar(DATA.adhan.words.length) + ' حديث', function () { adhanWordsScreen(); }));
      v.appendChild(rowEl('ألفاظ الإقامة', 'قد قامت الصلاة، ووتر الإقامة', ar(DATA.adhan.iqama.length) + ' حديث', function () { adhanIqamaScreen(); }));
      v.appendChild(rowEl('أحكامهما', 'الشفع والوتر، أجر المؤذن، وأحكام عملية', ar(DATA.adhan.rules.length + DATA.adhan.cards.length), function () { adhanRulesScreen(); }));
      v.appendChild(rowEl('اللي تقوله وانت سامع', 'إجابة المؤذن والصلاة على النبي والدعاء', ar(adhkar('أذكار الآذان').length + DATA.adhan.say.length), function () { adhanSayScreen(); }));
    });
  }

  function adhanWordsScreen() {
    screen('ألفاظ الأذان', function (v) {
      v.appendChild(el('<div class="fthint">دي الألفاظ اللي مكتوبة في بيانات التطبيق بالحرف، وكل واحدة بمصدرها.</div>'));
      v.appendChild(el('<div class="ftpill">التكبير والشهادتين</div>'));
      v.appendChild(hadEl(DATA.adhan.words[0]));
      v.appendChild(el('<div class="ftpill">نداء الصلاة والفلاح</div>'));
      var az = adhkar('أذكار الآذان'), i;
      for (i = 0; i < az.length; i++) {
        if (az[i].t && bare(az[i].t).indexOf('حي على') >= 0) {
          v.appendChild(el('<div class="ftshad"><div class="ftsht">«' + esc(az[i].t) + '»</div><div class="ftsq2">من أذكار الآذان في بيانات التطبيق</div></div>'));
        }
      }
      v.appendChild(el('<div class="ftpill">العدد في الحديث</div>'));
      v.appendChild(hadEl(DATA.adhan.iqama[1]));
      v.appendChild(el('<div class="ftpill">من أول ما اتشرع</div>'));
      v.appendChild(hadEl(DATA.adhan.words[1]));
      v.appendChild(hadEl(DATA.adhan.words[2]));
      v.appendChild(el('<div class="fthint">الألفاظ اللي فوق هي اللي في بيانات التطبيق. النص الكامل مرتّب مش مكتوب في البيانات كنص واحد، فما كتبناش نص من عندنا، والرجوع فيه للأحاديث اللي في قسم «أحكامهما».</div>'));
    });
  }

  function adhanIqamaScreen() {
    screen('ألفاظ الإقامة', function (v) {
      v.appendChild(el('<div class="fthint">ألفاظ الإقامة من الأحاديث اللي في التطبيق، بنصها ومصدرها.</div>'));
      var i;
      for (i = 0; i < DATA.adhan.iqama.length; i++) v.appendChild(hadEl(DATA.adhan.iqama[i]));
    });
  }

  function adhanRulesScreen() {
    screen('أحكام الأذان والإقامة', function (v) {
      hadList(v, DATA.adhan.rules, 'أحاديث في الأذان والإقامة، بنصها ومصدرها زي ما هي في التطبيق.');
      cardList(v, DATA.adhan.cards, 'وأحكام عملية من كروت الفقه في التطبيق.');
    });
  }

  function adhanSayScreen() {
    screen('اللي تقوله وانت سامع', function (v) {
      v.appendChild(el('<div class="fthint">أذكار الآذان من بيانات التطبيق بالحرف، وبعدها الأحاديث اللي فيها الثواب والدعاء.</div>'));
      var az = adhkar('أذكار الآذان'), i;
      if (!az.length) v.appendChild(el('<div class="fthint">أذكار الآذان مش ظاهرة من بيانات التطبيق دلوقتي.</div>'));
      for (i = 0; i < az.length; i++) {
        v.appendChild(el('<div class="ftshad"><div class="ftsht">«' + esc(az[i].t) + '»</div><div class="ftsq2">أذكار الآذان · بيانات التطبيق' + (az[i].c && az[i].c > 1 ? ' · ' + ar(az[i].c) + ' مرات' : '') + '</div></div>'));
      }
      hadList(v, DATA.adhan.say, 'وأحاديث إجابة المؤذن:');
    });
  }

  /* ---------- القسم الثالث: شروط الصلاة ---------- */
  var SH_SECS = [
    { id: 'wajib', t: 'شروط الوجوب', s: 'مين تجب عليه الصلاة أصلاً', f: function () { shScreen('wajib'); } },
    { id: 'taharah', t: 'الشرط الأول: الطهارة', s: 'من أحدث ما تصحش صلاته', f: function () { shScreen('taharah'); } },
    { id: 'satr', t: 'الشرط الثاني: الستر', s: 'الزينة والثياب قبل ما تقف', f: function () { shScreen('satr'); } },
    { id: 'qibla', t: 'الشرط الثالث: استقبال القبلة', s: 'شطر المسجد الحرام، واللي مش قادر يحددها', f: function () { shScreen('qibla'); } },
    { id: 'niyyah', t: 'الشرط الرابع: النية', s: 'مكانها القلب، وإخلاص العمل', f: function () { shScreen('niyyah'); } },
    { id: 'waqt', t: 'الشرط الخامس: دخول الوقت', s: 'الصلاة موقوتة، ولكل صلاة وقتها', f: function () { shScreen('waqt'); } }
  ];
  function shSec(id) { var i; for (i = 0; i < SH_SECS.length; i++) if (SH_SECS[i].id === id) return SH_SECS[i]; return null; }

  function shurutHome() {
    screen('شروط الصلاة', function (v) {
      v.appendChild(el('<div class="ftpill">قسم الصلاة · الجزء الأول</div>'));
      v.appendChild(el('<div class="fthint">خمسة شروط قبل ما تقف تصلي، وكل شرط له كروته بمصادرها. الكلام هنا منقول من بيانات التطبيق، والشرح بالعامية.</div>'));
      var i;
      for (i = 0; i < SH_SECS.length; i++) {
        (function (sec) {
          v.appendChild(rowEl(sec.t, sec.s, ar(DATA.shurut[sec.id].length) + ' كارت', function () { sec.f(); }));
        })(SH_SECS[i]);
      }
      v.appendChild(el('<div class="fthint">الشروط دي هي اللي عليها الكلام في الجزء الأول. سنن الصلاة ومبطلاتها وتفاصيل الركوع والسجود مكانها الجزء الثاني.</div>'));
    });
  }

  function shScreen(key) {
    var sec = shSec(key);
    screen(sec ? sec.t : 'شروط الصلاة', function (v) {
      if (key === 'niyyah') {
        var ny = niyyahStep();
        if (ny) {
          v.appendChild(el('<div class="ftpill">من خطوات الصلاة في التطبيق</div>'));
          var d = el('<div class="ftsstep"></div>');
          d.appendChild(el('<div class="ftst">' + esc(ny.title) + '</div>'));
          if (ny.how) d.appendChild(el('<div class="ftshow">' + esc(ny.how) + '</div>'));
          if (ny.note) d.appendChild(el('<div class="ftsn2"><b>كلام الفقهاء:</b> ' + esc(ny.note) + '</div>'));
          v.appendChild(d);
        }
      }
      cardList(v, DATA.shurut[key] || [], key === 'wajib' ? 'شروط وجوب الصلاة قبل شروط صحتها.' : '');
      if (key === 'taharah') v.appendChild(el('<div class="fthint">خطوات الوضوء نفسها في «الطهارة والوضوء».</div>'));
    });
  }

  /* ---------- التسجيل في مصفوفة المميزات ---------- */
  var FEATS = [
    { key: 'salahtaharah', title: 'الطهارة والوضوء', sub: 'خطوات الوضوء · فرائضه وسننه · نواقضه · الغسل والتيمم · الماء', run: taharahHome },
    { key: 'salahadhan', title: 'الأذان والإقامة', sub: 'ألفاظهما · أحكامهما · اللي تقوله وانت سامع', run: adhanHome },
    { key: 'salahshurut', title: 'شروط الصلاة', sub: 'الطهارة · الستر · القبلة · النية · الوقت', run: shurutHome }
  ];
  function hasKey(arr, k) { var i; for (i = 0; i < arr.length; i++) { if (arr[i] && arr[i].key === k) return true; } return false; }
  function reg() {
    var A = W.__FT_FEATURES;
    if (!A || !A.push) return false;
    var B = W.__FT_ALL, i;
    for (i = 0; i < FEATS.length; i++) {
      if (!hasKey(A, FEATS[i].key)) A.push(FEATS[i]);
      if (B && B.push && B !== A && !hasKey(B, FEATS[i].key)) B.push(FEATS[i]);
    }
    return true;
  }
  function tiles() {
    var g = document.getElementById('ftgrid');
    if (!g) return false;
    var i, j, have = {}, ts = g.querySelectorAll('.tile');
    for (i = 0; i < ts.length; i++) have[ts[i].getAttribute('data-ft')] = 1;
    for (i = 0; i < FEATS.length; i++) {
      if (have[FEATS[i].key]) continue;
      (function (f) {
        var t = el('<div role="button" tabindex="0" class="tile" data-ft="' + f.key + '">' + esc(f.title) + '<small>' + esc(f.sub || '') + '</small></div>');
        t.onclick = function () { W.__FT_OPEN(f.key); };
        t.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } };
        g.appendChild(t);
      })(FEATS[i]);
    }
    return true;
  }
  function boot() { reg(); tiles(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  setTimeout(boot, 900);
  setTimeout(boot, 2500);
})();
