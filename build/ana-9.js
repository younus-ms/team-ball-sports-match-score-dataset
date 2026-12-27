/* ==========================================================================
   Section 10 — time: expansions, breaks and change across editions
   ========================================================================== */
sec('time', 'الزمن: التوسع والانقطاعات والتغير', 'Time: expansion, breaks and change');

ana({ sec: 'time',
  t: T('حجم النسخة الأولى مقابل الأخيرة في كل رياضة', 'The first edition’s size against the last, sport by sport'),
  s: T('عدد المباريات في أول نسخة وآخر نسخة في كل ملف، والنسبة بينهما.',
    'Matches in the first and the last edition of each file, and the ratio between them.'),
  ex: { w: T('بيقارن عدد المباريات في أول نسخة بآخر نسخة لكل رياضة.',
      'It compares the match count of the first edition with the last in each sport.'),
    a: T('زي ما تقارن عدد الفرق في أول موسم من دوري بآخر موسم.',
      'Like comparing the number of teams in a league’s first season with its latest.'),
    s: T('عدّ المباريات في كل (رياضة، سنة) من الصفوف نفسها.',
      'Match counts per (sport, year) from the rows themselves.'),
    y: T('التوسع بيغيّر معنى أي مقارنة زمنية: نسخة أكبر معناها فرق أكثر ومباريات أكثر، مش مستوى أعلى.',
      'Expansion changes what any comparison over time means: a bigger edition means more teams and matches, not a higher level.') },
  run: function () {
    var rows = [], biggest = null;
    SP.forEach(function (s, i) {
      var es = editionSizes(i);
      if (es.length < 2) return;
      var a = es[0][1], b = es[es.length - 1][1], ratio = a ? b / a : null;
      if (biggest === null || ratio > biggest.r) biggest = { si: i, r: ratio };
      rows.push([spName(i), iso(String(es[0][0])), fmt(a), iso(String(es[es.length - 1][0])), fmt(b), fmt(ratio, 2)]);
    });
    return fig([
      F(t('أكبر توسع', 'Largest expansion'), spName(biggest.si), fmt(biggest.r, 2) + '×', t('آخر نسخة ÷ أولها', 'last ÷ first')),
      F(t('مباريات أول نسخة في البيانات', 'Matches in the earliest editions'), fmt(SP.reduce(function (a, s, i) { var e = editionSizes(i); return a + (e.length ? e[0][1] : 0); }, 0)), t('مباراة', 'matches'), 'one per sport'),
      F(t('مباريات آخر نسخة', 'Matches in the latest editions'), fmt(SP.reduce(function (a, s, i) { var e = editionSizes(i); return a + (e.length ? e[e.length - 1][1] : 0); }, 0)), t('مباراة', 'matches'), 'one per sport'),
      F(t('رياضات تقلصت', 'Sports that shrank'), rows.filter(function (r) { return parseFloat(r[5]) < 1; }).length, t('رياضة', 'sports'), 'last smaller than first')
    ]) + table([t('الرياضة', 'Sport'), t('أول نسخة', 'First'), t('مباريات', 'Matches'), t('آخر نسخة', 'Last'), t('مباريات', 'Matches'), t('النسبة', 'Ratio')], rows) +
      formula('ratio = matches in the last edition / matches in the first edition') +
      assume(T('النسخة الأولى والأخيرة في الملف هما فعلاً الأقدم والأحدث، والمصدر يرتب النسخ تصاعدياً.',
        'The first and last editions in a file are genuinely the oldest and newest, and the source lists editions in ascending order.')) +
      concl(T('البيانات بتبدأ صغيرة وتكبر: ' + spName(biggest.si) + ' كبرت ' + fmt(biggest.r, 1) + ' مرات بين أول وآخر نسخة. أي مقارنة بين عقود لازم تفصل بين «مستوى اللعب» و«عدد المباريات المتاحة».',
        'The data starts small and grows: ' + spName(biggest.si) + ' grew ' + fmt(biggest.r, 1) + ' times between its first and last edition. Any comparison across decades has to separate “level of play” from “matches available”.'));
  } });

