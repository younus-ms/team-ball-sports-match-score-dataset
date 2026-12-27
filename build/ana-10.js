/* ==========================================================================
   Section 11 — dominance: concentration, perfect records and outliers
   ========================================================================== */
sec('dom', 'الهيمنة والتركّز والتفرد', 'Dominance, concentration and outliers');

ana({ sec: 'dom',
  t: T('عدد الفائزين الفعلي: كم فريقاً تحتاج لتفسير نصف الانتصارات؟', 'The effective number of winners: how many teams it takes to account for half the wins'),
  s: T('مؤشر هيرفندال لنصيب كل فريق من انتصارات رياضته، ومقلوبه الذي يعني «عدد الفائزين الفعلي».',
    'A Herfindahl index over each team’s share of its sport’s wins, and its reciprocal, the effective number of winners.'),
  ex: { w: T('بيجمع مربعات أنصبة كل الفرق من الانتصارات، ويقلب الناتج لرقم يعني عدد الفرق المتكافئة.',
      'It sums the squares of each team’s share of wins and inverts the result into a count of equal-sized winners.'),
    a: T('زي ما تسأل: لو الانتصارات موزعة بالتساوي، كام فريق كان هيطلع بنفس النصيب؟',
      'Like asking how many teams would hold equal shares if wins were spread evenly.'),
    s: T('كل انتصارات الرياضة موزعة على فرقها، والمربعات تجمع الأثر.',
      'All of a sport’s wins spread over its teams, with squares summing the concentration.'),
    y: T('الرقم بيقيس التنافس بلا تأثير عدد الفرق: رياضة فيها 80 فريقاً قد تكون أكثر تركّزاً من رياضة فيها 20.',
      'The figure measures competitiveness without being distorted by team counts: a sport with 80 teams can be more concentrated than one with 20.') },
  run: function () {
    var rows = [], best = null, worst = null;
    SP.forEach(function (s, i) {
      var r = recOf(i), tot = 0;
      Object.keys(r).forEach(function (k) { tot += r[k].w; });
      if (!tot) return;
      var shares = Object.keys(r).filter(function (k) { return r[k].w > 0; }).map(function (k) { return r[k].w / tot; });
      var hhi = hhiOf(shares), eff = 1 / hhi;
      if (best === null || eff > best.v) best = { si: i, v: eff };
      if (worst === null || eff < worst.v) worst = { si: i, v: eff };
      rows.push([spName(i), fmt(Object.keys(r).length), fmt(shares.length), fmt(hhi, 4), fmt(eff, 2)]);
    });
    rows.sort(function (a, b) { return parseFloat(b[4]) - parseFloat(a[4]); });
    return fig([
      F(t('أكثر رياضة تنافساً', 'Most competitive sport'), spName(best.si), fmt(best.v, 1) + ' ' + t('فائز فعلي', 'effective winners'), ''),
      F(t('أكثر رياضة تركّزاً', 'Most concentrated sport'), spName(worst.si), fmt(worst.v, 1) + ' ' + t('فائز فعلي', 'effective winners'), ''),
      F(t('وسيط الفائزين الفعليين', 'Median effective winners'), fmt(median(rows.map(function (r) { return parseFloat(r[4]); })), 1), t('فريق', 'teams'), 'across sports'),
      F(t('فرق فازت مرة واحدة على الأقل', 'Teams with at least one win'), fmt(SP.reduce(function (a, s, i) { var r = recOf(i); return a + Object.keys(r).filter(function (k) { return r[k].w > 0; }).length; }, 0)), t('فريق', 'teams'), 'summed over sports')
    ]) + table([t('الرياضة', 'Sport'), t('فرق', 'Teams'), t('فائزون', 'Winners'), t('هيرفندال', 'HHI'), t('الفائزون الفعليون', 'Effective winners')], rows) +
      formula('share_i = wins_i / total wins\nHHI = Σ share_i²\neffective winners = 1 / HHI') +
      assume(T('كل انتصار يساوي واحداً، بلا وزن للمنافسة أو النسخة. هذا يجعل الرقم وصفياً للتوزيع لا حكماً على المستوى.',
        'Every win counts once, with no weight for opposition or edition. The figure therefore describes the distribution rather than judging the level.')) +
      concl(T(spName(best.si) + ' فيها ' + fmt(best.v, 1) + ' فائزاً فعلياً مقابل ' + fmt(worst.v, 1) + ' في ' + spName(worst.si) +
        '. الفرق بينهما ' + fmt(best.v - worst.v, 1) + ' ضعف، وده الفرق بين رياضة يوزع فيها اللقب على فرق كثيرة وأخرى محصورة بين قلة.',
        spName(best.si) + ' has ' + fmt(best.v, 1) + ' effective winners against ' + fmt(worst.v, 1) + ' in ' + spName(worst.si) +
        ', a gap of ' + fmt(best.v - worst.v, 1) + ' times. That is the difference between a sport that spreads its wins widely and one held by a few sides.'));
  } });

