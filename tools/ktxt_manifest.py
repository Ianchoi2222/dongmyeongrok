# -*- coding: utf-8 -*-
"""ktxt 캐시 현황 목록 — 디렉터리 readdir 이 느려져, 제목 목록으로 직접 존재 확인.

산출: tools/cache/ktxt_manifest.json  {"have": [제목...], "todo": [제목...]}
"""
import json, os, hashlib

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
CACHE = 'tools/cache'
D = CACHE + '/ktxt'


def key(t):
    return hashlib.md5(str(t).replace('_', ' ').strip().encode()).hexdigest()[:16]


def main():
    kr = json.load(open(CACHE + '/kr_people.json', encoding='utf-8'))
    kw = json.load(open(CACHE + '/kowiki_birth.json', encoding='utf-8'))
    miss = set()
    if os.path.exists(CACHE + '/ktxt_missing.txt'):
        with open(CACHE + '/ktxt_missing.txt', encoding='utf-8') as f:
            miss = set(x.strip() for x in f if x.strip())
    titles = []
    seen = set()
    for p in kr.values():
        if p.get('art'):
            t = p['art'].replace('_', ' ').strip()
            if t not in seen:
                seen.add(t)
                titles.append(t)
    for q, v in kw.items():
        if isinstance(v, dict):
            v = v.get('title')
        if v:
            t = v.replace('_', ' ').strip()
            if t not in seen:
                seen.add(t)
                titles.append(t)
    have, todo = [], []
    for t in titles:
        if os.path.exists(os.path.join(D, key(t) + '.txt')):
            have.append(t)
        elif t not in miss:
            todo.append(t)
    json.dump({'have': have, 'todo': todo}, open(CACHE + '/ktxt_manifest.json', 'w', encoding='utf-8'),
              ensure_ascii=False)
    print('titles', len(titles), 'have', len(have), 'todo', len(todo), flush=True)


if __name__ == '__main__':
    main()
