# 동명록 인생극장 · 원화/게임 분리 배포

`https://ianchoi2222.github.io/dongmyeongrok/game/` — 루트의 사주 리포트 웹앱과 별개로 동작하는 게임 빌드입니다.
루트 파일은 건드리지 않았고, 이 폴더의 파일만 추가했습니다.

## 구성

| 경로 | 내용 | 수량 | 활성 / hold |
|---|---|---|---|
| `index.html` | 게임 본체 (원화 base64 제거, 1.2MB) | 1 | — |
| `cinema49.js` | 시네마·간명지·낙관·하이라이트 무비 레이어 | 1 | — |
| `assets/art/base/` | `ART30[0..119]` 기본 원화 120 + `portrait42_*` 10 + `portrait49_*` 14 + `crop49_*` 9 | 153 | 153 / 0 |
| `assets/art/batch01/` | 5000번대 (`ART50_BATCH`, 5000–5057) | 58 | 44 / 14 |
| `assets/art/batch02/` | 6000번대 (`ART502_BATCH`, 6000–6078) | 79 | 46 / 33 |
| `assets/art/batch03/` | 7000번대 (`ART503_BATCH`, 7000–7021) | 22 | 17 / 5 |
| `assets/art/batch04/` | 8000번대 (`ART504_BATCH`, 8000–8111) | 112 | 42 / 70 |
| `assets/art/batch07_08/` | 후보 64장 + `manifest.json` (ID 미부여, 전량 hold) | 64 | 0 / 64 |
| `assets/ui/ganmyeong_paper.webp` | 한지 간명지 배경 (800px) | 1 | — |
| `assets/catalog.json` | 전체 488장 메타데이터·폴더별 수량·해상도·hold·9천번대 부착 안내 | — | — |

합계: **등록 원화 424장(활성 302 / hold 122) + 후보 64장**, 이미지 용량 약 22MB, push 총량 약 25MB.

## 파일명 규칙
- `base/art_000.webp … art_119.webp` — 숫자가 `ART30` 인덱스.
- `base/crop49_4096.webp` — `V49_CROPS` id.
- `base/portrait42_m0.webp`, `base/portrait49_child_m.webp` — 초상 객체 키.
- `batchNN/art_5000.webp` 식으로 **id 그대로** 파일명에 남겨 `ART30[id]` 와 1:1 대응.

## 규격
- 전부 WebP (VP8/VP8L), 투명도 없음. `<img src>` 로 바로 사용.
- 기본 원화: 640×478·416×233·350×260·302×302 등 원본 크기 그대로.
- 6000/7000번대: 356×264, 328×230 부근. 8000번대: 416×233, 414×231 부근.
- batch07_08 후보: 1448×1086 원본 20장 + 297~308×488~531 세로 크롭 26장 + 358~404×312~370 크롭 18장.
- base64 는 모두 `./assets/art/...` 상대 경로로 치환. 남은 `data:` 는 게임이 실행 중 만드는 SVG 장면뿐.

## 나머지 289장 붙이는 방법
manifest 기준 `prior_reported_total 467`, `provisional_total 511`, `remaining 289`, `mapping_complete false`.
5000/6000/7000/8000 블록이 모두 찼으므로 **9000번대**를 새로 연다.

1. 후보를 `assets/art/batch05/art_9000.webp…` 로 저장.
2. `index.html` 에 `const ART505_BATCH=[{n:9000,src:"./assets/art/batch05/art_9000.webp"},…]` + `for(const v of ART505_BATCH){ART30[v.n]=v.src;imgs30[v.n]=new Image();}`.
3. `const ART505_META=[{n,tags:[…],sex,lo,hi,fromYear,toYear,hold?,job?,level?,text?}]` → `ART505_RULES` → `add49(...)` 등록 (기존 배치와 동일 패턴).
4. `resolve49` 후킹에서는 `v.context.artDescription` 만 남기고 **화면 본문에 삽화 이름을 덧붙이지 않는다** (이번 배포에서 제거함).
5. 같은 sha256 · 같은 그림은 배치 간 dedup 후 hold.

## 배포 확인
- `gh api repos/Ianchoi2222/dongmyeongrok/pages` → `build_type: legacy`, `source: main /`
- 게임: `/game/` 200, 이미지 `assets/art/base/art_000.webp` 200.
