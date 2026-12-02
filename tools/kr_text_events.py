# -*- coding: utf-8 -*-
"""한국어 위키백과 본문(wikitext)에서 '연도 + 실제 서술' 문장만 뽑아 사건으로 정리.
문서에 적힌 문장을 그대로 짧게 다듬어 쓴다(추측·창작 없음).
"""
import json, os, re, hashlib, collections

ROOT = '/workspace/projects/dongmyeongrok'
CACHE = ROOT + '/tools/cache'
OUT = CACHE + '/ktext_events.json'

SKIP_SEC = ('같이 보기', '외부 링크', '각주', '참고 문헌', '출처', '주석', '둘러보기', '관련 문서',
            '수상 내역', '작품 목록', '음반', '출연 작품', '방송 활동', '광고')

EDU = ['입학', '졸업', '진학', '학위', '박사', '석사', '학사', '합격', '유학', '편입', '자격증', '임용', '수료']
MARR = ['결혼', '이혼', '재혼', '사별', '별거', '열애', '교제', '연애', '약혼', '파혼']
FAM = ['출생', '득녀', '득남', '출산', '임신', '입양']
MONEY = ['창업', '설립', '인수', '합병', '매각', '상장', '투자', '유치', '매출', '계약', '출연료',
         '수익', '광고', '협찬', '브랜드', '대표이사', '최고경영자']
MOVE = ['이적', '입단', '입사', '임명', '선임', '선출', '취임', '부임', '승진', '이직', '합류', '영입',
        '전속', '개편', '취임식', '출마', '사퇴']
WIN = ['수상', '우승', '준우승', '금메달', '은메달', '동메달', '대상', '당선', '1위', '최우수', 'MVP',
       '선정', '노벨', '훈장', '표창', '등단', '데뷔', '발탁', '선발', '진출', '개국', '첫']
CRISIS = ['사망', '별세', '숨졌', '투병', '질병', '수술', '부상', '사고', '구속', '기소', '체포',
          '재판', '유죄', '징역', '벌금', '논란', '의혹', '스캔들', '해임', '파면', '탄핵', '고소',
          '소송', '음주', '마약', '은퇴', '폐업', '파산', '부도', '해체', '철회', '취소', '비판', '사과']
WORK = ['출연', '발표', '발매', '개봉', '방영', '개최', '출간', '집필', '연출', '연주', '공연', '무대',
        '앨범', '싱글', '드라마', '영화', '예능', '캐스팅', '주연', '컴백', '복귀', '데뷔', '활동']
CARRY = ['수상', '데뷔', '결혼', '취임', '이혼', '사망', '별세', '출연', '발매', '개봉', '입단', '우승',
         '당선', '설립', '창업', '졸업', '입학', '출간', '주연', '발표']


def clean(s):
    s = re.sub(r'<ref[^>]*/>', '', s)
    s = re.sub(r'<ref[^>]*>.*?</ref>', '', s, flags=re.S)
    s = re.sub(r'<!--.*?-->', '', s, flags=re.S)
    for _ in range(4):
        s = re.sub(r'\{\{[^{}]*\}\}', '', s)
    s = re.sub(r'\[\[(?:[^\]|]*\|)?([^\]]*)\]\]', r'\1', s)
    s = re.sub(r"'''?", '', s)
    s = re.sub(r'<[^>]+>', '', s)
    s = s.replace('&nbsp;', ' ').replace('&amp;', '&')
    s = re.sub(r'\s+', ' ', s)
    return s.strip()


def classify(text):
    """(분류, 점수) — 문장의 성격을 가장 잘 드러내는 하나만."""
    def has(ws): return any(w in text for w in ws)
    if has(CRISIS): return 6, 5
    if has(MARR): return 2, 4
    if has(WIN): return 0, 3
    if has(MOVE): return 4, 3
    if has(EDU): return 5, 2
    if has(FAM): return 3, 2
    if has(MONEY): return 1, 2
    if has(WORK): return 0, 1
    return None, 0


YEAR_RE = re.compile(r'(?:^|[^\d])((?:18|19|20)\d\d)년')


def parse(content, birth, death):
    lines = content.split('\n')
    sec = ''
    out = []
    for raw in lines:
        m = re.match(r'^\s*==+\s*([^=]+?)\s*==+\s*$', raw)
        if m:
            sec = m.group(1)
            continue
        if any(k in sec for k in SKIP_SEC):
            continue
        if re.match(r'^\s*\|', raw):   # 정보상자 파라미터
            continue
        line = clean(raw)
        if not line or len(line) < 8 or '{{' in line or '}}' in line:
            continue
        if 'http' in line:
            continue
        # 문장 단위로 쪼개 연도-문장을 정확히 짝지음
        prev_year = None
        for sent in re.split(r'(?<=[\.\!\?])\s+', line):
            s = sent.strip()
            if len(s) < 8 or len(s) > 160:
                continue
            m0 = YEAR_RE.search(s)
            if m0 and m0.start() > 22:
                # 연도가 문장 뒤쪽에서 한 번 스쳐 지나가는 문장은 사건으로 쓰지 않는다
                if not any(w in s[:40] for w in ('수상', '결혼', '사망', '취임', '데뷔', '입단', '창업', '설립', '당선')):
                    continue
            ys = [int(x) for x in YEAR_RE.findall(s)]
            if not ys:
                if prev_year and any(w in s for w in CARRY):
                    ys = [prev_year]
                else:
                    continue
            else:
                prev_year = ys[0]
            y = ys[0]
            s2 = re.sub(r'^[\*\-\u2022#\)\s]+', '', s)
            text = re.sub(r'^(?:18|19|20)\d\d년?\s*(?:부터는|에서는|으로는|부터|에는|에도|에|의|도|는|을|를|,)?\s*', '', s2)
            text = re.sub(r'^[\*\-\u2022#\)\s]+', '', text).strip(' ,;:·-')
            if len(text) < 6:
                continue
            cat, score = classify(text)
            if cat is None:
                continue
            if len(text) > 78:
                text = text[:76].rstrip(' ,;:·-') + '…'
            if y < birth or (death and y > death) or y > 2026:
                continue
            out.append((y, cat, text, score))
    return out


def main():
    kr = json.load(open(CACHE + '/kr_people.json', encoding='utf-8'))
    res = {}
    stats = collections.Counter()
    for q, p in kr.items():
        art = p.get('art')
        if not art:
            continue
        fn = os.path.join(CACHE, 'ktxt', hashlib.md5(art.encode()).hexdigest()[:16] + '.txt')
        if not os.path.exists(fn):
            continue
        content = open(fn, encoding='utf-8', errors='ignore').read()
        birth = int(p['dob'][:4]) if p.get('dob') else 1900
        death = p.get('death')
        items = parse(content, birth, death)
        seen = set()
        items.sort(key=lambda x: (-x[3], x[0]))
        picked = []
        per_year = collections.Counter()
        for y, cat, text, score in items:
            k = (y, text[:30])
            if k in seen:
                continue
            if per_year[y] >= 2:
                continue
            seen.add(k)
            per_year[y] += 1
            picked.append([y, cat, text, 1 if cat == 6 else 0])
            if len(picked) >= 14:
                break
        picked.sort(key=lambda x: x[0])
        if picked:
            res[q] = picked
            stats[min(len(picked), 10)] += 1
    json.dump(res, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False)
    print('people with text events', len(res), flush=True)
    print(sorted(stats.items()), flush=True)


if __name__ == '__main__':
    main()
