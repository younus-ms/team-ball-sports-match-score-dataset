// Headless self-test harness: loads the built app in Chrome, runs its built-in
// self-test over every screen, control and analysis in both languages, and
// reports JS errors. Usage: node verify/selftest.js
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const APP = path.join(ROOT, 'TeamBallSports.html');
const TMP = '/tmp/tbs-selftest.html';

let html = fs.readFileSync(APP, 'utf8');
const inject = `
<script>
window.__ERRORS__ = [];
window.addEventListener('error', function (e) { window.__ERRORS__.push('window.onerror: ' + e.message); });
var _ce = console.error;
console.error = function () { window.__ERRORS__.push('console.error: ' + Array.prototype.join.call(arguments, ' ')); _ce.apply(console, arguments); };
window.addEventListener('load', function () {
  setTimeout(function () {
    var r;
    try { r = window.__TBS__.selfTest(); }
    catch (e) { r = { ok: false, fatal: e.message + ' | ' + e.stack }; }
    r.windowErrors = window.__ERRORS__;
    r.ok = r.ok && r.windowErrors.length === 0;
    document.title = 'SELFTEST:' + JSON.stringify(r);
  }, 60);
});
</script>
`;
html = html.replace('</body>', inject + '</body>');
fs.writeFileSync(TMP, html);

const out = execFileSync('google-chrome', [
  '--headless=new', '--disable-gpu', '--no-sandbox', '--disable-dev-shm-usage',
  '--virtual-time-budget=25000', '--dump-dom', 'file://' + TMP
], { maxBuffer: 200 * 1024 * 1024, encoding: 'utf8' });

const m = out.match(/<title>([\s\S]*?)<\/title>/);
if (!m) { console.error('no title found'); process.exit(2); }
let raw = m[1].replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
if (raw.indexOf('SELFTEST:') !== 0) { console.error('self-test did not run:', raw.slice(0, 300)); process.exit(2); }
const r = JSON.parse(raw.slice('SELFTEST:'.length));
console.log(JSON.stringify(r, null, 1));
process.exit(r.ok ? 0 : 1);
