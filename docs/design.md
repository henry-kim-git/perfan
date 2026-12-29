# 디자인 시스템과 레퍼런스

전체 테마는 이전 버전(perfan-legacy)의 따뜻한 종이 톤을 잇고, 페이지마다 레퍼런스 사이트를 정해 구조와 상호작용을 최대한 비슷하게 따라 한 뒤 사이트 성격에 맞게 바꿨다. 값은 모두 `web/src/app/globals.css`의 `@theme`이 원본이다.

## 토큰

Tailwind v4 `@theme`에 시맨틱 이름으로 정의하고 컴포넌트는 값을 직접 쓰지 않는다. 색 대비는 `web/src/lib/color-contrast.test.ts`가 글자·바탕 14쌍을 AA(4.5:1)로 검사한다.

### 색

| 토큰 | 값 | 용도 |
|---|---|---|
| `bg` / `surface` | `#eeeae4` / `#f7f4ef` | 페이지 바탕 / 카드·패널 |
| `fg` / `muted` | `#222222` / `#626262` | 본문 / 보조 글자 |
| `border` | `#d6d0c6` | 구분선 |
| `active` / `active-light` | `#133d0a` / `#8fd17a` | 활성 탭·링크 / 투명 헤더 위 활성 |
| `point` | `#b8335a` | 포인트(활성 메뉴, 미공개 배지) |
| `score-bottom` → `score-top` | `#b53b2f` `#d9752b` `#c99a1c` `#3f7d2a` `#2f5fa8` | 점수 5구간 배지 |
| `gold-deep` / `gold` / `gold-light` | `#7a5f26` / `#b08d4a` / `#e6d6a3` | 랜딩 거울 프레임 몰딩 |
| `prose` / `prose-strong` | `#35312b` / `#1a1814` | 블로그 본문 |

### 타입 스케일

폰트는 Pretendard 하나(KS X 1001 서브셋을 unicode-range 4개로 분할). 크기는 320px부터 TV까지 `clamp()`로 흐르게 한다.

| 토큰 | 범위 | 줄 높이 | 쓰임 |
|---|---|---|---|
| `caption` | 12 → 16px | 1.4 | 메타, 캡션 |
| `body` | 15 → 22px | 1.7 | 일반 본문 |
| `title` | 20 → 40px | 1.3 | 카드·섹션 제목 |
| `heading` | 28 → 72px | 1.15 | 배너 타이틀 |
| `display` | 44 → 256px | 0.95 | 큰 숫자·표지 |
| `post-title` | 32 → 48px | 1.25 | 글 제목 |
| `prose` / `prose-h2` / `prose-h3` | 17 / 30 / 24px | 1.6 / 1.55 / 1.6 | 글 본문, 소제목 |

본문 계열은 `--prose-scale`로 1920px 이상 1.15배, 2560px 이상 1.35배 키운다.

### 간격·레이아웃

| 토큰 | 값 | 용도 |
|---|---|---|
| `gutter` | `clamp(1rem, 0.4rem + 3vw, 6rem)` | 좌우 여백 |
| `section` / `chapter` | `clamp(4rem…14rem)` / `clamp(3rem…6.5rem)` | 구획 간격 |
| `container-prose` / `content` / `wide` / `tv` | 740 / 1280 / 1920 / 2560px | 본문 폭 / 일반 / 와이드 / TV |
| `header` | 60px (1920px 이상 68px) | 고정 헤더 높이 |
| `frame` | `clamp(0.375rem…1.125rem)` | 랜딩 프레임 링 두께 |
| 브레이크포인트 | `3xl` 1920px, `4xl` 2560px | Tailwind 기본에 추가 |

### 모션

| 토큰 | 값 | 쓰임 |
|---|---|---|
| `ease-out-expo` | `cubic-bezier(0.16, 1, 0.3, 1)` | 빠르게 시작해 길게 감속(진입) |
| `ease-soft` | `cubic-bezier(0.22, 1, 0.36, 1)` | 헤더·메뉴 전환 |
| `ease-gentle` | `cubic-bezier(0.45, 0, 0.2, 1)` | 랜딩 hover 아치→사각형 |

복잡한 모션(채널 전환)은 anime.js를 동적 import로 지연 로드하고, 단순한 진입은 WAAPI로 돌린다. `prefers-reduced-motion`이면 모두 끈다.

## 레퍼런스 한눈에

각 페이지는 레퍼런스 사이트의 UI/UX를 최대한 비슷하게 따라 만든 뒤, 불편했던 점과 사이트 성격에 맞는 부분을 직접 바꿔 완성했다.

