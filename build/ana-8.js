/* ==========================================================================
   Section 9 — competitive balance: how close each sport's matches are
   ========================================================================== */
sec('balance', 'التوازن التنافسي: قد إيه المباريات قريبة', 'Competitive balance: how close the matches are');

ana({ sec: 'balance',
  t: T('الفارق في كل رياضة: كم مباراة تنتهي بفارق وحدة، وكم تنتهي بفارق 10 أو أكثر', 'The margin in each sport: how many end by one unit and how many by ten or more'),
  s: T('نسبة المباريات حسب الفارق: وحدة واحدة أو أقل، ثلاثة أو أقل، وعشرة أو أكثر، في كل رياضة على حدة.',
    'The share of matches by margin: one unit or less, three or less, and ten or more, sport by sport.'),
  ex: { w: T('بيوزع مباريات كل رياضة على شرائح حسب الفارق بين النتيجتين.',
      'It sorts each sport’s matches into bands by the gap between the two scores.'),
    a: T('زي ما تصنف ماتشات الدوري: ماتشات محتاجة لمسة أخيرة، وماتشات محسومة من بدري.',
      'Like sorting league games into ones decided at the death and ones settled early.'),
    s: T('عمودا النتيجة في كل صف، والفرق = |النتيجة الأولى − الثانية|، والمباريات المُمنوحة (فورفيت) مستبعدة.',
      'The two score columns of each row, margin = |score 1 − score 2|, with awarded (forfeit) results left out.'),
    y: T('الفارق بيقول قد إيه الرياضة بتسمح للمفاجأة: رياضة فوارقها صغيرة معناها أن أي فريق يقدر يكسب في يومه.',
      'The margin says how much a sport allows an upset: a sport with small margins lets any side win on its day.') },
  run: function () {
    var rows = [], bestTight = null, bestWide = null, tightVals = [];
    SP.forEach(function (s, i) {
      var mg = marginsOf(i);
      if (!mg.length) return;
      var a = shareWithin(mg, function (x) { return x <= 1; });
      var b = shareWithin(mg, function (x) { return x <= 3; });
      var c = shareWithin(mg, function (x) { return x >= 10; });
      tightVals.push(a);
      if (bestTight === null || a > bestTight.v) bestTight = { si: i, v: a };
      if (bestWide === null || c > bestWide.v) bestWide = { si: i, v: c };
      rows.push([spName(i), fmt(mg.length), pct(a), pct(b), pct(c), fmt(median(mg), 1)]);
    });
    rows.sort(function (x, y) { return parseFloat(y[2]) - parseFloat(x[2]); });
    return fig([
      F(t('رياضة أضيق فوارق', 'Tightest sport'), spName(bestTight.si), pct(bestTight.v), t('فارق وحدة أو أقل', 'margin of one or less')),
      F(t('رياضة أوسع فوارق', 'Widest sport'), spName(bestWide.si), pct(bestWide.v), t('فارق 10 أو أكثر', 'margin of ten or more')),
      F(t('وسيط نسبة الفوارق الضيقة', 'Median tight share'), pct(median(tightVals)), t('عبر الرياضات', 'across sports'), ''),
      F(t('مباريات بنتيجة رقمية', 'Matches with a numeric score'), fmt(totalScored()), t('مباراة', 'matches'), 'forfeits excluded')
    ]) + table([t('الرياضة', 'Sport'), t('مباريات', 'Matches'), t('≤ 1', '≤ 1'), t('≤ 3', '≤ 3'), t('≥ 10', '≥ 10'), t('وسيط الفارق', 'Median margin')], rows) +
      formula('margin = |score 1 − score 2|\ntight share = count(margin ≤ 1) / matches with a score\nblowout share = count(margin ≥ 10) / matches with a score') +
      assume(T('الفارق بوحدة التسجيل الخاصة بكل رياضة (هدف، نقطة، شوط)، فلا تُقارن الوحدات بين الرياضات، تُقارن النسب فقط.',
        'A margin is in each sport’s own scoring unit (goal, point, set), so units are never compared across sports, only shares.')) +
      concl(T(spName(bestTight.si) + ' أضيق الرياضات (' + pct(bestTight.v) + ' من مبارياتها بفارق وحدة أو أقل)، و' + spName(bestWide.si) +
        ' أوسعها (' + pct(bestWide.v) + ' بفارق 10 أو أكثر). الفرق بين الرياضتين مش في المستوى، بل في عدد الوحدات التي تفصل بين الفريقين في المباراة الواحدة.',
        spName(bestTight.si) + ' is the tightest sport (' + pct(bestTight.v) + ' of its matches within one unit) and ' + spName(bestWide.si) +
        ' the widest (' + pct(bestWide.v) + ' at ten or more). The gap between them is not about quality but about how many scoring units separate two sides in one match.'));
  } });

