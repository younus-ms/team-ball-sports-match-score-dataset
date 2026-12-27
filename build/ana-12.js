/* ==========================================================================
   Section 13 — projections and reverse calculations
   Every figure here is either measured (from the rows) or computed (from a
   printed formula). Nothing is a forecast of a real future match.
   ========================================================================== */
sec('proj', 'إسقاطات وحسابات عكسية', 'Projections and reverse calculations');

/* the most repeated pairing of a sport, used by several projections */
function busiestPair(si) {
  var c = {};
  BYSPORT[si].forEach(function (m) {
    var a = Math.min(m[2], m[3]), b = Math.max(m[2], m[3]);
    var k = a + '|' + b;
    c[k] = (c[k] || 0) + 1;
  });
  var best = null;
  Object.keys(c).forEach(function (k) {
    if (!best || c[k] > best.n) best = { a: +k.split('|')[0], b: +k.split('|')[1], n: c[k] };
  });
  return best;
}
/* independent Poisson over 0..K for two means; returns win/draw/loss and the mode */
function poissonMatch(la, lb, K) {
  K = K || 24;
  var pA = 0, pD = 0, pB = 0, mode = null;
  for (var i = 0; i <= K; i++) {
    for (var j = 0; j <= K; j++) {
      var p = poissonPmf(i, la) * poissonPmf(j, lb);
      if (i > j) pA += p; else if (i === j) pD += p; else pB += p;
      if (!mode || p > mode.p) mode = { i: i, j: j, p: p };
    }
  }
  return { a: pA, d: pD, b: pB, mode: mode };
}

ana({ sec: 'proj',
  t: T('نموذجان لنفس المباراة: المواجهات المباشرة مقابل بواسون', 'Two models for one match: head-to-head against Poisson'),
  s: T('أكثر ثنائي تقابلاً في كرة القدم: احتمال فوز كل طرف من سجلهما المباشر، ومن متوسط تسجيلهما، والفرق بين النموذجين.',
    'Soccer’s most repeated pairing: each side’s chance from their head-to-head record and from their scoring averages, with the gap between the two models.'),
  ex: { w: T('بيحسب نفس السؤال بطريقتين: مرة من تاريخ المواجهات، ومرة من متوسط تسجيل كل فريق.',
      'It answers the same question twice: once from the head-to-head record, once from each team’s scoring average.'),
    a: T('زي ما تسأل عن فرصة فريق في ماتش، مرة بناء على لقاءاتهم السابقة، ومرة بناء على معدل أهداف كل واحد.',
      'Like asking about a team’s chance once from past meetings and once from each side’s scoring rate.'),
    s: T('المواجهات المباشرة من الصفوف، ومتوسط التسجيل من كل مباريات كل فريق في نفس الملف.',
      'Head-to-head from the rows, scoring averages from every match each team played in the same file.'),
    y: T('اختلاف النموذجين بيقول قد إيه النتيجة حساسة للطريقة، وأي رقم واحد بلا ذكر طريقته يبقى ناقص.',
      'A gap between the models shows how sensitive the answer is to the method, and a single figure without its method is incomplete.') },
  run: function () {
    var si = SPT.soccer, pr = busiestPair(si), hh = head2head(si, pr.a, pr.b);
    var ra = teamRecord(si, pr.a), rb = teamRecord(si, pr.b);
    var dec = hh.aw + hh.bw, pMeas = dec ? hh.aw / dec : null;
    var pSm = (hh.aw + 1) / (dec + 2);
    var la = ra.p ? ra.gf / ra.p : 0, lb = rb.p ? rb.gf / rb.p : 0;
    var po = poissonMatch(la, lb);
    return fig([
      F(t('المواجهات المباشرة', 'Head-to-head meetings'), hh.p, t('مباراة', 'matches'), prov(si, hh.yrs)),
      F(t('فوز ' + TEAMS[pr.a], 'Wins for ' + TEAMS[pr.a]), hh.aw, t('مباراة', 'matches'), ''),
      F(t('فوز ' + TEAMS[pr.b], 'Wins for ' + TEAMS[pr.b]), hh.bw, t('مباراة', 'matches'), ''),
      F(t('تعادل', 'Drawn'), hh.d, t('مباراة', 'matches'), ''),
      F(t('احتمال ' + TEAMS[pr.a] + ' من المواجهات', 'Chance from head-to-head'), pct(pSm), t('محسوب', 'computed'), 'Laplace prior 1'),
      F(t('احتمال ' + TEAMS[pr.a] + ' من بواسون', 'Chance from Poisson'), pct(po.a), t('محسوب', 'computed'), 'λ from scoring averages'),
      F(t('الفرق بين النموذجين', 'Gap between models'), sgn((po.a - pSm) * 100, 1) + ' ' + t('نقطة', 'points'), '', '')
    ]) + formula('measured: p = (' + hh.aw + ' + 1) / (' + dec + ' + 2) = ' + pSm.toFixed(4) +
      '\nPoisson: λ_A = ' + ra.gf + ' / ' + ra.p + ' = ' + la.toFixed(3) + ', λ_B = ' + rb.gf + ' / ' + rb.p + ' = ' + lb.toFixed(3) +
      '\nP(A) = Σ_{i>j} Pois(i;λ_A)·Pois(j;λ_B) = ' + po.a.toFixed(4) + ', P(draw) = ' + po.d.toFixed(4) + ', P(B) = ' + po.b.toFixed(4)) +
      assume(T('المواجهات المباشرة صغيرة العينة فتُنعَّم بمقدَّم 1، وبواسون يفترض استقلال الفريقين وثبات متوسط التسجيل عبر النسخ.',
        'The head-to-head sample is small and is smoothed with a prior of 1, while Poisson assumes the two sides are independent and each scoring average is constant across editions.')) +
      concl(T('النموذجان يعطيان ' + pct(pSm) + ' و' + pct(po.a) + '، بفرق ' + fmt(Math.abs(po.a - pSm) * 100, 1) +
        ' نقطة. الاتفاق النسبي يعني أن النتيجة مش حساسة للطريقة، والفرق الكبير كان معناه أن أي رقم واحد لا يكفي.',
        'The two models give ' + pct(pSm) + ' and ' + pct(po.a) + ', a gap of ' + fmt(Math.abs(po.a - pSm) * 100, 1) +
        ' points. Relative agreement means the answer is not sensitive to the method; a large gap would mean one figure is not enough.'));
  } });

