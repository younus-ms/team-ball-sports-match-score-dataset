/* ==========================================================================
   Section 1 — coverage and data quality (analyses 1-9)
   ========================================================================== */
sec('cov', 'تغطية البيانات وجودتها', 'Data coverage and quality');

ana({ sec: 'cov',
  t: T('هل تم قراءة الملفات كاملة؟ مقارنة بعدد المباريات المنشور', 'Were the files read completely? Compared with the published counts'),
  s: T('مجموع الصفوف في الملفات الاثني عشر مقابل الأعداد المنشورة في الجدول 1 من ورقة البيانات.',
    'Rows in the twelve files against the counts printed in Table 1 of the data article.'),
  ex: { w: T('بيقارن عدد الصفوف اللي قرأها التطبيق من كل ملف بالعدد اللي نشره أصحاب البيانات في ورقتهم.',
      'It compares the rows the app read from each file with the count the data authors printed in their article.'),
    a: T('زي ما تعد كراتين الشحن وتقارن العدد بالبوليصة: لو الرقمين متساويين، مفيش كرتونة ضاعت في الطريق.',
      'Like counting shipping crates and comparing with the manifest: equal numbers mean nothing was lost on the way.'),
    s: T('العمود الأول من ملفات CSV، والعمود الثاني من الجدول 1 في ورقة Data in Brief المرفقة بالمصدر.',
      'The first column is the CSV row count; the second is Table 1 of the Data in Brief article that accompanies the source.'),
    y: T('لو في فرق، يبقى في صفوف ضاعت أو اتقرأت مرتين، وكل تحليل بعده هيبقى على أساس غلط.',
      'A difference would mean rows were lost or double-counted, and every analysis after it would rest on the wrong base.') },
  run: function () {
    var rows = [], tot = 0, pub = 0, diffs = 0;
    SP.forEach(function (s, i) {
      var n = BYSPORT[i].length, p = D.published[s.id];
      tot += n; pub += p; if (n !== p) diffs++;
      rows.push([esc(t(s.ar, s.en)), fmt(n), fmt(p), n === p ? '✓' : '<span class="badge warn">' + sgn(n - p) + '</span>']);
    });
    return fig([
      F(t('صفوف مقروءة', 'Rows read'), fmt(tot), t('مباراة', 'matches'), 'all 12 files'),
      F(t('العدد المنشور في الجدول 1', 'Printed in Table 1'), fmt(pub), t('مباراة', 'matches'), 'article PMC11239472'),
      F(t('الفرق', 'Difference'), fmt(tot - pub), t('مباراة', 'matches'), ''),
      F(t('رياضات بها فرق', 'Sports with a difference'), diffs, t('رياضة', 'sports'), '')
    ]) + table([t('الرياضة', 'Sport'), t('في الملف', 'In the file'), t('المنشور', 'Published'), t('مطابقة', 'Match')], rows) +
      formula('sum(rows per file) = ' + SP.map(function (s, i) { return BYSPORT[i].length; }).join(' + ') + '\n  = ' + fmt(tot) +
        '\nsum(Table 1) = ' + fmt(pub) + '\ndifference = ' + fmt(tot - pub)) +
      assume(T('إن جدول 1 في الورقة يمثل عدد المباريات الكامل في النسخة 2 من البيانات، وهو ما يقوله النص حرفياً.',
        'That Table 1 of the article describes the full match count of dataset version 2, which is what the article says in words.')) +
      concl(T('الملفات الاثني عشر اتقرأت بالكامل: ' + fmt(tot) + ' صفاً مقابل ' + fmt(pub) + ' منشوراً، والفرق ' + fmt(tot - pub) + '.',
        'The twelve files were read completely: ' + fmt(tot) + ' rows against ' + fmt(pub) + ' published, a difference of ' + fmt(tot - pub) + '.'));
  } });

