import json, glob, os, collections
ROOT='/workspace/projects/dongmyeongrok'
files=sorted(glob.glob('/tmp/wdapi/*.json'))
ents={}
for f in files:
    d=json.load(open(f,encoding='utf-8'))
    ents.update(d.get('entities',{}))
print('entities',len(ents))
PROPS=['P39','P166','P26','P40','P69','P108','P54','P793','P1050','P1399','P1344']
cnt=collections.Counter()
dates=collections.Counter()
need=set()
for q,e in ents.items():
    if 'claims' not in e: continue
    for p in PROPS:
        for st in e['claims'].get(p,[]):
            cnt[p]+=1
            dv=st.get('mainsnak',{}).get('datavalue',{}).get('value',{})
            if isinstance(dv,dict) and dv.get('id'): need.add(dv['id'])
            for qs in st.get('qualifiers',{}).values():
                for qq in qs:
                    v=qq.get('datavalue',{}).get('value',{})
                    if isinstance(v,dict) and v.get('id'): need.add(v['id'])
print(cnt)
print('need labels', len(need))
# sample end causes
ec=collections.Counter()
for q,e in ents.items():
    for p in ['P39','P26','P108','P54','P69']:
        for st in e.get('claims',{}).get(p,[]):
            for qq in st.get('qualifiers',{}).get('P1534',[]):
                ec[qq['datavalue']['value']['id']]+=1
print('end causes', ec.most_common(20))
# how many have P1050
print('people with health', sum(1 for q,e in ents.items() if e.get('claims',{}).get('P1050')))
print('people with event', sum(1 for q,e in ents.items() if e.get('claims',{}).get('P793')))
print('people with convict', sum(1 for q,e in ents.items() if e.get('claims',{}).get('P1399')))
