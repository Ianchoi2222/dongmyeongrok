# -*- coding: utf-8 -*-
"""동명록 보강 — 한국어 위키백과 본문에서 재물·사고·분쟁·커리어·관계 사건 추출.

원칙
  · 실존 인물: 한국어 위키백과 문서가 QID로 연결된 사람만 (생년월일이 샤드에 있는 사람).
  · 연도는 문장에 적힌 연도만 쓴다. 추정·보간 없음.
  · 세분류는 fine.js 규칙 결과와 일치하는 문장만 채택한다(불일치 = 버림).
  · 원문은 문서 문장을 짧게 다듬은 것. 없는 사실을 더하지 않는다.

산출: tools/cache/aug_events.json  {qid: [[연도, 기존7분류, 원문, 위기, 세분류], ...]}
      tools/cache/aug_stats.json
"""
import json, os, re, sys, glob, hashlib, collections

import quickjs

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
CACHE = 'tools/cache'
KTXT = CACHE + '/ktxt'

# ── 대상 세분류(보강 목표)와 정밀 키워드
RULES = [
    (3, r'(파산|부도|법정관리|워크아웃|회생\s?절차|도산\s?(사태|했다|하였|선언|위기|하게|으로|한|된|했)|청산\s?절차|채무불이행)'),
    (1, r'(채무|부채|빚|연대\s?보증|보증을\s?서|압류|체납|대출을\s?받|대출금|신용불량|연체|담보로\s?제공|저당|가압류|채권단|빚더미|채무자)'),
    (2, r'(투자\s?(실패|손실)|주식\s?투자|코인\s?투자|손실을\s?(봤|입|보)|폭락|반토막|전\s?재산을\s?잃|거액을\s?잃|깡통|물렸|투자금을\s?잃|부동산\s?투자)'),
    (0, r'(매각|매도|상장|인수|상속|유산|계약금|연봉|출연료|로열티|주식\s?매각|지분\s?매각|IPO|M&A|이적료)'),
    (5, r'(이혼|별거|협의\s?이혼|이혼\s?소송|파경|가정\s?파탄)'),
    (6, r'(결별|이별했|이별을\s?(했|하|선언|통보)|파혼|약혼\s?(을\s?)?파기|교제를\s?(끝|마무리)|헤어졌)'),
    (12, r'(해임|해고|면직|파면|사퇴|사직|은퇴|퇴사|퇴직|경질|직위\s?해제|물러났|물러나|불명예)'),
    (13, r'(창업|설립|개업|창립)'),
    (14, r'(폐업|휴업|영업\s?정지|영업\s?중단|사업을\s?(접|정리)|문을\s?닫|간판을\s?내)'),
    (15, r'(진단을?\s?(받|했|하|내)|투병|수술을?\s?(받|했|하)|입원|발병|질환|질병|우울증|공황\s?장애|뇌졸중|심근경색|백혈병|폐렴|암\s?(진단|투병|선고|판정)|장애를\s?(얻|입)|시력을\s?잃|투석)'),
    (16, r'(교통사고|사고로|부상|화재|추락|익사|폭발|지진|태풍|홍수|골절|전치\s?\d+\s?주|중상|음주운전|전복|충돌|산사태|화상을\s?입|실종)'),
    (20, r'(소송|고소|고발|기소|구속|체포|유죄|무죄|징역|금고|벌금|집행유예|재판|판결|선고|수사|입건|송치|구형|탄핵|가처분|가압류|몰수|추방|기소유예|약식기소)'),
]
RULE = [(c, re.compile(p)) for c, p in RULES]

