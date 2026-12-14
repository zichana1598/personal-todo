import { cacheNewsProvider } from "./cache";
import { geekNewsProvider, hackerNewsProvider } from "./providers";

export const newsProviders = [hackerNewsProvider(), geekNewsProvider()]
  .map((provider) => cacheNewsProvider(provider));

export function providerName(id: string) {
  return newsProviders.find((provider) => provider.id === id)?.name ?? id;
}
