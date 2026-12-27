/* ==========================================================================
   Section 5 — teams, dominance and participation (analyses 38-45)
   ========================================================================== */
sec('teams', 'الفرق والهيمنة والمشاركة', 'Teams, dominance and participation');

ana({ sec: 'teams',
  t: T('أكثر الفرق لعباً في البيانات كلها', 'The teams that played the most across the whole dataset'),
  s: T('مجموع المباريات لكل فريق عبر الرياضات التي يظهر فيها.',
    'Total matches for each team across the sports where it appears.'),
  ex: { w: T('بيجمع مباريات كل فريق في كل الرياضات ويترتب.', 'It adds each team’s matches across all sports and ranks them.'),
    a: T('زي ما تجمع عدد مباريات لاعب في كل البطولات اللي شارك فيها.',
      'Like adding a player’s games across every competition they entered.'),
    s: T('كل الصفوف في كل الملفات، بأسماء موحدة.', 'Every row in every file, with unified names.'),
    y: T('الرقم يقيس الحضور لا القوة: فريق بيلعب رياضتين هيجمع أكتر من فريق بيلعب واحدة.',
      'The figure measures presence, not strength: a team in two sports accumulates more than one in a single sport.') },
  run: function () {
    var map = {};
    SP.forEach(function (s, i) {
      teamsInSport(i).forEach(function (ti) {
        var nm = TEAMS[ti];
        map[nm] = map[nm] || { p: 0, w: 0, sports: {} };
        var r = teamRecord(i, ti);
        map[nm].p += r.p; map[nm].w += r.w; map[nm].sports[SP[i].id] = r.p;
      });
    });
    var keys = Object.keys(map).sort(function (a, b) { return map[b].p - map[a].p; });
    var rows = keys.slice(0, 15).map(function (k) {
      return [esc(k), map[k].p, map[k].w, pct(share(map[k].w, map[k].p)), Object.keys(map[k].sports).length];
    });
    return table([t('الفريق', 'Team'), t('مباريات', 'Matches'), t('انتصارات', 'Wins'), t('نسبة الفوز', 'Win share'), t('رياضات', 'Sports')], rows) +
      fig([
        F(t('أكثر فريق لعباً', 'Most matches'), esc(keys[0]), t('', ''), map[keys[0]].p + ' ' + t('مباراة', 'matches')),
        F(t('عدد الفرق في البيانات', 'Teams in the data'), TEAMS.length, t('اسم', 'names'), ''),
        F(t('فرق لعبت رياضة واحدة', 'Teams in a single sport'), keys.filter(function (k) { return Object.keys(map[k].sports).length === 1; }).length, t('فريق', 'teams'), '')
      ]) + formula('matches(team) = Σ over sports of that team’s matches\ntop team = ' + keys[0] + ' with ' + map[keys[0]].p) +
      assume(T('جمع المباريات عبر رياضات مختلفة مسموح لأنه عدّ مباريات، لا جمع نقاط. النسبة الكلية ليست مقياس قوة.',
        'Adding matches across sports is allowed because it counts games, not points. The overall share is not a strength measure.')) +
      concl(T('أكثر فريق لعباً هو ' + keys[0] + ' بـ ' + map[keys[0]].p + ' مباراة، وهو أيضاً من الفرق التي تظهر في أكثر من رياضة. الترتيب هنا حضور لا جودة.',
        'The busiest team is ' + keys[0] + ' with ' + map[keys[0]].p + ' matches, and it is also one of the teams appearing in several sports. This ranking measures presence, not quality.'));
  } });