# 규칙이 걸려도 사건이 아닌 줄 — 작품·역할·직함·통계
BAD_TEXT = re.compile(r'(역\s*\(|특별출연|《|》|OST|음반|싱글|타이틀|주연|출연진|예능|드라마|영화\s?제목|노래|곡명)')
BAD_TAIL = re.compile(r'(위원|단장|교수|대표|회장|이사|의원|장관|판사|검사|변호사|감독|기자|앵커|연구원|소장|원장|부장|팀장|사장|총장|주교|목사|변호인)$')
FALSE_HIT = [
    (r'추진단|진단기기|진단서\s?없', '진단'),
    (r'식중독|알코올중독|중독자\s?아닌', '중독'),
    (r'도산서원|도산법학회|도산대로|도산안창호|충남도산|전남도산', '도산'),
    (r'재판관|재판소|판사\s?출신|검사\s?출신|변호사\s?사무소', '재판'),
    (r'이혼상담|이혼\s?전문|이혼녀|이혼남|이혼한\s?[가-힣]{2,3}와', '이혼'),
    (r'수익|이익을\s?얻|벌었|예언|전망|지지율', '투자'),
    (r'상장\s?폐지|비상장', '상장'),
]


def false_hit(txt):
    for pat, _k in FALSE_HIT:
        if re.search(pat, txt):
            return True
    return False

LEGACY = {0: 0, 1: 1, 2: 1, 3: 1, 4: 2, 5: 2, 6: 2, 7: 2, 8: 3, 9: 3, 10: 3, 11: 0,
          12: 4, 13: 0, 14: 1, 15: 6, 16: 6, 17: 6, 18: 4, 19: 4, 20: 6, 21: 5, 22: 6, 23: 0}

SKIP_SEC = ('같이 보기', '외부 링크', '각주', '참고 문헌', '출처', '주석', '둘러보기', '관련 문서',
            '작품 목록', '음반', '출연 작품', '방송 활동', '광고', '수상 내역', '수상 경력', '서훈',
            '학력', '가족 관계', '외부 고리', '참고 자료', '각주 및 참고 문헌')

ALLOW_START = ('그는', '그녀는', '그가', '그녀가', '그의', '그녀의', '이후', '이때', '당시', '그해',
               '그 해', '한편', '또한', '그러나', '하지만', '결국', '이로', '이에', '같은 해', '이듬해',
               '현재', '최근', '그 후', '그 뒤', '아울러', '다만', '때문에', '이어', '그러던')
BAD_START = ('소속사', '회사', '기업', '그룹', '계열사', '팀', '구단', '정부', '국회', '법원', '검찰',
             '경찰', '은행', '방송사', '시청', '도청', '학교', '대학', '작품', '영화', '드라마', '앨범')


def load_fine():
    ctx = quickjs.Context()
    with open('fine.js', encoding='utf-8') as f:
        ctx.eval(f.read())
    return ctx


def classify(ctx, texts):
    ctx.eval('var T_ = ' + json.dumps(texts, ensure_ascii=False) + ';')
    raw = ctx.eval('JSON.stringify(T_.map(function(t){return FINE.classify(t)}))')
    return json.loads(str(raw))


def strip_markup(s):
    s = re.sub(r'<ref[^>/]*/>', '', s)
    s = re.sub(r'<ref[^>]*>.*?</ref>', '', s, flags=re.S)
    s = re.sub(r'<!--.*?-->', '', s, flags=re.S)
    s = re.sub(r'<br\s*/?>', ' ', s)
    for _ in range(5):
        s = re.sub(r'\{\{[^{}]*\}\}', '', s)
    s = re.sub(r'\[\[(?:[^\]|]*\|)?([^\]]*)\]\]', r'\1', s)
    s = re.sub(r'\[(?:https?://)?[^\s\]]+\s*([^\]]*)\]', r'\1', s)
    s = s.replace("'''", '').replace("''", '')
    s = re.sub(r'<[^>]+>', '', s)
    s = s.replace('&nbsp;', ' ').replace('&amp;', '&').replace('&quot;', '"')
    s = re.sub(r'\s+', ' ', s)
    return s.strip()


YEAR = re.compile(r'(1[789]\d\d|20\d\d)\s*년')