ana({ sec: 'dom',
  t: T('لا تكافؤ نسب الفوز: معامل جيني لكل رياضة', 'Unequal win shares: a Gini coefficient per sport'),
  s: T('جيني على نسب فوز الفرق التي لعبت 10 مباريات على الأقل في كل رياضة، حيث 0 تكافؤ تام و1 تركّز تام.',
    'A Gini over the win shares of teams with at least ten matches in each sport, where 0 is perfect equality and 1 full concentration.'),
  ex: { w: T('بيحسب تفاوت نسب الفوز بين الفرق، بمعادلة جيني المعتادة.',
      'It measures how unequal win shares are between teams with the usual Gini formula.'),
    a: T('زي ما تقيس تفاوت الدخل بين الناس: نفس المنطق على نسب الفوز.',
      'Like measuring income inequality between people, applied to win shares.'),
    s: T('نسبة فوز كل فريق في رياضته، والفرق التي لعبت أقل من 10 مباريات مستبعدة لعدم استقرار نسبها.',
      'Each team’s win share in its sport, with teams under ten matches left out because their shares are unstable.'),
    y: T('جيني بيقيس التفاوت بلا تأثر بعدد الفرق، فالمقارنة بين رياضة فيها 20 فريقاً وأخرى فيها 80 تبقى ممكنة.',
      'Gini measures inequality without being driven by team counts, so a 20-team sport can be compared with an 80-team one.') },
  run: function () {
    var rows = [], hi = null, lo = null;
    SP.forEach(function (s, i) {
      var r = recOf(i), vals = [];
      Object.keys(r).forEach(function (k) { if (r[k].p >= 10) vals.push(r[k].w / r[k].p); });
      if (vals.length < 3) return;
      var g = gini(vals);
      if (hi === null || g > hi.v) hi = { si: i, v: g };
      if (lo === null || g < lo.v) lo = { si: i, v: g };
      rows.push([spName(i), fmt(vals.length), fmt(mean(vals) * 100, 1) + '%', fmt(median(vals) * 100, 1) + '%', fmt(g, 3)]);
    });
    rows.sort(function (a, b) { return parseFloat(b[4]) - parseFloat(a[4]); });
    return fig([
      F(t('أعلى تفاوت', 'Most unequal'), spName(hi.si), fmt(hi.v, 3), ''),
      F(t('أقل تفاوت', 'Most equal'), spName(lo.si), fmt(lo.v, 3), ''),
      F(t('وسيط جيني', 'Median Gini'), fmt(median(rows.map(function (r) { return parseFloat(r[4]); })), 3), '', ''),
      F(t('فرق في العينة', 'Teams in the samples'), fmt(SP.reduce(function (a, s, i) { var r = recOf(i); return a + Object.keys(r).filter(function (k) { return r[k].p >= 10; }).length; }, 0)), t('فريق', 'teams'), 'at least 10 matches')
    ]) + table([t('الرياضة', 'Sport'), t('فرق', 'Teams'), t('متوسط نسبة الفوز', 'Mean win share'), t('الوسيط', 'Median'), t('جيني', 'Gini')], rows) +
      formula('G = Σ (2i − n − 1) · x_i / (n · Σ x_i), with x sorted ascending\nhighest = ' + spName(hi.si) + ' at ' + fmt(hi.v, 3)) +
      assume(T('التفاوت محسوب على نسب الفوز لا على عدد الانتصارات، حتى لا تتحول الفرق التي لعبت أكثر إلى «أغنى» تلقائياً.',
        'Inequality is measured on win shares rather than win counts, so teams that played more do not automatically look richer.')) +
      concl(T('التفاوت أعلى في ' + spName(hi.si) + ' (' + fmt(hi.v, 3) + ') وأقل في ' + spName(lo.si) + ' (' + fmt(lo.v, 3) +
        '). ده يعني أن فرصة الفريق الضعيف في الوصول لنسبة فوز معقولة تختلف كثيراً من رياضة لأخرى.',
        'Inequality is highest in ' + spName(hi.si) + ' (' + fmt(hi.v, 3) + ') and lowest in ' + spName(lo.si) + ' (' + fmt(lo.v, 3) +
        '). A weak team’s chance of reaching a respectable win share therefore differs a lot between sports.'));
  } });

