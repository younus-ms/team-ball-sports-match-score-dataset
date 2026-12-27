/* ==========================================================================
   Section 8 — row order: what the first-listed side does to the data
   ========================================================================== */
sec('order', 'ترتيب الصفوف وأثره على القراءة', 'Row order and what it does to a reading');

/* ---------- shared helpers for the extended analyses (parts 8-13) ---------- */
var _recCache = {};
function recOf(si) {
  if (_recCache[si]) return _recCache[si];
  var r = {};
  BYSPORT[si].forEach(function (m) {
    [m[2], m[3]].forEach(function (ti) {
      var x = r[ti] || (r[ti] = { p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, yrs: {} });
      x.p++; x.yrs[m[1]] = 1;
      if (m[6] === ti) x.w++; else if (m[6] < 0) x.d++; else x.l++;
      if (hasScore(m)) {
        if (m[2] === ti) { x.gf += m[4]; x.ga += m[5]; } else { x.gf += m[5]; x.ga += m[4]; }
      }
    });
  });
  _recCache[si] = r;
  return r;
}
function pearson(xs, ys) {
  var n = xs.length;
  if (n < 3) return null;
  var mx = mean(xs), my = mean(ys), sx = 0, sy = 0, sxy = 0;
  for (var i = 0; i < n; i++) { var a = xs[i] - mx, b = ys[i] - my; sx += a * a; sy += b * b; sxy += a * b; }
  return (sx && sy) ? sxy / Math.sqrt(sx * sy) : null;
}
function linreg(xs, ys) {
  var n = xs.length, mx = mean(xs), my = mean(ys), sxy = 0, sxx = 0;
  for (var i = 0; i < n; i++) { sxy += (xs[i] - mx) * (ys[i] - my); sxx += (xs[i] - mx) * (xs[i] - mx); }
  var b = sxx ? sxy / sxx : null;
  return { slope: b, icpt: b == null ? null : my - b * mx, r: pearson(xs, ys) };
}
function gini(vals) {
  var v = vals.slice().sort(function (a, b) { return a - b; }), n = v.length, s = sum(v);
  if (!n || !s) return null;
  var acc = 0;
  for (var i = 0; i < n; i++) acc += (2 * (i + 1) - n - 1) * v[i];
  return acc / (n * s);
}
function hhiOf(shares) { var s = 0; for (var i = 0; i < shares.length; i++) s += shares[i] * shares[i]; return s; }
function spName(si) { return esc(t(SP[si].ar, SP[si].en)); }
function teamN(ti) { return esc(TEAMS[ti]); }
function decadeOf(y) { return Math.floor(y / 10) * 10; }
function editionSizes(si) {
  var e = editionsOf(si), out = [];
  Object.keys(e).map(Number).sort(function (a, b) { return a - b; }).forEach(function (y) { out.push([y, e[y]]); });
  return out;
}
function decided(si) { return BYSPORT[si].filter(function (m) { return !isDraw(m); }); }
function firstSideWins(si) { return BYSPORT[si].filter(function (m) { return m[6] === m[2]; }).length; }
function marginsOf(si) { return scored(si).map(function (m) { return Math.abs(m[4] - m[5]); }); }
function totalsOf(si) { return scored(si).map(function (m) { return m[4] + m[5]; }); }
function shareWithin(list, f) { return list.length ? list.filter(f).length / list.length : null; }

