# 아키텍처

## 현재 구현

[HTML 진입점](../index.html) → [React 진입점](../src/main.tsx) → [App](../src/App.tsx). [Firebase 초기화](../src/firebase.ts)를 사용하며 [인증 훅](../src/features/auth/useAuthSession.ts)이 Google 팝업·로그아웃과 인증 구독을 담당한다. App은 최초 구독 결과를 기다린 뒤 React Router로 Home, Login 또는 Dashboard를 표시한다. Dashboard는 이름·이메일과 로그아웃, UID별 Todo와 News·Bookmarks 화면을 표시한다. [진행 상황](progress.md)

## 화면 및 인증 흐름

| 경로 | 비로그인 | 로그인 |
| --- | --- | --- |
| `/` | Home에서 로그인 링크 표시 | Dashboard로 이동 |
| `/login` | Google 로그인과 취소·실패 안내 | Dashboard로 이동 |
| `/dashboard` | Login으로 이동 | 사용자 정보와 로그아웃 표시 |

`onAuthStateChanged`의 최초 응답 전에는 로딩만 표시하고 경로를 변경하지 않는다. 인증에 의한 리디렉션은 현재 브라우저 이력 항목을 교체한다. 로그아웃 성공 경로는 Home이며, 비로그인 상태의 Dashboard 접근은 Login으로 전환한다. 브라우저가 이전 문서 스냅샷을 복원하면 초기 인증을 다시 확인한다. Login 오류는 페이지 안에만 보관한다. Dashboard는 기존 보호 경로 아래 Todo·News를 React 로컬 상태로 전환한다. News 안에서 Feed·Bookmarks를 선택하며 동일 UID의 BookmarkFeed를 공유한다. 기존 인증 규칙과 URL을 유지한다.

## 모듈 및 데이터 흐름

```text
src/
  App.tsx, firebase.ts            세션별 화면 전환과 Firebase SDK 초기화
  pages/{Home,Login,Dashboard}.tsx 공개·인증·로그인 후 화면
  features/auth/                 Google 인증·세션 구독·요청 상태
  features/todo/                  Todo 화면·모델·검증·변경 작업·Firestore 매핑
  features/news/                  목록·카테고리·외부 형식 변환·캐시
  features/bookmarks/             스크랩 화면·저장과 목록 갱신
tests/                            핵심 규칙·패턴·접근 권한 테스트
firestore.rules, firebase.json    Firestore 권한 및 Emulator 설정
.github/workflows/                npm 설치·빌드·린트·테스트 자동화
```

로컬 Vite dev·preview는 `/api/news/geeknews`를 127.0.0.1:8787로 전달한다. 페이지는 각 기능으로 사용자 입력과 인증 UID를 전달한다. 기능은 순수 TypeScript 규칙을 적용한 뒤 데이터 어댑터를 호출한다. Firebase 문서 형식과 외부 JSON은 각각 연동 경계에서 화면 모델로 변환한다.

- [TodoPanel](../src/features/todo/TodoPanel.tsx)은 UID 경로 목록을 구독하며 UID가 바뀌면 이전 패널이 해제된다. UI 변경은 [TodoService](../src/features/todo/service.ts) → 검증 체인 → 명령 실행기 → [Firestore 저장소](../src/features/todo/firestoreTodoStore.ts)로 전달한다. 쓰기는 트랜잭션으로 서버에서 처리하고 저장에 실패하면 입력을 보존하며 오류를 표시한다. 조회한 목록은 생성일·마감일·우선순위 Strategy와 완료 여부 필터를 거친다.
- 뉴스 UI는 제공처의 피드 목록을 읽어 선택지를 렌더링한다. Adapter가 RSS/Atom 또는 API 응답을 공통 기사 모델로 변환하고 캐시 Decorator가 선택 피드의 요청을 합친다. FeedSession의 State 객체가 시작·재시도 동작과 늦은 응답 폐기를 담당한다. 스크랩은 피드 요청과 독립적이며 UID별 BookmarkFeed Subject가 상태 안내와 현재 뉴스·스크랩 화면에 같은 구독 결과를 발행한다.
- 계정 전환·로그아웃 시 이전 UID의 구독을 해제하고 화면 데이터를 비운다. 이전 요청의 결과는 새 세션에 반영하지 않는다.

## 빌드 및 자동화 검사

[CI 워크플로](../.github/workflows/ci.yml)는 push와 pull request에서 Node.js 24와 Java 21로 설치·린트·빌드·테스트를 실행한다. Firebase SDK 설정은 앱을 브라우저에서 실행할 때 사용하며, 정적 빌드와 자동화 검사는 환경값 없이 실행된다. Rules 테스트 대상은 루프백 Firestore Emulator의 `demo-personal-todo`다. 뉴스 테스트는 HTTP 대역을 사용한다. 빌드 결과를 업로드하거나 Firebase·JCloud로 배포하는 단계는 없다.

## Dashboard UI

