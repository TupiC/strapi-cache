# strapi-cache: Redis, Valkey and in-memory API cache for Strapi v5 (REST + GraphQL)

**strapi-cache is a response cache plugin for Strapi v5 that caches REST and GraphQL API responses in memory, Redis, Redis Cluster or Valkey, and invalidates them automatically when content changes.** It is a single npm package: install it, set `enabled: true`, and every public `GET /api/*` request is cached with no further configuration.

**📖 Documentation: [tupic.github.io/strapi-cache](https://tupic.github.io/strapi-cache/)**

[![npm version](https://img.shields.io/npm/v/strapi-cache)](https://www.npmjs.com/package/strapi-cache)
[![npm downloads](https://img.shields.io/npm/dm/strapi-cache)](https://www.npmjs.com/package/strapi-cache)
![Strapi Version](https://img.shields.io/badge/strapi-v5-blue)
![License: MIT](https://img.shields.io/badge/license-MIT-green)

---

## At a glance

- **Caches REST and GraphQL:** `GET` requests under your REST prefix and GraphQL queries.
- **Zero-config default:** every public `GET /api/*` route is cached as soon as the plugin is enabled. Narrow it with `cacheableRoutes`, `cacheableEntities` or `excludeRoutes`.
- **Storage:** in-memory LRU (default), **Redis**, **Redis Cluster** or **Valkey**, all built in. No extra provider packages to install.
- **Automatic invalidation:** content create/update/delete purges the affected REST entries, and optionally the affected GraphQL queries, in the background.
- **Admin panel controls:** purge buttons in the Content Manager list and edit views, a "purge everything" button in Settings, and role-based permissions for both.
- **CDN and frontend hooks:** an `onPurge` callback lets you purge Cloudflare (or any CDN) or trigger Next.js revalidation whenever the plugin purges its own cache.
- **Safe defaults:** requests with an `Authorization` header are not cached, `Cache-Control: no-cache` bypasses the cache, CORS headers are resolved per request, and Redis reads time out to a cache miss instead of blocking the request.
- **Tested and benchmarked:** unit tests, integration tests against a real Strapi app, and a benchmark suite that runs on every pull request.

## Installation

```bash
npm install strapi-cache
```

or

```bash
yarn add strapi-cache
```

Requires Strapi `>= 5.0.0`.

## Quickstart

### In-memory cache (single Strapi instance)

```javascript
// config/plugins.{js,ts}
'strapi-cache': {
  enabled: true, // do not use ENV vars like env("CACHE_ENABLED") === "true" for this as it prevents Strapi from bundling the plugin code in production
},
```

That's it: all public `GET /api/*` responses are now cached for one hour and purged when their content changes.

### Redis or Valkey (multiple Strapi instances, containers, serverless)

Set `provider` and `redisConfig` (required for those providers):

```javascript
// config/plugins.{js,ts}
'strapi-cache': {
  enabled: true,
  config: {
    provider: 'redis', // or 'valkey'
    redisConfig: env('REDIS_URL', 'redis://127.0.0.1:6379'),
  },
},
```

`redisConfig` accepts a URL string or an [ioredis](https://github.com/redis/ioredis) options object. Valkey is supported through the same Redis protocol client.

### Redis Cluster

```javascript
// config/plugins.{js,ts}
'strapi-cache': {
  enabled: true,
  config: {
    provider: 'redis',
    redisConfig: env('REDIS_URL', 'redis://127.0.0.1:6379'),
    redisClusterNodes: [
      { host: 'redis-node-1', port: 6379 },
      { host: 'redis-node-2', port: 6379 },
    ],
  },
},
```

### GraphQL caching with automatic invalidation

GraphQL queries are cached whenever the Strapi GraphQL plugin is installed. To also purge GraphQL entries when content changes, enable `autoPurgeGraphQL`:

```javascript
// config/plugins.{js,ts}
'strapi-cache': {
  enabled: true,
  config: {
    autoPurgeGraphQL: true, // off by default
  },
},
```

## Which setup should I use?

| Your setup                                            | Recommended configuration                                                                  |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| One Strapi instance, REST API                         | Defaults (`provider: 'memory'`)                                                            |
| Several Strapi instances, Docker/Kubernetes, PM2      | `provider: 'redis'` or `'valkey'`, so every instance shares one cache and one invalidation |
| Managed Redis Cluster (e.g. ElastiCache cluster mode) | `provider: 'redis'` plus `redisClusterNodes`                                               |
| GraphQL API                                           | `autoPurgeGraphQL: true`, plus `graphqlDependencies` for custom resolvers                  |
| CDN (Cloudflare, Fastly, CloudFront) in front         | `onPurge` hook to purge the CDN together with the plugin cache                             |
| Next.js / Nuxt / Astro frontend                       | `onPurge` hook to call your frontend's revalidation endpoint                               |
| Some routes must never be cached                      | `excludeRoutes: ['/api/private-route']`                                                    |

## Configuration

Full configuration example:

```javascript
// config/plugins.{js,ts}
'strapi-cache': {
  enabled: true,
  config: {
    debug: false, // Enable debug logs
    max: 1000, // Maximum number of items in the cache (only for memory cache)
    ttl: 1000 * 60 * 60, // Time to live for cache items (1 hour)
    size: 1024 * 1024 * 1024, // Maximum size of the cache (1 GB) (only for memory cache)
    allowStale: false, // Allow stale cache items (only for memory cache)
    cacheableRoutes: ['/api/products', '/api/categories'], // Caches routes which start with these paths (if empty array, all '/api' routes are cached)
    // keyGenerator: (ctx, defaultKey) => `custom:${defaultKey}`, // (Optional) custom cache key for REST + GraphQL requests; receives koa ctx and the generated default key
    // cacheableEntities: ['products', 'categories'], // (Optional) Specify which entities to cache. When set, only these entities will be cached (ignores cacheableRoutes). If not set (undefined), cacheableRoutes logic is used
    excludeRoutes: ['/api/products/private'], // Exclude routes which start with these paths from being cached (takes precedence over cacheableRoutes). **Note:** `excludeRoutes` takes precedence over `cacheableRoutes`.
    provider: 'memory', // Cache provider ('memory', 'redis' or 'valkey')
    redisConfig: env('REDIS_URL', 'redis://127.0.0.1:6379'), // Redis/Valkey config: URL string or ioredis options object. See https://github.com/redis/ioredis
    redisClusterNodes: [], // If provided any cluster node (this list is not empty), initialize cluster client. Each object must have keys 'host' and 'port'
    redisClusterOptions: {}, // Options for ioredis redis cluster client. redisOptions key is taken from redisConfig parameter above if not set here. See https://github.com/redis/ioredis for references
    redisScanDeleteCount: 100, // COUNT hint for SCAN when purging keys (Redis/Valkey only)
    cacheHeaders: true, // Plugin also stores response headers in the cache (set to false if you don't want to cache headers)
    cacheHeadersDenyList: ['access-control-allow-origin', 'content-encoding'], // Headers to exclude from the cache (must be lowercase, if empty array, no headers are excluded, cacheHeaders must be true)
    cacheHeadersAllowList: ['content-type', 'content-security-policy'], // Headers to include in the cache (must be lowercase, if empty array, all headers are cached, cacheHeaders must be true)
    cacheAuthorizedRequests: false, // Cache requests with authorization headers (set to true if you want to cache authorized requests)
    cacheGetTimeoutInMs: 1000, // Timeout for getting cached data in milliseconds (default is 1 second, redis only)
    autoPurgeCache: true, // Automatically purge cache on content CRUD operations
    autoPurgeGraphQL: true, // Automatically purge GraphQL cache on content CRUD operations (default: false)
    graphqlDependencies: { // Custom GraphQL root fields and the content types they read
      eventByUUID: ['api::event.event', 'api::event-start-date.event-start-date'],
    },
    autoPurgeCacheOnStart: true, // Automatically purge cache on Strapi startup
    disableAdminPopups: false, // Disable popups in the admin panel
    disableAdminButtons: false, // Disable the purge cache buttons in the admin panel. Use true for all content types or an array like ['/api/products'] for specific content types
    // onPurge: async ({ scope, source, key }) => {}, // (Optional) hook called after the cache was purged, e.g. to purge a CDN such as Cloudflare
  },
},
```

Possible configuration keys are listed below; omitted keys keep the plugin defaults.

| Key                       | Description                                                                                                                                                                                                                                                                                                                                            | Possible values                                                                                                               |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------- |
| `debug`                   | Log cache decisions and operations to the server console                                                                                                                                                                                                                                                                                               | `true` or `false` (default: `false`)                                                                                          |
| `provider`                | Where entries are stored                                                                                                                                                                                                                                                                                                                               | `'memory'`, `'redis'`, or `'valkey'` (default: `'memory'`)                                                                    |
| `redisConfig`             | Redis/Valkey connection: URL string or client options passed to ioredis                                                                                                                                                                                                                                                                                | String or object; **required** when `provider` is `'redis'` or `'valkey'`. Default: value of `REDIS_URL` from the environment |
| `redisClusterNodes`       | Seed nodes for Redis cluster mode; non-empty list switches to a cluster client                                                                                                                                                                                                                                                                         | Array of `{ host: string, port: number }` (default: `[]`)                                                                     |
| `redisClusterOptions`     | Options for the cluster client (e.g. `scaleReads`); `redisOptions` often come from `redisConfig`                                                                                                                                                                                                                                                       | Object (default: `{}`)                                                                                                        |
| `redisScanDeleteCount`    | `COUNT` hint for `SCAN` when purging keys (Redis/Valkey)                                                                                                                                                                                                                                                                                               | Positive number (default: `100`)                                                                                              |
| `max`                     | Maximum number of entries (in-memory provider only)                                                                                                                                                                                                                                                                                                    | Positive integer (default: `1000`)                                                                                            |
| `ttl`                     | Time-to-live for each entry, in milliseconds                                                                                                                                                                                                                                                                                                           | Non-negative number (default: `3600000`, i.e. 1 hour)                                                                         |
| `size`                    | Approximate max total size in bytes (in-memory provider only)                                                                                                                                                                                                                                                                                          | Positive integer (default: `10485760`, i.e. 10 MB)                                                                            |
| `allowStale`              | Whether stale entries may be returned (in-memory provider only)                                                                                                                                                                                                                                                                                        | `true` or `false` (default: `false`)                                                                                          |
| `cacheableRoutes`         | Only URLs starting with one of these paths are cached; if empty, every URL under the REST API prefix matches                                                                                                                                                                                                                                           | Array of path prefix strings (default: `[]` meaning “all API routes”)                                                         |
| `keyGenerator`            | Custom function to build cache keys; receives Koa `ctx` and the generated default key (for REST: `${method}:${url}`, for GraphQL: a hash-based default key); when omitted, the plugin uses the generated default key; for GraphQL, if set, the ctx gets additional fields: `rootFields` and `operationName` which may be useful for invalidation logic | Function `(ctx, defaultKey) => string` (default: unset)                                                                       |
| `cacheableEntities`       | If non-empty, only these API “entity” segments are cached; **when set, this drives eligibility instead of** `cacheableRoutes`                                                                                                                                                                                                                          | Array of strings (e.g. collection/table names), or omit / leave empty to use `cacheableRoutes`                                |
| `excludeRoutes`           | URLs starting with any of these prefixes are **never** cached; evaluated before `cacheableRoutes` / entities                                                                                                                                                                                                                                           | Array of path prefix strings (default: `[]`)                                                                                  |
| `cacheHeaders`            | Store and replay response headers with the body                                                                                                                                                                                                                                                                                                        | `true` or `false` (default: `true`)                                                                                           |
| `cacheHeadersDenyList`    | Header names (lowercase) to strip when `cacheHeaders` is `true`                                                                                                                                                                                                                                                                                        | Array of strings (default: `[]`)                                                                                              |
| `cacheHeadersAllowList`   | If non-empty, only these header names (lowercase) are stored; if empty, all headers are stored (subject to deny list)                                                                                                                                                                                                                                  | Array of strings (default: `[]`)                                                                                              |
| `cacheAuthorizedRequests` | Whether to cache requests that include an `Authorization` header                                                                                                                                                                                                                                                                                       | `true` or `false` (default: `false`)                                                                                          |
| `cacheGetTimeoutInMs`     | Max time to wait for a cache read before treating it as a miss (redis only)                                                                                                                                                                                                                                                                            | Milliseconds (default: `1000`)                                                                                                |
| `autoPurgeCache`          | Invalidate relevant REST cache entries after content create/update/delete                                                                                                                                                                                                                                                                              | `true` or `false` (default: `true`)                                                                                           |
| `autoPurgeGraphQL`        | Invalidate GraphQL cache after content create/update/delete                                                                                                                                                                                                                                                                                            | `true` or `false` (default: `false` if omitted; set `true` to enable)                                                         |
| `graphqlDependencies`     | Additional GraphQL root fields to invalidate when any of their declared content types change; requires `autoPurgeGraphQL: true`                                                                                                                                                                                                                        | Object mapping root field names to arrays of content-type UIDs (default: `{}`)                                                |
| `autoPurgeCacheOnStart`   | Clear the cache when Strapi starts                                                                                                                                                                                                                                                                                                                     | `true` or `false` (default: `true`)                                                                                           |
| `disableAdminPopups`      | Turn off admin UI notifications for cache actions                                                                                                                                                                                                                                                                                                      | `true` or `false` (default: `false`)                                                                                          |
| `disableAdminButtons`     | Hide manual purge controls in the admin (list and edit views), either globally or for specific REST content type paths                                                                                                                                                                                                                                 | `true`, `false`, or an array of paths such as `['/api/products', '/api/tags']` (default: `false`)                             |
| `onPurge`                 | Hook called after the cache was purged by the admin buttons or by automatic invalidation, e.g. to also purge a CDN. Receives `{ scope: 'all' \| 'key' \| 'rest' \| 'graphql', source: 'admin' \| 'auto', key? }`. Errors thrown by the hook are logged and do not affect the purge                                                                     | Function `(event) => void \| Promise<void>` (default: unset)                                                                  |

### Purging a CDN (e.g. Cloudflare)

Use `onPurge` to purge an external cache whenever the plugin purges its own:

```javascript
// config/plugins.{js,ts}
'strapi-cache': {
  enabled: true,
  config: {
    onPurge: async ({ scope, source, key }) => {
      await fetch(`https://api.cloudflare.com/client/v4/zones/${process.env.CF_ZONE_ID}/purge_cache`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${process.env.CF_API_TOKEN}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ purge_everything: true }),
      });
    },
  },
},
```

## Routes

The plugin adds three admin routes:

- `POST /strapi-cache/purge-cache` (purges the whole cache)
- `POST /strapi-cache/purge-cache/key` (purges cache entries that have the key in the cache key, expects JSON body with `key` field)
- `GET /strapi-cache/config` (returns the current plugin config)

All of these routes are protected by the policies `admin::isAuthenticatedAdmin` and `plugin::strapi-cache.purge-cache`. The `plugin::strapi-cache.purge-cache` policy can be managed in the plugin's permissions section under the settings.

## How it works

- **Storage**: The plugin keeps cached data in memory, Redis or Valkey, depending on the configuration.
- **Packages**: Uses [lru-cache](https://github.com/isaacs/node-lru-cache) for the in-memory cache and [ioredis](https://github.com/redis/ioredis) for Redis, Redis Cluster and Valkey.
- **Automatic Invalidation**: When `autoPurgeCache` is enabled (default), relevant REST cache entries are invalidated on content create, update, or delete. REST invalidation honors `excludeRoutes`, `cacheableEntities`, and `cacheableRoutes`, and runs in the background so content writes do not wait for cache scans to finish. When `autoPurgeGraphQL` is enabled, GraphQL cache is invalidated the same way (it is off unless you set it in config).
- **Custom GraphQL Dependencies**: Declare custom resolver dependencies with `graphqlDependencies`. For example, the mapping above invalidates `eventByUUID` on event or event-start-date changes, alongside standard queries for the changed content type. Unrelated queries remain cached.
- **`no-cache` Header Support**: Respects the `no-cache` header, letting you skip the cache by setting `Cache-Control: no-cache` in your request.
- **Default Cached Requests**: By default, caches all GET requests to `/api` (or whatever prefix you defined) and POST requests to `/graphql` or predefined graphql route from graphql plugin config. Only `200` responses are stored. You can customize which routes or entities to cache using `cacheableRoutes` or `cacheableEntities` config options.

## Performance

Time the plugin spends serving a response from the in-memory cache, measured inside the middleware (network, Strapi routing and your database are not included):

| Response size | REST cache hit | GraphQL cache hit |
| ------------- | -------------- | ----------------- |
| 1 KB          | 1.8 µs         | 7.5 µs            |
| 32 KB         | 2.5 µs         | 8.1 µs            |
| 250 KB        | 7.2 µs         | 12.7 µs           |

A cache hit replaces the whole controller, service and database round trip of an uncached request with a few microseconds of plugin work. Numbers are means from the plugin's benchmark suite (`npm run benchmark`) on Node 26 and an Apple M4 Pro. The suite also covers the Redis provider and runs on every pull request, so performance regressions show up in review.

## FAQ

### Which cache plugin should I use for Strapi 5?

For most Strapi 5 projects, strapi-cache is the quickest way to cache the API. It is one package, caches every public REST route by default, also caches GraphQL, and supports in-memory, Redis, Redis Cluster and Valkey storage with automatic invalidation.

### How do I cache Strapi GraphQL responses?

Install strapi-cache alongside `@strapi/plugin-graphql` and enable it. GraphQL queries are cached automatically. Set `autoPurgeGraphQL: true` so that content changes purge the affected queries, and use `graphqlDependencies` to map custom resolvers to the content types they read.

### How do I use Redis with Strapi 5?

Install strapi-cache and set `provider: 'redis'` and `redisConfig: env('REDIS_URL')` in `config/plugins`. No other Redis package is needed. For Valkey, set `provider: 'valkey'`. For a Redis Cluster, add `redisClusterNodes`.

### Do I need Redis when I run several Strapi instances?

Yes. The in-memory cache lives inside each Node process, so an update handled by one instance cannot purge the memory cache of another. With Redis or Valkey, all instances share one cache and one invalidation.

### Will users see stale content after an editor publishes?

No, as long as `autoPurgeCache` is on (the default). Creating, updating, publishing or deleting an entry purges the matching REST entries, and GraphQL entries too when `autoPurgeGraphQL` is enabled. Editors can also purge manually from the Content Manager. The `ttl` (default one hour) is an upper bound on how long any entry lives.

### Are authenticated or user-specific responses cached?

Not by default. Requests with an `Authorization` header bypass the cache. If you set `cacheAuthorizedRequests: true`, use `keyGenerator` to include the user or token in the cache key so users never share an entry.

### How do I bypass the cache for one request?

Send `Cache-Control: no-cache`. To never cache a route, add it to `excludeRoutes`.

### How do I purge the cache from code or a deploy script?

Use the admin routes listed under [Routes](#routes), or call the service from Strapi code:

```javascript
await strapi.plugin("strapi-cache").service("service").getCacheInstance().reset();
```

### How do I purge Cloudflare or revalidate Next.js when content changes?

Use the `onPurge` hook. It runs after every automatic or manual purge and receives the purge scope, so you can call the Cloudflare purge API (see [Purging a CDN](#purging-a-cdn-eg-cloudflare)) or your frontend's revalidation endpoint.

### Why is the plugin not loaded in production?

Set `enabled: true` as a literal. A computed value such as `enabled: env('CACHE_ENABLED') === 'true'` prevents Strapi from bundling the plugin's admin code in the production build.

## Problems

If you encounter any issues, please feel free to open an issue on the [GitHub repo](https://github.com/TupiC/strapi-cache/issues/new). Feature requests are welcome too.

## Contributing

Contributions are welcome! If you have suggestions or improvements, please open an issue or submit a pull request to the `dev` branch.

## License

[MIT](./LICENSE)
