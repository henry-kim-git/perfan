import type { NextConfig } from 'next'

const apiOrigin = process.env.API_ORIGIN ?? 'http://localhost:8080'

const nextConfig: NextConfig = {
  output: 'standalone',
  images: {
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 2560, 3840],
    minimumCacheTTL: 60,
    remotePatterns: [{ protocol: 'https', hostname: '*.mzstatic.com' }],
  },
  turbopack: {
    rules: {
      '*.css': { loaders: ['@tailwindcss/turbopack'] },
    },
  },
  outputFileTracingIncludes: { '/**': ['./content/**/*'] },
  outputFileTracingExcludes: { '/**': ['./content/.git/**'] },
  async redirects() {
    return [{ source: '/portfolio', destination: '/about', permanent: true }]
  },
  // /api 를 API_ORIGIN 의 Spring Boot 로 프록시 (없으면 로컬 8080)
  async rewrites() {
    return [{ source: '/api/:path*', destination: `${apiOrigin}/api/:path*` }]
  },
}

export default nextConfig
