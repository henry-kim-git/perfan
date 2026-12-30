# 배포

무료 구성(Vercel + Render + Neon)입니다. `main`(운영)이나 `develop`(실험)에 push하면 GitHub Actions가 CI를 통과한 커밋만 배포합니다. `api/`가 바뀌었으면 Render에 배포를 요청하고, 그 api가 live가 된 뒤에 web을 배포합니다.

## 배포 흐름

```mermaid
flowchart TB
  push(["main · develop에 push"])

  subgraph gha ["GitHub Actions · deploy.yml"]
    direction TB
    s0["CI (ci.yml)<br/>실패하면 배포 중단"] --> s1["private 콘텐츠 저장소 checkout<br/>(CONTENT_DEPLOY_KEY)"] --> s2["check:content<br/>frontmatter · 이미지 · 민감정보 검사"]
    s2 --> s3["vercel build<br/>main은 --prod"]
    s3 --> s4["wait-for-render<br/>필요하면 배포 요청, live까지 대기"]
    s4 --> s5["vercel deploy --prebuilt<br/>main은 --prod"]
    s5 --> s6["smoke test: GET /"] --> s7["캐시 채우기<br/>warm-web-cache"]
  end

  subgraph render ["Render (무료)"]
    direction TB
    r1["Docker 빌드<br/>자동 배포 끔"] --> r2["perfan-api · perfan-api-dev live<br/>헬스체크 /actuator/health/readiness"]
  end

  push --> s0
  s4 -. "Render API로 배포 요청" .-> r1
  s4 -. "live 커밋 폴링" .-> r2
  s5 --> vercel["Vercel (web)"]
  r2 --> neon[("Neon PostgreSQL<br/>Flyway 마이그레이션")]
```

- 새 web이 옛 api를 호출하면 404가 나므로, Render의 live 배포가 같은 `api/`를 담은 뒤에 Vercel에 올립니다(`scripts/wait-for-render.mjs`). 커밋 SHA가 아니라 `api/` 내용을 기준으로 보므로, `api/`가 그대로면 배포를 요청하지 않습니다. 다만 이 `api/`를 담지 않은 배포가 진행 중이면 다시 요청합니다. 배포는 `main`과 `develop`에서만 실행합니다.
- Render의 "CI 통과 후 배포" 설정은 쓰지 않습니다. 커밋의 모든 검사를 기다리는데 배포 워크플로가 Render를 기다려 서로 멈춥니다.
- 배포 뒤 `scripts/warm-web-cache.mjs`가 API가 깰 때까지 기다렸다가 `/blog`, `/music`, `/about`과 sitemap의 글·평론을 열어 캐시를 채웁니다. 실패해도 배포는 성공이고 경고만 남깁니다.
- PR과 배포 전에 `ci.yml`이 주석 검사, api 테스트(Testcontainers), web lint·테스트·빌드를 돌립니다.

## 서버

| | 운영 | develop |
|---|---|---|
| 브랜치 | `main` | `develop` |
| web | Vercel Production | Vercel Preview, 저장소 변수 `DEV_HOST`의 고정 주소 |
| api | `perfan-api` | `perfan-api-dev` |
| DB | Neon 운영 브랜치 | Neon `develop` 브랜치 |

- develop 배포는 `DEV_HOST`가 없거나, Preview의 `API_ORIGIN`이 develop api가 아니면 중단합니다.
- develop의 `JWT_SECRET`·`REVALIDATE_SECRET`은 운영과 다른 값을 씁니다.

### 비밀값

api는 아래 두 환경변수가 없거나 32자 미만이면 기동에 실패합니다. Render 배포 전에 `perfan-api`와 `perfan-api-dev`에 모두 있는지 확인합니다. `render.yaml`의 `sync: false` 값은 Blueprint를 처음 만들 때만 입력받으므로 대시보드에서 직접 넣습니다.

| 환경변수 | 용도 |
|---|---|
| `JWT_SECRET` | 로그인 토큰 서명 (HS256) |
| `REVALIDATE_SECRET` | api가 web에 캐시 재검증을 요청할 때 쓰는 공유 값. web에도 같은 값을 넣습니다 |

개발용 기본값은 `local` 프로필(`application-local.yml`)에만 있고, 서버에서는 이 프로필을 켜지 않습니다.

## 잠드는 API 다루기

Render 무료는 15분 동안 요청이 없으면 잠들고 다시 뜨는 데 몇 분이 걸립니다. 공개 화면은 web의 캐시로 응답해 api를 기다리지 않고, 캐시할 수 없는 검색·필터·로그인을 위해 운영 api를 깨워 둡니다.

| 항목 | 값 |
|---|---|
| 호출 주소 | 운영 api의 `/actuator/health/readiness` (DB를 확인하지 않음) |
| 일정 | 외부 cron(cron-job.org), Asia/Seoul 08~24시, 10분 간격 |
| Render 무료 시간 | 워크스페이스당 월 750시간. 위 일정은 약 496시간이고 나머지는 develop 몫. 다 쓰면 두 서버가 월말까지 정지 |
| Neon 무료 한도 | 월 100 CU-hours. api는 안 쓰는 DB 연결을 닫아(`minimum-idle: 0`) Neon이 잠들 수 있게 함 |

- 24시간 호출하면 744시간이라 develop을 조금만 써도 한도를 넘습니다.
- Render의 Health Check Path도 `/actuator/health/readiness`입니다. `/actuator/health`는 DB를 확인해 Neon을 계속 깨웁니다.

## 버전과 릴리스

- 흐름은 `feature → develop → main`입니다. 버전 원본은 루트 `package.json`의 `version` 하나이고 feature 브랜치에서는 바꾸지 않습니다.
- `/release`를 `develop`에서 실행하면 버전을 올리고 `main` PR을 만듭니다. merge commit으로 머지합니다(squash·rebase는 다음 릴리스에서 충돌).
- `main` PR은 버전이 `main`보다 높아야 CI를 통과합니다.
- 운영 배포가 성공하면 `vX.Y.Z` 태그와 GitHub Release가 생기고, develop DB가 운영 상태로 초기화됩니다. develop에서 입력한 데이터는 사라집니다.
- 초기화는 `Reset develop DB` 워크플로로 직접 실행할 수도 있습니다. develop이 운영 마이그레이션을 모두 담지 않으면 건너뜁니다.
- 급한 수정은 `main`에서 `hotfix/*`를 만들어 `/release`로 올리고, 머지 후 `main`을 `develop`에 합칩니다.

## 요청 흐름

```mermaid
flowchart LR
  browser(["브라우저"]) -->|"Vercel 도메인만 접속"| web["Next.js (Vercel)"]
  web -->|"/api/* rewrites"| api["Spring Boot (Render)"]
  api --> db[("Neon PostgreSQL")]
  content["perfan-content<br/>(private, 글 원문)"] -.->|"빌드에 포함"| web
  api -. "글·평론 변경 시 /internal/revalidate" .-> web
```
