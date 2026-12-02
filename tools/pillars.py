# -*- coding: utf-8 -*-
"""terms.js의 절기 테이블을 읽어 saju.js와 동일한 년주·월주·일주 인덱스를 계산.
(시각 미상 = 정오 기준. 검증: 2026-12-02 → 丙午년 己亥월 庚戌일)
"""
import re, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TERMS = {}


def _load():
    if TERMS:
        return TERMS
    s = open(os.path.join(ROOT, 'terms.js'), encoding='utf-8').read()
    body = s[s.index('window.DONG_TERMS'):]
    for seg in body.split(';'):
        i = seg.find(':')
        if i < 0:
            continue
        ytxt = seg[i - 4:i]
        if not ytxt.isdigit():
            continue
        y = int(ytxt)
        row = seg[i + 1:i + 1 + 96]
        if len(row) < 96:
            continue
        TERMS[y] = [int(row[k * 4:k * 4 + 4], 36) for k in range(24)]
    return TERMS


def term_minutes(y, k):
    t = _load()
    row = t.get(y)
    return None if row is None else row[k]


def jdn(y, m, d):
    a = (14 - m) // 12
    y2 = y + 4800 - a
    m2 = m + 12 * a - 3
    return d + (153 * m2 + 2) // 5 + 365 * y2 + y2 // 4 - y2 // 100 + y2 // 400 - 32045


def pillars(y, m, d, h=12, mi=0):
    """년주·월주·일주 인덱스 (KST 벽시계, 절입시 기준)."""
    import datetime
    t = (datetime.datetime(y, m, d, h, mi) - datetime.datetime(y, 1, 1)).total_seconds() / 60.0
    t = datetime.datetime(y, m, d, h, mi)
    base = {yy: datetime.datetime(yy, 1, 1) for yy in (y - 1, y, y + 1)}
    lastK, lastY, lastT = None, None, None
    for yy in (y - 1, y, y + 1):
        for k in range(0, 24, 2):
            mm = term_minutes(yy, k)
            if mm is None:
                continue
            tk = base[yy] + datetime.timedelta(minutes=mm)
            if tk <= t and (lastT is None or tk > lastT):
                lastK, lastY, lastT = k, yy, tk
    ip = term_minutes(y, 2)
    ipchun = base[y] + datetime.timedelta(minutes=ip) if ip is not None else None
    yr = y if (ipchun is not None and t >= ipchun) else y - 1
    yidx = ((yr - 4) % 60 + 60) % 60
    mb = 0 if lastK is None else (lastK // 2 + 1) % 12
    mstem = ((yidx % 10) % 5 * 2 + 2 + ((mb - 2 + 12) % 12)) % 10
    didx = ((jdn(y, m, d) + 49) % 60 + 60) % 60
    return {'yidx': yidx, 'mb': mb, 'ms': mstem, 'didx': didx, 'ys': yidx % 10, 'yb': yidx % 12,
            'ds': didx % 10, 'db': didx % 12}


if __name__ == '__main__':
    STEMS = '甲乙丙丁戊己庚辛壬癸'
    BR = '子丑寅卯辰巳午未申酉戌亥'
    p = pillars(2026, 12, 2)
    print('2026-12-02', STEMS[p['ys']] + BR[p['yb']], '년', STEMS[p['ms']] + BR[p['mb']], '월',
          STEMS[p['ds']] + BR[p['db']], '일')
    p2 = pillars(1975, 1, 2)
    print('1975-01-02', STEMS[p2['ys']] + BR[p2['yb']], '년', STEMS[p2['ms']] + BR[p2['mb']], '월',
          STEMS[p2['ds']] + BR[p2['db']], '일')