ana({ sec: 'balance',
  t: T('الفارق الوسيط مقابل متوسط التسجيل: الرياضات اللي بتسجل أكتر بتفصل أكتر', 'Median margin against average scoring: the sports that score more separate more'),
  s: T('لكل رياضة: متوسط مجموع النقاط في المباراة، ووسيط الفارق، ومعامل الارتباط بينهما عبر الرياضات.',
    'For each sport: the average total score per match, the median margin, and the correlation between them across sports.'),
  ex: { w: T('بيقارن مستوى التسجيل بوسيط الفارق، ويحسب قوة العلاقة بين الرقمين.',
      'It compares the scoring level with the median margin and measures how strongly the two move together.'),
    a: T('زي ما تلاحظ أن الماتشات اللي فيها أهداف كتير بتبقى فوارقها أوسع، مش أقرب.',
      'Like noticing that high-scoring games tend to end further apart, not closer.'),
    s: T('متوسط مجموع النقاط ووسيط الفارق من نفس الصفوف، والارتباط محسوب على 11 رياضة (الكريكيت بلا نتائج مستبعد).',
      'Average total score and median margin from the same rows, with the correlation computed over 11 sports (cricket has no scores and is left out).'),
    y: T('لو العلاقة قوية، فمقارنة «التقارب» بين رياضة ورياضة لازم تعتمد على النسب لا على الإحساس.',
      'If the link is strong, comparing closeness between sports must rest on shares rather than on impressions.') },
  run: function () {
    var rows = [], xs = [], ys = [];
    SP.forEach(function (s, i) {
      var mg = marginsOf(i), tot = totalsOf(i);
      if (!mg.length) return;
      xs.push(mean(tot)); ys.push(median(mg));
      rows.push([spName(i), fmt(mean(tot), 2), fmt(median(mg), 1), fmt(sd(mg), 2), fmt(mg.length)]);
    });
    var r = pearson(xs, ys), lr = linreg(xs, ys);
    var hi = xs.indexOf(Math.max.apply(null, xs)), lo = xs.indexOf(Math.min.apply(null, xs));
    return fig([
      F(t('الارتباط بين التسجيل والفارق', 'Correlation of scoring and margin'), fmt(r, 3), t('معامل بيرسون', 'Pearson r'), '11 sports'),
      F(t('ميل الخط', 'Slope'), fmt(lr.slope, 3), t('وحدة فارق لكل نقطة تسجيل', 'margin units per scoring point'), ''),
      F(t('أعلى تسجيل', 'Highest scoring'), rows[hi][0], rows[hi][1] + ' ' + t('نقطة/مباراة', 'points per match'), ''),
      F(t('أقل تسجيل', 'Lowest scoring'), rows[lo][0], rows[lo][1] + ' ' + t('نقطة/مباراة', 'points per match'), '')
    ]) + table([t('الرياضة', 'Sport'), t('متوسط المجموع', 'Average total'), t('وسيط الفارق', 'Median margin'),
      t('الانحراف المعياري', 'Std. deviation'), t('مباريات', 'Matches')], rows) +
      formula('r = Σ(x−x̄)(y−ȳ) / sqrt(Σ(x−x̄)² · Σ(y−ȳ)²) = ' + fmt(r, 3) +
        '\nmargin ≈ ' + fmt(lr.icpt, 2) + ' + ' + fmt(lr.slope, 4) + ' × average total score') +
      assume(T('الارتباط على مستوى الرياضة لا المباراة: 11 نقطة فقط، فالرقم يصف الاتجاه العام ولا يثبت سببية.',
        'The correlation is at sport level, not match level: only 11 points, so it describes a broad tendency and proves no cause.')) +
      concl(T('الارتباط ' + fmt(r, 3) + ' موجب: كل ما الرياضة بتسجل أكتر، الفارق الوسيط بيكبر. يعني «التقارب» مش صفة في الرياضة نفسها، هو نتيجة مباشرة لعدد الوحدات اللي بتتسجل.',
        'The correlation is ' + fmt(r, 3) + ' and positive: the more a sport scores, the larger its median margin. Closeness is therefore not a character of the sport itself but a direct result of how many scoring units a match produces.'));
  } });

