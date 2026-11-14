// next.config.mjs
/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    optimizePackageImports: ['lucide-react', 'motion'],
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
}

export default nextConfig