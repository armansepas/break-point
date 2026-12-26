/** @type {import('next').NextConfig} */
const config = {
  reactStrictMode: true,
  transpilePackages: ["@break-point/content-sdk", "@break-point/db", "@break-point/ui"],
  serverExternalPackages: ["@libsql/client", "libsql"],
  outputFileTracingIncludes: {
    "/api/**": ["../../packages/db/drizzle/**/*"],
  },
};

export default config;
