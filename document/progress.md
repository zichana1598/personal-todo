# 진행 상황

## 주요 개발 단계

- 완료 · React·TypeScript·Vite 프런트엔드 초기화
- 완료 · 비로그인 메인 화면의 서비스 소개와 반응형 레이아웃
- 완료 · Home/Login/Dashboard 인증 흐름. Firefox에서 실제 Google 로그인·복원·로그아웃 및 비로그인 접근 제한을 확인했다. JCloud 배포 환경은 미검증이다. [인증 검증](verification.md#실제-firebase-환경)
- 설계 확정 · Cloud Firestore, Todo 데이터와 처리 규칙, GeekNews·Hacker News 제공처, Vitest·Firebase Emulator 우선 사용. [설계 결정](decisions.md)
- 미구현 · Todo CRUD·영속성, 뉴스 조회·스크랩, Security Rules, 실제 GoF 적용, 테스트 도구·Actions 구성, JCloud 배포.

## 예정

1. Todo 및 Cloud Firestore 사용자별 저장·Rules를 함께 구현하고 검증한다.
2. GeekNews 연동 조건을 확인하고 두 뉴스 제공처 및 스크랩을 연결한다.
3. GoF 적용을 검증하고 Actions·JCloud와 제출물을 준비한다.

## 보류 및 미결

GeekNews의 최종 CORS 응답, 외부 원문 링크 확보와 이용 조건을 바탕으로 중계 서버 도입 여부를 결정한다. [GeekNews 피드 검토](architecture.md#geeknews-피드-검토)

## 과제 체크리스트

- [ ] 역할별 React 화면과 상태·이벤트 연결
- [x] Firebase Authentication 로그인·로그아웃과 인증 상태별 화면·기능
- [ ] Firebase 주요 데이터 CRUD와 새로고침·재로그인 후 영속성
- [ ] 사용자별 접근 범위, Firebase Security Rules 적용, 비로그인·본인·다른 계정 읽기·쓰기 검증
- [ ] 서비스 규칙 및 잘못된 입력·로그인 실패·로딩·빈 목록·저장 실패 안내
- [ ] 실제 서비스에 GoF 패턴 8종 이상 적용, 패턴별 근거 및 검증 기록 ([현재 0종](patterns/README.md))
- [ ] 핵심 규칙 자동화 테스트와 실제 화면 검증
- [ ] GitHub 개발 이력, Actions 빌드·테스트와 최종 실행 결과 확인
- [ ] JCloud 프런트엔드 배포, 외부 브라우저 접속 및 인증·이동·새로고침·저장 확인
- [ ] GitHub 저장소·JCloud 정보·보고서 PDF·1~3분 시연 영상 LMS 제출 및 열람 확인