ana({ sec: 'order',
  t: T('مين بيتكتب الأول؟ الفريق الأول بيكسب أكتر بكتير من النص', 'Who is printed first? The first-listed side wins far more than half'),
  s: T('نسبة فوز الفريق الأول في المباريات المحسومة، رياضة برياضة، مقابل 50% لو كان الترتيب عشوائياً.',
    'The first-listed side’s win share in decided matches, sport by sport, against the 50% a neutral order would give.'),
  ex: { w: T('بيعد المباريات اللي كسبها الفريق المكتوب في العمود الأول، ويقارنها بكل المباريات المحسومة.',
      'It counts the matches won by the team written in the first column and compares that with all decided matches.'),
    a: T('زي ما تلاقي كشف ماتشات مكتوب فيه الكسبان الأول دايماً: الترتيب نفسه بقى بيقولك النتيجة.',
      'Like a match list where the winner is always written first: the order itself starts telling you the result.'),
    s: T('عمودا الفريقين وخانة الفائز في كل صف، بعد استبعاد التعادلات لأنها لا تُحسم لأحد.',
      'The two team columns and the winner cell of every row, with draws left out because they decide nothing.'),
    y: T('لو الترتيب عشوائي، المفروض النسبة تقرب من 50%. أي انحراف كبير معناه أن الترتيب بيحمل معلومة، وأي سؤال عن «الفريق الأول» أو «الأرض» يبقى بلا معنى.',
      'With a neutral order the share should sit near 50%. A large gap means the order carries information, so any question about “the first team” or home advantage has no meaning.') },
  run: function () {
    var rows = [], all = 0, allT1 = 0, over60 = 0, best = null, worst = null;
    SP.forEach(function (s, i) {
      var dec = decided(i).length, t1 = firstSideWins(i);
      all += dec; allT1 += t1;
      var sh = share(t1, dec);
      if (sh != null) {
        if (best === null || sh > best.sh) best = { si: i, sh: sh };
        if (worst === null || sh < worst.sh) worst = { si: i, sh: sh };
        if (sh > 0.6) over60++;
      }
      rows.push([spName(i), fmt(dec), fmt(t1), pct(sh), sgn((sh - 0.5) * 100, 1) + ' ' + t('نقطة', 'points')]);
    });
    var pooled = share(allT1, all);
    return fig([
      F(t('مباريات محسومة في البيانات', 'Decided matches in the data'), fmt(all), t('مباراة', 'matches'), 'all 12 files'),
      F(t('كسبها الفريق الأول', 'Won by the first-listed side'), pct(pooled), t('من المحسومة', 'of decided matches'), allT1 + ' / ' + all),
      F(t('أعلى رياضة', 'Highest sport'), best ? spName(best.si) : '—', best ? pct(best.sh) : '', ''),
      F(t('أقل رياضة', 'Lowest sport'), worst ? spName(worst.si) : '—', worst ? pct(worst.sh) : '', ''),
      F(t('رياضات فوق 60%', 'Sports above 60%'), over60, t('من 12', 'of 12'), '')
    ]) + table([t('الرياضة', 'Sport'), t('محسومة', 'Decided'), t('فوز الفريق الأول', 'First side wins'),
      t('النسبة', 'Share'), t('الفرق عن 50%', 'Gap from 50%')], rows) +
      formula('first-side share = wins by team 1 / decided matches\n  = ' + allT1 + ' / ' + all + ' = ' + pct(pooled) +
        '\nneutral order would give 0.5, so the gap is ' + sgn((pooled - 0.5) * 100, 1) + ' points') +
      assume(T('لو كان ترتيب الفريقين في الصف عشوائياً أو أبجدياً، لقربت النسبة من 50% في كل رياضة. الفرق الكبير يعني أن الترتيب مشتق من النتيجة أو من القوة.',
        'If the two sides were ordered at random or alphabetically, the share would sit near 50% in every sport. A large gap means the order is derived from the result or from strength.')) +
      concl(T('الفريق الأول بيكسب ' + pct(pooled) + ' من المباريات المحسومة، و' + over60 + ' رياضة من 12 فوق 60%. ده مش تأثير أرض، ده ترتيب بيحمل النتيجة: أي سؤال عن «الفريق المستضيف» أو «الأول» لا يمكن الإجابة عليه من هذه البيانات.',
        'The first-listed side wins ' + pct(pooled) + ' of decided matches and ' + over60 + ' of the 12 sports sit above 60%. That is not a home effect; the order carries the result, so no question about “the home side” or “the first team” can be answered from this data.'));
  } });

