import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // Georgian is the default language: "/" and the old English-less paths open the Georgian shop.
  async redirects() {
    return [
      { source: "/", destination: "/ka", permanent: false },
      ...["/shop", "/shop/:path*", "/product/:path*", "/search", "/cart"].map((source) => ({
        source,
        destination: `/ka${source}`,
        permanent: true,
      })),
    ];
  },
};

export default nextConfig;

// Lets `next dev` use the Cloudflare bindings from wrangler.jsonc.
initOpenNextCloudflareForDev();
