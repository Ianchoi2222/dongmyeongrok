# -*- coding: utf-8 -*-
"""aug_parts/*.json 병합 → aug_events.json (인물별 중복 제거·연도당 상한)."""
import json, os, glob, collections

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
CACHE = 'tools/cache'


def norm(t):
    return ''.join(str(t).split())[:16]


def main():
    out = {}
    raw = 0
    for f in sorted(glob.glob(CACHE + '/aug_parts/p*.json')):
        d = json.load(open(f, encoding='utf-8'))
        evs = d['events']
        for q, lst in evs.items():
            out.setdefault(q, []).extend(lst)
            raw += len(lst)
    final = {}
    stat = collections.Counter()
    for q, evs in out.items():
        seen = set()
        per_year = collections.Counter()
        keep = []
        evs.sort(key=lambda e: (e[0], -e[3]))
        for e in evs:
            k = (e[0], norm(e[2]))
            if k in seen:
                stat['dup'] += 1
                continue
            if per_year[e[0]] >= 3:
                stat['year_cap'] += 1
                continue
            seen.add(k)
            per_year[e[0]] += 1
            keep.append(e)
        if len(keep) > 18:
            stat['person_cap'] += len(keep) - 18
            keep = keep[:18]
        keep.sort(key=lambda e: e[0])
        final[q] = keep
    json.dump(final, open(CACHE + '/aug_events.json', 'w', encoding='utf-8'), ensure_ascii=False)
    by = collections.Counter(e[4] for v in final.values() for e in v)
    print('people', len(final), 'events', sum(len(v) for v in final.values()), 'raw', raw, dict(stat))
    print('by code', dict(sorted(by.items())))


if __name__ == '__main__':
    main()
