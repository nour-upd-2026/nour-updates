  /* ============================================================ 9. الإجابة */
  // كل إجابة = نص حرفي من المحتوى + مصدره. مفيش توليد.
  function answer(query, opts) {
    var r = search(query, opts);
    if (!r.found) {
      return {
        found: false, text: 'غير مذكور في محتوى التطبيق.', results: r.results,
        nearest: r.nearest || [], suggested: r.suggested || [], confidence: r.confidence,
        why: r.reason, corrections: r.corrections || []
      };
    }
    var top = r.results[0];
    var item = state.items[state.byId[top.id]];
    return {
      found: true,
      text: top.quote,
      full: item.body,
      title: item.title,
      section: item.section,
      source: item.source,
      type: item.type,
      confidence: top.confidence,
      why: top.why,
      id: top.id,
      alternatives: r.results.slice(1, 6),
      corrections: r.corrections || []
    };
  }

  /* ================================================== 10. اقتراحات وإكمال */
  function suggest(prefix, limit) {
    var p = normalize(prefix);
    if (!p) return [];
    var out = [], i;
    for (var w in state.vocab) {
      if (w.indexOf(p) === 0) out.push([w, state.vocab[w]]);
    }
    // لو مفيش، جرّب الحروف الناقصة (bigram)
    if (!out.length && !state.lite && p.length >= 2) {
      var gs = ngrams(p, 2), pool = {};
      for (i = 0; i < gs.length; i++) {
        var cands = state.ngram[gs[i]] || [];
        for (var c = 0; c < cands.length; c++) pool[cands[c]] = 1;
      }
      for (var w2 in pool) if (w2.length > p.length && levenshtein(p, w2.slice(0, p.length), 1) <= 1) out.push([w2, state.vocab[w2]]);
    }
    out.sort(function (a, b) { return b[1] - a[1]; });
    return out.slice(0, limit || 8).map(function (x) { return x[0]; });
  }

  function suggestQuestions(q) {
    var out = [];
    var first = (q.terms[0] || '');
    if (!first) return out;
    var docIdxs = {};
    var post = state.postings[first];
    if (post) for (var i = 0; i < post.length && i < 60; i++) docIdxs[post[i][0]] = 1;
    for (var d in docIdxs) {
      var rec = state.items[d];
      if (rec && rec.title && out.length < 5) out.push('إيه ' + rec.title + '؟');
    }
    return uniq(out);
  }

  /* ================================================== 11. العناصر المشابهة */
  function docVector(idx) {
    var rec = state.items[idx];
    var toks = tokens(rec.title + ' ' + rec.body + ' ' + rec.section);
    var v = {};
    for (var i = 0; i < toks.length; i++) { var s = stem(toks[i]); v[s] = (v[s] || 0) + 1; }
    return v;
  }

  function related(id, limit) {
    var idx = state.byId[id];
    if (idx === undefined) return [];
    var v = docVector(idx);
    var cands = {};
    for (var t in v) {
      var post = state.postings[t];
      if (!post) continue;
      for (var p = 0; p < post.length; p++) if (post[p][0] !== idx) cands[post[p][0]] = 1;
    }
    var scored = [];
    for (var d in cands) {
      var w = docVector(parseInt(d, 10));
      var dot = 0, na = 0, nb = 0, k;
      for (k in v) { na += v[k] * v[k]; if (w[k]) dot += v[k] * w[k]; }
      for (k in w) nb += w[k] * w[k];
      var cos = dot / (Math.sqrt(na) * Math.sqrt(nb) || 1);
      scored.push({ id: state.items[d].id, title: state.items[d].title, score: Math.round(cos * 1000) / 1000 });
    }
    scored.sort(function (a, b) { return b.score - a.score; });
    return scored.slice(0, limit || 5);
  }

  /* ================================================== 12. الكيانات والملفات */
  function entityProfile(name) {
    var n = normalize(name);
    var hits = [];
    for (var i = 0; i < state.items.length; i++) {
      var rec = state.items[i];
      if (normalize(rec.title + ' ' + rec.body + ' ' + rec.section + ' ' + rec.tags.join(' ')).indexOf(n) >= 0) {
        hits.push({ id: rec.id, title: rec.title, section: rec.section, type: rec.type, date: rec.date });
      }
    }
    var bySection = {};
    for (var h = 0; h < hits.length; h++) bySection[hits[h].section] = (bySection[hits[h].section] || 0) + 1;
    return { name: name, count: hits.length, sections: bySection, items: hits.slice(0, 50) };
  }

  function entities(limit) {
    var out = [];
    for (var e in state.entities) out.push({ name: e, count: state.entities[e].length });
    out.sort(function (a, b) { return b.count - a.count; });
    return out.slice(0, limit || 40);
  }

  /* ================================================== 13. المقارنة */
  function compare(aId, bId) {
    var A = state.items[state.byId[aId]], B = state.items[state.byId[bId]];
    if (!A || !B) return null;
    var ta = uniq(tokens(A.body)), tb = uniq(tokens(B.body));
    var sa = {}, sb = {};
    ta.forEach(function (w) { sa[stem(w)] = 1; });
    tb.forEach(function (w) { sb[stem(w)] = 1; });
    var common = [], onlyA = [], onlyB = [];
    for (var k in sa) { if (sb[k]) common.push(k); else onlyA.push(k); }
    for (var k2 in sb) if (!sa[k2]) onlyB.push(k2);
    return {
      a: { id: A.id, title: A.title, source: A.source, len: A.body.length },
      b: { id: B.id, title: B.title, source: B.source, len: B.body.length },
      common: common.slice(0, 40), onlyA: onlyA.slice(0, 40), onlyB: onlyB.slice(0, 40),
      note: 'مقارنة كلمات فقط، بدون ترجيح'
    };
  }

  /* ================================================== 14. الخط الزمني */
  function parseDate(s) {
    if (!s) return null;
    var m = String(s).match(/(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (m) return { y: +m[1], m: +m[2], d: +m[3], cal: 'g' };
    m = String(s).match(/(\d{2,4})\s*هـ/);
    if (m) return { y: +m[1], m: 1, d: 1, cal: 'h' };
    return null;
  }

  function timeline(opts) {
    opts = opts || {};
    var out = [];
    for (var i = 0; i < state.items.length; i++) {
      var rec = state.items[i];
      var d = parseDate(rec.date);
      if (!d) continue;
      var ord = d.cal === 'h' ? (hijriToGreg(d.y, d.m, d.d).y - 622) : d.y;
      out.push({ id: rec.id, title: rec.title, date: rec.date, order: ord, section: rec.section });
    }
    out.sort(function (a, b) { return a.order - b.order; });
    return out;
  }

  /* ================================================== 15. خريطة العلاقات */
  function graph(name, depth) {
    var n = normalize(name);
    var nodes = {}, edges = [];
    for (var i = 0; i < state.items.length; i++) {
      var rec = state.items[i];
      var text = normalize(rec.title + ' ' + rec.body);
      if (text.indexOf(n) < 0) continue;
      for (var e in state.entities) {
        if (normalize(e) === n) continue;
        if (text.indexOf(normalize(e)) >= 0) {
          nodes[e] = (nodes[e] || 0) + 1;
          edges.push([name, e, rec.id]);
        }
      }
      if (edges.length > 200) break;
    }
    var arr = [];
    for (var k in nodes) arr.push({ name: k, weight: nodes[k] });
    arr.sort(function (a, b) { return b.weight - a.weight; });
    return { center: name, neighbours: arr.slice(0, depth || 12), edges: edges.slice(0, 60) };
  }

  /* ================================================== 16. التلخيص الاستخراجي */
  function summarize(target, nLines) {
    var rec = typeof target === 'string' ? state.items[state.byId[target]] : target;
    if (!rec) return { lines: [], note: '' };
    var sents = splitSentences(rec.body);
    if (sents.length <= (nLines || 5)) return { lines: sents, note: 'النص كله قصير — معروض كامل' };
    var freq = {};
    var toks = tokens(rec.body);
    for (var i = 0; i < toks.length; i++) { var s = stem(toks[i]); freq[s] = (freq[s] || 0) + 1; }
    var scored = sents.map(function (sen, idx) {
      var ts = tokens(sen), sc = 0;
      for (var j = 0; j < ts.length; j++) sc += freq[stem(ts[j])] || 0;
      return { idx: idx, sen: sen, score: ts.length ? sc / Math.sqrt(ts.length) : 0 };
    });
    scored.sort(function (a, b) { return b.score - a.score; });
    var pick = scored.slice(0, nLines || 5).sort(function (a, b) { return a.idx - b.idx; });
    return { lines: pick.map(function (x) { return x.sen; }), note: 'جمل حرفية من النص، مش صياغة جديدة' };
  }

  /* ================================================== 17. توليد الأسئلة */
  function pickWords(rec, minLen) {
    var ts = tokens(rec.body);
    var seen = {}, out = [];
    for (var i = 0; i < ts.length; i++) {
      var w = ts[i];
      if (w.length < (minLen || 4) || seen[w]) continue;
      seen[w] = 1; out.push(w);
    }
    return out;
  }

  function distractors(rec, word, n) {
    var pool = [], seen = {};
    for (var i = 0; i < state.items.length; i++) {
      var r = state.items[i];
      if (r.section !== rec.section) continue;
      var ws = pickWords(r, word.length - 1);
      for (var j = 0; j < ws.length; j++) {
        if (ws[j] === word || seen[ws[j]]) continue;
        if (levenshtein(ws[j], word, 1) <= 1) continue; // مانع التشتيت شبه المطابق
        seen[ws[j]] = 1; pool.push(ws[j]);
      }
      if (pool.length > (n || 3) * 8) break;
    }
    return pool.slice(0, n || 3);
  }

  function makeQuestion(id, kind, rnd) {
    var rec = state.items[state.byId[id]];
    if (!rec) return null;
    var words = pickWords(rec, 5);
    if (!words.length) return null;
    var pick = words[Math.floor((rnd || Math.random)() * words.length)];
    var sents = splitSentences(rec.body);
    var sent = sents[0] || rec.body;

    if (kind === 'tf') {
      var other = distractors(rec, pick, 1)[0];
      var truth = !!(rnd || Math.random)() > 0.5;
      var statement = sent;
      if (!truth && other) statement = sent.replace(new RegExp('\\b' + pick + '\\b'), other);
      if (!truth && statement === sent) return makeQuestion(id, 'fill', rnd);
      return {
        kind: 'tf', id: rec.id, q: 'صح ولا غلط: «' + statement + '»',
        answer: truth ? 'صح' : 'غلط',
        options: ['صح', 'غلط'],
        explain: 'النص في المحتوى: «' + sent + '»' + (rec.source ? ' — ' + rec.source : '')
      };
    }
    if (kind === 'fill') {
      var blanked = sent.replace(new RegExp('\\b' + pick + '\\b'), '______');
      var opts = [pick].concat(distractors(rec, pick, 3));
      return {
        kind: 'fill', id: rec.id, q: blanked, answer: pick, options: shuffle(opts, rnd),
        explain: 'من ' + (rec.source || rec.title)
      };
    }
    // mcq: مين/إيه اللي العنوان بتاعه كذا — الإجابة من العناوين، المشتتات من نفس القسم
    var titles = [];
    for (var i = 0; i < state.items.length && titles.length < 30; i++) {
      var r = state.items[i];
      if (r.section === rec.section && r.title && r.id !== rec.id) titles.push(r.title);
    }
    if (!titles.length) return makeQuestion(id, 'fill', rnd);
    var opts2 = [rec.title].concat(shuffle(titles, rnd).slice(0, 3));
    return {
      kind: 'mcq', id: rec.id,
      q: 'مين أو إيه اللي: ' + (rec.body ? rec.body.slice(0, 70).replace(/\s+\S*$/, '') : rec.title) + '…؟',
      answer: rec.title, options: shuffle(opts2, rnd),
      explain: 'المصدر: ' + (rec.source || rec.section || rec.title)
    };
  }

  function shuffle(a, rnd) {
    var r = rnd || Math.random;
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }

  function checkAnswer(q, given) {
    if (q.kind === 'mcq') {
      return { correct: normalize(given) === normalize(q.answer), expected: q.answer };
    }
    if (q.kind === 'tf') {
      return { correct: normalize(given) === normalize(q.answer), expected: q.answer };
    }
    var a = normalize(given), b = normalize(q.answer);
    if (!a) return { correct: false, expected: q.answer };
    var d = levenshtein(a, b, 3);
    return {
      correct: a === b || (d <= 1 && b.length > 4),
      expected: q.answer,
      distance: d,
      mark: diffMark(q.answer, given)
    };
  }

  // تسميع كتابي: يحدد موضع كل خطأ
  function diffMark(expected, given) {
    var e = expected.split(' '), g = normalize(given).split(' ');
    var out = [];
    for (var i = 0; i < e.length; i++) {
      var ok = g[i] && normalize(e[i]) === g[i];
      out.push({ word: e[i], ok: !!ok });
    }
    return out;
  }

  /* ================================================== 18. المراجعة المتباعدة */
  var SRS_KEY = 'noor_ai_srs';
  function srsLoad(store) {
    try { return JSON.parse((store || (typeof localStorage !== 'undefined' ? localStorage : {})).getItem(SRS_KEY) || '{}'); }
    catch (e) { return {}; }
  }
  function srsSave(store, data) {
    try { (store || localStorage).setItem(SRS_KEY, JSON.stringify(data)); } catch (e) {}
  }
  // SM-2 مبسط: grade 0 غلط، 1 صعب، 2 تمام، 3 سهل
  function srsGrade(card, grade, today) {
    var c = card || { reps: 0, ease: 2.5, interval: 0, due: today || 0 };
    var g = Math.max(0, Math.min(3, grade));
    if (g === 0) { c.reps = 0; c.interval = 1; c.ease = Math.max(1.3, c.ease - 0.2); }
    else {
      c.reps = (c.reps || 0) + 1;
      if (c.reps === 1) c.interval = 1;
      else if (c.reps === 2) c.interval = 3;
      else c.interval = Math.round(c.interval * (g === 3 ? c.ease + 0.15 : g === 1 ? Math.max(1.2, c.ease - 0.35) : c.ease));
      c.ease = Math.max(1.3, Math.min(2.9, c.ease + (g === 3 ? 0.1 : g === 1 ? -0.15 : 0)));
    }
    c.due = (today || 0) + c.interval;
    return c;
  }

  /* ================================================== 19. الإحصاء والتقارير */
  function stats() {
    var bySection = {}, byType = {};
    for (var i = 0; i < state.items.length; i++) {
      var r = state.items[i];
      bySection[r.section || 'بلا قسم'] = (bySection[r.section || 'بلا قسم'] || 0) + 1;
      byType[r.type || 'غير محدد'] = (byType[r.type || 'غير محدد'] || 0) + 1;
    }
    return { items: state.items.length, bySection: bySection, byType: byType, built: state.built };
  }

  // كشف التكرار: بصمات 5-كلمات (MinHash مبسط)
  function duplicates(threshold) {
    var sigs = [], i;
    for (i = 0; i < state.items.length; i++) {
      var toks = tokens(state.items[i].body);
      var sh = {};
      for (var j = 0; j + 5 <= toks.length; j++) sh[hash32(toks.slice(j, j + 5).join(' '))] = 1;
      sigs.push(Object.keys(sh));
    }
    var pairs = [], th = threshold || 0.6;
    for (i = 0; i < sigs.length; i++) {
      if (!sigs[i].length) continue;
      for (var k = i + 1; k < sigs.length && k < i + 400; k++) {
        if (!sigs[k].length) continue;
        var a = {}, common = 0;
        for (var x = 0; x < sigs[i].length; x++) a[sigs[i][x]] = 1;
        for (var y = 0; y < sigs[k].length; y++) if (a[sigs[k][y]]) common++;
        var jac = common / (sigs[i].length + sigs[k].length - common);
        if (jac >= th) pairs.push({ a: state.items[i].id, b: state.items[k].id, similarity: Math.round(jac * 100) / 100 });
      }
    }
    return pairs.slice(0, 100);
  }

  function missingSource() {
    var out = [];
    for (var i = 0; i < state.items.length; i++) {
      var r = state.items[i];
      if (!r.source && (r.type === 'ايه' || r.type === 'حديث' || r.type === 'قصه')) {
        out.push({ id: r.id, title: r.title, type: r.type });
      }
    }
    return out.slice(0, 200);
  }

  function numberConflicts() {
    var byTopic = {};
    for (var i = 0; i < state.items.length; i++) {
      var r = state.items[i];
      var nums = (r.body.match(/[0-9٠-٩]+/g) || []);
      if (!nums.length) continue;
      var key = normalize(r.title).split(' ').slice(0, 3).join(' ');
      if (!byTopic[key]) byTopic[key] = [];
      byTopic[key].push({ id: r.id, nums: uniq(nums.map(normalize)) });
    }
    var out = [];
    for (var k in byTopic) {
      var g = byTopic[k];
      if (g.length < 2) continue;
      var sig = g.map(function (x) { return x.nums.join(','); });
      if (uniq(sig).length > 1) out.push({ topic: k, items: g });
    }
    return out.slice(0, 50);
  }

  function coverage() {
    var out = [];
    for (var e in state.entities) {
      var idxs = state.entities[e];
      var withSource = 0;
      for (var i = 0; i < idxs.length; i++) if (state.items[idxs[i]].source) withSource++;
      out.push({ section: e, items: idxs.length, withSource: withSource, pct: Math.round(100 * withSource / idxs.length) });
    }
    out.sort(function (a, b) { return a.items - b.items; });
    return out;
  }

  // جودة القسم من 100: مصدر + طول معقول + مش تكرار
  function quality() {
    var bySec = {};
    for (var i = 0; i < state.items.length; i++) {
      var r = state.items[i], s = r.section || 'بلا قسم';
      if (!bySec[s]) bySec[s] = { n: 0, src: 0, short: 0, long: 0 };
      bySec[s].n++;
      if (r.source) bySec[s].src++;
      if (r.body.length < 40) bySec[s].short++;
      if (r.body.length > 1200) bySec[s].long++;
    }
    var out = [];
    for (var k in bySec) {
      var v = bySec[k];
      var score = 100 * (0.5 * (v.src / v.n) + 0.35 * (1 - v.short / v.n) + 0.15 * (1 - v.long / v.n));
      out.push({ section: k, items: v.n, score: Math.round(score) });
    }
    out.sort(function (a, b) { return a.score - b.score; });
    return out;
  }

  /* ================================================== 20. الاقتباس */
  function quoteCheck(text) {
    var toks = tokens(text);
    if (!toks.length) return { found: false, coverage: 0 };
    var cand = {};
    for (var i = 0; i < toks.length; i++) {
      var post = state.postings[stem(toks[i])];
      if (!post) continue;
      for (var p = 0; p < post.length && p < 300; p++) cand[post[p][0]] = (cand[post[p][0]] || 0) + 1;
    }
    var best = null, bestCov = 0;
    for (var d in cand) {
      var rec = state.items[d];
      var nt = normalize(rec.body);
      var hit = 0;
      for (var j = 0; j < toks.length; j++) if (nt.indexOf(stem(toks[j])) >= 0) hit++;
      var cov = hit / toks.length;
      if (cov > bestCov) { bestCov = cov; best = rec; }
    }
    return {
      found: bestCov >= 0.7,
      coverage: Math.round(bestCov * 100) / 100,
      item: best ? { id: best.id, title: best.title, source: best.source } : null
    };
  }

  /* ================================================== 21. حدود المعرفة */
  function boundaries() {
    var s = stats();
    return {
      can: ['بحث ومطابقة حرفية في محتوى التطبيق', 'اقتباس بمصدر', 'أسئلة من النص نفسه',
        'مراجعة متباعدة', 'مقارنة وتلخيص استخراجي', 'تقويم هجري وميلادي'],
      cannot: ['يولّد كلام في الدين', 'يفتي أو يحكم شرعًا', 'يفسّر أحلام', 'يترجم أو يشرح شرحًا حرًا',
        'يقرا صور أو خط', 'يشوف فيديو أو صوت غير محوّل لنص'],
      note: 'لو السؤال مش موجود في المحتوى، الرد: «غير مذكور» — ومش تخمين.',
      counts: s
    };
  }

  function setLite(on) { state.lite = !!on; if (state.built) buildIndex(); return state.lite; }
  function setOption(k, v) { state.settings[k] = v; }

  function hijri(dateStr) {
    var d = dateStr ? new Date(dateStr) : new Date();
    if (isNaN(d.getTime())) return null;
    return gregToHijri(d.getFullYear(), d.getMonth() + 1, d.getDate());
  }
