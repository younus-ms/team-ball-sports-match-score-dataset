/* ==========================================================================
   Part 6: sources and method, the last analyses, boot and self-test
   ========================================================================== */
sec('method', 'المصدر والمنهج', 'Source and method');

ana({ sec: 'method',
  t: T('ما لا يمكن الإجابة عليه من هذا المصدر', 'What this source cannot answer'),
  s: T('الأسئلة الشائعة التي تبدو ممكنة ولا تملك البيانات جوابها.',
    'Common questions that look answerable but that this data cannot settle.'),
  ex: { w: T('بيسرد الحقول الغائبة عن الملفات ويحولها إلى أسئلة لا يمكن الإجابة عليها.',
      'It lists the fields the files do not carry and turns them into questions that cannot be answered.'),
    a: T('زي ما تدور على تاريخ الميلاد في شهادة مكتوب فيها الاسم والدرجات بس.',
      'Like looking for a date of birth on a certificate that only lists a name and marks.'),
    s: T('أعمدة الملفات الاثني عشر: سنة النسخة، الفريقان، النتيجتان، الفائز — لا شيء غير ذلك.',
      'The columns of the twelve files: edition year, the two teams, the two scores, the winner — nothing else.'),
    y: T('قول «البيانات لا تحوي ذلك» أهم من رقم مخترع، وده أساس الثقة في كل ما سبق.',
      'Saying “the data does not hold that” matters more than an invented number, and it is what makes everything above trustworthy.') },
  run: function () {
    return fig([
      F(t('تاريخ المباراة', 'Match date'), t('غير موجود', 'not present'), t('السنة فقط', 'year only'), 'columns checked'),
      F(t('الملعب أو البلد المستضيف', 'Venue or host'), t('غير موجود', 'not present'), t('', ''), ''),
      F(t('اللاعبون أو الهدّافون', 'Players or scorers'), t('غير موجود', 'not present'), t('', ''), ''),
      F(t('الدور (مجموعات / إقصائي)', 'Stage (group / knockout)'), t('غير موجود', 'not present'), t('', ''), ''),
      F(t('الأشواط والأوقات', 'Sets and times'), t('غير موجود', 'not present'), t('', ''), '')
    ]) + formula('available columns = {edition year, team 1, team 2, score 1, score 2, winner}\nmissing fields = 5 of the usual match descriptors') +
      assume(T('غياب حقل يعني استحالة السؤال، وليس صفراً. لا يوجد أي استنتاج عن الملعب أو اللاعب من هذه البيانات.',
        'A missing field makes the question impossible; it does not mean zero. Nothing here infers venue or players.')) +
      concl(T('لا يمكن من هذه البيانات معرفة من سجّل، ولا أين لُعبت المباراة، ولا في أي دور، ولا في أي يوم. أي جواب على ذلك سيكون من خارج المصدر، ولهذا لا يقدمه التطبيق.',
        'This data cannot say who scored, where a match was played, in which round, or on what day. Any answer to that would come from outside the source, which is why the app does not give one.'));
  } });