ana({ sec: 'time',
  t: T('أكبر قفزة في حجم النسخة بين نسختين متتاليتين', 'The biggest jump in edition size between two consecutive editions'),
  s: T('أكبر تغير في عدد المباريات من نسخة لنسخة، بالعدد والنسبة، ومكانه في البيانات.',
    'The largest change in match count from one edition to the next, in count and share, and where it sits in the data.'),
  ex: { w: T('بيمشي على النسخ بالترتيب ويحسب الفرق بين كل نسخة واللي قبلها.',
      'It walks the editions in order and measures the change from each to the next.'),
    a: T('زي ما تلاحظ أن بطولة زادت مبارياتها للضعف في سنة واحدة.',
      'Like noticing a tournament doubled its matches in a single year.'),
    s: T('عدّ المباريات في كل نسخة، ثم الفرق مع النسخة السابقة داخل نفس الرياضة.',
      'Match counts per edition, then the difference from the previous edition in the same sport.'),
    y: T('القفزة الكبيرة غالباً تغيير في نظام البطولة لا في اللعبة، وده بيأثر على أي تحليل زمني.',
      'A large jump is usually a change of format rather than of the game, which affects any analysis over time.') },
  run: function () {
    var best = null, rows = [];
    SP.forEach(function (s, i) {
      var es = editionSizes(i);
      for (var k = 1; k < es.length; k++) {
        var d = es[k][1] - es[k - 1][1], r = es[k - 1][1] ? d / es[k - 1][1] : null;
        rows.push({ si: i, y: es[k][0], prev: es[k - 1][1], now: es[k][1], d: d, r: r });
        if (best === null || Math.abs(d) > Math.abs(best.d)) best = rows[rows.length - 1];
      }
    });
    rows.sort(function (a, b) { return Math.abs(b.d) - Math.abs(a.d); });
    var top = rows.slice(0, 8);
    return fig([
      F(t('أكبر قفزة', 'Largest jump'), spName(best.si) + ' ' + iso(String(best.y)), sgn(best.d) + ' ' + t('مباراة', 'matches'), ''),
      F(t('من', 'From'), fmt(best.prev), t('مباراة', 'matches'), iso(String(best.y))),
      F(t('إلى', 'To'), fmt(best.now), t('مباراة', 'matches'), ''),
      F(t('نسبة التغير', 'Change'), sgn(best.r * 100, 1) + '%', '', '')
    ]) + table([t('الرياضة', 'Sport'), t('النسخة', 'Edition'), t('قبل', 'Before'), t('بعد', 'After'), t('التغير', 'Change')],
      top.map(function (r) { return [spName(r.si), iso(String(r.y)), fmt(r.prev), fmt(r.now), sgn(r.d)]; })) +
      formula('change = matches(edition y) − matches(edition y−1)\nlargest |change| = ' + sgn(best.d) + ' in ' + spName(best.si) + ' ' + best.y) +
      assume(T('القفزة تعني تغيراً في نظام البطولة أو في عدد المشاركين، لأن المصدر لا يشرح الأنظمة.',
        'A jump means a change of format or of the number of entrants, because the source does not describe formats.')) +
      concl(T('أكبر تغير في البيانات هو ' + sgn(best.d) + ' مباراة في ' + spName(best.si) + ' نسخة ' + iso(String(best.y)) +
        '. ده تغيير في التنظيم لا في اللعبة، وأي خط زمني عبر هذه السنة لازم يتقطع عندها.',
        'The largest change in the data is ' + sgn(best.d) + ' matches in ' + spName(best.si) + ', edition ' + iso(String(best.y)) +
        '. That is a change of organisation rather than of the game, and any time series across that year must break there.'));
  } });

ana({ sec: 'time',
  t: T('الرجبي 2007: 8 مباريات مقابل 48 في النسختين المجاورتين', 'Rugby 2007: 8 matches against 48 in both neighbouring editions'),
  s: T('حجم نسخة 2007 مقابل 2003 و2011، والعدد المتوقع لو كانت كاملة، وأثره على إجمالي الرياضة.',
    'The 2007 edition’s size against 2003 and 2011, the count a complete edition would carry, and the effect on the sport’s total.'),
  ex: { w: T('بيقارن نسخة ناقصة بالنسخ اللي حواليها ويحسب الفرق.',
      'It compares an incomplete edition with the ones around it and measures the difference.'),
    a: T('زي ما تلاقي صفحة ناقصة في دفتر وتقدر تعرف عدد سطورها من الصفحات اللي قبلها وبعدها.',
      'Like finding a missing page in a notebook and inferring its line count from the pages around it.'),
    s: T('عدّ مباريات نسخ الرجبي 1987 إلى 2019 من الملف.',
      'Match counts of the rugby editions from 1987 to 2019 in the file.'),
    y: T('لو حسبت متوسطات الرجبي من غير ملاحظة النقص، النسخة الناقصة تشوه أي رقم سنوي.',
      'Averaging rugby without noticing the gap lets one incomplete edition distort any yearly figure.') },
  run: function () {
    var si = SPT.rugby, es = editionSizes(si);
    var by = {};
    es.forEach(function (e) { by[e[0]] = e[1]; });
    var y = by[2007] || 0, a = by[2003] || 0, b = by[2011] || 0;
    var expected = (a + b) / 2, missing = expected - y;
    var rows = es.map(function (e) {
      return [iso(String(e[0])), fmt(e[1]), e[0] === 2007 ? '<span class="badge warn">' + t('ناقصة', 'incomplete') + '</span>' : ''];
    });
    return fig([
      F(t('مباريات 2007', 'Matches in 2007'), fmt(y), t('مباراة', 'matches'), 'rugby · 2007'),
      F(t('2003 و2011', '2003 and 2011'), fmt(a) + ' · ' + fmt(b), t('مباراة', 'matches'), ''),
      F(t('المتوقع لنسخة كاملة', 'Expected for a full edition'), fmt(expected, 1), t('مباراة', 'matches'), '(2003 + 2011) / 2'),
      F(t('الناقص', 'Missing'), fmt(missing, 1), t('مباراة', 'matches'), ''),
      F(t('نصيبه من مباريات الرجبي', 'Share of rugby matches'), pct(share(missing, BYSPORT[si].length)), t('', ''), missing.toFixed(0) + ' / ' + BYSPORT[si].length)
    ]) + table([t('النسخة', 'Edition'), t('مباريات', 'Matches'), t('ملاحظة', 'Note')], rows) +
      formula('expected = (matches 2003 + matches 2011) / 2 = (' + a + ' + ' + b + ') / 2 = ' + expected.toFixed(1) +
        '\nmissing = ' + expected.toFixed(1) + ' − ' + y + ' = ' + missing.toFixed(1)) +
      assume(T('نسختا 2003 و2011 كاملتان بنفس النظام، وأن 2007 ناقصة في هذه البيانات لا في الواقع.',
        'The 2003 and 2011 editions are complete under the same format, and 2007 is incomplete in this dataset rather than in reality.')) +
      concl(T('نسخة الرجبي 2007 ناقصة بنحو ' + fmt(missing, 0) + ' مباراة، أي ' + pct(share(missing, BYSPORT[si].length)) +
        ' من مباريات الرياضة كلها. أي رقم للرجبي في سنة 2007 لا يمثل البطولة، والمقارنة بين النسخ لازم تستثنيها.',
        'The 2007 rugby edition is short by about ' + fmt(missing, 0) + ' matches, ' + pct(share(missing, BYSPORT[si].length)) +
        ' of the sport’s matches. Any rugby figure for 2007 does not represent the tournament, and comparisons across editions must set it aside.'));
  } });

