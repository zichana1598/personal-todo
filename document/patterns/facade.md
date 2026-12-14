# Facade · Todo 서비스 진입점

Todo 화면에서 입력 정규화, 완료 규칙 확인, 명령 생성·실행과 저장 오류를 직접 조합하면 이벤트마다 중복될 수 있다. 첫 구현부터 `TodoService`를 단일 진입점으로 두었다. 화면에 Firebase CRUD와 입력 검사를 직접 배치하는 개념적 대안보다 화면과 쓰기 규칙의 경계를 유지하기 쉽다.

```mermaid
flowchart LR
  UI[TodoPanel] --> F[TodoService]
  F --> V[검증 체인]
  F --> C[변경 명령과 실행기]
  C --> S[TodoStore]
  F -->|목록 구독| S
  S --> DB[Firestore]
```

[`service.ts`](../../src/features/todo/service.ts)의 `save(input, current)`는 `validateTodo`의 결과를 해석하고 생성·수정 명령을 선택한 뒤 실행기에 맡긴다. TodoDialog의 폼은 TodoPanel을 거쳐 같은 Facade에 제출한다. UI는 입력 검증 오류는 폼에, 저장 오류는 Toast에 표시하고 Firestore 문서 형식을 다루지 않는다. 조회는 같은 진입점에서 저장소의 구독을 전달한다.

## 핵심 코드

```ts
  async save(input: TodoInput, current?: Todo) {
    const validation = validateTodo(input, current);
    if ("error" in validation) return { status: "invalid" as const, message: validation.error };
    const command = current ? editTodo(current.id, validation.content) : createTodo(validation.content);
    return this.#executor.execute(command, this.#store);
  }
```

## 검증과 한계

[단위 테스트](../../tests/todo.test.ts)에서 정규화된 데이터로 명령이 실행되고 잘못된 입력과 완료 항목 수정은 저장소를 호출하지 않으며 쓰기 오류를 반환하는 것을 확인했다. Facade에는 작업 조합을 두고 접근 권한은 Firestore Rules가 담당한다. 서비스 객체가 추가되지만 Firestore SDK에 의존하지 않고 검증할 수 있다.
