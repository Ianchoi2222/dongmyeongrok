# -*- coding: utf-8 -*-
"""동명록 사건 세분류 반영 — 파일 단위 처리판(메모리 절약).

fine.js 의 FINE.classify 를 quickjs 로 그대로 불러, 사건 배열의 5번째 칸(세분류 코드)을
갱신하고 shards/fine_stats.json 을 다시 쓴다. 60개 파일을 한 번에 올리면 메모리가
부족하므로 한 파일씩 읽고 쓰며, 원문→코드 캐시를 공유한다.

사용:
  python3 tools/classify_shards2.py            # 반영 + 통계
  python3 tools/classify_shards2.py --dry-run  # 파일 안 쓰고 통계만
"""
import json, os, sys, glob, gc, collections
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
    out = []
    B = 4000
    for i in range(0, len(texts), B):
        chunk = texts[i:i + B]
        ctx.eval('var TEXTS = ' + json.dumps(chunk, ensure_ascii=False) + ';')
        raw = ctx.eval('JSON.stringify(TEXTS.map(function(t){return FINE.classify(t)}))')
        out.extend(json.loads(str(raw)))
    return out


def main():
    dry = '--dry-run' in sys.argv
    ctx, labels, groups = load_engine()
    cmap = {}
    total = collections.Counter()
    people = 0

    for path in sorted(glob.glob('shards/ilju_*.json')):
        rows = json.load(open(path, encoding='utf-8'))
        need = []
        seen = set()
        for r in rows:
            for ev in r[5]:
                t = ev[2]
                if t not in cmap and t not in seen:
                    seen.add(t)
                    need.append(t)
        if need:
            for t, c in zip(need, classify_all(ctx, need)):
                cmap[t] = c
        cnt = 0
        for r in rows:
            evs = r[5]
            if evs:
                people += 1
            for ev in evs:
                c = cmap[ev[2]]
                if len(ev) > 4:
                    ev[4] = c
                else:
                    ev.append(c)
                total[c] += 1
                cnt += 1
        if not dry:
            body = ',\n'.join(json.dumps(r, ensure_ascii=False, separators=(',', ':')) for r in rows)
            with open(path, 'w', encoding='utf-8') as f:
                f.write('[' + body + ']')
        del rows
        gc.collect()
        print(path, cnt, flush=True)

    for path in sorted(glob.glob('shards/time/ilju_*.json')):
        rows = json.load(open(path, encoding='utf-8'))
        need = []
        seen = set()
        for r in rows:
            for ev in r[5]:
                t = ev[2]
                if t not in cmap and t not in seen:
                    seen.add(t)
                    need.append(t)
        if need:
            for t, c in zip(need, classify_all(ctx, need)):
                cmap[t] = c
        for r in rows:
            for ev in r[5]:
                c = cmap[ev[2]]
                if len(ev) > 4:
                    ev[4] = c
                else:
                    ev.append(c)
        if not dry:
            body = ',\n'.join(json.dumps(r, ensure_ascii=False, separators=(',', ':')) for r in rows)
            with open(path, 'w', encoding='utf-8') as f:
                f.write('[' + body + ']')
        del rows
        gc.collect()

    grand = sum(total.values())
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
        json.dump(stats, open('shards/fine_stats.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print('people', people, 'events', grand)
    for c in range(24):
        print('%2d %-14s %-4s %7d %6.2f%%' % (c, labels[c], groups[c], total[c], total[c] / grand * 100))


if __name__ == '__main__':
    main()
