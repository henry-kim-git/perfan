# web/src/components/about HISTORY

- [결정] 포트폴리오 상세 사례는 사이트에서 제거하고 About(about.md)만 둔다 — 회사·수치 공개 부담, 상세는 이력서로 (web/src/lib/content/about.ts)
- [결정] About 이미지는 선 일러스트로 통일하고 투명 PNG로 저장 — 얼굴 사진은 부담스럽다는 피드백, 배경색을 굳히면 사이트 배경과 어긋남. 새 그림은 `npm run image -- about <name> "<주제>" --ref <초상화>`, 기존 그림은 `--trace <png>` (web/scripts/generate-image.mjs)
- [결정] About 연혁은 기간 비례 대신 막대 너비를 clamp(8~20rem)한 한 줄 배치 — 비례하면 4개월 인턴 라벨이 잘리고 한 달 겹침만으로 두 줄이 됨, 연도 눈금은 막대·공백 안에서 보간해 간격이 달라도 됨 (web/src/lib/about-timeline.ts)
- [결정] 연혁은 PC·모바일 모두 카드 여러 장 대신 활성 태그 내용 박스 하나(PC도 hover가 아닌 클릭으로 전환) — 모든 이력을 같은 grid 칸에 겹치고 비활성은 invisible로 둬 태그를 바꿔도 박스 높이가 흔들리지 않음, 깃발은 기간의 끝 시점(왼쪽) 깃대에 붙임 (web/src/components/about/career-timeline-view.tsx)
- [결정] 연락처는 About 06 섹션이 아니라 푸터 오른쪽에 둔다(`SiteFooter`가 about.md `links`를 읽고 빌드 때 반영) — 헤더의 'FrontEnd Developer'와 푸터 'FrontEnd Developer Henry's Portfolio'도 같이 뺐다. 풀스택으로도 어필할 수 있게 직무를 못 박지 않으려는 것. 연락처 전용이던 종이비행기 그림(`contactImage`)은 파서·검사·about.md·assets에서 삭제 (web/src/components/layout/site-footer.tsx)
- [결정] About 첫 문단엔 그림을 두지 않는다 — 01 이야기 일러스트와 부딪히고 크기가 달라 어색, 초상화 파일은 --ref 용으로만 남김 (about.md portrait 제거)
