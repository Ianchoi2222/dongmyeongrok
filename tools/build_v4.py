# -*- coding: utf-8 -*-
"""동명록 v4 데이터 빌드 — 한국인 전수 + 해외 유명인 + 기존 1,450명.
· 사건은 Wikidata 공개 기록(날짜 확인분)과 한국어 위키백과 본문 문장만 사용한다.
· 산출: data.js(사건 보유 인물), data-pool.js(생년월일·성별만 확인된 대조군)
"""
import json, os, re, sys, collections
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build_data import build_events, OCC_FIELD, ko_label, josa
from pillars import pillars

ROOT = '/workspace/projects/dongmyeongrok'
CACHE = ROOT + '/tools/cache'

OCC_KEY = [
    (0, ['정치', '국회의원', '대통령', '장관', '시장', '주지사', '외교', '공무원', '의원', '총리']),
    (1, ['기업', '경영', '사업', '창업', '투자가', '은행', '재벌', '회장', '대표']),
    (3, ['가수', '음악', '작곡', '작사', '래퍼', '아이돌', '피아니스트', '기타리스트', '드러머', '지휘자', '성악']),
    (4, ['배우', '연기', '영화', '감독', '방송', '텔레비전', '코미디', '희극', '성우', '모델', '예능', '애니메이터']),
    (5, ['작가', '소설', '시인', '언론인', '기자', '평론', '번역', '작사가', '만화']),
    (6, ['선수', '축구', '야구', '농구', '배구', '골프', '테니스', '수영', '육상', '복싱', '격투', '레슬링',
         '양궁', '펜싱', '스키', '스케이트', '체조', '배드민턴', '탁구', '핸드볼', '사격', '역도', '유도',
         '태권도', '감독', '코치', '심판', '쇼트트랙', '스피드']),
    (7, ['화가', '조각', '무용', '사진', '건축', '디자이너', '공예', '예술']),
    (1, ['과학자', '물리', '화학', '생물', '수학', '의사', '공학', '연구', '교수', '천문', '경제학', '철학']),
    (9, ['성직', '목사', '신부', '승려', '주교', '추기경', '선교']),
    (11, ['변호사', '판사', '검사', '군인', '장군', '장관', '해군', '육군', '공군']),
]


def field_from_labels(occs, rec_labels):
    cnt = collections.Counter()
    for o in occs or []:
        if o in OCC_FIELD:
            cnt[OCC_FIELD[o]] += 1
    if cnt:
        return cnt.most_common(1)[0][0]
    text = ' '.join(rec_labels or [])
    for f, words in OCC_KEY:
        for w in words:
            if w in text:
                return f
    return 10


def trim_events(ev, cap=12):
    ev = [[e[0], e[1], (e[2][:60] + '…' if len(e[2]) > 60 else e[2]), e[3]] for e in ev]
    ev = [e for e in ev if not re.match(r'^Q\d+', e[2])]
    if len(ev) <= cap:
        return ev
    crisis = [e for e in ev if e[3]]
    rest = [e for e in ev if not e[3]]
    keep = crisis[:4]
    slots = cap - len(keep)
    if slots <= 0:
        return sorted(keep, key=lambda x: x[0])[:cap]
    step = max(1, len(rest) / slots)
    picked = [rest[int(i * step)] for i in range(slots) if int(i * step) < len(rest)]
    out = keep + picked
    seen = set()
    res = []
    for e in sorted(out, key=lambda x: x[0]):
        k = (e[0], e[2])
        if k in seen:
            continue
        seen.add(k)
        res.append(e)
    return res


def norm_rec(rec):
    """kr_extract 산출(문자열 날짜)을 build_events가 쓰는 정수 연도 구조로 변환."""
    out = {'p': {}, 'img': rec.get('img'), 'death': rec.get('death'), 'cause': rec.get('cause', []),
           'label': rec.get('label')}
    for prop, arr in rec.get('p', {}).items():
        na = []
        for it in arr:
            n = {'v': it['v']}
            for fld in ('start', 'end', 'point'):
                y = it.get(fld + 'Year')
                if y:
                    n[fld] = int(y)
            if it.get('endCause'):
                n['endCause'] = it['endCause']
            na.append(n)
        out['p'][prop] = na
    return out


