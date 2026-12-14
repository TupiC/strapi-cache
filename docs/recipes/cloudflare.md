---
description: Purge Cloudflare's cache automatically whenever strapi-cache purges the Strapi API cache, using the onPurge hook.
---

# Purge Cloudflare

If Cloudflare caches your Strapi API, purge it whenever strapi-cache purges its own cache. Otherwise Cloudflare keeps serving old responses.

```ts
// config/plugins.ts
export default ({ env }) => ({
  "strapi-cache": {
    enabled: true,
    config: {
      onPurge: async () => {
        await fetch(`https://api.cloudflare.com/client/v4/zones/${env("CF_ZONE_ID")}/purge_cache`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${env("CF_API_TOKEN")}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ purge_everything: true }),
        });
      },
    },
  },
});
```

Create the API token in Cloudflare with the **Zone → Cache Purge** permission for your zone.

## Purging only what changed

For REST changes, the event's `key` is the API path (e.g. `/api/articles`). Purge by prefix instead of everything (check that your Cloudflare plan supports purge by prefix):

```ts
onPurge: async ({ scope, key }) => {
  const body =
    scope === "rest" && key
      ? { prefixes: [`api.example.com${key}`] }
      : { purge_everything: true };

  await fetch(`https://api.cloudflare.com/client/v4/zones/${env("CF_ZONE_ID")}/purge_cache`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env("CF_API_TOKEN")}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
},
```

See the [onPurge hook](/guide/on-purge-hook) for all event fields.
