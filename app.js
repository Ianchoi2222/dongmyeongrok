/* 동명록 · 리포트 UI */
(function () {
  'use strict';

  var CATS = ['커리어 점프', '돈·사업', '인연·결혼', '새 식구·가족', '이직·이사', '합격·배움', '건강·브레이크·주의기'];
  var CAT_HINT = ['직책·수상·데뷔', '창업·계약·자산', '만남·혼인·이별', '출생·가족', '이적·이주·소속', '입학·자격·학위', '질병·사고·은퇴'];
  var FIELDS = ['정치·행정', '과학·학술', '기업·경영', '음악', '영화·방송', '문학·언론', '스포츠', '예술', '사회·활동', '종교', '기타'];

  var DAY_DESC = [
    '곧게 뻗는 큰 나무. 시작을 여는 힘과 명분을 중시합니다.',
    '유연하게 감아 오르는 덩굴. 관계와 적응으로 자기 자리를 만듭니다.',
    '태양처럼 환하게 드러내는 불. 존재 자체가 신호가 됩니다.',
    '촛불처럼 정밀하게 비추는 불. 섬세한 집중과 헌신이 강점입니다.',
    '큰 산처럼 버티는 흙. 맡은 자리를 지키는 신뢰가 무기입니다.',
    '기름진 밭의 흙. 사람을 길러내고 실속을 챙깁니다.',
    '단단한 쇠. 결단과 실행, 정면 승부에 강합니다.',
    '보석 같은 쇠. 정교함과 완성도로 승부합니다.',
    '큰 물. 흐름을 읽고 판을 키우는 힘이 있습니다.',
    '이슬비. 스며들어 쌓는 감각과 정보력이 강점입니다.'
  ];
  var EL_DESC = [
    '목(木)이 많은 편 — 성장·기획·확장의 기운이 앞섭니다.',
    '화(火)가 많은 편 — 표현·열정·드러남의 기운이 앞섭니다.',
    '토(土)가 많은 편 — 안정·중재·축적의 기운이 앞섭니다.',
    '금(金)이 많은 편 — 결단·정리·규율의 기운이 앞섭니다.',
    '수(水)가 많은 편 — 지혜·유연·정보의 기운이 앞섭니다.'
  ];
  var GOD_KEY = {
    '비견': '자립·경쟁', '겁재': '승부·동업', '식신': '생산·표현', '상관': '재능·돌파',
    '편재': '이동하는 재물·사업', '정재': '안정된 재물·계약', '편관': '책임·압박',
    '정관': '직책·평가', '편인': '전문성·변칙', '정인': '배움·보호'
  };
  var GOD_ADVICE = {
    '비겁': '내 힘으로 밀어붙이는 구간입니다. 동업·보증보다 단독 결단이 낫고, 체력 관리가 성과를 좌우합니다.',
    '식상': '표현과 생산이 늘어나는 구간입니다. 만들어 둔 것을 세상에 꺼내고, 말과 글로 성과를 남기기 좋습니다.',
    '재성': '돈과 사람이 오가는 구간입니다. 들어오는 것보다 새는 곳을 먼저 막고, 현금흐름 표를 하나 두세요.',
    '관성': '책임과 직책이 붙는 구간입니다. 규칙·평판·문서를 깔끔하게 관리하면 평가가 자산이 됩니다.',
    '인성': '배움과 회복의 구간입니다. 자격·공부·재정비에 쓰면 다음 구간의 판이 커집니다.'
  };

  var $ = function (s) { return document.querySelector(s); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); };

  var state = { sex: 'M', me: null, pool: null, match: null, stats: null };

  // ── 데이터 풀 준비 ──────────────────────────
  var POOL = (window.DONG_PEOPLE || []).map(function (a) {
    var ymd = a[2].split('-').map(Number);
    var pr = SAJU.profile(ymd[0], ymd[1], ymd[2], a[1]);
    return { n: a[0], s: a[1], b: a[2], q: a[3], f: a[4], e: a[5], y: ymd[0], m: ymd[1], d: ymd[2], pr: pr };
  });

  function dwOf(pr, age) {
    var L = pr.dw.list;
    if (age < L[0].fromAge) return null;
    for (var i = 0; i < L.length; i++) if (age >= L[i].fromAge && age < L[i].toAge) return L[i];
    return L[L.length - 1];
  }

  function eventGod(p, year) {
    var dw = dwOf(p.pr, year - p.y);
    return dw ? dw.god : null;
  }

  // ── 폼 ─────────────────────────────────────
  function initForm() {
    var hour = $('#hour');
    for (var h = 0; h < 24; h++) {
      var o = document.createElement('option');
      o.value = String(h); o.textContent = (h < 10 ? '0' : '') + h + '시';
      hour.appendChild(o);
    }
    hour.value = '';
    document.querySelectorAll('#sexSeg button').forEach(function (b) {
      b.addEventListener('click', function () {
        document.querySelectorAll('#sexSeg button').forEach(function (x) { x.classList.remove('on'); });
        b.classList.add('on'); state.sex = b.dataset.sex;
      });
    });
    var unk = $('#unknownTime'), hEl = $('#hour'), mEl = $('#minute');
    function sync() {
      var u = unk.checked;
      hEl.disabled = u; mEl.disabled = u;
      $('#timeReq').textContent = u ? '모름 가능' : '입력';
    }
    unk.addEventListener('change', sync); sync();

    $('#form').addEventListener('submit', function (ev) {
      ev.preventDefault();
      var bd = $('#birth').value;
      if (!bd) { $('#birth').focus(); return; }
      var p = bd.split('-').map(Number);
      var unknown = unk.checked || hEl.value === '';
      var input = {
        name: ($('#name').value || '').trim(), sex: state.sex,
        y: p[0], m: p[1], d: p[2],
        h: unknown ? 12 : +hEl.value, mi: unknown ? 0 : (+mEl.value || 0),
        unknown: unknown
      };
      run(input);
    });
  }

  // ── 분석 실행 ───────────────────────────────
  function run(input) {
    var me = SAJU.analyze(input);
    state.me = me;
    state.match = doMatch(me);
    state.stats = buildStats(me, state.match);
    render(me, state.match, state.stats);
    var rep = $('#report');
    rep.hidden = false;
    rep.classList.remove('fade-in');
    void rep.offsetWidth;
    rep.classList.add('fade-in');
    rep.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function doMatch(me) {
    var didx = me.p.didx, mb = me.p.mb, ds = me.p.ds, ys = me.p.ys, ms = me.p.ms;
    var t = { samju: [], dm: [], d: [], g: [] };
    POOL.forEach(function (p) {
      if (p.pr.ys === ys && p.pr.ms === ms && p.pr.didx === didx) t.samju.push(p);
      if (p.pr.didx === didx && p.pr.mb === mb) t.dm.push(p);
      if (p.pr.didx === didx) t.d.push(p);
      if (p.pr.ds === ds) t.g.push(p);
    });
    return t;
  }

  function countEvents(list) {
    return list.reduce(function (a, p) { return a + p.e.length; }, 0);
  }

  function buildStats(me, m) {
    // 표본 사다리: 일주·격국 → 일주 → 일간
    var pools = [
      { key: 'dm', label: '동일 일주·격국', list: m.dm },
      { key: 'd', label: '동일 일주', list: m.d },
      { key: 'g', label: '동일 일간', list: m.g }
    ];
    var chosen = null;
    for (var i = 0; i < pools.length; i++) {
      var n = countEvents(pools[i].list);
      if (pools[i].list.length >= 2 && n >= 8) { chosen = pools[i]; break; }
    }
    if (!chosen) chosen = pools[pools.length - 1];
    if (!chosen.list.length) chosen = pools[0];

    var god = me.current ? me.current.god : null;
    var godEl = god === null ? null : SAJU.GOD_EL[god];
    var all = [], sameGod = [];
    chosen.list.forEach(function (p) {
      p.e.forEach(function (ev) {
        var g = eventGod(p, ev[0]);
        var item = { p: p, y: ev[0], cat: ev[1], label: ev[2], age: ev[0] - p.y, god: g };
        all.push(item);
        if (godEl !== null && g !== null && SAJU.GOD_EL[g] === godEl) sameGod.push(item);
      });
    });

    function tally(list) {
      var c = [0, 0, 0, 0, 0, 0, 0];
      list.forEach(function (x) { c[x.cat] += 1; });
      return c;
    }
    var base = sameGod.length >= 4 ? sameGod : all;
    var useGod = sameGod.length >= 4;

    // 나이 근접 하이라이트
    var near = base.filter(function (x) { return Math.abs(x.age - me.age) <= 8; });

    return {
      pool: chosen, poolLabel: chosen.label, people: chosen.list.length,
      events: all.length, base: base, useGod: useGod, god: god, godEl: godEl,
      counts: tally(base), total: base.length,
      near: near, all: all, sameGod: sameGod,
      nearAge: all.filter(function (x) { return Math.abs(x.age - me.age) <= 5; }).length,
      nearAgeCat: tally(all.filter(function (x) { return Math.abs(x.age - me.age) <= 5; }))
    };
  }

  // ── 렌더 ────────────────────────────────────
  function pillarCard(label, pl, isDay, unknown) {
    if (!pl) {
      return '<div class="pillar unknown"><div class="plabel">' + label + '</div>' +
        '<div class="phan">미확인</div><div class="pko">출생시각 모름</div>' +
        '<div class="pgod">시주 제외 · 삼주 기준</div></div>';
    }
    return '<div class="pillar' + (isDay ? ' day' : '') + '">' +
      '<div class="plabel">' + label + '</div>' +
      '<div class="phan">' + SAJU.STEMS[pl.s] + SAJU.BRANCHES[pl.b] + '</div>' +
      '<div class="pko">' + SAJU.STEMS_KO[pl.s] + SAJU.BRANCHES_KO[pl.b] + '</div>' +
      '<div class="pgod">' + SAJU.GODS[pl.god] + '</div></div>';
  }

  function render(me, m, st) {
    var name = me.input.name || '이름 미입력';
    var pl = me.pillars;
    var sexTxt = me.input.sex === 'M' ? '남성' : '여성';
    var birthTxt = me.input.y + '.' + p2(me.input.m) + '.' + p2(me.input.d) +
      (me.unknown ? ' · 시각 미상' : ' · ' + p2(me.input.h) + ':' + p2(me.input.mi));
    var cur = me.current;

    var h = '';

    // ── 표지
    h += '<section class="cover">';
    h += '<div class="cover-top"><div><div class="cover-name">' + esc(name) + '</div>' +
      '<div class="cover-meta">' + birthTxt + ' · ' + sexTxt + ' · 만 ' + me.age + '세</div></div>' +
      '<div class="cover-badge">' + (me.unknown ? '삼주 기준 추정' : '사주 완성') + '</div></div>';
    h += '<div class="pillar-grid">' +
      pillarCard('年 년주', pl.year, false, false) +
      pillarCard('月 월주', pl.month, false, false) +
      pillarCard('日 일주', pl.day, true, false) +
      pillarCard('時 시주', pl.hour, false, me.unknown) + '</div>';

    h += '<div class="cover-notes">';
    if (me.unknown) {
      h += '<div class="note">출생시각을 모르므로 <b>낮 12시 기준 대표 일주 ' + SAJU.STEMS[pl.day.s] + SAJU.BRANCHES[pl.day.b] + '</b>로 표시했습니다. 본문 해석은 <b>삼주(년·월·일) 기준 추정</b>입니다.</div>';
      if (me.alt) {
        h += '<div class="note">자시 경계(23:00 이후)에 태어났다면 일주가 <b>' + SAJU.STEMS[me.alt.s] + SAJU.BRANCHES[me.alt.br] + '</b>일 수 있습니다.</div>';
      } else {
        h += '<div class="note">이 날은 시각이 23시를 넘겨도 일주가 바뀌지 않아, <b>일주는 확정</b>입니다. 달라지는 것은 시주뿐입니다.</div>';
      }
    } else {
      h += '<div class="note">출생시각이 반영되어 <b>사주 8자</b>가 모두 확정되었습니다. 일주는 ' + SAJU.STEMS[pl.day.s] + SAJU.BRANCHES[pl.day.b] + '입니다.</div>';
    }
    h += '<div class="note">월주 기준 절입: ' + (me.p.lastTerm ? '<b>' + me.p.lastTerm.label + '</b> (KST)' : '계산 범위 밖') + '. 연주는 입춘 절입으로 바뀝니다.</div>';
    h += '</div>';

    h += '<div class="cover-foot">';
    if (cur) h += '<span class="chip gold">현재 대운 ' + SAJU.STEMS[cur.s] + SAJU.BRANCHES[cur.br] + ' · ' + SAJU.GODS[cur.god] + '</span>';
    h += '<span class="chip">대운수 ' + me.daewoon.number + ' · ' + (me.daewoon.forward ? '순행' : '역행') + '</span>';
    h += '<span class="chip">' + me.daewoon.startDate + ' 대운 시작</span>';
    h += '<span class="chip">' + me.todayYear + '년 세운 ' + (function () { var s = SAJU.seun(me.todayYear); return SAJU.STEMS[s.s] + SAJU.BRANCHES[s.b]; })() + '</span>';
    h += '</div></section>';

    // ── 1. 원국
    h += '<section class="sec"><div class="sec-head"><span class="sec-num">01</span><h2>내 원국 한눈에</h2>' +
      '<div class="desc">일간 기질과 오행 분포. 통계·해석의 출발점입니다.</div></div>';
    h += '<div class="grid-2">';
    h += '<div class="card"><div class="el-bars">';
    var elTot = me.elements.reduce(function (a, b) { return a + b; }, 0);
    for (var i = 0; i < 5; i++) {
      var pct = Math.round(me.elements[i] / elTot * 100);
      h += '<div class="el-row"><div class="nm">' + SAJU.EL[i] + ' ' + SAJU.EL_KO[i] + '</div>' +
        '<div class="el-track"><div class="el-fill" style="width:' + Math.max(3, pct) + '%;background:' + SAJU.EL_COLOR[i] + '"></div></div>' +
        '<div class="val">' + pct + '%</div></div>';
    }
    h += '</div><div class="temper">' + dayTemper(me) + '</div></div>';
    h += '<div class="card"><div class="theory"><div class="src">Day Master</div>' +
      '<h3>' + SAJU.STEMS[me.p.ds] + ' ' + SAJU.STEMS_KO[me.p.ds] + '일간</h3>' +
      '<div class="sub">' + SAJU.EL[SAJU.STEM_EL[me.p.ds]] + ' · ' + (me.p.ds % 2 === 0 ? '양' : '음') + '간</div>' +
      '<p>' + DAY_DESC[me.p.ds] + '</p>' +
      '<div class="big">' + (me.eokbu.strong ? '신강(身强)' : '신약(身弱)') + ' · 지지 ' + Math.round(me.eokbu.score * 100) + '%</div>' +
      '<p>' + strengthText(me) + '</p></div></div>';
    h += '</div></section>';

    // ── 2. 세 이론
    h += '<section class="sec"><div class="sec-head"><span class="sec-num">02</span><h2>세 이론이 본 내 구조</h2>' +
      '<div class="desc">자평진전(격국) · 궁통보감(조후) · 억부(강약). 세 판정이 같은 오행을 지목할수록 해석이 안정됩니다.</div></div>';
    h += '<div class="grid-3">';
    h += '<div class="card theory"><div class="src">자평진전</div><h3>' + me.gyeokguk.name + '</h3>' +
      '<div class="sub">' + me.gyeokguk.basis + ' · ' + me.gyeokguk.stem + ' ' + me.gyeokguk.god + '</div>' +
      '<p>' + me.gyeokguk.desc + '</p>' +
      '<div class="big">격국 용신 ' + SAJU.EL[me.agreement.els[0]] + '</div></div>';

    h += '<div class="card theory"><div class="src">궁통보감</div><h3>조후용신 ' + SAJU.EL[me.johu.el] + ' ' + SAJU.EL_KO[me.johu.el] + '</h3>' +
      '<div class="sub">' + me.johu.label + ' · ' + me.johu.god + '</div>' +
      '<p>' + me.johu.note + '이 필요하다고 보는 고전 조후 판정입니다. 계절의 한난조습을 먼저 맞추는 축입니다.</p>' +
      '<div class="big">' + SAJU.EL[me.johu.el] + ' 기운 보강</div></div>';

    h += '<div class="card theory"><div class="src">억부</div><h3>용신 ' + SAJU.EL[me.eokbu.yong] + ' ' + SAJU.EL_KO[me.eokbu.yong] + '</h3>' +
      '<div class="sub">' + (me.eokbu.strong ? '신강' : '신약') + ' · 일간 지지 ' + Math.round(me.eokbu.score * 100) + '%</div>' +
      '<p>' + (me.eokbu.strong ? '일간이 강해 식상·재성·관성으로 힘을 빼는 쪽이 균형입니다.' : '일간이 약해 인성·비겁으로 힘을 보태는 쪽이 균형입니다.') + '</p>' +
      '<div class="big">희신 ' + SAJU.EL[SAJU.GENERATES[me.eokbu.yong]] + ' · 기신 ' + SAJU.EL[SAJU.CONTROLS[me.eokbu.yong]] + '</div></div>';
    h += '</div>';

    h += '<div class="card" style="margin-top:14px"><div class="agree">' +
      '<div class="agree-head"><span class="t">이론 합의 지수</span><span class="v">' + me.agreement.score + '%</span></div>' +
      '<div class="agree-track"><div class="agree-fill" style="width:' + me.agreement.score + '%"></div></div>' +
      '<div class="agree-note">' + me.agreement.note + ' — 격국 ' + SAJU.EL[me.agreement.els[0]] +
      ' · 조후 ' + SAJU.EL[me.agreement.els[1]] + ' · 억부 ' + SAJU.EL[me.agreement.els[2]] + '</div></div></div>';
    h += '</section>';

    // ── 3. 대운
    h += '<section class="sec"><div class="sec-head"><span class="sec-num">03</span><h2>10년 대운의 흐름</h2>' +
      '<div class="desc">' + (me.daewoon.forward ? '순행' : '역행') + ' · 대운수 ' + me.daewoon.number +
      (me.daewoon.months ? ' (약 ' + me.daewoon.months + '개월)' : '') + ' · ' + me.daewoon.startDate + ' 시작</div></div>';
    h += '<div class="dw-scroll">';
    me.daewoon.list.forEach(function (d) {
      var now = cur && cur.i === d.i;
      h += '<div class="dw' + (now ? ' now' : '') + '">' +
        '<div class="age">' + d.fromAge + '–' + d.toAge + '세</div>' +
        '<div class="gz">' + SAJU.STEMS[d.s] + SAJU.BRANCHES[d.br] + '</div>' +
        '<div class="godo">' + SAJU.GODS[d.god] + '</div>' +
        '<div class="yr">' + d.fromYear + '–' + d.toYear + '</div></div>';
    });
    h += '</div>';
    if (cur) {
      h += '<div class="card" style="margin-top:6px"><div class="theory"><div class="src">지금 지나는 대운</div>' +
        '<h3>' + SAJU.STEMS[cur.s] + SAJU.BRANCHES[cur.br] + ' · ' + SAJU.GODS[cur.god] + ' 대운</h3>' +
        '<div class="sub">' + GOD_KEY[SAJU.GODS[cur.god]] + ' · ' + cur.fromAge + '–' + cur.toAge + '세 (' + cur.fromYear + '–' + cur.toYear + ')</div>' +
        '<p>' + GOD_ADVICE[SAJU.GOD_EL[cur.god]] + '</p></div></div>';
    }
    h += '</section>';

    // ── 4. 세운
    h += '<section class="sec"><div class="sec-head"><span class="sec-num">04</span><h2>앞으로 5년 세운</h2>' +
      '<div class="desc">입춘 기준 연도별 간지와 일간 기준 십신. 해마다 겹치는 기운의 이름입니다.</div></div>';
    h += '<div class="card"><table class="table"><thead><tr><th>연도</th><th>세운</th><th>십신</th><th>키워드</th><th>나이</th></tr></thead><tbody>';
    for (var yy = me.todayYear; yy < me.todayYear + 5; yy++) {
      var s = SAJU.seun(yy);
      var god = SAJU.tenGod(me.p.ds, s.s);
      h += '<tr><td class="num">' + yy + '</td><td><b>' + SAJU.STEMS[s.s] + SAJU.BRANCHES[s.b] + '</b></td>' +
        '<td>' + SAJU.GODS[god] + '</td><td>' + GOD_KEY[SAJU.GODS[god]] + '</td><td class="num">' + (yy - me.input.y) + '세</td></tr>';
    }
    h += '</tbody></table></div></section>';

    // ── 5. 동명 통계
    h += renderDong(me, m, st);

    // ── 6. 조언
    h += '<section class="sec"><div class="sec-head"><span class="sec-num">06</span><h2>지금 구간 사용법</h2>' +
      '<div class="desc">대운·세운·실존 인물 통계를 겹쳐 정리한 실행 메모입니다.</div></div>';
    h += '<div class="card advice">' + adviceRows(me, st) + '</div></section>';

    // ── 다운로드
    h += '<div class="actions">' +
      '<button class="btn" id="dlPptx"><span class="ic">⤓</span> PPTX 리포트</button>' +
      '<button class="btn ghost" id="dlPdf"><span class="ic">⎙</span> PDF 저장 / 인쇄</button></div>' +
      '<div class="build-status" id="buildStatus">PPTX는 7장 슬라이드로 생성됩니다.</div>';

    h += '<div class="print-only"><div style="font-size:8pt;color:#777;margin-top:10px">본 리포트는 고전 명리학 규칙과 공개된 실존 인물 데이터(Wikidata)를 대조한 참고용 콘텐츠입니다. 미래를 단정하지 않습니다.</div></div>';

    $('#report').innerHTML = h;

    $('#dlPptx').addEventListener('click', function () { buildPptx(me, m, st); });
    $('#dlPdf').addEventListener('click', function () { window.print(); });
  }

  function renderDong(me, m, st) {
    var cur = me.current;
    var who = poolWho(st);
    var h = '<section class="sec"><div class="sec-head"><span class="sec-num">05</span><h2>' + who + ' 실존 인물들</h2>' +
      '<div class="desc">공개 기록으로 생년월일과 사건 연도가 확인되는 인물 ' + POOL.length + '명 · 사건 ' +
      POOL.reduce(function (a, p) { return a + p.e.length; }, 0) + '건과 대조했습니다.</div></div>';

    h += '<div class="match-ladder">';
    var lad = [
      { lb: '동일 삼주<br>년·월·일', v: m.samju.length, hot: false },
      { lb: '동일 일주·격국<br>(일주+월지)', v: m.dm.length, hot: st.pool.key === 'dm' },
      { lb: '동일 일주<br>(같은 60갑자)', v: m.d.length, hot: st.pool.key === 'd' },
      { lb: '동일 일간<br>(같은 천간)', v: m.g.length, hot: st.pool.key === 'g' }
    ];
    lad.forEach(function (x) {
      h += '<div class="ladder' + (x.hot ? ' hot' : '') + '"><div class="lb">' + x.lb + '</div>' +
        '<div class="lv">' + x.v + '<span>명</span></div></div>';
    });
    h += '</div>';
    h += '<div class="note" style="margin:12px 0 0">8자 완전 일치(시주까지)는 공개 인물의 <b>출생시각 기록이 거의 없어</b> 판정하지 않습니다. 대신 지금 내 대운과 <b>같은 십신 흐름</b>을 지난 표본으로 통계를 냅니다.</div>';

    // 통계 카드
    h += '<div class="card" style="margin-top:16px">';
    h += '<div class="stat-head"><div><h3>' +
      (st.useGod ? (st.godEl + ' 흐름 대운에서 겪은 사건') : '표본 전체 사건 분포') +
      '</h3><div class="sample">표본 ' + st.people + '명 · ' + st.poolLabel + ' · 사건 ' + st.total + '건</div></div>' +
      '<div class="sample">' + (st.useGod ? '내 대운 ' + SAJU.STEMS[cur.s] + SAJU.BRANCHES[cur.br] + ' ' + SAJU.GODS[cur.god] + '(' + st.godEl + ')와 같은 ' + st.godEl + ' 대운 구간만 집계' : '같은 흐름 표본이 적어 전체 구간으로 집계') + '</div></div>';

    h += '<div class="cat-rows">';
    var max = Math.max.apply(null, st.counts.concat([1]));
    for (var i = 0; i < 7; i++) {
      var c = st.counts[i];
      var pct = st.total ? Math.round(c / st.total * 100) : 0;
      h += '<div class="cat-row"><div class="cn">' + CATS[i] + '</div>' +
        '<div class="ct"><div class="cf" style="width:' + (c ? Math.max(6, c / max * 100) : 0) + '%">' + (c ? c : '') + '</div></div>' +
        '<div class="cv">' + pct + '%</div></div>';
    }
    h += '</div>';
    h += '<div class="note" style="margin-top:14px;border-top:1px solid #EFE9DD;padding-top:12px">' +
      (st.nearAge
        ? '같은 표본의 <b>내 나이대(±5세)</b> 사건은 ' + st.nearAge + '건입니다. 이 나이대에서 가장 많았던 분류는 <b>' +
          CATS[topCatOf(st.nearAgeCat)] + '</b>(' + st.nearAgeCat[topCatOf(st.nearAgeCat)] + '건)입니다.'
        : '같은 표본에서 <b>내 나이대(±5세)</b>에 남은 사건 기록은 아직 없습니다. 표본이 젊은 편이라, 통계는 <b>대운 흐름</b> 기준으로만 읽어 주세요.') +
      '</div>';
    h += '</div>';

    // 사건 리스트
    var list = pickDiverse(st.base, me.age, 12, 2);
    if (list.length) {
      h += '<div class="card" style="margin-top:14px"><div class="stat-head"><h3 style="font-size:16px">실제로 있었던 일</h3>' +
        '<div class="sample">내 나이(' + me.age + '세)와 가까운 순</div></div><div class="event-list">';
      list.forEach(function (x) {
        h += '<div class="event"><div class="who">' + esc(x.p.n) +
          '<small>' + x.y + '년 · ' + x.age + '세 · ' + FIELDS[x.p.f] + '</small></div>' +
          '<div class="what">' + esc(x.label) + '</div><div class="tags">' +
          '<span class="tag cat">' + CATS[x.cat] + '</span>' +
          (x.god !== null ? '<span class="tag">' + SAJU.GODS[x.god] + ' 대운</span>' : '') +
          '</div></div>';
      });
      h += '</div></div>';
    }

    // 인물 카드
    var people = st.pool.list.slice().sort(function (a, b) { return b.e.length - a.e.length; }).slice(0, 6);
    if (people.length) {
      h += '<div class="people">';
      people.forEach(function (p) {
        h += '<div class="person"><div class="pn">' + esc(p.n) + '</div>' +
          '<div class="pd">' + p.b.replace(/-/g, '.') + ' · ' + (p.s === 'M' ? '남' : '여') + ' · ' + FIELDS[p.f] + '</div>' +
          '<div class="pz">' + SAJU.STEMS[p.pr.ys] + SAJU.BRANCHES[p.pr.yb] + ' · ' +
          SAJU.STEMS[p.pr.ms] + SAJU.BRANCHES[p.pr.mb] + ' · ' +
          SAJU.STEMS[p.pr.ds] + SAJU.BRANCHES[p.pr.didx % 12] + '</div>' +
          '<div class="pf">사건 ' + p.e.length + '건 · <a href="' + srcUrl(p) + '" target="_blank" rel="noopener">출처</a></div></div>';
      });
      h += '</div>';
    } else {
      h += '<div class="card" style="margin-top:14px"><div class="note">이 사주와 겹치는 공개 인물이 데이터셋에 아직 없습니다. 동일 일간 표본으로 통계를 대신했습니다.</div></div>';
    }
    h += '</section>';
    return h;
  }

  function pickDiverse(items, age, max, perPerson) {
    var sorted = items.slice().sort(function (a, b) {
      return Math.abs(a.age - age) - Math.abs(b.age - age);
    });
    var count = {}, out = [];
    sorted.forEach(function (x) {
      var k = x.p.q + '|' + x.p.n;
      if ((count[k] || 0) >= perPerson) return;
      if (out.length >= max) return;
      count[k] = (count[k] || 0) + 1;
      out.push(x);
    });
    return out;
  }

  function poolWho(st) {
    return st.pool.key === 'dm' ? '나와 같은 일주·격국인' : st.pool.key === 'd' ? '나와 같은 일주인' : '나와 같은 일간인';
  }

  function srcUrl(p) {
    if (String(p.q).indexOf('ko:') === 0) return 'https://ko.wikipedia.org/wiki/' + encodeURIComponent(String(p.q).slice(3));
    return 'https://www.wikidata.org/wiki/' + p.q;
  }

  function topCatOf(arr) {
    var k = 0;
    for (var i = 1; i < arr.length; i++) if (arr[i] > arr[k]) k = i;
    return k;
  }

  function dayTemper(me) {
    var top = 0;
    for (var i = 1; i < 5; i++) if (me.elements[i] > me.elements[top]) top = i;
    var low = 0;
    for (var j = 1; j < 5; j++) if (me.elements[j] < me.elements[low]) low = j;
    return '<b>' + EL_DESC[top] + '</b> 상대적으로 ' + SAJU.EL[low] + '(' + SAJU.EL_KO[low] + ')이 적어 ' +
      ['기획력', '표현력', '안정감', '결단력', '유연함'][low] + '을 의식적으로 보태면 균형이 잡힙니다. ' +
      '일간은 ' + SAJU.STEMS[me.p.ds] + ' ' + SAJU.STEMS_KO[me.p.ds] + ' — ' + DAY_DESC[me.p.ds];
  }

  function strengthText(me) {
    return me.eokbu.strong
      ? '월령과 지지의 힘이 일간에 실려 있습니다. 힘이 넘칠 때는 새 일을 벌이기보다 이미 벌인 일을 수확하는 편이 이득입니다.'
      : '월령의 힘이 일간을 누르는 구조입니다. 혼자 밀어붙이기보다 배움·동료·시스템에 기대는 편이 성과가 큽니다.';
  }

  function adviceRows(me, st) {
    var cur = me.current;
    var rows = [];
    if (cur) rows.push(['一', GOD_ADVICE[SAJU.GOD_EL[cur.god]] + ' (' + SAJU.GODS[cur.god] + ' 대운)']);
    var topCat = 0;
    for (var i = 1; i < 7; i++) if (st.counts[i] > st.counts[topCat]) topCat = i;
    if (st.total) {
      rows.push(['二', '같은 표본에서 가장 많이 나타난 사건은 <b>' + CATS[topCat] + '</b>(' +
        Math.round(st.counts[topCat] / st.total * 100) + '%)입니다. 이 구간에 ' + CAT_HINT[topCat] +
        ' 이슈가 겹칠 확률이 상대적으로 높았습니다.']);
    }
    var y = SAJU.seun(me.todayYear);
    var g = SAJU.tenGod(me.p.ds, y.s);
    rows.push(['三', me.todayYear + '년 세운은 ' + SAJU.STEMS[y.s] + SAJU.BRANCHES[y.b] + ' · ' +
      SAJU.GODS[g] + ' — ' + GOD_KEY[SAJU.GODS[g]] + '. 대운의 ' + (cur ? SAJU.GODS[cur.god] : '흐름') + ' 위에 겹치는 한 해입니다.']);
    rows.push(['四', '이론 합의 지수 ' + me.agreement.score + '% — ' + me.agreement.note + '. 합의가 낮을수록 해석이 갈리는 사주이므로 단정하지 말고 두 흐름을 함께 보세요.']);
    return rows.map(function (r) { return '<div class="row"><div class="k">' + r[0] + '</div><div>' + r[1] + '</div></div>'; }).join('');
  }

  function p2(n) { return (n < 10 ? '0' : '') + n; }

  // ── PPTX ────────────────────────────────────
  function buildPptx(me, m, st) {
    var status = $('#buildStatus');
    try {
      if (typeof PptxGenJS === 'undefined') throw new Error('PPTX 라이브러리를 불러오지 못했습니다.');
      status.className = 'build-status';
      status.textContent = '슬라이드를 만드는 중…';

      var pptx = new PptxGenJS();
      pptx.layout = 'LAYOUT_16x9';
      var NAVY = '162238', GOLD = 'B8924A', IVORY = 'FAF7F2', GRAY = '6E6A62', LINE = 'E6DFD2';
      var name = me.input.name || '이름 미입력';
      var F = 'Malgun Gothic';

      function bg(slide, color) { slide.background = { color: color || IVORY }; }
      function head(slide, num, title, sub) {
        slide.addText(num, { x: 0.5, y: 0.35, w: 0.6, h: 0.3, fontSize: 10, color: GOLD, fontFace: F, charSpacing: 3 });
        slide.addText(title, { x: 0.5, y: 0.6, w: 8.4, h: 0.5, fontSize: 22, bold: true, color: NAVY, fontFace: F });
        if (sub) slide.addText(sub, { x: 0.5, y: 1.08, w: 8.4, h: 0.3, fontSize: 9, color: GRAY, fontFace: F });
        slide.addShape(pptx.ShapeType.rect, { x: 0.5, y: 1.42, w: 9, h: 0.012, fill: { color: LINE }, line: { color: LINE, width: 0 } });
      }

      // 1. 표지
      var s1 = pptx.addSlide(); bg(s1, IVORY);
      s1.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: 10, h: 0.07, fill: { color: GOLD } });
      s1.addText('同命錄  ·  DONGMYEONGROK', { x: 0.7, y: 0.65, w: 8.8, h: 0.3, fontSize: 10, color: GOLD, fontFace: F, charSpacing: 4 });
      s1.addText(name, { x: 0.7, y: 1.05, w: 8.8, h: 0.7, fontSize: 34, bold: true, color: NAVY, fontFace: F });
      s1.addText(me.input.y + '.' + p2(me.input.m) + '.' + p2(me.input.d) + '  ·  ' +
        (me.input.sex === 'M' ? '남성' : '여성') + '  ·  만 ' + me.age + '세' +
        (me.unknown ? '  ·  출생시각 미상(삼주 기준)' : ''), { x: 0.7, y: 1.75, w: 8.8, h: 0.3, fontSize: 11, color: GRAY, fontFace: F });

      var labels = ['年 년주', '月 월주', '日 일주', '時 시주'];
      var pls = [me.pillars.year, me.pillars.month, me.pillars.day, me.pillars.hour];
      for (var i = 0; i < 4; i++) {
        var x = 0.7 + i * 2.18;
        s1.addShape(pptx.ShapeType.roundRect, { x: x, y: 2.35, w: 1.95, h: 1.65, fill: { color: i === 2 ? 'FFFCF4' : 'FFFFFF' }, line: { color: i === 2 ? GOLD : LINE, width: 1 }, rectRadius: 0.06 });
        s1.addText(labels[i], { x: x, y: 2.45, w: 1.95, h: 0.25, fontSize: 8.5, color: GRAY, align: 'center', fontFace: F });
        if (pls[i]) {
          s1.addText(SAJU.STEMS[pls[i].s] + SAJU.BRANCHES[pls[i].b], { x: x, y: 2.7, w: 1.95, h: 0.75, fontSize: 30, bold: true, color: NAVY, align: 'center', fontFace: F });
          s1.addText(SAJU.STEMS_KO[pls[i].s] + SAJU.BRANCHES_KO[pls[i].b] + ' · ' + SAJU.GODS[pls[i].god], { x: x, y: 3.45, w: 1.95, h: 0.25, fontSize: 9, color: GRAY, align: 'center', fontFace: F });
        } else {
          s1.addText('미확인', { x: x, y: 2.75, w: 1.95, h: 0.6, fontSize: 18, color: 'A9A395', align: 'center', fontFace: F });
          s1.addText('출생시각 모름', { x: x, y: 3.45, w: 1.95, h: 0.25, fontSize: 8, color: 'A9A395', align: 'center', fontFace: F });
        }
      }
      var cur = me.current;
      s1.addText((cur ? '현재 대운 ' + SAJU.STEMS[cur.s] + SAJU.BRANCHES[cur.br] + ' · ' + SAJU.GODS[cur.god] + '   |   ' : '') +
        '격국 ' + me.gyeokguk.name + children2(me), { x: 0.7, y: 4.25, w: 8.8, h: 0.3, fontSize: 11, color: NAVY, fontFace: F });
      s1.addText('본 리포트는 고전 명리학 규칙과 공개된 실존 인물 데이터를 대조한 참고용 콘텐츠입니다.', { x: 0.7, y: 4.95, w: 8.8, h: 0.25, fontSize: 7.5, color: GRAY, fontFace: F });

      // 2. 원국
      var s2 = pptx.addSlide(); bg(s2);
      head(s2, '01', '내 원국 한눈에', '일간 기질과 오행 분포');
      var elTot = me.elements.reduce(function (a, b) { return a + b; }, 0);
      for (var e = 0; e < 5; e++) {
        var pct = Math.round(me.elements[e] / elTot * 100);
        var y0 = 1.7 + e * 0.42;
        s2.addText(SAJU.EL[e] + ' ' + SAJU.EL_KO[e], { x: 0.5, y: y0, w: 0.9, h: 0.3, fontSize: 10, color: GRAY, fontFace: F });
        s2.addShape(pptx.ShapeType.rect, { x: 1.45, y: y0 + 0.08, w: 3.6, h: 0.16, fill: { color: 'EFE9DD' } });
        s2.addShape(pptx.ShapeType.rect, { x: 1.45, y: y0 + 0.08, w: 3.6 * pct / 100, h: 0.16, fill: { color: SAJU.EL_COLOR[e].replace('#', '') } });
        s2.addText(pct + '%', { x: 5.1, y: y0, w: 0.6, h: 0.3, fontSize: 9, color: NAVY, fontFace: F });
      }
      s2.addText(SAJU.STEMS[me.p.ds] + ' ' + SAJU.STEMS_KO[me.p.ds] + '일간 · ' + (me.eokbu.strong ? '신강' : '신약'),
        { x: 6, y: 1.65, w: 3.5, h: 0.35, fontSize: 14, bold: true, color: NAVY, fontFace: F });
      s2.addText(DAY_DESC[me.p.ds], { x: 6, y: 2.05, w: 3.5, h: 1.0, fontSize: 10, color: GRAY, fontFace: F, lineSpacingMultiple: 1.2 });
      s2.addText(strengthText(me), { x: 6, y: 3.05, w: 3.5, h: 1.2, fontSize: 10, color: GRAY, fontFace: F, lineSpacingMultiple: 1.2 });

      // 3. 세 이론
      var s3 = pptx.addSlide(); bg(s3);
      head(s3, '02', '세 이론이 본 내 구조', '자평진전 · 궁통보감 · 억부');
      var cards = [
        ['자평진전', me.gyeokguk.name, me.gyeokguk.basis + ' · ' + me.gyeokguk.god, '격국 용신 ' + SAJU.EL[me.agreement.els[0]]],
        ['궁통보감', '조후용신 ' + SAJU.EL[me.johu.el], me.johu.god + ' · ' + me.johu.label.replace('궁통보감 ', ''), me.johu.note],
        ['억부', '용신 ' + SAJU.EL[me.eokbu.yong], (me.eokbu.strong ? '신강' : '신약') + ' · 지지 ' + Math.round(me.eokbu.score * 100) + '%',
          '희신 ' + SAJU.EL[SAJU.GENERATES[me.eokbu.yong]] + ' · 기신 ' + SAJU.EL[SAJU.CONTROLS[me.eokbu.yong]]]
      ];
      cards.forEach(function (c, i) {
        var x = 0.5 + i * 3.1;
        s3.addShape(pptx.ShapeType.roundRect, { x: x, y: 1.7, w: 2.9, h: 2.1, fill: { color: 'FFFFFF' }, line: { color: LINE, width: 1 }, rectRadius: 0.06 });
        s3.addText(c[0], { x: x + 0.2, y: 1.8, w: 2.5, h: 0.25, fontSize: 8.5, color: GOLD, fontFace: F, charSpacing: 2 });
        s3.addText(c[1], { x: x + 0.2, y: 2.05, w: 2.5, h: 0.45, fontSize: 16, bold: true, color: NAVY, fontFace: F });
        s3.addText(c[2], { x: x + 0.2, y: 2.5, w: 2.5, h: 0.3, fontSize: 8.5, color: GRAY, fontFace: F });
        s3.addText(c[3], { x: x + 0.2, y: 2.9, w: 2.5, h: 0.8, fontSize: 9.5, color: '2B3A55', fontFace: F, lineSpacingMultiple: 1.15 });
      });
      s3.addText('이론 합의 지수 ' + me.agreement.score + '%', { x: 0.5, y: 4.05, w: 4, h: 0.35, fontSize: 14, bold: true, color: NAVY, fontFace: F });
      s3.addShape(pptx.ShapeType.rect, { x: 0.5, y: 4.45, w: 4.5, h: 0.12, fill: { color: 'EFE9DD' } });
      s3.addShape(pptx.ShapeType.rect, { x: 0.5, y: 4.45, w: 4.5 * me.agreement.score / 100, h: 0.12, fill: { color: GOLD } });
      s3.addText(me.agreement.note + ' — 격국 ' + SAJU.EL[me.agreement.els[0]] + ' · 조후 ' + SAJU.EL[me.agreement.els[1]] + ' · 억부 ' + SAJU.EL[me.agreement.els[2]],
        { x: 5.3, y: 4.05, w: 4.2, h: 0.6, fontSize: 8.5, color: GRAY, fontFace: F });

      // 4. 대운
      var s4 = pptx.addSlide(); bg(s4);
      head(s4, '03', '10년 대운의 흐름', (me.daewoon.forward ? '순행' : '역행') + ' · 대운수 ' + me.daewoon.number + ' · ' + me.daewoon.startDate + ' 시작');
      me.daewoon.list.forEach(function (d, i) {
        var col = i % 5, row = Math.floor(i / 5);
        var x = 0.5 + col * 1.84, y = 1.7 + row * 1.45;
        var now = cur && cur.i === d.i;
        s4.addShape(pptx.ShapeType.roundRect, { x: x, y: y, w: 1.7, h: 1.2, fill: { color: now ? NAVY : 'FFFFFF' }, line: { color: now ? NAVY : LINE, width: 1 }, rectRadius: 0.06 });
        s4.addText(d.fromAge + '–' + d.toAge + '세', { x: x, y: y + 0.08, w: 1.7, h: 0.22, fontSize: 8, color: now ? 'D9C49B' : GRAY, align: 'center', fontFace: F });
        s4.addText(SAJU.STEMS[d.s] + SAJU.BRANCHES[d.br], { x: x, y: y + 0.3, w: 1.7, h: 0.4, fontSize: 18, bold: true, color: now ? 'FAF7F2' : NAVY, align: 'center', fontFace: F });
        s4.addText(SAJU.GODS[d.god], { x: x, y: y + 0.72, w: 1.7, h: 0.22, fontSize: 9, color: now ? 'D9C49B' : GRAY, align: 'center', fontFace: F });
        s4.addText(d.fromYear + '–' + d.toYear, { x: x, y: y + 0.94, w: 1.7, h: 0.2, fontSize: 7.5, color: now ? 'D9C49B' : GRAY, align: 'center', fontFace: F });
      });
      if (cur) s4.addText(GOD_ADVICE[SAJU.GOD_EL[cur.god]], { x: 0.5, y: 4.55, w: 9, h: 0.5, fontSize: 9.5, color: '2B3A55', fontFace: F });

      // 5. 동명 통계
      var s5 = pptx.addSlide(); bg(s5);
      head(s5, '04', poolWho(st) + ' 실존 인물 통계',
        '표본 ' + st.people + '명(' + st.poolLabel + ') · 사건 ' + st.total + '건' + (st.useGod ? ' · ' + SAJU.GODS[st.god] + ' 대운 구간' : ''));
      var mx = Math.max.apply(null, st.counts.concat([1]));
      for (var c2 = 0; c2 < 7; c2++) {
        var y2 = 1.7 + c2 * 0.42;
        s5.addText(CATS[c2], { x: 0.5, y: y2, w: 1.7, h: 0.3, fontSize: 9, color: '2B3A55', fontFace: F });
        s5.addShape(pptx.ShapeType.rect, { x: 2.3, y: y2 + 0.07, w: 4.4, h: 0.18, fill: { color: 'EFE9DD' } });
        if (st.counts[c2]) s5.addShape(pptx.ShapeType.rect, { x: 2.3, y: y2 + 0.07, w: 4.4 * st.counts[c2] / mx, h: 0.18, fill: { color: GOLD } });
        s5.addText(st.counts[c2] + '건 (' + (st.total ? Math.round(st.counts[c2] / st.total * 100) : 0) + '%)',
          { x: 6.8, y: y2, w: 1.4, h: 0.3, fontSize: 9, color: GRAY, fontFace: F });
      }
      s5.addText('8자 완전 일치는 공개 인물의 출생시각 기록 부재로 판정하지 않습니다.', { x: 0.5, y: 4.7, w: 9, h: 0.3, fontSize: 8, color: GRAY, fontFace: F });

      // 6. 사건
      var s6 = pptx.addSlide(); bg(s6);
      head(s6, '05', '실제로 있었던 일', '내 나이와 가까운 순');
      var rows = [['인물', '연도·나이', '사건', '분류']];
      pickDiverse(st.base, me.age, 8, 2).forEach(function (x) {
        rows.push([x.p.n, x.y + ' · ' + x.age + '세', x.label, CATS[x.cat]]);
      });
      s6.addTable(rows.map(function (r, i) {
        return r.map(function (c) {
          return { text: c, options: { fontSize: i === 0 ? 8 : 9, bold: i === 0, color: i === 0 ? GRAY : '2B3A55', fontFace: F, fill: i % 2 ? 'FFFFFF' : 'FDFBF6' } };
        });
      }), { x: 0.5, y: 1.65, w: 9, colW: [1.7, 1.3, 4.6, 1.4], border: { type: 'solid', color: LINE, pt: 0.5 } });

      // 7. 마무리
      var s7 = pptx.addSlide(); bg(s7, NAVY);
      s7.addText('同命錄', { x: 0.7, y: 1.2, w: 8.6, h: 0.6, fontSize: 30, bold: true, color: 'FAF7F2', fontFace: F });
      s7.addText(name + '님의 리포트', { x: 0.7, y: 1.85, w: 8.6, h: 0.4, fontSize: 14, color: 'D9C49B', fontFace: F });
      s7.addText('본 리포트는 고전 명리학 규칙(자평진전·궁통보감·억부)과 공개된 실존 인물 데이터(Wikidata·위키백과)를 대조한 참고용 콘텐츠입니다.\n' +
        '통계는 같은 사주·같은 십신 흐름의 표본에서 관찰된 사건 분포이며, 개인의 미래를 예측하거나 단정하지 않습니다.\n' +
        '의료·투자·법률 등 중요한 판단의 근거로 사용할 수 없습니다.\n\n' +
        '데이터 출처: Wikidata (CC0) · 절입시각: 한국천문연구원 달력자료 대조',
        { x: 0.7, y: 2.55, w: 8.4, h: 2.0, fontSize: 10, color: 'E8E2D6', fontFace: F, lineSpacingMultiple: 1.35 });

      var fname = '동명록_' + (me.input.name || '리포트') + '_' + me.input.y + p2(me.input.m) + p2(me.input.d) + '.pptx';
      pptx.writeFile({ fileName: fname }).then(function () {
        status.textContent = 'PPTX 파일이 생성되었습니다 · ' + fname;
      }).catch(function (e) {
        status.className = 'build-status err';
        status.textContent = 'PPTX 생성 실패: ' + e.message;
      });
    } catch (err) {
      var el = $('#buildStatus');
      el.className = 'build-status err';
      el.textContent = 'PPTX 생성 실패: ' + err.message;
    }
  }

  function children2(me) { return ''; }

  // ── 부트 ───────────────────────────────────
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initForm);
  else initForm();

  // 테스트용 훅 (브라우저 화면에는 영향 없음)
  window.DONG_DEBUG = {
    run: run, doMatch: doMatch, buildStats: buildStats, render: render,
    pool: POOL, analyze: function (i) { return SAJU.analyze(i); }
  };
})();
