  function search(query, opts) {
    opts = opts || {};
    var q = (typeof query === 'string') ? understand(query) : query;
    var t0 = nowMs();
    var results = [];
    if (!state.built) return { query: q, results: [], tookMs: 0, found: false, reason: 'الفهرس لسه ما اتبناش' };
    if (!q.terms.length && !q.quoted.length && !q.synonyms.length) {
      return { query: q, results: [], found: false, reason: 'اكتب كلمة أو سؤال' };
    }

    var cand = {}, i, j;
    function consider(term) {
      var post = state.postings[term];
      if (!post) return;
      for (var p = 0; p < post.length; p++) cand[post[p][0]] = 1;
    }
    for (i = 0; i < q.terms.length; i++) consider(q.terms[i]);
    for (i = 0; i < (q.synonyms || []).length; i++) consider(q.synonyms[i]);
    for (i = 0; i < q.quoted.length; i++) {
      var qt = tokens(q.quoted[i]);
      for (j = 0; j < qt.length; j++) consider(stem(qt[j]));
    }
    var corrections = [];
    if (!Object.keys(cand).length && !state.lite) {
      for (i = 0; i < q.terms.length; i++) {
        var fix = correctWord(q.terms[i]);
        if (fix) { corrections.push(q.terms[i] + ' -> ' + fix); consider(fix); }
      }
    }

    var typeWanted = opts.type || q.typeHint || '';
    var sectionWanted = opts.section || '';

    // مرحلة ١: ترتيب سريع بدون قرب الكلمات
    var scored = [];
    for (var dk in cand) {
      var di = parseInt(dk, 10);
      var rec0 = state.items[di];
      if (typeWanted && rec0.type !== typeWanted) continue;
      if (sectionWanted && normalize(rec0.section) !== normalize(sectionWanted)) continue;
      var s0 = scoreDoc(di, q, null);
      if (!s0.score) continue;
      scored.push({ idx: di, score: s0.score, matched: s0.matched, hits: s0.hits });
    }
    scored.sort(function (a, b) { return b.score - a.score; });
    var pool = scored.slice(0, 80);

    // مرحلة ٢: قرب الكلمات على أفضل ٨٠ بس (توفير وقت على جهاز ضعيف)
    if (q.terms.length > 1) {
      for (i = 0; i < pool.length; i++) {
        var px = proximityScore(pool[i].idx, q.terms, 40);
        if (px > 0) pool[i].score += px * 1.8;
      }
      pool.sort(function (a, b) { return b.score - a.score; });
    }

    // استبعاد بعلامة ناقص
    if (q.minus.length) {
      pool = pool.filter(function (x) {
        var nt = normalize(state.items[x.idx].title + ' ' + state.items[x.idx].body);
        for (var k = 0; k < q.minus.length; k++) if (nt.indexOf(q.minus[k]) >= 0) return false;
        return true;
      });
    }

    var max = state.lite ? Math.min(opts.limit || 10, 10) : (opts.limit || state.settings.maxResults);
    pool = pool.slice(0, max);
    var top = pool.length ? pool[0].score : 0;

    for (i = 0; i < pool.length; i++) {
      var rec = state.items[pool[i].idx];
      var passage = bestPassage(rec, q);
      results.push({
        id: rec.id, title: rec.title, section: rec.section, type: rec.type, source: rec.source,
        date: rec.date, score: Math.round(pool[i].score * 100) / 100,
        confidence: Math.round(confidence(pool[i], top, q) * 100) / 100,
        quote: passage.text, why: passage.why
      });
    }

    var conf = results.length ? results[0].confidence : 0;
    var found = results.length > 0 && conf >= state.settings.minConfidence;
    var out = {
      query: q, results: results, found: found, confidence: conf,
      tookMs: nowMs() - t0, corrections: corrections,
      reason: found ? '' : (results.length ? 'أقرب نتايج ضعيفة — مش دليل كافي' : 'مفيش أي مطابقة في المحتوى')
    };
    if (!found) {
      out.nearest = nearestWords(q);
      out.suggested = suggestQuestions(q);
      if (!out.nearest.length && !out.suggested.length) {
        out.suggested = results.slice(0, 3).map(function (x) { return x.title; });
      }
    }
    return out;
  }

