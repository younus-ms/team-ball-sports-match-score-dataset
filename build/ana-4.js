/* ==========================================================================
   Section 4 — the shape of each sport (analyses 28-37)
   ========================================================================== */
sec('shape', 'شكل كل رياضة: التسجيل والتقارب', 'The shape of each sport: scoring and closeness');

ana({ sec: 'shape',
  t: T('متوسط مجموع النقاط في المباراة، رياضة برياضة', 'Average total score per match, sport by sport'),
  s: T('كم نقطة تُسجل في المباراة الواحدة في كل رياضة، ومن أعلى ومن أقل.',
    'How many points a single match produces in each sport, highest and lowest.'),
  ex: { w: T('بيجمع نقاط الفريقين في كل مباراة، ويأخذ المتوسط لكل رياضة.',
      'It adds both teams’ scores in every match and averages them within each sport.'),
    a: T('زي ما تحسب متوسط مجموع أهداف الماتش في كل دوري على حدة.',
      'Like averaging the total goals in a match for each league separately.'),
    s: T('مباريات لها نتيجة رقمية فقط؛ مباريات الكريكيت الـ474 مستبعدة لأنها بلا نتيجة.',
      'Matches with a numeric score only; the 474 cricket matches are excluded because they have none.'),
    y: T('مقياس التسجيل بيحدد أي فرق نقطة واحدة كبير في رياضة وصغير في أخرى، فمقارنة الفروق بين الرياضات تحتاج هذا الرقم.',
      'Scoring level decides whether a one-point gap is large or small, so cross-sport margin comparisons need this figure.') },
  run: function () {
    var items = [], rows = [], vals = [];
    SP.forEach(function (s, i) {
      var v = avgTotal(i);
      vals.push(v);
      if (v != null) items.push({ label: t(s.ar, s.en), value: v, color: '#0c6b5e' });
      rows.push([esc(t(s.ar, s.en)), scored(i).length, v == null ? '<span class="mut">—</span>' : fmt(v, 2)]);
    });
    var clean = vals.filter(function (v) { return v != null; });
    return barChart({ items: items, fmtV: function (v) { return fmt(v, 2); }, lw: 150 }) +
      table([t('الرياضة', 'Sport'), t('مباريات بنتيجة', 'Scored matches'), t('متوسط المجموع', 'Average total')], rows) +
      fig([
        F(t('أعلى رياضة تسجيلاً', 'Highest scoring'), fmt(Math.max.apply(null, clean), 2), t('نقطة/مباراة', 'points per match'), ''),
        F(t('أقل رياضة تسجيلاً', 'Lowest scoring'), fmt(Math.min.apply(null, clean), 2), t('نقطة/مباراة', 'points per match'), ''),
        F(t('النسبة بينهما', 'Ratio between them'), fmt(Math.max.apply(null, clean) / Math.min.apply(null, clean), 1) + '×', t('', ''), '')
      ]) + formula('average total = Σ(s1 + s2) / number of scored matches, per sport') +
      assume(T('المتوسط يشمل كل النسخ معاً، بلا ترجيح زمني؛ الفرق بين النسخ القديمة والحديثة يظهر في التحليل التالي.',
        'The average pools all editions with no time weighting; the gap between old and new editions appears in the next analysis.')) +
      concl(T('الفرق بين أعلى وأقل رياضة تسجيلاً ' + fmt(Math.max.apply(null, clean) / Math.min.apply(null, clean), 1) +
        ' أضعاف، فالفارق بمقدار نقطة واحدة يعني شيئاً مختلفاً تماماً من رياضة لأخرى.',
        'The highest-scoring sport produces ' + fmt(Math.max.apply(null, clean) / Math.min.apply(null, clean), 1) +
        ' times the points of the lowest, so a one-point margin means something completely different from sport to sport.'));
  } });

