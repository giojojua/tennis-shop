import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
};

export default nextConfig;

// Lets `next dev` use the Cloudflare bindings from wrangler.jsonc.
initOpenNextCloudflareForDev();
