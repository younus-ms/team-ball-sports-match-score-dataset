/* ==========================================================================
   Section 6 — simulation and inference (analyses 45-52)
   ========================================================================== */
sec('sim', 'المحاكاة والاستدلال', 'Simulation and inference');

ana({ sec: 'sim',
  t: T('نموذجان لنفس السؤال: بواسون مقابل المواجهة المباشرة', 'Two models, one question: Poisson against head-to-head'),
  s: T('مصر في كرة اليد ضد أكثر خصم قابلته: ما احتمال فوزها بكل طريقة حساب؟',
    'Egypt in handball against the opponent it met most: what chance does each method give?'),
  ex: { w: T('بيحسب احتمال فوز مصر مرتين: مرة من تاريخ المواجهات المباشرة، ومرة من متوسط تسجيل الفريقين بنموذج بواسون.',
      'It computes Egypt’s chance twice: once from the head-to-head record and once from the two teams’ scoring averages with a Poisson model.'),
    a: T('زي ما تسأل خبيرين: واحد بيحكم من تاريخ المواجهات، والتاني من المعدلات العامة. لو اتفقوا، الثقة تزيد.',
      'Like asking two experts, one judging from past meetings and one from overall rates. Agreement raises confidence.'),
    s: T('ملف كرة اليد: مباريات مصر وخصمها المباشر، ومتوسط تسجيل كل فريق في البطولة.',
      'The handball file: Egypt’s matches against that opponent, and each side’s scoring average in the competition.'),
    y: T('اختلاف النموذجين مش عيب، هو معلومة: بيقول إن النتيجة حساسة لطريقة الحساب.',
      'A gap between the models is not a flaw but information: it says the answer is sensitive to method.') },
  run: function () {
    var si = SPT.handball, ti = egIn(si), best = null;
    teamsInSport(si).forEach(function (o) {
      if (o === ti) return;
      var h = head2head(si, ti, o);
      if (!best || h.p > best.h.p) best = { o: o, h: h };
    });
    if (!best) return note(T('لا توجد مواجهات كافية.', 'Not enough meetings.'));
    var ra = teamRecord(si, ti), rb = teamRecord(si, best.o);
    var lamA = ra.gf / ra.p, lamB = rb.gf / rb.p, pA = 0, pD = 0, pB = 0, K = 40;
    for (var i = 0; i <= K; i++) {
      for (var j = 0; j <= K; j++) {
        var pr = poissonPmf(i, lamA) * poissonPmf(j, lamB);
        if (i > j) pA += pr; else if (i === j) pD += pr; else pB += pr;
      }
    }
    var decided = best.h.aw + best.h.bw, pH = decided ? best.h.aw / decided : null;
    return fig([
      F(t('الخصم', 'Opponent'), esc(TEAMS[best.o]), t('', ''), ''),
      F(t('مواجهات مباشرة', 'Head-to-head'), best.h.p, t('مباراة', 'matches'), pct(pH)),
      F(t('فوز مصر بنموذج بواسون', 'Egypt by Poisson'), pct(pA), t('محسوب', 'computed'), 'λ ' + fmt(lamA, 2) + ' vs ' + fmt(lamB, 2)),
      F(t('تعادل', 'Draw'), pct(pD), t('محسوب', 'computed'), ''),
      F(t('فوز الخصم', 'Opponent by Poisson'), pct(pB), t('محسوب', 'computed'), ''),
      F(t('الفرق بين النموذجين', 'Gap between models'), (pH == null ? '—' : fmt(Math.abs(pH - pA) * 100, 1) + ' ' + t('نقطة', 'pts')), t('', ''), '')
    ]) + formula('head-to-head: p = wins_A / (wins_A + wins_B) = ' + best.h.aw + ' / ' + decided + (pH == null ? ' (no decided match)' : ' = ' + pH.toFixed(4)) +
      '\nPoisson: λ_A = ' + ra.gf + ' / ' + ra.p + ' = ' + lamA.toFixed(3) + ', λ_B = ' + rb.gf + ' / ' + rb.p + ' = ' + lamB.toFixed(3) +
      '\nP(A) = Σ_{i>j} Poisson(i; λ_A)·Poisson(j; λ_B) = ' + pA.toFixed(4)) +
      assume(T('المواجهة المباشرة تفترض ثبات الاحتمال عبر السنين؛ بواسون يفترض استقلال النقاط وثبات المتوسط. كلاهما تقريب.',
        'Head-to-head assumes a constant probability across the years; Poisson assumes independent scoring and a constant mean. Both are approximations.')) +
      concl(T('النموذجان يعطيان ' + (pH == null ? '—' : pct(pH)) + ' و' + pct(pA) + ' لمصر ضد ' + TEAMS[best.o] +
        '. الفرق بينهما هو مقياس عدم اليقين الحقيقي هنا، لا رقم واحد يقدم كحقيقة.',
        'The two models give ' + (pH == null ? '—' : pct(pH)) + ' and ' + pct(pA) + ' for Egypt against ' + TEAMS[best.o] +
        '. The gap between them is the real measure of uncertainty here, not a single number presented as fact.'));
  } });

