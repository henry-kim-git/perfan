# API 목록

모든 경로는 `/api` 접두사(운영은 Caddy, 개발은 Next rewrites). 본문은 JSON(UTF-8).

## 공통 규칙
- **인증**: Google OAuth 로그인 성공 + 이메일이 `ADMIN_EMAIL`과 일치하면 JWT를 HttpOnly 쿠키로 발급, `ROLE_ADMIN`. 방문자는 공개 GET만.
- **에러 응답**: `{ "code": "NOT_FOUND", "message": "..." }`. `code`는 HTTP 상태 이름이고, 본문 검증 실패(400)는 `code`가 `VALIDATION_FAILED`, `message`가 `필드: 사유`를 쉼표로 이은 문자열. 409(유니크·참조 제약) 변환은 아직 없음.
- **페이지네이션**: `?page=0&size=20` (size 최대 50). 응답 `{ "items": [...], "page": 0, "size": 20, "totalElements": 123, "totalPages": 7 }`.
- **평점**: API 값은 정수 1~10 (표시 = 값/2, 0.5점 단위).
- **시각**: ISO-8601 UTC.

## 공개 (비로그인 GET)
| 메서드 경로 | 설명 | 사용 화면 |
|---|---|---|
| `GET /api/posts/visible` | 노출 중인 글 `[{slug, publishedAt}]`. web이 `perfan-content`의 글과 교차해 필터링, 캐시 태그로 재검증 | `/`, `/blog`, `/blog/[slug]` |
| `GET /api/music/reviews?type=album\|track&tag=&page=&size=` | 평론 목록(최신 `listened_on` 순). 앨범/곡 정보(제목·아티스트·커버) 포함 | `/music` |
| `GET /api/music/reviews/{id}` | 평론 상세(본문 포함) | `/music` 펼치기 |
| `GET /api/music/playlists` | 플레이리스트 목록(`sort_order`) | `/music` |
| `GET /api/music/playlists/{slug}` | 플레이리스트 + 곡 목록(position 순, 곡별 코멘트, Spotify 링크) | `/music` |
| `GET /api/home` | 랜딩용 집계: 최근 평론 3 + 최신 플레이리스트. (글 3개는 web이 MD에서 조합) | `/` |

미노출 글 slug를 web이 직접 요청하면 404 (노출 목록에 없음).

## 인증
| 메서드 경로 | 설명 |
|---|---|
| `GET /api/auth/oauth2/authorization/google` | OAuth2 로그인 시작 (`/admin/login`의 버튼). 콜백은 `/api/auth/login/oauth2/code/google` |
| `GET /api/auth/me` | 로그인 상태면 `{ email, role }`, 미로그인이면 401 |
| `POST /api/auth/logout` | 쿠키 삭제 |

## 관리자 (`/api/admin/**`, ROLE_ADMIN)
| 메서드 경로 | 설명 |
|---|---|
| `GET /api/admin/posts` | 글 slug별 노출 상태(`post_visibility`) 목록 |
| `PATCH /api/admin/posts/{slug}/visibility` | `{ "visible": true }` — 행이 없으면 생성, 공개 시 `published_at` 기록, 웹 캐시 재검증 트리거 |
| `PATCH /api/admin/posts/{slug}/published-date` | `{ "publishedDate": "YYYY-MM-DD" }` — Asia/Seoul 0시로 `published_at` 저장, 행이 없으면 미노출로 생성, 웹 캐시 재검증 트리거. 블로그는 이 날짜를 표시·정렬에 사용 |
| `POST /api/admin/reviews` | 평론 작성 `{ albumId | trackId, rating, body, tags[], listenedOn }` (둘 중 정확히 하나) |
| `PUT /api/admin/reviews/{id}` | 평론 수정 |
| `DELETE /api/admin/reviews/{id}` | 평론 삭제 |
| `POST /api/admin/playlists` | 플레이리스트 생성 `{ slug, title, description, spotifyUrl, sortOrder }` |
| `PUT /api/admin/playlists/{id}` | 메타 수정 |
| `DELETE /api/admin/playlists/{id}` | 삭제(항목 cascade) |
| `PUT /api/admin/playlists/{id}/items` | 항목 일괄 교체 `[{trackId, position, comment}]` (순서 재배치 포함) |
| `GET /api/admin/spotify/search?q=&type=album\|track` | 서버가 Spotify(client-credentials)로 검색, 폼 자동 채우기용 결과 반환. 시크릿은 환경변수만 |
| `POST /api/admin/albums` | 앨범 등록/upsert (`spotifyId` 기준). 수동 입력 폴백 겸용. 아티스트 upsert 포함 |
| `POST /api/admin/tracks` | 곡 등록/upsert (`spotifyId` 기준) |

## 구현 시 주의
- `SecurityConfig`는 `GET /api/**`를 `permitAll`하므로 `/api/admin/**` → `hasRole('ADMIN')` 규칙이 그 **앞에** 있어야 한다.
- CSRF 토큰은 쓰지 않는다(stateless JWT 쿠키). 대신 쿠키는 `SameSite=Lax` 이상, 쓰기 API는 JSON 본문만 받고, GET으로 상태를 바꾸지 않는다.
- CORS는 설정하지 않는다. 개발(Next rewrites)과 운영(Caddy) 모두 web과 API가 동일 출처다.
