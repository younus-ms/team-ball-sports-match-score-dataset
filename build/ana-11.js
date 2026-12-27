/* ==========================================================================
   Section 12 — compound questions that join several parts of the data
   ========================================================================== */
sec('cross', 'أسئلة مركّبة تجمع أكثر من جزء', 'Compound questions that join several parts');

var DEFUNCT = ['Soviet Union', 'Czechoslovakia', 'SFR Yugoslavia', 'Yugoslavia', 'FR Yugoslavia',
  'Serbia and Montenegro', 'East Germany', 'West Germany', 'Zaire', 'Dutch East Indies',
  'Western Samoa', 'CIS', 'Unified Team', 'ROC', 'East Africa'];

ana({ sec: 'cross',
  t: T('أي دولة بتلعب أكتر رياضة؟ أستراليا أولاً بـ11 رياضة', 'Which country plays the most sports? Australia first with 11'),
  s: T('ترتيب الدول بعدد الرياضات التي تظهر فيها، ومجموع مبارياتها وانتصاراتها عبر كل الرياضات.',
    'Countries ranked by the number of sports they appear in, with their total matches and wins across all sports.'),
  ex: { w: T('بيعد الرياضات المختلفة لكل دولة، ويجمع مبارياتها وانتصاراتها كأعداد فقط.',
      'It counts the distinct sports for each country and adds its matches and wins as plain counts.'),
    a: T('زي ما تقول إن لاعب شارك في 11 مسابقة مختلفة: الرقم بيقيس الانتشار لا المستوى.',
      'Like saying a competitor entered eleven different events: the number measures range, not level.'),
    s: T('أسماء الدول بعد التصحيح، في الملفات الاثني عشر، بلا أي دمج بين الدول التاريخية والحالية.',
      'Corrected country names across the twelve files, with no merging of historical and present-day states.'),
    y: T('الانتشار الرياضي بيفسر جزءاً من حجم السجل، وبيبيّن إن الدول الصغيرة في رياضة واحدة قد تكون حاضرة في غيرها.',
      'Sporting range explains part of a record’s size and shows that a country small in one sport may be present in others.') },
  run: function () {
    var per = {};
    SP.forEach(function (s, i) {
      var r = recOf(i);
      Object.keys(r).forEach(function (k) {
        var ti = +k;
        if (DEFUNCT.indexOf(TEAMS[ti]) >= 0) return;
        var e = per[ti] || (per[ti] = { n: 0, p: 0, w: 0, sports: [] });
        e.n++; e.p += r[k].p; e.w += r[k].w; e.sports.push(SP[i].id);
      });
    });
    var rows = Object.keys(per).map(function (k) { return { ti: +k, n: per[k].n, p: per[k].p, w: per[k].w }; })
      .sort(function (a, b) { return b.n - a.n || b.p - a.p; });
    var top = rows[0], tenPlus = rows.filter(function (r) { return r.n >= 10; });
    return fig([
      F(t('أكثر دولة انتشاراً', 'Widest country'), esc(TEAMS[top.ti]), top.n + ' ' + t('رياضة', 'sports'), ''),
      F(t('دول في 10 رياضات أو أكثر', 'Countries in 10+ sports'), tenPlus.length, t('دولة', 'countries'), ''),
      F(t('دول في رياضة واحدة', 'Countries in one sport'), rows.filter(function (r) { return r.n === 1; }).length, t('دولة', 'countries'), ''),
      F(t('أكثرها مباريات', 'Most matches'), esc(TEAMS[rows.slice().sort(function (a, b) { return b.p - a.p; })[0].ti]), fmt(rows.slice().sort(function (a, b) { return b.p - a.p; })[0].p) + ' ' + t('مباراة', 'matches'), '')
    ]) + table([t('الدولة', 'Country'), t('رياضات', 'Sports'), t('مباريات', 'Matches'), t('انتصارات', 'Wins'), t('نسبة الفوز', 'Win share')],
      rows.slice(0, 15).map(function (r) {
        return [esc(TEAMS[r.ti]), fmt(r.n), fmt(r.p), fmt(r.w), pct(share(r.w, r.p))];
      })) +
      formula('sports per country = count of distinct sports where the name appears\nmatches and wins are plain counts; no win share is pooled across sports') +
      assume(T('المباريات والانتصارات تُجمع كأعداد فقط، لأن جمع النقاط بين رياضات مختلفة لا معنى له.',
        'Matches and wins are added as plain counts only, because adding scores across sports is meaningless.')) +
      concl(T('أستراليا بتظهر في ' + top.n + ' رياضة، و' + tenPlus.length + ' دولة في 10 أو أكثر، و' + rows.filter(function (r) { return r.n === 1; }).length +
        ' دولة في رياضة واحدة فقط. الانتشار مش علاقة طردية بعدد المباريات: بعض الدول تلعب رياضة واحدة بمباريات أكثر من دول تلعب عشراً.',
        'Australia appears in ' + top.n + ' sports, ' + tenPlus.length + ' countries appear in ten or more, and ' + rows.filter(function (r) { return r.n === 1; }).length +
        ' appear in only one. Range is not proportional to matches: some single-sport countries play more matches than some ten-sport ones.'));
  } });