ana({ sec: 'sim',
  t: T('طول السلسلة يضاعف فرصة الأقوى', 'Series length multiplies the stronger side’s chance'),
  s: T('نفس احتمال المباراة الواحدة، بأربع صيغ: مباراة، أفضل من 3، 5، 7.',
    'The same single-match chance under four formats: one match, best of 3, 5 and 7.'),
  ex: { w: T('بيطبق معادلة السلسلة على نفس الاحتمال في كل صيغة ويقارن.',
      'It applies the series formula to the same probability under each format and compares.'),
    a: T('زي ما تعرف إن الفريق الأقوى بيكسب أكتر في بطولة طويلة من ماتش واحد.',
      'Like knowing the stronger side wins more often in a long series than in a single game.'),
    s: T('احتمال المباراة الواحدة يختاره المستخدم في شاشة المحاكاة، والمعادلة محسوبة هنا لكل صيغة.',
      'The single-match chance is chosen on the simulation screen, and the formula is computed here for each format.'),
    y: T('الصيغة قرار رياضي وليس تفصيلاً: بطولة من 7 ماتشات بتكافئ الأقوى، وماتش واحد بيكافئ الحظ.',
      'The format is a sporting decision, not a detail: a seven-match series rewards the stronger side, a single match rewards luck.') },
  run: function () {
    var p = state.sim.prior != null ? ((state.sim.a >= 0 && state.sim.b >= 0) ? null : null) : null;
    var base = 0.6;
    var si = SPT[state.sim.sport];
    if (state.sim.a >= 0 && state.sim.b >= 0) {
      var h = head2head(si, state.sim.a, state.sim.b);
      base = (h.aw + 1) / (h.aw + h.bw + 2);
    }
    var rows = [1, 3, 5, 7].map(function (n) { return [t('مباراة واحدة', 'Single match') + (n > 1 ? '' : ''), n, pct(seriesProb(base, n))]; });
    rows = [1, 3, 5, 7].map(function (n) {
      return [n === 1 ? t('مباراة واحدة', 'Single match') : t('الأفضل من ' + n, 'Best of ' + n), n, pct(seriesProb(base, n))];
    });
    return table([t('الصيغة', 'Format'), t('عدد المباريات كحد أقصى', 'Maximum matches'), t('احتمال الفوز', 'Chance of winning')], rows) +
      fig([
        F(t('مباراة واحدة', 'Single match'), pct(base), t('', ''), 'base probability'),
        F(t('أفضل من 7', 'Best of 7'), pct(seriesProb(base, 7)), t('', ''), '+ ' + fmt((seriesProb(base, 7) - base) * 100, 1) + ' ' + t('نقطة', 'pts'))
      ]) + formula('P(best of n) = Σ(k=0..need−1) C(need−1+k, k)·p^need·(1−p)^k, need = ceil(n/2)\nwith p = ' + base.toFixed(4) +
        '\n  best of 1: ' + seriesProb(base, 1).toFixed(4) + '\n  best of 3: ' + seriesProb(base, 3).toFixed(4) +
        '\n  best of 5: ' + seriesProb(base, 5).toFixed(4) + '\n  best of 7: ' + seriesProb(base, 7).toFixed(4)) +
      assume(T('الاحتمال ثابت في كل مباراة، والمباريات مستقلة، ولا تعادل في مباريات السلسلة.',
        'The probability is constant across matches, matches are independent, and no series match ends level.')) +
      concl(T('باحتمال مباراة ' + pct(base) + '، ترتفع فرصة الفوز من ' + pct(seriesProb(base, 1)) + ' في مباراة واحدة إلى ' +
        pct(seriesProb(base, 7)) + ' في سلسلة من سبع. الصيغة نفسها، والفرق في الطول.',
        'At a ' + pct(base) + ' per-match chance, the chance of taking the tie rises from ' + pct(seriesProb(base, 1)) + ' in one match to ' +
        pct(seriesProb(base, 7)) + ' over seven. Same formula, different length.'));
  } });

