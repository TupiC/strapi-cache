---
description: Which strapi-cache configuration to use for a single Strapi instance, several instances, Redis Cluster, GraphQL, a CDN or a Next.js frontend.
---

# Choosing a setup

| Your setup                                            | Use                                                                                 |
| ----------------------------------------------------- | ----------------------------------------------------------------------------------- |
| One Strapi instance, REST API                         | The defaults ([in-memory](/guide/providers/memory))                                 |
| Several instances (Docker, Kubernetes, PM2 cluster)   | [Redis or Valkey](/guide/providers/redis), see [Multiple instances](/recipes/multiple-instances) |
| Managed Redis in cluster mode (e.g. ElastiCache)      | [Redis Cluster](/guide/providers/redis-cluster)                                     |
| GraphQL API                                           | [`autoPurgeGraphQL: true`](/guide/graphql)                                          |
| CDN in front of Strapi (Cloudflare, Fastly, CloudFront) | [onPurge hook](/guide/on-purge-hook), see [Purge Cloudflare](/recipes/cloudflare) |
| Next.js, Nuxt or Astro frontend with its own cache    | [onPurge hook](/guide/on-purge-hook), see [Revalidate Next.js](/recipes/nextjs)     |
| Only some routes should be cached                     | [`cacheableRoutes` or `cacheableEntities`](/guide/what-gets-cached)                 |
| Some routes must never be cached                      | [`excludeRoutes`](/guide/what-gets-cached#excluding-routes)                         |

## Memory or Redis?

The in-memory cache lives inside the Node.js process. It is the fastest option and needs no infrastructure, but each Strapi instance has its own copy. An update handled by one instance cannot purge the memory of another, so other instances keep serving the old response until it expires.

**Rule of thumb:** one Strapi process → memory. More than one → Redis or Valkey.
