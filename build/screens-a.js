/* ==========================================================================
   Part 3: the overview screen and the series screen
   ========================================================================== */
function totalDraws() { var n = 0; for (var i = 0; i < M.length; i++) if (M[i][6] < 0) n++; return n; }
function totalScored() { var n = 0; for (var i = 0; i < M.length; i++) if (hasScore(M[i])) n++; return n; }
function egyptIdx() { var out = []; for (var i = 0; i < TEAMS.length; i++) if (TEAMS[i] === 'Egypt') out.push(i); return out[0]; }

function viewOverview() {
  var si, rows = [], totM = M.length, totD = totalDraws(), totS = totalScored();
  var egypt = egyptIdx(), egSports = [];
  var spans = [];
  for (si = 0; si < SP.length; si++) {
    var ys = editionYears(si), teams = teamsInSport(si), g = D.gaps[SP[si].id] || { years: [] };
    rows.push([esc(t(SP[si].ar, SP[si].en)), esc(t(SP[si].comp_ar, SP[si].comp_en)),
      ys.length, iso(ys[0] + '–' + ys[ys.length - 1]), BYSPORT[si].length, teams.length,
      g.years.length ? '<span class="badge warn">' + iso(g.years.join(', ')) + '</span>' : '<span class="mut">—</span>']);
    spans.push(BYSPORT[si].length);
    if (egypt >= 0 && teamRecord(si, egypt).p > 0) egSports.push(si);
  }
  var bigSi = spans.indexOf(Math.max.apply(null, spans));
  var maxSi = 0, maxV = 0;
  var perYear = {}, y;
  for (var i = 0; i < M.length; i++) perYear[M[i][1]] = (perYear[M[i][1]] || 0) + 1;
  var y0 = D.meta.years[0], y1 = D.meta.years[1], pts = [];
  for (y = y0; y <= y1; y++) pts.push([y, perYear[y] || null]);

  var h = '<h1>' + t('بيانات مباريات الرياضات الجماعية', 'Team ball sports match score dataset') + '</h1>' +
    '<p class="mut">' + t('ستة آلاف ومئة وخمسة عشر مباراة من 161 نسخة في 12 رياضة، من الألعاب الأولمبية وكؤوس العالم، حسبما نشرها فريق جامعة ليهاي على Mendeley Data.',
      'Six thousand one hundred and fifteen matches from 161 editions of 12 sports, taken from the Olympic Games and World Cups as published by the Lehigh University team on Mendeley Data.') + '</p>';

  h += '<div class="kpis">' +
    kpi(t('المباريات', 'Matches'), fmt(totM), t('في الملفات الاثني عشر', 'across the twelve files')) +
    kpi(t('الرياضات', 'Sports'), SP.length, t('كلها مسابقات دولية للرجال', 'all men’s international competitions')) +
    kpi(t('النسخ', 'Editions'), D.meta.editions, t('سنة رياضة واحدة', 'sport-editions')) +
    kpi(t('أسماء الفرق', 'Team names'), TEAMS.length, t('بعد تصحيح الأسماء', 'after name correction')) +
    kpi(t('المدى الزمني', 'Year span'), iso(y0 + '–' + y1), t('أقدمها هوكي الجليد', 'ice hockey is the oldest')) +
    kpi(t('مباريات مصر', 'Egypt’s matches'), fmt(egSports.reduce(function (a, s) { return a + teamRecord(s, egypt).p; }, 0)),
      t('في ' + egSports.length + ' رياضات', 'in ' + egSports.length + ' sports')) +
    '</div>';

  h += '<div class="card"><h3>' + t('أربع جمل محسوبة من الأرقام', 'Four sentences computed from the numbers') + '</h3>' +
    '<p>' + t('أكبر ملف هو ' + SP[bigSi].ar + ' بـ ' + fmt(spans[bigSi]) + ' مباراة (' + pct(spans[bigSi] / totM) + ' من المجموع)، وأصغرها ' +
      SP[spans.indexOf(Math.min.apply(null, spans))].ar + ' بـ ' + fmt(Math.min.apply(null, spans)) + ' مباراة.',
      'The largest file is ' + SP[bigSi].en + ' with ' + fmt(spans[bigSi]) + ' matches (' + pct(spans[bigSi] / totM) + ' of the total), the smallest is ' +
      SP[spans.indexOf(Math.min.apply(null, spans))].en + ' with ' + fmt(Math.min.apply(null, spans)) + '.') + '</p>' +
    '<p>' + t('من ' + fmt(totM) + ' مباراة، ' + fmt(totD) + ' انتهت بالتعادل (' + pct(totD / totM) + ')، و' + fmt(totS) +
      ' مباراة لها نتيجة رقمية (' + pct(totS / totM) + '). الباقي ' + fmt(totM - totS) + ' مباراة كريكيت بلا نتيجة رقمية في المصدر.',
      'Of ' + fmt(totM) + ' matches, ' + fmt(totD) + ' ended level (' + pct(totD / totM) + ') and ' + fmt(totS) +
      ' carry a numeric score (' + pct(totS / totM) + '). The remaining ' + fmt(totM - totS) + ' are cricket matches with no numeric score in the source.') + '</p>' +
    '<p>' + t('مصر تظهر في ' + egSports.length + ' رياضات: ' + egSports.map(function (s) { return SP[s].ar; }).join('، ') + '.',
      'Egypt appears in ' + egSports.length + ' sports: ' + egSports.map(function (s) { return SP[s].en; }).join(', ') + '.') + '</p>' +
    '<p>' + t('الملف لا يحتوي أي مباراة كرة قدم بعد 2014، ولا أي نسخة كرة يد أولمبية 2004، ولا كرة ماء 1987–1997 — وكلها مذكورة بالاسم في شاشة المصادر.',
      'The dataset holds no soccer match after 2014, no 2004 Olympic handball, and no water polo from 1987 to 1997 — each is named on the sources screen.') + '</p>' +
    ex({
      w: T('الشاشة دي بتلخص حجم البيانات وتغطيتها: كام مباراة، كام رياضة، كام نسخة، وأي سنين ناقصة.',
        'This screen summarises the size and coverage of the dataset: how many matches, sports and editions, and which years are missing.'),
      a: T('زي ما تبص على فاتورة مشتريات: الأول بتشوف الإجمالي، وبعدين بتتأكد إن كل صنف موجود وبكام.',
        'Like looking at a shopping receipt: first the total, then a check that every line is actually there.'),
      s: T('كل الأرقام محسوبة من ملفات CSV الاثني عشر المنشورة في Mendeley Data، نسخة 2.',
        'Every number is computed from the twelve CSV files published on Mendeley Data, version 2.'),
      y: T('قبل أي تحليل، لازم تعرف البيانات بتغطي إيه ومش بتغطي إيه، وإلا هتستنتج من نص الصورة. لو رقم هنا يختلف عن العدد المنشور في ورقة البيانات الأصلية، ده بيبان في التحليل رقم 1.',
        'Before any analysis you need to know what the data covers and what it does not, otherwise you reason from half a picture. If a number here differed from the count printed in the original data article, analysis 1 would show it.')
    }) + '</div>';

  h += '<div class="card"><h3>' + t('المباريات لكل رياضة', 'Matches per sport') + '</h3>' +
    barChart({ items: SP.map(function (s, i) { return { label: t(s.ar, s.en), value: BYSPORT[i].length, color: i === bigSi ? '#0c6b5e' : '#4f8f86' }; }), lw: 150 }) +
    cap(t('الرقم بجانب كل عمود هو عدد المباريات في ملف تلك الرياضة. المصدر: الملفات الاثني عشر، كل الصفحات.',
      'The number beside each bar is the match count in that sport’s file. Source: the twelve files, all rows.')) +
    ex({ w: T('عدد المباريات المسجلة في كل رياضة.', 'The number of recorded matches in each sport.'),
      a: T('زي ما تعد عدد الماتشات في كل بطولة على حدة، مش كلهم مع بعض.',
        'Like counting the games in each competition separately instead of all at once.'),
      s: T('عمود واحد لكل ملف من الملفات الاثني عشر، بعد استبعاد سطر العنوان.',
        'One count per source file, after dropping the header row.'),
      y: T('الرياضة اللي فيها مباريات أكتر بتدي أرقام أوثق، والرياضة اللي فيها مباريات قليلة لازم تتحسب بحذر.',
        'A sport with more matches gives more stable numbers; a sport with few matches needs care.') }) + '</div>';

  h += '<div class="card"><h3>' + t('المباريات في كل سنة عبر الرياضات الاثني عشر', 'Matches per year across all twelve sports') + '</h3>' +
    lineChart({ series: [{ name: t('مباريات', 'Matches'), color: '#0c6b5e', pts: pts }], h: 300, yl: t('مباريات في السنة', 'Matches in the year') }) +
    cap(t('الخط بيقف في السنين اللي مفيش فيها أي مباراة في الملفات، مش بيوصل بين النقطتين — يعني الفراغ فراغ فعلاً.',
      'The line stops in years with no matches at all instead of bridging them, so a break is a real absence.')) +
    ex({ w: T('عدد المباريات في كل سنة ميلادية، مجموع الرياضات الاثني عشر.',
      'The number of matches in each calendar year, summed over the twelve sports.'),
      a: T('زي رسم بياني لحضورك في الجيم على مدى سنين: السنين اللي مش رحت فيها مش صفر، هي فراغ.',
        'Like a chart of your gym attendance over the years: the years you did not go are not zeros, they are gaps.'),
      s: T('كل صف في كل ملف بيحمل سنة النسخة، والمجموع لكل سنة على حدة.',
        'Every row in every file carries its edition year; the counts are grouped by that year.'),
      y: T('بيوضح إن البيانات مش موزعة بالتساوي: السبعينات والتسعينات فيهم نسخ أكتر من فترات تانية.',
        'It shows the data is not evenly spread: the 1970s and 1990s hold more editions than other periods.') }) + '</div>';

  h += '<div class="card"><h3>' + t('تغطية كل رياضة: النسخ والفرق والسنين الناقصة', 'Coverage per sport: editions, teams and named gaps') + '</h3>' +
    table([t('الرياضة', 'Sport'), t('البطولة', 'Competition'), t('نسخ', 'Editions'), t('من–إلى', 'From–to'),
      t('مباريات', 'Matches'), t('فرق', 'Teams'), t('سنين ناقصة', 'Gaps')], rows) +
    cap(t('عمود «سنين ناقصة» بيسمّي السنوات الغائبة. مفيش أي تخمين أو تعويض لسنة ناقصة في التطبيق كله.',
      'The gaps column names the missing years. Nothing in this app estimates or fills a missing year.')) +
    ex({ w: T('لكل رياضة: عدد النسخ، أول وآخر سنة، عدد المباريات، عدد أسماء الفرق، والسنين الغائبة.',
      'For each sport: number of editions, first and last year, match count, distinct team names, and the years that are missing.'),
      a: T('زي جدول المحتويات في كتاب: بتعرف منه إيه الموجود وإيه الصفحات الممزقة.',
        'Like a book’s table of contents: it tells you what is there and which pages are torn out.'),
      s: T('قائمة السنين الغائبة مأخوذة من قسم القيود في ورقة البيانات نفسها، مش محسوبة بالتخمين.',
        'The list of missing years comes from the limitations section of the data article itself, not from guesswork.'),
      y: T('السنين الناقصة بتغيّر ترتيب الفرق لو تجاهلتها، فبتتسمّى هنا عشان تفضل ظاهرة في كل تحليل.',
        'Missing years change how teams rank if you ignore them, so they are named here and stay visible in every analysis.') }) + '</div>';

  /* Egypt block */
  var egRows = egSports.map(function (s) {
    var r = teamRecord(s, egypt);
    return [esc(t(SP[s].ar, SP[s].en)), r.p, r.w, r.d, r.l, pct(r.w / r.p),
      Object.keys(r.yrs).map(Number).sort().join(', ')];
  });
  h += '<div class="card"><h3>' + t('مصر أولاً: سجل مصر في كل رياضة', 'Egypt first: Egypt’s record in every sport') + '</h3>' +
    (egRows.length ? table([t('الرياضة', 'Sport'), t('مباريات', 'Played'), t('فوز', 'Won'), t('تعادل', 'Drawn'),
      t('خسارة', 'Lost'), t('نسبة الفوز', 'Win share'), t('سنوات الظهور', 'Years')], egRows)
      : '<p>' + t('مصر غير موجودة في هذه البيانات.', 'Egypt is not in this dataset.') + '</p>') +
    '<p class="small mut">' + t('الترتيب أبجدي داخل الرياضة، وليس ترتيب قوة. النسبة محسوبة من المباريات اللي ليها نتيجة معروفة فقط.',
      'Order inside a sport is by the source file, not by strength. The share is computed only from matches with a known result.') + '</p>' +
    '<p class="small mut">' + t('سطر كرة السلة يعدّ صفوف الملف، ولا يقدّم سجل مصر: الملف يحمل 20 مباراة لعبتها مصر من 39، وأربع مشاركات من سبع (1936 و1948 و1952 غائبة). سجل مصر الأولمبي في كرة السلة في أطلس كرة السلة الأولمبية للرجال، لا هنا.',
      'The basketball row counts rows in the file; it does not give Egypt’s record: the file holds 20 of the 39 matches Egypt played, and four of its seven appearances (1936, 1948 and 1952 are absent). Egypt’s Olympic basketball record is in the Men’s Olympic Basketball Atlas, not here.') + '</p>' +
    ex({ w: T('لكل رياضة تظهر فيها مصر: عدد المباريات والفوز والتعادل والخسارة ونسبة الفوز والسنوات.',
      'For each sport Egypt appears in: matches played, won, drawn, lost, win share, and the years.'),
      a: T('زي كشف حساب لاعب: مش بس كام ماتش لعب، لكن كام كسب فيهم.',
        'Like a player’s record sheet: not only how many games, but how many were won.'),
      s: T('صفوف الملفات التي يكون فيها اسم مصر هو الفريق الأول أو الثاني، بعد تصحيح الأسماء (المصدر يكتب Egypt في كل الصفوف).',
        'Rows where Egypt is team 1 or team 2, after name correction (the source writes Egypt in every row).'),
      y: T('عشان أي مقارنة مع دول تانية تبدأ من رقم مصر الحقيقي مش من انطباع.',
        'So that any comparison with other countries starts from Egypt’s actual record, not an impression.') }) + '</div>';

  return h;
}
function kpi(k, v, u) {
  return '<div class="kpi"><div class="k">' + k + '</div><div class="v">' + v + '</div><div class="u">' + u + '</div></div>';
}