def sentences(text):
    text = re.sub(r'\s+', ' ', text)
    parts = re.split(r'(?<=[.。!?])\s+', text)
    out = []
    for p in parts:
        p = p.strip(' ,;:·-')
        if p:
            out.append(p)
    return out


def parse(content, birth, death, names):
    """(연도, 원문) 후보 목록."""
    lines = content.split('\n')
    sec = ''
    in_table = False
    cands = []
    for raw in lines:
        m = re.match(r'^\s*(==+)\s*([^=]+?)\s*==+\s*$', raw)
        if m:
            sec = m.group(2)
            continue
        if any(k in sec for k in SKIP_SEC):
            continue
        if raw.strip().startswith('{|'):
            in_table = True
            continue
        if raw.strip().startswith('|}'):
            in_table = False
            continue
        # 정보상자 '경력' 필드 → 사건 목록
        mi = re.match(r'^\s*\|\s*(경력|주요 경력|이력|경력사항|주요 이력)\s*=(.*)$', raw)
        if mi:
            for piece in re.split(r'<br\s*/?>|,|·|ㆍ|\*', mi.group(2)):
                piece = strip_markup(piece).strip()
                if piece and YEAR.search(piece):
                    cands.append(piece)
            continue
        if in_table:
            if re.match(r'^\s*(\||!)', raw):
                body = re.sub(r'^\s*[|!]\s*', '', raw)
                cells = [strip_markup(c) for c in re.split(r'\|\||!!', body)]
                joined = ' '.join(c for c in cells if c).strip()
                if joined:
                    cands.append(joined)
            continue
        if re.match(r'^\s*\|', raw):        # 템플릿 파라미터 줄
            continue
        line = strip_markup(raw)
        if not line or len(line) < 8:
            continue
        if 'http' in line or 'ISBN' in line:
            continue
        bullet = bool(re.match(r'^\s*[\*\-•#]', raw))
        for s in sentences(line):
            if bullet and len(s) < 160:
                cands.append(s)
            else:
                cands.append(s)

    out = []
    for s in cands:
        ys = [int(x) for x in YEAR.findall(s)]
        if not ys:
            continue
        y = None
        for yy in ys:
            if yy >= birth and (death is None or yy <= death) and yy <= 2026:
                y = yy
                break
        if y is None:
            continue
        # 연도가 문장 뒤쪽에서 스쳐 가는 줄은 사건 연도로 보기 어렵다
        m0 = re.search(r'(1[789]\d\d|20\d\d)\s*년', s)
        if m0 and m0.start() > 26:
            continue
        txt = re.sub(r'^\s*[\*\-•#\)\s]+', '', s)
        txt = re.sub(r'^\s*(1[789]\d\d|20\d\d)\s*년?\s*(?:에는|에서는|으로는|부터는|에|의|도|는|을|를|,|부터|~|–|-)?\s*', '', txt)
        txt = re.sub(r'^\s*[\*\-•#\)\s]+', '', txt).strip(' ,;:·-')
        if len(txt) < 5 or len(txt) > 120:
            continue
        if re.search(r'(http|위키|분류:|둘러보기|각주)', txt):
            continue
        # 다른 사람·기관이 문장 주어인 경우 버림
        st = re.match(r'^([가-힣A-Za-z]{2,10})(은|는|이|가|을|를|의|에게|에서|도|와|과)\s', txt)
        if st:
            tok = st.group(1)
            ok = any(tok in nm or nm in tok for nm in names) or tok in ALLOW_START
            if not ok:
                continue
        out.append((y, txt))
    return out


