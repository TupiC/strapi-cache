---
description: Use Redis or Valkey with strapi-cache to share one Strapi v5 API cache between several instances. One package, no extra providers.
---

# Redis & Valkey

Use Redis or Valkey when you run more than one Strapi instance, or when the cache should survive restarts. Every instance reads and writes the same cache, and an update on any instance purges it for all of them.

Redis support is built in: no extra package to install.

## Setup

```ts
// config/plugins.ts
export default ({ env }) => ({
  "strapi-cache": {
    enabled: true,
    config: {
      provider: "redis", // or "valkey"
      redisConfig: env("REDIS_URL", "redis://127.0.0.1:6379"),
    },
  },
});
```

`provider: "valkey"` behaves exactly like `"redis"`. Valkey speaks the Redis protocol, and both use the [ioredis](https://github.com/redis/ioredis) client.

If `redisConfig` is not set, the plugin reads the `REDIS_URL` environment variable.

## Connection options

`redisConfig` accepts a connection URL or an [ioredis options object](https://redis.github.io/ioredis/interfaces/CommonRedisOptions.html):

::: code-group

```ts [URL]
redisConfig: "rediss://default:password@my-redis.example.com:6380/0",
```

```ts [Options object]
redisConfig: {
  host: env("REDIS_HOST", "127.0.0.1"),
  port: env.int("REDIS_PORT", 6379),
  password: env("REDIS_PASSWORD"),
  db: 0,
  keyPrefix: "strapi-cache:", // recommended
  tls: {}, // enable TLS
},
```

:::

## Use a `keyPrefix` or a dedicated database {#key-prefix}

::: danger "Purge all" flushes the whole Redis database
Without a `keyPrefix`, purging the whole cache (the Settings button, `autoPurgeCacheOnStart`, or the purge API) runs `FLUSHDB` and removes **every key in that Redis database**, including data that does not belong to strapi-cache.

Set a `keyPrefix` in the options object, or point the plugin at a database that nothing else uses. With a `keyPrefix`, only keys in that namespace are removed.
:::

## Options

| Option                 | Default     | Description                                                                 |
| ---------------------- | ----------- | --------------------------------------------------------------------------- |
| `provider`             | `"memory"`  | `"redis"` or `"valkey"` to use this provider.                               |
| `redisConfig`          | `REDIS_URL` | Connection URL or ioredis options object. Required for these providers.     |
| `ttl`                  | `3600000`   | Entry lifetime in milliseconds. `0` stores entries without expiry.          |
| `cacheGetTimeoutInMs`  | `1000`      | If Redis does not answer within this time, the request is treated as a cache miss and served by Strapi. |
| `redisScanDeleteCount` | `100`       | `COUNT` hint for `SCAN` when purging keys by pattern.                       |
| `autoPurgeCacheOnStart`| `true`      | Purge the cache when Strapi starts.                                         |

::: tip Several instances and `autoPurgeCacheOnStart`
With a shared Redis, every instance that starts purges the shared cache. That is usually what you want after a deploy. If instances restart often (autoscaling), set `autoPurgeCacheOnStart: false` and rely on [automatic invalidation](/guide/automatic-invalidation).
:::

## Failure behavior

Redis is never in the critical path of a request:

- A slow or unreachable Redis turns into a cache miss after `cacheGetTimeoutInMs`, and Strapi answers normally.
- Failed writes are logged (with `debug: true`) and ignored.

## Running Redis locally

```bash
docker run -d --name redis -p 6379:6379 redis:7-alpine
# or Valkey
docker run -d --name valkey -p 6379:6379 valkey/valkey:8-alpine
```

For a Redis Cluster, see [Redis Cluster](/guide/providers/redis-cluster).
