# -*- coding: utf-8 -*-
"""동명록 v2 데이터 빌더 — Wikidata 실제 기록만으로 사건 문구를 만든다."""
import json, re, collections

ROOT = '/workspace/projects/dongmyeongrok'
FIELDS = ['정치·행정', '과학·학술', '기업·경영', '음악', '영화·방송', '문학·언론',
          '스포츠', '예술', '사회·활동', '종교', '기타', '법조·군인']

OCC_FIELD = {
    # 정치·행정
    'Q82955': 0, 'Q132050': 0, 'Q83307': 0, 'Q121998': 0, 'Q193391': 0, 'Q123695': 0,
    'Q37226': 0, 'Q384593': 0,
    # 과학·학술
    'Q901': 1, 'Q169470': 1, 'Q593644': 1, 'Q2919046': 1, 'Q170790': 1, 'Q188094': 1,
    'Q2306091': 1, 'Q4964182': 1, 'Q201788': 1, 'Q14467526': 1, 'Q39631': 1, 'Q121594': 1,
    'Q1622272': 1, 'Q212980': 1, 'Q2732142': 1, 'Q4773904': 1, 'Q901402': 1, 'Q16742096': 1,
    'Q19350898': 1, 'Q15142825': 1, 'Q14906342': 1, 'Q15255771': 1, 'Q16063546': 1,
    'Q182436': 1, 'Q333634': 1, 'Q13418253': 1, 'Q205375': 1, 'Q81096': 1,
    # 기업·경영
    'Q43845': 2, 'Q131524': 2, 'Q43423468': 2, 'Q2823717': 2,
    # 음악
    'Q177220': 2 and 3, 'Q2865819': 3, 'Q36834': 3, 'Q1259917': 3, 'Q16145150': 3,
    # 영화·방송
    'Q33999': 4, 'Q10800557': 4, 'Q10798782': 4, 'Q2259451': 4, 'Q2526255': 4,
    'Q3282637': 4, 'Q28389': 4, 'Q947873': 4, 'Q13590141': 4, 'Q465501': 4, 'Q7042855': 4,
    'Q47541952': 4,
    # 문학·언론
    'Q36180': 5, 'Q6625963': 5, 'Q49757': 5, 'Q214917': 5, 'Q1930187': 5, 'Q1086863': 5,
    'Q1607826': 5, 'Q4263842': 5, 'Q6430706': 5, 'Q11774202': 5, 'Q18814623': 5,
    'Q15980158': 5, 'Q15949613': 5, 'Q4853732': 5, 'Q18844224': 5, 'Q864380': 5,
    'Q76626407': 5, 'Q6051619': 5, 'Q164236': 5, 'Q14972848': 5,
    # 스포츠
    'Q937857': 6, 'Q10871364': 6, 'Q628099': 6, 'Q11338576': 6, 'Q3665646': 6,
    # 예술
    'Q1028181': 7, 'Q1281618': 7, 'Q5322166': 7, 'Q1925963': 7, 'Q11569986': 7,
    'Q5716684': 7, 'Q644687': 7, 'Q15296811': 7, 'Q3391743': 7, 'Q98552221': 7,
    'Q2079935': 7, 'Q2519376': 7, 'Q17391638': 7, 'Q483501': 7,
    # 사회·활동
    'Q16323111': 8,
    # 종교
    'Q250867': 8 and 9, 'Q49476': 9, 'Q1234713': 9, 'Q98833883': 9, 'Q98833890': 9, 'Q25393460': 9,
    # 법조·군인
    'Q40348': 11, 'Q185351': 11, 'Q47064': 11, 'Q189290': 11, 'Q4991371': 11, 'Q66172428': 11,
}
# Q177220 = 가수, Q250867 = 신부
OCC_FIELD['Q177220'] = 3
OCC_FIELD['Q250867'] = 9