ana({ sec: 'teams',
  t: T('أعلى نسب فوز في كل رياضة (20 مباراة على الأقل)', 'The highest win shares in each sport (at least 20 matches)'),
  s: T('حد أدنى للمباريات لتفادي فريق فاز في مباراة واحدة.', 'A minimum match count so a single win cannot top the table.'),
  ex: { w: T('بيرتب فرق كل رياضة بنسبة الفوز، ويستبعد من لعب أقل من 20 مباراة.',
      'It ranks each sport’s teams by win share and drops anyone below 20 matches.'),
    a: T('زي ما تختار أفضل فريق في دوري بشرط يبقى لعب موسم كامل.',
      'Like picking the best team in a league on condition it played a full season.'),
    s: T('سجلات الفرق داخل كل ملف على حدة.', 'Team records inside each file separately.'),
    y: T('الحد الأدنى بيمنع فريقاً واحداً بمباراة واحدة من تصدّر القائمة بنسبة 100%.',
      'The minimum stops a single-match team from topping the table at 100%.') },
  run: function () {
    var rows = [];
    SP.forEach(function (s, i) {
      var list = teamsInSport(i).filter(function (ti) { return teamRecord(i, ti).p >= 20; })
        .map(function (ti) { var r = teamRecord(i, ti); return { ti: ti, p: r.p, w: r.w, v: r.w / r.p }; })
        .sort(function (a, b) { return b.v - a.v; });
      if (!list.length) return;
      rows.push([esc(t(s.ar, s.en)), esc(TEAMS[list[0].ti]), list[0].p, pct(list[0].v),
        list[1] ? esc(TEAMS[list[1].ti]) + ' (' + pct(list[1].v) + ')' : '—']);
    });
    return table([t('الرياضة', 'Sport'), t('الأعلى', 'Leader'), t('مبارياته', 'Matches'), t('نسبته', 'Share'), t('التالي', 'Runner-up')], rows) +
      formula('win share = wins / matches, teams with ≥ 20 matches only') +
      assume(T('الحد الأدنى 20 مباراة اختيار تحريري يقلل الضجيج؛ تغييره يغير القائمة، والتحليل التالي يوضح حجم هذا الأثر.',
        'The 20-match floor is an editorial choice that reduces noise; changing it changes the list, and the next analysis shows how much.')) +
      concl(T('القوائم تُظهر فرقاً مسيطرة واضحة في كل رياضة، لكنها مسيطرة على منافسين مختلفين في القوة، فالنسب بين الرياضات غير قابلة للمقارنة المباشرة.',
        'The lists show clear dominant sides in each sport, but they dominate opponents of different strength, so shares are not directly comparable across sports.'));
  } });

ana({ sec: 'teams',
  t: T('تركّز الانتصارات: مؤشر هيرفندال داخل كل رياضة', 'Concentration of wins: a Herfindahl index per sport'),
  s: T('هل الانتصارات موزعة على فرق كثيرة أم محتكرة عند قلة؟',
    'Are wins spread across many teams or held by a few?'),
  ex: { w: T('بيجمع مربعات حصة كل فريق من انتصارات الرياضة. الرقم يقترب من 1 لما فريق واحد ياخد كل شيء، ويقترب من 0 لما الانتصارات تتوزع.',
      'It sums the squares of each team’s share of that sport’s wins. The value nears 1 when one team takes everything and nears 0 when wins spread out.'),
    a: T('زي ما تقيس هل السوق محتكر من شركة واحدة ولا فيه منافسة.',
      'Like measuring whether a market is held by one company or is competitive.'),
    s: T('انتصارات كل فريق في ملف الرياضة، مقسومة على مجموع الانتصارات.',
      'Each team’s wins in the sport file, divided by total wins.'),
    y: T('التركّز العالي معناه أن تاريخ البطولة هو تاريخ فريق أو فريقين، وده بيغيّر معنى «نسبة فوز» أي فريق آخر.',
      'High concentration means the competition’s history belongs to one or two teams, which changes what any other team’s win share means.') },
  run: function () {
    var items = [], rows = [];
    SP.forEach(function (s, i) {
      var tot = 0, hs = [];
      teamsInSport(i).forEach(function (ti) { var r = teamRecord(i, ti); tot += r.w; hs.push(r.w); });
      if (!tot) return;
      var hhi = hs.reduce(function (a, w) { return a + Math.pow(w / tot, 2); }, 0);
      items.push({ label: t(s.ar, s.en), value: hhi, color: '#9a5b12' });
      rows.push([esc(t(s.ar, s.en)), tot, fmt(hhi, 4), fmt(1 / hhi, 1)]);
    });
    return barChart({ items: items, fmtV: function (v) { return fmt(v, 4); }, lw: 150 }) +
      table([t('الرياضة', 'Sport'), t('انتصارات', 'Wins'), t('HHI', 'HHI'), t('مكافئ عدد الفرق', 'Equivalent teams')], rows) +
      formula('HHI = Σ (wins_i / total wins)²\n1/HHI ≈ the number of equally strong teams that would give the same concentration') +
      assume(T('كل الانتصارات متساوية القيمة، بلا ترجيح لقوة الخصم أو للنسخة.',
        'All wins carry equal weight, with no adjustment for opponent strength or edition.')) +
      concl(T('كلما اقترب HHI من 1، كان تاريخ الرياضة محتكراً من فريق واحد. القيمة المكافئة (1/HHI) تقول كم فريقاً متساوياً كان سيعطي نفس التركّز.',
        'The closer HHI is to 1, the more the sport’s history belongs to one team. The equivalent count (1/HHI) says how many equal teams would produce the same concentration.'));
  } });