ana({ sec: 'proj',
  t: T('النتيجة الأكثر احتمالاً في مباراة محددة', 'The most likely scoreline in a given match'),
  s: T('لكل نتيجة ممكنة احتمالها من نموذج بواسون، والنتيجة الأكثر احتمالاً، واحتمال التعادل.',
    'Every possible scoreline’s probability under the Poisson model, the most likely one, and the chance of a draw.'),
  ex: { w: T('بيحسب احتمال كل نتيجة من متوسط تسجيل الفريقين، ويختار الأعلى.',
      'It computes the probability of every scoreline from both scoring averages and picks the highest.'),
    a: T('زي ما تحسب احتمال 1-0 و2-1 و0-0 قبل ماتش، وتشوف أكتر نتيجة متوقعة.',
      'Like computing the chance of 1-0, 2-1 and 0-0 before a match and seeing which is likeliest.'),
    s: T('متوسط تسجيل كل فريق من مبارياته في نفس الملف، والاحتمال من توزيع بواسون.',
      'Each team’s scoring average from its matches in the same file, with probability from the Poisson distribution.'),
    y: T('النتيجة الأكثر احتمالاً حتى لو كانت 1-0، احتمالها أقل من النص في العادة، وده بيبين أن التنبؤ بنتيجة بعينها صعب.',
      'Even the likeliest scoreline is usually under half, which shows how hard it is to predict an exact result.') },
  run: function () {
    var si = SPT.soccer, pr = busiestPair(si);
    var ra = teamRecord(si, pr.a), rb = teamRecord(si, pr.b);
    var la = ra.gf / ra.p, lb = rb.gf / rb.p, po = poissonMatch(la, lb);
    var rows = [];
    for (var i = 0; i <= 4; i++) {
      for (var j = 0; j <= 4; j++) {
        var p = poissonPmf(i, la) * poissonPmf(j, lb);
        if (p > 0.02) rows.push([i + '-' + j, pct(p, 2)]);
      }
    }
    return fig([
      F(t('المباراة', 'The match'), esc(TEAMS[pr.a]) + ' × ' + esc(TEAMS[pr.b]), prov(si, editionYears(si)), ''),
      F(t('متوسط ' + TEAMS[pr.a], 'Average for ' + TEAMS[pr.a]), fmt(la, 2), t('هدف/مباراة', 'goals per match'), ra.gf + ' / ' + ra.p),
      F(t('متوسط ' + TEAMS[pr.b], 'Average for ' + TEAMS[pr.b]), fmt(lb, 2), t('هدف/مباراة', 'goals per match'), rb.gf + ' / ' + rb.p),
      F(t('أكثر نتيجة احتمالاً', 'Most likely scoreline'), po.mode.i + '-' + po.mode.j, pct(po.mode.p, 2), ''),
      F(t('احتمال التعادل', 'Chance of a draw'), pct(po.d), '', '')
    ]) + table([t('النتيجة', 'Scoreline'), t('الاحتمال', 'Probability')], rows) +
      formula('P(i, j) = e^−λ_A · λ_A^i / i!  ×  e^−λ_B · λ_B^j / j!\nλ_A = ' + la.toFixed(3) + ', λ_B = ' + lb.toFixed(3) +
        '\nmost likely: ' + po.mode.i + '-' + po.mode.j + ' at ' + pct(po.mode.p, 2)) +
      assume(T('النقاط المسجلة تتبع بواسون مستقل، وهو تقريب: في الواقع تباين النتائج أكبر من بواسون، والموديل لا يعرف قوة الخصم.',
        'Scores follow independent Poisson distributions, which is an approximation: real scores vary more than Poisson allows, and the model does not know the opponent’s strength.')) +
      concl(T('أكثر نتيجة احتمالاً هي ' + po.mode.i + '-' + po.mode.j + ' باحتمال ' + pct(po.mode.p, 2) +
        '، وأغلب النتائج الفردية الأخرى أقل من ذلك. التنبؤ بنتيجة بعينها ضعيف حتى مع نموذج محسوب، وده حد طبيعي للبيانات.',
        'The most likely scoreline is ' + po.mode.i + '-' + po.mode.j + ' at ' + pct(po.mode.p, 2) +
        ', and most other individual scorelines sit below it. Predicting an exact result stays weak even with a computed model, which is a natural limit of the data.'));
  } });

