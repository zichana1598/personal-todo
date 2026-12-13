# 개발 이력

## 2026-12-08 · 비로그인 메인 화면 디자인

기존 화면 구조를 유지하고 서비스명, 로그인 버튼, 서비스 소개, 기능 안내를 시각적으로 구분했다. 관련 커밋은 `b4c5050`이다. [공통 CSS](../src/index.css)의 색상·본문 글꼴·모서리·여백 기준은 이후 화면에서 재사용할 수 있다. [메인 화면 CSS](../src/App.css)는 기능 안내를 넓은 화면에서 두 열로, 좁은 화면에서 한 열로 배치한다. [화면 검증](verification.md#비로그인-메인-화면)

## Google 인증 흐름 완성

기존 Firebase 초기화와 Google 팝업 호출을 바탕으로 [인증 훅](../src/features/auth/useAuthSession.ts)에 세션 구독과 요청 상태를 분리했다. App에서 Home과 Dashboard를 전환하고 요청 실패·중복 제출을 처리한다. [인증 검증](verification.md#인증-흐름-검증)

## 로그인 페이지와 인증 라우팅

Home에서 별도 Login 페이지로 이동하고 Google 팝업은 Login의 인증 버튼에서 시작한다. 진행 상태와 취소·실패 안내는 버튼 근처에 표시한다. 인증 상태에 맞춰 Home·Login·Dashboard 접근을 제한한다. [검증](verification.md#로그인-페이지와-인증-라우팅-검증)
