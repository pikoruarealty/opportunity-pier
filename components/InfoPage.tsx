import type { ReactNode } from 'react'
import Link from 'next/link'
import Breadcrumb from '@/components/Breadcrumb'
import InnerHeader from '@/components/InnerHeader'
import JsonLd from '@/components/JsonLd'
import PageFaq from '@/components/PageFaq'
import { Footer } from '@/components/sections/Static'
import { pageSchema, type Faqs } from '@/lib/metadata'

type Cta = { href: string; label: string }
type Props = {
  /** Short name for the breadcrumb and the structured data. */
  name: string
  slug: string
  description: string
  h1: ReactNode
  /** Answers the page's main question in the first lines, because search and AI answers quote from here. */
  lead: ReactNode
  ctas?: [Cta, Cta]
  faqTitle: string
  faqs: Faqs
  closing: string
  closingLabel?: string
  children: ReactNode
}

/** Shared frame of the inner pages: heading, content, questions, enquiry strip. */
export default function InfoPage({ name, slug, description, h1, lead, ctas, faqTitle, faqs, closing, closingLabel = 'Enquire Now', children }: Props) {
  return (
    <>
      <InnerHeader />
      <main className="inner-page">
        <JsonLd graph={pageSchema({ name, slug, description, faqs })} />
        <section className="ip-hero">
          <div className="wrap">
            <Breadcrumb crumbs={[{ label: name }]} />
            <h1 className="ip-h1">{h1}</h1>
            <p className="ip-lead">{lead}</p>
            {ctas && <div className="ip-ctas"><Link href={ctas[0].href} className="btn solid">{ctas[0].label}</Link><Link href={ctas[1].href} className="btn line">{ctas[1].label}</Link></div>}
          </div>
        </section>
        {children}
        <PageFaq title={faqTitle} faqs={faqs} />
        <section className="ip-cta-strip">
          <div className="wrap"><p>{closing}</p><Link href="/contact" className="btn solid">{closingLabel}</Link></div>
        </section>
      </main>
      <Footer />
    </>
  )
}

export function Section({ title, alt, children }: { title: string; alt?: boolean; children: ReactNode }) {
  return <section className={`ip-section${alt ? ' ip-alt' : ''}`}><div className="wrap"><h2 className="ip-h2">{title}</h2>{children}</div></section>
}

export function Specs({ rows }: { rows: readonly (readonly [string, string])[] }) {
  return <dl className="ip-spec-grid">{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
}

export function Cards({ items }: { items: readonly (readonly [string, string])[] }) {
  return <div className="ip-features-grid">{items.map(([t, b]) => <article key={t} className="ip-feature-card"><h3>{t}</h3><p>{b}</p></article>)}</div>
}

export function LinkCards({ items }: { items: readonly (readonly [string, string, string])[] }) {
  return <div className="ip-link-grid">{items.map(([href, t, b]) => <Link key={href} href={href} className="ip-link-card"><h3>{t} →</h3><p>{b}</p></Link>)}</div>
}

/** Floor plans are not shown on the website: the sales team shares them after an enquiry. */
export function AskPlan({ children }: { children: ReactNode }) {
  return <><p className="ip-body-text">{children}</p><Link href="/contact#enquiry-form" className="btn solid">Ask for the Floor Plan</Link></>
}