ana({ sec: 'proj',
  t: T('بالعكس: كم مباراة تحتاج للوصول إلى 90%؟', 'In reverse: how many matches does 90% take?'),
  s: T('أقصر سلسلة تعطي الطرف الأقوى احتمالاً 90% أو أكثر، من نفس احتمال المباراة الواحدة.',
    'The shortest series that gives the stronger side a 90% chance or better, from the same single-match probability.'),
  ex: { w: T('بيجرب أطوال السلاسل بالترتيب ويختار أول طول يوصل لـ90%.',
      'It tries series lengths in order and takes the first that reaches 90%.'),
    a: T('زي ما تسأل: كام ماتش محتاج عشان تبقى شبه متأكد من الفوز بالبطولة؟',
      'Like asking how many games are needed to be nearly sure of taking the tie.'),
    s: T('نفس معادلة السلسلة المستخدمة في شاشة المحاكاة، مع احتمال المباراة من المواجهات المباشرة المنعّمة.',
      'The same series formula used on the simulation screen, with the match probability from the smoothed head-to-head record.'),
    y: T('الرقم بيبين إن الأفضلية الصغيرة محتاجة سلسلة طويلة عشان تبان، وده قرار في تنظيم البطولات.',
      'The figure shows a small edge needs a long series to show, which is a decision about how a competition is run.') },
  run: function () {
    var si = SPT.soccer, pr = busiestPair(si), hh = head2head(si, pr.a, pr.b);
    var dec = hh.aw + hh.bw, p = (hh.aw + 1) / (dec + 2);
    var found = null;
    for (var n = 1; n <= 31; n += 2) {
      var sp = seriesProb(p, n);
      if (sp >= 0.9) { found = { n: n, sp: sp }; break; }
    }
    var rows = [];
    [1, 3, 5, 7, 9, 11, 15, 21].forEach(function (n) {
      rows.push([n === 1 ? t('مباراة واحدة', 'single match') : t('الأفضل من ', 'best of ') + n, pct(seriesProb(p, n))]);
    });
    return fig([
      F(t('احتمال المباراة الواحدة', 'Single-match chance'), pct(p), t('من المواجهات المباشرة', 'from head-to-head'), hh.aw + ' / ' + dec + ' + prior'),
      F(t('أقصر سلسلة تصل 90%', 'Shortest series reaching 90%'), found ? (found.n === 1 ? t('مباراة واحدة', 'single match') : t('الأفضل من ', 'best of ') + found.n) : t('أكثر من 31', 'more than 31'), found ? pct(found.sp) : '', ''),
      F(t('احتمال الأفضل من 7', 'Best of 7'), pct(seriesProb(p, 7)), '', ''),
      F(t('احتمال الأفضل من 3', 'Best of 3'), pct(seriesProb(p, 3)), '', '')
    ]) + table([t('الصيغة', 'Format'), t('احتمال الفوز', 'Chance of winning')], rows) +
      formula('P(series) = Σ(k=0..m−1) C(m−1+k, k) · p^m · (1−p)^k, m = ceil(n/2)\nwith p = ' + p.toFixed(4) +
        (found ? '\nfirst n with P ≥ 0.90: n = ' + found.n + ' (P = ' + found.sp.toFixed(4) + ')' : '\nno n ≤ 31 reaches 0.90')) +
      assume(T('المباريات مستقلة بنفس الاحتمال، ولا تعادل في مباريات السلسلة، وهو تقريب لرياضة فيها تعادل مثل كرة القدم.',
        'Matches are independent with the same probability and none ends level, which is an approximation for a sport with draws such as soccer.')) +
      concl(T('الفريق اللي احتمال فوزه في المباراة ' + pct(p) + ' محتاج ' + (found ? (found.n === 1 ? 'مباراة واحدة' : 'سلسلة من ' + found.n) : 'أكثر من 31 مباراة') +
        ' للوصول إلى 90%. يعني الفرق الصغير في المستوى بيحتاج صيغة طويلة عشان يبان في النتيجة.',
        'A side with a ' + pct(p) + ' single-match chance needs ' + (found ? (found.n === 1 ? 'one match' : 'a series of ' + found.n) : 'more than 31 matches') +
        ' to reach 90%. A small edge in level therefore needs a long format before it shows in the result.'));
  } });