ana({ sec: 'time',
  t: T('كرة اليد: نسخة 2004 الغائبة تساوي 43 مباراة', 'Handball: the absent 2004 edition is worth 43 matches'),
  s: T('نسخة 2004 غير موجودة في البيانات أصلاً. المتوقع لها من نسختي 2000 و2008، وأثره على السلاسل الزمنية.',
    'The 2004 edition is absent from the data altogether. Its expected size from 2000 and 2008, and the effect on the time series.'),
  ex: { w: T('بيحسب حجم النسخة الغائبة من النسختين اللي حواليها.',
      'It estimates the missing edition’s size from the two around it.'),
    a: T('زي ما تعرف عدد صفحات عدد شهر غائب من الأعداد اللي قبله وبعده.',
      'Like estimating a missing magazine issue’s page count from the issues before and after.'),
    s: T('عدّ مباريات كرة اليد في 2000 و2008، وغياب 2004 عن قائمة النسخ.',
      'Match counts for handball in 2000 and 2008, with 2004 absent from the edition list.'),
    y: T('الغائب مش صفر: الرسم لازم يقف عند 2004، والمقارنة بين 2000 و2008 لازم تعرف أن في سنة ناقصة بينهم.',
      'Absent is not zero: the chart must stop at 2004, and a 2000-to-2008 comparison must know a year is missing between them.') },
  run: function () {
    var si = SPT.handball, es = editionSizes(si), by = {};
    es.forEach(function (e) { by[e[0]] = e[1]; });
    var a = by[2000] || 0, b = by[2008] || 0, expected = (a + b) / 2;
    var rows = es.map(function (e) { return [iso(String(e[0])), fmt(e[1])]; });
    rows.splice(es.map(function (e) { return e[0]; }).indexOf(2000) + 1, 0, [iso('2004'), '<span class="badge warn">' + t('غائبة', 'absent') + '</span>']);
    return fig([
      F(t('مباريات 2000', 'Matches in 2000'), fmt(a), t('مباراة', 'matches'), 'handball · 2000'),
      F(t('مباريات 2008', 'Matches in 2008'), fmt(b), t('مباراة', 'matches'), 'handball · 2008'),
      F(t('المتوقع لـ2004', 'Expected for 2004'), fmt(expected, 1), t('مباراة', 'matches'), '(2000 + 2008) / 2'),
      F(t('نصيبه من مباريات كرة اليد', 'Share of handball matches'), pct(share(expected, BYSPORT[si].length)), t('', ''), expected.toFixed(0) + ' / ' + BYSPORT[si].length)
    ]) + table([t('النسخة', 'Edition'), t('مباريات', 'Matches')], rows) +
      formula('expected 2004 = (matches 2000 + matches 2008) / 2 = (' + a + ' + ' + b + ') / 2 = ' + expected.toFixed(1) +
        '\nabsent editions are never filled: the series stops and the table names the year') +
      assume(T('كرة اليد الأولمبية أقيمت في 2004 كما في كل دورة، والغياب في هذه البيانات لا في الواقع.',
        'Olympic handball was played in 2004 as in every Games; the absence is in this dataset, not in reality.')) +
      concl(T('غياب 2004 معناه أن أي خط زمني لكرة اليد بيفقد نحو ' + fmt(expected, 0) + ' مباراة في المنتصف، أي ' + pct(share(expected, BYSPORT[si].length)) +
        ' من مباريات الرياضة. الأرقام قبل 2004 وبعدها لا تُقارن كأنها متصلة.',
        'The 2004 gap means any handball time series loses about ' + fmt(expected, 0) + ' matches in the middle, ' + pct(share(expected, BYSPORT[si].length)) +
        ' of the sport’s matches. Figures before and after 2004 cannot be compared as if the series were continuous.'));
  } });