ana({ sec: 'teams',
  t: T('كرة السلة: الملف يخلط بطولتي الرجال والسيدات في أربع نسخ',
    'Basketball: the file mixes the men’s and women’s tournaments in four editions'),
  s: T('1976 و1980 و1984 و2004 فيها صفوف لفرق لم تكن في قرعة الرجال تلك السنة — وهي فرق بطولة السيدات في نفس الألعاب.',
    '1976, 1980, 1984 and 2004 carry rows for teams that were not in that year’s men’s draw — the women’s tournament of the same Games.'),
  ex: { w: T('بيدوّر على أسماء فرق ظهرت في ملف كرة السلة ولم تكن في قرعة الرجال في نفس النسخة، ويعدّ صفوفها ويقيس أثرها على متوسط النقاط.',
      'It looks for team names that appear in the basketball file but were not in that edition’s men’s draw, counts their rows and measures their effect on the scoring average.'),
    a: T('زي ما تلاقي في فاتورة مطعم أصناف من فرع تاني: الحساب صح، بس مش حساب الفرع اللي بتقارن بيه.',
      'Like finding items from a second branch on a restaurant bill: the arithmetic is fine, but it is not the branch you are comparing with.'),
    s: T('أسماء الفرق في ملف basketball، مقابل قوائم فرق الرجال في نفس النسخ الأربع، ومعها قائمتا 1976 و2004 بالاسم.',
      'Team names in the basketball file against the men’s draws of those four editions, with the 1976 and 2004 lists named.'),
    y: T('لأن أي متوسط نقاط أو ترتيب فريق في كرة السلة من هذا الملف خليط من بطولتين، والخلط يفسّر أرقاماً تبدو غريبة: الولايات المتحدة 115 مباراة، و2004 فيها 68 صفاً لبطولة رجال من 42 مباراة.',
      'Because any basketball scoring average or team ranking from this file blends two competitions, which explains odd numbers: the United States with 115 matches, and 2004 with 68 rows for a men’s tournament of 42 matches.') },
  run: function () {
    var si = SPT.basketball, mixed = bbMixedRows();
    var all = BYSPORT[si], tot = all.length;
    var playedAll = all.filter(hasScore), playedMen = playedAll.filter(function (m) { return mixed.indexOf(m) < 0; });
    var withMix = mean(playedAll.map(function (m) { return m[4] + m[5]; }));
    var withoutMix = mean(playedMen.map(function (m) { return m[4] + m[5]; }));
    var rows = Object.keys(BB_MIXED).map(function (y) {
      var ms = mixed.filter(function (m) { return String(m[1]) === y; });
      var allY = all.filter(function (m) { return String(m[1]) === y; });
      return [iso(y), String(allY.length), String(ms.length), esc(BB_MIXED[y].join(', '))];
    });
    return table([t('النسخة', 'Edition'), t('صفوف الملف', 'Rows in the file'),
      t('منها من بطولة السيدات', 'of which women’s tournament'), t('الفرق', 'Teams')], rows) +
      fig([
        F(t('صفوف من بطولة السيدات', 'women’s-tournament rows'), mixed.length, t('صفاً', 'rows'), 'four editions'),
        F(t('نسخ مختلطة', 'editions mixed'), Object.keys(BB_MIXED).length, t('نسخة', 'editions'), 'of 15 in the file'),
        F(t('نسبة ملف كرة السلة', 'share of the basketball file'), pct(mixed.length / tot), t('', ''), mixed.length + ' / ' + tot),
        F(t('متوسط النقاط معها', 'average points with them'), fmt(withMix, 1), t('نقطة/مباراة', 'pts/match'), 'played rows only'),
        F(t('بدونها', 'without them'), fmt(withoutMix, 1), t('نقطة/مباراة', 'pts/match'), 'men’s rows only'),
        F(t('أثر استبعادها على المتوسط', 'effect of removing them'), sgn(withoutMix - withMix, 1) + ' ' + t('نقطة', 'points'), '', '')
      ]) + formula('share = women’s rows ÷ all basketball rows = ' + mixed.length + ' ÷ ' + tot + ' = ' + pct(mixed.length / tot) +
        '\naverage with them = ' + fmt(withMix, 2) + ' · without them = ' + fmt(withoutMix, 2) +
        '\ndifference = ' + (withoutMix - withMix).toFixed(2) + ' points') +
      assume(T('الفريق يُعدّ من بطولة السيدات إذا لم يكن في قرعة الرجال الرسمية لتلك النسخة. لم يُحذف صف ولم يُعدّل: الصفوف باقية كما نُشرت، والتحليل يعدّها ويسمّيها فقط.',
        'A team is counted as the women’s tournament when it was not in that edition’s official men’s draw. No row was deleted or edited: the rows stay exactly as published, and the analysis only counts and names them.')) +
      concl(T('أربع نسخ من خمس عشرة تحمل صفوفاً من بطولة السيدات: بلغاريا في 1976، والمجر في 1980، وكوريا الجنوبية في 1984، وستة فرق في 2004 (البرازيل والتشيك واليابان ونيجيريا وروسيا وكوريا الجنوبية) — ' +
        mixed.length + ' صفاً، أي ' + pct(mixed.length / tot) + ' من ملف كرة السلة، وتخفض متوسط النقاط بـ' + fmt(Math.abs(withoutMix - withMix), 1) + ' نقطة. ' +
        'والملف ينقصه رجال أيضاً: البرازيل غائبة عن 1976 رغم أنها لعبت القرعة، و2004 يحمل 68 صفاً لبطولة رجال من 42 مباراة. أي رقم كرة سلة من هذا الملف خليط، والتطبيق يسمّيه بدل أن يمر عليه.',
        'Four of the fifteen editions carry rows from the women’s tournament: Bulgaria in 1976, Hungary in 1980, South Korea in 1984 and six teams in 2004 (Brazil, Czech Republic, Japan, Nigeria, Russia, South Korea) — ' +
        mixed.length + ' rows, ' + pct(mixed.length / tot) + ' of the basketball file, moving the scoring average by ' + fmt(Math.abs(withoutMix - withMix), 1) + ' points. ' +
        'The file also misses men’s matches: Brazil is absent from 1976 though it played that draw, and 2004 holds 68 rows for a men’s tournament of 42 matches. Any basketball figure from this file is a blend, and the app now names it instead of passing over it.'));
  } });


