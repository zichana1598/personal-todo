# Personal Todo

전북대학교 초급프로젝트 Term Project의 개인 웹 애플리케이션이다. 할 일 관리, 카테고리별 뉴스 조회, 관심 기사 스크랩을 제공하는 서비스로 개발 중이다.

## 기술 스택

- 프런트엔드 · React, TypeScript, Vite
- 버전 관리 · Git, GitHub
- 연동 및 배포 계획 · Firebase Authentication, Firebase 데이터베이스 및 Security Rules, GitHub Actions, JCloud

## 설치 및 실행

Node.js 24와 npm을 사용한다.

```bash
npm ci
npm run dev
```

브라우저에서 개발 서버가 출력한 주소를 연다. 현재 프런트엔드 실행에는 Firebase 설정이 필요하지 않다.

| 명령 | 용도 |
| --- | --- |
| `npm run lint` | ESLint 검사 |
| `npm run build` | TypeScript 검사 및 프로덕션 빌드 |
| `npm run preview` | 빌드 결과의 로컬 미리보기 |

[개발 문서](document/README.md)에서 서비스 범위, 설계 및 검증 기준을 확인할 수 있다.
