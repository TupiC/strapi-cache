---
description: Connect strapi-cache to a Redis Cluster (for example AWS ElastiCache in cluster mode) for a shared Strapi v5 API cache.
---

# Redis Cluster

Set `redisClusterNodes` to switch the [Redis provider](/guide/providers/redis) to cluster mode:

```ts
// config/plugins.ts
export default ({ env }) => ({
  "strapi-cache": {
    enabled: true,
    config: {
      provider: "redis",
      redisConfig: {
        password: env("REDIS_PASSWORD"),
        keyPrefix: "strapi-cache:",
      },
      redisClusterNodes: [
        { host: "redis-node-1", port: 6379 },
        { host: "redis-node-2", port: 6379 },
        { host: "redis-node-3", port: 6379 },
      ],
      redisClusterOptions: {
        scaleReads: "slave",
      },
    },
  },
});
```

| Option                | Default | Description                                                                                                  |
| --------------------- | ------- | ------------------------------------------------------------------------------------------------------------ |
| `redisClusterNodes`   | `[]`    | Seed nodes as `{ host, port }`. A non-empty list switches to a cluster client.                               |
| `redisClusterOptions` | `{}`    | [ioredis cluster options](https://redis.github.io/ioredis/interfaces/ClusterOptions.html). If it has no `redisOptions`, `redisConfig` is used for every node. |

Use an **options object** for `redisConfig` in cluster mode: it becomes the per-node `redisOptions`.

## Purging on a cluster

Purges scan every master node, so pattern purges and automatic invalidation remove matching keys across the whole cluster, not just on one node.
