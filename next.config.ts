import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // lets a production build run beside `next dev` (NEXT_DIST_DIR=.next-build)
  distDir: process.env.NEXT_DIST_DIR || ".next",
  // three.js ships ESM that Next bundles fine; transpile drei/fiber for older targets
  transpilePackages: ["three"],
  // the dev "N" badge sits bottom-left, on top of the music button
  devIndicators: false,
};

export default nextConfig;
