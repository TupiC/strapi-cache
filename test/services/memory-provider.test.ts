import { describe, it, expect, vi } from "vitest";
import { InMemoryCacheProvider } from "../../server/src/services/memory/provider";

vi.mock("../../server/src/utils/log", () => ({
  loggy: { info: vi.fn(), error: vi.fn(), warn: vi.fn() },
}));

const createProvider = (config: Record<string, unknown>) => {
  const values = { max: 1000, ttl: 60_000, size: 1024 * 1024 * 10, allowStale: false, ...config };
  const strapi = { plugin: () => ({ config: (key: string) => values[key] }) };
  const provider = new InMemoryCacheProvider(strapi as any);
  provider.init();
  return provider;
};

const entry = (bytes: number) => ({ body: "x".repeat(bytes), bodyType: "string", headers: {} });

describe("InMemoryCacheProvider size", () => {
  it("evicts the least recently used entries once the cached bodies exceed size", async () => {
    const provider = createProvider({ size: 250 });

    await provider.set("a", entry(100));
    await provider.set("b", entry(100));
    await provider.set("c", entry(100));

    expect(await provider.get("a")).toBeUndefined();
    expect(await provider.get("b")).toBeDefined();
    expect(await provider.get("c")).toBeDefined();
  });

  it("does not store an entry larger than size", async () => {
    const provider = createProvider({ size: 50 });

    await provider.set("big", entry(100));

    expect(await provider.get("big")).toBeUndefined();
  });
});
