# 네일요(NAILYO) 소개 웹페이지

## 목적
수원역 아이메카 '네일요' 네일샵 소개 원페이지 사이트.
디자이너·메뉴·가격을 한눈에 보여주고, 네이버 예약으로 이어지게 만든다.

## 매장 기본 정보 (확인 완료, 2026-12-02 사장님 제공)
- 주소: 경기 수원시 팔달구 덕영대로 905 505-A호 (수원역 13번 출구 바로 앞 아이메카 건물)
- 연락처: 0507-1314-2939
- 영업시간: 10:00 – 20:00 (10AM – 8PM)
- 인스타그램 (홈페이지 역할): https://www.instagram.com/nailyo___/ (@nailyo___)
- 미확인: 네이버 예약 링크, 네이버 지도 링크, 디자이너별 예약 링크 → 확인 전까지 네이버 지도 '수원역 네일요' 검색 링크로 임시 연결

## 기술 스택
- HTML + Vanilla JS + HTMX (CDN, `defer`) + Tailwind CSS
- Tailwind는 **CLI로 빌드** (`npx @tailwindcss/cli -i src/input.css -o dist/style.css --minify`), 운영 배포에 CDN Play 스크립트 사용 금지
- 백엔드 없음 (정적 사이트) / 배포: GitHub Pages 또는 Cloudflare Pages
- HTMX는 정적 파티셜만 로드: `hx-get="partials/designers.html"` (API 서버 X)

## 디자인: 70~80년대 레트로 일러스트
- 컬러 (이 5색 + 크림 배경만 사용)
  - 배경 크림 `#F3E9D2` / 글자 초콜릿 `#3B2A20`
  - 머스터드 `#E8A33D` / 번트오렌지 `#D9622B` / 로즈 `#D97B8F` / 틸 `#2A7F7A`
- 폰트: 제목 `Black Han Sans`, 영문 포인트 `Shrikhand`, 본문 `Pretendard` (모두 `display=swap`)
- 일러스트 이미지: `images/` 폴더의 제공 레트로 일러스트 사용
  - `images/hero.webp`: 디자이너 5명 단체 일러스트 (Hero 액자)
  - `images/designer-{id}.webp`: 디자이너 카드 아치 프레임 안 이미지 (shop.json `designers[].photo`)
  - `images/stickers/*.webp`: 로고·손·매니큐어·꽃·반짝이·무지개·해·스탬프 스티커 (투명 배경, 장식용은 `alt=""`)
  - `stickers/logo.webp`는 아래가 잘려 있어 원본 시트 PNG에서 다시 잘라낸 `stickers/logo-full.webp` 사용
  - 디자이너 이미지는 실제 사진이 아니라 일러스트임을 화면에 표기
- 장식 요소 (CSS·인라인 SVG)
  - Hero 뒤 썬버스트(방사형 빛줄기), 3색 레트로 줄무늬 띠
  - 하프톤 도트 (`radial-gradient`), 은은한 종이 질감 (SVG noise, 투명도 5% 이하)
  - 굵은 외곽선 `border-2 border-[#3B2A20]` + 딱딱한 그림자 `shadow-[4px_4px_0_#3B2A20]`
  - 아이콘·평점 스탬프는 인라인 SVG
- 메뉴판: 옛날 다방 메뉴판 느낌, 항목과 가격 사이 점선 리더 (`케어+영양 ······ 20,000`)
- 디자이너 카드: 폴라로이드 또는 아치형 창문 프레임 + 스탬프 모양 평점 배지
- 버튼: 둥근 알약 모양, 누르면 그림자가 줄며 살짝 눌리는 효과
- 기존 캐릭터·브랜드·실제 작품을 따라 그리지 않는다 (오리지널 일러스트만)

## 섹션 구성 (순서 고정)
1. Hero: "네일요 NAILYO", 한 줄 소개(이달의 아트·연장 전문), [네이버 예약하기]
2. 디자이너 선생님 5명 (수아·현경·소현·유리·원장), 소개·태그·평점·예약 버튼
3. 메뉴 & 가격 탭: NAIL / PEDI / OPTION (HTMX로 탭 전환)
4. 이달의 아트 하이라이트 (손 39,000~65,000 / 발 50,000~70,000)
5. 오시는 길 (틸 배경): 3단계 길안내(수원역 → 13번 출구 → 아이메카 505-A호) + 매장 정보 카드(주소·복사 버튼, 영업시간, 전화, 인스타그램) + 네이버 지도/전화/인스타 버튼
6. 모바일 하단 고정 CTA: 예약 / 전화

