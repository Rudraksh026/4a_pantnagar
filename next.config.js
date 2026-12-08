/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverActions: {
      bodySizeLimit: "5mb",
    },
  },
  webpack: (config) => {
    config.resolve.alias = {
      ...config.resolve.alias,
      "@": require("path").resolve(__dirname),
      "@/components": require("path").resolve(__dirname, "app/components"),
      "@/lib": require("path").resolve(__dirname, "lib"),
      "@/models": require("path").resolve(__dirname, "models"),
    };
    return config;
  },
};

module.exports = nextConfig;