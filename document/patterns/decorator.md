# Decorator · 뉴스 캐시

뉴스 피드를 다시 열면 네트워크 요청이 반복된다. 처음부터 Decorator를 사용해 조회 정책을 개별 Adapter에서 분리했다. 각 Adapter가 캐시를 직접 내장하는 대안은 비슷한 만료·실패 처리의 중복을 만들 수 있다.

```mermaid
flowchart LR
  UI[NewsPanel] --> D[캐시 Decorator]
  D -->|적중| C[피드별 결과]
  D -->|미적중| S[NewsProvider 구현]
  S -->|정상 결과| D
  D --> UI
```

[`cacheNewsProvider`](../../src/features/news/cache.ts)는 동일 `NewsProvider` 계약과 제공처 정보를 노출한다. `load(feedId)`에서 캐시를 검사하고 부재 또는 만료 시 `provider.load(feedId)`를 호출한다. 제공처마다 서로 다른 래퍼 인스턴스를 생성하고 피드마다 2분 TTL을 적용한다. 동시 동일 요청은 진행 중 Promise를 공유하며 실패·부분 결과는 캐시하지 않는다. [등록부](../../src/features/news/catalog.ts)가 두 제공처 모두를 감싸므로 실제 UI가 이 경로를 사용한다.

## 핵심 코드

```ts
    load(feedId) {
      const cached = results.get(feedId);
      if (cached && cached.expires > now()) return Promise.resolve(cached.feed);
      const existing = pending.get(feedId);
      if (existing) return existing;

      const request = provider.load(feedId).then((feed) => {
        if (!feed.partial) results.set(feedId, { feed, expires: now() + ttl });
        return feed;
      }).finally(() => pending.delete(feedId));
      pending.set(feedId, request);
      return request;
    },
```

## 검증과 한계

[자동화 테스트](../../tests/news.test.ts)에서 제공처·피드 분리, 동시 요청 병합, 적중·만료, 실패와 부분 결과 후 재시도를 확인했다. 공급자 수정 없이 호출량을 줄이는 대신 래퍼에 만료 정책과 메모리 상태가 추가된다. 브라우저 메모리 캐시는 세션 간 공유되지 않으며 GeekNews 서버 캐시는 upstream 전체 호출량을 별도로 줄인다.