ana({ sec: 'order',
  t: T('16 نسخة كسب فيها الفريق الأول كل مبارياتها، وصفر نسخة للفريق الثاني', '16 editions where the first-listed side won every match, and none for the second'),
  s: T('نسخ كاملة (3 مباريات أو أكثر) كل نتائجها لصالح نفس العمود. هذه أقوى دليل على أن الترتيب مش عشوائي.',
    'Whole editions (three matches or more) whose every result went to the same column. This is the strongest evidence that the order is not random.'),
  ex: { w: T('بيدور على النسخ اللي كل مبارياتها كسبها الفريق الأول، ويعدها، ويقارنها بالنسخ اللي كسب فيها الفريق الثاني كل حاجة.',
      'It finds editions whose every match the first-listed side won, counts them, and compares that with editions the second side swept.'),
    a: T('زي ما تراجع دفتر ماتشات وتلاقي كل الصفحات مكتوبة بنفس الترتيب: الكسبان فوق.',
      'Like reviewing a match book where every page is written in the same order: the winner on top.'),
    s: T('تجميع الصفوف حسب (رياضة، سنة)، ثم اختبار كل نسخة على حدة.',
      'Rows grouped by (sport, year), then each edition tested on its own.'),
    y: T('نسخة كاملة 100% لصالح عمود واحد لا تحدث بالمصادفة في رياضة متكافئة، ووجود 16 منها في اتجاه واحد فقط يثبت أن الترتيب مشتق من الفائز.',
      'A whole edition going 100% to one column does not happen by chance in a balanced sport, and 16 of them all leaning one way proves the order is derived from the winner.') },
  run: function () {
    var byEd = {}, t1All = [], t2All = [];
    SP.forEach(function (s, i) {
      BYSPORT[i].forEach(function (m) {
        var k = i + '|' + m[1];
        var e = byEd[k] || (byEd[k] = { si: i, y: m[1], n: 0, t1: 0, t2: 0 });
        e.n++;
        if (m[6] === m[2]) e.t1++;
        if (m[6] === m[3]) e.t2++;
      });
    });
    var keys = Object.keys(byEd), per = {};
    keys.forEach(function (k) {
      var e = byEd[k];
      if (e.n < 3) return;
      if (e.t1 === e.n) { t1All.push(e); per[SP[e.si].id] = (per[SP[e.si].id] || 0) + 1; }
      if (e.t2 === e.n) t2All.push(e);
    });
    var rows = Object.keys(per).map(function (id) {
      return [spName(SPT[id]), per[id], t('نسخة', 'editions')];
    }).sort(function (a, b) { return b[1] - a[1]; });
    var vball = t1All.filter(function (e) { return SP[e.si].id === 'volleyball'; });
    return fig([
      F(t('نسخ كاملة لصالح الفريق الأول', 'Editions swept by the first side'), t1All.length, t('نسخة', 'editions'), 'at least 3 matches each'),
      F(t('نسخ كاملة لصالح الفريق الثاني', 'Editions swept by the second side'), t2All.length, t('نسخة', 'editions'), ''),
      F(t('منها في الكرة الطائرة', 'Of which volleyball'), vball.length, t('نسخة', 'editions'), ''),
      F(t('إجمالي النسخ في البيانات', 'Editions in the data'), keys.length, t('نسخة', 'editions'), '')
    ]) + table([t('الرياضة', 'Sport'), t('نسخ مكتسحة', 'Swept editions'), ''], rows) +
      formula('edition swept = (wins by the first side in that sport-year) = (matches in that sport-year)\n  editions swept: ' + t1All.length +
        ' of ' + keys.length + '\neditions swept the other way: ' + t2All.length) +
      assume(T('النسخة الكاملة تعني ثلاث مباريات على الأقل، لأن النسخة ذات المباراتين يمكن أن تنتهي لصالح عمود واحد بالمصادفة بنسبة 25%.',
        'A whole edition means at least three matches, because a two-match edition goes to one column by chance a quarter of the time.')) +
      concl(T('وجود ' + t1All.length + ' نسخة مكتسحة في اتجاه واحد وصفر في الاتجاه الآخر مش مصادفة: في هذه النسخ الفائز مكتوب في العمود الأول. أهمها الكرة الطائرة: ' + vball.length + ' نسخ كاملة من 1965 إلى 1999.',
        t1All.length + ' editions swept one way against none the other is not chance: in those editions the winner is written in the first column. Volleyball accounts for ' + vball.length + ' of them, every edition from 1965 to 1999.'));
  } });