ana({ sec: 'time',
  t: T('كرة الماء: أربع نسخ غائبة من 1987 إلى 1997', 'Water polo: four editions absent between 1987 and 1997'),
  s: T('عدد النسخ الغائبة وحجمها المتوقع، ومقارنة حجم النسخة قبل الغياب وبعده.',
    'The number of absent editions, their expected size, and the edition size before and after the gap.'),
  ex: { w: T('بيعد النسخ الغائبة ويحسب حجمها من متوسط النسخ الموجودة.',
      'It counts the absent editions and estimates their size from the editions that are present.'),
    a: T('زي ما تلاقي أربع حلقات غائبة من مسلسل وتعرف طولها من الحلقات اللي فاضلة.',
      'Like four missing episodes of a series whose length you infer from the rest.'),
    s: T('قائمة نسخ كرة الماء في الملف: 1979، 1981، 1983، 1985، ثم 1993.',
      'The water polo edition list in the file: 1979, 1981, 1983, 1985, then 1993.'),
    y: T('الغياب المتكرر بيخلي أي متوسط زمني غير ممثل، وخصوصاً أن حجم النسخة اتغير كتير بعد 1985.',
      'Repeated gaps make any time average unrepresentative, especially since edition size changed a lot after 1985.') },
  run: function () {
    var si = SPT.water_polo, es = editionSizes(si), by = {};
    es.forEach(function (e) { by[e[0]] = e[1]; });
    var missing = [1987, 1989, 1991, 1997];
    var avg = mean(es.map(function (e) { return e[1]; }));
    var expected = avg * missing.length;
    return fig([
      F(t('نسخ غائبة', 'Absent editions'), missing.length, t('نسخة', 'editions'), missing.join(', ')),
      F(t('متوسط حجم النسخة', 'Average edition size'), fmt(avg, 1), t('مباراة', 'matches'), es.length + ' editions'),
      F(t('المتوقع للغائب', 'Expected for the gap'), fmt(expected, 1), t('مباراة', 'matches'), ''),
      F(t('حجم 1985 مقابل 1993', '1985 against 1993'), fmt(by[1985]) + ' · ' + fmt(by[1993]), t('مباراة', 'matches'), 'the gap changes size')
    ]) + table([t('النسخة', 'Edition'), t('مباريات', 'Matches')], es.map(function (e) {
      return [iso(String(e[0])), fmt(e[1])];
    })) +
      formula('expected gap = average edition size × absent editions\n  = ' + avg.toFixed(1) + ' × ' + missing.length + ' = ' + expected.toFixed(1)) +
      assume(T('النسخ الغائبة كانت بنفس حجم النسخ المجاورة لها، وهو افتراض معقول لكنه ليس رقماً من المصدر.',
        'The absent editions matched the size of their neighbours, which is a reasonable assumption but not a figure from the source.')) +
      concl(T('أربع نسخ غائبة تعني نحو ' + fmt(expected, 0) + ' مباراة مفقودة، أي ' + pct(share(expected, BYSPORT[si].length)) +
        ' من مباريات كرة الماء. الغياب نفسه بيقول إن البيانات مش موزعة بالتساوي على الزمن، وأي متوسط «لكل نسخة» بيتأثر بيه.',
        'Four absent editions mean about ' + fmt(expected, 0) + ' missing matches, ' + pct(share(expected, BYSPORT[si].length)) +
        ' of water polo matches. The gap itself shows the data is not spread evenly over time, and any per-edition average carries that.'));
  } });

