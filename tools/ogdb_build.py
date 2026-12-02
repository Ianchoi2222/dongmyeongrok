# -*- coding: utf-8 -*-
"""OGDB(Open Gauquelin Database) 탄생시각 코호트 빌더.
   - ogdb-time.csv(1900년 이후) → 사주 4기둥 사전 계산 → data-ogdb.js
   - 기존 위키데이터 인물과 생년월일·성씨로 매칭해 출생시각을 붙인다.
"""
import csv, io, json, re, zipfile, datetime, collections, os

ROOT = '/workspace/projects/dongmyeongrok'
OG = ROOT + '/tools/cache/ogdb'

STEMS = list('甲乙丙丁戊己庚辛壬癸')
BRANCHES = list('子丑寅卯辰巳午未申酉戌亥')

def load_terms():
    s = open(ROOT + '/terms.js', encoding='utf-8').read()
    m = re.search(r"window\.DONG_TERMS\s*=\s*'([^']*)'", s) or re.search(r'window\.DONG_TERMS\s*=\s*"([^"]*)"', s)
    raw = m.group(1)
    terms = {}
    for seg in raw.split(';'):
        i = seg.find(':')
        if i < 0: continue
        terms[int(seg[:i])] = seg[i+1:]
    return terms

TERMS = load_terms()

def term_min(year, k):
    row = TERMS.get(year)
    if not row: return None
    try:
        return int(row[k*4:(k+1)*4], 36)
    except Exception:
        return None

def term_dt(year, k):
    m = term_min(year, k)
    if m is None: return None
    return datetime.datetime(year, 1, 1) + datetime.timedelta(minutes=m)

def jdn(y, m, d):
    a = (14 - m) // 12
    y2 = y + 4800 - a
    m2 = m + 12 * a - 3
    return d + (153 * m2 + 2) // 5 + 365 * y2 + y2 // 4 - y2 // 100 + y2 // 400 - 32045

