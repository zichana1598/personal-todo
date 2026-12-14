# Strategy · Todo 정렬

Todo 목록은 생성일·마감일·우선순위마다 동률과 누락 값 처리 방식이 다르다. 첫 구현부터 Strategy를 적용했다. 하나의 비교 함수에서 선택 기준별 조건문을 두는 대안보다 각 정책의 순서와 우선순위를 고립해 검증하기 쉽다.

```mermaid
flowchart LR
  UI[Dashboard의 정렬 선택] --> V[visibleTodos]
  V --> F[완료 여부 필터]
  V --> M[정렬 정책 레지스트리]
  M --> C[생성일 최신순]
  M --> D[마감일 빠른 순]
  M --> P[우선순위 높은 순]
```

[`sorting.ts`](../../src/features/todo/sorting.ts)의 `SortStrategy`는 두 Todo를 비교한다. `visibleTodos`는 필터 결과에 `.sort(strategies[order])`로 교체 가능한 정책을 선택한다. [Dashboard의 TodoPanel](../../src/features/todo/TodoPanel.tsx)이 사용자의 선택을 전달한다. 마감일 누락은 마지막이며 동률에는 생성일과 ID를 적용한다.

## 핵심 코드

```ts
export function visibleTodos(todos: Todo[], order: SortOrder, filter: TodoFilter) {
  return todos.filter((todo) => filter === "all" || todo.completed === (filter === "completed"))
    .sort(strategies[order]);
}
```

## 검증과 한계

[단위 테스트](../../tests/todo.test.ts)에서 3종 정책의 순서, 마감일 누락, 동률, 입력 배열 보존과 필터 조합을 검증했다. 정책별 비교 함수와 선택 매핑을 관리하는 대신 상태별 필터와 정렬의 변경 범위가 분리된다. 정렬과 필터는 현재 구독한 전체 사용자 목록에 적용되므로 대량 목록의 서버 페이지네이션은 포함하지 않는다.