ana({ sec: 'time',
  t: T('كرة القدم: الأهداف في المباراة عبر النسخ، من 5.38 إلى 2.45', 'Soccer: goals per match across editions, from 5.38 to 2.45'),
  s: T('متوسط الأهداف في المباراة في كل نسخة من 1930 إلى 2014، وأعلى نسخة وأقلها، وميل التغير.',
    'Average goals per match in every edition from 1930 to 2014, the highest and lowest, and the slope of the change.'),
  ex: { w: T('بيحسب متوسط الأهداف في المباراة لكل نسخة، ويقارن أول البيانات بآخرها.',
      'It computes goals per match in each edition and compares the start of the data with its end.'),
    a: T('زي ما تتابع متوسط الأهداف في الدوري عبر المواسم.',
      'Like following the average goals in a league across seasons.'),
    s: T('مجموع النتيجتين مقسوماً على عدد المباريات في كل نسخة من ملف كرة القدم.',
      'The sum of both scores divided by matches in each soccer edition.'),
    y: T('التغير في التسجيل بيغير معنى النتيجة نفسها: 1-0 في 1954 مش زي 1-0 في 2010.',
      'A change in scoring changes what a score means: 1-0 in 1954 is not 1-0 in 2010.') },
  run: function () {
    var si = SPT.soccer, pts = [], rows = [];
    editionYears(si).forEach(function (y) {
      var ms = BYSPORT[si].filter(function (m) { return m[1] === y && hasScore(m); });
      var g = mean(ms.map(function (m) { return m[4] + m[5]; }));
      pts.push([y, g]);
      rows.push([iso(String(y)), fmt(ms.length), fmt(g, 2)]);
    });
    var hi = pts.slice().sort(function (a, b) { return b[1] - a[1]; })[0];
    var lo = pts.slice().sort(function (a, b) { return a[1] - b[1]; })[0];
    var lr = linreg(pts.map(function (p) { return p[0]; }), pts.map(function (p) { return p[1]; }));
    var first3 = mean(pts.slice(0, 3).map(function (p) { return p[1]; }));
    var last3 = mean(pts.slice(-3).map(function (p) { return p[1]; }));
    return fig([
      F(t('أعلى نسخة', 'Highest edition'), iso(String(hi[0])), fmt(hi[1], 2) + ' ' + t('هدف/مباراة', 'goals per match'), ''),
      F(t('أقل نسخة', 'Lowest edition'), iso(String(lo[0])), fmt(lo[1], 2) + ' ' + t('هدف/مباراة', 'goals per match'), ''),
      F(t('أول ثلاث نسخ', 'First three editions'), fmt(first3, 2), t('هدف/مباراة', 'goals per match'), ''),
      F(t('آخر ثلاث نسخ', 'Last three editions'), fmt(last3, 2), t('هدف/مباراة', 'goals per match'), ''),
      F(t('الميل لكل نسخة', 'Slope per edition'), sgn(lr.slope, 4), t('هدف', 'goals'), 'r = ' + fmt(lr.r, 3))
    ]) + lineChart({ series: [{ name: t('أهداف/مباراة', 'Goals per match'), color: '#0c6b5e', pts: pts }], h: 240 }) +
      table([t('النسخة', 'Edition'), t('مباريات', 'Matches'), t('أهداف/مباراة', 'Goals per match')], rows) +
      formula('goals per match in edition y = Σ(score 1 + score 2) / matches in y\nslope over editions = ' + lr.slope.toFixed(4) + ' goals per edition\nfirst three = ' + first3.toFixed(2) + ', last three = ' + last3.toFixed(2)) +
      assume(T('الأهداف محسوبة من النتيجة النهائية بلا وقت إضافي، والمصدر لا يحمل الأهداف حسب الشوط.',
        'Goals come from the final score without extra time, and the source carries no goals by period.')) +
      concl(T('التسجيل نزل من ' + fmt(first3, 2) + ' إلى ' + fmt(last3, 2) + ' هدف في المباراة، وأعلى نسخة كانت ' + iso(String(hi[0])) +
        '. النزول مش خط مستقيم: فيه نسخ صاعدة وهابطة، فالمقارنة بين عقدين لازم تكون بين متوسطات لا بين نسختين.',
        'Scoring fell from ' + fmt(first3, 2) + ' to ' + fmt(last3, 2) + ' goals per match, with the peak in ' + iso(String(hi[0])) +
        '. The fall is not a straight line: some editions rise and some fall, so a comparison between decades must use averages rather than two editions.'));
  } });

ana({ sec: 'time',
  t: T('كرة القدم: نسبة التعادل عقد بعقد', 'Soccer: the draw share decade by decade'),
  s: T('نسبة التعادل في كل عقد من عقود كرة القدم، ومقارنة أول عقد بآخر عقد.',
    'The draw share in each soccer decade, and a comparison of the first decade with the last.'),
  ex: { w: T('بيجمع مباريات كل عقد ويحسب نسبة التعادل فيها.',
      'It pools the matches of each decade and computes the draw share within it.'),
    a: T('زي ما تقارن نسبة التعادل في الدوري في الثمانينات بنسبتها النهاردة.',
      'Like comparing a league’s draw rate in the eighties with today’s.'),
    s: T('سنة النسخة مقسومة على 10، وخانة الفائز لكل صف.',
      'The edition year grouped by decade, with the winner cell of each row.'),
    y: T('لو التعادل زاد أو قل، فمعنى «نقطة واحدة من مباراة» اتغير عبر الزمن.',
      'If draws rose or fell, what a single point from a match is worth changed over time.') },
  run: function () {
    var si = SPT.soccer, dec = {};
    BYSPORT[si].forEach(function (m) {
      var d = decadeOf(m[1]);
      var x = dec[d] || (dec[d] = { n: 0, d: 0 });
      x.n++; if (isDraw(m)) x.d++;
    });
    var keys = Object.keys(dec).map(Number).sort(function (a, b) { return a - b; });
    var pts = keys.map(function (k) { return [k, share(dec[k].d, dec[k].n) * 100]; });
    var first = pts[0], last = pts[pts.length - 1];
    return fig([
      F(t('عقد ' + first[0] + 's', 'Decade ' + first[0] + 's'), fmt(first[1], 1) + '%', t('تعادل', 'draws'), dec[first[0]].n + ' ' + t('مباراة', 'matches')),
      F(t('عقد ' + last[0] + 's', 'Decade ' + last[0] + 's'), fmt(last[1], 1) + '%', t('تعادل', 'draws'), dec[last[0]].n + ' ' + t('مباراة', 'matches')),
      F(t('التغير', 'Change'), sgn(last[1] - first[1], 1) + ' ' + t('نقطة', 'points'), '', ''),
      F(t('أعلى عقد', 'Highest decade'), iso(String(pts.slice().sort(function (a, b) { return b[1] - a[1]; })[0][0])) + 's', fmt(pts.slice().sort(function (a, b) { return b[1] - a[1]; })[0][1], 1) + '%', '')
    ]) + lineChart({ series: [{ name: t('نسبة التعادل', 'Draw share'), color: '#9a5b12', pts: pts }], h: 240 }) +
      table([t('العقد', 'Decade'), t('مباريات', 'Matches'), t('تعادل', 'Draws'), t('النسبة', 'Share')],
        keys.map(function (k) { return [iso(k + 's'), fmt(dec[k].n), fmt(dec[k].d), pct(share(dec[k].d, dec[k].n))]; })) +
      formula('draw share in decade d = draws in d / matches in d\nfirst decade = ' + first[1].toFixed(1) + '%, last decade = ' + last[1].toFixed(1) + '%') +
      assume(T('العقد مجموعة حسابية فقط؛ النسخ هي الوحدات الحقيقية، وعدد المباريات في العقد يختلف كثيراً.',
        'A decade is only an arithmetic grouping; editions are the real units, and match counts differ widely between decades.')) +
      concl(T('نسبة التعادل في كرة القدم تحركت من ' + fmt(first[1], 1) + '% في ' + iso(String(first[0])) + 's إلى ' + fmt(last[1], 1) + '% في ' + iso(String(last[0])) +
        's. العقد الأول فيه 3 نسخ فقط، فالمقارنة الأفضل تكون بين عقود كاملة مثل الثمانينات وما بعد 2000.',
        'The soccer draw share moved from ' + fmt(first[1], 1) + '% in the ' + iso(String(first[0])) + 's to ' + fmt(last[1], 1) + '% in the ' + iso(String(last[0])) +
        's. The first decade holds only three editions, so a sounder comparison is between full decades such as the eighties and the years after 2000.'));
  } });