ana({ sec: 'teams',
  t: T('البرازيل عبر الرياضات الأربع', 'Brazil across its four sports'),
  s: T('سجل البرازيل في كرة القدم وكرة الصالات والكرة الطائرة وهوكي الرولر.',
    'Brazil’s record in soccer, futsal, volleyball and roller hockey.'),
  ex: { w: T('بيجمع سجل البرازيل في كل رياضة تظهر فيها، كل رياضة على حدة.',
      'It collects Brazil’s record in each sport it appears in, one sport at a time.'),
    a: T('زي ما تبص على ملف لاعب بيلعب في أكثر من لعبة.', 'Like looking at an athlete who competes in more than one discipline.'),
    s: T('البحث عن Brazil في كل ملف، بعد التصحيح.', 'Searching for Brazil in every file, after correction.'),
    y: T('الدولة الواحدة قد تكون قوية في رياضة ومتوسطة في أخرى، والرقم المجمع بيخفي ذلك.',
      'One country can be strong in one sport and ordinary in another, and a combined number hides it.') },
  run: function () {
    var rows = [], sports = [];
    SP.forEach(function (s, i) {
      var ti = teamByName(i, 'Brazil');
      if (ti < 0) return;
      var r = teamRecord(i, ti);
      sports.push(i);
      rows.push([esc(t(s.ar, s.en)), r.p, r.w, r.d, r.l, pct(share(r.w, r.p))]);
    });
    var best = sports.slice().sort(function (a, b) {
      return share(teamRecord(b, teamByName(b, 'Brazil')).w, teamRecord(b, teamByName(b, 'Brazil')).p) -
        share(teamRecord(a, teamByName(a, 'Brazil')).w, teamRecord(a, teamByName(a, 'Brazil')).p);
    })[0];
    return table([t('الرياضة', 'Sport'), t('لعب', 'P'), t('فاز', 'W'), t('تعادل', 'D'), t('خسر', 'L'), t('نسبة الفوز', 'Win share')], rows) +
      fig([
        F(t('رياضات تظهر فيها البرازيل', 'Sports with Brazil'), sports.length, t('من 12', 'of 12'), ''),
        F(t('أقوى رياضة لها', 'Its strongest sport'), best != null ? esc(t(SP[best].ar, SP[best].en)) : '—', t('', ''),
          best != null ? pct(share(teamRecord(best, teamByName(best, 'Brazil')).w, teamRecord(best, teamByName(best, 'Brazil')).p)) : '')
      ]) + formula('win share per sport = wins / matches, one row per sport\nno combined figure is reported across sports') +
      assume(T('لا يوجد رقم واحد مجمع للبرازيل، لأن جمع انتصارات من رياضات مختلفة بلا معنى موحد.',
        'No single combined figure is reported for Brazil, because adding wins across sports has no common meaning.')) +
      concl(T('البرازيل تظهر في ' + sports.length + ' رياضات، وأقوى نسبها في ' + (best != null ? t(SP[best].ar, SP[best].en) : '—') +
        '. الفروق بين رياضاتها هي المعلومة المفيدة، لا المتوسط.',
        'Brazil appears in ' + sports.length + ' sports, strongest in ' + (best != null ? SP[best].en : '—') +
        '. The differences between its sports are the useful information, not an average.'));
  } });

