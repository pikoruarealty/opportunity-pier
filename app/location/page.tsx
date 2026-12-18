import type { Metadata } from 'next'
import Link from 'next/link'
import InnerHeader from '@/components/InnerHeader'
import Breadcrumb from '@/components/Breadcrumb'
import { Footer } from '@/components/sections/Static'
import { pageMeta, breadcrumbSchema } from '@/lib/metadata'
import { site } from '@/lib/site'

export const metadata: Metadata = pageMeta({
  title: 'Location & Connectivity — Sabarmati Riverfront, Ahmedabad',
  description: 'The Opportunity Pier is located on the Sabarmati Riverfront in Ahmedabad — minutes from Ashram Road, GIFT City, and the airport. Grade A commercial spaces with unmatched connectivity.',
  slug: 'location',
})

const schema = breadcrumbSchema([
  { name: 'Home', url: site.url },
  { name: 'Location', url: `${site.url}/location` },
])

const distances = [
  { place: 'Ahmedabad Airport (SVPI)', time: '~20 min', km: '~16 km' },
  { place: 'GIFT City, Gandhinagar', time: '~25 min', km: '~18 km' },
  { place: 'Ashram Road CBD', time: '~8 min', km: '~4 km' },
  { place: 'SG Highway commercial belt', time: '~18 min', km: '~12 km' },
  { place: 'Ahmedabad Railway Station', time: '~10 min', km: '~5 km' },
  { place: 'Gujarat High Court', time: '~5 min', km: '~2.5 km' },
  { place: 'Paldi Metro Station', time: '~6 min', km: '~3 km' },
  { place: 'Gandhinagar Capital', time: '~30 min', km: '~22 km' },
]

const advantages = [
  { title: 'Sabarmati Riverfront Promenade', body: '11 kilometres of developed public waterfront directly in front of the building — unmatched for pedestrian access, amenity and address prestige.' },
  { title: 'Central Ahmedabad', body: 'Equidistant from the CBD on Ashram Road and the new commercial corridors of SG Highway, giving occupiers access to the whole city without committing to one fringe.' },
  { title: 'BRTS & Metro Connectivity', body: 'Multiple BRTS bus rapid transit routes and the Ahmedabad Metro network within walking distance, reducing occupier dependence on private vehicles.' },
  { title: 'Airport access', body: 'Sardar Vallabhbhai Patel International Airport is approximately 20 minutes from the site, making it practical for headquarters functions that require frequent travel.' },
  { title: 'GIFT City proximity', body: 'GIFT City — India\'s operational International Financial Services Centre — is approximately 25 minutes away, relevant for financial-services occupiers with IFSC requirements.' },
]

export default function LocationPage() {
  return (
    <>
      <InnerHeader />
      <main className="inner-page">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />

        <section className="ip-hero">
          <div className="wrap">
            <Breadcrumb crumbs={[{ label: 'Location' }]} />
            <h1 className="ip-h1">Sabarmati Riverfront,<br />Central Ahmedabad</h1>
            <p className="ip-lead">The Opportunity Pier sits on the Sabarmati Riverfront — one of Ahmedabad's most significant public infrastructure investments — in a location that connects the city's historic CBD with its modern commercial corridors.</p>
            <div className="ip-ctas">
              <Link href="/contact" className="btn solid">Enquire Now</Link>
              <Link href="/offices" className="btn outline">Explore Offices</Link>
            </div>
          </div>
        </section>

        {/* Distance table */}
        <section className="ip-section wrap">
          <h2 className="ip-h2">Distances & travel times</h2>
          <p className="ip-body-text">Approximate travel times by road under normal traffic conditions. Metro and BRTS routes are walking distance from the site.</p>
          <div className="ip-distance-table">
            <div className="ip-dist-head">
              <span>Destination</span><span>By road</span><span>Distance</span>
            </div>
            {distances.map(d => (
              <div key={d.place} className="ip-dist-row">
                <span>{d.place}</span>
                <span>{d.time}</span>
                <span>{d.km}</span>
              </div>
            ))}
          </div>
          <p className="ip-disclaimer">Travel times are approximate and may vary with traffic conditions.</p>
        </section>

        {/* Location advantages */}
        <section className="ip-section ip-alt">
          <div className="wrap">
            <h2 className="ip-h2">Location advantages</h2>
            <div className="ip-features-grid">
              {advantages.map(a => (
                <article key={a.title} className="ip-feature-card">
                  <h3>{a.title}</h3>
                  <p>{a.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="ip-section wrap">
          <h2 className="ip-h2">Location questions</h2>
          <div className="ip-faq">
            <details open>
              <summary>What is the exact address of The Opportunity Pier?</summary>
              <p>The Opportunity Pier is located on the Sabarmati Riverfront, Ahmedabad, Gujarat. The specific plot address is available to registered enquirers. Please <Link href="/contact">contact our team</Link> for site directions and visit scheduling.</p>
            </details>
            <details>
              <summary>Is public transport easily accessible?</summary>
              <p>Yes — the Sabarmati Riverfront is served by BRTS bus rapid transit and is within walking distance of Ahmedabad Metro stations. The city's AMTS bus network also covers the riverfront corridor.</p>
            </details>
            <details>
              <summary>Is the site near GIFT City?</summary>
              <p>GIFT City (Gujarat International Finance Tec-City) in Gandhinagar is approximately 25 minutes by road. For financial-services firms with IFSC operations in GIFT City, The Opportunity Pier offers a prestige Ahmedabad address within practical commuting distance.</p>
            </details>
          </div>
        </section>

        <section className="ip-cta-strip">
          <div className="wrap">
            <p>Schedule a site visit to experience the location first-hand.</p>
            <Link href="/contact" className="btn solid">Arrange a Site Visit</Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
