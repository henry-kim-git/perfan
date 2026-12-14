# deploy history
배포 구성 작업 중 코드에 드러나지 않는 시도 실패·규칙·습관 기록.

- [규칙] EC2의 ~/perfan/deploy/.env(DB_PASSWORD, SITE_ADDRESS, SITE_URL)는 deploy.yml이 만들지 않으므로 서버에서 직접 작성 / IP 접속은 SITE_ADDRESS=:80(HTTP), 도메인 확보 후 도메인으로 교체, SITE_URL이 없으면 링크 미리보기 이미지가 localhost를 가리킴 (deploy/docker-compose.prod.yml)
- [결정] 개발 초기엔 AWS 비용 때문에 EC2를 종료하고 deploy.yml을 workflow_dispatch 전용으로 둠 / 서버를 다시 켜면 push 트리거 복구 + EC2_HOST 시크릿 갱신 (.github/workflows/deploy.yml)
- [결정] 글 원문은 web 이미지에 넣지 않고 서버 ~/perfan/content를 읽기 전용으로 마운트 — ghcr 이미지는 누구나 받을 수 있고 public 저장소의 빌드 캐시는 외부 PR이 읽을 수 있음 (.github/workflows/deploy.yml)
- [규칙] 콘텐츠를 읽는 페이지는 빌드 시 정적 생성하지 않는다 — 빌드에는 글이 없음 (web/Dockerfile)