ana({ sec: 'time',
  t: T('كرة السلة: النقاط في المباراة في صفوف الملف، وأثر الأربع مباريات المُمنوحة', 'Basketball: points per match in the rows the file holds, and the effect of the four awarded results'),
  s: T('متوسط مجموع النقاط في كل نسخة في الملف، مع مقارنة 1976 بحساب المباريات المُمنوحة 2-0 وبدونها. الصفوف خليط رجال وسيدات في أربع نسخ، فالمتوسط خليط أيضاً.',
    'Average total points per edition in the file, with 1976 computed both with and without the awarded 2-0 results. The rows blend men’s and women’s matches in four editions, so the average is a blend too.'),
  ex: { w: T('بيحسب متوسط النقاط في كل نسخة، ويشيل المباريات اللي نتيجتها إدارية (2-0) ويحسب تاني.',
      'It computes average points per edition, then removes the awarded 2-0 results and recomputes.'),
    a: T('زي ما تلاقي في كشف الحضور غياب مبرر بنقطة، فتشيله قبل ما تحسب المتوسط.',
      'Like an attendance sheet where an excused absence is marked, which you remove before averaging.'),
    s: T('عمودا النتيجة في ملف كرة السلة، وعلم الفورفيت على 4 صفوف في 1976.',
      'The score columns of the basketball file, with the forfeit flag on four rows in 1976.'),
    y: T('المباراة المُمنوحة مش مباراة لُعبت، وضمّها للمتوسط بيسحب الرقم لتحت ويشوه أي مقارنة بين النسخ.',
      'An awarded match was never played, and including it drags the average down and distorts any comparison between editions.') },
  run: function () {
    var si = SPT.basketball, pts = [], rows = [], f1976 = 0, n1976 = 0;
    editionYears(si).forEach(function (y) {
      var ms = BYSPORT[si].filter(function (m) { return m[1] === y && hasScore(m); });
      var withF = BYSPORT[si].filter(function (m) { return m[1] === y && hasAnyScore(m); });
      var g = ms.length ? mean(ms.map(function (m) { return m[4] + m[5]; })) : null;
      pts.push([y, g]);
      if (y === 1976) { f1976 = withF.length - ms.length; n1976 = ms.length; }
      rows.push([iso(String(y)), fmt(withF.length), fmt(ms.length), g == null ? '—' : fmt(g, 1)]);
    });
    var withForfeit = BYSPORT[si].filter(function (m) { return m[1] === 1976 && hasAnyScore(m); });
    var meanWith = mean(withForfeit.map(function (m) { return m[4] + m[5]; }));
    var meanWithout = mean(BYSPORT[si].filter(function (m) { return m[1] === 1976 && hasScore(m); }).map(function (m) { return m[4] + m[5]; }));
    var all = mean(totalsOf(si));
    return fig([
      F(t('متوسط النقاط 1976 مع المُمنوحة', '1976 average with awarded results'), fmt(meanWith, 1), t('نقطة/مباراة', 'points per match'), '4 rows at 2-0'),
      F(t('متوسط 1976 بدونها', '1976 average without them'), fmt(meanWithout, 1), t('نقطة/مباراة', 'points per match'), n1976 + ' played matches'),
      F(t('أثرها على المتوسط', 'Their effect'), sgn(meanWithout - meanWith, 1) + ' ' + t('نقطة', 'points'), '', ''),
      F(t('متوسط كرة السلة كله', 'Basketball overall'), fmt(all, 1), t('نقطة/مباراة', 'points per match'), 'forfeits excluded')
    ]) + lineChart({ series: [{ name: t('نقاط/مباراة', 'Points per match'), color: '#0c6b5e', pts: pts }], h: 240 }) +
      table([t('النسخة', 'Edition'), t('صفوف', 'Rows'), t('لُعبت', 'Played'), t('نقاط/مباراة', 'Points per match')], rows) +
      formula('points per match = Σ(score 1 + score 2) / played matches\n1976 with awarded rows = ' + fmt(meanWith, 2) + '\n1976 without = ' + fmt(meanWithout, 2) + '\ndifference = ' + (meanWithout - meanWith).toFixed(2) + ' points') +
      assume(T('النتيجة 2-0 في كرة السلة نتيجة إدارية (انسحاب أو فورفيت) لا مباراة لُعبت، لأن أي مباراة حقيقية تنتهي بعشرات النقاط. والصفوف نفسها خليط: 1976 و1980 و1984 و2004 فيها مباريات من بطولة السيدات (التحليل المخصص لذلك في قسم الفرق).',
        'A 2-0 basketball score is an administrative result (withdrawal or forfeit) rather than a played match, because any real game ends with dozens of points. The rows themselves are a blend: 1976, 1980, 1984 and 2004 carry women’s-tournament matches (the analysis on that is in the teams section).')) +
      concl(T('الأربع مباريات المُمنوحة في 1976 كلها بين مصر وخصومها، وضمّها كان بيخفض متوسط تلك النسخة بـ' + fmt(Math.abs(meanWithout - meanWith), 1) +
        ' نقطة. التطبيق يستبعدها من كل حساب نقاط ويحتفظ بها في عدد المباريات والانتصارات.',
        'All four awarded matches in 1976 involve Egypt, and including them lowered that edition’s average by ' + fmt(Math.abs(meanWithout - meanWith), 1) +
        ' points. The app leaves them out of every scoring calculation while keeping them in match and win counts. In 1976, 1980, 1984 and 2004 the edition average also blends the men’s and women’s tournaments.'));
  } });