CRISIS_WORDS = ['탄핵', '재판', '체포', '구속', '수사', '소송', '고소', '피습', '암살', '총격', '테러',
                '전쟁', '폭동', '망명', '추방', '사임', '사퇴', '퇴진', '해임', '파면', '사고', '화재',
                '붕괴', '재난', '홍수', '지진', '납치', '유괴', '폭로', '스캔들', '논란', '의혹',
                '투옥', '수감', '사형', '집단', '학살', '난민', '굶주', '아사', '부패', '뇌물', '횡령',
                '배신', '쿠데타', '혁명', '진압', '시위', '파업', '해고', '부도', '파산', '몰락', '실패']
WIN_WORDS = ['수상', '우승', '금메달', '대통령', '취임', '노벨', '당선', '선정', '1위', '챔피언']

TRANS = {
 'Theatre World Award': '시어터 월드상', 'Associated Press Athlete of the Year': 'AP 통신 올해의 선수',
 'Foreign Member of the Royal Society': '영국 왕립학회 외국인 회원', 'Knesset member': '크네세트 의원',
 'Leader of the Opposition': '야당 대표', 'titular bishop': '명목 주교', 'titular archbishop': '명목 대주교',
 'apostolic administrator': '사도좌 관리자', 'UNICEF Goodwill Ambassador': '유니세프 친선대사',
 'Gold Olympic Order': '올림픽 훈장 금장', 'Silver Olympic Order': '올림픽 훈장 은장',
 "L'Équipe Champion of Champions": '레퀴프 챔피언 오브 챔피언스',
 'Financial Times Person of the Year': '파이낸셜타임스 올해의 인물',
 'Fellow of the Econometric Society': '계량경제학회 펠로',
 'Fellow of the American Academy of Arts and Sciences': '미국 예술과학아카데미 회원',
 'Commandeur des Arts et des Lettres': '프랑스 예술문화훈장 사령관',
 'Officer of the Legion of Honour': '레지옹 도뇌르 장교훈장',
 'Grand Cross of the Legion of Honour': '레지옹 도뇌르 대십자훈장',
 'Chevalier des Arts et des Lettres': '프랑스 예술문화훈장 기사',
 'Grand Star of the Decoration for Services to the Republic of Austria': '오스트리아 공화국 공로훈장 대성장',
 'Decoration for Exceptional Merits': '특별공로훈장',
 'Laureus World Sports Award for Sportsman of the Year': '로레우스 올해의 남자 선수상',
 'Laureus World Sports Award for Sportswoman of the Year': '로레우스 올해의 여자 선수상',
 'Golden Globe Award for Best Actor – Motion Picture Musical or Comedy': '골든글로브 남우주연상(뮤지컬·코미디)',
 'Golden Globe Award for Best Actor – Motion Picture Drama': '골든글로브 남우주연상(드라마)',
 'Golden Globe Award for Best Actress – Motion Picture Drama': '골든글로브 여우주연상(드라마)',
 'Golden Globe Award for Best Supporting Actress – Motion Picture': '골든글로브 여우조연상',
 'Golden Globe Award for Best Supporting Actor – Motion Picture': '골든글로브 남우조연상',
 'Wilbur Cross Medal': '윌버 크로스 메달', 'Berliner Bär': '베를리너 베어',
 'Jawaharlal Nehru Award for International Understanding': '자와할랄 네루 국제이해상',
 'BBC World Sport Star of the Year': 'BBC 올해의 세계 스포츠 스타',
 'BBC Sports Personality of the Year Award': 'BBC 올해의 스포츠 인물',
 'Hugo Award for Best Dramatic Presentation': '휴고상 최우수 극화부문',
 'member of the National Council of Austria': '오스트리아 국민의회 의원',
 'Roman Catholic Archbishop of Seoul': '천주교 서울대교구장',
 'priestly ordination in the Roman rite': '로마 가톨릭 사제 서품', 'diaconal ordination': '부제 서품',
 'episcopal consecration in the Roman rite': '주교 서품', 'cardinalate creation': '추기경 서임',
 'pastoral visit': '사목 방문', 'pilgrimage': '순례', 'heart surgery': '심장 수술',
 'Major League Baseball initial signing': '메이저리그 첫 계약',
 'Major League Baseball final game': '메이저리그 마지막 경기',
 'first inauguration of Vladimir Putin': '푸틴 대통령 1기 취임식',
 'second inauguration of Vladimir Putin': '푸틴 대통령 2기 취임식',
 'third inauguration of Vladimir Putin': '푸틴 대통령 3기 취임식',
 'fourth inauguration of Vladimir Putin': '푸틴 대통령 4기 취임식',
 'fifth inauguration of Vladimir Putin': '푸틴 대통령 5기 취임식',
 "Putin's speech in Bundestag": '푸틴 독일 연방의회 연설',
 'Super Bowl XXVII halftime show': '슈퍼볼 27 하프타임 쇼',
 'Super Bowl XLVI halftime show': '슈퍼볼 46 하프타임 쇼',
 'September 2019 climate strikes': '2019년 9월 기후 파업',
 'Greensill scandal': '그린실 스캔들',
}