def main():
    labels = json.load(open(CACHE + '/labels.json', encoding='utf-8'))
    kr = json.load(open(CACHE + '/kr_people.json', encoding='utf-8'))
    rk = json.load(open(CACHE + '/rec_kr.json', encoding='utf-8'))
    kt = json.load(open(CACHE + '/ktext_events.json', encoding='utf-8'))
    wm = json.load(open(CACHE + '/world_meta.json', encoding='utf-8'))
    rw = json.load(open(CACHE + '/rec_world.json', encoding='utf-8'))
    wp = {q: {'title': t} for q, t in json.load(open(CACHE + '/kowiki_birth.json', encoding='utf-8')).items()}

    # 기존 1,450명 (검증된 v3 데이터)
    s = open(ROOT + '/tools/base_v3.js', encoding='utf-8').read()
    base = json.loads(s[s.index('window.DONG_PEOPLE=') + len('window.DONG_PEOPLE='):].rstrip().rstrip(';'))
    base_by_q = {p[3]: p for p in base}
    print('base', len(base), flush=True)

    people = []
    seen_q = set()
    # ① 기존 인물 유지
    for p in base:
        p[5] = [e for e in p[5] if not re.match(r'^Q\d', e[2])]
        people.append({'n': p[0], 's': p[1], 'b': p[2], 'q': p[3], 'f': p[4], 'e': p[5],
                       'img': p[6], 'time': p[7], 'kr': p[11] if len(p) > 11 else 0})
        seen_q.add(p[3])

    # ② 한국인
    kr_full = 0
    for q, meta in kr.items():
        if q in seen_q:
            continue
        dob = meta.get('dob')
        if not dob:
            continue
        by = int(dob[:4])
        if by < 1880 or by > 2010:
            continue
        rec = norm_rec(rk.get(q) or {'p': {}})
        ev = build_events(rec, labels, by, rec.get('death') or meta.get('death'))
        tx = kt.get(q) or []
        seen = set((e[0], e[2][:18]) for e in ev)
        for e in tx:
            k = (e[0], e[2][:18])
            if k in seen:
                continue
            seen.add(k)
            ev.append(e)
        ev.sort(key=lambda x: x[0])
        if len(ev) < 4:
            continue
        ev = trim_events(ev, 8)
        occ_labels = [meta.get('occLabel', {}).get(o, '') for o in meta.get('occ', [])]
        f = field_from_labels(meta.get('occ'), occ_labels)
        people.append({'n': meta.get('label') or q, 's': meta.get('sex') or rec.get('sex') or '',
                       'b': dob, 'q': q, 'f': f, 'e': ev,
                       'img': rec.get('img') or meta.get('img'), 'time': None, 'kr': 1})
        seen_q.add(q)
        kr_full += 1
    print('after korean', len(people), 'korean_full', kr_full, flush=True)

    # ③ 해외(한국어 위키백과 등재) — 사건 3건 이상
    w_full = 0
    for q, meta in wm.items():
        if q in seen_q:
            continue
        if meta.get('prec', 0) < 11 or not meta.get('dob'):
            continue
        if meta.get('sl', 0) < 10:
            continue
        rec = rw.get(q)
        if not rec:
            continue
        rec = norm_rec(rec)
        by = int(meta['dob'][:4])
        if by < 1880 or by > 2010:
            continue
        ev = build_events(rec, labels, by, meta.get('death'))
        if len(ev) < 6:
            continue
        ev = trim_events(ev, 7)
        f = field_from_labels(rec.get('occ') or meta.get('occ'), [])
        people.append({'n': wp.get(q, {}).get('title') or rec.get('label') or q,
                       's': meta.get('sex') or '', 'b': meta['dob'], 'q': q, 'f': f, 'e': ev,
                       'img': meta.get('img') or rec.get('img'), 'time': None})
        seen_q.add(q)
        w_full += 1
    print('total people', len(people), 'world_full', w_full, flush=True)

    # ── 출생시각(OGDB) 유지: 기존 인물의 time 값은 이미 들어 있음
    # ── 사주 인덱스 미리 계산
    ang = {}
    for p in people:
        y, m, d = (int(x) for x in p['b'].split('-'))
        k = (y, m, d)
        if k not in ang:
            ang[k] = pillars(y, m, d)
        p['pl'] = ang[k]

    arr = []
    for p in people:
        pl = p['pl']
        arr.append([p['n'], p['s'], p['b'], p['q'], p['f'], p['e'], p['img'] or None, p['time'],
                    pl['yidx'], pl['mb'], pl['didx'], p.get('kr') or 0])
    body = json.dumps(arr, ensure_ascii=False, separators=(',', ':'))
    head = ('/* 동명록 실존 인물 데이터셋 (v4)\n'
            ' * 출처: Wikidata 공개 기록(CC0) + 한국어 위키백과 문서 서술 + OGDB(opengauquelin.org, CC BY-SA)\n'
            ' * 인물 ' + str(len(arr)) + '명 / 사건 ' + str(sum(len(p[5]) for p in arr)) + '건\n'
            ' * [이름, 성별, 생년월일, QID, 직업군, [[연도, 분류, 설명, 위기여부]...], 사진, 출생시각,\n'
            ' *  년주index(yidx), 월지(mb), 일주index(didx)]\n'
            ' */\n')
    open(ROOT + '/data.js', 'w', encoding='utf-8').write(head + 'window.DONG_PEOPLE=' + body + ';\n')
    print('data.js bytes', len(body), flush=True)

    # ── 대조군(생년월일·성별만 확인) : 이름|성별|생년월일|분야|yidx|mb|didx
    pool = []
    for q, meta in kr.items():
        if q in seen_q or not meta.get('dob'):
            continue
        by = int(meta['dob'][:4])
        if by < 1880 or by > 2010:
            continue
        y, m, d = (int(x) for x in meta['dob'].split('-'))
        k = (y, m, d)
        if k not in ang:
            ang[k] = pillars(y, m, d)
        pl = ang[k]
        occ_labels = [meta.get('occLabel', {}).get(o, '') for o in meta.get('occ', [])]
        f = field_from_labels(meta.get('occ'), occ_labels)
        pool.append('%s|%s|%s|%d|%d|%d|%d' % (meta.get('label') or q, meta.get('sex') or '', meta['dob'],
                                              f + 100, pl['yidx'], pl['mb'], pl['didx']))
    n_kr_pool = len(pool)
    for q, meta in wm.items():
        if q in seen_q or meta.get('prec', 0) < 11 or not meta.get('dob'):
            continue
        if meta.get('sl', 0) < 30:
            continue
        by = int(meta['dob'][:4])
        if by < 1880 or by > 2010:
            continue
        y, m, d = (int(x) for x in meta['dob'].split('-'))
        k = (y, m, d)
        if k not in ang:
            ang[k] = pillars(y, m, d)
        pl = ang[k]
        f = field_from_labels(meta.get('occ'), [])
        pool.append('%s|%s|%s|%d|%d|%d|%d' % (wp.get(q, {}).get('title') or q, meta.get('sex') or '',
                                              meta['dob'], f, pl['yidx'], pl['mb'], pl['didx']))
    pool_body = '\n'.join(pool)
    ph = ('/* 동명록 대조군 (v4) — 생년월일·성별이 공개 확인된 인물. 사건 기록은 별도(data.js).\n'
          ' * 형식: 이름|성별|생년월일|분야|년주|월지|일주  (줄바꿈 구분)\n'
          ' * ' + str(len(pool)) + '명 · Wikidata CC0 / 한국어 위키백과 등재 인물\n */\n')
    open(ROOT + '/data-pool.js', 'w', encoding='utf-8').write(ph + 'window.DONG_POOL=`' + pool_body + '`;\n')
    print('pool', len(pool), 'korean', n_kr_pool, 'bytes', len(pool_body), flush=True)

    # 통계
    b = collections.Counter(p[2][:4] for p in arr if p[2].startswith('1975'))
    print('events total', sum(len(p[5]) for p in arr), flush=True)
    print('field dist', collections.Counter(p[4] for p in arr), flush=True)
    print('by birth decade', sorted(collections.Counter(p[2][:3] + '0' for p in arr).items()), flush=True)
    # 1975-01-02 검증
    hit = [p for p in arr if p[2] == '1975-01-02']
    print('1975-01-02:', [(p[0], p[1], len(p[5])) for p in hit], flush=True)
    ph2 = [x for x in pool if x.split('|')[2] == '1975-01-02']
    print('pool 1975-01-02:', ph2, flush=True)


if __name__ == '__main__':
    main()
