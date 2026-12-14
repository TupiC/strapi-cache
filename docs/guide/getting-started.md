---
description: Install strapi-cache, enable it in config/plugins, and cache your Strapi v5 REST and GraphQL API in memory, Redis or Valkey.
---

# Getting started

## 1. Install

::: code-group

```bash [npm]
npm install strapi-cache
```

```bash [yarn]
yarn add strapi-cache
```

```bash [pnpm]
pnpm add strapi-cache
```

:::

## 2. Enable the plugin

Add the plugin to your plugin configuration:

::: code-group

```ts [config/plugins.ts]
export default () => ({
  "strapi-cache": {
    enabled: true,
  },
});
```

```js [config/plugins.js]
module.exports = () => ({
  "strapi-cache": {
    enabled: true,
  },
});
```

:::

::: warning Use a literal `true`
Always write `enabled: true`. A computed value such as `enabled: env("CACHE_ENABLED") === "true"` prevents Strapi from bundling the plugin's admin code in production builds. To turn caching off per environment, use [environment config files](https://docs.strapi.io/cms/configurations/environment) instead.
:::

## 3. Rebuild and restart

```bash
npm run build
npm run develop
```

That's it. Every public `GET /api/*` response is now cached in memory for one hour, and purged automatically when its content changes.

## 4. Check that it works

Turn on debug logs to see every cache decision:

```ts
"strapi-cache": {
  enabled: true,
  config: {
    debug: true,
  },
},
```

Request the same URL twice:

```bash
curl -s http://localhost:1337/api/articles > /dev/null
curl -s http://localhost:1337/api/articles > /dev/null
```

The Strapi log shows a `MISS` for the first request and a `HIT` for the second:

```text
[STRAPI CACHE] MISS with key: GET:/api/articles
[STRAPI CACHE] HIT with key: GET:/api/articles
```

::: tip Testing with an API token?
Requests with an `Authorization` header are not cached by default. Test with a public route, or read [Authenticated requests](/guide/authenticated-requests).
:::

## Next steps

- Running more than one Strapi instance? Use [Redis or Valkey](/guide/providers/redis).
- Using GraphQL? Enable [GraphQL invalidation](/guide/graphql).
- Not sure which setup fits? See [Choosing a setup](/guide/choosing-a-setup).
