# دليل الكود — CODE-GUIDE

## بالعربي

### الفكرة
التطبيق ملف HTML واحد. البيانات مخزّنة داخله في `<script id="tbs-data" type="application/json">`، وكل الأرقام تُحسب عند العرض من هذه اللقطة، فلا يوجد رقم مكتوب يدوياً في الواجهة. لا يوجد أي طلب شبكة ولا أي مكتبة خارجية.

### البنية
```
TeamBallSports.html
├── <style>        كل التنسيقات (app.css)
├── <header>       الشريط العلوي: العنوان، زر اللغة، اللغة الافتراضية، التبويبات
├── <main #view>   الشاشة الحالية
├── <script id="tbs-data">   اللقطة: meta, sports, teams, matches, editions, issues, gaps, aliasMap
└── <script>       الكود، بترتيب:
      core.js        الحالة، ت()، الأدوات، الوصول للمباريات، الأشكال، عزل الاتجاه
      chart.js       niceTicks, lineChart, barChart, table
      screens-a.js   viewOverview, viewSeries
      screens-b.js   viewCompare, viewSimulate, seriesProb, poissonPmf, solveP, monteCarlo
      ana-core.js    SECS/ANA, viewAnalyses, anaCard, أدوات الحساب المشتركة
      ana-1..ana-6   التحليلات 1–51
      sources.js     viewSources, CSV, التبويبات، boot, selfTest
```

### أجزاء مهمة
- **اللقطة (`snapshot.json`)** ينتجها `build/make_snapshot.py`: يقرأ الـ12 ملف CSV، يصلح العنوان المقلوب، يوحّد الأسماء، يحسم الفائز من النتيجة، ويسجل كل تصحيح في عدّاد. الصف: `[sportIdx, year, team1Idx, team2Idx, score1, score2, winnerIdx(-1 للتعادل), flags]`. الأعلام: 1 = تعارض صُحح، 2 = بلا نتيجة، 4 = لاحقة نصية، 8 = اسم غير محسوب، 16 = نفس الفريق مرتين.
- **`t(ar, en)`** ترجع النص حسب اللغة ثم تمرره على `bidi()` الذي يعزل الأسماء اللاتينية ونطاقات السنين بمحارف U+2066/U+2069 حتى لا يقلب اتجاه النص ترتيبها.
- **`ex({w,a,s,y})`** تبني بلوك «شرح مبسط» مطوياً. كل حقل زوج `T(عربي، إنجليزي)`.
- **`F(label, value, unit, prov)`** صف شكل واحد؛ `fig([...])` يرسمها. `formula()` معادلة، `assume()` افتراض، `concl()` خلاصة.
- **`ana({sec, t, s, ex, run})`** تحليل واحد. `run()` ترجع HTML: `fig(...) + formula(...) + assume(...) + concl(...)`. الترقيم تلقائي بترتيب التسجيل.
- **أدوات القسم 8** (في `ana-7.js`): `recOf(si)` سجل كل فريق في رياضة (مخزَّن مؤقتاً)، `pearson`، `linreg`، `gini`، `hhiOf`، `editionSizes`، `marginsOf`، `totalsOf`، `spName`، `teamN`.
- **أدوات الإسقاط** (في `ana-12.js`): `busiestPair(si)` أكثر ثنائي تقابلاً، `poissonMatch(la, lb)` توزيع بواسون لنتيجة مباراة مع النتيجة الأكثر احتمالاً، و`lcg`/`seriesProb`/`solveP` المشتركة مع شاشة المحاكاة.
- **الأعلام** زادت: 32 = نتيجة إدارية (فورفيت)، 64 = نتيجة أشواط مستحيلة في الكرة الطائرة. `hasScore` تستبعد 32، و`hasAnyScore` ترى كل نتيجة رقمية.
- **`seriesProb(p, n)`** احتمال الفوز بسلسلة الأفضل من n: `Σ C(need−1+k, k) p^need (1−p)^k`. **`monteCarlo`** يستخدم مولّد أرقام ثابت البذرة (LCG، بذرة 20261226) فيتكرر نفس الناتج كل مرة.
- **`selfTest()`** تفتح كل شاشة وكل تحليل في اللغتين وتجرّب كل عناصر التحكم وتجمع الأخطاء في `window.__SELFTEST__`.
- **`window.__TBS__`** تصدير للاختبار الخارجي (الحالة، الدوال، التحليلات) — لا يؤثر على الاستخدام العادي.

### إعادة البناء
```bash
python3 build/make_snapshot.py    # data/*.csv -> build/snapshot.json (rules + order check)
python3 build/build.py            # shell.html + app.css + *.js + snapshot -> TeamBallSports.html
node verify/selftest.js           # الاختبار الذاتي في Chrome
node verify/page-values.js        # قراءة ما تطبعه الصفحة فعلاً (التحليلات + شاشة المحاكاة)
python3 verify/verify.py          # 127 فحصاً مستقلاً مقابل ما طبعه المتصفح
node verify/shots.js              # 16 لقطة شاشة
python3 verify/verify.py          # المقارنة المستقلة (70 فحصاً)
node verify/shots.js              # 12 لقطة
```

### ملاحظات
- الملف يعمل من `file://` مباشرة؛ لا يحتاج سيرفر.
- تنزيل CSV يستخدم Blob محلي، بلا شبكة.
- اللغة الافتراضية تُحفظ في `localStorage` تحت `tbs.def`، واللغة الحالية تحت `tbs.lang`.

