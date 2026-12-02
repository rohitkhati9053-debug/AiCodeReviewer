import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  ...(process.env.STANDALONE === 'true' ? { output: 'standalone' as const } : {}),
  experimental: { optimizePackageImports: ['lucide-react'] }
};

export default nextConfig;
