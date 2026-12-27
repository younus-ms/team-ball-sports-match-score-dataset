/* ==========================================================================
   Section 2 — Egypt first (analyses 10-19)
   ========================================================================== */
sec('egypt', 'مصر أولاً', 'Egypt first');

function egIn(si) { return teamByName(si, 'Egypt'); }
function egSports() { var out = []; SP.forEach(function (s, i) { var ti = egIn(i); if (ti >= 0 && teamRecord(i, ti).p) out.push(i); }); return out; }

/* A country-in-one-sport analysis, shared by the Egypt cards. */
function countryAna(si, nm, secId, titleAr, titleEn, subAr, subEn, whyAr, whyEn) {
  ana({ sec: secId,
    t: T(titleAr, titleEn), s: T(subAr, subEn),
    ex: { w: T('بيجمع كل مباريات ' + nm + ' في ' + SP[si].ar + ': كام لعب، وكام كسب وتعادل وخسر، وكم سجل وكم دخل مرماه.',
        'It collects every ' + nm + ' match in ' + SP[si].en + ': played, won, drawn, lost, and how much it scored and conceded.'),
      a: T('زي كشف حساب لفريق في بطولة واحدة: المباريات والفوز والخسارة والنقاط.',
        'Like a team’s account sheet in one competition: games, wins, losses and points.'),
      s: T('صفوف ملف ' + SP[si].id + ' التي يكون فيها ' + nm + ' هو الفريق الأول أو الثاني، بعد تصحيح الأسماء، وبالنتيجة المصححة.',
        'Rows of the ' + SP[si].id + ' file where ' + nm + ' is team 1 or team 2, after name correction and with the corrected result.'),
      y: T(whyAr, whyEn) },
    run: function () {
      var ti = teamByName(si, nm), r = teamRecord(si, ti), ys = Object.keys(r.yrs).map(Number).sort();
      if (ti < 0) return note(t(nm + ' لا يظهر في ' + SP[si].ar + '.', nm + ' does not appear in ' + SP[si].en + '.'));
      return fig([
        F(t('مباريات', 'Matches'), r.p, t('مباراة', 'matches'), prov(si, ys)),
        F(t('فوز', 'Won'), r.w, t('مباراة', 'matches'), pct(share(r.w, r.p))),
        F(t('تعادل', 'Drawn'), r.d, t('مباراة', 'matches'), pct(share(r.d, r.p))),
        F(t('خسارة', 'Lost'), r.l, t('مباراة', 'matches'), pct(share(r.l, r.p))),
        F(t('سجل', 'Scored'), fmt(r.gf), t('نقطة', 'points'), 'sum of own scores'),
        F(t('دخل مرماه', 'Conceded'), fmt(r.ga), t('نقطة', 'points'), 'sum of opponent scores'),
        F(t('نسبة الفوز', 'Win share'), pct(share(r.w, r.p)), t('', ''), r.w + ' / ' + r.p),
        F(t('سنوات الظهور', 'Years'), ys.length, t('نسخة', 'editions'), ys.join(', '))
      ]) + formula('win share = wins / matches = ' + r.w + ' / ' + r.p + ' = ' + pct(share(r.w, r.p)) +
        '\nscoring rate = scored / matches = ' + r.gf + ' / ' + r.p + ' = ' + (r.gf / r.p).toFixed(2) +
        '\nconceding rate = ' + r.ga + ' / ' + r.p + ' = ' + (r.ga / r.p).toFixed(2)) +
        assume(T('كل مباراة لها نفس الوزن، بلا ترجيح بعدد النسخ أو قوة الخصم. التعادل يُحسب لا فوزاً ولا خسارة.',
          'Every match carries the same weight, with no adjustment for edition or opponent strength. A draw counts as neither a win nor a loss.')) +
        concl(T(nm + ' لعب ' + r.p + ' مباراة في ' + SP[si].ar + ' بين ' + ys[0] + ' و' + ys[ys.length - 1] + ': فاز في ' + r.w +
          ' (' + pct(share(r.w, r.p)) + ') وتعادل في ' + r.d + ' وخسر ' + r.l + '.',
          nm + ' played ' + r.p + ' matches in ' + SP[si].en + ' between ' + ys[0] + ' and ' + ys[ys.length - 1] + ': ' + r.w +
          ' wins (' + pct(share(r.w, r.p)) + '), ' + r.d + ' draws and ' + r.l + ' defeats.'));
    } });
}

