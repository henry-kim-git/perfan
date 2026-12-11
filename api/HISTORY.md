# api history
api 작업 중 코드에 드러나지 않는 시도 실패·규칙·습관 기록.

- [시도실패] 테스트 베이스에 @Testcontainers/@Container 사용 — 클래스마다 컨테이너가 멈춰 캐시된 컨텍스트가 죽은 포트로 접속(2번째 클래스부터 ConnectException) / static 초기화에서 한 번만 start (api/src/test/java/com/perfan/api/PostgresIntegrationTest.java)