function viewSources() {
  var I = D.issues;
  var h = '<h1>' + t('المصادر والمنهج', 'Sources and method') + '</h1>';

  h += '<div class="card"><h3>' + t('المصدر', 'The source') + '</h3>' +
    '<p><b>' + t('العنوان', 'Title') + ':</b> Match score dataset for team ball sports — Data in Brief 55 (2024) 110625.</p>' +
    '<p><b>' + t('المؤلفون', 'Authors') + ':</b> Thaksheel Alleck, Tommaso Giovannelli, Luis Nunes Vicente, Roman Mitchell, Ori Remen (Lehigh University).</p>' +
    '<p><b>DOI:</b> <span class="ltr">10.1016/j.dib.2024.110625</span> · <b>PMID:</b> 39006355 · <b>PMCID:</b> PMC11239472</p>' +
    '<p><b>' + t('البيانات', 'The data') + ':</b> Mendeley Data, <span class="ltr">DOI 10.17632/2pt4vmyf27.2</span>, version 2, ' +
    t('نُشرت في 15 مايو 2024', 'published 15 May 2024') + '. ' + t('النسخة 1 نُشرت في 5 أبريل 2024 ولم تُستخدم هنا.', 'Version 1 (5 April 2024) was not used.') + '</p>' +
    '<p><b>' + t('مسار التنزيل المستخدم', 'Download path used') + ':</b> <span class="ltr">https://data.mendeley.com/public-api/zip/2pt4vmyf27/download/2</span> — ' +
    t('تنزيل مباشر من الموقع الرسمي للمصدر، بتاريخ 26 ديسمبر 2026. لم تُستخدم أي مرآة أو ناشر آخر.',
      'direct download from the source’s own site on 26 December 2026. No mirror or other publisher was used.') + '</p>' +
    '<p><b>' + t('الحجم', 'Size') + ':</b> 12 ' + t('ملف CSV، 47,211 بايت في ملف مضغوط واحد، 6,115 صفاً.', 'CSV files, 47,211 bytes in one zip, 6,115 rows.') + '</p>' +
    '<p><b>' + t('طريقة الجمع الأصلية', 'Original collection') + ':</b> ' + t('سحب آلي (web scraping) من 161 صفحة ويكيبيديا تغطي نسخ البطولات المختارة.',
      'web scraping of 161 Wikipedia pages covering the selected competition editions.') + '</p></div>';

  h += '<div class="card"><h3>' + t('الترخيص بالحرف', 'The licence, exactly') + '</h3>' +
    '<p>' + badge('CC BY 4.0') + ' <b>' + t('المصدر', 'Source') + ':</b> ' + t('البيانات مرخصة بموجب Creative Commons Attribution 4.0 International.',
      'The dataset is licensed under Creative Commons Attribution 4.0 International.') + '</p>' +
    '<p class="small">' + t('نص الترخيص كما نشره المستودع: «يمكنك مشاركة هذه البيانات ونسخها وتعديلها بشرط نسب العمل إلى صاحبه، وإعطاء رابط للترخيص، وبيان ما إذا أُجريت تغييرات، ولكن ليس بأي طريقة توحي بأن صاحب الحقوق يؤيدك أو يؤيد استخدامك. قد تكون هناك حاجة لإذن إضافي لأي محتوى داخل البيانات يخص طرفاً ثالثاً.»',
      'The repository’s own wording: “You can share, copy and modify this dataset so long as you give appropriate credit, provide a link to the CC BY license, and indicate if changes were made, but you may not do so in a way that suggests the rights holder has endorsed you or your use of the dataset. Note that further permission may be required for any content within the dataset that is identified as belonging to a third party.”') + '</p>' +
    '<p><b>' + t('الاستخدام التجاري', 'Commercial use') + ':</b> ' + t('مسموح بموجب CC BY 4.0 مع نسب العمل وبيان التغييرات. لا يضيف الترخيص أي قيد تجاري. القيد الوحيد هو عدم الإيحاء بتأييد أصحاب الحقوق، وأي محتوى طرف ثالث داخل البيانات قد يحتاج إذناً منفصلاً — والبيانات مسحوبة من ويكيبيديا، والمقال نفسه يذكر أن البيانات المسحوبة غير محمية بحقوق نشر.',
      'permitted under CC BY 4.0 with attribution and a statement of changes. The licence adds no commercial restriction. The limits are: do not imply endorsement by the rights holder, and any third-party content inside the dataset may need separate permission — the data was scraped from Wikipedia, and the article states the scraped data is non-copyrighted.') + '</p>' +
    '<p><b>' + t('التغييرات التي أجراها هذا التطبيق', 'Changes this app made') + ':</b> ' + t('إصلاح 72 صفاً في خانة الفائز، وتوحيد أسماء الفرق (بما فيها 5 أسماء كانت ستقسم سجل فريق إلى سجلين)، وقراءة 1 خانة نتيجة بلاحقة، ووسم 7 مباريات مُمنوحة (فورفيت) واستبعادها من حسابات النقاط. كل تغيير معدود أدناه. لم يُحذف أي صف ولم يُضف أي صف.',
      '72 winner cells corrected, team names unified (including five names that would otherwise split one team’s record in two), 1 suffixed score cell parsed, and 7 awarded (forfeit) results flagged and kept out of every scoring calculation. Every change is counted below. No row was deleted and no row was added.') + '</p></div>';

  h += '<div class="card"><h3>' + t('أخطاء البيانات التي وُجدت وأُصلحت', 'Data errors found and handled') + '</h3>' +
    table([t('النوع', 'Type'), t('العدد', 'Count'), t('ما تم', 'What was done')], [
      [t('عمودا النتيجة والفريق مقلوبان في العنوان', 'Score and team columns swapped in the header'),
        I.header_swap_file || 0, t('قُرئت الأعمدة بمحتواها لا بعنوانها (7 ملفات)', 'columns read by content, not by label (7 files)')],
      [t('خانة الفائز تخالف النتيجة', 'Winner cell contradicts the score'), I.winner_conflict || 0,
        t('اعتُمدت النتيجة وصُحح الفائز', 'the score was followed and the winner corrected')],
      [t('نتيجة متعادلة باسم فريق', 'Level score naming a team'), I.drawn_with_winner_label || 0,
        t('سُجلت تعادلاً', 'recorded as a draw')],
      [t('مسافات زائدة في الأسماء', 'Stray spaces in names'), I.whitespace || 0, t('أُزيلت', 'removed')],
      [t('اسم بديل لنفس الدولة', 'Alias of the same country'), I.alias || 0, t('وُحّد', 'unified')],
      [t('اسم فريق مبتور', 'Truncated team name'), I.truncated_name || 0, t('أُكمل من نفس الرياضة', 'completed from the same sport')],
      [t('اسم لم يمكن حله', 'Name that could not be resolved'), I.unresolved_name || 0, t('تُرك كما هو ومستبعد من جداول الدول', 'left as published, excluded from country tables')],
      [t('نفس الفريق في الطرفين', 'Same team on both sides'), I.same_team_twice || 0, t('مُعلَّم ومستبعد من إحصاءات الفريق', 'flagged and excluded from team statistics')],
      [t('نتيجة بلاحقة نصية', 'Score with a text suffix'), I.score_suffix || 0, t('قُرئ الرقم وحُفظت اللاحقة', 'the number was read and the suffix kept as a flag')],
      [t('اسم فيه مسافة ناقصة', 'Name with a missing space'), I.missing_space || 0, t('أُكمل من نفس الرياضة', 'completed from the same sport')],
      [t('اسم مكرر مرتين في خلية', 'Name printed twice in one cell'), I.doubled_name || 0, t('أُخذ مرة واحدة', 'taken once')],
      [t('اسم رسمي بديل لنفس المنتخب', 'Alternative official name of the same side'), I.alt_name || 0, t('وُحّد', 'unified')],
      [t('اسم مختلف في رياضة واحدة', 'A name used in one sport only'), I.sport_alias || 0, t('وُحّد داخل تلك الرياضة فقط', 'unified inside that sport only')],
      [t('حروف كبيرة/صغيرة في الاسم', 'Upper and lower case in one name'), I.case_variant || 0, t('وُحّد مع الاسم المعروف', 'unified with the known spelling')],
      [t('نتيجة مستحيلة (فورفيت)', 'Impossible scoreline (forfeit)'), I.forfeit_score || 0,
        t('مُعلَّمة ومستبعدة من حساب النقاط، ومحسوبة في المباريات والانتصارات', 'flagged, excluded from scoring, kept in match and win counts')],
      [t('نتيجة أشواط مستحيلة في الكرة الطائرة', 'Impossible set score in volleyball'), I.impossible_set_score || 0,
        t('مُعلَّمة كما نُشرت ولم تُصحح، وكلها 3-6 أو 4-7 في نسخ 2003 و2007 و2011', 'flagged as published and not corrected; all are 3-6 or 4-7 in the 2003, 2007 and 2011 editions')],
      [t('اسم فائز مبتور', 'Truncated winner name'), I.winner_prefix || 1, t('حُلّ من اسمي الفريقين', 'resolved from the two team names')],
      [t('مباريات بلا نتيجة (كريكيت)', 'Matches with no result (cricket)'), (I.no_result || 0) + (I.no_score_draw || 0),
        t('تُحسب لعباً ولا تُحسب فوزاً', 'counted as played, not as a win')],
      [t('بطولتان في ملف واحد: رجال وسيدات', 'Two tournaments in one file: men’s and women’s'), bbMixedRows().length,
        t('صفوف من بطولة السيدات في 1976 و1980 و1984 و2004 داخل ملف كرة السلة؛ باقية كما نُشرت، ومُعلَّمة في قسم الفرق', 'women’s-tournament rows in 1976, 1980, 1984 and 2004 inside the basketball file; kept as published and flagged in the teams section')]
    ]) +
    '<h4 style="margin-top:14px">' + t('قواعد توحيد الأسماء', 'Name rules applied') + '</h4>' +
    table([t('كما في المصدر', 'As published'), t('كما في التطبيق', 'As used here')],
      Object.keys(D.aliasMap).concat(Object.keys(D.truncMap)).map(function (k) {
        return ['<span class="ltr">' + esc(k) + '</span>', '<span class="ltr">' + esc(D.aliasMap[k] || D.truncMap[k]) + '</span>'];
      }).concat((D.nameFixes || []).map(function (r) {
        return ['<span class="ltr">' + esc(r[0]) + '</span>', '<span class="ltr">' + esc(r[1]) + '</span> — ' + esc(r[2])];
      }))) +
    '<p class="small">' + t('الأسماء التاريخية تبقى منفصلة: الاتحاد السوفيتي، رابطة الدول المستقلة، الفريق الموحد، اللجنة الأولمبية الروسية، تشيكوسلوفاكيا، يوغوسلافيا (ثلاثة أسماء لدول مختلفة)، ألمانيا الشرقية والغربية، زائير، الهند الشرقية الهولندية، ساموا الغربية. لا تُدمج مع الدول الحالية.',
      'Historical names stay separate: Soviet Union, CIS, Unified Team, ROC, Czechoslovakia, Yugoslavia (three different states), East and West Germany, Zaire, Dutch East Indies, Western Samoa. They are not merged with present-day states.') + '</p>' +
    '<p class="small">' + t('ويستثنى من جداول الدول اسم «West Indies» لأنه منتخب يضم عدة دول، لا دولة واحدة.',
      '“West Indies” is also excluded from country tables because it is a composite side of several countries, not one country.') + '</p></div>';

  h += '<div class="card"><h3>' + t('اكتشاف مهم: ترتيب الفريقين في الصف ليس عشوائياً', 'An important finding: the order of the two sides in a row is not neutral') + '</h3>' +
    '<p class="small">' + t('الفريق المكتوب أولاً يكسب أغلب المباريات المحسومة، وفي 16 نسخة كاملة لم يكسب الفريق الثاني ولا مباراة. الخلاصة أن الملف يكتب الفائز أو الأقوى في العمود الأول، فأي سؤال عن «الفريق الأول» أو «الأرض والضيافة» لا يمكن الإجابة عليه من هذه البيانات، ولهذا لا يطرحه التطبيق.',
      'The side printed first wins most decided matches, and in 16 whole editions the second side did not win a single match. The file prints the winner or the stronger side in the first column, so no question about “the first team” or home advantage can be answered from this data, which is why the app asks none.') + '</p>' +
    fig([
      F(t('مباريات محسومة', 'Decided matches'), fmt(D.orderCheck.decided), t('مباراة', 'matches'), 'all 12 files'),
      F(t('كسبها الفريق الأول', 'Won by the first side'), pct(D.orderCheck.share), t('من المحسومة', 'of decided'), D.orderCheck.first + ' / ' + D.orderCheck.decided),
      F(t('نسخ كاملة لصالح الأول', 'Editions swept by the first side'), D.orderCheck.swept1, t('نسخة', 'editions'), '3+ matches each'),
      F(t('نسخ كاملة لصالح الثاني', 'Editions swept by the second side'), D.orderCheck.swept2, t('نسخة', 'editions'), ''),
      F(t('أعلى رياضة', 'Highest sport'), D.orderCheck.topSport, pct(D.orderCheck.topShare), '')
    ]) +
    '<p class="small">' + t('التفصيل الكامل في التحليلات من 52 إلى 56، بما فيه اختبار 50% لكل رياضة واختبار التبديل الذي يثبت أن أرقام التطبيق كلها لا تتأثر بالترتيب.',
      'The full detail sits in analyses 52 to 56, including a 50% test per sport and a swap test showing that none of the app’s figures depend on the order.') + '</p></div>';

  h += '<div class="card"><h3>' + t('السنوات والنسخ الغائبة، بالاسم', 'Missing years and editions, named') + '</h3>' +
    table([t('الرياضة', 'Sport'), t('ما هو غائب', 'What is missing'), t('التفسير', 'Explanation')],
      SP.filter(function (s) { var g = D.gaps[s.id]; return g && (g.years.length || g.ar); }).map(function (s) {
        var g = D.gaps[s.id];
        return [esc(t(s.ar, s.en)), g.years.length ? iso(g.years.join(', ')) : t('نسخة ناقصة', 'an incomplete edition'), esc(t(g.ar, g.en))];
      })) +
    '<p class="small">' + t('هذه السنوات ليست صفراً في أي رسم أو جدول: هي غائبة تماماً. لا يوجد أي تعويض أو استقراء في التطبيق.',
      'These years are not zeros in any chart or table: they are simply absent. Nothing in the app fills or extrapolates them.') + '</p></div>';

  h += '<div class="card"><h3>' + t('حدود المصدر كما يذكرها', 'Limits the source states') + '</h3><ul class="small">' +
    '<li>' + t('الكريكيت بلا نتائج رقمية لتعقيد نظام حساب النقاط؛ الفائز فقط متاح (474 مباراة).',
      'Cricket carries no numeric scores because of its scoring system; only the winner is available (474 matches).') + '</li>' +
    '<li>' + t('7 مباريات كريكيت «بلا نتيجة» و5 «متروكة» و3 «تعادل» و2 «متعادلة» في المصدر.',
      'Cricket has 7 “no result”, 5 “abandoned”, 3 “draw” and 2 “tied” matches in the source.') + '</li>' +
    '<li>' + t('كل البطولات رجال فقط، وليست دوريات محترفة ولا بطولات جامعية.',
      'All competitions are men’s events, and they are international competitions rather than professional leagues.') + '</li>' +
    '<li>' + t('البيانات مسحوبة من ويكيبيديا، فلا توجد ضمانة مراجعة رسمية لكل نتيجة.',
      'The data was scraped from Wikipedia, so no official review of each result is guaranteed.') + '</li>' +
    '<li>' + t('نسخة الرجبي 2007 تحتوي 8 مباريات فقط مقابل 31–48 في النسخ المجاورة: النسخة ناقصة في هذه البيانات ولم تُكمل.',
      'The 2007 rugby edition holds only 8 matches against 31–48 in neighbouring editions: it is incomplete here and was not filled.') + '</li>' +
    '</ul></div>';

  h += '<div class="card"><h3>' + t('تنزيل البيانات المستخدمة', 'Download the data used') + '</h3>' +
    '<p class="small">' + t('كل ملف هنا هو البيانات بعد التصحيح الذي وصفه الجدول أعلاه، بنفس الأعمدة الأصلية.',
      'Each file is the data after the corrections described above, with the original columns.') + '</p>' +
    '<div class="controls">' + SP.map(function (s, i) {
      return '<button class="dl" type="button" data-csvsport="' + s.id + '">' + esc(t(s.ar, s.en)) + ' (' + BYSPORT[i].length + ')</button>';
    }).join('') + '<button class="dl" type="button" data-csvsport="all">' + t('كل المباريات', 'All matches') + ' (' + M.length + ')</button></div></div>';

  h += '<div class="card"><h3>' + t('كيف يعمل التطبيق', 'How the app works') + '</h3><ul class="small">' +
    '<li>' + t('ملف HTML واحد، بلا أي طلب شبكة وقت التشغيل، وبلا أي مكتبة خارجية. الرسوم مرسومة SVG بخط اليد.',
      'One HTML file, no network request at runtime, no external library. Every chart is hand-written SVG.') + '</li>' +
    '<li>' + t('البيانات مخزنة داخل الملف في لقطة (snapshot) واحدة، وهي المصدر الوحيد لكل رقم.',
      'The data sits inside the file as a single snapshot, which is the only source of every number.') + '</li>' +
    '<li>' + t('كل حساب يُجرى عند العرض من اللقطة نفسها، فالأرقام متسقة بين الشاشات.',
      'Every calculation runs at render time from that snapshot, so the numbers agree across screens.') + '</li>' +
    '<li>' + t('اللغة الافتراضية تُحفظ في المتصفح، والاتجاه RTL في العربية بالكامل.',
      'The default language is stored in the browser, and Arabic switches the whole layout to RTL.') + '</li>' +
    '</ul></div>';
  return h;
}

