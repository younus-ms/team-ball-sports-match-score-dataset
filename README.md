# بيانات مباريات الرياضات الجماعية — Team ball sports match score dataset

![لقطة من البرنامج / Screenshot](shots/01-overview-ar.png)

**أسئلة يجيبها:** هل تراجعت أفضلية الأرض؟ وأي الفرق تسجل أكثر خارج أرضها؟
**Questions it answers:** Did home advantage decline, and which teams score more away from home?

### تطبيق تحليل ومحاكاة من ملف واحد يعمل بدون إنترنت — single-file offline analysis and simulation app

---

## بالعربي

### إيه ده؟
ملف HTML واحد (`TeamBallSports.html`) بيفتح بالدبل كليك، بدون إنترنت وبدون تثبيت. جواه لقطة بيانات كاملة من **Mendeley Data** (نسخة 2، DOI 10.17632/2pt4vmyf27.2) لبيانات مباريات 12 رياضة جماعية في البطولات الدولية الكبرى: **6,115 مباراة، 161 نسخة، 136 اسم فريق، من 1924 إلى 2023**.

البيانات منشورة مع ورقة في Data in Brief بعنوان *Match score dataset for team ball sports* (Alleck, Giovannelli, Vicente, Mitchell, Remen — Lehigh University).

### الشاشات
| الشاشة | فيها إيه |
|---|---|
| نظرة عامة | 6 مؤشرات، 4 جمل محسوبة، رسم المباريات لكل رياضة، رسم المباريات في كل سنة، جدول تغطية كل رياضة بالسنين الناقصة، وسجل مصر في الرياضات الخمس |
| السلاسل الزمنية | رياضة تختارها و6 مقاييس (مباريات، متوسط التسجيل، نسبة التعادل، عدد الفرق، انتصارات فريق، نسبة فوز فريق) — رسم + جدول + السنين الغائبة |
| المقارنة | ترتيب فرق الرياضة بمقياس تختاره، جدول كامل بكل الأرقام، وجدول مصر وجيرانها عبر الرياضات |
| المحاكاة | 7 أجزاء: مواجهة مباشرة مقاسة + احتمال محسوب + احتمال السلسلة بصيغ 1/3/5/7 + نموذج بواسون + حساب عكسي لهدف 95% + بطولة مصغّرة من أربعة فرق بمحاكاة 20,000 مرة وحساب عكسي + أكثر النتائج احتمالاً مقابل تكرارها الفعلي + انتصارات متتالية مطلوبة لنسبة مستهدفة |
| التحليلات | **103 تحليلاً مرقّماً** في 13 قسماً |
| المصادر والمنهج | المصدر، الترخيص بالحرف، مسار التنزيل، جدول كل خطأ بيانات وُجد وأُصلح، قواعد توحيد الأسماء، السنين الغائبة، حدود المصدر، وتنزيل CSV |

### اللي مطلوب وموجود
- **ملف واحد يفتح بالدبل كليك ويعمل أوفلاين**: مفيش أي طلب شبكة وقت التشغيل، ومفيش أي مكتبة خارجية، وكل الرسوم SVG مكتوبة بخط اليد.
- **عربي وإنجليزي** بزر تبديل، **مع لغة افتراضية قابلة للتحديد** بتتحفظ في المتصفح، و**RTL كامل** في العربية (بما فيه عزل الأسماء اللاتينية والسنين حتى لا ينقلب ترتيبها).
- **شرح مبسط** مطوي على **كل شاشة وكل رسم وكل جدول وكل تحليل**: بيقيس إيه، مثال من الحياة، من أين تأتي الأرقام، وليه يهم.
- **كل رقم بيسمّي مؤشره وسنته**: كل رقم تحته سطر مصدره (اسم الملف والسنوات).
- **السنين الناقصة فراغ مش صفر**: الخط بيقف عند السنة الناقصة، والجدول بيسمّيها.
- **المحاكاة بتفصل المقاس عن المحسوب**، والمعادلة مكتوبة بأرقامها الحقيقية.
- **مصر أولاً**، ثم السعودية والمغرب وتركيا وجنوب أفريقيا والدول المجاورة.

