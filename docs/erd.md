# ERD

모든 PK는 `bigint generated always as identity`(단, `post_visibility`는 slug), 시각은 `timestamptz`.
관리자는 `ADMIN_EMAIL` 일치로 판별하는 단일 사용자라 `users` 테이블은 없다. 블로그 본문·포트폴리오는 DB에 두지 않는다.

```mermaid
erDiagram
    ARTIST ||--o{ ALBUM : has
    ARTIST ||--o{ TRACK : performs
    ALBUM  |o--o{ TRACK : contains
    ALBUM  |o--o{ REVIEW : "reviewed (album)"
    TRACK  |o--o{ REVIEW : "reviewed (track)"

    POST_VISIBILITY {
        varchar slug PK
        boolean visible
        timestamptz published_at
        timestamptz updated_at
    }
    ARTIST {
        bigint id PK
        varchar name
        varchar itunes_id UK
        varchar image_url
        timestamptz created_at
    }
    ALBUM {
        bigint id PK
        bigint artist_id FK
        varchar title
        date release_date
        varchar cover_url
        varchar itunes_id UK
        timestamptz created_at
    }
    TRACK {
        bigint id PK
        bigint artist_id FK
        bigint album_id FK
        varchar title
        int track_no
        int duration_ms
        varchar itunes_id UK
        timestamptz created_at
    }
    REVIEW {
        bigint id PK
        bigint album_id FK
        bigint track_id FK
        smallint rating
        bigint version
        text body
        text_array tags
        text_array genres
        timestamptz created_at
        timestamptz updated_at
    }
    REVIEW ||--o{ REVIEW_CREDIT : has
    REVIEW_CREDIT {
        bigint review_id PK
        int position PK
        varchar role
        varchar name
    }
```

## 제약·인덱스

| 테이블 | 제약 / 인덱스 |
|---|---|
| `post_visibility` | PK(slug). `visible` 기본 false. **행이 없으면 미노출** |
| `artist` | `itunes_id` UNIQUE (NULL 허용 = 수동 입력). `itunes_id`가 NULL이면 `lower(name)` UNIQUE |
| `album` | FK `artist_id` RESTRICT, `itunes_id` UNIQUE, `itunes_id`가 NULL이면 `(artist_id, lower(title))` UNIQUE. 인덱스: `artist_id` |
| `track` | FK `artist_id` RESTRICT, FK `album_id` RESTRICT (NULL 허용 = 싱글/수동), `itunes_id` UNIQUE, `itunes_id`가 NULL이면 `(artist_id, album_id, lower(title))` UNIQUE (`album_id` NULL끼리도 같은 값). 인덱스: `artist_id`, `album_id` |
| `review` | `CHECK (num_nonnulls(album_id, track_id) = 1)` — 앨범 XOR 곡. `CHECK (rating BETWEEN 0 AND 100)` — 100점 만점 정수를 그대로 저장. FK RESTRICT. `album_id` UNIQUE, `track_id` UNIQUE (앨범·곡당 평론 하나). 인덱스: `created_at DESC`, `GIN(tags)` |
| `review_credit` | PK(review_id, position). FK `review_id` CASCADE |

## 삭제 정책
- album/track/artist는 다른 행이 참조하면 삭제 불가(RESTRICT). review 삭제는 자유.

## 설계 메모
- `playlist`·`playlist_item`은 V3에서 삭제했다. 플레이리스트는 백로그.
- `review.tags`는 `text[]` + GIN. 태그 자체의 메타데이터(설명 등)가 필요 없고 `grammy-2027` 같은 필터가 전부라 별도 테이블을 두지 않는다.
- 평점 통계(연도별 TOP, 분포)는 MVP 이후 직접 SQL로 추가.