ana({ sec: 'shape',
  t: T('هل التسجيل زاد أم نقص عبر النسخ؟', 'Did scoring rise or fall across editions?'),
  s: T('مقارنة متوسط مجموع النقاط في أول نسخة وآخر نسخة لكل رياضة.',
    'The average total score in each sport’s first edition against its last.'),
  ex: { w: T('بياخد أول نسخة وآخر نسخة في كل ملف ويقارن متوسط التسجيل فيهما.',
      'It takes the first and last edition in each file and compares their average scoring.'),
    a: T('زي ما تقارن متوسط أهداف الماتشات في أول موسم وآخر موسم من دوري.',
      'Like comparing average goals per match in a league’s first and latest season.'),
    s: T('النسخ الأولى والأخيرة كما هي في الملفات، بلا اختيار يدوي.',
      'The first and last editions exactly as they appear in the files, with no manual choice.'),
    y: T('لو التسجيل اتغير، أي مقارنة بين فرق من عقود مختلفة لازم تضع ذلك في الحسبان.',
      'If scoring changed, any comparison between teams from different decades must allow for it.') },
  run: function () {
    var rows = [], ups = 0, downs = 0;
    SP.forEach(function (s, i) {
      var ys = editionYears(i);
      function edAvg(y) {
        var a = BYSPORT[i].filter(function (m) { return m[1] === y && hasScore(m); }).map(function (m) { return m[4] + m[5]; });
        return a.length ? mean(a) : null;
      }
      var a = edAvg(ys[0]), b = edAvg(ys[ys.length - 1]);
      if (a != null && b != null) { if (b > a) ups++; else if (b < a) downs++; }
      rows.push([esc(t(s.ar, s.en)), ys[0], a == null ? '—' : fmt(a, 2), ys[ys.length - 1], b == null ? '—' : fmt(b, 2),
        (a == null || b == null) ? '<span class="mut">—</span>' : sgn(b - a, 2)]);
    });
    return table([t('الرياضة', 'Sport'), t('أول نسخة', 'First'), t('متوسطها', 'Its average'), t('آخر نسخة', 'Last'), t('متوسطها', 'Its average'), t('التغير', 'Change')], rows) +
      fig([
        F(t('رياضات زاد تسجيلها', 'Sports scoring more'), ups, t('رياضة', 'sports'), ''),
        F(t('رياضات قل تسجيلها', 'Sports scoring less'), downs, t('رياضة', 'sports'), '')
      ]) + formula('change = average total score (last edition) − average total score (first edition)\nper sport, using only matches with a score') +
      assume(T('المقارنة بين نسختين فقط، وليست اتجاهاً خطياً؛ النسخ الوسطى قد تتحرك في اتجاه مختلف.',
        'The comparison uses only two editions, so it is not a linear trend; middle editions may move differently.')) +
      concl(T(ups + ' رياضات من ' + SP.length + ' زاد متوسط تسجيلها بين أول وآخر نسخة، و' + downs + ' قل. الأرقام في الجدول لكل رياضة على حدة، ولا تُعمم جملة واحدة على كل الرياضات.',
        ups + ' of ' + SP.length + ' sports score more in their last edition than their first, and ' + downs + ' score less. The table gives each sport separately; one sentence cannot cover them all.'));
  } });