ana({ sec: 'proj',
  t: T('بالعكس: كام مباراة محتاجة مصر عشان توصل لنسبة فوز 50% في الكرة الطائرة؟', 'In reverse: how many matches does Egypt need to reach a 50% win share in volleyball?'),
  s: T('عدد المباريات المتتالية التي يجب أن تفوز بها مصر لترفع نسبتها من 14.1% إلى 50%، بافتراض الفوز بكل ما يأتي.',
    'The number of consecutive wins Egypt needs to lift its share from 14.1% to 50%, assuming it wins every coming match.'),
  ex: { w: T('بيحل معادلة النسبة من جديد بعد إضافة عدد من الانتصارات.',
      'It solves the share equation again after adding a number of wins.'),
    a: T('زي ما تسأل: كام ماتش كسبان ورا بعض عشان المعدل يوصل للنص؟',
      'Like asking how many wins in a row it takes to lift an average to half.'),
    s: T('سجل مصر في الكرة الطائرة: 78 مباراة، 11 انتصاراً.',
      'Egypt’s volleyball record: 78 matches, 11 wins.'),
    y: T('الرقم بيبين أن المعدل التاريخي بطيء التغير: تحسينه يحتاج سلسلة أطول من أي بطولة واحدة.',
      'The figure shows how slowly a historical rate moves: improving it takes a run longer than any single tournament.') },
  run: function () {
    var si = SPT.volleyball, eg = TEAMS.indexOf('Egypt');
    var r = teamRecord(si, eg), target = 0.5;
    var need = (target * r.p - r.w) / (1 - target);
    var n = Math.ceil(need);
    return fig([
      F(t('سجل مصر', 'Egypt’s record'), r.w + ' / ' + r.p, t('فوز / مباريات', 'wins / matches'), prov(si, editionYears(si))),
      F(t('نسبتها الآن', 'Its share now'), pct(r.w / r.p), '', ''),
      F(t('انتصارات متتالية مطلوبة', 'Consecutive wins needed'), fmt(n), t('مباراة', 'matches'), 'to reach 50%'),
      F(t('مباريات إجمالية بعدها', 'Total matches then'), fmt(r.p + n), t('مباراة', 'matches'), ''),
      F(t('نسبة الفوز بعدها', 'Share then'), pct((r.w + n) / (r.p + n)), '', '')
    ]) + formula('target = (w + n) / (p + n)\nn = (target · p − w) / (1 − target) = (0.5 × ' + r.p + ' − ' + r.w + ') / 0.5 = ' + need.toFixed(1) +
      '\nceiling = ' + n + ' wins in a row') +
      assume(T('كل مباراة قادمة تُفوز، وهو أفضل سيناريو ممكن، ولا تُحسب تعادلات لأن الكرة الطائرة بلا تعادل.',
        'Every coming match is won, which is the best possible case, and no draws are counted because volleyball has none.')) +
      concl(T('مصر محتاجة ' + n + ' انتصاراً متتالياً لترفع نسبتها إلى 50%، أي أكثر من ' + fmt(n / r.p, 1) +
        ' ضعف عدد مبارياتها الحالية. ده يبين إن المعدل التاريخي مش بيتحسن ببطولة واحدة، وإن أي تقييم لازم يذكر الفترة.',
        'Egypt needs ' + n + ' wins in a row to reach 50%, more than ' + fmt(n / r.p, 1) +
        ' times its current match count. A historical rate does not improve in one tournament, and any assessment must name its period.'));
  } });