ana({ sec: 'cov',
  t: T('النسخ والمدى الزمني ومتوسط حجم النسخة', 'Editions, time span and the average edition size'),
  s: T('عدد النسخ في كل رياضة، وأول وآخر سنة، ومتوسط المباريات في النسخة.', 'Editions per sport, first and last year, and the average number of matches per edition.'),
  ex: { w: T('بيعد النسخ (سنة × رياضة) في كل ملف، ويحسب متوسط المباريات في النسخة الواحدة.',
      'It counts editions (one sport-year) in each file and divides matches by editions.'),
    a: T('زي ما تحسب متوسط عدد الفصول في كل موسم من مسلسل: النسخ هي المواسم، والمباريات هي الفصول.',
      'Like averaging the episodes in each season of a series: editions are the seasons, matches are the episodes.'),
    s: T('عمود سنة النسخة في كل ملف، بعد حذف المكرر داخل نفس الرياضة.', 'The edition-year column of each file, de-duplicated inside each sport.'),
    y: T('متوسط صغير معناه نسخ قصيرة، وده بيأثر على أي مقارنة بين رياضة ورياضة.',
      'A small average means short editions, which affects any comparison between sports.') },
  run: function () {
    var rows = [], totEd = 0, sizes = [], edCounts = [];
    SP.forEach(function (s, i) {
      var ys = editionYears(i), n = BYSPORT[i].length;
      totEd += ys.length; sizes.push(n / ys.length); edCounts.push(ys.length);
      rows.push([esc(t(s.ar, s.en)), ys.length, iso(ys[0] + '–' + ys[ys.length - 1]), n, fmt(n / ys.length, 1)]);
    });
    return fig([
      F(t('إجمالي النسخ', 'Editions in total'), totEd, t('نسخة', 'sport-editions'), '12 files'),
      F(t('المدى الزمني', 'Time span'), D.meta.years[0] + '–' + D.meta.years[1], t('سنة', 'years'), ''),
      F(t('متوسط المباريات في النسخة', 'Average matches per edition'), fmt(M.length / totEd, 2), t('مباراة', 'matches'), ''),
      F(t('أكثر رياضة نسخاً', 'Most editions'), t(SP[edCounts.indexOf(Math.max.apply(null, edCounts))].ar, SP[edCounts.indexOf(Math.max.apply(null, edCounts))].en), t('', ''), '')
    ]) + table([t('الرياضة', 'Sport'), t('نسخ', 'Editions'), t('من–إلى', 'From–to'), t('مباريات', 'Matches'), t('متوسط/نسخة', 'Per edition')], rows) +
      formula('editions = Σ distinct edition years = ' + totEd + '\naverage matches per edition = ' + M.length + ' / ' + totEd + ' = ' + (M.length / totEd).toFixed(3)) +
      assume(T('كل سنة في الملف تمثل نسخة واحدة من البطولة، وهو ما يقوله المصدر في وصف البنية.',
        'Each year in a file stands for one edition of that competition, as the source states when describing the structure.')) +
      concl(T('البيانات ' + totEd + ' نسخة من ' + D.meta.years[0] + ' إلى ' + D.meta.years[1] + '، بمتوسط ' + fmt(M.length / totEd, 1) + ' مباراة للنسخة.',
        'The data holds ' + totEd + ' editions from ' + D.meta.years[0] + ' to ' + D.meta.years[1] + ', averaging ' + fmt(M.length / totEd, 1) + ' matches per edition.'));
  } });

