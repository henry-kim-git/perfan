# web/src/components/music HISTORY

- [결정] 평론 수정 충돌 뒤에는 router.refresh()로 입력값(state)은 두고 version만 prop에서 읽어 보낸다 — state에 붙잡은 version을 보내면 새로고침해도 계속 409, 브라우저 새로고침은 쓰던 글이 사라짐 (web/src/app/admin/(protected)/music/reviews/[id]/review-edit-form.tsx)
- [결정] mzstatic.com 커버만 이미지 최적화 — 관리자가 직접 넣은 다른 호스트를 next/image에 그대로 주면 렌더가 깨짐 (web/src/lib/music.ts)
- [결정] 카드 대표색 글로우는 같은 커버를 블러 처리 — 색 추출은 JS와 CORS가 필요해 쓰지 않음 (web/src/components/music/album-cover.tsx)
- [결정] 음악 카드 그리드의 열 수는 큰·작은 카드 열 수의 최소공배수고 가로 간격은 li 패딩 — 열이 35개라 column gap을 쓰면 간격만으로 칸이 좁아짐 (web/src/lib/music-grid.ts)
- [결정] 드롭다운·검색창은 네이티브 select·search를 쓰지 않고 직접 만든 컴포넌트를 쓴다 — 시스템 UI가 사이트 테마와 어긋남 (web/src/components/ui/select.tsx)
- [규칙] 앨범 커버 위에는 그라데이션·fade를 얹지 않는다 — 커버를 해친다는 피드백, 커버를 덮는 가로 스크롤 페이드도 끔 (web/src/components/music/album-shelf.tsx)
- [결정] 모바일 리스트 카드에서는 바이브를 숨긴다 — 고정 높이(h-24)에 4줄이 들어가 여백이 없고 여러 개면 잘림, 바이브는 상세에서 본다 (web/src/components/music/album-row.tsx)
- [결정] 검색 초안은 자기가 보낸 검색어가 돌아올 때 입력창을 덮어쓰지 않는다 — 관리자 검색은 router 이동이 늦게 도착해 그사이 친 글자가 지워짐 (web/src/components/music/use-search-draft.ts)
- [결정] 평론이 바뀌면 캐시를 'max'로 갱신하고 삭제한 평론만 바로 만료 — 전부 만료시키면 api가 잠든 뒤 첫 방문자가 기다리고, 404는 캐시에 저장되지 않아 삭제한 평론의 옛 200이 남음 (web/src/app/internal/revalidate/route.ts)