ana({ sec: 'cross',
  t: T('الكيانات التي لم تعد موجودة: 937 مباراة من 6,115', 'Entities that no longer exist: 937 of 6,115 matches'),
  s: T('مباريات الكيانات التاريخية (الاتحاد السوفيتي، تشيكوسلوفاكيا، يوغوسلافيا، ألمانيا الشرقية والغربية وغيرها) ونصيبها من البيانات، عقد بعقد.',
    'Matches of historical entities (Soviet Union, Czechoslovakia, Yugoslavia, East and West Germany and others), their share of the data, and how it moves by decade.'),
  ex: { w: T('بيحدد قائمة الكيانات التي انتهت، ويعد مبارياتها في كل عقد.',
      'It takes a list of entities that ended and counts their matches in each decade.'),
    a: T('زي ما تحسب نصيب شركات اندمجت أو اختفت من إجمالي السوق عبر السنين.',
      'Like computing the share of merged or vanished companies in a market over the years.'),
    s: T('قائمة الكيانات مثبتة بالاسم في المصدر، ومبارياتها من الصفوف، بلا دمج مع الدول الحالية.',
      'The list of entities is fixed by name in the source, and their matches come from the rows, with no merging into present-day states.'),
    y: T('نصيبهم الكبير معناه أن أي ترتيب تاريخي لازم يفصل بين ما كان وما هو موجود، وإلا صار الترتيب مضللاً.',
      'Their large share means any all-time ranking must separate what existed from what exists, or the ranking misleads.') },
  run: function () {
    var n = 0, dec = {}, rows = [];
    M.forEach(function (m) {
      var d1 = TEAMS[m[2]], d2 = TEAMS[m[3]];
      if (DEFUNCT.indexOf(d1) < 0 && DEFUNCT.indexOf(d2) < 0) return;
      n++;
      var d = decadeOf(m[1]);
      dec[d] = (dec[d] || 0) + 1;
    });
    var keys = Object.keys(dec).map(Number).sort(function (a, b) { return a - b; });
    var pts = keys.map(function (k) { return [k, dec[k]]; });
    DEFUNCT.forEach(function (nm) {
      var ti = TEAMS.indexOf(nm);
      if (ti < 0) return;
      var c = M.filter(function (m) { return m[2] === ti || m[3] === ti; }).length;
      if (c) rows.push([esc(nm), fmt(c), pct(share(c, n))]);
    });
    rows.sort(function (a, b) { return parseFloat(String(b[1]).replace(/,/g, '')) - parseFloat(String(a[1]).replace(/,/g, '')); });
    var peak = pts.slice().sort(function (a, b) { return b[1] - a[1]; })[0];
    return fig([
      F(t('مبارياتهم', 'Their matches'), fmt(n), t('من ' + fmt(M.length), 'of ' + fmt(M.length)), ''),
      F(t('نصيبهم', 'Their share'), pct(share(n, M.length)), t('', ''), ''),
      F(t('أعلى عقد', 'Peak decade'), iso(String(peak[0])) + 's', fmt(peak[1]) + ' ' + t('مباراة', 'matches'), ''),
      F(t('عدد الكيانات', 'Entities'), rows.length, t('كيان', 'entities'), 'as published')
    ]) + barChart({ items: pts.map(function (p) { return { label: iso(p[0] + 's'), value: p[1], color: '#9a5b12' }; }),
      fmtV: function (v) { return fmt(v, 0); }, lw: 90 }) +
      table([t('الكيان', 'Entity'), t('مباريات', 'Matches'), t('من نصيبهم', 'Share of theirs')], rows) +
      formula('their matches = rows where either side is a historical entity\n  = ' + n + ' / ' + M.length + ' = ' + pct(share(n, M.length))) +
      assume(T('القائمة محصورة في الأسماء التي يعرفها المصدر ككيانات منتهية، وليست حكماً سياسياً على أي دولة.',
        'The list is limited to names the source presents as ended entities and is not a political judgement about any state.')) +
      concl(T('الكيانات المنتهية تلعب ' + fmt(n) + ' مباراة (' + pct(share(n, M.length)) + ' من البيانات)، وأعلى عقد لها هو ' + iso(String(peak[0])) +
        's. أي ترتيب تاريخي بلا فصل هذه المباريات بيقارن فرقاً لم تعد موجودة بفرق تلعب اليوم.',
        'Ended entities account for ' + fmt(n) + ' matches (' + pct(share(n, M.length)) + ' of the data), peaking in the ' + iso(String(peak[0])) +
        's. An all-time ranking that does not separate these matches compares sides that no longer exist with sides playing today.'));
  } });

