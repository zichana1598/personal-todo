# 검증

## 비로그인 메인 화면

- 2026-12-08 · `b4c5050` 기준으로 `npm run build`와 `npm run lint`가 통과했다.
- 화면 문구 최종 교정 전 Firefox 검사에서 CSS 뷰포트 1,280px의 기능 카드 2열, 390px와 320px의 1열 배치를 확인했다. 세 너비 모두 가로 스크롤이 없었다. 최종 문구는 빌드와 린트까지 확인했다.
- 현재 `Log in` 버튼은 화면에 표시된다. 인증 동작은 아래 검증 계획에 포함한다.

## 2026-12-14 · 인증 작업 트리

| 확인 | 예상 | 실제 | 상태 |
| --- | --- | --- | --- |
| `npm run build` | 프로덕션 번들 생성 | `App.tsx`의 미사용 `handleLogin`, `user`로 TS6133 발생 | 실패 |
| `npm run lint` | 오류 없이 종료 | 같은 식별자에서 `no-unused-vars` 오류 2건 | 실패 |
| Google 로그인·로그아웃·새로고침 | 로그인 → Dashboard, 새로고침 후 복원, 로그아웃 → Home | 브라우저 확인 전이며 로그아웃·화면 전환 연결이 필요함 | 미검증 |

## 인증 흐름 검증

이전 절의 빌드·린트 실패는 인증 연결 전 작업 트리 결과다. 인증 연결 뒤 `npm run build`와 `npm run lint`가 통과했다. Firebase Auth 호출만 임시 대역으로 교체한 프로덕션 빌드를 Firefox에서 실행해 초기 로딩·구성 오류, 로그인 취소·실패·성공, 연속 클릭 시 단일 요청, Dashboard 사용자 정보, 새로고침 시 모의 세션 복원, 로그아웃 실패·성공과 로그아웃 상태 복원을 확인했다. 이는 UI 및 요청 제어 검증이다.

| 실제 Firebase 브라우저 절차 | 기대 결과 | 상태 |
| --- | --- | --- |
| Google 제공자를 활성화하고 로컬 접속 도메인을 허용한 상태에서 Home의 Log in 클릭 후 계정 선택 | Dashboard로 전환하고 이름·이메일 표시 | 미검증 |
| 같은 주소에서 새로고침 | 인증 확인 후 Dashboard 복원 | 미검증 |
| Log out 클릭 후 새로고침 | Home으로 돌아오고 로그아웃 상태 유지 | 미검증 |
| 로그인 팝업을 닫거나 팝업 차단 상태로 로그인 시도 | 취소 또는 실패 안내 후 다시 시도 가능 | 미검증 |
| 팝업이나 로그아웃 요청이 진행되는 동안 버튼 연속 클릭 | 버튼이 비활성화되며 추가 인증 요청이 시작되지 않음 | 미검증 |

## 로그인 페이지와 인증 라우팅 검증

- 변경 전 인증에서 Firefox 사생활 보호 모드의 실제 Google 팝업 취소를 수동 확인했다. Home 본문에 취소 안내가 표시됐다.
- 변경 후 `npm run build`, `npm run lint`, `git diff --check`를 통과했다.
- Firefox에서 Firebase 호출만 임시 테스트 대역으로 교체한 빌드를 검사했다. Home → Login 이동, 로그인 요청의 중복 차단, 취소·네트워크 오류 구분, 페이지 이동 후 오류 초기화, 재시도 성공과 Dashboard 전환을 확인했다. 비로그인 Dashboard 직접 접근과 로그인 상태의 Home·Login 직접 접근, 초기 로딩 동안 경로 유지, Dashboard 새로고침, 로그아웃 실패 안내·성공 이동, 뒤로 가기 시 로그아웃 전 Dashboard가 유지되지 않는 것도 확인했다.

### 실제 Firebase 환경

개발자가 Firefox에서 새 로그인 페이지의 인증 흐름을 확인했다.

| 확인 항목 | 실제 결과 | 상태 |
| --- | --- | --- |
| Home에서 `Log in` 선택 | Login으로 이동 | 확인 |
| Google 팝업 취소 후 재시도 | 취소 안내가 표시됐고 재시도에서 로그인 성공 | 확인 |
| 로그인 직후와 새로고침 | Dashboard에 사용자 정보가 표시됐고 새로고침 후 인증 상태 복원 | 확인 |
| 로그아웃 | Home으로 이동 | 확인 |
| 비로그인 상태에서 `/dashboard` 직접 접근 | Dashboard 접근 제한 | 확인 |

