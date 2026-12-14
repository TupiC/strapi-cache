---
description: strapi-cache admin API routes for purging the Strapi cache over HTTP, and the permissions they require.
---

# Admin API routes

The plugin adds these routes to Strapi's admin API:

| Method | Path                         | Body                  | Description                                          |
| ------ | ---------------------------- | --------------------- | ---------------------------------------------------- |
| `POST` | `/strapi-cache/purge-cache`     | none                  | Purge the whole cache.                              |
| `POST` | `/strapi-cache/purge-cache/key` | `{ "key": "articles" }` | Purge every entry whose key contains `key`.        |
| `GET`  | `/strapi-cache/config`          | none                  | Settings the admin panel needs (cacheable routes and entities, admin button options). |

## Authentication

All routes require:

1. an authenticated **admin user** (a bearer token from the admin panel, not an API token), and
2. the **Purge Cache** permission (Settings → Roles → Plugins → Strapi Cache).

```bash
curl -X POST https://cms.example.com/strapi-cache/purge-cache/key \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"key":"/api/articles"}'
```

Purges through these routes call the [onPurge hook](/guide/on-purge-hook) with `source: "admin"`.

::: tip Automating purges
For CI jobs or cron tasks, purging [from your own code](/guide/purging#from-your-own-code) (for example in a custom route protected by an API token) is often simpler than handling admin tokens.
:::