ana({ sec: 'balance',
  t: T('كرة القدم بالتفصيل: توزيع الفوارق من 0 إلى 4+', 'Soccer in detail: the margin distribution from 0 to 4+'),
  s: T('كل مباريات كرة القدم موزعة على الفارق: تعادل، فوز بفارق هدف، هدفين، ثلاثة، أربعة أو أكثر.',
    'Every soccer match sorted by margin: draw, one-goal win, two, three, four or more.'),
  ex: { w: T('بيعد مباريات كرة القدم حسب الفارق بالضبط، ويحولها لنسب.',
      'It counts soccer matches by exact margin and turns them into shares.'),
    a: T('زي ما تحلل نتائج فريق: كام ماتش كسبه بهدف، وكام بهدفين.',
      'Like breaking down a team’s results: how many won by one goal, how many by two.'),
    s: T('نتائج ملف كرة القدم من 1930 إلى 2014، 852 مباراة.',
      'Scores from the soccer file, 1930 to 2014, 852 matches.'),
    y: T('ده يوضح ليه كرة القدم رياضة المفاجآت: أغلب مبارياتها بفارق هدف واحد أو تعادل.',
      'It shows why soccer is the sport of upsets: most of its matches are a draw or a one-goal game.') },
  run: function () {
    var si = SPT.soccer, mg = marginsOf(si), n = mg.length;
    var bands = [0, 1, 2, 3];
    var rows = bands.map(function (b) {
      var c = mg.filter(function (x) { return x === b; }).length;
      return [b === 0 ? t('تعادل', 'Draw') : b + (b === 1 ? t(' هدف', ' goal') : t(' أهداف', ' goals')), fmt(c), pct(share(c, n))];
    });
    var four = mg.filter(function (x) { return x >= 4; }).length;
    rows.push([t('4 أو أكثر', '4 or more'), fmt(four), pct(share(four, n))]);
    return fig([
      F(t('مباريات كرة القدم', 'Soccer matches'), fmt(n), t('مباراة', 'matches'), prov(si, editionYears(si))),
      F(t('تعادل', 'Drawn'), pct(share(mg.filter(function (x) { return x === 0; }).length, n)), t('', ''), ''),
      F(t('بفارق هدف واحد', 'Decided by one goal'), pct(share(mg.filter(function (x) { return x === 1; }).length, n)), t('', ''), ''),
      F(t('بفارق 4 أو أكثر', 'Decided by four or more'), pct(share(four, n)), t('', ''), ''),
      F(t('وسيط الفارق', 'Median margin'), fmt(median(mg), 1), t('هدف', 'goals'), '')
    ]) + barChart({ items: rows.map(function (r) { return { label: r[0], value: parseFloat(String(r[2]).replace('%', '')), color: '#0c6b5e' }; }),
      fmtV: function (v) { return fmt(v, 1) + '%'; }, lw: 150 }) +
      table([t('الفارق', 'Margin'), t('مباريات', 'Matches'), t('النسبة', 'Share')], rows) +
      formula('share(band) = count(margin in band) / ' + n + '\nsum of all bands = ' + n) +
      assume(T('الفارق محسوب من النتيجة النهائية كما نُشرت، بلا وقت إضافي ولا ركلات ترجيح، لأن المصدر لا يحملها.',
        'The margin comes from the published final score, with no extra time or penalty shoot-out, because the source carries neither.')) +
      concl(T('في كرة القدم ' + pct(share(mg.filter(function (x) { return x <= 1; }).length, n)) +
        ' من المباريات تنتهي بتعادل أو بفارق هدف واحد. أي مقارنة بين فريقين في هذه الرياضة لازم تضع في الحسبان أن المباراة الواحدة لا تفصل بينهما.',
        'In soccer ' + pct(share(mg.filter(function (x) { return x <= 1; }).length, n)) +
        ' of matches end level or with a one-goal margin. Any comparison between two teams in this sport has to allow for the fact that a single match barely separates them.'));
  } });

ana({ sec: 'balance',
  t: T('السحق: نسبة المباريات بفارق 10 وحدات أو أكثر، و20 أو أكثر', 'Blowouts: the share of matches won by ten units or more, and by twenty or more'),
  s: T('لكل رياضة: نسبة الفوارق الكبيرة، والفرق بين نسبة 10+ ونسبة 20+، أي هل التوزيع له ذيل طويل.',
    'For each sport: the share of large margins, and the gap between the 10+ and 20+ shares, which shows how long the tail is.'),
  ex: { w: T('بيعد المباريات اللي فارقها كبير، ويقارن بين عتبتين عشان يشوف شكل التوزيع.',
      'It counts matches with a large margin and compares two thresholds to see the shape of the distribution.'),
    a: T('زي ما تفرق بين ماتش انتهى 5-0 وماتش انتهى 12-0: الاتنين سحق، بس واحد فيهم أشد.',
      'Like telling a 5-0 from a 12-0: both are routs, one is far heavier.'),
    s: T('نفس أعمدة النتيجة، والعتبتان بالوحدة الخاصة بكل رياضة.',
      'The same score columns, with both thresholds in each sport’s own unit.'),
    y: T('الذيل الطويل معناه أن الرياضة بتسمح بفوارق ضخمة، وده بيأثر على أي متوسط بسيط.',
      'A long tail means the sport allows huge margins, which affects any plain average.') },
  run: function () {
    var rows = [], top10 = null, top20 = null;
    SP.forEach(function (s, i) {
      var mg = marginsOf(i);
      if (!mg.length) return;
      var a = shareWithin(mg, function (x) { return x >= 10; });
      var b = shareWithin(mg, function (x) { return x >= 20; });
      if (top10 === null || a > top10.v) top10 = { si: i, v: a };
      if (top20 === null || b > top20.v) top20 = { si: i, v: b };
      rows.push([spName(i), fmt(mg.length), pct(a), pct(b), fmt(b / (a || 1), 2)]);
    });
    rows.sort(function (x, y) { return parseFloat(y[2]) - parseFloat(x[2]); });
    return fig([
      F(t('أكثر رياضة سحقاً (10+)', 'Most blowouts (10+)'), spName(top10.si), pct(top10.v), ''),
      F(t('أكثر رياضة سحقاً (20+)', 'Most blowouts (20+)'), spName(top20.si), pct(top20.v), ''),
      F(t('أطول ذيل', 'Longest tail'), rows[0][0], rows[0][4] + ' ' + t('من 10+ إلى 20+', 'from 10+ to 20+'), ''),
      F(t('رياضات بلا أي 10+', 'Sports with no 10+ margin'), SP.filter(function (s, i) { var mg = marginsOf(i); return mg.length && !mg.some(function (x) { return x >= 10; }); }).length, t('رياضة', 'sports'), '')
    ]) + table([t('الرياضة', 'Sport'), t('مباريات', 'Matches'), t('≥ 10', '≥ 10'), t('≥ 20', '≥ 20'), t('20+ ÷ 10+', '20+ ÷ 10+')], rows) +
      formula('blowout share = count(margin ≥ 10) / matches with a score\ntail ratio = share(≥20) / share(≥10)') +
      assume(T('عتبة الـ10 وحدات اختيار تحليلي وليست حداً رسمياً في أي رياضة.',
        'The ten-unit threshold is an analytical choice, not an official line in any sport.')) +
      concl(T('الفوارق الكبيرة مش صفة عامة: ' + spName(top10.si) + ' فيها ' + pct(top10.v) + ' بفارق 10+، وفي رياضات زي كرة القدم والكرة الطائرة مفيش ولا مباراة بفارق 10. يعني متوسط أي رياضة مش بيوصف مبارياتها.',
        'Large margins are not a general trait: ' + spName(top10.si) + ' has ' + pct(top10.v) + ' at ten or more, while sports such as soccer and volleyball have none at all. The average of a sport therefore does not describe its matches.'));
  } });