### مصر في البيانات
مصر تظهر في **5 رياضات** بـ **172 مباراة**:

| الرياضة | مباريات | فوز | تعادل | خسارة |
|---|---|---|---|---|
| كرة السلة (أولمبياد) | 24 | 0 | 0 | 24 |
| كرة الصالات (كأس العالم) | 28 | 10 | 0 | 18 |
| كرة اليد (أولمبياد) | 38 | 14 | 3 | 21 |
| كرة القدم (كأس العالم) | 4 | 0 | 2 | 2 |
| الكرة الطائرة (كأس العالم) | 78 | 11 | 0 | 67 |
| **الإجمالي** | **172** | **35** | **5** | **132** |

**مهم:** ملف كرة القدم ينتهي عند نسخة **2014**، فمشاركة مصر في 2018 غير موجودة أصلاً في هذه البيانات. التطبيق يقول ذلك صريحاً في شاشة المصادر ولا يخمّنها.

### الأخطاء اللي وُجدت في البيانات واتصلحت (كلها معدودة في شاشة المصادر)
1. **عمودان مقلوبان في العنوان**: 7 ملفات من 12 عنوانها `Year, Score 1, Score 2, Player 1, Player 2` لكن المحتوى الفعلي هو السنة، الفريق الأول، الفريق الثاني، النتيجة الأولى، النتيجة الثانية. أي قارئ يعتمد على العنوان سيجمع أسماء فرق كأنها نتائج.
2. **72 صفاً خانة الفائز فيها تخالف النتيجة** (66 في كرة السلة، أغلبها نسخ 1988 و1992 و1996 حيث كانت الخانة تكرر الفريق الأول). اعتُمدت النتيجة وصُحح الفائز.
3. **19 صفاً بنتيجة متعادلة وخانة فائز فيها اسم فريق** (إعادات في كأس العالم القديمة وأشواط إضافية). سُجلت تعادلاً.
4. **61 خلية بأسماء فيها مسافات زائدة** (أغلبها في كرة اليد: `Spain ` و` Algeria`) كانت ستقسم الفريق الواحد إلى فريقين.
5. **295 خلية باسم بديل لنفس الدولة** (`USA`، `IR Iran`، `Korea Republic`، `Germany FR`، `Turkey`، `RFU`، `GreatBritain`، `Canda`، `France*`).
6. **6 أسماء مبتورة** (`Hong` ← Hong Kong، `Korea` ← South Korea).
7. **4 صفوف باسمين لا يمكن حلهما بثقة** (`South`، `Republic`) تُركت كما هي ومستبعدة من جداول الدول.
8. **صفان بنفس الفريق في الطرفين** (هوكي الجليد 1968) — معلَّمان ومستبعدان من إحصاءات الفريق.
9. **خلية نتيجة بلاحقة نصية** (`3 (GWS)`) — قُرئ الرقم وحُفظت اللاحقة كعلم على الصف.
10. **5 أسماء كانت ستقسم سجل فريق إلى سجلين**: `WestGermany` (مسافة ناقصة، 4 صفوف)، `Switzerland Switzerland` (اسم مكرر في خلية)، `australia` (حروف صغيرة)، `Iroquois Nationals` (اسم رسمي بديل لنفس المنتخب، 9 صفوف)، و`United Kingdom` في هوكي الجليد 1948 (نفس منتخب بريطانيا العظمى). وُحّدت كلها داخل نفس الرياضة فقط.
11. **7 مباريات نتيجتها إدارية لا ملعوبة (فورفيت)**: 4 في كرة السلة 1976 بنتيجة 2-0 (كلها لمصر)، و3 في اللاكروس 2010 بنتيجة 1-0 (كلها للإيروكوا). تُحسب مباريات وانتصارات وتُستبعد من كل حساب نقاط.
12. **9 مباريات كرة طائرة بنتيجة أشواط مستحيلة** (3-6 و4-7) في نسخ 2003 و2007 و2011. مُعلَّمة كما نُشرت ولم تُصحح لأن المصدر لا يشرحها.
13. **ترتيب الفريقين في الصف ليس عشوائياً**: الفريق المكتوب أولاً يكسب 67.5% من المباريات المحسومة، وفي 16 نسخة كاملة لم يكسب الفريق الثاني ولا مباراة. الترتيب يحمل النتيجة، فأي سؤال عن «الفريق الأول» أو الأرض والضيافة لا جواب له في هذه البيانات (التحليلات 51-55).

