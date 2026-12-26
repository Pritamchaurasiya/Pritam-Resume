import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  // Isolate production assets from long-lived caches of the original upload.
  assetPrefix: process.env.NODE_ENV === "production" ? "/v2" : undefined,
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
  experimental: {
    optimizePackageImports: ["lucide-react", "motion"],
  },
};

export default nextConfig;
