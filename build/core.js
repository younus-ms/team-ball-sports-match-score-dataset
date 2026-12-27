/* ==========================================================================
   Part 1: data, language, small helpers
   The snapshot in <script id="tbs-data"> is the only data source. Nothing is
   fetched at runtime: the app works from a file:// double-click with no network.
   ========================================================================== */
var D = JSON.parse(document.getElementById('tbs-data').textContent);
var SP = D.sports, TEAMS = D.teams, M = D.matches, ED = D.editions;
var FL = { CONFLICT: 1, NOSCORE: 2, SUFFIX: 4, UNRES: 8, SAMETEAM: 16, FORFEIT: 32 };
var SPT = {};                       // sport id -> index
for (var i = 0; i < SP.length; i++) SPT[SP[i].id] = i;

var state = {
  lang: 'ar', def: 'ar', tab: 'overview',
  series: { sport: 'soccer', metric: 'matches', team: -1 },
  cmp: { metric: 'winrate', sport: 'soccer' },
  sim: { sport: 'soccer', a: -1, b: -1, series: 3, prior: 1 },
  anaSec: 'all', anaQ: ''
};

function t(ar, en) { return bidi(state.lang === 'ar' ? ar : en); }
/* Isolate Latin names and year ranges so Arabic text does not reorder them. */
function iso(x) { return '\u2066' + x + '\u2069'; }
function bidi(s) {
  s = String(s == null ? '' : s);
  if (state.lang !== 'ar' || s.indexOf('<') >= 0) return s;
  return s.replace(/(\d{4})\s*[\u2013-]\s*(\d{4})/g, function (m, a, b) { return iso(a + '\u2013' + b); })
    .replace(/\b\d{4}(?:,\s*\d{4})+\b/g, function (m) { return iso(m); })
    .replace(/[A-Za-z][A-Za-z0-9'\u2019.]*(?:[ \-][A-Za-z0-9'\u2019.\-]+)*/g, function (m) { return iso(m); });
}
function esc(s) {
  return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function fmt(n, d) {
  if (n == null || isNaN(n)) return '—';
  if (d == null) d = (Math.abs(n) >= 100 ? 0 : (Math.abs(n) >= 10 ? 1 : 2));
  var s = Math.abs(n).toFixed(d), p = s.split('.');
  p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return (n < 0 ? '-' : '') + p.join('.');
}
function pct(x, d) { return fmt(x * 100, d == null ? 1 : d) + '%'; }
function sgn(n, d) { return (n > 0 ? '+' : '') + fmt(n, d); }
function sum(a) { var s = 0; for (var i = 0; i < a.length; i++) s += a[i]; return s; }
function mean(a) { return a.length ? sum(a) / a.length : null; }
function median(a) {
  if (!a.length) return null;
  var b = a.slice().sort(function (x, y) { return x - y; }), m = b.length >> 1;
  return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2;
}
function sd(a) {
  if (a.length < 2) return null;
  var m = mean(a), s = 0;
  for (var i = 0; i < a.length; i++) s += (a[i] - m) * (a[i] - m);
  return Math.sqrt(s / (a.length - 1));
}
function uniq(a) { var o = {}, r = []; for (var i = 0; i < a.length; i++) if (!o[a[i]]) { o[a[i]] = 1; r.push(a[i]); } return r; }
function sortBy(a, f, desc) { return a.slice().sort(function (x, y) { return desc ? f(y) - f(x) : f(x) - f(y); }); }

/* ---------- match accessors ---------- */
/* A forfeit is an awarded result (basketball 2-0, lacrosse 1-0): the row counts
   as a match and as a win or loss, but its score was never played, so it stays
   out of every scoring calculation. */
function hasScore(m) { return (m[7] & (FL.NOSCORE | FL.FORFEIT)) === 0 && m[4] >= 0 && m[5] >= 0; }
function hasAnyScore(m) { return (m[7] & FL.NOSCORE) === 0 && m[4] >= 0 && m[5] >= 0; }
function isForfeit(m) { return (m[7] & FL.FORFEIT) !== 0; }
function isDraw(m) { return m[6] < 0; }
function ms(si) { return M.filter(function (m) { return m[0] === si; }); }
var BYSPORT = SP.map(function (_, si) { return M.filter(function (m) { return m[0] === si; }); });

/* Records per team inside one sport. A match with equal scores is a draw; a
   match the source marks "No result"/"abandoned" counts as played but not won. */
function teamRecord(si, ti) {
  var r = { p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, yrs: {} };
  var rows = BYSPORT[si];
  for (var i = 0; i < rows.length; i++) {
    var m = rows[i];
    if (m[2] !== ti && m[3] !== ti) continue;
    r.p++;
    r.yrs[m[1]] = 1;
    var opp = m[2] === ti ? m[3] : m[2];
    if (m[6] === ti) r.w++;
    else if (m[6] < 0) r.d++;
    else r.l++;
    if (hasScore(m)) {
      if (m[2] === ti) { r.gf += m[4]; r.ga += m[5]; } else { r.gf += m[5]; r.ga += m[4]; }
    }
  }
  return r;
}
function teamsInSport(si) {
  var seen = {}, out = [];
  var rows = BYSPORT[si];
  for (var i = 0; i < rows.length; i++) {
    if (!seen[rows[i][2]]) { seen[rows[i][2]] = 1; out.push(rows[i][2]); }
    if (!seen[rows[i][3]]) { seen[rows[i][3]] = 1; out.push(rows[i][3]); }
  }
  return out;
}
function nameOf(ti) { return ti >= 0 ? TEAMS[ti] : '—'; }
function teamByName(si, name) {
  var list = teamsInSport(si);
  for (var i = 0; i < list.length; i++) if (TEAMS[list[i]] === name) return list[i];
  return -1;
}
function head2head(si, a, b) {
  var r = { p: 0, aw: 0, bw: 0, d: 0, agf: 0, bgf: 0, yrs: [] };
  var rows = BYSPORT[si];
  for (var i = 0; i < rows.length; i++) {
    var m = rows[i];
    if (!((m[2] === a && m[3] === b) || (m[2] === b && m[3] === a))) continue;
    r.p++; r.yrs.push(m[1]);
    if (m[6] === a) r.aw++; else if (m[6] === b) r.bw++; else r.d++;
    if (hasScore(m)) {
      if (m[2] === a) { r.agf += m[4]; r.bgf += m[5]; } else { r.agf += m[5]; r.bgf += m[4]; }
    }
  }
  r.yrs.sort(function (x, y) { return x - y; });
  return r;
}
/* editions present for a sport: {year: matches} */
function editionsOf(si) { return ED[SP[si].id] || {}; }
function editionYears(si) { return Object.keys(editionsOf(si)).map(Number).sort(function (a, b) { return a - b; }); }

/* Missing years inside a sport's own span, and gaps named by the source. */
function missingYears(si) {
  var ys = editionYears(si), out = [];
  if (ys.length < 2) return out;
  var step = ys.length > 2 ? Math.min.apply(null, ys.slice(1).map(function (y, i) { return y - ys[i]; })) : 1;
  for (var y = ys[0]; y <= ys[ys.length - 1]; y++) if (ys.indexOf(y) < 0 && (y - ys[0]) % step === 0) out.push(y);
  return out;
}

/* ---------- provenance strings ---------- */
function prov(si, years, extra) {
  var s = SP[si];
  var y = years == null ? '' : (years.length > 1 ? years[0] + '–' + years[years.length - 1] : years[0]);
  return s.id + ' · ' + y + (extra ? ' · ' + extra : '');
}
/* rows: [[ar,en] label, value, [ar,en] unit, provenance] */
function F(l, v, u, p) { return { l: l, v: v, u: u == null ? '' : u, p: p || '' }; }
function fig(rows) {
  var h = '<div class="figs">';
  for (var i = 0; i < rows.length; i++) {
    var r = rows[i], u = lang(r.u), l = lang(r.l);
    h += '<div class="fig"><div class="fl">' + l + '</div><div class="fv">' + r.v + '</div>' +
      (u ? '<div class="fu">' + u + '</div>' : '') +
      (r.p ? '<div class="fp">' + esc(r.p) + '</div>' : '') + '</div>';
  }
  return h + '</div>';
}
function lang(v) {
  if (v == null) return '';
  if (Object.prototype.toString.call(v) === '[object Array]') return v.length === 1 ? v[0] : v[state.lang === 'ar' ? 0 : 1];
  return v;
}
function formula(txt) { return '<div class="formula">' + esc(txt) + '</div>'; }
function assume(txt) { return '<div class="assume"><b>' + t('الافتراض: ', 'Assumption: ') + '</b>' + lang(txt) + '</div>'; }
function concl(txt) { return '<div class="concl"><b>' + t('الخلاصة: ', 'Plain conclusion: ') + '</b>' + lang(txt) + '</div>'; }
function note(txt) { return '<div class="note">' + lang(txt) + '</div>'; }
function cap(txt) { return '<div class="cap">' + lang(txt) + '</div>'; }
function badge(txt, cls) { return '<span class="badge ' + (cls || '') + '">' + txt + '</span>'; }

/* A collapsed plain-language explanation block.
   Fields are written as T(arabic, english) tuples; a single string is used as-is. */
function T(ar, en) { return [ar, en]; }
function ex(o) {
  var i = state.lang === 'ar' ? 0 : 1;
  function g(v) {
    if (v == null) return null;
    if (Object.prototype.toString.call(v) === '[object Array]') return v.length === 1 ? v[0] : v[i];
    return v;
  }
  function row(v, lab) { var x = g(v); return x ? '<dt>' + lab + '</dt><dd>' + x + '</dd>' : ''; }
  return '<details class="ex"><summary>' + t('شرح مبسط', 'Plain explanation') + '</summary><div class="exbody"><dl>' +
    row(o.w || o.what, t('بيقس إيه؟', 'What it measures')) +
    row(o.a || o.ana, t('مثال من الحياة', 'Everyday analogy')) +
    row(o.s || o.src, t('من أين تأتي الأرقام', 'Where the numbers come from')) +
    row(o.y || o.why, t('ليه يهم', 'Why it matters')) +
    '</dl></div></details>';
}

/* ---------- CSV download (offline, Blob) ---------- */
function csvDownload(name, rows) {
  var out = [];
  for (var i = 0; i < rows.length; i++) {
    var r = rows[i], cells = [];
    for (var j = 0; j < r.length; j++) {
      var c = r[j] == null ? '' : String(r[j]);
      cells.push(/[",\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c);
    }
    out.push(cells.join(','));
  }
  var blob = new Blob(['\ufeff' + out.join('\r\n')], { type: 'text/csv;charset=utf-8' });
  var a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1200);
  toast(t('تم تنزيل الملف', 'File downloaded'));
}
var toastTimer = null;
function toast(msg) {
  var el = document.getElementById('toast');
  el.textContent = msg; el.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () { el.classList.remove('on'); }, 1800);
}