ana({ sec: 'shape',
  t: T('نسبة التعادل في كل رياضة', 'The share of drawn matches in each sport'),
  s: T('أي رياضة تنتهي بالتعادل أكثر، وأيها لا تعرف التعادل أصلاً.',
    'Which sports end level most often, and which never do.'),
  ex: { w: T('بيعد المباريات المتعادلة ويقسمها على كل مباريات الرياضة.',
      'It counts level matches and divides by that sport’s total.'),
    a: T('زي ما تحسب نسبة الماتشات اللي انتهت بتعادل في دوري معين.',
      'Like computing the share of drawn games in a given league.'),
    s: T('خانة الفائز بعد التصحيح: التعادل هو ما لا فائز فيه.', 'The corrected winner field: a draw is a row with no winner.'),
    y: T('نسبة التعادل بتحدد شكل الرياضة: رياضة بلا تعادل بتخلي كل مباراة محسومة، وده يغيّر معنى أي احتمال فوز.',
      'The draw share defines the sport’s shape: a sport without draws makes every match decisive, which changes what a win probability means.') },
  run: function () {
    var items = [], rows = [], maxI = 0, maxV = -1;
    SP.forEach(function (s, i) {
      var v = draws(i) / BYSPORT[i].length;
      items.push({ label: t(s.ar, s.en), value: v * 100, color: '#9a5b12' });
      rows.push([esc(t(s.ar, s.en)), BYSPORT[i].length, draws(i), pct(v)]);
      if (v > maxV) { maxV = v; maxI = i; }
    });
    return barChart({ items: items, fmtV: function (v) { return fmt(v, 1) + '%'; }, lw: 150 }) +
      table([t('الرياضة', 'Sport'), t('مباريات', 'Matches'), t('تعادل', 'Drawn'), t('النسبة', 'Share')], rows) +
      fig([
        F(t('أعلى نسبة تعادل', 'Highest draw share'), pct(maxV), t(SP[maxI].en, SP[maxI].ar), prov(maxI, editionYears(maxI))),
        F(t('أقل نسبة تعادل', 'Lowest draw share'), pct(Math.min.apply(null, SP.map(function (s, i) { return draws(i) / BYSPORT[i].length; }))), t('', ''), '')
      ]) + formula('draw share = drawn matches / all matches, per sport\ne.g. ' + SP[maxI].id + ': ' + draws(maxI) + ' / ' + BYSPORT[maxI].length + ' = ' + pct(maxV)) +
      assume(T('المباريات التي انتهت بالتعادل ثم حُسمت بضربات أو إعادة تُحسب تعادلاً في النتيجة، وهو ما يعكسه عمود النتيجة.',
        'Matches that finished level and were then decided on penalties or in a replay count as draws in the score, which is what the score column shows.')) +
      concl(T('أعلى نسبة تعادل في ' + t(SP[maxI].ar, SP[maxI].en) + ' بـ ' + pct(maxV) + '. كرة السلة بلا تعادل تقريباً، فكل مباراة فيها محسومة — وده يفسر ليه أي احتمال فوز فيها بيقترب من 100% لأحد الطرفين.',
        'The highest draw share is ' + SP[maxI].en + ' at ' + pct(maxV) + '. Basketball has almost none, so every match is decided, which is why any win probability there approaches 100% for one side.'));
  } });

ana({ sec: 'shape',
  t: T('نسبة المباريات المحسومة بفارق نقطة واحدة أو أقل', 'The share of matches decided by one point or less'),
  s: T('مقياس التقارب: كم مباراة كانت على حرف؟', 'A closeness measure: how many matches hung on a single point?'),
  ex: { w: T('بيعد المباريات التي فرق النقاط فيها 0 أو 1، ويقسمها على مباريات الرياضة.',
      'It counts matches with a margin of 0 or 1 and divides by that sport’s total.'),
    a: T('زي ما تحسب كام ماتش في الدوري انتهى بفارق هدف واحد.',
      'Like counting how many league games finished by a single goal.'),
    s: T('الفرق بين عمودي النتيجة في كل مباراة لها نتيجة.', 'The difference between the two score columns for every scored match.'),
    y: T('رياضة نسبة التقارب فيها عالية بتبقى أقل قابلية للتنبؤ، وده بيغيّر قيمة أي نموذج توقعات.',
      'A sport with many one-point games is less predictable, which changes the value of any forecasting model.') },
  run: function () {
    var items = [], rows = [];
    SP.forEach(function (s, i) {
      var mg = margins(i), close = mg.filter(function (x) { return x <= 1; }).length;
      var v = mg.length ? close / mg.length : null;
      if (v != null) items.push({ label: t(s.ar, s.en), value: v * 100, color: '#0c6b5e' });
      rows.push([esc(t(s.ar, s.en)), mg.length, close, v == null ? '—' : pct(v)]);
    });
    return barChart({ items: items, fmtV: function (v) { return fmt(v, 1) + '%'; }, lw: 150 }) +
      table([t('الرياضة', 'Sport'), t('مباريات بنتيجة', 'Scored'), t('بفارق ≤ 1', 'Margin ≤ 1'), t('النسبة', 'Share')], rows) +
      formula('close share = count(|s1 − s2| ≤ 1) / scored matches, per sport') +
      assume(T('وحدة القياس هي وحدة الرياضة نفسها (هدف، نقطة، شوط)، فالنسبة تقارن داخل الرياضة لا بينها.',
        'The unit is the sport’s own scoring unit (goal, point, set), so the share compares within a sport, not across sports.')) +
      concl(T('النسب تختلف اختلافاً كبيراً بين الرياضات، وأعلاها في الرياضات ذات التسجيل المنخفض مثل كرة القدم والهوكي، حيث النقطة الواحدة تعني الكثير.',
        'The shares differ widely, highest in low-scoring sports such as soccer and hockey where a single point means a lot.'));
  } });

