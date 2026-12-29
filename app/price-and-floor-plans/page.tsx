import InfoPage, { LinkCards, Plan, Section } from '@/components/InfoPage'
import { pageMeta, type Faqs } from '@/lib/metadata'

const meta = {
  name: 'Price and Floor Plans',
  slug: 'price-and-floor-plans',
  description: 'The Opportunity Pier, Ahmedabad: unit sizes from 1,500 to 16,000 sq ft, floor plans, what is included at handover, and how to get the current price.',
}
export const metadata = pageMeta({ ...meta, title: 'The Opportunity Pier Price, Sizes and Floor Plans', absolute: true })

const sizes = [
  ['Ground-floor retail', 'Ground', '1,500 to 2,500 sq ft'],
  ['Upper-floor retail', '1st and 2nd', '1,500 to 3,500 sq ft'],
  ['Offices', '3rd to 8th', '1,500 to 4,000 sq ft'],
  ['Corporate offices', '9th to 16th', '6,500 to 16,000 sq ft'],
  ['Restaurants', '17th', 'On enquiry'],
] as const

const faqs: Faqs = [
  ['What is the price of an office at The Opportunity Pier?', 'Prices depend on the floor, size and position of the unit. The sales team shares the current price and availability on enquiry.'],
  ['What is the smallest unit?', 'Units start from 1,500 sq ft saleable area.'],
  ['How much of the saleable area is built-up area?', 'Half. At The Opportunity Pier the saleable area is twice the built-up area, so 1,500 sq ft saleable is about 750 sq ft built-up.'],
  ['What does the handover include?', 'Finished floors, finished toilets and painted walls are included. Air-conditioning, false ceiling, lights and fixtures are not.'],
  ['Is the property freehold or leasehold?', 'It is leasehold. The plot was allotted by the Sabarmati Riverfront Development Corporation Ltd, and the land is leased for 99 years from January 2027.'],
]

export default function Page() {
  return (
    <InfoPage
      {...meta}
      h1={<>The Opportunity Pier:<br />Price, Sizes and Floor Plans</>}
      lead="Units at The Opportunity Pier start from 1,500 sq ft saleable area and go up to 16,000 sq ft. Prices depend on the floor, size and position, and the sales team shares the current price on enquiry."
      ctas={[{ href: '/contact', label: 'Get the Current Price' }, { href: '/offices', label: 'Office Spaces' }]}
      faqTitle="Price and area questions"
      faqs={faqs}
      closing="Get the current price and availability for the size you need."
      closingLabel="Request a Price"
    >
      <Section title="Sizes by floor">
        <div className="ip-table-wrap" tabIndex={0} role="group" aria-label="Sizes by floor">
          <table className="ip-table">
            <thead><tr><th scope="col">Space</th><th scope="col">Floors</th><th scope="col">Saleable area</th></tr></thead>
            <tbody>{sizes.map(([space, floors, area]) => <tr key={space}><th scope="row">{space}</th><td>{floors}</td><td>{area}</td></tr>)}</tbody>
          </table>
        </div>
      </Section>
      <Section title="Floor plans" alt>
        <Plan name="plan-office" size={[1036, 275]} alt="6th floor office plan of The Opportunity Pier" caption="Offices: 6th floor plan, typical of floors 5 to 7. River side at the top, road side at the bottom. Indicative layout." />
        <Plan name="plan-corporate" size={[1031, 287]} alt="9th floor corporate office plan of The Opportunity Pier" caption="Corporate offices: 9th floor plan. River side at the top, road side at the bottom. Indicative layout." />
      </Section>
      <Section title="Before you compare prices">
        <LinkCards items={[
          ['/guides/saleable-area-vs-carpet-area', 'Saleable or carpet area', 'Two prices per sq ft can only be compared on the same kind of area.'],
          ['/guides/leasehold-vs-freehold-office', 'Leasehold or freehold', 'The land here is leased for 99 years. What that means for a buyer.'],
          ['/location', 'Location', 'Distances to transport, hotels and hospitals.'],
        ]} />
      </Section>
    </InfoPage>
  )
}
