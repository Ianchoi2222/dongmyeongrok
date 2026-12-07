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
    '#gmWrap49{position:fixed;inset:0;z-index:96;display:none;align-items:center;justify-content:center;padding:16px;background:rgba(6,8,13,.84)}',
    '#gmWrap49.on49{display:flex}',
    '.gmscroll49{width:min(760px,96vw);max-height:88vh;overflow:auto;transform-origin:top center;animation:gmUnroll49 .85s cubic-bezier(.2,.9,.2,1) both}',
    '@keyframes gmUnroll49{0%{transform:scaleY(.04) translateY(-8%);opacity:.2}55%{transform:scaleY(1.02) translateY(0);opacity:1}100%{transform:scaleY(1);opacity:1}}',
    '.gmpaper49{position:relative;padding:36px 58px 26px 104px;border-radius:3px;background-size:cover;background-position:center;color:#3a2b1e;' +
      'box-shadow:0 24px 60px rgba(0,0,0,.6),inset 0 0 60px rgba(120,90,50,.18);font-family:\'Nanum Myeongjo\',\'Noto Serif KR\',Batang,serif}',
    '.gmhead49{font-size:23px;font-weight:900;letter-spacing:.5px;border-bottom:1px solid rgba(90,60,30,.35);padding-bottom:8px}',
    '.gmsub49{font-size:12px;color:#6a5238;margin:8px 0 14px;letter-spacing:.4px}',
    '.gmbody49 p{margin:0 0 10px;font-size:15px;line-height:1.75;text-shadow:0 1px 0 rgba(255,255,255,.35)}',
    '.gmfoot49{display:flex;align-items:flex-end;justify-content:space-between;gap:14px;margin-top:16px}',
    '.gmsign49{font-size:11px;color:#7a5f42;letter-spacing:.3px}',
    '.gmstamp49{position:relative;width:104px;height:104px;flex:0 0 auto;opacity:0;transform:scale(2.4) rotate(-22deg);filter:drop-shadow(0 2px 3px rgba(0,0,0,.25))}',
    '.gmstamp49.strike49{animation:gmStamp49 .42s cubic-bezier(.3,1.6,.4,1) forwards}',
    '@keyframes gmStamp49{0%{opacity:0;transform:scale(2.4) rotate(-22deg)}55%{opacity:1;transform:scale(.94) rotate(-9deg)}100%{opacity:1;transform:scale(1) rotate(-8deg)}}',
    '.gmwrap49.strike49 .gmscroll49{animation:gmShake49 .3s ease-out}',
    '@keyframes gmShake49{0%{transform:translateY(0)}30%{transform:translateY(3px)}60%{transform:translateY(-2px)}100%{transform:translateY(0)}}',
    '.gmhint49{margin-top:10px;text-align:center;font-size:10px;color:#8a7358;opacity:.8}',
    /* ---------- 예언 적중 배지 ---------- */
    '.gmhitbadge49{display:inline-block;margin:-2px 0 10px;padding:5px 12px;border-radius:999px;font-weight:900;font-size:13px;' +
      'color:#2a1a09;background:linear-gradient(180deg,#f4d79a,#d9ac5c);box-shadow:0 3px 10px rgba(217,172,92,.35);letter-spacing:.3px}',
    '.gmhitline49{font-size:12px;color:#c9b48a;margin:0 0 10px}',
    /* ---------- 영화관 화면 ---------- */
    '#c49bars{position:fixed;left:0;right:0;top:0;bottom:0;pointer-events:none;z-index:60;display:none}',
    'body.cinema49 #c49bars{display:block}',
    '#c49bars:before,#c49bars:after{content:"";position:fixed;left:0;right:0;height:6.5vh;background:#000;transition:height .4s}',
    '#c49bars:before{top:0;box-shadow:0 1px 0 rgba(255,255,255,.06)}',
    '#c49bars:after{bottom:0;box-shadow:0 -1px 0 rgba(255,255,255,.06)}',
    'body.cinema49 .app{padding-top:7vh;padding-bottom:7.5vh}',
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
    'body.cinema49 #decisionModal{position:fixed;inset:0;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:10px;padding:0 3vw 8vh;' +
      'background:linear-gradient(180deg,rgba(0,0,0,.30),rgba(0,0,0,.82));overflow:auto}',
    'body.cinema49 #decisionModal .modalTop{width:min(900px,94vw);display:flex;justify-content:space-between;align-items:center;color:#cbb894}',
    'body.cinema49 #decisionModal .modalFoot{width:min(900px,94vw);display:flex;flex-direction:column;gap:8px}',
    'body.cinema49 #decisionModal #modalStory{background:transparent;border:0;padding:0;margin:6px 0 0;text-shadow:0 1px 6px rgba(0,0,0,.8)}',
    'body.cinema49 #decisionModal .modalPaper{position:relative;width:min(900px,94vw);margin:0;background:linear-gradient(180deg,rgba(9,11,16,.92),rgba(9,11,16,.84));' +
      'color:#f7efdf;border:1px solid rgba(230,197,118,.35);border-radius:12px;box-shadow:0 10px 40px rgba(0,0,0,.7);max-height:46vh;overflow:auto;padding:16px 20px}',
    'body.cinema49 #decisionModal .modalPaper:before{content:"同命錄";position:absolute;top:-22px;left:18px;font:700 11px serif;letter-spacing:3px;color:rgba(230,197,118,.7)}',
    'body.cinema49 #decisionModal #modalTitle{font:700 19px/1.4 \'Nanum Myeongjo\',Batang,serif;color:#f2dfb4}',
    'body.cinema49 #decisionModal #modalStory{font-size:14.5px;line-height:1.8;color:#ece2ce}',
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
    '#c49movie:after{content:"";position:absolute;left:0;right:0;bottom:0;height:42vh;background:linear-gradient(180deg,rgba(0,0,0,0),rgba(0,0,0,.55) 45%,rgba(0,0,0,.92));pointer-events:none;z-index:1}',
    '#c49movie .c49stage img{width:100%;height:100%;object-fit:contain;animation:c49mv 3.2s ease-out both;transform-origin:55% 45%}',
    '@keyframes c49mv{from{transform:scale(1.02)}to{transform:scale(1.16)}}',
    '#c49movie .c49cap{position:absolute;left:0;right:0;bottom:8.5vh;padding:0 8vw;text-align:center;color:#f8f1e1;text-shadow:0 2px 12px rgba(0,0,0,.95);z-index:2}',
    '#c49movie .c49cap small{display:block;color:#d9c08a;font-size:12px;letter-spacing:2px;margin-bottom:6px}',
    '#c49movie .c49cap b{font:700 24px/1.4 \'Nanum Myeongjo\',Batang,serif;display:block;margin:2px 0 4px}',
    '#c49movie .c49cap p{margin:8px auto 0;max-width:760px;font-size:14px;line-height:1.7;color:#e7dcc6}',
    '#c49movie .c49dots{position:absolute;left:0;right:0;bottom:3vh;display:flex;gap:6px;justify-content:center;z-index:2}',
    '#c49movie .c49dots i{width:6px;height:6px;border-radius:50%;background:rgba(255,255,255,.25)}',
    '#c49movie .c49dots i.on{background:#e6c576}',
    '#c49movie .c49skip{position:absolute;right:14px;top:12px;z-index:3;font-size:12px;padding:6px 12px;background:rgba(0,0,0,.5);color:#d9cdb4;border:1px solid rgba(255,255,255,.25);border-radius:999px}',
    '#c49credits{position:fixed;inset:0;z-index:125;display:none;background:radial-gradient(ellipse at 50% 30%,#141a26,#05070a 70%);color:#f2e9d8;overflow:hidden}',
    '#c49credits.on49{display:block}',
    '#c49credits .c49roll{position:absolute;left:0;right:0;top:100%;padding:0 8vw;text-align:center;animation:c49roll 16s linear forwards}',
    '@keyframes c49roll{from{transform:translateY(0)}to{transform:translateY(-160%)}}',
    '#c49credits h1{font:900 44px/1.2 \'Nanum Myeongjo\',Batang,serif;letter-spacing:6px;color:#f0d9a6;margin:0 0 6px}',
    '#c49credits .c49sub{color:#b9a685;letter-spacing:4px;font-size:12px;margin-bottom:28px}',
    '#c49credits .c49row{margin:14px 0}',
    '#c49credits .c49row small{display:block;color:#a08c6c;letter-spacing:3px;font-size:11px;margin-bottom:4px}',
    '#c49credits .c49row b{font-size:18px;letter-spacing:1px;color:#f4ead6}',
    '#c49credits .c49end{margin-top:26px;color:#cbb894;font-size:13px;line-height:1.9}',
    '#c49credits .c49btn{position:absolute;left:50%;bottom:8vh;transform:translateX(-50%);z-index:3;opacity:0;pointer-events:none;transition:opacity .6s}',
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

  function gmFor(x, wantK) {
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
      '<div class="gmfoot49"><span class="gmsign49">' + esc(SIGN) + '</span>' +
      '<span class="gmstamp49" id="gmStamp49">' + STAMP + '</span></div>' +
      '<div class="gmhint49">화면을 누르면 접힙니다</div></div></div>';
    document.body.appendChild(w);
    w.addEventListener('click', function () { w.classList.remove('on49'); });
    return w;
  }

  function openGm(gm) {
    if (!gm) return;
    var w = gmOverlay(), st = $('gmStamp49');
    $('gmHead49').textContent = '📜 ' + gm.ganji + ' 대운 간명지';
    $('gmSub49').textContent = '제 ' + gm.k + ' 대운 · ' + gm.start + '세 ~ ' + gm.end + '세 · ' + gm.tone;
    $('gmBody49').innerHTML = String(gm.lines).split('. ').map(function (s) {
      s = s.trim(); if (!s) return '';
      return '<p>' + esc(s.replace(/\.$/, '')) + '.</p>';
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

  function pickScenes(x) {
    var rows = [];
    try {
      var st = state46(x);
      if (st && st.farewell && st.farewell.photos && st.farewell.photos.length) rows = st.farewell.photos.slice(0);
    } catch (e) {}
    if (!rows.length) {
      try { rows = (life43(x).album || []).filter(function (r) { return r.art != null; }).slice(-12); } catch (e) {}
    }
    rows = rows.filter(function (r) { return r && r.art != null; });
    if (rows.length > 12) {
      var out = [], step = (rows.length - 1) / 11;
      for (var i = 0; i < 12; i++) out.push(rows[Math.round(i * step)]);
      rows = out;
    }
    return rows;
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
      mv.innerHTML =
        '<div class="c49stage"><img src="' + esc(artSrc(r.art)) + '" alt="' + esc(r.title || '') + '"></div>' +
        '<div class="c49cap"><small>' + esc(r.year || '') + '년 · ' + esc(r.age) + '세</small>' +
        '<b>' + esc(r.title || '한 장면') + '</b>' +
        '<p>' + esc(String(r.text || r.choice || '').slice(0, 120)) + '</p></div>' +
        '<div class="c49dots">' + rows.map(function (_, j) { return '<i class="' + (j === i ? 'on' : '') + '"></i>'; }).join('') + '</div>' +
        '<button class="c49skip" id="c49skip">건너뛰기 ▸</button>';
      mv.classList.add('on49');
      var sk = $('c49skip');
      if (sk) sk.onclick = function () { clearTimeout(movieTimer); i = rows.length; frame(); };
      i++;
      movieTimer = setTimeout(frame, 3000);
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
        '<div class="c49row"><small>사주</small><b id="c49pillars"></b></div>' +
        '<div class="c49row"><small>명리 자문</small><b>슬기로운 사주 생활 · 슬사생</b></div>' +
        '<div class="c49row"><small>제작</small><b>동명록 명리당</b></div>' +
        '<div class="c49end">한 사람의 가상 생애를 여기에서 덮는다.<br>' + '모든 선택은 가상이며, 사주 해석은 게임의 가설입니다.</div>' +
        '</div>' +
        '<button id="c49report" class="gold c49btn">📜 전체 인생 기록 보기</button>';
      document.body.appendChild(c);
    }
    var lead = $('c49lead'), pil = $('c49pillars');
    if (lead) lead.textContent = (x.cfg && x.cfg.nick ? x.cfg.nick : '나') + (reason ? ' · ' + reason : '');
    if (pil) pil.textContent = pillarsText(x) || '사주 미상';
    c.classList.add('on49');
    var btn = $('c49report');
    if (btn) {
      btn.classList.remove('on49');
      setTimeout(function () { btn.classList.add('on49'); }, 6500);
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
        setTimeout(function () { try { openGm(gm); } catch (e) {} }, 700);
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