### الحدود
- الكريكيت (474 مباراة) **بلا أي نتيجة رقمية** في المصدر؛ الفائز فقط متاح.
- كرة القدم تنتهي عند 2014، وكرة اليد الأولمبية تنقصها نسخة 2004، وكرة الماء تنقصها 1987 و1989 و1991 و1997، ونسخة الرجبي 2007 ناقصة (8 مباريات مقابل 31–48 في النسخ المجاورة).
- **الأردن لا يظهر في أي رياضة** من الاثني عشر.
- لا توجد تواريخ مباريات، ولا ملاعب، ولا لاعبين، ولا أدوار (مجموعات/إقصائي). أي سؤال عن ذلك لا تملك البيانات جوابه، والتطبيق يقول ذلك.
- الأسماء التاريخية تبقى منفصلة (الاتحاد السوفيتي، رابطة الدول المستقلة، الفريق الموحد، اللجنة الأولمبية الروسية، تشيكوسلوفاكيا، يوغوسلافيا بثلاثة أسماء، ألمانيا الشرقية والغربية، زائير، الهند الشرقية الهولندية، ساموا الغربية). و«West Indies» منتخب مركّب من عدة دول، لا دولة واحدة.

### الترخيص
البيانات مرخصة **CC BY 4.0** (Creative Commons Attribution 4.0 International). **الاستخدام التجاري مسموح** بشرط نسبة العمل وبيان التغييرات، وعدم الإيحاء بتأييد أصحاب الحقوق. الورقة العلمية نفسها CC BY 4.0. المصدر: البيانات مسحوبة من صفحات ويكيبيديا، والورقة تذكر أنها غير محمية بحقوق نشر.

### التحقق قبل التسليم
- **`verify/verify.py`**: سكربت مستقل تماماً (pandas، بلا أي كود مشترك مع التطبيق) بيعيد قراءة الملفات الاثني عشر ويحسب **127 رقماً**، منها أرقام التحليلات الجديدة وشاشة المحاكاة، ويقارنها بما الصفحة المبنية بتطبعه فعلاً في متصفح حقيقي. النتيجة: **127 فحصاً، صفر فشل**.
- **`verify/selftest.js`**: اختبار ذاتي داخل التطبيق بيفتح كل شاشة وكل تحليل في اللغتين، ويجرّب **277 توليفة من عناصر التحكم**، ويفشل عند أي خطأ JavaScript أو `NaN` أو `undefined`. النتيجة: صفر أخطاء.
- **`verify/shots.js`**: 16 لقطة شاشة حقيقية (6 شاشات × لغتين + قسم ترتيب الصفوف + شاشة المحاكاة كاملة) في مجلد `screenshots/`، راجعتها بالعين واتصلح ما أظهرته.

### إزاي تفتحه
1. نزّل `TeamBallSports.html`.
2. دبل كليك. يفتح في أي متصفح حديث.
3. مفيش إنترنت مطلوب. لو حبيت تتأكد: افصل الشبكة وافتحه.

### محتويات المجلد
```
TeamBallSports.html        التطبيق (ملف واحد، ~638 كيلوبايت، البيانات جواه)
README.md                  هذا الملف
LOG.md                     سجل العمل والقرارات
CODE-GUIDE.md              شرح كل جزء من الكود
screenshots/               16 لقطة حقيقية
data/                      الملفات الاثني عشر كما نُشرت
build/                     ملفات البناء (CSS، JS مقسم، سكربت اللقطة، سكربت التجميع)
verify/                    سكربتات التحقق الثلاثة
```