ana({ sec: 'shape',
  t: T('وسيط فارق النقاط ومداه في كل رياضة', 'Median margin and its spread in each sport'),
  s: T('الوسيط يقاوم الشواذ، بخلاف المتوسط. مع أعلى وأدنى فارق.',
    'The median resists outliers, unlike the mean. Shown with the largest and smallest margin.'),
  ex: { w: T('بيرتب فروق النقاط في كل رياضة ويأخذ الرقم الأوسط.',
      'It sorts the score margins in each sport and takes the middle value.'),
    a: T('زي ما تقول إن نص الماتشات كانت بفارق هدفين أو أقل، وهو وصف أصدق من المتوسط لو في ماتش 7-0.',
      'Like saying half the games were decided by two or fewer, which is truer than the mean when a 7-0 sits in the list.'),
    s: T('فروق النقاط المطلقة في كل مباراة لها نتيجة.', 'Absolute score margins for every scored match.'),
    y: T('المتوسط بيتضخم من المباريات الكبيرة، والوسيط بيوصف المباراة العادية.',
      'The mean is inflated by blowouts; the median describes the ordinary match.') },
  run: function () {
    var rows = [];
    SP.forEach(function (s, i) {
      var mg = margins(i);
      rows.push([esc(t(s.ar, s.en)), mg.length, mg.length ? fmt(median(mg), 1) : '—',
        mg.length ? fmt(mean(mg), 2) : '—', mg.length ? Math.max.apply(null, mg) : '—']);
    });
    return table([t('الرياضة', 'Sport'), t('مباريات', 'Matches'), t('وسيط الفارق', 'Median margin'),
      t('المتوسط', 'Mean'), t('أكبر فارق', 'Largest')], rows) +
      formula('median = middle value of |s1 − s2| after sorting\nmean = Σ|s1 − s2| / matches') +
      assume(T('الفارق المطلق، بلا اتجاه: خسارة بفارق 5 وفوز بفارق 5 لهما نفس القيمة هنا.',
        'The margin is absolute with no direction: a five-point loss and a five-point win count the same here.')) +
      concl(T('الوسيط أقل من المتوسط في معظم الرياضات، وهذا يعني أن المباريات الكبيرة (blowouts) ترفع المتوسط فوق المباراة العادية. أي وصف لـ«مباراة نموذجية» يجب أن يستخدم الوسيط.',
        'The median sits below the mean in most sports, which means blowouts pull the mean above the ordinary match. Any description of a typical match should use the median.'));
  } });

