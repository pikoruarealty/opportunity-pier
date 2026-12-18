import type { Metadata } from 'next'
import Link from 'next/link'
import InnerHeader from '@/components/InnerHeader'
import Breadcrumb from '@/components/Breadcrumb'
import { Footer } from '@/components/sections/Static'
import { pageMeta, breadcrumbSchema } from '@/lib/metadata'
import { site } from '@/lib/site'

export const metadata: Metadata = pageMeta({
  title: 'Grade A Office Space in Ahmedabad — Sabarmati Riverfront',
  description: 'Premium Grade A office spaces with 130-metre glass façade and unobstructed Sabarmati river views. 90,000 sq ft floor plates. Offices from floors 3 to 17 at The Opportunity Pier, Ahmedabad.',
  slug: 'offices',
})

const schema = breadcrumbSchema([
  { name: 'Home', url: site.url },
  { name: 'Office Spaces', url: `${site.url}/offices` },
])

const specs = [
  { label: 'Building classification', value: 'Grade A Commercial' },
  { label: 'Total saleable area', value: '11.75 lakh sq ft' },
  { label: 'Typical floor plate', value: '~90,000 sq ft (saleable)' },
  { label: 'Building height', value: '66.13 m — ground + 17 floors' },
  { label: 'Below-ground parking', value: '4 basements' },
  { label: 'Façade width', value: '130 m along the riverfront' },
  { label: 'River frontage', value: 'Direct Sabarmati Riverfront' },
  { label: 'BMS & smart building', value: 'Included' },
]

const features = [
  { title: 'River-facing floor-to-ceiling glass', body: 'Every corporate floor commands an unobstructed view of the Sabarmati and 11 kilometres of open water — a backdrop no other office address in Ahmedabad offers.' },
  { title: 'Large, column-free floor plates', body: 'Approximately 90,000 sq ft of saleable area per typical floor allows open-plan, mixed-use and cellular fit-outs without structural compromise.' },
  { title: '130-metre glazed façade', body: 'The building\'s signature copper-band curtain wall runs the full 130 metres of the riverfront elevation, delivering natural light across all office levels.' },
  { title: 'Four basements of parking', body: 'Below-grade parking ensures that surface area remains pedestrian-friendly while providing sufficient parking for dense corporate occupancy.' },
  { title: 'Grade A MEP & infrastructure', body: 'Full BMS integration, redundant power, chilled-water air-conditioning, structured cabling and high-speed fibre connectivity throughout.' },
]

export default function OfficesPage() {
  return (
    <>
      <InnerHeader />
      <main className="inner-page">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />

        {/* Hero */}
        <section className="ip-hero">
          <div className="wrap">
            <Breadcrumb crumbs={[{ label: 'Office Spaces' }]} />
            <h1 className="ip-h1">Grade A Office Space<br />on the Sabarmati Riverfront</h1>
            <p className="ip-lead">The Opportunity Pier offers corporate-grade office floors with direct river views, large column-free plates and 130 metres of glazed façade — a configuration unique to Ahmedabad's commercial market.</p>
            <div className="ip-ctas">
              <Link href="/contact" className="btn solid">Request Floor Plans</Link>
              <Link href="/location" className="btn outline">View Location</Link>
            </div>
          </div>
        </section>

        {/* Specs table */}
        <section className="ip-section wrap">
          <h2 className="ip-h2">Office Specifications</h2>
          <dl className="ip-spec-grid">
            {specs.map(s => (
              <div key={s.label}>
                <dt>{s.label}</dt>
                <dd>{s.value}</dd>
              </div>
            ))}
          </dl>
        </section>

        {/* Features */}
        <section className="ip-section ip-alt">
          <div className="wrap">
            <h2 className="ip-h2">What sets these offices apart</h2>
            <div className="ip-features-grid">
              {features.map(f => (
                <article key={f.title} className="ip-feature-card">
                  <h3>{f.title}</h3>
                  <p>{f.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="ip-section wrap">
          <h2 className="ip-h2">Frequently asked questions</h2>
          <div className="ip-faq">
            <details open>
              <summary>What types of office occupiers is The Opportunity Pier suited to?</summary>
              <p>The building is designed for corporate headquarters, large floor-plate occupiers, co-working operators, financial-services firms, and technology companies looking for a landmark Ahmedabad address with river frontage.</p>
            </details>
            <details>
              <summary>Are the offices available for lease or purchase?</summary>
              <p>Both lease and outright purchase options are available. Contact our sales team for current availability and terms.</p>
            </details>
            <details>
              <summary>What is the minimum unit size?</summary>
              <p>Minimum unit sizes, floor-wise availability and fit-out options are shared upon enquiry. Please <Link href="/contact">submit an enquiry</Link> to receive current availability.</p>
            </details>
            <details>
              <summary>Is the building IGBC or LEED certified?</summary>
              <p>Certification details are available upon request. The building is designed to Grade A commercial standards including energy-efficient MEP systems.</p>
            </details>
          </div>
        </section>

        {/* CTA strip */}
        <section className="ip-cta-strip">
          <div className="wrap">
            <p>Ready to explore office availability at The Opportunity Pier?</p>
            <Link href="/contact" className="btn solid">Get Floor Plans & Pricing</Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
