  /* ================================================= 46. تحليلات المحتوى */
  var RULING = /(يجب|لا يجوز|يستحب|يُستحب|مكروه|حرام|حلال|واجب|سنة|مباح|فاسد|صحيح|باطل|فرض|مندوب)/;

  function glossaryIndex(limit) {
    var out = [];
    for (var i = 0; i < state.items.length; i++) {
      var r = state.items[i];
      var b = r.body || '';
      var m = b.match(/^(.{2,40}?)\s*(هو|هي|يعني|عبارة عن|تعريفه|تعريفها)\s+(.{5,})/);
      if (m) out.push({ id: r.id, term: m[1].trim(), def: m[3].slice(0, 120), source: r.source });
    }
    return out.slice(0, limit || 60);
  }

  function rareWordsIndex(limit) {
    var out = [];
    for (var w in state.vocab) {
      if (w.length < 5) continue;
      var df = dfOf(w);
      if (df < 1 || df > 2) continue;
      out.push({ word: w, df: df });
    }
    out.sort(function (a, b) { return b.word.length - a.word.length; });
    return out.slice(0, limit || 60);
  }

  function extractRulings(limit) {
    var out = [];
    for (var i = 0; i < state.items.length; i++) {
      var r = state.items[i];
      if (!RULING.test(r.body || '')) continue;
      var sents = splitSentences(r.body);
      for (var j = 0; j < sents.length; j++) {
        if (RULING.test(sents[j])) {
          out.push({ id: r.id, ruling: sents[j].slice(0, 160), source: r.source, hasEvidence: !!r.source });
          break;
        }
      }
    }
    return out.slice(0, limit || 80);
  }

  function rulingsWithoutEvidence(limit) {
    return extractRulings(400).filter(function (x) { return !x.hasEvidence; }).slice(0, limit || 60);
  }

  function rulingsAsYesNo(limit) {
    return extractRulings(limit || 40).map(function (x) {
      return { q: 'صح ولا غلط: «' + x.ruling + '»', answer: 'صح', source: x.source || 'بلا مصدر' };
    });
  }

  /* ================================================= 47. امتحان وجلسات */
  function makeExam(n, opts) {
    opts = opts || {};
    var bySection = {}, picked = [], i;
    for (i = 0; i < state.items.length; i++) {
      var r = state.items[i];
      if (!r.body || r.body.length < 40) continue;
      if (opts.sections && opts.sections.length && opts.sections.indexOf(r.section) < 0) continue;
      var s = r.section || 'بلا قسم';
      if (!bySection[s]) bySection[s] = [];
      bySection[s].push(r.id);
    }
    var secs = Object.keys(bySection);
    if (!secs.length) return [];
    var per = Math.max(1, Math.ceil((n || 10) / secs.length));
    for (i = 0; i < secs.length && picked.length < (n || 10); i++) {
      var ids = bySection[secs[i]];
      for (var k = 0; k < per && picked.length < (n || 10) && k < ids.length; k++) {
        var id = ids[Math.floor((k / per) * ids.length)];
        if (picked.indexOf(id) < 0) picked.push(id);
      }
    }
    var kinds = ['mcq', 'tf', 'fill'];
    return picked.map(function (id, idx) { return makeQuestion(id, kinds[idx % 3]); }).filter(Boolean);
  }

  function diagnostic(n) {
    var exam = makeExam(n || 10);
    return { questions: exam, note: '١٠ أسئلة موزّعة على الأقسام — الغلط بيحدد مستواك' };
  }

  function quickSession(seconds) {
    var n = Math.max(3, Math.round((seconds || 180) / 25));   // ~٢٥ ثانية للسؤال
    var exam = makeExam(n);
    return { seconds: seconds || 180, questions: exam, count: exam.length };
  }

  function questionsFromMistakes(store, n) {
    store = store || (typeof localStorage !== 'undefined' ? localStorage : null);
    var db = {};
    if (store) { try { db = JSON.parse(store.getItem(MISTAKES_KEY) || '{}'); } catch (e) {} }
    var ids = [];
    for (var id in db) if (db[id].no > 0) ids.push(id);
    ids.sort(function (a, b) { return (db[b].no || 0) - (db[a].no || 0); });
    return ids.slice(0, n || 10).map(function (id) { return makeQuestion(id, 'mcq'); }).filter(Boolean);
  }

  function memoryStrength(store) {
    store = store || (typeof localStorage !== 'undefined' ? localStorage : null);
    var srsData = {};
    if (store) { try { srsData = JSON.parse(store.getItem('noor_ai_srs') || '{}'); } catch (e) {} }
    var bySec = {};
    for (var id in srsData) {
      var rec = state.items[state.byId[id]];
      if (!rec) continue;
      var s = rec.section || 'بلا قسم';
      if (!bySec[s]) bySec[s] = { n: 0, ease: 0, reps: 0 };
      bySec[s].n++;
      bySec[s].ease += srsData[id].ease || 2.5;
      bySec[s].reps += srsData[id].reps || 0;
    }
    var out = [];
    for (var k in bySec) {
      out.push({ section: k, cards: bySec[k].n, strength: Math.round(100 * Math.min(1, (bySec[k].ease / bySec[k].n) / 2.9)) });
    }
    out.sort(function (a, b) { return a.strength - b.strength; });
    return out;
  }

  function weeklySchedule(store) {
    var due = {}, today = Math.floor(Date.now() / 86400000);
    var srsData = {};
    if (store) { try { srsData = JSON.parse(store.getItem('noor_ai_srs') || '{}'); } catch (e) {} }
    for (var id in srsData) {
      var d = Math.max(0, (srsData[id].due || 0) - today);
      var day = Math.min(6, d);
      due[day] = (due[day] || 0) + 1;
    }
    var out = [];
    var names = ['النهاردة', 'بكرة', 'بعد بكرة', 'بعد ٣ أيام', 'بعد ٤ أيام', 'بعد ٥ أيام', 'بعد ٦ أيام أو أكتر'];
    for (var i = 0; i < 7; i++) out.push({ day: names[i], cards: due[i] || 0 });
    return out;
  }

  function examPlan(days) {
    var path = learningPath('', 60);
    var perDay = Math.max(1, Math.ceil(path.length / (days || 3)));
    var out = [];
    for (var i = 0; i < (days || 3); i++) {
      out.push({ day: i + 1, items: path.slice(i * perDay, (i + 1) * perDay) });
    }
    return out;
  }

  function thirtyDayPath() {
    var path = learningPath('', 90);
    var perDay = Math.max(1, Math.ceil(path.length / 30));
    var out = [];
    for (var i = 0; i < 30; i++) {
      var chunk = path.slice(i * perDay, (i + 1) * perDay);
      if (!chunk.length) break;
      out.push({ day: i + 1, count: chunk.length, first: chunk[0].title });
    }
    return out;
  }

  /* ================================================= 48. تشابه وتكرار */
  function sectionSimilarity(limit) {
    var secs = {}, i;
    for (i = 0; i < state.items.length; i++) {
      var s = state.items[i].section || 'بلا قسم';
      if (!secs[s]) secs[s] = {};
      var toks = tokens(state.items[i].body);
      for (var j = 0; j < toks.length; j++) secs[s][stem(toks[j])] = 1;
    }
    var names = Object.keys(secs), out = [];
    for (i = 0; i < names.length; i++) {
      for (var k = i + 1; k < names.length; k++) {
        var a = secs[names[i]], b = secs[names[k]], inter = 0, ua = 0;
        for (var t in a) { ua++; if (b[t]) inter++; }
        for (var t2 in b) if (!a[t2]) ua++;
        if (!ua) continue;
        var jac = inter / ua;
        if (jac > 0.25) out.push({ a: names[i], b: names[k], similarity: Math.round(jac * 100) / 100 });
      }
    }
    out.sort(function (x, y) { return y.similarity - x.similarity; });
    return out.slice(0, limit || 30);
  }

  function duplicatesWithinSection(limit) {
    var all = duplicates(0.6), out = [];
    for (var i = 0; i < all.length; i++) {
      var A = state.items[state.byId[all[i].a]], B = state.items[state.byId[all[i].b]];
      if (A && B && A.section === B.section) out.push({ a: A.title, b: B.title, section: A.section, similarity: all[i].similarity });
    }
    return out.slice(0, limit || 50);
  }

  function mergeCandidates(limit) {
    var all = duplicates(0.55), out = [];
    for (var i = 0; i < all.length; i++) {
      var A = state.items[state.byId[all[i].a]], B = state.items[state.byId[all[i].b]];
      if (!A || !B) continue;
      if (A.body.length < 160 && B.body.length < 160) {
        out.push({ a: A.title, b: B.title, lens: [A.body.length, B.body.length], similarity: all[i].similarity });
      }
    }
    return out.slice(0, limit || 40);
  }

  function styleMismatch(limit) {
    var lens = [];
    for (var i = 0; i < state.items.length; i++) {
      var s = splitSentences(state.items[i].body);
      lens.push(s.length ? state.items[i].body.length / s.length : 0);
    }
    var avg = lens.reduce(function (a, b) { return a + b; }, 0) / (lens.length || 1);
    var out = [];
    for (var j = 0; j < state.items.length; j++) {
      var L = lens[j];
      if (!L) continue;
      if (L > avg * 2.2 || L < avg * 0.35) {
        out.push({ id: state.items[j].id, title: state.items[j].title, avgSentence: Math.round(L), allAvg: Math.round(avg) });
      }
    }
    return out.slice(0, limit || 40);
  }

  /* ================================================= 49. تغطية وأولوية */
  function difficultyCoverage() {
    var buckets = { '١ سهل': 0, '٢': 0, '٣ متوسط': 0, '٤': 0, '٥ صعب': 0 };
    var keys = Object.keys(buckets);
    for (var i = 0; i < state.items.length; i++) {
      var d = difficulty(state.items[i]);
      if (!d) continue;
      buckets[keys[d.level - 1]]++;
    }
    return buckets;
  }

  function sectionsReadiness(limit) {
    var q = quality();
    var out = q.map(function (x) {
      var ready = x.score >= 80 ? 'جاهز' : (x.score >= 55 ? 'ناقص شوية' : 'ناقص');
      return { section: x.section, score: x.score, status: ready, items: x.items };
    });
    return out.slice(0, limit || 40);
  }

  function weakSectionsWhy(n) {
    var q = quality().slice(0, n || 3);
    return q.map(function (x) {
      var st = sectionStats(x.section);
      var reasons = [];
      if (st.withSource < st.items) reasons.push((st.items - st.withSource) + ' بلا مصدر');
      if (st.avgChars < 80) reasons.push('متوسط قصير (' + st.avgChars + ' حرف)');
      var brk = brokenItems().filter(function (b) { return false; });
      return { section: x.section, score: x.score, reasons: reasons.length ? reasons : ['محتاج مراجعة بشرية'] };
    });
  }

  function editorTop10() {
    var out = [];
    brokenItems().slice(0, 4).forEach(function (b) { out.push({ type: 'مقطوع', what: b.title, why: b.why }); });
    missingSource().slice(0, 3).forEach(function (m) { out.push({ type: 'بلا مصدر', what: m.title, why: m.type }); });
    duplicates(0.7).slice(0, 3).forEach(function (d) {
      var A = state.items[state.byId[d.a]];
      out.push({ type: 'مكرر', what: A ? A.title : d.a, why: 'تشابه ' + d.similarity });
    });
    return out.slice(0, 10);
  }

  function readability() {
    var bySec = {};
    for (var i = 0; i < state.items.length; i++) {
      var r = state.items[i], s = r.section || 'بلا قسم';
      var sents = splitSentences(r.body);
      var words = tokens(r.body).length;
      if (!sents.length) continue;
      if (!bySec[s]) bySec[s] = { words: 0, sents: 0, items: 0 };
      bySec[s].words += words; bySec[s].sents += sents.length; bySec[s].items++;
    }
    var out = [];
    for (var k in bySec) {
      var v = bySec[k];
      out.push({ section: k, wordsPerSentence: Math.round(v.words / v.sents), items: v.items });
    }
    out.sort(function (a, b) { return b.wordsPerSentence - a.wordsPerSentence; });
    return out;
  }

  function explanationQuality(limit) {
    var out = [];
    for (var i = 0; i < state.items.length; i++) {
      var r = state.items[i];
      var hasSrc = !!r.source;
      var long = (r.body || '').length > 80;
      var score = (hasSrc ? 50 : 0) + (long ? 30 : 0) + (splitSentences(r.body).length > 1 ? 20 : 0);
      out.push({ id: r.id, title: r.title, score: score });
    }
    out.sort(function (a, b) { return a.score - b.score; });
    return out.slice(0, limit || 40);
  }

  function orphanQuestions(limit) {
    // عناوين شكلها سؤال ومفيهاش متن يجاوب
    var out = [];
    for (var i = 0; i < state.items.length; i++) {
      var r = state.items[i];
      if (/[؟]$/.test(r.title) && (r.body || '').length < 30) out.push({ id: r.id, title: r.title });
    }
    return out.slice(0, limit || 40);
  }

  function questionWordsMissing(limit) {
    var out = [];
    for (var i = 0; i < state.items.length; i++) {
      var r = state.items[i];
      if (!r.title) continue;
      var qt = tokens(r.title), body = normalize(r.body);
      for (var j = 0; j < qt.length; j++) {
        var s = stem(qt[j]);
        if (dfOf(s) > 0 && body.indexOf(s) < 0 && out.length < (limit || 60)) {
          out.push({ id: r.id, word: qt[j], title: r.title });
          break;
        }
      }
    }
    return out;
  }

  /* ================================================= 50. آيات وأحداث */
  function quranTopics(limit) {
    var groups = {};
    for (var i = 0; i < state.items.length; i++) {
      var r = state.items[i];
      if (r.type !== 'ايه') continue;
      var tags = autoTags(r, 2);
      var key = tags[0] || 'عام';
      if (!groups[key]) groups[key] = [];
      if (groups[key].length < 30) groups[key].push({ id: r.id, title: r.title, source: r.source });
    }
    var out = [];
    for (var k in groups) out.push({ topic: k, count: groups[k].length, sample: groups[k][0] });
    out.sort(function (a, b) { return b.count - a.count; });
    return out.slice(0, limit || 30);
  }

  function orderEvents(limit) {
    var tl = timeline();
    if (tl.length < 4) return [];
    var out = [];
    for (var i = 0; i + 3 < tl.length && out.length < (limit || 10); i += 3) {
      var four = tl.slice(i, i + 4).map(function (x) { return x.title; });
      out.push({ q: 'رتّب الأحداث دي بالترتيب: ' + four.slice().sort().join(' / '), answer: four.join(' ← ') });
    }
    return out;
  }

  function bestReviewTime(store) {
    var hist = {};
    var raw = null;
    if (store) { try { raw = JSON.parse(store.getItem('noor_ai_hist') || '[]'); } catch (e) {} }
    if (!raw || !raw.length) return { hour: 20, note: 'مفيش سجل استخدام كافي — الاقتراح ٨ مساءً (وقت هادي عادةً)' };
    for (var i = 0; i < raw.length; i++) {
      var h = new Date(raw[i].t).getHours();
      hist[h] = (hist[h] || 0) + 1;
    }
    var best = 0, bestN = -1;
    for (var k in hist) if (hist[k] > bestN) { bestN = hist[k]; best = +k; }
    return { hour: best, note: 'أكتر وقت بتفتح فيه التطبيق: ' + best + ':00 (' + bestN + ' مرة)' };
  }

  function sectionsByInterest(store, limit) {
    var favs = [];
    if (store) { try { favs = JSON.parse(store.getItem('noor_ai_fav') || '[]'); } catch (e) {} }
    var count = {};
    for (var i = 0; i < favs.length; i++) {
      var r = state.items[state.byId[favs[i]]];
      if (r) count[r.section] = (count[r.section] || 0) + 1;
    }
    var out = [];
    for (var s in count) out.push({ section: s, favourites: count[s] });
    out.sort(function (a, b) { return b.favourites - a.favourites; });
    return out.slice(0, limit || 20);
  }

  function rankByFrequency(term, limit) {
    var r = postRange(stem(normalize(term)));
    if (!r) return [];
    var out = [];
    for (var p = r[0]; p < r[1]; p++) {
      var idx = state.flat[p * 2], tf = state.flat[p * 2 + 1];
      out.push({ id: state.items[idx].id, title: state.items[idx].title, tf: tf });
    }
    out.sort(function (a, b) { return b.tf - a.tf; });
    return out.slice(0, limit || 30);
  }

  function nameVariants() {
    var names = ['إبراهيم', 'موسى', 'عيسى', 'يوسف', 'نوح', 'آدم', 'داود', 'سليمان', 'يعقوب', 'إسماعيل',
      'إسحاق', 'هارون', 'يونس', 'أيوب', 'زكريا', 'يحيى', 'محمد', 'جبريل', 'ميكائيل', 'إبليس',
      'مكة', 'المدينة', 'بيت المقدس', 'الكعبة'];
    var out = [];
    for (var i = 0; i < names.length; i++) {
      var n = normalize(names[i]);
      var forms = {};
      for (var w in state.vocab) {
        if (w.length < 3) continue;
        if (levenshtein(n, w, 1) <= 1) forms[w] = state.vocab[w];
      }
      var keys = Object.keys(forms);
      if (keys.length > 1) out.push({ name: names[i], forms: keys, counts: forms });
    }
    return out;
  }
