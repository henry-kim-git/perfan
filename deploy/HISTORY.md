# deploy history
배포 구성 작업 중 코드에 드러나지 않는 시도 실패·규칙·습관 기록.

- [규칙] EC2의 ~/perfan/deploy/.env(DB_PASSWORD, SITE_ADDRESS, SITE_URL)는 deploy.yml이 만들지 않으므로 서버에서 직접 작성 / IP 접속은 SITE_ADDRESS=:80(HTTP), 도메인 확보 후 도메인으로 교체, SITE_URL이 없으면 링크 미리보기 이미지가 localhost를 가리킴 (deploy/docker-compose.prod.yml)
- [결정] 개발 초기엔 AWS 비용 때문에 EC2를 종료하고 deploy.yml을 workflow_dispatch 전용으로 둠 / 서버를 다시 켜면 push 트리거 복구 + EC2_HOST 시크릿 갱신 (.github/workflows/deploy.yml)
- [결정] 글 원문은 web 이미지에 넣지 않고 서버 ~/perfan/content를 읽기 전용으로 마운트 — ghcr 이미지는 누구나 받을 수 있고 public 저장소의 빌드 캐시는 외부 PR이 읽을 수 있음 (.github/workflows/deploy.yml)
- [규칙] 콘텐츠를 읽는 페이지는 빌드 시 정적 생성하지 않는다 — 빌드에는 글이 없음 (web/Dockerfile)
- [결정] 무료 테스트 배포는 Vercel(web) + Render 무료(api) + Neon(DB) — EC2는 비용, Oracle 무료 VM은 카드 등록이 계속 실패 / 이 compose·Caddyfile은 EC2로 돌아갈 때 쓰고 그때 deploy.yml의 ghcr 푸시·SSH 배포를 git 기록에서 복원 (.github/workflows/deploy.yml, render.yaml)
- [규칙] Vercel 프로젝트는 Git 연동 없이 만든다 — 연동하면 Vercel이 콘텐츠 없이 자동 빌드함 / 워크플로가 vercel build --prebuilt로만 배포 (.github/workflows/deploy.yml)
- [규칙] 글은 런타임에 process.cwd()/content에서 읽어서 Vercel 함수 번들에 자동 포함되지 않음 — outputFileTracingIncludes로 포함 (web/next.config.ts)
- [규칙] 로그인 리다이렉트는 상대 경로(use-relative-redirects)로 내려 브라우저의 Vercel 도메인 기준으로 풀리게 하고, 구글 redirect_uri는 프록시를 두 번 거쳐 forwarded 헤더를 믿기 어려우므로 OAUTH_REDIRECT_URI로 고정 (api/src/main/resources/application.yml)
- [주의] /internal/revalidate는 Vercel에서 Caddy 차단이 없다 — REVALIDATE_SECRET으로만 보호됨 (web/src/app/internal/revalidate/route.ts)
- [주의] Render 무료는 15분 무요청 시 잠들어 첫 접속이 1분 정도 느리고 512MB라 JAVA_TOOL_OPTIONS로 힙을 제한 (render.yaml)
- [규칙] 배포 URL 스모크 테스트는 Deployment Protection에 막힐 수 있어 보호를 켰다면 VERCEL_AUTOMATION_BYPASS_SECRET 시크릿 등록 (.github/workflows/deploy.yml)
- [시도실패] 워크플로 최상위 env에서 secrets 참조 — Actions가 파일 검증에서 0초 만에 실패시키고 workflow_dispatch도 등록 안 됨 / job 단위 env로 이동 (.github/workflows/deploy.yml)
- [시도실패] 워크플로 run 값에 `: `(콜론+공백)이 든 한 줄 문자열 — YAML 문법 오류로 파일 전체가 실행 거부됨(Actions는 0초 실패로만 표시) / 블록 스칼라(|)로 작성하고 push 전에 web의 js-yaml로 파싱 확인 (.github/workflows/deploy.yml)
- [시도실패] outputFileTracingIncludes로 content/**를 넣었더니 체크아웃된 content/.git까지 번들에 들어가 vercel deploy가 "version-control files" 오류로 거부 / 워크플로에서 content/.git을 지우고 outputFileTracingExcludes로도 제외 (web/next.config.ts, .github/workflows/deploy.yml)
- [결정] 버전 원본은 루트 package.json 하나, api/build.gradle의 version은 올리지 않음 — api/Dockerfile이 *-SNAPSHOT.jar 이름에 의존 / 배포가 실패한 버전은 태그 없이 건너뛰고 patch를 올려 다시 머지 (scripts/check-version-bump.mjs, .github/workflows/deploy.yml)
- [결정] develop 배포의 Render 서비스 ID는 GitHub Environment 대신 별도 이름 시크릿(RENDER_SERVICE_ID_DEV) — 같은 이름이면 develop 값이 빠졌을 때 운영 api에 배포됨 (.github/workflows/deploy.yml)
