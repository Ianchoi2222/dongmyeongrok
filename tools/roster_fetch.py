import json, os, random, time, urllib.parse, urllib.request
ROOT = '/workspace/projects/dongmyeongrok'
CACHE = ROOT + '/tools/cache'
UA = 'DongmyeongrokData/1.0 (https://github.com/Ianchoi2222/dongmyeongrok; educational statistics project)'
random.seed(20261202)

def api(base, params, key=None, cache_dir=None):
    if key and cache_dir:
        path = os.path.join(cache_dir, key + '.json')
        if os.path.exists(path):
            return json.load(open(path, encoding='utf-8'))
    params = dict(params); params['format'] = 'json'
    url = base + '?' + urllib.parse.urlencode(params)
    for a in range(4):
        try:
            req = urllib.request.Request(url, headers={'User-Agent': UA})
            with urllib.request.urlopen(req, timeout=120) as r:
                d = json.loads(r.read().decode('utf-8'))
            if key and cache_dir:
                json.dump(d, open(path, 'w', encoding='utf-8'), ensure_ascii=False)
            return d
        except Exception as e:
            print('retry', key, a, e, flush=True); time.sleep(5 + 5 * a)
    return None

def category_titles(year, pages=3):
    out = []
    cont = None
    for p in range(pages):
        prm = {'action': 'query', 'list': 'categorymembers', 'cmtitle': f'분류:{year}년 출생',
               'cmlimit': '500', 'cmtype': 'page'}
        if cont: prm['cmcontinue'] = cont
        d = api('https://ko.wikipedia.org/w/api.php', prm, f'ym_{year}_{p}', CACHE + '/ym')
        if not d: break
        out += [m['title'] for m in d.get('query', {}).get('categorymembers', [])]
        cont = d.get('continue', {}).get('cmcontinue')
        if not cont: break
        time.sleep(0.2)
    return out

def timeof(sn):
    v = sn.get('datavalue', {}).get('value')
    if isinstance(v, dict) and 'time' in v:
        t = v['time']
        try:
            y = int(t[1:5])
            if y < 1000: return None
            return y
        except Exception: return None
    return None

def qid(sn):
    v = sn.get('datavalue', {}).get('value')
    if isinstance(v, dict) and v.get('id'): return v['id']
    return None

def extract(e):
    c = e.get('claims', {})
    rec = {'img': None, 'p': {}}
    for st in c.get('P18', []):
        v = st.get('mainsnak', {}).get('datavalue', {}).get('value')
        if isinstance(v, str): rec['img'] = v; break
    for p in ['P39', 'P166', 'P26', 'P69', 'P108', 'P54', 'P793', 'P1050', 'P1399', 'P1344']:
        arr = []
        for st in c.get(p, []):
            if st.get('rank') == 'deprecated': continue
            v = qid(st.get('mainsnak', {}))
            if not v: continue
            it = {'v': v}
            qs = st.get('qualifiers', {})
            for k, fld in [('P580', 'start'), ('P582', 'end'), ('P1534', 'endCause'), ('P585', 'point'), ('P512', 'degree')]:
                if k in qs:
                    if fld in ('start', 'end', 'point'):
                        y = timeof(qs[k][0])
                        if y: it[fld] = y
                    else:
                        qv = qid(qs[k][0])
                        if qv: it[fld] = qv
            arr.append(it)
        if arr: rec['p'][p] = arr
    for st in c.get('P40', []):
        v = qid(st.get('mainsnak', {}))
        if v:
            it = {'v': v}
            if 'P585' in st.get('qualifiers', {}):
                y = timeof(st['qualifiers']['P585'][0])
                if y: it['point'] = y
            rec['p'].setdefault('P40', []).append(it)
    for st in c.get('P570', []):
        y = timeof(st.get('mainsnak', {}))
        if y: rec['death'] = y
    for st in c.get('P509', []):
        v = qid(st.get('mainsnak', {}))
        if v: rec.setdefault('cause', []).append(v)
    for st in c.get('P569', []):
        y = timeof(st.get('mainsnak', {}))
        if y: rec['birth'] = y
        break
    occ = []
    for st in c.get('P106', []):
        v = qid(st.get('mainsnak', {}))
        if v: occ.append(v)
    rec['occ'] = occ
    rec['label'] = e.get('labels', {}).get('ko', {}).get('value')
    rec['labelEn'] = e.get('labels', {}).get('en', {}).get('value')
    rec['sex'] = None
    for st in c.get('P21', []):
        v = qid(st.get('mainsnak', {}))
        if v: rec['sex'] = 'M' if v == 'Q6581097' else ('F' if v == 'Q6581072' else None)
        break
    return rec

def main():
    years = list(range(1900, 2006))
    existing = set(p[0] for p in json.loads(open(ROOT + '/tools/raw_events.json', encoding='utf-8').read())['people'])
    titles = []
    for y in years:
        t = category_titles(y)
        t = [x for x in t if '(' not in x or True]
        random.shuffle(t)
        pick = t[:34]
        titles += pick
        print(y, len(t), len(pick), flush=True)
    titles = list(dict.fromkeys(titles))
    print('titles', len(titles), flush=True)
    json.dump(titles, open(CACHE + '/roster_titles.json', 'w', encoding='utf-8'), ensure_ascii=False)

if __name__ == '__main__':
    main()
