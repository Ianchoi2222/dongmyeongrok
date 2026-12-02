import json, os, time, urllib.parse, urllib.request
ROOT = '/workspace/projects/dongmyeongrok'
CACHE = ROOT + '/tools/cache'
UA = 'DongmyeongrokData/1.0 (https://github.com/Ianchoi2222/dongmyeongrok; educational statistics project)'

def load_people():
    s = open(ROOT + '/data.js', encoding='utf-8').read()
    j = s[s.index('window.DONG_PEOPLE=') + len('window.DONG_PEOPLE='):].rstrip().rstrip(';')
    return json.loads(j)

def api(params, key):
    path = os.path.join(CACHE, 'api', key + '.json')
    if os.path.exists(path):
        return json.load(open(path, encoding='utf-8'))
    params = dict(params); params['format'] = 'json'
    url = 'https://www.wikidata.org/w/api.php?' + urllib.parse.urlencode(params)
    for a in range(4):
        try:
            req = urllib.request.Request(url, headers={'User-Agent': UA})
            with urllib.request.urlopen(req, timeout=120) as r:
                d = json.loads(r.read().decode('utf-8'))
            json.dump(d, open(path, 'w', encoding='utf-8'), ensure_ascii=False)
            return d
        except Exception as e:
            print('retry', key, a, e, flush=True); time.sleep(20 + 20 * a)
    return None

def val(sn):
    dv = sn.get('datavalue', {}).get('value')
    return dv

def timeof(sn):
    v = val(sn)
    if isinstance(v, dict) and 'time' in v:
        t = v['time']  # +1975-01-02T00:00:00Z
        try:
            y = int(t[1:5]); m = int(t[6:8] or 0)
            if y < 1000: return None
            return (t[1:11] if m else str(y)), y
        except Exception:
            return None
    return None

def qid(sn):
    v = val(sn)
    if isinstance(v, dict) and v.get('id'): return v['id']
    return None

PROPS = ['P18','P39', 'P166', 'P26', 'P40', 'P69', 'P108', 'P54', 'P793', 'P1050', 'P1399', 'P1344', 'P570', 'P509', 'P1196', 'P106']

def main():
    people = load_people()
    qids = [p[3] for p in people if str(p[3]).startswith('Q')]
    ents = {}
    B = 25
    for i in range(0, len(qids), B):
        chunk = qids[i:i+B]
        d = api({'action': 'wbgetentities', 'ids': '|'.join(chunk), 'props': 'claims|labels|sitelinks',
                 'languages': 'ko|en'}, 'e_%s_%d' % (chunk[0], len(chunk)))
        if d: ents.update(d.get('entities', {}))
        print('entities', i, len(ents), flush=True)

    need = set()
    out = {}
    children = set()
    for q, e in ents.items():
        if 'claims' not in e: continue
        c = e['claims']
        rec = {}
        def add(prop, item):
            rec.setdefault(prop, []).append(item)
        for p in ['P39', 'P166', 'P26', 'P69', 'P108', 'P54', 'P793', 'P1050', 'P1399', 'P1344']:
            for st in c.get(p, []):
                if st.get('rank') == 'deprecated': continue
                v = qid(st.get('mainsnak', {}))
                if not v: continue
                need.add(v)
                item = {'v': v}
                qs = st.get('qualifiers', {})
                for k, fld in [('P580', 'start'), ('P582', 'end'), ('P1534', 'endCause'),
                               ('P585', 'point'), ('P512', 'degree')]:
                    if k in qs:
                        if fld in ('start', 'end', 'point'):
                            tv = timeof(qs[k][0])
                            if tv: item[fld] = tv[0]; item[fld + 'Year'] = tv[1]
                        else:
                            qv = qid(qs[k][0])
                            if qv: item[fld] = qv; need.add(qv)
                add(p, item)
        for st in c.get('P40', []):
            v = qid(st.get('mainsnak', {}))
            if not v: continue
            need.add(v); children.add(v)
            item = {'v': v}
            qs = st.get('qualifiers', {})
            if 'P585' in qs:
                tv = timeof(qs[0] if False else qs['P585'][0])
                if tv: item['point'] = tv[0]; item['pointYear'] = tv[1]
            add('P40', item)
        # death
        for st in c.get('P570', []):
            tv = timeof(st.get('mainsnak', {}))
            if tv: rec['death'] = {'date': tv[0], 'year': tv[1]}
        for st in c.get('P509', []):
            v = qid(st.get('mainsnak', {}))
            if v: rec.setdefault('cause', []).append({'v': v}); need.add(v)
        for st in c.get('P1196', []):
            v = qid(st.get('mainsnak', {}))
            if v: rec.setdefault('manner', []).append({'v': v}); need.add(v)
        for st in c.get('P18', []):
            fn = val(st.get('mainsnak', {}))
            if isinstance(fn, str): rec['img'] = fn; break
        rec['label'] = e.get('labels', {}).get('ko', {}).get('value') or e.get('labels', {}).get('en', {}).get('value')
        rec['labelEn'] = e.get('labels', {}).get('en', {}).get('value')
        out[q] = rec
    print('need labels', len(need), flush=True)

    # child birth years
    ch = sorted(children)
    labels = {}
    for i in range(0, len(ch), 50):
        chunk = ch[i:i+50]
        d = api({'action': 'wbgetentities', 'ids': '|'.join(chunk), 'props': 'claims|labels', 'languages': 'ko|en'},
                'c_%s_%d' % (chunk[0], len(chunk)))
        if not d: continue
        for q, e in d.get('entities', {}).items():
            lab = e.get('labels', {}).get('ko', {}).get('value') or e.get('labels', {}).get('en', {}).get('value')
            dob = None
            for st in e.get('claims', {}).get('P569', []):
                tv = timeof(st.get('mainsnak', {}))
                if tv: dob = tv[1]; break
            labels[q] = lab
            if dob: out[q] = out.get(q, {}); out[q]['dobYear'] = dob
        time.sleep(1)
        print('children', i, flush=True)

    need = sorted(need - set(labels))
    for i in range(0, len(need), 50):
        chunk = need[i:i+50]
        d = api({'action': 'wbgetentities', 'ids': '|'.join(chunk), 'props': 'labels', 'languages': 'ko|en'},
                'l_%s_%d' % (chunk[0], len(chunk)))
        if not d: continue
        for q, e in d.get('entities', {}).items():
            if 'missing' in e: continue
            labels[q] = e.get('labels', {}).get('ko', {}).get('value') or e.get('labels', {}).get('en', {}).get('value')
        time.sleep(1)
        print('labels', i, flush=True)

    json.dump({'people': people, 'claims': out, 'labels': labels}, open(ROOT + '/tools/raw_events.json', 'w', encoding='utf-8'), ensure_ascii=False)
    print('done', len(out), len(labels), flush=True)

if __name__ == '__main__':
    main()