팝업 차단·네트워크 오류, 실제 환경에서의 브라우저 뒤로 가기 및 로그인 상태의 공개 경로 직접 접근은 이번 수동 검증 범위에 포함되지 않았다. JCloud 배포 환경의 인증과 SPA fallback은 미검증이다.

## Todo 검증

| 실행 | 검증 내용 | 실제 결과 |
| --- | --- | --- |
| `npm run build`, `npm run lint`, `git diff --check` | 배포 빌드·정적 검사·diff 확인 | 통과 |
| `npm test` | CRUD 명령·완료/재개·입력·저장 실패·중복 실행, 정렬·필터 | Vitest 10개 통과 |
| `npm run test:rules` | 로컬 Firestore Emulator의 본인 CRUD·교차 접근 차단·비로그인·잘못된 타입·날짜·완료 결합 우회·스크랩 거부·어댑터 CRUD 및 새 클라이언트 복원 | 19개 통과. `demo-personal-todo`만 사용 |

### 실제 Firebase Todo 검증 · 개발자 확인

개발자는 실제 Firebase에서 Todo 등록·조회·수정·삭제, 완료 후 편집 제한과 재개 후 수정, 정렬·필터, 새로고침·재로그인 후 복원, 계정별 목록 분리, 저장 실패 시 오류와 입력 보존, 모바일 화면 동작을 확인했다. 구현 커밋은 `1eb0641`이다. 위 결과는 Emulator 테스트와 별개이며 JCloud 배포 후 Todo 검증은 미검증이다.

## 뉴스와 스크랩 검증

| 검증 | 범위 | 결과 |
| --- | --- | --- |
| `npm run build`, `npm run lint`, `git diff --check` | 프로덕션 컴파일과 정적 검사 | 통과 |
| `npm test` | 제공처 변환과 오류, XML·고정 리디렉션, HN 제한과 부분 실패, 캐시 만료·분리·재시도 및 기존 Todo | 16개 통과 |
| `npm run test:rules` | 스크랩 동시 중복, 복원·삭제, 본인·타인·미인증, 잘못된 키·구조·링크·타임스탬프와 Todo Rules 회귀 | 로컬 demo Emulator 23개 통과 |
| 라이브 HTTP | 로컬 Node와 Vite preview 경유 GeekNews 및 Hacker News 인기·최신 요청 | GeekNews 토픽 20개, Hacker News 인기 15개·최신 17개. 샘플 조회에 부분 실패 없음. 중계의 쿼리 URL·POST 거부 확인 |
| Firefox 테스트 대역 | 인증·라우팅 회귀, Todo 진입, 제공처·피드 선택, Saved 표시, 저장·삭제와 조회 실패 중 Bookmarks 독립 표시 | 통과. 실제 계정·Firestore를 사용하지 않음 |
| 실제 Firebase 스크랩 | 계정별 보호·저장·복원·삭제 | 개발자가 커밋 `046f0b2`의 동작을 확인 |
| JCloud | SPA fallback과 동일 출처 뉴스 중계 | 미검증 |

개발자가 `046f0b2`의 실제 환경에서 Todo·News·Bookmarks 전환, GeekNews·Hacker News 조회, Hacker News의 피드 변경과 기사 링크 이동을 확인했다. 실제 Firebase에서 스크랩 저장·중복 방지·삭제, 새로고침과 재로그인 후 복원, 계정별 데이터 분리와 기존 Todo 동작을 확인했다. GeekNews 중계 중단 상황에서는 새 피드 요청의 오류 안내와 기존 Bookmarks의 독립 조회가 동작했다.

중계가 중단돼도 브라우저나 HTTP 캐시의 유효 기간 안에는 기존 피드가 표시될 수 있다. 오류 안내는 캐시 적중 없이 실제 중계 요청이 실패할 때 나타난다. 캐시 만료 후 실패 전환은 아래 테스트에서도 확인했다. JCloud 및 GeekNews의 공개 재사용 조건은 추가 확인이 필요하다.

## State와 Observer 회귀 검증

