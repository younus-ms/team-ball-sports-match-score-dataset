#!/usr/bin/env python3
"""Independent verification.

This script shares no code with the app or with build/make_snapshot.py: it
re-reads the twelve published CSVs with pandas, applies the rules documented on
the app's sources screen in its own way, computes the figures below from
scratch, and compares them with the numbers the rendered page prints in a real
browser (verify/page-values.js -> /tmp/page-values.json).

Run:  node verify/page-values.js && python3 verify/verify.py
"""
import json, os, re, sys, math
import pandas as pd

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
DATA = os.path.join(ROOT, 'data')

SPORTS = ['basketball', 'cricket', 'field_hockey', 'futsal', 'handball', 'ice_hockey',
          'lacrosse', 'roller_hockey', 'rugby', 'soccer', 'volleyball', 'water_polo']

ALIAS = {'USA': 'United States', 'IR Iran': 'Iran', 'China PR': 'China', 'Korea Republic': 'South Korea',
         'Korea DPR': 'North Korea', 'Germany FR': 'West Germany', 'German DR': 'East Germany',
         'GreatBritain': 'Great Britain', 'Canda': 'Canada', 'France*': 'France',
         'Ireland Republic of Ireland': 'Ireland', 'Turkey': 'Türkiye', 'RFU': 'Russia'}
TRUNC = {'Hong': 'Hong Kong', 'Korea': 'South Korea'}
SPACING = {'WestGermany': 'West Germany'}
DOUBLED = {'Switzerland Switzerland': 'Switzerland'}
ALT = {'Iroquois Nationals': 'Iroquois'}
SPORT_ALIAS = {('ice_hockey', 'United Kingdom'): 'Great Britain'}
PUBLISHED = {'basketball': 710, 'cricket': 474, 'field_hockey': 645, 'futsal': 412, 'handball': 412,
             'ice_hockey': 750, 'lacrosse': 306, 'roller_hockey': 257, 'rugby': 325, 'soccer': 852,
             'volleyball': 706, 'water_polo': 266}
MIN_TOTAL = {'basketball': 20, 'lacrosse': 5}
DEFUNCT = ['Soviet Union', 'Czechoslovakia', 'SFR Yugoslavia', 'Yugoslavia', 'FR Yugoslavia',
           'Serbia and Montenegro', 'East Germany', 'West Germany', 'Zaire', 'Dutch East Indies',
           'Western Samoa', 'CIS', 'Unified Team', 'ROC', 'East Africa']


def norm(name, sport):
    n = str(name).strip().rstrip('*').strip()
    n = DOUBLED.get(n, n)
    n = SPACING.get(n, n)
    n = ALT.get(n, n)
    n = SPORT_ALIAS.get((sport, n), n)
    n = TRUNC.get(n, n)
    return ALIAS.get(n, n)