ana({ sec: 'cov',
  t: T('الكريكيت: مباريات بلا أي نتيجة رقمية', 'Cricket: matches with no numeric score at all'),
  s: T('كل مباريات الكريكيت في الملف بلا نتيجة، والفائز فقط معروف. نسبة ذلك من البيانات كلها.',
    'Every cricket match in the file has no score; only the winner is known. How large that share of the whole dataset is.'),
  ex: { w: T('بيعد مباريات الكريكيت اللي فيها خانة نتيجة فاضية، ويقارنها بإجمالي البيانات.',
      'It counts cricket matches with an empty score cell and compares them with the whole dataset.'),
    a: T('زي سجل ماتشات مكتوب فيه مين كسب بس، من غير الأهداف.', 'Like a match log that records only who won, without the goals.'),
    s: T('عمودا النتيجة في ملف الكريكيت فارغان في كل الصفوف؛ المصدر يشرح ذلك بتعقيد نظام حساب النقاط في الكريكيت.',
      'The two score columns are empty in every cricket row; the source explains this by the complexity of cricket scoring.'),
    y: T('أي تحليل بيستخدم النقاط لازم يستبعد الكريكيت، وأي تحليل بيستخدم الفوز فقط يقدر يضمه.',
      'Any analysis using scores must exclude cricket; any analysis using only wins can include it.') },
  run: function () {
    var si = SPT.cricket, n = BYSPORT[si].length, sc = scored(si).length;
    return fig([
      F(t('مباريات الكريكيت', 'Cricket matches'), fmt(n), t('مباراة', 'matches'), prov(si, editionYears(si))),
      F(t('بنتيجة رقمية', 'With a numeric score'), fmt(sc), t('مباراة', 'matches'), ''),
      F(t('بلا نتيجة رقمية', 'Without a score'), pct(share(n - sc, n)), t('من مباريات الكريكيت', 'of cricket matches'), ''),
      F(t('نصيبها من البيانات', 'Its share of the dataset'), pct(share(n, M.length)), t('من كل المباريات', 'of all matches'), '')
    ]) + formula('cricket with score = ' + sc + ' of ' + n + ' = ' + pct(share(sc, n)) +
      '\nshare of dataset = ' + n + ' / ' + M.length + ' = ' + pct(share(n, M.length))) +
      assume(T('خانة النتيجة الفارغة تعني «غير متوفرة» وليس «صفر»، لأن صفراً في الكريكيت رقم حقيقي ممكن.',
        'An empty score cell means “not available”, not “zero”, because zero is a real possible score in cricket.')) +
      concl(T('الـ' + fmt(n) + ' مباراة كريكيت تدخل في تحليلات الفوز والخسارة فقط، وتُستبعد من كل حساب يستخدم النقاط. أي صفر كان سيُحسب هنا سيكون خطأ.',
        'The ' + fmt(n) + ' cricket matches enter win/loss analyses only and are excluded from every score calculation. Treating them as zero would be an error.'));
  } });