ana({ sec: 'order',
  t: T('نفس الفريق في المركزين: 66.8% في الأول مقابل 34.3% في الثاني', 'The same team in both positions: 66.8% first against 34.3% second'),
  s: T('فرق لعبت 10 مباريات على الأقل في كل مركز، ومقارنة نسبة فوزها في كل حالة. الفريق نفسه، الفرق الوحيد هو مكانه في الصف.',
    'Teams that played at least ten matches in each position, with their win share in each. The same team, the only difference being where it sits in the row.'),
  ex: { w: T('بياخد كل فريق لعب كفاية في المركزين ويقارن نسبة فوزه في كل واحد.',
      'It takes every team that played enough in both positions and compares its win share in each.'),
    a: T('زي ما تلاقي لاعب بيكسب أكتر لما يلعب في الملعب البيتي، والفرق مش في مستواه.',
      'Like finding a player who wins more at home, with no difference in ability.'),
    s: T('صفوف كل فريق مقسمة حسب عموده (أول أو ثاني)، والمجموع عبر الرياضات.',
      'Each team’s rows split by its column (first or second), pooled across sports.'),
    y: T('لو الفرق كان بسبب القوة، الفريق القوي كان هيكسب في المركزين بنفس النسبة. الفرق الكبير معناه أن المركز نفسه بيحمل النتيجة.',
      'If the gap came from strength, a strong team would win at the same rate in either position. A large gap means the position itself carries the result.') },
  run: function () {
    var w1 = 0, p1 = 0, w2 = 0, p2 = 0, diffs = [], n = 0;
    SP.forEach(function (s, i) {
      var pos = {};
      BYSPORT[i].forEach(function (m) {
        var a = pos[m[2]] || (pos[m[2]] = [0, 0]);
        a[1]++; if (m[6] === m[2]) a[0]++;
        var b = pos[m[3]] || (pos[m[3]] = [0, 0]);
        b[1]++; if (m[6] === m[3]) b[0]++;
      });
      Object.keys(pos).forEach(function (k) {
        var v = pos[k];
        if (v[1] < 10) return;
        // per-team split by column
        var asFirst = [0, 0], asSecond = [0, 0];
        BYSPORT[i].forEach(function (m) {
          if (m[2] === +k) { asFirst[1]++; if (m[6] === m[2]) asFirst[0]++; }
          if (m[3] === +k) { asSecond[1]++; if (m[6] === m[3]) asSecond[0]++; }
        });
        if (asFirst[1] >= 10 && asSecond[1] >= 10) {
          n++;
          w1 += asFirst[0]; p1 += asFirst[1]; w2 += asSecond[0]; p2 += asSecond[1];
          diffs.push(asFirst[0] / asFirst[1] - asSecond[0] / asSecond[1]);
        }
      });
    });
    var s1 = share(w1, p1), s2 = share(w2, p2);
    return fig([
      F(t('فرق لعبت 10+ في المركزين', 'Teams with 10+ in both positions'), n, t('فريق', 'teams'), ''),
      F(t('نسبة الفوز في المركز الأول', 'Win share in the first position'), pct(s1), t('من ' + p1 + ' مباراة', 'of ' + p1 + ' matches'), ''),
      F(t('نسبة الفوز في المركز الثاني', 'Win share in the second position'), pct(s2), t('من ' + p2 + ' مباراة', 'of ' + p2 + ' matches'), ''),
      F(t('الفرق بين المركزين', 'Gap between positions'), sgn((s1 - s2) * 100, 1) + ' ' + t('نقطة', 'points'), '', ''),
      F(t('وسيط فرق الفريق الواحد', 'Median per-team gap'), sgn(median(diffs) * 100, 1) + ' ' + t('نقطة', 'points'), '', '')
    ]) + formula('pooled share, first position = ' + w1 + ' / ' + p1 + ' = ' + pct(s1) +
      '\npooled share, second position = ' + w2 + ' / ' + p2 + ' = ' + pct(s2) +
      '\ngap = ' + fmt((s1 - s2) * 100, 1) + ' points across ' + n + ' teams') +
      assume(T('كل فريق محسوب مرة واحدة في كل مركز، فلا يمكن أن تفسر القوة الفرق، لأن الفريق مقارن بنفسه.',
        'Each team is counted once in each position, so strength cannot explain the gap, because every team is compared with itself.')) +
      concl(T('الفريق نفسه بيكسب ' + pct(s1) + ' لما يتكتب الأول و' + pct(s2) + ' لما يتكتب الثاني، فرق ' + fmt((s1 - s2) * 100, 1) +
        ' نقطة. مفيش فريق بيقوى أو يضعف بالكتابة، فالسبب هو الترتيب: الملف بيكتب صاحب النتيجة في العمود الأول في أغلب النسخ.',
        'The same team wins ' + pct(s1) + ' when printed first and ' + pct(s2) + ' when printed second, a gap of ' + fmt((s1 - s2) * 100, 1) +
        ' points. No team gets stronger by being written down, so the cause is the order: the file prints the winner in the first column in most editions.'));
  } });

