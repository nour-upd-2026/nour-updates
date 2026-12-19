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

  var U = { items: [], cfg: null, tab: 'chat', lastAsk: null };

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

    function ask(text) {
      if (!text || !text.trim()) return;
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
      b.querySelector('[data-act="open"]').onclick = function () { openItem(a.id); };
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
      addBubble('<div class="ai-cardview"><div class="ai-ct">' + esc(rec.title) + '</div><div class="ai-cb">' +
        esc(rec.body) + '</div><div class="ai-src">' + esc(rec.source || 'مصدر غير مذكور') + '</div></div>', 'ai');
    }

    send.onclick = function () { ask(input.value); input.value = ''; };
    input.onkeydown = function (e) { if (e.key === 'Enter') { ask(input.value); input.value = ''; } };

    bar.appendChild(input);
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
  function toolsScreen(host) {
    var wrap = el('div', 'ai-tools');
    var out = el('div', 'ai-out');
    var row = el('div', 'ai-chips');
    var btns = [
      ['اختبرني', quiz],
      ['مراجعة اليوم', review],
      ['قارن', compareTool],
      ['خط زمني', timelineTool],
      ['ملف شخصية', profileTool],
      ['جودة المحتوى', qualityTool],
      ['حدود المعرفة', boundsTool],
      ['أسئلة مقترحة', suggestTool],
      ['كروت النهاردة', dailyTool],
      ['نقاط ضعفي', weakTool],
      ['خط تعلم', pathTool],
      ['صنّف سؤالك', classifyTool],
      ['رقم مرجعي', refTool],
      ['أسئلة ملتبسة', ambTool],
      ['تقرير الجودة', reportTool],
      ['امتحان متوازن', examTool],
      ['جلسة ٣ دقايق', sessionTool],
      ['أهم ١٠ للمحرر', editorTool],
      ['فهرس الأحكام', rulingsTool]
    ];
    btns.forEach(function (b) {
      var x = el('button', 'ai-chip', b[0]);
      x.onclick = function () { out.innerHTML = ''; b[1](out); };
      row.appendChild(x);
    });
    wrap.appendChild(row);
    wrap.appendChild(out);
    host.appendChild(wrap);
  }

  function quiz(out) {
    var pool = AI.items.filter(function (r) { return r.body && r.body.length > 60; });
    if (!pool.length) { out.innerHTML = '<p class="ai-hint">محتوى قليل — محتاج بطاقات أطول.</p>'; return; }
    var rec = pool[Math.floor(Math.random() * pool.length)];
    var q = AI.makeQuestion(rec.id, ['mcq', 'tf', 'fill'][Math.floor(Math.random() * 3)]);
    if (!q) { out.innerHTML = '<p class="ai-hint">مش قادر أعمل سؤال من البطاقة دي.</p>'; return; }
    var html = '<div class="ai-qbox"><div class="ai-quizq">' + esc(q.q) + '</div><div class="ai-opts">';
    q.options.forEach(function (o, i) {
      html += '<button class="ai-opt" data-i="' + i + '">' + esc(o) + '</button>';
    });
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
    if (!due.length) {
      out.innerHTML = '<p class="ai-hint">مفيش مراجعة مستحقة النهاردة. اتعلم بطاقة جديدة من الشات وابدأ.</p>';
      return;
    }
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
    var name = AI.items[0] ? AI.items[0].title.split(' ')[1] || AI.items[0].title : '';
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
  function mount(host, opts) {
    opts = opts || {};
    host.innerHTML = '';
    host.className = 'ai-app';
    U.items = opts.items || [];
    AI.reset();
    if (!(opts.lazy && typeof opts.getItems === 'function')) {
      U.items.forEach(function (it) { AI.addItem(it); });
    }
    var t0 = Date.now();
    var lazyBuild = !!opts.lazy;
    if (!lazyBuild) { AI.buildIndex(); }
    var ms = Date.now() - t0;

    /* بناء عند أول استخدام فقط (توفير ذاكرة على الأجهزة الضعيفة) */
    var _built = !lazyBuild;
    function ensureBuilt() {
      if (_built) return;
      var b0 = Date.now();
      if (typeof opts.getItems === 'function' && !U.items.length) {
        U.items = opts.getItems() || [];
        AI.reset();
        U.items.forEach(function (it) { AI.addItem(it); });
      }
      AI.buildIndex();
      _built = true;
      U.buildMs = Date.now() - b0;
      var sub2 = document.querySelector('.ai-sub');
      if (sub2) sub2.textContent = U.items.length + ' عنصر · بحث أوفلاين · ' + U.buildMs + 'ms';
    }
    if (lazyBuild) {
      ['understand', 'search'].forEach(function (fn) {
        if (typeof AI[fn] === 'function') {
          var orig2 = AI[fn];
          AI[fn] = function () { ensureBuilt(); return orig2.apply(AI, arguments); };
        }
      });
      /* أي لمسة أو كتابة في الشاشة = استخدام */
      host.addEventListener('input', ensureBuilt, true);
      host.addEventListener('click', ensureBuilt, true);
    }
    U.releaseIndex = function () {
      try {
        AI.reset(); _built = false;
        if (typeof opts.getItems === 'function') { U.items = []; }
        else { U.items.forEach(function (it) { AI.addItem(it); }); }
        if (typeof window !== 'undefined') window.__AI_RELEASED = 1;
      } catch (e) {}
    };
    try { if (typeof window !== 'undefined') window.__AI_RELEASE = U.releaseIndex; } catch (e) {}

    var head = el('div', 'ai-head');
    var title = el('div', 'ai-title', 'ذكاء اصطناعي');
    var sub = el('div', 'ai-sub', U.items.length + ' عنصر · بحث أوفلاين · ' + ms + 'ms');
    head.appendChild(title);
    head.appendChild(sub);

    var tabs = el('div', 'ai-tabs');
    var body = el('div', 'ai-body');
    ['الشات', 'الأدوات', 'الإعدادات'].forEach(function (t, i) {
      var b = el('button', 'ai-tab' + (i === 0 ? ' on' : ''), t);
      b.onclick = function () {
        tabs.querySelectorAll('.ai-tab').forEach(function (x) { x.classList.remove('on'); });
        b.classList.add('on');
        body.innerHTML = '';
        if (i === 0) chatScreen(body);
        else if (i === 1) toolsScreen(body);
        else settingsScreen(body);
      };
      tabs.appendChild(b);
    });

    host.appendChild(head);
    host.appendChild(tabs);
    host.appendChild(body);
    chatScreen(body);

    return { search: AI.search, answer: AI.answer, stats: AI.stats() };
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

  root.NoorAIUI = { mount: mount, speak: speak };
}(typeof self !== 'undefined' ? self : this));