/* ==========================================================================
   Series screen: one sport at a time, by edition
   ========================================================================== */
var SERIES_METRICS = [
  { id: 'matches', ar: 'عدد المباريات', en: 'Matches per edition' },
  { id: 'score', ar: 'متوسط مجموع النقاط في المباراة', en: 'Average total score per match' },
  { id: 'draws', ar: 'نسبة التعادل', en: 'Share of drawn matches' },
  { id: 'teams', ar: 'عدد الفرق المشاركة', en: 'Teams taking part' },
  { id: 'teamwins', ar: 'انتصارات فريق مختار', en: 'Wins by a chosen team' },
  { id: 'teampct', ar: 'نسبة فوز فريق مختار', en: 'Win share of a chosen team' }
];

function seriesValue(si, yr, metric, team) {
  var rows = BYSPORT[si].filter(function (m) { return m[1] === yr; });
  if (metric === 'matches') return rows.length;
  if (metric === 'score') {
    var sc = rows.filter(hasScore).map(function (m) { return m[4] + m[5]; });
    return sc.length ? mean(sc) : null;
  }
  if (metric === 'draws') return rows.length ? rows.filter(isDraw).length / rows.length : null;
  if (metric === 'teams') return uniq(rows.reduce(function (a, m) { return a.concat([m[2], m[3]]); }, [])).length;
  if (metric === 'teamwins') {
    if (team < 0) return null;
    return rows.filter(function (m) { return m[6] === team; }).length;
  }
  if (metric === 'teampct') {
    if (team < 0) return null;
    var mine = rows.filter(function (m) { return m[2] === team || m[3] === team; });
    return mine.length ? mine.filter(function (m) { return m[6] === team; }).length / mine.length : null;
  }
  return null;
}

