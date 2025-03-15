import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    ppr: true,
  },
  images: {
    domains: ["127.0.0.1", "s3.ap-northeast-1.amazonaws.com"],
  },
};

export default nextConfig;
