import type { MetadataRoute } from 'next'
import { routes } from '@/lib/routes'
import { site } from '@/lib/site'

export default function sitemap(): MetadataRoute.Sitemap {
  return routes.map(({ path, updated, priority, images }) => ({
    url: `${site.url}${path}`,
    lastModified: updated,
    priority,
    images: images?.map((i) => `${site.url}${i}`),
  }))
}