ana({ sec: 'cross',
  t: T('ترتيب مصر في كل رياضة بين الفرق التي لعبت 10 مباريات أو أكثر', 'Egypt’s rank in each sport among teams with ten matches or more'),
  s: T('نسبة فوز مصر في كل رياضة، وموقعها بين الفرق المؤهلة للمقارنة (10 مباريات على الأقل).',
    'Egypt’s win share in each sport and its position among the teams that qualify for comparison (at least ten matches).'),
  ex: { w: T('بيرتب فرق كل رياضة بنسبة الفوز، ويحدد مكان مصر بينهم.',
      'It ranks each sport’s teams by win share and locates Egypt among them.'),
    a: T('زي ما تحدد ترتيب فريق في جدول الدوري مش بس عدد نقاطه.',
      'Like reading a club’s league position rather than only its points.'),
    s: T('سجل مصر في كل رياضة من صفوفها، والمقارنة مع الفرق التي لعبت 10 مباريات على الأقل.',
      'Egypt’s record in each sport from its rows, compared with teams that played at least ten matches.'),
    y: T('الرقم المطلق مش كفاية: 36.8% في كرة اليد تعني شيئاً مختلفاً عن 36.8% في رياضة أخرى حسب توزيع الفرق.',
      'A bare figure is not enough: 36.8% in handball means something different from 36.8% elsewhere, depending on the field.') },
  run: function () {
    var eg = TEAMS.indexOf('Egypt'), rows = [], best = null;
    SP.forEach(function (s, i) {
      var r = recOf(i);
      if (!(eg in r)) return;
      var x = r[eg];
      var q = Object.keys(r).map(function (k) { return { ti: +k, sh: r[k].w / r[k].p, p: r[k].p }; })
        .filter(function (o) { return o.p >= 10; })
        .sort(function (a, b) { return b.sh - a.sh; });
      var rank = 0;
      for (var k = 0; k < q.length; k++) if (q[k].ti === eg) { rank = k + 1; break; }
      var pos = q.length ? 1 - (rank - 1) / q.length : null;
      if (best === null || pos > best.pos) best = { si: i, pos: pos, rank: rank, n: q.length };
      rows.push([spName(i), fmt(x.p), pct(x.w / x.p), rank ? rank + ' / ' + q.length : '—', pos == null ? '—' : pct(pos)]);
    });
    return fig([
      F(t('أفضل موقع نسبي', 'Best relative position'), spName(best.si), best.rank + ' / ' + best.n, ''),
      F(t('رياضات تظهر فيها مصر', 'Sports Egypt appears in'), rows.length, t('من 12', 'of 12'), ''),
      F(t('مباريات مصر', 'Egypt’s matches'), fmt(rows.reduce(function (a, r) { return a + parseFloat(String(r[1]).replace(/,/g, '')); }, 0)), t('مباراة', 'matches'), ''),
      F(t('مصر في رياضة واحدة بـ10+ مباريات', 'Egypt with 10+ in one sport'), rows.filter(function (r) { return r[3] !== '—'; }).length, t('رياضة', 'sports'), '')
    ]) + table([t('الرياضة', 'Sport'), t('مباريات', 'Matches'), t('نسبة الفوز', 'Win share'), t('الترتيب', 'Rank'), t('المئين', 'Percentile')], rows) +
      formula('rank = position when teams are sorted by win share descending, among teams with ≥10 matches\npercentile = 1 − (rank − 1) / number of ranked teams') +
      assume(T('الترتيب بين الفرق التي لعبت 10 مباريات على الأقل، لأن نسبة فوز من مباراتين أو ثلاث لا تعني شيئاً.',
        'The rank is among teams with at least ten matches, because a win share over two or three matches means nothing.')) +
      concl(T('مصر تظهر في ' + rows.length + ' رياضات، وأفضل موقع نسبي لها في ' + spName(best.si) + ' (' + best.rank + ' من ' + best.n +
        '). المقارنة بين رياضاتها لا تُجمع في رقم واحد، لأن كل رياضة فيها عدد فرق وعدد مباريات مختلف.',
        'Egypt appears in ' + rows.length + ' sports, with its best relative position in ' + spName(best.si) + ' (' + best.rank + ' of ' + best.n +
        '). Its sports cannot be pooled into one figure, because each has a different field and match count.'));
  } });

