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
    PLAYLIST ||--o{ PLAYLIST_ITEM : has
    TRACK  ||--o{ PLAYLIST_ITEM : "listed in"

    POST_VISIBILITY {
        varchar slug PK
        boolean visible
        timestamptz published_at
        timestamptz updated_at
    }
    ARTIST {
        bigint id PK
        varchar name
        varchar spotify_id UK
        varchar image_url
        timestamptz created_at
    }
    ALBUM {
        bigint id PK
        bigint artist_id FK
        varchar title
        date release_date
        varchar cover_url
        varchar spotify_id UK
        timestamptz created_at
    }
    TRACK {
        bigint id PK
        bigint artist_id FK
        bigint album_id FK
        varchar title
        int track_no
        int duration_ms
        varchar spotify_id UK
        timestamptz created_at
    }
    REVIEW {
        bigint id PK
        bigint album_id FK
        bigint track_id FK
        smallint rating
        text body
        text_array tags
        date listened_on
        timestamptz created_at
        timestamptz updated_at
    }
    PLAYLIST {
        bigint id PK
        varchar slug UK
        varchar title
        text description
        varchar spotify_url
        int sort_order
        timestamptz created_at
        timestamptz updated_at
    }
    PLAYLIST_ITEM {
        bigint id PK
        bigint playlist_id FK
        bigint track_id FK
        int position
        varchar comment
    }
```

## 제약·인덱스

| 테이블 | 제약 / 인덱스 |
|---|---|
| `post_visibility` | PK(slug). `visible` 기본 false. **행이 없으면 미노출** |
| `artist` | `spotify_id` UNIQUE (NULL 허용 = 수동 입력) |
| `album` | FK `artist_id` RESTRICT, `spotify_id` UNIQUE |
| `track` | FK `artist_id` RESTRICT, FK `album_id` RESTRICT (NULL 허용 = 싱글/수동), `spotify_id` UNIQUE |
| `review` | `CHECK (num_nonnulls(album_id, track_id) = 1)` — 앨범 XOR 곡. `CHECK (rating BETWEEN 1 AND 10)` — 0.5점 단위를 ×2로 저장(화면 표시는 `/2`). FK RESTRICT. 인덱스: `listened_on DESC`, `GIN(tags)`, `album_id`, `track_id` |
| `playlist` | `slug` UNIQUE. 시즌 컬렉션은 정의하지 않음(필요해지면 확장) |
| `playlist_item` | FK `playlist_id` ON DELETE CASCADE, FK `track_id` RESTRICT. `UNIQUE(playlist_id, position) DEFERRABLE INITIALLY DEFERRED` — 한 트랜잭션에서 순서 재배치 가능 |

## 삭제 정책
- album/track/artist는 다른 행이 참조하면 삭제 불가(RESTRICT). review 삭제는 자유.
- playlist 삭제 시 playlist_item은 함께 삭제(CASCADE).

## 설계 메모
- `review.tags`는 `text[]` + GIN. 태그 자체의 메타데이터(설명 등)가 필요 없고 `grammy-2027` 같은 필터가 전부라 별도 테이블을 두지 않는다.
- 평점 통계(연도별 TOP, 분포)는 MVP 이후 직접 SQL로 추가.