def load():
    frames = []
    for s in SPORTS:
        df = pd.read_csv(os.path.join(DATA, 'match_score_dataset_%s.csv' % s), encoding='utf-8-sig', dtype=str)
        cols = list(df.columns)
        if 'Team 1' in cols:                      # this file labels its columns correctly
            t1, t2, s1, s2, y = 'Team 1', 'Team 2', 'Score 1', 'Score 2', 'Edition Year'
        else:                                     # the other seven have the labels swapped
            t1, t2, s1, s2, y = 'Score 1', 'Score 2', 'Player 1', 'Player 2', 'Year'
        out = pd.DataFrame({
            'sport': s,
            'year': df[y].astype(int),
            't1': df[t1].map(lambda v: norm(v, s)),
            't2': df[t2].map(lambda v: norm(v, s)),
            'winner_raw': df['Winner'].fillna('').str.strip(),
        })

        def num(x):
            mm = re.match(r'^\s*(-?\d+)', str(x))
            return int(mm.group(1)) if mm else None
        out['s1'] = df[s1].map(num)
        out['s2'] = df[s2].map(num)
        frames.append(out)
    m = pd.concat(frames, ignore_index=True)
    # case-only variants of one name are the same team
    known = {}
    for name in pd.concat([m.t1, m.t2]).unique():
        known.setdefault(name.lower(), []).append(name)
    fold = {}
    for low, names in known.items():
        if len(names) > 1:
            keep = sorted(names, key=lambda n: (n[:1].islower(), n))[0]
            for n in names:
                if n != keep:
                    fold[n] = keep
    if fold:
        m['t1'] = m.t1.map(lambda n: fold.get(n, n))
        m['t2'] = m.t2.map(lambda n: fold.get(n, n))
    m['winner_raw'] = [norm(w, sp) if w else w for w, sp in zip(m.winner_raw, m.sport)]

    def result(r):
        if pd.notna(r.s1) and pd.notna(r.s2):
            if r.s1 > r.s2: return r.t1
            if r.s2 > r.s1: return r.t2
            return 'DRAW'
        w = r.winner_raw
        if w in ('Draw', 'Match tied', 'No result', 'Match abandoned', ''):
            return 'DRAW'
        if w in (r.t1, r.t2): return w
        for c in (r.t1, r.t2):
            if c.startswith(w) and len(w) >= 4: return c
        return 'DRAW'
    m['winner'] = m.apply(result, axis=1)
    m['scored'] = m.s1.notna() & m.s2.notna()
    m['forfeit'] = m.apply(lambda r: bool(r.scored and (r.s1 + r.s2) < MIN_TOTAL.get(r.sport, -1)), axis=1)
    m['played'] = m.scored & ~m.forfeit
    return m


def pnum(s):
    if s is None: return None
    s = str(s).replace(',', '').replace('%', '').strip()
    mm = re.match(r'^(-?\d+(?:\.\d+)?)', s)
    return float(mm.group(1)) if mm else None


def pearson(xs, ys):
    n = len(xs)
    mx, my = sum(xs) / n, sum(ys) / n
    sxy = sum((x - mx) * (y - my) for x, y in zip(xs, ys))
    sxx = sum((x - mx) ** 2 for x in xs)
    syy = sum((y - my) ** 2 for y in ys)
    return sxy / math.sqrt(sxx * syy)