ana({ sec: 'cross',
  t: T('مصر مقابل الوسيط: بُعدها عن الفريق الأوسط في كل رياضة', 'Egypt against the median: its distance from the middle team in each sport'),
  s: T('نسبة فوز مصر مطروحاً منها وسيط نسب الفوز في نفس الرياضة، بالنقاط المئوية.',
    'Egypt’s win share minus the median win share in the same sport, in percentage points.'),
  ex: { w: T('بيقارن نسبة مصر بوسيط الفرق في رياضتها، لا بأفضل فريق ولا بأسوأها.',
      'It compares Egypt with the middle team of its sport rather than the best or the worst.'),
    a: T('زي ما تقارن درجة طالب بمتوسط الفصل بدل ما تقارنها بالأول على الدفعة.',
      'Like comparing a pupil with the class average rather than with the top of the year.'),
    s: T('سجل مصر ووسيط نسب الفوز لفرق الرياضة التي لعبت 10 مباريات على الأقل.',
      'Egypt’s record and the median win share of teams with at least ten matches.'),
    y: T('الفرق عن الوسيط بيقول إذا كانت مصر فوق النص ولا تحته، بلا تأثر بعدد الفرق ولا بشكل التوزيع.',
      'The gap from the median says whether Egypt sits above or below the middle, without being distorted by team counts or the shape of the distribution.') },
  run: function () {
    var eg = TEAMS.indexOf('Egypt'), rows = [], above = 0;
    SP.forEach(function (s, i) {
      var r = recOf(i);
      if (!(eg in r)) return;
      var vals = Object.keys(r).filter(function (k) { return r[k].p >= 10; }).map(function (k) { return r[k].w / r[k].p; });
      var med = median(vals), sh = r[eg].w / r[eg].p;
      if (sh > med) above++;
      rows.push([spName(i), pct(sh), pct(med), sgn((sh - med) * 100, 1), r[eg].p]);
    });
    return fig([
      F(t('رياضات فوق الوسيط', 'Sports above the median'), above, t('من ' + rows.length, 'of ' + rows.length), ''),
      F(t('أكبر فرق موجب', 'Largest positive gap'), rows.slice().sort(function (a, b) { return parseFloat(b[3]) - parseFloat(a[3]); })[0][0], rows.slice().sort(function (a, b) { return parseFloat(b[3]) - parseFloat(a[3]); })[0][3], ''),
      F(t('أكبر فرق سالب', 'Largest negative gap'), rows.slice().sort(function (a, b) { return parseFloat(a[3]) - parseFloat(b[3]); })[0][0], rows.slice().sort(function (a, b) { return parseFloat(a[3]) - parseFloat(b[3]); })[0][3], ''),
      F(t('وسيط الفروق', 'Median gap'), sgn(median(rows.map(function (r) { return parseFloat(r[3]); })), 1), t('نقطة مئوية', 'points'), '')
    ]) + table([t('الرياضة', 'Sport'), t('مصر', 'Egypt'), t('الوسيط', 'Median'), t('الفرق', 'Gap'), t('مباريات مصر', 'Egypt matches')], rows) +
      formula('gap = Egypt win share − median win share of teams with ≥10 matches\npositive = Egypt above the middle team') +
      assume(T('الوسيط مقياس أفضل من المتوسط هنا لأن التوزيع فيه فرق قوية جداً وضعيفة جداً.',
        'The median is a better measure than the mean here because the distribution holds very strong and very weak sides.')) +
      concl(T('مصر فوق الوسيط في ' + above + ' رياضة من ' + rows.length + '. الفرق الأكبر ' + rows.slice().sort(function (a, b) { return parseFloat(b[3]) - parseFloat(a[3]); })[0][3] +
        '، والفرق الأصغر ' + rows.slice().sort(function (a, b) { return parseFloat(a[3]) - parseFloat(b[3]); })[0][3] +
        '. يعني مستوى مصر مش واحد عبر الرياضات، والمقارنة بينها لازم تكون رياضة برياضة.',
        'Egypt sits above the median in ' + above + ' of ' + rows.length + ' sports. Its largest gap is ' + rows.slice().sort(function (a, b) { return parseFloat(b[3]) - parseFloat(a[3]); })[0][3] +
        ' and its smallest ' + rows.slice().sort(function (a, b) { return parseFloat(a[3]) - parseFloat(b[3]); })[0][3] +
        ', so its level is not one thing across sports and must be read sport by sport.'));
  } });

