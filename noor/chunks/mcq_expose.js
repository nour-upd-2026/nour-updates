/* يعرّض window.MCQ_BANK للقراءة من برّه (حزمة الألعاب وغيرها).
   بيبنيها من MCQ_K بعد ما البيانات تحمّل، بنفس مواضع app.js (بعد حشو -1). */
(function () {
  'use strict';
  var W = window;
  if (W.__MCQ_EXPOSE__) return;
  W.__MCQ_EXPOSE__ = 1;

  function build() {
    var K = W.MCQ_K || {}, SEC = W.SECTIONS || {};
    var keys = Object.keys(K);
    if (!keys.length) return 0;
    var out = [];
    keys.forEach(function (kind) {
      var o = K[kind];
      if (!o || !o.r || !o.s) return;
      var S = o.s, sk = SEC[kind] || [];
      for (var i = 0; i < o.r.length; i++) {
        var r = o.r[i];
        var kd = kind.indexOf('cards') === 0 ? 'cards' : kind;
        out.push({
          kind: kd,
          q: S[r[1]] || S[r[0]] || '',
          answer: S[r[2]] || S[r[1]] || '',
          wrong: (r[3] && r[3].map) ? r[3].map(function (j) { return S[j]; }) : [],
          explain: r[4] >= 0 ? S[r[4]] : '',
          src: r[6] >= 0 ? S[r[6]] : '',
          topic: r[6] >= 0 ? S[r[6]] : '',
          details: r[7] >= 0 ? S[r[7]] : '',
          meaning: r[8] >= 0 ? S[r[8]] : '',
          sec: sk.length > i * 2 ? [sk[i * 2], sk[i * 2 + 1]] : null
        });
      }
    });
    if (out.length) {
      W.__MCQ_BUILT__ = out;
      W.__MCQ_BANK_READY__ = 1;
    }
    return out.length;
  }

  /* بناء عند أول قراءة فقط (مش على طول) — توفير ذاكرة على الأجهزة الضعيفة */
  var cached = null;
  try {
    Object.defineProperty(W, 'MCQ_BANK', {
      configurable: true,
      get: function () {
        if (!cached || cached.length === 0) {
          build();
          cached = W.__MCQ_BUILT__ || null;
        }
        return cached || [];
      },
      set: function (v) { cached = v; }
    });
  } catch (e) { build(); }

  W.exposeMcqBank = function () { build(); cached = W.__MCQ_BUILT__ || null; return (cached || []).length; };
})();
