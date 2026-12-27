#!/usr/bin/env python3
"""Build the embedded snapshot for the team ball sports app.

Reads the 12 source CSVs exactly as published (Mendeley Data V2, DOI
10.17632/2pt4vmyf27.2) and writes build/snapshot.json:

  { meta: {...}, sports: [...], teams: [...], matches: [[s,y,a,b,s1,s2,w,fl], ...],
    issues: {...}, editions: {...} }

Every correction the app applies is counted here and printed in the app's
data-issues table, so nothing is changed silently.
"""
import csv, json, os, re, collections

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
DATA = os.path.join(ROOT, 'data')

SPORTS = [
    # id, English, Arabic, competition EN, competition AR, file
    ('basketball', 'Basketball', 'كرة السلة', 'Summer Olympic Games (men)', 'الألعاب الأولمبية الصيفية (رجال)'),
    ('cricket', 'Cricket', 'الكريكيت', 'ICC Men\u2019s Cricket World Cup', 'كأس العالم للكريكيت (رجال)'),
    ('field_hockey', 'Field hockey', 'الهوكي', 'Men\u2019s FIH Hockey World Cup', 'كأس العالم للهوكي (رجال)'),
    ('futsal', 'Futsal', 'كرة الصالات', 'FIFA Futsal World Cup', 'كأس العالم لكرة الصالات'),
    ('handball', 'Handball', 'كرة اليد', 'Summer Olympic Games (men)', 'الألعاب الأولمبية الصيفية (رجال)'),
    ('ice_hockey', 'Ice hockey', 'هوكي الجليد', 'Winter Olympic Games (men)', 'الألعاب الأولمبية الشتوية (رجال)'),
    ('lacrosse', 'Lacrosse', 'اللاكروس', 'World Lacrosse Men\u2019s World Cup', 'كأس العالم لللاكروس (رجال)'),
    ('roller_hockey', 'Roller hockey', 'هوكي الرولر', 'World Skate Roller Hockey World Cup', 'كأس العالم لهوكي الرولر'),
    ('rugby', 'Rugby', 'الرجبي', 'Rugby World Cup', 'كأس العالم للرجبي'),
    ('soccer', 'Soccer', 'كرة القدم', 'FIFA World Cup', 'كأس العالم لكرة القدم'),
    ('volleyball', 'Volleyball', 'الكرة الطائرة', 'FIVB Volleyball Men\u2019s World Cup', 'كأس العالم للكرة الطائرة (رجال)'),
    ('water_polo', 'Water polo', 'كرة الماء', 'FINA Men\u2019s Water Polo World Cup', 'كأس العالم لكرة الماء (رجال)'),
]

# Alias map: source spelling -> canonical name. Only aliases of the SAME entity
# at the same time are merged; predecessor states (Soviet Union, Czechoslovakia,
# Yugoslavia, Zaire, Dutch East Indies, Western Samoa) are kept apart on purpose.
ALIAS = {
    'USA': 'United States',
    'IR Iran': 'Iran',
    'China PR': 'China',
    'Korea Republic': 'South Korea',
    'Korea DPR': 'North Korea',
    'Germany FR': 'West Germany',
    'German DR': 'East Germany',
    'GreatBritain': 'Great Britain',
    'Canda': 'Canada',
    'France*': 'France',
    'Ireland Republic of Ireland': 'Ireland',
    'Turkey': 'T\u00fcrkiye',
    'RFU': 'Russia',
}

# Truncated names: the full name exists in the same sport, so the mapping is
# unambiguous. Applied and counted.
TRUNC = {'Hong': 'Hong Kong', 'Korea': 'South Korea'}

# Names that are the same team written differently in a single row. Each one is
# checked against the rest of the file before it is applied: the corrected name
# already exists in the same sport, and the two never appear in the same edition
# as two different sides.
SPACING = {'WestGermany': 'West Germany'}          # a missing space in 4 ice hockey rows
DOUBLED = {'Switzerland Switzerland': 'Switzerland'}  # the name printed twice in one lacrosse row
ALT_NAME = {'Iroquois Nationals': 'Iroquois'}      # the same national side, two official spellings
SPORT_ALIAS = {('ice_hockey', 'United Kingdom'): 'Great Britain'}  # the 1948 side is the Great Britain team

