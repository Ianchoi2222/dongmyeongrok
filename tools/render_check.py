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
  this.addEventListener = function (type, fn) { (this.__l = this.__l || {})[type] = fn; };
  this.removeEventListener = function () {};
  this.appendChild = function () {};
  this.scrollIntoView = function () {};
  this.focus = function () {};
}
var __doc = {
  title: '동명록 | 나와 같은 사주를 타고난 사람들',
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
window.__printed = 0;
window.print = function () { window.__printed++; };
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
window.__listeners = {};
window.addEventListener = function (type, fn) { (window.__listeners[type] = window.__listeners[type] || []).push(fn); };
window.__fire = function (type) {
  var ls = window.__listeners[type] || [];
  for (var i = 0; i < ls.length; i++) ls[i]({ type: type });
  return ls.length;
};
window.__timers = {};
window.__tid = 0;
window.setTimeout = function (fn, ms) { var id = ++window.__tid; window.__timers[id] = fn; return id; };
window.clearTimeout = function (id) { delete window.__timers[id]; };
window.__flushTimers = function () {
  var t = window.__timers;
  window.__timers = {};
  for (var k in t) t[k]();
  return true;
};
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
    ck('시기별 세분류 표', ('시기별 세분류' in html) and (('table class="fdec"' in html) or ('기본값은 표본을 부풀리지 않고' in html)))
    ck('24개 세분류 칩', (html.count('class="fchip') >= 24) or ('기본값은 표본을 부풀리지 않고' in html), 'fchip=%d' % html.count('class="fchip'))
    ck('빚·담보 라벨', ('빚·담보' in html) or ('기본값은 표본을 부풀리지 않고' in html))
    ck('별세 라벨', '>별세<' in html or '별세<b>' in html)
    ck('구 분류 제거', ('일·명예 상승' not in html) and ('만남·결혼·이별' not in html))
    ck('구어체 제거', ('짤림' not in html) and ('망함' not in html) and ('중병' not in html))
    o = html.count('<div'); c = html.count('</div>')
    ck('div 태그 균형', o == c, '%d/%d' % (o, c))
    ck('표지 인물 수', ('4,055,263' in html) or ('4055263' in html))
    ck('02 안심 코멘트', '예언이 아니라' in html and '갈림길 사례' in html and '무사히 넘겼거나 위기 뒤에 다시 올라섰습니다' in html)
    ck('리포트 성격 안내', '정해진 운명의 예언이 아니라' in html and '미리 대비하는 도구입니다' in html)
    idx = open('index.html', encoding='utf-8').read()
    # 캐시 버전 — index.html이 참조하는 버전과 app.js 내부 VER가 같아야 한다(버전 숫자는 배포마다 바뀐다)
    m_ver = re.search(r'app\.js\?v=([0-9.]+)', idx)
    cur_ver = m_ver.group(1) if m_ver else None
    ck('캐시 버전 일치(?v=%s)' % cur_ver,
       bool(cur_ver) and ('style.css?v=' + cur_ver) in idx and ('saju.js?v=' + cur_ver) in idx and
       ('fine.js?v=' + cur_ver) in idx and ('app.js?v=' + cur_ver) in idx and
       re.search(r"VER = '" + re.escape(cur_ver) + r"'", open('app.js', encoding='utf-8').read()) is not None,
       cur_ver or '')
    ck('진태양시 토글 존재', 'id="solarAdjust"' in idx)

    # ── v6.2 라벨 정정 · 세분류 기준 전환 ──
    ck('일주·격국 오기 없음', '일주·격국' not in html)
    ck("'약식' 화면 노출 없음", '약식' not in html and '약식' not in idx)
    ck('세분류 기준 전환 버튼', ('만 보기 (기본)' in html) and ('넓혀 보기 (참고용)' in html))
    fine_narrow = str(ctx.eval("DONG_DEBUG.fineBlock()"))
    fine_wide = str(ctx.eval("DONG_DEBUG.fineSetWide(true)"))
    ctx.eval("DONG_DEBUG.fineSetWide(false)")
    ck('기본은 가장 좁은 일치 단계',
       ('삼주+성별 일치 · 사건 2건 이상' in fine_narrow) or ('8자+성별 일치 · 사건 2건 이상' in fine_narrow),
       fine_narrow[:160])
    ck('기본은 자동으로 넓히지 않음', '참고 기준' not in fine_narrow, fine_narrow[:160])
    ck('넓혀 보기는 참고 기준으로 밝힘',
       ('참고 기준' in fine_wide) and (('성별·일주·월지' in fine_wide) or ('일주·월지' in fine_wide)), fine_wide[:160])
    ck('넓힌 표본이 기본보다 큼', ('참고 기준' in fine_wide) and fine_wide != fine_narrow)

    # ── v6.3 명부 범위 전환(#rosterScopes) 연결 · 제목 분기 ──
    mn = json.loads(str(ctx.eval('JSON.stringify(DONG_DEBUG.matchN())')))
    default_mode = str(ctx.eval('DONG_DEBUG.rosterMode()'))
    ck('명부 범위 탭 렌더', 'id="rosterScopes"' in html and html.count('data-mode="') >= 4)
    ck('명부 기본 범위 = 리포트 기본 표본', default_mode in ('t8', 'samju', 'core'), default_mode)
    ck('명부 탭 기본 활성 표시', ('class="scope on" data-mode="%s"' % default_mode) in html, default_mode)
    ck('명부 범위 안내 문구', ('명부 기준 —' in html) and ('탭을 눌러 범위를 바꿔 볼 수 있습니다' in html))
    ck('명부 제목이 범위를 그대로 말함', ('나와 같은 사주를 타고난 사람들' in html) or
       ('나와 같은 삼주(년·월·일)를 타고난 사람들' in html) or
       ('나와 일주·월지 결이 같은 사람들' in html), default_mode)

    sim = json.loads(str(ctx.eval(r"""(function(){
      var sc = __els['#rosterScopes'];
      if (!sc || !sc.__l || !sc.__l.click) return JSON.stringify({handler:false});
      function click(mode) {
        var btn = { getAttribute: function (n) { return n === 'data-mode' ? mode : null; } };
        sc.__l.click({ target: { closest: function (sel) { return sel === '[data-mode]' ? btn : null; } } });
        return { mode: DONG_DEBUG.rosterMode(), title: DONG_DEBUG.rosterTitle(), counts: __els['#rosterScopes'].innerHTML,
                 domTitle: __els['#rosterTitle'] ? __els['#rosterTitle'].textContent : null,
                 note: __els['#rosterNote'] ? __els['#rosterNote'].innerHTML : '',
                 list: __els['#rosterList'] ? __els['#rosterList'].innerHTML : '' };
      }
      var ref = click('ref');   // 기본값과 겹치지 않는 탭으로 한 번 그린 뒤 측정
      var core = click('core'), samju = click('samju'), t8 = click('t8');
      return JSON.stringify({handler:true, ref:ref, core:core, samju:samju, t8:t8});
    })()""")))
    ck('명부 탭 클릭 핸들러 연결', sim.get('handler') is True)
    if sim.get('handler'):
        ck('최소 기준 탭 → 범위·제목 전환',
           sim['core']['mode'] == 'core' and sim['core']['title'] == '나와 일주·월지 결이 같은 사람들',
           sim['core']['title'])
        ck('최소 기준 탭 활성 표시', 'class="scope on" data-mode="core"' in sim['core']['counts'])
        ck('삼주+성별 탭 → 범위·제목 전환',
           sim['samju']['mode'] == 'samju' and sim['samju']['title'] == '나와 같은 삼주(년·월·일)를 타고난 사람들',
           sim['samju']['title'])
        ck('삼주+성별 탭 활성 표시', 'class="scope on" data-mode="samju"' in sim['samju']['counts'])
        ck('탭 전환 시 명부 제목도 바뀜', sim['samju']['domTitle'] == sim['samju']['title'], str(sim['samju']['domTitle']))
        ck('탭에 따라 명부 카드가 바뀜', sim['core']['list'] != sim['samju']['list'])
        ck('넓힌 범위에 새 인물이 섞임',
           len(set(re.findall(r'class="mate-name">([^<]+)<', sim['core']['list'])) -
               set(re.findall(r'class="mate-name">([^<]+)<', sim['samju']['list']))) >= 1)
        ck('탭에 따라 기준 문장이 바뀜', sim['core']['note'] != sim['samju']['note'])
        ck('8자 탭 전환 · 0명이면 안내', sim['t8']['mode'] == 't8' and
           (mn['t8'] > 0 or '8자를 가진 인물이 아직' in sim['t8']['list']),
           sim['t8']['list'][:120])
    ck('금지 표현 없음(명부)', ('일주·격국' not in sim.get('core', {}).get('list', '')) and
       ('약식' not in sim.get('core', {}).get('list', '')))

    # ── v6.3 브랜드 표기 · 편지 문구 ──
    ck('표지 슬사생 브랜드 라인', ('class="cover-brand"' in html) and ('assets/seulsasaeng-mark.png' in html))
    ck('브랜드 마크 파일 존재', os.path.exists('assets/seulsasaeng-mark.png'))
    ck('상단 헤더 브랜드', ('class="brand-sasaeng"' in idx) and ('@슬사생' in idx) and ('assets/seulsasaeng-mark.png' in idx))
    ck('푸터 同命錄 v%s · 슬기로운 사주생활' % cur_ver,
       bool(cur_ver) and ('同命錄 v' + cur_ver + ' · 슬기로운 사주생활') in idx)
    ck('편지 서명 브랜드', html.count('同命錄 × 슬기로운 사주생활 드림') >= 1)
    ck('편지 문구 과장 없음', ('당신과 같은 결을 타고난 사람들이 이미 그 길을 걸어갔고' in html) and
       ('당신의 사주를 함께 탄 사람들이' not in html))

    # ── v6.4 인쇄 레이아웃 규칙 ──
    css = open('style.css', encoding='utf-8').read()
    ck('인쇄 색 보존(print-color-adjust: exact)', 'print-color-adjust: exact' in css)
    ck('인쇄 강제 넘김은 표지 한 장만', ('class="paper-cover"' in html) and
       ('.fine-section { break-before: page' not in css) and
       ('break-after: page' in css))
    ck('카드·표 행 잘림 방지', ('break-inside: avoid' in css) and ('thead { display: table-header-group' in css))
    ck('섹션 머리 제목 뒤 넘김 방지', '.sec-head' in css and 'break-after: avoid' in css)
    ck('인쇄 페이지 번호(@bottom-right)', '@bottom-right' in css and 'counter(page)' in css)
    ck('일간 핵심 카드 강조 클래스', 'class="card master"' in html)

    # ── v7.0 표지 훅 · 기승전결 브리지 · 마지막 장 재구매 카드 ──
    m_hook = re.search(r'<div class="cover-hook">(.*?)</div><div class="cover-gz">', html, re.S)
    hook = m_hook.group(1) if m_hook else ''
    exp = json.loads(str(ctx.eval(
        "(function(){var a=SAJU.analyze({sex:'%s',y:%d,m:%d,d:%d,h:%d,mi:%d,unknown:%s});"
        "return JSON.stringify({age:a.age, cur:a.current ? {s:SAJU.STEMS[a.current.s], b:SAJU.BRANCHES[a.current.br],"
        "god:SAJU.GODS[a.current.god]+' \u00b7 '+SAJU.GODS[a.current.bGod], from:a.current.fromAge, to:a.current.toAge} : null});})()"
        % (sex, y, m, d, h, mi, 'false' if hhmm else 'true'))))
    ck('표지 개인화 훅 존재', bool(hook) and ('PROLOGUE' in hook) and ('무엇을 얻고' in hook), hook[:120])
    if exp['cur']:
        c = exp['cur']
        ck('표지 훅 — 현재 대운·구간·나이 정확',
           ((' ' + c['god'] + ' 대운</b>(' + str(c['from']) + '–' + str(c['to']) + '세)') in hook) and
           (('만 %d세의 문 앞에' % exp['age']) in hook) and (c['s'] in hook) and (c['b'] in hook),
           hook[:220])
    else:
        ck('표지 훅 — 대운 이전 나이 문구', ('만 %d세, 아직 첫 대운의 문턱에' % exp['age']) in hook, hook[:200])
    ck('표지 훅이 질문으로 설레게 함', ('문이 열리는 때' in hook) and ('잠시 숨을 고를 때' in hook) and ('무엇을 마음에 새겼을까요' in hook))
    ck('표지 숫자 나열은 후퇴(cover-scale quiet)', 'class="cover-scale quiet"' in html)
    app_src = open('app.js', encoding='utf-8').read()
    ck('이름 미입력 시 호칭은 당신', re.search(r"me\.input\.name \|\| '당신'", app_src) is not None)

    # 기·승·전·결 브리지 — 네 섹션 도입부에 하나씩, 순서대로
    br = re.findall(r'<div class="bridge">.*?</div>', html, re.S)
    br_plain = [re.sub(r'<[^>]+>', '', b) for b in br]
    ck('기승전결 브리지 4개', len(br) == 4, str(len(br)))
    pos = [html.find(b) for b in br]
    sec_pos = [html.find('id="s1"'), html.find('id="s2"'), html.find('id="s3"'), html.find('id="s4"')]
    ck('브리지 순서가 01→02→03→04', all(p > 0 for p in pos) and pos == sorted(pos))
    ck('브리지가 각 섹션 머리 직후·다음 섹션 앞', all(sec_pos[i] < pos[i] for i in range(4)) and
       all(pos[i] < sec_pos[i + 1] for i in range(3)))
    if len(br_plain) == 4:
        ck('01 도입 브리지 문구', ('그릇' in br_plain[0]) and ('기운' in br_plain[0]), br_plain[0][:90])
        ck('02 도입 브리지 문구(01을 받아, 10년 로드맵)', ('내 원국의 설계도를 확인했다면' in br_plain[1]) and
           ('언제 내 문이 크게 열리고' in br_plain[1]) and ('숨을 고를까요' in br_plain[1]), br_plain[1][:110])
        ck('03 도입 브리지 문구(02를 받아, 선배들의 궤적)', ('앞으로의 10년 지도를 보셨다면' in br_plain[2]) and
           ('같은 결을 타고난 선배들' in br_plain[2]) and ('고비와 영광' in br_plain[2]), br_plain[2][:110])
        ck('04 도입 브리지 문구(03을 받아)', ('타고난 기운과 10년의 흐름' in br_plain[3]) and
           ('오늘의 작은 행동' in br_plain[3]), br_plain[3][:110])

    # 마지막 장 재구매·선물 유도 카드
    m_nc = re.search(r'<div class="next-card">(.*?)</section>', html, re.S)
    nct = m_nc.group(1) if m_nc else ''
    succ = json.loads(str(ctx.eval('JSON.stringify(DONG_DEBUG.summary().worst)')))
    ck('마지막 장 재구매 카드 렌더', bool(nct) and nct.count('class="nc-i"') == 3, str(nct.count('class="nc-i"')))
    ck('재구매 카드 제목 3종', all(t in nct for t in ['배우자 · 연인 · 자녀의 동명록', '함께 일하는 사람의 동명록',
                                                  '매년 새로 여는 신년 세운 업데이트']))
    ck('재구매 카드 — 가족 흐름 문구', '한 집안의 흐름은 함께 볼 때 비로소 맞물립니다' in nct)
    ck('재구매 카드 — 실제 조심할 해 연결', ('(%d년 ' % succ['year']) in nct,
       'year=%s' % succ['year'])
    ck('재구매 카드 — 파트너 대비 문구', '함께 일하는 파트너는 문이 열리는 시기일 수 있습니다' in nct)
    ck('재구매 카드 — 슬사생 채널 안내', ('@슬사생' in nct) and ('assets/seulsasaeng-mark.png' in nct))
    ck('재구매 카드는 편지 서명 뒤·면책 앞',
       0 < html.find('rx-sign') < html.find('next-card') < html.find('report-disc'))
    ck('재구매 카드에 과장·예언 표현 없음',
       all(x not in nct for x in ['반드시 산다', '무조건 사야', '지금 구매', '할인', '품절', '예언합니다']))
    ck('v7.0 스타일(표지 훅·브리지·재구매 카드)',
       ('.cover-hook {' in css) and ('.bridge {' in css) and ('.next-card {' in css))
    ck('인물 타임라인 이름 헤더 뒤 넘김 방지',
       re.search(r'\.tlp-h\s*\{[^}]*break-after:\s*avoid', css) is not None)

    # ── v7.1 설렘 중심 서사 · 미래 10년 전진 배치 · 감성 톤 ──
    # 섹션 순서: 01 원국 → 02 10년 로드맵 → 03 선배들의 궤적 → 04 처방
    i1, i2, i3, i4 = [html.find('id="s%d"' % k) for k in (1, 2, 3, 4)]
    ck('섹션 순서 01→02→03→04', 0 < i1 < i2 < i3 < i4, str((i1, i2, i3, i4)))
    s2 = html[i2:i3]
    s3 = html[i3:i4]
    ck('02 = 앞으로 10년 로드맵', ('앞으로 10년 · 대세운 로드맵' in s2) and ('class="road-top"' in s2))
    ck('03 = 먼저 간 사람들의 반전과 궤적', ('먼저 간 사람들의 반전과 궤적' in s3) and ('class="roster-lead"' in s3))
    ck('02가 인물 섹션보다 앞', i2 < i3 and ('동명인 생애 시간축' not in s2))
    ck('03 앞부분은 반전 스토리', '나와 같은 삼주·결의 선배들이 실제로 겪은 반전과 정점' in s3, s3[:80])
    i_story = s3.find('무너진 해가 끝이 아니었던')
    i_app = s3.find('부록 · 실존 인물 상세 통계 데이터')
    i_tbl = s3.find('연령대별 시간축')
    ck('반전 스토리 → 부록 → 통계 표 순서', 0 < i_story < i_app < i_tbl, str((i_story, i_app, i_tbl)))
    ck('부록이 긴 표들을 묶음', ('class="appendix"' in s3) and ('읽지 않아도 괜찮은 참고 자료' in s3))
    ck('부록 안에 세분류·영역·타임라인', all(t in s3[i_app:] for t in ['시기별 세분류', '5대 영역 지도', '한 사람씩, 나이 순으로']))
    ck('부록 02 통계를 본문 앞으로 끌어오지 않음', s3.find('class="kpis"') > i_app)

    # 3줄 요약 — ①무기 ②가장 열리는 해 ③비켜갈 변수
    m_brief = re.search(r'<section class="brief".*?</section>', html, re.S)
    brief_html = m_brief.group(0) if m_brief else ''
    brief_txt = re.sub(r'<[^>]+>', '', brief_html)
    ck('요약 ① 남들은 모르는 내 진짜 무기', ('남들은 모르는 내 진짜 무기' in brief_txt) and ('타고난 결은' in brief_txt))
    ck('요약 ② 가장 크게 문이 열리는 해', '가장 크게 문이 열리는 해는' in brief_txt)
    bs = json.loads(str(ctx.eval('JSON.stringify({y:DONG_DEBUG.summary().best.year, a:DONG_DEBUG.summary().best.age, lv:DONG_DEBUG.summary().best.level})')))
    btxt = brief_txt.replace(' ', '')
    ck('요약 ② 연도·나이 = summary.best',
       ('%d년' % bs['y']) in btxt and ('만%d세' % bs['a']) in btxt, str(bs))
    ck('요약 ③ 그 문을 지키기 위해 비켜갈 변수', '그 문을 지키기 위해 비켜갈 변수는' in brief_txt)
    ck('요약 ③ 연도 = summary.worst', ('%d년' % succ['year']) in brief_txt, '%d' % succ['year'])
    ck('요약에서 부정 표현이 뒤로 물러남', ('가장 조심해야 할 해' not in brief_txt) and ('함정' not in brief_txt))

    # 톤 — 전투적 표현 제거, 부드러운 등급어
    ck("'치고 나갈 해' 제거", '치고 나갈 해' not in html and '치고 나갈' not in app_src)
    ck("'무조건 조심할 해' 제거", '무조건 조심할 해' not in html and '무조건 조심할' not in app_src)
    ck("'승부수·판을 바꾼' 제거", ('승부수' not in app_src) and ('판을 바꾼' not in app_src))
    ck('등급어가 부드러워짐', ('운이 환하게 열리는 해' in html) and ('잠시 숨을 고를 해' in html) and ("'나를 지키는 해'" in app_src))
    ck('독촉형 문구 제거', ('특히 주의하세요' not in html) and ('손실 대부분을 막습니다' not in html))

    # 관계·귀인·마음 돌봄
    ck('일간 마음 돌봄 문단', 'class="heart-line"' in html and ('기대는 법이 낯설' in html or '뒤로 미뤄' in html or '받는 데는 서툴' in html or '삼켜 왔' in html or '뒤로 미뤘' in html or '다그쳐' in html or '말하지 못했' in html or '보여주지 못했' in html or '혼자 견딘' in html or '들여다보지 못했' in html))
    ck('10년 가이드에 사람과 마음 ④', html.count('class="yr-l4"') == 10, 'yr-l4=%d' % html.count('class="yr-l4"'))
    ck('해마다 귀인 안내', html.count('귀인은') >= 10, '귀인은=%d' % html.count('귀인은'))
    ck('마음의 경계 안내', ('마음의 경계를 지키는 법' in html) and ('울타리' in html))
    ck('편지에 경계·귀인 문단', ('부탁을 정중히 거절하는 한마디도' in html) and ('당신을 알아봐 주는 귀인은' in html))

    # 열리는 해 강조 · 로즈골드 포인트 · 인쇄 마감
    ck('가장 열리는 해 카드 강조', ('class="rt good hero"' in html) and ('rt-flag' in html) and ('.rt.good.hero' in css))
    ck('로즈골드 토큰', ('--rose-soft: #C48B7B' in css) and ('--rose: #B57263' in css))
    ck('감성 영역에 로즈 포인트', ('.cover-hook {' in css) and ('var(--rose-soft)' in css) and ('.rx-heart {' in css) and ('.heart-line {' in css))
    ck('처방 카드 쪼개짐 방지(v7.1)', '.rx.rx-card { break-inside: avoid' in css)
    ck('반전 카드 쪼개짐 방지(v7.1)', '.story-card { break-inside: avoid' in css)
    ck('02 첫 블록 페이지 붙임', '#s2 .road-top' in css)
    ck('부록 스타일', '.appendix {' in css and '.appendix-lead {' in css)
    ck('표지와 3줄 요약이 한 장에', '.paper-cover .cover {' in css and 'min-height: 172mm' in css and
       '.paper-cover .cover-brand.foot { display: none; }' in css)

    # ── 진태양시·서머타임 보정 엔진 검증 ──
    engine = json.loads(str(ctx.eval(r"""(function(){
      function gz(a){ return SAJU.STEMS[a.p.ys]+SAJU.BRANCHES[a.p.yb]+' '+SAJU.STEMS[a.p.ms]+SAJU.BRANCHES[a.p.mb]+' '+
        SAJU.STEMS[a.p.ds]+SAJU.BRANCHES[a.p.db]+' '+(a.p.hs===null?'--':SAJU.STEMS[a.p.hs]+SAJU.BRANCHES[a.p.hb]); }
      function one(i){ var a=SAJU.analyze(i); return {gz:gz(a), solar: a.p.solar ? a.p.solar.offsetMin : null,
        std830: a.p.solar ? !!a.p.solar.standard830 : null, dst: a.p.solar ? !!a.p.solar.dst : null,
        hb: a.p.hb, didx: a.p.didx}; }
      return JSON.stringify({
        c1978: one({sex:'F',y:1978,m:5,d:25,h:11,mi:0,unknown:false}),
        c1978off: one({sex:'F',y:1978,m:5,d:25,h:11,mi:0,unknown:false,solarAdjust:false}),
        k2310: one({sex:'M',y:2000,m:3,d:3,h:23,mi:10,unknown:false}),
        k2340: one({sex:'M',y:2000,m:3,d:3,h:23,mi:40,unknown:false}),
        dst88: one({sex:'M',y:1988,m:7,d:1,h:12,mi:0,unknown:false}),
        k1958w: one({sex:'M',y:1958,m:1,d:15,h:12,mi:0,unknown:false}),
        k1958s: one({sex:'M',y:1958,m:7,d:1,h:12,mi:0,unknown:false}),
        k1952: one({sex:'M',y:1952,m:7,d:1,h:12,mi:0,unknown:false}),
        k1962: one({sex:'M',y:1962,m:7,d:1,h:12,mi:0,unknown:false}),
        k1954a: one({sex:'M',y:1954,m:3,d:20,h:23,mi:50,unknown:false}),
        k1954b: one({sex:'M',y:1954,m:3,d:21,h:0,mi:10,unknown:false})
      });
    })()""")))
    ck('1978-05-25 11:00 여 → 戊午 丁巳 丁亥 乙巳', engine['c1978']['gz'] == '戊午 丁巳 丁亥 乙巳', engine['c1978']['gz'])
    ck('보정 끄면 기존 丙午 시주 유지', engine['c1978off']['gz'] == '戊午 丁巳 丁亥 丙午', engine['c1978off']['gz'])
    ck('23:10 → 진태양시 22:40 당일 亥', engine['k2310']['hb'] == 11)
    ck('23:40 → 진태양시 23:10 다음날 子', engine['k2340']['hb'] == 0 and engine['k2340']['didx'] != engine['k2310']['didx'])
    ck('1988 서머타임 -90분', engine['dst88']['solar'] == 90, str(engine['dst88']['solar']))
    # 1954-03-21 ~ 1961-08-09: 표준시 UTC+8:30 → -30분 보정 없음 (서머타임만 -60분)
    ck('1958 겨울 UTC+8:30 → 보정 0분', engine['k1958w']['solar'] == 0 and engine['k1958w']['std830'] is True,
       str((engine['k1958w']['solar'], engine['k1958w']['std830'])))
    ck('1958 여름 UTC+8:30 + 서머타임 → -60분', engine['k1958s']['solar'] == 60 and engine['k1958s']['dst'] is True,
       str((engine['k1958s']['solar'], engine['k1958s']['dst'])))
    ck('1952·1962는 기존 -30분', engine['k1952']['solar'] == 30 and engine['k1962']['solar'] == 30,
       str((engine['k1952']['solar'], engine['k1962']['solar'])))
    ck('1954-03-20 23:50 → -30분 / 1954-03-21 00:10 → 0분',
       engine['k1954a']['solar'] == 30 and engine['k1954b']['solar'] == 0,
       str((engine['k1954a']['solar'], engine['k1954b']['solar'])))
    ck('1958 낮 12시 시지 午 유지(보정 0분)', engine['k1958w']['hb'] == 6, str(engine['k1958w']['hb']))
    ck('원국 아래 진태양시 표기', '진태양시' in html)

    # ── 고전 명리 엔진(12운성·성패·통근) 검증 ──
    ck('12운성 배지 표시', html.count('12운성') >= 3 and ('pb-s' in html), '12운성=%d' % html.count('12운성'))
    ck('일간 통근 표시', '통근' in html and ('pb-r' in html))
    ck('성패 표시', ('성격' in html or '반성' in html or '파격' in html) and '성패' in html)
    ck('조후 우선순위 표시', ('1순위' in html) or ('보조' in html))
    ck('형충회합 칩', 'chips' in html and ('투간' in html or '합' in html))

    cl = json.loads(str(ctx.eval(r"""(function(){
      function st(i, b){ return SAJU.twelveStage(i, b); }
      var a = SAJU.analyze({sex:'F',y:1978,m:5,d:25,h:11,mi:0,unknown:false});
      var b = SAJU.analyze({sex:'M',y:1975,m:1,d:2,h:12,mi:0,unknown:true});
      var c = SAJU.analyze({sex:'M',y:1851,m:6,d:21,h:8,mi:0,unknown:false});
      var d = SAJU.analyze({sex:'M',y:2000,m:3,d:3,h:23,mi:40,unknown:false});
      function core(x){ return {status:x.seongpae.status, yong:x.yongsin.el, src:x.yongsin.source,
        johu:x.johu.el, urgent:x.johu.urgent, strong:x.eokbu.strong,
        stages:[x.stages.year,x.stages.month,x.stages.day,x.stages.hour],
        legacyYong:x.legacy.yong, legacyStrong:x.legacy.strong,
        roots:[x.roots.year.score,x.roots.month.score,x.roots.day.score],
        wang:x.wang.map(function(v){return Math.round(v*100)/100;})}; }
      var sg = {sex:'F',y:1978,m:5,d:25,h:11,mi:0,unknown:false};
      var mea = SAJU.analyze(sg);
      // 앱이 실제로 쓰는 신호등 함수를 그대로 호출하고, 같은 규칙을 손으로 다시 계산해 맞춘다.
      var meLive = DONG_DEBUG.me();
      var sig = DONG_DEBUG.seunSignals(meLive).map(function (x) { return [x.year, x.score, x.level]; });
      var sigLegacy = (function () {
        var me = meLive;
        var lg = me.legacy, yong = lg.yong;
        var gi = SAJU.CONTROLS.indexOf(yong), heui = SAJU.GENERATES.indexOf(yong), giGod = lg.gi;
        var cur = me.current, out = [];
        for (var y = me.todayYear; y < me.todayYear + 10; y++) {
          var s = SAJU.seun(y), god = SAJU.tenGod(me.p.ds, s.s), ge = SAJU.GOD_EL[god];
          var stemEl = SAJU.STEM_EL[s.s], brEl = SAJU.BRANCH_EL[s.b], score = 0;
          if (stemEl === gi) score += 2;
          if (brEl === gi) score += 2;
          if (stemEl === yong) score -= 1;
          if (brEl === yong) score -= 1;
          if (Math.abs(s.b - me.p.db) === 6) score += 2;
          if (s.b === me.p.db) score += 1;
          if (Math.abs(s.b - me.p.mb) === 6) score += 1;
          if (Math.abs(s.b - me.p.yb) === 6) score += 1;
          if (cur && Math.abs(s.b - cur.br) === 6) score += 2;
          if (cur && s.b === cur.br) score += 1;
          if (ge === giGod) score += 1;
          if (!lg.strong && (god === 6 || god === 4)) score += 1;
          if (brEl === heui) score -= 1;
          var pal = DONG_DEBUG.palaces(me, s.b);
          for (var q = 0; q < pal.length; q++) if (pal[q].rel === '형' && pal[q].palace === '일주') { score += 1; break; }
          out.push([y, score, score >= 5 ? 'red' : score >= 2 ? 'yellow' : 'green']);
        }
        return out;
      })();
      return JSON.stringify({a:core(a), b:core(b), c:core(c), d:core(d),
        // 12운성 표준 검증: 甲亥장생·卯제왕·酉태, 乙午장생·卯건록·亥사, 丙寅장생·子태
        t:[st(0,11).name, st(0,3).name, st(0,9).name, st(1,6).name, st(1,3).name, st(1,11).name, st(2,2).name, st(2,0).name],
        names: SAJU.STAGE_NAMES.join('·'),
        sig: sig, sigLegacy: sigLegacy,
        // v7.2 방향 검증: 희신은 용신을 生하고, 기신은 용신을 剋해야 한다
        dir: (function(){
          var bad = [];
          ['a','b','c','d'].forEach(function(k){});
          var cases = [ {sex:'F',y:1979,m:2,d:19,h:11,mi:50,unknown:false},
                        {sex:'M',y:1975,m:1,d:2,h:12,mi:0,unknown:true},
                        {sex:'F',y:1978,m:5,d:25,h:11,mi:0,unknown:false},
                        {sex:'M',y:2000,m:3,d:3,h:23,mi:40,unknown:false} ];
          cases.forEach(function(c){
            var x = SAJU.analyze(c);
            if (SAJU.GENERATES[x.yongsin.heuiEl] !== x.yongsin.el) bad.push('heui ' + c.y);
            if (SAJU.CONTROLS[x.yongsin.giEl] !== x.yongsin.el) bad.push('gi ' + c.y);
            if (SAJU.GENERATES[x.eokbu.heuiEl] !== x.eokbu.yong) bad.push('eb-heui ' + c.y);
            if (SAJU.CONTROLS[x.eokbu.giEl] !== x.eokbu.yong) bad.push('eb-gi ' + c.y);
            if (SAJU.GENERATES[x.legacy.heuiEl] !== x.legacy.yong) bad.push('lg-heui ' + c.y);
            if (SAJU.CONTROLS[x.legacy.giEl] !== x.legacy.yong) bad.push('lg-gi ' + c.y);
          });
          return bad;
        })(),
        yh: (function(){ var x = SAJU.analyze({sex:'F',y:1979,m:2,d:19,h:11,mi:50,unknown:false});
          return {yong:x.yongsin.el, src:x.yongsin.source, gi:x.yongsin.giEl, heui:x.yongsin.heuiEl,
                  johu:x.johu.el, urgent:x.johu.urgent, eokbux:x.eokbu.yong, agree:x.agreement.score,
                  gyeok:x.gyeokguk.name, sp:x.seongpae.status, el:x.elementsPct.map(function(v){return Math.round(v*1000)/1000;})}; })()});
    })()""")))
    ck('1978 12운성(丁: 午건록·巳제왕·亥태)', cl['a']['stages'][:3] == ['건록', '제왕', '태'], str(cl['a']['stages']))
    ck('1975 12운성(寅장생·子태·申병)', cl['b']['stages'][:3] == ['장생', '태', '병'], str(cl['b']['stages']))
    ck('1978 성패 판정', cl['a']['status'] in ('성격', '반성', '파격'), cl['a']['status'])
    ck('1975 조후 급함(겨울 火 부재 → 火 용신)', cl['b']['urgent'] is True and cl['b']['yong'] == 1 and cl['b']['src'] == '조후',
       str((cl['b']['urgent'], cl['b']['yong'], cl['b']['src'])))
    ck('1975 일간 통근 약·신약', cl['b']['strong'] is False and cl['b']['roots'][2] < 0.6, str(cl['b']['roots']))
    ck('1978 신강(火 60%대)', cl['a']['strong'] is True, str(cl['a']['strong']))
    ck('왕상휴수사 계수(巳월 火왕1.5)', cl['a']['wang'][1] >= 1.5, str(cl['a']['wang']))
    ck('용신 출처 표기', all(cl[k]['src'] in ('조후', '격국', '억부', '구응') for k in ('a', 'b', 'c', 'd')))

    # ── v7.4 만세력식 표기 — 원국 4기둥·대운 10칸·세운 카드 머리에 십성·지장간·12운성 ──
    gg = json.loads(str(ctx.eval(r"""(function(){
      var EK = ['mu','hwa','to','geum','su'];
      var a = SAJU.analyze({sex:'%s',y:%d,m:%d,d:%d,h:%d,mi:%d,unknown:%s});
      var P = a.pillars, keys = ['year','month','day','hour'];
      var pil = {};
      keys.forEach(function(k){ var p = P[k];
        pil[k] = p ? {s:SAJU.STEMS[p.s]+SAJU.BRANCHES[p.b], stem:SAJU.GODS[p.god], br:SAJU.GODS[p.bGod],
                      brMain:SAJU.JIJANGAN[p.b][SAJU.JIJANGAN[p.b].length-1],
                      sHan:SAJU.STEMS[p.s], sKo:SAJU.STEMS_KO[p.s], sEl:EK[SAJU.STEM_EL[p.s]],
                      bHan:SAJU.BRANCHES[p.b], bKo:SAJU.BRANCHES_KO[p.b], bEl:EK[SAJU.BRANCH_EL[p.b]],
                      stage:p.stage,
                      hidden:p.hidden.map(function(h){ return {han:h.s, ko:h.ko, el:EK[h.el], main:!!h.main}; }),
                      hiddenOk: p.hidden.length === SAJU.ROOT_STEMS[p.b].length &&
                                p.hidden[p.hidden.length-1].main === true &&
                                p.hidden.map(function(h){return h.s;}).join('') === SAJU.JIJANGAN[p.b].join('') &&
                                p.hidden.map(function(h){return h.w;}).join(',') === SAJU.ROOT_STEMS[p.b].map(function(x){return x[1];}).join(','),
                      hiddenKo: p.hiddenKo} : null; });
      function tone(n){ return SAJU.STAGE_GOOD.indexOf(n) >= 0 ? 'st-good' : (SAJU.STAGE_BAD.indexOf(n) >= 0 ? 'st-bad' : 'st-mid'); }
      return JSON.stringify({pil: pil, cur: a.current ? a.current.i : null,
        dw: a.daewoon.list.map(function(x){ return {gz:SAJU.STEMS[x.s]+SAJU.BRANCHES[x.br],
          stem:SAJU.GODS[x.god], br:SAJU.GODS[x.bGod], brMain:SAJU.JIJANGAN[x.br][SAJU.JIJANGAN[x.br].length-1],
          stage:x.stage, tone:tone(x.stage),
          sHan:SAJU.STEMS[x.s], sKo:SAJU.STEMS_KO[x.s], sEl:EK[x.el],
          bHan:SAJU.BRANCHES[x.br], bKo:SAJU.BRANCHES_KO[x.br], bEl:EK[x.elBr]}; }),
        sig: DONG_DEBUG.seunSignals(DONG_DEBUG.me()).map(function(x){ return {year:x.year, god:x.godName, bGod:x.bGodName,
          stage:x.stage, tone:tone(x.stage), sHan:SAJU.STEMS[x.stem], sKo:SAJU.STEMS_KO[x.stem], sEl:EK[SAJU.STEM_EL[x.stem]],
          bHan:SAJU.BRANCHES[x.branch], bKo:SAJU.BRANCHES_KO[x.branch], bEl:EK[SAJU.BRANCH_EL[x.branch]]}; }),
        stages: a.daewoon.list.map(function(x){ return x.stage; }),
        past: a.daewoon.list.slice(0, (a.current ? a.current.i : 0) + 1).map(function(x){
          return SAJU.STEMS[x.s]+SAJU.BRANCHES[x.br]+' '+SAJU.GODS[x.god]+' · '+SAJU.GODS[x.bGod]; })});
    })()""" % (sex, y, m, d, h, mi, 'false' if hhmm else 'true'))))
    pbs = re.findall(r'<div class="pb( day)?"><div class="pb-top">', html)
    ck('원국 카드 4개 렌더', len(pbs) == (3 if not hhmm else 4), str(len(pbs)))
    for k in ('year', 'month', 'day', 'hour'):
        exp_p = gg['pil'][k]
        if exp_p is None:
            ck('원국 %s주 — 시각 미상 처리' % k,
               '시주 제외' in html and 'tile ghost' in html and '출생시각 미상' in html)
            continue
        god_pat = ('<span class="pb-god me">일간 · 나</span>' if k == 'day'
                   else '<span class="pb-god el-%s">%s</span>' % (exp_p['sEl'], exp_p['stem']))
        tiles = ('<span class="tile el-%s"><em class="tile-h">%s</em><em class="tile-k">%s</em></span>'
                 '<span class="tile el-%s"><em class="tile-h">%s</em><em class="tile-k">%s</em></span>'
                 % (exp_p['sEl'], exp_p['sHan'], exp_p['sKo'], exp_p['bEl'], exp_p['bHan'], exp_p['bKo']))
        hid = ''.join('<span class="hid el-%s%s" title="%s">%s</span>'
                      % (x['el'], ' main' if x['main'] else '', x['han'], x['ko']) for x in exp_p['hidden'])
        ck('원국 %s주 %s — 상단 천간 십성 %s · 지지 %s' % (k, exp_p['s'], exp_p['stem'], exp_p['br']),
           god_pat in html, god_pat)
        ck('원국 %s주 — 천간·지지 파스텔 틴트 배지' % k, tiles in html, tiles)
        ck('원국 %s주 — 지장간 %s (본기 밑줄)' % (k, exp_p['hiddenKo']), hid in html, hid)
        ck('원국 %s주 — 지지 십성 %s · 12운성 %s' % (k, exp_p['br'], exp_p['stage']),
           ('<span class="pb-bg">지지 <b>%s</b></span>' % exp_p['br']) in html and
           ('<span class="pb-s">12운성 <b class="%s">%s</b></span>' % (
               'st-good' if exp_p['stage'] in ('장생', '관대', '건록', '제왕') else
               'st-bad' if exp_p['stage'] in ('병', '사', '묘', '절') else 'st-mid', exp_p['stage'])) in html)
    ck('지장간 엔진 값 = ROOT_STEMS(한자·계수·본기)',
       all((gg['pil'][k] is None) or gg['pil'][k]['hiddenOk'] for k in gg['pil']))
    ck('원국 읽는 순서 안내', ('위에서부터 <b>천간 십성</b>' in html) and ('<b>지장간</b>(본기에 밑줄)' in html)
       and ('<b>12운성</b> 순서로 읽습니다' in html))
    dwg = re.findall(r'<div class="dw-god el-[a-z]+">([^<]+)</div>', html)
    ck('대운 10칸 — 천간 십성', dwg == [d['stem'] for d in gg['dw']], str(dwg[:3]))
    for d in gg['dw']:
        seg = ('<div class="dw-god el-%s">%s</div><div class="dw-tiles">'
               '<span class="tile el-%s"><em class="tile-h">%s</em><em class="tile-k">%s</em></span>'
               '<span class="tile el-%s"><em class="tile-h">%s</em><em class="tile-k">%s</em></span></div>'
               '<div class="dw-meta"><span>지지 <b>%s</b></span><span>12운성 <b class="%s">%s</b></span></div>'
               % (d['sEl'], d['stem'], d['sEl'], d['sHan'], d['sKo'], d['bEl'], d['bHan'], d['bKo'],
                  d['br'], d['tone'], d['stage']))
        ck('대운 %s — 간지 배지·지지 십성 %s·12운성 %s' % (d['gz'], d['br'], d['stage']), seg in html, seg)
    ck('02 대운 읽는 순서 안내',
       '대운 칸은 위에서부터 <b>나이 · 천간 십성 · 간지 배지 · 지지 십성 · 12운성</b>' in html)
    # 세운 카드 머리 — 세운 간지 배지 + 천간·지지 십성 + 12운성
    for sg in gg['sig'][:3]:
        seg = ('<span class="yr-gz"><span class="tile el-%s sm"><em class="tile-h">%s</em><em class="tile-k">%s</em></span>'
               '<span class="tile el-%s sm"><em class="tile-h">%s</em><em class="tile-k">%s</em></span></span>'
               '<span class="yr-age">' % (sg['sEl'], sg['sHan'], sg['sKo'], sg['bEl'], sg['bHan'], sg['bKo']))
        meta = ('<span class="yr-meta">천간 <b>%s</b> · 지지 <b>%s</b> · 12운성 <b class="%s">%s</b></span>'
                % (sg['god'], sg['bGod'], sg['tone'], sg['stage']))
        ck('세운 %d — 간지 배지·천간 %s·지지 %s·12운성 %s' % (sg['year'], sg['god'], sg['bGod'], sg['stage']),
           seg in html and meta in html, meta)
    # 12운성 손검산 — 戊 일간: 午 제왕 · 寅 장생 · 申 병 · 丑 양 · 未 쇠
    if (bdate, sex) == ('1975-01-02', 'M'):
        ck('1975 대운 12운성 손검산(壬午=제왕·丁丑=양)',
           any(d['gz'] == '壬午' and d['stage'] == '제왕' for d in gg['dw']) and
           any(d['gz'] == '丁丑' and d['stage'] == '양' for d in gg['dw']),
           str([(d['gz'], d['stage']) for d in gg['dw'][:2]]))
    ck('v7.4 파스텔 틴트 토큰', all(x in css for x in [
        '.tile.el-mu', '--el-tint: #EDF0E9', '--el-edge: #D3DCCC', '--el-tint: #F8EBE5', '--el-tint: #E9EDF2']))
    ck('v7.4 지장간 본기 밑줄 스타일', '.hid.main {' in css and 'border-bottom: 1.5px solid currentColor' in css)
    ck('v7.4 인쇄에서 틴트 배지 유지', ('#s1 .pb-tiles .tile' in css) and ('#s2 .dw-tiles .tile' in css)
       and ('print-color-adjust: exact' in css))
    ck('v7.4 현재 대운 네이비 대비', '.dw.now .tile-h { color: #FBF7ED; }' in css and
       '.dw.now .dw-god { background: rgba(255,255,255,.16)' in css and 'color: #FBF7ED !important' in css)
    # 손검산 — 계획서에 적힌 실제 원국·대운 값과 대조한다(엔진을 다시 부르지 않는 독립 확인)
    known = {('1975-01-02', 'M'): {'year': '편관', 'month': '정재', 'day': '식신'},
             ('1979-02-19', 'F'): {'year': '식신', 'month': '정인', 'day': '겁재', 'hour': '비견'}}
    if (bdate, sex) in known:
        want_p = known[(bdate, sex)]
        badp = [k for k, v in want_p.items() if not gg['pil'].get(k) or gg['pil'][k]['br'] != v]
        ck('지지 십성 손검산 %s %s' % (bdate, '남' if sex == 'M' else '여'),
           not badp, str([(k, gg['pil'].get(k)) for k in want_p]))
    if (bdate, sex) == ('1975-01-02', 'M'):
        ck('1975 대운 壬午 = 편재 · 정인',
           any(d['gz'] == '壬午' and d['stem'] == '편재' and d['br'] == '정인' for d in gg['dw']),
           str([d for d in gg['dw'] if d['gz'] == '壬午']))
    chs = re.findall(r'<div class="chap-gz">.*?<small>([^<]+)</small></div>', html, re.S)
    upto = (gg['cur'] + 1) if gg['cur'] is not None else 1
    want_small = [d['stem'] + ' · ' + d['br'] for d in gg['dw'][:upto]]
    ck('04 지나온 길 — 대운 카드마다 천간·지지 십성',
       bool(chs) and len(chs) == len(want_small) and all(' · ' in c for c in chs), str(chs[:2]))
    ck('04 지나온 길 대운 카드 값 정확', chs == want_small, str((chs[:3], want_small[:3])))
    if gg['cur'] is not None:
        cd = gg['dw'][gg['cur']]
        ck('표지 현재 대운 칩 — 천간·지지 십성',
           ('현재 대운 ' + cd['gz'] + ' · ' + cd['stem'] + ' · ' + cd['br']) in html, cd['gz'])

    # ── 길흉 등급은 v5 경로 그대로 (고전 엔진은 해석 전용) ──
    v5ref = {'a': (4, True), 'b': (1, False), 'c': (1, False), 'd': (0, True)}
    ck('v5 억부(등급 산출) 경로 유지', all(
        (cl[k]['legacyYong'], cl[k]['legacyStrong']) == v5ref[k] for k in ('a', 'b', 'c', 'd')),
       str({k: (cl[k]['legacyYong'], cl[k]['legacyStrong']) for k in ('a', 'b', 'c', 'd')}))
    ck('세운 신호등이 legacy 억부를 사용', cl['sig'] == cl['sigLegacy'], str((cl.get('sig'), cl.get('sigLegacy'))))

    # ── v7.2 명리 엔진 전면 교정 ──
    ck('희·기신 방향(生·剋) 전 경로 일치', cl['dir'] == [], str(cl['dir']))
    jj = json.loads(str(ctx.eval('JSON.stringify({J:SAJU.JIJANGAN,R:SAJU.ROOT_STEMS})')))
    ck('亥월 지장간 = 戊·甲·壬 (여기·중기·정기)', jj['J'][11] == ['戊', '甲', '壬'], str(jj['J'][11]))
    ck('지장간·통근표 단일 출처', all(jj['J'][b] == [x[0] for x in jj['R'][b]] for b in range(12)))
    jh = json.loads(str(ctx.eval('JSON.stringify(SAJU.JOHU_EL)')))
    ref_johu = [
        [1, 1, 1, 3, 3, 4, 4, 4, 3, 3, 3, 3],
        [1, 1, 1, 1, 4, 4, 4, 4, 1, 4, 4, 1],
        [4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 0, 0],
        [0, 0, 0, 3, 0, 0, 4, 0, 0, 0, 0, 0],
        [1, 1, 1, 1, 0, 0, 4, 4, 1, 1, 0, 0],
        [1, 1, 1, 0, 1, 4, 4, 4, 1, 1, 0, 1],
        [1, 1, 2, 1, 0, 4, 4, 1, 1, 1, 0, 1],
        [1, 1, 2, 4, 4, 4, 4, 4, 4, 4, 4, 4],
        [2, 1, 3, 2, 0, 4, 4, 3, 2, 0, 0, 2],
        [1, 1, 3, 3, 1, 3, 3, 3, 1, 3, 3, 3],
    ]
    bad_johu = [(i, b) for i in range(10) for b in range(12) if jh[i][b] != ref_johu[i][b]]
    ck('조후표 120칸 = 《窮通寶鑑》首選', not bad_johu, str(bad_johu[:8]))
    yh = cl['yh']
    ck('1979 己未 丙寅 丁巳 丙午 — 조후 水 1순위(과열 판정)',
       yh['johu'] == 4 and yh['urgent'] is True, str((yh['johu'], yh['urgent'])))
    ck('1979 사례 — 억부 용신도 水 (財·官 절실도)', yh['eokbux'] == 4, str(yh['eokbux']))
    ck('1979 사례 — 통합 용신 水 · 희신 金 · 기신 土',
       yh['yong'] == 4 and yh['heui'] == 3 and yh['gi'] == 2, str((yh['yong'], yh['heui'], yh['gi'])))
    ck('1979 사례 — 세 이론 합의 100%', yh['agree'] == 100, str(yh['agree']))
    ck('오행 막대 산출 근거 한 줄', '지장간·월령 계절 계수·합 반영 기준' in html)
    ck('합의 지수 기준 문구', ('같은 오행 1점' in html) and ('0%는 세 이론이 모두 다른 오행' in html))
    ck('억부 카드는 보조 견해 · 희기신은 통합 기준', ('보조 견해' in html) and ('통합 기준 희신' in html))
    # 파격·병신이 6개 격에서도 탐지되는지(표본 표본검사)
    sp = json.loads(str(ctx.eval(r"""(function(){
      var g = {}, n = {}, i, y, m, d;
      for (i = 0; i < 400; i++) {
        y = 1940 + (i * 7) % 70; m = 1 + (i * 5) % 12; d = 1 + (i * 11) % 27;
        var x = SAJU.analyze({sex: i % 2 ? 'M' : 'F', y: y, m: m, d: d, h: 6 + (i % 12), mi: 10, unknown: false});
        var k = x.gyeokguk.name;
        n[k] = (n[k] || 0) + 1;
        if (x.seongpae.status === '파격') g[k] = (g[k] || 0) + 1;
      }
      return JSON.stringify({n: n, g: g});
    })()""")))
    six = ['정관격', '상관격', '식신격', '편재격', '편인격', '양인격']
    ck('6개 격 파격 탐지 경로 복구', any(sp['g'].get(k, 0) > 0 for k in six),
       str((sp['n'], sp['g'])))

    # ── v7.6 PDF 저장 파일명 — 리포트가 열려 있는 동안 document.title = 동명록_{이름}_나와 결이 같은 사람들 ──
    # 모바일 브라우저는 인쇄 미리보기에서 '저장'을 누르기까지 몇 초가 걸려 afterprint 뒤에 파일명을 읽는다.
    # 그래서 v7.6은 인쇄가 끝나도 제목을 되돌리지 않고, 리포트 화면 내내 PDF 파일명을 유지한다.
    tail = '나와 결이 같은 사람들'
    base_title = '동명록 | 나와 같은 사주를 타고난 사람들'
    opened_title = str(ctx.eval('document.title'))
    ck('1. 리포트를 열면 탭 제목 = 동명록_이름_나와 결이 같은 사람들',
       opened_title == '동명록_검증_' + tail, opened_title)
    ap_list = int(str(ctx.eval('(window.__listeners["afterprint"]||[]).length')))
    ck('2. beforeprint는 등록 · afterprint 제목 복구는 없음',
       int(str(ctx.eval('(window.__listeners["beforeprint"]||[]).length'))) >= 1 and ap_list == 0,
       str(ap_list))
    # 인쇄 직전 이름 칸을 고치고 금지 문자를 섞어도 파일명으로 쓸 수 있게 정리되는지
    ctx.eval("__els['#name'].value = '최/경*락:?'")
    n_list = int(str(ctx.eval("window.__fire('beforeprint')")))
    bp_title = str(ctx.eval('document.title'))
    ck('3. beforeprint가 최신 입력값·금지 문자 정리 반영',
       n_list >= 1 and bp_title == '동명록_최경락_' + tail, bp_title)
    # afterprint가 늦게 와도(=모바일이 저장 직후 제목을 읽어도) 제목이 그대로여야 한다
    ctx.eval("window.__fire('afterprint')")
    ctx.eval('window.__flushTimers()')
    ap_title = str(ctx.eval('document.title'))
    ck('4. afterprint 뒤에도 제목 유지 (모바일 저장 파일명)', ap_title == bp_title, ap_title)
    # 이름을 비우면 동명록_나와 결이 같은 사람들
    ctx.eval("__els['#name'].value = ''; DONG_DEBUG.me().input.name = ''; window.__fire('beforeprint')")
    noname_title = str(ctx.eval('document.title'))
    ck('5. 이름 미입력 시 파일명 = 동명록_나와 결이 같은 사람들',
       noname_title == '동명록_' + tail, noname_title)
    # PDF 저장/인쇄 버튼 — 누르면 최신 이름으로 제목을 맞춘 뒤 window.print()를 부른다
    ctx.eval("__els['#name'].value = '검증'; DONG_DEBUG.me().input.name = '검증'")
    dl = json.loads(str(ctx.eval("JSON.stringify({has: !!(__els['#dlPdf'] && __els['#dlPdf'].__l && __els['#dlPdf'].__l.click)})")))
    printed = -1
    if dl['has']:
        ctx.eval("window.__printed = 0; __els['#dlPdf'].__l.click()")
        printed = int(str(ctx.eval('window.__printed')))
    after_btn = str(ctx.eval('document.title'))
    ctx.eval('window.__flushTimers()')
    after_btn2 = str(ctx.eval('document.title'))
    ck('6. PDF 버튼 → 최신 제목 설정 + window.print(), 출력 후에도 유지',
       dl['has'] is True and printed == 1 and
       after_btn == '동명록_검증_' + tail and after_btn2 == after_btn,
       str((dl['has'], printed, after_btn, after_btn2)))

    ok = True
    for name, res, extra in checks:
        print(('  OK  ' if res else '  FAIL') + ' ' + name + (('  — ' + extra) if extra and not res else ''))
        ok = ok and res
    print('결과:', 'PASS' if ok else 'FAIL')
    return 0 if ok else 1


if __name__ == '__main__':
    sys.exit(main())