ana({ sec: 'proj',
  t: T('مجموعة من ثلاث مباريات: احتمال الفوز بالثلاثة، وبالعكس الاحتمال المطلوب', 'A three-match group: the chance of winning all three, and the chance needed'),
  s: T('احتمال الفوز بثلاث مباريات متتالية من احتمال المباراة الواحدة، والاحتمال المطلوب لكل مباراة للوصول إلى 50%.',
    'The chance of winning three matches in a row from the single-match probability, and the per-match chance needed to reach 50%.'),
  ex: { w: T('بيضرب احتمال المباراة في نفسه ثلاث مرات، ويحل المعادلة بالعكس.',
      'It multiplies the single-match chance by itself three times, then solves the equation backwards.'),
    a: T('زي ما تحسب فرصة فريق يكسب مجموعته بثلاث انتصارات.',
      'Like computing a team’s chance of winning its group with three wins.'),
    s: T('احتمال المباراة من المواجهات المباشرة المنعّمة لأكثر ثنائي تقابلاً في كرة القدم.',
      'The single-match chance from the smoothed head-to-head record of soccer’s most repeated pairing.'),
    y: T('الفرق بين 60% في المباراة و21.6% في المجموعة يوضح إن الصيغة بتضاعف أثر الفرق الصغير.',
      'The gap between 60% in one match and 21.6% in a group shows how a format multiplies a small edge.') },
  run: function () {
    var si = SPT.soccer, pr = busiestPair(si), hh = head2head(si, pr.a, pr.b);
    var dec = hh.aw + hh.bw, p = (hh.aw + 1) / (dec + 2);
    var p3 = Math.pow(p, 3), needP = Math.pow(0.5, 1 / 3);
    return fig([
      F(t('احتمال المباراة', 'Single-match chance'), pct(p), '', ''),
      F(t('احتمال الفوز بالثلاثة', 'Chance of winning all three'), pct(p3), t('محسوب', 'computed'), 'p³'),
      F(t('المطلوب لكل مباراة لـ50%', 'Needed per match for 50%'), pct(needP), t('محسوب', 'computed'), '0.5^(1/3)'),
      F(t('الفجوة', 'Gap'), sgn((needP - p) * 100, 1) + ' ' + t('نقطة', 'points'), '', '')
    ]) + formula('P(all three) = p³ = ' + p.toFixed(4) + '³ = ' + p3.toFixed(4) +
      '\nneeded p for P = 0.5: p = 0.5^(1/3) = ' + needP.toFixed(4)) +
      assume(T('المباريات الثلاث مستقلة ومتساوية الاحتمال، وهو تقريب لأن الخصوم يختلفون والترتيب يؤثر في الجدول.',
        'The three matches are independent with equal probability, which is an approximation because opponents differ and the schedule matters.')) +
      concl(T('فريق احتماله ' + pct(p) + ' في المباراة عنده ' + pct(p3) + ' فقط للفوز بالثلاثة، وللوصول إلى 50% في المجموعة محتاج ' + pct(needP) +
        ' لكل مباراة. الصيغة القصيرة بتعاقب الفريق الأضعف أكتر من المباراة الواحدة.',
        'A side with a ' + pct(p) + ' single-match chance has only ' + pct(p3) + ' of winning all three, and reaching 50% in the group needs ' + pct(needP) +
        ' per match. A short format punishes the weaker side more than a single match does.'));
  } });