헤더에 서비스명, 사용자 정보, 로그아웃을 배치하고 목록을 첫 콘텐츠로 표시한다. Todo 추가·편집은 같은 [네이티브 모달](../src/features/todo/TodoDialog.tsx)을 사용한다. 열면 제목 입력으로 포커스를 옮기고 닫으면 트리거로 복원한다. 저장 중에는 중복 요청과 닫기를 막아 실패 시 입력을 보존한다. 검증 오류는 폼에, 재시도 가능한 조회 오류는 해당 영역에 남는다.

Dashboard 범위의 [ToastProvider](../src/components/ToastProvider.tsx)는 저장 성공·실패 알림을 포털로 표시한다. 모달이 열리면 Toast도 모달의 최상위 레이어 안에 표시한다. 고정 배치로 화면 흐름과 분리하고 최대 2개만 보이며 자동·수동 종료를 지원한다.

## 테마

Home·Login·Dashboard의 헤더에서 Light와 Dark를 전환한다. [HTML 진입점](../index.html)은 첫 렌더링 전에 유효한 `localStorage` 선택을 적용하며, 선택이 없으면 `prefers-color-scheme`을 사용한다. [테마 모듈](../src/components/theme.ts)은 시스템 변경 및 저장소 변경을 헤더에 반영한다. 선택은 브라우저의 동일 출처에 저장되며 인증 상태 및 Firebase 데이터와 독립적이다. 공통 [CSS 변수](../src/index.css)가 화면과 모달·Toast에 동일한 팔레트를 적용한다.

## Firestore 모델과 권한

Cloud Firestore와 UID 하위 컬렉션을 채택한다. 문서 ID가 Todo의 고유 식별자다. Todo 및 스크랩 데이터 연동과 Rules를 구현했다.

| 경로 | 필드 |
| --- | --- |
| `users/{uid}/todos/{todoId}` | `title`, `description?`, `completed`, `priority`, `dueDate?`, `createdAt`, `updatedAt` |
| `users/{uid}/bookmarks/{articleKey}` | `providerId`, `externalId`, `title`, `url`, `publishedAt?`, `savedAt` |

Todo의 제목은 trim 후 1~120자, 상세 내용은 선택 입력이며 최대 1,000자다. 우선순위는 low·medium·high이며 기본은 medium이다. 마감일은 선택 가능한 달력 날짜 `YYYY-MM-DD`로 저장한다. 생성·수정 시각은 Firestore 서버 타임스탬프를 사용한다. 생성일순은 최신이 먼저, 마감일순은 가장 가까운 날짜가 먼저며 날짜가 없으면 마지막이다. 우선순위순은 high → medium → low다. 동률은 생성 시각과 문서 ID로 비교한다.

[Rules](../firestore.rules)는 인증 UID가 경로 UID와 일치할 때만 Todo 읽기·쓰기를 허용하며 필드·타입·허용값, 생성 시각의 불변성 및 서버 시각을 검증한다. 완료·재개와 내용 변경은 동일 요청에서 결합할 수 없다. 앱은 입력 안내와 완료 상태의 사전 확인을, Rules는 우회 요청 차단을 담당한다. 스크랩도 본인만 읽기·생성·삭제할 수 있고 업데이트는 거부한다. 생성 시 필드·타입, HTTPS 링크, 문서 키와 URL 해시의 일치 및 서버 저장 시각을 검사한다. 그 외 경로는 기본 거부한다.

## 뉴스 제공처와 확장 구조