# A scoreline that the sport cannot produce is an administrative result, not a
# played score: basketball is never decided 2-0 and lacrosse never 1-0. Those
# rows stay in the match and win counts and are flagged, then left out of every
# scoring calculation (averages, margins, scorelines, models).
MIN_TOTAL = {'basketball': 20, 'lacrosse': 5}

# Names that cannot be resolved without guessing. Left as published, flagged,
# and excluded from country-level tables.
UNRESOLVED = {'South', 'Republic'}

COMPOSITE = {'West Indies', 'Great Britain', 'United Ireland'}

# Editions the source itself does not carry. Stated in the app as gaps; never
# filled and never interpolated.
GAPS = {
    'soccer': {'years': [2018, 2022],
               'en': 'After the last soccer edition in this file (2014). The dataset was published in 2024, so later World Cups are outside it.',
               'ar': '\u0628\u0639\u062f \u0622\u062e\u0631 \u0646\u0633\u062e\u0629 \u0643\u0631\u0629 \u0642\u062f\u0645 \u0641\u064a \u0647\u0630\u0627 \u0627\u0644\u0645\u0644\u0641 (2014). \u0627\u0644\u0628\u064a\u0627\u0646\u0627\u062a \u0646\u0634\u0631\u062a 2024\u060c \u0641\u0643\u0623\u0633 \u0627\u0644\u0639\u0627\u0644\u0645 \u0627\u0644\u062a\u0627\u0644\u064a\u0629 \u062e\u0627\u0631\u062c\u0647\u0627.'},
    'handball': {'years': [2004],
                 'en': 'The 2004 Olympic handball tournament is absent from the source\u2019s own edition list and from the data.',
                 'ar': '\u062f\u0648\u0631\u0629 \u0643\u0631\u0629 \u0627\u0644\u064a\u062f \u0627\u0644\u0623\u0648\u0644\u0645\u0628\u064a\u0629 2004 \u063a\u0627\u0626\u0628\u0629 \u0639\u0646 \u0642\u0627\u0626\u0645\u0629 \u0627\u0644\u0646\u0633\u062e \u0641\u064a \u0627\u0644\u0645\u0635\u062f\u0631 \u0648\u0639\u0646 \u0627\u0644\u0628\u064a\u0627\u0646\u0627\u062a.'},
    'water_polo': {'years': [1987, 1989, 1991, 1997],
                   'en': 'The source states these four Water Polo World Cup editions are missing because the data was unavailable.',
                   'ar': '\u0627\u0644\u0645\u0635\u062f\u0631 \u064a\u0630\u0643\u0631 \u0623\u0646 \u0647\u0630\u0647 \u0627\u0644\u0646\u0633\u062e \u0627\u0644\u0623\u0631\u0628\u0639 \u0645\u0646 \u0643\u0623\u0633 \u0627\u0644\u0639\u0627\u0644\u0645 \u0644\u0643\u0631\u0629 \u0627\u0644\u0645\u0627\u0621 \u063a\u0627\u0626\u0628\u0629 \u0644\u0639\u062f\u0645 \u062a\u0648\u0641\u0631 \u0627\u0644\u0628\u064a\u0627\u0646\u0627\u062a.'},
    'rugby': {'years': [], 'en': 'The 2007 edition holds 8 matches while every neighbouring edition holds 31-48: it is incomplete in this dataset.',
              'ar': '\u0646\u0633\u062e\u0629 2007 \u062a\u062d\u062a\u0648\u064a 8 \u0645\u0628\u0627\u0631\u064a\u0627\u062a \u0641\u0642\u0637 \u0628\u064a\u0646\u0645\u0627 \u062a\u062d\u062a\u0648\u064a \u0643\u0644 \u0646\u0633\u062e\u0629 \u0645\u062c\u0627\u0648\u0631\u0629 \u0639\u0644\u0649 31-48\u060c \u0623\u064a \u0623\u0646\u0647\u0627 \u0646\u0627\u0642\u0635\u0629 \u0641\u064a \u0647\u0630\u0647 \u0627\u0644\u0628\u064a\u0627\u0646\u0627\u062a.'}
}

