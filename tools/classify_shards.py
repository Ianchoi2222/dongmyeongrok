#!/usr/bin/env python3
"""동명록 사건 세분류 반영 스크립트.

fine.js 의 규칙(FINE.classify)을 quickjs 로 그대로 불러 써서, 모든 일주 샤드의
사건 배열 [연도, 기존분류, 원문, 위기] 끝에 세분류 코드(0~23)를 덧붙인다.
원문·기존 필드는 그대로 두고 5번째 칸만 추가한다(이미 있으면 갱신).

사용:
  python3 tools/classify_shards.py            # 반영 + 통계
  python3 tools/classify_shards.py --dry-run  # 파일 안 쓰고 통계만
"""
import json
import os
import sys
import glob
import collections

import quickjs

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)


def load_engine():
    ctx = quickjs.Context()
    with open('fine.js', encoding='utf-8') as f:
        ctx.eval(f.read())
    labels = [str(ctx.eval('FINE.LIST[%d].label' % i)) for i in range(24)]
    groups = [str(ctx.eval('FINE.LIST[%d].g' % i)) for i in range(24)]
    return ctx, labels, groups


def classify_all(ctx, texts):
    ctx.eval('var TEXTS = ' + json.dumps(texts, ensure_ascii=False) + ';')
    raw = ctx.eval('JSON.stringify(TEXTS.map(function(t){return FINE.classify(t)}))')
    return json.loads(str(raw))


def main():
    dry = '--dry-run' in sys.argv
    ctx, labels, groups = load_engine()

    main_files = sorted(glob.glob('shards/ilju_*.json'))
    time_files = sorted(glob.glob('shards/time/ilju_*.json'))
    files = main_files + time_files
    data = {}
    uniq = {}
    for path in files:
        with open(path, encoding='utf-8') as f:
            rows = json.load(f)
        data[path] = rows
        for r in rows:
            for ev in r[5]:
                uniq[ev[2]] = 1
    texts = list(uniq)
    codes = classify_all(ctx, texts)
    cmap = dict(zip(texts, codes))

    total = collections.Counter()
    people = 0
    touched = 0
    for path, rows in data.items():
        main = path in main_files
        for r in rows:
            evs = r[5]
            if evs and main:
                people += 1
            for ev in evs:
                c = cmap[ev[2]]
                if len(ev) > 4:
                    ev[4] = c
                else:
                    ev.append(c)
                if main:            # 통계는 본 샤드만(시간 인덱스 샤드는 같은 사람의 중복분)
                    total[c] += 1
                touched += 1

    print('files=%d texts=%d people=%d events=%d' % (len(files), len(texts), people, touched))
    grand = sum(total.values())
    for c in range(24):
        n = total[c]
        print('%2d %-14s %s %7d  %5.2f%%' % (c, labels[c], groups[c], n, n / grand * 100))

    stats = {
        'generated_at': '2026-12-03',
        'engine': 'fine.js v5.6',
        'events_total': grand,
        'event_people': people,
        'categories': [
            {'code': c, 'label': labels[c], 'group': groups[c], 'count': total[c],
             'share': round(total[c] / grand * 100, 2)} for c in range(24)
        ],
        'groups': [],
    }
    gsum = collections.Counter()
    for c in range(24):
        gsum[groups[c]] += total[c]
    for g in ['재물', '관계', '가족', '커리어', '신체', '이동', '법', '배움', '말년', '기타']:
        stats['groups'].append({'group': g, 'count': gsum[g], 'share': round(gsum[g] / grand * 100, 2)})

    if not dry:
        for path, rows in data.items():
            body = ',\n'.join(json.dumps(r, ensure_ascii=False, separators=(',', ':')) for r in rows)
            with open(path, 'w', encoding='utf-8') as f:
                f.write('[' + body + ']')
        with open('shards/fine_stats.json', 'w', encoding='utf-8') as f:
            json.dump(stats, f, ensure_ascii=False, indent=1)
        print('written')
    else:
        print('dry-run: no file written')


if __name__ == '__main__':
    main()
