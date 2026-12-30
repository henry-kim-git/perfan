# perfan

기술 블로그와 노래·앨범 점수 평가(100점 만점)를 한 사이트에 담은 개인 사이트.  
방문자는 조회만 하고, 글과 평론은 본인(관리자)만 씁니다.


<table>
  <tr>
    <td width="67%"><img src="docs/images/landing.png" alt="PC 랜딩"></td>
    <td width="33%"><img src="docs/images/landing-mobile.png" alt="모바일 랜딩"></td>
  </tr>
</table>

## 기능

- **블로그** — Markdown 글, 태그 탭, 목차, 읽기 진행 바
- **음악 평론** — 100점 만점 점수와 짧은 평론, 정렬·검색, iTunes·MusicBrainz 연동
- **관리자** — Google 로그인(JWT 쿠키), 글 노출 토글, 평론 작성·수정

## 기술 스택

| 영역 | 사용 기술 |
|---|---|
| Web | Next.js 16, React 19, TypeScript, Tailwind CSS v4, TanStack Query |
| API | Spring Boot 4 (Java 21), Spring Security, JPA, Flyway |
| DB | PostgreSQL 17 (Neon) |
| 인프라 | Vercel, Render, GitHub Actions |

## 로컬 실행

필요: JDK 21, Node 22+, Docker

```bash
docker compose up -d                  # DB
cd api && ./gradlew bootRun --args=--spring.profiles.active=local  # http://localhost:8080
cd web && npm install && npm run dev  # http://localhost:3000
```

`local` 프로필을 켜지 않으면 api는 `JWT_SECRET`·`REVALIDATE_SECRET`(각 32자 이상)을 요구합니다. 로컬 캐시 재검증을 쓰려면 `web/.env.local`의 `REVALIDATE_SECRET`을 `api/src/main/resources/application-local.yml`의 기본값과 같게 둡니다.

## 문서

[화면](docs/screens.md) · [배포](docs/deploy.md) · [API](docs/api.md) · [ERD](docs/erd.md) · [화면 흐름](docs/screen-flow.md) · [디자인](docs/design.md)

AI 작업 규칙은 [CLAUDE.md](CLAUDE.md), 시도 실패와 결정은 [web](web/HISTORY.md)·[api](api/HISTORY.md) HISTORY.md에 있습니다(랜딩·채널 전환은 [home](web/src/components/home/HISTORY.md), 헤더·배너는 [layout](web/src/components/layout/HISTORY.md), 음악은 [music](web/src/components/music/HISTORY.md), About은 [about](web/src/components/about/HISTORY.md)).
