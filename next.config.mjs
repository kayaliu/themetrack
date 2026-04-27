/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  output: "standalone",
  experimental: {
    serverActions: { allowedOrigins: ["localhost:3000"] },
  },
  serverExternalPackages: ["@prisma/client", "better-sqlite3", "sqlite-vec"],
  logging: { fetches: { fullUrl: false } },
};

export default nextConfig;