CAUSE_KO = {
  'shot to the head': '총상', 'myocardial infarction': '심근경색', 'cardiac arrest': '심정지',
  'heart attack': '심장마비', 'cancer': '암', 'pneumonia': '폐렴', 'stroke': '뇌졸중',
  'cerebral hemorrhage': '뇌출혈', 'traffic collision': '교통사고', 'drowning': '익사',
  'assassination': '암살', 'natural causes': '노환', 'respiratory failure': '호흡부전',
  'multiple organ failure': '다발성 장기부전', 'liver cancer': '간암', 'lung cancer': '폐암',
  'pancreatic cancer': '췌장암', 'breast cancer': '유방암', 'stomach cancer': '위암',
  'prostate cancer': '전립선암', 'leukemia': '백혈병', 'diabetes': '당뇨', 'tuberculosis': '결핵',
  'aortic dissection': '대동맥 박리', 'sepsis': '패혈증', 'kidney failure': '신부전',
}

def ko_label(name):
    if not name: return name
    if re.match(r'^Q\d+$', str(name)): return ''   # 라벨을 못 받은 항목은 문구에서 뺀다
    if name in TRANS: return TRANS[name]
    if name.lower() in CAUSE_KO: return CAUSE_KO[name.lower()]
    m = re.match(r'World Economic Forum Annual Meeting (\d{4})', name)
    if m: return '세계경제포럼 연차총회'
    m = re.match(r'member of the (.+)$', name)
    if m and len(name) < 45: return m.group(1) + ' 의원'
    m = re.match(r'Mayor of (.+)$', name)
    if m: return m.group(1) + ' 시장'
    m = re.match(r'Governor of (.+)$', name)
    if m: return m.group(1) + ' 주지사'
    return name

def josa(word, kind):
    """받침에 맞는 조사 선택: kind in ('wa','ro','eul','i')"""
    if not word: return ''
    ch = word.strip()[-1]
    code = ord(ch) - 0xAC00
    if 0 <= code <= 11171:
        batchim = code % 28 != 0
    else:
        batchim = ch.isdigit()
    if kind == 'wa': return '과' if batchim else '와'
    if kind == 'ro': return '으로' if batchim else '로'
    if kind == 'eul': return '을' if batchim else '를'
    if kind == 'i': return '이' if batchim else ''
    return ''

def clean_label(s):
    if not s: return ''
    s = re.sub(r'^(\d{4})년\s*', '', s).strip()
    return s

def strip_eng(s):
    return s

