---
description: Every strapi-cache configuration option for Strapi v5 with defaults and examples.
---

# Configuration

All options go under `config` in `config/plugins.ts` (or `.js`). Omitted options keep their defaults.

```ts
// config/plugins.ts
export default ({ env }) => ({
  "strapi-cache": {
    enabled: true,
    config: {
      provider: "memory",
      ttl: 1000 * 60 * 60,
      // …
    },
  },
});
```

## General

| Option   | Type      | Default   | Description                                                      |
| -------- | --------- | --------- | ---------------------------------------------------------------- |
| `debug`  | `boolean` | `false`   | Log every cache decision (`HIT`, `MISS`, purges) to the Strapi log. |
| `ttl`    | `number`  | `3600000` | Entry lifetime in milliseconds (1 hour). With Redis, `0` means no expiry. |

## Storage

| Option                  | Type                               | Default        | Description |
| ----------------------- | ---------------------------------- | -------------- | ----------- |
| `provider`              | `"memory" \| "redis" \| "valkey"`  | `"memory"`     | Where entries are stored. See [Choosing a setup](/guide/choosing-a-setup). |
| `max`                   | `number`                           | `1000`         | Memory only. Maximum number of entries. |
| `allowStale`            | `boolean`                          | `false`        | Memory only. Return an expired entry once while it is removed. |
| `size`                  | `number`                           | `10485760`     | Memory only. Maximum total size of cached bodies in bytes (10 MB). Larger entries are not stored. |
| `redisConfig`           | `string \| object`                 | `REDIS_URL` env | Redis/Valkey URL or [ioredis options](https://redis.github.io/ioredis/interfaces/CommonRedisOptions.html). Required for Redis and Valkey. |
| `redisClusterNodes`     | `{ host: string; port: number }[]` | `[]`           | Seed nodes. A non-empty list enables [cluster mode](/guide/providers/redis-cluster). |
| `redisClusterOptions`   | `object`                           | `{}`           | [ioredis cluster options](https://redis.github.io/ioredis/interfaces/ClusterOptions.html). |
| `redisScanDeleteCount`  | `number`                           | `100`          | `COUNT` hint for `SCAN` when purging by pattern. |
| `cacheGetTimeoutInMs`   | `number`                           | `1000`         | Redis only. Slower reads count as a cache miss. |

## What gets cached

| Option              | Type       | Default     | Description |
| ------------------- | ---------- | ----------- | ----------- |
| `cacheableRoutes`   | `string[]` | `[]`        | Cache only URLs starting with these prefixes. Empty: everything under the REST prefix. |
| `cacheableEntities` | `string[]` | `undefined` | Cache only these API names (e.g. `"articles"`). Overrides `cacheableRoutes` when not empty. |
| `excludeRoutes`     | `string[]` | `[]`        | Never cache URLs starting with these prefixes. Wins over everything else. |
| `cacheAuthorizedRequests` | `boolean` | `false` | Cache requests with an `Authorization` header. See [Authenticated requests](/guide/authenticated-requests). |
| `keyGenerator`      | `(ctx, defaultKey) => string` | unset | Build custom cache keys. See [Cache keys](/guide/cache-keys). |

## Headers

| Option                  | Type       | Default | Description |
| ----------------------- | ---------- | ------- | ----------- |
| `cacheHeaders`          | `boolean`  | `true`  | Store and replay response headers. |
| `cacheHeadersAllowList` | `string[]` | `[]`    | If not empty, store only these headers (lowercase). |
| `cacheHeadersDenyList`  | `string[]` | `[]`    | Never store these headers (lowercase). |

## Invalidation

| Option                  | Type                         | Default | Description |
| ----------------------- | ---------------------------- | ------- | ----------- |
| `autoPurgeCache`        | `boolean`                    | `true`  | Purge REST entries when content changes. See [Automatic invalidation](/guide/automatic-invalidation). |
| `autoPurgeGraphQL`      | `boolean`                    | `false` | Purge GraphQL entries when content changes. See [GraphQL](/guide/graphql). |
| `graphqlDependencies`   | `Record<string, string[]>`   | `{}`    | Map GraphQL root fields to the content type UIDs they read. |
| `autoPurgeCacheOnStart` | `boolean`                    | `true`  | Purge the cache when Strapi starts. |
| `onPurge`               | `(event) => void \| Promise<void>` | unset | Called after every admin or automatic purge. See [onPurge hook](/guide/on-purge-hook). |

## Admin panel

| Option                | Type                    | Default | Description |
| --------------------- | ----------------------- | ------- | ----------- |
| `disableAdminButtons` | `boolean \| string[]`   | `false` | Hide purge buttons everywhere (`true`) or for some REST paths (`["/api/products"]`). |
| `disableAdminPopups`  | `boolean`               | `false` | Hide purge notifications. |

## Full example

```ts
// config/plugins.ts
export default ({ env }) => ({
  "strapi-cache": {
    enabled: true,
    config: {
      debug: false,
      provider: "redis",
      redisConfig: {
        host: env("REDIS_HOST", "127.0.0.1"),
        port: env.int("REDIS_PORT", 6379),
        password: env("REDIS_PASSWORD"),
        keyPrefix: "strapi-cache:",
      },
      ttl: 1000 * 60 * 60,
      cacheableRoutes: [],
      excludeRoutes: ["/api/orders"],
      cacheAuthorizedRequests: false,
      cacheHeaders: true,
      cacheHeadersDenyList: ["set-cookie"],
      autoPurgeCache: true,
      autoPurgeGraphQL: true,
      graphqlDependencies: {
        articles: ["api::author.author"],
      },
      autoPurgeCacheOnStart: true,
      disableAdminButtons: false,
      disableAdminPopups: false,
      onPurge: async ({ scope, source, key }) => {},
    },
  },
});
```
