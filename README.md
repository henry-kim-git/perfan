# perfan

기술 블로그와 노래·앨범 점수 평가(100점 만점)를 한 사이트에 담은 개인 사이트입니다. 방문자는 조회만 하고, 글과 평론은 본인(관리자)만 씁니다.

**사이트: [perfan.vercel.app](https://perfan.vercel.app)**

## 왜 만들었나

프론트엔드 개발자로서 화면만이 아니라 제품 전체를 혼자 끝까지 만들어 보려고 시작했습니다. 기획·디자인, Next.js 프론트, Spring Boot API, PostgreSQL 스키마, CI/CD 배포까지 직접 연결했고, 백엔드·DB는 만들면서 배운 부분이라 막힌 지점과 결정을 [api/HISTORY.md](api/HISTORY.md)에 남겼습니다.

## AI와 일한 방식

Claude Code와 함께 만들되, AI가 지켜야 할 규칙과 검사를 직접 설계했습니다.

- **규칙** — [CLAUDE.md](CLAUDE.md)에 아키텍처 규칙과 주석 금지 원칙을 명시.
- **자동 검사** — 파일을 고칠 때마다 [hook](.claude/settings.json)이 [`check-no-comments.mjs`](scripts/check-no-comments.mjs)를 돌리고, CI가 전체를 다시 검사.
- **반복 작업** — 글 작성·이미지 생성·콘텐츠 검사·게시를 [`/write-post` 스킬](.claude/skills/write-post/SKILL.md)로 묶음.
- **기록** — 시도 실패와 코드에 없는 규칙을 scope별 `HISTORY.md`에 축적.

## 화면

### 랜딩 — 거울 액자 리모콘

About·Blog·Music 세 채널을 아치형 금빛 거울 액자로 세웠습니다. 액자에 hover하면 아치가 사각형으로 펴지며 소개 문구가 올라오고, 클릭하면 액자가 그 페이지의 배너 위치로 바로 커지며 이어집니다. 모바일에서는 액자가 세로로 쌓이고, 클릭하면 나머지 두 액자가 접힌 뒤 확장합니다.

<table>
  <tr>
    <td width="67%"><img src="docs/images/landing.png" alt="PC 랜딩"></td>
    <td width="33%"><img src="docs/images/landing-mobile.png" alt="모바일 랜딩"></td>
  </tr>
  <tr>
    <td align="center"><sub>PC 1440×900</sub></td>
    <td align="center"><sub>Mobile 390×844</sub></td>
  </tr>
</table>

**모션: 랜딩 → 페이지 전환** (진입 → hover → 클릭 → 배너 도착)

<table>
  <tr>
    <td width="67%"><img src="docs/images/transition-pc.webp" alt="PC 랜딩에서 Blog로 전환되는 모션"></td>
    <td width="33%"><img src="docs/images/transition-mobile.webp" alt="모바일 랜딩에서 Music으로 전환되는 모션"></td>
  </tr>
  <tr>
    <td align="center"><sub>PC — Blog로 이동</sub></td>
    <td align="center"><sub>Mobile — Music으로 이동</sub></td>
  </tr>
</table>

### 채널 페이지 — 배너 + 본문

<table>
  <tr>
    <td width="33%"><img src="docs/images/about.png" alt="About"></td>
    <td width="33%"><img src="docs/images/blog.png" alt="Blog 목록"></td>
    <td width="33%"><img src="docs/images/music.png" alt="Music 목록"></td>
  </tr>
  <tr>
    <td align="center"><sub><b>About</b> — 소개, 일하는 방식, 가로 연혁</sub></td>
    <td align="center"><sub><b>Blog</b> — 태그 탭과 카드 그리드</sub></td>
    <td align="center"><sub><b>Music</b> — Top picks, 정렬·검색, 커버 그리드</sub></td>
  </tr>
</table>

### 상세

<table>
  <tr>
    <td width="50%"><img src="docs/images/post.png" alt="글 상세"></td>
    <td width="50%"><img src="docs/images/music-review.png" alt="평론 상세"></td>
  </tr>
  <tr>
    <td align="center"><sub><b>글 상세</b> — 목차, 읽기 진행 바</sub></td>
    <td align="center"><sub><b>평론 상세</b> — 점수, Details, 다른 평론</sub></td>
  </tr>
</table>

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

무료 구성(Vercel + Render + Neon)입니다. main에 push하면 web은 GitHub Actions가, api는 Render가 각자 배포하고, 두 배포가 어긋나지 않도록 web 배포가 Render를 기다립니다.

### 배포 흐름

```mermaid
flowchart TB
  push(["main에 push (PR 머지)"])

  subgraph gha ["GitHub Actions · deploy.yml"]
    direction TB
    s1["private 콘텐츠 저장소 checkout<br/>(CONTENT_DEPLOY_KEY)"] --> s2["check:content<br/>frontmatter · 이미지 · 민감정보 검사"]
    s2 --> s3["vercel build --prod"]
    s3 --> s4["wait-for-render<br/>Render live 배포가 이 커밋의 api/를 담을 때까지 대기"]
    s4 --> s5["vercel deploy --prebuilt --prod"]
    s5 --> s6["smoke test: GET /"]
  end

  subgraph render ["Render (무료)"]
    direction TB
    r1["Docker 빌드<br/>api/가 바뀐 커밋만 배포"] --> r2["perfan-api live<br/>헬스체크 /actuator/health"]
  end

  push --> s1
  push --> r1
  s4 -. "Render API로 live 커밋 폴링" .-> r2
  s5 --> vercel["Vercel (web)"]
  r2 --> neon[("Neon PostgreSQL<br/>Flyway 마이그레이션")]
```

- 새 web이 옛 api를 호출하면 404가 나므로, Render의 live 배포가 같은 `api/`를 담은 뒤에 Vercel에 올립니다(`scripts/wait-for-render.mjs`). Render는 `api/`가 안 바뀐 커밋은 배포하지 않아, 커밋 SHA가 아니라 `api/` 내용을 기준으로 기다립니다.
- PR에서는 `ci.yml`이 주석 검사, api 테스트(Testcontainers), web lint·테스트·빌드를 돌립니다.

### 요청 흐름

```mermaid
flowchart LR
  browser(["브라우저"]) -->|"Vercel 도메인만 접속"| web["Next.js (Vercel)"]
  web -->|"/api/* rewrites"| api["Spring Boot (Render)"]
  api --> db[("Neon PostgreSQL")]
  content["perfan-content<br/>(private, 글 원문)"] -.->|"빌드에 포함"| web
  api -. "글 노출 변경 시 /internal/revalidate" .-> web
```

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
