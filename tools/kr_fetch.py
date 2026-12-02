# -*- coding: utf-8 -*-
"""대한민국 국적(P27=Q884) 인물 전수 수집 — 생년월일 '일' 정밀도만.
연대(10년) 단위로 나눠 SPARQL 타임아웃을 피한다.
결과: tools/cache/kr_people.json  {QID: {label, labelEn, dob, sex, occ[], img, death, art}}
"""
import json, os, time, urllib.parse, urllib.request, sys

ROOT = '/workspace/projects/dongmyeongrok'
CACHE = ROOT + '/tools/cache'
UA = 'DongmyeongrokData/1.0 (https://github.com/Ianchoi2222/dongmyeongrok; educational statistics project)'
OUT = CACHE + '/kr_people.json'


def sparql(query):
    data = urllib.parse.urlencode({'query': query, 'format': 'json'}).encode()
    req = urllib.request.Request('https://query.wikidata.org/sparql', data=data,
                                 headers={'User-Agent': UA, 'Accept': 'application/sparql-results+json',
                                          'Content-Type': 'application/x-www-form-urlencoded'})
    with urllib.request.urlopen(req, timeout=180) as r:
        return json.loads(r.read().decode('utf-8'))


def decade_query(y0, y1):
    return f'''SELECT ?p ?pLabel ?pLabelEn ?dob ?sex ?occ ?img ?death ?art WHERE {{
  ?p wdt:P31 wd:Q5 ; wdt:P27 wd:Q884 ; wdt:P569 ?dob .
  FILTER(YEAR(?dob) >= {y0} && YEAR(?dob) <= {y1})
  ?p p:P569/psv:P569 ?node .
  ?node wikibase:timePrecision ?prec .
  FILTER(?prec >= 11)
  OPTIONAL {{ ?p wdt:P21 ?sex }}
  OPTIONAL {{ ?p wdt:P106 ?occ }}
  OPTIONAL {{ ?p wdt:P18 ?img }}
  OPTIONAL {{ ?p wdt:P570 ?death }}
  OPTIONAL {{ ?art schema:about ?p ; schema:isPartOf <https://ko.wikipedia.org/> }}
  SERVICE wikibase:label {{ bd:serviceParam wikibase:language "ko,en". }}
}}'''


def main():
    people = {}
    if os.path.exists(OUT):
        people = json.load(open(OUT, encoding='utf-8'))
    spans = [(1900, 1909)] + [(y, y + 9) for y in range(1910, 2010, 10)]
    for y0, y1 in spans:
        key = 'kr_%d' % y0
        path = CACHE + '/%s.json' % key
        if os.path.exists(path):
            d = json.load(open(path, encoding='utf-8'))
        else:
            d = None
            for a in range(4):
                try:
                    d = sparql(decade_query(y0, y1))
                    break
                except Exception as e:
                    print('retry', key, a, e, flush=True)
                    time.sleep(10 + 10 * a)
            if d is None:
                print('FAIL', key, flush=True)
                continue
            json.dump(d, open(path, 'w', encoding='utf-8'), ensure_ascii=False)
            time.sleep(2)
        n0 = len(people)
        for b in d['results']['bindings']:
            q = b['p']['value'].rsplit('/', 1)[-1]
            rec = people.get(q)
            if rec is None:
                rec = people[q] = {'label': b.get('pLabel', {}).get('value'),
                                   'labelEn': b.get('pLabelEn', {}).get('value'),
                                   'dob': b['dob']['value'][:10], 'sex': None,
                                   'occ': [], 'img': None, 'death': None, 'art': None}
            sv = b.get('sex', {}).get('value', '')
            if sv.endswith('Q6581097'):
                rec['sex'] = 'M'
            elif sv.endswith('Q6581072'):
                rec['sex'] = 'F'
            ov = b.get('occ', {}).get('value', '')
            if ov:
                oq = ov.rsplit('/', 1)[-1]
                if oq not in rec['occ']:
                    rec['occ'].append(oq)
                rec.setdefault('occLabel', {})[oq] = b.get('occLabel', {}).get('value', oq)
            if b.get('img'):
                rec['img'] = urllib.parse.unquote(b['img']['value'].rsplit('/', 1)[-1])
            dv = b.get('death', {}).get('value', '')
            if dv[:2] in ('19', '20'):
                try: rec['death'] = int(dv[:4])
                except Exception: pass
            if b.get('art'):
                rec['art'] = urllib.parse.unquote(b['art']['value'].rsplit('/wiki/', 1)[-1])
        print(y0, y1, len(d['results']['bindings']), 'total', len(people), '+%d' % (len(people) - n0), flush=True)
        json.dump(people, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False)
    print('TOTAL', len(people), flush=True)


if __name__ == '__main__':
    main()