ana({ sec: 'balance',
  t: T('التقارب مقابل مستوى التسجيل: انحدار على 11 رياضة', 'Closeness against scoring level: a regression over 11 sports'),
  s: T('نسبة المباريات القريبة (فارق ≤ 1) مقابل لوغاريتم متوسط التسجيل، مع خط الانحدار والقيم المتوقعة.',
    'The share of close matches (margin ≤ 1) against the logarithm of average scoring, with the fitted line and predicted values.'),
  ex: { w: T('بيرسم كل رياضة نقطة، ويحسب خطاً يمر بأقرب شكل ممكن من النقاط.',
      'It plots one point per sport and fits the line that passes as close as possible to them.'),
    a: T('زي ما ترسم علاقة بين طول الخطوة وسرعة السير، وتشوف إذا كانت العلاقة مستقيمة.',
      'Like plotting stride length against walking speed to see whether the relation is straight.'),
    s: T('اللوغاريتم لأن التسجيل يمتد من 3 إلى 157 نقطة، والفرق في المقياس كان هيطغى على الشكل.',
      'The logarithm because scoring runs from 3 to 157 points, and the scale difference would otherwise dominate the shape.'),
    y: T('لو الخط قوي، يمكن توقع تقارب رياضة من مستوى تسجيلها، وده يفسر الفروق بين الرياضات بدون افتراضات عن المستوى.',
      'If the line is strong, a sport’s closeness can be predicted from its scoring level, which explains the differences without assuming anything about quality.') },
  run: function () {
    var pts = [], xs = [], ys = [];
    SP.forEach(function (s, i) {
      var mg = marginsOf(i), tot = totalsOf(i);
      if (!mg.length) return;
      var x = Math.log(mean(tot)), y = shareWithin(mg, function (v) { return v <= 1; });
      xs.push(x); ys.push(y);
      pts.push({ si: i, x: x, y: y, tot: mean(tot) });
    });
    var lr = linreg(xs, ys), r = lr.r;
    var pred = pts.map(function (p) { return { label: spName(p.si), value: Math.abs(p.y - (lr.icpt + lr.slope * p.x)) * 100, color: '#9a5b12' }; })
      .sort(function (a, b) { return b.value - a.value; });
    var worst = pred[0];
    return fig([
      F(t('الارتباط', 'Correlation'), fmt(r, 3), t('معامل بيرسون', 'Pearson r'), '11 sports, log scale'),
      F(t('ميل الخط', 'Slope'), fmt(lr.slope, 4), t('لكل وحدة لوغاريتم', 'per log unit'), ''),
      F(t('مقدار التفسير', 'Variance explained'), pct(r * r), t('r²', 'r²'), ''),
      F(t('أبعد رياضة عن الخط', 'Furthest from the line'), worst ? worst.label : '—', worst ? fmt(worst.value, 1) + ' ' + t('نقطة', 'points') : '', '')
    ]) + table([t('الرياضة', 'Sport'), t('متوسط التسجيل', 'Average scoring'), t('قريب (≤1)', 'Close (≤1)'),
      t('المتوقع من الخط', 'Predicted'), t('الفرق', 'Residual')], pts.map(function (p) {
        return [spName(p.si), fmt(p.tot, 2), pct(p.y), pct(lr.icpt + lr.slope * p.x), sgn((p.y - (lr.icpt + lr.slope * p.x)) * 100, 1)];
      })) +
      formula('close = count(margin ≤ 1) / matches\nclose ≈ ' + fmt(lr.icpt, 3) + ' + ' + fmt(lr.slope, 4) + ' × ln(average scoring)' +
        '\nr = ' + fmt(r, 3) + ', r² = ' + fmt(r * r, 3)) +
      assume(T('11 نقطة فقط، والعلاقة خطية في اللوغاريتم. الرياضة نقطة واحدة، فالفروق داخل الرياضة الواحدة لا تظهر هنا.',
        'Only 11 points, and the relation is linear in the logarithm. Each sport is one point, so variation inside a sport does not appear here.')) +
      concl(T('مستوى التسجيل وحده بيفسر ' + pct(r * r) + ' من الفرق في نسبة المباريات القريبة بين الرياضات. يعني لو عايز تعرف قد إيه رياضة قريبة، ابص على عدد النقاط اللي بتتسجل فيها الأول.',
        'Scoring level alone explains ' + pct(r * r) + ' of the difference in closeness between sports. To know how close a sport is, look first at how many points it produces.'));
  } });

