import { fileURLToPath, URL } from "node:url";
import process from "node:process";
import { parsePublicEnvironment } from "@app/config/public";

parsePublicEnvironment(process.env);

/** @type {import('next').NextConfig} */
const nextConfig = {
  outputFileTracingRoot: fileURLToPath(new URL("../..", import.meta.url)),
  poweredByHeader: false,
  reactStrictMode: true,
  async redirects() {
    return [
      {
        source: "/",
        destination: "/fr",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
