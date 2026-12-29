import type { Metadata } from 'next'
import { site } from '@/lib/site'

type MetaOpts = {
  title: string
  description: string
  /** Path without the leading slash. Empty for the home page. */
  slug: string
  image?: string
  /** Use the title as it is, without " | The Opportunity Pier" behind it. */
  absolute?: boolean
}

export const pageUrl = (slug: string) => (slug ? `${site.url}/${slug}` : site.url)

export function pageMeta({ title, description, slug, image = '/img/og.jpg', absolute }: MetaOpts): Metadata {
  const full = absolute ? title : `${title} | ${site.name}`
  return {
    title: full,
    description,
    alternates: { canonical: pageUrl(slug) },
    openGraph: {
      title: full,
      description,
      url: pageUrl(slug),
      type: 'website',
      locale: 'en_IN',
      siteName: site.name,
      images: [{ url: image, width: 1200, height: 630, alt: 'Architectural representation of The Opportunity Pier' }],
    },
    twitter: { card: 'summary_large_image', title: full, description, images: [image] },
  }
}

/* ─── Structured data. Only facts that are also visible on the site. ─── */

const PLACE_ID = `${site.url}/#place`
const ORG_ID = `${site.url}/#organization`
const SITE_ID = `${site.url}/#website`

export function breadcrumbSchema(crumbs: { name: string; url: string }[]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: c.url })),
  }
}

export type Faqs = readonly (readonly [string, string])[]

export function faqSchema(faqs: Faqs) {
  return {
    '@type': 'FAQPage',
    mainEntity: faqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
  }
}

/** Who and what this website is about. Goes on the home page; other pages point to it by @id. */
export function projectSchema() {
  return [
    { '@type': 'WebSite', '@id': SITE_ID, url: site.url, name: site.name, alternateName: site.alternateNames, inLanguage: 'en-IN', publisher: { '@id': ORG_ID } },
    { '@type': 'Organization', '@id': ORG_ID, name: site.name, alternateName: site.alternateNames, url: site.url, logo: `${site.url}/icons/android-chrome-512x512.png`, sameAs: [site.instagram] },
    {
      '@type': 'Place',
      '@id': PLACE_ID,
      name: site.name,
      alternateName: site.alternateNames,
      url: site.url,
      description: 'A commercial tower on the Sabarmati Riverfront in Ahmedabad with offices, corporate floors, high-street retail and terrace dining. Ground plus 17 floors, 66.13 metres tall.',
      image: `${site.url}/img/og.jpg`,
      address: { '@type': 'PostalAddress', streetAddress: 'Sabarmati Riverfront', addressLocality: 'Ahmedabad', addressRegion: 'Gujarat', addressCountry: 'IN' },
    },
  ]
}

/** Breadcrumb, page and questions of an inner page. */
export function pageSchema({ name, description, slug, faqs }: { name: string; description: string; slug: string; faqs?: Faqs }) {
  return [
    breadcrumbSchema([{ name: 'Home', url: site.url }, { name, url: pageUrl(slug) }]),
    { '@type': 'WebPage', '@id': pageUrl(slug), url: pageUrl(slug), name, description, inLanguage: 'en-IN', isPartOf: { '@id': SITE_ID }, about: { '@id': PLACE_ID, '@type': 'Place', name: site.name } },
    ...(faqs ? [faqSchema(faqs)] : []),
  ]
}
