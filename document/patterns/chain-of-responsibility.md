# Chain of Responsibility · Todo 입력과 수정 규칙

등록과 수정은 제목·상세·우선순위·마감일 규칙을 공유한다. 수정에는 완료 상태 규칙을 먼저 적용해야 한다. 첫 구현부터 독립 처리기를 연결했다. 검증 함수 하나에 조건을 나열하는 대안보다 흐름별 첫 규칙을 고르고 공유 처리기를 재사용하기 쉽다.

```mermaid
flowchart LR
  A[등록 요청] --> T[제목 처리기]
  B[수정 요청] --> E[완료 항목 제한] --> T
  T --> D[상세 내용 처리기] --> P[우선순위 처리기] --> U[날짜 처리기]
  U --> S[유효한 입력 전달]
  E -. 오류 시 중단 .-> X[명령 실행 전 실패 반환]
  T -. 오류 시 중단 .-> X
  D -. 오류 시 중단 .-> X
  P -. 오류 시 중단 .-> X
  U -. 오류 시 중단 .-> X
```

[`validation.ts`](../../src/features/todo/validation.ts)의 `ValidationHandler.handle`은 `this.#rule(request) ?? this.#next?.handle(request)`로 자신이 처리할 오류를 반환하거나 다음 처리기에 위임한다. Facade는 등록용 제목 체인 또는 수정용 완료 상태 체인의 최종 결과를 확인한 뒤에만 명령을 실행한다.

## 핵심 코드

```ts
  handle(request: EditRequest): string | undefined {
    return this.#rule(request) ?? this.#next?.handle(request);
  }
```

## 검증과 한계

[단위 테스트](../../tests/todo.test.ts)에서 공백 제목, 길이 초과, 잘못된 우선순위·달력 날짜를 거부하고, 완료 상태와 제목 위반이 동시에 존재할 때 첫 처리기 오류가 반환되며 저장을 호출하지 않음을 확인했다. 재개 후 수정도 확인했다. 처리기 연결과 순서는 관리 대상이며 최신 완료 여부·권한의 최종 강제는 저장 거래와 Rules가 맡는다.
