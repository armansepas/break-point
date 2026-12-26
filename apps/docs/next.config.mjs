import { createMDX } from "fumadocs-mdx/next";

/** @type {import('next').NextConfig} */
const config = {
  output: "export",
  reactStrictMode: true,
  images: {
    unoptimized: true,
  },
  transpilePackages: ["@break-point/content-sdk", "@break-point/ui"],
};

const withMDX = createMDX();

export default withMDX(config);
