---
description: Use the strapi-cache onPurge hook to purge a CDN or revalidate a Next.js frontend whenever the Strapi API cache is purged.
---

# onPurge hook

`onPurge` is called after the plugin purges its cache, either automatically on a content change or from the admin panel. Use it to keep other caches in sync: a CDN, a reverse proxy or your frontend.

```ts
// config/plugins.ts
export default () => ({
  "strapi-cache": {
    enabled: true,
    config: {
      onPurge: async ({ scope, source, key }) => {
        console.log(`Cache purged: ${scope} (${source})`, key);
      },
    },
  },
});
```

## The event

| `scope`     | `source`  | `key`                                        | Fired when                                            |
| ----------- | --------- | -------------------------------------------- | ----------------------------------------------------- |
| `"all"`     | `"admin"` | not set                                      | **Purge All** in Settings, or the purge-all route     |
| `"key"`     | `"admin"` | the key or fragment that was purged          | A purge button or the purge-by-key route              |
| `"rest"`    | `"auto"`  | the REST path, e.g. `/api/articles`          | Content of that type changed                          |
| `"graphql"` | `"auto"`  | the content type UID, e.g. `api::article.article`; not set if all GraphQL entries were purged | Content changed and `autoPurgeGraphQL` is on |

It is **not** called for `autoPurgeCacheOnStart` or for purges you run [from your own code](/guide/purging#from-your-own-code).

## Behavior

- The hook can be `async`. Admin purges wait for it before they respond, so keep it fast.
- Errors thrown by the hook are logged and never break the purge itself.

## Recipes

- [Purge Cloudflare](/recipes/cloudflare)
- [Revalidate Next.js](/recipes/nextjs)
- [Purge related content types](/guide/automatic-invalidation#relations)