def pillars(y, mo, d, h, mi):
    t = datetime.datetime(y, mo, d, h, mi)
    lastK, lastY = None, None
    for yy in (y - 1, y, y + 1):
        for k in range(0, 24, 2):
            tk = term_dt(yy, k)
            if tk is not None and tk <= t:
                if lastK is None or tk > term_dt(lastY, lastK):
                    lastK, lastY = k, yy
    ip = term_dt(y, 2)
    yr = y if (ip is not None and t >= ip) else y - 1
    yidx = (yr - 4) % 60
    mb = 0 if lastK is None else ((lastK // 2) + 1) % 12
    mstem = ((yidx % 10) % 5 * 2 + 2 + ((mb - 2) % 12)) % 10
    dy, dm, dd = y, mo, d
    if h >= 23:
        nx = datetime.date(y, mo, d) + datetime.timedelta(days=1)
        dy, dm, dd = nx.year, nx.month, nx.day
    didx = ((jdn(dy, dm, dd) + 49) % 60 + 60) % 60
    hb = ((h + 1) % 24) // 2
    hstem = ((didx % 10) % 5 * 2 + hb) % 10
    return dict(ys=yidx % 10, yb=yidx % 12, ms=mstem, mb=mb, ds=didx % 10, db=didx % 12,
                hs=hstem, hb=hb, didx=didx)

OCC = {
 'military-personnel': ('군인', 11), 'physician': ('의사', 1), 'politician': ('정치인', 0),
 'painter': ('화가', 7), 'actor': ('배우', 4), 'scientist': ('과학자', 1), 'writer': ('작가', 5),
 'journalist': ('언론인', 5), 'musician': ('음악가', 3), 'catholic-priest': ('신부', 9),
 'executive': ('기업인', 2), 'football-player': ('축구 선수', 6), 'singer': ('가수', 3),
 'composer': ('작곡가', 3), 'architect': ('건축가', 7), 'lawyer': ('변호사', 11),
 'engineer': ('기술자', 1), 'professor': ('교수', 1), 'philosopher': ('철학자', 1),
 'historian': ('역사가', 1), 'poet': ('시인', 5), 'sculptor': ('조각가', 7), 'dancer': ('무용가', 7),
 'photographer': ('사진가', 7), 'pilot': ('조종사', 10), 'explorer': ('탐험가', 10),
 'industrialist': ('기업인', 2), 'economist': ('경제학자', 1), 'mathematician': ('수학자', 1),
 'astronomer': ('천문학자', 1), 'chemist': ('화학자', 1), 'physicist': ('물리학자', 1),
 'biologist': ('생물학자', 1), 'surgeon': ('외과의사', 1), 'pharmacist': ('약사', 1),
 'teacher': ('교사', 0), 'priest': ('사제', 9), 'pastor': ('목사', 9), 'rabbi': ('랍비', 9),
 'bishop': ('주교', 9), 'general': ('장군', 11), 'admiral': ('제독', 11), 'diplomat': ('외교관', 0),
 'magistrate': ('판사', 11), 'notary': ('공증인', 11), 'publisher': ('출판인', 5),
 'editor': ('편집자', 5), 'printer': ('인쇄인', 5), 'bookseller': ('서점인', 5),
 'merchant': ('상인', 2), 'banker': ('은행가', 2), 'businessman': ('사업가', 2),
 'athlete': ('운동선수', 6), 'cyclist': ('사이클 선수', 6), 'racing-driver': ('자동차 경주 선수', 6),
 'tennis-player': ('테니스 선수', 6), 'boxer': ('복서', 6), 'wrestler': ('레슬러', 6),
 'swimmer': ('수영 선수', 6), 'jockey': ('기수', 6), 'rugby-player': ('럭비 선수', 6),
 'ice-hockey-player': ('아이스하키 선수', 6), 'basketball-player': ('농구 선수', 6),
 'baseball-player': ('야구 선수', 6), 'volleyball-player': ('배구 선수', 6), 'skier': ('스키 선수', 6),
 'fencer': ('펜싱 선수', 6), 'gymnast': ('체조 선수', 6), 'rower': ('조정 선수', 6),
 'dramatist': ('극작가', 5), 'essayist': ('수필가', 5), 'critic': ('평론가', 5),
 'art-critic': ('미술평론가', 5), 'musicologist': ('음악학자', 3), 'conducter': ('지휘자', 3),
 'conductor': ('지휘자', 3), 'opera-singer': ('오페라 가수', 3), 'pianist': ('피아니스트', 3),
 'violinist': ('바이올리니스트', 3), 'cellist': ('첼리스트', 3), 'organist': ('오르가니스트', 3),
 'ballet-dancer': ('발레리나', 7), 'stage-actor': ('연극 배우', 4), 'film-director': ('영화 감독', 4),
 'screenwriter': ('각본가', 4), 'producer': ('프로듀서', 4), 'tv-presenter': ('방송 진행자', 4),
 'comedian': ('희극인', 4), 'boxing': ('복서', 6), 'chess-player': ('체스 선수', 6),
}
COUNTRY = {'FR': '프랑스', 'IT': '이탈리아', 'DE': '독일', 'BE': '벨기에', 'US': '미국', 'NL': '네덜란드',
           'GB': '영국', 'CH': '스위스', 'AT': '오스트리아', 'DZ': '알제리', 'ES': '스페인', 'PL': '폴란드',
           'RU': '러시아', 'SE': '스웨덴', 'NO': '노르웨이', 'DK': '덴마크', 'FI': '핀란드', 'PT': '포르투갈',
           'GR': '그리스', 'TR': '터키', 'HU': '헝가리', 'CZ': '체코', 'IE': '아일랜드', 'CA': '캐나다',
           'AU': '호주', 'LU': '룩셈부르크', 'RO': '루마니아', 'BR': '브라질', 'AR': '아르헨티나', 'JP': '일본',
           'CN': '중국', 'KR': '대한민국', 'IN': '인도', 'ZA': '남아프리카공화국', 'EG': '이집트'}

def norm(s):
    return re.sub(r'[^a-z]', '', (s or '').lower())

def main():
    z = zipfile.ZipFile(OG + '/ogdb-time.csv.zip')
    rows = list(csv.DictReader(io.StringIO(z.read('ogdb-time.csv').decode('utf-8', 'replace')), delimiter=';'))
    out = []
    for r in rows:
        d = (r.get('DATE') or '').strip()
        m = re.match(r'^(\d{4})-(\d{2})-(\d{2})(?:\s+(\d{1,2}):(\d{2}))?$', d)
        if not m: continue
        y, mo, dd = int(m.group(1)), int(m.group(2)), int(m.group(3))
        if y < 1900: continue
        hh = int(m.group(4)) if m.group(4) else None
        mi = int(m.group(5)) if m.group(5) else 0
        if not (1 <= mo <= 12 and 1 <= dd <= 31): continue
        if hh is not None and hh >= 24: hh, mi = 23, 59
        try:
            datetime.datetime(y, mo, dd, hh if hh is not None else 12, mi)
        except ValueError:
            continue
        fam = (r.get('FNAME') or '').strip()
        giv = (r.get('GNAME') or '').strip()
        name = ((giv + ' ' + fam).strip() or r.get('OGID', '')).title() if (giv or fam) else r.get('OGID', '')
        occ_slug = (r.get('OCCU') or '').strip()
        occ, fld = OCC.get(occ_slug, (occ_slug.replace('-', ' '), 10))
        cy = (r.get('CY') or '').strip()
        p = pillars(y, mo, dd, hh if hh is not None else 12, mi)
        out.append([name, '%04d-%02d-%02d' % (y, mo, dd), ('%02d:%02d' % (hh, mi)) if hh is not None else '',
                    occ, COUNTRY.get(cy, cy), fld, p['ys'], p['yb'], p['ms'], p['mb'], p['didx'],
                    p['hs'] if hh is not None else -1, p['hb'] if hh is not None else -1])
    print('ogdb rows kept', len(out), 'with time', sum(1 for x in out if x[2]))
    json.dump(out, open(ROOT + '/tools/cache/ogdb_rows.json', 'w', encoding='utf-8'), ensure_ascii=False)

    # 기존 위키데이터 인물과 매칭 → 출생시각 부여
    people = json.load(open(ROOT + '/tools/people_v2.json', encoding='utf-8'))
    bydate = collections.defaultdict(list)
    for x in out:
        if x[2]: bydate[x[1]].append(x)
    matched = {}
    for p in people:
        cand = bydate.get(p['b'], [])
        if not cand: continue
        if re.search(r'[가-힣]', p['n']): continue
        fam = norm(p['n'].split()[-1])
        for c in cand:
            cfam = norm(c[0].split(' ')[-1])
            if fam and cfam and (fam == cfam or fam in cfam or cfam in fam):
                matched[p['q']] = c[2]
                break
    print('wikidata people with OGDB time', len(matched))
    json.dump(matched, open(ROOT + '/tools/cache/ogdb_match.json', 'w'), ensure_ascii=False)

if __name__ == '__main__':
    main()