def build_events(rec, labels, birth, death_year, child_dob=None, founded=None):
    child_dob = child_dob or {}
    founded = founded or []
    ev = []
    seen = set()
    def add(year, cat, text, sev=0):
        if not year or not text: return
        if year < birth or year > 2026: return
        text = text.strip()
        if not text or len(text) > 90: return
        k = (year, text)
        if k in seen: return
        seen.add(k)
        ev.append([year, cat, text, sev])

    p = rec.get('p', {})
    L = lambda q: ko_label(clean_label(labels.get(q, q)))

    # 직책
    pos = [x for x in p.get('P39', []) if x.get('start')]
    pos.sort(key=lambda x: x['start'])
    GENERIC_POS = ('의장', '사장', '회장', '대표', '교수', '위원', '이사', '고문', '자문')
    for x in pos[:6]:
        name = L(x['v'])
        if not name or name in GENERIC_POS: continue
        if len(name) > 45 and not re.search(r'[가-힣]', name): continue
        add(x['start'], 0, name + ' 취임')
        ec = L(x.get('endCause')) if x.get('endCause') else ''
        if ec and x.get('end'):
            if ec in ('사직', '해임', '파직', '면직', '사퇴'):
                add(x['end'], 0, name + ' ' + ('사임' if ec in ('사직', '사퇴') else '해임'), 1)
            elif '사망' in ec or ec == '죽음':
                add(x['end'], 6, name + ' 재임 중 사망', 1)
    # 수상
    aw = [x for x in p.get('P166', []) if x.get('point')]
    aw.sort(key=lambda x: x['point'])
    picked = []
    for x in aw:
        name = L(x['v'])
        if not name: continue
        low = name.lower()
        if 'honorary' in low or '명예' in name or 'order of' in low or '훈장' in name or 'medal of' in low: continue
        picked.append((x['point'], name))
    seen_aw = set()
    for y, name in picked:
        if name in seen_aw: continue
        seen_aw.add(name)
        add(y, 0, name + ' 수상')
        if len(seen_aw) >= 5: break
    # 배우자
    for x in p.get('P26', [])[:3]:
        name = L(x['v'])
        if not name: continue
        if x.get('start'): add(x['start'], 2, name + josa(name, 'wa') + ' 결혼')
        ec = L(x.get('endCause')) if x.get('endCause') else ''
        if ec and x.get('end'):
            if '이혼' in ec: add(x['end'], 2, name + josa(name, 'wa') + ' 이혼', 1)
            elif '배우자의 사망' in ec or ec == '사별': add(x['end'], 2, name + josa(name, 'wa') + ' 사별', 1)
    # 자녀
    for x in p.get('P40', [])[:4]:
        name = L(x['v'])
        if not name: continue
        y = x.get('point')
        if not y and x['v'] in child_dob:
            try: y = int(child_dob[x['v']][:4])
            except Exception: y = None
        if y: add(y, 3, '자녀 ' + name + ' 출생')
    # 창업
    for co, y in founded[:2]:
        if y: add(y, 1, co + ' 창업')
    # 학력
    edu = [x for x in p.get('P69', []) if x.get('start') or x.get('end')]
    edu.sort(key=lambda x: x.get('start') or x.get('end'))
    for x in edu[:4]:
        name = L(x['v'])
        if not name: continue
        if x.get('start'): add(x['start'], 5, name + ' 입학')
        if x.get('end'): add(x['end'], 5, name + ' 졸업')
    # 직장
    emp = [x for x in p.get('P108', []) if x.get('start')]
    emp.sort(key=lambda x: x['start'])
    for x in emp[:3]:
        name = L(x['v'])
        if name: add(x['start'], 4, name + ' 입사')
    # 소속팀
    tm = [x for x in p.get('P54', []) if x.get('start')]
    tm.sort(key=lambda x: x['start'])
    for x in tm[:4]:
        name = L(x['v'])
        if name: add(x['start'], 4, name + (' 합류' if '국가대표' in name else ' 입단'))
    # 주요 사건
    for x in p.get('P793', []):
        name = L(x['v'])
        y = x.get('point')
        if not name: continue
        if not y:
            m = re.search(r'(\d{4})년', labels.get(x['v'], ''))
            if m: y = int(m.group(1))
        if not y: continue
        if not re.search(r'[가-힣]', name) and len(name) > 26: continue
        low = name.lower()
        eng_crisis = any(w in low for w in ['scandal', 'lawsuit', 'court', 'fine', 'convict', 'indict',
                                            'arrest', 'resign', 'impeach', 'fraud', 'tax evasion', 'pay $',
                                            'protest', 'strike', 'attack', 'shooting', 'war', 'crisis'])
        sev = 1 if (any(w in name for w in CRISIS_WORDS) or eng_crisis) else 0
        money = any(w in name for w in ['창업', '인수', '합병', '매각', '상장', '투자 유치', '계약']) or \
                any(w in low for w in ['merger', 'acquisition', ' ipo', 'startup', 'stake', 'buyout'])
        cat = 6 if sev else (2 if '결혼' in name else (3 if '출생' in name else (1 if money else 0)))
        add(y, cat, name, sev)
    # 건강
    for x in p.get('P1050', [])[:3]:
        name = L(x['v'])
        if name and x.get('start'): add(x['start'], 6, name + ' 진단', 1)
    # 유죄 판결
    for x in p.get('P1399', [])[:2]:
        name = L(x['v'])
        if name and x.get('start'): add(x['start'], 6, name + ' 유죄 판결', 1)
    # 참가
    for x in p.get('P1344', [])[:3]:
        name = L(x['v'])
        if not name: continue
        y = x.get('start')
        if not y:
            m = re.search(r'(\d{4})', labels.get(x['v'], ''))
            if m: y = int(m.group(1))
        if not y: continue
        sev = 1 if any(w in name for w in ['전쟁', '혁명', '전투', '봉기', '학살']) else 0
        sporty = any(w in name for w in ['월드컵', '올림픽', '아시안', '리그', '챔피언', '대회', '선수권'])
        add(y, 6 if sev else 0, name + (' 참전' if sev else (' 출전' if sporty else ' 참가')), sev)
    # 사망
    if death_year:
        c0 = rec['cause'][0] if rec.get('cause') else None
        if isinstance(c0, dict): c0 = c0.get('v')
        cause = L(c0) if c0 else ''
        if cause and cause not in ('질병',):
            add(death_year, 6, cause + josa(cause, 'ro') + ' 사망', 1)
        else:
            add(death_year, 6, '사망', 1)
    ev.sort(key=lambda x: x[0])
    cnt = {}
    out = []
    for e in ev:
        key = (e[1], e[2])
        cnt[key] = cnt.get(key, 0) + 1
        if cnt[key] <= 2: out.append(e)
    return out

