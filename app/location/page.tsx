import InfoPage, { Cards, LinkCards, Section } from '@/components/InfoPage'
import { places } from '@/lib/content'
import { distance } from '@/lib/measure'
import { pageMeta, type Faqs } from '@/lib/metadata'

const meta = {
  name: 'Location',
  slug: 'location',
  description: 'Where The Opportunity Pier is: on the Sabarmati Riverfront in central Ahmedabad, 1.1 km from the Old High Court Metro interchange and 11 km from the airport.',
}
export const metadata = pageMeta({ ...meta, title: 'The Opportunity Pier Location: Sabarmati Riverfront, Ahmedabad', absolute: true })

const advantages = [
  ['The riverfront', 'Landscaped open spaces, sports facilities and event venues run for 11.25 km along the river through the city.'],
  ['Metro, rail and bus', 'The Old High Court Metro interchange is about 1.1 km away. Kalupur station is 6.4 km away and the Sabarmati Bullet Train Terminal 7.5 km.'],
  ['Hotels for visiting clients', 'The House of MG, Hyatt Regency and Fairfield by Marriott on Ashram Road are all within about 3 km.'],
  ['Central business district', 'The Reserve Bank of India is about 800 metres (2,625 ft) away, and Ashram Road’s offices and hotels are close by.'],
] as const

const arriving = [
  ['By car', 'Four basements hold 410 car parks, with smart parking management and a provision for EV charging. There is also visitor parking and a drop-off.'],
  ['By two-wheeler', 'There are 250 two-wheeler spaces.'],
  ['By metro', 'Get off at the Old High Court interchange, about 1.1 km away.'],
  ['For a first visit', 'Send an enquiry and ask for a site visit. The sales team arranges a time and shares the exact directions.'],
] as const

const faqs: Faqs = [
  ['Where is The Opportunity Pier?', 'On the Sabarmati Riverfront in central Ahmedabad, Gujarat. The sales team shares the exact site directions when you arrange a visit.'],
  ['Which metro station is nearest?', 'The Old High Court Metro interchange is about 1.1 km away.'],
  ['Is it close to Ashram Road?', 'Yes. Ashram Road’s offices and hotels are close by, and the Reserve Bank of India is about 800 metres (2,625 ft) from the building.'],
  ['Is there parking for staff and visitors?', 'Yes. There are 410 car parks and 250 two-wheeler spaces across four basements, with visitor parking and a drop-off.'],
  ['How far is Ahmedabad airport?', 'Sardar Vallabhbhai Patel International Airport is about 11 km away.'],
  ['How far is Gandhinagar?', 'About 30 km.'],
]

export default function Page() {
  return (
    <InfoPage
      {...meta}
      h1={<>The Opportunity Pier Location:<br />Sabarmati Riverfront, Ahmedabad</>}
      lead="The Opportunity Pier stands on the Sabarmati Riverfront in Ahmedabad’s central business district. The Old High Court Metro interchange is about 1.1 km away, Kalupur railway station 6.4 km and the airport 11 km."
      ctas={[{ href: '/contact', label: 'Schedule a Site Visit' }, { href: '/offices', label: 'Explore Offices' }]}
      faqTitle="Location questions"
      faqs={faqs}
      closing="See the location for yourself."
      closingLabel="Schedule a Site Visit"
    >
      <Section title="Distances from The Opportunity Pier">
        <div className="ip-table-wrap" tabIndex={0} role="group" aria-label="Distances">
          <table className="ip-table">
            <thead><tr><th scope="col">Place</th><th scope="col">Type</th><th scope="col">Distance</th></tr></thead>
            <tbody>{Object.entries(places).flatMap(([group, rows]) => rows.map(([place, km]) => <tr key={place}><th scope="row">{place}</th><td>{group}</td><td>{distance(km)}</td></tr>))}</tbody>
          </table>
        </div>
        <p className="ip-disclaimer">Distances are approximate, as stated in the project documents. Further out: Gandhinagar 30 km, Nadiad 50 km, Vadodara 100 km.</p>
      </Section>
      <Section title="What the location offers" alt><Cards items={advantages} /></Section>
      <Section title="Parking and arriving"><Cards items={arriving} /></Section>
      <Section title="Explore the spaces" alt>
        <LinkCards items={[
          ['/offices', 'Offices', '1,500 to 4,000 sq ft on floors 3 to 8.'],
          ['/corporate-offices', 'Corporate offices', '6,500 to 16,000 sq ft on floors 9 to 16.'],
          ['/retail', 'Retail shops', 'Three floors of shops along the road.'],
          ['/price-and-floor-plans', 'Price and floor plans', 'Every size in one table, with plans, and how to get a price.'],
        ]} />
      </Section>
    </InfoPage>
  )
}