ana({ sec: 'egypt',
  t: T('مصر في البيانات: خمس رياضات و172 مباراة', 'Egypt in the data: five sports and 172 matches'),
  s: T('مصر موجودة في الكريكيت؟ في الرجبي؟ الجواب: لا. هذه هي الرياضات الخمس التي تظهر فيها مصر فعلاً.',
    'Is Egypt in the cricket file? In rugby? No. These are the five sports where Egypt actually appears.'),
  ex: { w: T('بيعد مباريات مصر في كل رياضة من الاثني عشر ويجمعها.', 'It counts Egypt’s matches in each of the twelve sports and adds them up.'),
    a: T('زي ما تدور على اسم شركة في فهارس 12 ملف، وتلاقيها في خمسة بس.',
      'Like searching for a company name across twelve files and finding it in only five.'),
    s: T('البحث عن اسم Egypt في الفريق الأول والثاني في كل ملف.', 'Searching for Egypt in team 1 and team 2 of every file.'),
    y: T('المقارنة مع دول تانية لازم تكون في نفس الرياضات، وإلا بتبقى مقارنة بين حاجتين مختلفتين.',
      'Comparing with other countries has to happen in the same sports, otherwise it compares unlike things.') },
  run: function () {
    var list = egSports(), tot = 0, w = 0, d = 0, l = 0, rows = [];
    list.forEach(function (si) {
      var r = teamRecord(si, egIn(si));
      tot += r.p; w += r.w; d += r.d; l += r.l;
      rows.push([esc(t(SP[si].ar, SP[si].en)), r.p, r.w, r.d, r.l, pct(share(r.w, r.p))]);
    });
    var absent = SP.filter(function (s, i) { return list.indexOf(i) < 0; }).map(function (s) { return t(s.ar, s.en); });
    return fig([
      F(t('رياضات تظهر فيها مصر', 'Sports with Egypt'), list.length + ' / ' + SP.length, t('', ''), ''),
      F(t('مباريات مصر', 'Egypt’s matches'), fmt(tot), t('مباراة', 'matches'), ''),
      F(t('فوز / تعادل / خسارة', 'W / D / L'), w + ' / ' + d + ' / ' + l, t('', ''), ''),
      F(t('نسبة الفوز الكلية', 'Overall win share'), pct(share(w, tot)), t('', ''), w + ' / ' + tot)
    ]) + table([t('الرياضة', 'Sport'), t('لعب', 'P'), t('فاز', 'W'), t('تعادل', 'D'), t('خسر', 'L'), t('نسبة الفوز', 'Win share')], rows) +
      '<p class="small">' + badge(t('غائبة', 'Absent')) + ' ' + absent.join('، ') + '</p>' +
      formula('sports with Egypt = ' + list.length + ' of ' + SP.length +
        '\nmatches = ' + list.map(function (si) { return teamRecord(si, egIn(si)).p; }).join(' + ') + ' = ' + tot +
        '\noverall win share = ' + w + ' / ' + tot + ' = ' + pct(share(w, tot))) +
      assume(T('جمع المباريات عبر رياضات مختلفة مسموح لأنه عدّ مباريات وانتصارات، وليس جمع نقاط من وحدات تسجيل مختلفة.',
        'Adding matches across sports is allowed because it counts games and wins, not points from different scoring units.')) +
      concl(T('مصر تظهر في ' + list.length + ' رياضات من ' + SP.length + '، بإجمالي ' + fmt(tot) + ' مباراة ونسبة فوز ' + pct(share(w, tot)) +
        '. النسبة الكلية مش مؤشر قوة لأنها تخلط رياضات بأحجام مختلفة؛ المقارنة الصحيحة داخل كل رياضة على حدة.',
        'Egypt appears in ' + list.length + ' of the ' + SP.length + ' sports with ' + fmt(tot) + ' matches and a ' + pct(share(w, tot)) +
        ' win share. The overall share is not a strength measure because it mixes sports of different sizes; the fair comparison is inside each sport.'));
  } });

countryAna(SPT.soccer, 'Egypt', 'egypt',
  'مصر في كأس العالم لكرة القدم: أربع مباريات في نسختين', 'Egypt at the FIFA World Cup: four matches in two editions',
  'كل مباريات مصر في كأس العالم داخل هذه البيانات، بسنواتها وخصومها ونتائجها.',
  'Every Egypt match at the World Cup inside this dataset, with years, opponents and results.',
  'مصر ظهرت في 1934 و1990 فقط داخل هذا الملف، لأن الملف ينتهي عند نسخة 2014.',
  'Egypt appears only in 1934 and 1990 inside this file, because the file stops at the 2014 edition.');

