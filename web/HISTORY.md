# web HISTORY

- [결정] /admin 차단은 (protected) 서버 레이아웃의 /api/auth/me 호출로 한다 — proxy.ts 쿠키 확인은 만료 토큰을 못 거르고, JWT 직접 검증은 web과 시크릿을 공유해야 함 (web/src/app/admin/(protected)/layout.tsx)
- [규칙] 클라이언트 컴포넌트는 lib/auth.ts(next/headers 사용)를 import하지 않고 경로 상수는 lib/auth-paths.ts에서 가져온다
- [시도실패] Vitest에서 `next/image` 기본 export가 객체로 들어와 렌더 실패, `server.deps.inline`으로는 안 풀림 — `deps.optimizer.ssr`로 미리 번들 (web/vitest.config.mts)
- [규칙] 주석 검사기는 정규식 리터럴의 `\//`를 주석으로 판정한다 — 슬래시는 `[/]`로 쓴다 (scripts/check-no-comments.mjs)
- [결정] 재검증 엔드포인트는 /api 밖 /internal — /api/*는 Caddy가 api로 보내고, /internal/*은 Caddy가 외부에 404 (web/src/app/internal/revalidate/route.ts)
- [결정] images.minimumCacheTTL 60초 — 기본 4시간이면 숨긴 글 이미지가 최적화 캐시에 남음 (web/next.config.ts)
- [결정] 글 이미지는 Gemini API로 생성 — Claude가 그린 SVG는 너무 단순하고 글과 연결이 약해 교체 (web/scripts/generate-image.mjs)
- [시도실패] TaskStop으로 npm run dev를 끄면 Windows에서 자식 node가 남음 — 3000 포트를 확인하고 taskkill /T로 종료
- [결정] 별점 0.5는 ☆로 표시 — ½ 문자와 CSS로 반 자른 별은 어색해서 쓰지 않음 (web/src/lib/music.ts)
- [결정] 플레이리스트 곡 저장 뒤 PUT 응답으로 초안을 다시 세팅 — 새 곡이 trackId 없이 남으면 다음 저장에서 중복 생성 (web/src/app/admin/(protected)/music/playlists/[slug]/playlist-items-editor.tsx)
- [규칙] 플레이리스트 slug 'new'는 /admin/music/playlists/new 경로와 겹침 — 생성 폼에서만 막고 API는 허용 (web/src/app/admin/(protected)/music/playlists/new/playlist-create-form.tsx)
