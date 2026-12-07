import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // "standalone" makes `npm run build` produce a small self-contained server
  // in .next/standalone. The Dockerfile uses it. Vercel ignores it.
  output: "standalone",
};

export default nextConfig;