ana({ sec: 'egypt',
  t: T('مصر في كأس العالم: كل مباراة بالاسم والنتيجة', 'Egypt at the World Cup: every match, named'),
  s: T('قائمة كاملة، لأن العدد صغير ويستحق السرد الكامل بدل النِسب.', 'The complete list, because the number is small enough to name every match.'),
  ex: { w: T('بيسرد كل مباراة لمصر في كأس العالم بالخصم والنتيجة والسنة.',
      'It lists every Egypt match at the World Cup with opponent, score and year.'),
    a: T('زي ما تفتح صفحة نتائج فريق في بطولة وتقراها سطراً سطراً.',
      'Like opening a team’s results page in a tournament and reading it line by line.'),
    s: T('صفوف ملف كرة القدم التي فيها مصر، بعد تصحيح النتيجة.',
      'Soccer rows containing Egypt, after result correction.'),
    y: T('الأرقام الصغيرة لازم تُقرأ كاملة، لأن نسبة من أربع مباريات تتغير بشكل حاد بأي تصحيح.',
      'Small counts must be read in full, because a share of four matches swings sharply with any correction.') },
  run: function () {
    var si = SPT.soccer, ti = egIn(si), rows = [], w = 0, d = 0, l = 0;
    BYSPORT[si].forEach(function (m) {
      if (m[2] !== ti && m[3] !== ti) return;
      var home = m[2] === ti, opp = home ? m[3] : m[2], gf = home ? m[4] : m[5], ga = home ? m[5] : m[4];
      var res = m[6] === ti ? t('فوز', 'won') : (m[6] < 0 ? t('تعادل', 'drew') : t('خسارة', 'lost'));
      if (m[6] === ti) w++; else if (m[6] < 0) d++; else l++;
      rows.push([m[1], esc(TEAMS[opp]), gf + '–' + ga, res]);
    });
    return table([t('النسخة', 'Edition'), t('الخصم', 'Opponent'), t('النتيجة', 'Score'), t('النتيجة النهائية', 'Result')], rows) +
      fig([
        F(t('مباريات', 'Matches'), rows.length, t('مباراة', 'matches'), prov(si, [1934, 1990])),
        F(t('فوز', 'Won'), w, t('', ''), ''),
        F(t('تعادل', 'Drawn'), d, t('', ''), ''),
        F(t('خسارة', 'Lost'), l, t('', ''), ''),
        F(t('نقاط FIFA (3 للفوز)', 'FIFA points (3 per win)'), w * 3 + d, t('نقطة', 'points'), '3W + 1D')
      ]) + formula('points = 3 × wins + 1 × draws = 3 × ' + w + ' + ' + d + ' = ' + (w * 3 + d) +
        '\npoints per match = ' + (w * 3 + d) + ' / ' + rows.length + ' = ' + ((w * 3 + d) / rows.length).toFixed(2)) +
      assume(T('نظام النقاط الحديث (3 للفوز) مطبق على كل النسخ للمقارنة فقط؛ لم يكن معمولاً به في 1934.',
        'The modern 3-point system is applied to every edition for comparability only; it was not in use in 1934.')) +
      concl(T('مصر لعبت ' + rows.length + ' مباريات في كأس العالم داخل هذه البيانات: ' + w + ' فوز و' + d + ' تعادل و' + l + ' خسارة. ' +
        'نسخة 2018 غير موجودة لأن الملف ينتهي عند 2014، فأي حديث عن «مصر في كأس العالم» بناءً على هذه البيانات ناقص بالضرورة.',
        'Egypt played ' + rows.length + ' World Cup matches in this dataset: ' + w + ' wins, ' + d + ' draws and ' + l + ' defeats. ' +
        'The 2018 edition is absent because the file stops at 2014, so any statement about Egypt at the World Cup drawn from this data is necessarily partial.'));
  } });

countryAna(SPT.handball, 'Egypt', 'egypt',
  'مصر في كرة اليد الأولمبية: أكثر رياضة تلعبها مصر هنا', 'Egypt in Olympic handball: the sport Egypt plays most here',
  '38 مباراة في ست نسخ أولمبية — أكبر حضور مصري في كرة اليد داخل هذه البيانات.',
  '38 matches across six Olympic editions — Egypt’s largest handball presence in this dataset.',
  'كرة اليد هي أكثر رياضة ظهرت فيها مصر بعد الكرة الطائرة، وهي المكان الأنسب لمقارنة مصر بأوروبا.',
  'Handball is where Egypt meets European opposition most often, which makes it the best place to compare Egypt with Europe.');

countryAna(SPT.volleyball, 'Egypt', 'egypt',
  'مصر في كأس العالم للكرة الطائرة: 78 مباراة', 'Egypt in the Volleyball World Cup: 78 matches',
  'أكبر عدد مباريات لمصر في أي رياضة داخل هذه البيانات، في ثماني نسخ.',
  'The largest number of Egypt matches in any sport here, across eight editions.',
  'العدد الكبير يجعل نسبة الفوز هنا أكثر استقراراً إحصائياً من كرة القدم بأربع مباريات.',
  'The larger count makes the win share here far more stable than the four-match soccer record.');