ana({ sec: 'proj',
  t: T('قوة الفريق من نسبة فوزه: برادلي-تيري مقابل التنعيم', 'Team strength from its win share: Bradley-Terry against smoothing'),
  s: T('تقدير قوة كل فريق من نسبة فوزه (نسبة الانتصارات إلى الخسائر)، ثم احتمال المواجهة بين الفريقين، ومقارنته بتقدير التنعيم.',
    'Each team’s strength estimated from its win-to-loss ratio, then the head-to-head chance between the two, compared with the smoothed estimate.'),
  ex: { w: T('بيحول نسبة الفوز إلى «قوة» نسبية، ويستخدمها لحساب احتمال مواجهة بين فريقين.',
      'It turns a win share into a relative strength and uses it for a head-to-head probability.'),
    a: T('زي ما تعطي كل فريق نقاط قوة من سجله، وتحسب المواجهة من نسبة القوتين.',
      'Like giving each side a strength score from its record and computing the match from the ratio of strengths.'),
    s: T('سجل كل فريق في الرياضة، ثم صيغة برادلي-تيري المعتادة.',
      'Each team’s record in the sport, then the standard Bradley-Terry formula.'),
    y: T('النموذج ده بيستخدم كل مباريات الفريقين لا مواجهاتهما فقط، فبيقلل أثر العينة الصغيرة.',
      'This model uses all of both teams’ matches rather than only their meetings, which reduces the effect of a small sample.') },
  run: function () {
    var si = SPT.soccer, pr = busiestPair(si), hh = head2head(si, pr.a, pr.b);
    var ra = teamRecord(si, pr.a), rb = teamRecord(si, pr.b);
    var sa = ra.l ? ra.w / ra.l : ra.w, sb = rb.l ? rb.w / rb.l : rb.w;
    var pBT = (sa + sb) ? sa / (sa + sb) : null;
    var dec = hh.aw + hh.bw, pSm = (hh.aw + 1) / (dec + 2);
    return fig([
      F(t('قوة ' + TEAMS[pr.a], 'Strength of ' + TEAMS[pr.a]), fmt(sa, 2), t('انتصارات ÷ خسائر', 'wins ÷ losses'), ra.w + ' / ' + ra.l),
      F(t('قوة ' + TEAMS[pr.b], 'Strength of ' + TEAMS[pr.b]), fmt(sb, 2), t('انتصارات ÷ خسائر', 'wins ÷ losses'), rb.w + ' / ' + rb.l),
      F(t('احتمال برادلي-تيري', 'Bradley-Terry chance'), pct(pBT), t('محسوب', 'computed'), 's_A / (s_A + s_B)'),
      F(t('تقدير التنعيم', 'Smoothed estimate'), pct(pSm), t('محسوب', 'computed'), 'head-to-head'),
      F(t('الفرق', 'Gap'), sgn((pBT - pSm) * 100, 1) + ' ' + t('نقطة', 'points'), '', '')
    ]) + formula('s_i = wins_i / losses_i\nP(A beats B) = s_A / (s_A + s_B)\n  = ' + sa.toFixed(3) + ' / (' + sa.toFixed(3) + ' + ' + sb.toFixed(3) + ') = ' + pBT.toFixed(4)) +
      assume(T('نسبة الانتصارات إلى الخسائر مقياس قوة مقبول عندما تكون الخصوم متقاربة، وهو تقريب بلا وزن لقوة الخصم.',
        'The win-to-loss ratio is an acceptable strength measure when opponents are comparable, an approximation that does not weight opposition strength.')) +
      concl(T('برادلي-تيري بيضع ' + TEAMS[pr.a] + ' عند ' + pct(pBT) + ' مقابل ' + pct(pSm) + ' من التنعيم، بفرق ' + fmt(Math.abs(pBT - pSm) * 100, 1) +
        ' نقطة. الفرق هنا بيوضح أن تقدير المواجهة يعتمد على السجل الكامل أكثر من اللقاءات المباشرة.',
        'Bradley-Terry puts ' + TEAMS[pr.a] + ' at ' + pct(pBT) + ' against the smoothed ' + pct(pSm) + ', a gap of ' + fmt(Math.abs(pBT - pSm) * 100, 1) +
        ' points. The gap shows that a head-to-head estimate leans on the full record more than on the meetings themselves.'));
  } });

ana({ sec: 'proj',
  t: T('تحقق بالمحاكاة: 20,000 مجموعة من ثلاث مباريات', 'A simulation check: 20,000 three-match groups'),
  s: T('محاكاة حسابية لمجموعة من ثلاث مباريات بنفس الاحتمال، ومقارنتها بالحساب النظري.',
    'A computational simulation of a three-match group at the same probability, compared with the closed-form answer.'),
  ex: { w: T('بيلعب المجموعة 20,000 مرة بأرقام عشوائية ثابتة، ويقارن النتيجة بالمعادلة.',
      'It plays the group 20,000 times with fixed random numbers and compares the result with the formula.'),
    a: T('زي ما تجرب نفس التجربة آلاف المرات وتشوف النسبة الفعلية.',
      'Like repeating the same trial thousands of times and reading the observed rate.'),
    s: T('مولّد أرقام ثابت البذرة (20261226)، فيعطي نفس النتيجة في كل تشغيل.',
      'A fixed-seed generator (20261226), so it gives the same result on every run.'),
    y: T('لو الحساب والمحاكاة اتفقوا، فالمعادلة سليمة والكود بيلعب اللعبة الصحيحة.',
      'If the formula and the simulation agree, the equation is sound and the code plays the right game.') },
  run: function () {
    var si = SPT.soccer, pr = busiestPair(si), hh = head2head(si, pr.a, pr.b);
    var dec = hh.aw + hh.bw, p = (hh.aw + 1) / (dec + 2);
    var rnd = lcg(20261226), runs = 20000, won = 0;
    for (var r = 0; r < runs; r++) {
      var ok = true;
      for (var k = 0; k < 3; k++) if (rnd() >= p) { ok = false; }
      if (ok) won++;
    }
    var mc = won / runs, th = Math.pow(p, 3);
    return fig([
      F(t('احتمال المباراة', 'Single-match chance'), pct(p), '', ''),
      F(t('الحساب النظري', 'Closed form'), pct(th), t('محسوب', 'computed'), 'p³'),
      F(t('المحاكاة', 'Simulation'), pct(mc), t('20,000 مجموعة', '20,000 groups'), 'seed 20261226'),
      F(t('الفرق', 'Difference'), fmt(Math.abs(mc - th) * 100, 2) + ' ' + t('نقطة', 'points'), '', '')
    ]) + formula('theoretical P = p³ = ' + th.toFixed(4) +
      '\nsimulated P = wins / runs = ' + won + ' / ' + runs + ' = ' + mc.toFixed(4)) +
      assume(T('كل مباراة في المجموعة مستقلة بنفس الاحتمال، وهي نفس افتراضات المعادلة.',
        'Every group match is independent with the same probability, the same assumption as the formula.')) +
      concl(T('المحاكاة والحساب اتفقا في حدود ' + fmt(Math.abs(mc - th) * 100, 2) + ' نقطة، والفرق ده في نطاق التذبذب الطبيعي لـ20,000 محاولة. يعني المعادلة في التحليل السابق سليمة.',
        'The simulation and the formula agree within ' + fmt(Math.abs(mc - th) * 100, 2) + ' points, which is inside the natural wobble of 20,000 trials. The formula in the previous analysis therefore holds.'));
  } });