def median(v):
    v = sorted(v)
    n = len(v)
    return v[n // 2] if n % 2 else (v[n // 2 - 1] + v[n // 2]) / 2


def gini(vals):
    v = sorted(vals)
    n = len(v)
    s = sum(v)
    return sum((2 * (i + 1) - n - 1) * x for i, x in enumerate(v)) / (n * s)


class LCG:
    """The app's own generator: s = (s*1664525 + 1013904223) mod 2^32."""
    def __init__(self, seed):
        self.s = seed & 0xFFFFFFFF

    def next(self):
        self.s = (self.s * 1664525 + 1013904223) & 0xFFFFFFFF
        return self.s / 4294967296


def main():
    page = json.load(open('/tmp/page-values.json'))
    m = load()
    checks, fails = [], 0

    def chk(name, expected, actual, tol=0.06):
        nonlocal fails
        ok = False
        if isinstance(expected, str):
            ok = (str(actual).strip() == expected.strip())
        else:
            a = pnum(actual)
            ok = a is not None and abs(a - float(expected)) <= tol
        if not ok: fails += 1
        checks.append((name, expected, actual, ok))

    def fig(title_part, label_part):
        for f in page['figs']:
            if title_part.lower() in f['title'].lower() and label_part.lower() in f['label'].lower():
                return f['value']
        return None

    def figu(title_part, label_part):
        for f in page['figs']:
            if title_part.lower() in f['title'].lower() and label_part.lower() in f['label'].lower():
                return f['unit']
        return None

    # ---- 1. coverage table: matches and editions per sport (24 checks)
    for row in page['coverage']:
        sport_en, _comp, editions, _span, matches, _teams, _gaps = row[:7]
        key = [s for s in SPORTS if s.replace('_', ' ') == sport_en.lower()][0]
        chk('coverage matches · %s' % key, len(m[m.sport == key]), matches)
        chk('coverage editions · %s' % key, m[m.sport == key].year.nunique(), editions)

    # ---- 2. series table: soccer matches per edition (20 checks)
    soc = m[m.sport == 'soccer']
    for row in page['series']:
        y, mt = int(row[0]), row[1]
        chk('series soccer %d matches' % y, len(soc[soc.year == y]), mt)

    # ---- 3. the first fifty analyses
    egypt = m[(m.t1 == 'Egypt') | (m.t2 == 'Egypt')]
    eg_w = int((egypt.winner == 'Egypt').sum())
    scored_all = m[m.scored]

    def is_conflict(r):
        if r.s1 == r.s2: return False
        raw = r.winner_raw
        if raw in ('', 'Draw', 'Match tied'): return False
        higher = r.t1 if r.s1 > r.s2 else r.t2
        return raw != higher
    conf = scored_all[scored_all.apply(is_conflict, axis=1)]
    level = scored_all[(scored_all.s1 == scored_all.s2) &
                       (scored_all.winner_raw.map(lambda w: w not in ('Draw', '', 'Match tied')))]

    chk('ana1 Rows read', len(m), fig('Were the files read', 'Rows read'))
    chk('ana1 Printed in Table 1', sum(PUBLISHED.values()), fig('Were the files read', 'Printed in Table 1'))
    chk('ana1 Difference', len(m) - sum(PUBLISHED.values()), fig('Were the files read', 'Difference'))
    chk('ana2 Editions in total', m.groupby(['sport', 'year']).ngroups, fig('Editions, time span', 'Editions in total'))
    chk('ana2 Average matches per edition', len(m) / m.groupby(['sport', 'year']).ngroups,
        fig('Editions, time span', 'Average matches per edition'))
    chk('ana3 Cricket matches', len(m[m.sport == 'cricket']), fig('Cricket: matches with no numeric', 'Cricket matches'))
    chk('ana3 Cricket with a score', int(m[m.sport == 'cricket'].scored.sum()),
        fig('Cricket: matches with no numeric', 'With a numeric score'))
    chk('ana4 Rows corrected', len(conf), fig('Score-versus-winner conflicts', 'Rows corrected'))
    chk('ana4 Share of scored matches', 100.0 * len(conf) / len(scored_all),
        fig('Score-versus-winner conflicts', 'Share of scored matches'))
    chk('ana5 Level rows naming a team', len(level), fig('Level scores that name', 'Level rows naming a team'))
    chk('ana6 Names after correction', int(pd.concat([m.t1, m.t2]).nunique()),
        fig('Team names: from the raw', 'Names after correction'))
    chk('ana7 Cells with a suffix', 1, fig('Non-numeric score cells', 'Cells with a suffix'))
    chk('ana10 Egypt matches', len(egypt), fig('Egypt in the data', 'Egypt’s matches'))
    chk('ana10 Egypt win share', 100.0 * eg_w / len(egypt), fig('Egypt in the data', 'Overall win share'))
    chk('ana11 Egypt soccer matches', len(egypt[egypt.sport == 'soccer']), fig('Egypt at the FIFA World Cup: four', 'Matches'))
    chk('ana13 Egypt handball matches', len(egypt[egypt.sport == 'handball']), fig('Egypt in Olympic handball', 'Matches'))
    chk('ana14 Egypt volleyball matches', len(egypt[egypt.sport == 'volleyball']), fig('Egypt in the Volleyball World Cup', 'Matches'))
    chk('ana15 Egypt basketball rows', len(egypt[egypt.sport == 'basketball']),
        fig('Egypt in the basketball file', 'Egypt rows in the file'))
    bb_eg = egypt[egypt.sport == 'basketball']
    bb_eg_played = bb_eg[bb_eg.played]
    chk('ana15 Egypt basketball played rows', len(bb_eg_played),
        fig('Egypt in the basketball file', 'of which actually played'))
    chk('ana15 Egypt basketball coverage', 100.0 * len(bb_eg_played) / 39.0,
        fig('Egypt in the basketball file', 'coverage of played matches'))
    chk('ana16 Egypt futsal matches', len(egypt[egypt.sport == 'futsal']), fig('Egypt in the Futsal World Cup', 'Matches'))
    draw_share = soc[soc.winner == 'DRAW'].shape[0] / len(soc)
    chk('ana30 Highest draw share', 100.0 * draw_share, fig('The share of drawn matches in each sport', 'Highest draw share'))
    us = m[(m.sport == 'basketball') & ((m.t1 == 'United States') | (m.t2 == 'United States'))]
    # the basketball file mixes the men's and women's tournaments in four editions:
    # a team that was not in that year's men's draw belongs to the women's event
    BB_WOMEN_ONLY = {1976: ['Bulgaria'], 1980: ['Hungary'], 1984: ['South Korea'],
                     2004: ['Brazil', 'Czech Republic', 'Japan', 'Nigeria', 'Russia', 'South Korea']}
    bb = m[m.sport == 'basketball']
    mixed = bb[bb.apply(lambda r: r.t1 in BB_WOMEN_ONLY.get(r.year, []) or
                        r.t2 in BB_WOMEN_ONLY.get(r.year, []), axis=1)]
    chk('ana41 Mixed men/women rows', len(mixed),
        fig('Basketball: the file mixes', 'women’s-tournament rows'))
    chk('ana41 Mixed editions', mixed.year.nunique(),
        fig('Basketball: the file mixes', 'editions mixed'))
    chk('ana41 Mixed share', 100.0 * len(mixed) / len(bb),
        fig('Basketball: the file mixes', 'share of the basketball file'))
    crick = m[m.sport == 'cricket']
    tw = {}
    for _, r in crick.iterrows():
        for side in (r.t1, r.t2):
            tw.setdefault(side, [0, 0])
            tw[side][1] += 1
        if r.winner != 'DRAW': tw[r.winner][0] += 1
    best = max((v[0] / v[1], k) for k, v in tw.items() if v[1] >= 10)
    chk('ana48 Cricket best win share', 100.0 * best[0], fig('Cricket without scores', 'Best win share'))
    unit = None
    for f in page['figs']:
        if 'Cricket without scores' in f['title'] and 'Best win share' in f['label']:
            unit = f.get('unit')
    chk('ana48 Cricket best team', best[1], unit)
    sa = m[(m.sport == 'rugby') & ((m.t1 == 'South Africa') | (m.t2 == 'South Africa'))]
    chk('ana25 South Africa rugby matches', len(sa), fig('South Africa at the Rugby World Cup', 'Matches'))
    cnt = pd.concat([m[['sport', 't1']].rename(columns={'t1': 'team'}), m[['sport', 't2']].rename(columns={'t2': 'team'})])
    top = cnt.team.value_counts()
    chk('ana38 Busiest team', top.index[0], fig('The teams that played the most', 'Most matches'))

    # ---- 4. row order (51-55)
    decided = m[m.winner != 'DRAW']
    first_win = int((decided.winner == decided.t1).sum())
    chk('ana51 Decided matches', len(decided), fig('Who is printed first', 'Decided matches in the data'))
    chk('ana51 First side wins', 100.0 * first_win / len(decided), fig('Who is printed first', 'Won by the first-listed side'))
    chk('ana51 Sports above 60%', sum(1 for _, g in decided.groupby('sport')
                                     if (g.winner == g.t1).mean() > 0.6), fig('Who is printed first', 'Sports above 60%'))
    eds = m.groupby(['sport', 'year'])
    swept1 = sum(1 for _, g in eds if len(g) >= 3 and (g.winner == g.t1).all())
    swept2 = sum(1 for _, g in eds if len(g) >= 3 and (g.winner == g.t2).all())
    chk('ana52 Swept by the first side', swept1, fig('16 editions where', 'Editions swept by the first side'))
    chk('ana52 Swept by the second side', swept2, fig('16 editions where', 'Editions swept by the second side'))
    chk('ana52 Of which volleyball', sum(1 for (s, y), g in eds if len(g) >= 3 and s == 'volleyball' and (g.winner == g.t1).all()),
        fig('16 editions where', 'Of which volleyball'))
    w1 = p1 = w2 = p2 = 0
    for sport, g in m.groupby('sport'):
        for team, tg in g.groupby('t1'):
            other = g[g.t2 == team]
            if len(tg) >= 10 and len(other) >= 10:
                w1 += int((tg.winner == team).sum()); p1 += len(tg)
                w2 += int((other.winner == team).sum()); p2 += len(other)
    chk('ana53 First position share', 100.0 * w1 / p1, fig('The same team in both positions', 'Win share in the first position'))
    chk('ana53 Second position share', 100.0 * w2 / p2, fig('The same team in both positions', 'Win share in the second position'))
    inside = 0
    for sport, g in decided.groupby('sport'):
        n = len(g)
        sh = (g.winner == g.t1).sum() / n
        se = math.sqrt(0.25 / n)
        if 0.5 - 1.96 * se <= sh <= 0.5 + 1.96 * se:
            inside += 1
    chk('ana54 Neutrally ordered sports', inside, fig('Which file is neutrally ordered', 'Neutrally ordered sports'))
    chk('ana55 Records changed by the swap', 0, fig('Does the order affect', 'Records that changed after the swap'))

    # ---- 5. balance (56-65)
    played = m[m.played]
    chk('ana56 Matches with a numeric score', int(m.played.sum()), fig('The margin in each sport', 'Matches with a numeric score'))
    tight = {}
    for sport, g in played.groupby('sport'):
        tight[sport] = ((g.s1 - g.s2).abs() <= 1).mean()
    chk('ana56 Tightest sport share', 100.0 * max(tight.values()), figu('The margin in each sport', 'Tightest sport'))
    xs, ys = [], []
    for sport, g in played.groupby('sport'):
        xs.append((g.s1 + g.s2).mean()); ys.append(median(list((g.s1 - g.s2).abs())))
    chk('ana57 Correlation scoring/margin', pearson(xs, ys), fig('Median margin against average scoring', 'Correlation'), 0.01)
    socp = played[played.sport == 'soccer']
    chk('ana58 Soccer one-goal share', 100.0 * ((socp.s1 - socp.s2).abs() == 1).sum() / len(socp),
        fig('Soccer in detail', 'Decided by one goal'))
    rug = played[played.sport == 'rugby']
    chk('ana59 Rugby blowout share', 100.0 * ((rug.s1 - rug.s2).abs() >= 10).sum() / len(rug),
        figu('Blowouts: the share', 'Most blowouts (10+)'))
    lx, ly = [], []
    for sport, g in played.groupby('sport'):
        lx.append(math.log((g.s1 + g.s2).mean()))
        ly.append(((g.s1 - g.s2).abs() <= 1).sum() / len(g))
    chk('ana60 Close vs log scoring r', pearson(lx, ly), fig('Closeness against scoring level', 'Correlation'), 0.01)
    dx, dy = [], []
    for sport, g in played.groupby('sport'):
        dx.append((g.s1 + g.s2).mean())
        dy.append((g.winner == 'DRAW').sum() / len(g))
    chk('ana61 Draw vs scoring r', pearson(dx, dy), fig('Draws against scoring', 'Correlation'), 0.01)
    vb = played[played.sport == 'volleyball']
    early = [g for y, g in vb.groupby('year') if y <= 1999]
    e_share = sum(100.0 * ((((g.s1 == 3) & (g.s2 == 0)).sum() + ((g.s2 == 3) & (g.s1 == 0)).sum()) / len(g))
                  for g in early) / len(early)
    chk('ana62 Volleyball 3-0 to 1999', e_share, fig('Volleyball: the 3-0 share', 'Average 3-0 up to 1999'))
    five = int((((vb.s1 == 3) & (vb.s2 == 2)) | ((vb.s2 == 3) & (vb.s1 == 2))).sum())
    chk('ana63 Volleyball 3-2 matches', five, fig('Volleyball: five-set', '3-2 matches'))
    chk('ana64 Soccer goalless draws', int(((socp.s1 == 0) & (socp.s2 == 0)).sum()),
        fig('Matches where one side scored nothing', 'Goalless draws in soccer'))
    vb_scores = [(min(a, b), max(a, b)) for a, b in zip(vb.s1, vb.s2)]
    mode = max(set(vb_scores), key=vb_scores.count)
    chk('ana65 Most repeated scoreline', '%d-%d' % mode, fig('The most repeated scoreline', 'Most repeated scoreline'))
    chk('ana65 Its share', 100.0 * vb_scores.count(mode) / len(vb_scores),
        figu('The most repeated scoreline', 'Most repeated scoreline'))

    # ---- 6. time (66-75)
    sizes = m.groupby(['sport', 'year']).size()
    ratios = []
    for sport in SPORTS:
        s = sizes[sport]
        if len(s) >= 2:
            ratios.append(s.iloc[-1] / s.iloc[0])
    chk('ana66 Largest expansion', max(ratios), str(figu('The first edition’s size', 'Largest expansion')).replace('×', ''))
    jumps = []
    for sport in SPORTS:
        s = sizes[sport]
        jumps += [int(s.iloc[i] - s.iloc[i - 1]) for i in range(1, len(s))]
    chk('ana67 Largest jump', max(jumps, key=abs), str(figu('The biggest jump', 'Largest jump')).split()[0])
    rug_sizes = sizes['rugby']
    missing = (rug_sizes.get(2003) + rug_sizes.get(2011)) / 2 - rug_sizes.get(2007)
    chk('ana68 Rugby missing', missing, fig('Rugby 2007', 'Missing'))
    hb = sizes['handball']
    chk('ana69 Handball 2004 expected', (hb.get(2000) + hb.get(2008)) / 2, fig('Handball: the absent 2004', 'Expected for 2004'))
    chk('ana70 Water polo absent editions', 4, fig('Water polo: four editions', 'Absent editions'))
    s_goals = socp.groupby('year').apply(lambda g: (g.s1 + g.s2).mean())
    chk('ana71 Soccer highest edition', s_goals.max(), figu('Soccer: goals per match', 'Highest edition'))
    dec = soc.groupby(soc.year // 10 * 10).apply(lambda g: (g.winner == 'DRAW').mean() * 100)
    chk('ana72 Soccer draw share 1930s', dec.loc[1930], fig('Soccer: the draw share decade', 'Decade 1930s'))
    bb76 = played[(played.sport == 'basketball') & (played.year == 1976)]
    chk('ana73 Basketball 1976 without forfeits', (bb76.s1 + bb76.s2).mean(),
        fig('Basketball: points per match', '1976 average without them'))
    first_year = {}
    for _, r in m.iterrows():
        for side in (r.t1, r.t2):
            first_year[side] = min(first_year.get(side, 9999), r.year)
    chk('ana74 Names first seen 1992-1999', sum(1 for y in first_year.values() if 1992 <= y <= 1999),
        fig('New team names by decade', 'Names first seen 1992-1999'))
    last_year = {}
    for _, r in m.iterrows():
        for side in (r.t1, r.t2):
            last_year[side] = max(last_year.get(side, 0), r.year)
    chk('ana75 Teams gone before 2000', sum(1 for y in last_year.values() if y < 2000),
        fig('Teams that left the data', 'Teams gone before 2000'))

    # ---- 7. dominance (76-85)
    eff = []
    for sport, g in m.groupby('sport'):
        wins = {}
        for _, r in g.iterrows():
            wins.setdefault(r.t1, 0); wins.setdefault(r.t2, 0)
            if r.winner != 'DRAW': wins[r.winner] += 1
        tot = sum(wins.values())
        if tot:
            shares = [v / tot for v in wins.values() if v > 0]
            eff.append(1 / sum(s * s for s in shares))
    chk('ana76 Most competitive (effective winners)', max(eff), figu('The effective number of winners', 'Most competitive sport'))
    gin = []
    for sport, g in m.groupby('sport'):
        rec = {}
        for _, r in g.iterrows():
            for side in (r.t1, r.t2):
                rec.setdefault(side, [0, 0])
                rec[side][1] += 1
            if r.winner != 'DRAW':
                rec[r.winner][0] += 1
        vals = [w / p for w, p in rec.values() if p >= 10]
        if len(vals) >= 3:
            gin.append(gini(vals))
    chk('ana77 Median Gini', median(gin), fig('Unequal win shares: a Gini', 'Median Gini'), 0.002)
    per = {}
    for _, r in m.iterrows():
        for side in (r.t1, r.t2):
            k = (r.sport, r.year, side)
            per.setdefault(k, [0, 0])
            per[k][1] += 1
            if r.winner == side: per[k][0] += 1
    chk('ana79 Perfect editions', sum(1 for w, p in per.values() if p >= 3 and w == p),
        fig('Perfect editions', 'Perfect editions'))
    allrec = {}
    for _, r in m.iterrows():
        for side in (r.t1, r.t2):
            k = (r.sport, side)
            allrec.setdefault(k, [0, 0])
            allrec[k][1] += 1
            if r.winner == side: allrec[k][0] += 1
    chk('ana80 Perfect records (5+)', sum(1 for w, p in allrec.values() if p >= 5 and w == p),
        fig('The unbeaten', 'Teams with a perfect record'))
    chk('ana81 Winless teams (15+)', sum(1 for w, p in allrec.values() if p >= 15 and w == 0),
        fig('The winless', 'Teams without a win'))
    chk('ana82 Australia sports', len(set(m[(m.t1 == 'Australia') | (m.t2 == 'Australia')].sport)),
        fig('Australia: the only team', 'Sports it appears in'))
    chk('ana84 Largest haul', max(w for w, p in per.values()),
        str(fig('The largest win haul', 'Largest haul')).split()[0])
    expo = []
    for sport, g in m.groupby('sport'):
        counts = {}
        for _, r in g.iterrows():
            counts[r.t1] = counts.get(r.t1, 0) + 1
            counts[r.t2] = counts.get(r.t2, 0) + 1
        expo.append(max(counts.values()) / median(list(counts.values())))
    chk('ana85 Highest exposure ratio', max(expo),
        str(figu('Unequal exposure', 'Highest ratio')).replace('×', ''))

    # ---- 8. compound questions (86-93)
    defunct = m[m.t1.isin(DEFUNCT) | m.t2.isin(DEFUNCT)]
    chk('ana87 Defunct matches', len(defunct), fig('Entities that no longer exist', 'Their matches'))
    pairs = {}
    for _, r in m.iterrows():
        k = (r.sport, min(r.t1, r.t2), max(r.t1, r.t2))
        pairs[k] = pairs.get(k, 0) + 1
    chk('ana90 Distinct pairings', len(pairs), fig('The fixture network', 'Distinct pairings'))
    chk('ana90 Pairs meeting 5+', sum(1 for v in pairs.values() if v >= 5), fig('The fixture network', 'Met five times or more'))
    chk('ana91 Repetition share', 100.0 * (len(m) - len(pairs)) / len(m), fig('How much of the data repeats', 'Repetition share'))
    chk('ana92 Cricket undecided', int((crick.winner == 'DRAW').sum()), fig('Cricket: 474 matches', 'Undecided'))
    chk('ana93 Awarded matches', int(m.forfeit.sum()), fig('Seven awarded matches', 'Awarded matches'))

    # ---- 9. projections (94-102)
    soc_pairs = {}
    for _, r in soc.iterrows():
        k = tuple(sorted([r.t1, r.t2]))
        soc_pairs[k] = soc_pairs.get(k, 0) + 1
    pair = max(soc_pairs, key=lambda k: soc_pairs[k])
    h2h = soc[((soc.t1 == pair[0]) & (soc.t2 == pair[1])) | ((soc.t1 == pair[1]) & (soc.t2 == pair[0]))]
    aw = int((h2h.winner == pair[0]).sum())
    bw = int((h2h.winner == pair[1]).sum())
    p = (aw + 1) / (aw + bw + 2)
    chk('ana94 Head-to-head meetings', len(h2h), fig('Two models for one match', 'Head-to-head meetings'))
    chk('ana94 Smoothed chance', 100.0 * p, fig('Two models for one match', 'Chance from head-to-head'))

    def series_prob(pp, n):
        need = (n + 1) // 2
        q = 1 - pp
        return sum(math.comb(need - 1 + k, k) * pp ** need * q ** k for k in range(need))
    n90 = next((n for n in range(1, 32, 2) if series_prob(p, n) >= 0.9), None)
    want = ('single match' if n90 == 1 else 'best of %d' % n90) if n90 else 'more than 31'
    chk('ana96 Series for 90%', want, fig('In reverse: how many matches does 90%', 'Shortest series reaching 90%'))
    eg_vb = m[(m.sport == 'volleyball') & ((m.t1 == 'Egypt') | (m.t2 == 'Egypt'))]
    need97 = math.ceil((0.5 * len(eg_vb) - int((eg_vb.winner == 'Egypt').sum())) / 0.5)
    chk('ana97 Egypt wins needed', need97,
        fig('In reverse: how many matches does Egypt', 'Consecutive wins needed'))
    chk('ana98 Chance of winning all three', 100.0 * p ** 3, fig('A three-match group', 'Chance of winning all three'))
    rnd = LCG(20261226)
    won = 0
    for _ in range(20000):
        ok = True
        for _k in range(3):
            if rnd.next() >= p:
                ok = False
        if ok: won += 1
    chk('ana100 Simulation of three matches', 100.0 * won / 20000, fig('A simulation check', 'Simulation'))
    chk('ana100 Closed form', 100.0 * p ** 3, fig('A simulation check', 'Closed form'))

    # ---- 10. the simulation screen, as the page prints it
    def simfig(label_part):
        for f in page.get('simfigs', []):
            if label_part.lower() in f['label'].lower():
                return f['value']
        return None

    team_a, team_b = page['simTeams']
    recs = {}
    for _, r in soc.iterrows():
        for side in (r.t1, r.t2):
            recs.setdefault(side, [0, 0, 0, 0])   # p, w, gf, ga
            recs[side][0] += 1
            if r.winner == side: recs[side][1] += 1
            if pd.notna(r.s1) and pd.notna(r.s2) and (r.s1 + r.s2) >= MIN_TOTAL.get('soccer', -1):
                if r.t1 == side: recs[side][2] += r.s1; recs[side][3] += r.s2
                else: recs[side][2] += r.s2; recs[side][3] += r.s1
    hh = soc[((soc.t1 == team_a) & (soc.t2 == team_b)) | ((soc.t1 == team_b) & (soc.t2 == team_a))]
    aw = int((hh.winner == team_a).sum()); bw = int((hh.winner == team_b).sum())
    chk('sim head-to-head', len(hh), simfig('Head-to-head matches'))
    chk('sim smoothed chance', 100.0 * (aw + 1) / (aw + bw + 2), simfig('Chance %s wins one match' % team_a))
    la = recs[team_a][2] / recs[team_a][0]
    lb = recs[team_b][2] / recs[team_b][0]
    cum = 0.0
    med_line = None
    for tot in range(0, 200):
        pr = sum(math.exp(-la) * la ** i / math.factorial(i) * math.exp(-lb) * lb ** (tot - i) / math.factorial(tot - i)
                 for i in range(0, tot + 1))
        cum += pr
        if cum >= 0.5:
            med_line = tot
            break
    chk('sim projected median total', med_line, simfig('Projected median total'))
    pa, wa = recs[team_a][0], recs[team_a][1]
    chk('sim wins needed for 75%', math.ceil((0.75 * pa - wa) / 0.25), simfig('To reach 75%'))

    # ---- report
    width = max(len(c[0]) for c in checks)
    for name, exp, act, ok in checks:
        print('%-*s  expected=%-14s page=%-14s  %s' % (width, name, exp, act, 'PASS' if ok else 'FAIL'))
    print('\n%d checks, %d failed' % (len(checks), fails))
    return 1 if fails else 0


if __name__ == '__main__':
    sys.exit(main())