ana({ sec: 'cross',
  t: T('شبكة المواجهات: 3,016 ثنائياً، و243 تقابلوا 5 مرات أو أكثر', 'The fixture network: 3,016 pairs, 243 of them meeting five times or more'),
  s: T('عدد الثنائيات المختلفة في كل رياضة، وكم منها تقابل 5 مرات أو أكثر، و10 مرات أو أكثر.',
    'The number of distinct pairings in each sport, and how many met five times or more and ten times or more.'),
  ex: { w: T('بيعتبر كل زوج فرق ثنائياً واحداً ويعد مرات تقابله.',
      'It treats each pair of teams as one fixture and counts their meetings.'),
    a: T('زي ما تحسب كام مرة تقابل فريقين في تاريخ البطولة.',
      'Like counting how many times two clubs have met in a competition’s history.'),
    s: T('كل صف هو مواجهة واحدة بين فريقين، والثنائي يُطبَّع بترتيب الأسماء حتى لا يُحسب مرتين.',
      'Every row is one meeting of two teams, and the pair is normalised by name order so it is not counted twice.'),
    y: T('التركّز في الثنائيات معناه أن البطولات بترجع لنفس المواجهات، وده بيقلل تنوع الخصوم.',
      'Concentration in pairings means competitions return to the same fixtures, which reduces the variety of opponents.') },
  run: function () {
    var pairs = {}, perSport = {};
    M.forEach(function (m) {
      var a = Math.min(m[2], m[3]), b = Math.max(m[2], m[3]);
      var k = m[0] + '|' + a + '|' + b;
      pairs[k] = (pairs[k] || 0) + 1;
    });
    var keys = Object.keys(pairs);
    var ge5 = keys.filter(function (k) { return pairs[k] >= 5; }).length;
    var ge10 = keys.filter(function (k) { return pairs[k] >= 10; }).length;
    SP.forEach(function (s, i) {
      var ks = keys.filter(function (k) { return +k.split('|')[0] === i; });
      perSport[i] = { pairs: ks.length, ge5: ks.filter(function (k) { return pairs[k] >= 5; }).length };
    });
    var top = keys.slice().sort(function (x, y) { return pairs[y] - pairs[x]; }).slice(0, 10);
    return fig([
      F(t('ثنائيات مختلفة', 'Distinct pairings'), fmt(keys.length), t('ثنائي', 'pairs'), 'all sports'),
      F(t('تقابلوا 5 مرات أو أكثر', 'Met five times or more'), fmt(ge5), t('ثنائي', 'pairs'), pct(share(ge5, keys.length)) + ' ' + t('من الثنائيات', 'of pairs')),
      F(t('تقابلوا 10 مرات أو أكثر', 'Met ten times or more'), fmt(ge10), t('ثنائي', 'pairs'), ''),
      F(t('أكثر ثنائي تكراراً', 'Most repeated pairing'), top.length ? esc(TEAMS[+top[0].split('|')[1]]) + ' × ' + esc(TEAMS[+top[0].split('|')[2]]) : '—', top.length ? fmt(pairs[top[0]]) + ' ' + t('مباراة', 'matches') : '', top.length ? spName(+top[0].split('|')[0]) : '')
    ]) + table([t('الثنائي', 'Pairing'), t('الرياضة', 'Sport'), t('مرات', 'Meetings')], top.map(function (k) {
      var p = k.split('|');
      return [esc(TEAMS[+p[1]]) + ' × ' + esc(TEAMS[+p[2]]), spName(+p[0]), fmt(pairs[k])];
    })) +
      formula('pair = (sport, lower team id, higher team id)\nmeetings = count of rows for that pair\npairs = ' + keys.length + ', 5+ = ' + ge5 + ', 10+ = ' + ge10) +
      assume(T('كل صف مواجهة واحدة؛ إعادة المباراة أو لقاء المجموعة والنهائي بين نفس الفريقين يُحسبان لقاءين، وهو ما يعنيه «مرات التقابل».',
        'Every row is one meeting; a replay or a group and final meeting between the same teams counts as two, which is what “meetings” means.')) +
      concl(T(ge5 + ' ثنائياً من ' + fmt(keys.length) + ' تقابلوا 5 مرات أو أكثر، و' + ge10 + ' تقابلوا 10 مرات أو أكثر. التركّز ده معناه أن جزءاً كبيراً من السجل هو تكرار لنفس المواجهات، فتنوع الخصوم أقل مما يوحي عدد المباريات.',
        ge5 + ' of ' + fmt(keys.length) + ' pairings met five times or more, and ' + ge10 + ' met ten or more. That concentration means much of the record repeats the same fixtures, so the variety of opponents is smaller than the match count suggests.'));
  } });