/* Basketball: the file is not one tournament. Four editions carry rows for teams
   that were not in that year's men's Olympic draw — the women's tournament of the
   same Games. Named once here, used by the coverage analysis below and by the
   mixing analysis in the teams section. */
var BB_MIXED = {
  1976: ['Bulgaria'],
  1980: ['Hungary'],
  1984: ['South Korea'],
  2004: ['Brazil', 'Czech Republic', 'Japan', 'Nigeria', 'Russia', 'South Korea']
};
function bbMixedRows() {
  var si = SPT.basketball, out = [];
  BYSPORT[si].forEach(function (m) {
    var set = BB_MIXED[m[1]];
    if (!set) return;
    var a = TEAMS[m[2]], b = TEAMS[m[3]];
    if (set.indexOf(a) >= 0 || set.indexOf(b) >= 0) out.push(m);
  });
  return out;
}

/* What this file holds for Egypt, and what it does not. The win-loss record is
   deliberately not stated here: that question belongs to the men's Olympic
   basketball atlas, which counts all seven appearances from 1936 to 1988. */
ana({ sec: 'egypt',
  t: T('مصر في ملف كرة السلة: 24 صفاً مقابل 39 مباراة لعبتها',
    'Egypt in the basketball file: 24 rows against the 39 matches it played'),
  s: T('الملف يبدأ 1964 ويحمل 4 من مشاركات مصر السبع. سجل الفوز والخسارة ليس هنا؛ ده تحليل تغطية.',
    'The file starts in 1964 and holds four of Egypt’s seven appearances. The win-loss record is not here; this is a coverage analysis.'),
  ex: { w: T('بيعد صفوف مصر في ملف كرة السلة، ويفصل المباريات الملعوبة عن النتائج الإدارية، ويقارنها بعدد المباريات اللي لعبتها مصر فعلاً في الأولمبياد.',
      'It counts Egypt’s rows in the basketball file, separates played matches from awarded results, and compares them with the matches Egypt actually played at the Olympics.'),
    a: T('زي ما تعُد صور رحلة في تليفونك وتلاقي 20 صورة من 39، فمش تقول إن الرحلة كانت 20 صورة.',
      'Like counting 20 photos of a trip on your phone and finding that 20 of 39 is what you kept, not what the trip was.'),
    s: T('صفوف ملف basketball اللي فيها Egypt، ومقابلها سجل مصر في كتب النتائج الأولمبية وأولمبياديا من 1936 إلى 1988.',
      'Rows of the basketball file containing Egypt, against Egypt’s record in the official Olympic results books and Olympedia from 1936 to 1988.'),
    y: T('عشان الفرق بين «البيانات فيها كام صف» و«مصر لعبت كام مباراة» هو الفرق بين رقم تغطية وسجل، والخلط بينهم بيعطي نتيجة غلط.',
      'Because “how many rows the data holds” and “how many matches Egypt played” are a coverage figure and a record, and mixing them gives a wrong answer.') },
  run: function () {
    var si = SPT.basketball, ti = teamByName(si, 'Egypt');
    var rows = BYSPORT[si].filter(function (m) { return m[2] === ti || m[3] === ti; });
    var played = rows.filter(hasScore), awarded = rows.filter(isForfeit);
    var yrs = uniq(rows.map(function (m) { return m[1]; })).sort();
    var allYrs = [1936, 1948, 1952, 1972, 1976, 1984, 1988];
    var missing = allYrs.filter(function (y) { return yrs.indexOf(y) < 0; });
    var OFF_APPEARANCES = 7, OFF_PLAYED = 39;
    return fig([
      F(t('صفوف مصر في الملف', 'Egypt rows in the file'), rows.length, t('صفاً', 'rows'), prov(si, yrs)),
      F(t('منها ملعوبة فعلاً', 'of which actually played'), played.length, t('مباراة', 'matches'), 'score present, not 2-0'),
      F(t('منها نتائج إدارية', 'of which awarded 2-0'), awarded.length, t('مباراة', 'matches'), '1976 forfeits'),
      F(t('نسخ في الملف', 'editions held'), yrs.length, t('نسخة', 'editions'), yrs.join(', ')),
      F(t('مشاركات مصر الأولمبية', 'Egypt’s Olympic appearances'), OFF_APPEARANCES, t('نسخة', 'editions'), '1936–1988'),
      F(t('مباريات لعبتها مصر', 'matches Egypt played'), OFF_PLAYED, t('مباراة', 'matches'), 'official results books'),
      F(t('نسبة التغطية', 'coverage of played matches'), pct(played.length / OFF_PLAYED), t('', ''), played.length + ' / ' + OFF_PLAYED)
    ]) + formula('coverage = played rows ÷ matches Egypt played = ' + played.length + ' ÷ ' + OFF_PLAYED +
      ' × 100 = ' + pct(played.length / OFF_PLAYED) +
      '\nmissing editions = ' + missing.join(', ')) +
      assume(T('الصف يُحسب مباراة واحدة. الصفوف 2-0 في 1976 نتائج إدارية لا مباريات ملعوبة، فتُستبعد من البسط. عدد المباريات الملعوبة (39) من كتب النتائج الأولمبية وسجل أولمبياديا: 4 في 1936 و7 في 1948 و6 في 1952 و7 في 1972 وواحدة في 1976 و7 في 1984 و7 في 1988.',
        'A row counts as one match. The four 2-0 rows in 1976 are awarded results, not played matches, so they stay out of the numerator. The 39 played matches come from the official results books and Olympedia: 4 in 1936, 7 in 1948, 6 in 1952, 7 in 1972, one in 1976, 7 in 1984 and 7 in 1988.')) +
      concl(T('الملف يحتفظ بـ' + rows.length + ' صفاً لمصر: ' + played.length + ' مباراة لعبتها و' + awarded.length +
        ' نتائج إدارية، من ' + yrs.length + ' مشاركات من أصل ' + OFF_APPEARANCES + '. الغائب تماماً: ' + missing.join(' و') +
        '. ده رقم تغطية وليس سجلاً: فوز مصر وخسارتها مش في هذه البيانات، والسجل الكامل (7 مشاركات و46 مباراة بين ملعوبة ومُمنوحة) في أطلس كرة السلة الأولمبية للرجال.',
        'The file holds ' + rows.length + ' Egypt rows: ' + played.length + ' matches it played and ' + awarded.length +
        ' awarded results, from ' + yrs.length + ' of its ' + OFF_APPEARANCES + ' appearances. Absent entirely: ' + missing.join(', ') +
        '. That is a coverage figure, not a record: Egypt’s wins and losses are not in this dataset, and the full record (seven appearances, 46 matches played or awarded) is in the Men’s Olympic Basketball Atlas.'));
  } });

