---
description: strapi-cache purge buttons in the Strapi admin panel, the Settings page, and the role permissions that control them.
---

# Admin panel

## Purge buttons in the Content Manager

| Where                    | Button                 | Purges                                                         |
| ------------------------ | ---------------------- | -------------------------------------------------------------- |
| List view of a type      | **Purge Cache**        | Every cached entry whose key contains the type's API name, e.g. `articles` |
| Edit view of an entry    | **Purge Entity Cache** | Every cached entry whose key contains the entry's document ID (the single type's name for single types) |

The buttons only appear for content types that are [cached](/guide/what-gets-cached).

::: tip Matching is by fragment
**Purge Cache** on `articles` matches every key containing `articles`, so it also purges `/api/related-articles`. That is safe, since purging only causes a fresh response.
:::

## Settings page

**Settings → Strapi Cache** has two actions:

- **Purge Cache**: purges every entry whose key contains the text you enter, for example `/api/articles` or `/graphql`.
- **Purge All**: purges the whole cache, REST and GraphQL.

## Permissions

Go to **Settings → Administration Panel → Roles**, open a role, then **Plugins → Strapi Cache**:

| Permission        | Allows                                                     |
| ----------------- | ---------------------------------------------------------- |
| **Purge Cache**   | Using the purge buttons and the [admin API routes](/reference/admin-api) |
| **View settings** | Opening **Settings → Strapi Cache**                        |

## Hiding buttons and notifications

```ts
config: {
  // hide all purge buttons…
  disableAdminButtons: true,
  // …or only for some content types
  // disableAdminButtons: ["/api/products", "/api/tags"],

  // hide the success and error notifications
  disableAdminPopups: true,
},
```
