---
description: Share one strapi-cache cache between several Strapi v5 instances with Redis or Valkey, so every instance serves fresh content.
---

# Multiple Strapi instances

When Strapi runs as several processes (Docker or Kubernetes replicas, a PM2 cluster, autoscaling), they must share one cache. Otherwise an update handled by one instance leaves the other instances serving old content.

```ts
// config/plugins.ts
export default ({ env }) => ({
  "strapi-cache": {
    enabled: true,
    config: {
      provider: "redis", // or "valkey"
      redisConfig: {
        host: env("REDIS_HOST", "127.0.0.1"),
        port: env.int("REDIS_PORT", 6379),
        password: env("REDIS_PASSWORD"),
        keyPrefix: "strapi-cache:",
      },
      // optional: don't purge the shared cache every time an instance starts
      autoPurgeCacheOnStart: false,
    },
  },
});
```

Why each line matters:

- **`provider: "redis"`**: all instances read and write the same entries, and a purge on one instance is visible to all.
- **`keyPrefix`**: purging everything only removes strapi-cache keys, not other data in the database. See [Redis & Valkey](/guide/providers/redis#key-prefix).
- **`autoPurgeCacheOnStart: false`**: with autoscaling, instances start all the time. Leave it `true` if you want a clean cache after every deploy.

Using a Redis Cluster? See [Redis Cluster](/guide/providers/redis-cluster).
