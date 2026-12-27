// Reads what the rendered page actually prints, in a real Chrome, in English,
// and writes it to /tmp/page-values.json. This file contains no statistics:
// it only extracts visible text from the DOM so an independent script can
// compare its own recomputation against it.
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const APP = path.join(ROOT, 'TeamBallSports.html');

let html = fs.readFileSync(APP, 'utf8');
const inject = `
<script>
window.addEventListener('load', function () {
  setTimeout(function () {
    var T = window.__TBS__, out = {};
    T.state.lang = 'en';
    T.state.def = 'en';
    try { localStorage.clear(); } catch (e) {}

    // 1. overview: KPI cards and the coverage table
    T.state.tab = 'overview'; T.render();
    out.kpis = Array.prototype.map.call(document.querySelectorAll('.kpi'), function (k) {
      return { k: (k.querySelector('.k') || {}).textContent, v: (k.querySelector('.v') || {}).textContent };
    });
    var cov = null;
    Array.prototype.forEach.call(document.querySelectorAll('table.tbl'), function (tb) {
      var hd = tb.querySelector('thead tr');
      if (hd && /Gaps/.test(hd.textContent)) cov = tb;
    });
    out.coverage = cov ? Array.prototype.map.call(cov.querySelectorAll('tbody tr'), function (tr) {
      return Array.prototype.map.call(tr.querySelectorAll('td'), function (td) { return td.textContent.trim(); });
    }) : null;

    // 2. series screen: soccer, matches per edition
    T.state.tab = 'series';
    T.state.series = { sport: 'soccer', metric: 'matches', team: -1 };
    T.render();
    var st = document.querySelectorAll('table.tbl');
    out.series = st.length ? Array.prototype.map.call(st[0].querySelectorAll('tbody tr'), function (tr) {
      return Array.prototype.map.call(tr.querySelectorAll('td'), function (td) { return td.textContent.trim(); });
    }) : null;

    // 3. every analysis card's figures
    T.state.tab = 'analyses'; T.state.anaSec = 'all'; T.state.anaQ = '';
    T.render();
    out.figs = [];
    Array.prototype.forEach.call(document.querySelectorAll('.anacard'), function (card) {
      var id = card.id.replace('ana', '');
      var title = (card.querySelector('h3 span:last-child') || {}).textContent || '';
      Array.prototype.forEach.call(card.querySelectorAll('.fig'), function (f) {
        out.figs.push({
          card: +id, title: title,
          label: ((f.querySelector('.fl') || {}).textContent || '').trim(),
          value: ((f.querySelector('.fv') || {}).textContent || '').trim(),
          unit: ((f.querySelector('.fu') || {}).textContent || '').trim()
        });
      });
    });
    out.analysisCount = document.querySelectorAll('.anacard').length;

    // 4. the simulation screen: every figure it prints, plus the pair it chose
    T.state.tab = 'simulate';
    T.state.sim = { sport: 'soccer', a: -1, b: -1, series: 3, prior: 1 };
    T.render();
    out.simTeams = [T.TEAMS[T.state.sim.a], T.TEAMS[T.state.sim.b]];
    out.simfigs = Array.prototype.map.call(document.querySelectorAll('#view .fig'), function (f) {
      return {
        label: ((f.querySelector('.fl') || {}).textContent || '').trim(),
        value: ((f.querySelector('.fv') || {}).textContent || '').trim(),
        unit: ((f.querySelector('.fu') || {}).textContent || '').trim()
      };
    });
    out.title = document.title;
    document.title = 'PAGEVALUES:' + JSON.stringify(out);
  }, 80);
});
</script>`;
fs.writeFileSync('/tmp/tbs-page.html', html.replace('</body>', inject + '</body>'));

const res = execFileSync('google-chrome', ['--headless=new', '--disable-gpu', '--no-sandbox',
  '--virtual-time-budget=25000', '--dump-dom', 'file:///tmp/tbs-page.html'],
  { maxBuffer: 400 * 1024 * 1024, encoding: 'utf8' });
const m = res.match(/<title>([\s\S]*?)<\/title>/);
if (!m) { console.error('no title'); process.exit(2); }
let raw = m[1].replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
if (raw.indexOf('PAGEVALUES:') !== 0) { console.error('page dump failed:', raw.slice(0, 200)); process.exit(2); }
const data = JSON.parse(raw.slice('PAGEVALUES:'.length));
fs.writeFileSync('/tmp/page-values.json', JSON.stringify(data, null, 1));
console.log('page values written: ' + data.figs.length + ' figures, ' + data.analysisCount + ' analyses, ' +
  (data.coverage ? data.coverage.length : 0) + ' coverage rows, ' + (data.series ? data.series.length : 0) + ' series rows');
