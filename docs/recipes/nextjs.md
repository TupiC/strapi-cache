---
description: Revalidate a Next.js frontend automatically whenever strapi-cache purges the Strapi API cache.
---

# Revalidate Next.js

Next.js caches data fetched from Strapi. Use the [onPurge hook](/guide/on-purge-hook) to tell Next.js to refetch whenever Strapi content changes.

## 1. Tag your fetches in Next.js

```ts
// app/blog/page.tsx
const res = await fetch(`${process.env.STRAPI_URL}/api/articles`, {
  next: { tags: ["strapi", "/api/articles"] },
});
```

## 2. Add a revalidation route in Next.js

```ts
// app/api/revalidate/route.ts
import { revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  if (request.headers.get("x-revalidate-secret") !== process.env.REVALIDATE_SECRET) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }

  const { tag } = await request.json();
  revalidateTag(tag ?? "strapi"); // Next.js 16: revalidateTag(tag ?? "strapi", "max")
  return NextResponse.json({ ok: true });
}
```

## 3. Call it from strapi-cache

```ts
// config/plugins.ts
export default ({ env }) => ({
  "strapi-cache": {
    enabled: true,
    config: {
      onPurge: async ({ scope, key }) => {
        await fetch(`${env("FRONTEND_URL")}/api/revalidate`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-revalidate-secret": env("REVALIDATE_SECRET"),
          },
          // REST changes revalidate their own tag, everything else revalidates all Strapi data
          body: JSON.stringify({ tag: scope === "rest" ? key : "strapi" }),
        });
      },
    },
  },
});
```

Now publishing an article purges `/api/articles` in strapi-cache and revalidates every Next.js page tagged `/api/articles`.

The same pattern works for Nuxt, Astro, SvelteKit or any frontend with an on-demand revalidation endpoint.
