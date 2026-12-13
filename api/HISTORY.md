# api history
api 작업 중 코드에 드러나지 않는 시도 실패·규칙·습관 기록.

- [시도실패] 테스트 베이스에 @Testcontainers/@Container 사용 — 클래스마다 컨테이너가 멈춰 캐시된 컨텍스트가 죽은 포트로 접속(2번째 클래스부터 ConnectException) / static 초기화에서 한 번만 start (api/src/test/java/com/perfan/api/PostgresIntegrationTest.java)
- [규칙] 엔티티의 Instant는 마이크로초로 truncate해서 생성 — Postgres timestamptz는 마이크로초 반올림 저장이라 Linux CI(나노초)에서 저장값과 달라짐; Windows 로컬에선 재현 안 됨 (api/src/main/java/com/perfan/api/post/PostVisibility.java)
- [결정] OAuth2 인가·콜백 경로를 /api/auth/** 아래로 옮김 — Caddy와 Next rewrites가 /api만 api로 보내서 기본 경로(/oauth2, /login/oauth2)는 api에 닿지 않음. redirect_uri는 forward-headers-strategy로 프록시 호스트 기준 (api/src/main/java/com/perfan/api/config/SecurityConfig.java)