ana({ sec: 'balance',
  t: T('التعادل مقابل التسجيل: الرياضات اللي بتسجل أكتر بتتعادل أقل', 'Draws against scoring: the sports that score more draw less'),
  s: T('نسبة التعادل في كل رياضة مقابل متوسط مجموع النقاط، والارتباط بينهما.',
    'The draw share in each sport against average total scoring, with the correlation between them.'),
  ex: { w: T('بيقارن نسبة التعادل بمستوى التسجيل في نفس الرياضة.',
      'It compares the draw share with the scoring level of the same sport.'),
    a: T('زي ما تلاحظ أن الماتشات اللي فيها أهداف كتير أقل احتمالاً تنتهي متعادلة.',
      'Like noticing that high-scoring games are less likely to end level.'),
    s: T('خانة الفائز (تعادل = لا فائز) ومتوسط مجموع النتيجة، من نفس الملفات.',
      'The winner cell (a draw means no winner) and the average total score, from the same files.'),
    y: T('ده يفسر ليه كرة القدم هي رياضة التعادلات: أقل تسجيل يعني أقرب نتائج.', 'It explains why soccer is the sport of draws: less scoring means closer results.') },
  run: function () {
    var rows = [], xs = [], ys = [];
    SP.forEach(function (s, i) {
      var tot = totalsOf(i), dr = share(draws(i), BYSPORT[i].length);
      if (!tot.length) { rows.push([spName(i), '—', pct(dr), '—']); return; }
      xs.push(mean(tot)); ys.push(dr);
      rows.push([spName(i), fmt(mean(tot), 2), pct(dr), fmt(BYSPORT[i].length)]);
    });
    var r = pearson(xs, ys);
    var most = null, least = null;
    SP.forEach(function (s, i) {
      var d = share(draws(i), BYSPORT[i].length);
      if (most === null || d > most.d) most = { si: i, d: d };
      if (least === null || d < least.d) least = { si: i, d: d };
    });
    return fig([
      F(t('الارتباط', 'Correlation'), fmt(r, 3), t('معامل بيرسون', 'Pearson r'), '11 sports with scores'),
      F(t('أكثر رياضة تعادلاً', 'Most draws'), spName(most.si), pct(most.d), ''),
      F(t('أقل رياضة تعادلاً', 'Fewest draws'), spName(least.si), pct(least.d), ''),
      F(t('تعادلات في البيانات', 'Draws in the data'), fmt(totalDraws()), t('مباراة', 'matches'), 'winner cell = none')
    ]) + table([t('الرياضة', 'Sport'), t('متوسط التسجيل', 'Average scoring'), t('نسبة التعادل', 'Draw share'), t('مباريات', 'Matches')], rows) +
      formula('draw share = draws / matches in that sport\nr(average scoring, draw share) = ' + fmt(r, 3)) +
      assume(T('التعادل يعني أن خانة الفائز لا تحمل فريقاً بعد تطبيق قاعدة النتيجة، وليس فقط كلمة «تعادل» في المصدر.',
        'A draw means the winner cell carries no team after the score rule is applied, not merely the word “draw” in the source.')) +
      concl(T('الارتباط ' + fmt(r, 3) + ' سالب: كل ما التسجيل زاد، التعادل قل. الفرق بين ' + spName(most.si) + ' (' + pct(most.d) + ') و' +
        spName(least.si) + ' (' + pct(least.d) + ') مش في التنافس، هو في عدد النقاط المتاحة للفصل.',
        'The correlation is ' + fmt(r, 3) + ' and negative: the more a sport scores, the fewer draws. The gap between ' + spName(most.si) + ' (' + pct(most.d) + ') and ' +
        spName(least.si) + ' (' + pct(least.d) + ') is about the number of points available to separate the sides, not about competitiveness.'));
  } });

