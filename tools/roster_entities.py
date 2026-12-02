import json, os, time, urllib.parse, urllib.request
from roster_fetch import api, extract, UA
ROOT = '/workspace/projects/dongmyeongrok'
CACHE = ROOT + '/tools/cache'
OUT = CACHE + '/ext/candidates.jsonl'

def main():
    titles = json.load(open(CACHE + '/roster_titles.json', encoding='utf-8'))
    done = set()
    if os.path.exists(OUT):
        for line in open(OUT, encoding='utf-8'):
            try: done.add(json.loads(line)['k'])
            except Exception: pass
    B = 40
    with open(OUT, 'a', encoding='utf-8') as f:
        for i in range(0, len(titles), B):
            chunk = titles[i:i+B]
            key = 'k%d' % i
            if key in done: continue
            prm = {'action': 'wbgetentities', 'sites': 'kowiki', 'titles': '|'.join(chunk),
                   'props': 'claims|labels|sitelinks', 'languages': 'ko|en'}
            d = None
            for a in range(3):
                try:
                    url = 'https://www.wikidata.org/w/api.php?' + urllib.parse.urlencode(dict(prm, format='json'))
                    req = urllib.request.Request(url, headers={'User-Agent': UA})
                    with urllib.request.urlopen(req, timeout=150) as r:
                        d = json.loads(r.read().decode('utf-8'))
                    break
                except Exception as e:
                    print('retry', key, a, e, flush=True); time.sleep(4 + 4 * a)
            if not d:
                print('FAIL', key, flush=True); continue
            recs = {}
            for q, e in d.get('entities', {}).items():
                if 'missing' in e or 'claims' not in e: continue
                if q.startswith('-'): continue
                rec = extract(e)
                if not rec.get('birth'): continue
                if rec.get('label'):
                    recs[q] = rec
            f.write(json.dumps({'k': key, 'recs': recs}, ensure_ascii=False) + '\n')
            f.flush()
            print(i, len(recs), flush=True)
            time.sleep(0.3)

if __name__ == '__main__':
    main()
