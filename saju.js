/* 동명록 · 만세력 계산 엔진 (순수 JS)
 * - 24절기 절입시(분 단위) 기반 년주·월주, 60갑자 일주, 시주
 * - 순행/역행 대운수 1~10, 10년 대운 10개, 연도별 세운
 * - 자평진전 격국 / 궁통보감 조후 / 억부 용신 고정 룰 테이블
 * 시각은 모두 'KST 벽시계'를 UTC로 옮긴 합성 타임스탬프로 계산해 브라우저 시간대와 무관합니다.
 */
(function (global) {
  'use strict';

  var STEMS = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
  var STEMS_KO = ['갑', '을', '병', '정', '무', '기', '경', '신', '임', '계'];
  var BRANCHES = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
  var BRANCHES_KO = ['자', '축', '인', '묘', '진', '사', '오', '미', '신', '유', '술', '해'];
  var STEM_EL = [0, 0, 1, 1, 2, 2, 3, 3, 4, 4];
  var BRANCH_EL = [4, 2, 0, 0, 2, 1, 1, 2, 3, 3, 2, 4];
  var EL = ['木', '火', '土', '金', '水'];
  var EL_KO = ['목', '화', '토', '금', '수'];
  var EL_COLOR = ['#4E7350', '#B04A32', '#8A6A3B', '#8D8D84', '#2F5B7C'];
  var GENERATES = [1, 2, 3, 4, 0];
  var CONTROLS = [2, 3, 4, 0, 1];
  var GODS = ['비견', '겁재', '식신', '상관', '편재', '정재', '편관', '정관', '편인', '정인'];
  var GOD_EL = ['비겁', '비겁', '식상', '식상', '재성', '재성', '관성', '관성', '인성', '인성'];

  // 지장간 (여기 → 중기 → 정기)
  // 지장간 — 여기 → 중기 → 정기 순 (마지막이 월지 본기)
  var JIJANGAN = [
    ['壬', '癸'], ['癸', '辛', '己'], ['戊', '丙', '甲'], ['甲', '乙'],
    ['乙', '癸', '戊'], ['戊', '庚', '丙'], ['丁', '己'], ['丁', '乙', '己'],
    ['戊', '壬', '庚'], ['辛'], ['辛', '丁', '戊'], ['壬', '甲']
  ];
  var JIJANGAN_W = [
    [0.3, 1], [0.2, 0.3, 0.5], [0.2, 0.3, 0.5], [0.4, 0.6],
    [0.3, 0.3, 0.4], [0.2, 0.3, 0.5], [0.4, 0.6], [0.2, 0.2, 0.6],
    [0.1, 0.3, 0.6], [1], [0.2, 0.3, 0.5], [0.3, 0.7]
  ];
  var TERM_NAMES = ['소한', '대한', '입춘', '우수', '경칩', '춘분', '청명', '곡우', '입하', '소만', '망종', '하지',
    '소서', '대서', '입추', '처서', '백로', '추분', '한로', '상강', '입동', '소설', '대설', '동지'];

  var GYEOK_NAME = { '비견': '건록격', '겁재': '양인격', '식신': '식신격', '상관': '상관격', '편재': '편재격',
    '정재': '정재격', '편관': '편관격', '정관': '정관격', '편인': '편인격', '정인': '정인격' };
  var GYEOK_DESC = {
    '건록격': '월지가 일간과 같은 기운으로, 자기 힘으로 서는 자립형 구조입니다.',
    '양인격': '월지 겁재의 강한 추진력. 결단과 승부처에서 힘이 나는 구조입니다.',
    '식신격': '일간이 생하는 식신이 월령에 자리해, 표현과 생산으로 먹고사는 구조입니다.',
    '상관격': '재능과 표현이 월령에 강하게 드러난 구조. 틀을 깨는 재주가 있습니다.',
    '편재격': '움직이는 재물과 사람을 다루는 월령 구조입니다.',
    '정재격': '한 우물의 안정된 재물을 쌓는 월령 구조입니다.',
    '편관격': '압박과 책임을 통해 단련되는 월령 구조입니다.',
    '정관격': '질서와 직책으로 인정받는 월령 구조입니다.',
    '편인격': '남다른 감각과 전문성이 월령에 자리한 구조입니다.',
    '정인격': '배움과 보호가 월령에 자리한 구조입니다.'
  };
  // 궁통보감 조후용신 (천간 10 × 월지 12, 주 용신 오행 인덱스)
  // 월지 순서: 子丑寅卯辰巳午未申酉戌亥
  var JOHU_EL = [
    [1, 1, 1, 1, 4, 4, 4, 4, 3, 3, 3, 1],  // 甲 木
    [1, 1, 1, 4, 4, 4, 4, 4, 1, 4, 4, 1],  // 乙 木
    [4, 4, 4, 4, 4, 4, 4, 4, 0, 0, 4, 4],  // 丙 火
    [0, 3, 0, 0, 4, 0, 0, 0, 0, 0, 0, 0],  // 丁 火
    [1, 1, 0, 0, 4, 4, 1, 1, 0, 0, 1, 1],  // 戊 土
    [1, 0, 1, 4, 4, 4, 1, 1, 1, 1, 1, 1],  // 己 土
    [1, 3, 0, 4, 4, 3, 3, 3, 0, 3, 3, 1],  // 庚 金
    [2, 4, 4, 4, 4, 4, 4, 4, 4, 4, 1, 1],  // 辛 金
    [3, 2, 0, 4, 4, 3, 2, 0, 0, 2, 2, 1],  // 壬 水
    [3, 3, 1, 3, 3, 3, 3, 3, 3, 3, 1, 1]   // 癸 水
  ];
  var JOHU_NOTE = ['겨울·봄 초의 한기를 데우는 불', '찬 기운을 덥히는 불', '여름의 열을 식히는 물',
    '메마른 금을 윤내는 물', '물을 막고 흙을 다지는 기운', '마른 흙에 물을 대는 기운',
    '봄의 목을 다듬는 불', '찬 금을 녹이는 불', '물을 담는 흙', '얼어붙은 물을 푸는 불'];

  // ── 절기 테이블 ─────────────────────────────
  var TERMS = {};
  (function () {
    var raw = global.DONG_TERMS || '';
    raw.split(';').forEach(function (seg) {
      var i = seg.indexOf(':');
      if (i < 0) return;
      TERMS[+seg.slice(0, i)] = seg.slice(i + 1);
    });
  })();

  function termMinutes(year, k) {
    var row = TERMS[year];
    if (!row) return null;
    return parseInt(row.substr(k * 4, 4), 36);
  }
  function termTime(year, k) {
    var m = termMinutes(year, k);
    if (m === null) return null;
    return Date.UTC(year, 0, 1, 0, 0, 0) + m * 60000;
  }
  function termLabel(year, k) {
    var t = termTime(year, k);
    if (t === null) return '';
    var d = new Date(t);
    return year + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate()) + ' ' +
      pad(d.getUTCHours()) + ':' + pad(d.getUTCMinutes());
  }

  function pad(n) { return (n < 10 ? '0' : '') + n; }

  // ── 진태양시(한국 표준시) 보정 ─────────────────
  // 한국 표준시는 동경 135도(UTC+9) 기준이라, 서울(동경 약 127도)의 실제 태양 위치보다 30분 빠르다.
  // 그래서 태어난 시각에서 30분을 빼 '진태양시'를 구한다. 서머타임(UTC+10) 시행 기간에는 시계가
  // 1시간 더 앞서 있었으므로 60분을 더 뺀다(합계 -90분).
  // (1961-08-10 이전 표준시가 UTC+8:30이던 시기는 이 엔진의 보정 범위 밖이다.)
  // 구간은 [시작, 끝) 벽시계 기준이며 tz database(Asia/Seoul) 전환일과 맞췄다.
  var KR_DST = [
    [[1948, 6, 1, 0, 0], [1948, 9, 13, 0, 0]],
    [[1949, 4, 3, 0, 0], [1949, 9, 11, 0, 0]],
    [[1950, 4, 1, 0, 0], [1950, 9, 10, 0, 0]],
    [[1951, 5, 6, 0, 0], [1951, 9, 9, 0, 0]],
    [[1955, 5, 5, 0, 0], [1955, 9, 9, 0, 0]],
    [[1956, 5, 20, 0, 0], [1956, 9, 30, 0, 0]],
    [[1957, 5, 5, 0, 0], [1957, 9, 22, 0, 0]],
    [[1958, 5, 4, 0, 0], [1958, 9, 21, 0, 0]],
    [[1959, 5, 3, 0, 0], [1959, 9, 20, 0, 0]],
    [[1960, 5, 1, 0, 0], [1960, 9, 18, 0, 0]],
    [[1987, 5, 10, 2, 0], [1987, 10, 11, 3, 0]],
    [[1988, 5, 8, 2, 0], [1988, 10, 9, 3, 0]]
  ];

  function wallMs(y, mo, d, h, mi) { return Date.UTC(y, mo - 1, d, h, mi || 0, 0); }

  function inKrDst(y, mo, d, h, mi) {
    var t = wallMs(y, mo, d, h, mi);
    for (var i = 0; i < KR_DST.length; i++) {
      var s = KR_DST[i][0], e = KR_DST[i][1];
      if (t >= wallMs(s[0], s[1], s[2], s[3], s[4]) && t < wallMs(e[0], e[1], e[2], e[3], e[4])) return true;
    }
    return false;
  }

  // 입력(KST 벽시계) → 진태양시. 반환 객체의 y/m/d/h/mi 는 보정된 벽시계 값이다.
  function solarClock(b) {
    var mi = b.mi || 0;
    var dst = inKrDst(b.y, b.m, b.d, b.h, mi);
    var off = 30 + (dst ? 60 : 0);
    var ts = wallMs(b.y, b.m, b.d, b.h, mi) - off * 60000;
    var c = new Date(ts);
    return {
      offsetMin: off, dst: dst, ts: ts,
      y: c.getUTCFullYear(), m: c.getUTCMonth() + 1, d: c.getUTCDate(),
      h: c.getUTCHours(), mi: c.getUTCMinutes(),
      shiftedDay: !(c.getUTCFullYear() === b.y && c.getUTCMonth() + 1 === b.m && c.getUTCDate() === b.d)
    };
  }

  function jdn(y, m, d) {
    var a = Math.floor((14 - m) / 12), y2 = y + 4800 - a, m2 = m + 12 * a - 3;
    return d + Math.floor((153 * m2 + 2) / 5) + 365 * y2 + Math.floor(y2 / 4) -
      Math.floor(y2 / 100) + Math.floor(y2 / 400) - 32045;
  }

  // ── 사주 산출 ───────────────────────────────
  function pillars(b) {
    var y = b.y, mo = b.m, d = b.d, h = b.h, mi = b.mi || 0;
    var t = Date.UTC(y, mo - 1, d, h, mi, 0);

    // 진태양시 보정: 절입 시각 비교는 KST 원시 시각(t)으로, 일주·시주 판정은 보정 시각으로 한다.
    var sc = (!b.unknown && b.solarAdjust !== false) ? solarClock(b) : null;
    var ch = sc ? sc.h : h;

    // 가장 최근의 '절'(짝수 k) 찾기
    var lastK = null, lastY = null;
    [[y - 1, 0], [y, 1], [y + 1, 2]].forEach(function (pair) {
      var yy = pair[0];
      for (var k = 0; k < 24; k += 2) {
        var tk = termTime(yy, k);
        if (tk !== null && tk <= t && (lastK === null || tk > termTime(lastY, lastK))) {
          lastK = k; lastY = yy;
        }
      }
    });

    var ipchun = termTime(y, 2);
    var yr = (ipchun !== null && t >= ipchun) ? y : y - 1;
    var yidx = ((yr - 4) % 60 + 60) % 60;

    var mb = lastK === null ? 0 : (Math.floor(lastK / 2) + 1) % 12;
    var mstem = ((yidx % 10) % 5 * 2 + 2 + ((mb - 2 + 12) % 12)) % 10;

    // 일주: 진태양시 기준 날짜. 23시 이후는 다음날 일주(조자시)로 넘긴다.
    var dy = sc ? sc.y : y, dm = sc ? sc.m : mo, dd = sc ? sc.d : d;
    if (ch >= 23) {
      var nx = new Date(Date.UTC(dy, dm - 1, dd) + 86400000);
      dy = nx.getUTCFullYear(); dm = nx.getUTCMonth() + 1; dd = nx.getUTCDate();
    }
    var didx = ((jdn(dy, dm, dd) + 49) % 60 + 60) % 60;

    var hb = null, hstem = null;
    if (!b.unknown) {
      hb = Math.floor(((ch + 1) % 24) / 2);
      hstem = ((didx % 10) % 5 * 2 + hb) % 10;
    }

    return {
      yidx: yidx, mstem: mstem, mb: mb, didx: didx,
      ys: yidx % 10, yb: yidx % 12,
      ms: mstem, ds: didx % 10, db: didx % 12,
      hs: hstem, hb: hb,
      unknown: !!b.unknown,
      solarYear: yr,
      lastTerm: lastK === null ? null : { k: lastK, year: lastY, label: TERM_NAMES[lastK] + ' ' + termLabel(lastY, lastK) },
      birthTs: t,
      solar: sc // null 이면 진태양시 보정을 쓰지 않음
    };
  }

  function pillarStr(s, br) { return STEMS[s] + BRANCHES[br]; }
  function pillarKo(s, br) { return STEMS_KO[s] + BRANCHES_KO[br]; }

  function tenGod(dayStem, otherStem) {
    var a = STEM_EL[dayStem], b = STEM_EL[otherStem];
    var same = (dayStem % 2) === (otherStem % 2);
    if (a === b) return same ? 0 : 1;
    if (GENERATES[a] === b) return same ? 2 : 3;
    if (CONTROLS[a] === b) return same ? 4 : 5;
    if (CONTROLS[b] === a) return same ? 6 : 7;
    return same ? 8 : 9;
  }
  function relationEl(dayStem, rel) {
    var e = STEM_EL[dayStem];
    if (rel === '비겁') return e;
    if (rel === '식상') return GENERATES[e];
    if (rel === '재성') return CONTROLS[e];
    if (rel === '관성') return CONTROLS.indexOf(e);
    return GENERATES.indexOf(e); // 인성
  }

  // ── 대운 ────────────────────────────────────
  function daewoon(b, p) {
    var yangYear = (p.yidx % 2) === 0;
    var forward = (yangYear && b.sex === 'M') || (!yangYear && b.sex === 'F');
    var t = p.birthTs;
    var target = null;
    var years = [b.y - 1, b.y, b.y + 1, b.y + 2];
    years.forEach(function (yy) {
      for (var k = 0; k < 24; k += 2) {
        var tk = termTime(yy, k);
        if (tk === null) continue;
        if (forward ? tk > t : tk < t) {
          if (target === null || (forward ? tk < target : tk > target)) target = tk;
        }
      }
    });
    var days = target === null ? 0 : Math.abs(target - t) / 86400000;
    var raw = days / 3;
    var n = Math.round(raw);
    if (n < 1) n = 1;
    if (n > 10) n = 10;
    var remMonths = Math.round((raw - Math.floor(raw)) * 12);

    var monthIdx = ((p.ms) + 60) % 60; // 월주 60갑자 인덱스
    // 월주 인덱스 정확히: 줄기·지지로 60갑자 위치 계산
    monthIdx = cycleIndex(p.ms, p.mb);

    var list = [];
    for (var i = 0; i < 10; i++) {
      var idx = ((monthIdx + (i + 1) * (forward ? 1 : -1)) % 60 + 60) % 60;
      var s = idx % 10, br = idx % 12;
      var fromAge = n + i * 10;
      list.push({
        i: i, s: s, br: br, fromAge: fromAge, toAge: fromAge + 10,
        fromYear: b.y + fromAge, toYear: b.y + fromAge + 9,
        god: tenGod(p.ds, s), godEl: GOD_EL[tenGod(p.ds, s)]
      });
    }
    var startDate = new Date(Date.UTC(b.y + n, b.m - 1, b.d));
    return {
      forward: forward, number: n, months: remMonths, list: list,
      startYear: b.y + n,
      startDate: startDate.getUTCFullYear() + '-' + pad(startDate.getUTCMonth() + 1) + '-' + pad(startDate.getUTCDate()),
      rawDays: days
    };
  }

  function cycleIndex(s, b) {
    for (var i = 0; i < 60; i++) if (i % 10 === s && i % 12 === b) return i;
    return 0;
  }

  function currentDaewoon(dw, age) {
    for (var i = 0; i < dw.list.length; i++) {
      if (age >= dw.list[i].fromAge && age < dw.list[i].toAge) return dw.list[i];
    }
    return age < dw.list[0].fromAge ? null : dw.list[dw.list.length - 1];
  }

  function seun(year) {
    var idx = ((year - 4) % 60 + 60) % 60;
    return { year: year, idx: idx, s: idx % 10, b: idx % 12 };
  }

  // ── 격국 / 조후 / 억부 ──────────────────────
  function gyeokguk(p) {
    var hidden = JIJANGAN[p.mb];
    var present = [p.ys, p.ms];
    if (!p.unknown) present.push(p.hs);
    var picked = hidden[hidden.length - 1], basis = '월지 본기';
    for (var i = hidden.length - 1; i >= 0; i--) {
      var hs = STEMS.indexOf(hidden[i]);
      if (present.indexOf(hs) >= 0) { picked = hidden[i]; basis = '지장간 투출'; break; }
    }
    var hsIdx = STEMS.indexOf(picked);
    var god = tenGod(p.ds, hsIdx);
    var name = GYEOK_NAME[GODS[god]];
    return {
      name: name, basis: basis, stem: picked, god: GODS[god],
      desc: GYEOK_DESC[name] || '',
      hidden: hidden
    };
  }

  function johu(p) {
    var e = JOHU_EL[p.ds][p.mb];
    return {
      el: e, god: elementGod(p.ds, e),
      note: JOHU_NOTE[e],
      label: '궁통보감 ' + STEMS[p.ds] + '일간 · ' + BRANCHES[p.mb] + '월 조후'
    };
  }
  function elementGod(dayStem, el) {
    var de = STEM_EL[dayStem];
    if (el === de) return '비겁';
    if (GENERATES[de] === el) return '식상';
    if (CONTROLS[de] === el) return '재성';
    if (CONTROLS[el] === de) return '관성';
    return '인성';
  }

  function elements(p) {
    var cnt = [0, 0, 0, 0, 0];
    cnt[STEM_EL[p.ys]] += 1; cnt[BRANCH_EL[p.yb]] += 1;
    cnt[STEM_EL[p.ms]] += 1.2; cnt[BRANCH_EL[p.mb]] += 1.8;
    cnt[STEM_EL[p.ds]] += 1; cnt[BRANCH_EL[p.db]] += 1.2;
    if (!p.unknown) { cnt[STEM_EL[p.hs]] += 1; cnt[BRANCH_EL[p.hb]] += 1; }
    return cnt;
  }

  function strength(p) {
    var w = [[STEM_EL[p.ys], 1], [BRANCH_EL[p.yb], 1], [STEM_EL[p.ms], 1.5],
      [BRANCH_EL[p.mb], 3], [BRANCH_EL[p.db], 2]];
    if (!p.unknown) w.push([STEM_EL[p.hs], 1], [BRANCH_EL[p.hb], 1]);
    var de = STEM_EL[p.ds];
    var support = 0, total = 0;
    w.forEach(function (x) {
      total += x[1];
      if (x[0] === de || GENERATES[x[0]] === de) support += x[1];
    });
    var score = total ? support / total : 0.5;
    return { score: score, strong: score >= 0.5 };
  }

  function eokbu(p) {
    var st = strength(p);
    var cnt = elements(p);
    var de = STEM_EL[p.ds];
    var yong;
    if (st.strong) {
      var wealth = CONTROLS[de], officer = CONTROLS.indexOf(de), output = GENERATES[de];
      if (cnt[wealth] > 0) yong = wealth;
      else if (cnt[officer] > 0) yong = officer;
      else yong = output;
    } else {
      var res = GENERATES.indexOf(de), peer = de;
      if (cnt[res] > 0) yong = res; else yong = peer;
    }
    return {
      score: st.score, strong: st.strong,
      yong: yong, god: elementGod(p.ds, yong),
      heui: elementGod(p.ds, GENERATES[yong]) === '비겁' ? '비겁' : elementGod(p.ds, GENERATES[yong]),
      gi: elementGod(p.ds, CONTROLS[yong])
    };
  }

  function gyeokYong(p, g) {
    // 격국별 상신(용신) 오행
    var map = {
      '건록격': '재', '양인격': '관', '식신격': '식', '상관격': '재', '편재격': '식',
      '정재격': '식', '편관격': '인', '정관격': '재', '편인격': '재', '정인격': '관'
    };
    var rel = map[g.name] || '재';
    var el = relationEl(p.ds, { '재': '재성', '관': '관성', '식': '식상', '인': '인성' }[rel]);
    return el;
  }

  function agreement(p, g, j, e) {
    var els = [gexokEl(p, g), j.el, e.yong];
    var tally = {};
    els.forEach(function (x) { tally[x] = (tally[x] || 0) + 1; });
    var best = 0, bestCount = 0;
    Object.keys(tally).forEach(function (k) { if (tally[k] > bestCount) { bestCount = tally[k]; best = +k; } });
    return {
      score: Math.round(bestCount / 3 * 100),
      majority: best,
      els: els,
      note: bestCount === 3 ? '세 이론이 같은 오행을 지목합니다'
        : bestCount === 2 ? '두 이론이 같은 오행을 지목합니다' : '세 이론이 서로 다른 오행을 지목합니다'
    };
  }
  function gexokEl(p, g) { return gyeokYong(p, g); }

  // ── 종합 ────────────────────────────────────
  function analyze(input) {
    var b = {
      y: input.y, m: input.m, d: input.d,
      h: input.unknown ? 12 : input.h, mi: input.unknown ? 0 : input.mi,
      sex: input.sex, unknown: !!input.unknown,
      solarAdjust: input.solarAdjust !== false // 기본 true(진태양시 보정)
    };
    var p = pillars(b);
    var dw = daewoon(b, p);
    var g = gyeokguk(p);
    var j = johu(p);
    var e = eokbu(p);
    var ag = agreement(p, g, j, e);
    var cnt = elements(p);
    var total = cnt.reduce(function (a, x) { return a + x; }, 0);

    var today = new Date();
    var todayYear = today.getFullYear();
    var age = todayYear - b.y - ((today.getMonth() + 1 < b.m || (today.getMonth() + 1 === b.m && today.getDate() < b.d)) ? 1 : 0);
    var cur = currentDaewoon(dw, age);

    var alt = null;
    if (b.unknown) {
      // 생시 미상: 23시 이후 출생이었다면 일주가 다음날로 바뀜
      var b2 = { y: b.y, m: b.m, d: b.d, h: 23, mi: 30, sex: b.sex, unknown: false };
      var p2 = pillars(b2);
      if (p2.didx !== p.didx) alt = { s: p2.ds, br: p2.db };
    }

    var pillarsOut = {
      year: { s: p.ys, b: p.yb, god: tenGod(p.ds, p.ys) },
      month: { s: p.ms, b: p.mb, god: tenGod(p.ds, p.ms) },
      day: { s: p.ds, b: p.db, god: 0 },
      hour: b.unknown ? null : { s: p.hs, b: p.hb, god: tenGod(p.ds, p.hs) }
    };

    return {
      input: input, birth: b, p: p, pillars: pillarsOut, unknown: !!input.unknown,
      alt: alt, age: age, todayYear: todayYear,
      daewoon: dw, current: cur,
      gyeokguk: g, johu: j, eokbu: e, agreement: ag,
      elements: cnt, elementsPct: cnt.map(function (x) { return total ? x / total : 0; }),
      dayStem: p.ds
    };
  }

  // 인물 데이터셋용 간단 프로필 (대운 십신 계산에 사용)
  // 실존 인물 DB(shards/, shards/time/)의 시각은 각 나라 현지 시각 그대로이므로 진태양시 보정을 쓰지 않는다.
  function profile(y, m, d, sex) {
    var b = { y: y, m: m, d: d, h: 12, mi: 0, sex: sex, unknown: true, solarAdjust: false };
    var p = pillars(b);
    var dw = daewoon(b, p);
    return { p: p, dw: dw, ds: p.ds, db: p.db, mb: p.mb, didx: p.didx,
      ys: p.ys, yb: p.yb, ms: p.ms, hs: p.hs, hb: p.hb };
  }

  global.SAJU = {
    analyze: analyze, profile: profile, pillars: pillars, seun: seun, tenGod: tenGod,
    STEMS: STEMS, STEMS_KO: STEMS_KO, BRANCHES: BRANCHES, BRANCHES_KO: BRANCHES_KO,
    EL: EL, EL_KO: EL_KO, EL_COLOR: EL_COLOR, STEM_EL: STEM_EL, BRANCH_EL: BRANCH_EL,
    GODS: GODS, GOD_EL: GOD_EL, GENERATES: GENERATES, CONTROLS: CONTROLS,
    JIJANGAN: JIJANGAN, TERM_NAMES: TERM_NAMES, termTime: termTime, termLabel: termLabel,
    cycleIndex: cycleIndex, elementGod: elementGod, JIJANGAN_W: JIJANGAN_W,
    solarClock: solarClock, inKrDst: inKrDst, KR_DST: KR_DST
  };
})(window);
