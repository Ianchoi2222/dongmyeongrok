#!/usr/bin/env python3
"""동명록 로컬 렌더 검증 하네스 (Node 없이 quickjs 로 실행).

index.html 과 같은 순서로 terms.js·saju.js·fine.js·app.js 를 올리고,
최소 DOM/fetch 스텁 위에서 실제 run() 파이프라인을 돌려 리포트 HTML 을 검사한다.

사용:
  python3 tools/render_check.py 1975-01-02 M
  python3 tools/render_check.py 1975-01-02 M 23:30     # 출생시각 지정
  python3 tools/render_check.py 1851-06-21 M 08:00
"""
import os
import re
import sys
import json
import glob

import quickjs

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)

STUB = r"""
var __els = {};
function __El(id) {
  this.id = id;
  this.innerHTML = '';
  this.textContent = '';
  this.value = '';
  this.hidden = false;
  this.style = {};
  this.offsetWidth = 1;
  this.classList = { add: function () {}, remove: function () {}, contains: function () { return false; } };
  this.addEventListener = function () {};
  this.appendChild = function () {};
  this.scrollIntoView = function () {};
  this.focus = function () {};
}
var __doc = {
  readyState: 'loading',
  querySelector: function (sel) { if (!__els[sel]) __els[sel] = new __El(sel); return __els[sel]; },
  querySelectorAll: function () { return []; },
  createElement: function () { return new __El('x'); },
  addEventListener: function () {},
  head: { appendChild: function () {} },
  body: new __El('body')
};
var document = __doc;
var window = globalThis;
window.document = __doc;
window.print = function () {};
window.__files = {};
window.fetch = function (url) {
  return new Promise(function (res, rej) {
    var key = String(url).replace(/[?].*$/, '');   // 실제 서버처럼 ?v= 쿼리는 무시
    var body = window.__files[key];
    if (body === undefined) { rej(new Error('HTTP 404 — ' + url)); return; }
    res({ ok: true, status: 200, json: function () { return Promise.resolve(typeof body === 'string' ? JSON.parse(body) : body); } });
  });
};
window.__errors = [];
window.addEventListener = function () {};
"""


def load_shard_file(path):
    with open(path, encoding='utf-8') as f:
        return f.read()


