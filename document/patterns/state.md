# State · 뉴스 피드 요청

[커밋 `046f0b2`의 이전 뉴스 화면](https://github.com/zichana1598/personal-todo/blob/046f0b2/src/features/news/NewsPanel.tsx)은 React의 목록 상태와 재시도 카운터를 함께 관리했다. 요청 가능 여부는 버튼 렌더링에 암묵적으로 맡겼고 전환·재시도를 검증하려면 컴포넌트가 필요했다. 같은 방식에 조건을 추가할 수도 있지만, 요청을 시작할 수 있는 상태와 결과를 받을 수 있는 상태가 여러 곳에 분산된다.

```mermaid
stateDiagram-v2
  [*] --> Idle
  Idle --> Loading: start
  Loading --> Complete: 전체 성공
  Loading --> Partial: 일부 성공
  Loading --> Failed: 실패
  Partial --> Loading: retry
  Failed --> Loading: retry
  Idle --> Stopped: stop
  Loading --> Stopped: stop
  Complete --> Stopped: stop
  Partial --> Stopped: stop
  Failed --> Stopped: stop
```

[`FeedSession`](../../src/features/news/feedSession.ts)은 현재 State 객체의 행동에 `this.#state.start?.()`와 `this.#state.retry?.()`로 위임한다. 초기 객체는 최초 호출만 제공한다. 요청 중인 객체는 새 호출을 받지 않고 자신의 응답만 적용할 수 있다. 부분 성공·실패는 재시도 행동을 제공하고, 전체 성공과 종료는 새 요청을 받지 않는다.

[FeedArticles](../../src/features/news/NewsPanel.tsx)는 선택한 제공처와 피드로 세션을 생성해 결과를 렌더링한다. 피드를 떠날 때 `stop`으로 이전 요청의 응답 적용을 막는다. 네트워크 요청 취소까지 전파하지 않으므로 Decorator에 공유된 요청은 다른 소비자에게 계속 유효하다. State는 요청 가능 여부를 다루고 Decorator는 실제 재조회나 캐시 적중을 다룬다.

## 핵심 코드

```ts
  start() {
    return this.#state.start?.();
  }

  retry() {
    return this.#state.retry?.();
  }
```

## 검증과 한계

[Vitest](../../tests/feedSession.test.ts)로 요청 중 중복 차단, 실패·부분 성공 후 재시도, 완전한 성공·종료 후 호출 차단, 이전 요청 무시, 캐시 만료 후 장애를 확인했다. Firefox에서 뉴스 화면 전환과 오류 시 저장 목록의 독립성을 테스트 대역으로 확인했다. 객체 전환 코드가 추가되는 대신 새 상태 행동을 React 렌더링 없이 검증할 수 있다.
