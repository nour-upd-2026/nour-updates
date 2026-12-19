/* ==========================================================================
   نور الإيمان — الميزات اللي محتاجة مفتاح Gemini (ai-online.js)
   اختياري بالكامل: التطبيق شغال أوفلاين من غيرها.
   المفتاح بيتخزن على الجهاز في الإعدادات، مش في الكود.
   كل استدعاء بيقول للمستخدم قبل ما يستهلك نت.
   ========================================================================== */
(function (root) {
  'use strict';

  var ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent';

  var SYSTEM = [
    'أنت مساعد داخل تطبيق إسلامي. قواعدك:',
    '1) جاوب فقط من المقاطع المرفقة بين <<< >>>. لو الإجابة مش فيها اكتب: غير مذكور في المحتوى.',
    '2) ما تخترعش آية ولا حديث ولا رقم. ما تفتيش ولا تحكم شرعيًا من عندك.',
    '3) اذكر المصدر المكتوب جوه المقطع زي ما هو.',
    '4) الرد بالعامية المصرية البسيطة، في ٣ أسطر بحد أقصى.'
  ].join('\n');

  function getKey() {
    try { return (JSON.parse(localStorage.getItem('noor_ai_cfg') || '{}').key || '').trim(); } catch (e) { return ''; }
  }

  function available() { return !!getKey(); }

  // passages: [{title, body, source}] — بتتبعت بس اللي اتلقى أوفلاين، محدودة الحجم
  function ask(question, passages, opts) {
    opts = opts || {};
    var key = getKey();
    if (!key) return Promise.resolve({ ok: false, reason: 'مفيش مفتاح — الميزة دي اختيارية ومحتاجة مفتاحك من الإعدادات.' });
    if (!passages || !passages.length) return Promise.resolve({ ok: false, reason: 'مفيش مقاطع موثقة أبعتها — الإجابة هتبقى تخمين.' });

    var ctx = passages.slice(0, opts.maxPassages || 4).map(function (p, i) {
      return '<<< مقطع ' + (i + 1) + ' | المصدر: ' + (p.source || p.title || 'غير مذكور') + '\n' +
        String(p.body || p.quote || '').slice(0, 900) + ' >>>';
    }).join('\n');

    var payload = {
      systemInstruction: { parts: [{ text: SYSTEM }] },
      contents: [{ role: 'user', parts: [{ text: 'المقاطع:\n' + ctx + '\n\nالسؤال: ' + question }] }],
      generationConfig: { temperature: 0.1, maxOutputTokens: 300 }
    };

    var bytes = JSON.stringify(payload).length;
    if (bytes > (opts.maxBytes || 12000)) return Promise.resolve({ ok: false, reason: 'السؤال كبير على النت المحدود.' });

    return fetch(ENDPOINT + '?key=' + encodeURIComponent(key), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }).then(function (r) {
      if (!r.ok) return { ok: false, reason: 'الخدمة رفضت (' + r.status + ') — يمكن الحصة اليومية خلصت.' };
      return r.json();
    }).then(function (j) {
      if (!j || !j.candidates || !j.candidates[0]) return { ok: false, reason: 'مفيش رد من الخدمة.' };
      var parts = j.candidates[0].content && j.candidates[0].content.parts || [];
      var text = parts.map(function (p) { return p.text || ''; }).join('').trim();
      return { ok: true, text: text, bytes: bytes, sources: passages.map(function (p) { return p.source || p.title; }) };
    }).catch(function (e) {
      return { ok: false, reason: 'النت قطع أو المفتاح غلط.' };
    });
  }

  root.NoorAIOnline = { available: available, ask: ask, getKey: getKey };
}(typeof self !== 'undefined' ? self : this));
