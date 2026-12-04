/* 동명록 v7.1 · 리포트 UI
 * 01 내 원국 & 핵심 설계도 → 02 앞으로 10년 대세운 로드맵 → 03 먼저 간 사람들의 반전과 궤적
 * → 04 지나온 길 & 오늘의 처방 (부록 · 실존 인물 상세 통계 데이터) → PPTX/PDF
 */
(function () {
  'use strict';

  // 사건 세분류(24분류)는 fine.js 의 규칙과 라벨을 그대로 쓴다.
  var FINE = window.FINE;
  var NF = FINE.N;
  var flabel = function (c) { return FINE.label(c); };
  var fgroup = function (c) { return FINE.group(c); };
  var fhint = function (c) { return FINE.hint(c); };
  // 세분류를 뽑는 순서 — 위기·드문 분류를 먼저 세워 한 분류가 목록을 독차지하지 않게 한다
  var FINE_ORDER = [3, 1, 2, 0, 7, 8, 5, 6, 10, 9, 12, 14, 13, 15, 16, 17, 20, 19, 18, 4, 22, 21, 11, 23];
  var FIELDS = ['정치·행정', '과학·학술', '기업·경영', '음악', '영화·방송', '문학·언론', '스포츠', '예술', '사회·활동', '종교', '기타', '법조·군인'];

  var DAY_DESC = [
    '곧게 뻗는 큰 나무. 시작을 여는 힘과 명분을 중시합니다.',
    '유연하게 감아 오르는 덩굴. 관계와 적응으로 자기 자리를 만듭니다.',
    '태양처럼 환하게 드러내는 불. 존재 자체가 신호가 됩니다.',
    '촛불처럼 정밀하게 비추는 불. 섬세한 집중과 헌신이 강점입니다.',
    '큰 산처럼 버티는 흙. 맡은 자리를 지키는 신뢰가 강점입니다.',
    '기름진 밭의 흙. 사람을 길러내고 삶을 알차게 가꿉니다.',
    '단단한 쇠. 결단과 실행으로 길을 열어 나갑니다.',
    '보석 같은 쇠. 정교함과 완성도로 빛을 냅니다.',
    '큰 물. 흐름을 읽고 그릇을 넓히는 힘이 있습니다.',
    '이슬비. 스며들어 쌓는 감각과 정보력이 강점입니다.'
  ];
  // 일간별 '마음 돌봄' — 왜 그동안 관계에서 혼자 참아왔는지, 무엇을 스스로에게 허락하면 좋은지.
  var DAY_HEART = [
    '혼자 서서 앞장서 온 시간이 길어, 기대는 법이 낯설 수 있습니다. 관계에서 지칠 때 건네는 “도와주세요” 한마디는 당신을 약하게 만들지 않습니다.',
    '상대에게 맞춰 주느라 내 마음을 뒤로 미뤄 온 시간이 있습니다. 경계를 세우는 일은 냉정함이 아니라 오래 함께하기 위한 예의입니다.',
    '환하게 비추느라 정작 내 그늘은 아무에게도 보여주지 못했습니다. 모두를 웃게 하는 일이 당신 한 사람의 몫은 아닙니다.',
    '정성껏 챙기면서도 정작 내가 받는 데는 서툴렀습니다. 받는 연습도 사랑의 한쪽입니다.',
    '버티는 일에 익숙해 아픈 말도 삼켜 왔습니다. 흔들려도 괜찮다는 말을 먼저 나에게 건네 주세요.',
    '사람을 길러내며 내 몫은 늘 뒤로 미뤘습니다. 챙기는 손길을 나에게도 한 번 돌려 주세요.',
    '결단으로 앞을 열어 왔지만, 그 과정에서 혼자 견딘 시간이 많습니다. 단단함 뒤에 남은 서운함도 인정해 주세요.',
    '완벽하고 싶은 마음에 스스로를 가장 많이 다그쳐 왔습니다. “조금 못나도 괜찮다”는 말이 당신에게 필요한 귀인입니다.',
    '넓게 흐르느라 내 마음의 바닥은 아무도 들여다보지 못했습니다. 멈추어 쉬는 것도 흐름의 한 부분입니다.',
    '스며들어 챙기느라 정작 필요한 것을 말하지 못했습니다. 조용히 원하는 것을 한 번 소리 내어 말해 보세요.'
  ];
  var DAY_SHORT = ['큰 나무처럼 곧게 자라는', '덩굴처럼 감아 오르는', '태양처럼 드러내는', '촛불처럼 파고드는',
    '큰 산처럼 버티는', '밭처럼 길러내는', '쇠처럼 결단하는', '보석처럼 다듬는', '큰물처럼 흐르는', '이슬비처럼 스며드는'];
  var EL_DESC = [
    '목(木)이 많은 편 — 성장·기획·확장의 기운이 앞섭니다.',
    '화(火)가 많은 편 — 표현·열정·드러남의 기운이 앞섭니다.',
    '토(土)가 많은 편 — 안정·중재·축적의 기운이 앞섭니다.',
    '금(金)이 많은 편 — 결단·정리·규율의 기운이 앞섭니다.',
    '수(水)가 많은 편 — 지혜·유연·정보의 기운이 앞섭니다.'
  ];
  var GOD_KEY = {
    '비견': '자립·동료', '겁재': '경쟁·함께', '식신': '생산·표현', '상관': '재능·드러남',
    '편재': '움직이는 재물·사업', '정재': '안정된 재물·계약', '편관': '책임·무게',
    '정관': '직책·평가', '편인': '전문성·직관', '정인': '배움·보호'
  };
  var GOD_PLAIN = {
    '비견': '내 힘으로 서는 시기', '겁재': '사람 사이에서 내 자리를 확인하는 시기', '식신': '만들고 표현하는 시기',
    '상관': '재능이 밖으로 드러나는 시기', '편재': '돈과 사람이 크게 움직이는 시기', '정재': '한 우물로 실속을 쌓는 시기',
    '편관': '책임이 무거워지는 시기', '정관': '자리와 평가가 따라오는 시기', '편인': '전문성으로 깊어지는 시기', '정인': '배우고 회복하는 시기'
  };
  var GOD_ADVICE = {
    '비겁': '스스로 서는 힘이 자라는 구간입니다. 남의 판에 올라타기보다 내 속도를 믿되, 옆 사람에게 기대는 법도 함께 익히면 좋습니다.',
    '식상': '마음과 재능을 꺼내 보이는 구간입니다. 만들고 쓴 것이 누군가에게 닿을 때 운도 함께 움직입니다.',
    '재성': '사람과 돈이 오가는 구간입니다. 새는 곳을 막는 만큼, 고마운 사람에게 먼저 베푸는 마음도 함께 두세요.',
    '관성': '책임과 자리가 붙는 구간입니다. 규칙과 평판을 차분히 챙기면 그 성실함이 오래 신뢰로 남습니다.',
    '인성': '배우고 회복하는 구간입니다. 공부와 재정비로 마음을 채우면 다음 구간의 그릇이 넓어집니다.'
  };
  var GOD_TRAP = {
    '비겁': '옆 사람 몫까지 떠안아 내가 먼저 지치는 것',
    '식상': '하고 싶은 말을 다 쏟아 마음과 다르게 전해지는 것',
    '재성': '서두르는 마음에 사람과 돈의 경계가 흐려지는 것',
    '관성': '책임을 혼자 떠안고 몸과 마음을 갈아 넣는 것',
    '인성': '준비만 쌓다 마음속 생각을 세상에 못 꺼내는 것'
  };
  var GOD_WEAPON = {
    '비겁': ['혼자서도 끝까지 해내는 단단함', '기댈 곳이 없을 때 오히려 내 힘이 또렷해집니다'],
    '식상': ['마음을 말과 결과물로 꺼내는 힘', '당신이 표현할 때 비로소 사람들이 당신을 알아봅니다'],
    '재성': ['사람과 흐름을 읽는 섬세한 감각', '기회를 실속 있는 일상으로 바꾸는 재주'],
    '관성': ['맡은 자리를 지켜내는 신뢰', '책임을 다할수록 사람들이 먼저 당신을 찾습니다'],
    '인성': ['오래 쌓아 자기 것으로 만드는 힘', '배운 것을 조용히 익혀 끝까지 남기는 사람']
  };
  var WATCH = {
    '비겁': ['관계의 경계', '체력·수면'],
    '식상': ['말과 약속', '휴대폰·SNS'],
    '재성': ['지출·투자', '보증·대출'],
    '관성': ['일과 건강', '평판·문서'],
    '인성': ['건강·휴식', '서류·학업']
  };
  var WATCH_LONG = {
    '비겁': '옆 사람의 부탁을 다 들어주다 내 체력과 마음이 먼저 지치는 일',
    '식상': '서두른 말이 오해로 번지고, 대충 넘긴 약속이 마음을 상하게 하는 일',
    '재성': '조급한 마음에 지출이 새고, 사람과 돈의 경계가 흐려지는 일',
    '관성': '책임이 한꺼번에 몰려 잠과 마음의 여유를 잃는 일',
    '인성': '생각이 길어져 몸이 처지고 결정이 미뤄지는 일'
  };
  // 그해의 십신 기운에 맞춘 '사람과 마음' 안내 — 귀인은 어디서 오고, 경계는 어떻게 지킬지.
  var HEART = {
    '비겁': '귀인은 나와 비슷한 자리에 서 있는 동료입니다 — 먼저 손을 내미는 쪽이 인연을 얻습니다. 마음의 경계는 “내가 감당할 만큼만”으로 정해 두세요.',
    '식상': '귀인은 내 이야기를 끝까지 들어 주는 사람입니다 — 표현할수록 인연이 가까워집니다. 말이 앞설 때는 한 박자 쉬어 가세요.',
    '재성': '귀인은 일과 돈 사이에서 만납니다 — 베푸는 사람에게 사람이 모입니다. 나눠 줄 때와 지킬 때를 구분하면 관계가 오래갑니다.',
    '관성': '귀인은 나를 알아봐 주는 윗사람과 조직입니다 — 성실함이 눈에 띄는 해입니다. 혼자 다 짊어지지 말고 도움을 청하세요.',
    '인성': '귀인은 스승이나 선배처럼 나를 아껴 주는 사람입니다 — 배움의 자리에 나가면 인연이 따라옵니다. 생각이 길어질 때는 몸을 먼저 움직이세요.'
  };

  var $ = function (s) { return document.querySelector(s); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); };
  var p2 = function (n) { return (n < 10 ? '0' : '') + n; };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  // ── v6.1 오행 색상 · 음양 굵기 ──────────────────────────────
  // saju.js 의 STEM_EL / BRANCH_EL 인덱스 순서(木火土金水)를 그대로 쓰고,
  // 천간·지지 모두 인덱스 짝수 = 양(굵게), 홀수 = 음(가늘게)로 표시한다.
  var EL_KEY = ['mu', 'hwa', 'to', 'geum', 'su'];
  function elChar(ch, dark) {
    var si = SAJU.STEMS.indexOf(ch), bi;
    var el, yy;
    if (si >= 0) {
      el = SAJU.STEM_EL[si];
      yy = si % 2 === 0 ? 'yy-yang' : 'yy-eum';
    } else {
      bi = SAJU.BRANCHES.indexOf(ch);
      if (bi < 0) return esc(ch);
      el = SAJU.BRANCH_EL[bi];
      yy = bi % 2 === 0 ? 'yy-yang' : 'yy-eum';
    }
    return '<span class="el el-' + EL_KEY[el] + ' ' + yy + (dark ? ' el-dark' : '') + '">' + ch + '</span>';
  }
  function elCharIdx(i, dark) {
    return '<span class="el el-' + EL_KEY[i] + (dark ? ' el-dark' : '') + '">' + SAJU.EL[i] + '</span>';
  }
  function gzChars(s, b, dark) { return elChar(SAJU.STEMS[s], dark) + elChar(SAJU.BRANCHES[b], dark); }

  // ── v7.4 만세력식 표기 — 은은한 오행 파스텔 틴트 배지 ─────────────
  // 만세력 앱 캡처처럼 '십성(위) → 간지 배지(가운데) → 지장간·지지 십성·12운성(아래)' 순서로 읽게 한다.
  // 배경은 원색 형광이 아니라 오행 5색을 12~15%만 섞은 틴트 + 1px 은은한 테두리(색 정의는 style.css 한 곳).
  function tintTile(han, ko, el, extra) {
    return '<span class="tile el-' + EL_KEY[el] + (extra ? ' ' + extra : '') + '">' +
      '<em class="tile-h">' + han + '</em><em class="tile-k">' + ko + '</em></span>';
  }
  function stageTone(name) {
    if (SAJU.STAGE_GOOD.indexOf(name) >= 0) return 'st-good';
    if (SAJU.STAGE_BAD.indexOf(name) >= 0) return 'st-bad';
    return 'st-mid';
  }
  function hiddenStrip(p) {
    return '<div class="pb-hid"><span class="hid-l">지장간</span><span class="hid-c">' +
      p.hidden.map(function (h) {
        return '<span class="hid el-' + EL_KEY[h.el] + (h.main ? ' main' : '') + '" title="' + h.s + '">' + h.ko + '</span>';
      }).join('') + '</span></div>';
  }
  var HAN_BAT = { '甲': 1, '乙': 1, '丙': 1, '丁': 1, '戊': 0, '己': 0, '庚': 1, '辛': 1, '壬': 1, '癸': 0,
    '子': 0, '丑': 1, '寅': 1, '卯': 0, '辰': 1, '巳': 0, '午': 0, '未': 0, '申': 1, '酉': 0, '戌': 1, '亥': 0 };
  var josa = function (word, kind) {
    if (!word) return '';
    var ch = word.charAt(word.length - 1);
    var code = ch.charCodeAt(0) - 0xAC00;
    var bat = HAN_BAT[ch] !== undefined ? !!HAN_BAT[ch] : (code >= 0 && code <= 11171 ? (code % 28 !== 0) : /[0-9]/.test(ch));
    if (kind === 'eun') return bat ? '은' : '는';
    if (kind === 'i') return bat ? '이' : '가';
    if (kind === 'eul') return bat ? '을' : '를';
    if (kind === 'gwa') return bat ? '과' : '와';
    return '';
  };

  var state = { sex: 'M', me: null, pool: null, match: null, stats: null, signals: null, summary: null };
  var rosterState = { mode: 'core' };

  // ── 데이터: 일주(60갑자) 샤드 ─────────────────
  // 전 세계 1850~2010년 출생 4,055,263명을 60개 일주 샤드로 나눠 두었다.
  // 사용자의 일주에 해당하는 샤드 1개(약 6.8만 명)만 받아 전수 대조한다.
  var TOTALS = { people: 4055263, eventPeople: 85478, events: 288703, eight: 9460, generated: '2026-12-03' };
  var SHARD = { mode: null, didx: null, rows: 0, eight: 0, error: null, seq: 0 };
  var WD = [], POOL = [], OG = [], ALL = [];
  var TOTAL_EVENTS = 0, WITH_TIME = 0;

  function mstemOf(yidx, mb) { return ((yidx % 10) % 5 * 2 + 2 + ((mb - 2 + 12) % 12)) % 10; }

  function shardFile(idx) { return 'ilju_' + (idx < 10 ? '0' : '') + idx + '.json'; }
  // 데이터·스크립트 버전 — 샤드/통계 JSON 이 갱신되면 반드시 올린다(재방문자 캐시 무효화).
  var VER = '7.6';
  function bustUrl(url) { return url + (url.indexOf('?') >= 0 ? '&' : '?') + 'v=' + VER; }
  function fetchJson(url) {
    var u = bustUrl(url);
    return fetch(u, { cache: 'default' }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status + ' — ' + u);
      return r.json();
    });
  }
  function rowKey(a) { return a[3] ? 'q:' + a[3] : 'n:' + a[0] + '|' + a[2]; }

  // 샤드 row → 앱 인물 객체. row[10]은 23시 이후 보정 전 일주이므로, 배치된 샤드 번호(보정 후)를 쓴다.
  function personFromRow(a, didx) {
    var ymd = String(a[2]).split('-').map(Number);
    var t = a[7] || null;
    var yidx = a[8], mb = a[9];
    var hs = null, hb = null;
    if (t) {
      var hh = +String(t).split(':')[0];
      hb = Math.floor(((hh + 1) % 24) / 2);
      hs = ((didx % 10) % 5 * 2 + hb) % 10;
    }
    return { n: a[0], s: a[1], b: a[2], q: a[3], f: a[4], e: a[5] || [], img: a[6] || null, t: t,
      y: ymd[0], m: ymd[1], d: ymd[2], pr: null, pl: null, src: 'wd', yidx: yidx, kr: a[11] || 0,
      didx: didx, mb: mb, ds: didx % 10, ys: yidx % 10, yb: yidx % 12, ms: mstemOf(yidx, mb),
      hs: hs, hb: hb };
  }

  function setDataset(list, mode) {
    ALL = list;
    WD = list.filter(function (p) { return p.e && p.e.length; });
    POOL = []; OG = [];
    TOTAL_EVENTS = WD.reduce(function (a, p) { return a + p.e.length; }, 0);
    WITH_TIME = list.filter(function (p) { return p.t && p.hs !== null && p.hs !== undefined; }).length;
    SHARD.mode = mode;
  }

  // 일주 샤드 1개(+ 출생시각 인덱스)를 받아 대조군을 만든다.
  function loadShard(me) {
    var didx = me.p.didx;
    var seq = ++SHARD.seq;
    var mainP = fetchJson('shards/' + shardFile(didx));
    var timeP = me.unknown ? Promise.resolve(null)
      : fetchJson('shards/time/' + shardFile(didx)).catch(function () { return null; });
    return Promise.all([mainP, timeP]).then(function (res) {
      if (seq !== SHARD.seq) return null;
      var rows = res[0], trows = res[1] || [];
      var seen = {}, list = [];
      for (var i = 0; i < rows.length; i++) { list.push(personFromRow(rows[i], didx)); seen[rowKey(rows[i])] = 1; }
      for (var j = 0; j < trows.length; j++) {
        var k = rowKey(trows[j]);
        if (seen[k]) continue;
        seen[k] = 1; list.push(personFromRow(trows[j], didx));
      }
      setDataset(list, 'shard');
      SHARD.didx = didx; SHARD.rows = rows.length; SHARD.eight = WITH_TIME; SHARD.error = null;
      return list;
    });
  }

  // fetch가 막히는 환경(file:// 등)에서는 기존 내장 데이터(7만 명)로 되돌린다.
  function loadLegacy() {
    function build() {
      var wd = (window.DONG_PEOPLE || []).map(function (a) {
        var ymd = a[2].split('-').map(Number);
        var t = a[7] || null;
        var yidx = a[8], mb = a[9], didx = a[10];
        var hs = null, hb = null;
        if (t) {
          var hh = +String(t).split(':')[0];
          if (hh >= 23) didx = (didx + 1) % 60;   // 자시(23시 이후)는 다음 날 일주
          hb = Math.floor(((hh + 1) % 24) / 2);
          hs = ((didx % 10) % 5 * 2 + hb) % 10;
        }
        return { n: a[0], s: a[1], b: a[2], q: a[3], f: a[4], e: a[5] || [], img: a[6] || null, t: t,
          y: ymd[0], m: ymd[1], d: ymd[2], pr: null, pl: null, src: 'wd', yidx: yidx, kr: a[11] || 0,
          didx: didx, mb: mb, ds: didx % 10, ys: yidx % 10, yb: yidx % 12, ms: mstemOf(yidx, mb), hs: hs, hb: hb };
      });
      var pool = [];
      String(window.DONG_POOL || '').split('\n').forEach(function (line) {
        if (!line) return;
        var f = line.split('|');
        if (f.length < 7) return;
        var ymd = f[2].split('-').map(Number);
        var yidx = +f[4], mb = +f[5], didx = +f[6], fld = +f[3];
        pool.push({ n: f[0], s: f[1], b: f[2], q: null, f: fld % 100, e: [], img: null, t: null, kr: fld >= 100 ? 1 : 0,
          y: ymd[0], m: ymd[1], d: ymd[2], pr: null, pl: null, src: 'pool', yidx: yidx,
          didx: didx, mb: mb, ds: didx % 10, ys: yidx % 10, yb: yidx % 12, ms: mstemOf(yidx, mb), hs: null, hb: null });
      });
      var og = (window.DONG_OGDB || []).map(function (a) {
        return { n: a[0], b: a[1], t: a[2] || null, occ: a[3], ctry: a[4], f: a[5],
          ys: a[6], yb: a[7], ms: a[8], mb: a[9], didx: a[10],
          hs: a[11] >= 0 ? a[11] : null, hb: a[12] >= 0 ? a[12] : null,
          ds: a[10] % 10, e: [], img: null, s: null, y: +a[1].slice(0, 4), src: 'og' };
      });
      setDataset(wd.concat(pool, og), 'legacy');
      WD = wd; POOL = pool; OG = og;
      TOTAL_EVENTS = wd.reduce(function (a, p) { return a + p.e.length; }, 0);
    }
    if (window.DONG_PEOPLE || window.DONG_POOL) { build(); return Promise.resolve(ALL); }
    return new Promise(function (resolve, reject) {
      var files = ['data.js', 'data-pool.js', 'data-ogdb.js'], i = 0;
      (function next() {
        if (i >= files.length) { try { build(); resolve(ALL); } catch (e) { reject(e); } return; }
        var s = document.createElement('script');
        s.src = files[i++] + '?v=5.4';
        s.onload = next;
        s.onerror = function () { reject(new Error('내장 데이터를 불러오지 못했습니다.')); };
        document.head.appendChild(s);
      })();
    });
  }

  // 표지·통계에 쓰는 전체 모수 (shards/stats.json, 실패하면 상수 유지)
  function loadTotals() {
    fetchJson('shards/stats.json').then(function (s) {
      var a = (s && (s.after || s)) || null;
      if (!a) return;
      TOTALS.people = a.total || a.total_people || TOTALS.people;
      TOTALS.eventPeople = a.events_people || TOTALS.eventPeople;
      TOTALS.events = a.events_total || TOTALS.events;
      TOTALS.eight = a.eight_char || TOTALS.eight;
    }).catch(function () {});
  }

  function ensurePr(p) {
    if (p.pr) return p.pr;
    try { p.pr = SAJU.profile(p.y, p.m, p.d, p.s || 'M'); } catch (e) { p.pr = null; }
    return p.pr;
  }

  function dwOf(pr, age) {
    var L = pr.dw.list;
    if (!pr) return null;
    if (age < L[0].fromAge) return null;
    for (var i = 0; i < L.length; i++) if (age >= L[i].fromAge && age < L[i].toAge) return L[i];
    return L[L.length - 1];
  }
  function eventGod(p, year) {
    var pr = ensurePr(p);
    if (!pr) return null;
    var dw = dwOf(pr, year - p.y);
    return dw ? dw.god : null;
  }
  function photo(p) {
    if (!p.img) return null;
    return 'https://commons.wikimedia.org/wiki/Special:FilePath/' + encodeURIComponent(p.img) + '?width=260';
  }
  function withEvents(list) { return list.filter(function (p) { return p.e && p.e.length; }); }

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

    // 리포트를 연 뒤 이름을 고치면 탭 제목(=PDF 파일명)도 바로 따라간다.
    var nameEl = $('#name');
    if (nameEl) nameEl.addEventListener('input', function () { if (state.me) applyPdfTitle(); });

    $('#form').addEventListener('submit', function (ev) {
      ev.preventDefault();
      var bd = $('#birth').value;
      if (!bd) { $('#birth').focus(); return; }
      var p = bd.split('-').map(Number);
      var unknown = unk.checked || hEl.value === '';
      var solEl = $('#solarAdjust');
      run({
        name: ($('#name').value || '').trim(), sex: state.sex,
        y: p[0], m: p[1], d: p[2],
        h: unknown ? 12 : +hEl.value, mi: unknown ? 0 : (+mEl.value || 0),
        unknown: unknown,
        solarAdjust: solEl ? solEl.checked : true   // 진태양시 보정 (기본 켜짐)
      });
    });
  }

  // ── 실행 ───────────────────────────────────
  function loadingBlock(me) {
    var gz = SAJU.STEMS[me.p.ds] + SAJU.BRANCHES[me.p.db];
    return '<section class="loading" id="loading">' +
      '<div class="spin" aria-hidden="true"></div>' +
      '<div class="load-t" id="loadTitle">일주 샤드(약 6.8만 명) 불러오는 중...</div>' +
      '<div class="load-d" id="loadDesc">' + gz + '일주 · 전체 4,055,263명 중 이 일주 샤드 1개만 받습니다. 첫 방문에만 약 5MB(압축 약 1.5MB)를 내려받고, 다음부터는 브라우저 캐시에서 바로 엽니다.</div>' +
      '<div class="load-bar"><i id="loadBar"></i></div></section>';
  }
  // ── PDF 저장 파일명 ─────────────────────────
  // 브라우저는 'PDF로 저장'할 때 문서 제목(document.title)을 기본 파일명으로 쓴다.
  // v7.6: 모바일 브라우저(삼성 인터넷 등)는 인쇄 미리보기에서 사용자가 '저장'을 누르기까지
  // 몇 초가 걸리고 afterprint 시점도 제각각이라, 인쇄 뒤 제목을 되돌리면(v7.5) 그 원래 제목이
  // 파일명으로 저장됐다. 그래서 리포트가 열려 있는 동안에는
  // document.title 을 '동명록_{이름}_나와 결이 같은 사람들'로 계속 유지하고,
  // 인쇄 직전(beforeprint·PDF 버튼)과 이름 수정 때마다 최신 입력값으로 다시 맞춘다.
  // (입력 화면으로 되돌아가는 경로가 생기면 그때만 BASE_TITLE 로 복구하면 된다.)
  var BASE_TITLE = '동명록 | 나와 같은 사주를 타고난 사람들';
  var PDF_TAIL = '나와 결이 같은 사람들';
  // 파일명에 쓸 수 없는 문자(/:*?"<>|\ 와 제어문자)는 지우고, 길이도 줄인다.
  function fileSafe(s) {
    return String(s == null ? '' : s)
      .replace(/[\/\\:*?"<>|]/g, '')
      .replace(/[\u0000-\u001f\u007f]/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 20);
  }
  function pdfTitle() {
    var me = state.me;
    if (!me || !me.input) return BASE_TITLE;
    // 인쇄 직전에 이름 칸을 고쳤다면 그 최신 입력값을 먼저 쓴다.
    var el = $('#name');
    var nm = fileSafe(el && el.value !== undefined && el.value !== '' ? el.value : (me.input.name || ''));
    return '동명록_' + (nm ? nm + '_' : '') + PDF_TAIL;
  }
  function applyPdfTitle() { document.title = pdfTitle(); return document.title; }
  // Ctrl+P·브라우저 메뉴 인쇄도 beforeprint에서 최신 값으로 맞춘다.
  // afterprint 복구는 없다 — 모바일에서 저장이 끝날 때까지 제목을 그대로 둬야 파일명이 맞는다.
  window.addEventListener('beforeprint', applyPdfTitle);

  function setLoadText(t) { var el = $('#loadTitle'); if (el) el.textContent = t; }
  function setLoadBar(pct) { var el = $('#loadBar'); if (el) el.style.width = Math.max(6, Math.min(100, pct)) + '%'; }

  function run(input) {
    var me = SAJU.analyze(input);
    state.me = me;
    var rep = $('#report');
    rep.hidden = false;
    rep.innerHTML = loadingBlock(me);
    rep.classList.remove('fade-in');
    void rep.offsetWidth;
    rep.classList.add('fade-in');
    rep.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setLoadBar(16);
    loadShard(me).then(function (list) {
      if (!list) return;
      setLoadBar(88);
      finishRun(me);
    }).catch(function (err) {
      SHARD.error = err && err.message ? err.message : String(err);
      setLoadText('샤드를 불러오지 못해 내장 대조군(7만 명)으로 계산합니다...');
      setLoadBar(40);
      return loadLegacy().then(function () { finishRun(me); }).catch(function (e2) {
        rep.innerHTML = '<section class="loading err"><div class="load-t">데이터를 불러오지 못했습니다</div>' +
          '<div class="load-d">네트워크 또는 브라우저 보안 설정 때문에 일주 샤드를 읽지 못했습니다. (파일을 직접 열었다면 웹 서버로 열어야 합니다.)<br><code>' +
          esc(SHARD.error || (e2 && e2.message)) + '</code></div></section>';
      });
    });
  }

  function finishRun(me) {
    state.match = doMatch(me);
    state.stats = buildStats(me, state.match);
    fineMode.wide = false;   // 새로 열 때는 정직한 기본 기준(8자·삼주+성별)부터
    rosterState.mode = defaultRosterMode(state.match);   // 명부도 리포트 기본 표본과 같은 범위부터
    state.signals = seunSignals(me);
    state.summary = buildSummary(me, state.signals);
    render(me, state.match, state.stats);
    applyPdfTitle();   // 리포트를 연 동안 탭 제목도 PDF 파일명과 같게
    var status = $('#buildStatus');
    if (status) {
      status.textContent = SHARD.mode === 'shard'
        ? '이 리포트는 전체 ' + TOTALS.people.toLocaleString() + '명 중 ' + SHARD.rows.toLocaleString() + '명(일주 샤드) 전수 대조로 계산했습니다.'
        : '네트워크 문제로 내장 대조군(7만 명)으로 계산했습니다.';
    }
  }

  function doMatch(me) {
    var p = me.p, sex = me.input.sex, hasTime = !me.unknown;
    var t = { t8: [], samju: [], core: [], ref: [], dm: [], t2: [], t3: [], t4: [] };
    ALL.forEach(function (x) {
      x._t = 0;
      if (x.didx === p.didx && x.mb === p.mb) {
        if (x.ys === p.ys && x.yb === p.yb && x.ms === p.ms) {
          if (x.s === sex) {
            t.samju.push(x); x._t = 2;
            if (hasTime && x.hs !== null && x.hs !== undefined && x.hs === p.hs && x.hb === p.hb) { t.t8.push(x); x._t = 3; }
          }
        }
      }
      if (x.didx === p.didx && x.mb === p.mb && x.s === sex) { t.core.push(x); if (!x._t) x._t = 1; }   // 최소 기준: 성별+일주+월지
      if (x.didx === p.didx && x.mb === p.mb) t.dm.push(x);                    // 일주·월지(성별 무관)
      if (x.ds === p.ds && x.mb === p.mb && x.s === sex) t.t2.push(x);          // 일간·월지·성별
      if (x.didx === p.didx) t.t3.push(x);
      if (x.ds === p.ds && SHARD.mode !== 'shard') t.t4.push(x);                // 일간 일치(샤드 밖은 볼 수 없음)
    });
    // 일주 샤드는 같은 일주만 담으므로 '일간 일치'는 일주 일치와 같은 범위까지만 볼 수 있다
    if (SHARD.mode === 'shard') t.t4 = t.t3.slice();
    t.ref = t.dm.concat(t.t3.filter(function (x) { return t.dm.indexOf(x) < 0; }));
    t.t1 = t.core;   // 하위 모듈 호환
    return t;
  }

  function countEvents(list) { return list.reduce(function (a, p) { return a + p.e.length; }, 0); }

  function buildStats(me, m) {
    // 대세운 유사도 순: ①성별·월지·일주 ②성별·월지·일간 ③일주·월지 ④일주 ⑤일간
    var pools = [
      { key: 't8', label: '8자+성별 완전 일치', short: '8자 완전 일치', list: m.t8 },
      { key: 'samju', label: '삼주+성별 일치', short: '삼주 일치', list: m.samju },
      { key: 'core', label: '최소 기준(성별·일주·월지)', short: '최소 기준', list: m.core },
      { key: 'dm', label: '일주·월지(성별 무관)', short: '일주·월지', list: m.dm },
      { key: 'd', label: '일주 일치(60갑자)', short: '일주 일치', list: m.t3 },
      { key: 'g', label: '일간 일치', short: '일간 일치', list: m.t4 }
    ];
    var chosen = null;
    for (var i = 0; i < pools.length; i++) {
      var n = countEvents(pools[i].list);
      if (withEvents(pools[i].list).length >= 4 && n >= 24) { chosen = pools[i]; break; }
    }
    if (!chosen) chosen = pools[pools.length - 1];

    var god = me.current ? me.current.god : null;
    var godEl = god === null ? null : SAJU.GOD_EL[god];
    var all = [], sameGod = [];
    chosen.list.forEach(function (p) {
      (p.e || []).forEach(function (ev) {
        var g = eventGod(p, ev[0]);
        var item = { p: p, y: ev[0], cat: fineOf(ev), label: ev[2], sev: ev[3] || 0, age: ev[0] - p.y, god: g,
          godEl: g === null ? null : SAJU.GOD_EL[g] };
        all.push(item);
        if (godEl !== null && g !== null && SAJU.GOD_EL[g] === godEl) sameGod.push(item);
      });
    });

    function tally(list) {
      var c = zeroTally();
      list.forEach(function (x) { c[x.cat] += 1; });
      return c;
    }
    var base = sameGod.length >= 4 ? sameGod : all;
    var useGod = sameGod.length >= 4;
    var nearAge = all.filter(function (x) { return Math.abs(x.age - me.age) <= 5; });

    return {
      pool: chosen, poolLabel: chosen.label, poolShort: chosen.short,
      people: withEvents(chosen.list).length, poolSize: chosen.list.length,
      events: all.length, base: base, useGod: useGod, god: god, godEl: godEl,
      counts: tally(base), total: base.length,
      all: all, sameGod: sameGod,
      nearAge: nearAge.length, nearAgeCat: tally(nearAge),
      ladder: { samju: m.samju.length, t8: m.t8.length, core: m.core.length, t1: m.core.length,
        t2: m.t2.length, dm: m.dm.length, t3: m.t3.length, t4: m.t4.length }
    };
  }

  // ── 궁위(宮位) 상호작용 ─────────────────────
  var PALACES = [
    { k: 'year', label: '년주', mean: '조상·초년·대외 환경' },
    { k: 'month', label: '월주', mean: '직장·부모·사회활동' },
    { k: 'day', label: '일주', mean: '나·배우자·기반' },
    { k: 'hour', label: '시주', mean: '자녀·결실·말년' }
  ];
  var REL_TEXT = {
    '충': {
      year: '소속·평판·대외 환경이 흔들립니다 — 이사, 직장 이동, 윗사람과의 마찰',
      month: '직장·조직 개편, 부서 이동, 부모·가족 문제',
      day: '배우자·파트너와의 갈등, 주거·계약 변동, 몸의 피로',
      hour: '자녀·후배 문제, 말년 계획의 차질, 계약 종료'
    },
    '합': {
      year: '바깥 인연이 맺어집니다 — 새 소속, 협력 제안, 평판 상승',
      month: '일과 사람이 연결됩니다 — 새로운 인연, 함께하는 일, 자리 이동의 기회',
      day: '배우자·파트너십에 결실 — 혼인·동거·공동 계약, 몸의 회복',
      hour: '자녀·후배와의 결실 — 새 식구, 작품 완성, 말년 설계'
    },
    '형': {
      year: '윗사람·제도와 부딪힙니다 — 서류·허가 문제, 구설',
      month: '직장에서 얽힙니다 — 업무 분쟁, 평가 마찰, 문서 실수',
      day: '가까운 사람과 얽힙니다 — 가족 갈등, 계약 분쟁, 건강 검진 필요',
      hour: '후배·자녀 문제로 얽힙니다 — 책임 소재, 말실수'
    }
  };

  function branchRel(a, b) {
    if (a === null || a === undefined || b === null || b === undefined) return null;
    if (Math.abs(a - b) === 6) return '충';
    var lo = Math.min(a, b), hi = Math.max(a, b);
    if (['0-1', '2-11', '3-10', '4-9', '5-8', '6-7'].indexOf(lo + '-' + hi) >= 0) return '합';
    if ((a === 2 && b === 5) || (a === 5 && b === 2) || (a === 2 && b === 8) || (a === 8 && b === 2) ||
        (a === 5 && b === 8) || (a === 8 && b === 5)) return '형';
    if ((a === 1 && b === 10) || (a === 10 && b === 1) || (a === 1 && b === 7) || (a === 7 && b === 1) ||
        (a === 10 && b === 7) || (a === 7 && b === 10)) return '형';
    if ((a === 0 && b === 3) || (a === 3 && b === 0)) return '형';
    if (a === b && [4, 6, 9, 11].indexOf(a) >= 0) return '형';
    return null;
  }

  function palaceHits(me, br) {
    var out = [];
    PALACES.forEach(function (pl) {
      var nb = pl.k === 'year' ? me.p.yb : pl.k === 'month' ? me.p.mb : pl.k === 'day' ? me.p.db : (me.unknown ? null : me.p.hb);
      if (nb === null || nb === undefined) return;
      var r = branchRel(br, nb);
      if (r) out.push({ palace: pl.label, mean: pl.mean, rel: r, text: REL_TEXT[r][pl.k] });
    });
    return out;
  }

  // ── 세운 신호등(10년) — 등급은 v5.9 약식 규칙 그대로 ─────────
  // 85,413명 재검증 결과(analysis/재검증비교_v6.md): 고전 엔진으로 등급을 바꿔도 위기 사건 예측력은
  // 생기지 않았고(두 엔진 모두 p>0.18), 기존의 미세한 차이는 오히려 사라졌다. 그래서 등급은 v5.9의
  // 약식 점수(억부 용신·기신 + 충·십신)를 그대로 쓰고, 고전 엔진(성패·조후·통근·12운성)은 원국 해석에만 쓴다.
  function clash(a, b) { return Math.abs(a - b) === 6; }

  function seunSignals(me) {
    var lg = me.legacy || { yong: me.eokbu.yong, gi: me.eokbu.gi, strong: me.eokbu.strong };
    var yong = lg.yong;
    // v7.2: 기신은 '용신을 剋하는 오행', 희신은 '용신을 生하는 오행' — 방향을 바로잡았다.
    var gi = SAJU.CONTROLS.indexOf(yong);
    var heui = SAJU.GENERATES.indexOf(yong);
    var giGod = lg.gi;
    var cur = me.current;
    var out = [];
    for (var y = me.todayYear; y < me.todayYear + 10; y++) {
      var s = SAJU.seun(y);
      var god = SAJU.tenGod(me.p.ds, s.s);
      var ge = SAJU.GOD_EL[god];
      var stemEl = SAJU.STEM_EL[s.s], brEl = SAJU.BRANCH_EL[s.b];
      var score = 0, reasons = [];
      if (stemEl === gi) { score += 2; reasons.push('천간이 흐름을 누르는 ' + SAJU.EL[gi] + ' 기운'); }
      if (brEl === gi) { score += 2; reasons.push('지지가 흐름을 누르는 ' + SAJU.EL[gi] + ' 기운'); }
      if (stemEl === yong) { score -= 1; reasons.push('천간이 흐름을 돕는 ' + SAJU.EL[yong] + ' 기운'); }
      if (brEl === yong) { score -= 1; reasons.push('지지가 흐름을 돕는 ' + SAJU.EL[yong] + ' 기운'); }
      if (clash(s.b, me.p.db)) { score += 2; reasons.push('일지(배우자·내 자리)와 정면 충돌'); }
      if (s.b === me.p.db) { score += 1; reasons.push('일지와 같은 글자가 겹치는 복음'); }
      if (clash(s.b, me.p.mb)) { score += 1; reasons.push('월지(직장·체력)와 충돌'); }
      if (clash(s.b, me.p.yb)) { score += 1; reasons.push('년지(뿌리·평판)와 충돌'); }
      if (cur && clash(s.b, cur.br)) { score += 2; reasons.push('지금 대운과 부딪히는 해 — 크게 벌이기보다 지키는 편이 좋습니다'); }
      if (cur && s.b === cur.br) { score += 1; reasons.push('지금 대운과 같은 글자가 겹치는 해 — 새 일보다 정리에 어울립니다'); }
      if (ge === giGod) { score += 1; reasons.push('흐름에 불리한 ' + giGod + ' 기운이 겹침'); }
      if (!lg.strong && (god === 6 || god === 4)) { score += 1; reasons.push('신약한 일간을 누르는 ' + SAJU.GODS[god] + ' 기운'); }
      if (brEl === heui) { score -= 1; }

      var palaces = palaceHits(me, s.b);
      if (palaces.some(function (x) { return x.rel === '형' && x.palace === '일주'; })) score += 1;

      var level = score >= 5 ? 'red' : score >= 2 ? 'yellow' : 'green';
      var stage = SAJU.twelveStage(me.p.ds, s.b);
      // v7.4: 세운 지지의 십성도 원국·대운과 같은 기준(지지 본기=정기)으로 읽는다
      var bMain = SAJU.JIJANGAN[s.b][SAJU.JIJANGAN[s.b].length - 1];
      var bGod = SAJU.tenGod(me.p.ds, SAJU.STEMS.indexOf(bMain));
      out.push({
        year: y, gz: SAJU.STEMS[s.s] + SAJU.BRANCHES[s.b], stem: s.s, branch: s.b,
        god: god, godName: SAJU.GODS[god], godEl: ge, age: y - me.input.y,
        bGod: bGod, bGodName: SAJU.GODS[bGod],
        stage: stage ? stage.name : null,   // 표시용(점수 미반영)
        score: score, level: level, reasons: reasons, palaces: palaces,
        watch: WATCH[ge].slice(), watchLong: WATCH_LONG[ge]
      });
    }
    return out;
  }

  // 해의 온도 — 경고보다 '어떻게 지나면 좋은지'가 먼저 읽히도록.
  function levelWord(l) { return l === 'red' ? '나를 지키는 해' : l === 'yellow' ? '잠시 숨을 고를 해' : '운이 환하게 열리는 해'; }
  function levelIcon(l) { return l === 'red' ? '🔴' : l === 'yellow' ? '🟡' : '🟢'; }

  // ── 3줄 요약 ───────────────────────────────
  function natalGodCounts(me) {
    var p = me.p;
    var stems = [p.ys, p.ms, p.ds];
    var branches = [p.yb, p.mb, p.db];
    if (!me.unknown) { stems.push(p.hs); branches.push(p.hb); }
    var c = { '비겁': 0, '식상': 0, '재성': 0, '관성': 0, '인성': 0 };
    stems.forEach(function (s) { c[SAJU.GOD_EL[SAJU.tenGod(p.ds, s)]] += 1.2; });
    branches.forEach(function (b) {
      var hidden = SAJU.JIJANGAN[b];
      var main = hidden[hidden.length - 1];
      var idx = SAJU.STEMS.indexOf(main);
      if (idx >= 0) c[SAJU.GOD_EL[SAJU.tenGod(p.ds, idx)]] += 1;
    });
    return c;
  }

  function buildSummary(me, signals) {
    var c = natalGodCounts(me);
    // 무기는 '가장 센 기운'이 아니라 '균형을 잡아 주는 기운' — 신약이면 인성·비겁, 신강이면 식상·재성·관성
    var sup = me.eokbu.strong ? ['식상', '재성', '관성'] : ['인성', '비겁'];
    sup.sort(function (a, b) { return (c[b] || 0) - (c[a] || 0); });
    var topGod = sup[0];
    if (!c[topGod]) {
      topGod = '비겁';
      Object.keys(c).forEach(function (k) { if (c[k] > c[topGod]) topGod = k; });
    }
    var weapon = GOD_WEAPON[topGod];
    var cur = me.current;
    var trapEl = cur ? SAJU.GOD_EL[cur.god] : '재성';
    var worst = signals.slice().sort(function (a, b) { return b.score - a.score; })[0];
    var best = signals.slice().sort(function (a, b) { return a.score - b.score; })[0];
    return {
      weapon: { title: weapon[0], body: weapon[1], god: topGod, score: c[topGod],
        need: me.eokbu.strong ? '힘을 빼서 균형을 잡는' : '부족한 힘을 보태는' },
      trap: { title: GOD_TRAP[trapEl], god: trapEl, gz: cur ? SAJU.STEMS[cur.s] + SAJU.BRANCHES[cur.br] : '',
        godName: cur ? gods2(cur) : '', isGi: trapEl === (me.yongsin ? me.yongsin.gi : me.eokbu.gi) },
      worst: worst, best: best
    };
  }

  // ── 렌더 ───────────────────────────────────
  function pillarCard(label, pl, isDay, unknown) {
    if (!pl) {
      return '<div class="pillar unknown"><div class="plabel">' + label + '</div>' +
        '<div class="phan">미확인</div><div class="pko">출생시각 모름</div>' +
        '<div class="pgod">시주 제외 · 삼주 기준</div></div>';
    }
    return '<div class="pillar' + (isDay ? ' day' : '') + '">' +
      '<div class="plabel">' + label + '</div>' +
      '<div class="phan">' + gzChars(pl.s, pl.b) + '</div>' +
      '<div class="pko">' + SAJU.STEMS_KO[pl.s] + SAJU.BRANCHES_KO[pl.b] + '</div>' +
      '<div class="pgod">' + SAJU.GODS[pl.god] + '</div></div>';
  }

  // ══ v5 · 4단계 리포트 ═════════════════════════════════════════
  var DOMAINS = {
    root: { label: '집안·초년', ic: '家' },
    work: { label: '직업·재물', ic: '業' },
    bond: { label: '인연·가족', ic: '緣' },
    body: { label: '건강·위기', ic: '危' },
    end: { label: '말년·사망', ic: '終' }
  };
  var DOMAIN_ORDER = ['root', 'work', 'bond', 'body', 'end'];
  var DOMAIN_RULE = '분류 규칙 — 20세 이전 사건은 집안·초년, 사망과 70세 이후는 말년·사망, 그 밖은 사건 종류(직업/인연/건강)로 나눴습니다.';
  var DECADES = [
    { label: '10~20대', from: 10, to: 30, mid: 20 },
    { label: '30대', from: 30, to: 40, mid: 35 },
    { label: '40대', from: 40, to: 50, mid: 45 },
    { label: '50대', from: 50, to: 60, mid: 55 },
    { label: '60대+', from: 60, to: 130, mid: 65 }
  ];
  var PREP = {
    '비겁': '옆 사람의 부탁까지 다 떠안지 말고, 내 체력과 마음의 경계를 먼저 챙기세요. 혼자 정할 일은 혼자 정해도 좋습니다.',
    '식상': '만들어 둔 것을 꺼내 말과 글로 남기기 좋은 해입니다. 표현이 사람을 부르는 때이니, 하고 싶던 이야기를 미루지 마세요.',
    '재성': '들어오는 것보다 새는 곳을 먼저 살피되, 아끼는 만큼 나를 위한 쓰임도 남겨 두세요.',
    '관성': '맡은 일과 문서를 차분히 정리하세요. 그 성실함을 알아보는 사람이 이 해에 나타납니다.',
    '인성': '공부와 재정비, 충분한 휴식으로 마음을 채우기 좋은 해입니다. 스승과 선배에게 배울 것이 생깁니다.'
  };
  var PALACE_CAUTION = { year: '소속·평판·대외 환경', month: '직장·부모·건강', day: '배우자·주거·약속', hour: '자녀·후배·말년 계획' };

  function evText(t) { return String(t == null ? '' : t).replace(/\s+/g, ' ').trim(); }
  // 사건 배열 [연도, 기존분류, 원문, 위기] 끝의 5번째 칸이 세분류 코드. 없으면 그 자리에서 계산해 채운다.
  function fineOf(ev) {
    if (ev.length > 4 && typeof ev[4] === 'number') return ev[4];
    var c = FINE.classify(ev[2]);
    ev[4] = c;
    return c;
  }
  function zeroTally() {
    var a = [];
    for (var i = 0; i < NF; i++) a.push(0);
    return a;
  }
  function evNoise(t) {
    if (!t) return true;
    if (/사망|별세|서거|작고|타계|순국|전사|피살/.test(t)) return false;
    if (t.length < 7) return true;
    if (/…|\.\.\.$/.test(t)) return true;
    if (/^분류:/.test(t)) return true;
    if (/\(\d{4}년 \d{1,2}월 \d{1,2}일\s*~/.test(t)) return true;
    if (/^(목차|각주|외부 링크|같이 보기)/.test(t)) return true;
    if (/^《[^》]+》\s*(\([^)]*\))?$/.test(t)) return true;
    return false;
  }
  function domainOf(ev, age) {
    var t = evText(ev[2]);
    if (/사망|별세|서거|작고|타계|순국|전사|피살|암살/.test(t)) return 'end';
    if (/드라마|영화|단막극|출연|방송|개봉|앨범|음반|노래|배역|공연|뮤지컬|연극|예능|프로그램|시즌|데뷔|입단|취임|당선|수상|우승|금메달|출전|계약|창업|설립|발매|출간|합격|졸업|임명|선출|이적|개교/.test(t)) return 'work';
    if (/결혼|혼인|이혼|사별|약혼|부인|아내|남편|배우자|자녀|아들|딸|출생|출산|아버지|어머니|부친|모친|형제|자매/.test(t)) return 'bond';
    if (ev[1] === 6) return 'body';
    if (age >= 70) return 'end';
    if (age <= 19) return 'root';
    if (ev[1] === 2 || ev[1] === 3) return 'bond';
    return 'work';
  }
  function pv(p) {
    if (p._pv) return p._pv;
    var out = [];
    (p.e || []).forEach(function (ev) {
      var t = evText(ev[2]);
      if (evNoise(t)) return;
      var age = ev[0] - p.y;
      out.push({ p: p, y: ev[0], age: age, cat: fineOf(ev), label: t, sev: ev[3] || 0, dom: domainOf(ev, age) });
    });
    out.sort(function (a, b) { return a.age - b.age; });
    var seen = {}, ded = [];
    out.forEach(function (x) {
      var k = x.y + '|' + x.label;
      if (seen[k]) return;
      if (x.dom === 'end' && ded.some(function (y) { return y.dom === 'end' && y.y === x.y; })) return;
      seen[k] = 1;
      ded.push(x);
    });
    p._pv = ded;
    return ded;
  }
  function evWeight(x) {
    var s = 2;
    if (x.sev) s += 2;
    if (/사망|별세|서거|결혼|이혼|취임|당선|수상|데뷔|입단|창업|출간|개봉|우승|금메달|노벨|대통령|대상/.test(x.label)) s += 2;
    if (x.dom === 'bond' || x.dom === 'end') s += 1;
    if (/^《/.test(x.label)) s -= 1.5;
    if (/대상이었다|사찰|의혹|비판|구설|고소|소송/.test(x.label)) s -= 1;
    return s;
  }
  function birthStr(me) { return me.input.y + '-' + p2(me.input.m) + '-' + p2(me.input.d); }
  function dwAt(p, age) {
    var pr = ensurePr(p);
    if (!pr) return null;
    var d = dwOf(pr, age);
    return d ? { gz: SAJU.STEMS[d.s] + SAJU.BRANCHES[d.br], god: gods2(d), el: SAJU.GOD_EL[d.god] } : null;
  }
  function myDwAt(me, age) { return dwOf({ dw: me.daewoon }, age); }
  function tierLabel(p, me, m) {
    if (p.b === birthStr(me)) return '생일까지 같음';
    if (m.samju.indexOf(p) >= 0) return '삼주 일치';
    if (m.core.indexOf(p) >= 0) return '성별·일주·월지 일치';
    if (m.dm.indexOf(p) >= 0) return '일주 일치';
    if (m.t3.indexOf(p) >= 0) return '일주 일치';
    return '일간 일치';
  }
  function rhythmLine(me, p) {
    if (p.s === me.input.sex && p.mb === me.p.mb) return '대운 리듬 · 나와 같음(성별·월지 일치)';
    if (p.mb === me.p.mb) return '대운 리듬 · 월지는 같고 성별이 달라 순행·역행이 반대';
    return '대운 리듬 · 일주만 같아 10년 흐름은 다름';
  }
  function topPeople(me, m, n) {
    var bstr = birthStr(me);
    var list = st().pool.list.filter(function (p) { return pv(p).length >= 1; });
    var score = function (p) {
      var ev = (p.e || []).length;
      return (p.b === bstr ? 8 : 0) + tierOf(p, m) * 3 + (p.img ? 2.5 : 0) + (p.kr ? 2 : 0) +
        Math.min(4, ev / 2) + Math.min(2, pv(p).length / 3);
    };
    list.sort(function (a, b) { return score(b) - score(a); });
    var out = [], seen = {};
    list.forEach(function (p) {
      if (out.length >= n) return;
      var k = p.n + '|' + p.b;
      if (seen[k]) return;
      seen[k] = 1; out.push(p);
    });
    return out;
  }
  function st() { return state.stats; }

  function secHead(num, title, desc) {
    return '<div class="sec-head"><span class="sec-num">' + num + '</span><h2>' + title + '</h2>' +
      (desc ? '<div class="desc">' + desc + '</div>' : '') + '</div>';
  }
  // 기·승·전·결 — 앞 장의 결론을 받아 다음 장을 여는 한 줄. 읽는 흐름만 잇고 예언은 하지 않는다.
  function bridge(text) {
    return '<div class="bridge"><p>' + text + '</p></div>';
  }
  function subHead(t, d) {
    return '<div class="sub-h"><h3>' + t + '</h3>' + (d ? '<span>' + d + '</span>' : '') + '</div>';
  }
  function clampText(t, n) { t = evText(t); return t.length > n ? t.slice(0, n - 1) + '…' : t; }
  function showLabel(t, n) {
    var x = evText(t).replace(/[.…\s]+$/, '');
    return n ? clampText(x, n) : x;
  }

  // ── 표지 ─────────────────────────────
  // 표지 첫 문장 — 연구 보고서가 아니라 '나를 향한 질문'으로 연다.
  function coverHook(me) {
    var cur = me.current;
    var h = '<div class="cover-hook">';
    h += '<div class="ch-k">PROLOGUE · 당신의 다음 10년</div>';
    if (cur) {
      h += '<p class="ch-lead">지금 <b>' + gzChars(cur.s, cur.br, true) + ' ' + gods2(cur) +
        ' 대운</b>(' + cur.fromAge + '–' + cur.toAge + '세)의 한가운데, 만 ' + me.age + '세의 문 앞에 서 계십니다.</p>';
    } else {
      h += '<p class="ch-lead">만 ' + me.age + '세, 아직 첫 대운의 문턱에 서 계십니다.</p>';
    }
    h += '<p class="ch-q">나와 같은 결을 타고난 선배들은 이 시기에 무엇을 얻고, 무엇을 마음에 새겼을까요? ' +
      '지금 내 앞의 10년 — <b>문이 열리는 때</b>와 <b>잠시 숨을 고를 때</b>를 미리 짚어봅니다.</p>';
    h += '</div>';
    return h;
  }
  function coverBlock(me) {
    var name = me.input.name || '당신';
    var sexTxt = me.input.sex === 'M' ? '남성' : '여성';
    var birthTxt = me.input.y + '.' + p2(me.input.m) + '.' + p2(me.input.d) +
      (me.unknown ? ' · 시각 미상' : ' · ' + p2(me.input.h) + ':' + p2(me.input.mi));
    var cur = me.current;
    var cols = [[me.p.ys, me.p.yb], [me.p.ms, me.p.mb], [me.p.ds, me.p.db]];
    if (!me.unknown) cols.push([me.p.hs, me.p.hb]);
    var gz = cols.map(function (x) { return '<span class="cgz-p">' + gzChars(x[0], x[1]) + '</span>'; })
      .join('<i class="cgz-dot">·</i>');
    var h = '<section class="cover">';
    h += '<div class="cover-brand"><img src="assets/seulsasaeng-mark.png" alt="슬기로운 사주생활">' +
      '<div class="cb-t"><span>슬기로운 사주생활</span>' +
      '<a href="https://www.youtube.com/@슬사생" target="_blank" rel="noopener">@슬사생</a></div></div>';
    h += '<div class="cover-top"><div><div class="cover-name">' + esc(name) + '</div>' +
      '<div class="cover-meta">' + birthTxt + ' · ' + sexTxt + ' · 만 ' + me.age + '세</div></div>' +
      '<div class="cover-badge">' + (me.unknown ? '삼주 기준 추정' : '사주 8자 완성') + '</div></div>';
    h += coverHook(me);
    h += '<div class="cover-gz"><div class="cgz-row">' + gz + '</div>' +
      '<small>' + (me.unknown ? '년 · 월 · 일 — 시주는 미상' : '년 · 월 · 일 · 시') + '</small></div>';
    h += '<div class="cover-scale quiet">' +
      '<span><b>' + TOTALS.people.toLocaleString() + '</b>명 전수 대조</span>' +
      '<span><b>' + TOTALS.eight.toLocaleString() + '</b>명 8자(출생시각) 보유</span>' +
      '<span><b>' + TOTALS.events.toLocaleString() + '</b>건 공개 사건</span></div>';
    h += '<div class="cover-foot">';
    if (cur) h += '<span class="chip gold">현재 대운 ' + SAJU.STEMS[cur.s] + SAJU.BRANCHES[cur.br] + ' · ' + gods2(cur) + '</span>';
    h += '<span class="chip">대운수 ' + me.daewoon.number + ' · ' + (me.daewoon.forward ? '순행' : '역행') + '</span>';
    h += '<span class="chip">' + me.daewoon.startDate + ' 대운 시작</span>';
    h += '<span class="chip">' + me.todayYear + '년 세운 ' + (function () { var s = SAJU.seun(me.todayYear); return SAJU.STEMS[s.s] + SAJU.BRANCHES[s.b]; })() + '</span>';
    if (state.match) h += '<span class="chip gold">삼주 일치 ' + state.match.samju.length.toLocaleString() + '명 · 최소 기준 ' + state.match.core.length.toLocaleString() + '명</span>';
    h += '</div>';
    h += '<nav class="cover-nav">' +
      '<a href="#s1"><b>01</b>내 원국·설계도</a>' +
      '<a href="#s2"><b>02</b>10년 대세운 로드맵</a>' +
      '<a href="#s3"><b>03</b>먼저 간 사람들의 궤적</a>' +
      '<a href="#s4"><b>04</b>지나온 길·오늘의 처방</a></nav>';
    h += '<div class="cover-brand foot"><img src="assets/seulsasaeng-mark.png" alt="">' +
      '<div class="cb-t"><span>슬기로운 사주생활</span><em>@슬사생</em></div></div>';
    h += '</section>';
    return h;
  }

  // ── 3줄 요약 ─────────────────────────
  // ①남들은 모르는 내 진짜 무기 ②가장 크게 문이 열리는 해 ③그 기회를 지키기 위해 비켜갈 변수
  // — 경고보다 기대가 먼저 읽히고, 위험은 '지킬 수 있는 것'으로 전한다.
  var OPEN_LINE = {
    '비겁': '내 힘이 또렷해지고, 나와 같은 편이 되어 줄 사람이 곁에 옵니다',
    '식상': '내 재능이 사람에게 닿고, 표현이 좋은 인연을 데려옵니다',
    '재성': '사람과 돈이 함께 움직이고, 베푼 자리에서 기회가 돌아옵니다',
    '관성': '그동안의 성실함을 알아봐 주는 사람과 자리가 따라옵니다',
    '인성': '배움과 회복의 자리에서 나를 아껴 주는 귀인을 만납니다'
  };

  function briefBlock(me) {
    var sm = state.summary, cur = me.current;
    var best = sm.best, worst = sm.worst;
    var allCalm = state.signals.every(function (x) { return x.level === 'green'; });
    var yongKo = SAJU.EL_KO[me.yongsin ? me.yongsin.el : me.eokbu.yong];
    var openWhy = '';
    (best.reasons || []).forEach(function (r) { if (/용신/.test(r) && !openWhy) openWhy = r; });
    var h = '<section class="brief" id="brief">';
    h += '<div class="brief-head"><span class="brief-k">내 사주 3줄 요약</span><span class="brief-sub">이 세 줄에 이 리포트의 마음을 담았습니다</span></div>';
    // ① 무기 — 그릇과 버팀의 방식
    h += '<div class="brief-row"><div class="brief-n">1</div><div class="brief-body"><div class="brief-t">' +
      esc(sm.weapon.title) + ' — 남들은 모르는 내 진짜 무기</div><div class="brief-d">' +
      '타고난 결은 <b>' + DAY_SHORT[me.p.ds] + ' 사람</b>입니다. 내 사주에서 <b>' + sm.weapon.need + '</b> 기운은 <b>' + sm.weapon.god +
      '</b> — ' + esc(sm.weapon.body) + '. 그동안 힘들 때마다 이 방식으로 버텨오셨고, 그래서 늘 혼자 감당해 온 시간이 많았습니다.</div></div></div>';
    // ② 가장 크게 문이 열리는 해
    h += '<div class="brief-row open"><div class="brief-n">2</div><div class="brief-body"><div class="brief-t">' +
      '앞으로 10년 중 가장 크게 문이 열리는 해는 ' + best.year + '년 ' + gzChars(best.stem, best.branch, true) + ' ' + levelIcon(best.level) + '</div>' +
      '<div class="brief-d">만 <b>' + best.age + '세</b>의 해입니다. ' +
      (openWhy ? '내게 부족했던 <b>' + yongKo + ' 기운</b>이 들어오는 때라, ' : '') +
      (OPEN_LINE[best.godEl] || '흐름이 부드러워지는 때입니다') + '. 미뤄 둔 신청·이사·새로운 인연은 이 해에 시작하면 힘이 덜 듭니다.</div></div></div>';
    // ③ 그 기회를 지키기 위해 비켜갈 변수
    h += '<div class="brief-row warn"><div class="brief-n">3</div><div class="brief-body"><div class="brief-t">' +
      (allCalm ? '그 문을 지키는 열쇠는 평범한 하루입니다 ' + levelIcon('green')
        : '그 문을 지키기 위해 비켜갈 변수는 ' + worst.year + '년 ' + gzChars(worst.stem, worst.branch, true) + ' ' + levelIcon(worst.level)) + '</div>' +
      '<div class="brief-d">' + (allCalm ? '굳이 꼽으면 ' + worst.year + '년(' + worst.age + '세)입니다. ' : worst.age + '세 · ' + worst.godName + ' 기운 · <b>' + levelWord(worst.level) + '</b>. ') +
      (allCalm ? '' : esc(worst.reasons[0] || '기운이 겹치는 해입니다') + '. ') +
      '<b>' + worst.watch.join(' · ') + '</b>' + josa(worst.watch[worst.watch.length - 1], 'eul') + ' 살피며 지나면, 이 10년의 문은 지켜집니다.</div></div></div>';
    h += '</section>';
    return h;
  }

  // ── 01 원국 & 설계도 ─────────────────
  function rootWord(root) {
    if (!root) return '—';
    var lv = root.level;
    var t = lv === '강' ? '강' : lv === '중' ? '보통' : lv === '약' ? '약' : '무근(虛浮)';
    return t + (root.score > 0.001 ? ' ' + root.score.toFixed(1) : '');
  }
  // v7.3 — 천간 십성과 지지 본기 십성을 함께 적는다. 예) '편재 · 정인'
  function gods2(o) {
    if (!o) return '';
    var s = SAJU.GODS[o.god];
    if (o.bGod === null || o.bGod === undefined) return s;
    return s + ' · ' + SAJU.GODS[o.bGod];
  }
  function pillarBlock(han, label, mean, p, day) {
    if (!p) {
      return '<div class="pb unknown"><div class="pb-top"><span class="pb-l">' + han + ' ' + label + '</span>' +
        '<span class="pb-god none">시주 제외</span></div>' +
        '<div class="pb-tiles"><span class="tile ghost"><em class="tile-h">·</em><em class="tile-k">·</em></span>' +
        '<span class="tile ghost"><em class="tile-h">·</em><em class="tile-k">·</em></span></div>' +
        '<div class="pb-hid"><span class="hid-l">지장간</span><span class="hid-c"><span class="hid none">—</span></span></div>' +
        '<div class="pb-meta"><span class="pb-bg">지지 <b>—</b></span><span class="pb-s">12운성 <b>—</b></span></div>' +
        '<div class="pb-r">출생시각 미상 · 삼주 기준</div>' +
        '<div class="pb-m">' + mean + '</div></div>';
    }
    var bGod = (p.bGod === null || p.bGod === undefined) ? '—' : SAJU.GODS[p.bGod];
    return '<div class="pb' + (day ? ' day' : '') + '">' +
      '<div class="pb-top"><span class="pb-l">' + han + ' ' + label + '</span>' +
        '<span class="pb-god' + (day ? ' me' : ' el-' + EL_KEY[p.el]) + '">' +
        (day ? '일간 · 나' : SAJU.GODS[p.god]) + '</span></div>' +
      '<div class="pb-tiles">' +
        tintTile(SAJU.STEMS[p.s], SAJU.STEMS_KO[p.s], p.el) +
        tintTile(SAJU.BRANCHES[p.b], SAJU.BRANCHES_KO[p.b], p.elBr) + '</div>' +
      hiddenStrip(p) +
      '<div class="pb-meta"><span class="pb-bg">지지 <b>' + bGod + '</b></span>' +
        '<span class="pb-s">12운성 <b class="' + stageTone(p.stage) + '">' + p.stage + '</b></span></div>' +
      '<div class="pb-r">' + (day ? '일간' : '천간') + ' 통근 <b>' + rootWord(p.root) + '</b></div>' +
      '<div class="pb-m">' + mean + '</div></div>';
  }

  // 고전 분석 요약 칩 — 통근·형층회합·투간
  function classicalChips(me) {
    var chips = [];
    var P = me.pillars;
    function sk(k) { return P[k] ? SAJU.STEMS[P[k].s] : '·'; }
    function bk(k) { return P[k] ? SAJU.BRANCHES[P[k].b] : '·'; }
    var stg = me.strength || {};
    var deuk = [];
    if (stg.deukRyeong) deuk.push('득령');
    if (stg.deukJi) deuk.push('득지');
    if (stg.deukSe) deuk.push('득세');
    if (stg.deukGeun) deuk.push('득근');
    chips.push('<span class="chip good">일간 ' + SAJU.STEMS[me.p.ds] + ' 통근 ' + rootWord(me.roots.day) + '</span>');
    chips.push('<span class="chip">' + (deuk.length ? deuk.join('·') : '득령·득지 없음') + '</span>');
    (me.inter.stemHaps || []).forEach(function (x) {
      chips.push('<span class="chip">천간 ' + sk(x.a) + sk(x.b) + '합 → ' + SAJU.EL[x.el] +
        (x.transformed ? ' 합화' : ' 합거(작용 감소)') + '</span>');
    });
    (me.inter.branchHaps || []).forEach(function (x) {
      chips.push('<span class="chip">' + x.type + ' ' + x.br.map(function (b) { return SAJU.BRANCHES[b]; }).join('') + ' → ' + SAJU.EL[x.el] + '</span>');
    });
    var seen = {};
    (me.inter.chungs || []).forEach(function (x) {
      var t = '충 ' + x.br.map(function (b) { return SAJU.BRANCHES[b]; }).join('');
      if (seen[t]) return;
      seen[t] = 1;
      chips.push('<span class="chip bad">' + t + ' — 뿌리 흔들림</span>');
    });
    (me.inter.hyeongs || []).forEach(function (x) {
      var t = x.type + ' ' + x.br.map(function (b) { return SAJU.BRANCHES[b]; }).join('');
      if (seen[t]) return;
      seen[t] = 1;
      chips.push('<span class="chip bad">' + t + '</span>');
    });
    (me.roots.tougan || []).slice(0, 3).forEach(function (x) {
      chips.push('<span class="chip">투간 ' + x.stem + '(' + x.br + '→' + x.in + '·' + x.god + ')</span>');
    });
    return '<div class="chips">' + chips.join('') + '</div>';
  }

  // 진태양시 보정 안내 — 원국 바로 아래에 붙인다.
  function solarNote(me) {
    if (me.unknown) {
      return '<div class="solar-note off">출생시각 미상 — 진태양시 보정 없이 년·월·일 세 기둥으로 계산했습니다.</div>';
    }
    var s = me.p.solar;
    var kst = p2(me.input.h) + ':' + p2(me.input.mi);
    if (!s) {
      return '<div class="solar-note off">입력한 출생시각 <b>' + kst + '</b> 그대로 계산했습니다 — 진태양시 보정 꺼짐.</div>';
    }
    return '<div class="solar-note">출생시각 <b>' + kst + '</b>(KST) → 진태양시 <b>' + p2(s.h) + ':' + p2(s.mi) + '</b> · ' +
      SAJU.BRANCHES[me.p.hb] + '시' +
      '<em>' + (s.standard830
        ? '1954~1961년 한국 표준시(UTC+8:30) 적용 — -30분 보정 없음' + (s.dst ? ' · 서머타임 -60분' : '')
        : (s.dst ? '서머타임 -60분 포함 (총 -' + s.offsetMin + '분)' : '한국 표준시 -30분')) + '</em>' +
      (s.shiftedDay ? '<em>진태양시 날짜 ' + s.m + '월 ' + s.d + '일</em>' : '') + '</div>';
  }

  function sec01(me) {
    var pl = me.pillars;
    var h = '<section class="sec" id="s1">' + secHead('01', '내 사주 원국 &amp; 핵심 설계도',
      '여덟 글자, 일간의 힘, 세 이론이 같은 곳을 가리키는지');
    h += bridge('먼저, 내가 어떤 <b>그릇</b>과 <b>기운</b>을 타고났는지 천천히 펼쳐 봅니다. 이 여덟 글자가 뒤에 이어질 모든 이야기의 출발점입니다.');
    h += '<div class="board">' +
      pillarBlock('年', '년주', '조상 · 초년 · 집안', pl.year, false) +
      pillarBlock('月', '월주', '부모 · 직장 · 사회', pl.month, false) +
      pillarBlock('日', '일주', '나 · 배우자 · 기반', pl.day, true) +
      pillarBlock('時', '시주', '자녀 · 결실 · 말년', pl.hour, me.unknown) +
      '</div>';
    h += '<div class="board-legend">위에서부터 <b>천간 십성</b> · <b>천간</b> · <b>지지</b> · <b>지장간</b>(본기에 밑줄) · <b>지지 십성</b> · <b>12운성</b> 순서로 읽습니다.</div>';
    h += solarNote(me);
    var spCls = me.seongpae.status === '성격' ? 'sp-ok' : me.seongpae.status === '파격' ? 'sp-bad' : 'sp-mid';
    h += '<div class="design">' +
      '<div><span>일간</span><b>' + elChar(SAJU.STEMS[me.p.ds]) + ' ' + SAJU.STEMS_KO[me.p.ds] + '</b></div>' +
      '<div><span>강약</span><b>' + (me.eokbu.strong ? '신강' : '신약') + ' ' + Math.round(me.eokbu.score * 100) + '%</b></div>' +
      '<div><span>격국</span><b>' + me.gyeokguk.name + '</b></div>' +
      '<div><span>성패</span><b class="' + spCls + '">' + me.seongpae.status + '</b></div>' +
      '<div><span>용신</span><b>' + elCharIdx(me.yongsin.el) + ' ' + SAJU.EL_KO[me.yongsin.el] + ' · ' + me.yongsin.source + '</b></div>' +
      '<div><span>기신</span><b>' + elCharIdx(me.yongsin.giEl) + ' ' + SAJU.EL_KO[me.yongsin.giEl] + '</b></div>' +
      '<div><span>조후</span><b>' + elCharIdx(me.johu.el) + ' ' + (me.johu.urgent ? '1순위' : '보조') + '</b></div>' +
      '<div><span>합의</span><b>' + me.agreement.score + '%</b></div></div>';
    h += '<div class="note" style="margin-top:10px">강약·억부·용신·성패·조후·통근·12운성은 <b>고전 명리 5대 이론</b>(왕상휴수사·통근·성패·조건부 조후)으로 세웠고, <b>세운 신호등 등급</b>은 억부 용신·기신과 형충회합·십신의 작용을 함께 살펴 매긴 흐름 등급입니다.</div>';

    h += '<div class="grid-2" style="margin-top:16px">';
    h += '<div class="card elcard"><div class="el-k">오행의 균형</div><div class="el-bars">';
    var elTot = me.elements.reduce(function (a, b) { return a + b; }, 0);
    for (var i = 0; i < 5; i++) {
      var pct = Math.round(me.elements[i] / elTot * 100);
      h += '<div class="el-row"><div class="nm">' + elCharIdx(i) + ' ' + SAJU.EL_KO[i] + '</div>' +
        '<div class="el-track"><div class="el-fill" style="width:' + Math.max(3, pct) + '%;background:' + SAJU.EL_COLOR[i] + '"></div></div>' +
        '<div class="val">' + pct + '%</div></div>';
    }
    h += '</div>';
    // 겉글자 개수와 막대가 달라 보이는 이유를 바로 알 수 있게 한 줄 안내(v7.2)
    h += '<div class="el-note">지장간·월령 계절 계수·합 반영 기준 — 겉글자 개수를 그대로 센 것이 아니라, 월지 계절의 세기(왕상휴수사)와 지장간의 무게, 삼합·반합·방합·육합의 영향을 반영한 비중입니다.</div>';
    h += '</div>';
    // 기운의 온도는 따로 한 장의 카드로 — 인쇄에서 오행 막대 카드가 페이지 경계에 걸려도 빈 테두리만 남지 않게
    h += '<div class="card temper-card"><div class="el-k">기운의 온도 — 넘치는 기운과 모자란 기운</div><div class="temper">' + dayTemper(me) + '</div></div>';
    h += '<div class="card master"><div class="theory"><div class="src">Day Master · 나를 뜻하는 글자</div>' +
      '<h3>' + SAJU.STEMS[me.p.ds] + ' ' + SAJU.STEMS_KO[me.p.ds] + '일간</h3>' +
      '<div class="sub">' + elCharIdx(SAJU.STEM_EL[me.p.ds]) + ' · ' + (me.p.ds % 2 === 0 ? '양' : '음') + '간</div>' +
      '<p>' + DAY_DESC[me.p.ds] + '</p>' +
      '<div class="big">' + (me.eokbu.strong ? '신강(身强) · 힘이 센 편' : '신약(身弱) · 힘을 보태야 하는 편') + ' · 지지 ' + Math.round(me.eokbu.score * 100) + '%</div>' +
      '<p>' + strengthText(me) + '</p>' +
      '<p class="heart-line">' + DAY_HEART[me.p.ds] + '</p></div></div>';
    h += '</div>';

    h += '<div class="grid-3" style="margin-top:16px">';
    h += '<div class="card theory"><div class="src">자평진전 · 격국과 성패</div><h3>' + me.gyeokguk.name + ' — ' + me.seongpae.status + '</h3>' +
      '<div class="sub">' + me.gyeokguk.basis + ' · ' + me.gyeokguk.stem + ' ' + me.gyeokguk.god + '</div>' +
      '<p>' + me.seongpae.reason + '. ' + me.gyeokguk.desc + '</p>' +
      '<div class="big">' + me.seongpae.status + ' · 격국 용신 ' + elCharIdx(SAJU.relationEl(me.p.ds, me.seongpae.sang[0])) + '</div></div>';
    h += '<div class="card theory"><div class="src">궁통보감 · 조후</div><h3>조후용신 ' + elCharIdx(me.johu.el) + ' ' + SAJU.EL_KO[me.johu.el] +
      ' <em class="rank">' + (me.johu.urgent ? '1순위' : '보조') + '</em></h3>' +
      '<div class="sub">' + me.johu.label + ' · ' + me.johu.god + '</div>' +
      '<p>' + me.johu.basis + '. ' + me.johu.note + '.</p>' +
      '<div class="big">' + (me.johu.urgent ? '조후가 급해 용신 1순위로 씁니다' : '조후는 갖춰져 격국·억부를 먼저 봅니다') + '</div></div>';
    h += '<div class="card theory"><div class="src">억부 · 힘의 균형</div><h3>억부 용신 ' + elCharIdx(me.eokbu.yong) + ' ' + SAJU.EL_KO[me.eokbu.yong] +
      ' <em class="rank">보조 견해</em></h3>' +
      '<div class="sub">' + (me.eokbu.strong ? '신강' : '신약') + ' · 일간 지지 ' + Math.round(me.eokbu.score * 100) + '%</div>' +
      '<p>' + (me.eokbu.why || (me.eokbu.strong ? '일간이 강해 식상·재성·관성으로 힘을 빼는 쪽이 균형입니다.' : '일간이 약해 인성·비겁으로 힘을 보태는 쪽이 균형입니다.')) + '</p>' +
      '<div class="big">통합 기준 희신 ' + elCharIdx(me.yongsin.heuiEl) + ' · 기신 ' + elCharIdx(me.yongsin.giEl) + '</div>' +
      '<div class="sub" style="margin-top:4px">희신·기신은 최종(통합) 용신 ' + elCharIdx(me.yongsin.el) + ' 기준입니다 — 이 카드의 억부 용신은 보조 견해로만 봅니다.</div></div>';
    h += '</div>';
    h += '<div class="card" style="margin-top:14px"><div class="src" style="font-size:10.5px;letter-spacing:.14em;color:var(--gold);text-transform:uppercase">통근 · 형층회합 · 투간</div>' +
      classicalChips(me) + '</div>';

    h += '<div class="card" style="margin-top:14px"><div class="agree">' +
      '<div class="agree-head"><span class="t">이론 합의 지수 — 세 이론이 같은 결론을 내는 정도</span><span class="v">' + me.agreement.score + '%</span></div>' +
      '<div class="agree-track"><div class="agree-fill" style="width:' + me.agreement.score + '%"></div></div>' +
      '<div class="agree-note">' + me.agreement.note + ' — 격국 ' + elCharIdx(me.agreement.els[0]) +
      ' · 조후 ' + elCharIdx(me.agreement.els[1]) + ' · 억부 ' + elCharIdx(me.agreement.els[2]) + '</div>' +
      '<div class="agree-note" style="opacity:.75">' + me.agreement.basis + ' — 0%는 세 이론이 모두 다른 오행을 지목한 경우입니다.</div></div></div>';
    if (me.unknown) {
      h += '<div class="note" style="margin-top:12px">출생시각을 모르므로 <b>낮 12시 기준 대표 일주 ' + SAJU.STEMS[pl.day.s] + SAJU.BRANCHES[pl.day.b] + '</b>로 계산했습니다. 본문 해석은 <b>삼주(년·월·일) 기준 추정</b>입니다. 월주 기준 절입: ' + (me.p.lastTerm ? '<b>' + me.p.lastTerm.label + '</b> (KST)' : '계산 범위 밖') + '.</div>';
    } else {
      h += '<div class="note" style="margin-top:12px">출생시각이 반영되어 <b>사주 8자</b>가 모두 확정되었습니다. 월주 기준 절입: ' + (me.p.lastTerm ? '<b>' + me.p.lastTerm.label + '</b> (KST)' : '계산 범위 밖') + '.</div>';
    }
    h += '</section>';
    return h;
  }

  // ── 02 동명인 생애 시간축 ─────────────
  function matesRow(me, people) {
    var h = '<div class="mates">';
    people.forEach(function (p) { h += mateCard(p, me, { cls: 'soft', text: tierLabel(p, me, state.match) }); });
    h += '</div>';
    return h;
  }

  function mxCell(p, kind, me, day) {
    var s, b;
    if (kind === 'year') { s = p.ys; b = p.yb; }
    else if (kind === 'month') { s = p.ms; b = p.mb; }
    else if (kind === 'day') { s = p.ds; b = p.didx % 12; }
    else { s = p.hs; b = p.hb; }
    var mS, mB;
    if (kind === 'year') { mS = me.p.ys; mB = me.p.yb; }
    else if (kind === 'month') { mS = me.p.ms; mB = me.p.mb; }
    else if (kind === 'day') { mS = me.p.ds; mB = me.p.db; }
    else { mS = me.p.hs; mB = me.p.hb; }
    if (s === null || s === undefined || b === null || b === undefined || (!day && kind === 'hour' && (p.t === null || p.t === undefined)))
      return '<td class="mx-c unk"><span class="mx-gz">··</span><small>시각 미상</small></td>';
    var god = SAJU.tenGod(p.ds, s);
    return '<td class="mx-c"><span class="mx-gz"><i class="' + (s === mS ? 'same' : 'diff') + '">' + SAJU.STEMS[s] + '</i>' +
      '<i class="' + (b === mB ? 'same' : 'diff') + '">' + SAJU.BRANCHES[b] + '</i></span>' +
      '<small>' + (kind === 'day' ? '일간' : SAJU.GODS[god]) + '</small></td>';
  }

  function diffNote(me, p, short) {
    var diffs = [];
    if (p.ys !== me.p.ys || p.yb !== me.p.yb) diffs.push('년주');
    if (p.ms !== me.p.ms || p.mb !== me.p.mb) diffs.push('월주');
    if (p.ds !== me.p.ds || (p.didx % 12) !== me.p.db) diffs.push('일주');
    var noTime = (p.hs === null || p.hs === undefined || !p.t);
    var out = '';
    if (!diffs.length) {
      out = short ? '세 기둥 동일 — 시(時)·집안이 갈랐음'
        : '년·월·일 세 기둥이 모두 같습니다. 남은 차이는 <b>태어난 시(時)</b>와 집안·환경 — 그래서 같은 판에서도 <b>' + (FIELDS[p.f] || '다른 분야') + '</b> 쪽으로 삶이 갈렸습니다.';
    } else if (short) {
      out = diffs.join('·') + '만 다름 — ' + (diffs.indexOf('년주') >= 0 ? '초년·집안, ' : '') + (diffs.indexOf('월주') >= 0 ? '부모·직장' : '나·배우자') + '에서 갈림';
    } else {
      var why = diffs.map(function (d) {
        return d + '(' + ({ '년주': '초년·집안', '월주': '부모·직장', '일주': '나·배우자' }[d]) + ')';
      }).join(' · ');
      var tail = [];
      if (diffs.indexOf('년주') >= 0) tail.push('초년의 집안 형편과 대외 환경');
      if (diffs.indexOf('월주') >= 0) tail.push('성장기의 부모·직장 조건');
      if (diffs.indexOf('일주') >= 0) tail.push('나와 배우자의 자리');
      out = '<b>' + why + '</b>가 다릅니다 — ' + tail.join(', ') + '에서 결이 갈립니다.';
    }
    if (noTime) out += ' <span class="mx-muted">시주는 공개 기록에 없습니다.</span>';
    return out;
  }

  function matrixTable(me, people) {
    var seenNote = {};
    var h = '<div class="tbl-wrap"><table class="mx"><thead><tr>' +
      '<th class="who">나 / 비교 인물</th>' +
      '<th>년주<em>초년 · 집안</em></th><th>월주<em>부모 · 직장</em></th><th>일주<em>나 · 배우자</em></th><th>시주<em>자녀 · 말년</em></th>' +
      '<th class="why">무엇이 다른가</th></tr></thead><tbody>';
    h += '<tr class="me"><td class="who"><span class="av">나</span><span class="wn">' + esc(me.input.name || '나') + '<small>' + birthStr(me).replace(/-/g, '.') + '</small></span></td>' +
      mxCell({ ys: me.p.ys, yb: me.p.yb, ms: me.p.ms, mb: me.p.mb, ds: me.p.ds, didx: me.p.didx, hs: me.p.hs, hb: me.p.hb, t: me.unknown ? null : '1', }, 'year', me) +
      mxCell({ ys: me.p.ys, yb: me.p.yb, ms: me.p.ms, mb: me.p.mb, ds: me.p.ds, didx: me.p.didx, hs: me.p.hs, hb: me.p.hb, t: me.unknown ? null : '1' }, 'month', me) +
      mxCell({ ys: me.p.ys, yb: me.p.yb, ms: me.p.ms, mb: me.p.mb, ds: me.p.ds, didx: me.p.didx, hs: me.p.hs, hb: me.p.hb, t: me.unknown ? null : '1' }, 'day', me) +
      mxCell({ ys: me.p.ys, yb: me.p.yb, ms: me.p.ms, mb: me.p.mb, ds: me.p.ds, didx: me.p.didx, hs: me.p.hs, hb: me.p.hb, t: me.unknown ? null : '1' }, 'hour', me) +
      '<td class="why"><b>기준</b> — 내 원국</td></tr>';
    people.forEach(function (p) {
      var ph = photo(p);
      var noteKey = [p.ys, p.ms, p.ds].join('|');
      var shortNote = !!seenNote[noteKey];
      seenNote[noteKey] = 1;
      h += '<tr><td class="who"><span class="av">' + (ph ? '<img src="' + esc(ph) + '" alt="" loading="lazy">' : esc(p.n.slice(0, 1))) + '</span>' +
        '<span class="wn">' + esc(p.n) + '<small>' + p.b.slice(0, 4) + ' · ' + (FIELDS[p.f] || '분야 미상') + '</small></span></td>' +
        mxCell(p, 'year', me) + mxCell(p, 'month', me) + mxCell(p, 'day', me) + mxCell(p, 'hour', me, false) +
        '<td class="why">' + diffNote(me, p, shortNote) + '</td></tr>';
    });
    h += '</tbody></table></div>';
    return h;
  }

  function decadeTable(me, people) {
    var h = '<div class="tbl-wrap"><table class="dec"><thead><tr><th class="who">나 / 인물</th>';
    DECADES.forEach(function (d) { h += '<th>' + d.label + '</th>'; });
    h += '</tr><tr class="dwrow"><th class="who">내 대운</th>';
    DECADES.forEach(function (d) {
      var x = myDwAt(me, d.mid);
      h += '<td>' + (x ? '<span class="dwgz">' + SAJU.STEMS[x.s] + SAJU.BRANCHES[x.br] + '</span><span class="dwgd">' + gods2(x) + '</span><small>' + d.mid + '세</small>' : '<span class="none">—</span>') + '</td>';
    });
    h += '</tr></thead><tbody>';
    people.forEach(function (p) {
      var evs = pv(p);
      h += '<tr><th class="who"><b>' + esc(p.n) + '</b><small>' + p.b.slice(0, 4) + ' · ' + (FIELDS[p.f] || '분야 미상') + '</small></th>';
      DECADES.forEach(function (d) {
        var cell = evs.filter(function (x) { return x.age >= d.from && x.age < d.to; });
        if (!cell.length) { h += '<td class="dec-c"><span class="none">—</span></td>'; return; }
        cell.sort(function (a, b) { return evWeight(b) - evWeight(a) || a.age - b.age; });
        var pick = cell.slice(0, 2).sort(function (a, b) { return a.age - b.age; });
        h += '<td class="dec-c">' + pick.map(function (x) {
          return '<div class="dc-e ' + x.dom + (x.sev ? ' sev' : '') + '"><span class="dc-age">' + x.age + '세</span>' +
            '<span class="dc-tx">' + esc(clampText(x.label, 46)) + '</span></div>';
        }).join('') + (cell.length > 2 ? '<div class="dc-more">+ ' + (cell.length - 2) + '건</div>' : '') + '</td>';
      });
      h += '</tr>';
    });
    h += '</tbody><tfoot><tr><th class="who">같은 사주군 <b>' + st().pool.list.length + '명</b></th>';
    DECADES.forEach(function (d) {
      var n = 0, sev = 0;
      st().pool.list.forEach(function (p) {
        pv(p).forEach(function (x) { if (x.age >= d.from && x.age < d.to) { n++; if (x.sev) sev++; } });
      });
      h += '<td><b>' + n + '</b>건' + (sev ? '<span class="sev-n">위기 ' + sev + '</span>' : '') + '</td>';
    });
    h += '</tr></tfoot></table></div>';
    return h;
  }

  // ── 시기별 세분류 집계 ("이 시기에 빚·담보 사건 N건") ──
  // 기본은 사용자가 속한 가장 좁은 일치 단계(8자+성별 → 삼주+성별)만 그대로 센다.
  // 성별·일주·월지처럼 넓힌 표본은 사용자가 버튼으로 직접 고를 때만 참고용으로 보여 준다.
  var fineMode = { wide: false };

  function fineNarrowTier(st) {
    var m = state.match;
    if (m.t8.length) return { key: 't8', label: '8자+성별 일치', list: m.t8 };
    if (m.samju.length) return { key: 'samju', label: '삼주+성별 일치', list: m.samju };
    return { key: st.pool.key, label: st.poolLabel, list: st.pool.list };
  }

  function fineWideTier(st) {
    var m = state.match;
    var tiers = [
      { key: 'core', label: '성별·일주·월지', list: m.core },
      { key: 'dm', label: '일주·월지(성별 무관)', list: m.dm },
      { key: 'd', label: '일주 일치(60갑자)', list: m.t3 }
    ];
    var best = null;
    for (var i = 0; i < tiers.length; i++) {
      // 기록이 한 건뿐인 사람(대개 사망 기록만 있는 경우)은 세분류 통계에서 빼고 센다
      var list = tiers[i].list.filter(function (p) { return pv(p).length >= 2; });
      var n = 0;
      list.forEach(function (p) { n += pv(p).length; });
      var cand = { list: list, label: tiers[i].label, key: tiers[i].key, events: n, mode: 'wide' };
      if (!best) best = cand;
      if (n >= 300) return cand;
    }
    return best;
  }

  function finePool(st) {
    if (fineMode.wide) return fineWideTier(st);
    var tier = fineNarrowTier(st);
    var list = tier.list.filter(function (p) { return pv(p).length >= 2; });
    var n = 0;
    list.forEach(function (p) { n += pv(p).length; });
    return { list: list, label: tier.label, key: tier.key, events: n, mode: 'narrow' };
  }

  // 지금 보고 있는 표본이 어느 기준인지 한 줄로 밝히는 문장
  function fineScopeText(fp) {
    var head = fp.mode === 'wide' ? fp.label + ' 참고 기준' : fp.label;
    if (!fp.list.length) return head + ' · 사건 2건 이상 0명';
    return head + ' · 사건 2건 이상 ' + fp.list.length.toLocaleString() + '명(' + fp.events.toLocaleString() + '건)';
  }

  function fineEmptyText(st, narrow, fp) {
    var w = fineWideTier(st);
    var wLabel = fineWideLabel(w);
    if (fp.mode === 'wide') return '이 기준에서도 사건이 2건 이상인 사람이 없어 세분류를 셀 수 없습니다.';
    var wTxt = w && w.list.length
      ? w.label + ' ' + w.list.length.toLocaleString() + '명(' + w.events.toLocaleString() + '건)'
      : '성별·일주·월지 표본';
    var base = narrow.list.length
      ? '<b>' + narrow.label + '</b> 표본 ' + narrow.list.length.toLocaleString() + '명 가운데 사건이 2건 이상인 사람이 아직 없습니다.'
      : '<b>' + narrow.label + '</b> 표본이 아직 없습니다.';
    return base + ' 기본값은 표본을 부풀리지 않고 이대로 보여 줍니다. 위의 <b>‘' + wLabel + '’</b>를 누르면 ' +
      wTxt + ' 기준으로 볼 수 있습니다.';
  }

  // 넓혀 보기 버튼은 실제로 열리는 기준을 그대로 이름에 적는다
  function fineWideLabel(tier) {
    if (tier && tier.key === 'dm') return '일주·월지까지 넓혀 보기 (참고용)';
    if (tier && tier.key === 'd') return '일주까지 넓혀 보기 (참고용)';
    return '성별·일주·월지까지 넓혀 보기 (참고용)';
  }

  // 세분류 분포·시기별 표를 감싸는 한 덩어리 — 버튼을 누르면 이 안만 다시 그린다
  function fineBlockInner(me, st) {
    var fp = finePool(st);
    var narrow = fineNarrowTier(st);
    var wideLabel = fineWideLabel(fineWideTier(st));
    var h = '<div class="fine-scope" id="fineScope"><div class="fs-seg">' +
      '<button type="button" class="fs-btn' + (fp.mode === 'narrow' ? ' on' : '') + '" data-fine="narrow">' + narrow.label + '만 보기 (기본)</button>' +
      '<button type="button" class="fs-btn' + (fp.mode === 'wide' ? ' on' : '') + '" data-fine="wide">' + wideLabel + '</button></div>' +
      '<div class="fs-now"><b>지금 보는 기준</b> — ' + fineScopeText(fp) + '</div></div>';
    if (!fp.list.length) {
      h += '<div class="card fine-empty"><div class="note" style="margin:0">' + fineEmptyText(st, narrow, fp) + '</div></div>';
      return h;
    }
    h += '<div id="fineDecade">' + fineDecadeTable(me) + '</div>';
    h += '<div id="fineStats">' + fineStatsCard(me, st) + '</div>';
    return h;
  }

  function fineDistHtml(counts, total) {
    var h = '<div class="fine-top">';
    var ranked = counts.map(function (v, i) { return i; })
      .filter(function (i) { return counts[i] > 0; })
      .sort(function (a, b) { return counts[b] - counts[a]; });
    var top = ranked.slice(0, 8);
    var max = Math.max.apply(null, top.map(function (i) { return counts[i]; }).concat([1]));
    top.forEach(function (i) {
      var c = counts[i];
      var pct = total ? Math.round(c / total * 1000) / 10 : 0;
      h += '<div class="cat-row"><div class="cn">' + flabel(i) + '<em>' + fgroup(i) + '</em></div>' +
        '<div class="ct"><div class="cf" style="width:' + Math.max(4, c / max * 100) + '%">' + c + '</div></div>' +
        '<div class="cv">' + pct + '%</div></div>';
    });
    h += '</div>';

    // 24개 세분류 전부 — 표본에 없는 분류도 0으로 보여 준다
    h += '<div class="fine-all">';
    FINE.GROUPS.forEach(function (g) {
      var rows = [], i2;
      for (i2 = 0; i2 < NF; i2++) if (FINE.LIST[i2].g === g) rows.push(i2);
      if (!rows.length) return;
      h += '<div class="fg"><div class="fg-h">' + g + '</div><div class="fg-c">';
      rows.forEach(function (k) {
        h += '<span class="fchip' + (counts[k] ? ' on' : '') + '" title="' + fhint(k) + '">' +
          flabel(k) + '<b>' + counts[k] + '</b></span>';
      });
      h += '</div></div>';
    });
    h += '</div>';
    return h;
  }

  // 02 화면용 — 세분류 분포 카드
  function fineStatsCard(me, st) {
    var fp = finePool(st);
    var counts = zeroTally(), n = 0;
    fp.list.forEach(function (p) {
      pv(p).forEach(function (x) { counts[x.cat] += 1; n += 1; });
    });
    if (!n) return '';
    var h = '<div class="card" style="margin-top:14px">';
    h += '<div class="stat-head"><div><h3>사건 세분류 분포 — 24분류</h3>' +
      '<div class="sample">' + fineScopeText(fp) + ' · 사건 ' + n.toLocaleString() + '건</div></div>' +
      '<div class="sample">' + (fp.mode === 'wide' ? '참고용 넓힌 표본' : '내 표본 그대로') + '</div></div>';
    h += fineDistHtml(counts, n);
    h += '<div class="note sep">사건은 <b>24개 세분류</b>로 나눠 셉니다(위 여덟 개는 많은 순). 회색 칩은 이 표본에 그 분류의 기록이 <b>0건</b>이라는 뜻입니다 — ' +
      '공개 기록은 직위·수상 같은 활동기 사실에 몰려 있어 <b>재물·신체·이동</b> 분류는 드물게 나옵니다.' +
      (fp.mode === 'wide' ? ' 위 표본은 <b>' + fineNarrowTier(st).label + '</b>에서 참고용으로 넓힌 것입니다.' : '') + '</div>';
    h += '</div>';
    return h;
  }

  function decadeIdxOf(age) {
    for (var i = 0; i < DECADES.length; i++) if (age >= DECADES[i].from && age < DECADES[i].to) return i;
    return -1;
  }

  function fineDecadeTable(me) {
    var fp = finePool(st());
    var pool = fp.list;
    var tally = {}, colTot = [0, 0, 0, 0, 0], n = 0;
    pool.forEach(function (p) {
      pv(p).forEach(function (x) {
        var di = decadeIdxOf(x.age);
        if (di < 0) return;
        if (!tally[x.cat]) tally[x.cat] = [0, 0, 0, 0, 0];
        tally[x.cat][di] += 1;
        colTot[di] += 1; n += 1;
      });
    });
    var codes = Object.keys(tally).map(Number).filter(function (c) {
      return tally[c].reduce(function (a, b) { return a + b; }, 0) > 0;
    }).sort(function (a, b) {
      var sa = tally[a].reduce(function (p2, q) { return p2 + q; }, 0);
      var sb = tally[b].reduce(function (p2, q) { return p2 + q; }, 0);
      return sb - sa;
    });
    if (!codes.length) return '';
    var shown = codes.slice(0, 10);
    var myDi = decadeIdxOf(me.age);

    var h = '<div class="fdec-lead">' + fp.label + (fp.mode === 'wide' ? ' 참고' : '') + ' 표본 <b>' + pool.length.toLocaleString() +
      '명</b>(사건 2건 이상)의 기록 <b>' + n.toLocaleString() +
      '건</b>(10세 이후)을 시기별·세분류로 셌습니다. 칸의 숫자가 곧 <b>“이 시기에 그런 일이 몇 건 있었나”</b>입니다' +
      (myDi >= 0 ? ' — <b>' + DECADES[myDi].label + '</b>는 내가 지나는 시기' : '') + '.</div>';
    h += '<div class="tbl-wrap"><table class="fdec"><thead><tr><th class="who">세분류</th>';
    DECADES.forEach(function (d, i) { h += '<th' + (i === myDi ? ' class="now"' : '') + '>' + d.label + '</th>'; });
    h += '<th class="sum">합계</th></tr></thead><tbody>';
    shown.forEach(function (c) {
      var row = tally[c];
      var t = row.reduce(function (a, b) { return a + b; }, 0);
      h += '<tr><th class="who"><b>' + flabel(c) + '</b><small>' + fgroup(c) + '</small></th>';
      row.forEach(function (v, i) {
        h += '<td class="' + (i === myDi ? 'now ' : '') + (v ? '' : 'zero') + '">' + (v || '·') + '</td>';
      });
      h += '<td class="sum">' + t + '</td></tr>';
    });
    h += '</tbody><tfoot><tr><th class="who">표본 합계</th>';
    colTot.forEach(function (v, i) { h += '<td class="' + (i === myDi ? 'now' : '') + '"><b>' + v + '</b></td>'; });
    h += '<td class="sum"><b>' + n + '</b></td></tr></tfoot></table></div>';
    h += '<div class="note" style="margin-top:10px">위에서 열 개만 세웠습니다(나머지는 아래 통계 카드 참고). <b>·</b>는 그 시기에 그 분류의 기록이 없었다는 뜻이며, ' +
      '아무 일도 없었다는 뜻은 아닙니다. 같은 사주군 <b>' + pool.length + '명</b>(' + fp.label + ') 기준입니다.</div>';
    return h;
  }

  function domainMap(me) {
    var pool = st().pool.list, all = [], tally = { root: 0, work: 0, bond: 0, body: 0, end: 0 };
    pool.forEach(function (p) {
      pv(p).forEach(function (x) { all.push(x); tally[x.dom]++; });
    });
    var total = all.length || 1;
    var h = '<div class="dmap">';
    DOMAIN_ORDER.forEach(function (k) {
      var list = all.filter(function (x) { return x.dom === k; })
        .sort(function (a, b) {
          var sb = evWeight(b) + (b.p.kr ? 1.5 : 0) - Math.abs(b.age - me.age) / 30;
          var sa = evWeight(a) + (a.p.kr ? 1.5 : 0) - Math.abs(a.age - me.age) / 30;
          return sb - sa;
        });
      var picks = [], seen = {};
      list.forEach(function (x) {
        if (picks.length >= 2) return;
        var key = x.p.n + '|' + x.label;
        if (seen[key]) return;
        if (picks.some(function (y) { return y.p === x.p; })) return;
        seen[key] = 1; picks.push(x);
      });
      var share = Math.round(tally[k] / total * 100);
      h += '<div class="dm-row ' + k + '">' +
        '<div class="dm-k"><span class="dbadge ' + k + '">' + DOMAINS[k].ic + ' ' + DOMAINS[k].label + '</span>' +
        '<div class="dm-n"><b>' + tally[k] + '</b>건 · ' + share + '%</div></div>' +
        '<div class="dm-bar"><i style="width:' + Math.max(3, share) + '%"></i></div>' +
        '<div class="dm-ex">' + (picks.length ? picks.map(function (x) {
          return '<span class="dm-e"><b>' + esc(x.p.n) + ' ' + x.age + '세</b> ' + esc(clampText(x.label, 54)) + '</span>';
        }).join('') : '<span class="dm-e none">이 영역에 남은 공개 기록이 없습니다</span>') + '</div></div>';
    });
    h += '</div>';
    return h;
  }

  function timelineCard(me, p) {
    var evs = pv(p);
    var dead = deathOf(p);
    var age = dead ? dead[0] - p.y : me.todayYear - p.y;
    var tally = { root: 0, work: 0, bond: 0, body: 0, end: 0 };
    evs.forEach(function (x) { tally[x.dom]++; });
    var ph = photo(p);
    var h = '<article class="tlp">';
    h += '<div class="tlp-h"><div class="tlp-photo">' + (ph ? '<img src="' + esc(ph) + '" alt="" loading="lazy">' : '<span>' + esc(p.n.slice(0, 1)) + '</span>') + '</div>' +
      '<div class="tlp-id"><div class="tlp-name">' + esc(p.n) + '<em>' + tierLabel(p, me, state.match) + '</em></div>' +
      '<div class="tlp-meta">' + p.b.replace(/-/g, '.') + ' · ' + (dead ? (dead[0] - p.y) + '세에 작고' : '만 ' + age + '세') + ' · ' + (FIELDS[p.f] || '분야 미상') + '</div>' +
      '<div class="tlp-rh">' + rhythmLine(me, p) + '</div></div></div>';
    h += '<div class="tlp-dom">' + DOMAIN_ORDER.map(function (k) {
      return '<span class="dchip ' + k + (tally[k] ? ' on' : '') + '">' + DOMAINS[k].label + ' <b>' + tally[k] + '</b></span>';
    }).join('') + '</div>';
    h += '<ol class="tl">';
    evs.slice(0, 12).forEach(function (x) {
      var dw = dwAt(p, x.age);
      h += '<li class="tli ' + x.dom + (x.sev ? ' sev' : '') + '">' +
        '<span class="tli-age">' + x.age + '<small>세</small></span>' +
        '<div class="tli-b"><div class="tli-top"><span class="dbadge ' + x.dom + '">' + DOMAINS[x.dom].label + '</span>' +
        '<span class="tli-fine">' + flabel(x.cat) + '</span>' +
        '<span class="tli-yr">' + x.y + '년</span>' +
        (dw ? '<span class="tli-dw">' + dw.gz + ' ' + dw.god + '</span>' : '') +
        (Math.abs(x.age - me.age) <= 2 ? '<span class="tli-me">내 나이</span>' : '') + '</div>' +
        '<div class="tli-t">' + esc(clampText(x.label, 120)) + '</div></div></li>';
    });
    h += '</ol></article>';
    return h;
  }

  function ladderHtml(m, stx) {
    var rows = [
      { lb: '100% 8자<br>+성별 일치', v: m.t8.length, hot: stx.pool.key === 't8' },
      { lb: '삼주+성별<br>(생년월일까지)', v: m.samju.length, hot: stx.pool.key === 'samju' },
      { lb: '최소 기준<br>성별·일주·월지', v: m.core.length, hot: stx.pool.key === 'core' || stx.pool.key === 't1' },
      { lb: '같은 일주 전체<br>(60갑자 샤드)', v: m.t3.length, hot: stx.pool.key === 'd' }
    ];
    var h = '<div class="match-ladder">';
    rows.forEach(function (x) {
      h += '<div class="ladder' + (x.hot ? ' hot' : '') + '"><div class="lb">' + x.lb + '</div>' +
        '<div class="lv">' + x.v.toLocaleString() + '<span>명</span></div></div>';
    });
    return h + '</div>';
  }

  function secPeople(me, m, stx) {
    var people = topPeople(me, m, 5);
    var pool = stx.pool.list;
    var poolEv = 0;
    pool.forEach(function (p) { poolEv += pv(p).length; });
    var bstr = birthStr(me);
    var sameBirth = ALL.filter(function (p) { return p.b === bstr && p.s === me.input.sex; }).length;
    var stories = storyCards(me, m);

    var h = '<section class="sec main" id="s3">' + secHead('03', '먼저 간 사람들의 반전과 궤적',
      '나와 같은 결을 타고난 선배들이 고비와 영광을 지나온 기록');
    h += bridge('앞으로의 10년 지도를 보셨다면, 이제 실제로 나와 같은 결을 타고난 선배들이 인생의 고비와 영광을 어떻게 통과했는지 확인해 봅니다.');

    // ① 반전 스토리 먼저 — 희망과 대리 경험
    h += subHead('나와 같은 삼주·결의 선배들이 실제로 겪은 반전과 정점', '무너진 해가 끝이 아니었던 사람들');
    if (stories.length) {
      h += '<div class="stories">';
      stories.forEach(function (x) {
        h += '<div class="story story-card"><div class="story-head">' + esc(x.p.n) +
          '<span class="story-badge">' + (m.core.indexOf(x.p) >= 0 ? '성별·일주·월지 일치' : '일주 일치') + '</span></div>' +
          '<div class="story-line"><b>' + x.ca + '세</b> ' + esc(showLabel(x.cr[2], 64)) + ' <span class="arrow">→</span> <b>' + x.pa + '세</b> ' + esc(showLabel(x.pk[2], 64)) + '</div>' +
          '<p>' + x.ca + '세에 크게 흔들렸지만, ' + (x.pa - x.ca) + '년 뒤 ' + x.pa + '세에 가장 크게 인정받았습니다. 무너진 해가 끝이 아니라 <b>다음 장의 시작</b>이었습니다.</p>' +
          '<div class="story-heart">그 사람도 그때는 답을 몰랐을 것입니다. 버티는 동안 쌓인 것이 결국 다음 문을 열었습니다.</div></div>';
      });
      h += '</div>';
      h += '<div class="story-note">흔들린 해와 빛난 해는 같은 사람 안에서 이어집니다. 지금의 흔들림이 마지막 장은 아닙니다.</div>';
    } else {
      h += '<div class="note">같은 사주 표본 중 <b>위기 뒤에 정점을 찍은 기록</b>이 아직 잡히지 않았습니다. 통계가 얇은 구간이라 단정하지 않습니다.</div>';
    }

    // ② 얼굴과 이름 — 대표 인물 명부
    h += '<p class="roster-lead">' + rosterSentence(me) + '</p>';
    h += '<div class="sub-h"><h3 id="rosterTitle">' + matchScope().title + '</h3>' +
      '<span>얼굴과 이름 — 이 범위에서 사건을 남긴 실존 인물 · 탭을 누르면 범위가 바뀝니다</span></div>';
    h += '<div class="scopes" id="rosterScopes">' + rosterCountsHtml(m) + '</div>';
    h += '<div class="note scope-note" id="rosterNote">' + rosterNoteHtml(m, stx) + '</div>';
    h += '<div id="rosterList">' + rosterListHtml(me, m) + '</div>';

    // ③ 원국 대조 — 짧고 바로 읽히는 표
    h += subHead('원국 대조 — 무엇이 같고 무엇이 다른가', '같은 글자는 금색, 다른 글자는 회색');
    h += matrixTable(me, people);
    h += '<div class="note" style="margin-top:10px">같은 글자는 <b>같은 판</b>, 다른 글자는 <b>다른 결말의 씨앗</b>입니다. 년주는 조상·초년·집안, 월주는 부모·직장, 일주는 나·배우자, 시주는 자녀·말년을 맡습니다. 사주가 같아도 집안과 태어난 시가 다르면, 같은 파도가 다른 배에 부딪힙니다.</div>';

    // ④ 부록 — 몰입을 끊지 않게 통계는 뒤로 모은다
    h += '<div class="appendix">';
    h += subHead('부록 · 실존 인물 상세 통계 데이터', '읽지 않아도 괜찮은 참고 자료 · 궁금할 때 펼쳐 보세요');
    h += '<div class="appendix-lead">본문의 결론은 위에서 이미 다 드렸습니다. 아래는 그 결론을 만든 숫자들입니다 — 표본의 크기, 연령대별 기록, 사건의 종류.</div>';
    h += '<div class="kpis">' +
      '<div><b>' + pool.length.toLocaleString() + '</b><span>이 리포트의 표본</span><i>' + stx.poolShort + '</i></div>' +
      '<div><b>' + sameBirth + '</b><span>생일까지 같은 사람</span><i>성별 포함</i></div>' +
      '<div><b>' + poolEv + '</b><span>표본의 공개 사건</span><i>날짜 확인분</i></div>' +
      '<div><b>' + people.length + '</b><span>시간축 비교 인물</span><i>사건 보유</i></div></div>';
    h += '<div class="cohort" style="margin:0 0 10px">' +
      '<div class="cohort-main"><b>' + TOTALS.people.toLocaleString() + '</b><span>전 세계 사주 대조 인물</span></div>' +
      '<div class="cohort-sub">사건 기록 <b>' + TOTALS.eventPeople.toLocaleString() + '명 · ' + TOTALS.events.toLocaleString() + '건</b> · 8자(출생시각) <b>' + TOTALS.eight.toLocaleString() + '명</b> · 이 일주 샤드 <b>' + ALL.length.toLocaleString() + '명</b> 전수 대조</div>' +
      '<div class="cohort-src">' + (SHARD.mode === 'shard' ? '내 일주 샤드만 내려받아 계산' : '내장 대조군') + '</div></div>';
    h += ladderHtml(m, stx);
    h += '<div class="note" style="margin-top:10px">매칭 사다리 — 생일까지 같으면 <b>삼주+성별 ' + m.samju.length.toLocaleString() + '명</b>, 월지까지 넓히면 <b>최소 기준 ' + m.core.length.toLocaleString() + '명</b>입니다. 사건 기록이 풍부하고 사진이 있는 인물을 먼저 세우고, 아래 표·명부는 사건을 남긴 사람만 골라 보여줍니다.</div>';

    h += subHead('연령대별 시간축 — 같은 나이에 무엇이 왔나', '행 = 인물, 열 = 나이 · 맨 윗줄은 그 나이의 내 대운');
    h += '<div class="calm" id="calm03"><div class="calm-h">먼저 읽어 주세요 — 이 표를 읽는 법</div>' +
      '<p>이 기록은 나에게도 똑같이 일어난다는 <b>예언이 아니라</b>, 비슷한 기운을 탄 사람들이 조심했던 <b>갈림길 사례</b>입니다. ' +
      '같은 표본 안에서도 <b>대부분은 이 시기를 무사히 넘겼거나 위기 뒤에 다시 올라섰습니다.</b></p></div>';
    h += decadeTable(me, people);
    h += '<div class="note" style="margin-top:10px">칸 하나에 그 연령대의 사건을 가장 중요한 것부터 두 개만 담았습니다. 공개 기록은 <b>활동기(20~40대)에 몰려</b> 있어 뒷칸이 비는 사람이 많습니다 — 기록이 없다는 뜻이지, 아무 일도 없었다는 뜻은 아닙니다.</div>';

    h += '<div class="fine-section">' + subHead('시기별 세분류 — 이 시기에 무엇이 몇 건 왔나', '24분류로 다시 세운 연령대별 집계');
    h += '<div id="fineBlock">' + fineBlockInner(me, stx) + '</div></div>';

    h += subHead('5대 영역 지도 — 어떤 집안 · 직업 · 인연 · 건강 · 마지막', '표본 ' + pool.length + '명의 사건 ' + poolEv + '건을 영역별로');
    h += domainMap(me);
    h += '<div class="note" style="margin-top:10px">' + DOMAIN_RULE + ' 같은 사주군에서도 <b>결혼·사별·사망</b>은 사람마다 시기가 크게 갈립니다. 이 지도는 “무엇이 반복되고 무엇이 달라지는지”를 보는 용도입니다.</div>';

    h += subHead('한 사람씩, 나이 순으로', '각 인물의 사건을 5개 영역 배지로 분류해 시간 순으로');
    h += '<div class="tlps">' + people.slice(0, 3).map(function (p) { return timelineCard(me, p); }).join('') + '</div>';
    h += '<div class="note" style="margin-top:10px">사건 옆의 <b>干支 십신</b>은 그 나이에 그 사람이 지나던 대운입니다. <b>내 나이</b> 표시는 지금 내 나이 ±2년 안의 기록 — 같은 시기를 어떻게 통과했는지 바로 견줄 수 있습니다.</div>';
    h += '</div>';

    h += '</section>';
    return h;
  }

  // ── 03 10년 로드맵 ───────────────────
  function poolEventsAll() {
    var key = state.stats.pool.key + ':' + state.stats.pool.list.length;
    if (state._peKey === key) return state._peList;
    var arr = [];
    state.stats.pool.list.forEach(function (p) { arr = arr.concat(pv(p)); });
    state._peKey = key; state._peList = arr;
    return arr;
  }

  function yearEvidence(me, age) {
    var pool = poolEventsAll();
    var used = state._roadUsed || (state._roadUsed = {});
    function key(x) { return x.p.n + '|' + x.y + '|' + x.label; }
    function by(ref) {
      return function (a, b) {
        var sb = evWeight(b) + (b.p.kr ? 1.2 : 0) - Math.abs(b.age - ref) / 12;
        var sa = evWeight(a) + (a.p.kr ? 1.2 : 0) - Math.abs(a.age - ref) / 12;
        return sb - sa;
      };
    }
    var span = 2, fresh = [];
    for (var sp = 1; sp <= 4; sp++) {
      fresh = pool.filter(function (x) { return Math.abs(x.age - age) <= sp && !used[key(x)]; });
      span = sp;
      if (fresh.length >= 2) break;
    }
    var out = { good: [], bad: [], span: span, scope: 'age', n: pool.filter(function (x) { return Math.abs(x.age - age) <= span; }).length };
    var dw0 = myDwAt(me, age);
    if (dw0) {
      var blk = pool.filter(function (x) { return x.age >= dw0.fromAge && x.age < dw0.toAge; });
      out.dwAll = { gz: SAJU.STEMS[dw0.s] + SAJU.BRANCHES[dw0.br], god: gods2(dw0), lo: dw0.fromAge, hi: dw0.toAge,
        n: blk.length, sev: blk.filter(function (x) { return x.sev; }).length };
    }
    var seen = {};
    function add(arr, target, n) {
      arr.forEach(function (x) {
        if (target.length >= n) return;
        if (seen[x.p.n]) return;
        seen[x.p.n] = 1; target.push(x); used[key(x)] = 1;
      });
    }
    add(fresh.filter(function (x) { return !x.sev; }).sort(by(age)), out.good, 2);
    add(fresh.filter(function (x) { return x.sev; }).sort(by(age)), out.bad, 2);

    if (!out.good.length && !out.bad.length) {
      // 같은 나이 기록이 없으면, 그 대운 10년 전체에서 아직 인용하지 않은 기록으로 넓힌다
      var dw = myDwAt(me, age);
      if (dw) {
        var lo = dw.fromAge, hi = dw.toAge;
        var c = pool.filter(function (x) { return x.age >= lo && x.age < hi && !used[key(x)]; });
        out.scope = 'dw';
        out.dw = { gz: SAJU.STEMS[dw.s] + SAJU.BRANCHES[dw.br], god: gods2(dw), lo: lo, hi: hi, n: c.length };
        add(c.filter(function (x) { return !x.sev; }).sort(by(age)), out.good, 2);
        add(c.filter(function (x) { return x.sev; }).sort(by(age)), out.bad, 2);
      }
    }
    if (!out.good.length && !out.bad.length) out.scope = 'none';
    return out;
  }

  function yearPrep(me, s) {
    var t = PREP[s.godEl] || '';
    var hit = s.palaces.filter(function (x) { return x.rel === '충'; })[0] || s.palaces[0];
    if (hit) t += ' ' + hit.palace + ' ' + hit.rel + '이 겹치니 ' + (PALACE_CAUTION[{ '년주': 'year', '월주': 'month', '일주': 'day', '시주': 'hour' }[hit.palace]] || '계약·일정') + '을 먼저 확인하세요.';
    return t;
  }

  function secRoadmap(me, m, stx) {
    state._roadUsed = {};
    var cur = me.current;
    var sig = state.signals;
    var worst = sig.slice().sort(function (a, b) { return b.score - a.score; })[0];
    var best = sig.slice().sort(function (a, b) { return a.score - b.score; })[0];
    var h = '<section class="sec" id="s2">' + secHead('02', '앞으로 10년 · 대세운 로드맵',
      '한 해씩 — 문이 열리는 때와 잠시 숨을 고를 때');
    h += bridge('내 원국의 설계도를 확인했다면, 이제 가장 궁금한 질문으로 넘어갑니다 — 앞으로 10년, 언제 내 문이 크게 열리고 언제 숨을 고를까요?');
    h += '<div class="road-legend">한 해마다 네 줄로 읽습니다 — <b>①</b> 그해의 기운 · <b>②</b> 같은 사주군이 그 나이에 남긴 실제 기록 · <b>③</b> 미리 준비할 점 · <b>④</b> 사람과 마음. 대운 칸은 위에서부터 <b>나이 · 천간 십성 · 간지 배지 · 지지 십성 · 12운성</b> 순서입니다.</div>';
    h += '<div class="road-top">' +
      (cur ? '<div class="rt"><span>지금 대운</span><b>' + gzChars(cur.s, cur.br) + ' ' + gods2(cur) + '</b><i>' + cur.fromAge + '–' + cur.toAge + '세 · 지금 서 계신 자리</i></div>' : '') +
      '<div class="rt good hero"><span>가장 열리는 해</span><b>' + best.year + ' ' + gzChars(best.stem, best.branch) + '</b><i>' + levelWord(best.level) + '</i><em class="rt-flag">✦ 문이 열리는 때</em></div>' +
      '<div class="rt bad"><span>가장 조심할 해</span><b>' + worst.year + ' ' + gzChars(worst.stem, worst.branch) + '</b><i>' + levelWord(worst.level) + '</i></div>' +
      '<div class="rt"><span>다음 대운</span><b>' + (function () {
        var nx = me.daewoon.list.filter(function (d) { return d.fromAge > me.age; })[0];
        return nx ? gzChars(nx.s, nx.br) + ' ' + gods2(nx) : '—';
      })() + '</b><i>' + (function () {
        var nx = me.daewoon.list.filter(function (d) { return d.fromAge > me.age; })[0];
        return nx ? nx.fromAge + '세부터' : '';
      })() + '</i></div></div>';

    h += '<div class="dw-scroll">';
    me.daewoon.list.forEach(function (d) {
      var now = cur && cur.i === d.i;
      h += '<div class="dw' + (now ? ' now' : '') + '">' +
        '<div class="age">' + d.fromAge + '–' + d.toAge + '세</div>' +
        '<div class="dw-god el-' + EL_KEY[d.el] + '">' + SAJU.GODS[d.god] + '</div>' +
        '<div class="dw-tiles">' +
          tintTile(SAJU.STEMS[d.s], SAJU.STEMS_KO[d.s], d.el) +
          tintTile(SAJU.BRANCHES[d.br], SAJU.BRANCHES_KO[d.br], d.elBr) + '</div>' +
        '<div class="dw-meta"><span>지지 <b>' + SAJU.GODS[d.bGod] + '</b></span>' +
          '<span>12운성 <b class="' + stageTone(d.stage) + '">' + d.stage + '</b></span></div>' +
        '<div class="yr">' + d.fromYear + '–' + d.toYear + '</div></div>';
    });
    h += '</div>';

    h += '<div class="road">';
    sig.forEach(function (s) {
      var dw = myDwAt(me, s.age);
      var ev = yearEvidence(me, s.age);
      h += '<article class="yrc ' + s.level + '">';
      h += '<div class="yr-h"><b>' + s.year + '</b>' +
        '<span class="yr-gz">' + tintTile(SAJU.STEMS[s.stem], SAJU.STEMS_KO[s.stem], SAJU.STEM_EL[s.stem], 'sm') +
          tintTile(SAJU.BRANCHES[s.branch], SAJU.BRANCHES_KO[s.branch], SAJU.BRANCH_EL[s.branch], 'sm') + '</span>' +
        '<span class="yr-age">' + s.age + '세</span>' +
        '<span class="yr-meta">천간 <b>' + SAJU.GODS[s.god] + '</b> · 지지 <b>' + SAJU.GODS[s.bGod] + '</b> · 12운성 <b class="' + stageTone(s.stage) + '">' + s.stage + '</b></span>' +
        '<em>' + levelIcon(s.level) + ' ' + levelWord(s.level) + '</em></div>';
      h += '<div class="yr-l1"><i>①</i><div>' + s.godName + '(' + SAJU.STEMS[s.stem] + ') · ' + GOD_PLAIN[s.godName] +
        (dw ? ' · 대운 ' + SAJU.STEMS[dw.s] + SAJU.BRANCHES[dw.br] + ' ' + gods2(dw) : '') +
        (s.reasons.length ? '<br><span class="yr-why">' + s.reasons.slice(0, 2).map(esc).join(' · ') + '</span>' : '') + '</div></div>';
      h += '<div class="yr-l2"><i>②</i><div>';
      if (ev.good.length || ev.bad.length) {
        ev.good.forEach(function (x) {
          h += '<div class="yv good"><span class="yv-k">기대</span><b>' + esc(x.p.n) + ' ' + x.age + '세</b> ' + esc(clampText(x.label, 60)) + '</div>';
        });
        ev.bad.forEach(function (x) {
          h += '<div class="yv bad"><span class="yv-k">조심</span><b>' + esc(x.p.n) + ' ' + x.age + '세</b> ' + esc(clampText(x.label, 60)) + '</div>';
        });
      } else {
        h += '<div class="yv none">' + (ev.dwAll
          ? '이 대운 ' + ev.dwAll.gz + ' ' + ev.dwAll.god + ' ' + ev.dwAll.lo + '–' + ev.dwAll.hi + '세에 남은 표본 기록 ' + ev.dwAll.n + '건(위기 ' + ev.dwAll.sev + ')은 앞선 해에서 모두 소개했습니다 — 이 해는 세운의 흐름으로 판단하세요.'
          : '이 나이 무렵 표본 기록이 남아 있지 않습니다 — 세운의 흐름으로 판단하세요.') + '</div>';
      }
      if (ev.scope !== 'none') {
        h += '<div class="yv-src">' + (ev.scope === 'dw'
          ? '같은 나이 기록이 없어 <b>이 대운 ' + ev.dw.gz + ' ' + ev.dw.god + ' ' + ev.dw.lo + '–' + ev.dw.hi + '세</b> 전체 ' + ev.dw.n + '건에서'
          : '같은 사주군 ' + ev.n + '건 중 · 나이 ±' + ev.span + '년') + '</div>';
      }
      h += '</div></div>';
      h += '<div class="yr-l3"><i>③</i><div>' + yearPrep(me, s) + '</div></div>';
      h += '<div class="yr-l4"><i>④</i><div>' + HEART[s.godEl] + '</div></div>';
      h += '</article>';
    });
    h += '</div>';
    h += '<div class="note" style="margin-top:12px">신호등 흐름은 해마다의 유불리를 <b>억부 규칙</b>(재성·관성의 유무와 글자 무게)과 대운·세운의 <b>형충회합</b>, <b>십신</b> 작용으로 따로 매깁니다. 01의 용신·기신은 세 이론을 통합한 최종 값이므로, 해설과 신호등의 기준 오행이 다를 수 있습니다. ②의 사건은 같은 사주군이 <b>같은 나이 무렵</b> 실제로 남긴 공개 기록이며, 같은 해에 같은 일이 일어난다는 뜻이 아닙니다.</div>';
    h += '</section>';
    return h;
  }

  // ── 04 지나온 길 · 처방 ───────────────
  function pastLetters(me) {
    var pr = pastReview(me);
    var name = me.input.name ? me.input.name + '님' : '당신';
    var h = '<div class="letter">';
    if (pr && pr.score >= 2) {
      var d = pr.d;
      h += '<div class="letter-h">그 시기를 버텨내셨습니다</div>';
      h += '<p><b>' + d.fromYear + '–' + d.toYear + '년(' + d.fromAge + '–' + d.toAge + '세)</b>의 <b>' +
        SAJU.STEMS[d.s] + SAJU.BRANCHES[d.br] + ' ' + gods2(d) + ' 대운</b>이 지나간 자리를 보면, ' +
        (pr.why.length ? pr.why.slice(0, 2).join(' · ') + '입니다. ' : '유난히 무거운 기운이 머문 구간입니다. ') +
        '그때는 왜 일이 안 풀리는지 알 수 없어 답답했을 겁니다.</p>';
      h += '<p>지금 돌아보면 그 시절의 결정들이 <b>지금의 단단함을 만든 재료</b>입니다. 버티는 동안 쌓인 것은 기록에 남지 않지만, 다음 대운에서 판을 키우는 힘으로 남아 있습니다.</p>';
      h += '<div class="letter-sign">— 그때의 나에게, 지금의 내가</div>';
    } else {
      h += '<div class="letter-h">지나온 길</div><p>아직 크게 부딪힌 대운 없이 여기까지 오셨습니다. 그 평탄함도 실력입니다. 앞으로의 구간에서도 지금의 리듬을 유지하는 것이 가장 좋은 전략입니다.</p>';
    }
    h += '</div>';
    h += renderChapters(me);
    return h;
  }

  function rxBlock(me) {
    var y = me.yongsin ? me.yongsin.el : me.eokbu.yong;
    var rx = RX[y];
    var gi = me.yongsin ? me.yongsin.giEl : SAJU.CONTROLS.indexOf(y);
    var name = me.input.name ? me.input.name + '님' : '당신';
    var h = '<div class="rx rx-card">';
    h += '<div class="rx-to">' + esc(name) + '께</div>';
    h += '<p class="rx-intro">사주는 정해진 운명이 아니라 <b>기울어진 저울</b>입니다. 그 저울은 거창한 결심이 아니라 오늘의 작은 선택으로 조금씩 내 쪽으로 옮겨집니다. 지금의 저울은 ' + SAJU.EL[y] + '(' + SAJU.EL_KO[y] + ') 쪽으로 무게를 옮겨 주면 균형이 잡힙니다. 아래 세 가지만, 오늘부터 천천히.</p>';
    h += '<div class="rx-item"><div class="rx-n">1</div><div><b>색과 방향</b> — ' + rx.color + ' 계열을 옷이나 소품에 곁들이고, 앉을 때 ' + rx.dir + '을 등지게 하세요.</div></div>';
    h += '<div class="rx-item"><div class="rx-n">2</div><div><b>매일의 루틴</b> — ' + rx.habit + '.</div></div>';
    h += '<div class="rx-item"><div class="rx-n">3</div><div><b>사람을 대하는 태도</b> — ' + rx.rel + '.</div></div>';
    h += '<div class="rx-heart"><b>마음의 경계를 지키는 법</b> — 지금까지 관계에서 혼자 참아온 시간이 있다면, 이제는 조금 달라져도 됩니다. 내 마음의 경계는 사람을 밀어내는 벽이 아니라, 오래 함께하기 위해 세우는 울타리입니다. 부탁을 정중히 거절하는 한마디도, 도움을 청하는 한마디도 관계를 망치지 않습니다.</div>';
    h += '<div class="rx-avoid">피하면 좋은 것 — ' + rx.avoid + '. 그리고 기신 ' + SAJU.EL[gi] + '(' + SAJU.EL_KO[gi] + ') 기운이 강한 사람·일에는 <b>한 박자 늦게</b> 반응하세요.</div>';
    h += '<p class="rx-close">운은 크게 오지 않습니다. 작게, 자주, 오래 — 그게 이 사주가 사람과 운을 오래 곁에 두는 방법입니다.</p>';
    h += '<div class="rx-letter"><p>오늘 밤, 잠들기 전에 딱 한 가지 만 해보세요. <b>' + rx.habit.split(',')[0] + '</b>. 그 작은 행동 하나가 내일 아침의 나를 조금 다르게 만들고, 그 하루가 쌓여 대운 하나를 바꿉니다.</p>' +
      '<p>당신을 알아봐 주는 귀인은 화려한 자리보다, 당신의 말을 끝까지 들어 주는 사람의 얼굴로 옵니다. 이 편지를 덮고 나서 문득 떠오르는 사람 한 명에게 안부를 전해 보세요. 인연은 그렇게 다시 이어집니다.</p>' +
      '<p>지금이 끝이 아니라 <b>다음 장의 첫 줄</b>입니다. ' + (me.current ? '이 ' + SAJU.STEMS[me.current.s] + SAJU.BRANCHES[me.current.br] + ' 대운이 ' + me.current.fromAge + '세부터 ' + me.current.toAge + '세까지 당신을 감싸고 있으니, ' : '') + '그 안에서 충분히 천천히 가셔도 됩니다.</p>' +
      '<p class="rx-last">당신과 같은 결을 타고난 사람들이 이미 그 길을 걸어갔고, 지금도 걸어가고 있습니다. 당신만 늦은 것이 아닙니다.</p></div>';
    h += '<div class="rx-sign">同命錄 × 슬기로운 사주생활 드림</div></div>';
    return h;
  }

  // ── 마지막 장 — 함께 맞춰보면 더 선명해지는 다음 동명록 ──
  function nextCard(me) {
    var w = state.summary.worst;
    var wWord = levelWord(w.level);
    var h = '<div class="next-card">';
    h += '<div class="nc-k">함께 맞춰보면 더 선명해지는 다음 동명록</div>';
    h += '<h3>한 사람의 사주는, 옆 사람의 사주와 맞물려야 온전히 보입니다</h3>';
    h += '<div class="nc-grid">';
    h += '<div class="nc-i"><div class="nc-t">배우자 · 연인 · 자녀의 동명록</div>' +
      '<p>내 대운의 파도가 밀려올 때, 내 옆 사람의 대운은 어디를 향하고 있을까요? 한 집안의 흐름은 함께 볼 때 비로소 맞물립니다.</p></div>';
    h += '<div class="nc-i"><div class="nc-t">함께 일하는 사람의 동명록</div>' +
      '<p>내가 <b>' + wWord + '</b>(' + w.year + '년 ' + gzChars(w.stem, w.branch) + ')를 지날 때, 함께 일하는 파트너는 문이 열리는 시기일 수 있습니다.</p></div>';
    h += '<div class="nc-i"><div class="nc-t">매년 새로 여는 신년 세운 업데이트</div>' +
      '<p>10년 대운 위에서도 해마다 세운의 결은 바뀝니다. 새로운 해가 열릴 때마다 올해의 지도를 다시 꺼내 보세요.</p></div>';
    h += '</div>';
    h += '<div class="nc-foot"><img src="assets/seulsasaeng-mark.png" alt="슬기로운 사주생활">' +
      '<div><b>슬기로운 사주생활</b> <em>@슬사생</em>' +
      '<span>가족·지인의 동명록도 같은 방법으로 열립니다 — 이름과 생년월일만 있으면 됩니다.</span></div></div>';
    h += '</div>';
    return h;
  }

  function sec04(me, m, stx) {
    var h = '<section class="sec" id="s4">' + secHead('04', '지나온 길 &amp; 오늘의 처방',
      '버텨온 시간을 짚고, 오늘 할 세 가지로 닫습니다');
    h += bridge('타고난 기운과 10년의 흐름, 선배들의 궤적까지 모두 보셨습니다. 이제 이 운을 내 편으로 만드는 오늘의 작은 행동으로 닫습니다.');
    h += subHead('지나온 길 — 한 편으로 읽는 내 인생', '지나온 대운을 천천히 되짚어 읽습니다');
    h += renderChapters(me);
    h += '<div class="card advice" style="margin-top:14px">' + adviceRows(me, stx) + '</div>';
    h += rxBlock(me);
    h += nextCard(me);
    h += '</section>';
    return h;
  }

  // ── 렌더 ─────────────────────────────
  function render(me, m, st) {
    // 1페이지 = 전용 표지 + 3줄 요약 한 장. 인쇄에서는 이 묶음 뒤에서만 강제로 장을 넘긴다.
    // v7.1 순서 — 원국을 본 직후에 가장 궁금한 10년을 먼저, 사람 이야기는 그 다음, 처방으로 닫는다.
    var h = '<div class="paper-cover">' + coverBlock(me) + briefBlock(me) + '</div>'
      + sec01(me) + secRoadmap(me, m, st) + secPeople(me, m, st) + sec04(me, m, st);
    h += '<div class="actions">' +
      '<button class="btn" id="dlPptx"><span class="ic">⤓</span> PPTX 리포트</button>' +
      '<button class="btn ghost" id="dlPdf"><span class="ic">⎙</span> PDF 저장 / 인쇄</button></div>' +
      '<div class="build-status" id="buildStatus">PPTX는 9장 슬라이드로 생성됩니다.</div>' +
      '<div class="disc report-disc" id="reportDisc"><b>이 리포트의 성격</b> — 본 리포트는 정해진 운명의 예언이 아니라, 고전 명리학의 흐름 위에서 같은 결을 탄 사람들의 실제 궤적을 참고해 다가올 시기를 미리 대비하는 도구입니다. 기록에 남은 사건은 그 사람이 지나간 자리이고, 같은 자리를 내가 같은 방식으로 지나야 한다는 뜻은 아닙니다.</div>';
    $('#report').innerHTML = h;
    $('#dlPptx').addEventListener('click', function () { buildPptx(me, m, st); });
    $('#dlPdf').addEventListener('click', function () { applyPdfTitle(); window.print(); });
    // 명부 범위 전환 — 8자 / 삼주+성별 / 최소 기준 / 참고 탭. 카드 목록만 즉시 다시 그린다.
    var rs = $('#rosterScopes');
    if (rs) rs.addEventListener('click', function (ev) {
      var t = ev.target;
      var btn = (t && t.closest) ? t.closest('[data-mode]') : null;
      if (!btn) return;
      var mode = btn.getAttribute('data-mode');
      if (mode === rosterState.mode) return;
      setRosterMode(mode);
    });
    // 세분류 기준 전환 — 삼주+성별(기본) ↔ 성별·일주·월지(참고용). 카드 안만 다시 그린다.
    var fb = $('#fineBlock');
    if (fb) fb.addEventListener('click', function (ev) {
      var t = ev.target;
      var btn = (t && t.closest) ? t.closest('[data-fine]') : null;
      if (!btn) return;
      var wide = btn.getAttribute('data-fine') === 'wide';
      if (wide === fineMode.wide) return;
      fineMode.wide = wide;
      fb.innerHTML = fineBlockInner(state.me, state.stats);
    });
  }

  // ── 동명인 명부 ─────────────────────────────
  function peakOf(p) {
    var best = null, bestScore = -1;
    var dth = deathOf(p);
    p.e.forEach(function (e) {
      if (e[1] !== 0 || e[3]) return;
      var age = e[0] - p.y;
      if (age < 16) return;
      if (dth && e[0] > dth[0]) return;
      var s = 0;
      if (/노벨상|아카데미상|그래미상|올림픽 금메달|우승|챔피언|MVP|대통령 취임|대통령 당선/.test(e[2])) s = 3;
      if (/수상|금메달|1위|대상/.test(e[2])) s = 2;
      if (/취임|당선|선출|임명|사무총장|감독|창업/.test(e[2])) s = 1.6;
      if (/월드컵|올림픽|아시안게임|결승/.test(e[2])) s = Math.max(s, 1);
      if (s > 0 && (s > bestScore || (s === bestScore && e[0] > best[0]))) { best = e; bestScore = s; }
    });
    if (best) return best;
    // 강한 기록이 없으면 '가장 많이 인정받은 해'를 전성기로
    var byYear = {};
    p.e.forEach(function (e) {
      if (e[1] !== 0) return;
      var age = e[0] - p.y;
      if (age < 16 || age > 70) return;
      byYear[e[0]] = (byYear[e[0]] || 0) + 1;
      if (!byYear['_' + e[0]]) byYear['_' + e[0]] = e;
    });
    var pick = null, max = 0;
    Object.keys(byYear).forEach(function (k) {
      if (k.charAt(0) === '_') return;
      if (byYear[k] > max || (byYear[k] === max && pick && +k > pick[0])) { max = byYear[k]; pick = byYear['_' + k]; }
    });
    return max >= 2 ? pick : null;
  }

  function crisisOf(p) {
    var best = null, bestRank = 0;
    var dth = deathOf(p);
    p.e.forEach(function (e) {
      if (!e[3]) return;
      if (dth && e[0] > dth[0]) return;
      var age = e[0] - p.y;
      var r = 1;
      if (/탄핵|암살|피습|구속|수감|파산|전쟁|망명|추방|테러|납치|총격/.test(e[2])) r = 3;
      else if (/이혼|사별|사임|해임|파면|은퇴|진단|유죄|질병/.test(e[2])) r = 2;
      if (r > bestRank || (r === bestRank && best && age < best[0] - p.y)) { best = e; bestRank = r; }
    });
    return best;
  }

  function atMyAge(p, age, span) {
    var best = null, bestD = 99;
    p.e.forEach(function (e) {
      var d = Math.abs((e[0] - p.y) - age);
      if (d <= span && (d < bestD || (d === bestD && e[3] && !best[3]))) { best = e; bestD = d; }
    });
    return best;
  }

  function deathOf(p) {
    var d = null;
    p.e.forEach(function (e) { if (/사망|별세|서거/.test(e[2]) && (!d || e[0] < d[0])) d = e; });
    return d;
  }

  function mateCard(p, me, badge) {
    var dead = deathOf(p);
    var age = dead ? dead[0] - p.y : me.todayYear - p.y;
    var peak = peakOf(p);
    var crisis = crisisOf(p);
    var near = atMyAge(p, me.age, 2);
    var ph = photo(p);
    var isOg = p.src === 'og';
    var maxAge = 95;
    var bar = function (e, cls, label) {
      if (!e) return '';
      var a = e[0] - p.y;
      var left = clamp(a / maxAge * 100, 0, 100);
      return '<i class="mk ' + cls + '" style="left:' + left + '%" title="' + esc(label) + '"></i>';
    };
    var myLeft = clamp(me.age / maxAge * 100, 0, 100);
    var h = '<article class="mate' + (isOg ? ' og' : '') + '">';
    h += '<div class="mate-photo">' + (ph ? '<img src="' + esc(ph) + '" alt="' + esc(p.n) + '" loading="lazy">' : '<span>' + esc(p.n.slice(0, 1)) + '</span>') + '</div>';
    h += '<div class="mate-main">';
    h += '<div class="mate-name">' + esc(p.n) + (badge ? '<em class="' + (badge.cls || '') + '">' + badge.text + '</em>' : '') + '</div>';
    var meta = isOg
      ? p.b.replace(/-/g, '.') + (p.t ? ' ' + p.t : '') + ' · ' + (p.occ || '직업 미상') + (p.ctry ? ' · ' + p.ctry : '')
      : p.b.replace(/-/g, '.') + ' · ' + (dead ? age + '세에 작고' : '만 ' + age + '세') + ' · ' + FIELDS[p.f];
    h += '<div class="mate-meta">' + meta + '</div>';
    if (!isOg) {
      h += '<div class="mate-line">' +
        (peak ? '<span class="mt good">정점 ' + (peak[0] - p.y) + '세</span> ' + esc(showLabel(peak[2], 44)) : '<span class="mt">정점 기록 없음</span>') + '</div>';
      if (crisis) h += '<div class="mate-line">' +
        '<span class="mt bad">위기 ' + (crisis[0] - p.y) + '세</span> ' + esc(showLabel(crisis[2], 44)) + '</div>';
      h += '<div class="mate-bar"><div class="mate-track">' + bar(peak, 'good', '정점') + bar(crisis, 'bad', '위기') +
        '<i class="mk me" style="left:' + myLeft + '%" title="내 나이"></i></div>' +
        '<div class="mate-legend"><span>0</span><span class="lg">내 나이 ' + me.age + '세</span><span>' + maxAge + '세</span></div></div>';
      if (!dead && near) h += '<div class="mate-near"><b>내 나이 무렵</b> ' + near[0] + '년(' + (near[0] - p.y) + '세) — ' + esc(showLabel(near[2], 64)) + '</div>';
    } else {
      h += '<div class="mate-near"><b>OGDB</b> 탄생시각이 확인된 인물입니다. 사건 기록은 공개되어 있지 않아 사주 동일성만 대조했습니다.</div>';
    }
    h += '</div></article>';
    return h;
  }

  function tierLists(m) {
    return {
      t8: { list: m.t8, badge: { cls: '', text: '100% · 8자+성별 일치' } },
      samju: { list: m.samju, badge: { cls: '', text: '삼주+성별 일치' } },
      core: { list: m.core, badge: { cls: 'soft', text: '최소 기준 · 성별·일주·월지' } },
      ref: { list: m.ref, badge: { cls: 'soft', text: '참고 · 일주 일치' } }
    };
  }

  function tierOf(p, m) {
    if (m.t8.indexOf(p) >= 0) return 3;
    if (m.samju.indexOf(p) >= 0) return 2;
    if (m.core.indexOf(p) >= 0) return 1;
    return 0;
  }

  // 실제 보고 있는 범위에 맞는 정직한 제목 — 8자 / 삼주 / 그 밖(일주·월지 결).
  // mode를 생략하면 리포트 기본 표본(state.stats.pool)을 따른다.
  function matchScope(mode) {
    var k = mode || (state.stats && state.stats.pool ? state.stats.pool.key : 'core');
    if (k === 't8') return {
      key: 't8', label: '8자+성별 일치',
      title: '나와 같은 사주를 타고난 사람들',
      desc: '나와 같은 사주를 타고난 사람들의 원국 · 나이 · 사건을 한 줄기에 세웁니다'
    };
    if (k === 'samju') return {
      key: 'samju', label: '삼주+성별 일치',
      title: '나와 같은 삼주(년·월·일)를 타고난 사람들',
      desc: '나와 같은 삼주(년·월·일)를 타고난 사람들의 원국 · 나이 · 사건을 한 줄기에 세웁니다'
    };
    return {
      key: k, label: '일주·월지 결',
      title: '나와 일주·월지 결이 같은 사람들',
      desc: '나와 일주·월지 결이 같은 사람들의 원국 · 나이 · 사건을 한 줄기에 세웁니다'
    };
  }

  function sortRoster(list, me, m) {
    // 대표 인물 우선순위: 같은 생일 → 삼주·최소기준 → 사건 기록이 많은 사람 → 사진 보유 → 한국인 → 내 나이 근처
    var myY = me ? me.input.y : 1975;
    var bstr = me ? birthStr(me) : '';
    function score(p) {
      var ev = p.e ? p.e.length : 0;
      var tier = p._t || 0;
      return tier * 8000 + Math.min(ev, 40) * 420 + (ev > 0 ? 1500 : 0) + (p.img ? 900 : 0) +
        (p.kr ? 600 : 0) + Math.max(0, 300 - Math.abs(p.y - myY) * 3) + (p.b === bstr ? 60000 : 0);
    }
    return list.slice().sort(function (a, b) { return score(b) - score(a); });
  }

  function rosterListHtml(me, m) {
    var mode = rosterState.mode;
    var conf = tierLists(m)[mode];
    var list = sortRoster(conf.list, me, m);
    var evN = withEvents(conf.list).length;
    // 넓힌 범위에서는 앞 4명(생일·일주가 같은 대표) 뒤에 이 범위로 새로 들어온 인물을 세운다.
    var narrower = mode === 'core' ? m.samju : mode === 'ref' ? m.core : [];
    var keep = [], fresh = [];
    list.forEach(function (p) { (narrower.indexOf(p) >= 0 ? keep : fresh).push(p); });
    var shown = narrower.length ? keep.slice(0, 4).concat(fresh).slice(0, 12) : list.slice(0, 12);
    var h = '';
    if (!shown.length) {
      h += '<div class="card"><div class="note">' + (mode === 't8'
        ? '시주까지 같은 8자를 가진 인물이 아직 데이터에 없습니다.' + (me.unknown ? ' 출생시각을 넣으면 시주까지 같은 사람까지 찾습니다.' : '') + ' <b>삼주+성별</b> 탭으로 한 칸 넓혀 보세요.'
        : mode === 'samju'
          ? '생년월일(년·월·일)까지 같은 인물이 아직 없습니다. <b>최소 기준(성별·일주·월지)</b> 탭으로 넓혀 보세요.'
          : '이 조건에 맞는 인물이 데이터에 없습니다.') + '</div></div>';
    } else {
      if (evN === 0 && mode !== 'core') {
        h += '<div class="widen-note">' + (mode === 't8'
          ? '8자·성별이 모두 같은 인물은 <b>' + conf.list.length + '명</b>이지만, 사건 기록이 남은 사람은 아직 없습니다. <b>삼주+성별</b> 탭으로 한 칸 넓혀 보세요.'
          : mode === 'samju'
            ? '생년월일까지 같은 인물은 <b>' + conf.list.length + '명</b>이지만, 사건 기록이 남은 사람은 아직 없습니다. <b>최소 기준</b> 탭으로 넓혀 보세요.'
            : '같은 일주 전체는 <b>' + conf.list.length.toLocaleString() + '명</b>이지만, 사건 기록이 남은 사람은 아직 없습니다.') + '</div>';
      }
      h += '<div class="mates">';
      shown.forEach(function (p) { h += mateCard(p, me, conf.badge); });
      h += '</div>';
    }
    var coreWithEv = withEvents(m.core).length;
    if (mode === 'core' && coreWithEv < 3) {
      var extra = sortRoster(m.ref, me, m).filter(function (p) { return m.core.indexOf(p) < 0; }).slice(0, 4);
      if (extra.length) {
        h += '<div class="widen-note">최소 기준(성별·일주·월지) 표본은 <b>' + m.core.length + '명</b>이지만 사건 기록이 남은 사람이 <b>' + coreWithEv + '명</b>뿐이라, 일주 조건까지 넓힌 <b>참고 표본</b>을 아래에 함께 놓았습니다.</div>';
        h += '<div class="mates">';
        extra.forEach(function (p) { h += mateCard(p, me, { cls: 'soft', text: '참고 · 일주 일치' }); });
        h += '</div>';
      }
    }
    return h;
  }

  function rosterCountsHtml(m) {
    var rows = [
      { k: 't8', n: m.t8.length, t: '100% 8자 일치', s: '성별+년월일시' },
      { k: 'samju', n: m.samju.length, t: '삼주+성별', s: '생년월일까지' },
      { k: 'core', n: m.core.length, t: '최소 기준', s: '성별·일주·월지' },
      { k: 'ref', n: m.ref.length, t: '참고', s: '같은 일주 전체' }
    ];
    var out = '';
    rows.forEach(function (r) {
      out += '<button type="button" class="scope' + (rosterState.mode === r.k ? ' on' : '') + '" data-mode="' + r.k + '"' +
        ' aria-pressed="' + (rosterState.mode === r.k ? 'true' : 'false') + '">' +
        '<b>' + r.n.toLocaleString() + '</b><span>' + r.t + '</span><i>' + r.s + '</i></button>';
    });
    return out;
  }

  // 명부 범위 안내 — 지금 보는 기준과, 아래 표가 쓰는 기본 표본을 함께 밝힌다.
  function rosterNoteHtml(m, stx) {
    var conf = tierLists(m)[rosterState.mode];
    var evN = withEvents(conf.list).length;
    var lab = { t8: '8자+성별 일치', samju: '삼주+성별 일치', core: '성별·일주·월지 일치', ref: '같은 일주 전체(참고)' }[rosterState.mode] || '';
    var base = stx && stx.pool ? (' 아래 원국 대조·연령대 표는 리포트 기본 표본(<b>' + stx.poolLabel + ' ' + stx.pool.list.length.toLocaleString() + '명</b>) 기준입니다.') : '';
    var mix = (rosterState.mode === 'core' || rosterState.mode === 'ref') ? ' 앞 4명은 생일·일주가 같은 대표 인물, 뒤에는 이 범위로 새로 포함된 인물을 세웁니다.' : '';
    return '명부 기준 — <b>' + lab + '</b> ' + conf.list.length.toLocaleString() + '명 · 사건 기록 <b>' + evN.toLocaleString() + '명</b>. 탭을 눌러 범위를 바꿔 볼 수 있습니다.' + mix + base;
  }

  // 탭 클릭 → 범위를 저장하고 제목·탭·기준 문장·명부 카드만 다시 그린다(전체 재렌더 없음).
  function setRosterMode(mode) {
    var m = state.match;
    if (!m) return false;
    if (!tierLists(m)[mode]) return false;
    rosterState.mode = mode;
    var sc = $('#rosterScopes');
    if (sc) sc.innerHTML = rosterCountsHtml(m);
    var ti = $('#rosterTitle');
    if (ti) ti.textContent = matchScope(mode).title;
    var nt = $('#rosterNote');
    if (nt) nt.innerHTML = rosterNoteHtml(m, state.stats);
    var rl = $('#rosterList');
    if (rl) rl.innerHTML = rosterListHtml(state.me, m);
    return true;
  }

  function defaultRosterMode(m) {
    var k = state.stats && state.stats.pool ? state.stats.pool.key : null;
    if (k === 't8' || k === 'samju' || k === 'core') return k;
    if (m.t8.length) return 't8';
    if (m.samju.length) return 'samju';
    return 'core';
  }

  function renderRoster(me, m, st) {
    var gz = SAJU.STEMS[me.p.ds] + SAJU.BRANCHES[me.p.db];
    var gzKo = SAJU.STEMS_KO[me.p.ds] + SAJU.BRANCHES_KO[me.p.db];
    var h = '<section class="sec" id="roster"><div class="sec-head"><span class="sec-num">01</span><h2>나와 같은 사주를 타고난 사람들</h2>' +
      '<div class="desc">' + gz + ' ' + gzKo + '일주 · ' + me.gyeokguk.name + '</div></div>';

    h += '<div class="cohort">' +
      '<div class="cohort-main"><b>' + TOTALS.people.toLocaleString() + '</b><span>전 세계 사주 대조 인물</span></div>' +
      '<div class="cohort-sub">사건 기록 보유 <b>' + TOTALS.eventPeople.toLocaleString() + '명 · 사건 ' + TOTALS.events.toLocaleString() + '건</b> · 8자(출생시각) 완비 <b>' + TOTALS.eight.toLocaleString() + '명</b> · 이 일주 샤드 <b>' + ALL.length.toLocaleString() + '명</b></div>' +
      '<div class="cohort-src">60개 일주 샤드 중 1개만 불러와 전수 대조 · Wikidata CC0 + 한국어 위키백과 + OGDB</div></div>';

    h += '<div class="roster-lead">' + rosterSentence(me) + '</div>';
    h += '<div class="why-rule"><b>유의미한 최소 기준 — 성별 · 일주(일간+일지) · 월지.</b> 대운은 <b>월지</b>에서 출발해 <b>성별과 년간의 음양</b>으로 순행·역행이 갈리므로, 이 셋이 같아야 10년 흥망의 리듬이 진짜 겹칩니다. 여기에 <b>월간·년간·년지</b>까지 같으면 생년월일이 같고(삼주+성별), <b>시간·시지</b>까지 같으면 8자가 모두 같은 100% 일치입니다.</div>';

    h += '<div class="scopes" id="rosterScopes">' + rosterCountsHtml(m) + '</div>';
    if (me.unknown) {
      h += '<div class="note" style="margin:8px 0 0">출생시각을 모르면 <b>8자 완전 일치</b>는 계산할 수 없습니다. 시각을 넣으면 시주까지 같은 사람까지 찾아드립니다.</div>';
    }
    h += '<div id="rosterList">' + rosterListHtml(me, m) + '</div>';
    h += '</section>';
    return h;
  }

  function rosterSentence(me) {
    var ds = me.p.ds;
    var g = me.gyeokguk.name;
    var trait = {
      '건록격': '내 힘으로 서는 자립형', '양인격': '고비에서 힘이 솟는 추진형',
      '식신격': '만들어서 먹고사는 생산형', '상관격': '틀을 깨는 재능형',
      '편재격': '사람과 돈을 크게 굴리는 사업형', '정재격': '한 우물에서 실속을 챙기는 관리형',
      '편관격': '압박을 견디며 단련되는 책임형', '정관격': '질서와 직책으로 인정받는 조직형',
      '편인격': '남다른 감각으로 파고드는 전문형', '정인격': '배움과 보호를 자산으로 쌓는 학구형'
    }[g] || '자기 자리를 만들어 가는';
    return '<b>' + DAY_SHORT[ds] + ' ' + SAJU.STEMS_KO[ds] + '(' + SAJU.STEMS[ds] + ') 일간</b>에 <b>' + g + '</b>의 틀 — ' + trait +
      ' 사람들입니다. 전 세계 <b>' + TOTALS.people.toLocaleString() + '명</b> 중 같은 일주(60갑자) 샤드 <b>' + ALL.length.toLocaleString() + '명</b>을 받아 전수 대조했고, 그중 사건 기록이 남은 사람은 <b>' + WD.length.toLocaleString() + '명</b>입니다. ' +
      '가장 먼저 볼 것은 <b>내 나이 무렵</b> 그들이 무엇을 하고 있었는지입니다.';
  }

  // ── 인생 서사(대운을 한 편의 글로) ─────────
  var PHASE_WORD = { 0: '뿌리를 내리던 때', 1: '세상에 이름을 알리기 시작한 때', 2: '무게가 실리던 때', 3: '삶의 방향이 바뀌기 시작한 때', 4: '남은 것을 추스르는 때' };
  function phaseWord(age) {
    if (age < 16) return PHASE_WORD[0];
    if (age < 31) return PHASE_WORD[1];
    if (age < 51) return PHASE_WORD[2];
    if (age < 66) return PHASE_WORD[3];
    return PHASE_WORD[4];
  }

  function renderChapters(me) {
    var L = me.daewoon.list, cur = me.current;
    if (!L || !L.length) return '';
    var idx = 0;
    for (var i = 0; i < L.length; i++) if (cur && L[i].i === cur.i) idx = i;
    var past = L.slice(0, idx + 1);
    var next = L[idx + 1] || null;
    var pr = pastReview(me);
    var name = me.input.name ? me.input.name + '님' : '당신';
    var h = '<div class="chapters">';
    h += '<div class="chap-head"><span>한 편으로 읽는 내 인생</span><b>' + me.age + '세, 지금 이 자리까지</b></div>' +
      '<div class="chap-hint">옆으로 넘기면 지나온 대운이 이어집니다 →</div>';
    h += '<div class="chap-flow">';
    past.forEach(function (d, k) {
      var isNow = cur && d.i === cur.i;
      var hardest = pr && pr.d && pr.d.i === d.i && pr.score >= 2;
      h += '<div class="chap' + (isNow ? ' now' : '') + (hardest ? ' hard' : '') + '">' +
        '<div class="chap-age">' + d.fromAge + '–' + d.toAge + '세</div>' +
        '<div class="chap-gz">' + gzChars(d.s, d.br) + ' <small>' + gods2(d) + '</small></div>' +
        '<div class="chap-txt">' + (hardest
          ? '<b>가장 무거웠던 시기</b> — 그래도 이 문을 지나 여기까지 오셨습니다'
          : phaseWord((d.fromAge + d.toAge) / 2) + ' · ' + GOD_PLAIN[SAJU.GODS[d.god]]) +
        (isNow ? ' <b>지금 여기</b>' : '') + '</div></div>';
    });
    h += '</div>';

    var first = past[0], last = past[past.length - 1];
    h += '<div class="letter chap-letter">';
    h += '<div class="letter-h">' + esc(name) + '의 지나온 길</div>';
    h += '<p>첫 대운은 ' + first.fromAge + '–' + first.toAge + '세의 ' + SAJU.STEMS[first.s] + SAJU.BRANCHES[first.br] + ' ' + gods2(first) + ' 대운에서 열렸고, ' +
      '지금은 ' + last.fromAge + '–' + last.toAge + '세의 <b>' + SAJU.STEMS[last.s] + SAJU.BRANCHES[last.br] + ' ' + gods2(last) + ' 대운</b>을 지나는 중입니다. ' +
      '이 ' + past.length + '개의 문을 지나오면서, 잘 풀릴 때는 이유 없이 잘 풀렸고 막힐 때는 아무리 애써도 막혔을 것입니다.</p>';
    if (pr && pr.score >= 2 && pr.d) {
      h += '<p><b>' + pr.d.fromAge + '–' + pr.d.toAge + '세</b>의 구간이 특히 무거웠습니다. ' + pr.why.slice(0, 1).join('') + '. ' +
        '그때 내린 결정 중 몇 개는 지금도 아프게 남아 있을지 모릅니다. 그래도 그 시간을 버텨 여기까지 왔다는 사실만은, 누구도 가져갈 수 없는 기록입니다.</p>';
    }
    h += '<p>사주는 <b>같은 파도가 같은 간격으로 온다</b>고 말합니다. 파도 자체는 막을 수 없지만, 어느 쪽으로 배를 돌릴지는 매번 내가 정했습니다. 지금까지 그렇게 오셨습니다.</p>';
    h += '<div class="letter-sign">— 지나온 시간이 남긴 한 줄</div>';
    h += '</div>';

    if (next) {
      h += '<div class="chap-next"><b>다음 문 — ' + next.fromAge + '–' + next.toAge + '세, ' + next.fromYear + '년부터</b>' +
        '<span>' + SAJU.STEMS[next.s] + SAJU.BRANCHES[next.br] + ' ' + gods2(next) + ' 대운 · ' + GOD_PLAIN[SAJU.GODS[next.god]] + '</span>' +
        '<em>' + GOD_ADVICE[SAJU.GOD_EL[next.god]] + '</em></div>';
    }
    h += '</div>';
    return h;
  }

  // ── 인생 평행이론: 내 나이 무렵 동명인 ─────
  function parallelLives(me, m) {
    var tiers = [m.t8, m.samju, m.core, m.dm];
    var found = [], tierName = '';
    var names = ['100% 8자 일치', '삼주+성별 일치', '최소 기준 일치', '일주·월지 일치']; 
    for (var i = 0; i < tiers.length && !found.length; i++) {
      withEvents(tiers[i]).forEach(function (p) {
        var best = null, bestScore = -1;
        p.e.forEach(function (e) {
          var a = e[0] - p.y;
          var d = Math.abs(a - me.age);
          if (d > 3) return;
          var sc = (e[3] ? 2 : 0) + (/수상|취임|데뷔|우승|당선|대상|금메달|창업|설립|출간|발매|개봉/.test(e[2]) ? 3 : 0) + (/^[\uac00-\ud7a3]/.test(e[2]) ? 1 : 0) + (p.kr ? 2 : 0);
          sc = sc * 10 - d;
          if (sc > bestScore) { best = e; bestScore = sc; }
        });
        if (best) found.push({ p: p, ev: best, age: best[0] - p.y, d: Math.abs(best[0] - p.y - me.age) });
      });
      if (found.length) tierName = names[i];
    }
    if (!found.length) return '';
    found.sort(function (a, b) { return a.d - b.d; });
    var picked = [], seen = {};
    found.forEach(function (x) {
      if (picked.length >= 3 || seen[x.p.q || x.p.n + x.p.b]) return;
      seen[x.p.q || x.p.n + x.p.b] = 1;
      picked.push(x);
    });
    var h = '<section class="sec parallel"><div class="sec-head"><span class="sec-num">01+</span><h2>당신 혼자가 아닙니다</h2>' +
      '<div class="desc">' + tierName + ' · 내 나이 ' + me.age + '세 무렵(±3년), 그들은 이 선택을 했습니다.</div></div>';
    h += '<div class="pl-grid">';
    picked.forEach(function (x) {
      var p = x.p;
      var ph = photo(p);
      h += '<article class="pl">' +
        '<div class="pl-photo">' + (ph ? '<img src="' + esc(ph) + '" alt="' + esc(p.n) + '" loading="lazy">' : '<span>' + esc(p.n.slice(0, 1)) + '</span>') + '</div>' +
        '<div class="pl-body"><div class="pl-name">' + esc(p.n) + '<em>' + p.b.replace(/-/g, '.') + ' · ' + (p.s === 'F' ? '여' : '남') + ' · ' + FIELDS[p.f] + '</em></div>' +
        '<div class="pl-quote">“' + esc(x.ev[2]) + '”</div>' +
        '<div class="pl-note"><b>' + x.age + '세</b> — 지금 내 나이' + (x.age === me.age ? '와 꼭 같은 나이' : (x.age > me.age ? '보다 ' + (x.age - me.age) + '살 위' : '보다 ' + (me.age - x.age) + '살 아래')) + '에 남긴 기록</div></div></article>';
    });
    h += '</div>';
    h += '<div class="letter pl-letter"><p>같은 결을 타고난 사람들도 <b>' + me.age + '세 무렵</b>에는 답을 모른 채 선택했습니다. ' +
      '어떤 사람은 그 나이에 처음 이름을 얻었고, 어떤 사람은 가장 큰 것을 잃었습니다. ' +
      '당신의 지금도 그 줄 위에 있습니다. <b>혼자 이상한 길을 가고 있는 것이 아닙니다.</b></p></div>';
    h += '</section>';
    return h;
  }

  // ── 위험·주의 구간 경보 ─────────────────────
  function eventsOf(list) {
    var out = [];
    list.forEach(function (p) {
      p.e.forEach(function (ev) {
        var g = eventGod(p, ev[0]);
        var pr0 = g === null ? null : ensurePr(p);
        var dw0 = pr0 ? dwOf(pr0, ev[0] - p.y) : null;
        out.push({ p: p, y: ev[0], cat: fineOf(ev), label: ev[2], sev: ev[3] || 0, age: ev[0] - p.y,
          god: g, bGod: dw0 ? dw0.bGod : null, godEl: g === null ? null : SAJU.GOD_EL[g] });
      });
    });
    return out;
  }

  function dangerSet(me, m, st) {
    var curEl = me.current ? SAJU.GOD_EL[me.current.god] : (me.yongsin ? me.yongsin.gi : me.eokbu.gi);
    var giGod = me.yongsin ? me.yongsin.gi : me.eokbu.gi;
    var ladders = [
      { list: st.pool.list, label: st.poolLabel, key: st.pool.key },
      { list: m.t3, label: '동일 일주', key: 'd' },
      { list: m.t4, label: '동일 일간', key: 'g' }
    ];
    function pack(target) {
      for (var i = 0; i < ladders.length; i++) {
        var evs = eventsOf(ladders[i].list).filter(function (x) { return x.godEl === target; });
        var sev = evs.filter(function (x) { return x.sev; });
        if (sev.length >= 4 || i === ladders.length - 1) return { evs: evs, sev: sev, ladder: ladders[i], target: target };
      }
      return { evs: [], sev: [], ladder: ladders[0], target: target };
    }
    var cur = pack(curEl);
    var gi = (giGod !== curEl) ? pack(giGod) : null;
    if (cur.sev.length < 4 && gi && gi.sev.length > cur.sev.length) { var t = cur; cur = gi; gi = t; }
    return { cur: cur, gi: gi, curEl: curEl, giGod: giGod };
  }

  function dangerCards(sev, me, max) {
    function cost(x) {
      var c = Math.abs(x.age - me.age);
      if (/사망|별세|서거/.test(x.label)) c += 12;          // 죽음은 '교훈'이 아니라 결말이라 뒤로
      if (x.age > me.age + 12) c += 6;                      // 내 앞으로 12년을 넘는 기록은 뒤로
      if (x.age > 75) c += 25;                              // 80세 전후 사망은 교훈으로 쓰기 어렵다
      if (x.age < 18) c += 6;
      return c;
    }
    var sorted = sev.slice().sort(function (a, b) { return cost(a) - cost(b); });
    var shown = [], seen = {};
    sorted.forEach(function (x) {
      if (shown.length >= max) return;
      if (seen[x.p.q]) return;
      seen[x.p.q] = 1; shown.push(x);
    });
    return shown;
  }

  function renderDanger(me, st) {
    var m = state.match;
    var ds = dangerSet(me, m, st);
    var cur = ds.cur;
    var w = state.summary.worst;
    var poolN = cur.ladder.list.length;
    var peopleN = {};
    cur.sev.forEach(function (x) { peopleN[x.p.q] = 1; });
    var catTop = topCatOf(cur.sev.reduce(function (c, x) { c[x.cat] += 1; return c; }, zeroTally()));

    var h = '<section class="sec danger"><div class="sec-head"><span class="sec-num">06</span><h2>위험·주의 구간 경보</h2>' +
      '<div class="desc">내가 지금 지나는 <b>' + cur.target + '</b> 구간을 같은 사주 사람들이 어떻게 통과했는지 모은 기록입니다.</div></div>';

    h += '<div class="alert">';
    h += '<div class="alert-t">지금 내 대운은 <b>' + (me.current ? SAJU.STEMS[me.current.s] + SAJU.BRANCHES[me.current.br] + ' · ' + gods2(me.current) + '(' + cur.target + ')' : '—') + '</b>' +
      (cur.target === ds.giGod ? ' — 내 기신(가장 조심할 기운)' : '') + '</div>';
    h += '<div class="alert-d">' + cur.ladder.label + ' 표본 <b>' + poolN + '명</b>이 이 구간에서 남긴 <b>위기·변동 기록 ' + cur.sev.length + '건</b>' +
      (cur.evs.length ? ' (전체 ' + cur.evs.length + '건 중 ' + Math.round(cur.sev.length / Math.max(1, cur.evs.length) * 100) + '%)' : '') + '. ' +
      '가장 많이 겹친 유형은 <b>' + flabel(catTop) + '</b>입니다. 아래는 <b>내 나이(' + me.age + '세)와 가까운 순서</b>입니다.</div>';
    h += '<div class="alert-meta">' + (cur.ladder.key === st.pool.key ? '내 표본에서 바로 집계' : '내 표본에 위기 기록이 적어 <b>' + cur.ladder.label + ' ' + poolN + '명</b>까지 넓혀 집계했습니다') +
      (Object.keys(peopleN).length ? ' · 위기를 남긴 사람 ' + Object.keys(peopleN).length + '명' : '') + '</div>';
    h += '</div>';

    var shown = dangerCards(cur.sev, me, 8);
    if (shown.length) {
      h += '<div class="danger-grid">';
      shown.forEach(function (x) {
        h += '<div class="dng"><div class="dng-top"><span class="dng-name">' + esc(x.p.n) + '</span>' +
          '<span class="dng-yr">' + x.y + ' · ' + x.age + '세</span></div>' +
          '<div class="dng-what">' + esc(x.label) + '</div>' +
          '<div class="dng-tags"><span class="tag cat">' + flabel(x.cat) + '</span>' +
          (x.god !== null ? '<span class="tag">' + SAJU.GODS[x.god] + (x.bGod === null || x.bGod === undefined ? '' : '·' + SAJU.GODS[x.bGod]) + ' 대운</span>' : '') +
          (Math.abs(x.age - me.age) <= 5 ? '<span class="tag hot">내 나이대</span>' : '') + '</div></div>';
      });
      h += '</div>';
    } else {
      h += '<div class="card"><div class="note">이 구간에 위기 기록이 아직 없습니다. 좋은 뜻은 아니고, <b>표본이 아직 얇다</b>는 뜻입니다. 통계 수치보다 세운 신호등을 우선 보세요.</div></div>';
    }

    // 내 나이 언저리에서 같은 표본이 겪은 위기 — 대운 구간과 무관하게
    var nearAll = eventsOf(cur.ladder.list).filter(function (x) {
      return x.sev && Math.abs(x.age - me.age) <= 10;
    });
    var shownKeys = {};
    shown.forEach(function (x) { shownKeys[x.p.q + '|' + x.y + '|' + x.label] = 1; });
    nearAll = nearAll.filter(function (x) { return !shownKeys[x.p.q + '|' + x.y + '|' + x.label]; })
      .sort(function (a, b) { return Math.abs(a.age - me.age) - Math.abs(b.age - me.age); });
    var nearPick = [], nearSeen = {};
    nearAll.forEach(function (x) {
      if (nearPick.length >= 6) return;
      if (nearSeen[x.p.q]) return;
      nearSeen[x.p.q] = 1; nearPick.push(x);
    });
    if (nearPick.length >= 3) {
      h += '<div class="sub-alert"><div class="sa-head">내 나이 <b>' + (me.age - 10) + '–' + (me.age + 10) + '세</b> 무렵, 같은 표본이 겪은 위기 (' + nearAll.length + '건)</div><div class="sa-grid">';
      nearPick.forEach(function (x) {
        h += '<div class="dng"><div class="dng-top"><span class="dng-name">' + esc(x.p.n) + '</span>' +
          '<span class="dng-yr">' + x.y + ' · ' + x.age + '세</span></div>' +
          '<div class="dng-what">' + esc(x.label) + '</div>' +
          '<div class="dng-tags"><span class="tag cat">' + flabel(x.cat) + '</span>' +
          (x.god !== null ? '<span class="tag">' + SAJU.GODS[x.god] + (x.bGod === null || x.bGod === undefined ? '' : '·' + SAJU.GODS[x.bGod]) + ' 대운</span>' : '') + '</div></div>';
      });
      h += '</div></div>';
    }

    if (ds.gi && ds.gi.sev.length >= 3) {
      var giShown = dangerCards(ds.gi.sev, me, 4);
      h += '<div class="sub-alert"><div class="sa-head">한 번 더 — 내 기신 <b>' + ds.giGod + '</b> 대운에서 남긴 기록 (' + ds.gi.sev.length + '건)</div><div class="sa-grid">';
      giShown.forEach(function (x) {
        h += '<div class="dng"><div class="dng-top"><span class="dng-name">' + esc(x.p.n) + '</span>' +
          '<span class="dng-yr">' + x.y + ' · ' + x.age + '세</span></div>' +
          '<div class="dng-what">' + esc(x.label) + '</div></div>';
      });
      h += '</div></div>';
    }

    h += '<div class="note">“저 사람은 이 시기에 이런 탈이 났구나”를 보고, <b>내 ' + (me.current ? me.current.fromAge + '–' + me.current.toAge + '세' : '현재') + ' 구간에서 같은 종류의 일을 미리 막는 것</b>이 이 섹션의 목적입니다. 가장 강한 경고는 ' + w.year + '년 ' + w.gz + '입니다.</div>';
    h += '</section>';
    return h;
  }

  // ── 지나온 길 · 동명인 전환점 ───────────────
  function pastReview(me) {
    var gi = me.yongsin ? me.yongsin.gi : me.eokbu.gi;
    var cands = [];
    me.daewoon.list.forEach(function (d) {
      if (d.fromYear >= me.todayYear) return;
      var score = 0, why = [];
      if (SAJU.GOD_EL[d.god] === gi) { score += 3; why.push('내 기신인 ' + gi + ' 기운이 10년을 덮은 구간'); }
      if (clash(d.br, me.p.db)) { score += 3; why.push('일지(배우자·내 자리)와 충이 붙은 구간'); }
      if (branchRel(d.br, me.p.db) === '형') { score += 2; why.push('일지와 형(刑)이 얽힌 구간'); }
      if (clash(d.br, me.p.mb)) { score += 2; why.push('월지(직장·체력)와 부딪친 구간'); }
      if (clash(d.br, me.p.yb)) { score += 1; why.push('년지(뿌리·평판)가 흔들린 구간'); }
      cands.push({ d: d, score: score, why: why });
    });
    cands.sort(function (a, b) { return b.score - a.score; });
    return cands[0];
  }

  function storyCards(me, m) {
    var pools = [m.t2, m.dm, m.t3, m.t4];
    var out = [];
    for (var pi = 0; pi < pools.length && out.length < 2; pi++) {
      var pool = pools[pi];
      collectStories(me, pool, out);
      if (out.length >= 2) break;
    }
    out.sort(function (a, b) { return a.gap - b.gap; });
    return out.slice(0, 2);
  }

  function collectStories(me, pool, out) {
    withEvents(pool).forEach(function (p) {
      if (out.some(function (o) { return o.p === p; })) return;
      var cr = crisisOf(p), pk = peakOf(p);
      if (!cr || !pk) return;
      var ca = cr[0] - p.y, pa = pk[0] - p.y;
      if (pa <= ca) return;
      if (/대상이었다|사찰|의혹|비판|구설|고소|소송|논란|구속|기소|체포|조사|사고|부상|사망/.test(pk[2])) return;
      if (!/수상|취임|당선|데뷔|우승|금메달|대상|임명|출간|개봉|발매|선출|합격|창업|설립|1위|MVP|챔피언|출전/.test(pk[2])) return;
      if (Math.abs(ca - me.age) > 12) return;
      out.push({ p: p, cr: cr, pk: pk, ca: ca, pa: pa, gap: Math.abs(ca - me.age) });
    });
  }

  function renderLife(me, m, st) {
    var pr = pastReview(me);
    var stories = storyCards(me, m);
    var h = '<section class="sec life"><div class="sec-head"><span class="sec-num">07</span><h2>지나온 길, 같은 길을 걸은 사람들</h2>' +
      '<div class="desc">가장 버거웠을 구간을 짚어 드리고, 같은 사주로 그 구간을 통과한 사람들의 실제 기록을 붙였습니다.</div></div>';

    if (pr && pr.score >= 2) {
      var d = pr.d;
      h += '<div class="letter">';
      h += '<div class="letter-h">그 시기를 버텨내셨습니다</div>';
      h += '<p><b>' + d.fromYear + '–' + d.toYear + '년(' + d.fromAge + '–' + d.toAge + '세)</b>의 <b>' +
        SAJU.STEMS[d.s] + SAJU.BRANCHES[d.br] + ' ' + gods2(d) + ' 대운</b>이 지나간 자리를 보면, ' +
        (pr.why.length ? pr.why.slice(0, 2).join(' · ') + '입니다. ' : '유난히 무거운 기운이 머문 구간입니다. ') +
        '그때는 왜 일이 안 풀리는지 알 수 없어 답답했을 겁니다.</p>';
      h += '<p>지금 돌아보면 그 시절의 결정들이 <b>지금의 단단함을 만든 재료</b>입니다. 버티는 동안 쌓인 것은 기록에 남지 않지만, 다음 대운에서 판을 키우는 힘으로 남아 있습니다.</p>';
      h += '<div class="letter-sign">— 그때의 나에게, 지금의 내가</div>';
      h += '</div>';
    } else if (me.daewoon.list.length) {
      h += '<div class="letter"><div class="letter-h">지나온 길</div><p>아직 크게 부딪힌 대운 없이 여기까지 오셨습니다. ' +
        '그 평탄함도 실력입니다. 앞으로의 구간에서도 지금의 리듬을 유지하는 것이 가장 좋은 전략입니다.</p></div>';
    }

    if (stories.length) {
      h += '<div class="stories">';
      stories.forEach(function (x) {
        h += '<div class="story"><div class="story-head">' + esc(x.p.n) +
          '<span class="story-badge">' + (m.t2.indexOf(x.p) >= 0 ? '대운 리듬 일치' : '성별·일주·월지 일치') + '</span></div>' +
          '<div class="story-line"><b>' + x.ca + '세</b> ' + esc(x.cr[2]) + ' <span class="arrow">→</span> <b>' + x.pa + '세</b> ' + esc(x.pk[2]) + '</div>' +
          '<p>' + x.ca + '세에 크게 흔들렸지만, ' + (x.pa - x.ca) + '년 뒤 ' + x.pa + '세에 가장 크게 인정받았습니다. ' +
          '무너진 해가 끝이 아니라 <b>다음 판의 시작</b>이었습니다.</p></div>';
      });
      h += '</div>';
    } else {
      h += '<div class="card"><div class="note">같은 사주 표본 중 <b>위기 뒤에 정점을 찍은 기록</b>이 아직 잡히지 않았습니다. 통계가 얇은 구간이라 단정하지 않습니다.</div></div>';
    }
    h += '</section>';
    return h;
  }

  // ── 처방전 ─────────────────────────────────
  var RX = [
    { color: '초록·청록', dir: '동쪽', habit: '아침에 10분 걷기, 3개월 계획을 종이에 적기',
      rel: '먼저 인사하고 먼저 제안하기 — 관계가 곧 기회가 됩니다', avoid: '우유부단하게 결정을 미루는 습관' },
    { color: '붉은·주황', dir: '남쪽', habit: '햇빛 쬐기, 하루 한 번 내 생각을 말이나 글로 꺼내기',
      rel: '고마운 사람에게 먼저 표현하기 — 표현이 운을 엽니다', avoid: '감정을 태우듯 몰아붙이는 화' },
    { color: '노랑·베이지', dir: '중앙(집·사무실)', habit: '정해진 시간에 먹고 자기, 책상 위를 비우기',
      rel: '약속을 지키고 중간에서 조율하기 — 신뢰가 자산이 됩니다', avoid: '혼자 다 떠안고 버티는 습관' },
    { color: '흰색·금속', dir: '서쪽', habit: '하루 10분 정리정돈, 결정할 일은 오전에 끝내기',
      rel: '내 마음의 경계를 다정하게 말하기 — 건강한 거리가 관계를 오래 지켜 줍니다', avoid: '서운함을 쌓아 두다 한 번에 터뜨리는 것' },
    { color: '검정·남색', dir: '북쪽', habit: '7시간 수면, 잠들기 전 책 10분, 물 자주 마시기',
      rel: '끝까지 듣기 — 경청이 정보와 사람을 데려옵니다', avoid: '생각만 많아져 밤새 뒤척이는 것' }
  ];

  function renderPrescription(me) {
    var y = me.yongsin ? me.yongsin.el : me.eokbu.yong;
    var rx = RX[y];
    var gi = me.yongsin ? me.yongsin.giEl : SAJU.CONTROLS.indexOf(y);
    var name = me.input.name ? me.input.name + '님' : '당신';
    var h = '<section class="sec rxsec"><div class="sec-head"><span class="sec-num">10</span><h2>동명록이 건네는 처방전</h2>' +
      '<div class="desc">용신 ' + SAJU.EL[y] + ' ' + SAJU.EL_KO[y] + ' 기운을 살리는 현실적인 세 가지.</div></div>';
    h += '<div class="rx">';
    h += '<div class="rx-to">' + esc(name) + '께</div>';
    h += '<p class="rx-intro">이 리포트를 여기까지 읽으셨다면, 이미 자신을 들여다보는 시간을 낸 것입니다. 그 시간은 반드시 어딘가에 쌓입니다.</p>';
    h += '<p class="rx-intro">사주는 정해진 운명이 아니라 <b>기울어진 저울</b>입니다. 지금의 저울은 ' + SAJU.EL[y] + '(' + SAJU.EL_KO[y] + ') 쪽으로 무게를 옮겨 주면 균형이 잡힙니다. 거창할 필요 없습니다. 아래 세 가지만, 오늘부터.</p>';
    h += '<div class="rx-item"><div class="rx-n">1</div><div><b>색과 방향</b> — ' + rx.color + ' 계열을 옷이나 소품에 곁들이고, 앉을 때 ' + rx.dir + '을 등지게 하세요.</div></div>';
    h += '<div class="rx-item"><div class="rx-n">2</div><div><b>매일의 루틴</b> — ' + rx.habit + '.</div></div>';
    h += '<div class="rx-item"><div class="rx-n">3</div><div><b>사람을 대하는 태도</b> — ' + rx.rel + '.</div></div>';
    h += '<div class="rx-avoid">피하면 좋은 것 — ' + rx.avoid + '. 그리고 기신 ' + SAJU.EL[gi] + '(' + SAJU.EL_KO[gi] + ') 기운이 강한 사람·일에는 <b>한 박자 늦게</b> 반응하세요.</div>';
    h += '<p class="rx-close">운은 크게 오지 않습니다. 작게, 자주, 오래 — 그게 이 사주가 이기는 방법입니다.</p>';
    h += '<div class="rx-letter">';
    h += '<p>오늘 밤, 잠들기 전에 딱 한 가지 만 해보세요. <b>' + rx.habit.split(',')[0] + '</b>. ' +
      '그 작은 행동 하나가 내일 아침의 나를 조금 다르게 만들고, 그 하루가 쌓여 대운 하나를 바꿉니다.</p>';
    h += '<p>지금이 끝이 아니라 <b>다음 장의 첫 줄</b>입니다. ' + (me.current ? '이 ' + SAJU.STEMS[me.current.s] + SAJU.BRANCHES[me.current.br] + ' 대운이 ' + me.current.fromAge + '세부터 ' + me.current.toAge + '세까지 당신을 덮고 있으니, ' : '') +
      '그 안에서 충분히 천천히 가셔도 됩니다.</p>';
    h += '<p class="rx-last">당신과 같은 결을 타고난 사람들이 이미 그 길을 걸어갔고, 지금도 걸어가고 있습니다. 당신만 늦은 것이 아닙니다.</p>';
    h += '</div>';
    h += '<div class="rx-sign">同命錄 × 슬기로운 사주생활 드림</div>';
    h += '</div></section>';
    return h;
  }

  // ── 동명 통계 ───────────────────────────────
  function renderDong(me, m, st) {
    var cur = me.current;
    var who = poolWho(st);
    var h = '<section class="sec"><div class="sec-head"><span class="sec-num">08</span><h2>' + who + ' 사건 통계</h2>' +
      '<div class="desc">공개 자료로 대조한 인물 ' + ALL.length.toLocaleString() + '명(사건 기록 보유 ' + WD.length.toLocaleString() + '명 · 사건 ' + TOTAL_EVENTS.toLocaleString() + '건)</div></div>';

    h += '<div class="match-ladder">';
    var lad = [
      { lb: '100%<br>8자+성별', v: m.t8.length, hot: st.pool.key === 't8' },
      { lb: '삼주+성별<br>(생년월일까지)', v: m.samju.length, hot: st.pool.key === 'samju' },
      { lb: '최소 기준<br>성별·일주·월지', v: m.core.length, hot: st.pool.key === 'core' || st.pool.key === 't1' },
      { lb: '참고 — 일주·월지<br>(성별 무관)', v: m.dm.length, hot: st.pool.key === 'dm' },
      { lb: '참고 — 일주<br>(같은 60갑자)', v: m.t3.length, hot: st.pool.key === 'd' }
    ];
    lad.forEach(function (x) {
      h += '<div class="ladder' + (x.hot ? ' hot' : '') + '"><div class="lb">' + x.lb + '</div>' +
        '<div class="lv">' + x.v + '<span>명</span></div></div>';
    });
    h += '</div>';
    h += '<div class="note" style="margin:12px 0 0">성별까지 같은 <b>8자 완전 일치 ' + m.t8.length + '명</b> · 생년월일까지 같은 삼주+성별 <b>' + m.samju.length + '명</b> · 최소 기준(성별·일주·월지) <b>' + m.core.length + '명</b>. 생시를 모르면 8자 일치는 계산하지 않고, 지금 내 대운과 <b>같은 십신 흐름</b>을 지난 표본으로 통계를 냅니다.</div>';

    h += '<div class="card" style="margin-top:16px">';
    h += '<div class="stat-head"><div><h3>' +
      (st.useGod ? (st.godEl + ' 흐름 대운에서 겪은 사건') : '표본 전체 사건 분포') +
      '</h3><div class="sample">표본 ' + st.people + '명 · ' + st.poolLabel + ' · 사건 ' + st.total + '건</div></div>' +
      '<div class="sample">' + (st.useGod ? '내 대운 ' + SAJU.STEMS[cur.s] + SAJU.BRANCHES[cur.br] + ' ' + gods2(cur) + '(' + st.godEl + ')와 같은 ' + st.godEl + ' 대운 구간만 집계' : '같은 흐름 표본이 적어 전체 구간으로 집계') + '</div></div>';

    h += fineDistHtml(st.counts, st.total);
    h += '<div class="note sep">사건은 <b>24개 세분류</b>로 나눠 셉니다(위 여덟 개는 많은 순). 회색 칩은 이 표본에 그 분류의 기록이 <b>0건</b>이라는 뜻입니다.</div>';
    h += '<div class="note sep">' +
      (st.nearAge
        ? '같은 표본의 <b>내 나이대(±5세)</b> 사건은 ' + st.nearAge + '건입니다. 이 나이대에서 가장 많았던 분류는 <b>' +
          flabel(topCatOf(st.nearAgeCat)) + '</b>(' + st.nearAgeCat[topCatOf(st.nearAgeCat)] + '건)입니다.'
        : '같은 표본에서 <b>내 나이대(±5세)</b>에 남은 사건 기록은 아직 없습니다. 통계는 <b>대운 흐름</b> 기준으로만 읽어 주세요.') +
      '</div>';
    h += '</div>';

    var list = pickDiverse(st.base, me.age, 14, 2);
    if (list.length) {
      h += '<div class="card" style="margin-top:14px"><div class="stat-head"><h3 style="font-size:16px">실제로 있었던 일</h3>' +
        '<div class="sample">내 나이(' + me.age + '세)와 가까운 순 · 인물별 최대 2건</div></div><div class="event-list">';
      list.forEach(function (x) {
        h += '<div class="event' + (x.sev ? ' sev' : '') + '"><div class="who">' + esc(x.p.n) +
          '<small>' + x.y + '년 · ' + x.age + '세 · ' + FIELDS[x.p.f] + '</small></div>' +
          '<div class="what">' + esc(x.label) + '</div><div class="tags">' +
          '<span class="tag cat">' + flabel(x.cat) + '</span>' +
          (x.god !== null ? '<span class="tag">' + SAJU.GODS[x.god] + (x.bGod === null || x.bGod === undefined ? '' : '·' + SAJU.GODS[x.bGod]) + ' 대운</span>' : '') +
          (x.sev ? '<span class="tag hot">위기·변동</span>' : '') +
          '</div></div>';
      });
      h += '</div></div>';
    }

    var people = st.pool.list.slice().sort(function (a, b) { return b.e.length - a.e.length; }).slice(0, 6);
    if (people.length) {
      h += '<div class="people">';
      people.forEach(function (p) {
        h += '<div class="person"><div class="pn">' + esc(p.n) + '</div>' +
          '<div class="pd">' + p.b.replace(/-/g, '.') + ' · ' + (p.s === 'M' ? '남' : '여') + ' · ' + FIELDS[p.f] + '</div>' +
          '<div class="pz">' + SAJU.STEMS[p.ys] + SAJU.BRANCHES[p.yb] + ' · ' +
          SAJU.STEMS[p.ms] + SAJU.BRANCHES[p.mb] + ' · ' +
          SAJU.STEMS[p.ds] + SAJU.BRANCHES[p.didx % 12] + '</div>' +
          '<div class="pf">사건 ' + p.e.length + '건' + (srcUrl(p) ? ' · <a href="' + srcUrl(p) + '" target="_blank" rel="noopener">출처</a>' : ' · 생년월일만 공개') + '</div></div>';
      });
      h += '</div>';
    }
    h += '</section>';
    return h;
  }

  function pickDiverse(items, age, max, perPerson) {
    var sorted = items.slice().sort(function (a, b) { return Math.abs(a.age - age) - Math.abs(b.age - age); });
    var byCat = zeroTally().map(function () { return []; });
    sorted.forEach(function (x) { if (byCat[x.cat]) byCat[x.cat].push(x); });
    // 한 분류가 도배되지 않게 돌아가며 뽑는다 (위기·재물·가족 → 법·신체 → 관계·커리어)
    var order = FINE_ORDER;
    var out = [], count = {}, seen = {};
    var guard = 0;
    while (out.length < max && guard < 200) {
      var added = false;
      guard++;
      for (var k = 0; k < order.length && out.length < max; k++) {
        var arr = byCat[order[k]];
        while (arr.length) {
          var x = arr.shift();
          var key = x.p.q + '|' + x.y + '|' + x.label;
          if (seen[key]) continue;
          if ((count[x.p.q] || 0) >= perPerson) continue;
          seen[key] = 1;
          count[x.p.q] = (count[x.p.q] || 0) + 1;
          out.push(x); added = true;
          break;
        }
      }
      if (!added) break;
    }
    out.sort(function (a, b) { return Math.abs(a.age - age) - Math.abs(b.age - age); });
    return out;
  }

  function poolWho(st) {
    if (st.pool.key === 't8') return '나와 8자·성별이 모두 같은 사람들의';
    if (st.pool.key === 'samju') return '나와 삼주·성별이 같은 사람들의';
    if (st.pool.key === 'core' || st.pool.key === 't1') return '나와 최소 기준(성별·일주·월지)이 같은 사람들의';
    if (st.pool.key === 't2') return '나와 대운 리듬이 같은(성별·월지·일간) 사람들의';
    if (st.pool.key === 'dm') return '나와 일주·월지가 같은(성별 무관) 사람들의';
    if (st.pool.key === 'd') return '나와 같은 일주인 사람들의';
    return '나와 같은 일간인 사람들의';
  }
  function srcUrl(p) {
    if (!p.q) return null;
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
      ? '월령과 지지의 힘이 일간에 실려 있습니다. 힘이 남을 때는 새 일을 벌이기보다, 이미 곁에 둔 사람과 일을 돌보는 편이 마음을 편하게 합니다.'
      : '월령의 힘이 일간을 누르는 구조입니다. 그래서 혼자 밀어붙일 때보다 배움과 동료, 좋은 시스템에 기대는 편이 훨씬 편안하고 성과도 큽니다. 기대는 것은 부족함이 아닙니다.';
  }

  function adviceRows(me, st) {
    var cur = me.current;
    var rows = [];
    if (cur) rows.push(['一', GOD_ADVICE[SAJU.GOD_EL[cur.god]] + ' (' + gods2(cur) + ' 대운)']);
    var topCat = 0, crisisCat = -1, crisisN = 0;
    for (var i = 1; i < NF; i++) {
      if (st.counts[i] > st.counts[topCat]) topCat = i;
      if (FINE.isCrisis(i) && st.counts[i] > crisisN) { crisisN = st.counts[i]; crisisCat = i; }
    }
    if (st.total) {
      if (crisisCat >= 0 && crisisN >= 2) {
        rows.push(['二', '같은 결을 탄 선배들에게 가장 자주 찾아온 변화는 <b>' + flabel(crisisCat) + '</b>(' + crisisN + '건, ' +
          Math.round(crisisN / st.total * 100) + '%)이었습니다. ' + fhint(crisisCat) +
          ' 같은 일이 겹칠 수 있으니, 곁에 있는 사람과 미리 마음을 나눠 두면 한결 가벼워집니다.']);
      } else {
        rows.push(['二', '같은 표본에서 가장 많이 나타난 사건은 <b>' + flabel(topCat) + '</b>(' +
          Math.round(st.counts[topCat] / st.total * 100) + '%)입니다.']);
      }
    }
    var w = state.summary.worst;
    rows.push(['三', w.year + '년 ' + w.gz + josa(w.gz, 'eun') + ' 신호등이 <b>' + levelIcon(w.level) + ' ' + levelWord(w.level) + '</b>입니다. ' +
      (w.level === 'green' ? '큰 흔들림은 없지만, ' : '그해에는 ') + w.watchLong + ' — 이 한 가지만 살피면 흐름이 한결 가벼워집니다.']);
    var b = state.summary.best;
    if (b && b !== w) rows.push(['四', '반대로 ' + b.year + '년 ' + b.gz + josa(b.gz, 'eun') + ' <b>' + levelIcon(b.level) + ' ' + levelWord(b.level) + '</b>입니다. 미뤄 둔 신청·새로운 인연·이사는 이 해에 시작하면 힘이 덜 듭니다.']);
    rows.push(['五', '이론 합의 지수 ' + me.agreement.score + '% — ' + me.agreement.note + '. 합의가 낮을수록 해석이 갈리는 사주이므로 단정하지 말고 두 흐름을 함께 보세요.']);
    return rows.map(function (r) { return '<div class="row"><div class="k">' + r[0] + '</div><div>' + r[1] + '</div></div>'; }).join('');
  }

  // ── PPTX (v5 · 4단계) ───────────────────────
  function buildPptx(me, m, st) {
    var status = $('#buildStatus');
    try {
      if (typeof PptxGenJS === 'undefined') throw new Error('PPTX 라이브러리를 불러오지 못했습니다.');
      status.className = 'build-status';
      status.textContent = '슬라이드를 만드는 중…';

      var pptx = new PptxGenJS();
      pptx.layout = 'LAYOUT_16x9';
      var NAVY = '162238', GOLD = 'B8924A', IVORY = 'FAF7F2', GRAY = '6E6A62', LINE = 'E6DFD2', RED = 'A6483A', GREEN = '3F6B45';
      var F = 'Malgun Gothic';
      var name = me.input.name || '이름 미입력';
      var sm = state.summary;
      var people = topPeople(me, m, 5);

      function bg(slide, color) { slide.background = { color: color || IVORY }; }
      function head(slide, num, title, sub) {
        slide.addText(num, { x: 0.5, y: 0.28, w: 0.6, h: 0.3, fontSize: 10, color: GOLD, fontFace: F, charSpacing: 3 });
        slide.addText(title, { x: 0.5, y: 0.5, w: 8.9, h: 0.45, fontSize: 21, bold: true, color: NAVY, fontFace: F });
        if (sub) slide.addText(sub, { x: 0.5, y: 0.95, w: 8.9, h: 0.28, fontSize: 9, color: GRAY, fontFace: F });
        slide.addShape(pptx.ShapeType.rect, { x: 0.5, y: 1.26, w: 9, h: 0.012, fill: { color: LINE }, line: { color: LINE, width: 0 } });
      }
      function tbl(slide, rows, opts) {
        slide.addTable(rows.map(function (r, i) {
          return r.map(function (c) {
            return { text: c, options: { fontSize: i === 0 ? (opts.hf || 7.5) : (opts.f || 7.5), bold: i === 0, color: i === 0 ? GRAY : '2B3A55', fontFace: F, fill: i % 2 ? 'FFFFFF' : 'FDFBF6' } };
          });
        }), { x: opts.x || 0.5, y: opts.y || 1.45, w: opts.w || 9, colW: opts.colW, border: { type: 'solid', color: LINE, pt: 0.5 }, valign: 'top' });
      }
      function trunc(t, n) { t = String(t || ''); return t.length > n ? t.slice(0, n - 1) + '…' : t; }

      // 1. 표지 + 3줄 요약
      var s1 = pptx.addSlide(); bg(s1);
      s1.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: 10, h: 0.07, fill: { color: GOLD } });
      s1.addText('同命錄  ·  DONGMYEONGROK', { x: 0.7, y: 0.42, w: 8.8, h: 0.28, fontSize: 10, color: GOLD, fontFace: F, charSpacing: 4 });
      s1.addText(name, { x: 0.7, y: 0.7, w: 8.8, h: 0.6, fontSize: 30, bold: true, color: NAVY, fontFace: F });
      s1.addText(me.input.y + '.' + p2(me.input.m) + '.' + p2(me.input.d) + '  ·  ' + (me.input.sex === 'M' ? '남성' : '여성') +
        '  ·  만 ' + me.age + '세' + (me.unknown ? '  ·  출생시각 미상(삼주 기준)' : ''), { x: 0.7, y: 1.28, w: 8.8, h: 0.28, fontSize: 11, color: GRAY, fontFace: F });
      var gz = SAJU.STEMS[me.p.ys] + SAJU.BRANCHES[me.p.yb] + '  ' + SAJU.STEMS[me.p.ms] + SAJU.BRANCHES[me.p.mb] + '  ' +
        SAJU.STEMS[me.p.ds] + SAJU.BRANCHES[me.p.db] + '  ' + (me.unknown ? '··' : SAJU.STEMS[me.p.hs] + SAJU.BRANCHES[me.p.hb]);
      s1.addText(gz, { x: 0.7, y: 1.6, w: 8.8, h: 0.55, fontSize: 26, color: NAVY, fontFace: F, charSpacing: 6 });
      s1.addText((me.current ? '현재 대운 ' + SAJU.STEMS[me.current.s] + SAJU.BRANCHES[me.current.br] + ' · ' + gods2(me.current) + '   |   ' : '') +
        '격국 ' + me.gyeokguk.name + ' (' + me.seongpae.status + ')   |   용신 ' + SAJU.EL[me.yongsin.el] + ' · ' + me.yongsin.source + '   |   이론 합의 ' + me.agreement.score + '%',
        { x: 0.7, y: 2.16, w: 8.8, h: 0.28, fontSize: 10, color: NAVY, fontFace: F });
      var briefs = [
        ['1', sm.weapon.title, '내 사주에서 ' + sm.weapon.need + ' 기운은 ' + sm.weapon.god + ' — ' + sm.weapon.body],
        ['2', (sm.trap.isGi ? '지금이 특히 조심할 구간 — ' : '지금 대운의 함정 — ') + sm.trap.title,
          (sm.trap.gz ? sm.trap.gz + ' ' + sm.trap.godName + ' 대운. ' : '') + '이 하나만 피하면 10년 손실 대부분을 막습니다'],
        ['3', '앞으로 10년 가장 조심할 해는 ' + sm.worst.year + '년 ' + sm.worst.gz,
          sm.worst.age + '세 · ' + levelWord(sm.worst.level) + ' · 조심할 분야 ' + sm.worst.watch.join(' · ')]
      ];
      briefs.forEach(function (b, i) {
        var y0 = 2.62 + i * 0.62;
        s1.addShape(pptx.ShapeType.roundRect, { x: 0.7, y: y0, w: 8.6, h: 0.54, fill: { color: i === 2 ? 'FBF3E3' : 'FFFFFF' }, line: { color: LINE, width: 0.75 }, rectRadius: 0.05 });
        s1.addText(b[0], { x: 0.82, y: y0 + 0.12, w: 0.3, h: 0.3, fontSize: 11, bold: true, color: GOLD, fontFace: F });
        s1.addText(b[1], { x: 1.15, y: y0 + 0.06, w: 3.7, h: 0.4, fontSize: 10, bold: true, color: NAVY, fontFace: F });
        s1.addText(b[2], { x: 4.9, y: y0 + 0.08, w: 4.25, h: 0.4, fontSize: 8, color: GRAY, fontFace: F });
      });
      s1.addText('01 원국·설계도  →  02 동명인 생애 시간축  →  03 10년 대세운 로드맵  →  04 지나온 길·처방',
        { x: 0.7, y: 4.62, w: 8.8, h: 0.28, fontSize: 8.5, color: GOLD, fontFace: F, charSpacing: 1 });

      // 2. 01 원국 & 설계도
      var s2 = pptx.addSlide(); bg(s2);
      head(s2, '01', '내 사주 원국 & 핵심 설계도', '여덟 글자 · 일간의 힘 · 세 이론의 합의');
      var labels = ['年 년주 · 초년·집안', '月 월주 · 부모·직장', '日 일주 · 나·배우자', '時 시주 · 자녀·말년'];
      var pls = [me.pillars.year, me.pillars.month, me.pillars.day, me.pillars.hour];
      for (var i = 0; i < 4; i++) {
        var x = 0.5 + i * 2.28;
        s2.addShape(pptx.ShapeType.roundRect, { x: x, y: 1.45, w: 2.05, h: 1.5, fill: { color: i === 2 ? 'FFFCF4' : 'FFFFFF' }, line: { color: i === 2 ? GOLD : LINE, width: 1 }, rectRadius: 0.06 });
        s2.addText(labels[i], { x: x, y: 1.52, w: 2.05, h: 0.22, fontSize: 7.5, color: GRAY, align: 'center', fontFace: F });
        if (pls[i]) {
          s2.addText(SAJU.STEMS[pls[i].s] + SAJU.BRANCHES[pls[i].b], { x: x, y: 1.75, w: 2.05, h: 0.6, fontSize: 26, bold: true, color: NAVY, align: 'center', fontFace: F });
          s2.addText(SAJU.STEMS_KO[pls[i].s] + SAJU.BRANCHES_KO[pls[i].b], { x: x, y: 2.36, w: 2.05, h: 0.22, fontSize: 8.5, color: GRAY, align: 'center', fontFace: F });
          s2.addText((i === 2 ? '일간' : '천간 ' + SAJU.GODS[pls[i].god]) + (pls[i].bGod === null || pls[i].bGod === undefined ? '' : ' · 지지 ' + SAJU.GODS[pls[i].bGod]), { x: x, y: 2.6, w: 2.05, h: 0.2, fontSize: 7.5, color: GOLD, align: 'center', fontFace: F });
          if (pls[i].stage) s2.addText('12운성 ' + pls[i].stage, { x: x, y: 2.79, w: 2.05, h: 0.16, fontSize: 6.5, color: GRAY, align: 'center', fontFace: F });
        } else {
          s2.addText('시각 미상', { x: x, y: 1.9, w: 2.05, h: 0.4, fontSize: 13, color: 'A9A395', align: 'center', fontFace: F });
        }
      }
      var design = [
        ['일간', SAJU.STEMS[me.p.ds] + ' ' + SAJU.STEMS_KO[me.p.ds]], ['강약', (me.eokbu.strong ? '신강' : '신약') + ' ' + Math.round(me.eokbu.score * 100) + '%'],
        ['격국 · 성패', me.gyeokguk.name + ' · ' + me.seongpae.status], ['용신', SAJU.EL[me.yongsin.el] + ' ' + SAJU.EL_KO[me.yongsin.el]],
        ['기신', SAJU.EL[me.yongsin.giEl] + ' ' + SAJU.EL_KO[me.yongsin.giEl]], ['조후', SAJU.EL[me.johu.el] + ' ' + (me.johu.urgent ? '1순위' : '보조')]
      ];
      design.forEach(function (d, k) {
        var x2 = 0.5 + k * 1.52;
        s2.addShape(pptx.ShapeType.roundRect, { x: x2, y: 3.1, w: 1.4, h: 0.7, fill: { color: 'FFFFFF' }, line: { color: LINE, width: 0.6 }, rectRadius: 0.04 });
        s2.addText(d[0], { x: x2 + 0.1, y: 3.14, w: 1.2, h: 0.2, fontSize: 7, color: GRAY, fontFace: F });
        s2.addText(d[1], { x: x2 + 0.1, y: 3.34, w: 1.2, h: 0.3, fontSize: 11, bold: true, color: NAVY, fontFace: F });
      });
      var elTot = me.elements.reduce(function (a, b) { return a + b; }, 0);
      for (var e = 0; e < 5; e++) {
        var pct = Math.round(me.elements[e] / elTot * 100);
        var y0 = 4.02 + e * 0.2;
        s2.addText(SAJU.EL[e] + ' ' + SAJU.EL_KO[e], { x: 0.5, y: y0, w: 0.7, h: 0.18, fontSize: 7, color: GRAY, fontFace: F });
        s2.addShape(pptx.ShapeType.rect, { x: 1.2, y: y0 + 0.05, w: 2.4, h: 0.09, fill: { color: 'EFE9DD' } });
        s2.addShape(pptx.ShapeType.rect, { x: 1.2, y: y0 + 0.05, w: 2.4 * pct / 100, h: 0.09, fill: { color: SAJU.EL_COLOR[e].replace('#', '') } });
        s2.addText(pct + '%', { x: 3.65, y: y0, w: 0.5, h: 0.18, fontSize: 7, color: NAVY, fontFace: F });
      }
      var theories = [
        ['자평진전 · 성패', me.gyeokguk.name + ' ' + me.seongpae.status, me.gyeokguk.basis + ' · ' + me.gyeokguk.stem + ' ' + me.gyeokguk.god, trunc(me.seongpae.reason, 90)],
        ['궁통보감 · 조후', '조후용신 ' + SAJU.EL[me.johu.el] + (me.johu.urgent ? ' 1순위' : ' 보조'), me.johu.label + ' · ' + me.johu.god, trunc(me.johu.basis, 90)],
        ['억부 · 균형', '억부 용신 ' + SAJU.EL[me.eokbu.yong] + ' (보조)', (me.eokbu.strong ? '신강' : '신약') + ' · 지지 ' + Math.round(me.eokbu.score * 100) + '%',
          '통합 기준 희신 ' + SAJU.EL[me.yongsin.heuiEl] + ' · 기신 ' + SAJU.EL[me.yongsin.giEl]]
      ];
      theories.forEach(function (c, k) {
        var x3 = 4.5 + k * 1.75;
        s2.addShape(pptx.ShapeType.roundRect, { x: x3, y: 4.0, w: 1.62, h: 1.02, fill: { color: 'FFFFFF' }, line: { color: LINE, width: 0.6 }, rectRadius: 0.04 });
        s2.addText(c[0], { x: x3 + 0.1, y: 4.04, w: 1.45, h: 0.2, fontSize: 6, color: GOLD, fontFace: F });
        s2.addText(c[1], { x: x3 + 0.1, y: 4.22, w: 1.45, h: 0.26, fontSize: 9, bold: true, color: NAVY, fontFace: F });
        s2.addText(c[2], { x: x3 + 0.1, y: 4.46, w: 1.45, h: 0.18, fontSize: 6, color: GRAY, fontFace: F });
        s2.addText(c[3], { x: x3 + 0.1, y: 4.62, w: 1.45, h: 0.36, fontSize: 6, color: '2B3A55', fontFace: F });
      });

      // 3. 02 원국 대조
      var s3 = pptx.addSlide(); bg(s3);
      head(s3, '02', '동명인 생애 시간축 — 원국 대조', '같은 글자는 같게, 다른 글자는 왜 다른 삶이 되는지');
      var rows3 = [['나 / 인물', '년주 (초년·집안)', '월주 (부모·직장)', '일주 (나·배우자)', '시주 (자녀·말년)', '무엇이 다른가']];
      function gzs(o, k) {
        if (k === 0) return SAJU.STEMS[o.ys !== undefined ? o.ys : o.s] + SAJU.BRANCHES[o.yb !== undefined ? o.yb : o.b];
        if (k === 1) return SAJU.STEMS[o.ms] + SAJU.BRANCHES[o.mb];
        if (k === 2) return SAJU.STEMS[o.ds] + SAJU.BRANCHES[o.didx !== undefined ? o.didx % 12 : o.db];
        return (o.hs === null || o.hs === undefined || (o.t === null && o.t !== undefined)) ? '··' : SAJU.STEMS[o.hs] + SAJU.BRANCHES[o.hb];
      }
      rows3.push(['나 · ' + trunc(name, 8), gzs(me.p, 0), gzs(me.p, 1), gzs(me.p, 2), gzs(me.p, 3), '기준 — 내 원국']);
      people.forEach(function (p) {
        var noTime = (p.hs === null || p.hs === undefined);
        var dn = [];
        if (p.ys !== me.p.ys || p.yb !== me.p.yb) dn.push('년주');
        if (p.ms !== me.p.ms || p.mb !== me.p.mb) dn.push('월주');
        if (p.ds !== me.p.ds || (p.didx % 12) !== me.p.db) dn.push('일주');
        var note = dn.length ? dn.join('·') + '가 다름 — ' + (dn.indexOf('년주') >= 0 ? '초년·집안, ' : '') + (dn.indexOf('월주') >= 0 ? '부모·직장, ' : '') + (dn.indexOf('일주') >= 0 ? '나·배우자' : '') + '에서 갈림'
          : '년·월·일 세 기둥이 같음 — 시(時)와 집안·환경이 갈랐음';
        if (noTime) note += ' (시주 미상)';
        rows3.push([trunc(p.n, 12), gzs(p, 0), gzs(p, 1), gzs(p, 2), gzs(p, 3), trunc(note, 64)]);
      });
      tbl(s3, rows3, { y: 1.42, w: 9, colW: [1.5, 1.15, 1.15, 1.15, 1.05, 3.0], hf: 7, f: 8 });
      s3.addText('년주는 조상·초년·집안, 월주는 부모·직장, 일주는 나·배우자, 시주는 자녀·말년을 맡습니다. 같은 사주라도 집안과 태어난 시가 다르면 같은 파도가 다른 배에 부딪힙니다.',
        { x: 0.5, y: 4.62, w: 9, h: 0.4, fontSize: 7.5, color: GRAY, fontFace: F, lineSpacingMultiple: 1.3 });

      // 4. 02 연령대 시간축
      var s4 = pptx.addSlide(); bg(s4);
      head(s4, '02', '연령대별 시간축 — 같은 나이에 무엇이 왔나', '행 = 인물 · 맨 윗줄은 그 나이의 내 대운');
      var rows4 = [['나 / 인물'].concat(DECADES.map(function (d) { return d.label; }))];
      var dwCells = ['내 대운'];
      DECADES.forEach(function (d) {
        var x = myDwAt(me, d.mid);
        dwCells.push(x ? SAJU.STEMS[x.s] + SAJU.BRANCHES[x.br] + ' ' + gods2(x) + ' · ' + d.mid + '세' : '—');
      });
      rows4.push(dwCells);
      people.forEach(function (p) {
        var evs = pv(p);
        var row = [trunc(p.n, 11)];
        DECADES.forEach(function (d) {
          var cell = evs.filter(function (x) { return x.age >= d.from && x.age < d.to; });
          if (!cell.length) { row.push('—'); return; }
          cell.sort(function (a, b) { return evWeight(b) - evWeight(a) || a.age - b.age; });
          row.push(cell.slice(0, 2).map(function (x) { return x.age + '세 ' + trunc(x.label, 34); }).join('\n'));
        });
        rows4.push(row);
      });
      var footRow = ['같은 사주군 ' + st.pool.list.length + '명'];
      DECADES.forEach(function (d) {
        var n = 0, sev = 0;
        st.pool.list.forEach(function (p) { pv(p).forEach(function (x) { if (x.age >= d.from && x.age < d.to) { n++; if (x.sev) sev++; } }); });
        footRow.push(n + '건' + (sev ? ' · 위기 ' + sev : ''));
      });
      rows4.push(footRow);
      tbl(s4, rows4, { y: 1.4, w: 9, colW: [1.5, 1.5, 1.5, 1.5, 1.5, 1.5], hf: 7, f: 7 });
      s4.addText('공개 기록은 활동기(20~40대)에 몰려 있어 뒷칸이 비는 사람이 많습니다. 기록이 없다는 뜻이지, 아무 일도 없었다는 뜻은 아닙니다.',
        { x: 0.5, y: 4.66, w: 9, h: 0.3, fontSize: 7.5, color: GRAY, fontFace: F });

      // 5. 02 5대 영역 + 인물 타임라인
      var s5 = pptx.addSlide(); bg(s5);
      head(s5, '02', '5대 영역 지도 & 한 사람의 생애', '어떤 집안·직업·인연·건강·마지막을 겪었나');
      var allEv = [];
      st.pool.list.forEach(function (p) { allEv = allEv.concat(pv(p)); });
      var domTally = { root: 0, work: 0, bond: 0, body: 0, end: 0 };
      allEv.forEach(function (x) { domTally[x.dom]++; });
      var dTotal = allEv.length || 1;
      s5.addText('표본 ' + st.pool.list.length + '명 · 사건 ' + allEv.length + '건', { x: 0.5, y: 1.4, w: 4.2, h: 0.25, fontSize: 8.5, color: GRAY, fontFace: F });
      DOMAIN_ORDER.forEach(function (k, i) {
        var y0 = 1.72 + i * 0.5;
        var share = Math.round(domTally[k] / dTotal * 100);
        s5.addText(DOMAINS[k].label, { x: 0.5, y: y0, w: 1.1, h: 0.22, fontSize: 8, color: NAVY, fontFace: F });
        s5.addShape(pptx.ShapeType.rect, { x: 1.65, y: y0 + 0.05, w: 2.0, h: 0.12, fill: { color: 'EFE9DD' } });
        s5.addShape(pptx.ShapeType.rect, { x: 1.65, y: y0 + 0.05, w: 2.0 * share / 100, h: 0.12, fill: { color: GOLD } });
        s5.addText(domTally[k] + '건 · ' + share + '%', { x: 3.72, y: y0, w: 0.95, h: 0.22, fontSize: 7.5, color: GRAY, fontFace: F });
        var ex = allEv.filter(function (x) { return x.dom === k; }).sort(function (a, b) { return evWeight(b) - evWeight(a); })[0];
        s5.addText(ex ? trunc(ex.p.n + ' ' + ex.age + '세 — ' + ex.label, 46) : '기록 없음', { x: 0.5, y: y0 + 0.22, w: 4.2, h: 0.22, fontSize: 6.5, color: '8E8A80', fontFace: F });
      });
      var tp = people[0];
      if (tp) {
        s5.addText('한 사람의 생애 — ' + tp.n, { x: 5.0, y: 1.4, w: 4.5, h: 0.28, fontSize: 10, bold: true, color: NAVY, fontFace: F });
        s5.addText(tp.b.replace(/-/g, '.') + ' · ' + (FIELDS[tp.f] || '분야 미상') + ' · ' + tierLabel(tp, me, m),
          { x: 5.0, y: 1.66, w: 4.5, h: 0.22, fontSize: 7.5, color: GRAY, fontFace: F });
        pv(tp).slice(0, 7).forEach(function (x, i) {
          var y0 = 1.94 + i * 0.4;
          s5.addText(x.age + '세', { x: 5.0, y: y0, w: 0.6, h: 0.2, fontSize: 8, bold: true, color: NAVY, fontFace: F });
          s5.addText(DOMAINS[x.dom].label, { x: 5.62, y: y0, w: 0.95, h: 0.2, fontSize: 6.5, color: x.dom === 'body' ? RED : (x.dom === 'bond' ? '9A5F7D' : GRAY), fontFace: F });
          s5.addText(x.y + ' · ' + trunc(x.label, 44), { x: 6.62, y: y0, w: 2.9, h: 0.34, fontSize: 6.5, color: '2B3A55', fontFace: F });
        });
      }

      // 6-7. 03 10년 로드맵
      function roadmapSlide(sig, part) {
        var s = pptx.addSlide(); bg(s);
        head(s, '03', '앞으로 10년 대세운 로드맵 (' + part + ')', '① 내 사주 변화 · ② 같은 사주군의 실제 사건 · ③ 준비할 점');
        var rws = [['연도 · 세운', '신호', '① 내 사주', '② 그 나이 실제 기록 (기대 / 조심)', '③ 준비']];
        sig.forEach(function (s0) {
          var ev = yearEvidence(me, s0.age);
          var l2 = [];
          ev.good.slice(0, 1).forEach(function (x) { l2.push('기대 · ' + trunc(x.p.n + ' ' + x.age + '세 — ' + x.label, 40)); });
          ev.bad.slice(0, 1).forEach(function (x) { l2.push('조심 · ' + trunc(x.p.n + ' ' + x.age + '세 — ' + x.label, 40)); });
          rws.push([s0.year + ' ' + s0.gz + '\n' + s0.age + '세',
            levelIcon(s0.level) + ' ' + levelWord(s0.level),
            s0.godName + ' · ' + GOD_PLAIN[s0.godName] + (s0.reasons[0] ? '\n' + trunc(s0.reasons[0], 40) : ''),
            l2.join('\n') || '같은 나이 표본 기록 없음',
            trunc(yearPrep(me, s0), 52)]);
        });
        tbl(s, rws, { y: 1.38, w: 9, colW: [1.35, 1.15, 2.4, 2.7, 1.4], hf: 7, f: 6.8 });
      }
      roadmapSlide(state.signals.slice(0, 5), '1/2');
      roadmapSlide(state.signals.slice(5), '2/2');

      // 8. 04 지나온 길 & 처방
      var s8 = pptx.addSlide(); bg(s8);
      head(s8, '04', '지나온 길 & 오늘의 처방', '버텨온 시간을 짚고, 오늘 할 세 가지로 닫습니다');
      var pr0 = pastReview(me);
      if (pr0 && pr0.score >= 2) {
        s8.addText(pr0.d.fromYear + '–' + pr0.d.toYear + '년 (' + pr0.d.fromAge + '–' + pr0.d.toAge + '세) · ' +
          SAJU.STEMS[pr0.d.s] + SAJU.BRANCHES[pr0.d.br] + ' ' + gods2(pr0.d) + ' 대운',
          { x: 0.5, y: 1.42, w: 9, h: 0.3, fontSize: 12, bold: true, color: NAVY, fontFace: F });
        s8.addText('그 시기를 버텨내신 것이 지금의 단단함입니다. 그때의 결정들은 기록에 남지 않아도 다음 대운에서 판을 키우는 힘으로 남아 있습니다.',
          { x: 0.5, y: 1.75, w: 9, h: 0.5, fontSize: 9, color: GRAY, fontFace: F, lineSpacingMultiple: 1.25 });
      }
      var rxp = RX[me.yongsin.el];
      s8.addText('용신 ' + SAJU.EL[me.yongsin.el] + ' 기운을 살리는 세 가지', { x: 0.5, y: 2.32, w: 9, h: 0.3, fontSize: 11, bold: true, color: GOLD, fontFace: F });
      ['색과 방향 — ' + rxp.color + '을 곁들이고 ' + rxp.dir + '을 등지게',
        '매일의 루틴 — ' + rxp.habit,
        '사람을 대하는 태도 — ' + rxp.rel].forEach(function (t, i) {
        s8.addText((i + 1) + '. ' + t, { x: 0.5, y: 2.68 + i * 0.4, w: 9, h: 0.34, fontSize: 9.5, color: '2B3A55', fontFace: F });
      });
      s8.addText('피하면 좋은 것 — ' + rxp.avoid + ' · 기신 ' + SAJU.EL[me.yongsin.giEl] + ' 기운에는 한 박자 늦게 반응하기',
        { x: 0.5, y: 3.96, w: 9, h: 0.3, fontSize: 8.5, color: '8E5B45', fontFace: F });
      s8.addText('운은 크게 오지 않습니다. 작게, 자주, 오래 — 그게 이 사주가 이기는 방법입니다.',
        { x: 0.5, y: 4.36, w: 9, h: 0.3, fontSize: 10, italic: true, color: NAVY, fontFace: F });

      // 9. 마무리
      var s9 = pptx.addSlide(); bg(s9, NAVY);
      s9.addText('同命錄', { x: 0.7, y: 1.1, w: 8.6, h: 0.6, fontSize: 28, bold: true, color: 'FAF7F2', fontFace: F });
      s9.addText(name + '님의 리포트', { x: 0.7, y: 1.72, w: 8.6, h: 0.4, fontSize: 13, color: 'D9C49B', fontFace: F });
      s9.addText('본 리포트는 고전 명리학 규칙(자평진전·궁통보감·억부)과 공개된 실존 인물 데이터(Wikidata·위키백과)를 대조한 참고용 콘텐츠입니다.\n' +
        '표본은 성별·일주·월지가 같은 실존 인물이며, 사건은 공개 기록에 남은 날짜 확인분만 사용했습니다.\n' +
        '통계는 같은 사주·같은 나이 무렵 관찰된 사건 분포이며, 개인의 미래를 예측하거나 단정하지 않습니다.\n' +
        '의료·투자·법률 등 중요한 판단의 근거로 사용할 수 없습니다.\n\n' +
        '데이터 출처: Wikidata (CC0) · 한국어 위키백과 · Open Gauquelin Database · 절입시각: 한국천문연구원 달력자료 대조',
        { x: 0.7, y: 2.4, w: 8.4, h: 2.0, fontSize: 9.5, color: 'E8E2D6', fontFace: F, lineSpacingMultiple: 1.35 });

      var fname = '동명록_' + (me.input.name || '리포트') + '_' + me.input.y + p2(me.input.m) + p2(me.input.d) + '.pptx';
      pptx.writeFile({ fileName: fname }).then(function () {
        status.textContent = 'PPTX 파일이 생성되었습니다 · ' + fname;
      }).catch(function (e) {
        status.className = 'build-status err';
        status.textContent = 'PPTX 생성 실패: ' + e.message;
      });
    } catch (err) {
      var el = $('#buildStatus');
      if (el) { el.className = 'build-status err'; el.textContent = 'PPTX 생성 실패: ' + err.message; }
    }
  }

  // ── 부트 ───────────────────────────────────
  function boot() { initForm(); loadTotals(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  window.DONG_DEBUG = {
    run: run, doMatch: doMatch, buildStats: buildStats, render: render,
    seunSignals: seunSignals, buildSummary: buildSummary,
    pool: function () { return ALL; }, wd: function () { return WD; }, og: function () { return OG; },
    match: function () { return state.match; }, fine: function () { return FINE; },
    shard: function () { return SHARD; }, totals: function () { return TOTALS; },
    analyze: function (i) { return SAJU.analyze(i); }, me: function () { return state.me; },
    palaces: palaceHits,
    pv: pv, topPeople: topPeople, dom: domainOf, st: function () { return state.stats; },
    summary: function () { return state.summary; },
    fineBlock: function () { return fineBlockInner(state.me, state.stats); },
    fineSetWide: function (v) { fineMode.wide = !!v; return fineBlockInner(state.me, state.stats); },
    rosterMode: function () { return rosterState.mode; },
    rosterTitle: function () { return matchScope(rosterState.mode).title; },
    matchN: function () { var m = state.match; return { t8: m.t8.length, samju: m.samju.length, core: m.core.length, ref: m.ref.length }; },
    rosterSet: function (k) {
      if (!setRosterMode(k)) return null;
      return { mode: rosterState.mode, title: matchScope(k).title, counts: rosterCountsHtml(state.match), note: rosterNoteHtml(state.match, state.stats), list: rosterListHtml(state.me, state.match) };
    }
  };
})();
