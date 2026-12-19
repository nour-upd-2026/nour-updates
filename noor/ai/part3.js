  /* ============================================ 22. ذاكرة المتابعة والضمائر */
  var ctx = { lastEntity: '', lastTopic: '', lastId: '', turns: 0 };

  var PRONOUN = /^(هو|هي|هم|هن|ده|دي|دول|كمان|وبعده|وبعدها|وأخواته|واخواته|طب|طيب|وبعدين|ثم)$/;

  function resolveFollowUp(q) {
    var words = normalize(q).split(' ');
    var needs = false;
    for (var i = 0; i < words.length; i++) if (PRONOUN.test(words[i])) { needs = true; break; }
    if (!needs && words.length <= 3 && ctx.lastEntity) needs = true; // «وأخواته عملوا إيه؟» وأمثالها
    if (!needs || !ctx.lastEntity) return { text: q, used: false };
    var extra = (q.indexOf(ctx.lastEntity) >= 0) ? '' : (' ' + ctx.lastEntity);
    return { text: q + extra, used: true, entity: ctx.lastEntity };
  }

  function ask(q, opts) {
    var r = resolveFollowUp(q);
    var res = answer(r.text, opts);
    if (res.found) {
      ctx.lastId = res.id;
      ctx.lastEntity = guessEntity(res.title + ' ' + res.text) || ctx.lastEntity;
      ctx.turns++;
    }
    res.followUp = r.used ? { entity: r.entity } : null;
    res.context = { lastEntity: ctx.lastEntity, lastId: ctx.lastId, turns: ctx.turns };
    return res;
  }

  function resetContext() { ctx = { lastEntity: '', lastTopic: '', lastId: '', turns: 0 }; }

  /* ============================================ 23. دفتر الغلطات ونقاط الضعف */
  var MISTAKES_KEY = 'noor_ai_mistakes';
  function recordAnswer(store, itemId, correct) {
    store = store || (typeof localStorage !== 'undefined' ? localStorage : null);
    if (!store) return null;
    var db = {};
    try { db = JSON.parse(store.getItem(MISTAKES_KEY) || '{}'); } catch (e) {}
    var k = String(itemId);
    if (!db[k]) db[k] = { ok: 0, no: 0, last: 0 };
    if (correct) db[k].ok++; else db[k].no++;
    db[k].last = Date.now();
    try { store.setItem(MISTAKES_KEY, JSON.stringify(db)); } catch (e) {}
    return db[k];
  }

  function weakSpots(store, limit) {
    store = store || (typeof localStorage !== 'undefined' ? localStorage : null);
    var db = {};
    if (store) { try { db = JSON.parse(store.getItem(MISTAKES_KEY) || '{}'); } catch (e) {} }
    var bySection = {};
    for (var id in db) {
      var rec = state.items[state.byId[id]];
      if (!rec) continue;
      var s = rec.section || 'بلا قسم';
      if (!bySection[s]) bySection[s] = { ok: 0, no: 0 };
      bySection[s].ok += db[id].ok;
      bySection[s].no += db[id].no;
    }
    var out = [];
    for (var k in bySection) {
      var v = bySection[k], total = v.ok + v.no;
      out.push({ section: k, ok: v.ok, no: v.no, accuracy: total ? Math.round(100 * v.ok / total) : 0, asked: total });
    }
    out.sort(function (a, b) { return a.accuracy - b.accuracy; });
    return out.slice(0, limit || 10);
  }

  /* ============================================ 24. الصعوبة ووقت القراءة */
  function difficulty(item) {
    var rec = (typeof item === 'string') ? state.items[state.byId[item]] : item;
    if (!rec) return null;
    var toks = tokens(rec.body);
    if (!toks.length) return { level: 1, minutes: 0, words: 0 };
    var rare = 0, longW = 0;
    for (var i = 0; i < toks.length; i++) {
      var f = state.vocab[toks[i]] || 0;
      if (f <= 2) rare++;
      if (toks[i].length > 7) longW++;
    }
    var rarePct = rare / toks.length, longPct = longW / toks.length;
    var level = 1 + Math.min(4, Math.round(rarePct * 6 + longPct * 4 + Math.min(2, toks.length / 120)));
    return {
      level: Math.max(1, Math.min(5, level)),
      words: toks.length,
      minutes: Math.max(1, Math.round(toks.length / 180 * 10) / 10),
      rarePct: Math.round(rarePct * 100) / 100
    };
  }

  function learningPath(section, limit) {
    var list = [];
    for (var i = 0; i < state.items.length; i++) {
      var r = state.items[i];
      if (section && normalize(r.section) !== normalize(section)) continue;
      var d = difficulty(r);
      if (d) list.push({ id: r.id, title: r.title, level: d.level, minutes: d.minutes });
    }
    list.sort(function (a, b) { return a.level - b.level || a.minutes - b.minutes; });
    return list.slice(0, limit || 15);
  }

  /* ============================================ 25. التصنيف التلقائي (Naive Bayes) */
  function classify(text) {
    var toks = tokens(text);
    if (!toks.length) return [];
    var bySec = {}, total = {}, secCount = {};
    var N = state.items.length;
    for (var i = 0; i < N; i++) {
      var r = state.items[i], s = r.section || 'بلا قسم';
      if (!bySec[s]) { bySec[s] = {}; total[s] = 0; secCount[s] = 0; }
      secCount[s]++;
      var t = tokens(r.title + ' ' + r.body);
      for (var j = 0; j < t.length; j++) {
        var st = stem(t[j]);
        bySec[s][st] = (bySec[s][st] || 0) + 1;
        total[s]++;
      }
    }
    var vocabSize = Object.keys(state.vocab).length || 1;
    var scores = [];
    for (var sec in bySec) {
      var logp = Math.log(secCount[sec] / N);
      for (var k = 0; k < toks.length; k++) {
        var w = stem(toks[k]);
        var c = bySec[sec][w] || 0;
        logp += Math.log((c + 1) / (total[sec] + vocabSize));
      }
      scores.push({ section: sec, score: logp });
    }
    scores.sort(function (a, b) { return b.score - a.score; });
    var best = scores[0] ? scores[0].score : 0;
    var exp = scores.map(function (s) { return { section: s.section, p: Math.exp(s.score - best) }; });
    var sum = exp.reduce(function (a, b) { return a + b.p; }, 0) || 1;
    return exp.slice(0, 5).map(function (x) { return { section: x.section, p: Math.round(1000 * x.p / sum) / 1000 }; });
  }

  /* ============================================ 26. الوسوم التلقائية */
  function autoTags(item, n) {
    var rec = (typeof item === 'string') ? state.items[state.byId[item]] : item;
    if (!rec) return [];
    var toks = tokens(rec.title + ' ' + rec.body), tf = {};
    for (var i = 0; i < toks.length; i++) { var s = stem(toks[i]); tf[s] = (tf[s] || 0) + 1; }
    var scored = [];
    for (var w in tf) {
      if (w.length < 3) continue;
      var df = state.df[w] || 1;
      scored.push({ w: w, score: tf[w] * Math.log(1 + state.items.length / df) });
    }
    scored.sort(function (a, b) { return b.score - a.score; });
    return scored.slice(0, n || 6).map(function (x) { return x.w; });
  }

  /* ============================================ 27. البحث برقم مرجعي */
  var SURA = {
    'الفاتحة': 1, 'البقرة': 2, 'آل عمران': 3, 'النساء': 4, 'المائدة': 5, 'الأنعام': 6, 'الأعراف': 7,
    'الأنفال': 8, 'التوبة': 9, 'يونس': 10, 'هود': 11, 'يوسف': 12, 'الرعد': 13, 'إبراهيم': 14,
    'الحجر': 15, 'النحل': 16, 'الإسراء': 17, 'الكهف': 18, 'مريم': 19, 'طه': 20, 'الأنبياء': 21,
    'الحج': 22, 'المؤمنون': 23, 'النور': 24, 'الفرقان': 25, 'الشعراء': 26, 'النمل': 27, 'القصص': 28,
    'العنكبوت': 29, 'الروم': 30, 'لقمان': 31, 'السجدة': 32, 'الأحزاب': 33, 'سبأ': 34, 'فاطر': 35,
    'يس': 36, 'الصافات': 37, 'ص': 38, 'الزمر': 39, 'غافر': 40, 'فصلت': 41, 'الشورى': 42,
    'الزخرف': 43, 'الدخان': 44, 'الجاثية': 45, 'الأحقاف': 46, 'محمد': 47, 'الفتح': 48, 'الحجرات': 49,
    'ق': 50, 'الذاريات': 51, 'الطور': 52, 'النجم': 53, 'القمر': 54, 'الرحمن': 55, 'الواقعة': 56,
    'الحديد': 57, 'المجادلة': 58, 'الحشر': 59, 'الممتحنة': 60, 'الصف': 61, 'الجمعة': 62,
    'المنافقون': 63, 'التغابن': 64, 'الطلاق': 65, 'التحريم': 66, 'الملك': 67, 'القلم': 68,
    'الحاقة': 69, 'المعارج': 70, 'نوح': 71, 'الجن': 72, 'المزمل': 73, 'المدثر': 74, 'القيامة': 75,
    'الإنسان': 76, 'المرسلات': 77, 'النبأ': 78, 'النازعات': 79, 'عبس': 80, 'التكوير': 81,
    'الانفطار': 82, 'المطففين': 83, 'الانشقاق': 84, 'البروج': 85, 'الطارق': 86, 'الأعلى': 87,
    'الغاشية': 88, 'الفجر': 89, 'البلد': 90, 'الشمس': 91, 'الليل': 92, 'الضحى': 93, 'الشرح': 94,
    'التين': 95, 'العلق': 96, 'القدر': 97, 'البينة': 98, 'الزلزلة': 99, 'العاديات': 100,
    'القارعة': 101, 'التكاثر': 102, 'العصر': 103, 'الهمزة': 104, 'الفيل': 105, 'قريش': 106,
    'الماعون': 107, 'الكوثر': 108, 'الكافرون': 109, 'النصر': 110, 'المسد': 111, 'الإخلاص': 112,
    'الفلق': 113, 'الناس': 114
  };

  function referenceSearch(ref) {
    var n = normalize(ref);
    var out = [];
    // «البقرة 153» أو «سورة البقرة آية 153»
    for (var name in SURA) {
      var nn = normalize(name);
      if (n.indexOf(nn) >= 0) {
        var m = n.match(/(\d{1,3})/);
        for (var i = 0; i < state.items.length; i++) {
          var src = normalize(state.items[i].source || '');
          if (src.indexOf(nn) >= 0 && (!m || src.indexOf(m[1]) >= 0)) {
            out.push({ id: state.items[i].id, title: state.items[i].title, source: state.items[i].source });
          }
        }
      }
    }
    // رقم حديث مباشر
    if (!out.length) {
      var h = n.match(/(\d{2,5})/);
      if (h) {
        for (var j = 0; j < state.items.length; j++) {
          if (normalize(state.items[j].source).indexOf(h[1]) >= 0) {
            out.push({ id: state.items[j].id, title: state.items[j].title, source: state.items[j].source });
          }
        }
      }
    }
    return out.slice(0, 10);
  }

  /* ============================================ 28. استخراج القوائم */
  var ORDINAL = /^(أولا|ثانيا|ثالثا|رابعا|خامسا|سادسا|سابعا|اولا|ثانيا|١|٢|٣|٤|٥|٦|٧|٨|٩|10|1|2|3|4|5|6|7|8|9)[\-\)\.]/;

  function extractLists(item) {
    var rec = (typeof item === 'string') ? state.items[state.byId[item]] : item;
    if (!rec) return [];
    var sents = splitSentences(rec.body), rows = [];
    for (var i = 0; i < sents.length; i++) {
      var s = sents[i].trim();
      if (ORDINAL.test(normalize(s)) || ORDINAL.test(s)) rows.push(s.replace(/^[\-\.\)]\s*/, ''));
    }
    return rows;
  }

  /* ============================================ 29. الأسئلة الملتبسة والعناوين المكررة */
  function ambiguous() {
    var byTitle = {}, out = [];
    for (var i = 0; i < state.items.length; i++) {
      var k = normalize(state.items[i].title);
      if (!k) continue;
      if (!byTitle[k]) byTitle[k] = [];
      byTitle[k].push({ id: state.items[i].id, section: state.items[i].section });
    }
    for (var t in byTitle) {
      if (byTitle[t].length > 1) out.push({ title: t, count: byTitle[t].length, items: byTitle[t] });
    }
    return out.slice(0, 100);
  }

  /* ============================================ 30. تجميع المواضيع */
  function topicClusters(k) {
    var groups = {}, i;
    for (i = 0; i < state.items.length; i++) {
      var tags = autoTags(state.items[i], 2);
      var key = tags[0] || 'متنوع';
      if (!groups[key]) groups[key] = [];
      groups[key].push(state.items[i].id);
    }
    var arr = [];
    for (var g in groups) arr.push({ topic: g, count: groups[g].length, ids: groups[g].slice(0, 20) });
    arr.sort(function (a, b) { return b.count - a.count; });
    return arr.slice(0, k || 10);
  }

  /* ============================================ 31. كروت النهاردة */
  function dailyCards(n, store) {
    var favs = [];
    if (store) { try { favs = JSON.parse(store.getItem('noor_ai_fav') || '[]'); } catch (e) {} }
    var srs = {};
    if (store) { try { srs = JSON.parse(store.getItem('noor_ai_srs') || '{}'); } catch (e) {} }
    var today = Math.floor(Date.now() / 86400000);
    var due = [], fresh = [], seed = today;
    for (var i = 0; i < state.items.length; i++) {
      var id = state.items[i].id;
      if (srs[id] && (srs[id].due || 0) <= today) due.push(id);
    }
    // عشوائية ثابتة في نفس اليوم
    var order = state.items.slice().sort(function (a, b) {
      return (hash32(a.id + seed) % 1000) - (hash32(b.id + seed) % 1000);
    });
    for (var j = 0; j < order.length && fresh.length < (n || 5); j++) {
      if (favs.indexOf(order[j].id) >= 0) continue;
      if (srs[order[j].id]) continue;
      fresh.push(order[j].id);
    }
    var list = due.concat(fresh).slice(0, n || 5);
    return list.map(function (id) {
      var r = state.items[state.byId[id]];
      return { id: id, title: r ? r.title : '', why: due.indexOf(id) >= 0 ? 'مستحقة مراجعة' : 'جديدة عليك' };
    });
  }

  /* ============================================ 32. البحث بالأسماء الإنجليزية */
  var EN = {
    'ibrahim': 'ابراهيم', 'abraham': 'ابراهيم', 'musa': 'موسي', 'moses': 'موسي', 'isa': 'عيسي',
    'jesus': 'عيسي', 'yusuf': 'يوسف', 'joseph': 'يوسف', 'nuh': 'نوح', 'noah': 'نوح',
    'adam': 'ادم', 'muhammad': 'محمد', 'mohamed': 'محمد', 'dawood': 'داود', 'david': 'داود',
    'sulaiman': 'سليمان', 'solomon': 'سليمان', 'yaqub': 'يعقوب', 'jacob': 'يعقوب',
    'yunus': 'يونس', 'jonah': 'يونس', 'ayyub': 'ايوب', 'job': 'ايوب', 'zakariya': 'زكريا',
    'yahya': 'يحيي', 'ismail': 'اسماعيل', 'ishmael': 'اسماعيل', 'ishaq': 'اسحاق', 'isaac': 'اسحاق',
    'harun': 'هارون', 'aaron': 'هارون', 'jibril': 'جبريل', 'gabriel': 'جبريل',
    'iblis': 'ابليس', 'satan': 'ابليس', 'mecca': 'مكه', 'medina': 'المدينه',
    'quran': 'قران', 'koran': 'قران', 'hadith': 'حديث', 'ramadan': 'رمضان',
    'prayer': 'صلاه', 'zakat': 'زكاه', 'fasting': 'صوم', 'hajj': 'حج', 'paradise': 'جنه', 'hell': 'نار'
  };

  function englishLookup(word) {
    var w = String(word || '').toLowerCase().replace(/[^a-z]/g, '');
    if (EN[w]) return EN[w];
    for (var k in EN) if (w.length > 3 && (k.indexOf(w) === 0 || w.indexOf(k) === 0)) return EN[k];
    return null;
  }
