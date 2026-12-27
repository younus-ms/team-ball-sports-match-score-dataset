/* ==========================================================================
   Part 4: the comparison screen and the simulation screen
   ========================================================================== */
var CMP_METRICS = [
  { id: 'winrate', ar: 'نسبة الفوز', en: 'Win share' },
  { id: 'matches', ar: 'عدد المباريات', en: 'Matches played' },
  { id: 'wins', ar: 'عدد الانتصارات', en: 'Wins' },
  { id: 'score', ar: 'متوسط مجموع النقاط في المباراة', en: 'Average total score per match' }
];

function teamMetric(si, ti, metric) {
  var r = teamRecord(si, ti);
  if (metric === 'winrate') return r.p ? r.w / r.p : null;
  if (metric === 'matches') return r.p;
  if (metric === 'wins') return r.w;
  if (metric === 'score') return r.p ? (r.gf + r.ga) / r.p : null;
  return null;
}

function viewCompare() {
  var si = SPT[state.cmp.sport], met = state.cmp.metric;
  var list = teamsInSport(si).filter(function (ti) { return teamRecord(si, ti).p >= 3; });
  var isPct = met === 'winrate';
  var sorted = sortBy(list, function (ti) { return teamMetric(si, ti, met) || 0; }, true);
  var top = sorted.slice(0, 14);
  var best = sorted[0], worst = sorted[sorted.length - 1];

  var h = '<h1>' + t('مقارنة الفرق', 'Comparing teams') + '</h1>' +
    '<p class="mut">' + t('رياضة واحدة، مقياس واحد، كل الفرق اللي لعبت 3 مباريات على الأقل.',
      'One sport, one measure, every team that played at least three matches.') + '</p>';

  h += '<div class="card"><div class="controls">' +
    '<div class="fld"><label for="cmpSport">' + t('الرياضة', 'Sport') + '</label><select id="cmpSport">' +
    SP.map(function (s, i) { return '<option value="' + s.id + '"' + (i === si ? ' selected' : '') + '>' + esc(t(s.ar, s.en)) + '</option>'; }).join('') +
    '</select></div>' +
    '<div class="fld"><label for="cmpMetric">' + t('المقياس', 'Measure') + '</label><select id="cmpMetric">' +
    CMP_METRICS.map(function (m) { return '<option value="' + m.id + '"' + (m.id === met ? ' selected' : '') + '>' + esc(t(m.ar, m.en)) + '</option>'; }).join('') +
    '</select></div>' +
    '<button class="dl" type="button" id="cmpCsv">' + t('تنزيل CSV', 'Download CSV') + '</button></div>' +
    barChart({ items: top.map(function (ti) {
      var v = teamMetric(si, ti, met) || 0;
      return { label: TEAMS[ti], value: isPct ? v * 100 : v, color: ti === best ? '#0c6b5e' : '#7fb2aa' };
    }), fmtV: function (v) { return isPct ? fmt(v, 1) + '%' : fmt(v, met === 'score' ? 2 : 0); }, lw: 170 }) +
    cap(t('أعلى 14 فريقاً. المصدر: ملف ' + SP[si].id + '، كل النسخ من ' + editionYears(si)[0] + ' إلى ' + editionYears(si).slice(-1)[0] + '.',
      'Top 14 teams. Source: file ' + SP[si].id + ', all editions from ' + editionYears(si)[0] + ' to ' + editionYears(si).slice(-1)[0] + '.')) +
    ex({ w: T('بيرتب الفرق في رياضة واحدة حسب المقياس اللي تختاره.', 'It ranks the teams of one sport by the chosen measure.'),
      a: T('زي ما ترتب لاعيبة فريق حسب عدد الأهداف: نفس المعيار للكل عشان المقارنة تبقى عادلة.',
        'Like ranking a squad by goals scored: the same yardstick for everyone keeps the comparison fair.'),
      s: T('كل رقم محسوب من صفوف مباريات الفريق في ملف الرياضة. الفرق اللي لعبت أقل من 3 مباريات مستبعدة لأن رقمها مش مستقر.',
        'Each figure is computed from that team’s match rows in the sport file. Teams with fewer than three matches are left out because their figure is unstable.'),
      y: T('مقارنة النسب بين فرق لعبت عدد مباريات مختلف محتاجة حذر، وده اللي التحليل 38 بيشرحه بالتفصيل.',
        'Comparing shares between teams with different match counts needs care; analysis 38 explains it in detail.') }) + '</div>';

  var rows = sortBy(list, function (ti) { return TEAMS[ti]; }, false).map(function (ti) {
    var r = teamRecord(si, ti);
    return [esc(TEAMS[ti]), r.p, r.w, r.d, r.l, pct(r.w / r.p), r.gf, r.ga,
      r.p ? fmt((r.gf + r.ga) / r.p, 2) : '—'];
  });
  h += '<div class="card"><h3>' + t('كل الفرق بالأرقام', 'Every team, in numbers') + '</h3>' +
    table([t('الفريق', 'Team'), t('لعب', 'P'), t('فاز', 'W'), t('تعادل', 'D'), t('خسر', 'L'),
      t('نسبة الفوز', 'Win share'), t('أهداف له', 'For'), t('أهداف عليه', 'Against'), t('نقاط/مباراة', 'Per match')], rows) +
    '<p class="small mut">' + t('«أهداف له/عليه» تعني النقاط المسجلة في الرياضة نفسها (أهداف أو نقاط أو أشواط)، مش أهداف كرة قدم.',
      '“For/against” means the scoring unit of that sport (goals, points or sets), not soccer goals.') + '</p></div>';

  /* Peer countries across sports */
  var peers = ['Egypt', 'Saudi Arabia', 'Morocco', 'Türkiye', 'South Africa', 'Algeria', 'Tunisia'];
  var pRows = [];
  peers.forEach(function (nm) {
    var cells = [], any = false;
    SP.forEach(function (s, i) {
      var ti = teamByName(i, nm);
      if (ti < 0) { cells.push('<span class="mut">—</span>'); return; }
      var r = teamRecord(i, ti);
      any = true;
      cells.push('<span title="' + esc(s.en) + '">' + r.p + ' / ' + r.w + '</span>');
    });
    if (any) pRows.push([esc(nm)].concat(cells));
  });
  h += '<div class="card"><h3>' + t('مصر وجيرانها عبر الرياضات', 'Egypt and its neighbours across sports') + '</h3>' +
    table([t('الدولة', 'Country')].concat(SP.map(function (s) { return '<span class="nowrap">' + esc(t(s.ar, s.en)) + '</span>'; })), pRows) +
    cap(t('كل خلية: «مباريات / انتصارات» في تلك الرياضة. الشرطة تعني أن الدولة لا تظهر في تلك الرياضة في هذه البيانات.',
      'Each cell is “matches / wins” in that sport. A dash means the country does not appear in that sport in this dataset.')) +
    '<p class="small">' + t('الأردن لا يظهر في أي رياضة من الاثني عشر في هذه البيانات، وده مذكور صريحاً في شاشة المصادر. تركيا تظهر في كرة القدم واللاكروس فقط.',
      'Jordan does not appear in any of the twelve sports in this dataset, and the sources screen says so plainly. Türkiye appears only in soccer and lacrosse.') + '</p>' +
    ex({ w: T('جدول واحد بيوضح في أي رياضة تظهر كل دولة من دول المنطقة، وكم لعبت وكم كسبت.',
      'One table showing which sports each country in the region appears in, how much it played and how much it won.'),
      a: T('زي ما تقارن شهادات طلبة من مدارس مختلفة: كل مادة لوحدها، من غير ما تجمع الدرجات.',
        'Like comparing pupils from different schools: each subject on its own, without adding the marks together.'),
      s: T('أسماء الدول بعد التصحيح (Turkey ← Türkiye، USA ← United States).',
        'Country names after correction (Turkey → Türkiye, USA → United States).'),
      y: T('الجمع بين رياضات مختلفة في رقم واحد مضلل لأن كل رياضة ليها وحدة تسجيل مختلفة، فالجمع هنا لعدد المباريات والانتصارات فقط وكل رياضة في عمود.',
        'Adding different sports into one number misleads because each sport has its own scoring unit, so the table only counts matches and wins, one sport per column.') }) + '</div>';
  return h;
}

