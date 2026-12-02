import json, time, urllib.parse, urllib.request
qids = open('/workspace/projects/dongmyeongrok/tools/cache/sel_qids.txt').read().split()
out = {}
for i in range(0, len(qids), 400):
    chunk = qids[i:i+400]
    vals = ' '.join('wd:' + q for q in chunk)
    q = f'''SELECT ?p ?birth ?sex WHERE {{
      VALUES ?p {{ {vals} }}
      ?p wdt:P569 ?birth .
      OPTIONAL {{ ?p wdt:P21 ?sex }}
    }}'''
    for a in range(6):
        try:
            req = urllib.request.Request('https://query.wikidata.org/sparql',
                data=urllib.parse.urlencode({'query': q, 'format': 'json'}).encode(),
                headers={'User-Agent': 'DongmyeongrokData/1.0 (https://github.com/Ianchoi2222/dongmyeongrok; educational)',
                         'Accept': 'application/sparql-results+json',
                         'Content-Type': 'application/x-www-form-urlencoded'})
            d = json.loads(urllib.request.urlopen(req, timeout=180).read())
            for b in d['results']['bindings']:
                p = b['p']['value'].rsplit('/', 1)[-1]
                t = b['birth']['value']
                if p not in out:
                    out[p] = {'dob': t[:10], 'sex': b.get('sex', {}).get('value', '').rsplit('/', 1)[-1]}
            print('chunk', i, len(out), flush=True)
            break
        except Exception as e:
            print('retry', i, a, e, flush=True); time.sleep(40)
    time.sleep(5)
json.dump(out, open('/workspace/projects/dongmyeongrok/tools/cache/cand_dob.json', 'w'), ensure_ascii=False)
print('ok', len(out))