- `npm run build`, `npm run lint`, `git diff --check`를 통과했다. 외부 서비스 없는 Vitest 22개와 로컬 Firestore Emulator 23개가 통과했다.
- Firestore Emulator는 Todo·스크랩 CRUD, 중복 저장, UID 분리 및 보안 규칙의 허용·거부를 확인했다. Rules와 저장소 구현은 변경하지 않았다.
- Vitest에서 시작·재시도 제어, 느린 응답 무시, 캐시 만료 후 장애 및 스크랩 다중 구독자 통지·연결 해제·재시도를 검증했다.
- Firefox 테스트 대역에서 인증·보호 경로, Todo 화면 진입, 제공처·피드 전환, 저장 표시와 삭제, GeekNews 오류 후 기존 목록 접근을 확인했다.

현재 변경의 실제 환경 재검증은 아직 수행하지 않았다. GeekNews를 연 뒤 중계를 중단하고 캐시가 남은 경우와 만료된 경우를 각각 확인한다. 오류가 나면 중계를 다시 켜고 Retry를 눌러 복구를 확인한다. 기사 저장 후 뉴스 버튼의 Saved 표시, 북마크 목록에서 삭제 후 다시 뉴스로 전환했을 때 저장 버튼 복원, 로그아웃·다른 계정 로그인 후 이전 목록이 남지 않는지 확인한다.

## Dashboard UI 회귀 검증

| 검증 환경 | 확인 항목과 결과 |
| --- | --- |
| 로컬 빌드·정적 검사 | `npm run build`, `npm run lint`, `git diff --check` 통과. 배포 번들에서 Vite 개발 클라이언트와 DevTools 표식을 찾지 못했다. |
| Vitest | 24개 통과. 기존 서비스 테스트와 함께 Toast 자동 만료, 수동 취소, 최대 2개와 정리 동작을 검증했다. |
| 로컬 Firestore Emulator | Todo·스크랩 Rules와 CRUD 회귀 23개 통과. |
| Firefox 테스트 대역 | 모달 제목 포커스·복원, Escape·배경 클릭·닫기·취소, 검증 오류와 저장 실패 시 입력 보존, 중복 제출 방지, 저장 후 목록 갱신, 완료 항목 수정 제한과 재개·필터를 확인했다. Toast 수동·자동 종료와 목록 위치 유지도 확인했다. |
| Firefox 테스트 대역 | 인증·보호 경로, Feed·Bookmarks 전환, 제공처·피드·재시도, 북마크 표시와 삭제를 확인했다. 데스크톱과 320px 뷰포트에서 가로 넘침이 없고 뉴스 선택 요소가 두 열에서 한 열로 바뀌고 모달이 320px 화면 폭 안에 맞는 것을 확인했다. |
| 변경 후 실제 Firebase·JCloud | 미검증. 실제 환경의 기존 결과는 위 기록과 별개다. |

실제 환경에서는 Todo 추가·수정 모달에서 저장·취소와 실패 후 입력 보존, 완료 항목의 편집 제한을 확인한다. News 안에서 저장 → Bookmarks 전환 → 삭제 → Feed 복귀 순서로 표시가 갱신되는지 확인한다. 모바일 터치와 키보드에서도 닫기와 포커스 동작을 확인한다.

## 테마와 파비콘 검증

- Firefox 테스트 대역에서 OS 라이트·다크 기본값, 사용자 선택과 새로고침 후 복원, Home·Login·Dashboard 전환 및 로그인·로그아웃 후 테마 유지를 확인했다. 다크 모드로 기존 Todo·뉴스·스크랩 흐름과 320px 화면을 확인했고, 모달과 Toast의 계산된 배경색을 확인했다. 실제 Firebase에서 이번 변경을 재검증하지는 않았다.
- 개발 서버는 `/personal-todo.svg`를 SVG MIME 타입으로 제공했고, 빌드의 HTML과 복사된 SVG가 같은 파일을 가리켰다. 새 Firefox 세션에서 SVG가 디코딩됐다. 브라우저가 과거 아이콘을 표시한 정확한 원인은 재현되지 않았으며, 새 경로를 사용해 이전 URL의 캐시와 분리했다.
- `npm run build`, `npm run lint`, `npm test`(24개), `npm run test:rules`(23개), `git diff --check`를 통과했다.

## GitHub Actions CI

[워크플로](../.github/workflows/ci.yml)는 push 및 pull request에서 실행한다. Ubuntu 24.04, Node.js 24, Eclipse Temurin Java 21을 사용한다. npm 다운로드 캐시는 `package-lock.json`을 기준으로 관리하며, 잠금 파일에 따라 `npm ci`로 설치한다. 각 검사는 앞 단계가 성공한 경우에 실행한다. 실패 시 작업 결과는 실패다. 워크플로는 저장소 읽기 권한만 요청한다.

