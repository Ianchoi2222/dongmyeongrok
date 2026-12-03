# -*- coding: utf-8 -*-
"""한국어 위키백과 문서 wikitext 추가 수집 (보강용) — 재개 가능.

대상:
  ① kr_people.json  중 아직 캐시에 없는 문서
  ② kowiki_birth.json(한국어 위키백과 인물 전수) 중 아직 캐시에 없는 문서
저장: tools/cache/ktxt/{md5(제목)16}.txt  (기존 파이프라인과 같은 캐시 공유)
없는 문서는 tools/cache/ktxt_missing.txt 에 남겨 다시 시도하지 않는다.

사용:
  python3 tools/wk_fetch3.py kr        # ①만
  python3 tools/wk_fetch3.py birth     # ②만
  python3 tools/wk_fetch3.py both
  python3 tools/wk_fetch3.py kr 240     # 남은 시간(초) 제한
"""
import json, os, sys, hashlib, time, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
CACHE = 'tools/cache'
OUTDIR = CACHE + '/ktxt'
MISSING = CACHE + '/ktxt_missing.txt'
UA = 'DongmyeongrokData/1.0 (educational statistics project; ko.wikipedia public content)'


def norm(t):
    # 미디어위키는 제목의 밑줄을 공백으로 정규화한다 — 캐시 키도 같은 규칙으로 맞춘다
    return str(t).replace('_', ' ').strip()


def key(t):
    return hashlib.md5(norm(t).encode()).hexdigest()[:16]


def api(params):
    params = dict(params)
    params['format'] = 'json'
    params['formatversion'] = '2'
    url = 'https://ko.wikipedia.org/w/api.php?' + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers={'User-Agent': UA})
    with urllib.request.urlopen(req, timeout=90) as r:
        return json.loads(r.read().decode('utf-8'))


def load_missing():
    if not os.path.exists(MISSING):
        return set()
    with open(MISSING, encoding='utf-8') as f:
        return set(x.strip() for x in f if x.strip())


def titles_kr():
    kr = json.load(open(CACHE + '/kr_people.json', encoding='utf-8'))
    return [p['art'] for p in kr.values() if p.get('art')]


def titles_birth():
    kw = json.load(open(CACHE + '/kowiki_birth.json', encoding='utf-8'))
    out = []
    for q, t in kw.items():
        if isinstance(t, dict):
            t = t.get('title')
        if t:
            out.append(t)
    return out


def main():
    which = sys.argv[1] if len(sys.argv) > 1 else 'both'
    budget = int(sys.argv[2]) if len(sys.argv) > 2 else 240
    os.makedirs(OUTDIR, exist_ok=True)
    miss = load_missing()

    titles = []
    if which in ('kr', 'both'):
        titles += titles_kr()
    if which in ('birth', 'both'):
        titles += titles_birth()
    seen = set()
    uniq = []
    for t in titles:
        if t in seen:
            continue
        seen.add(t)
        uniq.append(t)
    todo = [t for t in uniq if not os.path.exists(os.path.join(OUTDIR, key(t) + '.txt')) and t not in miss]
    print('titles', len(uniq), 'todo', len(todo), flush=True)
    if not todo:
        return

    t0 = time.time()
    batches = [todo[i:i + 50] for i in range(0, len(todo), 50)]
    done = [0]
    newmiss = []

    def work(names):
        if time.time() - t0 > budget:
            return 0
        for a in range(5):
            time.sleep(0.35)
            try:
                d = api({'action': 'query', 'prop': 'revisions', 'rvprop': 'content',
                         'rvslots': 'main', 'titles': '|'.join(names)})
                got = 0
                for p in d.get('query', {}).get('pages', []):
                    if 'missing' in p or 'invalid' in p:
                        newmiss.append(p.get('title') or '')
                        continue
                    try:
                        c = p['revisions'][0]['slots']['main']['content']
                    except Exception:
                        newmiss.append(p.get('title') or '')
                        continue
                    with open(os.path.join(OUTDIR, key(p['title']) + '.txt'), 'w', encoding='utf-8') as f:
                        f.write(c)
                    got += 1
                done[0] += got
                return got
            except Exception as e:
                print('retry', names[0], a, e, flush=True)
                time.sleep(5 + 10 * a)
        return 0

    with ThreadPoolExecutor(max_workers=1) as ex:
        list(ex.map(work, batches))
    if newmiss:
        with open(MISSING, 'a', encoding='utf-8') as f:
            for t in newmiss:
                if t:
                    f.write(t + '\n')
    print('saved', done[0], 'missing', len(newmiss), 'sec', round(time.time() - t0, 1), flush=True)


if __name__ == '__main__':
    main()
