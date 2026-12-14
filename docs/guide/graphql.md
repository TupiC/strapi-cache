---
description: Cache Strapi v5 GraphQL queries with strapi-cache and purge them automatically when content changes, including custom resolvers.
---

# GraphQL

strapi-cache caches GraphQL queries as soon as the [Strapi GraphQL plugin](https://docs.strapi.io/cms/plugins/graphql) is installed. No extra setup is needed for caching.

## What is cached

- `GET` and `POST` requests to your GraphQL endpoint (`/graphql`, or the `endpoint` set in the GraphQL plugin config)
- Responses with status `200`

These are never cached:

- Introspection queries (GraphQL Playground, codegen)
- Requests with an `Authorization` header, unless [`cacheAuthorizedRequests`](/guide/authenticated-requests) is on
- Requests with `Cache-Control: no-cache`

Each distinct request body gets its own entry: the same query with different variables is cached separately. See [Cache keys](/guide/cache-keys).

## Automatic invalidation

GraphQL invalidation is **off by default**. Turn it on:

```ts
// config/plugins.ts
export default () => ({
  "strapi-cache": {
    enabled: true,
    config: {
      autoPurgeGraphQL: true,
    },
  },
});
```

When content of a type changes, the plugin purges every cached query whose **root fields** read that type. For an `api::article.article` change those are `article`, `articles` and `articles_connection`. Queries for other types stay cached.

### Relations and custom resolvers

The plugin only looks at root fields. In this query, `articles` is the root field and `author` is nested:

```graphql
query {
  articles {
    title
    author {
      name
    }
  }
}
```

Changing an article purges it. Changing an **author** does not, because `author` is not a root field. Declare such dependencies with `graphqlDependencies`. Map a root field to every content type it reads:

```ts
config: {
  autoPurgeGraphQL: true,
  graphqlDependencies: {
    // purge `articles` queries when an author changes
    articles: ["api::author.author"],
    // a custom resolver that reads two content types
    eventByUUID: ["api::event.event", "api::event-start-date.event-start-date"],
  },
},
```

If the changed content type cannot be resolved, the plugin purges the whole GraphQL cache to be safe.

## Purging manually

The **Purge Cache** button in Settings and the [admin API](/reference/admin-api) also purge GraphQL entries. To purge only GraphQL, purge by the key `/graphql`.
