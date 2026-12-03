/* 동명록 · 만세력 계산 엔진 (순수 JS) v6.0 — 고전 명리 5대 이론
 * - 24절기 절입시(분 단위) 기반 년주·월주, 60갑자 일주, 시주
 * - 순행/역행 대운수 1~10, 10년 대운 10개, 연도별 세운
 * - 고전 명리 엔진:
 *   ① 왕상휴수사(旺相休囚死) — 월지 계절 계수로 오행 세력 산정
 *   ② 통근(通根) 깊이 — 천간별 지장간 뿌리(본기 1.0·중기 0.55·여기 0.3) 계산
 *   ③ 원국 형충회합 — 천간합(합화/합거), 지지 삼합·반합·방합·육합·충·형
 *   ④ 자평진전 성패·구응 — 격국 상신 투출/통근 여부로 성격·반성·파격 판정
 *   ⑤ 궁통보감 조건부 조후 — 火·水의 실제 존재·통근에 따른 조후 급박성 판단
 *   + 12운성(十二運星) 장생~양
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
  var EL_COLOR = ['#55704F', '#B0563E', '#97702A', '#6A6E74', '#2F5070'];
  var GENERATES = [1, 2, 3, 4, 0];
  var CONTROLS = [2, 3, 4, 0, 1];
  var GODS = ['비견', '겁재', '식신', '상관', '편재', '정재', '편관', '정관', '편인', '정인'];
  var GOD_EL = ['비겁', '비겁', '식상', '식상', '재성', '재성', '관성', '관성', '인성', '인성'];

  // 지장간 (여기 → 중기 → 정기) — 격국 투출 판정용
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
  // 지장간 역할별 계수 — 여기 0.3 · 중기 0.55 · 정기(본기) 1.0 (통근·투간 계산용)
  var ROOT_STEMS = [
    [['癸', 1.0]],                                        // 子
    [['癸', 0.3], ['辛', 0.55], ['己', 1.0]],             // 丑
    [['戊', 0.3], ['丙', 0.55], ['甲', 1.0]],             // 寅
    [['乙', 1.0]],                                        // 卯
    [['乙', 0.3], ['癸', 0.55], ['戊', 1.0]],             // 辰
    [['戊', 0.3], ['庚', 0.55], ['丙', 1.0]],             // 巳
    [['丙', 0.3], ['己', 0.55], ['丁', 1.0]],             // 午
    [['丁', 0.3], ['乙', 0.55], ['己', 1.0]],             // 未
    [['戊', 0.3], ['壬', 0.55], ['庚', 1.0]],             // 申
    [['辛', 1.0]],                                        // 酉
    [['辛', 0.3], ['丁', 0.55], ['戊', 1.0]],             // 戌
    [['戊', 0.3], ['甲', 0.55], ['壬', 1.0]]              // 亥
  ];

  // ── ① 왕상휴수사 — 월지 계절별 오행 계수 (木火土金水) ──
  // 왕 1.5 · 상 1.25 · 휴 1.0 · 수(囚) 0.75 · 사 0.55
  // 토월(辰戌丑未)은 土를 왕으로 두고, 그 달의 계절 잔기(辰木·未火·戌金·丑水)를 조금 올려 준다.
  var WANG_TABLE = [
    [1.25, 0.55, 0.75, 1.00, 1.50],  // 子 겨울 — 水왕 木상 土수 金휴 火사
    [0.70, 0.60, 1.50, 1.25, 0.90],  // 丑 토월(겨울 끝) — 土왕 金상 水여기
    [1.50, 1.25, 0.55, 0.75, 1.00],  // 寅 봄 — 木왕 火상 土사 金수 水휴
    [1.50, 1.25, 0.55, 0.75, 1.00],  // 卯 봄
    [1.00, 0.85, 1.50, 1.25, 0.65],  // 辰 토월(봄 끝) — 土왕 金상 木여기
    [1.00, 1.50, 1.25, 0.55, 0.75],  // 巳 여름 — 火왕 土상 金사 水수 木휴
    [1.00, 1.50, 1.25, 0.55, 0.75],  // 午 여름
    [0.60, 1.00, 1.50, 1.25, 0.55],  // 未 토월(여름 끝) — 土왕 金상 火여기
    [0.55, 0.75, 1.00, 1.50, 1.25],  // 申 가을 — 金왕 水상 木사 火수 土휴
    [0.55, 0.75, 1.00, 1.50, 1.25],  // 酉 가을
    [0.55, 0.75, 1.50, 1.25, 0.60],  // 戌 토월(가을 끝) — 土왕 金상 金여기
    [1.25, 0.55, 0.75, 1.00, 1.50]   // 亥 겨울
  ];
  function wangKo(v) {
    if (v >= 1.4) return '왕';
    if (v >= 1.15) return '상';
    if (v >= 0.9) return '휴';
    if (v >= 0.7) return '수';
    return '사';
  }

  // ── ③ 형충회합 테이블 ──
  var STEM_HAPS = [[0, 5, 2], [1, 6, 3], [2, 7, 4], [3, 8, 0], [4, 9, 1]]; // 甲己土 乙庚金 丙辛水 丁壬木 戊癸火
  var YUKHAP = [[0, 1, 2], [2, 11, 0], [3, 10, 1], [4, 9, 3], [5, 8, 4], [6, 7, 2]]; // 子丑土 寅亥木 卯戌火 辰酉金 巳申水 午未土
  var SAMHAP = [[8, 0, 4, 4], [2, 6, 10, 1], [5, 9, 1, 3], [11, 3, 7, 0]];  // 申子辰水 寅午戌火 巳酉丑金 亥卯未木
  var BANGHAP = [[2, 3, 4, 0], [5, 6, 7, 1], [8, 9, 10, 3], [11, 0, 1, 4]]; // 寅卯辰木 巳午未火 申酉戌金 亥子丑水
  var HYUNG3 = [[2, 5, 8], [1, 10, 7]];  // 寅巳申 · 丑戌未
  var HYUNG2 = [[0, 3]];                 // 子卯
  var SELF_HYUNG = [4, 6, 9, 11];        // 辰辰 午午 酉酉 亥亥

  // ── 12운성 ──
  var STAGE_NAMES = ['장생', '목욕', '관대', '건록', '제왕', '쇠', '병', '사', '묘', '절', '태', '양'];
  var STAGE_START = [11, 6, 2, 9, 2, 9, 5, 0, 8, 3]; // 甲亥 乙午 丙寅 丁酉 戊寅 己酉 庚巳 辛子 壬申 癸卯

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
  // ── ④ 자평진전 격국별 상신·병신·구신 ──
  // 상신: 격을 살리는 신 / 병신: 격을 깨는 신 / 구신: 병을 구하는 신
  var SANG_TABLE = {
    '정관격': { sang: ['재성', '인성'], byung: ['상관', '편관'], gu: ['인성', '비겁'] },
    '편관격': { sang: ['식상', '인성'], byung: ['재성', '정관'], gu: ['식상', '인성'] },
    '식신격': { sang: ['재성'], byung: ['편인'], gu: ['재성', '편재'] },
    '상관격': { sang: ['재성', '인성'], byung: ['정관'], gu: ['인성'] },
    '정재격': { sang: ['관성', '식상'], byung: ['비겁'], gu: ['관성'] },
    '편재격': { sang: ['관성', '식상'], byung: ['겁재'], gu: ['관성'] },
    '정인격': { sang: ['관성'], byung: ['재성'], gu: ['비겁'] },
    '편인격': { sang: ['관성', '재성'], byung: ['편재'], gu: ['비겁'] },
    '건록격': { sang: ['재성', '관성'], byung: ['비겁'], gu: ['관성'] },
    '양인격': { sang: ['관성'], byung: ['겁재'], gu: ['재성', '식상'] }
  };
  // 궁통보감 조후용신 (천간 10 × 월지 12, 참조용 주 용신 오행 인덱스)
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
  // (1908~1911년 UTC+8:30, 1912-01-01~1954-03-20 UTC+9, 1954-03-21~1961-08-09 UTC+8:30,
  //  1961-08-10 이후 UTC+9. 이 중 1954~1961년 구간은 아래 KR_830에서 따로 처리한다.)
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

  // 1954-03-21 ~ 1961-08-09: 한국 표준시가 UTC+8:30(동경 127.5도)였다.
  // 서울의 진태양시(동경 약 127도)와 거의 같으므로 이 구간은 -30분 보정을 하지 않고,
  // 서머타임 시행 기간에만 -60분을 적용한다.
  var KR_830 = [[1954, 3, 21, 0, 0], [1961, 8, 10, 0, 0]];

  function inKr830(y, mo, d, h, mi) {
    var t = wallMs(y, mo, d, h, mi);
    return t >= wallMs(KR_830[0][0], KR_830[0][1], KR_830[0][2], KR_830[0][3], KR_830[0][4]) &&
      t < wallMs(KR_830[1][0], KR_830[1][1], KR_830[1][2], KR_830[1][3], KR_830[1][4]);
  }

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
    var hist = inKr830(b.y, b.m, b.d, b.h, mi);
    var off = (hist ? 0 : 30) + (dst ? 60 : 0);
    var ts = wallMs(b.y, b.m, b.d, b.h, mi) - off * 60000;
    var c = new Date(ts);
    return {
      offsetMin: off, dst: dst, standard830: hist, ts: ts,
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

  // ── 12운성 (음간은 역행) ────────────────────
  function twelveStage(dayStem, branch) {
    if (branch === null || branch === undefined) return null;
    var start = STAGE_START[dayStem];
    var yang = (dayStem % 2) === 0;
    var k = yang ? (branch - start + 12) % 12 : (start - branch + 12) % 12;
    return { i: k, name: STAGE_NAMES[k] };
  }
  var STAGE_GOOD = ['장생', '관대', '건록', '제왕'];
  var STAGE_BAD = ['병', '사', '묘', '절'];

  // ── ② 통근 · ③ 형충회합 · ① 왕상휴수사 ──────
  // 원국의 글자를 한 번 펼쳐 놓고(element model), 통근·세력·조후·성패가 모두 이 모델을 읽는다.
  function chartModel(p) {
    var wf = WANG_TABLE[p.mb];
    var st = [
      { key: 'year', s: p.ys, w: 1.0 },
      { key: 'month', s: p.ms, w: 1.10 },
      { key: 'day', s: p.ds, w: 1.0 }
    ];
    if (!p.unknown && p.hs !== null) st.push({ key: 'hour', s: p.hs, w: 1.0 });
    var br = [
      { key: 'year', b: p.yb, w: 1.00 },
      { key: 'month', b: p.mb, w: 1.35 },
      { key: 'day', b: p.db, w: 1.15 }
    ];
    if (!p.unknown && p.hb !== null) br.push({ key: 'hour', b: p.hb, w: 1.00 });

    st.forEach(function (x) {
      x.origEl = STEM_EL[x.s]; x.el = x.origEl; x.scale = 1;
      x.hap = null; x.transformed = false; x.combined = false;
    });
    br.forEach(function (x) {
      x.hidden = ROOT_STEMS[x.b].map(function (h) {
        return { s: h[0], el: STEM_EL[STEMS.indexOf(h[0])], w: h[1] };
      });
      x.scale = 1; x.hap = null; x.sub = null;
    });

    var stemHaps = [], branchHaps = [], chungs = [], hyeongs = [];
    var extraEl = [0, 0, 0, 0, 0];

    // 천간합 — 인접한 천간끼리. 월지 화신이 득령(왕·상)이면 합화, 아니면 합거.
    for (var i = 0; i < st.length - 1; i++) {
      var a = st[i], c = st[i + 1];
      var hp = null;
      for (var h = 0; h < STEM_HAPS.length; h++) {
        if ((STEM_HAPS[h][0] === a.s && STEM_HAPS[h][1] === c.s) ||
            (STEM_HAPS[h][0] === c.s && STEM_HAPS[h][1] === a.s)) { hp = STEM_HAPS[h]; break; }
      }
      if (!hp) continue;
      var hwa = hp[2];
      var deuk = wf[hwa] >= 1.0;
      if (deuk) {
        a.el = hwa; c.el = hwa; a.transformed = c.transformed = true;
        a.hap = { with: c.key, el: hwa, type: '합화' };
        c.hap = { with: a.key, el: hwa, type: '합화' };
      } else {
        a.scale *= 0.55; c.scale *= 0.55;
        a.combined = c.combined = true;
        a.hap = { with: c.key, el: hwa, type: '합거' };
        c.hap = { with: a.key, el: hwa, type: '합거' };
      }
      stemHaps.push({ a: a.key, b: c.key, el: hwa, transformed: deuk });
    }

    function idxOf(branch) {
      for (var k = 0; k < br.length; k++) if (br[k].b === branch) return k;
      return -1;
    }
    function scaleAt(k, v) { if (br[k].scale > v) br[k].scale = v; }

    // 삼합 — 3지 완전 성립이면 합화(화신 득령) · 아니면 반합(왕지 포함 2지)
    SAMHAP.forEach(function (g) {
      var ids = [idxOf(g[0]), idxOf(g[1]), idxOf(g[2])].filter(function (x) { return x >= 0; });
      var el = g[3];
      if (ids.length === 3) {
        var deuk = wf[el] >= 1.0;
        ids.forEach(function (k) { scaleAt(k, deuk ? 0.45 : 0.8); });
        if (deuk) extraEl[el] += 1.0 * (br[ids[0]].w + br[ids[1]].w + br[ids[2]].w) / 3;
        branchHaps.push({ type: deuk ? '삼합화' : '삼합', br: [g[0], g[1], g[2]], el: el });
      } else if (ids.length === 2) {
        var hasWang = (idxOf(g[1]) >= 0);
        if (!hasWang) return;
        var d2 = wf[el] >= 1.0;
        ids.forEach(function (k) { scaleAt(k, d2 ? 0.75 : 0.9); });
        if (d2) extraEl[el] += 0.45 * (br[ids[0]].w + br[ids[1]].w) / 2;
        branchHaps.push({ type: '반합', br: [g[0], g[1], g[2]], el: el });
      }
    });

    // 방합 — 같은 계절 세 지지
    BANGHAP.forEach(function (g) {
      var ids = [idxOf(g[0]), idxOf(g[1]), idxOf(g[2])].filter(function (x) { return x >= 0; });
      var el = g[3];
      if (ids.length === 3) {
        ids.forEach(function (k) { scaleAt(k, 0.85); });
        extraEl[el] += 0.55 * (br[ids[0]].w + br[ids[1]].w + br[ids[2]].w) / 3;
        branchHaps.push({ type: '방합', br: [g[0], g[1], g[2]], el: el });
      } else if (ids.length === 2) {
        var i0 = g.indexOf(br[ids[0]].b), i1 = g.indexOf(br[ids[1]].b);
        if (Math.abs(i0 - i1) !== 1) return;
        ids.forEach(function (k) { scaleAt(k, 0.95); });
        extraEl[el] += 0.2;
        branchHaps.push({ type: '방합반', br: [br[ids[0]].b, br[ids[1]].b], el: el });
      }
    });

    // 육합
    YUKHAP.forEach(function (g) {
      var i0 = idxOf(g[0]), i1 = idxOf(g[1]);
      if (i0 < 0 || i1 < 0) return;
      var el = g[2];
      var deuk = wf[el] >= 1.0;
      scaleAt(i0, deuk ? 0.65 : 0.85); scaleAt(i1, deuk ? 0.65 : 0.85);
      if (deuk) extraEl[el] += 0.5 * (br[i0].w + br[i1].w) / 2;
      branchHaps.push({ type: deuk ? '육합화' : '육합', br: [g[0], g[1]], el: el });
    });

    // 지지충
    for (var x1 = 0; x1 < br.length; x1++) {
      for (var x2 = x1 + 1; x2 < br.length; x2++) {
        if (Math.abs(br[x1].b - br[x2].b) === 6) {
          scaleAt(x1, 0.65); scaleAt(x2, 0.65);
          chungs.push({ a: br[x1].key, b: br[x2].key, br: [br[x1].b, br[x2].b] });
        }
      }
    }

    // 지지형
    HYUNG3.forEach(function (g) {
      var ids = [idxOf(g[0]), idxOf(g[1]), idxOf(g[2])].filter(function (x) { return x >= 0; });
      for (var u = 0; u < ids.length; u++) {
        for (var v = u + 1; v < ids.length; v++) {
          scaleAt(ids[u], 0.85); scaleAt(ids[v], 0.85);
        }
      }
      if (ids.length >= 2) hyeongs.push({ type: ids.length === 3 ? '삼형' : '형', br: ids.map(function (k) { return br[k].b; }) });
    });
    HYUNG2.forEach(function (g) {
      var i0 = idxOf(g[0]), i1 = idxOf(g[1]);
      if (i0 >= 0 && i1 >= 0) {
        scaleAt(i0, 0.85); scaleAt(i1, 0.85);
        hyeongs.push({ type: '상형', br: [g[0], g[1]] });
      }
    });
    SELF_HYUNG.forEach(function (b) {
      var hits = 0;
      br.forEach(function (x) { if (x.b === b) hits++; });
      if (hits >= 2) hyeongs.push({ type: '자형', br: [b, b] });
    });

    // ── 통근 ──
    function rootOf(stemIdx) {
      var e = STEM_EL[stemIdx], tot = 0, list = [];
      br.forEach(function (x) {
        x.hidden.forEach(function (hh) {
          if (hh.el !== e) return;
          var same = STEMS.indexOf(hh.s) === stemIdx;
          var v = hh.w * x.w * x.scale * (same ? 1.15 : 1.0);
          tot += v;
          list.push({ pos: x.key, br: BRANCHES[x.b], stem: hh.s, w: Math.round(v * 100) / 100 });
        });
      });
      return { score: Math.round(tot * 1000) / 1000, list: list,
        level: tot >= 1.1 ? '강' : tot >= 0.45 ? '중' : tot > 0.001 ? '약' : '무근' };
    }
    st.forEach(function (x) { x.root = rootOf(x.s); });

    // ── 오행 세력 = 글자 × 왕상휴수사 계수 (지지는 지장간 비중으로) ──
    var el = [0, 0, 0, 0, 0];
    st.forEach(function (x) { el[x.el] += x.w * x.scale * wf[x.el]; });
    br.forEach(function (x) {
      x.hidden.forEach(function (hh) { el[hh.el] += hh.w * x.w * x.scale * wf[hh.el]; });
    });
    for (var e2 = 0; e2 < 5; e2++) el[e2] += extraEl[e2];
    el = el.map(function (v) { return Math.round(v * 1000) / 1000; });
    var total = el.reduce(function (a, b) { return a + b; }, 0);

    // 오행별 통근(그 오행이 지지에 뿌리를 둔 정도)
    var elRoot = [0, 0, 0, 0, 0];
    br.forEach(function (x) {
      x.hidden.forEach(function (hh) { elRoot[hh.el] += hh.w * x.w * x.scale; });
    });
    elRoot = elRoot.map(function (v) { return Math.round(v * 1000) / 1000; });

    // 투간 — 지지 지장간 중 천간에 드러난 글자
    var tougan = [];
    br.forEach(function (x) {
      x.hidden.forEach(function (hh) {
        var si = STEMS.indexOf(hh.s);
        st.forEach(function (sx) {
          if (sx.s === si && sx.key !== 'day') {
            tougan.push({ pos: x.key, br: BRANCHES[x.b], stem: hh.s, w: hh.w, in: sx.key, god: GODS[tenGod(p.ds, si)] });
          }
        });
      });
    });

    return {
      stems: st, branches: br, stemHaps: stemHaps, branchHaps: branchHaps,
      chungs: chungs, hyeongs: hyeongs, elScore: el, total: total,
      elRoot: elRoot, wang: wf, tougan: tougan, extraEl: extraEl
    };
  }

  function elShares(ch) {
    return ch.elScore.map(function (v) { return ch.total ? v / ch.total : 0.2; });
  }

  // ── 일간 강약 ──────────────────────────────
  function strength(p, ch) {
    var de = STEM_EL[p.ds];
    var support = ch.elScore[de] + ch.elScore[GENERATES.indexOf(de)];
    var score = ch.total ? support / ch.total : 0.5;
    var dayRoot = ch.stems[2].root.score;
    if (dayRoot <= 0.001) score *= 0.85;            // 무근(虛浮)한 일간은 힘이 약하다
    else if (dayRoot >= 1.1) score = Math.min(1, score * 1.04);
    score = Math.round(score * 1000) / 1000;

    // 득령·득지·득세
    var resEl = GENERATES.indexOf(de);
    var monthMain = ch.branches[1].hidden[ch.branches[1].hidden.length - 1].el;
    var dayMain = ch.branches[2].hidden[ch.branches[2].hidden.length - 1].el;
    var deukRyeong = (monthMain === de || monthMain === resEl);
    var deukJi = (dayMain === de || dayMain === resEl);
    var peer = 0;
    ch.stems.forEach(function (x) { if (x.key !== 'day' && (x.el === de || x.el === resEl)) peer++; });
    ch.branches.forEach(function (x) {
      var m = x.hidden[x.hidden.length - 1];
      if (m.el === de || m.el === resEl) peer++;
    });
    var deukSe = peer >= 3;
    return {
      score: score, strong: score >= 0.5,
      deukRyeong: deukRyeong, deukJi: deukJi, deukSe: deukSe,
      deukGeun: dayRoot >= 0.45, dayRoot: dayRoot
    };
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

    var monthIdx = cycleIndex(p.ms, p.mb);

    var list = [];
    for (var i = 0; i < 10; i++) {
      var idx = ((monthIdx + (i + 1) * (forward ? 1 : -1)) % 60 + 60) % 60;
      var s = idx % 10, br = idx % 12;
      var fromAge = n + i * 10;
      var stage = twelveStage(p.ds, br);
      list.push({
        i: i, s: s, br: br, fromAge: fromAge, toAge: fromAge + 10,
        fromYear: b.y + fromAge, toYear: b.y + fromAge + 9,
        god: tenGod(p.ds, s), godEl: GOD_EL[tenGod(p.ds, s)],
        stage: stage ? stage.name : null, stageI: stage ? stage.i : null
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

  // ── 격국 / 성패 / 조후 / 억부 ────────────────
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

  // ── ④ 자평진전 성패·구응 ────────────────────
  // 상신이 천간에 투출했거나 월령에 있으면 成格, 지지에만 통근하면 半成,
  // 상신이 없고 병신이 있으면 破格(단, 구신이 살아 있으면 半成으로 구응).
  function relPresence(ch, p, rels) {
    var tou = 0, touList = [], root = 0, rootList = [], monthHit = false;
    ch.stems.forEach(function (x) {
      if (x.key === 'day') return;
      var g = tenGod(p.ds, x.s);
      if (rels.indexOf(GOD_EL[g]) < 0) return;
      var rooted = x.root.score >= 0.45;
      var w = rooted ? Math.min(1.2, x.root.score) : 0.45;
      tou += w;
      touList.push({ stem: STEMS[x.s], key: x.key, god: GODS[g], root: x.root.score, rooted: rooted });
    });
    ch.branches.forEach(function (b) {
      b.hidden.forEach(function (hh) {
        var g = tenGod(p.ds, STEMS.indexOf(hh.s));
        if (rels.indexOf(GOD_EL[g]) < 0) return;
        var v = hh.w * b.w * b.scale * 0.5;
        root += v;
        rootList.push({ pos: b.key, br: BRANCHES[b.b], stem: hh.s, w: Math.round(hh.w * 100) / 100 });
        if (b.key === 'month' && hh.w >= 0.55) monthHit = true;
      });
    });
    return {
      tou: Math.round(tou * 100) / 100, touList: touList,
      root: Math.round(root * 100) / 100, rootList: rootList, monthHit: monthHit
    };
  }

  function seongpae(p, g, ch) {
    var rule = SANG_TABLE[g.name] || { sang: ['재성'], byung: ['비겁'], gu: ['관성'] };
    var sang = relPresence(ch, p, rule.sang);
    var byung = relPresence(ch, p, rule.byung);
    var gu = relPresence(ch, p, rule.gu);
    var rootedTou = sang.touList.filter(function (x) { return x.rooted; });
    var sangTxt = rule.sang.join('·');
    var status, reason;
    if (rootedTou.length || sang.monthHit) {
      status = '성격';
      reason = g.name + ' — 상신 ' + sangTxt + ' 중 ' +
        (rootedTou.length ? rootedTou.map(function (x) { return x.stem; }).join('·') + '이(가) 뿌리를 두고 천간에 떠' : '월령의 지장간에 자리해') +
        ' 격이 성립';
    } else if (sang.tou > 0 || sang.root >= 0.45) {
      status = '반성';
      reason = g.name + ' — 상신 ' + sangTxt + '이(가) ' +
        (sang.touList.length ? '천간에 떠 있으나 뿌리가 약하고' : '천간에 드러나지 않고 지지에만 통근해') + ' 격이 반쯤 성립';
    } else if (byung.tou >= 0.45 || byung.root >= 0.9) {
      if (gu.tou >= 0.45 || gu.root >= 0.7) {
        status = '반성';
        reason = g.name + ' — 병신 ' + rule.byung.join('·') + '이(가) 있으나 구신 ' + rule.gu.join('·') + '이(가) 살아 구응';
      } else {
        status = '파격';
        reason = g.name + ' — 상신 ' + sangTxt + ' 부재, 병신 ' + rule.byung.join('·') + '이(가) 격을 깨고 구신도 없음';
      }
    } else {
      status = '반성';
      reason = g.name + ' — 상신 ' + sangTxt + ' 투출 없음, 병신도 없어 중화에 가까운 반성';
    }
    var sangEl = null, sangGod = null;
    if (rule.sang.length) {
      sangEl = relationEl(p.ds, rule.sang[0]);
      sangGod = rule.sang[0];
    }
    var guEl = rule.gu.length ? relationEl(p.ds, rule.gu[0]) : null;
    var byungEl = rule.byung.length ? relationEl(p.ds, rule.byung[0]) : null;
    return {
      status: status, reason: reason, sang: rule.sang, byung: rule.byung, gu: rule.gu,
      sangEl: sangEl, sangGod: sangGod, guEl: guEl, byungEl: byungEl,
      evidence: { sangTou: sang.touList, sangRoot: sang.rootList, byungTou: byung.touList, guTou: gu.touList }
    };
  }

  // ── ⑤ 궁통보감 조건부 조후 ──────────────────
  function johu(p, ch) {
    var shares = elShares(ch);
    var fire = shares[1], water = shares[4];
    var fireRoot = ch.elRoot[1], waterRoot = ch.elRoot[4];
    var b = p.mb;
    var tableEl = JOHU_EL[p.ds][b];
    var cold = (b === 11 || b === 0 || b === 1);   // 亥子丑 겨울
    var hot = (b === 5 || b === 6 || b === 7);     // 巳午未 여름
    var dry = (b === 4 || b === 10);               // 辰戌 燥土
    var urgent = false, el2 = tableEl, basis = '', need = null;

    var fireOk = (fire >= 0.12 || fireRoot >= 0.45);
    var waterOk = (water >= 0.12 || waterRoot >= 0.45);
    if (cold) {
      if (!fireOk) {
        urgent = true; el2 = 1; need = '火';
        basis = '겨울 원국(' + BRANCHES[b] + '월)에 火가 ' + (fireRoot < 0.25 ? '뿌리 없이 거의 없어' : '약해') + ' 한기를 데울 조후가 급함';
      } else {
        basis = '겨울 원국이지만 火가 ' + (fireRoot >= 0.45 ? '통근해' : '일정 비중으로') + ' 있어 조후가 갖춰짐';
      }
    } else if (hot) {
      if (!waterOk) {
        urgent = true; el2 = 4; need = '水';
        basis = '여름 원국(' + BRANCHES[b] + '월)에 水가 ' + (waterRoot < 0.25 ? '뿌리 없이 거의 없어' : '약해') + ' 조열을 식힐 조후가 급함';
      } else {
        basis = '여름 원국이지만 水가 ' + (waterRoot >= 0.45 ? '통근해' : '일정 비중으로') + ' 있어 조후가 갖춰짐';
      }
    } else if (dry) {
      if (!waterOk && waterRoot < 0.3) {
        urgent = true; el2 = 4; need = '水';
        basis = '마른 흙의 달(' + BRANCHES[b] + '월)에 水가 부족해 윤기를 보태는 조후가 급함';
      } else {
        basis = '흙의 달이지만 水가 있어 조후가 갖춰짐';
      }
    } else {
      basis = '계절이 온화해 조후보다 격국·억부가 우선';
    }
    return {
      el: el2, tableEl: tableEl, urgent: urgent, need: need,
      basis: basis,
      rank: urgent ? 1 : 3,
      god: elementGod(p.ds, el2),
      note: urgent ? JOHU_NOTE[el2] : '조후가 이미 갖춰져 격국·억부를 먼저 보는 구조',
      fire: Math.round(fire * 1000) / 1000, water: Math.round(water * 1000) / 1000,
      fireRoot: fireRoot, waterRoot: waterRoot,
      label: '궁통보감 ' + STEMS[p.ds] + '일간 · ' + BRANCHES[p.mb] + '월 조건부 조후'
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

  // ── 약식(v5.9) 억부 — **길흉 등급 산출 전용** ────────────
  // 세운 신호등 등급은 v5.9의 규칙(글자 가중 + 억부 용신·기신 + 충·십신)을 그대로 쓴다.
  // 85,413명 재검증에서 고전 점수로 등급을 바꿀 근거가 없었고(두 엔진 모두 위기 예측력 없음,
  // 오히려 고전 점수가 미세한 차이를 지움), 화면 해석(강약·억부·용신·성패·조후·통근·12운성)은
  // 위의 고전 엔진 결과를 쓴다. → analysis/재검증비교_v6.md 참고.
  function legacyElements(p) {
    var cnt = [0, 0, 0, 0, 0];
    cnt[STEM_EL[p.ys]] += 1; cnt[BRANCH_EL[p.yb]] += 1;
    cnt[STEM_EL[p.ms]] += 1.2; cnt[BRANCH_EL[p.mb]] += 1.8;
    cnt[STEM_EL[p.ds]] += 1; cnt[BRANCH_EL[p.db]] += 1.2;
    if (!p.unknown) { cnt[STEM_EL[p.hs]] += 1; cnt[BRANCH_EL[p.hb]] += 1; }
    return cnt;
  }

  function legacyStrength(p) {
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

  function legacyEokbu(p) {
    var st = legacyStrength(p);
    var cnt = legacyElements(p);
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
      heuiEl: GENERATES[yong], heui: elementGod(p.ds, GENERATES[yong]),
      giEl: CONTROLS[yong], gi: elementGod(p.ds, CONTROLS[yong])
    };
  }

  // ── 억부 (힘의 균형) ────────────────────────
  function eokbu(p, ch, st) {
    var cnt = ch.elScore;
    var total = ch.total || 1;
    var de = STEM_EL[p.ds];
    var share = function (e) { return cnt[e] / total; };
    var yong;
    if (st.strong) {
      var wealth = CONTROLS[de], officer = CONTROLS.indexOf(de), output = GENERATES[de];
      if (share(wealth) > 0.10) yong = wealth;
      else if (share(officer) > 0.10) yong = officer;
      else yong = output;
    } else {
      var res = GENERATES.indexOf(de), peer = de;
      if (share(res) > 0.10) yong = res; else yong = peer;
    }
    var heui = GENERATES[yong], gi = CONTROLS[yong];
    return {
      score: st.score, strong: st.strong,
      yong: yong, god: elementGod(p.ds, yong),
      heuiEl: heui, heui: elementGod(p.ds, heui),
      giEl: gi, gi: elementGod(p.ds, gi),
      deuk: st
    };
  }

  function gyeokYong(p, g, sp) {
    if (sp && sp.sangEl !== null && sp.sangEl !== undefined) return sp.sangEl;
    var map = {
      '건록격': '재', '양인격': '관', '식신격': '식', '상관격': '재', '편재격': '식',
      '정재격': '식', '편관격': '인', '정관격': '재', '편인격': '재', '정인격': '관'
    };
    var rel = map[g.name] || '재';
    return relationEl(p.ds, { '재': '재성', '관': '관성', '식': '식상', '인': '인성' }[rel]);
  }

  // ── 용신 통합 (조후 급함 → 격국 → 억부·구응) ──
  function yongsin(p, g, sp, j, eb) {
    var ranked = [];
    if (j.urgent) ranked.push({ el: j.el, source: '조후', rank: 1, why: '조후가 급해 계절의 온도를 먼저 맞춘다' });
    var gy = gyeokYong(p, g, sp);
    if (sp.status === '파격' && sp.guEl !== null && sp.guEl !== undefined) {
      ranked.push({ el: sp.guEl, source: '구응', rank: ranked.length + 1, why: '격이 깨져 병을 구하는 구신을 쓴다' });
    } else {
      ranked.push({ el: gy, source: '격국', rank: ranked.length + 1, why: g.name + '의 상신을 쓴다' });
    }
    ranked.push({ el: eb.yong, source: '억부', rank: ranked.length + 1, why: (eb.strong ? '신강해 힘을 빼는' : '신약해 힘을 보태는') + ' 오행을 보탠다' });
    var first = ranked[0];
    return {
      el: first.el, source: first.source, rank: ranked,
      god: elementGod(p.ds, first.el),
      giEl: CONTROLS[first.el], gi: elementGod(p.ds, CONTROLS[first.el]),
      heuiEl: GENERATES[first.el], heui: elementGod(p.ds, GENERATES[first.el]),
      summary: ranked.map(function (x) { return x.rank + '순위 ' + EL[x.el] + '(' + x.source + ')'; }).join(' · ')
    };
  }

  function agreement(p, g, j, e, sp) {
    var els = [gyeokYong(p, g, sp), j.el, e.yong];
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

  // ── 종합 ────────────────────────────────────
  function analyze(input) {
    var b = {
      y: input.y, m: input.m, d: input.d,
      h: input.unknown ? 12 : input.h, mi: input.unknown ? 0 : input.mi,
      sex: input.sex, unknown: !!input.unknown,
      solarAdjust: input.solarAdjust !== false // 기본 true(진태양시 보정)
    };
    var p = pillars(b);
    var ch = chartModel(p);
    var st = strength(p, ch);
    var dw = daewoon(b, p);
    var g = gyeokguk(p);
    var sp = seongpae(p, g, ch);
    var eb = eokbu(p, ch, st);
    var j = johu(p, ch);
    var ys = yongsin(p, g, sp, j, eb);
    var ag = agreement(p, g, j, eb, sp);
    var lg = legacyEokbu(p);
    var cnt = ch.elScore;
    var total = ch.total || 1;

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

    function stemBadge(stem, root) {
      var lv = root.score >= 1.1 ? '강' : root.score >= 0.45 ? '중' : root.score > 0.001 ? '약' : '무근';
      return { level: lv, score: root.score };
    }
    function pillarOut(s, br, god, key) {
      if (s === null || s === undefined || br === null || br === undefined) return null;
      var stage = twelveStage(p.ds, br);
      var stx = null;
      for (var i = 0; i < ch.stems.length; i++) if (ch.stems[i].key === key) stx = ch.stems[i];
      return {
        s: s, b: br, god: god,
        el: STEM_EL[s], elBr: BRANCH_EL[br],
        stage: stage ? stage.name : null, stageI: stage ? stage.i : null,
        root: stx ? stemBadge(s, stx.root) : null,
        hidden: ROOT_STEMS[br],
        wang: wangKo(ch.wang[BRANCH_EL[br]])
      };
    }

    var pillarsOut = {
      year: pillarOut(p.ys, p.yb, tenGod(p.ds, p.ys), 'year'),
      month: pillarOut(p.ms, p.mb, tenGod(p.ds, p.ms), 'month'),
      day: pillarOut(p.ds, p.db, 0, 'day'),
      hour: b.unknown ? null : pillarOut(p.hs, p.hb, tenGod(p.ds, p.hs), 'hour')
    };

    return {
      input: input, birth: b, p: p, pillars: pillarsOut, unknown: !!input.unknown,
      alt: alt, age: age, todayYear: todayYear,
      daewoon: dw, current: cur,
      gyeokguk: g, seongpae: sp, johu: j, eokbu: eb, yongsin: ys, agreement: ag,
      legacy: lg,
      strength: st, roots: {
        year: ch.stems[0].root, month: ch.stems[1].root, day: ch.stems[2].root,
        hour: ch.stems.length > 3 ? ch.stems[3].root : null,
        el: ch.elRoot, tougan: ch.tougan
      },
      inter: {
        stemHaps: ch.stemHaps, branchHaps: ch.branchHaps,
        chungs: ch.chungs, hyeongs: ch.hyeongs
      },
      elements: cnt, elementsPct: cnt.map(function (x) { return x / total; }),
      wang: ch.wang,
      stages: {
        year: pillarsOut.year ? pillarsOut.year.stage : null,
        month: pillarsOut.month ? pillarsOut.month.stage : null,
        day: pillarsOut.day ? pillarsOut.day.stage : null,
        hour: pillarsOut.hour ? pillarsOut.hour.stage : null
      },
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
    solarClock: solarClock, inKrDst: inKrDst, inKr830: inKr830, KR_DST: KR_DST, KR_830: KR_830,
    twelveStage: twelveStage, STAGE_NAMES: STAGE_NAMES, STAGE_GOOD: STAGE_GOOD, STAGE_BAD: STAGE_BAD,
    legacyEokbu: legacyEokbu, legacyStrength: legacyStrength, legacyElements: legacyElements,
    ROOT_STEMS: ROOT_STEMS, WANG_TABLE: WANG_TABLE, wangKo: wangKo,
    STEM_HAPS: STEM_HAPS, YUKHAP: YUKHAP, SAMHAP: SAMHAP, BANGHAP: BANGHAP,
    SANG_TABLE: SANG_TABLE, JOHU_EL: JOHU_EL, chartModel: chartModel, relationEl: relationEl
  };
})(window);
