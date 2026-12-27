/* ==========================================================================
   Section 3 — neighbours and peers (analyses 20-27)
   ========================================================================== */
sec('peers', 'الدول المجاورة والشقيقة', 'Neighbours and peers');

ana({ sec: 'peers',
  t: T('من من دول المنطقة موجود، وفي أي رياضة، وكم لعب؟', 'Which countries of the region are present, in which sport, and how much did they play?'),
  s: T('مصفوفة الدول الست المطلوبة في كل رياضة من الاثني عشر: عدد المباريات وعدد الانتصارات.',
    'The six requested countries across the twelve sports: matches and wins in each.'),
  ex: { w: T('بيدور على اسم كل دولة في كل ملف، ويسجل عدد المباريات والانتصارات.',
      'It looks for each country’s name in each file and records matches and wins.'),
    a: T('زي جدول حضور: علامة في الخانة اللي فيها الشخص، وفراغ في اللي مش موجود.',
      'Like an attendance grid: a mark where the person is present, a blank where they are not.'),
    s: T('أسماء الفرق بعد التصحيح، والدول الست: مصر، السعودية، المغرب، الأردن، تركيا، جنوب أفريقيا.',
      'Corrected team names, for the six countries: Egypt, Saudi Arabia, Morocco, Jordan, Türkiye, South Africa.'),
    y: T('معرفة من غائب لا تقل أهمية عن معرفة من حاضر: أي مقارنة مع الأردن مستحيلة من هذه البيانات.',
      'Knowing who is absent matters as much as who is present: any comparison with Jordan is impossible from this data.') },
  run: function () {
    var names = ['Egypt', 'Saudi Arabia', 'Morocco', 'Jordan', 'Türkiye', 'South Africa'];
    var rows = names.map(function (nm) {
      var cells = SP.map(function (s, i) {
        var ti = teamByName(i, nm);
        if (ti < 0) return '<span class="mut">—</span>';
        var r = teamRecord(i, ti);
        return r.p + ' / ' + r.w;
      });
      var sports = SP.filter(function (s, i) { return teamByName(i, nm) >= 0; }).length;
      return [esc(nm), sports].concat(cells);
    });
    var jordan = SP.filter(function (s, i) { return teamByName(i, 'Jordan') >= 0; }).length;
    return table([t('الدولة', 'Country'), t('رياضات', 'Sports')].concat(SP.map(function (s) { return '<span class="nowrap">' + esc(t(s.ar, s.en)) + '</span>'; })), rows) +
      fig([
        F(t('الأردن: رياضات', 'Jordan: sports'), jordan, t('من 12', 'of 12'), 'searched all files'),
        F(t('جنوب أفريقيا: رياضات', 'South Africa: sports'), SP.filter(function (s, i) { return teamByName(i, 'South Africa') >= 0; }).length, t('من 12', 'of 12'), ''),
        F(t('تركيا: رياضات', 'Türkiye: sports'), SP.filter(function (s, i) { return teamByName(i, 'Türkiye') >= 0; }).length, t('من 12', 'of 12'), 'soccer, lacrosse')
      ]) + formula('each cell = matches / wins for that country in that sport\nsports present = count of files where the name occurs\nJordan occurs in ' + jordan + ' files') +
      assume(T('الاسم بعد التصحيح يمثل الدولة؛ «Turkey» صُحح إلى «Türkiye» و«USA» إلى «United States».',
        'The corrected name stands for the country; “Turkey” was corrected to “Türkiye” and “USA” to “United States”.')) +
      concl(T('الأردن غير موجود في أي رياضة من الاثني عشر. تركيا تظهر في رياضتين فقط. جنوب أفريقيا الأوسع حضوراً بين الدول الست بعد مصر. أي مقارنة مع الأردن من هذه البيانات غير ممكنة، والتطبيق يقول ذلك صريحاً بدل أن يخترع رقماً.',
        'Jordan is absent from all twelve sports. Türkiye appears in only two. South Africa has the widest presence among the six after Egypt. A comparison with Jordan is impossible from this data, and the app says so plainly instead of inventing a figure.'));
  } });

