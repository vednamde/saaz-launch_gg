import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants";

export default function nextConfig(phase: string): NextConfig {
  return {
    distDir: phase === PHASE_DEVELOPMENT_SERVER ? ".next-dev" : ".next",
    outputFileTracingRoot: process.cwd(),
    poweredByHeader: false,
    compress: true,
    reactStrictMode: true,
    images: { formats: ["image/avif", "image/webp"] },
  };
}
