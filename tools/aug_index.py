# -*- coding: utf-8 -*-
"""보강 대상 QID의 샤드 위치·생년월일 색인.

kr_people.json + kowiki_birth.json 의 QID를 후보로 삼아, 60개 일주 샤드를 한 번 훑어
{qid: [샤드번호, 행번호, 생년월일, 이름]} 을 만든다. 시간 인덱스 샤드 위치도 함께.

산출: tools/cache/qid_index.json
"""
import json, os, glob

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
CACHE = 'tools/cache'


def main():
    kr = json.load(open(CACHE + '/kr_people.json', encoding='utf-8'))
    kw = json.load(open(CACHE + '/kowiki_birth.json', encoding='utf-8'))
    cand = set(kr.keys())
    cand |= set(kw.keys())
    print('candidate qids', len(cand), flush=True)

    idx = {}
    for f in sorted(glob.glob('shards/ilju_*.json')):
        n = int(os.path.basename(f)[5:7])
        rows = json.load(open(f, encoding='utf-8'))
        for i, r in enumerate(rows):
            q = r[3]
            if q in cand and q not in idx:
                idx[q] = [n, i, r[2], r[0], r[1]]
        print('scanned', f, len(idx), flush=True)

    # 시간 인덱스 샤드(출생시각 보유자) 위치
    tidx = {}
    for f in sorted(glob.glob('shards/time/ilju_*.json')):
        n = int(os.path.basename(f)[5:7])
        for i, r in enumerate(json.load(open(f, encoding='utf-8'))):
            tidx[r[3]] = [n, i]

    json.dump({'main': idx, 'time': tidx}, open(CACHE + '/qid_index.json', 'w', encoding='utf-8'),
              ensure_ascii=False)
    print('indexed main', len(idx), 'time', len(tidx), flush=True)


if __name__ == '__main__':
    main()