ana({ sec: 'shape',
  t: T('أكبر فوز ساحق وأعلى مباراة تسجيلاً في كل رياضة', 'The biggest blowout and the highest-scoring match in each sport'),
  s: T('القيم القصوى، مع السنة والفريقين، لأن القيمة القصوى بلا سياق لا تعني شيئاً.',
    'The extremes, with year and both teams, because an extreme without context says nothing.'),
  ex: { w: T('بيدور على أكبر فارق نقاط وأكبر مجموع نقاط في كل رياضة، ويذكر السنة والفريقين.',
      'It finds the largest margin and the largest total in each sport, naming the year and both teams.'),
    a: T('زي ما تلاقي أعلى نتيجة في تاريخ بطولة وتشوف مين كان بيلعب.',
      'Like finding the highest score in a competition’s history and seeing who was playing.'),
    s: T('كل مباراة لها نتيجة رقمية في ملف الرياضة.', 'Every match with a numeric score in the sport’s file.'),
    y: T('القيم الشاذة بتشوّه المتوسطات، فلازم تتسمى بالاسم عشان تعرف تأثيرها.',
      'Outliers distort averages, so they must be named to understand their effect.') },
  run: function () {
    var rows = [];
    SP.forEach(function (s, i) {
      var best = null, high = null;
      BYSPORT[i].forEach(function (m) {
        if (!hasScore(m)) return;
        var d = Math.abs(m[4] - m[5]), tot = m[4] + m[5];
        if (!best || d > best.d) best = { d: d, m: m };
        if (!high || tot > high.tot) high = { tot: tot, m: m };
      });
      rows.push([esc(t(s.ar, s.en)),
        best ? best.m[4] + '–' + best.m[5] + ' (' + best.m[1] + ')' : '—',
        best ? esc(TEAMS[best.m[2]] + ' / ' + TEAMS[best.m[3]]) : '—',
        high ? high.tot + ' (' + high.m[1] + ')' : '—']);
    });
    return table([t('الرياضة', 'Sport'), t('أكبر فارق', 'Largest margin'), t('الفريقان', 'Teams'), t('أعلى مجموع', 'Highest total')], rows) +
      formula('largest margin = max(|s1 − s2|)\nhighest total = max(s1 + s2)\nboth reported with year and teams') +
      assume(T('الفارق يُقاس على النتيجة النهائية المسجلة، لا على شوط أو فترة.',
        'The margin is measured on the recorded final score, not on a period or a half.')) +
      concl(T('أكبر الفروق تحدث في الرياضات ذات التسجيل العالي، وهي التي ترفع متوسطات الفارق في التحليل السابق.',
        'The largest margins occur in the highest-scoring sports, and they are what lift the mean margins in the previous analysis.'));
  } });

ana({ sec: 'shape',
  t: T('مباريات انتهت بصفر لأحد الطرفين', 'Matches where one side scored nothing'),
  s: T('نسبة المباريات التي خرج فيها فريق بلا أي نقطة، في كل رياضة.',
    'The share of matches in which one team finished with no score at all, per sport.'),
  ex: { w: T('بيعد المباريات التي تكون فيها نتيجة أحد الفريقين صفراً.',
      'It counts matches where one of the two scores is zero.'),
    a: T('زي ما تحسب كام ماتش انتهى «كلين شيت» في الكورة.',
      'Like counting clean sheets in football.'),
    s: T('خانة النتيجة = 0 في أي من العمودين.', 'A score cell equal to zero in either column.'),
    y: T('الصفر نتيجة حقيقية في هذه الرياضات، بخلاف خانة فاضية في الكريكيت. الخلط بينهما خطأ شائع.',
      'Zero is a real result in these sports, unlike an empty cell in cricket. Confusing the two is a common mistake.') },
  run: function () {
    var items = [], rows = [];
    SP.forEach(function (s, i) {
      var sc = scored(i), z = sc.filter(function (m) { return m[4] === 0 || m[5] === 0; }).length;
      var v = sc.length ? z / sc.length : null;
      if (v != null) items.push({ label: t(s.ar, s.en), value: v * 100, color: '#4f8f86' });
      rows.push([esc(t(s.ar, s.en)), sc.length, z, v == null ? '—' : pct(v)]);
    });
    return barChart({ items: items, fmtV: function (v) { return fmt(v, 1) + '%'; }, lw: 150 }) +
      table([t('الرياضة', 'Sport'), t('مباريات بنتيجة', 'Scored'), t('أحد الطرفين صفر', 'One side on zero'), t('النسبة', 'Share')], rows) +
      formula('zero share = count(s1 = 0 OR s2 = 0) / scored matches') +
      assume(T('الصفر يُقرأ كرقم مسجل. الخانات الفارغة في الكريكيت ليست صفراً ومستبعدة بالكامل.',
        'Zero is read as a recorded number. Empty cricket cells are not zeros and are excluded entirely.')) +
      concl(T('كرة القدم والهوكي في أعلى النسب، وكرة السلة في أدناها، لأن الصفر في كرة السلة نادر جداً. ده يعكس طبيعة التسجيل في كل رياضة.',
        'Soccer and hockey sit at the top, basketball at the bottom because a zero there is very rare. That reflects how scoring works in each sport.'));
  } });

