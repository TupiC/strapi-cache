---
description: Ready-made strapi-cache setups for common Strapi v5 deployments, CDNs and frontends.
---

# Recipes

Copy-paste setups for common situations.

| Recipe                                               | Use it when                                                   |
| ---------------------------------------------------- | ------------------------------------------------------------- |
| [Multiple Strapi instances](/recipes/multiple-instances) | You run Strapi in Docker/Kubernetes replicas or a PM2 cluster |
| [Purge Cloudflare](/recipes/cloudflare)              | Cloudflare caches your API in front of Strapi                 |
| [Revalidate Next.js](/recipes/nextjs)                | A Next.js frontend caches pages built from Strapi data        |
| [Purge related content types](/guide/automatic-invalidation#relations) | Cached responses populate relations          |
| [Cache per user or API token](/guide/authenticated-requests) | Responses depend on who is asking                     |
