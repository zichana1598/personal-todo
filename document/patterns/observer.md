# Observer · 스크랩 목록 갱신

[커밋 `046f0b2`의 NewsWorkspace](https://github.com/zichana1598/personal-todo/blob/046f0b2/src/features/bookmarks/NewsWorkspace.tsx)는 Firestore 구독과 목록 상태를 소유하고 조회 상태 안내, 기사 저장 버튼 및 북마크 목록까지 직접 렌더링했다. 부모가 같은 데이터를 여러 자식에 props로 넘기는 방식도 가능하지만, 조회 연결과 각 뷰의 구독 수명을 UI 조합 코드에 계속 남기게 된다.

```mermaid
flowchart LR
  DB[UID별 Firestore 저장소] --> S[BookmarkFeed Subject]
  S --> A[BookmarkStatus Observer]
  S -->|"Feed 선택 시"| N[NewsWithBookmarks Observer]
  S -->|"Bookmarks 선택 시"| B[BookmarkList Observer]
  N --> W[스크랩 쓰기]
  B --> W
  W --> DB
```

[`createBookmarkFeed`](../../src/features/bookmarks/bookmarkFeed.ts)는 스냅샷과 등록된 Observer 목록을 관리한다. `publish`가 스냅샷을 갱신한 뒤 구독자에게 통지하고, 각 Observer는 `getSnapshot`으로 필요한 정보를 읽는다. 첫 구독부터 마지막 해제까지 Firestore 연결 하나를 공유한다. 실패 후 재시도 시 이전 연결의 응답을 무시한다.

[NewsWorkspace](../../src/features/bookmarks/NewsWorkspace.tsx)는 현재 UID 전용 Subject를 생성한다. BookmarkStatus와 News 내부에서 선택한 Feed 또는 Bookmarks 화면이 동시에 독립 구독한다. Feed에서는 구독 결과로 북마크 아이콘의 저장 상태를 표시한다. React의 `useSyncExternalStore`는 구독을 화면 렌더링에 연결한다. 발행·해제·한 연결 공유는 프로젝트 코드에서 구현한다. 쓰기 처리와 Security Rules는 기존 구조를 사용한다.

## 핵심 코드

```ts
  function publish(next: BookmarkSnapshot) {
    snapshot = next;
    for (const notify of [...observers]) notify();
  }
```

## 검증과 한계

[Vitest](../../tests/bookmarkFeed.test.ts)로 독립 구독자의 저장·삭제 통지, 하나의 연결 공유, 해제 이후 이전 응답 차단, 실패 후 재연결, 다른 UID Subject에 통지가 섞이지 않음을 확인했다. Firefox 테스트 대역에서 저장 표시와 목록 삭제도 확인했다. 별도 Subject의 연결 수명을 관리하는 비용이 생기지만 어느 뷰도 다른 뷰나 Firebase 이벤트를 직접 다루지 않는다.
