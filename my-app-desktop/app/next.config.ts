import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Next externalizes Shiki by default. Transpile it into the server output so
  // Electron can resolve it from inside the asar package at runtime.
  transpilePackages: ["shiki"],
};

export default nextConfig;