function viewSeries() {
  var si = SPT[state.series.sport], met = state.series.metric, team = state.series.team;
  var ys = editionYears(si), g = D.gaps[SP[si].id] || { years: [], ar: '', en: '' };
  var pts = ys.map(function (y) { return [y, seriesValue(si, y, met, team)]; });
  var isPct = met === 'draws' || met === 'teampct';
  var fv = function (v) { return isPct ? pct(v) : fmt(v, met === 'score' ? 2 : 0); };

  var h = '<h1>' + t('السلاسل الزمنية', 'Series by edition') + '</h1>' +
    '<p class="mut">' + t('رياضة واحدة، نسخة بنسخة. السنين اللي مفيش فيها نسخة بتفضل فراغ في الرسم وفي الجدول.',
      'One sport, edition by edition. Years with no edition stay gaps in both the chart and the table.') + '</p>';

  h += '<div class="card"><div class="controls">' +
    '<div class="fld"><label for="serSport">' + t('الرياضة', 'Sport') + '</label><select id="serSport">' +
    SP.map(function (s, i) { return '<option value="' + s.id + '"' + (i === si ? ' selected' : '') + '>' + esc(t(s.ar, s.en)) + '</option>'; }).join('') +
    '</select></div>' +
    '<div class="fld"><label for="serMetric">' + t('المقياس', 'Measure') + '</label><select id="serMetric">' +
    SERIES_METRICS.map(function (m) { return '<option value="' + m.id + '"' + (m.id === met ? ' selected' : '') + '>' + esc(t(m.ar, m.en)) + '</option>'; }).join('') +
    '</select></div>' +
    '<div class="fld"><label for="serTeam">' + t('الفريق (للمقياسين الأخيرين)', 'Team (last two measures)') + '</label><select id="serTeam">' +
    '<option value="-1">' + t('— بدون —', '— none —') + '</option>' +
    teamsInSport(si).sort(function (a, b) { return TEAMS[a].localeCompare(TEAMS[b]); }).map(function (ti) {
      return '<option value="' + ti + '"' + (ti === team ? ' selected' : '') + '>' + esc(TEAMS[ti]) + '</option>';
    }).join('') + '</select></div>' +
    '<button class="dl" type="button" id="serCsv">' + t('تنزيل CSV', 'Download CSV') + '</button>' +
    '</div>' +
    '<p class="hint">' + t('المصدر: ملف ' + iso(SP[si].id) + ' — ' + ys.length + ' نسخة من ' + iso('' + ys[0]) + ' إلى ' + iso('' + ys[ys.length - 1]) + '.',
      'Source: file ' + SP[si].id + ' — ' + ys.length + ' editions from ' + ys[0] + ' to ' + ys[ys.length - 1] + '.') + '</p>' +
    lineChart({ series: [{ name: t(SERIES_METRICS.filter(function (m) { return m.id === met; })[0].ar, SERIES_METRICS.filter(function (m) { return m.id === met; })[0].en), color: '#0c6b5e', pts: pts }], h: 320 }) +
    cap(t('كل نقطة = نسخة واحدة. الفراغ في الخط = سنة بلا نسخة في هذا الملف.',
      'Each dot is one edition. A break in the line is a year with no edition in this file.')) +
    ex({ what: [t('بيقيس المقياس اللي تختاره في كل نسخة من نسخ البطولة، سنة بسنة.',
      'It measures the chosen quantity in every edition of the competition, year by year.')],
      ana: [t('زي ما تتابع درجة حرارة حد كل يوم على مدار شهر: المهم مش رقم واحد، لكن الشكل والاتجاه والانقطاعات.',
        'Like following someone’s temperature every day for a month: the single number matters less than the shape, the direction and the breaks.')],
      src: [t('السنين جاية من عمود سنة النسخة في ملف الرياضة، والقيم محسوبة من صفوف نفس السنة.',
        'Years come from the edition-year column of that sport’s file, and the values are computed from the rows of the same year.')],
      why: [t('الاتجاه على مدى النسخ بيقول إذا كانت البطولة بتكبر أو بتصغر، وإذا كان اللعب بقى أسرع أو أبطأ.',
        'The trend across editions shows whether the competition is growing or shrinking and whether play became faster or slower.')] }) + '</div>';

  var trows = ys.map(function (y) {
    var v = seriesValue(si, y, met, team);
    var row = [y, BYSPORT[si].filter(function (m) { return m[1] === y; }).length];
    if (met !== 'matches') row.push(v == null ? '<span class="mut">—</span>' : fv(v));
    return row;
  });
  h += '<div class="card"><h3>' + t('الجدول، سنة بسنة', 'The table, year by year') + '</h3>' +
    table(met === 'matches'
      ? [t('النسخة', 'Edition'), t('مباريات', 'Matches')]
      : [t('النسخة', 'Edition'), t('مباريات', 'Matches'), t('القيمة المقاسة', 'Measured value')], trows) +
    (g.years.length ? '<p class="small">' + badge(t('سنين ناقصة', 'Named gaps'), 'warn') + ' ' + iso(g.years.join(', ')) + ' — ' + t(g.ar, g.en) + '</p>' : '') +
    (g.ar && !g.years.length ? '<p class="small">' + badge(t('ملاحظة على النسخ', 'Edition note'), 'warn') + ' ' + t(g.ar, g.en) + '</p>' : '') +
    '<p class="small mut">' + t('السنوات الغائبة مش موجودة في الجدول أصلاً، ومش متخمنة ولا متصلة بخط.',
      'Missing years are simply absent from the table; they are not estimated and not joined by the line.') + '</p></div>';
  return h;
}
