# 개발 이력

## 2026-12-08 · 비로그인 메인 화면 디자인

기존 화면 구조를 유지하고 서비스명, 로그인 버튼, 서비스 소개, 기능 안내를 시각적으로 구분했다. 관련 커밋은 `b4c5050`이다. [공통 CSS](../src/index.css)의 색상·본문 글꼴·모서리·여백 기준은 이후 화면에서 재사용할 수 있다. [메인 화면 CSS](../src/App.css)는 기능 안내를 넓은 화면에서 두 열로, 좁은 화면에서 한 열로 배치한다. [화면 검증](verification.md#비로그인-메인-화면)

## Google 인증 흐름 완성

기존 Firebase 초기화와 Google 팝업 호출을 바탕으로 [인증 훅](../src/features/auth/useAuthSession.ts)에 세션 구독과 요청 상태를 분리했다. App에서 Home과 Dashboard를 전환하고 요청 실패·중복 제출을 처리한다. [인증 검증](verification.md#로그인-페이지와-인증-라우팅-검증)

## 로그인 페이지와 인증 라우팅

Home에서 별도 Login 페이지로 이동하고 Google 팝업은 Login의 인증 버튼에서 시작한다. 진행 상태와 취소·실패 안내는 버튼 근처에 표시한다. 인증 상태에 맞춰 Home·Login·Dashboard 접근을 제한한다. [검증](verification.md#로그인-페이지와-인증-라우팅-검증)

## Todo와 사용자별 저장

커밋 `1eb0641`에서 Dashboard의 Todo 관리 화면을 Firestore UID 하위 컬렉션과 연결했다. 순수 규칙·쓰기 명령과 데이터 접근을 분리하고, Rules에서 다른 사용자 접근과 완료 상태 우회를 차단한다. [패턴 및 구현 근거](patterns/README.md) · [검증](verification.md#todo-검증)

## 뉴스 조회와 스크랩

커밋 `046f0b2`에서 뉴스 제공처별 Adapter와 캐시 Decorator를 연결하고 Dashboard에 News·Bookmarks 화면을 추가했다. GeekNews는 동일 출처에서 메타데이터를 중계한다. 사용자별 스크랩은 정규화 URL을 키로 중복 등록을 방지한다. [구조](architecture.md#뉴스-제공처와-확장-구조) · [검증](verification.md#뉴스와-스크랩-검증)

## 뉴스 요청과 스크랩 구독 구조 개선

커밋 `046f0b2`의 피드 요청·재시도와 스크랩 뷰 상태를 검토했다. State는 `2184275`, Observer는 `1e82d15`에 반영됐다. [State](patterns/state.md)로 요청 행동을 현재 상태에 위임하고, [Observer](patterns/observer.md)로 UID별 구독 한 개를 각 스크랩 뷰에 전달한다. 저장 경로와 Rules는 유지했다. [회귀 검증](verification.md#state와-observer-회귀-검증)

## Dashboard 사용성 개선

커밋 `b275ab8`에서 Dashboard 헤더를 간소화하고 Todo 입력을 공통 추가·편집 모달로 옮겼다. News 아래 Feed·Bookmarks를 배치했고 저장 결과는 공통 Toast로 표시한다. 조회·인증·입력 오류는 화면 내 안내를 유지한다. [화면 구조](architecture.md#dashboard-ui) · [UI 회귀 검증](verification.md#dashboard-ui-회귀-검증)

## Light·Dark 테마

커밋 `86e9b04`에서 세 화면에 공통 테마 전환을 추가했다. 첫 렌더링 전에 브라우저 설정을 적용하고, 사용자 선택은 인증과 별개로 로컬 저장소에 유지한다. 파비콘은 새 정적 경로로 이전했다. [테마 구조](architecture.md#테마) · [검증](verification.md#테마와-파비콘-검증)

## GitHub Actions CI

[워크플로](../.github/workflows/ci.yml)에서 설치·린트·빌드·Vitest·Firestore Rules 검사를 자동화했다. 로컬 검증과 원격 실행 상태는 [CI 검증](verification.md#github-actions-ci)에 기록한다.

## JCloud HTTP 북마크 저장 오류 수정

북마크 키 계산을 브라우저 Secure Context에 의존하는 Web Crypto에서 JavaScript SHA-256 구현인 [@noble/hashes](https://github.com/paulmillr/noble-hashes)로 교체했다. 기존 정규화 URL의 UTF-8 바이트를 대문자 16진수 SHA-256 키로 변환하는 방식과 Firestore 트랜잭션 및 Rules는 유지했다. [로컬 검증과 재배포 후 확인 항목](verification.md#jcloud-http-북마크-저장)

## JCloud 서비스 배포 및 재검증

Nginx의 정적 배포와 SPA fallback, GeekNews Node 중계의 부팅 자동 실행을 구성했다. 북마크 수정은 `dd43e0f`, 최초 오류 기록은 `0e8cc06`에 있다. 수정본 재배포 이후 실제 브라우저 검증과 서버 재부팅 점검을 완료했다는 개발자 보고를 반영했다. [배포 구성](architecture.md#jcloud-배포) · [검증 범위](verification.md#jcloud-배포-검증)

## 운영 Firestore 접근 권한 검증

2026년 12월 14일, 운영 Firestore에 웹 SDK로 직접 요청해 Todo와 북마크의 사용자별 접근 제한을 확인했다. 비인증·교차 UID 요청 거부 후에도 문서가 유지됐으며 테스트 데이터는 정리했다. [예상 결과와 실제 결과](verification.md#운영-firestore-접근-권한-검증)
