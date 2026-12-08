import type { NextConfig } from "next";

// npm runs from the project directory, including isolated VPS build snapshots.
// Pin this root so parent lockfiles cannot nest standalone/server.js elsewhere.
const projectRoot = process.cwd();

const nextConfig: NextConfig = {
  output: 'standalone',
  outputFileTracingRoot: projectRoot,
  turbopack: { root: projectRoot },
  async redirects() {
    return [
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'www\\.ignidi\\.com' }],
        destination: 'https://ignidi.com/:path*',
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