countryAna(SPT.futsal, 'Egypt', 'egypt',
  'مصر في كأس العالم لكرة الصالات: 28 مباراة', 'Egypt in the Futsal World Cup: 28 matches',
  'سبع نسخ متتالية من 1996 إلى 2020، وهي أكثر رياضة حديثة تظهر فيها مصر.',
  'Seven consecutive editions from 1996 to 2020, the most recent sport in which Egypt appears.',
  'كرة الصالات تغطي أحدث فترة في البيانات، فسجل مصر فيها أقرب للوضع الحالي.',
  'Futsal covers the most recent period in the data, so Egypt’s record there is closest to the present.');

ana({ sec: 'egypt',
  t: T('مصر: أكبر فوز وأثقل خسارة وحدود الهزائم', 'Egypt: biggest win, heaviest defeat and the margin of losses'),
  s: T('توزيع فروق النتائج في مباريات مصر كلها عبر الرياضات الخمس.',
    'The distribution of score margins across all Egypt matches in the five sports.'),
  ex: { w: T('بيقيس الفرق بين نقاط مصر ونقاط الخصم في كل مباراة، ويستخرج الأكبر والأصغر.',
      'It measures the gap between Egypt’s score and the opponent’s in each match, then takes the extremes.'),
    a: T('زي ما تبص على أعلى مكسب وأكبر خسارة في كشف حساب.',
      'Like looking at the best gain and the worst loss on an account sheet.'),
    s: T('كل مباراة لمصر بنتيجة رقمية، في أي من الرياضات الخمس.',
      'Every Egypt match with a numeric score, in any of the five sports.'),
    y: T('الفروق الكبيرة في رياضة عالية التسجيل (كرة السلة) لا تُقارن بفروق كرة القدم؛ لذلك تُعرض الرياضة مع كل رقم.',
      'Large margins in a high-scoring sport (basketball) are not comparable with soccer margins, so the sport is named with every figure.') },
  run: function () {
    var best = null, worst = null, list = [];
    egSports().forEach(function (si) {
      var ti = egIn(si);
      BYSPORT[si].forEach(function (m) {
        if (!hasScore(m) || (m[2] !== ti && m[3] !== ti)) return;
        var home = m[2] === ti, gf = home ? m[4] : m[5], ga = home ? m[5] : m[4], diff = gf - ga;
        list.push(diff);
        var rec = { d: diff, y: m[1], opp: TEAMS[home ? m[3] : m[2]], gf: gf, ga: ga, s: SP[si] };
        if (!best || diff > best.d) best = rec;
        if (!worst || diff < worst.d) worst = rec;
      });
    });
    var narrow = list.filter(function (x) { return x < 0 && x >= -2; }).length;
    var losses = list.filter(function (x) { return x < 0; }).length;
    return fig([
      F(t('أكبر فوز', 'Biggest win'), best.gf + '–' + best.ga, t('ضد ' + best.opp + '، ' + best.y + '، ' + t(best.s.ar, best.s.en), 'v ' + best.opp + ', ' + best.y + ', ' + best.s.en), ''),
      F(t('أثقل خسارة', 'Heaviest defeat'), worst.gf + '–' + worst.ga, t('ضد ' + worst.opp + '، ' + worst.y + '، ' + t(worst.s.ar, worst.s.en), 'v ' + worst.opp + ', ' + worst.y + ', ' + worst.s.en), ''),
      F(t('خسائر بفارق نقطتين أو أقل', 'Losses by two points or fewer'), narrow + ' / ' + losses, t('', ''), pct(share(narrow, losses))),
      F(t('مباريات بنتيجة رقمية', 'Matches with a score'), list.length, t('مباراة', 'matches'), '')
    ]) + formula('margin = Egypt score − opponent score, per match\nbest = max(margin) = ' + best.d + ' (' + best.gf + '–' + best.ga + ')' +
      '\nworst = min(margin) = ' + worst.d + ' (' + worst.gf + '–' + worst.ga + ')' +
      '\nclose losses = losses with margin ≥ -2 = ' + narrow + ' / ' + losses + ' = ' + pct(share(narrow, losses))) +
      assume(T('الفروق محسوبة داخل كل رياضة بوحدتها، ولم تُوحّد بين رياضة وأخرى.',
        'Margins are computed inside each sport in its own unit and are not rescaled between sports.')) +
      concl(T('أكبر فوز لمصر هو ' + best.gf + '–' + best.ga + ' على ' + best.opp + ' في ' + best.y + ' (' + t(best.s.ar, best.s.en) + ')، وأثقل خسارة ' +
        worst.gf + '–' + worst.ga + ' أمام ' + worst.opp + ' في ' + worst.y + '. ' + narrow + ' من ' + losses + ' هزيمة كانت بفارق نقطتين أو أقل.',
        'Egypt’s biggest win is ' + best.gf + '–' + best.ga + ' against ' + best.opp + ' in ' + best.y + ' (' + best.s.en + '), and the heaviest defeat is ' +
        worst.gf + '–' + worst.ga + ' to ' + worst.opp + ' in ' + worst.y + '. ' + narrow + ' of ' + losses + ' defeats came by two points or fewer.'));
  } });

