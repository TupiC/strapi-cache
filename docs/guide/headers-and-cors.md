---
description: How strapi-cache stores and replays response headers, and how it handles CORS for cached Strapi responses.
---

# Headers & CORS

## Response headers

By default, the plugin stores the response headers with the body and replays them on a cache hit, so a cached response looks the same as an uncached one (`Content-Type`, `Cache-Control`, custom headers…).

| Option                  | Default | Description                                                                 |
| ----------------------- | ------- | --------------------------------------------------------------------------- |
| `cacheHeaders`          | `true`  | Store and replay response headers. `false` stores only the body.            |
| `cacheHeadersAllowList` | `[]`    | If not empty, store only these headers.                                     |
| `cacheHeadersDenyList`  | `[]`    | Never store these headers.                                                  |

Header names must be **lowercase**.

```ts
config: {
  cacheHeadersAllowList: ["content-type", "cache-control"],
  cacheHeadersDenyList: ["set-cookie"],
},
```

Compressed responses are stored uncompressed. Headers that describe the compressed body (`content-encoding`, `content-length`, `etag` and similar) are dropped, so a cached response is never sent with headers that don't match its body.

## CORS

If `strapi::cors` is in your `config/middlewares`, the plugin applies your CORS settings to **every** response, cached or not:

- `Access-Control-Allow-Origin` is computed from the request's `Origin` and your CORS `origin` setting, so a response cached for one origin is never served with another origin's header.
- `Access-Control-Allow-Credentials` and `Access-Control-Expose-Headers` follow your CORS config, and `Vary: Origin` is added.
- Responses for origins your CORS config rejects are not stored.

You don't need to configure anything for this.