| 제공처 | 지원 피드 | 연동 방식 |
| --- | --- | --- |
| GeekNews | 공식 최신 글 피드 | Node 동일 출처 중계가 RSS/Atom을 파싱하고 웹 Adapter가 GeekNews 토픽 링크를 공통 모델로 변환한다. |
| Hacker News | 인기·최신 | 공식 JSON API를 브라우저에서 조회한다. 목록과 기사 응답에서 테스트 Origin에 대한 CORS 허용을 확인했다. [공식 API](https://github.com/HackerNews/API) |

뉴스 제공자 인터페이스는 제공처 ID·이름, 지원 피드 목록과 선택 피드 조회를 제공한다. 기사 모델은 `providerId`, `externalId`, `title`, `url`, `publishedAt?`를 공유한다. 화면은 이 모델을 소비하고 등록된 제공처만 보여준다. 목록의 기사 식별에는 제공처와 외부 ID의 쌍을 사용한다. 스크랩 문서 키는 동일 링크의 교차 제공처 중복을 막기 위해 정규화한 이동 URL의 대문자 SHA-256을 사용한다. 명시한 추적 매개변수와 프래그먼트만 제거하고 기사 식별 쿼리는 유지한다. 동일 키는 생성 전용 트랜잭션으로 검사한다. GeekNews 토픽과 외부 원문은 별개 링크이며 서로 다른 URL에서 같은 기사가 재게시됐는지는 판별하지 않는다. 원문 본문은 표시하거나 저장하지 않는다.

Anthropic·OpenAI의 공식 소식과 다른 언론사 RSS는 이후 확장 대상이다. 추가 시 새 Adapter와 등록 항목을 중심으로 확장한다. 기존 UI, 스크랩과 다른 제공처 코드는 공통 계약이 유지되는 한 재사용한다.

### GeekNews 피드 검토

- 공식 `https://news.hada.io/rss/news`는 테스트 요청에서 FeedBurner로 리디렉션됐고, 최종 응답은 HTTP 200, `text/xml`이었다. Atom 항목 20개를 읽었으며 제목, ID, 발행 시각, alternate 링크를 확인했다. 샘플의 alternate 링크와 ID는 **GeekNews 토픽**을 가리켰다. 외부 원문 URL을 보장하는 필드는 확인하지 못했다. GeekNews 항목은 토픽으로 표시하고 해당 페이지로 이동한다. 개별 게시물을 크롤링하지 않는다. [공식 피드 안내](https://news.hada.io/blog/geeknews_feed)
- 테스트 Origin에 대한 최종 응답에 `Access-Control-Allow-Origin`이 없었다. 공개 피드 안내와 약관에서 제3자 서비스의 재표시·스크랩 저장을 명시적으로 허용하는 조건이나 수치화된 호출 한도는 확인하지 못했다. 식별 정보·제목·링크만 다루며 과도한 자동 호출을 제한한다. [GeekNews 이용약관](https://news.hada.io/terms)
- [Node 중계](../server/news.mjs)는 고정 `GET /api/news/geeknews`로만 서빙한다. 공식 HTTPS 피드와 확인된 FeedBurner 주소만 허용하고, 수집은 7초·512KiB로 제한한다. DTD를 거부하며 제목·링크 등 메타데이터만 JSON으로 응답한다. 서버 캐시는 2분이며 동시 요청을 합친다. 인증 토큰은 upstream에 전달하지 않는다. 로컬에선 Node 중계와 Vite를 각각 실행한다.


## JCloud 배포

[공개 주소](http://s.jedutools.io:21134/)의 외부 포트 21134를 인스턴스의 HTTP 80번으로 연결한다. Ubuntu 24.04.5 LTS에서 Nginx 1.24.0이 `/var/www/personal-todo`의 React/Vite 프로덕션 빌드를 제공한다. `try_files`가 정적 파일을 우선 제공하고 UI 경로는 `index.html`로 처리한다. 소스 체크아웃은 `/home/ubuntu/personal-todo`에 있다. Node.js v24.24.0으로 실행하는 `personal-todo-news.service`는 `127.0.0.1:8787`에서만 수신한다. Nginx는 `/api/news/geeknews`를 이 서비스로 전달한다. 두 서비스는 부팅 시 자동 실행되도록 설정했다.

Firebase Authentication의 승인된 도메인에는 포트를 제외한 `s.jedutools.io`를 등록했다. 브라우저는 Firebase Authentication·Firestore 및 Hacker News 공식 API에 직접 요청한다. GeekNews는 Nginx와 Node 중계를 거친다.

```mermaid
flowchart LR
  B["외부 브라우저"] -->|"HTTP 21134 → 내부 80"| N["JCloud Nginx"]
  N -->|"정적 파일 및 SPA fallback"| D["Vite 빌드"]
  N -->|"/api/news/geeknews"| R["Node 중계 · 127.0.0.1:8787"]
  R --> G["GeekNews 공식 피드"]
  B --> A["Firebase Authentication"]
  B --> F["Cloud Firestore · UID별 Rules"]
  B --> H["Hacker News API"]
```

### 재배포

- **프런트엔드 변경** · 프로젝트 경로에서 배포할 소스를 준비한다. 잠금 파일 변경 또는 새 환경에서는 `npm ci`로 설치한다. 운영 Firebase 웹 설정으로 `npm run build`를 실행하고 `dist/`의 내용을 정적 제공 경로에 배치한다. 정적 파일만 교체할 때는 Nginx와 중계 서비스 재시작이 필요 없다. 외부 주소에서 새 빌드, 보호 경로 새로고침과 로그인·저장을 확인한다.
- **GeekNews 중계 변경** · 프로젝트 경로의 `server/`와 필요한 런타임 의존성을 갱신하고 `sudo systemctl restart personal-todo-news.service`를 실행한다. 서비스 상태와 로컬 `http://127.0.0.1:8787/api/news/geeknews`, 외부 주소의 동일 경로를 확인한다. 중계만 바뀌면 프런트엔드 재빌드는 필요 없다.
- **Nginx 설정 변경** · `sudo nginx -t`가 통과한 뒤 `sudo systemctl reload nginx`를 실행하고 정적 파일, SPA 경로, 중계 경로를 확인한다. Firestore Rules 적용은 프런트엔드와 중계 배포에서 분리한다.

### 운영 한계

공개 주소는 HTTP만 사용하므로 페이지 전송에 TLS 암호화와 무결성 보호가 없으며 브라우저의 Secure Context 전용 기능도 제한된다. [MDN Secure Contexts](https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Secure_Contexts)

뉴스 조회는 외부 제공처와 GeekNews 중계의 가용성에 의존한다. GeekNews 제목·링크의 제3자 재표시 및 스크랩 저장 허용 조건은 미확인이다. 기존 의존성 감사 경고와 로컬 도구의 Java 지원 경고는 [검증 문서](verification.md#github-actions-ci)에 기록한다.
