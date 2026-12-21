# web HISTORY

## 인증·관리자

- [결정] /admin 차단은 (protected) 서버 레이아웃의 /api/auth/me 호출로 한다 — proxy.ts 쿠키 확인은 만료 토큰을 못 거르고, JWT 직접 검증은 web과 시크릿을 공유해야 함 (web/src/app/admin/(protected)/layout.tsx)
- [규칙] 클라이언트 컴포넌트는 lib/auth.ts(next/headers 사용)를 import하지 않고 경로 상수는 lib/auth-paths.ts에서 가져온다
- [결정] 저장 안 한 변경 경고는 window capture 클릭 리스너 + beforeunload — App Router에는 이동을 막는 API가 없음, 뒤로가기와 router.push는 안 걸림 (web/src/lib/use-admin-form.ts)
- [결정] 참여자 textarea는 저장 form 밖에서 form 속성으로 연결 — 같은 섹션의 MusicBrainz 검색 form과 중첩할 수 없음 (web/src/app/admin/(protected)/music/review-fields.tsx)
- [결정] 검색 초안은 자기가 보낸 검색어가 돌아올 때 입력창을 덮어쓰지 않는다 — 관리자 검색은 router 이동이 늦게 도착해 그사이 친 글자가 지워짐 (web/src/components/music/use-search-draft.ts)
- [결정] 푸터 관리 링크는 localStorage 표시로 노출 제어 — 서버 로그인 검사는 모든 페이지를 동적으로 만들고 봇에도 링크가 보임 (web/src/lib/admin-session.ts)

## 빌드·테스트·배포

