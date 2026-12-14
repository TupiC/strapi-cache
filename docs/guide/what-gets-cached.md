---
description: Which Strapi v5 requests strapi-cache stores, and how to limit caching with cacheableRoutes, cacheableEntities and excludeRoutes.
---

# What gets cached

By default, strapi-cache caches:

- every **`GET`** request under your REST API prefix (`/api` unless you changed `api.rest.prefix`),
- every **GraphQL query** to your GraphQL endpoint (see [GraphQL](/guide/graphql)),

as long as the response status is **`200`**. Errors, redirects and empty `204` responses are never stored.

Custom routes are included too: `GET /api/articles/slug/my-post` is cached like any other route under `/api`.

## Requests that skip the cache

| Request                                         | Why                                                         |
| ----------------------------------------------- | ----------------------------------------------------------- |
| Has an `Authorization` header                   | Could be user-specific. See [Authenticated requests](/guide/authenticated-requests). |
| Has `Cache-Control: no-cache`                   | The client asked for a fresh response. It is not stored either. |
| `POST`, `PUT`, `DELETE` to the REST API         | Only `GET` is cached.                                       |
| Matches `excludeRoutes`                         | Excluded by your config.                                    |
| Comes from an origin your CORS config rejects   | See [Headers & CORS](/guide/headers-and-cors).              |

## Limiting what is cached

Three options decide whether a REST URL is cached. They are checked in this order:

1. **`excludeRoutes`**: URLs starting with one of these prefixes are never cached.
2. **`cacheableEntities`**: if set and not empty, only these API names are cached, and `cacheableRoutes` is ignored.
3. **`cacheableRoutes`**: only URLs starting with one of these prefixes are cached. An empty list (the default) means "everything under the REST prefix".

### Only cache some routes

```ts
config: {
  cacheableRoutes: ["/api/articles", "/api/categories"],
},
```

Matching is by prefix: `/api/articles` also covers `/api/articles/abc123` and `/api/articles?populate=*`.

### Only cache some content types

```ts
config: {
  cacheableEntities: ["articles", "categories", "homepage"],
},
```

The API name is the first path segment after the prefix: `articles` in `/api/articles/abc123`. For single types it is the singular name, like `homepage`.

### Excluding routes

```ts
config: {
  excludeRoutes: ["/api/orders", "/api/articles/drafts"],
},
```

`excludeRoutes` always wins over `cacheableRoutes` and `cacheableEntities`.

## How long entries live

Every entry lives for `ttl` milliseconds (default: one hour) or until it is [purged](/guide/automatic-invalidation), whichever comes first.
