import { site } from '@/lib/site'

const ROUTES = ['', '/offices', '/retail', '/location', '/about', '/contact']

export default function sitemap() {
  const now = new Date().toISOString()
  return ROUTES.map(r => ({
    url: `${site.url}${r}`,
    lastModified: now,
    changeFrequency: r === '' ? 'weekly' : 'monthly',
    priority: r === '' ? 1.0 : r === '/offices' ? 0.9 : 0.8,
  }))
}
