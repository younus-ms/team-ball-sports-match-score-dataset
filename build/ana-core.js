/* ==========================================================================
   Part 5: the numbered analyses — framework and screen
   Every analysis is a function that returns figures, a formula with real
   numbers, its assumption and a written conclusion.
   ========================================================================== */
var SECS = [], ANA = [];
function sec(id, ar, en) { SECS.push({ id: id, ar: ar, en: en }); }
function ana(o) { o.n = ANA.length + 1; ANA.push(o); return o; }
function secName(id) {
  for (var i = 0; i < SECS.length; i++) if (SECS[i].id === id) return t(SECS[i].ar, SECS[i].en);
  return '';
}
function secOf(id) { for (var i = 0; i < SECS.length; i++) if (SECS[i].id === id) return SECS[i]; return null; }

function viewAnalyses() {
  var h = '<h1>' + t('التحليلات المرقّمة', 'Numbered analyses') + '</h1>' +
    '<p class="mut">' + t(ANA.length + ' تحليلاً في ' + SECS.length + ' أقسام. كل تحليل: أرقام محسوبة، المعادلة بأرقامها، الافتراض، والخلاصة مكتوبة.',
      ANA.length + ' analyses in ' + SECS.length + ' sections. Each one: computed figures, the formula with its numbers, the assumption, and a written conclusion.') + '</p>';
  h += '<div class="card"><div class="chips" id="anaChips">' +
    '<button type="button" data-sec="all" aria-pressed="' + (state.anaSec === 'all') + '">' + t('الكل', 'All') + ' (' + ANA.length + ')</button>' +
    SECS.map(function (s, i) {
      var n = ANA.filter(function (a) { return a.sec === s.id; }).length;
      return '<button type="button" data-sec="' + s.id + '" aria-pressed="' + (state.anaSec === s.id) + '">' + esc(t(s.ar, s.en)) + ' (' + n + ')</button>';
    }).join('') + '</div>' +
    '<div class="controls"><div class="fld" style="flex:1 1 260px"><label for="anaQ">' + t('بحث في العنوان', 'Search titles') + '</label>' +
    '<input type="search" id="anaQ" value="' + esc(state.anaQ) + '" placeholder="' + t('مثال: مصر، تعادل، بواسون', 'e.g. Egypt, draw, Poisson') + '" style="width:100%"></div></div>' +
    '<p class="hint">' + t('الترقيم ثابت. الفلترة بتخفي البطاقات فقط، والأرقام لا تتغير.',
      'Numbering is fixed. Filtering hides cards only; the numbers do not change.') + '</p></div>';

  var cur = null;
  ANA.forEach(function (a) {
    if (state.anaSec !== 'all' && a.sec !== state.anaSec) return;
    var q = state.anaQ.trim().toLowerCase();
    if (q && (a.t[0] + ' ' + a.t[1] + ' ' + a.s[0] + ' ' + a.s[1]).toLowerCase().indexOf(q) < 0) return;
    if (a.sec !== cur) {
      cur = a.sec;
      var sd = secOf(a.sec);
      h += '<h2 style="margin:22px 0 2px">' + esc(t(sd.ar, sd.en)) + '</h2>';
    }
    h += anaCard(a);
  });
  if (cur === null) h += '<div class="card">' + note(t('مفيش تحليل مطابق للفلتر.', 'No analysis matches the filter.')) + '</div>';
  return h;
}

function anaCard(a) {
  var body;
  try { body = a.run(); }
  catch (e) { body = note('Error in analysis ' + a.n + ': ' + esc(e.message)); }
  return '<article class="anacard" id="ana' + a.n + '">' +
    '<h3><span class="n">' + a.n + '</span><span>' + esc(lang(a.t)) + '</span></h3>' +
    '<p class="sub">' + esc(lang(a.s)) + '</p>' +
    ex(a.ex) + body + '</article>';
}

/* ---------- shared computation helpers for the analyses ---------- */
function scored(si) { return BYSPORT[si].filter(hasScore); }
function avgTotal(si) { var a = scored(si).map(function (m) { return m[4] + m[5]; }); return a.length ? mean(a) : null; }
function margins(si) { return scored(si).map(function (m) { return Math.abs(m[4] - m[5]); }); }
function draws(si) { return BYSPORT[si].filter(isDraw).length; }
function share(x, n) { return n ? x / n : null; }
function topBy(list, f, k, desc) { return sortBy(list, f, desc !== false).slice(0, k); }
function pctStr(x) { return x == null ? '—' : pct(x); }
function names(list) { return list.map(function (x) { return esc(TEAMS[x]); }).join(', '); }