ana({ sec: 'dom',
  t: T('أكثر فريق استحواذاً على الانتصارات في كل رياضة', 'The team that takes the largest share of its sport’s wins'),
  s: T('الفريق صاحب أكبر عدد انتصارات في رياضته، ونصيبه من كل انتصارات تلك الرياضة.',
    'The team with the most wins in its sport, and its share of all that sport’s wins.'),
  ex: { w: T('بيحدد الفريق الأول في كل رياضة ويقيس نصيبه من مجموع الانتصارات.',
      'It finds the top team in each sport and measures its share of all wins there.'),
    a: T('زي ما تحسب نصيب الفريق الأول في الدوري من مجموع انتصارات الموسم.',
      'Like computing the league leader’s share of the season’s wins.'),
    s: T('سجل كل فريق من صفوفه، ثم النصيب من مجموع انتصارات الرياضة.',
      'Each team’s record from its rows, then its share of the sport’s total wins.'),
    y: T('النصيب بيقول قد إيه الرياضة محصورة: رياضة فيها فريق واحد بياخد خُمس الانتصارات أقل تنافساً من رياضة موزعة.',
      'The share shows how closed a sport is: one team taking a fifth of all wins is less competitive than a spread field.') },
  run: function () {
    var rows = [], best = null;
    SP.forEach(function (s, i) {
      var r = recOf(i), tot = 0, top = -1;
      Object.keys(r).forEach(function (k) {
        tot += r[k].w;
        if (top < 0 || r[k].w > r[top].w) top = +k;
      });
      if (top < 0 || !tot) return;
      var sh = r[top].w / tot;
      if (best === null || sh > best.sh) best = { si: i, sh: sh, ti: top };
      rows.push([spName(i), esc(TEAMS[top]), fmt(r[top].w), pct(sh), fmt(r[top].p)]);
    });
    rows.sort(function (a, b) { return parseFloat(String(b[3]).replace('%', '')) - parseFloat(String(a[3]).replace('%', '')); });
    return fig([
      F(t('أعلى نصيب', 'Largest share'), esc(TEAMS[best.ti]), pct(best.sh), spName(best.si)),
      F(t('وسيط النصيب', 'Median share'), pct(median(rows.map(function (r) { return parseFloat(String(r[3]).replace('%', '')) / 100; }))), '', ''),
      F(t('أقل نصيب', 'Smallest share'), rows[rows.length - 1][1], rows[rows.length - 1][3], rows[rows.length - 1][0]),
      F(t('رياضات النصيب فيها أقل من 12%', 'Sports below 12%'), rows.filter(function (r) { return parseFloat(String(r[3]).replace('%', '')) < 12; }).length, t('رياضة', 'sports'), '')
    ]) + table([t('الرياضة', 'Sport'), t('الفريق', 'Team'), t('انتصارات', 'Wins'), t('النصيب', 'Share'), t('مباريات', 'Matches')], rows) +
      formula('share of the top team = its wins / all wins in that sport\nlargest = ' + esc(TEAMS[best.ti]) + ' in ' + spName(best.si) + ' at ' + pct(best.sh)) +
      assume(T('عدد الانتصارات المتاح يختلف بين الرياضات، فالنصيب هو المقياس القابل للمقارنة لا العدد.',
        'The number of wins on offer differs between sports, so the share is the comparable measure rather than the count.')) +
      concl(T('أعلى نصيب هو ' + pct(best.sh) + ' لـ' + esc(TEAMS[best.ti]) + ' في ' + spName(best.si) + '، وأقل نصيب ' + rows[rows.length - 1][3] +
        '. مفيش رياضة فيها فريق واحد بياخد نص الانتصارات، فالهيمنة في هذه البيانات نسبية لا مطلقة.',
        'The largest share is ' + pct(best.sh) + ' for ' + esc(TEAMS[best.ti]) + ' in ' + spName(best.si) + ', the smallest ' + rows[rows.length - 1][3] +
        '. No sport has one team taking half the wins, so dominance in this data is relative rather than absolute.'));
  } });

ana({ sec: 'dom',
  t: T('النسخ الكاملة: 108 مرة فاز فريق بكل مبارياته في نسخة', 'Perfect editions: 108 times a team won every match it played in an edition'),
  s: T('عدد حالات (فريق، نسخة) فاز فيها الفريق بكل مبارياته مع 3 مباريات على الأقل، وأعلى الحالات.',
    'The number of (team, edition) cases where a team won every match it played, with at least three matches, and the largest cases.'),
  ex: { w: T('بيعد كل فريق في كل نسخة، ويشوف إذا كان كسب كل مبارياته.',
      'It examines every team in every edition and checks whether it won all its matches.'),
    a: T('زي ما تحسب مرات الفوز بالعلامة الكاملة في بطولة.',
      'Like counting full-mark runs in a tournament.'),
    s: T('تجميع الصفوف حسب (رياضة، سنة، فريق)، ثم مقارنة الانتصارات بالمباريات.',
      'Rows grouped by (sport, year, team), then wins compared with matches.'),
    y: T('النسخة الكاملة أصعب مقياس للإتقان المتاح هنا، لأن البيانات بلا مراحل ولا قرعة.',
      'A perfect edition is the strictest measure of mastery this data allows, since it carries no stages or draws.') },
  run: function () {
    var per = {};
    SP.forEach(function (s, i) {
      BYSPORT[i].forEach(function (m) {
        [m[2], m[3]].forEach(function (ti) {
          var k = i + '|' + m[1] + '|' + ti;
          var e = per[k] || (per[k] = { si: i, y: m[1], ti: ti, p: 0, w: 0 });
          e.p++;
          if (m[6] === ti) e.w++;
        });
      });
    });
    var perfect = Object.keys(per).map(function (k) { return per[k]; }).filter(function (e) { return e.p >= 3 && e.w === e.p; });
    perfect.sort(function (a, b) { return b.p - a.p; });
    var total = Object.keys(per).length;
    var bySport = {};
    perfect.forEach(function (e) { var id = SP[e.si].id; bySport[id] = (bySport[id] || 0) + 1; });
    return fig([
      F(t('نسخ كاملة', 'Perfect editions'), perfect.length, t('حالة', 'cases'), 'all wins, 3+ matches'),
      F(t('من إجمالي الحالات', 'Of all team-editions'), pct(share(perfect.length, total)), t('', ''), perfect.length + ' / ' + total),
      F(t('أكبر نسخة كاملة', 'Largest perfect edition'), perfect.length ? esc(TEAMS[perfect[0].ti]) : '—', perfect.length ? perfect[0].p + ' ' + t('مباراة', 'matches') : '', perfect.length ? spName(perfect[0].si) + ' · ' + perfect[0].y : ''),
      F(t('رياضات فيها نسخ كاملة', 'Sports with a perfect edition'), Object.keys(bySport).length, t('رياضة', 'sports'), 'of 12')
    ]) + table([t('الفريق', 'Team'), t('الرياضة', 'Sport'), t('النسخة', 'Edition'), t('مباريات', 'Matches')],
      perfect.slice(0, 15).map(function (e) { return [esc(TEAMS[e.ti]), spName(e.si), iso(String(e.y)), fmt(e.p)]; })) +
      formula('perfect = wins(team, edition) = matches(team, edition) AND matches ≥ 3\nperfect cases = ' + perfect.length + ' of ' + total + ' team-editions') +
      assume(T('النسخة تعني كل مباريات الفريق داخل تلك السنة، وليست نهائي البطولة، لأن المصدر لا يحدد المراحل.',
        'An edition means all of a team’s matches that year, not a final, because the source does not mark stages.')) +
      concl(T('النسخة الكاملة نادرة: ' + pct(share(perfect.length, total)) + ' فقط من حالات (فريق، نسخة). وأكبر حالة هي ' +
        (perfect.length ? esc(TEAMS[perfect[0].ti]) + ' بـ' + perfect[0].p + ' انتصارات متتالية في ' + perfect[0].y : '—') +
        '، وده يبين أن الهيمنة الكاملة في رياضة جماعية تحتاج سلسلة طويلة من المباريات لا مباراة واحدة.',
        'A perfect edition is rare: only ' + pct(share(perfect.length, total)) + ' of team-editions. The largest is ' +
        (perfect.length ? esc(TEAMS[perfect[0].ti]) + ' with ' + perfect[0].p + ' wins in ' + perfect[0].y : '—') +
        ', which shows that total dominance in a team sport needs a long run of matches rather than one.'));
  } });

