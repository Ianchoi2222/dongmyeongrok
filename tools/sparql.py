import json, os, time, urllib.parse, urllib.request

CACHE = os.path.join(os.path.dirname(__file__), 'cache')
UA = 'Dongmyeongrok-research/1.0 (educational statistics app; contact: user)'

def run(query, name, refresh=False):
    path = os.path.join(CACHE, name + '.json')
    if os.path.exists(path) and not refresh:
        with open(path, encoding='utf-8') as f:
            return json.load(f)
    url = 'https://query.wikidata.org/sparql?' + urllib.parse.urlencode({'query': query, 'format': 'json'})
    for attempt in range(4):
        try:
            req = urllib.request.Request(url, headers={'User-Agent': UA, 'Accept': 'application/sparql-results+json'})
            with urllib.request.urlopen(req, timeout=180) as r:
                data = json.loads(r.read().decode('utf-8'))
            with open(path, 'w', encoding='utf-8') as f:
                json.dump(data, f)
            return data
        except Exception as e:
            print('retry', name, attempt, e)
            time.sleep(3 * (attempt + 1))
    raise RuntimeError('failed ' + name)

def rows(data):
    out = []
    for b in data['results']['bindings']:
        out.append({k: v['value'] for k, v in b.items()})
    return out
