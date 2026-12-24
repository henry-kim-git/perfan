# 배포

무료 구성(Vercel + Render + Neon)입니다. main에 push하면 GitHub Actions가 CI를 통과한 커밋만 배포합니다. `api/`가 바뀌었으면 Render에 배포를 요청하고, 그 api가 live가 된 뒤에 web을 배포합니다.

## 배포 흐름

```mermaid
flowchart TB
  push(["main에 push (PR 머지)"])

  subgraph gha ["GitHub Actions · deploy.yml"]
    direction TB
    s0["CI (ci.yml)<br/>실패하면 배포 중단"] --> s1["private 콘텐츠 저장소 checkout<br/>(CONTENT_DEPLOY_KEY)"] --> s2["check:content<br/>frontmatter · 이미지 · 민감정보 검사"]
    s2 --> s3["vercel build --prod"]
    s3 --> s4["wait-for-render<br/>필요하면 배포 요청, live까지 대기"]
    s4 --> s5["vercel deploy --prebuilt --prod"]
    s5 --> s6["smoke test: GET /"]
  end

  subgraph render ["Render (무료)"]
    direction TB
    r1["Docker 빌드<br/>자동 배포 끔"] --> r2["perfan-api live<br/>헬스체크 /actuator/health"]
  end

  push --> s0
  s4 -. "Render API로 배포 요청" .-> r1
  s4 -. "live 커밋 폴링" .-> r2
  s5 --> vercel["Vercel (web)"]
  r2 --> neon[("Neon PostgreSQL<br/>Flyway 마이그레이션")]
```

- 새 web이 옛 api를 호출하면 404가 나므로, Render의 live 배포가 같은 `api/`를 담은 뒤에 Vercel에 올립니다(`scripts/wait-for-render.mjs`). 커밋 SHA가 아니라 `api/` 내용을 기준으로 보므로, `api/`가 그대로면 배포를 요청하지 않습니다. 다만 이 `api/`를 담지 않은 배포가 진행 중이면 다시 요청합니다. 배포는 main에서만 실행합니다.
- Render의 "CI 통과 후 배포" 설정은 쓰지 않습니다. 커밋의 모든 검사를 기다리는데 배포 워크플로가 Render를 기다려 서로 멈춥니다.
- PR과 배포 전에 `ci.yml`이 주석 검사, api 테스트(Testcontainers), web lint·테스트·빌드를 돌립니다.

## 요청 흐름

```mermaid
flowchart LR
  browser(["브라우저"]) -->|"Vercel 도메인만 접속"| web["Next.js (Vercel)"]
  web -->|"/api/* rewrites"| api["Spring Boot (Render)"]
  api --> db[("Neon PostgreSQL")]
  content["perfan-content<br/>(private, 글 원문)"] -.->|"빌드에 포함"| web
  api -. "글 노출 변경 시 /internal/revalidate" .-> web
```
