#!/usr/bin/env python3
"""Assemble the single-file app: TeamBallSports.html

Inputs (all in this folder):
  shell.html        the page skeleton with three placeholders
  app.css           styles
  core.js chart.js screens-a.js screens-b.js ana-core.js
  ana-1.js .. ana-6.js sources.js
  snapshot.json     the embedded data snapshot (from make_snapshot.py)
"""
import os, json

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
OUT = os.path.join(ROOT, 'TeamBallSports.html')

JS_ORDER = ['core.js', 'chart.js', 'screens-a.js', 'screens-b.js', 'ana-core.js',
            'ana-1.js', 'ana-2.js', 'ana-3.js', 'ana-4.js', 'ana-5.js', 'ana-6.js',
            'ana-7.js', 'ana-8.js', 'ana-9.js', 'ana-10.js', 'ana-11.js', 'ana-12.js', 'sources.js']

def read(name):
    with open(os.path.join(HERE, name), encoding='utf-8') as f:
        return f.read()

def main():
    shell = read('shell.html')
    css = read('app.css')
    snap = read('snapshot.json')
    js = '\n'.join('/* ===== %s ===== */\n%s' % (n, read(n)) for n in JS_ORDER)
    for token, val in (('/*__CSS__*/', css), ('/*__DATA__*/', snap), ('/*__JS__*/', js)):
        if token not in shell:
            raise SystemExit('placeholder %s missing from shell.html' % token)
        shell = shell.replace(token, val, 1)
    with open(OUT, 'w', encoding='utf-8') as f:
        f.write(shell)
    meta = json.loads(snap)['meta']
    print('wrote %s  %.1f KB  (rows %d, sports %d, teams %d, editions %d)'
          % (OUT, os.path.getsize(OUT) / 1024.0, meta['rows'], meta['sports'], meta['teams'], meta['editions']))

if __name__ == '__main__':
    main()
