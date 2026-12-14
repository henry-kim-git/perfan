# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 개요

개인 사이트 리빌드 모노레포: 기술 블로그 + 노래/앨범 별점 평가 + 권한(방문자 조회, 본인 작성). 현재는 초기 세팅 단계로 도메인 코드는 아직 없다 (`ApiApplication`, Flyway 마이그레이션 디렉터리는 비어 있음).

- `api/` — Spring Boot 4.2 (Java 21, Gradle, 패키지 `com.perfan.api`). Web MVC, JPA, Validation, Actuator, Flyway, PostgreSQL, Lombok, Security(+OAuth2 client, JJWT), Sentry. 인증은 `config/SecurityConfig`(현재 GET /api/** 및 health만 공개, JWT·Google 로그인은 미구현).
- `web/` — Next.js 16 (App Router) + React 19 + TypeScript + TanStack Query. 린터는 oxlint, 테스트는 Vitest. `output: standalone`.
- `docker-compose.yml` — 로컬 개발용 PostgreSQL 17만 띄운다 (api/web은 각자 로컬 실행).
- `deploy/` — 운영용 `docker-compose.prod.yml`(caddy+web+api+postgres)와 `Caddyfile`(`/api/*`→api, 나머지→web). `.github/workflows/` — `ci.yml`(테스트/린트/빌드), `deploy.yml`(ghcr.io 푸시 + SSH 배포; EC2_HOST/EC2_USER/EC2_SSH_KEY 시크릿 필요). 블로그 MD 원문은 private 저장소 `perfan-content`에 있고 `web/content`(gitignore)로 체크아웃한다. web 이미지는 누구나 받을 수 있으므로 원문을 넣지 않는다. deploy는 `CONTENT_DEPLOY_KEY` 시크릿으로 받아 서버 `~/perfan/content`에 복사하고 web에 읽기 전용으로 마운트하며, CI와 이미지 빌드에는 콘텐츠가 없다. 로컬에서는 `web/content`에 직접 clone한다. 새 글은 `/write-post <inspiration>` 스킬로 작성해 등록하고, 노출·게시일은 `/admin/posts`에서 바꾼다.

## 명령어

```bash
docker compose up -d                 # DB (localhost:5432, db/user/pw 모두 perfan)

cd api
./gradlew bootRun                    # http://localhost:8080, 헬스체크 /actuator/health
./gradlew test                       # 전체 테스트
./gradlew test --tests com.perfan.api.ApiApplicationTests   # 단일 테스트 클래스
./gradlew test --tests '*ApiApplicationTests.methodName'    # 단일 메서드

cd web
npm install
npm run dev                          # http://localhost:3000, /api → localhost:8080 rewrites (next.config.ts). 미노출 글도 "미공개"로 표시
npm run build                        # next build
npm run lint                         # oxlint
npm test                             # vitest run
npm run check:content                # web/content 글 검사 (frontmatter·cover·이미지·민감정보 패턴)
npm run image -- <slug> <name> "<주제>"  # Gemini로 글 이미지 생성 (web/.env.local의 GEMINI_API_KEY, 호출당 과금)
```

테스트(`@SpringBootTest`)는 Testcontainers가 Postgres 컨테이너를 띄우므로 Docker가 실행 중이어야 한다.

## 아키텍처 규칙

- 단순 CRUD는 JPA, 검색·통계 조회는 직접 SQL.
- 스키마는 Flyway 마이그레이션(`api/src/main/resources/db/migration/V1__*.sql`)으로 직접 작성하고 `ddl-auto: validate`다. 엔티티를 추가/변경하면 반드시 대응하는 마이그레이션을 함께 작성해야 기동된다.
- DB 접속 정보는 `DB_URL`, `DB_USERNAME`, `DB_PASSWORD` 환경변수로 덮어쓸 수 있다 (기본값은 로컬 docker-compose 설정).
- 프론트는 API를 항상 `/api` 접두사로 호출한다 (dev는 next.config.ts rewrites, 운영은 Caddy 라우팅). actuator는 `health`만 노출.
- 각 scope 폴더의 `HISTORY.md`는 시도 실패·코드에 없는 규칙·교정된 습관을 담는다.
- 배포(예정): EC2 1대 + Docker Compose(Caddy + api + postgres), 이미지는 ghcr.io, GitHub Actions SSH 배포.

## 주석 금지

- 소스 코드(`api/src`의 Java·SQL, `web/src`의 ts/tsx)에는 주석을 쓰지 않는다. Javadoc·TSDoc·`//`·`/* */`·`--` 모두 포함. yml·Dockerfile·Caddyfile·gradle 같은 설정 파일은 대상이 아니다.
- 주석이 필요하다고 느끼면 코드가 의도를 드러내지 못한다는 신호다. 주석을 달지 말고 리팩토링한다: 이름 바꾸기, 메서드·상수 추출, 타입·정적 팩토리로 제약 표현, SQL은 제약 조건에 의미 있는 이름 부여.
- 강제 장치: `scripts/check-no-comments.mjs`. Claude가 Edit/Write 한 파일은 `.claude/settings.json`의 PostToolUse hook이 검사해 막고, CI의 `no-comments` job이 전체를 검사한다. 로컬 전체 검사: `node scripts/check-no-comments.mjs`.