| 검증 | 실제 결과 |
| --- | --- |
| 깨끗한 로컬 스냅샷의 `npm ci` | Node.js 24.19.0, npm 11.17.0에서 성공. 설치 시 감사 경고 19건(중간 14, 높음 5)이 출력됐다. 별도 `npm audit --omit=dev`에서는 높음 4건이 보고됐다. 기존 의존성을 변경하지 않았다. |
| `npm run lint`, `npm run build` | `.env.local`과 `VITE_FIREBASE_*`가 없는 상태에서 통과 |
| `npm test` | 24개 통과. 뉴스 요청에는 테스트 대역 사용 |
| `npm run test:rules` | 로컬 OpenJDK 21에서 23개 통과. `127.0.0.1:8080`의 `demo-personal-todo`만 사용 |
| GitHub Actions 원격 실행 | 미검증. 워크플로를 포함한 커밋을 푸시한 뒤 Actions의 **CI** 실행에서 커밋 SHA, 각 단계, 최종 결과를 확인한다. |

CI에는 저장소 Secrets 또는 Variables 설정이 필요하지 않다. Firebase 웹 설정은 클라이언트가 프로젝트에 연결하는 데 쓰는 값이며, 서비스 계정 키나 비밀번호는 별개다. 자동화에는 두 종류 모두 전달하지 않는다. 원격 검증의 설치 단계는 npm 레지스트리와 Emulator 바이너리 배포처에 접속할 수 있어야 한다.

## JCloud HTTP 북마크 저장

| 검증 | 결과 |
| --- | --- |
| 수정 전 JCloud HTTP | 프런트엔드 접속과 Firebase Google 로그인에 성공했다. 북마크 저장은 `Could not save the article. Try again.` 알림과 함께 실패했다. 브라우저 콘솔에서 `window.isSecureContext`는 `false`, `window.crypto.subtle`은 `undefined`였다. |
| 원인 | [문서 ID 생성](../src/features/bookmarks/store.ts)에서 `crypto.subtle.digest`에 접근하다가 Firestore 트랜잭션 전에 예외가 발생했다. NewsWorkspace에서 예외를 잡아 저장 실패 Toast를 표시했다. [MDN Crypto.subtle](https://developer.mozilla.org/en-US/docs/Web/API/Crypto/subtle) |
| 수정 후 로컬 | `npm run lint`, `npm run build`, `npm test` 26개, `npm run test:rules` 23개 통과. [신규 회귀 테스트](../tests/bookmarkKey.test.ts) 2개는 `crypto.subtle`이 없는 환경에서 추적 매개변수가 있는 URL과 비ASCII 경로의 문서 ID가 기존 Web Crypto 구현과 일치함을 확인했다. Emulator에서는 기존 Rules의 키 검증과 동시 저장 중복 방지를 확인했다. |
| 수정 후 JCloud HTTP | 재배포 후 검증 대기. 로그인 후 새 기사 저장, 기존 북마크 표시, 새로고침 후 복원, 동일 기사 재저장 시 중복 방지를 확인한다. |

## 서비스 검증 계획

| 대상 | 준비 및 예상 결과 | 상태 |
| --- | --- | --- |
| 실제 화면 | 브라우저에서 로그인·로그아웃, Todo CRUD·완료 상태, 뉴스 목록·원문 이동·스크랩, 로딩·빈 목록·오류 안내를 확인한다. | 미검증 |
| 핵심 규칙·영속성 | 서비스 규칙 구현 후 대표 입력·예외를 자동화하고 새로고침과 재로그인 후 데이터가 유지되는지 확인한다. | 미검증 |
| 인증과 접근 권한 | Firebase 설정 후 비로그인·본인·다른 계정으로 보호 데이터 읽기·쓰기를 시도한다. 본인만 성공하고 거절된 요청이 기존 데이터를 변경하지 않아야 한다. | 미검증 |
| GoF 디자인 패턴 | 패턴별 참여 요소와 협력 관계가 실제 서비스에서 동작하는지 확인하고 관련 테스트 결과를 [패턴 문서](patterns/README.md)에 연결한다. | 미검증 |
| GitHub Actions | 워크플로 포함 커밋을 푸시한 뒤 원격 단계별 결과를 확인한다. | 미검증 |
| JCloud | HTTP 접속과 로그인 확인 후 수정본에서 화면 이동·새로고침과 Firebase 저장을 확인한다. | [부분 검증](#jcloud-http-북마크-저장) |