def main():
    import argparse
    ap = argparse.ArgumentParser()
    ap.add_argument('--offset', type=int, default=0)
    ap.add_argument('--limit', type=int, default=0)
    ap.add_argument('--out', default='')
    a = ap.parse_args()

    idx = json.load(open(CACHE + '/qid_index.json', encoding='utf-8'))
    main_idx = idx['main']
    kr = json.load(open(CACHE + '/kr_people.json', encoding='utf-8'))
    kw = json.load(open(CACHE + '/kowiki_birth.json', encoding='utf-8'))
    man = json.load(open(CACHE + '/ktxt_manifest.json', encoding='utf-8'))

    t2q = {}
    for q, p in kr.items():
        if p.get('art'):
            t2q[p['art'].replace('_', ' ').strip()] = q
    for q, t in kw.items():
        if isinstance(t, dict):
            t = t.get('title')
        if t:
            t2q.setdefault(t.replace('_', ' ').strip(), q)

    ctx = load_fine()
    out = {}
    stats = collections.Counter()
    per_code = collections.Counter()

    have = man['have']
    if a.limit:
        have = have[a.offset:a.offset + a.limit]
    print('articles', len(have), 'offset', a.offset, flush=True)

    batch_q, batch_seed = [], []

    def flush():
        if not batch_q:
            return
        texts = [c[2] for c in batch_seed]
        codes = classify(ctx, texts)
        for (q, y, txt, birth), code in zip(batch_seed, codes):
            if BAD_TEXT.search(txt) or BAD_TAIL.search(txt) or false_hit(txt):
                stats['drop_noise'] += 1
                continue
            if txt.endswith('이다.') and ('대한민국의' in txt or '은 ' in txt[:12]):
                stats['drop_intro'] += 1
                continue
            hits = [c for c, rx in RULE if rx.search(txt)]
            if not hits:
                stats['drop_no_rule'] += 1
                continue
            if code not in hits:
                stats['drop_fine_mismatch'] += 1
                continue
            legacy = LEGACY.get(code, 0)
            sev = 1 if code in (1, 2, 3, 5, 12, 14, 15, 16, 20) else 0
            out.setdefault(q, []).append([y, legacy, txt, sev, code])
            per_code[code] += 1
        batch_q.clear()
        batch_seed.clear()

    for title in have:
        q = t2q.get(title)
        if not q or q not in main_idx:
            continue
        h = hashlib.md5(title.encode()).hexdigest()[:16]
        try:
            content = open(os.path.join(KTXT, h + '.txt'), encoding='utf-8', errors='ignore').read()
        except Exception:
            continue
        dob = main_idx[q][2]
        if not dob or len(dob) < 8:
            continue
        meta = kr.get(q) or {}
        label = meta.get('label') or main_idx[q][3]
        for (y, txt) in parse(content, int(dob[:4]), meta.get('death'), {label, label.replace(' ', '')}):
            batch_q.append(q)
            batch_seed.append((q, y, txt, int(dob[:4])))
            if len(batch_seed) >= 800:
                flush()
        stats['articles'] += 1
        if stats['articles'] % 10000 == 0:
            print('… %d articles, %d people' % (stats['articles'], len(out)), flush=True)
    flush()

    labels = {c: str(ctx.eval('FINE.LIST[%d].label' % c)) for c in range(24)}
    st = {'articles': stats['articles'], 'people': len(out),
          'events': sum(len(v) for v in out.values()),
          'by_code': {labels[c]: per_code[c] for c in sorted(per_code)},
          'drop': dict(stats)}
    if a.out:
        json.dump({'events': out, 'stat': st}, open(a.out, 'w', encoding='utf-8'), ensure_ascii=False)
    print(json.dumps(st, ensure_ascii=False, indent=1), flush=True)


H2T = {}


def build_h2t():
    kr = json.load(open(CACHE + '/kr_people.json', encoding='utf-8'))
    kw = json.load(open(CACHE + '/kowiki_birth.json', encoding='utf-8'))
    for p in kr.values():
        if p.get('art'):
            t = p['art'].replace('_', ' ').strip()
            H2T[hashlib.md5(t.encode()).hexdigest()[:16]] = t
    for q, t in kw.items():
        if isinstance(t, dict):
            t = t.get('title')
        if t:
            t = t.replace('_', ' ').strip()
            H2T.setdefault(hashlib.md5(t.encode()).hexdigest()[:16], t)


if __name__ == '__main__':
    build_h2t()
    main()
