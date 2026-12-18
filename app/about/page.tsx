import type { Metadata } from 'next'
import Link from 'next/link'
import InnerHeader from '@/components/InnerHeader'
import Breadcrumb from '@/components/Breadcrumb'
import { Footer } from '@/components/sections/Static'
import { pageMeta, breadcrumbSchema } from '@/lib/metadata'
import { site } from '@/lib/site'

export const metadata: Metadata = pageMeta({
  title: 'About The Opportunity Pier — Grade A Commercial Project, Ahmedabad',
  description: 'The Opportunity Pier is a 130-metre Grade A mixed-use tower on the Sabarmati Riverfront developed by E-City Ventures and Suncity Projects. Offices, retail and terrace dining in Ahmedabad.',
  slug: 'about',
})

const schema = {
  '@context': 'https://schema.org',
  '@graph': [
    breadcrumbSchema([
      { name: 'Home', url: site.url },
      { name: 'About', url: `${site.url}/about` },
    ]),
    {
      '@type': 'RealEstateListing',
      name: 'The Opportunity Pier',
      description: 'Grade A mixed-use commercial development on the Sabarmati Riverfront, Ahmedabad.',
      url: site.url,
      address: {
        '@type': 'PostalAddress',
        streetAddress: 'Sabarmati Riverfront',
        addressLocality: 'Ahmedabad',
        addressRegion: 'Gujarat',
        addressCountry: 'IN',
      },
      numberOfRooms: '17 floors',
      floorSize: { '@type': 'QuantitativeValue', value: 1175000, unitCode: 'SFT' },
    },
  ],
}

const milestones = [
  { label: 'Location', value: 'Sabarmati Riverfront, Ahmedabad' },
  { label: 'Building classification', value: 'Grade A Commercial — mixed use' },
  { label: 'Total area (saleable)', value: '11.75 lakh sq ft' },
  { label: 'Height', value: '66.13 m — ground + 17 floors' },
  { label: 'Façade', value: '130 m glazed riverfront elevation' },
  { label: 'Basements', value: '4 below-grade levels' },
  { label: 'Developers', value: 'E-City Ventures & Suncity Projects Pvt. Ltd.' },
  { label: 'Space mix', value: 'Offices · High-street retail · Terrace dining' },
]

export default function AboutPage() {
  return (
    <>
      <InnerHeader />
      <main className="inner-page">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />

        <section className="ip-hero">
          <div className="wrap">
            <Breadcrumb crumbs={[{ label: 'About' }]} />
            <h1 className="ip-h1">About The Opportunity Pier</h1>
            <p className="ip-lead">The Opportunity Pier is a 130-metre Grade A commercial landmark on the Sabarmati Riverfront in Ahmedabad — a development that places office, retail and dining in the only location in the city where every floor commands a river view.</p>
          </div>
        </section>

        {/* Project at a glance */}
        <section className="ip-section wrap">
          <h2 className="ip-h2">The project at a glance</h2>
          <dl className="ip-spec-grid">
            {milestones.map(m => (
              <div key={m.label}><dt>{m.label}</dt><dd>{m.value}</dd></div>
            ))}
          </dl>
        </section>

        {/* Vision */}
        <section className="ip-section ip-alt">
          <div className="wrap ip-prose">
            <h2 className="ip-h2">The vision</h2>
            <p>The Sabarmati Riverfront is Ahmedabad's most significant public infrastructure project — eleven kilometres of developed waterfront that has transformed the western bank of the river into a destination. The Opportunity Pier was conceived to give that destination a commercial anchor: a building that belongs to the river rather than merely overlooking it.</p>
            <p>At 130 metres wide and 66 metres tall, the building's glazed curtain wall reads as a continuation of the water's edge. The copper bands that articulate the façade reference the colour the Sabarmati turns at sunrise and sunset — moments the building is designed to frame.</p>
            <p>Ahmedabad's commercial market has historically been fragmented between the traditional CBD on Ashram Road and newer corridors on SG Highway. The Opportunity Pier occupies neither. It sits on the river, equidistant from both, and offers the kind of address — one that is immediately legible, visually distinctive and genuinely singular — that neither corridor can replicate.</p>
            <h2 className="ip-h2" style={{ marginTop: '48px' }}>The developers</h2>
            <p><strong>E-City Ventures</strong> and <strong>Suncity Projects Pvt. Ltd.</strong> are the development partners behind The Opportunity Pier. Together they bring deep experience in large-scale commercial development in Gujarat, combined with the technical and financial capability to deliver a project of this complexity and scale on the Sabarmati Riverfront.</p>
          </div>
        </section>

        {/* Links */}
        <section className="ip-section wrap">
          <h2 className="ip-h2">Explore the project</h2>
          <div className="ip-link-grid">
            <Link href="/offices" className="ip-link-card">
              <h3>Office Spaces →</h3>
              <p>Grade A corporate floors with direct river views and 90,000 sq ft plates.</p>
            </Link>
            <Link href="/retail" className="ip-link-card">
              <h3>Retail & Dining →</h3>
              <p>High-street retail and terrace dining on the Sabarmati promenade.</p>
            </Link>
            <Link href="/location" className="ip-link-card">
              <h3>Location →</h3>
              <p>Central Ahmedabad, minutes from Ashram Road, GIFT City and the airport.</p>
            </Link>
            <Link href="/contact" className="ip-link-card">
              <h3>Enquire →</h3>
              <p>Request floor plans, pricing and a site visit from the sales team.</p>
            </Link>
          </div>
        </section>

        <section className="ip-cta-strip">
          <div className="wrap">
            <p>Learn more about The Opportunity Pier — speak to our team.</p>
            <Link href="/contact" className="btn solid">Enquire Now</Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