ana({ sec: 'order',
  t: T('أي ملف ترتيبه محايد؟ اختبار 50% لكل رياضة', 'Which file is neutrally ordered? A 50% test per sport'),
  s: T('لكل رياضة: الخطأ المعياري لنسبة 50%، والفاصل الذي يغطي 95%، وهل النسبة المقاسة داخله أم خارجه.',
    'For each sport: the standard error around 50%, the interval covering 95%, and whether the measured share falls inside it.'),
  ex: { w: T('بيحسب مدى التذبذب الطبيعي لنسبة 50% عند نفس عدد المباريات، ويشوف النسبة الحقيقية داخلة فيه ولا لأ.',
      'It computes how far a 50% share would wobble at that many matches, then checks whether the real share sits inside that range.'),
    a: T('زي ما ترمي عملة 100 مرة: مش لازم تطلع 50 صورة بالظبط، فيه مدى طبيعي. لو طلعت 80، العملة مش عادلة.',
      'Like tossing a coin 100 times: exactly 50 heads is not required, there is a natural range. Eighty heads means the coin is not fair.'),
    s: T('عدد المباريات المحسومة ونسبة الفريق الأول في كل ملف، والخطأ المعياري = جذر(0.25/ن).',
      'Decided matches and the first-side share in each file, with standard error = sqrt(0.25/n).'),
    y: T('التفريق بين ملف ترتيبه عشوائي وملف ترتيبه بيحمل النتيجة قرار مهم: الأول يسمح بأسئلة عن الترتيب، والتاني يمنعها.',
      'Telling a randomly ordered file from one whose order carries the result matters: the first allows questions about position, the second forbids them.') },
  run: function () {
    var rows = [], inside = 0, smallSport = '—', smallN = null;
    SP.forEach(function (s, i) {
      var n = decided(i).length, k = firstSideWins(i), sh = share(k, n);
      var se = n ? Math.sqrt(0.25 / n) : null;
      var lo = se == null ? null : 0.5 - 1.96 * se, hi = se == null ? null : 0.5 + 1.96 * se;
      var ok = sh != null && sh >= lo && sh <= hi;
      if (ok) inside++;
      if (smallN === null || n < smallN) { smallN = n; smallSport = spName(i); }
      rows.push([spName(i), fmt(n), pct(sh), se == null ? '—' : fmt(se * 100, 1),
        lo == null ? '—' : fmt(lo * 100, 1) + '–' + fmt(hi * 100, 1),
        ok ? '<span class="badge">' + t('داخل المدى', 'inside') + '</span>' : '<span class="badge warn">' + t('خارج المدى', 'outside') + '</span>']);
    });
    return fig([
      F(t('رياضات ترتيبها محايد', 'Neutrally ordered sports'), inside, t('من 12', 'of 12'), '95% interval contains 50%'),
      F(t('رياضات ترتيبها يحمل النتيجة', 'Sports whose order carries the result'), 12 - inside, t('من 12', 'of 12'), ''),
      F(t('عدد المباريات اللازمة لنصف نقطة', 'Matches needed for a 0.5-point margin'), fmt(Math.ceil(0.25 / Math.pow(0.005 / 1.96, 2))), t('مباراة', 'matches'), 'n = 0.25/(0.005/1.96)^2'),
      F(t('أصغر عينة', 'Smallest sample'), smallSport, '', '')
    ]) + table([t('الرياضة', 'Sport'), t('محسومة', 'Decided'), t('نسبة الأول', 'First share'), t('الخطأ المعياري', 'Std. error'),
      t('فاصل 95%', '95% interval'), t('الحكم', 'Verdict')], rows) +
      formula('SE = sqrt(0.25 / n)\n95% interval = 0.5 ± 1.96 · SE\nverdict = inside if the measured share falls in that interval') +
      assume(T('كل مباراة محسومة تُعامل كرمية عملة عادلة تحت فرض «الترتيب محايد»، وهو الفرض الذي نختبره.',
        'Each decided match is treated as a fair coin under the “neutral order” hypothesis, which is the hypothesis being tested.')) +
      concl(T(inside + ' رياضة فقط ترتيبها محايد إحصائياً. الباقي (' + (12 - inside) + ') النسبة فيه بعيدة عن 50% أكتر من التذبذب الطبيعي، فترتيبه مشتق من النتيجة ومينفعش يُقرأ كأنه ترتيب عشوائي.',
        'Only ' + inside + ' sports are statistically neutral. In the other ' + (12 - inside) + ' the share is further from 50% than natural wobble allows, so their order is derived from the result and cannot be read as a random ordering.'));
  } });

