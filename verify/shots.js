// Capture real screenshots of every screen in both languages.
// Usage: node verify/shots.js
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'screenshots');
const APP = path.join(ROOT, 'TeamBallSports.html');

fs.mkdirSync(OUT, { recursive: true });
const html = fs.readFileSync(APP, 'utf8');

const shots = [
  { name: '01-overview-ar', lang: 'ar', tab: 'overview', h: 2100 },
  { name: '02-overview-en', lang: 'en', tab: 'overview', h: 2100 },
  { name: '03-series-ar', lang: 'ar', tab: 'series', h: 1700 },
  { name: '04-series-en', lang: 'en', tab: 'series', h: 1700 },
  { name: '05-compare-ar', lang: 'ar', tab: 'compare', h: 2000 },
  { name: '06-compare-en', lang: 'en', tab: 'compare', h: 2000 },
  { name: '07-simulate-ar', lang: 'ar', tab: 'simulate', h: 2400 },
  { name: '08-simulate-en', lang: 'en', tab: 'simulate', h: 2400 },
  { name: '09-analyses-ar', lang: 'ar', tab: 'analyses', h: 1900 },
  { name: '10-analyses-en', lang: 'en', tab: 'analyses', h: 1900 },
  { name: '11-sources-ar', lang: 'ar', tab: 'sources', h: 2300 },
  { name: '12-sources-en', lang: 'en', tab: 'sources', h: 2300 },
  { name: '13-analyses-order-ar', lang: 'ar', tab: 'analyses', h: 2400, anaSec: 'order' },
  { name: '14-analyses-order-en', lang: 'en', tab: 'analyses', h: 2400, anaSec: 'order' },
  { name: '15-simulate-quad-ar', lang: 'ar', tab: 'simulate', h: 5200 },
  { name: '16-simulate-quad-en', lang: 'en', tab: 'simulate', h: 5200 },
  { name: '17-egypt-basketball-ar', lang: 'ar', tab: 'analyses', h: 2000, q: 'ملف كرة السلة' },
  { name: '18-egypt-basketball-en', lang: 'en', tab: 'analyses', h: 2000, q: 'basketball file' }
];

for (const s of shots) {
  const inject = `
<script>window.addEventListener('load',function(){setTimeout(function(){
  var T=window.__TBS__; T.state.lang='${s.lang}'; T.state.def='${s.lang}'; T.state.tab='${s.tab}';
  T.state.anaSec='${s.anaSec || 'all'}'; T.state.anaQ='${s.q || ''}'; T.render();
},40);});</script>`;
  const tmp = '/tmp/shot-' + s.name + '.html';
  fs.writeFileSync(tmp, html.replace('</body>', inject + '</body>'));
  const file = path.join(OUT, s.name + '.png');
  execFileSync('google-chrome', ['--headless=new', '--disable-gpu', '--no-sandbox', '--hide-scrollbars',
    '--force-device-scale-factor=1', '--window-size=1440,' + s.h,
    '--virtual-time-budget=12000', '--screenshot=' + file, 'file://' + tmp],
    { stdio: 'pipe', maxBuffer: 1e8 });
  console.log(s.name + '.png  ' + (fs.statSync(file).size / 1024).toFixed(0) + ' KB');
}