# Per-sport totals printed in the article's Table 1, used to check that the
# files were read completely (analysis 1).
PUBLISHED = {'basketball': 710, 'cricket': 474, 'field_hockey': 645, 'futsal': 412,
             'handball': 412, 'ice_hockey': 750, 'lacrosse': 306, 'roller_hockey': 257,
             'rugby': 325, 'soccer': 852, 'volleyball': 706, 'water_polo': 266}

ISSUES = collections.Counter()
ISSUES_SP = collections.Counter()
EXAMPLES = collections.defaultdict(list)
CUR = {'sport': None}

def note(kind, rec):
    ISSUES[kind] += 1
    ISSUES_SP[(kind, CUR['sport'])] += 1
    if len(EXAMPLES[kind]) < 6:
        EXAMPLES[kind].append(rec)

def clean_name(raw):
    n = raw.strip()
    if n != raw:
        note('whitespace', {'raw': raw, 'fixed': n})
    if n.endswith('*'):
        note('footnote_mark', {'raw': n, 'fixed': n[:-1]})
        n = n[:-1].strip()
    if n in DOUBLED:
        note('doubled_name', {'raw': n, 'fixed': DOUBLED[n]})
        n = DOUBLED[n]
    if n in SPACING:
        note('missing_space', {'raw': n, 'fixed': SPACING[n]})
        n = SPACING[n]
    if n in ALT_NAME:
        note('alt_name', {'raw': n, 'fixed': ALT_NAME[n]})
        n = ALT_NAME[n]
    if (CUR['sport'], n) in SPORT_ALIAS:
        note('sport_alias', {'sport': CUR['sport'], 'raw': n, 'fixed': SPORT_ALIAS[(CUR['sport'], n)]})
        n = SPORT_ALIAS[(CUR['sport'], n)]
    if n in TRUNC:
        note('truncated_name', {'raw': n, 'fixed': TRUNC[n]})
        n = TRUNC[n]
    if n in ALIAS:
        if n != ALIAS[n]:
            note('alias', {'raw': n, 'fixed': ALIAS[n]})
        n = ALIAS[n]
    return n

def parse_score(raw):
    s = raw.strip()
    if s == '':
        return None, False
    m = re.match(r'^(-?\d+)', s)
    if not m:
        note('score_unparsed', {'raw': raw})
        return None, False
    if m.group(1) != s:
        note('score_suffix', {'raw': s, 'value': int(m.group(1))})
        return int(m.group(1)), True
    return int(m.group(1)), False

