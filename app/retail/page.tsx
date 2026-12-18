import type { Metadata } from 'next'
import Link from 'next/link'
import InnerHeader from '@/components/InnerHeader'
import Breadcrumb from '@/components/Breadcrumb'
import { Footer } from '@/components/sections/Static'
import { pageMeta, breadcrumbSchema } from '@/lib/metadata'
import { site } from '@/lib/site'

export const metadata: Metadata = pageMeta({
  title: 'High-Street Retail & Terrace Dining Space — Sabarmati Riverfront Ahmedabad',
  description: 'Premium ground-floor retail units and riverfront terrace dining spaces at The Opportunity Pier on the Sabarmati Riverfront, Ahmedabad. Enquire for availability.',
  slug: 'retail',
})

const schema = breadcrumbSchema([
  { name: 'Home', url: site.url },
  { name: 'Retail & Dining', url: `${site.url}/retail` },
])

const types = [
  {
    title: 'High-Street Retail',
    desc: 'Ground-level units facing the riverfront promenade. Ideal for fashion, lifestyle, banking and professional-services brands looking for a prestige Ahmedabad address with built-in captive audience from the tower’s office and dining population.',
    icon: '◈',
  },
  {
    title: 'Terrace Dining',
    desc: 'Open-air and semi-covered dining terraces with direct views across the Sabarmati and the Ahmedabad skyline. The only riverfront dining location of this scale in the city — suited to restaurant groups, cafés and lounge operators.',
    icon: '◉',
  },
  {
    title: 'Corporate Dining & Amenity',
    desc: 'Internal food-and-beverage units catering to the corporate population within the tower, offering opportunity for established brands to open a secondary location in a high-footfall, captive-customer environment.',
    icon: '◎',
  },
]

const reasons = [
  'Only riverfront high-street retail address in Ahmedabad',
  'Captive daily footfall from corporate floors above',
  '11 kilometres of Sabarmati Riverfront promenade at the door',
  'Direct visibility to river and skyline',
  'Part of a Grade A mixed-use landmark — not a standalone strip',
  'Ahmedabad\'s fastest-growing corporate corridor',
]

export default function RetailPage() {
  return (
    <>
      <InnerHeader />
      <main className="inner-page">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />

        <section className="ip-hero">
          <div className="wrap">
            <Breadcrumb crumbs={[{ label: 'Retail & Dining' }]} />
            <h1 className="ip-h1">High-Street Retail &amp;<br />Riverfront Dining Spaces</h1>
            <p className="ip-lead">The Opportunity Pier's ground-level and terrace spaces offer the only riverfront retail and dining address on the Sabarmati — with direct promenade frontage and a captive corporate audience of thousands daily.</p>
            <div className="ip-ctas">
              <Link href="/contact" className="btn solid">Enquire About Retail</Link>
              <Link href="/offices" className="btn outline">Office Spaces</Link>
            </div>
          </div>
        </section>

        {/* Space types */}
        <section className="ip-section wrap">
          <h2 className="ip-h2">Space types available</h2>
          <div className="ip-type-grid">
            {types.map(t => (
              <article key={t.title} className="ip-type-card">
                <span className="ip-type-icon" aria-hidden="true">{t.icon}</span>
                <h3>{t.title}</h3>
                <p>{t.desc}</p>
              </article>
            ))}
          </div>
        </section>

        {/* Why section */}
        <section className="ip-section ip-alt">
          <div className="wrap">
            <h2 className="ip-h2">Why open here</h2>
            <ul className="ip-reason-list">
              {reasons.map(r => <li key={r}>{r}</li>)}
            </ul>
            <p className="ip-note">Detailed leasing terms, unit sizes and floor plans are available on request. Availability is limited — enquire early.</p>
            <Link href="/contact" className="btn solid" style={{ marginTop: '24px', display: 'inline-flex' }}>Request Retail Availability</Link>
          </div>
        </section>

        {/* FAQ */}
        <section className="ip-section wrap">
          <h2 className="ip-h2">Retail & dining — common questions</h2>
          <div className="ip-faq">
            <details open>
              <summary>What categories of retail are suitable for The Opportunity Pier?</summary>
              <p>Fashion, lifestyle, banking, professional services, food and beverage, cafés, fine dining, casual dining, and wellness — the mix is designed around serving both the tower's occupiers and the Sabarmati Riverfront's visitors.</p>
            </details>
            <details>
              <summary>Is outdoor riverfront dining space available?</summary>
              <p>Yes — the terrace dining units have direct outdoor frontage with Sabarmati river views. These are among the only purpose-built riverfront dining spaces in Ahmedabad.</p>
            </details>
            <details>
              <summary>Can retail units be subdivided or combined?</summary>
              <p>Unit configurations, minimum and maximum sizes are available on enquiry. The design accommodates a range of footprint requirements.</p>
            </details>
          </div>
        </section>

        <section className="ip-cta-strip">
          <div className="wrap">
            <p>Interested in retail or dining space at The Opportunity Pier?</p>
            <Link href="/contact" className="btn solid">Talk to our leasing team</Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
