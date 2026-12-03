# -*- coding: utf-8 -*-
"""추출된 보강 사건 정밀 필터 — 오탐(작품명·타인·비유) 줄이기.

원문은 문서 문장 그대로이므로 '없는 사실'은 없지만, 주어가 다른 문장이나
제목·비유 표현은 사건으로 쓰지 않는다.
"""
import json, re, collections

ROOT = '/workspace/projects/dongmyeongrok'
CACHE = ROOT + '/tools/cache'

MAXLEN = 92

TITLE_TAIL = re.compile(r'\(\s*\d{4}\s*년\s*\)\s*$')
QUOTE = re.compile(r'["“”]')


def keep(e):
    y, legacy, txt, sev, code = e
    if len(txt) > MAXLEN:
        return False
    if TITLE_TAIL.search(txt):
        return False
    if QUOTE.search(txt):
        return False
    if re.search(r'\{\{|\}\}|\||인용', txt):
        return False
    if code == 2:
        return bool(re.search(r'(폭락|손실|실패)[^.]{0,30}(입었|잃었|줄었|줄어|매각|팔아|파산|자살|물렸|깡통)|주식\s?투자\s?실패', txt)) and \
            not re.search(r'(타구|지지율|체력|기세|인기)', txt)
    if code == 3:
        return not re.search(r'(거의|마치|비유)[^.]{0,8}파산|파산\s?직전|파산\s?위기', txt)
    if code == 14:
        return bool(re.search(r'(폐업|휴업|영업\s?정지|영업\s?중단)[^.]{0,10}(했|하|을|한|된|되었|하였|한다|했다)', txt))
    if code == 12:
        # 은퇴 선수·은퇴한 감독 같은 소개문 제외
        return not re.search(r'은퇴한\s?(선수|감독|정치인|배우|가수|공무원|기자)이다', txt)
    return True


def main():
    d = json.load(open(CACHE + '/aug_events.json', encoding='utf-8'))
    out = {}
    dropped = collections.Counter()
    for q, evs in d.items():
        k = []
        for e in evs:
            if keep(e):
                k.append(e)
            else:
                dropped[e[4]] += 1
        if k:
            out[q] = k
    json.dump(out, open(CACHE + '/aug_events_filtered.json', 'w', encoding='utf-8'), ensure_ascii=False)
    by = collections.Counter(e[4] for v in out.values() for e in v)
    print('people', len(out), 'events', sum(len(v) for v in out.values()), 'dropped', dict(dropped))
    print('by code', dict(sorted(by.items())))


if __name__ == '__main__':
    main()