ana({ sec: 'proj',
  t: T('مجموعة من أربعة فرق: احتمال التصدر لكل فريق', 'A four-team round robin: each side’s chance of topping the group'),
  s: T('أربعة فرق من كرة اليد، كل واحد يلعب مع الثلاثة الآخرين، ومحاكاة 20,000 بطولة صغيرة لحساب احتمال التصدر.',
    'Four handball teams playing each of the other three, with 20,000 simulated mini-tournaments to compute the chance of finishing top.'),
  ex: { w: T('بيلعب كل الثنائيات الستة باحتمالات محسوبة من السجل، ويكرر البطولة 20,000 مرة.',
      'It plays all six pairings at probabilities computed from the record and repeats the tournament 20,000 times.'),
    a: T('زي ما تلعب مجموعة كأس صغيرة آلاف المرات وتشوف مين بيطلع الأول أكتر.',
      'Like playing a small cup group thousands of times to see who tops it most often.'),
    s: T('أقوى أربعة فرق في كرة اليد بنسبة فوز، واحتمالات المواجهات من برادلي-تيري.',
      'Handball’s top four teams by win share, with match probabilities from Bradley-Terry.'),
    y: T('احتمال التصدر مش نفس نسبة الفوز: فريق قوي في مجموعة صعبة قد يكون أقل احتمالاً من فريق أضعف في مجموعة أسهل.',
      'The chance of topping a group is not the win share: a strong side in a hard group can be less likely than a weaker one in an easy group.') },
  run: function () {
    var si = SPT.handball, r = recOf(si);
    var list = Object.keys(r).filter(function (k) { return r[k].p >= 20; })
      .map(function (k) { return { ti: +k, sh: r[k].w / r[k].p, s: r[k].l ? r[k].w / r[k].l : r[k].w }; })
      .sort(function (a, b) { return b.sh - a.sh; }).slice(0, 4);
    var prob = [];
    for (var i = 0; i < 4; i++) {
      prob.push([]);
      for (var j = 0; j < 4; j++) prob[i].push(i === j ? null : list[i].s / (list[i].s + list[j].s));
    }
    var rnd = lcg(20261226), runs = 20000, top = [0, 0, 0, 0];
    for (var run = 0; run < runs; run++) {
      var wins = [0, 0, 0, 0];
      for (var a = 0; a < 4; a++) {
        for (var b = a + 1; b < 4; b++) {
          if (rnd() < prob[a][b]) wins[a]++; else wins[b]++;
        }
      }
      var mx = Math.max.apply(null, wins), leaders = [];
      for (var k = 0; k < 4; k++) if (wins[k] === mx) leaders.push(k);
      leaders.forEach(function (k) { top[k] += 1 / leaders.length; });
    }
    return fig(list.map(function (x, k) {
      return F(esc(TEAMS[x.ti]), pct(top[k] / runs), t('احتمال التصدر', 'chance of topping'), pct(x.sh) + ' ' + t('نسبة فوز', 'win share'));
    }).concat([
      F(t('البطولة', 'The tournament'), '4 ' + t('فرق، 6 مباريات', 'teams, 6 matches'), t('20,000 محاكاة', '20,000 runs'), 'seed 20261226')
    ])) + table([t('الفريق', 'Team'), t('نسبة الفوز', 'Win share'), t('قوة برادلي-تيري', 'Bradley-Terry strength'), t('احتمال التصدر', 'Chance of topping')],
      list.map(function (x, k) { return [esc(TEAMS[x.ti]), pct(x.sh), fmt(x.s, 2), pct(top[k] / runs)]; })) +
      formula('P(i beats j) = s_i / (s_i + s_j), s = wins / losses\nround robin = 6 matches, 3 per team\nchance of topping = share of 20,000 runs with the most wins (ties split)') +
      assume(T('الفرق الأربعة هم الأقوى بنسبة الفوز في كرة اليد، والمواجهات مستقلة، والتعادل في الصدارة يُقسم بالتساوي.',
        'The four teams are handball’s strongest by win share, matches are independent, and a tie at the top is split equally.')) +
      concl(T('الفريق الأقوى بنسبة الفوز بيطلع الأول في ' + pct(top[0] / runs) + ' من المحاكاات فقط، لأن مجموعة من أربعة بتحسمها 6 مباريات لا سجل طويل. الفرق بين نسبة الفوز واحتمال التصدر هو أثر الصيغة.',
        'The strongest side by win share tops the group in only ' + pct(top[0] / runs) + ' of runs, because six matches decide a four-team group rather than a long record. The gap between win share and topping chance is the effect of the format.'));
  } });

