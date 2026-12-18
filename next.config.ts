import type { NextConfig } from "next";
import manifest from "./src/lib/image-manifest.json";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  devIndicators: false,
  images: {
    // Pictures are prepared in every width beforehand (npm run build:sizes), so the server
    // never resizes one. Resizing on request needs more memory than a 512 MB host has.
    loader: "custom",
    loaderFile: "./src/lib/image-loader.ts",
    imageSizes: manifest.imageSizes,
    deviceSizes: manifest.deviceSizes,
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [
      {
        // 3D assets and prepared pictures change rarely: cache for a day, then revalidate in the background.
        source: "/:dir(models|hdri|img)/:file*",
        headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=2592000" }],
      },
    ];
  },
};

export default nextConfig;
