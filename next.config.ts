import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["better-sqlite3"],
  poweredByHeader: false,
  experimental: {
    // Allow larger multipart uploads through server actions if needed later.
    serverActions: { bodySizeLimit: "12mb" },
  },
};

export default nextConfig;
