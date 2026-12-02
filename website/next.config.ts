import type { NextConfig } from "next";

// Static export, so the site can be served from GitHub Pages or any static host.
// Set NEXT_PUBLIC_BASE_PATH (for example /Chronos-VCS) when it is served from a sub-path.
const base = process.env.NEXT_PUBLIC_BASE_PATH || "";

const nextConfig: NextConfig = {
  output: "export",
  basePath: base || undefined,
  images: { unoptimized: true },
};

export default nextConfig;
