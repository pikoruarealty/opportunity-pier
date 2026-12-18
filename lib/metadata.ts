import type { Metadata } from 'next'
import { site } from '@/lib/site'

const BASE_TITLE = 'The Opportunity Pier'
const BASE_DESC  = 'Grade A offices, high-street retail and terrace dining on the Sabarmati Riverfront, Ahmedabad.'

export function pageMeta(opts: {
  title: string
  description: string
  slug: string
  image?: string
}): Metadata {
  const full = `${opts.title} | ${BASE_TITLE}`
  const img  = opts.image ?? '/img/og.jpg'
  return {
    title: full,
    description: opts.description,
    alternates: { canonical: `${site.url}/${opts.slug}` },
    openGraph: {
      title: full,
      description: opts.description,
      type: 'website',
      locale: 'en_IN',
      siteName: BASE_TITLE,
      images: [{ url: img, width: 1200, height: 630 }],
    },
    twitter: { card: 'summary_large_image', title: full, description: opts.description, images: [img] },
  }
}

/** JSON-LD BreadcrumbList */
export function breadcrumbSchema(crumbs: { name: string; url: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.name,
      item: c.url,
    })),
  }
}

/** LocalBusiness schema (used on contact page) */
export function localBusinessSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': ['RealEstateAgent', 'LocalBusiness'],
    name: BASE_TITLE,
    description: BASE_DESC,
    url: site.url,
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Sabarmati Riverfront',
      addressLocality: 'Ahmedabad',
      addressRegion: 'Gujarat',
      addressCountry: 'IN',
    },
    geo: { '@type': 'GeoCoordinates', latitude: '23.0225', longitude: '72.5714' },
    sameAs: [site.instagram].filter(Boolean),
  }
}
