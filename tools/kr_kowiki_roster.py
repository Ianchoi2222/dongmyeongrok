# -*- coding: utf-8 -*-
"""한국어 위키백과 '분류:YYYY년 출생' 전수 → {QID: 문서명}
한국인(P27=Q884) 외에 한국어 위키백과에 등재된 해외 유명인까지 포함한다.
"""
import json, os, time, urllib.parse, urllib.request

ROOT = '/workspace/projects/dongmyeongrok'
CACHE = ROOT + '/tools/cache'
UA = 'DongmyeongrokData/1.0 (https://github.com/Ianchoi2222/dongmyeongrok; educational statistics project)'
OUT = CACHE + '/kowiki_birth.json'


def api(params):
    params = dict(params); params['format'] = 'json'
    url = 'https://ko.wikipedia.org/w/api.php?' + urllib.parse.urlencode(params)
    for a in range(4):
        try:
            req = urllib.request.Request(url, headers={'User-Agent': UA})
            with urllib.request.urlopen(req, timeout=60) as r:
                return json.loads(r.read().decode('utf-8'))
        except Exception as e:
            print('retry', params.get('gcmtitle'), a, e, flush=True)
            time.sleep(3 + 3 * a)
    return None


def main():
    out = {}
    if os.path.exists(OUT):
        out = json.load(open(OUT, encoding='utf-8'))
    for y in range(1900, 2011):
        keyfile = CACHE + '/kwy_%d.json' % y
        if os.path.exists(keyfile):
            rows = json.load(open(keyfile, encoding='utf-8'))
        else:
            rows = []
            cont = None
            while True:
                prm = {'action': 'query', 'generator': 'categorymembers', 'gcmtitle': '분류:%d년 출생' % y,
                       'gcmlimit': '500', 'gcmnamespace': '0', 'prop': 'pageprops', 'ppprop': 'wikibase_item'}
                if cont:
                    prm['gcmcontinue'] = cont
                d = api(prm)
                if not d:
                    break
                for p in d.get('query', {}).get('pages', {}).values():
                    q = p.get('pageprops', {}).get('wikibase_item')
                    if q:
                        rows.append([p['title'], q])
                cont = d.get('continue', {}).get('gcmcontinue')
                if not cont:
                    break
                time.sleep(0.15)
            json.dump(rows, open(keyfile, 'w', encoding='utf-8'), ensure_ascii=False)
            time.sleep(0.15)
        for t, q in rows:
            out[q] = t
        print(y, len(rows), 'total', len(out), flush=True)
        json.dump(out, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False)
    print('TOTAL', len(out), flush=True)


if __name__ == '__main__':
    main()
