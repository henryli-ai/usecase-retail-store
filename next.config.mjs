/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    typedRoutes: true,
    useWasmBinary: true
  }
};

export default nextConfig;
