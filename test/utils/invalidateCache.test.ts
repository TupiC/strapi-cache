import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { invalidateCache, invalidateGraphqlCache } from "../../server/src/utils/invalidateCache";
import type { CacheProvider } from "../../server/src/types/cache.types";
import type { Core } from "@strapi/strapi";
import { InMemoryCacheProvider } from "../../server/src/services/memory/provider";
import { generateGraphqlCacheKey } from "../../server/src/utils/key";

// Mock the logger
vi.mock("../../server/src/utils/log", () => ({
  loggy: {
    info: vi.fn(),
    error: vi.fn(),
    warn: vi.fn(),
  },
}));

// Import the mocked logger
import { loggy } from "../../server/src/utils/log";

describe("invalidateCache", () => {
  let mockCacheStore: Pick<CacheProvider, "clearByRegexp">;
  let mockStrapi: Pick<Core.Strapi, "config" | "contentType" | "plugin">;

  const mockPluginConfig = (values: Record<string, unknown> = {}) =>
    vi.fn((key: string) => {
      switch (key) {
        case "cacheableEntities":
          return values.cacheableEntities;
        case "cacheableRoutes":
          return values.cacheableRoutes ?? [];
        case "excludeRoutes":
          return values.excludeRoutes ?? [];
        default:
          return undefined;
      }
    });

  beforeEach(() => {
    mockCacheStore = {
      clearByRegexp: vi.fn().mockResolvedValue(undefined),
    };

    mockStrapi = {
      config: {
        get: vi.fn(),
      },
      contentType: vi.fn(),
      plugin: vi.fn().mockReturnValue({
        config: mockPluginConfig(),
      }),
    };

    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("should invalidate cache for collection type content", async () => {
    const event = {
      model: {
        uid: "api::article.article",
      },
    };

    const contentType = {
      kind: "collectionType",
      info: {
        pluralName: "articles",
      },
    };

    mockStrapi.config.get.mockReturnValue("/api");
    mockStrapi.contentType.mockReturnValue(contentType);

    await invalidateCache(event, mockCacheStore, mockStrapi);

    expect(mockStrapi.config.get).toHaveBeenCalledWith("api.rest.prefix", "/api");
    expect(mockStrapi.contentType).toHaveBeenCalledWith("api::article.article");
    expect(mockCacheStore.clearByRegexp).toHaveBeenCalledWith([
      /^.*:\/api\/articles(\/.*)?(\?.*)?$/,
    ]);
    expect(loggy.info).toHaveBeenCalledWith("Invalidated cache for /api/articles");
  });

  it("should invalidate cache for single type content", async () => {
    const event = {
      model: {
        uid: "api::homepage.homepage",
      },
    };

    const contentType = {
      kind: "singleType",
      info: {
        singularName: "homepage",
      },
    };

    mockStrapi.config.get.mockReturnValue("/api");
    mockStrapi.contentType.mockReturnValue(contentType);

    await invalidateCache(event, mockCacheStore, mockStrapi);

    expect(mockCacheStore.clearByRegexp).toHaveBeenCalledWith([
      /^.*:\/api\/homepage(\/.*)?(\?.*)?$/,
    ]);
    expect(loggy.info).toHaveBeenCalledWith("Invalidated cache for /api/homepage");
  });

  it("should use custom REST API prefix", async () => {
    const event = {
      model: {
        uid: "api::article.article",
      },
    };

    const contentType = {
      kind: "collectionType",
      info: {
        pluralName: "articles",
      },
    };

    mockStrapi.config.get.mockReturnValue("/custom-api");
    mockStrapi.contentType.mockReturnValue(contentType);

    await invalidateCache(event, mockCacheStore, mockStrapi);

    expect(mockCacheStore.clearByRegexp).toHaveBeenCalledWith([
      /^.*:\/custom-api\/articles(\/.*)?(\?.*)?$/,
    ]);
    expect(loggy.info).toHaveBeenCalledWith("Invalidated cache for /custom-api/articles");
  });

  it("should handle content type not found", async () => {
    const event = {
      model: {
        uid: "api::nonexistent.nonexistent",
      },
    };

    mockStrapi.config.get.mockReturnValue("/api");
    mockStrapi.contentType.mockReturnValue(null);

    await invalidateCache(event, mockCacheStore, mockStrapi);

    expect(mockStrapi.contentType).toHaveBeenCalledWith("api::nonexistent.nonexistent");
    expect(mockCacheStore.clearByRegexp).not.toHaveBeenCalled();
    expect(loggy.info).toHaveBeenCalledWith("Content type api::nonexistent.nonexistent not found");
  });

  it("should handle content type without kind", async () => {
    const event = {
      model: {
        uid: "api::article.article",
      },
    };

    const contentType = {
      info: {
        pluralName: "articles",
      },
      // kind is missing
    };

    mockStrapi.config.get.mockReturnValue("/api");
    mockStrapi.contentType.mockReturnValue(contentType);

    await invalidateCache(event, mockCacheStore, mockStrapi);

    expect(mockCacheStore.clearByRegexp).not.toHaveBeenCalled();
    expect(loggy.info).toHaveBeenCalledWith("Content type api::article.article not found");
  });

  it("should handle cache store errors gracefully", async () => {
    const event = {
      model: {
        uid: "api::article.article",
      },
    };

    const contentType = {
      kind: "collectionType",
      info: {
        pluralName: "articles",
      },
    };

    const error = new Error("Cache store error");
    mockStrapi.config.get.mockReturnValue("/api");
    mockStrapi.contentType.mockReturnValue(contentType);
    mockCacheStore.clearByRegexp.mockRejectedValue(error);

    await invalidateCache(event, mockCacheStore, mockStrapi);

    expect(mockCacheStore.clearByRegexp).toHaveBeenCalled();
    expect(loggy.error).toHaveBeenCalledWith("Cache invalidation error:");
    expect(loggy.error).toHaveBeenCalledWith(error);
  });

  it("should throw error for malformed event without model", async () => {
    const event = {
      // model is missing
    };

    mockStrapi.config.get.mockReturnValue("/api");

    await expect(invalidateCache(event, mockCacheStore, mockStrapi)).rejects.toThrow();

    expect(mockCacheStore.clearByRegexp).not.toHaveBeenCalled();
    expect(loggy.info).not.toHaveBeenCalled();
  });

  it("should skip invalidation when entity is not in cacheableEntities list", async () => {
    const event = {
      model: {
        uid: "api::article.article",
        tableName: "articles",
      },
    };

    const contentType = {
      kind: "collectionType",
      info: {
        pluralName: "articles",
      },
    };

    mockStrapi.config.get.mockReturnValue("/api");
    mockStrapi.contentType.mockReturnValue(contentType);
    mockStrapi.plugin.mockReturnValue({
      config: mockPluginConfig({ cacheableEntities: ["users", "products"] }), // articles not in list
    });

    await invalidateCache(event, mockCacheStore, mockStrapi);

    expect(mockCacheStore.clearByRegexp).not.toHaveBeenCalled();
    expect(loggy.info).toHaveBeenCalledWith("Not invalidated. /api/articles is not cacheable.");
  });

  it("should invalidate cache when entity is in cacheableEntities list", async () => {
    const event = {
      model: {
        uid: "api::article.article",
        tableName: "articles",
      },
    };

    const contentType = {
      kind: "collectionType",
      info: {
        pluralName: "articles",
      },
    };

    mockStrapi.config.get.mockReturnValue("/api");
    mockStrapi.contentType.mockReturnValue(contentType);
    mockStrapi.plugin.mockReturnValue({
      config: mockPluginConfig({ cacheableEntities: ["articles", "users"] }), // articles is in list
    });

    await invalidateCache(event, mockCacheStore, mockStrapi);
    expect(mockCacheStore.clearByRegexp).toHaveBeenCalledWith([
      /^.*:\/api\/articles(\/.*)?(\?.*)?$/,
    ]);
    expect(loggy.info).toHaveBeenCalledWith("Invalidated cache for /api/articles");
  });

  it("should invalidate all entities when cacheableEntities is not configured (defaults to all cacheable)", async () => {
    const event = {
      model: {
        uid: "api::article.article",
        tableName: "articles",
      },
    };

    const contentType = {
      kind: "collectionType",
      info: {
        pluralName: "articles",
      },
    };

    mockStrapi.config.get.mockReturnValue("/api");
    mockStrapi.contentType.mockReturnValue(contentType);
    mockStrapi.plugin.mockReturnValue({
      config: mockPluginConfig({ cacheableEntities: null }), // null/falsy means cacheableRoutes decides
    });

    await invalidateCache(event, mockCacheStore, mockStrapi);

    expect(mockCacheStore.clearByRegexp).toHaveBeenCalledWith([
      /^.*:\/api\/articles(\/.*)?(\?.*)?$/,
    ]);
    expect(loggy.info).toHaveBeenCalledWith("Invalidated cache for /api/articles");
  });

  it("should skip invalidation when route is not in cacheableRoutes", async () => {
    const event = {
      model: {
        uid: "api::accommodation.accommodation",
        tableName: "accommodations",
      },
    };

    const contentType = {
      kind: "collectionType",
      info: {
        singularName: "accommodation",
        pluralName: "accommodations",
      },
    };

    mockStrapi.config.get.mockReturnValue("/api");
    mockStrapi.contentType.mockReturnValue(contentType);
    mockStrapi.plugin.mockReturnValue({
      config: mockPluginConfig({
        cacheableRoutes: ["/api/transversal-info", "/api/translations", "/api/footer"],
      }),
    });

    await invalidateCache(event, mockCacheStore, mockStrapi);

    expect(mockCacheStore.clearByRegexp).not.toHaveBeenCalled();
    expect(loggy.info).toHaveBeenCalledWith(
      "Not invalidated. /api/accommodations is not cacheable.",
    );
  });

  it("should invalidate single type cache when route is in cacheableRoutes", async () => {
    const event = {
      model: {
        uid: "api::transversal-info.transversal-info",
        tableName: "transversal_infos",
      },
    };

    const contentType = {
      kind: "singleType",
      info: {
        singularName: "transversal-info",
        pluralName: "transversal-infos",
      },
    };

    mockStrapi.config.get.mockReturnValue("/api");
    mockStrapi.contentType.mockReturnValue(contentType);
    mockStrapi.plugin.mockReturnValue({
      config: mockPluginConfig({
        cacheableRoutes: ["/api/transversal-info", "/api/translations", "/api/footer"],
      }),
    });

    await invalidateCache(event, mockCacheStore, mockStrapi);

    expect(mockCacheStore.clearByRegexp).toHaveBeenCalledWith([
      /^.*:\/api\/transversal-info(\/.*)?(\?.*)?$/,
    ]);
    expect(loggy.info).toHaveBeenCalledWith("Invalidated cache for /api/transversal-info");
  });

  it("should let excludeRoutes take precedence over cacheableEntities", async () => {
    const event = {
      model: {
        uid: "api::article.article",
        tableName: "articles",
      },
    };

    const contentType = {
      kind: "collectionType",
      info: {
        singularName: "article",
        pluralName: "articles",
      },
    };

    mockStrapi.config.get.mockReturnValue("/api");
    mockStrapi.contentType.mockReturnValue(contentType);
    mockStrapi.plugin.mockReturnValue({
      config: mockPluginConfig({
        cacheableEntities: ["articles"],
        excludeRoutes: ["/api/articles/private", "/api/articles"],
      }),
    });

    await invalidateCache(event, mockCacheStore, mockStrapi);

    expect(mockCacheStore.clearByRegexp).not.toHaveBeenCalled();
    expect(loggy.info).toHaveBeenCalledWith("Not invalidated. /api/articles is not cacheable.");
  });
});

describe("invalidateGraphqlCache", () => {
  let mockCacheStore: Pick<CacheProvider, "clearByRegexp">;
  let mockStrapi: Pick<Core.Strapi, "contentType" | "plugin">;

  beforeEach(() => {
    mockCacheStore = {
      clearByRegexp: vi.fn().mockResolvedValue(undefined),
    };

    mockStrapi = {
      contentType: vi.fn(),
      plugin: vi.fn((name: string) => ({
        config: vi.fn(() => (name === "graphql" ? "/graphql" : undefined)),
      })),
    };

    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("purges mapped custom resolvers on dependency changes while preserving unrelated queries", async () => {
    const config: Record<string, unknown> = {
      max: 100,
      ttl: 3_600_000,
      size: 1024,
      allowStale: false,
      graphqlDependencies: {
        eventByUUID: ["api::event.event", "api::event-start-date.event-start-date"],
      },
    };
    const strapi = {
      contentType: vi.fn((uid: string) => ({
        info:
          uid === "api::event.event"
            ? { singularName: "event", pluralName: "events" }
            : uid === "api::event-start-date.event-start-date"
              ? { singularName: "event-start-date", pluralName: "event-start-dates" }
              : { singularName: "article", pluralName: "articles" },
      })),
      plugin: vi.fn((name: string) => ({
        config: vi.fn((key: string, fallback?: unknown) =>
          name === "graphql" ? "/graphql" : (config[key] ?? fallback),
        ),
      })),
    } as unknown as Core.Strapi;
    const cacheStore = new InMemoryCacheProvider(strapi);
    cacheStore.init();
    const cachedResponse = { data: { blockingText: "Lieber Ehrengast," } };
    const graphqlKeys = (["GET", "POST"] as const).map((method) =>
      generateGraphqlCacheKey(
        JSON.stringify({ query: '{ eventByUUID(uuid: "test-uuid") { blockingText } }' }),
        method,
        ["eventByUUID"],
        strapi,
      ),
    );
    const unrelatedKey = generateGraphqlCacheKey(
      "{ guestRegistration { title } }",
      "POST",
      ["guestRegistration"],
      strapi,
    );
    const restKey = "GET:/api/events/test-uuid";
    await cacheStore.set(unrelatedKey, cachedResponse);
    await cacheStore.set(restKey, cachedResponse);

    for (const uid of [
      "api::event.event",
      "api::event-start-date.event-start-date",
      "api::article.article",
    ]) {
      for (const key of graphqlKeys) {
        await cacheStore.set(key, cachedResponse);
        expect(await cacheStore.get(key)).toEqual(cachedResponse);
      }

      await invalidateGraphqlCache({ model: { uid } }, cacheStore, strapi);

      for (const key of graphqlKeys) {
        if (uid === "api::article.article") {
          expect(await cacheStore.get(key)).toEqual(cachedResponse);
        } else {
          expect(await cacheStore.get(key)).toBeUndefined();
        }
      }
      expect(await cacheStore.get(unrelatedKey)).toEqual(cachedResponse);
      expect(await cacheStore.get(restKey)).toEqual(cachedResponse);
    }
  });

  it("should invalidate GraphQL cache for specific collection only", async () => {
    const event = { model: { uid: "api::article.article" } };
    mockStrapi.contentType.mockReturnValue({
      info: { singularName: "article", pluralName: "articles" },
    });

    await invalidateGraphqlCache(event, mockCacheStore, mockStrapi);

    expect(mockCacheStore.clearByRegexp).toHaveBeenCalledWith([
      /^(GET|POST):\/graphql:[^:]*\b(article|articles)\b[^:]*:/,
    ]);
    expect(loggy.info).toHaveBeenCalledWith(
      "Invalidated GraphQL cache for api::article.article (article, articles)",
    );
  });

  it("should purge all GraphQL cache when content type not found", async () => {
    const event = { model: { uid: "api::unknown.unknown" } };
    mockStrapi.contentType.mockReturnValue(null);

    await invalidateGraphqlCache(event, mockCacheStore, mockStrapi);

    expect(mockCacheStore.clearByRegexp).toHaveBeenCalledWith([/^(GET|POST):\/graphql.*/]);
    expect(loggy.info).toHaveBeenCalledWith(
      "Content type api::unknown.unknown not found, purging all GraphQL cache",
    );
  });

  it("should handle cache store errors gracefully", async () => {
    const event = { model: { uid: "api::article.article" } };
    mockStrapi.contentType.mockReturnValue({
      info: { singularName: "article", pluralName: "articles" },
    });
    const error = new Error("GraphQL cache store error");
    mockCacheStore.clearByRegexp.mockRejectedValue(error);

    await invalidateGraphqlCache(event, mockCacheStore, mockStrapi);

    expect(mockCacheStore.clearByRegexp).toHaveBeenCalled();
    expect(loggy.error).toHaveBeenCalledWith("GraphQL cache invalidation error:");
    expect(loggy.error).toHaveBeenCalledWith(error);
  });

  it("should create regex that matches GraphQL cache keys with root fields", () => {
    const regex = /^(GET|POST):\/graphql:[^:]*\b(article|articles)\b[^:]*:/;

    expect(regex.test("POST:/graphql:article,category:abc123")).toBe(true);
    expect(regex.test("POST:/graphql:articles:xyz")).toBe(true);
    expect(regex.test("GET:/graphql:article:hash")).toBe(true);
    expect(regex.test("POST:/graphql:category,author:hash")).toBe(false);
    expect(regex.test("POST:/api/articles")).toBe(false);
  });

  it("should purge GraphQL keys by Strapi query names, including connection fields", async () => {
    const event = { model: { uid: "api::city.city" } };
    const contentType = {
      info: { singularName: "city", pluralName: "cities" },
    };
    const naming = {
      getFindOneQueryName: vi.fn(() => "city"),
      getFindQueryName: vi.fn(() => "cities"),
      getFindConnectionQueryName: vi.fn(() => "cities_connection"),
    };
    mockStrapi.contentType.mockReturnValue(contentType);
    mockStrapi.plugin.mockImplementation((name: string) => ({
      config: vi.fn(() => (name === "graphql" ? "/graphql" : undefined)),
      service: vi.fn((serviceName: string) => (serviceName === "utils" ? { naming } : undefined)),
    }));

    await invalidateGraphqlCache(event, mockCacheStore, mockStrapi);

    expect(naming.getFindConnectionQueryName).toHaveBeenCalledWith(contentType);
    expect(mockCacheStore.clearByRegexp).toHaveBeenCalledWith([
      /^(GET|POST):\/graphql:[^:]*\b(city|cities|cities_connection)\b[^:]*:/,
    ]);
    const regex = mockCacheStore.clearByRegexp.mock.calls[0][0][0] as RegExp;
    expect(regex.test("POST:/graphql:cities_connection:abc123")).toBe(true);
    expect(regex.test("POST:/graphql:cities:abc123")).toBe(true);
    expect(regex.test("POST:/graphql:category:abc123")).toBe(false);
  });

  it("should purge camelCase GraphQL names for kebab-case content types", async () => {
    const event = { model: { uid: "api::global-config.global-config" } };
    const contentType = {
      info: { singularName: "global-config", pluralName: "global-configs" },
    };
    mockStrapi.contentType.mockReturnValue(contentType);
    mockStrapi.plugin.mockImplementation((name: string) => ({
      config: vi.fn(() => (name === "graphql" ? "/graphql" : undefined)),
      service: vi.fn(() => ({
        naming: {
          getFindOneQueryName: () => "globalConfig",
          getFindQueryName: () => "globalConfig",
          getFindConnectionQueryName: () => "globalConfig",
        },
      })),
    }));

    await invalidateGraphqlCache(event, mockCacheStore, mockStrapi);

    const regex = mockCacheStore.clearByRegexp.mock.calls[0][0][0] as RegExp;
    expect(regex.test("POST:/graphql:globalConfig:abc123")).toBe(true);
    expect(regex.test("POST:/graphql:global-config:abc123")).toBe(true);
    expect(regex.test("POST:/graphql:cities_connection:abc123")).toBe(false);
  });
});
