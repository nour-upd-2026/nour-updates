  /* ============================================ 33. بحث متقدم بفلاتر مركبة */
  function searchAdvanced(query, opts) {
    opts = opts || {};
    var r = search(query, { limit: opts.limit || 200 });
    var out = r.results.slice();

    function inTypes(x) { return !opts.types || !opts.types.length || opts.types.indexOf(x.type) >= 0; }
    function inSections(x) {
      if (!opts.sections || !opts.sections.length) return true;
      for (var i = 0; i < opts.sections.length; i++) if (normalize(x.section) === normalize(opts.sections[i])) return true;
      return false;
    }
    function inDates(x) {
      if (!opts.from && !opts.to) return true;
      var d = parseDate(x.date);
      if (!d) return false;
      var ord = d.cal === 'h' ? (hijriToGreg(d.y, d.m, d.d).y - 622) : d.y;
      if (opts.from && ord < opts.from) return false;
      if (opts.to && ord > opts.to) return false;
      return true;
    }
    function inLen(x) {
      var L = (x.quote || '').length;
      if (opts.minLen && L < opts.minLen) return false;
      if (opts.maxLen && L > opts.maxLen) return false;
      return true;
    }
    function inSource(x) { return opts.hasSource ? !!x.source : true; }

    out = out.filter(function (x) { return inTypes(x) && inSections(x) && inDates(x) && inLen(x) && inSource(x); });

    if (opts.sort === 'shortest') out.sort(function (a, b) { return (a.quote || '').length - (b.quote || '').length; });
    else if (opts.sort === 'newest') out.sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); });
    else if (opts.sort === 'oldest') out.sort(function (a, b) { return String(a.date).localeCompare(String(b.date)); });

    return { query: r.query, count: out.length, results: out.slice(0, opts.limit || 50), found: out.length > 0 };
  }

  /* ============================================ 34. بحث بقايمة */
  function searchList(lines, opts) {
    var out = [];
    for (var i = 0; i < (lines || []).length; i++) {
      var q = String(lines[i]).trim();
      if (!q) continue;
      var r = search(q, { limit: 1 });
      out.push({ q: q, found: r.found, top: r.results[0] ? r.results[0].title : '', confidence: r.confidence });
    }
    return out;
  }

  /* ============================================ 35. تصدير النتائج */
  function exportResults(results, format) {
    if (format === 'tsv') {
      var lines = ['العنوان\tالقسم\tالمصدر\tالاقتباس'];
      for (var i = 0; i < results.length; i++) {
        var x = results[i];
        lines.push([x.title, x.section, x.source, String(x.quote || '').replace(/\t/g, ' ')].join('\t'));
      }
      return lines.join('\n');
    }
    return JSON.stringify(results, null, 1);
  }

  /* ============================================ 36. إحصاءات قسم */
  function sectionStats(section) {
    var n = 0, chars = 0, withSrc = 0, types = {}, minLen = 1e9, maxLen = 0;
    for (var i = 0; i < state.items.length; i++) {
      var r = state.items[i];
      if (normalize(r.section) !== normalize(section)) continue;
      n++;
      chars += r.body.length;
      if (r.source) withSrc++;
      types[r.type || 'غير محدد'] = (types[r.type || 'غير محدد'] || 0) + 1;
      if (r.body.length < minLen) minLen = r.body.length;
      if (r.body.length > maxLen) maxLen = r.body.length;
    }
    return { section: section, items: n, avgChars: n ? Math.round(chars / n) : 0, withSource: withSrc, types: types, minLen: n ? minLen : 0, maxLen: maxLen };
  }

  /* ============================================ 37. كشف المقطوع والناقص */
  function brokenItems() {
    var out = [];
    for (var i = 0; i < state.items.length; i++) {
      var r = state.items[i], b = (r.body || '').trim();
      var why = [];
      if (b.length && b.length < 40) why.push('قصير جدًا');
      if (b && !/[.؟!۔]$/.test(b) && b.length > 120) why.push('مفيش نهاية جملة');
      if (b && /\.\.\.$/.test(b)) why.push('مقطوع بثلاث نقط');
      if (!b) why.push('فاضي');
      if (why.length) out.push({ id: r.id, title: r.title, len: b.length, why: why.join(' · ') });
    }
    return out.slice(0, 200);
  }

  /* ============================================ 38. كشف الحشو */
  function padding() {
    var out = [];
    for (var i = 0; i < state.items.length; i++) {
      var r = state.items[i], toks = tokens(r.body);
      if (toks.length < 12) continue;
      var freq = {}, max = 0, word = '';
      for (var j = 0; j < toks.length; j++) {
        freq[toks[j]] = (freq[toks[j]] || 0) + 1;
        if (freq[toks[j]] > max) { max = freq[toks[j]]; word = toks[j]; }
      }
      var ratio = max / toks.length;
      if (ratio > 0.18) out.push({ id: r.id, title: r.title, word: word, times: max, ratio: Math.round(ratio * 100) / 100 });
    }
    out.sort(function (a, b) { return b.ratio - a.ratio; });
    return out.slice(0, 100);
  }

  /* ============================================ 39. صيغ الكلمة المختلفة */
  function termVariants(limit) {
    var groups = {};
    for (var w in state.vocab) {
      var k = rootKey(stem(w));
      if (k.length < 3) continue;
      if (!groups[k]) groups[k] = [];
      groups[k].push(w);
    }
    var out = [];
    for (var g in groups) if (groups[g].length > 1) out.push({ root: g, forms: groups[g].slice(0, 8), count: groups[g].length });
    out.sort(function (a, b) { return b.count - a.count; });
    return out.slice(0, limit || 40);
  }

  /* ============================================ 40. إجابة السؤال في نصه */
  function answerInQuestion() {
    var out = [];
    for (var i = 0; i < state.items.length; i++) {
      var r = state.items[i];
      if (!r.title) continue;
      var nt = normalize(r.title), nb = normalize(r.body);
      // لو العنوان نفسه موجود حرفيًا في المتن في أول ٦٠ حرف
      if (nb.indexOf(nt) >= 0 && nt.length > 6) {
        out.push({ id: r.id, title: r.title, why: 'العنوان مكرر في نص الإجابة' });
      }
    }
    return out.slice(0, 100);
  }

  /* ============================================ 41. فرق نسختين (لتقرير التحديث) */
  function diffDatasets(oldList, newList) {
    var oldMap = {}, newMap = {}, i;
    for (i = 0; i < (oldList || []).length; i++) oldMap[oldList[i].id] = oldList[i];
    for (i = 0; i < (newList || []).length; i++) newMap[newList[i].id] = newList[i];
    var added = [], removed = [], changed = [];
    for (var id in newMap) {
      if (!oldMap[id]) added.push({ id: id, title: newMap[id].title });
      else if ((oldMap[id].body || '') !== (newMap[id].body || '')) {
        changed.push({ id: id, title: newMap[id].title, before: (oldMap[id].body || '').length, after: (newMap[id].body || '').length });
      }
    }
    for (var id2 in oldMap) if (!newMap[id2]) removed.push({ id: id2, title: oldMap[id2].title });
    return { added: added.length, removed: removed.length, changed: changed.length, addedItems: added.slice(0, 50), removedItems: removed.slice(0, 50), changedItems: changed.slice(0, 50) };
  }

  /* ============================================ 42. سلامة الفهرس */
  function indexChecksum() {
    var terms = Object.keys(state.postings).sort();
    var parts = [];
    for (var i = 0; i < terms.length; i++) parts.push(terms[i] + ':' + state.postings[terms[i]].length);
    var sum = hash32(parts.join('|'));
    var postingsTotal = 0;
    for (var t in state.postings) postingsTotal += state.postings[t].length;
    return { docs: state.items.length, terms: terms.length, postings: postingsTotal, checksum: sum.toString(16) };
  }

  /* ============================================ 43. تقرير جودة نصي */
  function qualityReport() {
    var q = quality(), cov = coverage(), dup = duplicates(0.7), miss = missingSource(), brk = brokenItems(), pad = padding();
    var L = [];
    L.push('# تقرير جودة محتوى نور الإيمان');
    L.push('');
    L.push('- العناصر: ' + state.items.length);
    L.push('- أقسام: ' + q.length);
    L.push('- تكرار عالي: ' + dup.length + ' زوج');
    L.push('- بلا مصدر: ' + miss.length);
    L.push('- مقطوع/ناقص: ' + brk.length);
    L.push('- حشو: ' + pad.length);
    L.push('');
    L.push('## أضعف ١٠ أقسام');
    for (var i = 0; i < Math.min(10, q.length); i++) L.push('- ' + q[i].section + ': ' + q[i].score + '/100 (' + q[i].items + ' عنصر)');
    L.push('');
    L.push('## أقل أقسام فيها مصدر');
    var cov2 = cov.slice(0, 10);
    for (var j = 0; j < cov2.length; j++) L.push('- ' + cov2[j].section + ': ' + cov2[j].pct + '% (' + cov2[j].withSource + '/' + cov2[j].items + ')');
    return L.join('\n');
  }
