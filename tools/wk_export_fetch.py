# -*- coding: utf-8 -*-
"""한국어 위키백과 문서 wikitext 대량 수집 — Special:Export 묶음 요청.

action=api 는 요청당 문서 50개 + IP 요청 제한이 빡빡해서, Export 한 번에 수백 문서를
받아 XML 로 나눠 저장한다. 캐시: tools/cache/ktxt/{md5(제목)}.txt (기존과 동일)

사용:
  python3 tools/wk_export_fetch.py 240        # 240초 예산
  python3 tools/wk_export_fetch.py 240 kr     # kr_people 제목만
"""
import json, os, sys, time, hashlib, urllib.parse, urllib.request, urllib.error
import xml.etree.ElementTree as ET

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
CACHE = 'tools/cache'
OUTDIR = CACHE + '/ktxt'
MISSING = CACHE + '/ktxt_missing.txt'
UA = 'DongmyeongrokData/1.0 (educational statistics project; ko.wikipedia public content)'
NS = '{http://www.mediawiki.org/xml/export-0.11/}'


def norm(t):
    return str(t).replace('_', ' ').strip()


def key(t):
    return hashlib.md5(norm(t).encode()).hexdigest()[:16]


def titles_birth():
    kw = json.load(open(CACHE + '/kowiki_birth.json', encoding='utf-8'))
    out = []
    for q, t in kw.items():
        if isinstance(t, dict):
            t = t.get('title')
        if t:
            out.append(norm(t))
    return out


def titles_kr():
    kr = json.load(open(CACHE + '/kr_people.json', encoding='utf-8'))
    return [norm(p['art']) for p in kr.values() if p.get('art')]


def main():
    budget = int(sys.argv[1]) if len(sys.argv) > 1 else 240
    which = sys.argv[2] if len(sys.argv) > 2 else 'both'
    B = int(sys.argv[3]) if len(sys.argv) > 3 else 400
    os.makedirs(OUTDIR, exist_ok=True)
    miss = set()
    if os.path.exists(MISSING):
        with open(MISSING, encoding='utf-8') as f:
            miss = set(x.strip() for x in f if x.strip())
    cached = set()
    titles = []
    if which in ('kr', 'both'):
        titles += titles_kr()
    if which in ('birth', 'both'):
        titles += titles_birth()
    seen = set()
    todo = []
    for t in titles:
        if t in seen:
            continue
        seen.add(t)
        if t in miss:
            continue
        if os.path.exists(os.path.join(OUTDIR, key(t) + '.txt')):
            continue
        todo.append(t)
    print('todo', len(todo), flush=True)
    t0 = time.time()
    done = 0
    newmiss = []
    i = 0
    while i < len(todo):
        if time.time() - t0 > budget:
            break
        chunk = todo[i:i + B]
        i += B
        data = urllib.parse.urlencode({'pages': '\n'.join(chunk), 'curonly': '1'}, doseq=True).encode()
        req = urllib.request.Request('https://ko.wikipedia.org/wiki/Special:Export', data=data,
                                     headers={'User-Agent': UA,
                                              'Content-Type': 'application/x-www-form-urlencoded'})
        body = None
        for a in range(6):
            try:
                with urllib.request.urlopen(req, timeout=180) as r:
                    body = r.read()
                break
            except urllib.error.HTTPError as e:
                ra = e.headers.get('Retry-After')
                wait = float(ra) if ra else 10 * (a + 1)
                print('429 wait', wait, 'at', i, flush=True)
                time.sleep(wait)
            except Exception as e:
                print('err', e, flush=True)
                time.sleep(5 * (a + 1))
        if body is None:
            print('skip chunk at', i, flush=True)
            continue
        try:
            root = ET.fromstring(body)
        except Exception as e:
            print('xml err', e, flush=True)
            continue
        got = 0
        for pg in root.iter(NS + 'page'):
            t = pg.findtext(NS + 'title')
            rev = pg.find(NS + 'revision')
            if not t or rev is None:
                if t:
                    newmiss.append(t)
                continue
            tx = rev.find(NS + 'text')
            if tx is None or tx.text is None:
                newmiss.append(t)
                continue
            with open(os.path.join(OUTDIR, key(t) + '.txt'), 'w', encoding='utf-8') as f:
                f.write(tx.text)
            got += 1
        done += got
        if len(chunk) - got > 0:
            got_titles = set()
            for pg in root.iter(NS + 'page'):
                tt = pg.findtext(NS + 'title')
                if tt:
                    got_titles.add(tt)
            for t in chunk:
                if t not in got_titles:
                    newmiss.append(t)
        print('…', done, '/', min(i, len(todo)), 'sec', round(time.time() - t0, 1), flush=True)
        time.sleep(0.5)
    if newmiss:
        with open(MISSING, 'a', encoding='utf-8') as f:
            for t in newmiss:
                f.write(t + '\n')
    print('saved', done, 'missing', len(newmiss), 'sec', round(time.time() - t0, 1), flush=True)


if __name__ == '__main__':
    main()
