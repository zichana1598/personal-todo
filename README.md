# Personal Todo

전북대학교 초급프로젝트 Term Project의 개인 웹 애플리케이션이다. 할 일 관리, 카테고리별 뉴스 조회, 관심 기사 스크랩을 제공하는 서비스다.

## 기술 스택

- 프런트엔드 · React, TypeScript, Vite, React Router
- 버전 관리 · Git, GitHub
- 인증 · Firebase Authentication
- 저장 및 접근 제어 · Cloud Firestore, Firebase Security Rules
- 자동화 검사 · GitHub Actions
- 배포 · JCloud, Nginx, Node.js GeekNews 중계

## 설치 및 실행

Node.js 24와 npm을 사용한다. 저장소 루트의 `.env.local`에 Firebase 웹 앱 설정을 지정한 뒤 실행한다.

```dotenv
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
```

```bash
npm ci
npm run dev
```

브라우저에서 개발 서버가 출력한 주소를 연다. Google 팝업 로그인에는 Firebase Authentication의 Google 제공자와 접속 도메인 설정이 필요하다. Todo와 스크랩 사용에는 같은 프로젝트의 Cloud Firestore 기본 데이터베이스와 [Security Rules](firestore.rules) 적용이 필요하다.

GeekNews를 조회하려면 별도 터미널에서 `npm run news:server`를 실행한다. 기본 주소는 `127.0.0.1:8787`이다. Vite 개발 서버와 preview는 `/api/news/geeknews`만 해당 주소로 프록시한다.

## JCloud 접속

[Personal Todo 열기](http://s.jedutools.io:21134/) → **Log in** → **Continue with Google** 순으로 접속한다. Dashboard의 Todo에서 할 일을 관리하고 News에서 제공처별 피드와 Bookmarks를 확인할 수 있다. 사용자별 데이터는 로그인한 Google 계정에 연결된다. 배포 구성과 재배포 절차는 [JCloud 배포](document/architecture.md#jcloud-배포)에 정리했다.

## 빌드 및 테스트

| 명령 | 용도 |
| --- | --- |
| `npm run lint` | ESLint 검사 |
| `npm run build` | TypeScript 검사 및 프로덕션 빌드 |
| `npm test` | 서비스·패턴·UI 로직의 Vitest 테스트 |
| `npm run test:rules` | 로컬 Firestore Emulator 테스트 (Java 21 이상) |
| `npm run preview` | 빌드 결과의 로컬 미리보기 |

로컬에서 CI와 같은 순서로 확인하려면 `npm ci` 후 lint, build, test, test:rules를 차례로 실행한다. 빌드와 자동화 검사에는 Firebase 웹 설정값이 필요하지 않다. 로그인과 실제 저장 기능을 사용하려면 위의 Firebase 설정이 필요하다.

[CI 구성과 검증 방법](document/verification.md#github-actions-ci) · [개발 문서](document/README.md)
