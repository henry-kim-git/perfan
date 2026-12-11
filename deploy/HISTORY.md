# deploy history
배포 구성 작업 중 코드에 드러나지 않는 시도 실패·규칙·습관 기록.

- [규칙] EC2의 ~/perfan/deploy/.env(DB_PASSWORD, SITE_ADDRESS)는 deploy.yml이 만들지 않으므로 서버에서 직접 작성 / IP 접속은 SITE_ADDRESS=:80(HTTP), 도메인 확보 후 도메인으로 교체 (deploy/docker-compose.prod.yml)
- [결정] 개발 초기엔 AWS 비용 때문에 EC2를 종료하고 deploy.yml을 workflow_dispatch 전용으로 둠 / 서버를 다시 켜면 push 트리거 복구 + EC2_HOST 시크릿 갱신 (.github/workflows/deploy.yml)
