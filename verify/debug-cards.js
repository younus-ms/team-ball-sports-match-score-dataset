const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
let html = fs.readFileSync(path.join(ROOT, 'TeamBallSports.html'), 'utf8');
const inject = `
<script>
window.addEventListener('load', function () {
  setTimeout(function () {
    var T = window.__TBS__, out = [];
    ['ar','en'].forEach(function (lg) {
      T.state.lang = lg; T.state.tab = 'analyses'; T.state.anaSec = 'all'; T.state.anaQ = '';
      T.render();
      var cards = document.querySelectorAll('.anacard');
      for (var i = 0; i < cards.length; i++) {
        var s = cards[i].textContent || '';
        var bad = [];
        if (/undefined/.test(s)) bad.push('undefined');
        if (/NaN/.test(s)) bad.push('NaN');
        if (/null/.test(s)) bad.push('null');
        if (bad.length) {
          var idx = s.indexOf('undefined') >= 0 ? s.indexOf('undefined') : (s.indexOf('NaN') >= 0 ? s.indexOf('NaN') : s.indexOf('null'));
          out.push({ n: i + 1, lang: lg, bad: bad.join(','), ctx: s.slice(Math.max(0, idx - 90), idx + 60) });
        }
      }
    });
    document.title = 'DBG:' + JSON.stringify(out);
  }, 60);
});
</script>`;
fs.writeFileSync('/tmp/tbs-dbg.html', html.replace('</body>', inject + '</body>'));
const res = execFileSync('google-chrome', ['--headless=new','--disable-gpu','--no-sandbox','--virtual-time-budget=20000','--dump-dom','file:///tmp/tbs-dbg.html'], { maxBuffer: 300*1024*1024, encoding: 'utf8' });
const m = res.match(/<title>([\s\S]*?)<\/title>/);
let raw = m[1].replace(/&quot;/g,'"').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>');
const data = JSON.parse(raw.slice(4));
console.log(JSON.stringify(data, null, 1));
