---
description: Purge the strapi-cache Strapi cache manually from the admin panel, the admin API, or your own code.
---

# Purging manually

[Automatic invalidation](/guide/automatic-invalidation) handles content changes. Purge manually after deploys, direct database changes, or when debugging.

## From the admin panel

- **Content Manager list view → Purge Cache**: purges a whole content type.
- **Content Manager edit view → Purge Entity Cache**: purges one entry.
- **Settings → Strapi Cache**: purge by key, or purge everything.

See [Admin panel](/guide/admin-panel) for details and permissions.

## From your own code

The cache store is available through the plugin service:

```ts
const cache = strapi.plugin("strapi-cache").service("service").getCacheInstance();

await cache.reset(); // purge everything
await cache.clearByRegexp([/:\/api\/articles/]); // purge by pattern
await cache.del("GET:/api/articles"); // purge one key
```

Use it in a lifecycle hook, a cron job or a custom controller. These calls do not trigger the [onPurge hook](/guide/on-purge-hook).

::: warning Redis without a key prefix
On Redis and Valkey, `reset()` flushes the whole database unless you set a [`keyPrefix`](/guide/providers/redis#key-prefix).
:::

## Over HTTP

The admin API routes let scripts and CI jobs purge the cache. They need an admin JWT. See [Admin API routes](/reference/admin-api).

## On startup

With `autoPurgeCacheOnStart: true` (the default), the cache is purged every time Strapi starts, so a deploy never serves responses built by the previous version.
