# 진행 상황

- 구현 완료 · React 화면, Google 인증, Todo, GeekNews·Hacker News, 사용자별 북마크, Dashboard와 Light·Dark 테마. [구조](architecture.md)
- 검증 완료 · 현재 소스의 lint·build, Vitest 26개, Firestore Emulator 23개를 로컬에서 확인했다. 점검 기준 커밋 `0e8cc06`의 원격 CI도 성공했다. [검증](verification.md#최종-로컬-검증) · [CI](verification.md#github-actions-ci)
- 검증 완료 · 운영 Firestore에서 웹 SDK로 직접 요청해 Todo·북마크의 본인 접근 허용과 비인증·교차 UID 접근 거부를 확인했다. [운영 권한 검증](verification.md#운영-firestore-접근-권한-검증)
- 배포 및 브라우저 검증 완료 보고 · JCloud HTTP 배포와 북마크 수정본 재배포를 마쳤다. 실제 확인 범위와 추가 증거가 필요한 항목은 검증 문서에 정리했다. [JCloud 검증](verification.md#jcloud-배포-검증)

## 보류 및 미결

채점용 시연 데이터 준비 여부를 확인한다. 공개 배포는 HTTP만 제공하며 GeekNews 재표시·스크랩 저장 조건은 미확인이다. 의존성 감사 결과는 CI 구성 시점의 기록이다. [운영 한계](architecture.md#운영-한계) · [감사 기록](verification.md#github-actions-ci)

## 과제 체크리스트

| 요구사항 | 판정 | 근거 |
| --- | --- | --- |
| React 화면·상태·이벤트, 허용된 구현 언어 | 충족 | React·TypeScript의 역할별 화면·기능 모듈과 라우팅. [아키텍처](architecture.md) |
| Firebase 인증과 사용자별 저장 | 충족 | Google 로그인·로그아웃, Todo CRUD, 스크랩 등록·조회·삭제와 영속성. [실제 검증](verification.md#jcloud-배포-검증) |
| Security Rules와 접근 검증 | 충족 | 운영 Firestore에서 본인 접근 허용, 비인증·교차 UID 요청 거부, 거부 후 데이터 유지 확인. Emulator 결과는 별도 기록. [운영 권한 검증](verification.md#운영-firestore-접근-권한-검증) |
| 서비스 규칙과 예외 처리 | 충족 | 완료 항목 편집 제한·재개, 입력 제약·정렬, 북마크 중복 방지. 화면에서 인증·로딩·빈 목록·저장 실패를 안내하며 테스트 대역·서비스 테스트 근거가 있다. [검증](verification.md) |
| GoF 8종 및 설명 자료 | 충족 | 실서비스 코드와 패턴별 구조·코드·검증 자료 8종 확인. PDF 수록은 아래 보고서 항목에서 관리한다. [패턴](patterns/README.md) |
| 자동화 및 실제 화면 검증 | 충족 | Vitest 26개, Emulator 23개 및 JCloud 브라우저 검증 보고. 운영 권한 증거의 범위는 위 접근 검증 항목에 명시했다. [검증](verification.md#최종-로컬-검증) |
| GitHub 개발 이력·CI | 충족 | 기능·구조 개선·오류 수정 커밋과 현재 기준 원격 CI 성공. 제출 SHA의 최종 실행 확인은 제출 전 작업이다. [개발 이력](development-log.md) · [CI](verification.md#github-actions-ci) |
| JCloud 배포·외부 접속·실사용 | 충족 | 프로덕션 정적 배포, 실제 Google 로그인과 데이터 저장·복원 검증 보고. [구성](architecture.md#jcloud-배포) · [검증](verification.md#jcloud-배포-검증) |
| README 재현성 및 기여·자료 활용 | 충족 | 설치·Firebase 설정·실행·빌드·테스트와 서비스 주소, 직접 기여·AI·외부 자료 및 검증 근거. [README](../README.md) · [기여](contributions.md) |
| 채점용 접속 정보·시연 데이터·열람권한 | 추가 확인 필요 | 주소와 Google 로그인 순서는 안내했다. 권한 확인용 시연 데이터, 교수의 저장소·영상 열람, 채점 기간 서비스 유지 확인이 남았다. |
| 최종 보고서 PDF 및 1~3분 영상 | 미충족 | 보고서 필수 5개 장과 영상의 접속·로그인·핵심 기능·대표 예외·구조 개선 설명은 제작 및 첨부가 남았다. [제출 기준](overview.md#제출) |
| LMS 제출 | 미충족 | 이름·학번, GitHub URL·최종 SHA, JCloud 주소, 로그인 정보, 영상 링크와 PDF를 제출하고 열람 및 제출 상태를 확인한다. [제출 기준](overview.md#제출) |