def main():
    args = sys.argv[1:]
    bdate = args[0] if args else '1975-01-02'
    sex = args[1] if len(args) > 1 else 'M'
    hhmm = args[2] if len(args) > 2 else None

    ctx = quickjs.Context()
    ctx.set_time_limit(180)
    ctx.eval(STUB)
    for f in ['terms.js', 'saju.js', 'fine.js']:
        with open(f, encoding='utf-8') as fh:
            ctx.eval(fh.read())

    # 대상 일주 계산용: saju 로 일주 인덱스 먼저 뽑는다 (샤드 파일 선택)
    y, m, d = [int(x) for x in bdate.split('-')]
    h = int(hhmm.split(':')[0]) if hhmm else 12
    mi = int(hhmm.split(':')[1]) if hhmm and ':' in hhmm else 0

    # 앱과 같은 방식으로 샤드 파일을 고른다: SAJU.analyze 결과의 didx
    probe = ctx.eval("(function(){var a=SAJU.analyze({name:'',sex:'%s',y:%d,m:%d,d:%d,h:%d,mi:%d,unknown:%s});"
                     "return JSON.stringify({didx:a.p.didx,didx0:a.p.db});})()"
                     % (sex, y, m, d, h, mi, 'true' if not hhmm else 'false'))
    didx = json.loads(str(probe))['didx']
    shard = 'shards/ilju_%02d.json' % didx
    tshard = 'shards/time/ilju_%02d.json' % didx

    ctx.eval('window.__files["%s"] = %s;' % (shard, load_shard_file(shard)))
    if hhmm and os.path.exists(tshard):
        ctx.eval('window.__files["%s"] = %s;' % (tshard, load_shard_file(tshard)))
    with open('shards/stats.json', encoding='utf-8') as fh:
        ctx.eval('window.__files["shards/stats.json"] = %s;' % fh.read())

    with open('app.js', encoding='utf-8') as fh:
        ctx.eval(fh.read())

    run_js = """
    window.__out = { err: null, html: '' };
    try {
      DONG_DEBUG.run({name: '검증', sex: '%s', y: %d, m: %d, d: %d, h: %d, mi: %d, unknown: %s});
    } catch (e) { window.__out.err = String(e && e.stack ? e.stack : e); }
    """ % (sex, y, m, d, h, mi, 'false' if hhmm else 'true')
    ctx.eval(run_js)
    for _ in range(2000):
        if not ctx.execute_pending_job():
            break

    info = json.loads(str(ctx.eval("JSON.stringify({"
                                   "err: window.__out.err,"
                                   "shard: DONG_DEBUG.shard(),"
                                   "total: DONG_DEBUG.pool().length,"
                                   "st: (function(){var s=DONG_DEBUG.st(); return s?{people:s.people,total:s.total,counts:s.counts,pool:s.pool.key}:null;})()"
                                   "})")))
    html = str(ctx.eval("__els['#report'] ? __els['#report'].innerHTML : ''"))

    print('입력: %s / %s / %s' % (bdate, '남' if sex == 'M' else '여', hhmm or '시각 모름'))
    print('샤드: %s  rows=%s  mode=%s  pool=%s' % (shard, info['shard'].get('rows'), info['shard'].get('mode'), info['total']))
    if info['err']:
        print('!! JS 오류:', info['err'])
    st = info.get('st')
    if st:
        print('통계: 표본 %s명 · 사건 %s건 · pool=%s' % (st['people'], st['total'], st['pool']))
        labels = json.loads(str(ctx.eval('JSON.stringify(FINE.LIST.map(function(x){return x.label}))')))
        pairs = ['%s %d' % (labels[i], c) for i, c in enumerate(st['counts']) if c]
        print('분포:', ' · '.join(pairs))
    print('HTML: %d 자' % len(html))
    with open('tools/cache/last_render.html', 'w', encoding='utf-8') as fh:
        fh.write(html)

    checks = []
    def ck(name, ok, extra=''):
        checks.append((name, bool(ok), extra))

    ck('JS 오류 없음', not info['err'], info['err'] or '')
    ck('샤드 모드', info['shard'].get('mode') == 'shard')
    ck('시기별 세분류 표', '시기별 세분류' in html)
    ck('24개 세분류 칩', html.count('class="fchip') >= 24, 'fchip=%d' % html.count('class="fchip'))
    ck('빚·담보 라벨', '빚·담보' in html)
    ck('별세 라벨', '>별세<' in html or '별세<b>' in html)
    ck('구 분류 제거', ('일·명예 상승' not in html) and ('만남·결혼·이별' not in html))
    ck('구어체 제거', ('짤림' not in html) and ('망함' not in html) and ('중병' not in html))
    o = html.count('<div'); c = html.count('</div>')
    ck('div 태그 균형', o == c, '%d/%d' % (o, c))
    ck('표지 인물 수', ('4,055,263' in html) or ('4055263' in html))
    ck('02 안심 코멘트', '예언이 아니라' in html and '갈림길 사례' in html and '무사히 넘겼거나 위기 뒤에 다시 올라섰습니다' in html)
    ck('리포트 성격 안내', '정해진 운명의 예언이 아니라' in html and '미리 대비하는 도구입니다' in html)
    idx = open('index.html', encoding='utf-8').read()
    ck('캐시 버전 v5.9', ('style.css?v=5.9' in idx) and ('saju.js?v=5.9' in idx) and ('fine.js?v=5.9' in idx) and
       ('app.js?v=5.9' in idx) and
       re.search(r"VER = '5\.9'", open('app.js', encoding='utf-8').read()) is not None)
    ck('진태양시 토글 존재', 'id="solarAdjust"' in idx)

    # ── 진태양시·서머타임 보정 엔진 검증 ──
    engine = json.loads(str(ctx.eval(r"""(function(){
      function gz(a){ return SAJU.STEMS[a.p.ys]+SAJU.BRANCHES[a.p.yb]+' '+SAJU.STEMS[a.p.ms]+SAJU.BRANCHES[a.p.mb]+' '+
        SAJU.STEMS[a.p.ds]+SAJU.BRANCHES[a.p.db]+' '+(a.p.hs===null?'--':SAJU.STEMS[a.p.hs]+SAJU.BRANCHES[a.p.hb]); }
      function one(i){ var a=SAJU.analyze(i); return {gz:gz(a), solar: a.p.solar ? a.p.solar.offsetMin : null,
        hb: a.p.hb, didx: a.p.didx}; }
      return JSON.stringify({
        c1978: one({sex:'F',y:1978,m:5,d:25,h:11,mi:0,unknown:false}),
        c1978off: one({sex:'F',y:1978,m:5,d:25,h:11,mi:0,unknown:false,solarAdjust:false}),
        k2310: one({sex:'M',y:2000,m:3,d:3,h:23,mi:10,unknown:false}),
        k2340: one({sex:'M',y:2000,m:3,d:3,h:23,mi:40,unknown:false}),
        dst88: one({sex:'M',y:1988,m:7,d:1,h:12,mi:0,unknown:false})
      });
    })()""")))
    ck('1978-05-25 11:00 여 → 戊午 丁巳 丁亥 乙巳', engine['c1978']['gz'] == '戊午 丁巳 丁亥 乙巳', engine['c1978']['gz'])
    ck('보정 끄면 기존 丙午 시주 유지', engine['c1978off']['gz'] == '戊午 丁巳 丁亥 丙午', engine['c1978off']['gz'])
    ck('23:10 → 진태양시 22:40 당일 亥', engine['k2310']['hb'] == 11)
    ck('23:40 → 진태양시 23:10 다음날 子', engine['k2340']['hb'] == 0 and engine['k2340']['didx'] != engine['k2310']['didx'])
    ck('1988 서머타임 -90분', engine['dst88']['solar'] == 90, str(engine['dst88']['solar']))
    ck('원국 아래 진태양시 표기', '진태양시' in html)

    ok = True
    for name, res, extra in checks:
        print(('  OK  ' if res else '  FAIL') + ' ' + name + (('  — ' + extra) if extra and not res else ''))
        ok = ok and res
    print('결과:', 'PASS' if ok else 'FAIL')
    return 0 if ok else 1


if __name__ == '__main__':
    sys.exit(main())
