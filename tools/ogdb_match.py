import json, re, time, urllib.parse, urllib.request, collections
ROOT='/workspace/projects/dongmyeongrok'
UA='DongmyeongrokData/1.0 (https://github.com/Ianchoi2222/dongmyeongrok; educational statistics project)'
people=json.load(open(ROOT+'/tools/people_v2.json',encoding='utf-8'))
rows=json.load(open(ROOT+'/tools/cache/ogdb_rows.json',encoding='utf-8'))
bydate=collections.defaultdict(list)
for x in rows:
    if x[2]: bydate[x[1]].append(x)
qids=[p['q'] for p in people]
labels={}
for i in range(0,len(qids),50):
    chunk=qids[i:i+50]
    url='https://www.wikidata.org/w/api.php?'+urllib.parse.urlencode({'action':'wbgetentities','ids':'|'.join(chunk),'props':'labels','languages':'en','format':'json'})
    req=urllib.request.Request(url,headers={'User-Agent':UA})
    try:
        d=json.loads(urllib.request.urlopen(req,timeout=60).read())
        for q,e in d.get('entities',{}).items():
            lab=e.get('labels',{}).get('en',{}).get('value')
            if lab: labels[q]=lab
    except Exception as e:
        print('err',i,e)
    time.sleep(0.5)
print('en labels',len(labels))
def norm(s): return re.sub(r'[^a-z ]','',(s or '').lower()).strip()
matched={}
for p in people:
    en=labels.get(p['q'])
    if not en: continue
    cand=bydate.get(p['b'],[])
    if not cand: continue
    toks=norm(en).split()
    if len(toks)<2: continue
    fam=toks[-1]; giv=toks[0]
    for c in cand:
        ctoks=norm(c[0]).split()
        if not ctoks: continue
        cfam=ctoks[-1]; cgiv=ctoks[0]
        if cfam==fam and (cgiv==giv or cgiv[:1]==giv[:1]):
            matched[p['q']]={'n':p['n'],'en':en,'ogdb':c[0],'time':c[2]}
            break
print('matched',len(matched))
for k,v in list(matched.items())[:15]: print(v)
json.dump(matched,open(ROOT+'/tools/cache/ogdb_match.json','w',encoding='utf-8'),ensure_ascii=False)
