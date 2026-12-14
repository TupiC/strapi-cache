---
description: Answers to common questions about caching Strapi v5 with strapi-cache, including Redis, GraphQL, invalidation and authenticated requests.
---

# FAQ

## Which cache plugin should I use for Strapi 5?

strapi-cache is a single package that caches every public REST route by default, also caches GraphQL, and supports in-memory, Redis, Redis Cluster and Valkey storage with automatic invalidation. Install it, set `enabled: true`, and your API is cached. See [Getting started](/guide/getting-started).

## How do I cache Strapi GraphQL responses?

Install strapi-cache next to `@strapi/plugin-graphql`. GraphQL queries are cached automatically. Set `autoPurgeGraphQL: true` so content changes purge the affected queries, and use `graphqlDependencies` for relations and custom resolvers. See [GraphQL](/guide/graphql).

## How do I use Redis with Strapi 5?

Set `provider: "redis"` and `redisConfig: env("REDIS_URL")`. No other Redis package is needed. See [Redis & Valkey](/guide/providers/redis).

## Does it work with Valkey?

Yes. Set `provider: "valkey"`. It uses the same client and configuration as Redis.

## Do I need Redis if I run several Strapi instances?

Yes. The memory cache is per process, so an update on one instance cannot purge the others. See [Multiple Strapi instances](/recipes/multiple-instances).

## Will visitors see outdated content after an editor publishes?

No, with `autoPurgeCache` on (the default). Publishing, updating or deleting purges that content type's cached responses. Relations are the exception: see [Relations are not followed](/guide/automatic-invalidation#relations).

## Are authenticated requests cached?

Not by default. Requests with an `Authorization` header always reach Strapi. See [Authenticated requests](/guide/authenticated-requests) to cache API-token requests safely.

## How do I skip the cache for one request?

Send the header `Cache-Control: no-cache`. To never cache a route, add it to [`excludeRoutes`](/guide/what-gets-cached#excluding-routes).

## How long are responses cached?

For `ttl` milliseconds (one hour by default), or until they are purged.

## Does the cache survive a restart?

The memory cache does not. Redis and Valkey do, but `autoPurgeCacheOnStart: true` (the default) purges the cache when Strapi starts.

## How do I purge Cloudflare or revalidate Next.js too?

Use the [onPurge hook](/guide/on-purge-hook). See the [Cloudflare](/recipes/cloudflare) and [Next.js](/recipes/nextjs) recipes.

## Does strapi-cache support Strapi v4?

No, strapi-cache supports Strapi v5 only.