ana({ sec: 'balance',
  t: T('الكرة الطائرة: نسبة 3-0 عبر النسخ، من 55% إلى أقل من 30%', 'Volleyball: the 3-0 share across editions, from 55% to under 30%'),
  s: T('نسبة المباريات التي تنتهي 3-0 في كل نسخة من 1965 إلى 2019، ومتوسط الفترتين الأولى والأخيرة.',
    'The share of matches ending 3-0 in every edition from 1965 to 2019, and the average of the first and last periods.'),
  ex: { w: T('بيعد المباريات المكتسحة 3-0 في كل نسخة، ويقارن أول الفترة بآخرها.',
      'It counts 3-0 sweeps in each edition and compares the start of the period with its end.'),
    a: T('زي ما تتابع نسبة الماتشات اللي بتنتهي بضربة قاضية في بطولة عبر السنين.',
      'Like tracking how often a tournament’s matches end in a clean sweep over the years.'),
    s: T('عمودا النتيجة في ملف الكرة الطائرة (النقاط هنا أشواط: 3-0، 3-1، 3-2).',
      'The score columns of the volleyball file, where scores are sets: 3-0, 3-1, 3-2.'),
    y: T('لو الاكتساح قل، فالمباريات بقت أطول وأقرب، وده بيغير معنى الهيمنة في الرياضة.',
      'If sweeps fell, matches became longer and closer, which changes what dominance means in the sport.') },
  run: function () {
    var si = SPT.volleyball, pts = [], rows = [];
    editionYears(si).forEach(function (y) {
      var ms = BYSPORT[si].filter(function (m) { return m[1] === y && hasScore(m); });
      var sw = ms.filter(function (m) { return (m[4] === 3 && m[5] === 0) || (m[5] === 3 && m[4] === 0); }).length;
      pts.push([y, share(sw, ms.length) * 100]);
      rows.push([iso(String(y)), fmt(ms.length), fmt(sw), pct(share(sw, ms.length))]);
    });
    var first = pts.filter(function (p) { return p[0] <= 1999; }), last = pts.filter(function (p) { return p[0] >= 2003; });
    var m1 = mean(first.map(function (p) { return p[1]; })), m2 = mean(last.map(function (p) { return p[1]; }));
    return fig([
      F(t('متوسط 3-0 حتى 1999', 'Average 3-0 up to 1999'), fmt(m1, 1) + '%', t('من المباريات', 'of matches'), '9 editions'),
      F(t('متوسط 3-0 من 2003', 'Average 3-0 from 2003'), fmt(m2, 1) + '%', t('من المباريات', 'of matches'), '5 editions'),
      F(t('التغير', 'Change'), sgn(m2 - m1, 1) + ' ' + t('نقطة', 'points'), '', ''),
      F(t('أعلى نسخة', 'Highest edition'), iso(String(pts.slice().sort(function (a, b) { return b[1] - a[1]; })[0][0])), fmt(pts.slice().sort(function (a, b) { return b[1] - a[1]; })[0][1], 1) + '%', '')
    ]) + lineChart({ series: [{ name: t('نسبة 3-0', '3-0 share'), color: '#0c6b5e', pts: pts }], h: 240 }) +
      table([t('النسخة', 'Edition'), t('مباريات', 'Matches'), t('3-0', '3-0'), t('النسبة', 'Share')], rows) +
      formula('3-0 share in edition y = count(3-0 or 0-3 in y) / matches in y\naverage 1965-1999 = ' + fmt(m1, 1) + '%, average 2003-2019 = ' + fmt(m2, 1) + '%') +
      assume(T('النتيجة 3-0 تعني أن الفائز خد كل الأشواط. المصدر لا يحمل نتائج الأشواط نفسها، فالنسبة محسوبة من النتيجة النهائية.',
        'A 3-0 score means the winner took every set. The source carries no per-set scores, so the share comes from the final score.')) +
      concl(T('الاكتساح قل من ' + fmt(m1, 1) + '% إلى ' + fmt(m2, 1) + '% بين الفترتين. المباريات بقت أطول وأقرب، فأي رقم عن «قوة» فريق في الكرة الطائرة لازم يفصل بين الفترتين.',
        'Sweeps fell from ' + fmt(m1, 1) + '% to ' + fmt(m2, 1) + '% between the two periods. Matches became longer and closer, so any figure about a team’s strength in volleyball must separate the two periods.'));
  } });

ana({ sec: 'balance',
  t: T('الكرة الطائرة: المباريات الخمسة أشواط، ونسبة 3-2', 'Volleyball: five-set matches and the 3-2 share'),
  s: T('نسبة المباريات التي تصل إلى الشوط الخامس في كل نسخة، وهي أطول مباراة ممكنة في الصيغة.',
    'The share of matches reaching a fifth set in each edition, the longest a match can run in this format.'),
  ex: { w: T('بيعد المباريات اللي انتهت 3-2، ويشوف نسبتها في كل نسخة.',
      'It counts matches that ended 3-2 and follows their share by edition.'),
    a: T('زي ما تتابع نسبة الماتشات اللي بتروح للوقت الإضافي في بطولة.',
      'Like tracking the share of games that go to extra time in a tournament.'),
    s: T('النتيجة النهائية 3-2 في ملف الكرة الطائرة.',
      'A 3-2 final score in the volleyball file.'),
    y: T('النسبة دي مقياس مباشر للتقارب: كل ما زادت، زاد عدد المباريات اللي اتحددت في الشوط الأخير.',
      'This share measures closeness directly: the higher it is, the more matches were settled in the final set.') },
  run: function () {
    var si = SPT.volleyball, pts = [], rows = [], tot5 = 0, tot = 0;
    editionYears(si).forEach(function (y) {
      var ms = BYSPORT[si].filter(function (m) { return m[1] === y && hasScore(m); });
      var f = ms.filter(function (m) { return (m[4] === 3 && m[5] === 2) || (m[5] === 3 && m[4] === 2); }).length;
      tot5 += f; tot += ms.length;
      pts.push([y, share(f, ms.length) * 100]);
      rows.push([iso(String(y)), fmt(ms.length), fmt(f), pct(share(f, ms.length))]);
    });
    var hi = pts.slice().sort(function (a, b) { return b[1] - a[1]; })[0];
    return fig([
      F(t('مباريات 3-2', '3-2 matches'), fmt(tot5), t('من ' + fmt(tot), 'of ' + fmt(tot)), 'all editions'),
      F(t('نسبتها', 'Their share'), pct(share(tot5, tot)), t('', ''), ''),
      F(t('أعلى نسخة', 'Highest edition'), iso(String(hi[0])), fmt(hi[1], 1) + '%', ''),
      F(t('أقل نسخة', 'Lowest edition'), iso(String(pts.slice().sort(function (a, b) { return a[1] - b[1]; })[0][0])), fmt(pts.slice().sort(function (a, b) { return a[1] - b[1]; })[0][1], 1) + '%', '')
    ]) + lineChart({ series: [{ name: t('نسبة 3-2', '3-2 share'), color: '#9a5b12', pts: pts }], h: 240 }) +
      table([t('النسخة', 'Edition'), t('مباريات', 'Matches'), t('3-2', '3-2'), t('النسبة', 'Share')], rows) +
      formula('3-2 share = count(3-2 or 2-3) / matches = ' + tot5 + ' / ' + tot + ' = ' + pct(share(tot5, tot))) +
      assume(T('كل نسخة من الكرة الطائرة أقيمت بصيغة الأفضل من خمسة أشواط، وهو ما تفترضه هذه المقارنة.',
        'Every volleyball edition used the best-of-five format, which this comparison assumes.')) +
      concl(T('حوالي ' + pct(share(tot5, tot)) + ' من مباريات الكرة الطائرة في البيانات وصلت للشوط الخامس. ده يعني أن رقم «نسبة الفوز» في الرياضة دي بيقيس نتائج مباريات كتير منها اتحسم في آخر شوط.',
        'About ' + pct(share(tot5, tot)) + ' of volleyball matches in the data reached a fifth set. A win share in this sport therefore rests on many matches settled in the final set.'));
  } });