ana({ sec: 'proj',
  t: T('بالعكس: كم انتصاراً تحتاجها أضعف فرق كرة اليد لتصل إلى الوسيط؟', 'In reverse: how many wins does handball’s weakest side need to reach the median?'),
  s: T('أضعف فريق في كرة اليد (20 مباراة على الأقل) وعدد الانتصارات المتتالية المطلوبة للوصول إلى وسيط نسب الفوز.',
    'Handball’s weakest team (at least twenty matches) and the consecutive wins needed to reach the median win share.'),
  ex: { w: T('بياخد أضعف فريق ويحسب كام انتصار متتالي يوصله لنسبة الوسيط.',
      'It takes the weakest team and computes how many wins in a row bring it to the median share.'),
    a: T('زي ما تسأل: كام ماتش كسبان ورا بعض عشان معدل الفريق يبقى متوسط المجموعة؟',
      'Like asking how many wins in a row lift a team’s rate to the middle of the field.'),
    s: T('سجل أضعف فريق في كرة اليد، ووسيط نسب الفوز للفرق التي لعبت 20 مباراة على الأقل.',
      'The weakest handball team’s record and the median win share of teams with at least twenty matches.'),
    y: T('الرقم بيبين أن الفرق الكبير في المستوى لا يتصلح بموسم واحد، وإن التصنيف التاريخي بيعكس تراكم سنوات.',
      'The figure shows a large gap in level does not close in one season and that a historical ranking reflects years of accumulation.') },
  run: function () {
    var si = SPT.handball, r = recOf(si);
    var q = Object.keys(r).filter(function (k) { return r[k].p >= 20; }).map(function (k) { return { ti: +k, sh: r[k].w / r[k].p, p: r[k].p, w: r[k].w }; })
      .sort(function (a, b) { return a.sh - b.sh; });
    var worst = q[0], med = median(q.map(function (x) { return x.sh; }));
    var need = (med * worst.p - worst.w) / (1 - med);
    var n = Math.ceil(need);
    return fig([
      F(t('أضعف فريق', 'Weakest team'), esc(TEAMS[worst.ti]), worst.w + ' / ' + worst.p, prov(si, editionYears(si))),
      F(t('نسبته', 'Its share'), pct(worst.sh), '', ''),
      F(t('وسيط نسب الفوز', 'Median win share'), pct(med), '', ''),
      F(t('انتصارات متتالية مطلوبة', 'Consecutive wins needed'), fmt(n), t('مباراة', 'matches'), 'to reach the median'),
      F(t('مباريات إجمالية بعدها', 'Total matches then'), fmt(worst.p + n), t('مباراة', 'matches'), '')
    ]) + formula('median win share = ' + pct(med) +
      '\nn = (median · p − w) / (1 − median) = (' + med.toFixed(3) + ' × ' + worst.p + ' − ' + worst.w + ') / ' + (1 - med).toFixed(3) + ' = ' + need.toFixed(1) +
      '\nceiling = ' + n) +
      assume(T('كل مباراة قادمة تُفوز، والمقارنة مع فرق لعبت 20 مباراة على الأقل في نفس الرياضة.',
        'Every coming match is won, and the comparison is with teams that played at least twenty matches in the same sport.')) +
      concl(T(esc(TEAMS[worst.ti]) + ' محتاج ' + n + ' انتصاراً متتالياً للوصول إلى وسيط كرة اليد، أي أكثر من ' + fmt(n / worst.p, 1) +
        ' ضعف مبارياته الحالية. ده يفسر ليه الفرق الكبيرة في المستوى بتفضل ظاهرة في السجل سنوات.',
        esc(TEAMS[worst.ti]) + ' needs ' + n + ' wins in a row to reach handball’s median, more than ' + fmt(n / worst.p, 1) +
        ' times its current match count. That is why a large gap in level stays visible in the record for years.'));
  } });
