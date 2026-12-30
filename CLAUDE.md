# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 개요

개인 사이트 리빌드 모노레포: 기술 블로그 + 노래/앨범 점수 평가(100점 만점) + 권한(방문자 조회, 본인 작성).

- `api/` — Spring Boot 4.2 (Java 21, Gradle, 패키지 `com.perfan.api`). Web MVC, JPA, Validation, Actuator, Flyway, PostgreSQL, Lombok, Security(+OAuth2 client, JJWT), Sentry. 인증은 Google OAuth 로그인 + JWT HttpOnly 쿠키(`auth/`, `config/SecurityConfig`): GET /api/**·로그아웃·health는 공개(`/api/auth/me`는 로그인 필요), `/api/admin/**`는 `ADMIN_EMAIL` 관리자만.
- `web/` — Next.js 16 (App Router) + React 19 + TypeScript + TanStack Query. 린터는 oxlint, 테스트는 Vitest. `output: standalone`.
- `docker-compose.yml` — 로컬 개발용 PostgreSQL 17만 띄운다 (api/web은 각자 로컬 실행).
- 배포(현재, 무료): web은 Vercel(`.github/workflows/deploy.yml`이 main·develop push마다 빌드·배포; VERCEL_TOKEN/VERCEL_ORG_ID/VERCEL_PROJECT_ID 시크릿. CI(`ci.yml`)를 통과해야 배포한다. 배포 직전에 `scripts/wait-for-render.mjs`가 live·진행 중인 Render 배포에 이 커밋의 `api/`가 없거나 그것을 담지 않은 배포가 진행 중이면 배포를 요청하고 live까지 기다리며 RENDER_API_KEY/RENDER_SERVICE_ID 시크릿이 필요), api는 Render 무료(`render.yaml` Blueprint, 자동 배포 끔), DB는 Neon. 브라우저는 Vercel 도메인만 보고 `/api/*`는 `next.config.ts` rewrites(API_ORIGIN=Render 주소)가 Render로 프록시한다. `ci.yml`은 PR과 배포 전에 테스트/린트/빌드.
- 공개 화면은 web의 fetch 캐시로 응답해 잠든 api를 기다리지 않는다. api는 글·평론을 저장하면 `/internal/revalidate`를 호출하고, 관리자 화면은 캐시 없이 조회한다. 운영 api를 깨워 두는 일정과 무료 한도는 `docs/deploy.md`.
- `deploy/` — EC2 이전용으로 남겨 둔 `docker-compose.prod.yml`(caddy+web+api+postgres)와 `Caddyfile`. 지금은 쓰지 않는다.
- 블로그 MD 원문은 private 저장소 `perfan-content`에 있고 `web/content`(gitignore)로 체크아웃한다. deploy 워크플로가 `CONTENT_DEPLOY_KEY` 시크릿으로 받아 `check:content` 검사 후 Vercel 빌드에 포함하므로 Vercel 프로젝트는 Git 연동 없이 만들고, CI에는 콘텐츠가 없다. 로컬에서는 `web/content`에 직접 clone한다. 새 글은 `/write-post <inspiration>` 스킬로 작성해 등록하고, 노출·게시일은 `/admin/posts`에서 바꾼다.

## 명령어

```bash
docker compose up -d                 # DB (localhost:5432, db/user/pw 모두 perfan)

cd api
./gradlew bootRun --args=--spring.profiles.active=local  # http://localhost:8080, 헬스체크 /actuator/health (프로필 없이는 JWT_SECRET·REVALIDATE_SECRET 필수)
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
- 프론트는 API를 항상 `/api` 접두사로 호출한다 (dev는 next.config.ts rewrites, 운영은 Vercel rewrites, EC2 이전 후엔 Caddy 라우팅). actuator는 `health`만 노출.
- 각 scope 폴더의 `HISTORY.md`는 시도 실패·코드에 없는 규칙·교정된 습관을 담는다.
- 배포: 지금은 Vercel + Render + Neon 무료. 프로젝트가 어느 정도 완성되면 EC2 1대 + Docker Compose(`deploy/`)로 옮길 예정.

## 브랜치·버전·서버

- `feature → develop → main`. 새 브랜치는 최신 `develop`에서 만들고 PR도 `develop`에 올린다. 급한 수정만 `main`에서 `hotfix/*`로 갈라 `main`에 넣고, 바로 `develop`에도 합친다.
- 버전 원본은 루트 `package.json`의 `version` 하나다. feature 브랜치는 바꾸지 않고 `/release`가 올린다. `main` PR은 merge commit으로 머지한다.
- `main`은 운영, `develop`은 배포된 상태로 실험하는 서버(Vercel Preview 고정 주소 + `perfan-api-dev` + Neon `develop` 브랜치)다.
- 운영 배포가 성공하면 태그·Release가 생기고 develop DB가 운영 상태로 초기화된다. 자세한 내용은 `docs/deploy.md`.

## 문서

- 동작을 바꾼 커밋에서 아래 표의 문서도 함께 고친다. 문서만 따로 몰아서 고치지 않는다.
- "아직 없음", "현재는 초기 단계" 같은 진행 상태는 문서에 적지 않는다.

| 바뀐 것 | 문서 | 자동 검사 |
|---|---|---|
| API 경로·필드·권한 | `docs/api.md` | 메서드·경로만 |
| 테이블·컬럼·제약·인덱스 | `docs/erd.md` | 테이블·컬럼·타입만 |
| 화면 추가·이동, 화면이 쓰는 API | `docs/screen-flow.md` | 화면 경로, `api.md`에 있는 API인지 |
| 워크플로·서버·환경변수·릴리스 | `docs/deploy.md` | 없음 |
| 디자인 토큰·모션 | `docs/design.md` | 없음 |
| 기능·기술 스택·실행 방법 | `README.md`, `CLAUDE.md` | 없음 |

## 주석 금지

- 소스 코드(`api/src`의 Java·SQL, `web/src`의 ts/tsx)에는 주석을 쓰지 않는다. Javadoc·TSDoc·`//`·`/* */`·`--` 모두 포함. yml·Dockerfile·Caddyfile·gradle 같은 설정 파일은 대상이 아니다.
- 주석이 필요하다고 느끼면 코드가 의도를 드러내지 못한다는 신호다. 주석을 달지 말고 리팩토링한다: 이름 바꾸기, 메서드·상수 추출, 타입·정적 팩토리로 제약 표현, SQL은 제약 조건에 의미 있는 이름 부여.
- 강제 장치: `scripts/check-no-comments.mjs`. Claude가 Edit/Write 한 파일은 `.claude/settings.json`의 PostToolUse hook이 검사해 막고, CI의 `no-comments` job이 전체를 검사한다. 로컬 전체 검사: `node scripts/check-no-comments.mjs`.