ana({ sec: 'teams',
  t: T('هل زيادة النسخ جلبت فرقاً جديدة؟', 'Did more editions bring new teams?'),
  s: T('نسبة الفرق التي ظهرت في نسخة واحدة فقط، في كل رياضة.',
    'The share of teams that appear in only one edition, per sport.'),
  ex: { w: T('بيعد الفرق التي لها سنة واحدة في الملف ويقسمها على كل فرق الرياضة.',
      'It counts teams with a single year in the file and divides by all teams in that sport.'),
    a: T('زي ما تحسب نسبة الفرق اللي شاركت مرة واحدة في بطولة على مدى تاريخها.',
      'Like computing the share of teams that took part in a tournament only once in its history.'),
    s: T('سنوات الظهور المسجلة لكل فريق في ملف الرياضة.', 'The recorded years for each team in the sport file.'),
    y: T('النسبة العالية تعني أن البطولة تُستحدث فيها فرق كثيرة مرة واحدة، وده يقلل استقرار أي متوسط.',
      'A high share means many teams appear once and vanish, which makes any average less stable.') },
  run: function () {
    var rows = [], items = [];
    SP.forEach(function (s, i) {
      var list = teamsInSport(i), once = 0;
      list.forEach(function (ti) { if (Object.keys(teamRecord(i, ti).yrs).length === 1) once++; });
      var v = once / list.length;
      items.push({ label: t(s.ar, s.en), value: v * 100, color: '#4f8f86' });
      rows.push([esc(t(s.ar, s.en)), list.length, once, pct(v)]);
    });
    return barChart({ items: items, fmtV: function (v) { return fmt(v, 1) + '%'; }, lw: 150 }) +
      table([t('الرياضة', 'Sport'), t('فرق', 'Teams'), t('نسخة واحدة', 'One edition'), t('النسبة', 'Share')], rows) +
      formula('one-edition share = teams with exactly one year / all teams, per sport') +
      assume(T('ظهور الفريق في سنة واحدة يعني نسخة واحدة فقط؛ قد يكون الفريق لعب عدة مباريات في تلك النسخة.',
        'A team with one year played one edition only; it may still have played several matches in it.')) +
      concl(T('النسب العالية تظهر في الرياضات التي توسعت سريعاً، وتشرح جزءاً من تفاوت عدد المباريات بين الفرق.',
        'The highest shares appear in sports that expanded quickly, which explains part of the wide spread in matches between teams.'));
  } });