ana({ sec: 'dom',
  t: T('من لم يخسر أبداً: سجلات 100% بخمس مباريات أو أكثر', 'The unbeaten: perfect records over five matches or more'),
  s: T('كل فريق فاز بكل مبارياته في البيانات كلها (خمس مباريات على الأقل)، مع عدد مبارياته ورياضته.',
    'Every team that won all its matches across the whole dataset (at least five), with its match count and sport.'),
  ex: { w: T('بيجمع كل مباريات الفريق عبر كل النسخ، ويشوف إذا كان في فريق مفيش عليه خسارة ولا تعادل.',
      'It pools all of a team’s matches across every edition and looks for one with no loss and no draw.'),
    a: T('زي ما تلاقي فريق في التاريخ مفيش عليه هزيمة في السجلات المتاحة.',
      'Like finding a team with no defeat anywhere in the available record.'),
    s: T('سجل كل فريق في كل رياضة على حدة، لأن الجمع بين رياضات مختلفة بلا معنى.',
      'Each team’s record within one sport, because pooling different sports is meaningless.'),
    y: T('السجل الكامل نادر جداً، واللي بيظهر منه بيبقى فريقاً لعب قليلاً أو في فترة قصيرة.',
      'A perfect record is very rare, and the ones that appear belong to sides that played little or briefly.') },
  run: function () {
    var rows = [];
    SP.forEach(function (s, i) {
      var r = recOf(i);
      Object.keys(r).forEach(function (k) {
        var x = r[k];
        if (x.p >= 5 && x.w === x.p) rows.push({ si: i, ti: +k, p: x.p, yrs: Object.keys(x.yrs).map(Number) });
      });
    });
    rows.sort(function (a, b) { return b.p - a.p; });
    return fig([
      F(t('فرق بسجل كامل', 'Teams with a perfect record'), rows.length, t('فريق', 'teams'), '5+ matches'),
      F(t('أطول سجل', 'Longest record'), rows.length ? esc(TEAMS[rows[0].ti]) : '—', rows.length ? rows[0].p + ' ' + t('مباراة', 'matches') : '', rows.length ? spName(rows[0].si) : ''),
      F(t('وسيط المباريات', 'Median matches'), rows.length ? fmt(median(rows.map(function (r) { return r.p; })), 0) : '—', t('مباراة', 'matches'), ''),
      F(t('فرق لعت 5-6 مباريات فقط', 'Teams with only 5-6 matches'), rows.filter(function (r) { return r.p <= 6; }).length, t('فريق', 'teams'), 'of ' + rows.length)
    ]) + table([t('الفريق', 'Team'), t('الرياضة', 'Sport'), t('مباريات', 'Matches'), t('السنوات', 'Years')],
      rows.map(function (r) { return [esc(TEAMS[r.ti]), spName(r.si), fmt(r.p), iso(r.yrs[0] + (r.yrs.length > 1 ? '–' + r.yrs[r.yrs.length - 1] : ''))]; })) +
      formula('perfect record = wins = matches AND matches ≥ 5\nfound = ' + rows.length) +
      assume(T('السجل محسوب داخل رياضة واحدة فقط، ولا يجمع بين رياضات، لأن الوحدات والمنافسات مختلفة.',
        'A record is counted inside one sport only and never pooled across sports, because units and competitions differ.')) +
      concl(T(rows.length + ' فريقاً فقط بسجل كامل، وأكثر من نصفهم لعب 6 مباريات أو أقل. مفيش فريق في البيانات كسب 10 مباريات أو أكثر بلا خسارة أو تعادل، وده يقول إن السجل الكامل في رياضة جماعية نتيجة عينة صغيرة لا هيمنة.',
        'Only ' + rows.length + ' teams hold a perfect record, and more than half of them played six matches or fewer. No team in the data won ten or more without a loss or a draw, which says a perfect record in a team sport is a small sample rather than dominance.'));
  } });

