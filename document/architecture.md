# 아키텍처

## 현재 구현

[HTML 진입점](../index.html) → [React 진입점](../src/main.tsx) → [App](../src/App.tsx). [Firebase 초기화](../src/firebase.ts)를 사용하며 [인증 훅](../src/features/auth/useAuthSession.ts)이 Google 팝업·로그아웃과 인증 구독을 담당한다. App은 최초 구독 결과를 기다린 뒤 React Router로 Home, Login 또는 Dashboard를 표시한다. Dashboard에는 이름·이메일과 로그아웃 버튼이 있다. [진행 상황](progress.md)

## 화면 및 인증 흐름

| 경로 | 비로그인 | 로그인 |
| --- | --- | --- |
| `/` | Home에서 로그인 링크 표시 | Dashboard로 이동 |
| `/login` | Google 로그인과 취소·실패 안내 | Dashboard로 이동 |
| `/dashboard` | Login으로 이동 | 사용자 정보와 로그아웃 표시 |

`onAuthStateChanged`의 최초 응답 전에는 로딩만 표시하고 경로를 변경하지 않는다. 인증에 의한 리디렉션은 현재 브라우저 이력 항목을 교체한다. 로그아웃 성공 경로는 Home이며, 비로그인 상태의 Dashboard 접근은 Login으로 전환한다. 브라우저가 이전 문서 스냅샷을 복원하면 초기 인증을 다시 확인한다. Login 오류는 페이지 안에만 보관한다. Dashboard의 Todo·뉴스·스크랩 탭은 React 로컬 상태로 구성할 예정이다.

## 모듈 및 데이터 흐름 설계안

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

JCloud는 정적 Vite 번들을 제공한다. 배포 시 `/login`과 `/dashboard` 직접 요청 또는 새로고침에도 `index.html`을 제공하도록 SPA fallback을 설정한다. 실제 정적 파일과 향후 API 경로는 해당 처리기로 보낸다. 페이지는 각 기능으로 사용자 입력과 인증 UID를 전달한다. 기능은 순수 TypeScript 규칙을 적용한 뒤 데이터 어댑터를 호출한다. Firebase 문서 형식과 외부 JSON은 각각 연동 경계에서 화면 모델로 변환한다.

- Todo는 UID 하위 목록을 구독하고 등록·수정·삭제와 완료·미완료 전이를 처리한다. 제목은 trim 후 필수이며 상세 내용과 마감일은 선택이다. 완료 항목은 미완료로 되돌린 후 제목·상세 내용·우선순위·마감일을 수정할 수 있다. 정렬은 생성일·마감일·우선순위 Strategy로 분리하고 완료 여부는 별도로 필터링한다. 요청 처리 중 중복 제출을 막고 실패 시 입력을 보존한다.
- 뉴스 UI는 제공처의 피드 목록을 읽어 선택지를 렌더링한다. Adapter가 RSS/Atom 또는 API 응답을 공통 기사 모델로 변환하고 캐시 Decorator가 선택 피드의 요청을 합친다. 저장된 스크랩은 뉴스 요청과 독립적으로 조회한다.
- 계정 전환·로그아웃 시 이전 UID의 구독을 해제하고 화면 데이터를 비운다. 이전 요청의 결과는 새 세션에 반영하지 않는다.

## Firestore 모델과 권한

Cloud Firestore와 UID 하위 컬렉션을 채택한다. 문서 ID가 Todo의 고유 식별자다. 데이터 연동과 Rules는 후속 구현 범위다.

| 경로 | 필드 |
| --- | --- |
| `users/{uid}/todos/{todoId}` | `title`, `description?`, `completed`, `priority`, `dueDate?`, `createdAt`, `updatedAt` |
| `users/{uid}/bookmarks/{articleKey}` | `providerId`, `externalId`, `title`, `url`, `publishedAt?`, `savedAt` |

우선순위 허용값·기본값, 제목 길이 상한과 날짜 저장 형식은 데이터 구현에서 정한다. Rules는 인증 UID가 경로 UID와 같은 경우에만 읽기·쓰기를 허용한다. 문서의 허용 필드·타입·값과 생성 시각의 불변성을 검사한다. 완료된 Todo는 상태를 되돌리는 요청에도 내용 변경을 허용하지 않는다. 스크랩은 읽기·생성·삭제를 허용하고 동일 키 중복 저장을 막는다. 나머지 경로는 기본 거부한다. Firestore Rules가 실제 권한을 강제하며 화면 전환은 접근 상태를 표시한다.

