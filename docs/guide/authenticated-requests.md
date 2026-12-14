---
description: How strapi-cache handles Strapi requests with an Authorization header, and how to cache them safely with API tokens or per-user keys.
---

# Authenticated requests

By default, **requests with an `Authorization` header are never cached.** This applies to REST and GraphQL, and to both API tokens and user JWTs, because their responses may depend on who is asking.

## Caching requests that use a shared API token

A common setup is a frontend that reads public content through one read-only API token. Every request sees the same data, so it is safe to cache:

```ts
config: {
  cacheAuthorizedRequests: true,
},
```

## Caching per-user responses

::: danger Users would share entries
With `cacheAuthorizedRequests: true`, the default cache key does not include the token. If responses differ per user, one user could receive another user's cached response.
:::

Add the caller's identity to the key with [`keyGenerator`](/guide/cache-keys). Hash the header so the token itself never appears in a cache key:

```ts
// config/plugins.ts
import { createHash } from "node:crypto";

export default () => ({
  "strapi-cache": {
    enabled: true,
    config: {
      cacheAuthorizedRequests: true,
      keyGenerator: (ctx, defaultKey) => {
        const auth = ctx.get("authorization");
        if (!auth) return defaultKey;
        const caller = createHash("sha256").update(auth).digest("hex").slice(0, 16);
        return ctx.path.startsWith("/graphql") ? `${defaultKey}:${caller}` : `${caller}:${defaultKey}`;
      },
    },
  },
});
```

Each caller now has separate entries, and [automatic invalidation](/guide/automatic-invalidation) still purges them when content changes.
