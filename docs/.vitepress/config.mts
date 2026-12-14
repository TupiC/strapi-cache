import { defineConfig } from "vitepress";
import llmstxt from "vitepress-plugin-llms";

const siteUrl = "https://tupic.github.io/strapi-cache/";
const title = "strapi-cache";
const description =
  "Redis, Valkey and in-memory API cache for Strapi v5. Caches REST and GraphQL responses and invalidates them automatically when content changes.";

export default defineConfig({
  lang: "en-US",
  title,
  titleTemplate: ":title · strapi-cache",
  description,
  base: "/strapi-cache/",
  cleanUrls: true,
  lastUpdated: true,
  sitemap: { hostname: siteUrl },

  head: [
    ["link", { rel: "icon", type: "image/svg+xml", href: "/strapi-cache/logo.svg" }],
    ["meta", { name: "theme-color", content: "#4945ff" }],
    ["meta", { property: "og:type", content: "website" }],
    ["meta", { property: "og:site_name", content: title }],
    ["meta", { property: "og:image", content: `${siteUrl}og.jpg` }],
    ["meta", { property: "og:image:width", content: "1280" }],
    ["meta", { property: "og:image:height", content: "640" }],
    ["meta", { name: "twitter:card", content: "summary_large_image" }],
    ["meta", { name: "twitter:image", content: `${siteUrl}og.jpg` }],
    [
      "script",
      { type: "application/ld+json" },
      JSON.stringify({
        "@context": "https://schema.org",
        "@type": "SoftwareSourceCode",
        name: "strapi-cache",
        description,
        url: siteUrl,
        codeRepository: "https://github.com/TupiC/strapi-cache",
        programmingLanguage: "TypeScript",
        runtimePlatform: "Node.js",
        license: "https://opensource.org/licenses/MIT",
        keywords: "Strapi, Strapi 5, cache, Redis, Valkey, GraphQL, REST API",
      }),
    ],
  ],

  // Per-page canonical URL and Open Graph title/description.
  transformPageData(pageData) {
    const path = pageData.relativePath.replace(/(^|\/)index\.md$/, "$1").replace(/\.md$/, "");
    const pageTitle = pageData.frontmatter.title ?? pageData.title ?? title;
    const pageDescription = pageData.frontmatter.description ?? description;
    pageData.frontmatter.head ??= [];
    pageData.frontmatter.head.push(
      ["link", { rel: "canonical", href: `${siteUrl}${path}` }],
      ["meta", { property: "og:url", content: `${siteUrl}${path}` }],
      ["meta", { property: "og:title", content: pageTitle }],
      ["meta", { property: "og:description", content: pageDescription }],
    );
  },

  vite: {
    plugins: [llmstxt()],
  },

  themeConfig: {
    logo: "/logo.svg",

    nav: [
      { text: "Guide", link: "/guide/introduction", activeMatch: "/guide/" },
      { text: "Recipes", link: "/recipes/", activeMatch: "/recipes/" },
      { text: "Reference", link: "/reference/configuration", activeMatch: "/reference/" },
      { text: "FAQ", link: "/faq" },
      {
        text: "Links",
        items: [
          { text: "npm package", link: "https://www.npmjs.com/package/strapi-cache" },
          {
            text: "Changelog",
            link: "https://github.com/TupiC/strapi-cache/blob/main/CHANGELOG.md",
          },
          { text: "Report an issue", link: "https://github.com/TupiC/strapi-cache/issues/new" },
        ],
      },
    ],

    sidebar: [
      {
        text: "Introduction",
        items: [
          { text: "What is strapi-cache?", link: "/guide/introduction" },
          { text: "Getting started", link: "/guide/getting-started" },
          { text: "Choosing a setup", link: "/guide/choosing-a-setup" },
        ],
      },
      {
        text: "Storage providers",
        items: [
          { text: "In-memory", link: "/guide/providers/memory" },
          { text: "Redis & Valkey", link: "/guide/providers/redis" },
          { text: "Redis Cluster", link: "/guide/providers/redis-cluster" },
        ],
      },
      {
        text: "Caching",
        items: [
          { text: "What gets cached", link: "/guide/what-gets-cached" },
          { text: "Cache keys", link: "/guide/cache-keys" },
          { text: "Authenticated requests", link: "/guide/authenticated-requests" },
          { text: "Headers & CORS", link: "/guide/headers-and-cors" },
          { text: "GraphQL", link: "/guide/graphql" },
        ],
      },
      {
        text: "Invalidation",
        items: [
          { text: "Automatic invalidation", link: "/guide/automatic-invalidation" },
          { text: "Purging manually", link: "/guide/purging" },
          { text: "onPurge hook", link: "/guide/on-purge-hook" },
          { text: "Admin panel", link: "/guide/admin-panel" },
        ],
      },
      {
        text: "Recipes",
        items: [
          { text: "Overview", link: "/recipes/" },
          { text: "Multiple Strapi instances", link: "/recipes/multiple-instances" },
          { text: "Purge Cloudflare", link: "/recipes/cloudflare" },
          { text: "Revalidate Next.js", link: "/recipes/nextjs" },
        ],
      },
      {
        text: "Reference",
        items: [
          { text: "Configuration", link: "/reference/configuration" },
          { text: "Admin API routes", link: "/reference/admin-api" },
          { text: "Performance", link: "/reference/performance" },
        ],
      },
      {
        text: "Help",
        items: [
          { text: "FAQ", link: "/faq" },
          { text: "Troubleshooting", link: "/troubleshooting" },
        ],
      },
    ],

    search: { provider: "local" },

    editLink: {
      pattern: "https://github.com/TupiC/strapi-cache/edit/dev/docs/:path",
      text: "Edit this page on GitHub",
    },

    socialLinks: [
      { icon: "github", link: "https://github.com/TupiC/strapi-cache" },
      { icon: "npm", link: "https://www.npmjs.com/package/strapi-cache" },
    ],

    footer: {
      message: "Released under the MIT License.",
      copyright: "Copyright © Christoph Tupi and contributors",
    },
  },
});
