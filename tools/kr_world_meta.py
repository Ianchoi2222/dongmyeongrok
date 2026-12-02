# -*- coding: utf-8 -*-
"""해외(비한국) 인물 메타데이터 — 생년월일 정밀도·성별·직업·사진·사이트링크 수.
한국어 위키백과 등재 인물 중 P27=Q884 가 아닌 사람.
"""
import json, os, time, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor

ROOT = '/workspace/projects/dongmyeongrok'
CACHE = ROOT + '/tools/cache'
UA = 'DongmyeongrokData/1.0 (https://github.com/Ianchoi2222/dongmyeongrok; educational statistics project)'
OUT = CACHE + '/world_meta.json'
INDIR = CACHE + '/wmeta'
os.makedirs(INDIR, exist_ok=True)


def sparql(query):
    data = urllib.parse.urlencode({'query': query, 'format': 'json'}).encode()
    req = urllib.request.Request('https://query.wikidata.org/sparql', data=data,
                                 headers={'User-Agent': UA, 'Accept': 'application/sparql-results+json',
                                          'Content-Type': 'application/x-www-form-urlencoded'})
    with urllib.request.urlopen(req, timeout=180) as r:
        return json.loads(r.read().decode('utf-8'))


def main():
    world = json.load(open(CACHE + '/world_people.json', encoding='utf-8'))
    qids = list(world.keys())
    B = 300
    jobs = []
    for i in range(0, len(qids), B):
        chunk = qids[i:i + B]
        key = 'w_%d_%d' % (i, len(chunk))
        path = os.path.join(INDIR, key + '.json')
        if not os.path.exists(path):
            jobs.append((key, chunk, path))
    print('qids', len(qids), 'pending', len(jobs), flush=True)

    def work(job):
        key, chunk, path = job
        q = '''SELECT ?p ?dob ?prec ?sex ?occ ?img ?sl ?death WHERE {
  VALUES ?p { %s }
  ?p p:P569 ?st . ?st psv:P569 ?node .
  ?node wikibase:timeValue ?dob ; wikibase:timePrecision ?prec .
  OPTIONAL { ?p wdt:P21 ?sex }
  OPTIONAL { ?p wdt:P106 ?occ }
  OPTIONAL { ?p wdt:P18 ?img }
  OPTIONAL { ?p wikibase:sitelinks ?sl }
  OPTIONAL { ?p wdt:P570 ?death }
}''' % ' '.join('wd:' + x for x in chunk)
        for a in range(4):
            try:
                d = sparql(q)
                json.dump(d, open(path + '.tmp', 'w', encoding='utf-8'), ensure_ascii=False)
                os.replace(path + '.tmp', path)
                return True
            except Exception as e:
                print('retry', key, a, e, flush=True)
                time.sleep(5 + 5 * a)
        return False

    with ThreadPoolExecutor(max_workers=4) as ex:
        res = list(ex.map(work, jobs))
    print('ok', sum(1 for r in res if r), 'fail', sum(1 for r in res if not r), flush=True)

    out = {}
    for fn in os.listdir(INDIR):
        if not fn.endswith('.json'):
            continue
        d = json.load(open(os.path.join(INDIR, fn), encoding='utf-8'))
        for b in d['results']['bindings']:
            q = b['p']['value'].rsplit('/', 1)[-1]
            rec = out.setdefault(q, {'dob': None, 'prec': 0, 'sex': None, 'occ': [], 'img': None,
                                     'sl': 0, 'death': None})
            if int(b['prec']['value']) >= rec['prec']:
                rec['prec'] = int(b['prec']['value']); rec['dob'] = b['dob']['value'][:10]
            sv = b.get('sex', {}).get('value', '')
            if sv.endswith('Q6581097'):
                rec['sex'] = 'M'
            elif sv.endswith('Q6581072'):
                rec['sex'] = 'F'
            ov = b.get('occ', {}).get('value', '')
            if ov:
                oq = ov.rsplit('/', 1)[-1]
                if oq not in rec['occ']:
                    rec['occ'].append(oq)
            if b.get('img'):
                rec['img'] = urllib.parse.unquote(b['img']['value'].rsplit('/', 1)[-1])
            if b.get('sl'):
                rec['sl'] = max(rec['sl'], int(b['sl']['value']))
            dv = b.get('death', {}).get('value', '')
            if dv[:2] in ('19', '20'):
                rec['death'] = int(dv[:4])
    json.dump(out, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False)
    print('meta', len(out), 'day-precision', sum(1 for r in out.values() if r['prec'] >= 11), flush=True)


if __name__ == '__main__':
    main()