/* ---------- CSV exports ---------- */
function matchCsvRows(sportId) {
  var out = [['sport', 'edition_year', 'team_1', 'team_2', 'score_1', 'score_2', 'winner', 'flags']];
  M.forEach(function (m) {
    if (sportId !== 'all' && SP[m[0]].id !== sportId) return;
    out.push([SP[m[0]].id, m[1], TEAMS[m[2]], TEAMS[m[3]], m[4] < 0 ? '' : m[4], m[5] < 0 ? '' : m[5],
      m[6] < 0 ? 'draw' : TEAMS[m[6]], m[7]]);
  });
  return out;
}

/* ---------- footer, tabs, language, boot ---------- */
var TABS = [
  { id: 'overview', ar: 'نظرة عامة', en: 'Overview' },
  { id: 'series', ar: 'السلاسل الزمنية', en: 'Series' },
  { id: 'compare', ar: 'المقارنة', en: 'Comparison' },
  { id: 'simulate', ar: 'المحاكاة', en: 'Simulation' },
  { id: 'analyses', ar: 'التحليلات', en: 'Analyses' },
  { id: 'sources', ar: 'المصادر والمنهج', en: 'Sources & method' }
];

function renderTabs() {
  var el = document.getElementById('tabs');
  el.innerHTML = TABS.map(function (tb) {
    return '<button type="button" role="tab" data-tab="' + tb.id + '" aria-selected="' + (state.tab === tb.id) + '">' +
      esc(t(tb.ar, tb.en)) + '</button>';
  }).join('');
}

