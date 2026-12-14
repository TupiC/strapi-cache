---
description: How strapi-cache builds cache keys for Strapi REST and GraphQL requests, and how to customize them with keyGenerator.
---

# Cache keys

Every cached response is stored under a key built from the request.

| Request | Default key                                       | Example                                       |
| ------- | ------------------------------------------------- | --------------------------------------------- |
| REST    | `METHOD:URL` (path and query string)              | `GET:/api/articles?populate=*&locale=en`      |
| GraphQL | `METHOD:ENDPOINT:ROOT_FIELDS:HASH`                | `POST:/graphql:articles,categories:Xp3f…`     |

For GraphQL, `HASH` is a SHA-256 hash of the full request body (query, variables and operation name), so two queries with different variables get different entries.

::: tip Query parameter order matters
`?a=1&b=2` and `?b=2&a=1` are two different keys. Build URLs the same way in your frontend (for example with the [`qs`](https://www.npmjs.com/package/qs) library) to get the best hit rate.
:::

## Custom keys with `keyGenerator`

Use `keyGenerator` when one URL can return different content, for example based on a header:

```ts
// config/plugins.ts
export default () => ({
  "strapi-cache": {
    enabled: true,
    config: {
      keyGenerator: (ctx, defaultKey) => {
        const variant = ctx.get("x-site") || "default";
        // REST: add the variant in front; GraphQL: add it at the end
        return ctx.path.startsWith("/graphql") ? `${defaultKey}:${variant}` : `${variant}:${defaultKey}`;
      },
    },
  },
});
```

`keyGenerator(ctx, defaultKey)` receives the Koa context and the default key, and must return a string. If it returns anything else, the default key is used. For GraphQL requests, `ctx.rootFields` and `ctx.operationName` are also available.

::: warning Keep the default key intact
[Automatic invalidation](/guide/automatic-invalidation) finds entries by their default key. Keep it whole and add your variant around it:

- **REST:** put your variant **in front** of the default key (`variant:GET:/api/articles`).
- **GraphQL:** put your variant **after** the default key (`POST:/graphql:articles:HASH:variant`).

Keys built any other way still work for caching, but content changes will not purge them before `ttl` expires.
:::
