/* 동명록 v5.6 · 사건 세분류 규칙
 * 사건 원문 텍스트 한 줄을 읽어 세분류 코드(0~23)를 돌려준다.
 * 원문은 건드리지 않고, 샤드 사건 배열 끝(5번째 칸)에 코드만 덧붙인다.
 * 코드 순서는 화면 노출 순서(대분류 묶음)와 같다.
 */
(function (global) {
  'use strict';

  var LIST = [
    // 재물
    { c: 0, label: '대형 수입', g: '재물', hint: '매각·상장·유산·계약금' },
    { c: 1, label: '빚·담보', g: '재물', hint: '대출·보증·압류·체납' },
    { c: 2, label: '투자 손실', g: '재물', hint: '주식·부동산·사업 투자 손실' },
    { c: 3, label: '파산·도산', g: '재물', hint: '파산·부도·법정관리' },
    // 관계
    { c: 4, label: '결혼', g: '관계', hint: '혼인·재혼' },
    { c: 5, label: '이혼', g: '관계', hint: '이혼·별거' },
    { c: 6, label: '이별', g: '관계', hint: '약혼 파기·교제 종료' },
    { c: 7, label: '배우자 사별', g: '관계', hint: '배우자와 사별' },
    { c: 8, label: '부모 상(부음)', g: '관계', hint: '부친·모친 별세' },
    // 가족
    { c: 9, label: '출산', g: '가족', hint: '자녀 출산·입양' },
    { c: 10, label: '자녀 문제', g: '가족', hint: '자녀 질병·사고·분쟁' },
    // 커리어
    { c: 11, label: '승진·성공', g: '커리어', hint: '취임·당선·수상·데뷔·입단' },
    { c: 12, label: '해고·퇴직', g: '커리어', hint: '해임·면직·사퇴·은퇴' },
    { c: 13, label: '창업', g: '커리어', hint: '창업·설립·개업' },
    { c: 14, label: '폐업·휴업', g: '커리어', hint: '폐업·휴업·영업정지' },
    // 신체
    { c: 15, label: '중대 질환', g: '신체', hint: '진단·수술·입원' },
    { c: 16, label: '사고·재해', g: '신체', hint: '교통사고·부상·재난' },
    { c: 17, label: '회복', g: '신체', hint: '완치·복귀·재기' },
    // 이동
    { c: 18, label: '이사', g: '이동', hint: '이주·전출·거처 이동' },
    { c: 19, label: '이민·해외진출', g: '이동', hint: '이민·망명·해외 정착' },
    // 법
    { c: 20, label: '소송·분쟁·처벌', g: '법', hint: '고소·소송·구속·유죄' },
    // 배움
    { c: 21, label: '학업·자격', g: '배움', hint: '입학·졸업·학위·자격' },
    // 말년
    { c: 22, label: '별세', g: '말년', hint: '본인 사망·서거' },
    // 그 밖
    { c: 23, label: '기타', g: '기타', hint: '분류 기준에 들지 않는 기록' }
  ];

  var N = LIST.length;
  var GROUPS = ['재물', '관계', '가족', '커리어', '신체', '이동', '법', '배움', '말년', '기타'];

  // 위기·변동으로 읽는 세분류 (원본 위기 플래그와 별개로 화면 강조에 쓴다)
  var CRISIS = { 1: 1, 2: 1, 3: 1, 5: 1, 7: 1, 8: 1, 10: 1, 12: 1, 14: 1, 15: 1, 16: 1, 20: 1, 22: 1 };

  var DEATH = /사망|별세|서거|작고|타계|순국|전사|피살|암살|숨을 거두|숨졌|죽었|죽음|\bdied\b|\bdeath\b|\bdead\b|\bkilled\b|murdered|assassinated|executed|beheaded/i;

  // 작품·목록 잡음 — 사건이 아니라 작품명·분류 목록인 줄
  var WORK_VERB = /(데뷔|출연|개봉|방영|발매|출간|수상|입단|취임|당선|우승|제작|연출|집필|감독|주연|캐스팅|공연|무대|앨범|음반)/;
  function isNoise(s) {
    if (/^분류:/.test(s)) return true;
    if (/…/.test(s)) return true;
    if (/\.\.\.\s*$/.test(s)) return true;
    if (/^(목차|각주|외부 링크|같이 보기|참고 문헌|둘러보기)/.test(s)) return true;
    if (/^《[^》]*》\s*(\([^)]*\))?\s*$/.test(s)) return true;
    if (/《/.test(s) && !WORK_VERB.test(s)) return true;
    if (/《/.test(s) && /(드라마|연속극|단막극|드라마스페셜|수목드라마|주말극장|일일드라마|아침드라마|웹드라마|예능|시트콤|뮤지컬|연극|영화|프로그램|라디오|특집극|교양)/.test(s) &&
      !/(데뷔|출연|개봉|방영|발매|출간|수상|입단|취임|당선|우승)/.test(s)) return true;
    return false;
  }

  function classify(txt) {
    var s = String(txt == null ? '' : txt).replace(/\s+/g, ' ').trim();
    if (!s) return 23;
    if (isNoise(s)) return 23;

    // ── ① 가족의 죽음 (본인 사망보다 먼저)
    if (/(부친|모친|아버지|어머니|부모님|아버님|어머님|장인|장모|시부|시모|양부|양모)[^,。]{0,14}(사망|별세|서거|작고|타계|돌아가|세상을 떠|상을 당|喪)/.test(s) ||
        /(부친상|모친상|조부상|조모상|부모상|아버지상|어머니상)/.test(s) ||
        /\b(father|mother|parents?)\b[^.]{0,24}(died|death|passed away)/i.test(s)) return 8;

    if (/(배우자|부인|아내|남편|와이프)[^,。]{0,12}(사망|별세|서거|작고|타계|돌아가|세상을 떠)/.test(s) ||
        /(사별|상배|홀아비|widowed)/.test(s) ||
        /\b(wife|husband|spouse)\b[^.]{0,24}(died|death|passed away)/i.test(s)) return 7;

    if (/(아들|딸|자녀|장남|차남|삼남|장녀|차녀|세자|왕세자|양자)[^,。]{0,14}(사망|별세|요절|병사|숨|죽|시신|실종|투옥|마약|중병|사고|소송|이혼|갈등|문제)/.test(s) ||
        /\b(child|son|daughter)\b[^.]{0,24}(died|death|illness|accident|arrest|trial)/i.test(s)) return 10;

    // ── ② 본인 사망
    if (DEATH.test(s)) return 22;

    // ── ③ 수상·성취 (상 이름에 섞인 질환·학위·사고 표현을 먼저 걷어낸다)
    if (/(수상|상을 받|훈장|표창|메달|우승|준우승|입상|1위|2위|3위|펠로십|당선|award|prize|winner|medal|fellowship|honou?r)/i.test(s) ||
        /(대상|상)\s*$/.test(s)) return 11;

    // ── ④ 직위·활동 (직책 취임, 대회 출전, 계약·이적)
    if (/(취임|선출|임명|승진|데뷔|입단|합류|이적|입사|취직|계약|출전|참가|개최|출간|개봉|발매|appointed|elected|named|signed|joined|transferred|promoted)/i.test(s)) return 11;
    if (/(위원장|회장|사장|대표이사|총장|장관|차관|시장|지사|감독|교수|의원|주교|추기경|주지사|총리|대통령|서기관|비서관|원장|소장|부장|팀장|대표|판사|연구관)\s*$/.test(s)) return 11;

    // ── ⑤ 법: 소송·분쟁·처벌 (판사·재판관 같은 직업 서술은 제외)
    if (!/(판사|재판관|재판장|검사|변호사|법무관)(로서|로|직| 임명| 취임| 재직| 근무)/.test(s) &&
        (/(소송|고소(했|를|하|당|죄|로)|고발|재판|판결|선고|유죄|무죄|기소|구속|체포|수감|복역|징역|금고형|벌금|과태료|가압류|가처분|소추|탄핵|집행유예|검찰|입건|변호인|법정|수배|추방|자격정지|면허취소|사형)/.test(s) ||
        /\b(lawsuit|sued|prosecuted|convicted|acquitted|indicted|arrested|imprisoned|sentenced|fined|impeached|extradited|deported|indictment)\b/i.test(s))) return 20;

    // ── ⑥ 커리어의 시작·종결
    if (/(창업|설립|개업|창립|공동 ?창업|\bfounded\b|\bco-found|\bestablished\b|\bstartup\b)/i.test(s)) return 13;
    if (/(폐업|휴업|영업정지|영업 중단|사업 정리|사업을 접|shut down|ceased operations)/i.test(s)) return 14;
    if (/(해고(?!등학교)|해임|면직|파직|사퇴|사직서|([^이]|^)사직(했|하|을)|은퇴|퇴사|퇴직|방출|임기 중 사임|resigned|retired|dismissed|fired|stepped down)/i.test(s)) {
      if (/은퇴한[^.]{0,18}(선수|감독|정치인|배우|가수|공무원|기자)이다/.test(s)) return 23;   // 인물 소개문
      return 12;
    }

    // ── ⑦ 재물
    if (/(파산(?!\s*(수석|부|판사|법원|재판|전담|업))|도산(?!대로)|부도(?!덕|의)|법정관리|워크아웃|채권단|회생절차|\bbankrupt|insolven|\breceivership|liquidation)/i.test(s)) return 3;
    if (/(대출(을|받|했|금|이)|보증(을|서|으|금|인)|압류|체납|채무(가|를|자|로)|부채(가|를|로|액)|빚(을|이|더미)|융자|모기지|연체|저당|담보(대출|로|를|설정)|\bloan\b|mortgage|\bdebt\b|foreclos|creditor)/i.test(s)) return 1;
    if (/(투자 ?손실|투자 ?실패|손실(을|이|액|에)|주가 (폭락|하락)|폭락|주식(?!회사)(투자|을|으로)|펀드(투자|손실)|investment loss|stock market crash|financial loss)/i.test(s)) return 2;
    if (/(매각|매도|상장(했|되|한|을|된)|인수(했|하|하여|한 )|유산(을|상속|재산)|상속(을|재산|받)|상금|계약금|로열티|특허료|판권|억 원|조 원|\bbillion\b|\bmillion\b|acquisition|acquired|merger|merged|went public|initial public offering|royalt|inherit|prize money)/i.test(s)) return 0;

    // ── ⑧ 신체
    if (/(진단|입원|수술|발병|투병|질환|질병|장애|우울증|중독|요양|후유증|합병증|코로나|감염|암(으로|진단|선고|투병)|\bdiagnos|hospitaliz|\bsurgery\b|\bcancer\b|\billness\b|\bdisease\b|disorder|stroke|heart attack|infection)/i.test(s)) return 15;
    if (/(사고(로|가|를| 발생|사)|부상(을 당|으로|자|한)|부상을 입|재해(로|가)|화재(로|가| 발생)|지진(으로|이| 발생)|홍수(로|가)|태풍(으로|이)|폭발(로|이| 사고)|충돌(로|이| 사고)|추락(로|해| 사고)|([^수]|^)익사|중상(을|했)|([^사]|^)절단|음주운전|\baccident\b|injur|disaster|earthquake|\bflood\b|explosion|\bcrash\b|\bwound)/i.test(s)) return 16;
    if (/(회복(했|하|중|기|을)|완치|복귀(했|하|를|한)|재기|퇴원|극복|recovered|returned to|comeback)/i.test(s)) return 17;

    // ── ⑨ 이동
    if (/(이민(을|으로|을 갔|하|했)|이민\s*$|망명|귀화|영주권|해외 ?이주|국적 취득|emigrat|\bexile\b|naturaliz|immigrat|\brefugee)/i.test(s)) return 19;
    if (/(이사(했|를 갔|가서|함|를 와)|이주(했|하|를)|전출|거주지|집을 옮|전근|moved to|relocat|resettl)/i.test(s)) return 18;

    // ── ⑩ 관계
    if (/(이혼|별거|divorce)/i.test(s)) return 5;
    if (/(이별(했|하|을)|약혼 ?파기|파혼|교제 ?종료|broke up|breakup)/.test(s) ||
        (/(열애|연인|교제|애인)/.test(s) && /(결별|이별|파혼)/.test(s))) return 6;
    if (/(결혼|혼인|혼례|재혼|결혼식|married|wedding|marriage)/i.test(s)) return 4;

    // ── ⑪ 가족
    if (/(출산|득남|득녀|입양|아이를 낳|아들을 낳|딸을 낳|born to|gave birth)/.test(s) ||
        /(자녀|아들|딸|장남|장녀)[^,。]{0,8}출생/.test(s)) return 9;

    // ── ⑫ 학업·자격
    if (/(입학|졸업|학위|박사|석사|학사|수료|자격증|면허|합격|admitted|graduat|doctorate|diploma|enrolled|alumn)/i.test(s)) return 21;

    return 23;
  }

  var FINE = {
    LIST: LIST, N: N, GROUPS: GROUPS, CRISIS: CRISIS,
    label: function (c) { return (LIST[c] || LIST[23]).label; },
    group: function (c) { return (LIST[c] || LIST[23]).g; },
    hint: function (c) { return (LIST[c] || LIST[23]).hint; },
    isCrisis: function (c) { return !!CRISIS[c]; },
    classify: classify
  };

  global.FINE = FINE;
  if (typeof module !== 'undefined' && module.exports) module.exports = FINE;
})(typeof window !== 'undefined' ? window : this);