function renderHead() {
  document.getElementById('appTitle').textContent = t('بيانات مباريات الرياضات الجماعية — تطبيق تحليل ومحاكاة',
    'Team ball sports match scores — analysis and simulation');
  document.getElementById('appSub').textContent = t(
    '6,115 مباراة · 12 رياضة · 161 نسخة · 1924–2023 · ملف واحد يعمل بدون إنترنت',
    '6,115 matches · 12 sports · 161 editions · 1924–2023 · one file, offline');
  document.getElementById('lblDefault').textContent = t('اللغة الافتراضية', 'Default language');
  document.getElementById('defLang').value = state.def;
  document.getElementById('btnAr').setAttribute('aria-pressed', state.lang === 'ar');
  document.getElementById('btnEn').setAttribute('aria-pressed', state.lang === 'en');
  document.documentElement.lang = state.lang;
  document.documentElement.dir = state.lang === 'ar' ? 'rtl' : 'ltr';
}

function renderFoot() {
  document.getElementById('foot').innerHTML =
    '<p>' + t('المصدر: Alleck وآخرون، ورقة بيانات «Match score dataset for team ball sports»، Mendeley Data نسخة 2، رخصة CC BY 4.0. بُني في 26 ديسمبر 2026. كل الأرقام محسوبة من الملفات المنشورة، وكل تصحيح مذكور في شاشة المصادر.',
      'Source: Alleck et al., “Match score dataset for team ball sports”, Mendeley Data version 2, licence CC BY 4.0. Built 26 December 2026. Every number is computed from the published files, and every correction is recorded on the sources screen.') + '</p>' +
    '<p class="ltr small">Alleck, T., Giovannelli, T., Vicente, L. N., Mitchell, R., Remen, O. (2024). Match Score Dataset for Team Ball Sports. Mendeley Data, V2. doi:10.17632/2pt4vmyf27.2</p>';
}

