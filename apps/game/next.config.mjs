/** @type {import('next').NextConfig} */
const config = {
  reactStrictMode: true,
  transpilePackages: ["@break-point/content-sdk", "@break-point/db", "@break-point/ui"],
};

export default config;