ana({ sec: 'cross',
  t: T('نصيب التكرار: كم مباراة في البيانات هي لقاء تكرر بين نفس الفريقين؟', 'How much of the data repeats a fixture between the same two teams?'),
  s: T('نسبة المباريات التي ليست اللقاء الأول بين الفريقين في نفس الرياضة.',
    'The share of matches that are not the first meeting between those two teams in that sport.'),
  ex: { w: T('بيعد كل مباراة، ويحسب منها اللي لقاءها الأول فقط، والفرق بينهم هو التكرار.',
      'It counts every match, then only the first meeting of each pair, with the difference being repetition.'),
    a: T('زي ما تقول إن نص كشف الماتشات هو لقاءات متكررة بين نفس الفريقين.',
      'Like saying half a fixture list repeats meetings between the same clubs.'),
    s: T('أزواج الفرق داخل كل رياضة، بترتيب ثابت للأسماء.',
      'Team pairs inside each sport, with a fixed order for the names.'),
    y: T('كل ما التكرار زاد، قلّت المعلومات الجديدة في كل مباراة إضافية، وده مهم لأي حساب احتمالات.',
      'The more repetition, the less new information each extra match carries, which matters for any probability calculation.') },
  run: function () {
    var pairs = {}, firsts = 0;
    M.forEach(function (m) {
      var a = Math.min(m[2], m[3]), b = Math.max(m[2], m[3]);
      var k = m[0] + '|' + a + '|' + b;
      if (!pairs[k]) { pairs[k] = 1; firsts++; } else pairs[k]++;
    });
    var rep = M.length - firsts;
    var bySport = [];
    SP.forEach(function (s, i) {
      var rows = BYSPORT[i].length;
      var f = Object.keys(pairs).filter(function (k) { return +k.split('|')[0] === i; }).length;
      bySport.push([spName(i), fmt(rows), fmt(f), pct(share(rows - f, rows))]);
    });
    bySport.sort(function (a, b) { return parseFloat(String(b[3]).replace('%', '')) - parseFloat(String(a[3]).replace('%', '')); });
    return fig([
      F(t('مباريات مكررة', 'Repeated matches'), fmt(rep), t('من ' + fmt(M.length), 'of ' + fmt(M.length)), ''),
      F(t('نصيب التكرار', 'Repetition share'), pct(share(rep, M.length)), t('', ''), ''),
      F(t('أكثر رياضة تكراراً', 'Most repetitive sport'), bySport[0][0], bySport[0][3], ''),
      F(t('أقل رياضة تكراراً', 'Least repetitive sport'), bySport[bySport.length - 1][0], bySport[bySport.length - 1][3], '')
    ]) + table([t('الرياضة', 'Sport'), t('مباريات', 'Matches'), t('ثنائيات', 'Pairings'), t('تكرار', 'Repeat share')], bySport) +
      formula('repeated = matches − distinct pairings\n  = ' + M.length + ' − ' + firsts + ' = ' + rep + ' = ' + pct(share(rep, M.length))) +
      assume(T('اللقاء الأول بين فريقين هو أول ظهور لهما في نفس الرياضة بغض النظر عن النسخة، والبقية تكرار.',
        'The first meeting of two teams is their first appearance in that sport regardless of edition; the rest are repeats.')) +
      concl(T(pct(share(rep, M.length)) + ' من المباريات لقاءات متكررة بين نفس الفريقين. يعني أي حساب احتمالات من المواجهات المباشرة بيبني على عينة صغيرة فعلياً، وده اللي التنعيم في شاشة المحاكاة بيعالجه.',
        pct(share(rep, M.length)) + ' of matches repeat a pairing. Any probability computed from head-to-head records therefore rests on a small effective sample, which the smoothing on the simulation screen addresses.'));
  } });