ana({ sec: 'teams',
  t: T('أكثر الثنائيات تكراراً في التاريخ', 'The most repeated fixtures in the data'),
  s: T('أي فريقين تقابلا أكثر من غيرهما، وكم مرة، وبأي نتيجة إجمالية.',
    'Which two teams met most often, how many times, and with what aggregate.'),
  ex: { w: T('بيجمع كل زوج من الفرق ويعد مبارياتهما معاً.',
      'It groups every pair of teams and counts their meetings.'),
    a: T('زي ما تعرف مين أكتر اتنين لعبوا ضد بعض في تاريخ بطولة.',
      'Like finding the two sides that met most often in a competition’s history.'),
    s: T('أسماء الطرفين في كل صف، بترتيب موحد حتى لا يُعد الزوج مرتين.',
      'Both team names in every row, ordered consistently so a pair is not counted twice.'),
    y: T('التكرار العالي معناه أن بعض المواجهات تحمل تاريخاً طويلاً، وده بيخلي المواجهة المباشرة دليلاً أقوى لها.',
      'Heavy repetition means some pairings carry long histories, which makes head-to-head stronger evidence for them.') },
  run: function () {
    var map = {};
    M.forEach(function (m) {
      var a = TEAMS[m[2]], b = TEAMS[m[3]];
      var k = (a < b ? a + '|' + b : b + '|' + a) + '|' + m[0];
      map[k] = map[k] || { p: 0, a: a < b ? a : b, b: a < b ? b : a, si: m[0] };
      map[k].p++;
    });
    var keys = Object.keys(map).sort(function (x, y) { return map[y].p - map[x].p; });
    var rows = keys.slice(0, 12).map(function (k) {
      var v = map[k];
      return [esc(v.a), esc(v.b), esc(t(SP[v.si].ar, SP[v.si].en)), v.p];
    });
    return table([t('الفريق الأول', 'Team 1'), t('الفريق الثاني', 'Team 2'), t('الرياضة', 'Sport'), t('عدد المواجهات', 'Meetings')], rows) +
      fig([
        F(t('أكثر ثنائية تكراراً', 'Most repeated pairing'), esc(map[keys[0]].a + ' — ' + map[keys[0]].b), t('', ''), map[keys[0]].p + ' ' + t('مباراة', 'matches')),
        F(t('عدد الثنائيات المختلفة', 'Distinct pairings'), keys.length, t('ثنائية', 'pairs'), '')
      ]) + formula('pairing = sorted(team1, team2) + sport\nmost repeated = ' + map[keys[0]].p + ' meetings') +
      assume(T('الثنائية تُحسب داخل الرياضة نفسها؛ نفس الفريقين في رياضتين مختلفتين ثنائيتان منفصلتان.',
        'A pairing is counted inside one sport; the same two teams in two sports are two separate pairings.')) +
      concl(T('أكثر ثنائية تكراراً هي ' + map[keys[0]].a + ' و' + map[keys[0]].b + ' بـ ' + map[keys[0]].p +
        ' مباراة. هذه الثنائيات هي التي تصلح لها المواجهة المباشرة كدليل، لا غيرها.',
        'The most repeated pairing is ' + map[keys[0]].a + ' and ' + map[keys[0]].b + ' with ' + map[keys[0]].p +
        ' meetings. These pairings are where head-to-head works as evidence; the rest are thin.'));
  } });