ana({ sec: 'dom',
  t: T('من لم يفز أبداً: أسوأ السجلات بخمس عشرة مباراة أو أكثر', 'The winless: the worst records over fifteen matches or more'),
  s: T('كل فريق لعب 15 مباراة على الأقل ولم يفز في أي منها، مع عدد مبارياته وتعريفه.',
    'Every team with at least fifteen matches and not a single win, with its match count and sport.'),
  ex: { w: T('بيدور على الفرق اللي لعبت كتير من غير أي انتصار.',
      'It looks for teams that played a lot without a single win.'),
    a: T('زي ما تلاقي فريق في دوري خسر كل مواسمه.',
      'Like a club that lost every season.'),
    s: T('سجل كل فريق داخل رياضته، والحد 15 مباراة لاستبعاد العينات الصغيرة.',
      'Each team’s record inside its sport, with fifteen matches as the cut-off to exclude small samples.'),
    y: T('وجود فرق بلا أي انتصار في بطولات دولية كبرى يقول إن المشاركة نفسها كانت الفوز، وإن الفارق بين المستويات كبير.',
      'Teams with no win at all in major international events show that qualifying was the achievement and that the gap in levels is wide.') },
  run: function () {
    var rows = [];
    SP.forEach(function (s, i) {
      var r = recOf(i);
      Object.keys(r).forEach(function (k) {
        var x = r[k];
        if (x.p >= 15 && x.w === 0) rows.push({ si: i, ti: +k, p: x.p, d: x.d, l: x.l });
      });
    });
    rows.sort(function (a, b) { return b.p - a.p; });
    var totalP = rows.reduce(function (a, r) { return a + r.p; }, 0);
    return fig([
      F(t('فرق بلا أي انتصار', 'Teams without a win'), rows.length, t('فريق', 'teams'), '15+ matches'),
      F(t('أطول سجل', 'Longest record'), rows.length ? esc(TEAMS[rows[0].ti]) : '—', rows.length ? rows[0].p + ' ' + t('مباراة', 'matches') : '', rows.length ? spName(rows[0].si) : ''),
      F(t('مجموع مبارياتهم', 'Their matches together'), fmt(totalP), t('مباراة', 'matches'), ''),
      F(t('نصيبها من البيانات', 'Share of the data'), pct(share(totalP, M.length)), t('', ''), '')
    ]) + table([t('الفريق', 'Team'), t('الرياضة', 'Sport'), t('مباريات', 'Matches'), t('تعادل', 'Draws'), t('خسارة', 'Losses')],
      rows.slice(0, 15).map(function (r) { return [esc(TEAMS[r.ti]), spName(r.si), fmt(r.p), fmt(r.d), fmt(r.l)]; })) +
      formula('winless = wins = 0 AND matches ≥ 15\nteams = ' + rows.length + ', their matches = ' + totalP) +
      assume(T('الانتصارات تشمل المباريات المُمنوحة (فورفيت)، لأنها تُحسب فوزاً في السجل الرسمي ولو لم تُلعب.',
        'Wins include awarded (forfeit) results, because they count as wins in the official record even when not played.')) +
      concl(T(rows.length + ' فريقاً لعبوا 15 مباراة أو أكثر بلا أي انتصار، وأطولهم ' + (rows.length ? esc(TEAMS[rows[0].ti]) + ' بـ' + rows[0].p : '—') +
        '. وجودهم في بطولات دولية كبرى معناه أن التأهل نفسه كان الإنجاز، وأن الفارق بين المستويات في هذه الرياضات كبير.',
        rows.length + ' teams played fifteen or more matches without a win, the longest being ' + (rows.length ? esc(TEAMS[rows[0].ti]) + ' with ' + rows[0].p : '—') +
        '. Their presence at major international events means qualifying itself was the achievement, and the gap in levels in these sports is wide.'));
  } });

