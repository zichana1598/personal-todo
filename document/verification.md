# 검증

## 비로그인 메인 화면

- 2026-12-08 · `b4c5050` 기준으로 `npm run build`와 `npm run lint`가 통과했다.
- 화면 문구 최종 교정 전 Firefox 검사에서 CSS 뷰포트 1,280px의 기능 카드 2열, 390px와 320px의 1열 배치를 확인했다. 세 너비 모두 가로 스크롤이 없었다. 최종 문구는 빌드와 린트까지 확인했다.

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

팝업 차단·네트워크 오류, 실제 환경에서의 브라우저 뒤로 가기 및 로그인 상태의 공개 경로 직접 접근은 이번 수동 검증 범위에 포함되지 않았다. [이후 JCloud 검증](#jcloud-배포-검증)

## Todo 검증

| 실행 | 검증 내용 | 실제 결과 |
| --- | --- | --- |
| `npm run build`, `npm run lint`, `git diff --check` | 배포 빌드·정적 검사·diff 확인 | 통과 |
| `npm test` | CRUD 명령·완료/재개·입력·저장 실패·중복 실행, 정렬·필터 | Vitest 10개 통과 |
| `npm run test:rules` | 로컬 Firestore Emulator의 본인 CRUD·교차 접근 차단·비로그인·잘못된 타입·날짜·완료 결합 우회·스크랩 거부·어댑터 CRUD 및 새 클라이언트 복원 | 19개 통과. `demo-personal-todo`만 사용 |

### 실제 Firebase Todo 검증 · 개발자 확인

개발자는 실제 Firebase에서 Todo 등록·조회·수정·삭제, 완료 후 편집 제한과 재개 후 수정, 정렬·필터, 새로고침·재로그인 후 복원, 계정별 목록 분리, 저장 실패 시 오류와 입력 보존, 모바일 화면 동작을 확인했다. 구현 커밋은 `1eb0641`이다. 위 결과는 Emulator 테스트와 별개다. [이후 JCloud 검증](#jcloud-배포-검증)

## 뉴스와 스크랩 검증

| 검증 | 범위 | 결과 |
| --- | --- | --- |
| `npm run build`, `npm run lint`, `git diff --check` | 프로덕션 컴파일과 정적 검사 | 통과 |
| `npm test` | 제공처 변환과 오류, XML·고정 리디렉션, HN 제한과 부분 실패, 캐시 만료·분리·재시도 및 기존 Todo | 16개 통과 |
| `npm run test:rules` | 스크랩 동시 중복, 복원·삭제, 본인·타인·미인증, 잘못된 키·구조·링크·타임스탬프와 Todo Rules 회귀 | 로컬 demo Emulator 23개 통과 |
| 라이브 HTTP | 로컬 Node와 Vite preview 경유 GeekNews 및 Hacker News 인기·최신 요청 | GeekNews 토픽 20개, Hacker News 인기 15개·최신 17개. 샘플 조회에 부분 실패 없음. 중계의 쿼리 URL·POST 거부 확인 |
| Firefox 테스트 대역 | 인증·라우팅 회귀, Todo 진입, 제공처·피드 선택, Saved 표시, 저장·삭제와 조회 실패 중 Bookmarks 독립 표시 | 통과. 실제 계정·Firestore를 사용하지 않음 |
| 실제 Firebase 스크랩 | 계정별 보호·저장·복원·삭제 | 개발자가 커밋 `046f0b2`의 동작을 확인 |

개발자가 `046f0b2`의 실제 환경에서 Todo·News·Bookmarks 전환, GeekNews·Hacker News 조회, Hacker News의 피드 변경과 기사 링크 이동을 확인했다. 실제 Firebase에서 스크랩 저장·중복 방지·삭제, 새로고침과 재로그인 후 복원, 계정별 데이터 분리와 기존 Todo 동작을 확인했다. GeekNews 중계 중단 상황에서는 새 피드 요청의 오류 안내와 기존 Bookmarks의 독립 조회가 동작했다.

중계가 중단돼도 브라우저나 HTTP 캐시의 유효 기간 안에는 기존 피드가 표시될 수 있다. 오류 안내는 캐시 적중 없이 실제 중계 요청이 실패할 때 나타난다. 캐시 만료 후 실패 전환은 아래 테스트에서도 확인했다. GeekNews의 공개 재사용 조건은 추가 확인이 필요하다.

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
| 이후 실제 JCloud | [배포 검증 범위](#jcloud-배포-검증) 참조. 포커스·모바일 등 세부 UI 동작은 이 표의 테스트 대역에서 확인했다. |

실제 환경에서는 Todo 추가·수정 모달에서 저장·취소와 실패 후 입력 보존, 완료 항목의 편집 제한을 확인한다. News 안에서 저장 → Bookmarks 전환 → 삭제 → Feed 복귀 순서로 표시가 갱신되는지 확인한다. 모바일 터치와 키보드에서도 닫기와 포커스 동작을 확인한다.

## 테마와 파비콘 검증

- Firefox 테스트 대역에서 OS 라이트·다크 기본값, 사용자 선택과 새로고침 후 복원, Home·Login·Dashboard 전환 및 로그인·로그아웃 후 테마 유지를 확인했다. 다크 모드로 기존 Todo·뉴스·스크랩 흐름과 320px 화면을 확인했고, 모달과 Toast의 계산된 배경색을 확인했다. 이후 JCloud에서도 테마와 설정 유지가 브라우저 검증 범위에 포함됐다.
- 개발 서버는 `/personal-todo.svg`를 SVG MIME 타입으로 제공했고, 빌드의 HTML과 복사된 SVG가 같은 파일을 가리켰다. 새 Firefox 세션에서 SVG가 디코딩됐다. 브라우저가 과거 아이콘을 표시한 정확한 원인은 재현되지 않았으며, 새 경로를 사용해 이전 URL의 캐시와 분리했다.
- `npm run build`, `npm run lint`, `npm test`(24개), `npm run test:rules`(23개), `git diff --check`를 통과했다.

## GitHub Actions CI

[워크플로](../.github/workflows/ci.yml)는 push 및 pull request에서 실행한다. Ubuntu 24.04, Node.js 24, Eclipse Temurin Java 21을 사용한다. npm 다운로드 캐시는 `package-lock.json`을 기준으로 관리하며, 잠금 파일에 따라 `npm ci`로 설치한다. 각 검사는 앞 단계가 성공한 경우에 실행한다. 실패 시 작업 결과는 실패다. 워크플로는 저장소 읽기 권한만 요청한다.

| 검증 | 실제 결과 |
| --- | --- |
| 깨끗한 로컬 스냅샷의 `npm ci` | Node.js 24.19.0, npm 11.17.0에서 성공. 설치 시 감사 경고 19건(중간 14, 높음 5)이 출력됐다. 별도 `npm audit --omit=dev`에서는 높음 4건이 보고됐다. CI 구성 당시의 감사 결과이며 현재 잠금 파일의 감사 건수는 이번 점검에서 다시 산정하지 않았다. |
| `npm run lint`, `npm run build` | `.env.local`과 `VITE_FIREBASE_*`가 없는 상태에서 통과 |
| `npm test` | 24개 통과. 뉴스 요청에는 테스트 대역 사용 |
| `npm run test:rules` | 로컬 OpenJDK 21에서 23개 통과. `127.0.0.1:8080`의 `demo-personal-todo`만 사용 |
| GitHub Actions 원격 실행 | 소스 점검 기준 커밋 `0e8cc069b9a2c90c0c1755a8000cb8c4700e8b6d` 성공. 제출 기준 SHA의 결과는 최종 푸시 뒤 확인한다. [CI 실행 결과](https://github.com/zichana1598/personal-todo/actions/runs/49219386989) |

CI에는 저장소 Secrets 또는 Variables 설정이 필요하지 않다. Firebase 웹 설정은 클라이언트가 프로젝트에 연결하는 데 쓰는 값이며, 서비스 계정 키나 비밀번호는 별개다. 자동화에는 두 종류 모두 전달하지 않는다. 원격 검증의 설치 단계는 npm 레지스트리와 Emulator 바이너리 배포처에 접속할 수 있어야 한다.

## 최종 로컬 검증

| 환경 | 명령과 실제 결과 |
| --- | --- |
| 정적 검사와 프로덕션 빌드 | `npm run lint`, `npm run build` 통과 |
| Vitest | `npm test`로 서비스·패턴·UI 로직과 북마크 키 회귀를 포함한 6개 파일 26개 통과. 뉴스 테스트는 외부 네트워크를 대역으로 대체한다. |
| Firestore Emulator | `npm run test:rules`로 `demo-personal-todo`의 Todo·스크랩 저장 및 Rules 통합 테스트 2개 파일 23개 통과. 본인 허용, 비인증·타인 거부, 완료 규칙 우회 및 잘못된 스크랩 키 거부를 포함한다. Firebase CLI는 향후 v16에서 Java 25 미만 지원이 종료된다고 경고했다. |

## JCloud HTTP 북마크 저장

| 검증 | 결과 |
| --- | --- |
| 수정 전 JCloud HTTP | 프런트엔드 접속과 Firebase Google 로그인에 성공했다. 북마크 저장은 `Could not save the article. Try again.` 알림과 함께 실패했다. 브라우저 콘솔에서 `window.isSecureContext`는 `false`, `window.crypto.subtle`은 `undefined`였다. |
| 원인 | [문서 ID 생성](../src/features/bookmarks/store.ts)에서 `crypto.subtle.digest`에 접근하다가 Firestore 트랜잭션 전에 예외가 발생했다. NewsWorkspace에서 예외를 잡아 저장 실패 Toast를 표시했다. [MDN Crypto.subtle](https://developer.mozilla.org/en-US/docs/Web/API/Crypto/subtle) |
| 수정 후 로컬 | `npm run lint`, `npm run build`, `npm test` 26개, `npm run test:rules` 23개 통과. [신규 회귀 테스트](../tests/bookmarkKey.test.ts) 2개는 `crypto.subtle`이 없는 환경에서 추적 매개변수가 있는 URL과 비ASCII 경로의 문서 ID가 기존 Web Crypto 구현과 일치함을 확인했다. Emulator에서는 기존 Rules의 키 검증과 동시 저장 중복 방지를 확인했다. |
| 수정 후 JCloud HTTP | `dd43e0f`의 수정 적용 후 재배포와 브라우저 재검증을 완료했다는 개발자 보고를 반영했다. 저장·조회·복원·중복 방지는 보고된 검증 범위에 포함된다. 수정 전 이미 저장된 동일 문서를 대상으로 한 개별 비교 결과는 미확인이다. |

## JCloud 배포 검증

[배포 주소](http://s.jedutools.io:21134/)에서 개발자가 실제 Google 계정과 Firebase를 사용한 검증 및 서버 재부팅 점검을 완료했다고 보고했다. 아래는 보고된 범위이며 개별 로그·스크린샷과 세부 결과가 확보된 범위는 다르다. 앞의 실제 Firebase 기록, 테스트 대역, 로컬 자동화 및 GitHub Actions 실행과 구분한다.

| 범위 | 수행 동작과 기대 결과 | 근거 |
| --- | --- | --- |
| 공개 HTTP 응답 재확인 | 인증 없이 `/`, `/dashboard`, `/api/news/geeknews`에 GET 요청 | 최종 문서 점검에서 세 경로 모두 HTTP 200 확인. 앞의 두 경로는 HTML, 중계는 JSON을 응답했다. |
| 접속·인증 | 외부 브라우저 접속, Google 로그인·로그아웃, 비로그인 보호 경로 접근 제한 | 개발자 검증 범위. 초기 배포에서도 HTTP 접속·Google 로그인 성공을 확인했다. |
| Todo | 생성·조회·수정·삭제, 완료 후 수정 거부와 완료 해제, 입력 검증, 정렬·필터 | 개발자 검증 범위 |
| 뉴스·스크랩 | GeekNews·Hacker News 조회, 기사 링크 이동, 저장·조회·삭제 및 중복 방지 | 수정본 재배포 후 개발자 검증 범위 |
| 지속성과 계정 분리 | 새로고침·재로그인 후 저장 데이터 복원, 다른 계정에서 이전 계정 데이터가 표시되지 않는지 확인 | 개발자 검증 범위. 운영 Firestore 직접 요청 결과는 [운영 Firestore 접근 권한 검증](#운영-firestore-접근-권한-검증)을 참고한다. |
| 테마와 서버 | 테마 전환·설정 유지, 재부팅 후 Nginx와 뉴스 중계 자동 복구 | 개발자 검증 범위. 재부팅 직후 두 서비스 상태나 외부 중계 재호출 결과의 개별 기록은 제공되지 않았다. |

## 운영 Firestore 접근 권한 검증

2026년 12월 14일 15:39 KST에 서로 다른 Google 계정 A·B와 비인증 세션으로 검증했다. 로컬 브라우저의 임시 페이지에서 Firebase 웹 SDK로 운영 Firestore에 직접 요청했다. 계정 A의 Todo와 북마크 컬렉션에는 검증 전용 문서를 사용했다. JCloud 브라우저 검증 및 Firestore Emulator 테스트와 별개의 결과다.

| 검증 | 예상 결과 | 실제 결과 |
| --- | --- | --- |
| 소유자 A 접근 | Todo 생성·단건 읽기·필터 조회·수정·삭제, 북마크 생성·단건 읽기·필터 조회·삭제 허용 | 두 컬렉션 모두 해당 작업 성공 |
| 비인증 세션의 A 데이터 접근 | 두 컬렉션의 단건 읽기·필터 조회·생성·삭제와 Todo 수정 거부 | 해당 요청 모두 `permission-denied` |
| 다른 계정 B의 A 데이터 접근 | 두 컬렉션의 단건 읽기·필터 조회·생성·삭제와 Todo 수정 거부 | 해당 요청 모두 `permission-denied` |
| 거부 이후 데이터 유지 | 기존 테스트 문서의 필드와 타임스탬프 유지, 추가 문서 없음 | 각 세션의 요청 후 A가 다시 조회해 두 컬렉션 모두 확인 |
| 테스트 데이터 정리 | 두 컬렉션에 검증 전용 문서가 남지 않음 | 두 컬렉션 모두 정리 완료 |

브라우저 출력의 최종 판정은 **모든 항목 통과**다. 북마크 수정은 서비스에서 지원하지 않으며 이번 운영 검증에는 포함하지 않았다.