countryAna(SPT.soccer, 'Saudi Arabia', 'peers',
  'السعودية في كأس العالم: أربع نسخ', 'Saudi Arabia at the World Cup: four editions',
  'كل مباريات السعودية في كأس العالم داخل هذه البيانات.',
  'Every Saudi World Cup match inside this dataset.',
  'السعودية تظهر أيضاً في كرة الصالات، وهذه بطاقة كرة القدم فقط.',
  'Saudi Arabia also appears in futsal; this card is soccer only.');

countryAna(SPT.soccer, 'Morocco', 'peers',
  'المغرب في كأس العالم: أكثر ظهور أفريقي في هذه البيانات', 'Morocco at the World Cup: the most frequent African side here',
  'سجل المغرب في كأس العالم داخل الملف، مع ملاحظة أن نسخ 2018 و2022 غير موجودة.',
  'Morocco’s World Cup record in the file, noting that 2018 and 2022 are absent.',
  'المغرب يظهر أيضاً في كرة السلة وكرة الصالات، وهذه بطاقة كرة القدم فقط.',
  'Morocco also appears in basketball and futsal; this card is soccer only.');

countryAna(SPT.soccer, 'Türkiye', 'peers',
  'تركيا في كأس العالم', 'Türkiye at the World Cup',
  'تركيا تظهر في كرة القدم واللاكروس فقط في هذه البيانات.',
  'Türkiye appears only in soccer and lacrosse in this dataset.',
  'المصدر يكتب Turkey؛ التطبيق يستخدم Türkiye ويذكر ذلك في شاشة المصادر.',
  'The source writes Turkey; the app uses Türkiye and records that on the sources screen.');

countryAna(SPT.rugby, 'South Africa', 'peers',
  'جنوب أفريقيا في كأس العالم للرجبي: أنجح دولة أفريقية هنا', 'South Africa at the Rugby World Cup: Africa’s most successful side here',
  'سجل جنوب أفريقيا في الرجبي، وهي الرياضة التي تظهر فيها بأقوى نتيجة.',
  'South Africa’s rugby record, the sport where it performs best in this data.',
  'جنوب أفريقيا تظهر في سبع رياضات، وهي الأوسع انتشاراً بين الدول الست بعد مصر.',
  'South Africa appears in seven sports, the widest spread among the six after Egypt.');

ana({ sec: 'peers',
  t: T('المواجهات بين دول المنطقة نفسها', 'Matches between the region’s countries themselves'),
  s: T('كل مباراة جمعت دولتين من القائمة، بأي رياضة، مع النتيجة.',
    'Every match that paired two countries from the list, in any sport, with its result.'),
  ex: { w: T('بيدور على الصفوف التي طرفاها من نفس مجموعة الدول، ويسردها.',
      'It finds rows whose two sides both come from the group and lists them.'),
    a: T('زي ما تجمع كل الماتشات اللي بين أصحابك في مجموعة واحدة.',
      'Like collecting all the games played between your own circle of friends.'),
    s: T('أسماء الطرفين في كل صف، مقابل قائمة الدول الست.',
      'Both team names in every row, checked against the six-country list.'),
    y: T('هذه أقرب مقارنة عادلة: نفس النسخة، نفس الظروف، وجهاً لوجه.',
      'This is the fairest comparison: same edition, same conditions, face to face.') },
  run: function () {
    var set = {};
    ['Egypt', 'Saudi Arabia', 'Morocco', 'Türkiye', 'South Africa', 'Algeria', 'Tunisia'].forEach(function (n) { set[n] = 1; });
    var rows = [];
    SP.forEach(function (s, i) {
      BYSPORT[i].forEach(function (m) {
        var a = TEAMS[m[2]], b = TEAMS[m[3]];
        if (!set[a] || !set[b]) return;
        rows.push([m[1], esc(t(s.ar, s.en)), esc(a), esc(b), (hasScore(m) ? m[4] + '–' + m[5] : '<span class="mut">—</span>'),
          m[6] < 0 ? t('تعادل', 'draw') : esc(TEAMS[m[6]])]);
      });
    });
    rows.sort(function (x, y) { return x[0] - y[0]; });
    return (rows.length ? table([t('السنة', 'Year'), t('الرياضة', 'Sport'), t('الأول', 'Team 1'), t('الثاني', 'Team 2'),
      t('النتيجة', 'Score'), t('الفائز', 'Winner')], rows)
      : note(t('لا توجد مباريات بين هذه الدول في البيانات.', 'No matches between these countries in the data.'))) +
      fig([F(t('مباريات بين دول المنطقة', 'Matches inside the group'), rows.length, t('مباراة', 'matches'), 'all sports')]) +
      formula('rows where both team names belong to the group = ' + rows.length) +
      assume(T('القائمة تشمل مصر والسعودية والمغرب وتركيا وجنوب أفريقيا والجزائر وتونس، لأنها الدول التي تظهر في البيانات.',
        'The list covers Egypt, Saudi Arabia, Morocco, Türkiye, South Africa, Algeria and Tunisia, the countries that actually appear in the data.')) +
      concl(T('عدد هذه المباريات ' + rows.length + ' فقط، وهو صغير جداً؛ لذلك لا يُبنى عليه ترتيب قوة إقليمي، بل يُقرأ كمادة خام للتحقق.',
        'Only ' + rows.length + ' such matches exist, which is very few; no regional ranking is built on them, they are read as raw material to check against.'));
  } });

