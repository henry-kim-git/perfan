# perfan

기술 블로그와 노래·앨범 점수 평가(100점 만점)를 한 사이트에 담은 개인 사이트입니다. 방문자는 조회만 하고, 글과 평론은 본인(관리자)만 씁니다.

<p>
  <img src="docs/images/landing.png" alt="랜딩: 거울 액자 세 개로 About·Blog·Music을 고르는 화면" width="100%">
</p>

세 채널(About·Blog·Music)을 아치형 거울 액자로 세운 랜딩에서 시작해, 고른 액자가 그 페이지의 배너로 커지며 이어집니다.

## 화면

| | |
|---|---|
| <img src="docs/images/about.png" alt="About"> | <img src="docs/images/blog.png" alt="Blog 목록"> |
| **About** — 소개, 일하는 방식, 가로 연혁 | **Blog** — 태그 탭과 카드 그리드 |
| <img src="docs/images/post.png" alt="글 상세"> | <img src="docs/images/music.png" alt="Music 목록"> |
| **글 상세** — 목차, 읽기 진행 바 | **Music** — 커버 그리드, Top picks, 정렬·검색 |
| <img src="docs/images/music-review.png" alt="평론 상세"> | <img src="docs/images/landing-mobile.png" alt="모바일 랜딩" width="240"> <img src="docs/images/music-mobile.png" alt="모바일 Music" width="240"> |
| **평론 상세** — 점수, Details, 다른 평론 | **모바일** — 액자가 세로로 쌓이고 메뉴는 사이드바 |

## 주요 기능

- **블로그** — Markdown 원문(private 저장소)을 빌드에 포함하고, 글별 노출 여부는 API에서 받아 교차 필터링. 태그 탭, 목차, 읽기 진행 바, 이전/다음 글. 노출 여부와 게시일은 관리자 화면에서 바꾼다.
- **음악 평론** — 앨범·싱글에 100점 만점 점수와 짧은 평론. 정렬·연도·검색·무한 스크롤, 커버 그리드/리스트 전환, 추천 평론. iTunes로 커버, MusicBrainz로 장르·참여자를 채운다.
- **관리자** — Google 로그인 후 이메일이 일치하면 JWT를 HttpOnly 쿠키로 발급. 글 노출 토글, 평론 작성·수정, MusicBrainz 불러오기.
- **디자인 시스템** — 색·타입·간격·모션 토큰, 320px부터 TV(3840px)까지 반응형, 접근성(AA 대비, 포커스 링, reduced-motion), 페이지별 레퍼런스 분석은 [docs/design.md](docs/design.md).

## 기술 스택

| 영역 | 사용 기술 |
|---|---|
| Web | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, TanStack Query, anime.js, Vitest, oxlint |
| API | Spring Boot 4.2 (Java 21), Spring Web MVC·Data JPA·Security(OAuth2 client), JJWT, Flyway, Sentry |
| DB | PostgreSQL 17 (로컬 Docker, 운영 Neon) |
| 인프라 | Vercel(web), Render(api), GitHub Actions(CI·배포) |

## 구조

```
api/       Spring Boot 백엔드 (패키지 com.perfan.api: auth, music, post, common, config)
web/       Next.js 프론트엔드 (web/content는 private 저장소의 글, gitignore)
docs/      API 목록, ERD, 화면 흐름, 디자인 시스템
deploy/    EC2 이전용으로 남겨 둔 compose + Caddyfile (지금은 쓰지 않음)
docker-compose.yml   로컬 개발용 PostgreSQL
.github/workflows/   ci.yml(테스트·린트·빌드), deploy.yml(Vercel 배포)
```

## 배포

무료 구성입니다. 브라우저는 Vercel 도메인만 보고, `/api/*`는 `next.config.ts` rewrites가 Render의 API로 프록시합니다.

- **web**: main push마다 GitHub Actions가 빌드해 Vercel에 배포. 배포 직전에 `scripts/wait-for-render.mjs`가 Render의 live 배포가 이 커밋의 `api/`를 담을 때까지 기다려, 새 web이 옛 api를 호출하는 일을 막는다.
- **api**: Render 무료(`render.yaml` Blueprint), main push 때 Render가 직접 빌드.
- **DB**: Neon. 스키마는 Flyway 마이그레이션.

## 로컬 실행

필요: JDK 21, Node 22+, Docker (API 테스트는 Testcontainers 사용)

```bash
# 1. DB (localhost:5432, db/user/pw 모두 perfan)
docker compose up -d

# 2. API (http://localhost:8080, 헬스체크 /actuator/health)
cd api && ./gradlew bootRun

# 3. Web (http://localhost:3000, /api 요청은 8080으로 프록시)
cd web && npm install && npm run dev
```

테스트: `cd api && ./gradlew test`, `cd web && npm run lint && npm test && npm run build`.

## 원칙

- 단순 CRUD는 JPA, 검색·통계 조회는 직접 SQL.
- 스키마는 Flyway 마이그레이션(`api/src/main/resources/db/migration/`)으로 직접 작성하고 `ddl-auto: validate`.
- 프론트는 API를 항상 `/api` 접두사로 호출.
- 소스 코드에 주석을 쓰지 않는다. 주석이 필요하다고 느끼면 이름·추출·타입으로 의도를 드러내도록 리팩토링하고, `scripts/check-no-comments.mjs`가 CI에서 강제한다.
- 시도 실패와 코드에 없는 규칙은 각 폴더의 `HISTORY.md`에 남긴다 ([web](web/HISTORY.md), [api](api/HISTORY.md)).

## 문서

- [docs/api.md](docs/api.md) — API 목록
- [docs/erd.md](docs/erd.md) — 데이터 모델
- [docs/screen-flow.md](docs/screen-flow.md) — 화면 흐름
- [docs/design.md](docs/design.md) — 디자인 토큰과 레퍼런스 분석
