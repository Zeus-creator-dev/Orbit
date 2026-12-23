import createNextApp from "next/app";

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Image optimization is disabled in the MVP since we don't need it
  images: {
    domains: [],
  },
  // Enable telemetry but disable build errors in development
  output: "standalone",
  eslint: {
    ignoreDuringBuilds: false,
  },
  typescript: {
    ignoreBuildErrors: false,
  },
};

export default nextConfig;