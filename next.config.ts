import type { NextConfig } from "next";

// Export estático (PRD §11.2): gera `out/` e roda em qualquer host estático.
// `cacheComponents` e `partialPrefetching` não são suportados com `output: 'export'`.
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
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