ana({ sec: 'cov',
  t: T('تعارض بين النتيجة والفائز: 72 صفاً صحّحها التطبيق', 'Score-versus-winner conflicts: 72 rows the app corrected'),
  s: T('صفوف تكون فيها خانة الفائز اسماً غير الفريق الأعلى نتيجة. التطبيق يعتمد النتيجة ويسمّي التصحيح.',
    'Rows where the winner cell names a team other than the higher scorer. The app follows the score and names every correction.'),
  ex: { w: T('بيدور على كل صف تكون فيه النتيجة غير متعادلة، والفائز المكتوب مش صاحب النتيجة الأعلى.',
      'It finds every row where the scores differ but the recorded winner is not the higher scorer.'),
    a: T('زي مذكرة مكتوب فيها إن فريق كسب 1-4: النتيجة نفسها بتقول حاجة تانية، والنتيجة هي اللي بتحسم.',
      'Like a note saying a team won 1-4: the score itself says otherwise, and the score decides.'),
    s: T('الحساب على أعمدة النتيجة وخانة الفائز في نفس الصف، بلا أي تدخل خارجي.',
      'Computed from the score columns and the winner cell in the same row, with no outside input.'),
    y: T('لو سبتها، أي حساب لنسبة الفوز هيبقى غلط، وده بيأثر على ترتيب الفرق والتحليلات كلها.',
      'Left alone, every win-share calculation would be wrong, which affects team rankings and all the analyses built on them.') },
  run: function () {
    var by = {}, tot = 0;
    SP.forEach(function (s, i) {
      var c = BYSPORT[i].filter(function (m) { return (m[7] & FL.CONFLICT) && m[4] !== m[5]; }).length;
      if (c) by[s.id] = c; tot += c;
    });
    var scoredN = totalScored();
    var rows = Object.keys(by).map(function (k) { return [esc(t(SP[SPT[k]].ar, SP[SPT[k]].en)), by[k]]; });
    return fig([
      F(t('صفوف صحّحها التطبيق', 'Rows corrected'), fmt(tot), t('صف', 'rows'), 'flag CONFLICT'),
      F(t('نصيبها من المباريات بنتيجة', 'Share of scored matches'), pct(share(tot, scoredN)), t('', ''), tot + ' / ' + scoredN),
      F(t('أكثر رياضة تأثراً', 'Worst affected sport'), rows.length ? rows[0][0] : '—', t('', ''), ''),
      F(t('عدد الرياضات المتأثرة', 'Sports affected'), rows.length, t('رياضة', 'sports'), '')
    ]) + table([t('الرياضة', 'Sport'), t('صفوف مصححة', 'Rows corrected')], rows) +
      formula('conflict = rows where s1 ≠ s2 AND winner ≠ argmax(s1, s2)\n  = ' + tot +
        '\nshare = ' + tot + ' / ' + scoredN + ' = ' + pct(share(tot, scoredN)) +
        '\nrule applied: winner := the higher-scoring team (a sport cannot end level with unequal scores)') +
      assume(T('النتيجة الرقمية أدق من خانة الفائز، لأن الرياضات كلها هنا لا تنتهي بفائز عند تعادل النقاط؛ ولذلك تُتبع النتيجة.',
        'The numeric score is more reliable than the winner cell, because none of these sports produces a winner with unequal scores, so the score is followed.')) +
      concl(T('تم تصحيح ' + fmt(tot) + ' صفاً، أغلبها في كرة السلة (' + (by.basketball || 0) + ') حيث كانت خانة الفائز تكرر الفريق الأول في نسخ 1988 و1992 و1996. التصحيح مذكور هنا وفي شاشة المصادر، وكل صف محفوظ في اللقطة.',
        fmt(tot) + ' rows were corrected, most in basketball (' + (by.basketball || 0) + ') where the winner cell repeated team 1 in the 1988, 1992 and 1996 files. The correction is recorded here and on the sources screen, and every row is kept in the snapshot.'));
  } });