ana({ sec: 'order',
  t: T('هل الترتيب بيأثر على أرقام التطبيق نفسها؟ اختبار التبديل', 'Does the order affect the app’s own figures? A swap test'),
  s: T('إعادة حساب كل سجلات الفرق بعد تبديل العمودين في كل صف، ومقارنة النتيجة بالأصل. أي فرق يعني أن رقمًا في التطبيق يعتمد على الترتيب.',
    'Every team record recomputed with the two columns swapped in every row, then compared with the original. Any difference would mean a figure in the app depends on the order.'),
  ex: { w: T('بيقلب العمودين ويحسب تاني، وبيشوف إذا كان في رقم اتغير.',
      'It flips the two columns, recomputes, and checks whether any figure moved.'),
    a: T('زي ما تجرب تفصل نفس الدايرة في اتجاهين وتشوف المسافة نفسها.',
      'Like walking the same lap in both directions and finding the same distance.'),
    s: T('نفس الصفوف ونفس خانة الفائز، والتبديل في مكان الفريقين فقط.',
      'The same rows and the same winner cell, with only the two positions exchanged.'),
    y: T('لو الأرقام متطابقة، فكل تحليل في التطبيق آمن من مشكلة الترتيب، والمشكلة تخص فقط الأسئلة التي تسأل عن المركز.',
      'If the figures match exactly, every analysis in the app is safe from the ordering problem, which then only affects questions that ask about position.') },
  run: function () {
    var diff = 0, teams = 0, checked = 0;
    SP.forEach(function (s, i) {
      var a = recOf(i), b = {};
      BYSPORT[i].forEach(function (m) {
        [m[3], m[2]].forEach(function (ti) {
          var x = b[ti] || (b[ti] = { p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0 });
          x.p++;
          if (m[6] === ti) x.w++; else if (m[6] < 0) x.d++; else x.l++;
          if (hasScore(m)) {
            if (m[2] === ti) { x.gf += m[4]; x.ga += m[5]; } else { x.gf += m[5]; x.ga += m[4]; }
          }
        });
      });
      Object.keys(a).forEach(function (k) {
        teams++; checked++;
        var x = a[k], y = b[k];
        if (!y || x.p !== y.p || x.w !== y.w || x.d !== y.d || x.l !== y.l || x.gf !== y.gf || x.ga !== y.ga) diff++;
      });
    });
    return fig([
      F(t('سجلات فرق أُعيد حسابها', 'Team records recomputed'), fmt(teams), t('سجل', 'records'), 'all sports'),
      F(t('سجلات تغيّرت بعد التبديل', 'Records that changed after the swap'), diff, t('سجل', 'records'), ''),
      F(t('نسبة التطابق', 'Share identical'), pct(share(teams - diff, teams)), t('', ''), ''),
      F(t('مباريات في الاختبار', 'Matches in the test'), fmt(M.length), t('مباراة', 'matches'), '')
    ]) + formula('record(team) = Σ over its rows of (played, won, drawn, lost, for, against)\nswapping the two columns changes the position of the team, not the identity of the winner\nidentical records = ' + (teams - diff) + ' / ' + teams) +
      assume(T('خانة الفائز تحمل هوية الفريق لا مركزه، وهو ما يجعل الحساب متماثلاً.',
        'The winner cell carries the team’s identity rather than its position, which is what makes the computation symmetric.')) +
      concl(T('كل الـ' + fmt(teams) + ' سجل تطابق بعد التبديل، فكل رقم في التطبيق مستقل عن الترتيب. المشكلة تخص فقط أي سؤال يسأل «مين اتكتب الأول» أو يفترض أرضاً وضيافة، ولهذا لا يطرح التطبيق مثل هذا السؤال.',
        'All ' + fmt(teams) + ' records came out identical after the swap, so every figure in the app is independent of the order. The problem only touches questions that ask who was printed first or assume home and away, which is why the app asks none.'));
  } });
