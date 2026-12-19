  /* ================================================= 51. أدوات تحليل إضافية */
  function compareConcepts(a, b) {
    var ra = search(a, { limit: 1 }), rb = search(b, { limit: 1 });
    if (!ra.results.length || !rb.results.length) return null;
    var A = state.items[state.byId[ra.results[0].id]];
    var B = state.items[state.byId[rb.results[0].id]];
    var cmp = compare(A.id, B.id);
    return { a: A.title, b: B.title, common: cmp.common.slice(0, 15), onlyA: cmp.onlyA.slice(0, 15), onlyB: cmp.onlyB.slice(0, 15), sources: [A.source, B.source] };
  }

  function questionVariants(id) {
    var rec = state.items[state.byId[id]];
    if (!rec) return [];
    var out = [];
    var q1 = makeQuestion(id, 'mcq'); if (q1) out.push(q1);
    var q2 = makeQuestion(id, 'tf'); if (q2) out.push(q2);
    var q3 = makeQuestion(id, 'fill'); if (q3) out.push(q3);
    out.push({ kind: 'open', id: id, q: 'اذكر اللي تعرفه عن: ' + rec.title, answer: rec.body.slice(0, 160), explain: rec.source || '' });
    return out;
  }

  function topicCoverage() {
    var topics = topicClusters(15);
    var total = state.items.length || 1;
    return topics.map(function (t) {
      return { topic: t.topic, items: t.count, percent: Math.round(1000 * t.count / total) / 10 };
    });
  }

  function weakQuestionSuggestions(limit) {
    var out = [];
    for (var i = 0; i < state.items.length; i++) {
      var r = state.items[i];
      var reasons = [];
      if (!r.source) reasons.push('بلا مصدر');
      if ((r.body || '').length < 50) reasons.push('شرح قصير');
      if (!r.section) reasons.push('بلا قسم');
      if (reasons.length >= 2) out.push({ id: r.id, title: r.title, why: reasons.join(' · '), action: 'احذف أو أكمله' });
    }
    return out.slice(0, limit || 40);
  }

  function overgeneralization(limit) {
    var RE = /(كل |جميع |دائما|أبدا|لا أحد|كلهم|أجمع)/;
    var out = [];
    for (var i = 0; i < state.items.length; i++) {
      var r = state.items[i];
      var sents = splitSentences(r.body);
      for (var j = 0; j < sents.length; j++) {
        if (RE.test(sents[j]) && sents[j].length < 200) {
          out.push({ id: r.id, text: sents[j], source: r.source || 'بلا مصدر' });
          break;
        }
      }
    }
    return out.slice(0, limit || 40);
  }

  function prophetGaps(names) {
    var list = names || ['آدم', 'نوح', 'إبراهيم', 'يوسف', 'موسى', 'عيسى', 'محمد', 'داود', 'سليمان', 'يونس', 'أيوب', 'زكريا', 'يحيى'];
    var out = [];
    for (var i = 0; i < list.length; i++) {
      var p = entityProfile(list[i]);
      out.push({ name: list[i], items: p.count, sections: Object.keys(p.sections).length, status: p.count === 0 ? 'ناقص' : (p.count < 3 ? 'قليل' : 'موجود') });
    }
    out.sort(function (a, b) { return a.items - b.items; });
    return out;
  }

  function crossSectionDuplicates(limit) {
    var all = duplicates(0.6), out = [];
    for (var i = 0; i < all.length; i++) {
      var A = state.items[state.byId[all[i].a]], B = state.items[state.byId[all[i].b]];
      if (A && B && A.section !== B.section) {
        out.push({ a: A.title, aSection: A.section, b: B.title, bSection: B.section, similarity: all[i].similarity });
      }
    }
    return out.slice(0, limit || 40);
  }

  function explanationStrength() {
    var bySec = {};
    for (var i = 0; i < state.items.length; i++) {
      var r = state.items[i], s = r.section || 'بلا قسم';
      var score = (r.body || '').length / 100 + (r.source ? 1 : 0) + (splitSentences(r.body).length > 1 ? 0.5 : 0);
      if (!bySec[s]) bySec[s] = { sum: 0, n: 0 };
      bySec[s].sum += score; bySec[s].n++;
    }
    var out = [];
    for (var k in bySec) out.push({ section: k, strength: Math.round(100 * bySec[k].sum / bySec[k].n) / 100, items: bySec[k].n });
    out.sort(function (a, b) { return b.strength - a.strength; });
    return out;
  }

  function twoPlausibleAnswers(limit) {
    var byTitle = {};
    for (var i = 0; i < state.items.length; i++) {
      var t = normalize(state.items[i].title);
      if (!t) continue;
      if (!byTitle[t]) byTitle[t] = [];
      byTitle[t].push(state.items[i]);
    }
    var out = [];
    for (var k in byTitle) {
      var arr = byTitle[k];
      if (arr.length < 2) continue;
      var bodies = uniq(arr.map(function (x) { return normalize(x.body).slice(0, 80); }));
      if (bodies.length > 1) out.push({ title: arr[0].title, variants: bodies.length, ids: arr.map(function (x) { return x.id; }) });
    }
    return out.slice(0, limit || 40);
  }

  function repeatedExplanation(limit) {
    var byFirst = {};
    for (var i = 0; i < state.items.length; i++) {
      var first = normalize(splitSentences(state.items[i].body)[0] || '');
      if (first.length < 20) continue;
      if (!byFirst[first]) byFirst[first] = [];
      byFirst[first].push(state.items[i].title);
    }
    var out = [];
    for (var k in byFirst) if (byFirst[k].length > 1) out.push({ sentence: k.slice(0, 90), count: byFirst[k].length, titles: byFirst[k].slice(0, 4) });
    out.sort(function (a, b) { return b.count - a.count; });
    return out.slice(0, limit || 30);
  }

  function wordMeaningCards(limit) {
    return glossaryIndex(limit || 40).map(function (g) {
      return { q: 'إيه معنى «' + g.term + '»؟', answer: g.def, source: g.source };
    });
  }

  function tagsQuality() {
    var noTags = 0, fewTags = 0, ok = 0, bySec = {};
    for (var i = 0; i < state.items.length; i++) {
      var r = state.items[i], n = (r.tags || []).length;
      if (n === 0) { noTags++; bySec[r.section || 'بلا قسم'] = (bySec[r.section || 'بلا قسم'] || 0) + 1; }
      else if (n < 2) fewTags++;
      else ok++;
    }
    return { noTags: noTags, fewTags: fewTags, ok: ok, worstSections: Object.keys(bySec).sort(function (a, b) { return bySec[b] - bySec[a]; }).slice(0, 10) };
  }

  function multiQuestionsPerCard(id, n) {
    var out = [], kinds = ['mcq', 'tf', 'fill'], seen = {};
    for (var i = 0; i < (n || 3) * 3 && out.length < (n || 3); i++) {
      var q = makeQuestion(id, kinds[i % kinds.length]);
      if (!q || seen[q.q]) continue;
      seen[q.q] = 1;
      out.push(q);
    }
    return out;
  }

  function whichIsMoreCorrect(a, b) {
    var A = state.items[state.byId[a]], B = state.items[state.byId[b]];
    if (!A || !B) return null;
    var scoreA = (A.source ? 2 : 0) + (A.body.length > 100 ? 1 : 0);
    var scoreB = (B.source ? 2 : 0) + (B.body.length > 100 ? 1 : 0);
    return {
      q: 'أيهما أوثق: «' + A.title + '» ولا «' + B.title + '»؟',
      answer: scoreA >= scoreB ? A.title : B.title,
      why: 'المعيار: وجود مصدر + طول الشرح (مش حكم على المحتوى)',
      scores: [scoreA, scoreB]
    };
  }

  function emptySectionDistribution() {
    var withItems = {}, total = 0;
    for (var s in state.entities) { withItems[normalize(s)] = 1; total++; }
    var declared = [];
    if (typeof window !== 'undefined' && window.SECMETA && window.SECMETA.p) declared = window.SECMETA.p;
    var empty = [];
    for (var i = 0; i < declared.length; i++) {
      var name = normalize(String(declared[i][1]));
      if (!withItems[name]) empty.push(declared[i][1]);
    }
    return { sections: total, declared: declared.length, empty: empty.slice(0, 50), emptyCount: empty.length };
  }

  function dailyChallenge() {
    var easy = [], hard = [];
    for (var i = 0; i < state.items.length && (easy.length < 40 || hard.length < 40); i++) {
      var d = difficulty(state.items[i]);
      if (!d || !state.items[i].body || state.items[i].body.length < 60) continue;
      if (d.level <= 2) easy.push(state.items[i].id);
      else if (d.level >= 4) hard.push(state.items[i].id);
    }
    var ids = [];
    if (easy[0]) ids.push(easy[0]);
    if (easy[1]) ids.push(easy[1]);
    if (hard[0]) ids.push(hard[0]);
    return {
      stars: 3,
      questions: ids.map(function (id, k) { return makeQuestion(id, ['fill', 'mcq', 'tf'][k]); }).filter(Boolean),
      note: 'سهل · سهل · صعب — ٣ نجوم لو كله صح'
    };
  }

  function morningReview() {
    var path = learningPath('', 5);
    return { items: path, note: 'مراجعة قصيرة للصباح — أقصر وأسهل حاجة عندك' };
  }

  function mixedWeeklyPlan() {
    var days = ['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'];
    var kinds = ['قراءة', 'اختبار', 'مراجعة', 'حفظ', 'قراءة', 'اختبار', 'مراجعة'];
    var path = learningPath('', 35);
    var out = [];
    for (var i = 0; i < 7; i++) {
      out.push({ day: days[i], activity: kinds[i], items: path.slice(i * 5, (i + 1) * 5).map(function (x) { return x.title; }) });
    }
    return out;
  }

  function sourceDiversity(section) {
    var srcs = {}, n = 0;
    for (var i = 0; i < state.items.length; i++) {
      var r = state.items[i];
      if (normalize(r.section) !== normalize(section)) continue;
      n++;
      var s = r.source || 'بلا مصدر';
      srcs[s] = (srcs[s] || 0) + 1;
    }
    var list = Object.keys(srcs).map(function (k) { return { source: k, count: srcs[k] }; });
    list.sort(function (a, b) { return b.count - a.count; });
    return { section: section, items: n, sources: list.slice(0, 15), distinct: list.length };
  }

  function answerLongerThanQuestion(limit) {
    var out = [];
    for (var i = 0; i < state.items.length; i++) {
      var r = state.items[i];
      if (!r.title) continue;
      var ratio = (r.body || '').length / r.title.length;
      if (ratio > 12) out.push({ id: r.id, title: r.title, ratio: Math.round(ratio) });
    }
    out.sort(function (a, b) { return b.ratio - a.ratio; });
    return out.slice(0, limit || 40);
  }

  function twoFactsCard(limit) {
    var out = [];
    for (var i = 0; i < state.items.length; i++) {
      var r = state.items[i];
      var sents = splitSentences(r.body);
      if (sents.length >= 4 && r.body.length > 300) out.push({ id: r.id, title: r.title, sentences: sents.length, chars: r.body.length });
    }
    return out.slice(0, limit || 40);
  }

  function hardestExam(n) {
    var scored = [];
    for (var i = 0; i < state.items.length; i++) {
      var d = difficulty(state.items[i]);
      if (d && state.items[i].body && state.items[i].body.length > 80) scored.push({ id: state.items[i].id, level: d.level });
    }
    scored.sort(function (a, b) { return b.level - a.level; });
    return scored.slice(0, n || 10).map(function (x) { return makeQuestion(x.id, 'mcq'); }).filter(Boolean);
  }

  function qualityChange(before, after) {
    if (!before || !after) return null;
    var mapB = {};
    for (var i = 0; i < before.length; i++) mapB[before[i].section] = before[i].score;
    var out = [];
    for (var j = 0; j < after.length; j++) {
      var s = after[j].section;
      if (mapB[s] === undefined) { out.push({ section: s, change: '+جديد', from: null, to: after[j].score }); continue; }
      var diff = after[j].score - mapB[s];
      if (diff !== 0) out.push({ section: s, change: (diff > 0 ? '+' : '') + diff, from: mapB[s], to: after[j].score });
    }
    out.sort(function (a, b) { return (typeof b.change === 'number' ? b.change : 0) - (typeof a.change === 'number' ? a.change : 0); });
    return out.slice(0, 40);
  }

  function sectionReminder(store) {
    var srsData = {};
    if (store) { try { srsData = JSON.parse(store.getItem('noor_ai_srs') || '{}'); } catch (e) {} }
    var today = Math.floor(Date.now() / 86400000);
    var bySec = {};
    for (var id in srsData) {
      if ((srsData[id].due || 0) > today) continue;
      var rec = state.items[state.byId[id]];
      if (!rec) continue;
      var s = rec.section || 'بلا قسم';
      bySec[s] = (bySec[s] || 0) + 1;
    }
    var out = [];
    for (var k in bySec) out.push({ section: k, due: bySec[k] });
    out.sort(function (a, b) { return b.due - a.due; });
    return out.slice(0, 10);
  }

  function dailyCoverage(store) {
    var hist = [];
    if (store) { try { hist = JSON.parse(store.getItem('noor_ai_hist') || '[]'); } catch (e) {} }
    var today = new Date(); today.setHours(0, 0, 0, 0);
    var n = 0;
    for (var i = 0; i < hist.length; i++) if (hist[i].t >= today.getTime()) n++;
    var srsData = {};
    if (store) { try { srsData = JSON.parse(store.getItem('noor_ai_srs') || '{}'); } catch (e) {} }
    return { questionsToday: n, cardsTracked: Object.keys(srsData).length, goal: 10, done: Math.min(100, Math.round(100 * n / 10)) };
  }

  function sectionDifficultyAvg() {
    var bySec = {};
    for (var i = 0; i < state.items.length; i++) {
      var d = difficulty(state.items[i]);
      if (!d) continue;
      var s = state.items[i].section || 'بلا قسم';
      if (!bySec[s]) bySec[s] = { sum: 0, n: 0 };
      bySec[s].sum += d.level; bySec[s].n++;
    }
    var out = [];
    for (var k in bySec) out.push({ section: k, avgLevel: Math.round(100 * bySec[k].sum / bySec[k].n) / 100, items: bySec[k].n });
    out.sort(function (a, b) { return b.avgLevel - a.avgLevel; });
    return out;
  }

  function quickReviewSections() {
    var q = quality();
    var fast = [];
    for (var i = 0; i < state.items.length; i++) {
      var r = state.items[i];
      if (r.body && r.body.length < 200 && r.source) fast.push(r.section || 'بلا قسم');
    }
    var counts = {};
    fast.forEach(function (s) { counts[s] = (counts[s] || 0) + 1; });
    var out = [];
    for (var k in counts) out.push({ section: k, quickCards: counts[k] });
    out.sort(function (a, b) { return b.quickCards - a.quickCards; });
    return out.slice(0, 15);
  }

  function eraCoverage() {
    var buckets = {};
    var tl = timeline();
    for (var i = 0; i < tl.length; i++) {
      var century = Math.floor(tl[i].order / 100) * 100;
      buckets[century] = (buckets[century] || 0) + 1;
    }
    var out = [];
    for (var k in buckets) out.push({ century: k, items: buckets[k] });
    out.sort(function (a, b) { return a.century - b.century; });
    return out;
  }

  function askedRatio(store) {
    var asked = {};
    if (store) {
      try {
        var db = JSON.parse(store.getItem(MISTAKES_KEY) || '{}');
        for (var id in db) asked[id] = 1;
      } catch (e) {}
    }
    var n = Object.keys(asked).length;
    return { asked: n, total: state.items.length, percent: state.items.length ? Math.round(1000 * n / state.items.length) / 10 : 0 };
  }

  function placementTest() {
    var levels = [[], [], []];
    for (var i = 0; i < state.items.length; i++) {
      var d = difficulty(state.items[i]);
      if (!d || !state.items[i].body || state.items[i].body.length < 60) continue;
      if (d.level <= 2 && levels[0].length < 20) levels[0].push(state.items[i].id);
      else if (d.level === 3 && levels[1].length < 20) levels[1].push(state.items[i].id);
      else if (d.level >= 4 && levels[2].length < 20) levels[2].push(state.items[i].id);
    }
    var out = [];
    levels.forEach(function (lv, k) {
      if (lv[0]) out.push({ stage: k + 1, question: makeQuestion(lv[0], 'mcq') });
    });
    return { stages: out, note: 'لو غلطت في مرحلة ترجع للمرحلة اللي قبلها' };
  }

  function questionsWithoutTopic() {
    var out = [];
    for (var i = 0; i < state.items.length; i++) {
      var r = state.items[i];
      if (!r.section && !(r.tags || []).length) out.push({ id: r.id, title: r.title });
    }
    return out.slice(0, 60);
  }

  function explanationEqualsQuestion() {
    var out = [];
    for (var i = 0; i < state.items.length; i++) {
      var r = state.items[i];
      if (!r.title) continue;
      if (normalize(r.body).indexOf(normalize(r.title)) === 0) out.push({ id: r.id, title: r.title });
    }
    return out.slice(0, 60);
  }

  function topicCoverageInSection(section) {
    var byTag = {}, n = 0;
    for (var i = 0; i < state.items.length; i++) {
      var r = state.items[i];
      if (normalize(r.section) !== normalize(section)) continue;
      n++;
      var tags = autoTags(r, 1);
      var t = tags[0] || 'عام';
      byTag[t] = (byTag[t] || 0) + 1;
    }
    var out = [];
    for (var k in byTag) out.push({ topic: k, items: byTag[k] });
    out.sort(function (a, b) { return b.items - a.items; });
    return { section: section, items: n, topics: out.slice(0, 15) };
  }

  function numbersQuestions(limit) {
    var out = [];
    for (var i = 0; i < state.items.length; i++) {
      var r = state.items[i];
      var nums = (r.body || '').match(/[٠-٩\d]+/g);
      if (!nums || !nums.length) continue;
      out.push({ q: 'كم العدد المذكور في: ' + r.title + '؟', answer: nums[0], source: r.source || '' });
      if (out.length >= (limit || 30)) break;
    }
    return out;
  }

  function rulingTags(limit) {
    var out = [];
    for (var i = 0; i < state.items.length; i++) {
      var r = state.items[i];
      if (!RULING.test(r.body || '')) continue;
      var m = (r.body || '').match(RULING);
      out.push({ id: r.id, tag: m ? m[1] : '', title: r.title });
    }
    return out.slice(0, limit || 60);
  }

  function longQuotes(limit) {
    var out = [];
    for (var i = 0; i < state.items.length; i++) {
      var r = state.items[i];
      if (!r.body) continue;
      var quotes = r.body.match(/«[^»]{80,}»/g) || [];
      if (quotes.length) out.push({ id: r.id, title: r.title, chars: quotes[0].length });
    }
    return out.slice(0, limit || 30);
  }

  function memorizationPlan(text, parts) {
    var words = tokens(text || '');
    var n = Math.max(1, parts || 7);
    var per = Math.ceil(words.length / n);
    var out = [];
    for (var i = 0; i < n; i++) {
      var chunk = words.slice(i * per, (i + 1) * per);
      if (!chunk.length) break;
      out.push({ part: i + 1, words: chunk.length, preview: chunk.slice(0, 8).join(' '), reviewParts: out.map(function (x) { return x.part; }) });
    }
    return out;
  }

  function routineByTime(hour) {
    var h = (hour === undefined) ? new Date().getHours() : hour;
    if (h < 11) return { slot: 'صباح', plan: ['٥ كروت قصيرة', 'آية واحدة حفظ', 'دعاء الصباح'] };
    if (h < 16) return { slot: 'ظهر', plan: ['اختبار ٥ أسئلة', 'مراجعة المستحق'] };
    if (h < 20) return { slot: 'عصر', plan: ['قراءة قسم كامل', 'تلخيص ٥ سطور'] };
    return { slot: 'مساء', plan: ['مراجعة المستحق', '١٠ أسئلة مختلطة', 'دعاء المساء'] };
  }

  function eventQuiz(limit) {
    var tl = timeline();
    var out = [];
    for (var i = 0; i < tl.length && out.length < (limit || 10); i++) {
      var others = tl.filter(function (x, k) { return k !== i; }).slice(0, 3).map(function (x) { return x.title; });
      var opts = [tl[i].title].concat(others);
      out.push({ q: 'إيه الحدث اللي حصل سنة ' + tl[i].date + '؟', answer: tl[i].title, options: opts, explain: tl[i].section });
    }
    return out;
  }

  function unansweredLog(store) {
    var log = [];
    if (store) { try { log = JSON.parse(store.getItem('noor_ai_unanswered') || '[]'); } catch (e) {} }
    var counts = {};
    for (var i = 0; i < log.length; i++) counts[log[i]] = (counts[log[i]] || 0) + 1;
    var out = [];
    for (var k in counts) out.push({ q: k, times: counts[k] });
    out.sort(function (a, b) { return b.times - a.times; });
    return out.slice(0, 50);
  }

  function notesIndex(store) {
    var favs = [], notes = {};
    if (store) {
      try { favs = JSON.parse(store.getItem('noor_ai_fav') || '[]'); } catch (e) {}
      try { notes = JSON.parse(store.getItem('noor_ai_notes') || '{}'); } catch (e) {}
    }
    var out = favs.map(function (id) {
      var r = state.items[state.byId[id]];
      return { id: id, title: r ? r.title : id, section: r ? r.section : '', note: notes[id] || '' };
    });
    return out.slice(0, 100);
  }
