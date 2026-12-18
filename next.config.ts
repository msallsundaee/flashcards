import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Static site in out/ (see netlify.toml). cacheComponents and partialPrefetching
  // were removed because this Next version cannot combine them with a static export.
  output: "export",
};

export default nextConfig;