ana({ sec: 'sim',
  t: T('حساسية النتيجة للمُقدَّم (التنعيم)', 'How sensitive the answer is to the prior'),
  s: T('نفس المواجهة بثلاث قيم للمُقدَّم: 0.5 و1 و2.',
    'The same head-to-head under three prior values: 0.5, 1 and 2.'),
  ex: { w: T('بيعيد حساب احتمال الفوز ثلاث مرات بقيم مختلفة للمُقدَّم ويقارن.',
      'It recomputes the win chance three times with different prior values and compares.'),
    a: T('زي ما تسأل نفس السؤال لواحد متحفظ وواحد متسامح، وتشوف الفرق في الإجابة.',
      'Like asking the same question of a cautious and a generous judge and comparing the answers.'),
    s: T('نفس سجل المواجهات المباشرة، والمعادلة نفسها، والمتغير الوحيد هو المُقدَّم.',
      'The same head-to-head record and the same formula; the only variable is the prior.'),
    y: T('لو النتيجة بتتغير كتير مع المُقدَّم، يبقى العينة صغيرة والرقم مش مستقر.',
      'If the answer moves a lot with the prior, the sample is small and the number is not stable.') },
  run: function () {
    var si = SPT[state.sim.sport], a = state.sim.a, b = state.sim.b;
    if (a < 0 || b < 0 || a === b) { a = teamsInSport(si)[0]; b = teamsInSport(si)[1]; }
    var h = head2head(si, a, b), decided = h.aw + h.bw;
    var vals = [0.5, 1, 2].map(function (pr) { return { pr: pr, p: (h.aw + pr) / (decided + 2 * pr) }; });
    var spread = Math.max.apply(null, vals.map(function (v) { return v.p; })) - Math.min.apply(null, vals.map(function (v) { return v.p; }));
    return table([t('المُقدَّم', 'Prior'), t('الاحتمال', 'Chance'), t('المعادلة', 'Formula')],
      vals.map(function (v) { return [v.pr, pct(v.p), '<span class="ltr">(' + h.aw + '+' + v.pr + ')/(' + h.aw + '+' + h.bw + '+' + (2 * v.pr) + ')</span>']; })) +
      fig([
        F(t('مواجهات محسومة', 'Decided meetings'), decided, t('مباراة', 'matches'), TEAMS[a] + ' vs ' + TEAMS[b]),
        F(t('مدى التغير', 'Spread across priors'), fmt(spread * 100, 1) + ' ' + t('نقطة', 'pts'), t('', ''), '')
      ]) + formula('p(prior) = (wins_A + prior) / (wins_A + wins_B + 2·prior)\n' +
        vals.map(function (v) { return '  prior ' + v.pr + ': (' + h.aw + '+' + v.pr + ')/(' + decided + '+' + (2 * v.pr) + ') = ' + v.p.toFixed(4); }).join('\n')) +
      assume(T('المُقدَّم يعبّر عن اعتقاد مسبق متساوٍ للطرفين قبل مشاهدة المواجهات؛ القيم الثلاث كلها متساوية للفريقين.',
        'The prior expresses an equal belief in both sides before seeing the meetings; all three values are symmetric.')) +
      concl(T('مدى التغير ' + fmt(spread * 100, 1) + ' نقطة مئوية. ' + (spread > 0.05 ? 'المدى كبير، والعينة صغيرة، فلا يصلح تقديم رقم واحد كحقيقة.' : 'المدى صغير، والرقم مستقر نسبياً تجاه اختيار المُقدَّم.'),
        'The spread is ' + fmt(spread * 100, 1) + ' points. ' + (spread > 0.05 ? 'That is wide for a small sample, so no single number should be presented as fact.' : 'That is narrow, so the number is fairly stable against the choice of prior.')));
  } });