ana({ sec: 'balance',
  t: T('مباريات انتهت بصفر لأحد الطرفين: من 0.6% إلى 52%', 'Matches where one side scored nothing: from 0.6% to 52%'),
  s: T('نسبة المباريات التي لم يسجل فيها أحد الطرفين، وكم منها انتهى 0-0، في كل رياضة.',
    'The share of matches where one side failed to score, and how many ended 0-0, in each sport.'),
  ex: { w: T('بيعد المباريات اللي فيها صفر في أحد العمودين، ويفصل بين صفر واحد وصفرين.',
      'It counts matches with a zero in one column and separates one zero from two.'),
    a: T('زي ما تفرق بين ماتش انتهى 1-0 وماتش انتهى 0-0: الأول فيه هدف والثاني مفيش.',
      'Like telling a 1-0 from a 0-0: the first had a goal, the second none.'),
    s: T('عمودا النتيجة، والمباريات المُمنوحة (فورفيت) مستبعدة لأن نتيجتها إدارية.',
      'The two score columns, with awarded (forfeit) results left out because their score is administrative.'),
    y: T('الصفر المتكرر معناه أن الرياضة بتعاقب الفريق اللي مش بيسجل، وده بيغير معنى التعادل.',
      'A frequent zero means the sport punishes a side that cannot score, which changes what a draw means.') },
  run: function () {
    var rows = [], most = null, least = null;
    SP.forEach(function (s, i) {
      var ms = scored(i);
      if (!ms.length) return;
      var one = ms.filter(function (m) { return m[4] === 0 || m[5] === 0; }).length;
      var both = ms.filter(function (m) { return m[4] === 0 && m[5] === 0; }).length;
      var sh = share(one, ms.length);
      if (most === null || sh > most.v) most = { si: i, v: sh };
      if (least === null || sh < least.v) least = { si: i, v: sh };
      rows.push([spName(i), fmt(ms.length), fmt(one), pct(sh), fmt(both), pct(share(both, ms.length))]);
    });
    rows.sort(function (a, b) { return parseFloat(y3(b[3])) - parseFloat(y3(a[3])); });
    return fig([
      F(t('أعلى نسبة صفر', 'Most shutouts'), spName(most.si), pct(most.v), ''),
      F(t('أقل نسبة صفر', 'Fewest shutouts'), spName(least.si), pct(least.v), ''),
      F(t('مباريات 0-0 في كرة القدم', 'Goalless draws in soccer'), BYSPORT[SPT.soccer].filter(function (m) { return hasScore(m) && m[4] === 0 && m[5] === 0; }).length, t('مباراة', 'matches'), prov(SPT.soccer, editionYears(SPT.soccer))),
      F(t('مباريات 0-0 في البيانات', 'Goalless matches in the data'), SP.reduce(function (a, s, i) { return a + scored(i).filter(function (m) { return m[4] === 0 && m[5] === 0; }).length; }, 0), t('مباراة', 'matches'), '')
    ]) + table([t('الرياضة', 'Sport'), t('مباريات', 'Matches'), t('صفر لأحد الطرفين', 'One side on zero'), t('النسبة', 'Share'), t('0-0', '0-0'), t('نسبتها', 'Share')], rows) +
      formula('shutout share = count(score 1 = 0 or score 2 = 0) / matches with a score\ngoalless share = count(0-0) / matches with a score') +
      assume(T('الصفر هنا نتيجة حقيقية لا خانة فارغة: خانة النتيجة الفارغة (الكريكيت) مستبعدة أصلاً لأنها بلا نتائج.',
        'A zero here is a real result, not an empty cell: empty score cells (cricket) are already excluded because the file has no scores.')) +
      concl(T('في ' + spName(most.si) + ' ' + pct(most.v) + ' من المباريات بتنتهي بصفر لأحد الطرفين، مقابل ' + pct(least.v) + ' في ' + spName(least.si) +
        '. الفرق ده بيغير معنى «نسبة الفوز» نفسها، لأن في رياضة الفوز بيتطلب تسجيل وفي أخرى مش لازم.',
        'In ' + spName(most.si) + ' ' + pct(most.v) + ' of matches end with one side on zero, against ' + pct(least.v) + ' in ' + spName(least.si) +
        '. That gap changes what a win share means, because in one sport winning requires scoring and in another it does not.'));
  } });

