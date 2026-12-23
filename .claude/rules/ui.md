---
paths:
  - "web/src/**/*.{ts,tsx,css}"
---

# UI 규칙

- PC와 모바일 화면을 각각 확인한다. 모바일은 PC와 다른 배치를 써도 된다.
- 새 모션은 빠르게 시작해 느리게 끝낸다. 요소가 갑자기 나타나거나 사라지지 않게 한다. `web/HISTORY.md`에 이유가 적힌 모션(아치 hover, 채널 전환 등)은 그 값을 유지한다.
- 앨범 커버 위에는 그라데이션·fade를 얹지 않는다. 랜딩 액자 veil과 블로그 썸네일의 그라데이션은 의도한 것이다.
- hover는 배경을 진한 색으로 뒤집지 말고 테두리·글자·아이콘 색으로 표현한다. 옅은 배경(`bg-active-soft`, `bg-surface`, 색/10)은 써도 된다.
- 같은 역할의 UI는 한 컴포넌트로 만든다.
- 색은 `web/src/app/globals.css`의 토큰을 쓴다. 간격은 Tailwind 기본 스케일과 여백 토큰(`gutter`, `section` 등)을 쓰고, easing은 토큰을 먼저 쓴다. 설명은 `docs/design.md`.
