import type { NextConfig } from "next";

const config: NextConfig = {
  // Leave room for multipart fields around a 3 MiB profile or cover image.
  experimental: { serverActions: { bodySizeLimit: "4mb" } },
};

export default config;