function render() {
  renderHead(); renderTabs(); renderFoot();
  var v = document.getElementById('view');
  if (state.tab === 'overview') v.innerHTML = viewOverview();
  else if (state.tab === 'series') v.innerHTML = viewSeries();
  else if (state.tab === 'compare') v.innerHTML = viewCompare();
  else if (state.tab === 'simulate') v.innerHTML = viewSimulate();
  else if (state.tab === 'analyses') v.innerHTML = viewAnalyses();
  else v.innerHTML = viewSources();
  wire();
}

function setLang(l) {
  state.lang = l;
  try { localStorage.setItem('tbs.lang', l); } catch (e) { }
  render();
}

function wire() {
  var i;
  var tabs = document.querySelectorAll('#tabs button');
  for (i = 0; i < tabs.length; i++) {
    tabs[i].onclick = function () {
      state.tab = this.getAttribute('data-tab');
      if (location.hash !== '#' + state.tab) location.hash = state.tab;
      render();
      window.scrollTo(0, 0);
    };
  }
  document.getElementById('btnAr').onclick = function () { setLang('ar'); };
  document.getElementById('btnEn').onclick = function () { setLang('en'); };
  document.getElementById('defLang').onchange = function () {
    state.def = this.value;
    try { localStorage.setItem('tbs.def', this.value); } catch (e) { }
    setLang(this.value);
  };
  var s;
  if ((s = document.getElementById('serSport'))) s.onchange = function () { state.series.sport = this.value; state.series.team = -1; render(); };
  if ((s = document.getElementById('serMetric'))) s.onchange = function () { state.series.metric = this.value; render(); };
  if ((s = document.getElementById('serTeam'))) s.onchange = function () { state.series.team = +this.value; render(); };
  if ((s = document.getElementById('cmpSport'))) s.onchange = function () { state.cmp.sport = this.value; render(); };
  if ((s = document.getElementById('cmpMetric'))) s.onchange = function () { state.cmp.metric = this.value; render(); };
  if ((s = document.getElementById('simSport'))) s.onchange = function () { state.sim.sport = this.value; state.sim.a = -1; state.sim.b = -1; render(); };
  if ((s = document.getElementById('simA'))) s.onchange = function () { state.sim.a = +this.value; render(); };
  if ((s = document.getElementById('simB'))) s.onchange = function () { state.sim.b = +this.value; render(); };
  if ((s = document.getElementById('simN'))) s.onchange = function () { state.sim.series = +this.value; render(); };
  if ((s = document.getElementById('simPrior'))) s.onchange = function () { state.sim.prior = +this.value; render(); };
  if ((s = document.getElementById('anaQ'))) s.oninput = function () { state.anaQ = this.value; var p = this.selectionStart; render(); var q = document.getElementById('anaQ'); if (q) { q.focus(); q.setSelectionRange(p, p); } };
  var chips = document.querySelectorAll('#anaChips button');
  for (i = 0; i < chips.length; i++) chips[i].onclick = function () { state.anaSec = this.getAttribute('data-sec'); render(); };
  var dl = document.querySelectorAll('[data-csvsport]');
  for (i = 0; i < dl.length; i++) dl[i].onclick = function () {
    var id = this.getAttribute('data-csvsport');
    csvDownload('tbs-' + id + '.csv', matchCsvRows(id));
  };
  if ((s = document.getElementById('serCsv'))) s.onclick = function () {
    var si = SPT[state.series.sport], met = state.series.metric, team = state.series.team;
    var rows = [['sport', 'edition_year', 'matches', 'value', 'measure']];
    editionYears(si).forEach(function (y) {
      rows.push([SP[si].id, y, BYSPORT[si].filter(function (m) { return m[1] === y; }).length,
        seriesValue(si, y, met, team), met]);
    });
    csvDownload('tbs-series-' + SP[si].id + '-' + met + '.csv', rows);
  };
  if ((s = document.getElementById('cmpCsv'))) s.onclick = function () {
    var si = SPT[state.cmp.sport], met = state.cmp.metric;
    var rows = [['team', 'matches', 'wins', 'drawn', 'lost', 'for', 'against', 'win_share', 'measure_value']];
    teamsInSport(si).forEach(function (ti) {
      var r = teamRecord(si, ti);
      rows.push([TEAMS[ti], r.p, r.w, r.d, r.l, r.gf, r.ga, (r.w / r.p).toFixed(4), teamMetric(si, ti, met)]);
    });
    csvDownload('tbs-compare-' + SP[si].id + '-' + met + '.csv', rows);
  };
}