---



## ملحق 27 ديسمبر 2026 — كرة السلة: تغطية لا سجل
- `BB_MIXED` في `build/ana-2.js` هو الجدول الوحيد الذي يسمّي صفوف بطولة السيدات داخل ملف كرة السلة (1976 بلغاريا، 1980 المجر، 1984 كوريا الجنوبية، 2004 ست فرق). تقرأه `bbMixedRows()`، ويستخدمه التحليل 15 (تغطية مصر)، والتحليل 40 (الخلط)، وصف جدول أخطاء البيانات في `build/sources.js`.
- التحليل 15 لا يحسب فوزاً ولا خسارة لمصر: يحسب `rows` و`played` و`awarded` ونسبة التغطية مقابل عدد ثابت (`OFF_PLAYED = 39`) موثّق في نص الافتراض بمصدره. لا تضع رقماً رياضياً في هذا التحليل بلا مصدر.
- التحليل 40 يستخدم `hasScore()` لاستبعاد النتائج الإدارية من متوسط النقاط، ويقارن المتوسط معها وبدونها.
- أي تعديل على ملف كرة السلة يجب أن يمر على `verify/verify.py` (فحوص `ana15` و`ana41`) وعلى `verify/selftest.js`.

## English

### The idea
The app is one HTML file. The data sits inside it in `<script id="tbs-data" type="application/json">`, and every number is computed at render time from that snapshot, so no figure in the interface is typed by hand. There is no network request and no external library.

### Layout
```
TeamBallSports.html
├── <style>        all styling (app.css)
├── <header>       top bar: title, language toggle, default language, tabs
├── <main #view>   the current screen
├── <script id="tbs-data">   the snapshot: meta, sports, teams, matches, editions, issues, gaps, aliasMap
└── <script>       the code, in this order:
      core.js        state, t(), helpers, match accessors, figures, bidi isolation
      chart.js       niceTicks, lineChart, barChart, table
      screens-a.js   viewOverview, viewSeries
      screens-b.js   viewCompare, viewSimulate, seriesProb, poissonPmf, solveP, monteCarlo
      ana-core.js    SECS/ANA, viewAnalyses, anaCard, shared computation helpers
      ana-1..ana-6   analyses 1-51
      sources.js     viewSources, CSV export, tabs, boot, selfTest
```

### The important parts
- **The snapshot** is produced by `build/make_snapshot.py`: it reads the 12 CSVs, undoes the swapped headers, unifies names, decides the winner from the score, and counts every correction. A row is `[sportIdx, year, team1Idx, team2Idx, score1, score2, winnerIdx(-1 for a draw), flags]`. Flags: 1 corrected conflict, 2 no score, 4 text suffix, 8 unresolved name, 16 same team twice.
- **`t(ar, en)`** picks the language, then passes the text through `bidi()`, which isolates Latin names and year ranges with U+2066/U+2069 so the text direction cannot reorder them.
- **`ex({w,a,s,y})`** builds the collapsed plain explanation; each field is a `T(arabic, english)` pair.
- **`F(label, value, unit, prov)`** is one figure row; `fig([...])` renders them. `formula()`, `assume()` and `concl()` are the other three blocks.
- **`ana({sec, t, s, ex, run})`** is one analysis. `run()` returns `fig(...) + formula(...) + assume(...) + concl(...)`. Numbering is automatic in registration order.
- **`seriesProb(p, n)`** is the chance of winning a best-of-n: `Σ C(need−1+k, k) p^need (1−p)^k`. **`monteCarlo`** uses a fixed-seed LCG (seed 20261226), so its output repeats exactly.
- **`selfTest()`** opens every screen and every analysis in both languages, exercises every control, and collects errors in `window.__SELFTEST__`.
- **`window.__TBS__`** exposes state and functions for the external test harness; it changes nothing for a normal reader.

### Rebuilding
```bash
python3 build/make_snapshot.py    # data/*.csv -> build/snapshot.json (rules + order check)
python3 build/build.py            # shell.html + app.css + *.js + snapshot -> TeamBallSports.html
node verify/selftest.js           # the app's own test, in Chrome
node verify/page-values.js        # read what the page actually prints
python3 verify/verify.py          # the independent comparison (130 checks)
node verify/shots.js              # 18 screenshots
```

### Notes
- The file runs from `file://`; no server needed.
- CSV export uses a local Blob, no network.
- The default language is stored in `localStorage` under `tbs.def`, the current one under `tbs.lang`.

### 27 December 2026 addendum — basketball: coverage, not a record
- `BB_MIXED` in `build/ana-2.js` is the single table naming the women's-tournament rows inside the basketball file (1976 Bulgaria, 1980 Hungary, 1984 South Korea, 2004 six teams). `bbMixedRows()` reads it; analysis 15 (Egypt coverage), analysis 40 (the mix) and the data-issue row in `build/sources.js` all use it.
- Analysis 15 computes no wins and no losses for Egypt: it computes rows, played, awarded and a coverage share against a fixed, sourced constant (`OFF_PLAYED = 39`). Do not put a win or loss figure in that analysis.
- Analysis 40 uses `hasScore()` to keep awarded results out of the scoring average, and compares the average with and without them.
- Any change to the basketball file must pass `verify/verify.py` (`ana15`, `ana41` checks) and `verify/selftest.js`.