| 페이지 | 레퍼런스 | 주로 가져온 것 |
|---|---|---|
| 공통 테마 | [perfan-legacy V1](https://perfectplan.netlify.app/)·[V2](https://perfanv2.vercel.app/) | 종이 톤, 번호 nav, 텍스트 로고, 글자 reveal·nav hover flip 모션 |
| 랜딩 | [Codrops Fullscreen Clip Animation](https://fullscreen-clip-animation.webflow.io/) | 타원→사각형 클립이 화면으로 펼쳐지는 toggle 전환 |
| Blog 목록 | [여기어때 기술 블로그](https://techblog.gccompany.co.kr/), [Stripe](https://stripe.com/) | 배너+가로 탭+2열→3열 카드 / 카드 한 장에 담긴 글, 느린 hover |
| Blog 상세 | [토스 기술 블로그](https://toss.tech/article/securities-ml-platform) | 타이포그래피 체계(강조·제목 위계·섹션 분리·이미지 배치) |
| Music 목록 | [Album of the Year 레이블 페이지](https://www.albumoftheyear.org/label/1583-tinashe-music-inc/) | 앨범/싱글 필터, 정렬, 커버+곡 정보+점수 |
| Music 상세 | [Album of the Year 앨범 페이지](https://www.albumoftheyear.org/album/1919866-tinashe-popstar.php) | 참여자·장르·바이브 등 듣지 않고도 보는 지표, 추천 목록 |
| About | perfan-legacy V1 [about](https://perfectplan.netlify.app/about.html)·V2 | 문단 사이사이 이미지, 분위기 |
| 관리자 | 없음 | 가장 단순하고 입력하기 편한 폼 |

초기 기획에서 velog(블로그)와 Album of the Year(음악)를 레퍼런스로 정했고, 화면을 만들 때 위 페이지들로 구체화했다. 포트폴리오 구상 단계에서는 Codrops·Stripe 외에 여러 포트폴리오·기업 사이트를 모았으나, 포트폴리오는 이후 About 한 페이지로 방향을 바꿨고 구체적인 반영 지시는 위 사이트들에서만 나왔다.

## 페이지별 분석

### 공통: perfan-legacy 테마

- **가져온 것**: 따뜻한 종이 톤 바탕과 진한 초록 활성 색, `01 About` 식 번호 nav, 텍스트 로고, legacy의 글자 reveal·nav hover flip 모션(GSAP → anime.js로 옮김).
- **바꾼 것**: 색을 CSS 변수 토큰으로 묶고 포인트 색을 AA 대비로 진하게(`#b8335a`), 스타일을 styled-components에서 Tailwind v4로, 레이아웃을 320px부터 TV(3840px)까지 반응형으로 확장.

### 랜딩 — Codrops Fullscreen Clip Animation

- **가져온 것**: 버튼을 누를 때마다 클립 영역이 타원에서 사각형으로 바뀌며 화면 전체로 펼쳐지는 toggle effect. 모양이 바뀌는 속도, 이미지가 커질 때 잠깐 번쩍이는 효과, 눕혀진 글자가 하나씩 서는 모션까지 따라 했다.
- **커스텀**:
  - 타원 대신 **아치형 금빛 거울 액자**로 재해석. 프레임은 이미지가 아니라 CSS 레이어(몰딩·안쪽 띠·유리)라 해상도마다 아치 모양이 맞고, hover의 아치→사각형이 `--frame-radius` 하나로 움직인다. 이미지가 프레임보다 한 단 들어가 보이는 안쪽 그림자도 더했다.
  - 흰 flash 대신 **대각선 거울 glint**(오른쪽 위→왼쪽 아래)가 지나가며 딤·문구가 같이 사라진다.
  - 풀스크린을 거쳐 배너로 줄어드는 morph 대신 **액자가 예상 배너 위치로 바로 커져** 도착 페이지 배너와 이어진다(꺾임이 급작스럽다는 피드백). 프레임은 이미지와 같이 커지다 화면 밖으로 밀려난다.
  - 모바일(1023px 이하)은 아치 대신 위 모서리만 둥근 사각형으로 바꾸고, 클릭하면 **나머지 두 액자가 접힌 뒤** 확장한다.
  - 진입은 이미지 zoom+fade, 진입이 끝나기 전 hover·클릭 잠금, 클릭 영역은 액자로 한정, 로고 hover 때 PERF·AN 사이가 벌어지며 PERFECT+PLAN으로 펼침. 소개 문구는 Perfect+Plan의 역설이라는 사이트 성격을 반영해 줄였다.

### Blog 목록 — 여기어때 기술 블로그 + Stripe

- **가져온 것(여기어때)**: 큰 배너, 그 아래 가로 메뉴 탭, 탭에 해당하는 글 카드. 카드는 처음 2열이다가 4개 아래로는 한 행 3열. 전체와 카테고리를 구분하는 UI도 여기를 참고했다.
- **가져온 것(Stripe)**: 글 하나가 카드 한 장에 모두 담기고, 오른쪽 위 "전체보기" 같은 화살표로 클릭하고 싶게 만드는 hover, 부드럽고 느린 transition.
- **커스텀**:
  - 탭을 눌러도 레이아웃은 그대로 두고 **글 영역만 교체**(레퍼런스는 레이아웃이 확 바뀜).
  - **전체 탭은 맨 왼쪽에 고정**하고 구분선 뒤부터 가로 스크롤(레퍼런스는 맨 오른쪽), 탭은 sticky. 모바일은 스크롤바를 숨기고 오른쪽을 옅은 그라데이션으로 가려 더 있음을 알린다.
  - 썸네일을 둥글게, 카드 안 이미지 대신 **썸네일을 카드 배경으로 깔고 제목과 닿는 부분을 그라데이션으로 투명하게**.
  - 날짜와 읽는 시간을 구분선으로 분리, 3일 이내는 "N일 전", 태그 클릭 시 해당 태그 글 목록, 글마다 스켈레톤 로딩.

### Blog 상세 — 토스 기술 블로그

- **가져온 것**: 글이 어떻게 강조되고, 제목이 어떻게 나뉘고, 섹션이 어떻게 분리되고, 이미지가 어디에 어떤 방식으로 들어가는지를 모두 분석해 타이포그래피 토큰과 `.prose` 규칙으로 옮겼다(본문 17px/1.6, 740px 폭, 소제목 위계, 이미지 캡션). 이 규칙은 글 작성 스킬(`write-post`)에도 반영된다.
- **커스텀**: 읽기 진행 바, 현재 헤딩을 표시하는 sticky 목차, 밝은 코드 블록, 배경을 준 표, 뒤로가기 버튼, 이전/다음 글(한쪽만 있으면 1열 가로 버튼, 제목 2줄 제한과 글자 수 제한), 헤딩 앵커.

### Music 목록 — Album of the Year (레이블 페이지)

- **가져온 것**: 상단 앨범/싱글 필터와 정렬 옵션, 곡마다 커버+곡 정보+평가 정보를 함께 보여주는 목록.
- **커스텀**: 블로그처럼 **무한 스크롤**·카드별 로딩 UI·비슷한 hover, 검색(`/` 키, 아티스트 클릭 검색), 연도 필터, Top picks 가로 줄, 커버 그리드/리스트 전환. 점수는 100점 만점 한 숫자와 5구간 색 배지로 줄였고, 카드 대표색 글로우는 같은 커버를 블러해서 만든다. 커버 위에는 그라데이션을 얹지 않는다. 드롭다운·검색창은 시스템 UI가 테마와 어긋나 직접 만들었다.

### Music 상세 — Album of the Year (앨범 페이지)

- **가져온 것**: 참여자, 곡의 여러 장르, 바이브처럼 **곡을 듣지 않고도 평가를 가늠할 수 있는 지표**와 외부 사이트로 이어지는 링크.
- **커스텀**: 블로그처럼 상단 뒤로가기, 1~2줄의 짧은 평론, 하단의 **추천 평론 한 줄 가로 스크롤**, MusicBrainz로 참여자·장르를 채우는 관리자 입력, 태그를 "바이브"로 표시, Apple Music 링크.

### About — perfan-legacy + 나 중심 한 페이지

- **가져온 것**: legacy 두 사이트의 분위기와, 문단만 이어지지 않고 사이사이 이미지가 들어가는 구성.
- **커스텀**: 회사 사례를 이름·수치와 함께 공개하기 부담스러워 상세 포트폴리오는 빼고 소개·일하는 방식·연혁만 둔다. **가로 연혁**은 최신이 왼쪽에 오고 선이 화면 끝까지 이어져 과거가 더 있다는 느낌을 주며, 회사 태그(깃발)를 누르면 기간·역할 박스 하나가 바뀐다. 얼굴 사진 대신 선 일러스트로 통일했고, 연락처 그림은 legacy의 움직이는 SVG를 참고해 종이비행기 선 일러스트로 시도했다가, 연락처를 푸터로 옮기며 그림은 뺐다.

### 관리자

- 특정 레퍼런스 없이 가장 단순하면서 폼 입력이 편하게: 밑줄 탭, 카드 없는 목록, 토스트, 노출 On/Off 즉시 저장, 직접 만든 달력.

## 결정 근거

개별 결정의 이유와 실패한 시도는 [`web/HISTORY.md`](../web/HISTORY.md)에 주제별로 정리했다. 랜딩·채널 전환은 [`components/home/HISTORY.md`](../web/src/components/home/HISTORY.md), 헤더·배너는 [`components/layout/HISTORY.md`](../web/src/components/layout/HISTORY.md), 음악은 [`components/music/HISTORY.md`](../web/src/components/music/HISTORY.md), About은 [`components/about/HISTORY.md`](../web/src/components/about/HISTORY.md)에 있다.