ana({ sec: 'sim',
  t: T('نسبة المفاجآت: كم مرة كسب الأضعف؟', 'The upset rate: how often did the weaker side win?'),
  s: T('في كل رياضة، نسبة المباريات التي فاز فيها الفريق ذو نسبة الفوز الأقل.',
    'In each sport, the share of matches won by the team with the lower overall win share.'),
  ex: { w: T('بيستخدم نسبة فوز كل فريق كمقياس لقوته، ويعد المباريات التي كسبها الأضعف.',
      'It uses each team’s overall win share as a strength proxy and counts matches the weaker side won.'),
    a: T('زي ما تحسب كام مرة كسب الفريق اللي ورقته أقل.',
      'Like counting how often the team with the weaker record still won.'),
    s: T('نسب الفوز من كل ملف، ثم مقارنة الطرفين في كل مباراة محسومة.',
      'Win shares from each file, then a comparison of the two sides in every decided match.'),
    y: T('نسبة المفاجآت هي المقياس العملي لعدم القدرة على التنبؤ في كل رياضة.',
      'The upset rate is the practical measure of unpredictability in each sport.') },
  run: function () {
    var items = [], rows = [];
    SP.forEach(function (s, i) {
      var ws = {};
      teamsInSport(i).forEach(function (ti) { var r = teamRecord(i, ti); if (r.p >= 3) ws[ti] = r.w / r.p; });
      var decided = 0, upset = 0;
      BYSPORT[i].forEach(function (m) {
        if (m[6] < 0 || ws[m[2]] == null || ws[m[3]] == null) return;
        decided++;
        var loser = m[6] === m[2] ? m[3] : m[2];
        if (ws[m[6]] < ws[loser]) upset++;
      });
      var v = decided ? upset / decided : null;
      if (v != null) items.push({ label: t(s.ar, s.en), value: v * 100, color: '#9a5b12' });
      rows.push([esc(t(s.ar, s.en)), decided, upset, v == null ? '—' : pct(v)]);
    });
    return barChart({ items: items, fmtV: function (v) { return fmt(v, 1) + '%'; }, lw: 150 }) +
      table([t('الرياضة', 'Sport'), t('مباريات محسومة', 'Decided'), t('فاز الأضعف', 'Weaker side won'), t('النسبة', 'Share')], rows) +
      formula('upset = winner’s win share < loser’s win share\nupset rate = upsets / decided matches with both teams ≥ 3 matches') +
      assume(T('نسبة الفوز الكلية تقريب لقوة الفريق في تلك اللحظة؛ الفريق الذي تطور لاحقاً يظهر أضعف في مبارياته القديمة.',
        'The overall win share is a proxy for a team’s strength at that moment; a team that improved later looks weaker in its older matches.')) +
      concl(T('نسبة المفاجآت تختلف بوضوح بين الرياضات. الرياضة التي فيها المفاجآت أكثر هي التي يكون فيها التنبؤ من التاريخ أضعف، وده بيحدد أين تفيد نماذج التوقع وأين لا.',
        'The upset rate differs clearly between sports. The sport with more upsets is the one where forecasting from history is weakest, which sets where prediction models help and where they do not.'));
  } });

