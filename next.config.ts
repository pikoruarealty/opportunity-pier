import type { NextConfig } from 'next'
const config: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [
      { source: '/(hero|img|brand)/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=2592000, stale-while-revalidate=86400' }] },
      { source: '/:path*', headers: [{ key: 'X-Content-Type-Options', value: 'nosniff' }, { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' }, { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
        // Lets scripts/seo-live-check.sh see which commit is live.
        { key: 'X-Site-Version', value: process.env.VERCEL_GIT_COMMIT_SHA || 'unknown' }] },
    ]
  },
}
export default config