ana({ sec: 'egypt',
  t: T('خصوم مصر: كم فريقاً واجهت ومن الأكثر تكراراً', 'Egypt’s opponents: how many and which recur'),
  s: T('قائمة الخصوم بعدد المواجهات وسجل مصر أمام كل خصم.',
    'The opponent list with the number of meetings and Egypt’s record against each.'),
  ex: { w: T('بيجمع مباريات مصر حسب الخصم، ويحسب السجل ضد كل خصم على حدة.',
      'It groups Egypt’s matches by opponent and computes the record against each.'),
    a: T('زي ما تحسب سجلك ضد كل خصم على حدة بدل رقم عام.',
      'Like computing your record against each opponent separately instead of one overall number.'),
    s: T('اسم الفريق المقابل في كل صف فيه مصر، عبر الرياضات الخمس.',
      'The opposing team name in every row containing Egypt, across the five sports.'),
    y: T('الرقم العام بيخفي إن مصر قد تكون قوية ضد خصوم وأضعف بكثير ضد آخرين.',
      'The overall number hides that Egypt may be strong against some opponents and far weaker against others.') },
  run: function () {
    var map = {};
    egSports().forEach(function (si) {
      var ti = egIn(si);
      BYSPORT[si].forEach(function (m) {
        if (m[2] !== ti && m[3] !== ti) return;
        var opp = m[2] === ti ? m[3] : m[2];
        var k = TEAMS[opp] + '|' + si;
        map[k] = map[k] || { p: 0, w: 0, d: 0, l: 0, opp: opp, si: si };
        map[k].p++;
        if (m[6] === ti) map[k].w++; else if (m[6] < 0) map[k].d++; else map[k].l++;
      });
    });
    var keys = Object.keys(map).sort(function (a, b) { return map[b].p - map[a].p || TEAMS[map[a].opp].localeCompare(TEAMS[map[b].opp]); });
    var rows = keys.slice(0, 18).map(function (k) {
      var v = map[k];
      return [esc(TEAMS[v.opp]), esc(t(SP[v.si].ar, SP[v.si].en)), v.p, v.w, v.d, v.l, pct(share(v.w, v.p))];
    });
    var distinct = {};
    keys.forEach(function (k) { distinct[TEAMS[map[k].opp]] = 1; });
    return fig([
      F(t('خصوم مختلفون', 'Distinct opponents'), Object.keys(distinct).length, t('فريق', 'teams'), ''),
      F(t('أكثر خصم تكراراً', 'Most frequent opponent'), TEAMS[map[keys[0]].opp], t('', ''), map[keys[0]].p + ' ' + t('مباراة', 'matches')),
      F(t('مباريات ضد الخصم الأكثر تكراراً', 'Matches against that opponent'), map[keys[0]].p, t('مباراة', 'matches'), t(SP[map[keys[0]].si].ar, SP[map[keys[0]].si].en))
    ]) + table([t('الخصم', 'Opponent'), t('الرياضة', 'Sport'), t('لعب', 'P'), t('فاز', 'W'), t('تعادل', 'D'), t('خسر', 'L'), t('نسبة الفوز', 'Win share')], rows) +
      formula('opponents = distinct opposing team names across Egypt rows = ' + Object.keys(distinct).length +
        '\nmost frequent = ' + TEAMS[map[keys[0]].opp] + ' with ' + map[keys[0]].p + ' matches') +
      assume(T('الخصم يُعد منفصلاً داخل كل رياضة؛ نفس الدولة في رياضتين تُحسب مرتين في هذا الجدول.',
        'An opponent is counted separately inside each sport; the same country in two sports counts twice in this table.')) +
      concl(T('مصر واجهت ' + Object.keys(distinct).length + ' خصماً مختلفاً. أكثرها تكراراً ' + TEAMS[map[keys[0]].opp] + ' بـ ' + map[keys[0]].p +
        ' مباراة، وسجل مصر أمامه ' + map[keys[0]].w + ' فوز و' + map[keys[0]].d + ' تعادل و' + map[keys[0]].l + ' خسارة.',
        'Egypt met ' + Object.keys(distinct).length + ' distinct opponents. The most frequent is ' + TEAMS[map[keys[0]].opp] + ' with ' + map[keys[0]].p +
        ' matches, where Egypt’s record is ' + map[keys[0]].w + ' wins, ' + map[keys[0]].d + ' draws and ' + map[keys[0]].l + ' defeats.'));
  } });