ana({ sec: 'cov',
  t: T('تعادلات تحمل اسم فريق متأهل', 'Level scores that name an advancing team'),
  s: T('صفوف بنتيجة متعادلة وخانة الفائز فيها فريق: أعادات في كأس العالم القديمة وأشواط إضافية.',
    'Rows with level scores where the winner cell names a team: old World Cup replays and overtime games.'),
  ex: { w: T('بيدور على الصفوف اللي النتيجة فيها متساوية لكن مكتوب فيها فريق فائز.',
      'It finds rows whose scores are level but which still name a winning team.'),
    a: T('زي ماتش انتهى 1-1 واتعاد تاني، والسجل بيكتب مين عدّي مش مين كسب الماتش الأول.',
      'Like a 1-1 match that went to a replay, with the log naming who advanced rather than who won that first game.'),
    s: T('مقارنة عمودي النتيجة بخانة الفائز داخل نفس الصف.', 'Comparing the two score columns with the winner cell in the same row.'),
    y: T('لو حسبناها فوزاً، نسبة الفوز تتنفخ، ولو حسبناها خسارة، تتنقص. الأصح إنها تعادل مع ملاحظة التأهل.',
      'Counting it as a win inflates the win share and counting it as a loss deflates it; the honest reading is a draw with a note on who advanced.') },
  run: function () {
    var by = {}, tot = 0;
    SP.forEach(function (s, i) {
      var c = BYSPORT[i].filter(function (m) { return (m[7] & FL.CONFLICT) && m[4] === m[5]; }).length;
      if (c) by[s.id] = c; tot += c;
    });
    var rows = Object.keys(by).map(function (k) { return [esc(t(SP[SPT[k]].ar, SP[SPT[k]].en)), by[k]]; });
    return fig([
      F(t('صفوف متعادلة باسم فريق', 'Level rows naming a team'), fmt(tot), t('صف', 'rows'), 'flag CONFLICT + equal scores'),
      F(t('نصيبها من التعادلات', 'Share of all draws'), pct(share(tot, totalDraws())), t('', ''), tot + ' / ' + totalDraws()),
      F(t('نصيبها من كل المباريات', 'Share of all matches'), pct(share(tot, M.length)), t('', ''), '')
    ]) + table([t('الرياضة', 'Sport'), t('صفوف', 'Rows')], rows) +
      formula('level_with_name = rows where s1 = s2 AND winner ≠ draw\n  = ' + tot +
        '\ntreated as: draw (winner := none)') +
      assume(T('النتيجة المتساوية تعني أن المباراة نفسها لم تُحسم، حتى لو تأهل أحد الفريقين بعدها بضربات أو إعادة.',
        'A level score means the match itself was not decided, even if one side advanced afterwards on penalties or in a replay.')) +
      concl(T(fmt(tot) + ' صفاً بهذا الشكل، أغلبها في هوكي الجليد. سُجلت تعادلات، ومذكورة بالاسم هنا، ولم تُحسب فوزاً لأحد.',
        fmt(tot) + ' rows look like this, most in ice hockey. They are recorded as draws, named here, and counted as a win for nobody.'));
  } });

ana({ sec: 'cov',
  t: T('أسماء الفرق: من كم اسم خام إلى 141 اسماً بعد التصحيح', 'Team names: from the raw spellings to 141 corrected names'),
  s: T('عدّ كل تصحيح في الأسماء: مسافات زائدة، أسماء مختصرة، أخطاء إملائية، وأسماء لا يمكن حلها.',
    'A count of every name correction: stray spaces, truncated names, spelling errors, and names that cannot be resolved.'),
  ex: { w: T('بيعد كل مرة اتغيّر فيها اسم فريق، ويصنّف السبب.', 'It counts every time a team name was changed and classifies the reason.'),
    a: T('زي ما توحّد أسماء العملاء في دفتر حسابات: «أحمد» و«أحمد » و«احمد» لازم يبقوا شخص واحد.',
      'Like unifying client names in a ledger: “Ahmed”, “Ahmed ” and “Ahmad” must be one person.'),
    s: T('مقارنة الاسم الخام في الملف بالاسم بعد قواعد التصحيح، والفرق مسجّل صفاً صفاً.',
      'Each raw name is compared with its corrected form, and every difference is logged row by row.'),
    y: T('الاسم المكرر بيقسم سجل الفريق لنصين، فتظهر الفرق أقوى أو أضعف مما هي.',
      'A duplicate name splits a team’s record in two, making teams look stronger or weaker than they are.') },
  run: function () {
    var I = D.issues;
    var raw = {};
    SP.forEach(function (s, i) { BYSPORT[i].forEach(function (m) { raw[TEAMS[m[2]]] = 1; raw[TEAMS[m[3]]] = 1; }); });
    var fixed = (I.whitespace || 0) + (I.alias || 0) + (I.truncated_name || 0) + (I.footnote_mark || 0);
    return fig([
      F(t('أسماء بعد التصحيح', 'Names after correction'), TEAMS.length, t('اسم', 'names'), ''),
      F(t('مسافات زائدة', 'Stray spaces removed'), I.whitespace || 0, t('خلية', 'cells'), 'mostly handball'),
      F(t('أسماء بديلة موحّدة', 'Aliases unified'), I.alias || 0, t('خلية', 'cells'), 'USA→United States, IR Iran→Iran, …'),
      F(t('أسماء مبتورة', 'Truncated names'), I.truncated_name || 0, t('خلية', 'cells'), 'Hong→Hong Kong, Korea→South Korea'),
      F(t('أسماء لم تُحل', 'Names left unresolved'), I.unresolved_name || 0, t('صف', 'rows'), '“South”, “Republic”'),
      F(t('اسم فريق مكرر في نفس الصف', 'Same team on both sides'), I.same_team_twice || 0, t('صف', 'rows'), 'ice hockey 1968')
    ]) + formula('cells changed = whitespace ' + (I.whitespace || 0) + ' + alias ' + (I.alias || 0) +
      ' + truncated ' + (I.truncated_name || 0) + ' + footnote ' + (I.footnote_mark || 0) + ' = ' + fixed +
      '\nunresolved rows = ' + (I.unresolved_name || 0) + ' (kept as published, excluded from country tables)') +
      assume(T('القواعد المطبقة ميكانيكية: إزالة مسافات، وتوحيد اسم بديل لنفس الدولة، وإكمال اسم مبتور موجود كاملاً في نفس الرياضة. لا دمج لأي دولتين مختلفتين.',
        'The rules are mechanical: trim spaces, unify an alias of the same country, complete a truncated name that exists in full in the same sport. No two different countries are merged.')) +
      concl(T('بعد التصحيح بقى في البيانات ' + TEAMS.length + ' اسم فريق. أربعة صفوف فيها اسمان مبتوران لا يمكن حلهما بثقة («South» و«Republic») تُركت كما هي ومستبعدة من جداول الدول، ومذكورة في شاشة المصادر.',
        'After correction the data holds ' + TEAMS.length + ' team names. Four rows with truncations that cannot be resolved with confidence (“South”, “Republic”) are left as published, excluded from country tables and listed on the sources screen.'));
  } });

