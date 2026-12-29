# web HISTORY

## 인증·관리자

- [결정] /admin 차단은 (protected) 서버 레이아웃의 /api/auth/me 호출로 한다 — proxy.ts 쿠키 확인은 만료 토큰을 못 거르고, JWT 직접 검증은 web과 시크릿을 공유해야 함 (web/src/app/admin/(protected)/layout.tsx)
- [규칙] 클라이언트 컴포넌트는 lib/auth.ts(next/headers 사용)를 import하지 않고 경로 상수는 lib/auth-paths.ts에서 가져온다
- [결정] 저장 안 한 변경 경고는 window capture 클릭 리스너 + beforeunload — App Router에는 이동을 막는 API가 없음, 뒤로가기와 router.push는 안 걸림 (web/src/lib/use-admin-form.ts)
- [결정] 참여자 textarea는 저장 form 밖에서 form 속성으로 연결 — 같은 섹션의 MusicBrainz 검색 form과 중첩할 수 없음 (web/src/app/admin/(protected)/music/review-fields.tsx)
- [결정] 푸터 관리 링크는 localStorage 표시로 노출 제어 — 서버 로그인 검사는 모든 페이지를 동적으로 만들고 봇에도 링크가 보임 (web/src/lib/admin-session.ts)

## 빌드·테스트·배포

- [시도실패] Vitest에서 `next/image` 기본 export가 객체로 들어와 렌더 실패, `server.deps.inline`으로는 안 풀림 — `deps.optimizer.ssr`로 미리 번들 (web/vitest.config.mts)
- [규칙] 주석 검사기는 정규식 리터럴의 `\//`를 주석으로 판정한다 — 슬래시는 `[/]`로 쓴다 (scripts/check-no-comments.mjs)
- [결정] 재검증 엔드포인트는 /api 밖 /internal — /api/*는 Caddy가 api로 보내고, /internal/*은 Caddy가 외부에 404 (web/src/app/internal/revalidate/route.ts)
- [결정] images.minimumCacheTTL 60초 — 기본 4시간이면 숨긴 글 이미지가 최적화 캐시에 남음 (web/next.config.ts)
- [시도실패] TaskStop으로 npm run dev를 끄면 Windows에서 자식 node가 남음 — 3000 포트를 확인하고 taskkill /T로 종료
- [결정] Vercel 배포는 Render의 live 배포가 같은 api/를 담은 뒤에 한다 — 동시에 배포하면 새 web이 옛 api를 호출해 404. 같은 커밋 SHA를 기다리면 안 됨, api/가 안 바뀐 커밋은 배포를 요청하지 않음. Render 자동 배포는 끄고 CI 뒤에 워크플로가 요청한다, Render의 checksPass는 Deploy 검사까지 기다려 교착. deploy 잠금은 워크플로 수준 + queue: max, job 수준이면 옛 커밋이 뒤에 배포될 수 있음 (.github/workflows/deploy.yml, scripts/wait-for-render.mjs)

## 콘텐츠·이미지 생성

- [결정] 글 이미지는 Gemini API로 생성 — Claude가 그린 SVG는 너무 단순하고 글과 연결이 약해 교체 (web/scripts/generate-image.mjs)
- [시도실패] 워터마크가 있는 배너를 참조 이미지로 재생성하면 모델이 별 마크까지 따라 그림 — 프롬프트에 마크 위치를 적어 그리지 말라고 지시, 직접 패치한 참조는 자국이 남음 (web/public/images/*-banner.webp)
- [규칙] 배너 재생성은 API가 3:1을 지원하지 않아 21:9로 만들어 위아래를 잘라 맞춘다 — 4:1로 만들어 좌우를 자르면 가장자리 오브젝트가 사라짐
- [시도실패] 레퍼런스로 읽은 webp를 sharp(경로)로 열면 libvips 캐시가 파일을 잡아 같은 경로에 저장할 때 Windows에서 'unable to open for write' — readFileSync 버퍼로 읽는다 (web/scripts/generate-image.mjs)

## 다른 폴더의 HISTORY

- [규칙] 컴포넌트 폴더 밖 파일도 고치기 전에 해당 HISTORY를 읽는다(폴더 파일을 열 때만 자동 로드) — src/lib의 channels·channel-transition·entry-schedule·image-ready, app/page.tsx, mirror-frame CSS는 src/components/home, lib/banner.ts, app/layout.tsx, 헤더·스크롤바 CSS는 src/components/layout, app/music·app/admin의 music 화면·lib/music.ts·lib/music-grid.ts는 src/components/music, lib/content/about.ts·lib/about-timeline.ts는 src/components/about

## 블로그

- [시도실패] 진행 바에 scale-x-0 클래스와 인라인 scaleX를 같이 걸면 Tailwind v4가 별도 scale 속성이라 곱해져 항상 0 — 인라인만 쓴다 (web/src/components/blog/reading-progress.tsx)

## 성능·폰트·SEO

- [결정] Pretendard는 KS X 1001 서브셋(2MB)을 4개로 쪼개 unicode-range로 필요할 때만 받는다 — 하나로 두면 랜딩이 한글 때문에 400KB를 받아 LCP가 늦었음(Lighthouse 모바일 4.7초→3.2초). Latin(ASCII+자주 쓰는 문장부호·화살표, 39KB, preload), Symbols(나머지 라틴·기호, 125KB), HangulCore(랜딩·레이아웃 소스의 한글 76자, 16KB), Hangul(나머지 완성형 2350자+호환 자모, 402KB). 랜딩에 새 한글 문구를 넣으면 그 글자는 HangulCore 밖이라 Hangul 파일을 받게 되니 `subset-font`(harfbuzz wasm)로 HangulCore를 다시 만들고 layout.tsx의 unicode-range도 갱신. next/font/local의 `declarations`는 리터럴 값만 받는다. 드문 한글(예: 똠·뷁)은 시스템 폰트로 대체됨. 원본 2MB는 git 기록(9aee888)에 있다 (web/src/app/layout.tsx, web/src/app/fonts/)
- [결정] anime.js는 `loadAnime()`(캐시된 동적 import)로만 불러온다 — 정적 import면 루트 레이아웃의 ChannelTransitionProvider 때문에 About·Blog 등 모든 페이지 번들에 들어갔음. 랜딩 덱이 마운트 때 불러 두므로 클릭 전환 시점엔 이미 로드돼 있다 (web/src/lib/motion/anime.ts)
- [시도실패] 모바일 Lighthouse 랜딩 LCP(13.3초→8.7초로만 줄었음)는 폰트·JS가 아니라 액자 배너 이미지 3장 — 세로 화면에서 `178vh` sizes가 1465px폭×dpr 1.75로 w=3840을 골라 장당 0.5~0.7MB를 받음. 클릭 때 오버레이와 픽셀이 같아야 해 sizes를 함부로 못 줄인다 (web/src/lib/channels.ts)
- [결정] 기본 OG 이미지는 채널 배너 재사용, 사이트 주소는 SITE_URL → VERCEL_PROJECT_PRODUCTION_URL 순 — 새 에셋 없이 분위기를 맞추려 했고 가로로 긴 webp라 카카오 등에서 잘릴 수 있어 문제 되면 1200×630 전용 이미지 (web/src/lib/seo.ts, web/src/lib/site-origin.ts)
- [규칙] SITE_URL은 스킴 없거나 잘못된 값이어도 빌드가 죽지 않게 보정하고 안 되면 다음 후보·localhost로 폴백 — 잘못된 값이면 운영 OG·sitemap이 localhost로 찍히니 시크릿 확인 (web/src/lib/site-origin.ts)