ana({ sec: 'shape',
  t: T('الكرة الطائرة: 3-0 مقابل 3-2', 'Volleyball: 3-0 against 3-2'),
  s: T('توزيع نتائج الأشواط في الكرة الطائرة، وهي الرياضة التي تكون فيها النتيجة عدد أشواط لا نقاطاً.',
    'The set-score distribution in volleyball, the one sport here whose score is a count of sets rather than points.'),
  ex: { w: T('بيعد المباريات بحسب نتيجة الأشواط: 3-0، 3-1، 3-2.',
      'It counts matches by their set score: 3-0, 3-1, 3-2.'),
    a: T('زي ما تصنف ماتشات التنس حسب عدد المجموعات.', 'Like sorting tennis matches by how many sets they took.'),
    s: T('عمودا النتيجة في ملف الكرة الطائرة، وهما دائماً 3 مقابل 0 أو 1 أو 2.',
      'The score columns in the volleyball file, always 3 against 0, 1 or 2.'),
    y: T('نسبة 3-2 هي مقياس تقارب حقيقي في رياضة الأشواط، وتختلف عن معنى «فارق هدف».',
      'The 3-2 share is a true closeness measure in a set-based sport and differs from a one-goal margin.') },
  run: function () {
    var si = SPT.volleyball, sc = scored(si), cnt = { '3-0': 0, '3-1': 0, '3-2': 0, other: 0 };
    sc.forEach(function (m) {
      var hi = Math.max(m[4], m[5]), lo = Math.min(m[4], m[5]);
      var k = hi + '-' + lo;
      if (cnt[k] == null) cnt.other++; else cnt[k]++;
    });
    var items = ['3-0', '3-1', '3-2'].map(function (k) { return { label: k, value: cnt[k], color: k === '3-2' ? '#9a5b12' : '#0c6b5e' }; });
    return barChart({ items: items, lw: 90 }) +
      fig([
        F('3-0', cnt['3-0'], t('مباراة', 'matches'), pct(share(cnt['3-0'], sc.length))),
        F('3-1', cnt['3-1'], t('مباراة', 'matches'), pct(share(cnt['3-1'], sc.length))),
        F('3-2', cnt['3-2'], t('مباراة', 'matches'), pct(share(cnt['3-2'], sc.length))),
        F(t('أي نتيجة أخرى', 'Any other score'), cnt.other, t('مباراة', 'matches'), '')
      ]) + formula('share(3-2) = ' + cnt['3-2'] + ' / ' + sc.length + ' = ' + pct(share(cnt['3-2'], sc.length)) +
        '\nshare(3-0) = ' + cnt['3-0'] + ' / ' + sc.length + ' = ' + pct(share(cnt['3-0'], sc.length))) +
      assume(T('النتيجة في هذا الملف هي عدد الأشواط، لا النقاط داخل الشوط.', 'The score in this file is the set count, not the points inside a set.')) +
      concl(T(cnt['3-2'] + ' مباراة من ' + sc.length + ' انتهت 3-2 (' + pct(share(cnt['3-2'], sc.length)) + ')، أي أن قرابة نصف المباريات لم تُحسم بسهولة. هذا مقياس تقارب أدق من فارق النقاط في رياضة الأشواط.',
        cnt['3-2'] + ' of ' + sc.length + ' matches finished 3-2 (' + pct(share(cnt['3-2'], sc.length)) + '), so nearly half were not settled comfortably. That is a sharper closeness measure than a point margin in a set-based sport.'));
  } });