ana({ sec: 'sim',
  t: T('الكريكيت بلا نقاط: من يكسب فعلاً؟', 'Cricket without scores: who actually wins?'),
  s: T('ترتيب فرق الكريكيت بنسبة الفوز، وهي الطريقة الوحيدة المتاحة في هذا الملف.',
    'Ranking cricket teams by win share, the only method this file allows.'),
  ex: { w: T('بيحسب نسبة فوز كل فريق كريكيت من خانة الفائز، بدون أي نقاط.',
      'It computes each cricket team’s win share from the winner column, with no scores.'),
    a: T('زي ما ترتب فرق من عدد الانتصارات فقط، بدون فارق الأهداف.',
      'Like ranking teams on wins alone, with no goal difference.'),
    s: T('ملف الكريكيت: 474 مباراة بلا نتيجة رقمية، وخانة الفائز فقط.',
      'The cricket file: 474 matches with no numeric score, only the winner.'),
    y: T('غياب النقاط يمنع أي تحليل للفارق أو للقوة الهجومية، ويترك الفوز فقط.',
      'Missing scores rule out any margin or attacking analysis and leave wins alone.') },
  run: function () {
    var si = SPT.cricket, list = teamsInSport(si).filter(function (ti) { return teamRecord(si, ti).p >= 10; })
      .map(function (ti) { var r = teamRecord(si, ti); return { ti: ti, p: r.p, w: r.w, v: r.w / r.p }; })
      .sort(function (a, b) { return b.v - a.v; });
    return table([t('الفريق', 'Team'), t('لعب', 'P'), t('فاز', 'W'), t('نسبة الفوز', 'Win share')],
      list.slice(0, 12).map(function (x) { return [esc(TEAMS[x.ti]), x.p, x.w, pct(x.v)]; })) +
      fig([
        F(t('أعلى نسبة فوز', 'Best win share'), pct(list[0].v), t(TEAMS[list[0].ti], TEAMS[list[0].ti]), list[0].p + ' ' + t('مباراة', 'matches')),
        F(t('فرق بـ 10 مباريات أو أكثر', 'Teams with 10+ matches'), list.length, t('فريق', 'teams'), ''),
        F(t('مباريات بلا نتيجة', 'Matches without a result'), 17, t('مباراة', 'matches'), 'No result / abandoned / tied')
      ]) + formula('win share = wins / matches, cricket file only, teams with ≥ 10 matches\nno score-based measure is possible here') +
      assume(T('المباريات التي لا فائز فيها (بلا نتيجة، متروكة، تعادل) تُحسب ضمن المباريات ولا تُحسب فوزاً لأحد.',
        'Matches with no winner (no result, abandoned, tied) count as played and as a win for nobody.')) +
      concl(T('ترتيب الكريكيت مبني على الانتصارات فقط، ولا يمكن مقارنته مع ترتيب أي رياضة أخرى لأن النقاط غائبة تماماً.',
        'The cricket ranking rests on wins alone and cannot be compared with any other sport’s ranking because scores are entirely absent.'));
  } });

ana({ sec: 'sim',
  t: T('من كان الأقرب للقب في كل نسخة؟ (تقريب لا حقيقة)', 'Who came closest to the title in each edition? (a proxy, not a fact)'),
  s: T('الفريق الأكثر انتصارات في النسخة، مع التنبيه أنه ليس بالضرورة البطل.',
    'The team with the most wins in an edition, with a clear warning that it is not necessarily the champion.'),
  ex: { w: T('بيعد انتصارات كل فريق داخل نسخة واحدة ويأخذ الأعلى.',
      'It counts each team’s wins inside one edition and takes the highest.'),
    a: T('زي ما تفترض إن اللي كسب أكتر ماتشات هو بطل الدوري، وده مش صحيح دايماً في البطولات اللي فيها أدوار إقصائية.',
      'Like assuming the team with the most wins is the league champion, which is not always true in knockout formats.'),
    s: T('انتصارات كل فريق في كل نسخة على حدة، من خانة الفائز.',
      'Each team’s wins in each edition separately, from the winner column.'),
    y: T('الطريقة تقريب مفيد للمقارنة عبر السنين، لكنها تخطئ في البطولات التي يحسمها الدور الإقصائي.',
      'The method is a useful comparison across years but errs in tournaments decided by a knockout round.') },
  run: function () {
    var si = SPT.soccer, tally = {}, rows = [];
    editionYears(si).forEach(function (y) {
      var w = {};
      BYSPORT[si].forEach(function (m) { if (m[1] === y && m[6] >= 0) w[m[6]] = (w[m[6]] || 0) + 1; });
      var ks = Object.keys(w);
      if (!ks.length) return;
      var top = ks.sort(function (a, b) { return w[b] - w[a]; })[0];
      tally[TEAMS[top]] = (tally[TEAMS[top]] || 0) + 1;
      rows.push([y, esc(TEAMS[top]), w[top]]);
    });
    var ranked = Object.keys(tally).sort(function (a, b) { return tally[b] - tally[a]; }).slice(0, 6);
    return table([t('النسخة', 'Edition'), t('الأكثر انتصارات', 'Most wins'), t('عددها', 'Wins')], rows) +
      table([t('الفريق', 'Team'), t('مرات كأكثر فريق فوزاً', 'Times as the most-winning side')],
        ranked.map(function (k) { return [esc(k), tally[k]]; })) +
      formula('proxy champion = argmax(wins) inside the edition\neditions counted = ' + rows.length) +
      assume(T('هذا تقريب فقط: البطل الحقيقي يُحدد بالدور الإقصائي، وقد يكون فريق بأقل انتصارات. الرقم يقيس الهيمنة داخل النسخة لا اللقب.',
        'This is only a proxy: the real champion is decided by the knockout round and may have fewer wins. The figure measures dominance inside an edition, not titles.')) +
      concl(T('أكثر فريق تصدّر عدد الانتصارات في النسخ هو ' + ranked[0] + ' في ' + tally[ranked[0]] + ' نسخة. هذا مؤشر هيمنة، وليس عدد بطولات، والفرق بينهما مهم عند أي مقارنة تاريخية.',
        'The side topping the win count most often is ' + ranked[0] + ' in ' + tally[ranked[0]] + ' editions. That is a dominance indicator, not a title count, and the difference matters in any historical comparison.'));
  } });

