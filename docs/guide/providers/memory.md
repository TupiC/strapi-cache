---
description: Configure the default in-memory LRU cache provider of strapi-cache for a single Strapi v5 instance.
---

# In-memory provider

The in-memory provider is the default. It keeps entries in an [LRU cache](https://github.com/isaacs/node-lru-cache) inside the Strapi process: the fastest option, with nothing else to run.

```ts
// config/plugins.ts
export default () => ({
  "strapi-cache": {
    enabled: true,
    config: {
      provider: "memory", // default
      max: 1000, // maximum number of cached responses
      ttl: 1000 * 60 * 60, // 1 hour, in milliseconds
    },
  },
});
```

| Option       | Default   | Description                                                                 |
| ------------ | --------- | --------------------------------------------------------------------------- |
| `max`        | `1000`    | Maximum number of entries. When full, the least recently used entry is evicted. |
| `ttl`        | `3600000` | How long an entry lives, in milliseconds.                                   |
| `size`       | `10485760` | Maximum total size of cached bodies in bytes (10 MB). When full, the least recently used entries are evicted; a single response larger than `size` is not cached. |
| `allowStale` | `false`   | Return an expired entry once while it is being removed.                     |

## When to use it

- You run **one** Strapi process.
- You are fine with an empty cache after every restart. The memory cache does not survive restarts.

::: warning Several instances
Each process has its own memory cache. With more than one Strapi instance, an update handled by one instance cannot purge the others, so they keep serving the old response until `ttl` expires. Use [Redis or Valkey](/guide/providers/redis) instead.
:::

## Sizing

Every distinct URL is one entry, so `/api/articles?page=1` and `/api/articles?page=2` count as two. Set `max` a little above the number of distinct URLs your frontend requests, and `size` to the memory you want the cache to use at most. Both limits apply; whichever is reached first evicts entries. With the defaults, the cache holds up to 1,000 responses or 10 MB of bodies.
