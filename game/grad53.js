/* =====================================================================
   대학원·연구 분기 (v5.1에서 가져온 서사) · v5.3
   - 졸업 후 석사·박사 진학, 연구·장학금·논문 심사, 임용 도전까지 이어지는 선택.
   - 기존 사건 중재자(eventFor) 뒤에 붙어, 다른 사건을 덮지 않는다.
   ===================================================================== */
(function () {
  'use strict';
  if (typeof eventFor !== 'function' || typeof event30 !== 'function' || typeof enabled30 !== 'function') return;

  function grad53(x) { return x.grad53 ??= { version: 1, degree: 0, status: 'none', attempts: 0, history: [], credits: 0, research: 0, delay: 0, paid: 0, scholarship: 0 }; }
  function gradRecord53(x, s, status) { s.history.push({ age: x.age, year: v17year(x), status, program: s.program || null }); s.lastAge = x.age; }
  function gradChance53(x, s, base, key) { return roll20(x, 'grad53:' + key + ':' + s.attempts, clamp(base + (s.research || 0) * .006 + (s.credits || 0) * .012 - (s.delay || 0) * .025, .15, .85)); }
  function gradBegin53(x, program, mode) {
    let s = grad53(x), a = x.age;
    s.attempts++; s.program = program; s.mode = mode;
    s.previous = x.job === 'college' ? 'unemployed' : x.job;
    s.credits = 0; s.research = 0; s.delay = 0; s.scholarship = 0; s.paid = 0; s.start = a;
    s.field = rand(x.cfg.seed, 'grad53:field') < .55 ? 'science' : 'humanities';
    let fee = cost30(x, 120); cashflow(-fee); s.paid += fee;
    let ok = gradChance53(x, s, program === 'phd' ? .56 : .64, 'admission');
    if (ok) {
      s.status = 'enrolled'; s.due = a + 1;
      if (mode === 'full') x.job = 'college'; else if (x.job === 'college') x.job = 'worker';
      gradRecord53(x, s, 'admitted'); adjust({ skill: 3, happy: 3 });
      return '합격 통지서를 다시 읽었다. 이제 ' + (program === 'phd' ? '박사' : '석사') + ' 과정이다. ' + (mode === 'full' ? '수입을 줄이고 연구에 몰두한다.' : '일과 학업을 함께 꾸려야 한다.');
    }
    s.status = 'rejected'; s.due = a + 3; if (x.job === 'college') x.job = 'unemployed';
    adjust({ happy: -4 }); gradRecord53(x, s, 'rejected');
    return '이번에는 내 이름이 없었다. 지원 비용은 돌아오지 않는다. 다른 길도, 재지원도 남아 있다.';
  }
  function gradExit53(x, s, status) {
    s.status = status; s.due = x.age + 3;
    if (x.job === 'college') x.job = s.previous && s.previous !== 'college' ? s.previous : 'unemployed';
    gradRecord53(x, s, status);
  }
  function gradRule53(x, e) {
    if (!x || x.resolved || x.cfg.grad53 === false || !enabled30(x)) return e;
    if (!e || !e.id) return e;
    let a = x.age, y = v17year(x), s = grad53(x), id = e.id;
    if (id === 'graduate' && y >= 1950 && a >= 22 && s.attempts === 0) {
      return Object.assign({}, e, { opts: e.opts.concat([
        o('석사과정에 지원한다', '전일제 · 소득 감소 · 입학 심사', () => gradBegin53(x, 'master', 'full')),
        o('취업과 야간대학원을 병행한다', '직장 병행 · 학비 · 체력 부담', () => gradBegin53(x, 'master', 'part'))
      ]) });
    }
    if (a < 23 || a > 63 || y < 1950 || mandatory40.has(id) || recovery40.has(id) || e.risk34 || e.cTask ||
      /^r44Fork|^r43|^r41(?:Intro|ChildPlan|Role|Notice)|^r33(?:Date|Proposal|Conflict)|^r48/.test(id)) return e;
    let make = (key, title, story, opts, tag = 'desk') => {
      let ev = event30(x, 'g53_' + key, title, story, 'school', opts, '학업과 생활 여건 · 대세운을 반영하는 게임 규칙', []);
      ev.tag48 = tag; ev.gradEvent53 = true; return ev;
    };
    if (s.status === 'enrolled' && a >= s.due) {
      let years = a - s.start, need = s.program === 'phd' ? 4 : 2;
      if (s.credits >= need && years >= need) {
        return make('defense', '논문 심사, 마지막 질문', '심사위원이 원고를 덮었다. “이 연구에서 당신이 새롭게 밝힌 것은 무엇입니까?”', [
          o('심사를 받는다', '연구성과와 대세운 · 통과 또는 수정', () => {
            let ok = gradChance53(x, s, .55, 'defense');
            if (ok) {
              s.degree = s.program === 'phd' ? 3 : 2; x.edu = Math.max(x.edu, s.degree);
              s.status = 'graduated'; s.due = a + 1; adjust({ skill: 9, rep: 8, happy: 8 });
              if (x.job === 'college') x.job = 'unemployed'; gradRecord53(x, s, 'degree');
              return '통과입니다. 마침내 ' + (s.degree === 3 ? '박사' : '석사') + ' 학위를 받았다.';
            }
            s.delay++; s.due = a + 1; adjust({ health: -4, happy: -5 }); gradRecord53(x, s, 'revision');
            return '수정 후 재심사. 오늘 졸업할 수는 없었다.';
          }),
          o('연구를 한 해 더 다듬는다', '졸업 지연 · 연구성과 향상', () => { s.research += 9; s.delay++; s.due = a + 1; adjust({ skill: 3, health: -2 }); gradRecord53(x, s, 'revision'); return '원고를 다시 펼쳤다. 한 해 더 연구에 쓰기로 했다.'; }),
          o('학위 없이 과정을 마친다', '수료 또는 중단 · 취업 재개', () => { gradExit53(x, s, 'withdrawn'); return '학위를 받지 못했지만 배운 것은 남았다. 이제 일터를 찾아간다.'; })
        ]);
      }
      return make('research', s.program === 'phd' ? '박사 연구의 고비' : '석사 연구실의 하루',
        s.field === 'science' ? '실험 결과가 예상과 달랐다. 지도교수는 다음 연구 계획을 기다린다.' : '자료를 다시 읽어도 결론이 쉽게 나오지 않는다. 지도교수는 다음 연구 계획을 기다린다.', [
          o('연구에 집중하고 결과를 정리한다', '학점 1 · 연구성과 변동 · 체력 소모', () => { s.credits++; let ok = gradChance53(x, s, .58, 'research'); s.research += ok ? 12 : 3; s.due = a + 1; adjust({ skill: ok ? 7 : 3, health: -4, happy: ok ? 3 : -3 }); gradRecord53(x, s, ok ? 'research_success' : 'research_setback'); return ok ? '자료에서 새로운 실마리를 발견했다.' : '예상과 달랐다. 실패한 기록까지 정리했다.'; }),
          o('장학금과 연구비에 지원한다', '학점 1 · 장학금 심사', () => { s.credits++; let ok = gradChance53(x, s, .42, 'funding'); s.research += 4; s.scholarship = ok ? 2 : 0; s.due = a + 1; adjust({ skill: 3, happy: ok ? 5 : -2 }); gradRecord53(x, s, ok ? 'funded' : 'funding_rejected'); return ok ? '연구비 지원이 확정됐다. 다음 두 해 학비 부담이 줄었다.' : '지원이 탈락했다. 생활비를 다시 계산해야 한다.'; }),
          o('휴학하고 생활을 정비한다', '1년 학비 중단 · 진학 기간 연장', () => { s.status = 'leave'; s.due = a + 1; s.delay++; if (x.job === 'college') x.job = s.previous === 'college' ? 'unemployed' : s.previous; adjust({ health: 5, happy: 2 }); gradRecord53(x, s, 'leave'); return '이번 학기는 쉬기로 했다. 생활을 다시 세우고 돌아오자.'; }),
          o('과정을 중단하고 일을 찾는다', '학위 미취득 · 기존 비용 회수 불가', () => { gradExit53(x, s, 'withdrawn'); return '연구실의 짐을 정리했다. 다른 인생이 시작된다.'; })
        ]);
    }
    if (s.status === 'leave' && a >= s.due) return make('resume', '다시 돌아갈까', '휴학 기간이 끝났다. 연구실에 다시 돌아갈지 결정할 시간이다.', [
      o('복학한다', '학비 및 연구 재개', () => { s.status = 'enrolled'; s.due = a + 1; if (s.mode === 'full') x.job = 'college'; gradRecord53(x, s, 'resumed'); return '다시 책상에 앉았다.'; }),
      o('학업을 종료한다', '취업·생활 경로 복귀', () => { gradExit53(x, s, 'withdrawn'); return '이번에는 일과 생활을 선택한다.'; })
    ]);
    if (s.status === 'graduated' && a >= s.due) {
      let opts = [
        o('기업 연구·전문직에 지원한다', '전문직 취업 심사', () => { let ok = gradChance53(x, s, .66, 'industry'); x.job = ok ? 'professional' : 'worker'; x.level = 0; s.status = 'career'; s.path = ok ? 'industry' : 'general'; gradRecord53(x, s, s.path); adjust({ rep: ok ? 6 : 1 }); return ok ? '연구 경험을 인정받아 전문 직무에 들어갔다.' : '첫 직무는 연구직이 아니었다. 경험을 더 쌓기로 했다.'; }),
        o('기존 직업으로 돌아간다', '경력 유지 또는 재취업', () => { x.job = s.previous && s.previous !== 'unemployed' ? s.previous : 'worker'; s.status = 'career'; s.path = 'return'; gradRecord53(x, s, 'return'); return '학위를 가지고 내 일터로 돌아갔다.'; })
      ];
      if (s.degree === 2 && a <= 51) opts.push(o('박사과정에 지원한다', '추가 연구 4년 이상 · 입학 심사', () => gradBegin53(x, 'phd', s.mode)));
      if (s.degree === 3) opts.push(o('박사후연구와 교수 임용에 도전한다', '임용은 보장되지 않음', () => { s.status = 'postdoc'; s.due = a + 2; x.job = 'professional'; s.path = 'postdoc'; gradRecord53(x, s, 'postdoc'); return '연구직 계약을 맺었다. 교수 임용을 준비할 두 해가 남았다.'; }));
      return make('career', '학위 다음의 길', '학위증을 받았지만 진로는 아직 정해지지 않았다.', opts, 'jobsearch');
    }
    if (s.status === 'postdoc' && a >= s.due) return make('faculty', '교수 임용 심사', '연구 실적과 강의 계획을 가지고 마지막 심사에 들어간다.', [
      o('임용에 도전한다', '경쟁 심사 · 성공 또는 계약직 유지', () => { let ok = gradChance53(x, s, .35, 'faculty'); s.status = 'career'; s.path = ok ? 'faculty' : 'postdoc'; x.job = 'professional'; adjust({ rep: ok ? 15 : 2, happy: ok ? 7 : -4 }); gradRecord53(x, s, s.path); return ok ? '임용 연락이 왔다. 이제 학생들을 가르칠 수 있다.' : '임용은 되지 않았다. 연구직 경력을 이어 간다.'; }),
      o('기업 연구직으로 옮긴다', '전문직 경력', () => { s.status = 'career'; s.path = 'industry'; x.job = 'professional'; gradRecord53(x, s, 'industry'); return '기업의 연구팀으로 옮겼다.'; })
    ], 'jobsearch');
    if (a <= 55 && x.edu >= 1 && x.job !== 'college' && !x.company?.active && !life43(x).self &&
      ['none', 'rejected', 'withdrawn', 'career'].includes(s.status) && s.attempts < 3 && s.degree < 3 &&
      a >= (s.due || 0) && rand(x.cfg.seed, 'grad53:offer:' + a) < (s.status === 'none' ? .18 : .08)) {
      return make('offer', '다시 대학원에 갈까', '책장에 꽂힌 대학 시절의 책이 눈에 들어왔다. 일과 생활을 바꾸면서까지 다시 공부할 이유가 있을까?', [
        o('전일제 ' + (s.degree === 2 ? '박사' : '석사') + ' 과정에 지원한다', '입학 심사 · 소득 기회비용', () => gradBegin53(x, s.degree === 2 ? 'phd' : 'master', 'full')),
        o('직장 병행 과정에 지원한다', '학비 · 체력 부담', () => gradBegin53(x, s.degree === 2 ? 'phd' : 'master', 'part')),
        o('지금의 생활을 유지한다', '다음 기회까지 유예', () => { s.due = a + 5; gradRecord53(x, s, 'deferred'); return '지금은 내 생활을 먼저 지키기로 했다.'; })
      ]);
    }
    return e;
  }

  try {
    const baseEventFor53 = eventFor;
    eventFor = function (x) {
      let e = baseEventFor53(x);
      try { return gradRule53(x, e) || e; } catch (err) { return e; }
    };
  } catch (e1) {}
  try {
    const gradIncome53 = income;
    income = function () {
      let s = g && g.grad53;
      if (s && s.status === 'enrolled' && s.mode === 'full') return Math.round(cost30(g, s.scholarship > 0 ? 300 : 80));
      return gradIncome53();
    };
  } catch (e2) {}
  try {
    const gradCost53 = cost;
    cost = function () {
      let base = gradCost53(), s = g && g.grad53;
      if (!s || s.status !== 'enrolled') return base;
      return base + cost30(g, (s.program === 'phd' ? 580 : 480) * (s.scholarship > 0 ? .35 : 1));
    };
  } catch (e3) {}
  try {
    const gradAnnual53 = annual;
    annual = function () {
      let x = g, s = x && x.grad53, active = s && s.status === 'enrolled';
      if (active && s.mode === 'full') x.job = 'college';
      gradAnnual53();
      if (active) {
        s.paid += cost30(x, (s.program === 'phd' ? 580 : 480) * (s.scholarship > 0 ? .35 : 1));
        s.scholarship = Math.max(0, s.scholarship - 1);
        if (s.mode === 'part') x.health = clamp(x.health - 2);
        if (x.age >= 64) gradExit53(x, s, 'withdrawn');
      }
    };
  } catch (e4) {}
})();
