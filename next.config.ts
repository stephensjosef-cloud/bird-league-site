import type { NextConfig } from "next";
import { LARGE_WIDTHS, SMALL_WIDTHS } from "./lib/image-widths.mjs";

const nextConfig: NextConfig = {
  images: {
    loader: "custom",
    loaderFile: "./lib/image-loader.ts",
    imageSizes: SMALL_WIDTHS,
    deviceSizes: LARGE_WIDTHS,
  },
};

export default nextConfig;