ana({ sec: 'cross',
  t: T('الكريكيت: 474 مباراة بلا نتيجة رقمية، و17 لقاءً بلا حسم', 'Cricket: 474 matches without a numeric score, and 17 without a result'),
  s: T('نسبة المباريات غير المحسومة في الكريكيت، وأعلى نسب الفوز فيه، ومقارنة ذلك ببقية الرياضات.',
    'The share of undecided cricket matches, its highest win shares, and how that compares with the other sports.'),
  ex: { w: T('بيعد مباريات الكريكيت اللي بلا فائز، ثم يرتب فرقه بنسبة الفوز.',
      'It counts cricket matches with no winner, then ranks its teams by win share.'),
    a: T('زي ما تفصل في سجل بطولة بين الماتشات الملعوبة والماتشات اللي اتلغت.',
      'Like separating played matches from abandoned ones in a tournament record.'),
    s: T('خانة الفائز في ملف الكريكيت فقط، لأن خانتي النتيجة فارغتان في كل صفوفه.',
      'The winner cell of the cricket file alone, because both score columns are empty in all its rows.'),
    y: T('المباريات غير المحسومة تُحسب لعباً ولا تُحسب فوزاً، ولو حُسبت صفراً كانت كل نسب الفوز في الكريكيت أقل من الحقيقة.',
      'Undecided matches count as played but not as won; counting them as zero would understate every cricket win share.') },
  run: function () {
    var si = SPT.cricket, ms = BYSPORT[si], nd = ms.filter(isDraw).length;
    var r = recOf(si);
    var top = Object.keys(r).filter(function (k) { return r[k].p >= 20; })
      .map(function (k) { return { ti: +k, sh: r[k].w / r[k].p, p: r[k].p, w: r[k].w }; })
      .sort(function (a, b) { return b.sh - a.sh; }).slice(0, 6);
    var others = [];
    SP.forEach(function (s, i) {
      if (i === si) return;
      var d = share(draws(i), BYSPORT[i].length);
      others.push([spName(i), pct(d)]);
    });
    others.sort(function (a, b) { return parseFloat(b[1]) - parseFloat(a[1]); });
    return fig([
      F(t('مباريات الكريكيت', 'Cricket matches'), fmt(ms.length), t('مباراة', 'matches'), prov(si, editionYears(si))),
      F(t('بلا حسم', 'Undecided'), fmt(nd), t('مباراة', 'matches'), pct(share(nd, ms.length))),
      F(t('أعلى نسبة فوز', 'Best win share'), top.length ? esc(TEAMS[top[0].ti]) : '—', top.length ? pct(top[0].sh) : '', top.length ? top[0].p + ' ' + t('مباراة', 'matches') : ''),
      F(t('أعلى نسبة تعادل في رياضة أخرى', 'Highest draw share elsewhere'), others.length ? others[0][0] : '—', others.length ? others[0][1] : '', '')
    ]) + table([t('الفريق', 'Team'), t('مباريات', 'Matches'), t('انتصارات', 'Wins'), t('نسبة الفوز', 'Win share')],
      top.map(function (x) { return [esc(TEAMS[x.ti]), fmt(x.p), fmt(x.w), pct(x.sh)]; })) +
      formula('undecided = rows where the winner cell is Draw, No result or abandoned\n  = ' + nd + ' / ' + ms.length + ' = ' + pct(share(nd, ms.length)) +
        '\nwin share = wins / matches, with undecided matches kept in the denominator') +
      assume(T('«بلا نتيجة» في المصدر تعني مباراة لم تُحسم، فتُحسب لعباً ولا تُحسب فوزاً لأحد.',
        '“No result” in the source means an undecided match, so it counts as played and as a win for nobody.')) +
      concl(T(nd + ' مباراة كريكيت بلا حسم (' + pct(share(nd, ms.length)) + ')، وهي أعلى نسبة عدم حسم بين الرياضات. أي مقارنة بين فرق الكريكيت لازم تضعها في المقام لا في البسط.',
        nd + ' cricket matches ended undecided (' + pct(share(nd, ms.length)) + '), the highest undecided share among the sports. Any comparison between cricket teams must keep them in the denominator rather than the numerator.'));
  } });