---

## English

### What this is
One HTML file (`TeamBallSports.html`) that opens with a double-click, needs no internet and no install. It embeds a complete snapshot of the **Mendeley Data** match score dataset (version 2, DOI 10.17632/2pt4vmyf27.2) covering 12 team ball sports at major international competitions: **6,115 matches, 161 editions, 136 team names, 1924 to 2023**.

The data accompanies a Data in Brief article, *Match score dataset for team ball sports* (Alleck, Giovannelli, Vicente, Mitchell, Remen — Lehigh University).

### Screens
| Screen | What it holds |
|---|---|
| Overview | Six indicators, four computed sentences, matches per sport, matches per year, a coverage table per sport with named gaps, and Egypt’s record in its five sports |
| Series | One sport and six measures (matches, average scoring, draw share, teams, a team’s wins, a team’s win share) — chart, table and the missing years |
| Comparison | Team ranking on a chosen measure, a full table of every figure, and Egypt with its neighbours across sports |
| Simulation | Seven parts: measured head-to-head, a computed chance (Laplace smoothing), series chances for 1/3/5/7, a Poisson model, the inverse 95% target, a four-team mini-tournament simulated 20,000 times with its own reverse calculation, the likeliest scorelines against their real frequency, and the wins in a row a target share needs |
| Analyses | **103 numbered analyses** in 13 sections |
| Sources & method | Source, licence word for word, download path, a table of every data error found and handled, name rules, named gaps, limits, and CSV downloads |

### What was asked for, and is here
- **One file, double-click, offline**: no network request at runtime, no external library, every chart hand-written SVG.
- **Arabic and English** with a toggle, **a configurable default language** stored in the browser, and **full RTL** in Arabic (including isolation of Latin names and year ranges so their order cannot flip).
- **A collapsed plain explanation** on every screen, chart, table and analysis: what it measures, an everyday analogy, where the numbers come from, why it matters.
- **Every figure names its indicator and year**: each one carries its source line (file and years).
- **Missing years stay gaps, never zeros**: the line stops, and the table names them.
- **Simulation separates measured from computed**, and prints each formula with its real numbers.
- **Egypt first**, then Saudi Arabia, Morocco, Türkiye, South Africa and the region.

### Egypt in the data
Egypt appears in **5 sports**, **172 matches** (35 wins, 5 draws, 132 defeats, a 20.3% win share): basketball 24 (0 wins), futsal 28 (10), handball 38 (14), soccer 4 (0), volleyball 78 (11).

**Important:** the soccer file stops at the **2014** edition, so Egypt’s 2018 appearance is simply not in this dataset. The app says so plainly on the sources screen and never estimates it.

