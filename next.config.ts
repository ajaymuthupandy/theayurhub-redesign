import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // assets are pre-optimised (2400px webp, q86) so serve them at full quality
  images: { unoptimized: true },
};

export default nextConfig;
