---
description: strapi-cache benchmark results for Strapi v5 REST and GraphQL cache hits, and how to run the benchmarks yourself.
---

# Performance

Time the plugin spends serving a response from the in-memory cache, measured inside the middleware. Network, Strapi routing and your database are not included:

| Response size | REST cache hit | GraphQL cache hit |
| ------------- | -------------- | ----------------- |
| 1 KB          | 1.8 µs         | 7.5 µs            |
| 32 KB         | 2.5 µs         | 8.1 µs            |
| 250 KB        | 7.2 µs         | 12.7 µs           |

A cache hit replaces the controller, services and database queries of an uncached request with a few microseconds of plugin work. How much time that saves depends on how expensive the uncached request is: heavy `populate` queries benefit most.

Numbers are means from the plugin's benchmark suite on Node 26 and an Apple M4 Pro.

## Run the benchmarks

```bash
git clone https://github.com/TupiC/strapi-cache.git
cd strapi-cache
npm ci
npm run benchmark
```

Set `BENCHMARK_REDIS_URL=redis://127.0.0.1:6379` to include the Redis provider. The same suite runs on every pull request and compares the results against the base branch.