ana({ sec: 'egypt',
  t: T('مصر ضد الجيران والأشقاء: المواجهات المباشرة', 'Egypt against neighbours and peers: head to head'),
  s: T('كل مواجهة مباشرة بين مصر ودولة عربية أو أفريقية تظهر في البيانات.',
    'Every head-to-head between Egypt and an Arab or African country that appears in the data.'),
  ex: { w: T('بيدور على المباريات التي يكون طرفاها مصر ودولة من قائمة الجيران، ويحسب سجل كل مواجهة.',
      'It finds matches whose two sides are Egypt and a country from the neighbour list, then computes each record.'),
    a: T('زي ما تجمع كل مباريات فريق ضد فرق منطقته في جدول واحد.',
      'Like collecting all of a team’s games against regional rivals into one table.'),
    s: T('صفوف فيها مصر وأي من: السعودية، المغرب، الجزائر، تونس، ليبيا، السودان، الأردن، الكويت، الإمارات، جنوب أفريقيا.',
      'Rows containing Egypt and any of: Saudi Arabia, Morocco, Algeria, Tunisia, Libya, Sudan, Jordan, Kuwait, UAE, South Africa.'),
    y: T('المواجهة المباشرة هي أنظف مقارنة متاحة، لأنها على نفس الملعب وفي نفس النسخة.',
      'Head-to-head is the cleanest comparison available, because both sides played on the same stage in the same edition.') },
  run: function () {
    var peers = ['Saudi Arabia', 'Morocco', 'Algeria', 'Tunisia', 'Libya', 'Sudan', 'Jordan', 'Kuwait', 'United Arab Emirates', 'South Africa'];
    var rows = [], tot = 0, w = 0;
    egSports().forEach(function (si) {
      var ti = egIn(si);
      peers.forEach(function (nm) {
        var oi = teamByName(si, nm);
        if (oi < 0) return;
        var h = head2head(si, ti, oi);
        if (!h.p) return;
        tot += h.p; w += h.aw;
        rows.push([esc(nm), esc(t(SP[si].ar, SP[si].en)), h.p, h.aw, h.d, h.bw, h.agf + '–' + h.bgf]);
      });
    });
    rows.sort(function (a, b) { return b[2] - a[2]; });
    return (rows.length ? table([t('الدولة', 'Country'), t('الرياضة', 'Sport'), t('لعب', 'P'), t('فازت مصر', 'Egypt won'),
      t('تعادل', 'Drawn'), t('خسرت مصر', 'Egypt lost'), t('النقاط', 'Aggregate')], rows)
      : note(t('لا توجد مواجهات مباشرة مع هذه الدول في البيانات.', 'No head-to-head with these countries in the data.'))) +
      fig([
        F(t('مواجهات مع الجيران', 'Meetings with neighbours'), tot, t('مباراة', 'matches'), ''),
        F(t('فوز مصر', 'Egypt wins'), w, t('', ''), pct(share(w, tot))),
        F(t('دول ظهرت في مواجهات', 'Countries faced'), rows.length, t('', ''), '')
      ]) + formula('record = Σ head-to-head rows against the listed countries\nmatches = ' + tot + ', Egypt wins = ' + w + ' = ' + pct(share(w, tot))) +
      assume(T('المواجهات تجمع رياضات مختلفة إذا تكررت نفس الدولة في أكثر من رياضة، والرياضة مذكورة في كل صف.',
        'Meetings from different sports are added when the same country appears in more than one, with the sport named in every row.')) +
      concl(T('مصر لعبت ' + tot + ' مباراة ضد دول الجيران والأشقاء في هذه البيانات وفازت في ' + w + ' منها (' + pct(share(w, tot)) + ').',
        'Egypt played ' + tot + ' matches against neighbours and peers in this data and won ' + w + ' of them (' + pct(share(w, tot)) + ').'));
  } });

