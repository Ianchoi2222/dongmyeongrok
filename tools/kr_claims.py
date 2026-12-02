# -*- coding: utf-8 -*-
"""인물 엔티티 클레임(경력·수상·혼인·학력·사건 등) 일괄 수집. 재개 가능.
사용: python3 kr_claims.py [--set kr|world]
"""
import json, os, sys, time, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor

ROOT = '/workspace/projects/dongmyeongrok'
CACHE = ROOT + '/tools/cache'
UA = 'DongmyeongrokData/1.0 (https://github.com/Ianchoi2222/dongmyeongrok; educational statistics project)'

SETS = {'kr': CACHE + '/kr_people.json', 'world': CACHE + '/world_people.json'}


def api(params):
    params = dict(params); params['format'] = 'json'
    url = 'https://www.wikidata.org/w/api.php?' + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers={'User-Agent': UA})
    with urllib.request.urlopen(req, timeout=150) as r:
        return json.loads(r.read().decode('utf-8'))


def main():
    which = 'kr'
    if '--set' in sys.argv:
        which = sys.argv[sys.argv.index('--set') + 1]
    people = json.load(open(SETS[which], encoding='utf-8'))
    qids = list(people.keys())
    outdir = CACHE + '/ent_' + which
    os.makedirs(outdir, exist_ok=True)
    B = 50
    jobs = []
    for i in range(0, len(qids), B):
        chunk = qids[i:i + B]
        key = '%s_%d' % (chunk[0], len(chunk))
        path = os.path.join(outdir, key + '.json')
        if os.path.exists(path):
            continue
        jobs.append((key, chunk, path))
    print('people', len(qids), 'pending batches', len(jobs), flush=True)
    done = [0]

    def work(job):
        key, chunk, path = job
        for a in range(4):
            try:
                d = api({'action': 'wbgetentities', 'ids': '|'.join(chunk),
                         'props': 'claims|labels|sitelinks', 'languages': 'ko|en'})
                tmp = path + '.tmp'
                json.dump(d, open(tmp, 'w', encoding='utf-8'), ensure_ascii=False)
                os.replace(tmp, path)
                done[0] += 1
                if done[0] % 25 == 0:
                    print('done', done[0], '/', len(jobs), flush=True)
                return True
            except Exception as e:
                print('retry', key, a, e, flush=True)
                time.sleep(3 + 4 * a)
        return False

    with ThreadPoolExecutor(max_workers=5) as ex:
        res = list(ex.map(work, jobs))
    print('ok', sum(1 for r in res if r), 'fail', sum(1 for r in res if not r), flush=True)


if __name__ == '__main__':
    main()
