# web/src/components/layout HISTORY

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