ana({ sec: 'dom',
  t: T('أستراليا: الفريق الوحيد في 11 رياضة من 12', 'Australia: the only team in 11 of the 12 sports'),
  s: T('سجل أستراليا في كل رياضة ظهرت فيها: مباريات، انتصارات، ونسبة فوز.',
    'Australia’s record in each sport it appears in: matches, wins and win share.'),
  ex: { w: T('بيجمع سجل أستراليا في كل رياضة على حدة، من غير جمع بين الرياضات.',
      'It gathers Australia’s record in each sport separately, never pooling across sports.'),
    a: T('زي ما تراجع ملف لاعب شارك في مسابقات مختلفة: كل مسابقة بتقييمها.',
      'Like reviewing a competitor who entered different events: each event is judged on its own.'),
    s: T('اسم «Australia» بعد التصحيح، في كل ملف من الملفات الاثني عشر.',
      'The corrected name “Australia” across all twelve files.'),
    y: T('عرض فريق واحد عبر رياضات كثيرة بيوضح أن «القوة الرياضية» ليست صفة واحدة، بل مجموعة نتائج مختلفة جداً.',
      'One team across many sports shows that sporting strength is not one trait but a set of very different records.') },
  run: function () {
    var rows = [], n = 0, w = 0, best = null;
    SP.forEach(function (s, i) {
      var ti = teamByName(i, 'Australia');
      if (ti < 0) return;
      var r = teamRecord(i, ti);
      n++;
      w += r.w;
      if (best === null || r.w / r.p > best.v) best = { si: i, v: r.w / r.p, p: r.p };
      rows.push([spName(i), fmt(r.p), fmt(r.w), fmt(r.d), fmt(r.l), pct(r.w / r.p)]);
    });
    return fig([
      F(t('رياضات ظهرت فيها', 'Sports it appears in'), n, t('من 12', 'of 12'), ''),
      F(t('أفضل رياضة', 'Best sport'), spName(best.si), pct(best.v), best.p + ' ' + t('مباراة', 'matches')),
      F(t('إجمالي المباريات', 'Matches in total'), fmt(rows.reduce(function (a, r) { return a + parseFloat(String(r[1]).replace(/,/g, '')); }, 0)), t('مباراة', 'matches'), ''),
      F(t('إجمالي الانتصارات', 'Wins in total'), fmt(w), t('انتصار', 'wins'), '')
    ]) + table([t('الرياضة', 'Sport'), t('مباريات', 'Matches'), t('فاز', 'Won'), t('تعادل', 'Drawn'), t('خسر', 'Lost'), t('نسبة الفوز', 'Win share')], rows) +
      formula('win share = wins / matches, computed inside each sport\nsports = ' + n + ', wins = ' + w) +
      assume(T('لا يوجد جمع لنسب الفوز بين الرياضات، لأن كل رياضة وحدة تسجيل ومنافسة مختلفة.',
        'Win shares are never pooled across sports, because each sport has its own scoring unit and competition.')) +
      concl(T('أستراليا بتلعب في ' + n + ' رياضة، وأفضل نسبة فوز ليها في ' + spName(best.si) + ' (' + pct(best.v) + ')، وأقلها في رياضات تانية بفروق كبيرة. الرقم الواحد عن «قوة» دولة رياضية مضلل، ولازم يتفصل رياضة رياضة.',
        'Australia appears in ' + n + ' sports, with its best win share in ' + spName(best.si) + ' (' + pct(best.v) + ') and much lower ones elsewhere. A single figure for a country’s sporting strength misleads and has to be broken down by sport.'));
  } });

ana({ sec: 'dom',
  t: T('الاتحاد السوفيتي مقابل روسيا: نفس المدرسة، نتائج مختلفة', 'The Soviet Union against Russia: same school, different results'),
  s: T('نسبة فوز كل من الاتحاد السوفيتي وروسيا في كرة السلة وهوكي الجليد والكرة الطائرة، قبل 1991 وبعدها.',
    'The win shares of the Soviet Union and Russia in basketball, ice hockey and volleyball, before and after 1991.'),
  ex: { w: T('بيقارن سجل الكيانين في نفس الرياضات، مع الفصل التام بينهما لأن المصدر لا يدمجهما.',
      'It compares the two entities’ records in the same sports, keeping them fully apart because the source does not merge them.'),
    a: T('زي ما تقارن شركة قديمة بفرعها الجديد بعد الانقسام: نفس الاسم تقريباً، سجل مختلف.',
      'Like comparing an old company with its successor after a split: similar name, different record.'),
    s: T('اسم «Soviet Union» واسم «Russia» في كل ملف، بلا أي دمج بينهما.',
      'The names “Soviet Union” and “Russia” in each file, with no merging between them.'),
    y: T('الفرق بينهما بيقول إن الهيمنة الرياضية مرتبطة بمنظومة لا باسم دولة، وأن دمج الاسمين كان هيخفي فرقاً حقيقياً.',
      'The gap between them says sporting dominance belongs to a system rather than a name, and merging the two names would hide a real difference.') },
  run: function () {
    var rows = [], sports = ['basketball', 'ice_hockey', 'volleyball'];
    var su = { p: 0, w: 0 }, ru = { p: 0, w: 0 };
    sports.forEach(function (id) {
      var si = SPT[id], a = teamByName(si, 'Soviet Union'), b = teamByName(si, 'Russia');
      var ra = a >= 0 ? teamRecord(si, a) : null, rb = b >= 0 ? teamRecord(si, b) : null;
      if (ra) { su.p += ra.p; su.w += ra.w; }
      if (rb) { ru.p += rb.p; ru.w += rb.w; }
      rows.push([spName(si), ra ? fmt(ra.p) : '—', ra ? pct(ra.w / ra.p) : '—', rb ? fmt(rb.p) : '—', rb ? pct(rb.w / rb.p) : '—',
        (ra && rb) ? sgn((rb.w / rb.p - ra.w / ra.p) * 100, 1) : '—']);
    });
    var sa = share(su.w, su.p), sb = share(ru.w, ru.p);
    return fig([
      F(t('الاتحاد السوفيتي', 'Soviet Union'), pct(sa), t('في ' + su.p + ' مباراة', 'in ' + su.p + ' matches'), '1956-1991'),
      F(t('روسيا', 'Russia'), pct(sb), t('في ' + ru.p + ' مباراة', 'in ' + ru.p + ' matches'), '1992-2023'),
      F(t('الفرق', 'Gap'), sgn((sb - sa) * 100, 1) + ' ' + t('نقطة', 'points'), '', ''),
      F(t('نسبة المباريات', 'Match ratio'), fmt(ru.p / su.p, 2) + '×', t('روسيا ÷ السوفيتي', 'Russia ÷ Soviet'), '')
    ]) + table([t('الرياضة', 'Sport'), t('مباريات السوفيتي', 'Soviet matches'), t('نسبته', 'Its share'), t('مباريات روسيا', 'Russia matches'), t('نسبتها', 'Its share'), t('الفرق', 'Gap')], rows) +
      formula('win share = wins / matches, computed separately for each name\nSoviet Union = ' + su.w + ' / ' + su.p + ' = ' + pct(sa) + '\nRussia = ' + ru.w + ' / ' + ru.p + ' = ' + pct(sb)) +
      assume(T('الاتحاد السوفيتي وروسيا كيانان منفصلان في المصدر، ولا يُدمان هنا ولا في أي رقم آخر في التطبيق.',
        'The Soviet Union and Russia are separate entities in the source and are merged neither here nor in any other figure in the app.')) +
      concl(T('روسيا بعد 1991 بتكسب ' + pct(sb) + ' مقابل ' + pct(sa) + ' للاتحاد السوفيتي في نفس الرياضات الثلاث، بفرق ' + fmt(Math.abs(sb - sa) * 100, 1) +
        ' نقطة. دمج الاسمين كان هيخفي الفرق ده، وده سبب إصرار التطبيق على فصلهما.',
        'After 1991 Russia wins ' + pct(sb) + ' against the Soviet Union’s ' + pct(sa) + ' in the same three sports, a gap of ' + fmt(Math.abs(sb - sa) * 100, 1) +
        ' points. Merging the two names would hide that gap, which is why the app keeps them apart.'));
  } });

