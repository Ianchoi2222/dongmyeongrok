# -*- coding: utf-8 -*-
"""사건 문구에 필요한 피참조 항목(직책·수상·배우자·학교 등)의 한국어 라벨 수집."""
import json, os, time, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor

ROOT = '/workspace/projects/dongmyeongrok'
CACHE = ROOT + '/tools/cache'
OUT = CACHE + '/labels.json'
UA = 'DongmyeongrokData/1.0 (https://github.com/Ianchoi2222/dongmyeongrok; educational statistics project)'


def api(params):
    params = dict(params); params['format'] = 'json'
    url = 'https://www.wikidata.org/w/api.php?' + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers={'User-Agent': UA})
    with urllib.request.urlopen(req, timeout=120) as r:
        return json.loads(r.read().decode('utf-8'))


def need_qids(min_material=2):
    need = set()
    for path in ('rec_kr', 'rec_world'):
        recs = json.load(open(CACHE + '/' + path + '.json', encoding='utf-8'))
        for q, r in recs.items():
            n = sum(1 for arr in r.get('p', {}).values() for it in arr
                    if it.get('start') or it.get('point') or it.get('startYear') or it.get('pointYear'))
            if n < min_material:
                continue
            for arr in r.get('p', {}).values():
                for it in arr:
                    need.add(it['v'])
                    if it.get('endCause'): need.add(it['endCause'])
            for c in r.get('cause', []):
                need.add(c)
    return need


def main():
    labels = {}
    if os.path.exists(OUT):
        labels = json.load(open(OUT, encoding='utf-8'))
    need = sorted(need_qids() - set(labels))
    print('need', len(need), flush=True)
    jobs = [need[i:i + 50] for i in range(0, len(need), 50)]

    def work(chunk):
        for a in range(3):
            try:
                d = api({'action': 'wbgetentities', 'ids': '|'.join(chunk), 'props': 'labels',
                         'languages': 'ko|en'})
                out = {}
                for q, e in d.get('entities', {}).items():
                    lab = (e.get('labels', {}).get('ko', {}).get('value')
                           or e.get('labels', {}).get('en', {}).get('value'))
                    if lab: out[q] = lab
                time.sleep(0.05)
                return out
            except Exception as e:
                print('retry', chunk[0], a, e, flush=True)
                time.sleep(3 + 3 * a)
        return {}

    with ThreadPoolExecutor(max_workers=2) as ex:
        for i, out in enumerate(ex.map(work, jobs)):
            labels.update(out)
            if i % 200 == 0:
                print('batch', i, '/', len(jobs), len(labels), flush=True)
                json.dump(labels, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False)
    json.dump(labels, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False)
    print('labels', len(labels), flush=True)


if __name__ == '__main__':
    main()
