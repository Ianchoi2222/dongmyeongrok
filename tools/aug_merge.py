# -*- coding: utf-8 -*-
"""aug_events_filtered.json 을 일주 샤드·시간 인덱스 샤드에 중복 없이 병합.

· 이미 있는 사건은 (연도, 원문 앞부분) 으로 중복 판정해 건너뛴다.
· 한 사람 사건은 최대 20건까지 (기존 사건은 그대로 두고 새 사건만 뒤에 붙인다).
· 파일 서식은 기존과 동일하게 '[' + ',\\n'.join(행) + ']'.

사용:
  python3 tools/aug_merge.py --dry-run
  python3 tools/aug_merge.py
"""
import json, os, sys, glob, collections

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
CACHE = 'tools/cache'
CAP = 26


def norm_txt(t):
    return ''.join(str(t).split())[:16]


def merge_row(evs, adds):
    have = set((e[0], norm_txt(e[2])) for e in evs)
    have_code_year = collections.Counter()
    for e in evs:
        if len(e) > 4:
            have_code_year[(e[0], e[4])] += 1
    base = len(evs)
    touched = 0
    for a in adds:
        k = (a[0], norm_txt(a[2]))
        if k in have:
            continue
        if have_code_year[(a[0], a[4])] >= 3:
            continue
        # 기존 사건은 절대 지우지 않는다 — 새 사건만 상한까지만 붙인다
        if len(evs) >= CAP:
            break
        have.add(k)
        have_code_year[(a[0], a[4])] += 1
        evs.append(a)
        touched += 1
    evs.sort(key=lambda x: x[0])
    return touched


def main():
    dry = '--dry-run' in sys.argv
    idx = json.load(open(CACHE + '/qid_index.json', encoding='utf-8'))
    main_idx = idx['main']
    tidx = idx['time']
    adds = json.load(open(CACHE + '/aug_events_filtered.json', encoding='utf-8'))

    by_shard = collections.defaultdict(list)
    for q, evs in adds.items():
        loc = main_idx.get(q)
        if not loc:
            continue
        by_shard[loc[0]].append((loc[1], q, evs))

    total_new = 0
    total_rows = 0
    stat = collections.Counter()
    for f in sorted(glob.glob('shards/ilju_*.json')):
        n = int(os.path.basename(f)[5:7])
        rows = json.load(open(f, encoding='utf-8'))
        touched = 0
        for (i, q, evs) in by_shard.get(n, []):
            r = rows[i]
            if r[3] != q:
                print('!! 위치 불일치', f, i, q, r[3], flush=True)
                continue
            t = merge_row(r[5], [list(e) for e in evs])
            if t:
                touched += t
                total_rows += 1
                stat['shard_%02d' % n] += t
        total_new += touched
        if not dry and touched:
            body = ',\n'.join(json.dumps(r, ensure_ascii=False, separators=(',', ':')) for r in rows)
            with open(f, 'w', encoding='utf-8') as fh:
                fh.write('[' + body + ']')
        print(f, 'rows +%d' % len(by_shard.get(n, [])), 'events +%d' % touched, flush=True)

    print('total new events', total_new, 'people', total_rows, flush=True)

    # 시간 인덱스 샤드
    tnew = 0
    for f in sorted(glob.glob('shards/time/ilju_*.json')):
        n = int(os.path.basename(f)[5:7])
        rows = json.load(open(f, encoding='utf-8'))
        touched = 0
        for i, r in enumerate(rows):
            q = r[3]
            evs = adds.get(q)
            if not evs:
                continue
            touched += merge_row(r[5], [list(e) for e in evs])
        tnew += touched
        if not dry and touched:
            body = ',\n'.join(json.dumps(r, ensure_ascii=False, separators=(',', ':')) for r in rows)
            with open(f, 'w', encoding='utf-8') as fh:
                fh.write('[' + body + ']')
        print('time', f, 'events +%d' % touched, flush=True)
    print('time idx new events', tnew, flush=True)

    if not dry:
        json.dump({'added_main': total_new, 'added_time': tnew, 'people': total_rows},
                  open(CACHE + '/aug_merge_report.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)


if __name__ == '__main__':
    main()
