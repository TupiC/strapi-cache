---
description: strapi-cache is a response cache plugin for Strapi v5. It caches REST and GraphQL API responses in memory, Redis, Redis Cluster or Valkey and invalidates them when content changes.
---

# What is strapi-cache?

**strapi-cache is a response cache plugin for Strapi v5.** It stores the responses of your public REST and GraphQL API and serves repeated requests straight from the cache, so they skip the controller, the services and the database. When an editor creates, updates, publishes or deletes content, the plugin purges the affected entries automatically.

## Why cache a Strapi API?

Most Strapi APIs are read far more often than they are written. Every uncached request to `/api/articles?populate=*` runs the same database queries again. With strapi-cache, the first request is answered by Strapi as usual and stored; every following identical request is answered from the cache in a few microseconds (see [Performance](/reference/performance)).

## How it works

```text
Request ──► strapi-cache middleware ──► cache hit? ──yes──► cached response
                                          │
                                          no
                                          ▼
                                 Strapi controller + database
                                          │
                                          ▼
                          response stored in the cache, then returned

Content change in Strapi ──► matching cache entries are purged
```

1. A `GET` request to your REST API (or a query to your GraphQL endpoint) reaches the plugin middleware.
2. The plugin builds a [cache key](/guide/cache-keys) from the request, for example `GET:/api/articles?populate=*`.
3. If the key is in the cache, the stored body and headers are returned immediately.
4. Otherwise Strapi handles the request, and a successful `200` response is stored for the configured `ttl`.
5. When content changes, the plugin [purges](/guide/automatic-invalidation) every cached entry of that content type.

## Features

- **REST and GraphQL**: caches `GET /api/*` requests and GraphQL queries.
- **Zero-config default**: every public REST route is cached as soon as the plugin is enabled.
- **Four storage options, all built in**: [in-memory](/guide/providers/memory), [Redis, Valkey](/guide/providers/redis) and [Redis Cluster](/guide/providers/redis-cluster).
- **Automatic invalidation** of REST entries, and of GraphQL entries when enabled.
- **Admin panel controls**: purge buttons in the Content Manager and Settings, with role permissions.
- **[onPurge hook](/guide/on-purge-hook)** to purge a CDN or revalidate a frontend at the same time.
- **Safe defaults**: authenticated requests are not cached, `Cache-Control: no-cache` bypasses the cache, CORS headers are resolved per request, and a slow Redis falls back to a cache miss.

## Requirements

- Strapi `>= 5.0.0`
- Redis, Valkey or a Redis Cluster only if you use one of those [providers](/guide/choosing-a-setup)

Ready? Continue with [Getting started](/guide/getting-started).
