# web HISTORY

- [결정] /admin 차단은 (protected) 서버 레이아웃의 /api/auth/me 호출로 한다 — proxy.ts 쿠키 확인은 만료 토큰을 못 거르고, JWT 직접 검증은 web과 시크릿을 공유해야 함 (web/src/app/admin/(protected)/layout.tsx)
- [규칙] 클라이언트 컴포넌트는 lib/auth.ts(next/headers 사용)를 import하지 않고 경로 상수는 lib/auth-paths.ts에서 가져온다