- [시도실패] Vitest에서 `next/image` 기본 export가 객체로 들어와 렌더 실패, `server.deps.inline`으로는 안 풀림 — `deps.optimizer.ssr`로 미리 번들 (web/vitest.config.mts)
- [규칙] 주석 검사기는 정규식 리터럴의 `\//`를 주석으로 판정한다 — 슬래시는 `[/]`로 쓴다 (scripts/check-no-comments.mjs)
- [결정] 재검증 엔드포인트는 /api 밖 /internal — /api/*는 Caddy가 api로 보내고, /internal/*은 Caddy가 외부에 404 (web/src/app/internal/revalidate/route.ts)
- [결정] images.minimumCacheTTL 60초 — 기본 4시간이면 숨긴 글 이미지가 최적화 캐시에 남음 (web/next.config.ts)
- [시도실패] TaskStop으로 npm run dev를 끄면 Windows에서 자식 node가 남음 — 3000 포트를 확인하고 taskkill /T로 종료
- [결정] Vercel 배포는 Render의 live 배포가 같은 api/를 담은 뒤에 한다 — 동시에 배포하면 새 web이 옛 api를 호출해 404. 같은 커밋 SHA를 기다리면 안 됨, Render는 api/가 안 바뀐 커밋은 배포하지 않음 (.github/workflows/deploy.yml, scripts/wait-for-render.mjs)

## 콘텐츠·이미지 생성

- [결정] 글 이미지는 Gemini API로 생성 — Claude가 그린 SVG는 너무 단순하고 글과 연결이 약해 교체 (web/scripts/generate-image.mjs)
- [시도실패] 워터마크가 있는 배너를 참조 이미지로 재생성하면 모델이 별 마크까지 따라 그림 — 프롬프트에 마크 위치를 적어 그리지 말라고 지시, 직접 패치한 참조는 자국이 남음 (web/public/images/*-banner.webp)
- [규칙] 배너 재생성은 API가 3:1을 지원하지 않아 21:9로 만들어 위아래를 잘라 맞춘다 — 4:1로 만들어 좌우를 자르면 가장자리 오브젝트가 사라짐
- [시도실패] 레퍼런스로 읽은 webp를 sharp(경로)로 열면 libvips 캐시가 파일을 잡아 같은 경로에 저장할 때 Windows에서 'unable to open for write' — readFileSync 버퍼로 읽는다 (web/scripts/generate-image.mjs)

## 공통 레이아웃·헤더·배너

- [결정] 라우트 이동 때 스크롤이 부드럽게 올라가지 않게 html에 data-scroll-behavior="smooth"를 둔다 — CSS scroll-behavior만 쓰면 이동 스크롤까지 애니메이션됨 (web/src/app/layout.tsx)
- [결정] html에 scrollbar-gutter: stable — 모바일 메뉴가 body 스크롤을 잠그면 스크롤바가 사라져 CLOSE 위치가 MENU와 15px 어긋남 (web/src/app/globals.css)
- [결정] 표준 scrollbar-width·scrollbar-color는 Firefox에만 건다 — Chrome 121+는 이 속성이 있으면 ::-webkit-scrollbar 스타일을 무시함 (web/src/app/globals.css)
- [규칙] 배너 마스크는 web/src/lib/banner.ts의 BANNER_MASK 한 곳에서 정의 — PageBanner와 채널 전환 오버레이가 같은 값을 써야 마스크가 이어짐
- [결정] 헤더 로고는 이미지 대신 텍스트(PERF+AN)로 두고 hover·focus 때 PERF**ECT** + **PL**AN으로 펼친다 — PERF는 굵게, AN(과 펼쳐지는 PL)은 처음부터 얇고 촘촘하게(`font-weight:250`·자간 -0.01em) 둬서 hover 때는 사이 폭만 벌어지며 숨은 글자가 나타난다. 처음엔 hover 때 가변 폰트 굵기를 700→250으로 transition했으나 "hover 상태 스타일을 기본으로, 중간만 벌어지게" 피드백으로 굵기 transition 제거. 펼침 폭이 헤더 grid를 밀지 않게 보이지 않는 PERFAN을 자리 차지용으로 두되 실제와 같은 PERF 굵게·AN 얇게 구조로 폭을 맞추고, 실제 글자 레이어를 absolute 가운데 정렬로 양옆에 넘치게 한다. 레이어 안 flex 항목에 shrink-0이 없으면 0fr→1fr 펼침이 접힌 폭에 맞춰 1px로 눌림 (web/src/components/layout/logo-mark.tsx)
- [결정] nav FlipText·로고 글자 레이어에 `will-change-transform` — hover 전환이 끝날 때 글자가 굵었다 얇아지는 건 transform·opacity transition 중에만 글자가 합성 레이어(그레이스케일 AA)로 올라갔다가 끝나며 일반 렌더링(Windows ClearType)으로 돌아오기 때문이라고 보고 레이어를 항상 합성으로 고정. 원인은 추정이고 CDP 스크린샷으로는 AA 차이가 재현되지 않아 눈으로 확인하지 못했다 — 그래도 보이면 글자 span에 `backface-visibility:hidden` (web/src/components/layout/flip-text.tsx, logo-mark.tsx)
- [결정] 헤더·모바일 메뉴 nav 항목은 `CHANNELS`에서 만들고 Home을 뺐다 — 랜딩은 01 About·02 Blog·03 Music인데 다른 페이지 헤더는 01이 Home이라 번호가 어긋났음. 홈은 로고가 링크 (web/src/components/layout/nav-items.ts)
- [결정] 헤더는 배너 페이지(NAV 경로와 정확히 일치)에서 투명 + 위→아래 딤이고, 배너 타이틀이 헤더 아래변에 닿으면 배경을 깐다 — pathname으로 첫 렌더 값을 정해 SSR 때 번쩍이지 않고, 스크롤 복원도 scroll 측정이 처리(아래 rAF 항목 참고). 색은 `--nav-*` 변수로 바꾸고 모바일 메뉴는 `.nav-light`로 원래 색을 되돌린다 (web/src/components/layout/header-shell.tsx, globals.css)
- [결정] 로고 hover는 글자가 아니라 padding으로 넓힌 고정 박스(Link)에 건다 — 펼침 중 글자 위치가 바뀌며 hover 경계가 흔들려 모션이 끊겨 보였음 (web/src/components/layout/logo-mark.tsx)
- [결정] 헤더 `--nav-fg/active/muted/mark`를 `@property <color>`로 등록해 배경과 같은 500ms로 보간 — 안 하면 글자색만 즉시 뒤집혀 flip처럼 보임. 햄버거↔X는 SVG 선 3개에 translate·rotate를 다른 delay로 걸어 접혔다 꺾이게 함 (web/src/app/globals.css, mobile-menu.tsx)
- [결정] 헤더 투명 복귀는 IntersectionObserver 임계값(ratio 1) 대신 scroll rAF로 타이틀 top을 직접 잰다 — 배너 타이틀 박스가 w-screen 안 max-w-wide라 스크롤바가 있는 PC에선 ratio가 1에 닿지 않아 올라와도 콜백이 없었음 (web/src/components/layout/header-shell.tsx)

## 블로그

- [시도실패] 진행 바에 scale-x-0 클래스와 인라인 scaleX를 같이 걸면 Tailwind v4가 별도 scale 속성이라 곱해져 항상 0 — 인라인만 쓴다 (web/src/components/blog/reading-progress.tsx)

## 음악

- [결정] mzstatic.com 커버만 이미지 최적화 — 관리자가 직접 넣은 다른 호스트를 next/image에 그대로 주면 렌더가 깨짐 (web/src/lib/music.ts)
- [결정] 카드 대표색 글로우는 같은 커버를 블러 처리 — 색 추출은 JS와 CORS가 필요해 쓰지 않음 (web/src/components/music/album-cover.tsx)
- [결정] 음악 카드 그리드의 열 수는 큰·작은 카드 열 수의 최소공배수고 가로 간격은 li 패딩 — 열이 35개라 column gap을 쓰면 간격만으로 칸이 좁아짐 (web/src/lib/music-grid.ts)
- [결정] 드롭다운·검색창은 네이티브 select·search를 쓰지 않고 직접 만든 컴포넌트를 쓴다 — 시스템 UI가 사이트 테마와 어긋남 (web/src/components/ui/select.tsx)
- [규칙] 앨범 커버 위에는 그라데이션·fade를 얹지 않는다 — 커버를 해친다는 피드백, 커버를 덮는 가로 스크롤 페이드도 끔 (web/src/components/music/album-shelf.tsx)
- [결정] 모바일 리스트 카드에서는 바이브를 숨긴다 — 고정 높이(h-24)에 4줄이 들어가 여백이 없고 여러 개면 잘림, 바이브는 상세에서 본다 (web/src/components/music/album-row.tsx)

## About

- [결정] 포트폴리오 상세 사례는 사이트에서 제거하고 About(about.md)만 둔다 — 회사·수치 공개 부담, 상세는 이력서로 (web/src/lib/content/about.ts)
- [결정] About 이미지는 선 일러스트로 통일하고 투명 PNG로 저장 — 얼굴 사진은 부담스럽다는 피드백, 배경색을 굳히면 사이트 배경과 어긋남. 새 그림은 `npm run image -- about <name> "<주제>" --ref <초상화>`, 기존 그림은 `--trace <png>` (web/scripts/generate-image.mjs)
- [결정] About 연혁은 기간 비례 대신 막대 너비를 clamp(8~20rem)한 한 줄 배치 — 비례하면 4개월 인턴 라벨이 잘리고 한 달 겹침만으로 두 줄이 됨, 연도 눈금은 막대·공백 안에서 보간해 간격이 달라도 됨 (web/src/lib/about-timeline.ts)
- [결정] 연혁은 PC·모바일 모두 카드 여러 장 대신 활성 태그 내용 박스 하나(PC도 hover가 아닌 클릭으로 전환) — 모든 이력을 같은 grid 칸에 겹치고 비활성은 invisible로 둬 태그를 바꿔도 박스 높이가 흔들리지 않음, 깃발은 기간의 끝 시점(왼쪽) 깃대에 붙임 (web/src/components/about/career-timeline-view.tsx)
- [결정] 연락처는 About 06 섹션이 아니라 푸터 오른쪽에 둔다(`SiteFooter`가 about.md `links`를 읽고 빌드 때 반영) — 헤더의 'FrontEnd Developer'와 푸터 'FrontEnd Developer Henry's Portfolio'도 같이 뺐다. 풀스택으로도 어필할 수 있게 직무를 못 박지 않으려는 것. 연락처 전용이던 종이비행기 그림(`contactImage`)은 파서·검사·about.md·assets에서 삭제 (web/src/components/layout/site-footer.tsx)
- [결정] About 첫 문단엔 그림을 두지 않는다 — 01 이야기 일러스트와 부딪히고 크기가 달라 어색, 초상화 파일은 --ref 용으로만 남김 (about.md portrait 제거)

## 랜딩 액자·진입

- [결정] 액자 이미지는 화면 크기 fixed 이미지를 clip-path로 오려 보이는 창 방식 — 클릭 오버레이와 픽셀이 같아 이미지 위치가 안 변함, 그래서 액자·부모에 transform을 걸지 않는다 (web/src/components/home/channel-deck.tsx)
- [결정] 랜딩 hover 그룹은 li가 아니라 액자(data-frame)에 둔다 — clip-path는 hit-test도 잘라서 아치 바깥 모서리·캡션에서는 hover가 안 걸림. 진입 reveal(지금은 opacity)은 유리 안 data-reveal 래퍼, hover 아치→사각형 clip은 data-frame으로 나눠 둔다(예전 clip 방식에선 인라인 clip이 hover 클래스를 덮었음) (web/src/components/home/channel-deck.tsx)
- [결정] 아치 반경(--arch)은 ResizeObserver로 px로 계산 — 9999px 같은 큰 값은 transition 끝부분에서만 모양이 바뀌고, container query 단위는 containment가 fixed 이미지 기준을 바꿈. 클릭 시작 반경은 computed clip-path에서 읽어 hover 중에도 이어짐 (web/src/lib/channel-transition.ts)
- [결정] 랜딩 클릭 영역은 액자만 — Link에 pointer-events-none, 액자에 pointer-events-auto. hover로 반경이 0이면 computed clip-path가 round 없는 inset(0px)로 나와 radiusFromClip이 0으로 읽어야 사각형 그대로 확장됨 (web/src/lib/channel-transition.ts)
- [결정] 화면 크기 fixed 이미지의 sizes는 (max-aspect-ratio: 16/9) 100vh, 100vw — 세로 화면에선 object-cover라 실제 폭이 높이×16/9라 원래는 178vh였는데(100vw면 작은 srcset을 골라 4배 늘려 깨져 보임), 모바일 LCP 때문에 1.33배 확대를 감수하고 한 단계 낮춤(w=2560→1920). 덱과 클릭 오버레이가 같은 상수를 써야 픽셀이 같다 (web/src/lib/channels.ts)
- [시도실패] 액자 안 fixed 이미지에 w-screen(100vw)을 쓰면 클릭 순간 이미지가 밀려 보임 — 100vw는 스크롤바 거터(6px)를 포함해 1864px, inset-x-0 오버레이는 1858px이라 object-cover 배율·위치가 달랐음. 둘 다 VIEWPORT_WINDOW를 쓰고 클립 시작 여백도 이 박스(data-window) rect 기준으로 잰다 (web/src/lib/channels.ts, web/src/lib/channel-transition.ts)
- [결정] 랜딩 진입 모션은 세 패널 모두 이미지 zoom settle(img scale 1.15→1, 1.1초 outCubic)에 패널 래퍼 fade(opacity 0→1, 600ms inOutSine)를 겹쳐 앞 패널 시작+80ms 간격으로 시작한다(처음엔 1.8초·120ms였는데 재방문엔 길어 단축). clip 차오르기를 버리고 blur·fade·zoom 3종을 비교해 zoom을 골랐다. anime 대신 WAAPI(`element.animate`)로 돌린다 — anime 청크와 세 이미지 decode를 모두 기다리던 게 LCP를 늦췄음(fade를 빼고 측정하면 93, 되살려도 93~100으로 차이 없었음). 유리 안 `data-reveal` 래퍼는 CSS 기본 `opacity-0`(reduced-motion이면 100)이고, scale은 래퍼·액자가 아니라 **img 요소 자체**의 `.entry-zoom`(SSR부터 scale 1.15, reduced-motion이면 none)에 건다 — 액자·래퍼에 filter·transform을 걸면 안의 fixed 이미지 기준이 바뀜. 패널마다 자기 이미지 decode만 기다리고(이미지가 늦으면 fade가 빈 유리에서 끝남), 진입 잠금은 세 fade가 모두 끝나면 해제(zoom은 기다리지 않음)하고 끝나면 img의 transform 인라인을 비운다. 비어 있는 동안 몰딩 배경이 비치지 않게 덱의 유리에만 `bg-bg`. Blog·Music 이미지는 About 이미지가 load되기 전엔 마운트하지 않는다(2.5초 타임아웃) — 같이 받으면 About LCP 이미지와 대역폭을 나눔. About만 preload+fetchPriority high, 나머지 low (web/src/components/home/channel-deck.tsx, web/src/lib/entry-schedule.ts, web/src/lib/image-ready.ts)
- [결정] 프레임이 첫 페인트부터 보이므로 `--arch`가 들어가기 전(SSR·하이드레이션 전)엔 `not-data-[arch-ready]:invisible`로 숨긴다 — 안 숨기면 사각형 금테가 번쩍였다 아치로 바뀜. ResizeObserver 콜백은 페인트 전에 돌아 `data-arch-ready`가 같은 프레임에 붙음 (web/src/components/home/channel-deck.tsx)
- [결정] 진입 reveal이 끝날 때까지 액자에 pointer-events-none을 걸고 클릭·숫자키도 무시 — 로드 때 이미 hover 중이면 hover 모션이 진입과 겹쳤음. 세 패널의 fade가 모두 끝나면(약 0.8초) 풀며, 이때 zoom이 아직 남아 있어(마지막 패널 약 1.012배) 클릭하면 `snapshotFrame`이 img의 computed 배율을 `zoom`으로 담고 오버레이 img가 그 배율에서 1로 이어받는다 — 진입이 끝나길 기다리게 하면 재방문 때 2초씩 잠겨 있었음. reduced-motion이면 처음부터 잠그지 않음 (web/src/components/home/channel-deck.tsx, channel-transition.tsx)
- [결정] `--arch`를 쓸 때는 `data-arch-sizing`으로 transition을 잠깐 끄고 getComputedStyle로 반영한 뒤 뗀다 — ResizeObserver가 처음 값을 넣는 순간 `--frame-radius`가 0→R로 transition되어 차오르기 중에 사각형→아치 변환이 보였음 (web/src/components/home/channel-deck.tsx)
- [결정] 거울 프레임은 장식 이미지 3분할이 아니라 CSS 레이어(몰딩 배경·안쪽 하이라이트 띠·유리) — 아치 모양이 해상도마다 달라지고 hover 아치→사각형 변환·모바일의 납작한 아치를 이미지로는 못 맞춤. `@property --frame-radius` 하나만 transition하고 유리·띠 반경은 var로 파생시켜 모든 레이어가 같이 움직이며, 오버레이 시작 반경은 유리의 computed clip-path에서 읽음 (web/src/app/globals.css mirror-frame)
- [규칙] 거울 프레임 레이어에는 transform·filter·overflow 클리핑을 쓰지 않는다 — 안의 fixed 이미지가 viewport가 아니라 그 요소 기준이 되어 클릭 때 오버레이와 어긋나므로 clip-path로만 오림 (web/src/components/home/channel-deck.tsx)
- [결정] 이미지가 프레임보다 한 단 들어가 보이는 depth는 `glass-depth` utility(유리 위 안쪽 box-shadow 3겹: 1px 이음선·왼쪽 위 립이 드리우는 그림자·옅은 가장자리 AO, 크기는 `--spacing-frame` 배수)로 만들고 band는 왼쪽 위가 어두운 그라데이션 — 장식 이미지 없이 화면 폭과 확장 중 두께를 따라가고, 오버레이에서는 풀스크린이 되면서 opacity로 지움 (web/src/app/globals.css)
- [결정] 랜딩 상단 문구를 빼고 sr-only h1만 남긴다 — 문구 없이 아치만 있어야 집중되고 아치가 더 길어짐 (web/src/app/page.tsx)
- [결정] 1023px 이하(액자가 세로로 쌓이는 구간)는 반경을 높이의 16%로 줄인 "위 모서리만 둥근 사각형" — 가로로 긴 액자에 min(폭/2, 높이)를 쓰면 높이 전체가 반원이 돼 어색하고, 아치는 1024px 이상 세로로 긴 액자에서만 어울림. 구조(`round R R 0 0`)는 그대로라 반경 값만 바꾸면 hover 사각형화·클릭 확장·진입이 모두 따라가며, 쌓임 여부는 Tailwind lg와 같은 `(min-width: 64rem)`로 판별 (web/src/lib/channel-transition.ts frameRadius, web/src/components/home/channel-deck.tsx)
- [결정] hover 아치→사각형 전환은 700ms·`--ease-gentle`(0.45, 0, 0.2, 1) — ease-soft는 출발이 급해 반경이 초반에 확 줄어 급해 보였고, 900ms→1400ms→1100ms로 맞추다가 "hover가 느려 클릭 시점에 아직 아치"라는 피드백으로 700ms. 딤·문구도 800ms, 줄 지연 150/90ms로 함께 줄임 (web/src/app/globals.css mirror-frame, channel-deck.tsx)
- [결정] 쌓임 구간(1023px 이하) 간격은 gap-8 — 액자↔캡션 gap-2와 묶음 사이를 확실히 구분 (web/src/components/home/channel-deck.tsx)
- [결정] hover 베일 제목 줄의 여백은 padding이 아니라 margin — overflow-hidden 래퍼는 padding box에서 자르는데 안쪽 span은 자기 높이만큼만 translate-y-full로 내려가 padding 안에 글자 윗부분이 hover 전에 보였음 (web/src/components/home/channel-veil.ts)

## 채널 전환

- [결정] 채널 라우트는 deck 마운트 때 세 채널을 prefetch하고, 확장이 끝나기 전에 router.push한다 — 끝난 뒤에 push하면 라우트 렌더를 기다리며 화면이 멈춤. push 시점은 지금 덱 fade가 끝나는 650ms(`PUSH_AT_MS`)이고, 처음엔 풀스크린을 덮는 방식이라 fade-out을 금지하고 확장 92%에 push했으나 풀스크린 단계를 없애며 폐기됨(아래 "채널 전환은 풀스크린을 거치지 않고" 항목) (web/src/components/home/channel-transition.tsx, channel-deck.tsx)
- [규칙] anime로 height·top을 움직일 때는 값에 px 단위를 직접 쓴다 — 인라인 style이 100dvh면 숫자 949를 949dvh(약 9000px)로 해석해 전환 중 이미지가 9배로 확대돼 보였음 (web/src/components/home/channel-transition.tsx)
- [결정] 클릭 때 액자의 딤·문구는 스냅샷(딤 opacity, 줄별 translate)을 오버레이에 그대로 옮겨 지운다(문구·sheen은 700ms 페이드, 딤은 따로 200ms 안에) — 오버레이가 이미지만 그리면 마운트 순간 딤·문구가 툭 사라짐. Tailwind translate-y-*는 transform이 아니라 translate 속성이라 computed translate를 읽어야 함 (web/src/components/home/channel-deck.tsx, channel-transition.tsx)
- [시도실패] 풀스크린 → 배너 morph 단계는 폐기(지금은 배너로 직행, 아래 "풀스크린을 거치지 않고" 항목)했지만 배운 점은 남는다 — 배너 rect는 top·height뿐 아니라 left·right까지 맞춰야 한다(PageBanner가 100vw라 left -3px·폭 1864px). 오버레이에 타이틀을 그리면 실제 타이틀과 위치·모양이 달라 마스크 사이로 두 개가 비치므로 실제 배너 텍스트는 오버레이를 걷을 때 올라오게 하고, 마스크로 흐려진 오버레이 이미지 밑으로 실제 배너 이미지가 비쳐 두 장이 겹쳐 보이거나 crossfade가 마스크 구간을 이중 합성하지 않도록 이미지(`data-page-banner-image`)는 교체 프레임에 한 번에 바꾼다 (web/src/components/home/channel-transition.tsx)
- [결정] 클릭 오버레이는 액자 마크업(mirror-frame·band·glass)을 복제하고 프레임 상자의 top/right/bottom/left와 `--spacing-frame`(링 두께)·`--arch`를 anime로 움직여 프레임이 이미지와 같이 커지다 화면 밖으로 나가게 한다 — 뷰포트 크기 요소를 clip으로 오리면 프레임 그라데이션(박스 기준)의 시작 색이 덱과 어긋남. 프레임 offset은 −ringEnd, 링은 ring→ringEnd, `--arch`는 0이 아니라 ringEnd까지 같은 시간·easing으로 보내야 유리 반경(arch−링)이 기존처럼 G0→0으로 줄어듦. (풀스크린 morph 때 프레임 배경·band를 숨기고 이미지 창만 줄이던 부분은 풀스크린 단계가 없어지며 폐기, 지금 프레임·몰딩 페이드는 아래 "검은 선" 항목.) 딤·문구는 `fixed` 창 안 시작 유리 rect 박스에 둬 제자리에서 지움 (web/src/components/home/channel-transition.tsx, web/src/lib/channel-transition.ts expandedRing)
- [결정] glint는 시작 rect 박스가 아니라 유리(`GLASS_SHAPE`) 안 `inset-0` 레이어에 두고 확장 끝까지(`EXPAND_AT_MS + EXPAND_MS`) 흘린다 — 시작 rect 박스에 두면 확장이 21%쯤일 때 원래 액자 안에서만 지나가고 끝나서 빛이 이미지에 속해 보이지 않았음. 유리가 frameBox를 따라 커지고 background-size가 300%라 띠도 같이 커지며 유리의 아치 clip을 따른다. 위치 애니메이션은 퍼센트라 크기와 무관해 그대로 쓰고, 중간 프레임에서 띠가 원래 액자 폭을 넘어 커진 이미지 위까지 이어지는 것을 확인했다 (web/src/components/home/channel-transition.tsx)
- [시도실패] iframe의 performance.now를 덮어써 anime를 느리게·멈추려 했으나 타임라인이 그대로 흘러감 — 전환 중간 프레임은 JS로 click한 직후 바로 스크린샷을 찍어 잡고, 지오메트리는 rAF 대신 setTimeout 샘플링으로 확인
- [결정] hover 중 클릭은 액자에 `data-departing`을 붙여 사각형(`--frame-radius:0`)을 유지한 채 `transitionend`(1.5초 타임아웃)까지 기다린 뒤 스냅샷·오버레이를 시작한다 — 바로 시작하면 오버레이는 중간 반경인데 아래 덱 액자는 hover로 0까지 줄어 각진 모서리가 비쳤고, 클릭 직후 마우스가 벗어나면 반경이 되돌아감. `(hover: hover)`이면서 `:hover`·focus-visible일 때만 기다려 터치·마우스가 밖에 있는 숫자키는 지연 없이 아치에서 바로 출발하고, 대기 중 중복 클릭·다른 숫자키는 무시 (web/src/components/home/channel-deck.tsx)
- [시도실패] 배너 morph 뒤 "지진처럼 떨림"을 해상도 1280·1366·1536·1864폭 iframe에서 프레임별 rect로 측정했으나 교체 뒤 배너·오버레이 위치는 흔들리지 않았고, 원인으로 보이는 건 두 가지뿐이었다 — morph 목표를 `Math.round`해서 실제 배너와 높이가 ±0.34px 어긋난 채 교체되던 것(반올림 제거, 이제 델타 0), 글자가 올라오는 800ms 동안 합성 레이어 없이 소수 픽셀 translateY라 글자가 정수 픽셀로 끊겨 보일 수 있는 것(`will-change: transform, opacity`를 올라오는 동안만). 눈으로 확인한 건 아니라서 그래도 떨리면 dpr이 다른 화면에서 다시 볼 것 (web/src/lib/channel-transition.ts bannerTarget, web/src/components/home/channel-transition.tsx)
- [결정] 클릭 오버레이의 딤(아래 검은 그라데이션)은 veil 700ms 페이드와 따로 `EXPAND_AT_MS`(200ms) 안에 지운다 — 딤은 시작 액자 rect에 고정돼 있어 veil과 같이 700ms로 지우면 확장이 시작된 뒤에도 원래 액자 크기의 각진 검은 면이 남아 보였음. 문구·sheen은 `VEIL_FADE_MS`(700ms)로 둔다 (web/src/components/home/channel-transition.tsx)
- [결정] 채널 전환은 풀스크린을 거치지 않고 액자가 예상 배너 rect로 바로 커진다 — 풀스크린→배너 꺾임이 급작스럽다는 피드백. 오버레이 안 보이지 않는 probe(`BANNER_PROBE`)로 배너 rect를 미리 재고, 나머지 랜딩 요소(`[data-deck]`)는 inCubic 650ms로 지운다. 액자가 화면을 덮지 않으니 앞선 "fade-out 금지" 결정은 이 전환에서 폐기. 오버레이는 헤더(z-40) 아래 z-30이고 전환 중 `html[data-channel-departing]`이 헤더를 투명으로 만든다 (web/src/components/home/channel-transition.tsx)
- [결정] 전환 오버레이 유리에 `bg-bg`를 깐다 — 배너 마스크가 아래로 투명해지는 구간에 프레임 몰딩의 골드 배경이 비쳤다가 교체 때 사라졌음. 도착 직후 본문은 `html[data-channel-arrived]` CSS로 바로 숨겼다가(렌더 한 프레임 깜빡임 방지) 배너 글자와 함께 fade-in (web/src/components/home/channel-transition.tsx)
- [결정] 채널 전환의 "검은 선"은 링이 먼저 얇아지고 `glass-depth` 이음선이 끝까지 남아 이미지 가장자리를 따라다닌 것 — 링 두께를 줄이지 않고 프레임 상자를 배너 rect보다 링만큼 바깥으로 키워 유리가 배너 rect와 일치하게 한 뒤, 확장 후반 35%부터 몰딩·band·depth 페이드와 이미지 마스크 전환을 같은 타임라인에서 같이 한다. push는 덱 fade가 끝나는 650ms에 해 새 페이지 셸이 확장 중 도착하게 하고, 본문(데이터가 늦으면 스켈레톤) fade-in은 확장 80% 지점 또는 배너를 찾는 즉시 중 늦은 쪽에 시작해(이미지 decode는 기다리지 않음) 배너 아래 흰 화면을 없앰. 몰딩은 페이드하려고 `--frame-molding` 변수와 별도 span 레이어로 분리 (web/src/components/home/channel-transition.tsx)
- [결정] 1023px 이하 채널 전환은 클릭한 액자가 혼자 날아가지 않고 나머지 두 li가 flex-basis·row-gap으로 접히며 클릭 액자가 덱 맨 위로 올라온 뒤(550ms) 배너로 확장(800ms) — Music이 화면 맨 아래에서 배너까지 가로지르는 이동이 어색하다는 피드백. li에 overflow-hidden을 걸어도 액자 안 fixed 이미지는 viewport 기준이라 안전하고, 오버레이 액자·이미지 창은 같은 easing으로 같이 올려 덱과 맞물림. 이미 맨 위(About)면 올라오기 없이 200ms에 확장 (web/src/components/home/deck-collapse.ts, channel-transition.tsx)

## 성능·폰트·SEO

- [결정] Pretendard는 KS X 1001 서브셋(2MB)을 4개로 쪼개 unicode-range로 필요할 때만 받는다 — 하나로 두면 랜딩이 한글 때문에 400KB를 받아 LCP가 늦었음(Lighthouse 모바일 4.7초→3.2초). Latin(ASCII+자주 쓰는 문장부호·화살표, 39KB, preload), Symbols(나머지 라틴·기호, 125KB), HangulCore(랜딩·레이아웃 소스의 한글 76자, 16KB), Hangul(나머지 완성형 2350자+호환 자모, 402KB). 랜딩에 새 한글 문구를 넣으면 그 글자는 HangulCore 밖이라 Hangul 파일을 받게 되니 `subset-font`(harfbuzz wasm)로 HangulCore를 다시 만들고 layout.tsx의 unicode-range도 갱신. next/font/local의 `declarations`는 리터럴 값만 받는다. 드문 한글(예: 똠·뷁)은 시스템 폰트로 대체됨. 원본 2MB는 git 기록(9aee888)에 있다 (web/src/app/layout.tsx, web/src/app/fonts/)
- [결정] anime.js는 `loadAnime()`(캐시된 동적 import)로만 불러온다 — 정적 import면 루트 레이아웃의 ChannelTransitionProvider 때문에 About·Blog 등 모든 페이지 번들에 들어갔음. 랜딩 덱이 마운트 때 불러 두므로 클릭 전환 시점엔 이미 로드돼 있다 (web/src/lib/motion/anime.ts)
- [시도실패] 모바일 Lighthouse 랜딩 LCP(13.3초→8.7초로만 줄었음)는 폰트·JS가 아니라 액자 배너 이미지 3장 — 세로 화면에서 `178vh` sizes가 1465px폭×dpr 1.75로 w=3840을 골라 장당 0.5~0.7MB를 받음. 클릭 때 오버레이와 픽셀이 같아야 해 sizes를 함부로 못 줄인다 (web/src/lib/channels.ts)
- [결정] 기본 OG 이미지는 채널 배너 재사용, 사이트 주소는 SITE_URL → VERCEL_PROJECT_PRODUCTION_URL 순 — 새 에셋 없이 분위기를 맞추려 했고 가로로 긴 webp라 카카오 등에서 잘릴 수 있어 문제 되면 1200×630 전용 이미지 (web/src/lib/seo.ts, web/src/lib/site-origin.ts)
- [규칙] SITE_URL은 스킴 없거나 잘못된 값이어도 빌드가 죽지 않게 보정하고 안 되면 다음 후보·localhost로 폴백 — 잘못된 값이면 운영 OG·sitemap이 localhost로 찍히니 시크릿 확인 (web/src/lib/site-origin.ts)