def normalize_base(rec):
    """raw_events(기존 679) 구조를 후보 구조로 변환"""
    out = {'p': {}, 'img': rec.get('img'), 'label': rec.get('label')}
    for prop in ['P39', 'P166', 'P26', 'P40', 'P69', 'P108', 'P54', 'P793', 'P1050', 'P1399', 'P1344']:
        arr = []
        for it in rec.get(prop, []):
            n = {'v': it.get('v')}
            for fld in ['start', 'end', 'point']:
                if it.get(fld + 'Year'):
                    n[fld] = it[fld + 'Year']
            if it.get('endCause'): n['endCause'] = it['endCause']
            arr.append(n)
        if arr: out['p'][prop] = arr
    d = rec.get('death')
    if isinstance(d, dict) and d.get('year'): out['death'] = d['year']
    elif isinstance(d, int): out['death'] = d
    cs = []
    for c in rec.get('cause', []) or []:
        cs.append(c.get('v') if isinstance(c, dict) else c)
    if cs: out['cause'] = cs
    return out

def main():
    CHILD_DOB = json.load(open(ROOT + '/tools/cache/child_dob.json', encoding='utf-8'))
    FROWS = json.load(open(ROOT + '/tools/cache/founded.json', encoding='utf-8'))
    FOUND = {}
    for r in FROWS:
        q = r['p'].rsplit('/', 1)[-1]
        inc = r.get('inception', '')[:4]
        if not inc.isdigit(): continue
        FOUND.setdefault(q, []).append((r.get('coLabel', ''), int(inc)))
    raw = json.load(open(ROOT + '/tools/raw_events.json', encoding='utf-8'))
    base_people, claims, labels = raw['people'], raw['claims'], raw['labels']

    cand = {}
    for line in open(ROOT + '/tools/cache/ext/candidates.jsonl', encoding='utf-8'):
        row = json.loads(line)
        for q, r in row['recs'].items():
            cand[q] = r

    # 후보 라벨 보강
    need = set()
    for r in cand.values():
        for arr in r.get('p', {}).values():
            for it in arr: need.add(it['v'])
        for c in r.get('cause', []): need.add(c)
    need -= set(labels)
    import urllib.parse, urllib.request, os, time
    need = sorted(need)
    CACHE = ROOT + '/tools/cache/api'
    os.makedirs(CACHE, exist_ok=True)
    for i in range(0, len(need), 50):
        chunk = need[i:i+50]
        key = 'x_%s_%d' % (chunk[0], len(chunk))
        path = os.path.join(CACHE, key + '.json')
        if os.path.exists(path):
            d = json.load(open(path, encoding='utf-8'))
        else:
            url = 'https://www.wikidata.org/w/api.php?' + urllib.parse.urlencode({
                'action': 'wbgetentities', 'ids': '|'.join(chunk), 'props': 'labels', 'languages': 'ko|en', 'format': 'json'})
            req = urllib.request.Request(url, headers={'User-Agent': 'DongmyeongrokData/1.0 (https://github.com/Ianchoi2222/dongmyeongrok; educational statistics project)'})
            try:
                d = json.loads(urllib.request.urlopen(req, timeout=90).read())
            except Exception as e:
                print('label fail', key, e, flush=True); continue
            json.dump(d, open(path, 'w', encoding='utf-8'), ensure_ascii=False)
            time.sleep(0.8)
        for q, e in d.get('entities', {}).items():
            if 'missing' in e: continue
            labels[q] = e.get('labels', {}).get('ko', {}).get('value') or e.get('labels', {}).get('en', {}).get('value')
        print('labels', i, len(need), flush=True)

    # 영문 라벨 → 한국어 위키백과 문서명으로 보강
    allq = set()
    def collect(rec):
        for arr in rec.get('p', {}).values():
            for it in arr: allq.add(it['v'])
        for c in rec.get('cause', []):
            allq.add(c.get('v') if isinstance(c, dict) else c)
    for r in claims.values(): collect(r)
    if True:
        tmp = {'p': {}}
        for q, r in cand.items():
            collect(r)
    need2 = [q for q in allq if q and q.startswith('Q') and not re.search(r'[가-힣]', labels.get(q, '') or '')]
    print('need kowiki titles', len(need2), flush=True)
    for i in range(0, len(need2), 50):
        chunk = need2[i:i+50]
        key = 'sl_%s_%d' % (chunk[0], len(chunk))
        path = os.path.join(CACHE, key + '.json')
        if os.path.exists(path):
            d = json.load(open(path, encoding='utf-8'))
        else:
            url = 'https://www.wikidata.org/w/api.php?' + urllib.parse.urlencode({
                'action': 'wbgetentities', 'ids': '|'.join(chunk), 'props': 'sitelinks',
                'sitefilter': 'kowiki', 'format': 'json'})
            req = urllib.request.Request(url, headers={'User-Agent': 'DongmyeongrokData/1.0 (https://github.com/Ianchoi2222/dongmyeongrok; educational statistics project)'})
            try:
                d = json.loads(urllib.request.urlopen(req, timeout=90).read())
            except Exception as e:
                print('sl fail', key, e, flush=True); continue
            json.dump(d, open(path, 'w', encoding='utf-8'), ensure_ascii=False)
            time.sleep(0.8)
        for q, e in d.get('entities', {}).items():
            sl = e.get('sitelinks', {}).get('kowiki', {}).get('title')
            if sl and re.search(r'[가-힣]', sl):
                labels[q] = sl
        if i % 500 == 0: print('sl', i, len(need2), flush=True)

    people = []
    used_names = set()
    used_q = set()

    def field_of(occ):
        cnt = collections.Counter()
        for o in occ or []:
            if o in OCC_FIELD: cnt[OCC_FIELD[o]] += 1
        return cnt.most_common(1)[0][0] if cnt else 10

    # 1) 기존 679
    for p in base_people:
        q = p[3]
        rec = normalize_base(claims.get(q) or {})
        b = p[2]
        by = int(b[:4])
        ev = build_events(rec, labels, by, rec.get('death'), CHILD_DOB, FOUND.get(q))
        if len(ev) < 2: continue
        people.append({'n': p[0], 's': p[1], 'b': b, 'q': q, 'f': p[4], 'img': rec.get('img'), 'e': ev})
        used_names.add(p[0]); used_q.add(q)

    # 2) 신규 후보 (생년월일 정밀도 '일' 이상만)
    prec = json.load(open(ROOT + '/tools/cache/cand_prec.json', encoding='utf-8'))
    for q, rec in cand.items():
        if q in used_q: continue
        name = rec.get('label')
        if not name or name in used_names: continue
        dob = prec.get(q)
        if not dob or dob[1] < 11: continue
        b = dob[0]
        by = int(b[:4])
        if by < 1900 or by > 2010: continue
        ev = build_events(rec, labels, by, rec.get('death'), CHILD_DOB, FOUND.get(q))
        if len(ev) < 4: continue
        sex = rec.get('sex')
        if sex not in ('M', 'F'): continue
        people.append({'n': name, 's': sex, 'b': b, 'q': q, 'f': field_of(rec.get('occ')), 'img': rec.get('img'), 'e': ev})
        used_names.add(name); used_q.add(q)
    print('people', len(people), flush=True)
    import collections as _c
    base_q = set(p[3] for p in base_people)
    print('base kept', sum(1 for p in people if p['q'] in base_q), flush=True)
    print('by field', _c.Counter(p['f'] for p in people), flush=True)
    print('with img', sum(1 for p in people if p['img']), flush=True)
    print('events', sum(len(p['e']) for p in people), _c.Counter(e[1] for p in people for e in p['e']), flush=True)
    print('sev', sum(1 for p in people for e in p['e'] if e[3]), flush=True)
    # OGDB 출생시각 매칭 결과 반영
    try:
        MATCH = json.load(open(ROOT + '/tools/cache/ogdb_match.json', encoding='utf-8'))
    except Exception:
        MATCH = {}
    for p in people:
        p['time'] = MATCH.get(p['q'], {}).get('time')
    json.dump(people, open(ROOT + '/tools/people_v2.json', 'w', encoding='utf-8'), ensure_ascii=False)

    # data.js 작성
    arr = []
    for p in people:
        arr.append([p['n'], p['s'], p['b'], p['q'], p['f'], p['e'], p['img'] or None, p.get('time') or None])
    body = json.dumps(arr, ensure_ascii=False, separators=(',', ':'))
    head = ('/* 동명록 실존 인물 데이터셋 (v2)\n'
            ' * 모든 인물과 사건은 Wikidata 공개 기록(생년월일 P569, 직책 P39, 수상 P166, 혼인 P26, 자녀 P40,\n'
            ' * 학력 P69, 소속 P108/P54, 창업 P112, 주요사건 P793, 질병 P1050, 유죄판결 P1399, 참가 P1344,\n'
            ' * 사망 P570·사인 P509)에서 날짜가 확인되는 것만 옮겼습니다.\n'
            ' * 각 인물 출처: https://www.wikidata.org/wiki/{QID} · 라이선스 CC0\n'
            ' * 인물 ' + str(len(arr)) + '명 / 사건 ' + str(sum(len(p[5]) for p in arr)) + '건\n'
            ' * [이름, 성별, 생년월일, QID, 직업군, [[연도, 분류, 설명, 위기여부]...], 사진파일, 출생시각]\n'
            ' * 분류: 0 일·명예 상승 · 1 돈·사업 · 2 만남·결혼·이별 · 3 가족·자녀 · 4 이직·이사 · 5 배움·자격 · 6 건강·사고·위기\n'
            ' */\n')
    open(ROOT + '/data.js', 'w', encoding='utf-8').write(head + 'window.DONG_PEOPLE=' + body + ';\n')
    print('wrote data.js', len(body), flush=True)

if __name__ == '__main__':
    main()