ana({ sec: 'cross',
  t: T('سبع مباريات مُمنوحة: 2-0 في السلة و1-0 في اللاكروس', 'Seven awarded matches: 2-0 in basketball and 1-0 in lacrosse'),
  s: T('المباريات التي نتيجتها إدارية لا ملعوبة، وتأثيرها على سجل الفرق التي كانت طرفاً فيها.',
    'Matches whose score is administrative rather than played, and their effect on the record of the teams involved.'),
  ex: { w: T('بيدور على أي نتيجة مستحيلة في رياضتها، ويشوف الفرق اللي اتأثرت.',
      'It looks for any scoreline impossible in its sport and examines the teams affected.'),
    a: T('زي ما تلاقي في كشف رسمي مباراة مكتوب فيها «فوز إداري» بدل النتيجة.',
      'Like finding an official record that marks an administrative win instead of a score.'),
    s: T('عمودا النتيجة في كل صف، وحد أدنى معقول لمجموع النقاط في كل رياضة.',
      'The two score columns of every row, with a plausible minimum total for each sport.'),
    y: T('لو حُسبت كأنها مباريات ملعوبة، متوسطات التسجيل تنزل، ونسبة الفوز تتأثر بلا سبب رياضي.',
      'Counted as played matches, they pull scoring averages down and move win shares for no sporting reason.') },
  run: function () {
    var rows = [];
    M.forEach(function (m) {
      if (!isForfeit(m)) return;
      rows.push([spName(m[0]), iso(String(m[1])), esc(TEAMS[m[2]]) + ' ' + m[4] + '-' + m[5] + ' ' + esc(TEAMS[m[3]])]);
    });
    var eg = TEAMS.indexOf('Egypt'), ir = TEAMS.indexOf('Iroquois');
    var egB = eg >= 0 ? teamRecord(SPT.basketball, eg) : null;
    var irL = ir >= 0 ? teamRecord(SPT.lacrosse, ir) : null;
    return fig([
      F(t('مباريات مُمنوحة', 'Awarded matches'), rows.length, t('مباراة', 'matches'), 'impossible scoreline'),
      F(t('في كرة السلة', 'In basketball'), rows.filter(function (r) { return r[0] === spName(SPT.basketball); }).length, t('مباراة', 'matches'), '2-0'),
      F(t('في اللاكروس', 'In lacrosse'), rows.filter(function (r) { return r[0] === spName(SPT.lacrosse); }).length, t('مباراة', 'matches'), '1-0'),
      F(t('سجل مصر في السلة', 'Egypt’s basketball record'), egB ? egB.w + ' / ' + egB.p : '—', t('فوز / مباريات', 'wins / matches'), ''),
      F(t('سجل الإيروكوا في اللاكروس', 'Iroquois lacrosse record'), irL ? irL.w + ' / ' + irL.p : '—', t('فوز / مباريات', 'wins / matches'), '')
    ]) + table([t('الرياضة', 'Sport'), t('النسخة', 'Edition'), t('النتيجة', 'Scoreline')], rows) +
      formula('awarded = total score below the plausible minimum for the sport\n  basketball < 20, lacrosse < 5\nrule applied: kept in matches and wins, excluded from every scoring calculation') +
      assume(T('النتيجة 2-0 في السلة و1-0 في اللاكروس نتيجة إدارية، وهي الطريقة الرسمية لتسجيل انسحاب أو فورفيت في اللعبتين.',
        'A 2-0 basketball and a 1-0 lacrosse score are administrative results, the official way to record a withdrawal or forfeit in those sports.')) +
      concl(T('سبع مباريات فقط بهذا الشكل، لكنها كلها تخص فريقين: مصر في أولمبياد 1976 والإيروكوا في مونديال اللاكروس 2010. استبعادها من حساب النقاط بيحمي المتوسطات، والإبقاء عليها في عدد المباريات بيحمي السجل الرسمي.',
        'Only seven matches look like this, and they all concern two teams: Egypt at the 1976 Olympics and the Iroquois at the 2010 lacrosse World Championship. Leaving them out of scoring protects the averages, and keeping them in the match counts protects the official record.'));
  } });
