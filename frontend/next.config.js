/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // PWA 対応は後から next-pwa 等で追加可能
  output: "standalone",
};

module.exports = nextConfig;
