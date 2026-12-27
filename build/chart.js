/* ==========================================================================
   Part 2: hand-written SVG charts (no libraries, no canvas, no images)
   ========================================================================== */
function niceTicks(min, max, n) {
  if (min === max) { min -= 1; max += 1; }
  var span = max - min, step = Math.pow(10, Math.floor(Math.log(span / n) / Math.LN10));
  var err = span / n / step;
  if (err >= 7.5) step *= 10; else if (err >= 3.5) step *= 5; else if (err >= 1.5) step *= 2;
  var lo = Math.floor(min / step) * step, hi = Math.ceil(max / step) * step, out = [];
  for (var v = lo; v <= hi + step * 1e-9; v += step) out.push(Math.round(v / step) * step);
  return { ticks: out, lo: lo, hi: hi };
}

/* series: [{name, color, pts:[[x,y|null],...], dash, w}] */
function lineChart(o) {
  var W = o.w || 960, H = o.h || 320;
  var pad = { l: 54, r: 18, t: 26, b: 40 };
  var all = [];
  o.series.forEach(function (s) { s.pts.forEach(function (p) { if (p[1] != null) all.push(p[1]); }); });
  if (!all.length) return '<div class="note">' + t('لا توجد أرقام للرسم.', 'No numbers to plot.') + '</div>';
  var xs = [];
  o.series.forEach(function (s) { s.pts.forEach(function (p) { xs.push(p[0]); }); });
  var x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs);
  if (x0 === x1) { x0 -= 1; x1 += 1; }
  var yt = niceTicks(Math.min.apply(null, all), Math.max.apply(null, all), 5);
  var iw = W - pad.l - pad.r, ih = H - pad.t - pad.b;
  function X(x) { return pad.l + (x - x0) / (x1 - x0) * iw; }
  function Y(y) { return pad.t + ih - (y - yt.lo) / (yt.hi - yt.lo) * ih; }
  var h = '<div class="chart"><svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' +
    esc(o.aria || o.title || 'chart') + '">';
  yt.ticks.forEach(function (v) {
    h += '<line class="gl" x1="' + pad.l + '" y1="' + Y(v).toFixed(1) + '" x2="' + (W - pad.r) + '" y2="' + Y(v).toFixed(1) + '"/>' +
      '<text class="ax" x="' + (pad.l - 8) + '" y="' + (Y(v) + 3.5).toFixed(1) + '" text-anchor="end">' + fmt(v, yt.ticks.length > 8 ? 0 : 1) + '</text>';
  });
  var xt = [], stepX = Math.max(1, Math.ceil(x1 - x0 > 60 ? (x1 - x0) / 8 : (x1 - x0) / 6));
  for (var v = x0; v <= x1; v += stepX) xt.push(v);
  if (xt[xt.length - 1] !== x1) xt.push(x1);
  xt.forEach(function (x) {
    h += '<text class="ax" x="' + X(x).toFixed(1) + '" y="' + (H - pad.b + 18) + '" text-anchor="middle">' + x + '</text>';
  });
  h += '<line x1="' + pad.l + '" y1="' + (H - pad.b) + '" x2="' + (W - pad.r) + '" y2="' + (H - pad.b) + '" stroke="#d8dee6"/>';
  o.series.forEach(function (s) {
    var d = '', pen = false;
    s.pts.forEach(function (p) {
      if (p[1] == null) { pen = false; return; }
      d += (pen ? 'L' : 'M') + X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1) + ' ';
      pen = true;
    });
    h += '<path d="' + d.trim() + '" fill="none" stroke="' + s.color + '" stroke-width="' + (s.w || 2.2) +
      '" stroke-linejoin="round" stroke-linecap="round"' + (s.dash ? ' stroke-dasharray="5 4"' : '') + '/>';
    s.pts.forEach(function (p) {
      if (p[1] == null) return;
      h += '<circle cx="' + X(p[0]).toFixed(1) + '" cy="' + Y(p[1]).toFixed(1) + '" r="2.7" fill="#fff" stroke="' + s.color + '" stroke-width="1.6"><title>' +
        esc(s.name + ' · ' + p[0] + ' · ' + fmt(p[1], 2)) + '</title></circle>';
    });
  });
  if (o.series.length > 1) {
    var lx = pad.l + 4, ly = pad.t + 4;
    o.series.forEach(function (s) {
      h += '<rect x="' + lx + '" y="' + (ly - 8) + '" width="16" height="3" rx="1.5" fill="' + s.color + '"/>' +
        '<text class="legend" x="' + (lx + 21) + '" y="' + (ly - 2) + '">' + esc(s.name) + '</text>';
      lx += 30 + s.name.length * 6.4;
    });
  }
  if (o.yl) h += '<text class="ax" x="' + (W - pad.r) + '" y="' + (pad.t - 5) + '" text-anchor="end">' + esc(o.yl) + '</text>';
  return h + '</svg></div>';
}

/* items: [{label, value, color, sub}]  horizontal bars, value printed at the end */
function barChart(o) {
  var items = o.items || [];
  if (!items.length) return '<div class="note">' + t('لا توجد أرقام للرسم.', 'No numbers to plot.') + '</div>';
  var max = Math.max.apply(null, items.map(function (d) { return Math.abs(d.value); })) || 1;
  var rowH = o.rowH || 26, W = o.w || 900, lw = o.lw || 190, pad = { l: lw, r: 70, t: 8, b: 8 };
  var H = pad.t + pad.b + items.length * rowH;
  var iw = W - pad.l - pad.r;
  var h = '<div class="chart"><svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' +
    esc(o.aria || o.title || 'bar chart') + '">';
  items.forEach(function (d, i) {
    var y = pad.t + i * rowH, bh = rowH - 9;
    var w = Math.max(1.2, Math.abs(d.value) / max * iw);
    h += '<text class="lbl" x="' + (pad.l - 9) + '" y="' + (y + bh - 3) + '" text-anchor="end">' + esc(d.label) + '</text>' +
      '<rect x="' + pad.l + '" y="' + y + '" width="' + w.toFixed(1) + '" height="' + bh + '" rx="3.5" fill="' +
      (d.color || '#0c6b5e') + '"><title>' + esc(d.label + ' · ' + d.value) + '</title></rect>' +
      '<text class="vlbl" x="' + (pad.l + w + 7).toFixed(1) + '" y="' + (y + bh - 3) + '">' + esc(o.fmtV ? o.fmtV(d.value) : fmt(d.value)) + '</text>';
  });
  return h + '</svg></div>';
}

/* A compact sparkline-free table helper */
function table(head, rows, cls) {
  var h = '<div class="scroll"><table class="tbl ' + (cls || '') + '"><thead><tr>';
  head.forEach(function (c, i) { h += '<th' + (i > 0 ? ' class="num"' : '') + '>' + c + '</th>'; });
  h += '</tr></thead><tbody>';
  rows.forEach(function (r) {
    h += '<tr>';
    r.forEach(function (c, i) { h += '<td' + (i > 0 ? ' class="num"' : '') + '>' + c + '</td>'; });
    h += '</tr>';
  });
  return h + '</tbody></table></div>';
}
