---
description: Fix common strapi-cache problems in Strapi v5, such as responses not being cached, stale content, or the plugin not loading in production.
---

# Troubleshooting

Start by turning on debug logs. They show every `HIT`, `MISS`, bypass and purge:

```ts
config: {
  debug: true,
},
```

## The plugin doesn't load in production

Use a literal `enabled: true`. A computed value like `enabled: env("CACHE_ENABLED") === "true"` keeps Strapi from bundling the plugin's admin code. Rebuild the admin with `npm run build` after installing or updating the plugin.

## Responses are never cached

Check, in this order:

1. **The request has an `Authorization` header.** The log shows `Authorized request bypassing cache`. See [Authenticated requests](/guide/authenticated-requests).
2. **The client sends `Cache-Control: no-cache`.** Some HTTP clients and browser dev tools do this when "Disable cache" is on.
3. **The response isn't `200`.** Only successful responses are stored.
4. **The route isn't cacheable.** Check `cacheableRoutes`, `cacheableEntities` and `excludeRoutes`. See [What gets cached](/guide/what-gets-cached).
5. **The origin is rejected by your CORS config.** See [Headers & CORS](/guide/headers-and-cors).

## Content is outdated after an update

- **The response populates a relation** that changed. See [Relations are not followed](/guide/automatic-invalidation#relations).
- **GraphQL:** is `autoPurgeGraphQL` on? Are custom resolvers and nested relations listed in [`graphqlDependencies`](/guide/graphql#relations-and-custom-resolvers)?
- **Several instances with the memory provider:** switch to [Redis or Valkey](/recipes/multiple-instances).
- **A custom `keyGenerator`** changed the key format. See [Cache keys](/guide/cache-keys#custom-keys-with-keygenerator).
- **A CDN or frontend** caches the response too. Purge it with the [onPurge hook](/guide/on-purge-hook).

## Purging everything removed other Redis data

Without a `keyPrefix`, purging everything flushes the whole Redis database. Set a [`keyPrefix`](/guide/providers/redis#key-prefix) or use a dedicated database.

## Redis errors or timeouts

A slow or unreachable Redis is treated as a cache miss after `cacheGetTimeoutInMs` (default 1 second), so Strapi keeps answering. Check `redisConfig`, network access and TLS (`rediss://` URLs or `tls: {}`).

## Still stuck?

[Open an issue](https://github.com/TupiC/strapi-cache/issues/new) with your Strapi version, plugin version, provider and the debug log.