ana({ sec: 'sim',
  t: T('ماذا يحدث لو كانت كل المواجهات سلسلة من ثلاث؟', 'What if every tie had been a best of three?'),
  s: T('إعادة قراءة سجل المواجهات المباشرة كأن كل لقاء كان سلسلة من ثلاث مباريات.',
    'Re-reading the head-to-head record as if each tie had been a three-match series.'),
  ex: { w: T('بياخد نسبة فوز كل فريق في مواجهاته المباشرة ويحسب احتمال حسم السلسلة.',
      'It takes each side’s head-to-head win share and computes the chance of taking a three-match series.'),
    a: T('زي ما تعيد تقييم مباراة واحدة كأنها كانت ثلاث.',
      'Like re-scoring a single match as if it had been three.'),
    s: T('سجلات المواجهات المباشرة للثنائيات الأكثر تكراراً في البيانات.',
      'Head-to-head records for the most repeated pairings in the data.'),
    y: T('بيبين إن الصيغة القصيرة تزيد الحظ، والصيغة الطويلة تزيد وزن القوة.',
      'It shows that short formats add luck and long formats add weight to strength.') },
  run: function () {
    var si = SPT[state.sim.sport], map = {}, rows = [];
    M.forEach(function (m) { if (m[0] === si) { var k = (m[2] < m[3] ? m[2] + '|' + m[3] : m[3] + '|' + m[2]); map[k] = (map[k] || 0) + 1; } });
    var keys = Object.keys(map).sort(function (a, b) { return map[b] - map[a]; }).slice(0, 8);
    keys.forEach(function (k) {
      var p = k.split('|').map(Number), h = head2head(si, p[0], p[1]);
      var dec = h.aw + h.bw, pr = dec ? h.aw / dec : 0.5;
      rows.push([esc(TEAMS[p[0]]), esc(TEAMS[p[1]]), h.p, pct(pr), pct(seriesProb(pr, 3))]);
    });
    return table([t('الفريق الأول', 'Team 1'), t('الفريق الثاني', 'Team 2'), t('مواجهات', 'Meetings'),
      t('نسبة الفوز في مباراة', 'One-match share'), t('احتمال سلسلة من 3', 'Best-of-3 chance')], rows) +
      formula('p = wins_A / (wins_A + wins_B)\nP(best of 3) = p²(3 − 2p)') +
      assume(T('كل مباراة في السلسلة مستقلة بنفس الاحتمال، والسلسلة تُلعب حتى فوز أحد الطرفين بمباراتين.',
        'Each series match is independent with the same probability, and the series runs until one side reaches two wins.')) +
      concl(T('في كل صف، احتمال السلسلة أعلى من احتمال المباراة الواحدة للطرف الأقوى. الفرق بين العمودين هو مقدار الحظ الذي يضيفه أو يزيله طول السلسلة.',
        'In every row the series chance exceeds the single-match chance for the stronger side. The gap between the two columns is how much luck the series length adds or removes.'));
  } });
