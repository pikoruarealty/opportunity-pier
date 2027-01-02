import InfoPage, { AskPlan, Cards, LinkCards, Section, Specs } from '@/components/InfoPage'
import Pic from '@/components/Pic'
import { pageMeta, type Faqs } from '@/lib/metadata'

const meta = {
  name: 'High-Street Retail',
  slug: 'retail',
  description: 'Shops and showrooms of 1,500 to 3,500 sq ft at The Opportunity Pier, Ahmedabad. Ground and upper floors compared, with signage. Price and plan on enquiry.',
}
export const metadata = pageMeta({ ...meta, title: 'Shops and Showrooms on Sabarmati Riverfront, Ahmedabad' })

const specs = [
  ['Ground floor shops', '1,500 to 2,500 sq ft'],
  ['1st and 2nd floor shops', '1,500 to 3,500 sq ft'],
  ['Area basis', 'Saleable area'],
  ['Frontage', 'Along the full building, 1.5 m (5 ft) from the road'],
  ['Escalators', '4 serving the retail floors'],
  ['Parking', '410 cars and 250 two-wheelers'],
] as const

/* Built-up area = saleable area ÷ 2, because saleable area here is twice the built-up area. */
const levels = [
  ['Shop size, saleable', '1,500 to 2,500 sq ft', '1,500 to 3,500 sq ft'],
  ['Built-up area, about', '750 to 1,250 sq ft', '750 to 1,750 sq ft'],
  ['How customers arrive', 'From the street, 1.5 m (5 ft) from the road', 'By the four escalators that serve the retail floors'],
  ['Your sign', 'On your own shopfront', 'In earmarked spaces, with prior approval'],
  ['Often suits', 'Shops that depend on people walking past', 'Showrooms and services that customers plan to visit'],
] as const

const reasons = [
  ['Offices above the shops', 'Floors 3 to 16 are offices, so the people who work upstairs pass the shops every day.'],
  ['Restaurants at the top', 'Escalators run up to the 17th floor, where three restaurants bring visitors in the evening too.'],
  ['The riverfront', 'The Sabarmati Riverfront runs for 11.25 km through the city, with open spaces, sports facilities and event venues.'],
] as const

const faqs: Faqs = [
  ['What sizes are the shops?', 'Ground-floor shops are 1,500 to 2,500 sq ft. Shops on the 1st and 2nd floors are 1,500 to 3,500 sq ft. All sizes are saleable area.'],
  ['What does a shop cost?', 'Prices depend on the floor, size and position of the unit. The sales team shares the current price and availability on enquiry.'],
  ['Is a ground-floor or an upper-floor shop better?', 'The ground floor suits a shop that depends on people walking past, and you can put your sign on the shopfront. The 1st and 2nd floors suit a showroom that customers plan to visit, and shops there go up to 3,500 sq ft.'],
  ['Can I visit before I decide?', 'Yes. Send an enquiry and ask for a site visit. The sales team arranges a time and shares the exact directions.'],
  ['Is there parking for customers?', 'There are 410 car parks and 250 two-wheeler spaces across four basements, with visitor parking and a drop-off.'],
  ['Can retailers install their own signage?', 'Ground-floor retailers can install signage on their shopfronts. On the first and second floors, signage goes in earmarked spaces and needs prior approval.'],
  ['What is included at handover?', 'Finished floors, finished toilets and painted walls are included. Air-conditioning, false ceiling, lights and fixtures are not.'],
  ['Is the property freehold or leasehold?', 'It is leasehold. The plot was allotted by the Sabarmati Riverfront Development Corporation Ltd, and the land is leased for 99 years from January 2027.'],
]

export default function Page() {
  return (
    <InfoPage
      {...meta}
      h1={<>Retail Shops and Showrooms<br />on the Sabarmati Riverfront</>}
      lead="The Opportunity Pier has three floors of high-street retail, from the ground to the 2nd floor. Shops range from 1,500 to 3,500 sq ft saleable area, with shopfronts along the full building frontage, 1.5 metres (5 ft) from the road. Current prices, floor plans and site visits are on enquiry."
      ctas={[{ href: '/contact', label: 'Enquire About Retail' }, { href: '/restaurant-space', label: 'Restaurant Space' }]}
      faqTitle="Retail questions"
      faqs={faqs}
      closing="Looking for a shop or showroom in central Ahmedabad? Tell us the size and the floor you have in mind."
      closingLabel="Request Retail Availability"
    >
      <Section title="Retail at a glance"><Specs rows={specs} /></Section>
      <Section title="Ground floor or upper floor?" alt>
        <div className="ip-table-wrap" tabIndex={0} role="group" aria-label="Ground floor and upper floors compared">
          <table className="ip-table">
            <thead><tr><th scope="col">Compare</th><th scope="col">Ground floor</th><th scope="col">1st and 2nd floors</th></tr></thead>
            <tbody>{levels.map(([a, b, c]) => <tr key={a}><th scope="row">{a}</th><td>{b}</td><td>{c}</td></tr>)}</tbody>
          </table>
        </div>
      </Section>
      <Section title="Why retailers look at this address"><Cards items={reasons} /></Section>
      <section className="ip-section ip-alt"><div className="wrap">
        <figure className="ip-figure"><Pic name="retail" w={1672} h={941} alt="Glazed shopfronts at The Opportunity Pier beneath a slatted screen and planting" /><figcaption>Retail frontage. Architectural representation.</figcaption></figure>
      </div></section>
      <Section title="Shop floor plan and price">
        <AskPlan>The sales team shares the floor plan and the current price of the shops that fit. Tell us what you sell, the size you need, and whether you prefer the ground floor or an upper floor.</AskPlan>
      </Section>
      <Section title="Explore more" alt>
        <LinkCards items={[
          ['/restaurant-space', 'Restaurant space', 'Three restaurants with river-facing terraces on the 17th floor.'],
          ['/price-and-floor-plans', 'Price and sizes', 'All unit sizes in one table, and how to get a price.'],
          ['/location', 'Location', 'What is nearby, with distances.'],
          ['/guides/buying-an-office-in-ahmedabad', 'Checklist before you buy', 'Registration, papers, full cost and the visit. Written for offices, and most of it applies to a shop.'],
        ]} />
      </Section>
    </InfoPage>
  )
}
