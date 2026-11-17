import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    // City landmark photos come from Wikimedia Commons. Add your own image host (S3, Cloudinary) here later.
    remotePatterns: [
      new URL("https://thumb.wikimedia.org/wikipedia/commons/**"),
      new URL("https://upload.wikimedia.org/wikipedia/commons/**"),
    ],
  },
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