ana({ sec: 'egypt',
  t: T('مصر مقابل متوسط الفرق في نفس الرياضة', 'Egypt against the average team in the same sport'),
  s: T('نسبة فوز مصر في كل رياضة مقابل الوسيط بين كل فرق تلك الرياضة.',
    'Egypt’s win share in each sport against the median win share of every team in that sport.'),
  ex: { w: T('بيحسب نسبة فوز كل فريق في الرياضة، ويأخذ الوسيط، ويقارنه بنسبة مصر.',
      'It computes every team’s win share in the sport, takes the median, and compares Egypt with it.'),
    a: T('زي ما تقارن درجة طالب بمتوسط الفصل بدل ما تقارنها بأعلى طالب.',
      'Like comparing a pupil with the class median rather than with the top pupil.'),
    s: T('سجلات كل الفرق في ملف الرياضة، ثم موضع مصر بينها.',
      'The records of every team in the sport file, then Egypt’s position among them.'),
    y: T('الوسيط عادل لأنه لا يتأثر بفريق واحد مسيطر، بخلاف المتوسط.',
      'The median is fair because one dominant team cannot pull it, unlike the mean.') },
  run: function () {
    var rows = [];
    egSports().forEach(function (si) {
      var ti = egIn(si), rec = teamRecord(si, ti);
      var all = teamsInSport(si).filter(function (x) { return teamRecord(si, x).p >= 3; })
        .map(function (x) { var r = teamRecord(si, x); return r.w / r.p; });
      var med = median(all);
      rows.push([esc(t(SP[si].ar, SP[si].en)), pct(share(rec.w, rec.p)), pct(med),
        sgn((share(rec.w, rec.p) - med) * 100, 1) + ' ' + t('نقطة', 'pts'),
        all.filter(function (x) { return x > share(rec.w, rec.p); }).length + 1 + ' / ' + all.length]);
    });
    return table([t('الرياضة', 'Sport'), t('مصر', 'Egypt'), t('الوسيط', 'Median team'), t('الفرق', 'Gap'), t('الترتيب', 'Rank')], rows) +
      formula('Egypt share = Egypt wins / Egypt matches\nmedian = median(team wins / team matches) over teams with ≥3 matches\ngap = Egypt − median') +
      assume(T('الوسيط محسوب على الفرق التي لعبت 3 مباريات على الأقل، لأن نسبة فريق بمباراة واحدة تكون 0% أو 100%.',
        'The median uses teams with at least three matches, because a one-match team gives 0% or 100%.')) +
      concl(T('مصر أعلى من وسيط رياضتها في بعض الرياضات وأقل في غيرها؛ الجدول يحدد أين بالضبط بدل حكم عام.',
        'Egypt sits above the median of its sport in some sports and below it in others; the table says where, instead of giving one general verdict.'));
  } });