ana({ sec: 'balance',
  t: T('النتيجة الأكثر تكراراً في كل رياضة، وعدد النتائج المختلفة', 'The most repeated scoreline in each sport, and how many distinct scorelines exist'),
  s: T('النتيجة الأكثر شيوعاً في كل رياضة ونسبتها، وعدد النتائج المختلفة التي ظهرت فيها.',
    'The commonest scoreline in each sport with its share, and the number of distinct scorelines that ever appeared.'),
  ex: { w: T('بيعد كل نتيجة (مثلاً 1-0 و2-1) ويشوف أكتر واحدة تكررت، وكم نتيجة مختلفة ظهرت.',
      'It counts every scoreline (1-0, 2-1 and so on), finds the most repeated, and counts how many distinct ones appeared.'),
    a: T('زي ما تلاقي في دفتر نتائج إن 1-0 هي النتيجة المعتادة في الكورة.',
      'Like finding in a results book that 1-0 is the usual soccer score.'),
    s: T('زوج (نتيجة 1، نتيجة 2) لكل صف، بغض النظر عن مين الفريق الأول.',
      'The pair (score 1, score 2) of every row, regardless of which side is listed first.'),
    y: T('عدد النتائج المختلفة بيوضح قد إيه الرياضة غنية بالنتائج، والنتيجة الشائعة بتوضح الشكل المعتاد للمباراة.',
      'The number of distinct scorelines shows how varied a sport is, and the commonest one shows the typical shape of a match.') },
  run: function () {
    var rows = [], mostShared = null;
    SP.forEach(function (s, i) {
      var ms = scored(i);
      if (!ms.length) return;
      var c = {};
      ms.forEach(function (m) {
        var a = Math.min(m[4], m[5]), b = Math.max(m[4], m[5]);
        var k = a + '-' + b;
        c[k] = (c[k] || 0) + 1;
      });
      var keys = Object.keys(c).sort(function (x, y) { return c[y] - c[x]; });
      var top = keys[0], sh = share(c[top], ms.length);
      if (mostShared === null || sh > mostShared.v) mostShared = { si: i, v: sh, k: top };
      rows.push([spName(i), '<span class="ltr">' + top + '</span>', fmt(c[top]), pct(sh), fmt(keys.length), fmt(ms.length)]);
    });
    return fig([
      F(t('أكثر نتيجة تكراراً', 'Most repeated scoreline'), mostShared.k, pct(mostShared.v), spName(mostShared.si)),
      F(t('أكثر رياضة تنوعاً', 'Most varied sport'), rows.slice().sort(function (a, b) { return parseFloat(String(b[4]).replace(/,/g, '')) - parseFloat(String(a[4]).replace(/,/g, '')); })[0][0], '', ''),
      F(t('أقل رياضة تنوعاً', 'Least varied sport'), rows.slice().sort(function (a, b) { return parseFloat(String(a[4]).replace(/,/g, '')) - parseFloat(String(b[4]).replace(/,/g, '')); })[0][0], '', ''),
      F(t('نتائج مختلفة في البيانات', 'Distinct scorelines in the data'), fmt(rows.reduce(function (a, r) { return a + parseFloat(String(r[4]).replace(/,/g, '')); }, 0)), t('نتيجة', 'scorelines'), 'summed over sports')
    ]) + table([t('الرياضة', 'Sport'), t('الأكثر تكراراً', 'Commonest'), t('مرات', 'Times'), t('نسبتها', 'Share'), t('نتائج مختلفة', 'Distinct'), t('مباريات', 'Matches')], rows) +
      formula('scoreline = (lower score, higher score), so 1-0 and 0-1 are one scoreline\nshare = count(scoreline) / matches with a score') +
      assume(T('ترتيب النتيجة مطبَّع (الأصغر أولاً) عشان لا يتأثر بترتيب الفريقين، وهو ترتيب غير محايد كما بين القسم السابق.',
        'The scoreline is normalised (lower score first) so it is not affected by the team order, which the previous section showed to be non-neutral.')) +
      concl(T('النتيجة الشائعة في الكرة الطائرة (' + mostShared.k + ') بتغطي ' + pct(mostShared.v) + '، وفي كرة القدم النتيجة الشائعة أقل من سُبع المباريات. يعني الرياضة اللي نتائجها محدودة بتقولك النتيجة قبل ما تبدأ.',
        'The commonest volleyball scoreline (' + mostShared.k + ') covers ' + pct(mostShared.v) + ', while in soccer the commonest covers under a seventh of matches. A sport with few possible scores tells you the result before it starts.'));
  } });

function y3(s) { return String(s).replace('%', '').replace(/,/g, ''); }