/* ==========================================================================
   Simulation screen
   ========================================================================== */
function poissonPmf(k, lam) {
  var f = 1;
  for (var i = 2; i <= k; i++) f *= i;
  return Math.exp(-lam) * Math.pow(lam, k) / f;
}
/* Best-of-n series: first to ceil(n/2) wins. Draws are not possible in a series
   (each game has a decided winner in this model). */
function seriesProb(p, n) {
  var need = Math.ceil(n / 2), q = 1 - p, s = 0;
  for (var k = 0; k < need; k++) {
    var c = 1;
    for (var i = 1; i <= k; i++) c = c * (need - 1 + i) / i;
    s += c * Math.pow(p, need) * Math.pow(q, k);
  }
  return s;
}
function solveP(target, n) {
  var lo = 0.0001, hi = 0.9999;
  for (var i = 0; i < 80; i++) {
    var mid = (lo + hi) / 2;
    if (seriesProb(mid, n) < target) lo = mid; else hi = mid;
  }
  return (lo + hi) / 2;
}
/* Deterministic pseudo-random generator so the Monte-Carlo check repeats exactly. */
function lcg(seed) {
  var s = seed >>> 0;
  return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
function monteCarlo(p, n, runs) {
  var rnd = lcg(20261226), need = Math.ceil(n / 2), won = 0;
  for (var r = 0; r < runs; r++) {
    var a = 0, b = 0;
    while (a < need && b < need) { if (rnd() < p) a++; else b++; }
    if (a === need) won++;
  }
  return won / runs;
}

function viewSimulate() {
  var si = SPT[state.sim.sport], a = state.sim.a, b = state.sim.b, n = state.sim.series, prior = state.sim.prior;
  var teams = teamsInSport(si).slice().sort(function (x, y) { return teamRecord(si, y).p - teamRecord(si, x).p; });
  if (a < 0 || teams.indexOf(a) < 0) a = teams[0];
  if (b < 0 || teams.indexOf(b) < 0 || b === a) b = teams[1];
  state.sim.a = a; state.sim.b = b;

  var hh = head2head(si, a, b);
  var ra = teamRecord(si, a), rb = teamRecord(si, b);
  /* Measured head-to-head probability, draws removed, Laplace-smoothed. */
  var decided = hh.aw + hh.bw;
  var pMeasured = decided ? hh.aw / decided : null;
  var pProj = (hh.aw + prior) / (decided + 2 * prior);
  var sp = seriesProb(pProj, n), mc = monteCarlo(pProj, n, 20000);
  var need = Math.ceil(n / 2), p95 = solveP(0.95, n);

  /* Independent-Poisson goal model, only where the sport has scores. */
  var hasSc = BYSPORT[si].some(hasScore);
  var lamA = ra.p ? ra.gf / ra.p : null, lamB = rb.p ? rb.gf / rb.p : null;
  var pA = 0, pD = 0, pB = 0, K = 22;
  if (hasSc && lamA && lamB) {
    for (var i = 0; i <= K; i++) {
      for (var j = 0; j <= K; j++) {
        var pr = poissonPmf(i, lamA) * poissonPmf(j, lamB);
        if (i > j) pA += pr; else if (i === j) pD += pr; else pB += pr;
      }
    }
  }

  var h = '<h1>' + t('المحاكاة', 'Simulation') + '</h1>' +
    '<p class="mut">' + t('كل رقم مقاس من المباريات منفصل عن كل رقم محسوب. المعادلة مكتوبة بأرقامها الحقيقية في كل خطوة.',
      'Every measured number is kept separate from every computed one, and each formula is printed with its real numbers.') + '</p>';

  h += '<div class="card"><div class="controls">' +
    '<div class="fld"><label for="simSport">' + t('الرياضة', 'Sport') + '</label><select id="simSport">' +
    SP.map(function (s, i) { return '<option value="' + s.id + '"' + (i === si ? ' selected' : '') + '>' + esc(t(s.ar, s.en)) + '</option>'; }).join('') +
    '</select></div>' +
    '<div class="fld"><label for="simA">' + t('الفريق الأول', 'Team A') + '</label><select id="simA">' +
    teams.map(function (ti) { return '<option value="' + ti + '"' + (ti === a ? ' selected' : '') + '>' + esc(TEAMS[ti]) + '</option>'; }).join('') + '</select></div>' +
    '<div class="fld"><label for="simB">' + t('الفريق الثاني', 'Team B') + '</label><select id="simB">' +
    teams.map(function (ti) { return '<option value="' + ti + '"' + (ti === b ? ' selected' : '') + '>' + esc(TEAMS[ti]) + '</option>'; }).join('') + '</select></div>' +
    '<div class="fld"><label for="simN">' + t('صيغة السلسلة', 'Series format') + '</label><select id="simN">' +
    [1, 3, 5, 7].map(function (v) { return '<option value="' + v + '"' + (v === n ? ' selected' : '') + '>' +
      (v === 1 ? t('مباراة واحدة', 'Single match') : t('الأفضل من ' + v, 'Best of ' + v)) + '</option>'; }).join('') + '</select></div>' +
    '<div class="fld"><label for="simPrior">' + t('المُقدَّم (التنعيم)', 'Prior (smoothing)') + '</label><select id="simPrior">' +
    [0.5, 1, 2].map(function (v) { return '<option value="' + v + '"' + (v === prior ? ' selected ' : '') + '>' + v + '</option>'; }).join('') + '</select></div>' +
    '</div>' +
    '<h3>' + t('1) المقاس من المباريات', '1) Measured from the matches') + '</h3>' +
    fig([
      F(t('مواجهات مباشرة', 'Head-to-head matches'), hh.p, t('مباراة', 'matches'), prov(si, hh.yrs)),
      F(t('فوز ' + TEAMS[a], 'Wins for ' + TEAMS[a]), hh.aw, t('مباراة', 'matches'), prov(si, hh.yrs)),
      F(t('تعادل', 'Drawn'), hh.d, t('مباراة', 'matches'), prov(si, hh.yrs)),
      F(t('فوز ' + TEAMS[b], 'Wins for ' + TEAMS[b]), hh.bw, t('مباراة', 'matches'), prov(si, hh.yrs)),
      F(t('نسبة فوز ' + TEAMS[a] + ' في المواجهات المحسومة', 'Win share of ' + TEAMS[a] + ' in decided meetings'),
        pMeasured == null ? '—' : pct(pMeasured), t('مقاس', 'measured'), prov(si, hh.yrs))
    ]) +
    cap(t('العمود الأخير هو المصدر: اسم الملف والسنوات. لو المواجهات صفر، النسبة تبقى شرطة لا صفراً.',
      'The last line of each figure is its source: file and years. With zero meetings the share is a dash, not a zero.')) +
    ex({ w: T('بيعد المباريات اللي لعبها الفريقان ضد بعض، مين كسب كام.', 'It counts the matches the two teams played against each other and who won how many.'),
      a: T('زي ما تراجع تاريخ مباريات فريقين قبل ما تتوقع نتيجة ماتش جديد بينهم.',
        'Like reviewing two teams’ past meetings before predicting a new one.'),
      s: T('صفوف ملف الرياضة اللي فيها الفريقان هما الفريق الأول والثاني.', 'Rows of the sport file where these two teams are team 1 and team 2.'),
      y: T('المواجهة المباشرة أقرب دليل متاح هنا، لكنها عينة صغيرة في العادة وده اللي التنعيم بيعالجه.',
        'Head-to-head is the closest evidence available here, but it is usually a small sample, which the smoothing handles.') }) + '</div>';

  h += '<div class="card"><h3>' + t('2) الإسقاط: احتمال الفوز في المباراة وفي السلسلة', '2) Projected: chance of winning a match and a series') + '</h3>' +
    fig([
      F(t('احتمال فوز ' + TEAMS[a] + ' في مباراة (بعد التنعيم)', 'Chance ' + TEAMS[a] + ' wins one match (smoothed)'), pct(pProj), t('محسوب', 'computed'), 'formula below'),
      F(t('احتمال الفوز بالسلسلة (' + (n === 1 ? t('مباراة واحدة', 'single match') : t('الأفضل من ' + n, 'best of ' + n)) + ')', 'Chance of winning the series'),
        pct(sp), t('محسوب', 'computed'), 'closed form'),
      F(t('تحقق بمحاكاة 20,000 سلسلة', 'Check: 20,000 simulated series'), pct(mc), t('محاكاة', 'simulated'), 'seed 20261226'),
      F(t('الفرق بين الحساب والمحاكاة', 'Difference between the two'), fmt(Math.abs(mc - sp) * 100, 2) + ' ' + t('نقطة مئوية', 'points'), t('تحقق', 'check'), '')
    ]) +
    formula('p = (wins_A + prior) / (wins_A + wins_B + 2*prior)\n  = (' + hh.aw + ' + ' + prior + ') / (' + hh.aw + ' + ' + hh.bw + ' + ' + (2 * prior) + ') = ' + pProj.toFixed(4) +
      '\n\nP(series, best of ' + n + ') = Σ(k=0..' + (need - 1) + ') C(' + (need - 1) + '+k, k) · p^' + need + ' · (1-p)^k\n  = ' + sp.toFixed(4) + ' with p = ' + pProj.toFixed(4)) +
    assume(t('كل مباراة في السلسلة مستقلة ولها نفس الاحتمال، ولا يوجد تعادل في مباراة السلسلة (في الواقع يوجد تعادل في كرة القدم والهوكي، والتحليل 46 يعالج ذلك بنموذج بواسون).',
      'Each match in the series is independent with the same probability, and no match in the series ends level (in reality soccer and hockey can, and analysis 46 handles that with a Poisson model).')) +
    concl(t('لو الفريقان تقابلا ' + hh.p + ' مرة وفاز ' + TEAMS[a] + ' في ' + hh.aw + ' منها، فالتقدير المنعّم يضع فرصته في مباراة واحدة عند ' + pct(pProj) +
      '، وفي سلسلة ' + (n === 1 ? 'من مباراة واحدة' : 'الأفضل من ' + n) + ' عند ' + pct(sp) + '. ده إسقاط حسابي من تاريخ المواجهات، مش تنبؤ بمباراة قادمة.',
      'With ' + hh.p + ' past meetings and ' + hh.aw + ' wins for ' + TEAMS[a] + ', the smoothed estimate puts one match at ' + pct(pProj) +
      ' and the ' + (n === 1 ? 'single match' : 'best-of-' + n + ' series') + ' at ' + pct(sp) + '. That is arithmetic on past meetings, not a forecast of a future match.')) +
    ex({ w: T('بيحوّل عدد الانتصارات القديمة إلى احتمال، وبعدين يحسب احتمال الفوز بسلسلة من عدة مباريات.',
      'It turns the old win counts into a probability, then computes the chance of winning a series of several matches.'),
      a: T('زي ما تحسب احتمال إن حد يفوز في ماتش واحد من تاريخه، وبعدين احتمال إنه يكسب بطولة من 3 ماتشات.',
        'Like working out someone’s chance in one game from their record, then their chance of taking a three-game tie.'),
      s: T('الأرقام المقاسة من الملف، والمعادلة مكتوبة فوق بأرقامها. المحاكاة تستخدم مولّد أرقام ثابت البذرة في نفس النتيجة كل مرة.',
        'Measured numbers come from the file; the formula is printed above with its numbers. The simulation uses a fixed-seed generator so it repeats exactly.'),
      y: T('عشان تفرّق بين رقم مقاس ورقم محسوب: الأول من البيانات، والتاني نتيجة معادلة مكتوبة تقدر تراجعها.',
        'So you can tell a measured number from a computed one: the first comes from the data, the second from a formula you can check.') }) + '</div>';

  if (hasSc && lamA && lamB) {
    h += '<div class="card"><h3>' + t('3) نموذج بواسون: النقاط المتوقعة والتوزيع', '3) Poisson model: expected scoring and the distribution') + '</h3>' +
      fig([
        F(t('نقاط ' + TEAMS[a] + ' المسجلة في المباراة', 'Points scored per match by ' + TEAMS[a]), fmt(lamA, 2), t('مقاس', 'measured'), prov(si, Object.keys(ra.yrs).map(Number))),
        F(t('نقاط ' + TEAMS[b] + ' المسجلة في المباراة', 'Points scored per match by ' + TEAMS[b]), fmt(lamB, 2), t('مقاس', 'measured'), prov(si, Object.keys(rb.yrs).map(Number))),
        F(t('فوز ' + TEAMS[a], 'Win for ' + TEAMS[a]), pct(pA), t('محسوب', 'computed'), 'Poisson'),
        F(t('تعادل', 'Draw'), pct(pD), t('محسوب', 'computed'), 'Poisson'),
        F(t('فوز ' + TEAMS[b], 'Win for ' + TEAMS[b]), pct(pB), t('محسوب', 'computed'), 'Poisson')
      ]) +
      formula('λ_A = points scored by ' + TEAMS[a] + ' / matches = ' + ra.gf + ' / ' + ra.p + ' = ' + lamA.toFixed(3) +
        '\nλ_B = ' + rb.gf + ' / ' + rb.p + ' = ' + lamB.toFixed(3) +
        '\nP(i, j) = e^-λ_A λ_A^i / i!  ×  e^-λ_B λ_B^j / j!' +
        '\nP(A wins) = Σ_{i>j} P(i, j) = ' + pA.toFixed(4) + '   (summed over i, j = 0..' + K + ')') +
      assume(t('النقاط المسجلة لكل فريق تتبع توزيع بواسون مستقل، بمتوسط ثابت عبر كل النسخ. ده تقريب: النقاط في رياضة واحدة ليها تباين أكبر من بواسون عادة، والموديل مش عارف قوة الخصم.',
        'Each team’s score follows an independent Poisson distribution with a mean held constant across all editions. This is an approximation: real scores in one sport usually vary more than Poisson allows, and the model does not know the opponent’s strength.')) +
      concl(t('النموذج بيقول إن فرصة فوز ' + TEAMS[a] + ' على ' + TEAMS[b] + ' في مباراة واحدة حوالي ' + pct(pA) + '، والتعادل ' + pct(pD) +
        '. الرقم مبني على متوسطات تسجيل الفريقين فقط، مش على مواجهاتهم المباشرة، فاختلافه عن رقم الجزء 2 مفيد في حد ذاته.',
        'The model puts ' + TEAMS[a] + ' at about ' + pct(pA) + ' to beat ' + TEAMS[b] + ' in one match, with ' + pct(pD) +
        ' for a draw. It rests on each team’s scoring averages only, not on their head-to-head record, so a gap from the part 2 figure is informative in itself.')) +
      ex({ w: T('بيوزع احتمالات على كل نتيجة ممكنة (0-0، 1-0، 0-1، …) من متوسط تسجيل كل فريق.',
        'It spreads probability over every possible score (0-0, 1-0, 0-1, …) from each team’s scoring average.'),
        a: T('زي ما تحسب احتمال إن حد يجيب 3 أهداف في ماتش من معدله التاريخي، وتكررها للفريق التاني، وتشوف كل التركيبات.',
          'Like computing the chance someone scores three from their historical rate, doing the same for the other side, and looking at every combination.'),
        s: T('متوسط التسجيل محسوب من مباريات كل فريق في نفس الملف، ومكتوب فوق بأرقامه.',
          'The scoring averages are computed from each team’s matches in the same file and printed above with their numbers.'),
        y: T('نموذج تاني بيحسب نفس السؤال من زاوية مختلفة، وده بيبين إذا كانت النتيجة حساسة لطريقة الحساب.',
          'A second model answers the same question from a different angle, which shows whether the answer depends on the method.') }) + '</div>';
  } else {
    h += '<div class="card">' + note(t('نموذج بواسون غير متاح في ' + SP[si].ar + ': هذا الملف لا يحتوي نتائج رقمية للمباريات.',
      'The Poisson model is not available for ' + SP[si].en + ': this file carries no numeric match scores.')) + '</div>';
  }

  h += '<div class="card"><h3>' + t('4) بالعكس: إيه احتمال المباراة المطلوب للوصول إلى 95%؟', '4) In reverse: what per-match chance reaches 95%?') + '</h3>' +
    fig([
      F(t('المطلوب في المباراة الواحدة', 'Needed in one match'), pct(p95), t('محسوب', 'computed'), 'bisection on the series formula'),
      F(t('المقاس حالياً', 'Currently measured'), pct(pProj), t('محسوب من البيانات', 'computed from the data'), ''),
      F(t('الفجوة', 'Gap'), fmt(Math.abs(p95 - pProj) * 100, 1) + ' ' + t('نقطة مئوية', 'points'), t('محسوب', 'computed'), '')
    ]) +
    formula('find p such that  Σ(k=0..' + (need - 1) + ') C(' + (need - 1) + '+k, k) p^' + need + ' (1-p)^k = 0.95\n  p* = ' + p95.toFixed(4) + '  (best of ' + n + ')') +
    assume(t('نفس افتراض الاستقلال وثبات الاحتمال المستخدم في الجزء 2.', 'The same independence and constant-probability assumptions used in part 2.')) +
    concl(t('للوصول إلى 95% في ' + (n === 1 ? 'مباراة واحدة' : 'سلسلة الأفضل من ' + n) + '، لازم احتمال المباراة الواحدة يكون ' + pct(p95) +
      ' على الأقل. الرقم الحالي ' + pct(pProj) + '، والفجوة ' + fmt(Math.abs(p95 - pProj) * 100, 1) + ' نقطة مئوية.',
      'Reaching 95% in a ' + (n === 1 ? 'single match' : 'best-of-' + n + ' series') + ' needs a per-match chance of at least ' + pct(p95) +
      '. The current figure is ' + pct(pProj) + ', a gap of ' + fmt(Math.abs(p95 - pProj) * 100, 1) + ' points.')) +
    ex({ w: T('بيقيس إيه: الاحتمال المطلوب في المباراة الواحدة عشان سلسلة كاملة توصل لاحتمال 95%.',
      'What it measures: the per-match chance needed for a whole series to reach 95%.'),
      a: T('زي ما تسأل: كام محتاج تفوز في كل ماتش عشان تكسب البطولة بثقة 95%؟',
        'Like asking how often you must win each game for a 95% chance of taking the title.'),
      s: T('الحل عددي (تنصيف) على نفس معادلة السلسلة، مش رقم منقول من مكان تاني.',
        'The answer is solved numerically (bisection) on the same series formula, not copied from anywhere.'),
      y: T('بيحوّل الطموح لرقم: لو الفريق بعيد عن 95%، بتبان المسافة بالأرقام مش بالكلام.',
        'It turns ambition into a number: when a team is far from 95%, the distance shows in numbers rather than words.') }) + '</div>';

  /* ---------- 5) a four-team round robin ---------- */
  var quad = teamsInSport(si).filter(function (ti) { return teamRecord(si, ti).p >= 10; })
    .map(function (ti) {
      var r = teamRecord(si, ti);
      return { ti: ti, p: r.p, w: r.w, l: r.l, sh: r.p ? r.w / r.p : 0, s: r.l ? r.w / r.l : r.w };
    })
    .sort(function (x, y) { return y.sh - x.sh; }).slice(0, 4);
  var qProb = [], qTop = [0, 0, 0, 0], qRuns = 20000;
  for (var qi = 0; qi < quad.length; qi++) {
    qProb.push([]);
    for (var qj = 0; qj < quad.length; qj++) qProb[qi].push(qi === qj ? null : quad[qi].s / (quad[qi].s + quad[qj].s));
  }
  var qr = lcg(20261226);
  for (var run = 0; run < qRuns; run++) {
    var qw = [0, 0, 0, 0];
    for (var qa = 0; qa < quad.length; qa++) {
      for (var qb = qa + 1; qb < quad.length; qb++) { if (qr() < qProb[qa][qb]) qw[qa]++; else qw[qb]++; }
    }
    var qmax = Math.max.apply(null, qw), lead = [];
    for (var qk = 0; qk < quad.length; qk++) if (qw[qk] === qmax) lead.push(qk);
    lead.forEach(function (k) { qTop[k] += 1 / lead.length; });
  }
  /* reverse: the per-match chance the weakest of the four needs to top the group half the time */
  function quadTopShare(idx, pUniform) {
    var rnd = lcg(777), wins = 0, runs = 2000;
    for (var r2 = 0; r2 < runs; r2++) {
      var w2 = [0, 0, 0, 0];
      for (var a2 = 0; a2 < 4; a2++) {
        for (var b2 = a2 + 1; b2 < 4; b2++) {
          var pr;
          if (a2 === idx) pr = pUniform;
          else if (b2 === idx) pr = 1 - pUniform;
          else pr = qProb[a2][b2];
          if (rnd() < pr) w2[a2]++; else w2[b2]++;
        }
      }
      var m2 = Math.max.apply(null, w2), tie = 0;
      for (var k2 = 0; k2 < 4; k2++) if (w2[k2] === m2) tie++;
      if (w2[idx] === m2) wins += 1 / tie;
    }
    return wins / runs;
  }
  var weakIdx = 0;
  for (var wi = 1; wi < quad.length; wi++) if (quad[wi].sh < quad[weakIdx].sh) weakIdx = wi;
  var lo2 = 0.01, hi2 = 0.99, reachTarget = 0.25;
  for (var it = 0; it < 18; it++) {
    var mid2 = (lo2 + hi2) / 2;
    if (quadTopShare(weakIdx, mid2) < reachTarget) lo2 = mid2; else hi2 = mid2;
  }
  var needP = (lo2 + hi2) / 2;
  var reachable = quadTopShare(weakIdx, 0.99) >= reachTarget;

  h += '<div class="card"><h3>' + t('5) بطولة مصغّرة: أربعة فرق، ست مباريات', '5) A mini-tournament: four teams, six matches') + '</h3>' +
    fig(quad.map(function (q, k) {
      return F(TEAMS[q.ti], pct(qTop[k] / qRuns), t('احتمال التصدر', 'chance of topping'), pct(q.sh) + ' ' + t('نسبة فوز مقاسة', 'measured win share'));
    }).concat([
      F(t('المحاكاة', 'Simulation'), fmt(qRuns), t('بطولة', 'tournaments'), 'seed 20261226'),
      F(t('المقاس', 'Measured'), t('نسبة فوز كل فريق', 'each team’s win share'), t('', ''), prov(si, editionYears(si)))
    ])) +
    formula('P(i beats j) = s_i / (s_i + s_j),  s = wins / losses' +
      quad.map(function (q, k) { return '\ns_' + (k + 1) + ' (' + TEAMS[q.ti] + ') = ' + q.w + ' / ' + q.l + ' = ' + q.s.toFixed(3); }).join('') +
      '\nchance of topping = share of ' + fmt(qRuns) + ' runs with the most wins (ties split equally)') +
    assume(t('أقوى أربعة فرق في الرياضة المختارة هم المتنافسون، والمواجهات مستقلة، والتعادل في الصدارة يُقسم بالتساوي.',
      'The four strongest teams of the chosen sport are the field, matches are independent, and a tie at the top is split equally.')) +
    concl(t('الفريق الأقوى بنسبة الفوز بيطلع الأول في ' + pct(qTop[0] / qRuns) + ' من المحاكاات، والفريق الأضعف في ' + pct(qTop[weakIdx] / qRuns) +
      '. الصيغة القصيرة بتدي الأضعف فرصة أكبر مما تدي له نسبة فوزه.',
      'The strongest side by win share tops the group in ' + pct(qTop[0] / qRuns) + ' of runs and the weakest in ' + pct(qTop[weakIdx] / qRuns) +
      '. A short format gives the weakest a better chance than its win share suggests.')) +
    ex({ w: T('بيلعب مجموعة من أربعة فرق 20,000 مرة ويعد مين بيطلع الأول.',
        'It plays a four-team group 20,000 times and counts who tops it.'),
      a: T('زي ما تلعب مجموعة كأس صغيرة آلاف المرات وتشوف مين بيطلع الأول أكتر.',
        'Like playing a small cup group thousands of times to see who tops it most often.'),
      s: T('نسب الفوز المقاسة من ملف الرياضة، والاحتمالات من برادلي-تيري، والمحاكاة بمولّد ثابت البذرة.',
        'Win shares measured from the sport file, probabilities from Bradley-Terry, and a fixed-seed simulation.'),
      y: T('الفرق بين نسبة الفوز واحتمال التصدر هو أثر الصيغة، وده اللي بيخلي البطولات القصيرة أقل قابلية للتوقع.',
        'The gap between win share and topping chance is the effect of the format, which is what makes short tournaments less predictable.') }) +
    '<h4>' + t('بالعكس: إيه الاحتمال المطلوب لأضعف فريق عشان يتصدر بنفس نصيب الفريق المتساوي (25%)؟', 'In reverse: what per-match chance lifts the weakest team to the 25% an even four-team field gives each?') + '</h4>' +
    fig([
      F(t('أضعف فريق', 'Weakest team'), esc(TEAMS[quad[weakIdx].ti]), pct(quad[weakIdx].sh) + ' ' + t('نسبة فوز', 'win share'), ''),
      F(t('الاحتمال المطلوب لكل مباراة', 'Per-match chance needed'), reachable ? pct(needP) : t('غير قابل للوصول', 'not reachable'), t('محسوب', 'computed'), 'bisection on the simulation'),
      F(t('أعلى ما يمكن الوصول إليه', 'Best it can reach'), pct(quadTopShare(weakIdx, 0.99)), t('حتى بـ99% لكل مباراة', 'even at 99% per match'), ''),
      F(t('المقاس له ضد الفرق الأخرى', 'Its measured chance against the field'), pct(qProb[weakIdx].reduce(function (x, y) { return y == null ? x : x + y; }, 0) / 3), t('متوسط', 'average'), '')
    ]) +
    formula('find p such that P(top of four | p in its three matches, others at measured strength) = 0.25\n  p* = ' + needP.toFixed(4) + '  (bisection, 18 steps, 2,000 runs per step)') +
    assume(t('نفس افتراضات الجزء الأول: استقلال المباريات وثبات القوة، والتعديل على مباريات الفريق الأضعف فقط. الهدف 25% هو نصيب الفريق في مجموعة متكافئة.',
      'The same assumptions as the first part: independent matches and constant strength, with only the weakest team’s matches changed. The 25% target is the share an even field gives each side.')) +
    concl(t(reachable ? 'أضعف فريق محتاج احتمال ' + pct(needP) + ' في كل مباراة ضد الفرق الثلاثة ليصل إلى 25%، مقابل ' + pct(qProb[weakIdx].reduce(function (x, y) { return y == null ? x : x + y; }, 0) / 3) + ' مقاسة ضد نفس الفرق. الفرق بيبين إن التصدر في مجموعة قوية يحتاج تحسناً كبيراً لا طفيفاً.'
      : 'أضعف فريق لا يصل إلى 25% حتى لو كسب كل مبارياته باحتمال 99%، لأن أحد الفرق الأخرى يكسب مبارياته كلها أيضاً فيبقى التعادل في الصدارة. أعلى ما يصل إليه ' + pct(quadTopShare(weakIdx, 0.99)) + '.',
      reachable ? 'The weakest team needs a ' + pct(needP) + ' chance in every match against the other three to reach 25%, against a measured ' + pct(qProb[weakIdx].reduce(function (x, y) { return y == null ? x : x + y; }, 0) / 3) + ' against the same three. The gap shows topping a strong group needs a large improvement rather than a small one.'
      : 'The weakest team cannot reach 25% even by winning each match with 99% probability, because another side also wins all its matches and the top stays shared. Its ceiling is ' + pct(quadTopShare(weakIdx, 0.99)) + '.')) + '</div>';

  /* ---------- 6) most likely scorelines, measured against projected ---------- */
  if (hasSc && lamA && lamB) {
    var pairs = [];
    for (var si2 = 0; si2 <= 45; si2++) {
      for (var sj2 = 0; sj2 <= 45; sj2++) pairs.push({ i: si2, j: sj2, p: poissonPmf(si2, lamA) * poissonPmf(sj2, lamB) });
    }
    pairs.sort(function (x, y) { return y.p - x.p; });
    var topPairs = pairs.slice(0, 6);
    var observed = {};
    scored(si).forEach(function (m) { var k = Math.min(m[4], m[5]) + '-' + Math.max(m[4], m[5]); observed[k] = (observed[k] || 0) + 1; });
    var scN = scored(si).length;
    /* reverse: the total-score line that the model puts at 50% */
    var cum = 0, medLine = null;
    for (var tot = 0; tot <= 200 && medLine === null; tot++) {
      var pr = 0;
      for (var ii = 0; ii <= tot; ii++) pr += poissonPmf(ii, lamA) * poissonPmf(tot - ii, lamB);
      cum += pr;
      if (cum >= 0.5) medLine = tot;
    }
    var measMedian = median(totalsOf(si));
    h += '<div class="card"><h3>' + t('6) أكثر النتائج احتمالاً، مقابل ما ظهر فعلاً', '6) The likeliest scorelines against what actually happened') + '</h3>' +
      fig([
        F(t('أكثر نتيجة احتمالاً', 'Most likely scoreline'), topPairs[0].i + '-' + topPairs[0].j, pct(topPairs[0].p, 2) + ' ' + t('محسوب', 'projected'), ''),
        F(t('ظهورها في البيانات', 'Its frequency in the data'), fmt(observed[Math.min(topPairs[0].i, topPairs[0].j) + '-' + Math.max(topPairs[0].i, topPairs[0].j)] || 0, 0), t('من ' + fmt(scN) + ' مباراة', 'of ' + fmt(scN) + ' matches'), 'measured'),
        F(t('الخط الوسيط للمجموع (محسوب)', 'Projected median total'), medLine == null ? '—' : medLine, t('نقطة', 'points'), 'cumulative Poisson'),
        F(t('وسيط المجموع المقاس', 'Measured median total'), fmt(measMedian, 1), t('نقطة', 'points'), prov(si, editionYears(si)))
      ]) +
      table([t('النتيجة', 'Scoreline'), t('محسوب', 'Projected'), t('مقاس', 'Measured')], topPairs.map(function (q) {
        var k = Math.min(q.i, q.j) + '-' + Math.max(q.i, q.j);
        return [k, pct(q.p, 2), pct(share(observed[k] || 0, scN), 2)];
      })) +
      formula('P(i, j) = e^−λ_A λ_A^i / i! × e^−λ_B λ_B^j / j!\nλ_A = ' + lamA.toFixed(3) + ', λ_B = ' + lamB.toFixed(3) +
        '\nprojected median total = smallest T with P(total ≤ T) ≥ 0.5 = ' + medLine) +
      assume(t('بواسون مستقل بمتوسط ثابت لكل فريق، ولا يعرف قوة الخصم ولا النسخة. التكرار المقاس يشمل كل مباريات الرياضة لا هذه المواجهة.',
        'Independent Poisson with a constant mean per team, blind to the opponent and the edition. The measured frequency covers every match in the sport, not this pairing.')) +
      concl(t('النموذج بيضع ' + pct(topPairs[0].p, 2) + ' على النتيجة ' + topPairs[0].i + '-' + topPairs[0].j + '، والبيانات بتظهرها في ' +
        pct(share(observed[Math.min(topPairs[0].i, topPairs[0].j) + '-' + Math.max(topPairs[0].i, topPairs[0].j)] || 0, scN), 2) +
        ' من مباريات الرياضة. الوسيط المحسوب للمجموع ' + (medLine == null ? '—' : medLine) + ' مقابل ' + fmt(measMedian, 1) + ' مقاس.',
        'The model gives ' + pct(topPairs[0].p, 2) + ' to the scoreline ' + topPairs[0].i + '-' + topPairs[0].j + ', and the data shows it in ' +
        pct(share(observed[Math.min(topPairs[0].i, topPairs[0].j) + '-' + Math.max(topPairs[0].i, topPairs[0].j)] || 0, scN), 2) +
        ' of the sport’s matches. The projected median total is ' + (medLine == null ? '—' : medLine) + ' against a measured ' + fmt(measMedian, 1) + '.')) +
      ex({ w: T('بيقارن احتمال كل نتيجة من النموذج بتكرارها الفعلي في البيانات.',
          'It compares each scoreline’s modelled probability with its actual frequency in the data.'),
        a: T('زي ما تتوقع نتيجة من معدل الأهداف، وتشوف بعدين كم مرة ظهرت فعلاً.',
          'Like predicting a score from scoring rates, then checking how often it really appeared.'),
        s: T('متوسطا تسجيل الفريقين للنموذج، وتكرار النتيجة في كل مباريات الرياضة للقياس.',
          'The two scoring averages feed the model, and the scoreline’s frequency across the sport is the measurement.'),
        y: T('مقارنة المحسوب بالمقاس هي أسرع طريقة لمعرفة إذا كان النموذج مناسباً للرياضة.',
          'Comparing projected with measured is the quickest way to see whether the model suits the sport.') }) + '</div>';
  }

  /* ---------- 7) reverse: wins needed to reach a target win share ---------- */
  var targets = [0.5, 0.6, 0.75];
  var shareNow = ra.p ? ra.w / ra.p : 0;
  var tRows = targets.map(function (tg) {
    var need2 = Math.max(0, Math.ceil((tg * ra.p - ra.w) / (1 - tg)));
    return [pct(tg), fmt(need2), fmt(ra.p + need2), shareNow >= tg ? t('فوقه بالفعل', 'already above') : ''];
  });
  h += '<div class="card"><h3>' + t('7) بالعكس: كام انتصاراً متتالياً للوصول إلى نسبة مستهدفة؟', '7) In reverse: how many wins in a row reach a target share?') + '</h3>' +
    fig([
      F(t('سجل ' + TEAMS[a], 'Record of ' + TEAMS[a]), ra.w + ' / ' + ra.p, t('فوز / مباريات', 'wins / matches'), prov(si, Object.keys(ra.yrs).map(Number))),
      F(t('نسبته الآن', 'Its share now'), pct(ra.w / ra.p), t('مقاس', 'measured'), ''),
      F(t('للوصول إلى 50%', 'To reach 50%'), fmt(Math.max(0, Math.ceil((0.5 * ra.p - ra.w) / 0.5))), t('انتصار متتالٍ', 'wins in a row'), shareNow >= 0.5 ? t('فوقه بالفعل', 'already above') : ''),
      F(t('للوصول إلى 75%', 'To reach 75%'), fmt(Math.max(0, Math.ceil((0.75 * ra.p - ra.w) / 0.25))), t('انتصار متتالٍ', 'wins in a row'), shareNow >= 0.75 ? t('فوقه بالفعل', 'already above') : '')
    ]) +
    table([t('النسبة المستهدفة', 'Target share'), t('انتصارات متتالية', 'Wins in a row'), t('إجمالي المباريات', 'Total matches'), t('ملاحظة', 'Note')], tRows) +
    formula('target = (w + n) / (p + n)\nn = (target · p − w) / (1 − target), rounded up and floored at zero\nwith w = ' + ra.w + ', p = ' + ra.p) +
    assume(t('كل مباراة قادمة تُفوز، وهو أفضل سيناريو ممكن، والمباريات القادمة تُضاف لنفس السجل. لو الفريق فوق النسبة المستهدفة أصلاً، المطلوب صفر.',
      'Every coming match is won, the best possible case, and the new matches extend the same record. If the team already sits above a target, zero wins are needed.')) +
    concl(t('رفع نسبة ' + TEAMS[a] + ' إلى 50% يحتاج ' + fmt(Math.max(0, Math.ceil((0.5 * ra.p - ra.w) / 0.5))) + ' انتصاراً متتالياً، وإلى 75% يحتاج ' +
      fmt(Math.max(0, Math.ceil((0.75 * ra.p - ra.w) / 0.25))) + '. المعدل التاريخي بيتحرك ببطء، وده حد طبيعي لأي سجل طويل.',
      'Lifting ' + TEAMS[a] + ' to 50% takes ' + fmt(Math.max(0, Math.ceil((0.5 * ra.p - ra.w) / 0.5))) + ' wins in a row, and to 75% it takes ' +
      fmt(Math.max(0, Math.ceil((0.75 * ra.p - ra.w) / 0.25))) + '. A historical rate moves slowly, which is a natural limit of any long record.')) +
    ex({ w: T('بيحل معادلة النسبة بالعكس: كام انتصار متتالي يوصل لنسبة معينة.',
        'It solves the share equation backwards: how many wins in a row reach a given share.'),
      a: T('زي ما تسأل: كام ماتش كسبان ورا بعض عشان المعدل يوصل لـ75%؟',
        'Like asking how many wins in a row lift an average to 75%.'),
      s: T('سجل الفريق المختار من الملف، والمعادلة مكتوبة بأرقامها.',
        'The chosen team’s record from the file, with the formula printed in its numbers.'),
      y: T('الرقم بيوضح إن تحسين المعدل مش بيتحقق بمباراة أو اثنتين، وده يهم أي تقييم للفرق على المدى القصير.',
        'The figure shows a rate does not improve in a match or two, which matters for any short-run assessment of teams.') }) + '</div>';

  return h;
}
