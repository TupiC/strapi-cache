---
description: How strapi-cache purges cached Strapi v5 REST and GraphQL responses automatically when content is created, updated, published or deleted.
---

# Automatic invalidation

With `autoPurgeCache: true` (the default), the plugin purges cached responses whenever content changes, so visitors don't see outdated content.

## When it runs

The plugin listens to Strapi's database lifecycle events (`afterCreate`, `afterUpdate`, `afterDelete`). That covers every write that goes through Strapi:

- edits, publishing and unpublishing in the Content Manager
- REST and GraphQL write requests
- scheduled releases
- your own code using `strapi.documents()`

Invalidation runs in the background, so saving content never waits for the cache.

## What is purged

Every cached REST response of the **changed content type**: the list, every single entry, and every query string variant.

| Change                    | Purged                                                          |
| ------------------------- | --------------------------------------------------------------- |
| An article is updated     | `/api/articles`, `/api/articles/:id`, `/api/articles?…`         |
| The homepage single type is published | `/api/homepage`, `/api/homepage?…`                  |

Other content types stay cached. GraphQL entries are purged too when [`autoPurgeGraphQL`](/guide/graphql#automatic-invalidation) is on.

## Relations are not followed {#relations}

If `/api/articles?populate=author` is cached and you change an **author**, only author entries are purged. The cached article list still contains the old author name until it expires or is purged.

Pick one of these fixes:

- **Purge related types with the [onPurge hook](/guide/on-purge-hook).** When authors change, also purge articles:

  ```ts
  config: {
    onPurge: async ({ scope, key }) => {
      if (scope === "rest" && key === "/api/authors") {
        await strapi
          .plugin("strapi-cache")
          .service("service")
          .getCacheInstance()
          .clearByRegexp([/:\/api\/articles/]);
      }
    },
  },
  ```

- **Use a shorter `ttl`** for content that shows related data, so it refreshes on its own.
- For GraphQL, use [`graphqlDependencies`](/guide/graphql#relations-and-custom-resolvers).

## Turning it off

```ts
config: {
  autoPurgeCache: false,
},
```

Entries then live until `ttl` expires or you [purge manually](/guide/purging).

::: info Changes made outside Strapi
Writes made directly in the database, bypassing Strapi, cannot be observed. Purge manually after such changes.
:::