ana({ sec: 'time',
  t: T('أسماء جديدة كل عقد: التسعينيات أكبر موجة في البيانات', 'New team names by decade: the 1990s are the largest wave'),
  s: T('عدد أسماء الفرق التي ظهرت لأول مرة في كل عقد، وأسباب الموجة الكبيرة.',
    'The number of team names appearing for the first time in each decade, and what drove the large wave.'),
  ex: { w: T('بيحدد أول سنة ظهر فيها كل فريق، ويعد الأسماء الجديدة في كل عقد.',
      'It finds the first year each team appears and counts new names by decade.'),
    a: T('زي ما تتابع الفرق الجديدة اللي دخلت الدوري كل عشر سنين.',
      'Like tracking the new clubs that joined a league each decade.'),
    s: T('أقل سنة لكل فريق في كل الصفوف، ثم تجميعها بعقود.',
      'The earliest year for each team across all rows, then grouped by decade.'),
    y: T('الموجة الكبيرة في التسعينيات مش ظهور فرق جديدة فعلياً، هي تفكك دول وأسماء ظهرت مكانها.',
      'The large nineties wave is not new teams appearing but states breaking up and new names taking their place.') },
  run: function () {
    var first = {};
    M.forEach(function (m) {
      [m[2], m[3]].forEach(function (ti) { if (!(ti in first) || m[1] < first[ti]) first[ti] = m[1]; });
    });
    var dec = {};
    Object.keys(first).forEach(function (k) {
      var d = decadeOf(first[k]);
      dec[d] = (dec[d] || 0) + 1;
    });
    var keys = Object.keys(dec).map(Number).sort(function (a, b) { return a - b; });
    var pts = keys.map(function (k) { return [k, dec[k]]; });
    var top = pts.slice().sort(function (a, b) { return b[1] - a[1]; })[0];
    var nineties = Object.keys(first).filter(function (k) { return first[k] >= 1992 && first[k] <= 1999; })
      .map(function (k) { return TEAMS[k]; }).sort();
    return fig([
      F(t('أكبر عقد', 'Largest decade'), iso(String(top[0])) + 's', top[1] + ' ' + t('اسم', 'names'), ''),
      F(t('أسماء ظهرت 1992-1999', 'Names first seen 1992-1999'), nineties.length, t('اسم', 'names'), ''),
      F(t('أسماء في البيانات', 'Names in the data'), TEAMS.length, t('اسم', 'names'), 'after name rules'),
      F(t('متوسط الأسماء الجديدة لكل عقد', 'Average new names per decade'), fmt(mean(keys.map(function (k) { return dec[k]; })), 1), t('اسم', 'names'), '')
    ]) + barChart({ items: pts.map(function (p) { return { label: iso(p[0] + 's'), value: p[1], color: p[0] === top[0] ? '#0c6b5e' : '#7fb2aa' }; }),
      fmtV: function (v) { return fmt(v, 0); }, lw: 90 }) +
      table([t('الاسم', 'Name'), t('أول ظهور', 'First seen')], nineties.map(function (n) {
        return [esc(n), iso(String(first[TEAMS.indexOf(n)]))];
      })) +
      formula('first year of a team = min(edition year over its rows)\nnames per decade = count of teams whose first year falls in that decade') +
      assume(T('«اسم جديد» يعني اسماً لم يظهر قبل ذلك في هذه البيانات، وقد يكون دولة قديمة باسم جديد أو منتخباً جديداً فعلاً.',
        '“New name” means a name that had not appeared earlier in this data; it may be an old state under a new name or a genuinely new side.')) +
      concl(T('التسعينيات فيها ' + nineties.length + ' اسماً جديداً، أكثر من أي عقد آخر، وأغلبها دول ظهرت بعد تفكك الاتحاد السوفيتي ويوغوسلافيا. النمو هنا سياسي لا رياضي، وأي تحليل لعدد الفرق لازم يقول ذلك.',
        'The 1990s brought ' + nineties.length + ' new names, more than any other decade, most of them states that appeared after the break-up of the Soviet Union and Yugoslavia. The growth here is political rather than sporting, and any analysis of team counts has to say so.'));
  } });

