# api history
api 작업 중 코드에 드러나지 않는 시도 실패·규칙·습관 기록.

- [시도실패] 테스트 베이스에 @Testcontainers/@Container 사용 — 클래스마다 컨테이너가 멈춰 캐시된 컨텍스트가 죽은 포트로 접속(2번째 클래스부터 ConnectException) / static 초기화에서 한 번만 start (api/src/test/java/com/perfan/api/PostgresIntegrationTest.java)
- [규칙] 엔티티의 Instant는 마이크로초로 truncate해서 생성 — Postgres timestamptz는 마이크로초 반올림 저장이라 Linux CI(나노초)에서 저장값과 달라짐; Windows 로컬에선 재현 안 됨 (api/src/main/java/com/perfan/api/post/PostVisibility.java)
- [결정] OAuth2 인가·콜백 경로를 /api/auth/** 아래로 옮김 — Caddy와 Next rewrites가 /api만 api로 보내서 기본 경로(/oauth2, /login/oauth2)는 api에 닿지 않음. redirect_uri는 forward-headers-strategy로 프록시 호스트 기준 (api/src/main/java/com/perfan/api/config/SecurityConfig.java)
- [규칙] `타입명::인스턴스메서드` 대신 람다를 쓴다(`item -> item.getComment()`) — VS Code null 분석이 67109822 경고를 냄; javac·CI에서는 안 보임. `this::`, `객체::`, static 참조는 허용 (api/src/test/java/com/perfan/api/music/MusicSchemaTest.java)
- [규칙] Java를 수정하면 빌드 통과만 보지 말고 IDE 진단의 경고도 확인한다(IDE 연결 시 mcp__ide__getDiagnostics) — null 분석 경고는 Gradle 출력에 없음 (.vscode/settings.json)
- [결정] web 재검증 호출이 실패해도 PATCH는 성공 — 노출은 이미 저장됐고 web 노출 목록 캐시의 5분 시간 재검증으로 결국 반영됨, warn 로그만 (api/src/main/java/com/perfan/api/post/WebCacheRevalidator.java)
- [규칙] RestClient.Builder 빈은 Boot 4에서 별도 모듈이라 없음 — 의존성 대신 RestClient.builder()를 직접 쓰고 타임아웃도 직접 지정 (api/src/main/java/com/perfan/api/post/WebCacheRevalidator.java)
- [결정] 페이지 응답은 자체 PageResponse{items,page,size,totalElements,totalPages} — Spring 직렬화 형식에 API 계약이 묶이지 않게 (common/PageResponse.java)
- [규칙] 관리자가 아닌 토큰은 403이 아니라 401(인증되지 않음으로 처리) — 관리자 API 테스트는 401로 기대 (auth/JwtCookieAuthenticationFilter)
- [결정] itunesId는 숫자만 허용 — 빈 문자열이 저장되면 unique 제약에 걸려 두 번째 저장부터 실패 (music/MusicWriteRequests)
- [결정] 음악 검색은 Spotify 대신 iTunes — Spotify Web API는 앱 소유자 Premium이 없으면 모두 403. KR 스토어는 결과가 비어 US를 씀 (music/itunes)
- [규칙] 아티스트 이름에 `&`, `, `, `feat.`, ` x `, ` × `, ` with `, ` vs `가 있으면 itunesId를 버린다 — iTunes는 합작 곡에 대표 아티스트 ID를 줘서, 저장하면 그 아티스트 이름이 합작 표기로 덮임 (music/itunes/ItunesResponses)
- [결정] 아티스트 이름은 itunesId가 같을 때만 바꾸고, 다르면 앨범·곡을 다른 아티스트로 옮김 — 컴필레이션 앨범이 곡 아티스트 소유로 생겨 이름을 덮으면 그 아티스트의 모든 평론이 바뀜 (music/MusicCatalog)
- [결정] 곡 검색 결과의 releaseDate는 앨범에 쓰지 않음 — 선공개 싱글은 곡 날짜가 앨범 발매일보다 앞섬 (music/itunes/ItunesResponses)
- [결정] 아티스트는 itunesId가 없으면 이름으로도 연결한다 — 직접 입력과 iTunes가 따로 생기면 이름 수정이 일부 평론에만 반영됨, 동명이인 합쳐짐은 감수 (music/MusicCatalog)
- [결정] MusicBrainz 참여자는 프로듀서·작곡·작사·편곡을 앞으로 정렬한 뒤 30명에서 자름 — 연주자가 많은 앨범은 주요 역할이 저장 한도에 밀려남 (music/musicbrainz/MusicBrainzResponses)
