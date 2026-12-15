import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // PGlite (локальный Postgres для разработки) грузит WebAssembly — не бандлим его.
  serverExternalPackages: ["@electric-sql/pglite"],
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
