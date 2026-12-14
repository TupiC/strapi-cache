---
layout: home
title: Redis, Valkey and in-memory API cache for Strapi v5
description: strapi-cache caches Strapi v5 REST and GraphQL responses in memory, Redis, Redis Cluster or Valkey, and invalidates them automatically when content changes.

hero:
  name: strapi-cache
  text: Fast API caching for Strapi v5
  tagline: Cache REST and GraphQL responses in memory, Redis or Valkey. Content changes purge the cache automatically.
  image:
    src: /logo.svg
    alt: strapi-cache
  actions:
    - theme: brand
      text: Get started
      link: /guide/getting-started
    - theme: alt
      text: What is strapi-cache?
      link: /guide/introduction
    - theme: alt
      text: GitHub
      link: https://github.com/TupiC/strapi-cache

features:
  - icon: ⚡️
    title: Zero-config
    details: Install it, set enabled to true, and every public GET /api/* response is cached. No content types to list.
    link: /guide/getting-started
    linkText: Quickstart
  - icon: 🔮
    title: REST and GraphQL
    details: Caches REST GET requests and GraphQL queries, with automatic invalidation for both.
    link: /guide/graphql
    linkText: GraphQL caching
  - icon: 🗄️
    title: Memory, Redis, Valkey, Cluster
    details: All storage providers are built in. Switch with one line, no extra packages to install.
    link: /guide/providers/redis
    linkText: Storage providers
  - icon: ♻️
    title: Automatic invalidation
    details: Creating, updating, publishing or deleting content purges the matching entries in the background.
    link: /guide/automatic-invalidation
    linkText: How invalidation works
  - icon: 🧹
    title: Admin panel controls
    details: Purge buttons in the Content Manager and Settings, guarded by role permissions.
    link: /guide/admin-panel
    linkText: Admin panel
  - icon: 🌐
    title: CDN and frontend hooks
    details: The onPurge hook purges Cloudflare or revalidates Next.js whenever the API cache is purged.
    link: /guide/on-purge-hook
    linkText: onPurge hook
---

## Install in 30 seconds

```bash
npm install strapi-cache
```

```js
// config/plugins.js
module.exports = {
  "strapi-cache": {
    enabled: true,
  },
};
```

Restart Strapi. Public `GET /api/*` responses are now cached for one hour and purged whenever their content changes. Read [Getting started](/guide/getting-started) for Redis, Valkey and GraphQL.
