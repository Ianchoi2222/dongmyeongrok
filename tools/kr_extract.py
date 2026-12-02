# -*- coding: utf-8 -*-
"""수집한 엔티티 클레임 → 레코드(사건 재료) 추출. kr / world 공용."""
import json, os, sys, collections

ROOT = '/workspace/projects/dongmyeongrok'
CACHE = ROOT + '/tools/cache'
KEEP = ['P39', 'P166', 'P26', 'P40', 'P69', 'P108', 'P54', 'P793', 'P1050', 'P1399', 'P1344']


def timeof(sn):
    v = sn.get('datavalue', {}).get('value')
    if isinstance(v, dict) and 'time' in v:
        t = v['time']
        try:
            y = int(t[1:5])
            if y < 1000: return None
            m = int(t[6:8])
            return (t[1:11] if m else str(y)), y
        except Exception:
            return None
    return None


def qid(sn):
    v = sn.get('datavalue', {}).get('value')
    if isinstance(v, dict) and v.get('id'): return v['id']
    return None


def extract(e):
    c = e.get('claims', {})
    rec = {'p': {}}
    for st in c.get('P18', []):
        v = st.get('mainsnak', {}).get('datavalue', {}).get('value')
        if isinstance(v, str): rec['img'] = v; break
    for p in KEEP:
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
                        tv = timeof(qs[k][0])
                        if tv: it[fld] = tv[0]; it[fld + 'Year'] = tv[1]
                    else:
                        qv = qid(qs[k][0])
                        if qv: it[fld] = qv
            arr.append(it)
        if arr: rec['p'][p] = arr
    for st in c.get('P570', []):
        tv = timeof(st.get('mainsnak', {}))
        if tv: rec['death'] = tv[1]
    cs = []
    for st in c.get('P509', []):
        v = qid(st.get('mainsnak', {}))
        if v: cs.append(v)
    if cs: rec['cause'] = cs
    for st in c.get('P569', []):
        tv = timeof(st.get('mainsnak', {}))
        if tv: rec['birth'] = tv[0]; break
    occ = []
    for st in c.get('P106', []):
        v = qid(st.get('mainsnak', {}))
        if v: occ.append(v)
    rec['occ'] = occ
    rec['label'] = e.get('labels', {}).get('ko', {}).get('value') or e.get('labels', {}).get('en', {}).get('value')
    rec['labelEn'] = e.get('labels', {}).get('en', {}).get('value')
    rec['sex'] = None
    for st in c.get('P21', []):
        v = qid(st.get('mainsnak', {}))
        if v: rec['sex'] = 'M' if v == 'Q6581097' else ('F' if v == 'Q6581072' else None)
        break
    rec['birthPrec'] = None
    for st in c.get('P569', []):
        v = st.get('mainsnak', {}).get('datavalue', {}).get('value')
        if isinstance(v, dict): rec['birthPrec'] = v.get('precision')
        break
    return rec


def main():
    which = sys.argv[1] if len(sys.argv) > 1 else 'kr'
    outdir = CACHE + '/ent_' + which
    recs = {}
    n = 0
    for fn in sorted(os.listdir(outdir)):
        if not fn.endswith('.json'): continue
        d = json.load(open(os.path.join(outdir, fn), encoding='utf-8'))
        for q, e in d.get('entities', {}).items():
            if 'claims' not in e: continue
            recs[q] = extract(e)
            n += 1
    json.dump(recs, open(CACHE + '/rec_' + which + '.json', 'w', encoding='utf-8'), ensure_ascii=False)
    print(which, 'recs', len(recs), flush=True)
    # 사건 재료가 있는 사람 수
    def mat(rec):
        k = 0
        for prop, arr in rec['p'].items():
            for it in arr:
                if it.get('start') or it.get('point') or it.get('startYear') or it.get('pointYear'):
                    k += 1
        return k
    dist = collections.Counter()
    for rec in recs.values():
        m = mat(rec)
        dist[min(m, 10)] += 1
    print(sorted(dist.items()), flush=True)


if __name__ == '__main__':
    main()
