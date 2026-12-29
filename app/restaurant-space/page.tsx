import InfoPage, { LinkCards, Section, Specs } from '@/components/InfoPage'
import Pic from '@/components/Pic'
import { pageMeta, type Faqs } from '@/lib/metadata'

const meta = {
  name: 'Restaurant Space',
  slug: 'restaurant-space',
  description: 'Restaurant space on the 17th floor of The Opportunity Pier, Ahmedabad: three restaurants with terrace seating facing the Sabarmati river. Enquire for sizes.',
}
export const metadata = pageMeta({ ...meta, title: 'Restaurant Space with River Views in Ahmedabad' })

const specs = [
  ['Floor', '17th floor'],
  ['Restaurants', 'Three'],
  ['Seating', 'Terrace, facing the river'],
  ['Access', '4 escalators to the 17th floor'],
  ['On the same floor', 'Common gym and cafeteria'],
  ['Parking', '410 cars and 250 two-wheelers'],
] as const

const faqs: Faqs = [
  ['How many restaurants are planned?', 'Three, all on the 17th floor, with terrace seating and river views.'],
  ['How do guests reach the 17th floor?', 'Four escalators run up to the 17th floor. The building also has 12 high-speed elevators, including service.'],
  ['What are the restaurant sizes and prices?', 'They are shared on enquiry. Please tell the sales team your format and the area you need.'],
  ['Is the property freehold or leasehold?', 'It is leasehold. The plot was allotted by the Sabarmati Riverfront Development Corporation Ltd, and the land is leased for 99 years from January 2027.'],
]

export default function Page() {
  return (
    <InfoPage
      {...meta}
      h1={<>Restaurant Space with Terraces<br />Facing the Sabarmati</>}
      lead="The 17th floor of The Opportunity Pier is planned for three restaurants with terrace seating and river views. Four escalators run up to the 17th floor, so diners can walk straight in."
      ctas={[{ href: '/contact', label: 'Enquire About Restaurant Space' }, { href: '/retail', label: 'Retail Shops' }]}
      faqTitle="Restaurant space questions"
      faqs={faqs}
      closing="Planning a rooftop restaurant or café in Ahmedabad?"
      closingLabel="Talk to the Team"
    >
      <Section title="The dining floor at a glance"><Specs rows={specs} /></Section>
      <section className="ip-section ip-alt"><div className="wrap">
        <figure className="ip-figure"><Pic name="sunset" w={1672} h={941} alt="The Opportunity Pier at sunset beside the Sabarmati river" /><figcaption>The tower at sunset. Architectural representation.</figcaption></figure>
      </div></section>
      <Section title="Explore more">
        <LinkCards items={[
          ['/retail', 'Retail shops', 'Three floors of shops, from the ground to the 2nd floor.'],
          ['/location', 'Location', 'Hotels, landmarks and transport nearby.'],
          ['/price-and-floor-plans', 'Price and sizes', 'All unit sizes in one table, and how to get a price.'],
        ]} />
      </Section>
    </InfoPage>
  )
}
