import { createMDX } from "fumadocs-mdx/next";

const basePath = process.env.NEXT_PUBLIC_DOCS_BASE_PATH || "";

/** @type {import('next').NextConfig} */
const config = {
  output: "export",
  env: { NEXT_PUBLIC_VERCEL: process.env.VERCEL || "" },
  basePath,
  reactStrictMode: true,
  images: {
    unoptimized: true,
  },
  transpilePackages: ["@break-point/content-sdk", "@break-point/ui"],
};

const withMDX = createMDX();

export default withMDX(config);
