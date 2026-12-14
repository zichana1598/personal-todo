# Adapter · 뉴스 제공처

GeekNews 최신 글은 Atom/RSS이며 Hacker News는 피드 ID 목록 및 항목 JSON을 제공한다. 처음부터 Adapter를 적용했다. 화면 안에서 제공처별 형식을 분기하면 목록과 스크랩이 외부 응답 구조에 의존한다. Adapter는 이 차이를 공통 계약 뒤에서 처리한다.

```mermaid
flowchart LR
  UI[NewsPanel] --> P[NewsProvider 계약]
  P --> G[GeekNews Adapter]
  P --> H[Hacker News Adapter]
  G --> R[Node 중계와 Atom/RSS 파서]
  H --> J[Hacker News JSON API]
  G --> A[공통 Article]
  H --> A
  A --> B[BookmarkStore]
```

[모델](../../src/features/news/model.ts)의 `NewsProvider.load(feedId)`는 각자의 피드와 `FeedResult`를 제공한다. [제공처 구현](../../src/features/news/providers.ts)의 `geekNewsProvider`는 중계 응답에서 GeekNews 토픽 ID와 링크만 수용한다. `hackerNewsProvider`는 목록 최대 18개를 4개씩 조회해 정렬 순서를 유지하고 정상 기사만 돌려준다. [중계 파서](../../server/geeknews.mjs)는 XML 엔트리를 제목·ID·링크·발행 시각으로 줄인다. 변환의 핵심은 두 경로가 공유하는 `makeArticle` 호출이다. [등록부](../../src/features/news/catalog.ts)에 제공처를 추가해 확장한다.

## 핵심 코드

```ts
function makeArticle(providerId: string, externalId: unknown, title: unknown, link: unknown, time: number): Article | undefined {
  const url = articleUrl(link);
  if (!url || typeof title !== "string" || !title.trim()
    || typeof externalId !== "string" || !externalId.trim() || externalId.length > 256) return;
  return {
    providerId, externalId, title: Array.from(title.trim()).slice(0, 300).join(""), url,
    ...(Number.isSafeInteger(time) && time > 0 && time < Date.UTC(10000, 0, 1) && { publishedAt: time }),
  };
}
```

## 검증과 한계

[자동화 테스트](../../tests/news.test.ts)에서 Atom/RSS, JSON 응답, 실제 피드 선택 명령, 잘못된 응답과 URL, 동시 요청 한도 및 부분 실패를 검증했다. 라이브 조회에서도 두 소스의 공통 모델 변환을 확인했다. Adapter마다 파싱과 오류 정책을 관리해야 하며 GeekNews는 중계 가용성에 영향을 받는다. [검증 기록](../verification.md#뉴스와-스크랩-검증)
