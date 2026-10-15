import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    // Official brand product photos used in src/data/rackets.json.
    remotePatterns: [
      { protocol: "https", hostname: "cdn.shopify.com", pathname: "/s/files/**" },
      { protocol: "https", hostname: "dunlopsports.com", pathname: "/Admin/Public/GetImage.ashx" },
    ],
  },
};

export default nextConfig;
