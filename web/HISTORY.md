# web HISTORY

- [결정] /admin 차단은 (protected) 서버 레이아웃의 /api/auth/me 호출로 한다 — proxy.ts 쿠키 확인은 만료 토큰을 못 거르고, JWT 직접 검증은 web과 시크릿을 공유해야 함 (web/src/app/admin/(protected)/layout.tsx)
- [규칙] 클라이언트 컴포넌트는 lib/auth.ts(next/headers 사용)를 import하지 않고 경로 상수는 lib/auth-paths.ts에서 가져온다
- [시도실패] Vitest에서 `next/image` 기본 export가 객체로 들어와 렌더 실패, `server.deps.inline`으로는 안 풀림 — `deps.optimizer.ssr`로 미리 번들 (web/vitest.config.mts)
- [규칙] Vitest에는 `@/` 별칭이 없다 — 테스트 대상 lib 파일은 상대 경로로 import한다 (web/vitest.config.mts)
- [규칙] 주석 검사기는 정규식 리터럴의 `\//`를 주석으로 판정한다 — 슬래시는 `[/]`로 쓴다 (scripts/check-no-comments.mjs)