## 뉴스 제공처와 확장 구조

| 제공처 | 지원 피드 | 연동 방식 |
| --- | --- | --- |
| GeekNews | 공식 최신 글 피드 | RSS/Atom Adapter. 직접 조회는 현재 CORS로 차단될 것으로 판단하며 중계 여부는 검토 중이다. |
| Hacker News | 인기·최신 | 공식 JSON API를 브라우저에서 조회한다. 목록과 기사 응답에서 테스트 Origin에 대한 CORS 허용을 확인했다. [공식 API](https://github.com/HackerNews/API) |

뉴스 제공자 인터페이스는 제공처 ID·이름, 지원 피드 목록과 선택 피드 조회를 제공한다. 기사 모델은 `providerId`, `externalId`, `title`, `url`, `publishedAt?`를 공유한다. 화면은 이 모델을 소비하고 등록된 제공처만 보여준다. 목록의 기사 식별에는 제공처와 외부 ID의 쌍을 사용한다. 스크랩 문서 키는 동일 원문의 교차 제공처 중복을 막기 위해 정규화한 원문 URL의 해시를 사용한다. 명시한 추적 매개변수와 프래그먼트만 제거하고 기사 식별 쿼리는 유지한다. 동일 키는 생성 전용 트랜잭션으로 검사한다. URL이 다른 동일 기사의 재게시까지 자동으로 판별하는 범위는 포함하지 않는다. 원문 본문은 표시하거나 저장하지 않는다.

Anthropic·OpenAI의 공식 소식과 다른 언론사 RSS는 이후 확장 대상이다. 추가 시 새 Adapter와 등록 항목을 중심으로 확장한다. 기존 UI, 스크랩과 다른 제공처 코드는 공통 계약이 유지되는 한 재사용한다.

### GeekNews 피드 검토

- 공식 `https://news.hada.io/rss/news`는 테스트 요청에서 FeedBurner로 리디렉션됐고, 최종 응답은 HTTP 200, `text/xml`이었다. Atom 항목 20개를 읽었으며 제목, ID, 발행 시각, alternate 링크를 확인했다. 샘플의 alternate 링크와 ID는 **GeekNews 토픽**을 가리켰다. 외부 원문 URL을 보장하는 필드는 확인하지 못했다. 토픽 링크를 원문으로 표시하지 않으며, 공식적으로 제공되는 원문 필드 확인 또는 토픽 링크를 별도로 표시하는 범위 조정이 남아 있다. [공식 피드 안내](https://news.hada.io/blog/geeknews_feed)
- 테스트 Origin에 대한 최종 응답에 `Access-Control-Allow-Origin`이 없었다. 공개 피드 안내와 약관에서 제3자 서비스의 재표시·스크랩 저장을 명시적으로 허용하는 조건이나 수치화된 호출 한도는 확인하지 못했다. 식별 정보·제목·링크만 다루며 과도한 자동 호출을 제한한다. 공개 배포 전 이용 조건과 실제 JCloud Origin을 확인한다. [GeekNews 이용약관](https://news.hada.io/terms)
- 직접 조회가 막히면 JCloud에서 기존 정적 프런트와 동일 출처의 고정 `GET /api/news/geeknews`를 제공하는 최소 Node.js 중계를 검토한다. 역방향 프록시로 경로를 분기하며 RSS/Atom을 검증된 XML 파서로 읽고 제목·링크 등 필요한 필드만 JSON으로 반환한다. 고정 HTTPS 호스트·리디렉션 허용 목록, 임의 URL 입력 금지, XML 외부 엔티티 차단, 요청 시간·응답 크기·호출량 제한과 짧은 캐시를 적용한다. Firebase 계정 정보·토큰을 upstream에 보내지 않는다. 서버 구동 권한과 동일 출처 운영 가능성, 외부 원문 링크 확보는 미검증이다. 공개 CORS 프록시는 사용하지 않는다.