ana({ sec: 'time',
  t: T('فرق اختفت من البيانات قبل 2000 ولم تعد', 'Teams that left the data before 2000 and never returned'),
  s: T('كل فريق آخر ظهور له قبل 2000، وعدد مبارياته، ونصيبه من البيانات.',
    'Every team whose last appearance falls before 2000, its match count, and its share of the data.'),
  ex: { w: T('بيحدد آخر سنة لكل فريق، ويفصل اللي اختفى قبل 2000.',
      'It finds each team’s last year and separates those that vanished before 2000.'),
    a: T('زي ما تلاقي أسماء شركات في كشف قديم اختفت من السوق.',
      'Like finding company names in an old ledger that no longer exist.'),
    s: T('أكبر سنة لكل فريق في الصفوف، وحد 2000 كخط فاصل.',
      'The latest year for each team across the rows, with 2000 as the dividing line.'),
    y: T('لو حسبت «أفضل فريق في التاريخ» من غير ما تعرف أن بعض الفرق لم تعد تلعب، المقارنة تبقى غير عادلة.',
      'Ranking the best team of all time without knowing some sides no longer play makes the comparison unfair.') },
  run: function () {
    var last = {}, n = {};
    M.forEach(function (m) {
      [m[2], m[3]].forEach(function (ti) {
        if (!(ti in last) || m[1] > last[ti]) last[ti] = m[1];
        n[ti] = (n[ti] || 0) + 1;
      });
    });
    var gone = Object.keys(last).filter(function (k) { return last[k] < 2000; })
      .map(function (k) { return { ti: +k, last: last[k], n: n[k] }; })
      .sort(function (a, b) { return b.n - a.n; });
    var matches = gone.reduce(function (a, g) { return a + g.n; }, 0);
    return fig([
      F(t('فرق اختفت قبل 2000', 'Teams gone before 2000'), gone.length, t('فريق', 'teams'), 'of ' + TEAMS.length),
      F(t('مبارياتها', 'Their matches'), fmt(matches), t('مباراة', 'matches'), ''),
      F(t('نصيبها من البيانات', 'Share of the data'), pct(share(matches, M.length)), t('', ''), ''),
      F(t('أكثرها مباريات', 'Busiest of them'), gone.length ? esc(TEAMS[gone[0].ti]) : '—', gone.length ? fmt(gone[0].n) + ' ' + t('مباراة', 'matches') : '', gone.length ? iso(String(gone[0].last)) : '')
    ]) + table([t('الفريق', 'Team'), t('آخر ظهور', 'Last seen'), t('مباريات', 'Matches')], gone.slice(0, 16).map(function (g) {
      return [esc(TEAMS[g.ti]), iso(String(g.last)), fmt(g.n)];
    })) +
      formula('team is gone = its last edition year < 2000\ntheir matches = Σ matches of those teams = ' + matches + ' of ' + M.length) +
      assume(T('الغياب بعد 2000 يعني أن الفريق لم يظهر في أي نسخة بعدها في هذه البيانات، لا أنه انتهى فعلياً في تلك السنة.',
        'Absence after 2000 means the team does not appear in any later edition in this data, not that it formally ceased that year.')) +
      concl(T(gone.length + ' فريقاً آخر ظهور لهم قبل 2000، بمجموع ' + fmt(matches) + ' مباراة (' + pct(share(matches, M.length)) +
        ' من البيانات). أي ترتيب تاريخي للفرق لازم يذكر أن جزءاً كبيراً من السجل يخص فرقاً لم تعد موجودة.',
        gone.length + ' teams last appear before 2000, together ' + fmt(matches) + ' matches (' + pct(share(matches, M.length)) +
        ' of the data). Any all-time ranking has to say that a large part of the record belongs to sides that no longer exist.'));
  } });
