/* 동명록 v5.9 검증 — 직급·조사 잔존 오류 0건 확인
   실행: node tools/verify59.js  (저장소 루트 기준) */
const fs = require('fs');
const path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'game', 'index.html'), 'utf8');

function grab(start, endMarker) {
  const i = html.indexOf(start);
  if (i < 0) throw new Error('찾지 못함: ' + start);
  const j = html.indexOf(endMarker, i);
  return html.slice(i, j + endMarker.length);
}

const josaSrc = grab('function josa41(', 'return s+(bat?a:p.split(\'/\')[1]||a);}');
const jobSrc = grab('const JOB41=[', '.map(([id,name,year,age,ability,pay,risk,group])=>({id,name,year,age,ability,pay,risk,group}));');
const titleStart = html.indexOf('function title41(');
const titleSrc = html.slice(titleStart, html.indexOf('\nfunction pay41(', titleStart));

const sandbox = {};
const fn = new Function('sandbox', `
  ${jobSrc};
  function job41(p){return JOB41.find(j=>j.id===p.job41)||JOB41[4]}
  ${josaSrc};
  ${titleSrc};
  sandbox.JOB41 = JOB41; sandbox.title41 = title41; sandbox.josa41 = josa41;
`);
fn(sandbox);

const { JOB41, title41, josa41 } = sandbox;
const fails = [];

/* 1) '~급 상당' 같은 어색한 표현이 남아 있지 않은지 (원문 전체) */
if (/급\s*상당/.test(html)) fails.push("index.html 에 '급 상당' 표현이 남아 있습니다.");

/* 2) 모든 직업 × 직급에서 직책명이 비어 있지 않고 '급 상당'이 없는지 */
const titles = new Set();
for (const job of JOB41) {
  for (let lv = 0; lv <= 8; lv++) {
    const p = { job41: job.id, sex: 'f', age: 50, workState: '재직', level: lv, ability: 50 };
    const t = title41(p, 2020);
    if (!t || typeof t !== 'string') fails.push(`직책 없음: ${job.id} Lv.${lv}`);
    if (/급\s*상당/.test(t)) fails.push(`'급 상당' 잔존: ${job.id} Lv.${lv} → ${t}`);
    if (/[()]/.test(t)) fails.push(`괄호가 남은 직책: ${job.id} → ${t}`);
    titles.add(`${job.id}:${t}`);
  }
}

/* 3) 조사 결합이 받침 규칙과 맞는지 (으로/로, 이/가, 을/를, 은/는, 과/와) */
function hasBatchim(w) {
  const c = w.charCodeAt(w.length - 1);
  if (c >= 0xAC00 && c <= 0xD7A3) return ((c - 0xAC00) % 28) !== 0;
  if (c >= 48 && c <= 57) return /[013678]/.test(w.slice(-1));
  return /[b-df-hj-np-tv-xz]/i.test(w.slice(-1));
}
function hasRieul(w) {
  const c = w.charCodeAt(w.length - 1);
  return c >= 0xAC00 && c <= 0xD7A3 && ((c - 0xAC00) % 28) === 8;
}
const PAIRS = [['으로/로', ['으로', '로']], ['이/가', ['이', '가']], ['을/를', ['을', '를']], ['은/는', ['은', '는']], ['과/와', ['과', '와']]];
for (const word of titles) {
  const w = word.split(':')[1];
  for (const [pair, [withBat, without]] of PAIRS) {
    const out = josa41(w, pair);
    const tail = out.slice(w.length);
    if (!out.startsWith(w)) { fails.push(`조사 결합 오류: ${w} + ${pair} → ${out}`); continue; }
    if (pair === '으로/로') {
      const want = (!hasBatchim(w) || hasRieul(w)) ? '로' : '으로';
      if (tail !== want) fails.push(`'${w}' + ${pair} → '${out}' (기대: ${w}${want})`);
    } else {
      const want = hasBatchim(w) ? withBat : without;
      if (tail !== want) fails.push(`'${w}' + ${pair} → '${out}' (기대: ${w}${want})`);
    }
  }
}

/* 4) 호칭·직업 뒤 조사가 코드에 하드코딩된 자리 (예: role+'이 ') 잔존 확인 */
const HARD = [
  [/\.role\+'이 /g, "role+'이 ' (받침 무시)"],
  [/\.role\+'과 /g, "role+'과 ' (받침 무시)"],
  [/title41\(p,y\)\+'로 /g, "title41+'로 ' (받침 무시)"],
  [/\.job\+'으로 /g, "job+'으로 ' (받침 무시)"],
];
for (const [re, label] of HARD) {
  const m = html.match(re);
  if (m) fails.push(`하드코딩 조사 ${m.length}건: ${label}`);
}

if (fails.length) {
  console.error('실패 ' + fails.length + '건');
  fails.slice(0, 30).forEach(f => console.error(' - ' + f));
  process.exit(1);
}
console.log('통과: 직업 ' + JOB41.length + '종 × 직급 0~8 · 직책 ' + titles.size + '종');
console.log("'급 상당' 잔존 0건 · 조사 결합 오류 0건 · 하드코딩 조사 0건");
