# 배포

무료 구성(Vercel + Render + Neon)입니다. main에 push하면 web은 GitHub Actions가, api는 Render가 각자 배포하고, 두 배포가 어긋나지 않도록 web 배포가 Render를 기다립니다.

## 배포 흐름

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

## 요청 흐름

```mermaid
flowchart LR
  browser(["브라우저"]) -->|"Vercel 도메인만 접속"| web["Next.js (Vercel)"]
  web -->|"/api/* rewrites"| api["Spring Boot (Render)"]
  api --> db[("Neon PostgreSQL")]
  content["perfan-content<br/>(private, 글 원문)"] -.->|"빌드에 포함"| web
  api -. "글 노출 변경 시 /internal/revalidate" .-> web
```