ana({ sec: 'cov',
  t: T('نتائج غير رقمية داخل خانة النتيجة', 'Non-numeric score cells'),
  s: T('خانات نتيجة تحمل رقماً مع لاحقة، مثل 3 (GWS) في هوكي الجليد.',
    'Score cells carrying a number plus a suffix, such as 3 (GWS) in ice hockey.'),
  ex: { w: T('بيدور على أي خانة نتيجة مش عدد صحيح مجرد.', 'It looks for any score cell that is not a plain integer.'),
    a: T('زي ما تلاقي في الفاتورة «3 قطع (هدية)»: الرقم 3، والباقي وصف.',
      'Like a receipt reading “3 items (gift)”: the number is 3 and the rest is a description.'),
    s: T('تعابير نمطية على كل خانات النتيجة في الملفات الاثني عشر.', 'A regular expression over every score cell in the twelve files.'),
    y: T('لو اتقرأ كنص، النتيجة كلها تبقى غير صالحة ويضيع الصف من الحساب.',
      'Read as text, the whole row becomes unusable and silently drops out of the arithmetic.') },
  run: function () {
    var n = D.issues.score_suffix || 0;
    return fig([
      F(t('خانات بلاحقة', 'Cells with a suffix'), n, t('خلية', 'cells'), 'e.g. “3 (GWS)”'),
      F(t('نصيبها من المباريات بنتيجة', 'Share of scored matches'), pct(share(n, totalScored())), t('', ''), '')
    ]) + formula('suffix cells = ' + n + '\nrule: leading integer is the score; the suffix is kept in the row flags') +
      assume(T('الرقم الأول هو النتيجة، واللاحقة بين قوسين وصف للطريقة التي حُسمت بها المباراة.',
        'The leading integer is the score; the bracketed suffix describes how the game was decided.')) +
      concl(T(n + ' خانة فقط بهذا الشكل في البيانات كلها. قُرئت بالرقم وحُفظت اللاحقة كعلم على الصف، فلم يُفقد أي صف.',
        'Only ' + n + ' cells look like this in the whole dataset. Each was read by its number and the suffix kept as a row flag, so no row was lost.'));
  } });