def main():
    sports_meta = []
    teams = []
    team_ix = {}
    matches = []
    editions = collections.defaultdict(dict)
    raw_rows = 0

    def tid(name):
        if name not in team_ix:
            team_ix[name] = len(teams)
            teams.append(name)
        return team_ix[name]

    for si, (sid, en, ar, comp_en, comp_ar) in enumerate(SPORTS):
        CUR['sport'] = sid
        path = os.path.join(DATA, 'match_score_dataset_%s.csv' % sid)
        with open(path, encoding='utf-8-sig', newline='') as f:
            rows = list(csv.DictReader(f))
        hdr = list(rows[0].keys())
        schema_b = 'Team 1' not in hdr
        if schema_b:
            # The header labels are swapped in 7 of the 12 files: the columns
            # named "Score 1/Score 2" hold the team names and the columns named
            # "Player 1/Player 2" hold the scores.
            t1k, t2k, s1k, s2k, yk = 'Score 1', 'Score 2', 'Player 1', 'Player 2', 'Year'
            note('header_swap_file', {'sport': sid, 'header': hdr})
        else:
            t1k, t2k, s1k, s2k, yk = 'Team 1', 'Team 2', 'Score 1', 'Score 2', 'Edition Year'

        sports_meta.append({'id': sid, 'en': en, 'ar': ar, 'comp_en': comp_en,
                            'comp_ar': comp_ar, 'schemaB': schema_b,
                            'rows': len(rows)})
        for r in rows:
            raw_rows += 1
            y = int(r[yk].strip())
            t1 = clean_name(r[t1k])
            t2 = clean_name(r[t2k])
            s1, suf1 = parse_score(r[s1k])
            s2, suf2 = parse_score(r[s2k])
            wraw_raw = r['Winner'].strip()
            # The winner cell goes through the same name rules as the team
            # cells, otherwise "Turkey" would not match "Türkiye".
            wraw = clean_name(wraw_raw) if wraw_raw else wraw_raw
            fl = 0

            # Winner resolution
            if s1 is not None and s2 is not None:
                if s1 == s2:
                    w = -1
                    if wraw not in ('Draw', 'Match tied', ''):
                        note('drawn_with_winner_label', {'sport': sid, 'y': y, 't1': t1, 't2': t2,
                                                's1': s1, 's2': s2, 'winner': wraw})
                        fl |= 1
                else:
                    true_w = t1 if s1 > s2 else t2
                    if wraw == true_w:
                        w = tid(true_w)
                    elif wraw == 'Draw' or wraw == '':
                        w = tid(true_w)
                        note('draw_label_on_score', {'sport': sid, 'y': y, 't1': t1, 't2': t2,
                                                     's1': s1, 's2': s2, 'winner': wraw})
                        fl |= 1
                    else:
                        w = tid(true_w)
                        note('winner_conflict', {'sport': sid, 'y': y, 't1': t1, 't2': t2,
                                                 's1': s1, 's2': s2, 'winner': wraw,
                                                 'derived': true_w})
                        fl |= 1
            else:
                # No scores (cricket): the published Winner field is the only
                # evidence, so it is used as published.
                if wraw in ('Draw', 'Match tied'):
                    w = -1
                    note('no_score_draw', {'sport': sid, 'y': y, 't1': t1, 't2': t2, 'winner': wraw})
                elif wraw in ('No result', 'Match abandoned'):
                    w = -1
                    note('no_result', {'sport': sid, 'y': y, 't1': t1, 't2': t2, 'winner': wraw})
                else:
                    wn = clean_name(wraw)
                    if wn not in (t1, t2):
                        # e.g. "United Arab" for "United Arab Emirates"
                        pref = [c for c in (t1, t2) if c.startswith(wn) and len(wn) >= 4]
                        if len(pref) == 1:
                            note('winner_prefix', {'sport': sid, 'y': y, 'winner': wn, 'fixed': pref[0]})
                            wn = pref[0]
                        else:
                            note('winner_unknown', {'sport': sid, 'y': y, 'winner': wn, 't1': t1, 't2': t2})
                            wn = None
                    w = tid(wn) if wn else -1
                fl |= 2

            if suf1 or suf2:
                fl |= 4
            if s1 is not None and s2 is not None and (s1 + s2) < MIN_TOTAL.get(sid, -1):
                # Impossible scoreline: an awarded result (forfeit), not a played one.
                note('forfeit_score', {'sport': sid, 'y': y, 't1': t1, 't2': t2, 's1': s1, 's2': s2})
                fl |= 32
            if sid == 'volleyball' and s1 is not None and s2 is not None and (s1 > 3 or s2 > 3):
                # A best-of-five volleyball match cannot end with more than three sets
                # on either side. Kept as published and flagged, never corrected.
                note('impossible_set_score', {'sport': sid, 'y': y, 't1': t1, 't2': t2, 's1': s1, 's2': s2})
                fl |= 64
            if t1 == t2:
                note('same_team_twice', {'sport': sid, 'y': y, 'team': t1, 's1': s1, 's2': s2})
                fl |= 16
            a, b = tid(t1), tid(t2)
            if t1 in UNRESOLVED or t2 in UNRESOLVED:
                fl |= 8
                note('unresolved_name', {'sport': sid, 'y': y, 't1': t1, 't2': t2})
            matches.append([si, y, a, b, -1 if s1 is None else s1,
                            -1 if s2 is None else s2, w, fl])
            editions[sid][y] = editions[sid].get(y, 0) + 1

    # Case-only variants of a name that is already in the file ("australia" next
    # to "Australia") are the same team. Fold them and count every cell.
    lower = {}
    for i, nm in enumerate(teams):
        lower.setdefault(nm.lower(), []).append(i)
    remap = {}
    for key, ids in lower.items():
        if len(ids) < 2:
            continue
        keep = min(ids, key=lambda i: (teams[i][:1].islower(), teams[i]))
        for i in ids:
            if i != keep:
                remap[i] = keep
    if remap:
        for m in matches:
            for pos in (2, 3):
                if m[pos] in remap:
                    note('case_variant', {'raw': teams[m[pos]], 'fixed': teams[remap[m[pos]]]})
                    m[pos] = remap[m[pos]]
            if m[6] >= 0 and m[6] in remap:
                m[6] = remap[m[6]]
        order = [i for i in range(len(teams)) if i not in remap]
        newix = {old: new for new, old in enumerate(order)}
        teams = [teams[i] for i in order]
        for m in matches:
            m[2] = newix[m[2]]
            m[3] = newix[m[3]]
            if m[6] >= 0:
                m[6] = newix[m[6]]

    # Row order: the first-listed side's win share and swept editions. Reported
    # on the sources screen and analysed in section 8.
    decided = [m for m in matches if m[6] >= 0]
    first_w = [m for m in decided if m[6] == m[2]]
    eds = collections.defaultdict(list)
    for m in matches:
        eds[(m[0], m[1])].append(m)
    swept1 = sum(1 for v in eds.values() if len(v) >= 3 and all(m[6] == m[2] for m in v))
    swept2 = sum(1 for v in eds.values() if len(v) >= 3 and all(m[6] == m[3] for m in v))
    per_sport = []
    for si, (sid, *_rest) in enumerate(SPORTS):
        d = [m for m in decided if m[0] == si]
        if len(d) < 100:
            continue
        per_sport.append((sum(1 for m in d if m[6] == m[2]) / len(d), sid))
    top = max(per_sport) if per_sport else (0, '')

    snap = {
        'meta': {
            'rows': raw_rows,
            'sports': len(SPORTS),
            'teams': len(teams),
            'years': [min(m[1] for m in matches), max(m[1] for m in matches)],
            'editions': sum(len(v) for v in editions.values()),
            'built': '2026-12-26',
        },
        'sports': sports_meta,
        'teams': teams,
        'matches': matches,
        'editions': {k: dict(sorted(v.items())) for k, v in editions.items()},
        'issues': dict(ISSUES),
        'aliasMap': ALIAS,
        'truncMap': TRUNC,
        'nameFixes': [            ['WestGermany', 'West Germany', 'missing space'],
            ['Switzerland Switzerland', 'Switzerland', 'name printed twice'],
            ['Iroquois Nationals', 'Iroquois', 'the same national side'],
            ['United Kingdom (ice hockey)', 'Great Britain', 'the 1948 side is the Great Britain team'],
            ['australia', 'Australia', 'lower case'],
        ],
        'unresolved': sorted(UNRESOLVED),
        'gaps': GAPS,
        'published': PUBLISHED,
        'composite': sorted(COMPOSITE),
        'orderCheck': {
            'decided': len(decided),
            'first': len(first_w),
            'share': (len(first_w) / len(decided)) if decided else None,
            'swept1': swept1,
            'swept2': swept2,
            'topSport': [s for s in sports_meta if s['id'] == top[1]][0]['en'] if top[1] else '',
            'topShare': top[0],
        },
        'issuesBySport': {('%s|%s' % k): v for k, v in ISSUES_SP.items()},
        'issueExamples': {k: v for k, v in EXAMPLES.items()},
    }
    out = os.path.join(HERE, 'snapshot.json')
    with open(out, 'w', encoding='utf-8') as f:
        json.dump(snap, f, ensure_ascii=False, separators=(',', ':'))
    print('rows', raw_rows, 'teams', len(teams), 'editions', snap['meta']['editions'])
    for k, v in sorted(ISSUES.items()):
        print('  %-22s %d' % (k, v))
    print('written', out, os.path.getsize(out), 'bytes')

if __name__ == '__main__':
    main()
