import InfoPage, { Cards, LinkCards, Section, Specs } from '@/components/InfoPage'
import Pic from '@/components/Pic'
import { pageMeta, type Faqs } from '@/lib/metadata'

const meta = {
  name: 'High-Street Retail',
  slug: 'retail',
  description: 'Shops and showrooms from 1,500 to 3,500 sq ft on three retail floors at The Opportunity Pier, Sabarmati Riverfront, Ahmedabad. Sizes, signage and handover.',
}
export const metadata = pageMeta({ ...meta, title: 'Retail Shops and Showrooms on Sabarmati Riverfront' })

const specs = [
  ['Ground floor shops', '1,500 to 2,500 sq ft'],
  ['1st and 2nd floor shops', '1,500 to 3,500 sq ft'],
  ['Area basis', 'Saleable area'],
  ['Frontage', 'Along the full building, 1.5 m (5 ft) from the road'],
  ['Escalators', '4 serving the retail floors'],
  ['Parking', '410 cars and 250 two-wheelers'],
] as const

const reasons = [
  ['Offices above the shops', 'Floors 3 to 16 are offices, so the people who work upstairs pass the shops every day.'],
  ['Restaurants at the top', 'Escalators run up to the 17th floor, where three restaurants bring visitors in the evening too.'],
  ['The riverfront', 'The Sabarmati Riverfront runs for 11.25 km through the city, with open spaces, sports facilities and event venues.'],
] as const

const faqs: Faqs = [
  ['What sizes are the shops?', 'Ground-floor shops are 1,500 to 2,500 sq ft. Shops on the 1st and 2nd floors are 1,500 to 3,500 sq ft. All sizes are saleable area.'],
  ['Can retailers install their own signage?', 'Ground-floor retailers can install signage on their shopfronts. On the first and second floors, signage goes in earmarked spaces and needs prior approval.'],
  ['What is included at handover?', 'Finished floors, finished toilets and painted walls are included. Air-conditioning, false ceiling, lights and fixtures are not.'],
  ['Is the property freehold or leasehold?', 'It is leasehold. The plot was allotted by the Sabarmati Riverfront Development Corporation Ltd, and the land is leased for 99 years from January 2027.'],
]

export default function Page() {
  return (
    <InfoPage
      {...meta}
      h1={<>Retail Shops and Showrooms<br />on the Sabarmati Riverfront</>}
      lead="The Opportunity Pier has three floors of high-street retail, from the ground to the 2nd floor. Shops range from 1,500 to 3,500 sq ft saleable area, with shopfronts along the full building frontage, 1.5 metres (5 ft) from the road."
      ctas={[{ href: '/contact', label: 'Enquire About Retail' }, { href: '/restaurant-space', label: 'Restaurant Space' }]}
      faqTitle="Retail questions"
      faqs={faqs}
      closing="Looking for a shop or showroom in central Ahmedabad?"
      closingLabel="Request Retail Availability"
    >
      <Section title="Retail at a glance"><Specs rows={specs} /></Section>
      <Section title="Why retailers look at this address" alt><Cards items={reasons} /></Section>
      <section className="ip-section"><div className="wrap">
        <figure className="ip-figure"><Pic name="retail" w={1672} h={941} alt="Glazed shopfronts at The Opportunity Pier beneath a slatted screen and planting" /><figcaption>Retail frontage. Architectural representation.</figcaption></figure>
      </div></section>
      <Section title="Explore more" alt>
        <LinkCards items={[
          ['/restaurant-space', 'Restaurant space', 'Three restaurants with river-facing terraces on the 17th floor.'],
          ['/price-and-floor-plans', 'Price and sizes', 'All unit sizes in one table, and how to get a price.'],
          ['/location', 'Location', 'What is nearby, with distances.'],
        ]} />
      </Section>
    </InfoPage>
  )
}