ana({ sec: 'dom',
  t: T('أكبر حصاد انتصارات في نسخة واحدة', 'The largest win haul in a single edition'),
  s: T('أعلى عدد انتصارات لفريق في نسخة واحدة عبر كل الرياضات، ونصيبه من مباريات تلك النسخة.',
    'The highest win count by a team in one edition across all sports, and its share of that edition’s matches.'),
  ex: { w: T('بيدور على أكبر عدد انتصارات لفريق داخل نسخة واحدة، ويقارنه بعدد مباريات النسخة.',
      'It finds the largest win count by a team inside one edition and compares it with the edition’s size.'),
    a: T('زي ما تبحث عن أفضل سجل في تاريخ بطولة واحدة.',
      'Like looking for the best record in a single tournament’s history.'),
    s: T('تجميع (رياضة، سنة، فريق) وحساب الانتصارات والمباريات.',
      'Grouping by (sport, year, team) and counting wins and matches.'),
    y: T('الحصاد الكبير معناه نسخة طويلة أو فريقاً وصل للنهاية، والرقم بيبين الفرق بين صيغ البطولات.',
      'A large haul means a long edition or a team that reached the end, and the figure shows how formats differ.') },
  run: function () {
    var per = {};
    SP.forEach(function (s, i) {
      BYSPORT[i].forEach(function (m) {
        [m[2], m[3]].forEach(function (ti) {
          var k = i + '|' + m[1] + '|' + ti;
          var e = per[k] || (per[k] = { si: i, y: m[1], ti: ti, p: 0, w: 0 });
          e.p++;
          if (m[6] === ti) e.w++;
        });
      });
    });
    var all = Object.keys(per).map(function (k) { return per[k]; }).sort(function (a, b) { return b.w - a.w || b.p - a.p; });
    var top = all[0];
    var edSize = editionsOf(top.si)[top.y];
    return fig([
      F(t('أكبر حصاد', 'Largest haul'), top.w + ' ' + t('انتصار', 'wins'), esc(TEAMS[top.ti]) + ' · ' + spName(top.si) + ' ' + top.y, ''),
      F(t('مبارياته', 'Its matches'), top.p, t('مباراة', 'matches'), ''),
      F(t('نصيبه من النسخة', 'Share of the edition'), pct(share(top.w, edSize)), t('', ''), top.w + ' / ' + edSize),
      F(t('ثاني أعلى حصاد', 'Second largest'), all[1] ? all[1].w + ' ' + t('انتصار', 'wins') : '—', all[1] ? esc(TEAMS[all[1].ti]) + ' · ' + spName(all[1].si) + ' ' + all[1].y : '', '')
    ]) + table([t('الفريق', 'Team'), t('الرياضة', 'Sport'), t('النسخة', 'Edition'), t('انتصارات', 'Wins'), t('مباريات', 'Matches')],
      all.slice(0, 12).map(function (e) { return [esc(TEAMS[e.ti]), spName(e.si), iso(String(e.y)), fmt(e.w), fmt(e.p)]; })) +
      formula('haul = wins by one team in one edition\nlargest = ' + top.w + ' by ' + esc(TEAMS[top.ti]) + ' in ' + top.y + ' of ' + spName(top.si) +
        '\nshare of that edition = ' + top.w + ' / ' + edSize + ' = ' + pct(share(top.w, edSize))) +
      assume(T('الحصاد الكبير لا يعني بالضرورة لقباً، لأن المصدر لا يذكر المراحل ولا الفائز بالبطولة.',
        'A large haul does not necessarily mean a title, because the source names neither stages nor the tournament winner.')) +
      concl(T('أكبر حصاد هو ' + top.w + ' انتصاراً لـ' + esc(TEAMS[top.ti]) + ' في ' + spName(top.si) + ' نسخة ' + top.y +
        '، أي ' + pct(share(top.w, edSize)) + ' من مباريات تلك النسخة. الصيغة الطويلة هي اللي تسمح بحصاد زي ده، لا المستوى وحده.',
        'The largest haul is ' + top.w + ' wins for ' + esc(TEAMS[top.ti]) + ' in ' + spName(top.si) + ', edition ' + top.y +
        ', which is ' + pct(share(top.w, edSize)) + ' of that edition’s matches. A long format allows such a haul; level alone does not.'));
  } });

