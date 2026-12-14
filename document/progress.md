# 진행 상황

## 주요 개발 단계

- 완료 · React·TypeScript·Vite 프런트엔드 초기화
- 완료 · 비로그인 메인 화면의 서비스 소개와 반응형 레이아웃
- 완료 · Home/Login/Dashboard 인증 흐름. Firefox에서 실제 Google 로그인·복원·로그아웃 및 비로그인 접근 제한을 확인했다. [인증 검증](verification.md#실제-firebase-환경)
- 설계 확정 · Cloud Firestore, Todo 데이터와 처리 규칙, GeekNews·Hacker News 제공처, Vitest·Firebase Emulator 우선 사용. [설계 결정](decisions.md)
- 완료 · Todo CRUD·완료 상태·정렬·필터와 사용자별 Firestore 연동. 단위 및 Emulator 검증 통과. 개발자가 실제 Firebase에서도 검증했고 구현은 `1eb0641`에 반영됐다. [Todo 검증](verification.md#todo-검증)
- 완료 · 뉴스 조회와 스크랩. 개발자가 `046f0b2`의 실제 환경에서 제공처·피드, 링크 이동, 저장·복원·삭제 및 계정 분리를 확인했다. [뉴스와 스크랩 검증](verification.md#뉴스와-스크랩-검증)
- 완료 · 뉴스 요청 State와 스크랩 Observer를 포함해 GoF 8종을 구현하고 동작 테스트를 통과했다. [패턴 현황](patterns/README.md)
- 완료 · 간결한 Dashboard, Todo 추가·편집 모달, News 내부 Feed·Bookmarks, 공통 Toast. Firefox 테스트 대역으로 화면과 키보드 흐름을 확인했다. [UI 회귀 검증](verification.md#dashboard-ui-회귀-검증)
- 완료 · 전역 Light·Dark 테마와 새 파비콘 경로를 적용했다. [검증](verification.md#테마와-파비콘-검증)
- 구성 완료 · GitHub Actions CI. 운영 설정 없는 로컬 체크아웃에서 명령을 확인했으며 원격 실행은 미검증이다. [CI 검증](verification.md#github-actions-ci)
- 부분 검증 · JCloud HTTP 접속 및 Google 로그인 성공. 배포 중 발견한 북마크 저장 오류를 수정했고 재배포 후 브라우저 검증을 기다린다. [JCloud 검증](verification.md#jcloud-http-북마크-저장)

## 예정

1. 실제 Firebase에서 Todo 모달 저장·수정과 News 내부 스크랩 갱신을 확인한다.
2. GitHub Actions 원격 실행을 확인한다.
3. JCloud에 수정본을 재배포하고 브라우저에서 검증한다. 보고서 PDF·시연 영상을 준비한다.

## 보류 및 미결

GeekNews 공개 배포 전 재표시·스크랩 저장 조건을 확인하고 JCloud에서 동일 출처 프록시와 SPA fallback을 검증한다. 운영 의존성에 대한 npm 감사 경고는 [CI 검증](verification.md#github-actions-ci)에 기록했다. [GeekNews 피드 검토](architecture.md#geeknews-피드-검토)

## 과제 체크리스트

- [ ] 역할별 React 화면과 상태·이벤트 연결
- [x] Firebase Authentication 로그인·로그아웃과 인증 상태별 화면·기능
- [ ] Firebase 주요 데이터 CRUD와 새로고침·재로그인 후 영속성
- [ ] 사용자별 접근 범위, Firebase Security Rules 적용, 비로그인·본인·다른 계정 읽기·쓰기 검증
- [ ] 서비스 규칙 및 잘못된 입력·로그인 실패·로딩·빈 목록·저장 실패 안내
- [x] 실제 서비스에 GoF 패턴 8종 이상 적용, 패턴별 근거 및 검증 기록 ([현재 8종](patterns/README.md))
- [ ] 핵심 규칙 자동화 테스트와 실제 화면 검증
- [ ] GitHub 개발 이력, Actions 빌드·테스트와 최종 실행 결과 확인
- [ ] JCloud 프런트엔드 배포, 외부 브라우저 접속 및 인증·이동·새로고침·저장 확인
- [ ] GitHub 저장소·JCloud 정보·보고서 PDF·1~3분 시연 영상 LMS 제출 및 열람 확인
