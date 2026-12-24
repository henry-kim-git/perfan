# 화면 흐름

## 방문자

```mermaid
flowchart TD
    Home["/ 랜딩<br/>About · Blog · Music 액자"]
    About["/about<br/>소개 · 일하는 방식 · 연혁 · 최근 글 3 · 최근 평론 3"]
    BlogList["/blog<br/>글 목록 · 태그 필터"]
    BlogPost["/blog/[slug]<br/>본문 · 목차 · 이전/다음"]
    Music["/music<br/>평론 카드"]
    Review["/music/reviews/[id]<br/>평론 상세 · 다른 평론"]
    NotFound["404"]

    Home --> About
    Home --> BlogList
    Home --> Music
    About --> BlogList
    About -->|최근 글| BlogPost
    About --> Music
    About -->|최근 평론| Review
    BlogList --> BlogPost
    BlogPost -->|이전/다음| BlogPost
    BlogPost --> BlogList
    BlogList -.->|미노출 slug 직접 접근| NotFound
    Music -->|평론 카드| Review
    Review -->|다른 평론| Review
    Review -->|태그 · 아티스트| Music
    Review -->|Apple Music에서 듣기| AppleMusic([Apple Music 외부 링크])
```

`/music` 한 페이지 안에서: 앨범/곡 필터, 제목·아티스트 검색, 발매연도, 정렬, 태그 필터(`grammy-2027` 등), 보기 방식 전환.

## 관리자 (noindex, 로그인한 브라우저에만 푸터에 "관리" 링크 표시)

```mermaid
flowchart TD
    Login["/admin/login"] -->|Google 로그인| OAuth{{Google OAuth}}
    OAuth -->|이메일 == ADMIN_EMAIL| Admin["/admin"]
    OAuth -->|불일치 · 실패| Login
    Anon["비로그인으로 관리자 화면 접근"] --> Login

    Admin -->|자동 이동| Posts["/admin/posts<br/>글 목록 · 노출 토글 · 게시일"]
    Posts <-->|탭| Reviews["/admin/music<br/>평론 목록 · 필터"]
    Reviews --> New["/admin/music/reviews/new<br/>평론 작성"]
    Reviews --> Edit["/admin/music/reviews/[id]<br/>평론 수정 · 삭제"]
    New -->|iTunes 검색 후 선택, 또는 직접 입력| New
    New -->|MusicBrainz에서 장르 · 참여자 가져오기| New
    Edit -->|MusicBrainz에서 장르 · 참여자 가져오기| Edit
    New -->|저장| Reviews
    Edit -->|저장 · 삭제| Reviews
    Posts -->|로그아웃| Login
    Reviews -->|로그아웃| Login
```

## 화면 ↔ API 매핑

| 화면 | 사용 API |
|---|---|
| `/` | 없음 |
| `/about` | `GET /api/posts/visible`, `GET /api/music/reviews` (본문은 MD) |
| `/blog`, `/blog/[slug]` | `GET /api/posts/visible` (본문은 MD) |
| `/music` | `GET /api/music/reviews`, `GET /api/music/release-years` |
| `/music/reviews/[id]` | `GET /api/music/reviews/{id}`, `GET /api/music/reviews/{id}/related` |
| `/admin/login` | `GET /api/auth/oauth2/authorization/google`, `GET /api/auth/me` |
| 관리자 공통 | `GET /api/auth/me`, `POST /api/auth/logout` |
| `/admin` | 없음 (글 목록으로 이동) |
| `/admin/posts` | `GET /api/admin/posts`, `PATCH /api/admin/posts/{slug}/visibility`, `PATCH /api/admin/posts/{slug}/published-date` |
| `/admin/music` | `GET /api/music/reviews`, `GET /api/music/release-years` |
| `/admin/music/reviews/new` | `POST /api/admin/music/reviews`, `GET /api/admin/itunes/search`, `GET /api/admin/musicbrainz/search`, `GET /api/admin/musicbrainz/{type}/{mbid}`, `GET /api/admin/music/vibes` |
| `/admin/music/reviews/[id]` | `GET /api/music/reviews/{id}`, `PUT /api/admin/music/reviews/{id}`, `DELETE /api/admin/music/reviews/{id}`, `GET /api/admin/musicbrainz/search`, `GET /api/admin/musicbrainz/{type}/{mbid}`, `GET /api/admin/music/vibes` |