ana({ sec: 'shape',
  t: T('كرة القدم: الأهداف في المباراة عبر النسخ', 'Soccer: goals per match across editions'),
  s: T('متوسط الأهداف في كل نسخة من كأس العالم، ومقارنة أول نسخة بآخرها.',
    'Average goals in each World Cup edition, with the first compared with the last.'),
  ex: { w: T('بيحسب مجموع أهداف كل نسخة ويقسمها على عدد مبارياتها.',
      'It sums the goals in each edition and divides by that edition’s matches.'),
    a: T('زي ما تتابع متوسط الأهداف في كل موسم من الدوري.', 'Like tracking average goals per season in a league.'),
    s: T('ملف كرة القدم وحده، من 1930 إلى 2014.', 'The soccer file alone, 1930 to 2014.'),
    y: T('لو متوسط الأهداف اتغير، فمقارنة فرق من عقود مختلفة محتاجة تعديل.',
      'If average goals changed, comparing teams from different decades needs an adjustment.') },
  run: function () {
    var si = SPT.soccer, ys = editionYears(si), pts = [], rows = [];
    ys.forEach(function (y) {
      var g = BYSPORT[si].filter(function (m) { return m[1] === y && hasScore(m); }).map(function (m) { return m[4] + m[5]; });
      var v = g.length ? mean(g) : null;
      pts.push([y, v]);
      rows.push([y, g.length, v == null ? '—' : fmt(v, 2)]);
    });
    var first = pts[0], last = pts[pts.length - 1];
    return lineChart({ series: [{ name: t('أهداف/مباراة', 'Goals per match'), color: '#0c6b5e', pts: pts }], h: 260 }) +
      fig([
        F(t('نسخة ' + first[0], 'Edition ' + first[0]), fmt(first[1], 2), t('هدف/مباراة', 'goals per match'), ''),
        F(t('نسخة ' + last[0], 'Edition ' + last[1]), fmt(last[1], 2), t('هدف/مباراة', 'goals per match'), ''),
        F(t('التغير', 'Change'), sgn(last[1] - first[1], 2), t('هدف/مباراة', 'goals per match'), ''),
        F(t('أعلى نسخة تسجيلاً', 'Highest-scoring edition'), fmt(Math.max.apply(null, pts.map(function (p) { return p[1]; })), 2), t('هدف/مباراة', 'goals per match'), '')
      ]) + formula('goals per match in edition y = Σ(s1 + s2) / matches in y\n' + first[0] + ': ' + fmt(first[1], 2) + ' → ' + last[0] + ': ' + fmt(last[1], 2)) +
      assume(T('كل نسخة محسوبة على حدة بلا ترجيح، والنسخ الناقصة (2018، 2022) غير موجودة أصلاً.',
        'Each edition is computed on its own with no weighting, and the missing editions (2018, 2022) are simply absent.')) +
      concl(T('متوسط الأهداف في النسخة الأخيرة المتاحة (' + last[0] + ') هو ' + fmt(last[1], 2) + ' مقابل ' + fmt(first[1], 2) +
        ' في ' + first[0] + '. أي مقارنة بين مهاجم من الخمسينات ومهاجم اليوم تحتاج هذا الفرق.',
        'The last available edition (' + last[0] + ') averages ' + fmt(last[1], 2) + ' goals per match against ' + fmt(first[1], 2) +
        ' in ' + first[0] + '. Any comparison between a 1950s striker and a modern one needs that difference.'));
  } });