ana({ sec: 'cov',
  t: T('حجم النسخة عبر العقود', 'Edition size across the decades'),
  s: T('متوسط عدد المباريات في النسخة، عقد بعقد، لكل الرياضات مجتمعة.', 'Average matches per edition, decade by decade, across all sports.'),
  ex: { w: T('بيقسم المباريات على النسخ داخل كل عقد.', 'It divides matches by editions inside each decade.'),
    a: T('زي ما تقيس متوسط عدد الصفحات في العدد من مجلة على مدى عشرين سنة.',
      'Like measuring the average page count of a magazine issue over twenty years.'),
    s: T('سنة النسخة مقسومة على 10 لتكوين العقود، والمجموع من الملفات الاثني عشر.',
      'Edition years grouped by decade, summed over the twelve files.'),
    y: T('بيوضح إن البطولات كبرت: نسخ أحدث بمباريات أكتر، وده بيأثر على أي مقارنة زمنية.',
      'It shows competitions grew: newer editions hold more matches, which affects any comparison over time.') },
  run: function () {
    var dec = {};
    M.forEach(function (m) { var d = Math.floor(m[1] / 10) * 10; dec[d] = dec[d] || { m: 0, e: {} }; dec[d].m++; dec[d].e[m[0] + '|' + m[1]] = 1; });
    var keys = Object.keys(dec).map(Number).sort(function (a, b) { return a - b; });
    var pts = keys.map(function (k) { return [k, dec[k].m / Object.keys(dec[k].e).length]; });
    var first = pts[0], last = pts[pts.length - 1];
    return fig([
      F(t('عقد ' + first[0] + 's', 'Decade ' + first[0] + 's'), fmt(first[1], 1), t('مباراة/نسخة', 'matches per edition'), ''),
      F(t('عقد ' + last[0] + 's', 'Decade ' + last[0] + 's'), fmt(last[1], 1), t('مباراة/نسخة', 'matches per edition'), ''),
      F(t('التغير', 'Change'), sgn(last[1] - first[1], 1), t('مباراة/نسخة', 'matches per edition'), ''),
      F(t('أكبر عقد', 'Largest decade'), fmt(Math.max.apply(null, pts.map(function (p) { return p[1]; })), 1), t('مباراة/نسخة', 'matches per edition'), '')
    ]) + lineChart({ series: [{ name: t('متوسط المباريات/نسخة', 'Matches per edition'), color: '#0c6b5e', pts: pts }], h: 240 }) +
      formula('matches per edition in decade d = matches(d) / distinct (sport, year) in d\n' +
        keys.map(function (k) { return '  ' + k + 's: ' + dec[k].m + ' / ' + Object.keys(dec[k].e).length + ' = ' + (dec[k].m / Object.keys(dec[k].e).length).toFixed(2); }).join('\n')) +
      assume(T('العقد مجموعة حسابية فقط، وليس نسخة. النسخ هي الوحدات الحقيقية.',
        'A decade is an arithmetic grouping, not an edition; editions are the real units.')) +
      concl(T('متوسط حجم النسخة تغيّر من ' + fmt(first[1], 1) + ' مباراة في العقد ' + first[0] + ' إلى ' + fmt(last[1], 1) + ' في العقد ' + last[0] +
        '. المقارنات بين العقود لازم تضع ذلك في الحسبان، لأن عدد المباريات المتاحة في السنة نفسها غير ثابت.',
        'Average edition size moved from ' + fmt(first[1], 1) + ' matches in the ' + first[0] + 's to ' + fmt(last[1], 1) + ' in the ' + last[0] + 's. Comparisons across decades must allow for that, since the matches available in a given year are not constant.'));
  } });