ana({ sec: 'peers',
  t: T('نسبة فوز دول المنطقة داخل كرة القدم', 'Win shares of the region inside soccer'),
  s: T('مقارنة مباشرة بين الدول التي تظهر في ملف كرة القدم نفسه.',
    'A direct comparison between the countries that appear in the soccer file itself.'),
  ex: { w: T('بيحسب نسبة فوز كل دولة من القائمة داخل ملف كرة القدم فقط.',
      'It computes each listed country’s win share inside the soccer file only.'),
    a: T('زي ما تقارن نتائج مجموعة من الفرق في نفس الدوري.',
      'Like comparing a set of teams inside the same league.'),
    s: T('ملف soccer وحده، بكل نسخه من 1930 إلى 2014.', 'The soccer file alone, across its editions from 1930 to 2014.'),
    y: T('المقارنة داخل رياضة واحدة تتجنب خلط وحدات تسجيل مختلفة.',
      'Comparing inside one sport avoids mixing different scoring units.') },
  run: function () {
    var si = SPT.soccer;
    var names = ['Egypt', 'Saudi Arabia', 'Morocco', 'Türkiye', 'South Africa', 'Algeria', 'Tunisia'];
    var items = [], rows = [];
    names.forEach(function (nm) {
      var ti = teamByName(si, nm);
      if (ti < 0) { rows.push([esc(nm), '<span class="mut">—</span>', '', '', '', '<span class="badge grey">' + t('غائبة', 'absent') + '</span>']); return; }
      var r = teamRecord(si, ti);
      items.push({ label: nm, value: r.w / r.p * 100, color: '#0c6b5e' });
      rows.push([esc(nm), r.p, r.w, r.d, r.l, pct(r.w / r.p)]);
    });
    return (items.length ? barChart({ items: items, fmtV: function (v) { return fmt(v, 1) + '%'; }, lw: 140 }) : '') +
      table([t('الدولة', 'Country'), t('لعب', 'P'), t('فاز', 'W'), t('تعادل', 'D'), t('خسر', 'L'), t('نسبة الفوز', 'Win share')], rows) +
      formula('win share = wins / matches, per country, soccer file only') +
      assume(T('المقارنة داخل كرة القدم فقط؛ وجود نفس الدولة في رياضة أخرى لا يدخل هنا.',
        'Comparison inside soccer only; the same country’s other sports are excluded here.')) +
      concl(T('داخل كرة القدم، ترتيب دول المنطقة يختلف عن ترتيبها في الرياضات الأخرى، وده بيأكد إن المقارنة لازم تكون رياضة برياضة.',
        'Inside soccer the regional order differs from the order in other sports, which confirms that comparisons must be made sport by sport.'));
  } });
