import json, os, time, urllib.parse, urllib.request
ROOT = '/workspace/projects/dongmyeongrok'
OUT = '/tmp/wdapi'
os.makedirs(OUT, exist_ok=True)
UA = 'Dongmyeongrok-research/1.0 (educational statistics app)'

def load_people():
    s = open(ROOT + '/data.js', encoding='utf-8').read()
    j = s[s.index('window.DONG_PEOPLE=') + len('window.DONG_PEOPLE='):].rstrip().rstrip(';')
    return json.loads(j)

def fetch(ids, props='claims|labels|sitelinks'):
    path = os.path.join(OUT, ids[0] + '_' + str(len(ids)) + '.json')
    if os.path.exists(path):
        return json.load(open(path, encoding='utf-8'))
    params = {'action': 'wbgetentities', 'ids': '|'.join(ids), 'props': props,
              'languages': 'ko|en', 'format': 'json'}
    url = 'https://www.wikidata.org/w/api.php?' + urllib.parse.urlencode(params)
    for a in range(4):
        try:
            req = urllib.request.Request(url, headers={'User-Agent': UA})
            with urllib.request.urlopen(req, timeout=120) as r:
                d = json.loads(r.read().decode('utf-8'))
            json.dump(d, open(path, 'w', encoding='utf-8'), ensure_ascii=False)
            return d
        except Exception as e:
            print('retry', ids[0], a, e, flush=True); time.sleep(2 + 2 * a)
    raise RuntimeError('fail ' + ids[0])

if __name__ == '__main__':
    people = load_people()
    qids = [p[3] for p in people if str(p[3]).startswith('Q')]
    B = 25
    for i in range(0, len(qids), B):
        chunk = qids[i:i+B]
        try:
            d = fetch(chunk)
            print(i, 'ok', len(d.get('entities', {})), flush=True)
        except Exception as e:
            print(i, 'FAIL', e, flush=True)
