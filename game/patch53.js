/* =====================================================================
   동명록 인생극장 · v5.3
   1) 가족 이름을 관계 호칭으로 (어머니·아버지·아내·남편·아들·딸·손주)
   2) 원화 선택: 조건을 통과한 후보를 생활 시드별로 순환 선택 (800장 활용)
   3) 자녀 구성 '정확 일치' → '화면에 나온 자녀가 실제 가족과 일치'로 완화
   4) 배경 대체로 떨어지기 전에 같은/이웃 장면 원화를 먼저 사용
   ===================================================================== */
(function () {
  'use strict';
  if (typeof META52 === 'undefined' || typeof resolve49 !== 'function' || typeof ART30 === 'undefined') return;

  /* ---------- 1. 이름 → 관계 호칭 ---------- */
  function josa53(w, pair) {
    var s = String(w == null ? '' : w);
    if (!s) return pair.charAt(0);
    var c = s.charCodeAt(s.length - 1), bat = false;
    if (c >= 0xAC00 && c <= 0xD7A3) bat = ((c - 0xAC00) % 28) !== 0;
    else if (c >= 48 && c <= 57) bat = /[013678]$/.test(s);
    if (pair === '이/가') return s + (bat ? '이' : '가');
    if (pair === '은/는') return s + (bat ? '은' : '는');
    if (pair === '을/를') return s + (bat ? '을' : '를');
    if (pair === '과/와') return s + (bat ? '과' : '와');
    if (pair === '으로/로') return s + (bat ? '으로' : '로');
    return s;
  }
  window.josa53 = josa53;

  function kidLabel53(f) {
    var s = (typeof sex42 === 'function' && sex42(f)) || f.sex || (f.profile && f.profile.sex);
    var base = s === 'f' ? '딸' : '아들';
    var x = null;
    try { x = (typeof g !== 'undefined' && g) ? g : null; } catch (e) {}
    if (!x || !x.family) return base;
    var list = x.family.filter(function (k) { return /^kid/.test(k.id || '') && !k.coupleId; })
      .sort(function (a, b) { return (a.age || 0) - (b.age || 0); });
    var same = list.filter(function (k) { return ((typeof sex42 === 'function' && sex42(k)) || k.sex) === s; });
    if (same.length <= 1) return base;
    var me = f.id || '', i = -1;
    for (var j = 0; j < same.length; j++) if (same[j].id === me) { i = j; break; }
    if (i < 0) i = 0;
    if (same.length === 2) return s === 'f' ? (i === 0 ? '첫째 딸' : '둘째 딸') : (i === 0 ? '큰아들' : '작은아들');
    return ['첫째', '둘째', '셋째', '넷째', '다섯째'][i] + ' ' + base;
  }

  /* 연인 후보가 둘 이상이면 성씨 대신 A·B로 구분한다 */
  function loverLabel53(f) {
    var lab = '연인';
    var x = null;
    try { x = (typeof g !== 'undefined' && g) ? g : null; } catch (e) {}
    if (!x || !x.family) return lab;
    function isLover(k) {
      if (!k) return false;
      var id = String(k.id || ''), role = String(k.role || '');
      return id === 'candidate' || /^(meet|candidate|love|intro|manual-partner)/.test(id) || /교제/.test(role);
    }
    var list = x.family.filter(function (k) { return isLover(k) && k.alive !== false; });
    if (list.length < 2) return lab;
    var i = list.indexOf(f);
    if (i < 0) return lab;
    return lab + ' ' + String.fromCharCode(65 + (i % 26));
  }

  function relName53(f) {
    if (!f) return '가족';
    var id = f.id || '', role = f.role || '';
    var s = (typeof sex42 === 'function' && sex42(f)) || f.sex || (f.profile && f.profile.sex);
    if (id === 'self') return '나';
    if (id === 'candidate') return loverLabel53(f);
    if (id === 'mom' || role === '어머니') return '어머니';
    if (id === 'dad' || role === '아버지') return '아버지';
    if (/^spouse|^inlaw/.test(id) || role === '배우자') return s === 'f' ? '아내' : '남편';
    if (/^kid/.test(id) || /자녀/.test(role)) return kidLabel53(f);
    if (/^grand/.test(id) || /손주/.test(role)) return '손주';
    if (/^sib/.test(id) || /형제/.test(role)) return s === 'f' ? '자매' : '형제';
    if (/partner/.test(id) || /동업/.test(role)) return '동업자';
    if (/mentor/.test(id)) return '스승';
    if (/교제/.test(role)) return loverLabel53(f);
    return role || '가족';
  }
  window.relName53 = relName53;
  person43 = relName53;
  if (typeof childName42 === 'function') childName42 = function (f) { return relName53(f); };

  var baseProfile53 = v16profile;
  v16profile = function (x, key, sex, age) {
    var p = baseProfile53(x, key, sex, age);
    try {
      var k = String(key || '');
      if (/^mom/.test(k)) p.name = '어머니';
      else if (/^dad/.test(k)) p.name = '아버지';
      else if (/^kid/.test(k)) p.name = (sex === 'f' ? '딸' : '아들');
      else if (/^(spouse|inlaw|manual-spouse)/.test(k)) p.name = (sex === 'f' ? '아내' : '남편');
      else if (/^grand/.test(k)) p.name = '손주';
      else if (/^sib/.test(k)) p.name = (sex === 'f' ? '자매' : '형제');
      else if (/^(meet|candidate|love|intro|manual-partner)/.test(k)) p.name = '연인';
      else if (/^partner/.test(k)) p.name = '동업자';
      else if (/^mentor/.test(k)) p.name = '스승';
    } catch (e) {}
    return p;
  };

  /* ---------- 1-b. 호칭에 성씨가 붙는 오표기 제거 ---------- */
  /* '최연인·강아내·박아들'처럼 관계 호칭 앞에 성씨가 붙은 이름을 호칭으로 되돌리고,
     관계가 바뀐 사람(연인 → 배우자)의 이름도 현재 관계에 맞춘다. */
  var RLWORD53 = '연인|아내|남편|아들|딸|어머니|아버지|배우자|손주|형제|자매|동업자|스승|가족|보호자|자녀|사람|나';
  var ROLEONLY53 = new RegExp('^(' + RLWORD53 + ')$');
  var CORRUPT53 = new RegExp('^[가-힣](' + RLWORD53 + ')$');
  function syncNames53(x) {
    var who = x;
    if (!who) { try { who = (typeof g !== 'undefined' && g) ? g : null; } catch (e) { who = null; } }
    if (!who || !who.family || !who.family.length) return;
    for (var i = 0; i < who.family.length; i++) {
      var f = who.family[i], p = f && f.profile;
      if (!p || !p.name) continue;
      var nm = String(p.name), m = CORRUPT53.exec(nm);
      if (m) p.name = m[1];
      else if (!ROLEONLY53.test(nm)) continue;
      var want = relName53(f);
      if (want && p.name !== want) p.name = want;
    }
  }
  window.syncNames53 = syncNames53;

  /* ---------- 2. 원화 메타 보정 ---------- */
  var A53 = {
    /* 같은 그림을 다른 맥락에서도 쓸 수 있게 태그 보강 */
    add: {
      33: ['childhood'], 34: ['childhood'],
      14: ['old'], 102: ['old'], 5027: ['old'], 6021: ['old'], 8014: ['old'],
      9434: ['old'], 9436: ['old'], 5053: ['old'],
      108: ['reunion'], 109: ['reunion'], 45: ['reunion'],
      9362: ['market'], 55: ['market'], 8023: ['familybiz'], 9360: ['familybiz'], 9352: ['familybiz'], 6058: ['familybiz'],
      12: ['office'], 13: ['office'], 56: ['office'], 6003: ['office'], 8082: ['office'], 8022: ['office'], 8080: ['office'],
      5040: ['education'], 9556: ['desk'], 19: ['art'], 23: ['art'],
      9558: ['move'],
      98: ['care'], 8015: ['farewell'], 9009: ['farewell'], 9501: ['farewell'], 9502: ['farewell'],
      9500: ['bereaved'], 8022: ['office'],
      9226: ['walk'], 49: ['conflict'], 8035: ['memory', 'home'], 7002: ['memory'], 7003: ['memory'], 8036: ['memory'], 8037: ['memory'], 8038: ['memory'], 9570: ['memory'], 9571: ['memory'], 9612: ['memory'], 9613: ['memory'], 9567: ['home'], 9612: ['home'], 9613: ['home'], 9533: ['history'], 9357: ['history'], 7016: ['history'], 7018: ['history'], 7019: ['history'], 9568: ['home'], 9569: ['home'], 90: ['date'], 9608: ['debt', 'crisis'], 8071: ['walk'], 9572: ['walk'],
      7013: ['desk', 'letter'], 5055: ['desk'], 96: ['desk'], 97: ['desk'], 5040: ['education', 'letter'], 9556: ['desk', 'letter'], 7009: ['letter'], 6028: ['letter'],
      6027: ['memory'], 6028: ['memory'], 7003: ['memory'], 9568: ['memory'], 9569: ['memory'],
      6043: ['birth'], 6013: ['birth'], 8004: ['birth'], 8075: ['birth'], 9557: ['childhood'], 9579: ['childhood'],
      32: ['childhood']
    },
    /* 나이·연대 조건이 실제 그림보다 좁게 잡힌 것들 */
    set: {
      33: { lo: 0, hi: 9, fy: 1990, ty: 2035 },
      34: { lo: 0, hi: 9, fy: 1990, ty: 2035 },
      19: { ty: 2035 }, 23: { ty: 2035 },
      110: { ty: 2035 }, 111: { ty: 2035 },
      5040: { hi: 62, ty: 2035 },
      7013: { lo: 45, hi: 100 },
      9556: { lo: 20, hi: 60, ty: 2035 },
      8022: { lo: 25, hi: 58 },
      9374: { s: '*', lo: 20, hi: 82, ty: 2035 },
      9598: { s: '*', lo: 20, hi: 82, ty: 2035 },
      8056: { ty: 2035, lo: 7, hi: 14 },
      9584: { lo: 2, hi: 7 },
      9567: { lo: 5, hi: 12, needChild: null },
      59: { lo: 22, hi: 56 },
      32: { ty: 1996, lo: 0, hi: 2 },
      6043: { lo: 0, hi: 1 }, 6013: { lo: 0, hi: 1 }, 8004: { lo: 0, hi: 1 }, 8075: { lo: 0, hi: 1 },
      98: { lo: 25, hi: 62 }, 99: { lo: 25, hi: 62 }, 79: { lo: 25, hi: 62 },
      8015: { lo: 25, hi: 62 }, 9361: { lo: 22, hi: 62 }, 9495: { lo: 22, hi: 62 }, 8109: { lo: 22, hi: 62 },
      9009: { lo: 20, hi: 62 }, 9500: { lo: 20, hi: 62 }, 9501: { lo: 20, hi: 64 }, 9502: { lo: 22, hi: 64 },
      8013: { lo: 25, hi: 60 },
      89: { pair: null, loss: 'parent', lo: 55, hi: 92 },
      29: { solo: null, pair: 5, pl: 18, ph: 45 },
      9550: { level: null, hi: 82 }, 9533: { level: null, hi: 82 }, 9357: { level: null, hi: 82 }, 9535: { level: null, hi: 82 }, 7016: { hi: 82 }, 7018: { hi: 82 }, 7019: { hi: 82 },
      8: { hi: 70 }, 9: { hi: 70 }, 38: { hi: 72 }, 39: { hi: 72 }, 9026: { hi: 75 },
      5014: { hi: 72 }, 5015: { hi: 72 }, 5007: { hi: 72 },
      9227: { rural: 1 }, 9506: { rural: 1 }, 9228: { rural: 1 }, 9229: { rural: 1 }, 6025: { rural: 1 },
      7001: { rural: 1 }, 9031: { rural: 1 }, 9041: { rural: 1 }, 9531: { rural: 1 }, 7016: { rural: 1 },
      7017: { rural: 1 }, 7018: { rural: 1 }, 9526: { rural: 1 }, 9053: { rural: 1 }, 9612: { rural: 1 }, 9613: { rural: 1 },
      9600: { rural: 1, fy: 1900, ty: 1978 }, 9601: { rural: 1, fy: 1900, ty: 1982 },
      9602: { fy: 1960, ty: 1992 }, 9603: { fy: 1965, ty: 1995 },
      9614: { rural: 1 },
      6013: { lo: 0, hi: 1 }
    },
    /* 키워드 조건이 너무 좁아 사실상 잠든 원화: 점수 선호로만 남긴다 */
    soft: [9374, 9598, 8019, 8074, 8056, 8022, 8080, 7013, 9556, 6021, 8014, 9500, 6003, 6058, 8071, 8042, 8020],
    /* 아이가 주인공인 0~1세 장면을 위해 같은 그림에 다른 나이대 규칙을 하나 더 둔다 */
    extra: [
      { n: 6043, t: ['childhood'], s: '*', lo: 0, hi: 1, fy: 1980, ty: 2075, pair: 3, pl: 20, ph: 48, label: '신생아를 품은 두 부모' },
      { n: 8004, t: ['childhood'], s: '*', lo: 0, hi: 1, fy: 1990, ty: 2075, pair: 3, pl: 22, ph: 48, label: '부부 신생아' },
      { n: 32, t: ['childhood'], s: '*', lo: 0, hi: 2, fy: 1950, ty: 2035, pair: 3, pl: 20, ph: 48, label: '보호자가 아기를 돌보는 순간' }
    ]
  };

  /* ---------- 2-b. 새로 그린 원화 9600~9614 ---------- */
  var NEW53 = [9600, 9601, 9602, 9603, 9604, 9605, 9606, 9607, 9608, 9609, 9610, 9611, 9612, 9613, 9614, 9615, 9616, 9617, 9618, 9620, 9621, 9622, 9623, 9624, 9625, 9626, 9627, 9628, 9629, 9630, 9631];
  for (var n53i = 0; n53i < NEW53.length; n53i++) {
    var nn = NEW53[n53i];
    ART30[nn] = './assets/art/batch15/art_' + nn + '.webp';
    try { imgs30[nn] = new Image(); } catch (e) {}
  }
  var NEWMETA53 = [
    { n: 9600, t: ['birth', 'childhood'], s: 'm', lo: 0, hi: 2, fy: 1900, ty: 1990, pair: 3, pl: 20, ph: 48, label: '1960년대 어머니와 아기' },
    { n: 9601, t: ['birth', 'childhood'], s: 'f', lo: 0, hi: 2, fy: 1900, ty: 1995, pair: 3, pl: 20, ph: 48, label: '1960년대 어머니와 딸' },
    { n: 9602, t: ['childhood', 'home'], s: 'm', lo: 2, hi: 8, fy: 1900, ty: 1990, solo: 1, label: '1960년대 골목의 남자아이' },
    { n: 9603, t: ['childhood', 'home'], s: 'f', lo: 2, hi: 8, fy: 1900, ty: 1995, solo: 1, label: '1960년대 방 안의 여자아이' },
    { n: 9604, t: ['bereaved', 'farewell'], s: '*', lo: 26, hi: 70, fy: 1935, ty: 1992, loss: 'parent', label: '부모의 장례' },
    { n: 9605, t: ['care', 'illness', 'bereaved'], s: '*', lo: 24, hi: 62, fy: 1955, ty: 1998, loss: 'parent', label: '병상의 어머니를 지키는 시간' },
    { n: 9606, t: ['date', 'proposal'], s: '*', lo: 20, hi: 42, fy: 1920, ty: 1975, pair: 5, pl: 20, ph: 44, label: '1930~60년대의 만남' },
    { n: 9607, t: ['budget', 'debt', 'crisis'], s: 'm', lo: 28, hi: 68, fy: 1955, ty: 1998, solo: 1, label: '1970년대 장부를 보는 남성' },
    { n: 9608, t: ['letter', 'budget', 'old'], s: 'f', lo: 62, hi: 96, fy: 1990, ty: 2045, solo: 1, label: '노년 여성의 편지와 장부' },
    { n: 9609, t: ['art', 'school', 'education'], s: '*', lo: 8, hi: 17, fy: 1920, ty: 2035, solo: 1, label: '무대를 꿈꾸는 아이' },
    { n: 9610, t: ['move', 'independent', 'home'], s: 'm', lo: 22, hi: 50, fy: 2000, ty: 2045, solo: 1, label: '새 집의 이삿짐' },
    { n: 9611, t: ['letter', 'memory'], s: 'f', lo: 30, hi: 68, fy: 1970, ty: 2040, solo: 1, label: '편지를 읽는 여성' },
    { n: 9612, t: ['school', 'childhood'], s: 'm', lo: 6, hi: 13, fy: 1901, ty: 1968, solo: 1, label: '옛 마을의 등굣길 소년' },
    { n: 9613, t: ['school', 'childhood'], s: 'f', lo: 6, hi: 13, fy: 1901, ty: 1968, solo: 1, label: '옛 마을의 등굣길 소녀' },
    { n: 9614, t: ['birth', 'childhood'], s: 'm', lo: 0, hi: 2, fy: 1901, ty: 1958, pair: 3, pl: 20, ph: 45, label: '1920년대 아버지와 아기' },
    { n: 9615, t: ['bereaved', 'farewell'], s: 'm', lo: 10, hi: 28, fy: 1935, ty: 2000, loss: 'parent', label: '소년의 부모 장례' },
    { n: 9616, t: ['move', 'home'], s: '*', lo: 45, hi: 80, fy: 1985, ty: 2040, pair: 1, pl: 40, ph: 82, label: '중년 부부의 이사' },
    { n: 9617, t: ['budget', 'debt', 'crisis'], s: 'm', lo: 64, hi: 96, fy: 1995, ty: 2045, solo: 1, label: '노년 남성의 장부' },
    { n: 9618, t: ['bereaved', 'farewell'], s: '*', lo: 4, hi: 14, fy: 1935, ty: 2005, loss: 'parent', label: '아이의 부모 장례' },
    { n: 9620, t: ['conflict', 'mentor', 'letter'], s: '*', lo: 22, hi: 58, fy: 1995, ty: 2045, solo: 0, label: '친구와의 진지한 대화' },
    { n: 9621, t: ['budget', 'debt', 'crisis'], s: 'm', lo: 40, hi: 72, fy: 1955, ty: 1998, solo: 1, label: '1960년대 마을 사무소의 장부' },
    { n: 9622, t: ['move', 'home', 'independent'], s: 'm', lo: 58, hi: 90, fy: 1995, ty: 2045, solo: 1, label: '노년 남성의 새 집' },
    { n: 9623, t: ['move', 'home'], s: 'f', lo: 58, hi: 90, fy: 1995, ty: 2045, solo: 1, label: '노년 여성의 새 집' },
    { n: 9624, t: ['birth', 'childhood'], s: 'm', lo: 0, hi: 2, fy: 1965, ty: 1992, pair: 3, pl: 20, ph: 45, urban: 1, label: '1970년대 아파트의 어머니와 아기' },
    { n: 9625, t: ['birth', 'childhood'], s: 'f', lo: 0, hi: 2, fy: 1975, ty: 1998, pair: 3, pl: 20, ph: 45, urban: 1, label: '1980년대 아파트의 어머니와 딸' },
    { n: 9626, t: ['childhood', 'home'], s: 'm', lo: 3, hi: 7, fy: 1978, ty: 2002, solo: 1, urban: 1, label: '1980년대 골목의 남자아이' },
    { n: 9627, t: ['childhood', 'home'], s: 'f', lo: 3, hi: 7, fy: 1978, ty: 2002, solo: 1, urban: 1, label: '1980년대 골목의 여자아이' },
    { n: 9628, t: ['birth', 'childhood'], s: 'm', lo: 0, hi: 3, fy: 1925, ty: 1968, pair: 3, pl: 20, ph: 45, label: '1930년대 한옥 마당의 어머니와 아들' },
    { n: 9629, t: ['birth', 'childhood'], s: 'f', lo: 0, hi: 4, fy: 1925, ty: 1970, pair: 3, pl: 20, ph: 45, label: '1940년대 한옥방의 딸과 어머니' },
    { n: 9630, t: ['childhood', 'home', 'education'], s: '*', lo: 5, hi: 12, fy: 1930, ty: 1975, solo: 0, label: '1950년대 한옥방에서 공부하는 아이들' },
    { n: 9631, t: ['market', 'home'], s: '*', lo: 20, hi: 85, fy: 1995, ty: 2045, solo: 1, label: '시장에서 장을 보는 손' }
  ];
  for (var ni = 0; ni < NEWMETA53.length; ni++) META52.push(NEWMETA53[ni]);

  /* 2050년대 이후를 사는 삶도 지금과 같은 생활 장면으로 이어진다.
     (연대를 특정하는 소품이 있는 원화는 제외) */
  for (var q53 = 0; q53 < META52.length; q53++) {
    var qm = META52[q53];
    if (qm.safe || !qm.ty || qm.ty < 2030 || (qm.fy || 0) < 1968) continue;
    if (/년대|옛|전쟁|타자기|CRT|비디오|호롱|등잔|주판|삐삐|흑백/.test(qm.label || '')) continue;
    qm.ty = 2115;
  }

  var M = META52, byTag = {}, byN = {};
  for (var i = 0; i < M.length; i++) {
    var r = M[i];
    if (r.safe) { byN[r.n] = r; continue; }
    if (A53.add[r.n]) for (var ai = 0; ai < A53.add[r.n].length; ai++) { var tg = A53.add[r.n][ai]; if (r.t.indexOf(tg) < 0) r.t.push(tg); }
    if (A53.set[r.n]) for (var k in A53.set[r.n]) r[k] = A53.set[r.n][k];
    if (A53.soft.indexOf(r.n) >= 0) r.softText = 1;
    byN[r.n] = r;
  }
  for (var ei = 0; ei < A53.extra.length; ei++) {
    var ex = A53.extra[ei];
    M.push(ex); byN[ex.n] = byN[ex.n] || ex;
  }
  for (var mi = 0; mi < M.length; mi++) {
    var mm = M[mi];
    if (mm.safe || !mm.t) continue;
    for (var tj = 0; tj < mm.t.length; tj++) {
      var key = mm.t[tj];
      if (!byTag[key]) byTag[key] = [];
      if (byTag[key].indexOf(mm) < 0) byTag[key].push(mm);
    }
  }
  var SAFE = M.filter(function (x) { return x.safe; });
  var COUPLE = ['wedding', 'childbirth', 'date', 'proposal', 'conflict', 'divorce', 'planchild', 'dual'];
  var NEAR = {
    education: ['school', 'desk'], school: ['education'], desk: ['office', 'education'], office: ['desk'],
    market: ['familybiz'], contract: ['office'], jobsearch: ['desk', 'office'], layoff: ['office'],
    returnwork: ['office', 'jobsearch'], art: ['desk'], doctor: ['care'], mentor: ['desk'],
    celebrate: ['home'], dual: ['home'], gift: ['budget'], budget: ['debt'], debt: ['budget', 'crisis'],
    crisis: ['debt', 'budget'], fraud: ['debt'], care: ['illness'], illness: ['care'],
    bereaved: ['farewell'], farewell: ['bereaved', 'old'], old: ['memory', 'walk', 'retire'],
    memory: ['old', 'walk'], walk: ['old'], retire: ['old'], wedding: ['proposal'],
    proposal: ['date', 'wedding'], date: ['proposal'], conflict: ['divorce'], divorce: ['conflict'],
    childbirth: ['birth', 'planchild'], planchild: ['childbirth'], birth: ['childbirth'],
    childhood: ['school'], childcare: ['childhood'], grandchild: ['childhood'],
    move: [], independent: ['away'], away: ['independent', 'studyaway'],
    studyaway: ['selfstudy'], selfstudy: ['studyaway'], posting: ['away'],
    reunion: ['away'], letter: ['memory'], military: ['enlist'],
    selfmilitary: ['military', 'enlist'], enlist: ['military'], discharge: ['military'], history: [],
    graduation: ['school'], familybiz: ['market']
  };

  function compRole(f, actor) {
    if (!f) return 0;
    if (f.id === 'candidate') return 5;
    if (f.id === 'self') { if (actor && actor.id === 'self') return 0; return role49(actor) === 1 ? 1 : 3; }
    return role49(f) || 7;
  }
  /* 자녀가 실제 가족과 맞으면 통과. 화면에 나오지 않은 다른 자녀는 문제 삼지 않는다. */
  function kidsOk53(m, c) {
    if (!m.kids) return true;
    var pool = (c.cs || []).filter(function (f) { return f.alive && !f.departed; });
    if (pool.length < m.kids.length) return false;
    var used = [];
    for (var i = 0; i < m.kids.length; i++) {
      var k = m.kids[i], hit = -1;
      for (var q = 0; q < pool.length; q++) {
        if (used[q]) continue;
        var f = pool[q];
        var fs = (typeof sex42 === 'function' && sex42(f)) || f.sex;
        if ((k[0] === '*' || fs === k[0]) && f.age >= k[1] && f.age <= k[2]) { hit = q; break; }
      }
      if (hit < 0) return false;
      used[hit] = 1;
    }
    return true;
  }
  function textHit53(m, c, o) {
    if (!m.text) return false;
    var txt = [c.e && c.e.title, c.e && c.e.story, c.e && c.e.body, o && o.choice].filter(Boolean).join(' ');
    try { return new RegExp(m.text).test(txt); } catch (e) { return true; }
  }
  function ok53(m, c, o, relax, nearTags) {
    if (!m || !m.t || !ART30[m.n] || m.use === 0 || m.safe) return false;
    if (nearTags) { var hit = false; for (var z = 0; z < m.t.length; z++) if (nearTags.indexOf(m.t[z]) >= 0) { hit = true; break; } if (!hit) return false; }
    else if (m.t.indexOf(c.tag) < 0) return false;
    var lo = (m.lo == null ? 0 : m.lo), hi = (m.hi == null ? 110 : m.hi);
    if (c.age < lo || c.age > hi) return false;
    if (m.fy && c.year < m.fy) return false;
    if (m.ty && c.year > m.ty) return false;
    if (m.s && m.s !== '*' && c.sex !== m.s) return false;
    if (c.regionIndex === 5) return false;
    if (m.urban && c.regionIndex === 0) return false;
    if (m.rural && c.regionIndex !== 0) return false;
    if (m.level && (!relax || !relax.level) && m.level.indexOf(c.level) < 0) return false;
    if (m.level && c.rich53 && m.level.indexOf('low') >= 0 && m.level.indexOf('high') < 0) return false;
    if (m.job && (!relax || !relax.job)) { var jk = null; try { jk = jobKind49(c); } catch (e) {} if (jk !== m.job) return false; }
    if (o && o.declined && ['date', 'proposal', 'wedding', 'childbirth'].indexOf(c.tag) >= 0) return false;
    if (m.loss) {
      var lk = lossKind53(c);
      if (lk === 'any') {
        var okLoss = false;
        try {
          if (m.loss === 'spouse' && typeof widow48 === 'function' && widow48(c.x)) okLoss = true;
          else if (m.loss === 'parent') okLoss = (c.x.family || []).some(function (f) { return (f.id === 'mom' || f.id === 'dad') && (!f.alive || f.departed); });
          else if (m.loss === 'child') okLoss = (c.x.family || []).some(function (f) { return /^kid/.test(f.id || '') && (!f.alive || f.departed); });
        } catch (e2) {}
        if (!okLoss) return false;
      } else if (m.loss !== lk) return false;
    }
    var nkids = (c.cs || []).filter(function (f) { return f.alive && !f.departed; }).length;
    if (m.needChild && c.age >= 19 && nkids === 0) return false;
    if (m.needGrand && (c.age < 45 || nkids === 0)) return false;
    if (m.exclude && c.e && m.exclude.indexOf(c.e.id) >= 0) return false;
    if (m.exact && (!c.e || m.exact.indexOf(c.e.id) < 0)) return false;
    if (m.text && !(relax && relax.text) && !textHit53(m, c, o)) return false;
    if (m.kids) { if (!kidsOk53(m, c)) return false; }
    else if (m.pair) {
      var f = c.second;
      /* 소개·고백·갈등 장면은 상대가 아직 상태에 없어도 두 사람 구도로 표현한다. */
      if (!f && ['date', 'proposal', 'conflict'].indexOf(c.tag) >= 0 && (m.pair === 1 || m.pair === 5)) return true;
      if (!f) return false;
      var cr = compRole(f, c.actor);
      if (c.tag === 'birth' && m.pair === 1 && cr === 3) cr = 1;
      /* 교제 상대와의 갈등·결혼 장면은 배우자 구도의 원화로도 표현한다. */
      if (cr === 5 && m.pair === 1 && ['conflict', 'date', 'proposal', 'wedding'].indexOf(c.tag) >= 0) cr = 1;
      if (cr !== m.pair) return false;
      if (m.pl != null && (f.age < m.pl || f.age > m.ph)) return false;
      var fsx = (typeof sex42 === 'function' && sex42(f)) || f.sex;
      if (m.ps && m.ps !== '*' && fsx !== m.ps) return false;
    } else if (m.solo === 1) {
      if (c.third) return false;
      if (c.second && !c._par53) return false;
    }
    if (COUPLE.indexOf(c.tag) >= 0 && c.second && !m.pair && !m.kids) return false;
    return true;
  }
  function lossKind53(c) {
    var t = (c.e && (c.e.title || '')) || '';
    if (/배우자|아내|남편/.test(t)) return 'spouse';
    if (/어머니|아버지|부모|모친|부친|노모/.test(t)) return 'parent';
    if (/자녀|아들|딸/.test(t)) return 'child';
    if (c.target) { var r = role49(c.target); if (r === 1) return 'spouse'; if (r === 2) return 'child'; if (r === 3) return 'parent'; }
    return 'any';
  }
  function hash53(s) {
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return ((h >>> 0) % 10000) / 10000;
  }
  function recentGap53(x, n) { return (x._recent53 && x._recent53[n] != null) ? x.age - x._recent53[n] : 999; }
  function usedCount53(x, n) { return (x._used53 && x._used53[n]) || 0; }
  function score53(m, c, x, o) {
    var s = 100;
    if (m.exact) s += 140;
    if (m.text && textHit53(m, c, o)) s += 70;
    if (m.job) s += 30;
    if (m.kids) s += 55;
    if (m.pair) s += 45;
    if (m.solo === 1) s += 20;
    var ctr = ((m.lo == null ? 0 : m.lo) + (m.hi == null ? 110 : m.hi)) / 2;
    s += Math.max(0, 24 - Math.abs(c.age - ctr) * 0.55);
    if (m.fy && m.ty) { var yctr = (m.fy + m.ty) / 2, w = m.ty - m.fy; s += Math.max(0, 14 - Math.abs(c.year - yctr) * (w > 25 ? 0.10 : 0.45)); }
    if (m.s && m.s !== '*') s += 10;
    if (m.level && m.level.indexOf(c.level) >= 0) s += 8;
    if ((c.tag === 'bereaved' || c.tag === 'farewell') && /영정|장례|조문|묘소|상복/.test(m.label || '')) s += 70;
    if (c.tag === 'bereaved' && /병상|임종/.test(m.label || '')) s += 8;
    var lab53 = m.label || '';
    if (c.tag === 'school' || c.tag === 'education') {
      if (/졸업|진로|교문|캠퍼스|취업|면접|책상|공부|시험/.test(lab53)) s += 26;
      if (/연인|데이트|키스|웃는 두 사람|마주 앉은 두 청년/.test(lab53)) s -= 55;
    }
    if (c.tag === 'wedding' && /결혼식|혼례|예식|신부|신랑/.test(lab53)) s += 40;
    if (c.tag === 'childbirth' && /신생아|출산|아기를 안|아기를 품/.test(lab53)) s += 35;
    if (c.tag === 'military' || c.tag === 'enlist' || c.tag === 'discharge') { if (/군복|입영|제대|전역|군인/.test(lab53)) s += 35; }
    if (c.tag === 'move' && /이사|이삿짐|아파트|주택|새 집/.test(lab53)) s += 35;
    if (c.shop53) {
      if (/제빵|주방|요리사|작업장|공장|선반/.test(lab53)) s -= 70;
      if (/시장|가게|좌판|상인|장보|채소|분식/.test(lab53)) s += 45;
    }
    var gap = recentGap53(x, m.n);
    if (gap <= 3) s -= 150; else if (gap <= 7) s -= 80; else if (gap <= 15) s -= 30;
    var sgap = (x._shown53 && x._shown53[m.n] != null) ? x.age - x._shown53[m.n] : 999;
    if (sgap <= 3) s -= 300; else if (sgap <= 7) s -= 140; else if (sgap <= 15) s -= 50;
    if (usedCount53(x, m.n) === 0) s += 24;
    s -= Math.min(40, usedCount53(x, m.n) * 6);
    s += 52 * hash53(String(x.cfg && x.cfg.seed || '') + '#' + m.n + '#' + c.tag + '#' + Math.floor((c.year || 0) / 4) + '#' + Math.round((c.age || 0) / 3));
    return s;
  }
  function gather53(c, nearTags) {
    var out = [], seen = {};
    var tags = nearTags || [c.tag];
    for (var i = 0; i < tags.length; i++) {
      var arr = byTag[tags[i]] || [];
      for (var j = 0; j < arr.length; j++) { var m = arr[j]; if (seen[m.n + ':' + arr.join]) continue; if (seen[m.n]) continue; seen[m.n] = 1; out.push(m); }
    }
    return out;
  }
  function best53(c, x, o, nearTags, relax, pen, skipRecent) {
    var pool = gather53(c, nearTags), best = null, bs = -1e9;
    for (var i = 0; i < pool.length; i++) {
      var m = pool[i];
      if (!ok53(m, c, o, relax, nearTags)) continue;
      if (skipRecent && recentGap53(x, m.n) <= 4) continue;
      var s = score53(m, c, x, o) - pen;
      if (s > bs) { bs = s; best = m; }
    }
    return best ? { m: best, s: bs } : null;
  }
  function pick53(c, x, o) {
    var n53 = NEAR[c.tag] || null;
    if (c.tag === 'move' && (c.year < 2000 || c.age >= 62)) n53 = ['home', 'budget'];
    if (c.tag === 'debt' && c.year < 1960) n53 = ['budget', 'crisis'];
    if (c.tag === 'art' && c.age <= 17 && c.age >= 9) n53 = ['school', 'childhood'];
    var stages = [
      [null, {}, 0], [null, { text: 1 }, 34], [null, { job: 1 }, 44], [null, { text: 1, job: 1 }, 70],
      [n53, {}, 105], [n53, { text: 1 }, 130], [n53, { job: 1 }, 140]
    ];
    for (var i = 0; i < stages.length; i++) {
      var st = stages[i];
      if (!st[0] && i >= 4) continue;
      if (st[0] && !st[0].length) continue;
      var hit = best53(c, x, o, st[0], st[1], st[2], true);
      if (hit) return hit;
    }
    for (var j = 0; j < 4; j++) {
      var st2 = stages[j];
      var hit2 = best53(c, x, o, null, st2[1], st2[2], false);
      if (hit2) return hit2;
    }
    return null;
  }
  function mark53(x, n) {
    if (!x._recent53) x._recent53 = {};
    if (!x._used53) x._used53 = {};
    x._recent53[n] = x.age;
    x._used53[n] = (x._used53[n] || 0) + 1;
  }
  function cap53(c, label) {
    var q = c.cp || {};
    var cast = (q.cast || []).map(function (f) { return f.name + ' ' + f.age + '세'; }).join(' · ');
    var t = (c.e && c.e.title) || '현재의 생활';
    var line = t + ' · ' + (q.year || c.year) + '년' + (cast ? ' · ' + cast : '');
    if (label) line += ' · ' + label;
    return line;
  }

  var memo53 = new WeakMap();
  var baseResolve53 = resolve49;
  resolve49 = function (x, e, tag, target, outcome) {
    var baseKey = x.age + '|' + x.phase + '|' + ((e && e.id) || '') + '|' + (tag || '') + '|' + (target ? (target.id || '') : '');
    var key = baseKey + '|' + ((outcome && outcome.choice) || '');
    var store = memo53.get(x);
    if (store && store[key]) return store[key];
    /* 선택 결과 화면에서도 모달에 떠 있던 그림을 그대로 이어 쓴다. */
    if (outcome && !outcome.declined && x._prev53 && x._prev53[baseKey]) {
      if (!store) { store = {}; memo53.set(x, store); }
      store[key] = x._prev53[baseKey];
      return store[key];
    }
    var out;
    try {
      var c = visual49Context(x, e, tag, target, outcome);
      /* 어린 시절 장면에는 함께 서 있는 부모를 세운다(원화의 부모·자녀 구도 활용) */
      if (c && !c.second && c.actor && c.actor.id === 'self') {
        var tg53 = c.tag;
        var fam53 = (x.family || []).filter(function (f) { return f.alive && !f.departed && f.home && !away43(f); });
        var sp53 = fam53.filter(function (f) { return /^spouse/.test(f.id || ''); })[0];
        var par53 = fam53.filter(function (f) { return f.id === 'mom' || f.id === 'dad'; })[0];
        var add53 = null;
        if (['graduation', 'enlist', 'discharge', 'away', 'studyaway', 'selfstudy', 'posting', 'independent'].indexOf(tg53) >= 0) add53 = par53;
        else if (['wedding', 'proposal', 'childbirth', 'planchild', 'date'].indexOf(tg53) >= 0) add53 = sp53 || x.candidate || null;
        else if (['move', 'home', 'retire', 'old', 'memory', 'farewell'].indexOf(tg53) >= 0) add53 = sp53;
        if (add53) {
          c.second = add53; c.secondRole = role49(add53) || 1; c._par53 = 1;
          c.cp.cast = (c.cp.cast || []).concat([{ id: add53.id, name: relName53(add53), age: age49(add53.age), sex: sex42(add53) || add53.sex, role: add53.role, home: !!add53.home }]);
        }
      }
      if (c && !c.second && c.actor && c.actor.id === 'self' && x.age <= 12 && ['childhood', 'home', 'school', 'education'].indexOf(c.tag) >= 0) {
        var fam = x.family || [];
        var par = fam.filter(function (f) { return (f.id === 'mom' || f.id === 'dad') && f.alive && !f.departed && f.home && !away43(f); })[0];
        if (par) {
          c.second = par; c.secondRole = 3; c._par53 = 1;
          c.cp.cast = (c.cp.cast || []).concat([{ id: par.id, name: relName53(par), age: age49(par.age), sex: sex42(par) || par.sex, role: par.role, home: !!par.home }]);
        }
      }
      try {
        var nw53 = 0;
        try { nw53 = (typeof net === 'function') ? net(x) : (x.cash || 0); } catch (e0) { nw53 = x.cash || 0; }
        c.rich53 = nw53 > 300000000;
        c.poor53 = nw53 < 30000000;
      } catch (e1) {}
      try { c.shop53 = /장보|시장|가게|좌판/.test(((c.e && c.e.title) || '') + ' ' + ((c.e && c.e.body) || '')); } catch (eS) { c.shop53 = false; }
      window.__lastC53 = c;
      var pick = pick53(c, x, outcome);
      if (pick) {
        mark53(x, pick.m.n);
        out = { art: pick.m.n, text: cap53(c, pick.m.label), tag: c.tag, plate: false, kind49: 'painting',
          context: Object.assign({}, c.cp, { source: 'painting', visualId: pick.m.n, artDescription: pick.m.label }) };
      } else {
        out = baseResolve53(x, e, tag, target, outcome);
      }
    } catch (err) {
      out = baseResolve53(x, e, tag, target, outcome);
    }
    if (!store) { store = {}; memo53.set(x, store); }
    store[key] = out;
    if (!outcome) {
      if (!x._prev53) x._prev53 = {};
      x._prev53[baseKey] = out;
      try { if (out && Number.isInteger(out.art)) { if (!x._shown53) x._shown53 = {}; x._shown53[out.art] = x.age; } } catch (e5) {}
    }
    return out;
  };

  window.__score53 = function (n, c) { var g_cur = null; try { g_cur = (typeof g !== 'undefined') ? g : null; } catch (e0) {} var m = null; for (var i = 0; i < META52.length; i++) if (META52[i].n === n) { m = META52[i]; break; } return m ? { ok: ok53(m, c, null, null, null), s: score53(m, c, g_cur, null) } : 'no-meta'; };
  window.__ok53 = function (n, c) { var m = null; for (var i = 0; i < META52.length; i++) if (META52[i].n === n) { m = META52[i]; break; } return m ? ok53(m, c, null, null, null) : 'no-meta'; };
  window.__dbg53 = function (c) {
    var pool = gather53(c, null), out = [];
    for (var i = 0; i < pool.length; i++) { var m = pool[i]; out.push({ n: m.n, ok: ok53(m, c, null, null), label: m.label, lo: m.lo, hi: m.hi, fy: m.fy, ty: m.ty }); }
    return out;
  };


  /* ---------- 3-b. 새로 늘린 일상 사건의 장면 태그 ---------- */
  try {
    var baseTag53 = tag49;
    tag49 = function (x, e) {
      var id = (e && e.id) || '';
      if (/^r46FlowMarket/.test(id)) return 'market';
      if (/^r46FlowStudy/.test(id)) return 'education';
      if (/^r46FlowHealth/.test(id)) return 'illness';
      if (/^r46FlowLetter/.test(id)) return 'letter';
      if (/^r46FlowMusic/.test(id)) return 'art';
      if (/^r46FlowGrand/.test(id)) return 'grandchild';
      if (/^r46FlowFriend/.test(id)) return 'reunion';
      if (/^r46FlowRepair|^r46FlowGarden|^r46FlowNeighbors/.test(id)) return 'home';
      return baseTag53(x, e);
    };
  } catch (e53b) {}

  /* ---------- 3-c. 자산과 주거 상태의 동기화 ---------- */
  function fixHome53(x) {
    if (!x) return;
    var nw = 0;
    try { nw = (typeof net === 'function') ? net(x) : ((x.cash || 0) + (x.invest || 0) - (x.debt || 0)); } catch (e) { nw = (x.cash || 0) - (x.debt || 0); }
    if (x.housing === 'homeless' && nw > 150000000) x.housing = 'small';
    else if (x.housing === 'shelter' && nw > 300000000) x.housing = 'normal';
    else if (x.housing === 'small' && nw > 800000000) x.housing = 'normal';
  }
  try {
    var baseRender53 = render;
    render = function () { try { fixHome53(g); } catch (e) {} try { syncNames53(g); } catch (e2) {} return baseRender53(); };
  } catch (eR) {}

  /* ---------- 4. 같은 사건의 잦은 반복 완화 ---------- */
  try {
    var baseEventFor53 = eventFor;
    eventFor = function (x) {
      try { syncNames53(x); } catch (eN) {}
      var e = baseEventFor53(x);
      try {
        /* 집을 잃은 뒤 자산이 회복되면 거처 상태도 함께 회복한다. */
        var nwH = 0;
        try { nwH = (typeof net === 'function') ? net(x) : (x.cash || 0); } catch (eH) { nwH = x.cash || 0; }
        if (x.housing === 'homeless' && nwH > 150000000) x.housing = 'small';
        else if (x.housing === 'shelter' && nwH > 300000000) x.housing = 'normal';
        else if (x.housing === 'small' && nwH > 800000000) x.housing = 'normal';
        if (e && e.id === 'krHistory') {
          if (x.age - (x._lastKr53 == null ? -99 : x._lastKr53) < 6) return quiet46(x, '시대의 변화를 지켜보며 한 해를 보냈다.');
          x._lastKr53 = x.age;
        }
        if (e && e.id === 'v16Home') {
          if (x.age - (x._lastHome53 == null ? -99 : x._lastHome53) < 5) return quiet46(x, '살고 있는 집에서 한 해를 보냈다.');
          x._lastHome53 = x.age;
        }
        if (e && e.id === 'v16Recovery') {
          if (x.age - (x._lastRec53 == null ? -99 : x._lastRec53) < 5) return quiet46(x, '다시 일어설 준비를 하며 한 해를 보냈다.');
          x._lastRec53 = x.age;
        }
      } catch (err) {}
      return e;
    };
  } catch (e53) {}

})();
