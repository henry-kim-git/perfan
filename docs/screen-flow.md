# 화면 흐름

## 방문자

```mermaid
flowchart TD
    Home["/ 랜딩<br/>소개 · 대표 프로젝트 3 · 최신 글 3 · 최근 평론 3 · 플레이리스트"]
    Portfolio["/portfolio<br/>프로젝트 4개 (정적 MD)"]
    BlogList["/blog<br/>글 목록 · 태그/시리즈 필터"]
    BlogPost["/blog/[slug]<br/>본문 · 목차 · 이전/다음"]
    Music["/music<br/>평론 카드 + 플레이리스트"]
    NotFound["404"]

    Home --> Portfolio
    Home --> BlogList
    Home -->|최신 글| BlogPost
    Home --> Music
    BlogList --> BlogPost
    BlogPost -->|이전/다음| BlogPost
    BlogPost --> BlogList
    BlogList -.->|미노출 slug 직접 접근| NotFound
    Music -->|평론 카드 펼치기| Music
    Music -->|Spotify 열기| Spotify([Spotify 외부 링크])
```

`/music` 한 페이지 안에서: 앨범/곡 필터, 태그 필터(`grammy-2027` 등), 평론 카드 펼치기, 플레이리스트 섹션(곡별 한 줄 코멘트 + Spotify 링크).

## 관리자 (숨은 경로, 어디에도 링크하지 않음, noindex)

```mermaid
flowchart TD
    Login["/admin/login"] -->|Google 로그인| OAuth{{Google OAuth}}
    OAuth -->|이메일 == ADMIN_EMAIL| Admin["/admin"]
    OAuth -->|불일치| Login
    Anon["비로그인으로 /admin 접근"] --> Login

    Admin --> Posts["/admin/posts 글 목록 + 노출 토글 · 게시일"]
    Admin --> Reviews["평론 목록/작성/수정/삭제"]
    Admin --> Playlists["플레이리스트 편집"]
    Reviews --> Search["Spotify 검색"]
    Playlists --> Search
    Search -->|선택 → 폼 자동 채우기| Reviews
    Search -->|선택 → 곡 추가| Playlists
    Search -.->|결과 없음| Manual["수동 입력 폴백"]
    Manual --> Reviews
    Admin -->|로그아웃| Login
```

## 화면 ↔ API 매핑

| 화면 | 사용 API |
|---|---|
| `/` | `GET /api/home`, `GET /api/posts/visible` |
| `/portfolio` | 없음 (정적) |
| `/blog`, `/blog/[slug]` | `GET /api/posts/visible` (본문은 MD) |
| `/music` | `GET /api/music/reviews`, `GET /api/music/reviews/{id}`, `GET /api/music/playlists`, `GET /api/music/playlists/{slug}` |
| `/admin/login` | `GET /api/auth/oauth2/authorization/google`, `GET /api/auth/me` |
| `/admin/posts` 글 | `GET /api/admin/posts`, `PATCH /api/admin/posts/{slug}/visibility`, `PATCH /api/admin/posts/{slug}/published-date` |
| `/admin` 평론 | `POST/PUT/DELETE /api/admin/reviews`, `GET /api/admin/spotify/search`, `POST /api/admin/albums`, `POST /api/admin/tracks` |
| `/admin` 플레이리스트 | `POST/PUT/DELETE /api/admin/playlists`, `PUT /api/admin/playlists/{id}/items`, Spotify 검색·`POST /api/admin/tracks` |
| 공통 | `POST /api/auth/logout` |
