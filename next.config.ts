import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    ppr: true,
    newDevOverlay: true,
  },
  images: {
    domains: ["127.0.0.1"],
  },
};

export default nextConfig;
