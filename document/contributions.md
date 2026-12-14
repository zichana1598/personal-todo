# 기여 및 자료

| 구분 | 기여 및 활용 범위 |
| --- | --- |
| 프로젝트 설계 | Todo·뉴스·스크랩의 서비스 범위와 공개 메인 화면 및 인증 우선 개발 순서를 결정했다. [개요](overview.md) · [설계 결정](decisions.md) |
| 프런트엔드 구현 | 비로그인 메인 화면의 기본 JSX와 의미론적 구조를 직접 작성했다. 기존 인증 기반은 `15171d5`와 후속 작업 트리의 Home 분리·인증 구독에 있다. |
| AI 활용 | 과제 기준 요약, 기능 중심 구조 설계안 검토, 기술 문서 작성과 비로그인 메인 화면의 시각 디자인·반응형 CSS에 활용했다. 메인 화면은 시스템 글꼴과 CSS로 구성했다. [전체 아키텍처 제안](architecture.md)과 [GoF 후보 설계](patterns/README.md)의 검토에도 활용했다. 인증 훅, Home 이벤트 연결, Dashboard, 실패·중복 처리, 로그인 페이지와 인증 라우팅, 임시 테스트 대역 검증에 활용했다. Todo와 뉴스·스크랩 화면, Firestore 연결과 Rules, GeekNews 중계, GoF 패턴 및 단위·Emulator 검증에도 활용했다. 뉴스 요청 State와 스크랩 Observer 구조 개선, Dashboard UI·모달·Toast, 테마 구현, GitHub Actions CI 구성 및 관련 검증에 활용했다. |
| 브라우저 검증 | Firefox에서 실제 Firebase 인증과 로그인 페이지의 접근 제어를 검증했다. 실제 Firebase의 Todo 흐름과 뉴스·스크랩을 직접 검증했다. [뉴스·스크랩 검증](verification.md#뉴스와-스크랩-검증) [Todo 검증](verification.md#실제-firebase-todo-검증--개발자-확인) [검증](verification.md#실제-firebase-환경) |
| 뉴스 제공처 | [GeekNews 공식 피드](https://news.hada.io/blog/geeknews_feed) 및 [Hacker News API](https://github.com/HackerNews/API)의 제목·링크와 메타데이터를 사용한다. |
| 과제 안내문 | `.agents/references/Term_Project_안내문.pdf` 1~8쪽을 과제 요건·평가·제출 기준의 원전으로 사용했다. |
| JCloud 운영 및 검증 | 실제 Nginx·systemd·포트 연결과 Firebase 승인 도메인 구성, 배포·재배포 및 브라우저 검증 내역을 개발자가 확인했다. [배포](architecture.md#jcloud-배포) · [실제 검증 범위](verification.md#jcloud-배포-검증) |
| 북마크 호환성 수정과 외부 라이브러리 | AI를 활용해 문서 ID 생성을 [@noble/hashes](https://github.com/paulmillr/noble-hashes)(MIT)의 SHA-256으로 변경하고 회귀 테스트 2개를 추가했다. [오류 원인과 검증](verification.md#jcloud-http-북마크-저장) |