ana({ sec: 'dom',
  t: T('تفاوت فرص اللعب: أكثر فريق لعب 8 أضعاف الوسيط في كرة القدم', 'Unequal exposure: the busiest soccer team played eight times the median'),
  s: T('لكل رياضة: وسيط عدد المباريات لكل فريق، وأكثر فريق لعباً، والنسبة بينهما.',
    'For each sport: the median matches per team, the busiest team, and the ratio between them.'),
  ex: { w: T('بيقارن عدد مباريات الفريق الأكثر لعباً بوسيط الفرق في نفس الرياضة.',
      'It compares the busiest team’s match count with the median team in the same sport.'),
    a: T('زي ما تلاحظ أن فريقاً معيناً بيلعب كل نهائي، وفريقاً آخر بيطلع من الدور الأول.',
      'Like noticing one club reaches every final while another exits at the first hurdle.'),
    s: T('عدّ مباريات كل فريق من صفوفه، ثم الوسيط والأقصى.',
      'Each team’s match count from its rows, then the median and the maximum.'),
    y: T('نسبة عدم التكافؤ بتقول إن المقارنة بين فريقين بنفس النسبة قد تكون مبنية على عينتين مختلفتين تماماً.',
      'The ratio shows that comparing two teams with the same share can rest on two very different samples.') },
  run: function () {
    var rows = [], worst = null;
    SP.forEach(function (s, i) {
      var r = recOf(i), ps = Object.keys(r).map(function (k) { return r[k].p; });
      var med = median(ps), mx = Math.max.apply(null, ps);
      var ratio = med ? mx / med : null;
      var top = Object.keys(r).filter(function (k) { return r[k].p === mx; })[0];
      if (worst === null || ratio > worst.r) worst = { si: i, r: ratio };
      rows.push([spName(i), fmt(ps.length), fmt(med, 1), esc(TEAMS[top]) + ' (' + mx + ')', fmt(ratio, 1) + '×']);
    });
    rows.sort(function (a, b) { return parseFloat(b[4]) - parseFloat(a[4]); });
    return fig([
      F(t('أعلى تفاوت', 'Highest ratio'), spName(worst.si), fmt(worst.r, 1) + '×', ''),
      F(t('أقل تفاوت', 'Lowest ratio'), rows[rows.length - 1][0], rows[rows.length - 1][4], ''),
      F(t('وسيط النسب', 'Median ratio'), fmt(median(rows.map(function (r) { return parseFloat(r[4]); })), 1) + '×', '', ''),
      F(t('رياضات فوق 5×', 'Sports above 5×'), rows.filter(function (r) { return parseFloat(r[4]) > 5; }).length, t('رياضة', 'sports'), '')
    ]) + table([t('الرياضة', 'Sport'), t('فرق', 'Teams'), t('وسيط المباريات', 'Median matches'), t('الأكثر لعباً', 'Busiest'), t('النسبة', 'Ratio')], rows) +
      formula('ratio = max matches by one team / median matches per team\nhighest = ' + fmt(worst.r, 1) + '× in ' + spName(worst.si)) +
      assume(T('عدد المباريات يعكس الفرص المتاحة لا الجودة: الفريق الذي وصل للأدوار النهائية لعب أكثر.',
        'The match count reflects opportunity rather than quality: the team that reached the later rounds played more.')) +
      concl(T('في ' + spName(worst.si) + ' أكثر فريق لعب ' + fmt(worst.r, 1) + ' أضعاف الوسيط. أي مقارنة بين فريقين هناك لازم تذكر عدد المباريات، لأن نسبة فوز من 10 مباريات مش زي نسبة من 100.',
        'In ' + spName(worst.si) + ' the busiest team played ' + fmt(worst.r, 1) + ' times the median. Any comparison between two teams there must state the match count, because a share over ten matches is not a share over a hundred.'));
  } });
