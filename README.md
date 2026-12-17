# perfan

개인 사이트 리빌드: 기술 블로그 + 노래/앨범 점수 평가(100점 만점) + 권한(방문자 조회, 본인 작성).

## 구조

```
api/   Spring Boot 4 (Java 21, Gradle) 백엔드
web/   Next.js (TypeScript, TanStack Query) 프론트엔드
docker-compose.yml   로컬 개발용 PostgreSQL
deploy/              운영 compose + Caddyfile (.github/workflows: CI, 배포)
```

## 로컬 실행

필요: JDK 21, Node 22+, Docker (테스트는 Testcontainers 사용)

```bash
# 1. DB
docker compose up -d

# 2. API (http://localhost:8080, 헬스체크: /actuator/health)
cd api && ./gradlew bootRun

# 3. Web (http://localhost:3000, /api 요청은 8080으로 프록시)
cd web && npm install && npm run dev
```

## 원칙

- 단순 CRUD는 JPA, 검색·통계 조회는 직접 SQL
- 스키마는 Flyway 마이그레이션(`api/src/main/resources/db/migration/V1__*.sql`)으로 직접 작성, `ddl-auto: validate`
- 배포(예정): EC2 1대 + Docker Compose(Caddy + api + postgres), 이미지는 ghcr.io, GitHub Actions SSH 배포
