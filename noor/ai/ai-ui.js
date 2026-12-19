/* ==========================================================================
   نور الإيمان — واجهة قسم الذكاء الاصطناعي (ai-ui.js)
   بتشتغل مع ai-engine.js. مفيش أي مكتبة خارجية، وكل حاجة أوفلاين.
   الاستخدام:  NoorAIUI.mount(document.getElementById('app'), { items: [...] })
   ========================================================================== */
(function (root) {
  'use strict';
  if (!root.NoorAI) { console.error('ai-engine.js لازم يتحمّل الأول'); return; }
  var AI = root.NoorAI;

  var KEY_HIST = 'noor_ai_hist';
  var KEY_FAV = 'noor_ai_fav';
  var KEY_CFG = 'noor_ai_cfg';

  function ls(k, d) { try { return JSON.parse(localStorage.getItem(k) || d); } catch (e) { return JSON.parse(d); } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function el(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt !== undefined) e.textContent = txt;
    return e;
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  var U = { items: [], cfg: null, tab: 'chat', lastAsk: null, report: null };

  /* ------------------------------------------------------------ الشات */
  function chatScreen(host) {
    var wrap = el('div', 'ai-chat');
    var log = el('div', 'ai-log');
    var bar = el('div', 'ai-bar');
    var input = el('input', 'ai-input');
    input.type = 'text';
    input.placeholder = 'اسأل أي حاجة في محتوى التطبيق…';
    input.setAttribute('autocomplete', 'off');
    var send = el('button', 'ai-send', 'اسأل');
    var chips = el('div', 'ai-chips');
    ['الصبر', 'ملك الموت', 'قصة يوسف', 'أركان الإسلام', 'دعاء الهم'].forEach(function (t) {
      var c = el('button', 'ai-chip', t);
      c.onclick = function () { input.value = t; ask(t); };
      chips.appendChild(c);
    });

    function addBubble(html, who) {
      var b = el('div', 'ai-bubble ' + who);
      b.innerHTML = html;
      log.appendChild(b);
      log.scrollTop = log.scrollHeight;
      return b;
    }

    function startQuiz(topic) {
      var qs = [];
      try { qs = AI.quizOnTopic(topic, 3); } catch (e) { qs = []; }
      if (!qs.length) { addBubble('<div class="ai-none">مفيش أسئلة على «' + esc(topic || 'ده') + '» في المحتوى.</div>', 'ai'); return; }
      var i = 0, right = 0;
      try { AI.saveExam({ questions: qs, index: 0, right: 0 }); } catch (e0) {}
      function next() {
        if (i >= qs.length) {
          addBubble('<div class="ai-answer">خلصنا: ' + right + ' من ' + qs.length + ' صح</div>', 'ai');
          try { AI.clearExam(); } catch (e0) {}
          return;
        }
        var q = qs[i];
        var html = '<div class="ai-quizq">سؤال ' + (i + 1) + ' من ' + qs.length + ': ' + esc(q.q) + '</div><div class="ai-opts">' +
          (q.options || []).map(function (o, k) { return '<button class="ai-opt" data-k="' + k + '">' + esc(o) + '</button>'; }).join('') +
          '</div><div class="ai-fb"></div>';
        var b = addBubble(html, 'ai');
        b.querySelectorAll('[data-k]').forEach(function (btn) {
          btn.onclick = function () {
            var chosen = (q.options || [])[+btn.getAttribute('data-k')];
            var correct = String(chosen) === String(q.answer);
            if (correct) right++;
            try { AI.recordAnswer(localStorage, q.id, correct); AI.logQuestion(q.section || topic); } catch (e0) {}
            b.querySelector('.ai-fb').innerHTML = (correct ? '<span class="ai-ok">✓ صح</span>' : '<span class="ai-no">✗ غلط — الصح: ' + esc(q.answer) + '</span>') +
              (q.explain ? '<div class="ai-src">' + esc(q.explain) + '</div>' : '');
            b.querySelectorAll('[data-k]').forEach(function (x) {
              x.disabled = true;
              if (x.textContent === String(q.answer)) x.classList.add('ok');
              else if (x === btn) x.classList.add('no');
            });
            i++;
            try { AI.saveExam({ questions: qs, index: i, right: right }); } catch (e0) {}
            setTimeout(next, 450);
          };
        });
      }
      next();
    }

    function ask(text) {
      if (!text || !text.trim()) return;
      var cmd = null;
      try { cmd = AI.parseQuizCommand(text); } catch (e) { cmd = null; }
      if (cmd) {
        addBubble('<span class="ai-q">' + esc(text) + '</span>', 'me');
        startQuiz(cmd.topic);
        return;
      }
      var g = AI.guard('ask', function () { askInner(text); }, 'مش قادر أجاوب دلوقتي');
      if (!g.ok) addBubble('<div class="ai-none">' + esc(g.error) + '</div>', 'ai');
    }

    function askInner(text) {
      var hist = ls(KEY_HIST, '[]');
      hist.push({ q: text, t: Date.now() });
      lsSet(KEY_HIST, hist.slice(-200));

      addBubble('<span class="ai-q">' + esc(text) + '</span>', 'me');
      var a = AI.ask(text);
      U.lastAsk = { q: text, a: a };

      if (!a.found) {
        var html = '<div class="ai-none">غير مذكور في محتوى التطبيق.</div>';
        if (a.nearest && a.nearest.length) {
          html += '<div class="ai-hint">أقرب كلمات لقيتها: ' + a.nearest.map(esc).join(' · ') + '</div>';
        }
        if (a.suggested && a.suggested.length) {
          html += '<div class="ai-hint">يمكن تقصد:</div><div class="ai-sugg">' +
            a.suggested.slice(0, 4).map(function (s) { return '<button class="ai-chip" data-q="' + esc(s) + '">' + esc(s) + '</button>'; }).join('') + '</div>';
        }
        var nb = addBubble(html, 'ai');
        nb.querySelectorAll('[data-q]').forEach(function (b2) {
          b2.onclick = function () { input.value = b2.getAttribute('data-q'); ask(b2.getAttribute('data-q')); };
        });
        return;
      }

      var html2 = '';
      if (a.followUp) html2 += '<div class="ai-hint">كمّلت على: ' + esc(a.followUp.entity) + '</div>';
      html2 += '<div class="ai-answer">' + esc(a.text) + '</div>';
      html2 += '<div class="ai-src">' + (a.source ? esc(a.source) : 'مصدر غير مذكور') +
        (a.section ? ' · ' + esc(a.section) : '') + '</div>';
      html2 += '<div class="ai-meta">ثقة ' + Math.round(a.confidence * 100) + '%' +
        (a.why ? ' · ' + esc(a.why) : '') + '</div>';
      html2 += '<div class="ai-actions">' +
        '<button class="ai-mini" data-act="open">افتح البطاقة</button>' +
        '<button class="ai-mini" data-act="tts">اسمعه</button>' +
        '<button class="ai-mini" data-act="fav">حفظ</button>' +
        '<button class="ai-mini" data-act="copy">انسخ بمصدره</button>' +
        '</div>';
      if (a.alternatives && a.alternatives.length) {
        html2 += '<div class="ai-hint">كمان:</div><div class="ai-sugg">' +
          a.alternatives.slice(0, 3).map(function (x) {
            return '<button class="ai-chip" data-id="' + esc(x.id) + '">' + esc(x.title) + '</button>';
          }).join('') + '</div>';
      }
      var b = addBubble(html2, 'ai');
      try { AI.recordRead(a.id); AI.recordUsage('سؤال'); } catch (e0) {}
      b.querySelector('[data-act="open"]').onclick = function () { AI.recordClick(text, a.id); openItem(a.id); };
      b.querySelector('[data-act="tts"]').onclick = function () { speak(a.text); };
      b.querySelector('[data-act="fav"]').onclick = function () {
        var f = ls(KEY_FAV, '[]');
        if (f.indexOf(a.id) < 0) f.push(a.id);
        lsSet(KEY_FAV, f);
        b.querySelector('[data-act="fav"]').textContent = 'اتحفظ ✓';
      };
      b.querySelector('[data-act="copy"]').onclick = function () {
        var txt = a.text + '\n— ' + (a.source || a.title);
        if (navigator.clipboard) navigator.clipboard.writeText(txt);
        b.querySelector('[data-act="copy"]').textContent = 'اتنسخ ✓';
      };
      b.querySelectorAll('[data-id]').forEach(function (c) {
        c.onclick = function () { openItem(c.getAttribute('data-id')); };
      });
    }

    function openItem(id) {
      var rec = AI.items[AI.state.byId[id]];
      if (!rec) return;
      try { AI.recordRead(id); } catch (e0) {}
      addBubble('<div class="ai-cardview"><div class="ai-ct">' + esc(rec.title) + '</div><div class="ai-cb">' +
        esc(rec.body) + '</div><div class="ai-src">' + esc(rec.source || 'مصدر غير مذكور') + '</div></div>', 'ai');
    }

    send.onclick = function () { ask(input.value); input.value = ''; };
    input.onkeydown = function (e) { if (e.key === 'Enter') { ask(input.value); input.value = ''; } };

    bar.appendChild(input);
    if (AI.voiceSupport && AI.voiceSupport()) {
      var mic = el('button', 'ai-mic', '🎤');
      mic.title = 'اسأل بصوتك';
      mic.onclick = function () {
        mic.disabled = true; mic.textContent = '…';
        AI.listenOnce(function (r) {
          mic.disabled = false; mic.textContent = '🎤';
          if (r && r.ok && r.text) { input.value = r.text; ask(r.text); }
          else addBubble('<div class="ai-none">' + esc((r && r.reason) || 'مش سامع') + '</div>', 'ai');
        });
      };
      bar.appendChild(mic);
    }
    bar.appendChild(send);
    wrap.appendChild(log);
    wrap.appendChild(chips);
    wrap.appendChild(bar);
    host.appendChild(wrap);
    addBubble('<div class="ai-welcome">أهلاً. أنا بحث التطبيق — بجاوب من محتواه بس، وبعرض المصدر. لو الإجابة مش موجودة أقولك «غير مذكور».</div>', 'ai');
  }

  function speak(text) {
    try {
      var u = new SpeechSynthesisUtterance(text);
      u.lang = 'ar-EG';
      u.rate = 0.95;
      speechSynthesis.speak(u);
    } catch (e) {}
  }

  /* ------------------------------------------------------------ الأدوات */

  function quiz(out) {
    var pool = AI.items.filter(function (r) { return r.body && r.body.length > 60; });
    if (!pool.length) { out.innerHTML = '<p class="ai-hint">محتوى قليل — محتاج بطاقات أطول.</p>'; return; }
    var rec = pool[Math.floor(Math.random() * pool.length)];
    var q = AI.makeQuestion(rec.id, ['mcq', 'tf', 'fill'][Math.floor(Math.random() * 3)]);
    if (!q) { out.innerHTML = '<p class="ai-hint">مش قادر أعمل سؤال من البطاقة دي.</p>'; return; }
    var html = '<div class="ai-qbox"><div class="ai-quizq">' + esc(q.q) + '</div><div class="ai-opts">';
    q.options.forEach(function (o, i) { html += '<button class="ai-opt" data-i="' + i + '">' + esc(o) + '</button>'; });
    html += '</div><div class="ai-fb"></div></div>';
    out.innerHTML = html;
    out.querySelectorAll('.ai-opt').forEach(function (b) {
      b.onclick = function () {
        var res = AI.checkAnswer(q, b.textContent);
        AI.recordAnswer(localStorage, q.id, res.correct);
        out.querySelectorAll('.ai-opt').forEach(function (x) { x.disabled = true; });
        b.classList.add(res.correct ? 'ok' : 'no');
        out.querySelector('.ai-fb').innerHTML = (res.correct ? 'صح ✓' : 'غلط — الصح: ' + esc(res.expected)) +
          '<div class="ai-hint">' + esc(q.explain) + '</div>' +
          '<button class="ai-chip" id="again">سؤال تاني</button>';
        out.querySelector('#again').onclick = function () { out.innerHTML = ''; quiz(out); };
      };
    });
  }

  function review(out) {
    var store = ls('noor_ai_srs', '{}');
    var now = Math.floor(Date.now() / 86400000);
    var due = [];
    for (var id in store) if ((store[id].due || 0) <= now) due.push(id);
    if (!due.length) { out.innerHTML = '<p class="ai-hint">مفيش مراجعة مستحقة النهاردة.</p>'; return; }
    var id = due[0];
    var rec = AI.items[AI.state.byId[id]];
    if (!rec) { out.innerHTML = '<p class="ai-hint">البطاقة مش موجودة.</p>'; return; }
    out.innerHTML = '<div class="ai-qbox"><div class="ai-quizq">' + esc(rec.title) + '</div>' +
      '<div class="ai-hint">افتكر المحتوى، بعدين قيّم نفسك:</div><div class="ai-opts">' +
      '<button class="ai-opt" data-g="0">نسيته</button><button class="ai-opt" data-g="1">صعب</button>' +
      '<button class="ai-opt" data-g="2">تمام</button><button class="ai-opt" data-g="3">سهل</button></div>' +
      '<div class="ai-fb"></div></div>';
    out.querySelectorAll('[data-g]').forEach(function (b) {
      b.onclick = function () {
        var g = +b.getAttribute('data-g');
        store[id] = AI.srs.grade(store[id], g, now);
        lsSet('noor_ai_srs', store);
        out.querySelector('.ai-fb').innerHTML = '<div class="ai-cb">' + esc(rec.body) + '</div>' +
          '<div class="ai-src">' + esc(rec.source || '') + '</div>' +
          '<div class="ai-hint">المراجعة الجاية بعد ' + store[id].interval + ' يوم</div>';
      };
    });
  }

  function compareTool(out) {
    if (AI.items.length < 2) { out.innerHTML = '<p class="ai-hint">محتاج عنصرين على الأقل.</p>'; return; }
    var a = AI.items[0], b = AI.items[1];
    var res = AI.compare(a.id, b.id);
    out.innerHTML = '<div class="ai-cmp"><div><b>' + esc(res.a.title) + '</b><div class="ai-hint">' +
      esc(res.a.source) + '</div></div><div><b>' + esc(res.b.title) + '</b><div class="ai-hint">' +
      esc(res.b.source) + '</div></div></div>' +
      '<div class="ai-hint">كلمات مشتركة: ' + res.common.slice(0, 12).map(esc).join('، ') + '</div>' +
      '<div class="ai-hint">' + esc(res.note) + '</div>';
  }

  function timelineTool(out) {
    var tl = AI.timeline();
    if (!tl.length) { out.innerHTML = '<p class="ai-hint">مفيش عناصر بتاريخ مسجل.</p>'; return; }
    out.innerHTML = '<ul class="ai-tl">' + tl.map(function (x) {
      return '<li><span>' + esc(x.date) + '</span> ' + esc(x.title) + '</li>';
    }).join('') + '</ul>';
  }

  function profileTool(out) {
    var name = AI.items[0] ? (AI.items[0].tags && AI.items[0].tags[0]) || AI.items[0].title.split(' ')[1] || AI.items[0].title : '';
    var p = AI.entityProfile(name);
    out.innerHTML = '<div class="ai-quizq">' + esc(name) + ' — ' + p.count + ' موضع</div>' +
      '<div class="ai-hint">' + Object.keys(p.sections).map(function (s) {
        return esc(s) + ' (' + p.sections[s] + ')';
      }).join(' · ') + '</div>';
  }

  function qualityTool(out) {
    var q = AI.quality().slice(0, 8);
    out.innerHTML = '<table class="ai-tbl"><tr><th>القسم</th><th>عناصر</th><th>جودة</th></tr>' +
      q.map(function (r) {
        return '<tr><td>' + esc(r.section) + '</td><td>' + r.items + '</td><td>' + r.score + '</td></tr>';
      }).join('') + '</table>';
  }

  function boundsTool(out) {
    var b = AI.boundaries();
    out.innerHTML = '<div class="ai-hint">بيعمل:</div><ul class="ai-ul">' +
      b.can.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' +
      '<div class="ai-hint">مش بيعمل:</div><ul class="ai-ul no">' +
      b.cannot.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' +
      '<div class="ai-src">' + esc(b.note) + '</div>';
  }

  function suggestTool(out) {
    var qs = AI.suggestQuestions(AI.understand('الصبر'));
    out.innerHTML = '<div class="ai-sugg">' + qs.map(function (q) {
      return '<button class="ai-chip">' + esc(q) + '</button>';
    }).join('') + '</div>';
  }

  /* ---------- كتالوج الأدوات: كل أداة ليها اسم ومجموعة ودالة ---------- */
  function toolCatalog() {
    return [
      // تعلّم
      { g: 'تعلّم', n: 'اختبرني', f: quiz },
      { g: 'تعلّم', n: 'امتحان متوازن', f: examTool },
      { g: 'تعلّم', n: 'جلسة ٣ دقايق', f: sessionTool },
      { g: 'تعلّم', n: 'مراجعة اليوم', f: review },
      { g: 'تعلّم', n: 'كروت النهاردة', f: dailyTool },
      { g: 'تعلّم', n: 'خط تعلم', f: pathTool },
      { g: 'تعلّم', n: 'خطة أسبوعين', f: function (o) { o.innerHTML = rows(AI.twoWeekPlan(''), ['day', 'count', 'first']); } },
      { g: 'تعلّم', n: 'مسار ٣٠ يوم', f: function (o) { o.innerHTML = rows(AI.thirtyDayPath(), ['day', 'count', 'first']); } },
      { g: 'تعلّم', n: 'تحدي يومي', f: function (o) { var d = AI.dailyChallenge(); o.innerHTML = d.note + rows(d.questions.map(function (q, i) { return { n: i + 1, q: q.q }; }), ['n', 'q']); } },
      { g: 'تعلّم', n: 'أسئلة من غلطاتي', f: function (o) { o.innerHTML = rows(AI.questionsFromMistakes(localStorage, 10).map(function (q, i) { return { n: i + 1, q: q.q }; }), ['n', 'q']); } },
      { g: 'تعلّم', n: 'تحديد المستوى', f: function (o) { var p = AI.placementTest(); o.innerHTML = p.note + rows(p.stages.map(function (x) { return { stage: x.stage, q: x.question ? x.question.q : '—' }; }), ['stage', 'q']); } },
      { g: 'تعلّم', n: 'سؤال اليوم', f: function (o) { var q = AI.questionOfDay(); o.innerHTML = q ? '<div class="ai-quizq">' + esc(q.question.q) + '</div>' : '<p class="ai-hint">مفيش</p>'; } },
      { g: 'تعلّم', n: 'كلمة اليوم', f: function (o) { var w = AI.wordOfDay(); o.innerHTML = w ? '<div class="ai-quizq">' + esc(w.word) + '</div><div class="ai-cb">' + esc(w.meaning) + '</div><div class="ai-src">' + esc(w.source) + '</div>' : ''; } },
      { g: 'تعلّم', n: 'قسم الأسبوع', f: function (o) { var s = AI.sectionOfWeek(); o.innerHTML = s ? '<div class="ai-quizq">' + esc(s.section) + ' — ' + s.items + ' عنصر</div>' : ''; } },

      // أنا
      { g: 'أنا', n: 'نقاط ضعفي', f: weakTool },
      { g: 'أنا', n: 'خريطة تقدمي', f: function (o) { var p = AI.progressMap(localStorage); o.innerHTML = rows([p], ['items', 'asked', 'askedPercent', 'dueToday']); } },
      { g: 'أنا', n: 'الالتزام', f: function (o) { var p = AI.planAdherence(localStorage); o.innerHTML = '<div class="ai-hint">أيام نشاط: ' + p.activeDays + ' · سلسلة: ' + p.streak + '</div>' + rows(p.lastDays, ['day', 'questions']); } },
      { g: 'أنا', n: 'أين توقفت', f: function (o) { var w = AI.whereStopped(localStorage); o.innerHTML = '<div class="ai-hint">' + esc(w.note) + '</div>'; } },
      { g: 'أنا', n: 'جدول الأسبوع', f: function (o) { o.innerHTML = rows(AI.weeklySchedule(localStorage), ['day', 'cards']); } },
      { g: 'أنا', n: 'قوة الذاكرة', f: function (o) { o.innerHTML = rows(AI.memoryStrength(localStorage), ['section', 'cards', 'strength']); } },
      { g: 'أنا', n: 'اللي بنساه بسرعة', f: function (o) { o.innerHTML = rows(AI.fastForgetting(localStorage), ['id', 'ease', 'interval']); } },
      { g: 'أنا', n: 'أدواتي المستخدمة', f: function (o) { o.innerHTML = rows(AI.usedFeatures(localStorage), ['tool', 'uses']); } },
      { g: 'أنا', n: 'مؤشر التخمين', f: function (o) { var g = AI.guessingIndex(localStorage); o.innerHTML = '<div class="ai-hint">' + esc(g.note) + '</div>' + rows([g], ['quickAnswers', 'answers', 'ratio']); } },
      { g: 'أنا', n: 'توزيع الوقت', f: function (o) { o.innerHTML = rows(AI.timeDistribution(localStorage), ['section', 'answers']); } },

      // محتوى
      { g: 'محتوى', n: 'جودة المحتوى', f: qualityTool },
      { g: 'محتوى', n: 'تقرير الجودة', f: reportTool },
      { g: 'محتوى', n: 'أهم ١٠ للمحرر', f: editorTool },
      { g: 'محتوى', n: 'أضعف الأقسام', f: function (o) { o.innerHTML = rows(AI.weakSectionsWhy(5).map(function (x) { return { section: x.section, score: x.score, reasons: x.reasons.join(' · ') }; }), ['section', 'score', 'reasons']); } },
      { g: 'محتوى', n: 'جاهزية الأقسام', f: function (o) { o.innerHTML = rows(AI.sectionsReadiness(20), ['section', 'score', 'status']); } },
      { g: 'محتوى', n: 'فهرس الأحكام', f: rulingsTool },
      { g: 'محتوى', n: 'المصطلحات', f: function (o) { o.innerHTML = rows(AI.glossaryIndex(30).map(function (g) { return { term: g.term, def: g.def.slice(0, 80), source: g.source }; }), ['term', 'def', 'source']); } },
      { g: 'محتوى', n: 'كلمات غريبة', f: function (o) { o.innerHTML = rows(AI.rareWordsIndex(30), ['word', 'df']); } },
      { g: 'محتوى', n: 'كروت مكررة', f: function (o) { o.innerHTML = rows(AI.duplicates(0.6).slice(0, 20), ['a', 'b', 'similarity']); } },
      { g: 'محتوى', n: 'بلا مصدر', f: function (o) { o.innerHTML = rows(AI.missingSource().slice(0, 30), ['title', 'type']); } },
      { g: 'محتوى', n: 'مقطوع/ناقص', f: function (o) { o.innerHTML = rows(AI.brokenItems().slice(0, 30), ['title', 'why']); } },
      { g: 'محتوى', n: 'حشو', f: function (o) { o.innerHTML = rows(AI.padding().slice(0, 20), ['title', 'word', 'times']); } },
      { g: 'محتوى', n: 'أرقام متضاربة', f: function (o) { var c = AI.numberConflicts(); o.innerHTML = rows(c.map(function (x) { return { topic: x.topic, items: x.items.length }; }), ['topic', 'items']); } },
      { g: 'محتوى', n: 'تغطية الأقسام', f: function (o) { o.innerHTML = rows(AI.coverage().slice(0, 20), ['section', 'items', 'pct']); } },
      { g: 'محتوى', n: 'توازن الأقسام', f: function (o) { var b = AI.balanceIndex(); o.innerHTML = b ? rows([b], ['sections', 'max', 'min', 'avg', 'balanced']) : ''; } },
      { g: 'محتوى', n: 'خريطة ذهنية', f: function (o) { o.innerHTML = rows(AI.mindMap(10).map(function (x) { return { section: x.section, branches: x.branches.map(function (b) { return b.tag; }).join(' · ') }; }), ['section', 'branches']); } },
      { g: 'محتوى', n: 'ناقص لكل نبي', f: function (o) { o.innerHTML = rows(AI.prophetGaps(), ['name', 'items', 'status']); } },
      { g: 'محتوى', n: 'إملاء وترقيم', f: function (o) { o.innerHTML = rows(AI.punctuationIssues().slice(0, 20).map(function (x) { return { title: x.title, issues: x.issues.join(' · ') }; }), ['title', 'issues']); } },
      { g: 'محتوى', n: 'جمل طويلة', f: function (o) { o.innerHTML = rows(AI.longSentences(15), ['title', 'words']); } },
      { g: 'محتوى', n: 'تعميم زايد', f: function (o) { o.innerHTML = rows(AI.overgeneralization(15).map(function (x) { return { text: x.text.slice(0, 90), source: x.source }; }), ['text', 'source']); } },
      { g: 'محتوى', n: 'أثقل العناصر', f: function (o) { var h = AI.heavyItems(15); o.innerHTML = '<div class="ai-hint">الإجمالي ' + h.totalKB + ' كيلوبايت</div>' + rows(h.items, ['title', 'chars']); } },

      // بحث
      { g: 'بحث', n: 'ملف شخصية', f: profileTool },
      { g: 'بحث', n: 'خريطة علاقات', f: function (o) { var g = AI.graph(AI.items[0] ? AI.items[0].title.split(' ')[1] || '' : ''); o.innerHTML = rows(g.neighbours, ['name', 'weight']); } },
      { g: 'بحث', n: 'مقارنة', f: compareTool },
      { g: 'بحث', n: 'خط زمني', f: timelineTool },
      { g: 'بحث', n: 'رقم مرجعي', f: refTool },
      { g: 'بحث', n: 'صنّف سؤالك', f: classifyTool },
      { g: 'بحث', n: 'كلمة في الأقسام', f: function (o) { var q = prompt('اكتب كلمة:'); if (!q) return; o.innerHTML = rows(AI.wordSpread(q), ['section', 'count']); } },
      { g: 'بحث', n: 'شبكة الجذور', f: function (o) { var q = prompt('اكتب كلمة:'); if (!q) return; var r = AI.rootNetwork(q); o.innerHTML = '<div class="ai-hint">الجذر: ' + esc(r.root) + '</div>' + rows(r.forms, ['term', 'df']); } },
      { g: 'بحث', n: 'بحث متقدم', f: function (o) { var q = prompt('اكتب بحث:'); if (!q) return; var r = AI.searchAdvanced(q, { hasSource: true, sort: 'shortest', limit: 15 }); o.innerHTML = rows(r.results, ['title', 'section', 'source']); } },

      // تشخيص
      { g: 'تعلّم', n: 'تحدي الأسبوع', f: function (o) {
          var w = AI.weeklyChallenge();
          if (!w.questions.length) { o.innerHTML = '<p class="ai-hint">محتوى قليل لعمل تحدي.</p>'; return; }
          o.innerHTML = '<div class="ai-hint">تحدي الأسبوع ' + esc(w.week) + ' — ' + w.days + ' أسئلة</div>' + quizBody(w.questions, o);
        } },
      { g: 'تعلّم', n: 'اختبرني على اللي قريته', f: function (o) {
          var qs = AI.quizFromRecent(3);
          if (!qs.length) { o.innerHTML = '<p class="ai-hint">لسه مفيش حاجة قريتها.</p>'; return; }
          o.innerHTML = '<div class="ai-hint">من آخر اللي فتحته:</div>' + quizBody(qs, o);
        } },
      { g: 'تعلّم', n: 'أسئلة من بنك التطبيق', f: function (o) {
          var qs = AI.nativeQuiz(5);
          if (!qs.length) { o.innerHTML = '<p class="ai-hint">مفيش أسئلة جاهزة في المحتوى المحمّل.</p>'; return; }
          o.innerHTML = '<div class="ai-hint">' + qs.length + ' سؤال من بنك التطبيق نفسه:</div>' + quizBody(qs, o);
        } },
      { g: 'محتوى', n: 'خطأ شائع وتصحيحه', f: function (o) {
          var m = AI.commonMistakes(10);
          if (!m.length) { o.innerHTML = '<p class="ai-hint">مفيش بطاقات فيها «خطأ شائع» في المحتوى.</p>'; return; }
          o.innerHTML = m.map(function (x) {
            return '<div class="ai-qbox"><div class="ai-ct">' + esc(x.title) + '</div><div class="ai-cb">' + esc(x.body) + '</div>' +
              '<div class="ai-src">' + esc(x.section) + (x.source ? ' · ' + esc(x.source) : '') + '</div></div>';
          }).join('');
        } },
      { g: 'محتوى', n: 'شرح متكرر', f: function (o) {
          var sh = AI.sharedExplanations(8);
          if (!sh.length) { o.innerHTML = '<p class="ai-hint">مفيش شرح مكرر بين الأقسام.</p>'; return; }
          o.innerHTML = sh.map(function (x) {
            return '<div class="ai-qbox"><div class="ai-cb">' + esc(x.text) + '…</div><div class="ai-hint">في ' + x.count + ' أقسام: ' + esc(x.sections.join(' · ')) + '</div></div>';
          }).join('');
        } },
      { g: 'محتوى', n: 'أسماء متشابهة', f: function (o) {
          var sn = AI.similarNames(8);
          if (!sn.length) { o.innerHTML = '<p class="ai-hint">مفيش أسماء متشابهة لدرجة الالتباس.</p>'; return; }
          o.innerHTML = rows(sn, ['a', 'b', 'distance']);
        } },
      { g: 'محتوى', n: 'حوّل درس لكروت', f: function (o) {
          var t = prompt('الصق الدرس أو النص اللي عايز تقسّمه كروت:');
          if (!t) return;
          var cards = AI.splitToCards(t, 220);
          o.innerHTML = '<div class="ai-hint">' + cards.length + ' كارت:</div>' + cards.map(function (c) {
            return '<div class="ai-qbox"><div class="ai-ct">' + esc(c.title) + '</div><div class="ai-cb">' + esc(c.body) + '</div></div>';
          }).join('');
        } },
      { g: 'محتوى', n: 'خطوات مرقمة', f: function (o) {
          var t = prompt('الصق نص فيه خطوات مرقمة:');
          if (!t) return;
          var st = AI.steps(t);
          o.innerHTML = st.length ? st.map(function (x) { return '<div class="ai-hint">' + x.n + '. ' + esc(x.text) + '</div>'; }).join('') : '<p class="ai-hint">مفيش خطوات مرقمة في النص.</p>';
        } },
      { g: 'أنا', n: 'غبت فترة؟', f: function (o) {
          var b = AI.afterBreak();
          if (!b.needed) { o.innerHTML = '<p class="ai-hint">مراجعة خفيفة: ' + esc(b.reason) + '</p>'; return; }
          o.innerHTML = '<div class="ai-hint">' + esc(b.reason) + ' — نبدأ بـ ٣ كروت:</div>' +
            (b.cards || []).map(function (c) { return '<div class="ai-hint">· ' + esc(c.title) + '</div>'; }).join('') +
            (b.questions && b.questions.length ? quizBody(b.questions, o) : '');
        } },
      { g: 'أنا', n: 'آخر اللي قريته', f: function (o) {
          var a = AI.lastRead(8);
          o.innerHTML = a.length ? a.map(function (x) { return '<div class="ai-hint">· ' + esc(x.title) + ' <span class="ai-src">' + esc(x.section) + '</span></div>'; }).join('') : '<p class="ai-hint">لسه مفتحتش حاجة.</p>';
        } },
      { g: 'تشخيص', n: 'تقرير الاستخدام', f: function (o) {
          var u = AI.usageReport(5);
          if (!u.distinct) { o.innerHTML = '<p class="ai-hint">لسه مفيش استخدام مسجل.</p>'; return; }
          o.innerHTML = rows(u.top, ['action', 'count']) + (u.rare.length ? '<div class="ai-hint">الأقل استخدامًا:</div>' + rows(u.rare, ['action', 'count']) : '');
        } },
      { g: 'تشخيص', n: 'أبطأ الأقسام', f: function (o) {
          var sl = AI.slowestSections(8);
          o.innerHTML = sl.length ? rows(sl, ['section', 'avg', 'n']) : '<p class="ai-hint">لسه مفيش أوقات مسجلة.</p>';
        } },
      { g: 'تعلّم', n: 'عندك دقيقتين؟', f: function (o) {
          var tb = AI.timeBudget(2);
          var qs = AI.quizOnTopic('', tb.questions);
          o.innerHTML = '<div class="ai-hint">' + esc(tb.label) + '</div>' + quizBody(qs, o);
        } },
      { g: 'تعلّم', n: 'اللي بتفشل فيه', f: function (o) {
          var f = AI.failingCards(10);
          if (!f.length) { o.innerHTML = '<p class="ai-hint">لسه مفيش غلطات مسجلة.</p>'; return; }
          o.innerHTML = rows(f, ['title', 'section', 'wrong', 'rate']);
        } },
      { g: 'تعلّم', n: 'صعوبتك في قسم', f: function (o) {
          var sec = prompt('اكتب اسم القسم:') || '';
          var d = AI.difficultyForYou(sec);
          o.innerHTML = '<div class="ai-hint">' + esc(d.section) + ': ' + esc(d.level) + ' — نسبة الغلط ' + d.rate + '% (' + d.samples + ' عيّنة)</div>';
        } },
      { g: 'محتوى', n: 'صحّحلي', f: function (o) {
          var f = AI.contentFixes(20);
          if (!f.length) { o.innerHTML = '<p class="ai-hint">المحتوى سليم — مفيش مشاكل.</p>'; return; }
          o.innerHTML = '<div class="ai-hint">' + f.length + ' حاجة محتاجة تظبيط:</div>' + rows(f, ['title', 'issue']);
        } },
      { g: 'محتوى', n: 'كروت ناقصة', f: function (o) {
          var f = AI.incompleteCards(10);
          o.innerHTML = f.length ? rows(f, ['title', 'missing']) : '<p class="ai-hint">مفيش كروت ناقصة.</p>';
        } },
      { g: 'محتوى', n: 'كروت فيها سؤال وجواب', f: function (o) {
          var q = AI.qaCards(10);
          o.innerHTML = q.length ? q.map(function (x) {
            return '<div class="ai-qbox"><div class="ai-quizq">' + esc(x.question) + '؟</div><div class="ai-cb">' + esc(x.answer) + '</div></div>';
          }).join('') : '<p class="ai-hint">مفيش كروت فيها سؤال وجواب مع بعض.</p>';
        } },
      { g: 'محتوى', n: 'مبالغات', f: function (o) {
          var e = AI.exaggerations(10);
          o.innerHTML = e.length ? rows(e, ['title', 'word', 'source']) : '<p class="ai-hint">مفيش مبالغات ظاهرة.</p>';
        } },
      { g: 'محتوى', n: 'إسرائيليات', f: function (o) {
          var i2 = AI.israiliyat(10);
          o.innerHTML = i2.length ? rows(i2, ['title', 'marker', 'hasSource']) : '<p class="ai-hint">مفيش علامات.</p>';
        } },
      { g: 'محتوى', n: 'كلمات غريبة', f: function (o) {
          var g2 = AI.gharibWords(15);
          o.innerHTML = g2.length ? rows(g2, ['word', 'docs']) : '<p class="ai-hint">مفيش كلمات نادرة.</p>';
        } },
      { g: 'محتوى', n: 'ترتيب الأذكار', f: function (o) {
          var a = AI.adhkarOrder('');
          o.innerHTML = a.length ? rows(a, ['slot', 'title']) : '<p class="ai-hint">مفيش أذكار في المحتوى.</p>';
        } },
      { g: 'محتوى', n: 'اقترح عنوان', f: function (o) {
          var t = prompt('الصق المتن:');
          if (!t) return;
          o.innerHTML = '<div class="ai-answer">' + esc(AI.suggestTitle(t)) + '</div>';
        } },
      { g: 'بحث', n: 'صحّح كتابتي', f: function (o) {
          var t = prompt('اكتب سؤالك وأنا أصحح الكلمات:');
          if (!t) return;
          var r = AI.fixTyping(t);
          o.innerHTML = '<div class="ai-answer">' + esc(r.text) + '</div>' +
            (r.changed.length ? '<div class="ai-hint">اتصلح: ' + r.changed.map(function (c) { return esc(c.from) + ' ← ' + esc(c.to); }).join(' · ') + '</div>' : '<div class="ai-hint">مفيش غلطات.</div>');
        } },
      { g: 'أنا', n: 'ترتيب ذكي', f: function (o) {
          var s2 = AI.smartOrder(8);
          o.innerHTML = s2.length ? rows(s2, ['section', 'cards', 'hits']) : '<p class="ai-hint">مفيش بيانات.</p>';
        } },
      { g: 'أنا', n: 'رجّعني لموضوع قديم', f: function (o) {
          var r = AI.resurface(5);
          o.innerHTML = r.length ? r.map(function (x) {
            return '<div class="ai-hint">· ' + esc(x.title) + ' <span class="ai-src">(' + esc(x.section) + ') — كمّل «' + esc(x.because) + '»</span></div>';
          }).join('') : '<p class="ai-hint">افتح كام كارت الأول.</p>';
        } },
      { g: 'تشخيص', n: 'تغطية الأسئلة', f: function (o) {
          var c = AI.questionCoverage(8);
          o.innerHTML = '<div class="ai-hint">أكتر أقسام اتسألت:</div>' + rows(c.most, ['section', 'asked', 'cards']) +
            (c.never.length ? '<div class="ai-hint">ما اتسألتش خالص:</div>' + rows(c.never, ['section', 'cards']) : '');
        } },
      { g: 'تعلّم', n: 'كمّل الاختبار', f: function (o) {
          var r = AI.resumeExam(24);
          if (!r) { o.innerHTML = '<p class="ai-hint">مفيش اختبار ناقص — ابدأ واحد جديد من «امتحان متوازن».</p>'; return; }
          o.innerHTML = '<div class="ai-hint">فاضل ' + r.left + ' من ' + r.total + ' · صح ' + r.right + '</div>' + quizBody([r.next], o);
        } },
      { g: 'تعلّم', n: 'وقت الكارت', f: function (o) {
          var t = AI.readingTime(AI.items[0] && AI.items[0].id);
          o.innerHTML = t ? '<div class="ai-hint">أول كارت: ' + t.words + ' كلمة · ' + esc(t.label) + '</div>' : '<p class="ai-hint">مفيش محتوى.</p>';
        } },
      { g: 'محتوى', n: 'كلمة ومعناها', f: function (o) {
          var g2 = AI.glossary(20);
          o.innerHTML = g2.length ? rows(g2, ['term', 'meaning', 'from']) : '<p class="ai-hint">مفيش تعريفات بالشكل «كلمة: معنى».</p>';
        } },
      { g: 'محتوى', n: 'مثال من القرآن', f: function (o) {
          var q = prompt('اكتب الموضوع:') || '';
          var r = AI.quranExample(q, 5);
          o.innerHTML = r.length ? r.map(function (x) {
            return '<div class="ai-qbox"><div class="ai-ct">' + esc(x.title) + '</div><div class="ai-cb">' + esc(x.text) + '</div><div class="ai-src">' + esc(x.source || 'بلا مصدر') + '</div></div>';
          }).join('') : '<p class="ai-hint">مفيش آية عن الموضوع ده في المحتوى.</p>';
        } },
      { g: 'محتوى', n: 'الفجوة', f: function (o) {
          var g3 = AI.gaps(10);
          o.innerHTML = g3.length ? rows(g3, ['section', 'cards', 'avgLen', 'sources']) : '<p class="ai-hint">مفيش محتوى.</p>';
        } },
      { g: 'محتوى', n: 'تاريخ مش مطابق', f: function (o) {
          var d = AI.dateMismatches(10);
          o.innerHTML = d.length ? rows(d, ['title', 'date', 'issue']) : '<p class="ai-hint">التواريخ سليمة.</p>';
        } },
      { g: 'محتوى', n: 'حروف مكسورة', f: function (o) {
          var b = AI.brokenText(10);
          o.innerHTML = b.length ? rows(b, ['title', 'issues']) : '<p class="ai-hint">النصوص سليمة.</p>';
        } },
      { g: 'محتوى', n: 'صحّح المصطلحات', f: function (o) {
          var t = prompt('الصق نص وأنا أصلح المصطلحات:');
          if (!t) return;
          var r = AI.fixTerms(t);
          o.innerHTML = '<div class="ai-answer">' + esc(r.text) + '</div>' +
            (r.changed.length ? '<div class="ai-hint">اتصلح: ' + r.changed.map(function (c) { return esc(c.from) + ' ← ' + esc(c.to); }).join(' · ') + '</div>' : '<div class="ai-hint">مفيش مصطلحات غلط.</div>');
        } },
      { g: 'بحث', n: 'اسألني أوضح', f: function (o) {
          var q = prompt('اكتب سؤالك:');
          if (!q) return;
          o.innerHTML = AI.clarify(q).map(function (x) { return '<div class="ai-hint">· ' + esc(x) + '</div>'; }).join('');
        } },
      { g: 'تشخيص', n: 'حجم الداتا', f: function (o) {
          var f = AI.dataFootprint();
          o.innerHTML = '<div class="ai-hint">الفهرس: ' + Math.round(f.indexBytes / 1024) + ' ك.ب · ' + f.pairs + ' زوج · ' + f.terms + ' مصطلح · ' + f.perDocBytes + ' بايت/كارت</div>';
        } },
      { g: 'تشخيص', n: 'تقرير المحتوى', f: function (o) {
          var r = U.report;
          if (!r) { o.innerHTML = '<p class="ai-hint">مفيش تقرير — المحتوى وصل من غير تفاصيل.</p>'; return; }
          var src = [['كروت', r.cards], ['قراية', r.reading], ['أحاديث', r.hadith], ['آيات', r.quran]];
          var h = '<div class="ai-hint">المصادر اللي وصلت واللي منها بطاقات:</div><table class="ai-tbl"><tr><th>المصدر</th><th>بطاقات</th></tr>';
          for (var i = 0; i < src.length; i++) h += '<tr><td>' + src[i][0] + '</td><td>' + (src[i][1] || 0) + '</td></tr>';
          h += '<tr><td><b>الإجمالي</b></td><td><b>' + (r.unique || 0) + '</b></td></tr></table>';
          h += '<div class="ai-hint">صفوف مقروءة: ' + (r.raw || 0) + ' · مكرر: ' + Math.max(0, (r.raw || 0) - (r.unique || 0)) + '</div>';
          if (r.warnings && r.warnings.length) {
            h += '<div class="ai-hint">تحذيرات:</div><pre class="ai-pre">' + esc(r.warnings.slice(0, 12).join('\n')) + '</pre>';
          } else h += '<div class="ai-hint">مفيش تحذيرات — كل المصادر اتقرأت صح.</div>';
          if (r.errors && r.errors.length) h += '<pre class="ai-pre">' + esc(r.errors.slice(0, 6).join('\n')) + '</pre>';
          o.innerHTML = h;
        } },
      { g: 'تشخيص', n: 'حدود المعرفة', f: boundsTool },
      { g: 'تشخيص', n: 'أسئلة مقترحة', f: suggestTool },
      { g: 'تشخيص', n: 'أسئلة ملتبسة', f: ambTool },
      { g: 'تشخيص', n: 'فحص ذاتي', f: function (o) {
          var rep = AI.runDiagnostics();
          var lines = rep.steps.map(function (s) { return (s.ok ? '✓ ' : '✗ ') + s.name + ' — ' + s.ms + ' مللي' + (s.error ? ' (' + s.error + ')' : ''); });
          o.innerHTML = '<div class="ai-hint">' + (rep.ok ? 'كله شغال' : 'فيه مشكلة') + ' · ' + rep.docs + ' عنصر</div><pre class="ai-pre">' + esc(lines.join('\n')) + '</pre>';
        } },
      { g: 'تشخيص', n: 'سلامة الفهرس', f: function (o) { var c = AI.indexChecksum(); o.innerHTML = rows([c], ['docs', 'terms', 'postings', 'checksum']); } },
      { g: 'تشخيص', n: 'بصمة نص', f: function (o) { var f = AI.textFingerprint(AI.items[0] && AI.items[0].id); o.innerHTML = f ? rows([f], ['id', 'shingles', 'fingerprint']) : ''; } }
    ];
  }

  function rows(list, cols) {
    if (!list || !list.length) return '<p class="ai-hint">مفيش نتايج.</p>';
    var h = '<table class="ai-tbl"><tr>' + cols.map(function (c) { return '<th>' + esc(c) + '</th>'; }).join('') + '</tr>';
    for (var i = 0; i < list.length; i++) {
      h += '<tr>' + cols.map(function (c) {
        var v = list[i][c];
        if (v === undefined || v === null) v = '';
        if (typeof v === 'object') v = JSON.stringify(v);
        return '<td>' + esc(String(v).slice(0, 90)) + '</td>';
      }).join('') + '</tr>';
    }
    return h + '</table>';
  }

  function toolsScreen(host) {
    var wrap = el('div', 'ai-tools');
    var out = el('div', 'ai-out');
    var search = el('input', 'ai-input');
    search.placeholder = 'دوّر على أداة…';
    var groups = el('div', '');
    wrap.appendChild(search);
    wrap.appendChild(out);      // نتيجة الأداة بتظهر فوق عشان تبان على طول
    wrap.appendChild(groups);

    var cat = toolCatalog();
    var lastTool = '';

    function render(filter) {
      groups.innerHTML = '';
      var byG = {};
      cat.forEach(function (t) {
        if (filter && t.n.indexOf(filter) < 0) return;
        if (!byG[t.g]) byG[t.g] = [];
        byG[t.g].push(t);
      });
      Object.keys(byG).forEach(function (g) {
        var box = el('div', 'ai-group');
        box.appendChild(el('div', 'ai-gtitle', g));
        var row = el('div', 'ai-chips');
        byG[g].forEach(function (t) {
          var b = el('button', 'ai-chip', t.n);
          b.onclick = function () {
            lastTool = t.n;
            try { AI.recordUsage(t.n); } catch (e0) {}
            out.innerHTML = '';
            try { localStorage.setItem('noor_ai_tools', JSON.stringify((JSON.parse(localStorage.getItem('noor_ai_tools') || '[]')).concat([t.n]).slice(-200))); } catch (e) {}
            var r = AI.guard(t.n, function () { t.f(out); }, 'الأداة دي مش شغالة دلوقتي');
            if (!r.ok) out.innerHTML = '<p class="ai-hint">' + esc(r.error) + '</p>';
            try { out.scrollIntoView({ block: 'start' }); } catch (e) { window.scrollTo(0, 0); }
          };
          row.appendChild(b);
        });
        box.appendChild(row);
        groups.appendChild(box);
      });
      if (!groups.children.length) groups.innerHTML = '<p class="ai-hint">مفيش أداة بالاسم ده.</p>';
    }
    search.oninput = function () { render(search.value.trim()); };
    render('');
    host.appendChild(wrap);
  }

  function dailyTool(out) {
    var list = AI.dailyCards(5, localStorage);
    out.innerHTML = '<div class="ai-hint">كروت النهاردة:</div><ul class="ai-ul">' +
      list.map(function (x) { return '<li>' + esc(x.title) + ' <span class="ai-hint">(' + esc(x.why) + ')</span></li>'; }).join('') +
      '</ul>';
  }

  function weakTool(out) {
    var w = AI.weakSpots(localStorage, 8);
    if (!w.length) { out.innerHTML = '<p class="ai-hint">لسه مفيش إجابات مسجلة. اعمل اختبار الأول.</p>'; return; }
    out.innerHTML = '<table class="ai-tbl"><tr><th>القسم</th><th>صح</th><th>غلط</th><th>نسبة</th></tr>' +
      w.map(function (r) {
        return '<tr><td>' + esc(r.section) + '</td><td>' + r.ok + '</td><td>' + r.no + '</td><td>' + r.accuracy + '%</td></tr>';
      }).join('') + '</table>';
  }

  function pathTool(out) {
    var p = AI.learningPath('', 10);
    out.innerHTML = '<div class="ai-hint">من الأسهل للأصعب:</div><ul class="ai-ul">' +
      p.map(function (x) {
        return '<li>' + esc(x.title) + ' <span class="ai-hint">مستوى ' + x.level + ' · ' + x.minutes + ' دقيقة</span></li>';
      }).join('') + '</ul>';
  }

  function classifyTool(out) {
    var q = prompt('اكتب جملة أو سؤال وأنا أقولك أقرب قسم:');
    if (!q) return;
    var r = AI.classify(q);
    out.innerHTML = '<div class="ai-quizq">' + esc(q) + '</div>' + r.map(function (x) {
      return '<div class="ai-hint">' + esc(x.section) + ' — ' + Math.round(x.p * 100) + '%</div>';
    }).join('');
  }

  function refTool(out) {
    var q = prompt('اكتب المرجع: البقرة 153 أو صحيح البخاري 1');
    if (!q) return;
    var r = AI.referenceSearch(q);
    out.innerHTML = r.length ? r.map(function (x) {
      return '<div class="ai-hint">' + esc(x.title) + ' — ' + esc(x.source) + '</div>';
    }).join('') : '<p class="ai-hint">مفيش عنصر بالمرجع ده في المحتوى.</p>';
  }

  function ambTool(out) {
    var a = AI.ambiguous();
    out.innerHTML = a.length ? a.slice(0, 8).map(function (x) {
      return '<div class="ai-hint">«' + esc(x.title) + '» متكرر ' + x.count + ' مرة</div>';
    }).join('') : '<p class="ai-hint">مفيش عناوين مكررة.</p>';
  }

  function examTool(out) {
    var ex = AI.makeExam(10);
    if (!ex.length) { out.innerHTML = '<p class="ai-hint">محتوى قليل لعمل امتحان.</p>'; return; }
    out.innerHTML = '<div class="ai-hint">امتحان ' + ex.length + ' سؤال من أقسام مختلفة:</div>' +
      ex.map(function (q, i) { return '<div class="ai-qbox" style="margin-top:8px"><div class="ai-quizq">' + (i + 1) + '. ' + esc(q.q) + '</div></div>'; }).join('');
  }

  function sessionTool(out) {
    var s = AI.quickSession(180);
    out.innerHTML = '<div class="ai-quizq">جلسة ٣ دقايق — ' + s.count + ' سؤال</div>' + quizBody(s.questions, out);
  }

  function quizBody(qs, out) {
    if (!qs.length) return '<p class="ai-hint">مفيش أسئلة.</p>';
    var q = qs[0];
    var html = '<div class="ai-qbox"><div class="ai-quizq">' + esc(q.q) + '</div><div class="ai-opts">';
    q.options.forEach(function (o) { html += '<button class="ai-opt">' + esc(o) + '</button>'; });
    return html + '</div><div class="ai-fb"></div></div>';
  }

  function editorTool(out) {
    var list = AI.editorTop10();
    if (!list.length) { out.innerHTML = '<p class="ai-hint">مفيش مشاكل ظاهرة.</p>'; return; }
    out.innerHTML = '<ul class="ai-ul">' + list.map(function (x) {
      return '<li><b>' + esc(x.type) + '</b>: ' + esc(x.what) + ' <span class="ai-hint">(' + esc(x.why) + ')</span></li>';
    }).join('') + '</ul>';
  }

  function rulingsTool(out) {
    var r = AI.extractRulings(30);
    if (!r.length) { out.innerHTML = '<p class="ai-hint">مفيش أحكام مستخرجة.</p>'; return; }
    out.innerHTML = '<ul class="ai-ul">' + r.map(function (x) {
      return '<li>' + esc(x.ruling) + ' <span class="ai-hint">— ' + esc(x.source || 'بلا مصدر') + '</span></li>';
    }).join('') + '</ul>';
  }

  function reportTool(out) {
    out.innerHTML = '<pre class="ai-pre">' + esc(AI.qualityReport()) + '</pre>';
  }

  /* ------------------------------------------------------------ التركيب */
  function headBlock(items, ms, note) {
    var head = el('div', 'ai-head');
    var title = el('div', 'ai-title', 'ذكاء اصطناعي');
    var txt = items.toLocaleString('en') + ' بطاقة · بحث أوفلاين · ' + ms + ' مللي';
    if (note) txt += ' · ' + note;
    var sub = el('div', 'ai-sub', txt);
    head.appendChild(title);
    head.appendChild(sub);
    return head;
  }

  // يبني الفهرس: الأول بيجرّب فهرس محفوظ (سريع)، وبعدها يبني بالتدريج مع شريط تقدّم.
  function ensureIndex(items, host, cb) {
    U.items = items;
    AI.reset();
    items.forEach(function (it) { AI.addItem(it); });

    var wait = el('div', 'ai-wait', 'بيفهرس ' + items.length.toLocaleString('en') + ' بطاقة… ٠٪');
    host.innerHTML = '';
    host.className = 'ai-app';
    host.appendChild(headBlock(items.length, 0, 'بيفهرس'));
    host.appendChild(wait);
    var t0 = Date.now();

    function buildFresh() {
      AI.guard('build', function () {
        if (typeof AI.buildIndexAsync !== 'function') return AI.buildIndex();
        AI.buildIndexAsync(function (r) {
          if (typeof AI.saveIndexToIDB === 'function') AI.saveIndexToIDB(function () {});
          go(Date.now() - t0, '');
        }, {
          batch: 3000,
          onProgress: function (done, total) {
            var pc = total ? Math.floor(done * 100 / total) : 0;
            wait.textContent = 'بيفهرس ' + total.toLocaleString('en') + ' بطاقة… ' + pc + '٪';
          }
        });
      }, 'الفهرس مش قادر يتبني');
      if (typeof AI.buildIndexAsync !== 'function') go(Date.now() - t0, '');
    }

    var started = false;
    function go(ms, note) { if (started) return; started = true; cb(ms, note); }

    // المحتوى الصغير بيتبني في أجزاء من الثانية — مش محتاج فهرس محفوظ ولا استنى IndexedDB.
    if (items.length >= 3000 && typeof AI.loadIndexFromIDB === 'function') {
      // شبكة أمان: لو IndexedDB علّق، نبني على طول بدل ما نقعد مستنيين.
      var safety = setTimeout(function () { buildFresh(); }, 800);
      AI.loadIndexFromIDB(function (r) {
        clearTimeout(safety);
        if (started) return;
        if (r && r.ok && r.docs === items.length) { go(Date.now() - t0, 'من فهرس محفوظ'); return; }
        buildFresh();
      });
      return;
    }
    buildFresh();
  }

  function renderAll(host, opts) {
    opts = opts || {};
    var items = opts.items || [];
    U.report = opts.report || null;
    host.innerHTML = '';
    host.className = 'ai-app';
    ensureIndex(items, host, function (ms, note) {
      drawApp(host, items, ms, note);
    });
    return { indexing: true };
  }

  function drawApp(host, items, ms, note) {
    host.innerHTML = '';
    host.className = 'ai-app';
    U.items = items;

    var head = headBlock(items.length, ms, note);
    var tabs = el('div', 'ai-tabs');
    var body = el('div', 'ai-body');
    ['الشات', 'الأدوات', 'الإعدادات'].forEach(function (t, i) {
      var b = el('button', 'ai-tab' + (i === 0 ? ' on' : ''), t);
      b.onclick = function () {
        tabs.querySelectorAll('.ai-tab').forEach(function (x) { x.classList.remove('on'); });
        b.classList.add('on');
        body.innerHTML = '';
        try {
          if (i === 0) chatScreen(body);
          else if (i === 1) toolsScreen(body);
          else settingsScreen(body);
        } catch (err) {
          body.innerHTML = '<div class="ai-tools"><p class="ai-hint">الشاشة دي مش شغالة دلوقتي: ' +
            esc(err && err.message ? err.message : 'خطأ') + '</p></div>';
        }
      };
      tabs.appendChild(b);
    });

    var status = el('div', 'ai-status', '');
    host.appendChild(head);
    host.appendChild(status);
    host.appendChild(tabs);
    host.appendChild(body);

    if (!U.items.length) {
      body.innerHTML = '<div class="ai-tools"><p class="ai-hint">مفيش محتوى محمّل — القسم هيشتغل أول ما المحتوى يتحمّل.</p></div>';
    } else {
      chatScreen(body);
    }

    setTimeout(function () {
      // التطبيق بيفحص نفسه أول ما يفتح — ولو حاجة فشلت بيكمّل شغال ويقول بالعربي
      var st = null, stErr = '';
      try {
        st = AI.guard('selfTest', function () { return AI.selfTest(); }, 'الفحص الذاتي مش شغال');
      } catch (e) { stErr = (e && e.message) || 'خطأ'; }
      var rep = null;
      try { rep = AI.runDiagnostics(); } catch (e2) { rep = { ok: false, docs: items.length, steps: [], warnings: [(e2 && e2.message) || 'خطأ في الفحص'] }; }

      var buildStep = null;
      for (var i = 0; i < (rep.steps || []).length; i++) if (rep.steps[i].name === 'build') buildStep = rep.steps[i];
      var self = (st && st.ok) ? st.value : null;
      var selfTxt = '';
      if (self && self.answered) selfTxt = ' · فحص ' + self.answered + ' · ' + self.searchP50 + ' مللي';
      if (rep.ok) {
        status.textContent = rep.docs + ' عنصر · فهرس ' + (buildStep ? buildStep.ms : '?') + ' مللي' + selfTxt + ' · كله شغال';
        status.className = 'ai-status ok';
      } else {
        status.textContent = 'فيه جزء مش شغال: ' + ((rep.warnings && rep.warnings[0]) || 'شوف الفحص') + ' — باقي القسم شغال';
        status.className = 'ai-status warn';
      }
      try { localStorage.setItem('noor_ai_selftest', JSON.stringify({ at: Date.now(), self: self, err: stErr, ok: !!(rep.ok && self) })); } catch (e3) {}
    }, 60);

    return { search: AI.search, answer: AI.answer, stats: AI.stats(), diagnostics: AI.runDiagnostics };
  }

  function settingsScreen(host) {
    var cfg = ls(KEY_CFG, '{}');
    var box = el('div', 'ai-settings');
    box.innerHTML =
      '<label class="ai-row"><input type="checkbox" id="lite"' + (cfg.lite ? ' checked' : '') + '> وضع خفيف (بحث أسرع على الجهاز الضعيف)</label>' +
      '<label class="ai-row"><input type="checkbox" id="tts"' + (cfg.tts !== false ? ' checked' : '') + '> اسمع الإجابة بصوت الجهاز</label>' +
      '<div class="ai-row"><button class="ai-mini" id="clr">امسح سجل الشات والمراجعة</button></div>' +
      '<div class="ai-hint">المفتاح (اختياري): كل ميزة محتاجة نت بتقولك قبل ما تستهلك. المفتاح بيتخزن على جهازك بس.</div>' +
      '<input class="ai-input" id="key" placeholder="مفتاح Gemini (اختياري)" value="' + esc(cfg.key || '') + '">' +
      '<div class="ai-hint" id="keynote"></div>';
    host.appendChild(box);
    box.querySelector('#lite').onchange = function () {
      cfg.lite = this.checked; lsSet(KEY_CFG, cfg);
      AI.setLite(this.checked); AI.buildIndex();
    };
    box.querySelector('#tts').onchange = function () { cfg.tts = this.checked; lsSet(KEY_CFG, cfg); };
    box.querySelector('#clr').onclick = function () {
      localStorage.removeItem(KEY_HIST); localStorage.removeItem('noor_ai_srs');
      box.querySelector('#keynote').textContent = 'اتمسح ✓';
    };
    box.querySelector('#key').onchange = function () {
      cfg.key = this.value.trim(); lsSet(KEY_CFG, cfg);
      box.querySelector('#keynote').textContent = cfg.key ? 'المفتاح اتخزن على جهازك.' : 'مفيش مفتاح — كل حاجة أوفلاين.';
    };
  }

  function mount(host, opts) {
    opts = opts || {};
    if (opts.items && opts.items.length) return renderAll(host, { items: opts.items, report: opts.report });

    var src = opts.source || (typeof window !== 'undefined' ? window : null);
    if (!root.NoorAIContent) {
      host.innerHTML = '<div class="ai-wait warn">محتاج تحميل content-adapter.js قبل ai-ui.js عشان القسم يقرا المحتوى.</div>';
      return { error: 'no-adapter' };
    }
    if (!src) return renderAll(host, { items: opts.items || [] });

    host.innerHTML = '';
    host.className = 'ai-app';
    var wait = el('div', 'ai-wait', 'بيستنى المحتوى يتحمّل…');
    host.appendChild(wait);

    root.NoorAIContent.whenReady(src, function (res) {
      if (!res.items.length) {
        wait.textContent = 'مفيش محتوى وصل — القسم هيشتغل أول ما المحتوى يتحمّل.';
        wait.className = 'ai-wait warn';
        return;
      }
      renderAll(host, { items: res.items, report: res.report });
    }, {
      interval: opts.interval || 250,
      maxTries: opts.maxTries || 120,
      onProgress: function (seen) {
        var total = seen.cards + seen.reading + seen.hadith + seen.quran;
        wait.textContent = 'بيستنى المحتوى… (' + total + ')';
      }
    });
    return { waiting: true };
  }

  root.NoorAIUI = { mount: mount, renderAll: renderAll, speak: speak };
}(typeof self !== 'undefined' ? self : this));
