# -*- coding: utf-8 -*-
"""한국어 위키백과 문서 wikitext 수집 — 연표·경력 사건 추출용.
cache/ktxt/{제목해시}.txt 로 캐시하며 재개 가능.
"""
import json, os, hashlib, time, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor

ROOT = '/workspace/projects/dongmyeongrok'
CACHE = ROOT + '/tools/cache'
OUTDIR = CACHE + '/ktxt'
UA = 'DongmyeongrokData/1.0 (https://github.com/Ianchoi2222/dongmyeongrok; educational statistics project)'


def api(params):
    params = dict(params); params['format'] = 'json'; params['formatversion'] = '2'
    url = 'https://ko.wikipedia.org/w/api.php?' + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers={'User-Agent': UA})
    with urllib.request.urlopen(req, timeout=90) as r:
        return json.loads(r.read().decode('utf-8'))


def key(t):
    return hashlib.md5(t.encode()).hexdigest()[:16]


def main():
    os.makedirs(OUTDIR, exist_ok=True)
    kr = json.load(open(CACHE + '/kr_people.json', encoding='utf-8'))
    titles = []
    seen = set()
    for q, p in kr.items():
        t = p.get('art')
        if t and t not in seen:
            seen.add(t); titles.append((q, t))
    todo = [(q, t) for q, t in titles if not os.path.exists(os.path.join(OUTDIR, key(t) + '.txt'))]
    print('titles', len(titles), 'todo', len(todo), flush=True)
    B = 50
    jobs = []
    for i in range(0, len(todo), B):
        jobs.append(todo[i:i + B])

    def work(chunk):
        names = [t for _, t in chunk]
        for a in range(3):
            try:
                d = api({'action': 'query', 'prop': 'revisions', 'rvprop': 'content',
                         'rvslots': 'main', 'titles': '|'.join(names)})
                for p in d.get('query', {}).get('pages', []):
                    if 'missing' in p: continue
                    try:
                        c = p['revisions'][0]['slots']['main']['content']
                    except Exception:
                        continue
                    with open(os.path.join(OUTDIR, key(p['title']) + '.txt'), 'w', encoding='utf-8') as f:
                        f.write(c)
                return True
            except Exception as e:
                print('retry', names[0], a, e, flush=True)
                time.sleep(2 + 3 * a)
        return False

    t0 = time.time()
    with ThreadPoolExecutor(max_workers=4) as ex:
        res = list(ex.map(work, jobs))
    print('ok', sum(1 for r in res if r), 'fail', sum(1 for r in res if not r), 'sec', round(time.time() - t0, 1), flush=True)


if __name__ == '__main__':
    main()
