# Command · Todo 변경 요청

등록·수정·완료 상태 변경·삭제에는 공유할 실행 정책과 서로 다른 인자·실패 문구가 필요하다. 첫 구현부터 각 요청을 독립 실행 객체로 만들었다. UI의 개별 async 핸들러가 저장소를 직접 호출하는 대안보다 동시에 들어온 쓰기와 실패 처리를 한곳에서 통제한다.

```mermaid
flowchart LR
  F[TodoService] --> C[등록·수정·완료·삭제 명령 객체]
  F --> I[TodoCommandExecutor]
  I -->|run 실행| C
  C --> R[TodoStore 수신자]
  I -->|성공·실패·중복| F
```

[`commands.ts`](../../src/features/todo/commands.ts)의 `TodoCommand`는 캡처한 입력으로 `run(store)`를 수행하고 작업별 실패 안내를 제공한다. Facade가 구체 명령을 생성하고 실행기는 단일 요청 잠금, 실행, 오류 매핑, 잠금 해제를 맡는다. UI의 비활성화는 사용성 보조이며 실행 잠금은 UI 외 호출에도 적용된다.

## 핵심 코드

```ts
export const editTodo = (id: string, content: TodoContent): TodoCommand => ({
  run: (store) => store.edit(id, content),
  failure: "Could not save the changes. Refresh the list or try again.",
});
```

## 검증과 한계

[단위 테스트](../../tests/todo.test.ts)에서 각 명령의 수신자 인자, 진행 중 두 번째 쓰기 차단, 실패 결과 및 재시도를 확인했다. 명령 객체 수만큼 코드가 늘고 같은 패널에서 다른 Todo의 쓰기도 직렬화한다. 별도 큐나 실행 취소 기능은 필요 범위에 포함하지 않았다.
