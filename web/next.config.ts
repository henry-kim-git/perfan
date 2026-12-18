import type { NextConfig } from 'next'

const apiOrigin = process.env.API_ORIGIN ?? 'http://localhost:8080'

const nextConfig: NextConfig = {
  output: 'standalone',
  images: { minimumCacheTTL: 60, remotePatterns: [{ protocol: 'https', hostname: '*.mzstatic.com' }] },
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
  // 개발 시 /api 를 Spring Boot 로 프록시 (운영은 Caddy 가 라우팅)
  async rewrites() {
    return [{ source: '/api/:path*', destination: `${apiOrigin}/api/:path*` }]
  },
}

export default nextConfig
