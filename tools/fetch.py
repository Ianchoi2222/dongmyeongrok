import json, re, sys
from sparql import run, rows

ROOT = '/workspace/projects/dongmyeongrok'

def load_people():
    s = open(ROOT + '/data.js', encoding='utf-8').read()
    j = s[s.index('window.DONG_PEOPLE=') + len('window.DONG_PEOPLE='):].rstrip().rstrip(';')
    return json.loads(j)

PROPS = {
    'pos':      'P39',
    'award':    'P166',
    'spouse':   'P26',
    'child':    'P40',
    'edu':      'P69',
    'employer': 'P108',
    'team':     'P54',
    'event':    'P793',
    'health':   'P1050',
    'convict':  'P1399',
    'participated': 'P1344',
}

def batch_query(prop, qids):
    vals = ' '.join('wd:' + q for q in qids)
    return f'''SELECT ?p ?val ?valLabel ?start ?end ?endCause ?endCauseLabel ?degreeLabel ?cause ?causeLabel WHERE {{
  VALUES ?p {{ {vals} }}
  ?p p:{prop} ?st . ?st ps:{prop} ?val .
  OPTIONAL {{ ?st pq:P580 ?start }}
  OPTIONAL {{ ?st pq:P582 ?end }}
  OPTIONAL {{ ?st pq:P1534 ?endCause }}
  OPTIONAL {{ ?st pq:P512 ?degree }}
  SERVICE wikibase:label {{ bd:serviceParam wikibase:language "ko,en". }}
}}'''

def death_query(qids):
    vals = ' '.join('wd:' + q for q in qids)
    return f'''SELECT ?p ?date ?cause ?causeLabel ?mannerLabel WHERE {{
  VALUES ?p {{ {vals} }}
  ?p wdt:P570 ?date .
  OPTIONAL {{ ?p wdt:P509 ?cause }}
  OPTIONAL {{ ?p wdt:P1196 ?manner }}
  SERVICE wikibase:label {{ bd:serviceParam wikibase:language "ko,en". }}
}}'''

def main():
    people = load_people()
    qids = [p[3] for p in people if str(p[3]).startswith('Q')]
    print('people', len(people), 'qids', len(qids))
    from concurrent.futures import ThreadPoolExecutor
    jobs = []
    B = 55
    for key, prop in list(PROPS.items()) + [('death', None)]:
        for i in range(0, len(qids), B):
            chunk = qids[i:i+B]
            name = f'{key}_{i//B:03d}'
            q = death_query(chunk) if key == 'death' else batch_query(prop, chunk)
            jobs.append((key, i, q, name))
    allrows = {}
    def work(job):
        key, i, q, name = job
        try:
            return key, rows(run(q, name))
        except Exception as e:
            print('FAIL', key, i, e, flush=True)
            return key, []
    with ThreadPoolExecutor(max_workers=5) as ex:
        for key, rs in ex.map(work, jobs):
            allrows.setdefault(key, []).extend(rs)
    for k, v in allrows.items():
        print(k, len(v), flush=True)
    with open(ROOT + '/tools/raw_events.json', 'w', encoding='utf-8') as f:
        json.dump({'people': people, 'raw': allrows}, f, ensure_ascii=False)

if __name__ == '__main__':
    main()