### Data errors found and handled (all counted on the sources screen)
1. **Swapped header labels in 7 of the 12 files**: they are headed `Year, Score 1, Score 2, Player 1, Player 2` while the cells actually hold year, team 1, team 2, score 1, score 2. Read by label, the file yields team names where scores should be.
2. **72 rows where the winner cell contradicts the score** (66 in basketball, mostly the 1988, 1992 and 1996 editions where the cell repeated team 1). The score was followed and the winner corrected.
3. **19 rows with level scores that name a winning team** (old World Cup replays and overtime games). Recorded as draws.
4. **61 cells with stray spaces in names** (mostly handball: `Spain `, ` Algeria`), which would split one team into two.
5. **295 cells with an alias of the same country** (`USA`, `IR Iran`, `Korea Republic`, `Germany FR`, `Turkey`, `RFU`, `GreatBritain`, `Canda`, `France*`).
6. **6 truncated names** (`Hong` → Hong Kong, `Korea` → South Korea).
7. **4 rows with names that cannot be resolved with confidence** (`South`, `Republic`) — left as published and excluded from country tables.
8. **2 rows with the same team on both sides** (ice hockey 1968) — flagged and excluded from team statistics.
9. **1 score cell with a text suffix** (`3 (GWS)`) — the number was read and the suffix kept as a row flag.
10. **5 names that would have split one team’s record in two**: `WestGermany` (missing space, 4 rows), `Switzerland Switzerland` (name printed twice in one cell), `australia` (lower case), `Iroquois Nationals` (the same national side under its official name, 9 rows), and `United Kingdom` in 1948 ice hockey (the same Great Britain side). Each was unified inside its own sport only.
11. **7 matches whose result is administrative, not played (forfeits)**: four 2-0 basketball results in 1976, all involving Egypt, and three 1-0 lacrosse results in 2010, all involving the Iroquois. They count as matches and wins and are kept out of every scoring calculation.
12. **9 volleyball matches with impossible set scores** (3-6 and 4-7) in the 2003, 2007 and 2011 editions. Flagged as published and not corrected, because the source does not explain them.
13. **The order of the two sides in a row is not neutral**: the side printed first wins 67.5% of decided matches, and in 16 whole editions the second side won nothing. The order carries the result, so no question about “the first team” or home advantage can be answered from this data (analyses 51-55).

### Limits
- Cricket (474 matches) carries **no numeric score** in the source; only the winner is available.
- Soccer stops at 2014, Olympic handball is missing 2004, water polo is missing 1987, 1989, 1991 and 1997, and the 2007 rugby edition is incomplete (8 matches against 31–48 in neighbouring editions).
- **Jordan does not appear in any of the twelve sports.**
- No match dates, venues, players or stages (group/knockout). Any question about those cannot be answered from this data, and the app says so.
- Historical names stay separate (Soviet Union, CIS, Unified Team, ROC, Czechoslovakia, three Yugoslavias, East and West Germany, Zaire, Dutch East Indies, Western Samoa). “West Indies” is a composite side of several countries, not one country.

### Licence
The dataset is **CC BY 4.0** (Creative Commons Attribution 4.0 International). **Commercial use is permitted** with attribution, a link to the licence, an indication of changes, and without implying endorsement by the rights holder. The article itself is CC BY 4.0. The data was scraped from Wikipedia, and the article states the scraped data is non-copyrighted.

### Verification before delivery
- **`verify/verify.py`**: a fully independent script (pandas, no code shared with the app) that re-reads the twelve files, recomputes **127 figures** — including the new analyses and the simulation screen — and compares them with what the built page actually prints in a real browser. Result: **127 checks, 0 failed**.
- **`verify/selftest.js`**: the app’s own self-test, opening every screen and every analysis in both languages and exercising **277 control combinations**, failing on any JavaScript error, `NaN` or `undefined`. Result: zero errors.
- **`verify/shots.js`**: 16 real screenshots (6 screens × 2 languages, plus the row-order section and the full simulation screen) in `screenshots/`, reviewed by eye, with what they showed fixed.

### How to open it
1. Download `TeamBallSports.html`.
2. Double-click it. Any modern browser will do.
3. No internet needed. To check: disconnect the network and open it.

### What is in the folder
```
TeamBallSports.html        the app (one file, ~638 KB, data inside)
README.md                  this file
LOG.md                     the work log and the decisions
CODE-GUIDE.md              a guide to every part of the code
screenshots/               16 real screenshots
data/                      the twelve source files as published
build/                     build inputs (CSS, split JS, snapshot script, assembler)
verify/                    the three verification scripts
```

## لينكس / Linux

```bash
bash run.sh
# ثم افتح http://localhost:8000/TeamBallSports.html في المتصفح
```

نفس الخطوات من شِل: السكربت يبدأ سيرفر محلي على المنفذ 8000 (غيّره بـ `PORT=9000 bash run.sh`).

```bash
bash run.sh
# then open http://localhost:8000/TeamBallSports.html in the browser
```

The same steps from a shell: the script starts a local server on port 8000 (change it with `PORT=9000 bash run.sh`).
