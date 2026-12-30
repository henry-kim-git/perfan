# API 목록

모든 경로는 `/api` 접두사(web의 Next rewrites가 api로 프록시). 본문은 JSON(UTF-8).

## 공통 규칙
- **인증**: Google OAuth 로그인 성공 + 이메일이 `ADMIN_EMAIL`과 일치하면 JWT를 HttpOnly 쿠키로 발급, `ROLE_ADMIN`. 방문자는 공개 GET만.
- **에러 응답**: `{ "code": "NOT_FOUND", "message": "..." }`. `code`는 HTTP 상태 이름이고, 본문 검증 실패(400)는 `code`가 `VALIDATION_FAILED`, `message`가 `필드: 사유`를 쉼표로 이은 문자열. 409(CONFLICT)는 같은 앨범·곡에 평론을 또 쓸 때("이미 평론이 있습니다")와 옛 version으로 평론을 수정할 때("평론이 이미 수정됐습니다") 반환하고, 그 밖의 유니크·참조 제약 위반은 500.
- **페이지네이션**: `?page=0&size=20` (size 최대 50). 응답 `{ "items": [...], "page": 0, "size": 20, "totalElements": 123, "totalPages": 7 }`.
- **평점**: 정수 0~100 (100점 만점).
- **시각**: ISO-8601 UTC.

## 공개 (비로그인 GET)
| 메서드 경로 | 설명 | 사용 화면 |
|---|---|---|
| `GET /api/posts/visible` | 노출 중인 글 `[{slug, publishedAt}]`. web이 `perfan-content`의 글과 교차해 필터링, 캐시 태그로 재검증 | `/about`, `/blog`, `/blog/[slug]` |
| `GET /api/music/reviews?type=album\|track&tag=&q=&year=&sort=&page=&size=` | 평론 목록. `sort`는 `recent`(기본)\|`rating-desc`\|`rating-asc`\|`released`\|`title`, `q`는 검색어, `year`는 발매연도. 앨범/곡 정보(제목·아티스트·커버)와 장르·참여자·`version` 포함 | `/music`, `/about`, `/admin/music` |
| `GET /api/music/reviews/{id}` | 평론 상세(본문, 수정 충돌 확인용 `version` 포함) | `/music/reviews/[id]`, `/admin/music/reviews/[id]` |
| `GET /api/music/reviews/{id}/related?size=` | 추천 평론(기본 12, 최대 24) | `/music/reviews/[id]` |
| `GET /api/music/release-years` | 평론이 있는 발매연도 목록 | `/music`, `/admin/music` |

미노출 글 slug를 web이 직접 요청하면 404 (노출 목록에 없음).

평론 목록(필터·검색 없는 첫 페이지)·상세·추천·발매연도는 web 서버가 캐시한다(300초가 지나면 옛 값을 주고 뒤에서 갱신). 관리자 화면은 캐시 없이 조회한다.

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
| `POST /api/admin/music/reviews` | 평론 작성 `{ artist, album?, track?, rating, body, tags[], genres[], credits[{ role, name }] }`. 장르는 최대 10개, 참여자는 최대 30명. `track`이 있으면 곡 평론, 없으면 앨범 평론. 아티스트·앨범·곡은 `itunesId` 기준으로 함께 생성·갱신. `itunesId`가 없으면 아티스트는 이름, 앨범은 아티스트+제목, 곡은 아티스트+앨범+제목이 같은 것을 대소문자 구분 없이 재사용. 앨범·곡당 평론은 하나이고 이미 있으면 409. 웹 캐시 재검증 트리거 |
| `PUT /api/admin/music/reviews/{id}` | 평론 수정 `{ rating, body, tags[], genres[], credits[], version }` (대상은 변경 불가). version은 조회 응답의 값을 그대로 보낸다. 웹 캐시 재검증 트리거 |
| `DELETE /api/admin/music/reviews/{id}` | 평론 삭제, 웹 캐시 재검증 트리거 |
| `GET /api/admin/itunes/search?q=&type=album\|track` | 서버가 iTunes Search API(US 스토어, 키 없음)로 검색, 저장해 둔 곡·앨범은 고친 값으로 반환 |
| `GET /api/admin/music/vibes` | 사용 중인 바이브 목록 `[{ name, count }]` |
| `GET /api/admin/musicbrainz/search?type=album\|track&artist=&title=` | MusicBrainz 후보 검색 |
| `GET /api/admin/musicbrainz/{type}/{mbid}` | 고른 후보의 `{ genres[], credits[] }` |

## 웹 캐시 재검증

api가 저장을 마치면 web의 `POST /internal/revalidate`를 `X-Revalidate-Secret` 헤더와 함께 호출한다. 호출이 실패해도 저장은 성공하고 300초 재검증으로 반영된다.

| 본문 | web의 동작 |
|---|---|
| 없음 (글 노출·게시일 변경) | 글 노출 목록을 바로 만료 |
| `{ "scope": "music-reviews", "deletedReviewId": null }` | 평론 캐시를 옛 값을 주면서 갱신 |
| `deletedReviewId`에 id (평론 삭제) | 위 동작에 더해 그 평론의 캐시를 바로 만료 |

## 구현 시 주의
- `SecurityConfig`는 `GET /api/**`를 `permitAll`하므로 `/api/admin/**` → `hasRole('ADMIN')` 규칙이 그 **앞에** 있어야 한다.
- CSRF 토큰은 쓰지 않는다(stateless JWT 쿠키). 대신 쿠키는 `SameSite=Lax` 이상, 쓰기 API는 JSON 본문만 받고, GET으로 상태를 바꾸지 않는다.
- CORS는 설정하지 않는다. 개발·운영 모두 Next rewrites가 프록시해 web과 API가 동일 출처다.
