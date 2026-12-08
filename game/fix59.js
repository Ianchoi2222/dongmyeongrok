/* =====================================================================
   동명록 인생극장 · v5.9
   1) 화풍 통일: 2D 웹툰풍 원화(base art_000~031)를 장면 풀에서 빼고,
      같은 뜻의 실사·시네마틱 원화로 그 자리를 채운다.
   2) 장면 잠금: 한 해(한 사건)에는 그림이 하나만 보이게 잠근다.
      모달에서 본 그림이 그 해의 화면·기록·회고의 기준이 된다.
   3) 그림 설명(원화 라벨)이 인물의 직업처럼 캡션에 붙던 문제를 없앤다.
   ===================================================================== */
(function () {
  'use strict';
  if (typeof ART30 === 'undefined' || typeof resolve49 !== 'function') return;

  /* ---------- 1. 웹툰풍 원화 → 실사 원화 대체 ---------- */
  /* base/art_000~031 은 2D 웹툰 선화라서 실사·시네마틱 주류 화풍과 섞이면 눈에 띈다.
     각 컷의 뜻(장면 태그·성별·나이)에 맞는 실사 원화 경로로 같은 번호를 채운다.
     (경로를 직접 적는다. 앞선 레이어가 번호를 다시 매겨도 흔들리지 않게.) */
  var PATH59 = {
    0: './assets/art/batch13/DM_0768.webp',   /* 초등학교 교실(남) → 등굣길의 아이들 */
    1: './assets/art/batch13/DM_0771.webp',   /* 남학생 학창 시절 → 교복 입은 남학생의 교실 */
    2: './assets/art/batch01/art_5041.webp',  /* 책상에서 생각하는 성인(남) → 도시 사무실에서 통화하는 남성 */
    3: './assets/art/batch01/art_5042.webp',  /* 중년의 업무 공간(남) → 동료들과 건배하는 남성 */
    4: './assets/art/batch13/DM_0732.webp',   /* 여학생의 교실 → 골목의 아이들 */
    5: './assets/art/batch04/art_8017.webp',  /* 책상에 앉은 여성 → 여성 사무직 */
    6: './assets/art/batch04/art_8021.webp',  /* 책상에서 생각하는 성인(여) → 유리창 너머를 바라보는 직장 여성 */
    7: './assets/art/batch03/art_7010.webp',  /* 중년의 업무 공간(여) → 현대 사무실 컴퓨터 앞 중년 여성 */
    8: './assets/art/base/art_038.webp',      /* 장부와 손실을 살피는 날(남) → 경제 위기의 장부 */
    9: './assets/art/base/art_039.webp',      /* 장부와 손실을 살피는 날(여) → 경제 위기의 장부 */
    10: './assets/art/batch06/DM_0426.webp',  /* 카페에서 마주 앉은 젊은 연인 */
    11: './assets/art/batch02/art_6007.webp', /* 카페에서 서로를 보는 연인 → 꽃나무 아래 대화하는 젊은 연인 */
    12: './assets/art/batch02/art_6056.webp', /* 업무 협상 장면(남) → 계약 서류를 맞바꾸는 두 남성 */
    13: './assets/art/batch13/DM_0691.webp',  /* 업무 협상 장면(여) → 여성 경영직 성취 */
    14: './assets/art/batch01/art_5053.webp', /* 손주 둘과 꽃밭에 앉은 할아버지 → 손주 둘과 웃는 할아버지 */
    15: './assets/art/base/art_077.webp',     /* 앞치마를 두른 어머니와 두 아이 → 어머니와 아들의 공부 */
    16: './assets/art/base/art_054.webp',     /* 환자를 살피는 젊은 의사 → 의료 현장의 의사 */
    17: './assets/art/base/art_053.webp',     /* 기술 작업 현장(남) → 공장 기술 현장 */
    18: './assets/art/batch12/DM_0629.webp',  /* 사업 협상(남) → 사업 성장 */
    19: './assets/art/batch04/art_8107.webp', /* 창작·공연 현장(남) → 중년 남성 그림 취미 */
    20: './assets/art/batch02/art_6052.webp', /* 의료 현장의 의사(여) → 병원에서 근무하는 젊은 여성 의료인 */
    21: './assets/art/batch03/art_7007.webp', /* 기술 작업 현장(여) → 건설 현장에서 도면을 검토하는 젊은 여성 기술자 */
    22: './assets/art/batch04/art_8067.webp', /* 사업 협상(여) → 회의를 이끄는 여성 */
    23: './assets/art/batch02/art_6055.webp', /* 창작·공연 현장(여) → 무대에서 노래하는 여성 가수 */
    24: './assets/art/base/art_090.webp',     /* 교제 중 대화(남) → 새로운 인연과 대화 */
    25: './assets/art/batch02/art_6039.webp', /* 청혼을 생각하는 두 사람(남) → 꽃다발을 건네는 연인 */
    26: './assets/art/batch02/art_6012.webp', /* 결혼식(남) → 꽃 장식 앞의 젊은 신랑 신부 */
    27: './assets/art/batch04/art_8007.webp', /* 서로의 의견을 이야기하는 두 사람(남) → 부부의 말다툼 */
    28: './assets/art/base/art_091.webp',     /* 교제 중 대화(여) → 야외에서 웃는 부부 */
    29: './assets/art/batch04/art_8072.webp', /* 청혼을 생각하는 두 사람(여) → 남성 청혼 */
    30: './assets/art/batch02/art_6041.webp', /* 결혼식(여) → 신랑 신부의 혼례 */
    31: './assets/art/batch04/art_8007.webp'  /* 서로의 의견을 이야기하는 두 사람(여) → 부부의 말다툼 */
  };
  var BLOCK59 = {}, swapped = 0, n59;
  for (n59 in PATH59) {
    BLOCK59[n59] = 1;
    ART30[+n59] = PATH59[n59];
    if (typeof imgs30 !== 'undefined' && imgs30) {
      var im = new Image();
      im.src = PATH59[n59];
      imgs30[+n59] = im;
    }
    swapped++;
  }
  /* 앞선 레이어가 같은 그림을 다른 번호로 복사해 둔 경우도 있어, 웹툰 파일을 가리키는
     번호가 남아 있으면 같은 뜻의 실사 원화로 한 번 더 바꾼다. */
  var WEBTOON59 = /\/base\/art_0(?:0[0-9]|[12][0-9]|3[01])\.webp$/;
  for (var ai59 = 0; ai59 < ART30.length; ai59++) {
    if (!ART30[ai59] || !WEBTOON59.test(ART30[ai59])) continue;
    var old59 = String(ART30[ai59]).match(/art_0(\d\d)\.webp$/);
    var map59 = null;
    if (ai59 >= 32 && ai59 <= 111) {
      /* 32~111번 자리는 원래 실사 base 원화가 있던 자리다. 웹툰 그림이 복사돼 있으면 제자리 그림으로 되돌린다. */
      map59 = './assets/art/base/art_' + ('00' + ai59).slice(-3) + '.webp';
    } else if (old59) {
      map59 = PATH59[+old59[1]];
    }
    ART30[ai59] = map59 || PATH59[0];
    if (typeof imgs30 !== 'undefined' && imgs30) {
      var im2 = new Image();
      im2.src = ART30[ai59];
      imgs30[ai59] = im2;
    }
  }
  window.__blocked59 = BLOCK59;
  window.__swapped59 = swapped;

  /* ---------- 1-b. 인연 카드의 웹툰풍 얼굴 → 실사 인물 사진 ---------- */
  var P59 = {
    m: ['./assets/art/base/portrait42_m13.webp', './assets/art/base/portrait42_m19.webp', './assets/art/base/portrait42_m6.webp'],
    f: ['./assets/art/base/portrait42_f13.webp', './assets/art/base/portrait42_f19.webp', './assets/art/base/portrait42_f6.webp']
  };
  var PIDX59 = { m: [], f: [] };
  ['m', 'f'].forEach(function (s) {
    P59[s].forEach(function (src) {
      var k = -1;
      for (var i = 0; i < ART30.length; i++) if (ART30[i] === src) { k = i; break; }
      if (k < 0) { ART30.push(src); if (typeof imgs30 !== 'undefined') imgs30.push(new Image()); k = ART30.length - 1; }
      PIDX59[s].push(k);
    });
  });
  if (typeof portrait41 === 'function') {
    var basePortrait59 = portrait41;
    portrait41 = function (p) {
      var out = basePortrait59.apply(this, arguments);
      if (BLOCK59[out] != null) {
        var sex = (p && p.sex === 'f') ? 'f' : 'm';
        var age = (p && p.age) || 30;
        var list = PIDX59[sex];
        var i = age >= 45 ? 0 : age <= 32 ? 2 : 1;
        return list[i] != null ? list[i] : out;
      }
      return out;
    };
  }

  /* ---------- 2. 캡션에서 원화 라벨 떼기 ---------- */
  /* cap53 은 '사건 · 연도 · 등장인물 · <원화 라벨>' 순서로 만든다.
     마지막 원화 라벨('건물 청소' 등)이 인물의 직업처럼 읽혀 사건과 어긋났다. */
  function stripLabel59(text, ctx) {
    if (!text || !ctx) return text;
    var lab = ctx.artDescription;
    if (!lab) return text;
    var suf = ' · ' + lab;
    var t = String(text);
    return t.slice(-suf.length) === suf ? t.slice(0, -suf.length) : t;
  }

  /* ---------- 3. 한 해 한 그림 잠금 ---------- */
  var shown59 = function (x, e) {
    var sh = x && x._shown51;
    if (!sh || !e || sh.age !== x.age || sh.event !== e.id) return null;
    if (!Number.isInteger(sh.art) || !ART30[sh.art]) return null;
    return sh;
  };

  var baseResolve59 = resolve49;
  resolve49 = function (x, e, tag, target, outcome) {
    var sh = outcome ? shown59(x, e) : null;
    if (sh) {
      /* 선택 결과 화면도 모달에서 본 그 그림을 그대로 이어 쓴다. */
      return { art: sh.art, text: sh.text, tag: (sh.tag || tag), plate: false, kind49: 'painting', context: sh.context || {} };
    }
    var v = baseResolve59.apply(this, arguments);
    if (v && v.context) v.text = stripLabel59(v.text, v.context);
    return v;
  };

  if (typeof setArt30 === 'function') {
    var baseSetArt59 = setArt30;
    setArt30 = function (el, index) {
      try {
        var x = (typeof g !== 'undefined') ? g : null;
        if (x && (el === mainArt30 || el === eventArt30)) {
          var key = String(x.age);
          var lock = x._lock59 || (x._lock59 = {});
          var e = null;
          try { e = (typeof eventFor === 'function') ? eventFor(x) : null; } catch (e0) { e = null; }
          var sh = shown59(x, e);
          if (el === eventArt30) {
            /* 모달에 띄운 그림이 그 해의 기준이다. */
            if (index != null) lock[key] = index;
          } else if (sh) {
            index = sh.art; lock[key] = sh.art;
          } else if (lock[key] != null) {
            index = lock[key];
          } else {
            /* 그 해의 첫 화면부터 모달과 같은 그림이 뜨도록 미리 정해 둔다. */
            var pre = null;
            try { if (typeof art46 === 'function' && e) pre = art46(x, e); } catch (e2) { pre = null; }
            if (pre && Number.isInteger(pre.art) && ART30[pre.art]) { index = pre.art; lock[key] = pre.art; }
            else if (index != null) { lock[key] = index; }
          }
        }
      } catch (err) {}
      return baseSetArt59(el, index);
    };
  }
})();
