/** @type {import('next').NextConfig} */
const config = {
  output: "standalone",
  reactStrictMode: true,
  transpilePackages: ["@break-point/content-sdk", "@break-point/db", "@break-point/ui"],
  serverExternalPackages: ["@libsql/client", "libsql"],
};

export default config;
