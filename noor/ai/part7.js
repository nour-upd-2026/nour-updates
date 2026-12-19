  /* ================================================= 52. فحص نصي وتحرير */
  function spellIssues(limit) {
    var out = [];
    var seen = {};
    for (var i = 0; i < state.items.length; i++) {
      var r = state.items[i];
      var toks = (normalize(r.title + ' ' + r.body)).split(' ');
      for (var j = 0; j < toks.length; j++) {
        var w = toks[j];
        if (w.length < 3 || seen[w]) continue;
        if (state.vocab[w] > 1) continue;                 // ظهرت أكتر من مرة = غالبًا صح
        var fix = correctWord(w);
        if (fix && levenshtein(w, fix, 1) === 1) {
          seen[w] = 1;
          out.push({ id: r.id, word: w, suggest: fix, title: r.title });
        }
      }
      if (out.length >= (limit || 40)) break;
    }
    return out;
  }

  function digitVariants(limit) {
    var out = [];
    for (var i = 0; i < state.items.length; i++) {
      var b = state.items[i].body || '';
      if (/[٠-٩]/.test(b) && /[0-9]/.test(b)) out.push({ id: state.items[i].id, title: state.items[i].title });
    }
    return out.slice(0, limit || 40);
  }

  function punctuationIssues(limit) {
    var out = [];
    for (var i = 0; i < state.items.length; i++) {
      var b = state.items[i].body || '';
      var issues = [];
      if (/،،|؟؟|!!|\.\.\.\./.test(b)) issues.push('تكرار علامة');
      if (/[a-zA-Z]{3,}/.test(b)) issues.push('حروف لاتينية');
      if (/\s{3,}/.test(b)) issues.push('مسافات زيادة');
      if (/^\s*[،.؛]/.test(b)) issues.push('علامة في الأول');
      if (issues.length) out.push({ id: state.items[i].id, title: state.items[i].title, issues: issues });
    }
    return out.slice(0, limit || 40);
  }

  function foreignWords(limit) {
    var out = [];
    for (var i = 0; i < state.items.length; i++) {
      var m = (state.items[i].body || '').match(/[a-zA-Z]{3,}/g);
      if (m && m.length) out.push({ id: state.items[i].id, title: state.items[i].title, words: uniq(m).slice(0, 6) });
    }
    return out.slice(0, limit || 40);
  }

  function longSentences(limit) {
    var out = [];
    for (var i = 0; i < state.items.length; i++) {
      var sents = splitSentences(state.items[i].body);
      for (var j = 0; j < sents.length; j++) {
        var words = sents[j].split(/\s+/).length;
        if (words > 35) out.push({ id: state.items[i].id, title: state.items[i].title, words: words, sentence: sents[j].slice(0, 140) });
      }
    }
    out.sort(function (a, b) { return b.words - a.words; });
    return out.slice(0, limit || 30);
  }

  function brokenSentences(limit) {
    var out = [];
    for (var i = 0; i < state.items.length; i++) {
      var sents = splitSentences(state.items[i].body);
      for (var j = 0; j < sents.length; j++) {
        var s = sents[j].trim();
        if (s.length > 30 && !/[.؟!۔]$/.test(s)) out.push({ id: state.items[i].id, title: state.items[i].title, sentence: s.slice(0, 120) });
      }
    }
    return out.slice(0, limit || 40);
  }

  function vagueWords(limit) {
    var VAGUE = /(بعض|كثير|قليل|أشياء|حاجات|كذا|معين|مختلف|عدة)/;
    var out = [];
    for (var i = 0; i < state.items.length; i++) {
      var m = (state.items[i].body || '').match(VAGUE);
      if (m) out.push({ id: state.items[i].id, title: state.items[i].title, word: m[1] });
    }
    return out.slice(0, limit || 40);
  }

  function vagueDates(limit) {
    var VAGUE = /(قديما|حديثا|في يوم من الأيام|منذ زمن|في الماضي|في العصر القديم)/;
    var out = [];
    for (var i = 0; i < state.items.length; i++) {
      var m = (state.items[i].body || '').match(VAGUE);
      if (m) out.push({ id: state.items[i].id, title: state.items[i].title, phrase: m[1] });
    }
    return out.slice(0, limit || 40);
  }

  function oddNumbers(limit) {
    var out = [];
    for (var i = 0; i < state.items.length; i++) {
      var b = state.items[i].body || '';
      var m = b.match(/[٠-٩\d]{4,}/g);
      if (m) out.push({ id: state.items[i].id, title: state.items[i].title, numbers: uniq(m).slice(0, 5) });
    }
    return out.slice(0, limit || 40);
  }

  function allOfAbove(limit) {
    var out = [];
    for (var i = 0; i < state.items.length; i++) {
      var b = state.items[i].body || '';
      if (/(كل ما سبق|جميع ما سبق|لا شيء مما سبق)/.test(b)) out.push({ id: state.items[i].id, title: state.items[i].title });
    }
    return out.slice(0, limit || 40);
  }

  function openEndedCards(limit) {
    var out = [];
    for (var i = 0; i < state.items.length; i++) {
      var b = state.items[i].body || '';
      if (/(إلى آخره|إلخ|وغيرها|وماشابه)/.test(b)) out.push({ id: state.items[i].id, title: state.items[i].title });
    }
    return out.slice(0, limit || 40);
  }

  function twoIdeasCards(limit) {
    var out = [];
    for (var i = 0; i < state.items.length; i++) {
      var sents = splitSentences(state.items[i].body);
      if (sents.length >= 3) {
        var sets = sents.map(function (s) { return stem(tokens(s)[0] || ''); });
        if (uniq(sets).length === sents.length) out.push({ id: state.items[i].id, title: state.items[i].title, sentences: sents.length });
      }
    }
    return out.slice(0, limit || 30);
  }

  /* ================================================= 53. توليد كروت وأسئلة */
  function splitToCards(text, maxLen) {
    var max = maxLen || 220;
    var sents = splitSentences(text || '');
    var cards = [], buf = '';
    for (var i = 0; i < sents.length; i++) {
      if ((buf + ' ' + sents[i]).length > max && buf) { cards.push(buf.trim()); buf = sents[i]; }
      else buf = (buf ? buf + ' ' : '') + sents[i];
    }
    if (buf.trim()) cards.push(buf.trim());
    return cards.map(function (c, i) {
      var t = c.split(/[.،]/)[0].slice(0, 60);
      return { n: i + 1, title: t || ('كارت ' + (i + 1)), body: c };
    });
  }

  function reverseCard(id) {
    var rec = state.items[state.byId[id]];
    if (!rec) return null;
    return { q: rec.body.slice(0, 140), answer: rec.title, kind: 'reverse', id: id, explain: rec.source || '' };
  }

  function sentenceCards(id) {
    var rec = state.items[state.byId[id]];
    if (!rec) return [];
    return splitSentences(rec.body).map(function (s, i) {
      return { n: i + 1, q: s.slice(0, 120), answer: rec.title, source: rec.source };
    });
  }

  function practicalExercises(id) {
    var rec = state.items[state.byId[id]];
    if (!rec) return [];
    return [
      { kind: 'تطبيق', task: 'اكتب مثال من يومك على: ' + rec.title },
      { kind: 'شرح', task: 'اشرح «' + rec.title + '» في سطرين بكلامك.' },
      { kind: 'ربط', task: 'اربط «' + rec.title + '» بحاجة تانية قريت عنها في التطبيق.' }
    ];
  }

  function matchingExercise() {
    var picked = [];
    for (var i = 0; i < state.items.length && picked.length < 3; i++) {
      var r = state.items[i];
      if (r.title && r.body && r.body.length > 40) picked.push(r);
      if (i > 400) break;
    }
    if (picked.length < 3) return null;
    return {
      kind: 'توصيل',
      titles: picked.map(function (r) { return r.title; }),
      bodies: shuffle(picked.map(function (r) { return r.body.slice(0, 90); })),
      answer: picked.map(function (r) { return r.title + ' ← ' + r.body.slice(0, 30); })
    };
  }

  function questionOfDay() {
    var today = Math.floor(Date.now() / 86400000);
    var pool = [];
    for (var i = 0; i < state.items.length; i++) if (state.items[i].body && state.items[i].body.length > 80) pool.push(state.items[i].id);
    if (!pool.length) return null;
    var id = pool[hash32('q' + today) % pool.length];
    var q = makeQuestion(id, 'mcq');
    return { date: today, question: q, id: id };
  }

  function cardOfDay() {
    var today = Math.floor(Date.now() / 86400000);
    var pool = [];
    for (var i = 0; i < state.items.length; i++) if (state.items[i].body) pool.push(state.items[i]);
    if (!pool.length) return null;
    var r = pool[hash32('c' + today) % pool.length];
    return { id: r.id, title: r.title, body: r.body, source: r.source };
  }

  function nightCard() {
    var pool = [];
    for (var i = 0; i < state.items.length; i++) {
      var r = state.items[i];
      if (r.body && r.body.length < 200 && r.source) pool.push(r);
    }
    if (!pool.length) return null;
    var r2 = pool[hash32('n' + Math.floor(Date.now() / 86400000)) % pool.length];
    return { id: r2.id, title: r2.title, body: r2.body, note: 'بطاقة قصيرة قبل النوم' };
  }

  function dailyMix() {
    var today = Math.floor(Date.now() / 86400000);
    var kinds = ['mcq', 'tf', 'fill', 'reverse'];
    var pool = [];
    for (var i = 0; i < state.items.length; i++) if (state.items[i].body && state.items[i].body.length > 60) pool.push(state.items[i].id);
    var out = [];
    for (var k = 0; k < 4 && pool.length; k++) {
      var id = pool[hash32(today + ':' + k) % pool.length];
      if (kinds[k] === 'reverse') out.push(reverseCard(id));
      else out.push(makeQuestion(id, kinds[k]));
    }
    return out.filter(Boolean);
  }

  function challengeCard() {
    var hardest = null, level = 0;
    for (var i = 0; i < state.items.length && i < 2000; i++) {
      var d = difficulty(state.items[i]);
      if (d && d.level > level && state.items[i].body.length > 100) { level = d.level; hardest = state.items[i].id; }
    }
    if (!hardest) return null;
    return { level: level, question: makeQuestion(hardest, 'mcq'), note: 'بطاقة تحدي — أصعب مستوى عندك' };
  }

  /* ================================================= 54. مؤشرات القسم */
  function summarizeByImportance(section, n) {
    var items = [];
    for (var i = 0; i < state.items.length; i++) {
      if (normalize(state.items[i].section) !== normalize(section)) continue;
      items.push(state.items[i]);
    }
    var scored = items.map(function (r) {
      var s = splitSentences(r.body);
      return { r: r, score: (r.source ? 2 : 0) + s.length * 0.5 + (r.body.length > 120 ? 1 : 0) };
    }).sort(function (a, b) { return b.score - a.score; });
    return scored.slice(0, n || 5).map(function (x, i) { return { rank: i + 1, title: x.r.title, source: x.r.source }; });
  }

  function sectionReadingTime(section) {
    var words = 0, n = 0;
    for (var i = 0; i < state.items.length; i++) {
      if (normalize(state.items[i].section) !== normalize(section)) continue;
      words += tokens(state.items[i].body).length; n++;
    }
    return { section: section, items: n, words: words, minutes: Math.round(words / 180) };
  }

  function mindMap(limit) {
    var tree = {};
    for (var i = 0; i < state.items.length; i++) {
      var r = state.items[i];
      var sec = r.section || 'بلا قسم';
      var tag = (r.tags && r.tags[0]) || autoTags(r, 1)[0] || 'عام';
      if (!tree[sec]) tree[sec] = {};
      tree[sec][tag] = (tree[sec][tag] || 0) + 1;
    }
    var out = [];
    for (var s in tree) {
      var branches = Object.keys(tree[s]).map(function (k) { return { tag: k, items: tree[s][k] }; });
      branches.sort(function (a, b) { return b.items - a.items; });
      out.push({ section: s, branches: branches.slice(0, 6) });
    }
    out.sort(function (a, b) { return b.branches.length - a.branches.length; });
    return out.slice(0, limit || 20);
  }

  function sectionSpread(section) {
    var tags = {};
    for (var i = 0; i < state.items.length; i++) {
      if (normalize(state.items[i].section) !== normalize(section)) continue;
      var t = autoTags(state.items[i], 2);
      for (var j = 0; j < t.length; j++) tags[t[j]] = (tags[t[j]] || 0) + 1;
    }
    var counts = Object.keys(tags).map(function (k) { return tags[k]; });
    if (!counts.length) return { section: section, spread: 0, topics: 0 };
    var avg = counts.reduce(function (a, b) { return a + b; }, 0) / counts.length;
    var max = Math.max.apply(null, counts);
    return { section: section, topics: counts.length, spread: Math.round(100 * max / (avg * counts.length)) / 100 };
  }

  function splitSectionAdvice(section) {
    var st = sectionStats(section);
    var topics = topicCoverageInSection(section);
    var advice = [];
    if (st.items > 200) advice.push('القسم كبير (' + st.items + ' عنصر) — ينفع يتقسم');
    if (topics.topics.length > 8) advice.push('فيه ' + topics.topics.length + ' موضوع — كل موضوع يبقى قسم فرعي');
    return { section: section, items: st.items, topics: topics.topics.length, advice: advice };
  }

  function balanceIndex() {
    var counts = [];
    for (var s in state.entities) counts.push(state.entities[s].length);
    if (!counts.length) return null;
    var max = Math.max.apply(null, counts), min = Math.min.apply(null, counts);
    var avg = counts.reduce(function (a, b) { return a + b; }, 0) / counts.length;
    return { sections: counts.length, max: max, min: min, avg: Math.round(avg), ratio: Math.round(100 * max / (avg || 1)) / 100, balanced: max < avg * 3 };
  }

  function deadSections(store) {
    var seen = {};
    if (store) {
      try {
        var hist = JSON.parse(store.getItem('noor_ai_hist') || '[]');
        for (var i = 0; i < hist.length; i++) {
          var r = search(hist[i].q, { limit: 1 });
          if (r.results[0]) seen[r.results[0].section] = 1;
        }
      } catch (e) {}
    }
    var out = [];
    for (var s in state.entities) if (!seen[s]) out.push({ section: s, items: state.entities[s].length });
    out.sort(function (a, b) { return b.items - a.items; });
    return out.slice(0, 30);
  }

  function missingKeywords(limit) {
    var out = [];
    for (var i = 0; i < state.items.length; i++) {
      var r = state.items[i];
      if (!r.title || r.title.length > 45) continue;
      var tags = autoTags(r, 3);
      var nt = normalize(r.title);
      var missing = tags.filter(function (t) { return nt.indexOf(t) < 0; });
      if (missing.length >= 2) out.push({ id: r.id, title: r.title, missing: missing });
    }
    return out.slice(0, limit || 30);
  }

  function titleAttractiveness(limit) {
    var out = [];
    for (var i = 0; i < state.items.length; i++) {
      var r = state.items[i];
      if (!r.title) continue;
      var score = 0;
      if (r.title.length >= 10 && r.title.length <= 45) score += 2;
      if (/[؟:]/.test(r.title)) score += 1;
      if (!/^(عن|في|من)\s/.test(r.title)) score += 1;
      if (tokens(r.title).length >= 2) score += 1;
      out.push({ id: r.id, title: r.title, score: score });
    }
    out.sort(function (a, b) { return a.score - b.score; });
    return out.slice(0, limit || 30);
  }

  /* ================================================= 55. تشغيل وتقارير الاستخدام */
  function whereStopped(store) {
    var last = null;
    if (store) { try { last = JSON.parse(store.getItem('noor_ai_last') || 'null'); } catch (e) {} }
    if (!last) return { found: false, note: 'مفيش موضع محفوظ — هيتحفظ أول ما تفتح بطاقة' };
    var rec = state.items[state.byId[last.id]];
    return { found: true, id: last.id, title: rec ? rec.title : '', at: last.at, note: rec ? 'وقفت عند: ' + rec.title : 'العنصر مش موجود' };
  }

  function savePosition(store, id) {
    if (!store) return false;
    try { store.setItem('noor_ai_last', JSON.stringify({ id: id, at: Date.now() })); return true; } catch (e) { return false; }
  }

  function empiricalDifficulty(store, limit) {
    var db = {};
    if (store) { try { db = JSON.parse(store.getItem(MISTAKES_KEY) || '{}'); } catch (e) {} }
    var out = [];
    for (var id in db) {
      var total = db[id].ok + db[id].no;
      if (total < 2) continue;
      out.push({ id: id, attempts: total, accuracy: Math.round(100 * db[id].ok / total), empirical: Math.round(100 * db[id].no / total) });
    }
    out.sort(function (a, b) { return b.empirical - a.empirical; });
    return out.slice(0, limit || 30);
  }

  function answerSpeed(store) {
    var db = {};
    if (store) { try { db = JSON.parse(store.getItem(MISTAKES_KEY) || '{}'); } catch (e) {} }
    var times = [];
    for (var id in db) if (db[id].last) times.push(db[id].last);
    if (times.length < 2) return { answers: times.length, perMinute: 0, note: 'محتاج إجابات أكتر' };
    times.sort(function (a, b) { return a - b; });
    var span = (times[times.length - 1] - times[0]) / 60000;
    return { answers: times.length, perMinute: span > 0 ? Math.round(100 * times.length / span) / 100 : 0 };
  }

  function consistencyIndex() {
    var lens = [];
    for (var i = 0; i < state.items.length; i++) if (state.items[i].body) lens.push(state.items[i].body.length);
    if (!lens.length) return null;
    var avg = lens.reduce(function (a, b) { return a + b; }, 0) / lens.length;
    var variance = lens.reduce(function (a, b) { return a + Math.pow(b - avg, 2); }, 0) / lens.length;
    var sd = Math.sqrt(variance);
    return { avg: Math.round(avg), sd: Math.round(sd), cv: Math.round(100 * sd / avg) / 100, consistent: sd / avg < 0.8 };
  }

  function sizeImpact(beforeChars, afterChars) {
    var diff = (afterChars || 0) - (beforeChars || 0);
    return { beforeKB: Math.round((beforeChars || 0) / 1024), afterKB: Math.round((afterChars || 0) / 1024), diffKB: Math.round(diff / 1024), note: diff > 0 ? 'زاد' : (diff < 0 ? 'قل' : 'زي ما هو') };
  }

  function twoWeekPlan(section) {
    var path = learningPath(section, 40);
    if (!path.length) path = learningPath('', 40);
    var per = Math.max(1, Math.ceil(path.length / 14));
    var out = [];
    for (var i = 0; i < 14; i++) {
      var chunk = path.slice(i * per, (i + 1) * per);
      if (!chunk.length) break;
      out.push({ day: i + 1, count: chunk.length, first: chunk[0].title });
    }
    return out;
  }

  function heavyItems(limit) {
    var out = [];
    for (var i = 0; i < state.items.length; i++) {
      out.push({ id: state.items[i].id, title: state.items[i].title, chars: (state.items[i].body || '').length });
    }
    out.sort(function (a, b) { return b.chars - a.chars; });
    var total = out.reduce(function (a, b) { return a + b.chars; }, 0);
    return { items: out.slice(0, limit || 20), totalChars: total, totalKB: Math.round(total / 1024) };
  }

  function unknownNames(limit) {
    // كلمات بحرف كبير في نص عربي مش موجودة في فهرس الأعلام
    var known = state.tagNames || {};
    var out = [];
    for (var w in state.vocab) {
      if (w.length < 4 || known[w]) continue;
      if (state.vocab[w] > 3) continue;
      if (!/^(ابو|ابن|بنت|عبد)/.test(w)) continue;
      out.push({ word: w, count: state.vocab[w] });
    }
    return out.slice(0, limit || 40);
  }

  function titleConflicts(limit) {
    var out = [];
    for (var i = 0; i < state.items.length; i++) {
      var r = state.items[i];
      if (!r.title) continue;
      var m = r.title.match(/^(.*?)\s*\((.*?)\)/);
      if (m) {
        var base = normalize(m[1]);
        for (var j = 0; j < state.items.length; j++) {
          if (j === i) continue;
          var o = state.items[j];
          if (normalize(o.title) === base) { out.push({ a: r.title, b: o.title }); break; }
        }
      }
    }
    return out.slice(0, limit || 30);
  }

  function hadithGradeIssues(limit) {
    var GRADES = /(صحيح|حسن|ضعيف|موضوع|متفق عليه)/;
    var out = [];
    for (var i = 0; i < state.items.length; i++) {
      var r = state.items[i];
      if (r.type !== 'حديث') continue;
      var text = (r.source || '') + ' ' + (r.body || '');
      if (!GRADES.test(text)) out.push({ id: r.id, title: r.title, why: 'حديث بدون درجة' });
    }
    return out.slice(0, limit || 30);
  }

  function wordSpread(term, limit) {
    var s = stem(normalize(term));
    var bySec = {};
    var r = postRange(s);
    if (!r) return [];
    for (var p = r[0]; p < r[1]; p++) {
      var rec = state.items[state.flat[p * 2]];
      var sec = rec.section || 'بلا قسم';
      bySec[sec] = (bySec[sec] || 0) + 1;
    }
    var out = [];
    for (var k in bySec) out.push({ section: k, count: bySec[k] });
    out.sort(function (a, b) { return b.count - a.count; });
    return out.slice(0, limit || 20);
  }

  function suggestedSections(limit) {
    var untagged = {};
    for (var i = 0; i < state.items.length; i++) {
      var r = state.items[i];
      if (r.section && (r.tags || []).length) continue;
      var t = autoTags(r, 1)[0];
      if (!t) continue;
      untagged[t] = (untagged[t] || 0) + 1;
    }
    var out = [];
    for (var k in untagged) if (untagged[k] >= 3) out.push({ suggested: k, items: untagged[k] });
    out.sort(function (a, b) { return b.items - a.items; });
    return out.slice(0, limit || 15);
  }

  function whatChanged(oldItems, newItems) {
    var d = diffDatasets(oldItems, newItems);
    return {
      added: d.added, removed: d.removed, changed: d.changed,
      headline: 'الجديد: ' + d.added + ' · اتشال: ' + d.removed + ' · اتعدّل: ' + d.changed,
      sample: d.addedItems.slice(0, 5)
    };
  }