function boot() {
  try { var l = localStorage.getItem('tbs.lang'); if (l === 'ar' || l === 'en') state.lang = l; } catch (e) { }
  try { var d = localStorage.getItem('tbs.def'); if (d === 'ar' || d === 'en') { state.def = d; state.lang = d; } } catch (e) { }
  var h = (location.hash || '').replace('#', '');
  if (h && TABS.some(function (x) { return x.id === h; })) state.tab = h;
  render();
  window.onhashchange = function () {
    var t2 = (location.hash || '').replace('#', '');
    if (t2 && state.tab !== t2) { state.tab = t2; render(); }
  };
}

/* ---------- self-test: every screen, every analysis, both languages ---------- */
function selfTest() {
  var errors = [], out = { screens: [], analyses: 0, langs: [], controls: 0, errors: errors };
  var oldOnError = window.onerror;
  window.onerror = function (msg, src, line, col) { errors.push(msg + ' @' + line + ':' + col); };
  function guard(label, fn) { try { fn(); } catch (e) { errors.push(label + ': ' + e.message); } }
  ['ar', 'en'].forEach(function (lg) {
    out.langs.push(lg);
    guard('setLang ' + lg, function () { state.lang = lg; });
    TABS.forEach(function (tb) {
      guard('screen ' + tb.id + '/' + lg, function () {
        state.tab = tb.id;
        render();
        var v = document.getElementById('view');
        if (!v || v.innerHTML.length < 40) errors.push('empty screen ' + tb.id + '/' + lg);
        out.screens.push(tb.id + ':' + lg);
      });
    });
    guard('analyses/' + lg, function () {
      state.tab = 'analyses'; state.anaSec = 'all'; state.anaQ = '';
      render();
      var cards = document.querySelectorAll('.anacard');
      if (cards.length !== ANA.length) errors.push('analysis cards ' + cards.length + ' != ' + ANA.length + ' (' + lg + ')');
      out.analyses = cards.length;
      for (var i = 0; i < cards.length; i++) {
        var txt = cards[i].textContent || '';
        if (/Error in analysis/.test(txt)) errors.push('analysis error card ' + (i + 1) + '/' + lg);
        if (txt.indexOf('undefined') >= 0) errors.push('undefined text in analysis ' + (i + 1) + '/' + lg);
        if (txt.length < 200) errors.push('short analysis ' + (i + 1) + '/' + lg);
      }
      var html = document.getElementById('view').innerHTML;
      if (html.indexOf('NaN') >= 0) errors.push('NaN in analyses/' + lg);
    });
    guard('explain blocks/' + lg, function () {
      var d = document.querySelectorAll('details.ex');
      if (d.length < 10) errors.push('too few explanation blocks: ' + d.length);
    });
  });
  /* exercise the controls */
  guard('controls', function () {
    state.lang = 'ar'; state.tab = 'series'; render();
    SP.forEach(function (s) {
      SERIES_METRICS.forEach(function (m) {
        state.series.sport = s.id; state.series.metric = m.id;
        var tms = teamsInSport(SPT[s.id]);
        state.series.team = m.id.indexOf('team') === 0 ? (tms[0] == null ? -1 : tms[0]) : -1;
        render(); out.controls++;
        if ((document.getElementById('view').innerHTML || '').indexOf('NaN') >= 0) errors.push('NaN series ' + s.id + '/' + m.id);
      });
    });
    state.tab = 'compare'; render();
    SP.forEach(function (s) {
      CMP_METRICS.forEach(function (m) {
        state.cmp.sport = s.id; state.cmp.metric = m.id; render(); out.controls++;
        if ((document.getElementById('view').innerHTML || '').indexOf('NaN') >= 0) errors.push('NaN compare ' + s.id + '/' + m.id);
      });
    });
    state.tab = 'simulate'; render();
    SP.forEach(function (s) {
      var tms = teamsInSport(SPT[s.id]);
      [1, 3, 5, 7].forEach(function (n) {
        [0.5, 1, 2].forEach(function (pr) {
          state.sim.sport = s.id; state.sim.a = tms[0]; state.sim.b = tms[1] == null ? tms[0] : tms[1];
          state.sim.series = n; state.sim.prior = pr; render(); out.controls++;
          if ((document.getElementById('view').innerHTML || '').indexOf('NaN') >= 0) errors.push('NaN sim ' + s.id + '/' + n + '/' + pr);
        });
      });
    });
    state.tab = 'analyses'; state.anaSec = 'all'; state.anaQ = ''; render();
    SECS.forEach(function (sc) { state.anaSec = sc.id; render(); out.controls++; });
    state.anaQ = 'zzzznomatch'; render();
    if (!/No analysis matches/.test(document.getElementById('view').textContent) && !/مفيش تحليل مطابق/.test(document.getElementById('view').textContent)) errors.push('search filter broken');
    state.anaQ = '';
  });
  window.onerror = oldOnError;
  state.lang = state.def; state.tab = 'overview'; state.anaSec = 'all'; state.anaQ = '';
  render();
  out.ok = errors.length === 0;
  out.counts = { analyses: ANA.length, sections: SECS.length, screens: TABS.length, controls: out.controls };
  window.__SELFTEST__ = out;
  return out;
}
window.__TBS__ = { state: state, ANA: ANA, SECS: SECS, SP: SP, TEAMS: TEAMS, M: M, render: render,
  viewSeries: viewSeries, viewCompare: viewCompare, viewSimulate: viewSimulate, viewOverview: viewOverview,
  selfTest: selfTest, teamRecord: teamRecord, head2head: head2head, seriesProb: seriesProb, seriesValue: seriesValue,
  teamByName: teamByName, editionYears: editionYears, avgTotal: avgTotal, draws: draws, margins: margins };

boot();