## 데이터 규칙 (중요)
- 모든 매장 정보는 `data/shop.json` 한 곳에서 관리, 파티셜은 이 파일 기준으로 작성
- 출처: `reference/` 폴더 (desiner.png = 네이버 디자이너 목록, price.png = 공식 메뉴판)
- 가격은 **메뉴판(price.png)이 기준**. 당근 프로필 가격(손젤 29,000~ 등)은 메뉴판과 달라 사용 금지 (`price_conflict_note` 참고)
- 가격 표기 통일: `35,000원`, 여러 단계는 `39,000 / 45,000 / 55,000 / 65,000원`
- 평점·리뷰 수는 바뀌므로 "2026.12 기준" 문구를 같이 표시
- `TODO` 항목(남은 것: 네이버 예약·지도 링크, 디자이너별 예약 링크)은 **지어내지 않는다**. 화면에는 "준비 중" 또는 임시 네이버 검색 링크
- 이미지는 사장님이 제공한 것(`images/`)만 사용

## 핵심 규칙
- **API 키·토큰을 프론트엔드에 넣지 않는다** (이 프로젝트는 키가 필요 없음)
- 지도는 네이버지도 링크 버튼 (지도 API 키 사용 X)
- 모바일 우선 (375px 기준), 그다음 데스크톱
- 변수·파일명은 영어, 화면 문구·주석은 한국어

## 접근성
- 크림 배경 위 글자는 초콜릿색 사용 (대비 4.5:1 이상), 머스터드·로즈 위에 흰 글자 금지
- 장식 SVG·스티커는 `aria-hidden="true"` / `alt=""`, 의미 있는 이미지(로고·디자이너)는 `alt` 필수
- 틸 배경 위 작은 글자는 흰색·크림만 (머스터드 글자 금지)
- 탭: `role="tablist"`, `aria-selected`, 키보드 좌우 이동 지원
- `prefers-reduced-motion` 시 애니메이션 끄기, 포커스 링 항상 보이게

## 최적화
- 폰트: 제목용 폰트는 필요한 글자만 서브셋, 폰트 최대 3종
- 질감·도트는 CSS로 처리 (큰 배경 이미지 X)
- 이미지: WebP, `loading="lazy"`, `width/height` 명시, 1장 200KB 이하
- 첫 화면 아래 섹션은 `hx-trigger="revealed"`로 지연 로드
- 목표: Lighthouse 성능·접근성 90점 이상

## 프로젝트 구조
```
level2_1_vivecording web/
├── CLAUDE.md
├── reference/            # 원본 자료 (desiner.png, price.png)
├── index.html
├── partials/             # menu-nail.html, menu-pedi.html, menu-option.html, designers.html
├── data/shop.json        # 매장 정보 단일 출처
├── scripts/build.mjs     # shop.json → index.html + partials 생성, 제목 폰트 서브셋
├── scripts/serve.mjs     # 로컬 미리보기 (npm run preview → localhost:5173)
├── src/index.template.html # index 템플릿 ({{변수}}, {{img:경로|alt|class|eager}})
├── src/input.css         # Tailwind 입력 + 레트로 디자인 토큰
├── dist/style.css        # 빌드 결과
├── js/main.js            # 탭, 주소 복사 등 최소 JS
└── images/               # 제공 일러스트 (hero, designer-*, stickers/)
```

## 작업 순서 (STEP BY STEP)
1. `data/shop.json` 확인, 남은 TODO(네이버 예약·지도 링크) 채우기 → `npm run build`
2. 폴더 구조 + Tailwind CLI 세팅, 컬러·폰트 토큰 등록
3. 레트로 SVG 일러스트·장식(썬버스트, 줄무늬, 도트) 만들기
4. `index.html` 레이아웃 + Hero
5. 파티셜(디자이너, NAIL/PEDI/OPTION 메뉴) 작성 + HTMX 연결
6. 모바일 CTA, 접근성 점검 → Lighthouse 최적화
7. 배포

## 완료 기준
- shop.json에 TODO 0개, 메뉴판 가격과 화면 가격 100% 일치
- 모바일 첫 화면에서 [예약하기] 버튼이 보임
- Lighthouse 성능·접근성 90+
