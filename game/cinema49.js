/* =========================================================================
   동명록 v4.9.5 · cinema49
   - 10년 대운 '제N장 · 간명지' 두루마리 오프닝 + 슬사생 낙관(도장)
   - 간명지 예언 적중 배지
   - 시네마 자동 재생 + 켄 번즈(줌인/패닝)
   - 영화관 화면(레터박스 · 자막 · 상태칩 숨김)
   - 엔딩 '내 인생 1분 하이라이트 무비' + 엔딩 크레딧
   모든 후킹은 try/catch로 감싸 게임 본체가 막히지 않게 한다.
   ========================================================================= */
(function () {
  'use strict';

  var PAPER = './assets/ui/ganmyeong_paper.webp';
  var SIGN = '동명록 명리당 · 슬기로운 사주 생활 (슬사생) 拜';
  var ELEMS = ['木', '火', '土', '金', '水'];
  var STEMS = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
  var BRANCHES = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
  var BATCHIM = { '木': false, '火': false, '土': false, '金': true, '水': false };
  function josa(el) { return el && BATCHIM[el] ? '을' : '를'; }

  var STAMP =
    '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" aria-label="슬사생 낙관">' +
    '<defs><filter id="gmRough49" x="-20%" y="-20%" width="140%" height="140%">' +
    '<feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="4" seed="11" result="n"/>' +
    '<feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  9 0 0 0 -3.6" result="holes"/>' +
    '<feComposite in="SourceGraphic" in2="holes" operator="out" result="worn"/>' +
    '<feDisplacementMap in="worn" in2="n" scale="1.6" xChannelSelector="R" yChannelSelector="G"/></filter></defs>' +
    '<g filter="url(#gmRough49)" fill="#b02a1c">' +
    '<rect x="7" y="7" width="106" height="106" rx="7" fill="none" stroke="#b02a1c" stroke-width="7.5"/>' +
    '<rect x="16" y="16" width="88" height="88" rx="3" fill="none" stroke="#b02a1c" stroke-width="1.6" opacity=".75"/>' +
    '<text x="60" y="47" text-anchor="middle" font-family="\'Nanum Myeongjo\',\'Noto Serif KR\',Batang,serif" font-weight="900" font-size="34">슬</text>' +
    '<text x="60" y="81" text-anchor="middle" font-family="\'Nanum Myeongjo\',\'Noto Serif KR\',Batang,serif" font-weight="900" font-size="34">사</text>' +
    '<text x="60" y="109" text-anchor="middle" font-family="\'Nanum Myeongjo\',\'Noto Serif KR\',Batang,serif" font-weight="900" font-size="30">생</text>' +
    '</g></svg>';

  var CSS = [
    /* ---------- 간명지 두루마리 ---------- */
    '#gmWrap49{position:fixed;inset:0;z-index:110;display:none;align-items:center;justify-content:center;padding:12px 8px calc(12px + env(safe-area-inset-bottom));background:rgba(3,5,9,.99);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);overscroll-behavior:contain}',
    '#gmWrap49.on49{display:flex}',
    '.gmscroll49{width:min(520px,94vw);max-height:calc(100dvh - 24px - env(safe-area-inset-bottom));overflow:auto;-webkit-overflow-scrolling:touch;transform-origin:top center;animation:gmUnroll49 .85s cubic-bezier(.2,.9,.2,1) both}',
    '@keyframes gmUnroll49{0%{transform:scaleY(.04) translateY(-8%);opacity:.2}55%{transform:scaleY(1.02) translateY(0);opacity:1}100%{transform:scaleY(1);opacity:1}}',
    '.gmpaper49{position:relative;min-height:min(650px,calc(100dvh - 150px));padding:46px 38px 52px;border-radius:3px;background-size:cover;background-position:center;color:#3a2b1e;' +
      'box-shadow:0 24px 60px rgba(0,0,0,.6),inset 0 0 60px rgba(120,90,50,.18);font-family:\'Nanum Myeongjo\',\'Noto Serif KR\',Batang,serif}',
    '.gmhead49{font-size:clamp(19px,5.4vw,23px);font-weight:900;letter-spacing:.3px;line-height:1.3;word-break:keep-all;border-bottom:1px solid rgba(90,60,30,.35);padding-bottom:8px}',
    '.gmsub49{font-size:11.5px;color:#6a5238;margin:7px 0 12px;letter-spacing:.2px;line-height:1.4;word-break:keep-all}',
    '.gmbody49 p{margin:0 0 13px;font-size:15px;line-height:1.75;letter-spacing:-.1px;text-align:left;text-shadow:0 1px 0 rgba(255,255,255,.35);word-break:keep-all;overflow-wrap:anywhere}',
    '.gmbody49 p:last-child{margin-bottom:0}',
    '.gmfoot49{display:flex;align-items:flex-end;justify-content:space-between;gap:8px;margin-top:18px}',
    '.gmsign49{font-size:10px;color:#7a5f42;letter-spacing:0;line-height:1.45;word-break:keep-all}',
    '.gmstamp49{position:relative;width:88px;height:88px;flex:0 0 auto;opacity:0;transform:scale(2.4) rotate(-22deg);filter:drop-shadow(0 2px 3px rgba(0,0,0,.25))}',
    '.gmstamp49.strike49{animation:gmStamp49 .42s cubic-bezier(.3,1.6,.4,1) forwards}',
    '@keyframes gmStamp49{0%{opacity:0;transform:scale(2.4) rotate(-22deg)}55%{opacity:1;transform:scale(.94) rotate(-9deg)}100%{opacity:1;transform:scale(1) rotate(-8deg)}}',
    '.gmwrap49.strike49 .gmscroll49{animation:gmShake49 .3s ease-out}',
    '@keyframes gmShake49{0%{transform:translateY(0)}30%{transform:translateY(3px)}60%{transform:translateY(-2px)}100%{transform:translateY(0)}}',
    '.gmhint49{margin:10px 0 2px;text-align:center;font-size:11px;color:#c2ad8a;letter-spacing:.5px}',
    /* ---------- 예언 적중 배지 ---------- */
    '.gmhitbadge49{display:inline-block;margin:-2px 0 10px;padding:5px 12px;border-radius:999px;font-weight:900;font-size:13px;' +
      'color:#2a1a09;background:linear-gradient(180deg,#f4d79a,#d9ac5c);box-shadow:0 3px 10px rgba(217,172,92,.35);letter-spacing:.3px}',
    '.gmhitline49{font-size:12px;color:#c9b48a;margin:0 0 10px}',
    /* ---------- 영화관 화면 ---------- */
    '#c49bars{position:fixed;left:0;right:0;top:0;bottom:0;pointer-events:none;z-index:60;display:none}',
    'body.cinema49 #c49bars{display:block}',
    'body.cinema49{--c49bar:clamp(16px,3.6vh,40px)}',
    '#c49bars:before,#c49bars:after{content:"";position:fixed;left:0;right:0;height:var(--c49bar,6.5vh);background:#000;transition:height .4s}',
    '#c49bars:before{top:0;box-shadow:0 1px 0 rgba(255,255,255,.06)}',
    '#c49bars:after{bottom:0;box-shadow:0 -1px 0 rgba(255,255,255,.06)}',
    'body.cinema49 .app{padding-top:calc(var(--c49bar,6.5vh) + 6px);padding-bottom:calc(var(--c49bar,6.5vh) + 10px + env(safe-area-inset-bottom))}',
    'body.cinema49 #stats,body.cinema49 .lifeWallet,body.cinema49 #krEra,body.cinema49 #krNews,body.cinema49 #lifeLine,body.cinema49 .luckfold{display:none}',
    'body.cinema49.showStats49 #stats,body.cinema49.showStats49 .lifeWallet{display:block}',
    'body.cinema49 .scene{box-shadow:0 18px 50px rgba(0,0,0,.55)}',
    'body.cinema49 #mainArt30,body.cinema49 #eventArt30{animation:c49kb1 6.4s ease-out both;transform-origin:60% 45%}',
    '@keyframes c49kb1{from{transform:scale(1) translate(0,0)}to{transform:scale(1.14) translate(-1.6%,-1.2%)}}',
    'body.cinema49 .kb2{animation-name:c49kb2!important}',
    '@keyframes c49kb2{from{transform:scale(1.1) translate(1.4%,1%)}to{transform:scale(1.02) translate(-.6%,.8%)}}',
    'body.cinema49 .kb3{animation-name:c49kb3!important}',
    '@keyframes c49kb3{from{transform:scale(1.02) translate(-1.2%,1.4%)}to{transform:scale(1.16) translate(1.2%,-1%)}}',
    /* 자막형 대사 박스 */
    'body.cinema49 #decisionModal{position:fixed;inset:0;display:flex;flex-direction:column;justify-content:flex-start;align-items:center;gap:8px!important;' +
      'padding:calc(var(--c49bar,6.5vh) + 6px) 3vw calc(var(--c49bar,6.5vh) + 12px + env(safe-area-inset-bottom))!important;' +
      'background:linear-gradient(180deg,rgba(0,0,0,.55),rgba(0,0,0,.9));overflow-y:auto!important;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}',
    'body.cinema49 #decisionModal>*{flex:0 0 auto}',
    'body.cinema49 #decisionModal .modalTop{width:min(900px,94vw);display:flex;justify-content:space-between;align-items:center;color:#cbb894}',
    'body.cinema49 #decisionModal .modalFoot{width:min(900px,94vw);display:flex;flex-direction:column;gap:8px}',
    'body.cinema49 #decisionModal #modalStory{background:transparent;border:0;padding:0;margin:6px 0 0;text-shadow:0 1px 6px rgba(0,0,0,.8)}',
    'body.cinema49 #decisionModal .modalPaper{position:relative;width:min(900px,94vw);margin:0;background:linear-gradient(180deg,rgba(9,11,16,.92),rgba(9,11,16,.84));' +
      'color:#f7efdf;border:1px solid rgba(230,197,118,.35);border-radius:12px;box-shadow:0 10px 40px rgba(0,0,0,.7);max-height:none;overflow:visible;padding:13px 16px}',
    'body.cinema49 #decisionModal #eventArt30{flex:1 1 auto!important;width:100%!important;max-width:100%!important;height:auto!important;min-height:118px!important;max-height:50dvh!important;object-fit:cover!important;border-radius:12px!important;margin:0!important}',
    'body.cinema49 #decisionModal #modalChoices{flex:0 0 auto}',
    'body.cinema49 #decisionModal .modalPaper:before{display:none}',
    'body.cinema49 #decisionModal #modalTitle{font:700 19px/1.4 \'Nanum Myeongjo\',Batang,serif;color:#f2dfb4}',
    'body.cinema49 #decisionModal #modalStory{font-size:13.5px;line-height:1.7;color:#ece2ce}',
    'body.cinema49 #decisionModal .choice{background:rgba(255,255,255,.06);border-color:rgba(230,197,118,.35);color:#f7efdf}',
    'body.cinema49 #decisionModal .choice:hover{background:rgba(230,197,118,.16)}',
    'body.cinema49 #decisionModal #modalChoices{display:none;grid-template-columns:1fr;gap:8px}',
    'body.cinema49 #decisionModal.hold49 #modalChoices{display:grid}',
    'body.cinema49 #decisionModal #closeDecision,body.cinema49 #decisionModal #modalAge,body.cinema49 #decisionModal #modalYear,body.cinema49 #decisionModal #modalContext,body.cinema49 #decisionModal .modalTabs{opacity:.55;font-size:10px}',
    /* 영화 모드 토글 */
    '#c49toggle{font-size:11px;padding:5px 9px;border-radius:999px;border:1px solid #526079;background:rgba(230,197,118,.12);color:#f0dfb8}',
    '#c49toggle.off49{background:transparent;color:#a8b2c8}',
    '#c49statsBtn{font-size:11px;padding:5px 9px;border-radius:999px;border:1px solid #526079;background:transparent;color:#a8b2c8;margin-left:6px}',
    /* ---------- 하이라이트 무비 + 크레딧 ---------- */
    '#c49movie{position:fixed;inset:0;z-index:120;display:none;background:#05070a}',
    '#c49movie.on49{display:block}',
    '#c49movie .c49stage{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;overflow:hidden}',
    '#c49movie .c49stage .c49bg{position:absolute;inset:-8%;background-size:cover;background-position:center;filter:blur(26px) brightness(.35) saturate(.85);transform:scale(1.1)}',
    '#c49movie .c49stage img{position:relative;z-index:1}',
    '#c49movie:after{content:"";position:absolute;left:0;right:0;bottom:0;height:42vh;background:linear-gradient(180deg,rgba(0,0,0,0),rgba(0,0,0,.55) 45%,rgba(0,0,0,.92));pointer-events:none;z-index:1}',
    '#c49movie .c49stage img{width:100%;height:100%;object-fit:contain;animation:c49mv 3.2s ease-out both;transform-origin:55% 45%}',
    '@keyframes c49mv{from{transform:scale(1.02)}to{transform:scale(1.16)}}',
    '#c49movie .c49cap{position:absolute;left:0;right:0;bottom:8.5vh;padding:0 8vw;text-align:center;color:#f8f1e1;text-shadow:0 2px 12px rgba(0,0,0,.95);z-index:2}',
    '#c49movie .c49cap small{display:block;color:#d9c08a;font-size:12px;letter-spacing:2px;margin-bottom:6px}',
    '#c49movie .c49cap b{font:700 clamp(18px,4.6vw,24px)/1.4 \'Nanum Myeongjo\',Batang,serif;display:block;margin:2px 0 4px;word-break:keep-all}',
    '#c49movie .c49cap p{margin:8px auto 0;max-width:760px;font-size:14px;line-height:1.7;color:#e7dcc6}',
    '#c49movie .c49dots{position:absolute;left:0;right:0;bottom:3vh;display:flex;gap:6px;justify-content:center;z-index:2}',
    '#c49movie .c49dots i{width:6px;height:6px;border-radius:50%;background:rgba(255,255,255,.25)}',
    '#c49movie .c49dots i.on{background:#e6c576}',
    '#c49movie .c49skip{position:absolute;right:14px;top:12px;z-index:3;font-size:12px;padding:6px 12px;background:rgba(0,0,0,.5);color:#d9cdb4;border:1px solid rgba(255,255,255,.25);border-radius:999px}',
    /* 넓은 화면에서는 두루마리 원래 여백 */
    '@media(min-width:620px){.gmpaper49{padding:54px 62px 58px}.gmhead49{font-size:24px}.gmstamp49{width:104px;height:104px}.gmbody49 p{font-size:15.5px}}',
    '#c49credits{position:fixed;inset:0;z-index:125;display:none;background:radial-gradient(ellipse at 50% 30%,#141a26,#05070a 70%);color:#f2e9d8;overflow:hidden}',
    '#c49credits.on49{display:block}',
    '#c49credits .c49roll{position:absolute;left:0;right:0;top:100%;padding:0 8vw;text-align:center;animation:c49roll 23s linear forwards}',
    '@keyframes c49roll{from{transform:translateY(0)}to{transform:translateY(-160%)}}',
    '#c49credits h1{font:900 44px/1.2 \'Nanum Myeongjo\',Batang,serif;letter-spacing:6px;color:#f0d9a6;margin:0 0 6px}',
    '#c49credits .c49sub{color:#b9a685;letter-spacing:4px;font-size:12px;margin-bottom:28px}',
    '#c49credits .c49row{margin:14px 0}',
    '#c49credits .c49row small{display:block;color:#a08c6c;letter-spacing:3px;font-size:11px;margin-bottom:4px}',
    '#c49credits .c49row b{font-size:18px;letter-spacing:1px;color:#f4ead6}',
    '#c49credits .c49end{margin-top:26px;color:#cbb894;font-size:13px;line-height:1.9}',
    '#c49credits .c49btn{position:absolute;left:50%;bottom:calc(4vh + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:5;opacity:0;pointer-events:none;transition:opacity .6s;box-shadow:0 8px 30px rgba(0,0,0,.75)}',
    '#c49credits .c49btn.on49{opacity:1;pointer-events:auto}'
  ].join('\n');

  function addCSS() {
    var s = document.createElement('style');
    s.id = 'c49style';
    s.textContent = CSS;
    document.head.appendChild(s);
  }
  function $(id) { return document.getElementById(id); }
  function has(fn) { return typeof window[fn] === 'function'; }
  /* 최상위 let/const 는 window의 속성이 아니므로 이름으로 직접 읽는다 */
  function curG() { try { return typeof g !== 'undefined' ? g : null; } catch (e) { return null; } }
  function audioCtx() { try { return typeof audio19 !== 'undefined' ? audio19 : null; } catch (e) { return null; } }
  function artAt(idx) { try { return typeof ART30 !== 'undefined' && ART30[idx] ? ART30[idx] : null; } catch (e) { return null; } }
  function majorSet() { try { return typeof MAJOR !== 'undefined' ? MAJOR : null; } catch (e) { return null; } }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  }); }

  /* ================= 간명지 상태 ================= */
  var ST = { issued: [], lastK: -1, pendingFest: null, cur: null };

  function chartStart() {
    var x = curG(), v = x && x.chart ? x.chart.start : 0;
    return Math.max(0, Math.ceil(v || 0));
  }
  function daeunSpan(age) {
    var st = chartStart();
    var k = age < st ? 1 : Math.floor((age - st) / 10) + 1;
    var s = st + (k - 1) * 10, e = Math.min(99, st + k * 10 - 1);
    return { k: k, start: s, end: e, pre: age < st };
  }
  function toneOf(score) {
    return score >= 0.55 ? '대길' : score >= 0.15 ? '평운' : score >= -0.55 ? '기복' : '흉운 주의';
  }
  var HINT = { '재물': '큰 재물 시험이', '인연': '인연의 갈림길이', '이동': '집과 삶터를 옮기는 큰 변동이', '건강': '몸을 앓는 위기가', '가족': '가문을 잇는 소식이' };
  var ADVICE = {
    '대길': '미루어 두었던 일을 이제 펴라. 성할 때일수록 무엇을 남길지 살펴야 한다.',
    '평운': '크게 오르지 않으나 발밑이 단단하니, 묵묵히 쌓은 것이 값을 한다.',
    '기복': '되는 일과 어그러지는 일이 번갈아 오니, 성할 때 아끼고 어두울 때 물러서라.',
    '흉운 주의': '재물을 좇기 전에 몸과 마음을 먼저 살펴라. 크게 얻으려는 마음이 화를 부른다.'
  };

  function gmForLegacy49(x, wantK) {
    if (!x) return null;
    var base = daeunSpan(Math.max(x.age, 0));
    var k = wantK || base.k || 1;
    var known = ST.issued.filter(function (v) { return v.k === k; })[0];
    if (known) return known;
    var st = chartStart();
    var span = { k: k, start: st + (k - 1) * 10, end: Math.min(99, st + k * 10 - 1) };
    var look = Math.max(0, Math.min(99, span.start + 1));
    var L = null;
    try { L = currentLuck(x, look); } catch (e) { L = null; }
    var score = L && typeof L.score === 'number' ? L.score : 0;
    var tone = toneOf(score);
    var ganji = '—';
    try {
      if (L && L.dy && typeof L.dy.s === 'number' && typeof L.dy.b === 'number') {
        ganji = (STEMS[L.dy.s] || '') + (BRANCHES[L.dy.b] || '');
      }
    } catch (e) { ganji = '—'; }
    if (!ganji) ganji = '—';
    var dyEl = null, favEl = null, avoidEl = null;
    try {
      if (L && L.dy) dyEl = ELEMS[elem(L.dy.s)];
      var M = model(x);
      favEl = M && M.favor ? M.favor : null;
      avoidEl = M && M.avoid ? M.avoid : null;
      if (!favEl) favEl = ELEMS[(elem(x.chart.day.s) + 1) % 5];
      if (!avoidEl) avoidEl = ELEMS[elem(x.chart.day.s)];
    } catch (e) {}
    var pool;
    if (tone === '흉운 주의') pool = ['건강', '이동', '가족'];
    else if (tone === '기복') pool = ['재물', '인연', '이동'];
    else if (tone === '대길') pool = ['재물', '인연', '가족'];
    else pool = ['인연', '이동', '재물'];
    if (dyEl && avoidEl && dyEl === avoidEl && pool.indexOf('건강') < 0) pool.push('건강');
    if (dyEl && favEl && dyEl === favEl && pool.indexOf('재물') !== 0) pool.unshift('재물');
    var r = 0;
    try { r = rand(x.cfg.seed, 'gmTopic:' + k); } catch (e) { r = 0.5; }
    var topic = pool[Math.floor(r * pool.length) % pool.length];
    var lo = Math.max((x.age || 0) + 2, span.start + 1), hi = Math.max(lo, span.end);
    var t = 0.35 + 0.5 * (function () { try { return rand(x.cfg.seed, 'gmAge:' + k + 'e'); } catch (e) { return 0.5; } })();
    var target = Math.max(lo, Math.min(hi, Math.round(lo + (hi - lo) * t)));
    var rel = (dyEl && favEl && dyEl === favEl) ? ('네 용신 ' + favEl + josa(favEl) + ' 곧게 세우는 기운이다')
      : (dyEl && avoidEl && dyEl === avoidEl) ? ('네 기신 ' + avoidEl + josa(avoidEl) + ' 함께 부르는 기운이다')
      : (dyEl ? ('용신 ' + (favEl || '木') + '과 ' + dyEl + '이 서로의 자리를 다투는 기운이다') : '오행이 고르게 도는 기운이다');
    var dayEl = '—';
    try { dayEl = ELEMS[elem(x.chart.day.s)]; } catch (e) {}
    var lines = [
      ganji + ' 대운이 들어섰다. ' + dayEl + josa(dayEl) + ' 쓰는 원국에 이 기운은 ' + rel + '.',
      ADVICE[tone],
      '이 십 년 중 ' + target + '세 전후로 ' + HINT[topic] + ' 찾아올 것이다. 그때 무엇을 붙들지 미리 정해 두어라.'
    ];
    var gm = { k: k, age: x.age, start: span.start, end: span.end, ganji: ganji, tone: tone, score: score,
      topic: topic, targetAge: target, lines: lines.join(' '), fulfilled: false, hitAge: null };
    ST.issued.push(gm);
    return gm;
  }

  /* =========================================================================
     v5.0 전설의 명리학자 대운 통변
     - x.chart(일간·월지·오행·용희기구한)와 대운 천간·지지·원국 충합·십성을 읽어
       전반 5년(천간) / 후반 5년(지지)을 나누어 나이와 함께 통변한다.
     - 교과서식 분석 문구 없이, 대운마다 다른 문장·예언이 나오게 조립한다.
     ========================================================================= */
  var STEM_EL50 = [0, 0, 1, 1, 2, 2, 3, 3, 4, 4];
  var BR_EL50 = [4, 2, 0, 0, 2, 1, 1, 2, 3, 3, 2, 4];
  var EL50 = ['木', '火', '土', '金', '水'];
  var EL_WORD50 = { '木': '나무', '火': '불', '土': '흙', '金': '쇠', '水': '물' };
  var SEASON50 = ['한겨울 못가', '겨울의 끝자락', '봄의 문턱', '봄 한복판', '봄의 끝', '초여름', '한여름', '늦여름', '가을의 문턱', '가을 한복판', '늦가을', '초겨울'];
  var TEN_THEME50 = {
    '비견': { theme: '자립과 동업', adv: '사람과 돈이 함께 움직이는 자리다. 동업과 보증은 반드시 문서로 못 박아라.' },
    '겁재': { theme: '경쟁과 나눔', adv: '빼앗고 빼앗기는 자리다. 남의 것을 탐하면 네 것을 잃는다.' },
    '식신': { theme: '손으로 짓는 일', adv: '손으로 만든 것이 곧 재물이 된다. 말을 앞세우지 마라.' },
    '상관': { theme: '말과 재주', adv: '재주가 드러나는 자리다. 다만 윗사람 앞에서는 말을 삼가라.' },
    '편재': { theme: '큰 거래와 유동', adv: '돈이 크게 도는 자리다. 셈이 틀어지면 사람도 함께 틀어진다.' },
    '정재': { theme: '살림과 셈', adv: '번 것은 쌓이고 새는 것은 새는 자리다. 장부를 자주 펴라.' },
    '편관': { theme: '직책과 압박', adv: '무거운 책임이 얹힌다. 그 무게가 곧 이름이 되니 피하지 마라.' },
    '정관': { theme: '명예와 규율', adv: '규율이 몸을 옥죈다. 그 옥죄임을 견디면 자리가 오른다.' },
    '편인': { theme: '배움과 문서', adv: '문서와 배움이 문을 두드린다. 남의 후의를 먼저 의심하지 마라.' },
    '정인': { theme: '후원과 계약', adv: '돌봐 주는 손이 나타난다. 그 손에 기대되 매달리지는 마라.' }
  };
  var STEM_SAY50 = {
    '대길': ['미뤄 둔 청을 이 오 년에 꺼내라.', '오른 것을 사람 앞에 자랑하지 마라.', '서두르지 않아도 제때 온다.'],
    '길': ['새 일에 받아 줄 손이 있다.', '풀린 자리에 다시 매듭을 짓지 마라.', '바람이 등 뒤에서 부니 돛을 올릴 때다.'],
    '평운': ['딛고 선 자리를 다지는 데 뜻을 두어라.', '배를 띄우기보다 물길을 살펴라.', '이 더딤이 뒤의 오 년을 받친다.'],
    '기복': ['성할 때 얻은 것을 어두울 때 쓰게 된다.', '들어설 때와 물러설 때를 같은 얼굴로 맞아라.', '들어오는 만큼 새는 구멍도 생긴다.'],
    '흉': ['새로 벌이지 말고 지킬 것을 지켜라.', '거센 물이 마당을 치니 몸과 문서를 함께 조심하라.', '남의 일에 네 이름을 걸지 마라.']
  };
  var BR_SAY50 = {
    '대길': ['심은 것이 다 자란다.', '미뤄 둔 집안일을 이때 매듭지어라.', '옮기지 말고 여기서 키워라.'],
    '길': ['가족과 집안의 일이 술술 풀린다.', '기울었던 담장을 고칠 때니 손댈 곳을 미루지 마라.', '혼자 서려 하지 말고 곁의 사람을 써라.'],
    '평운': ['저축과 정리에 몫을 두어라.', '소란을 일으키면 오히려 발목이 잡힌다.', '몸을 낮추어 때를 기다려라.'],
    '기복': ['집과 삶터를 옮기는 일이 생기면 한 철을 기다려라.', '문서와 계약서를 두 번 세 번 읽어라.', '가족의 빚을 네 몫으로 넘겨 짊어지지 마라.'],
    '흉': ['집을 사고파는 일은 이 오 년에 두지 마라.', '새 집을 짓지 말고 기운 집을 고쳐라.', '가족의 빚과 보증에 이름을 대지 마라.']
  };
  /* 십성 한 줄 조언(통변 3문단용) */
  var TEN_SHORT50 = {
    '비견': '동업과 보증은 문서로 못 박아라.',
    '겁재': '남의 것을 탐하면 네 것을 잃는다.',
    '식신': '손으로 지은 것이 곧 재물이니 말을 앞세우지 마라.',
    '상관': '재주가 드러나니 윗사람 앞에서 말을 삼가라.',
    '편재': '돈이 크게 도니 셈이 틀어지면 사람도 틀어진다.',
    '정재': '번 것은 쌓이니 장부를 자주 펴라.',
    '편관': '무거운 책임이 얹히니 그 무게를 피하지 마라.',
    '정관': '규율을 견디면 자리가 오른다.',
    '편인': '문서와 배움이 문을 두드린다.',
    '정인': '돌봐 주는 손이 나타나니 그 손에 매달리지는 마라.'
  };
  var TOPIC_TAIL50 = {
    '재물': ['돈이 크게 도는 해다. 빌려주는 일과 보증은 그해에만은 삼가라.', '큰돈이 오가니 셈이 곧 사람이다. 장부를 남에게 맡기지 마라.'],
    '인연': ['사람이 들어오는 해다. 그 인연이 오래갈지 두 해를 두고 보아라.', '귀한 사람이 문을 두드린다. 처음의 말보다 뒤의 행실을 보아라.'],
    '이동': ['집과 삶터가 흔들리는 해다. 옮길 때는 한 철을 기다려라.', '자리를 옮기는 일이 생긴다. 짐을 싸기 전에 돌아올 길을 먼저 보아라.'],
    '건강': ['몸이 먼저 말을 거는 해다. 잔병을 크게 키우지 마라.', '기가 꺾이는 해다. 일을 줄이고 잠을 늘려라.'],
    '가족': ['가문의 소식이 오는 해다. 늙은 어른의 말을 먼저 들어라.', '집안의 일이 네 손에 걸린다. 재산보다 사람을 먼저 세워라.']
  };
  function verdict50(v) {
    return v >= 2 ? '대길' : v >= 1 ? '길' : v > -1 ? '평운' : v > -2 ? '기복' : '흉';
  }
  function pickBy50(seed, key, arr) {
    var r = 0;
    try { r = rand(seed, key); } catch (e) { r = 0.42; }
    return arr[Math.min(arr.length - 1, Math.floor(r * arr.length))];
  }
  function hasBatchim50(w) {
    var t = String(w == null ? '' : w);
    if (!t) return false;
    var c = t.charCodeAt(t.length - 1);
    if (c >= 0xAC00 && c <= 0xD7A3) return (c - 0xAC00) % 28 !== 0;
    return false;
  }
  function j50(w, pair) {
    var b = hasBatchim50(w), parts = String(pair).split('|');
    return String(w) + (b ? parts[0] : parts[1]);
  }
  function stemTen50(dayStem, otherStem) {
    var a = Math.floor(dayStem / 2), b = Math.floor(otherStem / 2), same = (dayStem % 2) === (otherStem % 2);
    var A = [['비견', '겁재'], ['식신', '상관'], ['편재', '정재'], ['편관', '정관'], ['편인', '정인']];
    return A[((b - a) % 5 + 5) % 5][same ? 0 : 1];
  }
  function gmFor(x, wantK) {
    if (!x || !x.chart) return gmForLegacy49(x, wantK);
    var base = daeunSpan(Math.max(x.age, 0));
    var k = wantK || base.k || 1;
    var known = ST.issued.filter(function (v) { return v.k === k; })[0];
    if (known) return known;
    var st = chartStart();
    var span = { k: k, start: st + (k - 1) * 10, end: Math.min(99, st + k * 10 - 1) };
    var q = x.chart, dir = q.dir || 1;
    var dy;
    try { dy = p(q.month.s + k * dir, q.month.b + k * dir); } catch (e) { return gmForLegacy49(x, wantK); }
    var M = null;
    try { M = model(x); } catch (e) { M = null; }
    var V = M && M.values ? M.values : {};
    var stemEl = EL50[Math.floor(dy.s / 2)];
    var branchEl = EL50[BR_EL50[dy.b]];
    var stemV = typeof V[stemEl] === 'number' ? V[stemEl] : 0;
    var branchV = typeof V[branchEl] === 'number' ? V[branchEl] : 0;
    var dayStem = q.day.s;
    var tenStem = stemTen50(dayStem, dy.s);
    var tenBranch = stemTen50(dayStem, (function () { try { return branchStem(dy.b, x.cfg); } catch (e) { return dy.b; } })());
    var natal = [q.year, q.month, q.day, q.hour];
    var PM = ['년주', '월주', '일주', '시주'];
    var clashes = [], ties = [];
    natal.forEach(function (v, i) {
      try {
        if (mod(dy.b - v.b, 12) === 6) clashes.push(PM[i]);
        if (mod(dy.b + v.b, 12) === 1) ties.push(PM[i]);
      } catch (e) {}
    });
    var vStem = verdict50(stemV);
    var vBranch = verdict50(clashes.length ? Math.max(-2, branchV - 1) : branchV);
    var a1 = span.start, mid = span.start + 5, a2 = span.end;
    var at1 = (a1 + 4) + '세', at2 = mid + '세', at3 = a2 + '세';
    var seed = (x.cfg && x.cfg.seed) || 'gm';
    var ganji = (STEMS[dy.s] || '') + (BRANCHES[dy.b] || '');
    var dayEl = EL50[Math.floor(dayStem / 2)];
    var dayWord = EL_WORD50[dayEl] || '물';
    var monthSeason = SEASON50[q.month.b] || '한 철';
    var stemWord = EL_WORD50[stemEl], branchWord = EL_WORD50[branchEl];
    var lines = [];
    /* 1. 대운이 열린다 · 전반 오 년(천간) */
    lines.push(a1 + '세, ' + ganji + ' 대운이 열려 ' + a2 + '세에 닫힌다. 앞 오 년은 ' + stemEl + '(' + stemWord + ')이 이끄는 ' + vStem + '이다. ' +
      pickBy50(seed, 'gm50stem:' + k, STEM_SAY50[vStem]));
    /* 2. 후반 오 년(지지) */
    lines.push(at2 + '를 넘기면 ' + branchEl + '(' + branchWord + ')이 받드는 ' + vBranch + '의 오 년. ' +
      pickBy50(seed, 'gm50branch:' + k, BR_SAY50[vBranch]));
    /* 3. 원국 충·합 + 겉속 십성 */
    var p3;
    if (clashes.length) {
      p3 = '원국의 ' + clashes.join('·') + '와 땅에서 부딪친다. ' +
        (clashes.indexOf('일주') >= 0 || clashes.indexOf('월주') >= 0 ? '몸과 삶터가 흔들리니 이사와 계약을 겹쳐 두지 마라.' : '집안의 재산 문제에 말려들지 마라.');
    } else if (ties.length) {
      p3 = '원국의 ' + ties.join('·') + '와 땅에서 손을 잡는다. ' +
        (ties.indexOf('일주') >= 0 ? '배우자와 짝이 될 사람으로 일이 풀리니 그 인연을 저버리지 마라.' : '사람으로 막힌 일이 풀리니 먼저 손 내미는 쪽이 되라.');
    } else {
      p3 = '원국과는 땅에서 다투지도 얽히지도 않는다. ';
    }
    p3 += (/[.!?。]$/.test(p3) ? ' ' : '') + '겉은 ' + tenStem + ', 속은 ' + tenBranch + ' — ' + (TEN_SHORT50[tenBranch] || '');
    var goodHalf = stemV >= branchV ? [a1, a1 + 4] : [mid, a2];
    var goodV = stemV >= branchV ? vStem : vBranch;
    var floorAge = Math.max(span.start, Math.min(span.end, (x.age || 0) + 1));
    var lo = Math.max(floorAge, goodHalf[0]), hi = Math.max(lo, Math.min(span.end, goodHalf[1]));
    if (hi < lo) hi = lo;
    var tr = 0.3 + 0.5 * (function () { try { return rand(x.cfg.seed, 'gm50age:' + k + 'e'); } catch (e) { return 0.5; } })();
    var target = Math.max(lo, Math.min(hi, Math.round(lo + (hi - lo) * tr)));
    var byTen = /재/.test(tenStem) ? '재물' : /관/.test(tenStem) ? '인연' : /인/.test(tenStem) ? '가족' : /비|겁/.test(tenStem) ? '이동' : '인연';
    var alt = (goodV === '흉' || goodV === '기복') ? (byTen === '건강' ? '이동' : '건강') : (byTen === '재물' ? '인연' : '재물');
    var r2 = 0; try { r2 = rand(x.cfg.seed, 'gm50topic:' + k); } catch (e) { r2 = 0.5; }
    var topic = r2 > 0.62 ? alt : byTen;
    var predLine = target + '세 전후로 ' + HINT[topic] + ' 온다. ' + pickBy50(seed, 'gm50tail:' + k, TOPIC_TAIL50[topic]);
    /* 6. 예언 — 나이 순서가 어긋나지 않게 전반/후반 사이에 끼워 넣는다. */
    if (target < mid) lines.push(predLine);
    lines.push(p3);
    if (target >= mid) lines.push(predLine);
    var score = 0;
    try {
      var L = currentLuck(x, Math.max(0, Math.min(99, span.start + 1)));
      if (L && typeof L.score === 'number') score = L.score;
    } catch (e) { score = 0; }
    var gm = {
      k: k, age: x.age, start: span.start, end: span.end, ganji: ganji,
      tone: toneOf(score), score: score, topic: topic, targetAge: target,
      lines: lines.join('\n'), fulfilled: false, hitAge: null,
      phases: { stem: vStem, branch: vBranch, stemEl: stemEl, branchEl: branchEl, clash: clashes, tie: ties }
    };
    ST.issued.push(gm);
    return gm;
  }

  /* ================= 두루마리 UI + 낙관 ================= */
  function drum() {
    try {
      var Ctx = audioCtx();
      if (!Ctx || !Ctx.createOscillator) return;
      if (Ctx.state === 'suspended' && Ctx.resume) Ctx.resume();
      var t = Ctx.currentTime;
      var osc = Ctx.createOscillator(), g = Ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(150, t);
      osc.frequency.exponentialRampToValueAtTime(46, t + 0.34);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.5, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);
      osc.connect(g); g.connect(Ctx.destination); osc.start(t); osc.stop(t + 0.46);
      var nb = Ctx.createBuffer(1, Math.floor(Ctx.sampleRate * 0.09), Ctx.sampleRate), d = nb.getChannelData(0);
      for (var i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
      var src = Ctx.createBufferSource(), ng = Ctx.createGain(), lp = Ctx.createBiquadFilter();
      lp.type = 'lowpass'; lp.frequency.value = 1400;
      src.buffer = nb; ng.gain.value = 0.3;
      src.connect(lp); lp.connect(ng); ng.connect(Ctx.destination); src.start(t);
    } catch (e) {}
  }

  function gmOverlay() {
    var w = $('gmWrap49');
    if (w) return w;
    w = document.createElement('div');
    w.id = 'gmWrap49';
    w.className = 'gmwrap49';
    w.innerHTML =
      '<div class="gmscroll49"><div class="gmpaper49" style="background-image:url(' + PAPER + ')">' +
      '<div class="gmhead49" id="gmHead49"></div><div class="gmsub49" id="gmSub49"></div>' +
      '<div class="gmbody49" id="gmBody49"></div>' +
      '<div class="gmfoot49"><span class="gmsign49">동명록 명리당 · 슬기로운 사주 생활<br>(슬사생) 拜</span>' +
      '<span class="gmstamp49" id="gmStamp49">' + STAMP + '</span></div></div>' +
      '<div class="gmhint49">화면을 누르면 접힙니다</div></div>';
    document.body.appendChild(w);
    w.addEventListener('click', function () { closeGm(); });
    return w;
  }

  function gmOpen() {
    var w = $('gmWrap49');
    return !!(w && w.classList.contains('on49'));
  }

  function closeGm() {
    var w = $('gmWrap49');
    if (w) { w.classList.remove('on49'); w.classList.remove('strike49'); }
    /* 간명지를 접은 뒤에는 자동 진행 시계를 새로 잰다 */
    CINE.key = null; CINE.at = Date.now();
  }

  function openGm(gm) {
    if (!gm) return;
    var w = gmOverlay(), st = $('gmStamp49');
    $('gmHead49').textContent = '📜 ' + gm.ganji + ' 대운 간명지';
    $('gmSub49').textContent = '제 ' + gm.k + ' 대운 · ' + gm.start + '세 ~ ' + gm.end + '세 · ' + gm.tone;
    var raw = String(gm.lines);
    var parts = raw.indexOf('\n') >= 0 ? raw.split('\n') : raw.split('. ');
    $('gmBody49').innerHTML = parts.map(function (s) {
      s = s.trim(); if (!s) return '';
      if (!/[.!?。]$/.test(s)) s += '.';
      return '<p>' + esc(s) + '</p>';
    }).join('');
    if (st) { st.classList.remove('strike49'); void st.offsetWidth; }
    w.classList.add('on49');
    setTimeout(function () {
      try {
        if (st) st.classList.add('strike49');
        w.classList.add('strike49');
        drum();
      } catch (e) {}
    }, 800);
  }

  /* ================= 예언 적중 ================= */
  function checkHit(x) {
    if (!x) return null;
    var gm = null;
    for (var i = 0; i < ST.issued.length; i++) {
      var v = ST.issued[i];
      if (!v.fulfilled && x.age >= v.targetAge && x.age <= v.end) { gm = v; break; }
    }
    return gm;
  }

  /* ================= eventFor 후킹: 대운 오프닝 ================= */
  function hookEventFor() {
    if (typeof eventFor !== 'function') return;
    var base = eventFor;
    eventFor = function (x) {
      var e;
      try {
        if (x && !x.ended) {
          var span = daeunSpan(x.age);
          var kAt = span.k === 0 ? 1 : span.k;
          if (kAt > 0 && ST.lastK !== kAt) {
            var gm = gmFor(x, kAt);
            ST.lastK = kAt;
            if (gm && !x.resolved && x.age >= 0) {
              var gmRef = gm;
              setTimeout(function () { try { openGm(gmRef); } catch (err) {} }, 260);
            }
          }
          var hit = checkHit(x);
          ST.pendingFest = hit || null;
        }
      } catch (err) {}
      e = base.apply(this, arguments);
      return e;
    };
  }

  function hookOpenDecision() {
    if (typeof openDecision !== 'function') return;
    var base = openDecision;
    openDecision = function () {
      var r = base.apply(this, arguments);
      try {
        var md = $('decisionModal');
        if (!md || md.classList.contains('hidden')) return r;
        var gnow = curG();
        var gm = ST.pendingFest;
        if (gm) {
          var s = $('modalStory');
          if (s) {
            s.innerHTML = '<div class="gmhitbadge49">📜 간명지 예언 적중!</div>' +
              '<div class="gmhitline49">' + esc(gm.ganji) + ' 대운 간명지 — ' + esc(gm.targetAge) + '세 전후 ' +
              esc(HINT[gm.topic].replace(/이$/, '이')) + ' 온다 하셨는데, 바로 이 해다.</div>' + s.innerHTML;
          }
          gm.fulfilled = true; gm.hitAge = gnow ? gnow.age : null;
          ST.pendingFest = null;
          try { if (typeof log === 'function') log('간명지 예언 적중', gm.ganji + ' 대운 · ' + gm.topic + ' 예고 사건 발동'); } catch (e2) {}
        }
        // 시네마: 갈림길에서만 선택지를 멈춰 세운다
        if (CINE.on) {
          var e = null;
          try { e = eventFor(gnow); } catch (e3) {}
          if (!isMajor(e)) md.classList.remove('hold49');
          else md.classList.add('hold49');
        } else {
          md.classList.remove('hold49');
        }
      } catch (err) {}
      return r;
    };
  }

  /* ================= 시네마 모드 ================= */
  var CINE = { on: true, key: null, at: 0, dwell: 0 };
  var MAJOR_RE = /^(r41Intro|r33Proposal|r33Date|r33Conflict|v16Meet|v16Court|r41ChildPlan|r41Role|r44Fork|r34|r40Trait|krCareer|career|krMarriage|marriage|love|baby|graduate|startup|mourning|death|divorce|enlist|r45|r43)|gm|layoff|bankrupt|accident|illness|hospital/i;

  function isMajor(e) {
    if (!e) return true;
    var M = majorSet();
    if (M && M.has && M.has(e.id)) return true;
    if (e.badge49 || e.gmHit) return true;
    if (e.kind === 'notice' && /간명지|예언/.test(e.title || '')) return true;
    if (e.opts && e.opts.length > 2) return true;
    if (MAJOR_RE.test(e.id || '')) return true;
    if (e.risk34 || e.trait35) return true;
    return false;
  }

  function makeBars() {
    if ($('c49bars')) return;
    var d = document.createElement('div');
    d.id = 'c49bars';
    document.body.appendChild(d);
  }

  function makeToggle() {
    if ($('c49toggle')) return;
    var top = document.querySelector('.top');
    if (!top) return;
    var b = document.createElement('button');
    b.id = 'c49toggle';
    b.type = 'button';
    b.textContent = '🎬 영화 모드';
    b.onclick = function () {
      CINE.on = !CINE.on;
      sync();
      b.textContent = CINE.on ? '🎬 영화 모드' : '▶ 수동 모드';
      b.classList.toggle('off49', !CINE.on);
    };
    top.appendChild(b);
    var sb = document.createElement('button');
    sb.id = 'c49statsBtn';
    sb.type = 'button';
    sb.textContent = '숫자 보기';
    sb.onclick = function () {
      document.body.classList.toggle('showStats49');
      sb.textContent = document.body.classList.contains('showStats49') ? '숫자 숨기기' : '숫자 보기';
    };
    top.appendChild(sb);
  }

  function sync() {
    document.body.classList.toggle('cinema49', !!CINE.on);
    makeBars();
    if (CINE.on) {
      var md = $('decisionModal');
      if (md && !md.classList.contains('hidden')) {
        var e = null;
        try { e = eventFor(curG()); } catch (x) {}
        md.classList.toggle('hold49', isMajor(e));
      }
    } else {
      var md2 = $('decisionModal');
      if (md2) md2.classList.remove('hold49');
    }
  }

  function newDwell() { return 3200 + Math.random() * 600; }

  function tick() {
    try {
      if (!CINE.on) return;
      /* 간명지 두루마리를 읽는 동안에는 인생이 저절로 흘러가지 않는다 */
      if (gmOpen()) { CINE.key = null; CINE.at = Date.now(); return; }
      var gnow = curG();
      if (!gnow || gnow.ended) return;
      var md = $('decisionModal');
      var open = md && !md.classList.contains('hidden');
      var key = gnow.age + ':' + (gnow.resolved ? 'r' : 'q') + ':' + (open ? 'o' : 'c');
      if (key !== CINE.key) { CINE.key = key; CINE.at = Date.now(); CINE.dwell = newDwell(); }
      if (!open) {
        // 장면 사이: '선택하기'를 눌러 다음 장면으로 넘어간다
        var btn = document.getElementById('decisionOpen');
        if (btn && !btn.disabled && btn.offsetParent && Date.now() - CINE.at >= CINE.dwell) {
          btn.click();
          CINE.key = null;
        }
        return;
      }
      if (!gnow.resolved) {
        var e = null;
        try { e = eventFor(gnow); } catch (x) {}
        if (isMajor(e)) { md.classList.add('hold49'); return; }
        md.classList.remove('hold49');
        if (Date.now() - CINE.at >= CINE.dwell) { choose(0); CINE.key = null; }
      } else {
        if (Date.now() - CINE.at >= CINE.dwell) { next(); CINE.key = null; }
      }
    } catch (err) {}
  }

  /* 켄 번즈: 그림이 바뀔 때마다 줌인/패닝을 새로 건다 */
  function kbWatch() {
    var n = 0;
    var obs = new MutationObserver(function (list) {
      for (var i = 0; i < list.length; i++) {
        var t = list[i].target;
        if (!t || !t.id || (t.id !== 'mainArt30' && t.id !== 'eventArt30')) continue;
        if (!t.getAttribute('src')) continue;
        t.classList.remove('kb2', 'kb3');
        void t.offsetWidth;
        t.classList.add('kb' + (2 + (n++ % 2)));
      }
    });
    obs.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['src'] });
  }

  /* ================= 엔딩 하이라이트 무비 + 크레딧 ================= */
  var movieTimer = null, bgm = null;

  function bgmStart() {
    try {
      var Ctx = audioCtx();
      if (!Ctx) return;
      if (Ctx.state === 'suspended' && Ctx.resume) Ctx.resume();
      var notes = [392, 493.88, 587.33, 493.88, 440, 523.25, 659.25, 523.25];
      var t0 = Ctx.currentTime + 0.1;
      bgm = { nodes: [] };
      for (var r = 0; r < 6; r++) {
        for (var i = 0; i < notes.length; i++) {
          (function (f, t) {
            var osc = Ctx.createOscillator(), g = Ctx.createGain();
            osc.type = 'sine'; osc.frequency.value = f;
            g.gain.setValueAtTime(0.0001, t);
            g.gain.exponentialRampToValueAtTime(0.055, t + 0.35);
            g.gain.exponentialRampToValueAtTime(0.0001, t + 2.4);
            osc.connect(g); g.connect(Ctx.destination); osc.start(t); osc.stop(t + 2.6);
            bgm.nodes.push(osc);
          })(notes[i], t0 + r * 6.4 + i * 0.8);
        }
      }
    } catch (e) {}
  }
  function bgmStop() {
    try { if (bgm && bgm.nodes) bgm.nodes.forEach(function (o) { try { o.stop(); } catch (e) {} }); } catch (e) {}
    bgm = null;
  }

  function chapterOf(age) {
    if (age <= 12) return '1장 · 처음 세상';
    if (age <= 19) return '2장 · 자라나는 날들';
    if (age <= 29) return '3장 · 청춘의 문';
    if (age <= 39) return '4장 · 사랑과 가족';
    if (age <= 54) return '5장 · 일과 삶';
    if (age <= 69) return '6장 · 흔들리는 시간';
    return '마지막 장 · 남은 날들';
  }
  function pickScenes(x) {
    /* 엔딩 회고는 '그 플레이에서 실제로 모달로 보고 선택한 사건'을 그대로 쓴다.
       예전에는 사진첩(알림 기록)에서 나이대별로 한 장씩 뽑아, 플레이 중 본 적 없는
       사건과 다른 그림이 섞였다. 이제는 state46.history 의 shown 기록만 쓴다. */
    var hist = [];
    try {
      hist = (state46(x).history || []).filter(function (r) {
        return r && Number.isInteger(r.art) && ART30[r.art];
      });
    } catch (e) {}
    var played = hist.filter(function (r) { return r.shown; });
    if (!played.length) played = hist;
    var rows = played.map(function (r) {
      return {
        age: r.age,
        year: (x.chart && x.chart.y != null ? x.chart.y + r.age : ''),
        title: r.title,
        art: r.art,
        choice: r.choice,
        text: String(r.text || r.choice || '').replace(/\s+/g, ' ').trim(),
        id: r.id
      };
    }).filter(function (r) { return r.title; });
    if (!rows.length) {
      /* 아주 예전 세이브: 사진첩 기록으로 대신한다. */
      try {
        rows = (life43(x).album || []).filter(function (r) { return r && Number.isInteger(r.art) && ART30[r.art]; })
          .map(function (r) { return { age: r.age, year: v17year ? x.chart.y + r.age : r.year, title: r.title, art: r.art, choice: '', text: String(r.text || ''), id: r.kind }; });
      } catch (e2) {}
    }
    if (!rows.length) return [];

    var IMPORT = /r34Birth|krCareer|r33Date|r33Proposal|r33Marriage|r41ChildPlan|v17Child|r34Layoff|r44Fork|r41Intro|r41Role|mourning|ParentDeath|Widow|ChildDeath|r43Enlist|r43Discharge|r45|r47|retire|graduate|startup/i;
    var picked = [], seen = {};
    function add(r) {
      if (!r) return;
      var k = r.age + '|' + r.art + '|' + (r.title || '');
      if (seen[k]) return;
      seen[k] = 1; picked.push(r);
    }
    rows.filter(function (r) { return IMPORT.test(String(r.id || '')); }).forEach(add);
    var bands = [[0, 12], [13, 19], [20, 29], [30, 39], [40, 54], [55, 69], [70, 120]];
    bands.forEach(function (b) {
      var c = rows.filter(function (r) { return r.age >= b[0] && r.age <= b[1]; });
      if (c.length) add(c[Math.min(c.length - 1, Math.floor(c.length / 2))]);
    });
    add(rows[0]); add(rows[rows.length - 1]);
    picked.sort(function (a, b) { return a.age - b.age; });
    if (picked.length > 14) {
      /* 14장을 넘으면 양 끝을 지키며 고르게 줄인다. */
      var out = [picked[0]], step = (picked.length - 1) / 12;
      for (var q = 1; q < 13; q++) out.push(picked[Math.round(q * step)]);
      out.push(picked[picked.length - 1]);
      picked = out.filter(function (r, i, a) { return i === 0 || r !== a[i - 1]; });
    }
    try { x._scenes49 = picked; } catch (e3) {}
    return picked;
  }

  function artSrc(idx) {
    var src = artAt(idx);
    return src || './assets/art/base/art_112.webp';
  }

  function pillarsText(x) {
    try {
      var q = x.chart;
      var f = function (v) { return v && typeof v.s === 'number' ? (STEMS[v.s] || '') + (BRANCHES[v.b] || '') : ''; };
      return [f(q.year), f(q.month), f(q.day), f(q.hour)].filter(Boolean).join(' ');
    } catch (e) { return ''; }
  }

  function showMovie(x, reason, done, rowsOverride) {
    var rows = rowsOverride && rowsOverride.length ? rowsOverride : pickScenes(x);
    var mv = $('c49movie');
    if (!mv) {
      mv = document.createElement('div');
      mv.id = 'c49movie';
      document.body.appendChild(mv);
    }
    if (!rows.length) { if (done) done(); return; }
    bgmStart();
    var i = 0;
    function frame() {
      if (i >= rows.length) {
        mv.classList.remove('on49');
        bgmStop();
        showCredits(x, reason, done);
        return;
      }
      var r = rows[i];
      var cap = String(r.text || r.choice || '');
      if (!cap && r.choice) cap = '내 선택 · ' + r.choice;
      var srcNow = artSrc(r.art);
      mv.innerHTML =
        '<div class="c49stage"><div class="c49bg" style="background-image:url(\'' + esc(srcNow) + '\')"></div><img src="' + esc(srcNow) + '" alt="' + esc(r.title || '') + '"></div>' +
        '<div class="c49cap"><small>' + esc(chapterOf(r.age)) + ' · ' + esc(r.year || '') + '년 · ' + esc(r.age) + '세</small>' +
        '<b>' + esc(r.title || '한 장면') + '</b>' +
        '<p>' + esc(cap.slice(0, 130)) + '</p></div>' +
        '<div class="c49dots">' + rows.map(function (_, j) { return '<i class="' + (j === i ? 'on' : '') + '"></i>'; }).join('') + '</div>' +
        '<button class="c49skip" id="c49skip">건너뛰기 ▸</button>';
      mv.classList.add('on49');
      var sk = $('c49skip');
      if (sk) sk.onclick = function () { clearTimeout(movieTimer); i = rows.length; frame(); };
      i++;
      movieTimer = setTimeout(frame, 3800);
    }
    frame();
  }

  function showCredits(x, reason, done) {
    var c = $('c49credits');
    if (!c) {
      c = document.createElement('div');
      c.id = 'c49credits';
      c.innerHTML =
        '<div class="c49roll">' +
        '<h1>同命錄</h1><div class="c49sub">같은 사주, 다른 인생</div>' +
        '<div class="c49row"><small>주연</small><b id="c49lead"></b></div>' +
        '<div class="c49row"><small>함께한 사람들</small><b id="c49cast"></b></div>' +
        '<div class="c49row"><small>사주</small><b id="c49pillars"></b></div>' +
        '<div class="c49row"><small>명리 자문</small><b>슬기로운 사주 생활 · 슬사생</b></div>' +
        '<div class="c49row"><small>제작</small><b>동명록 명리당</b></div>' +
        '<div class="c49end" id="c49epi">같은 사주를 타고나도 삶은 한 가지로 정해지지 않습니다.<br>' +
        '이 이야기는 당신이 고른 선택과 곁에 있던 사람들로 완성되었습니다.<br><br>' +
        '한 사람의 가상 생애를 여기에서 덮습니다.<br><small>모든 선택은 가상이며, 사주 해석은 게임의 가설입니다.</small></div>' +
        '</div>' +
        '<button id="c49report" class="gold c49btn">📜 전체 인생 기록 보기</button>' +
        '<button id="c49skipCredits" class="c49skip" style="position:absolute;right:14px;top:14px;z-index:6">건너뛰기 ▸</button>';
      document.body.appendChild(c);
    }
    var lead = $('c49lead'), pil = $('c49pillars'), cast = $('c49cast');
    if (lead) lead.textContent = (x.cfg && x.cfg.nick ? x.cfg.nick : '나') + (x.age != null ? ' · ' + x.age + '세' : '');
    if (pil) pil.textContent = pillarsText(x) || '사주 미상';
    if (cast) {
      var who = [];
      try {
        (x.family || []).forEach(function (f) {
          if (/^(spouse|kid|grand)/.test(f.id || '')) {
            var n = (typeof person43 === 'function') ? person43(f) : (f.role || '가족');
            if (who.indexOf(n) < 0) who.push(n);
          }
        });
      } catch (e) {}
      cast.textContent = who.length ? who.join(' · ') : '혼자 걸어온 길';
    }
    c.classList.add('on49');
    var skc = $('c49skipCredits');
    if (skc) skc.onclick = function () {
      c.classList.remove('on49'); bgmStop();
      try { if (done) done(); } catch (e) {}
    };
    var btn = $('c49report');
    if (btn) {
      btn.classList.remove('on49');
      setTimeout(function () { btn.classList.add('on49'); }, 19000);
      btn.onclick = function () {
        c.classList.remove('on49');
        bgmStop();
        try { if (done) done(); } catch (e) {}
      };
    }
  }

  function hookFinish() {
    if (typeof finish !== 'function') return;
    var base = finish;
    finish = function (reason) {
      var gnow = curG();
      if (!gnow || gnow.ended) return base.apply(this, arguments);
      try {
        CINE.on = false; sync();
        gnow.ended = true;
        try { if (typeof save === 'function') save(); } catch (e) {}
        showMovie(gnow, reason, function () {
          try { base.call(window, reason); } catch (e) {}
        });
        return;
      } catch (e) {}
      return base.apply(this, arguments);
    };
  }

  /* 시작 시 첫 간명지 */
  function hookStart() {
    if (typeof start !== 'function') return;
    var base = start;
    start = function (x) {
      ST.issued = []; ST.lastK = -1; ST.pendingFest = null; ST.cur = null;
      var r = base.apply(this, arguments);
      try {
        var span = daeunSpan(0);
        var gm = gmFor(curG(), span.k || 1);
        setTimeout(function () { try { openGm(gm); } catch (e) {} }, 260);
      } catch (e) {}
      return r;
    };
  }

  /* ================= 초기화 ================= */
  function init() {
    addCSS();
    makeBars();
    hookEventFor();
    hookOpenDecision();
    hookFinish();
    hookStart();
    makeToggle();
    sync();
    kbWatch();
    setInterval(tick, 220);
    // HUD: 간명지 다시 보기
    try {
      var top = document.querySelector('.top');
      if (top) {
        var b = document.createElement('button');
        b.id = 'c49gmBtn';
        b.type = 'button';
        b.textContent = '📜 간명지';
        b.style.cssText = 'font-size:11px;padding:5px 9px;margin-left:6px';
        b.onclick = function () {
          var gnow = curG();
          if (!gnow) { try { openGm(gmFor(curG(), 1)); } catch (e) {} return; }
          var gm = ST.issued[ST.issued.length - 1] || gmFor(gnow, daeunSpan(gnow.age).k || 1);
          openGm(gm);
        };
        top.appendChild(b);
      }
    } catch (e) {}
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  /* QA 데모: ?demo=ending 으로 하이라이트 무비·크레딧만 미리 본다 */
  function demoEnding() {
    if (!/[?&]demo=ending/.test(location.search)) return;
    var rows = [
      { year: 1990, age: 0, art: 0, title: '처음 눈을 뜬 날', text: '부모의 품에서 첫 숨을 쉬었다.' },
      { year: 1997, age: 7, art: 16, title: '첫 등굣길', text: '가방이 어깨에 무거웠다.' },
      { year: 2008, age: 18, art: 32, title: '수능 전야', text: '새벽까지 책장을 넘겼다.' },
      { year: 2012, age: 22, art: 48, title: '첫 출근', text: '명함을 받아 든 손이 떨렸다.' },
      { year: 2015, age: 25, art: 64, title: '인연', text: '낯익은 얼굴이 문을 두드렸다.' },
      { year: 2017, age: 27, art: 80, title: '혼인', text: '작은 예식장이 웃음으로 찼다.' },
      { year: 2019, age: 29, art: 96, title: '아이', text: '울음소리에 집이 채워졌다.' },
      { year: 2026, age: 36, art: 112, title: '자리 이동', text: '낯선 사무실, 같은 책상.' },
      { year: 2038, age: 48, art: 5000, title: '재물 시험', text: '손에 쥔 것과 잃을 것이 함께 걸렸다.' },
      { year: 2049, age: 59, art: 6000, title: '부모의 마지막', text: '병실 창밖으로 해가 졌다.' },
      { year: 2062, age: 72, art: 7000, title: '은퇴', text: '텅 빈 사무실 열쇠를 반납했다.' },
      { year: 2078, age: 88, art: 8000, title: '마지막 인사', text: '창밖의 빛이 조금씩 기울어 간다.' }
    ];
    var fake = { cfg: { nick: '나' }, chart: null, age: 88 };
    try { fake.chart = curG() ? curG().chart : null; } catch (e) {}
    setTimeout(function () { showMovie(fake, '데모 상영', null, rows); }, 400);
  }
  demoEnding();

  window.__c49 = { ST: ST, openGm: openGm, gmFor: gmFor, cine: CINE, sync: sync, isMajor: isMajor, tick: tick, showMovie: showMovie, showCredits: showCredits };
})();
