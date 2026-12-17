# web HISTORY

- [결정] /admin 차단은 (protected) 서버 레이아웃의 /api/auth/me 호출로 한다 — proxy.ts 쿠키 확인은 만료 토큰을 못 거르고, JWT 직접 검증은 web과 시크릿을 공유해야 함 (web/src/app/admin/(protected)/layout.tsx)
- [규칙] 클라이언트 컴포넌트는 lib/auth.ts(next/headers 사용)를 import하지 않고 경로 상수는 lib/auth-paths.ts에서 가져온다
- [시도실패] Vitest에서 `next/image` 기본 export가 객체로 들어와 렌더 실패, `server.deps.inline`으로는 안 풀림 — `deps.optimizer.ssr`로 미리 번들 (web/vitest.config.mts)
- [규칙] 주석 검사기는 정규식 리터럴의 `\//`를 주석으로 판정한다 — 슬래시는 `[/]`로 쓴다 (scripts/check-no-comments.mjs)
- [결정] 재검증 엔드포인트는 /api 밖 /internal — /api/*는 Caddy가 api로 보내고, /internal/*은 Caddy가 외부에 404 (web/src/app/internal/revalidate/route.ts)
- [결정] images.minimumCacheTTL 60초 — 기본 4시간이면 숨긴 글 이미지가 최적화 캐시에 남음 (web/next.config.ts)
- [결정] 글 이미지는 Gemini API로 생성 — Claude가 그린 SVG는 너무 단순하고 글과 연결이 약해 교체 (web/scripts/generate-image.mjs)
- [시도실패] TaskStop으로 npm run dev를 끄면 Windows에서 자식 node가 남음 — 3000 포트를 확인하고 taskkill /T로 종료
- [결정] 라우트 이동 때 스크롤이 부드럽게 올라가지 않게 html에 data-scroll-behavior="smooth"를 둔다 — CSS scroll-behavior만 쓰면 이동 스크롤까지 애니메이션됨 (web/src/app/layout.tsx)
- [시도실패] 진행 바에 scale-x-0 클래스와 인라인 scaleX를 같이 걸면 Tailwind v4가 별도 scale 속성이라 곱해져 항상 0 — 인라인만 쓴다 (web/src/components/blog/reading-progress.tsx)
- [결정] 별점 0.5는 ☆로 표시 — ½ 문자와 CSS로 반 자른 별은 어색해서 쓰지 않음 (web/src/lib/music.ts)
- [결정] mzstatic.com 커버만 이미지 최적화 — 관리자가 직접 넣은 다른 호스트를 next/image에 그대로 주면 렌더가 깨짐 (web/src/lib/music.ts)
- [결정] 카드 대표색 글로우는 같은 커버를 블러 처리 — 색 추출은 JS와 CORS가 필요해 쓰지 않음 (web/src/components/music/album-cover.tsx)
- [결정] 음악 카드 그리드의 열 수는 큰·작은 카드 열 수의 최소공배수고 가로 간격은 li 패딩 — 열이 35개라 column gap을 쓰면 간격만으로 칸이 좁아짐 (web/src/lib/music-grid.ts)
- [결정] 드롭다운·검색창은 네이티브 select·search를 쓰지 않고 직접 만든 컴포넌트를 쓴다 — 시스템 UI가 사이트 테마와 어긋남 (web/src/components/ui/select.tsx)
- [결정] html에 scrollbar-gutter: stable — 모바일 메뉴가 body 스크롤을 잠그면 스크롤바가 사라져 CLOSE 위치가 MENU와 15px 어긋남 (web/src/app/globals.css)
- [결정] 표준 scrollbar-width·scrollbar-color는 Firefox에만 건다 — Chrome 121+는 이 속성이 있으면 ::-webkit-scrollbar 스타일을 무시함 (web/src/app/globals.css)
- [규칙] 앨범 커버 위에는 그라데이션·fade를 얹지 않는다 — 커버를 해친다는 피드백, 커버를 덮는 가로 스크롤 페이드도 끔 (web/src/components/music/album-shelf.tsx)