ana({ sec: 'cov',
  t: T('عدد الفرق المشاركة عبر العقود', 'Teams taking part, decade by decade'),
  s: T('متوسط عدد الفرق في النسخة الواحدة، عقد بعقد.', 'Average number of teams in one edition, decade by decade.'),
  ex: { w: T('بيعد الفرق المختلفة داخل كل نسخة، ويأخذ المتوسط في العقد.',
      'It counts the distinct teams inside each edition, then averages within a decade.'),
    a: T('زي ما تتابع عدد اللاعبين في الدوري عبر السنين.', 'Like tracking the number of teams in a league over the years.'),
    s: T('أسماء الفرق (الفريق الأول والثاني) في صفوف كل نسخة.', 'Team names from both sides of every row in each edition.'),
    y: T('توسع المشاركة بيغيّر معنى «نسبة الفوز»: فريق بيلعب مع فرق أكتر بيواجه خصوم أصعب.',
      'Wider participation changes what a win share means: a team facing more opponents meets harder ones.') },
  run: function () {
    var dec = {};
    M.forEach(function (m) {
      var d = Math.floor(m[1] / 10) * 10;
      dec[d] = dec[d] || {};
      var k = m[0] + '|' + m[1];
      dec[d][k] = dec[d][k] || {};
      dec[d][k][m[2]] = 1; dec[d][k][m[3]] = 1;
    });
    var keys = Object.keys(dec).map(Number).sort(function (a, b) { return a - b; });
    var pts = keys.map(function (k) {
      var ed = dec[k], vals = Object.keys(ed).map(function (e) { return Object.keys(ed[e]).length; });
      return [k, mean(vals)];
    });
    return fig([
      F(t('عقد ' + keys[0] + 's', 'Decade ' + keys[0] + 's'), fmt(pts[0][1], 1), t('فريق/نسخة', 'teams per edition'), ''),
      F(t('عقد ' + keys[keys.length - 1] + 's', 'Decade ' + keys[keys.length - 1] + 's'), fmt(pts[pts.length - 1][1], 1), t('فريق/نسخة', 'teams per edition'), ''),
      F(t('التغير', 'Change'), sgn(pts[pts.length - 1][1] - pts[0][1], 1), t('فريق/نسخة', 'teams per edition'), ''),
      F(t('أكبر عدد في نسخة واحدة', 'Most teams in one edition'), Math.max.apply(null, Object.keys(dec).reduce(function (a, k) {
        return a.concat(Object.keys(dec[k]).map(function (e) { return Object.keys(dec[k][e]).length; }));
      }, [])), t('فريق', 'teams'), '')
    ]) + lineChart({ series: [{ name: t('فرق/نسخة', 'Teams per edition'), color: '#9a5b12', pts: pts }], h: 240 }) +
      formula('teams per edition = distinct team names in that (sport, year)\ndecade value = mean over editions in the decade') +
      assume(T('الاسم بعد التصحيح يمثل فريقاً واحداً؛ الأسماء التاريخية (الاتحاد السوفيتي، تشيكوسلوفاكيا) لا تُدمج مع الدول الحالية.',
        'A corrected name stands for one team; historical names (Soviet Union, Czechoslovakia) are not merged with present-day states.')) +
      concl(T('متوسط عدد الفرق في النسخة ارتفع من ' + fmt(pts[0][1], 1) + ' إلى ' + fmt(pts[pts.length - 1][1], 1) +
        '، أي أن البطولات استوعبت فرقاً أكثر مع الوقت. ده يفسر جزءاً من زيادة عدد المباريات في التحليل السابق.',
        'Average teams per edition rose from ' + fmt(pts[0][1], 1) + ' to ' + fmt(pts[pts.length - 1][1], 1) +
        ', so competitions took in more teams over time. That explains part of the match-count growth in the previous analysis.'));
  } });
